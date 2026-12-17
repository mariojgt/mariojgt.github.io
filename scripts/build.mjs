/**
 * Writes index.html, llms.txt and sitemap.xml from content.js. `npm start` does this for you on every
 * refresh, so you only need `npm run build` if the server is not running.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const today = () => new Date().toISOString().slice(0, 10);
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const anchor = ([label, url]) => {
  const away = url.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"';
  return `<a href="${escape(url)}"${away}>${escape(label)}</a>`;
};

/** Plain-English problems with the content, or an empty list. */
export async function problems({ places }) {
  const { BUILDINGS } = await import('../assets/js/game/scenes/ready-made.js');
  const { PALETTES } = await import('../assets/js/game/palette.js');
  const found = [];
  const seen = new Set(['read', 'game', 'how']);
  for (const [i, place] of places.entries()) {
    const name = place.id ? `"${place.id}"` : `number ${i + 1}`;
    for (const field of ['id', 'nav', 'title', 'role', 'text']) if (!place[field]) found.push(`Place ${name} needs a ${field}.`);
    if (place.id && !/^[a-z][a-z0-9-]*$/.test(place.id)) found.push(`The id ${name} can only use lowercase letters, numbers and dashes.`);
    if (seen.has(place.id)) found.push(`The id ${name} is used twice, or is reserved.`);
    seen.add(place.id);
    const { colors, building, year } = place.look ?? {};
    if (colors && !PALETTES[colors]) found.push(`${name} asks for the colors "${colors}". Choose from: ${Object.keys(PALETTES).join(', ')}.`);
    if (building && !BUILDINGS[building]) found.push(`${name} asks for the building "${building}". Choose from: ${Object.keys(BUILDINGS).join(', ')}.`);
    if (year && !/^\d+$/.test(year)) found.push(`The year in ${name} can only be numbers.`);
    const links = [...(place.links ?? []), ...(place.stalls ?? []).map((stall) => stall.link)];
    for (const link of links) {
      if (!Array.isArray(link) || !/^(https?:\/\/|mailto:)/.test(link[1] ?? '')) found.push(`A link in ${name} should look like ['Label', 'https://...'].`);
    }
    for (const stall of place.stalls ?? []) {
      if (!stall.id || !stall.title || !stall.text || !stall.color) found.push(`A stall in ${name} needs an id, title, text and color.`);
    }
  }
  return found;
}

/** Every module the page loads, so the browser can fetch them all at once. */
function modules(entry = 'assets/js/main.js', found = new Set()) {
  if (found.has(entry)) return found;
  found.add(entry);
  const source = readFileSync(new URL(entry, root), 'utf8');
  for (const [, path] of source.matchAll(/from '(\.[^']+)'/g)) {
    modules(new URL(path, new URL(entry, root)).href.replace(root.href, ''), found);
  }
  return found;
}

function article(place, index) {
  const heading = index === 0 ? 'h1' : 'h2';
  const lines = [
    `      <article class="place" id="${place.id}">`,
    '        <div class="place__text">',
    '          <header class="place__head">',
    place.when && `            <p class="place__when">${escape(place.when)}</p>`,
    `            <${heading} class="place__title">${escape(place.title)}</${heading}>`,
    `            <p class="place__role">${escape(place.role)}</p>`,
    '          </header>',
    '          <div class="place__body">',
    `            <p>${escape(place.text)}${place.play ? ` <span class="only-game">${escape(place.play)}</span>` : ''}</p>`,
  ];
  if (index === 0) {
    lines.push(
      '            <p class="hint hint--keys">Arrow keys or scroll to walk, <kbd>Space</kbd> to jump, <kbd>E</kbd> to try things.</p>',
      '            <p class="hint hint--touch">Tap where you want to go.</p>',
    );
  }
  if (place.stalls?.length) {
    lines.push('            <ul class="stalls">');
    for (const stall of place.stalls) {
      lines.push(
        `              <li data-stall="${escape(stall.id)}">`,
        `                <h3>${escape(stall.title)}</h3>`,
        stall.note && `                <p class="stalls__note">${escape(stall.note)}</p>`,
        `                <p class="stalls__text">${escape(stall.text)}</p>`,
        `                ${anchor(stall.link)}`,
        '              </li>',
      );
    }
    lines.push('            </ul>');
  }
  if (place.links?.length) {
    lines.push('            <ul class="links">', ...place.links.map((link) => `              <li>${anchor(link)}</li>`), '            </ul>');
  }
  lines.push('          </div>');
  if (place.skills?.length) {
    lines.push('          <ul class="tools" aria-label="Skills from this stop">', ...place.skills.map((skill) => `            <li>${escape(skill)}</li>`), '          </ul>');
  }
  lines.push('        </div>', '      </article>');
  return lines.filter(Boolean).join('\n');
}

