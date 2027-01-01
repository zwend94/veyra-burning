import assert from 'node:assert/strict';
import './node-dom.mjs';
const {THREE}=await import('../js/core.js'),{registerPlanet,registerOrbit}=await import('../js/universe.js');
const {createCapitalWalkingView,walkingViewEligible}=await import('../js/capital-walking-view.js');
const scene=new THREE.Scene(),node=name=>{const g=new THREE.Group();g.name=name;return g;};
const register=(zone,id,col,position)=>{registerOrbit({zone,name:zone});registerPlanet({id,zone:id,orbit:zone,celestial:{position:new THREE.Vector3(...position),radius:2000,air:[.4,.6,.8],dusk:[.9,.5,.3],glow:[.8,.5,.2],paint(x,y,z,c){c.setHex(col);return y<0?.1:0;}}});};
register('fixture-orbit-a','fixture-world-a',0x396e9e,[0,0,-12000]);register('fixture-orbit-b','fixture-world-b',0xd9bb88,[18000,0,0]);registerOrbit({zone:'fixture-no-planet',name:'No body registered'});
const camera=new THREE.PerspectiveCamera(62,1,.3,130000),orbitRoot=node('orbit'),celestial=node('live celestial group'),sky=node('detailed existing starfield'),fx=node('global local effects'),crowd=node('local crowd'),player=node('player');scene.add(orbitRoot,celestial,sky,fx,crowd,player,camera);
const ship=node('owned berth'),fleet=node('external fleet'),planet=node('live planetary globe'),station=node('free station'),parked=node('parked craft'),otherCraft=node('off deck craft'),localTroop=node('hostile boarder'),otherTroop=node('other interior actor'),oldHidden=node('already hidden'),retained=node('retained local service');oldHidden.visible=false;
orbitRoot.add(ship,fleet,planet,station,parked,otherCraft,localTroop,otherTroop,oldHidden,retained);
let berth={id:'sentinel',cap:{group:ship},pl:{zone:'fixture-orbit-a'}},state={zone:'fixture-orbit-a',mode:'foot',flags:{owned:{sentinel:true}},vehicles:[{group:parked,carried:true},{group:otherCraft,carried:false}],ents:[{kind:'troop',zone:'fixture-orbit-a',group:localTroop,local:true},{kind:'troop',zone:'fixture-orbit-a',group:otherTroop,local:false}]};
const deck={aboard:true,free:false,berth,carries:v=>v.carried};
const scope={state,deck,berth,orbitRoot,camera,liveCelestial:celestial,helmActive:false,historical:false,preserve:[retained],localActor:e=>e.local};
const view=createCapitalWalkingView({scene}),visible=()=>[...orbitRoot.children,celestial,sky,fx,crowd,player].map(o=>[o.name,o.visible]),before=visible(),ledger=JSON.stringify(state.flags),vehicleRefs=[...state.vehicles],entRefs=[...state.ents];
assert.ok(walkingViewEligible(scope));
for(const changes of [{helmActive:true},{historical:true},{berth:null},{orbitRoot:node('foreign')}])assert.equal(walkingViewEligible({...scope,...changes}),false);
for(const changes of [{mode:'fly'},{mode:'auto'},{mode:'cine'},{crossing:true},{skip:{}},{prologueActive:true},{zone:'unrelated'}])assert.equal(walkingViewEligible({...scope,state:{...state,...changes}}),false);
for(const changes of [{aboard:false},{free:true},{berth:null}])assert.equal(walkingViewEligible({...scope,deck:{...deck,...changes}}),false);
let proxy,disposed={geometry:0,texture:0,material:0};
const inspect=()=>{
 assert.ok(ship.visible&&parked.visible&&localTroop.visible&&retained.visible,'owned hull, parked craft, boarding actor and local service stay visible');
 assert.ok(!fleet.visible&&!planet.visible&&!station.visible&&!otherCraft.visible&&!otherTroop.visible&&!celestial.visible&&!oldHidden.visible,'only external render groups hidden');
 assert.ok(sky.visible&&fx.visible&&crowd.visible&&player.visible,'local sky, effects, crew and player untouched');
 const p=scene.getObjectByName('capital walking planet preview');assert.ok(p?.visible);assert.ok(p.material.depthTest&&!p.material.depthWrite);assert.equal(p.material.uniforms.uMap.value.image.width,192);assert.equal(p.material.uniforms.uMap.value.image.height,96);assert.ok(p.position.z<0);
 if(!proxy){proxy=p;proxy.geometry.addEventListener('dispose',()=>disposed.geometry++);proxy.material.addEventListener('dispose',()=>disposed.material++);proxy.material.uniforms.uMap.value.addEventListener('dispose',()=>disposed.texture++);}else assert.equal(p,proxy,'repeated walking renders reuse the single proxy');
 return 'rendered';
};
assert.equal(view.draw(scope,inspect),'rendered');assert.deepEqual(visible(),before);assert.equal(proxy.visible,false);assert.deepEqual(view.stats(),{active:true,hidden:6,body:'fixture-world-a',textureBytes:73728,triangles:960});
for(let i=0;i<24;i++)view.draw(scope,inspect);assert.deepEqual(disposed,{geometry:0,texture:0,material:0});
assert.throws(()=>view.draw(scope,()=>{inspect();throw Error('renderer failure');}),/renderer failure/);assert.deepEqual(visible(),before);assert.equal(proxy.visible,false);
view.draw({...scope,helmActive:true},()=>{assert.deepEqual(visible(),before);assert.equal(proxy.visible,false);});assert.equal(view.stats().active,false);view.draw(scope,inspect);
assert.equal(JSON.stringify(state.flags),ledger);assert.deepEqual(state.vehicles,vehicleRefs);assert.deepEqual(state.ents,entRefs);assert.equal(parked.parent,orbitRoot);
// Switching to a different owned berth in the same orbit retains the capped
// preview, but retains the current hull, not the retired one.
const nextShip=node('new active berth');orbitRoot.add(nextShip);const next={id:'horizon',cap:{group:nextShip},pl:{zone:state.zone}};deck.berth=next;view.draw({...scope,berth:next},()=>{assert.ok(nextShip.visible&&!ship.visible);assert.equal(scene.getObjectByName(proxy.name),proxy);});deck.berth=berth;
view.draw({...scope,state:{...state,mode:'fly'}},()=>{assert.ok(fleet.visible&&planet.visible&&celestial.visible);assert.equal(scene.getObjectByName(proxy.name),undefined);});assert.deepEqual(disposed,{geometry:1,texture:1,material:1});
// New orbit uses its registry data, and releases the previous owned proxy.
state.zone=berth.pl.zone='fixture-orbit-b';view.draw(scope,()=>{const p=scene.getObjectByName(proxy.name);assert.ok(p&&p!==proxy&&p.position.x>0);assert.equal(view.stats().body,'fixture-world-b');});assert.equal(scene.children.filter(o=>o.name===proxy.name).length,1);
state.zone=berth.pl.zone='fixture-no-planet';view.draw(scope,()=>{assert.ok(sky.visible&&!fleet.visible);assert.equal(scene.getObjectByName(proxy.name),undefined);});assert.equal(view.stats().body,null);view.dispose();view.dispose();assert.equal(scene.children.filter(o=>o.name===proxy.name).length,0);
// Failure to paint a new body must fall back to the existing sky and must not
// attempt an expensive failing construction on every animation frame.
state.zone=berth.pl.zone='fixture-orbit-a';let attempts=0;const failed=createCapitalWalkingView({scene,previewFactory(){attempts++;throw Error('unavailable paint');}});for(let i=0;i<8;i++)failed.draw(scope,()=>assert.ok(sky.visible&&!fleet.visible));assert.equal(attempts,1);failed.dispose();
console.log('PASS walking capital render isolation: ordinary foot guard, local crew/boarding/craft/FX, bounded shared body preview, five-state visibility restoration, helm/live bypass, exception rollback, orbit/dock transfer and exact disposal');
