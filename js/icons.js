// One small drawn mark per item subcategory, coloured by the rarity class of whatever holds it (currentColor). Pure DOM.
// For gear in one of the eight equipment families, a reproducible thumbnail is rendered from the same Kit model the
// rig and the Gear-tab preview use (equip-families.js via equipment-appearance.js's resolver), cached by look so a
// given item id is drawn once. Falls back to the flat glyph below wherever WebGL, or the item's family, is unavailable.
import {THREE,Kit,mats} from './core.js';
import {FAMILY_OF_SLOT,drawIcon} from './equip-families.js';
import {equipmentVisual} from './equipment-appearance.js';
let gl; // undefined: not tried; false: unavailable; object: ready
function thumbRenderer(){
 if(gl!==undefined)return gl;
 try{
  const canvas=document.createElement('canvas');
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setSize(96,96,false);
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff,0x302838,2.3));
  const key=new THREE.DirectionalLight(0xfff2da,1.7);key.position.set(2.2,3,2.4);scene.add(key);
  const fill=new THREE.DirectionalLight(0x8fc8ea,.8);fill.position.set(-2,1.4,-1.6);scene.add(fill);
  gl={renderer,scene,camera:new THREE.PerspectiveCamera(30,1,.02,10)};
 }catch{gl=false;}
 return gl;
}
const THUMBS=new Map();
function thumbnail(slot,p){
 if(THUMBS.has(p.key))return THUMBS.get(p.key);
 const r=thumbRenderer();let url=null;
 if(r)try{
  const k=new Kit();drawIcon(k,slot,p.variant,p.base,p.trim,p.glow);
  const group=k.build({mat:mats.lit,cast:false});r.scene.add(group);
  const box=new THREE.Box3().setFromObject(group),size=box.getSize(new THREE.Vector3()),centre=box.getCenter(new THREE.Vector3());
  const radius=Math.max(.05,size.length()/2);
  r.camera.position.set(centre.x+radius*1.5,centre.y+radius*1.1,centre.z+radius*1.9);
  r.camera.near=Math.max(.01,radius*.1);r.camera.far=radius*8;r.camera.updateProjectionMatrix();r.camera.lookAt(centre);
  r.renderer.clear();r.renderer.render(r.scene,r.camera);
  url=r.renderer.domElement.toDataURL('image/png');
  group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});group.removeFromParent();
 }catch{url=null;}
 THUMBS.set(p.key,url);return url;
}
const P = {
  stillblade: 'M4 20L15 9l4-6 2 2-6 4L4 20zM6 14l4 4', weapon: 'M3 8h16v4h-6l-2 7H7l2-7H3z', apparel: 'M8 4l4 3 4-3 5 4-3 3v10H6V11L3 8z', ship: 'M12 2l4 9 6 6-7-1-3 6-3-6-7 1 6-6z',
  medical: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', food: 'M3 11h18c0 6-4 9-9 9s-9-3-9-9zM8 8V4M12 8V3M16 8V4', drink: 'M6 4h12l-2 16H8zM7 10h10', utility: 'M8 2h8v4h2v15H6V6h2zM9 13h6',
  component: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', material: 'M4 16l4-10h8l4 10-8 4z', commodity: 'M3 7h18v13H3zM3 7l3-3h12l3 3M9 12h6', salvage: 'M12 3l2 3 4-1-1 4 4 3-4 2 1 5-5-2-2 4-3-4-4 2 1-5-3-3 4-2-1-4 4 1z',
  artifact: 'M12 2l7 7-7 13L5 9zM5 9h14', collectible: 'M12 3l3 6 6 1-4.500 4.500L18 21l-6-3-6 3 1.500-6.500L3 10l6-1z', trinket: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9v6M9 12h6', quest: 'M7 3h10v18l-5-4-5 4z', outfit: 'M9 4a3 3 0 006 0l6 4-3 4-2-1v10H8V11l-2 1-3-4z', module: 'M5 5h14v14H5zM9 9h6v6H9zM2 9h3M2 15h3M19 9h3M19 15h3M9 2v3M15 2v3M9 19v3M15 19v3',
};
// Original family glyphs for anatomical equipment; no external icon dependency.
const SLOT_GLYPHS={
 head:'M4 12a8 8 0 0116 0v6h-5l-3-2-3 2H4zM5 12h14M7 15h4M13 15h4',
 visor:'M3 10l4-3h10l4 3-2 5h-5l-2-2-2 2H5z',
 neck:'M5 3c1 8 4 11 7 13 3-2 6-5 7-13M9 17l3-3 3 3-3 4z',
 coat:'M8 3l4 3 4-3 5 5-4 4v9H7v-9L3 8zM12 6v15',
 hands:'M6 21L3 13l2-2 3 3V5a1.5 1.5 0 013 0v5V3a1.5 1.5 0 013 0v7V5a1.5 1.5 0 013 0v7l2-2 2 2-3 9z',
 legs:'M6 3h12l2 18h-6l-2-10-2 10H4zM6 7h12',
 boots:'M3 4h6v11l5 2v4H3zM15 4h6v17h-5v-6z',
 back:'M6 8h12l2 3v10H4V11zM8 8V5a4 4 0 018 0v3M7 13h10v5H7z',
 ring:'M12 8a7 7 0 100 14 7 7 0 000-14zM8 8l1-5h6l1 5',
 relic:'M12 2l6 6-6 14L6 8zM6 8h12M9 8l3 14 3-14',
 charm:'M6 4l6 4 6-4M12 8v3M9 12h6v8H9z',
 utility:'M5 2h14v19H5zM7 5h10v8H7zM9 9l3-2 3 2M9 17h6',
 offhand:'M4 5h16v14l-8 3-8-3zM7 8h10v7H7z',
 frame:'M5 21L17 3l2 2L7 22zM5 15l5 4',
 blade:'M12 2l5 6-5 14L7 8zM7 8h10',
 grip:'M9 2h6v20H9zM9 5h6M9 9h6M9 13h6M9 17h6'
};
export function icon(def) {
  const slot=def?.kind==='gear'?def.slot:null,family=slot&&FAMILY_OF_SLOT[slot];
  if(family){
   const p=equipmentVisual({id:def.id,rarity:def.rarity||0,uid:0},slot,def),url=p&&thumbnail(slot,p);
   if(url){const span=document.createElement('span');span.className='ico ico-equip';span.setAttribute('aria-hidden','true');span.style.backgroundImage=`url(${url})`;return span;}
  }
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ico'); svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', (def?.kind==='gear'&&SLOT_GLYPHS[def.slot])||P[def?.kind === 'module' ? 'module' : def?.sub] || P.material); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.6'); path.setAttribute('stroke-linejoin', 'round'); path.setAttribute('stroke-linecap', 'round');
  svg.appendChild(path); return svg;
}
