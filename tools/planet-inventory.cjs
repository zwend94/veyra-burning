// Comparative planetary inventory, measured in the running game rather than
// counted by hand. Every world is loaded through its own registration and the
// same probes are used for each one: node tools/planet-inventory.cjs [world,...]
// Writes tests/shots/planet-inventory.json and prints a Markdown table.
//
// boundary     ground the world's own fence lets a player reach, m2
// walkable     boundary minus open water, molten ground and solid boxes, m2
// served       walkable ground within 40 m of a live interaction, m2
// indoor       roofed floor with walls on at least three sides, m2, and the
//              number of separate rooms of 12 m2 or more
// interactions live prompts for a new visitor; later story steps add more
// Veyra is a stack of decks without one terrain floor, so its walkable area is
// a flood fill over the collision world from every district's own arrival spot.
const fs = require('fs'), path = require('path');
const WORLDS = { veyra: ['city', 'halden'], kharuun: ['kharuun', 'ashwater'], elyndra: ['elyndra', 'crownwater'], chandra: ['chandra', 'chandra-votive', 'chandra-sevenbridge'], habes: ['habes', 'glassmere', 'lanthorn'] };
// Further ids after the first are other places to stand: ground is measured from the nearest one, so regions that
// mount only when a visitor is near are measured as they really are. Ids a build does not have are skipped.

