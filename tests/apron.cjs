// Named Anchorage checkpoint, then normal keyboard inputs through the apron.
// node tests/apron.cjs (browser required); touch controls remain separate acceptance.
const { run }=require('./lib.cjs');
run(async p=>{
  const setup=await p.go(async()=>{
    VB.spawnAt('anchorage');
    const {placePlayer}=await import('/js/player.js');
    placePlayer(2386,30,730,-Math.PI/2); // initial checkpoint only, not a drive shortcut
    B.sim(.4);
    return B.prompt();
  });
  p.ok(/Claim apron runabout/i.test(setup),'claim prompt at the marked apron bay');
  const claimed=await p.go(()=>{B.tap('KeyE');B.sim(.3);return {prompt:B.prompt(),owned:!!VB.G.flags.veyra?.ground?.['apron-runabout']};});
  p.ok(claimed.owned&&/Board/i.test(claimed.prompt),'claim creates a boardable owned vehicle');
  const boarded=await p.go(()=>{B.tap('KeyE');B.sim(.4);return {mode:VB.G.mode,type:VB.G.veh?.type};});
  p.ok(boarded.mode==='drive'&&boarded.type==='apron-runabout','ordinary interaction boards the ground vehicle');
  const driven=await p.go(()=>{B.key('KeyW',true);B.sim(15);B.key('KeyW',false);B.sim(.5);const v=VB.G.veh;return {mode:VB.G.mode,pos:v?.pos.toArray(),space:v?.D.space};});
  p.ok(driven.mode==='drive'&&!driven.space&&driven.pos[2]>895&&driven.pos[2]<905,'driven to the end without flying off the lane');
  await p.shot('apron-drive');
  const parked=await p.go(()=>{B.tap('KeyE');B.sim(.4);return {mode:VB.G.mode,park:VB.G.flags.veyra?.ground?.['apron-runabout']?.park};});
  p.ok(parked.mode==='foot'&&!!parked.park,'ordinary exit records parking');
  await p.evaluate(()=>{B.tap('KeyM');VB.step(.03);});
  await p.waitForTimeout(250);
  p.ok(await p.getByText('Your apron runabout',{exact:true}).count()>0,'parked vehicle appears on map');
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.G.mode==='foot',null,{polling:100,timeout:5000});
  const restored=await p.evaluate(()=>{for(let i=0;i<12;i++)VB.step(.03);const v=VB.G.vehicles.find(v=>v.groundOwner?.id==='apron-runabout');return {count:VB.G.vehicles.filter(v=>v.groundOwner?.id==='apron-runabout').length,pos:v?.pos.toArray()};});
  p.ok(restored.count===1&&restored.pos.every((x,i)=>Math.abs(x-parked.park.pos[i])<.01),'normal Continue restores exactly one runabout at saved parking');
}).catch(e=>{console.error(e);process.exitCode=1;});
