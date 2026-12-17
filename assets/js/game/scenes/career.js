// @ts-check
/**
 * 2013 to 2024. Every scene uses its own local coordinates: x runs from 0 to
 * `w`, the ground is y = 0, and up is negative.
 *
 * paint()  runs once, onto the cached scenery
 * draw()   runs every frame, on top of it
 * act()    is the thing you can do there
 */
import { bigLayout } from '../../engine/pen.js';
import { mix } from '../palette.js';
import { drawHead } from '../player.js';
import {
  CONFETTI, acacia, araucaria, bubble, clamp, crate, ease, hash, person, rack, tree, windows,
} from '../kit.js';

const ledge = (x, y, w) => ({ x, y, w, h: 6, oneWay: true });

/** Letters you can stand on. The ledge bridges the gaps between them, but the snow does not. */
const letterLedges = (text, x, y, scale) => bigLayout(text, scale).map((glyph) => ({
  ...ledge(x + glyph.x, y, glyph.width + scale),
  snow: { left: scale / 2, w: glyph.width - scale },
}));

/** Big numbers double as platforms. */
export const yearLedges = (text, x, scale = 4) =>
  letterLedges(text, x, -8 * scale, scale);

export const start = {
  id: 'start', w: 400, pal: 'brazil',
  /** Narrow screens get a smaller name, so it still fits beside me. */
  name: (world) => (world.compact ? { s: 3, x: 10 } : { s: 4, x: 26 }),
  spawn: (world) => (world.compact ? 172 : 242),
  boxes(world) {
    const { s, x } = this.name(world);
    return [...letterLedges('TAROSSO', x, -8 * s, s), ...letterLedges('MARIO', x, -17 * s, s)];
  },
  paint(p, world) {
    const { s, x } = this.name(world);
    araucaria(p, 262, 0, 68, '#175e50', '#2a8a66', '#6a2f24');
    araucaria(p, 318, 0, 54, '#1d6b58', '#35976d', '#7a3829');
    araucaria(p, 372, 0, 78, '#175e50', '#2a8a66', '#6a2f24');
    p.big('MARIO', x, -17 * s, s, '#c23a26', '#7f2219');
    p.big('TAROSSO', x, -8 * s, s, '#c23a26', '#7f2219');
  },
};

const CHAT = [['OI!', 'OI, MARIO!'], ['GOT THE FILE?', 'GOT IT'], ['LUNCH?', 'ALWAYS']];

export const inss = {
  id: 'inss', w: 580, pal: 'brazil', prompt: [222, -42],
  init: () => ({ t: -1, i: -1 }),
  busy: (s) => s.t >= 0 && s.t < 1.5,
  label: (s) => (s.t >= 0 && s.t < 1.5 ? 'Sending…' : 'Send a message to the next desk'),
  boxes: () => [...yearLedges('2013', 18), ledge(182, -70, 206)],
  paint(p) {
    p.big('2013', 18, -32, 4, '#ffcf3f', '#cf8f24');
    araucaria(p, 156, 0, 74, '#175e50', '#2a8a66', '#6a2f24');
    p.rect(190, -62, 190, 62, '#2c8089');
    windows(p, 204, -54, 6, 1, 29, 0, 20, 20, '#9be0cd');
    windows(p, 204, -44, 6, 1, 29, 0, 20, 10, '#6fc4b4');
    for (const x of [190, 283, 375]) p.rect(x, -62, 5, 62, '#f4f1e2');
    p.rect(182, -70, 206, 8, '#f4f1e2');
    p.rect(182, -62, 206, 2, '#1f636b');
    for (let i = 0; i < 12; i++) p.rect(196 + i * 15, -60, 3, 8, '#e8a33d');
    for (const x of [222, 328]) {
      p.rect(x - 18, -15, 36, 3, '#d98a3a');
      p.rect(x - 16, -12, 3, 12, '#a9632a');
      p.rect(x + 13, -12, 3, 12, '#a9632a');
      p.rect(x - 8, -30, 17, 13, '#e9dcc0');
      p.rect(x - 4, -17, 9, 2, '#c6b794');
      p.rect(x - 6, -28, 13, 9, '#123b3a');
      p.rect(x, 0, 2, 18, '#2b1730');
    }
    p.rect(344, -13, 2, 13, '#f4f1e2');
    p.rect(344, -8, 10, 2, '#f4f1e2');
    p.rect(352, -8, 2, 8, '#f4f1e2');
    araucaria(p, 432, 0, 60, '#1d6b58', '#35976d', '#7a3829');
    araucaria(p, 496, 0, 82, '#175e50', '#2a8a66', '#6a2f24');
    tree(p, 548, 0, 30, '#3b9150', '#6cb84c', '#6a2f24');
  },
  act(s, g) {
    if (s.t >= 0 && s.t < 1.5) return;
    s.t = 0;
    s.i = (s.i + 1) % CHAT.length;
    g.sound('act');
  },
  update(s, dt, g) {
    if (s.t < 0) return;
    const was = s.t;
    s.t += dt;
    if (was < 1.5 && s.t >= 1.5) g.sound('tag');
    if (s.t > 4.2) s.t = -1;
  },
  draw(p, s, g) {
    for (const [i, x] of [222, 328].entries()) {
      for (let row = 0; row < 3; row++) {
        const w = 3 + Math.floor(hash(i * 9 + row + Math.floor(g.time * 1.5)) * 7);
        p.rect(x - 5, -27 + row * 3, w, 1, '#7ff0c4');
      }
    }
    person(p, 349, -8, { shirt: '#f4f1e2', hair: '#5a2f1e', legs: '#4a2a1c' });
    if (s.t < 0) return;
    const [ask, reply] = CHAT[s.i];
    if (s.t < 2.4) bubble(p, 222, -32, ask);
    if (s.t >= 1.5) bubble(p, 334, -32, reply, '#ffcf3f');
    // Down the desk, along the cable, up the other side.
    const trip = clamp((s.t - 0.3) / 1.2, 0, 1) * 142;
    if (trip > 0 && trip < 142) {
      const [x, y] = trip < 18 ? [222, trip] : trip < 124 ? [222 + trip - 18, 19] : [328, 142 - trip];
      p.rect(x - 2, y - 2, 6, 5, '#fffaf0');
    }
  },
};

