import * as THREE from '../vendor/three.module.min.js';

export { THREE };

export const rad = THREE.MathUtils.degToRad;
export const clamp01 = value => Math.min(1, Math.max(0, value));
export const mix = (from, to, t) => from + (to - from) * t;
export const smooth = t => t * t * (3 - 2 * t);
export const ramp = (value, from, to) => clamp01((value - from) / (to - from));

export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const matte = (color, options = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: .86, metalness: 0, ...options });

export const glowing = (color, options = {}) =>
  new THREE.MeshBasicMaterial({ color, toneMapped: false, ...options });

export function part(geometry, material, position = [0, 0, 0], { cast = true, receive = true } = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

export const box = (width, height, depth) => new THREE.BoxGeometry(width, height, depth);
export const ball = (radius, detail = 20) => new THREE.SphereGeometry(radius, detail, Math.round(detail * .7));
export const capsule = (radius, length) => new THREE.CapsuleGeometry(radius, length, 6, 16);
export const tube = (radius, height, sides = 20) => new THREE.CylinderGeometry(radius, radius, height, sides);

// A box with rounded vertical corners and softened top and bottom edges, centred on the origin.
export function slab(width, height, depth, radius = .02) {
  const bevel = Math.min(radius, height / 2) * .7;
  const w = width / 2 - bevel;
  const d = depth / 2 - bevel;
  const r = Math.max(.001, Math.min(radius, w, d));
  const outline = new THREE.Shape()
    .moveTo(-w + r, -d).lineTo(w - r, -d).quadraticCurveTo(w, -d, w, -d + r)
    .lineTo(w, d - r).quadraticCurveTo(w, d, w - r, d)
    .lineTo(-w + r, d).quadraticCurveTo(-w, d, -w, d - r)
    .lineTo(-w, -d + r).quadraticCurveTo(-w, -d, -w + r, -d);
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: height - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6,
  });
  return geometry.center().rotateX(Math.PI / 2);
}

export function softDisc(size = 128, stops = [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([at, color]) => gradient.addColorStop(at, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