async function survey([id, zone, first, ...more]) {
  const { G } = VB, wait = ms => new Promise(r => setTimeout(r, ms));
  const W = await import('/js/world.js'), U = await import('/js/universe.js'), C = await import('/js/merchants.js');
  VB.spawnAt(first, zone); for (let i = 0; i < 300 && G.crossing; i++) await wait(20);
  for (let i = 0; i < 20; i++) VB.step(1 / 30);
  const planet = U.surfaceFor(zone), places = G.places.filter(p => p.zone === zone), chart = planet.chart?.();
  const handles = G.handles.filter(h => h.pos && Math.abs(h.pos.x) < 1e5 && (h.zone ? h.zone === zone : zone === 'city'));
  const roads = chart?.geo?.roads || [];
  const lineLength = l => l.slice(1).reduce((d, b, i) => d + Math.hypot(b[0] - l[i][0], b[1] - l[i][1]), 0);
  const out = { id, places: places.length, destinations: chart?.places?.length ?? places.length, roadM: Math.round(roads.reduce((a, l) => a + lineLength(l), 0)),
    interactions: new Set(handles.map(h => h.label + '|' + Math.round(h.pos.x) + '|' + Math.round(h.pos.z))).size,
    talk: new Set(handles.filter(h => /talk|speak/i.test(typeof h.label === 'string' ? h.label : '')).map(h => h.label)).size,
    crowd: places.reduce((a, p) => a + (p.people?.length || 0), 0), named: places.reduce((a, p) => a + (p.npcs?.length || 0), 0),
    merchants: C.merchants().filter(m => (m.zone || 'city') === zone).length };

  const overhead = new Map(), key = (x, z) => x + ',' + z;
  const indoorScan = (cells, step, floorAt) => { // cells: Map key -> [x, z]; a room is a connected patch of enclosed cells
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], room = new Set();
    for (const [k, [x, z]] of cells) {
      const y = floorAt(k, x, z), roof = overhead.get(k); if (!roof?.some(h => h > y + 2 && h < y + 24)) continue;
      const o = { x, y: y + 1.2, z }; let walls = 0;
      for (const [dx, dz] of dirs) if (W.rayBoxes(o, { x: dx, y: 0, z: dz }, 22, W.solid(x + dx * 11, y + 1.2, z + dz * 11, 12, 1)) < 22) walls++;
      if (walls >= 3) room.add(k);
    }
    let rooms = 0; const seen = new Set();
    for (const k of room) { if (seen.has(k)) continue; const q = [k]; seen.add(k); let n = 0;
      while (q.length) { const c = q.pop(); n++; const [i, j] = c.split(',').map(Number); for (const [a, b] of dirs) { const m = key(i + a, j + b); if (room.has(m) && !seen.has(m)) { seen.add(m); q.push(m); } } }
      if (n * step * step >= 12) rooms++; }
    return [Math.round(room.size * step * step), rooms];
  };
  // Collision boxes and drawn roof panels overhead, by cell.
  const roofs = (root, step, wanted) => {
    const v = [new VB.cam.position.constructor(), new VB.cam.position.constructor(), new VB.cam.position.constructor()];
    root.updateMatrixWorld(true);
    root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible) return; const p = m.geometry.attributes.position, ix = m.geometry.index; if (!p) return; const n = ix ? ix.count : p.count; if (n > 2e6) return;
      for (let t = 0; t < n; t += 3) {
        for (let i = 0; i < 3; i++) v[i].fromBufferAttribute(p, ix ? ix.getX(t + i) : t + i).applyMatrix4(m.matrixWorld);
        const x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z);
        if (x1 - x0 > 140 || z1 - z0 > 140) continue;
        const d = (v[1].z - v[2].z) * (v[0].x - v[2].x) + (v[2].x - v[1].x) * (v[0].z - v[2].z); if (Math.abs(d) < .05) continue;
        for (let i = Math.ceil(x0 / step); i <= x1 / step; i++) for (let j = Math.ceil(z0 / step); j <= z1 / step; j++) {
          const k = key(i, j); if (!wanted.has(k)) continue; const x = i * step, z = j * step;
          const a = ((v[1].z - v[2].z) * (x - v[2].x) + (v[2].x - v[1].x) * (z - v[2].z)) / d, b = ((v[2].z - v[0].z) * (x - v[2].x) + (v[0].x - v[2].x) * (z - v[2].z)) / d;
          if (a < 0 || b < 0 || a + b > 1) continue; const h = a * v[0].y + b * v[1].y + (1 - a - b) * v[2].y; const l = overhead.get(k); if (!l) overhead.set(k, [h]); else if (l.length < 40) l.push(h);
        }
      } });
  };
  const anchors = [first, ...more].map(q => places.find(p => p.id === q)).filter(Boolean), stand = async a => { await VB.spawnAt(a.id, a.zone); for (let i = 0; i < 300 && G.crossing; i++) await wait(20); for (let i = 0; i < 20; i++) VB.step(1 / 30); };
  const mine = (a, x, z) => anchors.length < 2 || anchors.every(b => (b.x - x) ** 2 + (b.z - z) ** 2 >= (a.x - x) ** 2 + (a.z - z) ** 2);
  const crowds = new Map(), count = () => { for (const p of places) crowds.set(p.id, Math.max(crowds.get(p.id) || 0, p.people?.length || 0)); };
  const near = (x, z, y, r) => handles.some(h => (h.pos.x - x) ** 2 + (h.pos.z - z) ** 2 < r * r && (y == null || Math.abs(h.pos.y - y) < 12));
  const V3 = VB.cam.position.constructor;

  if (id !== 'veyra') {
    const height = planet.terrain, S = 6; let edge = 200; const held = (x, z, mode) => { const p = new V3(x, height(x, z), z), m = G.mode; G.mode = mode; planet.fence(p); G.mode = m; return Math.hypot(p.x - x, p.z - z) < .01; };
    // A flyer's limit can be wider than a walker's, and a walker is put ashore from water: count dry ground a walker may stand on, and any water inside the flight limit.
    const probe = (x, z) => held(x, z, 'fly') && (held(x, z, 'foot') || planet.landable?.(x, z) === false);
    const data = id === 'chandra' ? await import('/js/chandra-data.js') : id === 'elyndra' ? await import('/js/elyndra-geography.js') : null;
    const dry = (x, z) => id === 'chandra' ? !data.waterAt(x, z) : id === 'elyndra' ? height(x, z) > .3 && !data.hotGround(x, z) : id === 'habes' ? height(x, z) > -21 : true;
    let boundary = 0, walk = 0, served = 0; out.indoor = out.rooms = 0;
    // Rooms are scanned finely, round live prompts, chart destinations and arrival places.
    const T = 1.5, centres = [...handles.map(h => h.pos), ...(chart?.places || []), ...places];
    for (const at of anchors) {
      if (anchors.length > 1) await stand(at); count();
      for (let x = -3600; x <= 3600; x += S) for (let z = -2400; z <= 2400; z += S) {
        if (!mine(at, x, z) || !probe(x, z)) continue; boundary++; if (!dry(x, z)) continue; const y = height(x, z);
        if (W.solid(x, y + 1.1, z, .35, .7).length) continue; walk++; if (near(x, z, null, 40)) served++;
      }
      const cells = new Map(); overhead.clear();
      for (const c of centres) for (let i = Math.floor((c.x - 48) / T); i <= (c.x + 48) / T; i++) for (let j = Math.floor((c.z - 48) / T); j <= (c.z + 48) / T; j++) {
        const k = key(i, j); if (cells.has(k)) continue; const x = i * T, z = j * T; if (!mine(at, x, z) || !probe(x, z) || !dry(x, z)) continue; const y = height(x, z); if (W.solid(x, y + 1.1, z, .3, .6).length) continue; cells.set(k, [x, z]); }
      roofs(W.zoneRoot(zone), T, cells); const [area, rooms] = indoorScan(cells, T, (k, x, z) => W.groundAt(x, height(x, z) + .6, z)); out.indoor += area; out.rooms += rooms;
    }
    Object.assign(out, { boundary: boundary * S * S, walkable: walk * S * S, served: served * S * S, crowd: [...crowds.values()].reduce((a, n) => a + n, 0) });
  } else {
    // Flood fill over decks, 2 m cells, steps up to 0.55 m, headroom 1.7 m.
    const S = 2, seen = new Set(), level = y => Math.round(y / 3), q = []; let served = 0;
    // The procedural city between decks has endless ledges; only authored places count.
    const bounds = places.filter(p => p.boxes?.length).map(p => p.boxes.reduce((a, b) => [Math.min(a[0], b.x0), Math.max(a[1], b.x1), Math.min(a[2], b.z0), Math.max(a[3], b.z1), Math.min(a[4], b.y0), Math.max(a[5], b.y1)], [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]));
    const authored = (x, y, z) => bounds.some(b => x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3] && y >= b[4] - 1 && y <= b[5] + 1);
    const push = (x, y, z) => { if (!authored(x, y, z)) return; const i = Math.round(x / S), j = Math.round(z / S), g = W.groundAt(i * S, y + .3, j * S, .3); if (!(g > y - 1.2 && g <= y + .6)) return; const k = i + ',' + j + ',' + level(g); if (seen.has(k) || W.solid(i * S, g + 1.15, j * S, .3, .55).length) return; seen.add(k); q.push([i, g, j]); };
    for (const p of places) { for (const s of Object.values(p.spots || {})) push(s.x, s.y, s.z); for (const n of p.nodes || []) push(n[0], n[1], n[2]); }
    while (q.length && seen.size < 900000) { const [i, y, j] = q.pop(), x = i * S, z = j * S; if (near(x, z, y, 40)) served++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) push(x + a * S, y, z + b * S); }
    Object.assign(out, { boundary: null, walkable: seen.size * S * S, served: served * S * S });
    try { const R = await import('/js/interiors.js'), l = R.roomList(); out.rooms = l.length; out.indoor = Math.round(l.reduce((a, r) => a + (Array.isArray(r.ext) ? 4 * r.ext[0] * r.ext[1] : typeof r.ext === 'number' ? 4 * r.ext * r.ext : 0), 0)); } catch { out.rooms = out.indoor = null; }
  }
  VB.draw(); const I = VB.renderer.info; Object.assign(out, { draws: I.render.calls, ktris: Math.round(I.render.triangles / 1000), geometries: I.memory.geometries, textures: I.memory.textures });
  // The world's orbit, visited: docked places, their live prompts and drawn vessels.
  const orbit = planet.orbit, op = G.places.filter(p => p.zone === orbit); if (op.length) await stand(op[0]);
  out.orbitPlaces = op.length; out.orbitCrowd = op.reduce((a, p) => a + (p.people?.length || 0), 0); out.orbitMerchants = C.merchants().filter(m => m.zone === orbit).length;
  out.orbitInteractions = G.handles.filter(h => h.zone === orbit).length;
  return out;
}

if (require.main === module) (async () => {
  const { open } = require('../tests/lib.cjs'), [b, p] = await open(), rows = [];
  await p.startHalden(); p.setDefaultTimeout(0);
  for (const id of (process.argv[2] || Object.keys(WORLDS).join()).split(',')) { const r = await p.evaluate(survey, [id, ...WORLDS[id]]); rows.push(r); console.error(JSON.stringify(r)); }
  await b.close();
  fs.writeFileSync(path.join(__dirname, '../tests/shots/planet-inventory.json'), JSON.stringify(rows, null, 1));
  const cols = ['boundary', 'walkable', 'served', 'indoor', 'rooms', 'roadM', 'places', 'destinations', 'interactions', 'talk', 'crowd', 'merchants', 'draws', 'ktris', 'orbitPlaces', 'orbitInteractions', 'orbitCrowd', 'orbitMerchants'];
  console.log('| World | ' + cols.join(' | ') + ' |\n|---|' + cols.map(() => '--:').join('|') + '|');
  for (const r of rows) console.log('| ' + r.id + ' | ' + cols.map(c => r[c] == null ? 'n/a' : r[c].toLocaleString('en-US')).join(' | ') + ' |');
})().catch(e => { console.error(e); process.exit(1); });
