// Original modular dressing; metres,+Y floor origin,+Z customer-facing.
// Static visual geometry only. Keep walks, triggers and collision independent.
import {writeFileSync} from 'node:fs';
import {workshop,MATTE,GLOW,METAL} from './asset-shapes.mjs';
const P={base:0x222337,metal:0x505064,edge:0x818198,velvet:0x39264f,soft:0x6d537e,pale:0xe3dce3,glass:0x25465a,cyan:0x35d9ef,violet:0xb66cff,warm:0xe0b891};
const build=(id,path,fn)=>{
  const w=workshop(id,id,{shared:true}),p=w.pen();
  const box=(x,y,z,w,h,d,c=P.base,b=0,m=MATTE)=>p.box(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,c,{bevel:b,bucket:m,open:y===0&&b===0?['-y']:[]});
  const cylinder=(x,y,z,r,h,c=P.base,n=8,m=MATTE)=>p.prism('y',p.ngon(x,z,r,n),y,y+h,c,{bucket:m,caps:[y!==0,true]});
  const light=(x,y,z,w,h,d,c=P.cyan)=>box(x,y,z,w,h,d,c,0,GLOW);
  const rim=(x,y,z,w,d,c=P.edge)=>box(x,y,z,w,.06,d,c,.02,METAL);
  const pane=(x,y,z,w,h)=>{box(x,y,z,w,h,.12,P.glass,.015,METAL);light(x,y+h-.04,z+.065,w-.04,.025,.008);};
  const bench=(x,y,z,w,d)=>{box(x,y,z,w,.18,d,P.base,.02);box(x,y+.18,z,w,.25,d,P.velvet,.05);box(x,y+.43,z-d/2+.13,w,.55,.26,P.soft,.06);};
  const vessel=(x,y,z,c=P.pale)=>{cylinder(x,y,z,.06,.12,c,6);cylinder(x,y+.12,z,.045,.035,P.warm,6,METAL);};
  fn({p,box,cylinder,light,rim,pane,bench,vessel});
  writeFileSync(new URL('../assets/'+path+'.glb',import.meta.url),w.encode());
};
build('zenith-retail-counter','interiors/zenith-retail-counter',({box,light,rim,pane})=>{
  for(const x of [-4.23,4.23]){box(x,0,-.7,.54,3.92,2.5,P.base,.08);light(x,1.15,.57,.08,2.2,.04,P.violet);}
  box(0,3.45,-.7,9,.55,2.4,P.metal,.08);light(0,3.52,.51,8.3,.09,.04,P.violet);
  // Rear vitrines, center aisle open and a pass behind the counter.
  box(0,0,-1.38,7.9,3.38,.22,P.base);
  for(const x of [-2.67,0,2.67]){pane(x,1.16,-1.21,2.22,1.68);rim(x,1.16,-.98,2.2,.5);rim(x,2.05,-.98,2.2,.5);}
  for(const x of [-1.9,1.9]){box(x,0,.58,2.55,1.02,.8,P.base,.06);rim(x,1.02,.58,2.7,.96,P.pale);light(x,.86,1,2.3,.04,.025,P.violet);}
});
build('zenith-restaurant-bar','interiors/zenith-restaurant-bar',({p,box,light,rim,vessel,cylinder})=>{
  // Segmented curved counter: crescent is open at the back for staff.
  const arc=(r,a)=>[r*Math.sin(a),r*.73*Math.cos(a)-.9];
  for(let i=0;i<10;i++){const a=-1.22+i*.244,b=a+.244,ring=[arc(2.94,a),arc(2.94,b),arc(2.22,b),arc(2.22,a)];
    p.prism('y',ring,0,1.07,P.base,{caps:[false,true]});
    p.prism('y',[arc(3,a),arc(3,b),arc(2.15,b),arc(2.15,a)],1.07,1.15,P.pale);
    p.prism('y',[arc(2.95,a),arc(2.95,b),arc(2.93,b),arc(2.93,a)],.87,.91,P.violet,{bucket:GLOW});
  }
  box(0,0,-1.17,4.6,2.82,.32,P.base,.04);
  for(const y of [1.08,1.62,2.17]){rim(0,y,-.96,4.45,.5);light(0,y+.05,-1.1,4,.03,.025);}
  for(let i=0;i<12;i++)vessel(-1.9+i*.34,1.69,-.76,i%2?P.cyan:P.soft);
  for(const x of [-1.0,1.0]){cylinder(x,0,.3,.14,.94,P.metal,8,METAL);cylinder(x,.94,.3,.25,.14,P.velvet,10);}
});
build('zenith-dining-booth','interiors/zenith-dining-booth',({box,bench,rim,cylinder,vessel,light})=>{
  for(const x of [-1.51,1.51]){box(x,0,-.5,.86,.4,2.22,P.base,.04);box(x,.4,-.5,.79,.16,2.14,P.velvet,.05);box(x+(x<0?-.34:.34),.56,-.5,.25,.79,2.22,P.soft,.06);}
  box(0,0,-1.38,4,.18,.24,P.base);box(0,.18,-1.38,4,.82,.22,P.soft,.02);
  cylinder(0,0,-.42,.22,.74,P.metal,10,METAL);box(0,.74,-.42,1.63,.1,1.65,P.pale,.1);
  for(const x of [-.51,.51]){vessel(x,.84,-.5);cylinder(x,.84,-.12,.13,.025,P.edge,10);}
  for(const x of [-1.86,1.86])box(x,1.35,-1.38,.11,1.14,.12,P.metal,.02);
  box(0,2.35,-1.38,4,.15,.24,P.base);light(0,2.35,-1.22,3.6,.045,.035,P.violet);
});
build('zenith-berth-suite','interiors/zenith-berth-suite',({box,bench,light,rim,pane,cylinder})=>{
  // Floor envelope 7x5, open face; bed and vanity leave central 1.6m aisle.
  box(-1.6,0,-.95,3.1,.32,2.75,P.base,.08);box(-1.6,.32,-.95,2.86,.34,2.5,P.pale,.06);
  box(-1.6,.66,-.6,2.88,.055,1.72,P.velvet,.025);
  for(const x of [-2.27,-.93])box(x,.66,-1.92,1.03,.19,.43,P.pale,.05);
  box(-1.6,0,-2.35,3.32,1.48,.3,P.soft,.06);light(-1.6,1.28,-2.18,3,.06,.035,P.violet);
  box(2.55,0,-1.95,1.87,2.5,1.1,P.base,.05);
  for(const x of [2.1,2.94]){pane(x,.22,-1.35,.74,2.15);light(x,.73,-1.27,.055,.7,.025);}
  box(2.4,0,.45,2.2,.77,.62,P.base,.04);rim(2.4,.77,.45,2.25,.72,P.pale);
  pane(2.4,1.08,.05,1.12,.72);
  bench(-2.15,0,1.8,2.7,1.4);cylinder(.15,0,1.85,.41,.56,P.metal,10,METAL);
  cylinder(.15,.56,1.85,.56,.08,P.pale,12);
});
build('zenith-game-console','props/zenith-game-console',({p,box,light,rim,cylinder})=>{
  box(0,0,0,2.1,.15,1.4,P.base,.08);
  box(0,.15,-.22,1.95,.92,.92,P.metal,.12);
  box(0,1.07,0,2.5,.16,1.6,P.base,.1);
  box(0,1.23,-.04,2.05,.04,1.0,P.glass,.025,METAL);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)light(-.77+i*.385,1.274,-.36+j*.34,.34,.012,.29,(i+j)%2?P.violet:P.cyan);
  for(const x of [-1.04,1.04]){cylinder(x,1.27,.51,.08,.06,P.warm,8,METAL);light(x,1.27,-.54,.09,.035,.23);}
  for(const x of [-.69,.69]){box(x,1.27,-.65,.08,.62,.08,P.metal);light(x,1.89,-.65,.13,.11,.09);}
  p.ribbon([-.65,1.96,-.65],[.65,1.96,-.65],.045,[0,1,0],P.cyan);
});
build('zenith-gallery-gate','buildings/zenith-gallery-gate',({box,light,pane})=>{
  for(const s of [-1,1]){const x=3.46*s;box(x,0,0,1.08,4.55,1.5,P.base,.08);box(x,0,.67,.76,4.33,.15,P.metal,.025);light(x,1.25,.76,.06,2.8,.015,P.violet);
   pane(x,1.13,.79,.52,.88);}
  box(0,4.4,0,8,.6,1.5,P.metal,.08);box(0,4.11,.66,6.1,.38,.17,P.base,.035);
  light(0,4.23,.76,5.6,.055,.022,P.cyan);
});
build('zenith-concourse-barrier','props/zenith-concourse-barrier',({box,light,pane})=>{
  for(const x of [-3.8,-1.9,0,1.9,3.8]){box(x,0,0,.4,.15,.5,P.base,.04);box(x,.15,0,.12,2.85,.24,P.metal,.03);light(x,2.76,.14,.05,.16,.035,P.cyan);}
  for(const x of [-2.85,-.95,.95,2.85]){pane(x,.16,0,1.69,.83);box(x,1.02,0,1.8,.12,.22,P.edge,.035,METAL);light(x,1.1,.08,1.6,.03,.04,P.violet);}
});
build('metro-sidewalk-service','props/metro-sidewalk-service',({box,light,bench,cylinder,pane})=>{
  // An accessible amenity island with seat, refuse, call button, tactile pad.
  bench(-1.38,0,-.32,2.02,.72);
  box(.5,0,-.32,.58,.96,.62,P.base,.05);box(.5,.96,-.32,.62,.05,.68,P.edge,.02);
  box(1.75,0,-.32,.25,1.75,.26,P.metal,.03);pane(1.75,1.08,-.15,.46,.38);
  light(1.75,.89,-.12,.09,.09,.04);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)cylinder(-.8+i*.24,.001,.42+j*.18,.055,.025,P.warm,6);
});
build('metro-transit-platform','environments/metro-transit-platform',({box,light,pane,bench})=>{
  // No physical platform collision: place on surveyed level support.
  box(0,0,0,12,.12,5,P.base);box(0,.12,2.31,12,.035,.38,P.warm);
  for(const x of [-5.63,0,5.63]){box(x,.12,-2.05,.37,3.72,.42,P.metal,.025);light(x,1.3,-1.78,.07,2.05,.025);}
  box(0,3.84,-.82,12,.35,3.4,P.base,.055);light(0,3.82,.75,11.5,.04,.03);
  for(const x of [-3.4,3.4]){pane(x,.3,-2.08,4.15,2.5);bench(x,.12,-1.3,3.6,.65);}
  pane(0,2.15,-.25,2.3,.75);
});
build('metro-corner-storefront','buildings/metro-corner-storefront',({box,light,pane})=>{
  // L-shaped storefront; main entrance on +Z and corner side entry on +X.
  box(-3.85,0,0,.3,5,8,P.base);box(0,0,-3.85,8,5,.3,P.base);
  for(const x of [-3.7,-.8,3.7])box(x,0,3.85,.3,4.22,.3,P.metal);
  for(const z of [-3.7,-.8,3.7])box(3.85,0,z,.3,4.22,.3,P.metal);
  pane(-2.25,.42,3.88,2.53,3.15);
  box(3.85,.42,-2.25,.12,3.15,2.53,P.glass,.02,METAL);
  box(0,4.22,0,8, .78,8,P.base,.08);
  light(0,4.35,4.01,7.55,.055,.035,P.violet);light(4.01,4.35,0,.035,.055,7.55,P.violet);
  for(const x of [-3.7,-.8,3.7])light(x,1.05,4.02,.055,2.6,.025);
});
build('metro-civic-colonnade','buildings/metro-civic-colonnade',({box,light,pane})=>{
  // Repeat on X at 12m; open arcades, deep overhang, no collision proxy.
  for(const x of [-5.5,0,5.5]){
   box(x,0,-1.48,.65,.25,.72,P.edge,.055);box(x,.25,-1.48,.47,4.25,.54,P.metal,.04);
   box(x,4.5,-1.48,.72,.35,.7,P.edge,.035);light(x,.6,-1.17,.065,3.58,.025,P.cyan);
  }
  box(0,4.85,0,12,.53,3.6,P.base,.05);box(0,5.38,.9,12,.38,1.8,P.metal,.055);
  light(0,4.89,1.81,11.9,.055,.035,P.violet);
  for(const x of [-3,3])pane(x,4.95,1.83,4.8,.22);
});
