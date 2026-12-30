// Fixed Veyra metropolitan views for matched before/after review.
// node tests/veyra-gfx.cjs [tag] [phone] [name filter]
// Images: tests/shots/veyra-gfx-<tag>[-phone]-<view>.png; numbers: the matching .json
// VB_VIEWS=file.json replaces the built-in views for one-off looks. Numbers are not visual acceptance: look at the pictures.
const fs = require('fs'), path = require('path');
const tag = process.argv[2] || 'now', phone = process.argv[3] === 'phone', only = process.argv[4] || '';
// name, place to stand in, time of day, eye, look (world metres)
const V = process.env.VB_VIEWS ? JSON.parse(fs.readFileSync(process.env.VB_VIEWS)) : [
  ["core-east", "glass", 0.12, [-600, 330, -1000], [-1500, 140, -1400]],
  ["port-air", "anchorage", 0.12, [-930, 140, -930], [-1120, 35, -1120]],
  ["port-arrival", "anchorage", 0.12, [-1140, 32.2, -1130], [-1185, 52, -1260]],
  ["arrivals", "anchorage", 0.12, [-1112, 32.2, -1008], [-1116, 33, -1060]],
  ["gate-square", "anchorage", 0.12, [-1127, 33, -1198], [-1152, 32.5, -1234]],
  ["port-low", "anchorage", 0.12, [-1060, 48, -1010], [-1130, 32, -1130]],
  ["rise-foot", "anchorage", 0.12, [-1145, 32, -1222], [-1080, 42, -1262]],
  ["arcade", "anchorage", 0.12, [-1092, 32, -1235.2], [-1062, 33.2, -1241.5]],
  ["forecourt", "anchorage", 0.12, [-1156, 32.2, -1234.5], [-1195, 33.5, -1244]],
  ["rise-lower", "anchorage", 0.12, [-1110, 36, -1252], [-1010, 50, -1262]],
  ["rise-bend", "glass", 0.12, [-1012, 47, -1256], [-1050, 58, -1330]],
  ["rise-upper", "glass", 0.12, [-1016, 54.8, -1306], [-1090, 62, -1306]],
  ["under", "anchorage", 0.12, [-900, -60, -1050], [-1200, 40, -1350]],
  ["glass-air", "glass", 0.12, [-930, 170, -1250], [-1120, 65, -1440]],
  ["core-night", "glass", 0.55, [-760, 190, -1130], [-1400, 90, -1380]]
];
(async () => {
  const shots = path.join(__dirname, 'shots'); fs.mkdirSync(shots, { recursive: true });
  const [b, p] = await require('./lib.cjs').open(phone ? { w: 844, h: 390, touch: true } : { w: 1280, h: 720 });
  await p.startHalden(); await p.waitForTimeout(300);
  await p.evaluate(([phone, process_q]) => { const { G, renderer } = VB; G.quality = phone ? 0 : +(process_q); VB.remake(); for (const e of document.body.children) if (e !== renderer.domElement && !e.contains(renderer.domElement)) e.style.visibility = "hidden"; }, [phone, process.env.VB_Q || 2]);
  const out = {};
  for (const [name, place, t, eye, look] of V) {
    if (only && !new RegExp(only).test(name)) continue;
    out[name] = await p.evaluate(async ([place, t, eye, look]) => {
      const { G, cam, env, step, renderer } = VB, wait = ms => new Promise(r => setTimeout(r, ms));
      if (G.place?.id !== place) VB.spawnAt(place);
      const { streamCity } = await import('/js/city.js'), { updateSurfaceRoads } = await import('/js/surface-network.js');
      env.t = t; env.force = 0; const V3 = cam.position.constructor, e = new V3(...eye);
      for (let i = 0; i < 24; i++) step(1 / 30);
      const aim = () => { env.t = t; cam.position.copy(e); cam.lookAt(...look); cam.updateMatrixWorld(true); };
      aim(); streamCity(e, true); updateSurfaceRoads(e, G.quality); aim();
      for (let i = 0; i < 6; i++) { step(1/30); updateSurfaceRoads(e, G.quality); VB.draw(); aim(); await wait(700); } // library models arrive between draws
      window.__fs = (await import('/js/metropolitan-fabric.js')).fabricStats(); console.log('FS', JSON.stringify(window.__fs)); VB.draw(); const image = renderer.domElement.toDataURL('image/png'), i = renderer.info; return { image, draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geometries: i.memory.geometries, textures: i.memory.textures };
    }, [place, t, eye, look]);
    fs.writeFileSync(path.join(shots, `veyra-gfx-${tag}${phone ? '-phone' : ''}-${name}.png`), Buffer.from(out[name].image.split(',')[1], 'base64')); delete out[name].image;
    console.log(name.padEnd(20), JSON.stringify(out[name]), await p.evaluate(() => JSON.stringify(window.__fs)));
  }
  fs.writeFileSync(path.join(shots, `veyra-gfx-${tag}${phone ? '-phone' : ''}${only ? '-' + only.replace(/\W+/g, '_') : ''}.json`), JSON.stringify(out, null, 1));
  await b.close();
})().catch(e => { console.log(e); process.exit(1); });
