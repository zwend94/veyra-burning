// Canonical asset id -> generator. `profile` is the look baked into the file;
// other regions tint it at run time through js/regional-asset-variants.js.
import { cargoTug } from './spacecraft.mjs';

export const GENERATORS = {
  'cargo-tug': { build: cargoTug, profile: 'veyra', reach: 1.6 },
};
