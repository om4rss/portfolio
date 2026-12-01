(() => {
  'use strict';

  // Deferred GA4 injection after first user interaction
  const injectTracking = () => {
    if (window.gtagInitialized) return;
    window.gtagInitialized = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-KWXNGXX7TG';
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', 'G-KWXNGXX7TG');
  };

  window.addEventListener('pointerdown', injectTracking, { once: true, passive: true });
  window.addEventListener('keydown', injectTracking, { once: true, passive: true });
  window.addEventListener('scroll', injectTracking, { once: true, passive: true });

  // Theme controller (respects manual toggle across home/gallery/project)
  const themeBtns = document.querySelectorAll('#theme-toggle-btn, .js-theme-toggle');
  if (themeBtns.length) {
    const primaryBtn = document.getElementById('theme-toggle-btn') || themeBtns[0];
    const storageKey = primaryBtn.getAttribute('data-theme-storage') || 'om4r-theme';
    const isPixel = storageKey === 'pixel-theme';
    const darkMql = window.matchMedia('(prefers-color-scheme: dark)');

    const getStoredTheme = () => {
      try {
        const stored = localStorage.getItem(storageKey);
        return stored === 'dark' || stored === 'light' ? stored : null;
      } catch (_) {
        return null;
      }
    };

    const getEffectiveTheme = () => {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'dark' || attr === 'light') return attr;
      if (isPixel) return darkMql.matches ? 'dark' : 'light';
      const pageMode = document.body.getAttribute('data-page') || 'home';
      return pageMode === 'gallery' ? 'light' : 'dark';
    };

    const syncThemeButtons = () => {
      const pressed = String(getEffectiveTheme() === 'dark');
      themeBtns.forEach((btn) => btn.setAttribute('aria-pressed', pressed));
    };

    const initialStored = getStoredTheme();
    if (initialStored) {
      document.documentElement.setAttribute('data-theme', initialStored);
    } else if (isPixel) {
      document.documentElement.setAttribute('data-theme', darkMql.matches ? 'dark' : 'light');
    }
    syncThemeButtons();
    window.syncThemeButtons = syncThemeButtons;

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        syncThemeButtons();
        try {
          localStorage.setItem(storageKey, next);
        } catch (_) {
          // ignore storage errors
        }
      });
    });
  }

  // URL normalization & route matching
  const normPath = (p) => {
    const clean = (p || '/').replace(/\/index(?:\.html)?$/i, '/') || '/';
    return clean === '/' ? '/' : clean.replace(/\.html$/i, '');
  };

  const isPortfolioRoute = (pathname) => {
    const clean = normPath(pathname);
    if (clean === '/' || clean === '/projects' || clean === '/certificates' || clean === '/about') {
      return true;
    }
    return /^\/projects\/[a-z0-9-]+$/i.test(clean);
  };

  // Live Cairo timecode readout on fixed left rail
  const railTc = document.getElementById('rail-tc');
  if (railTc) {
    let formatter = null;
    try {
      formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch (_) {
      formatter = null;
    }
    const updateRailTime = () => {
      const now = new Date();
      const timeStr = formatter ? formatter.format(now) : now.toTimeString().slice(0, 8);
      railTc.textContent = `CAI ${timeStr}`;
    };
    updateRailTime();
    window.setInterval(updateRailTime, 1000);
  }

  // Crimson navigation drawer (current route = bright white, others muted)
  const drawerWrap = document.getElementById('drawer-wrap');
  const drawerBackdrop = drawerWrap ? drawerWrap.querySelector('.drawer-backdrop') : null;
  const menuBtn = document.getElementById('menu-btn');
  const closeBtn = document.getElementById('close-btn');
  const drawerLinks = drawerWrap ? Array.from(drawerWrap.querySelectorAll('.drawer-link')) : [];

  const pathForControl = (el) => {
    try {
      const raw = el.getAttribute('data-href') || '';
      return raw ? normPath(new URL(raw, window.location.href).pathname) : '';
    } catch (_) {
      return '';
    }
  };

  const syncDrawerState = (targetPath) => {
    const cleanTarget = normPath(targetPath);
    const activeRoute = cleanTarget.startsWith('/projects/') ? '/projects' : cleanTarget;
    drawerLinks.forEach((link) => {
      const match = pathForControl(link) === activeRoute;
      link.classList.toggle('active', match);
      if (match) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  let lastTriggerEl = null;
  const setDrawerOpen = (open) => {
    if (!drawerWrap) return;
    drawerWrap.classList.toggle('is-open', open);
    drawerWrap.setAttribute('aria-hidden', String(!open));
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      lastTriggerEl = document.activeElement;
      if (closeBtn) closeBtn.focus();
    } else if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  };

  if (menuBtn && drawerWrap) {
    menuBtn.addEventListener('click', () => {
      syncDrawerState(window.location.pathname);
      setDrawerOpen(true);
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawerOpen(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawerWrap && drawerWrap.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });
  if (drawerWrap) syncDrawerState(window.location.pathname);

  // Projects dot-filter table & horizontal scroll controls
  function initProjectsHub(root = document) {
    const dotBar = root.querySelector('.dot-filters');
    const dotBtns = root.querySelectorAll('.dot-filter-btn');
    const rows = Array.from(root.querySelectorAll('.index-row'));
    if (dotBar && rows.length) {
      dotBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.dot-filter-btn');
        if (!btn || btn.classList.contains('active')) return;

        dotBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const filter = btn.getAttribute('data-filter');
        rows.forEach((row) => {
          const tags = (row.getAttribute('data-tags') || '').split(',').map((t) => t.trim());
          row.classList.toggle('hidden', filter !== 'all' && !tags.includes(filter));
        });
      });
    }

    const track = root.querySelector('.projects-track');
    const prevBtn = root.querySelector('#projects-prev');
    const nextBtn = root.querySelector('#projects-next');
    if (track && prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => track.scrollBy({ left: -370, behavior: 'smooth' }));
      nextBtn.addEventListener('click', () => track.scrollBy({ left: 370, behavior: 'smooth' }));
    }
  }
  initProjectsHub(document);

  // Certificates topic filters
  function initCertFilters(root = document) {
    const filterBar = root.querySelector('.cert-filter-bar');
    const filterBtns = root.querySelectorAll('.filter-btn');
    const certGrid = root.querySelector('#certs-grid');
    const certCards = Array.from(root.querySelectorAll('.cert-card'));
    if (!filterBar || !certCards.length) return;

    const TOPIC_ORDER = ['sysadmin', 'cyber', 'ai', 'dev', 'design', 'notion', 'lang'];
    function sortCertsByTopic() {
      if (!certGrid) return;
      certCards.sort((a, b) => {
        const idxA = TOPIC_ORDER.indexOf(a.getAttribute('data-category') || '');
        const idxB = TOPIC_ORDER.indexOf(b.getAttribute('data-category') || '');
        const rankCatA = idxA === -1 ? 99 : idxA;
        const rankCatB = idxB === -1 ? 99 : idxB;
        if (rankCatA !== rankCatB) return rankCatA - rankCatB;

        const compA = (a.getAttribute('data-company') || '').toLowerCase();
        const compB = (b.getAttribute('data-company') || '').toLowerCase();
        if (compA !== compB) return compA.localeCompare(compB);

        const rankA = parseInt(a.getAttribute('data-rank') || '99', 10);
        const rankB = parseInt(b.getAttribute('data-rank') || '99', 10);
        if (rankA !== rankB) return rankA - rankB;

        return a.querySelector('h3').textContent.toLowerCase().localeCompare(b.querySelector('h3').textContent.toLowerCase());
      });
      const fragment = document.createDocumentFragment();
      certCards.forEach((card) => fragment.appendChild(card));
      certGrid.appendChild(fragment);
    }

    let filterTimeout = null;
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn || btn.classList.contains('active')) return;

      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.getAttribute('data-filter');
      if (filterTimeout) clearTimeout(filterTimeout);

      certCards.forEach((card) => {
        const isMatch = filter === 'all' || card.getAttribute('data-category') === filter;
        if (!isMatch && !card.classList.contains('hidden')) {
          card.classList.add('filtering-out');
        }
      });

      filterTimeout = setTimeout(() => {
        if (filter === 'all') sortCertsByTopic();
        certCards.forEach((card) => {
          const isMatch = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.remove('filtering-out');
          if (isMatch) {
            card.classList.remove('hidden');
            card.classList.add('filtering-in');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => card.classList.remove('filtering-in'));
            });
          } else {
            card.classList.add('hidden');
          }
        });
      }, 75);
    });
  }
  initCertFilters(document);

  // Copy email helper
  function initCopyEmail(root = document) {
    const btns = root.querySelectorAll('#copy-email-btn, #home-copy-email, .js-copy-email');
    const statusEl = document.getElementById('copy-status');
    const emailAddress = 'omardoestech@gmail.com';

    btns.forEach((btn) => {
      if (btn.dataset.copyBound === '1') return;
      btn.dataset.copyBound = '1';
      const defaultText = btn.textContent;
      const defaultCursor = btn.getAttribute('data-cursor') || 'Copy email';
      let timer = null;

      btn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(emailAddress);
          } else {
            throw new Error('Clipboard unavailable');
          }
        } catch (_) {
          window.location.href = `mailto:${emailAddress}`;
          return;
        }

        btn.textContent = btn.id === 'home-copy-email' ? 'Copied omardoestech@gmail.com' : 'Copied email';
        btn.setAttribute('data-cursor', 'Copied!');
        if (typeof window.refreshCursorLabel === 'function') window.refreshCursorLabel(btn);
        if (statusEl) statusEl.textContent = `Copied ${emailAddress} to clipboard.`;

        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          btn.textContent = defaultText;
          btn.setAttribute('data-cursor', defaultCursor);
          if (typeof window.refreshCursorLabel === 'function') window.refreshCursorLabel(btn);
        }, 1600);
      });
    });
  }
  initCopyEmail(document);

  // Context-aware AMD Red cursor
  const cursorEl = document.getElementById('amd-cursor');
  const cursorLabelEl = cursorEl ? cursorEl.querySelector('.amd-cursor-label') : null;
  if (
    cursorEl &&
    cursorLabelEl &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    let targetX = -100;
    let targetY = -100;
    let cursorRaf = null;
    let lastLabel = '';
    let forceFlipped = false;

    const renderCursor = () => {
      cursorEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      cursorEl.classList.toggle('is-flipped', forceFlipped || targetX > window.innerWidth - 170);
      cursorRaf = null;
    };

    const TEXT_SELECTOR = 'p, h1, h2, h3, li, .exp-year, .exp-org, .exp-title, .exp-event-title, .exp-event-date, .project-eyebrow, .project-summary, .spec-label, .spec-value';

    const isPointOverText = (el, x, y) => {
      if (!el || x < 0 || y < 0 || !document.createRange) return false;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      const range = document.createRange();
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        range.selectNodeContents(node);
        const rects = range.getClientRects();
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (r.width <= 0 || r.height <= 0) continue;
          if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 1 && y <= r.bottom + 1) {
            return true;
          }
        }
      }
      return false;
    };

    const updateCursorState = (target, x = targetX, y = targetY) => {
      if (!target || !target.closest) {
        forceFlipped = false;
        cursorEl.classList.remove('is-labeled', 'is-hover', 'is-text');
        cursorEl.classList.toggle('is-flipped', x > window.innerWidth - 170);
        if (lastLabel) {
          lastLabel = '';
          cursorLabelEl.textContent = '';
        }
        return;
      }

      const labeled = target.closest('[data-cursor]');
      if (labeled) {
        const nextLabel = labeled.getAttribute('data-cursor') || '';
        forceFlipped = labeled.getAttribute('data-cursor-side') === 'left';
        cursorEl.classList.add('is-labeled');
        cursorEl.classList.remove('is-hover', 'is-text');
        cursorEl.classList.toggle('is-flipped', forceFlipped || x > window.innerWidth - 170);
        if (nextLabel !== lastLabel) {
          lastLabel = nextLabel;
          cursorLabelEl.textContent = nextLabel;
        }
        return;
      }

      forceFlipped = false;
      cursorEl.classList.toggle('is-flipped', x > window.innerWidth - 170);
      if (lastLabel) {
        lastLabel = '';
        cursorLabelEl.textContent = '';
      }
      cursorEl.classList.remove('is-labeled');

      const clickable = target.closest('a, button, [role="button"], [role="link"], .skill-tag');
      if (clickable) {
        cursorEl.classList.add('is-hover');
        cursorEl.classList.remove('is-text');
        return;
      }

      const textEl = target.closest(TEXT_SELECTOR);
      if (textEl && !textEl.closest('a, button, [role="link"]') && isPointOverText(textEl, x, y)) {
        cursorEl.classList.add('is-text');
        cursorEl.classList.remove('is-hover');
        return;
      }

      cursorEl.classList.remove('is-hover', 'is-text');
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!cursorEl.classList.contains('is-visible')) cursorEl.classList.add('is-visible');
        updateCursorState(e.target, e.clientX, e.clientY);
        if (!cursorRaf) cursorRaf = requestAnimationFrame(renderCursor);
      },
      { passive: true }
    );

    window.addEventListener('pointerdown', () => cursorEl.classList.add('is-pressed'), { passive: true });
    window.addEventListener('pointerup', () => cursorEl.classList.remove('is-pressed'), { passive: true });

    document.addEventListener('pointerleave', () => {
      cursorEl.classList.remove('is-visible', 'is-labeled', 'is-hover', 'is-text', 'is-pressed');
      lastLabel = '';
      cursorLabelEl.textContent = '';
    });

    window.refreshCursorLabel = (el) => {
      const hoverEl =
        el || (targetX >= 0 && targetY >= 0 ? document.elementFromPoint(targetX, targetY) : null);
      updateCursorState(hoverEl, targetX, targetY);
    };
  }

  // Snappy Blur-Effect SPA Router (zero blank screen, zero curtain)
  const mainEl = document.querySelector('main#main');
  if (mainEl && window.history && window.history.pushState && window.fetch && window.DOMParser) {
    const descMeta = document.querySelector('meta[name="description"]');
    const canonLink = document.querySelector('link[rel="canonical"]');
    const pageCache = new Map();
    const inflightFetches = new Map();
    let currentRoutePath = normPath(window.location.pathname);
    let navToken = 0;

    if (window.location.pathname.endsWith('.html') && isPortfolioRoute(window.location.pathname)) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.pathname = currentRoutePath;
      history.replaceState({ path: currentRoutePath }, '', cleanUrl.href);
    }

    pageCache.set(currentRoutePath, {
      title: document.title,
      description: descMeta ? descMeta.getAttribute('content') || '' : '',
      canonical: canonLink ? canonLink.getAttribute('href') || '' : '',
      pageMode: document.body.getAttribute('data-page') || 'home',
      mainHtml: mainEl.innerHTML,
    });

    const fetchPageData = (url) => {
      const key = normPath(url.pathname);
      if (pageCache.has(key)) return Promise.resolve(pageCache.get(key));
      if (inflightFetches.has(key)) return inflightFetches.get(key);

      const parseHtmlDoc = (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const parsedMain = doc.querySelector('main#main');
        return parsedMain ? { doc, parsedMain } : null;
      };

      const loadHtml = async () => {
        const res = await fetch(url.href, { credentials: 'same-origin' });
        if (res.ok) {
          const text = await res.text();
          const parsed = parseHtmlDoc(text);
          if (parsed) return parsed;
        }
        if (key !== '/' && !url.pathname.endsWith('.html')) {
          const fallbackRes = await fetch(`${url.origin}${key}.html`, { credentials: 'same-origin' });
          if (fallbackRes.ok) {
            const parsed = parseHtmlDoc(await fallbackRes.text());
            if (parsed) return parsed;
          }
        }
        throw new Error(`Unable to load route ${key}`);
      };

      const req = loadHtml()
        .then(({ doc, parsedMain }) => {
          const dMeta = doc.querySelector('meta[name="description"]');
          const cLink = doc.querySelector('link[rel="canonical"]');
          const data = {
            title: doc.title,
            description: dMeta ? dMeta.getAttribute('content') || '' : '',
            canonical: cLink ? cLink.getAttribute('href') || '' : '',
            pageMode: doc.body ? doc.body.getAttribute('data-page') || 'gallery' : 'gallery',
            mainHtml: parsedMain.innerHTML,
          };
          pageCache.set(key, data);
          inflightFetches.delete(key);
          return data;
        })
        .catch(() => {
          inflightFetches.delete(key);
          return null;
        });

      inflightFetches.set(key, req);
      return req;
    };

    const prefetchHandler = (e) => {
      if (!e.target || typeof e.target.closest !== 'function') return;
      const ctrl = e.target.closest('[data-href]');
      if (!ctrl) return;
      const raw = ctrl.getAttribute('data-href');
      if (!raw) return;
      let url;
      try {
        url = new URL(raw, window.location.href);
      } catch (_) {
        return;
      }
      if (
        url.origin === window.location.origin &&
        isPortfolioRoute(url.pathname) &&
        normPath(url.pathname) !== currentRoutePath
      ) {
        fetchPageData(url);
      }
    };
    document.addEventListener('pointerenter', prefetchHandler, { capture: true, passive: true });
    document.addEventListener('focusin', prefetchHandler, { passive: true });

    const waitMs = (ms) => new Promise((r) => window.setTimeout(r, ms));

    const navigateTo = async (url, { push = true } = {}) => {
      const targetPath = normPath(url.pathname);
      if (targetPath === currentRoutePath && !url.hash) {
        setDrawerOpen(false);
        if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const token = ++navToken;
      setDrawerOpen(false);
      syncDrawerState(targetPath);
      if (typeof window.refreshCursorLabel === 'function') window.refreshCursorLabel(null);

      const reduceMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let blurOut = Promise.resolve();
      if (!reduceMotion) {
        mainEl.classList.add('is-swapping');
        blurOut = waitMs(135);
      }

      const [pageData] = await Promise.all([fetchPageData(url), blurOut]);
      if (token !== navToken) return;

      if (!pageData) {
        mainEl.classList.remove('is-swapping');
        window.location.href = url.href;
        return;
      }

      document.body.setAttribute('data-page', pageData.pageMode);
      mainEl.innerHTML = pageData.mainHtml;
      currentRoutePath = targetPath;

      if (pageData.title) document.title = pageData.title;
      if (descMeta && pageData.description) descMeta.setAttribute('content', pageData.description);
      if (canonLink && pageData.canonical) canonLink.setAttribute('href', pageData.canonical);
      if (typeof window.syncThemeButtons === 'function') window.syncThemeButtons();

      if (push) history.pushState({ path: targetPath }, '', `${url.origin}${targetPath}`);

      window.scrollTo({ top: 0, behavior: 'instant' });
      initProjectsHub(mainEl);
      initCertFilters(mainEl);
      initCopyEmail(mainEl);

      if (typeof window.refreshCursorLabel === 'function') window.refreshCursorLabel();
      if (typeof window.gtag === 'function') window.gtag('event', 'page_view', { page_path: targetPath });

      requestAnimationFrame(() => mainEl.classList.remove('is-swapping'));
    };

    document.addEventListener('click', (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        !e.target ||
        typeof e.target.closest !== 'function'
      ) {
        return;
      }
      const ctrl = e.target.closest('a[href], [data-href]');
      if (!ctrl || ctrl.target === '_blank' || ctrl.hasAttribute('download')) return;

      const rawHref = ctrl.getAttribute('href') || ctrl.getAttribute('data-href');
      if (!rawHref) return;

      let url;
      try {
        url = new URL(rawHref, window.location.href);
      } catch (_) {
        return;
      }

      if (url.origin !== window.location.origin || url.hash) return;
      if (!isPortfolioRoute(url.pathname)) return;

      e.preventDefault();
      navigateTo(url, { push: true });
    });

    window.addEventListener('popstate', () => {
      const url = new URL(window.location.href);
      if (isPortfolioRoute(url.pathname)) {
        navigateTo(url, { push: false });
      } else {
        window.location.reload();
      }
    });
  }

  // External [data-external] opener
  const openExternal = (el) => {
    const ext = el && el.getAttribute('data-external');
    if (ext) window.open(ext, '_blank', 'noopener,noreferrer');
  };

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || !e.target || typeof e.target.closest !== 'function') return;
    const extEl = e.target.closest('[data-external]');
    if (extEl) {
      e.preventDefault();
      openExternal(extEl);
    }
  });

  document.addEventListener('auxclick', (e) => {
    if (e.button !== 1 || !e.target || typeof e.target.closest !== 'function') return;
    const extEl = e.target.closest('[data-external]');
    if (extEl) {
      e.preventDefault();
      openExternal(extEl);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const roleLink = e.target && e.target.closest && e.target.closest('[role="link"][data-external]');
    if (roleLink) {
      e.preventDefault();
      openExternal(roleLink);
    }
  });

  // Pixel Edition stacked decks
  function createDeckController(containerId, prevBtnId, nextBtnId, dotsId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const slots = Array.from(container.querySelectorAll('.card-slot'));
    const dotsWrap = document.getElementById(dotsId);
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.deck-dot')) : [];
    let currentIndex = 0;

    function updateStack() {
      slots.forEach((slot, index) => {
        const position = (index - currentIndex + slots.length) % slots.length;
        slot.className = `card-slot pos-${position}`;
        const link = slot.querySelector('a');
        if (link) {
          if (position === 0) {
            link.removeAttribute('tabindex');
            link.removeAttribute('aria-hidden');
          } else {
            link.setAttribute('tabindex', '-1');
            link.setAttribute('aria-hidden', 'true');
          }
        }
      });
      dots.forEach((dot, index) => {
        const isActive = index === currentIndex;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });
    }
    updateStack();

    container.addEventListener('click', (e) => {
      const slot = e.target.closest('.card-slot');
      if (slot && !slot.classList.contains('pos-0')) {
        e.preventDefault();
        currentIndex = slots.indexOf(slot);
        updateStack();
      }
    });

    if (dotsWrap && dots.length) {
      dotsWrap.addEventListener('click', (e) => {
        const dot = e.target.closest('.deck-dot');
        if (!dot) return;
        const idx = dots.indexOf(dot);
        if (idx !== -1 && idx !== currentIndex) {
          currentIndex = idx;
          updateStack();
        }
      });
    }

    const nextBtn = document.getElementById(nextBtnId);
    const prevBtn = document.getElementById(prevBtnId);
    if (nextBtn) nextBtn.addEventListener('click', () => { currentIndex = (currentIndex + 1) % slots.length; updateStack(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { currentIndex = (currentIndex - 1 + slots.length) % slots.length; updateStack(); });
  }

  createDeckController('notion-stack', 'notion-prev-btn', 'notion-next-btn', 'notion-dots');
  createDeckController('project-stack', 'proj-prev-btn', 'proj-next-btn', 'proj-dots');
})();
