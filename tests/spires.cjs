// The Spires of Dominion played start to finish with ordinary input: walking, the interact key and the dialogue
// buttons. No step is skipped, no flag is written and nothing is teleported after the start at Legation Terraces.
// A save and a real page reload happen half way. Ends with completion, persistence and a repeatable tower job.
const path = require('path');
const touch = process.argv[2] === 'phone-smoke';

// in-page helpers, installed again after the reload
const helpers = async () => {
  const { G, P } = VB, pilot = await PILOT, T = await import('/js/towers.js'), S = await import('/js/spires-state.js');
  const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
  const run = s => { for (let i = 0; i < s * 30; i++) if (!G.frozen) VB.step(1 / 30); };
  const seen = () => [...document.querySelectorAll('.talk button')].filter(b => b.offsetParent && !b.disabled);
  const log = [];
  const state = () => ({ objective: VB.missions.jobObjective?.()?.text || null, floor: T.currentFloor(), pos: P.pos.toArray().map(Math.round), hp: Math.round(P.hp), prompt: prompt(), alarm: S.fact('alarm') });
  // page through a conversation; picks are regexps for the choices to take, in order. Returns the lines read
  async function talk(...picks) {
    const read = [];
    for (let i = 0; i < 60; i++) {
      await wait(230); run(.05);
      if (!VB.ui.isOpen()) { if (i > 2) break; continue; }
      const text = document.querySelector('.talk')?.innerText || ''; if (read.at(-1) !== text) read.push(text);
      const list = seen(), next = list.find(b => b.classList.contains('next'));
      if (next) { next.click(); continue; }
      const opts = [...document.querySelectorAll('.talk .opts button')].filter(b => b.offsetParent);
      const want = picks[0] && opts.find(b => picks[0].test(b.innerText) && !b.disabled);
      if (want) { picks.shift(); want.click(); continue; }
      if (opts.length === 1) { opts[0].click(); continue; }
      if (!opts.length) continue;
      throw new Error(`no choice for ${picks[0]} among: ${opts.map(b => b.innerText.replace(/\s+/g, ' ') + (b.disabled ? ' (off)' : '')).join(' | ')}`);
    }
    if (picks.length) throw new Error('choices never offered: ' + picks.join(', '));
    return read;
  }
  // walk until the prompt matches, then press E
  async function use(re, where, max = 70) {
    const spot = () => (typeof where === 'function' ? where() : G.handles.filter(h => re.test(h.label) && h.pos.y > -5000 && h.zone === G.zone).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]?.pos);
    for (let tries = 0; tries < 4; tries++) {
      if (!spot()) throw new Error(`nothing to walk to for ${re}: ${JSON.stringify(state())}`);
      await pilot.walk(() => spot() || P.pos, () => re.test(prompt()), max);
      for (const k of ['KeyW', 'ShiftLeft']) B.key(k, false);
      if (re.test(prompt())) { B.tap('KeyE'); run(.1); await wait(350); run(.1); return; }
      if (VB.ui.isOpen()) await talk();
    }
    throw new Error(`could not reach ${re}: ${JSON.stringify(state())}`);
  }
  async function lift(floor, tower) {
    const rm = T.floorRoom(), label = u => (typeof u.label === 'function' ? u.label() : u.label);
    const u = rm.uses.find(u => /lift/i.test(label(u)) && (!tower || label(u).includes(tower)));
    await use(tower ? new RegExp(`${tower}.*lift`) : /Call the lift/, () => u.pos);
    await talk(floor); await wait(900); run(.6);
  }
  // put down every guard on the floor from behind, the way a patient player does
  async function takedowns(max = 90) {
    let downed = 0; const t0 = performance.now();
    while (performance.now() - t0 < max * 1000 && !S.fact('alarm')) {
      const g = G.ents.filter(e => e.watch && e.alive && !e.angry).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0];
      if (!g) break;
      const behind = () => ({ x: g.pos.x - Math.sin(g.yaw) * 1.3, y: g.pos.y - 1.1, z: g.pos.z - Math.cos(g.yaw) * 1.3 });
      await pilot.walk(behind, () => /Put the guard down/.test(prompt()) || !g.alive, 8);
      B.key('KeyW', false); B.key('ShiftLeft', false);
      if (/Put the guard down/.test(prompt())) { B.tap('KeyE'); run(.2); await wait(100); if (!g.alive) downed++; } else run(.4);
    }
    return downed;
  }
  pilot.T.careful = true; // uses cover moves and medkits, as a player would
  window.H = { G, P, T, S, pilot, wait, run, prompt, state, talk, use, lift, takedowns, log };
};

