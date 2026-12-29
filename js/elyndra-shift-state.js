// An optional, daily two-room coast shift after the charter. No replacement
// for the charter, the Heat Between, or existing six field studies.
export function cleanShift(raw){
 const v=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 let step=Number.isInteger(v.step)&&v.step>=0&&v.step<=3?v.step:0;
 const method=['compare','uncertain'].includes(v.method)?v.method:null;
 if(step>=2&&!method)step=1;
 return {step,method:step>=2?method:null,last:Number.isInteger(v.last)&&v.last>=0?v.last:null,visits:Number.isSafeInteger(v.visits)&&v.visits>=0?v.visits:0};
}
export function shiftAct(raw,action,arg,charter){
 if(charter!==7)return null;
 const f=cleanShift(raw);
 if(action==='start'&&f.step===0&&Number.isInteger(arg)&&arg>=0&&(f.last===null||arg>f.last))f.step=1;
 else if(action==='read'&&f.step===1&&['compare','uncertain'].includes(arg)){f.method=arg;f.step=2;}
 else if(action==='check'&&f.step===2&&arg==='one')f.step=3;
 else if(action==='cancel'&&f.step>0){f.step=0;f.method=null;}
 else if(action==='report'&&f.step===3&&Number.isInteger(arg)&&arg>=0&&(f.last===null||arg>f.last)){f.last=arg;f.visits++;f.step=0;f.method=null;}
 else return null;return f;
}
export const shiftObjective=raw=>[null,{key:'sal',title:'Pelagic working shift',text:'Meet Keeper Sal in the western specimen lab and choose how to record the paired observation.'},{key:'orla',title:'Pelagic working shift',text:'Read the outbound packing register with Dispatcher Orla and resolve the duplicated tag.'},{key:'fara',title:'Pelagic working shift',text:'Return to Shift Lead Fara in the east operations hall and file both observations.'}][cleanShift(raw).step];
