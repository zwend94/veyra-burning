// Bounded local village activity; ordinary shared inventory, contact and
// format-2 save compatibility. No competing narrative or progression.
export function cleanReefVillage(raw){
 const v=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},policy=['shared','reserved'].includes(v.policy)?v.policy:null;
 let step=Number.isInteger(v.step)&&v.step>=0&&v.step<=3?v.step:0;
 const reading=['normal','uncertain'].includes(v.reading)?v.reading:null;
 if(step>=2&&!reading)step=1;if(step>=3&&!['shared','reserved'].includes(v.decision))step=2;
 return{step,reading:step>=2?reading:null,decision:step>=3?v.decision:null,policy,last:Number.isInteger(v.last)&&v.last>=0?v.last:null,visits:Number.isSafeInteger(v.visits)&&v.visits>=0?v.visits:0};
}
export function reefVillageAct(raw,action,arg,day){
 const f=cleanReefVillage(raw);
 if(action==='start'&&f.step===0&&Number.isInteger(day)&&day>=0&&(f.last===null||day>f.last))f.step=1;
 else if(action==='read'&&f.step===1&&['normal','uncertain'].includes(arg)){f.step=2;f.reading=arg;}
 else if(action==='decide'&&f.step===2&&['shared','reserved'].includes(arg)){f.step=3;f.decision=arg;}
 else if(action==='file'&&f.step===3&&Number.isInteger(day)&&day>=0&&(f.last===null||day>f.last)){f.step=0;f.policy=f.decision;f.decision=null;f.reading=null;f.last=day;f.visits=Math.min(99999,f.visits+1);}
 else return null;return f;
}
