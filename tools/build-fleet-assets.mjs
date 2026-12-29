// Capital-ship and Zenith Station exterior kit. Original designs, no weapon
// geometry. Six colour roles (below) are remapped per faction at load time by
// js/fleet-detail.js, so one kit dresses every hull. Metres, +Y away from the
// hull, base at y=0. node tools/build-fleet-assets.mjs
import {writeFileSync} from 'node:fs';
import {workshop,GLOW} from './asset-shapes.mjs';
import {ROLES} from '../js/fleet-detail-data.js';

const {hull:A,plate:B,shadow:C,trim:T,accent:G,window:W}=ROLES;
const TAU=Math.PI*2;
function kit(id,title,seed){
  const w=workshop(id,title,{shared:true}),p=w.pen();
  const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const block=(x0,x1,y0,y1,z0,z1,c,bevel=.5)=>p.box(x0,x1,y0,y1,z0,z1,c,{bevel,open:['-y']});
  // A lit pane standing just proud of an axis face. n: '+x','-x','+z','-z','+y'.
  const pane=(n,at,u0,u1,v0,v1,c=W)=>{const s=n[0]==='+'?1:-1,a=at+s*.06,
    q=n[1]==='x'?[[a,v0,u0],[a,v0,u1],[a,v1,u1],[a,v1,u0]]:n[1]==='z'?[[u0,v0,a],[u1,v0,a],[u1,v1,a],[u0,v1,a]]:[[u0,a,v0],[u1,a,v0],[u1,a,v1],[u0,a,v1]];
    p.quad(...q,c,{bucket:GLOW,both:true});};
  const row=(n,at,u0,u1,v,h,pitch,keep=.72,c=W)=>{for(let u=u0;u+pitch*.6<=u1;u+=pitch)if(rnd()<keep)pane(n,at,u,u+pitch*.6,v,v+h,c);};
  return {w,p,rnd,block,pane,row};
}

function bridgeTower(){
  const k=kit('fleet-bridge-tower','Fleet command tower',311),{p,block,row}=k;
  block(-12,12,0,7,-17,17,A,1.4);block(-9.5,9.5,7,14,-13,14,B,1.2);block(-7,7,14,19,-10,11,A,1);
  // Raked bridge head, overhanging forward.
  p.prism('x',[[19,-13],[19,9],[24,7],[26,-3],[25,-14],[22,-16]],-10,10,B);
  p.quad([-9.6,22.2,-16.05],[9.6,22.2,-16.05],[9.6,24.6,-15.15],[-9.6,24.6,-15.15],W,{bucket:GLOW,both:true});
  for(const s of [-1,1]){row(s>0?'+x':'-x',s*12,-14,14,2,1.1,3.2);row(s>0?'+x':'-x',s*9.5,-11,12,9,1,2.8);
    row(s>0?'+x':'-x',s*10,-11,6,22,1,2.4);p.box(s>0?12:-14,s>0?14:-12,0,4.5,-6,10,C,{bevel:.6});
    p.box(s*13.2-.3,s*13.2+.3,4.6,5,-4,8,G,{bucket:GLOW});}
  row('-z',-17,-10,10,3,1.2,2.6);row('-z',-13,-8,8,10,1,2.4);
  p.box(-12.2,12.2,6.6,7.2,-17.2,17.2,T,{open:['-y']});
  p.box(-.4,.4,25.5,38,2,2.8,C,{open:['-y']});p.box(-4,4,32,32.5,2.2,2.6,C);p.box(-.5,.5,38,39,1.9,2.9,G,{bucket:GLOW});
  p.box(-5,-4.6,25.8,31,6,6.4,B,{open:['-y']});p.box(4.6,5,25.8,33,5,5.4,B,{open:['-y']});
  return k.w;
}

