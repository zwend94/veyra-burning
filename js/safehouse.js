// Safehouses: rooms to buy behind a door in several districts. One stash shared by all of them, a wardrobe, a trophy wall,
// a bed, and a way from one owned door to another. State is G.flags.homes = { own, bag, gear, coat }, so saves keep it.
import { THREE, G, V3, Kit, mats } from './core.js';
import { roots, raycast, groundAt, solid } from './world.js';
import { env, streamCity } from './city.js';
import { P, placePlayer, dressHero } from './player.js';
import { reachable } from './finds.js';
import { postList, TOWNS, isFree } from './liberation.js';
import { ACHIEVEMENTS, achieved, bump, note } from './journal.js';
import * as R from './rpg.js';
import * as B from './inventory.js';
import { OUTFITS } from './catalog.js';
import { $, button, openSheet } from './sheet.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const STASH = 160, TABS = { room: 'Room', stash: 'Stash', wardrobe: 'Wardrobe', trophies: 'Trophies', travel: 'Travel' };
export const HOUSES = [
  { id: 'sump', name: 'Boiler Loft', price: 900, blurb: 'Warm all year. It has no choice; the boiler is under the bed.' },
  { id: 'halden', name: 'Room over the Bakery', price: 1400, blurb: 'Flour in the curtains and a landlady who sees nothing before noon.' },
  { id: 'anchorage', name: 'Bonded Locker 9', price: 1900, blurb: 'Officially it holds rope. The rope is a very good sport about it.' },
  { id: 'canopy', name: 'Potting Shed', price: 2600, blurb: 'Two rooms, one roof, and a vine that has started paying rent.' },
  { id: 'glass', name: 'Mirror Garret', price: 3800, blurb: 'Every wall is a window. Every window is somebody else\'s sign.' },
 ];
const ORBITAL_HOMES=[{ id:'zenith',zone:'space',name:'Zenith Crown Suite',price:6200,blurb:'A quiet private residence overlooking Veyra, with the shared wardrobe and secure stash.' }];
const ALL_HOMES=[...HOUSES,...ORBITAL_HOMES];
// A registered destination can author its own room and interaction handle.
// The shared ownership/stash/wardrobe UI is the same as existing residences;
// non-city rooms do not offer back-door transport.
export function registerResidence(def) {
  if (!def || !/^[a-z][a-z0-9_-]{0,63}$/.test(def.id) || typeof def.zone !== 'string' || !def.zone ||
      typeof def.name !== 'string' || !def.name || typeof def.blurb !== 'string' ||
      !Number.isSafeInteger(def.price) || def.price <= 0 || ALL_HOMES.some(h=>h.id===def.id)) return false;
  ALL_HOMES.push(Object.freeze({...def}));return true;
}
export function visitRegisteredResidence(id,pl,front) {
  const h=ALL_HOMES.find(h=>h.id===id&&h.zone===pl?.zone);
  if(!h||G.zone!==pl.zone||G.mode!=='foot'||!G.player?.alive||!front||G.player.pos.distanceTo(front)>4.2)return false;
  visit({...h,pl,front,ox:0,oz:1,sale:{visible:true}});return true;
}

// need: what unlocks a coat, as [test, words]; outfits with buy set are sold in boutiques and owned in G.flags.looks
const NEED = { joined: [() => G.joined, 'Join the Kindling'], hush: [() => !!G.flags.hush, 'Find what the noise hides'], freed: [() => TOWNS.some(isFree), 'Free a district'], won: [() => !!G.flags.won, 'Bring down the Meridian'] };
const COATS = OUTFITS.map(c => ({ ...c, need: c.buy ? [() => !!G.flags.looks?.[c.id], 'Sold in boutiques'] : NEED[c.need] }));

