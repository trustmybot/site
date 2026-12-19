import { THREE, mix, smooth, ramp, seededRandom, softDisc } from './kit.js';

const background = '#041210';
const quiet = new THREE.Color('#1f5c55');
const lit = new THREE.Color('#2dd4bf');
const alarm = new THREE.Color('#ffb454');

function buildGraph() {
  const random = seededRandom(23);
  const spread = () => (random() + random() + random() - 1.5) * 1.5;
  const nodes = [];
  const links = [];
  const hubs = [];
  const centres = [[-6.2, -1.2, .5], [-3.4, 1.6, -1.5], [-.6, -.4, 1.2], [1.8, 1.8, -.8], [4.2, -.6, .6], [6.4, 1.4, -1.2], [1.2, -2.6, -2], [-2.6, -2.8, 1.6], [-5.6, 2.6, -3], [3.4, -3, 2], [7.6, -1.8, -2.5], [-.2, 3.2, -3.5], [-8.2, .8, -2]];
  centres.forEach((centre, cluster) => {
    const first = nodes.length;
    hubs.push(first);
    const count = 24 + Math.floor(random() * 16);
    for (let index = 0; index < count; index++) {
      const offset = index ? [spread(), spread(), spread()] : [0, 0, 0];
      nodes.push({ position: new THREE.Vector3(centre[0] + offset[0], centre[1] + offset[1], centre[2] + offset[2]), cluster });
    }
    for (let index = first + 1; index < nodes.length; index++) {
      const nearest = [];
      for (let other = first; other < index; other++) nearest.push([nodes[index].position.distanceTo(nodes[other].position), other]);
      nearest.sort((a, b) => a[0] - b[0]).slice(0, random() < .35 ? 2 : 1).forEach(([, other]) => links.push([other, index]));
    }
  });
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [1, 7], [6, 4], [1, 8], [4, 9], [5, 10], [3, 11], [0, 12], [8, 11], [9, 6]]) links.push([hubs[a], hubs[b]]);

  const neighbours = nodes.map(() => []);
  links.forEach(([a, b]) => { neighbours[a].push(b); neighbours[b].push(a); });
  const leaf = cluster => nodes.findLastIndex((node, index) => node.cluster === cluster && neighbours[index].length === 1);
  const symptom = leaf(0);
  const cause = leaf(4);
  const cameFrom = new Map([[symptom, null]]);
  const queue = [symptom];
  while (queue.length) {
    const current = queue.shift();
    for (const next of neighbours[current]) if (!cameFrom.has(next)) { cameFrom.set(next, current); queue.push(next); }
  }
  const path = [];
  for (let node = cause; node !== null; node = cameFrom.get(node)) path.unshift(node);
  const reach = index => nodes[index].position.distanceTo(nodes[cause].position);
  const sideways = index => Math.abs(nodes[index].position.x - nodes[cause].position.x);
  const missed = nodes
    .map((node, index) => index)
    .filter(index => index !== cause && !path.includes(index) && reach(index) > 1 && reach(index) < 2.2)
    .sort((a, b) => sideways(b) - sideways(a))[0];
  links.push([cause, missed]);
  return { nodes, links, path, symptom, cause, missed };
}

