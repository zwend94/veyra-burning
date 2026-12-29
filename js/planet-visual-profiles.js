// Shared visual direction. Geometry and use restrictions matter as much as colour.
// Source: docs/ART_BIBLE.md §17. Profiles do not grant narrative or placement approval.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

export const PLANET_VISUAL_PROFILES = freeze({
  veyra: {
    geometry: ['vertical industrial layers', 'inhabited passages', 'metro terraces'],
    materials: ['brick', 'iron', 'concrete', 'glazed storefronts'],
    weathering: ['soot', 'rain wear', 'local repairs'],
    uses: ['metropolitan', 'corporate', 'industrial', 'luxury'],
    restrictions: ['Preserve district silhouettes and established signs', 'Reserve violet faction markings for Dominion'],
  },
  kharuun: {
    geometry: ['broad basins', 'wind-cut rock', 'field structures', 'patched plate'],
    materials: ['ochre stone', 'salvaged metal', 'canvas'],
    weathering: ['wind abrasion', 'dust', 'field repairs'],
    uses: ['desert', 'mining', 'frontier'],
    restrictions: ['Retain oasis green and water infrastructure', 'Preserve existing skiff silhouettes'],
  },
  habes: {
    geometry: ['layered garden terraces', 'axial courtyards', 'curved hospitality interiors'],
    materials: ['ivory stone', 'jade', 'brass', 'indigo accents'],
    weathering: ['worn service paths', 'restrained patina'],
    uses: ['diplomatic', 'monumental', 'hospitality'],
    restrictions: ['Keep public entrances distinct from optional guest wings', 'Use original ceremonial motifs'],
  },
  elyndra: {
    geometry: ['curved terraces', 'coastal platforms', 'forest canopy', 'research instruments'],
    materials: ['weathered pale stone', 'basalt', 'marine fittings'],
    weathering: ['salt exposure', 'water wear', 'volcanic deposits'],
    uses: ['coastal', 'maritime', 'scientific', 'volcanic'],
    restrictions: ['Keep local regions visually distinct', 'Preserve bounded underwater visibility'],
  },
  chandra: {
    geometry: ['garden courtyards', 'accessible civic halls', 'arcades', 'public tables'],
    materials: ['pale ceramic', 'stone', 'planting'],
    weathering: ['maintained civic surfaces', 'garden and river exposure'],
    uses: ['botanical', 'civic', 'residential', 'ceremonial'],
    restrictions: ['Keep civic entrances and public tables visible', 'Use original civic forms'],
  },
});
