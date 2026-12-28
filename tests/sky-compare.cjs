// Diagnostic comparison of exact old and candidate shader, not a gameplay gate.
const {open}=require('./lib.cjs'),{execFileSync}=require('node:child_process'),fs=require('node:fs');
const original=execFileSync('git',['show','00b9246470ed4a3e31f71f1a9377ba758eee20cc:js/city.js'],{encoding:'utf8'}).match(/fragmentShader: `(varying vec3 d;[\s\S]*?)`/)[1];
const device=process.argv[2]||'phone',view=device==='phone'?{w:400,h:860,touch:true,tap:true}:{w:1280,h:800};
(async()=>{
 const [b,p]=await open(view);
 try{
  await p.evaluate(()=>{VB.begin(true,1,false);for(let i=0;i<40;i++)VB.step(1/60);});
  await p.waitForTimeout(500);
  await p.evaluate(()=>{for(let i=0;i<12;i++)VB.step(1/60);});
  const result=await p.evaluate(async({original,device})=>{
   const {renderer:r,scene,cam}=VB,gl=r.getContext();let sky;
   scene.traverse(o=>{if(o.material?.fragmentShader?.includes('// ringed moon'))sky=o});
   if(!sky)throw Error('sky material not found');
   const m=sky.material, optimized=m.fragmentShader, u=m.uniforms;
   if(original===optimized)throw Error('unchanged shader');
   const init={space:u.uSpace.value,night:u.uNight.value,rain:u.uRain.value,q:VB.G.quality,quat:cam.quaternion.clone()};
   const setShader=shader=>{m.fragmentShader=shader;m.needsUpdate=true;};
   const wait=async()=>{const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!f)throw Error('missing fence');gl.flush();const t=performance.now();try{while(performance.now()-t<12000){const s=gl.clientWaitSync(f,0,0);if(s===gl.ALREADY_SIGNALED||s===gl.CONDITION_SATISFIED)return performance.now()-t;if(s===gl.WAIT_FAILED)throw Error('fence failed');await new Promise(r=>setTimeout(r,4));}throw Error('fence timed out');}finally{gl.deleteSync(f);}};
   const measure=async(shader)=>{setShader(shader);const rows=[];for(let i=0;i<4;i++){const t=performance.now();VB.draw();const submit=performance.now()-t;await wait();rows.push({submit,total:performance.now()-t,draws:r.info.render.calls,triangles:r.info.render.triangles});}return rows;};
   const times={};
   VB.G.quality=VB.G._q=init.q;VB.remake();VB.setScale(1);
   // Reverse the execution order on desktop to reduce warm-up/order bias.
   for(const key of device==='phone'?['old','new','old-again']:['new','old','new-again'])times[key]=await measure(key.startsWith('old')?original:optimized);
   const capture=shader=>{setShader(shader);VB.draw();const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,bytes=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes;};
   // Full-resolution byte comparison at quality 0, including upward views
   // toward the moon and blended skies; no clock or camera changes between A/B.
   VB.G.quality=VB.G._q=0;VB.remake();VB.setScale(1);
   const cases=[['ground',0,init.night,init.rain,false],['clear sky',0,0,0,true],['rain night',0,1,.8,true],['high atmosphere',.35,.5,.15,true],['orbit',1,1,0,true]];
   const pixels=[];
   for(const [name,space,night,rain,up] of cases){
    cam.quaternion.copy(init.quat);
    if(up)cam.lookAt(cam.position.x-.55*100,cam.position.y+.42*100,cam.position.z-.72*100);
    cam.updateMatrixWorld();u.uSpace.value=space;u.uNight.value=night;u.uRain.value=rain;
    const a=capture(original), b=capture(optimized);let sum=0,max=0,changed=0,gt2=0,n=0,lum=0;
    for(let i=0;i<a.length;i++){if(i%4===3)continue;const d=Math.abs(a[i]-b[i]);sum+=d;max=Math.max(max,d);changed+=d>0;gt2+=d>2;lum+=a[i];n++;}
    pixels.push({name,channels:n,mean:sum/n,max,changed,gt2,baselineMean:lum/n});
    if(lum/n<2)throw Error('blank comparison '+name);
   }
   // No image tolerance is used to weaken the production suite: this new
   // equivalence test requires every tested RGB channel to match exactly.
   return {device,initial:init.q,times,pixels,renderer:r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)};
  },{original,device});
  console.log('SKY_COMPARE',JSON.stringify(result));
  if(result.pixels.some(x=>x.max>0))throw Error('pixel mismatch; inspect before accepting optimization');
  console.log('PAGE_ERRORS',p.errs.length);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
