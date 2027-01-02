// GPU memory: frees the buffers and textures of meshes that cannot be on screen. The JavaScript data stays, so three.js
// uploads them again the next time they are drawn. Nothing about the scene itself changes.
import { THREE } from './core.js';

const EVERY = .25;  // seconds between sweeps
const NEAR = 1000;   // metres: kept whatever the camera faces, so turning round or a shadow caster costs no upload
const MAPS = ['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'];
const frustum = new THREE.Frustum(), view = new THREE.Matrix4(), ball = new THREE.Sphere();
const held = new Map(); // resource -> the last sweep that needed it
let wait = 0, n = 0;

function onScreen(o, cam) {
  if (o.frustumCulled === false || o.isInstancedMesh || o.isSkinnedMesh || o.isSprite) return true;
  const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
  return ball.center.distanceTo(cam.position) - ball.radius < NEAR || frustum.intersectsSphere(ball);
}
function visit(o, cam, shown) {
  shown = shown && o.visible;
  if (o.geometry) {
    const need = shown && onScreen(o, cam);
    mark(o.geometry, need);
    const m = o.material;
    if (Array.isArray(m)) for (const q of m) maps(q, need); else if (m) maps(m, need);
  }
  for (const c of o.children) visit(c, cam, shown);
}
function maps(m, need) { for (const k of MAPS) { const t = m[k]; if (t && !t.isRenderTargetTexture) mark(t, need); } }
// The renderer listens for `dispose` on what it has uploaded and stops once that is freed. Without a listener there is
// nothing to free, so a mesh that stays hidden is not freed, forgotten and found again on every other sweep.
const uploaded = r => r._listeners?.dispose?.length > 0;
function mark(r, need) { if (need) held.set(r, n); else if (!held.has(r) && uploaded(r)) held.set(r, n - 1); }

// Owned, permanently removed geometry gets disposed by its owner. Forget the
// sweep bookkeeping first so a later visibility sweep cannot dispose it twice.
export function retireGpuResource(resource) { held.delete(resource); resource.dispose(); }

export function sweepGpu(scene, cam, dt) {
  if ((wait -= dt) > 0) return; wait = EVERY; n++;
  frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  visit(scene, cam, true);
  // unneeded in two sweeps running (or gone from the scene that long): free it and forget it until it is met again
  for (const [r, seen] of held) if (n - seen >= 2) { r.dispose(); held.delete(r); }
}
