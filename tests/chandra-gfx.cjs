// Fixed views: exact same cameras for baseline and candidate. Diagnostic only;
// independent actual input route is chandra-compact-browser.cjs.
const fs=require('fs'),path=require('path');
const tag=process.argv[2]||'now',phone=process.argv.includes('phone');
const only=(a=>a&&new RegExp(a.slice(5)))(process.argv.find(a=>a.startsWith('only='))); // only=<regex> for a few views
const V=[
 ['approach','o',[0,1000,5000],[0,0,0]],['system','o',[5000,2500,10000],[0,0,0]],
 ['parallax','o',[-4700,850,5840],[-5200,650,5300]],['commonwater-observatory','o',[5360,1390,-5280],[4900,1200,-5700]],
 ['kite-harbour','o',[2190,1600,9080],[1900,1470,8680]],
 ['descent','d',null,null],['votive-capital','s',[140,90,195],[0,0,-50]],['votive-assembly','s',[0,4,-49],[0,1,-80]],
 ['market','s',[52,4,61],[52,2,35]],['ceramic-aerial','s',[87,23,86],[52,7,36]],['ceramic-vault','s',[52,2.6,48],[52,8,29]],['ceramic-market-approach','s',[52,2.6,76],[52,5,51]],['commonwater-shore','s',[175,28,138],[315,0,45]],
 ['orchard','s',[-300,30,280],[-330,0,185]],['lakecrest','s',[350,30,-130],[325,0,-218]],
 ['western-ridge','s',[-398,77,48],[-455,23,-100]],['margin-grove','s',[-405,18,-122],[-410,14,-147]],
 ['refuge','s',[-452,19,-130],[-473,14,-145]],['sanctuary-approach','s',[-441,24,-227],[-445,16,-259]],
 ['folded-sky','s',[-445,18.6,-253],[-445,18,-270]],['cache','s',[-461,13,-201],[-472,8,-213]],
 // Sevenbridge, south by the Common Avenue: local [u,height above street,v] from the city's centre.
 ...[['avenue',[3,3,-330],[0,8,-200]],['station',[-16,2.4,-84],[-10,7,-170]],['tram-hall',[-31,3,-168],[-48,2.6,-184]],['long-canal',[-150,2.4,-72],[-40,5,-62]],['lantern-bridge',[-70,2.2,-47],[-56,4,-75]],['market',[-20,2.4,-14],[-90,3.4,20]],['ward-hall',[62,3,-46],[46,12,0]],['ward-chamber',[58,3,-6],[44,1.4,18]],
  ['playhouse',[112,3,-44],[130,8,0]],['auditorium',[130,3.6,4],[127,3,40]],['kilns',[-176,2.6,140],[-196,10,172]],['tileworks',[-104,3,174],[-140,1.6,154]],['letters',[86,2.8,132],[70,1.8,120]],['tea-house',[-64,2.6,-90],[-84,1.6,-104]],['canal-flat',[182,2.4,66],[194,1,55]],['kiln-canal',[-60,2.6,101],[-130,6,92]],
  ['garden',[0,3,240],[100,2,222]],['glasswood',[404,31,196],[430,34,150]],['glass-tree',[526,41,206],[552,46,228]],['clay-pits',[-398,6,54],[-440,-6,10]],['aerial',[-330,130,-330],[20,-10,20]],['aerial-south',[250,90,330],[0,0,40]],['landing',[90,46,-330],[20,-6,-170]]]
  .map(([n,a,b])=>['seven-'+n,'s',[a[0],4+a[1],1476+a[2]],[b[0],4+b[1],1476+b[2]]]),

 ['kite-loft','i',[1911,1374,8636],[1894,1372.4,8616],'chandra-kite-harbour']
];
(async()=>{
 const shots=path.join(__dirname,'shots');fs.mkdirSync(shots,{recursive:true});
 const [b,p]=await require('./lib.cjs').open(phone?{w:844,h:390,touch:true}:{w:960,h:540});
 let shaderErrors=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shaderErrors.push(m.text());});
 try{
  await p.startHalden();
  await p.evaluate(async()=>{
   const {G,enter,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));
   const settle=async()=>{for(let i=0;i<300&&G.crossing;i++)await wait(20);if(G.crossing)throw Error('transition not settled');};
   enter(G.vehicles.find(v=>v.owned));G.api.toSpace();await settle();G.api.openMap();await wait(250);
   const row=[...document.querySelectorAll('.places li')].find(li=>li.querySelector('b')?.textContent==='Chandra');
   const btn=[...(row?.querySelectorAll('button')||[])].find(b=>/skip drive/i.test(b.textContent));if(!btn)throw Error('no Chandra skip');btn.click();await wait(300);
   for(let i=0;i<900&&G.skip;i++){step(1/60);if(i%30===0)await wait(0);}if(G.zone!=='chandra-orbit')throw Error('skip failed '+G.zone);
  });
  const out={};
  for(const [name,kind,eye,look,dock] of (process.argv.includes('market')?V.filter(q=>q[0]==='descent'||q[0]==='market'||q[0].startsWith('ceramic-')):only?V.filter(q=>q[1]==='d'||only.test(q[0])):V)){
   const ok=await p.evaluate(async([name,kind,eye,look,dock])=>{
    const {G,cam,env,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms)),settle=async()=>{for(let i=0;i<300&&G.crossing;i++)await wait(20);};
    const {CENTER,height}=await import('/js/chandra-data.js'),{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor('chandra'),V=cam.position.constructor;
    env.t=.075;
    if(kind==='o'){
     if(G.zone!=='chandra-orbit')return 'wrong orbit';
     const e=new V(CENTER[0]+eye[0],CENTER[1]+eye[1],CENTER[2]+eye[2]),l=new V(CENTER[0]+look[0],CENTER[1]+look[1],CENTER[2]+look[2]);G.veh.pos.copy(e).add(new V(0,-30,0));G.veh.vel.set(0,0,0);
     for(let i=0;i<30;i++){step(1/30);G.veh.pos.copy(e).add(new V(0,-30,0));G.veh.vel.set(0,0,0);}env.t=.075;step(1/60);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();return 'ok';
    }
    if(kind==='d'){
     if(G.zone!=='chandra'){G.veh.pos.copy(planet.center);G.veh.pos.z+=planet.entryRadius-10;G.veh.vel.set(0,0,0);for(let i=0;i<3&&!G.crossing;i++)step(1/60);for(let i=0;i<300&&G.crossing;i++)await wait(20);}
     if(G.zone!=='chandra')return 'descent failed';for(let i=0;i<45;i++)step(1/30);env.t=.075;step(1/60);return 'ok';
    }
    if(kind==='i'){
     VB.spawnAt(dock,'chandra-orbit');await settle();if(G.zone!=='chandra-orbit')return 'not docked';for(let i=0;i<30;i++)step(1/30);
     cam.position.set(CENTER[0]+eye[0],CENTER[1]+eye[1],CENTER[2]+eye[2]);cam.lookAt(CENTER[0]+look[0],CENTER[1]+look[1],CENTER[2]+look[2]);cam.updateMatrixWorld();return 'ok';
    }
    if(G.zone!=='chandra')return 'not on surface';if(G.mode!=='foot')VB.spawnAt('chandra-votive','chandra');
    const e=new V(...eye),l=new V(...look);
    // Absolute camera elevations are identical on both revisions.
    // Position the recovery fixture at the target to activate native LOD.
    if(name.startsWith('seven-'))G.api.placeAtPoint(e.x,height(e.x,e.z),e.z);else{VB.P.body.p.set(e.x,Math.max(0,height(e.x,e.z)),e.z);G.player.pos.set(e.x,Math.max(0,height(e.x,e.z)),e.z);}
    for(let i=0;i<30;i++)step(1/30);env.t=.075;step(1/60);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();
    const w=await import('/js/weather.js');for(let i=0;i<20;i++)w.updateWeather(cam,new V(),.1);return 'ok';
   },[name,kind,eye,look,dock]);
   if(ok!=='ok')throw Error(name+': '+ok);
   out[name]=await p.evaluate(()=>{
    const r=VB.renderer,cv=r.domElement;for(const e of document.body.children)if(e!==cv&&!e.contains(cv))e.style.visibility='hidden';
    VB.draw();let st={draws:r.info.render.calls,ktris:Math.round(r.info.render.triangles/1000),geometry:r.info.memory.geometries,texture:r.info.memory.textures};const c=document.createElement('canvas');c.width=320;c.height=180;const cx=c.getContext('2d');cx.drawImage(cv,0,0,320,180);const d=cx.getImageData(0,0,320,180).data;let l=0,l2=0,dark=0,hot=0,sat=0,det=0,last=0;for(let i=0;i<d.length;i+=4){const x=d[i]/255,y=d[i+1]/255,z=d[i+2]/255,v=.2126*x+.7152*y+.0722*z,max=Math.max(x,y,z);l+=v;l2+=v*v;dark+=v<.02;hot+=v>.98;sat+=max?(max-Math.min(x,y,z))/max:0;if(i/4%320)det+=Math.abs(last-v);last=v;}const n=d.length/4,f=v=>+v.toFixed(3);return {...st,lum:f(l/n),con:f(Math.sqrt(Math.max(0,l2/n-(l/n)**2))),dark:f(dark/n),hot:f(hot/n),sat:f(sat/n),det:f(det/n)};
   });
   await p.screenshot({path:path.join(shots,`chandra-gfx-${tag}-${phone?'phone':'desktop'}-${name}.png`)});console.log(name,JSON.stringify(out[name]));
  }
  fs.writeFileSync(path.join(shots,`chandra-gfx-${tag}-${phone?'phone':'desktop'}.json`),JSON.stringify(out,null,2));
  if(p.errs.length||shaderErrors.length)throw Error('Actual render/page errors '+JSON.stringify([...p.errs,...shaderErrors]));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
