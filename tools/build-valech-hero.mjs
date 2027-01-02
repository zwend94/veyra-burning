// Commander Edrin Valech, close-up model for the Measured Horizon bridge.
// Body, face, hands and rig weights start from the MakeHuman base mesh and morph
// targets (CC0 1.0, makehumancommunity/makehuman commit a8bc2d54). Garments,
// crests, colours, proportions and pose are built here and follow the approved
// character bible, docs/lore/VALECH.md. Nothing else is imported.
//
//   git clone --depth 1 https://github.com/makehumancommunity/makehuman /tmp/makehuman
//   node tools/build-valech-hero.mjs /tmp/makehuman/makehuman/data
//
// Writes assets/characters/valech-hero.glb: a skinned glTF 2.0 file with vertex
// colour, one primitive per material, no textures. Metres, floor at y=0, faces +Z.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {VALECH_SKIN_FACTOR} from './hero/palette.mjs';
import * as T from '../js/vendor/three/build/three.module.min.js';
import {v3,emptyMesh,addVertex,append,smooth,inflate,compact,decimate,rayTree,bakeOcclusion,vertexNormals,split,weld,boundaryVertices} from './hero/geometry.mjs';

const DATA=process.argv[2];
if(!DATA)throw Error('pass the MakeHuman data directory (see the header of this file)');
const read=p=>readFileSync(join(DATA,p),'utf8');

// ---------- source mesh and morphs ----------
const verts=[],groups=new Map();
{let group='';for(const line of read('3dobjs/base.obj').split('\n')){
  const a=line.trim().split(/\s+/);
  if(a[0]==='v')verts.push(v3(+a[1],+a[2],+a[3]));
  else if(a[0]==='g')group=a[1];
  else if(a[0]==='f'){if(!groups.has(group))groups.set(group,[]);groups.get(group).push(a.slice(1).map(x=>parseInt(x,10)-1));}
}}
const morph=(file,weight)=>{for(const line of read('targets/'+file+'.target').split('\n')){
  if(!line||line[0]==='#')continue;const [i,x,y,z]=line.trim().split(/\s+/).map(Number);
  verts[i].x+=x*weight;verts[i].y+=y*weight;verts[i].z+=z*weight;
}};
// Late forties, lean rather than heavy, a face of its own.
const AGE_OLD=.36;
for(const e of ['caucasian','african','asian']){morph(`macrodetails/${e}-male-young`,(1-AGE_OLD)/3);morph(`macrodetails/${e}-male-old`,AGE_OLD/3);}
morph('macrodetails/universal-male-young-averagemuscle-averageweight',1-AGE_OLD);
morph('macrodetails/universal-male-old-averagemuscle-averageweight',AGE_OLD);
morph('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',.55);
for(const [file,w] of [
  ['chin/chin-bones-incr',.55],['chin/chin-height-incr',.25],['chin/chin-prognathism-incr',.15],
  ['cheek/l-cheek-bones-incr',.9],['cheek/r-cheek-bones-incr',.9],['cheek/l-cheek-volume-decr',.55],['cheek/r-cheek-volume-decr',.55],
  ['head/head-invertedtriangular',.22],['head/head-square',.18],['head/head-fat-decr',.3],
  ['eyebrows/eyebrows-trans-forward',.55],['eyebrows/eyebrows-trans-down',.3],
  ['nose/nose-hump-incr',.35],['nose/nose-width1-decr',.2],['nose/nose-scale-depth-incr',.12],
  ['mouth/mouth-scale-horiz-incr',.08],['mouth/mouth-angles-down',.18],
  ['head/head-scale-vert-decr',.28],['head/head-scale-horiz-incr',.1],
])morph(file,w);

// ---------- skeleton ----------
const rig=JSON.parse(read('rigs/default.mhskel'));
const jointAt=name=>{const list=rig.joints[name],p=v3();for(const i of list)p.add(verts[i]);return p.divideScalar(list.length);};
const headOf=bone=>jointAt(rig.bones[bone].head),tailOf=bone=>jointAt(rig.bones[bone].tail);
const SIDES=[['L',1],['R',-1]]; // his left is +X

const bones=[],boneIndex=new Map();
const bone=(name,parent,at)=>{boneIndex.set(name,bones.length);bones.push({name,parent:parent==null?-1:boneIndex.get(parent),at:at.clone()});};
bone('hips',null,headOf('spine05'));
bone('spine','hips',headOf('spine04'));
bone('chest','spine',headOf('spine02'));
bone('neck','chest',headOf('neck01'));
bone('head','neck',headOf('head'));
bone('jaw','head',headOf('jaw'));
for(const [s] of SIDES){
  bone('eye.'+s,'head',headOf('eye.'+s));
  bone('lid.'+s,'head',headOf('eye.'+s));
  bone('clavicle.'+s,'chest',headOf('clavicle.'+s));
  bone('upperarm.'+s,'clavicle.'+s,headOf('upperarm01.'+s));
  bone('forearm.'+s,'upperarm.'+s,headOf('lowerarm01.'+s));
  bone('hand.'+s,'forearm.'+s,headOf('wrist.'+s));
  for(let f=1;f<=5;f++)for(let n=1;n<=3;n++)bone(`finger${f}${n}.${s}`,n===1?'hand.'+s:`finger${f}${n-1}.${s}`,headOf(`finger${f}-${n}.${s}`));
  bone('thigh.'+s,'hips',headOf('upperleg01.'+s));
  bone('shin.'+s,'thigh.'+s,headOf('lowerleg01.'+s));
  bone('foot.'+s,'shin.'+s,headOf('foot.'+s));
}

// The source rig has 163 bones; fold them onto the ones above.
function mapBone(name){
  let m;const side=/\.(L|R)$/.exec(name)?.[1];
  if((m=/^finger(\d)-(\d)/.exec(name)))return [[`finger${m[1]}${m[2]}.${side}`,1]];
  if(/^(root|pelvis)/.test(name))return [['hips',1]];
  if(/^spine0[45]/.test(name))return [['spine',1]];
  if(/^(spine|breast)/.test(name))return [['chest',1]];
  if(/^neck/.test(name))return [['neck',1]];
  if(/^(jaw|tongue|special04|oris01)/.test(name))return [['jaw',1]];
  if(/^oris07/.test(name))return [['jaw',.55],['head',.45]];
  if(/^(eye|special05|special06)/.test(name))return [['eye.'+side,1]];
  if(/^orbicularis03/.test(name))return [['lid.'+side,1]];
  if(/^(clavicle|shoulder)/.test(name))return [['clavicle.'+side,1]];
  if(/^upperarm/.test(name))return [['upperarm.'+side,1]];
  if(/^lowerarm/.test(name))return [['forearm.'+side,1]];
  if(/^(wrist|metacarpal)/.test(name))return [['hand.'+side,1]];
  if(/^upperleg/.test(name))return [['thigh.'+side,1]];
  if(/^lowerleg/.test(name))return [['shin.'+side,1]];
  if(/^(foot|toe)/.test(name))return [['foot.'+side,1]];
  return [['head',1]];
}
const source=JSON.parse(read('rigs/default_weights.mhw')).weights;
const weights=verts.map(()=>new Map()),raw=verts.map(()=>new Map());
for(const [name,list] of Object.entries(source))for(const [i,w] of list){
  raw[i].set(name,(raw[i].get(name)||0)+w);
  for(const [to,part] of mapBone(name)){const k=boneIndex.get(to);weights[i].set(k,(weights[i].get(k)||0)+w*part);}
}

