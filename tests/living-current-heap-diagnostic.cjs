// Review-only read-only CDP data beside the unmodified strict budget.
// Browser's cached heap and actual usage/backing are reported, no GC,
// artificial warmup, changed quality/threshold or substitution for the gate.
const {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:960,h:540}),s=await p.context().newCDPSession(p);
 const mb=v=>Number.isFinite(v)?+(v/1048576).toFixed(2):null;
 try {
  const heap=async label=>{
   const a=await s.send('Runtime.getHeapUsage'),o=await p.evaluate(async()=>{
    const {G,renderer}=VB,pls=['halden','glass','canopy'].map(id=>G.places.find(q=>q.id===id&&q.zone==='city')).filter(Boolean);
    const hasRoutines=pls.some(pl=>pl.people?.some(x=>x.routine)),r=hasRoutines?await import('/js/civilian-routines.js'):null;
    const plans=pls.map(pl=>{
     const plan=r?.routinePlan(pl);
     return {id:pl.id,people:pl.people.length,scheduled:pl.people.filter(q=>q.routine).length,routeBytes:plan?Object.values(plan.stops).reduce((n,st)=>n+st.targets.reduce((v,t)=>v+t.next.byteLength,0),0):0,scratchBytes:plan?Object.values(plan.spacing||{}).reduce((n,a)=>n+(a.byteLength||0),0):0,links:plan?.links.reduce((n,a)=>n+a.length,0)||0};
    });return {cached:performance.memory?.usedJSHeapSize,zone:G.zone,draws:renderer.info.render.calls,geometry:renderer.info.memory.geometries,textures:renderer.info.memory.textures,plans};
   });
   console.log(JSON.stringify({label,cdpUsedMB:mb(a.usedSize),cdpTotalMB:mb(a.totalSize),backingMB:mb(a.backingStorageSize),embedderMB:mb(a.embedderHeapUsedSize),cachedMB:mb(o.cached),...o}));
  };
  await heap('after-boot');
  await p.startHalden();await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;for(let i=0;i<60;i++)VB.step(.05);VB.draw()});await heap('halden');
  for(const [place,zone] of [['glass','city'],['canopy','city'],['zenith','space'],['glass','city'],['canopy','city'],['halden','city']]){
   await p.evaluate(([place,zone])=>{VB.spawnAt(place,zone);for(let i=0;i<180;i++)VB.step(.05);VB.draw()},[place,zone]);
   await p.waitForTimeout(50);await heap(place+'/'+zone);
  }
  if(p.errs.length)process.exitCode=1;
 }finally{await s.detach().catch(()=>{});await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
