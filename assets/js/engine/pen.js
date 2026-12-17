// @ts-check
/**
 * Pen: draws flat shapes on a small canvas without anti-aliasing.
 *
 * Canvas paths blur their edges, which turns to mush once the picture is scaled
 * up. So every shape here is broken into whole-pixel rectangles instead.
 */

/** 3x5 lettering. Each digit is one row, read as three bits. */
const SMALL = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553',
  H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555',
  O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557',
  V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '71747', 3: '71317', 4: '55711', 5: '74717', 6: '74757',
  7: '71222', 8: '75757', 9: '75717',
  '.': '00002', ',': '00024', '!': '22202', '?': '71202', '-': '00700', '+': '02720',
  ':': '02020', '/': '11244', "'": '22000', '%': '51245', '<': '12421', '>': '42124',
  '(': '12221', ')': '42224', '#': '57575', '=': '07070', _: '00007', '|': '22222',
  '£': '34647', ' ': '00000',
};

/** Chunky 8-row lettering for the name and the years you can climb on. */
const BIG = {
  A: ['.####.', '######', '##..##', '##..##', '######', '######', '##..##', '##..##'],
  I: ['##', '##', '##', '##', '##', '##', '##', '##'],
  M: ['##...##', '###.###', '#######', '#######', '##.#.##', '##...##', '##...##', '##...##'],
  O: ['.####.', '######', '##..##', '##..##', '##..##', '##..##', '######', '.####.'],
  R: ['#####.', '######', '##..##', '##..##', '#####.', '#####.', '##..##', '##..##'],
  S: ['.#####', '######', '##....', '#####.', '.#####', '....##', '######', '#####.'],
  T: ['######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'],
  0: ['.####.', '######', '##..##', '##..##', '##..##', '##..##', '######', '.####.'],
  1: ['.##.', '###.', '###.', '.##.', '.##.', '.##.', '####', '####'],
  2: ['#####.', '######', '....##', '..####', '.####.', '##....', '######', '######'],
  3: ['#####.', '######', '....##', '..###.', '..###.', '....##', '######', '#####.'],
  4: ['##..##', '##..##', '##..##', '######', '######', '....##', '....##', '....##'],
  5: ['######', '######', '##....', '#####.', '######', '....##', '######', '#####.'],
  6: ['.#####', '######', '##....', '#####.', '######', '##..##', '######', '.####.'],
  7: ['######', '######', '....##', '...###', '..###.', '..##..', '..##..', '..##..'],
  8: ['.####.', '######', '##..##', '.####.', '.####.', '##..##', '######', '.####.'],
  9: ['.####.', '######', '##..##', '######', '.#####', '....##', '######', '#####.'],
};

export const textWidth = (/** @type {string} */ text) => Math.max(0, text.length * 4 - 1);

/**
 * Where each big glyph sits, so the world can turn letters into platforms.
 * @param {string} text @param {number} scale
 */
export function bigLayout(text, scale) {
  let x = 0;
  return [...text].map((char) => {
    const width = BIG[char][0].length * scale;
    const glyph = { char, x, width, height: 8 * scale };
    x += width + scale;
    return glyph;
  });
}

export class Pen {
  /** @param {CanvasRenderingContext2D} ctx */
  constructor(ctx) {
    this.ctx = ctx;
    this.ox = 0;
    this.oy = 0;
    /** Set by the renderer. Lets props dress for the time of year. */
    this.season = /** @type {any} */ (null);
    /** Rectangles filled since the last reset. Shown in the inspector. */
    this.fills = 0;
  }

  /** Move the origin. Always whole pixels, so nothing lands between two. */
  origin(x, y) {
    this.ox = Math.round(x);
    this.oy = Math.round(y);
    return this;
  }

  rect(x, y, w, h, color) {
    const left = Math.round(x) + this.ox;
    const top = Math.round(y) + this.oy;
    const width = Math.round(w);
    const height = Math.round(h);
    if (width <= 0 || height <= 0) return;
    const { canvas } = this.ctx;
    if (left >= canvas.width || top >= canvas.height || left + width <= 0 || top + height <= 0) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(left, top, width, height);
    this.fills++;
  }

