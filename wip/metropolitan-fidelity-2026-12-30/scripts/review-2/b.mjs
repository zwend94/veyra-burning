import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
import {readFile} from 'node:fs/promises';
const root='/home/claude/veyra-burning/';globalThis.fetch=async u=>{u=new URL(u);u.search='';return new Response(await readFile(u))};
const A=await imp('asset-library.js'),F=await imp('metropolitan-plan.js'),{ASSET_QUALITY}=await imp('asset-quality.js'),{THREE}=await imp('core.js');
for(const id0 of ['street-tree',...new Set(F.RISE.props.map(p=>p.id))])for(const id of [id0,ASSET_QUALITY[id0]?.medium]){if(!id)continue;
 const l=await A.acquireAsset(id);l.scene.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(l.scene);
 console.log(id,'tris',l.triangles,'box',b.min.toArray().map(v=>v.toFixed(2)).join(),b.max.toArray().map(v=>v.toFixed(2)).join());
 l.scene.traverse(o=>{if(o.isMesh){const g=o.geometry;console.log('  ',o.material.name,o.material.type,'flat',o.material.flatShading,'r',o.material.roughness,'m',o.material.metalness,'vc',o.material.vertexColors,o.material.color?.getHexString(),'emis',o.material.emissive?.getHexString(),Object.entries(g.attributes).map(([k,a])=>k+a.itemSize+a.array.constructor.name+(a.normalized?'n':'')).join(),'idx',!!g.index, 'key',String(o.material.customProgramCacheKey()).slice(0,60))}});l.release();}
