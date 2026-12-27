// No production corridor is mounted. Exact deck contact and support using the
// same road strips that would be rendered; tests the real walking/drive paths.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const {G,V3,THREE}=await import('../js/core.js');
const W=await import('../js/world.js');
const {roadPlan,roadHeight}=await import('../js/road.js');
const {bridgeCollider}=await import('../js/bridge-collision.js');
const {registerGround,makeGround,driveGround}=await import('../js/ground.js');
G.zone='bridge-test';G.vehicles=[];
const plan=roadPlan([[-20,10,0],[0,12,0],[20,14,0]],{halfWidth:5,maxStep:2});
const deck=bridgeCollider(plan),remove=W.addDeck(G.zone,deck);
assert.equal(W.groundAt(0,30,0),12);
assert.equal(W.groundAt(0,10,0),-Infinity,'no snapping to a bridge above the query');
assert.equal(W.groundAt(0,30,6),-Infinity,'nothing beyond actual road width');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} ≠ ${b}`);
near(W.raycast(V3(0,20,0),V3(0,-1,0),30),8);
near(W.raycast(V3(0,0,0),V3(0,1,0),30),11.5);
near(W.raycast(V3(0,11.8,10),V3(0,0,-1),30),5);
assert.equal(W.raycast(V3(0,10,6),V3(0,1,0),30),Infinity);
const shipAbove=V3(0,12.2,0),shipBelow=V3(0,11.2,0);
assert.ok(W.pushOut(shipAbove,.6).n.y>.9&&shipAbove.y>12.5);
assert.ok(W.pushOut(shipBelow,.6).n.y<-.9&&shipBelow.y<11);
const body={p:V3(-18,10.2,0),v:V3(5,-.2,0),w:.35,h:1.8,ground:true};
for(let i=0;i<130;i++){body.v.set(5,-.2,0);W.moveBody(body,.05);near(body.p.y,roadHeight(plan,body.p.x,body.p.z));}
assert.ok(body.p.x>14&&body.ground);
for(let i=0;i<80;i++){body.v.set(-5,-.2,0);W.moveBody(body,.05);near(body.p.y,roadHeight(plan,body.p.x,body.p.z));}
const under={p:V3(0,8,0),v:V3(0,3,0),w:.35,h:1.8,ground:false};
for(let i=0;i<30;i++){under.v.y=3;W.moveBody(under,.05);}
assert.ok(under.p.y+under.h<=11.5+.001,'underside stops upward walking body');
const side={p:V3(0,10.5,5.6),v:V3(0,0,-3),w:.35,h:1.8,ground:false};
for(let i=0;i<10;i++){side.v.z=-3;W.moveBody(side,.05);}
assert.ok(side.p.z>=5,'body cannot push laterally through raised slab');
registerGround(G.zone,'bridge-car',{spec:{r:1.6,half:[.6,1],rest:.8,cam:5,seatY:1,max:10,boost:14,boostTime:4,turn:2,space:false,bodyHeight:2},build:()=>({group:new THREE.Group()}),support:deck.support,maxRise:.6,maxDrop:.6});
const rover=makeGround('bridge-car',G.zone,V3(-18,11,0),-Math.PI/2);rover.parked=false;
for(let i=0;i<500;i++)driveGround(rover,.05,{throttle:1});
assert.ok(rover.pos.x>15&&rover.pos.x<20,'ground vehicle climbs the ramp and stops before unsupported edge');
near(rover.pos.y,roadHeight(plan,rover.pos.x,rover.pos.z)+rover.D.rest);
remove();assert.equal(W.groundAt(0,30,0),-Infinity);
const remove2=W.addDeck(G.zone,deck);remove();assert.equal(W.groundAt(0,30,0),12,'stale removal cannot erase a later registration');remove2();
console.log('ok    precise bridge support, upward/downward walking, underside, ray/sphere collision, driveway and edge stop, cleanup');
