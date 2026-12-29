import assert from 'node:assert/strict';
import {imp,doc} from './node-dom.mjs';
const noop=()=>{};
const {G}=await import('../js/core.js'),E=await import('../js/economy.js'),R=await import('../js/rpg.js'),C=await import('../js/commerce.js');
const {merchant}=await import('../js/merchants.js'),{upgrade}=await import('../js/saves.js');
const {counterGreeting,counterMarketNews}=await import('../js/civilian-routines.js');
await import('../js/kharuun.js');await import('../js/elyndra.js');await import('../js/chandra.js');await import('../js/habes.js');
const reset=()=>{Object.assign(G,{flags:{},credits:10000,story:0,cargo:{},mods:[],fleet:{},ship:'kestrel',mode:'foot'});R.rpgLoad(undefined);};
const cases=[
 ['ngozi','veyra','saltroot'],['pim','veyra','noodle_bowl'],['marsh','veyra','sunfruit'],['s_canopy','veyra','sunfruit'],
 ['nim','kharuun','repair_kit'],['sera','kharuun','sunfruit'],['crownwater-stores','elyndra','repair_kit'],['shattered-coast-stores','elyndra','repair_kit'],
 ['chandra-ceramics','chandra','repair_kit'],['chandra-garden-store','chandra','sunfruit'],['habes-glassmere-stores','habes','sunfruit'],['habes-quay-stores','habes','repair_kit']
];
for(const [id,world,item] of cases){
 reset();const m=merchant(id);assert.ok(m,id);assert.equal(m.world,world);
 const first=counterGreeting(m,G.flags,false),before=JSON.stringify(G.flags);
 assert.ok(first,id+' first');assert.equal(JSON.stringify(G.flags),before,'read-only welcome');
 assert.equal(counterGreeting({...m,world:world==='veyra'?'kharuun':'veyra'},G.flags),null,'world-scoped');
 C.discover(id);const quote=C.listing(id).find(q=>q.id===item);assert.ok(quote?.ok,id+' item');
 const bought=C.buy(id,quote.key,1);assert.ok(bought.ok,id+' buy');assert.equal(bought.total,quote.price);assert.equal(G.credits,10000-quote.price);
 const save=upgrade({v:2,story:0,credits:G.credits,ship:'kestrel',owned:['kestrel'],flags:structuredClone(G.flags)},{kestrel:{}});
 assert.equal(save.flags.merch[id].seen,1,id+' persisted existing record');
 assert.notEqual(counterGreeting(m,save.flags,true),first,id+' return');
}
for(const [world,id,state,completion,word] of [
 ['kharuun','nim',{act5:{step:4,choice:'freed'}},'step',/maintenance obligation/],
 ['elyndra','crownwater-stores',{step:7,choice:'licensed'},'step',/licensed study/],
 ['chandra','chandra-ceramics',{step:9,reform:'sunset'},'step',/date on emergency/],
 ['habes','habes-glassmere-stores',{step:7,choice:'joint'},'step',/stewardship compact/]
]){
 const m=merchant(id),flags={[world]:state},before=JSON.stringify(flags);
 assert.match(counterGreeting(m,flags,true),word);
 assert.equal(JSON.stringify(flags),before);
 const active=structuredClone(state);if(world==='kharuun')active.act5.step--;else active[completion]--;
 assert.doesNotMatch(counterGreeting(m,{[world]:active},true),word,'no premature revelation or attribution');
}
reset();
const ngozi=merchant('ngozi'),pim=merchant('pim'),marsh=merchant('marsh');
const quote=()=>C.listing('ngozi').find(q=>q.id==='saltroot').price;
const baseline=quote();G.flags.econ={events:[{id:'blight',age:90},{id:'strike',age:90}]};
const before=JSON.stringify(G.flags),news=counterMarketNews(ngozi,E.active(G.flags),E.GOODS);
assert.equal(news.length,1);assert.match(news[0],/Saltroot blight/);assert.doesNotMatch(news[0],/Stokers/);assert.ok(quote()>baseline);
assert.deepEqual(counterMarketNews(pim,E.active(G.flags),E.GOODS),[]);
assert.equal(JSON.stringify(G.flags),before,'live quote labels are readonly');
G.flags.econ.events[0].age=999;assert.equal(counterMarketNews(ngozi,E.active(G.flags),E.GOODS).length,0);assert.equal(quote(),baseline);
for(const [m,item] of [[pim,'saltroot_stew'],[marsh,'nerve_patch']]){
 G.flags={};const price=C.listing(m.id).find(q=>q.id===item);assert.ok(price&&!price.ok);
 G.flags.posts={[m.place]:7};assert.match(counterGreeting(m,G.flags,true),/regular stock list/);assert.ok(C.listing(m.id).find(q=>q.id===item).ok);
 assert.match(counterGreeting(m,G.flags,true),/price reflects/);
}
console.log('ok twelve real existing market/service counters, purchases, Format-2 return, local campaign aftermath boundaries, actual market event price change/expiry and existing post-stock gates');

