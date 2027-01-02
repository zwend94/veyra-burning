// The deck plan of your own capital ship: one description of rooms, stations and exits built from the
// mounted berth, drawn as the radar-corner minimap and as the full plan with destination markers.
// Coordinates are metres from the berth origin (the ship), x to starboard, z towards the hangar mouth.

const ROOM_NAMES = Object.freeze({
  bridge: 'Bridge', quarters: 'Crew quarters', galley: 'Galley', medbay: 'Medbay', workshop: 'Workshop',
  cargo: 'Cargo warehouse', market: 'Ship\'s stores', lounge: 'Lounge', garden: 'Garden',
  observatory: 'Observatory', operations: 'Operations', shuttlebay: 'Shuttle bay', reactor: 'Engineering',
});
// spot key → [name, icon]
const STATIONS = Object.freeze({
  briefCapitalHelm: ['Helm', 'helm'], briefCapitalNav: ['Navigation', 'nav'], briefCapitalHangar: ['Hangar console', 'hangar'],
  briefCapitalTransitFore: ['Lift (forward)', 'lift'], briefCapitalTransitAft: ['Lift (aft)', 'lift'],
  briefCapitalOffice: ['Ship\'s office', 'service'], briefCapitalBunk: ['Your bunk', 'service'], briefCapitalLocker: ['Locker', 'service'],
  briefCapitalMedbay: ['Medbay', 'service'], briefCapitalGalley: ['Galley', 'service'], briefCapitalGarden: ['Garden', 'service'],
  briefCapitalLounge: ['Lounge', 'service'], briefCapitalSurvey: ['Survey table', 'service'], briefCapitalOps: ['Contract board', 'service'],
  briefCapitalStores: ['Stores', 'service'], briefCapitalWorkshop: ['Workshop bench', 'service'], briefCapitalWarehouse: ['Warehouse', 'service'],
  briefCapitalShuttle: ['Shuttle service', 'service'], briefCapitalEngineering: ['Engine console', 'service'],
});
const ICON_COLOR = { helm: 'job', nav: 'navigation', hangar: 'vehicle', lift: 'highlight', service: 'text', exit: 'safe' };

export function deckPlan(berth) {
  const { cap, pl, id } = berth, dock = cap.dock, origin = cap.pos;
  const oz = dock.mouth[2] - 35, x = dock.mouth[0];
  // `kind`, `h` and the z range also tell the interior fit-out what it is dressing.
  const room = (key, label, half, z0, z1, kind = key, h = 6) => ({ id: key, label, kind, h, x0: x - half, x1: x + half, z0: oz + z0, z1: oz + z1, corridor: kind === 'corridor' });
  const rooms = [room('bay', 'Hangar bay', 45, -35, 35, 'bay', 26), room('passage', 'Passage', 4, -75, -35, 'corridor'), room('quarterdeck', 'Quarterdeck', 22, -115, -72, 'quarterdeck', 14)];
  if (dock.rooms) {
    let aft = -115;
    dock.rooms.forEach((r, i) => {
      const z0 = r.z0 - oz, z1 = r.z1 - oz;
      rooms.push(room('passage' + i, 'Passage', 4, z1, aft, 'corridor'), room(r.kind + i, ROOM_NAMES[r.kind] || r.kind, r.half, z0, z1, r.kind, r.h));
      aft = z0;
    });
  } else if (id === 'resolute') rooms.push(room('passage0', 'Passage', 4, -150, -115, 'corridor'), room('bridge', 'Bridge', 23, -213, -150, 'bridge', 14));
  const marks = [];
  for (const [key, [label, icon]] of Object.entries(STATIONS)) {
    const s = pl.spots[key];
    if (s) marks.push({ key, label, icon, x: s.x - origin.x, z: s.z - origin.z });
  }
  marks.push({ key: 'mouth', label: 'Hangar mouth', icon: 'exit', x, z: oz + 33 });
  return { id, name: cap.name.replace(' • your ship', ''), rooms, marks };
}

