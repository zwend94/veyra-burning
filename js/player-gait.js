// Presentation root movement in metres. The renderer observes the position
// resolved by moveBody, including collisions and analogue input.
export function playerStride(gait, pos, yaw, zone, dt, grounded, dodge, placement) {
  const x = pos.x - gait.x, z = pos.z - gait.z;
  const distance = Math.hypot(x, z);
  const contiguous = gait.zone === zone && gait.placement === placement && dt > 0 && distance < Math.max(1.1, 26 * dt);
  gait.x = pos.x;
  gait.z = pos.z;
  gait.zone = zone;
  gait.placement = placement;
  gait.distance = contiguous && grounded && !dodge ? distance : 0;
  gait.speed = contiguous ? distance / dt : 0;
  if (gait.distance > 0.0001) {
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    gait.side = (x * cos - z * sin) / distance;
    gait.forward = (x * sin + z * cos) / distance;
  }
  return gait;
}
