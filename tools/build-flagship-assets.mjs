// Commander Valech's flagship at close range, and the two returns he keeps.
// The capital-ship model keeps the envelope and silhouette of
// assets/ships/measured-horizon.glb (split ring cargo spine, raised offset
// conning house, twin drive hulls), so it can replace it shot for shot. It is a
// civil relief ship: no weapon geometry. Metres, bow toward -Z.
// node tools/build-flagship-assets.mjs
import {writeFileSync} from 'node:fs';
import {workshop,C,GLOW,METAL} from './asset-shapes.mjs';

const HULL=0x8f8c7c,HULL_B=0xa59f8b,DARK=0x28363f,SEAM=0x1b272b,SLATE=0x536272,SEA=0x527c78,COPPER=0x855f44,AMBER=0xb27f4e,
  SILVER=0x8da3a3,LAMP=0xffd9a0,DRIVE=0x8edadd;
let seed=19;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;

function flagship() {
  const w=workshop('measured-horizon-capital','Measured Horizon relief flagship, close range',{shared:true}),p=w.pen();
  const lit=(a,b,c,d,colour)=>p.quad(a,b,c,d,colour,{bucket:GLOW});
  // A row of lit ports on a face that looks along +/-X.
  const ports=(x,side,y,z0,z1,n,h=.55,len=1.5)=>{for(let i=0;i<n;i++){
    if(rnd()<.18)continue;const z=z0+(z1-z0)*(i+.5)/n,X=x+side*.06,a=side>0?z+len/2:z-len/2,b=side>0?z-len/2:z+len/2;
    lit([X,y,a],[X,y,b],[X,y+h,b],[X,y+h,a],rnd()<.16?DRIVE:LAMP);}};

  // Central cargo spine, chamfered in section, in three lengths.
  const section=[[-9,-3.5],[-6,-6],[6,-6],[9,-3.5],[9,3.5],[6,6],[-6,6],[-9,3.5]];
  p.prism('z',section,-79,-30,DARK,{bucket:METAL});
  p.prism('z',section.map(([x,y])=>[x*.82,y*.82]),-30,48,SEAM);
  p.prism('z',section,48,83.5,DARK,{bucket:METAL});
  // Cargo modules racked either side of the open middle.
  for(let k=0;k<6;k++){const z=-27+k*12.2;
    for(const s of [-1,1]){const col=[HULL,SEA,HULL_B,SLATE,AMBER,SEA][(k+(s>0?2:0))%6],top=3+rnd()*2.2;
      p.box(s>0?7.6:-12.6,s>0?12.6:-7.6,-4.6,top,z,z+10.4,col,{bevel:.7});
      p.box(s>0?12.55:-12.75,s>0?12.75:-12.55,-4.0,top-.7,z+4.6,z+5.8,SEAM,{open:[s>0?'-x':'+x']});}
  }
  // Drive hulls: long chamfered bodies with plated flanks.
  for(const s of [-1,1]){
    const x=s*19.5,prof=[[-5.5,-2.5],[-3,-5],[3,-5],[5.5,-2.5],[5.5,2.5],[3,5],[-3,5],[-5.5,2.5]].map(([a,b])=>[x+a,b]);
    p.prism('z',prof,-62,66,SLATE);
    p.prism('z',prof.map(([a,b])=>[x+(a-x)*.6,b*.6]),-72,-62,HULL_B);
    // Forward deck block and aft engineering block.
    p.box(s>0?18:-30,s>0?30:-18,-7,5,-61,-23,SILVER,{bevel:1.6});
    p.box(s>0?16:-28.6,s>0?28.6:-16,-7,7,16,70,SEA,{bevel:1.8});
    // Armour plates and seams along the outer flank.
    for(let k=0;k<9;k++){const z=-57+k*14;if(z>-61&&z<-25){
        p.box(s>0?30:-30.5,s>0?30.5:-30,-3.2,2.6,z-4.6,z+4.6,k%2?HULL:HULL_B,{open:[s>0?'-x':'+x'],bevel:.2});}
      else if(z>14&&z<66){p.box(s>0?28.6:-29.1,s>0?29.1:-28.6,-4,4,z-5,z+5,k%3?SLATE:AMBER,{open:[s>0?'-x':'+x'],bevel:.2});}}
    ports(s*30.5,s,.6,-58,-26,13);ports(s*30.5,s,-2.2,-58,-26,13);
    ports(s*29.1,s,1.4,19,66,18);ports(s*29.1,s,-1.8,19,66,18);
    ports(s*25,s,.2,-20,12,11,.45,1.1);
    // Copper command stripe.
    p.box(s>0?21:-25,s>0?25:-21,4.9,5.35,-20,14,COPPER,{open:['-y']});
    // Sponson ribs tying the hulls to the spine.
    for(const z of [-52,-14,24,59]){
      p.box(s>0?8:-15,s>0?15:-8,-2.2,2.2,z-1.5,z+1.5,COPPER,{bevel:.5,bucket:METAL});
      p.box(s>0?9:-24,s>0?24:-9,2.4,3.5,z-.9,z+.9,SILVER,{bucket:METAL});
    }
    // Two drives a side: bell, inner cone and a lit throat.
    for(const [dx,dy,r] of [[22,0,6.2],[14.2,-3.6,2.6]]){
      const cx=s*dx,ring=(rad,n=12)=>p.ngon(cx,dy,rad,n);
      p.prism('z',ring(r),66,76,SEAM,{bucket:METAL,caps:[true,false]});
      const outer=ring(r),lip=ring(r*.78),throat=ring(r*.5);
      outer.forEach((a,i)=>{const j=(i+1)%12;
        p.quad([a[0],a[1],76],[outer[j][0],outer[j][1],76],[lip[j][0],lip[j][1],75.2],[lip[i][0],lip[i][1],75.2],SILVER,{bucket:METAL,both:true});
        p.quad([lip[i][0],lip[i][1],75.2],[lip[j][0],lip[j][1],75.2],[throat[j][0],throat[j][1],68],[throat[i][0],throat[i][1],68],[0x2c5f66,0x2c5f66,DRIVE,DRIVE],{bucket:GLOW,both:true});
        p.quad([throat[i][0],throat[i][1],68],[throat[j][0],throat[j][1],68],[cx,dy,66.6],[cx,dy,66.6],0xd8fbff,{bucket:GLOW,both:true});});
    }
    // Docking collar and running light.
    p.prism('x',p.ngon(-1,-44,3.4,10),s>0?30:-30.5,s>0?30.5:-30,SILVER,{bucket:METAL});
    p.box(s>0?29.9:-30.5,s>0?30.5:-29.9,4.2,4.8,-60,-58.8,s>0?0x7ee6a0:0xff6a55,{bucket:GLOW});
  }
  // Deck fittings: hatches, plant housings and conduit runs on the flat tops.
  for(const s of [-1,1]){
    for(const [z0,z1,y] of [[-59,-27,5],[19,67,7]]){
      for(let z=z0;z<z1-3;z+=5.2){const off=19+rnd()*7,w2=1.2+rnd()*2.6,h=.35+rnd()*1.1;
        p.box(s>0?off:-off-w2,s>0?off+w2:-off,y,y+h,z,z+2+rnd()*2,[HULL,SLATE,SILVER,DARK,AMBER][Math.floor(rnd()*5)],{open:['-y']});}
      p.box(s>0?17.4:-18,s>0?18:-17.4,y,y+.5,z0+1,z1-1,SILVER,{open:['-y'],bucket:METAL});
    }
    for(const x of [2.2,4.4])p.box(s>0?x:-x-.5,s>0?x+.5:-x,4.9,5.35,-28,47,x>3?COPPER:SILVER,{open:['-y'],bucket:METAL});
    // Seams along the forward cargo spine and a lit service walk.
    for(let z=-75;z<-60;z+=4)p.box(s>0?8.9:-9.2,s>0?9.2:-8.9,-3.2,3.2,z,z+.5,SEAM,{open:[s>0?'-x':'+x']});
    ports(s*9,s,-.3,-78,-62,9,.45,.9);
  }
  // Split ring frames: sixteen segments, open at the keel, lit on the inside.
  for(const z of [-18,27]){
    const N=16,R=17.6,r=15.6,pt=(a,rad,zz)=>[Math.cos(a)*rad,1+Math.sin(a)*rad,zz];
    for(let i=0;i<N;i++){
      if(i===11||i===12)continue; // the split
      const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,z0=z-1.3,z1=z+1.3,col=i%2?SILVER:HULL;
      p.quad(pt(a,R,z0),pt(b,R,z0),pt(b,R,z1),pt(a,R,z1),col,{bucket:METAL,both:true});
      p.quad(pt(a,R,z1),pt(b,R,z1),pt(b,r,z1),pt(a,r,z1),col,{both:true});
      p.quad(pt(b,R,z0),pt(a,R,z0),pt(a,r,z0),pt(b,r,z0),col,{both:true});
      p.quad(pt(a,r,z0),pt(a,r,z1),pt(b,r,z1),pt(b,r,z0),SEAM,{both:true});
      if(i%2===0)p.quad(pt(a+.05,r-.08,z-.25),pt(b-.05,r-.08,z-.25),pt(b-.05,r-.08,z+.25),pt(a+.05,r-.08,z+.25),DRIVE,{bucket:GLOW,both:true});
    }
  }
  // Raised conning house, offset to port: stepped decks and a forward window band.
  p.box(-15,3,5,9.5,-58,-14,HULL,{bevel:1.4});
  p.box(-14,1,9.5,13.2,-56,-26,HULL_B,{bevel:1.2});
  p.box(-12.5,-3,13.2,16.4,-55,-44,SEA,{bevel:1});
  for(let i=0;i<7;i++){const x=-11.9+i*1.22;lit([x+1,14.2,-55.08],[x,14.2,-55.08],[x,15.3,-55.08],[x+1,15.3,-55.08],i===3?AMBER:DRIVE);}
  ports(1,1,11,-54,-28,12);ports(-14,-1,11,-54,-28,12);ports(3,1,7,-56,-16,16);ports(-15,-1,7,-56,-16,16);
  for(let i=0;i<9;i++){const x=-12+i*1.45;lit([x+.9,11,-56.08],[x,11,-56.08],[x,11.8,-56.08],[x+.9,11.8,-56.08],LAMP);}
  // Relay gear: two masts, a yard and a faceted dish.
  p.box(-12.4,-11.8,16.4,23.225,-48,-47.4,SILVER,{bucket:METAL});
  p.box(-15.5,-8.7,20.4,20.75,-47.95,-47.45,DARK);
  p.box(-4.4,-4,13.2,19.5,-33,-32.6,SILVER,{bucket:METAL});
  const dish=p.ngon(-4.2,19.8,3,10);dish.forEach((a,i)=>{const b=dish[(i+1)%10];
    p.quad([a[0],a[1],-33.6],[b[0],b[1],-33.6],[-4.2,19.8,-32.8],[-4.2,19.8,-32.8],HULL_B,{both:true});});
  lit([-12.5,23.0,-47.3],[-11.7,23.0,-47.3],[-11.7,23.2,-47.3],[-12.5,23.2,-47.3],0xff6a55);
  // Bow receiving block, its ribbed face and the amber keel bar aft.
  p.box(-4,4,-3,3,-89.5,-79,HULL_B,{bevel:.9});
  for(let i=0;i<3;i++)lit([2.6,-1.6+i*1.4,-89.56],[-2.6,-1.6+i*1.4,-89.56],[-2.6,-1.2+i*1.4,-89.56],[2.6,-1.2+i*1.4,-89.56],i===1?DRIVE:SEAM);
  p.box(-6,6,-17.2,-6,70,73,AMBER,{bevel:.6});
  p.box(-1.2,1.2,-9,-6,40,72,SILVER,{bucket:METAL});
  // Hangar mouth on the aft spine, lit from inside.
  p.box(-5,5,6,6.4,52,68,HULL,{open:['-y']});
  lit([-3.6,6.45,66],[3.6,6.45,66],[3.6,6.45,54],[-3.6,6.45,54],0x2c5f66);
  for(const z of [55,59,63])lit([-3,6.5,z+.25],[3,6.5,z+.25],[3,6.5,z-.25],[-3,6.5,z-.25],LAMP);
  return w;
}

