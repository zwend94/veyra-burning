// Small reusable entertainment rules, intentionally no dependency on the live game or browser.
// Circuit Garden: draft cells against a computer for completed same-colour adjacent lines.
export function newGarden(){return {cells:Array(16).fill(0),turn:1,done:false,score:[0,0]};}
const neighbors=i=>[i%4>0?i-1:-1,i%4<3?i+1:-1,i>=4?i-4:-1,i<12?i+4:-1].filter(n=>n>=0);
export function gardenMove(s,i){
  if(s.done||!Number.isInteger(i)||i<0||i>=16||s.cells[i])return false;
  const who=s.turn;s.cells[i]=who;
  s.score[who-1]+=1+neighbors(i).filter(n=>s.cells[n]===who).length;
  if(s.cells.every(Boolean))s.done=true;else s.turn=3-who;
  return true;
}
export function gardenAI(s){
  if(s.done)return -1;
  const v=i=>neighbors(i).reduce((a,n)=>a+(s.cells[n]===s.turn?3:s.cells[n]?0:1),0);
  return s.cells.map((x,i)=>x?-1:i).filter(i=>i>=0).sort((a,b)=>v(b)-v(a)||a-b)[0]??-1;
}
// Twin Dials: three predictions of the combined result of two six-faced dials.
// Score one for each correct prediction, two for an exact centre; no wagers.
export function newDials(){return {round:0,score:0,last:null,done:false};}
export function dialMove(s,pick,roll=Math.random){
  if(s.done||!['low','centre','high'].includes(pick))return false;
  const a=1+Math.min(5,Math.max(0,Math.floor(roll()*6))),b=1+Math.min(5,Math.max(0,Math.floor(roll()*6))),sum=a+b;
  const actual=sum<7?'low':sum===7?'centre':'high',win=actual===pick;
  s.score+=win?(actual==='centre'?2:1):0;s.round++;s.last={a,b,pick,actual,win};s.done=s.round===3;return true;
}
// Reward path is explicitly injected only for canonical games; a bench session
// cannot invoke it even if a winning outcome is supplied.
export function settleWin(game,win,sandbox,grant,save){
  if(!win||sandbox||!['garden','dials','flight','racing','targets'].includes(game))return '';
  const r=grant({credits:60},'zenith-'+game);
  if(r.ok){save();return ' First-win reward: 60 cr.';}
  return ' First-win reward already claimed.';
}
