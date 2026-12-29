// The four outer regions of Habes, each with its own architecture and use,
// and the countryside between them. Story positions, landing pads, existing
// pavilions and the public roads stay clear (habes-data POINTS and ROADS).
import {HC} from './habes-kit.js';
import {DISTRICTS,ROADS,EDGE,BASIN,LAGOON,roadDistance,carve} from './habes-data.js';

// A small civilian craft parked or moored; visual hull with one solid box.
function craft(H,x,y,z,len,ry,tone=HC.hull,boat=false){
 const {K,solid}=H,o={flat:true},c=Math.cos(ry),s=Math.sin(ry);
 K.wedge(x,y+len*.09,z,len*.28,len*.16,len,.3,.5,tone,{ry,flat:true});
 K.box(x-s*len*.08,y+len*.2,z-c*len*.08,len*.16,len*.08,len*.34,HC.glass,{ry,glow:1.1});
 K.box(x,y+len*.12,z,len*.3,len*.025,len*.9,HC.jade,{ry,flat:true});
 if(!boat)for(const k of [-1,1])K.wedge(x+c*k*len*.26,y+len*.1,z-s*k*len*.26,len*.28,len*.03,len*.36,.2,1,tone,{ry,flat:true});
 else K.box(x+s*len*.1,y+len*.3,z+c*len*.1,len*.05,len*.3,len*.05,HC.brass,o);
 const r=len*.5;solid(x-r*Math.abs(s)-len*.2,x+r*Math.abs(s)+len*.2,y,y+len*.25,z-r*Math.abs(c)-len*.2,z+r*Math.abs(c)+len*.2);
}

