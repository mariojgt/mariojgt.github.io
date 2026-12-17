// @ts-check
/** The missing page: the bridge, before anyone has built it. */
import { Pen } from './engine/pen.js';
import { Game } from './game/game.js';
import { Renderer } from './game/render.js';
import { seasonOn } from './game/seasons.js';
import { fitCanvas } from './play.js';

const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('.strip canvas'));
const frame = /** @type {HTMLElement} */ (canvas.parentElement);
const game = new Game();
const place = game.places.find(({ id }) => id === 'terminal');
if (place) {
  game.player.x = place.x0 + 184;
  const renderer = new Renderer(game, () => document.createElement('canvas'), seasonOn(new Date()));
  const pen = new Pen(/** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d', { alpha: false })));
  const draw = () => {
    const view = fitCanvas(canvas, frame.clientWidth, frame.clientHeight);
    view.ground = view.h - 34;
    renderer.draw(pen, view, Math.round(place.x0 + 230 - view.w / 2));
  };
  draw();
  addEventListener('resize', draw);
}
