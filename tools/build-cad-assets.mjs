// Turns the 3D Builds STL exports in tools/cad/stl into library GLBs:
// millimetres/Z-up to metres/Y-up, a colour per part role, baked shading, and
// the screen content and holograms a solid modeller cannot make.
// node tools/build-cad-assets.mjs
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {workshop,lin,C,MATTE,GLOW,METAL,facing} from './asset-shapes.mjs';

const ROLES={
  chassis:{colour:0x2a3840,bucket:MATTE}, panels:{colour:C.slate,bucket:MATTE},
  keys:{colour:0x6d8285,bucket:MATTE},    deck:{colour:C.silver,bucket:METAL},
  accents:{colour:0xc68a4e,bucket:METAL}, screens:{colour:0x0e3440,bucket:GLOW},
  lights:{colour:C.warm,bucket:GLOW}
};
const RECOLOUR={ // same geometry family, different finish
  'cargo-crate':{panels:0x76694f,accents:C.red}, 'pump-skid':{panels:0x71624a,deck:0x748487,accents:C.copper},
  'command-chair':{panels:0x34474f,keys:0x6e5139}
};

export function readSTL(path) {
  const b=readFileSync(path),n=b.readUInt32LE(80);
  if(b.length!==84+50*n)throw Error('not a binary STL: '+path);
  return Array.from({length:n},(_,i)=>[12,24,36].map(o=>[0,4,8].map(k=>b.readFloatLE(84+50*i+o+k))));
}
// CAD (mm, Z up, front -Y) to library (m, Y up, front +Z).
export const toLibrary=([x,y,z])=>[x/1000,z/1000,-y/1000];

// Adds one CAD design to a pen at a position and a quarter or free turn about Y.
export function placeDesign(pen,design,{turn=0,at=[0,0,0],tri,tint=facing}={}) {
  const dir=new URL('./cad/stl/'+design+'/',import.meta.url);
  const c=Math.cos(turn),s=Math.sin(turn),move=p=>[p[0]*c+p[2]*s+at[0],p[1]+at[1],-p[0]*s+p[2]*c+at[2]];
  const parts=readdirSync(dir).filter(f=>f.endsWith('.stl')).sort().map(f=>[f.slice(0,-4),readSTL(new URL(f,dir)).map(t=>t.map(toLibrary))]);
  const top=Math.max(...parts.flatMap(([,t])=>t.flatMap(x=>x.map(p=>p[1]))));
  for(const [role,tris] of parts){
    const {colour,bucket}=ROLES[role],hex=RECOLOUR[design]?.[role]??colour;
    for(const t of tris){
      const [a,b,d]=t,u=[0,1,2].map(k=>b[k]-a[k]),w=[0,1,2].map(k=>d[k]-a[k]);
      const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      // Height gradient stands in for ambient occlusion near the floor.
      const cols=t.map(p=>lin(hex,bucket===GLOW?1:tint(n)*(.74+.34*Math.min(1,p[1]/(top*.75)))));
      tri(pen.node,t.map(move),cols,bucket);
    }
  }
  return move;
}

// Console face lines in CAD (y,z) millimetres, matching tools/cad/generate.py.
function face(a,b) {
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]];
  return (x,s,h)=>toLibrary([x,a[0]+s*u[0]+h*n[0],a[1]+s*u[1]+h*n[1]]);
}
export const DECK=face([-350,830],[50,980]),DISPLAY=face([110,980],[182,1400]);
const CYAN=C.cool,DIM=0x3f8894,AMBER=0xffa53d,RED=C.red;
// Instrument readouts on a screen from x0 to x1 (mm). `move` follows the console.
export function readout(pen,move,x0,x1,kind=0,h=8.2) {
  const r=(a,b,s0,s1,colour)=>pen.quad(...[[a,s0],[b,s0],[b,s1],[a,s1]].map(([x,s])=>move(DISPLAY(x,s,h))),colour,{bucket:GLOW});
  const w=x1-x0,l=x0+w*.07,right=x1-w*.07;
  r(l,right,338,350,DIM); r(l,l+w*.22,338,350,AMBER);
  if(kind%3===0){ for(let i=0;i<9;i++){const x=l+i*(right-l)/9;r(x,x+(right-l)/14,90,110+((i*47)%170),i===6?AMBER:CYAN);} r(l,right,78,82,DIM); }
  else if(kind%3===1){ // a plotted course
    for(let k=1;k<4;k++)r(l,right,80+k*62,82+k*62,0x24555f);
    let py=130;for(let i=0;i<10;i++){const ny=110+((i*83)%190),x=l+i*(right-l)/10,nx=x+(right-l)/10;
      pen.quad(move(DISPLAY(x,py,h)),move(DISPLAY(nx,ny,h)),move(DISPLAY(nx,ny+9,h)),move(DISPLAY(x,py+9,h)),CYAN,{bucket:GLOW});py=ny;}
    r(right-26,right,py-10,py+18,RED);
  } else { for(let i=0;i<7;i++){const s=290-i*34,len=(right-l)*(.35+((i*29)%55)/100);r(l,l+len,s,s+13,i===2?AMBER:DIM);r(l+len+18,l+len+40,s,s+13,CYAN);} }
}
function padMarks(pen,move,x0,x1) {
  const r=(a,b,s0,s1,colour)=>pen.quad(...[[a,s0],[b,s0],[b,s1],[a,s1]].map(([x,s])=>move(DECK(x,s,4.8))),colour,{bucket:GLOW});
  for(let i=0;i<4;i++)r(x0+30,x0+30+(x1-x0-80)*(.45+i%3*.2),180+i*44,192+i*44,i===1?AMBER:DIM);
}
function keyRows(pen,move,x0,x1) {
  const n=Math.max(1,Math.floor((x1-x0)/80));
  for(let row=0;row<3;row++)for(let i=0;i<n;i++){const x=x0+i*(x1-x0)/n,s=150+row*68;
    const lit=(i*5+row*3)%11===0;
    pen.quad(...[[x+8,s],[x+58,s],[x+58,s+44],[x+8,s+44]].map(([a,b])=>move(DECK(a,b,3))),lit?AMBER:0x26383f,{bucket:lit?GLOW:MATTE});}
}

