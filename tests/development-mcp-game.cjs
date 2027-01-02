// Exercise an MCP-generated station in the existing Halden crowd, without saving it.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const path=require('node:path');
(async()=>{
 const {Client}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js');
 const {StdioClientTransport}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js');
 const client=new Client({name:'game-test',version:'1'});await client.connect(new StdioClientTransport({command:process.execPath,args:[path.resolve('tools/development-mcp/dist/index.js')]}));
 const [browser,page]=await open();
 try{
  await page.startHalden(); await page.sim(.5);
  const location=await page.evaluate(async()=>{const c=await import('/js/crowd.js');return {place:c.active.id,x:VB.P.pos.x+1,y:VB.P.pos.y,z:VB.P.pos.z,yaw:0};});
  const {place,...placement}=location;
  const result=await client.callTool({name:'generate_npc',arguments:{id:'test-guard',name:'Nera',kind:'military',occupation:'guard',location:place,seed:42,placement}});
  assert.equal(result.structuredContent.ok,true);const definition=result.structuredContent.data.definition;
  const state=await page.evaluate(async definition=>{const crowd=await import('/js/crowd.js'),adapter=await import('/js/development-npc.js'),p=crowd.active,before=p.people.length;const a=adapter.placeDevelopmentNpc(p,definition);crowd.updateCrowd(VB.P.pos,0);VB.draw();const out={before,after:p.people.length,name:a.name,job:a.job,stationary:a.stationary,placed:p.people.includes(a),hasKit:!!a.kit};p.people.splice(p.people.indexOf(a),1);return out;},definition);
  assert.equal(state.after,state.before+1);assert.equal(state.placed,true);assert.equal(state.name,'Nera');assert.equal(state.job,'guard');assert.deepEqual(state.stationary,[placement.x,placement.y,placement.z]);assert.equal(state.hasKit,true);assert.deepEqual(page.errs,[]);
  console.log('ok MCP station added to the live Halden crowd and rendered through its existing outfit system');
 }finally{await browser.close();await client.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