// ---------- metres, floor at zero ----------
const bodyIds=new Set(groups.get('body').flat());
let low=Infinity,high=-Infinity;for(const i of bodyIds){low=Math.min(low,verts[i].y);high=Math.max(high,verts[i].y);}
const SCALP=1.69,scale=SCALP/(high-low);
const toMetres=p=>p.set(p.x*scale,(p.y-low)*scale,p.z*scale);
const eyeInfo={};
for(const [s] of SIDES){
  const ids=[...new Set(groups.get(`helper-${s.toLowerCase()}-eye`).flat())],c=v3();for(const i of ids)c.add(verts[i]);c.divideScalar(ids.length);
  let r=0;for(const i of ids)r+=verts[i].distanceTo(c);
  eyeInfo[s]={centre:toMetres(c.clone()),radius:r/ids.length*scale};
}
verts.forEach(toMetres);bones.forEach(b=>toMetres(b.at));
for(const [s] of SIDES){bones[boneIndex.get('eye.'+s)].at.copy(eyeInfo[s].centre);bones[boneIndex.get('lid.'+s)].at.copy(eyeInfo[s].centre);}
const J=name=>bones[boneIndex.get(name)].at;
const tip=(f,s)=>toMetres(tailOf(`finger${f}-3.${s}`));

// ---------- colour ----------
const col=hex=>{const c=new T.Color(hex);return [c.r,c.g,c.b];};
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*Math.min(1,Math.max(0,t)));
const hash=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n);};
function noise(p,size){
  const x=p.x/size,y=p.y/size,z=p.z/size,i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-k);
  const L=(a,b,t)=>a+(b-a)*t,h=(a,b,c)=>hash(i+a,j+b,k+c);
  return L(L(L(h(0,0,0),h(1,0,0),u),L(h(0,1,0),h(1,1,0),u),v),L(L(h(0,0,1),h(1,0,1),u),L(h(0,1,1),h(1,1,1),u),v),w);
}
const grain=(c,p,size,amount)=>{const g=1+(noise(p,size)-.5)*2*amount;return c.map(x=>x*g);};
// Baked neutral tonal detail; final cobalt/slate skin uses the linear PBR
// factor at export, preserving this original shading and amber iris geometry.
const SKIN=col(0x9c97ab),SKIN_DEEP=col(0x6e6486),LIP=col(0x76566f),BONE_LOW=col(0x80706a),BONE=col(0xcdbb98);
const TUNIC=col(0x253244),TUNIC_HIGH=col(0x2f3f54),SLEEVE=col(0x44565f),TROUSER=col(0x1e242a),LEATHER=col(0x19120e),SOLE=col(0x0b0a09),
  BELT=col(0x1f1712),OCHRE=col(0x956b2f),OCHRE_DARK=col(0x6d4b21),COPPER=col(0xc07c48),DULL=col(0x8d938c),FLAP=col(0x1b272f);

const eyeY=eyeInfo.L.centre.y,faceZ=eyeInfo.L.centre.z;
const rawWeight=(i,pattern)=>{let n=0;for(const [k,w] of raw[i])if(pattern.test(k))n+=w;return n;};
function skinColour(i){
  const p=verts[i];
  let c=SKIN.slice();
  c=mix(c,SKIN_DEEP,(noise(p,.055)-.45)*1.1);
  c=grain(c,p,.006,.07);
  // Darker freckled crown: a non-human scalp with no hair.
  const crown=(p.y-(eyeY+.055))/.06;
  if(crown>0){c=mix(c,SKIN_DEEP,crown*.55);if(noise(p,.011)>.68)c=mix(c,SKIN_DEEP,.75*Math.min(1,crown));}
  const lip=rawWeight(i,/^oris/);
  if(lip>.35&&Math.abs(p.y-(eyeY-.072))<.024&&p.z>faceZ-.004&&Math.abs(p.x)<.034)c=mix(c,LIP,(lip-.3)*1.5);
  const lid=rawWeight(i,/^(orbicularis|oculi)/);
  if(lid>.3)c=mix(c,SKIN_DEEP,(lid-.3)*.8);
  // A darker ridge along the heavy brow.
  const brow=1-Math.abs(p.y-(eyeY+.026))/.012;
  if(brow>0&&Math.abs(p.x)>.008&&Math.abs(p.x)<.062&&p.z>faceZ)c=mix(c,SKIN_DEEP,brow*.55);
  return c;
}

// ---------- split the body into skin and garments ----------
const dominant=face=>{
  const sum=new Map();for(const i of face)for(const [k,w] of weights[i])sum.set(k,(sum.get(k)||0)+w);
  let best,most=-1;for(const [k,w] of sum)if(w>most){most=w;best=k;}
  return bones[best??0].name;
};
const waistY=J('spine').y+.015,BOOT_TOP=.40;
const along=(p,a,b)=>{const d=b.clone().sub(a);return p.clone().sub(a).dot(d)/d.lengthSq();};
const TURNED=.40; // how far down the right forearm the work sleeve is turned back
const parts={neck:[],hands:[],upper:[],trousers:[]};
for(const face of groups.get('body')){
  const name=dominant(face),c=v3();for(const i of face)c.add(verts[i]);c.divideScalar(face.length);
  const side=/\.(L|R)$/.exec(name)?.[1],base=name.replace(/\..*/,'').replace(/^finger\d\d/,'finger');
  let part;
  if(['head','jaw','eye','lid','neck'].includes(base))part='neck';
  else if(base==='hand'||base==='finger')part='hands';
  else if(base==='chest'||base==='spine'||base==='clavicle')part=c.y>J('neck').y-.09&&Math.abs(c.x)<.11?'neck':'upper';
  else if(base==='hips')part=c.y>waistY-.02?'upper':'trousers';
  else if(base==='upperarm')part='upper';
  else if(base==='forearm'){
    const t=along(c,J('forearm.'+side),J('hand.'+side));
    part=side==='R'?(t<TURNED+.08?'upper':'hands'):(t<.97?'upper':'hands');
  }else if(base==='thigh'||base==='shin')part=c.y>BOOT_TOP-.07?'trousers':null;
  else part=null;
  if(part)parts[part].push(face);
}
function fromFaces(faces,colourOf){
  const m=emptyMesh(),at=new Map();
  const use=i=>{let j=at.get(i);if(j===undefined){j=addVertex(m,verts[i].clone(),new Map(weights[i]),colourOf(i));at.set(i,j);}return j;};
  for(const f of faces){const q=f.map(use);for(let k=1;k<q.length-1;k++)m.f.push([q[0],q[k],q[k+1]]);}
  return m;
}
const recolour=(m,fn)=>{m.c=m.v.map((p,i)=>fn(p,i));return m;};

