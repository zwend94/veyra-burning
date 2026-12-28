// Galactic Convergence, Fractured Routes. Independent of the local campaign
// cursors. Only commitments the player actually made are serialized.
import {G} from './core.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import {grant} from './commerce.js';

export const ports = {
  kharuun: {
    name:'Kharuun', stop:'Aureate Terrace Provisions',
    voice:'Water keeper', line:'The last cistern car is also the last shaded ride out. Two families slept under it yesterday. Which promise do I print on the ticket?',
    terms:[['water','Keep the cistern on time','The wells get their full measure. The families wait for the cool of night.'],
      ['seats','Reserve the shaded seats','The families travel today. The gardens miss a watering turn.']]
  },
  elyndra: {
    name:'Elyndra', stop:'Crownwater Stores',
    voice:'Reef observer', line:'The pilot who found a channel between the hot vents asked us to hide the nursery there. A sealed chart keeps visiting crews dependent on us.',
    terms:[['pilot','Hire local pilots','Pilots guard the nursery. Relief boats must wait for an escort.'],
      ['chart','Publish a seasonal channel','The next crew can sail alone. Surveyors will have to watch the reef.']]
  },
  chandra: {
    name:'Chandra', stop:'Lakecrest Public Market',
    voice:'Review clerk', line:'The refuge sent a head count in place of a vote. If I count it as a petition now, the ridge seats go tonight. If I wait, the passengers can speak for themselves.',
    terms:[['hearing','Wait for a public hearing','The refuge has a voice at the next sitting. Tonight’s seats go empty.'],
      ['interim','Authorize one provisional trip','The ridge gets one crossing. Its riders have signed away nothing.']]
  },
  habes: {
    name:'Habes', stop:'Tessivar Passenger Stores',
    voice:'Charter witness', line:'Tessivar offers its garden launch at once, if its crest goes on every receipt. The Charter Office can book a public boat in three days.',
    terms:[['house','Accept the house launch','The launch sails under the house crest. The Office records the gift.'],
      ['public','Book the public boat','Passage stays independent of patronage. The sick wait three days.']]
  }
};
export const worlds=Object.keys(ports);
const schools=['watch','measure'];
const consent=['sealed','limited'];
const enrolled=s=>s?.version===1 && s.started===true;
export function readRoutes(flags){
  const raw=flags?.fracturedRoutes;
  if(!enrolled(raw)||Array.isArray(raw))return null;
  const s={version:1,started:true,terms:{}};
  if(consent.includes(raw.witness))s.witness=raw.witness;
  if(s.witness && raw.docket===true)s.docket=true;
  if(s.docket)for(const id of worlds){
    const code=raw.terms?.[id];
    if(ports[id].terms.some(([key])=>key===code))s.terms[id]=code;
  }
  if(worlds.every(id=>s.terms[id])&&['local','joint'].includes(raw.resolution))s.resolution=raw.resolution;
  return s;
}
export const affiliation=flags=>schools.includes(flags?.courtSchool)?flags.courtSchool:null;
export const schoolName=id=>id==='watch'?'Watch of the Main':'Order of the Measure';
export const faculty=id=>id==='watch'?'Recover 1 more focus each second':'Hold 12 more focus';
export function courtBonus(key,flags){
  if(!flags?.hush)return 0;
  const id=affiliation(flags);
  if(id==='watch' && key==='focusRegen')return 1;
  if(id==='measure' && key==='focusMax')return 12;
  return 0;
}
R.extraBonus.push(key=>G.prologueActive?0:courtBonus(key,G.flags));
Rel.registerContact('courtSivi','Sivi','Veyra');
Rel.registerContact('courtNeret','Keeper Neret','Veyra');
Rel.registerContact('ilse','Keeper Ilse','Veyra');

export function nextStop(s){
  if(!s)return 'Ask about the three departure slips at Croy’s Corner Store or the Listening Court in Halden.';
  if(!s.witness)return 'Find Sivi by the east archive at the Listening Court. Follow Halden’s central street north through the arch.';
  if(!s.docket)return 'Dock at Zenith Exchange. Take the slips to Arrival Provisions or another station shop and open Passage.';
  if(s.resolution)return s.resolution==='local'?'The four ports issue separate passage guarantees.':'The ports share a comparison table. Each still controls its own crossings.';
  const remaining=worlds.filter(id=>!s.terms[id]);
  return remaining.length?'Visit a surface shop on '+remaining.map(id=>ports[id].name).join(' · ')+'. Open Passage to hear each port.':'Return to Keeper Neret at Halden’s Listening Court to file the terms.';
}

// The oral record is Sivi's. Refusal still permits a public cargo receipt.
// School apprenticeship is separate from the civilian passage case.
export function courtAction(action,value,completedPractice=false){
  const f=G.flags,s=readRoutes(f);
  if(G.prologueActive||G.zone!=='city'||G.mode!=='foot'||!G.player?.alive)return false;
  if(action==='school' && completedPractice && f.hush && !affiliation(f) && schools.includes(value)){
    const watch=value==='watch';
    f.courtSchool=value;
    R.addStanding(watch?'kindling':'dominion',4);
    Rel.nudge('courtNeret',watch?10:-3,'main:school');
    if(f.crew?.who==='ilse')Rel.nudge('ilse',watch?6:-3,'main:school');
    G.api.refresh?.();
  }else if(action==='start'&&!s){
    f.fracturedRoutes={version:1,started:true,terms:{}};
  }else if(action==='witness'&&s&&!s.witness&&consent.includes(value)){
    f.fracturedRoutes={...s,witness:value};
    Rel.nudge('courtSivi',value==='sealed'?10:5,'passage:witness');
  }else if(action==='file'&&s?.docket&&!s.resolution&&worlds.every(id=>s.terms[id])&&['joint','local'].includes(value)){
    const joint=value==='joint';
    const result=grant({credits:180,items:[[joint?'repair_kit':'medkit',2]]},'passage:receipt');
    if(!result.ok)return false;
    f.fracturedRoutes={...s,resolution:value};
    R.addStanding(joint?'traders':'kindling',6);
    Rel.nudge('courtSivi',joint?3:6,'passage:receipt');
  }else return false;
  G.api.save();
  return true;
}

export function passageCounter(m){
  if(G.prologueActive||!G.player?.alive||G.mode!=='foot'||m?.zone!==G.zone)return null;
  if(m.id==='s_halden'&&G.zone==='city')return 'city';
  if(!readRoutes(G.flags))return null;
  if(G.zone==='space'&&m.place==='zenith'&&G.api.dockedAt()==='zenith')return 'zenith';
  return worlds.includes(G.zone)&&m.world===G.zone?G.zone:null;
}
export function counterAction(m,code){
  const id=passageCounter(m),s=readRoutes(G.flags);
  if(id==='city'&&code==='start')return courtAction('start');
  if(!s?.witness||s.resolution)return false;
  if(id==='zenith'&&!s.docket&&code==='stamp')s.docket=true;
  else if(s.docket&&worlds.includes(id)&&!s.terms[id]&&ports[id].terms.some(([key])=>key===code))s.terms[id]=code;
  else return false;
  G.flags.fracturedRoutes=s;
  G.api.save();
  return true;
}
