// @ts-check
/** The things I build, after dark, and the pier at the end. */
import { CONFETTI, hash, pine, sign, windows } from '../kit.js';

const ledge = (x, y, w) => ({ x, y, w, h: 6, oneWay: true });

const GAP = { x: 196, w: 150 };
const AGENTS = [
  { color: '#7ff0c4', speed: 0.42 },
  { color: '#ffb04a', speed: 0.3 },
  { color: '#8fb8ff', speed: 0.36 },
];

function drawBot(p, x, y, color, t, busy) {
  const hover = Math.round(Math.sin(t * 4) * (busy ? 1 : 0));
  p.rect(x - 6, y - 14 + hover, 12, 9, '#e8f2ff');
  p.rect(x - 4, y - 12 + hover, 8, 5, '#0d1f37');
  p.rect(x - 3, y - 11 + hover, 2, 2, color);
  p.rect(x + 1, y - 11 + hover, 2, 2, color);
  p.rect(x - 4, y - 5 + hover, 8, 4, color);
  p.rect(x - 1, y - 17 + hover, 1, 3, '#e8f2ff');
  p.rect(x - 2, y - 18 + hover, 3, 2, color);
  if (busy && Math.floor(t * 16) % 2) p.rect(x - 2, y + hover, 4, 3, '#fff1a8');
}

export const terminal = {
  id: 'terminal', w: 480, pal: 'night', prompt: [120, -28], spawn: 150,
  shown: { sent: true, work: [0.9, 0.5, 0.7] },
  hole: GAP,
  init: () => ({ sent: false, done: false, work: [0, 0, 0], merge: 0, push: 0 }),
  busy: (s) => s.sent && !s.done,
  label: (s) => (s.done ? 'Tear it down and go again' : s.sent ? 'Three agents, three worktrees…' : 'Send three agents to build a bridge'),
  boxes: () => [],
  walls: (s) => (s.done ? [] : [
    { x: GAP.x, y: -300, w: 4, h: 300 },
    { x: GAP.x + GAP.w - 4, y: -300, w: 4, h: 300 },
  ]),
  paint(p) {
    pine(p, 30, 0, 62, '#164640');
    pine(p, 54, 0, 44, '#1b544a');
    pine(p, 438, 0, 70, '#164640');
    pine(p, 462, 0, 48, '#1b544a');
    sign(p, 372, 0, 'FEATHER YARD', '#7ff0c4', '#0d1f37', '#27395a');
    p.rect(GAP.x - 6, -6, 6, 6, '#8fb0c9');
    p.rect(GAP.x + GAP.w, -6, 6, 6, '#8fb0c9');
  },
  act(s, g) {
    if (s.done) {
      if (g.localX > GAP.x - 8 && g.localX < GAP.x + GAP.w + 8) return;
      Object.assign(s, this.init());
      g.sound('place');
    } else if (!s.sent) {
      s.sent = true;
      g.sound('act');
    }
  },
  update(s, dt, g) {
    // Lean on the edge and the agents take the hint.
    const leaning = g.player.blocked !== 0 && Math.abs(g.localX - GAP.x - GAP.w / 2) < GAP.w / 2 + 12;
    s.push = leaning ? s.push + dt : 0;
    if (s.push > 0.35 && !s.sent) this.act(s, g);
    if (!s.sent || s.done) return;
    s.work = s.work.map((w, i) => {
      const next = Math.min(1, w + AGENTS[i].speed * dt);
      if (Math.floor(w * 5) !== Math.floor(next * 5)) g.sound('place');
      return next;
    });
    if (s.work.every((w) => w >= 1)) {
      s.merge += dt * 1.6;
      if (s.merge >= 1) {
        s.done = true;
        g.sound('win');
        g.burst(GAP.x + GAP.w / 2, -10, 30, AGENTS.map((a) => a.color));
      }
    }
  },
  draw(p, s, g) {
    const t = g.time;
    const third = GAP.w / 3;
    AGENTS.forEach((agent, i) => {
      const left = GAP.x + i * third;
      const planks = Math.floor(s.work[i] * 5);
      for (let k = 0; k < planks; k++) {
        p.rect(left + k * 10, 0, 9, 4, s.done ? '#c9965a' : agent.color);
        if (s.done) p.rect(left + k * 10, 4, 9, 2, '#8a5d3a');
      }
      const home = 96 + i * 24;
      const site = left + Math.min(4, s.work[i] * 5) * 10 + 5;
      const busy = s.sent && !s.done;
      drawBot(p, busy ? site : home, busy ? -6 : 0, agent.color, t + i, busy);
    });
    if (s.done) {
      p.rect(GAP.x, -12, GAP.w, 1, '#8fb0c9');
      for (let i = 0; i <= 6; i++) p.rect(GAP.x + (i * (GAP.w - 2)) / 6, -12, 2, 12, '#8fb0c9');
    }
    // The branch graph, one line per agent
    if (s.sent) {
      const x0 = GAP.x - 14;
      const x1 = GAP.x + GAP.w + 14;
      const base = -58;
      p.rect(x0, base, x1 - x0, 2, '#4a6c8f');
      AGENTS.forEach((agent, i) => {
        const y = base - 10 - i * 9;
        const end = x0 + 16 + (x1 - x0 - 46) * s.work[i];
        p.line(x0 + 4, base, x0 + 12, y, agent.color, 2);
        p.rect(x0 + 12, y, end - x0 - 12, 2, agent.color);
        for (let k = 1; k <= 4; k++) {
          const cx = x0 + 16 + ((x1 - x0 - 46) * k) / 4.5;
          if (cx < end) p.rect(cx - 1, y - 1, 4, 4, '#e8f2ff');
        }
        if (s.work[i] >= 1) p.line(end, y, x1 - 10, base, agent.color, 2);
      });
      p.disc(x1 - 8, base + 1, s.done ? 5 : 3, s.done ? '#7ff0c4' : '#4a6c8f');
      p.text(s.done ? 'MERGED' : 'MAIN', x1, base - 1, s.done ? '#7ff0c4' : '#8fb0c9');
    }
  },
};

