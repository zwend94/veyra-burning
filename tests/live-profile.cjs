// Review-only renderer diagnosis. Never an acceptance substitute.
const {open}=require('./lib.cjs');
const device=process.argv[2]||'phone';
const view=device==='phone'?{w:400,h:860,touch:true,tap:true}:{w:1280,h:800};
function attachFrameProbe(){
 const raw=window.requestAnimationFrame.bind(window),p=window.__frameProbe={rows:[],active:false,renderMs:0,renderCalls:0,previous:0};
 window.requestAnimationFrame=cb=>raw(t=>{
   if(!p.active)return cb(t);
   const at=performance.now(), gap=p.previous?at-p.previous:0;
   p.renderMs=0;p.renderCalls=0;cb(t);
   if(p.renderCalls){
     p.previous=at;
     p.rows.push({at,gap,cpu:performance.now()-at,render:p.renderMs,passes:p.renderCalls,
       q:VB.G.quality,ratio:VB.renderer.getPixelRatio(),mode:VB.G.mode,
       draws:VB.renderer.info.render.calls,tris:VB.renderer.info.render.triangles,time:VB.G.time});
     if(p.rows.length>240)p.rows.shift();
   }
 });
}
(async()=>{
 const [b,page]=await open({...view,live:true,init:[attachFrameProbe]});
 try{
  const info=await page.evaluate(()=>{
    const r=VB.renderer,p=window.__frameProbe,raw=r.render;
    r.render=function(...a){const t=performance.now();try{return raw.apply(this,a)}finally{p.renderMs+=performance.now()-t;p.renderCalls++}};
    p.active=true;
    const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),quality:VB.G.quality,ratio:r.getPixelRatio()};
  });
  console.log('RENDERER',JSON.stringify(info));
  async function measure(label,ms){
   await page.evaluate(()=>{const p=window.__frameProbe;p.rows=[];p.previous=0;});
   const start=Date.now();await page.waitForTimeout(ms);
   const rows=await page.evaluate(()=>window.__frameProbe.rows.slice()),elapsed=Date.now()-start;
   const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
   const groups={};
   for(const r of rows){const g=groups[r.q+'/'+r.ratio]??={n:0,gap:[],cpu:[],render:[],draws:[],tris:[]};g.n++;for(const k of ['gap','cpu','render','draws','tris'])g[k].push(r[k]);}
   for(const g of Object.values(groups))for(const k of ['gap','cpu','render','draws','tris'])g[k]=Math.round(avg(g[k])*10)/10;
   console.log('PROFILE',JSON.stringify({label,elapsed,frames:rows.length,fps:rows.length*1000/elapsed,groups,maxGap:Math.max(0,...rows.map(r=>r.gap)),last:rows.at(-1)}));
  }
  await measure('natural title',8000);
  await page.startHalden();await measure('natural Halden',12000);
  // Explicit isolated diagnostic only: measure lower resolution, not a verdict.
  await page.evaluate(()=>VB.setScale(.5));
  await measure('diagnostic scale .5',10000);
  console.log('PAGE_ERRORS',page.errs.length);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
