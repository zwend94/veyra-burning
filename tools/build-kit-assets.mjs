// Modular families built from the shape kit: ship interiors and lighting, Veyra
// street architecture, and Kharuun settlement pieces. Variants share a function.
// Metres, Y up, fronts toward +Z, origin on the ground at the middle.
// node tools/build-kit-assets.mjs
import { pathToFileURL } from 'node:url';
import {writeFileSync,mkdirSync} from 'node:fs';
import {workshop,C,GLOW,METAL,mix,fitted} from './asset-shapes.mjs';

const root=new URL('../assets/',import.meta.url);
const built={};
function asset(path,title,build) {
  const name=path.split('/').pop(),w=workshop(name,title,{shared:true});
  build(w.pen(),w);built[path]=w;
}
const glowQuad=(p,x0,x1,y0,y1,z,colour)=>p.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],colour,{bucket:GLOW});
const wallQuad=(p,x0,x1,y0,y1,z,colour)=>p.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],colour);
const flatQuad=(p,x0,x1,z0,z1,y,colour,bucket)=>p.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],colour,{bucket});

// ---- Spacecraft interiors -------------------------------------------------
const HULL=0x506171,HULL_DARK=0x26343b,FRAME=0x1f2b31;

// 3 m wide, 3 m tall, 4 m long; repeat along Z at a 4 m pitch.
asset('interiors/corridor-section','Ship corridor section',p=>{
  flatQuad(p,-1.5,1.5,-2,2,0,0x141d21);
  for(const z of [-1,1])flatQuad(p,-1.1,1.1,z-.96,z+.96,.012,z<0?0x34454d:0x2e3d45);
  for(const x of [-1.28,1.28])flatQuad(p,x-.03,x+.03,-2,2,.014,C.amber,GLOW);
  for(const s of [-1,1]){
    const X=s*1.5,face=(dx,y0,y1,z0,z1,col,bucket)=>{const x=X-s*dx,a=s<0?z1:z0,b=s<0?z0:z1;
      p.quad([x,y0,a],[x,y0,b],[x,y1,b],[x,y1,a],col,{bucket});};
    face(0,0,3,-2,2,[HULL_DARK,HULL_DARK,HULL,HULL]);
    for(const z of [-1,1]){face(.02,.45,2.2,z-.82,z+.82,[0x24323b,0x24323b,0x3d4f5c,0x3d4f5c]);
      for(let i=0;i<3;i++)face(.035,.62+i*.14,.68+i*.14,z-.55,z+.55,0x10181b);}
    face(.03,1.45,1.9,-.15,.15,0x0e3440,GLOW);face(.045,1.72,1.76,-.11,.07,C.cool,GLOW);face(.045,1.6,1.64,-.11,.11,C.amber,GLOW);
    for(const z of [-2,0,2]){const z0=Math.max(-2,z-.12),z1=Math.min(2,z+.12);
      p.box(s<0?X:X-.16,s<0?X+.16:X,0,2.62,z0,z1,FRAME,{open:['-y',s<0?'-x':'+x'],bevel:.04});
      p.prism('z',s<0?[[X,2.55],[X+.16,2.55],[X+.6,3],[X,3]]:[[X-.6,3],[X-.16,2.55],[X,2.55],[X,3]],z0,z1,FRAME);}
    p.quad(...(s<0?[[X+.02,2.55,2],[X+.02,2.55,-2],[X+.58,2.98,-2],[X+.58,2.98,2]]:[[X-.02,2.55,-2],[X-.02,2.55,2],[X-.58,2.98,2],[X-.58,2.98,-2]]),0x3a4a54);
    face(.19,.18,.23,-2,2,C.warm,GLOW);
    p.box(s<0?X:X-.11,s<0?X+.11:X,.95,1.03,-2,2,0x788b91,{open:[s<0?'-x':'+x'],bucket:METAL});
  }
  p.quad([-1.5,3,-2],[1.5,3,-2],[1.5,3,2],[-1.5,3,2],0x18232a);
  for(const z of [-1,1])p.quad([-.42,2.99,z-.55],[.42,2.99,z-.55],[.42,2.99,z+.55],[-.42,2.99,z+.55],0xffd9a0,{bucket:GLOW});
});

