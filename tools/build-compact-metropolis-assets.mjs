// Original upper-frontage skins for adjacent port/market neighborhoods.
// Metres, +Y, +Z street-facing; no new physics. Existing authored wall is
// backing/fallback; this profile is deliberately compact and texture-free.
import {writeFileSync} from 'node:fs';
import {workshop,MATTE,METAL,GLOW} from './asset-shapes.mjs';
const make=(id,kind)=>{
 const W=workshop(id,id,{shared:true}),p=W.pen(),port=kind==='port';
 const c=port?{wall:0x8e775d,frame:0x4c514c,trim:0xb0a18b,glass:0x284557,glow:0xffc085,bay:0x5c655d}:{wall:0x819b92,frame:0x364d56,trim:0xd2c8b1,glass:0x234957,glow:0x94e6d7,bay:0x5b6e78};
 const box=(x,y,z,w,h,d,col,b=0,m=MATTE)=>p.box(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,col,{bevel:b,bucket:m,open:[]});
 const light=(x,y,z,w,h,d,col=c.glow)=>box(x,y,z,w,h,d,col,0,GLOW);
 // Deep façade ribs define three vertical bays; stepped setbacks and
 // different floor rhythms produce silhouette, not a flat grid of colours.
 box(0,0,-.28,13.9,9.75,.45,c.wall,.05);
 for(const x of [-6.5,-2.25,2.25,6.5])box(x,0,.02,.76,9.68,.54,c.frame,.1,METAL);
 for(const y of [.25,3.4,6.6,9.4])box(0,y,.1,13.65,.22,.68,c.trim,.04,METAL);
 for(const [i,x] of [-4.35,0,4.35].entries())for(const [j,y] of [.65,3.8,7.02].entries()){
   box(x,y,-.01,3.34,2.24,.27,c.frame,.14);
   box(x,y+.14,.14,2.94,1.87,.12,c.glass,.06,METAL);
   for(const dx of [-.95,.95])box(x+dx,y+.16,.23,.07,1.8,.09,c.trim,.015,METAL);
   box(x,y+.12,.28,3.08,.12,.25,c.trim,.03,METAL);
   if((i+j)%3!==1)light(x,y+1.91,.22,2.77,.07,.09);
   if(port){
      // Service plenums and exposed louver ventilation explain the port's
      // patched industrial character. Warm window apertures vary by floor.
      for(let n=0;n<4;n++)box(x-1.15+n*.76,y-.27,.28,.53,.08,.12,c.bay,.01);
      if((i+j)%2===0)light(x+.61,y+.32,.24,.6,.97,.08,0xe7b67b);
   }else{
      // Ceramic window brows and small cantilevered residential galleries.
      box(x,y+2.16,.18,3.45,.29,.58,c.trim,.08);
      if(j!==0){box(x,y-.25,.45,3.5,.17,.57,c.bay,.05);for(const s of [-1,1])box(x+s*1.57,y-.08,.68,.1,.62,.08,c.trim,.015,METAL);box(x,y+.47,.68,3.1,.055,.06,c.trim,.015,METAL);}
      if((i+j)%2===0)light(x-.74,y+.28,.22,.88,1.32,.06,0xe6d3a1);
   }
 }
 box(0,9.68,.1,14,.26,.82,c.trim,.08,METAL);
 if(port){for(const x of [-4,4]){box(x,9.94,-.03,2.3,.55,.53,c.frame,.1);for(let i=0;i<5;i++)box(x-.9+i*.45,10,.24,.3,.36,.1,c.bay,.02);}}
 else {for(const x of [-4,4])box(x,9.95,-.07,3.2,.38,.65,c.wall,.1);light(0,9.55,.47,5.5,.06,.05);}
 writeFileSync(new URL('../assets/buildings/'+id+'.glb',import.meta.url),W.encode());
};
make('compact-port-upper','port');make('compact-market-upper','market');
