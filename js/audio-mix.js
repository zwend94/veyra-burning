export const AUDIO_CHANNELS = Object.freeze(['music','ambience','dialogue','interface','effects']);
const MIX_KEY = 'vb-audio-mix-v1';
export const unit = (value, fallback = 1) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;

export function readAudioMix(storage) {
  let data;
  try { data = JSON.parse(storage?.getItem(MIX_KEY)); } catch {}
  return Object.fromEntries(AUDIO_CHANNELS.map(name => [name, {
    volume: unit(data?.[name]?.volume),
    muted: data?.[name]?.muted === true,
  }]));
}

export function writeAudioMix(storage, mix) {
  try { storage?.setItem(MIX_KEY, JSON.stringify(mix)); } catch {}
}

export function audioPosition(p) {
  if (!p) return null;
  const xyz = Array.isArray(p) ? [p[0], p[1], p[2]] : [p.x, p.y, p.z];
  return xyz.every(Number.isFinite) ? xyz : null;
}

export function spatialSound(source, listener, right, range = 80) {
  if (!source || !listener) return { gain: 1, pan: 0 };
  const x = source[0] - listener[0], y = source[1] - listener[1], z = source[2] - listener[2];
  const distance = Math.hypot(x,y,z);
  const limit = Math.max(1,Number.isFinite(range) ? range : 80);
  const linear = 1 - unit((distance - limit * .1) / (limit * .9));
  const pan = distance && right ? (x * right[0] + y * right[1] + z * right[2]) / distance : 0;
  return { gain: linear * linear, pan: Math.max(-1,Math.min(1,pan)) };
}
