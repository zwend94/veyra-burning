import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { resolve } from 'node:path';

test('stdio discovery, NPC proposals, validation and safe failures', async () => {
 const client=new Client({name:'veyra-test',version:'1.0.0'});
 await client.connect(new StdioClientTransport({command:process.execPath,args:[resolve('dist/index.js')]}));
 try {
  const listed=await client.listTools();
  assert.deepEqual(listed.tools.map(t=>t.name).sort(),['find_reusable_components','generate_npc','inspect_project','inspect_registry','list_assets','preview_changes','validate_content'].sort());
  const call=(name,args={})=>client.callTool({name,arguments:args});
  const project=await call('inspect_project'); assert.equal(project.structuredContent.ok,true);
  const found=await call('list_assets',{query:'townsfolk'}); assert.ok(found.structuredContent.data.assets.some(a=>a.id==='townsfolk'));
  assert.ok((await call('find_reusable_components',{query:'crowd'})).structuredContent.data.components.length);
  assert.equal((await call('inspect_registry',{assetId:'townsfolk'})).structuredContent.data.asset.id,'townsfolk');
  const base={id:'guard-1',name:'Nera',kind:'military',seed:42,occupation:'guard',location:'Halden'};
  const first=await call('generate_npc',base), second=await call('generate_npc',base);
  assert.equal(first.structuredContent.ok,true); assert.deepEqual(first.structuredContent,second.structuredContent);
  const definition=first.structuredContent.data.definition;
  assert.equal(definition.asset.id,'townsfolk'); assert.equal((await call('validate_content',{definition})).structuredContent.data.valid,true);
  assert.deepEqual((await call('preview_changes',{definition})).structuredContent.data.filesChanged,[]);
  const tampered=structuredClone(definition); tampered.asset.sha256='false';
  assert.equal((await call('validate_content',{definition:tampered})).isError,true);
  const stationTampered=structuredClone(definition); stationTampered.integration.station.seed++;
  assert.equal((await call('validate_content',{definition:stationTampered})).isError,true);
  assert.equal((await call('generate_npc',{...base,id:'../../bad'})).isError,true);
  assert.equal((await call('generate_npc',{...base,kind:'named'})).isError,true);
  const civilian=await call('generate_npc',{...base,id:'mechanic-1',kind:'civilian',occupation:'mechanic'}); assert.equal(civilian.structuredContent.ok,true);
  const named=await call('generate_npc',{...base,id:'mara',name:'Mara Tesk',kind:'named',assetId:'mara'}); assert.equal(named.structuredContent.data.definition.asset.id,'mara');
  const resources=await client.listResources(); assert.equal(resources.resources[0].uri,'veyra://workflows/npc');
 } finally {await client.close();}
});