export const CELL = 16;
const YARD = { x: 112, cols: 21, rows: 7 };
const FEATHER = { x: YARD.x + 13.5 * CELL, y: -106 };
export const KINDS = ['block', 'spring', 'lamp'];
const FIRST_BLOCKS = { '3,0': 'block', '4,0': 'block', '4,1': 'block', '7,0': 'spring', '19,0': 'lamp' };

/** A finished little level, for the plain page. */
const SAMPLE_LEVEL = {
  ...Object.fromEntries(['3,0', '4,0', '5,0', '6,0', '4,1', '5,1', '6,1', '5,2', '6,2', '10,3', '11,3', '12,3', '14,4', '15,4', '16,4']
    .map((cell) => [cell, 'block'])),
  '8,0': 'spring', '18,0': 'lamp', '2,0': 'lamp',
};

function drawBlock(p, x, y, kind, t) {
  if (kind === 'block') {
    p.rect(x, y, CELL, CELL, '#5fa8e8');
    p.rect(x, y, CELL, 4, '#a5d4fb');
    p.rect(x + CELL - 4, y + 4, 4, CELL - 4, '#3d7fc0');
  } else if (kind === 'spring') {
    const squash = Math.sin(t * 5) > 0.6 ? 1 : 0;
    p.rect(x + 1, y + squash, CELL - 2, 4, '#ff8a6b');
    p.rect(x + 3, y + 5, CELL - 6, 2, '#ffd0b8');
    p.rect(x + 3, y + 9, CELL - 6, 2, '#ffd0b8');
    p.rect(x, y + 12, CELL, 4, '#b4503c');
  } else {
    p.disc(x + 8, y + 6, 13, '#2a4763');
    p.disc(x + 8, y + 6, 5, '#fff1a8');
    p.rect(x + 6, y + 10, 5, 2, '#e0a94a');
    p.rect(x + 5, y + 12, 7, 4, '#4a6c8f');
  }
}

