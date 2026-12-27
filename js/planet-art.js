// Original deterministic orbital artwork; no travel coordinates, encounter or
// save state. Paint on the unit sphere so the local and remote maps agree.
import { smoothstep as s } from './celestial.js';
const mix=(a,b,t)=>a+(b-a)*t;
const fract=v=>v-Math.floor(v);
function hash(x,y,z){return fract(Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453);}
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=s(0,1,fract(x)),v=s(0,1,fract(y)),w=s(0,1,fract(z));
 const row=(dy,dz)=>mix(hash(i,j+dy,k+dz),hash(i+1,j+dy,k+dz),u);
 return mix(mix(row(0,0),row(1,0),v),mix(row(0,1),row(1,1),v),w);
}
const fb=(x,y,z,f,seed)=>noise(x*f+seed,y*f,z*f)*.62+noise(x*f*2.15,y*f*2.15+seed,z*f*2.15)*.26+noise(x*f*4.31,y*f*4.31,z*f*4.31+seed)*.12;
const rgb=(hex)=>[(hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const profiles={
 elyndra:{seed:13,sea:0x175679,shore:0x49a5ac,low:0x247347,high:0x829775,peak:0xe3e9df,threshold:.57,ice:.76,cloud:0xf3fcf8,clouds:.48,light:.10},
 chandra:{seed:29,sea:0x305e89,shore:0x75a7b2,low:0x89a95f,high:0xc5bd7c,peak:0xd9d6b2,threshold:.43,ice:.89,cloud:0xece8d8,clouds:.25,light:.32},
 habes:{seed:47,sea:0x24287c,shore:0x36b4b1,low:0x396e4b,high:0x97ba5b,peak:0xd9d4b7,threshold:.51,ice:.95,cloud:0xe0d1ee,clouds:.37,light:.46},
};
for(const p of Object.values(profiles))for(const k of ['sea','shore','low','high','peak','cloud'])p[k]=rgb(p[k]);
function waterWorld(id,x,y,z,c){
 const p=profiles[id],q=p.seed,warp=fb(x,y,z,2,q)-.5;
 const h=fb(x+warp*.32,y+warp*.24,z-warp*.27,3.1,q),detail=fb(x,y,z,40,q+6);
 const coast=s(p.threshold-.055,p.threshold+.045,h),terrain=s(p.threshold+.018,.78,h);
 let col=lerp(lerp(p.sea,p.shore,s(p.threshold-.12,p.threshold,h)),lerp(p.low,p.high,terrain),coast);
 const ridges=1-Math.abs(2*fb(x,y,z,14,q+9)-1);
 col=lerp(col,p.peak,coast*s(.64,.86,h)*s(.65,.9,ridges));
 if(id==='elyndra')col=lerp(col,p.peak,s(p.ice,1,Math.abs(y))*.78);
 if(id==='chandra'){ // mosaic fields, limited to temperate continental lowlands
   const fields=Math.abs(Math.sin(x*95+z*17)*Math.cos(z*91-y*20));
   col=lerp(col,p.high,coast*(1-terrain)*s(.35,.75,fields)*.37);
 }
 col=col.map(v=>v*(.85+.3*detail));
 const plume=s(.54,.78,fb(x+warp*.8,y*1.8,z-warp*.4,5,q+14))*p.clouds;
 col=lerp(col,p.cloud,plume);
 c.setRGB(...col);
 return coast*(1-terrain)*s(.66,.88,fb(x,y,z,24,q+20))*p.light*(1-plume);
}
export const paintElyndra=(x,y,z,c)=>waterWorld('elyndra',x,y,z,c);
export const paintChandra=(x,y,z,c)=>waterWorld('chandra',x,y,z,c);
export const paintHabes=(x,y,z,c)=>waterWorld('habes',x,y,z,c);
const sand=rgb(0xca8b50),pale=rgb(0xf0c58d),rock=rgb(0x743f29),dust=rgb(0xdca36e);
export function paintDesert(x,y,z,c){
 const w=fb(x,y,z,3,71),h=fb(x+w*.2,y,z-w*.1,7,76),strata=fb(x*.85,y*3,z*.85,8,81);
 let col=lerp(sand,pale,s(.3,.73,strata));
 col=lerp(col,rock,s(.52,.78,h)*.95);
 col=lerp(col,dust,s(.57,.8,fb(x*1.4,y*2.2,z,4,87))*.55);
 c.setRGB(...col);return s(.78,.9,fb(x,y,z,22,90))*.18;
}
