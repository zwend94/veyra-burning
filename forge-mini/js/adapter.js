// Local-only model adapter. No credentials, external providers, redirects or downloads.
const LOOPBACK = new Set(['127.0.0.1','localhost','[::1]']);
const MAX_REPLY = 512 * 1024, MAX_REQUEST = 256 * 1024;
export function localBase(base) {
  if(typeof base!=='string'||base.length>200)throw new Error('Use a loopback model URL');
  let u;try{u=new URL(base);}catch{throw new Error('Use a loopback model URL');}
  if(!['http:','https:'].includes(u.protocol)||!LOOPBACK.has(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw new Error('Model URL must be a credential-free loopback HTTP(S) origin');
  return u.origin;
}
export const isLocalPage = location => LOOPBACK.has(location?.hostname) && ['http:','https:'].includes(location?.protocol);
const bytes = text => new TextEncoder().encode(text).length;
const abortError = () => new DOMException('Model request stopped or timed out','AbortError');
async function readBounded(r,signal,injected,asError=false) {
  const stated=Number(r.headers?.get?.('content-length'));
  if(stated>MAX_REPLY)throw new Error('Model reply exceeds byte limit');
  if(!r.body?.getReader){
    // Explicit injected test doubles only; real fetch responses always stream.
    if(!injected||typeof r.json!=='function')throw new Error('Missing model response body');
    const j=await r.json();if(bytes(JSON.stringify(j))>MAX_REPLY)throw new Error('Model reply exceeds byte limit');return j;
  }
  const reader=r.body.getReader(),decoder=new TextDecoder();let size=0,text='';
  try{for(;;){if(signal.aborted)throw abortError();const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_REPLY)throw new Error('Model reply exceeds byte limit');text+=decoder.decode(value,{stream:true});}const raw=text+decoder.decode();try{return JSON.parse(raw);}catch(e){if(asError)return raw;throw e;}}
  finally{try{await reader.cancel();}catch{}reader.releaseLock();}
}
export function createModelAdapter({ base = 'http://127.0.0.1:11434', model = 'qwen2.5:1.5b', api = 'ollama', ctx = 4096, temperature = 0.8, fetchImpl = globalThis.fetch, timeoutMs = 180000 } = {}) {
  const url=localBase(base),injected=fetchImpl!==globalThis.fetch;
  if(typeof model!=='string'||!model.trim()||model.length>128||!['ollama','openai'].includes(api)||!Number.isInteger(ctx)||ctx<1024||ctx>16384||!Number.isFinite(temperature)||temperature<0||temperature>2||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>180000)throw new Error('Invalid bounded model settings');
  const outputLimit=Math.min(1536,Math.floor(ctx/2));let style='json_schema';
  async function request(path,body,signal,limit=timeoutMs) {
    const text=body===undefined?undefined:JSON.stringify(body);
    if(text!==undefined&&bytes(text)>MAX_REQUEST)throw new Error('Model request exceeds byte limit');
    if(signal?.aborted)throw abortError();
    const ac=new AbortController(),stop=()=>ac.abort(),t=setTimeout(stop,limit);
    signal?.addEventListener('abort',stop,{once:true});
    let rejectAbort;const cancelled=new Promise((_,rej)=>{rejectAbort=()=>rej(abortError());ac.signal.addEventListener('abort',rejectAbort,{once:true});});
    try{
      const work=async()=>{
        const r=await fetchImpl(url+path,{method:text===undefined?'GET':'POST',...(text!==undefined&&{headers:{'content-type':'application/json'},body:text}),signal:ac.signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
        if(r.redirected||(r.url&&new URL(r.url).origin!==url))throw new Error('Model redirect refused');
        if(!r.ok){let why='';try{const j=await readBounded(r,ac.signal,injected,true);why=String(typeof j==='string'?j:j.error?.message??j.error??'').slice(0,200);}catch(e){if(ac.signal.aborted)throw e;}throw new Error(`model server answered ${r.status}: ${why}`);}
        return readBounded(r,ac.signal,injected);
      };
      return await Promise.race([work(),cancelled]);
    }finally{clearTimeout(t);signal?.removeEventListener('abort',stop);ac.signal.removeEventListener('abort',rejectAbort);ac.abort();}
  }
  return {
    get info(){return {base:url,model,api,ctx};},
    async chat(messages,{schema,seed,signal}={}){
      if(!Array.isArray(messages)||!messages.length||messages.length>20||messages.some(m=>!m||!['system','user','assistant'].includes(m.role)||typeof m.content!=='string'||m.content.length>32000)||seed!==undefined&&!Number.isSafeInteger(seed))throw new Error('Invalid or oversized chat input');
      const started=performance.now();let j,promptTokens,outputTokens,text,serverMs=null;
      if(api==='ollama'){
        j=await request('/api/chat',{model,messages,stream:false,format:schema||'json',options:{num_ctx:ctx,num_predict:outputLimit,temperature,...(seed!==undefined&&{seed})}},signal);
        text=j.message?.content??'';promptTokens=j.prompt_eval_count??null;outputTokens=j.eval_count??null;serverMs=j.total_duration?Math.round(j.total_duration/1e6):null;
      }else{
        const format=()=>!schema?{type:'json_object'}:style==='json_object'?{type:'json_object',schema}:{type:'json_schema',json_schema:{name:'reply',schema,strict:true}};
        const body=()=>({model,messages,temperature,max_tokens:outputLimit,stream:false,...(seed!==undefined&&{seed}),response_format:format()});
        try{j=await request('/v1/chat/completions',body(),signal);}
        catch(e){if(!schema||style==='json_object'||e.name==='AbortError'||!/json_object/.test(e.message))throw e;style='json_object';j=await request('/v1/chat/completions',body(),signal);}
        text=j.choices?.[0]?.message?.content??'';promptTokens=j.usage?.prompt_tokens??null;outputTokens=j.usage?.completion_tokens??null;
      }
      if(typeof text!=='string'||bytes(text)>MAX_REPLY||[promptTokens,outputTokens].some(n=>n!==null&&(!Number.isSafeInteger(n)||n<0))||(outputTokens!==null&&outputTokens>outputLimit)||(promptTokens!==null&&promptTokens+(outputTokens??0)>ctx))throw new Error('Model exceeded declared context or output budget');
      return {text,promptTokens,outputTokens,ms:Math.round(performance.now()-started),serverMs};
    },
    async models({signal}={}){
      try{const j=await request(api==='ollama'?'/api/tags':'/v1/models',undefined,signal,Math.min(timeoutMs,5000));const list=api==='ollama'?j.models:j.data;return Array.isArray(list)?list.slice(0,100).map(m=>api==='ollama'?m?.name:m?.id).filter(m=>typeof m==='string'&&m.length<=128):[];}
      catch(e){if(signal?.aborted)throw e;return [];}
    }
  };
}