export const roomAt = (plan, x, z) => plan.rooms.filter(r => x >= r.x0 - 1 && x <= r.x1 + 1 && z >= r.z0 - 1 && z <= r.z1 + 1)
  .sort((a, b) => (a.x1 - a.x0) * (a.z1 - a.z0) - (b.x1 - b.x0) * (b.z1 - b.z0))[0] || null;

// The deck state that follows one live berth: cached plan, the chosen destination and each frame's view.
export function createDeckMap({ berth, craft = () => null }) {
  let cached = null, mount = null, target = null;
  function plan() {
    const b = berth();
    if (b !== mount) {
      // A rebuilt berth of the same hull (after the helm) keeps the chosen destination.
      if (b?.id !== mount?.id) target = null;
      mount = b; cached = b ? deckPlan(b) : null;
    }
    return cached;
  }
  // Stations plus your parked craft, which is the way off the ship.
  function destinations() {
    const p = plan(); if (!p) return [];
    const v = craft(), o = mount.cap.pos;
    const own = v?.parked && v.zone === mount.pl.zone && v.pos.distanceTo(o) < mount.cap.r
      ? [{ key: 'craft', label: 'Your ' + v.D.name, icon: 'exit', x: v.pos.x - o.x, z: v.pos.z - o.z }] : [];
    return [...p.marks, ...own];
  }
  const find = key => destinations().find(m => m.key === key) || null;
  const setTarget = key => { target = key && find(key) ? key : null; return !!target; };
  function frame(pos, heading) {
    const p = plan(); if (!p) return null;
    const me = { x: pos.x - mount.cap.pos.x, z: pos.z - mount.cap.pos.z };
    let goal = target && find(target);
    if (goal && Math.hypot(goal.x - me.x, goal.z - me.z) < 3) { target = null; goal = null; }
    return { plan: p, marks: destinations(), me, heading, target: goal, room: roomAt(p, me.x, me.z)?.label || '' };
  }
  // The marker's place in the world, for the on-screen beacon.
  function marker() {
    const goal = target && find(target); if (!goal) return null;
    const o = mount.cap.pos;
    return { label: goal.label, x: o.x + goal.x, y: mount.pl.y + 2, z: o.z + goal.z };
  }
  return { plan, destinations, setTarget, frame, marker, get target() { return target; } };
}

function icon(ctx, kind, x, y, color, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.beginPath();
  if (kind === 'helm') {
    ctx.arc(0, 0, 4.5, 0, 7);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.moveTo(-Math.cos(a) * 6.5, -Math.sin(a) * 6.5); ctx.lineTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5); }
    ctx.stroke();
  } else if (kind === 'hangar') { ctx.moveTo(0, -6); ctx.lineTo(6, 5); ctx.lineTo(0, 2); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill(); }
  else if (kind === 'lift') { ctx.moveTo(0, -7); ctx.lineTo(4.5, -1.5); ctx.lineTo(-4.5, -1.5); ctx.closePath(); ctx.moveTo(0, 7); ctx.lineTo(4.5, 1.5); ctx.lineTo(-4.5, 1.5); ctx.closePath(); ctx.fill(); }
  else if (kind === 'exit') { ctx.moveTo(-2, -5); ctx.lineTo(-5, -5); ctx.lineTo(-5, 5); ctx.lineTo(-2, 5); ctx.moveTo(-1, 0); ctx.lineTo(6, 0); ctx.moveTo(3, -3); ctx.lineTo(6, 0); ctx.lineTo(3, 3); ctx.stroke(); }
  else if (kind === 'nav') { ctx.moveTo(0, -5.5); ctx.lineTo(5.5, 0); ctx.lineTo(0, 5.5); ctx.lineTo(-5.5, 0); ctx.closePath(); ctx.stroke(); }
  else { ctx.rect(-3, -3, 6, 6); ctx.fill(); }
  ctx.restore();
}
function goalRing(ctx, x, y, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke();
}

