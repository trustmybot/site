import { THREE, clamp01, mix, smooth, ramp } from './kit.js';
import { lightAt } from './sky.js';
import { createRoom, seat, bed, screenCentre, screenNormal } from './room.js';
import { createDeveloper, poses, blendPoses } from './figure.js';
import { createScreens } from './screens.js';
import { createGraph } from './inside.js';
import { createBlueprint } from './blueprint.js';

const view = (position, target, fov) => ({ position, target, fov });
const atScreen = distance => screenCentre.clone().addScaledVector(screenNormal, distance).toArray();
const desk = [0, seat.z];
const insideScreen = view(atScreen(.2), screenCentre.toArray(), 30);
const flatDrawing = view([0, 1.45, 15], [0, 1.45, -2.5], 15);

const wide = view([2.3, 1.75, 2.15], [-.35, 1, -1.7], 40);
const besideHim = view([.46, 1.2, -1.02], [-.02, .93, -2.15], 30);
const face = view([.42, 1.1, -1.98], [0, 1.16, -1.32], 32);
const doorway = [2.4, seat.z];
const bedside = [-1.72, 1.2];

// One scene per <li> of .beats in index.html, in order. One gesture plays the way into a scene (`travel` seconds,
// through the `via` stops), then its `loop` plays: again and again, or, with `once`, a single time and holds its end.
// `hour` counts from Monday 00:00. Positions are metres; the window is at z = -2.5.
// A step keeps the pose, place, lid and lights of the step before it; `shot` names a camera in the scene's `shots`.
// The round and token counts in `meter` are an illustration, as the page's footer says.
export const scenes = [
  {
    hour: 9.6, travel: 0, camera: wide, screen: 'chat',
    meter: { round: 1, tokens: 38e3, perRound: 61e3, until: [6, 34e4] },
    loop: { length: 11, steps: [
      { at: 0, pose: 'type', says: ['ask'] },
      { at: 2.8, pose: 'look', says: ['fixed'] },
      { at: 5.4, pose: 'type', says: ['still'] },
      { at: 7.8, pose: 'back', says: ['right'] },
    ] },
  },
  {
    hour: 18.4, travel: 6.5, camera: view([1.7, 1.15, 1.9], [-.5, 1.25, -2], 44), screen: 'chat',
    via: [{ camera: view([.78, 1.3, -.6], [-.08, .98, -2.1], 36), hour: 12.2, pose: 'type', says: ['until'] }],
    meter: { round: 19, tokens: 1.18e6, perRound: 61e3, until: [31, 1.9e6] },
    loop: { length: 7.6, steps: [
      { at: 0, pose: 'ruffle', to: [-1, -.15], facing: 150, says: ['fixed'] },
      { at: 3.8, to: [1, -.15], facing: 210, says: ['right'] },
    ] },
  },
  {
    hour: 22.5, travel: 3.6, camera: view([1.75, 1.3, .35], [.1, 1.2, -1.6], 40), screen: 'chat',
    meter: { round: 47, tokens: 3.06e6, perRound: 61e3, until: [51, 3.3e6] },
    loop: { length: 13.5, steps: [
      { at: 0, pose: 'rage', to: [-.62, -.95], facing: 158, says: ['swear'] },
      { at: 2.4, says: ['upset'] },
      { at: 5, pose: 'ruffle', says: ['again'] },
      { at: 7.8, pose: 'stand', says: ['limit'], status: 'Out of tokens' },
    ] },
  },
  {
    hour: 30.6, travel: 5.5, camera: view([-.25, 1.3, 1.9], [.45, 1.45, -2.5], 40), screen: 'chat',
    via: [{ camera: view([-1.05, 1, -.85], [.1, .88, -1.75], 34), hour: 27, pose: 'slump' }],
    meter: { round: 52, tokens: 3.4e6, perRound: 0, until: [52, 3.4e6] },
    loop: { length: 9, steps: [
      { at: 0, pose: 'slump' },
      { at: 3.5, says: ['right'] },
      { at: 6.5 },
    ] },
  },
  {
    hour: 31.3, travel: 7.5, camera: face, screen: 'site',
    via: [
      { camera: besideHim, hour: 31.1, pose: 'type', screen: 'search' },
      { camera: besideHim, hour: 31.2, pose: 'look', screen: 'site' },
    ],
    meter: { round: 52, tokens: 3.4e6, perRound: 0, until: [52, 3.4e6] },
    loop: { length: 8, steps: [
      { at: 0, pose: 'shock' },
      { at: 3.4, pose: 'look' },
    ] },
  },
  {
    hour: 31.4, travel: 3.6, camera: insideScreen, screen: 'work', world: 'graph',
    via: [{ camera: view(atScreen(.56), screenCentre.toArray(), 30), hour: 31.4, pose: 'look', screen: 'site' }],
    meter: { run: 1, tokens: [0, 71e3], over: [.6, 10.4] },
    graph: phase => ({ trace: ramp(phase, .6, 4), away: ramp(phase, 6, 6.6) - ramp(phase, 12, 12.8), flag: ramp(phase, 12.4, 13.2), fixed: 0 }),
    loop: { length: 14, once: true, steps: [
      { at: 0, pose: 'look', status: 'Reading the code graph' },
      { at: 4, status: 'Cause found' },
      { at: 6.2, panel: true, lit: 1, status: 'Planning' },
      { at: 7.5, lit: 2, status: 'Building' },
      { at: 8.8, lit: 3, status: 'Checking' },
      { at: 10.2, lit: 4, status: 'Review failed' },
      { at: 12, panel: false },
    ] },
  },
  {
    hour: 31.8, travel: 1.4, camera: insideScreen, screen: 'work', world: 'graph',
    meter: { run: 2, tokens: [71e3, 96e3], over: [1.6, 10.2] },
    graph: phase => ({ trace: 1, away: ramp(phase, 1.2, 1.9) * .3, flag: 1, fixed: ramp(phase, 8.8, 9.6) }),
    loop: { length: 17, steps: [
      { at: 0, pose: 'look', status: 'Review failed' },
      { at: 1.6, panel: true, lit: 1, status: 'Reviewer reports' },
      { at: 3, lit: 2, status: 'Planning' },
      { at: 4.4, lit: 3, status: 'Recorded' },
      { at: 5.8, lit: 4, status: 'Spec updated' },
      { at: 7.2, lit: 5, status: 'Building' },
      { at: 8.8, lit: 6, status: 'All checks passed' },
      { at: 10.2, lit: 7, status: 'Reviewed and merged' },
    ] },
  },
  {
    hour: 32, travel: 3.4, camera: face, screen: 'work',
    via: [{ camera: view(atScreen(.56), screenCentre.toArray(), 30), hour: 31.9, pose: 'look', screen: 'work' }],
    shots: { desk: view([-1.25, 1.4, -.9], [.1, .85, -2.05], 36), room: view([2.3, 1.85, 2.3], [-.9, .8, -.6], 42) },
    meter: { run: 2, tokens: [96e3, 96e3], over: [0, 1] },
    loop: { length: 13.5, once: true, steps: [
      { at: 0, pose: 'look', status: 'Reviewed and merged' },
      { at: 1, pose: 'rub' },
      { at: 3.2, pose: 'smile' },
      { at: 5, shot: 'desk' },
      { at: 6, pose: 'reach', lid: 0 },
      { at: 7.8, pose: 'stand', to: [-.75, -1.05], facing: 270, shot: 'room' },
      { at: 8.6, to: bedside },
      { at: 11.2, pose: 'sleep' },
    ] },
  },
  {
    hour: 33.2, travel: 2.8, camera: view([2.5, 2, 2.5], [-.8, .8, -.7], 44), screen: 'work',
    loop: { length: 8, steps: [{ at: 0, pose: 'sleep', to: bedside, facing: 270, lid: 0 }] },
  },
];