export function buildRegions(H,height){
 const {K,N,R,box,block,column,villa,dome,tower,lamp,statue,fountain,tree,rock,balustrade,solid}=H,o={flat:true};
 const at=id=>DISTRICTS.find(d=>d.id===id),g=(x,z)=>height(x,z);
 // Aulren Terrace: the stewards' estates, glasshouses, reservoir and fields.
 {const {x,z}=at('aulren-terrace');
  villa(x-58,0,z-58,34,20,12);for(const s of [-1,1])tower(x-58+s*19,0,z-58,3.2,19,HC.roof);
  for(let i=-2;i<=2;i++)column(x-58+i*5,.8,z-46.6,8,.4);box(x-58,9.2,z-46.6,26,.8,3,HC.brass,false);
  for(const [gx,gz] of [[x+47,z-52],[x+47,z-30]]){
    K.cyl(gx,0,gz,6,6,22,HC.glass,{rz:Math.PI/2,seg:16,glow:1.02});for(let t=-10;t<=10;t+=4)K.tor(gx+t,0,gz,6.05,.12,HC.brass,{ry:Math.PI/2,seg:20,rs:4,arc:Math.PI,flat:true});
    block(gx,0,gz,23,.5,13,HC.shade);solid(gx-11,gx+11,0,6,gz-6,gz+6);
    for(let t=-8;t<=8;t+=4)N.sph(gx+t,1.2,gz,2.2,1.8,2.2,t%8?HC.bloom:HC.leaf,o);
  }
  for(let row=0;row<9;row++){const fz=z+10+row*7,fx=x-110;for(let k=0;k<7;k++){const cx=fx-k*9,y=g(cx,fz);N.box(cx,y+.12,fz,8.6,.25,6.2,row%2?0x5f8d3c:0x7d9a43,o);}}
  H.setFar(true);for(let i=0;i<6;i++)for(let k=0;k<5;k++){const tx=x-55-i*9,tz=z+48+k*9;tree(tx,g(tx,tz),tz,'orchard',1);}H.setFar(false);
  for(let xx=x+16;xx<=x+48;xx+=7)for(const zz of [z+27,z+49])if(roadDistance(xx,zz)>9)tree(xx,g(xx,zz),zz,'cypress',1);
  for(const t of [-18,-12,12,18])lamp(x+t,0,z-33);
 }
 // Tessivar Quay: inner harbour with piers and moored craft, the passenger
 // terminal under its glass vault, a shuttle apron and waterfront houses.
 {const {x,z}=at('tessivar-quay'),B=BASIN,w=B.water,f=-B.depth;
  const piers=[226,262,298],cuts=[B.z0,...piers.flatMap(p=>[p-2.25,p+2.25]),B.z1],walls=[[B.x0,B.x1,B.z0-1,B.z0],[B.x0,B.x1,B.z1,B.z1+1],[B.x1,B.x1+1,B.z0,B.z1]];
  for(let i=0;i<cuts.length;i+=2)walls.push([B.x0-1,B.x0,cuts[i],cuts[i+1]]);
  for(const [a,b,c,d] of walls){K.box((a+b)/2,(f+.9)/2,(c+d)/2,b-a,.9-f,d-c,HC.stone,o);solid(a,b,f,.9,c,d);}
  // Quay apron over the cut in the ground, and the basin's own floor and walls.
  for(const [a,b,c,d] of [[B.x0-30,B.x0-1,B.z0-30,B.z1+30],[B.x1+1,B.x1+30,B.z0-30,B.z1+30],[B.x0-1,B.x1+1,B.z0-30,B.z0-1],[B.x0-1,B.x1+1,B.z1+1,B.z1+30]])K.box((a+b)/2,.01,(c+d)/2,b-a,.04,d-c,0xbab6a3,o); // the district paving's own colour: they overlap 1 cm apart, which only shows if the colours differ
  K.box((B.x0+B.x1)/2,f-.05,(B.z0+B.z1)/2,B.x1-B.x0,.1,B.z1-B.z0,0x3b4f4a,o);
  for(let t=B.z0+6;t<B.z1;t+=6)lamp(B.x0-2.5,0,t,3.6);
  for(const pz of piers){box(B.x0+21.5,(f+.2)/2,pz,45,.2-f,4.5,HC.shade);for(let k=0;k<4;k++)K.cyl(B.x0+5+k*11,(f+.2)/2,pz+2.6,.3,.3,.2-f,HC.brass,{seg:6,flat:true});
    craft(H,B.x0+18,w-.3,pz+6.6,16,Math.PI/2,HC.hull,true);craft(H,B.x0+36,w-.3,pz-6.2,12,-Math.PI/2,pz%4?HC.hull:0xd9c08f,true);}
  craft(H,B.x0+62,w-.3,250,24,Math.PI/2,HC.hull,true);
  block(x,0,z-60,82,1,24,HC.shade);block(x,1,z-60,80,8,22,HC.ivory);
  K.cyl(x,9,z-60,10.5,10.5,79.9,HC.glass,{rz:Math.PI/2,seg:18,glow:1.03});solid(x-40,x+40,9,19.5,z-71,z-49);
  for(let t=-36;t<=36;t+=8){K.tor(x+t,9,z-60,10.6,.22,HC.brass,{ry:Math.PI/2,seg:22,rs:4,arc:Math.PI,flat:true});column(x+t,0,z-48,9,.45);}
  box(x,9.3,z-47.6,82,.6,3,HC.brass,false);for(let t=-30;t<=30;t+=12)K.box(x+t,4.6,z-49.05,6,4,.08,HC.lamp,{glow:1.15});
  block(x-66,0,z-45,32,.15,32,0x9b9a8b,false);for(const [sx,sz,r] of [[x-74,z-52,.6],[x-58,z-38,2.2]])craft(H,sx,.15,sz,17,r);
  tower(x-86,0,z-70,3,20,HC.jade);
  for(const vx of [455,478,501])villa(vx,0,B.z0-14,15,11,9);
  for(let t=0;t<4;t++){const sx=x+40,sz=z+10+t*8;block(sx,0,sz,3,1.1,2,HC.stone);K.taper(sx,2.7,sz,3.8,.5,2.8,.8,.8,t%2?HC.awningJade:HC.awning,o);for(const k of [-1,1])K.cyl(sx+k*1.6,1.7,sz,.05,.05,1.5,HC.brass,{seg:4,flat:true});}
 }
 // Silverfall Retreat: the cliff and high falls, the observatory on its
 // knoll, two hidden estates and pines on the climb.
 {const {x,z}=at('silverfall');
  H.cliff(x-130,x+140,z-66,0,58,30);H.cliff(x-100,x+115,z-104,24,74,34);
  for(const [rx,rz,w,h,d] of [[x-88,z-46,22,14,18],[x+98,z-44,26,18,20],[x-40,z-52,14,9,12]])rock(rx,g(rx,rz)+h*.3,rz,w,h,d,R()>.5?HC.rock:HC.rockDark);
  K.box(x,36,z-49.6,9,54,.3,HC.glass,{glow:1.2});K.box(x-2.5,35,z-49.3,2.2,50,.2,0xe9f6f2,{glow:1.45});K.box(x+2.8,35.5,z-49.4,1.4,52,.2,0xd4efe8,{glow:1.35});K.box(x,9,z-50,11,.6,10,0xdcefe9,{glow:1.1});
  for(let i=0;i<7;i++)K.sph(x-6+i*2,g(x,z-48)+1.3,z-48+R()*2,3,2,3,0xdcefe9,{glow:1.12});
  {const ox=x+75,oz=z-30,y=0;block(ox,y,oz,22,1.6,22,HC.shade);block(ox,y+1.6,oz,16,7,16,HC.ivory);dome(ox,y+8.6,oz,7.5,HC.brass,false);
   K.box(ox+3,y+16.2,oz,.9,2.6,7,HC.jadeDeep,o);K.cyl(ox,y+11,oz-2,.9,1.1,8,HC.brass,{rx:-.7,seg:10,flat:true});
   for(let i=0;i<5;i++)box(ox-11.65-i*1.3,(1.6-i*.32)/2,oz,1.3,1.6-i*.32,7,HC.stone);
   for(let t=-8;t<=8;t+=4)lamp(ox+t,1.6,oz+10.6,3);}
  villa(x-80,0,z-40,18,13,9,0,HC.jadeDeep);villa(x+78,0,z+42,16,12,8,1);
  H.setFar(true);for(let i=0;i<45;i++){const a=R()*Math.PI*2,r=120+R()*250,tx=x+Math.cos(a)*r,tz=z-Math.abs(Math.sin(a))*r*.8-20;if(Math.hypot(tx,tz)>EDGE-12||roadDistance(tx,tz)<16||Math.hypot(tx-x,tz-z)<105)continue;tree(tx,g(tx,tz),tz,'pine',.9+R()*.6);}H.setFar(false);
  statue(x-22,0,z+28);statue(x+22,0,z+28);
 }
 // Quiet Isle: the lagoon beach, palms, cabanas and loungers, villas over
 // the water on a boardwalk, and the terraced resort hotel above the road.
 {const {x,z}=at('quiet-isle'),L=LAGOON;
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2,px=L.x+Math.cos(a)*L.rx*1.24,pz=L.z+Math.sin(a)*L.rz*1.24;if(Math.hypot(px-x,pz-z)<40||roadDistance(px,pz)<10)continue;tree(px,g(px,pz),pz,'palm',.95+.25*Math.sin(i*3.1),a+Math.PI);}
  for(let i=0;i<7;i++){const a=.15+i*.24,cx=L.x+Math.cos(a)*L.rx*1.08,cz=L.z+Math.sin(a)*L.rz*1.08,y=g(cx,cz);
    K.cyl(cx,y+1.3,cz,.06,.06,2.6,HC.brass,{seg:4,flat:true});K.cyl(cx,y+2.7,cz,.15,1.7,.55,i%2?HC.awningJade:HC.awning,{seg:10,flat:true});
    for(const k of [-1,1])box(cx+k*1.1,y+.25,cz+1.6,.8,.3,2,HC.ivory);}
  const wy=L.water+1.05;box(-412,wy-.15,L.z,68,.3,3,HC.shade);solid(-446,-378,-4,wy,L.z-1.5,L.z+1.5);
  for(const k of [-1,1])for(const dx of [-30,-12]){const vx=-412+dx,vz=L.z+k*9;for(const a of [-1,1])for(const b of [-1,1])K.cyl(vx+a*3,(L.water-3+L.water+1)/2,vz+b*3,.18,.18,4,HC.bark,{seg:5,flat:true});
    box(vx,wy+.05,vz,8,.4,8,HC.shade);villa(vx,wy+.25,vz,7,6,3.4);box(vx,wy-.15,vz-k*5,2,.3,2.2,HC.shade);}
  {const hx=x+70,hz=z+82,h0=Math.min(g(hx-25,hz-14),g(hx+25,hz+14),g(hx,hz));
   for(let t=0;t<3;t++){block(hx,h0+t*6.5,hz+t*4,48-t*9,6.5,26-t*7,HC.ivory);balustrade(hx,h0+t*6.5+6.5,hz-13+t*7.5,48-t*9);
     for(let k=-3;k<=3;k++)K.box(hx+k*(5.5-t),h0+t*6.5+3.4,hz-13.05+t*7.5-3.5*t+3.5*t,2.6,2.6,.08,HC.lamp,{glow:1.15});}
   K.taper(hx,h0+19.5+1.4,hz+8,32,2.6,13,.6,.6,HC.roof,o);tree(hx-30,g(hx-30,hz),hz,'bloom',1.2);tree(hx+30,g(hx+30,hz),hz,'bloom',1.2);}
  for(const [tx,tz] of [[x+38,z+14],[x+26,z+28],[x-42,z-40]])tree(tx,0,tz,'palm',1.1,R()*6);
  fountain(x+8,0,z-15,2.4);
 }
 // Countryside: mixed planting kept off roads, districts and the hollows.
 H.setFar(true);
 for(let i=0;i<85;i++){
  const a=R()*Math.PI*2,r=60+Math.sqrt(R())*(EDGE-80),tx=Math.cos(a)*r,tz=Math.sin(a)*r;
  if(DISTRICTS.some(d=>Math.hypot(tx-d.x,tz-d.z)<(d.id==='glassmere'?150:118))||roadDistance(tx,tz)<20||carve(tx,tz)>0)continue;
  const north=tz<-.15*r,coast=r>600&&!north,kind=coast?(R()<.6?'palm':'broad'):north?(R()<.55?'pine':'cypress'):(R()<.18?'bloom':R()<.3?'cypress':'broad');
  tree(tx,g(tx,tz)-.2,tz,kind,.8+R()*.7,R()*6);
 }
 // Stone waymarks with lanterns along the public roads.
 for(const line of ROADS)for(let j=1;j<line.length;j++){const [ax,az]=line[j-1],[bx,bz]=line[j],len=Math.hypot(bx-ax,bz-az);
  for(let t=24;t<len-10;t+=70){const k=t/len,px=ax+(bx-ax)*k,pz=az+(bz-az)*k,nx=-(bz-az)/len,nz=(bx-ax)/len,qx=px+nx*9,qz=pz+nz*9;if(DISTRICTS.some(d=>Math.hypot(qx-d.x,qz-d.z)<45))continue;lamp(qx,g(qx,qz),qz,3.4);}}
}