const SEA = [34, 526];
const HARBOUR = [60, 500];

/** Drawn in two halves so I can sit between them. */
function drawPlane(p, x, y, face, t) {
  const q = (dx, w) => (face > 0 ? x + dx : x - dx - w);
  p.rect(q(-26, 46), y - 14, 46, 10, '#fffaf0');
  p.rect(q(-22, 46), y - 16, 40, 2, '#fffaf0');
  p.rect(q(-26, 46), y - 8, 46, 4, '#ff6f59');
  p.poly([[q(-32, 0), y - 25], [q(-24, 0), y - 25], [q(-16, 0), y - 12], [q(-30, 0), y - 12]], '#ff6f59');
  p.rect(q(-14, 28), y - 10, 28, 3, '#ffcf3f');
  p.rect(q(20, 3), y - 13, 3, 7, '#39405c');
  const blade = Math.floor(t * 30) % 2 ? 9 : 4;
  p.rect(q(23, 1), y - 10 - blade, 1, blade * 2, '#39405c');
  for (const dx of [-12, 10]) p.rect(q(dx, 2), y - 4, 2, 4, '#39405c');
  p.rect(q(-18, 38), y, 38, 4, '#39405c');
}

export const atlantic = {
  id: 'atlantic', w: 560, pal: 'ocean', bareGround: true, prompt: null, spawn: 12,
  init: () => ({ at: 0, t: -1 }),
  boxes: () => [
    { x: SEA[0], y: -300, w: 4, h: 300, ridden: true },
    { x: SEA[1] - 4, y: -300, w: 4, h: 300, ridden: true },
  ],
  paint(p) {
    p.rect(0, 2, 560, 33, '#1f6da8');
    p.rect(0, 0, 560, 3, '#8fd0ec');
    for (let x = 0; x < 560; x += 4) p.rect(x, 27 + Math.floor(hash(x) * 3), 4, 10, '#c9a873');
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 52;
      for (let k = 0; k < 4; k++) p.rect(x + (k % 2), 24 - k * 3, 2, 4, i % 2 ? '#2f9c86' : '#ff8a6b');
    }
    const shore = (x0, x1, soil, top) => {
      p.poly([[x0, 0], [x1, 0], [x0 < 100 ? x1 - 12 : x1, 36], [x0 < 100 ? x0 : x0 + 12, 36]], soil);
      p.rect(x0, 0, x1 - x0, 5, top);
    };
    const grass = (color) => (p.season ? mix(color, ...p.season.grass) : color);
    shore(0, 34, '#b8432c', grass('#86b83d'));
    shore(526, 560, '#6f4a3b', grass('#59636d'));
    p.rect(22, -3, 26, 3, '#a9632a');
    p.rect(512, -3, 26, 3, '#8d5b39');
    for (const x of [30, 44, 516, 530]) p.rect(x, 0, 3, 14, '#6b4632');
  },
  act(s, g) {
    g.walkTo(s.at === 0 ? SEA[0] + 2 : SEA[1] - 2);
  },
  label: (s) => (s.t >= 0 ? null : 'Board the plane'),
  update(s, dt, g) {
    const x = g.localX;
    const body = g.player;
    if (s.t < 0) {
      // Fast travel can drop you on either side, so the plane waits where you are.
      if (x >= -40 && x < 60) s.at = 0;
      if (x > 500 && x <= 600) s.at = 1;
      const leaving = s.at === 0 ? body.blocked === 1 : body.blocked === -1;
      if (leaving && x > SEA[0] - 8 && x < SEA[1] + 8) {
        s.t = 0;
        s.from = s.at;
        g.riding = true;
        g.sound('act');
      }
      return;
    }
    s.t += dt / 3.8;
    const k = ease(s.t);
    const way = s.from === 0 ? k : 1 - k;
    g.placePlayer(HARBOUR[0] + (HARBOUR[1] - HARBOUR[0]) * way, -18 - Math.sin(Math.PI * s.t) * 58);
    if (s.t >= 1) {
      s.t = -1;
      s.at = 1 - s.from;
      g.riding = false;
      g.placePlayer(s.at === 1 ? SEA[1] + 8 : SEA[0] - 8, 0);
      g.sound('land');
    }
  },
  draw(p, s, g) {
    for (let i = 0; i < 14; i++) {
      p.rect(40 + ((i * 37 + g.time * 6) % 480), 4 + (i % 4) * 4, 8 + (i % 3) * 4, 1, '#5fb2dc');
    }
    for (let i = 0; i < 4; i++) {
      const x = 60 + ((i * 127 + g.time * (9 + i * 2)) % 430);
      p.rect(x, 12 + i * 3, 6, 3, ['#ffcf3f', '#ff8a6b', '#fffaf0', '#ffcf3f'][i]);
      p.rect(x - 2, 11 + i * 3, 2, 5, ['#e8a33d', '#d9604a', '#cfc6b4', '#e8a33d'][i]);
    }
    const flying = s.t >= 0;
    const x = flying ? g.localX : HARBOUR[s.at];
    const y = flying ? g.player.y + 14 : -3 + Math.round(Math.sin(g.time * 2));
    const face = (flying ? s.from : s.at) === 0 ? 1 : -1;
    if (flying) drawHead(p, x - 5, y - 26, face < 0);
    drawPlane(p, x, y, face, flying ? g.time : 0);
  },
};

