// Kharuun regions: pre-settlement ruins, settlement water works and two
// landforms. The ruins explain nothing (docs/lore/KHARUUN.md): cut stone, metal
// that does not rust, a face with large ears and no mouth.
// Metres. node tools/build-kharuun-assets.mjs
import {writeFileSync} from 'node:fs';
import {workshop,C,GLOW,METAL,mix,fitted} from './asset-shapes.mjs';

const STONE=0x9a7962,STONE_B=0xac8a70,STONE_C=0x856653,LIGHT=0xc1a28b,DARK=0x474e4d,RED=0x884c37,MINT=0x84c4b8,IVORY=0xb9c5bb,
  RUSTLESS=0x8f9d98,SAND=0xb7845a,ROCK=0x9c5438,ROCK_B=0xb56a46,ROCK_C=0x7d4330,SALT=0xd8cdb8,GLASSY=0x9fc7c0,PLATE=0x6e7a74,WATER=0x3f7d86;

function kit(id,title,seed) {
  const w=workshop(id,title),p=w.pen();
  const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const stone=()=>[STONE,STONE_B,STONE_C][Math.floor(rnd()*3)];
  // A stack of courses between x0 and x1, joints staggered, top broken.
  const wall=(x0,x1,z0,z1,y0,courses,h,broken=0)=>{
    for(let c=0;c<courses;c++){let x=x0;const y=y0+c*h;
      while(x<x1-.05){const len=Math.min(x1-x,1+rnd()*1.3+(c%2?.3:0));
        const gone=c>=courses-broken&&rnd()<(c-(courses-broken)+1)/(broken+1.2);
        if(!gone)p.box(x+.015,x+len-.015,y,y+h-.02,z0+rnd()*.06,z1-rnd()*.06,stone(),{bevel:.05,open:['-y']});
        x+=len;}
    }
  };
  return {w,p,rnd,stone,wall};
}

function arch(tier=0) {
  const k=kit('ruin-arch','Reach entry frame',101),{p,stone,wall}=k;
  for(const s of [-1,1]){
    p.box(s>0?3:-4.6,s>0?4.6:-3,0,.5,-1,1,DARK,{bevel:.12,open:['-y']});
    for(let i=0;i<6;i++)p.box(s>0?3.2-i*.02:-4.4+i*.02,s>0?4.4-i*.02:-3.2+i*.02,.5+i*1.05,1.52+i*1.05,-.7+i*.015,.7-i*.015,stone(),{bevel:.07,open:['-y']});
    p.box(s>0?3.05:-4.55,s>0?4.55:-3.05,6.8,7.15,-.85,.85,RUSTLESS,{bevel:.1,bucket:METAL});
    wall(s>0?4.6:-7.6,s>0?7.6:-4.6,-.55,.55,0,5,.52,3);
  }
  p.box(-5,5,7.15,8.05,-.75,.75,LIGHT,{bevel:.18});
  p.box(-3,3,8.05,8.6,-.6,.6,STONE_C,{bevel:.15});
  // A ring hung in the frame and a thin seam that still holds light.
  const ring=(r,colour,bucket,t)=>{for(let i=0;i<20;i++){const a=i/20*Math.PI*2,b=(i+1)/20*Math.PI*2,q=(n,rr)=>[Math.cos(n)*rr,5.5+Math.sin(n)*rr];
    const P=[q(a,r),q(b,r),q(b,r-t),q(a,r-t)];p.quad(...P.map(([x,y])=>[x,y,0]),colour,{bucket,both:true});}};
  ring(1.35,RUSTLESS,METAL,.22);ring(.82,MINT,GLOW,.05);
  p.box(-.06,.06,6.85,7.15,-.06,.06,DARK);
  for(const x of [-3.2,3.2])p.quad([x-.04,.9,.72],[x+.04,.9,.72],[x+.04,5.9,.66],[x-.04,5.9,.66],MINT,{bucket:GLOW});
  if(tier){
    // Additional original masonry joinery remains on the existing pier faces;
    // the hanging ring and six-metre opening are unchanged at every tier.
    for(const side of [-1,1]){
      const cx=side*3.8;
      for(const y of [1.48,2.53,3.58,4.63,5.68]){
        p.box(cx-.47,cx+.47,y,y+.075,.64,.76,LIGHT);
      }
      p.box(cx-.61,cx+.61,6.67,6.8,.59,.79,DARK);
    }
    p.box(-4.82,4.82,7.24,7.43,.60,.79,STONE_C,{bevel:.035});
    p.box(-2.82,2.82,8.12,8.28,.47,.64,DARK,{bevel:.025});
  }
  if(tier===2){
    // Recessed-looking stone panel edges and lintel dentils retain the
    // original weathered palette; no changes to sacred marks or light.
    for(const side of [-1,1])for(const y of [1.1,5.3]){
      const cx=side*3.8;p.box(cx-.35,cx+.35,y,y+.32,.64,.75,STONE_C);
    }
    for(const x of [-3.8,-1.4,1.4,3.8])
      p.box(x-.18,x+.18,7.48,7.61,.62,.78,LIGHT);
  }
  return k.w;
}

