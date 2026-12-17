// @ts-check
/**
 * Loads the site. A dropped connection can lose one module, and then none of
 * them run, so try once more before settling for the plain page.
 */
const KEY = 'mario-retried';

import('./main.js').then(
  () => sessionStorage.removeItem(KEY),
  (error) => {
    console.error(error);
    const retried = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (retried) return;
    sessionStorage.setItem(KEY, 'yes');
    location.reload();
  },
);
