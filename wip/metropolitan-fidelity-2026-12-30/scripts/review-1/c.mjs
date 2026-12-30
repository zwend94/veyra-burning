import {imp} from '/home/claude/veyra-burning/tests/node-dom.mjs';
const F=await imp('metropolitan-plan.js'),P=await imp('connected-worlds-plan.js'),R=await imp('road.js');
const p=P.compactBoulevardPlan();
// anything drawn covering the upper street centre line?
for(let x=-1092;x<-1012;x+=8){const y=R.roadHeight(p,x,-1308);const c=F.RISE.pieces.filter(q=>Math.abs(q.x-x)<q.w/2+2&&Math.abs(q.z+1308)<q.d/2+.1&&q.y+q.h/2>y-.05&&q.y-q.h/2<y+.5);console.log(x,y.toFixed(3),(52+(-1008-x)*8/87).toFixed(3),c.length)}
