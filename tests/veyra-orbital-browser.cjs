// Registered native public dock starting checkpoint. Ordinary controls for
// walking, merchant, steward, dispatch, boarding, chart navigation and dock.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const wait=ms=>p.waitForTimeout(ms),run=s=>p.sim(s,1/30),press=async sel=>{await(phone?p.tap(sel):p.click(sel));await wait(220);};
 const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(300);};
 const walk=async(goal,re='')=>p.evaluate(async([goal,re])=>{const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?3:1.8)&&(!re||new RegExp(re).test(B.prompt()));const ok=await q.walk(()=>at,stop,120);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;},[goal,re]);
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.orbit=1;VB.G.flags.flown=1;VB.missions.start();VB.spawnAt('crown-ledger','space');window.W=await import('/js/world.js');});await run(.5);
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});await run(.7);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.4,old),'native touch joystick responds');}
 const pt=async(x,z)=>p.evaluate(([x,z])=>{const q=VB.G.places.find(p=>p.id==='crown-ledger');return[q.pos.x+x,q.y,q.pos.z+z];},[x,z]);
 // #355 moved these two services to the compact reception near arrival.
 // Follow the actual registered handles rather than the historical rear-room coordinates;
 // retain the rear corridor route for the dispatch desk.
 const handle=label=>p.evaluate(label=>{const h=VB.G.handles.find(h=>h.zone===VB.G.zone&&h.label===label);if(!h)throw Error('missing registered '+label);return h.pos.toArray()},label);
 const shopLabel='Browse Crown Ledger Chandlery',talkLabel='Talk to Meral Voss';
 const shop=await handle(shopLabel);p.ok(await walk(shop,shopLabel),'ordinary shop approach');await act();p.ok(/Crown Ledger Chandlery/.test(await p.locator('.sheeted h2').textContent()),'registered commerce UI opens');await press('[data-k="close"]');await run(.25);
 const talk=await handle(talkLabel);p.ok(await walk(talk,talkLabel),'ordinary steward approach');
 for(let i=0;i<20;i++){await run(.1);await wait(30);}
 p.ok(await p.evaluate(talk=>{let mounted=false;W.zoneRoot('space').traverse(o=>{if(o.userData.placementId==='dockhand'&&Math.abs(o.position.x-talk[0])<.1&&Math.abs(o.position.z-talk[2])<.1)mounted=true;});return mounted;},talk),'actual registered steward GLB mounted');
 await p.shot('crown-ledger-steward-'+tag);await act();p.ok(/Meral Voss/.test(await p.locator('.talk').textContent()),'actual local dialogue');
 if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');await press('.talk header button:text-is("Leave")');await run(.2);
 for(const [x,z] of [[0,15],[0,-5],[0,-30],[0,-48]])p.ok(await walk(await pt(x,z)),'native clear public corridor '+x+','+z);
 p.ok(await walk(await pt(-6,-59),'Crown Ledger dispatch'),'ordinary dispatch counter approach');await act();p.ok(await p.evaluate(()=>VB.G.flags.orbitalOps?.space?.['crown-transit-receipt']===1),'peaceful local receipt accepted through actual interaction');
 for(const [x,z] of [[0,-48],[0,-30],[0,-5],[0,15]])p.ok(await walk(await pt(x,z)),'return through native corridor '+x+','+z);
 const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());p.ok(await walk(pad,'Board'),'normal boardable player ship');await act();await run(5);p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'normal departure');
 if(phone)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await run(.2);await wait(250);
 const row=p.locator('.places li').filter({hasText:'Cinder Dock'});await(phone?row.getByRole('button',{name:/skip drive/i}).tap():row.getByRole('button',{name:/skip drive/i}).click());
 await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.35);p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!VB.G.skip&&/Dock at Cinder Dock/.test(B.prompt())),'actual chart flight to existing dock');await act();await run(7);p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='cinder'),'ordinary docking and no world navigation regression');
 await p.evaluate(()=>VB.setZone('city'));p.ok(await p.evaluate(()=>!W.zoneRoot('space').getObjectByName('Dominion orbital panorama')),'orbital panorama disposes outside orbit');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
