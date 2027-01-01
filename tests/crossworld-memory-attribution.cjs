// Diagnostic: ordinary boot, real input/skip/atmospheric state machine;
// clear approach threshold and settlement recovery are staged explicitly.
// Unforced JS heap + CDP used/backing separate; GPU descriptor estimates not
// actual hardware residency. CPU geometry backing deduplicated globally.
const assert=require('node:assert/strict'), {open,rendererName}=require('./lib.cjs');
const phone=process.argv.includes('phone'),mib=n=>+(n/1048576).toFixed(2);
(async()=>{
 const [b,p]=await open(phone?{w:844,h:390,touch:true,tap:true,freePointer:true}:{w:960,h:540,freePointer:true});
 try{
 const cdp=await p.context().newCDPSession(p),use=async loc=>{await loc.waitFor();if(phone)await loc.tap();else await loc.click();};
 const sample=async (name,wait=500)=>{
  await p.waitForTimeout(wait);await p.sim(.2,1/30);await p.evaluate(()=>VB.draw());
  const heap=await cdp.send('Runtime.getHeapUsage');
  const row=await p.evaluate(async()=>{
    const {roots}=await import('/js/world.js'), {assetResources}=await import('/js/asset-library.js'),city=await import('/js/city.js');
    const scene=VB.scene,seen=new Set(),sources=new Map(),groups={},materials=new Set(),tex=new Set();
    const rows=[];
    function count(root,name){
     let local=new Set(),n=0,exclusive=0,geos=new Set(),visibleGeom=0,objects=0;
     root.traverse(o=>{
      objects++;
      if(o.geometry){geos.add(o.geometry);if(o.visible)visibleGeom++;
       for(const a of [...Object.values(o.geometry.attributes),o.geometry.index,o.instanceMatrix,o.instanceColor,...Object.values(o.geometry.morphAttributes).flat()]){
        const arr=a?.array??a?.data?.array,buf=arr?.buffer;if(!buf||local.has(buf))continue;
        local.add(buf);n+=buf.byteLength;if(!seen.has(buf)){seen.add(buf);exclusive+=buf.byteLength;
          const path=o.name||o.parent?.name||o.parent?.type||o.type,old=sources.get(name+' '+path)??0;sources.set(name+' '+path,old+buf.byteLength);}
       }
      }
      for(const material of Array.isArray(o.material)?o.material:[o.material]){if(!material||materials.has(material))continue;materials.add(material);for(const value of [...Object.values(material),...Object.values(material.uniforms??{}).map(u=>u?.value)])if(value?.isTexture)tex.add(value);}
     });groups[name]={visible:root.visible,bytes:n,exclusiveBytes:exclusive,geos:geos.size,visibleGeom,objects};
    }
    const worldRoots=new Set(Object.values(roots));
    // Each root gets independently attributed before the global camera/FX.
    for(const [name,root] of Object.entries(roots))count(root,name);
    for(const child of scene.children)if(!worldRoots.has(child))count(child,'global:'+child.name+':'+child.type+':'+child.id);
    const storage=new Set();let textureBytes=0;
    for(const t of tex){const image=t.source?.data??t.image,imgs=Array.isArray(image)?image:[image];for(const src of imgs){const data=src?.data??src?.image?.data;if(data?.buffer&&!storage.has(data.buffer)){storage.add(data.buffer);textureBytes+=data.buffer.byteLength;}}}
    const r=VB.renderer.info,diag=VB.graphicsResources();
    return {zone:VB.G.zone,mode:VB.G.mode,place:VB.G.last,pos:VB.P.pos.toArray(),quality:VB.G.quality,
      heapMiB:performance.memory?.usedJSHeapSize/1048576??null,draws:r.render.calls,triangles:r.render.triangles,geometries:r.memory.geometries,textures:r.memory.textures,programs:r.programs.length,
      gpuEstimatedMiB:Object.fromEntries(Object.entries(diag.estimatedBytes).map(([k,n])=>[k,n/1048576])),
      groups:Object.fromEntries(Object.entries(groups).sort((a,b)=>b[1].exclusiveBytes-a[1].exclusiveBytes).slice(0,20)),
      allSceneBackingBytes:[...seen].reduce((a,b)=>a+b.byteLength,0),typedTextureBytes:textureBytes,textureCount:tex.size,materials:materials.size,
      biggestSources:[...sources].sort((a,b)=>b[1]-a[1]).slice(0,15),asset:assetResources(),cityArchive:city.cityStaticMemory(),cityDetail:city.cityDetailMemory?.()??null};
  });
  row.name=name;row.cdpUsedMiB=mib(heap.usedSize);row.cdpBackingMiB=mib(heap.backingStorageSize);row.cdpEmbedderMiB=mib(heap.embedderHeapUsedSize);
  console.log('WORLD_MEMORY '+JSON.stringify(row));assert.equal(row.quality,0);assert(row.draws>0);assert(row.heapMiB===null||row.heapMiB<=(phone?260:245));return row;
 };
 await p.startHalden();await p.evaluate(()=>{VB.G.quality=0;VB.remake();});
 const start=await sample('Halden',6000);
 if(phone){const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.55;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await p.sim(.8,1/30);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{await p.keyboard.down('KeyW');await p.sim(.8,1/30);await p.keyboard.up('KeyW');}
 const walk=await sample('Halden ordinary walk');assert(Math.hypot(walk.pos[0]-start.pos[0],walk.pos[2]-start.pos[2])>.2);
 const planets=await p.evaluate(async()=>[...(await import('/js/universe.js')).allPlanets()].map(x=>({id:x.id,zone:x.zone,orbit:x.orbit,name:x.name})));
 console.log('PLANETS '+JSON.stringify(planets));assert.equal(planets.length,5);
 const launch=async()=>{
  await p.evaluate(()=>VB.enter(VB.G.vehicles.find(v=>v.owned)));
  await p.evaluate(async()=>{for(let i=0;i<600&&VB.G.mode==='auto';i++){VB.step(1/30);if(i%12===0)await new Promise(r=>setTimeout(r,0));}if(VB.G.mode!=='fly')throw Error('launch did not finish');});
 };
 const cross=async (target,down)=>{
  const out=await p.evaluate(async([target,down])=>{
   const {surfaceFor}=await import('/js/universe.js'),pl=surfaceFor(target),v=VB.G.veh;
   // Start just across the actual boundary; no zone state is set directly.
   if(down){v.pos.copy(pl.center);v.pos.y+=pl.entryRadius-10;}else v.pos.y=pl.top+100;
   v.vel.set(0,0,0);VB.step(1/60);if(!VB.G.crossing)throw Error('no boundary '+target);
   for(let i=0;i<700&&VB.G.crossing;i++){VB.step(1/60);await new Promise(r=>setTimeout(r,10));}
   return {zone:VB.G.zone,mode:VB.G.mode,crossing:!!VB.G.crossing,owned:VB.G.veh===v,expected:down?pl.zone:pl.orbit};
  },[target,down]);assert.equal(out.zone,out.expected);assert.equal(out.mode,'fly');assert(!out.crossing&&out.owned);
 };
 const skip=async(target)=>{
  await p.evaluate(()=>VB.G.api.openMap());await p.waitForTimeout(240);
  const button=p.locator('.places li').filter({has:p.locator('b',{hasText:new RegExp('^'+target.name+'$')})}).getByRole('button',{name:/skip drive/i}).first();
  await use(button);
  const out=await p.evaluate(async(zone)=>{const v=VB.G.veh;for(let i=0;i<900&&(VB.G.skip||VB.G.zone!==zone);i++){VB.step(1/60);if(i%12===0)await new Promise(r=>setTimeout(r,0));}return {zone:VB.G.zone,skip:!!VB.G.skip,owned:VB.G.veh===v,ship:v?.zone};},target.orbit);
  assert.equal(out.zone,target.orbit);assert(!out.skip&&out.owned);assert.equal(out.ship,target.orbit);
 };
 const settle=async (zone,id=null)=>{await p.evaluate(async([zone,id])=>{
   const q=VB.G.places.find(x=>x.zone===zone&&(!id||x.id===id)&&x.pads?.length);
   if(!q)throw Error('no settlement '+zone+' '+id);await VB.spawnAt(q.id,q.zone);
  },[zone,id]);await p.settleScene();};
 await launch();await cross('city',false);await sample('Veyra orbit actual ascent',6500);
 for(const target of planets.filter(x=>x.zone!=='city')){
  await skip(target);await sample(target.name+' actual orbit skip',1800);
  await cross(target.zone,true);await sample(target.name+' actual descent',900);
  await settle(target.zone,({kharuun:'ashwater',habes:'glassmere',chandra:'chandra-sevenbridge'})[target.zone]??null);await sample(target.name+' staged settlement',1800);
  await launch();await cross(target.zone,false);await sample(target.name+' actual ascent',1200);
 }
 const home=planets.find(x=>x.zone==='city');await skip(home);await sample('Veyra orbit return',1800);
 // A seeded capital ownership checkpoint tests the real owned-berth lifecycle
 // without 30 minutes of unrelated acquisition. No permanent save mutation.
 await p.evaluate(async()=>{VB.G.flags.capitalFleet={owned:{sentinel:{owned:true}},active:'sentinel',zone:'space'};await VB.spawnAt('owned-capital-berth','space');});await p.settleScene();
 const cap=await sample('owned capital staged berth',1500);assert.equal(cap.place,'owned-capital-berth');
 await settle('space','cinder');await sample('Cinder after berth exit',1600);await launch();await cross('city',true);await sample('Veyra actual return',1200);
 await settle('city','halden');await sample('Halden final return',6500);
 const save=()=>p.evaluate(()=>({story:VB.G.story,credits:VB.G.credits,owned:VB.G.owned,ship:VB.G.ship,flags:VB.G.flags,last:VB.G.last,zone:VB.G.zone}));
 if(phone)await use(p.locator('.tb[data-act="menu"]'));else await p.keyboard.press('KeyP');
 await p.sim(.18);const state=await save();const quit=p.getByRole('button',{name:'Quit to title',exact:true});await quit.waitFor();await p.waitForTimeout(240);
 const nav=p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame(),timeout:20000});await use(quit);await nav;
 await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 await use(p.getByRole('button',{name:'Continue',exact:true}));
 if(await p.locator('.slots button').count()){await p.waitForTimeout(240);await use(p.locator('.slots button').first());}
 await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:30000});
 assert.deepEqual(await save(),state);assert.equal(p.errs.length,0);console.log('PASS all five actual chart/boundary routes, staged settlements/berth and ordinary save/Continue',await rendererName(p));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
