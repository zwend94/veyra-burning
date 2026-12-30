// Codex place links are deliberately opt-in. Do not derive destinations
// by name, prefix, journal text, or an unrestricted cross-world ID lookup.
// A known public place must have one exact row on the live local map.
import { orbitFor, surfaceFor } from './universe.js';

// Content entries opt in with map:[zone, place id]; these are the older rows.
const routes=Object.freeze({
  halden:['city','halden','Halden Terrace'],
  glass:['city','glass','Glass Market'],
  concord:['city','concord','Concord of Measures'],
  legation:['city','legation','Legation Terraces'],
  canopy:['city','canopy','Canopy Gardens'],
  anchorage:['city','anchorage','The Anchorage'],
  foundry:['city','foundry','Ember Foundry'],
  pier:['city','pier','Lantern Pier'],
  collegium:['city','collegium','Orrery Collegium'],
  keelside:['city','keelside','Keelside'],
  cinder:['space','cinder','Cinder Dock'],
  ashwater:['kharuun','ashwater','Ashwater'],
  wells:['kharuun','wells','Verdant Wells'],
  'aureate-terrace':['kharuun','aureate-terrace','Aureate Terrace'],
  'highwater-court':['kharuun','highwater-court','Highwater Court'],
  'pelagic-reef-overlook':['elyndra','pelagic-reef-overlook','Pelagic Reef Overlook'],
  'verdant-high-canopy':['elyndra','verdant-high-canopy','Verdant High Canopy'],
  'shattered-east-watch':['elyndra','shattered-east-watch','Shattered East Watch'],
  'cinder-saddle-watch':['elyndra','cinder-saddle-watch','Cinder Saddle Watch'],
  'pelagic-lagoon-platform':['elyndra','pelagic-lagoon-platform','Pelagic Lagoon Observation Platform'],
  'pelagic-terrace-hall':['elyndra','pelagic-terrace-hall','Tide Assembly Hall'],
  'pelagic-terrace-lab':['elyndra','pelagic-terrace-lab','Reef Calibration House'],
  'pelagic-terrace-court':['elyndra','pelagic-terrace-court','Mooring Kitchen'],
});
// A malformed map row opts out rather than guessing a destination.
const mapped=entry=>Array.isArray(entry?.map)&&entry.map.length===2&&entry.map.every(id=>typeof id==='string'&&/^[a-z][a-z0-9-]*$/.test(id))&&typeof entry.title==='string'&&entry.title!=='';
const ruleFor=entry=>entry?.map!==undefined?(mapped(entry)?[...entry.map,entry.title]:null):Object.hasOwn(routes,entry?.id)?routes[entry.id]:null;
export function codexMapRule(entry,zone){
  const rule=entry?.cat==='places'?ruleFor(entry):null;
  return !!rule&&rule[0]===zone&&rule[2]===entry.title;
}

// Match the existing local map's primary rows. No remote chart, navigation
// transfer, hidden interior, or loading of another world is requested here.
export function codexMapRows(zone,places=[]){
  const surface=surfaceFor(zone)?.chart?.();
  if(surface)return surface.places??[];
  const orbit=orbitFor(zone);
  if(orbit)return orbit.chart?.()?.places??[];
  if(zone==='city')return places.filter(p=>p.zone===zone&&!p.under).map(p=>({...p,p:p.pos,kind:'place'}));
  return [];
}

// Pure resolution of the existing map's native waypoint shape. Both render
// and click re-check the earned record, current zone and exact unique row.
export function codexMapWaypoint(entry,zone,rows,earned){
  if(!earned||!codexMapRule(entry,zone))return null;
  const [,id,name]=ruleFor(entry),matches=rows.filter(q=>q.id===id);
  if(matches.length!==1)return null;
  const row=matches[0],p=row.p;
  if(row.name!==name||row.kind!=='place'||row.remote||row.under||row.hidden||row.secret||row.locked||row.access||
     (row.zone&&row.zone!==zone)||!p?.clone||![p.x,p.y,p.z].every(Number.isFinite))return null;
  return {zone,pos:p.clone(),label:name};
}
