// Production Veyra geometry and the genuine dynamic-berth lifecycle, no
// rendered-input or physical-device claim. Uses the existing native provider.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>ctx,style:{}})},matchMedia:()=>({matches:false}),addEventListener:noop});
const {G,V3}=await import('../js/core.js'),S=await import('../js/space.js'),C=await import('../js/capitals.js'),O=await import('../js/orbit-facilities.js'),K=await import('../js/crowd.js'),W=await import('../js/world.js'),M=await import('../js/open-muster.js');
const {registerOrbit,savedPlace}=await import('../js/universe.js'),{upgrade,stow}=await import('../js/saves.js'),{VEH}=await import('../js/ships.js');
registerOrbit({zone:'space',capitals:()=>S.caps,dockPolicy:(pl,state)=>({ok:pl.cap.faction!=='dominion'||!!state.flags.gensDead})});
S.buildSpace();M.configureWritRuntime({C,S,O,K,W});let dock=null;
Object.assign(G,{places:[],zone:'city',mode:'foot',prologueActive:false,story:2,joined:true,flags:{road:{way:'fee',end:'well',muster:{heard:1,looked:1}}},api:{dockedAt:()=>dock}});
assert.ok(M.sync('city'));assert.equal(S.caps.writ,undefined,'no off-world quest geometry');
G.zone='space';assert.ok(M.sync('space'));const first=S.caps.writ;assert.ok(first);assert.equal(first.group.parent,W.zoneRoot('space'));assert.equal(G.places.length,1);assert.equal(S.CAPS.writ.name,'The Writ');assert.equal(O.chartFacility('writ',first,S.CAPS.writ).name,'The Writ');
assert.equal(O.dockDecision(G.places[0],G).ok,false,'unearned opening remains denied');
const reserve=()=>{const c=S.caps.writ,pl=G.places[0];for(const other of Object.values(S.caps))if(other!==c)assert.ok(other.pos.distanceTo(c.pos)>other.r+c.r+1000,'safe separation from '+other.name);for(const pad of pl.pads)assert.equal(W.groundAt(pad.x,pad.y+2,pad.z),pad.y);for(let z=pl.mouth.z+3;z<pl.mouth.z+220;z+=4)assert.ok(!W.solid(pl.mouth.x,pl.mouth.y,z,3,3).some(b=>!b.foot),'clear docking lane');};reserve();
for(let i=0;i<4;i++)assert.ok(M.sync());assert.equal(S.caps.writ,first);assert.equal(G.places.length,1);
let disposed=0;first.group.traverse(o=>o.geometry?.addEventListener('dispose',()=>disposed++));
Object.assign(G.flags.road.muster,{ready:1,broken:1});assert.ok(M.sync());assert.notEqual(S.caps.writ,first);assert.ok(disposed>0);assert.equal(first.group.parent,null);assert.ok(O.dockDecision(G.places[0],G).ok,'earned Writ boarding without changing main campaign generator flags');
assert.equal(G.flags.gensDead,undefined);assert.equal(M.musterSpent('road_muster'),true);assert.equal(M.musterSpent('road_bridge'),false);assert.equal(M.musterSpent('road_seals'),false);
dock='writ';const broken=S.caps.writ;G.flags.road.muster.end='tow';assert.ok(M.sync());assert.equal(S.caps.writ,broken,'do not pull deck from beneath the player');
G.mode='fly';G.veh={pos:broken.pos.clone()};dock=null;assert.ok(M.sync());assert.equal(S.caps.writ,broken,'let departing craft clear deck before tow');G.veh.pos.add(V3(0,0,1600));assert.ok(M.sync());assert.notEqual(S.caps.writ,broken);assert.deepEqual(S.caps.writ.pos.toArray(),M.POS.tow);reserve();assert.equal(M.musterSpent('road_bridge'),true);
G.zone='kharuun-orbit';assert.ok(M.sync(G.zone));assert.equal(G.places.length,0);assert.equal(S.caps.writ,undefined);assert.equal(S.CAPS.writ,undefined);
G.zone='space';assert.ok(M.sync(G.zone));assert.equal(G.places.length,1);reserve();
// A lost/unknown record may not resurrect a hull; known saved recovery restores
// the authored destination, without forcing the player into a new story step.
const stored=upgrade(JSON.parse(JSON.stringify(stow({v:2,story:2,credits:1400,last:'writ',lastZone:'space',flags:G.flags}))),VEH);
assert.equal(stored.flags.road.muster.end,'tow');G.flags=stored.flags;G.zone='city';G.mode='foot';dock=null;assert.ok(M.sync('space',true));assert.equal(savedPlace(G.places,stored.last,stored.lastZone).id,'writ');G.zone='space';assert.ok(M.sync(G.zone));assert.equal(G.places.length,1);
G.flags.road.muster.end='trade';dock='writ';assert.ok(M.sync());assert.ok(S.caps.writ);G.zone='city';dock=null;assert.ok(M.sync('city'));assert.equal(S.caps.writ,undefined);
assert.ok(M.sync('space',true));G.zone='space';assert.ok(M.sync('space'));assert.ok(savedPlace(G.places,'writ','space'),'returned ship supports last-berth recovery before player placement');dock='writ';assert.ok(M.sync());const returned=S.caps.writ;G.mode='fly';dock=null;G.veh={pos:returned.pos.clone()};assert.ok(M.sync());assert.equal(S.caps.writ,returned);G.veh.pos.add(V3(0,0,1500));assert.ok(M.sync());assert.equal(S.caps.writ,undefined);assert.equal(G.places.length,0);
const bad=upgrade({v:2,story:2,flags:{road:{way:'fee',end:'well',muster:{heard:'yes',end:'bad',ans:{hadda:'yes',unknown:'yes'},plan:'told',broken:[]}}}},VEH);assert.deepEqual(bad.flags.road,{way:'fee',end:'well',muster:{ans:{hadda:'yes'},plan:'told'}});assert.equal(upgrade({v:2,story:2,flags:{road:'bad'}},VEH).flags.road,undefined);
console.log('PASS Writ native model, real chart/dock/lane, single mounted berth, all outcome recovery incl returned ship, off-world disposal, optional Format-2 and spent guards');
