# mariojgt.github.io

My portfolio, as a place you can walk through: **https://mariojgt.github.io/**

It starts at sunrise in Brazil in 2013 and ends at first light on Bournemouth pier. The ground is cut open the whole way along, and one cable runs under all of it. Each stop lets you do a small version of the work: scale a zoo's servers, stop exploits until the patch goes live, send three agents to build a bridge.

There is no framework or game engine, and the game uses no image or audio files. Everything is drawn in code on a canvas about 360 pixels wide, then scaled up.

The world follows the calendar: blossom in spring, butterflies in summer, falling leaves in autumn, snow in winter. Press the season button to try the others, or add `?season=winter` to the address.

Prefer to read? **Read instead** (or `/#read`) shows the same content as a normal page. That page is also what you get without JavaScript.

## Run it

```sh
npm start             # http://127.0.0.1:4173
npm run start:phone   # also opens it to your Wi-Fi, and prints the address for your phone
npm test
```

Needs Node. There are no packages to install.

The tests play the real game without a browser. One holds right from Brazil to the pier, one does it with only the scroll wheel, and others check that every skill, the feather and every fast travel stop can be reached. If the path breaks, they fail.

## Controls

| Action | Keys | Mouse or touch |
| --- | --- | --- |
| Walk | Arrow keys, A and D | Scroll, or tap where you want to go |
| Run | Shift | |
| Jump | Space, W, up arrow | Jump button on small screens |
| Try the thing here | E or Enter | The coloured button |
| See how it works | I | Inspect |

## Add or change something

Run `npm start`, edit **`content.js`**, save and refresh. The game, the plain page, the menus and the search details all update. If something is wrong, the terminal says what.

| To add | Do this in `content.js` |
| --- | --- |
| A job or project | Copy the example at the top of the file into `places`. A scene is drawn for you |
| A side project | Add a line to `stalls` in the arcade. A cabinet appears |
| A game | Add a line to `stalls` in games. A big screen appears |
| A skill | Add a word to `skills`. It becomes a tag to pick up |

Then run `npm test` before you publish.

**Draw your own scene:** add an object to a file in `assets/js/game/scenes/` with the same name as the place's `id`. `inss` in `career.js` is a good one to copy.

**Change a season:** colours, weather and months are in `assets/js/game/seasons.js`. A test checks the words stay readable.

**Icons:** `node scripts/make-icons.mjs` draws them from the game sprite.

**Sharing image:** open `scripts/social-card.html` at 1200 x 630 and save a screenshot as `assets/images/og-portfolio.png`.

## Where things are

| Path | What it does |
| --- | --- |
| `content.js` | All the words, links and skills, in order |
| `index.html` | Made from `content.js`. Do not edit it by hand |
| `assets/css/site.css` | The page, captions and controls |
| `assets/js/boot.js` | Loads the rest, and tries again if a file is lost on the way |
| `assets/js/main.js` | Switches between playing and reading, and picks the season |
| `assets/js/analytics.js` | Microsoft Clarity and the cookie question |
| `assets/js/play.js` | Sizing, input, captions and the frame loop |
| `assets/js/strips.js` | The live scenes above each section when reading |
| `assets/js/engine/` | Pixel drawing, physics and sound |
| `assets/js/game/game.js` | The rules of the world. Never touches the page, so it can be tested |
| `assets/js/game/render.js` | Sky, hills, ground, weather and the cable |
| `assets/js/game/palette.js` | One palette per stretch of the path |
| `assets/js/game/scenes/` | What each stop looks like and does |

## Being found, and counting visits

`npm start` and `npm run build` write `index.html`, `llms.txt` (a plain summary for AI assistants) and `sitemap.xml` from `content.js`, so titles, descriptions and structured data never drift apart.

**Google and Bing:** add the site in [Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), paste the codes they give you into `verify` in `content.js`, publish, then submit `sitemap.xml`.

**Microsoft Clarity:** the project is `clarity` in `content.js`. Clarity cannot see inside a canvas, so `assets/js/analytics.js` reports what happens in the game as events, such as `reached patchstack` or `tried frontier`. It starts with cookies refused, as UK and EU rules need, and it is off on a local preview. Open `/?cookies` to see the question locally.

## Publish

GitHub Pages serves the `main` branch from the root. Commit `index.html` along with `content.js`, push to `main`, and it is live.

Fonts are Jersey 10 and Manrope, both under the SIL Open Font License (`assets/fonts/OFL.txt`).
