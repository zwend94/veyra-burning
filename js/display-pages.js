// What the screens in the world say. Every page is made here from the running game: the parked ship, the market's own
// prices, the missions on offer, the shelf a merchant would sell from. Nothing is stored and nothing is invented; a page
// with no data says so. Pages are plain data, so they can be checked without a renderer.
//   { title, sub?, tint, rows: [[left, right, tone?, bar?]], foot? }   tone: good | bad | dim | accent, bar: 0 to 1
import { G } from './core.js';
import * as E from './economy.js';
import { merchant, merchants } from './merchants.js';
import { listing, freed, merchantRefusal, marketQuotes } from './commerce.js';
import * as R from './rpg.js';
import { previewContracts } from './contracts.js';
import { VEH } from './ships.js';
import { MODS, STOCK } from './fleet.js';
import { dockDecision } from './orbit-facilities.js';

const cr = n => Math.round(n).toLocaleString('en-US') + ' cr', pct = v => Math.round(v * 100) + '%', km = m => m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(m < 9950 ? 1 : 0) + ' km';
const TINT = { hangar: '#ffb45e', market: '#8fe0a8', jobs: '#ffd27a', shop: '#7fd6e0', notices: '#c9b6ff', traffic: '#8cc4ff', ways: '#8cc4ff' };
const wordsOf = z => ({ city: 'veyra', space: 'veyra' }[z] || String(z).replace('-orbit', ''));
const page = (kind, o) => ({ kind, tint: TINT[kind], ...o });

