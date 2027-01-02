// Where the live screens hang (live-displays.js draws them, display-pages.js says what they read): the terminal at every
// landing pad, the gallery board on the back wall of every orbital dock, the consoles and kiosks that districts already
// have, and one public board by each landing place, which opens the missions list.
import { THREE, G, V3, Kit, mats } from './core.js';
import { zoneRoot, addProvider, solid, groundAt } from './world.js';
import { addDisplay, updateLiveDisplays, clearLiveDisplays } from './live-displays.js';
import { hangarPage, marketPage, jobsPage, noticesPage, shopPage, trafficPage, orbitPorts, waysPage } from './display-pages.js';
import { merchants } from './merchants.js';
import { signMesh } from './urban.js';
import { haldenBulletin } from './halden-public-bulletin.js';

let model = null, ship = () => null, open = null;
const jobs = pl => jobsPage(model?.(), pl), shops = pl => merchants().filter(m => m.place === pl.id && (m.zone ?? 'city') === pl.zone && !m.hidden).slice(0, 2).map(m => shopPage(m.id));
const publicPages = pl => [jobs(pl), marketPage(pl), noticesPage(pl), waysPage(pl), ...shops(pl)];
// Only the existing Halden public stand (both faces) adds this local bulletin.
// Fixed district screens and every other planet retain their exact pages.
const boardPages = pl => pl.zone === 'city' && pl.id === 'halden' ? [...publicPages(pl), haldenBulletin(G.flags, G.joined)] : publicPages(pl);

// The pad terminal's own glass: hangar.js builds the stand and says where the glass is.
export const padScreen = (pl, pos, yaw) => addDisplay({ id: 'pad:' + pl.zone + ':' + pl.id, zone: pl.zone, pos, yaw, w: .76, h: .40, pages: () => { const v = ship(); return [hangarPage(v?.zone === pl.zone && v.pos && pl.pads?.some(p => Math.hypot(p.x - v.pos.x, p.y - v.pos.y, p.z - v.pos.z) < 20) ? v : null)]; } });

// ---------------------------------------------------------------- fixed boards
// Hull types whose dock is the common one (capitals.js hangar): its control gallery is a 31 by 5 m pane over the inner door.
const GALLERY = new Set(['station', 'tender', 'lighter', 'relay', 'dreadnought', 'carrier', 'frigate']);
function fixed() {
  for (const pl of G.places) {
    if (pl.cap?.dock && pl.mouth && GALLERY.has(pl.cap.type) && pl.id !== 'zenith') {
      const z = pl.mouth.z - 35 - 33.3; addDisplay({ id: 'dock:' + pl.zone + ':' + pl.id, zone: pl.zone, pos: V3(pl.mouth.x, pl.y + 14.4, z), yaw: 0, w: 30.6, h: 5, wide: true, pages: () => [trafficPage(pl, orbitPorts(pl.zone)), marketPage(pl), jobs(pl)] });
    }
    for (const [i, s] of (pl.screens || []).entries()) addDisplay({ id: `wall:${pl.id}:${i}`, zone: pl.zone, pos: V3(s.x, s.y, s.z), yaw: s.yaw, w: s.w, h: s.h, pages: () => { const p = publicPages(pl).filter(Boolean); return p.slice(i % p.length).concat(p.slice(0, i % p.length)); } });
  }
}

