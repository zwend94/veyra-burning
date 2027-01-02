// The merchant screen, the same for every shop, stall, trader and cantina. Money and goods only move through commerce.js
import { counterGreeting, counterMarketNews } from './civilian-routines.js';
import { remark } from './deeds.js';
import './deeds-veyra.js';
import { openCrises, relieve } from './crisis.js';
// (and rpg.js craft at a bench); this file shows them and says why something cannot be had.
import { G } from './core.js';
import { tutorialExercises } from './tutorial-exercises.js';
import { audio } from './audio.js';
import { $, button, openSheet } from './sheet.js';
import { repair, applyStats, myShip } from './player.js';
import { effect } from './rpgui.js';
import { compare, SLOT } from './invui.js';
import { icon } from './icons.js';
import * as playtestFunding from './playtest-funding.js';
import * as R from './rpg.js';
import * as E from './economy.js';
import * as C from './commerce.js';
import { merchantRecipes, merchant } from './merchants.js';
import {passageCounter} from './fractured-routes.js';
import {showPassage} from './passage-counter.js';
import {matchesMerchant,catalogueSelection} from './merchant-search.js';

export const SPECS = { general: 'General store', outfitter: 'Outfitter', medical: 'Medical supplies', food: 'Food and drink', blade: 'Stillblade parts', workshop: 'Workshop', salvage: 'Salvage dealer', commodity: 'Commodity exchange', mechanic: 'Ship mechanic', dealer: 'Ship dealer', boutique: 'Boutique', artifact: 'Artifacts', underground: 'Back-room trade', orbital: 'Orbital outlet' };
const FACTION = { kindling: 'Kindling', dominion: 'Dominion', syndicate: 'Syndicate', traders: 'Free traders' };
const cap = s => s[0].toUpperCase() + s.slice(1);

const CSS = `
.shop .side { background: rgba(0, 0, 0, .28); padding: 10px 12px; }
.shop .side h3 { margin: 0; }
.shop .row { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; flex: none; width: 100%; min-height: 48px; padding: 7px 11px; text-align: left; text-transform: none; letter-spacing: 0; clip-path: none; background: color-mix(in srgb, var(--noir-raised) 45%, transparent); border: 0; border-left: 3px solid var(--noir-text); color: var(--noir-text); font: 600 16px var(--cond); cursor: pointer; }
.shop .row[aria-pressed="true"] { background: color-mix(in srgb, var(--noir-accent) 22%, transparent); }
.shop .row.no { opacity: .55; }
.shop .row small { color: var(--noir-muted); font-size: 13px; } .shop .row em { font-style: normal; color: var(--noir-job); text-align: right; }
.shop .r1 { border-left-color: var(--noir-navigation); } .shop .r2 { border-left-color: var(--noir-highlight); } .shop .r3 { border-left-color: var(--noir-rare); } .shop .r4 { border-left-color: var(--noir-warning); }
.shop .t1 { color: var(--noir-navigation); } .shop .t2 { color: var(--noir-highlight); } .shop .t3 { color: var(--noir-rare); } .shop .t4 { color: var(--noir-warning); }
.shop .qty { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; } .shop .qty b { min-width: 34px; text-align: center; font: 700 20px var(--cond); }
.shop .qty .btn, .shop .acts .btn, .shop .chips .btn { min-width: 44px; min-height: 40px; }
.shop .chips { display: flex; gap: 6px; flex-wrap: wrap; flex: none; }
.shop .catalogue-search { flex: none; display: flex; gap: 6px 10px; align-items: center; flex-wrap: wrap; }
.shop .catalogue-search[hidden] { display: none; }
.shop .catalogue-search input { min-width: 0; flex: 1 1 140px; height: 44px; padding: 0 10px; border: 1px solid var(--noir-muted); background: var(--noir-background); color: var(--noir-text); font: 600 16px var(--cond); }
.shop .catalogue-search input:focus-visible { outline: 2px solid var(--noir-highlight); outline-offset: 2px; }
.shop .catalogue-search .btn { min-height: 44px; min-width: 44px; }
.shop .catalogue-count { flex: 0 0 auto; color: var(--noir-muted); font-size: 13px; }
.shop .msg { flex: none; min-height: 20px; font: 600 15px var(--cond); color: var(--noir-job); } .shop .msg.no, .shop .why { color: var(--noir-danger-text); }
.shop .total { font: 700 19px var(--cond); color: var(--noir-job); }
.shop .ico { width: 24px; height: 24px; margin-right: 8px; vertical-align: -5px; }
.shop p { font-size: 14px; } .shop .up { color: var(--noir-navigation); } .shop .down { color: var(--noir-danger-text); }
@media (max-width: 760px) { .sheeted.shop .main { display: flex; flex-direction: column; overflow: hidden; } .sheeted.shop .body { flex: 1; overflow-y: auto; } .sheeted.shop .side { order: 2; flex: none; max-height: 55%; overflow-y: auto; } .sheeted.shop .side:empty { display: none; } .sheeted.shop .head { gap: 4px 12px; } .sheeted.shop .head h2 { font-size: 22px; } .sheeted.shop .head span { order: 3; flex-basis: 100%; font-size: 13px; } .sheeted.shop .head .btn { min-height: 40px; } }
@media (max-height: 460px) { .sheeted.shop .main { display: grid; grid-template-columns: 1fr 1fr; overflow: hidden; } .sheeted.shop .side, .sheeted.shop .body { order: 0; max-height: none; overflow-y: auto; } }
`;
let styled = false;

