// @ts-check
/** Places with several things to look at: a row of big screens, or a row of arcade cabinets. */
import { clamp, hash, pine } from '../kit.js';

const ledge = (x, y, w) => ({ x, y, w, h: 6, oneWay: true });
const initials = (title) => title.split(/\s+/).map((word) => word[0]).join('').slice(0, 4);

// Big screens, one per game. Each cover is 76 x 48 with its corner at (x, y).

const COVERS = {
  stickhero(p, x, y, t) {
    p.rect(x, y, 76, 48, '#f7f5ee');
    for (const [dx, w, h] of [[0, 14, 22], [16, 12, 30], [46, 13, 26], [61, 15, 34]]) {
      p.rect(x + dx, y + 48 - h, w, h, '#dcd8cc');
      for (let k = 4; k < h - 4; k += 6) p.rect(x + dx + 3, y + 48 - h + k, w - 6, 2, '#f7f5ee');
    }
    const swing = Math.sin(t * 1.8);
    const hx = x + 37 + swing * 19;
    const hy = y + 21 - Math.abs(swing) * 5;
    p.line(x + 37, y, hx, hy, '#9b968a');
    const back = Math.cos(t * 1.8) > 0 ? -1 : 1;
    p.poly([[hx, hy + 3], [hx + back * 13, hy + 7 + swing * 2], [hx + back * 10, hy + 13], [hx, hy + 9]], '#1e1519');
    p.disc(hx, hy, 3, '#1e1519');
    p.line(hx, hy + 3, hx, hy + 11, '#1e1519', 2);
    p.line(hx, hy + 11, hx - back * 5, hy + 17, '#1e1519', 2);
    p.line(hx, hy + 11, hx + back * 2, hy + 18, '#1e1519', 2);
  },
  chaosfc(p, x, y, t) {
    for (let i = 0; i < 6; i++) p.rect(x + i * 13, y, Math.min(13, 76 - i * 13), 48, i % 2 ? '#3fae5a' : '#359c50');
    p.rect(x + 37, y, 2, 48, '#d7f5dc');
    p.arc(x + 38, y + 24, 10, 10, '#d7f5dc');
    p.rect(x, y + 14, 4, 20, '#fffaf0');
    p.rect(x + 72, y + 14, 4, 20, '#fffaf0');
    const bounce = (speed, room) => { const k = (t * speed) % (room * 2); return k < room ? k : room * 2 - k; };
    const bx = x + 8 + bounce(37, 60);
    const by = y + 5 + bounce(29, 38);
    for (const [color, side, crown] of [['#ffcf3f', -1, true], ['#5cc7e8', 1, false]]) {
      const px = x + 38 + side * 17 + (bx - x - 38) * 0.35;
      const py = y + 24 + (by - y - 24) * 0.7 + Math.sin(t * 9 + side) * 1;
      p.ellipse(px, py, 6, 7, color);
      p.rect(px - 3, py - 2, 2, 2, '#1e1519');
      p.rect(px + 2, py - 2, 2, 2, '#1e1519');
      if (crown) p.rect(px - 3, py - 10, 7, 3, '#ff6f59');
    }
    p.disc(bx, by, 3, '#ffffff');
    p.rect(bx - 1, by - 1, 2, 2, '#39405c');
  },
  loopvalley(p, x, y, t) {
    p.rect(x, y, 76, 48, '#bfe6dc');
    p.poly([[x, y + 24], [x + 18, y + 6], [x + 36, y + 24]], '#8fb5b0');
    p.poly([[x + 11, y + 13], [x + 18, y + 6], [x + 25, y + 13]], '#ffffff');
    p.poly([[x + 34, y + 24], [x + 56, y + 2], [x + 76, y + 22], [x + 76, y + 26], [x + 34, y + 26]], '#7aa6a4');
    p.rect(x, y + 22, 76, 26, '#7cbf5a');
    p.ellipse(x + 20, y + 24, 19, 5, '#93d069');
    for (let k = 0; k < 24; k++) p.rect(x + 33 + Math.sin(k / 4.4) * 11, y + 24 + k, 6, 1, k % 5 === Math.floor(t * 4) % 5 ? '#bdeaf5' : '#5fb8d8');
    p.rect(x + 8, y + 30, 13, 9, '#fff0d2');
    p.poly([[x + 6, y + 30], [x + 14, y + 23], [x + 23, y + 30]], '#c2503c');
    p.rect(x + 12, y + 33, 4, 4, Math.sin(t) > -0.3 ? '#ffd257' : '#6b8a9a');
    p.poly([[x + 57, y + 42], [x + 59, y + 26], [x + 65, y + 26], [x + 67, y + 42]], '#fff0d2');
    for (let k = 0; k < 4; k++) {
      const a = t * 1.1 + (k * Math.PI) / 2;
      p.line(x + 62, y + 26, x + 62 + Math.cos(a) * 11, y + 26 + Math.sin(a) * 11, '#7a4a35', 2);
    }
  },
  rpgrush(p, x, y, t) {
    p.rect(x, y, 38, 48, '#5c1720');
    p.rect(x + 38, y, 38, 48, '#24583a');
    p.poly([[x, y + 48], [x + 15, y + 18], [x + 22, y + 18], [x + 38, y + 48]], '#2b0d16');
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.7 + i / 6) % 1;
      p.rect(x + 18 + Math.sin(i * 9) * k * 14, y + 18 - k * 16, 2, 2, i % 2 ? '#ffb04a' : '#ff5b45');
    }
    p.poly([[x + 52, y + 34], [x + 52, y + 18], [x + 57, y + 11], [x + 62, y + 18], [x + 62, y + 34]], '#8fb8d8');
    p.rect(x + 46, y + 34, 24, 8, '#3f7a4a');
    p.rect(x + 25, y + 5, 26, 36, '#e0992f');
    p.rect(x + 27, y + 7, 22, 32, '#1d1218');
    p.ellipse(x + 38, y + 19, 8, 8, '#f3e3bd');
    p.rect(x + 34, y + 25, 8, 5, '#f3e3bd');
    const glow = Math.sin(t * 3) > 0 ? '#ff5b45' : '#8a2a2a';
    p.rect(x + 33, y + 18, 4, 4, glow);
    p.rect(x + 40, y + 18, 4, 4, glow);
    for (const dx of [35, 38, 41]) p.rect(x + dx, y + 27, 1, 3, '#1d1218');
    const face = 1 + Math.floor(hash(Math.floor(t * 1.4)) * 6);
    p.rect(x + 56, y + 32, 13, 13, '#fffaf0');
    for (let i = 0; i < face; i++) p.rect(x + 58 + (i % 2) * 6, y + 34 + Math.floor(i / 2) * 4, 2, 2, '#7a1f2b');
  },
};

