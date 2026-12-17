// @ts-check
/**
 * A scene for any place that has no custom one. It is drawn from the `look`
 * field in content.js, so adding a job never needs any drawing.
 */
import { textWidth } from '../../engine/pen.js';
import { CONFETTI, acacia, araucaria, pine, tree, windows } from '../kit.js';
import { PALETTES, mix } from '../palette.js';
import { yearLedges } from './career.js';

const PLANTS = { tree, pine, acacia, araucaria };
const GLASS = '#51697a';
const LIGHT = '#ffd257';

/** Each building paints itself with its left edge at x, and says where its windows and roof are. */
export const BUILDINGS = {
  office: {
    w: 128, h: 78, panes: { x: 12, y: -64, cols: 5, rows: 2, dx: 22, dy: 22, w: 14, h: 14 },
    paint(p, x, c) {
      p.rect(x, -78, 128, 78, c.wall);
      p.rect(x - 5, -82, 138, 6, c.trim);
      p.rect(x, -18, 128, 2, c.trim);
      p.rect(x + 54, -16, 20, 16, c.dark);
      p.rect(x + 63, -16, 2, 16, c.trim);
    },
  },
  shop: {
    w: 118, h: 52, panes: { x: 8, y: -30, cols: 2, rows: 1, dx: 74, dy: 0, w: 28, h: 22 },
    paint(p, x, c) {
      p.rect(x, -52, 118, 52, c.wall);
      p.rect(x - 4, -56, 126, 6, c.trim);
      for (let i = 0; i < 12; i++) p.rect(x - 1 + i * 10, -40, 10, 8, i % 2 ? '#fffaf0' : c.trim);
      p.rect(x + 46, -28, 26, 28, c.dark);
    },
  },
  house: {
    w: 100, h: 52, panes: { x: 10, y: -42, cols: 2, rows: 1, dx: 60, dy: 0, w: 20, h: 18 },
    paint(p, x, c) {
      p.rect(x, -52, 100, 52, c.wall);
      p.poly([[x - 7, -52], [x + 50, -84], [x + 107, -52]], c.trim);
      p.rect(x + 42, -26, 16, 26, c.dark);
    },
  },
  tower: {
    w: 60, h: 98, panes: { x: 9, y: -84, cols: 2, rows: 3, dx: 26, dy: 22, w: 16, h: 14 },
    paint(p, x, c) {
      p.rect(x, -98, 60, 98, c.wall);
      p.rect(x - 4, -102, 68, 6, c.trim);
      p.rect(x + 29, -112, 2, 10, c.trim);
      p.rect(x + 21, -18, 18, 18, c.dark);
    },
  },
};

/** @param {{id:string,title:string,look?:Record<string,string>}} place */
export function readyMade(place) {
  const { colors = 'day', building = 'office', year, action = 'Switch on the lights', sign = place.title, paint } = place.look ?? {};
  const palette = PALETTES[colors];
  const kind = BUILDINGS[building];
  const at = year ? 158 : 84;
  const wall = paint ?? '#4c7fae';
  const c = { wall, trim: mix(wall, '#1e1a2e', 0.45), dark: mix(wall, '#1e1a2e', 0.78) };
  const board = textWidth(sign) + 12;
  const middle = at + kind.w / 2;
  const plant = PLANTS[palette.prop ?? 'tree'];
  const width = at + Math.max(kind.w, board) + 150;

  return {
    w: width, pal: colors, prompt: [middle, -kind.h - 22],
    shown: { on: true },
    init: () => ({ on: false }),
    label: (s) => (s.on ? 'Once more' : action),
    boxes: () => [
      ...(year ? yearLedges(year, 18) : []),
      ...(building === 'house' ? [] : [{ x: at - 4, y: -kind.h - 4, w: kind.w + 8, h: 6, oneWay: true }]),
    ],
    paint(p) {
      if (year) p.big(year, 18, -32, 4, palette.accent, mix(palette.accent, '#1e1a2e', 0.4));
      const trees = [at - 18, at + kind.w + 34, at + kind.w + 74, width - 26];
      trees.forEach((x, i) => plant(p, x, 0, 44 + ((i * 13) % 22), palette.near, mix(palette.near, '#ffffff', 0.18), '#6b4632'));
      kind.paint(p, at, c);
    },
    act(s, g) {
      s.on = !s.on;
      g.sound(s.on ? 'win' : 'place');
      if (s.on) g.burst(middle, -kind.h, 36, CONFETTI);
    },
    draw(p, s) {
      const { x, y, cols, rows, dx, dy, w, h } = kind.panes;
      windows(p, at + x, y, cols, rows, dx, dy, w, h, s.on ? LIGHT : GLASS);
      p.rect(middle - board / 2, -kind.h - 2, board, 11, '#fffaf0');
      p.text(sign, middle, -kind.h + 1, '#2a2230', 'center');
    },
  };
}
