// node tests/zz-street.cjs <before|after> [places] [times]
const fs = require('fs'), { open } = require('./lib.cjs');
const OUT = '/tmp/claude-0/s/268004371384/scratchpad/street';
// hero position, look target
const V = {
  halden: [[124,0],[60,5,0], [0,-2],[0,5,-40]], glass: [[124,0],[60,5,0], [2,34],[-4,5,-10]],
  court: [[124,0],[60,6,0], [4,-14],[0,8,-60]], canopy: [[124,0],[60,5,0], [4,36],[-6,5,-8]],
  sump: [[124,0],[60,5,0], [3,36],[-4,5,-10]], anchorage: [[10,102],[0,5,50], [4,-44],[0,14,-88]],
  foundry: [[18,106],[14,6,50], [30,14],[52,8,-20]], pier: [[-114,6],[-60,8,-8], [-56,0],[-80,14,-36]],
  collegium: [[124,0],[60,6,0], [3,38],[0,8,4]], ward: [[124,0],[60,6,0], [4,132],[0,8,90]],
  keelside: [[124,0],[60,6,0], [30,12],[62,7,30]],
};
const T = { day: .06, dusk: .24, night: .5 };
(async () => {
  const tag = process.argv[2] || 'before', places = (process.argv[3] || '').split(',').filter(Boolean), times = (process.argv[4] || 'day,dusk,night').split(',');
  const [b, p] = await open(); await p.startHalden(); await p.waitForTimeout(400);
  await p.evaluate(() => { VB.G.quality = 2; VB.remake(); });
  for (const id of places.length ? places : Object.keys(V)) for (const tn of times) for (const [i, vn] of [[0,'spawn'],[1,'mark']]) {
    const url = await p.evaluate(async ([id, t, at, look]) => {
      const { G, P, cam, env } = VB; G.mode = 'foot'; VB.spawnAt(id); env.t = t; env.force = 0;
      const pl = G.places.find(q => q.id === id), Vc = P.pos.constructor;
      const yaw = () => Math.atan2(look[0] - at[0], look[2] - at[1]);
      const put = () => { P.pos.set(pl.x + at[0], pl.y + .05, pl.z + at[1]); P.vel?.set(0,0,0); P.yaw = yaw() + Math.PI; };
      put(); for (let k = 0; k < 25; k++) { VB.step(1 / 30); G.safe = false; }
      put(); env.t = t; VB.step(1 / 60);
      const dx = look[0] - at[0], dz = look[2] - at[1], L = Math.hypot(dx, dz);
      cam.position.set(P.pos.x - dx / L * 5.5 + dz / L * 1.1, pl.y + 2.7, P.pos.z - dz / L * 5.5 - dx / L * 1.1);
      cam.lookAt(new Vc(pl.x + look[0], pl.y + Math.min(look[1], 6), pl.z + look[2])); cam.updateMatrixWorld();
      const w = await import('/js/weather.js'); for (let k = 0; k < 20; k++) w.updateWeather(cam, new Vc(), .1);
      for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
      VB.draw(); return VB.renderer.domElement.toDataURL('image/png');
    }, [id, T[tn], V[id][i * 2], V[id][i * 2 + 1]]);
    fs.writeFileSync(`${OUT}/${id}-${vn}-${tn}-${tag}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
