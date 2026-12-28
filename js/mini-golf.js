// Braxton's salvaged nine-hole course: bounded, deterministic tabletop simulation.
// Coordinates in course metres; world position, mission and vehicle state never change.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const WIDTH=24, HEIGHT=16, BALL=.22, CUP=.58, MAX_STROKES=10, REWARD=120;
const h=(name,par,tee,cup,walls=[],rough=[],water=[])=>({name,par,tee,cup,walls,rough,water});
// [x,y,width,height] rectangles in course coordinates.
export const HOLES=[
 h('The First Roll',2,[3,8],[17,8]),
 h('The Switchback',3,[3,3],[21,13],[[8,0,1,10],[15,6,1,10]]),
 h('Rust Garden',3,[3,8],[21,8],[[11,5,2,6]],[[6,1,3,14],[17,1,3,14]]),
 h('The Drain',3,[3,8],[21,8],[],[],[[9,0,6,5],[9,11,6,5]]),
 h('Bank Job',3,[3,13],[21,3],[[9,4,6,8]],[[0,0,24,2]]),
 h('Lamplighter',3,[3,3],[21,13],[[6,5,3,3],[13,8,3,3],[18,2,2,4]],[[9,0,4,9]]),
 h('The Sump',4,[3,13],[21,3],[[5,6,2,6],[17,4,2,6]],[],[[9,3,6,10]]),
 h('Ratchet Alley',4,[3,8],[21,8],[[7,0,1,6],[7,10,1,6],[13,4,1,8],[18,0,1,6],[18,10,1,6]],[[9,0,3,16]]),
 h('A Little Daylight',4,[3,13],[21,3],[[6,0,1,10],[17,6,1,10]],[[9,6,6,4]],[[9,0,6,3],[9,13,6,3]])
];
export const PAR=HOLES.reduce((n,h)=>n+h.par,0);
const inside=(x,y,r)=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];
const blocked=(x,y,walls)=>walls.some(r=>inside(x,y,[r[0]-BALL,r[1]-BALL,r[2]+2*BALL,r[3]+2*BALL]));
function reset(s){const p=HOLES[s.hole].tee;s.x=p[0];s.y=p[1];s.vx=s.vy=0;s.strokes=0;delete s.previous;s.phase='ready';s.message='';s.angle=Math.atan2(HOLES[s.hole].cup[1]-s.y,HOLES[s.hole].cup[0]-s.x);}
export function newRound(){const s={hole:0,scores:[]};reset(s);return s;}
function finish(s,message){s.vx=s.vy=0;s.scores.push(s.strokes);s.phase='holed';s.message=message;}
export function nextHole(s){if(s.phase!=='holed')return false;if(s.hole===HOLES.length-1){s.phase='complete';return true;}s.hole++;reset(s);return true;}
export function putt(s,angle,power){if(s.phase!=='ready'||!Number.isFinite(angle)||!Number.isFinite(power))return false;const speed=1.5+16*clamp(power,0,1);s.angle=angle;s.strokes++;s.previous=[s.x,s.y];s.vx=Math.cos(angle)*speed;s.vy=Math.sin(angle)*speed;s.phase='moving';s.message='';return true;}
function stop(s){s.vx=s.vy=0;if(s.strokes>=MAX_STROKES)finish(s,'Stroke limit. On to the next hole.');else s.phase='ready';}
export function recover(s){if(s.phase!=='ready'&&s.phase!=='moving')return false;s.strokes=Math.min(MAX_STROKES,s.strokes+1);const p=s.previous||HOLES[s.hole].tee;s.x=p[0];s.y=p[1];stop(s);s.message='Ball recovered (+1 stroke).';return true;}
export function advance(s,dt){if(s.phase!=='moving'||!Number.isFinite(dt)||dt<=0)return;const hole=HOLES[s.hole];let left=Math.min(dt,.15);
 while(left>1e-6&&s.phase==='moving'){const t=Math.min(left,1/120);left-=t;
  let x=s.x+s.vx*t,y=s.y+s.vy*t;
  if(x<BALL||x>WIDTH-BALL||blocked(x,s.y,hole.walls)){s.vx*=-.72;x=clamp(s.x,BALL,WIDTH-BALL);}
  if(y<BALL||y>HEIGHT-BALL||blocked(x,y,hole.walls)){s.vy*=-.72;y=clamp(s.y,BALL,HEIGHT-BALL);}
  s.x=x;s.y=y;
  if(hole.water.some(r=>inside(x,y,r))){recover(s);s.message='Drain penalty (+1 stroke).';continue;}
  const speed=Math.hypot(s.vx,s.vy);
  if(Math.hypot(x-hole.cup[0],y-hole.cup[1])<CUP&&speed<7.5){s.x=hole.cup[0];s.y=hole.cup[1];finish(s,s.strokes===1?'Hole in one!':'Holed. Nicely done.');continue;}
  const drag=hole.rough.some(r=>inside(x,y,r))?5.9:3.5;
  const k=Math.max(0,1-drag*t/Math.max(.001,speed));s.vx*=k;s.vy*=k;if(Math.hypot(s.vx,s.vy)<.07)stop(s);
 }
}
export function cleanGolfRecord(v){return {best:Number.isInteger(v?.best)&&v.best>=9&&v.best<=9*MAX_STROKES?v.best:null,rewarded:v?.rewarded===true};}
export const total=s=>s.scores.reduce((a,b)=>a+b,0);
// Only a completed round may write to the ordinary campaign save, once per slot.
export function finishRound(g,s){if(s.phase!=='complete'||s.scores.length!==HOLES.length||s.scores.some(n=>!Number.isInteger(n)||n<1||n>MAX_STROKES)||s.recorded)return null;
 s.recorded=true;const r=cleanGolfRecord(g.flags.braxtonGolf),score=total(s);const best=r.best==null||score<r.best;if(best)r.best=score;
 const reward=r.rewarded?0:REWARD;r.rewarded=true;g.flags.braxtonGolf=r;g.credits+=reward;return {score,best,reward};}
