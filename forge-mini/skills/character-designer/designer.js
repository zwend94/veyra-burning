// Character Designer skill. Loaded on its own by Forge Mini: it adds
// /character create and /character wardrobe and uses only the tools named in
// skill.json. The model writes definitions; the game's code checks and builds them.
import { definitionSchema } from '../../js/schema.js';

const stripJson = t => { const s = String(t).replace(/^```(?:json)?\s*|\s*```$/g, '').trim(); return JSON.parse(s); };
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'person';

export function planSchema(count) {
  return { type: 'object', additionalProperties: false, required: ['people'], properties: { people: { type: 'array', minItems: count, maxItems: count,
    items: { type: 'object', additionalProperties: false, required: ['name', 'role', 'concept'], properties: { name: { type: 'string', minLength: 2, maxLength: 40 }, role: { type: 'string', minLength: 2, maxLength: 40 }, concept: { type: 'string', minLength: 4, maxLength: 160 } } } } } };
}

// One instruction -> count checked characters. Records every model call.
export async function generate(ctx, instruction, count, { seed = 1, signal, onProgress = () => {} } = {}) {
  const model = ctx.model; if (!model) throw new Error('No local model is set. Start Ollama or another local server and choose it in Model settings.');
  const calls = [], made = [], failures = [], t0 = performance.now(), system = { role: 'system', content: ctx.prompt };
  const ask = async (kind, messages, schema, n) => {
    const r = await model.chat(messages, { schema, seed: seed + n, signal });
    const call = { kind, ms: r.ms, promptTokens: r.promptTokens, outputTokens: r.outputTokens, parsed: false };
    calls.push(call);
    try { const v = stripJson(r.text); call.parsed = true; return v; } catch { call.error = 'reply was not JSON'; return null; }
  };
  onProgress({ step: 'plan' });
  const plan = await ask('plan', [system, { role: 'user', content: `Instruction: ${instruction}\nList exactly ${count} different people for this. Give each a new original name, a role and a one-line concept.` }], planSchema(count), 0);
  const people = Array.isArray(plan?.people) ? plan.people.slice(0, count) : [];
  if (people.length < count) failures.push({ stage: 'plan', msg: `plan gave ${people.length} of ${count} people` });
  const schema = definitionSchema(ctx.catalog.bySlot, ctx.catalog.factions), brief = ctx.catalog.wardrobeBrief(6);
  for (let i = 0; i < people.length; i++) {
    const p = people[i], before = made.map(d => `${d.name} (${d.look.species}, coat ${d.look.coat}, ${d.look.hat}, ${d.look.accent})`).join('; ') || 'none yet';
    const user = `Instruction: ${instruction}\nPerson ${i + 1} of ${people.length}: ${p.name}, ${p.role}. ${p.concept}\nAlready made: ${before}\nWardrobe ids by slot:\n${brief}\nWrite this person's definition. Use id "${slug(p.name)}".`;
    let msgs = [system, { role: 'user', content: user }], result = null;
    for (let attempt = 0; attempt < 2 && !result?.ok; attempt++) {
      onProgress({ step: 'person', index: i + 1, of: people.length, attempt });
      const def = await ask(attempt ? 'repair' : 'person', msgs, schema, 1 + i * 2 + attempt);
      const call = calls[calls.length - 1];
      if (!def) { failures.push({ stage: 'parse', person: p.name, attempt, msg: call.error }); continue; }
      result = await ctx.callTool('character_create', { definition: def, source: `model:${model.info.model}` });
      call.tool = { name: 'character_create', ok: result.ok, stage: result.stage };
      if (!result.ok) {
        failures.push({ stage: result.stage, person: p.name, attempt, errors: result.errors });
        msgs = [...msgs, { role: 'assistant', content: JSON.stringify(def) }, { role: 'user', content: 'That did not pass the game checks:\n' + result.errors.map(e => `${e.path}: ${e.msg}`).join('\n') + '\nSend the corrected definition.' }];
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
      toolCallsFirstTry: `${calls.filter(c => c.kind === 'person' && c.tool?.ok).length}/${calls.filter(c => c.kind === 'person').length}`,
      toolCallsOk: `${toolCalls.filter(c => c.tool.ok).length}/${toolCalls.length}`,
      validationFailures: failures.filter(f => ['fields', 'set', 'build'].includes(f.stage)).length,
      repairs: calls.filter(c => c.kind === 'repair').length, valid: made.length,
    },
  };
}

export function activate(ctx, register) {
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
