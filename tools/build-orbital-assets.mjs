// Civil orbital kit: a free station in modules, a walkable hangar bay and two
// working craft, in the warm-window language of the art bible's "friendliest
// shape in the sky". No weapon geometry. Metres. node tools/build-orbital-assets.mjs
import { pathToFileURL } from 'node:url';
import {writeFileSync} from 'node:fs';
import {workshop,C,GLOW,METAL} from './asset-shapes.mjs';

const CREAM=0xc9bda0,CREAM_B=0xb3a78c,RUST=0x9c5438,DARK=0x243138,SLATE=0x56646c,STEEL=0x76838e,TEAL=0x2f8f8a,GOLD=0xd9a441,
  WARM=0xffb45e,PALE=0xf0e3c4,COOL=0x8edadd,GLASS=0x1f3f4a,AMBER=0xb27f4e,DECK=0x39464c,DECK_B=0x303c42;

function kit(id,title,seed) {
  const w=workshop(id,title,{shared:true}),p=w.pen();
  const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  // A drum along an axis with lit ports round it.
  const drum=(axis,r,a0,a1,colour,{n=12,rows=0,bucket}={})=>{
    p.prism(axis,p.ngon(0,0,r,n),a0,a1,colour,{bucket});
    for(let k=0;k<rows;k++){const a=a0+(a1-a0)*(k+.5)/rows;
      for(let i=0;i<n;i++){if(rnd()<.3)continue;
        const t=Math.PI*2*(i+.5)/n,t2=Math.PI*2*(i+1.5)/n,mid=(t+t2)/2,half=.16,R=r*Math.cos(Math.PI/n)+.03;
        const at=(u,v)=>{const x=Math.cos(mid)*R-Math.sin(mid)*u,y=Math.sin(mid)*R+Math.cos(mid)*u,q=[x,y];q.splice('xyz'.indexOf(axis),0,v);return q;};
        const s=r*half;p.quad(at(-s,a-.45),at(s,a-.45),at(s,a+.45),at(-s,a+.45),rnd()<.18?COOL:WARM,{bucket:GLOW,both:true});}
    }
  };
  const lit=(a,b,c,d,colour)=>p.quad(a,b,c,d,colour,{bucket:GLOW,both:true});
  return {w,p,rnd,drum,lit};
}

function hub() {
  const k=kit('station-hub','Free station hub',211),{p,drum,lit}=k;
  drum('y',9,-6,6,CREAM,{n:14,rows:3});
  drum('y',10.2,-1,1,RUST,{n:14});
  drum('y',6.5,6,10,CREAM_B,{n:12,rows:2});drum('y',4,10,13,TEAL,{n:10,rows:1});
  drum('y',6.5,-10,-6,CREAM_B,{n:12,rows:2});drum('y',2.5,-16,-10,SLATE,{n:8,bucket:METAL});
  p.box(-.25,.25,13,21,-.25,.25,STEEL,{open:['-y'],bucket:METAL});p.box(-2.5,2.5,17.5,17.8,-.1,.1,DARK);
  lit([-.3,21,.26],[.3,21,.26],[.3,21.5,.26],[-.3,21.5,.26],0xff6a55);
  // Four ports for arms or ring spokes.
  for(const s of [-1,1]){
    p.prism('x',p.ngon(0,0,3,10),s>0?8.6:-11.4,s>0?11.4:-8.6,STEEL,{bucket:METAL});
    p.prism('z',p.ngon(0,0,3,10),s>0?8.6:-11.4,s>0?11.4:-8.6,STEEL,{bucket:METAL});
  }
  return k.w;
}

