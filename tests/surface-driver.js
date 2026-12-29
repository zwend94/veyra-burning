// Shared test driver for the actual compact-city road steering checks.
// Uses only legal keyboard key states or the existing proportional touch
// stick. Feather the steering rather than holding full lock until sharply
// off the narrow crossing; brake at turns and keep the in-game time limit.
export function surfaceDriveInput({err,dist,tick,speed,touch}) {
 const wanted=dist<18||Math.abs(err)>.12?4:12;
 if(touch){
  let steer=Math.max(-1,Math.min(1,err*2)),throttle=wanted/18;
  const norm=Math.hypot(steer,throttle);
  if(norm>1){steer/=norm;throttle/=norm;}
  return{steer,throttle};
 }
 return{
  steer:Math.abs(err)>.04&&tick%10/10<Math.min(1,Math.abs(err)*2)?Math.sign(err):0,
  throttle:speed<wanted+.2?1:0
 };
}
