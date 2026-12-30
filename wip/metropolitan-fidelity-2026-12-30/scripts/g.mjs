import {compactBoulevardPlan} from '/home/claude/veyra-burning/js/connected-worlds-plan.js';
import {roadHeight} from '/home/claude/veyra-burning/js/road.js';
const p=compactBoulevardPlan();
for(const z of [-1300.7,-1303.4,-1308,-1313])console.log(z,[-1012,-1020,-1040,-1060,-1080,-1088,-1092].map(x=>[x,roadHeight(p,x,z).toFixed(2)].join(':')).join(' '));
for(const x of [-1001,-1008,-1013])console.log(x,[-1249,-1256,-1270,-1290,-1304,-1310].map(z=>[z,roadHeight(p,x,z).toFixed(2)].join(':')).join(' '));
console.log(p.rows.filter(r=>Math.abs(r.center[2]+1308)<.01).filter((_,i)=>i%8==0).map(r=>JSON.stringify([r.left,r.right].map(q=>q.map(v=>+v.toFixed(1))))).join('\n'));