// The two civilian returns from the closing shot: same dark interval, his clips.
function returns() {
  const w=workshop('receipt-returns','Two returns with copper clips'),p=w.pen();
  for(const [i,x,paper] of [[0,-.33,0xd1924f],[1,.33,0x6c9eae]]){
    p.box(x-.3,x+.3,0,.022,-.21,.21,0x1f2b31,{bevel:.008,open:['-y']});
    const flat=(x0,x1,z0,z1,y,colour,bucket)=>p.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],colour,{bucket});
    flat(x-.27,x+.27,-.18,.18,.0232,paper);
    flat(x-.23,x+.15,-.155,-.135,.0236,0x2b383f);
    // Six intervals; the fourth is missing from both.
    for(let j=0;j<6;j++){const z=-.11+j*.032;if(j!==3)flat(x-.23,x+.19-(j%3)*.05,z,z+.011,.0237,0x78e3cd,GLOW);else flat(x-.23,x+.19,z,z+.011,.0237,0x10181b);}
    // Two signature boxes: the sender's is signed, the receiver's is blank.
    for(const [k,bx] of [[0,x-.23],[1,x+.01]]){
      for(const [a,b,c,d] of [[0,.2,0,.007],[0,.2,.063,.07],[0,.007,0,.07],[.193,.2,0,.07]])flat(bx+a,bx+b,.09+c,.09+d,.0238,0x1f2b31);
      if(k===0)for(let s=0;s<5;s++)flat(bx+.025+s*.03,bx+.052+s*.03,.118+(s%2)*.014,.126+(s%2)*.014,.0239,0x1f2b31);
    }
    p.box(x+.225,x+.268,.022,.042,-.05,.07,0xb8753f,{bucket:METAL,bevel:.006,open:['-y']});
  }
  return w;
}

const out=(path,w)=>writeFileSync(new URL('../assets/'+path,import.meta.url),w.encode());
out('ships/measured-horizon-capital.glb',flagship());
out('props/receipt-returns.glb',returns());
