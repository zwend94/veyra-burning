// Replay the real Lantern Section cast interaction at a staged Zenith checkpoint.
const { mkdirSync, writeFileSync } = require('node:fs'), { run } = require('./lib.cjs');
const record = process.argv.includes('record'), phone = process.argv.includes('phone');
run(async p => {
  await p.evaluate(async () => {
    const { KINDS } = await import('/js/convergence-state.js');
    const { G, missions } = VB;
    G.story = 1;
    G.flags.convergence = { v: 1, done: [...KINDS], picks: {}, resolution: 'charter' };
    await VB.spawnAt('zenith');
    missions.start(1, { job: { kind: 'sg_lanterns1', seed: 3, i: 0 } });
  });
  await p.waitForFunction(() => { VB.step(1 / 30); return VB.G.handles.some(h => h.label === 'Talk to Alis Denn'); }, null, { polling: 60 });
  const setup = await p.evaluate(async () => {
    const { placePlayer } = await import('/js/player.js'), { G } = VB;
    const h = G.handles.find(h => h.label === 'Talk to Alis Denn');
    let g, lio;
    VB.scene.traverse(actor => {
      if (actor.userData?.sceneSpeaker === 'Alis Denn') g = actor;
      if (actor.userData?.sceneSpeaker === 'Lio Fenn') lio = actor;
    });
    if (!g || !lio) throw Error('Both cast members must be at the Zenith checkpoint');
    placePlayer(h.pos.x - 1.8, h.pos.y, h.pos.z, Math.PI / 2);
    B.sim(.35);
    window.castWitness = { g, lio };
    return document.querySelector('.prompt')?.textContent;
  });
  p.ok(/Alis Denn/.test(setup), 'Alis interaction visible ' + setup);
  if (phone) await p.locator('#touch [data-act=act]').tap();
  else await p.keyboard.press('KeyE');
  await p.sim(.3);
  const result = await p.evaluate(record => {
    const { g, lio } = castWitness, images = [], clips = new Set();
    for (let i = 0; i < 65; i++) {
      VB.step(1 / 30);
      clips.add(g.userData.perform.clip);
      if (!record || i % 7) continue;
      const c = VB.cam;
      c.position.copy(g.position).add({ x: -2.6, y: 1.42, z: 1.05 });
      c.lookAt(g.position.x, g.position.y + 1.1, g.position.z);
      c.fov = 44;
      c.updateProjectionMatrix();
      c.updateMatrixWorld();
      VB.draw();
      images.push(document.querySelector('#view').toDataURL().split(',')[1]);
    }
    return { images, clips: [...clips], lio: lio.userData.perform.clip, lioDistance: lio.position.distanceTo(VB.cam.position), title: document.querySelector('.talk')?.innerText };
  }, record);
  p.ok(/Alis Denn/.test(result.title) && result.clips.some(c => ['greet', 'talk', 'explain'].includes(c))
    && result.lio === null && result.lioDistance > 14,
    'the nearby speaker gestures and the distant actor keeps the Low fallback ' + JSON.stringify({ clips: result.clips, lio: result.lio, lioDistance: result.lioDistance }));
  if (record) {
    const path = 'tests/shots/animation-cast' + (phone ? '-phone' : '-desktop');
    mkdirSync(path, { recursive: true });
    result.images.forEach((img, i) => writeFileSync(`${path}/frame-${String(i).padStart(3, '0')}.png`, Buffer.from(img, 'base64')));
  }
}, { w: 844, h: phone ? 390 : 474, touch: phone, tap: phone, freePointer: true, init: ["localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }))"] })
  .catch(e => { console.error(e); process.exit(1); });
