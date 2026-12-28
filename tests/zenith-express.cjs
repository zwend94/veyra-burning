// Actual controls for the new station express lift. Initial station position
// alone is a fixture; no destination, ship identity or boarding is fabricated.
const assert=require('node:assert/strict'), path=require('path'),{run}=require('./lib.cjs');
const phone=process.argv[2]==='phone',front=process.argv.includes('front');
run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(async front=>{
    const {G}=VB;G.story=99;VB.missions.start();G.flags.orbit=1;VB.spawnAt('zenith','space');
    const {zenithPoint}=await import('/js/zenith.js'),{placePlayer}=await import('/js/player.js');
    const v=zenithPoint('hub-exchange-'+(front?'front':'directory'));if(front)placePlayer(v.x-4.2,v.y,v.z,-Math.PI/2);else placePlayer(v.x,v.y,v.z+4.2,Math.PI);
    window.ZP=zenithPoint;window.shipBefore=VB.G.vehicles.find(v=>v.owned&&!v.ground);
    if(!shipBefore?.parked)throw Error('initial station fixture lacks owned parked ship');
    window.shipSnapshot=JSON.stringify({pos:shipBefore.pos.toArray(),hull:shipBefore.hull,shield:shipBefore.shield,missiles:shipBefore.missiles,zone:shipBefore.zone,credits:G.credits,owned:G.vehicles.filter(v=>v.owned).length});
  },front);
  await p.sim(.3);
  const posBefore=await p.evaluate(()=>VB.P.pos.toArray());
  if(phone){
    const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-48}]});
    try{await p.sim(.8);}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
  }else{await p.keyboard.down('KeyW');try{await p.sim(.8);}finally{await p.keyboard.up('KeyW');}}
  p.ok(await p.evaluate(before=>Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2])>.5,posBefore),'ordinary input moves player toward directory');
  const walk=async(point,re)=>p.evaluate(async ([at,re])=>{const q=await PILOT, v=VB.P.pos.clone().fromArray(at);
    const ok=await q.walk(()=>v,()=>Math.hypot(VB.P.pos.x-v.x,VB.P.pos.z-v.z)<3&&new RegExp(re).test(B.prompt()),150);
    B.key('KeyW',false);B.key('ShiftLeft',false);return !!ok;
  },[point,re]);
  const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await p.waitForTimeout(240);};
  const select=async(label)=>{
    await act();const dialog=p.getByRole('dialog',{name:'Zenith Express Lift'});await dialog.waitFor({timeout:5000});
    const next=dialog.getByRole('button',{name:'Next',exact:true});if(await next.isVisible()){if(phone)await next.tap();else await next.click();}
    const button=dialog.getByText(label,{exact:true});await button.waitFor({timeout:5000});if(phone)await button.tap();else await button.click();await p.sim(.35);
  };
  const getPoint=id=>p.evaluate(([id,front])=>ZP('hub-'+id+'-'+(front?'front':'directory')).toArray(),[id,front]);
  p.ok(await walk(await getPoint('exchange'),'[Ee]xpress lift'),'walk to actual directory');
  const names={exchange:'The Exchange',undercurrent:'The Undercurrent',grand:'The Grand Concourse',meridian:'The Meridian',crown:'The Crown'};
  for(const target of ['undercurrent','grand','meridian','crown','exchange']){
    await select(names[target]);
    p.ok(await p.evaluate(([id,front])=>VB.P.pos.distanceTo(ZP('hub-'+id+'-'+(front?'front':'directory')).add(VB.P.pos.clone().set(0,1.1,0)))<.7,[target,front]),'direct deck selection '+target);
    await p.shot('zenith-express-'+(front?'front-':'rear-')+(phone?'phone':'desktop')+'-'+target);
  }
  await select('Hangar — proceed to your ship');
  p.ok(await p.evaluate(()=>{const G=VB.G;return G.mode==='foot'&&G.api.dockedAt()==='zenith'&&shipBefore===G.vehicles.find(v=>v.owned&&!v.ground)&&shipSnapshot===JSON.stringify({pos:shipBefore.pos.toArray(),hull:shipBefore.hull,shield:shipBefore.shield,missiles:shipBefore.missiles,zone:shipBefore.zone,credits:G.credits,owned:G.vehicles.filter(v=>v.owned).length});}),'express lift leaves existing parked craft, damage and player credits unchanged');
  await p.shot('zenith-express-'+(front?'front-':'rear-')+(phone?'phone':'desktop')+'-hangar');
  const ship=await p.evaluate(()=>shipBefore.pos.toArray());
  p.ok(await walk(ship,'Board'),'ordinary route reaches the owned parked ship');
  await act();await p.sim(5.5);
  p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh===shipBefore),'ordinary boarding and real departure in same owned ship');
},{w:phone?402:1280,h:phone?844:800,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1});