export const STATIONS={'station-helm':{screens:[[-740,740]],keys:[-620,620]},
  'station-twin':{screens:[[-640,-20],[20,640]],keys:[-520,520]},
  'station-compact':{screens:[[-390,390]],keys:[-320,320]}};
export function placeStation(pen,design,tri,place={},variant=0,{keys=true}={}) {
  const move=placeDesign(pen,design,{...place,tri}),spec=STATIONS[design];
  spec.screens.forEach(([a,b],i)=>readout(pen,move,a,b,variant+i));
  if(keys)keyRows(pen,move,...spec.keys);
  return move;
}

// A wire globe and two orbit rings: the holographic display over the command table.
export function hologram(pen,move,centre=[0,1.62,0],r=.42) {
  const ring=(f,colour,n=16,width=.012)=>{for(let i=0;i<n;i++){const a=f(i/n*Math.PI*2),b=f((i+1)/n*Math.PI*2),mid=[0,1,2].map(k=>(a[k]+b[k])/2-centre[k]);
    pen.ribbon(move(a),move(b),width,mid,colour);}};
  const [x,y,z]=centre;
  for(const h of [-.55,0,.55]){const rr=r*Math.sqrt(1-h*h);ring(t=>[x+rr*Math.cos(t),y+r*h,z+rr*Math.sin(t)],h?DIM:CYAN);}
  for(const turn of [0,Math.PI/3,Math.PI*2/3])ring(t=>[x+r*Math.cos(t)*Math.cos(turn),y+r*Math.sin(t),z+r*Math.cos(t)*Math.sin(turn)],DIM);
  ring(t=>[x+r*1.55*Math.cos(t),y+r*.35*Math.cos(t),z+r*1.55*Math.sin(t)],AMBER,20,.01);
}
export function plotTable(pen,move) { // the chart lying in the table's well
  const flat=(x0,x1,z0,z1,colour)=>pen.quad(...[[x0,z1],[x1,z1],[x1,z0],[x0,z0]].map(([x,z])=>move([x,.919,z])),colour,{bucket:GLOW});
  for(let i=-3;i<=3;i++)flat(i*.42-.004,i*.42+.004,-.56,.56,0x1f5560);
  for(let k=-1;k<=1;k++)flat(-1.45,1.45,k*.3-.004,k*.3+.004,0x1f5560);
  for(const [x,z,col] of [[-1.05,-.22,CYAN],[-.62,.31,CYAN],[.78,-.36,AMBER],[1.18,.18,AMBER],[.2,.05,RED]])flat(x-.04,x+.04,z-.04,z+.04,col);
}

const single={
  'command-console':(pen,tri)=>{
    const move=placeDesign(pen,'command-console',{tri});
    [[-640,-344,2],[-296,296,1],[344,640,0]].forEach(([a,b,k])=>readout(pen,move,a,b,k));
    padMarks(pen,move,-560,-260);padMarks(pen,move,260,560);
  },
  'station-helm':(pen,tri)=>placeStation(pen,'station-helm',tri,{},1),
  'station-twin':(pen,tri)=>placeStation(pen,'station-twin',tri,{},0),
  'station-compact':(pen,tri)=>placeStation(pen,'station-compact',tri,{},2),
  'holo-table':(pen,tri)=>{const move=placeDesign(pen,'holo-table',{tri});plotTable(pen,move);hologram(pen,move);},
  'command-chair':(pen,tri)=>placeDesign(pen,'command-chair',{tri}),
  'cargo-crate':(pen,tri)=>placeDesign(pen,'cargo-crate',{tri}),
  'pump-skid':(pen,tri)=>placeDesign(pen,'pump-skid',{tri})
};

export function buildCadAssets(out=new URL('../assets/props/',import.meta.url)) {
  mkdirSync(out,{recursive:true});
  for(const [id,build] of Object.entries(single)){
    const w=workshop(id);build(w.pen(),w.m.tri);
    writeFileSync(new URL(id+'.glb',out),w.encode());
  }
}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop()))buildCadAssets();
