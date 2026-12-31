// Ambient light and reflections from the sky that is actually overhead.
//
// Every standard material used to sample one baked studio map: the same orange horizon at midnight, in orbit and under a
// violet sky. Here the same material code evaluates a small sky model instead (zenith, horizon, ground and the glow round
// the sun), from values shared by every material. No texture, no bake, no extra draw, and less work per pixel than the map.
//
// A world describes its sky in relight() through setSkyLight(); a world that does not gets the neutral studio light.
import { Color, CubeUVReflectionMapping, DataTexture, ShaderChunk, ShaderLib, Vector3 } from 'three';

// Plain objects on purpose: UniformsUtils.clone copies Color and Vector3 but keeps a plain object by reference, so all
// materials read these same five values and nothing has to visit a material when the hour changes.
const v3 = () => ({ x: 0, y: 0, z: 0 });
export const skyLight = { zenith: v3(), horizon: v3(), ground: v3(), glow: v3(), sun: { x: 0, y: 1, z: 0 } };
const NAMES = { zenith: 'uSkyZenith', horizon: 'uSkyHorizon', ground: 'uSkyGround', glow: 'uSkyGlow', sun: 'uSkySun' };
const STUDIO = { zenith: new Color(0x33586e), horizon: new Color(0xffa066), ground: new Color(0x2a1712) };
const UP = new Vector3(0, 1, 0);
const put = (to, c, k = 1) => { to.x = c.r * k; to.y = c.g * k; to.z = c.b * k; };

// Colours are linear THREE.Color values. gain lifts a night sky, which is too dark to describe a readable room or street.
export function setSkyLight({ zenith, horizon, ground, sun = UP, glow = null, glowPower = 1, gain = 1 }) {
  put(skyLight.zenith, zenith, gain); put(skyLight.horizon, horizon, gain); put(skyLight.ground, ground, gain);
  if (glow) put(skyLight.glow, glow, glowPower); else skyLight.glow.x = skyLight.glow.y = skyLight.glow.z = 0;
  skyLight.sun.x = sun.x; skyLight.sun.y = sun.y; skyLight.sun.z = sun.z;
}
export const studioLight = () => setSkyLight(STUDIO);
studioLight();

const GLSL = `
uniform vec3 uSkyZenith, uSkyHorizon, uSkyGround, uSkyGlow, uSkySun;
// rough 0: a mirror of the sky. rough 1: the sky averaged over the hemisphere round d.
vec3 skyLightAt( const in vec3 d, const in float rough ) {
  float y = d.y;
  vec3 mirror = y > 0. ? mix( uSkyHorizon, uSkyZenith, sqrt( y ) ) : mix( uSkyHorizon, uSkyGround, min( 1., - y * 3. ) );
  vec3 above = mix( uSkyHorizon, uSkyZenith, .62 + .18 * max( y, 0. ) ), below = mix( uSkyHorizon, uSkyGround, .75 + .2 * max( - y, 0. ) );
  vec3 wide = mix( below, above, smoothstep( - 1., 1., y ) );
  float s = max( dot( d, uSkySun ), 0. );
  return mix( mirror, wide, min( 1., rough * 1.35 ) ) + uSkyGlow * pow( s, mix( 28., 1.5, rough ) ) * mix( 1., .22, rough );
}`;

// Replaces the two cube-map lookups in three.js's standard material. Both edits are checked: a three.js upgrade that
// renames them fails here and in tests/sky-light.mjs, rather than quietly bringing the orange horizon back.
export function installSkyLight() {
  if (ShaderChunk.envmap_physical_pars_fragment.includes('skyLightAt')) return;
  let chunk = ShaderChunk.envmap_physical_pars_fragment;
  const swap = (from, to) => { if (!chunk.includes(from)) throw new Error('sky-light: three.js environment code has changed'); chunk = chunk.replace(from, to); };
  swap('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );', 'vec4 envMapColor = vec4( skyLightAt( worldNormal, 1.0 ), 1.0 );');
  swap('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );', 'vec4 envMapColor = vec4( skyLightAt( reflectVec, roughness ), 1.0 );');
  ShaderChunk.envmap_physical_pars_fragment = chunk.replace('#ifdef USE_ENVMAP', '#ifdef USE_ENVMAP\n' + GLSL);
  for (const [key, name] of Object.entries(NAMES)) ShaderLib.physical.uniforms[name] = { value: skyLight[key] };
}

// three.js only runs its environment code when a map is set. This one is never sampled; it holds the switch on.
export function skyLightSwitch() {
  const t = new DataTexture(new Uint8Array(16 * 16 * 4), 16, 16);
  t.mapping = CubeUVReflectionMapping; t.name = 'sky light switch'; t.needsUpdate = true;
  return t;
}
