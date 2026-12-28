// Filter only the already-disclosed destination rows supplied by the active map.
// No registry traversal, hidden discoveries, objective mutation or save fields.
export const normalizeSearch = value => typeof value==='string'
  ? value.slice(0,96).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ') : '';
export function matchesDestination(place,query) {
  const words=normalizeSearch(query); if(!words)return true;
  const text=normalizeSearch([place?.name,place?.group,place?.what].filter(v=>typeof v==='string').join(' '));
  return words.split(' ').every(word=>text.includes(word));
}
