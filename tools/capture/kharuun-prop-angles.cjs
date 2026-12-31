// node kharuun-prop-angles.cjs REPO TAG [phone] : eight approach angles around the outcrop and the spire
const [repo, tag, mode] = process.argv.slice(2);
const phone = mode === 'phone';
const { open } = require(repo + '/tests/lib.cjs');
const out = process.env.SHOTDIR;
const TARGETS = [['outcrop', [301.5, 50], 'glass-outcrop', 2, 15], ['spire', [235, -105.5], 'redscar-spire', 5, 24]];
(async () => {
  const [b, p] = await open(phone ? { w: 844, h: 390, touch: true, freePointer: true } : { w: 640, h: 360, freePointer: true });
  try {
    await p.startHalden();
    await p.evaluate(async () => { if (VB.G.quality !== 0) { VB.G.quality = 0; VB.remake(); } await VB.spawnAt('aureate-terrace', 'kharuun'); });
    await p.waitForFunction(() => !VB.G.crossing, null, { polling: 100, timeout: 20000 });
    for (const [name, to, id, aim, dist] of TARGETS) for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2, from = [to[0] + Math.cos(a) * dist, to[1] + Math.sin(a) * dist];
      await p.evaluate(async ([from, to, id, aim]) => {
        const { height } = await import('/js/khland.js'), { placePlayer } = await import('/js/player.js'), { cam, scene, renderer } = VB;
        placePlayer(from[0], height(...from), from[1], 0);
        for (let i = 0; i < 90; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 20)); }
        cam.position.set(from[0], height(...from) + 1.7, from[1]); cam.lookAt(to[0], height(...to) + aim, to[1]); cam.updateMatrixWorld(); scene.updateMatrixWorld(true); VB.draw();
      }, [from, to, id, aim]);
      await p.evaluate(() => { document.querySelectorAll('body > *:not(canvas)').forEach(n => { n.style.visibility = 'hidden'; }); });
      await p.screenshot({ path: `${out}/${tag}-${phone ? 'phone-' : ''}ang-${name}-${k}.png` });
      await p.evaluate(() => { document.querySelectorAll('body > *:not(canvas)').forEach(n => { n.style.visibility = ''; }); });
    }
  } finally { await b.close(); }
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