// ---------------------------------------------------------------- state
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
// Everything read from a save is checked once per loaded flags object
let checked = null;
export function homes() {
  const h = plain(G.flags.homes) ? G.flags.homes : (G.flags.homes = {}); if (checked === h) return h;
  h.own = (Array.isArray(h.own) ? h.own : []).filter((id, i, a) => ALL_HOMES.some(q => q.id === id) && a.indexOf(id) === i);
  h.gear = (Array.isArray(h.gear) ? h.gear : []).map(R.cleanGear).filter(Boolean).slice(0, STASH); for (const g of h.gear) g.uid = R.rpgState().uid++; // saves keep no uid for stored gear
  const bag = []; for (const e of Array.isArray(h.bag) ? h.bag : []) { const d = plain(e) && B.def(e.id); if (d && stackable(d) && Number.isFinite(e.n) && e.n >= 1) put(bag, d.id, Math.min(9999, Math.floor(e.n))); }
  h.bag = bag; if (!COATS.some(c => c.id === h.coat)) h.coat = 'rust';
  return (checked = h);
}
const stackable = d => B.PACKED.includes(d.kind) && d.kind !== 'quest';
// The stash does not count stacks: one line per item, however many
const put = (bag, id, n) => { const e = bag.find(q => q.id === id); if (e) e.n += n; else bag.push({ id, n }); };
export const owned = id => homes().own.includes(id);
export const stashUsed = () => homes().gear.length + homes().bag.length;
export function storeGear(uid) {
  if (stashUsed() >= STASH || Object.values(R.rpgState().equipped).includes(uid)) return false;
  const it = R.remove(uid); if (!it) return false; homes().gear.push(it); return true;
}
export function takeGear(i) { const h = homes(), it = h.gear[i]; if (!it || !R.give(it)) return false; h.gear.splice(i, 1); return true; }
export function storeItem(id, n) {
  const d = B.def(id), h = homes(); if (!d || !stackable(d) || (!h.bag.some(e => e.id === id) && stashUsed() >= STASH)) return 0;
  const k = R.takeItem(id, n); if (k) put(h.bag, id, k); return k;
}
export function takeStored(id, n) {
  const h = homes(), e = h.bag.find(q => q.id === id); if (!e) return 0;
  const k = R.addItem(id, Math.min(n, e.n)); e.n -= k; if (e.n <= 0) h.bag.splice(h.bag.indexOf(e), 1); return k;
}
const open_ = c => !c.need || c.need[0]();
export const applyCoat = () => { const c = COATS.find(q => q.id === homes().coat); dressHero(open_(c) ? c.look : {}); };

