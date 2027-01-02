// Cosmetic, original owned-corvette art only. The original physical shell,
// docking aperture, rooms, collision boxes and navigation anchors remain the
// authority. All new details enter existing native fore/aft Kit batches.
const F={flat:true},SIDES=[-1,1];
const panel=(s,x,y,z,w,h,d,c)=>s.taper(x,y,z,w,h,d,.8,.9,c,F);
const inset=(s,x,y,z,w,d,p)=>{panel(s,x,y,z,w,.32,d,p.c);panel(s,x,y+.22,z,w*.8,.18,d*.82,p.b);};
const lamp=(s,x,y,z,w,h,d,c)=>s.box(x,y,z,w,h,d,c,{glow:1.15});
export function authorOwnedCapitalArt(s,type,p,quality=1){
 const q=Math.max(0,Math.min(2,Number.isFinite(quality)?Math.trunc(quality):1));
 // Low retains the already detailed original geometry. Additional visible
 // plates are bounded, never changed collision proxies or gameplay objects.
 if(!q)return;
 if(type==='ownedSentinel'){
  // Distinct upper spine service plates and inset contrasting walk-lane marks.
  for(const sign of SIDES){const x=sign*38;
   for(const z of [-69,-29,14]){panel(s,x+sign*5,42.7,z,10,1.0,19,p.b);panel(s,x+sign*5,43.3,z,7,.55,13,p.a);}
   s.box(x+sign*10,39,-31,1,2.1,39,p.c,F);
   lamp(s,x+sign*10.8,39,-31,.25,.35,25,p.g);
   if(q===2){for(const z of [-87,-47,-7,32])inset(s,x-sign*5,42.9,z,6,9,p);for(const z of [-78,-38,2])s.box(x+sign*11,40.6,z,.45,2.6,.7,p.t,F);}
  }
 }else if(type==='ownedWayfarer'){
  // Passenger gallery window divisions and canopy supports; outside room
  // circulation, original elevated pod silhouette and hull bounds preserved.
  for(const sign of SIDES){const x=sign*56;
   for(const z of [-66,-27,12]){panel(s,x,75.6,z,8,.48,19,p.b);s.box(x+sign*20.5,55,z,.7,2.8,12,p.c,F);lamp(s,x+sign*20.9,55,z,.4,1.35,10,p.win[0]);}
   if(q===2){for(const z of [-86,-47,-8,31]){s.box(x+sign*21,53.8,z,.4,5,.55,p.t,F);panel(s,x+sign*4,75.5,z,4.4,.48,6.5,p.a);}}
  }
 }else if(type==='ownedBastion'){
  // Industrial top-spine hatches and visual tank service housings.
  for(const z of [-78,-39,3]){panel(s,0,47.6,z,15,.6,16,p.b);panel(s,0,48.0,z,11,.4,12,p.a);}
  for(const sign of SIDES){const x=sign*54;
   for(const z of [-78,-35,8]){panel(s,x,29.5,z,15,.8,16,p.a);s.box(x+sign*9,25.8,z,.6,2.4,11,p.c,F);lamp(s,x+sign*9.4,25.8,z,.25,.42,7,p.g);}
   if(q===2){for(const z of [-78,-35,8]){inset(s,x,30.0,z,8,9,p);s.box(x+sign*10,23,z,.5,4,.7,p.t,F);}}
  }
 }
}
