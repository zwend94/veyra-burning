// Browser acceptance smoke: ordinary map Skip drive and boundary transition,
// then fixture landing at the normal save recovery location for input walking.
// Full flight/roads/property/reload and hardware passage remain the manual gates.
const touch=process.argv[2]==='touch',path=require('path');
require('./lib.cjs').run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const travel=await p.evaluate(async()=>{
    const {G,enter,step}=VB,{surfaceFor}=await import('/js/universe.js'),wait=ms=>new Promise(r=>setTimeout(r,ms));
    const habes=surfaceFor('habes'),settle=async()=>{for(let i=0;i<200&&G.crossing;i++)await wait(20);if(G.crossing)throw Error('transition did not settle');};
    const craft=G.vehicles.find(v=>v.owned);enter(craft);G.api.toSpace();await settle();G.api.openMap();await wait(250);
    const row=[...document.querySelectorAll('.places li')].find(li=>li.querySelector('b')?.textContent==='Habes');
    const b=[...(row?.querySelectorAll('button')||[])].find(b=>/skip drive/i.test(b.textContent));if(!b)throw Error('missing Habes chart offer');b.click();await wait(300);
    for(let i=0;i<900&&G.skip;i++){step(1/60);if(i%30===0)await wait(0);}
    if(G.zone!==habes.orbit||G.veh!==craft||G.skip)throw Error('orbit skip failed');
    const dock=G.places.find(q=>q.id==='marrowlight-exchange');if(!dock?.pads.length)throw Error('station missing');
    G.veh.pos.copy(habes.center);G.veh.pos.z+=habes.entryRadius-10;G.veh.vel.set(0,0,0);
    for(let i=0;i<3&&!G.crossing;i++)step(1/60);await settle();if(G.zone!=='habes')throw Error('descent failed');
    await VB.spawnAt('glassmere','habes');return {zone:G.zone,last:G.last};
  });p.ok(travel.zone==='habes'&&travel.last==='glassmere','registered Habes chart travel and descent');await p.settleScene();await p.shot('habes-'+(touch?'touch':'desktop')+'-landing');
  const result=await p.evaluate(async()=>{const q=await PILOT,{POINTS,height}=await import('/js/habes-data.js'),at=k=>{const [x,z]=POINTS[k];return VB.P.pos.clone().set(x,height(x,z),z);};const target=at('regent');const done=()=>Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z)<3;return q.walk(()=>target,done,180);});
  p.ok(result,'walked through the real royal avenue to the Regent');await p.shot('habes-'+(touch?'touch':'desktop')+'-palace');
  if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);
  const audience=p.locator('.talk');
  await audience.getByRole('heading',{name:'Regent Mirren Ashvale',exact:true}).waitFor({timeout:5000});
  p.ok(await audience.isVisible(),'actual audience dialogue opens');
  const witness=audience.locator('.opts button').filter({has:p.getByText('Serve as an independent witness',{exact:true})});
  const next=audience.getByRole('button',{name:'Next',exact:true});
  for(let i=0;i<4&&!await witness.isVisible();i++){
    await p.waitForTimeout(220);
    if(touch)await next.tap({timeout:5000});else await next.click({timeout:5000});
  }
  await p.waitForTimeout(220);
  if(touch)await witness.tap({timeout:5000});else await witness.click({timeout:5000});
  p.ok(await p.evaluate(()=>VB.G.flags.habes?.step===1),'independent local campaign accepted');
},{w:touch?844:960,h:touch?390:540,touch,tap:touch});
