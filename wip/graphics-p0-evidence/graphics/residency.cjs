const {open}=require(process.cwd()+'/tests/lib.cjs');
(async()=>{
 const [b,p]=await open({w:640,h:360,touch:true});
 try {
  const out=await p.evaluate(async()=>{
   VB.ui.close(); VB.begin(true,1,false);
   const result=[];
   for (const id of ['city','kharuun','chandra','elyndra','city']){
    const {roots}=await import('/js/world.js');
    const place=VB.G.places.find(p=>p.zone===id&&p.spots?.spawn);const start=performance.now();VB.spawnAt(place.id,id);const loadMs=performance.now()-start;
    for(let i=0;i<30;i++)VB.step(1/30);
    const seen=new Set();
    const inspect=g=>{let bytes=0,meshes=0,matrix=0;g.traverse(o=>{
     if(o.geometry){meshes++;for(const a of [...Object.values(o.geometry.attributes),o.geometry.index].filter(Boolean)){
       const buffer=(a.array??a.data?.array)?.buffer;if(buffer&&!seen.has(buffer)){seen.add(buffer);bytes+=buffer.byteLength;}
     }}
     for(const a of [o.instanceMatrix,o.instanceColor])if(a?.array&&!seen.has(a.array.buffer)){seen.add(a.array.buffer);matrix+=a.array.byteLength;}
    });return {bytes,matrix,meshes};};
    result.push({id,loadMs,roots:Object.fromEntries(Object.entries(roots).map(([id,g])=>[id,inspect(g)])),heap:performance.memory.usedJSHeapSize});
   }
   return result;
  });
  for(const row of out)console.log(JSON.stringify(row));
 }finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
