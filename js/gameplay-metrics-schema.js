// Shared v1 public-ingress contract. Static authored codes only; no identity,
// state object, free text, timestamps, arbitrary labels, or URL.
export const METRICS_ORIGIN = 'https://veyra-burning.vercel.app';
export const METRICS_PATH = '/api/gameplay-metrics';
export const METRICS_MAX_BYTES = 4096;
export const METRICS_WINDOW_MS = 60000;
export const METRICS_MISSIONS = Object.freeze([
  'prologue', ...Array.from({length:15},(_,i)=>'veyra-main-'+(i+1)),
  ...Array.from({length:5},(_,i)=>'kharuun-main-'+(i+1)), 'elyndra-main',
  ...Array.from({length:3},(_,i)=>'chandra-main-'+(i+1)),
  ...Array.from({length:3},(_,i)=>'habes-main-'+(i+1)), 'side',
]);
export const METRICS_SCENES = Object.freeze(['city','space','kharuun','kharuun-orbit',
  'elyndra','elyndra-orbit','chandra','chandra-orbit','habes','habes-orbit']);
const missions = new Set(METRICS_MISSIONS), scenes = new Set(METRICS_SCENES);
export const isMetricsMission = v => missions.has(v);
export const isMetricsScene = v => scenes.has(v);
const object = o => !!o && typeof o === 'object' && (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
const exact = (o, keys) => object(o) && Object.keys(o).length === keys.length && keys.every(k=>Object.hasOwn(o,k));
const int = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
function counts(o, test) {
  if (!object(o)) return -1;
  let total=0;
  for (const [k,v] of Object.entries(o)) {
    if (!test(k) || !int(v,1,120)) return -1;
    total+=v;
  }
  return total;
}
function timings(o, countLimit, sumLimit, maxLimit) {
  return exact(o, ['count','sumMs','maxMs']) &&
    int(o.count,0,countLimit) && int(o.sumMs,0,sumLimit) && int(o.maxMs,0,maxLimit) &&
    (o.count === 0 ? o.sumMs === 0 && o.maxMs === 0 :
      o.maxMs >= 1 && o.sumMs >= o.maxMs && o.sumMs <= o.count * o.maxMs && o.sumMs >= o.count);
}
export function validGameplayMetrics(p) {
  if (!exact(p,['v','windowSeconds','sessions','device','events']) || p.v!==1 ||
      !int(p.windowSeconds,1,60) || !int(p.sessions,0,1) || !['touch','desktop'].includes(p.device) ||
      !exact(p.events,['missionStarted','missionCompleted','sceneTransitions','load','frame'])) return false;
  const e=p.events, a=counts(e.missionStarted,isMetricsMission), b=counts(e.missionCompleted,isMetricsMission), c=counts(e.sceneTransitions,isMetricsScene);
  return a>=0&&b>=0&&c>=0&&a+b+c<=240 &&
    timings(e.load,20,2400000,120000) && timings(e.frame,10000,120000,2500);
}
