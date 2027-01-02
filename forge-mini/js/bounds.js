// Limits for the local-only in-memory Forge session and JSON-RPC tools.
export const MAX_CHARACTERS=64, MAX_PACKAGE_RECORDS=128, MAX_JSON_BYTES=256*1024, MAX_TEXT=4096;
const forbidden=new Set(['__proto__','prototype','constructor']);
export const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
export function boundedJSON(value){
 let nodes=0,length=0;
 const visit=(v,depth)=>{
   if(++nodes>20000||depth>14)throw new Error('Tool input exceeds structure limit');
   if(v===null||v===undefined||typeof v==='boolean')return;
   if(typeof v==='number'){if(!Number.isFinite(v))throw new Error('Nonfinite number');return;}
   if(typeof v==='string'){if(v.length>MAX_TEXT)throw new Error('Tool text exceeds limit');length+=v.length;return;}
   if(Array.isArray(v)){if(v.length>MAX_PACKAGE_RECORDS)throw new Error('Tool array exceeds record limit');v.forEach(x=>visit(x,depth+1));return;}
   if(!plain(v))throw new Error('Expected plain JSON');
   const keys=Object.keys(v);if(keys.length>MAX_PACKAGE_RECORDS)throw new Error('Tool object exceeds key limit');
   for(const k of keys){if(forbidden.has(k)||k.length>128)throw new Error('Unsafe tool key');length+=k.length;visit(v[k],depth+1);}
 };
 visit(value,0);
 if(length>MAX_JSON_BYTES||new TextEncoder().encode(JSON.stringify(value)).length>MAX_JSON_BYTES)throw new Error('Tool input exceeds byte limit');
 return value;
}
export function toolInput(schema,input){
 if(!plain(input))throw new Error('Tool arguments must be a JSON object');
 const v=Object.fromEntries(Object.entries(input).filter(([,x])=>x!==undefined));
 boundedJSON(v);const props=schema.properties||{};
 for(const k of schema.required||[])if(!Object.hasOwn(v,k))throw new Error('Missing argument '+k);
 for(const [k,x] of Object.entries(v)){
   if(!Object.hasOwn(props,k))throw new Error('Unknown argument '+k);
   const s=props[k],type=s.type;
   if(type==='object'&&!plain(x)||type==='string'&&typeof x!=='string'||type==='integer'&&!Number.isSafeInteger(x)||type==='number'&&!Number.isFinite(x)||type==='boolean'&&typeof x!=='boolean')throw new Error('Wrong argument type: '+k);
   if(s.enum&&!s.enum.includes(x)||s.minimum!==undefined&&x<s.minimum||s.maximum!==undefined&&x>s.maximum||s.maxLength!==undefined&&x.length>s.maxLength)throw new Error('Out-of-range argument '+k);
 }
 return v;
}
