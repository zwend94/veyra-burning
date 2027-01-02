import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';

test('stdio discovery, NPC proposals, validation and safe failures', async () => {
 const client=new Client({name:'veyra-test',version:'1.0.0'});
 await client.connect(new StdioClientTransport({command:process.execPath,args:[resolve('dist/index.js')]}));
 try {
  const listed=await client.listTools();
  assert.deepEqual(listed.tools.map(t=>t.name).sort(),['find_reusable_components','generate_npc','inspect_project','inspect_registry','list_assets','preview_changes','validate_content','veyra_registry_list','veyra_registry_inspect','veyra_registry_validate','veyra_platform_capabilities','veyra_workflow_npc_station','veyra_workflow_mission_draft','gear_slot_coverage','asset_geometry_coverage','validate_ground_weapon_metadata','asset_placement_lookup','asset_quality_contract','forge_geometry_preview','mission_source_lookup','gear_registry_reconciliation'].sort());
  const call=(name,args={})=>client.callTool({name,arguments:args});
  const capability=await call('veyra_platform_capabilities');assert.equal(capability.structuredContent.data.maximumPermission,0);assert.equal(capability.structuredContent.data.writes,false);
  const project=await call('inspect_project'); assert.equal(project.structuredContent.ok,true);
  const found=await call('list_assets',{query:'townsfolk'}); assert.ok(found.structuredContent.data.assets.some(a=>a.id==='townsfolk'));
  assert.ok((await call('find_reusable_components',{query:'crowd'})).structuredContent.data.components.length);
  assert.equal((await call('inspect_registry',{assetId:'townsfolk'})).structuredContent.data.asset.id,'townsfolk');
  // Read-only coverage uses actual catalogue/manifest definitions, never a generated inventory.
  const {GEAR}=await import('../../../js/catalog.js');
  const gear=await call('gear_slot_coverage',{limit:100});
  assert.equal(gear.structuredContent.data.registered,GEAR.length);
  assert.ok(gear.structuredContent.data.rows.length>0);
  const gun=await call('gear_slot_coverage',{slot:'gun'});
  assert.equal(gun.structuredContent.data.rows[0].registered,GEAR.filter(x=>x.slot==='gun').length);
  assert.equal((await call('gear_slot_coverage',{slot:'no-such-slot'})).structuredContent.data.total,0);
  const boundedGear=await call('gear_slot_coverage',{limit:1});
  assert.equal(boundedGear.structuredContent.data.rows.length,1);
  assert.equal(boundedGear.structuredContent.data.truncated,true);
  assert.equal((await call('gear_slot_coverage',{limit:101})).isError,true);
  const manifest=await import('../dist/project.js');const registered=await manifest.assets();
  const geometry=await call('asset_geometry_coverage',{groupBy:'format',limit:100});
  assert.equal(geometry.structuredContent.data.registered,registered.length);
  assert.equal(geometry.structuredContent.data.bytes.total,registered.filter(x=>Number.isSafeInteger(x.bytes)&&x.bytes>=0).reduce((sum,x)=>sum+x.bytes,0));
  assert.equal(geometry.structuredContent.data.triangles.declared,registered.filter(x=>Number.isSafeInteger(x.triangles)&&x.triangles>=0).length);
  assert.ok(geometry.structuredContent.data.rows.some(x=>x.value==='glb'&&x.registered>0));
  const boundedAssets=await call('asset_geometry_coverage',{groupBy:'category',limit:1});
  assert.equal(boundedAssets.structuredContent.data.rows.length,1);
  assert.equal((await call('asset_geometry_coverage',{groupBy:'../../bad'})).isError,true);
  const usage=await call('asset_placement_lookup',{assetId:'ruin-wall',limit:100});
  assert.equal(usage.structuredContent.ok,true);
  const ud=usage.structuredContent.data, ledger=JSON.parse(await readFile(new URL('../../../js/asset-utilization.json',import.meta.url),'utf8'));
  assert.equal(ud.ledger.entry.status,ledger['ruin-wall'].status);
  assert.equal(ud.ledger.entry.locations,ledger['ruin-wall'].locations);
  assert.equal(ud.runtimePlacementVerified,false);
  assert.equal(ud.asset.path,registered.find(a=>a.id==='ruin-wall').path);
  const literal=ud.literalReferences.rows.find(r=>r.source==='js/khdressing.js');
  const actual=(await readFile(new URL('../../../js/khdressing.js',import.meta.url),'utf8')).split('\n').flatMap((l,i)=>l.includes("'ruin-wall'")?[i+1]:[]);
  assert.ok(actual.length>0);assert.deepEqual(literal.firstLines,actual.slice(0,5));
  const holo=await call('asset_placement_lookup',{assetId:'holo-table',limit:100});
  assert.ok(holo.structuredContent.data.sourceBoundLocationCandidates.rows.some(r=>r.ref==='planet:chandra'&&r.source==='js/chandra-data.js'));
  const limited=await call('asset_placement_lookup',{assetId:'ruin-wall',limit:1});
  assert.ok(limited.structuredContent.data.literalReferences.rows.length<=1);
  assert.equal((await call('asset_placement_lookup',{assetId:'absent-mcp-asset'})).isError,true);
  assert.equal((await call('asset_placement_lookup',{assetId:'../js/catalog.js'})).isError,true);
  assert.equal((await call('asset_placement_lookup',{assetId:'ruin'})).isError,true);
  const quality=await call('asset_quality_contract',{assetId:'table-set'});
  assert.equal(quality.structuredContent.ok,true);
  const q=quality.structuredContent.data,{ASSET_QUALITY,qualityAssetId,compatibleQualityAsset}=await import('../../../js/asset-quality.js');
  assert.equal(q.canonicalId,'table-set');assert.equal(q.nearRangeM,ASSET_QUALITY['table-set'].range);assert.equal(q.actualRenderVerified,false);
  const baseAsset=registered.find(a=>a.id==='table-set');
  assert.deepEqual(q.rows.map(r=>r.tier),['low','medium','high','ultra']);
  for(const [i,row] of q.rows.entries()){
   const declared=registered.find(a=>a.id===row.declaredId);assert.ok(declared);
   assert.equal(row.declared.uri,declared.path);assert.equal(row.declared.bytes,declared.bytes);
   assert.equal(row.declared.triangles,declared.triangles);assert.deepEqual(row.declared.dimensionsM,declared.dimensionsM);
   assert.equal(row.compatibleWithCanonical,i===0||compatibleQualityAsset(baseAsset,declared));
   assert.equal(row.unconstrainedNearResolverId,qualityAssetId('table-set',i,0));
  }
  assert.equal((await call('asset_quality_contract',{assetId:'table-set-high'})).structuredContent.data.canonicalId,'table-set');
  const fallback=(await call('asset_quality_contract',{assetId:'metro-corner-storefront'})).structuredContent.data.rows[3];
  assert.equal(fallback.declaredId,null);assert.equal(fallback.declaration,'undeclared');assert.equal(fallback.nearFallback,true);
  assert.equal(fallback.unconstrainedNearResolverId,'metro-corner-storefront-high');
  const unchanged=(await call('asset_quality_contract',{assetId:'ruin-wall'})).structuredContent.data;
  assert.equal(unchanged.mapped,false);assert.equal(unchanged.rows[3].unconstrainedNearResolverId,'ruin-wall');
  assert.equal(unchanged.rows[3].declared,null);assert.equal(unchanged.rows[3].compatibleWithCanonical,null);
  for(const assetId of ['missing-quality-id','table','../js/catalog.js']) assert.equal((await call('asset_quality_contract',{assetId})).isError,true);
  const previewForge='forge_geometry_preview';
  const {GENERATORS}=await import('../../forge/index.mjs');
  const {PROFILES}=await import('../../forge/profiles.mjs');
  const recipes=(await call(previewForge)).structuredContent.data;
  assert.deepEqual(recipes.recipes,Object.keys(GENERATORS).sort());
  assert.deepEqual(recipes.profiles,Object.keys(PROFILES).sort());
  for(const input of [{assetId:'cargo-tug',profile:'kharuun'},{assetId:'metro-corner-storefront',tier:'high'}]){
   const built=(await call(previewForge,input)).structuredContent.data;
   const base=registered.find(asset=>asset.id===input.assetId);
   const variant=registered.find(asset=>asset.id===`${input.assetId}-${input.tier??'medium'}`);
   assert.equal(built.defaultProfile,GENERATORS[input.assetId].profile);
   assert.equal(built.profile,input.profile??built.defaultProfile);
   assert.deepEqual(built.candidate.boundsM,base.boundsM);
   assert.equal(built.candidate.materialBuckets,base.draws);
   assert.deepEqual(built.checks,{canonicalEnvelope:true,materialBucketCount:true,coplanarOverlaps:0});
   assert.deepEqual(built.registered,{id:variant.id,triangles:variant.triangles,bytes:variant.bytes});
   assert.ok(Math.abs(built.candidate.trianglesBeforeEncoding-variant.triangles)<=variant.triangles*.02);
   assert.deepEqual(built.filesChanged,[]);
  }
  for(const input of [{assetId:'ruin-wall'},{assetId:'cargo-tug',profile:'unknown'},{assetId:'../tools/forge'},
   {assetId:'cargo-tug',tier:'ultra'},{profile:'habes'}]) assert.equal((await call(previewForge,input)).isError,true);
  const mission=await call('mission_source_lookup',{id:'quest_investigation',limit:100});
  assert.equal(mission.structuredContent.ok,true);
  const md=mission.structuredContent.data;
  assert.equal(md.runtimeVerified,false);assert.ok(md.registryMatches.rows.some(r=>r.ref==='mission:quest-investigation'&&r.binding.key==='OFFER.quest_investigation'));
  const missionLines=(await readFile(new URL('../../../js/quests.js',import.meta.url),'utf8')).split('\n');
  const witness=md.sourceEvidence.results.find(r=>r.source==='js/quests.js');
  assert.ok(witness.lines.some(l=>l.term==='quest_investigation'&&missionLines[l.line-1].includes('quest_investigation')));
  const canonical=(await call('mission_source_lookup',{id:'mission:quest-investigation'})).structuredContent.data;
  assert.equal(canonical.registryMatches.rows[0].ref,'mission:quest-investigation');
  const chapter=(await call('mission_source_lookup',{id:'chapter:act-one-2-the-broken-compass',limit:100})).structuredContent.data;
  assert.equal(chapter.registryMatches.rows[0].binding.key,'STORY[1]');
  assert.ok(chapter.sourceEvidence.results.some(r=>r.source==='js/missions.js'&&r.lines.some(l=>l.term==='The Broken Compass')));
  const legacy=(await call('mission_source_lookup',{id:'courier'})).structuredContent.data;
  assert.ok(legacy.registryMatches.rows.some(r=>r.ref==='mission:job-courier'&&r.sourceId==='courier'));
  const checkpoint=(await call('mission_source_lookup',{id:'bridgeNavigation'})).structuredContent.data;
  assert.equal(checkpoint.prologueCheckpoint.valid,true);assert.equal(checkpoint.convergenceKind.declared,false);
  const {validCheckpoint}=await import('../../../js/prologue-state.js');assert.equal(checkpoint.prologueCheckpoint.valid,validCheckpoint('bridgeNavigation'));
  const cv=(await call('mission_source_lookup',{id:'cv_arrivals'})).structuredContent.data;assert.equal(cv.convergenceKind.declared,true);
  const absent=(await call('mission_source_lookup',{id:'mcp_nonexistent_checkpoint'})).structuredContent.data;assert.equal(absent.found,false);
  const limitedMission=(await call('mission_source_lookup',{id:'quest_investigation',limit:1})).structuredContent.data;
  assert.ok(limitedMission.sourceEvidence.results.length<=1);assert.ok(limitedMission.sourceEvidence.results.every(r=>r.lines.length<=1));
  assert.equal(limitedMission.sourceEvidence.resultsTruncated,true);
  for(const id of ['../js/missions.js','mission:','mission:../bad'])assert.equal((await call('mission_source_lookup',{id})).isError,true);
  assert.equal((await call('mission_source_lookup',{id:'cv_arrivals',limit:101})).isError,true);
  const draftTool='veyra_workflow_mission_draft';
  const draftInput={id:'mcp-courier-test',name:'Courier field notes',parent:'chapter:act-one-4-first-blood',
   requires:['npc:odessa','district:halden'],objectives:['Meet the dispatcher','Return with a signed receipt']};
  const draft=(await call(draftTool,draftInput)).structuredContent.data;
  assert.equal(draft.status,'review_required');
  assert.deepEqual(draft.authoringNotes.objectives,draftInput.objectives);
  assert.deepEqual(draft.module.records,[{kind:'mission',id:draftInput.id,name:draftInput.name,parent:draftInput.parent,
   requires:draftInput.requires,status:'disabled'}]);
  assert.deepEqual((await call('veyra_registry_validate',{module:draft.module})).structuredContent.data,draft.validation);
  assert.equal(draft.validation.valid,true);
  const {contentModules}=await import('../dist/content.js');
  const {createContentRegistry}=await import('../../../js/content-contracts.js');
  const staged=createContentRegistry([...(await contentModules()),draft.module]);
  assert.equal(staged.access(draft.ref).ok,false);
  assert.equal(staged.access(draft.ref,{mode:'campaign-progression',complete:()=>true}).ok,false);
  assert.deepEqual((await call(draftTool,draftInput)).structuredContent.data,draft);
  assert.equal((await call('veyra_registry_inspect',{ref:draft.ref})).isError,true);
  for(const invalid of [{parent:'chapter:mcp-absent'},{requires:['npc:mcp-absent']},
   {requires:['npc:odessa','npc:odessa']},{id:'quest-investigation'}]){
   const failed=(await call(draftTool,{...draftInput,...invalid})).structuredContent.data;
   assert.equal(failed.status,'invalid_draft');
   assert.equal(failed.validation.valid,false);
   assert.ok(failed.validation.errors.length);
   assert.equal(failed.module,undefined);
  }
  for(const invalid of [{id:'../mission'},{objectives:[]},{objectives:['   ']},{parent:'district:halden'}]) {
   assert.equal((await call(draftTool,{...draftInput,...invalid})).isError,true);
  }
  const coverage=(await call('gear_registry_reconciliation',{limit:100})).structuredContent.data;
  assert.equal(coverage.registered,GEAR.length);assert.equal(Object.values(coverage.counts).reduce((a,b)=>a+b,0),GEAR.length);
  const legacyGear=(await call('gear_registry_reconciliation',{id:'dust_goggles'})).structuredContent.data;
  assert.equal(legacyGear.filtered,1);assert.equal(legacyGear.rows[0].status,'exact_binding');
  assert.equal(legacyGear.rows[0].exactBindingMatches[0].bindingKey,'GEAR.dust_goggles');
  const items=JSON.parse(await readFile(new URL('../../../content/base/base-items.json',import.meta.url),'utf8')).records;
  const directIds=new Set(items.filter(r=>r.binding?.source==='js/catalog.js'&&r.binding?.key?.startsWith('GEAR.')).map(r=>r.binding.key.slice(5)));
  const runtimeMissing=GEAR.find(g=>!directIds.has(g.id));
  if(runtimeMissing){
   const missing=(await call('gear_registry_reconciliation',{id:runtimeMissing.id})).structuredContent.data;
   assert.equal(missing.filtered,1);assert.equal(missing.rows[0].id,runtimeMissing.id);assert.equal(missing.rows[0].exactBindingCount,0);
   assert.ok(['missing','source_alias_review','slug_collision','ambiguous'].includes(missing.rows[0].status),'do not manufacture an exact binding');
   console.log('GEAR registry actual witness',JSON.stringify({registered:coverage.registered,counts:coverage.counts,missingExample:missing.rows[0].id,status:missing.rows[0].status}));
  }else assert.equal(coverage.counts.missing+coverage.counts.source_alias_review+coverage.counts.slug_collision,0,'a future complete direct registry no longer reports missing IDs');
  const pageOne=(await call('gear_registry_reconciliation',{limit:1})).structuredContent.data;
  assert.equal(pageOne.rows.length,1);assert.equal(pageOne.nextOffset,1);
  const pageTwo=(await call('gear_registry_reconciliation',{offset:1,limit:1})).structuredContent.data;
  assert.notEqual(pageOne.rows[0].id,pageTwo.rows[0].id);assert.equal(pageTwo.nextOffset,2);
  const filtered=(await call('gear_registry_reconciliation',{status:'missing',limit:1})).structuredContent.data;
  assert.equal(filtered.filtered,coverage.counts.missing);assert.ok(filtered.rows.every(r=>r.status==='missing'));
  assert.equal((await call('gear_registry_reconciliation',{id:'mcp_absent_gear'})).structuredContent.data.filtered,0);
  for(const invalid of [{id:'../js/catalog.js'},{offset:-1},{offset:10001},{status:'approved'},{limit:101}])assert.equal((await call('gear_registry_reconciliation',invalid)).isError,true);
  const proposal={id:'mcp_candidate_not_registered',name:'MCP proposal',slot:'primary',weapon:{family:'pulse',tier:1,variant:'balanced'}};
  const checkedWeapon=await call('validate_ground_weapon_metadata',proposal);
  if(!gear.structuredContent.data.weaponContract){
   assert.equal(checkedWeapon.structuredContent.data.valid,false);
   assert.equal(checkedWeapon.structuredContent.data.status,'contract_unavailable');
  }else{
   const {groundWeaponMetadata}=await import('../../../js/ground-weapon-profiles.js');
   assert.ok(groundWeaponMetadata(proposal),'fixture agrees with actual pure contract');
   assert.equal(checkedWeapon.structuredContent.data.valid,true);
   assert.equal(checkedWeapon.structuredContent.data.status,'metadata_only');
   for(const invalid of [{...proposal,slot:'coat'},{...proposal,weapon:{...proposal.weapon,tier:99}},{...proposal,id:GEAR[0].id},{...proposal,assetId:'absent-mcp-asset'}]){
    assert.equal((await call('validate_ground_weapon_metadata',invalid)).structuredContent.data.valid,false);
   }
  }
  assert.equal((await call('validate_ground_weapon_metadata',{...proposal,id:'../../bad'})).isError,true);
  assert.equal((await call('validate_ground_weapon_metadata',{...proposal,weapon:{...proposal.weapon,tier:'1'}})).isError,true);
  const base={id:'guard-1',name:'Nera',kind:'military',seed:42,occupation:'guard',location:'Halden'};
  const first=await call('generate_npc',base), second=await call('generate_npc',base);
  assert.equal(first.structuredContent.ok,true); assert.deepEqual(first.structuredContent,second.structuredContent);
  const definition=first.structuredContent.data.definition;
  const workflow=await call('veyra_workflow_npc_station',base);assert.equal(workflow.structuredContent.data.status,'review_required');assert.deepEqual(workflow.structuredContent.data.definition,definition);assert.equal(workflow.structuredContent.data.validation.manifest,true);
  assert.equal((await call('veyra_workflow_npc_station',{...base,kind:'named',assetId:'mara'})).isError,true);
  assert.equal(definition.asset.id,'townsfolk'); assert.equal((await call('validate_content',{definition})).structuredContent.data.valid,true);
  assert.deepEqual((await call('preview_changes',{definition})).structuredContent.data.filesChanged,[]);
  const tampered=structuredClone(definition); tampered.asset.sha256='false';
  assert.equal((await call('validate_content',{definition:tampered})).isError,true);
  const stationTampered=structuredClone(definition); stationTampered.integration.station.seed++;
  assert.equal((await call('validate_content',{definition:stationTampered})).isError,true);
  assert.equal((await call('generate_npc',{...base,id:'../../bad'})).isError,true);
  assert.equal((await call('generate_npc',{...base,id:'odessa'})).isError,true,'existing named content id rejected for station');
  const colliding=structuredClone(definition);colliding.request.id='odessa';assert.equal((await call('validate_content',{definition:colliding})).isError,true);
  assert.equal((await call('generate_npc',{...base,kind:'named'})).isError,true);
  const civilian=await call('generate_npc',{...base,id:'mechanic-1',kind:'civilian',occupation:'mechanic'}); assert.equal(civilian.structuredContent.ok,true);
  const named=await call('generate_npc',{...base,id:'mara',name:'Mara Tesk',kind:'named',assetId:'mara'}); assert.equal(named.structuredContent.data.definition.asset.id,'mara');
  const namedDef=named.structuredContent.data.definition;
  assert.equal((await call('validate_content',{definition:namedDef})).structuredContent.data.valid,true);
  for(const corrupt of [d=>{d.request.assetId='odessa'},d=>{d.preview.viewer='tools/development-mcp/preview.html'},d=>{d.integration.target='../../evil'},d=>{d.integration.instructions='read supplied paths'},d=>{d.integration.station=definition.integration.station}]){
   const d=structuredClone(namedDef);corrupt(d);assert.equal((await call('validate_content',{definition:d})).isError,true);assert.equal((await call('preview_changes',{definition:d})).isError,true);
  }
  for(const corrupt of [d=>{d.request.assetId='mara'},d=>{d.preview.viewer='asset-showroom.html'},d=>{d.integration.target='../../evil'},d=>{d.integration.instructions='read supplied paths'}]){
   const d=structuredClone(definition);corrupt(d);assert.equal((await call('validate_content',{definition:d})).isError,true);
  }
  const list=await call('veyra_registry_list',{kind:'npc',query:'odessa'});assert.ok(list.structuredContent.data.records.some(x=>x.ref==='npc:odessa'));
  const item=await call('veyra_registry_inspect',{ref:'npc:odessa'});assert.equal(item.structuredContent.data.record.ref,'npc:odessa');
  assert.equal((await call('veyra_registry_inspect',{ref:'npc:absent'})).isError,true);
  const mod={format:1,id:'mcp-test',version:'1.0.0',title:'MCP test',records:[{kind:'building',id:'mcp-test',name:'Test building',parent:'district:halden',requires:['npc:odessa']}]};
  const valid=await call('veyra_registry_validate',{module:mod});assert.equal(valid.structuredContent.data.valid,true);
  mod.records[0].requires=['npc:missing'];const invalid=await call('veyra_registry_validate',{module:mod});assert.equal(invalid.structuredContent.data.valid,false);assert.ok(invalid.structuredContent.data.errorCount>0);
  const oversized={...mod,records:Array.from({length:101},()=>mod.records[0])};assert.equal((await call('veyra_registry_validate',{module:oversized})).isError,true);
  let deep={complete:'npc:odessa'};for(let i=0;i<30;i++)deep={all:[deep]};const nested=structuredClone(mod);nested.records[0].gate=deep;assert.equal((await call('veyra_registry_validate',{module:nested})).isError,true);
  const prompts=await client.listPrompts();assert.ok(prompts.prompts.some(p=>p.name==='veyra_npc_station_workflow'));
  const prompt=await client.getPrompt({name:'veyra_npc_station_workflow',arguments:{name:'Nera',location:'halden'}});assert.match(prompt.messages[0].content.text,/veyra_workflow_npc_station/);
  const resources=await client.listResources(); assert.equal(resources.resources[0].uri,'veyra://workflows/npc');
 } finally {await client.close();}
});

test('permission policy fails closed for higher levels', async () => {
 const {requirePermission}=await import('../dist/permissions.js');
 assert.doesNotThrow(()=>requirePermission(0));
 for (const level of [1,2,3,4,5,-1]) assert.throws(()=>requirePermission(level),/Permission denied/);
});
