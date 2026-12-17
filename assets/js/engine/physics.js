// @ts-check
/**
 * Movement for one body against axis-aligned boxes.
 * World units are canvas pixels. The ground is y = 0 and up is negative.
 *
 * @typedef {{x:number,y:number,w:number,h:number,oneWay?:boolean,bounce?:boolean}} Box
 * @typedef {{x:number,y:number,vx:number,vy:number,w:number,h:number,
 *   grounded:boolean,blocked:number,wall:number,coyote:number,buffer:number,landed:number,hopping:boolean}} Body
 * @typedef {{axis:number,jump:boolean,jumpHeld:boolean,speed:number}} Intent
 */

export const GRAVITY = 900;
export const JUMP = 292;
const BOUNCE = 430;
const COYOTE = 0.09;
const BUFFER = 0.12;
const STEP_UP = 6;

/** @returns {Body} */
export const createBody = (x) => ({
  x, y: 0, vx: 0, vy: 0, w: 8, h: 22,
  grounded: true, blocked: 0, wall: 0, coyote: 0, buffer: 0, landed: 0, hopping: false,
});

const approach = (value, target, amount) =>
  value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);

/** `x` is the body's centre and `y` is its feet. */
export const overlaps = (body, box) =>
  body.x + body.w / 2 > box.x && body.x - body.w / 2 < box.x + box.w &&
  body.y > box.y && body.y - body.h < box.y + box.h;

/**
 * Advance one fixed step.
 * @param {Body} body @param {Intent} intent @param {Box[]} boxes @param {number} dt
 * @returns {'jump'|'land'|'bounce'|null} something worth a sound
 */
export function moveBody(body, intent, boxes, dt) {
  let event = null;
  body.vx = approach(body.vx, intent.axis * intent.speed, (body.grounded ? 1100 : 700) * dt);

  body.coyote = body.grounded ? COYOTE : Math.max(0, body.coyote - dt);
  body.buffer = intent.jump ? BUFFER : Math.max(0, body.buffer - dt);
  if (body.buffer > 0 && body.coyote > 0) {
    body.vy = -JUMP;
    body.buffer = body.coyote = 0;
    body.grounded = false;
    body.hopping = true;
    event = 'jump';
  }

  // Letting go early gives a shorter hop. Springs always give their full push.
  const cut = body.hopping && body.vy < -90 && !intent.jumpHeld ? 1500 : 0;
  body.vy = Math.min(body.vy + (GRAVITY + cut) * dt, 420);

  body.blocked = 0;
  body.x += body.vx * dt;
  for (const box of boxes) {
    if (box.oneWay || !overlaps(body, box)) continue;
    const rise = body.y - box.y;
    const lifted = { ...body, y: box.y };
    if (body.grounded && rise <= STEP_UP && !boxes.some((b) => !b.oneWay && overlaps(lifted, b))) {
      body.y = box.y;
      continue;
    }
    const fromLeft = body.x < box.x + box.w / 2;
    body.x = fromLeft ? box.x - body.w / 2 : box.x + box.w + body.w / 2;
    body.blocked = fromLeft ? 1 : -1;
    body.wall = body.y - box.y;
    body.vx = 0;
  }

  const before = body.y;
  const wasGrounded = body.grounded;
  const impact = body.vy;
  body.grounded = false;
  body.y += body.vy * dt;
  for (const box of boxes) {
    if (!overlaps(body, box)) continue;
    if (body.vy >= 0 && before <= box.y + 0.01) {
      body.y = box.y;
      if (box.bounce) {
        body.vy = -BOUNCE;
        body.hopping = false;
        return 'bounce';
      }
      body.vy = 0;
      body.grounded = true;
    } else if (!box.oneWay && body.vy < 0) {
      body.y = box.y + box.h + body.h;
      body.vy = 0;
    }
  }
  if (body.y >= 0) {
    body.y = 0;
    body.vy = 0;
    body.grounded = true;
  }
  body.landed = Math.max(0, body.landed - dt);
  if (body.grounded && !wasGrounded && impact > 120) {
    body.landed = 0.1;
    event = 'land';
  }
  return event;
}