// The neckline: everything around the neck above it is skin, the rest is coat.
const neckAt=J('neck').clone(),neckAxis=J('head').clone().sub(neckAt).normalize();
const radial=p=>{const d=p.clone().sub(neckAt),h=d.dot(neckAxis);return d.addScaledVector(neckAxis,-h).length();};
const neckline=p=>neckAt.y+.014-.45*Math.max(0,p.z-neckAt.z);
// The chin reaches well forward of the neck, so only the sides are limited by radius.
const aboveNeckline=p=>p.y>neckAt.y+.04?1:Math.abs(p.x)<.05?p.y-neckline(p):Math.min(p.y-neckline(p),.085-radial(p));
const throatRegion=fromFaces(parts.neck,skinColour);
const skin=split(throatRegion,p=>aboveNeckline(p)+.016).above;
const hands=decimate(fromFaces(parts.hands,skinColour),Math.round(parts.hands.length*1.15));
const cloth=(mesh,colour,{keep,rounds,out})=>{
  let m=decimate(mesh,Math.round(mesh.f.length*keep));
  smooth(m,rounds,.6);inflate(m,out);smooth(m,2,.4);
  return recolour(m,p=>grain(colour,p,.004,.055));
};
const coatMesh=append(fromFaces(parts.upper,()=>TUNIC.slice()),split(throatRegion,aboveNeckline).below);
const tunic=cloth(weld(coatMesh),TUNIC,{keep:.5,rounds:12,out:(p,i,n)=>.010+.006*Math.max(0,n.y)+(p.y>J('chest').y?.002:0)});
// One patched slate work sleeve, on his right.
const sleeveT=p=>along(p,J('upperarm.R'),J('forearm.R'));
recolour(tunic,p=>{
  const onSleeve=p.x<J('upperarm.R').x+.005&&sleeveT(p)>.2;
  return grain(onSleeve?SLEEVE:mix(TUNIC,TUNIC_HIGH,(p.y-J('chest').y)/.2),p,.004,.055);
});
const sleeve=tunic;
const trousers=cloth(fromFaces(parts.trousers,()=>TROUSER.slice()),TROUSER,{keep:.46,rounds:8,out:.008});

// ---------- construction helpers ----------
const solidWeights=name=>new Map([[boneIndex.get(name),1]]);
const mixWeights=list=>new Map(list.filter(([,w])=>w>0).map(([n,w])=>[boneIndex.get(n),w]));
// Widest point of a surface in each direction around an axis, at one height along it.
function profile(meshes,origin,axis,s,band,bins,filter=()=>true){
  const u=Math.abs(axis.z)<.9?v3(0,0,1):v3(0,1,0);u.addScaledVector(axis,-u.dot(axis)).normalize();const w=v3().crossVectors(axis,u);
  const pts=[];
  for(const m of meshes)for(const p of m.v){const d=p.clone().sub(origin),h=d.dot(axis);if(Math.abs(h-s)<=band&&filter(p))pts.push(d.addScaledVector(axis,-h));}
  if(!pts.length)throw Error('empty cross section at '+s);
  const centre=v3(),min=v3(1e9,1e9,1e9),max=v3(-1e9,-1e9,-1e9);for(const p of pts){min.min(p);max.max(p);}centre.addVectors(min,max).multiplyScalar(.5);
  const r=new Array(bins).fill(0);
  for(const p of pts){const q=p.clone().sub(centre),x=q.dot(u),y=q.dot(w),k=Math.round(Math.atan2(y,x)/(Math.PI*2)*bins+bins)%bins;r[k]=Math.max(r[k],Math.hypot(x,y));}
  for(let pass=0;pass<bins;pass++)for(let k=0;k<bins;k++)if(!r[k])r[k]=Math.max(r[(k+1)%bins],r[(k+bins-1)%bins])*.98;
  const soft=r.map((x,k)=>Math.max(x,(r[(k+1)%bins]+r[(k+bins-1)%bins])/2));
  return {centre:centre.add(origin).addScaledVector(axis,s),u,w,r:soft,bins};
}
const ringPoint=(P,k,extra=0)=>{const a=k/P.bins*Math.PI*2,r=P.r[((k%P.bins)+P.bins)%P.bins]+extra;return P.centre.clone().addScaledVector(P.u,Math.cos(a)*r).addScaledVector(P.w,Math.sin(a)*r);};
// Join rows of points into a surface. Rows run from first to last; `closed` wraps each row.
function loft(rows,colourOf,weightsOf,{closed=true,flip=false,double=false}={}){
  const m=emptyMesh(),ids=rows.map((row,j)=>row.map((p,i)=>addVertex(m,p,weightsOf(p,j,i),colourOf(p,j,i))));
  for(let j=0;j<rows.length-1;j++){const n=rows[j].length;for(let i=0;i<(closed?n:n-1);i++){
    const a=ids[j][i],b=ids[j][(i+1)%n],c=ids[j+1][(i+1)%n],d=ids[j+1][i];
    const tris=flip?[[a,c,b],[a,d,c]]:[[a,b,c],[a,c,d]];m.f.push(...tris);
  }}
  if(double){const back=loft(rows.map(r=>r.map(p=>p.clone())),(p,j,i)=>colourOf(p,j,i).map(x=>x*.55),weightsOf,{closed,flip:!flip});append(m,back);}
  return m;
}
// Make sure a closed or open surface faces away from a point on its own axis.
function outward(m,centreOf){
  const n=vertexNormals(m);let score=0;m.v.forEach((p,i)=>score+=n[i].dot(p.clone().sub(centreOf(p))));
  if(score<0)m.f=m.f.map(([a,b,c])=>[a,c,b]);
  return m;
}
function box(centre,size,colour,weightsFor,{rz=0,ry=0,rx=0,round=.3}={}){
  // A softly bevelled box: a squashed, squared-off sphere.
  const m=emptyMesh(),g=new T.BoxGeometry(1,1,1,3,3,3),P=g.attributes.position,I=g.index,seen=new Map(),q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
  const map=[];
  for(let i=0;i<P.count;i++){
    const p=v3().fromBufferAttribute(P,i),key=p.toArray().map(x=>x.toFixed(3)).join();
    if(!seen.has(key)){
      const sphere=p.clone().normalize().multiplyScalar(.62);p.lerp(sphere,round*.5).multiply(size).applyQuaternion(q).add(centre);
      seen.set(key,addVertex(m,p,new Map(weightsFor),colour.slice()));
    }
    map[i]=seen.get(key);
  }
  for(let k=0;k<I.count;k+=3)m.f.push([map[I.getX(k)],map[I.getX(k+1)],map[I.getX(k+2)]]);
  return m;
}
function torus(centre,axis,R,r,colour,weightsFor,seg=18,side=6){
  const rows=[],u=v3(1,0,0),q=new T.Quaternion().setFromUnitVectors(v3(0,0,1),axis.clone().normalize());
  for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,row=[];for(let j=0;j<side;j++){const b=j/side*Math.PI*2,x=(R+r*Math.cos(b));row.push(v3(x*Math.cos(a),x*Math.sin(a),r*Math.sin(b)).applyQuaternion(q).add(centre));}rows.push(row);}
  return outward(loft(rows,()=>colour.slice(),()=>new Map(weightsFor)),p=>{const d=p.clone().sub(centre);d.addScaledVector(axis,-d.dot(axis)/axis.lengthSq()).setLength(R).add(centre);return d;});
}

