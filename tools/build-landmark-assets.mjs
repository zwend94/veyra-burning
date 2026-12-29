// Original metropolitan landmarks: Dominion civic, Listener temple, transport
// and street-level homes and trade. Metres, floor origin y=0, +Z approach side.
// Visual geometry only: the consumer owns collision, triggers and placement.
import {writeFileSync} from 'node:fs';
import {workshop,MATTE,GLOW,METAL} from './asset-shapes.mjs';

// Dominion: charcoal and violet slabs and fins. Listener: pre-Dominion ringing
// stone, alloy that does not rust, teal channels. Civil: warm stacked boxes.
const P={dom:0x2b2b35,domMid:0x45455a,domEdge:0x8f8aa0,violet:0xa06bff,
  stone:0x5f6b72,stoneDark:0x39444d,stonePale:0x94a4b2,alloy:0x7d8b8c,teal:0x4fd8d0,
  wall:0x7a6456,wall2:0x9a8068,trim:0xc7b59a,glass:0x25465a,amber:0xffb35c,steel:0x50586a,cream:0xe3dce3,green:0x4f6b45,water:0x2f6b7a};

function build(id,dir,fn){
  const w=workshop(id,id,{shared:true}),p=w.pen();
  const box=(x,y,z,w_,h,d,c,b=0,m=MATTE)=>p.box(x-w_/2,x+w_/2,y,y+h,z-d/2,z+d/2,c,{bevel:b,bucket:m,open:y===0&&b===0?['-y']:[]});
  const light=(x,y,z,w_,h,d,c)=>box(x,y,z,w_,h,d,c,0,GLOW);
  const cyl=(x,y,z,r,h,c,n=10,m=MATTE)=>p.prism('y',p.ngon(x,z,r,n),y,y+h,c,{bucket:m,caps:[y!==0,true]});
  // Tapered n-sided shaft, as stacked straight drums so every face stays convex.
  const taper=(x,y,z,r0,r1,h,c,steps=4,n=8)=>{for(let i=0;i<steps;i++)cyl(x,y+h*i/steps,z,r0+(r1-r0)*i/(steps-1||1),h/steps,c,n);};
  // Annular band. axis 'y' lies flat at height a..a+t; axis 'z' stands upright.
  const ring=(axis,cu,cv,r0,r1,a,t,c,{from=0,to=Math.PI*2,n=24,m=MATTE}={})=>{
    for(let i=0;i<n;i++){
      const q=from+(to-from)*i/n,s=from+(to-from)*(i+1)/n,at=(r,v)=>[cu+r*Math.cos(v),cv+r*Math.sin(v)];
      p.prism(axis,[at(r0,q),at(r1,q),at(r1,s),at(r0,s)],a,a+t,c,{bucket:m});
    }
  };
  // Tall pointed arch standing in the x/y plane: two struck arcs over two piers.
  const arch=(x,z,half,spring,thick,depth,c,n=7)=>{
    for(const side of [-1,1]){
      box(x+side*(half+thick/2),0,z,thick,spring,depth,c,.06);
      const from=side<0?Math.PI*2/3:0,to=side<0?Math.PI:Math.PI/3;
      ring('z',x-side*half,spring,half*2,half*2+thick,z-depth/2,depth,c,{from,to,n});
    }
  };
  fn({p,box,light,cyl,taper,ring,arch});
  if((!process.argv.includes('--residence-only')||/residence-stack-(medium|high)$/.test(id))&&process.argv.includes('--quality-variants')===/(?:listener-(?:gate|hall|cell)|market-arcade|residence-stack)-(?:medium|high)$/.test(id))writeFileSync(new URL('../assets/'+dir+'/'+id+'.glb',import.meta.url),w.encode());
}

