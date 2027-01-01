// Independent diagnostic only: exact normal Format-2 fixture, same actual route and profile for both trees.
const assert=require('node:assert/strict'),path=require('node:path'),{open,rendererName}=require('./lib.cjs');
const phone=process.argv[2]==='phone',candidate=process.env.VB_BERTH_CANDIDATE==='1';
const mib=n=>Number.isFinite(n)?+(n/1048576).toFixed(2):null;
(async()=>{
 const init=()=>{if(!localStorage.getItem('veyra-burning-2-slot1')){
 localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
 localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'halden',lastZone:'city',ship:'kestrel',owned:['kestrel'],credits:2000,flags:{orbit:1,flown:1}}));}};
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true,init:[init]});
 const cdp=await p.context().newCDPSession(p);
 const press=async loc=>{await p.waitForTimeout(240);if(phone)await loc.tap();else await loc.click();await p.sim(.15);};
 const use=async()=>{if(phone){const r=await p.locator('#touch [data-act="act"]').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await p.sim(.12);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.sim(.13);}else{await p.keyboard.press('KeyE');await p.sim(.25);}};
 const bot=async()=>{await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp);if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});};
 const walk=async(x,z,near=1.3)=>p.evaluate(async({x,z,near})=>{const start=VB.P.pos.clone();let t=0,dist=0;
 for(;t<20;t+=.06){dist=Math.hypot(VB.P.pos.x-x,VB.P.pos.z-z);if(dist<near)break;const err=B.face(x,VB.P.pos.y+.2,z,.7);B.key('KeyW',err<.25);B.sim(.06);if(Math.round(t/.06)%8===0)await new Promise(r=>setTimeout(r,0));}
 B.key('KeyW',false);B.sim(.18);return {dist:Math.hypot(VB.P.pos.x-x,VB.P.pos.z-z),moved:start.distanceTo(VB.P.pos),used:B.used,pos:VB.P.pos.toArray(),prompt:B.prompt(),t};},{x,z,near});
 const sample=async name=>{
  await p.waitForTimeout(300);
  const row=await p.evaluate(async ({name,candidate})=>{
   const city=await import('/js/city.js'),q=VB.G.places.find(q=>q.id==='halden');
   const root=VB.scene.getObjectByName('halden-speeder-berths'),fig=VB.scene.getObjectByName('halden-berth-people');
   if(fig&&!window.berthFigureWeak)window.berthFigureWeak=new WeakRef(fig);
   const sizes=o=>{if(!o)return null;const set=new Set();let count=0,visible=0;o.traverse(m=>{if(!m.isMesh)return;count++;if(m.visible)visible++;for(const a of [...Object.values(m.geometry?.attributes??{}),m.geometry?.index,m.instanceMatrix,m.instanceColor]){const b=(a?.array??a?.data?.array)?.buffer;if(b)set.add(b);}});return {meshes:count,visible,bytes:[...set].reduce((n,b)=>n+b.byteLength,0)};};
   const ms=[],qt=(x,p)=>{x.sort((a,b)=>a-b);return +(x[Math.max(0,Math.ceil(x.length*p)-1)]??0).toFixed(2);};
   for(let lap=0;lap<6;lap++){for(let i=0;i<10;i++){const t=performance.now();VB.step(1/60);ms.push(performance.now()-t);}await new Promise(r=>setTimeout(r,0));}
   const t=performance.now();VB.draw();const drawMs=performance.now()-t,r=VB.renderer.info;
   const yard=candidate?(await import('/js/vehicle-berths.js')).haldenBerthState():null;
   return {name,zone:VB.G.zone,pos:VB.P.pos.toArray(),draws:r.render.calls,triangles:r.render.triangles,geometries:r.memory.geometries,textures:r.memory.textures,coarseHeapMiB:performance.memory?.usedJSHeapSize/1048576??null,root:sizes(root),visible:root?.visible,figure:sizes(fig),detachedFigure:sizes(window.berthFigureWeak?.deref()),sameFigure:!!fig&&window.berthFigureWeak?.deref()===fig,clock:yard?.clock??null,handleCount:VB.G.handles.filter(h=>h.label==='Browse the speeder yard').length,stepP50:qt(ms,.5),stepP95:qt(ms,.95),stepP99:qt(ms,.99),drawMs,whole:city.cityStaticMemory?.(),detail:city.cityDetailMemory?.()};
  },{name,candidate});const heap=await cdp.send('Runtime.getHeapUsage');row.cdpUsedMiB=mib(heap.usedSize);row.cdpBackingMiB=mib(heap.backingStorageSize);console.log('BERTH_SAMPLE '+JSON.stringify(row));
  return row;
 };
 const timetable=async()=>p.evaluate(async()=>{const {haldenBerthState}=await import('/js/vehicle-berths.js'),{THREE}=await import('/js/core.js'),y=haldenBerthState(),out=[];const m=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 for(let n=0;n<1200;n++){VB.step(1/30);if(n%120===0){out.push({clock:y.clock,visits:y.visitors.map(a=>{a.h.lit.getMatrixAt(a.i,m);m.decompose(v,q,s);return {id:a.visit.id,p:v.toArray(),scale:s.length()};})});}if(n%30===0)await new Promise(r=>setTimeout(r,0));}
 return out;});
 try{
  await press(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();await bot();
  const initial=await sample('Halden spawn');
  const q=await p.evaluate(()=>{const h=VB.G.places.find(p=>p.id==='halden');return{x:h.x,z:h.z,y:h.y};});
  assert.equal(await p.evaluate(()=>VB.G.credits),2000);
  const pathRows=[];for(const [x,z,r] of [[q.x+128,q.z+6,1.2],[q.x+132,q.z+11,1.1],[q.x+133.5,q.z+13,1.0]])pathRows.push(await walk(x,z,r));
  console.log('BERTH_WALK '+JSON.stringify(pathRows));const end=pathRows.at(-1);
  if(candidate){assert(end.dist<1.2,'ordinary route reaches yard approach');assert.match(end.prompt,/Browse the speeder yard/);if(phone)assert(end.used?.stick,'real touch movement');}
  const posed=await sample('yard ordinary approach');await p.shot('berth-yard-'+(phone?'phone':'desktop'));
  if(candidate){
   const prices=await p.evaluate(async()=>{const {YARD}=await import('/js/vehicle-berth-plan.js'),{garage,carBuyPrice}=await import('/js/garage.js');return {price:carBuyPrice(YARD[0].model),cars:garage().cars.length,credits:VB.G.credits};});
   await use();const dialog=p.getByRole('dialog',{name:'Halden speeder yard',exact:true});await dialog.waitFor({timeout:10000});const next=dialog.locator('button.next');if(await next.isVisible())await press(next);const button=dialog.locator('button.opt').filter({hasText:/Buy Sedan/}).first();await button.waitFor({timeout:5000});await press(button);
   const bought=await p.evaluate(async()=>{const {garage}=await import('/js/garage.js');return{credits:VB.G.credits,cars:garage().cars};});
   assert.equal(bought.credits,prices.credits-prices.price);assert.equal(bought.cars.length,prices.cars+1);assert.equal(bought.cars.at(-1).m,0);console.log('BERTH_PURCHASE '+JSON.stringify({prices,bought}));
   const visits=await timetable();console.log('BERTH_ACTUAL_VISITS '+JSON.stringify(visits));assert(visits.some(x=>x.visits.some(v=>v.scale>0))&&visits.some(x=>x.visits.some(v=>v.scale===0)),'actual instance matrices include visible and away states');
  }
  const before=await sample('yard after visit');
  // Existing recovery transitions intentionally staged; ordinary first walk and purchase above.
  await p.evaluate(()=>VB.spawnAt('court','city'));await p.settleScene();const distant=await sample('distant city');
  await p.evaluate(()=>VB.spawnAt('zenith','space'));await p.settleScene();const outside=await sample('offworld');if(candidate){assert.equal(outside.root,null);assert.equal(outside.handleCount,0);}
  await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();const again=await sample('return Halden');if(candidate){assert.equal(again.handleCount,1);assert(again.root);console.log('BERTH_FIGURE_REUSE '+JSON.stringify({outside:outside.detachedFigure,returned:again.sameFigure}));}
  // Save via ordinary quit then Continue; no repeated purchase.
  if(phone){await press(p.locator('.tb[data-act="menu"]'))}else{await p.keyboard.press('KeyP');await p.sim(.18);}
  const quit=p.getByRole('button',{name:'Quit to title',exact:true});await quit.waitFor();const nav=p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame(),timeout:20000});await p.waitForTimeout(240);if(phone)await quit.tap();else await quit.click();await nav;
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await press(p.getByRole('button',{name:'Continue',exact:true}));if(await p.locator('.slots button').count())await press(p.locator('.slots button').first());await p.settleScene();
  if(candidate){const persisted=await p.evaluate(async()=>({credits:VB.G.credits,cars:(await import('/js/garage.js')).garage().cars}));assert.equal(persisted.cars.length,1);assert(persisted.credits<2000);console.log('BERTH_PERSISTED '+JSON.stringify(persisted));}
  assert.equal(p.errs.length,0);console.log('BERTH_RENDERER '+await rendererName(p));console.log('PASS matched ordinary yard route, actual controls and repeated lifecycle');
  const rows=[initial,posed,before,distant,outside,again],bad=rows.filter(r=>r.coarseHeapMiB!==null&&r.coarseHeapMiB>(phone?260:245));console.log('BERTH_CEILING '+JSON.stringify({limit:phone?260:245,violations:bad.map(r=>[r.name,r.coarseHeapMiB]),draws:rows.map(r=>[r.name,r.draws])}));assert.equal(bad.length,0,'existing heap ceiling exceeded');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
