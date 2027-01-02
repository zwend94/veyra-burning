// Local software-WebGL scene test of the owned transient station lease.
// Test-local save/position recovery only; no production placement or writes.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const path=require('node:path');
const phone=process.argv[2]==='phone';
(async()=>{
 const {Client}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js');
 const {StdioClientTransport}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js');
 const client=new Client({name:'game-test',version:'1'});await client.connect(new StdioClientTransport({command:process.execPath,args:[path.resolve('tools/development-mcp/dist/index.js')]}));
 const init=()=>{localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'halden',lastZone:'city',ship:'kestrel',owned:['kestrel'],credits:1000,flags:{orbit:1}}));};
 const [browser,page]=await open({w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone,freePointer:true,init:[init]});
 const shot=label=>page.shot('development-mcp-game-'+(phone?'phone':'desktop')+'-'+label);
 const findPosition=()=>page.evaluate(async()=>{
  const c=await import('/js/crowd.js'),w=await import('/js/world.js'),{G,P}=VB,pl=c.active,me=P.pos;
  if(!pl)throw Error('No active crowd');
  const near=(a,x,y,z)=>Math.abs((a.y??a.pos?.y)-y)<2.1&&Math.hypot((a.x??a.pos?.x)-x,(a.z??a.pos?.z)-z)<1.15;
  for(let r=2;r<12;r+=.8)for(let k=0;k<12;k++){
   const x=me.x+r*Math.sin(k*Math.PI/6),z=me.z+r*Math.cos(k*Math.PI/6),y=w.groundAt(x,me.y,z,.05);
   if(!Number.isFinite(y)||Math.abs(y-(me.y-1.1))>2||G.api.placeAt(new P.pos.constructor(x,y+1,z))!==pl||w.solid(x,y+1,z,.36,.95).length)continue;
   if([[-.36,-.36],[-.36,.36],[.36,-.36],[.36,.36]].some(([dx,dz])=>Math.abs(w.groundAt(x+dx,y,z+dz,.05)-y)>.16))continue;
   if(pl.people.some(a=>near(a,x,y,z))||Object.values(G.npcs).some(a=>a.zone===G.zone&&near(a,x,y,z)))continue;
   return {place:pl.id,x,y,z,yaw:0};
  }
  throw Error('No clear local station footprint');
 });
 try{
  const cont=page.getByRole('button',{name:'Continue',exact:true});await cont.waitFor();if(phone)await cont.tap();else await cont.click();await page.settleScene();await page.sim(.5);
  const {place,...placement}=await findPosition();
  const result=await client.callTool({name:'generate_npc',arguments:{id:'test-guard',name:'Nera',kind:'military',occupation:'guard',location:place,seed:42,placement}});
  assert.equal(result.structuredContent.ok,true);const definition=result.structuredContent.data.definition;
  const state=await page.evaluate(async definition=>{
   const assert=(v,msg)=>{if(!v)throw Error(msg);};
   const crowd=await import('/js/crowd.js'),adapter=await import('/js/development-npc.js'),p=crowd.active,{G,P}=VB;
   const count=()=>Object.values(crowd.crowdFigures().levels).reduce((n,l)=>n+(l.m.visible?l.m.count:0),0);
   const save=()=>JSON.stringify({flags:G.flags,story:G.story,credits:G.credits,owned:G.owned});
   const render=()=>{crowd.updateCrowd(P.pos,0);VB.draw();return count();};
   const deny=(f,re)=>{let e;try{f()}catch(x){e=x}assert(e&&re.test(String(e)),String(e)+' expected '+re);};
   const alter=(f)=>{const d=structuredClone(definition);f(d);return d;};
   const before=p.people.length,startState=save(),baseCount=render();
   for(const key of ['prologueActive','frozen']){const old=G[key];G[key]=true;deny(()=>adapter.placeDevelopmentNpc(p,definition),/current safe local ground scene/);G[key]=old;}
   deny(()=>adapter.placeDevelopmentNpc({...p},definition),/current safe local ground scene/);
   deny(()=>adapter.placeDevelopmentNpc(p,alter(d=>{d.request.id='odessa'})),/id conflicts/);
   deny(()=>adapter.placeDevelopmentNpc(p,alter(d=>{d.request.placement.y+=1;d.integration.station.y+=1})),/floor/);
   deny(()=>adapter.placeDevelopmentNpc(p,alter(d=>{d.integration.target='../../bad'})),/Invalid/);
   const preview=adapter.previewDevelopmentNpc(definition);assert(p.people.length===before,'preview never touches live people');
   const a=adapter.placeDevelopmentNpc(p,definition),afterCount=render();
   assert(a.id==='dev-npc:test-guard'&&a.active&&a.person.name==='Nera'&&a.person.job==='guard','stable local station handle');
   assert(p.people.length===before+1&&p.people.includes(a.person)&&a.person.kit,'actual crowd kit');
   assert(afterCount===baseCount+1,'exactly one visible instance added');
   assert(a.person.stationary.every((v,i)=>v===Object.values(definition.request.placement)[i]),'stationary authored coordinates');
   let interacts=false;crowd.eachPerson(q=>{if(q===a.person)interacts=true;});assert(!interacts,'not a campaign/combat interaction');
   const health=a.person.hp;a.person.hit(999,G.player);assert(a.person.hp===health&&save()===startState,'transient cannot change health/credits/flags');
   deny(()=>adapter.placeDevelopmentNpc(p,definition),/id conflicts/);
   deny(()=>adapter.placeDevelopmentNpc(p,alter(d=>{d.request.id='overlap-guard'})),/footprint is occupied/);
   assert(a.remove()===true&&a.remove()===false&&!a.active,'owned idempotent removal');
   const removedCount=render();assert(removedCount===baseCount&&p.people.length===before&&!p.people.includes(a.person),'post-remove render clears one');
   const again=adapter.placeDevelopmentNpc(p,definition);assert(again.active&&render()===baseCount+1,'same id reusable only after removal');
   G.api.save();assert(!Object.keys(localStorage).filter(k=>k.includes('veyra-burning-2-slot')).some(k=>localStorage.getItem(k).includes('dev-npc:test-guard')),'station not persisted');
   window.devTest={place:p,handle:again,before,definition};
   return {before,baseCount,afterCount,removedCount,id:a.id,stationary:a.person.stationary,preview:preview.name};
  },definition);
  console.log(JSON.stringify(state));await shot('added');
  const near=await page.evaluate(async()=>{
   const {G,P}=VB,person=window.devTest.handle.person,pl=window.devTest.place;
   const player=await import('/js/player.js'),world=await import('/js/world.js');
   // Move the test-local body to an ordinary interaction radius, without
   // executing the station handler or modifying its identity/flags.
   let spot=false;
   for(let k=0;k<12;k++){const x=person.x+Math.sin(k*Math.PI/6)*1.55,z=person.z+Math.cos(k*Math.PI/6)*1.55,y=world.groundAt(x,person.y,z,.05);
    if(!Number.isFinite(y)||Math.abs(y-person.y)>.16||world.solid(x,y+1,z,.34,.9).length||G.api.placeAt(new P.pos.constructor(x,y+1,z))!==pl)continue;
    player.placePlayer(x,y,z,k*Math.PI/6);if(!player.interaction()){spot=true;break;}
   }
   if(!spot)throw Error('No unobstructed ordinary approach without unrelated prompt');
   const ordinary=player.interaction(),stale=player.displayedInteraction({crowdRecipient:person,crowdPlace:pl,crowdName:person.name,crowdWitness:false,t:'Talk to '+person.name,f:()=>{throw Error('stale dev callback executed')}},ordinary);
   const before=JSON.stringify({flags:G.flags,credits:G.credits,story:G.story,open:VB.ui.isOpen()});G.api.talkCrowd(person);const after=JSON.stringify({flags:G.flags,credits:G.credits,story:G.story,open:VB.ui.isOpen()});if(before!==after)throw Error('direct dev recipient mutated game state');
   return {distance:Math.hypot(P.pos.x-person.x,P.pos.z-person.z),ordinary:ordinary?.t??null,stale:stale??null,flags:JSON.stringify(G.flags),credits:G.credits,story:G.story};
  });
  assert.ok(near.distance<2.1);assert.equal(near.ordinary,null);assert.equal(near.stale,null);
  await page.sim(.15);assert.doesNotMatch(await page.locator('.prompt').innerText(),/Talk to Nera/);
  if(phone){const use=page.locator('#touch [data-act="act"]');if(await use.isVisible())await use.tap();}else await page.keyboard.press('KeyE');
  await page.sim(.2);const ordinaryAfter=await page.evaluate(()=>({flags:JSON.stringify(VB.G.flags),credits:VB.G.credits,story:VB.G.story,open:VB.ui.isOpen()}));
  // The engine advances its ordinary economy timer on every simulation step.
  // Prove exactly the expected 0.35s elapsed (not a dev interaction) and retain
  // the strict equality of all other campaign/economy data.
  const expectedFlags=JSON.parse(near.flags),actualFlags=JSON.parse(ordinaryAfter.flags);
  assert.ok(Math.abs(actualFlags.econ.clock-expectedFlags.econ.clock-.35)<1e-8,'ordinary economy clock advances only elapsed simulation');
  assert.ok(Math.abs(actualFlags.econ.next-expectedFlags.econ.next+.35)<1e-8,'ordinary economy countdown advances only elapsed simulation');
  expectedFlags.econ.clock=actualFlags.econ.clock;expectedFlags.econ.next=actualFlags.econ.next;
  assert.deepEqual(actualFlags,expectedFlags,'no other campaign/economy flags changed');
  assert.deepEqual({credits:ordinaryAfter.credits,story:ordinaryAfter.story,open:ordinaryAfter.open},{credits:near.credits,story:near.story,open:false},'ordinary action cannot touch visual-only station or create campaign state');
  await page.evaluate(async()=>{await VB.spawnAt('glass','city');});await page.settleScene();
  const stale=await page.evaluate(async()=>{const c=await import('/js/crowd.js'),a=await import('/js/development-npc.js'),t=window.devTest;c.updateCrowd(VB.P.pos,0);VB.draw();let rejected=false;try{a.placeDevelopmentNpc(t.place,t.definition)}catch{rejected=true}return {active:t.handle.active,removed:!t.place.people.includes(t.handle.person),current:c.active?.id,own:t.place.id,rejected};});
  assert.equal(stale.active,false);assert.equal(stale.removed,true);assert.notEqual(stale.current,stale.own);assert.equal(stale.rejected,true);
  await page.evaluate(async()=>{await VB.spawnAt('halden','city');});await page.settleScene();
  const next=await findPosition();
  const reentry=await page.evaluate(async next=>{const a=await import('/js/development-npc.js'),c=await import('/js/crowd.js'),t=window.devTest,d=structuredClone(t.definition),{place,...coords}=next;d.request.location=place;d.request.placement=coords;Object.assign(d.integration.station,coords);const previous=t.place.people.includes(t.handle.person),fresh=a.placeDevelopmentNpc(c.active,d);c.updateCrowd(VB.P.pos,0);VB.draw();const id=fresh.id,removed=fresh.remove();c.updateCrowd(VB.P.pos,0);VB.draw();return {previous,id,removed,active:fresh.active};},next);
  assert.deepEqual(reentry,{previous:false,id:'dev-npc:test-guard',removed:true,active:false});await shot('removed');
  const normal=await page.evaluate(async()=>{const c=await import('/js/crowd.js'),player=await import('/js/player.js'),world=await import('/js/world.js'),{G,P}=VB,pl=c.active;
   for(const person of pl.people.filter(a=>!a.down&&!a.in&&!a.developmentStation))for(let k=0;k<8;k++){const yaw=k*Math.PI/4,x=person.x+Math.sin(yaw)*1.55,z=person.z+Math.cos(yaw)*1.55,y=world.groundAt(x,person.y,z,.05);if(!Number.isFinite(y)||Math.abs(y-person.y)>.25||world.solid(x,y+1,z,.34,.9).length||G.api.placeAt(new P.pos.constructor(x,y+1,z))!==pl)continue;player.placePlayer(x,y,z,yaw);const selected=player.interaction();if(selected?.crowdRecipient===person&&player.displayedInteraction(selected,null)===selected)return {name:person.name,prompt:selected.t};}throw Error('No reachable ordinary crowd recipient');});
  assert.match(normal.prompt,/Talk to/);await page.sim(.04);if(phone)await page.tap('#touch [data-act="act"]');else await page.keyboard.press('KeyE');await page.sim(.2);await page.locator('.talk').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>VB.ui.isOpen()),true,'normal ordinary crowd dialogue still opens');
  assert.deepEqual(page.errs,[]);
  console.log('PASS local station stable id, floor/collision guards, preview isolation, visible count removal, ordinary/stale/direct interaction denied, normal dialogue preserved, no save mutation, scene departure and reentry / '+(phone?'phone':'desktop'));
 }finally{await browser.close();await client.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
