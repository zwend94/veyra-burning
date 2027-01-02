// Optional Format-2 record. Unknown sibling arc records belong to other stories.
export const VALECH_CUSTODY = ['witness', 'public', 'meter', 'declined'];
export function cleanValech(o) {
  if (o == null || typeof o !== 'object' || Array.isArray(o)) return undefined;
  const r = {};
  for (const key of ['receipt', 'contact']) if (o[key] === 1) r[key] = 1;
  if (VALECH_CUSTODY.includes(o.custody)) r.custody = o.custody;
  return Object.keys(r).length ? r : undefined;
}