export const wagamama = {
  id: 'wagamama', w: 460, pal: 'rain', prompt: [208, -42],
  shown: { served: 4, bowls: [{ x: 262, seat: 0, t: 1 }, { x: 326, seat: 2, t: 1 }] },
  init: () => ({ bowls: [], served: 0 }),
  label: () => 'Send out a bowl',
  boxes: () => [...yearLedges('2017', 14), ledge(168, -46, 224)],
  paint(p) {
    const brick = (x, w, h, wall, trim) => {
      p.rect(x, -h, w, h, wall);
      p.rect(x, -h, w, 3, trim);
      p.rect(x + 8, -h - 9, 10, 9, wall);
      p.rect(x + 7, -h - 10, 12, 2, trim);
      windows(p, x + 8, -h + 12, Math.floor((w - 8) / 18), 1, 18, 0, 10, 14, (c) => (hash(x + c) > 0.5 ? '#ffdf8f' : '#3f5666'));
    };
    brick(136, 34, 70, '#7d4a40', '#5e3730');
    brick(170, 112, 90, '#98523f', '#74402f');
    brick(282, 110, 82, '#5f7080', '#4b5a68');
    brick(392, 50, 96, '#8a5a49', '#6a4336');
    p.rect(172, -44, 216, 44, '#2f2730');
    p.rect(168, -46, 224, 5, '#d8402f');
    p.rect(168, -41, 224, 2, '#a52c22');
    p.rect(176, -38, 56, 38, '#4b3d45');
    windows(p, 180, -34, 4, 2, 13, 6, 9, 2, '#8d7a80');
    p.rect(176, -17, 56, 17, '#c9ccd0');
    p.rect(176, -17, 56, 2, '#eef0f1');
    for (const x of [184, 200]) {
      p.rect(x, -23, 11, 6, '#6c7680');
      p.rect(x + 11, -22, 5, 2, '#6c7680');
    }
    p.rect(232, -13, 152, 3, '#e0a860');
    for (const x of [244, 300, 356]) p.rect(x, -10, 4, 10, '#b67a3d');
    p.rect(310, -4, 74, 2, '#4b3d45');
    p.rect(64, -40, 2, 40, '#39424b');
    p.rect(58, -44, 14, 5, '#39424b');
    p.rect(60, -39, 10, 2, '#ffe9a6');
    p.big('2017', 14, -32, 4, '#ff8a5c', '#a94b36');
  },
  act(s, g) {
    if (s.bowls.length > 4) return;
    s.bowls.push({ x: 230, seat: s.served % 4, t: 0 });
    s.served++;
    g.sound('act');
  },
  update(s, dt, g) {
    for (const bowl of s.bowls) {
      const stop = 262 + bowl.seat * 32;
      if (bowl.x < stop) bowl.x = Math.min(stop, bowl.x + 90 * dt);
      else {
        if (bowl.t === 0) g.sound('tag');
        bowl.t += dt;
      }
    }
    s.bowls = s.bowls.filter((bowl) => bowl.t < 2.2);
  },
  draw(p, s, g) {
    const t = g.time;
    for (let i = 0; i < 4; i++) {
      const x = 262 + i * 32;
      const happy = s.bowls.some((bowl) => bowl.seat === i && bowl.t > 0);
      const look = [{ shirt: '#5cc7e8' }, { shirt: '#ffcf3f', hair: '#8a4a2a' }, { shirt: '#86c98f', skin: '#8d5a3c' }, { shirt: '#f2a0b5', hair: '#c9c2b8' }][i];
      person(p, x, happy ? -11 + (Math.sin(t * 14) > 0 ? -1 : 0) : -10, look);
      if (happy) {
        p.sprite(['r.r', 'rrr', '.r.'], { r: '#ff6f59' }, x - 1, -34 - ((t * 8) % 4));
      }
    }
    p.rect(232, -13, 152, 3, '#e0a860');
    for (const bowl of s.bowls) {
      p.rect(bowl.x - 4, -17, 9, 2, '#fffaf0');
      p.rect(bowl.x - 3, -15, 7, 2, '#d8402f');
      p.rect(bowl.x - 1 + Math.round(Math.sin(t * 6)), -21, 1, 3, '#c9d4d8');
    }
    person(p, 218, -10, { shirt: '#fffaf0', hair: '#fffaf0' });
    p.rect(176, -17, 56, 17, '#c9ccd0');
    p.rect(176, -17, 56, 2, '#eef0f1');
    p.rect(184, -14, 40, 9, '#2f2730');
    p.text(`OUT ${String(s.served).padStart(2, '0')}`, 204, -12, '#ffcf3f', 'center');
    for (let i = 0; i < 5; i++) {
      const x = 250 + i * 30 + Math.round(Math.sin(t * 1.4 + i));
      p.rect(250 + i * 30 + 3, -39, 1, 4, '#8d7a80');
      p.ellipse(x + 3.5, -32, 5, 4, '#ff5b45');
      p.rect(x + 1, -32, 5, 1, '#ffb08a');
    }
  },
};

