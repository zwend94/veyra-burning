// Targeted software-WebGL check of the MCP station proposal and the real crowd renderer.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const {Client}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js');
 const {StdioClientTransport}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js');
 const client=new Client({name:'preview-test',version:'1'});await client.connect(new StdioClientTransport({command:process.execPath,args:[path.join(root,'tools/development-mcp/dist/index.js')]}));
 const server=http.createServer((req,res)=>{const name=decodeURIComponent(req.url.split('?')[0]);const file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'content-type':({'.js':'text/javascript','.html':'text/html','.json':'application/json'})[path.extname(file)]||'application/octet-stream'});res.end(err?'':data);});}).listen(0,'127.0.0.1');
 await new Promise(r=>server.once('listening',r));
 const browser=await chromium.launch({executablePath:process.env.VB_CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const base={id:'guard-1',name:'Nera',kind:'military',seed:42,occupation:'guard',location:'halden',placement:{x:1,y:2,z:3,yaw:0}};
  const result=await client.callTool({name:'generate_npc',arguments:base});assert.equal(result.structuredContent.ok,true);const def=result.structuredContent.data.definition;
  assert.deepEqual(def.integration.station,{name:'Nera',job:'guard',seed:42,x:1,y:2,z:3,yaw:0});
  const page=await browser.newPage({viewport:{width:1200,height:720}}), errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/development-mcp/preview.html`);
  await page.waitForTimeout(500);const empty=await page.locator('canvas').screenshot();
  async function show(value){await page.locator('#definition').fill(JSON.stringify(value));await page.locator('#show').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('"ready": true'),null,{timeout:30000});return JSON.parse(await page.locator('#status').textContent());}
  const first=await show(def),second=await show(def);assert.deepEqual(first,second);assert.equal(first.name,'Nera');assert.ok(first.modules.includes('face'));
  await page.screenshot({path:path.join(root,'tests/shots/development-mcp-preview.png')});
  const tampered=structuredClone(def);tampered.integration.station.seed=43;await page.locator('#definition').fill(JSON.stringify(tampered));await page.locator('#show').click();assert.match(await page.locator('#status').textContent(),/Expected a matching/);await page.waitForTimeout(100);assert.deepEqual(await page.locator('canvas').screenshot(),empty,'invalid input clears the previous figure');assert.deepEqual(errors,[]);
  console.log('ok MCP generated station renders using the existing crowd renderer; repeat and tamper checks pass');
 }finally{await browser.close();server.close();await client.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
