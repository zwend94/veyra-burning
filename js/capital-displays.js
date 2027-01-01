// The screens aboard your own capital ship. Each console prop already has dark glass in it, and the captain's desk carries two
// wings: this hangs live pages on that glass, from the same helm readout and fleet report the captain's panels use. The pages
// are plain data (display-pages.js format); live-displays.js draws them, in the ship's own frame so they sail with her.
import { G, V3 } from './core.js';
import { addDisplay, clearDisplayParent } from './live-displays.js';
import { captainHelmLayout } from './capital-viewport.js';
import { capitalSupply, tierLabel, COMMAND_TIERS, FLEET_ORDERS, FLEET_FORMATIONS } from './capital-command.js';
import { hostile } from './combat.js';

const TINT = { helm: '#8cc4ff', shields: '#7fd6e0', systems: '#8fe0a8', guns: '#ffb45e', wings: '#ffd27a', contacts: '#c9b6ff' }, YOU = { faction: 'player', kind: 'ship' }, RANK = Object.values(COMMAND_TIERS).map(t => t.label);
const pct = v => Math.round(Math.max(0, Math.min(1, v)) * 100) + '%', km = m => m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1) + ' km', tone = v => v < .34 ? 'bad' : v < .7 ? 'accent' : 'good';
const page = (kind, o) => ({ kind, tint: TINT[kind], ...o }), named = (list, id) => { const v = list?.[id]; return typeof v === 'string' ? v : v?.label || v?.name || v?.[0] || id || ''; };

// r: capital-helm.js readout(), or null when nobody has ever taken the wheel
export function helmPage(r, name = '') {
  if (!r) return page('helm', { title: name || 'Helm', sub: 'Holding station', rows: [['Engines', 'idle', 'dim'], ['Course', 'none set', 'dim']] });
  const turn = r.course ? Math.round(Math.abs(r.course.bearing) * 180 / Math.PI) : 0;
  return page('helm', { title: name || 'Helm', sub: r.blocked ? 'Keeping clear of ' + r.blocked : r.speed < 1 ? 'Holding station' : 'Under way', rows: [
    ['Speed', `${r.astern ? 'astern ' : ''}${Math.round(r.speed)} m/s`], ['Throttle', Math.round(r.throttle * 100) + '%', '', Math.abs(r.throttle)], ['Heading', String(r.heading).padStart(3, '0') + '°' + (Math.abs(r.altitude) >= 1 ? `, ${r.altitude > 0 ? 'up' : 'down'} ${Math.abs(Math.round(r.altitude))} m` : '')],
    ['Course', r.course ? r.course.name : 'none set', r.course ? 'accent' : 'dim'], ...(r.course ? [['To go', `${km(r.course.distance)}, ${turn > 3 ? `${turn}° ${r.course.bearing > 0 ? 'starboard' : 'port'}` : 'dead ahead'}`]] : [])] });
}
// flag: the flagship as capital-battle.js keeps it
export function shieldPage(flag) {
  if (!flag) return null; const side = ['Bow shield', 'Stern shield', 'Port shield', 'Starboard shield'];
  return page('shields', { title: 'Hull and shields', sub: flag.emitters ? 'Emitters working' : 'Emitters out', rows: [['Hull', pct(flag.hullShare ?? 1), tone(flag.hullShare ?? 1), flag.hullShare ?? 1], ...flag.faces.map((f, i) => [side[i], pct(f / flag.faceMax), f / flag.faceMax < .34 ? 'bad' : '', f / flag.faceMax])] });
}
export function systemsPage(flag, supply) {
  if (!flag) return null; const row = (n, v) => [n, v >= 1 ? 'ready' : v > 0 ? pct(v) : 'out', tone(v), v];
  return page('systems', { title: 'Ship systems', sub: flag.disabled ? 'Cannot manoeuvre' : supply ? `Supplies ${Math.round(supply.now)} of ${supply.room}` : '', rows: [row('Drives', flag.power), row('Guns', flag.guns), row('Sensors', flag.eyes), row('Shield emitters', flag.emitters), row('Hangar', flag.hangar)] });
}
// r: fleet-command.js report()
export function gunneryPage(r) {
  if (!r?.flag) return null; const gun = (n, s) => !s?.fitted ? [n, 'not fitted', 'dim'] : !s.bearing ? [n, 'turn to bear', 'accent', s.ready] : !s.range ? [n, 'out of range', 'dim', s.ready] : s.ready >= 1 ? [n, 'ready', 'good', 1] : [n, pct(s.ready), '', s.ready], t = r.craftMark?.alive ? r.craftMark : r.mark?.alive ? r.mark : null;
  return page('guns', { title: 'Gunnery', sub: r.hot ? 'Hostiles in range' : 'No enemy in range', rows: [gun('Primary', r.primary), gun('Broadside', r.side), [r.ordnance?.name || 'Secondary', r.secondary || 'ready', r.secondary ? 'dim' : 'good'], t ? [t.name, `${km((t.at || t.pos).distanceTo(r.flag.at))}, hull ${pct(t.at ? t.hullShare ?? 1 : t.hull / t.hullMax)}`, 'bad'] : ['Target', 'none marked', 'dim'], ...(t ? [['Lock', r.locked >= 1 ? 'locked' : pct(r.locked || 0), r.locked >= 1 ? 'good' : '', r.locked || 0]] : [])] });
}
export function squadronPage(r) {
  if (!r?.flag) return null; const home = r.wings.all - r.wings.up;
  return page('wings', { title: 'Squadron', sub: r.party ? 'Boarding party away' : r.objective?.title || 'No action under way', rows: [['Fighters out', `${r.wings.up} of ${r.wings.all}`, r.wings.up ? 'accent' : '', r.wings.all ? r.wings.up / r.wings.all : 0], ['In the hangar', String(home), r.flag.hangar ? '' : 'bad'], ['Escorts', `${Math.max(0, r.own.length - 1)}${r.queue ? `, ${r.queue} in reserve` : ''}`], ['Formation', named(FLEET_FORMATIONS, r.form)], ['Orders', named(FLEET_ORDERS, r.order)]] });
}
export function contactsPage(flag, vessels, mark) {
  if (!flag) return null; const list = vessels.filter(v => v !== flag && v.alive).map(v => ({ v, d: v.at.distanceTo(flag.at) })).sort((a, b) => a.d - b.d), foes = list.filter(q => q.v.angry || hostile(q.v, YOU)).length;
  return page('contacts', { title: 'Contacts', sub: list.length ? `${list.length} ships, ${foes} hostile` : 'Nothing under way nearby', rows: list.length ? list.slice(0, 5).map(({ v, d }) => [v.name, `${RANK[v.rank - 1] || tierLabel('corvette')}, ${km(d)}`, v === mark ? 'accent' : v.angry || hostile(v, YOU) ? 'bad' : v.faction === 'player' ? 'good' : '']) : [['Space is clear', '', 'dim']] });
}