const SCREEN = { x: 174, y: -96, w: 148, h: 72 };

/** The same page after each step: bare HTML, then styled, then moving, then live. */
function drawWebsite(p, stage, hue, t) {
  const { x, y, w, h } = SCREEN;
  const accent = ['#ff6f59', '#2f8fd8', '#2f9c76'][hue % 3];
  if (stage === 0) {
    p.rect(x, y, w, h, '#204a7a');
    for (let i = 8; i < w; i += 10) p.rect(x + i, y, 1, h, '#2c5b90');
    for (let i = 8; i < h; i += 10) p.rect(x, y + i, w, 1, '#2c5b90');
    p.text('A BLANK PAGE', x + w / 2, y + 30, '#b7d7f2', 'center');
    if (t % 1 < 0.5) p.rect(x + w / 2 + 27, y + 30, 2, 5, '#fffaf0');
    return;
  }
  p.rect(x, y, w, h, '#ffffff');
  if (stage === 1) {
    p.text('WELCOME', x + 4, y + 5, '#1e1519');
    for (let i = 0; i < 3; i++) p.rect(x + 4, y + 14 + i * 4, 70 - i * 13, 1, '#6b6570');
    p.rect(x + 4, y + 28, 30, 18, '#d8d4cf');
    p.line(x + 4, y + 28, x + 33, y + 45, '#a9a4a0');
    for (let i = 0; i < 3; i++) {
      p.rect(x + 4, y + 51 + i * 6, 20 + i * 5, 1, '#2f55d8');
      p.rect(x + 4, y + 53 + i * 6, 20 + i * 5, 1, '#2f55d8');
    }
    return;
  }
  const slide = stage > 2 ? Math.floor(t / 1.4) % 3 : 0;
  p.rect(x, y, w, 10, '#26304f');
  p.rect(x + 4, y + 3, 14, 4, accent);
  for (let i = 0; i < 3; i++) p.rect(x + 100 + i * 15, y + 4, 10, 2, '#a9b4d6');
  p.rect(x, y + 10, w, 34, mixHero(accent, slide));
  p.disc(x + 114, y + 28, 11, '#ffe27a');
  p.poly([[x + 84, y + 44], [x + 106, y + 24], [x + 124, y + 44]], '#26304f');
  p.poly([[x + 104, y + 44], [x + 126, y + 18], [x + w, y + 44]], '#3a4771');
  p.rect(x + 8, y + 17, 48, 4, '#ffffff');
  p.rect(x + 8, y + 24, 34, 2, '#ffffff');
  const pressed = stage > 2 && t % 2.8 > 2.2;
  p.rect(x + 8, y + 31 + (pressed ? 1 : 0), 24, 8, pressed ? '#ffcf3f' : '#ffffff');
  p.rect(x + 12, y + 34 + (pressed ? 1 : 0), 16, 2, '#26304f');
  for (let i = 0; i < 3; i++) {
    const lift = stage > 2 && Math.floor(t * 1.2) % 3 === i ? 2 : 0;
    p.rect(x + 8 + i * 46, y + 49 - lift, 40, 18, '#e8ecf2');
    p.rect(x + 8 + i * 46, y + 49 - lift, 40, 8, [accent, '#ffcf3f', '#5cc7e8'][i]);
    p.rect(x + 12 + i * 46, y + 60 - lift, 26, 2, '#9aa3b8');
  }
  if (stage > 2) {
    for (let i = 0; i < 3; i++) p.rect(x + 66 + i * 5, y + 39, 3, 2, i === slide ? '#ffffff' : '#26304f');
    const cx = x + 26 + Math.round(Math.max(0, Math.cos(t * 2.24)) * 40);
    p.sprite(['k...', 'kk..', 'kkk.', 'kkkk', 'kk..'], { k: '#1e1519' }, cx, y + 35);
  }
  if (stage > 3) {
    p.rect(x + w - 34, y + 13, 30, 11, '#2f9c76');
    p.text('LIVE', x + w - 18, y + 16, '#ffffff', 'center');
  }
}
const mixHero = (accent, slide) => [accent, '#7a5bd0', '#e8933a'][slide];

