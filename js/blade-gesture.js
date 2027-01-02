// A dedicated local touch gesture, independent of camera, stick and Fire/Aim sources.
// Pure state machine: measured simulation time, one owning finger, one strike.
export const SWIPE_DISTANCE=24, HOLD_SECONDS=.16;
export function createBladeGesture({enabled=()=>true,strike=()=>{},guard=()=>{},state=()=>{}}={}) {
 let gesture=null;
 const paint=()=>state(gesture?.phase||'idle');
 function clear(){
   if(gesture?.phase==='guard')guard(false);
   gesture=null;paint();
 }
 function matches(id){return gesture&&gesture.id===id;}
 function check(){if(!enabled()){if(gesture)clear();return false;}return true;}
 return {
  start(id,x,y){
   if(!check()||gesture||!Number.isFinite(x)||!Number.isFinite(y))return false;
   gesture={id,x,y,elapsed:0,phase:'waiting'};paint();return true;
  },
  move(id,x,y){
   if(!check()||!matches(id)||gesture.phase==='strike'||!Number.isFinite(x)||!Number.isFinite(y))return false;
   if(Math.hypot(x-gesture.x,y-gesture.y)<SWIPE_DISTANCE)return false;
   if(gesture.phase==='guard')guard(false);
   gesture.phase='strike';strike();paint();return true;
  },
  step(dt){
   if(!check()||!gesture||gesture.phase!=='waiting'||!Number.isFinite(dt)||dt<=0)return;
   gesture.elapsed+=Math.min(dt,.1);
   if(gesture.elapsed>=HOLD_SECONDS){gesture.phase='guard';guard(true);paint();}
  },
  end(id){if(!matches(id))return false;clear();return true;},
  cancel:clear,
  get phase(){return gesture?.phase||'idle';},
 };
}