function sensorMast(){
  const k=kit('fleet-sensor-mast','Fleet sensor mast',313),{p,block}=k;
  block(-5,5,0,2.5,-5,5,A,.8);block(-3,3,2.5,5,-3,3,B,.6);
  const leg=i=>{const a=TAU*i/3;return [Math.cos(a),Math.sin(a)];};
  const at=(i,y)=>{const [x,z]=leg(i),r=2.6-y*.04;return [x*r,y,z*r];};
  for(let i=0;i<3;i++){p.ribbon(at(i,5),at(i,44),.55,[leg(i)[1],0,-leg(i)[0]],C,0);p.ribbon(at(i,5),at(i,44),.55,[leg(i)[0],0,leg(i)[1]],C,0);
    for(let y=5;y<41;y+=6)p.ribbon(at(i,y),at((i+1)%3,y+6),.35,[0,0,1],B,0);}
  // Two phased-array panels and a yardarm.
  for(const [y,s] of [[20,1],[31,-1]]){p.box(s*2.4-.5,s*2.4+.5,y,y+9,-6,6,B,{bevel:.3});
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)k.pane(s>0?'+x':'-x',s*2.4+s*.5,-4.9+i*3.4,-2.4+i*3.4,y+1+j*2,y+2.3+j*2,(i+j)%3?C:G);}
  p.box(-9,9,41,41.6,-.3,.3,A);for(const s of [-1,1]){p.box(s*9-.3,s*9+.3,39,46,-.3,.3,C);p.box(s*9-.45,s*9+.45,46,46.9,-.45,.45,G,{bucket:GLOW});}
  p.box(-.5,.5,44,52,-.5,.5,A);p.box(-.6,.6,52,53.2,-.6,.6,T,{bucket:GLOW});
  return k.w;
}

function dish(){
  const k=kit('fleet-dish','Fleet long-range dish',317),{p,block}=k;
  p.prism('y',p.ngon(0,0,6,10),0,3,A,{caps:[false,true]});p.prism('y',p.ngon(0,0,3.4,8),3,8,B,{caps:[false,true]});
  for(const s of [-1,1])block(s*7.6-1,s*7.6+1,6,16,-2,2,C,.4);
  p.box(-8.6,8.6,6,8,-1.6,1.6,B,{bevel:.3});
  // Bowl tilted 35 degrees toward -Z (forward and up).
  const c=Math.cos(.62),s=Math.sin(.62),N=14;
  const pt=(r,d,a)=>{const x=Math.cos(a)*r,y=Math.sin(a)*r;return [x,14+y*c+d*s,y*s-d*c];};
  const prof=[[0,0],[4.5,.5],[8.2,1.9],[11,3.8]];
  for(let i=0;i<N;i++){const a=TAU*i/N,b=TAU*(i+1)/N;
    for(let j=0;j<3;j++){const [r0,d0]=prof[j],[r1,d1]=prof[j+1];p.quad(pt(r0,d0,a),pt(r1,d1,a),pt(r1,d1,b),pt(r0,d0,b),j===1&&i%2?B:A,{both:true});}
    p.quad(pt(10.6,3.9,a),pt(11.4,4.1,a),pt(11.4,4.1,b),pt(10.6,3.9,b),T,{both:true});
  }
  for(let i=0;i<3;i++){const a=TAU*i/3+.5;p.ribbon(pt(9,2.8,a),pt(0,9,0),.45,[1,0,0],C,0);}
  const f=pt(0,9,0);p.box(f[0]-.9,f[0]+.9,f[1]-.9,f[1]+.9,f[2]-.9,f[2]+.9,G,{bucket:GLOW});
  return k.w;
}

// Raised armour module with a recessed window gallery and heat vents; tiles along Z at 34 m.
function armourBay(){
  const k=kit('fleet-armour-bay','Fleet armour bay',331),{p,block,row,pane}=k;
  p.prism('z',[[-9,0],[9,0],[7,3.2],[-7,3.2]],-16,16,A,{caps:[true,true]});
  block(-6,-1.5,3.2,5,-14,-3,B,.7);block(-6,-1.5,3.2,4.4,-1,13,A,.6);
  block(1.5,6,3.2,4.2,-14,8,B,.6);block(2.5,5,3.2,5.8,9.5,14,C,.5);
  p.box(-1,1,3.2,3.5,-15,15,C,{open:['-y']});
  for(let z=-13;z<=12;z+=3.1)pane('+y',3.52,-.7,.7,z,z+1.7);
  for(let z=0;z<=11;z+=2.2)p.box(-5.4,-2.1,4.4,4.7,z,z+.9,C,{open:['-y']});
  row('+y',5.02,-5,-2,-9,1.2,1.4,.8);
  for(const s of [-1,1]){p.box(s*8.2-.2,s*8.2+.2,.9,1.5,-12,12,T,{open:['-y']});
    for(const z of [-15,15])p.box(s*5-.5,s*5+.5,3.2,3.9,z-.5,z+.5,G,{bucket:GLOW});}
  return k.w;
}