// ---------------------------------------------------------------- government
build('dominion-assembly-front','buildings',({box,light})=>{
  for(let i=0;i<3;i++)box(0,i*.3,3.6-i*.7,28-i*1.4,.3,3.2,P.domMid,.05);
  for(const s of [-1,1]){
    box(s*8.6,0,-1.5,9.4,13,5,P.dom,.1);
    for(let i=0;i<6;i++){const x=s*(4.6+i*1.6);box(x,.9,1.25,.5,13.4,.9,P.domMid,.06);if(i<5)light(x+s*.8,2.4,1.06,.14,9.6,.08,P.violet);}
    box(s*8.6,13,-1.5,10,.7,5.6,P.domEdge,.08);
    box(s*3.3,.9,.6,1.5,15.5,3,P.domMid,.1);
  }
  // Central portal is open; the drum above carries the seat of the assembly.
  box(0,9.2,-.2,8.1,7.2,3.4,P.dom,.12);
  for(let x=-2.8;x<=2.8;x+=1.4)light(x,10.2,1.54,.16,5.2,.06,P.violet);
  box(0,16.4,-1,11,1,5,P.domEdge,.12);box(0,17.4,-1.4,8,1.8,3.8,P.dom,.2);box(0,19.2,-1.6,4.4,1.4,2.8,P.domMid,.2);
  light(0,8.75,1.55,6.4,.14,.08,P.violet);
});
build('dominion-assembly-chamber','interiors',({box,light,cyl,ring})=>{
  cyl(0,0,0,11.2,.2,P.dom,24);
  // Three tiers round the floor, open to +Z for the public entrance.
  const open={from:Math.PI*.68,to:Math.PI*2.32,n:22};
  for(let i=0;i<3;i++){
    const r=5.4+i*1.8,y=.2+i*.55;
    ring('y',0,0,r,r+1.8,.2,.02+i*.55,P.domMid,open);
    ring('y',0,0,r+.55,r+1.15,y+.02,.48,P.dom,open);
    ring('y',0,0,r+.2,r+.42,y+.02,.82,P.domEdge,open);
  }
  ring('y',0,0,3.1,3.35,.2,.04,P.violet,{n:28,m:GLOW});
  box(0,.2,-3.5,4.2,.7,1.8,P.domMid,.1);box(0,.9,-3.6,2.4,1.05,.9,P.domEdge,.08);light(0,1.55,-3.13,1.9,.08,.04,P.violet);
  for(let i=0;i<9;i++){const a=Math.PI*(1.1+.1*i),x=10.9*Math.cos(a),z=10.9*Math.sin(a);box(x,.2,z,.9,7,.9,P.dom,.08);light(x*.945,1.8,z*.945,.14,4.4,.14,P.violet);}
  ring('y',0,0,10.3,11.4,7.2,.6,P.domEdge,{from:Math.PI*1.08,to:Math.PI*1.92,n:12});
});
build('dominion-admin-block','buildings',({box,light})=>{
  box(0,0,0,12,.5,9,P.domMid,.08);
  box(0,.5,0,11,15,8,P.dom,.14);
  for(let i=0;i<8;i++){const x=-4.9+i*1.4;box(x,.5,4.15,.34,15.6,.5,P.domMid,.04);if(i<7){light(x+.7,3.6,4.02,.12,10.8,.04,P.violet);}}
  for(const x of [-5.6,5.6])for(let z=-3;z<=3;z+=2)box(x,.5,z,.4,15.6,.5,P.domMid,.04);
  box(0,.5,4.05,2.6,2.7,.3,P.glass,.03,METAL);box(0,3.2,4.5,3.6,.3,1.2,P.domEdge,.05);light(0,3.14,5.02,3,.05,.04,P.violet);
  box(0,15.5,0,12,.8,9,P.domEdge,.1);box(0,16.3,-.6,7,1.6,5,P.dom,.14);
});
build('dominion-envoy-residence','buildings',({box,light,cyl})=>{
  box(0,0,0,14,.4,11,P.domMid,.08);
  box(0,.4,-1.6,11,3.6,6,P.cream,.1);box(0,4,-1.6,12.2,.35,7.2,P.domEdge,.06);
  box(0,4.35,-2.4,8,3.2,4.4,P.cream,.1);box(0,7.55,-2.4,9,.45,5.4,P.dom,.1);
  for(const x of [-5,-2.6,2.6,5])cyl(x,.4,2,.24,3.6,P.domEdge,8);
  box(0,.4,1.43,1.9,2.7,.14,P.dom,.03,METAL);light(0,3.2,1.5,2.3,.07,.04,P.violet);
  for(const x of [-3.8,3.8])box(x,1.3,1.45,2.2,1.9,.1,P.glass,.02,METAL);
  for(const x of [-2.4,0,2.4])box(x,5,-.14,1.7,1.9,.1,P.glass,.02,METAL);
  // Roof terrace: rail and planters.
  box(0,4.35,1.9,12,.9,.14,P.domEdge,.02,METAL);
  for(const x of [-5.2,5.2]){box(x,4.35,.6,1.2,.7,1.6,P.domMid,.08);box(x,5.05,.6,.9,.8,1.2,P.green,.2);}
});
build('civic-monument','environments',({box,light,cyl,taper,ring})=>{
  // An unarmed robed figure holding an open ring over a stepped plinth.
  cyl(0,0,0,3.4,.35,P.domMid,12);cyl(0,.35,0,2.7,.35,P.dom,12);
  box(0,.7,0,2.6,2.6,2.6,P.domMid,.18);light(0,1.9,1.31,1.7,.1,.04,P.violet);
  taper(0,3.3,0,1.15,.55,3.6,P.alloy,6,8);
  box(0,6.9,0,1.5,.55,.8,P.alloy,.2);cyl(0,7.45,0,.36,.7,P.alloy,8);
  for(const s of [-1,1]){box(s*.86,6.7,.15,.3,.6,.4,P.alloy,.08);box(s*.95,7.2,.35,.24,1.2,.28,P.alloy,.06);}
  ring('z',0,8.9,.9,1.15,.24,.22,P.domEdge,{n:20});
});
build('civic-plaza-pool','environments',({box,light,cyl,ring})=>{
  ring('y',0,0,4.6,5.2,0,.55,P.domEdge,{n:16});
  cyl(0,0,0,4.6,.3,P.water,16,METAL);
  ring('y',0,0,2.4,2.55,.3,.03,P.teal,{n:20,m:GLOW});
  cyl(0,.3,0,1.5,.5,P.domMid,12);cyl(0,.8,0,.9,.7,P.dom,10);cyl(0,1.5,0,1.25,.18,P.domEdge,12);light(0,1.68,0,.3,1.1,.3,P.cream);
  for(const [x,z,wide] of [[0,6.6,1],[0,-6.6,1],[6.6,0,0],[-6.6,0,0]])box(x,0,z,wide?3:.7,.5,wide?.7:3,P.stonePale,.08);
});

