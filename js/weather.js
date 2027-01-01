// Showers over the city: rain streaks round the camera, and env.wet, which the post pass turns into reflections.
import { sweepGpu } from './gpu.js';
import { THREE, G, clamp, smooth } from './core.js';
import { raycast, roots } from './world.js';
import { env } from './city.js';

const N = 1500, BOX = 34, p = new Float32Array(N * 6), k = new Float32Array(N * 2);
for (let i = 0; i < N; i++) { const x = Math.random() * BOX, y = Math.random() * BOX, z = Math.random() * BOX; p.set([x, y, z, x, y, z], i * 6); k[i * 2 + 1] = 1; }
const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
const u = { uCam: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() }, uT: { value: 0 }, uA: { value: 0 }, uCol: { value: new THREE.Color() } };
export const rainMesh = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float k; uniform vec3 uCam,uVel; uniform float uT; varying float a; void main(){ vec3 fall=vec3(2.5,-24.,1.); vec3 q=mod(position+fall*uT-uCam,${BOX}.)-${BOX / 2}.; a=(1.-k*.8)*smoothstep(${BOX / 2}.,6.,length(q)); q+=uCam-k*(fall-uVel)*.03; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
  fragmentShader: 'uniform vec3 uCol; uniform float uA; varying float a; void main(){ gl_FragColor=vec4(uCol,a*uA); }' }));
rainMesh.frustumCulled = false; rainMesh.visible = false; env.wet = env.rain = 0; env.force = null;
const UP = new THREE.Vector3(0, 1, 0); let shelter = 0, chk = 0;
// About one third of the time is rain, in spells of a few minutes. env.force (0-1) overrides it for tests.
const sky = t => smooth(.35, .8, Math.sin(t / 97) * .6 + Math.sin(t / 41 + 1.7) * .55);
export function updateWeather(cam, vel, dt, presentationScope) {
  const sweep=()=>sweepGpu(roots.city.parent,cam,dt);
  if(presentationScope)presentationScope(sweep);else sweep();
  const out = G.zone === 'city' && G.mode !== 'title' && cam.position.y < 1500, want = G.zone === 'city' ? env.force ?? sky(G.time) : 0; env.rain += clamp(want - env.rain, -dt * .12, dt * .12); if (env.force != null) env.rain = want;
  env.wet = env.force != null ? want : clamp(env.wet + (env.rain > .15 ? env.rain * dt * .06 : -dt * .012), 0, 1); if (G.zone !== 'city') env.wet = 0;
  if ((chk -= dt) <= 0) { chk = .3; shelter = raycast(cam.position, UP, 60) < 60 ? 1 : 0; }
  u.uA.value += ((out && !shelter ? env.rain : 0) * .34 - u.uA.value) * Math.min(1, dt * 5); rainMesh.visible = u.uA.value > .01; if (!rainMesh.visible) return;
  u.uT.value = G.time % 3400; u.uCam.value.copy(cam.position); u.uVel.value.copy(vel).multiplyScalar(.6); u.uCol.value.copy(env.fogCol).multiplyScalar(.9).addScalar(.22);
}