// Two sliding leaves in a frame; the leaves are nodes and carry the clip.
asset('interiors/bulkhead-door','Bulkhead door',(p,w)=>{
  for(const x of [-1.5,1.5])p.box(x-.3,x+.3,0,2.9,-.22,.22,HULL,{bevel:.09,open:['-y']});
  p.box(-1.8,1.8,2.66,3.1,-.24,.24,FRAME,{bevel:.09});
  p.box(-1.2,1.2,0,.04,-.24,.24,0x788b91,{open:['-y'],bucket:METAL});
  for(const z of [-.245,.245]){const s=Math.sign(z);
    p.quad([-.35*s,2.8,z],[.35*s,2.8,z],[.35*s,2.94,z],[-.35*s,2.94,z],C.warm,{bucket:GLOW});
    for(const x of [-1.5,1.5])p.quad([x-.04*s,.4,z],[x+.04*s,.4,z],[x+.04*s,2.3,z],[x-.04*s,2.3,z],C.cool,{bucket:GLOW});}
  const leaves=[-1,1].map(s=>{
    const node=w.m.group(s<0?'leaf.L':'leaf.R',[s*.6,0,0],w.root),q=w.pen(node);
    q.box(-.6,.6,.04,2.66,-.09,.09,0x43545f,{open:['-y','+y'],bevel:.02});
    for(const z of [-.1,.1]){const f=Math.sign(z),rect=(x0,x1,y0,y1,col,bucket)=>
        q.quad([f>0?x0:x1,y0,z],[f>0?x1:x0,y0,z],[f>0?x1:x0,y1,z],[f>0?x0:x1,y1,z],col,{bucket});
      rect(-.42,.42,.3,1.15,0x31414b);rect(-.42,.42,1.75,2.4,0x31414b);
      rect(-.25,.25,1.95,2.2,0x0e3440,GLOW);
      for(let i=0;i<3;i++)rect(-.42,.42,1.32+i*.11,1.37+i*.11,i===1?C.amber:0x1a252a,i===1?GLOW:0);
      rect(s<0?.53:-.57,s<0?.57:-.53,.1,2.6,C.amber,GLOW);}
    return node;
  });
  w.m.clips.push({name:'Cycle',times:[0,1,1.9,3.9,4.8],tracks:leaves.map((node,i)=>{
    const s=i?1:-1,shut=[s*.6,0,0],open=[s*1.68,0,0];
    return [node,'translation',[shut,shut,open,open,shut]];})});
});

asset('props/deck-lamp','Deck lamp post',p=>{
  p.prism('y',p.ngon(0,0,.24),0,.09,FRAME);p.prism('y',p.ngon(0,0,.07),.09,2.05,HULL,{caps:[false,false]});
  p.prism('y',p.ngon(0,0,.11),.78,.9,C.copper,{bucket:METAL});
  p.prism('y',p.ngon(0,0,.17),2.05,2.12,FRAME);p.prism('y',p.ngon(0,0,.13),2.12,2.42,0xffd9a0,{bucket:GLOW,caps:[false,false]});
  for(const [x,z] of p.ngon(0,0,.145,4,0))p.box(x-.012,x+.012,2.12,2.42,z-.012,z+.012,FRAME,{open:['-y','+y']});
  p.prism('y',p.ngon(0,0,.2),2.42,2.5,FRAME);
});

