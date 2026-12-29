import { Matrix4, Vector3 } from 'three';

const basis = new Matrix4();
const origin = new Vector3();
const right = new Vector3();
const up = new Vector3();

export function placeSunShadow(light, anchor, direction, distance) {
  const { camera, mapSize } = light.shadow;
  // Match the orthographic shadow camera's axes. Translating by integral
  // texels in that plane preserves the grid phase during player movement.
  basis.lookAt(direction, origin, camera.up);
  right.setFromMatrixColumn(basis, 0);
  up.setFromMatrixColumn(basis, 1);
  const stepX = (camera.right - camera.left) / (camera.zoom * mapSize.x);
  const stepY = (camera.top - camera.bottom) / (camera.zoom * mapSize.y);
  const x = right.dot(anchor), y = up.dot(anchor);
  light.target.position.copy(anchor)
    .addScaledVector(right, Math.round(x / stepX) * stepX - x)
    .addScaledVector(up, Math.round(y / stepY) * stepY - y);
  light.position.copy(light.target.position).addScaledVector(direction, distance);
  light.target.updateMatrixWorld();
}
