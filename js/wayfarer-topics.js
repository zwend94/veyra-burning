// Navigation metadata over the existing Wayfarer registry. No article content,
// unlocked state, destinations, or campaign data are copied into this index.
import { TIER_GROUND, TIER_FLIGHT } from './vehicle-tiers.js';
const topic=(id,label,children)=>Object.freeze({id,label,children:Object.freeze(children.map(([id,label])=>Object.freeze({id,label})))});
export const WAYFARER_TOPICS=Object.freeze([
 topic('getting-started','Getting Started',[['first-journey','First journey and help'],['controls','Controls and accessibility'],['saving','Save and recovery']]),
 topic('planetary-exploration','Planetary Exploration',[['world-travel','Travel and public routes'],['places','Destinations and landmarks'],['wildlife','Wildlife and surveys'],['activities','Local activities and leisure']]),
 topic('starships-vehicles','Starships and Vehicles',[['flight','Piloting and docking'],['spacecraft','Spacecraft catalogue'],['surface','Ground vehicles and transport'],['fittings','Ship fittings and customization']]),
 topic('fleet-command','Fleet Command',[['capital-operations','Capital ship operations'],['capital-hulls','Capital ship catalogue'],['capital-fittings','Fittings and services'],['crew','Crew and recruitment'],['orders','Wings, formations and orders']]),
 topic('combat','Combat',[['foot','On-foot combat'],['space','Space and fleet combat'],['hush','The Hush'],['blade','Stillblade']]),
 topic('missions-campaigns','Missions and Campaigns',[['campaigns','Campaign guides'],['mission-journal','Active and available missions'],['long-lane','Long Lane chapters'],['contracts','Repeatable contracts']]),
 topic('economy','Economy',[['funding','Credits and funding'],['trade','Buying, selling and repairing'],['merchants','Merchant directory'],['crafting','Crafting and services']]),
 topic('character-progression','Character Progression',[['rpg','XP and skill trees'],['equipment','Gear and loadouts'],['relationships','Relationships and companions'],['homes','Residences and storage']]),
 topic('galactic-lore','Galactic Lore',[['people','People'],['factions','Factions'],['records','Discovered places and records'],['vessels','Vessel records'],['hush-records','Hush records'],['creatures','Creature records']]),
]);
const guideMap=Object.freeze({
 start:'getting-started/first-journey',codex:'getting-started/first-journey','world-access':'getting-started/first-journey',save:'getting-started/saving',movement:'getting-started/controls','inventory-controls':'character-progression/equipment',
 flight:'starships-vehicles/flight',orbit:'planetary-exploration/world-travel','orbit-docking':'starships-vehicles/flight',zenith:'planetary-exploration/world-travel','city-rides':'planetary-exploration/world-travel',
 'surface-vehicles':'starships-vehicles/surface','ship-purchase':'starships-vehicles/spacecraft','ship-fitting':'starships-vehicles/fittings',
 'small-combat':'combat/space','foot-combat':'combat/foot',wanted:'combat/foot',
 progression:'character-progression/rpg',gear:'character-progression/equipment',craft:'economy/crafting',standing:'character-progression/relationships',companions:'character-progression/relationships','owned-homes':'character-progression/homes',
 hush:'combat/hush',stillblade:'combat/blade','capital-buy':'fleet-command/capital-operations','capital-helm':'fleet-command/capital-operations','capital-combat':'combat/space','capital-wings':'fleet-command/orders','capital-escorts':'fleet-command/orders','capital-service':'fleet-command/capital-fittings',
 'quest-journal':'missions-campaigns/mission-journal',convergence:'missions-campaigns/campaigns','legacy-story':'missions-campaigns/campaigns','dry-line':'missions-campaigns/campaigns',waterline:'missions-campaigns/campaigns','elyndra-story':'missions-campaigns/campaigns','chandra-story':'missions-campaigns/campaigns','habes-story':'missions-campaigns/campaigns',
 jobs:'missions-campaigns/contracts',wildlife:'planetary-exploration/wildlife',
 trade:'economy/trade',repair:'economy/trade','starting-credits':'economy/funding','fund-odessa':'economy/funding','fund-marsh':'economy/funding','fund-reset':'economy/funding',
});
const categoryMap=Object.freeze({'getting-started':'getting-started/first-journey',controls:'getting-started/controls',travel:'planetary-exploration/world-travel',combat:'combat/foot',progression:'character-progression/rpg',missions:'missions-campaigns/mission-journal',activities:'planetary-exploration/activities',commerce:'economy/trade',vehicles:'starships-vehicles/spacecraft',fleet:'fleet-command/capital-operations',equipment:'character-progression/equipment',hush:'combat/hush',places:'planetary-exploration/places',people:'galactic-lore/people',factions:'galactic-lore/factions',creatures:'galactic-lore/creatures'});
const loreMap=Object.freeze({people:'people',factions:'factions',vehicles:'vessels',hush:'hush-records',creatures:'creatures'});
const prefixMap=Object.freeze({place:'planetary-exploration/places',study:'planetary-exploration/wildlife',transport:'starships-vehicles/surface',capital:'fleet-command/capital-hulls','capital-module':'fleet-command/capital-fittings','capital-crew':'fleet-command/crew','fleet-order':'fleet-command/orders','ship-module':'starships-vehicles/fittings',item:'character-progression/equipment',discipline:'combat/hush','blade-form':'combat/blade','blade-color':'combat/blade',skill:'character-progression/rpg',merchant:'economy/merchants',campaign:'missions-campaigns/campaigns'});
export function wayfarerTopic(row){
 const [kind,...tail]=String(row?.id||'').split(':'),id=tail.join(':');
 if(kind==='guide'&&Object.hasOwn(guideMap,id))return guideMap[id];
 if(kind==='lore')return 'galactic-lore/'+(loreMap[row.category]||'records');
 if(kind==='mission')return String(row.tags||'').includes('Long Lane campaign')?'missions-campaigns/long-lane':'missions-campaigns/mission-journal';
 if(kind==='vehicle'&&(Object.hasOwn(TIER_GROUND,id)||TIER_FLIGHT[id]?.space===false||String(row.tags||'').match(/\b(?:ground|rover|speeder|skycar|hoverbike)\b/i)))return 'starships-vehicles/surface';
 return prefixMap[kind]||categoryMap[row?.category]||'galactic-lore/records';
}
const ids=new Set(WAYFARER_TOPICS.flatMap(t=>[t.id,...t.children.map(c=>t.id+'/'+c.id)]));
export const validWayfarerScope=scope=>scope==='all'||ids.has(scope);
export function wayfarerInScope(row,scope){
 if(scope==='all')return true;const path=wayfarerTopic(row);
 return path===scope||path.startsWith(scope+'/');
}
export function wayfarerPath(row){
 const [root,child]=wayfarerTopic(row).split('/'),topic=WAYFARER_TOPICS.find(t=>t.id===root),sub=topic?.children.find(c=>c.id===child);
 return [{id:topic.id,label:topic.label},{id:topic.id+'/'+sub.id,label:sub.label}];
}
export const WAYFARER_PREF_KEY='vb.wayfarer-navigation.v1';
export function readWayfarerPreference(source){
 const defaults={expanded:['getting-started'],scope:'all',contents:true};
 try{
   const p=typeof source==='string'?JSON.parse(source):source;
   if(!p||typeof p!=='object'||Array.isArray(p))return defaults;
   return {expanded:Array.isArray(p.expanded)?WAYFARER_TOPICS.filter(t=>p.expanded.includes(t.id)).map(t=>t.id):defaults.expanded,scope:validWayfarerScope(p.scope)?p.scope:defaults.scope,contents:typeof p.contents==='boolean'?p.contents:defaults.contents};
 }catch{return defaults;}
}
// Navigation targets are stable registry IDs. Never expose an undiscovered
// article's name/content or follow an ID that is absent from the live catalogue.
const pointers=Object.freeze({
 'getting-started':['guide:start','guide:world-access','guide:codex','guide:movement','guide:save'],
 'planetary-exploration':['guide:orbit','guide:city-rides','guide:wildlife','guide:zenith'],
 'starships-vehicles':['guide:flight','guide:orbit-docking','guide:ship-purchase','guide:surface-vehicles','guide:ship-fitting'],
 'fleet-command':['guide:capital-buy','guide:capital-helm','guide:capital-wings','guide:capital-escorts','guide:capital-service','guide:capital-combat'],
 combat:['guide:foot-combat','guide:small-combat','guide:capital-combat','guide:hush','guide:stillblade'],
 'missions-campaigns':['guide:legacy-story','guide:quest-journal','guide:start','guide:convergence','guide:jobs'],
 economy:['guide:trade','guide:repair','guide:craft','guide:starting-credits'],
 'character-progression':['guide:progression','guide:gear','guide:standing','guide:companions','guide:owned-homes'],
 'galactic-lore':['guide:codex','guide:standing','guide:wildlife'],
});
export function wayfarerRelated(row,rows,limit=6){
 if(!row||row.status==='undiscovered')return [];
 const available=new Map(rows.filter(r=>r.status!=='undiscovered').map(r=>[r.id,r])),path=wayfarerTopic(row),root=path.split('/')[0];
 const links=[...(row.related||[]),...rows.filter(r=>r.related?.includes(row.id)).map(r=>r.id),...(pointers[root]||[])];
 return [...new Set(links)].filter(id=>id!==row.id&&available.has(id)).slice(0,limit).map(id=>available.get(id));
}
