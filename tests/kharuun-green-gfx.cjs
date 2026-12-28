// Fixed views: exact same cameras for baseline and candidate. Diagnostic only;
// independent actual input route is chandra-compact-browser.cjs.
const fs=require('fs'),path=require('path');
const tag=process.argv[2]||'now',phone=process.argv.includes('phone');
const V=[
 ['approach','o',[0,800,4000],[0,0,0]],['system','o',[6500,3000,10000],[0,0,0]],
 ['copper-ledger','o',[-1360,650,5930],[-1800,400,5150]],['sundial','o',[-4620,1100,5080],[-5200,800,4200]],
 ['descent','d',null,null],['ashwater','s',[135,85,170],[0,0,0]],['desert-wreck','s',[475,15,-207],[440,0,-250]],
 ['wells','s',[1540,65,408],[1500,0,300]],['spring','s',[1945,78,410],[1900,34,330]],
 ['green-overview','s',[1750,95,680],[1650,8,545]],['aureate-arrival','s',[1590,12,535],[1640,10,545]],
 ['aureate-hall','s',[1640,10,540],[1640,10,510]],['aureate-market','s',[1658,11,555],[1658,10,565]],
 ['green-approach','s',[1800,55,650],[1940,12,565]],['highwater-arrival','s',[1895,16,553],[1940,14,565]],
 ['highwater-hall','s',[1940,14,558],[1940,14,540]],['highwater-market','s',[1958,14,578],[1958,13,592]],
 ['highwater-cascade','s',[1995,20,616],[1978,15,600]],['highwater-ceremonial','s',[1940,17,625],[1940,19,543]],['highwater-dome','s',[1971,38,602],[1940,22,543]],['highwater-forum-interior','s',[1940,14.1,557],[1940,21,539]]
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
   const row=[...document.querySelectorAll('.places li')].find(li=>li.querySelector('b')?.textContent==='Kharuun');
   const btn=[...(row?.querySelectorAll('button')||[])].find(b=>/skip drive/i.test(b.textContent));if(!btn)throw Error('no Kharuun skip');btn.click();await wait(300);
   for(let i=0;i<900&&G.skip;i++){step(1/60);if(i%30===0)await wait(0);}if(G.zone!=='kharuun-orbit')throw Error('skip failed '+G.zone);
  });
  const out={};
  for(const [name,kind,eye,look] of (process.argv.includes('forum')?V.filter(q=>q[0]==='descent'||q[0].startsWith('highwater-')):V)){
   const ok=await p.evaluate(async([name,kind,eye,look])=>{
    const {G,cam,env,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));
    const {KPOS,height}=await import('/js/khland.js'),{surfaceFor}=await import('/js/universe.js'),CENTER=[KPOS.x,KPOS.y,KPOS.z],planet=surfaceFor('kharuun'),V=cam.position.constructor;
    env.t=.075;
    if(kind==='o'){
     if(G.zone!=='kharuun-orbit')return 'wrong orbit';
     const e=new V(CENTER[0]+eye[0],CENTER[1]+eye[1],CENTER[2]+eye[2]),l=new V(CENTER[0]+look[0],CENTER[1]+look[1],CENTER[2]+look[2]);G.veh.pos.copy(e).add(new V(0,-30,0));G.veh.vel.set(0,0,0);
     for(let i=0;i<30;i++){step(1/30);G.veh.pos.copy(e).add(new V(0,-30,0));G.veh.vel.set(0,0,0);}env.t=.075;step(1/60);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();return 'ok';
    }
    if(kind==='d'){
     if(G.zone!=='kharuun'){G.veh.pos.copy(planet.center);G.veh.pos.z+=planet.entryRadius-10;G.veh.vel.set(0,0,0);for(let i=0;i<3&&!G.crossing;i++)step(1/60);for(let i=0;i<300&&G.crossing;i++)await wait(20);}
     if(G.zone!=='kharuun')return 'descent failed';for(let i=0;i<45;i++)step(1/30);env.t=.075;step(1/60);return 'ok';
    }
    if(G.zone!=='kharuun')return 'not on surface';if(G.mode!=='foot')VB.spawnAt('ashwater','kharuun');
    const e=new V(...eye),l=new V(...look);
    // Absolute camera elevations are identical on both revisions.
    // Position the recovery fixture at the target to activate native LOD.
    VB.P.body.p.set(e.x,Math.max(0,height(e.x,e.z)),e.z);G.player.pos.set(e.x,Math.max(0,height(e.x,e.z)),e.z);
    for(let i=0;i<100;i++)step(1/30);env.t=.075;step(1/60);cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld();
    const w=await import('/js/weather.js');for(let i=0;i<20;i++)w.updateWeather(cam,new V(),.1);return 'ok';
   },[name,kind,eye,look]);
   if(ok!=='ok')throw Error(name+': '+ok);
   out[name]=await p.evaluate(()=>{
    const r=VB.renderer,cv=r.domElement;for(const e of document.body.children)if(e!==cv&&!e.contains(cv))e.style.visibility='hidden';
    VB.draw();let st={draws:r.info.render.calls,ktris:Math.round(r.info.render.triangles/1000),geometry:r.info.memory.geometries,texture:r.info.memory.textures};const c=document.createElement('canvas');c.width=320;c.height=180;const cx=c.getContext('2d');cx.drawImage(cv,0,0,320,180);const d=cx.getImageData(0,0,320,180).data;let l=0,l2=0,dark=0,hot=0,sat=0,det=0,last=0;for(let i=0;i<d.length;i+=4){const x=d[i]/255,y=d[i+1]/255,z=d[i+2]/255,v=.2126*x+.7152*y+.0722*z,max=Math.max(x,y,z);l+=v;l2+=v*v;dark+=v<.02;hot+=v>.98;sat+=max?(max-Math.min(x,y,z))/max:0;if(i/4%320)det+=Math.abs(last-v);last=v;}const n=d.length/4,f=v=>+v.toFixed(3);return {...st,lum:f(l/n),con:f(Math.sqrt(Math.max(0,l2/n-(l/n)**2))),dark:f(dark/n),hot:f(hot/n),sat:f(sat/n),det:f(det/n)};
   });
   await p.screenshot({path:path.join(shots,`kharuun-green-gfx-${tag}-${phone?'phone':'desktop'}-${name}.png`)});console.log(name,JSON.stringify(out[name]));
  }
  fs.writeFileSync(path.join(shots,`kharuun-green-gfx-${tag}-${phone?'phone':'desktop'}.json`),JSON.stringify(out,null,2));
  if(p.errs.length||shaderErrors.length)throw Error('Actual render/page errors '+JSON.stringify([...p.errs,...shaderErrors]));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
