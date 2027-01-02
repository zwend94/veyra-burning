// Forge Mini session: the characters being made, the scoped tools that change
// them, the core commands, and loading of skills. Used unchanged by the browser
// page, the Node runner and the MCP server.
import { createRegistry } from './registry.js';
import { validateContent } from '../../js/content-contracts.js';
import { FORMAT, VERSION, APPAREL, validateDefinition, validateSet, definitionSchema, toLook, toCharacter } from './schema.js';
import { assemblyCheck, triangleCeiling } from './assemble.js';

export const PACKAGE_FORMAT = 'veyra-forge-content';

export function createForge({ catalog, readText, log = () => {} }) {
  const characters = new Map(), registry = createRegistry(), tools = new Map(), skills = new Map();
  const limit = triangleCeiling(catalog.castLooks);
  const ctx = { catalog, characters, registry, log, limit };

  // Full check of one person: fields, the set as a whole, and a real build with the game's code.
  function check(def) {
    const a = validateDefinition(def, { items: catalog.itemMap, taken: catalog.taken, factions: catalog.factions });
    if (!a.ok) return { ok: false, errors: a.errors, stage: 'fields' };
    const others = [...characters.values()].filter(c => c.def.id !== def.id).map(c => c.def);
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
  tool({ name: 'character_create', scope: 'character-designer', description: 'Add or replace one character definition. It is checked and built with the game\'s own character code.',
    inputSchema: { type: 'object', properties: { definition: definitionSchema(catalog.bySlot, catalog.factions), source: { type: 'string' } }, required: ['definition'] },
    run: ({ definition, source = 'manual' }) => { const r = check(definition); if (r.ok) characters.set(definition.id, { def: definition, source, metrics: r.metrics }); return { id: definition?.id, ...r }; } });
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

  const callTool = async (name, input, scopes) => {
    const t = tools.get(name); if (!t) throw new Error(`no tool ${name}`);
    if (scopes && !scopes.includes(t.scope)) throw new Error(`tool ${name} is outside this scope`);
    return t.run(input || {});
  };
  const toolsFor = scopes => [...tools.values()].filter(t => !scopes || scopes.includes(t.scope)).map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));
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
    const unregister = mod.activate(scoped, c => registry.register({ ...c, skill: manifest.id }));
    skills.set(manifest.id, { manifest, unregister });
    return manifest;
  }
  return { ...ctx, skills, loadSkill, exportPackage, run: (line, extra = {}) => registry.run(line, Object.assign(ctx, extra)) };
}