const leather=emptyMesh(),metal=emptyMesh(),fabric=emptyMesh(),bone3=emptyMesh(),eyes=emptyMesh();
const UP=v3(0,1,0);

// ---------- boots ----------
for(const [s,sx] of SIDES){
  const mine=p=>p.x*sx>0,body=fromFaces(groups.get('body').filter(f=>f.every(i=>mine(verts[i])&&verts[i].y<BOOT_TOP+.08)),()=>[0,0,0]);
  const rows=[],levels=[.075,.11,.155,.21,.27,.33,.385,BOOT_TOP,BOOT_TOP+.006];
  levels.forEach((y,j)=>{const P=profile([body],v3(),UP,y,.028,20),lip=j>=levels.length-2?.006:0;rows.push(Array.from({length:20},(_,k)=>ringPoint(P,k,.012+lip)));});
  const shaftW=p=>mixWeights([['foot.'+s,Math.max(0,1-(p.y-.075)/.09)],['shin.'+s,Math.min(1,(p.y-.075)/.09)]]);
  append(leather,outward(loft(rows,p=>grain(LEATHER,p,.008,.12),shaftW),p=>v3(sx*Math.abs(J('foot.'+s).x),p.y,J('foot.'+s).z)));
  append(leather,outward(loft([rows.at(-1),rows.at(-1).map(p=>p.clone().add(v3(0,.012,0)))],()=>BELT.slice(),shaftW),p=>v3(J('shin.'+s).x,p.y,J('shin.'+s).z)));
  // Foot: cross sections from heel to toe with a flat sole.
  const foot=body.v.filter(p=>p.y<.16);let z0=1e9,z1=-1e9;for(const p of foot){z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
  const sections=[],N=12;
  for(let j=0;j<=N;j++){
    const z=z0+(z1-z0)*j/N,band=foot.filter(p=>Math.abs(p.z-z)<(z1-z0)/N);
    let x0=1e9,x1=-1e9,y1=0;for(const p of band){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);}
    const end=j===0||j===N?.7:1,cx=(x0+x1)/2,half=((x1-x0)/2+.011)*end,top=(Math.min(y1,.115)+.014)*(j===N?.72:1);
    const zz=z+(j===0?-.012:j===N?.014:0);
    sections.push(Array.from({length:18},(_,k)=>{
      const a=k/18*Math.PI*2,c=Math.cos(a),n=Math.sin(a),px=Math.sign(c)*Math.abs(c)**.7,py=Math.sign(n)*Math.abs(n)**(n<0?.25:.75);
      return v3(cx+px*half,n<0?top*.4*(1+py):top*(.4+.6*py),zz);
    }));
  }
  const footW=()=>solidWeights('foot.'+s),shade=p=>p.y<.024?SOLE.slice():grain(LEATHER,p,.008,.12);
  const axisX=sections[Math.floor(N/2)].reduce((n,p)=>n+p.x,0)/18;
  append(leather,outward(loft(sections,shade,footW),p=>v3(axisX,.045,p.z)));
  for(const [row,dir] of [[sections[0],-1],[sections.at(-1),1]]){
    const c=row.reduce((n,p)=>n.add(p),v3()).divideScalar(row.length).add(v3(0,0,dir*.008));
    append(leather,outward(loft([row.map(p=>p.clone()),row.map(()=>c.clone())],shade,footW),p=>c.clone().add(v3(0,0,-dir*.05))));
  }
  // Welt and one strap with a dull buckle.
  const P=profile([body],v3(),UP,.14,.02,20);
  append(metal,box(v3(P.centre.x+sx*(P.r.reduce((a,b)=>Math.max(a,b),0)*.62),.19,J('foot.'+s).z+.028),v3(.014,.022,.01),DULL,shaftW(v3(0,.19,0)),{ry:sx*.7}));
}

// ---------- collar ----------
const neckBase=neckAt;
{
  const bins=44,filter=p=>Math.abs(p.x)<.1&&p.z<.12;
  const mid=profile([skin],neckBase,neckAxis,.030,.010,bins,filter),top=profile([skin],neckBase,neckAxis,.056,.010,bins,filter);
  // The foot of the collar sits on the coat's own neck edge.
  const edge=[...boundaryVertices(tunic)].map(i=>tunic.v[i]).filter(p=>p.y>neckBase.y-.12&&radial(p)<.13);
  const angle=p=>{const q=p.clone().sub(mid.centre);return Math.atan2(q.dot(mid.w),q.dot(mid.u));};
  const foot=Array.from({length:bins},(_,k)=>{
    const want=k/bins*Math.PI*2;let near=edge.map(p=>[Math.abs(Math.atan2(Math.sin(angle(p)-want),Math.cos(angle(p)-want))),p]).sort((a,b)=>a[0]-b[0]).slice(0,4);
    const sum=v3();let total=0;for(const [d,p] of near){const w=1/(d+.02);sum.addScaledVector(p,w);total+=w;}
    return sum.divideScalar(total);
  });
  const front=Array.from({length:bins},(_,k)=>k).reduce((a,k)=>ringPoint(mid,k).z>ringPoint(mid,a).z?k:a,0);
  const order=Array.from({length:bins-1},(_,i)=>(front+1+i)%bins); // open at the throat
  const lift=(k,up)=>{const q=ringPoint(mid,k).z-mid.centre.z;return neckAxis.clone().multiplyScalar(q<0?up*.008:-up*.006);};
  const out=(p,d)=>{const q=p.clone().sub(neckBase);q.addScaledVector(neckAxis,-q.dot(neckAxis)).setLength(d);return p.clone().add(q);};
  const rows=[
    order.map(k=>out(foot[k],.016).add(v3(0,-.012,0))),
    order.map(k=>out(foot[k],.006).add(v3(0,.004,0))),
    order.map(k=>ringPoint(mid,k,.011).add(lift(k,.4))),
    order.map(k=>ringPoint(top,k,.0105).add(lift(k,1))),
  ];
  const w=(p,j)=>j<2?solidWeights('chest'):mixWeights([['chest',j===2?.4:.2],['neck',j===2?.6:.8]]);
  const band=loft(rows,p=>grain(FLAP,p,.004,.05),w,{closed:false,double:true});
  const n=vertexNormals(band);if(n[Math.floor(order.length*1.5)].dot(rows[1][Math.floor(order.length/2)].clone().sub(mid.centre))<0)band.f=band.f.map(([a,b,c])=>[a,c,b]);
  append(fabric,band);
  const piping=rows[3].map(p=>p.clone().addScaledVector(neckAxis,.0045));
  append(metal,loft([rows[3].map(p=>p.clone()),piping],()=>COPPER.slice(),()=>mixWeights([['chest',.2],['neck',.8]]),{closed:false,double:true}));
  // Command clasp: a copper ring and bar at the collar notch, worn only aboard.
  const throat=out(foot[front],.014);
  append(metal,torus(throat.clone().add(v3(-.026,-.012,.004)),v3(0,0,1),.012,.003,COPPER,solidWeights('chest')));
  append(metal,box(throat.clone().add(v3(-.026,-.012,.006)),v3(.031,.005,.004),COPPER,solidWeights('chest'),{rz:.55}));
}

