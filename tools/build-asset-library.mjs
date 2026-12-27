// Deterministic, texture-free GLBs for the first Veyra asset-library slice.
import * as T from '../js/vendor/three/build/three.module.min.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';

const C={slate:0x536272, dark:0x28363f, charcoal:0x1b272b, silver:0x8da3a3, beige:0xd3c4aa, rubber:0x242f2e,
  amber:0xb27f4e, copper:0x855f44, sea:0x527c78, glass:0x255869, visor:0x213438, sand:0xae784a, pale:0xcaa777,
  skin:0x926348, bone:0xb69867, ink:0x211b1b, lip:0x6c453d, warm:0xffba64, cool:0x8edadd, red:0xc3664f};
const box=new T.BoxGeometry(1,1,1), ball=new T.SphereGeometry(.5,12,8), ico=new T.IcosahedronGeometry(.5,0);
const cylinder=new T.CylinderGeometry(.5,.5,1,12,1);
function tapered(top,bottom,segments=8){return new T.CylinderGeometry(top/2,bottom/2,1,segments,1);}
function archring(radius,tube){return new T.TorusGeometry(radius,tube,6,24);}
const pos=new T.Vector3(),nor=new T.Vector3(),rot=new T.Quaternion(),euler=new T.Euler(),matrix=new T.Matrix4(),nmat=new T.Matrix3();
function make(name) {
  const nodes=[],geom=[],clips=[];
  function group(label,origin=[0,0,0],parent=null) {
    const i=nodes.length;nodes.push({name:label,translation:origin,children:[]});geom.push([[],[]]);if(parent!=null)nodes[parent].children.push(i);return i;
  }
  function add(i,g,x,y,z,w,h,d,color,{rx=0,ry=0,rz=0,glow=false}={}){
    rot.setFromEuler(euler.set(rx,ry,rz));matrix.compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d));nmat.getNormalMatrix(matrix);
    const P=g.getAttribute('position'),N=g.getAttribute('normal'),I=g.getIndex(),dest=geom[i][+glow];
    const col=new T.Color(color);
    for(let k=0;k<(I?I.count:P.count);k++){
      const j=I?I.getX(k):k;pos.fromBufferAttribute(P,j).applyMatrix4(matrix);nor.fromBufferAttribute(N,j).applyMatrix3(nmat).normalize();
      dest.push([pos.x,pos.y,pos.z,nor.x,nor.y,nor.z,col.r,col.g,col.b]);
    }
  }
  const bin=[],views=[],accessors=[],meshes=[];
  const view=(bytes,target) => {
    let off=bin.reduce((n,v)=>n+v.length,0),pad=(4-off%4)%4;if(pad){bin.push(Buffer.alloc(pad));off+=pad;}
    const i=views.length;views.push({buffer:0,byteOffset:off,byteLength:bytes.length,...(target?{target}:{})});bin.push(bytes);return i;
  };
  function accessor(a,n,type,component,target,minmax=false){
    const i=accessors.length, data=Buffer.alloc(a.length*(component===5123?2:4));
    a.forEach((v,j)=>component===5123?data.writeUInt16LE(v,j*2):data.writeFloatLE(v,j*4));
    const rec={bufferView:view(data,target),componentType:component,count:a.length/n,type};
    if(minmax){rec.min=Array(n).fill(Infinity);rec.max=Array(n).fill(-Infinity);
      for(let j=0;j<a.length;j++){let k=j%n,v=Math.fround(a[j]);rec.min[k]=Math.min(rec.min[k],v);rec.max[k]=Math.max(rec.max[k],v);}}
    accessors.push(rec);return i;
  }
  function encode(){
    nodes.forEach((n,i)=>{
      const primitives=[];
      geom[i].forEach((verts,material)=>{
        if(!verts.length)return;
        const registry=new Map(),unique=[],indices=[];
        for(const v of verts){const id=v.map(f=>Math.round(f*1e5)).join(',');let j=registry.get(id);if(j==null){j=unique.length;registry.set(id,j);unique.push(v);}indices.push(j);}
        if(unique.length>65535)throw Error('split asset primitive');
        const P=unique.flatMap(v=>v.slice(0,3)),N=unique.flatMap(v=>v.slice(3,6)),RGB=unique.flatMap(v=>v.slice(6,9));
        primitives.push({attributes:{POSITION:accessor(P,3,'VEC3',5126,34962,true),NORMAL:accessor(N,3,'VEC3',5126,34962),COLOR_0:accessor(RGB,3,'VEC3',5126,34962)},indices:accessor(indices,1,'SCALAR',5123,34963),material});
      });
      if(primitives.length){n.mesh=meshes.length;meshes.push({name:n.name,primitives});}
      if(!n.children.length)delete n.children;
      if(n.translation.every(x=>x===0))delete n.translation;
    });
    const animations=clips.map(({name,tracks,times})=>{
      const input=accessor(times,1,'SCALAR',5126,0,true),samplers=[],channels=[];
      for(const [node,path,values] of tracks){const q=path==='rotation';
        const a=q?values.flatMap(d=>new T.Quaternion().setFromEuler(new T.Euler(...d)).toArray()):values.flat();
        samplers.push({input,output:accessor(a,q?4:3,q?'VEC4':'VEC3',5126),interpolation:'LINEAR'});
        channels.push({sampler:samplers.length-1,target:{node,path}});
      }
      return {name,samplers,channels};
    });
    const b=Buffer.concat(bin),json={asset:{version:'2.0',generator:'Veyra workshop procedural asset profiles'},scene:0,
      scenes:[{name,nodes:[0]}],nodes,meshes,materials:[
        {name:'Workshop matte',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:.08,roughnessFactor:.74}},
        {name:'Screen and strip glow',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.85},extensions:{KHR_materials_unlit:{}}}],
      ...(meshes.some(m=>m.primitives.some(p=>p.material===1))?{extensionsUsed:['KHR_materials_unlit']}:{materials:[{name:'Workshop matte',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:.08,roughnessFactor:.74}}]}),
      accessors,bufferViews:views,buffers:[{byteLength:b.length}],...(animations.length?{animations}:{})};
    const j=Buffer.from(JSON.stringify(json));const jp=Buffer.alloc((4-j.length%4)%4,32),bp=Buffer.alloc((4-b.length%4)%4);
    const header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);
    header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+j.length+jp.length+b.length+bp.length,8);
    jh.writeUInt32LE(j.length+jp.length);jh.write('JSON',4);bh.writeUInt32LE(b.length+bp.length);bh.write('BIN\0',4);
    return Buffer.concat([header,jh,j,jp,bh,b,bp]);
  }
  return {group,add,encode,clips};
}
function model(id,path,name,builder) {
  const m=make(name),root=m.group(name);
  const b=(x,y,z,w,h,d,c,o)=>m.add(root,box,x,y,z,w,h,d,c,o);
  const s=(x,y,z,w,h,d,c,o)=>m.add(root,ball,x,y,z,w,h,d,c,o);
  const c=(x,y,z,w,h,d,cl,o)=>m.add(root,cylinder,x,y,z,w,h,d,cl,o);
  builder({m,root,b,s,c});
  const dest='assets/'+path;mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,m.encode());
}
const pipe=(m,i,a,b,diameter,color)=>{
  const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av),p=av.addScaledVector(d,.5);
  const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));
  m.add(i,cylinder,p.x,p.y,p.z,diameter,d.length(),diameter,color,{rx:e.x,ry:e.y,rz:e.z});
};
function character(isValech){
  return ({m,root,b,s,c})=>{
    const jacket=isValech?C.slate:0x65796c,skin=isValech?C.skin:0xb18b70;
    const add=(i,g,...p)=>m.add(i,g,...p);
    const hips=m.group('hips',[0,.84,0],root), head=m.group('head',[0,1.56,.015],root);
    const legs=[m.group('boot.L',[-.105,.83,0],root),m.group('boot.R',[.105,.83,0],root)];
    const arms=[m.group('sleeve.L',[-.232,1.36,0],root),m.group('sleeve.R',[.232,1.36,0],root)];
    add(hips,tapered(.83,1,10),0,.29,0,.47,.51,.29,jacket);
    add(hips,tapered(1,.92,10),0,.045,0,.41,.18,.28,C.dark);
    add(hips,box,0,.092,.014,.415,.058,.275,C.charcoal);
    add(hips,box,.137,.07,.152,.18,.215,.055,C.amber,{rz:-.16});
    add(hips,box,.14,.12,.18,.176,.03,.017,C.copper,{rz:-.16});
    add(hips,box,-.07,.42,.148,.045,.072,.023,C.copper,{rz:-.12});
    add(hips,box,.084,.285,.153,.034,.071,.008,C.dark,{rz:.23});
    add(hips,box,.118,.27,.153,.035,.065,.008,C.dark,{rz:.23});
    for(let i=0;i<2;i++) {
      const sign=i?1:-1,l=legs[i],a=arms[i];
      add(l,tapered(1,.7),0,-.205,0,.178,.42,.189,C.dark);
      add(l,tapered(1,.8),0,-.586,.01,.153,.36,.154,C.slate);
      add(l,box,0,-.752,.062,.153,.155,.243,C.rubber);
      add(l,box,0,-.810,.069,.161,.04,.251,C.charcoal);
      add(a,ball,sign*.019,-.054,0,.167,.183,.18,jacket);
      add(a,tapered(1,.79),sign*.029,-.145,0,.138,.24,.153,jacket,{rz:sign*.11});
      add(a,tapered(1,.78),sign*.046,-.352,.026,.131,.211,.142,jacket,{rx:-.14});
      add(a,cylinder,sign*.048,-.45,.043,.133,.05,.14,i===0&&isValech?C.beige:C.dark);
      add(a,ball,sign*.047,-.509,.052,.096,.114,.091,skin);
    }
    add(head,cylinder,0,-.072,0,.134,.164,.141,skin);
    add(head,ball,0,.075,.024,.258,.288,.248,skin);
    add(head,ball,0,-.014,.038,.197,.133,.182,skin);
    add(head,ball,0,.035,.146,.056,.073,.064,skin);
    for(const sign of [-1,1]){
      add(head,ball,sign*.062,.082,.137,.051,.036,.018,0xc2a28a);
      add(head,ball,sign*.06,.081,.146,.021,.025,.013,C.ink);
      add(head,box,sign*.061,.108,.135,.055,.012,.013,C.ink,{rz:sign*.13});
      add(head,ball,sign*.127,.055,.003,.048,.086,.063,skin);
    }
    add(head,box,0,-.006,.136,.057,.007,.008,C.lip);
    if(isValech) {
      // Three swept mineral crests, uneven and low; characteristic silhouette, not a uniform marker.
      for(let i=0;i<3;i++){const x=(i-1)*.068;add(head,ico,x,.226-.015*i,-.026,.055,.159-.017*i,.163,C.bone,{rx:-.59,rz:.16*i-.12});}
      add(head,box,-.101,.022,.097,.024,.022,.012,C.beige,{rz:-.41});
    } else {
      add(head,ball,0,.169,-.015,.262,.159,.25,0x322923);
      add(head,box,0,.127,.137,.25,.027,.037,C.sea);
      add(head,box,-.136,.065,.012,.021,.067,.076,C.silver);
    }
    const waves=amp=>[[0,0,0],[amp,0,0],[0,0,0],[-amp,0,0],[0,0,0]];
    m.clips.push({name:'Walk',times:[0,.25,.5,.75,1],tracks:[
      [legs[0],'rotation',waves(.43)],[legs[1],'rotation',waves(-.43)],
      [arms[0],'rotation',waves(-.28)],[arms[1],'rotation',waves(.28)]]});
    m.clips.push({name:'Consult',times:[0,.6,1.2,1.8,2.4],tracks:[
      [head,'rotation',[[0,0,0],[.08,-.12,.015],[.09,-.18,.02],[.03,-.08,0],[0,0,0]]],
      [arms[1],'rotation',[[0,0,0],[-.27,0,-.07],[-.52,0,-.09],[-.27,0,-.07],[0,0,0]]]]});
  };
}
model('valechtunic','characters/valech-civilian.glb','Valech civilian command prototype',character(true));
model('line-officer','characters/line-officer.glb','Relay watch officer',character(false));