// ------------------------------------------------------------ Listener temple
function listenerGate({box,light,taper,ring,arch,cyl},tier=0){
  box(0,0,.4,20,.35,6,P.stoneDark,.08);
  arch(0,0,3.2,7,1.3,2.2,P.stone);
  arch(0,-1.3,4.6,7.6,.9,.6,P.stoneDark);
  // Concentric hearing rings above the doorway.
  for(const [r0,r1,z] of [[1.55,1.85,.9],[2.35,2.6,.55],[3.05,3.25,.2]])ring('z',0,15.4,r0,r1,z,.3,P.alloy,{n:28,m:METAL});
  ring('z',0,15.4,.45,.75,1.1,.12,P.teal,{n:18,m:GLOW});
  for(const s of [-1,1]){
    taper(s*8,.35,0,1.7,.6,15,P.stone,6,8);
    cyl(s*8,15.35,0,.95,.35,P.alloy,8,METAL);taper(s*8,15.7,0,.45,.08,3.4,P.alloy,4,6);
    for(const y of [4,8,12])light(s*8,y,1.75-y*.075,.22,1.7,.1,P.teal);
    box(s*5.9,.35,0,1.2,5.4,1.6,P.stoneDark,.14);
  }
  for(const x of [-1.6,1.6])light(x,.36,1.8,.18,.03,3.2,P.teal);
  if(tier>0){
    // Recessed carved stone and restrained alloy joints follow the original
    // pointed arch. Their inner edge never enters the original six metre
    // opening, and the spire/cladding has the same existing outer envelope.
    for(const z of [-1.16,1.16])arch(0,z,3.28,7.02,.28,.16,P.stonePale,7);
    for(const s of [-1,1]){
      for(const y of [1.1,2.05,3.0,3.95,4.9,5.85,6.8])
        box(s*3.96,y,1.24,.83,.10,.12,P.stoneDark,0);
      for(const [y,r] of [[2.3,1.69],[6.9,1.28],[11.0,.91]])ring('y',s*8,0,r-.12,r+.07,y,.18,P.alloy,{n:6,m:METAL});
      box(s*5.9,.5,.85,1.12,.22,.12,P.stonePale,0);
      box(s*5.9,5.34,.85,1.12,.19,.12,P.stonePale,0);
    }
    if(tier>1){
      // Above-head secondary arch and alternating faceted relief voussoirs,
      // never a flat textured door or altered story symbol.
      arch(0,1.34,3.53,7.12,.18,.10,P.stoneDark,7);
      for(const s of [-1,1]){
        for(const y of [1.45,2.85,4.25,5.65]){
          box(s*4.28,y,1.18,.26,.6,.13,P.stonePale);
          box(s*3.8,y+.20,1.18,.34,.13,.14,P.alloy,0,METAL);
        }
        for(const y of [2.7,3.65,4.6])for(const x of [s*5.58,s*6.2])box(x,y,.88,.15,.46,.12,P.stonePale);
        for(const y of [8,10,12])box(s*5.7,y,.6,.35,.72,.14,P.alloy,0,METAL);
      }
    }
  }
}
build('listener-gate','buildings',g=>listenerGate(g));
for(const [tier,label] of [[1,'medium'],[2,'high']])build('listener-gate-'+label,'buildings',g=>listenerGate(g,tier));
build('listener-tower','buildings',({box,light,cyl,taper,ring})=>{
  cyl(0,0,0,6,.6,P.stoneDark,12);
  taper(0,.6,0,4.2,2.3,26,P.stone,9,8);
  for(const y of [6,12.5,19,24.5]){const r=4.45-y*.074;ring('y',0,0,r-.1,r+.45,y,.45,P.stonePale,{n:16});}
  for(let i=0;i<4;i++){const a=i*Math.PI/2;for(const [y,r] of [[2.4,4.15],[9,3.55],[15.5,3.0],[21.5,2.45]])light(Math.cos(a)*r,y,Math.sin(a)*r,.24,2.6,.24,P.teal);}
  cyl(0,26.6,0,3.1,.5,P.alloy,12,METAL);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(Math.cos(a)*2.6,27.1,Math.sin(a)*2.6,.32,3.6,.32,P.alloy,.06,METAL);}
  ring('y',0,0,2.3,3.0,30.7,.4,P.alloy,{n:20,m:METAL});
  ring('z',0,33.6,2.0,2.35,-.15,.3,P.alloy,{n:28,m:METAL});
  taper(0,31.1,0,.5,.08,4.8,P.stonePale,5,6);light(0,33.2,0,.5,.8,.5,P.teal);
});
function listenerHall({box,light,arch,cyl,ring},tier=0){
  box(0,0,0,14,.2,18,P.stoneDark,.05);
  for(const z of [-6.5,0,6.5]){
    arch(0,z,3.4,4.6,.7,.8,P.stone,6);
    for(const s of [-1,1]){cyl(s*5.9,.2,z,.55,6.4,P.stone,8);box(s*5.9,6.6,z,1.5,.45,1.5,P.stonePale,.1);light(s*5.9,2,z+.56,.14,3.2,.06,P.teal);}
  }
  for(const s of [-1,1]){light(s*1.5,.2,0,.16,.03,17,P.teal);box(s*5.9,7.05,0,.8,.6,14.4,P.stoneDark,.08);}
  if(tier>0){
    for(const z of [-6.5,0,6.5]){
      arch(0,z+.46,3.51,4.64,.22,.12,P.stonePale,6);
      for(const s of [-1,1]){
        // Footing, shaft and capital fit the existing .76m half-width
        // column collision; the entire nave and door opening stay clear.
        cyl(s*5.9,.22,z,.7,.18,P.stonePale,6);
        cyl(s*5.9,1.15,z,.60,.11,P.alloy,6);
        cyl(s*5.9,6.1,z,.65,.30,P.stonePale,6);
        box(s*5.9,2.02,z+.60,.23,3.13,.12,P.alloy,0);
        if(tier>1){
          for(const y of [2.0,3.72,5.45])cyl(s*5.9,y,z,.60,.075,P.stonePale,6);
          for(const x of [s*5.5,s*6.3])box(x,1.4,z+.35,.12,4.7,.10,P.stoneDark,0);
          for(const y of [1.3,2.55,3.75])box(s*3.95,y,z+.47,.36,.16,.1,P.stoneDark,0);
        }
      }
    }
    if(tier>1){
      // Carved architectural rail panels are floor flush and only on the
      // outer walking edges, not raised obstacles across the nave.
      for(const s of [-1,1])for(let z=-8.2;z<8.2;z+=2.2){
        box(s*4.7,.201,z,.6,.018,.92,P.stonePale,0);
        box(s*5.9,7.06,z,.75,.17,.84,P.alloy,0);
      }
    }
  }
}
build('listener-hall','interiors',g=>listenerHall(g));
for(const [tier,label] of [[1,'medium'],[2,'high']])build('listener-hall-'+label,'interiors',g=>listenerHall(g,tier));
build('listener-archive','interiors',({box,light,cyl,ring})=>{
  // The order left no writing: records are tuned stones and alloy rods in niches.
  box(0,0,-.7,9,.25,2.4,P.stoneDark,.05);box(0,.25,-1.6,8.6,5.6,.3,P.stoneDark,.05);
  for(let i=0;i<=4;i++)box(-4.2+i*2.1,.25,-.9,.3,5.6,1.2,P.stone,.04);
  for(let j=1;j<=4;j++)box(0,.25+j*1.12,-.9,8.7,.14,1.2,P.stone,.02);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const x=-3.15+i*2.1,y=.25+j*1.12+(j?.14:0);
    for(let k=0;k<3;k++)cyl(x-.5+k*.5,y,-.75,.13,.34+((i+j+k)%3)*.17,(i*j+k)%4?P.alloy:P.stonePale,6,METAL);
    if((i+2*j)%3===0)light(x,y+.02,-.32,1.3,.04,.05,P.teal);
  }
  box(0,.25,1.3,2.6,.85,1.1,P.stone,.12);ring('y',0,1.3,.25,.4,1.1,.04,P.teal,{n:14,m:GLOW});
});
const listenerCell=detail=>({box,light,cyl,ring,taper})=>{
  cyl(0,0,0,5,.2,P.stoneDark,16);cyl(0,.2,0,1.6,.22,P.stone,16);
  ring('y',0,0,2.5,2.65,.2,.03,P.teal,{n:28,m:GLOW});
  for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6,x=Math.cos(a)*4.3,z=Math.sin(a)*4.3;taper(x,.2,z,.45,.2,3.6,P.stone,4,6);}
  ring('y',0,0,4.05,4.5,3.8,.3,P.alloy,{n:28,m:METAL});
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5+Math.PI/2+Math.PI/5;box(Math.cos(a)*3.2,.2,Math.sin(a)*3.2,.8,.2,.8,P.stonePale,.08);}
  light(0,.42,0,.35,.16,.35,P.teal);
  if(!detail)return;
  // Original sacred arrangement and teal ring stay untouched. Only authored
  // architectural joinery above walk height: stone collars, alloy capitals
  // and shaped bands on the underside of the existing overhead ring.
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+Math.PI/6,x=Math.cos(a)*4.3,z=Math.sin(a)*4.3;
    cyl(x,3.43,z,.32,.17,P.stonePale,6);
    if(detail===2)cyl(x,2.7,z,.31,.13,P.alloy,6,METAL);
  }
  ring('y',0,0,4.12,4.38,3.72,.08,P.stonePale,{n:12,m:METAL});
};
build('listener-cell','interiors',listenerCell(0));
build('listener-cell-medium','interiors',listenerCell(1));
build('listener-cell-high','interiors',listenerCell(2));
build('listener-practice','interiors',({box,light,cyl,ring})=>{
  box(0,0,0,12,.18,12,P.stoneDark,.05);
  for(const r of [1.6,3.2,4.8])ring('y',0,0,r,r+.1,.18,.03,P.teal,{n:32,m:GLOW});
  // Balance posts of uneven height and two chime frames for listening drills.
  for(let i=0;i<7;i++){const a=i*.9+.3,r=2.4+(i%2)*.7;cyl(Math.cos(a)*r,.18,Math.sin(a)*r,.24,.5+(i%3)*.35,P.stone,8);}
  for(const s of [-1,1]){
    for(const z of [-3.4,-1,1.4])cyl(s*5.4,.18,z,.1,2.8,P.alloy,6,METAL);
    box(s*5.4,2.98,-1,.18,.18,5,P.alloy,.03,METAL);
    for(let k=0;k<6;k++)cyl(s*5.4,1.5+(k%3)*.25,-2.9+k*.76,.07,1.48-(k%3)*.25,P.stonePale,6,METAL);
  }
});
build('listener-chime','props',({box,light,cyl,ring})=>{
  cyl(0,0,0,.85,.22,P.stoneDark,12);cyl(0,.22,0,.55,.45,P.stone,10);
  for(const x of [-.62,.62])box(x,.22,0,.13,2.5,.13,P.alloy,.03,METAL);
  box(0,2.72,0,1.5,.14,.18,P.alloy,.04,METAL);
  ring('z',0,1.75,.34,.48,-.07,.14,P.alloy,{n:20,m:METAL});light(0,1.68,0,.14,.14,.14,P.teal);
  ring('y',0,0,.66,.72,.22,.02,P.teal,{n:18,m:GLOW});
});

