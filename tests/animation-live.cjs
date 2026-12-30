// Authored animation in the running game: Odessa at her Halden bay and the street around her.
// node tests/animation-live.cjs [desktop|phone]; pictures in tests/shots/anim-*.png.
const { run } = require('./lib.cjs'), name = process.argv[2] || 'desktop', phone = name === 'phone';
const options = { ...(phone ? { w: 844, h: 390, touch: true, mobile: true } : { w: 1280, h: 720 }), dpr: 1, init: [`localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: ${phone ? 1 : 2} }))`] };
run(async p => {
  await p.sim(.5);
  await p.evaluate(async () => {
    const { placePlayer } = await import('/js/player.js'), C = await import('/js/crowd.js'), A = await import('/js/anim-player.js'), { G } = VB, n = G.npcs.odessa, V = n.pos.constructor, q = new (n.group.quaternion.constructor)();
    const J = ['torso', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'legR', 'shinR'], J0 = () => J.map(k => n.group.userData.j[k].quaternion.clone());
    window.T = {
      n, C, A, V, placePlayer,
      front(d = 2.2) { placePlayer(n.pos.x + Math.sin(n.yaw) * d, n.pos.y, n.pos.z + Math.cos(n.yaw) * d, n.yaw + Math.PI); },
      // steps the game and records what Odessa did on the way
      watch(seconds) {
        const out = { clips: [], turn: 0, foot: 0, wrist: 0 }, j = n.group.userData.j; let last = J0();
        for (let i = 0; i < seconds * 30; i++) {
          VB.step(1 / 30); const clip = n.group.userData.perform.clip; if (clip && out.clips.at(-1) !== clip) out.clips.push(clip);
          const now = J0(); now.forEach((x, k) => out.turn = Math.max(out.turn, x.angleTo(last[k]))); last = now;
          if (i % 3) continue; n.group.updateMatrixWorld(true);
          for (const S of ['L', 'R']) {
            out.foot = Math.max(out.foot, Math.abs(j['foot' + S].getWorldPosition(new V()).y - n.pos.y - .085 * n.group.children[0].scale.y));
            const h = j.torso.worldToLocal(new V(0, -.31, 0).applyMatrix4(j['fore' + S].matrixWorld)); if (h.y > .02 && h.y < .5) out.wrist = Math.max(out.wrist, 1 - Math.hypot(h.x / .15, h.z / .11));
          }
        }
        return out;
      },
      shot(angle = .35, d = 2.6) { const c = VB.cam, a = n.group.rotation.y + angle; c.fov = 40; c.position.set(n.pos.x + Math.sin(a) * d, n.pos.y + 1.45, n.pos.z + Math.cos(a) * d); c.lookAt(n.pos.x, n.pos.y + 1.05, n.pos.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); VB.P.rig.visible = false; VB.draw(); VB.P.rig.visible = true; },
    };
    T.front(); VB.step(1 / 30);
  });
  await p.waitForFunction(() => { VB.step(1 / 60); return T.n.group.userData.figure?.active; }, null, { timeout: 40000, polling: 60 });
  const picture = async (label, angle) => { await p.evaluate(a => { document.body.classList.add('anim-shot'); T.shot(a); }, angle); await p.locator('canvas').first().screenshot({ path: `tests/shots/anim-${name}-${label}.png` }); };
  await p.addStyleTag({ content: 'body.anim-shot *{visibility:hidden}body.anim-shot canvas{visibility:visible}' });
  const seenAll = [];
  const watch = async s => { const r = await p.evaluate(s => T.watch(s), s); seenAll.push(r); return r; };
  // her own day, undisturbed
  for (const [label, seconds] of [['idle', 3], ['shift', 8], ['work', 14]]) { const r = await watch(seconds); await picture(label); console.log(label, r.clips.join(' > ')); }
  // the real prompt, the real conversation
  await p.evaluate(() => { document.body.classList.remove('anim-shot'); T.front(); });
  await p.sim(.3); const before = await p.evaluate(() => T.n.talk);
  await p.keyboard.press('KeyE'); await p.sim(.1);
  let spoke = await p.evaluate(() => T.n.talk);
  if (!(spoke > 0)) { await p.evaluate(() => { VB.P.prompt?.f?.(); VB.step(1 / 30); }); spoke = await p.evaluate(() => T.n.talk); }
  p.ok(before === 0 && spoke > 0, `talking to her starts the conversation (${spoke.toFixed(1)} s)`);
  let r = await watch(.7); await picture('greet'); p.ok(r.clips[0] === 'greet', 'she greets first: ' + r.clips.join(' > '));
  r = await watch(2.2); await picture('talk'); p.ok(r.clips.includes('talk'), 'then talks: ' + r.clips.join(' > '));
  await p.evaluate(() => { VB.ui.close?.(); }); await p.sim(.2);
  r = await watch(6); p.ok(r.clips.at(-1) !== 'talk' && r.clips.at(-1) !== 'greet', 'and goes back to her own business: ' + r.clips.join(' > '));
  r = await p.evaluate(() => { T.n.talk = 14; return T.watch(12); }); seenAll.push(r); await picture('explain', .8); p.ok(r.clips.includes('explain'), 'a long talk turns to explaining: ' + r.clips.join(' > '));
  await p.evaluate(() => { T.n.talk = 0; });
  const worst = k => Math.max(...seenAll.map(r => r[k]));
  const rest = Math.max(...seenAll.slice(0, 3).map(r => r.turn));
  p.ok(rest < .09, `resting clips change unhurriedly: at most ${(rest * 180 / Math.PI).toFixed(1)} degrees in a thirtieth of a second`);
  p.ok(worst('turn') < .17, `and a greeting, the quickest thing she does, at most ${(worst('turn') * 180 / Math.PI).toFixed(1)}`);
  p.ok(worst('foot') < .03, `ankles stay on the floor (worst ${(worst('foot') * 1000).toFixed(0)} mm)`);
  p.ok(worst('wrist') <= 0, 'no wrist inside the trunk');

  // the street: ordinary people on the authored set, everyone else as before
  const street = await p.evaluate(async () => {
    const pl = T.C.active, c = VB.cam, out = {}; T.front(3);
    const run = seconds => { for (let i = 0; i < seconds * 30; i++) VB.step(1 / 30); };
    run(4);
    const on = pl.people.filter(a => a.perf?.weight > .5); out.place = pl.id; out.people = pl.people.length; out.performing = on.length;
    out.clips = [...new Set(on.map(a => a.perf.track.clip))].sort();
    const who = on.find(a => !a.in && !a.down); out.who = !!who;
    if (who) { who.talk = 9; const seen = []; for (let i = 0; i < 150; i++) { VB.step(1 / 30); if (seen.at(-1) !== who.perf.track.clip) seen.push(who.perf.track.clip); } out.talked = seen; who.talk = 6; run(2.5); window.who = who; }
    const F = T.C.crowdFigures(); out.meshes = T.C.crowdRoot.children.length;
    // cost: the same crowd update with and without the layer
    const time = () => { const t = performance.now(); for (let i = 0; i < 200; i++) T.C.updateCrowd(VB.P.pos, 1 / 60); return (performance.now() - t) / 200; };
    time(); const w = [], wo = []; for (let k = 0; k < 5; k++) { w.push(time()); const keep = T.A.CROWD_PLACES.halden; delete T.A.CROWD_PLACES.halden; wo.push(time()); T.A.CROWD_PLACES.halden = keep; }
    out.ms = +w.sort()[2].toFixed(3); out.msOff = +wo.sort()[2].toFixed(3);
    VB.draw(); out.mem = { ...VB.renderer.info.memory };
    // lifecycle: away and back, twice
    const states = () => pl.people.filter(a => a.perf).length, far = VB.P.pos.clone(); out.states = states();
    for (let i = 0; i < 2; i++) { T.placePlayer(T.n.pos.x + 600, T.n.pos.y, T.n.pos.z, 0); run(3); T.front(3); run(3); }
    out.statesAfter = states(); out.clipAfter = T.n.group.userData.perform.clip; VB.draw(); out.memAfter = { ...VB.renderer.info.memory };
    return out;
  });
  console.log('street', JSON.stringify(street));
  p.ok(street.place === 'halden' && street.performing > 0, `${street.performing} of ${street.people} people perform; the rest are far off`);
  p.ok(street.talked?.includes('civicWave') && street.talked.includes('civicTalk'), 'a townsperson waves, then talks: ' + street.talked);
  p.ok(street.meshes === 4, 'the crowd is still four meshes');
  p.ok(street.states <= street.people && street.statesAfter <= street.people, `animation state is one small record a person at most (${street.states}, then ${street.statesAfter} of ${street.people})`);
  p.ok(street.ms - street.msOff < 1, `crowd update ${street.ms} ms with the layer, ${street.msOff} ms without`);
  p.ok(!!street.clipAfter, 'Odessa performs again after being left and revisited');
  await p.evaluate(() => { if (!window.who) return; T.front(3); who.talk = 6; for (let i = 0; i < 90; i++) VB.step(1 / 30); const c = VB.cam, a = who.yaw + .4; c.fov = 40; c.position.set(who.x + Math.sin(a) * 2.6, who.y + 1.5, who.z + Math.cos(a) * 2.6); c.lookAt(who.x, who.y + 1.1, who.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); document.body.classList.add('anim-shot'); VB.P.rig.visible = false; T.C.updateCrowd(VB.P.pos, 0); VB.draw(); });
  await p.locator('canvas').first().screenshot({ path: `tests/shots/anim-${name}-crowd.png` });
  // seated on real furniture: a patron at a bar table, given the named set for this test only
  const seated = await p.evaluate(async () => {
    const I = await import('/js/interiors.js'), { animatePerson } = await import('/js/people.js'), { placePlayer } = T, V = T.V, wait = ms => new Promise(r => setTimeout(r, ms));
    document.body.classList.remove('anim-shot');
    // the Slack Hawser, by its own street door
    const at = I.roomList().find(q => q.id === 'hawser'); await VB.spawnAt(at.home); await wait(300); VB.step(1 / 30);
    placePlayer(at.door.front[0], at.door.front[1], at.door.front[2], Math.atan2(-at.door.out[0], -at.door.out[1])); for (let i = 0; i < 15; i++) VB.step(1 / 30);
    B.tap('KeyE'); VB.step(1 / 30); for (let i = 0; i < 90 && !I.roomById('hawser').rigs; i++) { await wait(30); VB.step(1 / 30); }
    const room = I.roomById('hawser'); if (!room.rigs || I.indoors()?.id !== 'hawser') return { room: 'not entered: ' + (document.querySelector('.prompt')?.innerText || 'no prompt') }; for (let i = 0; i < 40; i++) VB.step(1 / 30);
    const r = room.rigs.find(q => q.s.role === 'regular' && q.s.sit), g = r.g, j = g.userData.j, ankle = () => ['L', 'R'].map(S => j['foot' + S].getWorldPosition(new V()));
    const run = seconds => { for (let i = 0; i < seconds * 30; i++) VB.step(1 / 30); };
    run(2); g.updateMatrixWorld(true); const before = ankle(), hips = j.hips.position.y;
    g.userData.perform = T.A.createPerformer('named', 5);
    const out = { room: room.id, clips: [], foot: 0, wrist: 0, turn: 0, hips: 0 }; let last = null;
    for (let i = 0; i < 30 * 22; i++) {
      VB.step(1 / 30); const clip = g.userData.perform.clip; if (clip && out.clips.at(-1) !== clip) out.clips.push(clip);
      const now = ['torso', 'head', 'armL', 'foreL', 'armR', 'foreR'].map(k => j[k].quaternion.clone()); if (last && i > 60) now.forEach((q, k) => out.turn = Math.max(out.turn, q.angleTo(last[k]))); last = now;
      if (i % 3) continue; g.updateMatrixWorld(true); ankle().forEach((q, k) => out.foot = Math.max(out.foot, q.distanceTo(before[k]))); out.hips = Math.max(out.hips, Math.abs(j.hips.position.y - hips));
      for (const S of ['L', 'R']) { const h = j.torso.worldToLocal(new V(0, -.31, 0).applyMatrix4(j['fore' + S].matrixWorld)); if (h.y > .02 && h.y < .5) out.wrist = Math.max(out.wrist, 1 - Math.hypot(h.x / .15, h.z / .11)); }
    }
    window.seat = { room, r }; return out;
  });
  console.log('seated', JSON.stringify(seated));
  p.ok(seated.clips?.includes('sit') && seated.clips.includes('sitTalk'), `a seated patron in ${seated.room} rests and talks: ${seated.clips?.join(' > ')}`);
  p.ok(seated.foot < .006 && seated.hips < .01, `the seat and feet are where the game put them (ankles ${(seated.foot * 1000).toFixed(1)} mm, pelvis ${(seated.hips * 1000).toFixed(1)} mm)`);
  p.ok(seated.wrist <= 0 && seated.turn < .17, `no wrist inside the trunk and no jump (${(seated.turn * 180 / Math.PI).toFixed(1)} degrees a frame at most)`);
  if (seated.clips) for (const [label, talking, angle] of [['seat', false, 1.25], ['seat-talk', true, -1.45]]) {
    await p.evaluate(([talking, angle]) => { const { r } = seat, g = r.g, at = g.getWorldPosition(new T.V()), a = r.s.yaw + angle, c = VB.cam; for (let i = 0; i < 60; i++) { r.talk = talking ? 4 : 0; VB.step(1 / 30); } document.body.classList.add('anim-shot'); c.fov = 45; c.position.set(at.x + Math.sin(a) * 2.3, at.y + 1.5, at.z + Math.cos(a) * 2.3); c.lookAt(at.x, at.y + .75, at.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); VB.P.rig.visible = false; VB.draw(); VB.P.rig.visible = true; }, [talking, angle]);
    await p.locator('canvas').first().screenshot({ path: `tests/shots/anim-${name}-${label}.png` });
  }
  await p.evaluate(async () => { document.body.classList.remove('anim-shot'); await VB.spawnAt('halden'); await new Promise(r => setTimeout(r, 300)); VB.step(1 / 30); });
  // the seated pair, on her own rig at her own bay (nobody sits there in play, so this is posed)
  for (const [label, state, angle] of [['sit', { sit: true }, 1.1], ['sit-talk', { sit: true, talk: true }, .5], ['walk', { speed: 1.4 }, 1.3]]) {
    await p.evaluate(async ([state, angle]) => { const { animatePerson } = await import('/js/people.js'); document.body.classList.add('anim-shot'); T.front(8); for (let i = 0; i < 75; i++) { VB.step(1 / 30); animatePerson(T.n.group, state, 1 / 30); } T.shot(angle); }, [state, angle]);
    await p.locator('canvas').first().screenshot({ path: `tests/shots/anim-${name}-${label}.png` });
  }
}, options).catch(e => { console.error(e); process.exit(1); });
