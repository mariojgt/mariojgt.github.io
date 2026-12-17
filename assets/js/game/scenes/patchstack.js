// @ts-check
/** Patchstack: first on the wall, then in the control room. */
import { clamp, hash, person, windows } from '../kit.js';
import { yearLedges } from './career.js';

const SITES = [96, 152, 208, 264, 320];
const DOME = { x: 224, y: 0, rx: 176, ry: 92 };
const BY_HAND = 6;
const TOTAL = 22;

/** A website you can stand on: title bar, three dots, some content. */
function drawSite(p, x, i, hurt, t) {
  const glitch = hurt > 0 && Math.floor(t * 16) % 2 ? 2 : 0;
  const body = hurt > 0 ? '#ff4f6d' : ['#f4f1e2', '#e3eefc', '#fdeadb', '#e6f6e4', '#f1e6fb'][i];
  const color = ['#ff8a6b', '#4f8fe0', '#e8933a', '#3f9c76', '#8a63d0'][i];
  p.rect(x - 21 + glitch, -34, 42, 34, body);
  p.rect(x - 21 + glitch, -34, 42, 7, '#2a2d5c');
  for (let k = 0; k < 3; k++) p.rect(x - 18 + k * 4, -32, 2, 2, ['#ff6f59', '#ffcf3f', '#86f2a6'][k]);
  p.rect(x - 17 + glitch, -24, 34, 9, color);
  p.rect(x - 17, -12, 14, 2, '#8d90b5');
  p.rect(x - 17, -8, 10, 2, '#8d90b5');
  p.rect(x + 4, -12, 13, 8, color);
}

function drawBug(p, bug, t) {
  const x = Math.round(bug.x);
  const y = Math.round(bug.y);
  const kick = Math.floor(t * 12 + bug.seed * 9) % 2;
  for (const dx of [-4, 0, 4]) {
    p.rect(x + dx - kick, y + 3, 1, 3, '#ff9db0');
    p.rect(x + dx + kick, y - 6, 1, 3, '#ff9db0');
  }
  p.rect(x - 5, y - 3, 11, 6, '#ff3d68');
  p.rect(x - 4, y - 4, 9, 8, '#ff3d68');
  p.rect(x - 7, y - 2, 3, 4, '#b01f49');
  p.rect(x - 7, y - 1, 1, 1, '#ffffff');
  p.rect(x + 1, y - 4, 1, 8, '#b01f49');
}