export const dsm = {
  id: 'dsm', w: 560, pal: 'day', prompt: [314, -82], spawn: 192, shown: { stage: 3 },
  init: () => ({ stage: 0, hue: 0, pop: 0 }),
  label: (s) => ['Write the HTML', 'Add the CSS', 'Add the JavaScript', 'Ship it', 'Build another one'][s.stage],
  boxes: () => [
    ...yearLedges('2019', 14),
    ledge(372, -18, 64), ledge(440, -18, 46), ledge(392, -36, 66), ledge(404, -54, 44),
  ],
  paint(p) {
    tree(p, 146, 0, 46, '#2f8f52', '#5fbf5a');
    for (const x of [192, 298]) p.rect(x, -24, 5, 24, '#39405c');
    p.rect(168, -108, 160, 88, '#39405c');
    p.rect(170, -106, 156, 84, '#f4f1e2');
    for (const [i, color] of ['#ff6f59', '#ffcf3f', '#5fbf5a'].entries()) p.rect(174 + i * 6, -103, 4, 4, color);
    p.rect(196, -103, 122, 4, '#d5d0c0');
    crate(p, 372, 0, 64, 18, 'SKELETON ADMIN');
    crate(p, 440, 0, 46, 18, 'MASTERUI', '#e2ad68');
    crate(p, 392, -18, 66, 18, 'WIND-NOTIFY', '#e2ad68');
    crate(p, 404, -36, 44, 18, 'CASTLE');
    crate(p, 490, 0, 46, 18, 'MAGNIFIER');
    tree(p, 546, 0, 38, '#2f8f52', '#5fbf5a');
    p.big('2019', 14, -32, 4, '#ff6f59', '#b43f36');
  },
  act(s, g) {
    if (s.stage === 4) {
      s.stage = 0;
      s.hue++;
    } else s.stage++;
    s.pop = 1;
    g.sound(s.stage === 4 ? 'win' : 'place');
    if (s.stage === 4) g.burst(248, -100, 46, CONFETTI);
  },
  update(s, dt) {
    s.pop = Math.max(0, s.pop - dt * 5);
  },
  draw(p, s, g) {
    drawWebsite(p, s.stage, s.hue, g.time);
    const tab = ['INDEX.HTML', 'INDEX.HTML', '+ STYLE.CSS', '+ APP.JS', 'HTTPS://'][s.stage];
    p.rect(196, -104, 122, 6, '#d5d0c0');
    p.text(tab, 200, -103, '#39405c');
    if (s.pop > 0) p.rect(SCREEN.x, SCREEN.y + SCREEN.h * (1 - s.pop), SCREEN.w, 2, '#ffcf3f');
  },
};

