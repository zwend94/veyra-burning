// Live Three.js hero silhouette driven by the same rig/appearance resolver.
// Only one secondary context, rendered on the Gear tab; disposed on exit.
import {THREE,G} from './core.js';
import {makePerson,animatePerson,LOOKS,setHeroBlade,disposeHeroBlade} from './people.js';
import {syncEquipmentAppearance,disposeEquipment} from './equipment-appearance.js';
import {P} from './player.js';
import * as R from './rpg.js';
export function createEquipmentPreview(){
 const box=document.createElement('div');box.className='gear-preview';const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-label','Live equipped character, drag or use arrow buttons to rotate');canvas.tabIndex=0;box.append(canvas);
 const note=document.createElement('span');note.className='preview-tip';note.textContent='Drag to rotate';box.append(note);
 let renderer;try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});}catch{note.textContent='3D preview unavailable on this device. Equipment still works.';return {element:box,sync(){},dispose(){}};}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.1));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,15);
 camera.position.set(0,1.05,3.35);camera.lookAt(0,.94,0);scene.add(new THREE.HemisphereLight(0xdbeeff,0x393040,2.0));
 for(const [x,y,z,col,intensity] of [[2,3,2,0xefd0af,2.0],[-2,2,-1,0x80c8dc,1.1]]){const l=new THREE.DirectionalLight(col,intensity);l.position.set(x,y,z);scene.add(l);}
 const hero=makePerson({...LOOKS.hero,...(P.rig?.userData.look||{}),blade:true});scene.add(hero);
 let yaw=.22,raf=0,last=0,w=0,h=0,closed=false,drag=null,rev=-1,bladeKey='';
 function syncData(){
  if(closed)return;
  const form=R.currentBladeForm(),color=R.currentBladeColor().color,key=form.id+':'+color;
  if(key!==bladeKey){setHeroBlade(hero,form,color);bladeKey=key;}
  if(rev!==R.equipmentRevision()){syncEquipmentAppearance(hero,R.equippedItem,id=>R.ITEMS[id]);rev=R.equipmentRevision();}
 }
 const rotate=d=>{yaw+=d;hero.rotation.y=yaw;render(performance.now(),true);};
 const down=e=>{drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture?.(e.pointerId);};
 const move=e=>{if(drag?.id!==e.pointerId)return;rotate((e.clientX-drag.x)*.012);drag.x=e.clientX;};
 const up=e=>{if(drag?.id===e.pointerId)drag=null;};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 for(const [label,d] of [['Rotate left',-.4],['Rotate right',.4]]){const b=document.createElement('button');b.type='button';b.className='btn small gear-rotate';b.textContent=label;b.onclick=()=>rotate(d);box.append(b);}
 function render(t,force=false){
  if(closed||!box.isConnected||(!force&&t-last<66))return;
  const r=canvas.getBoundingClientRect(),nw=Math.max(1,Math.round(r.width)),nh=Math.max(1,Math.round(r.height));
  if(nw===1||nh===1)return;
  if(nw!==w||nh!==h){w=nw;h=nh;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  syncData();const dt=last?Math.min(.06,(t-last)/1000):.016;last=t;
  hero.rotation.y=yaw;animatePerson(hero,{blade:GatedBlade()?1:0,aim:0,speed:0},dt);
  const j=hero.userData.j;if(j.blade)j.blade.visible=GatedBlade();if(j.bladeOff)j.bladeOff.visible=GatedBlade();
  if(j.gun)j.gun.visible=!GatedBlade()&&!!R.equippedItem('mainhand');
  renderer.render(scene,camera);
  canvas.dataset.equipment=Object.keys(hero.userData.equipment||{}).join(',');
  canvas.dataset.yaw=yaw.toFixed(3);canvas.dataset.frames=String((+canvas.dataset.frames||0)+1);
 }
 const GatedBlade=()=>!!G.flags.blade&&(!!R.equippedItem('frame')||!!R.equippedItem('blade'));
 function loop(t){if(closed)return;raf=requestAnimationFrame(loop);render(t);}
 const sync=()=>{syncData();render(performance.now(),true);};
 syncData();raf=requestAnimationFrame(loop);
 return {element:box,sync,dispose(){if(closed)return;closed=true;cancelAnimationFrame(raf);disposeEquipment(hero);disposeHeroBlade(hero);if(hero.userData.cloth)hero.userData.j.hips.children[0].geometry.dispose();hero.removeFromParent();renderer.dispose();renderer.forceContextLoss();box.remove();}};
}
