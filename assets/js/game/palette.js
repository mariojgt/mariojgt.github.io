// @ts-check
/**
 * One palette per stretch of the path. The day runs with the career: it starts
 * at sunrise, and the last stop is first light again.
 *
 * sky runs from the outside of the sun's rings to the inside.
 */
export const PALETTES = {
  brazil: {
    sky: ['#2fa7a6', '#57bda9', '#8fd3a9', '#cbe6a6', '#f7ecab'],
    sun: '#ffcf3f', sunR: 25, sunX: 0.74, sunY: 54, stars: 0, rain: 0, cloud: '#f9f3cf',
    far: '#5db394', mid: '#2f8d76', near: '#1e6f60',
    surf: '#86b83d', surf2: '#a8d04f', soil: '#b8432c', soil2: '#9a3325', deep: '#47141c', accent: '#ffcf3f',
    shape: 'hills', prop: 'araucaria',
  },
  ocean: {
    sky: ['#3a9bdc', '#5cb1e6', '#86c8ec', '#b3def0', '#dcf1ef'],
    sun: '#fff0b0', sunR: 18, sunX: 0.66, sunY: 92, stars: 0, rain: 0, cloud: '#ffffff',
    far: '#4b9fd0', mid: '#2f86c0', near: '#2277b3',
    surf: '#2a7fba', surf2: '#8fd0ec', soil: '#1c5f97', soil2: '#174f82', deep: '#0f2c50', accent: '#8fe0ff',
    shape: 'sea', prop: null,
  },
  rain: {
    sky: ['#71899a', '#8299a8', '#96abb7', '#aebfc7', '#c8d4d7'],
    sun: '#dbe3e2', sunR: 14, sunX: 0.6, sunY: 88, stars: 0, rain: 1, cloud: '#b9c7cd',
    far: '#7f95a2', mid: '#647c8b', near: '#4e6675',
    surf: '#59636d', surf2: '#727d86', soil: '#6f4a3b', soil2: '#5c3c31', deep: '#2a1f26', accent: '#ff8a5c',
    shape: 'roofs', prop: null,
  },
  day: {
    sky: ['#4bb0ee', '#70c3f2', '#9ad6f5', '#c4e8f4', '#e9f6ec'],
    sun: '#fff3b8', sunR: 20, sunX: 0.8, sunY: 96, stars: 0, rain: 0, cloud: '#ffffff',
    far: '#93d3ac', mid: '#5fb987', near: '#3d9a6c',
    surf: '#5fb654', surf2: '#8bd36a', soil: '#8d5b39', soil2: '#774a2f', deep: '#2f1f1e', accent: '#ffd257',
    shape: 'hills', prop: 'tree',
  },
  after: {
    sky: ['#55a9d6', '#80c2d9', '#b0d9d3', '#dbe6bf', '#fbeba6'],
    sun: '#ffdf6e', sunR: 22, sunX: 0.3, sunY: 78, stars: 0, rain: 0, cloud: '#fff8df',
    far: '#9cc79d', mid: '#79a98a', near: '#588a74',
    surf: '#76b150', surf2: '#a3ce62', soil: '#95603c', soil2: '#7d4e32', deep: '#33201f', accent: '#ffd257',
    shape: 'roofs', prop: null,
  },
  savanna: {
    sky: ['#4f9eae', '#8db9a2', '#cfc889', '#f3c464', '#f9a64b'],
    sun: '#fff0a6', sunR: 27, sunX: 0.62, sunY: 50, stars: 0, rain: 0, cloud: '#fbe2a8',
    far: '#c78f55', mid: '#a06a45', near: '#7c4f3d',
    surf: '#d19a3c', surf2: '#ecbe5a', soil: '#9d522d', soil2: '#844226', deep: '#3a1a1a', accent: '#ffc95c',
    shape: 'plains', prop: 'acacia',
  },
  sunset: {
    sky: ['#54448a', '#93508f', '#d2607f', '#f2845f', '#fbb45a'],
    sun: '#ffe27a', sunR: 30, sunX: 0.56, sunY: 30, stars: 0.15, rain: 0, cloud: '#f7a37d',
    far: '#8a4a82', mid: '#6b3d78', near: '#4f3169',
    surf: '#b57b58', surf2: '#d99c69', soil: '#7d4250', soil2: '#683546', deep: '#2c1833', accent: '#ffb85c',
    shape: 'sea', prop: null,
  },
  dusk: {
    sky: ['#1b2050', '#2a2f6d', '#454189', '#6c559c', '#9b6ba4'],
    sun: '#c98bb0', sunR: 24, sunX: 0.7, sunY: 18, stars: 0.6, rain: 0, cloud: '#57509a',
    far: '#3b3878', mid: '#2c2c65', near: '#212452',
    surf: '#3d6f63', surf2: '#55907a', soil: '#3c3560', soil2: '#312b52', deep: '#15152f', accent: '#b9ee4e',
    brand: true, shape: 'city', prop: null,
  },
  evening: {
    sky: ['#111a42', '#19265a', '#263573', '#38468a', '#51599c'],
    sun: '#f3ecd0', sunR: 13, sunX: 0.2, sunY: 88, stars: 0.8, rain: 0, cloud: '#303c7c',
    far: '#222c66', mid: '#1b2354', near: '#151b45',
    surf: '#356a66', surf2: '#4a887c', soil: '#2f3158', soil2: '#26284b', deep: '#10132c', accent: '#b9ee4e',
    brand: true, shape: 'city', prop: null,
  },
  night: {
    sky: ['#0a1733', '#0e2042', '#142b52', '#1c3963', '#284a74'],
    sun: '#f6f0d8', sunR: 16, sunX: 0.34, sunY: 92, stars: 1, rain: 0, cloud: '#1d365d',
    far: '#16304f', mid: '#112743', near: '#0d1f37',
    surf: '#2c6a5f', surf2: '#3f8a74', soil: '#27395a', soil2: '#1f2f4c', deep: '#0b162b', accent: '#7ff0c4',
    shape: 'hills', prop: 'pine',
  },
  realm: {
    sky: ['#17122a', '#1f1838', '#291f47', '#352655', '#432f63'],
    sun: '#f3ead2', sunR: 12, sunX: 0.18, sunY: 100, stars: 1, rain: 0, aurora: 1, cloud: '#2b2148',
    far: '#1f3350', mid: '#182640', near: '#111a2e',
    surf: '#2b5c5e', surf2: '#3f8078', soil: '#2c2440', soil2: '#231c34', deep: '#151019', accent: '#f0a93a',
    brand: true, shape: 'peaks', prop: 'pine',
  },
  dawn: {
    sky: ['#2c4a7c', '#58709a', '#9a94a8', '#e3a894', '#ffd39a'],
    sun: '#fff1c4', sunR: 26, sunX: 0.78, sunY: 16, stars: 0.2, rain: 0, cloud: '#f3bfa4',
    far: '#7d8aa6', mid: '#4f739b', near: '#3a6490',
    surf: '#e2bd7f', surf2: '#f5d69c', soil: '#c08d5e', soil2: '#a8774d', deep: '#172a45', accent: '#ffd39a',
    shape: 'sea', prop: null,
  },
};

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const cache = new Map();