const good = id => Object.hasOwn(E.GOODS, id);
export function openShop(mid, tab) {
  const m = merchant(mid); if (!m) return null;
  const visited = G.flags.merch?.[mid]?.seen === 1;
  if (m.goods) C.observeMarket(mid); // remember the same terms as the actual transactions
  if (!styled) { styled = true; $('style', '', document.head, CSS); }
  const goods = !!m.goods, bench = () => merchantRecipes(m), serves = k => m.services?.includes(k);
  const tabs = { buy: 'Buy', sell: 'Sell', back: 'Buy back', ...(bench().length && { bench: 'Bench' }), ...(serves('craft') && {equipment:'Equipment workshop'}), ...((serves('repair') || serves('hangar')) && { serve: 'Services' }), ...(goods && { prices: 'Prices' }), ...(passageCounter(m) && { passage: 'Passage' }), ...(playtestFunding.resetOffered(mid) && { funding: 'Playtest funding' }) };
  const fundingFlags = G.flags;
  const v = { sel: null, n: 1, filter: 'all', q: '', msg: '', bad: false };
  let sh = null;
  const place = () => G.api.place?.(m.place)?.name || m.place;
  const say = (msg, good = true) => { v.msg = msg; v.bad = !good; audio.sfx(good ? 'buy' : 'deny'); };
  const commit = (r, msg, action) => { if (r.ok) { if(action&&!G.prologueActive)tutorialExercises.observe(G.flags,action,r); applyStats(); G.api.save?.(); } say(r.ok ? msg(r) : r.why, r.ok); draw(); };
  // when the line a deal was on has left the list, nothing is picked: a second press must not deal in its neighbour
  const gone = (r, left, msg, action) => { if (r.ok && left()) { const text = msg(r); v.sel = ''; commit(r, () => text, action); v.n = 1; } else commit(r, msg, action); };
  const select = (key, act) => { const again = v.sel === key; v.sel = key; if (!again) { v.n = 1; v.msg = ''; } draw(); if (again) sh.find(act)?.focus(); };

  function row(body, key, name, sub, price, rarity, ok, act) {
    const b = button(body, '', `row r${rarity}${ok ? '' : ' no'}`, 'row-' + key, () => select(key, act));
    $('span', '', b, name); $('em', '', b, price); $('small', '', b, sub);
    b.setAttribute('aria-pressed', v.sel === key);
    return b;
  }
  function head(side, id, name, rarity) {
    const d = R.def(id);
    $('h3', `t${rarity}`, side, name).prepend(icon(d));
    $('small', '', side, `${cap(R.RARITY[rarity])} ${d?.kind === 'gear' ? SLOT[d.slot] || d.slot : (R.KINDS[d?.kind] || '').toLowerCase()}`);
    if (d?.desc) $('p', '', side, d.desc);
    return d;
  }
  function stepper(side, max) {
    v.n = Math.max(1, Math.min(v.n, max));
    if (max < 2) return;
    const q = $('div', 'qty', side);
    const to = n => { v.n = Math.max(1, Math.min(max, n)); draw(); };
    button(q, '-', 'btn small', 'less', () => to(v.n - 1)); $('b', '', q, v.n); button(q, '+', 'btn small', 'more', () => to(v.n + 1)); button(q, 'Max', 'btn small', 'max', () => to(max));
  }

  function localContext(body) {
    const greeting = counterGreeting(m, G.flags, visited, R.rpgState().standing[m.faction] || 0);
    if (greeting) $('p', 'note counter-greeting', body, greeting);
    // picked once per visit, so a redraw does not change or use up the remark
    if (v.deed === undefined) v.deed = remark({ world: m.world || 'veyra', place: m.place, speaker: m.who, voice: 'counter' });
    if (v.deed) $('p', 'note counter-deed', body, v.deed);
    for (const c of openCrises(mid)) {
      const session = G.flags;
      $('p', 'note counter-crisis', body, `${c.ask} ${c.n} ${E.GOODS[c.good].name} at cost pays ${c.pay} cr, less than the best buyer. You hold ${c.have}.`);
      const b = button(body, `Hand over ${c.n} ${E.GOODS[c.good].name} at cost`, 'btn small', 'crisis-' + c.event, () => { if (G.flags === session) commit(relieve(mid, c.event, session), r => r.text); });
      b.disabled = c.have < c.n;
    }
    // The same economy events that set live commodity prices are useful
    // information before a deal. Match the registered market identity, not
    // its display location (Ngozi's counter and market have different ids).
    if (m.goods) for(const line of counterMarketNews(m,E.active(G.flags),E.GOODS))
      $('p','note local-market-news',body,line);
  }
  const category = (kind,id) => [R.KINDS[kind] || kind,kind==='gear' ? SLOT[R.def(id)?.slot] : ''].filter(Boolean).join(' ');
  function matched(list, fields){
    const shown=list.filter(r=>matchesMerchant(...fields(r),v.q));
    count.textContent=shown.length+' of '+list.length+' items';
    return shown;
  }
  function emptySearch(body,shown,list){
    if(!shown.length && list.length) $('p','note',body,'No matching items. Try another search or clear it.');
  }
  function hiddenSelection(side){
    if(v.q) $('p','note',side,'Choose a matching item, or clear search to return to your selection.');
  }
  function buyTab(side, body) {
    localContext(body);
    const list = C.listing(mid), kinds = [...new Set(list.map(r => r.kind))];
    if (kinds.length > 1) {
      const chips = $('div', 'chips', body);
      for (const k of ['all', ...kinds]) button(chips, k === 'all' ? 'All' : R.KINDS[k] || k, 'btn seg', 'f-' + k, () => { v.filter = k; v.sel = null; v.n = 1; draw(); }).setAttribute('aria-pressed', v.filter === k);
    }
    const kindRows = list.filter(r => v.filter === 'all' || r.kind === v.filter);
    const shown = matched(kindRows,r=>[r.name,category(r.kind,r.id)]);
    if (!kindRows.length) $('p', 'note', body, 'Nothing on the shelves. New stock comes in as time passes.');
    emptySearch(body,shown,kindRows);
    const r = catalogueSelection(shown,q=>q.key,v.sel,v.q);
    if(r) v.sel=r.key;
    for (const r of shown) row(body, r.key, r.name, `${r.left === Infinity ? 'Market supply' : r.left > 0 ? (r.left > 1 ? `${r.left} in stock` : 'One in stock') : 'Sold out'}${r.have ? `, you have ${r.have}` : ''}${r.ok ? '' : `. ${r.why}`}`, `${r.price} cr`, r.rarity, r.ok, 'do-buy');
    if (!r) return hiddenSelection(side);
    head(side, r.id, r.name, r.rarity);
    const d = R.def(r.id), it = r.item?.fx && r.item.slot ? r.item : d?.kind === 'gear' ? R.ITEMS[r.id] : null;
    if (it) { compare(side, it, effect); const no = R.unmet(R.ITEMS[r.id]?.req); if (no) $('p', 'why', side, `To equip it: ${no.toLowerCase()}`); }
    $('small', '', side, `You have ${r.have}. ${r.left === Infinity ? 'Market supply; price changes with trade.' : `${r.left} left here. Stock renews every quarter hour of play.`}`);
    const max = r.max;
    stepper(side, max);
    $('div', 'total', side, good(r.id) && v.n > 1 ? `About ${r.price * v.n} cr. Each crate costs a little more than the last` : `Total ${r.price * v.n} cr`);
    if (!r.ok) $('p', 'why', side, r.why);
    const a = $('div', 'acts', side);
    button(a, 'Buy', 'btn primary', 'do-buy', () => commit(C.buy(mid, r.key, v.n), x => `Bought ${x.n > 1 ? `${x.n} x ` : ''}${r.name} for ${x.total} cr`, 'buy')).setAttribute('aria-disabled', !r.ok);
  }

  function sellTab(side, body) {
    localContext(body);
    const list = C.offers(mid), key = o => o.ref.gear != null ? 'g' + o.ref.gear : o.ref.item || 'c' + o.ref.cargo;
    const shown=matched(list,o=>[o.name,category(R.def(o.id)?.kind,o.id)]);
    if (!list.length) return $('p', 'note', body, 'You have nothing to sell. Fights, salvage and jobs all leave things in your pack and hold.');
    emptySearch(body,shown,list);
    const o=catalogueSelection(shown,key,v.sel,v.q,v.sel!=='');
    if(o) v.sel=key(o);
    for (const o of shown) row(body, key(o), o.name, `You have ${o.have}${o.ok ? '' : `. ${o.why}`}`, o.ok ? `${o.price} cr` : '-', R.def(o.id)?.rarity || 0, o.ok, 'do-sell');
    if (!o) return v.q ? hiddenSelection(side) : $('p', 'note', side, 'Pick something to sell.');
    const own = o.ref.gear != null ? R.rpgState().inventory.find(i => i.uid === o.ref.gear) : null;
    head(side, o.id, o.name, own ? own.rarity : R.def(o.id)?.rarity || 0);
    if (own) compare(side, own, effect, true);
    $('small', '', side, `You have ${o.have}.`);
    stepper(side, o.max);
    if (o.ok) $('div', 'total', side, `About ${o.price * v.n} cr`);
    if (!o.ok) $('p', 'why', side, o.why);
    const a = $('div', 'acts', side);
    button(a, 'Sell', 'btn primary', 'do-sell', () => gone(C.sell(mid, o.ref, v.n), () => !C.offers(mid).some(q => key(q) === v.sel), x => `Sold ${v.n > 1 ? `${v.n} x ` : ''}${o.name} for ${x.total} cr`, 'sell')).setAttribute('aria-disabled', !o.ok);
  }

  function backTab(side, body) {
    const list = C.buybacks(mid), key=b=>'b'+b.i, shown=matched(list,b=>[b.name,'']);
    if (!list.length) $('p', 'note', body, 'Nothing you sold here is still behind the counter.');
    emptySearch(body,shown,list);
    const b=catalogueSelection(shown,key,v.sel,v.q,v.sel!=='');
    if(b) v.sel=key(b);
    for (const b of shown) row(body, key(b), b.name, b.n > 1 ? `${b.n} of them` : 'As you left it', `${b.price} cr`, 0, G.credits >= b.price, 'do-back');
    if (!b) return v.q ? hiddenSelection(side) : list.length && $('p', 'note', side, 'Pick something to buy back.');
    $('h3', '', side, b.name); $('p', '', side, 'Returned for exactly what you were paid.');
    button($('div', 'acts', side), `Buy back for ${b.price} cr`, 'btn primary', 'do-back', () => gone(C.buyback(mid, b.i), () => true, () => `${b.name} is yours again`, 'buyback'));
  }

  function benchTab(side, body) {
    const mul = R.vendorMul(m.who), needs = r => Object.entries(r.needs).map(([k, n]) => `${n} ${R.MATERIALS[k].toLowerCase()} (${G.cargo[k] || 0})`).join(', ');
    for (const r of bench()) { const c = R.canCraft(r.id, mul); row(body, r.id, r.name, `${needs(r)}${c.ok ? '' : `. ${c.why}`}`, `${R.craftCost(r.id, mul)} cr`, 0, c.ok, 'do-craft'); }
    const r = bench().find(q => q.id === v.sel) || bench()[0]; v.sel = r.id;
    const c = R.canCraft(r.id, mul);
    $('h3', '', side, r.name); $('p', '', side, r.desc); $('small', '', side, `Needs ${needs(r)}. Held amounts are in brackets.`);
    if (!c.ok) $('p', 'why', side, c.why);
    button($('div', 'acts', side), `Make it for ${R.craftCost(r.id, mul)} cr`, 'btn primary', 'do-craft', () => commit(R.craft(r.id, mul), x => { if (x.upgrade) G.api.setShip(G.ship); return `${r.name}: done${x.item ? `. ${x.item.name}` : ''}`; }, 'craft')).setAttribute('aria-disabled', !c.ok);
  }

  function equipmentTab(side,body) {
    $('p','note',body,'Improve an owned piece using credits and scrap, or recover scrap from unequipped equipment. Unique equipment is protected.');
    const list=R.rpgState().inventory;
    for(const it of list){
      const q=R.equipmentQuote(it.uid,'upgrade');
      row(body,'equipment-'+it.uid,it.name,R.itemQuality(it),q.ok?q.cost+' cr':'',it.rarity,true,'upgrade-equipment');
    }
    const it=list.find(i=>'equipment-'+i.uid===v.sel);
    if(!it)return $('p','note',side,'Select an owned piece.');
    $('h3','',side,it.name);$('p','',side,'Quality: '+R.itemQuality(it));
    const up=R.equipmentQuote(it.uid,'upgrade'),down=R.equipmentQuote(it.uid,'dismantle');
    $('p','',side,up.ok?'Improve to '+up.quality+' for '+up.scrap+' scrap and '+up.cost+' cr.':up.why);
    button(side,'Improve','btn primary','upgrade-equipment',()=>commit(R.equipmentWorkshop(it.uid,'upgrade'),x=>'Improved to '+x.quality,'upgrade')).setAttribute('aria-disabled',!up.ok);
    $('p','',side,down.ok?'Recover one scrap. The selected piece is consumed.':down.why);
    let armed=false;const confirm=button(side,'Dismantle…','btn','dismantle-equipment',()=>{if(!down.ok)return;if(!armed){armed=true;confirm.textContent='Confirm dismantling';return;}gone(R.equipmentWorkshop(it.uid,'dismantle'),()=>true,()=>it.name+' dismantled','dismantle');});
    confirm.setAttribute('aria-disabled',!down.ok);
  }

  function serveTab(side, body) {
    const s = myShip();
    if (serves('repair')) {
      const cost = s ? Math.ceil(((1 - s.hull / s.hullMax) * 300 + Math.max(0, (s.fit?.rack || 0) - s.missiles) * 40) * R.vendorMul(m.who)) : 0;
      $('h3', '', body, 'Yard work'); $('p', 'note', body, s ? `${s.D.name}: hull ${Math.round(s.hull / s.hullMax * 100)}%` : 'No ship to work on.');
      button(body, cost ? `Repair and rearm for ${cost} cr` : 'Nothing to repair', 'btn primary', 'do-repair', () => { if (!cost) return say('Your ship is sound', false), draw(); const before=myShip(), hull=before?.hull, missiles=before?.missiles; const ok = C.spend(cost); if (ok) repair();
        const improved=ok&&before&&(before.hull>hull||before.missiles>missiles);
        commit({ ok, why: 'Not enough credits' }, () => 'Patched, painted over and rearmed',improved?'repair':undefined); });
    }
    if (serves('hangar')) { $('h3', '', body, 'Hangar'); button(body, 'Open the hangar', 'btn', 'do-hangar', () => { sh.close(); G.api.hangar?.(); }); }
  }

  function pricesTab(side, body) {
    const rows = E.seen(G.flags), now = E.active(G.flags);
    $('p', 'note', side, now.length ? `Word is: ${now.map(e => e.title.toLowerCase()).join('; ')}.` : 'Nothing odd on the boards today.');
    $('p', 'note', side, 'Buy / sell in credits, as last seen. The trail is what each good has sold for on your visits.');
    for (const r of rows) {
      const c = $('div', 'card', body); $('b', '', c, `${r.name}${r.who === m.who ? ' (here)' : ''}`);
      $('small', '', c, r.ago < 90 ? 'Seen just now' : `Seen ${Math.round(r.ago / 60)} min ago`);
      for (const [g, p] of Object.entries(r.prices)) { const h = E.history(G.flags, r.who, g); $('p', '', c, `${E.GOODS[g].name}: ${p.buy ?? '-'} / ${p.sell}${h.length > 1 ? `   (${h.join(', ')})` : ''}`); }
    }
    if (rows.length < 2) $('p', 'note', body, 'Visit other markets to compare. Prices are noted as you go.');
  }

  function fundingTab(side, body) {
    for (const [id, name, key] of [[playtestFunding.FUNDING_GIVER, 'Odessa', 'do-funding-reset'],
      [playtestFunding.FLEET_FUNDING_GIVER, 'Marsh', 'do-fleet-funding-reset']]) {
      const amount = playtestFunding.fundingAmount(id).toLocaleString('en-US');
      $('p', 'note', body, `${name}: ${amount} credits are ${playtestFunding.funded(id) ? 'claimed' : 'available'} on this save.`);
      button(body, id === playtestFunding.FUNDING_GIVER ? 'Reset funding eligibility' : 'Reset 10,000,000-credit funding eligibility',
        'btn', key, () => { const ok = playtestFunding.resetEligibility(id, fundingFlags, mid); say(ok ? `${name} funding eligibility reset` : 'Not available', ok); draw(); });
    }
  }
  const TAB = { buy: buyTab, sell: sellTab, back: backTab, bench: benchTab, equipment:equipmentTab, serve: serveTab, prices: pricesTab, passage: (side, body) => showPassage(m, side, body, draw), funding: fundingTab };
  let side = null, body = null, msg = null, search, count, searchBar;
  function draw() {
    const mul = R.priceMul(m.faction), off = Math.round((1 - mul) * 100);
    sh.sub.textContent = `${SPECS[m.spec] || m.spec}, ${place()}. ${FACTION[m.faction] || ''}${off ? `, ${off > 0 ? `${off}% off` : `${-off}% dearer`} at your standing` : ''}. ${G.credits} cr. Pack ${R.packUsed()}/${R.CAP}`;
    msg.textContent = v.msg; msg.className = `msg${v.bad ? ' no' : ''}`;
    const keep = side.scrollTop;
    sh.redraw(body, () => { side.textContent = ''; TAB[sh.tab](side, body); });
    side.scrollTop = keep;
  }
  sh = openSheet({ title: m.name, tabs, tab: tabs[tab] ? tab : 'buy', show: () => { v.sel = null; v.n = 1; v.filter = 'all'; v.q = ''; search.value=''; searchBar.hidden=!['buy','sell','back'].includes(sh.tab); v.msg = ''; draw(); } });
  if (!sh) return null;
  sh.el.classList.add('shop');
  msg = $('div', 'msg', sh.box); msg.setAttribute('aria-live', 'polite');
  searchBar=$('div','catalogue-search',sh.box);
  search=$('input','',searchBar); search.type='search'; search.maxLength=96; search.placeholder='Find an item'; search.dataset.k='shop-search'; search.dataset.sheetSearch=''; search.setAttribute('aria-label','Search merchant items');
  search.addEventListener('input',()=>{v.q=search.value; body.scrollTop=0; draw();});
  const clearSearch=button(searchBar,'Clear','btn small','shop-clear',()=>{search.value=v.q='';body.scrollTop=0;draw();search.focus();});clearSearch.setAttribute('aria-label','Clear merchant search');
  count=$('span','catalogue-count',searchBar);count.setAttribute('role','status');count.setAttribute('aria-live','polite');
  const main = $('div', 'main', sh.box); side = $('div', 'side', main); body = $('div', 'body', main);
  C.discover(mid); G.api.save?.();
  sh.start();
  return sh;
}
