// Node check for Forge Mini (no browser, no model): commands, schema, the
// game's builder, scoped tools, the skill loop and export.
// The "model" here is a scripted test double so the loop can be checked offline.
// It is never a stand-in for the real local-model demonstration.
// node tests/forge-mini.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { openForge } from '../forge-mini/node-host.mjs';
const { createModelAdapter } = await import('../forge-mini/js/adapter.js');
const { validateDefinition, toLook, fromLook } = await import('../forge-mini/js/schema.js');
const { LOOKS } = await import('../js/people.js');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };

const f = await openForge();
const help = (await f.run('/help')).text;
for (const c of ['help', 'asset search', 'character create', 'character wardrobe', 'validate', 'preview', 'export']) ok(help.includes('/' + c), `/help lists /${c}`);
ok(f.registry.complete('/ch').length === 2, 'typing /ch suggests the two character commands');
let threw = ''; try { f.registry.parse('/character create x --count two'); } catch (e) { threw = e.message; } ok(/whole number/.test(threw), 'typed flags reject a count that is not a number');

const core = await openForge({ skill: false });
ok(!(await core.run('/help')).text.includes('/character create'), 'without the skill, character commands are absent');
ok(core.toolsFor(['core']).every(t => !['character_create', 'character_wardrobe', 'character_from_look', 'character_generate'].includes(t.name)), 'core scope lists no tools that make or change characters');
threw = ''; try { await core.callTool('character_create', { definition: {} }, ['core']); } catch (e) { threw = e.message; } ok(/outside this scope/.test(threw), 'a tool outside the scope is refused');

ok((await f.run('/asset search goggles')).hits.length > 0, '/asset search finds existing goggles');
const items = f.catalog.itemMap, head = f.catalog.bySlot.head[0], coat = f.catalog.bySlot.coat[0];
// Every cast look in the game round-trips through the definition and still builds.
let built = 0; for (const [id, l] of Object.entries(LOOKS)) if (!l.hero) { const d = fromLook('cast-' + id.replace(/[^a-z0-9]+/g, '-'), l, { name: 'Test ' + id }); if (validateDefinition(d, { items }).ok) built++; }
ok(built === Object.values(LOOKS).filter(l => !l.hero).length, `all ${built} cast looks convert to valid definitions`);
ok(f.limit > 2000, `triangle ceiling comes from the cast (${f.limit})`);

const def = { id: 'test-vell-aramo', name: 'Vell Aramo', role: 'cargo weigher', faction: 'none', look: { species: 'finned', skin: '#6f98a0', hair: '#222222', hairStyle: 2, coat: '#3a5a7a', coat2: '#d9a441', trousers: '#333340', hat: 'cap', hatColor: '#8a4a32', accent: 'scarf', accentColor: '#c4562a', height: 1.7, build: 0.95, pouches: true },
  wardrobe: { head, visor: 'none', neck: 'none', coat, hands: 'none', legs: 'none', boots: 'none', back: 'none' }, lines: ['Weight first, questions after.'] };
let r = await f.callTool('character_create', { definition: def });
ok(r.ok && r.metrics.equipment === 2, 'a valid definition builds with the game code and fits two items');
ok(toLook(def).fin === undefined && toLook(def).scarf === 0xc4562a, 'accent colour becomes the game garment field');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-two', name: 'Corran Vell' } });
ok(!r.ok && r.errors.some(e => e.path === 'name'), 'franchise names are refused');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-three', name: 'Other Name' } });
ok(!r.ok && r.stage === 'set', 'a second person who reads as the same figure is refused');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-four', name: 'Fourth', wardrobe: { ...def.wardrobe, head: coat } } });
ok(!r.ok && /worn on coat/.test(r.errors[0].msg), 'an item in the wrong slot is refused');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-named', name: 'Test Named', look: { ...def.look, species: 'horned', skin: 'deep', hair: 'silver', coat: 'oxblood', coat2: 'bone', trousers: 'charcoal', hatColor: 'rust', accentColor: 'teal' } } });
ok(r.ok && toLook(f.characters.get('test-named').def).skin === 0x7d5648 && toLook(f.characters.get('test-named').def).coat === 0x6b1f24, 'named colours resolve to the cast palette');
r = await f.run('/character wardrobe test-vell-aramo head=none'); ok(f.characters.get('test-vell-aramo').def.wardrobe.head === 'none', '/character wardrobe clears a slot');

