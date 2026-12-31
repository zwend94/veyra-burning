// One book of the Long Lane in the real game: every chapter through the mission runner, its handles and its dialogue buttons,
// with a reload in the middle. Travel is by teleport and enemies are struck directly, so this proves logic, placement and
// that every person can be reached, not the feel of flying or fighting.
//   node tests/saga.cjs lanterns            first answers          node tests/saga.cjs lanterns 1       second answers
//   node tests/saga.cjs rooms late     a shelf book opened after A Different Medium, when Corrin is missing; `after`: opened after The Lamp Line
const args = process.argv.slice(2), relief = args.includes('--waterline'), id = args.find(a => /^[a-z]+$/.test(a) && !['shots', 'late', 'after'].includes(a)) || 'rooms', pass = Number(args.find(a => /^\d$/.test(a)) || 0), shots = args.includes('shots'), late = args.includes('after') ? 'lamps' : args.includes('late') ? 'lull' : '';
require('./lib.cjs').run(async p => {
  const boot = () => p.evaluate(async pass => {
    const { G, P, missions } = VB, wait = ms => new Promise(r => setTimeout(r, ms)), HOME = { city: 'halden', space: 'zenith', kharuun: 'ashwater', elyndra: 'crownwater', chandra: 'chandra-votive', habes: 'glassmere' };
    const NAME = { Kharuun: 'kharuun', Elyndra: 'elyndra', Chandra: 'chandra', Habes: 'habes', Veyra: 'city' }, NO = /^(Not yet|Another time|Later|Leave$|Let me)/m;
    window.W = {
      wait, log: [], run(s, dt = 1 / 30) { for (let i = 0, n = Math.round(s / dt); i < n; i++) if (!G.frozen) VB.step(dt); },
      async reveal() { for (let i = 0; i < 6; i++) { const n = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent && !b.disabled); if (!n) return; n.click(); await wait(12); } },
      async talk(re) {
        let none = 0;
        for (let i = 0; i < 160; i++) {
          await W.reveal(); const all = [...document.querySelectorAll('.talk button.opt')].filter(b => b.offsetParent && !b.disabled), name = b => b.innerText.replace(/^\W*\d\W*/, '').trim();
          if (!all.length) { if (++none > 2) return; await wait(15); W.run(.04); continue; } none = 0;
          const real = all.filter(b => !NO.test(name(b))), b = (re && all.find(b => re.test(name(b)))) || real[pass % real.length] || all[0]; if (re && re.test(name(b))) re = null;
          if (real.length > 1) W.log.push(name(b).split('\n')[0]); b.click(); await wait(15); W.run(.07);
        }
        throw Error('a conversation did not end: ' + document.querySelector('.talk')?.innerText);
      },
      fly(q) { if (G.mode === 'foot') { VB.enter(G.vehicles.find(v => v.type === G.ship)); W.run(.1); } if (q) { G.veh.pos.copy(q); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; P.pos.copy(q); } },
      async stand(q) { if (G.mode !== 'foot') { await VB.spawnAt(HOME[G.zone]); await wait(60); W.run(.2); } if (q) G.api.placeAtPoint(q.x + 1, q.y + .3, q.z + 1.2); W.run(.15); },
      heal() { P.hp = P.maxHp; if (G.veh) { G.veh.hull = G.veh.hullMax; } },
      async go(zone) { // one hop at a time, as the hint on screen says
        for (let i = 0; i < 6 && G.zone !== zone; i++) {
          if (zone === 'city') { VB.spawnAt('halden'); await wait(200); }
          else if (HOME[G.zone] && G.zone !== 'space') { await W.stand(); W.fly(P.pos); VB.setZone(G.zone === 'city' ? 'space' : G.zone + '-orbit'); await wait(120); }
          else if (zone === 'space' || /-orbit$/.test(zone)) { VB.setZone(zone); await wait(120); }
          else if (G.zone !== zone + '-orbit') { VB.setZone(zone + '-orbit'); await wait(120); }
          else { await VB.spawnAt(HOME[zone]); await wait(250); }
          W.run(.4);
        }
        if (G.zone !== zone) throw Error(`cannot get to ${zone} from ${G.zone}`);
      },
      async chapter(kind) {
        const seen = []; let reliefShips = 0; const at0 = () => missions.jobKind() === kind; let last = '', stuck = 0;
        for (let i = 0; i < 700 && at0(); i++) {
          await W.talk(); if (!at0()) break; const s = missions.jobStep()?.real, o = missions.jobObjective(); if (!s) { await wait(40); W.run(.1); if (i > 100) throw Error('the book never arrived'); continue; }
          if (last !== o.text) { seen.push([s.verb, o.text]); last = o.text; stuck = 0; } else if (++stuck > 60) throw Error(`stuck at ${s.verb} "${o.text}" sub "${o.sub}" zone ${G.zone} mode ${G.mode} me ${P.pos.toArray().map(Math.round)} mark ${JSON.stringify(s.marker?.())}`);
          W.heal(); const t = /Fly at (\w+)|pick (\w+) and skip/.exec(o.sub || ''), m = s.marker?.();
          if (t) { const w = NAME[t[1] || t[2]], orbit = w === 'city' ? 'space' : w + '-orbit'; if (G.zone !== orbit) await W.go(orbit); else await W.go(w); continue; }
          if (/Take your ship up/.test(o.sub || '')) { await W.go(G.zone === 'city' ? 'space' : G.zone + '-orbit'); continue; }
          if (m && m.zone !== G.zone) { await W.go(m.zone); continue; }
          const foes = G.ents.filter(e => e.alive && e.mission !== false && e.faction === 'pirate' && (s.d?.foes?.includes(e) || s.d?.e === e));
          if (s.verb === 'npc') { await W.stand(); missions.talkTo(s.talk); await wait(40); continue; }
          if (s.verb === 'ask') { W.run(.5); continue; }
          if (s.verb === 'duel' && foes.length) { const e = foes[0]; if (s.foot) await W.stand(e.pos.clone().setY(e.pos.y - 1.1)); else W.fly(e.pos.clone().add({ x: 0, y: 40, z: 200 })); e.shield = 0; e.hull = e.hullMax * .2; W.run(.3); continue; }
          if (foes.length) { for (const e of foes) for (let k = 0; k < 6 && e.alive; k++) e.hit(9999, P); W.run(.3); if (foes.some(e => e.alive)) foes.forEach(e => { if (e.alive) { e.shield = 0; e.guard = 0; e.hull = 1; e.hit(50, P); } }); }
          if (s.verb === 'meet') {
            await W.stand(m.pos); if (missions.jobStep()?.real !== s) continue; const mark = s.marker()?.pos, h = G.handles.filter(h => h.zone === G.zone && h.footOnly && h.pos.distanceTo(mark) < 1.5).sort((a, b) => a.pos.distanceTo(mark) - b.pos.distanceTo(mark))[0];
            if (!h) { W.run(.2); continue; } if (P.pos.distanceTo(h.pos) > h.r + .6) throw Error(`cannot stand by ${h.label}: ${P.pos.distanceTo(h.pos).toFixed(1)} m, at ${P.pos.toArray().map(Math.round)} for ${h.pos.toArray().map(Math.round)}`);
            h.f(); await wait(40); continue;
          }
          if (s.foot) { await W.stand(m.pos); W.run(s.verb === 'hold' ? 3 : s.verb === 'quiet' ? 1.5 : .4); continue; }
          if (s.verb === 'course') { W.fly(m.pos); W.run(.2); continue; }
          if (s.verb === 'tail') { W.fly(m.pos.clone().add({ x: 0, y: 30, z: 330 })); W.run(1); continue; }
          if (s.verb === 'escort') {
            reliefShips = Math.max(reliefShips, G.ents.filter(e => e.alive && e.name === 'Waterline Relief One').length);
            W.fly(m.pos.clone().add({ x: 0, y: 90, z: 90 })); W.run(4); continue; }
          W.fly(m.pos.clone().add({ x: 0, y: 12, z: s.verb === 'dash' ? 0 : 60 })); W.run(.6); await wait(3);
        }
        return { ok: !at0(), seen, reliefShips, log: W.log.splice(0), done: G.flags.saga };
      },
    };
  }, pass);
  await boot();
  const start = await p.evaluate(async ([id, pass, late, relief]) => {
    const { G, missions } = VB, { BOOK } = await import('/js/saga-books.js'), CV = await import('/js/convergence-state.js'), need = new Set(), add = i => (BOOK[i]?.needs || []).forEach(n => { if (n !== 'cv' && !need.has(n)) { need.add(n); add(n); } }); add(id); if (late) { need.add(late); add(late); need.delete(id); }
    const turn = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[pass % v.length]]));
    G.story = 1; G.flags.convergence = { v: 1, heard: true, done: [...CV.KINDS], picks: turn(CV.PICKS), resolution: 'open' };
    G.flags.saga = { v: 1, heard: [], books: Object.fromEntries([...need].map(n => [n, { done: BOOK[n].chapters.length, picks: turn(BOOK[n].picks) }])) };
    if (relief) {
      const { WATERLINE_OPERATION } = await import('/js/waterline-fleet.js');
      const { startMilitaryOperation } = await import('/js/military-operations.js');
      const record = startMilitaryOperation(WATERLINE_OPERATION);
      for (const objective of ['picket', 'mast', 'approach']) record.objectives[objective] = 'kindling';
      G.flags.militaryOperations = { [WATERLINE_OPERATION]: { ...record, ended: true, winner: 'kindling', settlement: 'public' } };
    }
    missions.start(); W.run(.2); const listed = missions.journal().available.some(o => o.id === `offer:sg_${id}1`);
    W.run(16); await W.wait(50); missions.talkTo(BOOK[id].giver); await W.wait(80); const b = BOOK[id]; await W.talk(new RegExp('^' + b.title)); W.run(.2);
    if (!missions.jobTitle()) { await W.wait(250); missions.talkTo(b.giver); await W.wait(80); await W.talk(new RegExp('^' + b.title)); W.run(.2); } // Brannik's first talk belongs to the main story
    for (let i = 0; i < 40 && !missions.jobTitle(); i++) { await W.wait(50); await W.talk(); W.run(.05); }
    return { listed, heard: G.flags.saga.heard.length, job: missions.jobTitle(), want: b.chapters[0].title, titles: b.chapters.map(c => c.title), ending: b.picks.ending[pass % b.picks.ending.length] };
  }, [id, pass, late, relief]);
  p.ok(start.listed && start.heard === 1 && start.job === start.want, `${id}: listed in the journal, called once and taken from its giver ${JSON.stringify(start)}`);
  if (start.job !== start.want) throw Error('the book cannot be started');
  for (let n = 0; n < start.titles.length; n++) {
    if (n) { const got = await p.evaluate(async title => { // the offer opens by itself; a dialogue ignores a press in its first moments, as it does for a player
      W.run(6); for (let i = 0; i < 40 && !VB.missions.jobTitle(); i++) { await W.wait(60); await W.reveal(); [...document.querySelectorAll('.talk button.opt')].find(b => b.innerText.includes(title))?.click(); await W.wait(20); W.run(.1); }
      return VB.missions.jobTitle(); }, start.titles[n]); p.ok(got === start.titles[n], `chapter ${n + 1} offers itself: ${got}`); if (got !== start.titles[n]) throw Error('no next chapter'); }
    if (n === 1 && !pass) { // a reload in the middle keeps the job, its checkpoint and the answers so far
      const before = await p.evaluate(() => { VB.G.api.save(); return JSON.stringify([VB.missions.jobTitle(), VB.G.flags.saga]); });
      await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); await boot();
      const after = await p.evaluate(async () => { W.run(.3); await W.wait(300); W.run(.3); return JSON.stringify([VB.missions.jobTitle(), VB.G.flags.saga]); }); p.ok(require('node:util').isDeepStrictEqual(JSON.parse(before), JSON.parse(after)), `a reload keeps the chapter and the answers ${after}`);
    }
    const r = await p.evaluate(async kind => { try { return await W.chapter(kind); } catch (e) { return { err: e.message, log: W.log }; } }, `sg_${id}${n + 1}`);
    p.ok(r.ok && r.done?.books?.[id]?.done === n + 1, `chapter ${n + 1} ${r.ok ? `${r.seen.map(s => s[0]).join(', ')}; chose ${JSON.stringify(r.log)}` : JSON.stringify(r)}`);
    if (!r.ok) throw Error(`chapter ${n + 1} cannot be finished`);
    if (relief && n === 4) {
      p.ok(r.reliefShips === 1, `the signed Waterline receipt supplied exactly one allied fighter (${r.reliefShips})`);
      const after = await p.evaluate(async () => {
        const { WATERLINE_OPERATION } = await import('/js/waterline-fleet.js');
        return {
          settlement: VB.G.flags.militaryOperations?.[WATERLINE_OPERATION]?.settlement,
          ships: VB.G.ents.filter(e => e.alive && e.name === 'Waterline Relief One').length,
        };
      });
      p.ok(after.settlement === 'public' && !after.ships, 'the escort cleaned up without changing the Waterline receipt');
    }
    if (shots) await p.shot(`saga-${id}-${n + 1}`);
  }
  const end = await p.evaluate(id => ({ s: VB.G.flags.saga.books[id], log: VB.G.journal.log.slice(-3).map(l => l.text), story: VB.G.story, local: ['kharuun', 'elyndra', 'chandra', 'habes'].map(k => VB.G.flags[k]?.step || 0) }), id);
  p.ok(end.s.picks.ending === start.ending && end.story === 1 && end.local.every(n => !n), `ended as ${end.s.picks.ending}, and no other campaign moved ${JSON.stringify(end)}`);
}).catch(e => { console.log(e); process.exit(1); });