// The market that serves a place: its own, or the nearest one on the same ground.
export function marketFor(place) {
  const own = E.marketAt(place.id, place.zone); if (own) return own;
  let best = null, d = 1e9; for (const k of E.worldMarkets(wordsOf(place.zone))) { const q = G.places.find(p => p.id === k.place && p.zone === place.zone); if (!q) continue; const n = Math.hypot(q.x - place.x, q.z - place.z); if (n < d) { d = n; best = k; } }
  return best;
}
export function marketPage(place, flags = G.flags) {
  const k = marketFor(place); if (!k) return null;
  const m = merchants().find(q => q.goods && q.who === k.who && !q.hidden);
  const quotes = m && marketQuotes(m.id, flags); if (!quotes) return null;
  const no = merchantRefusal(m.id); if (no) return page('market', { title: k.name, sub: 'Closed to you', rows: [[no, '', 'bad']] });
  const rows = quotes.map(({ id, buy, sell }) => { const base = E.GOODS[id].base; return { name: E.GOODS[id].name, buy, sell, lean: (sell ?? base) / base }; })
    .sort((a, b) => Math.abs(b.lean - 1) - Math.abs(a.lean - 1)).slice(0, 5)
    .map(g => [g.name, `${g.buy == null ? 'none to sell' : 'buy ' + g.buy}  /  sell ${g.sell}`, g.lean > 1.08 ? 'good' : g.lean < .8 ? 'bad' : '']);
  const talk = E.news(flags, k.place, place.zone);
  return page('market', { title: k.name, sub: 'Prices now, in credits', rows, foot: talk || (k.place === place.id ? 'Trade at the counter here' : `Trade at ${G.places.find(p => p.id === k.place)?.name || k.name}`) });
}
export function shopPage(id) {
  const m = merchant(id); if (!m || m.hidden || !G.rpg) return null; const no = merchantRefusal(id), list = no ? [] : listing(id).filter(e => e.left !== 0).slice(0, 5);
  return page('shop', { title: m.name, sub: no ? 'Closed to you' : 'On the shelf now', rows: no ? [[no, '', 'bad']] : list.length ? list.map(e => [e.name, cr(e.price), e.ok ? '' : 'dim']) : [['Sold out', 'restocking', 'dim']], foot: m.keeper ? `Ask for ${m.keeper}` : undefined });
}
export function hangarPage(ship) {
  const D = VEH[G.ship]; if (!D) return null; const fit = G.fleet?.[G.ship] || {}, custom = Object.entries(fit.mods || {}).filter(([slot, id]) => id && id !== STOCK[slot] && MODS[id]), held = Object.values(G.cargo || {}).reduce((n, v) => n + (v > 0 ? v : 0), 0), room = G.rpg ? R.holdSize() : R.HOLD;
  const hull = ship && ship.hullMax > 0 ? ship.hull / ship.hullMax : fit.wear ?? 1, rows = [['Hull', pct(hull), hull < .4 ? 'bad' : hull < .8 ? 'accent' : 'good', hull]];
  if (ship?.shieldMax > 0) rows.push(['Shield', pct(ship.shield / ship.shieldMax), '', ship.shield / ship.shieldMax]);
  if (ship && Number.isFinite(ship.missiles)) rows.push(['Missiles', String(Math.floor(ship.missiles)), ship.missiles < 1 ? 'bad' : '']);
  rows.push(['Hold', `${held} of ${room}`, held >= room ? 'bad' : '', room ? held / room : 0], ['Fitted', custom.length ? custom.slice(0, 2).map(([, id]) => MODS[id].name).join(', ') : 'Stock fittings', 'dim']);
  return page('hangar', { title: D.name || G.ship, sub: ship ? 'On the pad' : 'Stored ship condition', rows: rows.slice(0, 5), foot: 'Open the hangar here' });
}
export function jobsPage(model, place) {
  if (!model) return null; const near = m => m.pos && m.zone === place.zone ? Math.hypot(m.pos.x - place.x, m.pos.z - place.z) : 1e8;
  const offers = [...model.available].sort((a, b) => near(a) - near(b)), active = model.active.slice(0, 1).map(m => [m.title, m.turnIn ? 'ready to report' : m.steps > 1 ? `step ${m.step} of ${m.steps}` : 'under way', 'accent']);
  const rows = [...active, ...offers.slice(0, 5 - active.length).map(m => { const d = near(m); return [m.title, m.giverName ? m.giverName + (d < 1e7 ? ', ' + km(d) : '') : d < 1e7 ? km(d) : '', m.busy ? 'dim' : '']; })];
  return page('jobs', { title: 'Work on offer', sub: offers.length ? `${offers.length} open, nearest first` : 'Nothing new is posted', rows: rows.length ? rows : [['Come back later', '', 'dim']], foot: 'Read the full list here' });
}
export function noticesPage(place, flags = G.flags) {
  const rows = [], m = merchants().find(q => q.place === place.id && (q.zone ?? 'city') === place.zone);
  if (G.heat >= 1) rows.push(['Dominion alert', `level ${Math.floor(G.heat)}`, 'bad']);
  if (m && freed(m)) rows.push(['Posts held here', 'free, tolls lifted', 'good']);
  for (const e of E.active(flags).slice(0, 2)) rows.push([e.radio?.[1] || 'Market disturbance', `${Math.max(1, Math.ceil(e.left / 60))} min left`, 'accent']);
  // Reading a board must not start the day's count, so contracts nobody has opened yet show what they ask and no progress.
  const open = previewContracts(Date.now(), flags);
  for (const c of open) rows.push([c.title, c.claimed ? 'paid' : c.done ? 'claim it' : c.have === undefined ? cr(c.credits) : c.need >= 1000 ? pct(c.have / c.need) : `${c.have} of ${c.need}`, c.claimed ? 'dim' : c.done ? 'good' : '', c.have === undefined ? undefined : c.have / c.need]);
  return page('notices', { title: 'Public notices', sub: place.name, rows: rows.slice(0, 5) });
}
// A dock's own wall board: who is open to call at, how far, and what the nearest market pays.
export function trafficPage(place, chart = []) {
  const rows = chart.filter(c => c.id !== place.id).map(c => ({ name: c.name, d: Math.hypot(c.x - place.x, c.y - place.y, c.z - place.z), ok: c.open })).sort((a, b) => a.d - b.d).slice(0, 5).map(c => [c.name, km(c.d), c.ok ? '' : 'bad', undefined, c.ok ? 'open' : 'closed']);
  return page('traffic', { title: place.name, sub: 'Ports within reach', rows: rows.length ? rows : [['No other port in this orbit', '', 'dim']] });
}
// Where you can go from here over the ground: the landing places nearest this one, with the way to walk or fly.
const WINDS = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west'];
export function waysPage(place) {
  const rows = G.places.filter(p => p.zone === place.zone && p.id !== place.id && p.pads?.length && !p.cap?.ownedHull && !p.hidden).map(p => ({ p, d: Math.hypot(p.x - place.x, p.z - place.z) })).sort((a, b) => a.d - b.d).slice(0, 5)
    .map(({ p, d }) => [p.name, `${WINDS[Math.round(Math.atan2(p.x - place.x, place.z - p.z) / (Math.PI / 4) + 8) % 8]}, ${km(d)}`]);
  return rows.length ? page('ways', { title: 'Landing places', sub: 'From ' + place.name, rows }) : null;
}
export const orbitPorts = (zone = G.zone) => G.places.filter(p => p.zone === zone && p.cap && p.pads?.length && !p.cap.ownedHull).map(p => ({ id: p.id, name: p.name, x: p.x, y: p.y, z: p.z, open: !!p.cap.alive && !p.cap.dying && dockDecision(p, G).ok }));
