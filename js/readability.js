// Client-wide accessibility choices; separate from campaign saves, no telemetry.
// Default settings preserve existing presentation and OS reduced-motion behavior.
export const READABILITY_KEY='veyra-burning-readability-v1';
export const READABILITY_DEFAULT=Object.freeze({largeText:false,solidSubtitles:false,reduceUiMotion:false});
export function normalizeReadability(v) {
  const p=v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  return Object.fromEntries(Object.keys(READABILITY_DEFAULT).map(k=>[k,Object.hasOwn(p,k)&&p[k]===true]));
}
export function loadReadability(storage) {
  try{return normalizeReadability(JSON.parse(storage.getItem(READABILITY_KEY)));}catch{return normalizeReadability(null);}
}
export function saveReadability(storage,settings) {
  const clean=normalizeReadability(settings);
  try{storage.setItem(READABILITY_KEY,JSON.stringify(clean));}catch{}
  return clean;
}
export function applyReadability(body,settings) {
  const p=normalizeReadability(settings);
  for(const k of Object.keys(p))body.classList.toggle('a11y-'+k,p[k]);
  return p;
}
export const uiMotionReduced=(os,settings)=>!!os||normalizeReadability(settings).reduceUiMotion;