// Skill loop with a scripted test double speaking Ollama's /api/chat.
const people = [0, 1, 2].map(i => ({ name: 'Test Person ' + 'ABC'[i], role: 'porter', concept: 'a porter', species: ['human', 'horned', 'crested'][i], hat: 'cap', accent: 'scarf', coat: 'teal' }));
let n = 0; const replies = [{ people }, ...people.map((p, i) => ({ ...def, id: 'test-person-' + 'abc'[i], name: p.name, look: { ...def.look, species: ['human', 'horned', 'crested'][i], coat: ['#aa2222', '#22aa22', '#2222aa'][i] } }))];
replies.splice(2, 0, { ...replies[2], lines: [] }); // person B first fails validation, then is repaired
const fakeFetch = async (url, o) => { const body = JSON.parse(o.body); ok(url.endsWith('/api/chat') && body.format && body.options.num_ctx === 4096, 'adapter sends a schema and context size to /api/chat') || 0; return { ok: true, json: async () => ({ message: { content: JSON.stringify(replies[n++]) }, prompt_eval_count: 900, eval_count: 200 }) }; };
const model = createModelAdapter({ fetchImpl: fakeFetch });
r = await f.run('/character create three porters --count 3', { model });
const m = r.report.metrics;
ok(m.valid === 3 && m.repairs === 1 && m.validationFailures === 1 && m.calls === 5, 'skill loop makes 3, repairs one failure, counts every call');
ok(m.promptTokens === 4500 && m.contextShare === +(1100 / 4096).toFixed(3), 'token use and context share are measured');
const e = await f.run('/export test');
ok(e.result.ok && e.result.package.module.records.filter(r => r.kind === 'npc').length === f.characters.size && Object.values(e.result.package.engine).every(c => c.metrics.triangles > 0), 'export writes a shared content module with every valid character');
const { validateContent } = await import('../js/content-contracts.js');
ok(validateContent([...f.catalog.content, e.result.package.module]).ok, 'the exported module validates with the shared base content');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-five', name: 'Test Five', faction: 'nobody', look: { ...def.look, species: 'automaton' } } });
ok(!r.ok && r.errors.some(x => x.path === 'faction'), 'a faction the shared content lacks is refused');
// Tools for other agents: discovery, a skill's own tools, and a package round trip.
ok(['list_skills', 'list_commands', 'character_list', 'character_get', 'import_package'].every(n => f.toolsFor(['core']).some(t => t.name === n)), 'core scope lists the discovery and session tools');
ok(f.toolsFor(['core', 'character-designer']).some(t => t.name === 'character_generate') && !f.toolsFor(['core']).some(t => t.name === 'character_generate'), 'skill tools appear only in the skill scope');
r = await f.callTool('character_from_look', { look: 'mara', name: 'Dessa Korm' }, ['core', 'character-designer']); ok(r.ok, 'character_from_look copies a cast look');
const again = await openForge(), imp = await again.callTool('import_package', { package: e.result.package });
ok(imp.ok && imp.results.length === Object.keys(e.result.package.worn).length, 'an exported package imports back and passes');
const ex = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../forge-mini/examples/squadron-ten.package.json', import.meta.url), 'utf8'));
ok((await again.callTool('import_package', { package: ex })).results.filter(x => x.ok).length === 10, 'the ten generated squadron characters still pass');

