// Diagnostic matching Kharuun surface fixture; compares the same recoverable
// Wells checkpoint and same absolute authored views on either source tree.
// Explicit CDP heap used/backing bytes are evidence only; the ordinary input
// acceptance retains the original performance.memory ceilings, without GC.
const phone=process.argv.includes('phone'),tag=process.argv[2]||'unknown';
require('./lib.cjs').run(async p=>{
 const cdp=await p.context().newCDPSession(p);
 async function sample(name,at){
  await p.evaluate(async at=>{const {height}=await import('/js/khland.js'),{placePlayer}=await import('/js/player.js');if(at){const h=height(at[0],at[2]);placePlayer(at[0],h,at[2],0);}for(let i=0;i<100;i++)VB.step(1/30);VB.draw();},at);
  await p.waitForTimeout(650);
  const a=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info,m=performance.memory;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometry:i.memory.geometries,textures:i.memory.textures,heapMB:m?+(m.usedJSHeapSize/1048576).toFixed(1):null,totalHeapMB:m?+(m.totalJSHeapSize/1048576).toFixed(1):null};});
  const b=await cdp.send('Runtime.getHeapUsage');const sceneInfo=await p.evaluate(async()=>{const {roots}=await import('/js/world.js'),g=roots.kharuun,seen=new Set(),rows=[];if(g)for(const n of g.children){let bytes=0;n.traverse(o=>{if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);for(const a of Object.values(o.geometry.attributes))bytes+=a.array?.byteLength||0;bytes+=o.geometry.index?.array?.byteLength||0;});if(bytes)rows.push([n.name||n.type,bytes]);}return {staticBytes:rows.reduce((n,r)=>n+r[1],0),top:rows.sort((a,b)=>b[1]-a[1]).slice(0,8)};});console.log('HEAP',tag,phone?'phone':'desktop',name,JSON.stringify({...a,...b,...sceneInfo}));
 }
 await sample('Halden before descent',null);
 await p.evaluate(async()=>{VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};await VB.spawnAt('wells','kharuun');});await p.settleScene();
 for(const [name,x,y,z] of [['Wells',1500,0,300],['Aureate coordinate',1640,8,545],['Highwater coordinate',1940,12,565],['Wells return',1500,0,300]])await sample(name,[x,y,z]);
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await sample('Halden after return',null);
 await cdp.detach();p.ok(p.errs.length===0,'no page errors across matched surface lifecycle');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
