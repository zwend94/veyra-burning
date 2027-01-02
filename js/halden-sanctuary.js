// The Listening Court: physically attached public Listener learning court.
// Existing collision, animated named rigs, dialogue, map and asset leases.
import {G,THREE,Kit,V3,sign} from './core.js';
import {dressListeningCourt} from './listening-court-art.js';
import {createCourtStudy,NERET,SIVI} from './halden-sanctuary-story.js';
import {keeperOptions} from './fractured-routes.js';
import {addProvider,roots} from './world.js';
import {placedBoxes,placeAssets} from './asset-places.js';
import {addNamed} from './crowd.js';
import {LOOKS} from './people.js';
import {ui} from './ui.js';
import {audio} from './audio.js';
import {SANCTUARY,SANCTUARY_MODELS,QUIET_STATIONS,sanctuaryInside,newQuietRound,beginListening,quietTick} from './halden-sanctuary-plan.js';
const stone=0x717f80,dark=0x263b40,pale=0xb7c3b7,brass=0xb89b66,teal=0x4fd8c1;
const centre=V3(235,0,21),mentor=NERET,pupil=SIVI;
const dist=(p,q)=>Math.hypot(p.x-q[0],p.z-q[2]);
export function buildSanctuaryGeometry(){
 const group=new THREE.Group();group.name='The Listening Court';const k=new Kit(),boxes=[];
 const solid=(x0,y0,z0,x1,y1,z1,c)=>{k.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c,{flat:true});boxes.push({x0,y0,z0,x1,y1,z1});};
 const strip=(x,y,z,w,h,d,c,glow=0)=>k.box(x,y,z,w,h,d,c,{flat:true,glow});
 solid(194,-2,2,276,0,40,stone);for(const z of [4,38])strip(235,.025,z,80,.04,.45,brass);
 for(const x of [196,274])solid(x-.25,0,2,x+.25,1.15,40,dark);solid(194,0,2,276,1.15,2.5,dark);
 for(const x of [198,272]){solid(x-.3,0,6,x+.3,2.1,36,stone);strip(x,2.13,21,.75,.06,30,teal,.8);}
 // High shell around the original open arch GLB, four real apertures.
 for(const x of [224,240])for(const [z0,z1] of [[10,15],[23,28]])solid(x-.45,0,z0,x+.45,12,z1,stone);
 for(const x of [224,240])solid(x-.45,5,15,x+.45,12,23,stone);
 for(const z of [10,28]){solid(224,0,z-.45,228.8,12,z+.45,pale);solid(235.2,0,z-.45,240,12,z+.45,pale);solid(228.8,5.8,z-.45,235.2,12,z+.45,pale);}
 solid(223.5,12,9.4,240.5,13,28.6,dark);strip(232,13.35,19,12,.7,18,stone);strip(232,14,19,7,.6,15,pale);strip(232,14.6,19,3,.6,14,brass);
 for(const x of [225,239])for(const z of [12,25])strip(x,9,z,.35,3,.4,teal,1.2);
 for(const x of [230,234])strip(x,.035,34,.12,.04,10,teal,1.1);
 for(const x of [201,271])for(const z of [12,34])solid(x-1.4,0,z-.5,x+1.4,.65,z+.5,dark);
 dressListeningCourt(k,boxes);
 group.add(k.build({compact:true,cast:false,receive:true,staticBuffers:true}));
 const title=sign('THE LISTENING COURT',6.6,'#b8eee0',{ratio:5});title.position.set(232,6.6,29.06);group.add(title);
 const fallbacks=[];for(const row of SANCTUARY_MODELS){const local=placedBoxes(row.boxes,[row.at[0],row.y,row.at[1]],0);boxes.push(...local);const f=new Kit();for(const b of local)f.box((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2,b.x1-b.x0,b.y1-b.y0,b.z1-b.z0,b.y1-b.y0>8?stone:dark,{flat:true});const mesh=f.build({cast:false,receive:true,staticBuffers:true});group.add(mesh);fallbacks.push({row,mesh});}
 return {group,boxes,fallbacks};
}
export const sanctuaryMap=()=>({id:'halden-listening-court',name:SANCTUARY.name,x:232,y:0,z:39,p:V3(232,0,39),kind:'place',noTaxi:true,blurb:'Public Listener court connected to Halden’s north street. Walk through the open gate to practice quiet attention.'});
export function createHaldenSanctuary(){
 const {group,boxes,fallbacks}=buildSanctuaryGeometry();roots.city.add(group);addProvider('city',(x,z,r,out)=>{if(x+r>194&&x-r<276&&z+r>2&&z-r<40)out.push(...boxes);});
 const models=placeAssets({parent:group,zone:'city',rows:SANCTUARY_MODELS});
 LOOKS[mentor]={...LOOKS.ilse,coat:0x53685f,coat2:0xb7c3b7,hair:0x776d58,skin:0xa77759};LOOKS[pupil]={...LOOKS.wenna,coat:0x456e73,coat2:0xc7ab73,skin:0x9fb4b3};
 addNamed({id:'halden',zone:'city',npcs:[{id:mentor,x:245,y:0,z:34,yaw:Math.PI},{id:pupil,x:246,y:0,z:14,yaw:0}]});G.npcs[mentor].name='Keeper Neret';G.npcs[pupil].name='Sivi';
 const study=createCourtStudy();
 let round=null,handle=null,owner=null,lastComplete=false;
 const removeHandle=()=>{handle?.remove();handle=null;};function cancel(){removeHandle();round=null;owner=null;lastComplete=false;}
 function next(){removeHandle();const s=QUIET_STATIONS[round.index];handle=G.api.interact({zone:'city',footOnly:true,pos:V3(...s.at),r:2.1,label:'Listen at '+s.name,f:()=>{if(!round||dist(G.player.body.p,s.at)>2.3||!beginListening(round))return;removeHandle();ui.toast('Remain still. Listen until the note settles.','info');}});ui.toast('Find '+s.name+' • '+s.hint,'info');}
 function start(){cancel();round=newQuietRound();owner=G.flags;next();}
 function talk(id){if(id!==mentor&&id!==pupil)return false;
  if(id===pupil){ui.choose({name:'Sivi',sub:'Listener student',text:'I record which notes settle quickly. Neret says a result we do not understand deserves a place in the record too.',opts:[{t:'What do you practice?',f:()=>ui.choose({name:'Sivi',sub:'Quiet attention',text:'Three chimes. Walk to each, wait without moving, and do not hurry the interval. No technique is required.',opts:[{t:'Thank you'}]})},...study.offerSivi(),{t:'Leave'}]});return true;}
  ui.choose({name:'Keeper Neret',sub:'Public Listening Court',text:(lastComplete||study.read().heard)?'You heard all three intervals. You may repeat them as often as you wish. That is attention, not a claim of power.':G.flags.hush?'The Hush has found you. It is still worth learning to wait. Start with the ordinary chimes, not a display of power.':'Not everyone who learns the old discipline will hear the Hush. This court welcomes anyone who wishes to listen. The three ordinary chimes teach attention, nothing more.',opts:[{t:'Begin the three-chime practice',f:start},{t:'Explain the practice',f:()=>ui.choose({name:'Keeper Neret',sub:'Quiet attention',text:'Walk to each chime in order, interact, and stand still until the sound settles. Movement interrupts only that interval. No fee or prize, only the exercise.',opts:[{t:'Begin the practice',f:start},{t:'Leave'}]})},...study.offerNeret(),...keeperOptions(lastComplete||study.read().heard),...(round?[{t:'End the practice',f:cancel}]:[]),{t:'Leave'}]});return true;
 }
 function update(dt,eye){study.update();group.visible=eye.distanceToSquared(centre)<750**2;models.update(dt,eye);for(const {row,mesh} of fallbacks)mesh.visible=Math.hypot(eye.x-row.at[0],eye.y-row.y,eye.z-row.at[1])<row.range&&!models.group.children.some(o=>o.userData.placementId===row.id&&o.position.x===row.at[0]&&o.position.z===row.at[1]&&o.visible);if(!round)return;const p=G.player;if(G.zone!=='city'||G.prologueActive||G.mode!=='foot'||!p?.alive||owner!==G.flags||!sanctuaryInside(p.body.p)){cancel();return;}const s=QUIET_STATIONS[round.index];if(!s)return;const result=quietTick(round,dt,{distance:dist(p.body.p,s.at),speed:Math.hypot(p.body.v.x,p.body.v.z),paused:ui.isOpen()});if(result==='interrupted'){ui.toast('The note was interrupted. Try this chime again.','info');next();}else if(result==='next'){audio.sfx('ring');next();}else if(result==='complete'){audio.sfx('ring');ui.toast('Quiet practice complete • all three intervals heard.','good');removeHandle();round=null;lastComplete=true;study.heard();}}
 return {talk,update,routeUpdate:study.updateRoute,cancel,suspend(){cancel();study.suspend();models.suspend();},models,group,boxes};
}
