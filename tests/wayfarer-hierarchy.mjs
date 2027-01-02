// Existing registry is the single source of article content; this proves that
// the directory partitions it exactly once and does not unseal hidden records.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { codexEntries,queryWayfarerCodex }=await imp('wayfarer-codex.js');
const { WAYFARER_TOPICS,WAYFARER_PREF_KEY,wayfarerTopic,wayfarerInScope,wayfarerPath,wayfarerRelated,readWayfarerPreference,validWayfarerScope }=await imp('wayfarer-topics.js');
const { VEH }=await imp('ships.js'),{ TIER_GROUND,TIER_FLIGHT }=await imp('vehicle-tiers.js'),{ ITEMS,DEFS,TREES }=await imp('rpg.js'),{ merchants }=await imp('merchants.js');
for(const name of ['kharuun.js','elyndra.js','chandra.js','habes.js'])await imp(name);
const flags=Object.freeze({}), context={flags,story:0,zone:'city',owned:['kestrel'],vehicles:VEH,items:{...DEFS,...ITEMS},merchants:merchants(),skills:Object.fromEntries(Object.values(TREES).flat().map(q=>[q.id,q])),discoveries:[]};
const { BOOKS,kindOf }=await imp('saga-books.js'),{ KINDS }=await imp('convergence-state.js');
const saved=JSON.stringify(context.flags),rows=codexEntries(context),paths=new Set(WAYFARER_TOPICS.flatMap(t=>t.children.map(c=>t.id+'/'+c.id)));
assert.deepEqual(WAYFARER_TOPICS.map(t=>t.label),['Getting Started','Planetary Exploration','Starships and Vehicles','Fleet Command','Combat','Missions and Campaigns','Economy','Character Progression','Galactic Lore']);
const counted=new Set();for(const topic of WAYFARER_TOPICS){
 assert.ok(topic.children.length>=2,topic.id);
 const group=rows.filter(r=>wayfarerInScope(r,topic.id));assert.ok(group.length,topic.id);
 const sub=topic.children.flatMap(c=>rows.filter(r=>wayfarerInScope(r,topic.id+'/'+c.id)));
 assert.deepEqual(new Set(sub.map(r=>r.id)),new Set(group.map(r=>r.id)));
 assert.equal(sub.length,group.length);
 for(const r of sub){assert.ok(!counted.has(r.id),r.id);counted.add(r.id);assert.ok(paths.has(wayfarerTopic(r)),r.id);assert.equal(wayfarerPath(r).at(-1).id,wayfarerTopic(r));}
}
assert.equal(counted.size,rows.length);assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
const get=id=>rows.find(r=>r.id===id);
for(const id of Object.keys(TIER_GROUND))assert.equal(wayfarerTopic(get('vehicle:'+id)),'starships-vehicles/surface');
for(const [id,d] of Object.entries(TIER_FLIGHT))if(d.space===false)assert.equal(wayfarerTopic(get('vehicle:'+id)),'starships-vehicles/surface');
assert.equal(wayfarerTopic(get('capital-module:hangar')),'fleet-command/capital-fittings');
assert.equal(wayfarerTopic(get('guide:capital-combat')),'combat/space');
assert.equal(wayfarerTopic(get('guide:starting-credits')),'economy/funding');
assert.equal(wayfarerTopic(get('lore:odessa')),'galactic-lore/people');
assert.equal(get('lore:odessa').status,'undiscovered');assert.deepEqual(wayfarerRelated(get('lore:odessa'),rows),[]);
const related=wayfarerRelated(get('guide:start'),rows);
assert.ok(related.some(r=>r.id==='guide:legacy-story'));assert.ok(related.some(r=>r.id==='guide:world-access'));assert.equal(wayfarerTopic(get('guide:legacy-story')),'missions-campaigns/campaigns');assert.equal(wayfarerTopic(get('guide:world-access')),'getting-started/first-journey');
assert.ok(related.some(r=>r.id==='guide:flight'));assert.ok(related.some(r=>r.id==='guide:convergence'));assert.ok(related.every(r=>r.status!=='undiscovered'&&r.id!=='guide:start'));
assert.ok(wayfarerRelated(get('guide:flight'),rows).some(r=>r.id==='guide:start'));
assert.ok(queryWayfarerCodex({query:'throttle',context}).some(r=>r.id==='guide:flight'));
assert.equal(queryWayfarerCodex({query:'this-undisclosed-garbage-98123',context}).length,0);
const book=BOOKS.find(b=>b.id==='lanterns'),chapter=kindOf(book.id,0),campaign='campaign:'+book.id,opened={...context,flags:{convergence:{v:1,done:KINDS}}};
assert.equal(get(campaign).status,'locked');
assert.ok(!queryWayfarerCodex({query:book.giver,context}).some(r=>r.id===campaign),'locked giver cannot leak through search');
assert.ok(!queryWayfarerCodex({query:book.chapters[0].title,context}).some(r=>r.id==='mission:'+chapter),'sealed chapter title cannot be found');
assert.ok(queryWayfarerCodex({query:book.giver,context:opened}).some(r=>r.id===campaign&&r.status==='available'),'opened campaign retains giver search');
assert.ok(queryWayfarerCodex({query:book.chapters[0].title,context:opened}).some(r=>r.id==='mission:'+chapter&&r.status==='available'),'opened chapter title becomes findable');
assert.equal(wayfarerTopic({id:'mission:other-campaign',category:'missions',progress:'locked',tags:'independent local campaign'}),'missions-campaigns/mission-journal');
assert.equal(WAYFARER_PREF_KEY,'vb.wayfarer-navigation.v1');
assert.equal(validWayfarerScope('fleet-command/orders'),true);assert.equal(validWayfarerScope('fleet-command/secret'),false);
assert.deepEqual(readWayfarerPreference(null),{expanded:['getting-started'],scope:'all',contents:true});
assert.deepEqual(readWayfarerPreference('malformed'),readWayfarerPreference(null));
const stored=readWayfarerPreference(JSON.stringify({expanded:['fleet-command','unknown','fleet-command'],scope:'fleet-command/orders',contents:false,article:'spoiler',flags:{orbit:true}}));
assert.deepEqual(stored,{expanded:['fleet-command'],scope:'fleet-command/orders',contents:false});
assert.deepEqual(readWayfarerPreference(JSON.stringify(stored)),stored);
assert.deepEqual(readWayfarerPreference({expanded:[],scope:'../invalid',contents:true}),{expanded:[],scope:'all',contents:true});
assert.equal(JSON.stringify(context.flags),saved);
console.log('PASS hierarchy: '+rows.length+' unique current registry rows; nine top categories, disjoint subtopics, disclosure-safe cross references, search and isolated navigation preference');
