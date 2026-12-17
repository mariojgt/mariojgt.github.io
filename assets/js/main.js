// @ts-check
/**
 * Two ways in: play the world, or read the page. Both use the same articles in
 * index.html. If anything here fails, the page is simply left as it was.
 */
import { places } from '../../content.js';
import { SEASONS, SEASON_NAMES, seasonOn } from './game/seasons.js';
import { count, label, startAnalytics } from './analytics.js';
import { Play } from './play.js';
import { Strips } from './strips.js';

const $ = (selector) => /** @type {HTMLElement} */ (document.querySelector(selector));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const known = (hash) => places.some(({ id }) => `#${id}` === hash);

/** The calendar decides, unless the address says otherwise, as in ?season=autumn */
const asked = new URLSearchParams(location.search).get('season') ?? '';
let season = SEASON_NAMES.includes(asked) ? asked : seasonOn(new Date());

/** @type {Play|null} */
let play = null;
/** @type {Strips|null} */
let strips = null;

function startPlaying(id) {
  play ??= new Play({ calm, season });
  strips?.stop();
  document.body.classList.add('playing');
  $('#game').hidden = false;
  $('#read').hidden = true;
  if (id) play.travel(id);
  play.start();
}

function startReading(id) {
  play?.stop();
  count('read the page');
  document.body.classList.remove('playing');
  $('#game').hidden = true;
  $('#read').hidden = false;
  strips ??= new Strips({ calm, season });
  strips.start();
  // Carry on from wherever the game had got to.
  if (id && id !== 'start') document.getElementById(id)?.scrollIntoView();
  else window.scrollTo(0, 0);
}

/** The place nearest the top of the window. */
function placeInView() {
  const articles = [...document.querySelectorAll('.read .place')];
  const current = articles.findLast((article) => article.getBoundingClientRect().top < innerHeight * 0.4);
  return current && known(`#${current.id}`) ? current.id : 'start';
}

function showSeason() {
  for (const button of document.querySelectorAll('[data-next-season]')) {
    button.textContent = SEASONS[season].label;
    button.setAttribute('aria-label', `${SEASONS[season].label}. Change the season`);
  }
  document.documentElement.dataset.season = season;
  label('season', season);
}

document.addEventListener('click', (event) => {
  if (!(/** @type {HTMLElement} */ (event.target).closest?.('[data-next-season]'))) return;
  season = SEASON_NAMES[(SEASON_NAMES.indexOf(season) + 1) % SEASON_NAMES.length];
  play?.setSeason(season);
  strips?.setSeason(season);
  showSeason();
});

document.addEventListener('click', (event) => {
  const link = /** @type {HTMLElement} */ (event.target).closest?.('[data-mode]');
  if (!link) return;
  event.preventDefault();
  const reading = link.getAttribute('data-mode') === 'read';
  if (reading) startReading(play?.here);
  else startPlaying(placeInView());
  history.replaceState(null, '', reading ? '#read' : location.pathname + location.search);
  if (reading) $('.read__bar .chip').focus({ preventScroll: true });
});

addEventListener('hashchange', () => {
  if (location.hash === '#read') startReading();
  else if (document.body.classList.contains('playing') && known(location.hash)) play?.travel(location.hash.slice(1));
});

document.body.classList.add('ready');
startAnalytics();
showSeason();
try {
  if (location.hash === '#read') startReading();
  else startPlaying(known(location.hash) ? location.hash.slice(1) : undefined);
} catch (error) {
  console.error(error);
  document.body.classList.remove('playing');
  $('#game').hidden = true;
  $('#read').hidden = false;
}
