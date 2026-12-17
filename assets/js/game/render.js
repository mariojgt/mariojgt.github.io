// @ts-check
/** Draws the world. Scenery is painted once and cached; the rest is drawn fresh every frame. */
import { Pen } from '../engine/pen.js';
import { SNOW, acacia, araucaria, cloud, hash, pine, tag, tree } from './kit.js';
import { PALETTES, blend, mix } from './palette.js';
import { drawPlayer } from './player.js';
import { SEASONS, seasonPalettes } from './seasons.js';

const CHUNK = 512;
const ABOVE = 140;
const BELOW = 42;
const FADE = 130;
const NOMINAL_WIDTH = 360;

/** How far each layer of hills moves compared with the ground. */
const LAYERS = [
  { name: 'far', speed: 0.14, base: 34, swell: 12, seed: 3 },
  { name: 'mid', speed: 0.32, base: 21, swell: 9, seed: 11 },
  { name: 'near', speed: 0.58, base: 10, swell: 5, seed: 29 },
];

const SHAPES = {
  hills: (u, { base, swell, seed }) =>
    base + swell * Math.sin(u / (swell * 4.6) + seed) + swell * 0.45 * Math.sin(u / (swell * 1.7) + seed * 2),
  sea: (u, { base }) => base * 0.52,
  plains: (u, { base, swell, seed }) => {
    const mesa = Math.sin(u / 70 + seed) > 0.55 ? swell * 0.9 : 0;
    return base * 0.62 + mesa + Math.sin(u / 31 + seed) * 2;
  },
  roofs: (u, { base, swell, seed }) => {
    const w = 18 + (seed % 5) * 2;
    const i = Math.floor(u / w);
    const along = (u - i * w) / w;
    return base * 0.8 + hash(i + seed) * swell * 1.3 + (hash(i * 3 + seed) > 0.3 ? (1 - Math.abs(along * 2 - 1)) * 9 : 0);
  },
  city: (u, { base, swell, seed }) => {
    const i = Math.floor(u / 13);
    const mast = hash(i * 5 + seed) > 0.8 && Math.floor(u) % 13 === 6 ? 9 : 0;
    return base * 0.7 + hash(i + seed) ** 2 * swell * 3.4 + mast;
  },
  peaks: (u, { base, swell, seed }) => {
    const tri = (w, o) => 1 - Math.abs((((u + o) / w) % 1) * 2 - 1);
    return base * 0.7 + tri(92 + seed, seed * 9) * swell * 3.2 + tri(37 + seed, seed * 5) * swell * 1.1;
  },
};

const PROPS = { araucaria, tree, acacia, pine };

/** Which palettes meet at x, and how far across we are. */
function palettesAt(places, x) {
  const i = Math.max(0, places.findIndex((place) => x < place.x1));
  const here = places[x >= places[places.length - 1].x1 ? places.length - 1 : i];
  const index = places.indexOf(here);
  const next = places[index + 1];
  const previous = places[index - 1];
  if (next && x > here.x1 - FADE) return [here.scene.pal, next.scene.pal, (0.5 * (x - here.x1 + FADE)) / FADE];
  if (previous && x < here.x0 + FADE) return [previous.scene.pal, here.scene.pal, 0.5 + (0.5 * (x - here.x0)) / FADE];
  return [here.scene.pal, here.scene.pal, 0];
}

const smooth = (t) => t * t * (3 - 2 * t);

