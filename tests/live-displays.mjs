import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
// The screens in the world say what the game says: every page is checked against the state it reads, and the drawing side
// against its own limits (one draw, a handful of cells, a redraw only when the words change).
const { THREE, G, V3 } = await import('../js/core.js');
const P = await import('../js/display-pages.js');
const L = await import('../js/live-displays.js');
const E = await import('../js/economy.js');
const { merchants } = await import('../js/merchants.js');
await import('../js/local-work.js'); await import('../js/bonds.js');
const { buy, marketQuotes, listing } = await import('../js/commerce.js');
const R = await import('../js/rpg.js');
const { VEH } = await import('../js/ships.js');
const { dayKey, weekKey, previewContracts, contracts } = await import('../js/contracts.js');

const k = E.MARKETS.find(m => !m.world || m.world === 'veyra'), zone = merchants().find(m => m.id === k.who)?.zone ?? 'city';
const port = { id: k.place, zone, name: 'Test port', x: 0, y: 0, z: 0, pads: [{}] }, far = { id: 'far-field', zone, name: 'Far Field', x: 300, y: 0, z: -300, pads: [{}] };
G.places.length = 0; G.places.push(port, far); G.zone = zone; G.flags = {}; G.story = 99; G.credits = 9e5; G.ship = 'starter' in VEH ? 'starter' : Object.keys(VEH)[0]; R.rpgState();

