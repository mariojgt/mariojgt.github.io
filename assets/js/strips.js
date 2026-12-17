// @ts-check
/** For the plain page: a live slice of the world above each section. */
import { Pen } from './engine/pen.js';
import { Game } from './game/game.js';
import { clamp } from './game/kit.js';
import { Renderer } from './game/render.js';
import { fitCanvas } from './play.js';

const DEPTH = 34;

export class Strips {
  constructor({ calm, season }) {
    this.calm = calm;
    this.running = false;
    this.tick = 0;
    const articles = [...document.querySelectorAll('.read .place')];
    this.game = new Game({ calm });
    // Catch each scene at its best, rather than before anything has happened.
    for (const { scene, state } of this.game.places) Object.assign(state, scene.shown);
    for (const tag of this.game.tags) tag.got = true;
    this.renderer = new Renderer(this.game, () => document.createElement('canvas'), season);
    this.strips = articles.flatMap((article) => {
      const place = this.game.places.find(({ id }) => id === article.id);
      if (!place) return [];
      const frame = document.createElement('div');
      frame.className = 'strip';
      frame.setAttribute('aria-hidden', 'true');
      const canvas = document.createElement('canvas');
      frame.append(canvas);
      article.prepend(frame);
      const pen = new Pen(/** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d', { alpha: false })));
      return [{ article, place, frame, canvas, pen, seen: false, view: { w: 1, h: 1, ground: 1 } }];
    });
    this.watcher = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const strip = this.strips.find(({ frame }) => frame === entry.target);
        if (strip) strip.seen = entry.isIntersecting;
      }
      if (this.calm) this.#drawAll(true);
    }, { rootMargin: '200px' });
    for (const { frame } of this.strips) this.watcher.observe(frame);
    addEventListener('resize', () => this.running && this.#size());
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.#size();
    requestAnimationFrame(this.#frame);
  }

  stop() {
    this.running = false;
  }

  setSeason(season) {
    this.renderer.setSeason(season);
    if (this.running) this.#size();
  }

  #size() {
    const width = document.documentElement.clientWidth;
    const height = width < 760 ? 270 : clamp(width * 0.32, 340, 520);
    this.game.setCompact(width < 760);
    this.renderer.repaint();
    for (const strip of this.strips) {
      strip.frame.style.height = `${height}px`;
      strip.view = fitCanvas(strip.canvas, width, height);
      strip.view.ground = strip.view.h - DEPTH;
      this.#draw(strip);
      // Match the section to the ground it sits on.
      const { style } = /** @type {HTMLElement} */ (strip.article);
      style.setProperty('--deep', this.renderer.palette.deep);
      style.setProperty('--accent', this.renderer.palette.accent);
    }
  }

  #draw({ place, pen, view }) {
    const { game } = this;
    const { scene, x0 } = place;
    const middle = x0 + scene.w / 2 - view.w / 2;
    const cam = place.id === 'start' ? 0 : clamp(Math.round(middle), 0, game.width - view.w);
    game.player.x = place.id === 'start' ? game.spawnOf(place) : x0 + 2;
    this.renderer.draw(pen, view, cam, { hidePlayer: place.id !== 'start' });
  }

  #drawAll(force = false) {
    for (const strip of this.strips) if (strip.seen || force) this.#draw(strip);
  }

  #frame = () => {
    if (!this.running) return;
    // Twenty frames a second is plenty for scenery.
    if (!this.calm && ++this.tick % 3 === 0) {
      this.game.time += 0.05;
      this.game.pose.idle += 0.05;
      const began = performance.now();
      this.#drawAll();
      this.game.frames[this.game.frameAt] = performance.now() - began;
      this.game.frameAt = (this.game.frameAt + 1) % this.game.frames.length;
    }
    requestAnimationFrame(this.#frame);
  };
}
