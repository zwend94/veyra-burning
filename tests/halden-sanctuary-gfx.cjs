// Diagnostic fixed camera comparison; not ordinary-input acceptance.
const path=require('node:path'),fs=require('node:fs'),phone=process.argv.includes('phone'),tag=process.argv[2]||'after';
const views=[
 ['street',[252,7,52],[232,8,20]],['entry',[232,3.2,47],[232,8,19]],
 ['nave',[232,2.2,25.5],[232,6.5,18]],['archive',[247,2.3,13.5],[252,3,8]]
];
require('./lib.cjs').run(async p=>{
 await p.evaluate(()=>{VB.G.story=99;VB.G.flags.flown=1;VB.missions.start();VB.spawnAt('halden','city');});await p.settleScene();
 const out={},shader=[],cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 for(const [name,eye,look] of views){
  await p.evaluate(async([eye,look])=>{const {cam,env}=VB;const V=cam.position.constructor,{placePlayer}=await import('/js/player.js');placePlayer(232,0,31,0);env.t=.075;
   for(let i=0;i<30;i++)VB.step(1/30);const e=new V(...eye),l=new V(...look);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();},[eye,look]);
  await p.waitForTimeout(600);
  const data=await p.evaluate(async([eye,look])=>{const {cam,env}=VB;const V=cam.position.constructor;for(let i=0;i<15;i++)VB.step(1/30);env.t=.075;VB.step(1/60);cam.position.set(...eye);cam.lookAt(new V(...look));cam.updateMatrixWorld();const w=await import('/js/weather.js');for(let i=0;i<20;i++)w.updateWeather(cam,new V(),.1);
   const cv=VB.renderer.domElement;for(const e of document.body.children)if(e!==cv&&!e.contains(cv))e.style.visibility='hidden';
   VB.draw();const i=VB.renderer.info,st={draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
   const c=document.createElement('canvas');c.width=320;c.height=180;const ctx=c.getContext('2d');ctx.drawImage(cv,0,0,320,180);const d=ctx.getImageData(0,0,320,180).data;let l=0,ls=0,detail=0,last=0;for(let j=0;j<d.length;j+=4){const x=.2126*d[j]/255+.7152*d[j+1]/255+.0722*d[j+2]/255;l+=x;ls+=x*x;if(j/4%320)detail+=Math.abs(last-x);last=x;}const n=d.length/4;return {...st,lum:+(l/n).toFixed(3),contrast:+Math.sqrt(Math.max(0,ls/n-(l/n)**2)).toFixed(3),detail:+(detail/n).toFixed(3)};
  },[eye,look]);
  const h=await cdp.send('Runtime.getHeapUsage'),m=(await cdp.send('Performance.getMetrics')).metrics;
  const mib=v=>+(v/1048576).toFixed(3);
  const buffers=await p.evaluate(async()=>{const {roots}=await import('/js/world.js'),g=roots.city.children.find(x=>x.name==='The Listening Court'),seen=new Set();let bytes=0,count=0;g?.traverse(o=>{if(!o.isMesh||!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);count++;for(const a of Object.values(o.geometry.attributes))bytes+=a.array?.byteLength||0;bytes+=o.geometry.index?.array?.byteLength||0;});return {bytes,count};});
  data.preciseMB=mib(h.usedSize);data.backingMB=mib(h.backingStorageSize||0);data.totalMB=mib(h.totalSize);data.embedderMB=mib(h.embedderHeapUsedSize||0);data.courtBuffers=buffers;data.performance=Object.fromEntries(m.filter(q=>['JSHeapUsedSize','JSHeapTotalSize','Nodes','Documents','LayoutObjects'].includes(q.name)).map(q=>[q.name,q.value]));out[name]=data;console.log('HEAP_MATCH '+tag+' '+name,JSON.stringify(data));await p.screenshot({path:path.join(__dirname,'shots',tag+'-court-'+(phone?'phone':'desktop')+'-'+name+'.png')});
 }
 fs.writeFileSync(path.join(__dirname,'shots',tag+'-court-'+(phone?'phone':'desktop')+'.json'),JSON.stringify(out,null,2));p.ok(!shader.length,'no shader errors');await cdp.detach();
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
