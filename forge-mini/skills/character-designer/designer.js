// Character Designer skill. Loaded on its own by Forge Mini: it adds
// /character create and /character wardrobe and uses only the tools named in
// skill.json. The model writes definitions; the game's code checks and builds them.
import { definitionSchema, SPECIES, HATS, ACCENTS, CLOTH, APPAREL, colorOf, colorDistance } from '../../js/schema.js';

// One first try and up to two repairs per person.
export const ATTEMPTS = 3;
const stripJson = t => { const s = String(t).replace(/^```(?:json)?\s*|\s*```$/g, '').trim(); return JSON.parse(s); };
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'person';

const planAsk = (instruction, count) => `Instruction: ${instruction}\nList exactly ${count} different people for this. Give each a new original name, a role, a one-line concept, and a silhouette: species, hat, accent and coat colour. No two people may share the same species, hat and accent.`;

export function planSchema(count) {
  return { type: 'object', additionalProperties: false, required: ['people'], properties: { people: { type: 'array', minItems: count, maxItems: count,
    items: { type: 'object', additionalProperties: false, required: ['name', 'role', 'concept', 'species', 'hat', 'accent', 'coat'], properties: { name: { type: 'string', minLength: 2, maxLength: 40 }, role: { type: 'string', minLength: 2, maxLength: 40 }, concept: { type: 'string', minLength: 4, maxLength: 160 },
      species: { type: 'string', enum: SPECIES }, hat: { type: 'string', enum: HATS }, accent: { type: 'string', enum: ACCENTS }, coat: { type: 'string', enum: Object.keys(CLOTH) } } } } } };
}

// People in a plan who would be built as the same figure: same species, hat and accent, and the same coat.
export function planClashes(people, taken = new Set()) {
  const out = [];
  people.forEach(p => { if (taken.has(String(p.name).trim().toLowerCase())) out.push(`${p.name} is already a game character's name`); });
  people.forEach((p, i) => { for (let j = 0; j < i; j++) { const q = people[j]; if (slug(p.name) === slug(q.name)) out.push(`${p.name} has the same name as person ${j + 1}`); else if (p.species === q.species && p.hat === q.hat && (p.accent === q.accent || colorDistance(colorOf('coat', p.coat) || '#000000', colorOf('coat', q.coat) || '#000000') < 40)) out.push(`${p.name} matches ${q.name} (${q.species}, hat ${q.hat}, accent ${q.accent}, coat ${q.coat})`); } });
  return out;
}

