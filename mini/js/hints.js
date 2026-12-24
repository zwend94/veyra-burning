// Control prompts for the lessons of the opening flight, in the words of whatever the player is holding.
// coach names the touch controls to light up (style.css).
import { inp } from './input.js';

const LESSON = {
  lift: { keys: [['Space', 'Rise'], ['W', 'Go'], ['Mouse', 'Steer']], pad: [['A', 'Rise'], ['Left stick up', 'Go'], ['Right stick', 'Steer']], touch: [['Up', 'Rise'], ['Speed slider', 'Go'], ['Left thumb', 'Steer']], coach: 'thr jump' },
  match: { keys: [['W', 'Faster'], ['S', 'Slower']], pad: [['Left stick up', 'Faster'], ['Left stick down', 'Slower']], touch: [['Speed slider', 'Set it to match her']], coach: 'thr' },
  shoot: { keys: [['Mouse', 'Aim'], ['Left button', 'Fire'], ['R', 'Pick a target']], pad: [['Right stick', 'Aim'], ['RT', 'Fire'], ['Y', 'Pick a target']], touch: [['Left thumb', 'Aim'], ['Fire', 'Hold'], ['Target', 'Pick one']], coach: 'fire target' },
  evade: { keys: [['Shift', 'Boost'], ['A A or D D', 'Roll, shots miss']], pad: [['RB', 'Boost'], ['D-pad down', 'Roll, shots miss']], touch: [['Boost', 'Hold'], ['Roll', 'Shots miss']], coach: 'boost roll' },
  lead: { keys: [['S', 'Slow down if she falls behind']], pad: [['Left stick down', 'Slow down if she falls behind']], touch: [['Speed slider', 'Slow down if she falls behind']], coach: 'thr' },
  land: { keys: [['S', 'Slow'], ['C', 'Sink'], ['E', 'Land']], pad: [['Left stick down', 'Slow'], ['B', 'Sink'], ['X', 'Land']], touch: [['Speed slider', 'Stop'], ['Down', 'Sink'], ['Land', 'Set down']], coach: 'thr down act' },
};
export const device = () => (inp.touch ? 'touch' : inp.dev === 'pad' ? 'pad' : 'keys');
export const hint = q => { const k = typeof q === 'function' ? q() : q; return LESSON[k] ? { keys: LESSON[k][device()], coach: LESSON[k].coach } : null; };
