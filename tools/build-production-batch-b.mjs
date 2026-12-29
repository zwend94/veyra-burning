// Original region-scale architecture and civilian fittings. No gameplay collision.
import {writeFileSync} from 'node:fs';
import {workshop,MATTE,GLOW,METAL} from './asset-shapes.mjs';
function build(id,path,fn){const w=workshop(id,id,{shared:true}),p=w.pen();
 const b=(x,y,z,a,h,d,c,bucket=MATTE,bevel=0)=>p.box(x-a/2,x+a/2,y,y+h,z-d/2,z+d/2,c,{bucket,bevel});
 const cyl=(x,y,z,r,h,c,bucket=MATTE,n=10)=>p.prism('y',p.ngon(x,z,r,n),y,y+h,c,{bucket});
 fn(b,cyl,p);if(process.argv.includes('--quality-variants')===/chandra-garden-arcade-(medium|high)$/.test(id))writeFileSync(new URL('../assets/'+path+'.glb',import.meta.url),w.encode());
}
const ochre=0xa5734f,iron=0x49565e,rust=0x9e5837,teal=0x378e90,ivory=0xd8d5c3,jade=0x3c7661,brass=0xb29b6f,cyan=0x5bd5dc,indigo=0x373f70,charcoal=0x273039;
build('glass-expanse-salvage','props/glass-expanse-salvage',(b,c,p)=>{
 b(0,0,0,4.8,.15,3.6,ochre);b(-.95,.15,.2,2.6,.7,2.25,iron,METAL);
 b(-.85,.85,.2,1.9,.3,2.05,rust,METAL);b(1.55,.15,-.6,1.25,.95,1.5,charcoal);
 for(const z of [-1.2,-.5,.2,1])b(.5,.15,z,.6,.38,.24,brass,METAL);
 for(const x of [-1.8,-.1])b(x,1.15,.2,.19,.1,1.8,cyan,GLOW);
});
build('redscar-wash-gauge','props/redscar-wash-gauge',(b,c)=>{
 b(0,0,0,1.8,.18,1.2,ochre);b(0,.18,-.15,1.3,1.38,.72,iron);
 b(0,1.56,-.15,1.8,.12,1.2,rust,METAL);b(0,.88,.23,1.03,.56,.08,charcoal);
 for(let i=0;i<5;i++)b(-.36+i*.18,1.01,.28,.10,.08+i*.075,.02,i<3?teal:cyan,GLOW);
 c(-.54,.18,.13,.12,.82,brass,METAL);
});
build('irongrave-verifier-desk','props/irongrave-verifier-desk',(b,c)=>{
 b(0,0,0,1.48,.11,.88,iron);b(0,.11,-.08,1.22,.84,.54,charcoal);
 b(0,.95,0,1.48,.08,.88,iron,METAL);b(0,1.03,-.29,1.12,.54,.12,charcoal);
 b(0,1.12,-.22,.94,.33,.04,teal,GLOW);
 for(const x of [-.49,-.24,.0,.24,.49])b(x,1.03,.2,.13,.03,.12,brass,METAL);
});
build('elyndra-field-canopy','buildings/elyndra-field-canopy',(b,c,p)=>{
 for(const x of [-3.6,3.6])for(const z of [-2.1,2.1]){c(x,0,z,.18,3.4,ivory,METAL);c(x,0,z,.29,.18,jade);}
 for(let i=0;i<8;i++){const x=-3.5+i; b(x,3.28+Math.sin((i+.5)*Math.PI/8)*.5,0,1.04,.22,5, i%2?jade:ivory);}
 for(const x of [-3.6,3.6])b(x,2.75,0,.13,.08,4.4,teal,GLOW);
 // Open field observation canopy, no low obstruction.
});
function gardenArcade(b,c,p,tier=0){
 for(const x of [-3.6,0,3.6]){b(x,0,-1.6,.65,.2,.72,ivory);c(x,.2,-1.6,.22,3.6,ivory);b(x,3.8,-1.6,.68,.25,.78,brass,METAL);}
 b(0,4.05,-.25,8,.38,3.9,ivory);b(0,4.43,.7,8,.16,1.9,jade);
 b(0,4.12,1.71,7.8,.06,.08,cyan,GLOW);
 if(tier>0){
  // Republican civic ivory columns, jade ceramic and warm bronze: relief
  // only within the original surveyed column box and roof thickness. Keep
  // the full pedestrian openings and original canopy head clearance.
  for(const x of [-3.6,0,3.6]){
   c(x,.27,-1.6,.27,.13,ivory,MATTE,6);
   c(x,3.56,-1.6,.27,.11,brass,METAL,6);
   p.box(x-.055,x+.055,.42,3.42,-1.40,-1.36,jade,{open:['-z']});
   p.box(x-.19,x-.13,.48,3.35,-1.44,-1.41,ivory,{open:['-z']});
   p.box(x+.13,x+.19,.48,3.35,-1.44,-1.41,ivory,{open:['-z']});
  }
  // The full exterior fascia remains one architectural material plus glow;
  // actual raised ceramic trim between the existing recessed light channel.
  p.box(-3.88,3.88,4.24,4.36,1.695,1.733,jade,{open:['-z']});
  for(const x of [-2.65,0,2.65])p.box(x-.08,x+.08,4.03,4.09,-1.88,1.63,brass,{bucket:METAL,open:['+y']});
  if(tier>1){
   // Coherent pilaster ribs and coffer framing, rather than scattered
   // decoration. All additional coffer relief remains at or above y4.03.
   for(const x of [-3.6,0,3.6]){
    for(const y of [.65,1.8,3.05])p.box(x-.065,x+.065,y,y+.045,-1.385,-1.350,brass,{bucket:METAL,open:['-z']});
   }
   for(const x of [-3.27,-1.77,1.77,3.27])p.box(x-.06,x+.06,4.03,4.088,-1.88,1.63,ivory,{open:['+y']});
   for(const z of [-1.28,0,1.2])p.box(-3.86,3.86,4.031,4.09,z-.045,z+.045,jade,{open:['+y']});
   // Angled raised bronze/jade relief panels across the two original
   // arcade spans, projected only into the existing upper fascia space.
   for(const x of [-2.65,-.90,.90,2.65]){
    p.prism('z',[[x-.40,4.26],[x,4.39],[x+.40,4.26],[x,4.22]],1.705,1.742,brass,{bucket:METAL,caps:[false,true]});
   }
  }
 }
}
build('chandra-garden-arcade','buildings/chandra-garden-arcade',(b,c,p)=>gardenArcade(b,c,p));
for(const [tier,label] of [[1,'medium'],[2,'high']])build('chandra-garden-arcade-'+label,'buildings/chandra-garden-arcade-'+label,(b,c,p)=>gardenArcade(b,c,p,tier));
build('habes-reception-terrace','buildings/habes-reception-terrace',(b,c)=>{
 for(const x of [-3.6,3.6]){b(x,0,0,.65,.3,.75,ivory);c(x,.3,0,.26,3.8,brass,METAL);b(x,4.1,0,.8,.3,1.0,ivory);}
 b(0,4.4,0,8,.45,3.5,ivory);b(0,4.85,0,7.8,.25,2.7,indigo);
 for(const x of [-2.8,0,2.8])b(x,4.59,1.73,.75,.12,.07,brass,METAL);
 b(0,4.86,1.34,7.6,.07,.08,jade,GLOW);
});
build('elyndra-monitoring-skiff','ships/elyndra-monitoring-skiff',(b,c,p)=>{
 // Non-combat research craft with broad split instrument booms and blunt observation bow (-Z).
 const outline=[[-1.8,-4],[-3,-.5],[-2.2,3],[2.2,3],[3,-.5],[1.8,-4]];
 p.prism('y',outline,-.45,.4,ivory,{bucket:MATTE});
 p.prism('y',[[-1.3,-3.2],[-1.6,-.4],[1.6,-.4],[1.3,-3.2]],.4,.9,jade,{bucket:METAL});
 for(const x of [-3.4,3.4]){b(x,-.3,.2,1.1,.36,5.1,jade);b(x,.06,-1.5,.9,.14,1.8,charcoal,METAL);b(x,.12,1.4,.64,.05,.34,cyan,GLOW);}
 b(0,-.22,3.05,2.3,.3,.15,cyan,GLOW);b(0,.4,1.8,1.45,.25,1.6,brass,METAL);
});
