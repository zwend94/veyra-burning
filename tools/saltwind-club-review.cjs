// Start just outside the canonical cantina; NPC approach, selection, race,
// touch/keyboard input, completion and return are real ordinary input.
const path=require('node:path'),touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=500;VB.spawnAt('halden');const at=VB.G.api.spot('cantinaOut');VB.P.pos.copy(at);VB.step(1/30);});
 if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 for(const f of ['pilot.js','talkkit.js'])await p.addScriptTag({path:path.join(__dirname,f)});
 await p.waitForFunction(()=>window.H,null,{timeout:20000,polling:100});
 await p.evaluate(()=>{window.requestAnimationFrame=window.webkitRequestAnimationFrame?window.webkitRequestAnimationFrame.bind(window):cb=>setTimeout(()=>cb(performance.now()),16);if(window.webkitCancelAnimationFrame)window.cancelAnimationFrame=window.webkitCancelAnimationFrame.bind(window);});
 const approached=await p.evaluate(()=>H.talk('ressa-race'));p.ok(approached,'ordinary walk and Use reaches Ressa Venn inside Broken Compass');if(!approached)throw Error('Ressa unreachable');
 await p.waitForSelector('.talk');await p.evaluate(()=>H.page());
 const play=p.locator('.talk button.opt').filter({hasText:'Race at Saltwind Canyon'});await play.waitFor();
 const before=await p.evaluate(()=>({pos:VB.P.pos.toArray(),credits:VB.G.credits,zone:VB.G.zone,mode:VB.G.mode,story:VB.G.story}));
 await p.evaluate(()=>VB.draw());await p.screenshot({path:path.join(__dirname,'shots','pod-race-'+tag+'-cantina.png')});await(touch?play.tap():play.click());
 await p.waitForSelector('.race-screen');await p.waitForTimeout(600);
 p.ok(await p.locator('.race-choices button').count()===5,'five selectable original twin-drive vehicles');
 p.ok(/Club 0\/3.*Qualifier.*at most 2 contacts/.test(await p.locator('.race-telemetry').innerText()),'new club qualifier and exact initial condition rendered');
 p.ok(await p.evaluate(()=>{const c=document.querySelector('.race-screen');return +c.dataset.calls>1&&+c.dataset.triangles>100&&+c.dataset.calls<40&&+c.dataset.triangles<80000&&VB.G.frozen;}),'actual 3D racer and canyon rendered within bounded scene while world frozen');
 const racerSpecs=await p.evaluate(async()=>Array.from((await import('./js/pod-race.js')).RACERS,({id,max,boost,tank,turn,accel})=>({id,max,boost,tank,turn,accel})));
 for(const r of racerSpecs){const choice=p.locator('[data-k=racer-'+r.id+']');await(touch?choice.tap():choice.click());const details=await p.locator('.race-note').innerText();p.ok(details.includes('Top '+r.max+' m/s; boost '+r.boost+' m/s ('+r.tank+' s tank); turn '+r.turn+'; pickup '+r.accel),'selected racer '+r.id+' advertises its actual speed, boost tank and handling');}
 const pick=p.locator('[data-k=racer-reed]');await(touch?pick.tap():pick.click());
 p.ok(await pick.getAttribute('aria-pressed')==='true'&&/Agile/.test(await p.locator('.race-note').innerText()),'selection activates distinct Reedwind stats');
 await p.waitForFunction(()=>+document.querySelector('.race-screen').dataset.assets===3,null,{timeout:20000,polling:100});
 await p.screenshot({path:path.join(__dirname,'shots','pod-race-'+tag+'-selection.png')});
 const start=p.locator('[data-k=race-start]');
 await p.evaluate(()=>{window.raceClickTrace=[];document.addEventListener('click',e=>window.raceClickTrace.push({key:e.target?.closest?.('button')?.dataset.k,phase:document.querySelector('.race-screen')?.dataset.phase}),true);});
 await(touch?start.tap():start.click());
 try{await p.waitForFunction(()=>document.querySelector('.race-screen')?.dataset.phase==='countdown'&&document.querySelector('.race-note')?.innerText.includes('Starting in'),null,{timeout:10000,polling:50});}
 catch(e){console.log('start diagnostic',await p.evaluate(()=>({clicks:window.raceClickTrace,phase:document.querySelector('.race-screen')?.dataset.phase,note:document.querySelector('.race-note')?.innerText,sub:document.querySelector('.race-sheet .head span')?.innerText,fades:[...document.querySelectorAll('.fade')].map(x=>x.className),startHidden:document.querySelector('[data-k=race-start]')?.hidden,active:document.activeElement?.outerHTML?.slice(0,200)})));await p.screenshot({path:path.join(__dirname,'shots','pod-race-'+tag+'-start-failure.png')});throw e;}
 const gas=p.locator('[data-k=gas]'),left=p.locator('[data-k=left]');await gas.waitFor({state:'visible'});
 const dims=await p.evaluate(()=>{const c=document.querySelector('.race-screen').getBoundingClientRect(),p=document.querySelector('[data-k=gas]').getBoundingClientRect(),b=document.querySelector('[data-k=boost]').getBoundingClientRect();return {fit:c.x>=0&&c.right<=innerWidth&&p.bottom<=innerHeight&&b.bottom<=innerHeight,gas:p.height,boost:b.height};});
 p.ok(dims.fit&&dims.gas>=40&&dims.boost>=40,'race view and essential controls fit '+JSON.stringify(dims));
 let cdp;
 if(touch){cdp=await p.context().newCDPSession(p);const r=await gas.boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});}
 else await p.keyboard.down('KeyW');
 try{await p.waitForFunction(()=>document.querySelector('.race-telemetry')?.textContent.includes('Gate 1/16'),null,{timeout:20000,polling:100});}
 catch(e){console.log('drive diagnostic',await p.evaluate(()=>({phase:document.querySelector('.race-screen')?.dataset.phase,note:document.querySelector('.race-note')?.innerText,telemetry:document.querySelector('.race-telemetry')?.innerText,controls:[...document.querySelectorAll('.race-pad button')].map(x=>[x.dataset.k,x.getAttribute('aria-pressed')])})));throw e;}
 if(touch){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const q=await left.boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:2,x:q.x+q.width/2,y:q.y+q.height/2}]});
  await p.waitForFunction(()=>document.querySelector('[data-k=left]').getAttribute('aria-pressed')==='true',null,{timeout:5000,polling:50});
  await p.waitForTimeout(180);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const r=await gas.boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});
 }else {await p.keyboard.down('KeyA');await p.waitForTimeout(250);await p.keyboard.up('KeyA');}
 await p.screenshot({path:path.join(__dirname,'shots','pod-race-'+tag+'-running.png')});
 // Hold real throttle until all gates and both laps are complete (no fixture state edits).
 await p.waitForFunction(()=>document.querySelector('.race-telemetry')?.textContent.includes('All 16 checkpoints'),null,{timeout:90000,polling:100});
 if(touch){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}else await p.keyboard.up('KeyW');
 p.ok(/Position [1-4]\/4.*Clean finish award 180 cr/.test(await p.locator('.race-note').innerText()),'race finishes with actual placement and one-time clean prize');
 p.ok(/Qualifier recorded.*Club 1\/3.*Podium heat.*Top 2 with no contacts/.test(await p.locator('.race-telemetry').innerText()),'new earned qualifier and next clean podium condition rendered on real result');
 await p.screenshot({path:path.join(__dirname,'shots','pod-race-'+tag+'-result.png')});
 const again=p.locator('[data-k=race-retry]');await(touch?again.tap():again.click());
 p.ok(await p.locator('[data-k=race-start]').isVisible()&&/Personal best/.test(await p.locator('.race-note').innerText()),'retry returns to selection and remembers best');
 p.ok(/Club 1\/3.*Choose another rental/.test(await p.locator('.race-telemetry').innerText()),'original rental cannot earn the next heat and reason rendered on retry');
 const other=p.locator('[data-k=racer-cinder]');await(touch?other.tap():other.click());
 p.ok(/Club 1\/3.*Podium heat/.test(await p.locator('.race-telemetry').innerText())&&!/Choose another rental/.test(await p.locator('.race-telemetry').innerText()),'switching rental renders valid next heat status');
 const close=p.locator('.race-sheet [data-k=close]');await(touch?close.tap():close.click());await p.waitForTimeout(650);
 const after=await p.evaluate(()=>({pos:VB.P.pos.toArray(),credits:VB.G.credits,zone:VB.G.zone,mode:VB.G.mode,story:VB.G.story,frozen:VB.G.frozen,record:VB.G.flags.ressaRace}));
 p.ok(!after.frozen&&after.zone===before.zone&&after.mode===before.mode&&after.story===before.story&&after.credits===before.credits+180&&after.record.rewarded&&Math.hypot(...after.pos.map((x,i)=>x-before.pos[i]))<.1,'exact original cantina state restored with only one reward and race record');
 p.ok(after.record.league?.length===1&&after.record.league[0].id==='reed'&&after.record.league[0].rank>=1&&after.record.league[0].rank<=4&&after.record.league[0].contacts<=2,'real qualified receipt, actual placement and original rental saved');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1)});
