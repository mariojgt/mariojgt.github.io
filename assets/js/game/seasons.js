// @ts-check
/**
 * The whole world follows the calendar, using UK seasons.
 *
 * Each colour below is [colour, how strongly to mix it in, from 0 to 1].
 *   day, night   the sky
 *   hills        the layers in the distance
 *   grass        the ground you walk on
 *   leaf         trees that lose their leaves
 *   evergreen    pines, acacias and araucárias
 *   deep         the earth behind the words, which must stay dark
 *   accent       buttons and highlights, which must stay light. Palettes marked
 *                `brand` keep their own
 */
import { PALETTES, mix } from './palette.js';

export const SEASONS = {
  spring: {
    label: 'Spring', months: [3, 4, 5], weather: 'petals', ground: 'flowers',
    day: ['#ffe3f0', 0.2], night: ['#4a3a72', 0.14], hills: ['#93d977', 0.26], grass: ['#7ed04d', 0.5],
    leaf: ['#f49ac1', 0.9], evergreen: ['#58b860', 0.28], deep: ['#3a1a38', 0.22], accent: ['#ffb0d0', 0.85],
    drift: ['#ffc4dc', '#ff9cc4', '#fff1f7'],
  },
  summer: {
    label: 'Summer', months: [6, 7, 8], weather: 'butterflies', ground: null,
    day: ['#ffffff', 0], night: ['#ffffff', 0], hills: ['#ffffff', 0], grass: ['#ffffff', 0],
    leaf: ['#ffffff', 0], evergreen: ['#ffffff', 0], deep: ['#000000', 0], accent: ['#ffffff', 0],
    drift: ['#ffcf3f', '#ff8a6b', '#fffaf0'],
  },
  autumn: {
    label: 'Autumn', months: [9, 10, 11], weather: 'leaves', ground: 'leaves',
    day: ['#f8c88a', 0.3], night: ['#3a2440', 0.3], hills: ['#b9552a', 0.48], grass: ['#b98a35', 0.72],
    leaf: ['#dc6424', 0.92], evergreen: ['#8f6f2c', 0.34], deep: ['#3a1a10', 0.35], accent: ['#ffa040', 0.8],
    drift: ['#e8762b', '#f5a53a', '#b8402a'],
  },
  winter: {
    label: 'Winter', months: [12, 1, 2], weather: 'snow', ground: 'snow',
    day: ['#dce8f5', 0.42], night: ['#26466e', 0.24], hills: ['#a6c2da', 0.5], grass: ['#eef5fb', 0.94],
    leaf: ['#b9d2e2', 0.62], evergreen: ['#a9c8d8', 0.24], deep: ['#10243c', 0.5], accent: ['#a8deff', 0.95],
    drift: ['#ffffff', '#e6f1fa', '#ffffff'],
  },
};

export const SEASON_NAMES = Object.keys(SEASONS);

export const seasonOn = (date) =>
  SEASON_NAMES.find((name) => SEASONS[name].months.includes(date.getMonth() + 1)) ?? 'summer';

/** Every palette, dressed for the season. */
export function seasonPalettes(name) {
  const season = SEASONS[name];
  const tint = (color, [to, amount], strength = 1) => mix(color, to, amount * strength);
  return Object.fromEntries(Object.entries(PALETTES).map(([key, palette]) => {
    const dark = palette.stars >= 0.5;
    const sky = dark ? season.night : season.day;
    // At night the hills stay dark, so only hint at the colour.
    const far = dark ? 0.28 : 1;
    const land = palette.shape === 'sea' ? 0.3 : 1;
    return [key, {
      ...palette,
      sky: palette.sky.map((color) => tint(color, sky)),
      cloud: tint(palette.cloud, sky, 0.6),
      far: tint(palette.far, season.hills, far * land),
      mid: tint(palette.mid, season.hills, far * land * 0.85),
      near: tint(palette.near, season.hills, far * land * 0.7),
      surf: tint(palette.surf, season.grass, dark ? 0.8 : 1),
      surf2: tint(palette.surf2, season.grass, dark ? 0.8 : 1),
      deep: tint(palette.deep, season.deep),
      accent: palette.brand ? palette.accent : tint(palette.accent, season.accent),
      // Wet weather falls as snow in winter.
      rain: season.weather === 'snow' ? 0 : palette.rain,
    }];
  }));
}