// --- market: the two prices are the counter's own, and a price that moves moves the board
{
  const p = P.marketPage(port); assert.equal(p.title, k.name); assert.ok(p.rows.length > 0 && p.rows.length <= 5);
  const good = Object.keys(k.mul).find(id => E.GOODS[id].name === p.rows[0][0]); assert.ok(good, 'rows name goods this market deals in');
  const m = merchants().find(q => q.goods && q.who === k.who); const sell = marketQuotes(m.id).find(q=>q.id===good).sell;
  assert.ok(p.rows[0][1].endsWith('sell ' + sell), `${p.rows[0][1]} against ${sell}`);
  const before = JSON.stringify(p.rows); for (let i = 0; i < 12; i++) E.sold(G.flags, k.who, good, 5); const after = P.marketPage(port);
  assert.notEqual(JSON.stringify(after.rows), before, 'selling a load of it moves the board');
  assert.equal(P.marketFor(far), k, 'a place with no market of its own shows the nearest one'); assert.match(P.marketPage(far).foot, /Test port|[A-Za-z]/);
}
// Public prices equal actual transaction terms, even for members and local relationships, never create a work ledger.
{
  const original=structuredClone(G.flags);
  G.flags={...G.flags,fac:{in:{traders:3}},arc:{kin:{end:'accord'}},posts:{[port.id]:7}};
  R.rpgState().standing.traders=40;
  const saved=JSON.stringify({flags:G.flags,rpg:G.rpg,journal:G.journal,fleet:G.fleet,mods:G.mods,credits:G.credits});
  for (const m of merchants()) if (!m.hidden) P.shopPage(m.id);
  const p=P.marketPage(port), m=merchants().find(q=>q.goods&&q.who===k.who);
  const q=marketQuotes(m.id), listed=listing(m.id);
  for(const r of p.rows) { const id=Object.keys(k.mul).find(id=>E.GOODS[id].name===r[0]); const price=q.find(x=>x.id===id); assert.ok(r[1].endsWith('sell '+price.sell)); if(price.buy!==null) assert.equal(listed.find(e=>e.key===id).price,price.buy); }
  P.hangarPage(null); P.noticesPage(port);
  assert.equal(JSON.stringify({flags:G.flags,rpg:G.rpg,journal:G.journal,fleet:G.fleet,mods:G.mods,credits:G.credits}),saved,'ambient screens do not mutate saved state or initialize work/ship records');
  G.flags=original; R.rpgState().standing.traders=0;
  const now=Date.now(), future=dayKey(now)+1, flags={contracts:{d:{k:future,base:{},got:[0]},w:{k:weekKey(future),base:{},got:[0]}}};
  const snap=JSON.stringify(flags), projected=previewContracts(now,flags);
  assert.equal(JSON.stringify(flags),snap,'preview does not sync or reset existing contract period');
  assert.deepEqual(projected,contracts(now,structuredClone(flags)),'preview matches authoritative rollback-safe contract rows');
}
// --- hangar: hull, shield, missiles and hold follow the ship that is parked
{
  const ship = { hull: 30, hullMax: 120, shield: 50, shieldMax: 100, missiles: 3 }; G.cargo = {}; let p = P.hangarPage(ship); const row = n => p.rows.find(r => r[0] === n);
  assert.equal(p.title, VEH[G.ship].name); assert.equal(row('Hull')[1], '25%'); assert.equal(row('Hull')[2], 'bad'); assert.equal(row('Hull')[3], .25); assert.equal(row('Shield')[1], '50%'); assert.equal(row('Missiles')[1], '3');
  ship.hull = 120; G.cargo = { [Object.keys(E.GOODS)[0]]: 2 }; p = P.hangarPage(ship); assert.equal(row('Hull')[1], '100%'); assert.match(row('Hold')[1], /^2 of \d+$/); G.cargo = {};
  assert.ok(P.hangarPage(null).rows.find(r => r[0] === 'Hull'), 'a ship that is away still has its stored condition');
}
// --- jobs: what the journal holds, nearest first, and never more than fits
{
  const at = (x, title, o = {}) => ({ title, zone, pos: { x, y: 0, z: 0 }, giverName: 'Ilse', ...o }), model = { active: [{ title: 'Carried', steps: 3, step: 2 }], available: [at(900, 'Distant'), at(40, 'Close'), { title: 'Elsewhere', zone: 'nowhere', pos: { x: 0, y: 0, z: 0 } }, ...Array.from({ length: 6 }, (_, i) => at(2000 + i, 'Extra ' + i))] };
  const p = P.jobsPage(model, port); assert.deepEqual(p.rows[0], ['Carried', 'step 2 of 3', 'accent']); assert.equal(p.rows[1][0], 'Close'); assert.equal(p.rows[1][1], 'Ilse, 40 m'); assert.equal(p.rows[2][0], 'Distant'); assert.equal(p.rows.length, 5); assert.match(p.sub, /^9 open/);
  assert.match(P.jobsPage({ active: [], available: [] }, port).sub, /Nothing new/); assert.equal(P.jobsPage(null, port), null);
}
// --- shelf: what the merchant would sell, until it is sold
{
  const m = merchants().find(q => P.shopPage(q.id)?.rows.some(r => /cr$/.test(r[1]))); assert.ok(m); const p = P.shopPage(m.id); assert.equal(p.title, m.name); assert.ok(p.rows.every(r => r.length >= 2)); assert.equal(P.shopPage('no such merchant'), null); const expected=listing(m.id); for(const [name,price] of p.rows) assert.ok(expected.some(e=>e.name===name&&Math.round(e.price).toLocaleString('en-US')+' cr'===price));
}
// --- notices: alert level, and reading a board starts no day's count
{
  G.heat = 0; let p = P.noticesPage(port); assert.ok(!p.rows.some(r => r[0] === 'Dominion alert')); assert.equal(G.flags.contracts, undefined, 'reading a board writes nothing'); assert.ok(p.rows.length > 0);
  const before = JSON.stringify(G.flags); P.noticesPage(port); assert.equal(JSON.stringify(G.flags),before);
  G.heat = 2.4; p = P.noticesPage(port); assert.deepEqual(p.rows[0], ['Dominion alert', 'level 2', 'bad']); G.heat = 0; assert.ok(dayKey());
}
// --- ways and traffic: real places, real distances
{
  const w = P.waysPage(port); assert.deepEqual(w.rows, [['Far Field', 'north east, 420 m']]);
  const t = P.trafficPage(port, [{ id: port.id, name: 'Self', x: 0, y: 0, z: 0, open: true }, { id: 'b', name: 'B', x: 3000, y: 0, z: 4000, open: false }, { id: 'a', name: 'A', x: 0, y: 1000, z: 0, open: true }]);
  assert.deepEqual(t.rows.map(r => r.slice(0, 3)), [['A', '1.0 km', ''], ['B', '5.0 km', 'bad']]);
}
// --- the glass: one draw, seven cells at most, nearest and facing first, no redraw of unchanged words, clean removal
{
  let words = 'one'; const made = []; for (let i = 0; i < 20; i++) made.push(L.addDisplay({ id: 'd' + i, zone, pos: V3(i * 2, 1.5, 0), yaw: 0, w: 1.6, h: .9, pages: () => [{ title: words, tint: '#ffffff', rows: [['a', 'b']] }] }));
  const back = L.addDisplay({ id: 'back', zone, pos: V3(0, 1.5, .1), yaw: Math.PI, w: 1.6, h: .9, pages: () => [{ title: 'behind', rows: [] }] });
  const eye = V3(0, 1.6, 4), run = n => { for (let i = 0; i < n; i++) L.updateLiveDisplays(.26, eye, { zone }); }; run(12);
  let s = L.liveDisplayStats(); assert.equal(s.draws, 1); assert.equal(s.showing.length, 6); assert.ok(s.showing.includes('d0') && !s.showing.includes('back') && !s.showing.includes('d19')); const drawn = s.redraws; assert.equal(drawn, 6);
  run(30); assert.equal(L.liveDisplayStats().redraws, drawn, 'the same words are never drawn twice'); words = 'two'; run(8); assert.equal(L.liveDisplayStats().redraws, drawn + 6); assert.ok(L.liveDisplayStats().pages.filter(Boolean).every(p => p.title === 'two'));
  L.updateLiveDisplays(.26, eye, { zone, active: false }); assert.equal(L.liveDisplayStats().draws, 0); assert.equal(L.liveDisplayStats().atlas,0); run(2); for (const d of made) d.remove(); back.remove(); run(1); assert.equal(L.liveDisplayStats().draws, 0); assert.equal(L.liveDisplayStats().registered, 0); assert.equal(L.liveDisplayStats().atlas,0);
}
console.log('live displays: pages follow the game, glass keeps to one draw');
