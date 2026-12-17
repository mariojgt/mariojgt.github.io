/** Draws the site icons from the same sprite the game uses. Run: node scripts/make-icons.mjs */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Pen } from '../assets/js/engine/pen.js';
import { drawHead } from '../assets/js/game/player.js';

const SIZE = 16;
const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill('#2fa7a6'));
const ctx = {
  canvas: { width: SIZE, height: SIZE },
  fillStyle: '',
  fillRect(x, y, w, h) {
    for (let row = Math.max(0, y); row < Math.min(SIZE, y + h); row++) {
      for (let col = Math.max(0, x); col < Math.min(SIZE, x + w); col++) grid[row][col] = this.fillStyle;
    }
  },
};
const pen = new Pen(ctx);
pen.disc(8, 8, 8, '#8fd3a9');
pen.disc(8, 8, 6, '#f7ecab');
pen.rect(3, 13, 10, 3, '#ffcb3d');
pen.rect(3, 13, 2, 3, '#e09a1f');
drawHead(pen, 3, 4);

const rects = grid.flatMap((row, y) => {
  const runs = [];
  for (let x = 0; x < SIZE;) {
    let w = 1;
    while (row[x + w] === row[x]) w++;
    runs.push(`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${row[x]}"/>`);
    x += w;
  }
  return runs;
});
const out = (name) => new URL(`../assets/${name}`, import.meta.url);
writeFileSync(out('favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects.join('')}</svg>\n`);

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (bytes) => (bytes.reduce((c, byte) => crcTable[(c ^ byte) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const check = Buffer.alloc(4);
  check.writeUInt32BE(crc(body));
  return Buffer.concat([length, body, check]);
}

/** Whole-number scaling. Any pixels left over repeat the edge. */
function png(size) {
  const scale = Math.floor(size / SIZE);
  const pad = Math.floor((size - SIZE * scale) / 2);
  const cell = (n) => Math.max(0, Math.min(SIZE - 1, Math.floor((n - pad) / scale)));
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) raw.writeUIntBE(parseInt(grid[cell(y)][cell(x)].slice(1), 16), y * (size * 3 + 1) + 1 + x * 3, 3);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const [name, size] of [['favicon.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  writeFileSync(out(name), png(size));
}
