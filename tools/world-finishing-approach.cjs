// Matched #650 authored environment routes: same registered checkpoint and
// deterministic collision-checked pose before and after. Actual movement uses
// the real keyboard or native touch thumbstick. Software GL only.
// node tools/world-finishing-approach.cjs OUT before|after [phone]
const fs=require('node:fs'),path=require('node:path'),{run}=require('../tests/lib.cjs');
const [out='world-finishing',label='after',profile='desktop']=process.argv.slice(2),phone=profile==='phone';
const routes=[
 ['rows-kettle','rows-kettle','city'],['rows-lamp','rows-lamp','city'],
 ['silt','silt','city'],['footings','footings','city'],
 ['reach','reach','kharuun'],['redscar','redscar','kharuun'],
 ['irongrave','irongrave','kharuun'],['sevenbridge','chandra-sevenbridge','chandra']
];
const cap=phone?{draws:210,triangles:1460000,geo:550,tex:85,heap:260}:{draws:225,triangles:1460000,geo:540,tex:100,heap:245};
run(async p=>{
 fs.mkdirSync(out,{recursive:true});const records={label,profile,routes:{},cap};
 const measure=async(site,file)=>{
   const s=await p.evaluate(({site,capture})=>{
     VB.draw();const i=VB.renderer.info,place=VB.G.api.place(site);
     let rowBatches=0,rowPlants=0;
     VB.scene.traverseVisible(o=>{if(!o.isBatchedMesh||o.name!=='natural-veyra-batch')return;rowBatches++;for(let n=0;n<o.maxInstanceCount;n++)if(o.getVisibleAt(n))rowPlants++;});
     return {pos:VB.P.body.p.toArray(),zone:VB.G.zone,mode:VB.G.mode,quality:VB.G.quality,draws:i.render.calls,triangles:i.render.triangles,geo:i.memory.geometries,tex:i.memory.textures,heap:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null,siteVisible:place?.group?.visible??null,rowBatches,rowPlants,...(capture?{png:VB.renderer.domElement.toDataURL('image/png')}: {})};
   },{site,capture:!!file});
   if(file){fs.writeFileSync(path.join(out,file+'.png'),Buffer.from(s.png.split(',')[1],'base64'));delete s.png;}return s;
 };
 const move=async()=>{
   if(phone){
     const b=await p.locator('#tl-stick').boundingBox();if(!b)throw Error('Native thumbstick unavailable');
     const c=await p.context().newCDPSession(p),x=b.x+b.width/2,y=b.y+b.height/2;
     await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-46}]});
     try{await p.sim(1.4);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
   }else{await p.keyboard.down('KeyW');try{await p.sim(1.4);}finally{await p.keyboard.up('KeyW');}}
   await p.sim(.25);
 };
 for(const [name,site,zone] of routes.filter(q=>!process.env.WORLDS_ONLY||process.env.WORLDS_ONLY.split(',').includes(q[0]))){
   await p.evaluate(async ([site,zone])=>{await VB.spawnAt(site,zone);},[site,zone]);await p.settleScene();await p.sim(.4);
   const start=await p.evaluate(async()=>{
     const {placePlayer}=await import('/js/player.js'),{groundAt,solid}=await import('/js/world.js');
     const {x:sx,y:b,z:sz}=VB.P.body.p;
     for(const [dx,dz] of [[0,0],[3,0],[-3,0],[0,3],[0,-3],[6,0],[-6,0],[0,6],[0,-6],[9,9],[-9,-9]]){
       const x=sx+dx,z=sz+dz,y=groundAt(x,b+2,z);if(!Number.isFinite(y)||Math.abs(y-b)>2)continue;
       for(let k=0;k<8;k++){
         const yaw=k*Math.PI/4;
         const clear=[0,1,2,3,4,5,6,7].every(d=>{const px=x+d*Math.sin(yaw),pz=z+d*Math.cos(yaw),py=groundAt(px,y+2,pz);return Number.isFinite(py)&&Math.abs(py-y)<1&&solid(px,py+.95,pz,.38,.85).length===0;});
         if(clear){placePlayer(x,y,z,yaw);VB.env.t=.06;VB.env.force=0;return {x,y,z,yaw};}
       }
     }throw Error('No clear nearby approach from registered spawn');
   });
   await p.sim(.7);await p.waitForTimeout(300);const before=await measure(site,label+'-'+profile+'-'+name+'-start');await move();const after=await measure(site,label+'-'+profile+'-'+name+'-walk');
   const dist=Math.hypot(after.pos[0]-before.pos[0],after.pos[2]-before.pos[2]);
   p.ok(before.quality===(phone?0:2)&&after.quality===before.quality,name+' matching profile tier');
   p.ok(before.zone===zone&&after.zone===zone&&after.mode==='foot'&&dist>1.5&&Math.abs(after.pos[1]-before.pos[1])<2,name+' ordinary '+(phone?'native thumbstick':'keyboard')+' '+dist.toFixed(2)+'m walk on original surface');
   if(label==='after'&&name==='silt')p.ok(before.siteVisible===true&&after.siteVisible===true,'Silt works are visible to the actual ground-level walker');
   if(label==='after'&&name.startsWith('rows-'))p.ok(before.rowBatches>0&&after.rowBatches>0&&before.rowPlants>0&&after.rowPlants>0,name+' real planted neighborhood draws native live trees');
   for(const [which,s] of [['start',before],['walk',after]])p.ok(Object.entries(cap).every(([k,v])=>s[k]!=null&&s[k]<=v),name+' '+which+' existing absolute profile cap: '+JSON.stringify(s));
   records.routes[name]={start,before,after,dist};
   if(name.startsWith('rows-')){
     await p.evaluate(()=>VB.spawnAt('ashwater','kharuun'));await p.settleScene();const away=await measure('ashwater');records.routes[name].away=away;
     p.ok(away.rowBatches===0,'departed city hides neighborhood vegetation');
   }
 }
 fs.writeFileSync(path.join(out,label+'-'+profile+'.json'),JSON.stringify(records,null,2));console.log('WORLD FINISH MATCH',JSON.stringify(records));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true,init:[phone?()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0})):()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:2}))]}).catch(e=>{console.error(e);process.exitCode=1});