function ruinWall() {
  const k=kit('ruin-wall','Reach broken wall',113),{p,rnd,stone}=k;
  // Keep the original deterministic courses, missing bricks and bevels, but
  // distinguish surviving cut faces with narrow carved bands and fractured
  // stone facets.  The same random draws preserve every original rubble block.
  for(let c=0;c<6;c++){
    let x=-4;const y=c*.5;
    while(x<3.95){
      const len=Math.min(4-x,1+rnd()*1.3+(c%2?.3:0));
      const gone=c>=2&&rnd()<(c-2+1)/5.2;
      if(!gone){
        const z0=-.5+rnd()*.06,z1=.5-rnd()*.06,col=stone();
        p.box(x+.015,x+len-.015,y,y+.48,z0,z1,col,{bevel:.05,open:['-y']});
        if(len>.8)for(const f of [-1,1]){
          const z=f>0?z1+.009:z0-.009;
          // Inset-looking chisel courses, bounded to the flat bevel face.
          const a=x+.15,b=x+len-.15;
          // Single outward-facing face per side; no duplicate backfaces.
          const face=(a,b,c,d,colour)=>f>0?p.quad(a,b,c,d,colour):p.quad(d,c,b,a,colour);
          face([a,y+.11,z],[b,y+.11,z],[b,y+.16,z],[a,y+.16,z],mix(col,DARK,.57));
          face([a,y+.17,z],[b,y+.17,z],[b,y+.20,z],[a,y+.20,z],mix(col,LIGHT,.72));
          if(c%2===0)face([b-.25,y+.24,z],[b-.08,y+.24,z],[b-.19,y+.38,z],[b-.32,y+.38,z],mix(col,STONE_C,.72));
        }
      }
      x+=len;
    }
  }
  p.box(-4.2,-3.4,0,3.4,-.65,.65,STONE_C,{bevel:.14,open:['-y']});
  p.box(-4.3,-3.3,3.4,3.75,-.75,.75,RUSTLESS,{bevel:.08,bucket:METAL});
  // Surviving terminal pier: stacked footings and rustless vertical joinery
  // sit on the original stone instead of creating a separate loose object.
  for(const f of [-1,1]){
    const z=(a,b)=>f>0?[a,b]:[-b,-a];
    for(const [y0,y1,a,b,w,col] of [[.12,.43,.57,.9,.76,STONE_C],[.43,.66,.57,.8,.67,LIGHT],[.66,2.91,.59,.73,.46,STONE_B],[2.91,3.22,.58,.83,.66,LIGHT]]){
      const [z0,z1]=z(a,b);p.box(-3.8-w/2,-3.8+w/2,y0,y1,z0,z1,col,{bevel:.045});
    }
    const [z0,z1]=z(.72,.81);p.box(-3.88,-3.72,.75,2.85,z0,z1,RUSTLESS,{bevel:.025,bucket:METAL});
    for(const y of [.88,2.72]){const [a,b]=z(.80,.87);p.box(-3.96,-3.64,y,y+.12,a,b,DARK,{bevel:.025,bucket:METAL});}
  }
  // Fallen blocks and drifted sand along the foot.
  for(let i=0;i<9;i++){const x=-3+rnd()*7,z=(rnd()<.5?-1:1)*(.8+rnd()*.9),s=.2+rnd()*.35;p.box(x-s,x+s,0,s*1.1,z-s*.7,z+s*.7,stone(),{bevel:s*.35,open:['-y']});}
  for(const z of [-.5,.5])p.quad([-3.3,.02,z+(z>0?.9:-.9)],[3.9,.02,z+(z>0?.7:-.7)],[3.6,.3,z],[-3,.45,z],SAND,{both:true});
  return k.w;
}

