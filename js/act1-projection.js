// Local, original, non-targetable in-engine projection. One bounded actor
// plus its private hologram rings; no shared model/material is mutated.
import { THREE, V3 } from './core.js';
import { makePerson, animatePerson, setHeroBlade, disposeHeroBlade } from './people.js';
import { FORM_BY_ID } from './stillblade-forms.js';
import { MALEK_LOOK } from './act1-canon.js';
import { roots } from './world.js';

export const MALEK_CUE='veyra.act1.malek.audience';
export const MALEK_LINES=Object.freeze([
  Object.freeze(['Lord Malek','Before the count was made law, the weather decided which households went without. I grew up hearing the names of people who never came back to fill the empty column.','Hear him out']),
  Object.freeze(['Lord Malek','Renn asked for a receipt. Fen asked for obedience. Both mistook the instrument for the work. Valech in the Meter still asks for a second signature when the first is wrong. I respect the insistence, not every conclusion.','Ask what it costs']),
  Object.freeze(['Lord Malek','A choice with no consequences is not freedom. A city that cannot feed itself is not free either. Tell me what you will do with a place at the table.','Answer him']),
]);
export function malekFilm(at) {
  const point=(x,y,z)=>[at.x+x,at.y+y,at.z+z], shot=(a,b,look,fov)=>({from:point(...a),to:point(...b),look:point(...look),seconds:3,fov});
  return {id:MALEK_CUE,zone:'space',title:'A voice over the ledger',intro:'Incoming private Dominion communication',
    beats:MALEK_LINES.map(([who,line,action],i)=>({who,line,action,camera:i===0
      ?shot([-5,5.2,7],[-4,5.5,6],[0,5.0,0],38)
      :i===1?shot([-3.5,5.55,5.5],[-2.8,5.7,5],[0,5.45,0],34):shot([-4.6,5.2,6.6],[-5.4,5.4,7.8],[0,5.0,0],39)}))};
}
export function mountMalek(at, parent=roots.space) {
  if(!at||!parent)return null;
  const group=new THREE.Group(),rig=makePerson(MALEK_LOOK);
  group.name='act1-malek-projection';group.position.copy(at);
  rig.userData.hologram={color:0xd8edff,opacity:.94}; // read when the streamed figure arrives
  rig.name='lord-malek';rig.position.y=4.0;rig.rotation.y=0;
  setHeroBlade(rig,FORM_BY_ID.bolster,MALEK_LOOK.blade);
  const project=new THREE.MeshBasicMaterial({vertexColors:true,color:0xd8edff,transparent:true,opacity:.94,depthWrite:false});
  // Only the actor's body material is replaced: the original amber stillblade
  // preserves its cached energy material and dynamic-trail ownership.
  const bladeMeshes=new Set(),blade=rig.userData.j.blade;blade.visible=true;blade.userData.setOn(1);blade.traverse(m=>bladeMeshes.add(m));
  rig.traverse(m=>{if(m.isMesh && !bladeMeshes.has(m) && m.material?.vertexColors){m.material=project;m.castShadow=false;m.receiveShadow=false;}});
  group.add(rig);
  const ringGeo=new THREE.RingGeometry(.8,1.0,32),ringMat=new THREE.MeshBasicMaterial({color:0x92d8f6,opacity:.65,transparent:true,side:THREE.DoubleSide,depthWrite:false});
  for(const y of [3.85,3.98]){const ring=new THREE.Mesh(ringGeo,ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=y;group.add(ring);}
  parent.add(group);let gone=false;
  const update=(dt=0)=>{if(!gone)animatePerson(rig,{speed:0,talk:1,blade:1,bladeForm:'bolster'},dt);};
  update();
  return {group,rig,update,remove(){if(gone)return;gone=true;group.removeFromParent();disposeHeroBlade(rig);if(rig.userData.cloth)rig.userData.j.hips.children[0]?.geometry?.dispose();project.dispose();ringGeo.dispose();ringMat.dispose();}};
}
