// The map and the ride share transforms. Partition only the distant silhouettes
// so Three.js can reject entire neighbourhoods in both camera and shadow passes.
import * as T from './lib/three.module.min.js';

const CELL = 625;
const RANGE = 2600;

function fill(tile, source, x, z, near, far) {
  const { mesh, indices } = tile;
  const matrix = mesh.instanceMatrix;
  const color = mesh.instanceColor;
  let n = 0;
  for (const i of indices) {
    const p = source.a[i];
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < near * near || d >= far * far) continue;
    for (let k = 0; k < 16; k++) matrix.array[16*n + k] = source.m[16*i + k];
    for (let k = 0; k < 3; k++) color.array[3*n + k] = source.c[3*i + k];
    n++;
  }
  mesh.count = n;
  mesh.visible = n > 0;
  if (n) {
    for (const attr of [matrix, color]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, n * attr.itemSize);
      attr.needsUpdate = true;
    }
  }
}

// Return a distance selector refreshed at the same positions as the close and
// middle batches. Frustum tests still happen every frame, including free look.
export function distantTrees(scene, source, [geometry, material]) {
  const tiles = new Map();
  for (let i = 0; i < source.n; i++) {
    const { x, z } = source.a[i];
    const col = Math.floor(x / CELL), row = Math.floor(z / CELL);
    const key = col + ',' + row;
    if (!tiles.has(key)) tiles.set(key, {
      x: (col + .5) * CELL, z: (row + .5) * CELL, indices: []
    });
    tiles.get(key).indices.push(i);
  }
  for (const tile of tiles.values()) {
    const size = tile.indices.length;
    const mesh = tile.mesh = new T.InstancedMesh(geometry, material, size);
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(size * 3), 3);
    mesh.receiveShadow = true;
    fill(tile, source, 0, 0, 0, Infinity);
    // Keep a conservative bound for every subsequent subset. Computing it for
    // a partial batch would make reappearing trees vanish near the view edge.
    mesh.computeBoundingBox();
    mesh.boundingSphere = mesh.boundingBox.getBoundingSphere(new T.Sphere());
    scene.add(mesh);
  }
  const radius = Math.SQRT1_2 * CELL;
  return function select(x, z, mode, midDistance, range=RANGE) {
    const near = mode === 'air' ? 0 : midDistance;
    const far = mode === 'ride' ? range : Infinity;
    for (const tile of tiles.values()) {
      const mesh = tile.mesh;
      mesh.castShadow = mode !== 'ride';
      const d = Math.hypot(tile.x - x, tile.z - z);
      if (d + radius < near || d - radius >= far) {
        mesh.visible = false;
      } else if (mesh.count === tile.indices.length && (near === 0 || d - radius >= near) && d + radius < far) {
        // The entire cell stays in this band. Reuse its uploaded transforms.
        mesh.visible = true;
      } else {
        fill(tile, source, x, z, near, far);
      }
    }
  };
}

// A low inspection camera can orbit dozens of metres from the selected
// building. Track the eye separately from the map target so a fixed-focus
// orbit resolves the branches directly overhead. Reuse the existing batches.
export function orbitCanopy(last, camera, altitude, distance, touch) {
  const span = touch ? 32 : 46;
  const y = Math.max(0, altitude - 6);
  if (distance >= 90 || y >= span) return null;
  const {x, z} = camera;
  if (last && Math.hypot(last.x-x, last.z-z, last.y-y) < 7) return last;
  return {x, z, y, radiusSq: span*span - y*y};
}

// Both batches use this same partition, inside the unchanged focus-based
// middle boundary. A position-derived offset staggers adjacent trees.
export function closeToOrbit(eye, tree) {
  if (!eye) return false;
  const dx = tree.x - eye.x, dz = tree.z - eye.z;
  const d = dx*dx + dz*dz;
  if (d >= eye.radiusSq) return false;
  const k = tree.x*.251 + tree.z*.137;
  return d < eye.radiusSq * (.72 + .28*(k - Math.floor(k)));
}
