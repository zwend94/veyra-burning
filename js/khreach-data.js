// Forgotten Reach uses the existing Kharuun terrain and ground vehicle.
// Coordinates are world metres on the same surface as Ashwater/Wells.
export const REACH = { x: 785, z: -655 };
const q = (x, z) => ({ x: REACH.x + x, z: REACH.z + z });
export const REACH_SITES = {
  square: q(0, 18), pad: q(-55, 12), spawn: q(-34, 16), keeper: q(-12, 11),
  market: q(24, 13), surveyor: q(20, -14),
  gate: q(0, -26), arch: q(-25, -43), plate: q(25, -47), vault: q(0, -64),
  sample1: q(-48, -25), sample2: q(44, -3), sample3: q(39, 47),
};
export const REACH_TRAIL = [[700,120],[680,-100],[695,-310],[720,-460],[760,-550],[785,-605],[785,-625]];
export const REACH_FLAT = { ...REACH, r: 100, fade: 50, y: 0 };