// ---- Veyra street architecture ---------------------------------------------
const CREAM=0xc9bda0,STEEL=0x66727c,DARK=0x24262e,RUST=0x8a4a32,TEAL=0x2b6e73,EMBER=0xc25a30,WINDOW=0xffd79a;
function window_(p,x,y,w,h,z,lit) {
  wallQuad(p,x-w/2-.07,x+w/2+.07,y-.07,y+h+.07,z+.012,DARK);
  if(lit)glowQuad(p,x-w/2,x+w/2,y,y+h,z+.022,[0xc89455,0xc89455,WINDOW,WINDOW]);
  else wallQuad(p,x-w/2,x+w/2,y,y+h,z+.022,0x213438);
  wallQuad(p,x-.02,x+.02,y,y+h,z+.032,DARK);wallQuad(p,x-w/2,x+w/2,y+h*.62,y+h*.62+.04,z+.032,DARK);
  p.box(x-w/2-.14,x+w/2+.14,y-.13,y-.07,z,z+.16,STEEL,{open:['-z']});
}
// A 3.2 m wide, two-storey bay. Ground floor: a door and window, or a shop awning.
function facade(p,{wall,trim,shop}) {
  p.box(-1.6,1.6,0,6.4,-.5,0,wall,{open:['-y','-z']});
  p.box(-1.66,1.66,0,.34,-.5,.14,DARK,{open:['-y','-z'],bevel:.04});
  p.box(-1.62,1.62,3.02,3.24,-.5,.22,trim,{open:['-z'],bevel:.04});
  p.box(-1.7,1.7,6.4,6.68,-.55,.3,DARK,{open:['-z'],bevel:.06});
  for(const x of [-1.5,1.5])p.box(x-.1,x+.1,.34,6.4,0,.12,trim,{open:['-z','-y','+y'],bevel:.03});
  for(const [i,x] of [-.68,.68].entries())window_(p,x,3.9,.95,1.5,0,i===(shop?1:0));
  // Balcony with a slatted rail under the upper windows.
  p.box(-1.3,1.3,3.62,3.72,0,.62,STEEL,{open:['-z'],bucket:METAL});
  p.box(-1.3,1.3,4.42,4.48,.56,.62,DARK);
  for(let i=0;i<11;i++){const x=-1.27+i*.254;p.box(x-.016,x+.016,3.72,4.42,.57,.61,DARK,{open:['-y','+y']});}
  for(const x of [-1.2,1.2])p.prism('x',[[3.2,0],[3.62,0],[3.62,.5]],x-.04,x+.04,DARK);
  if(shop){
    window_(p,0,.85,2.4,1.55,0,true);
    for(const x of [-.72,0,.72])wallQuad(p,x-.2,x+.2,.95,1.35+Math.abs(x)*.2,.04,0x4a3220);
    for(let i=0;i<8;i++){const x0=-1.45+i*.3625,x1=x0+.3625,col=i%2?CREAM:EMBER;
      p.quad([x0,2.5,.85],[x1,2.5,.85],[x1,2.98,.02],[x0,2.98,.02],col,{both:true});
      p.quad([x0,2.34,.85],[x1,2.34,.85],[x1,2.5,.85],[x0,2.5,.85],col,{both:true});}
  }else{
    wallQuad(p,-1.18,-.18,.34,2.55,.012,DARK);wallQuad(p,-1.1,-.26,.34,2.47,.022,trim);
    glowQuad(p,-.9,-.46,1.75,2.2,.032,0xc89455);glowQuad(p,-.95,-.41,2.66,2.78,.032,C.warm);
    window_(p,.72,1.0,.9,1.35,0,false);
  }
  // Use explains shape: a drain pipe and a wall unit.
  p.prism('y',p.ngon(1.3,.19,.06,6),.34,6.4,RUST,{caps:[false,false],bucket:METAL});
  p.box(-1.32,-.86,5.55,5.95,0,.26,STEEL,{open:['-z'],bevel:.03});
  for(let i=0;i<3;i++)wallQuad(p,-1.26,-.92,5.62+i*.09,5.66+i*.09,.262,DARK);
}
asset('buildings/facade-bay','Veyra residential facade bay',p=>facade(p,{wall:0x8a7668,trim:0x5d6b6e,shop:false}));
asset('buildings/facade-bay-shop','Veyra shopfront facade bay',p=>facade(p,{wall:0x76838e,trim:TEAL,shop:true}));

