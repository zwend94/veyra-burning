// Every newly registered item through the real native merchant registry,
// transactional purchase, effect, ownership and Format-2 compatibility path.
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),matchMedia:()=>({matches:false}),addEventListener:noop,fetch:async url=>new Response(await readFile(url))});
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),C=await import('../js/commerce.js'),{merchant}=await import('../js/merchants.js'),{stow,unstow}=await import('../js/saves.js'),{EXPANDED_GEAR,EXPANDED_CONSUMABLES}=await import('../js/item-families.js');
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');await import('../js/chandra.js');await import('../js/habes.js');
const {makePerson,LOOKS,disposeHeroBlade}=await import('../js/people.js'),{syncEquipmentAppearance,disposeEquipment,BODY_EQUIPMENT}=await import('../js/equipment-appearance.js');
const rig=makePerson({...LOOKS.hero,blade:true});let gear=0,use=0,visuals=0,fits=0,failed=[];
function init(origin){
 Object.assign(G,{zone:origin==='veyra'?'city':origin,mode:'foot',flags:{hush:true,blade:true},cargo:{},credits:100000,mods:[],story:99,ship:'kestrel',fleet:{},player:{alive:true,hp:10,maxHp:100,focus:0,focusMax:100,energy:.8,hot:true},vehicles:[]});
 delete G.shopPeriod;R.rpgLoad(undefined);R.rpgState().bag=[];R.addXp(R.xpFor(20),'fixture');
}
for(const d of [...EXPANDED_GEAR,...EXPANDED_CONSUMABLES]){
 try{
 init(d.origin);const m=merchant(d.vendor);assert.ok(m,d.vendor+' registered in actual world source');assert.equal(m.world,d.origin,d.id+' local merchant world');
 const line=C.listing(d.vendor).find(x=>x.id===d.id);assert.ok(line?.ok,JSON.stringify(line));const before=G.credits;
 assert.equal(C.buy(d.vendor,d.id,1).ok,true);assert.ok(G.credits<before);
 if(d.slot){
  const it=R.rpgState().inventory.find(x=>x.id===d.id);assert.ok(it);const old=Object.fromEntries(Object.keys(d.fx).map(k=>[k,R.stat(k)]));
  const slot=R.equip(it.uid);assert.equal(slot,d.slot==='ship'?'ship1':d.slot);
  for(const [k,v] of Object.entries(d.fx)){const base=R.STATS[k];assert.ok(Math.abs(R.stat(k)-old[k]-(base.mode==='mul'?base.base*v:v))<1e-6,d.id+' '+k);}
  if(BODY_EQUIPMENT.includes(d.slot)&&d.slot!=='frame'){syncEquipmentAppearance(rig,R.equippedItem,id=>R.ITEMS[id]);assert.ok(rig.userData.equipment[d.slot]?.groups.length,d.id+' attached');visuals++;}
  if(d.slot==='ship'||d.slot==='rig'){assert.ok(Object.values(d.fx).some(x=>x>0)&&Object.values(d.fx).some(x=>x<0),d.id+' trade-off');fits++;}
  const s={v:2,story:99,flags:G.flags,rpgx:{rpg:R.rpgSave()},credits:G.credits};
  const loaded=unstow(stow(s),R.CAP);R.rpgLoad(loaded.rpgx.rpg);
  assert.equal(R.equippedItem(slot)?.id,d.id);assert.equal(R.itemQuality(R.equippedItem(slot)),d.quality);gear++;
 }else{
  assert.equal(R.itemCount(d.id),1);const s=R.rpgSave();R.rpgLoad(s);assert.equal(R.itemCount(d.id),1);const result=R.useItem(d.id);assert.ok(result.ok,result.why);assert.equal(R.itemCount(d.id),0);use++;
 }
 }catch(e){failed.push(d.id+': '+e.message);}
}
disposeEquipment(rig);disposeHeroBlade(rig);
console.log(JSON.stringify({gear,use,visuals,shipTradeoffs:fits,failures:failed.slice(0,30),failureCount:failed.length}));
assert.equal(failed.length,0);

// The actual comparison renderer must read the chosen physical bay, not always
// ship1. A minimal non-WebGL DOM is enough for its text and delta output.
init('veyra');
const plate=R.give('plate_mod'),screen=R.give('screen_mod'),jet=R.give('jet_mod');
assert.equal(R.equip(plate.uid,'ship1'),'ship1');
assert.equal(R.equip(screen.uid,'ship2'),'ship2');
const {compare}=await import('../js/invui.js');
const node=()=>({children:[],textContent:'',appendChild(child){this.children.push(child);}});
const realDocument=globalThis.document;globalThis.document={createElement:node};
const texts=e=>[e.textContent,...e.children.flatMap(texts)].filter(Boolean);
const bay1=node(),bay2=node(),own=node();
compare(bay1,jet,(k,v)=>k+':'+v,false,'ship1');
compare(bay2,jet,(k,v)=>k+':'+v,false,'ship2');
compare(own,screen,(k,v)=>k+':'+v,true,'ship2');
globalThis.document=realDocument;
assert.ok(texts(bay1).includes('Bay 1: against your '+plate.name));
assert.ok(texts(bay2).includes('Bay 2: against your '+screen.name));
assert.ok(texts(bay2).some(t=>t.startsWith('Loses shipShield:')), 'physical bay 2 shows actual lost shield');
assert.ok(!texts(bay1).some(t=>t.startsWith('Loses shipShield:')));
assert.ok(texts(own).includes('Bay 2: equipped here'));
const relic=R.give('veyra_hush_relic');G.flags.hush=false;
const snapshot=R.rpgSave(),revision=R.equipmentRevision(),credits=G.credits;
assert.equal(R.unmet(R.ITEMS[relic.id].req),'The Hush has not found you yet');
assert.equal(R.equip(relic.uid),false);
assert.deepEqual(R.rpgSave(),snapshot);assert.equal(R.equipmentRevision(),revision);assert.equal(G.credits,credits);
G.flags.hush=true;assert.equal(R.equip(relic.uid),'relic');
console.log('PASS existing gear prerequisites deny without side effects; physical bay comparison matches the actually displaced module');
