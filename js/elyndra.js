import {VILLAGE_ROUTE} from './elyndra-reef-village-data.js';
import {HARBOUR,HARBOUR_SPOTS,QUAY,CAUSEWAY} from './elyndra-harbour-data.js';
import {archipelagoHot,GEOGRAPHIC_SITES,GEOGRAPHIC_TRAILS} from './elyndra-archipelago.js';
import './elyndra-catalog.js';
import {shiftMap,compactMap,cinderPracticeMap,archipelagoMap,sidePoint,studyFor} from './elyndra-map-data.js';
import {paintElyndraBasins as orbitalPaint} from './elyndra-orbital-art.js';
import { createLocalGlobe } from './celestial-view.js';
// Content registration only. The surface story, people and activities arrive
// with elyndra-runtime.js on the first descent.
import {G,V3} from './core.js';
import {ui} from './ui.js';
import {groundAt} from './world.js';
import {registerPlanet} from './universe.js';
import {registerPlanetRuntime} from './planet-package.js';
import {ELYNDRA_SURFACE_VARIANTS} from './regional-asset-variants.js';
import {ELYNDRA_SURFACE_ASSET_IDS} from './elyndra-asset-catalog.js';
export {props,COASTAL_PROPS,CINDER_PROPS,CONSERVATION_PROPS,ELYNDRA_SURFACE_ASSET_IDS} from './elyndra-asset-catalog.js';
import {hotGround} from './elyndra-geography.js';
import {registerElyndraOrbit} from './elyndra-orbit.js';
import {ELYNDRA,EORBIT,TOP,RADIUS,CENTER,EDGE,REGIONS,groundHeight,padPoint,spawnPoint} from './elyndra-data.js';
const center=V3(...CENTER);
const paint=orbitalPaint;
function makeGlobe(quality){return createLocalGlobe(RADIUS,center,{paint,air:[.4,.78,.91],dusk:[.32,.64,.66],glow:[.5,.9,1.1]},quality);}
registerElyndraOrbit(makeGlobe);
const surface=registerPlanetRuntime(ELYNDRA,{
  modules:{
    runtime:s=>import(`./elyndra-runtime.js${s}`),
    scene:s=>import(`./elyndra-scene.js${s}`),
  },
  assets:ELYNDRA_SURFACE_ASSET_IDS,variants:ELYNDRA_SURFACE_VARIANTS,
});
// Commerce-only metadata on the existing -17 counter from buildElyndraScene.
// The established +17 market, scene geometry, collision and loading stay unchanged.
function mirroredMarket(r){
 const point=(z)=>({x:r.x-17,y:r.y,z:r.z+z});
 const themes=['general','food','salvage','medical','textile','general'];
 const names=['Scientific Supply','Tideway Provisions','Reef Salvage','Highland Field Clinic','Survey Workwear','Pressure Gallery Supplies'];
 return {anchor:'elyndraMirrorCounter',lot:r.act,slot:0,theme:themes[r.act],label:r.name+' '+names[r.act],front:point(-11.3),keeper:point(-15.3),door:point(-7.6)};
}
function regions(){return [...REGIONS.map(r=>({id:r.id,name:r.name,blurb:r.blurb,zone:ELYNDRA,x:r.x,y:r.y,z:r.z,pos:V3(r.x,r.y,r.z),pads:[V3(...padPoint(r))],spots:{spawn:V3(...spawnPoint(r))},nativeCounters:[mirroredMarket(r)],nodes:[],links:[],boxes:[],npcs:[],lamps:[],seed:200+r.act,...(r.id==='crownwater'?{contains:p=>p.y>0&&p.y<45&&((Math.abs(p.x)<166&&Math.abs(p.z)<164)||(p.x>80&&p.x<246&&Math.abs(p.z)<22)||(p.x>48&&p.x<145&&p.z>35&&p.z<118))}:{})})),{...HARBOUR,zone:ELYNDRA,pos:V3(HARBOUR.x,HARBOUR.y,HARBOUR.z),pads:[],home:'silent-basin',noTaxi:true,spots:{spawn:V3(...HARBOUR_SPOTS.arrival)},nodes:[],links:[],boxes:[],npcs:[],lamps:[],seed:207,contains:p=>p.y>0&&p.y<25&&p.x>=QUAY.x0&&p.x<=QUAY.x1&&p.z>=QUAY.z0&&p.z<=QUAY.z1}];}
let map;
function chart(){if(!map){const x0=-EDGE,z0=-EDGE,step=20,nx=EDGE*2/step,nz=nx,rgba=new Uint8ClampedArray(nx*nz*4);map={x0,z0,step,nx,nz,rgba,rows:0,bounds:[-EDGE,-EDGE,EDGE,EDGE]};map.fill=(ms=1e9)=>{const start=Date.now();for(;map.rows<nz&&Date.now()-start<ms;map.rows++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*step,z=z0+(map.rows+.5)*step,h=groundHeight(x,z),k=(map.rows*nx+i)*4;rgba.set(hotGround(x,z)?[236,116,55,255]:x<-620&&z>650&&h>0?[87,73,70,255]:h<0?[32,93,119,255]:h<9?[170,180,155,255]:h>125?[157,174,166,255]:[74,130,85,255],k);}return map.rows===nz;};}return{places:[...compactMap(),...shiftMap(),cinderPracticeMap(),...archipelagoMap(),...regions().map(r=>({...r,p:r.pos,layer:'surface',kind:'place'})),{id:'crownwater-quay',name:'Floating Observatory',x:219,y:8,z:0,p:V3(219,8,0),layer:'surface',kind:'place',noTaxi:true,blurb:'Follow the coastal promenade to this public offshore observation deck.'},{id:'crownwater-reading-hall',name:'Public Reading Hall',x:0,y:8,z:-57,p:V3(0,8,-57),layer:'surface',kind:'place',noTaxi:true,blurb:'A public academy annex for study and deliberation.'},{id:'shattered-coast-sorting-hall',name:'Public Sorting Hall',x:670,y:6,z:-493,p:V3(670,6,-493),layer:'surface',kind:'place',noTaxi:true,blurb:'The licence court sorts detached cargo without claiming the wreck.'},{id:'verdant-conservation-blind',name:'Conservation Blind',x:-622,y:16,z:-416,p:V3(-622,16,-416),layer:'surface',kind:'place',noTaxi:true,blurb:'A public field shelter overlooking the tidewing survey.'},{id:'skyroot-instrument-hall',name:'Highland Observation Chamber',x:42,y:90,z:-1026,p:V3(42,90,-1026),layer:'surface',kind:'place',noTaxi:true,blurb:'A walkable chamber beneath the elevated instruments.'},{id:'silent-basin-field-shelter',name:'Public Survey Shelter',x:-732,y:18,z:623,p:V3(-732,18,623),layer:'surface',kind:'place',noTaxi:true,blurb:'Modern records and reversible survey furniture outside the ancient stones.'},{id:'drowned-coastal-shelter',name:'Coastal Pressure Shelter',x:676,y:6,z:629,p:V3(676,6,629),layer:'surface',kind:'place',noTaxi:true,blurb:'A dry inspection and records shelter before the submerged gallery.'},...REGIONS.map(r=>{const p=V3(...sidePoint(r));return{id:r.id+'-study',name:'Field study: '+studyFor(r).title,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb:studyFor(r).evidence};})],geo:{ground:map,roads:[...GEOGRAPHIC_TRAILS,VILLAGE_ROUTE,{points:CAUSEWAY}].map(r=>r.points.map(p=>p.slice(0,2)))}};}
registerPlanet({id:ELYNDRA,name:'Elyndra',zone:ELYNDRA,orbit:EORBIT,top:TOP,terrain:groundHeight,flightHandles:false,localSky:true,center,entryRadius:RADIUS+500,point:center,skipRadius:RADIUS+900,orbitArrival:V3(CENTER[0],CENTER[1],CENTER[2]+RADIUS+1550),body:{x:center.x,z:center.z,r:RADIUS,color:'rgba(86,180,170,.5)'},celestial:{position:center,radius:RADIUS,air:[.4,.78,.91],dusk:[.32,.64,.66],glow:[.5,.9,1.1],paint},blurb:'Mountainous ocean world; skip to its orbit, then descend to Crownwater.',regions,chart,load:surface.load,unload:surface.unload,relight:(...a)=>surface.relight(...a)??1,refresh:surface.refresh,landable(x,z,h){return h>1&&!hotGround(x,z);},fence(p){if(!G.veh&&hotGround(p.x,p.z)){if(archipelagoHot(p.x,p.z)){const q=GEOGRAPHIC_SITES[3];p.set(q.x,q.y,q.z);ui.toast('The molten caldera is unsafe. Returned to the Cinder saddle watch.','info');}else{p.set(-700,18,673);ui.toast('The molten basin is unsafe. Returned to Cinder Steps.','info');}}if(!G.veh && groundAt(p.x,p.y+.6,p.z)<0 && !(Math.abs(p.x-730)<4 && p.z>=580&&p.z<=621)){const nearest=REGIONS.reduce((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)<Math.hypot(p.x-b.x,p.z-b.z)?a:b);p.set(...spawnPoint(nearest));ui.toast('Returned to the nearest safe quay.','info');}if(Math.abs(p.x)>EDGE)p.x=Math.sign(p.x)*EDGE;if(Math.abs(p.z)>EDGE)p.z=Math.sign(p.z)*EDGE;},campaign:surface.campaign,arrive({v,e,changeZone,banner}){changeZone(ELYNDRA);v.pos.set(-49,TOP-220,-500);e.x=-.4;G.last='crownwater';G.lastZone=ELYNDRA;banner('Elyndra','Crownwater and the Open Measure');},depart({v,e,changeZone,banner}){changeZone(EORBIT);v.pos.set(CENTER[0],CENTER[1],CENTER[2]+RADIUS+1500);e.x=Math.max(e.x,.3);banner('Elyndra orbit','Ocean below, research stations ahead');}});
