// Chart Assembly archive: state, native geometry parity, owned atlas lifecycle.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=noop;
import {readFileSync} from 'node:fs';
const {V3}=await import('../js/core.js');
const {CHART_ARCHIVE_DISPLAY,PUBLIC_ARCHIVE_RECORDS,chartArchivePage,mountChartArchiveDisplay}=await import('../js/elyndra-archive-display.js');
const {advanceOperation}=await import('../js/orbital-ledger.js');
const {CHART_ARCHIVE_PANEL,ORBIT_FIT,buildOrbitInterior,orbitInteriorLayout,orbitSigns}=await import('../js/orbit-interiors.js');
const {liveDisplayStats,updateLiveDisplays,clearLiveDisplays}=await import('../js/live-displays.js');
const zone='elyndra-orbit',archiveId='chart-assembly-comparison',state={flags:{},journal:{codex:[]}};
const expected=(n,filed=false)=>{
 const before=JSON.stringify(state),p=chartArchivePage(state.flags,state.journal,zone,archiveId);
 assert.equal(p.title,'SURVEY ARCHIVE');assert.equal(p.sub,filed?'FILED · 2/2':`${n}/2 RECEIVED`);
 assert.deepEqual(p.rows.slice(0,2),['Cloud','Reef'].map((label,i)=>[`${i<n?'Received':'Pending'} · ${label}`,'',i<n?'good':'dim']));
 assert.deepEqual(p.rows[2],[`${filed?'Filed':n===2?'Ready':'Pending'} · Compare`,'',filed?'good':n===2?'accent':'dim']);
 assert.equal(JSON.stringify(state),before);
 assert.ok(!/calibration|coordinates/i.test(JSON.stringify(p)),'no observation content/spoiler in public status display');
};
expected(0);state.journal.codex=[archiveId];expected(0);state.journal.codex=[];
assert.ok(advanceOperation(state.flags,zone,PUBLIC_ARCHIVE_RECORDS[0].id,'collect'));expected(1);
assert.ok(advanceOperation(state.flags,zone,PUBLIC_ARCHIVE_RECORDS[1].id,'collect'));expected(2);state.journal.codex.push(archiveId);expected(2,true);
const file=new URL('../js/orbit-interiors.js',import.meta.url),source=readFileSync(file,'utf8');
const old=source.replace('if (!publicArchive) for (let i = 0; i < 24; i++)','for (let i = 0; i < 24; i++)').replace(/^.*id === 'chart-assembly' \? \[\{at:\[20\.43,3\.4,-94\].*\n/m,'').replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_,p)=>'from '+JSON.stringify(new URL(p,file).href));
const prior=await import('data:text/javascript,'+encodeURIComponent(old));
const stats=g=>{let draws=0,tris=0;g.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});return {draws,tris};};
const dispose=g=>g.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose();}});
let result;
for(const id of Object.keys(ORBIT_FIT)){
 assert.deepEqual(orbitInteriorLayout(id),prior.orbitInteriorLayout(id),id+' exact collision');
 const a=prior.buildOrbitInterior(id),b=buildOrbitInterior(id),before=stats(a),after=stats(b);
 if(id==='chart-assembly'){assert.equal(before.draws,after.draws);assert.equal(before.tris-after.tris,286);result={before,after,colliders:orbitInteriorLayout(id).length};assert.ok(orbitSigns(id).some(s=>s.text==='PUBLIC ARCHIVE · ASK AT DESK'&&s.side===1));}
 else{assert.deepEqual(before,after,id+' unchanged geometry');assert.deepEqual(orbitSigns(id),prior.orbitSigns(id),id+' unchanged signs');}
 dispose(a);dispose(b);
}
const place={id:'chart-assembly',zone,mouth:V3(1000,512,3000),y:500},[x,y,z]=CHART_ARCHIVE_PANEL.at;
const eye=V3(1000+x-12,500+y,3000-35+z);
let before=liveDisplayStats().registered;
assert.equal(mountChartArchiveDisplay({...place,id:'other'},state,archiveId),null);
for(let loop=0;loop<2;loop++){
 const handle=mountChartArchiveDisplay(place,state,archiveId);assert.equal(liveDisplayStats().registered,before+1);
 for(let i=0;i<8;i++)updateLiveDisplays(.3,eye,{zone});
 const s=liveDisplayStats();assert.equal(s.draws,1);assert.ok(s.showing.includes(CHART_ARCHIVE_DISPLAY));assert.ok(s.pages.some(p=>p?.sub==='FILED · 2/2'));
 handle.remove();assert.equal(liveDisplayStats().registered,before);
 clearLiveDisplays();assert.equal(liveDisplayStats().atlas,0);
}
console.log('Chart Assembly native verified',JSON.stringify(result));
