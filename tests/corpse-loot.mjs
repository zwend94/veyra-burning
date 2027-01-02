// Actual combat death, physical handle, inventory transfer, stable Format-2 and native beast lifecycle.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {G,V3}=await imp('core.js'),R=await imp('rpg.js'),C=await imp('combat.js'),L=await imp('corpse-loot.js'),W=await imp('wildlife.js'),J=await imp('journal.js');
const {ui}=await imp('ui.js'),{roots,setFloor}=await imp('world.js'),{upgrade,stow,unstow}=await imp('saves.js'),{corpseKey,cleanCorpseLoot}=await imp('corpse-loot-state.js');
let dialog=null,saves=0,place=null;
ui.choose=d=>{dialog=d;};ui.toast=()=>{};ui.radio=()=>{};
const player={alive:true,pos:V3(0,1,0),vel:V3(),faction:'player',kind:'troop',hp:100,maxHp:100};
Object.assign(G,{flags:{},zone:'city',mode:'foot',story:1,player,cargo:{},credits:0,heat:0,ents:[],handles:[],time:1,slow:1,prologueActive:false,safe:false,quality:0,places:[]});
G.api={save(){saves++;},placeAt:()=>place,interact(o){const h={...o,pos:o.pos.clone(),remove(){const i=G.handles.indexOf(h);if(i>=0)G.handles.splice(i,1);}};G.handles.push(h);return h;}};
R.rpgLoad(undefined);J.journalLoad(undefined);
const kill=e=>{const prior=Math.random;Math.random=()=>0;try{e.hit(1e6,player);}finally{Math.random=prior;}assert.equal(e.alive,false);};
const body=e=>L.corpseBodies().find(b=>b.entity===e);
const open=b=>{player.pos.copy(b.handle.pos);dialog=null;b.handle.f();assert.equal(dialog?.name,b.record.name);return dialog;};
const choose=(t)=>{const o=dialog.opts.find(q=>q.t===t);assert.ok(o,t);o.f?.();return o;};
const round=()=>upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,flags:G.flags})),{}).flags;
const key=corpseKey('person','broken-compass-patrol',0);
assert.equal(key,'person:broken-compass-patrol:0');
assert.equal(corpseKey('person','../../bad',0),null);
assert.deepEqual(cleanCorpseLoot({'bad':{drops:[]}}),{});
// Full pack and hold: not even the old medkit stack can accept another unit.
R.addItem('medkit',3);while(R.give('work_coat')){}
G.cargo={scrap:R.holdSize()};
let e=C.spawnTroops('trooper','dominion',[{x:0,y:0,z:0}],{corpseKey:'broken-compass-patrol'})[0];
const balance=G.credits,inv=R.rpgState().inventory.length,cargo=G.cargo.scrap,pack=R.itemCount('medkit');
kill(e);let b=body(e);assert.ok(b&&b.handle&&b.entity.group.parent===roots.city);
assert.equal(b.key,key);assert.ok(b.record.drops.some(d=>d.kind==='material')&&b.record.drops.some(d=>d.kind==='gear')&&b.record.drops.some(d=>d.kind==='item'));
assert.equal(G.credits,balance+15);assert.equal(R.rpgState().inventory.length,inv);assert.equal(G.cargo.scrap,cargo);assert.equal(R.itemCount('medkit'),pack);
const pending=structuredClone(b.record.drops);
open(b);choose('Take all');assert.deepEqual(b.record.drops,pending,'full pack/hold leaves exact contents');
const stale=dialog.opts.find(o=>o.t==='Take all');player.pos.x+=50;stale.f();assert.deepEqual(b.record.drops,pending,'remote callback cannot transfer');
C.removeEnts([e]);assert.ok(!G.ents.includes(e)&&e.group.parent===roots.city&&G.handles.includes(b.handle),'actual mission bag cleanup retains only fallen visual and prompt');
G.cargo.scrap--;R.rpgState().inventory.pop();
open(b);choose('Take all');assert.equal(G.cargo.scrap,cargo);assert.equal(R.rpgState().inventory.length,inv);
assert.deepEqual(b.record.drops,[pending.find(d=>d.kind==='item')],'only blocked pack item remains');
const frozen=round();assert.deepEqual(frozen.corpseLoot[key],b.record);
C.clearZone();assert.equal(L.corpseBodies().length,0);assert.equal(G.handles.length,0);assert.equal(e.group.parent,null);
G.flags=frozen;G.story=2;player.pos.set(0,1,0);G.time+=1;L.updateCorpseBodies();
b=L.corpseBodies().find(x=>x.key===key);assert.ok(b&&b.entity.group.parent===roots.city&&!G.ents.includes(b.entity),'unclaimed authored person body restored without live mission enemy');
R.takeItem('medkit',1);open(b);const finalTake=choose('Take all');assert.equal(R.itemCount('medkit'),pack);finalTake.f();assert.equal(R.itemCount('medkit'),pack,'stale old menu callback cannot repeat transfer');assert.deepEqual(b.record.drops,[]);
const after=R.itemCount('medkit');open(b);assert.ok(!dialog.opts.some(o=>o.t==='Take all'));assert.equal(R.itemCount('medkit'),after);
assert.deepEqual(round().corpseLoot[key].drops,[],'claimed tombstone persists');
e=C.spawnTroops('trooper','dominion',[{x:0,y:0,z:0}],{corpseKey:'broken-compass-patrol'})[0];kill(e);
assert.deepEqual(body(e).record.drops,[],'same authored death never rerolls loot');
C.clearZone();
// Actual underworld wildlife lifecycle with deterministic den selection in a
// fixture-local place, not a replacement for ordinary browser route.
const nodes=Array.from({length:8},(_,i)=>[i*50,0,0]),links=nodes.map((_,i)=>[(i+1)%nodes.length]);
place={id:'footings',seed:7,nodes,links,spots:{},pads:[],lamps:[]};
G.time+=1;W.updateWildlife(.6);let h=W.hounds()[0];assert.ok(h);
kill(h);let hb=body(h);assert.ok(hb&&hb.key.startsWith('hound:footings:'));assert.deepEqual(hb.record.drops,[{kind:'item',id:'drainhound_hide',n:1}]);assert.equal(R.itemCount('drainhound_hide'),0);
const hkey=hb.key,oldGroup=h.group;
place=null;W.updateWildlife(.6);assert.equal(oldGroup.parent,null);
place={id:'footings',seed:7,nodes,links,spots:{},pads:[],lamps:[]};W.updateWildlife(.6);
hb=L.corpseBodies().find(x=>x.key===hkey);assert.ok(hb&&!hb.entity.alive,'unclaimed actual den body restored on revisit');
R.rpgState().inventory.pop();open(hb);choose('Take all');assert.equal(R.itemCount('drainhound_hide'),1);assert.deepEqual(hb.record.drops,[]);
// Actual Format-2 stow/upgrade/unstow moves this newly registered PARTS row
// once and restores the exact pack item alongside the claimed den tombstone.
const stored=stow({v:2,story:G.story,flags:G.flags,rpgx:{rpg:R.rpgSave()}});
assert.equal(stored.flags.ext.bag.filter(x=>x.id==='drainhound_hide').reduce((n,x)=>n+x.n,0),1);
assert.ok(!stored.rpgx.rpg.bag.some(x=>x.id==='drainhound_hide'));
const restoredSave=upgrade(JSON.parse(JSON.stringify(stored)),{});
unstow(restoredSave,R.CAP,e=>R.def(e?.id)?.kind!=='quest');
G.flags=restoredSave.flags;R.rpgLoad(restoredSave.rpgx.rpg);
assert.equal(R.itemCount('drainhound_hide'),1);assert.deepEqual(G.flags.corpseLoot[hkey].drops,[]);

