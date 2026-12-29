// Actual shop/garage controls and representative movement against the new tier
// catalogue. Fixture arrival/credits only; preserve separate natural travel QA.
const touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const press=async s=>{await (touch?p.tap(s):p.click(s));await p.waitForTimeout(220);};
 const reveal=async target=>{const next=p.locator('.talk button.next');for(let i=0;i<12&&!await target.isVisible();i++){if(await next.isVisible())await press('.talk button.next');else await p.waitForTimeout(100);}if(!await target.isVisible())throw Error('Expected dialogue choice was not shown through ordinary controls');};
 const key=k=>press('[data-k="'+k+'"]'),open=async tab=>{await p.evaluate(tab=>VB.G.api.hangar(tab),tab);await p.waitForSelector('.sheeted');await p.waitForTimeout(260);};
 const ids=['vanguard','atlas','phantom','sovereign','leviathan','spectre'];
 // Fixture arrival only; ordinary visible choices use the real NPC service.
 await p.evaluate(()=>{const {G}=VB;G.story=99;G.credits=1000000;VB.spawnAt('glass','city');VB.missions.start();VB.missions.talkTo('cassius');});
 await p.waitForSelector('.talk');await p.waitForTimeout(260);const see=p.getByRole('button',{name:/See vehicles/});await reveal(see);await press('button:has-text("See vehicles")');await reveal(p.getByRole('button',{name:/Mule \(/}));
 p.ok(await p.getByRole('button',{name:/Meridian \(city garage\)/}).isDisabled(),'actual Cassius menu cannot sell an atmospheric garage craft as a ship');
 p.ok(await p.getByRole('button',{name:/Sovereign/}).isDisabled(),'restricted orbital hull cannot be bought at the Glass counter');
 p.ok(await p.getByRole('button',{name:/Mule \(/}).isEnabled(),'original public Mule remains available');
 await p.shot('tier-'+tag+'-cassius-policy');await press('button:has-text("Leave")');
 await p.evaluate(()=>{const {G}=VB;G.story=99;G.flags.flown=1;G.credits=1000000;VB.spawnAt('zenith','space');VB.missions.start();});await p.sim(.5);
 await open('yard');
 for(const id of ids){
   const old=await p.evaluate(()=>VB.G.credits);await key('buy-'+id);
   p.ok(await p.evaluate(([id,old])=>VB.G.owned.includes(id)&&VB.G.credits<old,[id,old]),id+' purchased through actual orbital shipyard');
 }
 await key('tab-fleet');
 for(const id of ids){await key('fly-'+id);const d=await p.evaluate(()=>({ship:VB.G.ship,owned:VB.G.vehicles.filter(v=>v.owned).map(v=>v.type)}));p.ok(d.ship===id&&d.owned.length===1&&d.owned[0]===id,id+' active hull, no duplicate vehicle');}
 await p.shot('tier-'+tag+'-fleet');await key('close');
 await open('garage');
 for(let model=5;model<=8;model++){const full=await p.evaluate(async()=>{const C=await import('/js/garage.js');return C.full();});if(full)await key('bay');
   const old=await p.evaluate(()=>VB.G.credits);await key('buy-car-'+model);p.ok(await p.evaluate(async([m,old])=>{const C=await import('/js/garage.js');return C.garage().cars.some(c=>c.m===m)&&VB.G.credits<old;},[model,old]),'real purchase car '+model);}
 await p.shot('tier-'+tag+'-gallery');await key('close');await p.evaluate(()=>VB.G.api.save());
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await press('button:has-text("Continue")');await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:30000});
 p.ok(await p.evaluate(async ids=>{const C=await import('/js/garage.js');return ids.every(id=>VB.G.owned.includes(id))&&VB.G.ship==='spectre'&&[5,6,7,8].every(i=>C.garage().cars.some(c=>c.m===i));},ids),'Continue preserves all ten purchases and active hull');
 // Existing city and ground arrival fixtures; actual choice and car recall,
 // representative rendered travel model checks. No claim of full natural route.
 await p.evaluate(()=>VB.spawnAt('halden','city'));await p.sim(.3);await open('garage');await key('car-0');await p.waitForTimeout(300);await p.sim(8);
 const car=await p.evaluate(async()=>{const C=await import('/js/garage.js'),v=C.outside(C.garage().cars[0]);return v&&{model:v.car.model,parked:v.parked,near:v.pos.distanceTo(VB.P.pos)};});
 p.ok(car?.model===5&&car.parked&&car.near<45,'Meridian recalled and parked normally '+JSON.stringify(car));await p.shot('tier-'+tag+'-city-recall');
 await p.evaluate(()=>VB.spawnAt('ashwater','kharuun'));await p.sim(.4);await p.addScriptTag({path:require('path').join(__dirname,'bot.js')});await p.addScriptTag({path:require('path').join(__dirname,'pilot.js')});
 const reached=await p.evaluate(async()=>{const {TIER_YARD}=await import('/js/vehicle-tier-ground.js'),q=await PILOT;return q.walk(()=>({x:TIER_YARD[0],y:TIER_YARD[1],z:TIER_YARD[2]}),()=>/Browse Ashwater survey vehicles/.test(B.prompt()),100);});
 p.ok(!!reached,'walk to Ashwater actual survey vehicle yard');if(!reached)throw Error('Cannot reach tier ground yard');
 const action=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await p.waitForTimeout(260);};
 for(const id of ['Nomad','Titan']){
   await action();const dialog=p.getByRole('dialog',{name:'Ashwater Survey Vehicles'});await dialog.waitFor({timeout:12000});if(await dialog.getByRole('button',{name:'Next',exact:true}).isVisible())await press('.talk button.next');await press('button:has-text("Buy '+id+'")');await p.sim(.4);const own=await p.evaluate(async id=>{const V=await import('/js/vehicle-state.js');return !!V.groundRecord(VB.G.flags,'kharuun','tier-'+id.toLowerCase());},id);
   p.ok(own,id+' purchased through native ground yard');
   if(await p.evaluate(()=>VB.ui.isOpen()))await p.keyboard.press('Escape');await p.sim(.3);
 }
 await p.shot('tier-'+tag+'-ground-yard');await p.evaluate(()=>VB.G.api.save());await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await press('button:has-text("Continue")');await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:30000});p.ok(await p.evaluate(async()=>{const V=await import('/js/vehicle-state.js');return ['nomad','titan'].every(id=>!!V.groundRecord(VB.G.flags,'kharuun','tier-'+id));}),'Continue preserves both native frontier rover records');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1);});
