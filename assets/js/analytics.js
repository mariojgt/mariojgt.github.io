// @ts-check
/**
 * Microsoft Clarity, which shows how people use the site.
 *
 * Clarity cannot see inside a canvas, so the game reports what happens in it:
 * which stops people reach, and what they try there.
 *
 * It starts with cookies refused, and only sets them if the visitor says yes.
 * It never runs on a local preview, or for browsers set to refuse tracking.
 */
import { site } from '../../content.js';

const KEY = 'mario-cookies';
const refusesAll = Boolean(/** @type {any} */ (navigator).globalPrivacyControl);
const live = Boolean(site.clarity) && !refusesAll && location.hostname === new URL(site.url).hostname;
const seen = new Set();

const clarity = (...args) => /** @type {any} */ (window).clarity?.(...args);

function remembered() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function tellClarity(answer) {
  // There are no adverts here, so that half is always a no.
  clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: answer === 'yes' ? 'granted' : 'denied' });
}

/** Clarity's own loading snippet, with the consent answer queued up first. */
function load(id) {
  const w = /** @type {any} */ (window);
  w.clarity ??= function queue() {
    // The same shape as Clarity's own snippet, which keeps the raw arguments
    (w.clarity.q ??= []).push(arguments);
  };
  tellClarity(remembered());
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${id}`;
  document.head.append(script);
}

/** Something worth counting. Each one is only sent once a visit. */
export function count(event) {
  if (!live || seen.has(event)) return;
  seen.add(event);
  clarity('event', event);
}

/** A label to filter visits by, such as the season. */
export function label(key, value) {
  if (live) clarity('set', key, value);
}

export function startAnalytics() {
  const panel = /** @type {HTMLElement} */ (document.querySelector('#cookies'));
  const preview = new URLSearchParams(location.search).has('cookies');
  if (live) load(site.clarity);

  document.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement} */ (event.target);
    if (target.closest?.('[data-ask-cookies]')) {
      panel.hidden = false;
      panel.querySelector('button')?.focus();
    }
    const button = /** @type {HTMLElement|null} */ (target.closest?.('[data-cookies]'));
    if (!button) return;
    const answer = button.dataset.cookies ?? 'no';
    try {
      localStorage.setItem(KEY, answer);
    } catch { /* Private windows can refuse. The answer still counts for this visit. */ }
    if (live) tellClarity(answer);
    panel.hidden = true;
  });

  // Let people see the place before asking them anything.
  if ((live || preview) && !remembered()) setTimeout(() => { panel.hidden = false; }, preview ? 0 : 5000);
}