// ---------------------------------------------------------------- doors
const doors = [], a = V3(), d = V3(); let built = false;
// A door goes flat against a wall a walker can see: level ground before it, wall all the way up, clear of posts, pads and people
function wallNear(pl) {
  const s = pl.spots.spawn, posts = postList().filter(p => p.town === pl.id), keep = [...Object.values(pl.spots), ...(pl.npcs || [])];
  const nodes = [...reachable(pl)].filter(n => Math.abs(n[1] - s.y) < 6).sort((p, q) => Math.hypot(p[0] - s.x, p[2] - s.z) - Math.hypot(q[0] - s.x, q[2] - s.z));
  for (const room of [7, 4]) for (const n of nodes) for (const [ox, oz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const y = n[1], D = raycast(a.set(n[0], y + 1.2, n[2]), d.set(ox, 0, oz), 14); if (D > 13 || D < 2) continue;
    const x = n[0] + ox * D, z = n[2] + oz * D, px = oz ? 1 : 0, pz = ox ? 1 : 0;
    let ok = true;
    for (const h of [.3, 1.4, 2.9]) for (const k of [-1.1, 0, 1.1]) if (ok && Math.abs(raycast(a.set(n[0] + px * k, y + h, n[2] + pz * k), d, 14) - D) > .06) ok = false;
    const fx = x - ox * 1.2, fz = z - oz * 1.2;
    if (!ok || Math.abs(groundAt(fx, y + .5, fz) - y) > .1 || solid(fx, y + 1, fz, .5, .8).length) continue;
    if (keep.some(q => Math.hypot(q.x - fx, q.z - fz) < room) || posts.some(p => Math.hypot(p.x - fx, p.z - fz) < room + 3) || pl.pads.some(p => Math.hypot(p.x - fx, p.z - fz) < 16)) continue;
    return { x, y, z, ox: -ox, oz: -oz, front: V3(fx, y, fz) };
  }
  return null;
}
function model(w) {
  const k = new Kit(), s = new Kit(), o = { flat: true };
  k.box(0, 1.35, .06, 1.9, 2.7, .12, 0x3a2c26, o); k.box(0, 1.25, .13, 1.4, 2.4, .08, 0x8a3a30, o);
  for (const x of [-.36, .36]) for (const y of [.75, 1.75]) k.box(x, y, .18, .5, .8, .04, 0x74302a, o);
  k.box(.55, 1.2, .21, .08, .22, .08, 0xd9a441, o); k.box(0, .06, .35, 1.9, .12, .7, 0x5a4a40, o); k.box(0, 2.85, .3, 2.1, .1, .6, 0x3a2c26, o);
  k.box(0, 2.72, .3, .5, .12, .3, 0xffc070, { glow: 2.2 });
  s.box(1.35, 1.6, .1, .7, .5, .06, 0x24262e, o); s.box(1.35, 1.6, .14, .58, .38, .02, 0x6ff0e0, { glow: 1.6 });
  const g = k.build(), sale = s.build(); g.add(sale); g.position.set(w.x, w.y, w.z); g.rotation.y = Math.atan2(w.ox, w.oz); return { g, sale };
}
export function initSafehouses() {
  if (built) return; built = true;
  for (const h of HOUSES.filter(h=>!h.zone||h.zone==='city')) {
    const pl = G.places.find(p => p.id === h.id), w = pl && wallNear(pl); if (!w) continue;
    const m = model(w), q = { ...h, pl, ...w, ...m }; roots.city.add(m.g); pl.group?.userData.far?.push(m.g); doors.push(q);
    G.handles.push({ get zone() { return G.mode === 'foot' ? 'city' : ''; }, pos: w.front, r: 2.4, get label() { return owned(h.id) ? `Go into the ${h.name}` : `${h.name}, for sale`; }, f: () => visit(q), remove() { } });
  }
}
// A physically authored orbital residence uses the same ownership, stash,
 // wardrobe and trophy systems. Cross-zone back-door teleport is deliberately
 // unavailable; leave through the actual cabin or hangar.
export function registerOrbitalResidence(pl,front){
  const h=ORBITAL_HOMES.find(h=>h.id===pl.id&&h.zone===pl.zone);if(!h||doors.some(q=>q.id===h.id))return false;
  const q={...h,pl,front,ox:0,oz:1,sale:{visible:true}};doors.push(q);
  G.api.interact({zone:pl.zone,pos:front,footOnly:true,r:3,label:'Zenith Crown Suite • ownership and amenities',f:()=>visit(q)});
  return true;
}
export function buyResidence(id){
  const q=ALL_HOMES.find(h=>h.id===id);
  if(!q||owned(id)||G.heat>=1||G.credits<q.price)return false;
  G.credits-=q.price;homes().own.push(id);return true;
}
export const doorList = () => doors.map(q => ({ id: q.id, price: q.price, front: q.front.toArray(), out: [q.ox, q.oz], owned: owned(q.id) }));
// One line for the map's description of a district
export const homeStatus = id => { const q = doors.find(k => k.id === id); return !q ? '' : owned(id) ? `Your ${q.name} is here.` : `A room is for sale here: ${q.name}, ${q.price} cr.`; };
export function homeMarkers() {
  if (G.mode !== 'foot' || G.zone !== 'city') return [];
  return doors.filter(q => q.pl.zone===G.zone&&owned(q.id) && q.front.distanceTo(P.pos) < 170 && q.front.distanceTo(P.pos) > 6).map(q => ({ pos: q.front, label: q.name, kind: 'way' }));
}
let looked = 0;
export function updateSafehouses(dt) { if ((looked -= dt) > 0) return; looked = 1; for (const q of doors) q.sale.visible = !owned(q.id); }

function visit(q) {
  if (G.heat >= 1) { audio.sfx('deny'); return ui.toast('Not with a patrol on your heels. Lose them first.', 'bad'); }
  if (owned(q.id)) return openHouse(q);
  ui.choose({ name: q.name, sub: `${q.price} cr. You have ${G.credits}`, text: `${q.blurb} One stash is shared between all your rooms, and there is a bed.`, opts: [
    { t: `Buy it (${q.price} cr)`, off: G.credits < q.price, f: () => {
      if (!buyResidence(q.id)) return; q.sale.visible = false; audio.sfx('buy'); bump('homes'); note(`Bought the ${q.name}`);
      ui.toast(`The ${q.name} is yours`, 'good'); G.api.save(); setTimeout(() => openHouse(q), 40);
    } }, { t: 'Leave' }] });
}

// ---------------------------------------------------------------- the room
// Ride to a doorway: q = { front, ox, oz, pl }. The Silt's lift uses this too
export function goto(q) {
  ui.fade(true, .4).then(faded => { if (!faded) return; placePlayer(q.front.x, q.front.y, q.front.z, Math.atan2(q.ox, q.oz)); streamCity(P.pos, true); G.api.arrive(q.pl); ui.fade(false, .6); });
}
export function openHouse(q, tab = 'room') {
  if (G.mode !== 'foot') return;
  const sh = openSheet({ title: q.name, tabs: q.pl.zone==='city'?TABS:{room:TABS.room,stash:TABS.stash,wardrobe:TABS.wardrobe,trophies:TABS.trophies}, tab, show: () => { side.scrollTop = body.scrollTop = 0; draw(); }, onClose: () => { applyCoat(); G.api.refresh(); G.api.save(); } }); if (!sh) return;
  const main = $('div', 'main', sh.box), side = $('div', 'side', main), body = $('div', 'body', main), h = homes();
  const card = (p, title, right, text) => { const c = $('div', 'card', p), b = $('b', '', c); $('span', '', b, title); $('span', '', b, right || ''); if (text) $('small', '', c, text); return c; };
  const acted = ok => { audio.sfx(ok ? 'pickup' : 'deny'); draw(); };
  const fx = it => Object.entries(it.fx).map(([k, v]) => G.api.effect(k, v)).join(', ');
  const pages = {
    room() {
      $('h3', '', side, 'The room'); $('p', 'note', side, q.blurb);
      $('p', 'note', side, `Health ${Math.ceil(P.hp)} of ${P.maxHp}. Stash ${stashUsed()} of ${STASH}.`);
      $('h3', '', body, 'Bed');
      const sleep = (t, words) => { sh.close(); ui.fade(true, .6).then(faded => { if (!faded) return; env.t = t; P.hp = P.maxHp; P.focus = P.focusMax; P.charges = P.chargeMax ?? 3; G.api.save(); ui.fade(false, 1.2); ui.toast(words, 'good'); }); };
      const acts = $('div', 'sw', body);
      button(acts, 'Sleep until morning', 'btn', 'morning', () => sleep(.8, 'Morning. The city did not wait for you, but it saved you some noise.'));
      button(acts, 'Sleep until evening', 'btn', 'evening', () => sleep(.27, 'Evening. All the signs are awake.'));
      $('p', 'note', body, 'Sleeping restores health, focus and pulse charges, and saves the game.');
    },
    stash() {
      const s = R.rpgState(), on = Object.values(s.equipped);
      $('h3', '', side, `Pack ${R.packUsed()} of ${R.CAP}`);
      button($('div', 'sw', side), 'Store everything not worn', 'btn small', 'all', () => { let n = 0; for (const it of [...s.inventory]) if (!on.includes(it.uid)) n += storeGear(it.uid); for (const e of [...s.bag]) n += storeItem(e.id, e.n) > 0; acted(n); });
      for (const it of s.inventory) { const c = card(side, it.name, R.RARITY[it.rarity], fx(it)), worn = on.includes(it.uid); button(c, worn ? 'Worn' : 'Store', 'btn small', 'g' + it.uid, () => acted(storeGear(it.uid))).disabled = worn; }
      for (const id of new Set(s.bag.map(e => e.id))) { const D = B.def(id), n = R.itemCount(id), c = card(side, D.name, `${n}`, D.kind === 'quest' ? 'Better kept on you' : D.desc); if (stackable(D)) { const w = $('div', 'sw', c); button(w, 'Store', 'btn small', 'i' + id, () => acted(storeItem(id, 1))); if (n > 1) button(w, 'Store all', 'btn small', 'I' + id, () => acted(storeItem(id, n))); } }
      $('h3', '', body, `Stash ${stashUsed()} of ${STASH}`); if (!stashUsed()) $('p', 'note', body, 'Empty shelves. They look hopeful.');
      h.gear.forEach((it, i) => button(card(body, it.name, R.RARITY[it.rarity], fx(it)), 'Take', 'btn small', 'G' + i, () => acted(takeGear(i))));
      for (const e of h.bag) { const w = $('div', 'sw', card(body, B.def(e.id).name, `${e.n}`, B.def(e.id).desc)); button(w, 'Take', 'btn small', 't' + e.id, () => acted(takeStored(e.id, 1))); if (e.n > 1) button(w, 'Take all', 'btn small', 'T' + e.id, () => acted(takeStored(e.id, e.n))); }
    },
    wardrobe() {
      $('h3', '', side, 'Wardrobe'); $('p', 'note', side, 'Colours only. What a coat does for you still comes from the coat piece you wear.');
      const list = $('div', 'list', body);
      for (const c of COATS) {
        const ok = open_(c), on = h.coat === c.id, box = card(list, c.name, on ? 'Wearing' : '', ok ? '' : `To earn: ${c.need[1].toLowerCase()}`), sw = $('div', 'sw', box); if (on) box.classList.add('on');
        const lk = { coat: 0xa63f27, coat2: 0x3b3a40, scarf: 0xd8c9a6, trousers: 0x3a3d47, ...c.look };
        for (const k of ['coat', 'coat2', 'scarf', 'trousers']) { const i = $('i', '', sw); i.style.cssText = `display:block;width:26px;height:26px;background:#${lk[k].toString(16).padStart(6, '0')}`; }
        button(box, on ? 'Wearing' : 'Wear', 'btn small', 'c-' + c.id, () => { h.coat = c.id; applyCoat(); audio.sfx('buy'); draw(); }).disabled = on || !ok;
      }
    },
    trophies() {
      const got = ACHIEVEMENTS.filter(t => achieved(t.id)), free = TOWNS.filter(isFree);
      $('h3', '', side, 'The wall'); $('p', 'note', side, `${got.length} of ${ACHIEVEMENTS.length} achievements, ${free.length} of ${TOWNS.length} district flags.`);
      if (G.flags.won) card(side, 'Meridian hull plate', 'Hung', 'Still warm, if you ask it nicely.');
      for (const t of free) card(side, `${(G.api.place(t)?.name||G.places.find(p=>p.id===t&&p.zone==='city')?.name||t)} flag`, 'Free', 'Violet on the back, amber on the front.');
      const list = $('div', 'list', body); for (const t of [...got, ...ACHIEVEMENTS.filter(k => !got.includes(k))]) { const has = got.includes(t), c = card(list, has ? t.name : 'Empty hook', has ? 'Hung' : '', t.desc); if (has) c.classList.add('on'); }
    },
    travel() {
      $('h3', '', side, 'Back doors'); $('p', 'note', side, 'Every landlady knows a driver who asks nothing. Between your own rooms the ride is free. Your ship stays where it is: call it when you arrive.');
      const list = $('div', 'list', body);
      for (const k of doors.filter(k=>k.pl.zone===q.pl.zone)) { const own = owned(k.id), c = card(list, k.name, own ? '' : `${k.price} cr`, own ? k.pl.name : `For sale in ${k.pl.name}`), b = button(c, k === q ? 'You are here' : own ? 'Go there' : 'Not yours yet', 'btn small', 'go-' + k.id, () => { sh.close(); goto(k); }); b.disabled = k === q || !own; }
    },
  };
  const draw = () => { const t = [side.scrollTop, body.scrollTop]; side.textContent = ''; sh.sub.textContent = `${q.pl.name}. ${G.credits} cr`; sh.redraw(body, () => pages[sh.tab]()); side.scrollTop = t[0]; body.scrollTop = t[1]; };
  sh.start();
}
