// The windows of your own capital ship show the orbit itself, the great bridge glass above all. There is no second camera and no
// picture of space: the pane cuts through the ship's own forward structure with the stencil buffer, so
// the one scene everybody else is flying in is what stands behind the glass.
//   1. the ship and the people aboard are drawn first;
//   2. the pane marks the pixels where it is not hidden by them, and pushes those back to the far plane;
//   3. sky, planets, stations, ships and shots are drawn as always, and fill the opening.
// Costs two draws a room in sight, and only while the eye is aboard.
import { THREE } from './core.js';
import { deckPlan } from './capital-minimap.js';
import { CAPITAL_TIERS, capitalDefinition } from './capital-catalog.js';

const FIRST = -300, vertex = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const mark = () => new THREE.ShaderMaterial({ name: 'bridge pane mark', vertexShader: vertex, fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', colorWrite: false, depthWrite: false,
  stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
const open = () => new THREE.ShaderMaterial({ name: 'bridge pane', vertexShader: vertex.replace(/;}$/, ';gl_Position=gl_Position.xyww;}'), fragmentShader: 'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}', depthFunc: THREE.AlwaysDepth,
  stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc });

// Where the forward glass of a deck stands, in the berth's own metres. The older corvettes and the
// Resolute carry it on their quarterdeck, between a sill and a lintel; the planned hulls on the bridge.
export function bridgeGlass(berth) {
  const { cap } = berth, mouth = cap.dock.mouth, bridge = cap.dock.rooms?.find(r => r.kind === 'bridge');
  // A floor-to-ceiling viewport has a low sill so the seated pilot can see over the controls.
  if (bridge) return { x: mouth[0], y: cap.dock.floorY + 5.3, z: bridge.z0 + .56, w: bridge.half * 1.6, h: 8.4 };
  const deep = deckPlan(berth).rooms?.reduce((a, r) => (r.z0 < a.z0 ? r : a));
  return deep ? { x: mouth[0], y: cap.dock.floorY + 5.5, z: deep.z0 + .56, w: 31, h: 8.8 } : null;
}

// The chair, console and approach share a single plan. Geometry and collision use
// hull-relative coordinates; player pose/camera use the untranslated deck frame
// (the same cap.pos origin as every existing pl.spots service).
export function captainHelmLayout(berth) {
  const glass = bridgeGlass(berth), { cap } = berth, floor = cap.dock.floorY;
  if (!glass) return null;
  const tier = Math.max(0, CAPITAL_TIERS.indexOf(capitalDefinition(berth.id)?.tier));
  const width = 3.35 + tier * .54, x = glass.x, consoleZ = glass.z + 6.4;
  const seatZ = consoleZ + 2.05, approachZ = seatZ + 2.25;
  return { glass, tier, width, x, floor, consoleZ, seatZ, approachZ,
    // collision footprint covers the sculpted console and chair, not the access lane.
    boxes: [
      { x0: x - width / 2 - .08, x1: x + width / 2 + .08, y0: floor, y1: floor + 1.46,
        z0: consoleZ - .68, z1: consoleZ + .65, foot: true },
      { x0: x - .64, x1: x + .64, y0: floor, y1: floor + 1.85,
        z0: seatZ - .64, z1: seatZ + .64, foot: true },
    ] };
}

export function captainHelmPose(berth) {
  const h = captainHelmLayout(berth);
  if (!h) return null;
  const at = (y, z) => new THREE.Vector3(h.x, h.floor + y, z).add(berth.cap.pos);
  return { seat: at(.78, h.seatZ), eye: at(1.63, h.seatZ - .12), approach: at(0, h.approachZ), yaw: Math.PI };
}

// One flat mesh for all the panes of a room, each standing just proud of the painted glass it replaces.
function panes(list) {
  const at = [], index = [];
  for (const { x, y, z, w, h, side, face, proud = .085 } of list) {
    const n = at.length / 3, a = w / 2, b = h / 2, out = proud * face;
    for (const [u, v] of [[-a, -b], [a, -b], [a, b], [-a, b]]) at.push(...(side ? [x + out, y + v, z - u * face] : [x + u * face, y + v, z + out]));
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeBoundingSphere();
  return g;
}

export function createBridgeView({ renderer, backdrop, crowd }) {
  let mounted = null, made = new Map(), active = false;
  const materials = [mark(), open()], can = renderer.getContext().getContextAttributes()?.stencil !== false;
  function unmount() {
    for (const pair of made.values()) { pair[0]?.geometry.dispose(); for (const pane of pair) pane.removeFromParent(); }
    made = new Map(); mounted = null;
  }
  function mount(berth, section) {
    const glass = bridgeGlass(berth), list = [...section.glass], { room } = section;
    if (glass && glass.z > room.z0 - 1 && glass.z < room.z1) list.push({ ...glass, side: false, face: 1, proud: 0 });
    const geometry = list.length ? panes(list) : null;
    made.set(section, geometry ? materials.map((material, i) => {
      const pane = new THREE.Mesh(geometry, material); pane.name = 'live window'; pane.renderOrder = FIRST + 100 + i; pane.userData.pane = true; pane.visible = false; berth.cap.group.add(pane);
      return pane;
    }) : []);
  }
  // Drawing order is a property of the objects, so it is set for this frame and put back after it.
  function draw(berth, aboard, people, render) {
    if (berth !== mounted) { unmount(); mounted = berth; }
    const shown = [];
    if (can && aboard && berth?.interior) for (const section of berth.interior.sections) if (section.built && section.visible) {
      if (!made.has(section)) mount(berth, section);
      shown.push(...made.get(section));
    }
    active = shown.length > 0;
    if (!active) return render();
    const orders = [], tested = [];
    const first = o => { if (!o.userData.pane) { orders.push(o, o.renderOrder); o.renderOrder = FIRST; } };
    berth.cap.group.traverse(first); crowd.traverse(first);
    for (const p of people) p?.traverse(first);
    for (const m of backdrop()) if (!m.depthTest) { tested.push(m); m.depthTest = true; }
    for (const pane of shown) pane.visible = true;
    try { return render(); } finally {
      for (const pane of shown) pane.visible = false;
      for (let i = 0; i < orders.length; i += 2) orders[i].renderOrder = orders[i + 1];
      for (const m of tested) m.depthTest = false;
    }
  }
  return { draw, dispose() { unmount(); for (const m of materials) m.dispose(); }, get active() { return active; } };
}
