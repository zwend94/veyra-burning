// Original Halden cantina exterior. The existing door/sign/collision and
// story placement remain authoritative. A single native Kit batch gives
// the Broken Compass a visible maritime-industrial identity at street level.
import {THREE} from './core.js';
const BRONZE=0xb78b53,UNDER=0x493e3b,CREAM=0xd1b797,TEAL=0x395b5e,WARM=0xffb45e;
const flat={flat:true};
function crown(F){
 // Shallow curved metal crown above the existing sign (not a second sign).
 // Ring front + back + top/bottom; the original 10.6m sign housing is intact.
 const n=12,v=[],q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
 const pair=i=>{const t=i/n*2-1,x=t*5.65,y=7.72+.52*(1-t*t);return [[x,y,13.19],[x,y+.16,13.19],[x,y,13.41],[x,y+.16,13.41]];};
 for(let i=0;i<n;i++){const a=pair(i),b=pair(i+1);
  q(a[2],b[2],b[3],a[3]);q(b[0],a[0],a[1],b[1]);q(a[1],a[3],b[3],b[1]);q(a[0],b[0],b[2],a[2]);
  if(i===0)q(a[0],a[2],a[3],a[1]);if(i===n-1)q(b[2],b[0],b[1],b[3]);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
 F.add(g,BRONZE,0,0,0,1,1,1,flat);g.dispose();
}
export function dressBrokenCompass(F){
 crown(F);
 // Sign surround remains behind the original text plane, with no new
 // lettering or emissive surface over the actual existing typography.
 F.b(0,13.22,10.92,.16,5.13,5.29,BRONZE,flat);
 for(const s of [-1,1]){
  F.b(s*5.45,13.20,.24,.20,5.28,7.76,BRONZE,flat);
  // Wall-mounted jamb cladding remains outside the clear six-metre doorway.
  F.b(s*3.76,13.09,.48,.16,.55,5.04,UNDER,flat);
  F.b(s*3.76,13.19,.30,.09,.67,4.93,CREAM,flat);
  F.b(s*3.76,13.24,.15,.05,3.81,4.75,TEAL,flat);
  F.b(s*4.34,13.26,.54,.40,4.76,5.17,UNDER,flat);
  F.b(s*4.34,13.49,.38,.055,4.87,5.07,WARM,{flat:true,glow:1.12});
  // Raised continuous lintel broken into existing bay widths; original
  // windows and front awnings are neither replaced nor obscured.
  for(const x of [6.6,11.4]){
   F.b(s*x,13.11,3.85,.12,4.01,4.16,UNDER,flat);
   F.b(s*x,13.12,3.9,.15,1.18,1.33,BRONZE,flat);
   for(const e of [-1,1])F.b(s*x+e*1.83,13.10,.13,.12,1.31,3.99,BRONZE,flat);
  }
  // Recessed acoustic/vent panel under each large awning, wall-mounted
  // and outside the walking aisle, conveys an intentional working cantina.
  F.b(s*9.0,13.075,2.2,.13,.55,1.0,UNDER,flat);
  for(let i=0;i<4;i++)F.b(s*9.0,13.15,1.95,.04,.61+i*.085,.65+i*.085,TEAL,flat);
 }
}
