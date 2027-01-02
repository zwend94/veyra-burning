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
 // High-contrast organic banding and freckles, baked in linear vertex colour.
 return col(col(base,belly,.06+.32*(.5+.5*Math.cos(y*4+z*1.4))),accent,bands*.46+grain*.16);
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
 const g=new T.SphereGeometry(1,9,6);m.add(node,g,x,y,z,scale,scale*.8,scale*.8,0x101b1b);m.add(node,g,x*1.025,y+.009,z+scale*.34,scale*.48,scale*.51,scale*.45,iris);g.dispose();
}
function leaf(m,node,a,b,c,paint,thick=.04){
 // Sculpt a curved membrane/ear/crest with a rounded middle and raised
 // continuous vein. Cross-sections follow the actual membrane plane rather
 // than a hard triangle, with correct outward face normals.
 const A=vec(a),B=vec(b),C=vec(c),axis=C.clone().sub(A).normalize(),edge=B.clone().sub(A),normal=new T.Vector3().crossVectors(axis,edge).normalize();
 if(normal.lengthSq()<.001)return;
 const across=new T.Vector3().crossVectors(normal,axis).normalize(),width=Math.abs(edge.dot(across)),mid=A.clone().lerp(C,.47).addScaledVector(across,width*.35);
 const rings=[[A,.006,.004],[mid,Math.max(.01,width*.66),thick],[C,.006,.004]],n=4,verts=[],ix=[];
 for(const [o,w,h] of rings)for(let j=0;j<n;j++){const t=j*TAU/n;verts.push(...o.clone().addScaledVector(across,w*Math.cos(t)).addScaledVector(normal,h*Math.sin(t)).toArray());}
 for(let i=0;i<2;i++)for(let j=0;j<n;j++){const q=i*n+j,r=i*n+(j+1)%n;ix.push(q,r,q+n,r,r+n,q+n);}
 for(let j=1;j<n-1;j++)ix.push(0,j+1,j,2*n,2*n+j,2*n+j+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals();m.add(node,g,0,0,0,1,1,1,paint);g.dispose();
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
  P=skin(0x956937,0xd0ab6b,0x534835,4.7);ring=[ [0,1.02,-1.30,.05,.06],[0,1.08,-1.15,.44,.43],[0,1.22,-.68,.8,.65,.07],[0,1.31,0,.86,.72,.06],[0,1.28,.65,.75,.69],[0,1.18,1.02,.41,.44],[0,1.12,1.23,.23,.22] ];
  head=[[0,1.14,.98,.22,.23],[0,1.22,1.22,.36,.38],[0,1.33,1.45,.38,.34],[0,1.17,1.69,.29,.18],[0,1.1,1.82,.10,.07]];
  hip=.57;front=.8;hind=-.8;foot=[[0,0,0,.22,.28],[.02,-.28,.08,.24,.23],[.04,-.62,-.06,.16,.18],[.02,-.91,.11,.27,.24],[.02,-1.0,.16,.12,.10]];
  for(let i=0;i<7;i++){const z=-.95+i*.27;loft(m,body,[[0,1.8,z-.12,.57,.10],[0,1.88,z,.72,.12],[0,1.84,z+.12,.56,.09]],skin(0x594531,0xc8a16c,0x362d24,9),12);}
  for(const x of [-1,1]){leaf(m,body,[x*.2,1.44,1.3],[x*.88,1.12,1.2],[x*.44,1.7,1.68],0x84764a,.12);eye(m,body,x*.32,1.39,1.55,.075,0xe1ba5c);}
  for(const x of [-hip,hip])for(const z of [hind,0,front])legs.push(leg(m,body,x,1.0,z,foot,skin(0x8c7753,footColor,0xc9ac6b,7),legs.length));
  loft(m,tail,[[0,1.0,-.16,.15,.16],[0,.81,-.47,.10,.09],[0,.75,-.81,.025,.03]],P,10);
 }else if(id==='sedgecrest'){
  P=skin(0x637b42,0xd0c59a,0x35420f,9);ring=[[0,1.08,-.84,.035,.08],[0,1.19,-.63,.35,.44],[0,1.28,-.15,.39,.49],[0,1.28,.5,.29,.39],[0,1.21,.79,.13,.16]];
  head=[[0,1.35,.48,.13,.16],[0,1.64,.61,.16,.17],[0,1.88,.73,.20,.26],[0,1.92,.96,.21,.22],[0,1.83,1.18,.06,.08]];
  loft(m,body,[[0,1.79,1.01,.17,.10],[0,1.74,1.23,.14,.07],[0,1.68,1.33,.04,.03]],0xb78b42,12);
  for(const x of [-1,1]){leaf(m,body,[x*.07,1.48,.64],[x*.43,1.99,.65],[x*.13,1.86,1.03],0xc4a752,.08);eye(m,body,x*.18,1.98,.93,.062,0xffd678);}
  foot=[[0,0,0,.19,.23],[0,-.28,-.13,.16,.16],[0,-.58,.11,.08,.11],[0,-.97,-.08,.065,.09],[0,-1.12,.12,.13,.14],[0,-1.19,.25,.06,.05]];
  for(const x of [-.27,.27])legs.push(leg(m,body,x,1.19,-.21,foot,P,legs.length));
  for(const x of [-.18,.18]){loft(m,body,[[x,1.26,.47,.08,.1],[x*1.3,1.01,.56,.045,.05],[x*1.4,.91,.7,.035,.025]],0xa39262,8);}
  loft(m,tail,[[0,1.17,.23,.17,.15],[0,1.01,-.21,.10,.10],[0,.91,-.73,.065,.032],[0,.75,-1.1,.015,.01]],P,10);
 }else if(id==='veilgrazer'){
  P=skin(0x8b715d,0xe5d4a7,0x5b6f5c,7.5);ring=[[0,1.62,-1.1,.03,.05],[0,1.66,-.83,.43,.39],[0,1.72,-.25,.54,.52],[0,1.72,.51,.44,.46],[0,1.75,.84,.19,.28]];
  head=[[0,1.78,.59,.23,.25],[0,2.03,.81,.20,.22],[0,2.34,.82,.19,.26],[0,2.48,1.02,.24,.25],[0,2.43,1.29,.17,.14],[0,2.34,1.41,.05,.06]];
  for(const x of [-1,1]){leaf(m,body,[x*.06,2.38,.8],[x*.52,2.77,.63],[x*.21,2.73,1.03],0xc4b86a,.06);leaf(m,body,[0,1.68,.77],[x*.31,2.23,.91],[0,2.25,1.12],0xc7bb9a,.035);eye(m,body,x*.21,2.52,1.11,.064,0xa6d5bd);}
  foot=[[0,0,0,.23,.24],[0,-.29,.03,.20,.20],[0,-.48,.05,.16,.17],[0,-.77,-.10,.12,.13],[0,-1.27,.02,.105,.12],[0,-1.50,.10,.145,.16],[0,-1.61,.16,.095,.087]];
  for(const x of [-.34,.34])for(const z of [-.68,.64])legs.push(leg(m,body,x,1.62,z,foot,P,legs.length));
  loft(m,tail,[[0,1.6,.08,.1,.11],[0,1.37,-.26,.065,.063],[0,1.07,-.51,.025,.035]],P,10);
 }else if(id==='cinderfunnel'){
  P=skin(0x5b4033,0xb36b3c,0x241e20,9.5);ring=[[0,.64,-.97,.04,.05],[0,.75,-.71,.43,.35],[0,.81,-.21,.61,.58,.08],[0,.79,.39,.61,.59,.09],[0,.71,.78,.31,.25],[0,.63,.92,.12,.1]];
  head=[[0,.64,.58,.28,.2],[0,.65,.86,.34,.25],[0,.57,1.13,.27,.13],[0,.49,1.3,.12,.07]];
  for(let i=0;i<5;i++){const z=-.62+i*.25;loft(m,body,[[0,1.23,z-.10,.38,.08],[0,1.32,z,.52,.12],[0,1.25,z+.10,.38,.06]],skin(0x483d36,0xa5764e,0x231d1b,11),10);}
  loft(m,body,[[0,1.12,-.15,.24,.20],[0,1.36,-.24,.22,.20],[0,1.54,-.29,.18,.17],[0,1.61,-.21,.26,.22],[0,1.68,-.21,.10,.08]],skin(0x6a4f37,0xb38659,0x302921,4),14);
  for(const x of [-1,1]){eye(m,body,x*.27,.72,.95,.06,0xffd292);for(let i=0;i<5;i++)leaf(m,body,[x*(.07+i*.035),.48,1.08],[x*(.08+i*.035),.38,1.22],[x*(.12+i*.035),.54,1.22],0xc2a180,.02);}
  foot=[[0,0,0,.13,.15],[0,-.21,.04,.15,.14],[.05,-.40,.09,.1,.10],[.07,-.58,.04,.10,.13],[.07,-.63,.14,.05,.04]];
  for(const x of [-.42,.42])for(const z of [-.50,0,.49])legs.push(leg(m,body,x,.64,z,foot,P,legs.length));
  loft(m,tail,[[0,.62,.15,.16,.13],[0,.49,-.1,.09,.07],[0,.44,-.34,.025,.025]],P,8);
 }else if(id==='slatehopper'){
  P=skin(0x425f59,0xa9a68a,0x503d2c,11);ring=[[0,.49,-.8,.025,.025],[0,.51,-.62,.30,.30],[0,.57,-.41,.42,.37,.05],[0,.56,-.10,.39,.34,.05],[0,.52,.05,.24,.25],[0,.52,.32,.33,.31],[0,.50,.53,.16,.15]];
  head=[[0,.5,.38,.17,.16],[0,.57,.58,.26,.24],[0,.55,.8,.23,.22],[0,.51,.91,.10,.09]];
  for(const x of [-1,1]){leaf(m,body,[0,.84,-.48],[x*.51,.65,.22],[x*.28,.92,.39],0xd8aa5a,.075);eye(m,body,x*.24,.65,.69,.085,0xffc75f);loft(m,body,[[x*.12,.68,.72,.038,.025],[x*.23,.90,.93,.025,.024],[x*.36,.99,1.17,.012,.012]],0xa88d69,8);}
  const short=[[0,0,0,.085,.085],[0,-.12,.12,.09,.075],[0,-.34,.06,.055,.065],[0,-.52,.15,.04,.04]],jump=[[0,0,0,.17,.14],[0,.03,-.21,.15,.13],[0,-.18,-.39,.095,.11],[0,-.37,.03,.05,.05],[0,-.51,.17,.065,.05]];
  for(const x of [-.3,.3]){for(const z of [0,.34])legs.push(leg(m,body,x,.5,z,short,P,legs.length));legs.push(leg(m,body,x,.5,-.43,jump,P,legs.length));}
  loft(m,tail,[[0,.5,.24,.08,.09],[0,.46,.04,.055,.05],[0,.44,-.14,.012,.013]],P,8);
 }else{
  P=skin(0x775447,0xd9b66f,0x344f42,9);ring=[[0,1.19,-.94,.025,.03],[0,1.22,-.75,.40,.38],[0,1.31,-.18,.49,.49],[0,1.36,.45,.49,.46],[0,1.37,.75,.26,.29]];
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
 const swim=id==='glasswake',P=swim?skin(0x348582,0xcee3be,0x103a4d,8):skin(0x9b653b,0xf0d09e,0x654333,7);
 const spine=swim?[[0,0,-1.85,.04,.035],[0,.10,-1.41,.40,.17],[0,.23,-.73,.85,.29],[0,.25,.15,1.02,.38],[0,.16,.91,.81,.32],[0,.11,1.38,.64,.15],[0,.09,1.55,.45,.05]]:
 [[0,0,-1.0,.03,.04],[0,.05,-.72,.19,.16],[0,.05,-.18,.32,.23],[0,.07,.48,.31,.25],[0,.07,.86,.19,.14],[0,.06,1.08,.04,.04]];
 loft(m,body,spine,P,16);
 if(swim){
  for(let i=0;i<3;i++)for(const x of [-1,1])eye(m,body,x*(.50+i*.12),.29,1.19-i*.14,.064,0x9de9dd);
  loft(m,body,[[0,.38,-.91,.18,.10],[0,.65,-.83,.19,.15],[0,.99,-.95,.12,.10],[0,1.05,-1.16,.025,.03]],skin(0x76c0b3,0xb9e3b6,0x2b7777,7),12);
 }else{
  for(const x of [-1,1])eye(m,body,x*.21,.16,.81,.058,0xe6b057);
  loft(m,body,[[0,.02,.84,.12,.075],[0,-.04,1.17,.085,.05],[0,-.12,1.32,.02,.015]],0xc7b07f,12);
 }
 for(const s of [-1,1]){
  const n=m.group(s<0?'port-fin':'starboard-fin',[s*(swim?.75:.24),swim?.12:.02,.05],body);wings.push(n);
  const span=swim?2.31:1.68;
  loft(m,n,[[0,0,0,.50,.085],[s*span*.27,.03,-.04,.71,.12],[s*span*.55,-.06,-.13,.58,.09],[s*span*.79,-.12,-.29,.33,.07],[s*span*.90,-.03,-.38,.21,.055],[s*span,.06,-.55,.025,.015]],swim?skin(0x78b8a8,0xdcf1cc,0x307179,7):skin(0xc88d4c,0xf3d5a5,0x735135,8),12);
  for(let i=0;i<3;i++){let t=i/3;leaf(m,n,[s*span*(.29+t*.55),.015,-.19-t*.31],[s*span*(.47+t*.49),-.025,-.65-t*.42],[s*span*(.33+t*.52),.035,-.86-t*.20],swim?0x8edac8:0xd2ab73,.055);}
 }
 loft(m,tail,[[0,0,.22,.15,.11],[0,-.02,-.25,.095,.065],[0,-.07,-.86,.08,.04],[0,-.02,-1.32,.01,.01]],P,12);
 for(const s of [-1,1])leaf(m,tail,[0,.03,-.5],[s*(swim?.82:.49),.14,-1.0],[s*.15,-.08,-1.42],swim?0x84c3c5:0xd0a778,.055);
 clip(m,swim?'Swim':'Fly',[swing(wings[0],swim?.29:.62,2),swing(wings[1],swim?-.29:-.62,2),swing(tail,.18,1)],swim?3.0:1.4);
 clip(m,'Idle',[swing(wings[0],.12,2),swing(wings[1],-.12,2),swing(tail,.05,1)],3);
 return m.encode();
}
function newCreature(id){
 const m=make(id,{shortColour:true}),root=m.group(id),body=m.group('trunk',[0,0,0],root),joints=[],tail=m.group('tail',[0,0,-.7],body);
 const parts=[], addLeg=(name,loc,shape,P)=>{const n=m.group(name,loc,body);loft(m,n,shape,P,10);parts.push(n);return n;};
 if(id==='duneraker'){
  const P=skin(0xb87943,0xdec193,0x4b3d36,8),chest=skin(0x976a43,0xdeba78,0x493d39,11);
  loft(m,body,[[0,.88,-1.28,.04,.05],[0,.99,-.97,.45,.48],[0,1.23,-.68,.62,.55],[0,1.12,-.05,.57,.46],[0,.99,.55,.53,.43],[0,.84,.83,.31,.29],[0,.81,.95,.12,.12]],P,16);
  const h=m.group('sifting-head',[0,.86,.67],body);
  loft(m,h,[[0,0,0,.23,.22],[0,.03,.26,.29,.27],[0,-.12,.52,.36,.20],[0,-.22,.78,.43,.12],[0,-.27,.94,.17,.045]],chest,14);
  for(const x of [-1,1]){eye(m,h,x*.28,.1,.42,.075,0x86b6ac);leaf(m,h,[x*.12,.12,.27],[x*.51,.57,.30],[x*.19,.36,.59],0xc7c195,.075);for(let i=0;i<3;i++)leaf(m,h,[x*(.12+i*.05),-.12,.65],[x*(.35+i*.04),-.19,.82],[x*(.22+i*.05),-.20,.93],0x55473b,.023);}
  for(const x of [-1,1])for(const z of [-.7,.55])addLeg('sifting-limb-'+parts.length,[x*.40,.88,z],[[0,0,0,.17,.22],[x*.05,-.34,.05,.16,.18],[x*.07,-.61,.10,.14,.12],[x*.10,-.82,.20,.24,.15],[x*.12,-.85,.43,.19,.035]],P);
  loft(m,tail,[[0,.93,-.25,.18,.15],[0,.76,-.74,.13,.10],[0,.63,-1.11,.05,.04],[0,.65,-1.30,.014,.014]],P,10);
  for(let i=0;i<5;i++)loft(m,body,[[0,1.51,-.75+i*.24,.28,.07],[0,1.62,-.68+i*.24,.38,.11],[0,1.48,-.56+i*.24,.26,.06]],chest,10);
  clip(m,'Walk',[...parts.map((n,i)=>swing(n,.43,0,i%2?Math.PI:0)),swing(h,.10),swing(tail,.19,1)],1.5);
  clip(m,'Idle',[swing(h,.24,0),swing(tail,.08,1)],3.2);clip(m,'Alert',[swing(h,.14,1),swing(tail,.25,1)],1.5);
 }else if(id==='terracesieve'){
  const P=skin(0x774d92,0xd0c3a8,0x302c45,9),W=skin(0x4a8e91,0xd6d9ae,0x394779,13);
  loft(m,body,[[0,0,-.93,.04,.07],[0,.04,-.63,.18,.22],[0,.07,-.20,.33,.23],[0,.06,.32,.32,.25],[0,.05,.61,.20,.17],[0,.03,.76,.06,.06]],P,16);
  for(const x of [-1,1]){eye(m,body,x*.19,.15,.53,.075,0xe3cf78);
   for(let j=0;j<4;j++)loft(m,body,[[x*.07,.02,.61,.045,.045],[x*(.11+j*.035),-.03,.78+j*.04,.035,.029],[x*(.19+j*.04),-.10,.94+j*.05,.012,.012]],0xe1bd6b,8);
   for(const [k,z,span] of [[0,.26,1.43],[1,-.36,1.08]]){
    const n=m.group('membrane-'+parts.length,[x*.21,.06,z],body);parts.push(n);
    loft(m,n,[[0,0,0,.24,.04],[x*span*.28,.03,.03,.46,.085],[x*span*.63,-.04,.04,.36,.06],[x*span*.89,-.02,-.12,.22,.038],[x*span,.06,-.27,.015,.012]],W,12);
    leaf(m,n,[x*.25,.01,.07],[x*span*.65,.01,-.55],[x*span*.87,.02,-.18],0x937eb0,.04);
    for(const sign of [-1,1])loft(m,n,[[x*.13,.08,0,.026,.018],[x*span*.35,.105,sign*.14,.022,.014],[x*span*.63,.072,sign*.19,.016,.012],[x*span*.87,.04,-.06+sign*.15,.006,.006]],0x4e526e,6);
   }
  }
  loft(m,tail,[[0,0,.14,.14,.09],[0,-.03,-.3,.08,.05],[0,-.03,-.66,.013,.013]],P,10);
  clip(m,'Fly',[...parts.map((n,i)=>swing(n,i%2?.52:.72,2,i<2?0:Math.PI)),swing(tail,.13,1)],1.0);
  clip(m,'Idle',[...parts.map((n,i)=>swing(n,.08,2,i<2?0:Math.PI)),swing(tail,.04,1)],2.7);
 }else if(id==='reefcomb'){
  const P=skin(0x3a9993,0xb1dac0,0x264959,9),F=skin(0xda815e,0xf3c58b,0x934b65,8);
  loft(m,body,[[0,0,-1.72,.04,.05],[0,.02,-1.39,.40,.35],[0,.12,-.82,.75,.59],[0,.15,-.18,.91,.72],[0,.12,.50,.79,.62],[0,.04,1.06,.60,.44],[0,.02,1.29,.27,.20]],P,16);
  const crown=m.group('filter-crown',[0,.53,.76],body);
  for(const x of [-1,1]){eye(m,body,x*.50,.37,.74,.09,0xd8f4dd);
   for(let i=0;i<3;i++){const v=x*(.17+i*.19);loft(m,crown,[[v,0,0,.13,.1],[v*1.35,.31,.10,.17,.12],[v*1.63,.64,.23,.16,.1],[v*1.76,.91,.14,.08,.05],[v*1.72,1.04,.06,.016,.016]],F,9);loft(m,crown,[[v*1.35,.35,.10,.07,.05],[v*1.55,.48,.34,.075,.055],[v*1.72,.68,.43,.052,.036],[v*1.80,.80,.42,.012,.012]],F,7);}
   const n=m.group('flutter-fins-'+parts.length,[x*.68,.03,-.25],body);parts.push(n);
   for(let i=0;i<3;i++)loft(m,n,[[0,0,.57-i*.55,.18,.055],[x*.43,-.08,.59-i*.55,.29,.075],[x*.69,-.11,.42-i*.55,.18,.042],[x*.88,-.03,.25-i*.55,.02,.016]],P,10);
  }
  loft(m,tail,[[0,-.02,-.5,.20,.15],[0,.04,-1.06,.15,.14],[0,.13,-1.47,.05,.055]],P,10);
  for(const x of [-1,1])leaf(m,tail,[0,.06,-1.11],[x*.56,.24,-1.49],[x*.24,.05,-1.76],0x8ec7bf,.06);
  clip(m,'Swim',[swing(parts[0],.32,2),swing(parts[1],-.32,2),swing(crown,.15),swing(tail,.18,1)],2.6);clip(m,'Idle',[swing(crown,.07),swing(tail,.08,1)],3);
 }else{
  const P=skin(0x5f6479,0xbb9d81,0x354c52,10),S=skin(0x4f496b,0xb2a5a4,0x2f414d,12);
  loft(m,body,[[0,.48,-1.03,.04,.04],[0,.59,-.83,.53,.32],[0,.63,-.44,.83,.49],[0,.64,.08,.86,.50],[0,.60,.60,.69,.41],[0,.49,.82,.39,.25],[0,.44,1.01,.18,.13]],P,16);
  for(let i=0;i<6;i++){const z=-.76+i*.28;loft(m,body,[[0,.94,z-.13,.53,.08],[0,1.11,z,.72,.11],[0,.93,z+.13,.53,.07]],i%2?S:skin(0x69516f,0x9ba3a4,0x384550,14),12);}
  const h=m.group('sensory-shield',[0,.49,.73],body);loft(m,h,[[0,0,0,.30,.20],[0,.02,.29,.41,.21],[0,-.05,.53,.26,.13],[0,-.08,.63,.08,.06]],P,12);
  for(const x of [-.27,0,.27])eye(m,h,x,.12,.32,.075,0xffbc60);
  for(const x of [-1,1])for(const z of [-.53,.40]){
   const n=m.group('paired-side-limbs-'+parts.length,[x*.58,.51,z],body);parts.push(n);
   for(const dz of [-.17,.17])loft(m,n,[[0,0,dz,.14,.13],[x*.22,.07,dz,.17,.15],[x*.40,-.16,dz+.03,.12,.10],[x*.51,-.39,dz+.08,.09,.10],[x*.57,-.48,dz+.18,.055,.045]],P,9);
  }
  loft(m,tail,[[0,.48,-.13,.19,.12],[0,.37,-.47,.10,.08],[0,.32,-.60,.018,.018]],P,8);
  clip(m,'Walk',[...parts.map((n,i)=>swing(n,.28,0,(i%2)^(i>1)?Math.PI:0)),swing(h,.06)],1.7);
  clip(m,'Idle',[swing(h,.075,1),swing(tail,.10,1)],3.2);clip(m,'Alert',[swing(h,.20),swing(tail,.19,1)],1.5);
 }
 return m.encode();
}
const newIds=new Set(['duneraker','terracesieve','reefcomb','mineralcrawler']);
for(const s of SPECIES){const b=newIds.has(s.id)?newCreature(s.id):['fly','swim'].includes(s.locomotion)?flyer(s.id):grazer(s.id);writeFileSync('assets/environments/fauna-'+s.id+'.glb',b);console.log(s.id,b.length);}
