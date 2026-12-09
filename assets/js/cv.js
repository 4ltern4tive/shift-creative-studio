/* ==========================================================================
   SHIFT STUDIO® — /cv interaction layer
   Language, shareable URLs, PDF targeting, copy link
   ========================================================================== */

(() => {
  'use strict';

  const BASE_URL = 'https://shiftcreative.pages.dev/cv/';
  const SUPPORTED = ['es', 'en'];
  const PDF = {
    es: '../assets/pdf/Bruno-Perez-CV-ES.pdf',
    en: '../assets/pdf/Bruno-Perez-CV-EN.pdf'
  };
  const FILE = {
    es: 'Bruno-Perez-CV-ES.pdf',
    en: 'Bruno-Perez-CV-EN.pdf'
  };
  const META = {
    es: {
      title: 'Bruno Pérez | Diseñador Gráfico y Visual Senior | CV',
      description: 'Diseñador gráfico y visual senior en Uruguay con más de 10 años de experiencia en identidad visual, packaging, comunicación comercial y diseño digital. Perfil profesional y CV.',
      downloadLabel: 'Descargar CV',
      locale: 'es_UY',
      alternate: 'en_US',
      copied: 'Enlace copiado.',
      copyError: 'No se pudo copiar automáticamente.'
    },
    en: {
      title: 'Bruno Pérez | Senior Graphic & Visual Designer | Resume',
      description: 'Senior Graphic & Visual Designer based in Uruguay with over 10 years of experience in brand identity, packaging, commercial communication and digital design. Professional profile and resume.',
      downloadLabel: 'Download CV',
      locale: 'en_US',
      alternate: 'es_UY',
      copied: 'Link copied.',
      copyError: 'Could not copy automatically.'
    }
  };

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setMeta(selector, value) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', value);
  }

  function setCanonical(url) {
    const el = document.querySelector('link[rel="canonical"]');
    if (el) el.setAttribute('href', url);
  }

  function currentLang() {
    const lang = root.getAttribute('data-lang');
    return SUPPORTED.includes(lang) ? lang : 'es';
  }

  function applyLanguage(lang, options = {}) {
    const next = SUPPORTED.includes(lang) ? lang : 'es';
    const data = META[next];
    const other = next === 'es' ? 'en' : 'es';
    const shareUrl = `${BASE_URL}?lang=${next}`;

    root.setAttribute('data-lang', next);
    root.setAttribute('lang', next);

    document.title = data.title;
    setMeta('meta[name="description"]', data.description);
    setMeta('meta[property="og:title"]', data.title);
    setMeta('meta[property="og:description"]', data.description);
    setMeta('meta[property="og:url"]', shareUrl);
    setMeta('meta[property="og:locale"]', data.locale);
    setMeta('meta[property="og:locale:alternate"]', data.alternate);
    setMeta('meta[name="twitter:title"]', data.title);
    setMeta('meta[name="twitter:description"]', data.description);
    setCanonical(shareUrl);

    // Primary download always follows the active language.
    const primary = document.querySelector('#cv-download-primary');
    const label = document.querySelector('#cv-download-label');
    if (primary) {
      primary.setAttribute('href', PDF[next]);
      primary.setAttribute('download', FILE[next]);
      primary.setAttribute('hreflang', next);
    }
    if (label) label.textContent = data.downloadLabel;

    // Explicit access to the other language version.
    const altEs = document.querySelector('#cv-download-alt');
    const altEn = document.querySelector('#cv-download-alt-en');
    if (altEs) {
      altEs.setAttribute('href', PDF.en);
      altEs.setAttribute('download', FILE.en);
      altEs.setAttribute('hreflang', 'en');
    }
    if (altEn) {
      altEn.setAttribute('href', PDF.es);
      altEn.setAttribute('download', FILE.es);
      altEn.setAttribute('hreflang', 'es');
    }

    document.querySelectorAll('[data-set-lang]').forEach((link) => {
      const active = link.getAttribute('data-set-lang') === next;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const portrait = document.querySelector('.cv-hero__portrait img');
    if (portrait) {
      portrait.setAttribute('alt', portrait.getAttribute(`data-alt-${next}`) || '');
    }

    try {
      window.localStorage.setItem('shift-studio-lang', next);
    } catch (error) {
      /* Storage can be unavailable in private contexts. */
    }

    if (options.updateUrl) {
      const url = `${window.location.pathname}?lang=${next}${window.location.hash}`;
      if (options.replace) {
        window.history.replaceState({ lang: next }, '', url);
      } else {
        window.history.pushState({ lang: next }, '', url);
      }
    }

    if (options.announce) {
      const status = document.querySelector('[data-copy-status]');
      if (status) status.textContent = '';
    }

    document.documentElement.dataset.otherPdf = PDF[other];
  }

  document.addEventListener('click', (event) => {
    const switchLink = event.target.closest('[data-set-lang]');
    if (!switchLink) return;
    event.preventDefault();
    applyLanguage(switchLink.getAttribute('data-set-lang'), {
      updateUrl: true,
      announce: true
    });
    switchLink.focus({ preventScroll: true });
  });

  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('lang');
    applyLanguage(SUPPORTED.includes(requested) ? requested : 'es');
  });

  // Copy the shareable language-specific profile URL.
  const copyButton = document.querySelector('[data-copy-link]');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const lang = currentLang();
      const url = `${BASE_URL}?lang=${lang}`;
      const status = document.querySelector('[data-copy-status]');

      const showStatus = (message) => {
        if (!status) return;
        status.textContent = message;
        window.setTimeout(() => {
          if (status.textContent === message) status.textContent = '';
        }, 3200);
      };

      try {
        await navigator.clipboard.writeText(url);
        showStatus(META[lang].copied);
      } catch (error) {
        const helper = document.createElement('textarea');
        helper.value = url;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          document.execCommand('copy');
          showStatus(META[lang].copied);
        } catch (fallbackError) {
          showStatus(META[lang].copyError);
        }
        helper.remove();
      }
    });
  }

  const topButton = document.querySelector('[data-back-to-top]');
  if (topButton) {
    topButton.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? 'auto' : 'smooth'
      });
    });
  }

  applyLanguage(currentLang());
})();
