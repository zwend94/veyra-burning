// Original fictional forged Stillblade appearance. One bounded shared asset
// used by the Hollow display, the present-day Common Frame and its preview.
// Local axis and attachment match the existing ribbon rig (+Z, grip at origin).
// Only gameplay's existing trail is instance-owned; the metal, leather,
// inlay and small procedural finish map are shared for the life of the game.
import { THREE, Kit } from './core.js';

export const FORGED_STILLBLADE = 'forged-stillblade-v1';
export const FORGED_LENGTH = 1.1;
const START=.1, END=START+FORGED_LENGTH, PI=Math.PI;
let cached;
const hueMaterials=new Map();
const palette=[0xffb347,0x22e8ff,0x39ff14,0xff2020,0x2f8cff,0xb44cff,0xdfe6ff,0x00b894];
const safeHue=c=>palette.includes(c)?c:0x39ff14;

// A conservative textured PBR finish: tiny longitudinal brushing and restrained
// patina. There is no external asset, network request, or per-instance bitmap.
function finishMap(){
  const n=64,a=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const h=((x*73+19)^((x*x+31)*17))&31, grain=((x*13+y*7)^((x+5)*(y+11)))&7;
    const scuff=(x*19+y*37)%131===0?22:0;
    const v=Math.min(242,152+h*2+grain*2+scuff),i=(y*n+x)*4;
    a[i]=a[i+1]=a[i+2]=v;a[i+3]=255;
  }
  const t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat);t.name='Stillblade brushed-steel roughness';t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;return t;
}
// Faceted, pointed body: the broad faces have a shallow fuller recessed
// between ridges while the polished facets narrow towards the luminous edge.
function bodyGeometry(){
  const rings=[[START,.052,.0115],[.16,.053,.0118],[.28,.052,.0112],[.78,.039,.0090],[1.04,.029,.0070],[1.153,.014,.0040],[END,.0004,.0004]];
  const cross=[[-1,0],[-.76,.64],[-.35,1],[-.17,.5],[.17,.5],[.35,1],[.76,.64],[1,0],[.76,-.64],[.35,-1],[.17,-.5],[-.17,-.5],[-.35,-1],[-.76,-.64]];
  const p=[],uv=[],colors=[];
  const shades=[.91,.71,.59,.45,.59,.71,.91,.91,.71,.59,.45,.59,.71,.91];
  const vertex=(r,i,shade)=>{
    const [z,w,t]=rings[r],[y,x]=cross[i];
    p.push(x*t,y*w,z);uv.push((y+1)/2,(z-START)/FORGED_LENGTH);colors.push(shade,shade,shade);
  };
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<cross.length;i++){
    const j=(i+1)%cross.length,k=shades[i];
    vertex(r,i,k);vertex(r+1,i,k);vertex(r,j,k);
    vertex(r,j,k);vertex(r+1,i,k);vertex(r+1,j,k);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.name='Forged blade, bevel and fuller';return g;
}
function accentGeometry(){
  // A very fine double-face inlay leaves the metal legible. Old Hush swing
  // trails are still emitted by the actual rig, not this static sword model.
  const p=[],v=(x,y,z)=>p.push(x,y,z);
  for(const x of [-.0062,.0062]){
    for(const [z0,z1,h] of [[.19,.49,.0022],[.51,.85,.00185],[.87,1.01,.0014]]){
      const a=x,b=x*.75;v(a,-h,z0);v(b,-h,z1);v(a,h,z0);v(a,h,z0);v(b,-h,z1);v(b,h,z1);
      // Back side already has its own face; material is DoubleSide.
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();g.name='Stillblade etched Hush inlay';return g;
}
function geometry(){
  if(cached)return cached;
  const finish=finishMap();
  const bladeMat=new THREE.MeshStandardMaterial({color:0xc8d2d7,vertexColors:true,metalness:.9,roughness:.45,roughnessMap:finish,envMapIntensity:1.15,side:THREE.DoubleSide});
  bladeMat.name='Brushed forged steel';
  const steelMat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.76,roughness:.32,envMapIntensity:1.1});
  const leatherMat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.03,roughness:.82});
  const bronzeMat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.74,roughness:.39,envMapIntensity:1.05});
  const metal=new Kit(),leather=new Kit(),bronze=new Kit(),o={flat:true};
  const axis={rx:PI/2,seg:10,flat:true};
  // Layered guard, tapered quillons turned toward the point, collared grip
  // and sculpted eight-sided ornamental pommel. Existing hand anchor fits.
  metal.cyl(0,0,.075,.028,.032,.049,0x8c969b,axis);
  metal.sph(0,0,.078,.052,.14,.04,0xa8b2b6,o);
  for(const s of [-1,1]){
    metal.cyl(0,s*.064,.084,.009,.019,.076,0xa5b0b7,{rz:s*.12,seg:10,flat:true});
    metal.sph(0,s*.112,.101,.024,.04,.034,0xb2bdbd,o);
    bronze.cyl(0,s*.083,.091,.012,.012,.013,0xb08b54,{rz:s*.12,seg:10,flat:true});
  }
  metal.cyl(0,0,-.147,.022,.032,.042,0x8c999d,{rx:PI/2,seg:8,flat:true});
  metal.sph(0,0,-.176,.049,.046,.047,0xa5b0b7,o);
  metal.cyl(0,0,-.163,.031,.031,.012,0x66747b,{rx:PI/2,seg:8,flat:true});
  // Tactile leather wrapping and small inlaid rings use one material each.
  leather.cyl(0,0,-.036,.018,.020,.171,0x30231e,{rx:PI/2,seg:12,flat:true});
  for(let i=0;i<9;i++)leather.tor(0,0,-.108+i*.019,.019,.0024, i%2?0x5b4133:0x443127,{rs:5,seg:12,flat:true});
  for(const z of [-.126,.046,.057,-.153,-.183])bronze.tor(0,0,z,.022,.003,0xc19853,{rs:5,seg:12,flat:true});
  bronze.cyl(0,0,-.181,.011,.018,.012,0xcea45c,{rx:PI/2,seg:8,flat:true});
  const batch=(kit,mat,name)=>{const mesh=kit.build({mat,cast:false}).userData.lit;mesh.geometry.name=name;return {geometry:mesh.geometry,material:mesh.material};};
  cached={blade:{geometry:bodyGeometry(),material:bladeMat},guard:batch(metal,steelMat,'Forged crossguard and pommel'),grip:batch(leather,leatherMat,'Leather wrapped grip'),trim:batch(bronze,bronzeMat,'Inlaid metal fittings'),accent:accentGeometry()};
  return cached;
}
function hueMaterial(color){
  const id=safeHue(color);let mat=hueMaterials.get(id);
  if(!mat){mat=new THREE.MeshBasicMaterial({color:id,side:THREE.DoubleSide});mat.name='Subtle Hush inlay';hueMaterials.set(id,mat);}
  return mat;
}
export function makeForgedStillblade({color=0x39ff14}={}){
  const shared=geometry(),g=new THREE.Group(),rib=new THREE.Group();
  g.name='Forged Stillblade';g.userData.asset=FORGED_STILLBLADE;g.userData.len=FORGED_LENGTH;
  const mesh=(source,name,parent)=>{const m=new THREE.Mesh(source.geometry,source.material);m.name=name;m.userData.stillbladePart=name;m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;};
  mesh(shared.guard,'Steel crossguard and pommel',g);mesh(shared.grip,'Wrapped leather grip',g);mesh(shared.trim,'Inlaid fittings',g);
  g.add(rib);rib.position.z=START;
  const blade=mesh(shared.blade,'Beveled blade and fuller',rib);blade.position.z=-START;
  const accent=mesh({geometry:shared.accent,material:hueMaterial(color)},'Hush inlay',rib);accent.position.z=-START;
  g.userData.setOn=k=>{k=Math.min(1,Math.max(0,Number(k)||0));g.userData.on=k;rib.visible=k>.001;rib.scale.z=Math.max(.001,k);g.userData.tip=START+FORGED_LENGTH*k;};
  g.userData.setOn(1);
  return g;
}
