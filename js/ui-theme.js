// Galactic Noir display palette for the radar and map canvases. These
// colours match css/theme.css; neither faction mechanics nor 3D materials
// depend on them. Keep semantic distinctions independent of faction liveries.
export const UI_THEME = Object.freeze({
  background: '#080810', surface: '#151222', accent: '#792CE8', highlight: '#B66CFF',
  hostile: '#D92345', navigation: '#35D9EF', text: '#EDEAF7', muted: '#A5A1B8',
  raised: '#262138', selected: '#312254', dangerText: '#FF7895', dangerSurface: '#43152A',
  npc: '#F0A36B', job: '#9DECF6', rare: '#F3A5DE', warning: '#FFD36B', friendlyDark: '#163B48', focus: '#D2B3FF',
});

export const BLIP_COLORS = Object.freeze({
  story: UI_THEME.highlight, job: UI_THEME.job, place: UI_THEME.navigation,
  enemy: UI_THEME.hostile, hostile: UI_THEME.hostile, ally: UI_THEME.navigation,
  way: UI_THEME.text, npc: UI_THEME.npc, civil: UI_THEME.muted, lift: UI_THEME.text,
});

// Canvas 2D doesn't resolve CSS custom properties. Compute its translucent
// colours once per combination rather than allocating fresh strings per frame.
const alphas = new Map();
export function uiAlpha(hex, opacity) {
  const key = hex + '/' + opacity;
  if (!alphas.has(key)) {
    const value = Number.parseInt(hex.slice(1), 16);
    alphas.set(key, `rgba(${value >> 16},${(value >> 8) & 255},${value & 255},${opacity})`);
  }
  return alphas.get(key);
}