  ellipse(cx, cy, rx, ry, color) {
    for (let y = -Math.ceil(ry); y < ry; y++) {
      const k = (y + 0.5) / ry;
      if (k * k >= 1) continue;
      const half = Math.round(rx * Math.sqrt(1 - k * k));
      this.rect(Math.round(cx) - half, Math.round(cy) + y, half * 2, 1, color);
    }
  }

  disc(cx, cy, r, color) {
    this.ellipse(cx, cy, r, r, color);
  }

  /** Dotted outline of an ellipse's upper half. `gap` spaces the dots out. */
  arc(cx, cy, rx, ry, color, gap = 1, size = 1) {
    const steps = Math.ceil(Math.PI * Math.max(rx, ry) / (size + gap - 1));
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI * (i / steps);
      this.rect(cx + Math.cos(a) * rx, cy - Math.sin(a) * ry, size, size, color);
    }
  }

  /** @param {number[][]} points */
  poly(points, color) {
    const ys = points.map((point) => point[1]);
    const bottom = Math.max(...ys);
    for (let y = Math.floor(Math.min(...ys)); y < bottom; y++) {
      const mid = y + 0.5;
      const hits = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        if (a[1] <= mid !== b[1] <= mid) {
          hits.push(a[0] + ((mid - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
        }
      }
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const left = Math.round(hits[i]);
        this.rect(left, y, Math.round(hits[i + 1]) - left, 1, color);
      }
    }
  }

  line(x0, y0, x1, y1, color, size = 1) {
    const steps = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.rect(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, size, size, color);
    }
  }

  /** @param {'left'|'center'} align */
  text(text, x, y, color, align = 'left') {
    let left = align === 'center' ? Math.round(x - textWidth(text) / 2) : x;
    // Accents do not fit in five rows, so é is drawn as e.
    for (const char of text.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) {
      const rows = SMALL[char] ?? SMALL['?'];
      for (let row = 0; row < 5; row++) {
        const bits = Number(rows[row]);
        if (bits === 7) this.rect(left, y + row, 3, 1, color);
        else if (bits === 6) this.rect(left, y + row, 2, 1, color);
        else if (bits === 3) this.rect(left + 1, y + row, 2, 1, color);
        else {
          if (bits & 4) this.rect(left, y + row, 1, 1, color);
          if (bits & 2) this.rect(left + 1, y + row, 1, 1, color);
          if (bits & 1) this.rect(left + 2, y + row, 1, 1, color);
        }
      }
      left += 4;
    }
  }

  big(text, x, y, scale, color, shade) {
    for (const glyph of bigLayout(text, scale)) {
      BIG[glyph.char].forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] !== '#') continue;
          let run = 1;
          while (row[c + run] === '#') run++;
          const gx = x + glyph.x + c * scale;
          const gy = y + r * scale;
          if (shade) this.rect(gx + 2, gy + 2, run * scale, scale, shade);
          c += run;
        }
      });
      BIG[glyph.char].forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] !== '#') continue;
          let run = 1;
          while (row[c + run] === '#') run++;
          this.rect(x + glyph.x + c * scale, y + r * scale, run * scale, scale, color);
          c += run;
        }
      });
    }
  }

  /**
   * Draw a sprite written as rows of characters.
   * @param {string[]} rows @param {Record<string,string>} colors
   */
  sprite(rows, colors, x, y, flip = false) {
    const width = rows[0].length;
    rows.forEach((row, r) => {
      for (let c = 0; c < width; c++) {
        const color = colors[row[c]];
        if (!color) continue;
        let run = 1;
        while (row[c + run] === row[c]) run++;
        this.rect(flip ? x + width - c - run : x + c, y + r, run, 1, color);
        c += run - 1;
      }
    });
  }
}
