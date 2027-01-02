const choices={account:['local','shared'],allocation:['essential','work'],term:['cooperative','civic','review'],alcove:['seats','supplies'],court:['garden','study']};
export function greenState(raw){
 const f=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 let step=Number.isInteger(f.step)&&f.step>=0&&f.step<=6?f.step:0;
 const get=k=>choices[k].includes(f[k])?f[k]:null;
 const account=get('account'),allocation=get('allocation'),term=get('term');
 if(step>=3&&!account)step=2;if(step>=5&&!allocation)step=4;if(step>=6&&!term)step=5;
 return {step,account:step>=3?account:null,allocation:step>=5?allocation:null,term:step===6?term:null,seen:Number.isInteger(f.seen)&&f.seen>=0&&f.seen<=3?f.seen:0,day:step===6&&Number.isInteger(f.day)&&f.day>=0?f.day:null,service:step===6&&['assigned','read'].includes(f.service)?f.service:null,visits:step===6&&Number.isSafeInteger(f.visits)&&f.visits>=0?f.visits:0,adviser:step===6&&f.adviser===true,alcove:step===6?get('alcove'):null,court:step===6?get('court'):null};
}
export function greenAct(raw,action,arg,base){
 if(base!==4)return null;const f=greenState(raw);
 if(action==='start'&&f.step===0)f.step++;
 else if(action==='read1'&&f.step===1)f.step++;
 else if(action==='account'&&f.step===2&&choices.account.includes(arg)){f.account=arg;f.step++;}
 else if(action==='read2'&&f.step===3)f.step++;
 else if(action==='allocation'&&f.step===4&&choices.allocation.includes(arg)){f.allocation=arg;f.step++;}
 else if(action==='term'&&f.step===5&&choices.term.includes(arg)){f.term=arg;f.step++;}
 else if(action==='find'&&(arg===1||arg===2)&&!(f.seen&arg))f.seen|=arg;
 else if(action==='serviceStart'&&f.step===6&&!f.service&&Number.isInteger(arg)&&arg>=0&&(f.day===null||arg>f.day)){f.service='assigned';}
 else if(action==='serviceRead'&&f.step===6&&f.service==='assigned')f.service='read';
 else if(action==='serviceClose'&&f.step===6&&f.service==='read'&&Number.isInteger(arg)&&arg>=0&&(f.day===null||arg>f.day)){f.service=null;f.day=arg;f.visits++;}
 else if((action==='alcove'||action==='court')&&f.step===6&&!f[action]&&choices[action].includes(arg))f[action]=arg;
 else if(action==='adviser'&&f.step===6&&typeof arg==='boolean'&&arg!==f.adviser)f.adviser=arg;
 else return null;return f;
}
export function greenObjective(raw){
 const f=greenState(raw);
 if(f.step<6)return [null,[0,'record','The Common Step · I','Inspect the cooperative account at Aureate Terrace.'],[0,'contact','The Common Step · I','Speak to merchant representative Vela Norr about account custody.'],[1,'record','The Common Step · II','Follow the paved verdant road to Highwater Court and compare its maintenance record.'],[1,'contact','The Common Step · II','Hear Civic Custodian Oren Vale and choose a maintenance priority.'],[0,'contact','The Common Step · III','Return to Vela at Aureate Terrace and decide what both precincts agree.']][f.step];
 if(f.service==='assigned')return [1,'record','Green delivery register','Visit the Highwater maintenance record and check the new delivery entry.'];
 if(f.service==='read')return [0,'contact','Green delivery register','Return to Vela and file the dated copy.'];return null;
}