export const patchstack = {
  id: 'patchstack', w: 620, pal: 'dusk', prompt: [420, -106], spawn: 236, shown: { shield: 1 },
  init: () => ({ wave: false, t: 0, sent: 0, stopped: 0, leaked: 0, bugs: [], shield: 0, flash: 0, hurt: [0, 0, 0, 0, 0], done: false }),
  busy: (s) => s.wave,
  label: (s) => {
    const left = Math.max(1, BY_HAND - s.stopped);
    if (s.wave) return s.shield > 0 ? 'The patch is live. Every site is covered' : `Hit ${left} bug${left > 1 ? 's' : ''}, or jump into them`;
    return s.done ? 'Run another attack' : 'Start the attack';
  },
  boxes: () => SITES.map((x) => ({ x: x - 21, y: -34, w: 42, h: 6, oneWay: true })),
  paint(p) {
    // Watchtower
    p.poly([[404, 0], [410, -74], [430, -74], [436, 0]], '#4b4580');
    p.rect(400, -84, 40, 12, '#5d5699');
    p.rect(400, -89, 8, 6, '#5d5699');
    p.rect(416, -89, 8, 6, '#5d5699');
    p.rect(432, -89, 8, 6, '#5d5699');
    p.rect(417, -62, 7, 11, '#b9ee4e');
    p.rect(414, -20, 13, 20, '#211f47');
    for (let i = 0; i < 4; i++) p.rect(456 + i * 34, -12 - (i % 2) * 5, 28, 12 + (i % 2) * 5, '#3f3a70');
    // Pipelines under the sites
    for (let lane = 0; lane < 3; lane++) p.rect(60, 8 + lane * 7, 520, 4, '#211f47');
    p.text('KAFKA', 30, 14, '#8f88c9');
  },
  act(s, g) {
    if (s.wave) return;
    Object.assign(s, this.init(), { wave: true });
    g.sound('act');
  },
  stop(s, g, bug) {
    bug.gone = true;
    s.stopped++;
    g.sound('zap');
    g.burst(bug.x, bug.y, 7, ['#b9ee4e', '#ff3d68', '#fffaf0']);
    if (s.stopped === BY_HAND && s.shield === 0) {
      s.shield = 0.01;
      g.sound('win');
      g.shake(0.25);
    }
  },
  tap(s, g, x, y) {
    const bug = s.bugs.find((b) => Math.hypot(b.x - x, b.y - y) < 18);
    if (bug) this.stop(s, g, bug);
    return Boolean(bug);
  },
  update(s, dt, g) {
    s.flash = Math.max(0, s.flash - dt * 3);
    s.hurt = s.hurt.map((h) => Math.max(0, h - dt));
    if (!s.wave) return;
    s.t += dt;
    if (s.shield > 0) s.shield = Math.min(1, s.shield + dt * 1.6);
    const due = s.shield > 0 ? s.t * 3.4 : s.t * 0.85;
    if (s.sent < TOTAL && s.sent < (s.shield > 0 ? s.base + (s.t - s.since) * 4 : due)) {
      const seed = hash(s.sent * 3.7 + 1);
      const site = Math.floor(hash(s.sent * 5.3) * SITES.length);
      s.bugs.push({ x: 500 + seed * 60, y: -30 - hash(s.sent * 2.1) * 70, site, seed, age: 0, gone: false });
      s.sent++;
    }
    if (s.shield > 0 && s.since === undefined) {
      s.since = s.t;
      s.base = s.sent;
    }
    for (const bug of s.bugs) {
      bug.age += dt;
      const [tx, ty] = [SITES[bug.site], -20];
      const d = Math.hypot(tx - bug.x, ty - bug.y) || 1;
      const speed = s.shield > 0 ? 130 : 46;
      bug.x += ((tx - bug.x) / d) * speed * dt;
      bug.y += ((ty - bug.y) / d) * speed * dt + Math.sin(bug.age * 6 + bug.seed * 9) * 0.5;
      const inside = ((bug.x - DOME.x) / DOME.rx) ** 2 + (bug.y / DOME.ry) ** 2 < 1;
      if (s.shield >= 1 && inside) {
        s.flash = 1;
        this.stop(s, g, bug);
      } else if (Math.abs(g.localX - bug.x) < 11 && bug.y > g.player.y - 28 && bug.y < g.player.y + 5) {
        this.stop(s, g, bug);
      } else if (d < 12) {
        bug.gone = true;
        s.leaked++;
        s.hurt[bug.site] = 1.6;
        g.sound('hurt');
        // A leak still teaches the wall something, so nobody gets stuck here.
        if (s.stopped < BY_HAND) s.stopped++;
        if (s.stopped === BY_HAND && s.shield === 0) s.shield = 0.01;
      }
    }
    s.bugs = s.bugs.filter((bug) => !bug.gone);
    if (s.sent >= TOTAL && s.bugs.length === 0) {
      s.wave = false;
      s.done = true;
      g.burst(DOME.x, -80, 50, ['#b9ee4e', '#fffaf0', '#86f2a6']);
      g.sound('win');
    }
  },
  draw(p, s, g) {
    const t = g.time;
    SITES.forEach((x, i) => drawSite(p, x, i, s.hurt[i], t));
    const busy = s.wave ? 2.4 : 1;
    for (let lane = 0; lane < 3; lane++) {
      for (let i = 0; i < 13; i++) {
        const x = 60 + ((i * 40 + t * (46 + lane * 17) * busy + lane * 13) % 516);
        p.rect(x, 9 + lane * 7, 5, 2, s.wave && i % 4 === 0 ? '#ff6b87' : '#b9ee4e');
      }
    }
    if (s.shield > 0) {
      const k = s.shield;
      const color = s.flash > 0.4 ? '#fffaf0' : '#b9ee4e';
      p.arc(DOME.x, 0, DOME.rx * k, DOME.ry * k, color, 3, 2);
      if (s.flash > 0) p.arc(DOME.x, 0, DOME.rx * k - 4, DOME.ry * k - 4, '#7fb03a', 5, 2);
    }
    person(p, 420, -84, { shirt: '#b9ee4e', hair: '#2a2230' });
    for (const bug of s.bugs) drawBug(p, bug, t);
    if (s.wave || s.done) {
      p.rect(452, -52, 92, 26, '#211f47');
      p.text(`STOPPED ${String(s.stopped).padStart(2, '0')}`, 458, -48, '#b9ee4e');
      p.text(`LEAKED  ${String(s.leaked).padStart(2, '0')}`, 458, -39, s.leaked ? '#ff6b87' : '#8f88c9');
      p.rect(496, -26, 3, 26, '#211f47');
    }
  },
};

