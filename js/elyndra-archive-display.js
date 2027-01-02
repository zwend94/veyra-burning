// Truthful public archive page from the same existing orbital records.
// This never exposes the earned observation text or redacted coordinates.
import {V3} from './core.js';
import {addDisplay} from './live-displays.js';
import {CHART_ARCHIVE_PANEL,orbitOrigin} from './orbit-interiors.js';
import {operationStage} from './orbital-ledger.js';
export const CHART_ARCHIVE_DISPLAY='elyndra:chart-assembly-archive';
export const PUBLIC_ARCHIVE_RECORDS=Object.freeze([
 Object.freeze({id:'cloud-reading',name:'Cloud Reading'}),
 Object.freeze({id:'reef-lens',name:'Reef Lens'}),
]);
export function chartArchivePage(flags,journal,zone,archiveId){
 const earned=PUBLIC_ARCHIVE_RECORDS.map(r=>operationStage(flags,zone,r.id)===4),count=earned.filter(Boolean).length;
 const filed=count===earned.length&&Array.isArray(journal?.codex)&&journal.codex.includes(archiveId);
 return {title:'SURVEY ARCHIVE',sub:filed?'FILED · 2/2':`${count}/2 RECEIVED`,tint:'#d8c8ff',
 // Status first, compact labels beside it; the original foreground rings stay.
 rows:[...['Cloud','Reef'].map((label,i)=>[`${earned[i]?'Received':'Pending'} · ${label}`,'',earned[i]?'good':'dim']),
 [`${filed?'Filed':count===2?'Ready':'Pending'} · Compare`,'',filed?'good':count===2?'accent':'dim']]};
}

// Own one existing atlas entry for the mounted orbit; its world position
// follows the registered facility origin, never a guessed planet coordinate.
export function mountChartArchiveDisplay(place,state,archiveId){
 if(!place||place.id!=='chart-assembly')return null;
 const [ox,oy,oz]=orbitOrigin(place),[x,y,z]=CHART_ARCHIVE_PANEL.at;
 return addDisplay({id:CHART_ARCHIVE_DISPLAY,zone:place.zone,pos:V3(ox+x,oy+y,oz+z),yaw:CHART_ARCHIVE_PANEL.yaw,w:CHART_ARCHIVE_PANEL.w,h:CHART_ARCHIVE_PANEL.h,reach:CHART_ARCHIVE_PANEL.reach,
  pages:()=>[chartArchivePage(state.flags,state.journal,place.zone,archiveId)]});
}
