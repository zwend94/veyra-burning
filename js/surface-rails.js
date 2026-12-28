// Only the ten approved existing perimeter rail cuts. Collision matches the
// exact surveyed original box; visual bars/posts clip to the same interval.
import {SURFACE_ROAD_PROPOSALS} from './surface-road-plan.js';
import {COURT_CUTS,HALDEN_CUTS} from './metro-plan.js';
import {HALDEN_SANCTUARY_CUT} from './halden-sanctuary-plan.js';
// The network's ten surveyed openings, then the Court's eight and Halden's one for the Dominion Quarter.
const cuts=[...SURFACE_ROAD_PROPOSALS.flatMap(r=>r.cuts),...COURT_CUTS,...HALDEN_CUTS,HALDEN_SANCTUARY_CUT];
export const surfaceCuts=id=>cuts.filter(c=>c.place===id);
const E=1e-6,match=(a,b)=>['x0','x1','y0','y1','z0','z1'].every(k=>Math.abs(a[k]-b[k])<E);
function split(box,cut){
  const a=cut.axis+'0',b=cut.axis+'1';
  if(box[b]<=cut.lo||box[a]>=cut.hi)return [box];
  const out=[];if(box[a]<cut.lo)out.push({...box,[b]:cut.lo});if(box[b]>cut.hi)out.push({...box,[a]:cut.hi});
  return out;
}
// A wall may carry more than one opening; an untouched box is returned as itself.
const splitAll=(box,found)=>found.reduce((list,c)=>list.flatMap(b=>split(b,c)),[box]);
export function cutRailCollider(box,openings){
  return splitAll(box,openings.filter(c=>match(c.wall,box)));
}
export function cutRailVisual(box,openings){
  return splitAll(box,openings.filter(c=>{
    const w=c.wall,axis=c.axis,other=axis==='x'?'z':'x',a=axis+'0',b=axis+'1',o=other+'0',p=other+'1';
    // Low thin perimeter bars, posts and glow strips only; fascia, deck,
    // lamps, buildings and other dressing do not qualify.
    return box.y0>=w.y0-E&&box.y1<=w.y1+.15&&box[p]-box[o]<=.7&&
      box[o]>=w[o]-.25&&box[p]<=w[p]+.25&&box[a]>=w[a]-.25&&box[b]<=w[b]+.25&&box[a]<c.hi&&box[b]>c.lo;
  }));
}
