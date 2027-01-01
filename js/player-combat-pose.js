import { clamp, damp } from './core.js';

// Observe the committed player state one pose tick after the combat update.
// Heat is added only when a firearm actually fires. Cooldown increases alone
// also happen on weapon changes and dry fire.
export function sampleCombatPose(pose, player, dt, armed) {
  const { energy, cd, weapon, hp, since, hot } = player;
  const fired = armed && weapon === pose.weapon && energy > pose.energy + .002 && cd > pose.cd + .005;
  const damage = since < .2 && hp < pose.hp ? pose.hp - hp : 0;
  const recoil = fired ? clamp(energy - pose.energy, .05, .24) : 0;
  const flinch = damage ? clamp(.24 + damage * .029, .3, .92) : 0;
  pose.recoil = Math.max(recoil, (pose.recoil || 0) * Math.exp(-22 * dt));
  pose.flinch = Math.max(flinch, (pose.flinch || 0) * Math.exp(-8 * dt));
  pose.vent = damp(pose.vent || 0, armed && hot ? 1 : 0, 9, dt);
  pose.energy = energy;
  pose.cd = cd;
  pose.weapon = weapon;
  pose.hp = hp;
  return pose;
}
