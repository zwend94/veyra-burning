// Real game mount, exact native terminal handles and actual UI inputs. Recovery
// fixture selects each established public hangar; no campaign progression claim.
const {run}=require('./lib.cjs');
const phone=process.argv[2]==='phone';
const worldSites=[
 ['halden','city','odessa-workshop'],['halden','city','halden'],['anchorage','city','anchorage'],
 ['ashwater','kharuun','ashwater'],['crownwater','elyndra','crownwater'],
 ['chandra-votive','chandra','chandra-votive'],['glassmere','habes','glassmere'],
 ['zenith','space','zenith'],['cinder','space','cinder'],['crown-ledger','space','crown-ledger'],
 ['dry-measure','kharuun-orbit','dry-measure'],['copper-ledger','kharuun-orbit','copper-ledger'],['sundial-works','kharuun-orbit','sundial-works'],
 ['open-water-station','elyndra-orbit','open-water-station'],['chart-assembly','elyndra-orbit','chart-assembly'],
 ['chandra-parallax','chandra-orbit','chandra-parallax'],['chandra-commonwater-observatory','chandra-orbit','chandra-commonwater-observatory'],['chandra-kite-harbour','chandra-orbit','chandra-kite-harbour'],
 ['tallow-transfer','space','tallow-transfer'],['saltwright-mooring','kharuun-orbit','saltwright-mooring'],['tidegauge-watch','elyndra-orbit','tidegauge-watch'],['almonry-court','chandra-orbit','almonry-court'],['orchard-moorings','habes-orbit','orchard-moorings'],
 ['marrowlight-exchange','habes-orbit','marrowlight-exchange'],['habes-ceremonial-yacht','habes-orbit','habes-ceremonial-yacht'],['threadneedle-light','habes-orbit','threadneedle-light'],
];
const selected=process.env.HELM_SITES?worldSites.filter(q=>process.env.HELM_SITES.split(',').includes(q[2])):phone?worldSites.filter(q=>['odessa-workshop','ashwater','crownwater','chandra-votive','glassmere','zenith'].includes(q[2])):worldSites;
run(async p=>{
 let practiceSite;
 for(const [place,zone,id] of selected){
   await p.evaluate(async([place,zone])=>{VB.G.quality=0;await VB.spawnAt(place,zone);},[place,zone]);await p.settleScene();
   const site=await p.evaluate(async([place,zone,id])=>{
     const q=VB.wayfarerLocations().find(q=>q.id==='wayfarer:'+zone+':'+id);
     if(!q)return null;
     const {lineClear}=await import('/js/world.js'),s=VB.G.places.find(x=>x.id===place)?.spots.spawn;
     const {V3}=await import('/js/core.js');const start=V3(s.x,s.y+1,s.z);const end=q.p.clone();end.y+=1;
     return {id:q.id,at:q.terminal.toArray(),approach:q.p.toArray(),yaw:q.yaw,dist:start.distanceTo(end),direct:lineClear(start,end)};
   },[place,zone,id]);
   p.ok(site,place+' has a clear physical terminal placement');if(!site)continue;
   console.log(JSON.stringify({place,site}));
   // All authored public stations in a mounted zone must expose a native row.
   const coverage=await p.evaluate(()=>VB.wayfarerLocations().map(q=>q.id));
   const expected=[...new Set(worldSites.filter(x=>x[1]===zone).map(x=>'wayfarer:'+zone+':'+x[2]))];
   p.ok(expected.every(id=>coverage.includes(id)),zone+' coverage: '+coverage.join(', '));
   // Enter from a clear metre behind its interaction approach, using native
   // recovery fixture (not a synthetic Codex open), then ordinary key/touch.
   await p.evaluate(async(q)=>{const {placePlayer}=await import('/js/player.js');placePlayer(q.approach[0],q.approach[1],q.approach[2],q.yaw+Math.PI);},site);
   await p.sim(.12);if(!process.env.NO_SHOTS){
     const n='wayfarer-'+id+'-'+(phone?'phone':'desktop');await p.shot(n+'-terminal');
     // Matched one-asset control: same native camera and scene, only the
     // original terminal mesh hidden. Diagnostic, not a historical tree.
     if(process.env.MATCHED){await p.evaluate(async()=>{const {zoneRoot}=await import('/js/world.js');zoneRoot(VB.G.zone).getObjectByName('wayfarer-terminal').visible=false;});await p.shot(n+'-control');await p.evaluate(async()=>{const {zoneRoot}=await import('/js/world.js');zoneRoot(VB.G.zone).getObjectByName('wayfarer-terminal').visible=true;});}
   }
   const h=await p.evaluate(async()=>{const {interaction}=await import('/js/player.js');return {kind:interaction()?.kind,handles:VB.G.handles.filter(h=>h.kind==='wayfarer').length};});
   p.ok(h.kind==='wayfarer'&&h.handles===1,place+' has one reachable native prompt');
   if(process.env.PLACEMENT_ONLY)continue;
   if(id==='odessa-workshop')practiceSite=site;
   // Search/select the actual chart item and set the precise physical waypoint.
   if(phone)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await p.sim(.12);
   const map=p.getByRole('dialog',{name:'Map',exact:true});
   await map.waitFor();await map.locator('.destination-search').fill('Wayfarer');
   const row=map.locator('.places li[data-kind="wayfarer"]').filter({hasText:id==='odessa-workshop'?'Odessa':place==='halden'?'Halden':await p.evaluate(id=>VB.wayfarerLocations().find(q=>q.id.endsWith(':'+id)).name,id)}).first();
   await row.waitFor();p.ok(!(await row.getByRole('button',{name:/taxi|skip drive/i}).count()),'terminal does not teleport');
   await p.waitForTimeout(220);
   const set=row.getByRole('button',{name:'Set waypoint',exact:true});if(phone)await set.tap();else await set.click();
   await map.waitFor({state:'hidden'});p.ok(await p.evaluate(()=>VB.G.waypoint?.precision===3),'terminal waypoint has 3m precision');
   await p.sim(.12);
   if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');
   await p.sim(.2);const dialog=p.getByRole('dialog',{name:"Wayfarer’s Codex",exact:true});
   await dialog.waitFor({timeout:5000});
   await dialog.getByRole('searchbox').waitFor();
   await p.waitForFunction(()=>document.querySelector('.wayfarer article'),null,{timeout:8000});
   p.ok((await dialog.locator('article').count())<=40,'Codex initial DOM is bounded');
   await dialog.getByRole('searchbox').fill('flight');await p.waitForTimeout(150);
   p.ok((await dialog.locator('article').count())>0,place+' indexed search works');
   await p.shot('wayfarer-'+id+'-'+(phone?'phone':'desktop')+'-ui');
   if(!phone&&id==='odessa-workshop'){
     const locate=dialog.getByRole('button',{name:'Set waypoint',exact:true}).first();await locate.waitFor();await locate.click();
     await dialog.waitFor({state:'hidden'});
     p.ok(await p.evaluate(()=>VB.G.waypoint?.zone==='city'&&VB.G.waypoint?.label&&!VB.G.waypoint.label.includes('Wayfarer')),'entry waypoint uses the native public destination');
     p.ok(await p.evaluate(()=>!VB.G.frozen),'entry waypoint closes archive and resumes ordinary play');continue;
   }
   const close=dialog.getByRole('button',{name:'Close',exact:true});if(phone)await close.tap();else await close.click();await dialog.waitFor({state:'hidden'});
   p.ok(await p.evaluate(()=>!VB.G.frozen),place+' closes and returns control');
 }
 if(practiceSite){
   await p.evaluate(async()=>{VB.G.quality=0;await VB.spawnAt('halden','city');});await p.settleScene();
   await require('./tutorial-exercise-route.cjs')(p,phone,practiceSite);
 }
},phone?{w:760,h:420,tap:true,touch:true}:{w:1280,h:720,freePointer:true});
