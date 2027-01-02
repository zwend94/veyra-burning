// Truthful public archive page from the same existing orbital records.
// This never exposes the earned observation text or redacted coordinates.
import {operationStage} from './orbital-ledger.js';
export const CHART_ARCHIVE_DISPLAY='elyndra:chart-assembly-archive';
export const PUBLIC_ARCHIVE_RECORDS=Object.freeze([
 Object.freeze({id:'cloud-reading',name:'Cloud Reading'}),
 Object.freeze({id:'reef-lens',name:'Reef Lens'}),
]);
export function chartArchivePage(flags,journal,zone,archiveId){
 const earned=PUBLIC_ARCHIVE_RECORDS.map(r=>operationStage(flags,zone,r.id)===4),count=earned.filter(Boolean).length;
 const filed=count===earned.length&&Array.isArray(journal?.codex)&&journal.codex.includes(archiveId);
 return {title:'PUBLIC SURVEY ARCHIVE',sub:filed?'FILED · 2/2':`${count}/2 RECEIVED`,tint:'#d8c8ff',
 rows:[...PUBLIC_ARCHIVE_RECORDS.map((r,i)=>[r.name,earned[i]?'Received':'Pending',earned[i]?'good':'dim']),
 ['Comparison',filed?'Filed':count===2?'Ready to file':'Await observations',filed?'good':count===2?'accent':'dim']]};
}
