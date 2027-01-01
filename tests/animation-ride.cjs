// Wasp boarding, bank and dismount on the real player rig.
// node tests/animation-ride.cjs [desktop|phone]
const { run } = require('./lib.cjs'), phone = process.argv.includes('phone'), record = process.argv.includes('record');
const { mkdirSync, writeFileSync } = require('node:fs');
run(async p => {
  if (phone) await p.addScriptTag({ path: require.resolve('./touchbot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB, { makeVehicle, placePlayer } = await import('/js/player.js');
    const { WASP_GRIP, WASP_PEG } = await import('/js/vehicle-rig-points.js');
    const { V3 } = await import('/js/core.js');
    const at = V3(284, .84, 152);
    const wasp = makeVehicle('wasp', G.zone, at, 0);
    placePlayer(at.x - 2.15, 0, at.z, Math.PI / 2);
    const offset = rig => rig.children[0].scale.x;
    const contact = () => {
      const rig = P.rig, j = rig.userData.j, errors = [0, 0];
      for (const [key, side] of [['L', -1], ['R', 1]]) {
        const wrist = wasp.inner.worldToLocal(j['fore' + key].localToWorld(V3(0, -.31, 0)));
        const ankle = wasp.inner.worldToLocal(j['foot' + key].getWorldPosition(V3()));
        errors[0] = Math.max(errors[0], wrist.distanceTo(V3(side * WASP_GRIP[0], WASP_GRIP[1], WASP_GRIP[2])));
        errors[1] = Math.max(errors[1], ankle.distanceTo(V3(side * WASP_PEG[0], WASP_PEG[1] + .085 * offset(rig), WASP_PEG[2])));
      }
      return errors;
    };
    window.waspWitness = { wasp, contact, at };
    B.sim(.45);
  });
  p.ok(/Wasp/.test(await p.locator('.msgs .prompt').textContent()), 'visible Wasp boarding prompt');
  if (phone) await p.locator('#touch [data-act=act]').tap(); else await p.keyboard.press('KeyE');
  await p.sim(1.4);
  const boarded = await p.evaluate(() => ({ mode: VB.G.mode, error: waspWitness.contact() }));
  p.ok(boarded.mode === 'fly' && boarded.error[0] < .04 && boarded.error[1] < .05, 'both hands and feet meet the model ' + JSON.stringify(boarded));

  const banked = await p.evaluate(record => {
    const { wasp, contact } = waspWitness;
    const goal = wasp.pos.clone().add({ x: 90, y: 1, z: -55 });
    let bank = 0, hand = 0, foot = 0;
    const images = [];
    for (let f = 0; f < 35; f++) {
      B.flyTo(goal, .12); VB.step(1 / 30);
      const e = contact();
      bank = Math.max(bank, Math.abs(wasp.bank));
      hand = Math.max(hand, e[0]); foot = Math.max(foot, e[1]);
      if (record && f % 5 === 0) {
        const c = VB.cam;
        c.position.copy(wasp.pos).add({ x: 2.8, y: 1.55, z: -2.1 });
        c.lookAt(wasp.pos.x, wasp.pos.y + .55, wasp.pos.z);
        c.fov = 49; c.updateProjectionMatrix(); c.updateMatrixWorld();
        VB.draw();
        images.push(document.querySelector('#view').toDataURL().split(',')[1]);
      }
    }
    B.key('KeyW', false); B.key('KeyS', true); B.sim(1); B.key('KeyS', false);
    VB.draw();
    return { bank, hand, foot, images, touch:B.used, blocked:B.blocked, memory: { ...VB.renderer.info.memory }, draws: VB.renderer.info.render.calls, triangles: VB.renderer.info.render.triangles };
  }, record);
  const { images, ...measure } = banked;
  if (record) {
    const folder = 'tests/shots/animation-ride';
    mkdirSync(folder, { recursive: true });
    images.forEach((image, i) => writeFileSync(`${folder}/frame-${String(i).padStart(3, '0')}.png`, Buffer.from(image, 'base64')));
  }
  p.ok(banked.bank > .15 && banked.hand < .045 && banked.foot < .05, 'contacts hold while the vehicle banks ' + JSON.stringify(measure));

  if (phone) p.ok(banked.touch?.stick && banked.touch?.thr && !Object.values(banked.blocked || {}).some(Boolean), 'actual visible touch steering and throttle used ' + JSON.stringify({used:banked.touch,blocked:banked.blocked}));

  // Reposition the same craft over the known clear pad for the existing Set down action.
  await p.evaluate(() => {
    const { wasp, at } = waspWitness;
    wasp.pos.copy(at); wasp.pos.y = 2;
    wasp.vel.set(0, 0, 0); wasp.thr = 0;
    B.sim(.08);
  });
  p.ok(/Set down/.test(await p.locator('.msgs .prompt').textContent()), 'visible landing prompt');
  if (phone) await p.locator('#touch [data-act=act]').tap(); else await p.keyboard.press('KeyE');
  await p.sim(1.9);
  const dismounted = await p.evaluate(() => ({ mode: VB.G.mode, contacts: !!VB.P.rig.userData.a.wasp, parent: VB.P.rig.parent === waspWitness.wasp.inner }));
  p.ok(dismounted.mode === 'foot' && !dismounted.contacts && !dismounted.parent, 'dismount eases back to the normal foot rig ' + JSON.stringify(dismounted));
}, {
  ...(phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 960, h: 540 }),
  freePointer: true,
  init: ["localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }))"],
}).catch(e => { console.error(e); process.exit(1); });
