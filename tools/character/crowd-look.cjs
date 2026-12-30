// Fast looks at the townsfolk kit. Run from anywhere; prints a line of numbers for each picture.
//   node tools/character/crowd-look.cjs parade OUT.png VIEW TIER [SET] [WORLD]   a row of chosen outfits on a plain stage, about 5 s
//   node tools/character/crowd-look.cjs street OUT QUALITY               the live Halden crowd: OUT.png and OUT-close.png, about 25 s
// VIEW: front side walk back face fold foldback. TIER: low medium high ultra. SET: all, folds, or "species,coat,soft,broad,module,...;..."
// Look at every view and tier before calling a change good: fold shows elbows and capes, walk shows hems, face at medium is what a phone shows close up.
const fs = require('node:fs'), http = require('node:http'), path = require('node:path'), root = path.resolve(__dirname, '../..');
const [mode, out, ...rest] = process.argv.slice(2);
const SETS = {
  kharuun: 'human,b98a58,.2,.3,face,hood,tunic,sleeves,legs;human,8a6a48,.9,0,face,cap,bob,tunic,sleeves,legs,cape;horned,a8794e,0,.4,face,horns,tunic,sleeves,legs,cape;human,6a5a48,.1,.6,face,cap,beard,crop,tunic,rolled,legs,collar;finned,c2a06a,.6,0,face,fins,robe,sleeves,cape;human,9a5a3a,.8,.1,face,hood,robe,sleeves',
  elyndra: 'human,3f5a60,.2,.3,face,longcoat,crop,sleeves,legs,collar;human,5b6a5a,.9,0,face,hood,longcoat,sleeves,legs;human,44606a,.1,.6,face,cap,beard,crop,longcoat,sleeves,legs,collar;finned,6f8a86,.6,0,face,fins,longcoat,sleeves,legs,cape;crested,4a5a6a,.3,.2,face,crest,robe,sleeves,cape;human,7a8a78,.8,.1,face,cap,knot,jacket,cape,sleeves,legs',
  chandra: 'human,c9b896,.2,.3,face,robe,crop,sleeves,collar;human,8f9a9a,.9,0,face,cap,knot,robe,sleeves,cape;human,7a86a0,.1,.6,face,crop,beard,longcoat,sleeves,legs,collar;crested,b0a68a,.6,0,face,crest,longcoat,sleeves,legs,cape;horned,d0c8b4,.3,.2,face,horns,robe,sleeves,collar;human,6a7a6a,.8,.1,face,cap,bob,longcoat,rolled,legs,collar',
  habes: 'human,3a3f6a,.9,0,face,knot,robe,sleeves,collar;human,2f5a50,.8,.1,face,cap,knot,robe,sleeves,collar;human,5a2f40,.1,.6,face,cap,beard,crop,longcoat,sleeves,legs,collar;horned,40405a,.2,.3,face,horns,robe,sleeves,cape;finned,6a5a3a,.6,0,face,fins,jacket,sleeves,legs,collar;human,d8d0bc,.9,.1,face,bob,robe,sleeves,cape',
  all: 'human,6a4a3c,0,0,face,crop,jacket,sleeves,legs,collar;human,3f5a60,1,0,face,bob,tunic,sleeves,legs,satchel,collar;human,5a3b4a,.1,1,face,crop,beard,jacket,apron,rolled,legs,collar;human,8a6a48,.8,.2,face,robe,hood,sleeves;horned,44505a,0,.4,face,horns,longcoat,sleeves,legs,scarf;crested,6f7a58,.6,0,face,crest,robe,sleeves,cape;finned,a04a30,.3,0,face,fins,jacket,pack,sleeves,legs;automaton,35404a,0,0,lantern,longcoat,sleeves,legs;human,c9b896,.9,0,face,knot,longcoat,sleeves,legs,collar;human,b58a50,.2,.3,face,crop,cap,jacket,cape,sleeves,legs',
  folds: 'human,6a4a3c,0,0,face,crop,jacket,sleeves,legs,collar;human,c9b896,.9,0,face,knot,longcoat,sleeves,legs,collar;crested,44505a,.6,0,face,crest,longcoat,sleeves,legs,cape;human,8a6a48,.8,.2,face,robe,sleeves,collar,crop;human,5a3b4a,.1,1,face,crop,tunic,rolled,legs,collar;finned,3f5a60,.2,.5,face,fins,jacket,sleeves,legs,cape',
};
// tier: the distance that selects it and the quality setting it belongs to
const TIERS = { low: [100, 1], medium: [12, 1], high: [3, 2], ultra: [3, 3] };
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };

