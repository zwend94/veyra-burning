// Veyra's metropolitan kit: stackable tower modules on a 4 m floor, a far tower,
// and elevated road pieces on a 12 m carriageway. Visual only; consumers own
// collision, gradients and placement. Metres. node tools/build-city-assets.mjs
import {writeFileSync} from 'node:fs';
import {workshop,C,GLOW,METAL} from './asset-shapes.mjs';

const DARK=0x243138,GLASS=0x2a4652,GLASS_B=0x34606a,BRICK=0x8a7668,BRICK_B=0x6f5d52,STONE=0xa89f8b,SLATE=0x56646c,
  STEEL=0x76838e,GOLD=0xd9a441,TEAL=0x2f8f8a,ROSE=0xe85d9a,WARM=0xffb45e,COOL=0x6ff0e0,PALE=0xd8d2bc,ASPHALT=0x252d31,LEAF=0x4f7a4a,LEAF_B=0x6a915a,SOIL=0x4a382c;

// The four faces of a square plan, as a map from (u along the face, height, depth out) to world.
const faces=half=>[
  (u,y,d=0)=>[u,y,half+d],(u,y,d=0)=>[half+d,y,-u],(u,y,d=0)=>[-u,y,-half-d],(u,y,d=0)=>[-half-d,y,u]];

function kit(id,title,seed) {
  const w=workshop(id,title,{shared:true}),p=w.pen();
  const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const panel=(f,u0,u1,y0,y1,d,colour,bucket)=>p.quad(f(u0,y0,d),f(u1,y0,d),f(u1,y1,d),f(u0,y1,d),colour,{bucket});
  const windowColour=(cool=false)=>{const r=rnd();return r<.34?[cool?COOL:WARM,GLOW]:r<.42?[PALE,GLOW]:[rnd()<.5?GLASS:GLASS_B,METAL];};
  return {w,p,rnd,panel,windowColour};
}

function podium() {
  const k=kit('tower-podium','Tower podium',11),{p,panel}=k;
  p.box(-12.6,12.6,0,.5,-12.6,12.6,DARK,{open:['-y']});
  for(const [i,f] of faces(12).entries()){
    panel(f,-12,12,.5,8,0,STONE);
    for(let n=0;n<4;n++){const u=-10.6+n*5.6;
      if(i===0&&(n===1||n===2))continue;
      panel(f,u,u+4.2,1.1,4.6,.05,0x1d343c,METAL);panel(f,u+.3,u+3.9,4.1,4.35,.08,n%2?WARM:PALE,GLOW);
      for(let m=1;m<3;m++)panel(f,u+m*1.4-.05,u+m*1.4+.05,1.1,4.1,.08,SLATE);
      panel(f,u,u+4.2,5.5,7,.05,GLASS,METAL);
    }
    panel(f,-12,12,7.55,7.75,.06,GOLD,METAL);
    panel(f,-12,12,4.9,5.15,.06,TEAL);
  }
  // Entrance: recessed doors under a canopy.
  const f=faces(12)[0];
  panel(f,-4.6,4.6,.5,4.6,.05,DARK);
  for(const u of [-3.9,-1.3,1.3]){panel(f,u,u+2.3,.5,3.7,.09,GLASS_B,METAL);panel(f,u+1.1,u+1.2,.5,3.7,.12,SLATE);}
  panel(f,-4,4,3.95,4.35,.1,WARM,GLOW);
  p.box(-5.6,5.6,4.75,5.1,12,14.4,SLATE,{bevel:.12,open:['-z']});
  p.quad([-5.2,4.74,14.1],[5.2,4.74,14.1],[5.2,4.74,12.4],[-5.2,4.74,12.4],PALE,{bucket:GLOW,both:true});
  p.box(-12.4,12.4,8,8.45,-12.4,12.4,SLATE,{bevel:.18});
  return k.w;
}

