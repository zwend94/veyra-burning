import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Box3,Vector3} from '../js/vendor/three/build/three.module.min.js';
import {ASSET_LIMITS,CATALOGUE_FILE,CATALOGUE_INDEX,decodeLibraryGLB} from '../js/asset-library.js';
import {decodeHeroGLB} from '../js/hero-model.js';
import {collection} from './asset-registry.mjs';
import { describeProductionAsset } from './asset-production.mjs';
import { compatibleQualityAsset } from '../js/asset-quality.js';

const modelUses={
  valechtunic:{title:'Valech civilian command prototype',facing:'+Z',use:'Provisional original crested civilian commander; review against character bible.'},
  'line-officer':{title:'Relay watch officer',facing:'+Z',use:'Animated civilian crew; Walk and Consult assignments.'},
  'measured-horizon':{title:'Measured Horizon relief flagship',facing:'-Z',use:'Provisional bridge exterior shot; relay rescue flagship, cosmetic only.'},
  'exchange-storefront':{title:'Exchange storefront bay',facing:'+Z',use:'Repeatable facade set in Exchange; not a functional shop or building collision.'},
  'relay-courier':{title:'Relay courier',facing:'-Z',use:'Civilian dispatch craft / secondary traffic model. No flight definition or collision.'},
  'terrace-runabout':{title:'Terrace utility runabout',facing:'-Z',use:'Visual civilian ground vehicle. Consumer owns controls, dimensions and collision.'},
  'kharuun-wind-ledge':{title:'Kharuun wind-cut ledge',facing:'radial',use:'A weathered sandstone clump at Kharuun trail margins.'},
  'witness-terminal':{title:'Quiet Works witness terminal',facing:'+Z',use:'Optional story prop. Behavior, dialogue and collision live in consuming systems.'}
};
const hash=b=>createHash('sha256').update(b).digest('hex');
const paths={
  valechtunic:'characters/valech-civilian', 'line-officer':'characters/line-officer',
  'measured-horizon':'ships/measured-horizon',
  'exchange-storefront':'buildings/exchange-storefront','relay-courier':'ships/relay-courier',
  'terrace-runabout':'vehicles/terrace-runabout','kharuun-wind-ledge':'environments/kharuun-wind-ledge',
  'witness-terminal':'props/witness-terminal'
};
const rows=Object.entries(paths).map(([id,path])=>({id,path:'assets/'+path+'.glb'}));
const assets=rows.map(({id,path})=>{
  const b=readFileSync(path),a=decodeLibraryGLB(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
  const bounds=new Box3().setFromObject(a.scene),round=v=>v.toArray().map(n=>+n.toFixed(3));
  const r={id,path,format:'glb',...modelUses[id],creator:'Veyra Burning contributors',license:'Apache-2.0',
    attribution:'Project LICENSE applies; no separate third-party credit.',source:'tools/build-asset-library.mjs',
    sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/asset-library/tools/build-asset-library.mjs',
    bytes:b.length,sha256:hash(b),triangles:a.triangles,draws:a.draws,dimensionsM:round(bounds.getSize(new Vector3())),
    boundsM:[round(bounds.min),round(bounds.max)],animations:a.animations.map(c=>c.name),
    optimization:'Indexed welded geometry; compact vertex-colour material groups; no textures; lazy scene loading.',
    status:'integrated in isolated showroom; browser acceptance pending'};
  Object.assign(r,collection.overrides[id]??{});
  r.collision={type:'box',min:r.boundsM[0],max:r.boundsM[1]};
  a.dispose();return r;
});
// Phase 2 collection: compact profile, one registry row each. Another
// workstream adds its own file, tools/registry/<name>.mjs, exporting `rows` in
// the same shape, so parallel branches do not edit the same lines.
const added={...collection.added},taken=new Set([...assets.map(a=>a.id),...Object.keys(added)]),shardOf=new Map();
const own=new URL('./registry/',import.meta.url);
for(const file of existsSync(own)?readdirSync(own).filter(f=>f.endsWith('.mjs')).sort():[]){
  const {rows:listed,shard}=await import(new URL(file,own));
  for(const [id,row] of Object.entries(listed)){
    if(taken.has(id))throw Error('asset id registered twice: '+id+' ('+file+')');
    taken.add(id);added[id]=row;
    const name=typeof shard==='function'?shard(row,id):shard;
    if(!name)continue;
    if(!CATALOGUE_FILE.test('manifest-'+name+'.json'))throw Error('shard name: '+name);
    shardOf.set(id,name);
  }
}
// A variant is checked against its original, which a later file may register.
const known=new Set(assets.map(a=>a.id)),ordered=[],late=[];
for(const entry of Object.entries(added)){
  if(entry[1].variantOf&&!known.has(entry[1].variantOf)){late.push(entry);continue;}
  known.add(entry[0]);ordered.push(entry);
}
for(const [id,row] of [...ordered,...late]){
  const path='assets/'+row.path+'.glb',b=readFileSync(path);
  let metrics, profile = {};
  if(row.profile==='gltf2'){
    if(!row.source||!existsSync(row.source)||!row.sourceUrl)throw Error('missing production authoring source: '+id);
    metrics=await describeProductionAsset(b,row);
    profile={profile:row.profile,category:row.category};
  }else{
    const a=decodeLibraryGLB(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
    const bounds=new Box3().setFromObject(a.scene),round=v=>v.toArray().map(n=>+n.toFixed(3));
    metrics={triangles:a.triangles,draws:a.draws,dimensionsM:round(bounds.getSize(new Vector3())),
      boundsM:[round(bounds.min),round(bounds.max)],animations:a.animations.map(c=>c.name)};
    a.dispose();
  }
  const [min,max]=metrics.boundsM;
  const base=row.variantOf&&assets.find(a=>a.id===row.variantOf);
  if(row.provenance){
    const p=row.provenance;
    if(p.license!=='CC0-1.0'||!p.creator||!p.attribution||!/^https:\/\//.test(p.licenseUrl)||!/^https:\/\//.test(p.downloadUrl)||!/^[0-9a-f]{64}$/.test(p.sourceSha256)||!Array.isArray(p.sourceFiles)||!p.sourceFiles.length)
      throw Error('external asset provenance incomplete: '+id);
  }
  const asset={id,path,format:'glb',title:row.title,family:row.family,facing:row.facing,use:row.use,
    creator:'Veyra Burning contributors',license:'Apache-2.0',attribution:'Project LICENSE applies; no separate third-party credit.',
    ...(row.provenance??{}),source:row.source,sourceUrl:row.sourceUrl??('https://github.com/zwend94/veyra-burning/blob/feature/asset-fidelity-phase-2/'+row.source),
    bytes:b.length,sha256:hash(b),...metrics,...profile,
    collision:row.profile==='gltf2'&&base?base.collision:row.collision===false?{type:'none'}:{type:'box',min,max,...(row.collision??{})},
    ...(row.variantOf?{variantOf:row.variantOf,qualityTier:row.qualityTier}:row.profile==='gltf2'?{qualityTier:row.qualityTier}:{}),
    lod:row.lod??'single level',
    optimization:row.optimization??'Compact profile: flat shading without stored normals, 16-bit vertex colour, at most three materials, no textures, lazy loading.',
    status:row.status??'rendered in the workbench with software WebGL; physical-device acceptance pending'};
  if(row.profile==='gltf2'&&row.variantOf&&!compatibleQualityAsset(base,asset))throw Error('incompatible production variant: '+id);
  assets.push(asset);
}
// The one skinned close-up character: its own loader (js/hero-model.js), outside
// the rigid library profile and never listed by the workbench.
{
  const path='assets/characters/valech-hero.glb',h=readFileSync(path),m=decodeHeroGLB(h.buffer.slice(h.byteOffset,h.byteOffset+h.length));
  assets.push({id:'valech-hero',path,format:'skinned-glb',title:'Commander Edrin Valech, close-up',family:'cast',facing:'+Z',
    use:'Commander on the Measured Horizon bridge. Skinned; acting is procedural (js/hero-performance.js). valech-command is the fallback.',
    creator:'Veyra Burning contributors; body base by the MakeHuman team',license:'Apache-2.0',
    attribution:'Body base, morph targets and rig weights: MakeHuman, CC0 1.0 (no credit required). Garments, crests, colours and pose are original to Veyra Burning.',
    source:'tools/build-valech-hero.mjs',sourceUrl:'https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data',
    bytes:h.length,sha256:hash(h),triangles:m.triangles,draws:m.draws,bones:Object.keys(m.bones).length,animations:[],collision:{type:'none'},lod:'LOD0; valech-command is the fallback',
    optimization:'Decimated garments and hands, 8-bit skin weights, 16-bit vertex colour with baked occlusion, skin-only cobalt/slate PBR factor, no textures; loaded only for the opening and closing scenes.',
    status:'mounted in opening and closing; blue skin rendered desktop/phone software WebGL, physical-device acceptance pending'});
  m.dispose();
}
const texture='assets/textures/relay-brushed-panels.webp',b=readFileSync(texture);
assets.push({id:'relay-brushed-panels',path:texture,format:'webp',title:'Relay brushed panels',
  creator:'Lennart Demes / ambientCG',license:'CC0-1.0',attribution:'Not required; source credited voluntarily.',
  sourceUrl:'https://ambientcg.com/view?id=MetalPlates016B',licenseUrl:'https://docs.ambientcg.com/license/',
  downloadUrl:'https://ambientcg.com/get?file=MetalPlates016B_1K-JPG.zip',sourceMember:'MetalPlates016B_1K-JPG_Color.jpg',
  sourceArchiveSha256:'7e63104056b42336311fe8fc1182b9cb76d9bd70f5d43c48153c595c25f113f5',
  bytes:b.length,sha256:hash(b),width:256,height:256,use:'Replaceable maintenance deck plates in the bridge showroom.',
  optimization:'Resampled 1024 to 256 Lanczos and encoded WebP q78; no normal map, displacement or additional maps.',
  status:'integrated in isolated showroom; browser acceptance pending'});
const sand='assets/textures/kharuun-packed-sand.webp',sandBytes=readFileSync(sand);
assets.push({id:'kharuun-packed-sand',path:sand,format:'webp',title:'Kharuun packed sand',
  creator:'Rob Tuytel / Poly Haven',license:'CC0-1.0',attribution:'Not required; source credited voluntarily.',
  sourceUrl:'https://polyhaven.com/a/sand_01',licenseUrl:'https://polyhaven.com/license',
  downloadUrl:'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sand_01/sand_01_diff_1k.jpg',
  sourceSha256:'a73b90eaa6d675ef57e7d48a8cf23e1f412e353ab2e29cf73930b8ecd4e76875',
  bytes:sandBytes.length,sha256:hash(sandBytes),width:256,height:256,use:'Tiling colour for Kharuun equipment forecourt and sand paths.',
  optimization:'Resampled 1024 to 256 Lanczos and encoded WebP q78; one lightweight sRGB colour map.',
  status:'integrated in isolated showroom; browser acceptance pending'});
// Material atlas scans (tools/materials/pack-cc0.py).
for(const [family,title,creator,sourceUrl,licenseUrl,downloadUrl,source,use] of [
  ['masonry','Scanned sandstone surface','Rob Tuytel / Poly Haven','https://polyhaven.com/a/sandstone_blocks_04','https://polyhaven.com/license','https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sandstone_blocks_04/sandstone_blocks_04_diff_1k.jpg',{sourceSha256:'a1399a26a60b5024a832c8dd0f1a27bc7ad6c4d06fd60143d803ff6d93b778ed',sourceFiles:[{filename:'sandstone_blocks_04_diff_1k.jpg',url:'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sandstone_blocks_04/sandstone_blocks_04_diff_1k.jpg',sha256:'a1399a26a60b5024a832c8dd0f1a27bc7ad6c4d06fd60143d803ff6d93b778ed',bytes:499843},{filename:'sandstone_blocks_04_rough_1k.jpg',url:'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sandstone_blocks_04/sandstone_blocks_04_rough_1k.jpg',sha256:'cc6f9dcf548074bb96680188f2714f66f43b94963c1d16292b2d477a92427eb2',bytes:379392},{filename:'sandstone_blocks_04_disp_1k.jpg',url:'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sandstone_blocks_04/sandstone_blocks_04_disp_1k.jpg',sha256:'85eedcdca3b7c124b0407d352a486fc916013227aa01c5c040a9df86f2213f93',bytes:194078}]},'Masonry layer: Ashwater dwelling.'],
  ['leather','Scanned leather grain','Lennart Demes / ambientCG','https://ambientcg.com/view?id=Leather037','https://docs.ambientcg.com/license/','https://ambientcg.com/get?file=Leather037_1K-JPG.zip',{sourceArchiveSha256:'7ec86a1e5e4a1a8ddf1db9bf999dd3f495eaa109b72406d7ff2eb65f1b6775fc',sourceMember:'Leather037_1K-JPG_Color.jpg'},'Leather layer: dining booth upholstery.'],
  ['metal','Scanned brushed metal','Lennart Demes / ambientCG','https://ambientcg.com/view?id=Metal009','https://docs.ambientcg.com/license/','https://ambientcg.com/get?file=Metal009_1K-JPG.zip',{sourceArchiveSha256:'1b1970219b40fe707e7194b28702f1a65b0d227bbea56da69dfbc8d8b5cfcb5e',sourceMember:'Metal009_1K-JPG_Color.jpg'},'Metal layer: booth and freighter fittings.'],
  ['industrial','Scanned chipped paint','Lennart Demes / ambientCG','https://ambientcg.com/view?id=PaintedMetal004','https://docs.ambientcg.com/license/','https://ambientcg.com/get?file=PaintedMetal004_1K-JPG.zip',{sourceArchiveSha256:'02c243e8e8441f0ee24e68645f5d8c9bd6d8ee0a3b9bfa3d952840902653f978',sourceMember:'PaintedMetal004_1K-JPG_Color.jpg'},'Industrial layer: Cinder Dock freighter plate.'],
]){
  const path='assets/textures/material-'+family+'.webp',bytes=readFileSync(path);
  assets.push({id:'material-'+family,path,format:'webp',title,creator,license:'CC0-1.0',attribution:'Not required; source credited voluntarily.',
    sourceUrl,licenseUrl,downloadUrl,...source,bytes:bytes.length,sha256:hash(bytes),width:256,height:768,use,
    optimization:'Colour, roughness and displacement resampled to 256, normalised, stacked greyscale in one lossy WebP.',
    status:'integrated in three native placements; software WebGL only'});
}
// A registry file may export `shard`: its rows then get a manifest of their own.
const save=(name,rows,shards=[],index=null)=>{
  const text=JSON.stringify({version:1,unit:'metre',up:'+Y',...(shards.length?{shards}:{}),...(index?{index}:{}),assets:rows},null,2)+'\n';
  if(rows.length>ASSET_LIMITS.registry||Buffer.byteLength(text)>ASSET_LIMITS.manifestBytes)throw Error('manifest limit: '+name+' has '+rows.length+' rows');
  writeFileSync('assets/'+name,text);
  return {file:name,bytes:Buffer.byteLength(text),sha256:hash(text)};
};
const names=[...new Set(shardOf.values())].sort();
const shards=names.map(name=>save('manifest-'+name+'.json',assets.filter(a=>shardOf.get(a.id)===name)));
// Where each partitioned ID lives, so the game need not read catalogues to find it.
const listed=JSON.stringify({version:1,catalogues:Object.fromEntries(names.map(name=>['manifest-'+name+'.json',assets.filter(a=>shardOf.get(a.id)===name).map(a=>a.id)]))})+'\n';
if(Buffer.byteLength(listed)>ASSET_LIMITS.manifestBytes)throw Error('catalogue index limit');
writeFileSync('assets/'+CATALOGUE_INDEX,listed);
save('manifest.json',assets.filter(a=>!shardOf.has(a.id)),shards,{file:CATALOGUE_INDEX,bytes:Buffer.byteLength(listed),sha256:hash(listed)});
