// Fixed views: exact same cameras for baseline and candidate. Diagnostic only;
// independent actual input route is elyndra-compact-browser.cjs.
const fs=require('fs'),path=require('path');
const tag=process.argv[2]||'now',phone=process.argv.includes('phone');
const V=[
 ['approach','o',[0,800,5750],[0,0,0]],['system','o',[3000,4200,16800],[0,0,0]],
 ['observatory','o',[-1450,1100,7820],[-2000,800,6900]],
 ['chart-assembly','o',[4880,-100,9420],[4200,-400,8500]],
 ['descent','d',null,null],
 ['crownwater-capital','s',[135,83,160],[35,10,10]],['crownwater-waterfront','s',[53,4,43],[98,10,68]],
 ['crownwater-hall','s',[98,2.4,54],[98,5,81]],['coastal-frontage','s',[164,65,195],[94,14,114]],['coastal-public-workroom','s',[116,2.4,123],[116,5,144]],['coastal-specimen-lab','s',[59,2.4,120],[59,3.2,131]],['coastal-packing-room','s',[63,2.4,142],[63,3.2,154]],['coastal-crew-court','s',[131,2.4,154],[131,3.2,166]],['coastal-reef-shelf','s',[202,35,187],[156,2,169]],['crownwater-quay','s',[177,7,-16],[226,7,15]],
 ['verdant-reach','s',[-583,18,-370],[-670,6,-460]],['shattered-coast','s',[747,22,-355],[670,7,-440]],
 ['skyroot','s',[92,39,-927],[0,30,-1000]],['silent-basin','s',[-630,26,635],[-730,7,570]],
 ['geo-coastal-atmosphere','s',[560,230,330],[220,10,110]],['geo-reef','s',[415,60,209],[340,2,126]],['geo-platform','s',[350,6,164],[350,1,130]],['geo-verdant-headland','s',[-1060,120,-550],[-980,40,-635]],['geo-verdant-aerial','s',[-1220,200,-770],[-925,38,-540]],['geo-east','s',[1180,160,-340],[970,15,-200]],['geo-caldera','s',[-935,218,1165],[-1110,110,1030]],['geo-saddle','s',[-928,60,1017],[-963,44,994]],
 ['village-overview','s',[410,68,270],[364,20,224]],['village-court','s',[360,15,213],[364,17,229]],['village-assembly','s',[355,15.3,226],[345,15.5,226]],['village-lab','s',[375,15.3,220],[385,16,219]],['village-kitchen','s',[372,15.3,235],[373,15.5,244]],
 ['volcanic-ridge','s',[-615,95,810],[-825,40,745]],['volcano-crater','s',[-815,140,845],[-875,73,792]],['cinder-steps','s',[-700,2.8,637],[-700,7,702]],
 ['cinder-nave','s',[-700,2.4,688],[-700,6,709]],['cinder-gate','s',[-700,7,651],[-700,10,687]],['cinder-vault','s',[-700,2.8,693],[-700,15,703]],['cinder-overview','s',[-651,36,734],[-700,10,702]],['cinder-practice','s',[-670,3.5,743],[-685,2,730]],['vesper-cells','s',[-700,4,723],[-700,5,760]],
 ['drowned-archive','s',[765,12,573],[730,2,613]],
 // Emberstrand Harbour, absolute heights 4 m above sea; run with `harbour low` for matched Low views.
 ['harbour-water','s',[-500,36,838],[-548,0,798]],['harbour-ridge','s',[-662,22,762],[-560,4,806]],['harbour-gate','s',[-592,7,798],[-545,3,806]],['harbour-promenade','s',[-568,2.6,806],[-495,3.5,806]],
 ['harbour-hall-front','s',[-551,3,808],[-551,4,787]],['harbour-hall','s',[-551,2.8,793],[-551,1.2,781]],['harbour-station','s',[-521,2.8,793],[-521,1.2,781]],['harbour-chandlery','s',[-554,2.8,820.5],[-554,1.2,831]],
 ['harbour-tea','s',[-532,2.8,820.5],[-532,1,831]],['harbour-loft','s',[-510,2.8,820.5],[-510,1.2,831]],['harbour-nursery','s',[-499,3,812],[-491,.8,817]],['harbour-landing','s',[-462,11,830],[-485,3,805],[-497,806]],['harbour-ferry','s',[-501,3,809],[-478,3.6,805]],['harbour-far','s',[-800,80,770],[-535,4,808]]
];
(async()=>{
 const shots=path.join(__dirname,'shots');fs.mkdirSync(shots,{recursive:true});
 const [b,p]=await require('./lib.cjs').open({...(phone?{w:844,h:390,touch:true}:{w:960,h:540}),
  // `low` pins graphics quality 0 on either size, for Low-standard review.
  init:process.argv.includes('low')?[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]:[]});
 let shaderErrors=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shaderErrors.push(m.text());});
 try{
  await p.startHalden();
  await p.evaluate(async()=>{
   const {G,enter,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));
   const settle=async()=>{for(let i=0;i<300&&G.crossing;i++)await wait(20);if(G.crossing)throw Error('transition not settled');};
   enter(G.vehicles.find(v=>v.owned));G.api.toSpace();await settle();G.api.openMap();await wait(250);
   const row=[...document.querySelectorAll('.places li')].find(li=>li.querySelector('b')?.textContent==='Elyndra');
   const btn=[...(row?.querySelectorAll('button')||[])].find(b=>/skip drive/i.test(b.textContent));if(!btn)throw Error('no Elyndra skip');btn.click();await wait(300);
   for(let i=0;i<900&&G.skip;i++){step(1/60);if(i%30===0)await wait(0);}if(G.zone!=='elyndra-orbit')throw Error('skip failed '+G.zone);
  });
  const out={};
  for(const [name,kind,eye,look,stand] of (process.argv.includes('village')?V.filter(q=>q[0]==='descent'||q[0].startsWith('village-')):process.argv.includes('geography')?V.filter(q=>q[0]==='descent'||q[0].startsWith('geo-')):process.argv.includes('harbour')?V.filter(q=>q[0]==='descent'||q[0].startsWith('harbour-')):process.argv.includes('cinder')?V.filter(q=>q[0]==='descent'||q[0].startsWith('cinder-')||q[0]==='volcanic-ridge'):V)){
   const ok=await p.evaluate(async([name,kind,eye,look,stand])=>{
    const {G,cam,env,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));
    const {CENTER,groundHeight}=await import('/js/elyndra-data.js'),{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor('elyndra'),V=cam.position.constructor;
    env.t=.075;
    if(kind==='o'){
     if(G.zone!=='elyndra-orbit')return 'wrong orbit';
     const e=new V(CENTER[0]+eye[0],CENTER[1]+eye[1],CENTER[2]+eye[2]),l=new V(CENTER[0]+look[0],CENTER[1]+look[1],CENTER[2]+look[2]);G.veh.pos.copy(e).add(new V(0,-30,0));G.veh.vel.set(0,0,0);
     for(let i=0;i<30;i++){step(1/30);G.veh.pos.copy(e).add(new V(0,-30,0));G.veh.vel.set(0,0,0);}env.t=.075;step(1/60);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();return 'ok';
    }
    if(kind==='d'){
     if(G.zone!=='elyndra'){G.veh.pos.copy(planet.center);G.veh.pos.z+=planet.entryRadius-10;G.veh.vel.set(0,0,0);for(let i=0;i<3&&!G.crossing;i++)step(1/60);for(let i=0;i<300&&G.crossing;i++)await wait(20);}
     if(G.zone!=='elyndra')return 'descent failed';for(let i=0;i<45;i++)step(1/30);env.t=.075;step(1/60);return 'ok';
    }
    if(G.zone!=='elyndra')return 'not on surface';if(G.mode!=='foot')VB.spawnAt('crownwater','elyndra');
    const e=new V(eye[0],(name==='skyroot'?90:name.startsWith('harbour')?4:name.startsWith('cinder')||name==='vesper-cells'||name==='volcanic-ridge'||name==='volcano-crater'?18:8)+eye[1],eye[2]),l=new V(look[0],(name==='skyroot'?90:name.startsWith('harbour')?4:name.startsWith('cinder')||name==='vesper-cells'||name==='volcanic-ridge'||name==='volcano-crater'?18:8)+look[1],look[2]);
    // Absolute camera elevations are identical on both revisions.
    // Position the recovery fixture at the target to activate native LOD.
    const [sx,sz]=stand||[e.x,e.z];VB.P.body.p.set(sx,Math.max(0,groundHeight(sx,sz)),sz);G.player.pos.copy(VB.P.body.p);
    for(let i=0;i<30;i++)step(1/30);env.t=.075;step(1/60);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();
    const w=await import('/js/weather.js');for(let i=0;i<20;i++)w.updateWeather(cam,new V(),.1);return 'ok';
   },[name,kind,eye,look,stand]);
   if(ok!=='ok')throw Error(name+': '+ok);
   out[name]=await p.evaluate(()=>{
    const r=VB.renderer,cv=r.domElement;for(const e of document.body.children)if(e!==cv&&!e.contains(cv))e.style.visibility='hidden';
    VB.draw();let st={draws:r.info.render.calls,ktris:Math.round(r.info.render.triangles/1000),geometry:r.info.memory.geometries,texture:r.info.memory.textures};const c=document.createElement('canvas');c.width=320;c.height=180;const cx=c.getContext('2d');cx.drawImage(cv,0,0,320,180);const d=cx.getImageData(0,0,320,180).data;let l=0,l2=0,dark=0,hot=0,sat=0,det=0,last=0;for(let i=0;i<d.length;i+=4){const x=d[i]/255,y=d[i+1]/255,z=d[i+2]/255,v=.2126*x+.7152*y+.0722*z,max=Math.max(x,y,z);l+=v;l2+=v*v;dark+=v<.02;hot+=v>.98;sat+=max?(max-Math.min(x,y,z))/max:0;if(i/4%320)det+=Math.abs(last-v);last=v;}const n=d.length/4,f=v=>+v.toFixed(3);return {...st,lum:f(l/n),con:f(Math.sqrt(Math.max(0,l2/n-(l/n)**2))),dark:f(dark/n),hot:f(hot/n),sat:f(sat/n),det:f(det/n)};
   });
   await p.screenshot({path:path.join(shots,`elyndra-gfx-${tag}-${phone?'phone':'desktop'}-${name}.png`)});console.log(name,JSON.stringify(out[name]));
  }
  fs.writeFileSync(path.join(shots,`elyndra-gfx-${tag}-${phone?'phone':'desktop'}.json`),JSON.stringify(out,null,2));
  if(p.errs.length||shaderErrors.length)throw Error('Actual render/page errors '+JSON.stringify([...p.errs,...shaderErrors]));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
