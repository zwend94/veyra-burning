import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>ctx,style:{}})},addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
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