// 4 floors, 16 m. Warm masonry with balconies.
function shaftWarm() {
  const k=kit('tower-shaft-warm','Residential tower shaft',23),{p,panel,windowColour,rnd}=k;
  for(const f of faces(10)){
    panel(f,-10,10,0,16,0,BRICK);
    for(let floor=0;floor<4;floor++){const y=floor*4;
      for(let n=0;n<5;n++){const u=-8.9+n*3.8,[c,b]=windowColour();
        panel(f,u-.15,u+2.45,y+.95,y+3.3,.04,BRICK_B);panel(f,u,u+2.3,y+1.1,y+3.1,.07,c,b);
        panel(f,u+1.1,u+1.2,y+1.1,y+3.1,.09,DARK);}
      panel(f,-10,10,y+.05,y+.4,.08,STONE);
    }
    for(const u of [-9.75,9.35])panel(f,u,u+.4,0,16,.12,STONE);
  }
  for(const [floor,side] of [[1,1],[2,-1],[3,1]]){const y=floor*4,x=side*3.8;
    p.box(x-2.4,x+2.4,y+.7,y+.95,10,11.2,SLATE,{open:['-z']});
    p.box(x-2.4,x+2.4,y+1.75,y+1.85,11.05,11.2,DARK,{open:['-z']});
    for(let i=0;i<5;i++)p.box(x-2.35+i*1.15,x-2.25+i*1.15,y+.95,y+1.75,11.08,11.16,DARK,{open:['-y','+y']});
    if(rnd()<.8)p.box(x-1.9,x-1,y+.95,y+1.45,10.3,10.8,LEAF,{open:['-y']});
  }
  p.box(-10.3,10.3,15.7,16,-10.3,10.3,STONE,{open:['-y']});
  return k.w;
}

// 4 floors, 16 m. Curtain glass with fins.
function shaftGlass() {
  const k=kit('tower-shaft-glass','Glass office tower shaft',37),{p,panel,windowColour}=k;
  for(const f of faces(9)){
    panel(f,-9,9,0,16,0,0x1f3742,METAL);
    for(let floor=0;floor<4;floor++){const y=floor*4;
      for(let n=0;n<8;n++){const u=-8.7+n*2.2,[c,b]=windowColour(true);panel(f,u,u+1.95,y+.75,y+3.75,.05,c,b);}
      panel(f,-9,9,y+.1,y+.45,.1,STEEL,METAL);
    }
    for(const u of [-9,-.12,8.76])p.quad(f(u,0,.55),f(u+.24,0,.55),f(u+.24,16,.55),f(u,16,.55),PALE,{bucket:METAL,both:true});
  }
  p.box(-9.2,9.2,15.75,16,-9.2,9.2,STEEL,{open:['-y'],bucket:METAL});
  return k.w;
}

function crown() {
  const k=kit('tower-crown','Tower crown with roof garden',41),{p,panel,windowColour}=k;
  p.box(-10.4,10.4,0,.7,-10.4,10.4,STONE,{bevel:.2,open:['-y']});
  for(const f of faces(7)){
    panel(f,-7,7,.7,4.2,0,DARK);
    for(let n=0;n<6;n++){const u=-6.6+n*2.25,[c,b]=windowColour();panel(f,u,u+1.9,1.2,3.6,.05,c,b);}
    panel(f,-7,7,4.2,4.5,.15,GOLD,METAL);
  }
  p.box(-7.6,7.6,4.5,4.9,-7.6,7.6,SLATE,{bevel:.15});
  // Garden terrace round the upper rooms.
  for(const f of faces(9.6)){panel(f,-9.6,9.6,.7,1.75,0,0x8fb8bd,METAL);panel(f,-9.6,9.6,1.75,1.9,.02,PALE,METAL);}
  for(const [x,z] of [[8.3,8.3],[-8.3,8.3],[8.3,-8.3],[-8.3,-8.3],[0,8.4],[8.4,0]]){
    p.box(x-.8,x+.8,.7,1.3,z-.8,z+.8,SOIL,{open:['-y']});p.box(x-.65,x+.65,1.3,2.4,z-.65,z+.65,LEAF_B,{bevel:.45});}
  p.prism('y',p.ngon(0,0,2.6,8),4.9,6.4,SLATE);
  p.box(-.18,.18,6.4,13,-.18,.18,STEEL,{open:['-y'],bucket:METAL});
  p.box(-1.3,1.3,10,10.2,-.08,.08,DARK);
  p.box(-.25,.25,13,13.5,-.25,.25,0xff6a55,{bucket:GLOW});
  return k.w;
}

// One whole tower for skylines: about a tenth of the near modules' triangles.
function farTower() {
  const k=kit('tower-far','Distant tower',53),{p,panel,rnd}=k;
  for(const [half,y0,y1,col] of [[12,0,8,STONE],[10,8,56,BRICK_B],[9,56,72,0x2a4450]]){
    for(const f of faces(half)){
      panel(f,-half,half,y0,y1,0,col);
      for(let y=y0+2;y<y1-2;y+=4){if(rnd()<.3)continue;const u=-half+1+rnd()*half,len=3+rnd()*half*.8;
        panel(f,u,Math.min(half-.5,u+len),y,y+1.5,.06,rnd()<.7?WARM:COOL,GLOW);}
    }
    p.box(-half-.2,half+.2,y1-.4,y1,-half-.2,half+.2,SLATE,{open:['-y']});
  }
  p.box(-.3,.3,72,80,-.3,.3,STEEL,{open:['-y']});
  return k.w;
}

