/** Plays the real game without a browser, so a broken path can't be published. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { places } from '../content.js';
import { overlaps } from '../assets/js/engine/physics.js';
import { Game, STEP } from '../assets/js/game/game.js';

const ids = places.map(({ id }) => id);
const idle = { axis: 0, jump: false, jumpHeld: false, run: false };

function play(game, input, seconds, until = () => false) {
  for (let t = 0; t < seconds; t += STEP) {
    game.step(typeof input === 'function' ? input(game) : input);
    if (until(game)) return t;
  }
  return null;
}

test('holding right walks the whole path, plane and bridge included', () => {
  const game = new Game();
  const seen = [];
  const arrived = play(game, (g) => {
    if (seen.at(-1) !== g.place.id) seen.push(g.place.id);
    return { ...idle, axis: 1 };
  }, 240, (g) => g.player.x > g.width - 40 || g.place.id === 'engine');
  assert.notEqual(arrived, null, `stuck in ${game.place.id} at ${game.player.x}`);
  // Your own blocks can stop you in the yard, so jump from there on.
  const finished = play(game, (g) => {
    if (seen.at(-1) !== g.place.id) seen.push(g.place.id);
    return { ...idle, axis: 1, jump: g.player.blocked === 1, jumpHeld: true };
  }, 120, (g) => g.player.x > g.width - 40);
  assert.notEqual(finished, null, `stuck in ${game.place.id} at ${game.player.x}`);
  assert.deepEqual(seen, ids);
});

test('scrolling alone gets there and back', () => {
  const game = new Game();
  const scrollTo = (direction, done) => {
    let tick = 0;
    return play(game, (g) => {
      if (tick++ % 12 === 0) g.scroll(60 * direction);
      return idle;
    }, 200, done);
  };
  assert.notEqual(scrollTo(1, (g) => g.player.x > g.width - 60), null, `stuck in ${game.place.id}`);
  assert.notEqual(scrollTo(-1, (g) => g.player.x < 40), null, `stuck in ${game.place.id} on the way back`);
});

test('fast travel lands on solid ground, never inside something', () => {
  for (const compact of [false, true]) {
    const game = new Game({ compact });
    for (const id of ids) {
      assert.ok(game.travel(id));
      assert.equal(game.place.id, id);
      const inside = game.boxesBetween(game.player.x - 20, game.player.x + 20)
        .filter((box) => !box.oneWay && overlaps(game.player, box));
      assert.deepEqual(inside, [], `stuck on arrival at ${id}`);
    }
  }
});

test('every skill can be picked up with at most one jump', () => {
  const game = new Game();
  assert.ok(game.tags.length > 25);
  for (const tag of game.tags) {
    game.travel(tag.place);
    if (tag.place === 'terminal') Object.assign(game.places.find((p) => p.id === 'terminal').state, { sent: true, done: true });
    game.player.x = tag.x;
    play(game, { ...idle, jump: true, jumpHeld: true }, 0.5, () => tag.got);
    assert.ok(tag.got, `${tag.key} is out of reach`);
  }
});

test('the feather can be reached with a staircase', () => {
  const game = new Game();
  game.travel('engine');
  const yard = game.places.find((place) => place.id === 'engine');
  yard.state.blocks = {};
  for (let step = 1; step <= 4; step++) {
    for (let row = 0; row < step; row++) yard.state.blocks[`${8 + step},${row}`] = 'block';
  }
  yard.state.blocks['13,3'] = 'block';
  play(game, (g) => ({ ...idle, axis: g.localX < 326 ? 1 : 0, jump: g.player.grounded && (g.player.blocked === 1 || g.localX > 320), jumpHeld: true }),
    20, () => yard.state.won);
  assert.ok(yard.state.won);
});

test('pressing E in mid-air builds underfoot', () => {
  const game = new Game();
  game.travel('engine');
  const { state } = game.places.find((place) => place.id === 'engine');
  state.blocks = {};
  play(game, { ...idle, jump: true, jumpHeld: true }, 0.3);
  game.act();
  play(game, idle, 1);
  assert.equal(Object.keys(state.blocks).length, 1);
  assert.equal(game.player.y, -32);
  assert.ok(game.player.grounded);
});

test('the attack on the wall ends, even if you only watch', () => {
  const game = new Game();
  game.travel('patchstack');
  const { state } = game.places.find((place) => place.id === 'patchstack');
  game.act();
  assert.ok(state.wave);
  assert.notEqual(play(game, idle, 60, () => state.done), null);
});

test('every action can be repeated without throwing', () => {
  const game = new Game();
  for (const id of ids) {
    game.travel(id);
    for (let i = 0; i < 12; i++) {
      game.act();
      play(game, idle, 0.6);
    }
  }
});

test('a new place works with only the words filled in', () => {
  const basic = { id: 'new', nav: 'New', title: 'São Paulo Studio', role: 'Anything', text: 'Words.', skills: ['Go', 'Rust'] };
  const looks = [undefined, { building: 'shop', colors: 'savanna' }, { building: 'house', year: '2026' }, { building: 'tower', colors: 'night', year: '2028' }];
  for (const look of looks) {
    const game = new Game({ content: [places[0], { ...basic, look }, { ...basic, id: 'stalls', scene: 'arcade', stalls: [{ id: 'x', title: 'X', color: '#ffffff' }] }, places.at(-1)] });
    const arrived = play(game, { ...idle, axis: 1 }, 60, (g) => g.player.x > g.width - 40);
    assert.notEqual(arrived, null, `stuck in ${game.place.id}`);
    game.travel('new');
    game.act();
    assert.ok(game.place.state.on);
  }
});