place=null;W.updateWildlife(.6);place={id:'footings',seed:7,nodes,links,spots:{},pads:[],lamps:[]};W.updateWildlife(.6);
h=W.hounds().find(q=>q.corpseKey===hkey);assert.ok(h,'claimed den still has normal living respawn');kill(h);assert.deepEqual(body(h).record.drops,[]);assert.equal(R.itemCount('drainhound_hide'),1);
place=null;W.updateWildlife(.6);C.clearZone();
assert.equal(G.handles.length,0);assert.ok(saves>0);
// Mission teardown of an actual airborne casualty cannot leave a floating
// handle: it descends through the existing collision mover, no horizontal drift.
const releaseFloor=setFloor('city',()=>0);
const falling=C.spawnTroops('thug','pirate',[{x:2,y:5,z:3}])[0];
falling.b.ground=false;falling.b.v.set(3,-1,2);kill(falling);
let fb=body(falling);assert.ok(fb&&!fb.handle);C.removeEnts([falling]);
for(let i=0;i<70&&!falling.b.ground;i++)L.updateCorpseBodies(.05);
fb=body(falling);assert.ok(falling.b.ground&&fb?.handle);assert.equal(falling.b.p.x,2);assert.equal(falling.b.p.z,3);assert.ok(Math.abs(falling.b.p.y)<.1);
C.clearZone();releaseFloor();

