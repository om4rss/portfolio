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

  // Unified Theme Controller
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
      return 'dark';
    };

    const syncThemeButtons = () => {
      const effective = getEffectiveTheme();
      const pressed = String(effective === 'dark');
      themeBtns.forEach((btn) => btn.setAttribute('aria-pressed', pressed));
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', effective === 'light' ? '#FFFFFF' : '#191919');
      }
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

  // Navigation Drawer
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

        const hA = a.querySelector('h2, h3');
        const hB = b.querySelector('h2, h3');
        return (hA ? hA.textContent : '').toLowerCase().localeCompare((hB ? hB.textContent : '').toLowerCase());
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

  // Bulletproof Copy Email (navigator.clipboard + textarea fallback + visual confirmation)
  const emailAddress = 'omardoestech@gmail.com';
  const copyTextFallback = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  document.addEventListener('click', async (e) => {
    const btn = e.target && e.target.closest && e.target.closest('#copy-email-btn, #home-copy-email, .js-copy-email');
    if (!btn) return;
    e.preventDefault();

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(emailAddress);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }
    if (!copied) {
      copied = copyTextFallback(emailAddress);
    }

    if (!btn.dataset.defaultText) {
      btn.dataset.defaultText = btn.textContent;
    }
    btn.textContent = copied ? 'Copied email' : emailAddress;
    btn.classList.add('is-copied');

    const statusEl = document.getElementById('copy-status');
    if (statusEl) {
      statusEl.textContent = `Copied ${emailAddress} to clipboard.`;
    }

    if (btn._copyTimer) clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      btn.textContent = btn.dataset.defaultText;
      btn.classList.remove('is-copied');
    }, 1800);
  });

  function initCopyEmail() {
    // Handled via document delegation so SPA swaps work automatically
  }

  // Split Half-White / Half-Red Circle Cursor + Smooth Text I-Beam Morph
  const cursorEl = document.getElementById('amd-cursor');
  const cursorAccentEl = cursorEl ? cursorEl.querySelector('.cursor-accent') : null;
  if (
    cursorEl &&
    cursorAccentEl &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const R = 9;
    const CLICKABLE_SEL = 'a, button, [role="button"], [role="link"], .skill-tag';
    const TEXT_SEL = 'p, h1, h2, h3, li, .exp-year, .exp-org, .exp-title, .exp-event-title, .exp-event-date, .project-eyebrow, .project-summary, .spec-label, .spec-value, .project-title, .project-desc, .page-lead';
    let targetX = -100;
    let targetY = -100;
    let lastTarget = null;
    let cursorRaf = null;

    const findIntersectingClickable = (cx, cy) => {
      const samplePts = [
        [cx, cy],
        [cx - R, cy],
        [cx + R, cy],
        [cx, cy - R],
        [cx, cy + R],
      ];
      for (let i = 0; i < samplePts.length; i++) {
        const stack = document.elementsFromPoint(samplePts[i][0], samplePts[i][1]);
        for (let j = 0; j < stack.length; j++) {
          const hit = stack[j].closest && stack[j].closest(CLICKABLE_SEL);
          if (hit) return hit;
        }
      }
      return null;
    };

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

    const hideCursor = () => {
      cursorEl.classList.remove('is-visible', 'is-pressed', 'is-text');
      cursorAccentEl.style.opacity = '0';
      cursorAccentEl.style.clipPath = 'none';
      document.documentElement.classList.remove('has-custom-cursor');
    };

    const isOverViewport = (x, y) =>
      x >= 0 &&
      y >= 0 &&
      x < document.documentElement.clientWidth &&
      y < document.documentElement.clientHeight;

    const getRoundedOverlapClip = (rect, br, cx, cy) => {
      const cLeft = cx - R;
      const cRight = cx + R;
      const cTop = cy - R;
      const cBottom = cy + R;
      const yStart = Math.max(cTop, rect.top);
      const yEnd = Math.min(cBottom, rect.bottom);
      if (yEnd <= yStart) return null;

      const slices = [];
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const y = yStart + ((yEnd - yStart) * i) / steps;
        let insetX = 0;
        if (y < rect.top + br) {
          const dy = rect.top + br - y;
          insetX = br - Math.sqrt(Math.max(0, br * br - dy * dy));
        } else if (y > rect.bottom - br) {
          const dy = y - (rect.bottom - br);
          insetX = br - Math.sqrt(Math.max(0, br * br - dy * dy));
        }
        const xL = Math.max(cLeft, rect.left + insetX);
        const xR = Math.min(cRight, rect.right - insetX);
        if (xR > xL) {
          slices.push([xL - cLeft, xR - cLeft, y - cTop]);
        }
      }
      if (slices.length < 2) return null;

      const pts = [];
      for (let i = 0; i < slices.length; i++) {
        pts.push(`${slices[i][1].toFixed(1)}px ${slices[i][2].toFixed(1)}px`);
      }
      for (let i = slices.length - 1; i >= 0; i--) {
        pts.push(`${slices[i][0].toFixed(1)}px ${slices[i][2].toFixed(1)}px`);
      }
      return `polygon(${pts.join(', ')})`;
    };

    const renderCursor = () => {
      cursorRaf = null;
      if (!isOverViewport(targetX, targetY)) {
        hideCursor();
        return;
      }

      cursorEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

      const clickable = findIntersectingClickable(targetX, targetY);
      if (clickable) {
        // Keep cursor default color inside the red/coral navigation drawer
        if (clickable.closest('.drawer-panel')) {
          cursorEl.classList.remove('is-text');
          cursorAccentEl.style.opacity = '0';
          cursorAccentEl.style.clipPath = 'none';
          return;
        }

        const rect = clickable.getBoundingClientRect();
        const top = Math.max(0, rect.top - (targetY - R));
        const right = Math.max(0, (targetX + R) - rect.right);
        const bottom = Math.max(0, (targetY + R) - rect.bottom);
        const left = Math.max(0, rect.left - (targetX - R));

        if (top + bottom < 2 * R && left + right < 2 * R) {
          cursorEl.classList.remove('is-text');
          if (top === 0 && right === 0 && bottom === 0 && left === 0) {
            cursorAccentEl.style.clipPath = 'none';
            cursorAccentEl.style.opacity = '1';
            return;
          }

          const rawRadius = parseFloat(window.getComputedStyle(clickable).borderTopLeftRadius) || 0;
          const br = Math.min(rawRadius, rect.width / 2, rect.height / 2);
          if (br > 1) {
            const poly = getRoundedOverlapClip(rect, br, targetX, targetY);
            if (poly) {
              cursorAccentEl.style.clipPath = poly;
              cursorAccentEl.style.opacity = '1';
            } else {
              cursorAccentEl.style.opacity = '0';
            }
          } else {
            cursorAccentEl.style.clipPath = `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px)`;
            cursorAccentEl.style.opacity = '1';
          }
          return;
        }
      }

      cursorAccentEl.style.opacity = '0';
      cursorAccentEl.style.clipPath = 'none';

      const hoverEl =
        lastTarget && lastTarget.isConnected
          ? lastTarget
          : document.elementFromPoint(targetX, targetY);
      const textEl = hoverEl && hoverEl.closest ? hoverEl.closest(TEXT_SEL) : null;
      const overText = Boolean(textEl && !textEl.closest(CLICKABLE_SEL) && isPointOverText(textEl, targetX, targetY));
      cursorEl.classList.toggle('is-text', overText);
    };

    const scheduleRender = () => {
      if (!cursorRaf) cursorRaf = requestAnimationFrame(renderCursor);
    };

    const handleMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isOverViewport(targetX, targetY)) {
        hideCursor();
        return;
      }
      lastTarget = e.target;
      if (!cursorEl.classList.contains('is-visible')) {
        cursorEl.classList.add('is-visible');
        document.documentElement.classList.add('has-custom-cursor');
      }
      scheduleRender();
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('scroll', () => {
      lastTarget = null;
      if (cursorEl.classList.contains('is-visible')) scheduleRender();
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      if (!isOverViewport(e.clientX, e.clientY)) {
        hideCursor();
        return;
      }
      cursorEl.classList.add('is-pressed');
    }, { passive: true });
    window.addEventListener('pointerup', () => cursorEl.classList.remove('is-pressed'), { passive: true });

    window.addEventListener('blur', hideCursor);
    document.addEventListener('pointerleave', hideCursor);
    document.addEventListener('mouseleave', hideCursor);
  }

  // Snappy Blur-Effect SPA Router (zero blank screen)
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
      mainHtml: mainEl.innerHTML,
    });

    const parseHtmlDoc = (html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const parsedMain = doc.querySelector('main#main');
      return parsedMain ? { doc, parsedMain } : null;
    };

    const fetchPageData = (url) => {
      const key = normPath(url.pathname);
      if (pageCache.has(key)) return Promise.resolve(pageCache.get(key));
      if (inflightFetches.has(key)) return inflightFetches.get(key);

      const loadHtml = async () => {
        const res = await fetch(url.href, { credentials: 'same-origin' });
        if (res.ok) {
          const parsed = parseHtmlDoc(await res.text());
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

      const reduceMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let blurOut = Promise.resolve();
      if (!reduceMotion) {
        mainEl.classList.add('is-swapping');
        blurOut = waitMs(120);
      }

      const [pageData] = await Promise.all([fetchPageData(url), blurOut]);
      if (token !== navToken) return;

      if (!pageData) {
        mainEl.classList.remove('is-swapping');
        window.location.href = url.href;
        return;
      }

      mainEl.innerHTML = pageData.mainHtml;
      currentRoutePath = targetPath;

      if (pageData.title) document.title = pageData.title;
      if (descMeta && pageData.description) descMeta.setAttribute('content', pageData.description);
      if (canonLink && pageData.canonical) canonLink.setAttribute('href', pageData.canonical);
      if (typeof window.syncThemeButtons === 'function') window.syncThemeButtons();

      if (push) history.pushState({ path: targetPath }, '', `${url.origin}${targetPath}`);

      window.scrollTo({ top: 0, behavior: 'instant' });
      initCertFilters(mainEl);
      initCopyEmail(mainEl);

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
})();
