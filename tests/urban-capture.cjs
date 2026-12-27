// Matched before/after fixed camera captures, plus unmodified hardware ceilings.
// Copy only this test file to an isolated checkout of df426cf for before shots.
// VB_HARDWARE=1 node tests/urban-capture.cjs /tmp/urban-after
const fs=require('fs'),path=require('path'),{open}=require('./lib.cjs');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'shots','urban'));
const views=[
  ['boulevard',[1889,81.5,960],[1944,79,960]],
  ['cross-street',[1920,77.2,942],[1920,79,1028]],
  ['aerial',[1800,185,850],[1920,67,960]]
];
const variants=[['phone',{w:844,h:390,touch:true},0,{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}],['desktop-medium',{w:960,h:540},1,{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245}],['desktop',{w:960,h:540},2,{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245}]];
(async()=>{
  fs.mkdirSync(dir,{recursive:true});const results={};let failed=false;
  for(const [variant,opts,quality,limit] of variants){
    const [b,p]=await open(opts);
    try {
      await p.click('text=New game');await p.waitForTimeout(400);
      await p.evaluate(q=>{VB.G.quality=q;VB.remake();},quality);
      for(const [name,eye,look] of views){
        const r=await p.evaluate(async ([eye,look])=>{
          const {G,cam,env,renderer}=VB; const {placePlayer}=await import('/js/player.js');
          const {streamCity}=await import('/js/city.js'),{updateSurfaceRoads}=await import('/js/surface-network.js');
          VB.spawnAt('collegium');placePlayer(1920,75,960,-Math.PI/2);env.t=.2;env.force=0;
          for(let i=0;i<25;i++)VB.step(1/30);
          cam.position.set(...eye);cam.lookAt(...look);cam.updateMatrixWorld();
          streamCity(cam.position);updateSurfaceRoads(cam.position,G.quality);
          for(const e of document.body.children)if(e.tagName!=='CANVAS')e.style.visibility='hidden';
          VB.draw();return {image:renderer.domElement.toDataURL('image/png'),metrics:{draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null}};
        },[eye,look]);
        const tag=variant+'-'+name;fs.writeFileSync(path.join(dir,tag+'.png'),Buffer.from(r.image.split(',')[1],'base64'));
        const over=Object.keys(limit).filter(k=>r.metrics[k]!=null&&r.metrics[k]>limit[k]||k==='heapMB'&&r.metrics[k]==null&&process.env.VB_HARDWARE==='1');
        results[tag]={...r.metrics,over};if(over.length)failed=true;
      }
      if(p.errs.length){results[variant+'-errors']=p.errs;failed=true;}
    }finally{await b.close();}
  }
  fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results));if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
