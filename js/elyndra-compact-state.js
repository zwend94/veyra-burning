// A pure, optional Format-2 record, nested in the existing local charter.
// Every decision is a bounded enum; malformed saves cannot jump ahead or earn twice.
export const WITNESS=['open','redact'],CUSTODY=['local','joint'],ACCORD=['publish','review','hold'];
const pick=(v,values)=>values.includes(v)?v:null;
export function cleanCompact(raw){
 const a=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 let step=Number.isInteger(a.step)&&a.step>=0&&a.step<=5?a.step:0;
 const witness=pick(a.witness,WITNESS),custody=pick(a.custody,CUSTODY),accord=pick(a.accord,ACCORD);
 if(step>=3&&!witness)step=2;if(step>=4&&!custody)step=3;if(step===5&&!accord)step=4;
 const seen=Number.isInteger(a.seen)&&a.seen>=0&&a.seen<=3?a.seen:0;
 const daily=Number.isInteger(a.daily)&&a.daily>=0?a.daily:null;
 return {step,witness:step>=3?witness:null,custody:step>=4?custody:null,accord:step>=5?accord:null,seen,daily:step===5?daily:null};
}
export function compactAct(raw,action,arg,charter){
 if(charter!==7)return null;
 const s=cleanCompact(raw);
 if(action==='start'&&s.step===0)s.step=1;
 else if(action==='gauge'&&s.step===1)s.step=2;
 else if(action==='witness'&&s.step===2&&WITNESS.includes(arg)){s.witness=arg;s.step=3;}
 else if(action==='custody'&&s.step===3&&CUSTODY.includes(arg)){s.custody=arg;s.step=4;}
 else if(action==='accord'&&s.step===4&&ACCORD.includes(arg)){s.accord=arg;s.step=5;}
 else if(action==='discover'&&(arg===1||arg===2)&&!(s.seen&arg))s.seen|=arg;
 else if(action==='daily'&&s.step===5&&Number.isInteger(arg)&&arg>=0&&(s.daily===null||arg>s.daily))s.daily=arg;
 else return null;
 return s;
}
export function compactObjective(raw){
 const s=cleanCompact(raw);
 return [
  null,
  {spot:'barometer',title:'The Heat Between · I',text:'Visit Cinder Steps south of Silent Basin; examine the paired geothermal gauge.'},
  {spot:'witness',title:'The Heat Between · II',text:'Hear Witness Iren Voss in the basalt sanctuary and choose how to record the testimony.'},
  {spot:'steward',title:'The Heat Between · III',text:'Hear Heat Steward Nera Aven at Vesper Cells and agree on inspection custody.'},
  {spot:'researcher',title:'The Basin Accord',text:'Return to Hydrographer Mera Senn at Pelagic Exchange and ratify a workable agreement.'}
 ][s.step]||null;
}
export function compactReply(raw,who){
 const s=cleanCompact(raw);
 if(s.step<3)return '';
 const w=s.witness==='open'?'The reading is public with its uncertainty.':'The witnesses retain their names; only the measurement is shared.';
 if(who==='witness')return w+(s.accord==='hold'?' Nobody can call an unfinished account consent.':s.accord==='review'?' Both groups can examine the disagreement again.':s.accord==='publish'?' The account can be examined outside the cells.':'');
 const c=s.custody==='joint'?'The joint log has two custodians.':s.custody==='local'?'Our crews hold the primary record.':'The heat log still needs a custodian.';
 if(who==='steward')return c+(s.accord==='hold'?' The renewal waits for another safe inspection.':s.accord?' The academy has recorded the terms.':'');
 if(s.step===5)return {publish:'The agreement publishes the observations and separate corrections, not a verdict about the Hush.',review:'The agreement protects the testimony until a paired review establishes the record.',hold:'The report keeps the finding unresolved. The crews retained their heat allocation.'}[s.accord]+' '+c;
 return w+' '+c;
}