export const engine = {
  id: 'engine', w: 600, pal: 'night', prompt: null, spawn: 144,
  shown: { blocks: SAMPLE_LEVEL }, cells: YARD,
  init: (saved) => ({ blocks: { ...(saved ?? FIRST_BLOCKS) }, kind: 'block', won: false, hover: null }),
  label: () => 'Place a block',
  boxes: () => [],
  walls: (s) => Object.entries(s.blocks).flatMap(([key, kind]) => {
    if (kind === 'lamp') return [];
    const [col, row] = key.split(',').map(Number);
    return [{ x: YARD.x + col * CELL, y: -(row + 1) * CELL, w: CELL, h: CELL, bounce: kind === 'spring' }];
  }),
  cellAt(x, y) {
    const col = Math.floor((x - YARD.x) / CELL);
    const row = Math.floor(-y / CELL);
    return col >= 0 && col < YARD.cols && row >= 0 && row < YARD.rows ? [col, row] : null;
  },
  /** Would this cell trap the player inside a block? */
  onPlayer(g, [col, row]) {
    const x = YARD.x + col * CELL;
    const y = -(row + 1) * CELL;
    return g.localX + 5 > x && g.localX - 5 < x + CELL && g.player.y > y + 1 && g.player.y - 22 < y + CELL;
  },
  toggle(s, g, cell, onlyAdd = false) {
    const key = cell.join(',');
    if (s.blocks[key]) {
      if (onlyAdd) return false;
      delete s.blocks[key];
    } else {
      if (s.kind !== 'lamp' && this.onPlayer(g, cell)) return false;
      s.blocks[key] = s.kind;
    }
    g.sound('place');
    g.save();
    return true;
  },
  /** On the ground, build in front. In the air, build underfoot. */
  act(s, g) {
    const { player } = g;
    const ahead = [g.localX + g.pose.face * 15, player.y - 4];
    if (!player.grounded) {
      // The highest cell that is completely below your feet
      const row = Math.floor(-player.y / CELL) - 1;
      const cell = row >= 0 && this.cellAt(g.localX, -row * CELL - 1);
      if (cell) this.toggle(s, g, cell, true);
      return;
    }
    for (let up = 0; up < 3; up++) {
      const cell = this.cellAt(ahead[0], ahead[1] - up * CELL);
      if (cell && this.toggle(s, g, cell, true)) return;
    }
  },
  tap(s, g, x, y) {
    const cell = this.cellAt(x, y);
    if (!cell) return false;
    this.toggle(s, g, cell);
    return true;
  },
  hover(s, x, y) {
    s.hover = this.cellAt(x, y);
  },
  update(s, dt, g) {
    if (!s.won && Math.abs(g.localX - FEATHER.x) < 12 && g.player.y - 22 < FEATHER.y + 10 && g.player.y > FEATHER.y - 8) {
      s.won = true;
      g.sound('win');
      g.burst(FEATHER.x, FEATHER.y, 60, CONFETTI);
    }
  },
  paint(p) {
    // Three isometric cubes, the way an engine would show them
    const cube = (x, y, r, top, left, right) => {
      p.poly([[x, y - r], [x + r, y - r / 2], [x, y], [x - r, y - r / 2]], top);
      p.poly([[x - r, y - r / 2], [x, y], [x, y + r], [x - r, y + r / 2]], left);
      p.poly([[x + r, y - r / 2], [x, y], [x, y + r], [x + r, y + r / 2]], right);
    };
    cube(36, -16, 16, '#a5d4fb', '#5fa8e8', '#3d7fc0');
    cube(68, -16, 16, '#ffd0b8', '#ff8a6b', '#b4503c');
    cube(52, -40, 16, '#c8f7e2', '#7ff0c4', '#3fb08c');
    pine(p, 490, 0, 54, '#164640');
    pine(p, 520, 0, 76, '#1b544a');
    pine(p, 552, 0, 48, '#164640');
  },
  draw(p, s, g) {
    for (let c = 0; c <= YARD.cols; c++) {
      for (let r = 0; r <= YARD.rows; r++) p.rect(YARD.x + c * CELL, -r * CELL, 1, 1, '#6a94b8');
    }
    for (const [key, kind] of Object.entries(s.blocks)) {
      const [col, row] = key.split(',').map(Number);
      drawBlock(p, YARD.x + col * CELL, -(row + 1) * CELL, kind, g.time);
    }
    if (s.hover) {
      const x = YARD.x + s.hover[0] * CELL;
      const y = -(s.hover[1] + 1) * CELL;
      for (const [dx, dy, w, h] of [[0, 0, CELL, 1], [0, CELL - 1, CELL, 1], [0, 0, 1, CELL], [CELL - 1, 0, 1, CELL]]) {
        p.rect(x + dx, y + dy, w, h, '#fffaf0');
      }
    }
    const bob = Math.round(Math.sin(g.time * 2.4) * 2);
    if (!s.won) drawFeather(p, FEATHER.x, FEATHER.y + bob);
    else drawFeather(p, 52, -78 + bob);
  },
};

