import { THREE, rad, mix, matte, glowing, part, ball, capsule, slab } from './kit.js';

// Joint angles in degrees. arm: [shoulder x, shoulder y, shoulder z, elbow]; leg: [hip x, hip z, knee].
// Negative x lifts a limb forward. The left arm and leg are the ones on the figure's +x side.
export const poses = {
  type: { hips: .5, spine: [9, 0, 0], head: [6, 0, 0], armL: [-44, 0, 5, -60], armR: [-44, 0, -5, -60], legL: [-90, 4, 94], legR: [-90, -4, 94], eyes: 1, mouth: .25, brow: 0, typing: 1 },
  back: { hips: .5, spine: [-14, 0, 0], head: [-16, 0, 0], armL: [-166, 0, 26, -142], armR: [-166, 0, -26, -142], legL: [-78, 8, 62], legR: [-82, -8, 70], eyes: .8, mouth: .5, brow: .4 },
  stand: { hips: .85, spine: [3, 0, 0], head: [5, 0, 0], armL: [4, 0, 7, -10], armR: [4, 0, -7, -10], legL: [0, 2, 0], legR: [0, -2, 0], eyes: .9, mouth: .3, brow: -.2 },
  ruffle: { hips: .85, spine: [12, 0, 0], head: [24, 0, 0], armL: [-146, 0, 30, -132], armR: [-146, 0, -30, -132], legL: [0, 4, 0], legR: [0, -4, 0], eyes: .25, mouth: .6, brow: -.7, ruffling: 1, mess: 1 },
  rage: { hips: .85, spine: [-9, 0, 0], head: [-20, 0, 0], armL: [-118, 0, 52, -72], armR: [-118, 0, -52, -72], legL: [0, 9, 0], legR: [0, -9, 0], eyes: 1.1, mouth: 1.3, brow: -1, shaking: 1, mess: 1 },
  slump: { hips: .5, spine: [60, 0, 0], head: [22, 38, 0], armL: [-112, 0, 30, -58], armR: [-112, 0, -30, -58], legL: [-88, 6, 78], legR: [-88, -6, 78], eyes: .06, mouth: .3, brow: 0, mess: 1 },
  look: { hips: .5, spine: [5, 0, 0], head: [-2, 0, 0], armL: [-34, 0, 8, -66], armR: [-34, 0, -8, -66], legL: [-90, 4, 94], legR: [-90, -4, 94], eyes: .75, mouth: .3, brow: 0, mess: 1 },
  shock: { hips: .5, spine: [-8, 0, 0], head: [-5, 0, 0], armL: [-62, 0, 34, -122], armR: [-62, 0, -34, -122], legL: [-86, 6, 80], legR: [-86, -6, 80], eyes: 1.6, mouth: 1.5, brow: 1, mess: 1 },
  reach: { hips: .5, spine: [20, 0, 0], head: [-4, 0, 0], armL: [-34, 0, 8, -66], armR: [-78, 0, -4, -10], legL: [-90, 4, 94], legR: [-90, -4, 94], eyes: .9, mouth: .3, brow: 0 },
  rub: { hips: .5, spine: [4, 0, 0], head: [12, 0, 0], armL: [-108, 0, 30, -148], armR: [-108, 0, -30, -148], legL: [-88, 6, 80], legR: [-88, -6, 80], eyes: .05, mouth: .3, brow: .3, mess: 1, rubbing: 1 },
  smile: { hips: .5, spine: [-4, 0, 0], head: [-6, 0, 0], armL: [-30, 0, 8, -60], armR: [-30, 0, -8, -60], legL: [-88, 6, 84], legR: [-88, -6, 84], eyes: .7, mouth: .3, brow: .6, mess: 1, smile: 1 },
  sleep: { hips: .85, spine: [0, 0, 0], head: [-6, 26, 0], armL: [0, 0, 8, -10], armR: [0, 0, -8, -10], legL: [0, 2, 0], legR: [0, -2, 0], eyes: .05, mouth: .2, brow: .2, mess: .6, lying: 1, smile: 1 },
};

const fields = Object.keys({ ...poses.type, ruffling: 0, shaking: 0, mess: 0, lying: 0, rubbing: 0, smile: 0 });

