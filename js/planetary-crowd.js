// Surface crowds share the same walk graph and interaction UI. A local
// profile changes only the occupations and ambient conversation, never jobs,
// rewards or campaign state. Unknown/legacy zones retain Veyra's existing pool.
const worlds={
 kharuun:{
  fallback:['water keeper','freight clerk','repair technician','route driver'],unit:'pump service unit',
  lines:['A charged water account is no use if the pump is dry.','Nobody here can afford to waste a spare fitting.','Every freight receipt needs a second copy.'],
  work:'Ask the settlement contact or local contract board about the current work and receipts.',
  places:{
   ashwater:[['well keeper','windpump fitter'],['The well square is where I check the day’s allotment.','Ashwater keeps its spare filters under the market shade.']],
   wells:[['terrace tender','flume maintainer'],['The spring’s flow is measured before anyone opens a branch line.','Verdant Wells counts the beds and the water separately.']],
   reach:[['route witness','survey clerk'],['A found inscription is an observation, not a title to its owner.','The Reach keeps copies where visitors can ask to see them.']],
   glass:[['salvage sorter','freight witness'],['Glass Expanse records what was found separately from who can lawfully keep it.','The sorting canopy is the best place to check the returned fittings.']],
   redscar:[['wash observer','independent driver'],['Redscar posts the wash gauge with the date beside it.','The canyon road is why I keep a repair kit and a spare filter.']],
   irongrave:[['reclamation fitter','yard registrar'],['Irongrave’s reclaimed shelves should list usable parts, not promises.','The public yard account is the place to check a return.']]
  },
  aftermath:f=>f.kharuun?.act5?.step===4?({metered:'The water readings are public now. I compare the allotments with yesterday’s.',brokered:'The water brokers have a recorded public agreement to honour.',freed:'Neighbours keep the shared water account. The next repair is still ours to make.'})[f.kharuun.act5.choice]:null
 },
 elyndra:{
  fallback:['field observer','archive reader','tide researcher','conservation steward'],unit:'environment monitor',
  lines:['The Open Measure teaches us to keep the observation separate from the conclusion.','A survey does not give its reader the right to disturb a site.','An empty column can mean nobody measured it, not that nothing happened.'],
  work:'Ask a charter contact about a regional survey or the local observation register.',
  places:{
   crownwater:[['reading hall keeper','academy reader'],['The Crownwater reading hall admits questions without requiring agreement.','The garden records a seasonal change every time a reader arrives.']],
   'verdant-reach':[['wildlife observer','fern steward'],['Our tidewing count has a time and a place. We do not turn a single sighting into a census.','The fern reserve is a good place to stand still for a while.']],
   'shattered-coast':[['reef steward','salvage clerk'],['The salvage court separates the condition of a fragment from its licence.','The port’s sorted stock is for repair, not a claim to the reef.']],
   'skyroot-highlands':[['instrument reader','highland caretaker'],['Both highland stations keep their own weather record.','The monastery’s instruments need calibration even on a clear day.']],
   'silent-basin':[['survey reader','site caretaker'],['Those foundations are unattributed. I intend to leave that word in the register.','A reversible shelter protects the survey without claiming the ruins.']],
   'drowned-archive':[['pressure engineer','archive conservator'],['The dry register is where we compare readings before any wet work.','A blank in an archive is not permission to invent the missing record.']]
  },
  aftermath:f=>f.elyndra?.step===7?({preserve:'The charter puts preservation first. We can still make useful observations.',licensed:'Licenced reading requires a condition report; the restriction is part of the record.',sealed:'The sealed record remains a record. We can discuss its limits without opening it.'})[f.elyndra.choice]:null
 },
 chandra:{
  fallback:['public clerk','civic researcher','ceramics trader','council attendee'],unit:'civic records unit',
  lines:['The Assembly of Tables seats people who will disagree in public.','A public receipt and a public explanation are not quite the same thing.','The lake is a public inheritance, not the rear garden of a ministry.'],
  work:'Ask the civic contacts about public service and the dated regional duty on the noticeboard.',
  places:{
   'chandra-votive':[['assembly clerk','public witness'],['The public forum is for watching an argument, not just its vote.','The Assembly keeps the objection with the decision.']],
   'chandra-lakecrest':[['shore observer','diplomatic estate keeper'],['Lakecrest keeps a public path along the lake.','I check the shoreline log before the passenger launch.']],
   'chandra-orchard':[['orchard researcher','academy registrar'],['Orchard Rise keeps the harvest and the research records in different ledgers.','At the academy an objection is part of the reading, not an interruption.']]
  },
  aftermath:f=>f.chandra?.step===9?({review:'The Assembly has a recorded review date; I want to see the evidence at the next hearing.',sunset:'The temporary authority has a sunset. It is worth checking whether the deadline is observed.'})[f.chandra.reform]:null
 },
 habes:{
  fallback:['charter clerk','estate steward','passenger registrar','garden designer'],unit:'household service unit',
  lines:['The Kept Crown receives public petitions, not only invitations from the houses.','Every banquet has an account. Someone has to check the service charge.','The charter is useful only if a person outside a house can read it.'],
  work:'Ask the public charter office or the regional service contacts about the current petitions and dispatches.',
  places:{
   glassmere:[['court registrar','atelier artisan'],['The public court gallery is open to visitors without a house invitation.','Glassmere’s second register matters as much as the first.']],
   'aulren-terrace':[['reservoir steward','garden attendant'],['Aulren’s terraces keep their maintenance accounts beside the reservoir records.','A water garden takes work even when it is quiet.']],
   'tessivar-quay':[['manifest clerk','passenger attendant'],['The passenger manifest records the fare and the service separately.','The reception terrace is where passengers can ask for their receipts.']],
   silverfall:[['hill garden keeper','retreat attendant'],['The waterfall path belongs to all visitors, not only the estate guests.','The hill gardens look different after the mist has lifted.']],
   'quiet-isle':[['resort steward','petition lodge clerk'],['The independent lodge receives petitions without a house intermediary.','At the resort the garden game is open to any visitor.']]
  },
  aftermath:f=>f.habes?.step===7?({audit:'Residents can challenge a recorded account now. I keep my copy.',joint:'The common compact has fixed passage fees; I check the posted terms before travelling.',crown:'The Crown remains, but the renewal hearing still needs its public record.'})[f.habes.choice]:null
 }
};
// Read the *existing* optional local-work record, never initialize or mutate it
// during conversation. Bounded values match local-work.js' production rules.
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const own=(v,k)=>record(v)&&Object.hasOwn(v,k)?v[k]:undefined;
const bounded=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
const rows=new Set(['rows-tally','rows-kettle','rows-rivet','rows-lamp','rows-paper']);
const waterTowns=new Set(['redscar','irongrave','glass','reach']);
const civicPlaces=new Set(['chandra-votive','chandra-lakecrest','chandra-orchard']);
const courtPlaces=new Set(['glassmere','aulren-terrace','tessivar-quay','silverfall','quiet-isle']);
export function regionalWorkLine(zone,place,flags={}){
 const work=own(flags,'work');if(!record(work))return null;
 if(zone==='city'&&rows.has(place)){
  const good=own(own(own(work,'round'),'will'),place);
  if(bounded(good,1,12))return good>=6?'The Concord doors remember your rounds. Some of the counters know you well enough to put a parcel aside.':'You finished the Concord round. The doors have spoken kindly of a courier who kept the order.';
 }
 if(zone==='kharuun'&&waterTowns.has(place)){
  const t=own(own(own(work,'water'),'tanks'),place),clock=own(own(flags,'econ'),'clock');
  if(record(t)&&bounded(t.v,0,100)&&bounded(t.at,0,Number.MAX_SAFE_INTEGER)&&bounded(clock,t.at,Number.MAX_SAFE_INTEGER)){
   const level=Math.max(0,t.v-(clock-t.at)/75);
   return level>=75?'The public tank is holding well. The last water delivery bought us some breathing room.':level>=45?'The public tank has enough for now. We still keep an eye on the gauge.':level<20?'The public tank has nearly run dry again. A settled receipt cannot fill it.':'There is water in the tank, but not much. Each delivery counts.';
  }
 }
 if(zone==='kharuun'&&place==='ashwater'){
  const v=own(work,'ashwater'),kept=own(v,'kept');
  if(bounded(kept,1,6))return kept>=4?'The pumps have not stalled in days. Whoever is walking the crew round reads them properly.':'Someone has been working the crew board. One less squeal from the windpump.';
 }
 if(zone==='elyndra'&&place==='shattered-coast'){
  const beds=own(own(work,'reef'),'beds');
  const tended=[0,1,2].map(i=>own(beds,i)).filter(b=>record(b)&&bounded(b.grow,0,5)&&bounded(b.day,1,Number.MAX_SAFE_INTEGER));
  if(tended.length){const grow=tended.reduce((n,b)=>n+b.grow,0);return grow/tended.length>=3?'The tended reef beds are growing. Somebody took the trouble to read each bed before touching it.':grow===0?'The tended beds are bare. An observation is worth more than a hurried treatment.':'The tended beds are changing. The conserve-and-read rule still holds; no need to hurry their growth.';}
 }
 if(zone==='chandra'&&civicPlaces.has(place)){
  const v=own(work,'petition');
  if(record(v)&&bounded(v.day,1,Number.MAX_SAFE_INTEGER)&&bounded(v.trust,-12,12)&&bounded(v.right,0,Number.MAX_SAFE_INTEGER)){
   return v.trust>=6?'The open petition has earned confidence. People listen when your ruling follows a firsthand account.':v.trust<=-3?'The open petition has drawn objections. A confident voice is no substitute for a witness who was there.':'The open petition has a recorded ruling. I would rather read its evidence than count its supporters.';
  }
 }
 if(zone==='habes'&&courtPlaces.has(place)){
  const v=own(work,'court');
  if(record(v)&&bounded(v.day,1,Number.MAX_SAFE_INTEGER)&&bounded(v.aulren,0,12)&&bounded(v.tessivar,0,12)&&bounded(v.seals,0,Number.MAX_SAFE_INTEGER)&&(v.aulren||v.tessivar||v.seals)){
   const balance=v.aulren-v.tessivar;
   if(v.seals>0&&Math.abs(balance)<=1)return 'The houses have accepted a balanced season. A public seal is worth more than a private boast.';
   if(balance>=3)return 'House Aulren has received the greater attention this season. Tessivar keeps its own account.';
   if(balance<=-3)return 'House Tessivar has received the greater attention this season. Aulren keeps its own account.';
   return 'The houses have begun to note your courtesies. Neither one is owed your allegiance.';
  }
 }
 return null;
}
// Stable conversational variety: a majority of eligible ordinary people may
// acknowledge the earned local state; others retain their usual greetings.
export function regionalWorkGreeting(person,zone,flags){
 const key=String(person?.name||'');let h=0;for(const c of key)h=(h*31+c.codePointAt(0))>>>0;
 return h%3===0?null:regionalWorkLine(zone,person?.place,flags);
}
const emergency=['Please give us a little space.','Is there somewhere safe to wait?','Let the people here settle down first.'];
export function localCrowdProfile(zone,place,flags={},scared=false){
 const p=Object.hasOwn(worlds,zone)?worlds[zone]:null;
 if(!p)return null;
 const local=Object.hasOwn(p.places,place)?p.places[place]:null,after=p.aftermath(flags||{}),earned=scared?null:regionalWorkLine(zone,place,flags);
 return {jobs:local?[...local[0],...p.fallback]:p.fallback,units:[p.unit,'courier unit','maintenance unit'],lines:scared?emergency:[...(local?local[1]:[]),...p.lines,...(after?[after]:[]),...(earned?[earned]:[])],work:p.work};
}