// One instruction -> count checked characters. Records every model call.
export async function generate(ctx, instruction, count, { seed = 1, signal, onProgress = () => {} } = {}) {
  if(typeof instruction!=='string'||!instruction.trim()||instruction.length>4096||!Number.isInteger(count)||count<1||count>12||!Number.isSafeInteger(seed))throw new Error('Invalid bounded generation request');
  if(ctx.characters.size+count>64)throw new Error('Session full; export before generating more');
  const deadline=AbortSignal.timeout(600000);signal=signal?AbortSignal.any([signal,deadline]):deadline;
  signal.throwIfAborted();
  const model = ctx.model; if (!model) throw new Error('No local model is set. Start Ollama or another local server and choose it in Model settings.');
  const calls = [], made = [], failures = [], t0 = performance.now(), system = { role: 'system', content: ctx.prompt };
  const ask = async (kind, messages, schema, n) => {
    signal.throwIfAborted();if(calls.length>=39||calls.reduce((a,c)=>a+(c.promptTokens||0)+(c.outputTokens||0),0)>100000)throw new Error('Generation budget exhausted');
    const r = await model.chat(messages, { schema, seed: seed + n, signal });signal.throwIfAborted();
    const call = { kind, ms: r.ms, promptTokens: r.promptTokens, outputTokens: r.outputTokens, parsed: false };
    calls.push(call);
    try { const v = stripJson(r.text); call.parsed = true; return v; } catch { call.error = 'reply was not JSON'; return null; }
  };
  onProgress({ step: 'plan' });
  const plan = await ask('plan', [system, { role: 'user', content: planAsk(instruction, count) }], planSchema(count), 0);
  let people = Array.isArray(plan?.people) ? plan.people.slice(0, count) : [], planMsgs = [system, { role: 'user', content: planAsk(instruction, count) }];
  // The model sets each person's silhouette in the plan, where it can see all of them at once; clashes go back to it twice at most.
  for (let k = 0, clashes = planClashes(people, ctx.catalog.taken); clashes.length && k < 2; k++, clashes = planClashes(people, ctx.catalog.taken)) {
    failures.push({ stage: 'plan-set', msg: clashes.join('; ') });
    onProgress({ step: 'plan', attempt: k + 1 });
    planMsgs = [...planMsgs, { role: 'assistant', content: JSON.stringify({ people }) }, { role: 'user', content: 'Some people would look the same:\n' + clashes.join('\n') + '\nGive every person a different species, hat, accent or coat, and send the whole list again.' }];
    const again = await ask('plan-repair', planMsgs, planSchema(count), 100 + k);
    if (Array.isArray(again?.people) && again.people.length >= people.length) people = again.people.slice(0, count);
  }
  if (people.length < count) failures.push({ stage: 'plan', msg: `plan gave ${people.length} of ${count} people` });
  const schema = definitionSchema(ctx.catalog.bySlot, ctx.catalog.factions), brief = ctx.catalog.wardrobeBrief(6);
  for (let i = 0; i < people.length; i++) {
    const p = people[i], before = made.map(d => `${d.name} (${d.look.species}, coats ${d.look.coat} and ${d.look.coat2}, hat ${d.look.hat}, accent ${d.look.accent})`).join('; ') || 'none yet';
    // An id already in the session gets a number, so a repeated name is caught as a repeat, not saved over the first person.
    const repeat = made.some(d => slug(d.name) === slug(p.name)) || ctx.catalog.taken.has(String(p.name).trim().toLowerCase()), used = made.map(d => d.name).join(', ');
    let id = slug(p.name); if (ctx.characters.has(id)) id = `${id}-${i + 1}`;
    const user = `Instruction: ${instruction}\nPerson ${i + 1} of ${people.length}: ${p.name}, ${p.role}. ${p.concept} Silhouette: ${p.species}, hat ${p.hat}, accent ${p.accent}, coat ${p.coat}.\nAlready made: ${before}\nWorn items you may pick, up to two, by slot:\n${brief}\n${repeat ? `The name ${p.name} is already used. Invent a new original name for this person${used ? `, not ${used}` : ''}.\n` : ''}Write this person's definition. Use id "${id}".`;
    // The silhouette the plan chose is fixed for this person's definition.
    const own = structuredClone(schema), L = own.properties.look.properties;
    // A short list of worn items instead of every slot: the grammar then holds a small model to two.
    delete own.properties.wardrobe; own.required = own.required.map(k => k === 'wardrobe' ? 'worn' : k);
    own.properties.worn = { type: 'array', maxItems: 2, items: { type: 'string', enum: Object.values(ctx.catalog.bySlot).flat() } };
    // When the checks say this person looks like someone else, the repair may change the silhouette too.
    const loose = structuredClone(own); Object.assign(loose.properties.look.properties, Object.fromEntries(['species', 'hat', 'accent', 'coat'].map(k => [k, schema.properties.look.properties[k]])));
    for (const k of ['species', 'hat', 'accent', 'coat']) if (L[k].enum.includes(p[k])) L[k] = { type: 'string', enum: [p[k]] };
    let msgs = [system, { role: 'user', content: user }], result = null;
    for (let attempt = 0; attempt < ATTEMPTS && !result?.ok; attempt++) {
      onProgress({ step: 'person', index: i + 1, of: people.length, attempt });
      const def = await ask(attempt ? 'repair' : 'person', msgs, result?.stage === 'set' ? loose : own, 1 + i * 3 + attempt);
      const call = calls[calls.length - 1];
      if (!def) { failures.push({ stage: 'parse', person: p.name, attempt, msg: call.error }); continue; }
      if (def.id !== id && ctx.characters.has(def.id)) def.id = id; // never save over someone already made
      if (Array.isArray(def.worn)) { const w = Object.fromEntries(APPAREL.map(s => [s, 'none'])); for (const it of def.worn) { const slot = ctx.catalog.itemMap[it]?.slot; if (slot && w[slot] === 'none') w[slot] = it; } delete def.worn; def.wardrobe = w; }
      signal.throwIfAborted();result = await ctx.callTool('character_create', { definition: def, source: `model:${model.info.model}` });
      call.tool = { name: 'character_create', ok: result.ok, stage: result.stage };
      if (!result.ok) {
        failures.push({ stage: result.stage, person: p.name, attempt, errors: result.errors });
        const clash = result.errors.map(e => e.clash && ctx.characters.get(e.clash)?.def).find(Boolean);
        const names = result.errors.some(e => e.path === 'name') ? `\nInvent a new original name, not one of: ${made.map(d => d.name).join(', ')}.` : '';
        const hint = names + (clash ? `\nChange the species, hat or accent so this person does not match ${clash.name} (${clash.look.species}, hat ${clash.look.hat}, accent ${clash.look.accent}), or use coat and coat2 colours far from ${clash.look.coat} and ${clash.look.coat2}.` : '');
        msgs = [...msgs, { role: 'assistant', content: JSON.stringify(def) }, { role: 'user', content: 'That did not pass the game checks:\n' + result.errors.map(e => `${e.path}: ${e.msg}`).join('\n') + hint + '\nSend the corrected definition.' }];
      } else made.push(def);
    }
  }
  const sum = k => calls.reduce((n, c) => n + (c[k] || 0), 0), toolCalls = calls.filter(c => c.tool);
  return {
    instruction, requested: count, made: made.map(d => d.id), failures, calls,
    metrics: {
      model: model.info, totalMs: Math.round(performance.now() - t0), modelMs: sum('ms'), calls: calls.length,
      promptTokens: sum('promptTokens'), outputTokens: sum('outputTokens'), largestPrompt: Math.max(0, ...calls.map(c => c.promptTokens || 0)),
      contextShare: model.info.ctx ? +(Math.max(0, ...calls.map(c => (c.promptTokens || 0) + (c.outputTokens || 0))) / model.info.ctx).toFixed(3) : null,
      jsonReplies: `${calls.filter(c => c.parsed).length}/${calls.length}`,
      toolCallsFirstTry: `${calls.filter(c => c.kind === 'person' && c.tool?.ok).length}/${calls.filter(c => c.kind === 'person').length}`, planRepairs: calls.filter(c => c.kind === 'plan-repair').length,
      toolCallsOk: `${toolCalls.filter(c => c.tool.ok).length}/${toolCalls.length}`,
      validationFailures: failures.filter(f => ['fields', 'set', 'build'].includes(f.stage)).length,
      repairs: calls.filter(c => c.kind === 'repair').length, valid: made.length,
    },
  };
}

