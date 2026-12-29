// Existing commerce transactions and Format-2 ownership, no browser shortcuts.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),C=await import('../js/commerce.js'),S=await import('../js/capital-state.js');
const {upgrade,stow}=await import('../js/saves.js'),{VEH}=await import('../js/ships.js');
const clone=o=>JSON.parse(JSON.stringify(o));
let dock=S.CAPITAL_BERTH;
const berth={id:S.CAPITAL_BERTH,zone:'space',cap:{alive:true,ownedHull:'wayfarer'}};
Object.assign(G,{mode:'foot',zone:'space',story:2,prologueActive:false,crossing:false,player:{alive:true},places:[berth],api:{dockedAt:()=>dock},credits:1234,ship:'kestrel',owned:['kestrel'],fleet:{kestrel:{wear:.4}},cargo:{ore:2},mods:[],flags:{capitalFleet:{active:'wayfarer',owned:{wayfarer:{owned:true},bastion:{owned:true}}},locker:{gear:[],bag:[]},homes:{own:[],gear:[],bag:[]}}});
R.rpgLoad(undefined);R.rpgState().bag=[];
const snap=()=>clone({rpg:G.rpg,flags:G.flags,credits:G.credits,cargo:G.cargo,ship:G.ship,fleet:G.fleet,owned:G.owned});
const fail=(from,to,ref,n=1)=>{const before=snap();assert.equal(C.transfer(from,to,ref,n).ok,false);assert.deepEqual(snap(),before);};
assert.equal(R.addItem('medkit',3),3);const coat=R.give('work_coat');assert.ok(coat);
const prior=clone(G.flags);assert.equal(C.capitalLocker().capacity,48);assert.deepEqual(G.flags,prior,'reading creates no locker state');
assert.equal(C.transfer('pack','capital',{item:'medkit'},2).ok,true);assert.equal(R.itemCount('medkit'),1);
assert.equal(C.transfer('pack','capital',{gear:coat.uid}).ok,true);assert.equal(C.capitalLocker().box.gear[0].uid,coat.uid);
assert.deepEqual(C.capitalLocker().box.bag,[{id:'medkit',n:2}]);assert.deepEqual(G.flags.locker,prior.locker);assert.deepEqual(G.flags.homes,prior.homes);assert.equal(G.credits,1234);assert.deepEqual(G.cargo,{ore:2});
for(const [obj,key,value] of [[G,'mode','fly'],[G.player,'alive',false],[G,'zone','elyndra-orbit'],[G,'prologueActive',true],[G,'crossing',true],[berth.cap,'ownedHull','bastion'],[berth.cap,'alive',false]]){const old=obj[key];obj[key]=value;assert.equal(C.capitalLocker(),null);fail('capital','pack',{item:'medkit'});fail('pack','capital',{item:'medkit'});obj[key]=old;}
dock='cinder';assert.equal(C.capitalLocker(),null);fail('capital','pack',{item:'medkit'});dock=S.CAPITAL_BERTH;
fail('capital','locker',{item:'medkit'});fail('stash','capital',{item:'medkit'});fail('pack','capital',{item:'ore'});fail('pack','capital',{item:'medkit'},2);
const dressed=R.give('work_coat');assert.ok(R.equip(dressed.uid));fail('pack','capital',{gear:dressed.uid});
let q=48-C.capitalLocker().box.gear.length-C.capitalLocker().box.bag.length;while(q-->0){const piece=R.give('work_coat');assert.ok(piece);assert.ok(C.transfer('pack','capital',{gear:piece.uid}).ok);}
assert.equal(C.capitalLocker().box.gear.length+C.capitalLocker().box.bag.length,48);const extra=R.give('work_coat');fail('pack','capital',{gear:extra.uid});
assert.ok(C.transfer('pack','capital',{item:'medkit'}).ok,'existing stack does not take another slot');assert.equal(C.capitalLocker().box.bag[0].n,3);
while(R.packRoom()>0)assert.ok(R.give('work_coat'));
fail('capital','pack',{gear:coat.uid});fail('capital','pack',{item:'medkit'});
R.rpgState().inventory=R.rpgState().inventory.filter(i=>i.uid===dressed.uid);assert.ok(C.transfer('capital','pack',{item:'medkit'},1).ok);
const wayfarer=clone(C.capitalLocker().box);dock='cinder';assert.ok(S.deployCapital(G,'bastion',{id:'cinder',zone:'space'}));assert.equal(C.capitalLocker(),null);dock=S.CAPITAL_BERTH;assert.equal(C.capitalLocker(),null,'old mounted hull cannot access new active locker');berth.cap.ownedHull='bastion';assert.equal(C.capitalLocker().capacity,40);assert.deepEqual(C.capitalLocker().box,{gear:[],bag:[]});
assert.ok(C.transfer('pack','capital',{item:'medkit'}).ok);assert.deepEqual(C.capitalLocker().box.bag,[{id:'medkit',n:1}]);
assert.ok(S.relocateCapital(G,'elyndra-orbit'));assert.equal(C.capitalLocker(),null);berth.zone=G.zone='elyndra-orbit';assert.equal(C.capitalLocker().box.bag[0].n,1);
const save=upgrade(clone(stow({...G,v:2,last:S.CAPITAL_BERTH,lastZone:'elyndra-orbit'})),VEH);assert.ok(save);assert.equal(save.v,2);assert.equal(save.last,S.CAPITAL_BERTH);assert.equal(save.lastZone,'elyndra-orbit');assert.equal(S.activeCapital(save),'bastion');assert.equal(S.capitalLocation(save),'elyndra-orbit');assert.deepEqual(save.flags.capitalLockers.wayfarer,wayfarer);assert.deepEqual(save.flags.capitalLockers.bastion.bag,[{id:'medkit',n:1}]);
assert.equal(upgrade({v:2,story:2,flags:{met:{}}},VEH).flags.capitalLockers,undefined);
const damaged=clone(save.flags);damaged.capitalLockers.sentinel={gear:[coat],bag:[{id:'medkit',n:999}]};damaged.capitalLockers.ghost={gear:[coat],bag:[]};damaged.capitalLockers.bastion.gear=[dressed,{},dressed];damaged.capitalLockers.bastion.bag=[{id:'medkit',n:100000},{id:'medkit',n:4},{id:'ore',n:9},{id:'no-such-item',n:1},{id:'medkit',n:-1}];
C.clean(damaged);assert.deepEqual(Object.keys(damaged.capitalLockers),['wayfarer','bastion']);assert.equal(damaged.capitalLockers.bastion.bag[0].n,9999);assert.equal(damaged.capitalLockers.bastion.bag.length,1);assert.equal(damaged.capitalLockers.bastion.gear.length,2);
const all=[...R.rpgState().inventory,...damaged.locker.gear,...Object.values(damaged.capitalLockers).flatMap(x=>x.gear)].map(g=>g.uid);assert.equal(new Set(all).size,all.length);
// Return by normal local deployment after the recorded voyage: old hull is not
// remotely accessible and its exact stored items remain intact when remounted.
assert.ok(S.relocateCapital(G,'space'));G.zone=berth.zone='space';dock='cinder';assert.ok(S.deployCapital(G,'wayfarer',{id:'cinder',zone:'space'}));berth.cap.ownedHull='wayfarer';dock=S.CAPITAL_BERTH;assert.deepEqual(C.capitalLocker().box,wayfarer);assert.equal(G.credits,1234);assert.deepEqual(G.cargo,{ore:2});
console.log('PASS per-owned-hull personal lockers: physical guard, atomic transfer, capacity, isolation, relocation, legacy/damaged Format-2 and UID safety');