function drawFeather(p, x, y) {
  p.poly([[x - 8, y + 9], [x - 5, y - 4], [x + 4, y - 11], [x + 9, y - 10], [x + 7, y], [x, y + 6]], '#ffd257');
  p.poly([[x - 8, y + 9], [x - 2, y + 4], [x + 7, y], [x, y + 6]], '#e0992f');
  p.line(x - 10, y + 12, x + 5, y - 7, '#fffaf0');
}

export const realm = {
  id: 'realm', w: 540, pal: 'realm', prompt: [366, -96], spawn: 330,
  init: () => ({ fire: 0 }),
  busy: (s) => s.fire > 0,
  label: (s) => (s.fire > 0 ? 'Stand back' : 'Wake the dragon'),
  boxes: () => [ledge(372, -80, 74)],
  paint(p) {
    p.poly([[120, 0], [168, -20], [210, -30], [318, -30], [350, -14], [372, 0]], '#141c30');
    p.poly([[150, 0], [190, -18], [240, -24], [300, -20], [336, 0]], '#1d2b44');
    const tower = (x, w, h, roof, wall) => {
      p.rect(x, -h, w, h - 24, wall);
      p.poly([[x - 3, -h], [x + w / 2, -h - roof], [x + w + 3, -h]], '#5e1c5a');
      p.rect(x + w / 2 - 2, -h + 7, 4, 7, '#f0a93a');
    };
    tower(196, 18, 66, 18, '#a8318c');
    tower(300, 18, 72, 20, '#a8318c');
    tower(244, 26, 92, 24, '#cf459f');
    p.rect(206, -54, 104, 32, '#cf459f');
    for (let i = 0; i < 9; i++) p.rect(206 + i * 12, -59, 7, 6, '#cf459f');
    p.rect(250, -42, 15, 20, '#5e1c5a');
    for (let i = 0; i < 9; i++) p.rect(252 - i * 1.5, -22 + i * 2.6, 12 + i, 1, '#e8d8c8');
    p.rect(252, -40, 11, 18, '#f0a93a');
    windows(p, 216, -46, 2, 1, 14, 0, 4, 7, '#f0a93a');
    windows(p, 276, -46, 2, 1, 14, 0, 4, 7, '#f0a93a');
    // Portal
    p.rect(374, -78, 70, 78, '#2b6a6e');
    for (let i = 0; i < 7; i++) {
      p.rect(374, -78 + i * 11, 12, 9, i % 2 ? '#347d80' : '#225a60');
      p.rect(432, -78 + i * 11, 12, 9, i % 2 ? '#225a60' : '#347d80');
      p.rect(378, -75 + i * 11, 3, 3, '#7ffbe6');
      p.rect(437, -75 + i * 11, 3, 3, '#7ffbe6');
    }
    p.rect(368, -4, 82, 4, '#347d80');
    p.ellipse(409, -34, 22, 32, '#0a3b44');
    p.rect(387, -34, 44, 34, '#0a3b44');
    for (const x of [344, 474]) {
      p.rect(x - 2, -18, 4, 18, '#0a2730');
      p.rect(x - 6, -22, 12, 4, '#347d80');
    }
    pine(p, 34, 0, 80, '#173f48');
    pine(p, 62, 0, 56, '#1f5058');
    pine(p, 96, 0, 70, '#173f48');
    pine(p, 510, 0, 84, '#173f48');
  },
  act(s, g) {
    if (s.fire > 0) return;
    s.fire = 2.2;
    g.sound('hurt');
    g.shake(0.4);
  },
  update(s, dt, g) {
    if (s.fire <= 0) return;
    s.fire -= dt;
    if (s.fire > 0.7) {
      for (let i = 0; i < 3; i++) {
        g.spark(372, -100, -110 - Math.random() * 90, 10 + Math.random() * 46, 0.7, ['#ffe27a', '#f0a93a', '#ff5b45'][i], 2 + i);
      }
    }
  },
  draw(p, s, g) {
    const t = g.time;
    for (let i = 5; i > 0; i--) {
      const wobble = Math.sin(t * 2.4 + i) * 2;
      p.ellipse(409 + wobble, -32, i * 4, i * 5.6, ['#eafffa', '#7ffbe6', '#2fd0c0', '#1f9c98', '#15707a'][i - 1]);
    }
    for (let i = 0; i < 10; i++) {
      const a = t * 1.8 + i * 0.63;
      const r = 4 + ((i * 7 + t * 8) % 18);
      p.rect(409 + Math.cos(a) * r, -32 + Math.sin(a) * r * 1.4, 2, 2, '#eafffa');
    }
    // Dragon, asleep on the portal until you poke it
    const awake = s.fire > 0;
    const breath = Math.round(Math.sin(t * (awake ? 9 : 1.6)) * 1.2);
    const [hide, belly, wing] = ['#3f8f8e', '#8fd9c4', '#2a6d72'];
    const lift = awake ? 14 : 0;
    p.poly([[414, -88], [430, -108 - lift], [456, -122 - lift], [450, -104], [462, -98], [444, -92], [446, -82]], wing);
    p.ellipse(418, -84 + breath, 20, 9, hide);
    p.rect(404, -80, 24, 4, belly);
    p.line(434, -82, 454, -72, hide, 4);
    p.line(454, -72, 458, -58, hide, 2);
    const hx = awake ? 376 : 384;
    const hy = awake ? -106 : -84;
    p.line(404, -88, hx + 8, hy + 2, hide, 6);
    p.rect(hx - 4, hy - 4, 16, 8, hide);
    p.rect(hx - 8, hy - 1, 6, 5, hide);
    p.poly([[hx + 8, hy - 4], [hx + 16, hy - 12], [hx + 13, hy - 2]], '#f0a93a');
    p.rect(hx, hy - 2, 3, awake ? 2 : 1, '#f0a93a');
    if (awake) p.rect(hx - 9, hy + 5, 8, 2, hide);
    else {
      const z = (t * 0.5) % 1;
      p.text('Z', hx - 10 - z * 6, hy - 10 - z * 12, '#7ffbe6');
    }
    for (const x of [344, 474]) {
      const tall = awake ? 12 : 6;
      const f = Math.floor(t * 9 + x) % 2;
      p.poly([[x - 5, -22], [x - 1 + f, -24 - tall], [x + 5, -22]], '#f0a93a');
      p.poly([[x - 3, -22], [x + f, -23 - tall * 0.5], [x + 3, -22]], '#ffe27a');
    }
  },
};