const screenLights = {
  chat: { color: new THREE.Color('#dfe6ff'), power: lamp => mix(.2, .9, lamp) },
  site: { color: new THREE.Color('#2dd4bf'), power: () => 1.5 },
  work: { color: new THREE.Color('#2dd4bf'), power: () => .7 },
  search: { color: new THREE.Color('#e8ecf2'), power: () => .9 },
};

const landscape = 1.5;
const strideForMetre = 4.5;
const walkingSpeed = 1.15;
const seated = new Set(['type', 'back', 'look', 'slump', 'shock', 'reach', 'rub', 'smile']);
// Seconds from the start: the room draws itself as lines, he walks in and sits, the view turns to 3D, the lid opens.
const opening = { drawn: [.1, 1.4], walk: .9, camera: [3.5, 5], surfaces: [4.5, 5.7], ink: [5, 6], lid: 5.3, firstLoop: 6.8 };
const fastForward = 3.5;

function prepare() {
  const probe = new THREE.PerspectiveCamera();
  const pose = camera => {
    probe.position.set(...camera.position);
    probe.lookAt(...camera.target);
    return { position: probe.position.clone(), quaternion: probe.quaternion.clone(), fov: camera.fov };
  };
  for (const scene of scenes) {
    let carried = { pose: 'type', to: desk, facing: 180, says: [], lit: 0, panel: false, status: '', lid: 1, shot: null };
    scene.loop.steps = scene.loop.steps.map(step => (carried = { ...carried, says: [], ...step }));
    const first = scene.loop.steps[0];
    scene.key = { ...pose(scene.camera), hour: scene.hour, pose: first.pose, to: first.to, facing: first.facing, lid: first.lid, says: [], screen: scene.screen, world: scene.world };
    scene.stops = (scene.via ?? []).map(stop => ({ ...pose(stop.camera), hour: stop.hour, pose: stop.pose, to: stop.to ?? desk, facing: stop.facing ?? 180, lid: stop.lid ?? 1, says: stop.says ?? [], screen: stop.screen ?? scene.screen, world: stop.world }));
    scene.shots = Object.fromEntries(Object.entries(scene.shots ?? {}).map(([name, camera]) => [name, pose(camera)]));
  }
  return pose(flatDrawing);
}

