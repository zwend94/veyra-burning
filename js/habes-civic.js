// Habes local civil activities. All records remain bounded optional Format-2
// data; the original royal campaign ending is never changed by a side case.
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const SETTLEMENTS=Object.freeze({
 ledger:{label:'Register each claimant separately',text:'The transport cooperative retains its own passenger account. Aulren must publish maintenance certificates before adding a fee.'},
 pool:{label:'Approve a jointly held service trust',text:'Residents and both houses hold a key to the trust. All disbursements must appear on the same register.'},
 defer:{label:'Refer the disputed renewal to a public hearing',text:'No witness has conceded a claim. Receipts remain public and the fee is held in review.'}
});
export const RECEPTION=Object.freeze({
 open:{label:'Reserve a public gallery for residents',text:'The reception keeps one public gallery open. Every household may nominate a guest, even without a house patron.'},
 separate:{label:'Give each house its own audience',text:'Separate audiences keep the houses from speaking for one another. Each must publish its own guest list and answer residents directly.'}
});
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const validDay=n=>Number.isInteger(n)&&n>=0&&n<=1000000;
export function cleanCivic(raw){
 const q=plain(raw)?raw:{},c=plain(q.mediation)?q.mediation:{},d=plain(q.dispatch)?q.dispatch:{};
 let stage=int(c.stage,4),papers=int(c.papers,7),resolution=Object.hasOwn(SETTLEMENTS,c.resolution)?c.resolution:null;
 if(!stage)papers=0;
 if(stage>=2&&papers!==7)stage=1;
 if(stage===1&&papers===7)stage=2;
 if(stage>=3&&!resolution)stage=2;
 const liaison=stage===4&&['guide','independent'].includes(q.liaison)?q.liaison:null;
 const reception=plain(q.reception)?q.reception:{}, heard=liaison?int(reception.heard,3):0, accepted=!!liaison&&reception.accepted===true;
 const choice=accepted&&heard===3&&Object.hasOwn(RECEPTION,reception.choice)?reception.choice:null;
 return {mediation:{stage,papers,resolution:stage>=3?resolution:null},liaison,reception:{accepted,heard:accepted?heard:0,choice},
 dispatch:{day:validDay(d.day)?d.day:-1,stage:validDay(d.day)?int(d.stage,4):0}};
}
// A daily courier follows a fixed three-stop sequence and retains unfinished
// receipts across saves and departures. A date sent backwards never reopens it.
export function dispatchView(raw,today){
 const d=cleanCivic({dispatch:raw}).dispatch;
 if(!validDay(today))return d;
 return today>d.day?{day:today,stage:0}:d;
}
export function civicAction(raw,action,arg,today){
 const s=cleanCivic(raw),m=s.mediation;
 if(action==='accept'&&m.stage===0)m.stage=1;
 else if(action==='paper'&&m.stage===1&&int(arg,2)===arg&&!(m.papers&1<<arg)){
  m.papers|=1<<arg;if(m.papers===7)m.stage=2;
 }else if(action==='resolve'&&m.stage===2&&Object.hasOwn(SETTLEMENTS,arg)){m.resolution=arg;m.stage=3;}
 else if(action==='close'&&m.stage===3)m.stage=4;
 else if(action==='liaison'&&m.stage===4&&!s.liaison&&['guide','independent'].includes(arg))s.liaison=arg;
 else if(action==='reception-accept'&&s.liaison&&!s.reception.accepted)s.reception.accepted=true;
 else if(action==='reception-hear'&&s.reception.accepted&&!s.reception.choice&&[0,1].includes(arg)&&!(s.reception.heard&1<<arg))s.reception.heard|=1<<arg;
 else if(action==='reception-choose'&&s.reception.accepted&&s.reception.heard===3&&!s.reception.choice&&Object.hasOwn(RECEPTION,arg))s.reception.choice=arg;
 else if(action.startsWith('dispatch-')&&validDay(today)){
  const d=dispatchView(s.dispatch,today);if(d.day!==today)return null;
  const expected=['dispatch-accept','dispatch-aulren','dispatch-tessivar','dispatch-return'][d.stage];
  if(action!==expected)return null;d.stage++;s.dispatch=d;
 }else return null;
 return s;
}
