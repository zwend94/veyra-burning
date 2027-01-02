// The original renderer remains the sole visibility authority. This optional
// cache admits only authored, already-distance-culled detail roots on Low;
// it never retains a simplified substitute or changes a player's view.
export const DETAIL_QUIET_MS=1500;
export function detailRanges(speed, flightBoost=0){
 const travel=Math.max(0,Number.isFinite(speed)?speed:0,Number.isFinite(flightBoost)?flightBoost*4:0);
 // The existing farTick restores city detail by 700m (742m hysteresis).
 // In flight anticipate maximum boosted travel, not only current velocity.
 const restore=1500+Math.min(3000,travel*2.5);
 return {restore,suspend:restore+400};
}
export function createCityDetailResidency({archiveFor,now=()=>performance.now(),onError=()=>{}}){
 const rows=new Map();let busy=null,lastSweep=-Infinity,enabled=false;
 let preloads=0,visibleRecoveries=0,recoveryPeakMs=0;
 function clearBusy(row){if(busy?.row===row)busy=null;}
 function restoreNow(row){
  if(!row.archive.active)return;
  row.want=false;clearBusy(row);
  const hadBytes=row.archive.stats().attributes>0,start=now();row.archive.resume();
  if(hadBytes){visibleRecoveries++;recoveryPeakMs=Math.max(recoveryPeakMs,now()-start);}
 }
 function ensureVisible(root){const row=rows.get(root);if(row)restoreNow(row);}
 function beforeDraw(){for(const row of rows.values())if(row.root.visible)restoreNow(row);}
 function pause(){
  enabled=false;busy=null;lastSweep=-Infinity;
  for(const row of rows.values()){row.want=false;row.since=null;row.attempted=false;row.archive.pause();}
 }
 function transferInto(target){pause();for(const row of rows.values())row.archive.transferInto(target);}
 function tick({places,eye,scene,speed=0,flightBoost=0,thermal=true,ground=true}){
  // A visible root is always safe immediately, including a camera jump
  // between sweeps. No setting, distance or test flag can delay this.
  beforeDraw();
  const t=now();if(t-lastSweep<250)return;lastSweep=t;enabled=true;
  const {restore,suspend}=detailRanges(speed,flightBoost),present=new Set(),near=[],far=[];
  if(busy&&!busy.row.archive.stats().pending)busy=null;
  for(const p of places){
   const root=p.zone==='city'&&p.group?.userData.detail;
   if(!root)continue;present.add(root);
   let row=rows.get(root);
   const pos=p.pos??p,d=Math.hypot(eye.x-pos.x,eye.y-pos.y,eye.z-pos.z);
   // A missing/invalid position is not an archive candidate.
   if(!Number.isFinite(d))continue;
   if(!row){row={root,archive:null,since:null,want:false,attempted:false};row.archive=archiveFor(()=>enabled&&row.want&&!row.root.visible);rows.set(root,row);}
   const want=thermal&&ground&&!root.visible&&d>suspend;
   if(!want){row.since=null;row.want=false;row.attempted=false;}
   else{row.want=true;row.since??=t;}
   if(root.visible){restoreNow(row);continue;}
   if(row.archive.active&&(!thermal||d<=restore)){row.want=false;near.push({row,d});continue;}
   if(want&&t-row.since>=DETAIL_QUIET_MS&&!row.archive.active&&!row.attempted)far.push({row,d});
  }
  // Geometry removed by its owner has no delayed callback or held archive.
  // Restore first so an owner retaining the original object sees exact data.
  for(const [root,row] of rows)if(!present.has(root)){restoreNow(row);rows.delete(root);}
  if(near.length){
   // A restore always outranks hidden background compression. Keep only
   // one active task queue, even when approaching adjacent districts.
   if(busy?.kind==='pack'){busy.row.archive.pause();busy=null;}
   if(!busy){
    near.sort((a,b)=>a.d-b.d);const row=near[0].row;
    const token={row,kind:'restore'};busy=token;preloads++;
    const settled=()=>{if(busy===token)busy=null;};
    try{
     const job=row.archive.resumeAsync();
     if(job===true)settled();
     else job.then(settled,error=>{settled();onError(error);});
    }catch(error){settled();onError(error);}
   }
   return;
  }
  if(!busy&&far.length){
   far.sort((a,b)=>b.d-a.d);const row=far[0].row;
   busy={row,kind:'pack'};row.attempted=true;row.archive.suspend([row.root],scene);
  }
 }
 const stats=()=>{
  let attributes=0,originalBytes=0,archiveBytes=0,pending=false;
  for(const row of rows.values()){const s=row.archive.stats();attributes+=s.attributes;originalBytes+=s.originalBytes;archiveBytes+=s.archiveBytes;pending||=s.pending;}
  return {pending,attributes,originalBytes,archiveBytes,preloads,visibleRecoveries,recoveryPeakMs};
 };
 return {tick,ensureVisible,beforeDraw,pause,transferInto,stats};
}