// A normal returning player may have earned relationship terms, and the
// observed price must be precisely what their current counter actually quotes.
{
 await imp('bonds.js'); const Rel=await imp('relations.js'),{P}=await imp('player.js'),{openShop}=await imp('shop.js'),{createTrade}=await imp('trade.js');
 const {createSaves,stow,unstow}=await imp('saves.js'),{journalSave,journalLoad}=await imp('journal.js');
 const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},slots=createSaves({ls,ships:{kestrel:1}});
 const snapshot=()=>stow({v:2,story:1,flags:G.flags,credits:G.credits,cargo:G.cargo,rpgx:{rpg:R.rpgSave(),journal:journalSave()}});
 const mid='habes-quay-stores',m=merchant(mid),market=E.MARKETS.find(k=>k.who===m.who),good='coolant';
 reset();G.zone='habes';G.player=P;P.alive=true;journalLoad();G.cargo[good]=1;
 Rel.nudge('habes-dara',55,'existing-earned-friendship');
 G.api={save(){assert.ok(slots.write(1,snapshot()));},place(){return null;},radio:noop,dockedAt:()=>market.place};
 const listing=()=>C.listing(mid).find(e=>e.key===good).price, offer=()=>C.offers(mid).find(e=>e.id===good).price;
 const observation=()=>E.seen(G.flags).find(row=>row.who===m.who).prices[good];
 const arrival=createTrade({choose(){assert.fail('test is a calm arrival only');},toast:noop,calm:()=>false,raid(){assert.fail('not part of arrival observation');}});
 const funds=G.credits, cargo=JSON.stringify(G.cargo), drift=JSON.stringify(G.flags.drift||{});
 arrival.update(0);assert.deepEqual(observation(),{buy:listing(),sell:offer()},'ordinary arrival records exact current commerce quotes');
 assert.equal(G.credits,funds);assert.equal(JSON.stringify(G.cargo),cargo);assert.equal(JSON.stringify(G.flags.drift||{}),drift);
 const observed=observation();assert.notEqual(observed.buy,E.buyPrice(G.flags,m.who,good,R.priceMul(m.faction)),'friendship terms are not omitted');
 const sh=openShop(mid,'prices');assert.ok(sh);
 const row=sh.box.all().find(e=>e.tagName==='P'&&e.textContent.startsWith(E.GOODS[good].name+':'));
 assert.ok(row&&row.textContent.startsWith(E.GOODS[good].name+': '+listing()+' / '+offer()),'actual Prices sheet exposes live quoted buy and sell amounts');
 assert.deepEqual(observation(),observed);assert.equal(E.history(G.flags,m.who,good).at(-1),offer());
 const saved=unstow(slots.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');assert.equal(saved.v,2);
 assert.deepEqual(E.seen(saved.flags).find(row=>row.who===m.who).prices[good],observed);
 sh.close();G.flags=saved.flags;G.credits=saved.credits;G.cargo=saved.cargo;R.rpgLoad(saved.rpgx.rpg);journalLoad(saved.rpgx.journal);
 assert.equal(listing(),observed.buy);assert.equal(offer(),observed.sell);
 const paid=C.buy(mid,good,1);assert.ok(paid.ok);assert.equal(paid.total,observed.buy);assert.equal(G.credits,funds-observed.buy);
 assert.equal(G.cargo[good],2);
 const hist=E.history(G.flags,m.who,good);assert.equal(hist.at(-1),observed.sell);
 // A later observation reflects normal price movement without changing the
 // economy, and recording the same observation does not invent history rows.
 assert.ok(C.observeMarket(mid));assert.deepEqual(observation(),{buy:listing(),sell:offer()});const n=E.history(G.flags,m.who,good).length;
 C.observeMarket(mid);assert.equal(E.history(G.flags,m.who,good).length,n);
 assert.equal(C.observeMarket('no-market'),false);
 console.log('PASS: actual native price board, arrival observation, friendship discount, Format 2 quote history, exact completed commodity purchase and unchanged observation-only balances');
}
