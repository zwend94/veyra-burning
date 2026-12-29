const {open}=require(process.cwd()+'/tests/lib.cjs');
(async()=>{
 const [b,p]=await open({w:640,h:360,touch:true});
 try {
  const rows=await p.evaluate(async()=>{
   const {roots}=await import('/js/world.js');
   const names=new Map(VB.G.places.filter(p=>p.zone==='city').map(p=>[p.group,p.id]));
   const seen=new Set();return roots.city.children.map((g,i)=>{let bytes=0;const parts={};g.traverse(o=>{
    if(o.geometry)for(const [kind,a] of [...Object.entries(o.geometry.attributes),['index',o.geometry.index]]){
     const buffer=(a?.array??a?.data?.array)?.buffer;
     if(buffer&&!seen.has(buffer)){seen.add(buffer);bytes+=buffer.byteLength;parts[kind]=(parts[kind]||0)+buffer.byteLength;}
    }
   });return [i,names.get(g)||g.name||g.type,bytes,parts];}).sort((a,b)=>b[2]-a[2]).slice(0,30);
  });
  for(const row of rows)console.log(JSON.stringify(row));
 }finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
