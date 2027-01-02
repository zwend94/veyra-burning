// A closed Kharuun race circuit, not a campaign vehicle or world teleport.
// Distances and speeds share the existing damped ground vehicle convention.
import {clamp,damp} from './core.js';
import {cleanRaceRecord,CLUB_HEATS,qualifiesClubHeat} from './pod-race-record.js';
export {cleanRaceRecord,CLUB_HEATS} from './pod-race-record.js';
export const TRACK_LENGTH=640, LAPS=2, GATES=8, HALF_WIDTH=6, REWARD=180;
export const RACERS=Object.freeze([
 {id:'cinder',name:'Cinder Kite',color:0xcb7540,trim:0xffca6a,max:48,boost:65,turn:5.0,accel:2.4,tank:2.6,width:2.3,nose:2.2,desc:'Balanced handling and acceleration'},
 {id:'reed',name:'Reedwind',color:0x458d86,trim:0x9effe7,max:44,boost:59,turn:7.1,accel:3.2,tank:2.3,width:1.8,nose:1.8,desc:'Agile, gentle on canyon turns'},
 {id:'salt',name:'Salt Vesper',color:0xddd0b1,trim:0x77cafe,max:53,boost:72,turn:3.9,accel:1.8,tank:2.8,width:2.6,nose:3,desc:'Fastest on long stretches; deliberate steering'},
 {id:'copper',name:'Copper Finch',color:0xb16e48,trim:0xf2aaff,max:46,boost:62,turn:5.8,accel:2.7,tank:4.2,width:2.1,nose:2.5,desc:'Long boost capacity for sustained pace'},
 {id:'indigo',name:'Indigo Relay',color:0x675a9c,trim:0x81cbff,max:49,boost:66,turn:5.5,accel:2.1,tank:3.2,width:2.4,nose:2,desc:'Stable endurance racer'},
].map(Object.freeze));
const get=id=>RACERS.find(r=>r.id===id);
export function newRace(id){
 if(!get(id))return null;
 return {id,phase:'countdown',count:3,time:0,distance:0,lateral:0,side:0,speed:0,charge:1,contacts:0,hit:0,gates:0,
  opponents:[{id:'reed',name:'Anvi Sere',distance:-6,lane:-3},{id:'copper',name:'Tor Vell',distance:-11,lane:3},{id:'indigo',name:'Mira Dax',distance:-17,lane:0}]};
}
export const lap=s=>Math.min(LAPS,1+Math.floor(s.distance/TRACK_LENGTH));
export const rank=s=>1+s.opponents.filter(o=>o.distance>s.distance+.05).length;
export const bend=d=>Math.sin(d/TRACK_LENGTH*Math.PI*6)*.64+Math.cos(d/TRACK_LENGTH*Math.PI*4)*.28;
export function advanceRace(s,dt,input={}){
 if(!s||!Number.isFinite(dt)||dt<=0||s.phase==='complete')return;
 let left=Math.min(.15,dt),r=get(s.id);
 while(left>1e-6){const t=Math.min(left,1/120);left-=t;
  if(s.phase==='countdown'){s.count=Math.max(0,s.count-t);if(s.count<=1e-7)s.phase='racing';continue;}
  const throttle=clamp(Number.isFinite(input.throttle)?input.throttle:0,0,1),steer=clamp(Number.isFinite(input.steer)?input.steer:0,-1,1);
  const boosting=input.boost===true&&throttle>0&&s.charge>.01&&!input.brake;
  s.charge=clamp(s.charge+(boosting?-t/r.tank:t/6),0,1);
  const target=input.brake?12:throttle*(boosting?r.boost:r.max);
  s.speed=damp(s.speed,target,r.accel,t);
  const outward=bend(s.distance)*Math.pow(s.speed/50,2)*2.1;
  s.side=damp(s.side,steer*r.turn*s.speed/Math.max(1,r.max)+outward,6,t);
  s.lateral+=s.side*t;s.hit=Math.max(0,s.hit-t);
  const boundary=HALF_WIDTH-r.width*.5;
  if(Math.abs(s.lateral)>boundary){
   s.lateral=clamp(s.lateral,-boundary,boundary);s.side*= -.4;
   if(!s.hit){s.contacts++;s.speed*=.58;s.hit=.75;}
  }
  s.distance=Math.min(TRACK_LENGTH*LAPS,s.distance+s.speed*t);s.time+=t;
  s.gates=Math.floor(s.distance/(TRACK_LENGTH/GATES));
  for(let i=0;i<s.opponents.length;i++){
   const o=s.opponents[i],pace=[39,43,46][i]+3*Math.sin(o.distance*.017+i);
   o.distance=Math.min(TRACK_LENGTH*LAPS+.1,o.distance+pace*t);o.lane=[-3,3,0][i]+Math.sin(o.distance*.021+i)*.7;
  }
  if(s.distance>=TRACK_LENGTH*LAPS){s.phase='complete';s.speed=0;break;}
 }
}
// Numeric bounds and sequential all-gate progression; incomplete/abandoned
// races never touch save or economy. The one-time clean finish prize survives slots.
export function finishRace(g,s,origin=g.flags){
 if(g.flags!==origin||!s||s.recorded||s.phase!=='complete'||s.gates!==GATES*LAPS||s.distance!==TRACK_LENGTH*LAPS||!get(s.id)||!Number.isFinite(s.time)||!Number.isInteger(s.contacts)||s.contacts<0||s.time<15||s.time>7200)return null;
 s.recorded=true;const record=cleanRaceRecord(g.flags.ressaRace),ms=Math.round(s.time*1000),best=record.best[s.id]==null||ms<record.best[s.id];
 if(best)record.best[s.id]=ms;
 const reward=!record.rewarded&&s.contacts<=2?REWARD:0;if(reward){record.rewarded=true;g.credits+=reward;}
 const position=rank(s), league=record.league||[], row={id:s.id,ms,rank:position,contacts:s.contacts};
 let club=null;
 if(qualifiesClubHeat(league,row)){
  const heat=CLUB_HEATS[league.length];league.push(row);record.league=league;
  club={name:heat.name,progress:league.length,champion:league.length===CLUB_HEATS.length};
 }
 g.flags.ressaRace=record;return {ms,best,reward,rank:position,contacts:s.contacts,club};
}

// Progress is visible through the existing race selection/result labels; no
// new gameplay mode, controls, price, repeat payout or separate save authority.
export function clubStatus(raw,selected){
 const league=cleanRaceRecord(raw).league||[], heat=CLUB_HEATS[league.length], rentals=league.map(row=>get(row.id).name);
 const progress=league.length+'/'+CLUB_HEATS.length;
 return heat ? {progress,champion:false,text:'Club '+progress+' · '+heat.name+': '+heat.rule+(league.some(row=>row.id===selected)?'. Choose another rental for this heat.':'')}
  : {progress,champion:true,text:'Saltwind Club champion · '+progress+' · '+rentals.join(' / ')};
}
