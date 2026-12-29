// Optional nested Format-2 opening-road chapter data, independent of runtime.
export const ALLIES = Object.freeze(['varro','hale','hadda']);
export const PICKS = Object.freeze(['tow','holds','trade']);
export const PLANS = Object.freeze(['told','quiet']);
const plain=v=>v!=null&&typeof v==='object'&&!Array.isArray(v);
const one=(v,list)=>list.includes(v)?v:null;
const yes=v=>v===true||v===1;
export function readMuster(value){
  const m=plain(value)?value:{},a=plain(m.ans)?m.ans:{};
  return {heard:yes(m.heard),looked:yes(m.looked),ans:Object.fromEntries(ALLIES.map(k=>[k,one(a[k],['yes','no'])])),promised:yes(m.promised),called:yes(m.called),plan:one(m.plan,PLANS),ready:yes(m.ready),broken:yes(m.broken),taken:yes(m.taken),pick:one(m.pick,PICKS),end:one(m.end,PICKS)};
}
export function cleanMuster(value){
  const m=readMuster(value),out={};
  for(const k of ['heard','looked','promised','called','ready','broken','taken'])if(m[k])out[k]=1;
  const ans=Object.fromEntries(Object.entries(m.ans).filter(([,v])=>v));if(Object.keys(ans).length)out.ans=ans;
  for(const k of ['plan','pick','end'])if(m[k])out[k]=m[k];
  return out;
}