model('measured-horizon','ships/measured-horizon.glb','Measured Horizon relay flagship',({m,root,b,c,s})=>{
  // A split ring cargo spine with a raised offset conning house, not an arrowhead or carrier wedge.
  b(0,0,2,18,12,163,C.dark);
  b(-5,9,-35,19,11,43,C.beige,{ry:.02});
  b(-9,13,-55,13,4,20,C.sea);
  b(-10,14,-62,11,.9,1.2,C.cool,{glow:true});
  for(const side of [-1,1]){
    b(side*19,0,5,11,10,150,C.slate);
    b(side*22,0,45,12,14,69,C.sea);
    b(side*24,-1,-43,13,12,39,C.silver);
    b(side*23,6,-58,13,2,9,C.amber);
    for(let k=0;k<7;k++) {
      const z=-53+k*17;
      b(side*25.7,1,z,.45,4.3,11,k%3?C.charcoal:C.amber);
      b(side*26.05,1.5,z,.2,.7,5,C.cool,{glow:true});
    }
    for(const z of [-52,-14,24,59]){
      b(side*12.5,0,z,26,4.4,3,C.copper);
      b(side*13,3,z,21,1.2,4,C.silver,{rz:side*.13});
    }
    c(side*22,0,75,13,14,13,C.charcoal,{rx:Math.PI/2});
    c(side*22,0,82.2,9,.8,9,C.cool,{rx:Math.PI/2,glow:true});
  }
  for(const z of [-18,27]) m.add(root,archring(17,1.2),0,1,z,1,1,.8,C.silver);
  pipe(m,root,[-12,13,-41],[-16,23,-37],.6,C.dark);
  pipe(m,root,[-16,23,-37],[-16,23,-19],.45,C.silver);
  b(0,0,-87,8,6,5,C.beige);
  b(0,-5,71,12,2,23,C.amber);
});