// A single-storey stall front, sharing the bay's window and palette.
asset('buildings/storefront-provisions','Provisions storefront',p=>{
  p.box(-2.6,2.6,0,3.5,-.6,0,0x76694f,{open:['-y','-z'],bevel:.08});
  p.box(-2.7,2.7,3.5,3.74,-.66,.24,DARK,{open:['-z'],bevel:.05});
  window_(p,-1.35,.95,1.6,1.5,0,true);
  wallQuad(p,.02,2.34,0,2.62,.012,DARK);glowQuad(p,.12,2.24,.95,2.52,.022,[0x6e4c2c,0x6e4c2c,0xc89455,0xc89455]);
  p.box(.1,2.26,0,.95,0,.55,TEAL,{open:['-y','-z'],bevel:.05});
  p.box(.02,2.34,.95,1.02,0,.66,C.copper,{open:['-z'],bucket:METAL});
  for(let row=0;row<2;row++)for(let i=0;i<6;i++)wallQuad(p,.24+i*.34,.46+i*.34,1.5+row*.45,1.72+row*.45+(i%3)*.05,.032,[EMBER,CREAM,TEAL,RUST][(i+row)%4]);
  p.box(-2.1,2.1,2.82,3.34,0,.14,DARK,{open:['-z']});
  for(const [x,wd] of [[-1.7,.3],[-1.25,.42],[-.68,.2],[-.32,.34],[.18,.55],[.88,.24],[1.26,.44]])glowQuad(p,x,x+wd,2.98,3.17,.145,C.cool);
  for(const x of [-2.4,2.4]){p.box(x-.09,x+.09,1.9,2.3,0,.24,DARK,{open:['-z']});glowQuad(p,x-.06,x+.06,1.96,2.24,.245,C.warm);}
});

// 8 m elevated walkway span with rails; repeat along X. Deck top at y=0.
asset('buildings/skywalk-span','Skywalk span',p=>{
  p.box(-4,4,-.16,0,-1.2,1.2,0x5d666e,{open:['-x','+x']});
  for(let i=0;i<8;i++)flatQuad(p,-3.97+i,-3.03+i,-1.02,1.02,.006,i%2?0x6e7078:0x646a72);
  for(const z of [-1.2,1.08]){
    p.box(-4,4,-.62,-.16,z,z+.12,DARK,{bevel:.03,open:['-x','+x']});
    for(let i=0;i<8;i++){const x=-4+i;
      p.prism('z',[[x,-.6],[x+.08,-.6],[x+1,-.2],[x+.92,-.2]],z+.03,z+.09,STEEL);}
    for(const x of [-3.9,-1.95,0,1.95,3.9])p.box(x-.04,x+.04,0,1.08,z+.02,z+.1,DARK,{open:['-y']});
    p.box(-4,4,1.08,1.15,z,z+.12,STEEL,{bucket:METAL,open:['-x','+x']});
    p.box(-4,4,.55,.59,z+.04,z+.08,STEEL,{bucket:METAL,open:['-x','+x']});
  }
  for(const z of [-1.04,1.04])flatQuad(p,-4,4,z-.03,z+.03,.014,C.amber,GLOW);
});

// ---- Kharuun ----------------------------------------------------------------
const SAND=C.sand,PALE=C.pale,ADOBE=0x8f5f43,CLOTH=0x2f6a68,IRON=0x4a443c;