// The neighbourhood watch is an actual G.ents rebel/civil troop in territory.js,
// unlike ordinary instanced pedestrians that only fall and are replaced.
R.rpgState().align=0;R.rpgState().standing.traders=0;G.heat=0;
const civil=C.spawnTroops('rebel','civil',[{x:0,y:0,z:0}])[0];civil.name='Neighbourhood watch';
const civBefore={credits:G.credits,xp:R.rpgState().xp,cargo:{...G.cargo},count:R.rpgState().inventory.length,kills:G.kills||0};
kill(civil);const cb=body(civil);assert.ok(cb&&cb.handle&&civil.group.parent===roots.city);
assert.deepEqual(cb.record.drops,[]);assert.equal(G.credits,civBefore.credits);assert.equal(R.rpgState().xp,civBefore.xp);
assert.deepEqual(G.cargo,civBefore.cargo);assert.equal(R.rpgState().inventory.length,civBefore.count);assert.equal(G.kills,civBefore.kills+1);
assert.equal(R.rpgState().align,-10);assert.equal(R.rpgState().standing.traders,-6);assert.equal(G.heat,1.5);
open(cb);assert.ok(!dialog.opts.some(o=>o.t==='Take all'));C.removeEnts([civil]);assert.ok(civil.group.parent===roots.city);
const protectedActor=C.spawnTroops('trooper','kindling',[{x:0,y:0,z:0}])[0];kill(protectedActor);assert.equal(body(protectedActor),undefined,'excluded faction does not generate corpse contents');
G.prologueActive=true;const historical=C.spawnTroops('trooper','dominion',[{x:0,y:0,z:0}])[0];historical.prologue=true;kill(historical);assert.equal(body(historical),undefined);G.prologueActive=false;C.clearZone();
for(let i=0;i<30;i++){const q=C.spawnTroops('thug','pirate',[{x:i,y:0,z:0}])[0];const old=Math.random;Math.random=()=>.999;try{q.hit(1e6,player);}finally{Math.random=old;}}
assert.equal(L.corpseBodies().length,L.MAX_CORPSE_BODIES);assert.equal(G.handles.length,L.MAX_CORPSE_BODIES);C.clearZone();assert.equal(G.handles.length,0);assert.equal(L.corpseBodies().length,0);
const K=await imp('merchants.js'),Commerce=await imp('commerce.js'),hide=R.def('drainhound_hide');
assert.equal(hide.acquisition,'corpse loot');assert.equal(hide.value,24);assert.deepEqual(hide.tags,[]);
assert.equal(K.stockedSomewhere('drainhound_hide'),false);
const beforeSale=G.credits,receipt=Commerce.sell('grist',{item:'drainhound_hide'},1);
assert.ok(receipt.ok&&receipt.total>0&&receipt.total<=Math.floor(hide.value*1.15),'normal merchant buys the recovered hide');
assert.equal(G.credits,beforeSale+receipt.total);assert.equal(R.itemCount('drainhound_hide'),0);
assert.deepEqual(G.flags.corpseLoot[hkey].drops,[],'ordinary sale never reopens the claimed den');
console.log('corpse native PASS: actual person/beast death, no auto transfer, full hold/pack, stale action, mission cleanup, stored partial/claimed, native den reentry and no duplicate');