export function createGraph() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  scene.fog = new THREE.FogExp2(background, .035);
  const camera = new THREE.PerspectiveCamera(46, 1, .1, 200);
  const { nodes, links, path, symptom, cause, missed } = buildGraph();
  const group = new THREE.Group();
  scene.add(group);

  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true }), nodes.length);
  const matrix = new THREE.Matrix4();
  const place = (index, scale) => {
    matrix.makeScale(scale, scale, scale).setPosition(nodes[index].position);
    dots.setMatrixAt(index, matrix);
  };
  nodes.forEach((node, index) => { place(index, 1); dots.setColorAt(index, quiet); });
  group.add(dots);

  const linePositions = new Float32Array(links.length * 6);
  const lineColors = new Float32Array(links.length * 6);
  links.forEach(([a, b], index) => {
    nodes[a].position.toArray(linePositions, index * 6);
    nodes[b].position.toArray(linePositions, index * 6 + 3);
  });
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
  const lines = new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, toneMapped: false }));
  group.add(lines);

  const haloColours = new Float32Array(nodes.length * 3);
  const haloGeometry = new THREE.BufferGeometry();
  haloGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nodes.flatMap(node => node.position.toArray()), 3));
  haloGeometry.setAttribute('color', new THREE.BufferAttribute(haloColours, 3));
  const halos = new THREE.Points(haloGeometry, new THREE.PointsMaterial({ map: softDisc(64), size: .9, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  group.add(halos);

  const pathLinks = path.slice(1).map((node, step) => links.findIndex(([a, b]) => (a === node && b === path[step]) || (b === node && a === path[step])));
  const pathStep = new Map(path.map((node, step) => [node, step]));

  const halo = softDisc(128, [[0, 'rgba(45,212,191,.9)'], [.25, 'rgba(45,212,191,.35)'], [1, 'rgba(45,212,191,0)']]);
  const sprite = (texture, color) => new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  const causeGlow = sprite(halo, '#ffffff');
  const symptomGlow = sprite(halo, '#ffb060');
  const pulse = sprite(halo, '#ffffff');
  const missedGlow = sprite(halo, '#ffb060');
  missedGlow.position.copy(nodes[missed].position);
  group.add(missedGlow);
  const missedLink = links.length - 1;
  causeGlow.position.copy(nodes[cause].position);
  symptomGlow.position.copy(nodes[symptom].position);
  group.add(causeGlow, symptomGlow, pulse);

  const colour = new THREE.Color();
  const dim = new THREE.Color('#17423d');
  const focus = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const symptomWorld = new THREE.Vector3();
  const causeWorld = new THREE.Vector3();
  const missedWorld = new THREE.Vector3();
  const amberGlow = new THREE.Color('#ffb060');

  function update({ trace, away, flag = 0, fixed = 0, time, aspect }) {
    const steps = path.length - 1;
    const reached = trace * steps;
    links.forEach((_, index) => {
      const step = pathLinks.indexOf(index);
      const glow = step === -1 ? 0 : ramp(reached, step, step + 1);
      colour.copy(dim).lerp(lit, glow);
      if (index === missedLink) colour.copy(dim).lerp(alarm, flag).lerp(lit, fixed);
      colour.toArray(lineColors, index * 6);
      colour.toArray(lineColors, index * 6 + 3);
    });
    lineGeometry.attributes.color.needsUpdate = true;
    nodes.forEach((_, index) => {
      const step = pathStep.get(index);
      const glow = step === undefined ? 0 : ramp(reached, step - .5, step);
      colour.copy(quiet).lerp(lit, glow);
      if (index === symptom) colour.copy(alarm);
      if (index === missed) colour.copy(quiet).lerp(alarm, flag).lerp(lit, fixed);
      dots.setColorAt(index, colour);
      colour.multiplyScalar(.35 + glow * .5).toArray(haloColours, index * 3);
      const beat = index === symptom ? 1.9 + Math.sin(time * 5) * .25 : index === cause ? 1 + glow * (1.4 + Math.sin(time * 3) * .2) : index === missed ? 1 + flag * (1.5 + Math.sin(time * 5) * .3 * (1 - fixed)) : 1 + glow * .5;
      place(index, beat);
    });
    dots.instanceColor.needsUpdate = true;
    haloGeometry.attributes.color.needsUpdate = true;
    dots.instanceMatrix.needsUpdate = true;

    const found = ramp(reached, steps - .5, steps);
    causeGlow.scale.setScalar(found * (2.4 + Math.sin(time * 3) * .25));
    symptomGlow.scale.setScalar(1.5 + Math.sin(time * 5) * .2);
    missedGlow.scale.setScalar(flag * (2.6 + Math.sin(time * 5) * .35 * (1 - fixed)));
    missedGlow.material.color.copy(amberGlow).lerp(lit, fixed);
    const at = Math.min(steps - .001, reached);
    pulse.position.lerpVectors(nodes[path[Math.floor(at)]].position, nodes[path[Math.floor(at) + 1]].position, at % 1);
    pulse.scale.setScalar(trace > 0 && trace < 1 ? .9 : 0);

    const fade = 1 - away * .72;
    dots.material.opacity = fade;
    halos.material.opacity = fade;
    lines.material.opacity = fade * .9;
    for (const glow of [causeGlow, symptomGlow, missedGlow, pulse]) glow.material.opacity = fade;

    group.rotation.y = Math.sin(time * .07) * .12 + away * .5;
    group.rotation.x = Math.sin(time * .05) * .04;
    group.updateMatrixWorld();
    symptomWorld.copy(nodes[symptom].position).applyMatrix4(group.matrixWorld);
    causeWorld.copy(nodes[cause].position).applyMatrix4(group.matrixWorld);
    missedWorld.copy(nodes[missed].position).applyMatrix4(group.matrixWorld);

    const narrow = Math.max(1, 1.25 / aspect);
    const follow = smooth(ramp(trace, .15, 1));
    focus.set(0, 0, 0).lerp(pulse.scale.x ? pulse.position.clone().applyMatrix4(group.matrixWorld) : causeWorld, follow * .7).multiplyScalar(1 - away);
    eye.set(focus.x * .6, focus.y * .5 + .8, mix(14, 8.5, follow) * narrow + away * 5);
    camera.position.copy(eye);
    camera.lookAt(focus);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }

  return { scene, camera, update, symptomWorld, causeWorld, missedWorld, background };
}