// Eight-sided pressed-earth dwelling with a capped roof and a shaded door.
export function kharuunHab(p,tier=0){
  const ring=r=>p.ngon(0,0,r,8);
  p.prism('y',ring(3.15),0,.3,IRON);
  p.prism('y',ring(2.9),.3,2.5,ADOBE,{caps:[false,false]});
  p.prism('y',ring(3.12),2.5,2.74,PALE);
  const a=ring(3.0),b=ring(1.5),c=ring(.55);
  for(let i=0;i<8;i++){const j=(i+1)%8;
    p.quad([a[j][0],2.74,a[j][1]],[a[i][0],2.74,a[i][1]],[b[i][0],3.55,b[i][1]],[b[j][0],3.55,b[j][1]],i%2?SAND:0xb9855a);
    p.quad([b[j][0],3.55,b[j][1]],[b[i][0],3.55,b[i][1]],[c[i][0],3.86,c[i][1]],[c[j][0],3.86,c[j][1]],i%2?0xb9855a:SAND);}
  p.prism('y',c,3.86,4.05,IRON);
  const face=2.9*Math.cos(Math.PI/8);
  p.box(-.72,.72,.3,2.25,face-.1,face+.14,PALE,{bevel:.06,open:['-z','-y']});
  wallQuad(p,-.5,.5,.3,2.02,face+.145,0x2a1f19);glowQuad(p,-.34,.34,1.5,1.82,face+.15,0xc89455);
  p.quad([-1.15,2.12,face+1.15],[1.15,2.12,face+1.15],[1.15,2.5,face],[-1.15,2.5,face],CLOTH,{both:true});
  for(const x of [-1.08,1.08])p.box(x-.04,x+.04,0,2.14,face+1.08,face+1.16,IRON,{open:['-y']});
  for(const turn of [-Math.PI/2,Math.PI/2,Math.PI/4*3]){
    const n=[Math.sin(turn),Math.cos(turn)],t=[n[1],-n[0]],d=face+.015;
    const at=(u,y)=>[n[0]*d+t[0]*u,y,n[1]*d+t[1]*u];
    p.quad(at(-.42,1.25),at(.42,1.25),at(.42,1.85),at(-.42,1.85),0x2a1f19);
    const e=face+.025,g=(u,y)=>[n[0]*e+t[0]*u,y,n[1]*e+t[1]*u];
    p.quad(g(-.32,1.34),g(.32,1.34),g(.32,1.76),g(-.32,1.76),0xd9a05f,{bucket:GLOW});
  }
  if(tier>0){
    // Local carved timber, weathered ceramic and fabric details. All inside
    // the original dwelling footprint; no doors, windows or walk routes move.
    const wall=(turn,u0,u1,y0,y1,d,c)=>{const n=[Math.sin(turn),Math.cos(turn)],t=[n[1],-n[0]];
      const at=(u,y)=>[n[0]*d+t[0]*u,y,n[1]*d+t[1]*u];
      p.quad(at(u0,y0),at(u1,y0),at(u1,y1),at(u0,y1),c,{both:true});};
    // Raised masonry foot band, carved cap and upright corner braces.
    for(let i=0;i<8;i++){
      const turn=i*Math.PI/4;
      wall(turn,-1.06,1.06,.36,.45,face+.025,0xb68c68);
      wall(turn,-1.04,1.04,2.32,2.45,face+.025,0xd9b48c);
      for(const u of [-.99,.99])wall(turn,u-.044,u+.044,.45,2.32,face+.028,0x6f4d38);
      if(i!==0){
        const window=[2,6,3].includes(i),u0=window?-.45:-.59,u1=-u0;
        if(!window)wall(turn,u0,u1,1.12,1.83,face+.027,0x674d3b);
        for(const y of [1.14,1.85])wall(turn,u0-.09,u1+.09,y,y+.075,face+.048,0xc2a080);
        for(const u of [u0,u1])wall(turn,u-.05,u+.05,1.14,1.925,face+.052,0x78614a);
        if(tier>1){
          // Fine shutters and distinct staggered ceramic inlays retain the
          // warm settlement palette at a closer street-level viewing angle.
          for(let u=u0+.13;u<u1-.05;u+=.16)wall(turn,u-.027,u+.027,1.22,1.83,face+.06,0x9e8260);
          for(const y of [.68,.94,2.09])for(let u=-.82;u<.7;u+=.46)
            wall(turn,u,u+.31,y,y+.052,face+.032,((i+Math.round(u*10))%3)?0xa57452:0xd1a67d);
        }
      }
    }
    // Door lintel and inset fittings; front steps stay at the same location.
    p.box(-.86,.86,2.19,2.29,face+.145,face+.24,0x806249,{bevel:.025});
    for(const x of [-.62,.62])p.box(x-.038,x+.038,.34,2.17,face+.16,face+.22,0xb78b5b,{bevel:.018});
    p.box(.29,.39,.91,1.12,face+.15,face+.21,0x9f7850,{bevel:.022});
    for(const x of [-.95,.95])p.box(x-.045,x+.045,2.1,2.14,face+.22,face+1.11,0xb4a283);
    if(tier>1){
      // Roof ribs follow precisely the original sloping facets and the woven
      // canopy has its own visible, alternating stitched bands.
      for(let i=0;i<8;i++){
        const j=(i+1)%8,k=.075;
        const mix=(r,t,y)=>[r[i][0]*(1-t)+r[j][0]*t,y,r[i][1]*(1-t)+r[j][1]*t];
        for(const t of [.16,.5,.84]){
          p.quad(mix(a,t-k,2.765),mix(a,t+k,2.765),mix(b,t+k,3.575),mix(b,t-k,3.575),0x8f5f3f,{both:true});
          p.quad(mix(b,t-k,3.575),mix(b,t+k,3.575),mix(c,t+k,3.875),mix(c,t-k,3.875),0xc3a27b,{both:true});
        }
      }
      for(let i=0;i<9;i++){
        const x=-1.08+i*.245,col=i%2?0x476e68:0x9e9169;
        p.quad([x,2.135,face+1.12],[x+.105,2.135,face+1.12],[x+.105,2.51,face+.02],[x,2.51,face+.02],col,{both:true});
      }
      for(const x of [-.5,.5])for(let y=.58;y<1.45;y+=.22)
        p.box(x-.024,x+.024,y,y+.035,face+.21,face+.23,0xd9bc84,{bevel:.008});
    }
  }
  if(tier===3){
    // Cool glazed tesserae, timber peg heads and shaded lintel carving on
    // every facet. The original silhouette and approach clearances stay.
    for(let faceIndex=0;faceIndex<8;faceIndex++){
      const a=faceIndex*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
      const q=(u,y,d)=>[s*d+c*u,y,c*d-s*u];
      for(let k=0;k<13;k++){
        const u=-.94+k*.148, y=2.38+(k%2)*.031, d=face+.057;
        p.quad(q(u,y,d),q(u+.064,y+.066,d),q(u+.128,y,d),q(u+.064,y-.061,d),k%2?0x326965:0xc9a66f,{both:true});
      }
      for(let j=0;j<5;j++)for(const u of [-.99,.99]){
        const y=.51+j*.39,d=face+.044;
        p.quad(q(u-.041,y,d),q(u,y+.039,d),q(u+.041,y,d),q(u,y-.039,d),0xc7a688,{both:true});
      }
    }
    for(let i=0;i<11;i++){
      const x=(i-5)*.139;
      p.box(x-.04,x+.04,2.199,2.278,face+.238,face+.265,i%2?0xb38a61:0x58716a,{bevel:.014});
    }
  }
}
asset('buildings/kharuun-hab','Kharuun settlement dwelling',p=>kharuunHab(p));
for(const [tier,label] of [[1,'medium'],[2,'high']])asset('buildings/kharuun-hab-'+label,'Kharuun settlement dwelling',p=>kharuunHab(p,tier));

