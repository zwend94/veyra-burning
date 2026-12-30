import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const { G,V3 }=await imp('core.js'),F=await imp('metropolitan-plan.js');const {VEH}=await imp('ships.js');
console.log(Object.entries(VEH||{}).map(([k,v])=>k+':'+v.r+(v.big?'big':'')).join(' '));
let c=0;for(const pad of [[-1090,-1035],[-1150,-1035],[-1150,-1090],[-1090,-1090],[-1150,-1145],[-1090,-1145]]){let m=1e9;for(const b of F.fabricBoxes)if(b.y1>30.2&&b.y0<45&&b.x1>-1240&&b.x0<-1000&&b.z1>-1240&&b.z0<-1000){const dx=Math.max(b.x0-pad[0],0,pad[0]-b.x1),dz=Math.max(b.z0-pad[1],0,pad[1]-b.z1);m=Math.min(m,Math.hypot(dx,dz))}console.log(pad.join(),'nearest solid',m.toFixed(1))}
