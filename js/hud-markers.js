// Per-frame identity dedupe, never spatial: two nearby actors remain distinct,
// and location objectives/waypoints are not merged into an enemy indicator.
export function claimEntityMarker(seen, entity, zone) {
  if (!entity) return true;
  if (!entity.alive || entity.removed || entity.zone !== zone || seen.has(entity)) return false;
  seen.add(entity);
  return true;
}

// Presentation-only budget. Objective, explicit map destination and tracked
// target identity are provided by the producers; a map/radar never uses this.
const SECONDARY_LIMIT=4;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const finite=n=>Number.isFinite(n)?n:Infinity;
const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
const relevance=m=>({way:0,lift:1,job:1,story:1,place:2,enemy:3,ally:4})[m.kind]??5;
const primary=m=>!!m.importance;
const activeStory=m=>m.importance==='objective'&&m.kind==='story';

// Already-offscreen desktop arrows may slide along their nearest original
// edge when that projected point sits under a HUD card. Bearing, distance,
// identity and all genuine on-screen icon positions remain unchanged.
function clearDesktopEdge(m,width,height,occupied) {
  if (!m.off || !occupied.length) return m;
  const radius=14, pad=28;
  const safe=(x,y)=>!occupied.some(q=>overlap({left:x-radius,right:x+radius,top:y-radius,bottom:y+radius},q));
  if(safe(m.x,m.y))return m;
  const vertical=Math.min(m.x,width-m.x)<=Math.min(m.y,height-m.y);
  const along=vertical=>{
    const points=occupied.flatMap(q=>vertical?[q.top-radius,q.bottom+radius]:[q.left-radius,q.right+radius]);
    return points.map(pos=>vertical?{x:m.x,y:clamp(pos,pad,Math.max(pad,height-pad))}:{x:clamp(pos,pad,Math.max(pad,width-pad)),y:m.y})
      .filter(p=>safe(p.x,p.y)).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];
  };
  const point=along(vertical)||along(!vertical);
  return point?{...m,...point}:m;
}

// Estimates deliberately reserve the full CSS maximum rather than force a DOM
// layout read per frame. Icons keep true screen projection; only labels move.
export function layoutHudMarkers(items,{width,height,touch=false,mobileFlight=false,target=null,occupied=[]}={}) {
  const margin=4,bottom=touch&&!mobileFlight?Math.max(92,height-130):height;
  const space={left:margin,right:Math.max(margin,width-margin),top:margin,bottom:Math.max(margin,bottom-margin)};
  const busy=target?[target]:[];
  const output=[];
  const ranked=items.map((m,i)=>({...(!touch?clearDesktopEdge(m,width,height,occupied):m),order:i})).sort((a,b)=>
    Number(primary(b))-Number(primary(a)) ||
    ({target:0,objective:1,waypoint:2}[a.importance]??3)-({target:0,objective:1,waypoint:2}[b.importance]??3) ||
    Number(activeStory(b))-Number(activeStory(a)) ||
    relevance(a)-relevance(b)||Number(b.on)-Number(a.on)||finite(a.dist)-finite(b.dist)||a.order-b.order);
  let secondary=0;
  const reserve=(m,required)=>{
    const maxWidth=required?(touch?76:100):(touch?60:82);
    const w=Math.min(maxWidth,Math.max(1,space.right-space.left)),h=Math.min(required?44:29,Math.max(1,space.bottom-space.top));
    const gap=mobileFlight&&['story','job'].includes(m.kind)?8:10;
    const preferredTop=m.y+gap;
    const blocks=!touch&&m.off?occupied:[];
    const free=r=>!busy.some(q=>overlap(r,q))&&!blocks.some(q=>overlap(r,q));
    const at=(x,y)=>{const left=clamp(x-w/2,space.left,Math.max(space.left,space.right-w));const top=clamp(y,space.top,Math.max(space.top,space.bottom-h));return {left,right:left+w,top,bottom:top+h};};
    for(const dy of [0,-h-18,h+5,-2*h-22,2*h+10,-3*h-30,3*h+15])
      for(const dx of [0,w+5,-w-5]){const r=at(m.x+dx,preferredTop+dy);if(free(r))return r;}
    // Critical symbols never disappear. If crowded, place their text into
    // the nearest free label slot across this small bounded screen area.
    // When literally no space exists, keep its projected icon; the full
    // objective/destination remains in the tracker/map, never overlapping.
    if(required){
      const candidates=[];
      for(let y=space.top;y<=space.bottom-h+.5;y+=h+3)for(let x=space.left+w/2;x<=space.right-w/2+.5;x+=w+3)candidates.push(at(x,y));
      candidates.sort((a,b)=>Math.hypot(a.left+w/2-m.x,a.top-preferredTop)-Math.hypot(b.left+w/2-m.x,b.top-preferredTop));
      return candidates.find(free)||null;
    }
    return null;
  };
  for(const m of ranked){
    const required=primary(m), threat=!m.label&&['enemy','ally'].includes(m.kind);
    // Unlabelled threats remain icon-only so awareness is retained; offscreen
    // ordinary enemies don't acquire a misleading distance label.
    if(threat&&!required){output.push({...m,labelVisible:false});continue;}
    if(!required && secondary>=SECONDARY_LIMIT)continue;
    const rect=reserve(m,required);
    if(!rect&&!required)continue;
    if(!required)secondary++;
    if(rect)busy.push(rect);
    const base=mobileFlight&&['story','job'].includes(m.kind)?8:10;
    output.push({...m,labelVisible:!!rect,dx:rect?(rect.left+rect.right)/2-m.x:0,dy:rect?rect.top-m.y-base:0,rect});
  }
  return output;
}

// The layout reserves labels strongest-first. DOM marker stacking is
// later-on-top, so paint the same retained layout weakest-first. A coincident
// side/job/waypoint/threat icon cannot cover the active story's purple diamond,
// while an explicitly locked target still keeps the strongest priority.
export function hudMarkersInPaintOrder(items,options) {
  return layoutHudMarkers(items,options).reverse();
}

// Keep the target's compact hull/shield card and lock text in the relevant
// viewport/lane independent of the world-aligned reticle itself.
export function targetHudPosition(t, bounds, touch=false) {
  if(!t?.on)return null;
  const w=Math.min(touch?78:92,bounds.width),h=Math.min(72,bounds.height);
  const x=clamp(t.x,bounds.left+w/2,Math.max(bounds.left+w/2,bounds.left+bounds.width-w/2));
  const prefer=t.y+32+h>bounds.top+bounds.height?t.y-h-28:t.y+32;
  const top=clamp(prefer,bounds.top,Math.max(bounds.top,bounds.top+bounds.height-h));
  return {dx:x-t.x,dy:top+15-t.y,rect:{left:x-w/2-bounds.left,right:x+w/2-bounds.left,top:top-bounds.top,bottom:top+h-bounds.top}};
}
