// The existing modal sheet freezes the production world, so the golf course
// has no world teleport, AI, combat, or save-side effects while a round runs.
import { G } from './core.js';
import { P } from './player.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { releaseAll, lock, clearEdges } from './input.js';
import { $, button, openSheet, sheetOpen } from './sheet.js';
import * as M from './mini-golf.js';
let opening=false, styled=false;
const CSS=`
.golf-sheet .sheet{max-width:880px}
.golf-game{display:grid;grid-template-columns:minmax(0,1fr) 200px;min-height:0;gap:12px;flex:1;overflow:auto}
.golf-board{width:100%;max-height:min(65vh,510px);max-height:min(65dvh,510px);object-fit:contain;aspect-ratio:3/2;background:#10131a;border:1px solid #695375;border-radius:8px;touch-action:none;align-self:center}
.golf-controls{display:flex;flex-direction:column;gap:8px;min-width:0;justify-content:center}
.golf-controls .btn{min-height:44px;touch-action:none;font-size:15px}
.golf-controls .aim{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.golf-controls .meter{height:15px;border:1px solid #aaa;background:#171521;border-radius:3px;overflow:hidden}
.golf-controls .meter i{display:block;height:100%;background:linear-gradient(90deg,#35d9ef,#b66cff)}
.golf-controls label{font-size:13px;color:var(--noir-muted);text-align:center}
.golf-controls .power-row{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:5px}
.golf-controls .power-row .btn{padding:4px;min-height:40px}
.golf-note{font-size:13px;line-height:1.3;color:var(--noir-muted);min-height:2.6em}
.golf-score{font:600 14px var(--cond);display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.golf-score span{padding:4px 6px;border:1px solid #51445e;border-radius:3px}
.golf-score span.current{outline:1px solid #35d9ef}
@media(max-width:650px){.golf-game{grid-template-columns:1fr;gap:7px}.golf-board{max-height:42dvh}.golf-controls{gap:5px}.golf-controls .aim{grid-template-columns:1fr 1fr}.golf-note{min-height:0}.golf-score{font-size:12px}.golf-score span{padding:3px 5px}}
@media(max-height:500px) and (min-width:550px){.golf-game{grid-template-columns:minmax(0,1fr) minmax(155px,32%)}.golf-sheet .head h2{font-size:19px}.golf-board{max-height:68dvh}.golf-controls{gap:4px}.golf-controls .btn{min-height:40px}.golf-note{min-height:0;font-size:11px}.golf-score span{padding:2px 4px}}
`;
const allowed=()=>G.zone==='city'&&G.mode==='foot'&&P.alive&&!G.frozen&&!G.prologueActive&&!G.crossing&&G.heat<1&&!G.api.busy()&&G.api.dockedAt()==='footings'&&G.api.npcPos('braxton')?.distanceTo(P.pos)<5;
const duration=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:.25;
export function openGolf(){if(opening)return;opening=true;setTimeout(async()=>{
  try{if(!allowed()||ui.isOpen()||sheetOpen())return;
    G.frozen=true;audio.pause(true);releaseAll();document.exitPointerLock?.();
    const faded=await ui.fade(true,duration());if(!faded||!P.alive||G.zone!=='city'||G.mode!=='foot'){G.frozen=false;audio.pause(false);ui.fade(false,0);return;}
    if(!course()){G.frozen=false;audio.pause(false);lock();clearEdges();}
    await ui.fade(false,duration());
  }finally{opening=false;}
},0);}
function course(){
 const s=M.newRound();let frame=0,last=0,chargeAt=null,power=.48,preset=.48,charging=false,closed=false,held=null,result=null,dirty=true;
 const keydown=e=>{if(closed||e.ctrlKey||e.metaKey||e.altKey||e.code!=='Space')return;if(document.activeElement!==canvas&&document.activeElement!==putter)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)start('keyboard');};
 const keyup=e=>{if(e.code==='Space'&&held==='keyboard'){e.preventDefault();e.stopImmediatePropagation();release('keyboard');}};
 const cancel=()=>{chargeAt=null;held=null;charging=false;dirty=true;};
 // Register the hold key before the sheet's generic click-on-keydown handler.
 addEventListener('keydown',keydown,true);addEventListener('keyup',keyup,true);
 const cleanup=()=>{closed=true;cancelAnimationFrame(frame);removeEventListener('keydown',keydown,true);removeEventListener('keyup',keyup,true);removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);cancel();};
 const sh=openSheet({title:"Braxton's Mini Golf",show:()=>refresh(),onClose:()=>{cleanup();ui.fade(true,0);ui.fade(false,duration());}});
 if(!sh){cleanup();return false;}
 sh.el.classList.add('golf-sheet');sh.find('close').textContent='Leave course';
 if(!styled){$('style','',document.head,CSS);styled=true;}
 const game=$('div','golf-game',sh.box),canvas=$('canvas','golf-board',game);
 canvas.width=720;canvas.height=480;canvas.tabIndex=0;canvas.setAttribute('aria-label','Mini golf course. Tap a direction to aim, then hold and release Putt.');const ctx=canvas.getContext('2d');
 const controls=$('div','golf-controls',game),status=$('div','golf-note',controls);status.setAttribute('role','status');
 const aimRow=$('div','aim',controls);
 const left=button(aimRow,'◀ Aim','btn','aim-left',()=>aim(-Math.PI/24)),right=button(aimRow,'Aim ▶','btn','aim-right',()=>aim(Math.PI/24));
 const meter=$('div','meter',controls),fill=$('i','',meter);
 const powerRow=$('div','power-row',controls),less=button(powerRow,'−','btn','power-less',()=>setPower(-.08));
 const plabel=$('label','',powerRow,'Power 48%');plabel.setAttribute('aria-live','off');
 const more=button(powerRow,'+','btn','power-more',()=>setPower(.08));less.setAttribute('aria-label','Decrease preset power');more.setAttribute('aria-label','Increase preset power');
 meter.setAttribute('role','meter');meter.setAttribute('aria-label','Putt power');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','100');
 const putter=button(controls,'Tap or hold Putt','btn primary','putt',e=>{
  // A cancelled pointer may never deliver pointerup to clear its duplicate
  // click guard. Keep guarding any orphan pointer click, but allow the
  // separate keyboard/gamepad/assistive zero-detail button activation.
  const presetClick=e?.detail===0&&!e?.pointerType;
  if(held===null&&(!suppressClick||presetClick))fire(power);
 });
 const recover=button(controls,'Recover (+1 stroke)','btn','recover',()=>{if(M.recover(s)){cancel();dirty=true;refresh();}});
 const next=button(controls,'Next hole','btn primary','next',()=>{if(M.nextHole(s)){cancel();if(s.phase==='complete'){result=M.finishRound(G,s);if(result){G.api.save();audio.sfx('win');}}dirty=true;refresh();}});
 const scores=$('div','golf-score',sh.box);let suppressClick=false;
 putter.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();suppressClick=true;putter.setPointerCapture?.(e.pointerId);start(e.pointerId);});
 putter.addEventListener('pointerup',e=>{e.preventDefault();release(e.pointerId);setTimeout(()=>{suppressClick=false;},0);});
 putter.addEventListener('pointercancel',()=>{cancel();suppressClick=false;});
 putter.addEventListener('lostpointercapture',()=>{if(held!==null&&held!=='keyboard')cancel();});
 canvas.addEventListener('pointerdown',e=>{if(s.phase!=='ready'||held!==null)return;const r=canvas.getBoundingClientRect(),k=Math.min(r.width/M.WIDTH,r.height/M.HEIGHT),x=(e.clientX-r.left-(r.width-M.WIDTH*k)/2)/k,y=(e.clientY-r.top-(r.height-M.HEIGHT*k)/2)/k;s.angle=Math.atan2(y-s.y,x-s.x);dirty=true;canvas.focus({preventScroll:true});});
 addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
 function setPower(d){if(s.phase==='ready'&&held===null){power=Math.max(.08,Math.min(1,Math.round(power/.08)*.08+d));dirty=true;}}
 function aim(d){if(s.phase==='ready'&&held===null){s.angle+=d;dirty=true;}}
 function start(id){if(s.phase!=='ready'||held!==null)return;held=id;chargeAt=performance.now();preset=power;charging=false;dirty=true;}
 function release(id){if(held!==id)return;const elapsed=performance.now()-chargeAt;power=elapsed<140?preset:Math.max(charging?power:.08,Math.min(1,.08+(elapsed-140)/1050));cancel();fire(power);}
 function fire(p){if(M.putt(s,s.angle,p)){audio.sfx('ui');dirty=true;refresh();}}
 function refresh(){
  const hole=M.HOLES[s.hole],done=s.phase==='complete',holed=s.phase==='holed',ready=s.phase==='ready';
  sh.sub.textContent=done?`Round complete · ${M.total(s)} strokes · Par ${M.PAR}`:`Hole ${s.hole+1}/9 · ${hole.name} · Par ${hole.par}`;
  status.textContent=done?`${result?.best?'Personal best! ':''}${result?.reward?`First round award: ${result.reward} cr.`:'Round recorded. Replay any time.'}`:s.message||(s.hole===0?'Tutorial: tap toward the flag or use Aim. Hold Putt to build power, then release. Try 55–65% power. Set a preset with the power buttons; a quick tap or Enter uses it.':'Tap toward the flag. Bounce off rails; rough slows the ball, drains cost a stroke.');
  putter.disabled=!ready;left.disabled=right.disabled=less.disabled=more.disabled=!ready;canvas.setAttribute('aria-label',`Hole ${s.hole+1}: ${hole.name}. Ball ${s.x.toFixed(1)}, ${s.y.toFixed(1)}. Flag ${hole.cup.join(', ')}. Tap to aim, hold Space or Putt to charge; power buttons also support a preset putt.`);recover.disabled=done||holed;next.hidden=!(holed||done);next.textContent=done?'Play again':s.hole===8?'Finish round':'Next hole';
  if(done){next.onclick=()=>{Object.assign(s,M.newRound());delete s.recorded;delete s.previous;result=null;next.onclick=advanceHole;dirty=true;refresh();};}
  const advanceHole=()=>{if(M.nextHole(s)){cancel();if(s.phase==='complete'){result=M.finishRound(G,s);if(result){G.api.save();audio.sfx('win');}}dirty=true;refresh();}};
  scores.textContent='';for(let i=0;i<M.HOLES.length;i++)$('span',!done&&i===s.hole?'current':'',scores,`${i+1}: ${s.scores[i]??(i===s.hole?s.strokes:'–')}`);
  $('b','',scores,`Total ${M.total(s)}`);dirty=true;
 }
 function paint(){
  if(!ctx)return;const hole=M.HOLES[s.hole],k=canvas.width/M.WIDTH;ctx.setTransform(k,0,0,k,0,0);const rect=(r,c)=>{ctx.fillStyle=c;ctx.fillRect(...r);};
  rect([0,0,M.WIDTH,M.HEIGHT],'#284c3b');for(let y=0;y<M.HEIGHT;y+=2)rect([0,y,M.WIDTH,1],'#315642');
  for(const r of hole.rough){rect(r,'#786242');ctx.strokeStyle='#a78954';ctx.lineWidth=.08;ctx.strokeRect(...r);}
  for(const r of hole.water){rect(r,'#143b57');ctx.strokeStyle='#45abc4';ctx.lineWidth=.12;ctx.strokeRect(...r);}
  for(const r of hole.walls){rect([r[0]+.12,r[1]+.15,r[2],r[3]],'#142620');rect(r,'#7a6258');rect([r[0],r[1],r[2],.18],'#f6b571');}
  ctx.strokeStyle='#e8b078';ctx.lineWidth=.24;ctx.strokeRect(.12,.12,M.WIDTH-.24,M.HEIGHT-.24);
  const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  circle(...hole.tee,.38,'#86b9a2');circle(...hole.cup,M.CUP+.13,'#f0be86');circle(...hole.cup,M.CUP,'#10131a');
  ctx.strokeStyle='#f4f0d9';ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(...hole.cup);ctx.lineTo(hole.cup[0],hole.cup[1]-1.8);ctx.stroke();ctx.fillStyle='#d873dc';ctx.beginPath();ctx.moveTo(hole.cup[0],hole.cup[1]-1.8);ctx.lineTo(hole.cup[0]+1.02,hole.cup[1]-1.53);ctx.lineTo(hole.cup[0],hole.cup[1]-1.22);ctx.fill();
  if(s.phase==='ready'){ctx.strokeStyle='#e8f8ff';ctx.lineWidth=.09;ctx.setLineDash([.25,.18]);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+Math.cos(s.angle)*(2+power*4),s.y+Math.sin(s.angle)*(2+power*4));ctx.stroke();ctx.setLineDash([]);}
  circle(s.x+.10,s.y+.10,M.BALL+.06,'#10251c');circle(s.x,s.y,M.BALL,'#ffffff');
  ctx.setTransform(1,0,0,1,0,0);
 }
 function tick(now){if(closed)return;const dt=last?(now-last)/1000:0;last=now;
  if(chargeAt!==null){const elapsed=performance.now()-chargeAt;if(elapsed>=140){power=Math.max(charging?power:.08,Math.min(1,.08+(elapsed-140)/1050));charging=true;dirty=true;}}
  if(s.phase==='moving'){const prev=s.phase;M.advance(s,dt);dirty=true;if(prev!==s.phase){if(s.phase==='holed')audio.sfx('ring');refresh();}}
  if(dirty){dirty=false;fill.style.width=`${Math.round(power*100)}%`;plabel.textContent=`Power ${Math.round(power*100)}%`;meter.setAttribute('aria-valuenow',String(Math.round(power*100)));paint();}
  frame=requestAnimationFrame(tick);
 }
 sh.start();frame=requestAnimationFrame(tick);return true;
}
