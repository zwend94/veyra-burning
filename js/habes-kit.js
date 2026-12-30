// Habes architectural and planting vocabulary on top of the shared Kit.
// Every solid helper also records an axis-aligned collision box; trims,
// lamps, planting crowns and ornament above head height do not.
import {THREE,Kit,rng} from './core.js';
const ICO0=new THREE.IcosahedronGeometry(.5,0),ICO1=new THREE.IcosahedronGeometry(.5,1);

export const HC={ivory:0xe9dfc6,stone:0xd8ccb0,shade:0xbcae8f,brass:0xc49a4c,jade:0x2f7366,jadeDeep:0x1f4f48,roof:0x2a5b50,glass:0x9fd7cf,
 lamp:0xf3d790,jadeLamp:0x7fe0c2,leaf:0x3f6b3a,leafDark:0x2b5230,cypress:0x284a2c,bloom:0x8a6fb8,blossom:0xe6b9c8,bark:0x6e5038,
 sand:0xd9c9a0,awning:0xe8e1cf,awningJade:0x3c8a7a,water:0x2d7f94,rock:0x8a8478,rockDark:0x6d6b63,snow:0xe9ecef,hull:0xe7ddc8};
const o={flat:true};

export function habesKit(boxes,K=new Kit()){
 let N=new Kit();let far=false;const nat={trees:[],beds:[]};
 const crown=(x,y,z,w,h,d,c)=>N.add(far?ICO0:ICO1,c,x,y,z,w,h,d,o);
 const solid=(x0,x1,y0,y1,z0,z1)=>boxes.push({x0,x1,y0,y1,z0,z1});
 const box=(x,y,z,w,h,d,c,s=true,opt=o)=>{K.box(x,y,z,w,h,d,c,opt);if(s)solid(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2);};
 // Ground-standing block from base height g.
 const block=(x,g,z,w,h,d,c=HC.ivory,s=true)=>box(x,g+h/2,z,w,h,d,c,s);
 function column(x,g,z,h=7,r=.6){
   K.cyl(x,g+h/2,z,r*.86,r,h,HC.ivory,{seg:8,flat:true});
   K.box(x,g+.25,z,r*3,.5,r*3,HC.stone,o);K.box(x,g+h-.3,z,r*3.1,.6,r*3.1,HC.brass,o);
   solid(x-r*1.5,x+r*1.5,g,g+h,z-r*1.5,z+r*1.5);
 }
 // Classical villa: plinth, body, cornice, jade hipped roof, lit windows.
 function villa(x,g,z,w,d,h,ry=0,roof=HC.roof){
   const W=ry?d:w,D=ry?w:d;
   block(x,g,z,W+1.2,.8,D+1.2,HC.shade);block(x,g+.8,z,W,h,D,HC.ivory);
   box(x,g+.8+h+.3,z,W+1.4,.6,D+1.4,HC.brass,false);
   K.taper(x,g+.8+h+2.1,z,W+1.2,3,D+1.2,.55,.55,roof,o);
   const n=Math.max(2,Math.round((ry?D:W)/4));
   for(let i=0;i<n;i++){const t=(i+.5)/n-.5;
     for(const s of [-1,1]){
       if(ry)K.box(x+s*(W/2+.03),g+.8+h*.55,z+t*D,.06,h*.38,1.4,HC.lamp,{glow:1.15});
       else K.box(x+t*W,g+.8+h*.55,z+s*(D/2+.03),1.4,h*.38,.06,HC.lamp,{glow:1.15});
     }}
 }
 function dome(x,y,z,r,c=HC.jade,lantern=true){
   K.cyl(x,y+r*.18,z,r,r,r*.36,HC.ivory,{seg:24,flat:true});
   K.sph(x,y+r*.36,z,r*2,r*1.5,r*2,c,o);
   for(let i=0;i<8;i++){const a=i*Math.PI/4;K.box(x+Math.cos(a)*r*.72,y+r*.82,z+Math.sin(a)*r*.72,.18*r*.12+.2,r*.75,.25,HC.brass,{ry:-a,rz:0,flat:true});}
   if(lantern){K.cyl(x,y+r*1.2,z,r*.16,r*.2,r*.32,HC.ivory,{seg:10,flat:true});K.cyl(x,y+r*1.5,z,.06,r*.1,r*.5,HC.brass,{seg:8,flat:true});K.sph(x,y+r*1.12,z,r*.24,r*.12,r*.24,HC.jadeLamp,{glow:1.6});}
 }
 function tower(x,g,z,r,h,cap=HC.jade){
   K.cyl(x,g+h/2,z,r*.9,r,h,HC.ivory,{seg:12,flat:true});solid(x-r,x+r,g,g+h,z-r,z+r);
   for(let i=1;i<4;i++)K.cyl(x,g+h*i/4,z,r*1.04,r*1.04,.5,HC.brass,{seg:12,flat:true});
   for(let i=0;i<6;i++){const a=i*Math.PI/3;K.box(x+Math.cos(a)*r*.93,g+h*.88,z+Math.sin(a)*r*.93,.9,h*.07,.9,HC.jadeLamp,{glow:1.3,ry:-a});}
   K.cyl(x,g+h+r*.6,z,.05,r*1.15,r*1.6,cap,{seg:16,flat:true});K.cyl(x,g+h+r*1.9,z,.03,.12,r*1.4,HC.brass,{seg:6,flat:true});
 }
 function lamp(x,g,z,h=4.2){
   K.cyl(x,g+h/2,z,.07,.12,h,HC.jadeDeep,{seg:6,flat:true});K.box(x,g+.15,z,.5,.3,.5,HC.brass,o);
   K.add(ICO0,HC.lamp,x,g+h+.25,z,.6,.75,.6,{glow:1.8});K.cyl(x,g+h+.7,z,.02,.42,.3,HC.brass,{seg:6,flat:true});
   solid(x-.18,x+.18,g,g+h,z-.18,z+.18);
 }
 function statue(x,g,z,ry=0){
   block(x,g,z,1.8,1.6,1.8,HC.shade);
   K.cyl(x,g+2.6,z,.32,.5,2,HC.ivory,{seg:8,flat:true});K.sph(x,g+3.85,z,.5,.6,.5,HC.ivory,o);
   K.box(x,g+3.1,z,1.6,.26,.3,HC.ivory,{ry,flat:true});K.cyl(x,g+4.4,z,.04,.32,.25,HC.brass,{seg:8,flat:true});
 }
 function fountain(x,g,z,r=3){
   K.cyl(x,g+.4,z,r,r,.8,HC.stone,{seg:24,flat:true});solid(x-r,x+r,g,g+.8,z-r,z+r);
   K.cyl(x,g+1.5,z,.4,.6,2.2,HC.ivory,{seg:10,flat:true});K.cyl(x,g+2.7,z,r*.45,r*.3,.35,HC.brass,{seg:16,flat:true});
   K.cyl(x,g+3.4,z,.15,.25,1.2,HC.ivory,{seg:8,flat:true});
   K.cyl(x,g+.86,z,r*.92,r*.92,.05,HC.glass,{seg:24,glow:1.05});
   for(let i=0;i<6;i++){const a=i*Math.PI/3;K.box(x+Math.cos(a)*r*.5,g+2,z+Math.sin(a)*r*.5,.06,1.6,.06,HC.glass,{glow:1.25,rz:Math.cos(a)*.5,rx:-Math.sin(a)*.5});}
 }
 function hedge(x,g,z,w,d,h=1.1){N.box(x,g+h/2,z,w,h,d,HC.leafDark,o);solid(x-w/2,x+w/2,g,g+h,z-d/2,z+d/2);}
 function bed(x,g,z,w,d,c=HC.bloom){N.box(x,g+.2,z,w,.4,d,c,o);}
 function balustrade(x,g,z,len,ry=0){const c=Math.cos(ry),s=Math.sin(ry);K.box(x,g+.95,z,ry?.35:len,.15,ry?len:.35,HC.ivory,o);K.box(x,g+.1,z,ry?.45:len,.2,ry?len:.45,HC.stone,o);
   for(let t=-len/2+.4;t<len/2;t+=.7)K.cyl(x+(ry?0:t),g+.5,z+(ry?t:0),.08,.12,.75,HC.ivory,{seg:6,flat:true});
   solid(x-(ry?.25:len/2),x+(ry?.25:len/2),g,g+1.05,z-(ry?len/2:.25),z+(ry?len/2:.25));void c;void s;}
 // Planting. kind: broad, cypress, bloom, palm, pine, orchard
 function tree(x,g,z,kind='broad',sc=1,ry=0){
   if(kind==='cypress'){N.cyl(x,g+.7*sc,z,.18,.25,1.4*sc,HC.bark,{seg:5,flat:true});N.cyl(x,g+5*sc,z,.12*sc,1.05*sc,8.5*sc,HC.cypress,{seg:7,flat:true});solid(x-.3,x+.3,g,g+3,z-.3,z+.3);return;}
   if(kind==='pine'){N.cyl(x,g+2*sc,z,.2,.32,4*sc,HC.bark,{seg:5,flat:true});for(let i=0;i<(far?2:3);i++)N.cyl(x,g+(4+i*2.3)*sc,z,.1,(2.8-i*.7)*sc,3*sc,HC.cypress,{seg:far?5:7,flat:true});solid(x-.35,x+.35,g,g+3,z-.35,z+.35);return;}
   if(kind==='palm'){let px=x,pz=z,py=g;const dx=Math.cos(ry)*.45*sc,dz=Math.sin(ry)*.45*sc;
     for(let i=0;i<4;i++){N.cyl(px+dx*.5,py+1.25*sc,pz+dz*.5,.16*sc,.22*sc,2.6*sc,0x8a7354,{seg:6,flat:true,rz:-Math.cos(ry)*.17*i*.6,rx:Math.sin(ry)*.17*i*.6});px+=dx*i*.35;pz+=dz*i*.35;py+=2.45*sc;}
     for(let i=0;i<7;i++){const a=i*Math.PI*2/7;N.box(px+Math.cos(a)*1.6*sc,py+.1,pz+Math.sin(a)*1.6*sc,3.6*sc,.08,.75*sc,0x4c7a3a,{ry:-a,rz:-.35,flat:true});}
     solid(x-.3,x+.3,g,g+3,z-.3,z+.3);return;}
   const leaf=kind==='bloom'?HC.bloom:kind==='orchard'?0x5d8a3e:HC.leaf,sz=(kind==='orchard'?.6:1)*sc;
   N.cyl(x,g+2*sz,z,.2*sz,.32*sz,4*sz,HC.bark,{seg:6,flat:true});
   crown(x,g+5*sz,z,5*sz,3.6*sz,5*sz,leaf);crown(x+1.3*sz,g+4.2*sz,z+.6*sz,3.4*sz,2.6*sz,3.4*sz,kind==='bloom'?HC.blossom:HC.leafDark);if(!far&&kind!=='orchard')crown(x-1.1*sz,g+4.5*sz,z-.9*sz,3.6*sz,2.8*sz,3.6*sz,leaf);
   solid(x-.35*sz,x+.35*sz,g,g+3,z-.35*sz,z+.35*sz);
 }
 // The natural kit grows these instead (natural-habitats.js 'habes'): the same collision box is recorded, nothing is drawn here.
 function nativeTree(x,g,z,kind='broad',sc=1,ry=0){nat.trees.push({x,g,z,kind,sc,ry});const real=N;N=new Kit();tree(x,g,z,kind,sc,ry);N=real;}
 function nativeBed(x,g,z,w,d,c){nat.beds.push({x,g,z,w,d,c});}
 function rock(x,y,z,w,h,d,c=HC.rock,s=true){N.add(ICO1,c,x,y,z,w,h,d,o);if(s)solid(x-w*.38,x+w*.38,y-h*.45,y+h*.4,z-d*.38,z+d*.38);}
 const R=rng(9137);
 // Collision for one yawed, tapered slab: axis-aligned tiles in height bands,
 // cut finely enough that yaw and taper stay within about a metre of the rock.
 function slabSolids(out,x,g,z,w,h,d,tx,tz,ry){
   const c=Math.cos(ry),s=Math.sin(ry),bands=3;
   for(let k=0;k<bands;k++){const f=(k+.5)/bands,bw=w*(1-(1-tx)*f),bd=d*(1-(1-tz)*f),
     nx=Math.max(1,Math.ceil(bw*Math.abs(s)/1.6)),nz=Math.max(1,Math.ceil(bd*Math.abs(s)/2.4)),tw=bw/nx,td=bd/nz;
     for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const lx=(i+.5)*tw-bw/2,lz=(j+.5)*td-bd/2,px=x+lx*c+lz*s,pz=z-lx*s+lz*c;
       out.push({x0:px-tw/2,x1:px+tw/2,y0:g+h*k/bands,y1:g+h*(k+1)/bands,z0:pz-td/2,z1:pz+td/2});}
   }
 }
 const within=(a,b)=>a.x0>=b.x0&&a.x1<=b.x1&&a.y0>=b.y0&&a.y1<=b.y1&&a.z0>=b.z0&&a.z1<=b.z1;
 // Stratified cliff: tapered slabs in rows, stepping back as they rise.
 function cliff(x0,x1,z,g,h,depth=26){
   const rockBoxes=[];
   for(let layer=0;layer<3;layer++){const y=g+layer*h*.34,zz=z-layer*depth*.35;
     for(let x=x0;x<x1;){const w=6+R()*9,hh=h*(.3+R()*.16),c=[HC.rock,HC.rockDark,0x9a9284][Math.floor(R()*3)];
       const cz=zz-R()*4,d=depth*(.7+R()*.4),tx=.72+R()*.2,ry=(R()-.5)*.25;
       N.taper(x+w/2,y+hh/2,cz,w*1.05,hh,d,tx,.8,c,{ry,flat:true});
       slabSolids(rockBoxes,x+w/2,y,cz,w*1.05,hh,d,tx,.8,ry);x+=w*.82;}}
   // Tiles buried wholly inside another tile add nothing.
   boxes.push(...rockBoxes.filter((a,i)=>!rockBoxes.some((b,j)=>i!==j&&within(a,b)&&(j<i||!within(b,a)))));
 }
 return {cliff,K,N,nat,nativeTree,nativeBed,R,setFar:v=>{far=v;},box,block,column,villa,dome,tower,lamp,statue,fountain,hedge,bed,balustrade,tree,rock,solid};
}