// ---------- torso details ----------
const torsoCast=rayTree([tunic]);
const frontOf=(x,y,lift=.003)=>{const h=torsoCast(v3(x,y,.6),v3(0,0,-1));if(!h)throw Error('no chest at '+x+','+y);return v3(x,y,h.point.z+lift);};
const topOf=(x,z,lift=.003)=>{const h=torsoCast(v3(x,2.2,z),v3(0,-1,0));return h?v3(x,h.point.y+lift,z):null;};
const torsoW=y=>mixWeights([['chest',Math.min(1,Math.max(0,(y-waistY)/(J('chest').y-waistY)))],['spine',Math.min(1,Math.max(0,1-(y-waistY)/(J('chest').y-waistY)))]]);
{
  // Asymmetric wrap closure toward his left, copper piped, four clips.
  const top=J('neck').y-.06,bottom=waistY+.02,rows=[],edge=[];
  for(let i=0;i<=18;i++){const t=i/18,y=top+(bottom-top)*t,x=.012+.042*Math.min(1,t*1.6);rows.push([frontOf(x-.02,y,.0035),frontOf(x,y,.0052)]);edge.push([frontOf(x,y,.0056),frontOf(x+.0055,y,.0056)]);}
  const front=(m)=>{const n=vertexNormals(m);if(n.reduce((a,x)=>a+x.z,0)<0)m.f=m.f.map(([a,b,c])=>[a,c,b]);return m;};
  append(fabric,front(loft(rows,p=>grain(FLAP,p,.004,.05),p=>torsoW(p.y),{closed:false})));
  append(metal,front(loft(edge,()=>COPPER.slice(),p=>torsoW(p.y),{closed:false})));
  for(const t of [.16,.4,.64,.88]){const y=top+(bottom-top)*t,x=.012+.042*Math.min(1,t*1.6),p=frontOf(x-.002,y,.008);
    append(metal,box(p,v3(.026,.008,.005),COPPER,torsoW(y),{rz:-.08}));}
  // Rank: three receipt-clip bars on a dark tally, over his heart.
  const y=J('chest').y+.075,p=frontOf(.103,y,.006);
  const yaw=Math.atan2(frontOf(.135,y).z-frontOf(.075,y).z,.06)*-1;
  append(fabric,box(p,v3(.062,.04,.006),SOLE,torsoW(y),{ry:yaw,round:.15}));
  for(let i=0;i<3;i++)append(metal,box(frontOf(.084+i*.019,y,.0112),v3(.0105,.029,.004),i===2?DULL:COPPER,torsoW(y),{ry:yaw,round:.2}));
}
// Shoulder straps with a copper keeper: tailored, not armour.
for(const [s,sx] of SIDES){
  const rows=[];
  for(let i=0;i<=8;i++){const x=sx*(.078+.085*i/8),z=J('clavicle.'+s).z-.035;const a=topOf(x,z-.019,.005),b=topOf(x,z+.019,.005);if(a&&b)rows.push([a,b]);}
  const strapW=()=>mixWeights([['clavicle.'+s,.55],['chest',.45]]);
  const strap=loft(rows,p=>grain(FLAP,p,.004,.05),strapW,{closed:false});
  if(vertexNormals(strap).reduce((a,n)=>a+n.y,0)<0)strap.f=strap.f.map(([a,b,c])=>[a,c,b]);
  append(fabric,strap);
  if(rows.length>2){const [a,b]=rows.at(-2),c=a.clone().lerp(b,.5).add(v3(0,.004,0));append(metal,box(c,v3(.011,.006,.036),COPPER,strapW(),{rz:-sx*.35}));}
}

