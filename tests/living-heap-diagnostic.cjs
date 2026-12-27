// Diagnostic only: Run CDP heap usage beside the unchanged cached browser gate.
// Never force collection, never alter rendering/quality/ceilings.
const {open}=require('./lib.cjs');
(async()=>{
  const [b,p]=await open({w:960,h:540}); const session=await p.context().newCDPSession(p);
  const mb=v=>Number.isFinite(v)?+(v/1048576).toFixed(2):null;
  try{
    const heap=async label=>{const a=await session.send('Runtime.getHeapUsage'),t=await p.evaluate(()=>performance.memory?.usedJSHeapSize);console.log(JSON.stringify({label,cdpUsedMB:mb(a.usedSize),cdpTotalMB:mb(a.totalSize),backingMB:mb(a.backingStorageSize),embedderMB:mb(a.embedderHeapUsedSize),cachedMB:mb(t)}))};
    await heap('after-boot');
    await p.startHalden();await p.sim(1);await p.draw?.();await heap('after-start');
    await p.evaluate(()=>{for(let i=0;i<600;i++)VB.step(.05);VB.draw()});await heap('after-30s-sim');
    const plan=await p.evaluate(async()=>{
      const pl=VB.G.places.find(q=>q.id==='halden'),scheduled=pl.people.filter(a=>a.routine).length;
      if(!scheduled)return {actors:pl.people.length,scheduled};
      const m=await import('/js/civilian-routines.js'),plan=m.routinePlan(pl);
      if(!plan)return {actors:pl.people.length,scheduled,error:'no plan'};
      return {actors:pl.people.length,scheduled,nodes:plan.nodes.length,wideEntries:plan.links.reduce((n,a)=>n+a.length,0),routeTreeBytes:Object.values(plan.stops).reduce((n,s)=>n+s.targets.reduce((v,t)=>v+t.next.byteLength,0),0),scratchBytes:Object.values(plan.spacing||{}).reduce((n,a)=>n+(a.byteLength||0),0)};
    });
    console.log('PLAN '+JSON.stringify(plan));
    if(p.errs.length)process.exitCode=1;
  }finally{await session.detach().catch(()=>{});await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});