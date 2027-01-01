// Actual native terminal and receipt actions with a staged Halden inventory and
// travel position; no claim of a fresh natural whole-campaign journey.
const phone=process.argv[2]==='phone';
require('./lib.cjs').run(async p=>{
 await p.evaluate(async()=>{VB.G.quality=0;await VB.spawnAt('halden','city');});await p.settleScene();
 const site=await p.evaluate(()=>{const q=VB.wayfarerLocations().find(q=>q.id==='wayfarer:city:odessa-workshop');return {approach:q.p.toArray(),yaw:q.yaw};});
 await require('./tutorial-exercise-route.cjs')(p,phone,site,{advancedOnly:!!process.env.ADVANCED_ONLY,inventoryOnly:!!process.env.INVENTORY_ONLY,servicesOnly:!!process.env.SERVICES_ONLY});
},phone?{w:760,h:420,tap:true,touch:true}:{w:1280,h:720,freePointer:true});