function radiator(){
  const k=kit('fleet-radiator','Fleet radiator bank',337),{p,block}=k;
  block(-8,8,0,3,-19,19,A,1);
  for(let i=0;i<8;i++){const z=-16+i*4.6;
    p.prism('z',[[-7,3],[7,3],[5.5,13],[-5.5,13]],z-.35,z+.35,i%2?C:B);
    p.box(-4.8,4.8,12.9,13.25,z-.4,z+.4,T,{open:['-y']});}
  for(const s of [-1,1]){p.prism('z',p.ngon(s*7,4.4,1.3,8),-18,18,B);
    for(let z=-13;z<=13;z+=8.6)p.box(s*8.1-.15,s*8.1+.15,1.2,2,z,z+4,G,{bucket:GLOW});}
  return k.w;
}

// Petal cowl for a 20 m radius drive bell. Axis +Z, centred on the bell axis.
function driveCowl(){
  const k=kit('fleet-drive-cowl','Fleet drive cowl',347),{p}=k,N=12;
  const at=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
  for(let i=0;i<N;i++){const a=TAU*i/N+.05,b=TAU*(i+1)/N-.05,m=(a+b)/2;
    p.quad(at(a,21,-6),at(b,21,-6),at(b,24.5,6),at(a,24.5,6),i%2?A:B,{both:true});
    p.quad(at(a,24.5,6),at(b,24.5,6),at(b-.06,21.5,25),at(a+.06,21.5,25),i%2?B:A,{both:true});
    p.quad(at(a+.08,21.7,24.6),at(b-.08,21.7,24.6),at(b-.08,20.6,27),at(a+.08,20.6,27),C,{both:true});
    p.quad(at(m-.035,24.75,4),at(m+.035,24.75,4),at(m+.03,22.35,20),at(m-.03,22.35,20),G,{bucket:GLOW,both:true});
    p.quad(at(a-.1,20,-7),at(a,26,4),at(a,24,10),at(a-.1,20.5,8),T,{both:true});
  }
  return k.w;
}

// Docking guidance arm: reaches 30 m toward +Y from a hull foot.
function gantry(){
  const k=kit('fleet-gantry','Fleet guidance gantry',349),{p,block}=k;
  block(-3.5,3.5,0,2,-3.5,3.5,A,.6);
  for(const s of [-1,1]){p.box(s*1.6-.35,s*1.6+.35,2,28,-.35,.35,C);}
  for(let y=4;y<26;y+=4){p.ribbon([-1.6,y,0],[1.6,y+4,0],.4,[0,0,1],B,0);p.box(-1.6,1.6,y-.2,y+.2,-.2,.2,B);}
  block(-4,4,27,30,-2,2,B,.5);
  for(const x of [-3,0,3])p.box(x-.6,x+.6,30,30.9,-.6,.6,x?G:W,{bucket:GLOW});
  for(let y=6;y<=22;y+=8)p.box(-.45,.45,y,y+1,.4,1.2,T,{bucket:GLOW});
  return k.w;
}