model('horizon-bridge','interiors/horizon-bridge.glb','Relay command bridge',({m,root,b,c})=>{
  b(0,-.15,0,20,.3,16,C.dark);
  for(const x of [-9.82,9.82]){
    b(x,2.35,0,.36,4.7,16,C.slate);
    b(x*.995,3.66,0,.16,.105,14.8,C.warm,{glow:true});
    for(const z of [-6,-3,0,3,6]) {
      b(x*.966,1.62,z,.343,3.25,.24,C.dark,{rx:.11});
      b(x*.941,2.45,z,.12,.68,1.12,C.sea);
    }
  }
  b(0,4.78,0,20,.2,16,C.charcoal);
  for(const z of [-6,-3,0,3,6]){
    b(0,4.6,z,20,.23,.35,C.dark);
    for(const x of [-4.9,4.9])b(x,4.42,z,1.3,.095,.22,C.warm,{glow:true});
  }
  // Wide open forward viewing aperture, framed with a cantilevered metal sill.
  b(0,.46,-7.88,20,.92,.24,C.slate);
  b(0,4.38,-7.88,20,.64,.24,C.slate);
  for(const x of [-9.5,-5.4,0,5.4,9.5]){
    b(x,2.47,-7.89,.29,3.14,.24,C.slate,{rz:x*.009});
    b(x*.98,2.74,-7.75,.055,2.2,.04,C.cool,{glow:true});
  }
  for(const x of [-5.7,5.7])b(x,2.35,7.88,8.6,4.7,.24,C.slate);
  b(0,4,7.85,3,1.3,.25,C.dark);
  for(const x of [-1.58,1.58])b(x,1.56,7.8,.14,3.05,.16,C.warm,{glow:true});
  for(const x of [-6.2,6.2])for(const z of [-5.6,-2.4]){
    b(x,.41,z,2.5,.82,.94,C.dark,{ry:x<0?.18:-.18});
    b(x,.86,z,2.65,.17,1.19,C.silver,{ry:x<0?.18:-.18});
    b(x,1.05,z-.29,1.88,.45,.08,C.glass,{rx:-.37,ry:x<0?.18:-.18});
    b(x,1.15,z-.24,.95,.05,.024,C.cool,{glow:true});
    b(x-.64,.943,z-.26,.16,.05,.031,C.warm,{glow:true});
  }
  b(0,.498,-1.7,3.8,.99,1.85,C.slate);
  b(0,1.037,-1.7,4,.12,2.1,C.silver);
  b(0,1.112,-1.7,2.9,.045,1.3,C.glass);
  for(const x of [-1.25,-.68,0,.6,1.2])b(x,1.14,-1.72,.033,.018,.86,C.cool,{glow:true});
  for(const x of [-2.15,2.15])b(x,.01,3,.072,.018,8.1,C.amber);
  for(const z of [3.9,-4.2])for(const x of [-7.2,7.2]) {
    b(x,.39,z,1.45,.78,1.03,C.beige);
    b(x,.79,z,1.55,.035,1.14,C.slate);
    b(x,.87,z+.2,.38,.123,.55,C.sea);
  }
});
model('exchange-storefront','buildings/exchange-storefront.glb','Exchange storefront bay',({m,root,b,c})=>{
  b(0,2.1,-.48,8.8,4.2,.8,C.beige);
  b(0,.18,0,9,.36,2.6,C.dark);
  b(0,4.25,-.31,9.2,.32,1.7,C.slate);
  for(const x of [-4.12,-1.47,1.47,4.12])b(x,2.2,.028,.24,3.8,.28,C.slate);
  for(const x of [-2.82,2.82]){
    b(x,1.92,.19,2.33,2.0,.075,C.visor);
    b(x,2.77,.24,2.21,.045,.035,C.warm,{glow:true});
    b(x,.86,.24,2.28,.13,.175,C.copper);
    for(const u of [-.62,0,.62])b(x+u,1.67,.281,.25,.47,.078,C.amber,{rz:u*.17});
  }
  b(0,1.83,.15,2.52,2.89,.09,C.sea);
  b(-.02,1.75,.213,.057,2.5,.08,C.charcoal);
  b(.256,1.64,.255,.105,.36,.068,C.silver);
  b(0,3.33,.66,9.02,.2,1.83,C.amber,{rx:.09});
  b(0,3.82,.35,3.8,.65,.27,C.dark);
  for(const [x,w] of [[-1.44,.24],[-1.05,.35],[-.64,.12],[-.43,.15],[-.05,.46],[.45,.34],[.98,.47],[1.48,.19]])
    b(x,3.81,.51,w,.11,.021,C.cool,{glow:true});
  pipe(m,root,[-4.18,3.41,.25],[-4.18,3.26,1.3],.05,C.silver);
  pipe(m,root,[4.18,3.41,.25],[4.18,3.26,1.3],.05,C.silver);
});
model('relay-courier','ships/relay-courier.glb','Relay courier',({m,root,b,c})=>{
  b(0,0,.14,2.1,.91,5.2,C.beige);
  b(.12,.57,-.92,1.7,.65,2.08,C.glass,{rx:.17});
  b(0,.14,-2.91,1.33,.75,1.31,C.sea,{rx:-.12});
  b(-.38,.52,1.63,.52,.19,1.32,C.amber);
  for(const side of [-1,1]) {
    b(side*1.48,-.14,.62,1.48,.33,3.25,C.slate,{ry:side*.24});
    b(side*2.14,-.13,.67,.67,.62,2.51,C.sea,{ry:side*.08});
    b(side*2.14,-.14,1.95,.49,.37,.09,C.cool,{glow:true});
    b(side*.92,-.39,-.61,.16,.14,2.47,C.rubber);
  }
  b(0,.065,2.81,1.19,.46,.09,C.cool,{glow:true});
  pipe(m,root,[-.56,.72,.86],[-.72,1.21,1.5],.044,C.dark);
});
model('terrace-runabout','vehicles/terrace-runabout.glb','Terrace utility runabout',({m,root,b,c})=>{
  b(0,.65,.13,1.89,.44,3.86,C.sea);
  b(0,.95,-.65,1.62,.31,1.41,C.amber,{rx:.08});
  b(0,1.47,.42,1.68,.16,1.98,C.slate);
  b(0,1.27,-.43,1.54,.42,.085,C.glass,{rx:.46});
  b(0,1.27,1.28,1.52,.41,.07,C.glass,{rx:-.38});
  for(const x of [-.77,.77]) {
    for(const z of [-.4,1.27]) b(x,1.27,z,.055,.48,.07,C.slate);
    b(x,.89,.17,.055,.19,.64,C.rubber);
    b(x,.86,-1.54,.3,.08,.065,C.warm,{glow:true});
  }
  for(const x of [-.9,.9])for(const z of [-1.28,1.28]){
    c(x,.404,z,.82,.27,.82,C.rubber,{rz:Math.PI/2});
    c(x*1.165,.404,z,.43,.065,.43,C.slate,{rz:Math.PI/2});
  }
  b(0,.68,2.11,1.5,.12,.105,C.red,{glow:true});
});
model('kharuun-wind-ledge','environments/kharuun-wind-ledge.glb','Kharuun wind-cut ledge',({m,root,b,s})=>{
  const stone=(x,y,z,w,h,d,col,rx,ry,rz)=>m.add(root,ico,x,y,z,w,h,d,col,{rx,ry,rz});
  const rings=[[0,.48,0,6.4,1.18,4.0,0x704e3e],[.71,1.0,-.14,5.13,.84,3.54,0x98664a],[1.16,1.45,-.53,4.22,.75,3.02,0xc18758],
    [1.43,1.84,-.66,3.55,.69,2.5,0xae7149],[1.65,2.16,-.71,2.79,.63,2.12,0xc59263],[1.9,2.45,-.81,2.32,.52,1.88,0xb57751]];
  rings.forEach((r,i)=>stone(...r,.13,i*.088,.037*i));
  for(let i=0;i<17;i++){
    const a=i*2.399963,x=Math.cos(a)*(2.7+i*.081),z=Math.sin(a)*(1.65+i*.074);
    stone(x,.09+i%3*.029,z,.34+i%5*.14,.19+i%4*.085,.31+i%4*.138,i%2?0x9d654b:0xbe8c60,.3,i*.4,.18);
  }
});
model('witness-terminal','props/witness-terminal.glb','Quiet Works witness terminal',({m,root,b})=>{
  b(0,.098,0,.65,.196,.48,C.slate);
  b(0,.43,-.07,.27,.66,.23,C.dark);
  b(0,.78,.006,.64,.235,.51,C.silver,{rx:-.25});
  b(0,.903,.024,.52,.019,.34,C.glass,{rx:-.25});
  for(let i=0;i<3;i++) b(-.065,.914+i*.013,.13-i*.06,.29-i*.048,.009,.014,C.cool,{glow:true});
  b(.214,.91,-.04,.08,.031,.06,C.warm,{glow:true});
});
