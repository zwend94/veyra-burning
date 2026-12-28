// Scoped rendered and real-input acceptance. Fixture places the player at the existing Footings spawn;
// all subsequent traversal, dialogue, course play and return use ordinary input.
const path=require('node:path'),touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms);
 await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=500;VB.spawnAt('footings');});
 if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 for(const file of ['pilot.js','talkkit.js'])await p.addScriptTag({path:path.join(__dirname,file)});
 await p.waitForFunction(()=>window.H,null,{timeout:20000});
 // The test harness stopped the world RAF at load. Restore only the native browser animation API
 // for modal dialogue and golf; the already-cancelled world loop remains driven by normal sim steps.
 await p.evaluate(()=>{window.requestAnimationFrame=window.webkitRequestAnimationFrame?window.webkitRequestAnimationFrame.bind(window):cb=>setTimeout(()=>cb(performance.now()),16);if(window.webkitCancelAnimationFrame)window.cancelAnimationFrame=window.webkitCancelAnimationFrame.bind(window);});
 const map=await p.evaluate(()=>{B.tap('KeyM');H.run(.1);return [...document.querySelectorAll('.map .places li b')].some(e=>e.textContent.includes("Braxton's Mini Golf"));});
 p.ok(map,'Footings map lists Braxton’s native amenity');await p.evaluate(()=>{VB.ui.close();VB.G.frozen=false;H.run(.2);});
 const reached=await p.evaluate(()=>H.talk('braxton'));p.ok(reached,'ordinary-input walking and Use reach Braxton');if(!reached)throw Error('Braxton not reachable');
 // The paused-world harness can suppress dialogue typewriter RAF. Act on the normal Next control.
 try{await p.waitForSelector('.talk',{timeout:5000});await p.evaluate(()=>H.page());
 await p.waitForFunction(()=>[...document.querySelectorAll('.talk button.opt')].some(e=>e.textContent.includes('Play nine holes')),null,{timeout:10000});}
 catch(e){console.log('dialogue diagnostic',await p.evaluate(()=>({body:document.querySelector('.talk')?.innerText,prompt:document.querySelector('.prompt')?.innerText,position:VB.P.pos.toArray(),npc:VB.G.npcs.braxton?.pos.toArray(),used:B.used,blocked:B.blocked,open:VB.ui.isOpen(),frozen:VB.G.frozen,heat:VB.G.heat})));await p.shot('mini-golf-'+tag+'-dialogue-failure');throw e;}
 p.ok(await p.locator('.talk button.opt').filter({hasText:'Personal best'}).count()===1&&await p.locator('.talk button.opt').filter({hasText:'Rules'}).count()===1,'dialogue exposes Play, Rules and Personal best');
 // Verify the registered GLB is actually mounted in the physical booth and has stable collision.
 await p.waitForFunction(()=>VB.G.api.place('footings')?.group?.getObjectByName('placed models')?.children.some(x=>x.userData.placementId==='holo-table'),null,{timeout:20000,polling:100});
 p.ok(await p.evaluate(async()=>{const pl=VB.G.api.place('footings'),W=await import('/js/world.js');return W.solid(pl.x+26,pl.y+1,pl.z+39,.3).length>0;}),'native registered holo-table is mounted at a solid plinth');
 const before=await p.evaluate(()=>({pos:VB.P.pos.toArray(),cr:VB.G.credits,zone:VB.G.zone,mode:VB.G.mode,story:VB.G.story}));
 await p.shot('mini-golf-'+tag+'-booth');
 const opt=p.locator('.talk button.opt').filter({hasText:'Play nine holes'});await(touch?opt.tap():opt.click());
 await p.waitForSelector('.golf-board');await wait(650);
 p.ok(await p.evaluate(()=>VB.G.frozen&&document.body.classList.contains('modal')&&document.querySelector('.golf-board').getContext('2d').getImageData(200,200,1,1).data[3]===255),'isolated course pauses world and existing modal');
 const board=p.locator('.golf-board'),putter=p.locator('.golf-sheet [data-k="putt"]');
 const layout=await p.evaluate(()=>{const c=document.querySelector('.golf-board').getBoundingClientRect(),p=document.querySelector('.golf-sheet [data-k="putt"]').getBoundingClientRect();return {board:[c.width,c.height],putt:[p.width,p.height],fits:c.x>=0&&c.right<=innerWidth,pVisible:p.top>=0&&p.bottom<=innerHeight};});
 p.ok(layout.fits&&layout.pVisible&&layout.board[0]>210&&layout.putt[1]>=40,'course and essential putt control fit viewport '+JSON.stringify(layout));
 await p.screenshot({path:path.join(__dirname,'shots','mini-golf-'+tag+'-tutorial.png')});
 // Default orientation points at the first cup. Ordinary hold builds a little over half power.
 if(touch){const r=await putter.boundingBox(),cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await p.waitForFunction(()=>+document.querySelector('.golf-game [role=meter]').getAttribute('aria-valuenow')>=57,null,{timeout:5000,polling:25});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
 else {await putter.focus();await p.keyboard.down('Space');await p.waitForFunction(()=>+document.querySelector('.golf-game [role=meter]').getAttribute('aria-valuenow')>=57,null,{timeout:5000,polling:25});await p.keyboard.up('Space');}
 try{await p.waitForFunction(()=>!document.querySelector('.golf-sheet [data-k="next"]').hidden,null,{timeout:15000,polling:100});}
 catch(e){console.log('putt diagnostic',await p.evaluate(()=>({status:document.querySelector('.golf-note')?.innerText,power:document.querySelector('.golf-game [role=meter]')?.getAttribute('aria-valuenow'),score:document.querySelector('.golf-score')?.innerText,board:document.querySelector('.golf-board')?.getAttribute('aria-label'),disabled:document.querySelector('.golf-sheet [data-k=putt]')?.disabled,next:[...document.querySelectorAll('[data-k=next]')].map(e=>({text:e.textContent,hidden:e.hidden,visible:!!e.offsetParent,cls:e.closest('.screen')?.className}))})));await p.screenshot({path:path.join(__dirname,'shots','mini-golf-'+tag+'-putt-failure.png')});throw e;}
 p.ok(/Hole in one|Holed/.test(await p.locator('.golf-note').innerText()),'first hole completed from actual timed hold/release, not a fixture');
 await p.screenshot({path:path.join(__dirname,'shots','mini-golf-'+tag+'-holed.png')});
 const next=p.locator('.golf-sheet [data-k="next"]');await(touch?next.tap():next.click());
 p.ok((await p.locator('.golf-sheet .head span').innerText()).includes('Hole 2/9'),'next distinct hole and scoring appear');
 await(touch?p.locator('.golf-sheet [data-k="recover"]').tap():p.locator('.golf-sheet [data-k="recover"]').click());p.ok((await p.locator('.golf-note').innerText()).includes('recovered'),'ordinary recovery costs a stroke');
 const close=p.locator('.golf-sheet [data-k="close"]');await(touch?close.tap():close.click());await wait(650);
 const after=await p.evaluate(()=>({pos:VB.P.pos.toArray(),cr:VB.G.credits,zone:VB.G.zone,mode:VB.G.mode,story:VB.G.story,frozen:VB.G.frozen,modal:document.body.classList.contains('modal'),record:VB.G.flags.braxtonGolf||null}));
 p.ok(!after.frozen&&!after.modal&&after.zone===before.zone&&after.mode===before.mode&&after.story===before.story&&after.cr===before.cr&&!after.record&&Math.hypot(...after.pos.map((x,i)=>x-before.pos[i]))<.1,'leave returns to exact booth with original player/campaign state; incomplete rounds do not pay');
 await p.evaluate(()=>{VB.spawnAt('halden');H.run(.5);});p.ok(await p.evaluate(()=>!VB.G.api.place('footings').group.getObjectByName('placed models').children.length),'registered kiosk lease releases at distance after leaving Footings');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1)});
