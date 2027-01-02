// One book of the Long Lane in the real game: every chapter through the mission runner, its handles and its dialogue buttons,
// with a reload in the middle. Travel is by teleport and enemies are struck directly, so this proves logic, placement and
// that every person can be reached, not the feel of flying or fighting.
//   node tests/saga.cjs lanterns            first answers          node tests/saga.cjs lanterns 1       second answers
//   node tests/saga.cjs rooms late     a shelf book opened after A Different Medium, when Corrin is missing; `after`: opened after The Lamp Line
const args = process.argv.slice(2), checkpoints = args.includes('--waterline-checkpoints'), relief = checkpoints ? 'checkpoints' : args.find(a => a.startsWith('--waterline='))?.split('=')[1] || (args.includes('--waterline') ? 'public' : ''), first = args.includes('--muster-only') ? 3 : 0, phone = args.includes('--phone'), id = args.find(a => /^[a-z]+$/.test(a) && !['shots', 'late', 'after'].includes(a)) || 'rooms', pass = Number(args.find(a => /^\d$/.test(a)) || 0), shots = args.includes('shots'), late = args.includes('after') ? 'lamps' : args.includes('late') ? 'lull' : '';
if (relief && (!['public', 'witnesses', 'partial', 'absent', 'checkpoints'].includes(relief) || id !== 'lull')) throw Error('waterline variants require Book V (lull)');
if (first && !relief) throw Error('--muster-only requires a waterline variant');
require('./lib.cjs').run(async p => {
  const supportName = relief === 'public' ? 'Waterline Relief One' : relief === 'witnesses' ? 'Waterline Witness Flight' : '';
  const boot = () => p.evaluate(async ({ pass, relief }) => {
    const { G, P, missions } = VB, wait = ms => new Promise(r => setTimeout(r, ms)), HOME = { city: 'halden', space: 'zenith', kharuun: 'ashwater', elyndra: 'crownwater', 'elyndra-orbit': 'chart-assembly', chandra: 'chandra-votive', habes: 'glassmere' };
    const NAME = { Kharuun: 'kharuun', Elyndra: 'elyndra', Chandra: 'chandra', Habes: 'habes', Veyra: 'city' }, NO = /^(Not yet|Another time|Later|Leave$|Let me)/m;
    window.W = {
      wait, log: [], reliefBriefs: new Set(), heardRelief() {
        if (!relief) return; const t = document.querySelector('.talk')?.innerText || '';
        for (const [key, re] of Object.entries({ public: /Roun sent a relief pilot/, witnesses: /pilots who carried the witnessed Waterline receipt/, partial: /Ashwater sent its partial convoy report/ })) if (re.test(t)) W.reliefBriefs.add(key);
      }, run(s, dt = 1 / 30) { for (let i = 0, n = Math.round(s / dt); i < n; i++) if (!G.frozen) VB.step(dt); },
      async reveal() { for (let i = 0; i < 6; i++) { W.heardRelief(); const n = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent && !b.disabled); if (!n) return; n.click(); await wait(12); } },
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
          else if (HOME[G.zone] && G.zone !== 'space' && !G.zone.endsWith('-orbit')) { await W.stand(); W.fly(P.pos); VB.setZone(G.zone === 'city' ? 'space' : G.zone + '-orbit'); await wait(120); }
          else if (zone === 'space' || /-orbit$/.test(zone)) { VB.setZone(zone); await wait(120); }
          else if (G.zone !== zone + '-orbit') { VB.setZone(zone + '-orbit'); await wait(120); }
          else { await VB.spawnAt(HOME[zone]); await wait(250); }
          W.run(.4);
        }
        if (G.zone !== zone) throw Error(`cannot get to ${zone} from ${G.zone}`);
      },
      async chapter(kind, stop = null) {
        const seen = []; let reliefShips = 0, reliefTarget = false, reliefFired = false, attempted = false, resource = null; const at0 = () => missions.jobKind() === kind, reached = () => stop !== null && at0() && (missions.jobState()?.i ?? -1) >= stop; let last = '', stuck = 0;
        for (let i = 0; i < 700 && at0() && !reached(); i++) {
          await W.talk(); if (!at0() || reached()) break; const s = missions.jobStep()?.real, o = missions.jobObjective(); if (!s) { await wait(40); W.run(.1); if (i > 100) throw Error('the book never arrived'); continue; }
          if (last !== o.text) { seen.push([s.verb, o.text]); last = o.text; stuck = 0; } else if (++stuck > 60) throw Error(`stuck at ${s.verb} "${o.text}" sub "${o.sub}" zone ${G.zone} mode ${G.mode} me ${P.pos.toArray().map(Math.round)} mark ${JSON.stringify(s.marker?.())}`);
          W.heal(); const t = /Fly at (\w+)|pick (\w+) and skip/.exec(o.sub || ''), m = s.marker?.();
          if (t) { const w = NAME[t[1] || t[2]], orbit = w === 'city' ? 'space' : w + '-orbit'; if (G.zone !== orbit) await W.go(orbit); else await W.go(w); continue; }
          if (/Take your ship up/.test(o.sub || '')) { await W.go(G.zone === 'city' ? 'space' : G.zone + '-orbit'); continue; }
          if (m && m.zone !== G.zone) { await W.go(m.zone); continue; }
          const foes = G.ents.filter(e => e.alive && e.mission !== false && e.faction === 'pirate' && (s.d?.foes?.includes(e) || s.d?.e === e));
          if (s.verb === 'npc') { await W.stand(); missions.talkTo(s.talk); await wait(40); continue; }
          if (s.verb === 'ask') { W.run(.5); continue; }
          if (s.verb === 'duel' && foes.length) { const e = foes[0]; if (s.foot) await W.stand(e.pos.clone().setY(e.pos.y - 1.1)); else W.fly(e.pos.clone().add({ x: 0, y: 40, z: 200 })); e.shield = 0; e.hull = e.hullMax * .2; W.run(.3); continue; }
          if (relief && s.verb === 'escort' && foes.length && !attempted) {
            attempted = true;
            const ally = G.ents.find(e => e.alive && ['Waterline Relief One','Waterline Witness Flight'].includes(e.name));
            if (ally) {
              let burst = ally.ai.burst || 0;
              // Give the ordinary allied AI time to acquire and engage the deserters
              // before the existing staged combat shortcut clears the wave.
              for (let k = 0; k < 200 && ally.alive && foes.some(e => e.alive); k++) {
                W.run(.1);
                const aimed = foes.includes(ally.ai.tgt), now = ally.ai.burst || 0;
                reliefTarget ||= aimed; reliefFired ||= aimed && now > burst; burst = now;
                if (reliefFired) break;
              }
            }
            VB.draw(); const r = VB.renderer.info;
            resource = { draws:r.render.calls, ktris:Math.round(r.render.triangles/1000), geometries:r.memory.geometries, textures:r.memory.textures, heapMB:performance.memory ? +(performance.memory.usedJSHeapSize/1048576).toFixed(1) : null };
          }
          if (foes.length) { for (const e of foes) for (let k = 0; k < 6 && e.alive; k++) e.hit(9999, P); W.run(.3); if (foes.some(e => e.alive)) foes.forEach(e => { if (e.alive) { e.shield = 0; e.guard = 0; e.hull = 1; e.hit(50, P); } }); }
          if (s.verb === 'meet') {
            await W.stand(m.pos); if (missions.jobStep()?.real !== s) continue; const mark = s.marker()?.pos, h = G.handles.filter(h => h.zone === G.zone && h.footOnly && h.pos.distanceTo(mark) < 1.5).sort((a, b) => a.pos.distanceTo(mark) - b.pos.distanceTo(mark))[0];
            if (!h) { W.run(.2); continue; } if (P.pos.distanceTo(h.pos) > h.r + .6) throw Error(`cannot stand by ${h.label}: ${P.pos.distanceTo(h.pos).toFixed(1)} m, at ${P.pos.toArray().map(Math.round)} for ${h.pos.toArray().map(Math.round)}`);
            h.f(); await wait(40); continue;
          }
          if (kind === 'sg_school1' && s.verb === 'dash') {
            await W.stand(m.pos);
            const target = s.marker().pos;
            if (!s.d.on) throw Error('the Sevenbridge clock did not start at the rope');
            try {
              B.key('KeyW', true);
              for (let frame = 0; frame < 18 * 30 && missions.jobStep()?.real === s && s.d.on; frame++) {
                B.face(target.x, P.pos.y + 1.1, target.z);
                W.run(1 / 30);
                if (frame % 30 === 0) await wait(0);
              }
            } finally {
              B.key('KeyW', false);
            }
            if (missions.jobStep()?.real === s) throw Error(`the towpath clock ran out at ${P.pos.toArray().map(Math.round)} heading to ${target.toArray().map(Math.round)}`);
            continue;
          }
          if (s.foot) { await W.stand(m.pos); W.run(s.verb === 'hold' ? 3 : s.verb === 'quiet' ? 1.5 : .4); continue; }
          if (s.verb === 'course') { W.fly(m.pos); W.run(.2); continue; }
          if (s.verb === 'tail') { W.fly(m.pos.clone().add({ x: 0, y: 30, z: 330 })); W.run(1); continue; }
          if (s.verb === 'escort') {
            reliefShips = Math.max(reliefShips, G.ents.filter(e => e.alive && ['Waterline Relief One','Waterline Witness Flight'].includes(e.name) && e.faction === 'kindling').length);
            W.fly(m.pos.clone().add({ x: 0, y: 90, z: 90 })); W.run(4); continue; }
          W.fly(m.pos.clone().add({ x: 0, y: 12, z: s.verb === 'dash' ? 0 : 60 })); W.run(.6); await wait(3);
        }
        const reliefBriefs = [...W.reliefBriefs]; W.reliefBriefs.clear();
        return { ok: stop === null ? !at0() : reached(), seen, reliefShips, reliefBriefs, reliefTarget, reliefFired, resource, log: W.log.splice(0), done: G.flags.saga };
      },
    };
  }, { pass, relief });
  await boot();
  if (checkpoints) {
    // One browser, only the two relevant existing chapter checkpoints per
    // variant. This deliberately does not claim the rest of the book was played.
    for (const settlement of ['witnesses','partial','absent']) {
      const before = await p.evaluate(async settlement => {
        const { G, missions } = VB, { BOOK } = await import('/js/saga-books.js'), CV = await import('/js/convergence-state.js');
        const { WATERLINE_OPERATION } = await import('/js/waterline-fleet.js'), { startMilitaryOperation } = await import('/js/military-operations.js');
        const need = new Set(), add = i => (BOOK[i]?.needs || []).forEach(n => { if (n !== 'cv' && !need.has(n)) { need.add(n); add(n); } }); add('lull');
        const picks = o => Object.fromEntries(Object.entries(o).map(([k,v]) => [k,v[0]]));
        missions.start(); W.reliefBriefs.clear();
        G.story=1; G.flags.convergence={ v:1,heard:true,done:[...CV.KINDS],picks:picks(CV.PICKS),resolution:'open' };
        G.flags.saga={ v:1,heard:['lull'],books:Object.fromEntries([...need].map(n => [n,{done:BOOK[n].chapters.length,picks:picks(BOOK[n].picks)}])) };
        G.flags.saga.books.lull={done:3,picks:{sceld:BOOK.lull.picks.sceld[0]}};
        delete G.flags.militaryOperations;
        if (settlement !== 'absent') {
          const r = startMilitaryOperation(WATERLINE_OPERATION);
          for (const id of settlement === 'partial' ? ['picket'] : ['picket','mast','approach']) r.objectives[id]='kindling';
          G.flags.militaryOperations={ [WATERLINE_OPERATION]:{...r,ended:true,winner:'kindling',settlement} };
        }
        // Restore a real chapter checkpoint through the existing mission save
        // API. All dialogue/actor/escort steps execute in the production runner.
        missions.start(0,{job:{kind:'sg_lull4',seed:1234,i:1,free:true,reward:BOOK.lull.chapters[3].reward}}); W.run(.4);
        return { kind:missions.jobKind(), step:missions.jobState()?.i, record:JSON.stringify(G.flags.militaryOperations?.[WATERLINE_OPERATION] || null) };
      }, settlement);
      p.ok(before.kind === 'sg_lull4' && before.step === 1, `${settlement} restored the actual muster checkpoint`);
      const muster = await p.evaluate(async () => { try { return await W.chapter('sg_lull4',2); } catch(e) { return {err:e.message}; } });
      p.ok(muster.ok && (settlement === 'absent' ? !muster.reliefBriefs.length : muster.reliefBriefs.length === 1 && muster.reliefBriefs[0] === settlement), `${settlement} actual Imka branch ${JSON.stringify(muster.reliefBriefs || muster)}`);
      if (!muster.ok) throw Error(`${settlement} muster checkpoint did not advance`);
      const launch = await p.evaluate(async () => {
        const {G,missions}=VB,{BOOK}=await import('/js/saga-books.js'); missions.start(); G.flags.saga.books.lull={done:4,picks:{sceld:BOOK.lull.picks.sceld[0],senal:BOOK.lull.picks.senal[0]}};
        missions.start(0,{job:{kind:'sg_lull5',seed:5678,i:1,free:true,reward:BOOK.lull.chapters[4].reward}}); W.run(.4); return {kind:missions.jobKind(),step:missions.jobState()?.i};
      });
      p.ok(launch.kind === 'sg_lull5' && launch.step === 1,`${settlement} restored the actual escort checkpoint`);
      const escort = await p.evaluate(async () => { try { return await W.chapter('sg_lull5',2); } catch(e) { return {err:e.message}; } });
      p.ok(escort.ok && escort.reliefShips === (settlement === 'witnesses' ? 1 : 0), `${settlement} escort advanced with exactly ${settlement === 'witnesses'?1:0} relief fighters ${JSON.stringify(escort.err || escort.reliefShips)}`);
      if (!escort.ok) throw Error(`${settlement} escort checkpoint did not advance`);
      if (settlement === 'witnesses') p.ok(escort.reliefTarget && escort.reliefFired,'witness relief fighter acquired and fired at a deserter');
      const limit = phone ? {draws:210,ktris:1460,geometries:550,textures:85,heapMB:260} : {draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
      p.ok(escort.resource && Object.entries(limit).every(([k,v])=>escort.resource[k]!==null&&escort.resource[k]<=v), `${settlement} staged escort render within original ceilings ${JSON.stringify(escort.resource)}`);
      const after=await p.evaluate(() => {
        const {G,missions}=VB;
        const ships=()=>G.ents.filter(e=>e.alive&&['Waterline Relief One','Waterline Witness Flight'].includes(e.name)).length;
        const active=ships(); missions.abandonJob(); W.run(.1);
        return {active,after:ships(),record:JSON.stringify(G.flags.militaryOperations?.['kharuun:waterline']||null),job:missions.jobTitle(),done:G.flags.saga.books.lull.done};
      });
      p.ok(!after.active&&!after.after&&!after.job&&after.done===4&&require('node:util').isDeepStrictEqual(JSON.parse(before.record),JSON.parse(after.record)), `${settlement} escort advance/abandon preserves receipt, no orphan fighter or false chapter completion`);
    }
    return;
  }
  const start = await p.evaluate(async ([id, pass, late, relief, first]) => {
    const { G, missions } = VB, { BOOK } = await import('/js/saga-books.js'), CV = await import('/js/convergence-state.js'), need = new Set(), add = i => (BOOK[i]?.needs || []).forEach(n => { if (n !== 'cv' && !need.has(n)) { need.add(n); add(n); } }); add(id); if (late) { need.add(late); add(late); need.delete(id); }
    const turn = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[pass % v.length]]));
    G.story = 1; G.flags.convergence = { v: 1, heard: true, done: [...CV.KINDS], picks: turn(CV.PICKS), resolution: 'open' };
    G.flags.saga = { v: 1, heard: [], books: Object.fromEntries([...need].map(n => [n, { done: BOOK[n].chapters.length, picks: turn(BOOK[n].picks) }])) };
    if (first) {
      G.flags.saga.heard.push(id);
      G.flags.saga.books[id] = { done:first, picks:{ sceld:BOOK[id].picks.sceld[pass % BOOK[id].picks.sceld.length] } };
    }
    if (relief && relief !== 'absent') {
      const { WATERLINE_OPERATION } = await import('/js/waterline-fleet.js');
      const { startMilitaryOperation } = await import('/js/military-operations.js');
      const record = startMilitaryOperation(WATERLINE_OPERATION);
      for (const objective of relief === 'partial' ? ['picket'] : ['picket', 'mast', 'approach']) record.objectives[objective] = 'kindling';
      G.flags.militaryOperations = { [WATERLINE_OPERATION]: { ...record, ended: true, winner: 'kindling', settlement: relief } };
    }
    missions.start(); W.run(.2); const listed = missions.journal().available.some(o => o.id === `offer:sg_${id}${first+1}`);
    W.run(16); await W.wait(50); missions.talkTo(BOOK[id].giver); await W.wait(80); const b = BOOK[id]; await W.talk(new RegExp('^' + b.title)); W.run(.2);
    if (!missions.jobTitle()) { await W.wait(250); missions.talkTo(b.giver); await W.wait(80); await W.talk(new RegExp('^' + b.title)); W.run(.2); } // Brannik's first talk belongs to the main story
    for (let i = 0; i < 40 && !missions.jobTitle(); i++) { await W.wait(50); await W.talk(); W.run(.05); }
    return { listed, heard: G.flags.saga.heard.length, heardId:G.flags.saga.heard.filter(k=>k===id).length, job: missions.jobTitle(), want: b.chapters[first].title, waterline:JSON.stringify(G.flags.militaryOperations?.['kharuun:waterline'] || null), credits:G.credits, titles: b.chapters.map(c => c.title), ending: b.picks.ending[pass % b.picks.ending.length] };
  }, [id, pass, late, relief, first]);
  p.ok(start.listed && (first ? start.heardId === 1 : start.heard === 1) && start.job === start.want, `${id}: listed in the journal, called once and taken from its giver ${JSON.stringify(start)}`);
  if (start.job !== start.want) throw Error('the book cannot be started');
  for (let n = first; n < start.titles.length; n++) {
    if (n > first) { const got = await p.evaluate(async title => { // the offer opens by itself; a dialogue ignores a press in its first moments, as it does for a player
      W.run(6); for (let i = 0; i < 40 && !VB.missions.jobTitle(); i++) { await W.wait(60); await W.reveal(); [...document.querySelectorAll('.talk button.opt')].find(b => b.innerText.includes(title))?.click(); await W.wait(20); W.run(.1); }
      return VB.missions.jobTitle(); }, start.titles[n]); p.ok(got === start.titles[n], `chapter ${n + 1} offers itself: ${got}`); if (got !== start.titles[n]) throw Error('no next chapter'); }
    if ((n === 1 && !pass) || (relief && n === 4)) { // a reload in the middle keeps the job, its checkpoint and the answers so far
      const before = await p.evaluate(relief => { VB.G.api.save(); return JSON.stringify([VB.missions.jobTitle(), VB.G.flags.saga, ...(relief ? [VB.G.flags.militaryOperations?.['kharuun:waterline'] || null, VB.G.credits] : [])]); }, relief);
      await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); await boot();
      const after = await p.evaluate(async relief => { W.run(.3); await W.wait(300); W.run(.3); return JSON.stringify([VB.missions.jobTitle(), VB.G.flags.saga, ...(relief ? [VB.G.flags.militaryOperations?.['kharuun:waterline'] || null, VB.G.credits] : [])]); }, relief); p.ok(require('node:util').isDeepStrictEqual(JSON.parse(before), JSON.parse(after)), `a reload keeps the chapter and the answers ${after}`);
    }
    const r = await p.evaluate(async kind => { try { return await W.chapter(kind); } catch (e) { return { err: e.message, log: W.log }; } }, `sg_${id}${n + 1}`);
    p.ok(r.ok && r.done?.books?.[id]?.done === n + 1, `chapter ${n + 1} ${r.ok ? `${r.seen.map(s => s[0]).join(', ')}; chose ${JSON.stringify(r.log)}` : JSON.stringify(r)}`);
    if (!r.ok) throw Error(`chapter ${n + 1} cannot be finished`);
    if (relief && n === 3) {
      p.ok(relief === 'absent' ? !r.reliefBriefs.length : r.reliefBriefs.includes(relief) && r.reliefBriefs.length === 1, `Muster Imka acknowledges exactly the saved settlement: ${JSON.stringify(r.reliefBriefs)}`);
    }
    if (relief && n === 4) {
      p.ok(r.reliefShips === (supportName ? 1 : 0), `saved ${relief} receipt supplied ${supportName ? 'exactly one allied fighter' : 'no fighter'} (${r.reliefShips})`);
      if (supportName) p.ok(r.reliefTarget && r.reliefFired, 'relief fighter acquired and fired at a deserter before staged combat clear');
      const limit = phone ? { draws:210, ktris:1460, geometries:550, textures:85, heapMB:260 } : { draws:225, ktris:1460, geometries:540, textures:100, heapMB:245 };
      p.ok(r.resource && Object.entries(limit).every(([k,v]) => r.resource[k] !== null && r.resource[k] <= v), `staged escort render stays within original device ceilings ${JSON.stringify(r.resource)}`);
      const after = await p.evaluate(async () => {
        const { WATERLINE_OPERATION } = await import('/js/waterline-fleet.js');
        const { G, missions } = VB; G.api.save(); const record = G.flags.militaryOperations?.[WATERLINE_OPERATION] || null;
        const ships = G.ents.filter(e => e.alive && ['Waterline Relief One', 'Waterline Witness Flight'].includes(e.name)).length;
        return { record: JSON.stringify(record), ships, credits:G.credits, done:G.flags.saga.books.lull.done, available:missions.journal().available.some(o => o.id === 'offer:sg_lull5') };
      });
      p.ok(require('node:util').isDeepStrictEqual(JSON.parse(after.record), JSON.parse(start.waterline)) && !after.ships && after.done === 5 && !after.available && after.credits > start.credits, 'escort and chapter finish without re-awarding Waterline, receipt unchanged, ally cleaned up');
      const credits = after.credits;
      await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling:100, timeout:90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); await boot();
      const replay = await p.evaluate(async () => { W.run(.5); await W.wait(200); W.run(.5); const {G,missions}=VB; return { credits:G.credits, record:JSON.stringify(G.flags.militaryOperations?.['kharuun:waterline'] || null), done:G.flags.saga.books.lull.done, available:missions.journal().available.some(o=>o.id==='offer:sg_lull5'), ships:G.ents.filter(e=>e.alive&&['Waterline Relief One','Waterline Witness Flight'].includes(e.name)).length }; });
      p.ok(require('node:util').isDeepStrictEqual(JSON.parse(replay.record), JSON.parse(start.waterline)) && replay.credits === credits && replay.done === 5 && !replay.available && !replay.ships, 'Continue retains relief outcome and chapter completion, no repeat reward or orphan fighter');
    }
    if (shots) await p.shot(`saga-${id}-${n + 1}`);
  }
  const end = await p.evaluate(id => ({ s: VB.G.flags.saga.books[id], log: VB.G.journal.log.slice(-3).map(l => l.text), story: VB.G.story, local: ['kharuun', 'elyndra', 'chandra', 'habes'].map(k => VB.G.flags[k]?.step || 0) }), id);
  p.ok(end.s.picks.ending === start.ending && end.story === 1 && end.local.every(n => !n), `ended as ${end.s.picks.ending}, and no other campaign moved ${JSON.stringify(end)}`);
}, phone ? { w:844, h:390, touch:true } : {}).catch(e => { console.log(e); process.exit(1); });
