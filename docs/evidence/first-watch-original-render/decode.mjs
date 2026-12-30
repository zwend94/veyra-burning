import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const root=process.cwd(),out=path.resolve(process.argv[2]||'');
if(!process.argv[2]||out===root)throw Error('A separate output directory is required');
fs.mkdirSync(out,{recursive:true});
const { MeshoptDecoder }=await import(pathToFileURL(path.join(root,'js/vendor/three/examples/jsm/libs/meshopt_decoder.module.js')).href);
await MeshoptDecoder.ready;
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/manifest.json'),'utf8')).assets;
function pad(buf, byte=0){return Buffer.concat([buf,Buffer.alloc((4-buf.length%4)%4,byte)]);}
for(const id of ['cargo-tug-high','station-hub-high','station-ring-high','room-quarters','crooked-lantern-high','cargo-crate-high']){
 const a=manifest.find(x=>x.id===id),src=fs.readFileSync(path.join(root,a.path));
 if(createHash('sha256').update(src).digest('hex')!==a.sha256)throw Error(id+' manifest digest mismatch');
 const jlen=src.readUInt32LE(12),j=JSON.parse(src.subarray(20,20+jlen).toString('utf8')),bin=src.subarray(28+jlen);
 if(!(j.extensionsUsed||[]).includes('EXT_meshopt_compression')){fs.writeFileSync(path.join(out,id+'.glb'),src);console.log(id,'original',src.length);continue;}
 const parts=[];let cursor=0;
 for(const v of j.bufferViews){
   let b;const e=v.extensions?.EXT_meshopt_compression;
   if(e){const input=bin.subarray(e.byteOffset??0,(e.byteOffset??0)+e.byteLength),decoded=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(decoded,e.count,e.byteStride,input,e.mode,e.filter??'NONE');b=Buffer.from(decoded);delete v.extensions.EXT_meshopt_compression;if(!Object.keys(v.extensions).length)delete v.extensions;}
   else{if(v.buffer!==0)throw Error('unexpected non-compressed fallback buffer');b=bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength);}
   if(b.length!==v.byteLength)throw Error(id+' view length mismatch');v.buffer=0;v.byteOffset=cursor;parts.push(pad(b));cursor+=parts.at(-1).length;
 }
 j.buffers=[{byteLength:cursor}];for(const k of ['extensionsUsed','extensionsRequired']){if(j[k]){j[k]=j[k].filter(x=>x!=='EXT_meshopt_compression');if(!j[k].length)delete j[k];}}
 const jb=pad(Buffer.from(JSON.stringify(j)),32),bb=Buffer.concat(parts),head=Buffer.alloc(20),tail=Buffer.alloc(8);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+jb.length+bb.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);tail.writeUInt32LE(bb.length,0);tail.write('BIN\0',4);
 fs.writeFileSync(path.join(out,id+'.glb'),Buffer.concat([head,jb,tail,bb]));console.log(id,'decoded',src.length,28+jb.length+bb.length);
}