/** Cover for a game that has no drawing yet. */
function plainCover(p, x, y, t, stall) {
  p.rect(x, y, 76, 48, stall.color);
  for (let i = 0; i < 5; i++) p.rect(x, y + 48 - i * 4 - ((t * 6) % 4), 76, 1, '#fffaf0');
  p.rect(x + 18, y + 16, 40, 13, '#1e1519');
  p.text(initials(stall.title), x + 38, y + 20, '#fffaf0', 'center');
}

/** @param {{stalls?: any[]}} place */
export function screens(place) {
  const stalls = (place.stalls ?? []).map((stall, i) => ({ ...stall, x: 92 + i * 104 }));
  const width = 92 + stalls.length * 104 + 12;
  return {
    w: width, pal: 'night', prompt: null, spawn: 92, stalls, reach: 50,
    boxes: () => stalls.map(({ x }) => ledge(x - 42, -90, 84)),
    paint(p) {
      pine(p, 22, 0, 66, '#164640');
      for (const { x } of stalls) {
        for (const dx of [-30, 26]) p.rect(x + dx, -36, 4, 36, '#3a4f73');
        p.rect(x - 42, -90, 84, 56, '#3a4f73');
        p.rect(x - 34, -29, 68, 3, '#2a3a58');
        pine(p, x + 52, 0, 34 + hash(x) * 22, '#1b544a');
      }
    },
    draw(p, s, g) {
      for (const stall of stalls) {
        const near = Math.abs(g.localX - stall.x) < 50;
        (COVERS[stall.id] ?? plainCover)(p, stall.x - 38, -86, g.time, stall);
        if (!near) continue;
        for (const [dx, dy, w, h] of [[-42, -90, 84, 2], [-42, -36, 84, 2], [-42, -90, 2, 56], [40, -90, 2, 56]]) {
          p.rect(stall.x + dx, dy, w, h, '#ffd257');
        }
      }
    },
  };
}

// Arcade cabinets. Each screen is 24 x 18 and hints at what the project does.

