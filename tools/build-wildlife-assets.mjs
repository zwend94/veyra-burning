// Original organic lofts. No imported mesh, texture or franchise anatomy.
// Each model uses the existing rigid animated GLB profile, smooth indexed
// normals, vertex colour mottling and articulated local parts (not boxes).
import * as T from '../js/vendor/three/build/three.module.min.js';
import {make} from './asset-profile.mjs';
import {writeFileSync} from 'node:fs';
import {SPECIES} from '../js/planetary-wildlife-data.js';
const vec=a=>new T.Vector3(...a), TAU=Math.PI*2;
const col=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),Math.max(0,Math.min(1,t))).getHex();
function skin(base,belly,accent,frequency=5){return (x,y,z)=>{
 const bands=.5+.5*Math.sin(z*frequency+Math.sin(x*6+y*3)*1.3),grain=.5+.5*Math.sin(x*33+Math.sin(z*26-y*16));
 return col(col(base,belly,.18+.25*(.5+.5*Math.cos(y*4+z*1.4))),accent,bands*.28+grain*.10);
};}
// Curvilinear, elliptical cross sections in a moving frame, closed by tiny
// end rings; normals are calculated once and the profile writer welds vertices.
function loft(m,node,raw,paint,segments=12){
 const centers=raw.map(a=>vec(a.slice(0,3))),p=[],idx=[];
 for(let i=0;i<raw.length;i++){
  const d=centers[Math.min(i+1,raw.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
  const ref=Math.abs(d.y)>.88?vec([0,0,1]):vec([0,1,0]),u=new T.Vector3().crossVectors(ref,d).normalize(),v=new T.Vector3().crossVectors(d,u).normalize();
  for(let j=0;j<segments;j++){const a=TAU*j/segments;
   const scallop=1+(raw[i][5]||0)*Math.cos(a*5),q=centers[i].clone().addScaledVector(u,Math.cos(a)*raw[i][3]*scallop).addScaledVector(v,Math.sin(a)*raw[i][4]*scallop);
   p.push(...q.toArray());}
 }
 for(let i=0;i<raw.length-1;i++)for(let j=0;j<segments;j++){
  const a=i*segments+j,b=i*segments+(j+1)%segments,c=a+segments,d=b+segments;idx.push(a,b,c,b,d,c);
 }
 for(let j=1;j<segments-1;j++){idx.push(0,j+1,j);const e=(raw.length-1)*segments;idx.push(e,e+j,e+j+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();m.add(node,g,0,0,0,1,1,1,paint);g.dispose();
}
function eye(m,node,x,y,z,scale,iris){
 const g=new T.SphereGeometry(1,10,6);m.add(node,g,x,y,z,scale,scale*.8,scale*.8,0x101b1b);m.add(node,g,x*1.025,y+.009,z+scale*.34,scale*.48,scale*.51,scale*.45,iris);g.dispose();
}
function leaf(m,node,a,b,c,paint,thick=.04){
 // Folded closed lobe with a raised vein, not a planar triangle.
 const A=vec(a),B=vec(b),C=vec(c),mid=A.clone().lerp(B,.45),ridge=mid.clone().lerp(C,.25);ridge.y+=thick;
 const pts=[A,B,C,ridge].map(v=>v.toArray()),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,3,1,2,3,2,0,3,0,2,1]);g.computeVertexNormals();m.add(node,g,0,0,0,1,1,1,paint);g.dispose();
}
const clip=(m,name,tracks,duration=1)=>m.clips.push({name,times:[0,duration/4,duration/2,duration*3/4,duration],tracks});
const swing=(n,k,axis=0,shift=0)=>[n,'rotation',[0,1,2,3,4].map(i=>[0,0,0].map((v,j)=>j===axis?Math.sin(i*Math.PI/2+shift)*k:0))];
function leg(m,parent,x,y,z,shape,paint,phase){
 const n=m.group('limb_'+phase,[x,y,z],parent);loft(m,n,shape,paint,10);return n;
}
function grazer(id){
 const m=make(id,{shortColour:true}),root=m.group(id),body=m.group('trunk',[0,0,0],root),legs=[],tail=m.group('tail',[0,0,-1],body);
 let P,ring,head,foot,hip,hind,front,footColor=0x423629,crest=0xa4aa82;
 if(id==='saltback'){
  P=skin(0xb08c55,0x594937,0xd0b58a,3);ring=[ [0,1.02,-1.30,.05,.06],[0,1.08,-1.15,.44,.43],[0,1.22,-.68,.8,.65,.07],[0,1.31,0,.86,.72,.06],[0,1.28,.65,.75,.69],[0,1.18,1.02,.41,.44],[0,1.12,1.23,.23,.22] ];
  head=[[0,1.14,.98,.22,.23],[0,1.22,1.22,.36,.38],[0,1.33,1.45,.38,.34],[0,1.17,1.69,.29,.18],[0,1.1,1.82,.10,.07]];
  hip=.57;front=.8;hind=-.8;foot=[[0,0,0,.22,.28],[.02,-.28,.08,.24,.23],[.04,-.62,-.06,.16,.18],[.02,-.91,.11,.27,.24],[.02,-1.0,.16,.12,.10]];
  for(let i=0;i<7;i++){const z=-.95+i*.27;loft(m,body,[[0,1.8,z-.12,.57,.10],[0,1.88,z,.72,.12],[0,1.84,z+.12,.56,.09]],skin(0x77603c,0x40372a,0xccb27a,7),14);}
  for(const x of [-1,1]){leaf(m,body,[x*.2,1.44,1.3],[x*.88,1.12,1.2],[x*.44,1.7,1.68],0x84764a,.12);eye(m,body,x*.32,1.39,1.55,.075,0xe1ba5c);}
  for(const x of [-hip,hip])for(const z of [hind,0,front])legs.push(leg(m,body,x,1.0,z,foot,skin(0x8c7753,footColor,0xc9ac6b,7),legs.length));
  loft(m,tail,[[0,1.0,-.16,.15,.16],[0,.81,-.47,.10,.09],[0,.75,-.81,.025,.03]],P,10);
 }else if(id==='sedgecrest'){
  P=skin(0x7e9670,0xcec19d,0x334d38,8);ring=[[0,1.08,-.84,.035,.08],[0,1.19,-.63,.35,.44],[0,1.28,-.15,.39,.49],[0,1.28,.5,.29,.39],[0,1.21,.79,.13,.16]];
  head=[[0,1.35,.48,.13,.16],[0,1.64,.61,.16,.17],[0,1.88,.73,.20,.26],[0,1.92,.96,.21,.22],[0,1.83,1.18,.06,.08]];
  loft(m,body,[[0,1.79,1.01,.17,.10],[0,1.74,1.23,.14,.07],[0,1.68,1.33,.04,.03]],0xb78b42,12);
  for(const x of [-1,1]){leaf(m,body,[x*.07,1.48,.64],[x*.43,1.99,.65],[x*.13,1.86,1.03],0xc4a752,.08);eye(m,body,x*.18,1.98,.93,.062,0xffd678);}
  foot=[[0,0,0,.19,.23],[0,-.28,-.13,.16,.16],[0,-.58,.11,.08,.11],[0,-.97,-.08,.065,.09],[0,-1.12,.12,.13,.14],[0,-1.19,.25,.06,.05]];
  for(const x of [-.27,.27])legs.push(leg(m,body,x,1.19,-.21,foot,P,legs.length));
  for(const x of [-.18,.18]){loft(m,body,[[x,1.26,.47,.08,.1],[x*1.3,1.01,.56,.045,.05],[x*1.4,.91,.7,.035,.025]],0xa39262,8);}
  loft(m,tail,[[0,1.17,.23,.17,.15],[0,1.01,-.21,.10,.10],[0,.91,-.73,.065,.032],[0,.75,-1.1,.015,.01]],P,10);
 }else if(id==='veilgrazer'){
  P=skin(0x917f68,0xe3d4ac,0x5a6252,6);ring=[[0,1.62,-1.1,.03,.05],[0,1.66,-.83,.43,.39],[0,1.72,-.25,.54,.52],[0,1.72,.51,.44,.46],[0,1.75,.84,.19,.28]];
  head=[[0,1.78,.59,.23,.25],[0,2.03,.81,.20,.22],[0,2.34,.82,.19,.26],[0,2.48,1.02,.24,.25],[0,2.43,1.29,.17,.14],[0,2.34,1.41,.05,.06]];
  for(const x of [-1,1]){leaf(m,body,[x*.06,2.38,.8],[x*.45,2.88,.63],[x*.17,2.75,1.08],0xc4b86a,.06);leaf(m,body,[0,1.68,.77],[x*.31,2.23,.91],[0,2.25,1.12],0xc7bb9a,.035);eye(m,body,x*.21,2.52,1.11,.064,0xa6d5bd);}
  foot=[[0,0,0,.17,.16],[0,-.41,.06,.13,.12],[0,-.79,-.09,.08,.1],[0,-1.31,.015,.06,.08],[0,-1.51,.1,.11,.13],[0,-1.61,.16,.07,.05]];
  for(const x of [-.34,.34])for(const z of [-.68,.64])legs.push(leg(m,body,x,1.62,z,foot,P,legs.length));
  loft(m,tail,[[0,1.6,.08,.1,.11],[0,1.37,-.26,.065,.063],[0,1.07,-.51,.025,.035]],P,10);
 }else if(id==='cinderfunnel'){
  P=skin(0x473b35,0xa8673e,0x211e24,8);ring=[[0,.64,-.97,.04,.05],[0,.75,-.71,.43,.35],[0,.81,-.21,.61,.58,.08],[0,.79,.39,.61,.59,.09],[0,.71,.78,.31,.25],[0,.63,.92,.12,.1]];
  head=[[0,.64,.58,.28,.2],[0,.65,.86,.34,.25],[0,.57,1.13,.27,.13],[0,.49,1.3,.12,.07]];
  for(let i=0;i<5;i++){const z=-.62+i*.25;loft(m,body,[[0,1.23,z-.10,.38,.08],[0,1.32,z,.52,.12],[0,1.25,z+.10,.38,.06]],skin(0x6a5146,0x462d28,0xb27743,10),12);}
  loft(m,body,[[0,1.12,-.15,.24,.20],[0,1.36,-.24,.22,.20],[0,1.54,-.29,.18,.17],[0,1.61,-.21,.26,.22]],P,14);
  for(const x of [-1,1]){eye(m,body,x*.27,.72,.95,.06,0xffd292);for(let i=0;i<5;i++)leaf(m,body,[x*(.07+i*.035),.48,1.08],[x*(.08+i*.035),.38,1.22],[x*(.12+i*.035),.54,1.22],0xc2a180,.02);}
  foot=[[0,0,0,.13,.15],[0,-.21,.04,.15,.14],[.05,-.40,.09,.1,.10],[.07,-.58,.04,.10,.13],[.07,-.63,.14,.05,.04]];
  for(const x of [-.42,.42])for(const z of [-.50,0,.49])legs.push(leg(m,body,x,.64,z,foot,P,legs.length));
  loft(m,tail,[[0,.62,.15,.16,.13],[0,.49,-.1,.09,.07],[0,.44,-.34,.025,.025]],P,8);
 }else if(id==='slatehopper'){
  P=skin(0x374b52,0x7d8583,0x8b6749,10);ring=[[0,.49,-.8,.025,.025],[0,.51,-.6,.32,.29],[0,.55,-.1,.43,.34,.05],[0,.52,.32,.36,.31],[0,.50,.53,.16,.15]];
  head=[[0,.5,.38,.17,.16],[0,.57,.58,.26,.24],[0,.55,.8,.23,.22],[0,.51,.91,.10,.09]];
  for(const x of [-1,1]){leaf(m,body,[0,.84,-.48],[x*.51,.65,.22],[x*.28,.92,.39],0x657c79,.04);eye(m,body,x*.24,.65,.69,.085,0xffc75f);loft(m,body,[[x*.12,.68,.72,.038,.025],[x*.23,.90,.93,.025,.024],[x*.36,.99,1.17,.012,.012]],0xa88d69,8);}
  const short=[[0,0,0,.085,.085],[0,-.12,.12,.09,.075],[0,-.34,.06,.055,.065],[0,-.52,.15,.04,.04]],jump=[[0,0,0,.17,.14],[0,.03,-.21,.15,.13],[0,-.18,-.39,.095,.11],[0,-.37,.03,.05,.05],[0,-.51,.17,.065,.05]];
  for(const x of [-.3,.3]){for(const z of [0,.34])legs.push(leg(m,body,x,.5,z,short,P,legs.length));legs.push(leg(m,body,x,.5,-.43,jump,P,legs.length));}
  loft(m,tail,[[0,.5,.24,.08,.09],[0,.46,.04,.055,.05],[0,.44,-.14,.012,.013]],P,8);
 }else{
  P=skin(0x69514c,0xd2ad80,0x3a4f43,9);ring=[[0,1.19,-.94,.025,.03],[0,1.22,-.75,.40,.38],[0,1.31,-.18,.49,.49],[0,1.36,.45,.49,.46],[0,1.37,.75,.26,.29]];
  head=[[0,1.35,.57,.22,.24],[0,1.63,.76,.24,.26],[0,1.82,.92,.36,.33],[0,1.76,1.12,.35,.23],[0,1.65,1.36,.16,.10]];
  for(const x of [-1,1]){leaf(m,body,[x*.16,1.76,.83],[x*.64,1.99,.74],[x*.42,1.66,1.23],0xb3966d,.11);eye(m,body,x*.32,1.82,1.11,.07,0xe6bb64);for(let j=0;j<5;j++)leaf(m,body,[x*.17,1.54,.58+j*.14],[x*.38,1.19,.67+j*.14],[x*.29,1.46,.82+j*.14],0x885d46,.025);}
  foot=[[0,0,0,.15,.18],[0,-.32,-.05,.15,.15],[.03,-.66,.12,.10,.11],[.06,-1.08,.09,.075,.10],[.07,-1.17,.21,.13,.16],[.07,-1.23,.26,.07,.06]];
  for(const x of [-.36,.36])for(const z of [-.56,.55])legs.push(leg(m,body,x,1.22,z,foot,P,legs.length));
  loft(m,tail,[[0,1.2,.18,.13,.14],[0,.99,-.18,.09,.08],[0,.78,-.5,.045,.06],[0,.79,-.67,.02,.02]],P,10);
 }
 loft(m,body,ring,P,16);loft(m,body,head,P,14);
 const mobility=id==='slatehopper'?.65:id==='sedgecrest'?.65:.32;
 const trot=legs.map((n,i)=>swing(n,mobility,0,((i%2)^(Math.floor(i/2)%2))?Math.PI:0));
 clip(m,id==='slatehopper'?'Hop':'Walk',[...trot,swing(tail,.16,1)],id==='saltback'?1.9:id==='veilgrazer'?1.8:1.0);
 clip(m,'Idle',[swing(body,.018,0),swing(tail,.1,1)],3);
 clip(m,'Alert',[swing(body,.055,0),swing(tail,.22,1)],1.5);
 return m.encode();
}
function flyer(id){
 const m=make(id,{shortColour:true}),root=m.group(id),body=m.group('trunk',[0,0,0],root),wings=[],tail=m.group('ribbon-tail',[0,0,-.9],body);
 const swim=id==='glasswake',P=swim?skin(0x38636a,0xa9d4be,0x1b3649,5):skin(0x514038,0xc59972,0x9c5b39,6);
 const spine=swim?[[0,0,-1.85,.04,.035],[0,.10,-1.41,.40,.17],[0,.23,-.73,.85,.29],[0,.25,.15,1.02,.38],[0,.16,.91,.81,.32],[0,.11,1.38,.64,.15],[0,.09,1.55,.45,.05]]:
 [[0,0,-1.0,.03,.04],[0,.05,-.72,.19,.16],[0,.05,-.18,.32,.23],[0,.07,.48,.31,.25],[0,.07,.86,.19,.14],[0,.06,1.08,.04,.04]];
 loft(m,body,spine,P,18);
 if(swim){
  for(let i=0;i<3;i++)for(const x of [-1,1])eye(m,body,x*(.50+i*.12),.29,1.19-i*.14,.064,0x9de9dd);
  loft(m,body,[[0,.38,-.91,.12,.10],[0,.63,-.83,.10,.12],[0,.51,-.40,.07,.065]],0x779a91,10);
 }else{
  for(const x of [-1,1])eye(m,body,x*.21,.16,.81,.058,0xe6b057);
  loft(m,body,[[0,.02,.84,.12,.075],[0,-.04,1.17,.085,.05],[0,-.12,1.32,.02,.015]],0xc7b07f,12);
 }
 for(const s of [-1,1]){
  const n=m.group(s<0?'port-fin':'starboard-fin',[s*(swim?.75:.24),swim?.12:.02,.05],body);wings.push(n);
  const span=swim?2.31:1.40;
  loft(m,n,[[0,0,0,.50,.085],[s*span*.27,.03,-.04,.71,.12],[s*span*.55,-.06,-.13,.58,.09],[s*span*.79,-.12,-.29,.33,.05],[s*span,-.06,-.55,.04,.015]],P,14);
  for(let i=0;i<(swim?5:3);i++){let t=i/(swim?5:3);leaf(m,n,[s*span*(.29+t*.55),.015,-.19-t*.31],[s*span*(.47+t*.49),-.025,-.65-t*.42],[s*span*(.33+t*.52),.035,-.86-t*.20],swim?0x6a9b98:0xb47e50,.045);}
 }
 loft(m,tail,[[0,0,.22,.15,.11],[0,-.02,-.25,.095,.065],[0,-.07,-.86,.08,.04],[0,-.02,-1.32,.01,.01]],P,12);
 for(const s of [-1,1])leaf(m,tail,[0,.03,-.5],[s*(swim?.82:.49),.14,-1.0],[s*.15,-.08,-1.42],swim?0x659caa:0xc09551,.045);
 clip(m,swim?'Swim':'Fly',[swing(wings[0],swim?.29:.62,2),swing(wings[1],swim?-.29:-.62,2),swing(tail,.18,1)],swim?3.0:1.4);
 clip(m,'Idle',[swing(wings[0],.12,2),swing(wings[1],-.12,2),swing(tail,.05,1)],3);
 return m.encode();
}
for(const s of SPECIES){const b=['fly','swim'].includes(s.locomotion)?flyer(s.id):grazer(s.id);writeFileSync('assets/environments/fauna-'+s.id+'.glb',b);console.log(s.id,b.length);}
