// Save schema and the shared surface/orbit state machine.
import { G } from './core.js';
import { cleanPetition, PETITION } from './habes-petition.js';
import { CODEX } from './journal.js';
import { registerContact } from './relations.js';

for(const [id,name] of [['habes-wenna','Wenna Aulren'],['habes-tarn','Tarn Tessivar'],['habes-odile','Harbour master Odile Varre'],['habes-halric','Steward Halric Aulren'],['habes-corvane','Lady Corvane Tessivar']])registerContact(id,name,'Habes');
const MARRIAGE=['betrothal','refuse','letters'],PILOTS=['seat','role','refuse'],ORDER=['publish','quiet'];
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const pick=(v,list)=>list.includes(v)?v:null;
// Steps: 0 waiting, 1 two charter copies, 2 two house heads, 3 marriage
// choice, 4 harbour master and ledger (pilots choice), 5 fleet order in
// orbit, 6 publish or keep it quiet, 7 renewal council, 8 closed.
export function cleanCourt(raw){
 const a=plain(raw)?raw:{};let step=int(a.step,8),seen=int(a.seen,31);
 const marriage=pick(a.marriage,MARRIAGE),pilots=pick(a.pilots,PILOTS),order=pick(a.order,ORDER);
 if(step>=2&&(seen&3)!==3)step=1;if(step>=3&&(seen&12)!==12)step=2;if(step>=4&&!marriage)step=3;
 if(step>=5&&!pilots)step=4;if(step>=7&&!order)step=6;if(step===0)seen=0;
 const safe={step,seen,marriage:step>=4?marriage:null,pilots:step>=5?pilots:null,order:step>=7?order:null};
 if(step===8&&Object.hasOwn(a,'petition'))safe.petition=cleanPetition(a.petition);return safe;
}
// Pure transitions; a stale or repeated action returns null.
export function courtAct(state,action,arg,first){
 const s=cleanCourt(state),n=s.step;
 if(action==='open'&&n===0&&first===7)s.step=1;
 else if(action==='read'&&n===1&&(arg===0||arg===1)&&!(s.seen&1<<arg)){s.seen|=1<<arg;if((s.seen&3)===3)s.step=2;}
 else if(action==='house'&&n===2&&(arg===2||arg===3)&&!(s.seen&1<<arg)){s.seen|=1<<arg;if((s.seen&12)===12)s.step=3;}
 else if(action==='marriage'&&n===3&&MARRIAGE.includes(arg)){s.marriage=arg;s.step=4;}
 else if(action==='harbour'&&n===4&&!(s.seen&16))s.seen|=16;
 else if(action==='pilots'&&n===4&&(s.seen&16)&&PILOTS.includes(arg)){s.pilots=arg;s.step=5;}
 else if(action==='order'&&n===5)s.step=6;
 else if(action==='decide'&&n===6&&ORDER.includes(arg)){s.order=arg;s.step=7;}
 else if(action==='council'&&n===7)s.step=8;
 else return null;
 return s;
}
// One account of each recorded decision, reused by the journal and council.
// Ending identifiers are the original four; their prose must not pretend that
// an alternative pilot or fleet disposition was selected.
export const COURT_DECISION=Object.freeze({
 marriage:Object.freeze({
  betrothal:'The public betrothal brings the houses into their proposed joint vote.',
  refuse:'Wenna and Tarn refused a public betrothal; neither family can cite their consent.',
  letters:'The heirs’ letters remain on record; no compact marriage has been entered.'
 }),
 pilots:Object.freeze({
  seat:'A pilots’ chair stands beside the two houses.',
  role:'The harbour pilots receive a written role without a council vote.',
  refuse:'The pilots leave without a formal role or council seat.'
 }),
 order:Object.freeze({
  publish:'The fleet’s unsigned order hangs in the public gallery for anyone to read.',
  quiet:'The fleet’s unsigned order remains sealed in this record.'
 })
});
export function courtEnding(s,first){
 const c=cleanCourt(s);if(c.step<7)return null;
 const id=c.pilots==='seat'&&c.order==='publish'?'third-seat':c.marriage==='betrothal'&&c.pilots!=='seat'?'joined-houses':c.order==='quiet'&&c.pilots==='refuse'?'quiet-crown':'written-balance';
 const T={
  'third-seat':['The Third Seat','The council restores the struck line.'],
  'joined-houses':['The Joined Houses','The renewal passes quickly, and the petition court fills with people asking who will check a single house.'],
  'quiet-crown':['The Quiet Crown','The Crown keeps its calm, and Sena Rell starts a third copy of the register that she shows nobody.'],
  'written-balance':['The Written Balance','No claimant gets every term it wanted. Every renewal from now on must be read aloud in the hall.']
 }[id];
 const after={audit:'The independent auditors sign the minutes.',joint:'Both house keys turn in the same lock.',crown:"The Regent’s review clock starts again."}[first]||'';
 return {id,title:T[0],text:[T[1],COURT_DECISION.marriage[c.marriage],COURT_DECISION.pilots[c.pilots],COURT_DECISION.order[c.order],after].filter(Boolean).join(' ')};
}
const LORE={
 'habes-second-register':{id:'habes-second-register',cat:'places',title:'The Second Register',text:'The founding charter had three signatories. The third, a guild of harbour pilots from the closed-register years, was struck from the public copy and survives only in the Silverfall almanac.'},
 'habes-fleet-review':{id:'habes-fleet-review',cat:'places',title:'The Fleet in Review',text:'Court carriers, garden frigates and ceremonial yachts that leave dock only for coronations and renewals. Who commands them during a vacancy has never been written down.'},
 'habes-lantern-drift':{id:'habes-lantern-drift',cat:'places',title:'The Lantern Drift',text:'An ionized nebula around the Habes system. For three centuries only pilots on a closed register could cross it; the charter opened the register, and the old pilot families still argue about the price.'}
};
Object.assign(CODEX,LORE);
for(const [ruling,id] of Object.entries(PETITION.codex))CODEX[id]={id,cat:'places',title:ruling==='waitlist'?'The first public berth register':'The witnessed harbour rota',text:ruling==='waitlist'?'The register lists times, berth sizes and declared exceptions rather than family names. The earlier Crown renewal remains binding.':'The limited harbour rota pairs a house clerk with an independent witness and expires at review. No council vote was reassigned.'};

// Orbit half: read the unsigned order at the court carrier while flying slowly.
export function courtOrbitStep(flags=G.flags){
 const s=cleanCourt(flags.habesCourt);if(s.step!==5)return false;const n=courtAct(s,'order');if(!n)return false;flags.habesCourt=n;return true;
}
