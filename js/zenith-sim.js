// Reusable, bounded arcade training simulation. Coordinates are virtual;
// nothing here references player/world state, inventory, combat, or saves.
const COURSES=Object.freeze({
  flight:{name:'Orbital approach trainer',gates:[[0,0],[-.7,.45],[.5,.65],[.85,-.35],[-.6,-.55],[-.9,.15],[.55,.2],[0,0]],height:true},
  racing:{name:'Skyway slalom',gates:[[0,0],[-.85,0],[.75,0],[-.95,0],[.4,0],[.9,0],[-.7,0],[0,0]],height:false},
});
export const SIM_COURSES=COURSES;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), GAP=40;
export function newSim(kind){
  if(!COURSES[kind])throw Error('unknown course');
  return {kind,x:0,y:0,d:0,speed:15,elapsed:0,at:0,hits:0,misses:0,done:false,score:null};
}
export function simStep(s,dt,controls={}){
  const c=COURSES[s.kind];if(!c||s.done||!Number.isFinite(dt)||dt<=0)return false;dt=Math.min(dt,.1);
  const axis=x=>Number.isFinite(x)?clamp(x,-1,1):0;
  s.speed=clamp(s.speed+axis(controls.throttle)*20*dt,10,36);
  s.x=clamp(s.x+axis(controls.steer)*1.55*dt,-1.5,1.5);
  if(c.height)s.y=clamp(s.y+axis(controls.pitch)*1.55*dt,-1.3,1.3);
  s.d+=s.speed*dt;s.elapsed+=dt;
  if(s.d>=(s.at+1)*GAP){
    const [x,y]=c.gates[s.at], hit=Math.abs(s.x-x)<=.35&&Math.abs(s.y-y)<=.35;
    if(hit)s.hits++;else s.misses++;s.at++;
    if(s.at===c.gates.length){s.done=true;s.score=Math.round((s.elapsed+s.misses*6)*100)/100;}
  }
  return true;
}
export function projectedGates(s){
  const course=COURSES[s.kind];
  return course.gates.slice(s.at,s.at+4).map(([x,y],i)=>{
    const depth=Math.max(0,(s.at+i+1)*GAP-s.d),perspective=20/(depth+12);
    return {x:(x-s.x)*perspective,y:(y-s.y)*perspective,size:.36*perspective,depth};
  }).reverse();
}
export function cleanSimRecords(value){
  const out={};for(const k of [...Object.keys(COURSES),'targets']){const r=value?.[k];
    if(r&&Number.isFinite(r.score)&&r.score>0&&r.score<=100&&Number.isInteger(r.hits)&&r.hits>=(k==='targets'?8:6)&&r.hits<=(k==='targets'?10:8))out[k]={score:r.score,hits:r.hits};
  }return out;
}
// Callers must supply the owned state explicitly; practice can never choose
// canonical flags by accident. A completed qualifying run improves a record.
export function recordSim(flags,s){
  if(!flags||!s.done||(!COURSES[s.kind]&&s.kind!=='targets')||s.hits<(s.kind==='targets'?8:6)||!Number.isFinite(s.score)||s.score<=0||s.score>100)return false;
  const table=cleanSimRecords(flags.zenithSim);if(table[s.kind]?.score<=s.score)return false;
  table[s.kind]={score:s.score,hits:s.hits};flags.zenithSim=table;return true;
}
// Original holo-reflex practice: ten illuminated panels, tap before timeout.
// No combat entities or campaign equipment/health are touched.
export function newTargetDrill(seed=473){
  const order=[];let n=seed>>>0;
  for(let i=0;i<10;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;let q=(n>>>16)%9;if(q===order.at(-1))q=(q+1)%9;order.push(q);}
  return {kind:'targets',order,at:0,hits:0,misses:0,elapsed:0,window:0,started:false,done:false,score:null};
}
function nextTarget(s,hit){if(hit)s.hits++;else s.misses++;s.at++;s.window=0;
  if(s.at===s.order.length){s.done=true;s.score=Math.round((s.elapsed+s.misses*3)*100)/100;}
}
export function targetTick(s,dt){
  if(s.done||!s.started||!Number.isFinite(dt)||dt<=0)return false;
  dt=Math.min(dt,.15);s.elapsed+=dt;s.window+=dt;if(s.window>=2)nextTarget(s,false);return true;
}
export function targetPress(s,i){
  if(s.done||!s.started||!Number.isInteger(i)||i<0||i>8||s.window<.1)return false;
  nextTarget(s,i===s.order[s.at]);return true;
}