function schema({ site, places }, updated) {
  const person = `${site.url}#person`;
  const studio = 'https://thedevrealm.com/#organization';
  const stallType = (place, stall) => {
    if (place.id === 'games') return 'VideoGame';
    return stall.link[1].includes('github.com') ? 'SoftwareSourceCode' : 'SoftwareApplication';
  };
  const projects = places.flatMap((place) => [
    ...(place.schema ? [{ type: place.schema, name: place.title, url: place.links?.[0]?.[1], text: place.text, links: place.links }] : []),
    ...(place.stalls ?? []).map((stall) => ({ type: stallType(place, stall), name: stall.title, url: stall.link[1], text: stall.text, links: [stall.link] })),
  ]).map(({ type, name, url, text, links }) => {
    const code = links.find(([, link]) => link.includes('github.com'))?.[1];
    return {
      '@type': type, name, url, description: text, author: { '@id': person },
      ...(type === 'SoftwareSourceCode' && code ? { codeRepository: code } : {}),
      ...(type === 'SoftwareApplication' ? { applicationCategory: 'DeveloperApplication' } : {}),
      ...(type === 'VideoGame' ? { gamePlatform: 'PC', publisher: { '@id': studio } } : {}),
    };
  });
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person', '@id': person, name: site.name, url: site.url, mainEntityOfPage: { '@id': `${site.url}#webpage` },
        image: { '@type': 'ImageObject', url: `${site.url}assets/images/mario-tarosso.webp`, width: 460, height: 460, caption: site.name },
        ...site.person,
      },
      {
        '@type': 'Organization', '@id': studio, name: 'The Dev Realm', url: 'https://thedevrealm.com/',
        founder: { '@id': person }, sameAs: ['https://www.youtube.com/@TheDevRealm'],
      },
      { '@type': 'WebSite', '@id': `${site.url}#website`, url: site.url, name: site.name, inLanguage: 'en-GB', publisher: { '@id': person } },
      {
        '@type': 'ProfilePage', '@id': `${site.url}#webpage`, url: site.url, name: site.title, description: site.description,
        inLanguage: 'en-GB', dateModified: updated,
        isPartOf: { '@id': `${site.url}#website` }, mainEntity: { '@id': person },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${site.url}assets/images/og-portfolio.png`, width: 1200, height: 630 },
      },
      {
        '@type': 'ItemList', name: `Projects by ${site.name}`,
        itemListElement: projects.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
      },
    ],
  };
}

/** A plain summary for AI assistants. See https://llmstxt.org */
export function llms({ site, places }) {
  const line = (title, url, ...parts) => `- [${title}](${url}): ${parts.filter(Boolean).map((part) => part.replace(/\.$/, '')).join('. ')}.`;
  const skills = (place) => place.skills?.length && `Skills: ${place.skills.join(', ')}`;
  const jobs = places.filter((place) => place.when && place.when !== 'Workshop' && place.skills?.length);
  const projects = places.filter((place) => place.when === 'Workshop');
  const last = places.at(-1);
  return `# ${site.name}

> ${site.person.description} ${last.text.split('. ').find((part) => part.startsWith('I am open')) ?? ''}.

This site is a small pixel art game that walks through a career, with the same words on a plain page at ${site.url}#read. Everything it says is below.

## Career

${jobs.map((place) => line(place.title, `${site.url}#${place.id}`, `${place.role}, ${place.when}`, place.text, skills(place))).join('\n')}

## Projects

${projects.filter((place) => !place.stalls).map((place) => line(place.title, place.links?.[0]?.[1] ?? `${site.url}#${place.id}`, place.role, place.text, skills(place))).join('\n')}

${projects.filter((place) => place.stalls).map((place) => `## ${place.title}

${place.text}

${place.stalls.map((stall) => line(stall.title, stall.link[1], stall.note, stall.text)).join('\n')}`).join('\n\n')}

## Contact

${last.links.map(([label, url]) => `- [${label}](${url})`).join('\n')}
`;
}

export const sitemap = ({ site }, updated) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${site.url}</loc>
    <lastmod>${updated}</lastmod>
    <image:image>
      <image:loc>${site.url}assets/images/og-portfolio.png</image:loc>
    </image:image>
    <image:image>
      <image:loc>${site.url}assets/images/mario-tarosso.webp</image:loc>
    </image:image>
  </url>
</urlset>
`;

/** @param {string} updated the day the words last changed, such as 2026-12-17 */
export function render(content, updated) {
  const { site, places } = content;
  const image = `${site.url}assets/images/og-portfolio.png`;
  const json = JSON.stringify(schema(content, updated), null, 2).replace(/</g, '\\u003c').replace(/^/gm, '      ');
  return `<!doctype html>
<!-- Made from content.js by scripts/build.mjs. Edit that file instead of this one. -->
<html lang="en-GB">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#47141c" />
    <meta name="color-scheme" content="dark" />
    <title>${escape(site.title)}</title>
    <meta name="description" content="${escape(site.description)}" />
    <meta name="author" content="${escape(site.name)}" />
    <meta name="application-name" content="${escape(site.name)}" />
    <meta name="apple-mobile-web-app-title" content="${escape(site.name)}" />
    <meta name="format-detection" content="telephone=no" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
${[['google-site-verification', site.verify.google], ['msvalidate.01', site.verify.bing]].filter(([, code]) => code).map(([name, code]) => `    <meta name="${name}" content="${escape(code)}" />\n`).join('')}    <link rel="canonical" href="${site.url}" />
    <link rel="alternate" type="text/plain" href="llms.txt" title="Plain text summary" />
${site.person.sameAs.map((url) => `    <link rel="me" href="${escape(url)}" />`).join('\n')}
    <meta property="og:type" content="profile" />
    <meta property="profile:first_name" content="${escape(site.person.givenName)}" />
    <meta property="profile:last_name" content="${escape(site.person.familyName)}" />
    <meta property="profile:username" content="${escape(site.person.alternateName)}" />
    <meta property="og:locale" content="en_GB" />
    <meta property="og:site_name" content="${escape(site.name)}" />
    <meta property="og:title" content="${escape(site.shareTitle)}" />
    <meta property="og:description" content="${escape(site.description)}" />
    <meta property="og:url" content="${site.url}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:secure_url" content="${image}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escape(site.shareImageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="${escape(site.x)}" />
    <meta name="twitter:creator" content="${escape(site.x)}" />
    <meta name="twitter:title" content="${escape(site.shareTitle)}" />
    <meta name="twitter:description" content="${escape(site.description)}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${escape(site.shareImageAlt)}" />
    <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="assets/favicon.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="assets/apple-touch-icon.png" sizes="180x180" />
    <link rel="manifest" href="site.webmanifest" />
    <link rel="preload" href="assets/fonts/jersey-10-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="assets/css/site.css" />
${[...modules()].sort().map((file) => `    <link rel="modulepreload" href="${file}" />`).join('\n')}
    <script type="module" src="assets/js/boot.js"></script>
    <script type="application/ld+json">
${json}
    </script>
  </head>
  <body>
    <a class="skip" href="#read" data-mode="read">Skip the game and read the page</a>

    <!-- The playable version. Its captions are copied from the articles below. -->
    <div class="game" id="game" hidden>
      <canvas class="game__view" id="view" aria-hidden="true"></canvas>

      <header class="bar">
        <p class="bar__who" id="who">${escape(site.name)}</p>
        <p class="bar__count" id="count"></p>
        <button class="chip" id="inspect" type="button" aria-pressed="false">Inspect</button>
        <button class="chip" type="button" data-next-season>Season</button>
        <button class="chip" id="sound" type="button" aria-pressed="false">Sound off</button>
        <a class="chip chip--main" href="#read" data-mode="read">Read instead</a>
      </header>

      <section class="caption" id="caption" aria-live="polite" aria-label="Where you are"></section>

      <nav class="path" aria-label="Places">
        <ol>
${places.map((place) => `          <li><a href="#${place.id}" data-go="${place.id}"><span>${escape(place.nav)}</span></a></li>`).join('\n')}
        </ol>
        <span class="path__me" id="me" aria-hidden="true"></span>
      </nav>

      <div class="pad" id="pad">
        <button type="button" data-hold="left" aria-label="Walk left"><svg viewBox="0 0 8 8" aria-hidden="true"><path d="M5 1h1v6H5V6H4V5H3V3h1V2h1z" /></svg></button>
        <button type="button" data-hold="right" aria-label="Walk right"><svg viewBox="0 0 8 8" aria-hidden="true"><path d="M3 1H2v6h1V6h1V5h1V3H4V2H3z" /></svg></button>
        <label class="pad__go">
          <span>Go to</span>
          <select id="goto">
${places.map((place) => `            <option value="${place.id}">${escape(place.nav)}</option>`).join('\n')}
          </select>
        </label>
        <button type="button" data-hold="jump" aria-label="Jump"><svg viewBox="0 0 8 8" aria-hidden="true"><path d="M1 5v1h6V5H6V4H5V3H3v1H2v1z" /></svg></button>
      </div>
    </div>

    <section class="cookies" id="cookies" aria-label="Cookies" hidden>
      <p>Can I use cookies to see how you explore?</p>
      <div class="row">
        <button class="chip" type="button" data-cookies="yes">Yes, that is fine</button>
        <button class="chip" type="button" data-cookies="no">No thanks</button>
      </div>
    </section>

    <main class="read" id="read">
      <header class="read__bar">
        <p>${escape(site.name)}</p>
        <a class="chip chip--main" href="#start" data-mode="play">Play it instead</a>
      </header>

${places.map(article).join('\n')}

      <article class="place place--how" id="how">
        <div class="place__text">
          <header class="place__head">
            <h2 class="place__title">How it is built</h2>
            <p class="place__role">No framework, no game engine, no image files</p>
          </header>
          <div class="place__body">
            <p>Every shape is drawn in code on a canvas about 360 pixels wide, then scaled up. Physics runs at a fixed 120 steps a second, the colours follow the season, and an automated test walks the whole path from Brazil to the pier.</p>
            <p class="only-page">I use Microsoft Clarity to see how people use this site, including recordings of clicks and scrolling. It only sets cookies if you say yes. Microsoft explains what it does with the data in its <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener">privacy statement</a>.</p>
            <ul class="links">
              <li>${anchor(['Read the source', site.source])}</li>
              <li><button class="chip" type="button" data-ask-cookies>Cookie choice</button></li>
            </ul>
          </div>
          <dl class="stats"></dl>
        </div>
      </article>
    </main>
  </body>
</html>
`;
}

/** The day the words last changed, as the sitemap has it. */
export const lastUpdated = () => readFileSync(new URL('sitemap.xml', root), 'utf8').match(/<lastmod>(.*?)<\/lastmod>/)?.[1] ?? today();

/** Build from the latest content.js. Nothing is written if something is wrong with it. */
export async function build() {
  const content = await import(`../content.js?at=${Date.now()}`);
  const wrong = await problems(content);
  if (wrong.length) throw new Error(`content.js needs a fix:\n  - ${wrong.join('\n  - ')}`);
  const before = lastUpdated();
  const same = readFileSync(new URL('index.html', root), 'utf8') === render(content, before);
  const updated = same ? before : today();
  let changed = false;
  for (const [name, text] of Object.entries({ 'index.html': render(content, updated), 'llms.txt': llms(content), 'sitemap.xml': sitemap(content, updated) })) {
    const file = new URL(name, root);
    if (existsSync(file) && readFileSync(file, 'utf8') === text) continue;
    writeFileSync(file, text);
    changed = true;
  }
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log((await build()) ? 'Pages updated.' : 'Everything was already up to date.');
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
