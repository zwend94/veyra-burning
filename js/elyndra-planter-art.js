// Existing Elyndra foliage recipes, fitted to the original coastal planters.
// Reuse actual regional leaf silhouettes and colour ramps; append into the
// existing native village lit batch (not a new asset, draw, or scene group).
import {THREE} from './core.js';
import {makeNatural} from './natural-kit.js';
import {habitat} from './natural-habitats.js';
const species=habitat('elyndra').plant;
const positions=[[-.73,.05,'swordfern',1.04],[.73,.05,'swordfern',.95],[0,-.33,'tidereed',1.17]];
export function dressReefPlanter(k,x,Y,z,seed){
 for(const [dx,dz,id,height]of positions){
  const recipe=species[id],g=makeNatural('plant',recipe,seed++,1,1),p=g.attributes.position.array,c=g.attributes.color.array,b=g.boundingBox;
  const size=b.getSize(new THREE.Vector3()),centre=b.getCenter(new THREE.Vector3());
  // Fit each existing blade mesh within its original 3.1m x2m planter
  // and preserve the visual height of the old leaves, not collision.
  const scale=Math.min(height/size.y,.94/size.x,.75/size.z);
  // Quantised per-face colour averages preserve the original regional
  // palette and leaf highlights in the existing flat native Kit renderer.
  const bins=new Map();
  for(let i=0;i<p.length;i+=9){
   const rgb=[0,1,2].map(j=>Math.round(36*(c[i+j]+c[i+j+3]+c[i+j+6])/3)/36),key=rgb.join('|');
   const entry=bins.get(key)||{rgb,verts:[]};if(!bins.has(key))bins.set(key,entry);
   for(let j=0;j<9;j++)entry.verts.push(p[i+j]);
  }
  for(const {rgb,verts}of bins.values()){
   const piece=new THREE.BufferGeometry();piece.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
   k.add(piece,new THREE.Color().setRGB(...rgb),x+dx-centre.x*scale,Y+.60-b.min.y*scale,z+dz-centre.z*scale,scale,scale,scale,{flat:true});
   piece.dispose();
  }
  g.dispose();
 }
}
