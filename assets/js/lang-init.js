/* Resolve the CV language before first paint so shareable ?lang= URLs never flash. */
(() => {
  'use strict';

  const SUPPORTED = ['es', 'en'];
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('lang');
  let stored = null;

  try {
    stored = window.localStorage.getItem('shift-studio-lang');
  } catch (error) {
    stored = null;
  }

  const lang = SUPPORTED.includes(requested)
    ? requested
    : (SUPPORTED.includes(stored) ? stored : 'es');

  document.documentElement.setAttribute('data-lang', lang);
  document.documentElement.setAttribute('lang', lang);

  if (SUPPORTED.includes(requested)) {
    try {
      window.localStorage.setItem('shift-studio-lang', lang);
    } catch (error) {
      /* Storage can be unavailable in private contexts. */
    }
  }
})();
