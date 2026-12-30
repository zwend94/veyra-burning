// Canonical asset id -> generator. `profile` is the look baked into the file;
// other regions tint it at run time through js/regional-asset-variants.js.
// `reach` is the occlusion distance and `minCut` the smallest bevel a medium
// variant keeps, both in metres.
import { cargoTug, surveySkiff } from './spacecraft.mjs';
import { dockingArm, habitatRing, hangarBay, stationHub } from './orbital.mjs';
import { cornerShop, transitShelter } from './structures.mjs';
import { diningBooth, transitCase } from './furnishings.mjs';
import { envoyResidence, retailCounter, tavernBar } from './civic.mjs';

export const GENERATORS = {
  'cargo-tug': { build: cargoTug, profile: 'veyra', reach: 1.6 },
  'elyndra-monitoring-skiff': { build: surveySkiff, profile: 'elyndra', reach: .9, grime: .1 },
  'docking-arm': { build: dockingArm, profile: 'veyra', reach: 2, grime: .1 },
  'station-hub': { build: stationHub, profile: 'veyra', reach: 3, grime: .08, minCut: .1 },
  'station-ring': { build: habitatRing, profile: 'veyra', reach: 2, grime: .08, minCut: .1 },
  'hangar-bay': { build: hangarBay, profile: 'veyra', reach: 2, grime: .12, minCut: .1 },
  'metro-corner-storefront': { build: cornerShop, profile: 'zenith', reach: 1.4 },
  'transit-stop': { build: transitShelter, profile: 'veyra', reach: .9, minCut: .03 },
  'zenith-dining-booth': { build: diningBooth, profile: 'zenith', reach: .6, grime: .15, minCut: .03 },
  'cargo-crate': { build: transitCase, profile: 'veyra', reach: .3, minCut: .02 },
  'tavern-bar': { build: tavernBar, profile: 'veyra', reach: .5, grime: .14, minCut: .045 },
  'zenith-retail-counter': { build: retailCounter, profile: 'zenith', reach: .8, grime: .1, minCut: .045 },
  'dominion-envoy-residence': { build: envoyResidence, profile: 'veyra', reach: 1.4, grime: .1, minCut: .05 },
};
