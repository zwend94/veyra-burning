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
  assert.deepEqual(listed.tools.map(t=>t.name).sort(),['find_reusable_components','generate_npc','inspect_project','inspect_registry','list_assets','preview_changes','validate_content','veyra_registry_list','veyra_registry_inspect','veyra_registry_validate','veyra_platform_capabilities','veyra_workflow_npc_station','gear_slot_coverage','asset_geometry_coverage','validate_ground_weapon_metadata','asset_placement_lookup'].sort());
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
