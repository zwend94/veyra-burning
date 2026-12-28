// Reproduce the owner-approved skin tint from an existing pinned generator
// artifact without re-decimating, re-rigging or touching any binary vertex data.
import {readFileSync,writeFileSync} from 'node:fs';
import {VALECH_SKIN_FACTOR} from './hero/palette.mjs';
const path=new URL('../assets/characters/valech-hero.glb',import.meta.url),old=readFileSync(path);
if(old.readUInt32LE(0)!==0x46546c67||old.readUInt32LE(4)!==2||old.readUInt32LE(8)!==old.length)throw Error('GLB header');
const n=old.readUInt32LE(12),j=JSON.parse(old.toString('utf8',20,20+n)),bin=old.subarray(20+n);
if(j.asset.generator!=='tools/build-valech-hero.mjs')throw Error('not the original hero source');
const skin=j.materials.filter(m=>m.name==='skin');
if(skin.length!==1||!skin[0].pbrMetallicRoughness)throw Error('unique skin material required');
skin[0].pbrMetallicRoughness.baseColorFactor=[...VALECH_SKIN_FACTOR];
let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
const header=Buffer.from(old.subarray(0,20));header.writeUInt32LE(20+json.length+bin.length,8);header.writeUInt32LE(json.length,12);
writeFileSync(path,Buffer.concat([header,json,bin]));
