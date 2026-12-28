// CSS-pixel projection into the mobile flight marker lane. A clamped
// visible marker becomes an arrow toward its true screen position.
export function flightMarkerPosition(m, lane) {
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const px = m.x - lane.left, py = m.y - lane.top;
  const padX = Math.min(48, lane.width / 2);
  const padTop = Math.min(14, lane.height / 2), padBottom = Math.min(44, lane.height / 2);
  const x = clamp(px, padX, lane.width - padX);
  const y = clamp(py, padTop, lane.height - padBottom);
  const shifted = Math.abs(x - px) > .5 || Math.abs(y - py) > .5;
  return { x, y, off: !m.on || shifted, angle: m.on && shifted ? Math.atan2(py - y, px - x) : m.angle || 0 };
}

// Scenic public destinations only: two nearest registered local regions,
// without replacing campaign markers or exposing other planets' coordinates.
export function scenicRegions(places, zone, pos, current, objective, waypoint) {
  let first = null, second = null, a = Infinity, b = Infinity;
  for (const p of places) {
    if (p.zone !== zone || p === current || p.under || !p.pads?.length || !p.name || !p.pos) continue;
    if ((objective && Math.hypot(p.pos.x-objective.x, p.pos.z-objective.z) < 100) ||
        (waypoint && Math.hypot(p.pos.x-waypoint.x, p.pos.z-waypoint.z) < 100)) continue;
    const d = Math.hypot(p.pos.x-pos.x,p.pos.y-pos.y,p.pos.z-pos.z);
    if (!(d > 150 && d < 5000)) continue;
    if (d < a) { second=first; b=a; first=p; a=d; }
    else if (d < b) { second=p; b=d; }
  }
  return second ? [first,second] : first ? [first] : [];
}

// A fictional world datum, not clearance above ground. Veyra retains its
// historic +900 m city convention. Space and ground vehicles have no altitude.
export function surfaceFlightAltitude(surface, mode, y) {
  return surface && mode === 'fly' && Number.isFinite(y) ? y + (surface.id === 'veyra' ? 900 : 0) : null;
}
