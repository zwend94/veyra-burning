// Read-only guide, actual registry parity, current save gates and disclosure.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G }=await imp('core.js');
const { CODEX }=await imp('journal.js');
const { CAPITAL_HULLS }=await imp('capital-catalog.js');
const { STARFIGHTERS }=await imp('starfighter-catalog.js');
const { TIER_GROUND,TIER_FLIGHT }=await imp('vehicle-tiers.js');
const { MODS }=await imp('fleet.js');
const { VEH }=await imp('ships.js');
const { transportEntries }=await imp('transport.js');
const { ITEMS,DEFS,TREES }=await imp('rpg.js');
const { merchants }=await imp('merchants.js');
const { BOOKS,kindOf }=await imp('saga-books.js');
const { FIELD_STUDIES }=await imp('wildlife-studies.js');
const { queryWayfarerCodex,wayfarerCodexEntry,codexEntries,codexCategories }=await imp('wayfarer-codex.js');
// Register save-facing facade catalogues only, never mount a planet scene.
for(const name of ['kharuun.js','elyndra.js','chandra.js','habes.js'])await imp(name);
const allMerchants=merchants(),skills=Object.fromEntries(Object.values(TREES).flat().map(n=>[n.id,n]));
const publicRows=[{id:'halden',zone:'city',name:'Halden Terrace',pads:[1]},{id:'glass',zone:'city',name:'Glass Market',pads:[1]},{id:'canopy',zone:'city',name:'Canopy Gardens',pads:[1]},{id:'zenith',zone:'space',name:'The Zenith Exchange',kind:'place'},{id:'private-door',zone:'city',name:'Secret entrance',kind:'place',hidden:true}];
const base={flags:{},story:0,zone:'city',level:1,owned:['kestrel'],vehicles:VEH,shipModules:MODS,items:{...DEFS,...ITEMS},merchants:allMerchants,skills,places:publicRows,discoveries:[]};
const saveBefore=JSON.stringify({flags:G.flags,journal:G.journal,story:G.story});
const contextBefore=JSON.stringify({flags:base.flags,story:base.story,owned:base.owned,discoveries:base.discoveries});
Object.freeze(base.flags);Object.freeze(base.owned);Object.freeze(base.discoveries);
const rows=codexEntries(base),ids=new Set(rows.map(r=>r.id));assert.equal(ids.size,rows.length);
const categories=new Set(codexCategories().map(c=>c.id));for(const r of rows){assert.ok(categories.has(r.category),r.id);assert.ok(['available','locked','undiscovered'].includes(r.status),r.id);assert.ok(Array.isArray(r.controls)&&Array.isArray(r.prerequisites)&&Array.isArray(r.related),r.id);assert.equal(r.description,r.summary);if(r.status!=='available')assert.equal(r.waypoint,null,r.id);}
for(const id of Object.keys(CAPITAL_HULLS))assert.ok(ids.has('capital:'+id));
for(const id of Object.keys({...TIER_GROUND,...TIER_FLIGHT,...STARFIGHTERS,...VEH}))assert.ok(ids.has('vehicle:'+id),id);
for(const id of Object.keys(MODS))assert.ok(ids.has('ship-module:'+id),id);for(const d of transportEntries())assert.ok(ids.has('transport:'+d.id),d.id);
assert.deepEqual(new Set(allMerchants.map(m=>m.world)),new Set(['veyra','kharuun','elyndra','chandra','habes']));
for(const d of allMerchants)assert.ok(ids.has('merchant:'+d.id),d.id);
for(const book of BOOKS){assert.ok(ids.has('campaign:'+book.id));for(let i=0;i<book.chapters.length;i++)assert.ok(ids.has('mission:'+kindOf(book.id,i)));}
for(const d of Object.values(FIELD_STUDIES))assert.ok(ids.has('study:'+d.zone));
for(const id of Object.keys(skills))assert.ok(ids.has('skill:'+id));
const get=(id,c=base)=>wayfarerCodexEntry(id,c),search=(query,c=base,category='all')=>queryWayfarerCodex({query,category,context:c});
assert.equal(get('guide:convergence').status,'locked');assert.equal(get('guide:convergence',{...base,story:1}).status,'available');
assert.match(get('guide:start').summary,/Liberation of Veyra is the recommended opening campaign/);
assert.match(get('guide:legacy-story').title,/Liberation of Veyra/);assert.match(get('guide:legacy-story').summary,/Broken Compass.*Tamsin.*Long Patience.*Varro.*Deke.*First Blood/);
assert.match(get('guide:legacy-story').summary,/return to its speaker and choose Review Liberation story scenes/);
assert.deepEqual(get('guide:legacy-story').waypoint,{zone:'city',id:'halden',label:'Halden Terrace'});
assert.match(get('guide:convergence',{...base,story:1}).summary,/separate later campaign.*deliberately chosen/);
assert.ok(search('Liberation of Veyra').some(r=>r.id==='guide:legacy-story'));
const {worldAccessTargets}=await imp('access.js');
for(const worldAccess of [undefined,{mode:'campaign-progression'},{mode:'developer-override',overrides:{'feature:spindle-transit':'locked'}}]){
 const c={...base,story:1,worldAccess},guide=get('guide:world-access',c);assert.equal(guide.status,'available');assert.equal(guide.waypoint,null);assert.match(guide.summary,/Open World is the default for new and existing saves.*Campaign Progression.*Developer Override/);for(const t of worldAccessTargets())assert.ok(guide.summary.includes(t.label));assert.equal(get('guide:convergence',c).status,'available');
}
for(const [worldAccess,reason] of [[undefined,/narrative setting permits/],[{mode:'campaign-progression'},/first orbital flight/],[{mode:'developer-override',overrides:{'feature:spindle-transit':'locked'}},/locked in World Access/]]){
 const guide=get('guide:zenith',{...base,worldAccess});assert.equal(guide.status,'available','public station article is not the cabin gate');
 assert.match(guide.prerequisites.join(' '),reason);
}
assert.equal(get('guide:hush').status,'locked');assert.equal(get('guide:stillblade',{...base,flags:{blade:1}}).status,'available');
assert.equal(get('guide:waterline',{...base,flags:{kharuun:{step:4}}}).status,'locked');assert.equal(get('guide:waterline',{...base,flags:{kharuun:{step:5}}}).status,'available');
assert.equal(get('guide:capital-helm').status,'locked');
const fleet={...base,flags:{orbit:1,capitalFleet:{active:'resolute',owned:{resolute:{owned:true}}}}};
assert.equal(get('guide:capital-helm',fleet).status,'available');assert.equal(get('capital:horizon',fleet).status,'available');assert.equal(get('capital:ark',fleet).status,'locked');assert.match(get('capital:ark',fleet).reason,/cruiser/);
const strategic=get('capital:sovereign-carrier',{...base,flags:{orbit:1,capitalFleet:{active:'eternity',owned:{eternity:{owned:true}}}}});assert.equal(strategic.status,'available');assert.match(strategic.summary,/Unlimited stored combat and auxiliary craft/);assert.match(strategic.summary,/active deployments are bounded/);assert.match(strategic.summary,/Board by shuttle/);assert.doesNotMatch(strategic.summary,/Infinity|\+0/);
assert.equal(get('capital-module:hangar',fleet).status,'available');assert.equal(get('vehicle:mule').status,'available');assert.equal(get('vehicle:lancet').status,'locked');assert.match(get('vehicle:mule').summary,/4 gun mount/);
assert.equal(get('guide:fund-odessa',{...base,flags:{playtestFunding:true}}).status,'locked');assert.equal(get('guide:fund-marsh',{...base,flags:{playtestMode:'fleet'}}).status,'locked');assert.equal(get('guide:fund-reset').status,'available');
assert.equal(get('lore:odessa').status,'undiscovered');assert.equal(get('lore:odessa').title,'Undiscovered person');assert.equal(get('lore:odessa').waypoint,null);assert.ok(!search('rebuilt your Kestrel').some(r=>r.id==='lore:odessa'));
const visited={...base,discoveries:['odessa','halden']};assert.equal(get('lore:odessa',visited).title,CODEX.odessa.title);assert.equal(get('lore:odessa',visited).summary,CODEX.odessa.text);assert.deepEqual(get('lore:halden',visited).waypoint,{zone:'city',id:'halden',label:'Halden Terrace'});
assert.ok(!get('place:city:private-door'));assert.equal(get('lore:halden',{...visited,places:[{id:'halden',zone:'city',name:'Halden Terrace',hidden:true}]}).waypoint,null);
assert.equal(get('lore:halden',{...visited,places:[...publicRows,{id:'halden',zone:'city',name:'Halden Terrace'}]}).waypoint,null);
CODEX['late-codex-fixture']={id:'late-codex-fixture',cat:'places',title:'A newly registered place',text:'An original journal entry.'};assert.equal(get('lore:late-codex-fixture').status,'undiscovered');assert.equal(get('lore:late-codex-fixture',{...base,discoveries:['late-codex-fixture']}).title,'A newly registered place');delete CODEX['late-codex-fixture'];
assert.equal(get('lore:fauna-saltback').status,'undiscovered');assert.equal(get('lore:fauna-saltback',{...base,discoveries:['fauna-saltback']}).title,'Saltback strider');
const undisclosed={id:'secret-shop',name:'Secret Merchant',place:'private-door',zone:'city',spec:'artifact',hidden:true,stock:[]};const hidden={...base,merchants:[undisclosed]};assert.equal(get('merchant:secret-shop',hidden).status,'undiscovered');assert.equal(search('Secret Merchant',hidden,'commerce').length,0);const discovered={...hidden,flags:{merch:{'secret-shop':{seen:1}}}};assert.equal(get('merchant:secret-shop',discovered).title,'Secret Merchant');assert.equal(get('merchant:secret-shop',discovered).waypoint,null);
const mission={...base,missionJournal:{available:[{id:'offer:sg_lanterns1',title:'Current actual offered title',giver:'odessa',giverName:'Odessa',text:'Read the offered ledger'}],active:[{id:'job:sg_lanterns1',title:'Current actual active title',text:'Actual objective',zone:'city'}],completed:[]}};
assert.equal(codexEntries(mission).filter(r=>r.id==='mission:sg_lanterns1').length,1);assert.equal(get('mission:sg_lanterns1',mission).title,'Current actual active title');assert.equal(get('mission:sg_lanterns1',mission).progress,'active');assert.notEqual(get('mission:sg_lanterns1').title,BOOKS.find(b=>b.id==='lanterns').chapters[0].title,'future chapter title remains sealed');
assert.equal(search('Captain’s chair and capital helm',fleet)[0].id,'guide:capital-helm');assert.equal(search('reset funding')[0].id,'guide:fund-reset');assert.equal(search('ten million credits')[0].id,'guide:fund-marsh');assert.ok(search('gláss márket',base,'places').length);assert.ok(search('flight').some(r=>r.id==='guide:flight'));assert.ok(search('medkit').some(r=>r.category==='commerce'||r.category==='equipment'));assert.equal(search('unmatchable-nonsense-090909').length,0);assert.equal(search('','invalid','no-such-category').length,0);assert.equal(queryWayfarerCodex({limit:5,context:base}).length,5);
const sameNames=[{id:'local-test',name:'Traveler Supplies',zone:'city',place:'halden',spec:'general',stock:[]},{id:'orbit-test',name:'Traveler Supplies',zone:'space',place:'zenith',spec:'general',stock:[]}];assert.equal(search('Traveler Supplies',{...base,merchants:sameNames},'commerce')[0].id,'merchant:local-test');assert.equal(search('Traveler Supplies',{...base,zone:'space',merchants:sameNames},'commerce')[0].id,'merchant:orbit-test');
assert.equal(JSON.stringify({flags:G.flags,journal:G.journal,story:G.story}),saveBefore);assert.equal(JSON.stringify({flags:base.flags,story:base.story,owned:base.owned,discoveries:base.discoveries}),contextBefore);
const start=performance.now();for(let i=0;i<10;i++)search(i%2?'capital':'mission');console.log('Ten native searches elapsed',Math.round(performance.now()-start),'ms (diagnostic, not a physical-device budget).');
console.log('PASS',rows.length,'unique Codex entries; actual registered catalogues, progression/discovery/merchant guards, stable mission IDs, local search ranking and unchanged save state');

// Exercise receipts are part of the existing required native Codex coverage.
await import("./tutorial-exercises.mjs");

// Read current registered targets at article creation rather than module load.
{
 const {registerPlanet,registerOrbit}=await imp('universe.js');
 const old=get('guide:world-access').summary;
 const point=(x,y,z)=>({x,y,z});
 for(const name of ['A','B']) {
  const key='codex-fixture-'+name.toLowerCase(),orbit=key+'-orbit';
  registerOrbit({zone:orbit});registerPlanet({id:key,name:'Codex fixture '+name,zone:key,orbit,center:point(0,0,0),entryRadius:100,orbitArrival:point(0,0,300),arrive(){},depart(){}});
 }
 const updated=get('guide:world-access').summary;
 assert.doesNotMatch(old,/Codex fixture/);
 for(const t of worldAccessTargets())assert.ok(updated.includes(t.label));
 assert.match(updated,/Codex fixture A orbital arrival/);assert.match(updated,/Codex fixture B orbital arrival/);
 assert.equal(JSON.stringify(base.flags), '{}');
 console.log('PASS access guidance reflects late universe registrations without changing campaign flags');
}
