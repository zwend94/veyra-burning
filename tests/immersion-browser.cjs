// Native title settings and the existing Odessa interaction. Only the
// committed tutorial result and navigation to the workshop are staged.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const touch = process.argv[2] === 'phone';
const id = 'veyra.convergence.arrivals';

(async () => {
  const [browser, p] = await open({
    w: touch ? 390 : 960, h: touch ? 844 : 640, touch, tap: touch,
    init: [() => localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }))],
  });
  const button = name => p.getByRole('button', { name, exact: typeof name === 'string' });
  const click = async name => {
    await p.waitForTimeout(200);
    const b = button(name);
    await (touch ? b.tap() : b.click());
  };
  const state = () => p.evaluate(() => ({
    time: VB.G.time, story: VB.G.story, credits: VB.G.credits, camera: VB.cam.position.toArray(),
    spot: VB.P.pos.toArray(), convergence: VB.G.flags.convergence, mode: VB.G.mode,
  }));
  const shot = () => p.evaluate(() => {
    const render = VB.renderer.render;
    let result;
    VB.renderer.render = function(scene, camera) {
      result = { pos: camera.position.toArray(), fov: camera.fov, original: camera === VB.cam };
      return render.call(this, scene, camera);
    };
    try { VB.draw(); } finally { VB.renderer.render = render; }
    return result;
  });
  try {
    await click('Settings');
    const mute = button('Mute music');
    assert.equal(await mute.getAttribute('aria-pressed'), 'false');
    await click('Mute music');
    assert.equal(await mute.getAttribute('aria-pressed'), 'true');
    assert.equal(await button('Mute ambience').getAttribute('aria-pressed'), 'false');
    const music = p.getByRole('slider', { name: /^Music/ });
    await music.fill('0.35');
    assert.equal(await music.inputValue(), '0.35');
    await p.reload();
    await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
    await click('Settings');
    assert.equal(await mute.getAttribute('aria-pressed'), 'true');
    assert.equal(await music.inputValue(), '0.35');
    await click('Back');
    await p.startHalden();

    await p.evaluate(async () => {
      const { placePlayer } = await import('/js/player.js');
      VB.G.story = 1;
      VB.G.flags.convergence = { v: 1, heard: true, first: true, done: [], picks: {}, resolution: null };
      VB.missions.start();
      const npc = VB.G.api.npcPos('odessa');
      placePlayer(npc.x + 1.5, npc.y, npc.z + 1.5, 0);
      VB.step(.12);
      VB.G.api.talk('odessa');
    });
    await click('Next');
    await click(/View story scene: The blank arrival/);
    const before = await state();
    assert.equal(await p.evaluate(() => VB.G.api.cinematic.activeId), id);
    const start = await shot();
    await p.sim(.9);
    const moved = await shot();
    assert.equal(moved.original, false, 'the wide rail is accepted at the native workshop');
    assert.notDeepEqual(moved.pos, start.pos, 'the game renders a moving camera within the caption');
    await click('Pause motion');
    await p.sim(1);
    assert.deepEqual(await shot(), moved, 'the rendered camera holds while paused');
    await click('Resume motion');
    await p.sim(2);
    const cut = await shot();
    assert.equal(cut.original, false, 'the reaction rail passes the loaded geometry check');
    assert.ok(cut.fov < moved.fov, 'the sequence cuts to a tighter composition');
    await click('Continue');
    assert.match(await p.locator('.film-speech p').innerText(), /left it blank/);
    await click('Skip cinematic');
    assert.deepEqual(await state(), before, 'elapsed motion and skip cannot advance story or move the pilot');
    assert.equal(await p.evaluate(() => VB.G.frozen), false);
    assert.equal(await p.evaluate(id => VB.G.api.cinematic.seen(id), id), true);
    assert.deepEqual(p.errs, []);
    console.log(JSON.stringify({ viewport: touch ? 'phone' : 'desktop', start, moved, cut, errorCount: p.errs.length }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
