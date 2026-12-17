// @ts-check
/** Runs the game in the page: sizing, input, captions and the frame loop. */
import { count } from './analytics.js';
import { Pen } from './engine/pen.js';
import { Sound } from './engine/sound.js';
import { Game, STEP } from './game/game.js';
import { clamp } from './game/kit.js';
import { Renderer } from './game/render.js';
import { KINDS } from './game/scenes/workshop.js';

const $ = (selector) => /** @type {HTMLElement} */ (document.querySelector(selector));
const SAVE_KEY = 'mario-path-1';

/** World pixels of cutaway ground kept visible above the caption. */
const CUTAWAY = 36;

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ShiftLeft: 'run', ShiftRight: 'run',
};

/** @param {HTMLCanvasElement} canvas Size a canvas so one world pixel is a whole number of screen pixels. */
export function fitCanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  const wide = clamp(190 + (cssWidth - 390) * 0.17, 190, 360);
  const ideal = Math.min((cssWidth * dpr) / wide, Math.max((cssHeight * dpr) / 225, (cssWidth * dpr) / 520));
  // Lean towards the smaller size, so tall things are not cropped by the window.
  const scale = Math.max(1, Math.floor(ideal + 0.3));
  const w = Math.ceil((cssWidth * dpr) / scale);
  const h = Math.ceil((cssHeight * dpr) / scale);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  canvas.style.width = `${(w * scale) / dpr}px`;
  canvas.style.height = `${(h * scale) / dpr}px`;
  return { w, h, ground: h, unit: scale / dpr };
}

export const isCompact = (view) => view.w < 262;