// A dew condenser and tank on a braced stand: water is the politics here.
asset('props/kharuun-condenser','Kharuun water condenser',p=>{
  for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.box(x-.08,x+.08,0,2.2,z-.08,z+.08,IRON,{open:['-y']});
  for(const z of [-1,1]){p.prism('z',[[-1,.3],[-.9,.3],[1,1.9],[.9,1.9]],z-.03,z+.03,IRON);p.prism('z',[[.9,.3],[1,.3],[-.9,1.9],[-1,1.9]],z-.03,z+.03,IRON);}
  p.box(-1.25,1.25,2.2,2.36,-1.25,1.25,0x6d5544,{bevel:.04});
  p.prism('y',p.ngon(0,0,1.05,12),2.36,4.1,0xb0967a,{bucket:METAL,caps:[false,false]});
  for(const y of [2.55,3.25,3.9])p.prism('y',p.ngon(0,0,1.09,12),y,y+.12,C.copper,{bucket:METAL,caps:[false,false]});
  const top=p.ngon(0,0,1.12,12);
  top.forEach((a,i)=>{const b=top[(i+1)%12];p.quad([b[0],4.1,b[1]],[a[0],4.1,a[1]],[0,4.55,0],[0,4.55,0],i%2?0x8a6f58:0x9c7f63);});
  for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    p.quad([c*1.1,2.6,s*1.1],[c*1.75,2.95,s*1.75],[c*1.75,3.85,s*1.75],[c*1.1,3.9,s*1.1],CLOTH,{both:true});}
  p.prism('y',p.ngon(.0,1.25,.09,6),.45,2.6,C.copper,{bucket:METAL});
  p.box(-.16,.16,.75,1.05,1.2,1.42,IRON,{bevel:.03});glowQuad(p,-.09,.09,.86,.96,1.425,C.cool);
  p.box(-.45,.45,0,.42,1.05,1.7,0x6d5544,{bevel:.05,open:['-y']});flatQuad(p,-.37,.37,1.12,1.62,.43,0x3f8a92);
});

