// Forge Mini session: the characters being made, the scoped tools that change
// them, the core commands, and loading of skills. Used unchanged by the browser
// page, the Node runner and the MCP server.
import { createRegistry } from './registry.js';
import { validateContent } from '../../js/content-contracts.js';
import { FORMAT, VERSION, APPAREL, validateDefinition, validateSet, definitionSchema, toLook, toCharacter } from './schema.js';
import { assemblyCheck, triangleCeiling } from './assemble.js';
import { boundedJSON, toolInput, plain, MAX_CHARACTERS, MAX_PACKAGE_RECORDS } from './bounds.js';

export const PACKAGE_FORMAT = 'veyra-forge-content';

export function createForge({ catalog, readText, log = () => {} }) {
  const characters = new Map(), registry = createRegistry(), tools = new Map(), skills = new Map();
  const limit = triangleCeiling(catalog.castLooks);
  const ctx = { catalog, characters, registry, log, limit };

  // Full check of one person: fields, the set as a whole, and a real build with the game's code.
  function check(def, pool=characters) {
    const a = validateDefinition(def, { items: catalog.itemMap, taken: catalog.taken, factions: catalog.factions });
    if (!a.ok) return { ok: false, errors: a.errors, stage: 'fields' };
    if(catalog.taken.has(def.id))return {ok:false,errors:[{path:'id',msg:'Already belongs to base content'}],stage:'fields'};
    const protectedWear=Object.entries(def.wardrobe).filter(([slot,id])=>id&&id!=='none'&&!catalog.bySlot[slot]?.includes(id));
    if(protectedWear.length)return {ok:false,errors:protectedWear.map(([slot])=>({path:'wardrobe.'+slot,msg:'Not approved background apparel'})),stage:'fields'};
    const others = [...pool.values()].filter(c => c.def.id !== def.id).map(c => c.def);
    const s = validateSet([...others, def]);
    const mine = s.errors.filter(e => e.path.startsWith(`[${others.length}]`)).map(e => ({ ...e, path: e.path.replace(/^\[\d+\]\./, '') }));
    if (mine.length) return { ok: false, errors: mine, stage: 'set' };
    const b = assemblyCheck(def, catalog.itemMap, limit);
    return { ok: b.ok, errors: b.errors, stage: b.ok ? 'ok' : 'build', metrics: b.metrics };
  }
  ctx.check = check;

  // Scoped tools. A skill sees only the tools named in its manifest; the MCP server lists only the scope asked for.
  function tool(t) { tools.set(t.name, t); }
  tool({ name: 'asset_search', scope: 'core', description: 'Search the game\'s cast looks, wearable items and registered models.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' }, kind: { type: 'string', enum: ['look', 'item', 'model'] }, slot: { type: 'string', enum: APPAREL }, limit: { type: 'integer', minimum: 1, maximum: 40 } }, required: ['query'] },
    run: ({ query, kind, slot, limit }) => catalog.search(query, { kind, slot, limit }) });
  tool({ name: 'character_create', scope: 'character-designer', description: 'Add one original character proposal, never replace an existing ID. It is checked and built with the game\'s own character code.',
    inputSchema: { type: 'object', properties: { definition: {type:'object', description:'Manual draft; existing game definition/wardrobe validation applies. Named or hex colours.'}, source: { type: 'string',maxLength:128 } }, required: ['definition'] },
    run: ({ definition, source = 'manual' }) => {
      if(characters.size>=MAX_CHARACTERS||characters.has(definition?.id))return {ok:false,stage:'fields',errors:[{path:'id',msg:'Session full or existing ID; export/restart or use wardrobe tool'}]};
      const r = check(definition); if (r.ok) characters.set(definition.id, { def: structuredClone(definition), source, metrics: r.metrics }); return { id: definition?.id, ...r }; } });
  tool({ name: 'character_wardrobe', scope: 'character-designer', description: 'Change the worn items of a character already made. Use "none" to clear a slot.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' }, wardrobe: { type: 'object', properties: Object.fromEntries(APPAREL.map(s => [s, { type: 'string' }])) } }, required: ['id', 'wardrobe'] },
    run: ({ id, wardrobe }) => {
      const c = characters.get(id); if (!c) return { ok: false, errors: [{ path: 'id', msg: `no character "${id}"` }] };
      const def = { ...c.def, wardrobe: { ...c.def.wardrobe, ...wardrobe } }, r = check(def);
      if (r.ok) characters.set(id, { ...c, def, metrics: r.metrics }); return { id, ...r };
    } });
  tool({ name: 'validate_character', scope: 'core', description: 'Check one character, or every character when no id is given.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } } },
    run: ({ id } = {}) => {
      const list = id ? [characters.get(id)].filter(Boolean) : [...characters.values()];
      if (id && !list.length) return { ok: false, results: [], errors: [{ path: 'id', msg: `no character "${id}"` }] };
      const results = list.map(c => ({ id: c.def.id, ...check(c.def) })), set = validateSet(list.map(c => c.def));
      return { ok: results.every(r => r.ok) && set.ok, results, set: set.errors };
    } });
  tool({ name: 'export_package', scope: 'core', description: 'Return the content package for every valid character. Writes nothing.',
    inputSchema: { type: 'object', properties: { title: { type: 'string' } } },
    run: ({ title = 'Forge Mini characters' } = {}) => exportPackage(title) });

  // A shared content module (npc and dialogue records) that validates against the base content,
  // plus what the shared character shape does not hold yet: worn items, and the built look for checking.
  // Discovery and session tools, so another agent can see what is loaded and work with it.
  tool({ name: 'list_skills', scope: 'core', description: 'Skills loaded in this session, with their commands and tools.',
    inputSchema: { type: 'object', properties: {} },
    run: () => [...skills.values()].map(({ manifest: m }) => ({ id: m.id, title: m.title, summary: m.summary, commands: m.commands, tools: m.provides || [] })) });
  tool({ name: 'list_commands', scope: 'core', description: 'Every slash command with its usage and summary.',
    inputSchema: { type: 'object', properties: {} },
    run: () => registry.list().map(c => ({ name: c.name, usage: registry.usage(c.name), summary: c.summary, skill: c.skill || 'core' })) });
  tool({ name: 'character_list', scope: 'core', description: 'Characters in this session: id, name, role, species, source and whether they pass.',
    inputSchema: { type: 'object', properties: {} },
    run: () => [...characters.values()].map(c => ({ id: c.def.id, name: c.def.name, role: c.def.role, species: c.def.look.species, source: c.source, ok: check(c.def).ok })) });
  tool({ name: 'character_get', scope: 'core', description: 'One character: its draft, the shared character definition, the game look and its build measurements.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
    run: ({ id }) => { const c = characters.get(id); if (!c) return { ok: false, errors: [{ path: 'id', msg: `no character "${id}"` }] }; const r = check(c.def); return { ok: r.ok, errors: r.errors, draft: c.def, character: toCharacter(c.def), look: toLook(c.def), metrics: r.metrics, source: c.source }; } });
  tool({ name: 'import_package', scope: 'core', description: 'Load the characters of an exported Forge Mini package into this session and check each one.',
    inputSchema: { type: 'object', properties: { package: { type: 'object' } }, required: ['package'] },
    run: ({ package: pkg }) => importPackage(pkg) });

  // Rebuild drafts from a package: the module's npc and dialogue records plus its worn items.
  function importPackage(pkg) {
    const fail=msg=>({ok:false,results:[],errors:[{path:'package',msg}]});
    try{boundedJSON(pkg);}catch(e){return fail(e.message);}
    if(!plain(pkg)||pkg.format!==PACKAGE_FORMAT||pkg.version!==2||!plain(pkg.module)||!Array.isArray(pkg.module.records)||pkg.module.records.length>MAX_PACKAGE_RECORDS)return fail('not a bounded Forge Mini package');
    const records=pkg.module.records,npcs=records.filter(r=>r?.kind==='npc'),dialogues=records.filter(r=>r?.kind==='dialogue');
    if(!npcs.length||records.length!==2*npcs.length||dialogues.length!==npcs.length||characters.size+npcs.length>MAX_CHARACTERS)return fail('package must contain matching NPC and dialogue pairs within session limits');
    if(npcs.some(r=>!plain(r.data)||characters.has(r.id)||catalog.taken.has(r.id))||new Set(npcs.map(r=>r.id)).size!==npcs.length)return fail('existing or duplicate NPC ID');
    if(dialogues.some(r=>!npcs.some(n=>'npc:'+n.id===r.parent)||!Array.isArray(r.data?.lines))||new Set(dialogues.map(r=>r.parent)).size!==npcs.length)return fail('missing or duplicate ambient dialogue');
    if([pkg.worn,pkg.engine].some(x=>x!==undefined&&(!plain(x)||Object.keys(x).some(id=>!npcs.some(r=>r.id===id)))))return fail('orphan package metadata');
    let valid;try{valid=validateContent([...catalog.content,pkg.module]);}catch(e){return fail('invalid content module: '+e.message);}
    if(!valid.ok)return fail(valid.errors.slice(0,5).join('; '));
    const lines = Object.fromEntries(dialogues.map(r => [r.parent, r.data?.lines]));
    const staged=new Map(characters);
    const results = npcs.map(r => {
      const d = r.data, w = d.wardrobe || {}, col = w.colors || {}, accent = ['scarf', 'sash', 'vest', 'apron', 'poncho'].find(a => col[a]) || 'none';
      const def = { id: r.id, name: d.identity?.name, role: d.identity?.role || 'resident', faction: d.identity?.faction?.replace(/^faction:/, '') || 'none',
        look: { species: d.body?.species || 'human', skin: d.face?.skin, hair: d.face?.hair, hairStyle: d.face?.hairStyle ?? 0, coat: col.coat, coat2: col.coat2, trousers: col.trousers, hat: w.hat || 'none',
          ...(col.hatColor && { hatColor: col.hatColor }), accent, ...(accent !== 'none' && { accentColor: col[accent] }), height: d.body?.height ?? 1.8, build: d.body?.build ?? 1,
          ...Object.fromEntries(['robe', 'tails', 'pouches'].filter(k => w.parts?.[k]).map(k => [k, true])), ...Object.fromEntries(['beard', 'stern'].filter(k => d.face?.[k]).map(k => [k, true])) },
        wardrobe: { ...Object.fromEntries(APPAREL.map(s => [s, 'none'])), ...(pkg.worn?.[r.id] || {}) }, lines: lines['npc:' + r.id] || ['...'] };
      const c = check(def,staged); if (c.ok) staged.set(def.id, { def, source: String(pkg.engine?.[r.id]?.source || 'import').slice(0,128), metrics: c.metrics });
      return { id: r.id, ok: c.ok, errors: c.errors };
    });
    const ok=results.every(r=>r.ok);if(ok)for(const [id,value] of staged)if(!characters.has(id))characters.set(id,value);
    return {ok,results};
  }
  ctx.importPackage = importPackage;

  function exportPackage(title, provenance = {}) {
    const list = [...characters.values()], results = list.map(c => ({ c, r: check(c.def) })), bad = results.filter(x => !x.r.ok);
    if (bad.length) return { ok: false, errors: bad.map(x => ({ path: x.c.def.id, msg: x.r.errors.map(e => `${e.path} ${e.msg}`).join('; ') })) };
    if (!list.length) return { ok: false, errors: [{ path: '', msg: 'no characters yet' }] };
    const id = 'forge-' + (String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'characters');
    const module = { format: 1, id, version: '1.0.0', title: String(title).slice(0, 200), records: list.flatMap(({ def }) => [
      { kind: 'npc', id: def.id, name: def.name, tags: ['forge-mini'], data: toCharacter(def) },
      { kind: 'dialogue', id: def.id + '-ambient', name: def.name + ' ambient lines', parent: 'npc:' + def.id, data: { lines: def.lines } }]) };
    const v = validateContent([...catalog.content, module]);
    if (!v.ok) return { ok: false, errors: v.errors.map(msg => ({ path: 'content', msg })) };
    return { ok: true, package: { format: PACKAGE_FORMAT, version: 2, draft: { format: FORMAT, version: VERSION }, created: new Date().toISOString(), provenance: { tool: 'forge-mini', ...provenance }, module,
      worn: Object.fromEntries(list.map(({ def }) => [def.id, Object.fromEntries(Object.entries(def.wardrobe).filter(([, v]) => v && v !== 'none'))])),
      engine: Object.fromEntries(results.map(({ c, r }) => [c.def.id, { source: c.source, look: toLook(c.def), metrics: r.metrics }])) } };
  }
  ctx.exportPackage = exportPackage;

  const callTool = async (name, input, scopes, request={}) => {
    const t = tools.get(name); if (!t) throw new Error(`no tool ${name}`);
    if (scopes && !scopes.includes(t.scope)) throw new Error(`tool ${name} is outside this scope`);
    if(request.signal?.aborted)throw new DOMException('Tool cancelled','AbortError');
    return t.run(toolInput(t.inputSchema,input??{}),request);
  };
  const toolsFor = scopes => [...tools.values()].filter(t => !scopes || scopes.includes(t.scope)).map(({ name, description, inputSchema }) => ({ name, description, inputSchema:{...inputSchema,additionalProperties:false} }));
  Object.assign(ctx, { callTool, toolsFor });

  // ---------------------------------------------------------------- core commands
  registry.register({ name: 'help', summary: 'List commands, or show how to use one.', args: [{ name: 'command', type: 'text' }],
    run: (_, { command }) => {
      if (command) { const c = registry.get(command.replace(/^\//, '')); if (!c) return { text: `No /${command} command.` }; return { text: `${registry.usage(c.name)}\n${c.summary}` + (c.skill ? `\nFrom the ${c.skill} skill.` : '') }; }
      return { text: registry.list().map(c => `${registry.usage(c.name)}  ${c.summary}`).join('\n') + (skills.size ? '' : '\nNo skill loaded yet.') };
    } });
  registry.register({ name: 'asset search', summary: 'Find cast looks, wearable items and models the game already has.', args: [{ name: 'query', type: 'text' }],
    flags: [{ name: 'kind', type: 'enum', values: ['look', 'item', 'model'] }, { name: 'slot', type: 'enum', values: APPAREL }],
    run: async (_, a) => { const hits = await callTool('asset_search', { query: a.query || '', kind: a.kind, slot: a.slot, limit: 15 }); return { text: hits.length ? hits.map(h => `${h.kind.padEnd(5)} ${h.id}${h.slot ? ' (' + h.slot + ')' : ''}  ${h.title}`).join('\n') : 'Nothing matches.', hits }; } });
  registry.register({ name: 'validate', summary: 'Check characters against the schema, each other and the game\'s builder.', args: [{ name: 'id', type: 'string' }],
    run: async (_, { id }) => { const r = await callTool('validate_character', { id }); const lines = r.results.map(x => `${x.ok ? 'ok  ' : 'FAIL'} ${x.id}${x.metrics ? `  ${x.metrics.triangles} triangles, ${x.metrics.equipment} items` : ''}${x.ok ? '' : '  ' + x.errors.map(e => `${e.path}: ${e.msg}`).join('; ')}`);
      return { text: (lines.join('\n') || 'No characters yet.') + (r.set?.length ? '\n' + r.set.map(e => `set ${e.path}: ${e.msg}`).join('\n') : ''), result: r }; } });
  registry.register({ name: 'preview', summary: 'Show a character in the 3D view.', args: [{ name: 'id', type: 'string', required: true }],
    run: (c, { id }) => { const ch = characters.get(id); if (!ch) return { text: `No character "${id}".` }; c.preview?.(ch.def); return { text: `Showing ${ch.def.name}.`, preview: id }; } });
  registry.register({ name: 'export', summary: 'Save every valid character as one content package.', args: [{ name: 'title', type: 'text' }],
    run: (c, { title }) => { const r = exportPackage(title || 'Forge Mini characters', c.provenance || {}); if (!r.ok) return { text: 'Not exported. Fix these first:\n' + r.errors.map(e => `${e.path}: ${e.msg}`).join('\n'), result: r };
      c.save?.(r.package); return { text: `Package ready: content module ${r.package.module.id} with ${Object.keys(r.package.worn).length} characters, checked against the shared base content.`, result: r }; } });

  // ---------------------------------------------------------------- skills
  // A skill is a folder with skill.json and an entry module. It registers its own commands and may call only the tools it names.
  async function loadSkill(dir, importer = p => import(p)) {
    const manifest = JSON.parse(await readText(dir + '/skill.json'));
    const prompt = manifest.prompt ? await readText(dir + '/' + manifest.prompt) : '';
    const scopes = ['core', manifest.id];
    const allowed = manifest.tools || [];
    const scoped = { ...ctx, prompt, manifest, callTool: (n, i) => { if (!allowed.includes(n)) throw new Error(`skill ${manifest.id} may not use ${n}`); return callTool(n, i, scopes); }, toolsFor: () => toolsFor(scopes).filter(t => allowed.includes(t.name)) };
    const mod = await importer(dir + '/' + manifest.entry);
    // A skill may add tools of its own; they carry the skill's scope, so only that scope lists them.
    const addTool = t => { tool({ ...t, scope: manifest.id }); allowed.includes(t.name) || allowed.push(t.name); (manifest.provides ||= []).push(t.name); };
    const unregister = mod.activate(scoped, c => registry.register({ ...c, skill: manifest.id }), addTool);
    skills.set(manifest.id, { manifest, unregister });
    return manifest;
  }
  return { ...ctx, skills, loadSkill, exportPackage, run: (line, extra = {}) => registry.run(line, Object.assign(ctx, extra)) };
}