// ---------------------------------------------------------------- the public board
// Two posts, a hood and two glasses back to back. Only the one nearest the visitor is built.
const NEAR = 95, W = 2.5, H = 1.34;
function stand(tone=0x3a434c) {
  const k=new Kit(),o={flat:true};
  for(const s of [-1,1]){
    k.box(s*1.42,1.35,0,.14,2.7,.2,tone,o);
    k.box(s*1.42,.08,0,.5,.16,.8,0x23282e,o);
  }
  k.box(0,1.72,0,2.7,1.5,.16,0x1c2127,o);
  k.box(0,2.62,0,3.1,.12,.62,tone,o);
  k.box(0,.88,0,2.7,.1,.3,tone,o);
  k.box(0,2.52,0,2.5,.05,.4,0xfff0d0,{glow:1.1});
  return k.build({compact:true,cast:false});
}
// A truthful static identifier on both faces, visible while atlas cells are
// reserved for closer screens. The actual live page is fractionally forward
// and covers the identifier when active; no fabricated prices or data bars.
function haldenBoardStandby(group){
  const text=signMesh({signs:[['HALDEN PUBLIC BOARD','#ffd27a']]},[1,-1].map(s=>({cell:0,w:2.5,h:.62,x:0,y:1.72,z:s*.086,yaw:s>0?0:Math.PI})));
  text.name='Halden public board standby';group.add(text);
  return ()=>{text.removeFromParent();text.geometry.dispose();text.material.map.dispose();text.material.dispose();};
}
export function boardSpot(pl, handles = G.handles || []) {
  const s = pl.spots?.spawn; if (!s || pl.floor && !pl.pads?.length) return null; const base = groundAt(s.x, s.y + 1.2, s.z); if (!Number.isFinite(base) || Math.abs(base - s.y) > 1.5) return null;
  for (let r = 7; r <= 20; r += 1.5) for (let k = 0, n = Math.ceil(r * 1.6); k < n; k++) {
    const a = k / n * Math.PI * 2 + r * .7, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r, y = groundAt(x, base + 1.2, z, .9); if (!(Math.abs(y - base) < .7)) continue;
    if ([[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]].some(([u, v]) => !(Math.abs(groundAt(x + u, y + 1, z + v) - y) < .25))) continue;
    if (solid(x, y + 1.4, z, 2.1, 1.3).length || (pl.pads || []).some(p => Math.hypot(p.x - x, p.z - z) < 14) || (pl.npcs || []).some(p => Math.hypot(p.x - x, p.z - z) < 4)) continue;
    if (handles.some(h => h.pos && h.zone === pl.zone && Math.hypot(h.pos.x - x, h.pos.z - z) < 4.6 && Math.abs(h.pos.y - y) < 4) || (pl.nodes || []).some(q => Math.hypot(q[0] - x, q[2] - z) < 2.4 && Math.abs(q[1] - y) < 3)) continue;
    return { x, y, z, yaw: Math.atan2(s.x - x, s.z - z) };
  }
  return null;
}
const spots = new Map(); let up = null, probe = 0;
function drop() { if (!up) return; for (const d of up.glass) d.remove(); up.handle.remove(); up.clear(); up.dropStandby?.(); up.group.removeFromParent(); up.group.traverse(m => m.geometry?.dispose()); up = null; }
function raise(pl, at) {
  const group = stand(), face = s => V3(at.x + Math.sin(at.yaw) * .1 * s, at.y + 1.72, at.z + Math.cos(at.yaw) * .1 * s); group.position.set(at.x, at.y, at.z); group.rotation.y = at.yaw; group.name = 'public board'; zoneRoot(pl.zone).add(group);
  const dropStandby = pl.id === 'halden' ? haldenBoardStandby(group) : null;
  const glass = [1, -1].map(s => addDisplay({ id: `board:${pl.zone}:${pl.id}:${s}`, zone: pl.zone, pos: face(s), yaw: at.yaw + (s < 0 ? Math.PI : 0), w: W, h: H, pages: () => { const p = boardPages(pl); return s > 0 ? p : [...p.slice(1), p[0]]; } }));
  const c = Math.abs(Math.cos(at.yaw)), q = Math.abs(Math.sin(at.yaw)), hx = 1.5 * c + .2 * q, hz = 1.5 * q + .2 * c, box = { x0: at.x - hx, x1: at.x + hx, y0: at.y, y1: at.y + 2.6, z0: at.z - hz, z1: at.z + hz, noland: true };
  const clear = addProvider(pl.zone, (x, z, r, out) => { if (Math.abs(x - at.x) < r + 2 && Math.abs(z - at.z) < r + 2) out.push(box); });
  const handle = G.api.interact({ zone: pl.zone, pos: V3(at.x, at.y + 1, at.z), r: 2.9, footOnly: true, kind: 'board', label: 'Read the public board', f: () => open?.() });
  up = { pl, group, glass, clear, handle, dropStandby };
}
export function updateWorldScreens(dt, eye, { onFoot, quiet, aboard = null }) {
  const active = !quiet; updateLiveDisplays(dt, aboard ? aboard.eye : eye, aboard ? {active, zone:aboard.zone, parent:aboard.parent} : {active});
  if (aboard) { drop(); return; }
  if ((probe -= dt) > 0) return; probe = .6;
  if (!onFoot || !active) { if (up && (!active || up.pl.zone !== G.zone)) drop(); return; }
  const near = G.places.filter(p => p.zone === G.zone && p.pads?.length && p.spots?.spawn && p.id !== 'zenith' && !p.cap?.ownedHull).map(p => [p, Math.hypot(p.spots.spawn.x - eye.x, p.spots.spawn.z - eye.z) + Math.abs(p.spots.spawn.y - eye.y)]).sort((a, b) => a[1] - b[1])[0];
  if (!near || near[1] > NEAR * (up?.pl === near[0] ? 1.2 : 1)) return drop(); if (up?.pl === near[0]) return;
  drop(); const key = near[0].zone + ':' + near[0].id; if (!spots.get(key)) spots.set(key, boardSpot(near[0])); const at = spots.get(key); if (at) raise(near[0], at);
}
export const publicBoard = () => up && { place: up.pl.id, pos: up.group.position.clone() };
// o: { missions(): the journal's own read model, ship(): the parked ship or null, open(): shows the missions list }
export function initWorldScreens(o) { model = o.missions; ship = o.ship; open = o.open; fixed(); }
export function clearWorldScreens() { drop(); clearLiveDisplays(); }
