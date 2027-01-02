// Pure optional contemporary practice save and progression.
export const CINDER_PRACTICE=Object.freeze({east:[-685,18,737],west:[-713,18,728],register:[-714,18,740]});
const choice=(v,vals)=>vals.includes(v)?v:null;
export function cleanCinderPractice(raw){
 const f=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};let step=Number.isInteger(f.step)&&f.step>=0&&f.step<=2?f.step:0;
 const method=choice(f.method,['count','uncertain']);if(step&&!method)step=0;
 return {step,method:step?method:null,last:Number.isSafeInteger(f.last)&&f.last>=0?f.last:null,visits:Number.isSafeInteger(f.visits)&&f.visits>=0?f.visits:0,interpretation:choice(f.interpretation,['discipline','attention'])};
}
export function practiceAct(raw,kind,value,day,unlocked){
 if(!unlocked||!Number.isSafeInteger(day)||day<0)return null;const f=cleanCinderPractice(raw);
 if(f.last!==null&&day<=f.last)return null;
 if(kind==='observe'&&f.step===0&&['count','uncertain'].includes(value)){f.step=1;f.method=value;}
 else if(kind==='compare'&&f.step===1&&value==='paired')f.step=2;
 else if(kind==='record'&&f.step===2&&['discipline','attention'].includes(value)){f.step=0;f.method=null;f.last=day;f.visits++;f.interpretation=value;}
 else return null;return f;
}
