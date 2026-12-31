// Routing, recovery and save-facing catalogues are available before entry.
import './habes-catalog.js';
import { buildHabesGlobe, paintHabesGiant } from './habes-globe.js';
import { G, V3 } from './core.js';
import { graphicsLevel } from './graphics-quality.js';
import { registerPlanet } from './universe.js';
import { registerPlanetRuntime } from './planet-package.js';
import { HABES_VARIANTS } from './regional-asset-variants.js';
import { HABES_SURFACE_ASSET_IDS } from './habes-asset-catalog.js';
import { registerHabesOrbit } from './habes-orbit.js';
import { HZONE, HORBIT, HPOS, HR, HTOP, EDGE, DISTRICTS, ROADS, POINTS, height, dryGround, fence } from './habes-data.js';
import { W as isleAt, isleDry, onPier, ISLE_ROADS, ISLE_TRAIL, ISLE_PLACES, ISLE_CHART } from './corrowmere-data.js';
import { buildRover, ROVER, WHEEL_R } from './khrover.js';
import { registerGround } from './ground.js';
import { populate } from './crowd.js';

const center=V3(...HPOS);
// The local globe is Habes's own shader planet; other orbits keep the shared painter.
function globe(){return buildHabesGlobe(HR,center,graphicsLevel(G.quality));}
registerHabesOrbit(globe,{populate});
registerGround(HZONE,'rover',{spec:{...ROVER,name:'Glassmere Runabout'},build:()=>buildRover(0x547d75),continuous:true,support:(x,z)=>dryGround(x,z)?height(x,z):null,animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;}});
const pos=(x,z)=>V3(x,height(x,z),z);
const regions=()=>[...DISTRICTS.map((d,i)=>{
 const p=pos(d.x,d.z),pad=i?pos(d.x,d.z+51):pos(...POINTS.pad),spawn=i?pos(d.x+10,d.z+40):pos(...POINTS.spawn);
 return {...d,zone:HZONE,y:p.y,pos:p,pads:[pad],spots:{spawn},nodes:[],links:[],boxes:[],npcs:[],lamps:[],seed:779+i,ext:145};
}),...ISLE_PLACES.map((d,i)=>{const p=pos(...isleAt(...d.at));return {id:d.id,name:d.name,blurb:d.blurb,x:p.x,z:p.z,zone:HZONE,y:p.y,pos:p,pads:[pos(...isleAt(...d.pad))],spots:{spawn:pos(...isleAt(...d.spawn))},nodes:[],links:[],boxes:[],people:[],npcs:[],lamps:[],seed:1840+i,ext:d.ext,folk:d.folk};})];
function chart(){return {places:[...regions().map(d=>({...d,p:d.pos,layer:'surface',kind:'place'})),{id:'glassmere-court-gallery',name:'Public Court Gallery',x:72,y:0,z:-34,p:V3(72,0,-34),layer:'surface',kind:'place',noTaxi:true,blurb:'A public pavilion beneath layered jade eaves.'},{id:'glassmere-garden-arcade',name:'Garden Arcade',x:-72,y:0,z:-34,p:V3(-72,0,-34),layer:'surface',kind:'place',noTaxi:true,blurb:'An ornamental garden and public shaded benches.'},{id:'silverfall-overlook',name:'Public Waterfall Overlook',x:345,y:0,z:-341,p:V3(345,0,-341),layer:'surface',kind:'place',noTaxi:true,blurb:'Views of the reservoir and shared waterfall from dry terraces.'},{id:'habes-north-promenade',name:'Northern Public Promenade',x:0,y:0,z:-412,p:V3(0,0,-412),layer:'surface',kind:'place',noTaxi:true,blurb:'A public road connects Aulren and Silverfall directly, without returning to Glassmere.'},{id:'habes-south-promenade',name:'Southern Public Promenade',x:-30,y:0,z:402,p:V3(-30,0,402),layer:'surface',kind:'place',noTaxi:true,blurb:'A direct public road between Tessivar and Quiet Isle, open without house allegiance.'},{id:'quiet-isle-terrace',name:'Public Resort Terrace',x:-333,y:0,z:360,p:V3(-333,0,360),layer:'surface',kind:'place',noTaxi:true,blurb:'Open shaded seating along the lodge arrival avenue.'},...ISLE_CHART.map(([id,name,blurb,at])=>{const p=pos(...isleAt(...at));return {id,name,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb};})],geo:{roads:[...ROADS,...ISLE_ROADS,ISLE_TRAIL],mesas:[]}};}
const surface = registerPlanetRuntime(HZONE, {
 modules: {
  runtime: s => import(`./habes-runtime.js${s}`),
  scene: s => import(`./habes-scene.js${s}`),
  story: s => import(`./habes-story.js${s}`),
  court: s => import(`./habes-court.js${s}`),
  isle: s => import(`./corrowmere.js${s}`),
 },
 assets: HABES_SURFACE_ASSET_IDS, variants: HABES_VARIANTS,
});
registerPlanet({id:HZONE,name:'Habes',zone:HZONE,orbit:HORBIT,center,entryRadius:HR+500,point:center,skipRadius:HR+900,orbitArrival:center.clone().add(V3(0,0,HR+1550)),top:HTOP,terrain:height,fence:p=>fence(p,G.mode==='fly'||G.mode==='auto'),landable:(x,z)=>Math.hypot(x,z)<EDGE-5||isleDry(x,z)&&!onPier(x,z),flightHandles:false,localSky:true,body:{x:center.x,z:center.z,r:HR,color:'rgba(217,188,128,.46)'},celestial:{position:center,radius:HR,air:[1,.84,.55],dusk:[.2,.55,.52],glow:[1,.9,.7],paint:paintHabesGiant},blurb:'Explore the public gardens and aristocratic court of this charter monarchy.',regions,chart,load:surface.load,unload:surface.unload,relight:surface.relight,campaign:surface.campaign,
 arrive({v,e,changeZone,banner}){changeZone(HZONE);const p=pos(...POINTS.pad);v.pos.set(p.x,HTOP-420,p.z+420);e.x=-.3;G.last='glassmere';G.lastZone=HZONE;banner('Habes','Glassmere, the seat of the Kept Crown');},
 depart({v,e,changeZone,banner}){changeZone(HORBIT);v.pos.copy(center).add(V3(0,0,HR+1500));e.x=Math.max(e.x,.3);banner('Habes orbit','The Marrowlight Exchange');}
});
