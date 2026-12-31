// Many signs, one canvas, one mesh, one draw. A plain double-sided plane shows
// mirrored lettering from behind, so there are two ways to read from both sides:
// by default each sign gets two front faces back to back, which lets the back say
// something else (an arrow is turned round); {flip:true} keeps one quad per sign
// and mirrors the lookup in the shader, for a mesh with no triangles to spare.
import { THREE } from './core.js';

// Text as read from behind: the same words, with any direction arrow turned round.
export const backText = text => text.includes('→') ? '← ' + text.replace(/\s*→\s*/, '')
  : text.includes('←') ? text.replace(/\s*←\s*/, '') + ' →' : text;

// labels: {at:[x,y,z], text, back?, w, h, side?, color?}. side 0 faces +z; side ±1
// stands along a wall and faces -side on x. back:false leaves one face only.
export function signAtlas(labels, { flip = false, fallback = '#87dce1' } = {}) {
  const cells = [], index = new Map();
  const cell = (text, color) => {
    const key = color + '|' + text;
    if (!index.has(key)) { index.set(key, cells.length); cells.push({ text, color }); }
    return index.get(key);
  };
  const faces = [];
  for (const l of labels) {
    const [x, y, z] = l.at, w = l.w / 2, h = l.h / 2, color = l.color || fallback, s = l.side || 0;
    const a = s ? [x, y - h, z - s * w] : [x - w, y - h, z], b = s ? [x, y - h, z + s * w] : [x + w, y - h, z];
    const c = [b[0], y + h, b[2]], d = [a[0], y + h, a[2]];
    faces.push([cell(l.text, color), a, b, c, d]);
    if (!flip && l.back !== false) faces.push([cell(l.back || backText(l.text), color), b, a, d, c]);
  }
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 64 * Math.ceil(cells.length / 2);
  const ctx = canvas.getContext('2d');
  cells.forEach(({ text, color }, i) => {
    const px = (i % 2) * 512, py = Math.floor(i / 2) * 64;
    ctx.fillStyle = '#080810'; ctx.fillRect(px, py, 512, 64);
    ctx.strokeStyle = color; ctx.strokeRect(px + 1, py + 1, 510, 62);
    ctx.fillStyle = '#edeaf7'; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, px + 256, py + 32, 484);
  });
  const pos = [], uv = [], idx = [];
  faces.forEach(([i, ...corners], n) => {
    const l = (i % 2) / 2, r = l + .5, t = 1 - Math.floor(i / 2) * 64 / canvas.height, bot = t - 64 / canvas.height, at = n * 4;
    for (const q of corners) pos.push(...q);
    uv.push(l, bot, r, bot, r, t, l, t); idx.push(at, at + 1, at + 2, at, at + 2, at + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map });
  if (flip) mirrorBehind(material);
  const mesh = new THREE.Mesh(g, material); mesh.userData.noShadow = true;
  return mesh;
}

// The atlas is two cells wide, so reflect u inside whichever cell it fell in.
function mirrorBehind(material) {
  material.side = THREE.DoubleSide;
  material.customProgramCacheKey = () => 'sign-atlas-flip';
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
      `vec2 signUv = vMapUv;
      if (!gl_FrontFacing) signUv.x = (floor(signUv.x * 2.0) + 1.0 - fract(signUv.x * 2.0)) * 0.5;
      diffuseColor *= texture2D(map, signUv);`);
  };
}
