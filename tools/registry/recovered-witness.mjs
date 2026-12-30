// Exact original held props from the earlier native quality checkpoint.
// They are catalogue-only candidates until the existing Copper interior cap
// and other native placements have an independently verified admission policy.
export const rows=Object.fromEntries(['medium','high'].map(label=>[`witness-terminal-${label}`,{
  path:`props/witness-terminal-${label}`,family:'quiet-works',facing:'+Z',
  title:`Quiet Works witness terminal — recovered ${label} candidate`,
  use:'Held native-quality candidate for witness-terminal; no automatic substitution or gameplay activation. Review-only explicit asset inspection.',
  source:'tools/build-asset-library.mjs',
  sourceUrl:'https://github.com/zwend94/veyra-burning/blob/2956086102b354d12b28ad3939376dda7079891b/tools/build-asset-library.mjs',
  lod:`Recovered ${label} geometry for canonical witness-terminal; pending scoped quality admission`,
  optimization:'Original compact indexed vertex-colour geometry; no external assets.',
  status:'Exception — recovered exact original, automatic quality selection intentionally disabled',
}]));
