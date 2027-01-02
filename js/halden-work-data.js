// The morning shift outside Odessa's: where three townsfolk work and how they bend
// doing it. Plain data and arithmetic, so anim-player.js and a test can read it.
// Positions are bay metres [x, z] (odessa-bay-data.js); the open front faces +z
// and the port's landing apron lies beyond it.
export const WORK_POSTS = Object.freeze({
  repair: Object.freeze({ name: 'Rook', job: 'mechanic', at: [-3.9, -4], face: [-1, 0], coat: 0xb8552f, seed: 5101 }),
  stock: Object.freeze({ name: 'Ilo Brenn', job: 'cargo porter', at: [7.5, 20], face: [0, -1], turn: [1, 0], coat: 0xd9a441, seed: 5102 }),
  patrol: Object.freeze({ name: 'Warden Dova', job: 'dock warden', from: [11, 22], to: [-11, 22], coat: 0x2b4a6a, seed: 5103 }),
});
// The porter's two stacks. The crate being moved rests on one, then the other.
export const CRATE = .55;
export const STACKS = Object.freeze([[7.5, 18.9], [8.6, 20]].map(Object.freeze));
export const STOCK_CYCLE = 8, PATROL_SPEED = 1.05, PATROL_REST = 3.5;
export const WORK_RANGE = 45; // past this nobody can read a hand, so the plain crowd pose serves

const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// Where the porter is in one crate move: bend (0 upright, 1 reaching), turn (0 source,
// 1 destination) and where the crate is: 0 on the source, 1 in hand, 2 set down.
export function stockBeat(t) {
  const p = ((t % STOCK_CYCLE) + STOCK_CYCLE) % STOCK_CYCLE / STOCK_CYCLE;
  const bend = p < .18 ? ease(p / .18) : p < .3 ? 1 - ease((p - .18) / .12) : p < .5 ? 0 : p < .62 ? ease((p - .5) / .12) : p < .74 ? 1 - ease((p - .62) / .12) : 0;
  const turn = p < .3 ? 0 : p < .5 ? ease((p - .3) / .2) : p < .74 ? 1 : 1 - ease((p - .74) / .26);
  return { bend, turn, crate: p < .18 ? 0 : p < .62 ? 1 : 2 };
}

// Writes over the crowd's hinge angles (crowd.js posture): hip and knee for the left
// leg then the right, shoulder and elbow likewise, lean, head turn.
export function workPose(kind, t, stride, pose) {
  if (kind === 'repair') {
    // two turns of the spanner, a pause to look, again
    const pull = t % 5 < 3.4 ? Math.sin(t * 5.2) : 0;
    pose[0] = -.2; pose[1] = .34; pose[2] = .12; pose[3] = .14;
    pose[4] = -.95; pose[5] = -.35; pose[6] = -.85 + pull * .2; pose[7] = -.75 - pull * .38;
    pose[8] = .34; pose[9] = t % 5 < 3.4 ? 0 : .22 * Math.sin(t * 2);
  } else if (kind === 'stock') {
    const { bend, crate } = stockBeat(t), holding = crate === 1, reach = Math.max(bend, holding ? .45 : 0);
    pose[0] = pose[2] = -.32 * bend; pose[1] = pose[3] = .55 * bend;
    pose[4] = pose[6] = -.15 - reach * .75; pose[5] = pose[7] = holding ? -.9 + bend * .6 : -.2 - bend * .2;
    pose[8] = .04 + .55 * bend; pose[9] = 0;
  } else if (kind === 'patrol') {
    const moving = stride !== null, swing = moving ? Math.sin(stride) : 0, lift = moving ? Math.cos(stride) : 0;
    pose[0] = -.42 * swing; pose[1] = .05 + .6 * Math.max(0, lift);
    pose[2] = .42 * swing; pose[3] = .05 + .6 * Math.max(0, -lift);
    pose[4] = .38 * swing; pose[5] = -.25;
    pose[6] = -.35; pose[7] = -1.15;          // the lamp, carried out in front
    pose[8] = .03; pose[9] = moving ? 0 : .6 * Math.sin(t * .9);
  }
  return pose;
}

// The hand at the end of one arm in the figure's own metres, following the same
// hinges as the crowd's vertex shader (crowd-figure.js). side 1 left, -1 right.
export function handAt(side, shoulder, elbow, lean, out = [0, 0, 0]) {
  let x = side * .25, y = .84, z = .03;
  const spin = (py, pz, a) => { const c = Math.cos(a), s = Math.sin(a), u = y - py, v = z - pz; y = py + u * c - v * s; z = pz + u * s + v * c; };
  spin(1.1155, .036, elbow);
  const a = side * .2356, c = Math.cos(a), s = Math.sin(a), u = x, v = z + .006;
  x = u * c + v * s; z = v * c - u * s - .006;
  spin(1.403, -.006, shoulder); spin(.925, 0, lean);
  out[0] = x; out[1] = y; out[2] = z; return out;
}