function serve() {
  const map = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0];
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]); if (url === '/stage.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<body style="margin:0">${map}`); }
    fs.readFile(path.join(root, path.normalize(url)), (error, body) => { res.writeHead(error ? 404 : 200, { 'content-type': TYPE[path.extname(url)] || 'application/octet-stream' }); res.end(body); });
  });
  return new Promise(done => server.listen(0, '127.0.0.1', () => done(server)));
}

async function parade([view = 'front', tier = 'high', set = 'all', world = '']) {
  const { chromium } = require('playwright'), server = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1500, height: 420 } }), errors = [];
    page.on('pageerror', e => errors.push(e.stack)); page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 1500))); await page.goto(`http://127.0.0.1:${server.address().port}/stage.html`);
    const info = await page.evaluate(async ([view, distance, quality, list, world]) => {
      const { THREE, G } = await import('/js/core.js'), F = await import('/js/crowd-figure.js'), renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.setSize(innerWidth, innerHeight); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; document.body.append(renderer.domElement);
      const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xfff0dc, 3), box = sun.shadow.camera, floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x77706a })), people = new THREE.Group();
      scene.background = new THREE.Color(0x8a8f96); sun.position.set(4, 6, 6); sun.castShadow = true; box.left = box.bottom = -8; box.right = box.top = 8; sun.shadow.mapSize.set(2048, 2048); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
      scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x6a5a4a, 1.6), sun, floor, people);
      const crowd = F.createCrowdFigures(people, 230), cam = G.cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 100); G.quality = quality; cam.position.set(0, 1.3, 9); cam.updateMatrixWorld(); // people outside the camera's view are not drawn
      const SKIN = { human: 0xb98562, horned: 0xa8574a, crested: 0x6fa39a, finned: 0x5b7fa0, automaton: 0xb0a898 }, row = list.split(';').map((text, i) => {
        const [sp, co, soft, broad, ...worn] = text.split(','), unknown = worn.find(k => !(k in F.WEAR)); if (unknown) throw Error(`no module called ${unknown}`);
        return { sp, name: 'x', job: '', h: 1, ph: 0, co: parseInt(co, 16), lg: 0x3a4650, sk: SKIN[sp], kit: { mask: worn.reduce((n, k) => n | F.WEAR[k], 0), soft: +soft, broad: +broad, hair: [0x2a1c14, 0x8a3f22, 0xc4bfb6][i % 3], accent: [0xc4562a, 0xd9a441, 0x2b6e73][i % 3], stance: 0, seed: .3 } };
      });
      const level = distance < 9 ? 'near' : distance < 20 ? 'mid' : 'far'; for (let k = 0; k < 200; k++) { crowd.begin(.016, world); if (crowd.ready && (!world || crowd.world === world) && k > 90 && (level === 'far' || crowd.levels[level].g !== crowd.levels.far.g)) break; await new Promise(r => setTimeout(r, 30)); }
      const close = view === 'face' || view.startsWith('fold'), n = row.length, gap = view === 'face' ? .42 : close ? .75 : .9, turn = { side: Math.PI / 2, walk: Math.PI / 2, back: Math.PI * .85, foldback: Math.PI * .8, fold: .6 }[view] ?? .25;
      crowd.begin(.016, world); row.forEach((a, i) => {
        const s = view === 'walk' ? .5 : 0, phase = i * .9, pose = new Float32Array(11); // the same swing crowd.js gives a walker
        for (let k = 1, j = 0; k >= -1; k -= 2, j += 2) { const lift = Math.max(0, k * Math.cos(phase)), arm = k * Math.sin(phase) * s * .72; pose[j] = -k * Math.sin(phase) * s - lift * s * .22; pose[j + 1] = .05 + lift * s * 1.25; pose[4 + j] = arm; pose[5 + j] = -.16 - s * .32 - Math.max(0, -arm) * .5; }
        if (view.startsWith('fold')) { pose[4] = -.4; pose[5] = -1.42; pose[6] = -.3; pose[7] = -1.75; }
        crowd.add(a, (i - (n - 1) / 2) * gap, 0, 0, turn, 0, 1, pose, distance);
      }); crowd.end();
      const away = close ? 4.4 : 9, aim = view === 'face' ? 1.6 : close ? 1.25 : .92, wide = Math.atan(gap * n / cam.aspect / 2 / away) * 2 * 57.3; cam.position.set(0, close ? aim + .02 : 1.3, away); cam.fov = close ? wide : Math.max(13, wide); cam.lookAt(0, aim, 0); cam.updateProjectionMatrix(); renderer.render(scene, cam);
      return { streamed: crowd.ready && (crowd.world || '') === world, calls: renderer.info.render.calls, levels: Object.fromEntries(Object.entries(crowd.levels).map(([k, l]) => [k, [l.n, l.m.geometry.index.count / 3]])) };
    }, [view, ...(TIERS[tier] || TIERS.high), SETS[set] || set, world]);
    await page.screenshot({ path: out }); if (errors.length || !info.streamed) throw Error(errors.join('\n') || 'the kit or the clothes of its world did not stream in'); return info;
  } finally { await browser.close(); server.close(); }
}