// A 45 degree arc of habitat ring, radius 40 about the hub axis (+Y); eight close it.
function ringSegment() {
  const k=kit('station-ring','Habitat ring segment',223),{p,rnd,lit}=k,R=40,N=6,span=Math.PI/4;
  const at=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];
  const section=[[-4,-3],[-2.4,-4],[2.4,-4],[4,-3],[4,3],[2.4,4],[-2.4,4],[-4,3]].map(([dr,y])=>[R+dr,y]);
  for(let i=0;i<N;i++){const a=-span/2+i*span/N,b=a+span/N;
    for(let e=0;e<8;e++){const [r0,y0]=section[e],[r1,y1]=section[(e+1)%8];
      p.quad(at(a,r0,y0),at(b,r0,y0),at(b,r1,y1),at(a,r1,y1),e===3?(i%2?CREAM:CREAM_B):e===7?SLATE:e%2?CREAM_B:CREAM,{both:true});}
    // Windows on the outer face.
    for(let row=0;row<2;row++)for(let j=0;j<4;j++){if(rnd()<.28)continue;
      const u=a+(j+.2)*(span/N/4),v=u+span/N/4*.6,y=row?.6:-1.8;
      lit(at(u,R+4.05,y),at(v,R+4.05,y),at(v,R+4.05,y+1.1),at(u,R+4.05,y+1.1),rnd()<.2?COOL:WARM);}
    for(let j=0;j<3;j++){const u=a+(j+.25)*(span/N/3),v=u+span/N/3*.5;
      lit(at(u,R-4.05,-.4),at(v,R-4.05,-.4),at(v,R-4.05,.6),at(u,R-4.05,.6),rnd()<.25?COOL:PALE);}
    p.quad(at(a,R+4.08,2.3),at(b,R+4.08,2.3),at(b,R+4.08,2.7),at(a,R+4.08,2.7),RUST,{both:true});
  }
  for(const t of [-span/2,span/2])for(let e=1;e<7;e++){const [r0,y0]=section[0],[r1,y1]=section[e],[r2,y2]=section[e+1];
    p.quad(at(t,r0,y0),at(t,r1,y1),at(t,r2,y2),at(t,r2,y2),SLATE,{both:true});}
  // Spoke to the hub port.
  p.box(-1,1,-1,1,11,36,STEEL,{open:['-z','+z'],bucket:METAL,bevel:.3});
  return k.w;
}

function dockingArm() {
  const k=kit('docking-arm','Docking arm',227),{p,drum,lit}=k;
  drum('z',1.6,0,24,CREAM_B,{n:10,rows:4});
  for(const z of [2,9,16])drum('z',2,z,z+.8,SLATE,{n:10,bucket:METAL});
  drum('z',3,22,26,CREAM,{n:12,rows:1});drum('z',2.4,26,27,RUST,{n:12});
  // Two clamp fingers and guide lamps.
  for(const s of [-1,1]){
    p.box(s>0?2.6:-3.2,s>0?3.2:-2.6,-.3,.3,26.5,29.5,STEEL,{bevel:.12,bucket:METAL});
    lit([s*2.9-.25,.32,29.4],[s*2.9+.25,.32,29.4],[s*2.9+.25,.32,28.6],[s*2.9-.25,.32,28.6],s>0?0x7ee6a0:0xff6a55);
    for(let z=3;z<22;z+=4)lit([s*1.66,-.2,z],[s*1.66,-.2,z+1.2],[s*1.66,.1,z+1.2],[s*1.66,.1,z],COOL);
  }
  p.box(-.4,.4,-5,-1.5,11,12,DARK);p.box(-2.4,2.4,-5.6,-5,10.4,12.6,AMBER,{bevel:.15});
  return k.w;
}

// Walkable bay: 24 wide, 10 high, 20 deep, mouth toward -Z, floor at y=0.
function hangarBay() {
  const k=kit('hangar-bay','Hangar bay module',229),{p,lit}=k;
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){const x=-12+i*4,z=-10+j*4;
    p.quad([x+.03,0,z+3.97],[x+3.97,0,z+3.97],[x+3.97,0,z+.03],[x+.03,0,z+.03],(i+j)%2?DECK:DECK_B);}
  p.quad([-12,-.02,10],[12,-.02,10],[12,-.02,-10],[-12,-.02,-10],0x141c20);
  // Walls, ribs and lit bay numbers as bars.
  const wall=(a,b,c,d,colour)=>p.quad(a,b,c,d,colour);
  wall([12,0,10],[-12,0,10],[-12,10,10],[12,10,10],[DECK_B,DECK_B,SLATE,SLATE]);
  wall([-12,0,10],[-12,0,-10],[-12,10,-10],[-12,10,10],[DECK_B,DECK_B,SLATE,SLATE]);
  wall([12,0,-10],[12,0,10],[12,10,10],[12,10,-10],[DECK_B,DECK_B,SLATE,SLATE]);
  wall([-12,10,-10],[12,10,-10],[12,10,10],[-12,10,10],0x1a2429);
  for(const s of [-1,1]){
    for(let z=-9.6;z<=9;z+=4.8)p.box(s>0?11.3:-12,s>0?12:-11.3,0,10,z-.2,z+.2,DARK,{open:['-y','+y',s>0?'+x':'-x'],bevel:.12});
    lit([s*11.94,7.2,-9],[s*11.94,7.2,9],[s*11.94,7.45,9],[s*11.94,7.45,-9],WARM);
    for(let z=-7;z<8;z+=4.8)lit([s*11.95,2.2,z-1],[s*11.95,2.2,z+1],[s*11.95,3.4,z+1],[s*11.95,3.4,z-1],GLASS);
  }
  for(let z=-7;z<10;z+=4.8){p.box(-12,12,9.5,10,z-.25,z+.25,DARK,{open:['+y','-x','+x']});
    for(const x of [-6,0,6])lit([x-1.4,9.48,z+.12],[x+1.4,9.48,z+.12],[x+1.4,9.48,z-.12],[x-1.4,9.48,z-.12],PALE);}
  // Mouth frame with a containment edge, and pad markings.
  p.box(-12.6,-11.4,0,10.6,-10.6,-9.6,RUST,{bevel:.25,open:['-y']});p.box(11.4,12.6,0,10.6,-10.6,-9.6,RUST,{bevel:.25,open:['-y']});
  p.box(-11.4,11.4,9.4,10.6,-10.6,-9.6,CREAM,{bevel:.25});
  lit([-11.3,9.38,-10],[11.3,9.38,-10],[11.3,9.38,-9.8],[-11.3,9.38,-9.8],COOL);
  lit([-11.3,.012,-9.6],[11.3,.012,-9.6],[11.3,.012,-9.85],[-11.3,.012,-9.85],COOL);
  const flat=(x0,x1,z0,z1,colour)=>p.quad([x0,.014,z1],[x1,.014,z1],[x1,.014,z0],[x0,.014,z0],colour);
  for(const [x0,x1,z0,z1] of [[-6,6,-6,-5.7],[-6,6,5.7,6],[-6,-5.7,-6,6],[5.7,6,-6,6],[-.15,.15,-9,-6]])flat(x0,x1,z0,z1,GOLD);
  // A rear gallery with a rail.
  p.box(-12,12,4.4,4.7,7.4,10,SLATE,{open:['-x','+x','+z']});
  p.box(-12,12,5.7,5.82,7.45,7.55,STEEL,{bucket:METAL});
  for(let x=-11;x<=11;x+=2.2)p.box(x-.05,x+.05,4.7,5.7,7.45,7.55,DARK,{open:['-y','+y']});
  for(let x=-8;x<=8;x+=8)lit([x+1.6,5.2,9.96],[x-1.6,5.2,9.96],[x-1.6,7,9.96],[x+1.6,7,9.96],0x24545c);
  return k.w;
}