/** Blend two hex colours. Cached, because the same few blends repeat every frame. */
export function mix(a, b, t) {
  if (t <= 0 || a === b) return a;
  if (t >= 1) return b;
  const step = Math.round(t * 48);
  const key = `${a}${b}${step}`;
  let color = cache.get(key);
  if (!color) {
    const [from, to] = [channels(a), channels(b)];
    color = '#' + from
      .map((value, i) => Math.round(value + (to[i] - value) * (step / 48)).toString(16).padStart(2, '0'))
      .join('');
    if (cache.size > 6000) cache.clear();
    cache.set(key, color);
  }
  return color;
}

const COLORS = ['sun', 'cloud', 'far', 'mid', 'near', 'deep', 'accent'];
const NUMBERS = ['sunR', 'sunX', 'sunY', 'stars', 'rain', 'aurora'];

/** Everything the sky and the captions need, part way between two places. */
export function blend(a, b, t) {
  const out = /** @type {any} */ ({ sky: a.sky.map((color, i) => mix(color, b.sky[i], t)) });
  for (const key of COLORS) out[key] = mix(a[key], b[key], t);
  for (const key of NUMBERS) out[key] = (a[key] ?? 0) + ((b[key] ?? 0) - (a[key] ?? 0)) * t;
  return out;
}