export const justmovein = {
  id: 'justmovein', w: 480, pal: 'after', prompt: [272, -90], shown: { on: 3, t: 9 },
  init: () => ({ on: 0, t: 0 }),
  label: (s) => ['Turn on the lights', 'Connect the water', 'Get the broadband going', 'Move someone else in'][s.on],
  boxes: () => [...yearLedges('2022', 14), ledge(136, -34, 66), ledge(352, -14, 16), ledge(338, -14, 14)],
  paint(p) {
    const house = (x, w, h, roof, wall, tiles) => {
      p.rect(x, -h, w, h, wall);
      p.poly([[x - 6, -h], [x + w / 2, -h - roof], [x + w + 6, -h]], tiles);
      p.rect(x + w - 22, -h - roof + 2, 9, 16, '#8a4a3a');
    };
    house(398, 62, 44, 26, '#e8c9a0', '#4d6a7c');
    windows(p, 408, -36, 2, 1, 24, 0, 14, 14, '#ffe08a');
    p.rect(424, -18, 12, 18, '#39607a');
    house(226, 94, 52, 30, '#f7ead0', '#c2503c');
    p.rect(266, -24, 15, 24, '#2f7f78');
    p.rect(277, -13, 2, 2, '#ffcf3f');
    p.rect(262, -2, 23, 2, '#c9b48e');
    // Van
    p.rect(136, -36, 46, 30, '#2f7f78');
    p.rect(136, -14, 46, 3, '#ffcf3f');
    p.rect(182, -28, 20, 22, '#2f7f78');
    p.rect(188, -25, 11, 9, '#cfeaf0');
    for (const x of [150, 190]) {
      p.disc(x, -5, 6, '#2a2230');
      p.disc(x, -5, 2, '#cfc6b4');
    }
    crate(p, 338, 0, 14, 14, '');
    crate(p, 352, 0, 16, 14, '');
    crate(p, 344, -14, 14, 12, '');
    p.rect(236, 0, 3, 24, '#6b5560');
    p.rect(236, 24, 70, 3, '#6b5560');
    p.rect(303, 0, 3, 24, '#6b5560');
    p.big('2022', 14, -32, 4, '#2f7f78', '#1d5450');
  },
  act(s, g) {
    s.on = (s.on + 1) % 4;
    s.t = 0;
    g.sound(s.on === 3 ? 'win' : s.on === 0 ? 'place' : 'act');
    if (s.on === 3) g.burst(272, -70, 34, CONFETTI);
  },
  update(s, dt) {
    s.t += dt;
  },
  draw(p, s, g) {
    const lit = s.on > 0;
    for (const x of [234, 292]) {
      p.rect(x, -44, 20, 18, '#ffffff');
      p.rect(x + 2, -42, 16, 14, lit ? '#ffd257' : '#51697a');
      p.rect(x + 9, -42, 2, 14, '#ffffff');
    }
    p.rect(266, -68, 14, 12, '#ffffff');
    p.rect(268, -66, 10, 8, lit ? '#ffd257' : '#51697a');
    if (s.on > 1) {
      const fill = Math.min(1, s.on === 2 ? s.t * 1.5 : 1);
      p.rect(237, 24 - 24 * fill, 1, 24 * fill, '#5cc7e8');
      p.rect(237, 25, 68 * fill, 1, '#5cc7e8');
      p.rect(304, 24 - 24 * fill, 1, 24 * fill, '#5cc7e8');
      for (let i = 0; i < 7; i++) {
        const k = (g.time * 1.6 + i / 7) % 1;
        p.rect(330 + k * 16, -10 - Math.sin(k * Math.PI) * 12, 2, 2, '#8fe0ff');
      }
      p.rect(326, -8, 5, 8, '#39607a');
    }
    if (s.on > 2) {
      const pulse = Math.floor(g.time * 3) % 4;
      for (let i = 0; i < 3; i++) if (pulse > i) p.arc(240, -80, 4 + i * 5, 4 + i * 5, '#fffaf0', 1, 2);
      p.rect(239, -78, 3, 14, '#39405c');
      for (let i = 0; i < 3; i++) {
        const k = (g.time * 0.4 + i / 3) % 1;
        p.disc(304 + k * 8, -86 - k * 18, 2 + k * 3, '#fff8df');
      }
    }
  },
};

