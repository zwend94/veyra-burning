// Kharuun's plain buildings are solid boxes that people, ships and shots already stop at. This draws such a box as a building.
import { THREE } from './core.js';
import { urbanMaterial, SURF } from './urban.js';
// Sun-baked block below, sheet roofing above, in the colours each settlement already has.
const BAKED={surface:{grime:.55,brick:[.95,.42],paving:1.6,puddles:0,panel:[2.6,1.5,.3]}};
export const shade=(hex,k)=>new THREE.Color(hex).multiplyScalar(k).getHex();
export const bakedMaterial=()=>urbanMaterial(BAKED);
export function bakedBlock(k,x,z,w,d,h,col,y=0){
   const roof=y>2,thin=Math.min(w,d),wall=!roof&&h>=2.9&&thin<=1;k.box(x,y+h/2,z,w,h,d,col,{flat:true,surf:roof?SURF.metal:h>=1.9?SURF.masonry:SURF.metal});
   // A wall gets a footing, a coping and a buttress at each end and every few metres; a roof gets ribs and a gutter edge. All of it stays within a hand of the solid.
   if(wall){const along=w>d,L=Math.max(w,d),n=Math.max(1,Math.round(L/3.4));k.box(x,y+.22,z,w+.24,.44,d+.24,shade(col,.72),{flat:true,surf:SURF.masonry});k.box(x,y+h-.09,z,w+.2,.18,d+.2,shade(col,1.16),{flat:true,surf:SURF.masonry});
     for(let i=0;i<=n;i++){const t=-L/2+.2+i*(L-.4)/n;k.box(x+(along?t:0),y+h*.46,z+(along?0:t),along?.4:d+.3,h*.92,along?d+.3:.4,shade(col,.88),{flat:true,surf:SURF.masonry});}}
   if(roof&&h<.5&&w>4&&d>4){for(let i=-w/2+.5;i<w/2;i+=1.05)k.box(x+i,y+h+.05,z,.1,.1,d-.1,0x59625f,{flat:true,surf:SURF.metal});for(const e of [-1,1])k.box(x,y+h/2,z+e*(d/2+.05),w+.16,h+.16,.12,0x6b5a45,{flat:true,surf:SURF.metal});}
}