export function activate(ctx, register, addTool = () => {}) {
  addTool({ name: 'character_from_look', description: 'Copy an existing cast look (see asset_search kind look) into a new character with its own name. No model needed.',
    inputSchema: { type: 'object', properties: { look: { type: 'string' }, name: { type: 'string' }, role: { type: 'string' } }, required: ['look', 'name'] },
    run: async ({ look, name, role }) => { const d = ctx.catalog.preset(look); if (!d) return { ok: false, errors: [{ path: 'look', msg: `no cast look "${look}"` }] }; return ctx.callTool('character_create', { definition: { ...d, id: slug(name), name, role: role || d.role }, source: 'preset:' + look }); } });
  addTool({ name: 'character_generate', description: 'Make characters from one plain instruction with a local model (Ollama, or an OpenAI-compatible local server). Every person is checked and built with the game code. Returns the ids made and the measurements. Takes about 20 seconds a person on a small CPU model.',
    inputSchema: { type: 'object', properties: { instruction: { type: 'string', maxLength:4096 }, count: { type: 'integer', minimum: 1, maximum: 12 }, base: { type: 'string', maxLength:200, description: 'loopback model server, default http://127.0.0.1:11434' }, model: { type: 'string', maxLength:128, description: 'default qwen2.5:1.5b' }, api: { type: 'string', enum: ['ollama', 'openai'] }, ctx: { type: 'integer',minimum:1024,maximum:16384 }, seed: { type: 'integer' } }, required: ['instruction'] },
    run: async ({ instruction, count = 1, base, model, api, ctx: size, seed = 1 },{signal}={}) => {
      const { createModelAdapter } = await import('../../js/adapter.js');
      ctx.model = createModelAdapter({ ...(base && { base }), ...(model && { model }), ...(api && { api }), ...(size && { ctx: size }) });
      const r = await generate(ctx, instruction, count, { seed,signal });
      return { ok: r.metrics.valid === count, made: r.made, metrics: r.metrics, failures: r.failures };
    } });

  register({ name: 'character create', summary: 'Make characters from one plain instruction with the local model, or copy a cast look with --from.',
    args: [{ name: 'instruction', type: 'text' }],
    flags: [{ name: 'count', type: 'int', default: 1 }, { name: 'from', type: 'string' }, { name: 'seed', type: 'int', default: 1 }],
    run: async (c, a) => {
      if (a.from) {
        const d = ctx.catalog.preset(a.from); if (!d) return { text: `No cast look "${a.from}". Try /asset search --kind look.` };
        const name = a.instruction || `${a.from} variant`, def = { ...d, id: slug(name), name };
        const r = await ctx.callTool('character_create', { definition: def, source: 'preset:' + a.from });
        if (r.ok) c.preview?.(def);
        return { text: r.ok ? `Made ${def.name} from the ${a.from} look.` : 'Not made: ' + r.errors.map(e => `${e.path} ${e.msg}`).join('; '), result: r };
      }
      if (!a.instruction) return { text: 'Say who to make, for example /character create ten dock workers for Halden --count 10' };
      if (a.count < 1 || a.count > 12) return { text: 'Count must be 1 to 12.' };
      ctx.model = c.model;
      const report = await generate(ctx, a.instruction, a.count, { seed: a.seed, signal: c.signal, onProgress: c.progress });
      c.lastReport = report; c.provenance = { model: report.metrics.model.model, instruction: a.instruction, metrics: report.metrics };
      const last = report.made.at(-1); if (last) c.preview?.(ctx.characters.get(last).def);
      const m = report.metrics;
      return { text: `Made ${m.valid} of ${a.count} in ${(m.totalMs / 1000).toFixed(1)} s. Model calls ${m.calls}, JSON replies ${m.jsonReplies}, first-try tool calls ${m.toolCallsFirstTry}, validation failures ${m.validationFailures}, repairs ${m.repairs}. Largest call used ${Math.round((m.contextShare || 0) * 100)}% of the ${m.model.ctx}-token context.`, report };
    } });
  register({ name: 'character wardrobe', summary: 'Change worn items, for example /character wardrobe tova-reln head=field_cap boots=none.',
    args: [{ name: 'id', type: 'string', required: true }, { name: 'items', type: 'pairs' }],
    run: async (c, { id, items }) => {
      if (!items || !Object.keys(items).length) { const ch = ctx.characters.get(id); return { text: ch ? Object.entries(ch.def.wardrobe).map(([s, v]) => `${s}: ${v}`).join('\n') : `No character "${id}".` }; }
      const r = await ctx.callTool('character_wardrobe', { id, wardrobe: items });
      if (r.ok) c.preview?.(ctx.characters.get(id).def);
      return { text: r.ok ? `Updated ${id}.` : 'Not changed: ' + r.errors.map(e => `${e.path} ${e.msg}`).join('; '), result: r };
    } });
}
