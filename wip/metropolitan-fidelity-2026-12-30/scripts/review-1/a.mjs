import {imp} from '/home/claude/veyra-burning/tests/node-dom.mjs';
const P=await imp('connected-worlds-plan.js'),F=await imp('metropolitan-plan.js'),R=await imp('road.js'),C=await imp('city.js');
const p=P.compactBoulevardPlan();
console.log(p.rows.length);
p.rows.forEach((r,i)=>{const c=r.center,on=t=>{const a=r.left[1]+(r.right[1]-r.left[1])*Math.hypot(c[0]-r.left[0],c[2]-r.left[2])/Math.hypot(r.right[0]-r.left[0],r.right[2]-r.left[2]);return a};
 if(c[2]<-1249)console.log(i,c.map(v=>v.toFixed(2)).join(),'L',r.left.map(v=>v.toFixed(2)).join(),'R',r.right.map(v=>v.toFixed(2)).join(),'dash',(c[1]+.02-on()).toFixed(3))});
