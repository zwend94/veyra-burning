// visible pieces/blocks at walkable height that a body passes through, and solid boxes without art
import {imp} from '/home/claude/veyra-burning/tests/node-dom.mjs';
const F=await imp('metropolitan-plan.js');const near=[];
const solidAt=(x,y,z)=>{near.length=0;F.fabricNear(x,z,.01,near);return near.some(b=>y>b.y0&&y<b.y1)};
const out=[];for(const p of F.RISE.pieces){if(p.solid||p.glow&&p.h<.3)continue;const v=p.w*p.h*p.d;if(p.h<.5||Math.min(p.w,p.d)<.25&&Math.max(p.w,p.d)<.4)continue;const s=solidAt(p.x,p.y,p.z);if(!s&&v>.6)out.push([v.toFixed(1),p.x.toFixed(1),p.y.toFixed(1),p.z.toFixed(1),p.w.toFixed(1),p.h.toFixed(1),p.d.toFixed(1),p.c.toString(16)])}
out.sort((a,b)=>b[0]-a[0]);console.log(out.length);out.slice(0,45).forEach(o=>console.log(o.join(' ')));
// planted tree trunks solid? glow collars?
const k=F.UNDER.map(u=>[u.id,u.hull.length,u.shacks.length,u.glow.length]);console.log(JSON.stringify(k),F.RISE.blocks.length,F.RISE.pieces.length,F.RISE.signs.length);
// shacks overlapping each other / overhanging ledges / inside tier
let ov=0,air=0;for(const u of F.UNDER){u.shacks.forEach((s,i)=>{for(const t of u.shacks.slice(i+1))if(Math.abs(s.x-t.x)<(s.w+t.w)/2-1&&Math.abs(s.z-t.z)<(s.d+t.d)/2-1&&s.y0===t.y0)ov++;
 const led=u.hull.find(h=>Math.abs(h.y1-s.y0)<.01&&h.y1-h.y0<2);if(led&&(Math.abs(s.x-led.x)+s.w/2>led.w/2+.3||Math.abs(s.z-led.z)+s.d/2>led.d/2+.3))air++})}console.log('shack overlaps',ov,'overhang',air);
