// Original calling checkpoint receipts. Only a dialogue's completed callback
// writes a bit; a resumed old hstep4 already has the existing mission's
// authority to reveal the blade and does not fabricate earlier echo records.
import { THREE } from './core.js';
import { makeForgedStillblade } from './stillblade-sword.js';
export const ECHO_FLAG='hollowEchoMask',ECHO_ALL=7,REVEAL_SECONDS=.72;
export function echoMask(flags){
  const n=flags?.[ECHO_FLAG];return Number.isInteger(n)&&n>=0&&n<=ECHO_ALL?n:0;
}
export const heardEcho=(flags,i)=>Number.isInteger(i)&&i>=0&&i<3&&!!(echoMask(flags)&(1<<i));
export const echoCount=flags=>[0,1,2].filter(i=>heardEcho(flags,i)).length;
export function finishEcho(flags,i){
  if(!flags||!Number.isInteger(i)||i<0||i>2||heardEcho(flags,i))return false;
  flags[ECHO_FLAG]=echoMask(flags)|(1<<i);return true;
}
// The world model shares the actual hand/preview asset. The plinth never
// permanently owns it: bag.clear() removes this display on completion,
// death/checkpoint restart or a new run. No shared material is disposed.
export function mountStillbladeReveal(parent,point){
  const model=makeForgedStillblade({color:0x39ff14});
  model.name='Hollow Stillblade reveal';model.position.copy(point);
  // Ceremonial diagonal: the hilt rests just above the wide plinth, the
  // point rises visibly across it, and the broad steel faces the nave.
  // The nave opens from +Z and the final ordinary echo approaches from
  // +X/+Z. Orient the blade's broad face toward both, rather than showing
  // its edge across the plinth. The hilt is grounded on the upper stone.
  model.position.y+=.215;model.position.x-=.32;model.position.z+=.35;
  const broad=new THREE.Vector3(1,0,1).normalize(),axis=new THREE.Vector3(.55,.63,-.55).normalize();
  const width=new THREE.Vector3().crossVectors(axis,broad).normalize();
  model.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(broad,width,axis));parent.add(model);
  let elapsed=0,removed=false;
  const render=()=>{
    const t=Math.min(1,elapsed/REVEAL_SECONDS),smooth=t*t*(3-2*t);
    model.userData.setOn(smooth);model.scale.setScalar(.93+.07*smooth);
    return t>=1;
  };
  render();
  return {model,get ready(){return !removed&&elapsed>=REVEAL_SECONDS;},
    tick(dt){if(removed)return false;elapsed=Math.min(REVEAL_SECONDS,elapsed+Math.max(0,Number(dt)||0));return render();},
    remove(){if(removed)return;removed=true;model.removeFromParent();}};
}
