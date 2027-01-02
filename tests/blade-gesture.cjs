// Actual touch events on the dedicated ordinary Stillblade gesture area.
const assert=require('node:assert/strict'),path=require('node:path');
const portrait=process.argv.includes('portrait'),tag=portrait?'portrait':'landscape';
require('./lib.cjs').run(async p=>{
 await p.evaluate(()=>{VB.G.story=1;VB.G.flags.blade=true;VB.G.prologueActive=false;VB.missions.start();});
 await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 // Actual ordinary Swap, no direct weapon index assignment.
 await p.evaluate(()=>{for(let i=0;i<3;i++){B.tap('KeyQ');B.sim(.15);}});
 await p.sim(.25);
 assert.equal(await p.evaluate(()=>VB.P.weapon),3);
 const pad=p.locator('#tl-blade-gesture');await pad.waitFor({state:'visible',timeout:5000});
 const box=await pad.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
 assert.ok(box.width>=64&&box.height>=44);
 assert.equal(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('#tl-blade-gesture'),{x,y}),true,'actual on-screen pad not covered');
 const cdp=await p.context().newCDPSession(p),send=(type,dx=0,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x:x+dx,y:y+dy,id:19}]});
 const state=()=>p.evaluate(async()=>{const M=await import('/js/melee.js'),I=await import('/js/input.js');return {weapon:VB.P.weapon,yaw:VB.P.camYaw,block:VB.P.block,blocking:VB.P.blocking,swing:M.swingPose(),fire:I.down('fire'),aim:I.down('aim')};});
 const before=await state();
 await send('touchStart');await p.sim(.05);await send('touchMove',34);await p.sim(.1);
 const swipe=await state();assert.ok(swipe.swing,'actual swipe begins ordinary light swing');
 assert.notEqual(swipe.swing.kind,'heavy');assert.equal(swipe.blocking,false);assert.equal(swipe.fire,false);
 assert.ok(Math.abs(swipe.yaw-before.yaw)<.001,'swipe is not camera look');
 await send('touchMove',39);await p.sim(.08);await send('touchEnd');await p.sim(.75);
 assert.equal((await state()).swing,null,'one swipe does not repeat through held drag');
 await send('touchStart');await p.sim(.08);assert.equal((await state()).blocking,false,'stationary short hold does not prematurely strike/block');
 await p.sim(.22);let held=await state();assert.ok(held.blocking&&held.block>.5&&held.aim&&!held.swing,'tap and hold invokes actual existing block');
 // Cancel the originating finger; no stale held state.
 await send('touchCancel');await p.sim(.2);held=await state();assert.equal(held.blocking,false);assert.equal(held.aim,false);
 // Existing right-side look remains independent.
 const y0=(await state()).yaw;await p.evaluate(()=>{B.look(130,0);B.sim(.1);});
 assert.ok(Math.abs((await state()).yaw-y0)>.01,'ordinary touch look remains responsive');
 // Existing Fire remains a heavy-hold, Aim remains immediate block.
 await p.evaluate(()=>{B.mouse(0,true);B.sim(.52);});
 const heavy=await state();assert.equal(heavy.swing?.kind,'heavy','legacy Fire hold still starts original heavy cut');
 await p.evaluate(()=>{B.mouse(0,false);B.sim(.8);B.mouse(2,true);B.sim(.2);});
 assert.equal((await state()).blocking,true,'legacy Aim block remains available');
 await p.evaluate(()=>{B.mouse(2,false);B.sim(.3);});
 // Actual slot change while held cancels the gesture and does not leak an aim/fire source.
 await send('touchStart');await p.sim(.25);assert.equal((await state()).blocking,true);
 await p.evaluate(()=>{B.tap('KeyQ');B.sim(.25);});
 const out=await state();assert.equal(out.weapon,0);assert.equal(out.aim,false);assert.equal(out.fire,false);
 await send('touchEnd');await p.sim(.1);assert.equal(await pad.isVisible(),false,'gesture hidden outside Stillblade');
 console.log('actual blade gesture '+tag,JSON.stringify({swipe,heavy,out,box}));
 await p.shot('blade-gesture-'+tag);
},{w:portrait?390:844,h:portrait?844:390,touch:true,tap:true,freePointer:true});
