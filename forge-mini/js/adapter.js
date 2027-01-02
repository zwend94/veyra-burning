// Local model link. Speaks Ollama's /api/chat and, for llama.cpp, LM Studio and
// other local servers, the OpenAI-compatible /v1/chat/completions that Ollama
// also serves. No keys: a local server needs none, and none is sent.
// Every call returns the text plus the measurements Forge Mini reports.
export function createModelAdapter({ base = 'http://127.0.0.1:11434', model = 'qwen2.5:1.5b', api = 'ollama', ctx = 4096, temperature = 0.8, fetchImpl = globalThis.fetch, timeoutMs = 180000 } = {}) {
  const url = base.replace(/\/+$/, '');
  let style = 'json_schema';
  async function post(path, body, signal) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), timeoutMs);
    signal?.addEventListener('abort', () => ac.abort(), { once: true });
    try {
      const r = await fetchImpl(url + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal });
      if (!r.ok) throw new Error(`model server answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
      return await r.json();
    } finally { clearTimeout(t); }
  }
  return {
    get info() { return { base: url, model, api, ctx }; },
    // messages: [{role, content}]; schema: JSON schema the reply must follow (grammar-constrained where the server supports it).
    async chat(messages, { schema, seed, signal } = {}) {
      const started = performance.now();
      if (api === 'ollama') {
        const j = await post('/api/chat', { model, messages, stream: false, format: schema || 'json', options: { num_ctx: ctx, temperature, ...(seed !== undefined && { seed }) } }, signal);
        return { text: j.message?.content ?? '', promptTokens: j.prompt_eval_count ?? null, outputTokens: j.eval_count ?? null, ms: Math.round(performance.now() - started), serverMs: j.total_duration ? Math.round(j.total_duration / 1e6) : null };
      }
      // OpenAI's json_schema form first; llama.cpp's Python server takes the schema on json_object instead.
      const format = () => !schema ? { type: 'json_object' } : style === 'json_object' ? { type: 'json_object', schema } : { type: 'json_schema', json_schema: { name: 'reply', schema, strict: true } };
      const body = () => ({ model, messages, temperature, ...(seed !== undefined && { seed }), response_format: format() });
      let j;
      try { j = await post('/v1/chat/completions', body(), signal); }
      catch (e) { if (!schema || style === 'json_object' || !/json_object/.test(e.message)) throw e; style = 'json_object'; j = await post('/v1/chat/completions', body(), signal); }
      return { text: j.choices?.[0]?.message?.content ?? '', promptTokens: j.usage?.prompt_tokens ?? null, outputTokens: j.usage?.completion_tokens ?? null, ms: Math.round(performance.now() - started), serverMs: null };
    },
    // Model names the server has, for the settings list. Empty when it can't be reached.
    async models() {
      try {
        if (api === 'ollama') { const r = await fetchImpl(url + '/api/tags'); return r.ok ? (await r.json()).models.map(m => m.name) : []; }
        const r = await fetchImpl(url + '/v1/models'); return r.ok ? (await r.json()).data.map(m => m.id) : [];
      } catch { return []; }
    },
  };
}