function dome(){
  const k=kit('fleet-dome','Observation dome',353),{p}=k,N=16;
  const at=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  const prof=[[13,0],[13,2.2],[10.6,2.2],[10,5.4],[7.6,8.4],[4,10.4],[0,11.2]];
  for(let i=0;i<N;i++){const a=TAU*i/N,b=TAU*(i+1)/N;
    for(let j=0;j<prof.length-1;j++){const [r0,y0]=prof[j],[r1,y1]=prof[j+1];
      const glass=j===2||j===3;
      p.quad(at(a,r0,y0),at(b,r0,y0),at(b,r1,y1),at(a,r1,y1),glass?(i%5===2?C:W):j===1?B:A,{bucket:glass&&i%5!==2?GLOW:0,both:true});}
    for(let j=2;j<5;j++){const [r0,y0]=prof[j],[r1,y1]=prof[j+1];p.quad(at(a-.025,r0+.3,y0),at(a+.025,r0+.3,y0),at(a+.025,r1+.3,y1),at(a-.025,r1+.3,y1),B,{both:true});}
    if(i%2===0)p.box(Math.cos(a)*13.4-.4,Math.cos(a)*13.4+.4,.6,1.6,Math.sin(a)*13.4-.4,Math.sin(a)*13.4+.4,G,{bucket:GLOW});
  }
  p.box(-.35,.35,11,17,-.35,.35,C,{open:['-y']});p.box(-.55,.55,17,18,-.55,.55,T,{bucket:GLOW});
  return k.w;
}

function crownSpire(tier=0){
  const k=kit('zenith-crown-spire','Zenith crown spire',359),{p,pane}=k;
  p.prism('y',p.ngon(0,0,9,8),0,4,A,{caps:[false,true]});p.prism('y',p.ngon(0,0,6,8),4,14,B,{caps:[false,true]});
  p.prism('y',p.ngon(0,0,8.5,12),14,17,A);
  for(let i=0;i<12;i++){const a=TAU*(i+.5)/12,b=TAU*(i+1.5)/12,r=7.7;
    p.quad([Math.cos(a)*r,11,Math.sin(a)*r],[Math.cos(b)*r,11,Math.sin(b)*r],[Math.cos(b)*r,13.4,Math.sin(b)*r],[Math.cos(a)*r,13.4,Math.sin(a)*r],W,{bucket:GLOW,both:true});}
  p.prism('y',p.ngon(0,0,3.2,8),17,30,B,{caps:[false,true]});p.prism('y',p.ngon(0,0,4.6,12),30,31.4,T);
  p.prism('y',p.ngon(0,0,1.4,6),31.4,44,A,{caps:[false,true]});
  p.box(-.4,.4,44,58,-.4,.4,C,{open:['-y']});p.box(-.8,.8,58,59.6,-.8,.8,G,{bucket:GLOW});
  for(let i=0;i<4;i++){const a=TAU*i/4,c=Math.cos(a),s=Math.sin(a);
    p.ribbon([c*13,0,s*13],[c*3.4,27,s*3.4],.9,[-s,0,c],B,0);p.ribbon([c*9.5,14.5,s*9.5],[c*13,19,s*13],.8,[-s,0,c],G);}
  if(tier>0){
    // Original Zenith civilian observation architecture. More structurally
    // legible gallery floors and pane framing, still the same station crown.
    p.prism('y',p.ngon(0,0,7.85,12),10.8,11.08,T,{caps:[false,true]});
    p.prism('y',p.ngon(0,0,8.05,12),13.42,13.7,T,{caps:[false,true]});
    for(let i=0;i<12;i++){
      const a=TAU*(i+.5)/12,x=7.75*Math.cos(a),z=7.75*Math.sin(a);
      p.box(x-.23,x+.23,10.9,13.7,z-.23,z+.23,C,{bevel:.09});
    }
    for(const [y,r] of [[5.8,6.15],[18.4,3.34],[24.3,3.34],[33.3,1.51],[39.4,1.51]])
      p.prism('y',p.ngon(0,0,r,8),y,y+.22,T,{caps:[false,false]});
    if(tier>1){
      // Vertical hull relief ribs, balustrade supports and stepped sunshade
      // trims; the original role palette and cap silhouette stay intact.
      for(let i=0;i<12;i++){
        const a=TAU*i/12,x=7.95*Math.cos(a),z=7.95*Math.sin(a);
        p.box(x-.14,x+.14,11.1,13.4,z-.14,z+.14,B,{bevel:.05});
        p.box(x-.30,x+.30,14.2,16.55,z-.30,z+.30,T,{bevel:.09});
      }
      for(let i=0;i<8;i++){
        const a=TAU*i/8,x=2.96*Math.cos(a),z=2.96*Math.sin(a);
        p.box(x-.14,x+.14,17.2,29.8,z-.14,z+.14,C,{bevel:.045});
        const x2=5.56*Math.cos(a),z2=5.56*Math.sin(a);
        for(const y of [5,7.3,9.6])p.box(x2-.27,x2+.27,y,y+1.45,z2-.27,z2+.27,B,{bevel:.1});
      }
      for(const y of [21.1,27.1,35.4,41.7])p.prism('y',p.ngon(0,0,y<30?3.32:1.49,8),y,y+.12,C,{caps:[false,false]});
    }
  }
  return k.w;
}