// ---------------------------------------------------------------- where they hang
// The glass in the three console models, measured from the files: middle, size and lean, in the model's own metres.
const LEAN = .185, GLASS = { 'station-twin': [[-.33, .62, .33], [.33, .62, .33]], 'command-console': [[0, .6, .33]], 'station-helm': [[0, 1.47, .31, true]] };
// What each room's crew would have up, first choice first.
const WATCH = { bridge: ['contacts', 'guns', 'shields', 'helm', 'systems', 'wings'], quarterdeck: ['contacts', 'guns', 'shields', 'helm', 'systems', 'wings'], operations: ['contacts', 'wings', 'guns', 'helm'], engineering: ['systems', 'shields', 'helm'], reactor: ['systems', 'shields', 'helm'], workshop: ['systems', 'shields', 'helm'], armory: ['guns', 'wings', 'shields'], hangar: ['wings', 'systems', 'contacts'], shuttlebay: ['wings', 'systems', 'contacts'] }, ANY = ['helm', 'systems', 'wings', 'shields'];
export const DECK = 'own deck';
// Resolve the actual camera through the mounted hull matrix, not a position-only offset or alternate camera pose.
const deckEye=V3();
export function capitalDisplayFrame(berth, camera, { aboard = false, free = false, helming = false, view = null } = {}) {
  if (!berth?.cap?.group || !camera || !aboard || free || (helming && view !== 'bridge')) return null;
  const parent=berth.cap.group;
  parent.updateWorldMatrix(true,false);
  camera.getWorldPosition(deckEye);
  return {zone:DECK,parent,eye:parent.worldToLocal(deckEye)};
}
const turned = (row, u, y, v) => { const c = Math.cos(row.yaw), s = Math.sin(row.yaw); return V3(row.x + u * c + v * s, row.y + y, row.z - u * s + v * c); };
export function capitalScreens(berth, rows, rooms) {
  const out = [], at = z => rooms.find(r => z >= r.z0 && z < r.z1)?.kind || 'quarterdeck'; let n = 0;
  for (const row of rows) for (const [u, w, h, wide] of GLASS[row.id] || []) { const watch = WATCH[at(row.z)] || ANY, i = n++ % watch.length; out.push({ pos: turned(row, u, 1.192, -.132), yaw: row.yaw, tilt: LEAN, w, h, wide: !!wide, reach: wide ? 14 : 11, show: wide ? ['helm'] : [...watch.slice(i), ...watch.slice(0, i)] }); }
  const helm = captainHelmLayout(berth);
  // Either side of the captain: the ship herself to port, the fight and the squadron to starboard, clear of the view ahead.
  if (helm) for (const s of [-1, 1]) out.push({ captain: true, pos: V3(helm.x + s * 1.13, helm.floor + 1.63, helm.consoleZ + .2), yaw: -s * .34, tilt: .06, w: .68, h: .38, wide: false, reach: 16, show: s < 0 ? ['shields', 'systems'] : ['guns', 'wings', 'contacts'] });
  return out;
}
// o: { readout(), report(), vessels(), name }
export function mountCapitalScreens(berth, interior, o) {
  const make = { helm: () => helmPage(o.readout(), o.name), shields: () => shieldPage(o.report()?.flag), systems: () => systemsPage(o.report()?.flag, capitalSupply(G)), guns: () => gunneryPage(o.report()), wings: () => squadronPage(o.report()), contacts: () => { const r = o.report(); return contactsPage(r?.flag, o.vessels(), r?.mark); } };
  const made = capitalScreens(berth, interior.rows, interior.plan.rooms).map((d, i) => addDisplay({ ...d, id: `deck:${berth.id}:${i}`, zone: DECK, parent: berth.cap.group, pages: () => d.show.map(k => make[k]()) }));
  return { count: made.length, dispose() { for (const d of made) d.remove(); made.length = 0; clearDisplayParent(berth.cap.group); } };
}
