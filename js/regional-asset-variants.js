import { registerAssetVariant } from './asset-variants.js';
import { PLANET_VISUAL_PROFILES } from './planet-visual-profiles.js';

const finishes = {
  civicCeramic: {
    'Workshop matte': {tint:[.84,.94,.92],roughness:.79,metalness:.04},
    'Brushed metal': {tint:[.96,.77,.59],roughness:.62,metalness:.45},
  },
  // Civic surface vocabulary retains the authored form and emissive signs.
  surfacePorcelain: {
    'Workshop matte':{tint:[.94,.97,.96],roughness:.72,metalness:.025},
    'Brushed metal':{tint:[.95,.83,.64],roughness:.54,metalness:.49},
  },
  marketCeramic: {
    'Workshop matte':{tint:[.91,.96,.93],roughness:.61,metalness:.035},
    'Brushed metal':{tint:[.91,.79,.60],roughness:.48,metalness:.52},
  },
  fieldInstrument: {
    'Workshop matte':{tint:[.79,.85,.92],roughness:.79,metalness:.06},
    'Brushed metal':{tint:[.85,.90,.94],roughness:.64,metalness:.43},
  },
  weatheredRelic: {
    // Preserve original archaeological colours; only age the surface response.
    'Workshop matte':{roughness:.96,metalness:.015},
  },
  researchCeramic: {
    'Workshop matte': {tint:[.73,.93,.96],roughness:.6,metalness:.08},
    'Brushed metal': {tint:[.76,.91,.97],roughness:.42,metalness:.55},
  },
  saltExposure: {
    'Workshop matte': {tint:[.8,.93,.95],roughness:.9,metalness:.05},
    'Brushed metal': {tint:[.76,.86,.85],roughness:.78,metalness:.3},
  },
  // Salt-air field furniture is less glossy than orbital consoles; retained
  // original sign/indicator surfaces are not recoloured.
  coastalEnamel: {
    'Workshop matte':{tint:[.85,.96,.90],roughness:.66,metalness:.06},
    'Brushed metal':{tint:[.80,.88,.89],roughness:.58,metalness:.43},
  },
  marineInstrument: {
    'Workshop matte': {tint:[.66,.9,.96],roughness:.58,metalness:.08},
    'Brushed metal': {tint:[.78,.91,.94],roughness:.44,metalness:.52},
  },
  courtBrass: {
    'Workshop matte': {tint:[.87,.9,.79],roughness:.7,metalness:.06},
    'Brushed metal': {tint:[.98,.8,.56],roughness:.44,metalness:.58},
  },
  desertService: {
    'Workshop matte': {tint:[.95,.83,.68],roughness:.91,metalness:.04},
    'Brushed metal': {tint:[.84,.76,.64],roughness:.84,metalness:.28},
  },
  // The frontier uses dry lime/clay and reused iron, not polished orbital alloy.
  frontierAdobe: {
    'Workshop matte': {tint:[.96,.85,.69],roughness:.94,metalness:.015},
    'Brushed metal': {tint:[.81,.74,.61],roughness:.83,metalness:.34},
  },
  // Public waterworks and green civic furniture use a maintained ceramic finish.
  oasisCeramic: {
    'Workshop matte': {tint:[.89,.96,.84],roughness:.6,metalness:.025},
    'Brushed metal': {tint:[.95,.85,.64],roughness:.5,metalness:.52},
  },
  // Copper Ledger's permanent civilian infrastructure carries local patina.
  copperAssembly: {
    'Workshop matte': {tint:[.95,.80,.63],roughness:.79,metalness:.12},
    'Brushed metal': {tint:[.94,.68,.48],roughness:.68,metalness:.57},
  },
  waterService: {
    'Workshop matte': {tint:[.85,.95,.83],roughness:.67,metalness:.08},
    'Brushed metal': {tint:[.83,.87,.76],roughness:.56,metalness:.48},
  },
  carrierHarness: {
    'Brushed metal': {tint:[.95,.76,.57],roughness:.87,metalness:.22},
  },
  stallHardware: {
    'Brushed metal': {tint:[.73,.88,.77],roughness:.67,metalness:.29},
  },
  surveyHardware: {
    'Brushed metal': {tint:[.94,.84,.53],roughness:.53,metalness:.41},
  },
  orbitalAlloy: {
    'Workshop matte': {tint:[.77,.85,.9],roughness:.67,metalness:.12},
    'Brushed metal': {tint:[.93,.96,.98],roughness:.48,metalness:.62},
  },
  orbitalFreight: {
    'Workshop matte': {tint:[.95,.83,.65],roughness:.87,metalness:.06},
    'Brushed metal': {tint:[.82,.82,.81],roughness:.73,metalness:.38},
  },
  reliefFittings: {
    'Workshop matte': {tint:[.87,.96,.91],roughness:.59,metalness:.07},
    'Brushed metal': {tint:[.76,.89,.91],roughness:.52,metalness:.46},
  },
  // Distinguish rain-exposed civic masonry, shop enamel and utility iron.
  // Emissive/glass slots are not overridden: signs and route lights stay legible.
  urbanBrick: {
    'Workshop matte': {tint:[.91,.80,.72],roughness:.88,metalness:.025},
    'Brushed metal': {tint:[.84,.82,.81],roughness:.65,metalness:.43},
  },
  civicStone: {
    'Workshop matte': {tint:[.94,.96,.93],roughness:.79,metalness:.025},
    'Brushed metal': {tint:[.87,.82,.73],roughness:.51,metalness:.55},
  },
  shopEnamel: {
    'Workshop matte': {tint:[.89,.91,.95],roughness:.53,metalness:.08},
    'Brushed metal': {tint:[.89,.92,.95],roughness:.42,metalness:.6},
  },
  utilityIron: {
    'Workshop matte': {tint:[.78,.81,.83],roughness:.90,metalness:.08},
    'Brushed metal': {tint:[.87,.85,.83],roughness:.76,metalness:.49},
  },
  rainService: {
    'Workshop matte': {tint:[.83,.84,.85],roughness:.85,metalness:.06},
    'Brushed metal': {tint:[.8,.84,.88],roughness:.62,metalness:.43},
  },
};