const BELT = { from: 196, gate: 316, to: 440, y: -18 };

export const lead = {
  id: 'lead', w: 560, pal: 'evening', prompt: [172, -46], spawn: 226,
  shown: {
    passed: 8, blocked: 3,
    items: [{ x: 250, y: -18, ok: true }, { x: 290, y: -18, ok: false }, { x: 380, y: -18, ok: true, seen: true }],
  },
  init: () => ({ items: [], next: 0, passed: 0, blocked: 0, scan: 0, ok: true }),
  label: () => 'Run the evals',
  boxes: () => [...yearLedges('2025', 14), ledgeAt(134, -92, 350)],
  paint(p) {
    p.rect(138, -86, 342, 86, '#22285a');
    p.rect(134, -92, 350, 6, '#4c569c');
    for (const x of [138, 476]) p.rect(x, -86, 4, 86, '#4c569c');
    p.rect(138, -3, 342, 3, '#2f3872');
    // Monitors
    p.rect(206, -80, 92, 34, '#4c569c');
    p.rect(208, -78, 88, 30, '#0d1130');
    p.rect(338, -80, 72, 34, '#4c569c');
    p.rect(340, -78, 68, 30, '#0d1130');
    // Belt
    p.rect(BELT.from - 6, BELT.y, 110, 5, '#8a92c8');
    p.rect(BELT.gate + 14, BELT.y, 116, 5, '#8a92c8');
    for (let x = BELT.from; x < BELT.to; x += 26) {
      if (Math.abs(x - BELT.gate) < 20) continue;
      p.rect(x, BELT.y + 5, 3, 13, '#4c569c');
    }
    // Reject bin, below the surface
    p.rect(300, 0, 2, 31, '#4c569c');
    p.rect(332, 0, 2, 31, '#4c569c');
    p.rect(300, 30, 34, 2, '#4c569c');
    windows(p, 494, -40, 2, 2, 16, 18, 11, 12, '#ffd98a');
    p.big('2025', 14, -32, 4, '#b9ee4e', '#6d9a2f');
  },
  act(s, g) {
    if (s.items.length > 5) return;
    for (let i = 0; i < 3; i++) {
      s.items.push({ x: BELT.from - i * 24, y: BELT.y, ok: hash(s.next * 4.21 + 2) > 0.36, seen: false, vy: 0 });
      s.next++;
    }
    g.sound('act');
  },
  update(s, dt, g) {
    s.scan = Math.max(0, s.scan - dt * 2.5);
    for (const item of s.items) {
      if (item.seen && !item.ok) {
        item.vy += 500 * dt;
        item.y += item.vy * dt;
      } else item.x += 52 * dt;
      if (!item.seen && item.x >= BELT.gate) {
        item.seen = true;
        s.scan = 1;
        s.ok = item.ok;
        item.ok ? s.passed++ : s.blocked++;
        g.sound(item.ok ? 'tag' : 'hurt');
      }
    }
    s.items = s.items.filter((item) => item.x < BELT.to && item.y < 26);
  },
  draw(p, s, g) {
    const t = g.time;
    // This graph is real: it plots how long this page takes to make each frame.
    p.text('FRAME MS', 211, -76, '#8f9ad8');
    const frames = g.frames;
    let worst = 0.5;
    for (const ms of frames) worst = Math.max(worst, ms);
    p.text(worst.toFixed(1), 280, -76, '#b9ee4e');
    for (let i = 0; i < 80; i++) {
      const ms = frames[(g.frameAt + i * 2) % frames.length];
      const h = clamp(Math.round((ms / worst) * 18), 1, 18);
      p.rect(212 + i, -50 - h, 1, h, ms > 8 ? '#ffb04a' : '#b9ee4e');
    }
    p.text('PULSE', 343, -76, '#8f9ad8');
    for (let i = 0; i < 62; i++) {
      const beat = (i - t * 34 + 6200) % 31;
      const y = beat < 2 ? -4 : beat < 4 ? 8 : beat < 6 ? -10 : beat < 8 ? 3 : 0;
      p.rect(343 + i, -58 + y, 1, 2, '#ff6b87');
    }
    // The model, dropping answers onto the belt
    const nod = Math.round(Math.sin(t * 3));
    p.rect(158, -34, 28, 20, '#e6e9ff');
    p.rect(162, -30 + nod, 20, 10, '#22285a');
    p.rect(166, -27 + nod, 3, 4, '#7ff0c4');
    p.rect(175, -27 + nod, 3, 4, '#7ff0c4');
    p.rect(171, -40, 2, 6, '#e6e9ff');
    p.rect(169, -43, 6, 4, '#ffb04a');
    p.rect(162, -14, 20, 14, '#8a92c8');
    p.text('LLM', 167, -10, '#22285a');
    p.rect(302, 0, 30, 30, '#10132c');
    for (const item of s.items) {
      if (item.x < BELT.from - 6) continue;
      const color = !item.seen ? '#e6e9ff' : item.ok ? '#86f2a6' : '#ff6b87';
      p.rect(item.x - 5, item.y - 10, 10, 10, color);
      p.rect(item.x - 3, item.y - 8, 6, 1, '#22285a');
      p.rect(item.x - 3, item.y - 6, 4, 1, '#22285a');
      p.rect(item.x - 3, item.y - 4, 5, 1, '#22285a');
    }
    // The guardrail
    const light = s.scan > 0 ? (s.ok ? '#86f2a6' : '#ff6b87') : '#ffb04a';
    p.rect(BELT.gate - 12, -42, 26, 8, '#4c569c');
    p.rect(BELT.gate - 12, -42, 4, 24, '#4c569c');
    p.rect(BELT.gate + 10, -42, 4, 24, '#4c569c');
    p.rect(BELT.gate - 8, -34, 18, 1, light);
    p.rect(BELT.gate - 2, -40, 5, 4, light);
    if (s.scan > 0) p.rect(BELT.gate, -33, 1, 15, light);
    p.text('EVALS', BELT.gate + 1, -49, '#8f9ad8', 'center');
    p.text(`${s.blocked}`, 317, 20, '#ff6b87', 'center');
    person(p, 452, 0, { shirt: '#ff8a6b', hair: '#8a4a2a' });
    person(p, 464, 0, { shirt: '#5cc7e8', skin: '#8d5a3c' });
    if (s.passed) p.text(`${s.passed} SHIPPED`, 452, -30, '#86f2a6', 'center');
  },
};

const ledgeAt = (x, y, w) => ({ x, y, w, h: 6, oneWay: true });
export const PATCHSTACK = { patchstack, lead };