function load() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export class Play {
  constructor({ calm, season }) {
    this.calm = calm;
    this.canvas = /** @type {HTMLCanvasElement} */ ($('#view'));
    this.pen = new Pen(/** @type {CanvasRenderingContext2D} */ (this.canvas.getContext('2d', { alpha: false })));
    this.sound = new Sound();
    this.held = new Set();
    this.jumpQueued = false;
    this.running = false;
    this.inspecting = false;
    this.shown = '';
    this.cam = 0;
    this.wipe = 0;

    $('#game').hidden = false;
    this.#measure();
    this.game = new Game({
      saved: load(),
      compact: isCompact(this.view),
      calm,
      onSound: (name) => this.sound.play(name),
      onAct: (id) => count(`tried ${id}`),
      onSave: (data) => {
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        } catch { /* Private windows can refuse. The game still works. */ }
      },
    });
    this.renderer = new Renderer(this.game, () => document.createElement('canvas'), season);
    this.#buildPath();
    this.#listen();
  }

  get here() {
    return this.game.place.id;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    this.last = performance.now();
    this.owed = 0;
    this.#snap();
    requestAnimationFrame(this.#frame);
  }

  stop() {
    this.running = false;
    this.held.clear();
    if (this.sound.on) this.#toggleSound();
  }

  travel(id) {
    if (!this.game.travel(id)) return;
    this.#snap();
    this.wipe = this.calm ? 0 : 1;
    this.sound.play('act');
  }

  setSeason(season) {
    this.renderer.setSeason(season);
    this.wipe = this.calm ? 0 : 1;
  }

  resize() {
    this.#measure();
    const compact = isCompact(this.view);
    if (compact !== this.game.compact) {
      this.game.setCompact(compact);
      this.renderer.repaint();
      if (this.here === 'start') this.game.travel('start');
    }
    this.#snap();
  }

  #measure() {
    const box = $('#game');
    this.view = fitCanvas(this.canvas, box.clientWidth, box.clientHeight);
    const caption = (box.clientHeight - $('#caption').offsetTop) / this.view.unit;
    this.view.ground = Math.round(this.view.h - caption - CUTAWAY);
  }

  #cameraGoal() {
    const { player, pose, width, places } = this.game;
    const lead = pose.face * this.view.w * 0.07;
    const goal = clamp(player.x - this.view.w * 0.46 + lead, 0, width - this.view.w);
    // Hold still at the start, so the whole name is in frame until you set off.
    const away = (player.x - this.game.spawnOf(places[0]) - 6) / 90;
    return goal * clamp(away, 0, 1);
  }

  #snap() {
    this.cam = this.#cameraGoal();
  }

  #frame = (now) => {
    if (!this.running) return;
    requestAnimationFrame(this.#frame);
    const elapsed = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const began = performance.now();

    this.owed += elapsed;
    while (this.owed >= STEP) {
      this.game.step(this.#input());
      this.owed -= STEP;
    }
    this.cam += (this.#cameraGoal() - this.cam) * (1 - Math.exp(-elapsed * 6.5));

    this.wipe = Math.max(0, this.wipe - elapsed * 2.4);
    this.pen.fills = 0;
    this.renderer.draw(this.pen, this.view, Math.round(this.cam), {
      inspect: this.inspecting,
      wipe: this.wipe,
      prompt: matchMedia('(hover: hover)').matches,
    });
    const { game } = this;
    game.frames[game.frameAt] = performance.now() - began;
    game.frameAt = (game.frameAt + 1) % game.frames.length;
    this.#caption();
  };

  #input() {
    const jump = this.jumpQueued;
    this.jumpQueued = false;
    return {
      axis: Number(this.held.has('right')) - Number(this.held.has('left')),
      jump,
      jumpHeld: this.held.has('jump'),
      run: this.held.has('run'),
    };
  }

  // Captions

  #caption() {
    const { game } = this;
    const { place, stall, label } = game;
    const color = this.renderer.palette;
    const root = $('#game');
    if (this.deep !== color.deep || this.accent !== color.accent) {
      this.deep = color.deep;
      this.accent = color.accent;
      root.style.setProperty('--deep', color.deep);
      root.style.setProperty('--accent', color.accent);
    }
    this.sound.night = color.stars > 0.5;
    // Stops are evenly spaced, so the marker moves at each place's own rate.
    const along = (game.places.indexOf(place) + (game.player.x - place.x0) / (place.x1 - place.x0)) / game.places.length;
    const marker = Math.round(along * this.pathWidth);
    if (marker !== this.marker) {
      this.marker = marker;
      $('#me').style.transform = `translateX(${marker}px)`;
    }

    const key = this.inspecting ? 'how' : `${place.id}/${stall ?? ''}`;
    if (key !== this.shown) {
      this.shown = key;
      count(this.inspecting ? 'opened inspector' : `reached ${stall ?? place.id}`);
      this.#fillCaption(this.inspecting ? 'how' : place.id, stall);
      for (const link of document.querySelectorAll('#game .path a')) {
        const index = game.places.findIndex(({ id }) => id === link.getAttribute('data-go'));
        link.toggleAttribute('aria-current', game.places[index] === place);
        link.classList.toggle('is-past', index < game.places.indexOf(place));
      }
      /** @type {HTMLSelectElement} */ ($('#goto')).value = place.id;
      $('#who').classList.toggle('is-away', place.id === 'start');
    }

    const button = this.actButton;
    if (button) {
      button.hidden = !label;
      button.setAttribute('aria-disabled', String(game.busy));
      const text = button.lastElementChild;
      if (text && label && text.textContent !== label) text.textContent = label;
    }
    if (this.collected !== game.collected || this.toolsFor !== key) {
      this.collected = game.collected;
      this.toolsFor = key;
      $('#count').textContent = `${game.collected} of ${game.tags.length} skills`;
      for (const item of document.querySelectorAll('#caption .tools li')) {
        const tag = game.tags.find((candidate) => candidate.key === `${place.id}:${item.textContent?.trim()}`);
        item.classList.toggle('is-got', Boolean(tag?.got));
      }
    }
    if (this.inspecting && (this.ticks = (this.ticks ?? 0) + 1) % 20 === 1) this.#stats();
  }

  #fillCaption(id, stall) {
    const source = document.querySelector(`.read .place[id="${id}"] .place__text`);
    if (!source) return;
    const copy = /** @type {HTMLElement} */ (source.cloneNode(true));
    const body = /** @type {HTMLElement} */ (copy.querySelector('.place__body'));

    if (stall) {
      const item = /** @type {HTMLElement} */ (copy.querySelector(`[data-stall="${stall}"]`));
      const part = (selector) => /** @type {HTMLElement} */ (item.querySelector(selector));
      const [title, note, text, link] = ['h3', '.stalls__note', '.stalls__text', 'a'].map(part);
      /** @type {HTMLElement} */ (copy.querySelector('.place__title')).textContent = title.textContent;
      if (note) /** @type {HTMLElement} */ (copy.querySelector('.place__role')).textContent = note.textContent;
      const list = document.createElement('ul');
      list.className = 'links';
      list.append(document.createElement('li'));
      list.children[0].append(link);
      body.replaceChildren(text, list);
    }
    // The button you press sits with the links, first in line.
    let row = body.querySelector('.links');
    if (!row) {
      row = document.createElement('ul');
      row.className = 'links';
      body.append(row);
    }
    this.actButton = null;
    const { scene, state } = this.game.place;
    if (scene.act && !this.inspecting) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'act';
      const key = document.createElement('kbd');
      key.textContent = 'E';
      key.setAttribute('aria-hidden', 'true');
      button.append(key, document.createElement('span'));
      button.addEventListener('click', () => this.game.act());
      item.append(button);
      row.prepend(item);
      this.actButton = button;
    }
    if (id === 'start') {
      // Small screens have no room for this in the top bar.
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip only-small';
      button.dataset.nextSeason = '';
      button.textContent = this.renderer.season.label;
      item.append(button);
      row.append(item);
    }
    if (id === 'engine') this.actButton?.parentElement?.after(...this.#kinds(state));
    $('#caption').replaceChildren(copy);
  }

  /** The block picker for the Feather Engine yard. */
  #kinds(state) {
    return KINDS.map((kind) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = kind[0].toUpperCase() + kind.slice(1);
      button.setAttribute('aria-pressed', String(state.kind === kind));
      button.addEventListener('click', () => {
        state.kind = kind;
        for (const other of item.parentElement?.querySelectorAll('.chip[aria-pressed]') ?? []) {
          other.setAttribute('aria-pressed', String(other === button));
        }
      });
      item.append(button);
      return item;
    });
  }

  #stats() {
    const list = document.querySelector('#caption .stats');
    if (!list) return;
    const { game, view } = this;
    const average = game.frames.reduce((sum, ms) => sum + ms, 0) / game.frames.length;
    const bytes = performance.getEntriesByType('resource')
      .reduce((sum, entry) => sum + (/** @type {PerformanceResourceTiming} */ (entry).encodedBodySize || 0), 0);
    const rows = {
      'Frame': `${average.toFixed(2)} ms`,
      'Canvas': `${view.w} x ${view.h}`,
      'Shapes drawn': String(this.pen.fills),
      'Solids in view': String(game.boxesBetween(this.cam, this.cam + view.w).length),
      'World width': `${game.width} px`,
      'Page weight': `${Math.round(bytes / 1024)} KB`,
    };
    list.replaceChildren(...Object.entries(rows).map(([name, value]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = name;
      detail.textContent = value;
      row.append(term, detail);
      return row;
    }));
  }

  // Controls

  #buildPath() {
    const { places } = this.game;
    for (const link of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#game .path a'))) {
      link.style.left = `${(places.findIndex(({ id }) => id === link.dataset.go) / places.length) * 100}%`;
    }
  }

  #toggleSound() {
    const on = this.sound.toggle();
    $('#sound').setAttribute('aria-pressed', String(on));
    $('#sound').textContent = on ? 'Sound on' : 'Sound off';
  }

  #toggleInspect() {
    this.inspecting = !this.inspecting;
    this.ticks = 0;
    $('#inspect').setAttribute('aria-pressed', String(this.inspecting));
  }

  #worldPoint(event) {
    const { unit, ground } = this.view;
    return [event.clientX / unit + Math.round(this.cam), event.clientY / unit - ground];
  }

  #listen() {
    const when = (handler) => (event) => {
      if (this.running) handler(event);
    };

    addEventListener('keydown', when((event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = /** @type {HTMLElement} */ (event.target);
      const onControl = Boolean(target.closest?.('a, button, select'));
      const key = KEYS[event.code];
      if (event.code === 'Space' && onControl) return;
      if (target.closest?.('select')) return;
      if (key) {
        event.preventDefault();
        if (key === 'jump' && !event.repeat) this.jumpQueued = true;
        this.held.add(key);
      } else if (!event.repeat && (event.code === 'KeyE' || (event.code === 'Enter' && !onControl))) {
        this.game.act();
      } else if (event.code === 'KeyI' && !event.repeat) this.#toggleInspect();
    }));
    addEventListener('keyup', (event) => this.held.delete(KEYS[event.code]));
    addEventListener('blur', () => this.held.clear());

    $('#game').addEventListener('wheel', when((event) => {
      if (event.ctrlKey) return;
      const caption = $('#caption');
      if (caption.contains(event.target) && caption.scrollHeight > caption.clientHeight + 4) return;
      event.preventDefault();
      const lines = event.deltaMode === 1 ? 18 : 1;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      this.game.scroll((delta * lines) / 2.2);
    }), { passive: false });

    this.canvas.addEventListener('pointerdown', when((event) => {
      if (event.button) return;
      const active = /** @type {HTMLElement|null} */ (document.activeElement);
      active?.blur?.();
      this.game.tap(...this.#worldPoint(event));
    }));
    this.canvas.addEventListener('pointermove', when((event) => {
      if (event.pointerType === 'mouse') this.game.hover(...this.#worldPoint(event));
    }));
    this.canvas.addEventListener('pointerleave', () => this.game.hover(-1, 1));

    for (const button of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-hold]'))) {
      const key = button.dataset.hold ?? '';
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        if (key === 'jump') this.jumpQueued = true;
        this.held.add(key);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, () => this.held.delete(key));
      }
      button.addEventListener('contextmenu', (event) => event.preventDefault());
    }

    $('#sound').addEventListener('click', () => this.#toggleSound());
    $('#inspect').addEventListener('click', () => this.#toggleInspect());
    $('#goto').addEventListener('change', (event) => {
      this.travel(/** @type {HTMLSelectElement} */ (event.target).value);
    });
    $('.path').addEventListener('click', (event) => {
      const link = /** @type {HTMLElement} */ (event.target).closest('a');
      if (!link?.dataset.go) return;
      event.preventDefault();
      this.travel(link.dataset.go);
      history.replaceState(null, '', `#${link.dataset.go}`);
    });

    // After a mouse click, give the keyboard back to the game.
    $('#game').addEventListener('click', (event) => {
      const active = /** @type {HTMLElement|null} */ (document.activeElement);
      if (event.detail > 0 && active?.tagName !== 'SELECT') active?.blur?.();
    });

    addEventListener('resize', when(() => this.resize()));
    document.addEventListener('visibilitychange', () => {
      this.last = performance.now();
    });
  }

  get pathWidth() {
    return $('.path').offsetWidth;
  }
}