function column() {
  const k=kit('ruin-column','Reach ringing column',127),{p,stone}=k;
  p.box(-1,1,0,.35,-1,1,DARK,{bevel:.1,open:['-y']});
  // Stepped plinth ring, then three fourteen-sided drums, each with a joint collar.
  p.prism('y',p.ngon(0,0,.74,14),.35,.47,STONE_B);
  let y=.35;for(const [h,r] of [[1.1,.62],[1,.58],[1.15,.55]]){
    p.prism('y',p.ngon(0,0,r,14),y,y+h-.04,stone());
    p.prism('y',p.ngon(0,0,r+.05,14),y+h-.04,y+h,STONE_B,{caps:[false,false]});
    y+=h;}
  p.prism('y',p.ngon(0,0,.7,10),y,y+.2,RUSTLESS,{bucket:METAL});
  // The broken drum beside it.
  p.prism('x',p.ngon(.46,1.55,.52,10),-1.2,.1,STONE_C);
  for(const t of [1.2,2.6])p.prism('y',p.ngon(0,0,.66-t*.02,10),t,t+.09,RUSTLESS,{bucket:METAL,caps:[false,false]});
  p.quad([-.045,.8,.625],[.045,.8,.625],[.045,3.2,.575],[-.045,3.2,.575],MINT,{bucket:GLOW});
  return k.w;
}

function stela() {
  const k=kit('ruin-stela','Reach listening stone',131),{p}=k;
  p.box(-1.3,1.3,0,.4,-.55,.55,DARK,{bevel:.12,open:['-y']});
  // Two carved bands on both faces of the shaft (envelope unchanged: manifest bounds drive collision).
  for(const y of [.9,1.12]){p.box(-.78,.78,y,y+.06,.28,.31,STONE_C);p.box(-.78,.78,y,y+.06,-.31,-.28,STONE_C);}
  p.prism('z',[[-.95,.4],[.95,.4],[.8,3.2],[.35,3.75],[-.35,3.75],[-.8,3.2]],-.28,.28,STONE_B);
  // A face: closed lids, a long nose, no mouth, ears far too large.
  p.prism('z',[[-.34,1.7],[0,1.45],[.34,1.7],[.44,2.55],[.2,2.95],[-.2,2.95],[-.44,2.55]],.28,.44,LIGHT);
  for(const s of [-1,1]){
    const ear=[[s*.46,1.95],[s*.82,2.2],[s*.9,2.85],[s*.66,3.15],[s*.46,2.75]];p.prism('z',s>0?ear:ear.reverse(),.26,.36,IVORY);
    p.box(s*.19-.11,s*.19+.11,2.42,2.47,.44,.47,DARK);
    p.box(s*.19-.13,s*.19+.13,2.6,2.66,.44,.49,STONE_C);
  }
  p.box(-.05,.05,1.95,2.5,.44,.53,LIGHT,{bevel:.02});
  for(let i=0;i<3;i++)p.quad([-.45,.85+i*.2,.285],[.45,.85+i*.2,.285],[.45,.9+i*.2,.285],[-.45,.9+i*.2,.285],i===1?MINT:DARK,{bucket:i===1?GLOW:0});
  return k.w;
}