function kharuunStall(p,tier=0){
  for(const x of [-1.35,1.35])for(const z of [-.75,.75])p.box(x-.05,x+.05,0,z>0?2.15:2.5,z-.05,z+.05,IRON,{open:['-y']});
  for(let i=0;i<6;i++){const x0=-1.5+i*.5,x1=x0+.5,col=i%2?PALE:CLOTH;
    p.quad([x0,2.12,1.02],[x1,2.12,1.02],[x1,2.52,-.82],[x0,2.52,-.82],col,{both:true});
    p.quad([x0,1.93,1.02],[x1,1.93,1.02],[x1,2.12,1.02],[x0,2.12,1.02],col,{both:true});}
  p.box(-1.3,1.3,.78,.9,-.35,.68,0x6d5544,{bevel:.025});
  p.box(-1.25,1.25,0,.78,.52,.6,ADOBE,{open:['-y']});
  for(let i=0;i<5;i++){const x=-1+i*.5;
    p.box(x-.19,x+.19,.9,1.04,-.05,.42,IRON,{bevel:.02,open:['-y']});
    for(const [u,v,h] of [[-.08,.08,.11],[.07,.18,.14],[-.02,.3,.09]])p.prism('y',p.ngon(x+u,v,.075,5),1.04,1.04+h,[EMBER,SAND,CLOTH,PALE,RUST][i],{caps:[false,true]});}
  for(const x of [-.9,.95])p.prism('y',p.ngon(x,-.6,.22,8),0,.55,RUST,{caps:[false,true]});
  p.box(-.06,.06,1.62,1.82,.8,.92,IRON);glowQuad(p,-.045,.045,1.645,1.795,.925,C.warm);
  if(tier){
    // Canvas seams, underside braces and framed trading counter. Relief is
    // contained within the original shade/stock footprint and solid volume.
    for(const x of [-1,-.5,0,.5,1]){
      p.quad([x-.018,2.10,1.015],[x+.018,2.10,1.015],[x+.018,2.50,-.80],[x-.018,2.50,-.80],IRON,{both:true});
      p.box(x-.022,x+.022,1.945,2.105,.995,1.017,PALE);
    }
    for(const x of [-1.34,1.34]){
      p.box(x-.035,x+.035,2.04,2.09,-.75,.93,IRON);
      p.box(x-.073,x+.073,1.89,1.97,.68,.82,RUST);
      p.box(x-.073,x+.073,2.30,2.38,-.81,-.68,RUST);
    }
    for(const x of [-.92,-.31,.31,.92]){
      p.box(x-.235,x+.235,.17,.23,.59,.64,RUST);
      p.box(x-.235,x+.235,.54,.60,.59,.64,RUST);
    }
  }
  if(tier===2){
    // Original stock bins gain inset shelf lips and shaped woven rims; no
    // new commodities or merchant state. Small original jar collars retain
    // the existing service-counter access and silhouette.
    for(let i=0;i<5;i++){
      const x=-1+i*.5;
      p.box(x-.20,x+.20,1.04,1.075,.39,.43,PALE);
      p.box(x-.20,x-.165,1.04,1.075,-.05,.39,PALE);
      p.box(x+.165,x+.20,1.04,1.075,-.05,.39,PALE);
    }
    for(const x of [-.9,.95]){
      p.prism('y',p.ngon(x,-.6,.205,8),.47,.50,PALE,{caps:[false,false]});
      p.prism('y',p.ngon(x,-.6,.18,8),.545,.57,IRON,{caps:[false,false]});
    }
  }
}
asset('props/kharuun-stall','Kharuun market stall',p=>kharuunStall(p));
for(const [tier,label] of [[1,'medium'],[2,'high']])asset('props/kharuun-stall-'+label,'Kharuun market stall',p=>kharuunStall(p,tier));

