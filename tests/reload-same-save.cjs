// Temporary check: load one given save, reload twice, Continue each time. Run against this branch and against main.
const fs=require('node:fs'),path=require('node:path'),{open}=require('./lib.cjs');
const save=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).disk;
(async()=>{
 const [b,p]=await open({init:[`if(!localStorage.getItem('veyra-burning-2-slot1'))localStorage.setItem('veyra-burning-2-slot1',${JSON.stringify(JSON.stringify(save))});localStorage.setItem('veyra-burning-set','{"quality":0}');`]});
 let ok=true;
 for(let i=0;i<3;i++){
  if(i){const t=Date.now();await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:120000});console.log('reload',i,'ms',Date.now()-t);}
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:30000});
  const s=await p.evaluate(()=>({credits:VB.G.credits,friend:VB.G.flags.deeds?.['call.moth.friend']||null,granted:VB.G.flags.granted?.['call.moth.friend']||null}));
  console.log('continue',i,JSON.stringify(s));ok=ok&&s.credits===save.credits&&s.friend==='give'&&s.granted===1;
  await p.evaluate(()=>VB.G.api.save());
 }
 console.log(ok&&!p.errs.length?'PASS':'FAIL');if(!ok||p.errs.length)process.exitCode=1;await b.close();process.exit();
})().catch(e=>{console.error(e);process.exit(1);});