function clockText(hour) {
  const minutes = Math.round(hour * 60);
  const pad = value => String(value).padStart(2, '0');
  return `${minutes >= 1440 ? 'Tue' : 'Mon'} ${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
}

const tokenText = tokens => tokens >= 1e6 ? `${(tokens / 1e6).toFixed(2)}M tokens` : `${Math.round(tokens / 1e3)}k tokens`;

function readMeter(scene, cycles, phase, step) {
  const meter = scene.meter;
  if (!meter) return null;
  if (meter.run) return { run: meter.run, tokens: mix(...meter.tokens, ramp(phase, ...meter.over)), status: step.status };
  return {
    round: Math.min(meter.round + cycles, meter.until[0]),
    tokens: Math.min(meter.tokens + (cycles + phase / scene.loop.length) * meter.perRound, meter.until[1]),
    status: step.status || 'Still broken',
  };
}

export function startStory(stage) {
  const canvas = stage.querySelector('canvas');
  const veil = stage.querySelector('.veil');
  const clock = stage.querySelector('.clock');
  const meter = stage.querySelector('.meter');
  const hint = stage.querySelector('.scroll-hint');
  const items = [...stage.querySelectorAll('.beats > li')];
  if (items.length !== scenes.length) throw new Error('index.html and the scenes table disagree');
  const flat = prepare();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const room = createRoom();
  const developer = createDeveloper();
  room.scene.add(developer.root);
  const screens = createScreens();
  const graph = createGraph();
  const camera = new THREE.PerspectiveCamera(40, 1, .05, 1200);

  const ticks = document.createElement('div');
  ticks.className = 'scene-nav';
  ticks.setAttribute('role', 'navigation');
  ticks.setAttribute('aria-label', 'Scenes');
  const tickButtons = items.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<span>${item.dataset.name}</span>`;
    button.addEventListener('click', () => go(index));
    ticks.append(button);
    return button;
  });
  stage.append(ticks);

  // A line said on the way into a scene sits outside the scene's own item, which is fading in at that moment.
  const asides = document.createElement('div');
  asides.className = 'asides';
  const travelLines = [...stage.querySelectorAll('.says[data-travel]')].map(bubble => {
    const line = { bubble, home: bubble.parentNode, before: bubble.nextSibling, scene: items.indexOf(bubble.closest('.beats > li')) };
    asides.append(bubble);
    return line;
  });
  stage.append(asides);

  const size = { width: 1, height: 1 };
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  const state = { index: 0, keys: null, from: 0, to: 0, travelled: 0, duration: 1, rate: 1, cut: false, arrivedAt: opening.firstLoop, left: null };
  const actor = { x: desk[0], z: desk[1], facing: 180, stride: 0, lidOpen: 1, pose: blendPoses(poses.type, poses.type, 0) };
  const inside = { away: 0, wanted: { trace: 0, away: 0, flag: 0, fixed: 0 } };
  const rig = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 40 };
  const projected = new THREE.Vector3();
  const sideways = new THREE.Vector3();
  const anchors = {
    mac: screenCentre.clone().add(new THREE.Vector3(0, .2, 0)),
    screen: screenCentre.clone().add(new THREE.Vector3(.32, -.05, 0)),
    window: new THREE.Vector3(1.6, 1.9, -2.45),
  };
  let blueprint = null;
  let fixed = false;
  let now = 0;
  let shownScreen = null;
  let shownClock = '';
  let shownMeter = '';
  let shownItem = -1;
  let chatDrawnAt = -1;

  function project(world, viewCamera, lift = 0) {
    projected.copy(world);
    projected.y += lift;
    projected.project(viewCamera);
    return [(projected.x * .5 + .5) * size.width, (-projected.y * .5 + .5) * size.height, projected.z < 1];
  }

  function placeAbove(element, world, viewCamera, lift = 0, align = .5) {
    const [x, y, ahead] = project(world, viewCamera, lift);
    const width = element.offsetWidth;
    const left = Math.min(size.width - width - 12, Math.max(12, x - width * align));
    element.style.transform = `translate(${left}px, ${Math.max(element.offsetHeight + 70, y)}px) translateY(-100%)`;
    element.style.visibility = ahead ? 'visible' : 'hidden';
  }

  function placeOn(element, world, viewCamera) {
    const [x, y, ahead] = project(world, viewCamera);
    element.style.transform = `translate(${Math.max(40, Math.min(size.width - element.offsetWidth + 10, x))}px, ${Math.min(size.height - 60, Math.max(90, y))}px)`;
    element.style.visibility = ahead ? 'visible' : 'hidden';
  }

  function act(target, dt, settle) {
    const lying = target.pose === 'sleep';
    const dx = target.to[0] - actor.x;
    const dz = target.to[1] - actor.z;
    const distance = settle || lying ? 0 : Math.hypot(dx, dz);
    const onTheWay = distance > .15;
    const wanted = onTheWay && (seated.has(target.pose) || lying) ? 'stand' : target.pose;
    blendPoses(actor.pose, poses[wanted], settle ? 1 : 1 - Math.exp(-dt * (lying ? 2.6 : 5)), actor.pose);
    if (settle) {
      [actor.x, actor.z] = target.to;
    } else if (distance > .02) {
      const step = Math.min(distance, walkingSpeed * dt);
      actor.x += dx / distance * step;
      actor.z += dz / distance * step;
      actor.stride += step * strideForMetre;
    } else if (!lying) {
      [actor.x, actor.z] = target.to;
    }
    const heading = onTheWay ? THREE.MathUtils.radToDeg(Math.atan2(dx, dz)) : target.facing;
    const turn = ((heading - actor.facing + 540) % 360) - 180;
    actor.facing += turn * (settle ? 1 : 1 - Math.exp(-dt * 7));
    actor.lidOpen += (target.lid - actor.lidOpen) * (settle ? 1 : 1 - Math.exp(-dt * 4));
    const down = smooth(clamp01(actor.pose.lying));
    developer.root.position.set(actor.x, 0, actor.z).lerp(bed.feet, down);
    developer.root.rotation.set(-down * Math.PI / 2, THREE.MathUtils.degToRad(actor.facing) * (1 - down), 0);
    developer.apply(actor.pose, { time: now, walking: clamp01(distance / .25), stride: actor.stride });
    developer.root.updateMatrixWorld();
    return down;
  }

  function draw(dt, { settle = false } = {}) {
    const resting = !state.keys;
    const scene = scenes[state.index];
    const sinceStart = fixed ? Infinity : now;
    let from = scene.key;
    let to = scene.key;
    let t = 0;
    let travelled = 1;
    if (!resting) {
      travelled = smooth(state.travelled);
      const along = travelled * (state.keys.length - 1);
      const leg = Math.min(state.keys.length - 2, Math.floor(along));
      from = state.keys[leg];
      to = state.keys[leg + 1];
      t = along - leg;
    } else if (state.index === 0 && sinceStart < opening.camera[1]) {
      from = flat;
      t = ramp(sinceStart, ...opening.camera);
    }
    const opens = resting && state.index === 0 && sinceStart < opening.firstLoop;
    const eased = state.cut ? Math.round(t) : mix(t, smooth(t), resting ? 1 : .4);
    const nearer = t < .5 ? from : to;
    const aspect = size.width / size.height;

    const sinceArrival = now - state.arrivedAt;
    const looping = resting && sinceArrival >= 0;
    const once = scene.loop.once;
    const cycles = looping && !once ? Math.floor(sinceArrival / scene.loop.length) : 0;
    const phase = !looping ? 0 : once ? Math.min(sinceArrival, scene.loop.length - .001) : sinceArrival % scene.loop.length;
    const step = scene.loop.steps.findLast(candidate => candidate.at <= phase);
    if (resting) state.step = step;

    const hour = (state.cut || from === flat ? to.hour : mix(from.hour, to.hour, t));
    const light = lightAt(hour);

    pointer.easedX += (pointer.x - pointer.easedX) * .06;
    pointer.easedY += (pointer.y - pointer.easedY) * .06;
    if (resting && from !== flat) {
      const shot = scene.shots[step.shot] ?? scene.key;
      const ease = settle ? 1 : 1 - Math.exp(-dt * 2.2);
      rig.position.lerp(shot.position, ease);
      rig.quaternion.slerp(shot.quaternion, ease);
      rig.fov = mix(rig.fov, shot.fov, ease);
    } else {
      rig.position.lerpVectors(from.position, to.position, eased);
      rig.quaternion.slerpQuaternions(from.quaternion, to.quaternion, eased);
      rig.fov = mix(from.fov, to.fov, eased);
    }
    camera.position.copy(rig.position);
    camera.quaternion.copy(rig.quaternion);
    const closeness = clamp01(camera.position.distanceTo(screenCentre) / 2);
    sideways.set(1, 0, 0).applyQuaternion(camera.quaternion);
    camera.position.addScaledVector(sideways, (pointer.easedX * .07 + Math.sin(now * .31) * .012) * closeness);
    camera.position.y += (-pointer.easedY * .04 + Math.sin(now * .23) * .008) * closeness;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(rig.fov) / 2) * Math.max(1, landscape / aspect)));
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const entrance = sinceStart < opening.walk
      ? { pose: 'stand', to: doorway, facing: 270, lid: 0 }
      : { pose: sinceStart < opening.lid + .7 ? 'reach' : 'type', to: desk, facing: 180, lid: sinceStart < opening.lid ? 0 : 1 };
    const lying = act(opens ? entrance : resting ? step : nearer === flat ? scene.key : nearer, dt, settle);

    const screen = nearer === flat ? scene.screen : nearer.screen;
    if (screen !== shownScreen) {
      room.display.material.map = screens[screen];
      room.display.material.needsUpdate = true;
      shownScreen = screen;
    }
    if (screen === 'chat' && Math.abs(now - chatDrawnAt) > .08) {
      screens.drawChat(now);
      chatDrawnAt = now;
    }
    if (screen === 'work') screens.drawWork(now);
    if (screen === 'search') screens.drawSearch(state.keys ? ramp(state.to > state.from ? state.travelled : 1 - state.travelled, .18, .5) : 1);
    room.update({
      light,
      hour,
      standing: ramp(actor.pose.hips, .5, .85),
      asleep: lying > .9 ? 1 : 0,
      lidOpen: actor.lidOpen,
      screenColor: screenLights[screen].color,
      screenPower: screenLights[screen].power(light.lamp),
    });

    const inGraph = nearer.world === 'graph';
    const crossing = state.cut || from.world !== to.world;
    veil.style.opacity = crossing && !resting ? clamp01(1.7 - Math.abs(t - .5) * 3.4) : 0;
    let trace = 0;
    if (inGraph) {
      if (resting) inside.wanted = scene.graph(phase);
      else if (scenes[state.from].world !== 'graph') inside.wanted = { trace: 0, away: 0, flag: 0, fixed: 0 };
      const wanted = inside.wanted;
      trace = wanted.trace;
      inside.away += (wanted.away - inside.away) * (settle ? 1 : 1 - Math.exp(-dt * 3.5));
      graph.update({ trace, away: inside.away, flag: wanted.flag, fixed: wanted.fixed, time: now, aspect });
      renderer.render(graph.scene, graph.camera);
    } else {
      renderer.render(room.scene, camera);
      if (state.index === 0 && sinceStart < opening.ink[1]) {
        blueprint ??= createBlueprint(room.scene, [developer.root, room.lid, room.chair]);
        blueprint.update(camera, {
          drawn: smooth(ramp(sinceStart, ...opening.drawn)),
          ink: 1 - ramp(sinceStart, ...opening.ink),
          covered: 1 - smooth(ramp(sinceStart, ...opening.surfaces)),
        });
        renderer.autoClear = false;
        renderer.clearDepth();
        renderer.render(blueprint.scene, camera);
        renderer.autoClear = true;
      } else if (blueprint) {
        blueprint.dispose();
        blueprint = null;
      }
    }
    stage.classList.toggle('inside', inGraph);

    const captioned = resting ? state.index : travelled < .5 ? state.from : state.to;
    const captionOpacity = resting ? 1 : travelled < .5 ? 1 - ramp(travelled, .02, .25) : ramp(travelled, .75, .98);
    if (captioned !== shownItem) {
      for (const open of stage.querySelectorAll('.spot[open]')) open.open = false;
      tickButtons.forEach((button, index) => button.toggleAttribute('aria-current', index === captioned));
      shownItem = captioned;
    }
    items.forEach((item, index) => {
      const opacity = index === captioned ? captionOpacity : 0;
      item.style.opacity = opacity;
      item.style.pointerEvents = opacity > .9 && resting ? 'auto' : 'none';
      if (!opacity) return;
      const live = resting && index === state.index;
      item.classList.toggle('paneled', live && step.panel);
      const lights = item.querySelectorAll('.flow > li');
      item.classList.toggle('settled', live && lights.length > 0 && step.lit >= lights.length);
      for (const bubble of item.querySelectorAll('.says')) {
        bubble.classList.toggle('on', live && looping && step.says.includes(bubble.dataset.say));
        if (bubble.dataset.from === 'mac') placeAbove(bubble, anchors.mac, camera, 0, 0);
        else placeAbove(bubble, developer.headWorldPosition(), camera, .42, 1);
      }
      const flagged = inside.wanted.flag > .5;
      const nodeShown = { symptom: !flagged, cause: trace > .97 && !flagged, missed: flagged };
      for (const chip of item.querySelectorAll('.chip')) {
        const node = chip.dataset.node;
        placeAbove(chip, graph[`${node}World`], graph.camera, node === 'missed' ? -.85 : .35);
        chip.style.opacity = live && nodeShown[node] && (!step.panel || 'keep' in chip.dataset) ? 1 : 0;
      }
      lights.forEach((light, order) => light.classList.toggle('on', live && order < step.lit));
      for (const spot of item.querySelectorAll('.spot')) {
        const at = spot.dataset.at;
        if (at in nodeShown) placeOn(spot, graph[`${at}World`], graph.camera);
        else if (at === 'developer') placeOn(spot, developer.headWorldPosition(), camera);
        else if (anchors[at]) placeOn(spot, anchors[at], camera);
        spot.classList.toggle('ready', live && looping && (!(at in nodeShown) || (nodeShown[at] && !step.panel)));
      }
    });
    for (const { bubble, scene: owner } of travelLines) {
      bubble.classList.toggle('on', !resting && !state.cut && owner === Math.max(state.from, state.to) && nearer.says.includes(bubble.dataset.say));
      if (bubble.dataset.from === 'mac') placeAbove(bubble, anchors.mac, camera, 0, 0);
      else placeAbove(bubble, developer.headWorldPosition(), camera, .42, 1);
    }

    const reading = resting ? readMeter(scene, cycles, phase, step) : (() => {
      const arriving = readMeter(scenes[state.to], 0, 0, scenes[state.to].loop.steps[0]);
      const leaving = state.left;
      if (leaving && arriving && !leaving.run && !arriving.run) {
        return { round: Math.round(mix(leaving.round, arriving.round, travelled)), tokens: mix(leaving.tokens, arriving.tokens, travelled), status: leaving.status };
      }
      return travelled < .5 ? leaving : arriving;
    })();
    if (resting) state.reading = reading;
    const meterText = reading ? [reading.run ? `tmb, round ${reading.run} of 2` : `Round ${reading.round}`, tokenText(reading.tokens), reading.status].join('|') : '';
    if (meterText !== shownMeter) {
      shownMeter = meterText;
      meter.classList.toggle('shown', Boolean(reading));
      if (reading) {
        const [round, tokens, status] = meterText.split('|');
        meter.children[0].textContent = round;
        meter.children[1].textContent = tokens;
        meter.children[2].textContent = status;
        meter.classList.toggle('good', Boolean(reading.run) && reading.status !== 'Review failed');
        meter.classList.toggle('out', reading.status === 'Out of tokens');
      }
    }

    const text = clockText(hour);
    if (text !== shownClock) clock.textContent = shownClock = text;
    hint.style.opacity = looping && state.index < scenes.length - 1 && sinceArrival > 1.5 ? .85 : 0;
  }

  function go(target, instant = false) {
    if (target < 0 || target >= scenes.length || target === state.index && !state.keys) return;
    if (state.keys && !instant) {
      state.rate = fastForward;
      return;
    }
    const here = scenes[state.index];
    const there = scenes[target];
    const leaving = state.step ?? here.loop.steps[0];
    const hereNow = { ...here.key, position: rig.position.clone(), quaternion: rig.quaternion.clone(), fov: rig.fov, pose: leaving.pose, to: leaving.to, facing: leaving.facing, lid: leaving.lid };
    state.left = state.reading ?? null;
    state.from = state.index;
    state.to = target;
    state.travelled = 0;
    state.rate = 1;
    state.cut = Math.abs(target - state.index) > 1;
    if (instant) {
      state.index = target;
      state.keys = null;
      state.arrivedAt = now;
      settleNext = true;
    } else if (state.cut) {
      state.keys = [hereNow, there.key];
      state.duration = 1.1;
    } else if (target > state.index) {
      state.keys = [hereNow, ...there.stops, there.key];
      state.duration = there.travel;
    } else {
      state.keys = [hereNow, ...here.stops.toReversed(), there.key];
      state.duration = Math.min(here.travel, 2.4);
    }
  }

  function resize() {
    size.width = stage.clientWidth;
    size.height = stage.clientHeight;
    renderer.setSize(size.width, size.height, false);
  }

  let frameRequest = 0;
  let onScreen = true;
  let settleNext = false;
  let last = performance.now();
  function loop(stamp) {
    frameRequest = requestAnimationFrame(loop);
    const dt = Math.min(.1, (stamp - last) / 1000);
    last = stamp;
    if (document.hidden || !onScreen || fixed) return;
    now += dt;
    if (state.keys) {
      state.travelled += dt * state.rate / state.duration;
      if (state.travelled >= 1) {
        const back = state.to < state.from && scenes[state.to].loop.once;
        state.index = state.to;
        state.keys = null;
        state.cut = false;
        state.arrivedAt = back ? now - scenes[state.to].loop.length : now;
        settleNext = back;
      }
    }
    draw(dt, { settle: settleNext });
    settleNext = false;
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (fixed) draw(0, { settle: true });
  });
  const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; });
  resizeObserver.observe(stage);
  visibility.observe(stage);
  resize();

  // The page on the Mac's screen is the opening frame of this very scene.
  fixed = true;
  draw(0, { settle: true });
  screens.drawSite(canvas);
  fixed = false;
  Object.assign(actor, { x: doorway[0], z: doorway[1], facing: 270, lidOpen: 0 });
  blendPoses(poses.stand, poses.stand, 0, actor.pose);

  // One gesture is one step: a trackpad swipe keeps sending wheel events while it coasts, so a step waits for a pause.
  const gesture = { lastAt: -1e9, spent: false, sum: 0, touchY: null };
  const atTop = () => scrollY <= 0;
  const leavesStory = down => !state.keys && (down ? state.index === scenes.length - 1 : state.index === 0);
  const stepBy = direction => go(state.keys ? state.to : state.index + direction);

  addEventListener('wheel', event => {
    const fresh = event.timeStamp - gesture.lastAt > 160;
    gesture.lastAt = event.timeStamp;
    if (fresh) {
      gesture.spent = false;
      gesture.sum = 0;
    }
    const down = event.deltaY > 0;
    if (fixed || event.ctrlKey || !atTop() || leavesStory(down)) {
      gesture.spent = true;
      return;
    }
    event.preventDefault();
    gesture.sum += Math.abs(event.deltaY);
    if (gesture.spent || gesture.sum < 24) return;
    gesture.spent = true;
    stepBy(down ? 1 : -1);
  }, { passive: false, signal });

  addEventListener('touchstart', event => {
    gesture.touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
    gesture.spent = false;
  }, { passive: true, signal });
  addEventListener('touchmove', event => {
    if (gesture.touchY === null || fixed) return;
    const moved = gesture.touchY - event.touches[0].clientY;
    if (!atTop() || leavesStory(moved > 0)) return;
    if (event.cancelable) event.preventDefault();
    if (gesture.spent || Math.abs(moved) < 44) return;
    gesture.spent = true;
    stepBy(moved > 0 ? 1 : -1);
  }, { passive: false, signal });

  addEventListener('keydown', event => {
    const direction = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[event.key];
    const typing = event.target.closest(event.key === ' ' ? 'a, button, summary, input, textarea, select' : 'input, textarea, select');
    if (!direction || typing || fixed || !atTop() || leavesStory(direction > 0)) return;
    event.preventDefault();
    stepBy(direction);
  }, { signal });

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX / innerWidth * 2 - 1;
    pointer.y = event.clientY / innerHeight * 2 - 1;
  }, { passive: true, signal });
  frameRequest = requestAnimationFrame(loop);

  return {
    go,
    get index() { return state.keys ? state.to : state.index; },
    // Holds one frame still, for the committed pictures: a scene and a moment of its loop.
    seek(index, phase = 0) {
      fixed = true;
      now = 1000 + phase;
      Object.assign(state, { index, keys: null, cut: false, arrivedAt: 1000 });
      draw(0, { settle: true });
    },
    stop() {
      cancelAnimationFrame(frameRequest);
      listeners.abort();
      resizeObserver.disconnect();
      visibility.disconnect();
      blueprint?.dispose();
      renderer.dispose();
      ticks.remove();
      for (const { bubble, home, before } of travelLines) home.insertBefore(bubble, before);
      asides.remove();
      stage.classList.remove('inside');
      for (const item of items) {
        item.removeAttribute('style');
        item.classList.remove('paneled', 'settled');
      }
      for (const element of stage.querySelectorAll('.says, .chip, .spot')) element.removeAttribute('style');
    },
  };
}