function regional(planet, finishesByAsset) {
  if (!PLANET_VISUAL_PROFILES[planet]) throw new Error('Unknown visual profile: ' + planet);
  return Object.freeze(Object.fromEntries(Object.entries(finishesByAsset).map(([assetId,recipe]) => {
    const {finish,geometryByQuality,marking} = typeof recipe === 'string' ? {finish:recipe} : recipe;
    const id = planet + '/' + finish + '/' + assetId;
    const base=finishes[finish];
    const materials=marking ? {...base,'Workshop matte':{...base['Workshop matte'],marking}} : base;
    registerAssetVariant({id, assetId, planet, materials, finish, geometryByQuality});
    return [assetId, id];
  })));
}

export const CHANDRA_CIVIC_VARIANTS = regional('chandra', {
  'zenith-dining-booth':'civicCeramic',
  'command-console':{finish:'researchCeramic',geometryByQuality:{low:'station-twin',medium:'station-twin'}},
  'zenith-retail-counter':'civicCeramic',
});
// Surface installations are distinct from orbital research fittings; no
// geometry substitution is requested and Listener-specific models stay original.
export const CHANDRA_SURFACE_VARIANTS = regional('chandra', {
  'civic-monument':'surfacePorcelain', 'civic-plaza-pool':'surfacePorcelain',
  'residence-stack':'surfacePorcelain', 'transit-stop':'surfacePorcelain',
  'metro-civic-colonnade':'surfacePorcelain', 'witness-terminal':'fieldInstrument',
  'chandra-garden-arcade':'marketCeramic', 'table-set':'marketCeramic',
  'market-arcade':'marketCeramic', 'command-console':'fieldInstrument',
  'cargo-crate':'fieldInstrument', 'ruin-stela':'weatheredRelic',
});
export const ELYNDRA_VARIANTS = regional('elyndra', {
  'metro-transit-platform':'saltExposure', 'zenith-retail-counter':'saltExposure',
  'pump-skid':'saltExposure', 'table-set':'saltExposure',
  'zenith-hub-observatory-console':'marineInstrument', 'holo-table':'marineInstrument',
  'command-console':'marineInstrument', 'cargo-crate':'saltExposure',
  'elyndra-monitoring-skiff':{finish:'marineInstrument',marking:{band:[.58,.93],above:.12,color:[.16,.72,.78]}},
  'cargo-tug':'saltExposure',
});
// Only the surface consumers use these expanded field/civic recipes; orbital
// imports retain the original ELYNDRA_VARIANTS map and existing identities.
export const ELYNDRA_SURFACE_VARIANTS = Object.freeze({...ELYNDRA_VARIANTS,...regional('elyndra', {
  'witness-terminal':'marineInstrument', 'elyndra-field-canopy':'coastalEnamel',
  'glass-expanse-salvage':'saltExposure', 'zenith-game-console':'coastalEnamel',
})});
export const HABES_VARIANTS = regional('habes', {
  'zenith-retail-counter':'courtBrass', 'zenith-berth-suite':'courtBrass',
  'zenith-dining-booth':'courtBrass', 'habes-reception-terrace':'courtBrass',
});
export const KHARUUN_VARIANTS = regional('kharuun', {
  'pump-skid':'desertService', 'cargo-crate':'desertService',
  'kharuun-condenser':'desertService', 'kharuun-cistern':'desertService',
  'kharuun-windpump':'desertService',
  'kharuun-hab':'frontierAdobe', 'kharuun-stall':'frontierAdobe',
  'tavern-bar':'frontierAdobe', 'table-set':'oasisCeramic',
  'deck-lamp':'frontierAdobe', 'command-console':'waterService',
  'chandra-garden-arcade':'oasisCeramic','civic-plaza-pool':'oasisCeramic',
  'station-hub':'copperAssembly', 'station-ring':'copperAssembly',
  'docking-arm':'copperAssembly', 'hangar-bay':'copperAssembly',
  'cargo-tug':{finish:'copperAssembly',marking:{band:[1.15,1.65],above:.24,color:[.78,.46,.17]}},
  'relief-shuttle':{finish:'waterService',marking:{band:[-.72,-.28],above:.12,color:[.24,.62,.44]}},
  'witness-terminal':'waterService',
  // Preserve the regional activities' unchanged envelopes and prompt geometry.
  'glass-expanse-salvage':'desertService', 'redscar-wash-gauge':'waterService',
  'irongrave-verifier-desk':'copperAssembly',

  // The metallic hips primitive is equipment hardware. The shared matte
  // material also covers skin and is deliberately outside these recipes.
  'dockhand':'carrierHarness', 'market-vendor':'stallHardware',
  'kharuun-field-surveyor':'surveyHardware',
});
export const VEYRA_VARIANTS = regional('veyra', {
  'metro-transit-platform':'rainService',
  'metro-sidewalk-service':'rainService', 'metro-civic-colonnade':'civicStone',
  'metro-corner-storefront':'shopEnamel', 'table-set':'shopEnamel',
  'tower-podium':'urbanBrick', 'storefront-provisions':'shopEnamel',
  'dominion-envoy-residence':'civicStone','road-pylon':'utilityIron',
  'civic-monument':'civicStone','dominion-admin-block':'civicStone',
  'station-hub':'orbitalAlloy', 'station-ring':'orbitalAlloy',
  'docking-arm':'orbitalFreight', 'hangar-bay':'orbitalFreight',
  'cargo-tug':{finish:'orbitalFreight',marking:{band:[1.15,1.65],above:.24,color:[.95,.47,.09]}},
  'relief-shuttle':{finish:'reliefFittings',marking:{band:[-.72,-.28],above:.12,color:[.64,.90,.77]}},
});
