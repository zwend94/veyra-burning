// Diagnostic only. No modified acceptance thresholds; no GC forcing; no FPS verdict.
// Uses exact game modules, an isolated save and a fixed Halden camera.
const { open } = require('./lib.cjs');
const device = process.argv[2] || 'desktop';
const view = device === 'phone' ? { w:400,h:860,touch:true,tap:true } : {w:1280,h:800};
function probeInit() {
  const p = window.__renderProbe = {compile:0,link:0,compileMs:0,linkMs:0};
  for (const [name,key] of [['compileShader','compile'],['linkProgram','link']]) {
    const proto = WebGL2RenderingContext.prototype, orig = proto[name];
    proto[name] = function(...args) {
      const t=performance.now();
      try { return orig.apply(this,args); }
      finally { p[key]++; p[key+'Ms']+=performance.now()-t; }
    };
  }
}
(async()=>{
  const t=Date.now(), [b,page]=await open({...view,init:[probeInit]});
  try {
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(x=>['ScriptDuration','TaskDuration','LayoutDuration','RecalcStyleDuration','JSHeapUsedSize'].includes(x.name)).map(x=>[x.name,x.value]));
    console.log('BOOT',JSON.stringify(await page.evaluate(()=>{const r=VB.renderer,g=r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return {renderer:e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER),programs:r.info.programs.length,probe:__renderProbe,assets:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.glb')).length}})), 'wallMs',Date.now()-t);
    // Explicit fixture entry (not a natural gameplay test), same scene and camera for all variants.
    await page.evaluate(()=>{VB.begin(true,1,false);for(let i=0;i<24;i++)VB.step(1/60);});
    await page.waitForTimeout(500);
    await page.evaluate(()=>{for(let i=0;i<24;i++)VB.step(1/60);});
    const snapshot=await page.evaluate(()=>({quality:VB.G.quality,mode:VB.G.mode,zone:VB.G.zone,eye:VB.cam.position.toArray(),position:VB.P.pos.toArray()}));
    console.log('SCENE',JSON.stringify(snapshot));
    const cpu=await page.evaluate(()=>{let rows=[];for(let i=0;i<60;i++){const t=performance.now();VB.step(1/60);rows.push(performance.now()-t);}return {rows,heap:performance.memory?.usedJSHeapSize};});
    console.log('SIMULATION_ONLY',JSON.stringify(cpu));
    // Compare warmed identical camera/scene. Fence waits for actual completion
    // without gl.finish; includes command execution AND fence polling latency.
    const variants=device==='desktop'?[
      ['default',2,1,true],['default-repeat',2,1,true],['shadow-off',2,1,false],['quality1',1,1,true],['quality0',0,1,true],
      ['quality0-shadow-off',0,1,false],['quality0-half',0,.5,true],['quality0-half-shadow-off',0,.5,false],['quality0-restore',0,1,true]
    ]:[['default',0,1,true],['default-repeat',0,1,true],['shadow-off',0,1,false],['half',0,.5,true],['half-shadow-off',0,.5,false],['restore',0,1,true]];
    for(const [label,q,scale,shadows] of variants){
      const before=await metrics();
      const result=await page.evaluate(async({q,scale,shadows})=>{
        const r=VB.renderer,gl=r.getContext();
        VB.G.quality=VB.G._q=q;VB.remake();VB.setScale(scale);r.shadowMap.enabled=shadows;
        const wait=async()=>{let f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!f)return null;gl.flush();const t=performance.now();
          try{while(performance.now()-t<12000){const s=gl.clientWaitSync(f,0,0);if(s===gl.ALREADY_SIGNALED||s===gl.CONDITION_SATISFIED)return performance.now()-t;if(s===gl.WAIT_FAILED)return null;await new Promise(r=>setTimeout(r,4));}return null;}finally{gl.deleteSync(f);}};
        const programStart=r.info.programs.length, rows=[];
        for(let i=0;i<4;i++){
          const t=performance.now();VB.draw();const submit=performance.now()-t;
          const gpu=await wait(), total=performance.now()-t;
          const readStart=performance.now();
          if(i===3){const cv=document.createElement('canvas');cv.width=64;cv.height=36;const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(r.domElement,0,0,64,36);ctx.getImageData(0,0,64,36);}
          rows.push({submit,gpu,total,readback:i===3?performance.now()-readStart:null,draws:r.info.render.calls,triangles:r.info.render.triangles,programs:r.info.programs.length});
        }
        return {q,scale,shadows,resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],programStart,rows,probe:{...__renderProbe},assetRequests:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.glb')).length};
      },{q,scale,shadows});
      console.log('VARIANT',JSON.stringify({label,...result,before,after:await metrics()}));
    }
    console.log('PAGE_ERRORS',page.errs.length);
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