const HUTS = [['#ff6f59', '#fffaf0'], ['#ffcf3f', '#3a6490'], ['#5cc7e8', '#fffaf0']];

export const pier = {
  id: 'pier', w: 600, pal: 'dawn', bareGround: true, prompt: [470, -34], spawn: 330,
  init: () => ({ show: 0, next: 0 }),
  busy: (s) => s.show > 0,
  label: (s) => (s.show > 0 ? 'Good morning' : 'Light the fireworks'),
  boxes: () => HUTS.map((_, i) => ({ ...ledge(38 + i * 44, -26, 34), bare: true })),
  paint(p) {
    p.rect(180, 2, 420, 34, '#2c6b95');
    p.rect(180, 0, 420, 3, '#8fbcd0');
    p.poly([[0, 0], [206, 0], [244, 36], [0, 36]], '#c08d5e');
    p.rect(0, 0, 206, 5, '#e2bd7f');
    for (let i = 0; i < 30; i++) p.rect(hash(i) * 190, 8 + hash(i * 3) * 22, 3, 2, '#a8774d');
    HUTS.forEach(([wall, stripe], i) => {
      const x = 38 + i * 44;
      p.rect(x, -26, 34, 26, wall);
      for (let k = 0; k < 4; k++) p.rect(x + 4 + k * 9, -26, 4, 26, stripe);
      p.poly([[x - 3, -26], [x + 17, -44], [x + 37, -26]], '#3a4d6e');
      p.rect(x + 11, -18, 12, 18, '#3a4d6e');
      p.rect(x + 19, -9, 2, 2, '#ffd39a');
    });
    // Deck and legs
    for (let x = 196; x < 560; x += 46) {
      p.rect(x, 0, 5, 36, '#5a4450');
      p.line(x + 4, 6, x + 46, 28, '#6d5460', 2);
    }
    p.rect(186, 0, 372, 5, '#a9785a');
    p.rect(186, 5, 372, 2, '#7d5648');
    for (let x = 190; x < 556; x += 12) p.rect(x, 0, 1, 5, '#8a6150');
    for (let x = 210; x < 556; x += 34) p.rect(x, -14, 2, 14, '#fffaf0');
    p.rect(210, -14, 342, 2, '#fffaf0');
    // Pavilion at the far end, and a bench
    p.rect(404, -8, 34, 3, '#3a4d6e');
    p.rect(404, -18, 34, 3, '#3a4d6e');
    for (const x of [406, 433]) p.rect(x, -18, 3, 18, '#3a4d6e');
    p.rect(466, -14, 3, 14, '#3a4d6e');
    p.poly([[456, -14], [480, -24], [482, -19], [459, -10]], '#ffd39a');
    p.rect(512, -40, 4, 40, '#3a4d6e');
  },
  act(s, g) {
    if (s.show > 0) return;
    s.show = 4.5;
    s.next = 0;
    g.sound('act');
  },
  update(s, dt, g) {
    if (s.show <= 0) return;
    s.show -= dt;
    s.next -= dt;
    if (s.next <= 0 && s.show > 0.4) {
      s.next = 0.42;
      const x = 300 + Math.random() * 240;
      g.burst(x, -70 - Math.random() * 40, 34, [CONFETTI[Math.floor(Math.random() * 5)], '#fffaf0'], 1.5);
      g.sound(Math.random() > 0.5 ? 'zap' : 'bounce');
    }
  },
  draw(p, s, g) {
    const t = g.time;
    for (let i = 0; i < 10; i++) p.rect(250 + ((i * 41 + t * 5) % 340), 10 + (i % 4) * 5, 12 - (i % 3) * 3, 1, '#7fb2c9');
    const flap = Math.round(Math.sin(t * 5));
    p.rect(516, -40, 16, 9, '#ff6f59');
    p.rect(532, -39 + flap, 5, 7, '#ff6f59');
    for (let i = 0; i < 3; i++) {
      const x = 260 + ((t * (12 + i * 4) + i * 120) % 300);
      const y = -84 - i * 11 + Math.sin(t + i) * 4;
      const up = Math.sin(t * 7 + i) > 0 ? -2 : 1;
      p.rect(x, y, 3, 2, '#fffaf0');
      p.rect(x - 4, y + up, 4, 1, '#fffaf0');
      p.rect(x + 3, y + up, 4, 1, '#fffaf0');
    }
  },
};

export const WORKSHOP = { terminal, engine, realm, pier };