// Dry-country plants: flat blades that read from any side. Each blade bends in two segments and
// narrows to a point; tufts are fitted onto the committed footprint, so nothing about placement moves.
asset('environments/kharuun-scrub','Kharuun scrub cluster',p=>{
  let seed=11;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const L=fitted(p,[-1.059,1.144,-.978,.845,1.091]);
  for(const [cx,cz,n,h] of [[0,0,26,.95],[.9,.45,15,.6],[-.75,.6,11,.45],[-.55,-.7,17,.7]]){
    for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,lean=.12+rnd()*.42,len=h*(.55+rnd()*.6),w=.035+rnd()*.035,dry=i%3===0,bend=(rnd()-.35)*.28;
      const base=[cx+Math.cos(a)*.08,0,cz+Math.sin(a)*.08],dx=Math.cos(a),dz=Math.sin(a);
      const at=(t,out)=>[base[0]+dx*len*lean*out,len*t,base[2]+dz*len*lean*out];
      const mid=at(.55,.28+bend),tip=at(1,1);
      const s=[-Math.sin(a)*w,0,Math.cos(a)*w],wide=.82;
      const g=dry?[0x6e4f36,0xa88050,0xc0a060]:[0x3f4a2e,0x66724a,0x9a9a5e];
      L.quad([base[0]-s[0],0,base[2]-s[2]],[base[0]+s[0],0,base[2]+s[2]],[mid[0]+s[0]*wide,mid[1],mid[2]+s[2]*wide],[mid[0]-s[0]*wide,mid[1],mid[2]-s[2]*wide],[g[0],g[0],g[1],g[1]],{both:true});
      L.quad([mid[0]-s[0]*wide,mid[1],mid[2]-s[2]*wide],[mid[0]+s[0]*wide,mid[1],mid[2]+s[2]*wide],[tip[0]+s[0]*.1,tip[1],tip[2]+s[2]*.1],[tip[0]-s[0]*.1,tip[1],tip[2]-s[2]*.1],[g[1],g[1],g[2],g[2]],{both:true});
    }
    L.prism(p.ngon(cx,cz,.16,6),0,.07,IRON);
  }
  L.emit();
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for(const [path,w] of Object.entries(built)){
    if(process.argv.includes('--quality-variants') !== /kharuun-(?:hab|stall)-(medium|high)$/.test(path))continue;
    if(process.argv.includes('--stall-only')&&!/kharuun-stall-(medium|high)$/.test(path))continue;
    const url=new URL(path+'.glb',root);mkdirSync(new URL('./',url),{recursive:true});writeFileSync(url,w.encode());
  }
}