async function street([quality = '2']) {
  const { open } = require('../../tests/lib.cjs'), [browser, page] = await open({ w: 1280, h: 720, init: [`localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: ${+quality} }))`] });
  try {
    await page.startHalden(); await page.sim(2); await page.waitForTimeout(1500); await page.sim(.5);
    const info = await page.evaluate(async () => {
      VB.renderer.domElement.classList.add('shot'); document.head.append(Object.assign(document.createElement('style'), { textContent: 'body *{visibility:hidden!important}canvas.shot{visibility:visible!important}' }));
      const C = await import('/js/crowd.js'), V = VB.P.pos.constructor, c = VB.cam, out = C.active.people.filter(a => !a.in && !a.down), near = a => out.filter(b => Math.hypot(a.x - b.x, a.z - b.z) < 7).length, a = out.reduce((a, b) => near(b) > near(a) ? b : a), crowded = a; VB.P.rig.visible = false;
      const lens = b => [b.x + Math.sin(b.yaw + .5) * 2.1, b.z + Math.cos(b.yaw + .5) * 2.1], clear = out.filter(b => { const [x, z] = lens(b); return b.sp !== 'automaton' && Math.hypot(b.x - a.x, b.z - a.z) < 20 && !out.some(o => o !== b && Math.min(...[0, .3, .6, .9].map(t => Math.hypot(o.x - x + (x - b.x) * t, o.z - z + (z - b.z) * t))) < .8); }); window.subject = clear[0] || a;
      window.shoot = close => { const a = close ? subject : crowded, d = close ? [Math.sin(a.yaw + .5) * 2.1, 1.6, Math.cos(a.yaw + .5) * 2.1] : [3.2, 1.7, 3.6]; c.fov = close ? 30 : 42; c.position.set(a.x + d[0], a.y + d[1], a.z + d[2]); c.lookAt(new V(a.x, a.y + (close ? 1.35 : 1), a.z)); c.updateProjectionMatrix(); c.updateMatrixWorld(); C.updateCrowd(VB.P.pos, 0); VB.renderer.info.reset(); VB.draw(); };
      shoot(false); const i = VB.renderer.info.render; return { people: out.length, near: near(a), draws: i.calls, triangles: i.triangles };
    });
    await page.screenshot({ path: `${out}.png` });
    // close detail starts to stream when somebody comes near; without the wait the picture shows the tier below
    info.close = await page.evaluate(async quality => { const C = await import('/js/crowd.js'), L = C.crowdFigures().levels; shoot(true); for (let i = 0; quality > 1 && i < 200 && L.near.g === L.mid.g; i++) { await new Promise(r => setTimeout(r, 40)); C.updateCrowd(VB.P.pos, 0); } shoot(true); const { sp, kit, seen, job, robe } = subject, worn = Object.entries((await import('/js/crowd-figure.js')).WEAR).filter(([, bit]) => kit.mask & bit).map(([k]) => k); return { sp, job, robe, seen, soft: +kit.soft.toFixed(2), broad: +kit.broad.toFixed(2), worn: worn.join(), triangles: L[seen].m.geometry.index.count / 3 }; }, +quality);
    await page.screenshot({ path: `${out}-close.png` }); return info;
  } finally { await browser.close(); }
}

const run = { parade, street }[mode]; if (!run || !out) { console.error(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 6).join('\n')); process.exit(1); }
run(rest).then(info => console.log(JSON.stringify(info))).catch(e => { console.error(e.message); process.exit(1); });
