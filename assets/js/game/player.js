// @ts-check
/** The walking, jumping, curly-haired version of me. */

const COLORS = {
  h: '#2a1d22', H: '#433036', s: '#dd9f77', d: '#bd7d59', e: '#1e1519', w: '#ffffff',
  y: '#ffcb3d', Y: '#e09a1f', j: '#2c4274', J: '#223459', o: '#fffaf0', O: '#cfc6b4',
};

const HEAD = [
  '..hHhhHh...',
  '.hhhHhhhHh.',
  'hHhhhhHhhhh',
  'hhhhhsshhhh',
  'hhhssssssh.',
  'hhsssesses.',
  '.hsssssssd.',
  '.dsswwwws..',
  '..ddsssd...',
];

const HEAD_BLINK = HEAD.map((row, i) => (i === 5 ? 'hhsssdssds.' : row));

const TORSO = ['.yyyyyy.', 'yyyyyyyy', 'yyyyyyyy', 'Yyyyyyyy', 'Yyyyyyyy', 'YYyyyyyy', '.YYYYYY.'];

export function drawHead(p, x, y, flip = false, blink = false) {
  p.sprite(blink ? HEAD_BLINK : HEAD, COLORS, x, y, flip);
}

function leg(p, x, y, reach, lift, shade) {
  const trousers = shade ? COLORS.J : COLORS.j;
  const knee = Math.round(reach / 2);
  p.rect(x, y - 8, 3, 3, trousers);
  p.rect(x + knee, y - 5 - Math.round(lift / 2), 3, 3, trousers);
  p.rect(x + reach, y - 2 - lift, 4, 2, shade ? COLORS.O : COLORS.o);
}

/**
 * @param {{x:number,y:number,vx:number,vy:number,grounded:boolean,landed:number}} body
 * @param {{face:number,stride:number,idle:number}} pose
 */
export function drawPlayer(p, body, pose) {
  const x = Math.round(body.x);
  const y = Math.round(body.y);
  const flip = pose.face < 0;
  const moving = Math.abs(body.vx) > 12;
  const phase = pose.stride;
  let back = [0, 0];
  let front = [0, 0];
  let bob = 0;

  if (!body.grounded) {
    back = body.vy < 0 ? [-3, 3] : [-2, 1];
    front = body.vy < 0 ? [2, 1] : [3, 2];
  } else if (moving) {
    front = [Math.round(Math.sin(phase) * 4), Math.max(0, Math.round(Math.cos(phase) * 3))];
    back = [-front[0], Math.max(0, Math.round(-Math.cos(phase) * 3))];
    bob = Math.abs(Math.sin(phase)) > 0.7 ? 0 : 1;
  } else {
    bob = Math.sin(pose.idle * 2.6) > 0.5 ? -1 : 0;
  }
  if (body.landed > 0) bob = -2;

  const s = flip ? -1 : 1;
  const at = (dx, w) => (flip ? x - dx - w : x + dx);
  leg(p, at(-3, 3), y, back[0] * s, back[1], true);
  leg(p, at(0, 3), y, front[0] * s, front[1], false);

  const top = y - 15 - bob;
  const swing = moving || !body.grounded ? Math.round(Math.sin(phase) * 3) : 0;
  p.rect(at(-4 + swing, 2), top + 2, 2, 5, COLORS.Y);
  p.sprite(TORSO, COLORS, x - 4, top, flip);
  p.rect(at(2 - swing, 2), top + 2, 2, 4, COLORS.Y);
  p.rect(at(2 - swing, 2), top + 6, 2, 2, COLORS.s);
  drawHead(p, x - 5, top - 9, flip, pose.idle % 3.4 > 3.25);
}
