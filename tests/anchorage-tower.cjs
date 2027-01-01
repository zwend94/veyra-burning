// The Anchorage Control Tower as ordinary desktop/touch play: real street
// approach, lift selection, commerce/services/activity, collision, save recovery
// and a small spacecraft on the existing roof.
const path = require('path');
const phone = process.argv[2] === 'phone';

require('./lib.cjs').run(async p => {
  if (phone) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  const helpers = async () => {
    const { G, P } = VB, pilot = await PILOT, T = await import('/js/towers.js');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const run = s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); };
    const prompt = () => B.prompt().replace(/\s+/g, ' ').trim();
    const state = () => ({
      floor: T.currentFloor(), pos: P.pos.toArray(), mode: G.mode, credits: G.credits,
      floors: G.places.filter(q => q.towerFloor).length,
      calls: VB.renderer.info.render.calls, triangles: VB.renderer.info.render.triangles,
    });
    async function use(re, where, max = 150) {
      const target = () => typeof where === 'function' ? where() : where;
      if (!await pilot.walk(target, () => re.test(prompt()), max)) {
        const at = target(), rm = T.floorRoom(), handles = G.handles.filter(h => /lift/i.test(h.label)).map(h => ({ label: h.label, pos: h.pos.toArray() }));
        throw new Error(`could not reach ${re}: ${JSON.stringify({ ...state(), target: at && [at.x, at.y, at.z], distance: at ? Math.hypot(P.pos.x-at.x, P.pos.z-at.z) : null, liftHandles: handles, component: rm?.links.map(a => a.length) })}`);
      }
      B.key('KeyW', false); B.key('ShiftLeft', false); B.tap('KeyE'); run(.1); await wait(300); run(.2);
    }
    async function choose(re) {
      for (let i = 0; i < 50; i++) {
        const next = [...document.querySelectorAll('.talk .next')].find(b => b.offsetParent && !b.disabled);
        if (next) { next.click(); await wait(180); run(.05); continue; }
        const opts = [...document.querySelectorAll('.talk button')].filter(b => b.offsetParent && !b.disabled);
        const found = opts.find(b => re.test(b.innerText));
        if (found) { found.click(); await wait(350); run(.2); return; }
        if (!VB.ui.isOpen()) break;
        await wait(120); run(.05);
      }
      throw new Error(`choice not offered: ${re}`);
    }
    async function close() {
      for (let i = 0; i < 12 && VB.ui.isOpen(); i++) {
        const b = [...document.querySelectorAll('[data-k="close"] button, button[data-k="close"], button')].find(q => q.offsetParent && /^Close$/.test(q.innerText.trim()));
        if (b) b.click(); else B.tap('Escape');
        await wait(200); run(.1);
      }
      if (VB.ui.isOpen()) throw new Error('could not close ordinary service panel');
    }
    async function refocusGame() {
      const view = document.querySelector('#view');
      if (view && document.pointerLockElement !== view) {
        try { await view.requestPointerLock?.(); } catch {}
      }
    }
    async function lift(re) {
      const rm = T.floorRoom(), use = rm?.uses.find(u => /lift/i.test(typeof u.label === 'function' ? u.label() : u.label));
      if (!use) throw new Error('floor lift missing');
      let reached = false, forward = true, distance = Math.hypot(P.pos.x - use.pos.x, P.pos.z - use.pos.z);
      for (let i = 0; i < 100; i++) {
        if (/Call the lift/.test(prompt())) { reached = true; break; }
        B.face(use.pos.x, use.pos.y + .4, use.pos.z, .5);
        B.key('KeyW', forward); B.key('KeyS', !forward); run(.1);
        const next = Math.hypot(P.pos.x - use.pos.x, P.pos.z - use.pos.z);
        if (next > distance + .04) forward = !forward;
        distance = next;
      }
      B.key('KeyW', false); B.key('KeyS', false);
      if (!reached) await H.use(/Call the lift/, () => use.pos);
      B.tap('KeyE'); run(.1); await wait(350); run(.2);
      await choose(re); await wait(900); run(.6);
    }
    window.H = { G, P, T, pilot, wait, run, prompt, state, use, choose, close, refocusGame, lift };
  };
  await p.evaluate(helpers);
  const stage = async (name, f) => {
    const r = await p.evaluate(f).catch(async e => ({ error: e.message, state: await p.evaluate(() => H.state()) }));
    console.log(name, JSON.stringify(r));
    if (r?.error) { await p.shot('anchorage-tower-' + name + '-fail'); throw new Error(name + ': ' + r.error + ' ' + JSON.stringify(r.state)); }
    return r;
  };
  const shot = async name => { await p.evaluate(() => { VB.P.camPitch = -.06; H.run(.2); }); await p.shot(`anchorage-tower-${phone ? 'touch' : 'desktop'}-${name}`); };

  let r = await stage('arrival', async () => {
    const { G, T, use, choose, close, wait, run, state } = H;
    G.story = 2; G.joined = true; G.credits = 5000; VB.spawnAt('anchorage'); run(1);
    const door = TOWER => G.places.find(q => q.id === 'anchorage').pos;
    const t = (await import('/js/tower-plan.js')).TOWERS.get('anchorage-control');
    await use(/Go into The Anchorage Control Tower/, () => ({ x: t.door.front.x, y: t.door.front.y, z: t.door.front.z }), 180);
    await wait(800); run(.4);
    await H.use(/Speak to arrivals/, () => T.floorRoom().uses.find(u => /arrivals/i.test(u.label)).pos);
    await choose(/Go on/); await close();
    return state();
  });
  p.ok(r.floor === 'anchorage-control-lobby' && r.floors === 1, 'ordinary street approach enters one streamed lobby');
  await shot('lobby');

  r = await stage('exchange', async () => {
    const { lift, T, use, wait, run, state } = H;
    await lift(/Exchange/);
    await use(/Browse Berth Seven Chandlery/, () => T.floorRoom().uses.find(u => /Chandlery/i.test(u.label)).pos);
    await wait(300);
    return { ...state(), shop: !!document.querySelector('.shop') };
  });
  p.ok(r.floor === 'anchorage-control-exchange' && r.shop && r.floors === 1, 'lift mounts the exchange and opens the existing Chandlery');
  const buy = p.locator('[data-k="row-boost_charge"]');
  if (phone) { await buy.tap({ timeout: 10000 }); await p.locator('[data-k="do-buy"]').tap(); }
  else { await buy.click({ timeout: 10000 }); await p.locator('[data-k="do-buy"]').click(); }
  await p.waitForTimeout(250);
  if (phone) await p.getByRole('button', { name: 'Close', exact: true }).tap();
  else await p.getByRole('button', { name: 'Close', exact: true }).click();
  await p.sim(.3);
  r = await p.evaluate(async () => ({ ...H.state(), bought: (await import('/js/rpg.js')).itemCount('boost_charge') > 0 }));
  p.ok(r.bought && r.credits < 5000, 'ordinary Chandlery purchase changes the actual inventory/economy');
  await shot('exchange');

  const before = await p.evaluate(() => { VB.G.api.save(); return { credits: VB.G.credits, last: VB.G.last, cargo: JSON.stringify(VB.G.cargo) }; });
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: /^Continue/ }).first().click(); await p.waitForTimeout(400); await p.sim(.8);
  if (phone) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  await p.evaluate(helpers);
  r = await p.evaluate(before => ({
    floor: H.T.currentFloor(), floors: VB.G.places.filter(q => q.towerFloor).length,
    last: VB.G.last, credits: VB.G.credits, cargo: JSON.stringify(VB.G.cargo),
    y: VB.P.pos.y, expected: before,
  }), before);
  p.ok(r.floor === null && r.floors === 0 && Math.abs(r.y - 30) < 2 && r.last === 'anchorage' && r.credits === before.credits && r.cargo === before.cargo,
    'upstairs save resumes safely on the original Anchorage deck with transaction state intact');

  r = await stage('services', async () => {
    const { T, use, lift, close, wait, state } = H;
    const tower = (await import('/js/tower-plan.js')).TOWERS.get('anchorage-control');
    await use(/Go into The Anchorage Control Tower/, () => tower.door.front, 180); await wait(800); H.run(.4);
    await lift(/Flight Services/);
    await use(/Open the connected-world chart/, () => T.floorRoom().uses.find(u => /connected-world chart/i.test(u.label)).pos);
    const map = !!document.querySelector('.map'); await close();
    await use(/Arrange a freight passage/, () => T.floorRoom().uses.find(u => /freight passage/i.test(u.label)).pos);
    const contracts = !!document.querySelector('.sheet'); await close();
    return { ...state(), map, contracts };
  });
  p.ok(r.floor === 'anchorage-control-operations' && r.map && r.contracts && r.floors === 1, 'map and contract services open from the same streamed service floor');
  await shot('services');
  await p.locator('#view').click({ force: true, position: { x: 900, y: 500 } });
  await p.evaluate(() => H.refocusGame());
  await p.sim(.2);

  r = await stage('collision-activity', async () => {
    const { P, lift, T, use, close, run, state } = H;
    await lift(/Aviation Lounge/);
    const before = P.pos.x; B.face(before + 20, P.pos.y, P.pos.z); B.key('KeyW', true); run(.8); B.key('KeyW', false); run(.1);
    const wall = P.pos.x < before + 2.5;
    await use(/Start a table activity/, () => T.floorRoom().uses.find(u => /table activity/i.test(u.label)).pos);
    const cards = !!document.querySelector('.sheeted');
    await close();
    return { ...state(), wall, cards };
  });
  p.ok(r.wall && r.cards && r.floors === 1, 'the exterior wall blocks ordinary movement and the lounge starts an existing activity');
  await shot('lounge');

  r = await stage('roof-craft', async () => {
    const { lift, G, P, use, wait, run, state } = H;
    await lift(/Aviation terrace/);
    await wait(500); run(.5);
    const down = G.handles.find(h => /roof lift down/i.test(h.label));
    const call = G.handles.find(h => /spacecraft to the terrace/i.test(h.label));
    if (!call || !down) throw new Error('roof interaction handles absent');
    await use(/Call your spacecraft to the terrace/, () => call.pos, 30); run(7);
    const v = G.vehicles.find(q => q.owned && q.zone === 'city' && Math.abs(q.pos.y - 80) < 30);
    if (!v) throw new Error('spacecraft did not land at tower terrace');
    await use(/Board/, () => ({ x: v.pos.x, y: v.pos.y - v.D.rest, z: v.pos.z }), 30);
    run(.4);
    return { ...state(), craft: v.D.name, down: !!down, y: v.pos.y };
  });
  p.ok(r.mode === 'fly' && r.craft && r.down, 'roof lift calls and boards the player spacecraft on the existing Anchorage terrace');
  await shot('roof');
}, phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 720 });
