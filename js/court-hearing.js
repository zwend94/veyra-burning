import {G} from './core.js';
import {ui} from './ui.js';
import {affiliation,schoolName,faculty,readRoutes,courtAction,nextStop,worlds,ports} from './fractured-routes.js';

const speak=(name,sub,text,opts)=>ui.choose({name,sub,text,opts});
const keeper='Keeper Neret';
const title='Galactic Convergence · Fractured Routes';
const crewLine=()=>G.flags.crew?.who==='ilse'?' Ilse takes her hand off the register. “You can keep a record of the pressure without keeping a record of the child.”':'';
const report=()=>speak(keeper,title,nextStop(readRoutes(G.flags)));
const act=(action,value,then,practice=false)=>()=>{
  if(courtAction(action,value,practice))then();
  else ui.toast('The register has changed. Speak to the keeper again.','info');
};

function opening(){
  speak(keeper,title,'One launch. Three departure slips. The hospital says it left at six. The quay says seven. My apprentice Sivi heard it leave at eight, carrying nobody. The Dominion wants her name before it will hear the appeal.',[
    {t:'I’ll trace the empty launch',note:'Optional journey · keep your current mission',f:act('start',null,report)},
    {t:'Another time'}
  ]);
}
function witness(){
  speak('Sivi','The empty launch','I was under the floor, truing the old pump dial. Every seat above me was folded flat. They paid for a rescue and sent an empty hull. You may take the times. You may not take my name.'+crewLine(),[
    {t:'Leave your account sealed',note:'Use only the public cargo weights',f:act('witness','sealed',report)},
    {t:'Take the times to the clerks',note:'Anonymous comparison only',f:act('witness','limited',report)},
    {t:'Give me a moment'}
  ]);
}
function hearing(s){
  const terms=worlds.map(id=>ports[id].terms.find(([code])=>code===s.terms[id])[1]).join(' · ');
  speak(keeper,'The four undertakings',[
    'The clocks were right. Six was the booking. Seven was payment. Eight was the departure. None of them counted the people aboard. Sivi has scratched a fourth column into my desk.',
    terms+'. '+(s.witness==='sealed'?'Only public cargo weights go into the record.':'The clerks keep the times. No passenger names leave this room.')+' Who keeps the new column?'
  ],[
    {t:'Each port holds its own receipt',note:'Kindling +6 · Dominion −3 · 180 cr · two medkits',f:act('file','local',report)},
    {t:'Compare anonymous totals at Zenith',note:'Free traders +6 · 180 cr · two hull patch kits',f:act('file','joint',report)},
    {t:'Keep the papers for now'}
  ]);
}
function orders(completed){
  const id=affiliation(G.flags);
  if(id){
    const reply=id==='watch'?'Your watch takes the late shift. Sivi has put a cup beside the gauge for you.':'The Measure sent a brass stamp. Sivi insists you use it on the dial, never on a person.';
    return speak(keeper,schoolName(id),reply+' '+faculty(id)+' while the Hush is awake.');
  }
  const intro='This dial came up with the oldest main. Someone filed every name off its rim. The Watch keeps vigil beside one failing pump at a time. The Measure wants every gauge in the city answered from one desk. The Quiet Office offers them that desk.';
  if(!G.flags.hush||!completed){
    return speak(keeper,'The two schools',intro+' '+(G.flags.hush?'Finish the three chimes, then come back to choose a discipline.':'Listen here as long as you like. The chimes cannot wake the Hush for you.'));
  }
  const choose=id=>act('school',id,()=>orders(false),true);
  speak(keeper,'A permanent discipline',[intro,'A child hears a fault in a city main. A district might flood. The Office will open every valve if it can register the child. Whose duty will you take?'+crewLine()],[
    {t:'Stand watch and keep the child off the roll',note:'Watch · +1 focus per second · Kindling +4 · Dominion −2',f:choose('watch')},
    {t:'Sign the register and open the valves',note:'Measure · +12 maximum focus · Dominion +4 · Kindling −2',f:choose('measure')},
    {t:'I won’t take a vow today'}
  ]);
}
export function keeperOptions(completed){
  const s=readRoutes(G.flags),id=affiliation(G.flags);
  return [
    {t:s?'Fractured Routes · review the case':'Why are there three departure slips?',f:()=>!s?opening():!s.resolution&&worlds.every(w=>s.terms[w])?hearing(s):report()},
    {t:id?schoolName(id):'Who kept the old pump dial?',note:completed&&G.flags.hush&&!id?'Choose a discipline':'The two schools',f:()=>orders(completed)}
  ];
}
export function studentOptions(){
  const s=readRoutes(G.flags);
  if(!s)return [];
  return [{t:'Tell me about the empty launch',f:()=>{
    if(!s.witness)return witness();
    const reply=s.witness==='sealed'?'My account is still sealed. Thank you.':'I gave you the times. The name is still mine.';
    const coda=s.resolution==='local'?'The next boat waited while a clerk counted feet on the gangway.':s.resolution==='joint'?'Zenith sent a correction this morning. One more seat than the port reported. One more passenger made it home.':nextStop(s);
    speak('Sivi',title,reply+' '+coda);
  }}];
}
