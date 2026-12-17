/** Checks on the files GitHub Pages will serve. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import * as content from '../content.js';
import { lastUpdated, llms, problems, render, sitemap } from '../scripts/build.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const BASE = 'https://mariojgt.github.io/';
const html = read('index.html');
const meta = (key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];

for (const page of ['index.html', '404.html', 'mario-tarosso-portfolio.html', 'scripts/social-card.html']) {
  test(`${page}: local links and files exist`, () => {
    const source = read(page);
    const ids = [...source.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(ids.length, new Set(ids).size, 'duplicate ids');
    for (const [, url] of source.matchAll(/(?:href|src)="([^"]*)"/g)) {
      assert.ok(url && url !== '#', 'empty link');
      if (/^(https?:|mailto:)/.test(url)) continue;
      if (url.startsWith('#')) assert.ok(ids.includes(url.slice(1)), `missing anchor ${url}`);
      else assert.ok(existsSync(new URL(url.replace(/#.*/, '').replace(/^\//, ''), url.startsWith('/') ? root : new URL(page, root))), `missing ${url}`);
    }
    for (const [tag] of source.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) assert.match(tag, /rel="noopener"/);
  });
}

test('scripts only import files that exist', () => {
  const walk = (dir) => readdirSync(new URL(dir, root), { withFileTypes: true })
    .flatMap((entry) => (entry.isDirectory() ? walk(`${dir}${entry.name}/`) : `${dir}${entry.name}`));
  for (const file of walk('assets/js/')) {
    for (const [, path] of read(file).matchAll(/from '(\.[^']+)'/g)) {
      assert.ok(existsSync(new URL(path, new URL(file, root))), `${file} imports ${path}`);
    }
  }
});

test('content.js has no mistakes, and the published files are up to date with it', async () => {
  assert.deepEqual(await problems(content), []);
  const files = { 'index.html': render(content, lastUpdated()), 'llms.txt': llms(content), 'sitemap.xml': sitemap(content, lastUpdated()) };
  for (const [name, text] of Object.entries(files)) assert.ok(read(name) === text, `${name} is out of date. Run: npm run build`);
});

test('mistakes in content.js are explained', async () => {
  const bad = { places: [{ id: 'One', nav: 'One', title: 'One', role: 'x', text: 'x', look: { building: 'castle', colors: 'pink' }, links: ['https://x.com'] }, { id: 'two' }, { id: 'two' }] };
  const found = (await problems(bad)).join('\n');
  for (const part of ['lowercase', 'Choose from: office', 'Choose from: brazil', 'should look like', 'needs a title', 'used twice']) assert.match(found, new RegExp(part));
});

test('titles fit in search results', () => {
  const { title, description } = content.site;
  assert.ok(title.length <= 60, `title is ${title.length} letters`);
  assert.ok(description.length >= 70 && description.length <= 155, `description is ${description.length} letters`);
});

test('llms.txt covers every job, project and game', () => {
  const text = read('llms.txt');
  assert.match(text, /^# .+\n\n> .+\n/);
  for (const place of content.places) {
    if (place.skills) assert.ok(text.includes(place.title), place.title);
    for (const stall of place.stalls ?? []) assert.ok(text.includes(`[${stall.title}](${stall.link[1]})`), stall.title);
  }
});

test('search and sharing details agree with each other', () => {
  assert.equal(html.match(/<h1/g)?.length, 1);
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)?.[1], BASE);
  assert.equal(meta('og:url'), BASE);
  assert.equal(meta('og:image'), meta('twitter:image'));
  for (const key of ['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:card']) assert.ok(meta(key), key);
  const card = readFileSync(new URL(meta('og:image').replace(BASE, ''), root));
  assert.deepEqual([card.readUInt32BE(16), card.readUInt32BE(20)], [1200, 630]);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some((node) => node['@type'] === 'Person'));
  assert.ok(read('sitemap.xml').includes(`<loc>${BASE}</loc>`));
  for (const icon of JSON.parse(read('site.webmanifest')).icons) assert.ok(existsSync(new URL(icon.src, root)));
});