// ---------- belt, coat skirt, apron ----------
const torsoOnly=p=>Math.abs(p.x)<.215;
{
  const bins=40,P=profile([tunic,trousers],v3(),UP,waistY,.02,bins,torsoOnly);
  const rows=[-.028,-.022,.022,.028].map((dy,j)=>Array.from({length:bins},(_,k)=>ringPoint(P,k,j===0||j===3?.018:.025).add(v3(0,dy,0))));
  append(leather,outward(loft(rows,p=>grain(BELT,p,.006,.1),()=>mixWeights([['hips',.6],['spine',.4]])),p=>v3(P.centre.x,p.y,P.centre.z)));
  const front=Array.from({length:bins},(_,k)=>ringPoint(P,k,.027)).reduce((a,p)=>p.z>a.z?p:a);
  append(metal,box(v3(0,waistY,front.z+.002),v3(.056,.044,.01),COPPER,mixWeights([['hips',.6],['spine',.4]]),{round:.2}));
  append(leather,box(v3(0,waistY,front.z+.006),v3(.034,.024,.008),BELT,mixWeights([['hips',.6],['spine',.4]])));
}
let skirtRows;
{
  const bins=48,levels=[0,-.055,-.11,-.165,-.22,-.275,-.315];
  let previous=null;
  skirtRows=levels.map((dy,j)=>{
    const P=profile([tunic,trousers],v3(),UP,waistY+dy,.03,bins,torsoOnly);
    const flare=.012+.024*j/(levels.length-1);
    const row=Array.from({length:bins},(_,k)=>{
      const p=ringPoint(P,k,flare);
      // Cloth hangs: never tuck back in below the hip.
      if(previous){const q=previous[k],centre=v3(P.centre.x,p.y,P.centre.z),was=Math.hypot(q.x-P.centre.x,q.z-P.centre.z);if(p.distanceTo(centre)<was)p.copy(centre).add(v3(q.x-P.centre.x,0,q.z-P.centre.z));}
      return p;
    });
    previous=row;return row;
  });
  // Open at the front from below the belt.
  const front=skirtRows[0].reduce((a,p,k)=>p.z>skirtRows[0][a].z?k:a,0);
  const open=skirtRows.map((row,j)=>{const gap=j/(levels.length-1)*.016;return Array.from({length:bins+1},(_,i)=>{const k=(front+i)%bins,p=row[k].clone();if(i===0)p.x+=gap;if(i===bins)p.x-=gap;return p;});});
  const skirtW=(p,j)=>{const f=.62*j/(levels.length-1),lf=Math.min(1,Math.max(0,.5+p.x/.12));return mixWeights([['hips',1-f],['thigh.L',f*lf],['thigh.R',f*(1-lf)]]);};
  const skirt=loft(open,p=>grain(mix(TUNIC,FLAP,(waistY-p.y)/.34),p,.004,.055),skirtW,{closed:false,double:true});
  const probe=vertexNormals(skirt);if(probe[bins/2+2*(bins+1)].z>0)skirt.f=skirt.f.map(([a,b,c])=>[a,c,b]);
  append(fabric,skirt);
  const hem=[open.at(-1).map(p=>p.clone().add(v3(0,.004,0))),open.at(-1).map(p=>p.clone().add(v3(0,-.007,0)))];
  append(metal,loft(hem,()=>COPPER.map(x=>x*.8),(p,j,i)=>skirtW(p,levels.length-1),{closed:false,double:true}));
}
{
  // Squared ochre tool apron, worn toward his right, folding into a hip pouch.
  const cast=rayTree([fabric,trousers]),rows=[],top=waistY-.028,drop=.245;
  for(let j=0;j<=8;j++){const y=top-drop*j/8,row=[];for(let i=0;i<=6;i++){
    const x=-.158+.132*i/6,h=cast(v3(x,y,.6),v3(0,0,-1));row.push(v3(x,y,(h?h.point.z:rows[j-1]?.[i].z??.1)+.009+.006*j/8));
  }rows.push(row);}
  // Hangs straight: each column only moves forward on the way down.
  for(let j=1;j<=8;j++)for(let i=0;i<=6;i++)rows[j][i].z=Math.max(rows[j][i].z,rows[j-1][i].z-.004);
  const apronW=(p)=>mixWeights([['hips',.7],['thigh.R',.3*Math.min(1,(top-p.y)/drop)]]);
  const apron=loft(rows,(p,j,i)=>grain(j<2||j===8||i===0||i===6?OCHRE_DARK:OCHRE,p,.006,.11),apronW,{closed:false,double:true});
  if(vertexNormals(apron)[3+4*7].z<0)apron.f=apron.f.map(([a,b,c])=>[a,c,b]);
  append(leather,apron);
  for(const [i,j] of [[1,4],[3,4],[5,4]]){const p=rows[j][i].clone().add(v3(0,-.012,.005));append(leather,box(p,v3(.033,.074,.008),OCHRE_DARK,apronW(p),{round:.2}));
    append(metal,box(p.clone().add(v3(0,.045,.005)),v3(.008,.034,.005),DULL,apronW(p)));}
  const hip=profile([tunic,trousers],v3(),UP,waistY-.07,.02,32,torsoOnly);
  const side=Array.from({length:32},(_,k)=>ringPoint(hip,k,.036)).filter(p=>p.z>hip.centre.z+.02).reduce((a,p)=>p.x<a.x?p:a);
  const pw=mixWeights([['hips',.8],['thigh.R',.2]]);
  append(leather,box(side.clone().add(v3(.002,-.012,.006)),v3(.075,.135,.058),OCHRE,pw,{ry:-.55,round:.35}));
  append(leather,box(side.clone().add(v3(.002,.045,.01)),v3(.082,.034,.066),OCHRE_DARK,pw,{ry:-.55,round:.35}));
  append(metal,box(side.clone().add(v3(-.016,.032,.04)),v3(.014,.014,.008),COPPER,pw,{ry:-.55}));
}

// ---------- sleeves ----------
for(const [s,sx] of SIDES){
  const a=J('forearm.'+s).clone(),b=J('hand.'+s).clone(),axis=b.clone().sub(a).normalize(),length=b.distanceTo(a),turned=s==='R';
  const near=p=>p.x*sx>.15&&p.distanceTo(a.clone().lerp(b,.5))<length*.75;
  const at=turned?TURNED:.9,width=turned?.058:.03,surface=[tunic,hands];
  const rows=[],steps=turned?[[0,.006],[.12,.017],[.45,.012],[.55,.02],[.9,.016],[1,.008]]:[[0,.011],[.2,.015],[.85,.014],[1,.008]];
  for(const [f,extra] of steps){const P=profile(surface,a,axis,length*at-width/2+width*f,.012,20,near);rows.push(Array.from({length:20},(_,k)=>ringPoint(P,k,extra)));}
  const w=()=>solidWeights('forearm.'+s);
  const cuff=outward(loft(rows,p=>grain(turned?mix(SLEEVE,DULL,.28):FLAP,p,.004,.06),w),p=>a.clone().addScaledVector(axis,p.clone().sub(a).dot(axis)));
  append(fabric,cuff);
  if(!turned){const band=[.28,.42].map(f=>{const P=profile(surface,a,axis,length*at-width/2+width*f,.012,20,near);return Array.from({length:20},(_,k)=>ringPoint(P,k,.0165));});
    append(metal,outward(loft(band,()=>COPPER.slice(),w),p=>a.clone().addScaledVector(axis,p.clone().sub(a).dot(axis))));}
}
{
  // A worn patch on the work sleeve.
  const a=J('upperarm.R').clone(),b=J('forearm.R').clone(),axis=b.clone().sub(a).normalize(),length=a.distanceTo(b),rows=[];
  for(let j=0;j<=4;j++){const P=profile([sleeve],a,axis,length*(.42+.075*j),.02,28,p=>p.x<-.15);
    const outer=Array.from({length:28},(_,k)=>k).reduce((best,k)=>ringPoint(P,k).x+ringPoint(P,k).z*.6<ringPoint(P,best).x+ringPoint(P,best).z*.6?k:best,0);
    rows.push([-2,-1,0,1,2].map(i=>ringPoint(P,outer+i,.0035)));}
  const patch=loft(rows,(p,j,i)=>grain(j%4===0||i===0||i===4?col(0x2f3d45):col(0x586a70),p,.003,.1),()=>solidWeights('upperarm.R'),{closed:false});
  outward(patch,p=>a.clone().addScaledVector(axis,p.clone().sub(a).dot(axis)));
  append(fabric,patch);
}

