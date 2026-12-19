import { THREE, rad, mix, seededRandom, glowing } from './kit.js';

// The story's light, keyed by the hour counted from Monday 00:00. Angles are degrees: azimuth is measured
// from straight out of the window, positive to the right; elevation is above the horizon.
const hours = [
  { h: 9, sun: [38, 40], moon: [-10, -30], light: '#fff3e0', power: 4.4, zenith: '#3f82d6', horizon: '#bcd9f2', glowColor: '#fff2d0', glow: .5, air: '#dfeaf5', floor: '#b9a58d', fill: .62, stars: 0, city: 0, lamp: 0 },
  { h: 12.5, sun: [5, 64], moon: [-10, -30], light: '#fffaf0', power: 4.6, zenith: '#2f78d4', horizon: '#b5d6f4', glowColor: '#fff2d0', glow: .5, air: '#e4edf6', floor: '#bfae97', fill: .68, stars: 0, city: 0, lamp: 0 },
  { h: 16, sun: [-22, 30], moon: [-10, -30], light: '#ffe6bd', power: 4.4, zenith: '#3a78c8', horizon: '#d3d9e2', glowColor: '#ffe1b0', glow: .7, air: '#e0dfe0', floor: '#b39c84', fill: .6, stars: 0, city: 0, lamp: 0 },
  { h: 18.3, sun: [-23, 9], moon: [-8, -20], light: '#ffad58', power: 3.6, zenith: '#3c5f9e', horizon: '#f6b676', glowColor: '#ff9d4a', glow: 1.3, air: '#c9a98f', floor: '#7a5a48', fill: .56, stars: 0, city: .1, lamp: 0 },
  { h: 19.1, sun: [-23.5, 1.2], moon: [-8, -10], light: '#ff7a3a', power: 2.4, zenith: '#2b3f78', horizon: '#f08a4e', glowColor: '#ff6a30', glow: 1.6, air: '#8c6f7c', floor: '#4f3c3c', fill: .46, stars: .05, city: .35, lamp: .3 },
  { h: 19.7, sun: [-24, -5], moon: [-8, -2], light: '#ff7a3a', power: 0, zenith: '#1b2752', horizon: '#a8566a', glowColor: '#ff6a30', glow: .6, air: '#4a4d73', floor: '#26243a', fill: .3, stars: .3, city: .7, lamp: .8 },
  { h: 20.2, sun: [-24, -12], moon: [-8, 3], moonlit: true, light: '#a9bfff', power: 0, zenith: '#0e1738', horizon: '#3d3358', glowColor: '#ff6a30', glow: .1, air: '#333d66', floor: '#1b1b2b', fill: .28, stars: .7, city: 1, lamp: 1 },
  { h: 22.5, sun: [-24, -40], moon: [-15, 8], moonlit: true, light: '#a9bfff', power: .6, zenith: '#070c1f', horizon: '#16213f', glowColor: '#000000', glow: 0, air: '#2a3558', floor: '#15151f', fill: .27, stars: 1, city: 1, lamp: 1 },
  { h: 27, sun: [17, -40], moon: [-25, 9.5], moonlit: true, light: '#a9bfff', power: .55, zenith: '#04081a', horizon: '#0e1630', glowColor: '#000000', glow: 0, air: '#232c4c', floor: '#111119', fill: .22, stars: 1, city: .55, lamp: 1 },
  { h: 29.3, sun: [17, -8], moon: [-31, 2], moonlit: true, light: '#a9bfff', power: .1, zenith: '#0d1533', horizon: '#3a3a66', glowColor: '#ff7a4a', glow: .2, air: '#3a3f66', floor: '#1a1a28', fill: .26, stars: .5, city: .3, lamp: 1 },
  { h: 29.9, sun: [16.5, -2.5], moon: [-33, -3], light: '#ff9a58', power: 0, zenith: '#243a6e', horizon: '#e58a6a', glowColor: '#ff7a4a', glow: 1.1, air: '#6a6688', floor: '#3a3340', fill: .34, stars: .1, city: .1, lamp: .6 },
  { h: 30.5, sun: [16, 2.2], moon: [-33, -10], light: '#ff9a58', power: 2.8, zenith: '#4a78c0', horizon: '#ffc38a', glowColor: '#ffb060', glow: 1.9, air: '#d8b9a8', floor: '#8a6a58', fill: .55, stars: 0, city: 0, lamp: 0 },
  { h: 31.3, sun: [13, 8], moon: [-33, -20], light: '#ffc98a', power: 3.8, zenith: '#5a94dc', horizon: '#ffe0b4', glowColor: '#ffc070', glow: 1.7, air: '#ead2bd', floor: '#a88a72', fill: .75, stars: 0, city: 0, lamp: 0 },
  { h: 33.2, sun: [34, 24], moon: [-33, -30], light: '#fff0dc', power: 4.6, zenith: '#3f82d6', horizon: '#bcd9f2', glowColor: '#fff2d0', glow: .5, air: '#dfeaf5', floor: '#b9a58d', fill: .66, stars: 0, city: 0, lamp: 0 },
];

const colourFields = ['light', 'zenith', 'horizon', 'glowColor', 'air', 'floor'];
const numberFields = ['power', 'glow', 'fill', 'stars', 'city', 'lamp'];
for (const hour of hours) for (const field of colourFields) hour[field] = new THREE.Color(hour[field]);

export const firstHour = hours[0].h;
export const lastHour = hours.at(-1).h;