// ----------------------------------------------------------------- transport
build('monorail-span','environments',({box,light,taper})=>{
  // Repeat along X every 16 m. Deck top at 7 m.
  taper(0,0,0,.95,.6,6.2,P.steel,3,8);box(0,0,0,2.4,.3,2.4,P.stoneDark,.08);
  box(0,6.2,0,2.6,.35,2.2,P.steel,.08);
  box(0,6.55,0,16,.45,1.5,P.domMid,.06);
  for(const z of [-.45,.45])box(0,7,z,16,.12,.16,P.domEdge,.02,METAL);
  light(0,6.72,.77,15.6,.06,.03,P.teal);light(0,6.72,-.77,15.6,.06,.03,P.teal);
});
build('monorail-car','vehicles',({box,light})=>{
  // Civil passenger car, length along X; floor origin is the bogie underside.
  box(0,0,0,9,.45,1.3,P.steel,.1,METAL);
  box(0,.45,0,10.4,.7,2.3,P.cream,.22);
  box(0,1.15,0,10,1.05,2.2,P.glass,.1,METAL);
  for(let x=-4.6;x<=4.6;x+=1.84)box(x,1.15,0,.18,1.05,2.28,P.cream,.03);
  box(0,2.2,0,10.4,.5,2.3,P.cream,.22);box(0,2.7,0,6,.25,1.5,P.steel,.08);
  for(const s of [-1,1]){light(0,.95,s*1.16,9.6,.09,.03,P.teal);light(s*5.21,.72,0,.04,.16,1.5,P.amber);}
});
build('skyport-pad','environments',({box,light,cyl,ring})=>{
  // Civil landing deck, 16 m across, top at 1.1 m.
  cyl(0,0,0,3,.7,P.steel,10);cyl(0,.7,0,8,.4,P.domMid,16);
  ring('y',0,0,5.4,5.75,1.1,.03,P.cream,{n:32});
  box(0,1.1,0,3.4,.03,.45,P.cream);for(const x of [-1.5,1.5])box(x,1.1,0,.45,.03,3.4,P.cream);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;light(Math.cos(a)*7.6,1.1,Math.sin(a)*7.6,.3,.16,.3,i%2?P.amber:P.teal);}
  box(9.2,0,0,3,1.1,2.4,P.steel,.08);box(10.4,1.1,0,.35,2.4,.35,P.domEdge,.05);box(10.4,3.5,0,.7,.45,.7,P.glass,.05,METAL);
});
build('transit-lift','buildings',({box,light})=>{
  // Street entrance to an elevated line: open glazed shaft and boarding bridge.
  box(0,0,0,4.6,.25,4.6,P.stoneDark,.06);
  for(const x of [-1.9,1.9])for(const z of [-1.9,1.9])box(x,.25,z,.28,9.6,.28,P.steel,.04);
  for(const y of [3.3,6.4])for(const z of [-1.9,1.9])box(0,y,z,3.6,.16,.16,P.steel,.02);
  box(0,.25,-1.96,3.5,9,.08,P.glass,.01,METAL);
  box(0,.45,-.4,2.6,2.5,2.2,P.domMid,.14);box(0,.55,.73,1.6,2.1,.06,P.glass,.01,METAL);light(0,2.75,.74,1.9,.1,.04,P.teal);
  box(0,7,0,4.6,.3,4.6,P.domMid,.06);box(0,7,3.6,2.4,.3,2.8,P.domMid,.04);
  for(const x of [-1.15,1.15])box(x,7.3,3.6,.08,1,2.8,P.domEdge,.01,METAL);
  box(0,9.85,0,5,.45,5,P.cream,.12);light(0,9.9,2.52,4.2,.1,.04,P.amber);
});