export const frontier = {
  id: 'frontier', w: 660, pal: 'savanna', prompt: [284, -46], spawn: 206,
  shown: { racks: 3, crowd: 13 },
  init: () => ({ racks: 1, crowd: 3, load: 0.3, t: 9, scaledIn: false }),
  busy: (s) => s.t < 1.4,
  label: (s) => {
    if (s.t < 1.4) return 'Scaling…';
    if (s.racks < 4) return 'Open the gates to more players';
    return s.scaledIn ? 'Start the day again' : 'Gates closed. Scale back in';
  },
  boxes: () => [...yearLedges('2023', 14), ledge(148, -52, 70)],
  paint(p) {
    p.rect(150, -46, 7, 46, '#6b4034');
    p.rect(208, -46, 7, 46, '#6b4034');
    p.rect(146, -52, 73, 14, '#2f7f68');
    p.text('THE ZOO', 183, -47, '#fffaf0', 'center');
    for (let x = 232; x < 640; x += 14) p.rect(x, -15, 3, 15, '#8a5236');
    p.rect(228, -12, 416, 2, '#a5653f');
    p.rect(228, -6, 416, 2, '#a5653f');
    acacia(p, 336, 0, 66, '#5f7a35', '#8ba047');
    acacia(p, 610, 0, 54, '#5f7a35', '#8ba047');
    p.ellipse(505, 1, 48, 4, '#5fb8c4');
    p.ellipse(498, 0, 30, 2, '#9bdcdc');
    p.big('2023', 14, -32, 4, '#2f7f68', '#1c5447');
  },
  act(s, g) {
    if (s.t < 1.4) return;
    s.t = 0;
    if (s.racks < 4) {
      s.crowd += 5;
      s.load = 0.95;
      g.sound('act');
    } else if (!s.scaledIn) {
      s.scaledIn = true;
      s.crowd = 3;
      g.sound('place');
    } else {
      Object.assign(s, this.init());
      s.t = 0;
      g.sound('place');
    }
  },
  update(s, dt, g) {
    const was = s.t;
    s.t += dt;
    if (was < 1 && s.t >= 1 && s.load > 0.8) {
      s.racks++;
      s.load = 0.35;
      g.sound('place');
    }
    if (s.scaledIn) s.load = Math.max(0.12, s.load - dt * 0.2);
  },
  draw(p, s, g) {
    const t = g.time;
    // Elephant
    const ear = Math.sin(t * 1.7) > 0.4 ? 1 : 0;
    p.rect(258, -32, 40, 22, '#8d95a6');
    p.rect(262, -35, 32, 3, '#8d95a6');
    for (const x of [260, 270, 284, 291]) p.rect(x, -11, 7, 11, x === 270 || x === 284 ? '#767e90' : '#8d95a6');
    p.rect(294, -38, 16, 17, '#8d95a6');
    p.rect(290 - ear, -37, 9 + ear, 14, '#a9b0bf');
    p.rect(304, -33, 2, 2, '#1e1519');
    const trunk = Math.round(Math.sin(t * 1.1) * 3);
    p.rect(308, -30, 5, 10, '#8d95a6');
    p.rect(309 + Math.max(0, trunk), -21, 5, 8, '#8d95a6');
    p.rect(306, -22, 5, 2, '#fffaf0');
    p.rect(255, -30, 3, 10, '#767e90');
    // Giraffe
    const sway = Math.round(Math.sin(t * 0.9));
    p.rect(400, -36, 28, 14, '#f0b14a');
    for (const x of [401, 407, 419, 425]) p.rect(x, -22, 3, 22, x === 407 || x === 419 ? '#cf8f32' : '#f0b14a');
    p.poly([[420, -30], [429, -34], [436 + sway, -70], [430 + sway, -70]], '#f0b14a');
    p.rect(428 + sway, -76, 14, 7, '#f0b14a');
    p.rect(431 + sway, -80, 1, 4, '#8a5236');
    p.rect(434 + sway, -80, 1, 4, '#8a5236');
    p.rect(435 + sway, -74, 2, 2, '#1e1519');
    for (const [x, y] of [[404, -33], [411, -29], [418, -34], [424, -30], [427, -42], [430, -51], [432, -61]]) p.rect(x, y, 4, 4, '#b96a2c');
    // Flamingos
    for (let i = 0; i < 3; i++) {
      const x = 474 + i * 24;
      const dip = Math.sin(t * 0.8 + i * 2.1) > 0.75;
      p.rect(x, -12, 1, 13, '#d9607a');
      p.rect(x - 4, -18, 11, 7, '#ff8fa3');
      p.rect(x - 6, -17, 3, 3, '#ff6f8a');
      if (dip) {
        p.rect(x + 7, -16, 2, 12, '#ff8fa3');
        p.rect(x + 6, -5, 5, 3, '#ff8fa3');
      } else {
        p.rect(x + 6, -28, 2, 12, '#ff8fa3');
        p.rect(x + 6, -30, 5, 3, '#ff8fa3');
        p.rect(x + 10, -29, 2, 3, '#2a2230');
      }
    }
    // Visitors walk in from the right when the gates open.
    for (let i = 0; i < s.crowd; i++) {
      const home = 242 + ((i * 53) % 380);
      const fresh = i >= s.crowd - 5 && s.crowd > 3 && s.t < 2.2;
      const x = fresh ? home + (2.2 - s.t) * 90 : home;
      const hop = !fresh && hash(i + Math.floor(t * 1.3)) > 0.86 ? -2 : 0;
      person(p, x, hop, {
        shirt: ['#ff6f59', '#5cc7e8', '#fffaf0', '#86c98f', '#b48ae0'][i % 5],
        skin: ['#d69a73', '#8d5a3c', '#f0c3a0'][i % 3],
        hair: ['#2a2230', '#8a4a2a', '#e0b05a'][(i * 2) % 3],
      }, t + i, fresh);
    }
    const active = s.scaledIn ? 1 : s.racks;
    for (let i = 0; i < s.racks; i++) {
      const drop = i === s.racks - 1 && s.racks > 1 && s.t < 1.3 && s.load < 0.5 && !s.scaledIn;
      rack(p, 240 + i * 28, 7 + (drop ? Math.round((1.3 - s.t) * 20) : 0), t, s.load, i < active);
    }
    const note = s.scaledIn ? 'COST DOWN 15%' : s.load > 0.8 ? 'LOAD HIGH' : `${active} SERVER${active > 1 ? 'S' : ''} OK`;
    p.text(note, 246 + s.racks * 28, 10, s.load > 0.8 ? '#ff8a6b' : '#ffe9a6');
  },
};

