import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBody, moveBody } from '../assets/js/engine/physics.js';

const DT = 1 / 120;
const still = { axis: 0, jump: false, jumpHeld: false, speed: 112 };
const run = (body, intent, boxes, steps) => {
  for (let i = 0; i < steps; i++) moveBody(body, i ? { ...intent, jump: false } : intent, boxes, DT);
};

test('a full jump clears two blocks but not three', () => {
  const body = createBody(0);
  let top = 0;
  moveBody(body, { ...still, jump: true, jumpHeld: true }, [], DT);
  for (let i = 0; i < 120; i++) {
    moveBody(body, { ...still, jumpHeld: true }, [], DT);
    top = Math.min(top, body.y);
  }
  assert.ok(top < -32 && top > -48, `peak was ${top}`);
  assert.equal(body.y, 0);
});

test('letting go early makes a shorter hop', () => {
  const peak = (jumpHeld) => {
    const body = createBody(0);
    let top = 0;
    moveBody(body, { ...still, jump: true, jumpHeld }, [], DT);
    for (let i = 0; i < 120; i++) {
      moveBody(body, { ...still, jumpHeld }, [], DT);
      top = Math.min(top, body.y);
    }
    return -top;
  };
  assert.ok(peak(false) < peak(true) * 0.6);
});

test('walls stop you, and say which side they are on', () => {
  const body = createBody(0);
  run(body, { ...still, axis: 1 }, [{ x: 30, y: -100, w: 4, h: 100 }], 120);
  assert.equal(body.x, 26);
  assert.equal(body.blocked, 1);
});

test('ledges can be jumped through from below and stood on', () => {
  const body = createBody(0);
  const ledge = { x: -20, y: -32, w: 40, h: 6, oneWay: true };
  run(body, { ...still, jump: true, jumpHeld: true }, [ledge], 200);
  assert.equal(body.y, -32);
  assert.ok(body.grounded);
});

test('springs throw you higher than you can jump', () => {
  const body = createBody(8);
  body.y = -40;
  let top = 0;
  const spring = { x: 0, y: -16, w: 16, h: 16, bounce: true };
  let bounced = false;
  for (let i = 0; i < 120; i++) {
    if (moveBody(body, still, [spring], DT) === 'bounce') bounced = true;
    if (bounced) top = Math.min(top, body.y);
  }
  assert.ok(bounced && top < -80, `peak was ${top}`);
});