// Outboard radiator and light-collector wing; 36 m toward +Y from a hull face, broad face in XY... along Z.
function wing(){
  const k=kit('zenith-wing','Zenith collector wing',367),{p,block}=k;
  block(-3,3,0,3,-8,8,B,.6);p.prism('y',p.ngon(0,0,1.3,8),3,36,C,{caps:[false,true]});
  for(let i=0;i<4;i++){const y=5+i*7.8;
    for(const s of [-1,1]){p.box(-.25,.25,y,y+6.6,s>0?1.4:-12,s>0?12:-1.4,i%2?C:A);
      for(const x of [-.3,.3])p.quad([x,y+.6,s*2],[x,y+.6,s*11.4],[x,y+1,s*11.4],[x,y+1,s*2],G,{bucket:GLOW,both:true});
      p.box(-.35,.35,y,y+.3,s>0?1.4:-12.3,s>0?12.3:-1.4,T);}}
  p.box(-.7,.7,36,37.4,-.7,.7,G,{bucket:GLOW});
  return k.w;
}

// Hanging service keel. Built toward +Y; placed on an underside face.
function keel(){
  const k=kit('zenith-keel','Zenith service keel',373),{p,rnd}=k;
  p.prism('y',p.ngon(0,0,17,12),0,4,A,{caps:[false,true]});p.prism('y',p.ngon(0,0,11,12),4,13,B,{caps:[false,true]});
  p.prism('y',p.ngon(0,0,13.5,12),13,16,A);p.prism('y',p.ngon(0,0,5,8),16,27,C,{caps:[false,true]});
  p.prism('y',p.ngon(0,0,7,10),27,30,B);p.prism('y',p.ngon(0,0,1.2,6),30,44,A,{caps:[false,true]});
  p.box(-.8,.8,44,45.6,-.8,.8,G,{bucket:GLOW});
  for(const [y,r] of [[6.4,11],[9.8,11]])for(let i=0;i<12;i++){if(rnd()<.25)continue;const a=TAU*(i+.62)/12,b=TAU*(i+1.38)/12,R=r*Math.cos(Math.PI/12)+.25;
    p.quad([Math.cos(a)*R,y,Math.sin(a)*R],[Math.cos(b)*R,y,Math.sin(b)*R],[Math.cos(b)*R,y+1.8,Math.sin(b)*R],[Math.cos(a)*R,y+1.8,Math.sin(a)*R],W,{bucket:GLOW,both:true});}
  for(let i=0;i<6;i++){const a=TAU*i/6,c=Math.cos(a),s=Math.sin(a);p.ribbon([c*16,4,s*16],[c*5,22,s*5],1,[-s,0,c],B,0);
    p.box(c*13.5-.5,c*13.5+.5,16,17,s*13.5-.5,s*13.5+.5,i%2?G:T,{bucket:GLOW});}
  return k.w;
}

const out=(name,w)=>{if(process.argv.includes('--quality-variants')===/zenith-crown-spire-(medium|high)$/.test(name))writeFileSync(new URL('../assets/ships/'+name+'.glb',import.meta.url),w.encode());};
for(const [name,make] of Object.entries({'fleet-bridge-tower':bridgeTower,'fleet-sensor-mast':sensorMast,'fleet-dish':dish,
  'fleet-armour-bay':armourBay,'fleet-radiator':radiator,'fleet-drive-cowl':driveCowl,'fleet-gantry':gantry,'fleet-dome':dome,
  'zenith-crown-spire':crownSpire,'zenith-wing':wing,'zenith-keel':keel}))out(name,make());

for(const [tier,label] of [[1,'medium'],[2,'high']])out('zenith-crown-spire-'+label,crownSpire(tier));
