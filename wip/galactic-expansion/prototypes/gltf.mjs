import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import * as validator from './node_modules/gltf-validator/module.mjs';
import {decodeLibraryGLB} from '../../../js/asset-library.js';
const base = new URL('../../../', import.meta.url);
const fixture = ['assets/props/external-kaykit-cargo-a.glb','assets/props/external-kaykit-solarpanel.glb','assets/characters/dockhand.glb'];
const original=readFileSync(new URL(fixture[0], base));
const bin=readFileSync(new URL(fixture[0], base));
const j=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)));
j.asset.version='2.x';
const json=Buffer.from(JSON.stringify(j));
const padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]);
const header=bin.subarray(0,20);
const binary=bin.subarray(20+bin.readUInt32LE(12));
header.writeUInt32LE(padded.length,12);
header.writeUInt32LE(20+padded.length+binary.length,8);
const badVersion=Buffer.concat([header,padded,binary]);
const cases=[...fixture.map(path=>[path,readFileSync(new URL(path, base))]),['bad-version',badVersion],['truncated',original.subarray(0,25)]];
for(const [id,bytes] of cases){
const t=performance.now();
let native;
try{const m=decodeLibraryGLB(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)); native=[m.triangles,m.draws];m.dispose();}catch(e){native=e.message;}
const nativeMs=performance.now()-t;
let validation;
const start=performance.now();
try{ const r=await validator.validateBytes(bytes,{uri:id,maxIssues:25}); validation=[r.issues.numErrors,r.issues.numWarnings,r.issues.messages.map(m=>m.code)]; }catch(e){validation=String(e);}
console.log({id,bytes:bytes.length,native,validation,nativeMs:(nativeMs).toFixed(2),validatorMs:(performance.now()-start).toFixed(2)});
}
