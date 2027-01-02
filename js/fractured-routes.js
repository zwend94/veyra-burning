// Listener schools and interplanetary passage terms. Both follow on from the Court's own
// Empty Launch filing (flags.courtStudy) and add no second investigation or witness scene.
import {G} from './core.js';
import {ui} from './ui.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import {grant} from './commerce.js';
import {cleanCourtStudy,NERET,SIVI} from './halden-sanctuary-story.js';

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
export const affiliation=flags=>schools.includes(flags?.courtSchool)?flags.courtSchool:null;
export const schoolName=id=>id==='watch'?'Watch of the Main':'Order of the Measure';
const faculty=id=>id==='watch'?'Recover 1 more focus each second':'Hold 12 more focus';
export function courtBonus(key,flags){
  if(!flags?.hush)return 0;
  const id=affiliation(flags);
  if(id==='watch' && key==='focusRegen')return 1;
  if(id==='measure' && key==='focusMax')return 12;
  return 0;
}
R.extraBonus.push(key=>G.prologueActive?0:courtBonus(key,G.flags));

const filing=flags=>cleanCourtStudy(flags?.courtStudy).hearing;
export function readPassage(flags){
  if(!filing(flags))return null;
  const raw=flags.fracturedRoutes,s={version:1,terms:{},filed:false};
  if(raw?.version!==1)return s;
  for(const id of worlds){
    const code=raw.terms?.[id];
    if(ports[id].terms.some(([key])=>key===code))s.terms[id]=code;
  }
  s.filed=raw.filed===true&&worlds.every(id=>s.terms[id]);
  return s;
}
export function nextStop(s){
  if(s.filed)return 'The four crossings are guaranteed. The Court holds the receipt.';
  const left=worlds.filter(id=>!s.terms[id]);
  return left.length?'Visit a surface shop on '+left.map(id=>ports[id].name+' — '+ports[id].stop).join(' · ')+'. Open Passage at each counter to hear the local proposal.':'Return to Keeper Neret at Halden’s Listening Court to file the terms.';
}
const onFoot=()=>!G.prologueActive&&G.player?.alive&&G.mode==='foot';

export function chooseSchool(id,completedPractice){
  const f=G.flags;
  if(!onFoot()||G.zone!=='city'||!completedPractice||!f.hush||affiliation(f)||!schools.includes(id))return false;
  const watch=id==='watch';
  f.courtSchool=id;
  R.addStanding(watch?'kindling':'dominion',4);
  Rel.nudge(NERET,watch?10:-3,'court-school');
  if(f.crew?.who==='ilse')Rel.nudge('ilse',watch?6:-3,'court-school');
  G.api.refresh?.();
  G.api.save?.();
  return true;
}
export function passageCounter(m){
  return onFoot()&&worlds.includes(G.zone)&&m?.zone===G.zone&&m.world===G.zone&&readPassage(G.flags)?G.zone:null;
}
export function counterAction(m,code){
  const id=passageCounter(m),s=id&&readPassage(G.flags);
  if(!s||s.terms[id]||!ports[id].terms.some(([key])=>key===code))return false;
  s.terms[id]=code;
  G.flags.fracturedRoutes=s;
  G.api.save?.();
  return true;
}
export function filePassage(){
  const s=readPassage(G.flags);
  if(!onFoot()||G.zone!=='city'||!s||s.filed||!worlds.every(id=>s.terms[id]))return false;
  const joint=filing(G.flags)==='joint';
  if(!grant({credits:180,items:[[joint?'repair_kit':'medkit',2]]},'passage:receipt').ok)return false;
  G.flags.fracturedRoutes={...s,filed:true};
  R.addStanding(joint?'traders':'kindling',6);
  Rel.nudge(SIVI,joint?3:6,'passage:receipt');
  G.api.save?.();
  return true;
}

// Keeper Neret's additional lines at the Court
const speak=(sub,text,opts)=>ui.choose({name:'Keeper Neret',sub,text,opts});
const hearingNote=()=>filing(G.flags)==='joint'
  ? 'Our joint comparison invites each port to publish its own undertakings; a promise from one office does not bind another.'
  : 'Our local hearing records the undertakings Halden has received; each port remains responsible for carrying out its own promise.';
function passage(){
  const s=readPassage(G.flags);
  if(s.filed)return speak('Passage between worlds · filed receipt',worlds.map((id,i)=>{
    const port=ports[id],term=port.terms.find(([code])=>code===s.terms[id]);
    return (i===0?nextStop(s)+' '+hearingNote()+' ':'')+port.name+' · '+term[1]+'. '+term[2];
  }),[{t:'Leave'}]);
  if(!worlds.every(id=>s.terms[id]))return speak('Passage between worlds',[
    hearingNote()+' '+nextStop(s),
    ...worlds.filter(id=>s.terms[id]).map(id=>{
      const port=ports[id],term=port.terms.find(([code])=>code===s.terms[id]);
      return port.name+' has offered: '+term[1]+'. '+term[2];
    })
  ],[{t:'Leave'}]);
  const joint=filing(G.flags)==='joint';
  speak('The four undertakings',hearingNote()+' '+worlds.map(id=>ports[id].name+' — '+ports[id].terms.find(([c])=>c===s.terms[id])[1]).join(' · ')+'. Read the terms before filing: each choice carries a cost for someone, and a receipt does not mean the voyage has already happened.',[
    {t:'File the four guarantees',note:(joint?'Free traders +6 · 180 cr · two hull patch kits':'Kindling +6 · Dominion −3 · 180 cr · two medkits'),f:()=>{if(!filePassage())ui.toast('The register has changed. Speak to the keeper again.','info');}},
    {t:'Keep the papers for now'}
  ]);
}
function orders(completed){
  const title='The two schools',id=affiliation(G.flags);
  if(id)return speak(schoolName(id),(id==='watch'?'Your watch takes the late shift. Sivi has put a cup beside the gauge for you.':'The Measure sent a brass stamp. Sivi insists you use it on the dial, never on a person.')+' '+faculty(id)+' while the Hush is awake.',[{t:'Leave'}]);
  const intro='This dial came up with the oldest main. Someone filed every name off its rim. The Watch keeps vigil beside one failing pump at a time. The Measure wants every gauge in the city answered from one desk.';
  if(!G.flags.hush||!completed)return speak(title,intro+' '+(G.flags.hush?'Finish the three chimes, then come back to choose a discipline.':'Listen here as long as you like. The chimes cannot wake the Hush for you.'),[{t:'Leave'}]);
  const pick=which=>()=>{if(chooseSchool(which,true))orders(completed);};
  speak('A permanent discipline',intro+' A child hears a fault in a city main. A district might flood. Every valve can be opened if the child is put on a register. Whose duty will you take?',[
    {t:'Stand watch and keep the child off the roll',note:'Watch · +1 focus per second · Kindling +4 · Dominion −2',f:pick('watch')},
    {t:'Sign the register and open the valves',note:'Measure · +12 maximum focus · Dominion +4 · Kindling −2',f:pick('measure')},
    {t:'I won’t take a vow today'}
  ]);
}
export function keeperOptions(completed){
  const id=affiliation(G.flags);
  return [
    ...(readPassage(G.flags)?[{t:'Passage between worlds',f:passage}]:[]),
    {t:id?schoolName(id):'Who kept the old pump dial?',note:completed&&G.flags.hush&&!id?'Choose a discipline':'The two schools',f:()=>orders(completed)}
  ];
}
