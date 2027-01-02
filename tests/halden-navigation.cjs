// Ordinary map and foot controls from the actual fresh Halden arrival.
// Native metro.mjs covers collision provider changes and reentry; this test
// confirms the browser selects that route, not an older text-only fallback.
const phone=process.argv.includes('phone'),path=require('node:path');
require('./lib.cjs').run(async p=>{
  const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
  const press=async sel=>{await(phone?p.tap(sel):p.click(sel));await wait(180);};
  const map=async()=>{if(phone)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await run(.15);await wait(250);};
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await run(.3);
  const start=await p.go(()=>({pos:VB.P.body.p.toArray(),zone:VB.G.zone,ground:VB.P.body.ground,mode:VB.G.mode}));
  p.ok(start.zone==='city'&&start.mode==='foot'&&start.ground&&Math.hypot(start.pos[0]-284,start.pos[2]-160)<1,'actual fresh Halden pad spawn');
  const choose=async name=>{
    // The landscape map's details card can use the entire short list area.
    // Use the visible destination-search control and an ordinary finger tap,
    // then clear the card before choosing a different destination.
    if(phone){await p.tap('.map .destination-search');await p.locator('.map .destination-search').fill(name);await wait(180);}
    await press('.map .places li b:text-is("'+name+'")');
  };
  await map();
  await press('.map .layers button:text-is("All levels")');
  for(const [name,lift] of [['Tally Walk','Legation service lift'],['Plaza upper walk','Boulevard lift'],['Ministry observation deck','Ministry lift']]){
    await choose(name);
    const steps=await p.go(()=>[...document.querySelectorAll('.map .pick .route li')].map(e=>e.textContent));
    p.ok(steps.some(t=>/Follow the city street to the Dominion Quarter/.test(t))&&steps.some(t=>t.includes(lift)),'ordinary map '+name+' composes the Halden street and correct lift: '+steps.join(' | '));
    if(phone&&name!=='Ministry observation deck'){await press('.map .pick button:text-is("Clear")');p.ok(await p.locator('.map .pick').isHidden(),'touch Clear releases the previous route card');}
  }
  await p.shot('halden-navigation-'+(phone?'touch':'desktop'));
  await press('.map .pick button:text-is("Set waypoint")');await run(.2);
  const waypoint=await p.go(()=>({open:VB.ui.isOpen(),marker:VB.G.waypoint?.label}));
  p.ok(!waypoint.open&&waypoint.marker==='Ministry observation deck','the selected waypoint is set and ordinary foot controls return');
  const walk=async(x,z)=>{
    const result=await p.go(async([x,z])=>{const {P,G}=VB,ok=()=>Math.hypot(P.body.p.x-x,P.body.p.z-z)<1.4;const original=B.face;
      B.face=(x,y,z)=>{const dx=x-P.pos.x,dz=z-P.pos.z,error=B.ang(P.camYaw,Math.atan2(-dx,-dz));B.look(-error/(.0022*G.sens),0);return Math.abs(error);};
      try{await(await PILOT).walk(()=>({x,y:0,z}),ok,30);}finally{B.face=original;B.key('KeyW',false);B.key('ShiftLeft',false);}
      return {ok:ok(),p:P.body.p.toArray(),supported:P.body.ground,alive:P.alive};},[x,z]);
    p.ok(result.ok&&result.supported&&result.alive&&Math.abs(result.p[1])<.2,'ordinary pad-seam walk '+x+','+z+' '+JSON.stringify(result));
  };
  await walk(276,160);await walk(284,160);
  if(phone)p.ok(await p.evaluate(()=>B.used.stick>0),'coarse-touch movement uses the visible joystick');
  await map();await press('.map .layers button:text-is("All levels")');await choose('Tally Walk');
  p.ok((await p.locator('.map .pick .route').innerText()).includes('Legation service lift'),'route reopens after pad reentry');
  // A Rows destination must use the very same supported origin and official
  // street graph, not fabricate a route from the central monument.
  await press('.map .pick button:text-is("Clear")');
  await choose('The tally post');
  const rowsSteps=await p.locator('.map .pick .route').innerText();
  p.ok(rowsSteps.includes('Follow the Concord Road to Tally Foot'),'ordinary Rows marker uses the supported Halden-to-Rows route: '+rowsSteps);
  await press('.map .pick button:text-is("Set waypoint")');await run(.2);
  p.ok(await p.go(()=>!VB.ui.isOpen()&&VB.G.waypoint?.label==='The tally post'),'Rows waypoint uses the selected ordinary map marker');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
