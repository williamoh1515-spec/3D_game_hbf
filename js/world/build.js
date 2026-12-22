// Collects simple shapes per material and merges them, which keeps the frame rate up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function makeBuilder(solids) {
  const batches = new Map(), tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  const put = (geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(tmp.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), one));
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(g);
  };
  // A box whose texture keeps the same scale on every side
  const boxGeo = (w, h, d, s = 3) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / s, uv.getY(k) * dims[f][1] / s); }
    return g;
  };
  return {
    put, boxGeo,
    box: (w, h, d, m, x, y, z, ry = 0, rx = 0, rz = 0) => put(boxGeo(w, h, d), m, x, y, z, rx, ry, rz),
    cyl: (r1, r2, h, m, x, y, z, seg = 12, rx = 0, ry = 0, rz = 0) => put(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, rx, ry, rz),
    solid: (x, z, w, d) => solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }),
    round: (x, z, r) => solids.push({ x, z, r }),
    flush(root) { for (const [m, list] of batches) { const o = new THREE.Mesh(mergeGeometries(list), m); o.castShadow = o.receiveShadow = !(m instanceof THREE.MeshBasicMaterial); root.add(o); } batches.clear(); },
  };
}

// Small colored things (bread, books, flowers, bolts). Thousands of them cost only three draws.
// Every call: size, color, position, and turn around the upright axis.
export function makeBits() {
  const SHAPES = { box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.SphereGeometry(0.5, 8, 6), can: new THREE.CylinderGeometry(0.5, 0.5, 1, 9) };
  const lists = { box: [], ball: [], can: [] }, O = new THREE.Object3D();
  const adder = shape => (w, h, d, color, x, y, z, ry = 0, rx = 0, rz = 0) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz, 'YXZ'); O.scale.set(w, h, d); O.updateMatrix(); lists[shape].push([O.matrix.clone(), new THREE.Color(color)]); };
  return {
    box: adder('box'), ball: adder('ball'), can: adder('can'),
    flush(root) { for (const shape in SHAPES) { const list = lists[shape]; if (!list.length) continue; const m = new THREE.InstancedMesh(SHAPES[shape], new THREE.MeshLambertMaterial(), list.length); list.forEach(([matrix, color], i) => { m.setMatrixAt(i, matrix); m.setColorAt(i, color); }); m.castShadow = m.receiveShadow = true; root.add(m); lists[shape] = []; } },
  };
}