export function blendPoses(from, to, t, target = {}) {
  for (const field of fields) {
    const a = from[field] ?? 0;
    const b = to[field] ?? 0;
    target[field] = Array.isArray(a) ? a.map((value, index) => mix(value, b[index], t)) : mix(a, b, t);
  }
  return target;
}

function limb(parent, at, material, upper, lower, end) {
  const joint = new THREE.Group();
  joint.position.set(...at);
  joint.rotation.order = 'YXZ';
  joint.add(part(capsule(upper.radius, upper.length), material, [0, -(upper.length / 2 + upper.radius * .6), 0]));
  const hinge = new THREE.Group();
  hinge.position.y = -(upper.length + upper.radius * 1.3);
  hinge.add(part(capsule(lower.radius, lower.length), material, [0, -(lower.length / 2 + lower.radius * .6), 0]));
  end.position.y = -(lower.length + lower.radius * 1.4);
  hinge.add(end);
  joint.add(hinge);
  parent.add(joint);
  return { joint, hinge };
}

export function createDeveloper() {
  const skin = matte('#e3b796', { roughness: .65 });
  const hoodie = matte('#d2a33a', { roughness: .95 });
  const trousers = matte('#2f3a4d', { roughness: .95 });
  const hairColor = matte('#4a3327', { roughness: .85 });
  const ink = matte('#1c1512', { roughness: .4 });

  const root = new THREE.Group();
  root.rotation.order = 'YXZ';
  const hips = new THREE.Group();
  root.add(hips);
  const pelvis = part(capsule(.12, .11), trousers);
  pelvis.rotation.z = Math.PI / 2;
  hips.add(pelvis);

  const spine = new THREE.Group();
  spine.position.y = .03;
  hips.add(spine);
  const torso = part(capsule(.158, .25), hoodie, [0, .27, 0]);
  torso.scale.z = .82;
  const hood = part(ball(.11), hoodie, [0, .49, -.085]);
  hood.scale.set(1.25, .7, .8);
  spine.add(torso, hood);

  const neck = new THREE.Group();
  neck.position.y = .52;
  spine.add(neck);
  neck.add(part(capsule(.045, .05), skin, [0, .01, 0]));
  const skull = part(ball(.13, 28), skin, [0, .15, 0]);
  skull.scale.set(.94, 1, .97);
  neck.add(skull);
  const cap = part(new THREE.SphereGeometry(.138, 28, 16, 0, Math.PI * 2, 0, Math.PI * .5), hairColor, [0, .157, -.008]);
  cap.rotation.x = -.42;
  neck.add(cap);
  const tufts = [[-.06, .27, .055], [.0, .285, .07], [.065, .27, .05], [-.03, .29, 0], [.04, .29, -.01], [-.09, .25, -.01], [.095, .25, -.02]].map(([x, y, z], index) => {
    const tuft = part(ball(.045, 12), hairColor, [x, y, z]);
    tuft.userData = { home: new THREE.Vector3(x, y, z), lean: (index % 2 ? 1 : -1) * (.6 + index * .1) };
    neck.add(tuft);
    return tuft;
  });
  for (const side of [-1, 1]) neck.add(part(ball(.026, 10), skin, [side * .124, .145, -.005]));
  neck.add(part(ball(.017, 10), skin, [0, .132, .125]));

  const eyes = [-1, 1].map(side => {
    const eye = new THREE.Group();
    eye.position.set(side * .047, .168, .107);
    const white = new THREE.Mesh(ball(.025, 16), matte('#fbfaf7', { roughness: .3 }));
    white.scale.z = .55;
    const pupil = new THREE.Mesh(ball(.0125, 12), ink);
    pupil.position.z = .0105;
    pupil.scale.z = .5;
    eye.add(white, pupil);
    neck.add(eye);
    return eye;
  });
  const brows = [-1, 1].map(side => {
    const brow = part(slab(.05, .011, .012, .004), hairColor, [side * .048, .207, .116], { cast: false });
    brow.userData.side = side;
    neck.add(brow);
    return brow;
  });
  const mouth = part(ball(.016, 12), matte('#5b2f2a', { roughness: .5 }), [0, .092, .117], { cast: false });
  neck.add(mouth);
  const grin = part(new THREE.TorusGeometry(.026, .0055, 8, 18, Math.PI), matte('#5b2f2a', { roughness: .5 }), [0, .107, .116], { cast: false });
  grin.rotation.z = Math.PI;
  neck.add(grin);

  const hand = () => part(ball(.05, 14), skin);
  const shoe = () => {
    const foot = new THREE.Group();
    foot.add(part(slab(.095, .07, .22, .03), matte('#f0eee8'), [0, 0, .05]));
    return foot;
  };
  const arm = side => limb(spine, [side * .205, .46, 0], hoodie, { radius: .054, length: .2 }, { radius: .047, length: .18 }, hand());
  const leg = side => limb(hips, [side * .085, -.02, 0], trousers, { radius: .07, length: .27 }, { radius: .058, length: .27 }, shoe());
  const armL = arm(1);
  const armR = arm(-1);
  const legL = leg(1);
  const legR = leg(-1);

  const headPosition = new THREE.Vector3();

  function setLimb(limb, [x, y, z, bend]) {
    limb.joint.rotation.set(rad(x), rad(y), rad(z));
    limb.hinge.rotation.x = rad(bend);
  }

  // `stride` is the phase of a walk cycle and `walking` how much of it shows.
  function apply(pose, { time = 0, stride = 0, walking = 0 } = {}) {
    const swing = Math.sin(stride) * 30 * walking;
    const breath = Math.sin(time * 1.6);
    const keys = pose.typing * Math.sin(time * 17);
    const tremble = (pose.shaking ?? 0) * Math.sin(time * 31) * 4;
    const scrub = (pose.ruffling ?? 0) * Math.sin(time * 13) + (pose.rubbing ?? 0) * Math.sin(time * 9) * .45;

    hips.position.y = pose.hips - Math.abs(Math.sin(stride)) * .025 * walking;
    spine.rotation.set(rad(pose.spine[0] + breath * .7), rad(pose.spine[1]), rad(pose.spine[2] + tremble * .3));
    neck.rotation.set(rad(pose.head[0] + scrub * 2), rad(pose.head[1] + scrub * 5 + tremble), rad(pose.head[2]));
    setLimb(armL, [pose.armL[0] - swing + tremble, pose.armL[1], pose.armL[2] + scrub * 5, pose.armL[3] + keys * 3 + scrub * 9 - Math.abs(swing) * .4]);
    setLimb(armR, [pose.armR[0] + swing - tremble, pose.armR[1], pose.armR[2] - scrub * 5, pose.armR[3] - keys * 3 - scrub * 9 - Math.abs(swing) * .4]);
    const lift = phase => Math.max(0, Math.sin(phase)) * 46 * walking;
    setLimb(legL, [pose.legL[0] + swing, 0, pose.legL[1], pose.legL[2] + lift(stride + Math.PI * .5)]);
    setLimb(legR, [pose.legR[0] - swing, 0, pose.legR[1], pose.legR[2] + lift(stride - Math.PI * .5)]);

    const blink = (time % 4.2) < .12 ? .1 : 1;
    for (const eye of eyes) eye.scale.set(mix(1, 1.12, pose.eyes - 1), Math.max(.05, pose.eyes * blink), 1);
    for (const brow of brows) {
      brow.position.y = .205 + pose.brow * .01 + (pose.eyes - 1) * .006;
      brow.rotation.z = brow.userData.side * pose.brow * -.32 * (pose.brow < 0 ? 1 : .35);
    }
    grin.visible = (pose.smile ?? 0) > .5;
    mouth.visible = !grin.visible;
    mouth.scale.set(mix(1.5, .95, Math.min(1, pose.mouth)), .28 + pose.mouth * .62, .3);
    for (const tuft of tufts) {
      const { home, lean } = tuft.userData;
      const mess = pose.mess ?? 0;
      tuft.position.set(home.x + lean * .022 * mess + scrub * .006, home.y + .012 * mess, home.z);
      tuft.scale.setScalar(1 + mess * .22);
    }
  }

  function headWorldPosition(target = headPosition) {
    return skull.getWorldPosition(target);
  }

  return { root, apply, headWorldPosition };
}
