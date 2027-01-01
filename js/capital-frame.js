// A walkable ship that really moves. Collision in this game is axis-aligned, so the deck of your own
// capital stays where its berth was built (the deck frame) while the hull is drawn, shot at and flown
// round at its true place and heading (the world). This module is the one conversion between the two.
//   aboard     the player is being simulated on the deck: on foot inside, or in the docking path.
//   world(f)   runs f with the player, camera, crowd and craft standing where the ship really is.
//   open       whether the deck's collision boxes exist for whoever is asking.
// While the hull stands exactly on its berth the two frames are the same and nothing here has any effect.
import { G, THREE, V3 } from './core.js';
import { pushOut } from './world.js';

const UP = V3(0, 1, 0), NONE = Object.freeze([]), p1 = V3();

export const deck = {
  berth: null, still: true, aboard: false, riding: false, free: false,
  base: V3(), at: V3(), heading: 0, vel: V3(), swing: 0, tiltRate: V3(), q: new THREE.Quaternion(), qi: new THREE.Quaternion(),
  roots: new Set(), depth: 0, probe: 0, placement: 0,
  notePlacement() { this.placement++; },
  get open() { return this.still || this.probe > 0 || (this.aboard && !this.depth); },

  // The berth's boxes, hidden from the open orbit once the ship has left them behind.
  attach(berth) {
    const { cap } = berth, boxes = cap.boxes;
    this.berth = berth; this.base.copy(cap.pos); this.at.copy(cap.pos); this.vel.set(0, 0, 0);
    this.heading = this.swing = 0; this.tiltRate.set(0, 0, 0); this.q.identity(); this.qi.identity(); this.still = true; this.free = false; this.notePlacement();
    Object.defineProperty(cap, 'boxes', { configurable: true, enumerable: true, get: () => (deck.berth !== berth || deck.open ? boxes : NONE) });
    cap.at = this.at;
  },
  detach(berth) { if (this.berth === berth) { this.berth = null; this.still = true; this.aboard = this.riding = this.free = false; this.notePlacement(); } },
  pose(x, y, z, heading, attitude = null) {
    this.at.set(x, y, z); this.heading = heading;
    if (attitude) this.q.copy(attitude); else this.q.setFromAxisAngle(UP, heading);
    this.qi.copy(this.q).invert();
    this.still = this.at.distanceToSquared(this.base) < 1e-4 && 1 - Math.abs(this.q.w) < 1e-10;
    const g = this.berth?.cap.group;
    if (g) { g.position.copy(this.at); g.quaternion.copy(this.q); }
  },
  toWorld(p) { return this.still ? p : p.sub(this.base).applyQuaternion(this.q).add(this.at); },
  toDeck(p) { return this.still ? p : p.sub(this.at).applyQuaternion(this.qi).add(this.base); },
  turnToWorld(q) { return this.still ? q : q.premultiply(this.q); },
  turnToDeck(q) { return this.still ? q : q.premultiply(this.qi); },
  // How fast a point fixed to the hull (given in the world) is moving.
  velocityAt(p, out) {
    const x = p.x - this.at.x, y = p.y - this.at.y, z = p.z - this.at.z;
    const pitch = this.tiltRate.x, yaw = this.swing, roll = this.tiltRate.z;
    return out.set(yaw * z - roll * y, roll * x - pitch * z, pitch * y - yaw * x).add(this.vel);
  },

  // Boarding and leaving in flight: the craft keeps its place against the hull and its speed in space.
  board(v) {
    if (!this.still) { this.velocityAt(v.pos, p1); v.vel.sub(p1).applyQuaternion(this.qi); this.toDeck(v.pos); this.turnToDeck(v.q); }
    this.riding = true;
  },
  launch(v) {
    this.riding = false;
    if (this.still) return;
    this.toWorld(v.pos); this.turnToWorld(v.q); this.velocityAt(v.pos, p1); v.vel.applyQuaternion(this.q).add(p1);
  },
  // A craft in open space against the moved hull: the same push-out the rest of the world gives.
  pushOut(pos, r) {
    if (this.still || this.aboard || !this.berth || G.zone !== this.berth.pl.zone || pos.distanceTo(this.at) > this.berth.cap.r + 60) return null;
    p1.copy(pos); this.toDeck(p1); this.probe++;
    let h; try { h = pushOut(p1, r); } finally { this.probe--; }
    if (!h) return null;
    pos.copy(this.toWorld(p1)); h.n.applyQuaternion(this.q);
    return h;
  },
  carries(v) {
    const pl = this.berth?.pl;
    return !!pl && v.parked && v.zone === pl.zone && pl.pads.some(pad => Math.hypot(pad.x - v.pos.x, pad.z - v.pos.z) < 8 && Math.abs(pad.y + v.D.rest - v.pos.y) < 2);
  },
  // Parked craft and one in the docking path are simulated on the deck and drawn where it is.
  drawCraft() {
    if (!this.berth) return;
    for (const v of G.vehicles) if (this.carries(v) || (this.riding && v === G.veh)) {
      this.toWorld(v.group.position.copy(v.pos)); this.turnToWorld(v.group.quaternion.copy(v.q));
    }
  },
  world(f) {
    if (this.still || !this.aboard || this.depth) { this.depth++; try { return f(); } finally { this.depth--; } }
    const P = G.player, cam = G.cam, berth=this.berth, placement=this.placement, transformedCamera=!this.free, kept = [], hold = (o, kind) => {
      kept.push([o, o.position.clone(), o.quaternion.clone(),kind]);
      this.toWorld(o.position); this.turnToWorld(o.quaternion); if (kind!=='camera') o.updateMatrixWorld(true);
    };
    const pos = P.pos.clone(), vel = P.vel?.clone();
    this.toWorld(P.pos); this.velocityAt(P.pos, p1); P.vel?.applyQuaternion(this.q).add(p1);
    if (transformedCamera) { hold(cam, 'camera'); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); }
    if (P.rig && P.rig.parent === G.sceneRoot) hold(P.rig,'rig');
    for (const root of this.roots) {
      // These roots hold world coordinates of their own, so the whole transform goes on the root.
      kept.push([root, root.position.clone(), root.quaternion.clone()]);
      root.position.copy(this.base).negate().applyQuaternion(this.q).add(this.at); root.quaternion.copy(this.q); root.updateMatrixWorld(true);
    }
    this.depth++;
    try { return f(); } finally {
      this.depth--;
      // A callback can tow/remount or explicitly place the player while an
      // orbital transform is applied. Never undo that new local placement
      // with the obsolete source berth coordinates in this finally block.
      const placed=G.player!==P||berth!==this.berth||placement!==this.placement;
      for (const [o, p, q, kind] of kept) { if(placed&&kind==='rig')continue; o.position.copy(p); o.quaternion.copy(q); if (o !== cam) o.updateMatrixWorld(true); }
      if (transformedCamera) { cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); }
      if (!placed) { P.pos.copy(pos); if (vel) P.vel.copy(vel); }
    }
  },
};
