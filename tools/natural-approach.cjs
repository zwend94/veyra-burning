// Matched surface planting witnesses. Copy this same fixture into both source
// checkouts; stage registered world arrival/pose only; movement is real input.
// node tools/natural-approach.cjs OUT before|after [phone]
// Software renderer evidence only; no natural whole-campaign or hardware claim.
const fs=require('node:fs'),path=require('node:path'),{run}=require('../tests/lib.cjs');
const [out='natural-approach',label='after',profile='desktop']=process.argv.slice(2),phone=profile==='phone';
const routes=[
 ['veyra','halden','city',null],
 ['kharuun','ashwater','kharuun',[120,-215]],
 ['chandra','chandra-votive','chandra',[-250,40]],
 ['habes','glassmere','habes',[48,-30]], // fully paved palace forecourt, intentional no grass
 ['habes-garden','glassmere','habes',[164,35]], // authored residential estate lawn beyond x=140 villas
 ['elyndra','verdant-reach','elyndra',[-630,-375]],
 ['corrowmere','lanthorn','habes',[1475,1000]]
];
const cap=phone?{draws:210,triangles:1460000,geo:550,tex:85,heap:260}:{draws:225,triangles:1460000,geo:540,tex:100,heap:245};
run(async p=>{
 fs.mkdirSync(out,{recursive:true});
 const records={label,profile,routes:{},cap};
 const measure=async(file)=>{
   const r=await p.evaluate((capture)=>{
     VB.draw();
     const i=VB.renderer.info;
     let placements=0,nearby=0,meadowMeshes=0,retainedMeadowMeshes=0;
     VB.scene.traverse(o=>{if(o.isBatchedMesh&&o.name.startsWith('meadow-'))retainedMeadowMeshes++;});
     VB.scene.traverseVisible(o=>{
       if(!o.isBatchedMesh||!o.name.startsWith('meadow-'))return;
       meadowMeshes++;const m=new VB.P.pos.constructor(),matrix=o.matrixWorld.clone();
       for(let j=0;j<o.maxInstanceCount;j++){if(!o.getVisibleAt(j))continue;placements++;o.getMatrixAt(j,matrix);m.setFromMatrixPosition(matrix).applyMatrix4(o.matrixWorld);if(Math.hypot(m.x-VB.P.pos.x,m.z-VB.P.pos.z)<12)nearby++;}
     });
     return {pos:VB.P.body.p.toArray(),quality:VB.G.quality,draws:i.render.calls,triangles:i.render.triangles,geo:i.memory.geometries,tex:i.memory.textures,heap:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null,placements,nearby,meadowMeshes,retainedMeadowMeshes, ...(capture?{png:VB.renderer.domElement.toDataURL('image/png')}: {})};
   },!!file);
   if(file){fs.writeFileSync(path.join(out,file+'.png'),Buffer.from(r.png.split(',')[1],'base64'));delete r.png;}
   return r;
 };
 const step=async()=>{
   if(phone){
     const b=await p.locator('#tl-stick').boundingBox();if(!b)throw Error('Native touch movement control unavailable');
     const c=await p.context().newCDPSession(p),x=b.x+b.width/2,y=b.y+b.height/2;
     await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-46}]});
     try{await p.sim(1.4);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
   }else{await p.keyboard.down('KeyW');try{await p.sim(1.4);}finally{await p.keyboard.up('KeyW');}}
   await p.sim(.25);
 };
 for(const [name,site,zone,point] of routes.filter(q=>!process.env.HABES_ONLY||q[0].startsWith('habes'))){
   await p.evaluate(async ({site,zone})=>{await VB.spawnAt(site,zone);}, {site,zone});await p.settleScene();
   const start=await p.evaluate(async ({name,point})=>{
     const {placePlayer}=await import('/js/player.js'),{groundAt,solid}=await import('/js/world.js');
     const [sx,sz]=point||[VB.P.body.p.x,VB.P.body.p.z];
     const baseHeight=name==='kharuun'?(await import('/js/khland.js')).height:name==='chandra'?(await import('/js/chandra-data.js')).height:name.startsWith('habes')?(await import('/js/habes-data.js')).height:name==='elyndra'?(await import('/js/elyndra-data.js')).groundHeight:name==='corrowmere'?(await import('/js/corrowmere-data.js')).isleHeight:()=>VB.P.body.p.y;
     // A deterministic preflight chooses a clear direction using identical
     // existing collision and floor authorities, not vegetation presence.
     for(const [dx,dz] of [[0,0],[8,0],[-8,0],[0,8],[0,-8],[12,12],[-12,-12],[18,0],[0,18]]){
       const x=sx+dx,z=sz+dz,b=baseHeight(x,z);if(!Number.isFinite(b))continue;
       const y=groundAt(x,b+2,z);if(!Number.isFinite(y))continue;
       for(let k=0;k<8;k++){
         const yaw=k*Math.PI/4;
         const clear=[0,1,2,3,4,5,6,7].every(d=>{
           const px=x+d*Math.sin(yaw),pz=z+d*Math.cos(yaw),py=groundAt(px,y+2,pz);
           return Number.isFinite(py)&&Math.abs(py-y)<1&&solid(px,py+.95,pz,.38,.85).length===0;
         });
         if(clear){placePlayer(x,y,z,yaw);VB.env.t=.06;VB.env.force=0;return {x,y,z,yaw};}
       }
     }
     throw Error('No clear 7m fixture approach at '+name);
   },{name,point});
   await p.sim(.6);await p.waitForTimeout(300);
   const before=await measure(label+'-'+profile+'-'+name+'-start');
   p.ok(before.quality===(phone?0:2),name+' expected profile quality active');
   await step();
   const after=await measure(label+'-'+profile+'-'+name+'-walk');
   const dist=Math.hypot(after.pos[0]-before.pos[0],after.pos[2]-before.pos[2]);
   p.ok(dist>1.5&&Math.abs(after.pos[1]-before.pos[1])<2,name+' ordinary '+(phone?'native thumbstick':'keyboard')+' walk stays on surface, '+dist.toFixed(2)+'m');
   if(label==='after'&&name!=='veyra'){
     if(name==='habes'&&phone){
       // The measured low-tier forecourt sits wholly inside the existing
       // 125x56 plaza and 34x48 arcade paving: lawn must not cover them.
       p.ok(before.meadowMeshes>0&&after.meadowMeshes>0&&before.nearby===0&&after.nearby===0,'Habes Low paved forecourt retains its bare playable ground');
     }else if(name==='habes-garden')p.ok((before.nearby>0||after.nearby>0)&&(before.placements>0||after.placements>0),'Habes real estate garden renders live nearby vegetation at the current quality');
     else p.ok(before.placements>0||after.placements>0,name+' mounted native live meadow actually draws visible plants');
   }
   for(const [which,s] of [['start',before],['walk',after]])p.ok(Object.entries(cap).every(([k,v])=>s[k]!=null&&s[k]<=v),name+' '+which+' retains existing absolute '+profile+' budget: '+JSON.stringify(s));
   records.routes[name]={start,before,after,dist};
   // Engine zone transition and scene settling fixture, not full flight.
   await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();
   const away=await measure();records.routes[name].away=away;
   if(label==='after')p.ok(away.meadowMeshes===0&&away.retainedMeadowMeshes===0,name+' departed surface releases mounted meadow meshes');
 }
 fs.writeFileSync(path.join(out,label+'-'+profile+'.json'),JSON.stringify(records,null,2));
 console.log('VEGETATION MATCH',JSON.stringify(records));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true,init:[phone?()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0})):()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:2}))]}).catch(e=>{console.error(e);process.exitCode=1});
