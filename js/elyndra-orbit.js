import { acquireRegional } from './asset-library.js';
import { ELYNDRA_VARIANTS } from './regional-asset-variants.js';
import { orbitDressing } from './orbit-dressing.js';
// Elyndra's independent orbit uses the common facility, chart and orbit operation interfaces.
import { G, THREE, V3, Kit } from './core.js';
import { zoneRoot, addProvider } from './world.js';
import { buildCapital } from './capitals.js';
import { registerOrbit } from './universe.js';
import { makeDockPlace, chartFacility } from './orbit-facilities.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { registerMerchant } from './merchants.js';
import { CENTER,EORBIT } from './elyndra-data.js';
const at=(x,y,z)=>[CENTER[0]+x,CENTER[1]+y,CENTER[2]+z];
const assets={}, details={}, root=zoneRoot(EORBIT);
const defs=[{id:'open-water-station',name:'Open Water Observatory',p:at(-2000,800,6900),type:'tender',blurb:'Public ocean-observation station, merchant counter and survey fleet dock.'},{id:'chart-assembly',name:'Chart Assembly',p:at(4200,-400,8500),type:'tender',blurb:'Independent survey archive and civilian supply depot.'}];
for(const d of defs)registerMerchant({id:d.id+'-supply',name:d.name+' Supply',spec:'orbital',place:d.id,zone:EORBIT,world:'elyndra',spot:[d.p[0]+8,d.p[1]-49,d.p[2]-59],faction:'traders',purse:1400,buys:['material','utility','component','salvage'],stock:[['repair_kit',5],['shield_cell',3],['boost_charge',4],['circuit',6]],services:['repair','craft']});
const survey=createOrbitalOperations({zone:EORBIT,dock:defs[0].id,desk:defs[0].name,counter:p=>V3(p.pos.x-10,p.y,p.pos.z+25),peaceful:true,contract:{id:'ocean-drift',title:'Ocean Drift',name:'Released sensor canister',p:at(-3700,700,9800)},sites:[{id:'cloud-reading',name:'Cloud Reading',p:at(2500,750,7800),verb:'Read the Cloud Reading',xp:45,discovery:'Wind records from the most recent passage; one instrument is out of calibration.'},{id:'reef-lens',name:'Reef Lens',p:at(-1800,-800,11400),verb:'Read the Reef Lens',xp:45,discovery:'Seafloor charts, published with vulnerable habitat coordinates withheld.'}],reward:{credits:540,xp:90,faction:'traders',standing:2},briefing:'A sensor canister drifted off the survey lane. Return its reading, not an interpretation.'});
// Original monitoring skiffs are small, distant civilian scenery alongside
// research facilities, never flight-controlled craft or dockable chart points.
export const ELYNDRA_ORBIT_MODELS=Object.freeze([
 {id:'elyndra-monitoring-skiff',at:[CENTER[0]-2650,CENTER[2]+6650],y:CENTER[1]+960,turn:1,range:1500,solid:false},
 {id:'elyndra-monitoring-skiff',at:[CENTER[0]+4800,CENTER[2]+8750],y:CENTER[1]-260,turn:3,range:1500,solid:false},
 {id:'cargo-tug',at:[CENTER[0]+4850,CENTER[2]+8250],y:CENTER[1]-240,turn:3,range:2100}
]);
export function registerElyndraOrbit(globe){
 let mounted=false,handles=[],traffic=[],next=0;
 const dressing=orbitDressing(EORBIT,ELYNDRA_ORBIT_MODELS,{acquire:acquireRegional(ELYNDRA_VARIANTS)});
 function init({linkNodes}={}){if(Object.keys(assets).length)return;
 for(const d of defs){const b=buildCapital(d.type),pos=V3(...d.p),g=new THREE.Group();g.position.copy(pos);g.add(b.fore,b.aft);root.add(g);
 const k=new Kit();for(const s of [-1,1]){k.box(s*126,18,-55,5,58,116,0x728b86);for(let j=0;j<5;j++)k.box(s*126,20+j*8,-55,6,1,118,0x77c9c2);}
 g.add(k.build({cast:false,receive:false}));const boxes=b.boxes.map(q=>({...q,x0:q.x0+pos.x,x1:q.x1+pos.x,y0:q.y0+pos.y,y1:q.y1+pos.y,z0:q.z0+pos.z,z1:q.z1+pos.z}));
 // The existing station mouth emitters hold a pedestrian-only field, as
 // at the other native orbital docks. Vehicle collision ignores foot boxes.
 const [mx,,mz]=b.dock.mouth,fy=b.dock.floorY;
 boxes.push({x0:pos.x+mx-44,x1:pos.x+mx+44,y0:pos.y+fy-1,y1:pos.y+fy+27,z0:pos.z+mz,z1:pos.z+mz+1.4,foot:true});
 for(const s of [-1,1])boxes.push({x0:pos.x+s*126-3,x1:pos.x+s*126+3,y0:pos.y-11,y1:pos.y+47,z0:pos.z-113,z1:pos.z+3});
 const c=assets[d.id]={id:d.id,name:d.name,type:d.type,faction:'civil',pos,group:g,fore:b.fore,aft:b.aft,dock:b.dock,boxes,r:230,defs:[],subs:[],alive:true,dying:0};
 const pl=makeDockPlace(EORBIT,d.id,c,d,{folk:0,lampColor:0x8ae3d5}); pl.links=linkNodes?linkNodes(pl.nodes,boxes,90):[];G.places.push(pl);details[d.id]=pl;
 addProvider(EORBIT,(x,z,r,out)=>{if(Math.abs(x-pos.x)<220+r&&Math.abs(z-pos.z)<250+r)out.push(...boxes);});
 }}
 function load(){if(mounted)return;mounted=true;root.add(globe);survey.load();dressing.load();for(const d of defs){const pl=details[d.id],p=V3(pl.pos.x+8,pl.y,pl.pos.z-59);handles.push(G.api.interact({zone:EORBIT,footOnly:true,pos:p,r:3.4,label:'Browse '+d.name+' Supply',f:()=>{if(G.api.dockedAt()===d.id)G.api.shop(d.id+'-supply');}}));}}
 function unload(){if(!mounted)return;mounted=false;globe.removeFromParent();survey.unload();dressing.unload();handles.forEach(h=>h.remove());handles=[];if(traffic.length)G.api.removeEnts(traffic);traffic=[];next=0;}
 function ambient(p,civ){if(G.prologueActive||civ.length>=4)return;traffic=traffic.filter(e=>e.alive&&G.ents.includes(e)&&!e.arrived);if(traffic.length>=4)return;const d=defs.find(q=>p.distanceToSquared(V3(...q.p))<2700**2);if(!d)return;const i=next++%2,source=V3(...d.p).add(V3(i?2100:-2100,450,830)),target=V3(...d.p).add(V3(i?-2300:2300,450,830));traffic.push(...G.api.spawnShips(i?'shuttle':'freighter','civil',1,source,{spread:0,dest:target,passive:true,name:i?'Survey shuttle':'Oceanographic tender',face:target}));}
 registerOrbit({zone:EORBIT,name:'Elyndra orbit',chartTitle:'Space above Elyndra',clearHeat:true,init,load,unload,refresh(){survey.refresh();if(traffic.length)G.api.removeEnts(traffic);traffic=[];},ambient,capitals:()=>assets,update(_dt,cam){for(const c of Object.values(assets))c.group.visible=!cam||cam.distanceToSquared(c.pos)<4400**2;survey.update();dressing.update(_dt,cam);},operations:{marker:()=>survey.marker()},chart:()=>({places:[...defs.map(d=>chartFacility(d.id,assets[d.id],d)).filter(Boolean),...survey.chart()],geo:{lanes:[defs.map(d=>[d.p[0],d.p[2]])]}})});
}
