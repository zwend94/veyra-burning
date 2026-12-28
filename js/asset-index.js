// Category/subtype indexing is based on the authoritative manifest, never the
// acquisition source. Additions are discoverable without any viewer code change.
export const ASSET_CATEGORIES=['Spacecraft','Vehicles','Characters','Architecture','Equipment','Furniture','Environment','Hush artifacts'];
const cap=s=>String(s||'').replaceAll('-',' ').replace(/^./,c=>c.toUpperCase());
export function assetCategory(row){
 const dir=row.path.split('/')[1],family=row.family||'',id=row.id;
 if(dir==='ships')return ['Spacecraft',cap(family||'craft')];
 if(dir==='vehicles'||/runabout|speeder|rover|hoverbike/.test(id))return ['Vehicles',cap(family||'ground vehicles')];
 if(dir==='characters')return ['Characters',cap(family||'cast')];
 if(/listener|hush|tacet|sanctum|stillblade|keystone/.test(family+' '+id))return ['Hush artifacts',cap(family||'artifact')];
 if(/furniture|table|chair|seat|bed|bench|bar|booth|suite/.test(family+' '+id))return ['Furniture',cap(family||'furnishings')];
 if(dir==='buildings'||dir==='interiors')return ['Architecture',cap(family||dir)];
 if(dir==='environments')return ['Environment',cap(family||'landmark')];
 if(/cargo|crate|storage/.test(id))return ['Equipment','Cargo equipment'];
 if(/solar|pump|wind|condenser|cistern/.test(id))return ['Equipment','Power and utility'];
 if(/console|terminal|desk|station-/.test(id))return ['Equipment','Interactive terminals'];
 return ['Equipment',cap(family==='external-validation'?'props':family||'props')];
}
export function assetCatalogue(rows,ledger={}){
 return rows.filter(r=>r.format==='glb').map(r=>{
   const [category,subtype]=assetCategory(r),u=ledger[r.id]||{};
   return {...r,category,subtype,status:u.status||'Registered; gameplay placement not recorded',locations:u.locations||'No verified consumer in the utilization ledger'};
 }).sort((a,b)=>ASSET_CATEGORIES.indexOf(a.category)-ASSET_CATEGORIES.indexOf(b.category)||a.subtype.localeCompare(b.subtype)||a.title.localeCompare(b.title));
}
export function browseAssets(index,category,subtype='all'){return index.filter(a=>(category==='all'||a.category===category)&&(subtype==='all'||a.subtype===subtype));}