// ------------------------------------------------------ homes and street trade
function residenceStack({box,light},tier=0){
  box(0,0,0,11,.4,8,P.stoneDark,.06);
  for(let f=0;f<5;f++){
    const y=.4+f*3,x=(f%2?.35:-.35);
    box(x,y,-.3,9.6,2.85,6.4,f%2?P.wall2:P.wall,.1);box(x,y+2.85,-.3,10,.15,6.8,P.trim,.02);
    for(let i=0;i<4;i++){const wx=x-3.3+i*2.2,lit=(f*3+i*5)%7<3;if(lit)light(wx,y+1,2.92,1.2,1.2,.04,P.amber);else box(wx,y+1,2.91,1.2,1.2,.05,P.glass,.01,METAL);}
    if(f){const bx=x+(f%2?-2.2:2.2);box(bx,y,3.55,3.4,.14,1.3,P.trim,.02);box(bx,y+.14,4.16,3.4,.85,.07,P.steel,.01,METAL);}
  }
  box(-1.8,15.4,-1,2.4,1.5,2.4,P.steel,.2,METAL);box(2.4,15.4,-.6,3,.8,2,P.wall,.1);
  box(3,.4,2.95,1.5,2.4,.1,P.dom,.02,METAL);light(3,2.9,3.05,2,.08,.06,P.amber);
  if(tier){
    // Architectural lintels, stone awnings and balcony edges repeat the
    // existing building's warm ceramic profile, within its solid envelope.
    for(let f=0;f<5;f++){
      const y=.4+f*3,x=f%2?.35:-.35;
      for(let i=0;i<4;i++){const wx=x-3.3+i*2.2;box(wx,y+2.23,2.99,1.37,.11,.16,P.trim);}
      if(f)box(x,y+2.62,2.98,9.32,.12,.15,P.stonePale);
      if(f){const bx=x+(f%2?-2.2:2.2);box(bx,y+.04,4.125,3.30,.075,.12,P.stoneDark);}
    }
  }
  if(tier===2){
    // Layered balcony posts and recessed masonry courses, readable from the
    // garden approach and not a new room or collision surface.
    for(let f=1;f<5;f++){
      const y=.4+f*3,x=f%2?.35:-.35,bx=x+(f%2?-2.2:2.2);
      for(const dx of [-1.46,0,1.46])box(bx+dx,y+.15,4.155,.095,.77,.06,P.trim);
      box(x,y+.48,2.96,9.35,.13,.12,P.wall2);
    }
    for(const dx of [-1,1])box(3+dx*.83,.44,3.03,.14,2.3,.14,P.trim);
  }
}
build('residence-stack','buildings',residenceStack);
for(const [tier,label] of [[1,'medium'],[2,'high']])build('residence-stack-'+label,'buildings',p=>residenceStack(p,tier));
function marketArcade({box,light,cyl},tier=0){
  // Three open stalls under one deep roof; repeat along X every 12 m.
  box(0,0,-1.9,12,3.4,.35,P.wall,.05);
  for(const x of [-5.8,-2,2,5.8])box(x,0,1.3,.3,3.2,.3,P.steel,.04,METAL);
  box(0,3.2,-.3,12,.3,4.4,P.trim,.06);box(0,3.5,-.9,11.4,1.1,2.4,P.wall2,.1);
  for(const [i,x] of [-3.9,0,3.9].entries()){
    const accent=[P.amber,P.teal,P.violet][i];
    box(x,0,.5,2.8,1,.85,P.wall2,.08);box(x,1,.5,3,.08,1,P.cream,.02);
    box(x,2.55,1.55,3.3,.14,1,accent,.02);
    light(x,3.02,1.28,2.6,.07,.05,accent);
    for(let k=0;k<4;k++)cyl(x-.9+k*.6,1.08,.5,.17,.22+((i+k)%3)*.09,[P.green,P.wall,P.stonePale,P.amber][(i+k)%4],7);
    for(const y of [1.6,2.2])box(x,y,-1.55,2.9,.08,.4,P.trim);
    if(tier){
      // Recessed framed panels and shelf fascia sit inside the existing
      // countertop envelope; no new aisle or approach obstruction.
      for(const dx of [-.69,.69]){
        box(x+dx,.18,.934,1.26,.64,.025,P.trim,.012);
        box(x+dx,.245,.954,1.08,.49,.025,P.wall,.008);
        box(x+dx,.72,.978,.54,.06,.028,P.steel,.007,METAL);
      }
      for(const y of [1.6,2.2])box(x,y,-1.33,2.82,.085,.04,P.steel,.012,METAL);
      // Architectural shaped fascia, signage and underside canopy joinery.
      box(x,2.61,1.99,3.18,.15,.08,P.trim,.02);
      box(x,2.77,1.94,1.55,.24,.12,P.glass,.035,METAL);
      light(x,2.86,2.02,.94,.055,.035,accent);
      for(const dx of [-1.25,1.25])box(x+dx,2.41,1.54,.14,.14,.88,P.steel,.025,METAL);
    }
    if(tier===2){
      // Authored merchandising: shallow decorative ridges and relief
      // handles, shaped jars and recognizable display shelf edge fittings.
      for(const dx of [-.69,.69]){
        for(const v of [-.32,0,.32])box(x+dx+v,.32,.974,.055,.34,.035,P.trim);
        for(const v of [-.27,.27])box(x+dx+v,.72,.982,.06,.09,.027,P.steel,0,METAL);
      }
      for(let k=0;k<4;k++){
        const j=x-.9+k*.6,h=.22+((i+k)%3)*.09;
        cyl(j,1.08+h-.035,.5,.18,.045,P.trim,10,METAL);
        cyl(j,1.08+h+.01,.5,.105,.045,P.steel,8,METAL);
      }
      for(const y of [1.6,2.2])for(const dx of [-1.08,-.36,.36,1.08])box(x+dx,y+.08,-1.34,.46,.05,.045,accent);
      for(const dx of [-1.36,-.68,.68,1.36])box(x+dx,2.51,1.56,.07,.045,.78,P.trim);
    }
  }
  if(tier)for(const x of [-5.8,-2,2,5.8])box(x,2.98,1.3,.38,.17,.38,P.trim,.04);
}
build('market-arcade','buildings',(k)=>marketArcade(k));
for(const [tier,label] of [[1,'medium'],[2,'high']])build('market-arcade-'+label,'buildings',k=>marketArcade(k,tier));
