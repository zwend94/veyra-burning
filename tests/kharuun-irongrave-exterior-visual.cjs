// Fixed native Irongrave exterior views (not ordinary-input progression).
// Run this identical harness on the baseline and candidate at Low; desktop
// candidate additionally audits all views at High using existing limits.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const pre=process.argv[2]||'candidate',touch=process.argv[3]==='phone',label=touch?'phone':'desktop';
const limit=touch?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
(async()=>{
  const [b,p]=await open(touch?{w:844,h:390,touch:true,freePointer:true}:{w:960,h:540,freePointer:true});
  try{
    await p.startHalden();
    await p.evaluate(async()=>{if(VB.G.quality!==0){VB.G.quality=0;VB.remake();}await VB.spawnAt('irongrave','kharuun');});
    await p.settleScene();
    const origin=await p.evaluate(async()=>{const {FRONTIER}=await import('/js/khfrontier-data.js');const r=FRONTIER.find(q=>q.id==='irongrave');return [r.x,r.z];});
    const views=[
      ['reclamation-entry',[-24,8,2.5],[-24,30,3.9]],
      ['reclamation-east',[-5,21,3.0],[-24,40,4.0]],
      ['west-shelter',[-25,8,2.5],[-25,-11,2.5]],
      ['east-shelter',[20,8,2.5],[20,-11,2.5]],
      ['yard-shelter',[23,-4,2.5],[23,14.5,2.5]],
      ['yard-overview',[4,73,24],[-8,15,3]],
    ];
    async function measure(quality,capture){
      for(const [id,from,to] of views){
        const m=await p.evaluate(async({origin,from,to})=>{
          const {height}=await import('/js/khland.js'),{placePlayer}=await import('/js/player.js'),{cam,renderer}=VB;
          const x=origin[0]+from[0],z=origin[1]+from[1],tx=origin[0]+to[0],tz=origin[1]+to[1];
          placePlayer(x,height(x,z),z,0);
          for(let i=0;i<30;i++){VB.step(1/30);await new Promise(r=>setTimeout(r,25));}
          cam.position.set(x,height(x,z)+from[2],z);cam.lookAt(tx,height(tx,tz)+to[2],tz);cam.updateMatrixWorld();VB.draw();
          return {draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
        },{origin,from,to});
        console.log(pre,label,quality,id,JSON.stringify(m));
        for(const [k,l] of Object.entries(limit))assert.ok(m[k]!=null&&m[k]<=l,id+' '+k+' '+m[k]+' / '+l);
        if(capture){
          const png=await p.evaluate(()=>{VB.draw();return VB.renderer.domElement.toDataURL('image/png').split(',')[1]});
          const out=path.join(__dirname,'shots');fs.mkdirSync(out,{recursive:true});
          fs.writeFileSync(path.join(out,'kharuun-irongrave-exterior-'+pre+'-'+label+'-'+id+'.png'),Buffer.from(png,'base64'));
        }
      }
    }
    await measure('Low',true);
    if(!touch&&pre==='candidate'){await p.evaluate(()=>{VB.G.quality=2;VB.remake();});await p.settleScene();await measure('High',false);}
    assert.equal(p.errs.length,0);console.log('PASS matched Irongrave exterior resources and capture diagnostic');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