// Local endpoint fail-closed, redirect/credentials/response limits, both
// chat and model discovery timeouts/cancellation using injected test transport.
for(const base of ['https://example.invalid','http://127.0.0.1.example.invalid','http://user:pw@localhost:11434','http://localhost:11434/v1','http://localhost:11434/?q=1','file:///tmp/model']){
  let rejected=false;try{createModelAdapter({base});}catch{rejected=true;}ok(rejected,'refuses non-local/ambiguous endpoint '+base);
}
let requestOptions;
const redirect=createModelAdapter({fetchImpl:async(u,o)=>{requestOptions=o;return {ok:true,redirected:true,url:'https://example.invalid',json:async()=>({})};}});
threw='';try{await redirect.chat([{role:'user',content:'hello'}]);}catch(e){threw=e.message;}ok(/redirect/i.test(threw)&&requestOptions.redirect==='error'&&requestOptions.credentials==='omit','redirect and credentials refused');
const tooBig=createModelAdapter({fetchImpl:async()=>({ok:true,json:async()=>({message:{content:'x'.repeat(600000)}})})});
threw='';try{await tooBig.chat([{role:'user',content:'hello'}]);}catch(e){threw=e.message;}ok(/byte limit/.test(threw),'oversized response rejected');
let neverCalls=0;const slow=createModelAdapter({timeoutMs:20,fetchImpl:async()=>{neverCalls++;return new Promise(()=>{});}});
threw='';try{await slow.chat([{role:'user',content:'hello'}]);}catch(e){threw=e.name;}ok(threw==='AbortError'&&(await slow.models()).length===0&&neverCalls===2,'chat and GET model discovery both time out even if test transport ignores signal');
const aborted=new AbortController();aborted.abort();try{await slow.chat([{role:'user',content:'hello'}],{signal:aborted.signal});}catch{}ok(neverCalls===2,'pre-cancelled model request sends nothing');

// No overwrite or partial import. The canonical content module and authored
// example remain unchanged; malformed package leaves no partially made NPCs.
const savedCount=f.characters.size,oldDef=JSON.stringify(f.characters.get(def.id).def);
r=await f.callTool('character_create',{definition:{...def,name:'Replacement'}});ok(!r.ok&&f.characters.size===savedCount&&JSON.stringify(f.characters.get(def.id).def)===oldDef,'existing session ID cannot be overwritten');
r=await f.callTool('character_create',{definition:{...def,id:'mara',name:'Fresh Original'}});ok(!r.ok&&f.characters.size===savedCount,'base content ID cannot be overwritten');
const atomic=await openForge(),broken=structuredClone(e.result.package),ids=broken.module.records.filter(r=>r.kind==='npc').map(r=>r.id);
broken.worn[ids[1]]={head:coat};
r=await atomic.callTool('import_package',{package:broken});ok(!r.ok&&atomic.characters.size===0,'failed later wardrobe validation leaves no earlier NPC imports');
r=await atomic.callTool('import_package',{package:e.result.package});ok(r.ok&&atomic.characters.size===ids.length,'valid package atomically imports every NPC');
r=await atomic.callTool('import_package',{package:e.result.package});ok(!r.ok&&atomic.characters.size===ids.length,'re-import refuses duplicate IDs without partial mutation');
for(const input of [{query:'x',limit:41},{query:'x',extra:true},{query:7},{query:'x'.repeat(5000)}]){
 threw='';try{await f.callTool('asset_search',input);}catch(e){threw=e.message;}ok(!!threw,'MCP tool argument type/key/size/range bound');
}

