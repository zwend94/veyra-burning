// Optional format-2 state. Act I's chapter numbers, flags and rewards don't move.
export const ACT_I_END = 8;
export const ENDINGS = ['charter', 'council', 'continuity'];
export const UG_ENDINGS = ['bell', 'treaty', 'floor'];
const plain = o => o != null && typeof o === 'object' && !Array.isArray(o);
const FLAGS = ['started', 'metVane', 'hollowPush', 'hollowPull', 'hollow', 'stillwater', 'counterPush', 'counterPull', 'keystone', 'truth'];
const CHOICES = { disposition: ['teach', 'keep'], ending: ENDINGS, liftRecord: ['totals', 'witnesses'] };
export function cleanVeyraCampaign(o) {
  if (!plain(o) || o.started !== 1) return undefined;
  const r = {};
  for (const key of FLAGS) if (o[key] === 1) r[key] = 1;
  for (const [key, values] of Object.entries(CHOICES)) if (values.includes(o[key])) r[key] = o[key];
  if (!r.ending) delete r.liftRecord;
  if (plain(o.companions)) {
    const c = {};
    for (const key of ['tamsin', 'deke', 'moth', 'vane', 'sprat']) {
      if (o.companions[key] === 'kept' || o.companions[key] === 'released' || o.companions[key] === 'apart') c[key] = o.companions[key];
    }
    if (Object.keys(c).length) r.companions = c;
  }
  return r;
}
export function campaignEndingOptions({ align = 0, kindling = 0, traders = 0, dominion = 0, published = false, tamsin = 0 }) {
  // No alignment dictates morality. Network, earlier testimony and tempo
  // provide different ways to muster a viable mandate. Charter is always open.
  return {
    charter: true,
    council: align >= 15 || traders >= 28 || (published && tamsin >= 10),
    continuity: align <= -15 || dominion >= 0 || kindling >= 55,
  };
}
export function cleanUndergroundContinuation(o) {
  if (!plain(o)) return o;
  const r = { ...o };
  if (r.ch != null && (!Number.isInteger(r.ch) || r.ch < 1 || r.ch > 12)) delete r.ch;
  for (const [k, values] of Object.entries({
    leadsFirst: ['hand', 'choir'], witness: ['sprat', 'records'], parley: ['floor', 'syndicate', 'kindling'],
    ingress: ['service', 'papers', 'fight'], evidence: ['schedule', 'subjects', 'staff'],
    venn: ['release', 'detain'], hearing: ['share', 'seal', 'sell'], pillar: ['floor', 'kindling', 'syndicate'],
    dannet: ['named', 'protected'], spratWitness: ['kept', 'released'], lift: ['hold', 'isolate', 'yield'], ending: UG_ENDINGS,
  })) if (r[k] != null && !values.includes(r[k])) delete r[k];
  return r;
}
