// Opt-in first, then sample once per document after Begin/Continue. No identity,
// local telemetry queue, retries, beacon, or background send. Production
// activation requires an independently verified server and owner approval.
import { METRICS_ORIGIN, METRICS_PATH, METRICS_MAX_BYTES, METRICS_WINDOW_MS,
  isMetricsMission, isMetricsScene, validGameplayMetrics } from './gameplay-metrics-schema.js';

export const GAMEPLAY_METRICS_ENABLED = false;
const timing=()=>({count:0,sumMs:0,maxMs:0});
const events=()=>({missionStarted:{},missionCompleted:{},sceneTransitions:{},load:timing(),frame:timing()});
const timingAdd=(o,ms,max,countLimit,sumLimit)=>{
  if(!Number.isFinite(ms)||ms<=0||o.count>=countLimit)return;
  const n=Math.min(max,Math.max(1,Math.round(ms)));
  if(o.sumMs+n>sumLimit)return;
  o.count++;o.sumMs+=n;o.maxMs=Math.max(o.maxMs,n);
};

export function createGameplayMetrics({enabled=false,origin='',random=Math.random,
  now=()=>performance.now(),transport=globalThis.fetch?.bind(globalThis),
  device=()=> 'desktop', visible=()=>!globalThis.document?.hidden}={}) {
  const available=enabled===true&&origin===METRICS_ORIGIN&&typeof transport==='function';
  let chosen=false,active=false,windowStart=0,nextFrame=0,lastSend=-Infinity,
    continuous=false,count=0,pending=events(),sessions=0,controller=null,loadOnce=false;
  const clear=()=>{pending=events();count=0;sessions=0;continuous=false;nextFrame=0;};
  function begin(consented,initialLoadingMs) {
    if(!available||!consented||chosen)return;
    chosen=true;
    if(random()>=.1)return;
    active=true; windowStart=now(); sessions=1;
    if(!loadOnce){loadOnce=true;load(initialLoadingMs);}
  }
  function consent(allowed){
    if(allowed===true)return;
    active=false;clear();controller?.abort();controller=null;
  }
  function increment(bucket,key) {
    if(count>=240||(bucket[key]||0)>=120)return;
    bucket[key]=(bucket[key]||0)+1; count++;
  }
  function mission(action,id) {
    if(!active||!visible()||!isMetricsMission(id))return;
    roll();
    if(action==='start')increment(pending.missionStarted,id);
    else if(action==='complete')increment(pending.missionCompleted,id);
  }
  function scene(sceneId){
    if(active&&visible()&&isMetricsScene(sceneId)){roll();increment(pending.sceneTransitions,sceneId);}
  }
  function load(ms){
    if(active&&visible()){roll();timingAdd(pending.load,ms,120000,20,2400000);}
  }
  function roll(t=now()){if(t-windowStart>=METRICS_WINDOW_MS)flush(t);}
  function flush(t) {
    const hasData=sessions||count||pending.load.count||pending.frame.count;
    if(!hasData){windowStart=t;return;}
    // The bucket cannot contain more than 60 seconds of active recording.
    // Ordinary long-idle handling drops old frame/events rather than linking sessions.
    if(!visible()||t-windowStart>2*METRICS_WINDOW_MS){clear();windowStart=t;return;}
    const payload={v:1,windowSeconds:60,sessions,device:device()==='touch'?'touch':'desktop',events:pending};
    clear();windowStart=t;
    if(t-lastSend<METRICS_WINDOW_MS||!validGameplayMetrics(payload))return;
    const body=JSON.stringify(payload);
    if(body.length>METRICS_MAX_BYTES)return;
    lastSend=t;
    try {
      const abort=new AbortController();controller=abort;
      const timeout=setTimeout(()=>abort.abort(),5000);
      const done=()=>{clearTimeout(timeout);if(controller===abort)controller=null;};
      try {
        Promise.resolve(transport(METRICS_PATH,{method:'POST',headers:{'Content-Type':'application/json'},
          body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:abort.signal}))
          .catch(()=>{}).finally(done);
      } catch { done(); }
    } catch { /* optional observer must not block gameplay */ }
  }
  function frame(elapsedMs,eligible) {
    if(!active)return;
    if(!eligible||!visible()){continuous=false;return;}
    const t=now();
    roll(t);
    // Sample one actually rendered foreground interval each second. Skip the
    // first resumed frame (menus, cinematic, hidden document or loading).
    if(continuous&&t>=nextFrame&&Number.isFinite(elapsedMs)&&elapsedMs>0){
      timingAdd(pending.frame,elapsedMs,2500,10000,120000);nextFrame=t+1000;
    }
    continuous=true;
  }
  return Object.freeze({available,begin,consent,mission,scene,load,frame,
    get active(){return active;}});
}

export const gameplayMetrics=createGameplayMetrics({enabled:GAMEPLAY_METRICS_ENABLED,
  origin:globalThis.location?.origin,
  device:()=>globalThis.matchMedia?.('(pointer:coarse)').matches?'touch':'desktop'});

if(gameplayMetrics.available)globalThis.document?.addEventListener('visibilitychange',()=>gameplayMetrics.frame(0,false));