// Owned-body cleanup, shared geometry remains live and exact triangle metrics
// stable across repeated previews/replacements. No broad geometry disposal.
const {assemble,measure,disposeForgeRig}=await import('../forge-mini/js/assemble.js');
const clothed={...def,look:{...def.look,robe:true}},a=assemble(clothed,items),b=assemble(clothed,items),metrics=measure(a);
let shared=0,owned=0,ownedCount=0;const sharedGeo=a.userData.j.head.children[0].geometry,hip=a.userData.j.hips.children[0].geometry;
sharedGeo.addEventListener('dispose',()=>shared++);hip.addEventListener('dispose',()=>shared++);
for(const e of Object.values(a.userData.equipment))for(const g of e.groups)g.traverse(m=>{if(m.isMesh){ownedCount++;m.geometry.addEventListener('dispose',()=>owned++);}});
ok(!a.userData.cloth&&a.userData.j.head.children[0].geometry===b.userData.j.head.children[0].geometry&&hip===b.userData.j.hips.children[0].geometry&&ownedCount>0,'actual background NPC shares immutable head and hips, owns equipment overlays');
disposeForgeRig(a);disposeForgeRig(a);ok(shared===0&&owned===ownedCount&&!a.userData.equipment&&JSON.stringify(measure(b))===JSON.stringify(metrics),'idempotent NPC release frees only owned equipment, other shared rig unchanged');
for(let i=0;i<12;i++){const g=assemble(clothed,items);ok(JSON.stringify(measure(g))===JSON.stringify(metrics),'repeat preview stable geometry '+i);disposeForgeRig(g);}
disposeForgeRig(b);
const {makePerson}=await import('../js/people.js'),heroA=makePerson(LOOKS.hero),heroB=makePerson(LOOKS.hero);
const clothA=heroA.userData.j.hips.children[0].geometry,clothB=heroB.userData.j.hips.children[0].geometry;let clothDrops=0,otherDrops=0;
clothA.addEventListener('dispose',()=>clothDrops++);clothB.addEventListener('dispose',()=>otherDrops++);
ok(!!heroA.userData.cloth&&clothA!==clothB,'authored hero has genuine private animated cloth clone');
disposeForgeRig(heroA);disposeForgeRig(heroA);ok(clothDrops===1&&otherDrops===0,'owned cloth releases once without disposing other rig');disposeForgeRig(heroB);

// Actual stdio JSON-RPC server boundary, not a mocked tool dispatcher.
const {spawn}=await import('node:child_process'),{createInterface}=await import('node:readline'),{createServer}=await import('node:http');
const child=spawn(process.execPath,['forge-mini/mcp-server.mjs','--scope','core,character-designer'],{stdio:['pipe','pipe','pipe']});
const pending=[],buffer=[];let stderr='';child.stderr.on('data',s=>stderr+=s);createInterface({input:child.stdout}).on('line',line=>{const q=JSON.parse(line),i=pending.findIndex(w=>w.id===q.id);if(i<0)buffer.push(q);else{const w=pending.splice(i,1)[0];clearTimeout(w.t);w.resolve(q);}});
const wait=id=>new Promise((resolve,reject)=>{const i=buffer.findIndex(q=>q.id===id);if(i>=0)return resolve(buffer.splice(i,1)[0]);const w={id,resolve};w.t=setTimeout(()=>reject(new Error('stdio request timed out '+id+' '+stderr)),15000);pending.push(w);});
const send=(id,method,params={})=>{child.stdin.write(JSON.stringify({jsonrpc:'2.0',...(id!==undefined&&{id}),method,params})+'\n');return id===undefined?Promise.resolve():wait(id);};
let server;
try{
 ok((await send(1,'initialize',{protocolVersion:'2025-06-18'})).result.serverInfo.name==='forge-mini','actual stdio initialization');
 ok((await send(2,'tools/list')).result.tools.some(t=>t.name==='character_generate'&&t.inputSchema.additionalProperties===false),'actual stdio lists scoped bounded tools');
 ok((await send(3,'tools/call',{name:'asset_search',arguments:{query:'x',limit:1000}})).error.code===-32602,'actual stdio refuses malformed tool input');
 child.stdin.write('x'.repeat(300000)+'\n');ok((await wait(null)).error.code===-32700&&!!(await send(4,'ping')).result,'oversized actual line discarded; framing recovers');
 ok((await send(5,'tools/call',{name:'character_generate',arguments:{instruction:'one porter',base:'https://example.invalid'}})).error.code===-32602,'actual stdio refuses external model URL');
 let called;const received=new Promise(r=>called=r);server=createServer((req,res)=>{req.resume();called();});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const work=send(6,'tools/call',{name:'character_generate',arguments:{instruction:'one porter',base}});
 await Promise.race([received,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Local fixture request missing')),5000))]);
 ok((await send(7,'tools/call',{name:'character_list'})).error.code===-32000,'actual stdio rejects overlapping tool request');
 await send(undefined,'notifications/cancelled',{requestId:6});ok((await work).error.code===-32800&&!!(await send(8,'ping')).result,'actual stdio cancels in-flight local request then remains responsive');
}finally{server?.closeAllConnections();server?.close();child.stdin.end();child.kill();}
process.exit(bad ? 1 : 0);
