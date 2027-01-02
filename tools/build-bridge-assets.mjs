// The Measured Horizon command bridge: a modelled shell and, as a second file,
// its furnishings placed from the console, table and chair designs. Metres,
// floor at y=0, 20 x 16, viewing forward to -Z, open doorway at +Z.
// node tools/build-bridge-assets.mjs
import {writeFileSync} from 'node:fs';
import {workshop,C,GLOW,METAL} from './asset-shapes.mjs';
import {placeDesign,placeStation,hologram,plotTable} from './build-cad-assets.mjs';

const root=new URL('../assets/',import.meta.url);
const WALL=0x506171,WALL_LOW=0x2b383f,TRIM=0x1f2b31,PLATE=0x34454d,PLATE_B=0x2e3d45,GAP=0x10181b;

function shell() {
  const w=workshop('horizon-bridge','Relay command bridge',{shared:true}),p=w.pen();
  const glow=(a,b,c,d,colour)=>p.quad(a,b,c,d,colour,{bucket:GLOW});
  // Floor plates over a dark seam layer.
  p.quad([-10,-.02,8],[10,-.02,8],[10,-.02,-8],[-10,-.02,-8],GAP);
  for(let i=0;i<5;i++)for(let k=0;k<4;k++){
    const x0=-10+i*4+.035,x1=x0+3.93,z0=-8+k*4+.035,z1=z0+3.93;
    p.quad([x0,0,z1],[x1,0,z1],[x1,0,z0],[x0,0,z0],(i+k)%2?PLATE:PLATE_B);
  }
  // Command platform: an inlaid octagon, flush so nobody stands inside it.
  const oct=(rx,rz,cz=-1.7)=>[[-rx*.55,cz-rz],[rx*.55,cz-rz],[rx,cz-rz*.45],[rx,cz+rz*.45],[rx*.55,cz+rz],[-rx*.55,cz+rz],[-rx,cz+rz*.45],[-rx,cz-rz*.45]];
  const band=(outer,inner,y,colour,bucket)=>outer.forEach((a,i)=>{const j=(i+1)%8,b=outer[j],c=inner[j],d=inner[i];
    p.quad([a[0],y,a[1]],[d[0],y,d[1]],[c[0],y,c[1]],[b[0],y,b[1]],colour,{bucket});});
  band(oct(3.5,2.55),oct(3.28,2.37),.008,0x8a6a48,METAL);
  band(oct(3.24,2.34),oct(3.16,2.27),.01,C.warm,GLOW);
  band(oct(3.12,2.23),oct(2.35,1.5),.006,0x25343c);
  // Aisle lights from the doorway to the platform.
  for(const x of [-2.15,2.15])glow([x-.035,.012,7.7],[x+.035,.012,7.7],[x+.035,.012,1.1],[x-.035,.012,1.1],C.amber);

  for(const side of [-1,1]){
    const x=side*9.82,inward=side*-1;
    // A wall face seen from the room: z runs so the front points inward.
    const face=(depth,y0,y1,z0,z1,cols,bucket)=>{const X=x+inward*depth,a=side<0?z1:z0,b=side<0?z0:z1;
      p.quad([X,y0,a],[X,y0,b],[X,y1,b],[X,y1,a],cols,{bucket});};
    face(0,0,1.05,-8,8,[WALL_LOW,WALL_LOW,WALL_LOW,WALL_LOW]);
    face(0,1.05,4.7,-8,8,[0x394853,0x394853,0x66798a,0x66798a]);
    for(let k=0;k<6;k++){
      const z=-6.6+k*2.64;
      // Recessed bay between ribs: inset panel, then a readout or vent slats.
      face(.03,1.3,3.45,z-.98,z+.98,[0x24323b,0x24323b,0x3d4f5c,0x3d4f5c]);
      if(k%2){face(.05,2.05,3.0,z-.7,z+.7,0x0e3440,GLOW);
        for(let i=0;i<4;i++)face(.06,2.17+i*.2,2.22+i*.2,z-.58,z-.58+.45+((i*37)%70)/100,i===2?C.amber:0x4b9aa6,GLOW);
      }else for(let i=0;i<4;i++)face(.045,1.5+i*.17,1.57+i*.17,z-.62,z+.62,GAP);
    }
    for(let k=0;k<7;k++){const z=-7.9+k*2.633;
      p.box(x-(side>0?.34:0),x+(side<0?.34:0),0,4.55,z-.13,z+.13,TRIM,{open:['-y',side<0?'-x':'+x'],bevel:.07});}
    // Continuous ledge and cove light.
    p.box(x-(side>0?.24:0),x+(side<0?.24:0),1.05,1.17,-7.75,7.75,0x788b91,{open:[side<0?'-x':'+x'],bucket:METAL});
    face(.25,3.7,3.78,-7.7,7.7,C.warm,GLOW);
    p.box(x-(side>0?.36:0),x+(side<0?.36:0),3.82,3.98,-7.8,7.8,TRIM,{open:[side<0?'-x':'+x']});
  }
  // Forward wall: sill, canted brow and tapered mullions round an open aperture.
  const Z=-7.88;
  p.box(-10,10,0,.86,Z-.12,Z+.12,WALL_LOW,{open:['-y','-z']});
  p.box(-10,10,.86,1.0,Z-.16,Z+.36,0x788b91,{open:['-z'],bucket:METAL,bevel:.05});
  glow([-9.6,.78,Z+.13],[9.6,.78,Z+.13],[9.6,.82,Z+.13],[-9.6,.82,Z+.13],C.cool);
  p.quad([-10,3.88,Z+.55],[10,3.88,Z+.55],[10,4.06,Z-.1],[-10,4.06,Z-.1],TRIM);
  p.quad([-10,4.7,Z+.55],[-10,3.88,Z+.55],[10,3.88,Z+.55],[10,4.7,Z+.55],[WALL,0x394853,0x394853,WALL]);
  glow([-9.6,3.96,Z+.561],[9.6,3.96,Z+.561],[9.6,4.02,Z+.561],[-9.6,4.02,Z+.561],C.warm);
  for(const x of [-9.6,-5.4,0,5.4,9.6]){
    const lean=x*.022;
    p.prism('z',[[x-.2,1],[x+.2,1],[x+lean+.09,3.95],[x+lean-.09,3.95]],Z-.1,Z+.14,TRIM,{caps:[false,true]});
    glow([x-.02,1.15,Z+.146],[x+.02,1.15,Z+.146],[x+lean+.02,3.75,Z+.146],[x+lean-.02,3.75,Z+.146],C.cool);
  }
  // Rear wall and doorway.
  for(const [x0,x1] of [[-10,-1.55],[1.55,10]]){
    p.quad([x1,0,7.88],[x0,0,7.88],[x0,4.7,7.88],[x1,4.7,7.88],[WALL_LOW,WALL_LOW,WALL,WALL]);
    for(let x=x0+.9;x<x1-1;x+=2.6)p.quad([x+1.9,1.2,7.85],[x,1.2,7.85],[x,3.3,7.85],[x+1.9,3.3,7.85],[0x26343d,0x26343d,0x45596a,0x45596a]);
  }
  p.box(-1.75,1.75,3.35,3.75,7.6,7.9,TRIM,{open:['+z'],bevel:.08});
  for(const x of [-1.6,1.6]){p.box(x-.16,x+.16,0,3.35,7.62,7.9,TRIM,{open:['-y','+z'],bevel:.07});
    p.quad([x+.025,.2,7.615],[x-.025,.2,7.615],[x-.025,3.1,7.615],[x+.025,3.1,7.615],C.warm,{bucket:GLOW});}
  // Ceiling: dark field, deep beams, recessed light panels.
  p.quad([-10,4.72,-8],[10,4.72,-8],[10,4.72,8],[-10,4.72,8],0x141d21);
  for(const z of [-6,-3,0,3,6]){
    p.box(-9.8,9.8,4.42,4.72,z-.16,z+.16,TRIM,{open:['+y','-x','+x'],bevel:.08});
  }
  for(const z of [-4.5,-1.5,1.5,4.5])for(const x of [-6.2,6.2]){
    p.quad([x-1.35,4.71,z-.62],[x+1.35,4.71,z-.62],[x+1.35,4.71,z+.62],[x-1.35,4.71,z+.62],0x3a4b52);
    glow([x-1.05,4.7,z-.2],[x+1.05,4.7,z-.2],[x+1.05,4.7,z+.2],[x-1.05,4.7,z+.2],0xffd9a0);
  }
  // Halo over the platform, the landmark of the room.
  const outer=oct(2.6,1.75),inner=oct(2.25,1.45),H=3.86,L=4.04;
  outer.forEach((a,i)=>{const j=(i+1)%8,b=outer[j],c=inner[j],d=inner[i];
    p.quad([a[0],H,a[1]],[b[0],H,b[1]],[c[0],H,c[1]],[d[0],H,d[1]],TRIM);
    p.quad([a[0],H,a[1]],[a[0],L,a[1]],[b[0],L,b[1]],[b[0],H,b[1]],0x6c7f86,{bucket:METAL,both:true});
    p.quad([d[0],H,d[1]],[c[0],H,c[1]],[c[0],H+.06,c[1]],[d[0],H+.06,d[1]],C.cool,{bucket:GLOW,both:true});
    if(i%2===0)p.box(a[0]-.03,a[0]+.03,L,4.72,a[1]-.03,a[1]+.03,TRIM,{open:['-y','+y']});});
  return w;
}

