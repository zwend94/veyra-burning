// Two pieces for walk-in rooms: a bar with its back shelves, and a table set
// with a hanging lamp. Warm, worn and lit from where people sit. Metres,
// fronts +Z. node tools/build-interior-assets.mjs
import { pathToFileURL } from 'node:url';
import {writeFileSync} from 'node:fs';
import {workshop,C,GLOW,METAL} from './asset-shapes.mjs';

const WOOD=0x6f4a30,WOOD_B=0x87603d,WOOD_C=0x4f3524,BRASS=0xb08a3a,IRON=0x3a4044,STONE=0x66707a,AMBER=0xffb45e,
  BOTTLES=[0x3fa89a,0xa8503c,0xd9a441,0x6f8f5a,0x9fc7c0,0x8a5a78],CLOTH=0x9a4d3c;

function kit(id,title,seed) {
  const w=workshop(id,title,{shared:true}),p=w.pen();
  const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const lit=(a,b,c,d,colour)=>p.quad(a,b,c,d,colour,{bucket:GLOW,both:true});
  const bottle=(x,y,z,h,c)=>{p.prism('y',p.ngon(x,z,.045,5),y,y+h*.7,c,{caps:[false,true],bucket:METAL});p.box(x-.015,x+.015,y+h*.7,y+h,z-.015,z+.015,c,{open:['-y'],bucket:METAL});};
  const cup=(x,y,z,c)=>p.prism('y',p.ngon(x,z,.042,6),y,y+.11,c,{caps:[false,true]});
  return {w,p,rnd,lit,bottle,cup};
}

function bar() {
  const k=kit('tavern-bar','Tavern bar and shelves',307),{p,rnd,lit,bottle,cup}=k;
  // Counter: panelled front, thick top, brass foot rail.
  p.box(-2,2,0,1.02,0,.55,WOOD,{open:['-y']});
  for(let i=0;i<5;i++)p.box(-1.9+i*.78,-1.32+i*.78,.18,.86,.55,.58,i%2?WOOD_B:WOOD_C,{open:['-z'],bevel:.02});
  p.box(-2.12,2.12,1.02,1.12,-.06,.72,WOOD_B,{bevel:.03});
  p.box(-1.95,1.95,.2,.25,.68,.73,BRASS,{bucket:METAL});
  for(const x of [-1.8,0,1.8])p.box(x-.025,x+.025,.2,.25,.55,.7,BRASS,{bucket:METAL});
  lit([-1.95,.98,.6],[1.95,.98,.6],[1.95,1.0,.6],[-1.95,1.0,.6],AMBER);
  // Back shelves against the wall.
  p.box(-2.2,2.2,0,2.7,-1.45,-1.3,WOOD_C,{open:['-y','-z']});
  for(const y of [.9,1.45,2.0]){p.box(-2.05,2.05,y,y+.06,-1.3,-1.02,WOOD_B,{open:['-z']});
    for(let i=0;i<11;i++){if(rnd()<.25)continue;bottle(-1.85+i*.37+rnd()*.08,y+.06,-1.16,.26+rnd()*.14,BOTTLES[Math.floor(rnd()*BOTTLES.length)]);}}
  lit([-2.05,2.55,-1.29],[2.05,2.55,-1.29],[2.05,2.6,-1.29],[-2.05,2.6,-1.29],AMBER);
  // Taps and a few cups left out.
  p.box(.5,1.2,1.12,1.2,.05,.3,IRON,{bevel:.02,bucket:METAL});
  for(const x of [.62,.85,1.08]){p.box(x-.025,x+.025,1.2,1.5,.14,.19,BRASS,{bucket:METAL});p.box(x-.02,x+.02,1.44,1.5,.19,.3,BRASS,{bucket:METAL});}
  for(const [x,z,c] of [[-1.5,.45,STONE],[-1.25,.3,CLOTH],[-.3,.52,STONE],[1.65,.45,0xd8c9a6]])cup(x,1.12,z,c);
  return k.w;
}

