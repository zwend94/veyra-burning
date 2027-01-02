// Matched physical archive entry, with staged ordinary save/arrival prerequisites.
// All navigation, search, cross-reference and waypoint operations are actual UI.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const profile=process.argv[2]||'desktop',phone=profile!=='desktop',portrait=profile==='portrait';
const init=()=>{if(!localStorage.getItem('veyra-burning-2-slot1')){
 localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
 localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'halden',lastZone:'city',ship:'kestrel',owned:['kestrel'],credits:50000,flags:{orbit:1,flown:1}}));
}};
(async()=>{
 const [b,p]=await open({w:portrait?390:phone?844:1280,h:portrait?844:phone?390:720,touch:phone,tap:phone,freePointer:true,init:[init]});
 const press=async e=>{await e.waitFor();await p.waitForTimeout(240);if(phone)await e.tap();else await e.click();};
 const archive=p.getByRole('dialog',{name:'Wayfarer’s Codex',exact:true}),search=archive.getByRole('searchbox'),nav=archive.getByRole('navigation',{name:'Table of contents'});
 const start=async()=>{assert.equal(await p.getByRole('button',{name:'Wayfarer’s Codex',exact:true}).count(),0,'title gate stays disabled');await press(p.getByRole('button',{name:'Continue',exact:true}));await p.settleScene();};
 const visit=async()=>{
   await p.evaluate(async()=>{await VB.spawnAt('halden','city');});await p.settleScene();
   await p.evaluate(async()=>{const q=VB.wayfarerLocations().find(q=>q.id==='wayfarer:city:odessa-workshop');assertTerminal(q);function assertTerminal(value){if(!value)throw Error('Missing physical workshop terminal');}const {placePlayer}=await import('/js/player.js');placePlayer(q.p.x,q.p.y,q.p.z,q.yaw+Math.PI);});
   await p.sim(.15);
   assert.equal(await p.evaluate(async()=>(await import('/js/player.js')).interaction()?.kind),'wayfarer');
   if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await archive.waitFor();await search.waitFor();await p.waitForFunction(()=>!!document.querySelector('.wayfarer article'),null,{polling:50,timeout:8000});
 };
 const snapshot=()=>p.evaluate(()=>({flags:JSON.stringify(VB.G.flags),owned:JSON.stringify(VB.G.owned),credits:VB.G.credits,story:VB.G.story,slots:Object.keys(localStorage).filter(k=>k.includes('veyra-burning-2-slot')).sort().map(k=>[k,localStorage.getItem(k)])}));
 const pref=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vb.wayfarer-navigation.v1')));
 const size=async()=>{const d=await archive.evaluate(el=>{const s=el.querySelector('.codex-sheet'),r=s.getBoundingClientRect();return {inside:r.left>=-.5&&r.top>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,overflow:s.scrollWidth>s.clientWidth+2};});assert.deepEqual(d,{inside:true,overflow:false});};
 const preview=id=>archive.locator('.codex-list [data-entry="'+id+'"]');
 const read=async id=>{await press(preview(id).locator('button.codex-title'));await archive.locator('.codex-reader [data-entry="'+id+'"]').waitFor();};
 const shot=name=>p.shot('wayfarer-hierarchy-'+profile+'-'+name);
 try{
   await start();await visit();
   if(process.env.WAYFARER_BASELINE){await shot('before');return;}
   await nav.waitFor();await size();await shot('after');
   assert.equal(await nav.locator('.topic-root').count(),9);
   assert.deepEqual(await nav.locator('.topic-root').allTextContents(),['Getting Started','Planetary Exploration','Starships and Vehicles','Fleet Command','Combat','Missions and Campaigns','Economy','Character Progression','Galactic Lore']);
   assert.ok(await archive.locator('.codex-list article').count()<=40);
   const initial=await snapshot();
   await press(nav.getByRole('button',{name:'Expand all',exact:true}));assert.equal(await nav.locator('.topic-chevron[aria-expanded=true]').count(),9);
   await press(nav.getByRole('button',{name:'Collapse all',exact:true}));assert.equal(await nav.locator('.topic-chevron[aria-expanded=true]').count(),0);
   if(!phone){const arrow=nav.getByRole('button',{name:'Expand Getting Started',exact:true});await arrow.focus();await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'Collapse Getting Started','keyboard focus survives TOC redraw');await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'Expand Getting Started');}
   await press(nav.getByRole('button',{name:'Fleet Command',exact:true}));assert.equal(await nav.locator('.topic-root[data-topic="fleet-command"]').getAttribute('aria-current'),'true');
   await press(nav.getByRole('button',{name:'Capital ship operations',exact:true}));assert.equal(await nav.locator('[data-topic="fleet-command/capital-operations"]').getAttribute('aria-current'),'true');
   await preview('guide:capital-helm').waitFor();await read('guide:capital-helm');
   const article=archive.locator('.codex-reader article');
   assert.equal(await article.getAttribute('data-status'),'locked');
   assert.match(await article.textContent(),/Prerequisites/);assert.equal(await article.getByRole('button',{name:'Set waypoint',exact:true}).count(),0);
   await shot('fleet-article');await press(archive.getByRole('button',{name:'Back',exact:true}));await preview('guide:capital-helm').waitFor();
   // Global search from Fleet finds a title/keyword/content in another chapter.
   await search.fill('Your first journey');await preview('guide:start').waitFor();await read('guide:start');assert.match(await article.textContent(),/Controls and interactions/);assert.match(await article.textContent(),/Liberation of Veyra is the recommended opening campaign/);
   await press(article.locator('[data-related="guide:legacy-story"]'));assert.equal(await article.getAttribute('data-entry'),'guide:legacy-story');assert.match(await article.textContent(),/Broken Compass.*Tamsin.*Long Patience.*Varro.*Deke.*First Blood/s);assert.equal(await article.getAttribute('data-status'),'available');assert.equal(await article.getByRole('button',{name:'Set waypoint',exact:true}).count(),1);await shot('liberation-article');
   await press(article.locator('[data-related="guide:world-access"]'));assert.equal(await article.getAttribute('data-entry'),'guide:world-access');const accessText=await article.textContent();assert.match(accessText,/Open World is the default for new and existing saves.*Spindle passenger cabin/s);const liveAccess=await p.evaluate(async()=>(await import('/js/access.js')).worldAccessTargets());for(const target of liveAccess)assert.ok(accessText.includes(target.label),target.key);assert.ok(['veyra','kharuun','elyndra','chandra','habes'].every(id=>liveAccess.some(t=>t.key==='planet:'+id)),'all five actual orbital access entries found');assert.equal(await article.getByRole('button',{name:'Set waypoint',exact:true}).count(),0);await shot('world-access-article');
   await press(archive.getByRole('button',{name:'Back',exact:true}));assert.equal(await article.getAttribute('data-entry'),'guide:legacy-story');await press(archive.getByRole('button',{name:'Back',exact:true}));assert.equal(await article.getAttribute('data-entry'),'guide:start');
   await press(article.locator('[data-related="guide:flight"]'));assert.equal(await article.getAttribute('data-entry'),'guide:flight');
   assert.match(await article.textContent(),/Small-craft flight and landing/);assert.match(await article.textContent(),/Location/);
   await size();await shot('flight-article');
   await press(archive.getByRole('button',{name:'Back',exact:true}));assert.equal(await article.getAttribute('data-entry'),'guide:start');
   await press(archive.getByRole('button',{name:'Back',exact:true}));await preview('guide:start').waitFor();
   await search.fill('unmatchable-nonsense-090909');await archive.getByText('No entries match. Try another topic or clear your search.').waitFor();assert.equal(await archive.locator('.codex-list article').count(),0);
   await search.fill('throttle');await preview('guide:flight').waitFor();await read('guide:flight');
   assert.deepEqual(await snapshot(),initial,'catalogue navigation never writes campaign or slot state');
   await press(article.getByRole('button',{name:'Set waypoint',exact:true}));await archive.waitFor({state:'hidden'});assert.ok(await p.evaluate(()=>VB.G.waypoint?.zone==='city'&&VB.G.waypoint?.label&&!VB.G.waypoint.label.includes('Wayfarer')&&!VB.G.frozen));
   await visit();
   assert.equal(await nav.locator('[data-topic="fleet-command/capital-operations"]').getAttribute('aria-current'),'true','previous scope restored');
   const practiceTab=archive.locator('header').getByRole('button',{name:/^Practice/});await press(practiceTab);
   const expected=await p.evaluate(async()=>(await import('/js/tutorial-exercises.js')).TUTORIAL_EXERCISES.length);
   assert.equal(await archive.locator('[data-exercise]').count(),expected);await press(archive.locator('header').getByRole('button',{name:'Archive',exact:true}));
   await press(archive.getByRole('button',{name:'Contents',exact:true}));assert.equal(await nav.isVisible(),false);
   const savedPref=await pref();assert.deepEqual(savedPref,{expanded:['fleet-command'],scope:'fleet-command/capital-operations',contents:false});
   await press(archive.getByRole('button',{name:'Close',exact:true}));await archive.waitFor({state:'hidden'});
   // Reload the real title and Continue; navigation preferences persist outside Format-2.
   await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
   await start();await visit();assert.deepEqual(await pref(),savedPref);assert.equal(await nav.isVisible(),false);
   await press(archive.getByRole('button',{name:'Contents',exact:true}));assert.equal(await nav.locator('[data-topic="fleet-command/capital-operations"]').getAttribute('aria-current'),'true');
   await size();await shot('restored');
   assert.equal(p.errs.length,0);console.log('PASS actual hierarchy, '+expected+' practices, scoped search, real related/back, local waypoint, restart persistence and unchanged campaign state / '+profile);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
