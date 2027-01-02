// The one writer for the repository's GLB profile (js/asset-library.js reads it).
// Default output is position, normal and float vertex colour. `lean` output leaves
// normals out, so faces shade flat and share vertices, and stores colour as
// normalised 16-bit: under half the bytes for hard-surface models.
import * as T from '../js/vendor/three/build/three.module.min.js';
export const MATTE=0,GLOW=1,METAL=2;
// Workshop palette shared by every library model.
export const C={slate:0x536272, dark:0x28363f, charcoal:0x1b272b, silver:0x8da3a3, beige:0xd3c4aa, rubber:0x242f2e,
  amber:0xb27f4e, copper:0x855f44, sea:0x527c78, glass:0x255869, visor:0x213438, sand:0xae784a, pale:0xcaa777,
  skin:0x926348, bone:0xb69867, ink:0x211b1b, lip:0x6c453d, warm:0xffba64, cool:0x8edadd, red:0xc3664f};
const pos=new T.Vector3(),nor=new T.Vector3(),rot=new T.Quaternion(),euler=new T.Euler(),matrix=new T.Matrix4(),nmat=new T.Matrix3();
// `shortColour` keeps normals (smooth shading) but stores colour the lean way.
export function make(name,{lean=false,shortColour=false}={}) {
  const nodes=[],geom=[],clips=[];
  function group(label,origin=[0,0,0],parent=null) {
    const i=nodes.length;nodes.push({name:label,translation:origin,children:[]});geom.push([[],[],[]]);if(parent!=null)nodes[parent].children.push(i);return i;
  }
  function add(i,g,x,y,z,w,h,d,color,{rx=0,ry=0,rz=0,glow=false,metal=false}={}){
    rot.setFromEuler(euler.set(rx,ry,rz));matrix.compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d));nmat.getNormalMatrix(matrix);
    const P=g.getAttribute('position'),N=g.getAttribute('normal'),I=g.getIndex(),dest=geom[i][glow?GLOW:metal?METAL:MATTE];
    // `color` is a hex, or (x,y,z) => hex for colour painted across the shape.
    const paint=typeof color==='function',flat=paint?null:new T.Color(color);
    for(let k=0;k<(I?I.count:P.count);k++){
      const j=I?I.getX(k):k;pos.fromBufferAttribute(P,j).applyMatrix4(matrix);nor.fromBufferAttribute(N,j).applyMatrix3(nmat).normalize();
      const col=flat??new T.Color(color(pos.x,pos.y,pos.z));
      dest.push([pos.x,pos.y,pos.z,nor.x,nor.y,nor.z,col.r,col.g,col.b]);
    }
  }
  // p: three points; colours: one linear [r,g,b] per corner; bucket: MATTE, GLOW or METAL.
  function tri(i,p,colours,bucket=MATTE){
    const u=p[1].map((v,k)=>v-p[0][k]),w=p[2].map((v,k)=>v-p[0][k]);
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],len=Math.hypot(...n);
    if(len<1e-10)return;
    for(let k=0;k<3;k++)geom[i][bucket].push([...p[k],n[0]/len,n[1]/len,n[2]/len,...colours[k]]);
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
        for(const v of verts){const id=(lean?[...v.slice(0,3),...v.slice(6,9)]:v).map(f=>Math.round(f*1e5)).join(',');let j=registry.get(id);if(j==null){j=unique.length;registry.set(id,j);unique.push(v);}indices.push(j);}
        if(unique.length>65535)throw Error('split asset primitive');
        const P=unique.flatMap(v=>v.slice(0,3)),N=unique.flatMap(v=>v.slice(3,6)),RGB=unique.flatMap(v=>v.slice(6,9));
        const attributes={POSITION:accessor(P,3,'VEC3',5126,34962,true)};
        if(!lean)attributes.NORMAL=accessor(N,3,'VEC3',5126,34962);
        if(lean||shortColour){
          const c=unique.flatMap(v=>[...v.slice(6,9).map(x=>Math.round(Math.max(0,Math.min(1,x))*65535)),65535]);
          attributes.COLOR_0=accessor(c,4,'VEC4',5123,34962);accessors.at(-1).normalized=true;
        }else attributes.COLOR_0=accessor(RGB,3,'VEC3',5126,34962);
        primitives.push({attributes,indices:accessor(indices,1,'SCALAR',5123,34963),material});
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
    const matte={name:'Workshop matte',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:.08,roughnessFactor:.74}};
    const glow={name:'Screen and strip glow',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.85},extensions:{KHR_materials_unlit:{}}};
    const metal={name:'Brushed metal',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:.55,roughnessFactor:.38}};
    const uses=m=>meshes.some(x=>x.primitives.some(p=>p.material===m));
    const materials=uses(METAL)?[matte,glow,metal]:uses(GLOW)?[matte,glow]:[matte];
    const b=Buffer.concat(bin),json={asset:{version:'2.0',generator:'Veyra workshop procedural asset profiles'},scene:0,
      scenes:[{name,nodes:[0]}],nodes,meshes,materials,...(materials.length>1?{extensionsUsed:['KHR_materials_unlit']}:{}),
      accessors,bufferViews:views,buffers:[{byteLength:b.length}],...(animations.length?{animations}:{})};
    const j=Buffer.from(JSON.stringify(json));const jp=Buffer.alloc((4-j.length%4)%4,32),bp=Buffer.alloc((4-b.length%4)%4);
    const header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);
    header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+j.length+jp.length+b.length+bp.length,8);
    jh.writeUInt32LE(j.length+jp.length);jh.write('JSON',4);bh.writeUInt32LE(b.length+bp.length);bh.write('BIN\0',4);
    return Buffer.concat([header,jh,j,jp,bh,b,bp]);
  }
  return {group,add,tri,encode,clips};
}