// ---------- crests ----------
const headCast=rayTree([skin]);
const skull=v3(0,eyeY+.022,J('head').z+.012);
const scalp=(pitch,roll)=>{
  const d=v3(Math.sin(roll),Math.cos(roll)*Math.cos(pitch),Math.cos(roll)*Math.sin(pitch)).normalize();
  const h=headCast(skull.clone().addScaledVector(d,.4),d.clone().negate());
  return {point:h?h.point:skull.clone().addScaledVector(d,.09),normal:d};
};
function crest({from,to,roll,rollTo=roll,height,width,sweep,blunt=false}){
  const rows=[],N=22;
  for(let i=0;i<=N;i++){
    const t=i/N,pitch=from+(to-from)*t,r=roll+(rollTo-roll)*t,{point,normal}=scalp(pitch,r);
    let h=blunt?height*Math.min(1,Math.min(t*3.5,(1-t)*3.2))**.6*(1-.08*noise(v3(t,0,0),.07)):height*Math.sin(Math.PI*Math.min(1,t**.62))**.85;
    h=Math.max(.001,h*(i%3===0?.93:1)); // growth ridges
    const w=width*Math.max(.12,Math.sin(Math.PI*(t*.92+.04)))**.55;
    const lateral=v3(1,0,0).addScaledVector(normal,-normal.x).normalize();
    const back=v3(0,0,-1).addScaledVector(normal,normal.z).normalize().multiplyScalar(h*sweep);
    const root=point.clone().addScaledVector(normal,-.005),peak=point.clone().addScaledVector(normal,h).add(back);
    const mid=(f,side)=>root.clone().lerp(peak,f).addScaledVector(lateral,side*w*(1-f*(blunt?.45:.8)));
    rows.push([mid(0,1.25),mid(.18,.82),mid(.55,.8),mid(.86,.7),peak.clone().addScaledVector(lateral,blunt?w*.28:0),peak.clone().addScaledVector(lateral,blunt?-w*.28:0),mid(.86,-.7),mid(.55,-.8),mid(.18,-.82),mid(0,-1.25)]);
  }
  const m=loft(rows,(p,j,i)=>{const f=[0,.18,.55,.86,1,1,.86,.55,.18,0][i];
    return grain(mix(mix(SKIN_DEEP,BONE_LOW,f*4),BONE,(f-.25)*1.5).map(x=>x*(j%3===0?.82:1)),p,.0035,.12);},()=>solidWeights('head'),{closed:false});
  outward(m,p=>{const d=p.clone().sub(skull);return v3(skull.x+d.x*.0+rows[0][4].x*0+nearestX(p,rows),p.y,p.z);});
  append(bone3,m);
}
function nearestX(p,rows){let best=null,d=1e9;for(const r of rows){const c=r[0].clone().lerp(r[9],.5).lerp(r[4],.5),q=c.distanceTo(p);if(q<d){d=q;best=c.x;}}return best-skull.x;}
// A low asymmetrical fan of three; the rear one worn blunt.
crest({from:.92,to:-.55,roll:-.02,height:.042,width:.023,sweep:.62});
crest({from:.66,to:-.82,roll:-.64,rollTo:-.74,height:.033,width:.019,sweep:.8});
crest({from:.30,to:-1.08,roll:.62,rollTo:.52,height:.024,width:.022,sweep:.4,blunt:true});

// ---------- eyes ----------
for(const [s] of SIDES){
  const {centre,radius}=eyeInfo[s],R=radius*.99,rows=[],around=22;
  const rings=[.001,.075,.15,.165,.27,.36,.405,.45,.52,.66,.9,1.25,1.7,2.3,Math.PI-.001];
  for(const a of rings){
    const bulge=a<.45?R*.055*(1-(a/.45)**2):0;
    rows.push(Array.from({length:around},(_,k)=>{const b=k/around*Math.PI*2;return v3(Math.sin(a)*Math.cos(b)*R,Math.sin(a)*Math.sin(b)*R,Math.cos(a)*(R+bulge)).add(centre);}));
  }
  const iris=col(0xd8961f),irisIn=col(0xa9620c),limbal=col(0x4a2a06),sclera=col(0xb9b3b4),scleraEdge=col(0x8a7688),pupil=col(0x050303);
  const eye=loft(rows,(p,j,i)=>{const a=rings[j];if(a<=.15)return pupil.slice();if(a<.405)return grain(mix(irisIn,iris,(a-.165)/.2),v3(i,j,0),.7,.3);if(a<=.45)return limbal.slice();return mix(sclera,scleraEdge,(a-.55)/.9);},()=>solidWeights('eye.'+s));
  outward(eye,()=>centre);append(eyes,eye);
}

// ---------- relaxed, upright rest pose ----------
const count=bones.length,pose=bones.map(()=>new T.Quaternion()),world=bones.map(()=>new T.Matrix4());
const posed=bones.map(b=>b.at.clone()),delta=bones.map(()=>new T.Quaternion()); // accumulated model-space rotation
function solve(){
  for(let i=0;i<count;i++){
    const b=bones[i],parent=b.parent;
    if(parent<0){delta[i].copy(pose[i]);posed[i].copy(b.at);}
    else{delta[i].multiplyQuaternions(delta[parent],pose[i]);posed[i].copy(b.at).sub(bones[parent].at).applyQuaternion(delta[parent]).add(posed[parent]);}
    world[i].compose(posed[i],delta[i],v3(1,1,1)).multiply(new T.Matrix4().makeTranslation(-b.at.x,-b.at.y,-b.at.z));
  }
}
// Turn a bone so the segment toward `child` points along `direction` (model space).
function aim(name,child,direction){
  solve();
  const i=boneIndex.get(name),now=posed[boneIndex.get(child)].clone().sub(posed[i]).normalize(),want=direction.clone().normalize();
  const turn=new T.Quaternion().setFromUnitVectors(now,want),parent=bones[i].parent;
  const into=parent<0?new T.Quaternion():delta[parent].clone();
  pose[i].premultiply(into.clone().invert().multiply(turn).multiply(into));
  solve();
}
const turn=(name,axis,angle)=>pose[boneIndex.get(name)].multiply(new T.Quaternion().setFromAxisAngle(axis,angle));
turn('chest',v3(1,0,0),-.025);turn('head',v3(1,0,0),.012);turn('jaw',v3(1,0,0),-.028);
for(const [s,sx] of SIDES){
  aim('upperarm.'+s,'forearm.'+s,v3(sx*.17,-1,-.035));
  aim('forearm.'+s,'hand.'+s,v3(sx*.075,-1,.15));
}
// Fingers: a loose natural curl toward the palm.
const curlAxis={};
for(const [s,sx] of SIDES){
  solve();
  const H=boneIndex.get('hand.'+s),at=n=>posed[boneIndex.get(n+'.'+s)];
  const along3=at('finger31').clone().sub(posed[H]).normalize(),across=at('finger21').clone().sub(at('finger51')).normalize();
  const palm=v3().crossVectors(along3,across).normalize();if(palm.x*sx>0)palm.negate();
  for(let f=1;f<=5;f++){
    const dir=at(`finger${f}3`).clone().sub(at(`finger${f}1`)).normalize();
    const toward=f===1?across.clone().negate().add(palm).normalize():palm;
    const axis=v3().crossVectors(dir,toward).normalize();
    for(let n=1;n<=3;n++){
      const i=boneIndex.get(`finger${f}${n}.${s}`);solve();
      const local=axis.clone().applyQuaternion(delta[bones[i].parent].clone().invert()).normalize();
      curlAxis[`finger${f}${n}.${s}`]=local;
      turn(`finger${f}${n}.${s}`,local,f===1?.08:[.16,.22,.14][n-1]*(1+(f-2)*.13));
    }
  }
}
solve();