function cargoTug() {
  const k=kit('cargo-tug','Cargo tug',233),{p,lit,drum}=k;
  p.box(-2.4,2.4,-1.6,1.8,-7,-2,CREAM,{bevel:.8});
  for(let i=0;i<3;i++)lit([-1.7+i*1.2,.4,-7.02],[-.7+i*1.2,.4,-7.02],[-.7+i*1.2,1.2,-7.02],[-1.7+i*1.2,1.2,-7.02],PALE);
  p.box(-1,1,-1,.8,-2,5,DARK,{bucket:METAL,open:['-z','+z']});
  for(const [z,col] of [[-1.4,TEAL],[1.9,AMBER]])for(const s of [-1,1])p.box(s>0?1.05:-3.6,s>0?3.6:-1.05,-1.5,1.3,z,z+2.9,col,{bevel:.25});
  p.box(-2.6,2.6,-1.4,1.6,5,8,RUST,{bevel:.6});
  for(const s of [-1,1]){
    p.prism('z',p.ngon(s*1.4,0,1,10),8,9,STEEL,{bucket:METAL,caps:[false,false]});
    const ring=p.ngon(s*1.4,0,.8,10);ring.forEach((a,i)=>{const b=ring[(i+1)%10];p.quad([a[0],a[1],8.4],[b[0],b[1],8.4],[s*1.4,0,8.3],[s*1.4,0,8.3],COOL,{bucket:GLOW,both:true});});
    p.box(s>0?2.3:-2.7,s>0?2.7:-2.3,-.2,.2,-6,-4,GOLD,{bevel:.08});
    lit([s*2.42,.9,-5.5],[s*2.42,.9,-4.5],[s*2.42,1.2,-4.5],[s*2.42,1.2,-5.5],s>0?0x7ee6a0:0xff6a55);
  }
  p.box(-.15,.15,1.8,3.4,-3,-2.7,STEEL,{open:['-y']});
  return k.w;
}

