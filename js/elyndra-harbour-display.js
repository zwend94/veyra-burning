// Tide & Ember Station's existing physical heat chart: only the same
// current-day samples already available at the research bench. The chart is
// read-only, never grants progress, and never reveals an unsampled reading
// or marks the hot answer before (or after) filing.
import {cleanHarbour,ventReadings} from './elyndra-harbour-state.js';
export const HARBOUR_HEAT_DISPLAY='elyndra:emberstrand-vent-survey';
export function harbourHeatPage(flags,day=Math.floor(Date.now()/86400000)){
 const w=cleanHarbour(flags?.elyndra?.harbour).vents,current=w.day===day,mask=current?w.mask:0;
 const n=[0,1,2].filter(i=>mask&1<<i).length,readings=ventReadings(day);
 return {title:'TIDE & EMBER · VENT SURVEY',sub:current&&w.done&&mask===7?'FILED · 3/3':`${n}/3 SAMPLES · TODAY`,tint:'#86d4c1',
  rows:readings.map((r,i)=>[r.name,mask&1<<i?`${r.heat.toFixed(1)} °C · ${r.sulphur} ppm`:'Awaiting sample',mask&1<<i?'':'dim'])};
}
