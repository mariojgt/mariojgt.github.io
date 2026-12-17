// @ts-check
/**
 * The rules of the world. Nothing in here touches the page, which is what lets
 * tests/playthrough.test.js walk the whole path without a browser.
 */
import { createBody, moveBody } from '../engine/physics.js';
import { textWidth } from '../engine/pen.js';
import { clamp } from './kit.js';
import { places as CONTENT } from '../../../content.js';
import { CAREER } from './scenes/career.js';
import { arcade, screens } from './scenes/games.js';
import { PATCHSTACK } from './scenes/patchstack.js';
import { readyMade } from './scenes/ready-made.js';
import { WORKSHOP } from './scenes/workshop.js';

/** Hand-drawn scenes, by place id. A place can also borrow one with `scene: 'arcade'`. */
const SCENES = { ...CAREER, ...PATCHSTACK, ...WORKSHOP, games: screens, arcade };

export function sceneFor(place) {
  const custom = SCENES[place.scene ?? place.id] ?? readyMade;
  return { ...(typeof custom === 'function' ? custom(place) : custom), id: place.id };
}

export const STEP = 1 / 120;

const WALK = 112;
const RUN = 190;

/** @typedef {{axis:number,jump:boolean,jumpHeld:boolean,run:boolean}} Input */

export class Game {
  /**
   * @param {{content?:any[], saved?:{tools?:string[],blocks?:Record<string,string>},
   *   compact?:boolean, calm?:boolean, onSound?:(name:string)=>void, onSave?:(data:object)=>void, onAct?:(id:string)=>void}} options
   */
  constructor({ content = CONTENT, saved = {}, compact = false, calm = false, onSound, onSave, onAct } = {}) {
    this.compact = compact;
    this.calm = calm;
    this.onSound = onSound;
    this.onSave = onSave;
    this.onAct = onAct;
    this.time = 0;
    /** When something was last tried, so the hint can get out of the way. */
    this.actedAt = -9;

    let x0 = 0;
    this.places = content.map((entry) => {
      const scene = sceneFor(entry);
      const place = { scene, id: scene.id, skills: entry.skills ?? [], x0, x1: x0 + scene.w, state: /** @type {any} */ ({}) };
      x0 += scene.w;
      return place;
    });
    this.width = x0;
    for (const place of this.places) {
      place.state = place.scene.init?.(place.id === 'engine' ? saved.blocks : undefined) ?? {};
    }

    const collected = new Set(saved.tools ?? []);
    this.tags = this.places.flatMap((place) => {
      const names = place.skills;
      return names.map((text, i) => ({
        key: `${place.id}:${text}`,
        place: place.id,
        text,
        x: place.x0 + (place.scene.w * (i + 0.9)) / (names.length + 0.6),
        // Every third one needs a jump.
        y: i % 3 === 2 ? -54 : -15,
        half: (textWidth(text) + 11) / 2,
        got: collected.has(`${place.id}:${text}`),
      }));
    });

    this.player = createBody(0);
    this.pose = { face: 1, stride: 0, idle: 0 };
    this.riding = false;
    /** @type {{x:number,quick:boolean}|null} where a tap or the scroll wheel is taking you */
    this.target = null;
    this.particles = [];
    this.shaking = 0;
    this.frames = new Float32Array(160);
    this.frameAt = 0;
    this.active = this.places[0];
    this.#layout();
    this.player.x = this.spawnOf(this.places[0]);
    this.active = this.place;
  }

