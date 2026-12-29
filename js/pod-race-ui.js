import {G} from './core.js';
import {P} from './player.js';
import {ui} from './ui.js';
import {audio} from './audio.js';
import {releaseAll,lock,clearEdges} from './input.js';
import {$,button,openSheet,sheetOpen} from './sheet.js';
import {makeRaceView} from './pod-race-scene.js';
import * as R from './pod-race.js';
const CSS=`
.race-sheet .sheet{max-width:930px}
.race-sheet .race-content{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:10px;min-height:0;flex:1;overflow:auto}
.race-screen{width:100%;height:auto;max-height:60dvh;aspect-ratio:16/10;object-fit:contain;border:1px solid #ac8466;border-radius:8px;background:#9c7052;align-self:center}
.race-side{display:flex;flex-direction:column;gap:7px;min-width:0;justify-content:center}
.race-choices{display:grid;grid-template-columns:1fr;gap:5px}.race-choices .btn{font-size:13px;min-height:36px;text-align:left;white-space:normal}
.race-choices .btn[aria-pressed=true]{outline:2px solid #35d9ef;background:#253b46;color:#fff}
.race-pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;touch-action:none}
.race-pad .btn{min-height:52px;padding:5px;touch-action:none;user-select:none}
.race-pad [data-k=gas]{grid-column:span 2}.race-pad [aria-pressed=true]{background:#35d9ef;color:#18212a}
.race-note{color:#e0c6a9;font:600 14px var(--cond);line-height:1.35}
.race-telemetry{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;color:#f6d49f;font:700 15px var(--cond)}
.race-boost{height:8px;background:#473d48;border-radius:5px;overflow:hidden}.race-boost i{display:block;background:#35d9ef;height:100%}
@media(max-width:650px){.race-sheet .race-content{grid-template-columns:1fr;gap:6px}.race-screen{max-height:38dvh}.race-choices{grid-template-columns:1fr 1fr}.race-choices .btn{min-height:42px}.race-side{gap:5px}.race-note{font-size:12px}}
@media(max-height:520px) and (min-width:550px){.race-sheet .race-content{grid-template-columns:minmax(0,1fr) minmax(160px,32%)}.race-screen{max-height:64dvh}.race-pad .btn{min-height:40px}.race-sheet .head h2{font-size:19px}.race-note{font-size:12px}}
`;
let opening=false,styled=false;
const duration=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:.25;
const allowed=()=>G.zone==='city'&&G.mode==='foot'&&P.alive&&!G.frozen&&!G.prologueActive&&!G.crossing&&G.heat<1&&!G.api.busy()&&G.api.npcPos('ressa-race')?.distanceTo(P.pos)<5;
export function openPodRace(){if(opening)return;opening=true;setTimeout(async()=>{
 try{if(!allowed()||ui.isOpen()||sheetOpen())return;
  const flags=G.flags;G.frozen=true;audio.pause(true);releaseAll();document.exitPointerLock?.();
  if(!await ui.fade(true,duration())||!P.alive||G.zone!=='city'||G.mode!=='foot'||G.flags!==flags){G.frozen=false;audio.pause(false);ui.fade(false,0);return;}
  if(!raceSheet(flags)){G.frozen=false;audio.pause(false);ui.fade(false,0);clearEdges();lock();return;}
  await ui.fade(false,duration());
 }finally{opening=false;}
},0);}
function raceSheet(flags){
 let state=null,select=R.RACERS[0].id,view,frame=0,last=0,lastDraw=0,lastStatus=0,closed=false,result=null,transition=false;
 const held=new Map(),racePointers=new Set();let retryAfter=0;
 const keys={KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'boost',ShiftLeft:'boost',ShiftRight:'boost'};
 const active=()=>state&&state.phase!=='complete'&&!transition;
 function key(e,down){if(!active()||!keys[e.code]||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();down?held.set(e.code,keys[e.code]):held.delete(e.code);}
 const onDown=e=>key(e,true),onUp=e=>key(e,false),clear=()=>{held.clear();last=0;};
 // Keep the physical control under an active touch through the finish. Moving
 // a retry button into its release target can turn a held accelerator into
 // an unintended new race on mobile.
 const endPointer=e=>{if(racePointers.delete(e.pointerId)){held.delete('p'+e.pointerId);if(result)retryAfter=performance.now()+250;}};
 const cancelAll=()=>{clear();if(racePointers.size&&result)retryAfter=performance.now()+250;racePointers.clear();};
 addEventListener('pointerup',endPointer,true);addEventListener('pointercancel',endPointer,true);
 addEventListener('keydown',onDown,true);addEventListener('keyup',onUp,true);addEventListener('blur',cancelAll);document.addEventListener('visibilitychange',cancelAll);
 function cleanup(){if(closed)return;closed=true;cancelAnimationFrame(frame);removeEventListener('keydown',onDown,true);removeEventListener('keyup',onUp,true);removeEventListener('blur',cancelAll);document.removeEventListener('visibilitychange',cancelAll);removeEventListener('pointerup',endPointer,true);removeEventListener('pointercancel',endPointer,true);cancelAll();view?.dispose();}
 const sh=openSheet({title:'Saltwind Circuit',show:()=>{},onClose:()=>{cleanup();ui.fade(true,0);ui.fade(false,duration());}});
 if(!sh){cleanup();return false;}
 sh.el.classList.add('race-sheet');sh.find('close').textContent='Return to Compass';
 if(!styled){$('style','',document.head,CSS);styled=true;}
 const content=$('div','race-content',sh.box),canvas=$('canvas','race-screen',content);canvas.width=640;canvas.height=400;canvas.setAttribute('aria-label','Three-dimensional Kharuun canyon racing view');
 try{view=makeRaceView(canvas);}catch(e){sh.close();ui.toast('The racing projector could not initialize. Try again later.','info');return false;}
 const side=$('div','race-side',content),note=$('div','race-note',side);note.setAttribute('role','status');
 const choices=$('div','race-choices',side),choiceButtons=new Map();
 for(const r of R.RACERS)choiceButtons.set(r.id,button(choices,r.name,'btn','racer-'+r.id,()=>{if(state&&!result)return;select=r.id;refresh();view.draw(null,select);}));
 const launch=button(side,'Board charter & race','btn primary','race-start',start);
 const pad=$('div','race-pad',side);const controls={};
 for(const [id,label] of [['left','◀ Left'],['brake','Brake'],['right','Right ▶'],['gas','Accelerate'],['boost','Boost']]){
  const b=controls[id]=button(pad,label,'btn '+(id==='gas'?'primary':''),id,()=>{});
  b.addEventListener('pointerdown',e=>{if(!active()||e.button!==0)return;e.preventDefault();b.setPointerCapture?.(e.pointerId);racePointers.add(e.pointerId);held.set('p'+e.pointerId,id);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>held.delete('p'+e.pointerId));
 }
 const tele=$('div','race-telemetry',sh.box),boost=$('div','race-boost',sh.box),fill=$('i','',boost);
 boost.setAttribute('role','meter');boost.setAttribute('aria-label','Boost charge');boost.setAttribute('aria-valuemin','0');boost.setAttribute('aria-valuemax','100');
 const retry=button(side,'Race again','btn','race-retry',()=>{result=null;state=null;refresh();view.draw(null,select);});
 function refresh(){
  if(closed)return;
  const r=R.RACERS.find(x=>x.id===select),running=!!state&&!result;
  canvas.dataset.phase=transition?'transfer':state?.phase||'selection';
  const finishingTouch=!!result&&(racePointers.size>0||performance.now()<retryAfter);
  choices.hidden=!!state;launch.hidden=running||!!result;pad.hidden=transition||(!running&&!finishingTouch);retry.hidden=!result||finishingTouch;boost.hidden=!running;
  for(const b of Object.values(controls))b.setAttribute('aria-disabled',String(!running));
  for(const [id,b] of choiceButtons)b.setAttribute('aria-pressed',String(id===select));
  sh.sub.textContent=transition?'Charter shuttle · Halden to Kharuun':!state?'Broken Compass racing club':result?'Kharuun · Finish':state.phase==='countdown'?'Kharuun · Starting grid':'Kharuun · Saltwind Canyon';
  if(!state){const best=R.cleanRaceRecord(G.flags.ressaRace).best[select];note.textContent=r.desc+'. Top '+r.max+' m/s; boost '+r.boost+' m/s ('+r.tank+' s tank); turn '+r.turn+'; pickup '+r.accel+'. '+(best?'Personal best '+(best/1000).toFixed(2)+'s. ':'')+'Free charter. Two laps, clean finish prize 180 cr once. W / arrows, Space boost, S brake; or hold touch controls.';tele.textContent=R.clubStatus(G.flags.ressaRace,select).text;}
  else if(result){note.textContent='Position '+result.rank+'/4 · '+(result.ms/1000).toFixed(2)+'s · '+result.contacts+' barrier contacts. '+(result.reward?'Clean finish award '+result.reward+' cr.':result.contacts>2?'Finish with at most two contacts for the one-time prize.':'Recorded; prize already claimed.')+(result.best?' New personal best.':'');tele.textContent='All 16 checkpoints completed · return to Broken Compass. '+(result.club?result.club.name+' recorded · ':'')+R.clubStatus(G.flags.ressaRace,select).text;}
  else if(transition){note.textContent='Ressa Venn checks your rental pass. The charter crosses from Halden to Kharuun. No campaign ship or cargo is moved.';tele.textContent='Saltwind Canyon · transfer in progress';}
  else {note.textContent=state.phase==='countdown'?'Starting in '+Math.ceil(state.count)+'… Hold Accelerate on green.':'Keep between the lights. Steer against canyon drift; brake for cleaner bends. '+(state.hit>0?'Rail contact — speed reduced.':'');tele.textContent='Lap '+R.lap(state)+'/'+R.LAPS+'   ·   Gate '+state.gates+'/'+(R.GATES*R.LAPS)+'   ·   Position '+R.rank(state)+'/4   ·   '+Math.round(state.speed)+' m/s   ·   '+state.time.toFixed(1)+'s   ·   Contacts '+state.contacts;fill.style.width=(state.charge*100)+'%';boost.setAttribute('aria-valuenow',String(Math.round(state.charge*100)));}
 }
 async function start(){
  if(state||transition||closed||G.flags!==flags)return;transition=true;state=R.newRace(select);clear();refresh();
  await ui.fade(true,duration());if(closed)return;
  await new Promise(r=>setTimeout(r,450));if(closed)return;
  await ui.fade(false,duration());if(closed)return;
  transition=false;last=0;refresh();audio.sfx('ring');
 }
 function tick(now){
  if(closed)return;if(G.flags!==flags){sh.close();return;}const dt=last?(now-last)/1000:0;last=now;
  if(state&&!result&&!transition&&!document.hidden){
   const pressed=new Set(held.values()),before=state.phase;
   R.advanceRace(state,dt,{throttle:+pressed.has('gas'),steer:+pressed.has('right')-+pressed.has('left'),brake:pressed.has('brake'),boost:pressed.has('boost')});
   if(before!==state.phase&&state.phase==='racing')audio.sfx('ring');
   if(state.phase==='complete'){result=R.finishRace(G,state,flags);clear();if(result){G.api.save();audio.sfx('win');refresh();}}
  }
  if(now-lastDraw>=32){lastDraw=now;view.draw(state,select);for(const [id,b] of Object.entries(controls))b.setAttribute('aria-pressed',String([...held.values()].includes(id)));}
  if(now-lastStatus>=100){lastStatus=now;refresh();}
  frame=requestAnimationFrame(tick);
 }
 sh.start();refresh();view.draw(null,select);frame=requestAnimationFrame(tick);return true;
}