const CABINET_SCREENS = {
  devtitan(p, x, y, t) {
    for (let i = 0; i < 3; i++) {
      p.rect(x + 3, y + 3 + i * 5, 18, 3, '#39405c');
      p.rect(x + 4, y + 4 + i * 5, Math.round(8 + Math.sin(t * 2 + i) * 7), 1, '#ff8a6b');
    }
  },
  neo(p, x, y, t) {
    const down = Math.floor(t * 1.5) % 2;
    p.rect(x, y, 24, 18, '#ffcf3f');
    p.rect(x + 6, y + 6, 14, 8, '#1e1519');
    p.rect(x + 4 + down * 2, y + 4 + down * 2, 14, 8, '#ff6f59');
    p.rect(x + 7 + down * 2, y + 7 + down * 2, 8, 2, '#1e1519');
  },
  devcv(p, x, y, t) {
    p.rect(x + 5, y + 1, 14, 16, '#fffaf0');
    p.rect(x + 7, y + 3, 4, 4, '#5cc7e8');
    const typed = Math.floor(t * 5) % 22;
    for (let i = 0; i < 4; i++) p.rect(x + 7, y + 9 + i * 2, clamp(typed - i * 4, 0, 10 - (i % 2) * 3), 1, '#6b6570');
  },
  invoicio(p, x, y, t) {
    p.text('£', x + 3, y + 3, '#86f2a6');
    p.text(String(120 + (Math.floor(t * 9) % 800)), x + 9, y + 3, '#fffaf0');
    for (let i = 0; i < 3; i++) p.rect(x + 3, y + 11 + i * 2, 18 - i * 4, 1, '#4f7a62');
  },
  'qa-recipe'(p, x, y, t) {
    const step = Math.floor(t * 1.6) % 4;
    for (let i = 0; i < 3; i++) {
      p.rect(x + 3, y + 3 + i * 5, 3, 3, i < step ? '#86f2a6' : '#5b4a7a');
      p.rect(x + 8, y + 4 + i * 5, 12 - i * 2, 1, '#e6dcfb');
    }
  },
  godmode(p, x, y, t) {
    const up = Math.floor(t * 1.4) % 7;
    for (let i = 0; i < 6; i++) {
      if (i < up) p.rect(x + 2 + (i % 3) * 7, y + 11 - Math.floor(i / 3) * 6, 6, 5, i % 2 ? '#ff8fa3' : '#ffc2cd');
    }
  },
  witchcraft(p, x, y, t) {
    const on = Math.floor(t * 2) % 3;
    p.line(x + 5, y + 5, x + 12, y + 12, '#3fb08c');
    p.line(x + 12, y + 12, x + 19, y + 5, '#3fb08c');
    [[4, 4], [11, 11], [18, 4]].forEach(([dx, dy], i) => p.rect(x + dx - 1, y + dy - 1, 5, 5, i === on ? '#fffaf0' : '#7ff0c4'));
  },
};

/** Screen for a project that has no drawing yet. */
function plainScreen(p, x, y, t, stall) {
  p.text(initials(stall.title), x + 12, y + 4, stall.color, 'center');
  p.rect(x + 3, y + 13, 18, 1, '#39405c');
  p.rect(x + 3, y + 13, (t * 7) % 18, 1, '#fffaf0');
}

/** @param {{stalls?: any[]}} place */
export function arcade(place) {
  const stalls = (place.stalls ?? []).map((stall, i) => ({ ...stall, x: 70 + i * 58 }));
  const wide = stalls.length * 58 + 66;
  return {
    w: wide + 48, pal: 'night', prompt: null, spawn: 70, stalls, reach: 29,
    boxes: () => stalls.map(({ x }) => ledge(x - 17, -52, 34)),
    paint(p) {
      p.rect(24, -84, wide, 84, '#1a2a52');
      for (let x = 0; x < wide; x += 10) p.rect(24 + x, -4, 10, 4, (x / 10) % 2 ? '#2c4272' : '#3a5288');
      p.rect(18, -90, wide + 12, 7, '#ff6f59');
      p.rect(18, -83, wide + 12, 2, '#b4503c');
      for (const { x, color } of stalls) {
        p.rect(x - 17, -52, 34, 52, color);
        p.rect(x + 13, -52, 4, 52, '#2a3a66');
        p.rect(x - 14, -50, 25, 5, '#fffaf0');
        p.rect(x - 14, -43, 26, 20, '#0d1730');
        p.rect(x - 17, -21, 34, 6, '#e8ecf2');
        p.rect(x - 11, -24, 2, 4, '#39405c');
        p.rect(x - 12, -26, 4, 3, '#ff5b45');
        p.rect(x, -20, 3, 2, '#ffcf3f');
        p.rect(x + 5, -20, 3, 2, '#5cc7e8');
        p.rect(x - 8, -11, 12, 7, '#0d1730');
      }
    },
    draw(p, s, g) {
      const t = g.time;
      for (const stall of stalls) {
        const { id, x, color } = stall;
        const near = Math.abs(g.localX - x) < 29;
        (CABINET_SCREENS[id] ?? plainScreen)(p, x - 13, -42, t, stall);
        for (let k = 0; k < 5; k++) p.rect(x - 12 + k * 4.6, -48, 2, 1, (Math.floor(t * 4) + k) % 2 || near ? color : '#c9c2b8');
        if (!near) continue;
        for (const dx of [-19, 17]) p.rect(x + dx, -54, 2, 54, '#fffaf0');
        p.rect(x - 19, -54, 38, 2, '#fffaf0');
      }
      for (let i = 0; i < wide / 16; i++) p.rect(24 + i * 16.2, -81, 3, 3, (i + Math.floor(t * 3)) % 3 ? '#ffd257' : '#8a6a3a');
    },
  };
}