function direction([azimuth, elevation], target) {
  const a = rad(azimuth);
  const e = rad(elevation);
  return target.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}

const light = Object.fromEntries(colourFields.map(field => [field, new THREE.Color()]));
Object.assign(light, { sunDirection: new THREE.Vector3(), moonDirection: new THREE.Vector3(), from: new THREE.Vector3() });

export function lightAt(hour) {
  const found = hours.findIndex(key => key.h >= hour);
  const next = Math.max(1, found === -1 ? hours.length - 1 : found);
  const a = hours[next - 1];
  const b = hours[next];
  const t = Math.min(1, Math.max(0, (hour - a.h) / (b.h - a.h)));
  for (const field of colourFields) light[field].lerpColors(a[field], b[field], t);
  for (const field of numberFields) light[field] = mix(a[field], b[field], t);
  direction([mix(a.sun[0], b.sun[0], t), mix(a.sun[1], b.sun[1], t)], light.sunDirection);
  direction([mix(a.moon[0], b.moon[0], t), mix(a.moon[1], b.moon[1], t)], light.moonDirection);
  const moonlit = a.power > 0 ? Boolean(a.moonlit) : Boolean(b.moonlit);
  light.from.copy(moonlit ? light.moonDirection : light.sunDirection);
  light.night = light.stars;
  return light;
}

const skyVertex = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const skyFragment = `
uniform vec3 zenith, horizon, ground, glowColor, sunDirection, moonDirection;
uniform float glow, night;
varying vec3 vDirection;
void main() {
  vec3 d = normalize(vDirection);
  vec3 colour = mix(horizon, zenith, pow(max(d.y, 0.), .5));
  float sun = max(dot(d, sunDirection), 0.);
  colour += glowColor * glow * (pow(sun, 6.) * .3 + pow(sun, 40.) * .5 + pow(sun, 400.) * .8);
  colour = mix(colour, vec3(1., .96, .86) + glowColor * .4, smoothstep(.99905, .99935, sun));
  float moon = max(dot(d, moonDirection), 0.);
  colour += vec3(.55, .66, 1.) * night * (pow(moon, 300.) * .35 + pow(moon, 3000.) * .5);
  colour = mix(colour, vec3(.96, .97, 1.), smoothstep(.99945, .99962, moon) * night);
  colour = mix(colour, ground, smoothstep(0., -.03, d.y));
  gl_FragColor = vec4(colour, 1.);
  #include <colorspace_fragment>
}`;

export function createSky() {
  const group = new THREE.Group();
  const random = seededRandom(7);
  const uniforms = {
    zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, ground: { value: new THREE.Color() },
    glowColor: { value: new THREE.Color() }, sunDirection: { value: new THREE.Vector3() }, moonDirection: { value: new THREE.Vector3() },
    glow: { value: 0 }, night: { value: 0 },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(500, 48, 32),
    new THREE.ShaderMaterial({ uniforms, vertexShader: skyVertex, fragmentShader: skyFragment, side: THREE.BackSide, depthWrite: false, toneMapped: false }),
  );
  group.add(dome);

  const starPositions = [];
  for (let index = 0; index < 700; index++) {
    const azimuth = random() * Math.PI * 2;
    const height = random() * .9 + .02;
    const flat = Math.sqrt(1 - height * height);
    starPositions.push(Math.cos(azimuth) * flat * 480, height * 480, Math.sin(azimuth) * flat * 480);
  }
  const starGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: '#dfe8ff', size: 1.7, sizeAttenuation: false, transparent: true, depthWrite: false, toneMapped: false }));
  group.add(stars);

  const near = glowing('#000000');
  const far = glowing('#000000');
  const windowPositions = [];
  for (let index = 0; index < 90; index++) {
    const isFar = index % 2 === 0;
    const width = 5 + random() * 9;
    const top = (isFar ? -3 : -7) + random() * random() * (isFar ? 15 : 11);
    const x = -150 + random() * 300;
    const z = isFar ? -150 - random() * 60 : -70 - random() * 40;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(width, 60, width), isFar ? far : near);
    tower.position.set(x, top - 30, z);
    group.add(tower);
    const lit = Math.floor(random() * 9);
    for (let pane = 0; pane < lit; pane++) {
      windowPositions.push(x + (random() - .5) * width * .8, top - .6 - random() * 9, z + width / 2 + .2);
    }
  }
  const cityGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(windowPositions, 3));
  const cityLights = new THREE.Points(cityGeometry, new THREE.PointsMaterial({ color: '#ffd08a', size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false, toneMapped: false }));
  group.add(cityLights);

  const dusk = new THREE.Color('#1c2238');
  const haze = new THREE.Color();

  function update(light) {
    uniforms.zenith.value.copy(light.zenith);
    uniforms.horizon.value.copy(light.horizon);
    uniforms.glowColor.value.copy(light.glowColor);
    uniforms.sunDirection.value.copy(light.sunDirection);
    uniforms.moonDirection.value.copy(light.moonDirection);
    uniforms.glow.value = light.glow;
    uniforms.night.value = light.night;
    haze.copy(light.horizon).lerp(dusk, .55 + light.night * .3);
    uniforms.ground.value.copy(haze).multiplyScalar(.7);
    far.color.copy(light.horizon).lerp(haze, .55);
    near.color.copy(haze).multiplyScalar(.62);
    stars.material.opacity = light.stars;
    stars.visible = light.stars > .01;
    cityLights.material.opacity = light.city;
    cityLights.visible = light.city > .01;
  }

  return { group, update };
}
