// Format-2 deliberately partitions extended gear/bag records then appends
// them at load. Compare all persistent records by stable identity rather than
// serialisation order; do not drop fields, quantities, UIDs or equipped slots.
export function economySaveComparison(input){
  const o=typeof input==='string'?JSON.parse(input):structuredClone(input);
  // Runtime statistics were excluded by the existing economy assertion.
  delete o.stats;
  if(Array.isArray(o.inventory))o.inventory.sort((a,b)=>a.uid-b.uid);
  if(Array.isArray(o.bag))o.bag.sort((a,b)=>a.id.localeCompare(b.id));
  const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
  return JSON.stringify(stable(o));
}