export function tableSet(tier=0) {
  const k=kit('table-set','Table, stools and hanging lamp',311),{p,lit,cup,bottle}=k;
  p.prism('y',p.ngon(0,0,.66,10),.72,.8,WOOD_B);
  p.prism('y',p.ngon(0,0,.07,6),.05,.72,IRON,{caps:[false,false],bucket:METAL});
  p.prism('y',p.ngon(0,0,.36,8),0,.05,IRON,{bucket:METAL});
  for(const [x,z] of [[-.98,.15],[.9,-.45],[.3,.96]]){
    p.prism('y',p.ngon(x,z,.23,8),.45,.52,CLOTH);
    for(const [dx,dz] of [[-.13,-.13],[.13,-.13],[.13,.13],[-.13,.13]])p.box(x+dx-.025,x+dx+.025,0,.45,z+dz-.025,z+dz+.025,WOOD_C,{open:['-y','+y']});}
  cup(-.3,.8,.1,STONE);cup(.34,.8,-.15,0xd8c9a6);cup(.1,.8,.36,STONE);bottle(-.02,.8,-.12,.3,BOTTLES[0]);
  // Lamp on a chain.
  p.box(-.012,.012,2.25,3,-.012,.012,IRON,{open:['-y','+y']});
  const rim=p.ngon(0,0,.3,8),neck=p.ngon(0,0,.09,8);
  rim.forEach((a,i)=>{const j=(i+1)%8;p.quad([a[0],2.02,a[1]],[rim[j][0],2.02,rim[j][1]],[neck[j][0],2.27,neck[j][1]],[neck[i][0],2.27,neck[i][1]],CLOTH,{both:true});
    p.quad([0,2.04,0],[0,2.04,0],[rim[j][0]*.85,2.04,rim[j][1]*.85],[a[0]*.85,2.04,a[1]*.85],AMBER,{bucket:GLOW,both:true});});
  if(tier){
    // Additional authored construction lives inside the existing table/stool
    // and suspended lamp envelope rather than expanding their placement.
    p.prism('y',p.ngon(0,0,.626,10),.69,.738,WOOD_C,{caps:[false,false]});
    p.prism('y',p.ngon(0,0,.12,10),.07,.14,BRASS,{bucket:METAL,caps:[false,false]});
    p.prism('y',p.ngon(0,0,.12,10),.67,.72,BRASS,{bucket:METAL,caps:[false,false]});
    for(const [x,z] of [[-.98,.15],[.9,-.45],[.3,.96]]){
      p.prism('y',p.ngon(x,z,.195,10),.415,.455,WOOD_B,{caps:[false,false]});
      p.prism('y',p.ngon(x,z,.185,12),.515,.535,CLOTH,{caps:[false,true]});
      for(const d of [-.13,.13])p.box(x-.14,x+.14,.18,.22,z+d-.02,z+d+.02,WOOD_C);
    }
    // Trim around the existing shade, and its small collar.
    p.prism('y',p.ngon(0,0,.27,12),2.018,2.039,BRASS,{bucket:METAL,caps:[false,false]});
    p.prism('y',p.ngon(0,0,.085,12),2.22,2.31,BRASS,{bucket:METAL,caps:[false,false]});
    for(const [x,z,c] of [[-.3,.1,STONE],[.34,-.15,0xd8c9a6],[.1,.36,STONE]])
      p.prism('y',p.ngon(x,z,.04,10),.904,.916,c,{caps:[false,false]});
  }
  if(tier>=2){
    // Visible radial tabletop panel joinery, upholstered welt, stool bracing
    // and sculpted shade ribs retain the canonical silhouette and collision.
    for(let i=0;i<10;i++){
      const a=i*Math.PI*2/10,c=Math.cos(a),s=Math.sin(a),at=(r,o)=>[c*r-s*o,.802,s*r+c*o];
      p.quad(at(.4,-.007),at(.60,-.007),at(.60,.007),at(.4,.007),WOOD_C);
    }
    p.prism('y',p.ngon(0,0,.31,12),.035,.063,BRASS,{bucket:METAL,caps:[false,false]});
    for(const [x,z] of [[-.98,.15],[.9,-.45],[.3,.96]]){
      p.prism('y',p.ngon(x,z,.19,12),.521,.544,WOOD_B,{caps:[false,false]});
      for(const d of [-.13,.13])p.box(x+d-.018,x+d+.018,.18,.22,z-.14,z+.14,WOOD_C);
      for(const dx of [-.13,.13])for(const dz of [-.13,.13])
        p.box(x+dx-.029,x+dx+.029,.355,.398,z+dz-.029,z+dz+.029,BRASS,{bucket:METAL,bevel:.008});
    }
    rim.forEach((v,i)=>{const w=neck[i],a=Math.atan2(v[1],v[0]),dx=Math.sin(a)*.018,dz=Math.cos(a)*.018;
      p.quad([v[0]-dx,2.025,v[1]+dz],[v[0]+dx,2.025,v[1]-dz],[w[0]+dx,2.265,w[1]-dz],[w[0]-dx,2.265,w[1]+dz],BRASS,{bucket:METAL,both:true});});
    // Glazed saucers and small ceramic dish instead of new furniture extent.
    for(const [x,z] of [[-.3,.1],[.34,-.15],[.1,.36]])
      p.prism('y',p.ngon(x,z,.082,12),.801,.817,STONE,{caps:[false,true]});
    p.prism('y',p.ngon(.22,-.36,.115,12),.802,.842,WOOD_C,{caps:[false,true]});
  }
  if(tier===3){
    // Inlaid ceramic compass, ribbed drinkware and brass leg ferrules.
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18,c=Math.cos(a),s=Math.sin(a);
      const point=(r,o)=>[c*r-s*o,.805,s*r+c*o];
      p.quad(point(.15,-.01),point(.30,-.01),point(.30,.01),point(.15,.01),i%3?BRASS:STONE,{both:true});
    }
    for(const [x,z] of [[-.3,.1],[.34,-.15],[.1,.36]]){
      const cups=p.ngon(x,z,.046,24);
      p.prism('y',cups,.827,.911,STONE,{caps:[false,false]});
      p.prism('y',p.ngon(x,z,.049,24),.898,.911,BRASS,{caps:[false,false],bucket:METAL});
    }
    for(const [x,z] of [[-.98,.15],[.9,-.45],[.3,.96]])
      for(const dx of [-.13,.13])for(const dz of [-.13,.13])
        p.prism('y',p.ngon(x+dx,z+dz,.035,12),.025,.09,BRASS,{bucket:METAL});
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,x=Math.cos(a),z=Math.sin(a);
      p.prism('y',p.ngon(x*.11,z*.11,.012,6),2.202,2.294,BRASS,{bucket:METAL,caps:[false,false]});
    }
  }
  return k.w;
}

const out=(path,w)=>writeFileSync(new URL('../assets/'+path,import.meta.url),w.encode());
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  out('interiors/tavern-bar.glb',bar());
  out('interiors/table-set.glb',tableSet());
  for(const [tier,label] of [[1,'medium'],[2,'high']])out('interiors/table-set-'+label+'.glb',tableSet(tier));
}