export class Renderer {
  /** @param {import('./game.js').Game} game @param {() => HTMLCanvasElement} createCanvas @param {string} season */
  constructor(game, createCanvas, season = 'summer') {
    this.game = game;
    this.createCanvas = createCanvas;
    /** @type {Map<number, HTMLCanvasElement>} */
    this.chunks = new Map();
    this.layers = LAYERS.map((layer) => this.#shapeLayer(layer));
    this.setSeason(season);
  }

  setSeason(name) {
    this.season = SEASONS[name];
    this.palettes = seasonPalettes(name);
    this.repaint();
  }

  /** Forget cached scenery, for when the layout changes. */
  repaint() {
    this.chunks.clear();
  }

  #shapeLayer(layer) {
    const { places, width } = this.game;
    const length = Math.ceil(width * layer.speed + NOMINAL_WIDTH * 3);
    const heights = new Int16Array(length);
    const props = [];
    const lights = [];
    let nextProp = 0;
    for (let u = 0; u < length; u++) {
      const x = (u - NOMINAL_WIDTH / 2) / layer.speed + NOMINAL_WIDTH / 2;
      const [a, b, t] = palettesAt(places, x);
      const from = SHAPES[PALETTES[a].shape](u, layer);
      const to = a === b ? from : SHAPES[PALETTES[b].shape](u, layer);
      heights[u] = Math.round(from + (to - from) * smooth(t));
      const { prop, shape } = PALETTES[t < 0.5 ? a : b];
      if (prop && layer.name !== 'far' && u >= nextProp) {
        props.push({ u, prop, size: (layer.name === 'near' ? 34 : 22) + hash(u) * 16 });
        nextProp = u + 14 + hash(u * 3) * 46;
      }
      if ((shape === 'city' || shape === 'roofs') && u % 5 === 2 && layer.name !== 'near') {
        for (let v = 6; v < heights[u] - 5; v += 6) if (hash(u * 1.3 + v) > 0.72) lights.push({ u, v, night: shape === 'city' });
      }
    }
    return { ...layer, heights, props, lights };
  }

  #chunk(index) {
    let canvas = this.chunks.get(index);
    if (canvas) return canvas;
    canvas = this.createCanvas();
    canvas.width = CHUNK;
    canvas.height = ABOVE + BELOW;
    const pen = new Pen(/** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d')));
    pen.season = this.season;
    const left = index * CHUNK;
    const near = this.game.places.filter((place) => place.x1 > left - 60 && place.x0 < left + CHUNK + 60);
    for (const place of near) {
      pen.origin(place.x0 - left, ABOVE);
      this.#ground(pen, place);
    }
    for (const place of near) {
      const next = this.game.places[this.game.places.indexOf(place) + 1];
      if (!next || place.scene.bareGround || next.scene.bareGround) continue;
      // Let the two soils interlock instead of meeting at a ruler line.
      pen.origin(place.x1 - left, ABOVE);
      for (let y = 6; y < 33; y += 3) pen.rect(0, y, 2 + hash(place.x1 + y) * 14, 3, this.palettes[place.scene.pal].soil);
    }
    for (const { scene, x0, id } of near) {
      pen.origin(x0 - left, ABOVE);
      if (!scene.bareGround && id !== 'patchstack') this.#cable(pen, scene);
      scene.paint(pen, this.game);
      // Water is painted by the scene, so its cable has to go on top.
      if (scene.bareGround) this.#cable(pen, scene);
      this.#settle(pen, scene);
    }
    this.chunks.set(index, canvas);
    return canvas;
  }

  #ground(pen, { scene, x0 }) {
    const color = this.palettes[scene.pal];
    if (!scene.bareGround) {
      const { hole } = scene;
      const spans = hole ? [[0, hole.x], [hole.x + hole.w, scene.w]] : [[0, scene.w]];
      for (const [from, to] of spans) {
        for (let x = from; x < to; x += 4) {
          const n = hash((x0 + x) * 0.37);
          const w = Math.min(4, to - x);
          pen.rect(x, 0, w, 33 + Math.floor(n * 5), color.soil);
          pen.rect(x, 0, w, 4 + Math.floor(hash((x0 + x) * 0.91) * 4), color.surf);
          if (n > 0.62) pen.rect(x, 0, 3, 2, color.surf2);
          if (n > 0.8) pen.rect(x + 1, -2, 1, 2, color.surf2);
        }
        for (let x = from + 6; x < to - 10; x += 19) {
          const n = hash(x0 + x);
          pen.rect(x + n * 9, 10 + n * 18, 4 + n * 6, 2 + (n > 0.5 ? 1 : 0), color.soil2);
        }
      }
    }
  }

  /** What the season leaves lying around: snow on every ledge, fallen leaves, or flowers. */
  #settle(pen, scene) {
    const { ground, drift } = this.season;
    if (ground === 'snow') {
      for (const box of scene.boxes?.(this.game) ?? []) {
        if (!box.oneWay || box.bare) continue;
        // Letters are narrower than the ledge on top of them.
        const { left, w } = box.snow ?? { left: 0, w: box.w };
        pen.rect(box.x + left + 1, box.y - 3, w - 2, 1, SNOW);
        pen.rect(box.x + left, box.y - 2, w, 4, SNOW);
        for (let x = 0; x < w - 2; x += 4) {
          const n = hash(box.x * 0.7 + x);
          if (n > 0.45) pen.rect(box.x + left + x, box.y + 2, Math.min(4, w - x), 1 + Math.floor(n * 3), SNOW);
        }
      }
    }
    if (!ground || scene.bareGround) return;
    const { hole } = scene;
    for (let x = 4; x < scene.w - 4; x += 7) {
      const n = hash(scene.w + x * 1.7);
      if (hole && x > hole.x - 8 && x < hole.x + hole.w + 4) continue;
      const color = drift[Math.floor(n * 97) % drift.length];
      if (ground === 'snow' && n > 0.5) pen.rect(x, -1, 5 + n * 6, 1, SNOW);
      if (ground === 'leaves' && n > 0.3) {
        pen.rect(x, -1, 3, 1, color);
        if (n > 0.75) pen.rect(x + 2, -2, 3, 1, drift[0]);
      }
      if (ground === 'flowers' && n > 0.5) {
        pen.rect(x, -4, 1, 4, '#4f9a3a');
        pen.rect(x - 1, -6, 3, 3, n > 0.82 ? '#ffe27a' : color);
        pen.rect(x, -5, 1, 1, '#ffffff');
      }
    }
  }

