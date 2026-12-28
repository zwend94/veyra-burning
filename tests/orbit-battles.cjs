// Battles over Veyra through the real step loop: sighting, each kind to each ending, real fire for part of the
// convoy, death and retry, leaving, save and reload mid-battle, and no ships left behind.
// Shortcuts: the sighting is raised by hand, the ship is placed beside the fight, most kills are e.hit(), and the
// hero's ship is kept whole while a fight is being walked through.
require('./lib.cjs').run(async p => {
  const setup = () => p.evaluate(() => {
    const { G, P } = VB, V = P.pos.constructor;
    const T = window.T = {
      V,
      mine: () => G.ents.filter(e => e.mission && e.kind === 'ship' && e.alive && !/Lane patrol/.test(e.name)), // the patrol outlives a battle by design
      named: re => G.ents.filter(e => e.alive && e.kind === 'ship' && re.test(e.name)),
      text: () => VB.missions.jobObjective()?.text || '',
      sub: () => VB.missions.jobObjective()?.sub || '',
      mark: () => VB.missions.markers().find(m => m.kind === 'job'),
      choices: () => [...document.querySelectorAll('.choice, .dialog button, [data-i]')].map(b => b.innerText),
      keep: () => { P.hp = P.maxHp; const v = G.veh; if (v) { v.hull = v.hullMax; v.shield = v.shieldMax; } },
      run: (s, each) => { for (let i = 0, n = Math.round(s * 30); i < n; i++) { T.keep(); each?.(); if (!G.frozen) VB.step(1 / 30); } },
      fly: at => {
        let v = G.veh;
        if (!v) { v = G.vehicles.find(v => v.owned); VB.enter(v); G.mode = 'fly'; }
        v.pos.copy(at); v.vel.set(0, 0, 0); v.thr = 0; P.pos.copy(at); v.group.position.copy(at);
      },
      orbit: () => { VB.spawnAt('patience'); T.fly(new V(400, 500, 600)); T.run(1); },
      // start a kind the way a player meets it: sighted far off, then flown to
      start: kind => {
        const s = G.skyBattles.sighting(kind), d = s.at.distanceTo(G.player.pos), m = G.skyBattles.marker();
        const near = s.at.clone().add(new V(0, 40, 500));
        T.run(1); const early = !!VB.missions.jobTitle();
        T.fly(near); T.run(.5);
        return { d: Math.round(d), label: m?.label, early, title: VB.missions.jobTitle(), at: s.at };
      },
      pick: async re => {
        for (let i = 0; i < 90; i++) {
          document.querySelector('.btn.next')?.click();
          const b = [...document.querySelectorAll('button.opt')].find(b => re.test(b.textContent));
          if (b) { b.click(); await new Promise(r => setTimeout(r, 30)); T.run(.1); return true; }
          T.run(.1); await new Promise(r => setTimeout(r, 10));
        }
        return false;
      },
      kill: list => { for (const e of list) for (let i = 0; i < 4 && e.alive; i++) e.hit(1e5, G.player); },
      sky: () => JSON.parse(JSON.stringify(G.flags.sky || {})),
    };
    G.story = 99; VB.missions.start(); G.joined = true; delete G.flags.sky; G.credits = 5000;
    T.orbit();
  });
  await setup();
  let r;

  // ---- the convoy, held close, fought with the real guns for the first wave
  r = await p.go(() => T.start('sky_convoy'));
  p.ok(r.d >= 1200 && r.label && !r.early && r.title === 'The Bread Run', 'sighted far off with a marker, starts only when flown to ' + JSON.stringify(r.d));
  p.ok(await p.evaluate(() => T.named(/Patient Mule|Second Helping|Aunt Sabine/).length === 3 && /how to run/.test(T.text()) && !!T.mark()), 'three haulers, objective and marker');
  p.ok(await p.evaluate(() => T.pick(/Hold close/)), 'the captain asks, and the answer is taken');
  await p.evaluate(() => T.run(4));
  r = await p.go(() => ({ raiders: T.named(/^Raider/).length, live: T.mine().length, text: T.text(), sub: T.sub() }));
  p.ok(r.raiders === 4 && r.live <= 14 && /raiders off/.test(r.text) && /3 of 3 haulers/.test(r.sub), 'first wave on its own bearing');
  r = await p.go(async () => {
    const { G, V = T.V } = VB, B = window.B; let shots = 0, hurt = 0, done = 0;
    const start = T.named(/^Raider/);
    for (let i = 0; i < 2400 && !done; i++) {
      const left = start.filter(e => e.alive); if (!left.length) break;
      const v = G.veh, t = left[0];
      if (v.pos.distanceTo(t.pos) > 500) T.fly(t.pos.clone().add(new V(0, 0, 260)));
      v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(v.pos, t.pos.clone().addScaledVector(t.vel, v.pos.distanceTo(t.pos) / 900), new V(0, 1, 0)));
      B.mouse(0, true); T.keep(); VB.step(1 / 30); shots++;
      hurt = start.filter(e => !e.alive || e.shield < e.shieldMax || e.hull < e.hullMax).length; done = start.some(e => !e.alive && !e.removed) && hurt >= 2;
    }
    B.mouse(0, false);
    return { hurt, downed: start.filter(e => !e.alive).length, kills: G.kills, shots };
  });
  p.ok(r.hurt >= 1 && r.downed >= 1, 'raiders damaged and downed by held fire input ' + JSON.stringify(r));
  r = await p.go(() => {
    const hauls = T.named(/Patient Mule|Second Helping|Aunt Sabine/), z = hauls[0]?.pos.clone(); let second = false, t = 0;
    for (; t < 200 && VB.missions.jobTitle(); t += 1) { T.run(1, () => { if (/Second wave/.test(T.text())) second = true; }); if (second && t % 2 === 0) T.kill(T.named(/^Raider/)); if (hauls[0]?.alive) T.fly(hauls[0].pos.clone().add(new T.V(0, 90, 120))); }
    return { second, t, moved: z ? Math.round(hauls[0].pos.distanceTo(z)) : 0, left: T.mine().length, sky: T.sky() };
  });
  p.ok(r.second && r.sky.won === 1 && r.sky.kin === 1 && /sky_convoy/.test(JSON.stringify(r.sky.log)), 'second wave, haulers arrive, lanes held ' + JSON.stringify(r));
  p.ok(r.left === 0, 'convoy ships all removed');

  // ---- the convoy lost: run for it and do nothing
  r = await p.go(async () => {
    T.orbit(); T.start('sky_convoy'); await T.pick(/Run for it/); let front = false;
    T.run(3); const n = T.named(/^Raider/).length;
    for (const e of T.named(/Patient Mule|Second Helping|Aunt Sabine/)) e.hit(1e5, null);
    T.run(1);
    return { n, title: VB.missions.jobTitle(), left: T.mine().length, sky: T.sky() };
  });
  p.ok(!r.title && r.sky.lost === 1 && r.sky.kin === 0 && r.left === 0, 'all haulers lost fails the job and costs the lane ' + JSON.stringify(r));

  // ---- the picket: death and retry, then surrender accepted
  r = await p.go(() => { T.orbit(); const s = T.start('sky_line'); return { ...s, live: T.mine().length, text: T.text(), sub: T.sub() }; });
  p.ok(r.title === 'Break the Line' && r.live <= 14 && /tenders/.test(r.text) && /2 tenders/.test(r.sub), 'picket, two tenders, screens and finches ' + r.live);
  r = await p.go(() => { const f = T.named(/Picket flagship/)[0]; T.kill([f]); T.run(1); return { alive: f.alive, hull: f.hull / f.hullMax }; });
  p.ok(r.alive && r.hull === 1, 'the fed screen cannot be broken');
  r = await p.go(() => {
    const G = VB.G, v = G.veh, at = v.pos.clone(); G.player.hit(1e7, T.named(/Screen/)[0]); v.hull = 0; const dead = !G.player.alive;
    G.api.respawn(); const after = T.mine().length, title = VB.missions.jobTitle(), sky = T.sky();
    T.fly(at); T.run(1);
    return { dead, after, title, again: T.mine().length, lost: sky.lost };
  });
  p.ok(r.dead && r.after === 0 && r.title === 'Break the Line' && r.again > 8 && r.lost === 1, 'death clears the ships, keeps the job and the fight can be rejoined ' + JSON.stringify(r));
  r = await p.go(async () => {
    T.kill(T.named(/Shield tender/)); T.run(1); const screen = T.text();
    const f = T.named(/Picket flagship/)[0]; f.shield = 0; T.kill([f]); const hull = f.hull / f.hullMax; T.run(.5);
    const offer = T.text(), took = await T.pick(/Strike your lights/); const before = VB.G.credits;
    T.run(7);
    return { screen, hull, offer, took, title: VB.missions.jobTitle(), left: T.mine().length, paid: VB.G.credits - before, sky: T.sky() };
  });
  p.ok(/Screen down/.test(r.screen) && r.hull > .15 && r.hull <= .25 && /surrender/.test(r.offer) && r.took, 'screen starves, she offers to surrender at a quarter hull ' + JSON.stringify(r));
  p.ok(!r.title && r.left === 0 && r.paid > 0 && r.sky.log.at(-1).end === 'spared', 'surrender accepted pays and is remembered');
  r = await p.go(async () => {
    T.orbit(); T.start('sky_line'); T.kill(T.named(/Shield tender/)); T.run(.5);
    const f = T.named(/Picket flagship/)[0]; f.shield = 0; T.kill([f]); T.run(.5); const took = await T.pick(/Finish it/);
    const held = JSON.stringify(VB.G.cargo); VB.G.cargo = {}; // loot from the fights before is random and can fill the hold
    T.kill([f]); T.run(7);
    return { took, dead: !f.alive, title: VB.missions.jobTitle(), left: T.mine().length, end: T.sky().log.at(-1).end, plating: VB.G.cargo.plating || 0, held };
  });
  p.ok(r.took && r.dead && !r.title && r.left === 0 && r.end === 'finished' && r.plating > 0, 'or finished, for salvage ' + JSON.stringify(r));

  // ---- the dead hauler, each owner of the cargo
  for (const [re, end] of [['It is yours', 'crew'], ['Kindling need', 'kindling'], ['I will take', 'self']]) {
    r = await p.go(async ([re]) => {
      T.orbit(); const s = T.start('sky_wreck'), h = T.named(/Slow Harvest/)[0];
      T.fly(h.pos.clone().add(new T.V(0, 0, 600))); T.run(3); const away = T.sub();
      T.fly(h.pos.clone().add(new T.V(0, 30, 90))); let most = 0;
      for (let i = 0; i < 26; i++) { T.run(1, () => { h.hull = h.hullMax; }); most = Math.max(most, T.mine().length); }
      const text = T.text(), took = await T.pick(new RegExp(re)); T.run(7);
      return { d: s.d, away, most, text, took, title: VB.missions.jobTitle(), left: T.mine().length, end: T.sky().log.at(-1)?.end };
    }, [re]);
    p.ok(/Tow line 0%/.test(r.away) && /cargo/.test(r.text) && r.took && !r.title && r.left === 0 && r.end === end && r.most <= 14, `tow only counts alongside; cargo to ${end} ` + JSON.stringify(r));
  }

  // ---- leaving: flying off, and changing zone
  r = await p.go(() => { T.orbit(); T.start('sky_wreck'); const k = T.sky().lost || 0; T.fly(new T.V(9000, 900, 9000)); T.run(17); return { title: VB.missions.jobTitle(), left: T.mine().length, lost: T.sky().lost - k }; });
  p.ok(!r.title && r.left === 0 && r.lost === 1, 'flying away loses it ' + JSON.stringify(r));
  r = await p.go(() => { T.orbit(); T.start('sky_wreck'); VB.spawnAt('halden'); VB.G.api.removeEnts(VB.G.ents.filter(e => e.zone === 'space')); T.run(1); return { title: VB.missions.jobTitle(), left: T.mine().filter(e => e.zone === 'space').length }; });
  p.ok(!r.title && r.left === 0, 'leaving the zone ends it and leaves nothing ' + JSON.stringify(r));
  r = await p.go(() => { T.orbit(); T.start('sky_wreck'); const n = T.sky().lost; VB.missions.abandonJob(); T.run(1); return { left: T.mine().length, lost: T.sky().lost - n }; });
  p.ok(r.left === 0 && r.lost === 1, 'dropping the job counts as walking away ' + JSON.stringify(r));

  // ---- ignored sighting, patrol and prices, street talk, fewer ships on low quality
  r = await p.go(() => { T.orbit(); T.fly(new T.V(400, 500, 6000)); const n = T.sky().log.length, all = T.sky(); const a = all.won + all.lost; VB.G.skyBattles.sighting('sky_wreck'); T.run(182); const b = T.sky(); return { marker: VB.G.skyBattles.marker(), end: b.log.at(-1).end, moved: b.won + b.lost - a }; });
  p.ok(!r.marker && /unanswered|held/.test(r.end) && r.moved === 1, 'ignored for three minutes it settles itself ' + JSON.stringify(r));
  r = await p.go(() => { VB.G.flags.sky.kin = 3; T.fly(new T.V(1200, 500, -700)); T.run(2); const kin = T.named(/Lane patrol/).length; VB.G.flags.sky.kin = -3; T.run(2); const dom = T.named(/Lancet/).filter(e => e.mission).length, gone = T.named(/Lane patrol/).length; VB.G.flags.sky.kin = 0; T.run(2); return { kin, dom, gone, left: T.mine().length, talk: VB.G.skyBattles.talk('halden').length }; });
  p.ok(r.kin === 3 && r.dom === 2 && r.gone === 0 && r.left === 0 && r.talk > 0, 'patrols by Cinder Dock follow the hold, and the street talks ' + JSON.stringify(r));
  r = await p.go(async () => { VB.G.quality = 0; const out = []; for (const k of ['sky_convoy', 'sky_line', 'sky_wreck']) { T.orbit(); T.start(k); let most = 0; if (k === 'sky_convoy') { await T.pick(/Hold close/); for (let i = 0; i < 70; i++) { T.run(1, () => T.named(/Patient|Helping|Sabine/).forEach(e => { e.hull = e.hullMax; })); most = Math.max(most, T.mine().length); } } else { T.run(3); most = T.mine().length; } out.push(most); VB.missions.abandonJob(); T.run(1); } return out; });
  p.ok(r.every(n => n > 0 && n <= 9), 'at most nine live ships at low quality ' + JSON.stringify(r));

  // ---- the picture: the picket fight once the sides have met and the cards have cleared
  await p.evaluate(() => { VB.G.quality = 2; delete VB.G.flags.sky; T.orbit(); T.start('sky_line'); const at = VB.G.veh.pos.clone(); for (let i = 0; i < 4; i++) { T.fly(at); T.run(1); } });
  await p.waitForTimeout(12000);
  const inShot = await p.evaluate(async () => {
    const { bolts } = await import('/js/fx.js'), flag = T.named(/flagship/)[0], near = T.mine().filter(e => e.pos.distanceTo(flag.pos) < 450), mid = new T.V();
    for (const e of near) mid.addScaledVector(e.pos, 1 / near.length);
    const from = mid.clone().add(new T.V(150, 50, 170)), aim = () => { T.fly(from); const v = VB.G.veh; v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(from, mid, new T.V(0, 1, 0))); };
    T.run(1.3, aim); const foe = near.find(e => e.alive && e.type === 'lancet'); if (foe) T.kill([foe]); T.run(.27, aim);
    return { ships: T.mine().length, fire: bolts.filter(b => b.on).length };
  });
  await p.shot('orbit-battle');
  p.ok(inShot.ships >= 8 && inShot.fire >= 8, 'several ships and fire in the air ' + JSON.stringify(inShot));
  await p.evaluate(() => { VB.missions.abandonJob(); T.run(1); });

  // ---- save and reload in the middle of a fight
  await p.evaluate(() => { VB.G.quality = 2; T.orbit(); T.start('sky_line'); T.run(2); VB.G.api.save(); });
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: /Continue/ }).first().click();
  await p.waitForFunction(() => VB.G.mode === 'foot' || VB.G.mode === 'fly', null, { polling: 50, timeout: 30000 });
  await p.waitForTimeout(500);
  r = await p.evaluate(() => ({ title: VB.missions.jobTitle(), mine: VB.G.ents.filter(e => e.mission && e.kind === 'ship').length, mark: VB.missions.markers().find(m => m.kind === 'job')?.label }));
  p.ok(r.title === 'Break the Line' && r.mine === 0 && r.mark === 'Break the Line', 'reload keeps the job, with a marker and no stray ships ' + JSON.stringify(r));
}).catch(e => { console.log(e); process.exit(1); });
