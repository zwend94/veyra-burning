import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtemp,mkdir,writeFile,symlink,rm} from 'node:fs/promises';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport, getDefaultEnvironment} from '@modelcontextprotocol/sdk/client/stdio.js';
const available=existsSync(resolve('../../forge-mini/node-host.mjs'));
async function connect(enabled) {
 const client=new Client({name:'forge-bridge-test',version:'1'});
 await client.connect(new StdioClientTransport({command:process.execPath,args:[resolve('dist/index.js')],env:{...getDefaultEnvironment(),...(enabled?{VEYRA_MCP_ENABLE_FORGE:'1'}:{})}}));
 return client;
}
test('Forge tools stay hidden without explicit L1 opt-in',async()=>{
 const c=await connect(false);try{const tools=await c.listTools();assert.ok(!tools.tools.some(t=>t.name.startsWith('veyra_forge_')));}finally{await c.close();}
});
test('missing Forge Mini does not expose unavailable tools', {skip:available},async()=>{
 const c=await connect(true);try{const tools=await c.listTools();assert.ok(!tools.tools.some(t=>t.name.startsWith('veyra_forge_')));const result=await c.callTool({name:'veyra_platform_capabilities',arguments:{}});assert.equal(result.structuredContent.data.forgeEnabled,false);}finally{await c.close();}
});
test('Forge bridge builds and exports through the actual factory', {skip:!available},async()=>{
 const c=await connect(true);
 try{
  const tools=await c.listTools();assert.ok(tools.tools.some(t=>t.name==='veyra_forge_create_from_look'));assert.ok(!tools.tools.some(t=>/character_generate/.test(t.name)));
  const call=(name,args={})=>c.callTool({name,arguments:args});
  const status=await call('veyra_platform_capabilities');assert.equal(status.structuredContent.data.maximumPermission,1);assert.equal(status.structuredContent.data.forgeEnabled,true);
  const search=await call('veyra_forge_search',{query:'mara',kind:'look'});assert.ok(search.structuredContent.data.results.some(x=>x.id==='mara'));
  const [first,duplicate]=await Promise.all([call('veyra_forge_create_from_look',{look:'mara',name:'MCP Aven Korr'}),call('veyra_forge_create_from_look',{look:'mara',name:'MCP Aven Korr'})]);
  assert.equal(first.structuredContent.ok,true);assert.equal(duplicate.isError,true);
  const id=first.structuredContent.data.result.id, got=await call('veyra_forge_character_get',{id});assert.ok(got.structuredContent.data.result.metrics.triangles>0);
  assert.equal((await call('veyra_forge_character_validate',{id})).structuredContent.data.result.ok,true);
  assert.equal((await call('veyra_forge_character_wardrobe',{id,wardrobe:{head:'none'}})).structuredContent.ok,true);
  assert.equal((await call('veyra_forge_character_create',{definition:{id:'broken'}})).isError,true);
  const pack=await call('veyra_forge_export',{title:'MCP factory test'});assert.equal(pack.structuredContent.ok,true);
  const module=pack.structuredContent.data.result.package.module;assert.ok(module.records.some(r=>r.kind==='npc'&&r.id===id));
  assert.equal((await call('veyra_registry_validate',{module})).structuredContent.data.valid,true);
 }finally{await c.close();}
 const next=await connect(true);try{assert.equal((await next.callTool({name:'veyra_forge_character_get',arguments:{id:'mcp-aven-korr'}})).isError,true);}finally{await next.close();}
});

test('fixed Forge host containment rejects escaped symlink, directory and absent file',async()=>{
 const {localForgeFileInside}=await import('../dist/forge.js');
 const temp=await mkdtemp(join(tmpdir(),'veyra-forge-host-')),repo=join(temp,'repo');
 try{await mkdir(repo);const inside=join(repo,'host.mjs'),outside=join(temp,'outside.mjs'),link=join(repo,'escape.mjs');
  await writeFile(inside,'export const ok=true');await writeFile(outside,'export const bad=true');await symlink(outside,link,'file');
  assert.equal(localForgeFileInside(repo,inside),true);assert.equal(localForgeFileInside(repo,link),false);assert.equal(localForgeFileInside(repo,outside),false);assert.equal(localForgeFileInside(repo,repo),false);assert.equal(localForgeFileInside(repo,join(repo,'missing.mjs')),false);
 }finally{await rm(temp,{recursive:true,force:true});}
});