// Carriageway furniture shared by the straight span and the junction.
function rail(p,x0,z0,x1,z1) {
  const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len/2)),t=.07;
  p.box(Math.min(x0,x1)-t,Math.max(x0,x1)+t,1.05,1.18,Math.min(z0,z1)-t,Math.max(z0,z1)+t,STEEL,{bucket:METAL});
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;p.box(x-.05,x+.05,0,1.05,z-.05,z+.05,DARK,{open:['-y','+y']});}
}
const flat=(p,x0,x1,z0,z1,y,colour,bucket)=>p.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],colour,{bucket});

function roadDeck() {
  const k=kit('road-deck','Elevated road span',61),{p}=k;
  p.box(-6,6,-.7,0,-8,8,SLATE,{open:['+y']});
  flat(p,-4.4,4.4,-8,8,0,ASPHALT);
  for(const s of [-1,1]){
    flat(p,s>0?4.4:-6,s>0?6:-4.4,-8,8,0,0x6b7276);
    p.box(s>0?4.3:-4.5,s>0?4.5:-4.3,0,.16,-8,8,PALE,{open:['-y']});
    flat(p,s>0?3.9:-4,s>0?4:-3.9,-8,8,.012,PALE);
    rail(p,s*5.85,-8,s*5.85,8);
    p.quad([s*6.02,-.45,s>0?8:-8],[s*6.02,-.45,s>0?-8:8],[s*6.02,-.33,s>0?-8:8],[s*6.02,-.33,s>0?8:-8],COOL,{bucket:GLOW,both:true});
    p.box(s>0?2.6:-3.6,s>0?3.6:-2.6,-1.6,-.7,-8,8,DARK,{open:['+y']});
  }
  for(let z=-7;z<8;z+=4)flat(p,-.08,.08,z,z+2,.012,GOLD,GLOW);
  for(const z of [-6,0,6])p.box(-2.6,2.6,-1.35,-.7,z-.25,z+.25,DARK,{open:['+y','-x','+x']});
  return k.w;
}

function junction() {
  const k=kit('road-junction','Elevated road junction',67),{p}=k;
  p.box(-8,8,-.7,0,-8,8,SLATE,{open:['+y']});
  flat(p,-8,8,-8,8,0,ASPHALT);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    flat(p,sx>0?4.4:-8,sx>0?8:-4.4,sz>0?4.4:-8,sz>0?8:-4.4,.02,0x6b7276);
    rail(p,sx*6,sz*7.85,sx*7.85,sz*7.85);rail(p,sx*7.85,sz*6,sx*7.85,sz*7.85);
    p.box(sx*7.1-.1,sx*7.1+.1,0,4.2,sz*7.1-.1,sz*7.1+.1,DARK,{open:['-y']});
    p.box(sx*7.1-.35,sx*7.1+.35,4.2,4.55,sz*7.1-.35,sz*7.1+.35,WARM,{bucket:GLOW,bevel:.1});
  }
  for(const s of [-1,1])for(let i=0;i<7;i++){const u=-3.6+i*1.1;
    flat(p,u,u+.6,s>0?5:-6.6,s>0?6.6:-5,.014,PALE);flat(p,s>0?5:-6.6,s>0?6.6:-5,u,u+.6,.014,PALE);}
  p.box(-4,4,-1.8,-.7,-4,4,DARK,{open:['+y'],bevel:.4});
  return k.w;
}

// Origin at the top: set it at the underside of a deck and let it run down.
function pylon() {
  const k=kit('road-pylon','Road support pylon',71),{p}=k;
  // The repeated structural model stays within its original metropolitan budget:
  // simplified plinth and cap fund an actual flared footing and service ladder.
  p.box(-4.2,4.2,-1.2,0,-1.3,1.3,SLATE,{open:['+y']});
  p.box(-2.6,2.6,-1.6,-1.2,-1.5,1.5,DARK,{open:['+y','-y']});
  p.prism('y',p.ngon(0,0,1.5,8),-22.8,-1.6,STONE,{caps:[false,false]});
  p.prism('y',p.ngon(0,0,2,8),-23.4,-22.8,STONE,{caps:[false,false]});
  p.box(-2.2,2.2,-24,-23.4,-2.2,2.2,DARK,{open:['-y']});
  for(const y of [-7,-14,-19])p.prism('y',p.ngon(0,0,1.62,6),y,y+.45,DARK,{caps:[false,false]});
  // Face-on ladder uses two triangles per painted strip, not a beveled box per rung.
  const strip=(x0,x1,y0,y1,both=false)=>p.quad([x0,y0,1.46],[x1,y0,1.46],[x1,y1,1.46],[x0,y1,1.46],DARK,{both});
  for(const x of [-.36,.36])strip(x-.06,x+.06,-21,-3);
  for(let y=-20;y<=-4;y+=2)strip(-.36,.36,y,y+.1,true);
  p.quad([-.12,-18,1.55],[.12,-18,1.55],[.12,-3,1.55],[-.12,-3,1.55],TEAL,{bucket:GLOW});
  return k.w;
}

