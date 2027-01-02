// Orbit features without a browser: what the Spindle's market row and daily display show. node tests/orbital.mjs
import { register } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const E = await import('../js/economy.js');
const R = await import('../js/rpg.js');
const C = await import('../js/commerce.js');
const M = await import('../js/orbitmarket.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const reset = () => { Object.assign(G, { credits: 100000, cargo: {}, mods: [], flags: {}, story: 0, ship: 'kestrel', fleet: {} }); R.rpgLoad(undefined); };

// ---------------------------------------------------------------- the market row
reset();
let rows = M.board(G.flags);
check('one row for each of the six markets', isDeepStrictEqual(rows.map(r => r.who), E.MARKETS.map(k => k.who)) && rows.length === 6);
const at = (who, good) => rows.find(r => r.who === who).goods.find(g => g.id === good);
const wrongBuy = rows.flatMap(r => r.goods.filter(g => g.buy != null && g.buy !== C.listing(r.who).find(l => l.key === g.id)?.price).map(g => `${r.who}/${g.id}`));
check('buy prices are the ones the shop asks', !wrongBuy.length, wrongBuy.join(' '));
const wrongSell = [];
for (const r of rows) for (const g of r.goods) { G.cargo = { [g.id]: 1 }; if (C.offers(r.who).find(o => o.id === g.id)?.price !== g.sell) wrongSell.push(`${r.who}/${g.id}`); }
G.cargo = {};
check('sell prices are the ones the shop pays', !wrongSell.length, wrongSell.join(' '));
check('a cheap market stacks more of a good than a dear one', at('cobb', 'coolant').stack > at('vessa', 'coolant').stack, `${at('cobb', 'coolant').stack} ${at('vessa', 'coolant').stack}`);
check('what a market does not sell is not on its shelf', at('trader', 'quiet').buy === null && at('trader', 'quiet').stack === 0);
check('stacks stay within one to five', rows.every(r => r.goods.every(g => g.buy == null ? g.stack === 0 : g.stack >= 1 && g.stack <= 5)));
check('no two markets carry the same sign', new Set(rows.map(r => M.signLines(r).join('|'))).size === 6);
check('a sign names its market and prices', M.signLines(rows[1])[0] === 'Cinder Dock' && M.signLines(rows[1]).slice(1).every(t => /\d+ cr$/.test(t)), JSON.stringify(M.signLines(rows[1])));

const signOk = rows.every(r => { const [, a, b] = M.signLines(r); return r.goods.some(g => a === `Good buy: ${g.name} ${g.buy} cr`) && r.goods.some(g => b === `Pays well: ${g.name} ${g.sell} cr`); });
check('a sign quotes what you would pay for one good and be paid for another', signOk, rows.map(r => M.signLines(r).join(' | ')).join(' / '));

const before = JSON.stringify(rows), oldCool = at('cobb', 'coolant').buy, was = JSON.stringify([G.flags, G.credits, G.cargo]);
M.board(G.flags);
check('reading the board changes nothing', JSON.stringify([G.flags, G.credits, G.cargo]) === was);
for (let i = 0; i < 12; i++) E.bought(G.flags, 'cobb', 'coolant');
rows = M.board(G.flags);
check('buying a good moves what the board shows', JSON.stringify(rows) !== before && at('cobb', 'coolant').buy > oldCool);

// ---------------------------------------------------------------- the daily display
const day = M.daily(21000);
check('the same day shows the same stock', isDeepStrictEqual(day, M.daily(21000)));
check('the featured good is a real one with pieces to show', !!E.GOODS[day.good] && day.crates.length >= 6);
let same = 0; for (let k = 21000; k < 21400; k++) if (JSON.stringify(M.daily(k)) === JSON.stringify(M.daily(k + 1))) same++;
check('every day differs from the one before', same === 0, `${same} repeats`);

// ---------------------------------------------------------------- where it stands
const L = M.layout(), spots = [...L.stalls.map(s => s.handle), L.daily.handle];
let near = Infinity; for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) near = Math.min(near, spots[i].distanceTo(spots[j]));
check('no two prompts overlap in flight', near > 90, `${near}`);

// A future world's market may reuse a place identifier. It cannot consume
// the original six physical stalls or appear as a Veyra market.
E.registerMarket({who:'fixture-regional',world:'fixture',zone:'fixture-surface',place:'canopy',name:'Fixture regional market',mul:{saltroot:1.2}});
check('legacy and explicit local place lookup remain distinct',E.marketAt('canopy').who==='ngozi'&&E.marketAt('canopy','city').who==='ngozi'&&E.marketAt('canopy','fixture-surface').who==='fixture-regional'&&!E.marketAt('canopy','space'));
check('legacy cinder dock still belongs to orbit',E.marketAt('cinder','space').who==='trader'&&!E.marketAt('cinder','city'));
check('native market does not resize physical Spindle stalls',isDeepStrictEqual(M.layout(),L)&&M.board(G.flags).length===6);
check('regional registry remains separate',E.worldMarkets('fixture').length===1&&E.worldMarkets().length===6);
process.exitCode = bad ? 1 : 0;
