// Sovereign strategic carrier design witness. No catalog, save, fleet or
// active world registration. Unlimited logical storage belongs to the fleet
// architecture, not to these five visible, bounded staging apertures.
// Native dimensions in metres, +Y up, bow -Z. Reuse the existing physical
// compact dock module for a provisional arrival hub, not a full carrier deck.
import { THREE, Kit, mats, scratchKits } from './core.js';
import { holdArrays } from './static-buffers.js';
import { buildCapital } from './capitals.js';
import { releaseMesh } from './hull-stream.js';
import { graphicsLevel } from './graphics-quality.js';

const f=Object.freeze;
const bays=[
 {tier:'corvette',side:-1,z:-440,opening:120,height:72},
 {tier:'frigate',side:1,z:-780,opening:166,height:90},
 {tier:'cruiser',side:-1,z:-1210,opening:218,height:120},
 {tier:'carrier',side:1,z:-1650,opening:270,height:150},
 {tier:'dreadnought',side:-1,z:-2150,opening:326,height:190}
].map(b=>f({...b,x:b.side*580,y:12}));
export const SOVEREIGN_ART=f({
 id:'sovereign-carrier',tier:'supercarrier',length:2760,
 // Staging mouth dimensions are provisional visual reservations only.
 bays:f(bays),hubSource:'ownedSentinel'
});
const P=f({shell:0x687986,bright:0xaebbc1,dark:0x303b49,band:0xc3a874,window:0xcfe9f1,engine:0x81def4});
export function authorSovereignShell(kit,quality=2){
 const q=graphicsLevel(quality),flat={flat:true},boxes=[];
 const vis=(x,y,z,w,h,d,c)=>kit.box(x,y,z,w,h,d,c,flat);
 const col=(x,y,z,w,h,d)=>boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
 const solid=(x,y,z,w,h,d,c)=>{vis(x,y,z,w,h,d,c);col(x,y,z,w,h,d);};
 const wedge=(x,y,z,w,h,d,fx,fy,c)=>{
   kit.wedge(x,y,z,w,h,d,fx,fy,c,flat);
   for(let i=0;i<8;i++){const t=(i+1)/8;col(x,y,z-d/2+d*(i+.5)/8,w*(fx+(1-fx)*t),h*(fy+(1-fy)*t),d/8);}
 };
 const lamp=(x,y,z,w,h,d,c=P.window)=>kit.box(x,y,z,w,h,d,c,{glow:1.6});
 // Broad central armored spine ends well ahead of the compact rear arrival
 // hub. Distinct stepped terraces and open sided staging galleries.
 solid(0,6,-1450,330,106,2200,P.shell);
 solid(0,-62,-1380,254,28,2020,P.dark);
 wedge(0,6,-2625,330,106,140,.24,.36,P.bright);
 for(const [y,w,z,d] of [[80,280,-1480,2040],[117,194,-1540,1880],[150,116,-1510,1510]]){
   solid(0,y,z,w,44,d,P.bright);
   vis(0,y+22.3,z,w-9,.6,d-24,P.dark);
   for(const s of [-1,1])for(let u=z-d/2+120;u<z+d/2-40;u+=100){
     vis(s*(w/2+.7),y,u,1.4,22,74,P.dark);
     lamp(s*(w/2+1.55),y+4,u,.3,3.8,61);
   }
 }
 // Elevated command superstructure with broad forward viewport band. This is
 // the visual shell only; the actual bridge is a future interior dependency.
 wedge(0,201,-1165,104,56,260,.68,.72,P.dark);
 wedge(0,232,-1175,92,12,210,.62,.82,P.bright);
 vis(0,210,-1295.4,64,12,.8,P.dark);
 for(let i=-4;i<=4;i++)lamp(i*6.8,210,-1295.9,6,8,.25,P.window);
 solid(0,251,-1085,26,30,46,P.shell);
 lamp(0,267,-1085,12,2,12,0xffffff);
 for(const v of [-1,1]){
   kit.taper(v*36,180,-1190,24,13,100,.76,.8,P.bright,flat);
   vis(v*36,187,-1190,18,.8,81,P.band);
 }
 // Segmented side spars and cross braces. Long dark inset strips, plates and
 // coolant pipe ridges communicate it is a service platform, not a scaled corvette.
 for(const s of [-1,1]){
   const x=s*330;
   // Continuous structural spine beneath the segmented yards. The spaces
   // between modules remain openings rather than disconnected blocks.
   solid(x,-78,-1370,100,28,2160,P.dark);
   solid(x,9,-1370,82,22,2160,P.shell);
   vis(x,20.7,-1370,70,1.4,2140,P.band);
   for(const z of [-2260,-1790,-1300,-810,-375]){
     solid(x,-38,z,142,56,360,P.shell);
     solid(x,48,z,120,68,365,P.bright);
     vis(x,82.5,z,112,1,350,P.dark);
     for(const v of [-105,-35,35,105]){
       kit.taper(x,84,z+v,110,4,58,.84,.83,P.shell,flat);
       vis(x,86.5,z+v,85,.8,41,P.band);
     }
     solid(s*235,-47,z,160,16,48,P.dark);
     vis(s*235,-38,z,152,2.4,42,P.band);
   }
   // Aft propulsion and hub cradle: preserve the small spacecraft approach.
   solid(s*244,7,-250,190,114,410,P.shell);
   solid(s*180,-65,-91,82,44,260,P.dark);
   for(const ex of [s*196,s*272,s*348]){
     kit.cyl(ex,5,20,30,36,82,P.dark,{rx:Math.PI/2,seg:20,flat:true});
     col(ex,5,20,72,72,82);
     kit.cyl(ex,5,56,31,34,15,P.bright,{rx:Math.PI/2,seg:24,flat:true});
     kit.cyl(ex,5,63.7,25,25,.8,P.dark,{rx:Math.PI/2,seg:24,flat:true});
     kit.tor(ex,5,64,24,2,P.engine,{seg:24,rs:5,glow:2.2});
     kit.tor(ex,5,64.2,12,1,P.band,{seg:20,rs:4,flat:true});
     kit.cyl(ex,5,64.4,9,9,.6,P.engine,{rx:Math.PI/2,seg:18,glow:1.7});
   }
   lamp(s*401,47,-270,3,3,12,s<0?0xff3b30:0x39ff6a);
 }
 // Five dedicated open bay frame witnesses. The gap is structural and clear;
 // no lower-tier ship is allocated, spawned or stored by this art module.
 // Orthogonal frame decks, vertical pillars, docking line and local signage.
 for(const b of SOVEREIGN_ART.bays){
   const {x,y,z,opening:w,height:h,side:s}=b;
   const zOff=w/2+14,yOff=h/2+11;
   for(const v of [-1,1]){
     solid(x,y+v*yOff,z,44,22,w+56,P.bright);
     solid(x,y,z+v*zOff,44,h,28,P.shell);
     vis(x+s*22.6,y+v*yOff,z,.9,12,w+20,P.dark);
     lamp(x+s*23.3,y+v*yOff,z,.35,3,w-8,P.engine);
     lamp(x+s*23.1,y,z+v*zOff,.35,h-10,3,P.window);
     solid(s*480,y-yOff,z+v*zOff,180,18,24,P.dark);
     vis(s*480,y-yOff+9.6,z+v*zOff,173,1.2,19,P.band);
     for(let k=0;k<4;k++)vis(x+s*23.8,y-h/2+12+k*(h-24)/3,z+v*zOff,.6,5,14,P.band);
   }
   // Bay distinction indicated by actual opening geometry and panel count.
   for(let n=0;n<=SOVEREIGN_ART.bays.indexOf(b);n++)lamp(x+s*23.8,y+yOff,z-w*.32+n*20,.3,5,11,P.band);
 }
 // Large surfaces retain their primary detail at Low. Additional authored
 // cladding lines in the existing geometric envelope scale with graphics.
 for(let t=1;t<=q;t++)for(const s of [-1,1])for(let z=-2320;z<-400;z+=160){
   vis(s*(20+t*12),172.6,z,7,.6,96,P.dark);
   vis(s*(20+t*12),173.2,z+40,6,.45,7,P.band);
 }
 lamp(0,105,-2530,4,3,8,0xffffff);
 return boxes;
}
// Single bounded design witness, reusing the existing native compact hub.
// Never calls the live facility registry or activates a capital actor.
export function buildSovereignWitness(quality=2){
 return scratchKits(()=>{
   const hub=buildCapital(SOVEREIGN_ART.hubSource,quality), kit=new Kit();
   const shellBoxes=authorSovereignShell(kit,quality);
   const shell=kit.build({mat:mats.hull,pack:'color'});
   shell.traverse(o=>{if(o.geometry)holdArrays(o.geometry);});
   const group=new THREE.Group();group.name=SOVEREIGN_ART.id;
   group.add(shell,hub.fore,hub.aft);
   let disposed=false;
   return {group,shell,hub,dock:hub.dock,boxes:[...hub.boxes,...shellBoxes],shellBoxes,
     dispose(){if(disposed)return;disposed=true;releaseMesh(group);}};
 });
}
