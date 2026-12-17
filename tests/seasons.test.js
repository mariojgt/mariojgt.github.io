/** Draws every place in every season onto a pretend canvas, and checks the words stay readable. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pen } from '../assets/js/engine/pen.js';
import { Game } from '../assets/js/game/game.js';
import { Renderer } from '../assets/js/game/render.js';
import { SEASON_NAMES, seasonOn, seasonPalettes } from '../assets/js/game/seasons.js';

const fakeCanvas = (width = 360, height = 225) => {
  const canvas = { width, height, getContext: () => ctx };
  const ctx = {
    canvas, fillStyle: '', drawImage() {},
    fillRect(...box) {
      assert.match(this.fillStyle, /^#[0-9a-f]{6}$/i, `odd colour ${this.fillStyle}`);
      assert.ok(box.every(Number.isInteger), `not whole pixels: ${box}`);
    },
  };
  return canvas;
};

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('each month has the right season', () => {
  const months = Array.from({ length: 12 }, (_, month) => seasonOn(new Date(2026, month, 15)));
  assert.deepEqual(months, ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter']);
});

test('captions and buttons are readable in every season', () => {
  for (const season of SEASON_NAMES) {
    for (const [name, { deep, accent }] of Object.entries(seasonPalettes(season))) {
      assert.ok(contrast('#fff7e6', deep) >= 9, `${season} ${name}: words on the earth`);
      assert.ok(contrast(accent, deep) >= 4.5, `${season} ${name}: highlights on the earth`);
      assert.ok(contrast('#221a26', accent) >= 4.5, `${season} ${name}: words on buttons`);
    }
  }
});

test('every place draws in every season', () => {
  for (const season of SEASON_NAMES) {
    const game = new Game();
    const renderer = new Renderer(game, fakeCanvas, season);
    const pen = new Pen(fakeCanvas().getContext());
    for (const place of game.places) {
      Object.assign(place.state, place.scene.shown);
      game.travel(place.id);
      for (let i = 0; i < 40; i++) game.step({ axis: 0, jump: false, jumpHeld: false, run: false });
      for (const inspect of [false, true]) {
        renderer.draw(pen, { w: 360, h: 225, ground: 130 }, Math.max(0, Math.round(game.player.x - 180)), { prompt: true, wipe: 0.5, inspect });
      }
    }
    assert.ok(pen.fills > 1000);
  }
});