function dressing() {
  const w=workshop('bridge-dressing','Relay bridge furnishings',{shared:true}),p=w.pen(),place=(at,turn)=>({at,turn,tint:w.tint});
  // Four crew stations angled toward the command table; screens face their user.
  [[-6.25,-5.55,.42,0],[6.25,-5.55,-.42,1],[-6.6,-2.3,.9,2],[6.6,-2.3,-.9,0]].forEach(([x,z,turn,variant],i)=>
    placeStation(p,i<2?'station-helm':'station-twin',w.m.tri,place([x,0,z],turn),variant,{keys:i>1}));
  // Chairs sit on each station's +Z side and face it.
  for(const [x,z,turn] of [[-5.55,-1.45,.9],[5.55,-1.45,-.9]])placeDesign(p,'command-chair',{...place([x,0,z],turn+Math.PI),tri:w.m.tri});
  // The table sits where the prologue's desk is, so its seven camera shots and
  // actor marks work unchanged. The hologram is kept off to one side, out of them.
  const table=placeDesign(p,'holo-table',{...place([-.25,0,-.97],0),tri:w.m.tri});
  plotTable(p,table);hologram(p,table,[1.55,1.36,0],.2);
  return w;
}

for(const [path,build] of [['interiors/horizon-bridge.glb',shell],['interiors/bridge-dressing.glb',dressing]])
  writeFileSync(new URL(path,root),build().encode());
