// Matched Chandra Low screenshots with the actual player's camera and the
// game's resource counters. Run on the unchanged baseline and the candidate:
// node tools/natural-verify-chandra.cjs OUTDIR LABEL [phone] [remote]
// 'remote' samples only the two small courtyard views. These fixed-camera
// checks are not natural travel, physical-device or hardware-FPS acceptance.
const fs=require('node:fs'), path=require('node:path'),phone=process.argv.includes('phone'),[dir,label]=process.argv.slice(2).filter(x=>x!=='phone'&&x!=='remote'),tag=phone?'phone':'desktop';
if(!dir||!label)throw new Error('Usage: node tools/natural-verify-chandra.cjs OUTDIR LABEL [phone] [remote]');
const views=[['votive-tree',17,87,25,96],['votive-avenue',12,93,89,96],['east-tree',187,46,196.4139,52.3973],['orchard-beds',-330,160,-330,151],['lakecrest-court',337,-185,342,-192],['orchard-court',-307,231,-313,238]];
require('../tests/lib.cjs').run(async p=>{
  const cdp=await p.context().newCDPSession(p),rows={};
  fs.mkdirSync(dir,{recursive:true});
  await p.evaluate(async()=>{VB.G.quality=0;VB.remake();await VB.spawnAt('chandra-votive','chandra');});await p.settleScene();
  for(const [name,x,z,tx,tz] of (process.argv.includes('remote')?views.slice(4):views)) {
    await p.evaluate(async ([x,z,tx,tz])=>{const {height}=await import('/js/chandra-data.js'),{placePlayer}=await import('/js/player.js');placePlayer(x,height(x,z),z,Math.atan2(tx-x,tz-z));VB.env.t=.08;for(let i=0;i<60;i++)VB.step(1/30);VB.draw();},[x,z,tx,tz]);
    await p.waitForTimeout(600); await p.sim(.3);await p.evaluate(()=>VB.draw());
    const r=await p.evaluate(()=>{const i=VB.renderer.info;return {quality:VB.G.quality,draws:i.render.calls,ktris:Math.round(i.render.triangles/100)/10,geometries:i.memory.geometries,textures:i.memory.textures,pos:VB.P.pos.toArray(),camera:VB.cam.position.toArray()};});
    r.heapMiB=+((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576).toFixed(1);
    await p.screenshot({path:path.join(dir,label+'-'+tag+'-'+name+'.png')});
    rows[name]=r; console.log('NATURE',tag,name,JSON.stringify(r));
    const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
    p.ok(r.quality===0&&Object.keys(lim).every(k=>r[k]<=lim[k]),'unchanged strict '+name);
  }
  await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();p.ok(await p.evaluate(()=>!VB.scene.getObjectByName('natural-chandra-batch')),'native vegetation batch disappears at zone exit');
  fs.writeFileSync(path.join(dir,label+'-'+tag+(process.argv.includes('remote')?'-remote':'')+'.json'),JSON.stringify(rows,null,2));p.ok(!p.errs.length,'no page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true}).catch(e=>{console.error(e);process.exit(1)});