export function shuttle(tier=0) {
  const k=kit('relief-shuttle','Relief shuttle',239),{p,lit}=k;
  // Rounded-off hull in three lofted frames, flat floor.
  const frame=(z,w,h,y)=>[[-w*.7,y-h,z],[w*.7,y-h,z],[w,y-h*.3,z],[w*.8,y+h*.7,z],[w*.35,y+h,z],[-w*.35,y+h,z],[-w*.8,y+h*.7,z],[-w,y-h*.3,z]];
  const frames=[frame(-6,.8,.5,-.3),frame(-3.6,2,1.2,0),frame(3,2.2,1.4,.1),frame(5.4,1.7,1.1,.2)];
  for(let f=0;f<3;f++)for(let i=0;i<8;i++){const j=(i+1)%8;
    p.quad(frames[f][i],frames[f][j],frames[f+1][j],frames[f+1][i],i===0?DARK:i===3||i===5?CREAM_B:i===4?RUST:CREAM,{both:true});}
  for(const f of [frames[0],frames[3]])for(let i=1;i<7;i++)p.quad(f[0],f[i],f[i+1],f[i+1],SLATE,{both:true});
  // Canopy, cabin ports, stubby wings and twin drives.
  p.quad([-.7,.52,-5.1],[.7,.52,-5.1],[.9,1.3,-3.7],[-.9,1.3,-3.7],GLASS,{bucket:METAL,both:true});
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)lit([s*2.19,.15,-2.4+i*1.3],[s*2.19,.15,-1.7+i*1.3],[s*2.12,.65,-1.7+i*1.3],[s*2.12,.65,-2.4+i*1.3],PALE);
    p.quad([s*2.1,-.3,-.5],[s*4.6,-.55,2.2],[s*4.6,-.55,3.6],[s*2.1,-.3,3.8],TEAL,{both:true});
    p.box(s>0?4.3:-5,s>0?5:-4.3,-.85,-.25,1.6,4.6,SLATE,{bevel:.2});
    lit([s*4.35,-.75,4.62],[s*4.95,-.75,4.62],[s*4.95,-.35,4.62],[s*4.35,-.35,4.62],COOL);
    p.box(s>0?.5:-1.5,s>0?1.5:-.5,-.5,.6,5.4,6.2,DARK,{bevel:.2,open:['-z']});
    lit([s*.6,-.35,6.22],[s*1.4,-.35,6.22],[s*1.4,.45,6.22],[s*.6,.45,6.22],COOL);
    p.box(s>0?1.2:-1.5,s>0?1.5:-1.2,-1.75,-1.3,-3,4,DARK);
  }
  if(tier>=1){
    // Visible access panels and a double intake per nacelle, with the
    // original outer envelope and service approach.
    for(const s of [-1,1]){
      const wing=s>0?[4.31,4.99]:[-4.99,-4.31];
      for(const z of [2.1,2.9,3.7])p.box(...wing,-.26,-.19,z,z+.16,TEAL,{bevel:.025});
      p.box(s>0?.58:-1.42,s>0?1.42:-.58,.59,.64,5.44,6,STEEL,{bucket:METAL,bevel:.02});
      for(const z of [-2.8,.45,3.2])p.box(s>0?1.75:-2.16,s>0?2.16:-1.75,.37,.44,z,z+.48,STEEL,{bucket:METAL,bevel:.03});
    }
  }
  if(tier>=2){
    // Ribbed drive shrouds, riveted side panels and canopy frames.
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        const z=-3.2+i*.72,x=s*2.04;
        p.box(x-.064,x+.064,.47,.73,z,z+.095,STEEL,{bucket:METAL,bevel:.022});
      }
      for(const z of [-4.86,-4.55,-4.24,-3.93]){
        const f=(z+5.1)/1.4, x=s*(.67+.19*f), y=.52+.78*f;
        p.box(x-.045,x+.045,y-.022,y+.046,z,z+.14,STEEL,{bucket:METAL,bevel:.024});
      }
    }
  }
  if(tier===3){
    for(const s of [-1,1]){
      p.prism('z',p.ngon(s*4.65,-.55,.269,32),4.35,4.611,STEEL,{bucket:METAL,caps:[false,false]});
      p.prism('z',p.ngon(s,-.04,.389,32),6.09,6.217,TEAL,{caps:[false,false]});
      for(let j=0;j<16;j++){
        const z=-3.2+j*.41, x=s*1.58;
        p.box(x-.155,x+.155,.77,.825,z,z+.13,j%2?TEAL:GOLD,{bevel:.014});
        const wing=s>0?[4.4,4.9]:[-4.9,-4.4];
        p.box(...wing,-.245,-.19,2+j*.136,2.071+j*.136,STEEL,{bucket:METAL,bevel:.013});
      }
      for(const z of [-.8,1.4,3.8]){
        p.prism('x',p.ngon(.48,z,.15,20),s>0?1.98:-2.185,s>0?2.185:-1.98,AMBER,{bucket:METAL});
      }
    }
  }
  return k.w;
}

const out=(path,w)=>writeFileSync(new URL('../assets/'+path,import.meta.url),w.encode());
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  out('buildings/station-hub.glb',hub());
  out('buildings/station-ring.glb',ringSegment());
  out('buildings/docking-arm.glb',dockingArm());
  out('interiors/hangar-bay.glb',hangarBay());
  out('ships/cargo-tug.glb',cargoTug());
  out('ships/relief-shuttle.glb',shuttle());
}