  #cable(pen, scene) {
    for (let x = cableStart(this.game, scene); x < cableEnd(scene); x++) {
      pen.rect(x, cableY(scene, x), 1, 3, '#1c1426');
      pen.rect(x, cableY(scene, x), 1, 1, '#5b4a66');
    }
  }

  /**
   * @param {Pen} pen @param {{w:number,h:number,ground:number}} view
   * @param {number} cam left edge of the view, in world pixels
   * @param {{inspect?:boolean, hidePlayer?:boolean, prompt?:boolean, wipe?:number}} options
   */
  draw(pen, view, cam, options = {}) {
    const { game } = this;
    const { time } = game;
    const [a, b, t] = palettesAt(game.places, cam + view.w / 2);
    const pal = blend(this.palettes[a], this.palettes[b], smooth(t));
    this.palette = pal;
    pen.season = this.season;
    pen.origin(0, 0);
    this.#sky(pen, view, cam, pal, time);
    const lit = (name) => Number(['city', 'roofs'].includes(PALETTES[name].shape));
    const lights = lit(a) * (1 - smooth(t)) + lit(b) * smooth(t);
    for (const layer of this.layers) this.#hills(pen, view, cam, pal, layer, lights);
    if (pal.rain > 0.05) this.#rain(pen, view, pal, time);
    this.#weather(pen, view, cam, pal, time, false);

    const shake = game.shaking > 0 ? Math.round(Math.sin(time * 70) * 2) : 0;
    const ground = view.ground + shake;
    pen.rect(0, ground + 2, view.w, view.h - ground, pal.deep);

    const last = Math.floor((cam + view.w) / CHUNK);
    for (let i = Math.floor(cam / CHUNK); i <= last; i++) {
      if (i < 0 || i * CHUNK >= game.width) continue;
      pen.ctx.drawImage(this.#chunk(i), i * CHUNK - cam, ground - ABOVE);
    }

    const visible = game.places.filter((place) => place.x1 > cam - 80 && place.x0 < cam + view.w + 80);
    const current = game.active;
    for (const place of visible) {
      pen.origin(place.x0 - cam, ground);
      this.#packets(pen, place, time, pal);
      game.active = place;
      place.scene.draw?.(pen, place.state, game);
    }
    game.active = current;

    pen.origin(-cam, ground);
    for (const item of game.tags) {
      if (item.got || item.x < cam - 60 || item.x > cam + view.w + 60) continue;
      tag(pen, item.x, item.y + Math.round(Math.sin(time * 2.6 + item.x)), item.text);
    }
    if (!game.riding && !options.hidePlayer) drawPlayer(pen, game.player, game.pose);
    for (const bit of game.particles) pen.rect(bit.x, bit.y, bit.size, bit.size, bit.color);
    pen.origin(0, 0);
    this.#weather(pen, view, cam, pal, time, true);
    pen.origin(-cam, ground);
    if (options.prompt) this.#prompt(pen, time);
    if (options.inspect) this.#inspect(pen, view, cam);
    pen.origin(0, 0);
    if (options.wipe) this.#wipe(pen, view, options.wipe, pal.deep);
  }

  #sky(pen, view, cam, pal, time) {
    const grow = Math.max(1, view.w / 360, view.ground / 150);
    const sunX = Math.round(view.w * pal.sunX);
    const sunY = Math.round(view.ground - pal.sunY * Math.min(1.7, view.ground / 133));
    pen.rect(0, 0, view.w, view.ground + 4, pal.sky[0]);
    [150, 98, 56, 24].forEach((ring, i) => pen.disc(sunX, sunY, (pal.sunR + ring) * grow, pal.sky[i + 1]));
    if (pal.stars > 0.05) {
      for (let i = 0; i < 70 * pal.stars * grow; i++) {
        const x = (hash(i) * view.w * 1.4 - cam * 0.03) % (view.w * 1.4);
        const twinkle = hash(i * 3 + Math.floor(time * 0.8 + i)) > 0.12;
        if (twinkle) pen.rect(x < 0 ? x + view.w * 1.4 : x, hash(i * 7) * view.ground * 0.72, i % 9 ? 1 : 2, i % 9 ? 1 : 2, i % 4 ? '#cfe0ff' : '#fff1c4');
      }
    }
    if (pal.aurora > 0.05) this.#aurora(pen, view, cam, pal, time);
    const disc = () => pen.disc(sunX, sunY, pal.sunR * Math.min(grow, 1.4), pal.sun);
    if (pal.stars < 0.5) disc();
    const span = view.w + 140;
    for (let i = 0; i < 6; i++) {
      const size = 26 + hash(i * 5) * 34;
      const x = (((hash(i) * span * 1.6 - cam * (0.05 + i * 0.008) + time * 1.6) % span) + span) % span;
      cloud(pen, Math.round(x - 70), Math.round(view.ground * (0.16 + hash(i * 11) * 0.42)), size, pal.cloud);
    }
    // Night clouds match the sky, so in front of the moon they look like a bite taken out of it.
    if (pal.stars >= 0.5) disc();
  }

  #hills(pen, view, cam, pal, layer, lights) {
    const color = pal[layer.name];
    const offset = Math.round(cam * layer.speed);
    const floor = view.ground + 3;
    const { heights } = layer;
    for (let sx = 0; sx < view.w;) {
      const h = heights[sx + offset] ?? 0;
      let run = 1;
      while (sx + run < view.w && heights[sx + offset + run] === h) run++;
      pen.rect(sx, floor - h, run, h, color);
      sx += run;
    }
    // These are silhouettes in the layer's own colour, which is already seasonal.
    pen.season = null;
    for (const { u, prop, size } of layer.props) {
      const x = u - offset;
      if (x < -30 || x > view.w + 30) continue;
      // Most of the distant trees blossom or turn with the season too.
      // Fading towards the sky keeps the colour clean, where mixing pink into green goes grey.
      const [turned, amount] = this.season.leaf;
      const leaf = prop === 'tree' && amount && hash(u * 2.3) > 0.3 ? mix(turned, pal.sky[3], 0.38) : color;
      PROPS[prop](pen, x, floor - heights[u] + 3, size, leaf, leaf, color);
    }
    pen.season = this.season;
    if (lights < 0.05) return;
    const glow = mix(color, '#ffdc8f', 0.7 * lights);
    const dim = mix(color, '#ffffff', 0.2 * lights);
    for (const { u, v, night } of layer.lights) {
      const x = u - offset;
      if (x >= 0 && x < view.w) pen.rect(x, floor - v, 2, 2, night ? glow : dim);
    }
  }

  /** Two ribbons of light, drawn in flat strips. */
  #aurora(pen, view, cam, pal, time) {
    const { ground } = view;
    for (const [color, height, speed, tall] of [['#c43f9f', 0.2, 0.22, 0.3], ['#2fd0b0', 0.1, 0.3, 0.26]]) {
      for (let x = 0; x < view.w; x += 4) {
        const u = x + cam * 0.06;
        const top = ground * (height + 0.07 * Math.sin(u / 47 + time * speed) + 0.04 * Math.sin(u / 19 - time * speed));
        const h = ground * tall * (0.65 + 0.35 * Math.sin(u / 29 + time * 0.4));
        pen.rect(x, top, 4, h * 0.45, mix(pal.sky[2], color, 0.34 * pal.aurora));
        pen.rect(x, top + h * 0.45, 4, h * 0.55, mix(pal.sky[2], color, 0.62 * pal.aurora));
      }
    }
  }

  /** Whatever the season has in the air. `front` is the little that falls between us and the scene. */
  #weather(pen, view, cam, pal, time, front) {
    if (this.game.calm) return;
    const { weather, drift } = this.season;
    const span = view.w + 40;
    const wrap = (x) => ((x % span) + span) % span - 20;
    if (weather === 'butterflies') {
      if (!front) return;
      const night = pal.stars > 0.5;
      for (let i = 0; i < (night ? 9 : 4); i++) {
        const x = wrap(hash(i) * span * 3 - cam + Math.sin(time * 0.7 + i * 2) * 26 + time * 5);
        const y = view.ground - 14 - hash(i * 5) * 38 + Math.sin(time * 1.9 + i) * 7;
        if (night) {
          if (Math.sin(time * 2 + i * 1.7) > 0) pen.rect(x, y, 2, 2, '#ffe98a');
        } else {
          const open = Math.sin(time * 16 + i) > 0 ? 2 : 1;
          pen.rect(x - open, y, open, 3, drift[i % 3]);
          pen.rect(x + 1, y, open, 3, drift[i % 3]);
          pen.rect(x, y, 1, 3, '#2a2230');
        }
      }
      return;
    }
    const snow = weather === 'snow';
    const count = Math.round((snow ? 70 : 18) * (front ? 0.2 : 1) * Math.max(1, view.w * view.ground / 48000));
    for (let i = 0; i < count; i++) {
      const n = i + (front ? 500 : 0);
      const fall = (hash(n * 3) + time * (snow ? 0.05 : 0.07) * (front ? 1.7 : 1) * (0.7 + hash(n) * 0.7)) % 1;
      const x = wrap(hash(n * 7) * span * 2 - cam * (front ? 1.15 : 0.6) + Math.sin(time * 1.2 + n) * (snow ? 5 : 14) + fall * 40);
      const y = fall * view.ground;
      if (snow) pen.rect(x, y, front ? 2 : 1 + (i % 2), front ? 2 : 1 + (i % 2), drift[i % 3]);
      else {
        const turned = Math.sin(time * 4 + n) > 0;
        pen.rect(x, y, turned ? 3 : 2, turned ? 2 : 3, drift[i % 3]);
      }
    }
  }

  #rain(pen, view, pal, time) {
    const count = this.game.calm ? 0 : Math.round(70 * pal.rain);
    for (let i = 0; i < count; i++) {
      const fall = (hash(i * 3) + time * (1.5 + hash(i) * 0.7)) % 1;
      const x = (hash(i * 7) * view.w + fall * 26) % view.w;
      pen.rect(x, fall * view.ground, 1, 5, '#e3edf0');
    }
  }

  /** One cable runs under the whole career. These are the packets in it. */
  #packets(pen, { scene, id }, time, pal) {
    if (id === 'patchstack') return;
    const from = cableStart(this.game, scene);
    const to = cableEnd(scene);
    for (let x = from + ((time * 42) % 52); x < to; x += 52) pen.rect(x, cableY(scene, x) + 1, 5, 1, pal.accent);
  }

  /** Fast travel: columns of earth drop away from the middle outwards. */
  #wipe(pen, view, amount, color) {
    const wide = 12;
    for (let x = 0; x < view.w; x += wide) {
      const late = Math.abs(x + wide / 2 - view.w / 2) / view.w;
      const cover = Math.min(1, Math.max(0, amount * 1.6 - 0.6 + late * 1.2));
      pen.rect(x, 0, wide, Math.round((view.ground * cover) / 6) * 6, color);
    }
  }

  #prompt(pen, time) {
    const { place, label } = this.game;
    if (!place.scene.prompt || !label || this.game.busy || time - this.game.actedAt < 3) return;
    const [x, y] = place.scene.prompt;
    const left = Math.round(place.x0 + x);
    const top = Math.round(y - 4 + Math.sin(time * 3.4) * 1.5);
    pen.rect(left - 5, top - 9, 11, 11, '#fffaf0');
    pen.rect(left - 5, top + 2, 11, 2, '#c9c2b8');
    pen.text('E', left - 1, top - 6, '#2a2230');
  }

  #inspect(pen, view, cam) {
    const { game } = this;
    const outline = (x, y, w, h, color) => {
      pen.rect(x, y, w, 1, color);
      pen.rect(x, y + h - 1, w, 1, color);
      pen.rect(x, y, 1, h, color);
      pen.rect(x + w - 1, y, 1, h, color);
    };
    for (const place of game.places) {
      if (place.x1 < cam || place.x0 > cam + view.w) continue;
      for (let y = -view.ground; y < 0; y += 4) pen.rect(place.x0, y, 1, 2, '#ffffff');
      const name = `${place.id} X${place.x0}`;
      pen.rect(place.x0 + 2, -view.ground + 22, name.length * 4 + 3, 9, '#000000');
      pen.text(name, place.x0 + 4, -view.ground + 24, '#ffffff');
    }
    for (const box of game.boxesBetween(cam, cam + view.w)) outline(box.x, box.y, box.w, box.h, box.oneWay ? '#ffe14a' : '#ff4f6d');
    for (const item of game.tags) if (!item.got) outline(item.x - item.half, item.y - 5, item.half * 2, 10, '#4affd2');
    const { x, y, vx, vy, w, h } = game.player;
    outline(x - w / 2, y - h, w, h, '#ffffff');
    pen.line(x, y - h / 2, x + vx * 0.16, y - h / 2 + vy * 0.1, '#ff4f6d');
  }
}

/** The cable starts with me, and ends at the telescope on the pier. */
const cableStart = (game, scene) => (scene.id === 'start' ? scene.spawn(game) + 20 : 0);
const cableEnd = (scene) => (scene.id === 'pier' ? 470 : scene.w);

function cableY(scene, x) {
  const level = 18;
  if (scene.id === 'atlantic') {
    const down = Math.min(1, Math.max(0, Math.min(x - 20, scene.w - 20 - x) / 50));
    return Math.round(level + smooth(down) * 10);
  }
  if (scene.hole && x > scene.hole.x && x < scene.hole.x + scene.hole.w) {
    const t = (x - scene.hole.x) / scene.hole.w;
    return Math.round(level + Math.sin(t * Math.PI) * 13);
  }
  return level;
}
