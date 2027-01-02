// A contemporary caretaker reflection circuit at the existing Watershed
// circle. No Hush power, ancient authorship or revelation is granted.
import {readConvergence} from './convergence-state.js';
import {NORTHERN_CIRCLE} from './chandra-northern-data.js';
const [x,z]=NORTHERN_CIRCLE;
// Three reachable ground points outside the six leased standing stones.
// They are >9m apart; a single held action cannot press adjacent points.
export const REFLECTION_POINTS=Object.freeze({
 ground:{at:[x-7,z],label:'Set the ground mark',name:'Ground · west double line'},
 shade:{at:[x,z-7],label:'Set the shade mark',name:'Shade · north triangle'},
 sky:{at:[x+7,z],label:'Set the sky mark',name:'Sky · east ring'}
});
const ORDER=['ground','shade','sky'],ORIGIN=['count','voices','local'];
export const REFLECTION_TITLE='Watershed Reflection Circuit',REFLECTION_CODEX='chandra-watershed-reflection',REFLECTION_START='Try the caretakers’ reflection circuit',REFLECTION_CANCEL='Put the reflection circuit aside';
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function cleanReflection(raw){
 const r=plain(raw)?raw:{},origin=ORIGIN.includes(r.origin)?r.origin:null;
 let step=Number.isInteger(r.step)&&r.step>=0&&r.step<=2?r.step:0;
 let index=Number.isInteger(r.index)&&r.index>=0&&r.index<=3?r.index:0;
 if(step&&!origin)step=0;if(step===2&&index!==3)step=1;if(step===1&&index===3)index=2;
 return{step,origin:step?origin:null,index:step?index:0,attempts:step&&Number.isInteger(r.attempts)&&r.attempts>=0?Math.min(999,r.attempts):0};
}
export function reflectionOrigin(flags){
 const c=readConvergence(flags);return c.done.includes('cv_chandra')&&['count','voices'].includes(c.picks.chandra)?c.picks.chandra:'local';
}
export function reflectionAct(raw,action,arg,{agreed=false,origin='local'}={}){
 const s=cleanReflection(raw);if(!agreed)return null;
 if(action==='start'&&s.step===0&&ORIGIN.includes(origin)){s.step=1;s.origin=origin;return{state:s,result:'started'};}
 if(action==='cancel'&&s.step===1)return{state:cleanReflection(null),result:'cancelled'};
 if(action!=='touch'||s.step!==1||!Object.hasOwn(REFLECTION_POINTS,arg))return null;
 if(ORDER[s.index]!==arg){s.index=0;s.attempts=Math.min(999,s.attempts+1);return{state:s,result:'reset'};}
 s.index++;if(s.index===3){s.step=2;return{state:s,result:'complete'};}return{state:s,result:'held'};
}
export function reflectionObjective(raw){
 const s=cleanReflection(raw);if(s.step!==1)return null;const k=ORDER[s.index];
 return {key:k,title:REFLECTION_TITLE,text:'Walk to '+REFLECTION_POINTS[k].name+' ('+(s.index+1)+'/3). Use the marked point in order.'};
}
export function reflectionBrief(raw,origin='local'){
 const s=cleanReflection(raw);
 if(s.step===2)return 'Your reflection circuit is marked complete. Three observations, in their own order; no asserted answer to the old mysteries.';
 if(s.step===1)return 'The circuit is active. Ground first at the west double line, shade second at the north triangle, then open sky at the east ring. '+s.index+'/3 held. A mistaken order clears only the current sequence. If you want to set the circuit aside, return to Mira. An unfinished circuit earns no reward.';
 const context={count:'You put the count first in the galactic hearing. Here a count is useful only if its order is remembered.',voices:'You made room for voices in the galactic hearing. Here the caretakers listen before they label what they notice.',local:'You need no outside commission to practice the caretakers’ observation.'}[origin];
 return context+' The circle east of the refuge is a contemporary public exercise. The ground comes before the sheltered shade; the open sky is last. Approach each mark in person. No old power or origin is claimed.';
}