function transitStop() {
  const k=kit('transit-stop','Transit shelter',73),{p}=k;
  p.box(-3,3,0,.12,-1.2,1.2,SLATE,{open:['-y']});
  for(const x of [-2.8,2.8])p.box(x-.08,x+.08,.12,2.7,-1.05,-.89,DARK,{open:['-y']});
  p.box(-3.2,3.2,2.7,2.92,-1.3,1.3,TEAL,{bevel:.08});
  p.quad([-2.9,2.69,1],[2.9,2.69,1],[2.9,2.69,-.9],[-2.9,2.69,-.9],PALE,{bucket:GLOW,both:true});
  p.quad([-2.72,.7,-.97],[1.1,.7,-.97],[1.1,2.4,-.97],[-2.72,2.4,-.97],0x8fb8bd,{bucket:METAL,both:true});
  p.box(-2.5,.7,.55,.68,-.85,-.35,GOLD,{bevel:.03});
  for(const x of [-2.2,.4])p.box(x-.06,x+.06,.12,.55,-.75,-.45,DARK,{open:['-y','+y']});
  p.box(1.35,2.7,.55,2.45,-1,-.86,DARK,{bevel:.04});
  for(let i=0;i<6;i++){const y=2.15-i*.25,x1=1.5+((i*53)%100)/100*.7+.3;
    p.quad([1.48,y,-.855],[x1,y,-.855],[x1,y+.09,-.855],[1.48,y+.09,-.855],i===0?ROSE:i===3?GOLD:COOL,{bucket:GLOW});}
  return k.w;
}

function streetTree() {
  const k=kit('street-tree','Street tree in a planter',79),{p,rnd}=k;
  p.box(-1,1,0,.55,-1,1,STONE,{bevel:.14,open:['-y']});
  flat(p,-.82,.82,-.82,.82,.555,SOIL);
  p.prism('y',p.ngon(0,0,.13,6),.55,2.4,0x5a4232,{caps:[false,false]});
  // Keep dense street plantings inside the original repeated-asset budget.
  // Irregular seven-sided crown belts, differentiated color and underside
  // shading supply depth without adding a third ring to every crown.
  const LEAF_D=0x3d6540;
  for(const [x,y,z,r,c] of [[0,3.1,0,1.15,LEAF],[.55,3.7,.2,.8,LEAF_B],[-.5,3.55,-.3,.75,LEAF_B],[0,4.2,-.05,.6,LEAF]]){
    const ring=(dy,s)=>Array.from({length:7},(_,i)=>{const a=Math.PI*2*(i+rnd()*.35)/7,q=r*s*(.85+rnd()*.3);return [x+Math.cos(a)*q,y+dy,z+Math.sin(a)*q];});
    const lo=ring(-r*.28,.95),hi=ring(r*.3,.8),top=[x,y+r*.75,z],bottom=[x,y-r*.65,z];
    for(let i=0;i<7;i++){const j=(i+1)%7;
      p.quad(lo[j],lo[i],hi[i],hi[j],c,{shade:i%3===0?.88:1.04});
      p.quad(hi[j],hi[i],top,top,c,{shade:1.2});
      p.quad(lo[i],lo[j],bottom,bottom,LEAF_D,{shade:.78});}
  }
  return k.w;
}

const out=(path,w)=>writeFileSync(new URL('../assets/'+path,import.meta.url),w.encode());
out('buildings/tower-podium.glb',podium());
out('buildings/tower-shaft-warm.glb',shaftWarm());
out('buildings/tower-shaft-glass.glb',shaftGlass());
out('buildings/tower-crown.glb',crown());
out('buildings/tower-far.glb',farTower());
out('environments/road-deck.glb',roadDeck());
out('environments/road-junction.glb',junction());
out('environments/road-pylon.glb',pylon());
out('props/transit-stop.glb',transitStop());
out('environments/street-tree.glb',streetTree());
