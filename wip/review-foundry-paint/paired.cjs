const assert=require('node:assert/strict'),path=require('node:path');
const phone=process.argv.includes('phone'),tag=process.argv.includes('--candidate')?'candidate':'baseline',profile=phone?'phone':'desktop';
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
require('./lib.cjs').run(async p=>{
 const errors=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS|GL_INVALID/i.test(m.text()))errors.push(m.text());});
 const start=await p.go(q=>{VB.G.quality=q;VB.remake();VB.spawnAt('foundry','city');const f=VB.G.places.find(x=>x.id==='foundry');return {center:[f.x,f.y,f.z],pos:VB.P.pos.toArray(),mode:VB.G.mode};},phone?0:2);
 await p.settleScene();
 p.ok(start.mode==='foot'&&start.center.length===3,'registered Foundry recovery');
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.5,old=await p.evaluate(()=>VB.P.pos.toArray()),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-28}]});await p.sim(.35);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.1,old),'raw ordinary phone joystick moves');}
 const walk=async([x,z])=>p.go(async([x,z])=>{
  const f=VB.G.places.find(q=>q.id==='foundry'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js'),{walkTurn}=await import('/tests/ordinary-route-driver.js');
  const goal=[f.x+x,f.z+z],begin=[VB.P.pos.x,VB.P.pos.z],clear=(a,b)=>Math.abs(a-f.x)<118&&Math.abs(b-f.z)<118&&!solid(a,f.y+1,b,.48,.72).length;
  const route=boundedGroundPath(begin,goal,{clear,center:[f.x,f.z],step:2,extent:120});if(!route)return {ok:false,begin,goal};
  let leg=1,frames=0;try{while(leg<route.length&&frames++<3500&&VB.G.mode==='foot'&&VB.P.alive){const [a,b]=route[leg];if(Math.hypot(a-VB.P.pos.x,b-VB.P.pos.z)<.7){leg++;continue;}B.look(walkTurn(VB.P,VB.G,a,b),0);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}finally{B.key('KeyW',false);B.sim(.1);}
  return {ok:leg===route.length,leg,n:route.length,frames,pos:VB.P.pos.toArray(),alive:VB.P.alive,mode:VB.G.mode};
 },[x,z]);
 for(const [view,x,z,lookZ] of [['apron',26,72,44],['work-aisle',26,20,-16]]){
  const move=await walk([x,z]);p.ok(move.ok&&move.alive&&move.mode==='foot','actual player walk to '+view+' '+JSON.stringify(move));assert.ok(move.ok);
  const data=await p.go(async([x,z,lookZ])=>{const {G,P,cam,env}=VB,f=G.places.find(q=>q.id==='foundry'),V=P.pos.constructor;env.t=.06;env.force=0;VB.step(1/60);env.t=.06;cam.position.set(f.x+x,f.y+1.72,f.z+z);cam.lookAt(new V(f.x+x,f.y+.28,f.z+lookZ));cam.updateMatrixWorld();const weather=await import('/js/weather.js');for(let i=0;i<20;i++)weather.updateWeather(cam,new V(),.1);for(const e of document.body.children)if(e.tagName!=='CANVAS')e.style.visibility='hidden';VB.draw();const r=VB.renderer.info;return {draws:r.render.calls,ktris:Math.round(r.render.triangles/1000),geometries:r.memory.geometries,textures:r.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,camera:cam.position.toArray(),mode:G.mode,alive:P.alive,quality:G.quality};},[x,z,lookZ]);
  p.ok(Object.entries(limits).every(([k,v])=>data[k]!=null&&data[k]<=v),'unchanged strict '+view+' '+JSON.stringify(data));
  await p.screenshot({path:path.join('/tmp/veyra-foundry-evidence',tag+'-'+profile+'-'+view+'.png')});
 }
 p.ok(p.errs.length===0&&errors.length===0,'zero page or shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
