// Standalone local Forge ordinary UI and retained GPU-object smoke.
// No live model is used; the original measured package is retained separately.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1100,height:760},acceptDownloads:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:8000/forge-mini/');
  await page.waitForFunction(()=>document.querySelector('#log')?.textContent.includes('Ready:'),null,{timeout:90000});
  const cmd=async(line,expected)=>{await page.locator('#cmd').fill(line);await page.locator('#cmd').press('Enter');await page.waitForFunction(t=>[...document.querySelector('#log').children].at(-1)?.textContent.includes(t),expected,{timeout:15000});};
  await cmd('/help','/character create');
  await cmd('/character create Forgebench Pilot --from mara','Made Forgebench Pilot');
  await cmd('/character create Forgebench Steward --from brannik','Made Forgebench Steward');
  await cmd('/character wardrobe forgebench-pilot head=none','Updated forgebench-pilot');
  await cmd('/validate','ok');
  const stats=()=>page.evaluate(async()=>{const {previewMetrics}=await import('/forge-mini/app.js');return previewMetrics();});
  const choose=async id=>{await page.locator('li[data-id="'+id+'"]').click();await page.waitForTimeout(250);return stats();};
  const a=await choose('forgebench-pilot'),b=await choose('forgebench-steward');
  assert.ok(a.rig&&b.rig&&a.geometries>0&&b.geometries>0,'actual software GL renders a preview');
  const counts=[];
  for(let i=0;i<6;i++){counts.push(await choose('forgebench-pilot'));counts.push(await choose('forgebench-steward'));}
  const max=Math.max(a.geometries,b.geometries,...counts.slice(0,2).map(x=>x.geometries));
  assert.ok(counts.slice(2).every(x=>x.geometries<=max&&x.textures===b.textures),'repeated preview replacements retain bounded warmed geometry and textures: '+JSON.stringify({a,b,counts}));
  console.log('actual warmed preview GPU-object counts '+JSON.stringify({a,b,counts}));
  await choose('forgebench-pilot');fs.mkdirSync('tests/shots',{recursive:true});await page.screenshot({path:'tests/shots/forge-mini-preview.png'});
  const download=page.waitForEvent('download');await cmd('/export smoke','Package ready');const file=await download,contents=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  assert.equal(contents.format,'veyra-forge-content');assert.equal(contents.module.records.filter(r=>r.kind==='npc').length,2);
  await page.locator('#base').fill('https://example.invalid');await page.locator('#check').click();await page.waitForFunction(()=>document.querySelector('#log').textContent.includes('loopback'));
  assert.deepEqual(errors,[]);console.log('actual local Forge commands, preview, export and remote endpoint refusal pass; no page errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