// ---------- assemble, pose, shade ----------
const materials=[
  {name:'skin',roughness:.52,metalness:0,mesh:append(append(emptyMesh(),skin),hands)},
  {name:'cloth',roughness:.84,metalness:0,mesh:[tunic,trousers,fabric].reduce(append,emptyMesh())},
  {name:'leather',roughness:.44,metalness:.05,mesh:leather},
  {name:'metal',roughness:.34,metalness:.82,mesh:metal},
  {name:'eye',roughness:.12,metalness:0,mesh:eyes},
  {name:'bone',roughness:.5,metalness:0,mesh:bone3},
];
const tmp=v3();
for(const {mesh} of materials){
  mesh.v=mesh.v.map((p,i)=>{
    const out=v3();let total=0;const top=[...mesh.w[i]].sort((a,b)=>b[1]-a[1]).slice(0,4);
    for(const [,w] of top)total+=w;
    mesh.w[i]=total?top.map(([k,w])=>[k,w/total]):[[boneIndex.get('hips'),1]];
    for(const [k,w] of mesh.w[i])out.addScaledVector(tmp.copy(p).applyMatrix4(world[k]),w);
    return out;
  });
}
const opaque=materials.filter(m=>m.name!=='eye').map(m=>m.mesh);
bakeOcclusion(opaque,{rays:44,reach:.16,floor:.4});
// Feet stay planted: shift so the soles sit on the floor.
let floor=1e9;for(const {mesh} of materials)for(const p of mesh.v)floor=Math.min(floor,p.y);
for(const {mesh} of materials)for(const p of mesh.v)p.y-=floor;
posed.forEach(p=>p.y-=floor);

// ---------- write glTF 2.0 ----------
const views=[],accessors=[],chunks=[];let offset=0;
function accessor(array,type,componentType,extra={},target){
  const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength),pad=(4-bytes.length%4)%4;
  views.push({buffer:0,byteOffset:offset,byteLength:bytes.length,...(target?{target}:{})});
  chunks.push(bytes,Buffer.alloc(pad));offset+=bytes.length+pad;
  const width={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[type];
  accessors.push({bufferView:views.length-1,componentType,count:array.length/width,type,...extra});
  return accessors.length-1;
}
const primitives=[];let triangles=0;const bounds=new T.Box3();
materials.forEach(({mesh},material)=>{
  const m=compact(mesh);if(m.v.length>65535)throw Error('too many vertices in one material');
  const P=new Float32Array(m.v.length*3),C=new Uint16Array(m.v.length*4),Jt=new Uint8Array(m.v.length*4),W=new Uint8Array(m.v.length*4);
  m.v.forEach((p,i)=>{
    p.toArray(P,i*3);bounds.expandByPoint(p);
    for(let k=0;k<3;k++)C[i*4+k]=Math.round(Math.min(1,Math.max(0,m.c[i][k]))*65535);C[i*4+3]=65535;
    const list=m.w[i];let sum=0;
    list.forEach(([b,w],k)=>{Jt[i*4+k]=b;W[i*4+k]=Math.round(w*255);sum+=W[i*4+k];});
    W[i*4]+=255-sum;
  });
  const min=[0,1,2].map(k=>Math.min(...m.v.map(p=>Math.fround(p.getComponent(k))))),max=[0,1,2].map(k=>Math.max(...m.v.map(p=>Math.fround(p.getComponent(k)))));
  const index=Uint16Array.from(m.f.flat());triangles+=m.f.length;
  primitives.push({attributes:{POSITION:accessor(P,'VEC3',5126,{min,max},34962),COLOR_0:accessor(C,'VEC4',5123,{normalized:true},34962),
    JOINTS_0:accessor(Jt,'VEC4',5121,{},34962),WEIGHTS_0:accessor(W,'VEC4',5121,{normalized:true},34962)},indices:accessor(index,'SCALAR',5123,{},34963),material});
});
const inverse=new Float32Array(count*16);
posed.forEach((p,i)=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z).toArray(inverse,i*16));
const inverseAccessor=accessor(inverse,'MAT4',5126);
const round=x=>+x.toFixed(5);
const nodes=bones.map((b,i)=>{
  const t=b.parent<0?posed[i]:posed[i].clone().sub(posed[b.parent]);
  const node={name:b.name,translation:t.toArray().map(round)};
  const children=bones.map((c,j)=>c.parent===i?j:-1).filter(j=>j>=0);if(children.length)node.children=children;
  if(curlAxis[b.name])node.extras={curl:curlAxis[b.name].toArray().map(round)};
  return node;
});
nodes.push({name:'valech',mesh:0,skin:0});
const json={asset:{version:'2.0',generator:'tools/build-valech-hero.mjs',copyright:'Body base: MakeHuman (CC0 1.0). Design: Veyra Burning contributors (Apache-2.0).'},
  scene:0,scenes:[{nodes:[0,count]}],nodes,
  meshes:[{primitives}],skins:[{joints:bones.map((_,i)=>i),inverseBindMatrices:inverseAccessor,skeleton:0}],
  materials:materials.map(m=>({name:m.name,pbrMetallicRoughness:{baseColorFactor:m.name==='skin'?[...VALECH_SKIN_FACTOR]:[1,1,1,1],roughnessFactor:m.roughness,metallicFactor:m.metalness}})),
  buffers:[{byteLength:offset}],bufferViews:views,accessors};
let head=Buffer.from(JSON.stringify(json));head=Buffer.concat([head,Buffer.alloc((4-head.length%4)%4,32)]);
const bin=Buffer.concat(chunks),header=Buffer.alloc(12),jsonHead=Buffer.alloc(8),binHead=Buffer.alloc(8);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+head.length+8+bin.length,8);
jsonHead.writeUInt32LE(head.length,0);jsonHead.writeUInt32LE(0x4e4f534a,4);binHead.writeUInt32LE(bin.length,0);binHead.writeUInt32LE(0x004e4942,4);
const glb=Buffer.concat([header,jsonHead,head,binHead,bin]);
writeFileSync(new URL('../assets/characters/valech-hero.glb',import.meta.url),glb);
const size=bounds.getSize(v3());
console.log(JSON.stringify({bytes:glb.length,triangles,draws:primitives.length,bones:count,size:size.toArray().map(x=>+x.toFixed(3)),
  head:posed[boneIndex.get('head')].toArray().map(x=>+x.toFixed(3)),eyeY:+(eyeY-floor).toFixed(3),
  perMaterial:materials.map(m=>[m.name,m.mesh.f.length])}));
