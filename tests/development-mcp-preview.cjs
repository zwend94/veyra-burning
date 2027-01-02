// Targeted software-WebGL check of the MCP station proposal and the real crowd renderer.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),phone=process.argv[2]==='phone';
const exclusions=fs.readFileSync(path.join(root,'.vercelignore'),'utf8').split(/\r?\n/);
for(const excluded of ['tools/development-mcp','js/development-npc.js'])assert.ok(exclusions.includes(excluded),excluded+' stays off production');
for(const file of ['index.html','sw.js','asset-showroom.html',...fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js')&&f!=='development-npc.js').map(f=>'js/'+f)])assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/development-npc\.js|tools\/development-mcp/,file+' has no development preview boot/import/cache path');
fs.mkdirSync(path.join(root,'tests/shots'),{recursive:true});
(async()=>{
 const {Client}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js');
 const {StdioClientTransport}=await import('../tools/development-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js');
 const client=new Client({name:'preview-test',version:'1'});await client.connect(new StdioClientTransport({command:process.execPath,args:[path.join(root,'tools/development-mcp/dist/index.js')]}));
 const server=http.createServer((req,res)=>{const name=decodeURIComponent(req.url.split('?')[0]);const file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'content-type':({'.js':'text/javascript','.html':'text/html','.json':'application/json'})[path.extname(file)]||'application/octet-stream'});res.end(err?'':data);});}).listen(0,'127.0.0.1');
 await new Promise(r=>server.once('listening',r));
 const browser=await chromium.launch({...(process.env.VB_CHROMIUM_EXECUTABLE?{executablePath:process.env.VB_CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const base={id:'guard-1',name:'Nera',kind:'military',seed:42,occupation:'guard',location:'halden',placement:{x:1,y:2,z:3,yaw:0}};
  const result=await client.callTool({name:'generate_npc',arguments:base});assert.equal(result.structuredContent.ok,true);const def=result.structuredContent.data.definition;
  assert.deepEqual(def.integration.station,{name:'Nera',job:'guard',seed:42,x:1,y:2,z:3,yaw:0});
  const page=await browser.newPage({viewport:phone?{width:844,height:390}:{width:1200,height:720},hasTouch:phone}), errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/development-mcp/preview.html`);
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.visibleInstances==='0');const empty=await page.locator('canvas').screenshot();
  const showButton=async()=>{if(phone)await page.locator('#show').tap();else await page.locator('#show').click();};
  async function show(value){await page.locator('#definition').fill(JSON.stringify(value));await showButton();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('"ready": true'),null,{timeout:30000});return JSON.parse(await page.locator('#status').textContent());}
  const first=await show(def),second=await show(def);assert.equal(await page.locator('#stage').getAttribute('data-visible-instances'),'1');assert.deepEqual(first,second);assert.equal(first.name,'Nera');assert.ok(first.modules.includes('face'));
  await page.screenshot({path:path.join(root,'tests/shots/development-mcp-preview-'+(phone?'phone':'desktop')+'.png')});
  const tampered=structuredClone(def);tampered.integration.station.seed=43;await page.locator('#definition').fill(JSON.stringify(tampered));await showButton();assert.match(await page.locator('#status').textContent(),/Expected a matching/);await page.waitForFunction(()=>document.querySelector('#stage').dataset.visibleInstances==='0');assert.deepEqual(await page.locator('canvas').screenshot(),empty,'invalid input clears the previous figure');assert.deepEqual(errors,[]);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));assert.equal(await page.locator('#stage').getAttribute('data-disposed'),'true');assert.equal(await page.locator('#stage').getAttribute('data-visible-instances'),'0');assert.equal(await page.locator('canvas').count(),0);assert.deepEqual(errors,[]);
  // Serve the same entry document under a synthetic nonlocal origin inside
  // Playwright. No external request is sent; importing any module is a failure.
  const remote=await browser.newPage(),requested=[];
  await remote.route('http://nonlocal.invalid/**',async route=>{const url=new URL(route.request().url());if(url.pathname==='/tools/development-mcp/preview.html')return route.fulfill({status:200,contentType:'text/html',body:fs.readFileSync(path.join(root,'tools/development-mcp/preview.html'),'utf8')});if(url.pathname==='/favicon.ico')return route.fulfill({status:204,body:''});requested.push(url.pathname);return route.abort();});
  await remote.goto('http://nonlocal.invalid/tools/development-mcp/preview.html');
  await remote.getByText(/only on an explicit loopback host/).waitFor();assert.equal(await remote.locator('canvas').count(),0);assert.equal(await remote.locator('#show').isDisabled(),true);assert.deepEqual(requested,[]);
  await remote.close();
  console.log('PASS actual seeded preview 1 instance, invalid clears 0 and pixels, no nonlocal boot/import, production exclusions / '+(phone?'phone':'desktop'));
 }finally{await browser.close();server.close();await client.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