// The wheel is its own node with a Turn clip.
function windpump(tier=0) {
  const k=kit('kharuun-windpump','Kharuun windpump',139),{w,p}=k;
  // A square strut leaning in from the footing to the head.
  const leg=(sx,sz)=>{const ring=(x,y,z,t=.07)=>[[x-t,y,z+t],[x+t,y,z+t],[x+t,y,z-t],[x-t,y,z-t]],lo=ring(sx*1.5,0,sz*1.5),hi=ring(sx*.3,7.6,sz*.3);
    for(let i=0;i<4;i++){const j=(i+1)%4;p.quad(lo[i],lo[j],hi[j],hi[i],PLATE,{shade:i%2?.85:1});}};
  for(const sx of [-1,1])for(const sz of [-1,1]){leg(sx,sz);p.box(sx*1.5-.25,sx*1.5+.25,0,.2,sz*1.5-.25,sz*1.5+.25,DARK,{open:['-y']});}
  for(const y of [2.4,4.8]){const r=1.5-y/7.6*1.2;for(const s of [-1,1]){p.box(-r,r,y,y+.08,s*r-.04,s*r+.04,DARK);p.box(s*r-.04,s*r+.04,y,y+.08,-r,r,DARK);}}
  p.box(-.45,.45,7.6,8.2,-.45,.45,RED,{bevel:.1});
  p.box(-.06,.06,.2,7.6,-.06,.06,DARK,{open:['-y','+y']});
  // Tail vane and trough.
  p.box(-.05,.05,7.85,7.95,-2.4,-.45,DARK);
  p.quad([0,7.5,-3.3],[0,7.5,-2.2],[0,8.3,-2.2],[0,8.3,-3.3],RED,{both:true});
  p.box(.5,2.4,0,.55,-.5,.5,PLATE,{bevel:.08,open:['-y']});
  p.quad([.62,.56,.38],[2.28,.56,.38],[2.28,.56,-.38],[.62,.56,-.38],WATER,{bucket:METAL});
  const hub=w.m.group('wheel',[0,7.9,.75],w.root),q=w.pen(hub);
  q.box(-.16,.16,-.16,.16,-.3,.16,DARK,{bevel:.04});
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,c=Math.cos(a),s=Math.sin(a),at=(r,o,z)=>[c*r-s*o,s*r+c*o,z];
    q.quad(at(.3,-.06,.02),at(1.7,-.3,-.1),at(1.7,.3,.1),at(.3,.06,.02),i%3?SALT:RED,{both:true});}
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,b=(i+1)/12*Math.PI*2,at=(t,r)=>[Math.cos(t)*r,Math.sin(t)*r,0];
    q.quad(at(a,1.55),at(b,1.55),at(b,1.48),at(a,1.48),DARK,{both:true});}
  // Authored decorative waterworks detail. The canonical lattice,
  // trough, tail and wheel are unchanged; use existing material buckets
  // and wheel node so the original Turn animation remains authoritative.
  if(tier){
    for(const y of [1.2,3.6,6.0]){
      const r=1.5-y/7.6*1.2;
      for(const a of [-1,1]){
        p.box(-r,r,y,y+.085,a*r-.045,a*r+.045,DARK,{bucket:METAL});
        p.box(a*r-.045,a*r+.045,y,y+.085,-r,r,DARK,{bucket:METAL});
      }
      for(const x of [-r,r])for(const z of [-r,r])
        p.box(x-.105,x+.105,y-.09,y+.17,z-.105,z+.105,PLATE,{bucket:METAL,bevel:.025});
    }
    // Sculpted rim and junction trim stays inside the trough envelope.
    for(const z of [-.44,.44])p.box(.62,2.28,.53,.6,z-.045,z+.045,DARK,{bucket:METAL});
    for(const z of [-.38,.38])p.box(-.38,.38,7.72,7.84,z-.07,z+.07,PLATE,{bucket:METAL});
    q.prism('z',q.ngon(0,0,.225,12),.115,.16,RED);
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2,c=Math.cos(a),s=Math.sin(a),at=(r,o,z)=>[c*r-s*o,s*r+c*o,z];
      q.quad(at(.42,-.033,.035),at(1.45,-.045,.035),at(1.45,.045,.035),at(.42,.033,.035),PLATE,{both:true});
    }
  }
  if(tier===2){
    // Weathered visual relief and inset diagonal lattice panels; nothing
    // extends the surveyed collision or changes the rotational clip.
    for(const x of [-.35,.35])for(const z of [-.35,.35])
      p.box(x-.065,x+.065,7.65,8.03,z-.065,z+.065,DARK,{bucket:METAL});
    for(const y0 of [1.28,3.68,6.08]){
      const y1=y0+1.14,r0=1.5-y0/7.6*1.2,r1=1.5-y1/7.6*1.2;
      for(const d of [-1,1]){
        p.quad([-r0,y0,d*r0],[ -r0+.075,y0,d*r0],[r1,y1,d*r1],[r1-.075,y1,d*r1],PLATE,{both:true,bucket:METAL});
        p.quad([d*r0,y0,-r0],[d*r0,y0,-r0+.075],[d*r1,y1,r1],[d*r1,y1,r1-.075],PLATE,{both:true,bucket:METAL});
      }
    }
    for(const x of [.74,1.09,1.44,1.79,2.14])for(const z of [-.47,.47])
      p.box(x-.045,x+.045,.26,.45,z-.025,z+.025,DARK,{bucket:METAL});
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2,c=Math.cos(a),s=Math.sin(a),at=(r,o,z)=>[c*r-s*o,s*r+c*o,z];
      q.quad(at(.47,-.05,.055),at(.64,-.07,.055),at(.64,.07,.055),at(.47,.05,.055),RED,{both:true});
      q.prism('z',q.ngon(c*1.46,s*1.46,.05,6),.04,.075,DARK);
    }
    q.prism('z',q.ngon(0,0,.15,16),.16,.22,PLATE);
  }
  w.m.clips.push({name:'Turn',times:[0,1,2,3,4],tracks:[[hub,'rotation',[0,1,2,3,4].map(i=>[0,0,-i*Math.PI/2])]]});
  return k.w;
}

