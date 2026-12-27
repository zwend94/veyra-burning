// No extra WebGL context: compact perspective arcade cockpit in the shared
// sheet. Keyboard and held touch controls use the same deterministic rules.
import { $,button } from './sheet.js';
import { SIM_COURSES,newSim,simStep,projectedGates,cleanSimRecords,recordSim,newTargetDrill,targetTick,targetPress } from './zenith-sim.js';
export function mountZenithSim(body,kind,flags,settled){
  let s=newSim(kind),raf=0,last=0,playing=false,closed=false;
  const keys=new Set(),note=$('p','note',body,'Steer through eight rings. Six hits qualify. Fast runs score better, missed rings add six seconds.');
  const data=$('p','note',body),canvas=$('canvas','view',body);canvas.width=480;canvas.height=270;canvas.setAttribute('aria-label',SIM_COURSES[kind].name);
  const ctx=canvas.getContext('2d');
  const group=$('div','sw',body);
  const start=button(group,'Start course','btn primary','sim-start',()=>{s=newSim(kind);playing=true;last=0;keys.clear();start.textContent='Restart';});
  const stop=button(group,'Pause','btn small','sim-pause',()=>{playing=!playing&&!s.done;last=0;keys.clear();stop.textContent=playing?'Pause':'Resume';});
  const add=(label,key)=>{const b=button(group,label,'btn small','sim-'+key,()=>{});b.style.touchAction='none';
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);keys.add(key);};
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(key));
    b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')keys.add(key);};b.onkeyup=()=>keys.delete(key);
  };
  add('Left (A)','a');add('Right (D)','d');
  if(kind==='flight'){add('Rise (W)','w');add('Dive (S)','s');}
  add('Throttle + (R)','r');add('Throttle − (F)','f');
  const subset=new Set(['a','d','w','s','r','f']);
  const down=e=>{const k=e.key.toLowerCase();if(subset.has(k)){keys.add(k);e.preventDefault();}};
  const up=e=>keys.delete(e.key.toLowerCase()),blur=()=>keys.clear();
  window.addEventListener('keydown',down,true);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
  const a=(p,n)=>(keys.has(p)?1:0)-(keys.has(n)?1:0);
  function draw(){
    if(!ctx)return;const W=canvas.width,H=canvas.height;
    ctx.fillStyle='#080810';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#35d9ef';ctx.globalAlpha=.25;
    for(let i=0;i<9;i++){const x=(i-4)*80+W/2;ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(x,H);ctx.stroke();}
    ctx.globalAlpha=1;
    for(const g of projectedGates(s)){
      const x=W/2+g.x*W*.5,y=H/2-g.y*H*.5,r=Math.max(3,g.size*W*.5);
      ctx.strokeStyle='#b66cff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.strokeStyle='#edeaf7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2-10,H/2);ctx.lineTo(W/2+10,H/2);ctx.moveTo(W/2,H/2-10);ctx.lineTo(W/2,H/2+10);ctx.stroke();
  }
  function frame(now){
    if(closed)return;
    if(playing&&last){simStep(s,(now-last)/1000,{steer:a('d','a'),pitch:a('w','s'),throttle:a('r','f')});
      if(s.done){playing=false;const improved=recordSim(flags,s);const reward=settled(s,improved)||'';note.textContent=s.hits>=6?'Course qualified. '+(improved?'New record.':'Record unchanged.')+reward:'Course incomplete. Try again.';}
    }
    last=now;
    const best=cleanSimRecords(flags.zenithSim)[kind];
    data.textContent=`Ring ${Math.min(8,s.at+1)}/8 • Hits ${s.hits} • Speed ${Math.round(s.speed)} • ${s.elapsed.toFixed(1)}s`+(s.done?` • Score ${s.score}s`:'')+(best?` • Best ${best.score}s`:'');
    draw();raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return ()=>{closed=true;keys.clear();cancelAnimationFrame(raf);window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
}

export function mountTargetDrill(body,flags,settled){
  let s=newTargetDrill(),raf=0,last=0,finished=false,closed=false;
  const note=$('p','note',body,'Select each illuminated panel before it dims. Eight of ten qualify; incorrect selections and timeouts add penalties.');
  const data=$('p','note',body),grid=$('div','',body);grid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(54px,1fr));gap:6px;max-width:360px';
  const panels=Array.from({length:9},(_,i)=>button(grid,String(i+1),'btn','target-'+i,()=>targetPress(s,i)));
  button(body,'Start or restart drill','btn primary','target-start',()=>{s=newTargetDrill(Date.now());s.started=true;last=0;finished=false;});
  function key(e){const i=Number(e.key)-1;if(Number.isInteger(i)&&i>=0&&i<9){targetPress(s,i);e.preventDefault();}}
  window.addEventListener('keydown',key,true);
  function frame(t){
    if(closed)return;
    if(last)targetTick(s,(t-last)/1000);last=t;
    const active=s.started&&!s.done?s.order[s.at]:-1;
    panels.forEach((p,i)=>{p.disabled=!s.started||s.done;p.setAttribute('aria-pressed',String(i===active));p.style.background=i===active?'var(--noir-highlight)':'';p.style.color=i===active?'var(--noir-background)':'';});
    if(s.done&&!finished){finished=true;const better=recordSim(flags,s),reward=settled(s,better)||'';note.textContent=s.hits>=8?'Qualified. '+(better?'New record. ':'')+reward:'Training incomplete. Try again.';}
    const best=cleanSimRecords(flags.zenithSim).targets;
    data.textContent=`Target ${Math.min(10,s.at+1)}/10 • Hits ${s.hits} • ${s.elapsed.toFixed(1)}s`+(s.done?` • Score ${s.score}s`:'')+(best?` • Best ${best.score}s`:'');
    raf=requestAnimationFrame(frame);
  }raf=requestAnimationFrame(frame);
  return ()=>{closed=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',key,true);};
}
