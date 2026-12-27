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
