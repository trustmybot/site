import { THREE } from './kit.js';

// The scene's hard edges as one line drawing, shown over a dark cover before the surfaces appear.
export function createBlueprint(source, moving = []) {
  source.updateMatrixWorld(true);
  const points = [];
  const corner = new THREE.Vector3();
  const shown = object => !object || (object.visible && shown(object.parent));
  const moves = object => Boolean(object) && (moving.includes(object) || moves(object.parent));
  const followers = [];
  const followerInk = new THREE.LineBasicMaterial({ color: '#8ff0e2', transparent: true, depthTest: false, toneMapped: false });
  const scene = new THREE.Scene();
  source.traverse(object => {
    if (!object.isMesh || object.isInstancedMesh || !object.material.isMeshStandardMaterial || object.material.transparent || !shown(object)) return;
    if (moves(object)) {
      const outline = new THREE.LineSegments(new THREE.EdgesGeometry(object.geometry, 12), followerInk);
      outline.matrixAutoUpdate = false;
      outline.frustumCulled = false;
      outline.renderOrder = 1;
      scene.add(outline);
      followers.push({ outline, object });
      return;
    }
    const edges = new THREE.EdgesGeometry(object.geometry, 18);
    const position = edges.attributes.position;
    for (let index = 0; index < position.count; index++) {
      corner.fromBufferAttribute(position, index).applyMatrix4(object.matrixWorld);
      points.push(corner.x, corner.y, corner.z);
    }
    edges.dispose();
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#8ff0e2', transparent: true, depthTest: false, toneMapped: false }));
  lines.frustumCulled = false;
  lines.renderOrder = 1;
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: '#07090d', transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  cover.frustumCulled = false;
  cover.scale.setScalar(8);
  scene.add(cover, lines);
  const ahead = new THREE.Vector3();

  function update(camera, { drawn, ink, covered }) {
    geometry.setDrawRange(0, Math.floor(points.length / 6 * drawn) * 2);
    lines.material.opacity = ink;
    followerInk.opacity = ink * Math.min(1, drawn * 2);
    for (const { outline, object } of followers) {
      outline.matrix.copy(object.matrixWorld);
      outline.visible = shown(object);
    }
    cover.material.opacity = covered;
    cover.position.copy(camera.position).add(ahead.set(0, 0, -.5).applyQuaternion(camera.quaternion));
    cover.quaternion.copy(camera.quaternion);
  }

  function dispose() {
    geometry.dispose();
    lines.material.dispose();
    followerInk.dispose();
    for (const { outline } of followers) outline.geometry.dispose();
    cover.geometry.dispose();
    cover.material.dispose();
  }

  return { scene, update, dispose };
}
