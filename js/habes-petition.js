// The First Petition is a local post-council consequence, not a second
// ending or a campaign gate. All positions and people are existing court
// contacts. Only validated, optional Format-2 state lives inside habesCourt.
import {readConvergence} from './convergence-state.js';
const ORIGINS=['crest','plain','local'], WATER=['capacity','reserve'], TRANSIT=['passengers','shifts'], RULINGS=['waitlist','rota'];
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const pick=(v,a)=>a.includes(v)?v:null;
export function cleanPetition(raw){
 const r=plain(raw)?raw:{},origin=pick(r.origin,ORIGINS),water=pick(r.water,WATER),transit=pick(r.transit,TRANSIT),ruling=pick(r.ruling,RULINGS);
 let step=Number.isInteger(r.step)&&r.step>=0&&r.step<=4?r.step:0;
 if(step>=1&&!origin)step=0;if(step>=2&&!(water&&transit))step=1;if(step>=3&&!ruling)step=2;
 return{step,origin:step>=1?origin:null,water:step>=1?water:null,transit:step>=1?transit:null,ruling:step>=3?ruling:null};
}
export function petitionOrigin(flags){
 const c=readConvergence(flags);return c.done.includes('cv_habes')&&['crest','plain'].includes(c.picks.habes)?c.picks.habes:'local';
}
export function petitionAct(raw,action,arg,courtStep,origin='local'){
 const s=cleanPetition(raw);if(courtStep!==8)return null;
 if(action==='start'&&s.step===0&&ORIGINS.includes(origin)){s.step=1;s.origin=origin;}
 else if(action==='water'&&s.step===1&&!s.water&&WATER.includes(arg)){s.water=arg;if(s.transit)s.step=2;}
 else if(action==='transit'&&s.step===1&&!s.transit&&TRANSIT.includes(arg)){s.transit=arg;if(s.water)s.step=2;}
 else if(action==='rule'&&s.step===2&&RULINGS.includes(arg)){s.step=3;s.ruling=arg;}
 else if(action==='verify'&&s.step===3)s.step=4;
 else return null;
 return s;
}
export const PETITION={
 title:'The First Petition',start:'Hear the harbour’s first petition',
 water:{capacity:'Publish actual reservoir capacity',reserve:'Retain an emergency reserve in the account'},
 transit:{passengers:'Give ordinary passengers an auditable waiting list',shifts:'Keep a relief shift for delayed crossings'},
 ruling:{waitlist:'Order a public berth waiting list',rota:'Authorize a witnessed, time-limited pilot rota'},
 verify:'Inspect the enacted harbour register',
 codex:{waitlist:'habes-petition-waitlist',rota:'habes-petition-rota'},
 reward:{waitlist:{credits:150,items:[['sunfruit',2]]},rota:{credits:150,items:[['repair_kit',1]]}}
};
const precedent={crest:'You allowed the house crest in the galactic talks. A crest cannot tell us who waited longest for a berth.',plain:'You asked for plain papers in the galactic talks. Here, the people need a paper they can actually use.',local:'Your local witness work is enough; this petition needs no outside patron.'};
const prior={seat:'The pilots now hold a council seat. A single seat has not settled the mooring queue.',role:'The pilots have a written role without a council vote. Their queue still needs a workable procedure.',refuse:'The pilots were denied a formal role. Residents may still petition; this case cannot silently give them a council seat.'};
const reservoirAccount={capacity:'I entered the measured reservoir capacity for anyone to inspect.',reserve:'I entered the emergency reserve separately; it cannot be promised to the passenger queue.'};
const passengerAccount={passengers:'I asked the harbour to record when households joined the passenger queue.',shifts:'I asked the harbour to keep a relief shift visible for delayed crossings.'};
export function petitionBrief(site,raw,court,origin='local'){
 const s=cleanPetition(raw);
 if(s.step>=3){
  const detail=s.ruling==='waitlist'?'The posted waitlist records application time, berth size and priority exceptions, not noble names.':'A limited relay rota pairs one house clerk and one independent witness; it expires at the next ordinary review.';
  if(site==='odile')return detail+(s.step===3?' Inspect the enacted register with me; the work is not finished until a resident could use it.':' The enacted register has now been witnessed.');
  if(site==='wenna')return reservoirAccount[s.water]+' '+detail+' Reservoir emergency allocation remains separate.';
  if(site==='tarn')return passengerAccount[s.transit]+' '+detail+' The passenger ledger will use it from the next shift.';
  if(site==='council')return detail+' '+reservoirAccount[s.water].replace(/^I /,'Wenna ')+' '+passengerAccount[s.transit].replace(/^I /,'Tarn ')+' The earlier seats and fleet order stand unchanged.';
 }
 if(site==='odile'&&s.step===0)return (prior[court.pilots]||'The court has finished its renewal.')+' Two berths are suitable for the next passenger launch; five households have registered, and the reservoir crews require a relief shift. '+precedent[origin];
 if(site==='wenna'&&s.water&&s.step<=2)return reservoirAccount[s.water]+' The other account comes from Tarn; we can take both to the council.';
 if(site==='wenna'&&s.step===1)return (court.marriage==='betrothal'?'The families expect me to speak for the compact; I speak for the reservoir crews. ':'My own work is the reservoir, not a marriage vote. ')+' The last low-water interval forced an emergency reserve. A public capacity figure is useful, but does it include what cannot be promised?';
 if(site==='tarn'&&s.transit&&s.step<=2)return passengerAccount[s.transit]+' Wenna can speak for the water crews herself.';
 if(site==='tarn'&&s.step===1)return (court.marriage==='letters'?'Wenna and I still write rather than speak for one another. ':'The family argument does not move a passenger ship. ')+' Some registered households waited through two departures; the pilot relief shift is already thin. We can publish a fair queue or retain a visible reserve shift.';
 if(site==='council'&&s.step===2)return 'Wenna requests '+(s.water==='reserve'?'a separately protected emergency reserve':'publication of actual capacity')+', and Tarn recommends '+(s.transit==='shifts'?'a visible relief shift':'an auditable passenger waiting list')+'. '+(prior[court.pilots]||'The earlier council result remains.')+' Decide between a public waiting list with disclosed exceptions and a witnessed rota with a review date. Neither grants a new vote, marriage or permission to disclose the sealed fleet order.';
 if(site==='odile'&&s.step===1)return 'Hear Wenna at the Aulren glasshouses and Tarn at the Tessivar harbour. Their accounts are independent; you may visit either first.';
 if(site==='odile'&&s.step===2)return 'Take both accounts back to the Glassmere renewal council. The decision is a rule for using berths, not a second charter.';
 return '';
}
export function petitionObjective(raw){
 const s=cleanPetition(raw);
 if(s.step===1)return s.water?['Hear Tarn’s passenger account','tarn']:['Hear Wenna’s reservoir account','wenna'];
 if(s.step===2)return ['Take both recorded accounts to the renewal council','council'];
 if(s.step===3)return ['Return to Odile and inspect the enacted harbour register','odile'];
 return null;
}
