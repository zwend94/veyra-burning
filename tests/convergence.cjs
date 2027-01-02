// The Convergence in the real game: all eight chapters through the mission runner, its handles and its dialogue buttons,
// with a reload in the middle. Travel is by teleport here and the player's enemies are struck directly, so this proves logic,
// not the feel of flying or fighting. `node tests/convergence.cjs refuse` takes the opposite answers and the open ending.
const refuse = process.argv.includes('refuse'), shots = process.argv.includes('shots');
require('./lib.cjs').run(async p => {
  const boot = () => p.evaluate(refuse => {
    const { G, P, missions } = VB, wait = ms => new Promise(r => setTimeout(r, ms));
    const LIKE = refuse ? [/^Say nothing/, /Compare copies/, /The cutter/, /The cistern/, /^Publish/, /Let the measure stand/, /last burst/, /leave the crest/, /Stay on one roll/, /It found them/, /^No beds/, /^Always/, /own book/, /One trusted house/, /^Close the sitting/, /^Unratified/]
      : [/^Say it out loud/, /File it in the open/, /families first/, /Keep the bearing/, /Strike the count/, /Go home, Gargorian/, /^Take the launch/, /spare medkit/, /^Take the thirty/, /^Which lane/, /^Thank her/, /^For one year/, /A copy at every port/, /takes a turn/, /^Close the sitting/, /Common Passage Charter/];
    window.W = {
      log: [], wait, run(s) { for (let i = 0; i < s * 30; i++) if (!VB.G.frozen) VB.step(1 / 30); },
      obj: () => missions.jobObjective(), mark: () => missions.markers().find(m => m.kind === 'job'),
      async reveal() { for (let i = 0; i < 6; i++) { const n = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent && !b.disabled); if (!n) return; n.click(); await wait(20); } },
      async press(re) { await W.reveal(); const b = [...document.querySelectorAll('.talk button.opt')].find(b => b.offsetParent && !b.disabled && new RegExp(re).test(b.innerText)); b?.click(); await wait(60); W.run(.1); return !!b; },
      async talk(only) { // press what an ordinary player could press
        let none = 0; for (let i = 0; i < 160; i++) {
          await W.reveal(); const all = [...document.querySelectorAll('.talk button.opt')].filter(b => b.offsetParent && !b.disabled); if (!all.length) { if (++none > 2) return; await wait(30); W.run(.04); continue; } none = 0;
          const name = b => b.innerText.replace(/^\W*\d\W*/, '').trim(), b = all.find(b => (only || LIKE).some(r => r.test(name(b)))) || all[0];
          if (all.length > 1) W.log.push(name(b).split('\n')[0]); b.click(); await wait(25); W.run(.07);
        }
        throw Error('a conversation did not end: ' + document.querySelector('.talk').innerText);
      },
      fly(q) { const v = G.vehicles.find(v => v.type === G.ship); if (G.mode === 'foot') { VB.enter(v); W.run(.1); } G.veh.pos.copy(q); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; P.pos.copy(q); },
      async stand(q) { const z = G.zone; if (G.mode !== 'foot') { await VB.spawnAt({ city: 'halden', space: 'zenith', kharuun: 'ashwater', elyndra: 'crownwater', chandra: 'chandra-votive', habes: 'glassmere' }[z]); await wait(60); W.run(.2); } if (q) G.api.placeAtPoint(q.x + 1, q.y + .3, q.z + 1.2); W.run(.15); },
      async chapter(kind) { // play one chapter to its end
        const n = G.flags.convergence?.done?.length || 0, seen = []; let stuck = 0;
        for (let i = 0; i < 400; i++) {
          await W.talk(); const o = W.obj(); if (!o) break;
          if (seen.at(-1) !== o.text) { seen.push(o.text); stuck = 0; } else if (++stuck > 30) throw Error(`stuck in ${kind}: ${JSON.stringify(o)} zone ${G.zone} mode ${G.mode} mark ${JSON.stringify(W.mark())}`);
          const s = o.sub || '', to = /Fly at (\w+)|pick (\w+) and skip/.exec(s), away = /orbit up|Take your ship up/.test(s);
          if (to || away) { // the next hop, as the hint on screen says
            const word = to?.[1] || to?.[2], home = { Kharuun: 'kharuun', Elyndra: 'elyndra', Chandra: 'chandra', Habes: 'habes', Veyra: 'city' };
            if (away) { await W.stand(); W.fly(P.pos); VB.setZone(G.zone === 'city' ? 'space' : G.zone + '-orbit'); }
            else if (/^Fly at/.test(s)) { await VB.spawnAt({ kharuun: 'ashwater', elyndra: 'crownwater', chandra: 'chandra-votive', habes: 'glassmere', city: 'halden' }[home[word]]); await wait(250); }
            else VB.setZone(home[word] === 'city' ? 'space' : home[word] + '-orbit');
            G.zone !== 'city' && W.run(.4); W.run(.2); continue;
          }
          const m = W.mark(); if (!m) { W.run(.5); continue; }
          const foes = G.ents.filter(e => e.alive && (e.name === 'Salvor' || e.name === 'Salvor gunship' || e.type === 'thug' || (e.name === 'Landar Gargorian' && e.faction === 'pirate')));
          if (foes.length && G.zone === m.zone) { for (const e of foes) { if (e.name === 'Landar Gargorian') { W.fly(e.pos.clone().add({ x: 0, y: 40, z: 200 })); e.shield = 0; e.hull = e.hullMax * .3; } else e.hit(9999, P); } P.hp = P.maxHp; if (G.veh) { G.veh.hull = G.veh.hullMax; } W.run(.5); continue; }
          const talker = /Registrar|Quellan|Return to Odessa/.test(o.text);
          if (G.zone === 'city' && m.zone === 'space') { W.fly(P.pos); VB.setZone('space'); W.run(.2); continue; }
          if (G.zone === 'space' && m.zone === 'city') { VB.spawnAt('halden'); await wait(200); W.run(.3); continue; }
          if (talker) { await W.stand(); missions.talkTo(/Odessa/.test(o.text) ? 'odessa' : /Anwe/.test(o.text) ? 'anwe' : 'quellan'); await wait(60); continue; }
          if (/Dock at the Zenith|delegates|three clauses|Comptroller/.test(o.text)) { if (G.mode !== 'foot') { VB.spawnAt('zenith'); await wait(150); W.run(.3); } }
          const foot = ['city', 'kharuun', 'elyndra', 'chandra', 'habes'].includes(G.zone) && !/tide marks|buoy while/.test(o.text) || /Zenith|delegates|clauses|Comptroller/.test(o.text);
          if (!foot) { W.fly(m.pos.clone().add({ x: 0, y: 12, z: /tide marks/.test(o.text) ? 0 : 90 })); W.run(/Hold the lane|at the door/.test(o.text) ? 3 : .6); await wait(5); continue; }
          await W.stand(m.pos); if (W.obj()?.text !== o.text) continue; m.pos = W.mark()?.pos || m.pos;
          const h = G.handles.filter(h => h.zone === G.zone && h.footOnly && /^(Talk to|Read:|Open the sitting)/.test(h.label) && h.pos.distanceTo(m.pos) < 2.5)[0];
          if (h) { const near = P.pos.distanceTo(h.pos) < h.r + .6; if (!near) throw Error(`cannot stand by ${h.label}: ${P.pos.distanceTo(h.pos).toFixed(1)} m, at ${P.pos.toArray().map(Math.round)} for ${h.pos.toArray().map(Math.round)}`); h.f(); await wait(60); } else W.run(.4);
        }
        const c = G.flags.convergence; return { ok: c?.done?.length === n + 1 && c.done.includes(kind), seen, log: W.log.splice(0), picks: c?.picks, credits: G.credits, title: missions.jobTitle() };
      },
    };
  }, refuse);
  await boot();
  const start = await p.evaluate(async () => {
    const { G, missions } = VB, o = {}; G.credits = 0; missions.talkTo('odessa'); await W.wait(100); await W.reveal(); o.early = /opposite of a delivery/.test(document.body.innerText); [...document.querySelectorAll('.talk header button')].at(-1)?.click(); await W.wait(120);
    G.story = 1; missions.start(); W.run(14); o.call = !!G.flags.convergence?.heard; o.opening=missions.objective()?.text; missions.talkTo('odessa'); await W.wait(100);
    o.offer = await W.press('opposite of a delivery'); await W.talk(); W.run(.2); o.job = missions.jobTitle(); o.selected=G.flags.convergence?.first; return o;
  });
  p.ok(!start.early && !start.call && /Brannik/.test(start.opening) && start.offer && start.selected && start.job === 'The Ship That Arrived', `closed during the tutorial, then explicitly chosen from Odessa without replacing the opening ${JSON.stringify(start)}`);
  const play = async kind => {
    const r = await p.evaluate(async kind => { try { return await W.chapter(kind); } catch (e) { return { err: e.message, log: W.log }; } }, kind);
    p.ok(r.ok, `${kind} ${r.ok ? `${r.seen.length} steps, chose ${JSON.stringify(r.log)}` : JSON.stringify(r)}`);
    if (!r.ok) throw Error(kind + ' cannot be finished');
    if (shots) await p.shot('cv-' + kind); return r;
  };
  const next = re => p.evaluate(async re => { W.run(6); await W.wait(80); const ok = await W.press(re); W.run(.3); return ok && VB.missions.jobTitle(); }, re);
  await play('cv_arrivals');
  p.ok(await next('Water, Signed For'), 'the next chapter offers itself'); await play('cv_kharuun');
  p.ok(await next('Head Count'), 'three worlds in any order: Chandra first, offered on Kharuun'); await play('cv_chandra');
  // a reload in the middle of a chapter keeps the job, its checkpoint and the answers so far
  const before = await (async () => { await next('Kept Observation'); return p.evaluate(() => { VB.G.api.save(); return { job: VB.missions.jobTitle(), picks: { ...VB.G.flags.convergence.picks } }; }); })();
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); await boot();
  const after = await p.evaluate(() => { W.run(.3); return { job: VB.missions.jobTitle(), picks: { ...VB.G.flags.convergence.picks } }; });
  p.ok(before.job === 'The Kept Observation' && JSON.stringify(before) === JSON.stringify(after), `a reload keeps chapter and answers ${JSON.stringify(after)}`);
  await play('cv_elyndra');
  for (const [k, re] of [['cv_habes', 'Courtesy of the House'], ['cv_margin', 'New Hope'], ['cv_table', 'Terms at the Table'], ['cv_lane', 'Next Departure']]) { p.ok(await next(re), `${k} offered`); await play(k); }
  const end = await p.evaluate(async () => { const { G } = VB; const f = G.flags; VB.spawnAt('halden'); W.run(.3); VB.missions.talkTo('odessa'); await W.wait(100); await W.reveal(); const leads = /Who is asking for me now/.test(document.body.innerText);
    return { res: f.convergence.resolution, leads, touched: ['kharuun', 'elyndra', 'chandra', 'habes'].map(k => f[k]?.step || 0), hush: !!f.hush, story: G.story, credits: G.credits }; });
  const late = await p.evaluate(() => ({ ...VB.G.flags.convergence.picks }));
  p.ok(late.lamp === (refuse ? 'thanked' : 'relit') && late.sceld === (refuse ? 'refused' : 'thanked'), `the lamp and the Marshal were answered ${late.lamp} ${late.sceld}`);
  p.ok(end.res === (refuse ? 'open' : 'charter') && end.leads && end.touched.every(n => n === 0) && !end.hush && end.story === 1, `ended, five leads, and no other campaign moved ${JSON.stringify(end)}`);
  const handoff = await p.evaluate(async refuse => {
    const { G, missions } = VB;
    const offer = missions.journal().available.find(o => o.id === 'offer:sg_lanterns1');
    const pressWhenReady = async label => {
      // The open offer lazy-loads the book. A streamed city can still be settling while it arrives.
      for (let i = 0; i < 80; i++) {
        if (await W.press(label)) return true;
        await W.wait(50);
      }
      return false;
    };
    const keptOpen = await pressWhenReady('Lantern Section');
    const briefed = await pressWhenReady('Who is asking for me');
    const heardResolution = await pressWhenReady(refuse ? 'Who will go anyway' : 'Who has a tender');
    const accepted = await pressWhenReady('I will go and meet her');
    for (let i = 0; i < 40 && !missions.jobStep()?.real; i++) { await W.wait(50); W.run(.1); }
    const mark = W.mark();
    return {
      offeredAtHalden: offer?.giver === 'odessa' && offer.zone === 'city',
      keptOpen, briefed, heardResolution, accepted,
      job: missions.jobKind(), destination: mark?.zone, contact: mark?.label,
      sameCredits: G.credits,
    };
  }, refuse);
  p.ok(handoff.offeredAtHalden && handoff.keptOpen && handoff.briefed && handoff.heardResolution && handoff.accepted
    && handoff.job === 'sg_lanterns1' && handoff.destination === 'space' && handoff.contact === 'Alis Denn'
    && handoff.sameCredits === end.credits, `the finale leads through its passage terms to Alis at Zenith ${JSON.stringify(handoff)}`);
}).catch(e => { console.log(e); process.exit(1); });
