import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { assets, components, root } from './project.js';
import { npcRequest, npcDefinition, missionDraftRequest, resultSchema } from './contracts.js';
import { registry, validateCandidate } from './content.js';
import { gearSlotCoverage, assetGeometryCoverage, validateGroundWeapon } from './coverage.js';
import { assetPlacementLookup } from './asset-usage.js';
import { assetQualityContract } from './asset-quality.js';
import { missionSourceLookup } from './mission-source.js';
import { gearRegistryReconciliation } from './gear-registry.js';
import { createForgeAdapter, forgeAvailable } from './forge.js';
import { forgeGeometryPreview } from './forge-geometry.js';
import { maximumPermission, requirePermission, type PermissionLevel } from './permissions.js';
const limit=Math.min(100,Math.max(1,Number(process.env.VEYRA_MCP_MAX_RESULTS)||30));
const response=(data:Record<string,unknown>,warnings:string[]=[])=>{const structuredContent={ok:true,data,warnings};return {content:[{type:'text' as const,text:JSON.stringify(structuredContent)}],structuredContent};};
const fail=(e:unknown)=>{const structuredContent={ok:false,data:{code:'WORKFLOW_ERROR',message:e instanceof Error?e.message:'Unknown error'},warnings:[]};return {isError:true,content:[{type:'text' as const,text:JSON.stringify(structuredContent)}],structuredContent};};
const wrap=<T>(level:PermissionLevel,fn:(input:T)=>Promise<ReturnType<typeof response>>)=>async(input:T)=>{try{requirePermission(level);return await fn(input);}catch(e){return fail(e);}};
const query=z.string().max(100).default('');
const match=(row:unknown,q:string)=>JSON.stringify(row).toLowerCase().includes(q.toLowerCase());
const reviewInstructions='Review the placement and integrate through existing game systems; run their acceptance checks.';
const isCharacter=(a:{category?:string;family?:string})=>a.category==='character'||a.family==='cast';
function derived(request:z.infer<typeof npcRequest>,assetId:string){
 const named=request.kind==='named';
 return {
  integration:{mode:'proposal' as const,target:named?'js/crowd.js addNamed / js/people.js':'js/development-npc.js placeDevelopmentNpc',instructions:reviewInstructions,
    ...(named?{}:{station:{name:request.name,job:request.occupation,seed:request.seed,...request.placement}})},
  preview:{viewer:named?'asset-showroom.html' as const:'tools/development-mcp/preview.html' as const,assetId},
 };
}
async function stationIdentity(request:z.infer<typeof npcRequest>){
 if(request.kind!=='named'&&(await registry()).registry.get('npc:'+request.id))throw new Error('Station proposal id conflicts with existing content');
}
async function checked(def:z.infer<typeof npcDefinition>){
 const a=(await assets()).find(x=>x.id===def.asset.id);
 if(!a||!isCharacter(a)||!a.path||!a.sha256||!a.license||!a.creator||a.path!==def.asset.path||a.sha256!==def.asset.sha256||a.license!==def.asset.license||a.creator!==def.asset.creator)
  throw new Error('Asset reference or provenance does not match the current character manifest');
 const requested=def.request.assetId??(def.request.kind==='named'?'':'townsfolk');
 if(requested!==a.id||(def.request.kind!=='named'&&a.id!=='townsfolk'))throw new Error('Request asset does not match its proposal');
 await stationIdentity(def.request);
 const expected=derived(def.request,a.id);
 if(JSON.stringify(def.integration)!==JSON.stringify(expected.integration)||JSON.stringify(def.preview)!==JSON.stringify(expected.preview))
  throw new Error('Derived integration and preview metadata does not match request');
 return a;
}
const npcWarnings=['Proposal only; placement and gameplay integration require review.','Military station proposals use existing crowd clothing, not custom armor or weapons.'];
async function makeNpc(request:z.infer<typeof npcRequest>) {
 const id=request.assetId??(request.kind==='named'?'':'townsfolk');
 if(!id)throw new Error('Named proposals require an existing assetId');
 if(request.kind!=='named' && id!=='townsfolk')throw new Error('Station proposals require the townsfolk asset');
 await stationIdentity(request);
 const a=(await assets()).find(a=>a.id===id&&isCharacter(a));
 if(!a||!a.path||!a.creator||!a.license||!a.sha256)throw new Error('Character asset with provenance not found');
 return npcDefinition.parse({version:1,request,asset:{id:a.id,path:a.path,creator:a.creator,license:a.license,sha256:a.sha256},...derived(request,a.id)});
}
export function createServer(){
 const s=new McpServer({name:'veyra-development',version:'0.1.0'});
 const available=forgeAvailable(), forge=maximumPermission>=1 && available ? createForgeAdapter() : null;
 const config={outputSchema:resultSchema,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}};
 s.registerTool('inspect_project',{...config,description:'Inspect project paths and existing workflows.',inputSchema:{}},wrap(0,async()=>response({root,manifest:'assets/manifest.json',characterManifest:'assets/manifest-characters.json',components,policy:'docs/OWNER_SUPERSESSION_2027-01-01.md',maxResults:limit})));
 s.registerTool('list_assets',{...config,description:'Search registered assets and provenance across manifest shards.',inputSchema:{query,limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>{const matches=(await assets()).filter(a=>match(a,p.query));const n=Math.min(p.limit??limit,limit);return response({total:matches.length,assets:matches.slice(0,n),truncated:matches.length>n});}));
 s.registerTool('find_reusable_components',{...config,description:'Find project-native character and asset components.',inputSchema:{query}},wrap(0,async p=>response({components:components.filter(c=>match(c,p.query))})));
 s.registerTool('inspect_registry',{...config,description:'Inspect manifest registry summary or an exact registered asset.',inputSchema:{assetId:z.string().max(100).optional()}},wrap(0,async p=>{const list=await assets();if(p.assetId){const a=list.find(a=>a.id===p.assetId);if(!a)throw new Error('Asset not found');return response({asset:a});}return response({count:list.length,manifests:'assets/manifest.json and its declared shards',families:[...new Set(list.map(a=>a.family).filter(Boolean))].sort()});}));
 s.registerTool('asset_placement_lookup',{...config,description:'Look up an exact registered asset ID in the placement ledger, bounded quoted source references and exact same-file content binding candidates.',inputSchema:{assetId:z.string().regex(/^[a-z0-9-]{1,100}$/),limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>response(await assetPlacementLookup(p.assetId,Math.min(p.limit??limit,limit)),['Source references can include declarations, comments and fallbacks; no newly demonstrated runtime placement, visual acceptance or licence clearance.'])));
 s.registerTool('mission_source_lookup',{...config,description:'Locate exact registered mission/campaign/act/chapter IDs, legacy source aliases, pure prologue checkpoint and Convergence kind identifiers, and bounded source-line evidence.',inputSchema:{id:z.string().regex(/^(?:(?:campaign|act|chapter|mission|encounter):)?[A-Za-z][A-Za-z0-9_.-]{0,99}$/),limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>response(await missionSourceLookup(p.id,Math.min(p.limit??limit,limit)),['Read-only declared IDs and lexical source candidates; no runtime execution, save eligibility or mission activation.'])));
 s.registerTool('asset_quality_contract',{...config,description:'Inspect exact declared Low/Medium/High/Ultra variants, registered URI and metadata, plus the actual pure quality compatibility and unconstrained near resolver.',inputSchema:{assetId:z.string().regex(/^[a-z0-9-]{1,100}$/)}},wrap(0,async p=>response(await assetQualityContract(p.assetId),['Declared metadata only; near resolver is evaluated in Node, not on the player device. No file decode, residency, placement or visual verification.'])));
 s.registerTool('forge_geometry_preview',{
  ...config,
  description:'List existing Forge geometry recipes and profiles, or build and check one Medium or High recipe in memory with its default or an existing regional profile.',
  inputSchema:{assetId:z.string().regex(/^[a-z0-9-]{1,100}$/).optional(),tier:z.enum(['medium','high']).default('medium'),profile:z.string().regex(/^[a-z0-9-]{1,80}$/).optional()},
 },wrap(0,async p=>response(await forgeGeometryPreview(p.assetId,p.tier,p.profile),[
  'Recipe geometry checks run before encoding. Compare with the committed asset and run the existing build, glTF, placement, visual and performance checks before adoption.',
 ])));
 s.registerTool('gear_registry_reconciliation',{...config,description:'Compare actual stable GEAR export IDs against the declarative item/weapon registry: exact bindings, declared aliases, metadata mismatch, missing IDs, ambiguous and slug collision candidates. Bounded pagination; does not modify the registry.',inputSchema:{id:z.string().regex(/^[a-z][a-z0-9_-]{0,99}$/).optional(),slot:z.string().regex(/^[a-z][a-z0-9_-]{0,79}$/).optional(),status:z.enum(['exact_binding','metadata_mismatch','source_alias_review','ambiguous','slug_collision','missing']).optional(),offset:z.number().int().min(0).max(10000).optional(),limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>response(await gearRegistryReconciliation(p,Math.min(p.limit??limit,limit)),['Read-only source reconciliation. No inferred binding, runtime availability, placement or migration approval.'])));
 s.registerTool('gear_slot_coverage',{...config,description:'Count actual GEAR catalogue definitions by slot, rarity, quality and validated ground-weapon tier/variant; does not imply runtime ownership or availability.',inputSchema:{slot:z.string().regex(/^[a-z][a-z0-9_-]{0,79}$/).optional(),limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>response(await gearSlotCoverage(p.slot,Math.min(p.limit??limit,limit)),['The source GEAR catalogue excludes any additional RPG-local definitions. Missing metadata is not guessed.'])));
 s.registerTool('asset_geometry_coverage',{...config,description:'Summarize existing manifest and declared shards by format, family or category, with declared bytes/triangles/draws and provenance-field counts.',inputSchema:{groupBy:z.enum(['format','family','category']).default('format'),limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>response(await assetGeometryCoverage(p.groupBy,Math.min(p.limit??limit,limit)),['Counts are declared metadata, not verified geometry, licences, native placements or renderer residency.'])));
 s.registerTool('validate_ground_weapon_metadata',{...config,description:'Check fictional game item metadata against the existing pure ground weapon contract and catalogue references; no model, gameplay simulation, write or placement.',inputSchema:{id:z.string().regex(/^[a-z][a-z0-9_-]{0,79}$/),name:z.string().trim().min(1).max(120),slot:z.string().regex(/^[a-z][a-z0-9_-]{0,79}$/),weapon:z.object({family:z.string().min(1).max(80),tier:z.number().int(),variant:z.string().min(1).max(80)}).strict(),assetId:z.string().regex(/^[a-z0-9-]{1,100}$/).optional()}},wrap(0,async p=>response(await validateGroundWeapon(p),['Proposal metadata only. Full RPG-local ID conflicts, merchant routing, gameplay, rendering, licence and performance still require review.'])));
 s.registerTool('generate_npc',{...config,description:'Create a deterministic, read-only NPC proposal referencing an existing registered character asset.',inputSchema:npcRequest.shape},wrap(0,async p=>response({definition:await makeNpc(npcRequest.parse(p))},npcWarnings)));
 s.registerTool('veyra_workflow_npc_station',{...config,description:'Run the read-only NPC station workflow: select the existing asset, construct and validate the proposal, and return preview instructions.',inputSchema:npcRequest.shape},wrap(0,async p=>{const request=npcRequest.parse(p);if(request.kind==='named')throw new Error('Station workflow requires a civilian or military request');const definition=await makeNpc(request);await checked(definition);return response({status:'review_required',definition,validation:{schema:true,manifest:true},preview:{viewer:definition.preview.viewer,instructions:'Paste this definition into the stage; review location, collision, behavior and budgets before placement.'}},npcWarnings);}));
 s.registerTool('validate_content',{...config,description:'Validate an NPC proposal and verify its asset provenance against the manifest.',inputSchema:{definition:npcDefinition}},wrap(0,async p=>{await checked(p.definition);return response({valid:true},['Schema and manifest checks only; gameplay, file integrity, rendering and performance are not verified.']);}));
 s.registerTool('preview_changes',{...config,description:'Review an NPC proposal without modifying files.',inputSchema:{definition:npcDefinition}},wrap(0,async p=>{const a=await checked(p.definition);return response({definition:p.definition,referencedAsset:a,filesChanged:[],preview:p.definition.request.kind==='named'?'Open asset-showroom.html and select the asset.':'Open tools/development-mcp/preview.html and paste the definition.'},['Preview is a separate stage, not an in-game placement.']);}));
 s.registerTool('veyra_platform_capabilities',{...config,description:'Report currently enforced permissions and available workflow scope.',inputSchema:{}},wrap(0,async()=>response({maximumPermission,permission:maximumPermission===0?'L0 read-only':'L1 in-memory Forge Mini',forgeAvailable:available,forgeEnabled:!!forge,writes:false,externalProviders:false,availableWorkflow:'seeded crowd station proposal',readOnlyCoverage:['gear_registry_reconciliation','mission_source_lookup','asset_quality_contract','asset_placement_lookup','gear_slot_coverage','asset_geometry_coverage','validate_ground_weapon_metadata'],unavailable:['model generation','workspace writes','staging','deployment']})));
 s.registerTool('veyra_registry_list',{...config,description:'List stable content references from the existing project content registry; results are bounded.',inputSchema:{kind:z.string().min(1).max(40),query,limit:z.number().int().min(1).max(100).optional()}},wrap(0,async p=>{const {api,registry:r,moduleCount}=await registry();if(!api.KIND_NAMES.includes(p.kind))throw new Error('Unknown content kind');const found=r.list(p.kind).filter(x=>match({ref:x.ref,name:x.name},p.query)),n=Math.min(p.limit??limit,limit);return response({moduleCount,total:found.length,records:found.slice(0,n).map(x=>({ref:x.ref,name:x.name,parent:x.parent??null,status:x.status??null})),truncated:found.length>n});}));
 s.registerTool('veyra_registry_inspect',{...config,description:'Inspect one stable content reference, its declared dependencies and existing bindings.',inputSchema:{ref:z.string().min(3).max(150)}},wrap(0,async p=>{const {registry:r}=await registry(),record=r.get(p.ref);if(!record)throw new Error('Content reference not found');const children=r.children(p.ref),ancestors=r.ancestors(p.ref),dependents=r.dependents(p.ref);return response({record,children:children.slice(0,limit),ancestors:ancestors.slice(0,limit),dependents:dependents.slice(0,limit),counts:{children:children.length,ancestors:ancestors.length,dependents:dependents.length}});}));
 s.registerTool('veyra_registry_validate',{...config,description:'Validate a candidate content module against existing modules and their dependency graph without writing.',inputSchema:{module:z.unknown()}},wrap(0,async p=>{const result=await validateCandidate(p.module);return response(result,['Validation checks content contracts and declared references, not source bindings, asset licences, runtime integration or visual quality.']);}));
 s.registerTool('veyra_workflow_mission_draft',{
  ...config,
  description:'Assemble an unbound, disabled mission module under an exact campaign, act or chapter, validate its registry references, and return objective notes for review.',
  inputSchema:missionDraftRequest.shape,
 },wrap(0,async p=>{
  const {id,name,parent,requires,objectives}=p;
  const ref=`mission:${id}`;
  const module={
   format:1,id:`draft-${id}`,version:'1.0.0',title:name,
   records:[{kind:'mission',id,name,parent,requires,status:'disabled'}],
  };
  const validation=await validateCandidate(module);
  if(!validation.valid)return response({status:'invalid_draft',ref,validation});
  return response({status:'review_required',ref,module,authoringNotes:{objectives},validation},[
   'Objectives are review notes. Gameplay steps, rewards, access and a compatible runtime binding require implementation and verification.',
  ]);
 }));
 if(forge){
  const sessionConfig={outputSchema:resultSchema,annotations:{readOnlyHint:false,destructiveHint:false,openWorldHint:false}};
  s.registerTool('veyra_forge_search',{...sessionConfig,description:'Search Forge Mini’s existing looks, items and models; no model or network call.',inputSchema:{query:z.string().max(100),kind:z.enum(['look','item','model']).optional()}},wrap(1,async p=>response({results:await forge.search(p.query,p.kind)})));
  s.registerTool('veyra_forge_create_from_look',{...sessionConfig,description:'Use Forge Mini to build and validate one temporary character from an existing look.',inputSchema:{look:z.string().regex(/^[a-z0-9_-]{1,80}$/),name:z.string().trim().min(2).max(40),role:z.string().trim().min(1).max(40).optional()}},wrap(1,async p=>response({result:await forge.create(p.look,p.name,p.role)},['In-memory character only; not placed or saved.'])));
  s.registerTool('veyra_forge_character_create',{...sessionConfig,description:'Use Forge Mini to validate and build a supplied character definition in memory.',inputSchema:{definition:z.unknown()}},wrap(1,async p=>response({result:await forge.createDefinition(p.definition)},['In-memory character only; not placed or saved.'])));
  s.registerTool('veyra_forge_character_wardrobe',{...sessionConfig,description:'Update a temporary Forge Mini character’s wardrobe through its validator.',inputSchema:{id:z.string().regex(/^[a-z0-9-]{1,40}$/),wardrobe:z.object({head:z.string().max(80).optional(),visor:z.string().max(80).optional(),neck:z.string().max(80).optional(),coat:z.string().max(80).optional(),hands:z.string().max(80).optional(),legs:z.string().max(80).optional(),boots:z.string().max(80).optional(),back:z.string().max(80).optional()}).strict()}},wrap(1,async p=>response({result:await forge.update(p.id,p.wardrobe)})));
  s.registerTool('veyra_forge_character_list',{...sessionConfig,description:'List the temporary Forge Mini characters in this MCP session.',inputSchema:{}},wrap(1,async()=>response({characters:await forge.list()})));
  s.registerTool('veyra_forge_character_validate',{...sessionConfig,description:'Run Forge Mini’s field, set and game-builder checks on a session character or the entire session.',inputSchema:{id:z.string().regex(/^[a-z0-9-]{1,40}$/).optional()}},wrap(1,async p=>response({result:await forge.validate(p.id)})));
  s.registerTool('veyra_forge_character_get',{...sessionConfig,description:'Get a checked Forge Mini session character and its game-builder metrics.',inputSchema:{id:z.string().regex(/^[a-z0-9-]{1,40}$/)}},wrap(1,async p=>response({result:await forge.get(p.id)})));
  s.registerTool('veyra_forge_export',{...sessionConfig,description:'Return a Forge Mini content package after current project registry validation; does not write files.',inputSchema:{title:z.string().trim().min(1).max(100)}},wrap(1,async p=>response({result:await forge.export(p.title)},['Package is not staged, integrated, visually accepted or saved.'])));
 }
 s.registerPrompt('veyra_npc_station_workflow',{description:'Review a seeded station NPC using the existing tools.',argsSchema:{name:z.string().min(1).max(80),location:z.string().min(1).max(80)}},({name,location})=>({messages:[{role:'user',content:{type:'text',text:`Call veyra_workflow_npc_station for ${JSON.stringify(name)} at ${JSON.stringify(location)} with a reviewed seed and coordinates; it selects the existing asset and validates the proposal. Review the preview, location, collision and budgets before explicit integration. Stop on validation failure; do not claim it is placed or saved.`}}]}));
 s.registerResource('npc-workflow','veyra://workflows/npc',{description:'NPC proposal workflow'},async uri=>({contents:[{uri:uri.href,mimeType:'text/plain',text:'Generate and validate a proposal; preview a seeded station in preview.html, then explicitly integrate through placeDevelopmentNpc and test in the existing game. The server writes no files.'}]}));
 return s;
}
