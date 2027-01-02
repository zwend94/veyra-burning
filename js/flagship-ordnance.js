// Gun and capacitor settings for player-operated capital hardpoints.
export const PRIMARY_COMMAND = Object.freeze({ damage: 1.5, scale: 1.5, color: 0x16dc82 });
export const ORDNANCE = Object.freeze({
  missile: Object.freeze({ name: 'Missiles', mount: 'turret', cooldown: 3.2, stores: 2, range: 2350, speed: 460, damage: 74,
    color: 0xffa32d, width: 1.2, length: 16, turn: .7, sound: 'missile', pitch: .95 }),
  ion: Object.freeze({ name: 'Ion beam', mount: 'turret', cooldown: 4.4, stores: 3, range: 1800, speed: 2800, damage: 68,
    color: 0x3a9bff, width: 1.25, length: 62, turn: 0, sound: 'domlaser', pitch: .65 }),
  torpedo: Object.freeze({ name: 'Proton torpedoes', mount: 'battery', cooldown: 6.8, stores: 5, range: 2900, speed: 375, damage: 148,
    color: 0xb54fff, width: 2.8, length: 24, turn: .22, sound: 'missile', pitch: .46 }),
});
export const ORDNANCE_KEYS = Object.freeze(Object.keys(ORDNANCE));
export const LOCK_TIME = .65;
export const LOCK_CONE = .82;