function cistern(tier=0) {
  const k=kit('kharuun-cistern','Kharuun metered cistern',149),{p,wall}=k;
  p.prism('y',p.ngon(0,0,2.9,12),0,.35,STONE_C);
  p.prism('y',p.ngon(0,0,2.45,12),.35,2.6,LIGHT,{caps:[false,false]});
  for(const y of [.8,2.1])p.prism('y',p.ngon(0,0,2.52,12),y,y+.14,DARK,{bucket:METAL,caps:[false,false]});
  p.prism('y',p.ngon(0,0,2.65,12),2.6,2.8,PLATE);
  p.prism('y',p.ngon(0,0,1.2,12),2.8,3.2,RED);
  // The meter the whole town argues about, its tap and a cup shelf.
  p.box(-.55,.55,.9,1.9,2.35,2.62,DARK,{bevel:.08});
  p.quad([-.4,1.35,2.625],[.4,1.35,2.625],[.4,1.75,2.625],[-.4,1.75,2.625],0x1b3a3e,{bucket:GLOW});
  p.quad([-.32,1.5,2.63],[.08,1.5,2.63],[.08,1.58,2.63],[-.32,1.58,2.63],MINT,{bucket:GLOW});
  p.box(.8,1.05,.95,1.1,2.3,2.75,RUSTLESS,{bucket:METAL,bevel:.03});
  p.box(-1.6,-.8,1,1.08,2.2,2.55,STONE);
  for(let i=0;i<3;i++)p.prism('y',p.ngon(-1.45+i*.25,2.4,.08,7),1.08,1.26,[SALT,RED,MINT][i]);
  wall(-1.6,1.6,3.0,3.5,0,1,.35,0);
  if(tier){
    // Banded and shaped service enclosure, inside the original surveyed
    // cistern's cylinder/footing envelope. No new pipes or interaction logic.
    for(const y of [.46,2.40]){
      p.prism('y',p.ngon(0,0,2.53,12),y,y+.11,RUSTLESS,{bucket:METAL,caps:[false,false]});
    }
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3,x=Math.cos(a)*2.39,z=Math.sin(a)*2.39;
      p.prism('y',p.ngon(x,z,.10,6),.57,2.38,PLATE,{bucket:METAL});
    }
    // Recessed-looking meter bezel preserves the original glow faces, tap
    // position and static display; no false live reading is introduced.
    for(const x of [-.49,.49])p.box(x-.045,x+.045,1.27,1.84,2.62,2.67,RUSTLESS,{bucket:METAL,bevel:.02});
    for(const y of [1.28,1.80])p.box(-.45,.45,y,y+.05,2.62,2.67,PLATE,{bucket:METAL,bevel:.02});
    p.box(-1.56,-.84,.94,1.02,2.47,2.59,DARK,{bucket:METAL,bevel:.02});
    p.prism('y',p.ngon(0,0,1.23,12),2.88,3.02,PLATE,{bucket:METAL,caps:[false,false]});
  }
  if(tier===2){
    // Distinct high-tier cast-metal fastenings, roof access relief and
    // weathered panel accents. All silhouette extremes remain the original.
    for(let i=0;i<12;i++){
      const a=(i+.5)*Math.PI/6,x=Math.cos(a)*2.47,z=Math.sin(a)*2.47;
      for(const y of [.62,2.51])p.prism('y',p.ngon(x,z,.055,6),y,y+.065,DARK,{bucket:METAL,caps:[false,true]});
    }
    for(const x of [-.43,.43])for(const y of [1.32,1.77])
      p.prism('z',p.ngon(x,y,.035,6),2.67,2.70,DARK,{bucket:METAL});
    p.box(.79,1.06,.91,.98,2.36,2.57,PLATE,{bucket:METAL,bevel:.025});
    p.box(.85,1.0,1.09,1.23,2.32,2.49,RED,{bucket:METAL,bevel:.02});
    for(const x of [-.72,-.24,.24,.72])p.box(x-.075,x+.075,3.12,3.18,-.58,.58,DARK,{bucket:METAL,bevel:.018});
  }
  return k.w;
}

