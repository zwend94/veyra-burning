// Focused actual-runtime fixture for the three CC0 adapted speeders. Uses the
// native placement and transport promotion, not a showroom. --baseline captures
// old-tree geometry on the same Low/Medium/High desktop settings; the new tree also swaps assets.
const { run, rendererName } = require('./lib.cjs');
const path = require('node:path');
const fs = require('node:fs');
const phone = process.argv.includes('phone');
const baseline = process.argv.includes('--baseline');
const output = process.env.VB_SPEEDER_SHOTS || path.join(__dirname,'shots');
fs.mkdirSync(output,{recursive:true});
const targets = [
  ['speeder-runabout','chandra-votive','chandra',-40,125],
  ['speeder-dart','tessivar-quay','habes',399,284],
  ['speeder-cargo','highwater-court','kharuun',1874,587],
];
run(async p => {
  console.log('Renderer:', await rendererName(p));
  await p.evaluate(() => {VB.G.story=99;VB.G.flags.orbit=VB.G.flags.flown=1;VB.G.quality=0;VB.remake();VB.missions.start()});
  for(const [id, place, zone, x, z] of targets) {
    await p.evaluate(async ({place,zone})=>{VB.G.quality=0;VB.remake();await VB.spawnAt(place,zone)}, {place,zone});
    await p.settleScene();
    await p.evaluate(async ([zone,x,z])=>{
      const mod = await import(zone==='kharuun'?'/js/khland.js':'/js/'+zone+'-data.js');
      const y=mod.height(x,z-7);
      VB.P.body.p.set(x,y+.15,z-7);VB.P.pos.copy(VB.P.body.p);VB.P.body.v.set(0,0,0);
      VB.env.t=.12;VB.env.force=0;
    },[zone,x,z]);
    let seen=null;
    for(let i=0;i<60&&!seen;i++){
      await p.sim(.18);await p.waitForTimeout(75);
      seen=await p.evaluate(id=>VB.G.vehicles.find(v=>v.type==='transport-'+id)?.transportVisual?.id??null,id);
    }
    p.ok(seen===id,id+' native promotion of canonical Low: '+seen);
    if(seen!==id)continue;
    await p.evaluate(id=>{window.__speeder=VB.G.vehicles.find(v=>v.type==='transport-'+id);window.__park=__speeder.pos.toArray()},id);
    let captured=false;
    for(const q of (phone?[0]:[0,1,2,0])){
      const expected=baseline||q===0?id:id+(q===1?'-medium':'-high');
      await p.evaluate(q=>{VB.G.quality=q;VB.remake()},q);
      let state=null;
      for(let attempt=0;attempt<60;attempt++){
        state=await p.evaluate(async ({id})=>{
          const { G, cam, env, renderer }=VB;
          const v=G.vehicles.find(v=>v.type==='transport-'+id);
          if(!v)return null;
          for(let i=0;i<6;i++)VB.step(1/30);
          const C=cam.position.constructor, pos=v.pos.clone();
          const offset=new C(4.3,2.5,-5.7).applyAxisAngle(new C(0,1,0),v.yaw??v.group.rotation.y);
          const eye=pos.clone().add(offset),aim=pos.clone().add(new C(0,.25,0));
          cam.position.copy(eye);cam.lookAt(aim);cam.updateMatrixWorld();
          env.t=.12; env.force=0; VB.draw();
          const i=renderer.info, vId=v.transportVisual?.id??null;
          return {id:vId,same:v===window.__speeder,parking:pos.distanceTo(new C(...window.__park)),gl:renderer.getContext().getError(),draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null};
        },{id});
        if(state?.id===expected)break;
        await p.waitForTimeout(75);
      }
      p.ok(state?.id===expected&&state.same&&state.parking<.01&&!state.gl,id+' q'+q+' native quality/identity/parking '+JSON.stringify(state));
      if(state?.id!==expected)continue;
      const cap=phone?{draws:210,ktris:1460,geometries:550,textures:85,heap:260}:{draws:225,ktris:1460,geometries:540,textures:100,heap:245};
      p.ok(Object.entries(cap).every(([k,v])=>state[k]===null||state[k]<=v),id+' q'+q+' unchanged resource ceilings');
      if(q===0&&!captured){
        captured=true;
        // Capture the actual WebGL canvas without any HUD/title overlay.
        const data=await p.evaluate(()=>{VB.draw();return VB.renderer.domElement.toDataURL('image/png')});
        fs.writeFileSync(path.join(output,id+'-'+(phone?'phone':'desktop')+'-low.png'),Buffer.from(data.split(',')[1],'base64'));
      }
    }
    await p.evaluate(async()=>{await VB.spawnAt('halden','city')});
    p.ok(await p.evaluate(id=>!VB.G.vehicles.some(v=>v.type==='transport-'+id)&&window.__speeder.transportVisual.closed,id),id+' departure releases promoted visual');
  }
  p.ok(!p.errs.length,'no page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true}).catch(e=>{console.error(e);process.exit(1)});
