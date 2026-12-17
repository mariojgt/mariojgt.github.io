// @ts-check
/** Props shared between scenes. `p` is always a Pen. */
import { textWidth } from '../engine/pen.js';
import { mix } from './palette.js';

/** Repeatable noise in 0..1, so the world looks the same on every visit. */
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const ease = (t) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };

export const SNOW = '#f4f9fd';

/** Leaf colour for the time of year. */
function leaves(p, color, evergreen = false) {
  if (!p.season) return color;
  const [to, amount] = evergreen ? p.season.evergreen : p.season.leaf;
  return mix(color, to, amount);
}
/** The lit side of a leaf colour, kept lighter than the rest. */
const litLeaves = (p, color, evergreen) => mix(leaves(p, color, evergreen), '#ffffff', p.season?.leaf[1] ? 0.22 : 0);
const snowy = (p) => p.season?.ground === 'snow';

/** The Paraná pine: bare trunk, flat umbrella crown. */
export function araucaria(p, x, y, h, green, bright, trunk) {
  const leaf = leaves(p, green, true);
  const light = snowy(p) ? SNOW : litLeaves(p, bright, true);
  p.rect(x - 1, y - h, 3, h, trunk);
  p.line(x, y - h + 13, x - 13, y - h + 5, trunk, 2);
  p.line(x, y - h + 13, x + 13, y - h + 5, trunk, 2);
  p.ellipse(x - 14, y - h + 3, 8, 3, leaf);
  p.ellipse(x + 15, y - h + 3, 8, 3, leaf);
  p.ellipse(x + 1, y - h, 23, 4, leaf);
  p.ellipse(x + 1, y - h - 5, 15, 4, leaf);
  p.ellipse(x - 2, y - h - 2, 16, 2, light);
  p.ellipse(x, y - h - 7, 9, 2, light);
}

export function tree(p, x, y, h, green, bright, trunk = '#6b4632') {
  const leaf = leaves(p, green);
  const light = litLeaves(p, bright);
  const r = Math.round(h * 0.34);
  p.rect(x - 1, y - h + r, 3, h - r, trunk);
  p.disc(x, y - h + r, r, leaf);
  p.disc(x - Math.round(r * 0.28), y - h + Math.round(r * 0.72), Math.round(r * 0.6), light);
  if (snowy(p)) p.ellipse(x, y - h + r * 0.34, r * 0.74, r * 0.4, SNOW);
}

export function acacia(p, x, y, h, green, bright, trunk = '#5b3a31') {
  const leaf = leaves(p, green, true);
  const light = snowy(p) ? SNOW : litLeaves(p, bright, true);
  p.line(x, y, x + 3, y - h + 8, trunk, 3);
  p.line(x + 2, y - h + 18, x - 14, y - h + 4, trunk, 2);
  p.line(x + 3, y - h + 14, x + 19, y - h + 4, trunk, 2);
  p.ellipse(x + 2, y - h + 2, 29, 5, leaf);
  p.ellipse(x - 2, y - h - 2, 18, 4, light);
}

export function pine(p, x, y, h, green) {
  const leaf = leaves(p, green, true);
  for (let i = 0; i < 3; i++) {
    const top = y - h + i * h * 0.24;
    const half = h * (0.14 + i * 0.06);
    p.poly([[x, top], [x + half, top + h * 0.42], [x - half, top + h * 0.42]], leaf);
    if (snowy(p)) p.poly([[x, top], [x + half * 0.42, top + h * 0.17], [x - half * 0.42, top + h * 0.17]], SNOW);
  }
  p.rect(x - 1, y - h * 0.14, 2, h * 0.14 + 1, leaf);
}

export function cloud(p, x, y, size, color) {
  p.rect(x, y, size, 4, color);
  p.rect(x + size * 0.16, y - 4, size * 0.56, 4, color);
  p.rect(x + size * 0.3, y - 7, size * 0.26, 3, color);
}

export function crate(p, x, y, w, h, label, color = '#d69a55', edge = '#b67a3d', ink = '#4a2a1c') {
  p.rect(x, y - h, w, h, color);
  p.rect(x, y - h, w, 2, edge);
  p.rect(x + w - 2, y - h, 2, h, edge);
  if (label) p.text(label, x + w / 2, y - h + Math.floor((h - 4) / 2) + 1, ink, 'center');
}

/** Small standing figure, feet at (x, y). */
export function person(p, x, y, look, t = 0, walking = false) {
  const { skin = '#d69a73', hair = '#2a2230', shirt = '#e8654f', legs = '#2e3a5f' } = look;
  const swing = walking ? Math.round(Math.sin(t * 9) * 2) : 0;
  p.rect(x - 2 + swing, y - 5, 2, 5, legs);
  p.rect(x + 1 - swing, y - 5, 2, 5, legs);
  p.rect(x - 3, y - 11, 6, 6, shirt);
  p.rect(x - 2, y - 16, 5, 5, skin);
  p.rect(x - 3, y - 17, 6, 2, hair);
  p.rect(x - 3, y - 16, 1, 3, hair);
}

/** Speech bubble centred on x, its tail ending at y. */
export function bubble(p, x, y, text, paper = '#fffaf0', ink = '#2a2230') {
  const w = textWidth(text) + 8;
  const left = Math.round(x - w / 2);
  p.rect(left + 1, y - 15, w - 2, 12, paper);
  p.rect(left, y - 14, w, 10, paper);
  p.rect(x - 2, y - 3, 4, 1, paper);
  p.rect(x - 1, y - 2, 2, 1, paper);
  p.text(text, left + 4, y - 11, ink);
}

/** Luggage tag. These carry the skills you pick up. */
export function tag(p, x, y, text, paper = '#fffaf0', ink = '#2a2230') {
  const w = textWidth(text) + 11;
  const left = Math.round(x - w / 2);
  p.rect(left + 2, y - 5, w - 2, 9, paper);
  p.rect(left + 1, y - 4, 1, 7, paper);
  p.rect(left, y - 3, 1, 5, paper);
  p.rect(left + 3, y - 1, 2, 2, ink);
  p.text(text, left + 7, y - 3, ink);
}

export function sign(p, x, y, text, board = '#f2dfb5', ink = '#4a2a1c', post = '#6b4632') {
  const w = textWidth(text) + 8;
  p.rect(x - 1, y - 24, 3, 24, post);
  p.rect(x - w / 2, y - 30, w, 11, board);
  p.text(text, x, y - 27, ink, 'center');
}

export function windows(p, x, y, cols, rows, dx, dy, w, h, color) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      p.rect(x + c * dx, y + r * dy, w, h, typeof color === 'function' ? color(c, r) : color);
    }
  }
}

export function rack(p, x, y, t, load = 0.3, on = true) {
  p.rect(x, y, 22, 25, '#1d2233');
  for (let i = 0; i < 5; i++) {
    p.rect(x + 2, y + 2 + i * 4.5, 18, 3, '#343c56');
    const lit = on && hash(i * 7 + x + Math.floor(t * 6)) < 0.35 + load * 0.6;
    p.rect(x + 3, y + 3 + i * 4.5, 2, 1, lit ? (load > 0.8 ? '#ff5c4d' : '#86f2a6') : '#252b40');
    p.rect(x + 7, y + 3 + i * 4.5, on ? Math.round(11 * clamp(load, 0.08, 1)) : 0, 1, load > 0.8 ? '#ff5c4d' : '#5cc7e8');
  }
}

export const CONFETTI = ['#ffcf3f', '#ff6f59', '#5cc7e8', '#86f2a6', '#fffaf0'];
