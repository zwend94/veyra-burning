// Authored fictional orbital confrontation: only borrowed ship geometry and
// local cinematic movement, never live combat entities or campaign state.
import { THREE, V3 } from './core.js';
import { buildShip } from './ships.js';
export const BATTLE_SCRIPT = Object.freeze([
  {shot:'battle-open',who:'Kharuun · High orbit',line:'Above the relay, Malek’s Dominion patrol meets Kindling ships answering the civilian distress call. The relief convoy waits in the shadow of the crossing.',action:'Watch the confrontation'},
  {shot:'battle-cross',who:'Mara Tesk · Relief channel',line:'Kindling is here. The patrol has closed the passage; the convoy won’t leave the people on the ground. Ivo, the names are going through.',action:'Follow the receipt'},
  {shot:'battle-break',who:'Ivo Serrat · Private transmission',line:'The passage opens. Malek returns to the Dominion formation. No one agrees what tomorrow will bring. Tonight, the civilians have a voice.',action:'Watch the relief approach'},
].map(Object.freeze));
export const BATTLE_CAM = {
  'battle-open':{space:true,kharuun:true,travel:5.4,fov:43,from:[178,67,-180],to:[128,45,-170],at:[0,2,0]},
  'battle-cross':{space:true,kharuun:true,travel:4.4,fov:39,from:[-110,39,-126],to:[-66,28,-110],at:[0,0,4]},
  'battle-break':{space:true,kharuun:true,travel:5.5,fov:44,from:[-148,58,-161],to:[-102,44,-177],at:[0,2,8]},
};
export function mountOpeningBattle() {
  const group=new THREE.Group();group.name='kharuun-opening-confrontation';
  const ships=[
    ['halberd',[-37,4,15],4,.62,'dominion'], ['lancet',[-21,11,-18],1.7,.85,'dominion'],
    ['lancet',[-48,-6,-22],1.6,1.1,'dominion'], ['kestrel',[32,1,-3],2.6,-.8,'kindling'],
    ['finch',[48,6,19],1.6,-.8,'kindling'], ['finch',[12,-8,33],1.5,-.65,'kindling'],
  ].map(([type,p,s,y,side])=>{
    const m=buildShip(type);m.name=side+'-'+type;m.position.fromArray(p);m.scale.setScalar(s);m.rotation.y=y;group.add(m);
    return {m,anchor:V3(...p),yaw:y,side};
  });
  // Restrained fleeting light traces, a strictly render-only local effect.
  const geo=new THREE.BoxGeometry(.17,.17,9), mats=[0xb780ff,0xffb365].map(color=>new THREE.MeshBasicMaterial({color}));
  const streaks=Array.from({length:5},(_,i)=>{const m=new THREE.Mesh(geo,mats[i%2]);m.rotation.y=i%2?-.8:.8;group.add(m);return m;});
  return {group, update(shot,t,progress,reduced){
    const separation=shot==='battle-break'? 1:0;
    ships.forEach(({m,anchor,yaw,side},i)=>{
      const d=side==='dominion'?-1:1;m.position.copy(anchor);
      m.position.x+=d*(separation*(16+progress*14)+(1-progress)*8);
      m.position.z+=reduced?0:Math.sin(t*.78+i)*4;
      m.rotation.y=yaw+d*separation*.25;
    });
    streaks.forEach((m,i)=>{
      const k=reduced?.5:(t*.61+i*.21)%1;
      m.position.set((k-.5)*48,(i%3-1)*5,-12+i*8);
      m.visible=shot==='battle-cross' && (reduced || k<.76);
    });
  },dispose(){group.removeFromParent();group.clear();geo.dispose();mats.forEach(m=>m.dispose());}};
}