  #layout() {
    const edge = (x) => ({ x, y: -400, w: 20, h: 400 });
    this.fixed = [
      edge(-20),
      edge(this.width - 16),
      ...this.places.flatMap(({ scene, x0 }) =>
        (scene.boxes?.(this) ?? []).map((box) => ({ ...box, x: box.x + x0 }))),
    ];
  }

  /** The view got narrower or wider than the name needs. */
  setCompact(compact) {
    if (compact === this.compact) return;
    this.compact = compact;
    this.#layout();
  }

  spawnOf(place) {
    const { spawn, prompt } = place.scene;
    const beside = prompt ? prompt[0] - 56 : 44;
    return place.x0 + (typeof spawn === 'function' ? spawn(this) : spawn ?? beside);
  }

  get place() {
    const { x } = this.player;
    return this.places.find((place) => x < place.x1) ?? this.places[this.places.length - 1];
  }

  /** The screen or cabinet you are standing at, in places that have several. */
  get stall() {
    const { scene, x0 } = this.place;
    return scene.stalls?.find((stall) => Math.abs(this.player.x - x0 - stall.x) < (scene.reach ?? 29))?.id ?? null;
  }

  get label() {
    const { scene, state } = this.place;
    return scene.label?.(state, this) ?? null;
  }

  /** Something is already playing out here, so acting again would do nothing. */
  get busy() {
    const { scene, state } = this.place;
    return scene.busy?.(state) ?? false;
  }

  get collected() {
    return this.tags.filter((tag) => tag.got).length;
  }

  // Called by scenes. Positions are local to whichever scene is running.

  get localX() {
    return this.player.x - this.active.x0;
  }

  placePlayer(x, y) {
    this.player.x = this.active.x0 + x;
    this.player.y = y;
    this.player.vx = this.player.vy = 0;
  }

  walkTo(x) {
    this.target = { x: this.active.x0 + x, quick: false };
  }

  sound(name) {
    this.onSound?.(name);
  }

  shake(seconds) {
    if (!this.calm) this.shaking = seconds;
  }

  burst(x, y, count, colors, power = 1) {
    const amount = this.calm ? Math.ceil(count / 5) : count;
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (30 + Math.random() * 90) * power;
      this.spark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 40,
        0.6 + Math.random() * 0.7, colors[i % colors.length], Math.random() > 0.6 ? 3 : 2);
    }
  }

  spark(x, y, vx, vy, life, color, size) {
    if (this.particles.length > 500) return;
    this.particles.push({ x: this.active.x0 + x, y, vx, vy, life, color, size });
  }

  save() {
    this.onSave?.({
      tools: this.tags.filter((tag) => tag.got).map((tag) => tag.key),
      blocks: this.places.find((place) => place.id === 'engine')?.state.blocks,
    });
  }

  // Called by the page.

  act() {
    this.active = this.place;
    this.actedAt = this.time;
    this.active.scene.act?.(this.active.state, this);
    this.onAct?.(this.active.id);
  }

  /** A click or tap in the world. Scenes get first refusal, then it means "walk here". */
  tap(x, y) {
    this.active = this.places.find((place) => x < place.x1) ?? this.place;
    const { scene, state, x0 } = this.active;
    if (scene.tap?.(state, this, x - x0, y)) return;
    if (!this.riding) this.target = { x: clamp(x, 8, this.width - 24), quick: false };
  }

  hover(x, y) {
    for (const place of this.places) {
      if (place.scene.hover) place.scene.hover(place.state, x - place.x0, y);
    }
  }

  /** Scrolling walks you along the path. */
  scroll(distance) {
    if (this.riding) return;
    const { x } = this.player;
    const from = this.target?.quick && Math.sign(this.target.x - x) === Math.sign(distance) ? this.target.x : x;
    this.target = { x: clamp(from + distance, Math.max(8, x - 420), Math.min(this.width - 24, x + 420)), quick: true };
  }

  travel(id) {
    const place = this.places.find((candidate) => candidate.id === id);
    if (!place) return false;
    for (const { scene, state } of this.places) if (scene.id === 'atlantic') state.t = -1;
    this.riding = false;
    this.target = null;
    this.player = createBody(this.spawnOf(place));
    this.pose.face = 1;
    return true;
  }

  /** Advance one fixed step. @param {Input} input */
  step(input, dt = STEP) {
    this.time += dt;
    this.shaking = Math.max(0, this.shaking - dt);
    const { player, pose } = this;

    if (!this.riding) {
      let { axis, jump } = input;
      let speed = input.run ? RUN : WALK;
      if (axis || jump) this.target = null;
      else if (this.target) {
        const gap = this.target.x - player.x;
        if (Math.abs(gap) < 4) this.target = null;
        else {
          axis = Math.sign(gap);
          speed = this.target.quick ? clamp(Math.abs(gap) * 2.4, 60, 380) : Math.abs(gap) > 140 ? RUN : WALK;
          // Hop over low things in the way, such as blocks you placed yourself.
          if (player.blocked === axis && player.grounded && player.wall < 40) jump = true;
        }
      }
      const event = moveBody(player, { axis, jump, jumpHeld: input.jumpHeld || Boolean(this.target), speed }, this.#nearby(), dt);
      if (event) this.sound(event);
      if (axis) pose.face = axis;
      pose.stride += Math.abs(player.vx) * dt * 0.11;
      pose.idle = Math.abs(player.vx) < 12 ? pose.idle + dt : 0;
    }

    for (const place of this.places) {
      if (Math.abs(player.x - (place.x0 + place.x1) / 2) > place.scene.w / 2 + 500) continue;
      this.active = place;
      place.scene.update?.(place.state, dt, this);
    }
    this.active = this.place;

    for (const tag of this.tags) {
      if (tag.got || Math.abs(tag.x - player.x) > tag.half + 5) continue;
      if (player.y < tag.y - 5 || player.y - player.h > tag.y + 5) continue;
      tag.got = true;
      this.sound('tag');
      this.burst(tag.x - this.active.x0, tag.y, 8, ['#fffaf0', '#ffcf3f']);
      this.save();
    }

    for (const bit of this.particles) {
      bit.life -= dt;
      bit.vy += 190 * dt;
      bit.x += bit.vx * dt;
      bit.y = Math.min(0, bit.y + bit.vy * dt);
    }
    this.particles = this.particles.filter((bit) => bit.life > 0);
  }

  /** Only the boxes close enough to matter this step. */
  #nearby() {
    const { x } = this.player;
    const close = (box) => box.x < x + 40 && box.x + box.w > x - 40;
    const moving = this.places
      .filter((place) => place.scene.walls && x > place.x0 - 60 && x < place.x1 + 60)
      .flatMap((place) => place.scene.walls(place.state).map((box) => ({ ...box, x: box.x + place.x0 })));
    return [...this.fixed, ...moving].filter(close);
  }

  /** Every solid in view, for the inspector. */
  boxesBetween(left, right) {
    const moving = this.places.flatMap((place) =>
      (place.scene.walls?.(place.state) ?? []).map((box) => ({ ...box, x: box.x + place.x0 })));
    return [...this.fixed, ...moving].filter((box) => box.x < right && box.x + box.w > left);
  }
}
