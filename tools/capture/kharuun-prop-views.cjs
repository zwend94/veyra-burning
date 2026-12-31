// Matched Kharuun prop captures: node kh-capture.cjs REPO TAG [phone]  (env SHOTDIR)
const [repo, tag, mode] = process.argv.slice(2);
const phone = mode === 'phone';
const { open } = require(repo + '/tests/lib.cjs');
const fs = require('fs');
const out = process.env.SHOTDIR;
const VIEWS = [
  ['spire-near', [200, -75], [235, -105.5], 'redscar-spire', 6],
  ['spire-far', [120, -40], [235, -105.5], 'redscar-spire', 9],
  ['outcrop-near', [285, 68], [301.5, 50], 'glass-outcrop', 3],
  ['scrub-near', [-24, 52], [-20, 48], 'kharuun-scrub', 1.2],
];
(async () => {
  const [b, p] = await open(phone ? { w: 844, h: 390, touch: true, freePointer: true } : { w: 960, h: 540, freePointer: true });
  const result = { tag, mode: phone ? 'phone' : 'desktop', views: {} };
  try {
    await p.startHalden();
    await p.evaluate(async () => { if (VB.G.quality !== 0) { VB.G.quality = 0; VB.remake(); } await VB.spawnAt('aureate-terrace', 'kharuun'); });
    await p.waitForFunction(() => !VB.G.crossing, null, { polling: 100, timeout: 20000 });
    for (const [name, from, to, id, aim] of VIEWS) {
      const m = await p.evaluate(async ([from, to, id, aim]) => {
        const { height } = await import('/js/khland.js'), { placePlayer } = await import('/js/player.js');
        const { cam, renderer, scene } = VB;
        placePlayer(from[0], height(...from), from[1], 0);
        let seen = 0;
        for (let i = 0; i < 500; i++) {
          VB.step(1 / 30); await new Promise(r => setTimeout(r, 25));
          seen = 0; scene.traverseVisible(o => { if (o.userData?.assetVariantId === id || o.userData?.placementId === id) seen++; });
          if (seen > 0 && i > 30) break;
        }
        const eye = [from[0], height(...from) + 1.7, from[1]];
        cam.position.set(...eye); cam.lookAt(to[0], height(...to) + aim, to[1]); cam.updateMatrixWorld();
        scene.updateMatrixWorld(true); renderer.info.reset(); VB.draw();
        let n = 0; scene.traverseVisible(o => { if (o.userData?.assetVariantId === id || o.userData?.placementId === id) n++; });
        return { visible: n, draws: renderer.info.render.calls, ktris: +(renderer.info.render.triangles / 1000).toFixed(1), heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null };
      }, [from, to, id, aim]);
      result.views[name] = m;
      await p.evaluate(() => { document.querySelectorAll('body > *:not(canvas)').forEach(n => { n.style.visibility = 'hidden'; }); });
      await p.screenshot({ path: `${out}/${tag}-${phone ? 'phone' : 'desktop'}-${name}.png` });
      await p.evaluate(() => { document.querySelectorAll('body > *:not(canvas)').forEach(n => { n.style.visibility = ''; }); });
    }
  } finally {
    fs.writeFileSync(`${out}/${tag}-${phone ? 'phone' : 'desktop'}.json`, JSON.stringify(result, null, 1));
    console.log(JSON.stringify(result));
    await b.close();
  }
})().catch(e => { console.error('CAPTURE FAILED', e.message); process.exit(1); });
