// Deterministic opening motion and audio-clock coverage. The cinematic sets
// and their runtime camera are real Three.js. Browser pixels have a separate fixture.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

export async function verifyOpeningTimeline({ THREE, V3, bridgeScript, makeBridgeFilm, library }) {
  const { CUTTER_CAMERA_AT, CUTTER_TRACK, sampleTrack } = await import('../js/prologue-timeline.js');
  const page = id => [...bridgeScript('briefing'), ...bridgeScript('debrief')].find(p => p.shot === id);
  const cues = [], stopped = [];
  const film = makeBridgeFilm({
    loadExterior: library.get,
    loadCaptain: null,
    onCue: cue => { cues.push(cue.name); return () => stopped.push(cue.name); },
  });
  assert.equal(await film.ready, true);
  assert.equal(await film.interiorReady, true);
  await film.escortReady;

  const mid = CUTTER_TRACK[2][0], epsilon = .001;
  const nodes = [mid - epsilon, mid, mid + epsilon].map(t => sampleTrack(CUTTER_TRACK, t, V3()));
  assert.ok(nodes[1].clone().sub(nodes[0]).distanceTo(nodes[2].clone().sub(nodes[1])) < .001, 'cutter velocity is continuous across the cut');

  for (const aspect of [1.6, 390 / 844, 844 / 390, 820 / 1180]) {
    film.cue(page('wide'));
    film.update(0, aspect);
    const quill = film.scene.getObjectByName('catalog-officer');
    let leg;
    quill.traverse(node => { if (node.userData.part === 'leg.R') leg = node; });
    assert.ok(leg, 'Quill has the authored right leg channel');
    const start = quill.position.clone(), stance = leg.quaternion.clone();
    film.update(1.1, aspect);
    assert.ok(quill.position.distanceTo(start) > .5, 'Quill walks to the command mark');
    assert.ok(leg.quaternion.angleTo(stance) > .005, 'Quill uses the production GLB Walk clip');
    const moved = quill.position.clone();
    film.pause(true);
    film.update(6, aspect);
    assert.equal(film.elapsed, 1.1);
    assert.deepEqual(quill.position, moved, 'paused acting stays at the same pose');
    film.pause(false);
    film.update(2, aspect);
    assert.deepEqual(quill.position.toArray(), [1.23, 0, -2.57], 'Quill arrives at the established mark');
    film.cue(page('late'));
    film.update(0, aspect);
    assert.deepEqual(quill.position.toArray(), [1.23, 0, -2.57], 'return to the mark across any cut');

    film.cue(page('two'));
    film.update(.4, aspect);
    const ivo = film.scene.getObjectByName('ivo-serrat');
    const ivoHead = ivo.userData.j.head, beforeLook = ivoHead.quaternion.clone();
    film.update(1.1, aspect);
    const eyes = ivoHead.getWorldPosition(V3()).project(film.camera);
    assert.ok(ivo.visible && !quill.visible && Math.abs(eyes.x) < .65 && Math.abs(eyes.y) < .55 && Math.abs(eyes.z) <= 1,
      'Ivo is visible and framed when he speaks');
    assert.ok(ivoHead.quaternion.angleTo(beforeLook) > .015, 'Ivo turns toward Valech during the dispatch');

    film.cue(page('launch'));
    film.update(CUTTER_CAMERA_AT - .05, aspect);
    const cutter = film.scene.getObjectByName('launch-finch');
    const preCut = cutter.position.clone();
    assert.equal(film.camera.userData.openingShot, 'launch');
    film.update(.10, aspect);
    assert.equal(film.camera.userData.openingShot, 'launch-tracking');
    assert.ok(cutter.position.distanceTo(preCut) < 4, 'camera cut preserves continuous spacecraft motion');
    film.update(1.72, aspect);
    assert.ok(cutter.position.distanceTo(preCut) > 25, 'Finch travels through the orbital set');
    film.scene.updateMatrixWorld(true);
    const center = new THREE.Box3().setFromObject(cutter).getCenter(V3());
    const inFrame = center.clone().project(film.camera);
    assert.ok(Math.abs(inFrame.x) < .65 && Math.abs(inFrame.y) < .65 && Math.abs(inFrame.z) <= 1, 'pursuit camera frames the actual Finch');
    const direction = center.clone().sub(film.camera.position);
    const sight = new THREE.Raycaster(film.camera.position, direction.clone().normalize(), .05, direction.length() - 1);
    const hull = film.scene.getObjectByName('measured-horizon-catalog');
    assert.equal(sight.intersectObject(hull, true).length, 0, 'flagship hull does not block the Finch');
    film.update(0, aspect, true);
    const still = { camera: film.camera.position.clone(), model: cutter.position.clone(), yaw: cutter.rotation.y };
    film.update(3, aspect, true);
    assert.equal(film.camera.userData.openingShot, 'launch', 'reduced motion removes the tracking cut');
    assert.deepEqual(film.camera.position, still.camera);
    assert.deepEqual(cutter.position, still.model);
    assert.equal(cutter.rotation.y, still.yaw);
  }

  film.cue(page('reveal'));
  const cueStart = cues.length, stopStart = stopped.length;
  film.update(1.28, 1.6);
  assert.equal(cues.length, cueStart, 'sound waits for its picture-time mark');
  film.update(.1, 1.6);
  assert.equal(cues.at(-1), 'drivePass');
  film.update(100, 1.6);
  assert.equal(cues.length, cueStart + 1, 'sound runs once even during a slow frame');
  film.cue(page('desk'));
  assert.equal(stopped.length, stopStart + 1, 'cut releases the previous voice');
  film.update(.23, 1.6);
  assert.equal(cues.at(-1), 'radio');
  film.cue(page('launch'));
  film.update(.1, 1.6);
  const skip = cues.length;
  film.dispose(); film.dispose();
  assert.equal(stopped.at(-1), 'radio');
  assert.equal(film.update(20, 1.6), false);
  assert.equal(cues.length, skip, 'skip/dispose cancels pending and active cues');

  const offline = makeBridgeFilm({ loadExterior: () => Promise.reject(Error('offline')), onCue: () => { throw Error('audio blocked'); } });
  assert.equal(await offline.ready, false);
  offline.cue(page('wide'));
  assert.equal(offline.update(1.1, .47), true);
  assert.ok(offline.scene.getObjectByName('quill').position.x > 1.23, 'fallback cast preserves the blocking');
  offline.cue(page('launch'));
  assert.equal(offline.update(3, .47), true);
  assert.equal(offline.camera.userData.openingShot, 'launch-tracking');
  offline.dispose();
  console.log('ok    opening asset and fallback blocking, motion, cuts, mobile framing, pause, reduced motion and bounded cues');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
  const noop = () => {};
  const el = () => new Proxy(noop, {
    get: (obj, key) => key === Symbol.toPrimitive ? () => '' : el(),
    apply: () => el(), set: () => true,
  });
  Object.assign(globalThis, { document: el(), window: globalThis, addEventListener: noop,
    matchMedia: () => ({ matches: false, addEventListener: noop }) });
  const { THREE, V3 } = await import('../js/core.js');
  const { createAssetLibrary } = await import('../js/asset-library.js');
  const { bridgeScript, makeBridgeFilm } = await import('../js/prologue-bridge.js');
  const library = createAssetLibrary({
    root: new URL('https://fixture.invalid/'),
    fetcher: async url => new Response(await readFile(new URL('..' + url.pathname, import.meta.url))),
  });
  await verifyOpeningTimeline({ THREE, V3, bridgeScript, makeBridgeFilm, library });
}
