// Registered planetary access: no runtime, persistence mutations or expansion imports.
import assert from 'node:assert/strict';
import {registerPlanet,registerOrbit,planetTransit,surfaceFor} from '../js/universe.js';
import {worldAccessTargets,planetWorldAccessKey,planetEntryDecision,worldAccessPreference,setWorldAccessMode,setWorldAccessOverride} from '../js/access.js';
import {chartTravel,chartDirections} from '../js/mapdata.js';
const point=(x,y,z)=>({x,y,z});
const worlds=[
 ['veyra','Veyra','city','space'],['kharuun','Kharuun','kharuun','kharuun-orbit'],
 ['elyndra','Elyndra','elyndra','elyndra-orbit'],['chandra','Chandra','chandra','chandra-orbit'],
 ['habes','Habes','habes','habes-orbit'],
];
for(const [id,name,zone,orbit] of worlds){
 registerOrbit({zone:orbit});
 registerPlanet({id,name,zone,orbit,center:point(0,0,0),entryRadius:100,orbitArrival:point(0,0,300),arrive(){},depart(){}});
}
const world=id=>surfaceFor(worlds.find(w=>w[0]===id)[2]);
const veyra=world('veyra'),kharuun=world('kharuun'),habes=world('habes');
assert.deepEqual(worldAccessTargets().map(t=>t.key),['feature:spindle-transit','campaign:convergence',...worlds.map(([id])=>'planet:'+id)]);
for(const [id,name,zone,orbit] of worlds){
 const p=surfaceFor(zone);
 assert.equal(planetWorldAccessKey(p),'planet:'+id);
 for(const [, , ,from] of worlds)if(from!==orbit){
  assert.equal(planetEntryDecision(undefined,from,p).ok,true);
  assert.equal(planetEntryDecision({mode:'campaign-progression'},from,p).ok,true,'no invented progression lock');
 }
}
const dev=setWorldAccessMode(undefined,'developer-override');
const locked=setWorldAccessOverride(dev,'planet:habes','locked');
assert.equal(planetEntryDecision(locked,'space',habes).ok,false);
assert.match(planetEntryDecision(locked,'space',habes).why,/Habes.*locked in World Access/);
const row={remote:true,dist:100000,accessWhy:planetEntryDecision(locked,'space',habes).why};
assert.equal(chartTravel(row,true,true),false);assert.match(chartDirections(row).steps[0],/Habes.*locked in World Access/);
assert.equal(chartTravel({...row,accessWhy:''},true,true),true);
assert.equal(planetEntryDecision(locked,'space',kharuun).ok,true,'only selected destination locked');
assert.equal(planetEntryDecision(locked,habes.orbit,veyra).ok,true,'leave current locked world');
assert.equal(planetTransit(habes.orbit,habes,'arrive').zone,habes.zone,'same-world descent remains valid');
assert.equal(planetTransit(habes.zone,habes,'depart').zone,habes.orbit,'local departure remains valid');
const open=setWorldAccessMode(locked,'open-world');
assert.equal(planetEntryDecision(open,'space',habes).ok,true);
assert.equal(worldAccessPreference(JSON.parse(JSON.stringify(open))).overrides['planet:habes'],'locked');
// Plot under open then change mode before commit: re-evaluate current settings on arrival.
assert.equal(planetEntryDecision(open,'space',habes).ok,true);
assert.equal(planetEntryDecision(setWorldAccessMode(open,'developer-override'),'space',habes).ok,false,'mode change during travel blocks incoming commit');
assert.equal(planetEntryDecision(setWorldAccessOverride(locked,'planet:habes','unlocked'),'space',habes).ok,true);
assert.equal(planetEntryDecision(setWorldAccessOverride(locked,'planet:habes',null),'space',habes).ok,true);
const historical=setWorldAccessOverride(dev,'planet:kharuun','locked');
assert.equal(planetEntryDecision(historical,'space',kharuun).ok,false);
assert.equal(planetEntryDecision(historical,'space',kharuun,{historical:true,historicalStage:'chart'}).ok,true);
assert.equal(planetEntryDecision(dev,'space',habes,{historical:true,historicalStage:'chart'}).ok,false);
assert.equal(planetEntryDecision(dev,'space',kharuun,{historical:true,historicalStage:'battle'}).ok,false);
assert.equal(planetEntryDecision(dev,'invalid-orbit',habes,{historical:true,historicalStage:'chart'}).ok,false);
assert.equal(planetEntryDecision(dev,'space',{...habes}).ok,false,'stale copied descriptor rejected');
assert.equal(planetEntryDecision(dev,habes.orbit,habes).ok,false,'remote route cannot be a local transition');
assert.equal(planetWorldAccessKey({id:'unregistered',zone:'unregistered',orbit:'space'}),null);
assert.deepEqual(worldAccessPreference({mode:'developer-override',overrides:{'planet:dormant':'unlocked','planet:habes':'bad'}}).overrides,{});
registerPlanet({id:'unreachable',name:'Unreachable',zone:'unreachable',orbit:'space',center:point(0,0,0),entryRadius:100,orbitArrival:point(0,0,150)});
assert.equal(planetWorldAccessKey(surfaceFor('unreachable')),null,'unsafe arrival geometry excluded');
registerPlanet({id:'habes',name:'Ambiguous',zone:'ambiguous',orbit:'space',center:point(0,0,0),entryRadius:100,orbitArrival:point(0,0,300)});
assert.equal(planetWorldAccessKey(habes),null,'duplicate stable IDs fail closed');
console.log('PASS registered five-world targets, open/campaign preservation, independent developer lock, historical safety, switch-before-arrival denial, no fake or unsafe entry and local egress');