// A stack of eroded strata: stepped ledges, an undercut waist in each layer, fluted facets and
// a sloped cap. `layers` are [height, radius, colour]; each layer starts on the ledge above the last.
function strata(L,rnd,cx,cz,layers,{cap=ROCK_B,lift=.3,sides=10,banded=true,flute=.1}={}) {
  const n=sides;
  const ring=(y,r,flute)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+.15,q=r*(.82+rnd()*.3)*(1+(i%2?flute:-flute));return [cx+Math.cos(a)*q,y,cz+Math.sin(a)*q];});
  const wide=(pts,f)=>pts.map(([x,y,z])=>[cx+(x-cx)*f,y,cz+(z-cz)*f]);
  let prev=null,y=0;
  for(const [h,r,colour] of layers){
    let lo;
    if(prev){lo=wide(prev,1.07);for(let i=0;i<n;i++){const j=(i+1)%n;L.quad(lo[j],lo[i],prev[i],prev[j],mix(colour,0xe8b890,.45),{shade:1.08+rnd()*.12});}}
    else lo=ring(y,r,flute);
    const hi=ring(y+h,r*.86,flute+.03),dark=mix(colour,0x2a120c,.5),light=mix(colour,0xe0a888,.3);
    if(banded&&h>.9){
      const mid=lo.map((p,i)=>{const t=.55,q=[p[0]+(hi[i][0]-p[0])*t,p[1]+(hi[i][1]-p[1])*t,p[2]+(hi[i][2]-p[2])*t],f=.94+(i%2?.03:-.03);return [cx+(q[0]-cx)*f,q[1],cz+(q[2]-cz)*f];});
      for(let i=0;i<n;i++){const j=(i+1)%n,s=.82+rnd()*.3;
        L.quad(lo[j],lo[i],mid[i],mid[j],[dark,dark,colour,colour],{shade:s});
        L.quad(mid[j],mid[i],hi[i],hi[j],[colour,colour,light,light],{shade:s});}
    } else for(let i=0;i<n;i++){const j=(i+1)%n,s=.82+rnd()*.3;L.quad(lo[j],lo[i],hi[i],hi[j],[dark,dark,light,light],{shade:s});}
    prev=hi;y+=h;
  }
  const apex=[cx+(rnd()-.5)*.25,y+lift,cz+(rnd()-.5)*.25];
  for(let i=0;i<n;i++){const j=(i+1)%n;L.quad(prev[j],prev[i],apex,apex,cap,{shade:1.12});}
}

// Fallen blocks at the foot of a landform.
function scree(L,k,rnd,count,r0,colours) {
  for(let i=0;i<count;i++){
    const a=i/count*Math.PI*2+rnd()*.6,d=r0+rnd()*.5,s=.3+rnd()*.35,h=.25+rnd()*.4;
    L.prism(k.p.ngon(Math.cos(a)*d,Math.sin(a)*d,s,5,rnd()),0,h,colours[i%colours.length],{caps:[false,true]});
  }
}

// Footprints and heights match the committed model, so collision and placement fits do not move.
function spire() {
  const k=kit('redscar-spire','Redscar canyon spire',151),{rnd}=k,L=fitted(k.p,[-3.944,4.626,-3.535,3.589,11.4]);
  strata(L,rnd,0,0,[[1.6,3.2,ROCK_C],[2.2,2.4,ROCK],[.7,2.7,ROCK_B],[2.6,1.8,ROCK],[.6,2.2,ROCK_C],[2,1.4,ROCK_B],[1.4,1.1,ROCK]]);
  strata(L,rnd,3.1,1.2,[[1.2,1.7,ROCK_C],[1.8,1.2,ROCK],[.5,1.4,ROCK_B],[1.1,.8,ROCK]],{sides:9});
  strata(L,rnd,-2.6,-1.4,[[.9,1.4,ROCK_C],[1.1,.9,ROCK_B]],{sides:8,banded:false,flute:.08});
  scree(L,k,rnd,7,2.9,[ROCK_C,ROCK,ROCK_B]);
  L.emit();
  return k.w;
}