require('./lib.cjs').run(async p => {
  const inject = async () => { if (await p.evaluate(() => !window.B)) await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); if (touch) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') }); await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') }); await p.evaluate(helpers); };
  const stage = async (name, fn, arg) => {
    const r = await p.evaluate(fn, arg).catch(async e => ({ error: e.message, at: await p.evaluate(() => window.H?.state()) }));
    console.log(name, JSON.stringify(r));
    if (r?.error) { await p.shot('spire-fail'); throw new Error(`${name}: ${r.error} ${JSON.stringify(r.at)}`); }
    return r;
  };
  const shot = async name => { await p.evaluate(() => { VB.P.camPitch = -.04; H.run(.3); }); await p.shot('spire-' + name); };
  await inject();

  let r = await stage('offer', async () => {
    const { G, P, run, use, talk, state } = H;
    G.story = 8; VB.missions.start(); G.joined = true; VB.spawnAt('legation'); run(1);
    const quellan = () => G.npcs.quellan.pos;
    await use(/Envoy Quellan/, quellan); await talk(/keeps you awake/, /find her/); run(.5);
    return state();
  });
  p.ok(/Ysolde Marr/.test(r.objective), 'Envoy Quellan gives the operation through ordinary talk');

  r = await stage('contact', async () => {
    const { use, talk, lift, run, wait, state, T } = H;
    await use(/Go into The Standing Spire/, () => ({ x: -1418.8, y: 180, z: -1164 }), 120); await wait(900); run(.5);
    await lift(/Concourse/);
    await use(/quiet table/); await talk(/Quellan sent me/);
    return state();
  });
  p.ok(/visitor/.test(r.objective) && r.floor === 'standing-concourse', 'in through the street door, up by lift, the contact heard');
  await shot('concourse');

  r = await stage('desk', async () => {
    const { use, talk, lift, state, S } = H;
    await lift(/Reception/); await use(/Give your business/); await talk(/petitioning/, /seventeenth/);
    return { ...state(), key: S.keyHeld('visitor') };
  });
  p.ok(r.key && /Registry/.test(r.objective), 'a visitor’s standing won by answering the desk');
  await shot('reception');

  if (touch) {
    r = await stage('phone-exit', async () => { const {use,wait,run,state,G,S} = H; await use(/Out to Legation Terraces/); await wait(900); run(.6); return {...state(), keys:S.keyHeld('visitor'), blocked:B.blocked, used:B.used, mounted:G.places.filter(x=>x.towerFloor).length}; });
    p.ok(r.floor === null && r.keys && r.mounted === 0, 'touch street exit releases the floor and keeps visitor pass');
    p.ok(r.used.stick && r.used.act && !r.blocked.act, 'visible touch movement and action controls used '+JSON.stringify(r.used)+' blocked '+JSON.stringify(r.blocked));
    return;
  }

  r = await stage('registry', async () => {
    const { use, talk, lift, state } = H;
    await lift(/Registry/);
    for (const label of [/lower-terrace ledger/, /appeals drawer/, /thin file/, /standing index/]) { await use(label); await talk(); }
    return state();
  });
  p.ok(/seal/.test(r.objective), 'the registry searched: three files and the index');
  await shot('registry');

  // ---- save here, reload the page, carry on
  const before = await p.evaluate(() => { VB.G.api.save(); return { job: VB.missions.jobState(), keys: { ...VB.G.flags.spires.keys }, facts: Object.keys(VB.G.flags.spires.facts).length }; });
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: /^Continue/ }).first().click(); await p.waitForTimeout(400); await p.sim(1);
  await inject();
  r = await stage('reload', async () => ({ ...H.state(), job: VB.missions.jobState(), keys: { ...H.G.flags.spires.keys }, facts: Object.keys(H.G.flags.spires.facts).length }));
  p.ok(r.job?.kind === 'spire_op' && r.job.i === before.job.i && r.facts === before.facts && r.keys.visitor === 1, 'save and page reload during the mission keep the checkpoint, pass and evidence');
  p.ok(r.floor === null && r.pos[1] > 170 && r.pos[1] < 200, 'a save made upstairs resumes on the ground in Legation');

  r = await stage('seal', async () => {
    const { use, talk, lift, run, wait, state, S } = H;
    await use(/Go into The Standing Spire/, () => ({ x: -1418.8, y: 180, z: -1164 }), 160); await wait(900); run(.5);
    await lift(/Registry/); await use(/Wake Assessor Vale/); await talk(/4-117/);
    return { ...state(), seal: S.fact('seal_given') };
  });
  p.ok(r.seal, 'the assessor lends the seal once shown his own file');

  r = await stage('security', async () => {
    const { use, talk, lift, run, wait, state, S } = H;
    await lift(/Security/);
    await use(/Present the seal/); run(.5);
    await use(/Prefect.s lift/); await wait(900); run(.6);
    return { ...state(), command: S.keyHeld('command') };
  });
  p.ok(r.command && r.floor === 'standing-command' && !r.alarm, 'through the arch with an honest seal and up the private lift, unchallenged');
  await shot('prefect');

  r = await stage('prefect', async () => {
    const { use, talk, state, S } = H;
    await use(/Speak to the Prefect/); await talk(/read your index/);
    return { ...state(), span: S.keyHeld('span') };
  });
  p.ok(r.span && /skybridge/.test(r.objective), 'the Prefect talked into a bridge pass');

  r = await stage('skybridge', async () => {
    const { use, talk, lift, run, pilot, state, S, T, P, prompt } = H;
    await lift(/Skybridge/);
    await use(/Answer the post/); await talk(/not requested/); run(.5);
    return { ...state(), vigil: S.keyHeld('vigil') };
  });
  p.ok(r.vigil && /listening/.test(r.objective), 'the post on the skybridge answered and the gate opened');
  await shot('skybridge');

  r = await stage('listening', async () => {
    const { use, talk, lift, run, takedowns, state, S } = H;
    await lift(/Listening/, 'Vigil'); run(.5);
    const downed = await takedowns();
    for (const label of [/Warden.s memo/, /the questioning/, /the dictation/]) { await use(label); await talk(); }
    run(.5);
    return { ...state(), downed, vault: S.keyHeld('vault') };
  });
  p.ok(r.vault && /Pell/.test(r.objective) && r.downed >= 1 && !r.alarm, `the listening floor worked (${r.downed} guards put down) and the vault word learned`);
  await shot('listening');

  r = await stage('cells', async () => {
    const { use, talk, lift, run, takedowns, state, S } = H;
    await lift(/Holding/); run(.5);
    const downed = await takedowns();
    await use(/officer.s board/); await talk(/Open cell three/);
    return { ...state(), downed, freed: S.fact('informant_freed') };
  });
  p.ok(r.freed && /Warden/.test(r.objective), `Pell Ambry let out of cell three (${r.downed} guards put down)`);
  await shot('cells');

  r = await stage('vault', async () => {
    const { use, talk, lift, state, S } = H;
    await lift(/Vault/);
    await use(/Face the Warden/); await talk(/ninety-day/);
    return { ...state(), ledger: S.fact('ledger'), traded: S.fact('warden_traded'), quiet: S.fact('quiet_in') };
  });
  p.ok(r.ledger && r.traded && /roof/.test(r.objective), `the schedule taken from the Warden${r.quiet ? ' without one alarm' : ''}`);
  await shot('vault');

  r = await stage('roof', async () => {
    const { use, lift, run, wait, state, pilot, G, P, prompt } = H;
    await lift(/Roof/); run(7);
    const roof = state(), ship = G.vehicles.find(v => v.owned && v.zone === 'city' && Math.abs(v.pos.y - 232) < 8);
    if (!ship) throw new Error('no ship came to the roof');
    return { roof: roof.pos, ship: ship.pos.toArray().map(Math.round), foes: G.ents.filter(e => e.alive && e.faction === 'dominion' && e.kind === 'troop').length };
  });
  await shot('roof');
  r = await stage('extract', async () => {
    const { use, run, wait, state, pilot, G, P, prompt, T } = H;
    const ship = () => G.vehicles.find(v => v.owned && v.zone === 'city');
    // the rooftop squad is fought on the way, by the pilot, as ordinary shooting
    await pilot.walk(() => ({ x: ship().pos.x, y: ship().pos.y - ship().D.rest, z: ship().pos.z }), () => /Board/.test(prompt()), 90);
    B.key('KeyW', false); B.tap('KeyE'); run(.5);
    if (G.mode !== 'fly') throw new Error('could not board: ' + prompt());
    const V = P.pos.constructor, out = new V(-1000, 520, -1164);
    for (let i = 0; i < 600 && /Get clear|roof/.test(VB.missions.jobObjective()?.text); i++) { if (ship().pos.y < 262) { B.key('Space', true); } else { B.key('Space', false); B.flyTo(out, 1); } run(.1); }
    B.key('Space', false); B.key('KeyW', false);
    return state();
  });
  p.ok(/Quellan/.test(r.objective), 'held the roof, boarded and flew clear of the Spires');

  r = await stage('report', async () => {
    const { use, talk, run, wait, state, pilot, G, P, S } = H;
    const pad = G.places.find(k => k.id === 'legation').pads[0], V = P.pos.constructor, at = new V(pad.x, pad.y, pad.z);
    for (let i = 0; i < 900 && G.mode === 'fly'; i++) await pilot.land(at);
    B.key('KeyS', false); B.key('KeyC', false); run(1);
    const credits = G.credits;
    await use(/Envoy Quellan/, () => G.npcs.quellan.pos, 180); await talk(); run(.5);
    return { ...state(), done: S.fact('done'), extracted: S.fact('extracted'), gained: G.credits - credits, keys: Object.keys(G.flags.spires.keys).length, job: VB.missions.jobState(), log: VB.G.journal.log.some(l => l.text.startsWith('The Spires of Dominion:')) };
  });
  p.ok(r.done && r.extracted && !r.job && r.gained >= 2600 && r.keys === 5 && r.log, `completed with ordinary input: +${r.gained} credits, five passes kept, journal entry written`);

  // ---- after: persistence across a reload, both towers still open, and later work in them
  await p.evaluate(() => VB.G.api.save());
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: /^Continue/ }).first().click(); await p.waitForTimeout(400); await p.sim(1);
  await inject();
  r = await stage('after', async () => {
    const { use, talk, run, wait, state, G, S } = H;
    VB.spawnAt('legation'); run(.5);
    await use(/Envoy Quellan/, () => G.npcs.quellan.pos); await talk(/Spire work/); run(.5);
    const shift = VB.missions.jobState();
    await use(/Go into The Directorate of Vigil|Go into Directorate of Vigil|Go into .*Vigil/, () => ({ x: -1475.2, y: 180, z: -1164 }), 160); await wait(900); run(.5);
    return { ...state(), done: S.fact('done'), shift: shift?.kind };
  });
  p.ok(r.done && r.shift === 'spire_shift' && r.floor === 'vigil-atrium', 'after a reload the completion holds, the Vigil street door opens and Quellan has further work');
  await shot('vigil-atrium');
}, touch ? {w:844,h:390,touch:true,tap:true} : { w: 1280, h: 720 });
