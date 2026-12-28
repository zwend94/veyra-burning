// Static ambient-only context. No player, NPC, location, quest or save state.
export const AMBIENT_ORIGIN='https://veyra-burning.vercel.app';
export const AMBIENT_PATH='/api/npc-ambient';
export const AMBIENT_CONTEXTS=Object.freeze(['dock-shift','quiet-tea','old-pipes']);
const FALLBACK=Object.freeze({
  'dock-shift':'Dockers drink here, so drink like you have a shift in the morning.',
  'quiet-tea':'Sit. Breathe. Choose a kettle by how your day went.',
  'old-pipes':'The leak is load-bearing. Do not fix it.',
});
const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
export const ambientFallback=context=>typeof context==='string'&&Object.hasOwn(FALLBACK,context)?FALLBACK[context]:null;
export function validAmbientRequest(value){
  return object(value)&&Object.keys(value).length===2&&Object.hasOwn(value,'v')&&Object.hasOwn(value,'context')&&value.v===1&&ambientFallback(value.context)!==null;
}
export function validAmbientLine(value){
  // Plain, brief, one sentence of everyday flavor only; never an instruction,
  // markup, URL, mechanics claim, narrative fact, or unbounded generated text.
  if(typeof value!=='string'||value!==value.trim()||value.length<18||value.length>140||
      !/^[A-Za-z][A-Za-z0-9 ,’'—;:-]{15,138}[.]$/u.test(value)||value.split(/\s+/).length<6||value.split(/\s+/).length>20)return false;
  return !/\b(?:hush|dominion|quest|mission|reward|credits?|save|load|click|press|attack|weapon|kill|shoot|bomb|http|www|password|token|email|address|phone|secret|system|prompt|ignore|instruction|player)\b/i.test(value);
}
export function validAmbientResponse(value){
  return object(value)&&Object.keys(value).length===1&&Object.hasOwn(value,'line')&&validAmbientLine(value.line);
}
// Bounds bytes while reading a streaming JSON response; no arbitrary raw data
// returned or retained. Shared by server and browser.
export async function readAmbientJson(response,maxBytes){
  const len=response?.headers?.get('content-length');
  if(len!==null&&len!==undefined&&(!/^\d+$/.test(len)||Number(len)>maxBytes))throw Error('size');
  if(!response?.body?.getReader)throw Error('body');
  const reader=response.body.getReader(),chunks=[];let bytes=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;
      if(!(value instanceof Uint8Array)||(bytes+=value.byteLength)>maxBytes){await reader.cancel().catch(()=>{});throw Error('size');}chunks.push(value);}
    const merged=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){merged.set(chunk,offset);offset+=chunk.byteLength;}
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(merged));
  }finally{reader.releaseLock();}
}