// A salt crust with glassy crystals; each crystal has a prism body, a shoulder and a faceted tip.
function glassOutcrop() {
  const k=kit('glass-outcrop','Glass Expanse outcrop',157),{rnd}=k,L=fitted(k.p,[-3.088,2.134,-2.965,2.509,3.6]);
  strata(L,rnd,0,0,[[.18,2.6,SALT],[.17,2.3,SALT]],{cap:SALT,sides:12,banded:false});
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.9,d=1.9+rnd()*.4,r=.3+rnd()*.15,h=.14+rnd()*.12,cx=Math.cos(a)*d,cz=Math.sin(a)*d,n=5,rot=rnd(),lo=Array.from({length:n},(_,m)=>{const t=(m+rot)/n*Math.PI*2;return [cx+Math.cos(t)*r,.05,cz+Math.sin(t)*r];}),hi=lo.map(([x,,z])=>[cx+(x-cx)*.4,.05+h,cz+(z-cz)*.4]),tone=mix(SALT,0xffffff,.3);
    for(let m=0;m<n;m++){const j=(m+1)%n;L.quad(lo[j],lo[m],hi[m],hi[j],[SALT,SALT,tone,tone],{shade:.9+rnd()*.2});L.quad(hi[j],hi[m],[cx,.05+h+.03,cz],[cx,.05+h+.03,cz],tone,{shade:1.1});}}
  const crystal=(x,z,r,h,lx,lz,y0=.3)=>{
    const n=6,rot=rnd(),at=(y,rr,t)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+rot;return [x+lx*t+Math.cos(a)*rr,y,z+lz*t+Math.sin(a)*rr];});
    const base=at(y0,r,0),waist=at(h*.8,r*.92,.8),shoulder=at(h*.9,r*.7,.92),tip=[x+lx,h,z+lz],deep=mix(GLASSY,0x16302e,.5),clear=mix(GLASSY,0xffffff,.18);
    for(let i=0;i<n;i++){const j=(i+1)%n,s=.7+rnd()*.55;
      L.quad(base[j],base[i],waist[i],waist[j],[deep,deep,GLASSY,GLASSY],{bucket:METAL,shade:s});
      L.quad(waist[j],waist[i],shoulder[i],shoulder[j],[clear,clear,IVORY,IVORY],{bucket:METAL,shade:1});
      L.quad(shoulder[j],shoulder[i],tip,tip,IVORY,{bucket:METAL,shade:1.05+rnd()*.1});}
  };
  for(const c of [[0,0,.55,3.6,.3,-.2],[1.1,.3,.38,2.3,.7,.2],[-1,.5,.4,2.6,-.8,.3],[.4,-1,.3,1.8,.2,-.7],[-.7,-.8,.25,1.3,-.5,-.5],[1.5,-.9,.2,.9,.6,-.3],[-1.6,-.2,.18,1,-.6,0]])crystal(...c);
  for(const [x,z,r,h,lx,lz] of [[.35,.55,.12,.9,.3,.25],[-.45,-.3,.1,.8,-.25,-.1],[1.0,-.5,.11,.7,.35,-.15],[-1.2,1,.1,.75,-.4,.2],[.2,1.3,.12,.85,.1,.35]])crystal(x,z,r,h,lx,lz);
  L.emit();
  return k.w;
}

const out=(path,w)=>{if((!process.argv.includes('--arch-quality-only')||/ruin-arch-(medium|high)\.glb$/.test(path))&&(!process.argv.includes('--cistern-quality-only')||/kharuun-cistern(?:-medium|-high)?\.glb$/.test(path)))writeFileSync(new URL('../assets/'+path,import.meta.url),w.encode());};
out('environments/ruin-arch.glb',arch());
for(const [tier,label] of [[1,'medium'],[2,'high']])out('environments/ruin-arch-'+label+'.glb',arch(tier));
out('environments/ruin-wall.glb',ruinWall());
out('environments/ruin-column.glb',column());
out('environments/ruin-stela.glb',stela());
out('props/kharuun-windpump.glb',windpump());
for(const [tier,label] of [[1,'medium'],[2,'high']])out('props/kharuun-windpump-'+label+'.glb',windpump(tier));
out('props/kharuun-cistern.glb',cistern());
for(const [tier,label] of [[1,'medium'],[2,'high']])out('props/kharuun-cistern-'+label+'.glb',cistern(tier));
out('environments/redscar-spire.glb',spire());
out('environments/glass-outcrop.glb',glassOutcrop());
