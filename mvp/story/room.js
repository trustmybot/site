import { THREE, rad, mix, ramp, seededRandom, matte, glowing, part, box, ball, tube, slab } from './kit.js';
import { createSky } from './sky.js';

export const room = { width: 6, depth: 5, height: 2.9 };
export const seat = new THREE.Vector3(0, 0, -1.24);
export const bed = { feet: new THREE.Vector3(-2.38, .6, 1.86) };
export const screenCentre = new THREE.Vector3(0, .919, -2.149);
export const screenNormal = new THREE.Vector3(0, Math.sin(rad(14)), Math.cos(rad(14)));
export const screenSize = { width: .415, height: .262 };

const windowFrame = { left: -1.7, right: 1.7, bottom: .82, top: 2.62 };

function plankTexture() {
  const random = seededRandom(3);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const context = canvas.getContext('2d');
  const planks = 14;
  const width = canvas.width / planks;
  for (let plank = 0; plank < planks; plank++) {
    let y = -random() * 400;
    while (y < canvas.height) {
      const length = 300 + random() * 380;
      const shade = 150 + random() * 26;
      context.fillStyle = `rgb(${shade + 22}, ${shade - 14}, ${shade - 52})`;
      context.fillRect(plank * width, y, width, length);
      context.fillStyle = 'rgba(60, 38, 22, .5)';
      context.fillRect(plank * width, y, width, 2);
      y += length;
    }
    context.fillStyle = 'rgba(60, 38, 22, .55)';
    context.fillRect(plank * width, 0, 2, canvas.height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function curtain(x) {
  const geometry = new THREE.BoxGeometry(.52, 2.5, .05, 18, 1, 1);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    position.setZ(index, position.getZ(index) + Math.sin(position.getX(index) * 46) * .03);
  }
  geometry.computeVertexNormals();
  return part(geometry, matte('#d8cfc0', { roughness: 1 }), [x, 1.45, -2.4]);
}

function plant(position, { leaves, length, potRadius, potColor }) {
  const group = new THREE.Group();
  const random = seededRandom(leaves);
  group.add(part(new THREE.CylinderGeometry(potRadius, potRadius * .78, potRadius * 1.7, 20), matte(potColor), [0, potRadius * .85, 0]));
  const leafMaterial = matte('#5e9468', { roughness: .7 });
  for (let index = 0; index < leaves; index++) {
    const stem = new THREE.Group();
    stem.position.y = potRadius * 1.6;
    stem.rotation.set(0, (index / leaves) * Math.PI * 2 + random(), 0);
    const leaf = part(ball(1, 12), leafMaterial, [0, length * .5, 0]);
    leaf.scale.set(length * .2, length * .52, length * .04);
    const tilt = new THREE.Group();
    tilt.rotation.z = .25 + random() * .75;
    tilt.add(leaf);
    stem.add(tilt);
    group.add(stem);
  }
  group.position.set(...position);
  return group;
}

function createChair() {
  const chair = new THREE.Group();
  const fabric = matte('#3a3d45');
  const metal = matte('#26272c', { roughness: .45, metalness: .2 });
  chair.add(part(slab(.48, .07, .46, .06), fabric, [0, .4, 0]));
  chair.add(part(slab(.44, .52, .06, .05), fabric, [0, .76, .23]));
  chair.add(part(tube(.022, .36), metal, [0, .2, 0]));
  for (let leg = 0; leg < 5; leg++) {
    const arm = part(box(.03, .025, .3), metal, [0, 0, .15]);
    const spoke = new THREE.Group();
    spoke.position.y = .04;
    spoke.rotation.y = (leg / 5) * Math.PI * 2;
    spoke.add(arm);
    chair.add(spoke);
  }
  return chair;
}

function createMac() {
  const mac = new THREE.Group();
  const aluminium = matte('#c9ccd1', { roughness: .4, metalness: .25 });
  mac.add(part(slab(.44, .016, .3, .02), aluminium, [0, .768, -1.97]));
  mac.add(part(box(.36, .002, .15), matte('#2a2b2f', { roughness: .6 }), [0, .7765, -2.0], { cast: false }));
  const lid = new THREE.Group();
  lid.position.set(0, .775, -2.12);
  lid.rotation.x = -rad(14);
  lid.add(part(slab(.44, .012, .29, .02).rotateX(Math.PI / 2), aluminium, [0, .147, 0]));
  const display = new THREE.Mesh(new THREE.PlaneGeometry(screenSize.width, screenSize.height), glowing('#ffffff'));
  display.position.set(0, .148, .0075);
  lid.add(display);
  mac.add(lid);
  return { mac, display, lid };
}

function createLamp() {
  const lamp = new THREE.Group();
  const metal = matte('#2c2f36', { roughness: .5, metalness: .4 });
  lamp.add(part(tube(.07, .016), metal, [0, .008, 0]));
  const lower = part(tube(.008, .34), metal, [-.05, .17, 0]);
  lower.rotation.z = .3;
  const upper = part(tube(.008, .3), metal, [-.0, .4, 0]);
  upper.rotation.z = -.95;
  const shade = part(new THREE.ConeGeometry(.085, .12, 24, 1, true), matte('#2c2f36', { side: THREE.DoubleSide, roughness: .5 }), [.13, .44, 0]);
  shade.rotation.z = -.5;
  const bulb = new THREE.Mesh(ball(.03, 12), glowing('#ffd9a0'));
  bulb.position.set(.145, .415, 0);
  lamp.add(lower, upper, shade, bulb);
  lamp.position.set(-.74, .76, -2.16);
  return { lamp, bulb };
}

function createShafts() {
  const frame = windowFrame;
  const columns = [frame.left + .05, -(frame.right - frame.left) / 6, (frame.right - frame.left) / 6, frame.right - .05];
  const corners = [];
  for (let column = 0; column < 3; column++) {
    corners.push([[columns[column] + .03, frame.bottom + .05], [columns[column + 1] - .03, frame.bottom + .05], [columns[column + 1] - .03, frame.top - .05], [columns[column] + .03, frame.top - .05]]);
  }
  const positions = new Float32Array(corners.length * 4 * 6 * 3);
  const colours = new Float32Array(positions.length);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  mesh.frustumCulled = false;
  const reach = 5.5;
  const z = -room.depth / 2 + .02;

  // Each pane throws a beam along the light: bright at the glass, gone at its far end.
  function update(light) {
    const strength = light.power * ramp(light.from.y, .01, .12) * ramp(-light.from.z, .05, .3) * .0028;
    mesh.visible = strength > .0005;
    if (!mesh.visible) return;
    let at = 0;
    const put = (x, y, far) => {
      positions[at] = x - light.from.x * reach * far;
      positions[at + 1] = y - light.from.y * reach * far;
      positions[at + 2] = z - light.from.z * reach * far;
      const glow = far ? 0 : strength;
      colours[at] = light.light.r * glow;
      colours[at + 1] = light.light.g * glow;
      colours[at + 2] = light.light.b * glow;
      at += 3;
    };
    for (const pane of corners) {
      for (let side = 0; side < 4; side++) {
        const [ax, ay] = pane[side];
        const [bx, by] = pane[(side + 1) % 4];
        put(ax, ay, 0); put(bx, by, 0); put(bx, by, 1);
        put(ax, ay, 0); put(bx, by, 1); put(ax, ay, 1);
      }
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  }

  return { mesh, update };
}

export function createRoom() {
  const scene = new THREE.Scene();
  const random = seededRandom(11);
  const sky = createSky();
  scene.add(sky.group);

  const wall = matte('#e7e1d7', { roughness: .95 });
  const trim = matte('#f4f1ea');
  const wood = matte('#c9a77c', { roughness: .6 });
  const dark = matte('#2b2c30', { roughness: .5 });
  const { width, depth, height } = room;
  const frame = windowFrame;

  const floor = part(new THREE.PlaneGeometry(width, depth), matte('#ffffff', { map: plankTexture(), roughness: .62 }), [0, 0, 0], { cast: false });
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  scene.add(part(box(width + .4, .2, depth + .4), matte('#f2eee7'), [0, height + .1, 0]));
  scene.add(part(box(.2, height, depth + .4), wall, [-width / 2 - .1, height / 2, 0]));
  scene.add(part(box(.2, height, depth + .4), wall, [width / 2 + .1, height / 2, 0]));
  scene.add(part(box(width, height, .2), wall, [0, height / 2, depth / 2 + .1]));
  const back = -depth / 2 - .1;
  const pier = (width / 2 + frame.left);
  scene.add(part(box(width, frame.bottom, .2), wall, [0, frame.bottom / 2, back]));
  scene.add(part(box(width, height - frame.top, .2), wall, [0, (height + frame.top) / 2, back]));
  scene.add(part(box(pier, frame.top - frame.bottom, .2), wall, [-width / 2 + pier / 2, (frame.top + frame.bottom) / 2, back]));
  scene.add(part(box(pier, frame.top - frame.bottom, .2), wall, [width / 2 - pier / 2, (frame.top + frame.bottom) / 2, back]));

  const span = frame.right - frame.left;
  const rise = frame.top - frame.bottom;
  const middle = (frame.top + frame.bottom) / 2;
  for (const y of [frame.bottom + .025, frame.top - .025, frame.bottom + rise * .68]) scene.add(part(box(span, .05, .07), dark, [0, y, back + .02]));
  for (const x of [frame.left + .025, frame.right - .025, -span / 6, span / 6]) scene.add(part(box(.05, rise, .07), dark, [x, middle, back + .02]));
  scene.add(part(slab(span + .2, .04, .34, .015), trim, [0, frame.bottom - .01, back + .1]));
  scene.add(curtain(frame.left - .2), curtain(frame.right + .2));
  scene.add(part(tube(.012, span + 1.1).rotateZ(Math.PI / 2), dark, [0, 2.72, -2.4]));

  for (const [w, d, x, z] of [[width, .03, 0, -depth / 2 + .015], [.03, depth, -width / 2 + .015, 0], [.03, depth, width / 2 - .015, 0]]) {
    scene.add(part(box(w, .09, d), trim, [x, .045, z], { cast: false }));
  }

  scene.add(part(slab(2.9, .016, 2.1, .06), matte('#8a5a48', { roughness: 1 }), [.1, .008, -.75], { cast: false }));
  scene.add(part(slab(2.6, .018, 1.8, .05), matte('#a87763', { roughness: 1 }), [.1, .009, -.75], { cast: false }));

  scene.add(part(slab(2, .04, .8, .03), wood, [0, .74, -2.05]));
  for (const [x, z] of [[-.92, -2.38], [.92, -2.38], [-.92, -1.72], [.92, -1.72]]) scene.add(part(tube(.02, .72), dark, [x, .36, z]));

  const { mac, display, lid } = createMac();
  scene.add(mac);
  const { lamp, bulb } = createLamp();
  scene.add(lamp);

  const mug = part(tube(.038, .09), matte('#f3f0ea', { roughness: .4 }), [.36, .805, -1.84]);
  const handle = part(new THREE.TorusGeometry(.026, .007, 8, 16), mug.material, [.4, .805, -1.84]);
  scene.add(mug, handle);
  [['#6f8496', .26, .2], ['#d9b25c', .24, .19], ['#c2584a', .22, .17]].forEach(([color, w, d], index) => {
    const book = part(slab(w, .035, d, .006), matte(color), [.74, .778 + index * .036, -2.2]);
    book.rotation.y = .12 - index * .1;
    scene.add(book);
  });
  scene.add(plant([1.28, frame.bottom + .01, -2.52], { leaves: 7, length: .3, potRadius: .06, potColor: '#e9e4dc' }));
  scene.add(plant([2.45, 0, -1.95], { leaves: 9, length: .85, potRadius: .17, potColor: '#3a3d45' }));

  const cans = [11, 13.4, 15.2, 17.2, 20.6, 22.8, 24.6, 26.4].map((since, index) => {
    const can = part(tube(.031, .12, 16), matte(index % 3 ? '#c9ced6' : '#5f86a8', { roughness: .35, metalness: .15 }), [0, 0, 0]);
    const tipped = index > 4;
    can.position.set(.5 + random() * .4, tipped ? .791 : .82, -1.78 - random() * .42);
    if (tipped) can.rotation.set(Math.PI / 2, 0, random() * 3);
    scene.add(can);
    return { since, mesh: can };
  });
  const papers = [12.6, 14.4, 15.8, 17, 18.6, 21, 22.2, 23.6, 25.2, 26.6].map(since => {
    const paper = part(new THREE.IcosahedronGeometry(.045 + random() * .015, 0), matte('#f1eee6', { flatShading: true }), [1.05 + random() * .8, .045, -2.2 + random() * 1.1]);
    paper.rotation.set(random() * 3, random() * 3, random() * 3);
    scene.add(paper);
    return { since, mesh: paper };
  });
  scene.add(part(new THREE.CylinderGeometry(.14, .11, .3, 20, 1, true), matte('#3a3d45', { side: THREE.DoubleSide }), [1.32, .15, -2.2]));

  const chair = createChair();
  scene.add(chair);

  scene.add(part(slab(1.08, .3, 2.14, .04), wood, [-2.4, .15, 1]));
  scene.add(part(slab(1.08, .75, .06, .03), wood, [-2.4, .375, -.08]));
  scene.add(part(slab(1.02, .2, 2.06, .08), matte('#f3efe8', { roughness: 1 }), [-2.4, .39, 1]));
  scene.add(part(slab(.72, .11, .42, .1), matte('#fbf9f5', { roughness: 1 }), [-2.4, .53, .22]));
  const linen = matte('#6b7f93', { roughness: 1 });
  const duvet = part(slab(1.06, .1, 1.55, .1), linen, [-2.4, .52, 1.24]);
  const sleeper = part(slab(.74, .3, 1.5, .14), linen, [-2.4, .6, 1.18]);
  scene.add(duvet, sleeper);

  for (const [y, books] of [[1.35, 6], [1.8, 4]]) {
    scene.add(part(slab(.26, .03, 1.5, .01), wood, [2.86, y, -.6]));
    let z = -1.25;
    for (let index = 0; index < books; index++) {
      const thick = .04 + random() * .05;
      const tall = .2 + random() * .1;
      scene.add(part(box(.17, tall, thick), matte(['#6f8496', '#d9b25c', '#c2584a', '#e9e4dc', '#3f4f5f'][Math.floor(random() * 5)]), [2.86, y + .015 + tall / 2, z + thick / 2]));
      z += thick + .006;
    }
  }
  for (const [z, w, h, color] of [[.55, .62, .8, '#d9b25c'], [1.4, .46, .56, '#3f4f5f']]) {
    scene.add(part(box(.03, h, w), dark, [-2.985, 1.75, z]));
    scene.add(part(box(.03, h - .08, w - .08), matte(color), [-2.98, 1.75, z], { cast: false }));
  }

  const hemisphere = new THREE.HemisphereLight('#ffffff', '#ffffff', 1);
  const sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 50 });
  sun.shadow.bias = -.0004;
  sun.shadow.normalBias = .03;
  sun.shadow.radius = 2.5;
  sun.target.position.set(0, 1.2, 0);
  const bounce = new THREE.PointLight('#ffffff', 0, 9, 1.6);
  const lampLight = new THREE.PointLight('#ffb878', 0, 7, 1.8);
  lampLight.position.set(-.58, 1.14, -2.1);
  const screenLight = new THREE.PointLight('#ffffff', 0, 4.5, 1.6);
  screenLight.position.copy(screenCentre).addScaledVector(screenNormal, .3);
  scene.add(hemisphere, sun, sun.target, bounce, lampLight, screenLight);

  const shafts = createShafts();
  scene.add(shafts.mesh);

  const windowCentre = new THREE.Vector3(0, 1.75, -2.5);
  const bounceTint = new THREE.Color('#d9b996');

  function update({ light, hour, standing, asleep, lidOpen = 1, screenColor, screenPower }) {
    sky.update(light);
    shafts.update(light);
    hemisphere.color.copy(light.air);
    hemisphere.groundColor.copy(light.floor);
    hemisphere.intensity = light.fill;
    sun.color.copy(light.light);
    sun.intensity = light.power;
    sun.position.copy(sun.target.position).addScaledVector(light.from, 24);
    bounce.color.copy(light.light).lerp(bounceTint, .5);
    bounce.intensity = light.power * .8;
    bounce.position.copy(windowCentre).addScaledVector(light.from, -2.3);
    bounce.position.y = Math.max(.6, bounce.position.y);
    lampLight.intensity = light.lamp * 1.5;
    bulb.material.color.set('#ffd9a0').multiplyScalar(mix(.25, 1, light.lamp));
    screenLight.color.copy(screenColor);
    screenLight.intensity = screenPower * lidOpen;
    lid.rotation.x = mix(rad(90), -rad(14), lidOpen);
    for (const { since, mesh } of [...cans, ...papers]) {
      mesh.visible = hour >= since;
      mesh.scale.setScalar(ramp(hour, since, since + .2));
    }
    chair.position.set(0, 0, seat.z + .02 + standing * .42);
    chair.rotation.y = standing * .5;
    duvet.visible = asleep < .5;
    sleeper.visible = asleep >= .5;
  }

  return { scene, display, lid, chair, update };
}