// The radar-corner view: heading up, you in the middle, about 55 m to the rim.
export function drawDeckDial(ctx, size, view, theme, alpha) {
  const c = size / 2, R = c - 3, k = R / 55, { me, heading, target } = view;
  ctx.beginPath(); ctx.arc(c, c, c - 1, 0, 7); ctx.fillStyle = alpha(theme.background, .9); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.clip();
  const ch = Math.cos(heading), sh = Math.sin(heading);
  const to = (x, z) => { const dx = (x - me.x) * k, dz = (z - me.z) * k; return [c + dx * ch - dz * sh, c + dx * sh + dz * ch]; };
  ctx.save(); ctx.translate(c, c); ctx.rotate(heading); ctx.scale(k, k); ctx.translate(-me.x, -me.z);
  for (const r of view.plan.rooms) {
    ctx.fillStyle = alpha(theme.navigation, r.corridor ? .16 : .26); ctx.fillRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0);
    ctx.strokeStyle = alpha(theme.navigation, .75); ctx.lineWidth = 1.2 / k; ctx.strokeRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0);
  }
  ctx.restore();
  for (const m of view.marks) icon(ctx, m.icon, ...to(m.x, m.z), theme[ICON_COLOR[m.icon]] || theme.text, size < 130 ? .8 : 1);
  if (target) {
    let [x, y] = to(target.x, target.z);
    const d = Math.hypot(x - c, y - c);
    if (d > R - 9) { x = c + (x - c) / d * (R - 9); y = c + (y - c) / d * (R - 9); }
    goalRing(ctx, x, y, theme.job);
  }
  // you: an arrow that always points the way the view faces
  ctx.fillStyle = theme.text; ctx.beginPath(); ctx.moveTo(c, c - 7); ctx.lineTo(c + 5, c + 5); ctx.lineTo(c, c + 2); ctx.lineTo(c - 5, c + 5); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1.5; ctx.strokeStyle = alpha(theme.navigation, .6); ctx.beginPath(); ctx.arc(c, c, c - 1.5, 0, 7); ctx.stroke();
  if (view.room) {
    ctx.font = '600 ' + (size < 130 ? 10 : 12) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.min(size - 12, ctx.measureText(view.room).width + 10);
    ctx.fillStyle = alpha(theme.background, .85); ctx.fillRect(c - w / 2, size - 22, w, 15);
    ctx.fillStyle = theme.text; ctx.fillText(view.room, c, size - 14, size - 18);
  }
}
// The whole deck, bow to the right. Long ships scroll sideways rather than shrink past reading.
export function deckSheetSize(plan, width, height) {
  const z0 = Math.min(...plan.rooms.map(r => r.z0)), z1 = Math.max(...plan.rooms.map(r => r.z1));
  const k = Math.max(Math.min(height / 100, 4), Math.min((width - 24) / (z1 - z0), height / 100));
  return { k, width: Math.max(width, Math.round((z1 - z0) * k + 24)), height, z1 };
}
export function drawDeckSheet(ctx, fit, view, theme, alpha) {
  const { k, width, height, z1 } = fit, cy = height / 2;
  const to = (x, z) => [12 + (z1 - z) * k, cy + x * k];
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 11px sans-serif';
  for (const r of view.plan.rooms) {
    const [x, y] = to(r.x0, r.z1), w = (r.z1 - r.z0) * k, h = (r.x1 - r.x0) * k;
    ctx.fillStyle = alpha(theme.navigation, r.corridor ? .14 : .24); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = alpha(theme.navigation, .8); ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
    if (!r.corridor) { ctx.fillStyle = theme.text; ctx.fillText(r.label, x + w / 2, Math.max(8, y - 7), Math.max(w + 20, 50)); }
  }
  for (const m of view.marks) icon(ctx, m.icon, ...to(m.x, m.z), theme[ICON_COLOR[m.icon]] || theme.text);
  if (view.target) goalRing(ctx, ...to(view.target.x, view.target.z), theme.job);
  const [px, py] = to(view.me.x, view.me.z);
  ctx.save(); ctx.translate(px, py); ctx.rotate(-view.heading); ctx.fillStyle = theme.text; ctx.strokeStyle = theme.background; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, 5.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, -5.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