export const freelance = {
  id: 'freelance', w: 460, pal: 'sunset', prompt: [212, -44], shown: { on: true },
  init: () => ({ on: false, t: 0 }),
  label: (s) => (s.on ? 'Switch it back to manual' : 'Connect the phones to the CRM'),
  boxes: () => [...yearLedges('2024', 14), ledge(290, -62, 136)],
  paint(p) {
    p.rect(294, -58, 128, 58, '#3d2a58');
    p.rect(290, -62, 136, 5, '#f2845f');
    p.rect(294, -30, 128, 2, '#2c1d42');
    for (const [x, y] of [[314, -30], [350, -30], [386, -30], [332, 0], [368, 0], [404, 0]]) {
      p.rect(x - 10, y - 10, 22, 2, '#c98e5a');
      p.rect(x - 8, y - 8, 2, 8, '#8a5a4a');
      p.rect(x + 8, y - 8, 2, 8, '#8a5a4a');
      p.rect(x + 3, y - 18, 8, 7, '#1e1430');
    }
    for (const x of [180, 214, 248]) {
      p.rect(x - 9, -38, 18, 38, '#d8402f');
      p.rect(x - 10, -40, 20, 3, '#b02c22');
      p.rect(x - 7, -36, 14, 4, '#fffaf0');
      windows(p, x - 6, -29, 2, 4, 7, 6, 5, 4, '#ffd9a0');
      p.line(x, 0, 214, 22, '#4a2c4a', 2);
    }
    p.rect(198, 17, 34, 14, '#2c1d42');
    p.big('2024', 14, -32, 4, '#ffb85c', '#b8583f');
  },
  act(s, g) {
    s.on = !s.on;
    s.t = 0;
    g.sound(s.on ? 'win' : 'place');
  },
  update(s, dt) {
    s.t += dt;
  },
  draw(p, s, g) {
    const t = g.time;
    for (const [i, x] of [180, 214, 248].entries()) {
      if (!s.on) {
        const shake = Math.sin(t * 3 + i * 2) > 0.1 ? Math.round(Math.sin(t * 50)) : 0;
        if (shake) {
          p.rect(x - 13 + shake, -44, 2, 5, '#fffaf0');
          p.rect(x + 12 + shake, -44, 2, 5, '#fffaf0');
          p.rect(x - 4 + shake, -46, 9, 3, '#fffaf0');
        }
      } else {
        const k = (t * 0.9 + i / 3) % 1;
        p.rect(x + (214 - x) * k - 1, 22 * k - 1, 4, 4, '#ffe27a');
        p.sprite(['....g', '...gg', 'g.gg.', 'ggg..', '.g...'], { g: '#86f2a6' }, x - 2, -48);
      }
    }
    p.text('CRM', 215, 22, s.on ? '#86f2a6' : '#8a6a92', 'center');
    for (const [i, [x, y]] of [[314, -30], [350, -30], [386, -30], [332, 0], [368, 0], [404, 0]].entries()) {
      const calm = s.on || hash(i + Math.floor(t * 2)) > 0.5;
      person(p, x - 2, y - (calm ? 2 : 3), {
        shirt: ['#5cc7e8', '#ffcf3f', '#f2a0b5', '#86c98f', '#fffaf0', '#ff6f59'][i],
        hair: ['#2a2230', '#8a4a2a', '#e0b05a'][i % 3],
      });
      p.rect(x + 4, y - 17, 6, 5, s.on ? '#86f2a6' : calm ? '#5b4a7a' : '#ff8a6b');
      p.rect(x - 10, y - 10, 22, 2, '#c98e5a');
    }
  },
};

export const CAREER = { start, inss, atlantic, wagamama, dsm, justmovein, frontier, freelance };
