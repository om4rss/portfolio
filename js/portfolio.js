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

  // Theme controller (system default unless manually overridden)
  const themeBtns = document.querySelectorAll('#theme-toggle-btn, .js-theme-toggle');
  if (themeBtns.length) {
    const primaryBtn = document.getElementById('theme-toggle-btn') || themeBtns[0];
    const storageKey = primaryBtn.getAttribute('data-theme-storage') || 'pixel-theme';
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
      return darkMql.matches ? 'dark' : 'light';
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

    if (typeof darkMql.addEventListener === 'function') {
      darkMql.addEventListener('change', () => {
        if (!getStoredTheme() && !isPixel) {
          syncThemeButtons();
        }
      });
    }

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

  const normPath = (p) => {
    const clean = (p || '/').replace(/\/index(?:\.html)?$/i, '/') || '/';
    return clean === '/' ? '/' : clean.replace(/\.html$/i, '');
  };
  let syncNavState = null;

  // Sliding dot indicator across sidebar navigation pages
  const sideNav = document.querySelector('.side-nav');
  const sideNavDot = sideNav ? sideNav.querySelector('.side-nav-dot') : null;
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav a, .mobile-nav button[data-href]'));

  if (sideNav && sideNavDot) {
    const navItems = Array.from(sideNav.querySelectorAll('a, button[data-href]'));
    const pathForLink = (el) => {
      try {
        return normPath(new URL(el.getAttribute('href') || el.getAttribute('data-href'), window.location.href).pathname);
      } catch (_) {
        return '';
      }
    };
    const yForIndex = (idx) => {
      const el = navItems[idx] || navItems[0];
      return Math.round(el.offsetTop + el.offsetHeight / 2 - 2);
    };

    const initialActiveIdx = Math.max(0, navItems.findIndex((a) => a.classList.contains('active')));
    let prevIdx = null;
    try {
      const raw = sessionStorage.getItem('om4r-nav-idx');
      if (raw !== null) {
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed < navItems.length) {
          prevIdx = parsed;
        }
      }
      sessionStorage.setItem('om4r-nav-idx', String(initialActiveIdx));
    } catch (_) {
      // ignore storage errors
    }

    const initialY = yForIndex(initialActiveIdx);
    if (prevIdx !== null && prevIdx !== initialActiveIdx) {
      sideNavDot.style.transform = `translate3d(0, ${yForIndex(prevIdx)}px, 0)`;
      sideNavDot.style.opacity = '1';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          sideNavDot.classList.add('is-ready');
          sideNavDot.style.transform = `translate3d(0, ${initialY}px, 0)`;
        });
      });
    } else {
      sideNavDot.style.transform = `translate3d(0, ${initialY}px, 0)`;
      sideNavDot.classList.add('is-ready');
    }

    syncNavState = (targetPath) => {
      const cleanTarget = normPath(targetPath);
      const normTarget = cleanTarget.startsWith('/projects/') ? '/' : cleanTarget;
      navItems.forEach((link) => {
        const match = pathForLink(link) === normTarget;
        link.classList.toggle('active', match);
        if (match) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });

      mobileNavLinks.forEach((link) => {
        const match = pathForLink(link) === normTarget;
        link.classList.toggle('active', match);
        if (match) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });

      const nextIdx = Math.max(0, navItems.findIndex((a) => a.classList.contains('active')));
      sideNavDot.style.transform = `translate3d(0, ${yForIndex(nextIdx)}px, 0)`;
      try {
        sessionStorage.setItem('om4r-nav-idx', String(nextIdx));
      } catch (_) {
        // ignore
      }
    };
  }

  // Blur-up reveal on lazy images
  function initMediaFade(root = document) {
    const fadeImgs = root.querySelectorAll('img.media-fade');
    fadeImgs.forEach((img) => {
      if (!img.complete || img.naturalWidth === 0) {
        img.classList.add('is-loading');
        const done = () => img.classList.remove('is-loading');
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    });
  }
  initMediaFade(document);

  // Pixel edition nav indicator & scrollspy
  const navIndicator = document.querySelector('.nav-indicator');
  const filterIndicator = document.querySelector('.filter-indicator');
  const navLinks = document.querySelectorAll('.nav-dock a, .nav-links a');
  const navContainer = document.querySelector('.nav-dock') || document.querySelector('.nav-links');

  let navRaf = null;
  function updateNavIndicator(activeItem) {
    if (!navIndicator || !activeItem) return;
    if (navRaf) cancelAnimationFrame(navRaf);
    navRaf = requestAnimationFrame(() => {
      const left = activeItem.offsetLeft;
      const width = activeItem.offsetWidth;
      navIndicator.style.transform = `translateX(${left}px)`;
      navIndicator.style.width = `${width}px`;
      navRaf = null;
    });
  }

  let filterRaf = null;
  function updateFilterIndicator(activeBtn) {
    if (!filterIndicator || !activeBtn) return;
    if (filterRaf) cancelAnimationFrame(filterRaf);
    filterRaf = requestAnimationFrame(() => {
      const left = activeBtn.offsetLeft;
      const width = activeBtn.offsetWidth;
      filterIndicator.style.transform = `translateX(${left}px)`;
      filterIndicator.style.width = `${width}px`;
      filterRaf = null;
    });
  }

  function refreshIndicators() {
    const activeNav = document.querySelector('.nav-dock a.active, .nav-links a.active');
    const activeFilter = document.querySelector('.filter-btn.active');

    const navLeft = activeNav ? activeNav.offsetLeft : 0;
    const navWidth = activeNav ? activeNav.offsetWidth : 0;
    const filterLeft = activeFilter ? activeFilter.offsetLeft : 0;
    const filterWidth = activeFilter ? activeFilter.offsetWidth : 0;

    if (navIndicator && activeNav) {
      navIndicator.style.transform = `translateX(${navLeft}px)`;
      navIndicator.style.width = `${navWidth}px`;
    }
    if (filterIndicator && activeFilter) {
      filterIndicator.style.transform = `translateX(${filterLeft}px)`;
      filterIndicator.style.width = `${filterWidth}px`;
    }
  }

  if (document.readyState === 'complete') {
    requestAnimationFrame(refreshIndicators);
  } else {
    window.addEventListener('load', () => requestAnimationFrame(refreshIndicators), { once: true });
  }
  window.addEventListener('resize', refreshIndicators, { passive: true });

  let isNavClickScrolling = false;
  let navClickTimeout = null;

  if (navContainer) {
    navContainer.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      isNavClickScrolling = true;
      navLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
      updateNavIndicator(link);

      if (navClickTimeout) clearTimeout(navClickTimeout);
      navClickTimeout = setTimeout(() => {
        isNavClickScrolling = false;
      }, 800);
    });
  }

  const sections = document.querySelectorAll('section[id]');
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        if (isNavClickScrolling) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((a) => {
              const isMatch = a.getAttribute('href') === `#${id}`;
              a.classList.toggle('active', isMatch);
              if (isMatch) updateNavIndicator(a);
            });
          }
        });
      },
      { root: null, rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  // Certification filters (Certificates & Pixel pages)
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

        const titleA = a.querySelector('h3').textContent.toLowerCase();
        const titleB = b.querySelector('h3').textContent.toLowerCase();
        return titleA.localeCompare(titleB);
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
      updateFilterIndicator(btn);

      const filter = btn.getAttribute('data-filter');
      if (filterTimeout) clearTimeout(filterTimeout);

      certCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const isMatch = filter === 'all' || category === filter;
        if (!isMatch && !card.classList.contains('hidden')) {
          card.classList.add('filtering-out');
        }
      });

      filterTimeout = setTimeout(() => {
        if (filter === 'all') {
          sortCertsByTopic();
        }

        certCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const isMatch = filter === 'all' || category === filter;
          card.classList.remove('filtering-out');

          if (isMatch) {
            card.classList.remove('hidden');
            card.classList.add('filtering-in');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                card.classList.remove('filtering-in');
              });
            });
          } else {
            card.classList.add('hidden');
          }
        });
      }, 80);
    });
  }
  initCertFilters(document);

  // Context-aware AMD Red cursor (idle / hover / labeled / text "|" / pressed / flipped)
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

    try {
      const savedPos = sessionStorage.getItem('om4r-cursor-pos');
      if (savedPos) {
        const parts = savedPos.split(',');
        const sx = parseFloat(parts[0]);
        const sy = parseFloat(parts[1]);
        if (!Number.isNaN(sx) && !Number.isNaN(sy)) {
          targetX = sx;
          targetY = sy;
          cursorEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
          cursorEl.classList.toggle('is-flipped', targetX > window.innerWidth - 170);
          cursorEl.classList.add('is-visible');
        }
        sessionStorage.removeItem('om4r-cursor-pos');
      }
    } catch (_) {
      // ignore storage errors
    }

    const renderCursor = () => {
      cursorEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      cursorEl.classList.toggle('is-flipped', forceFlipped || targetX > window.innerWidth - 170);
      cursorRaf = null;
    };

    const TEXT_SELECTOR = 'p, h1, h2, h3, li, span, .intro-label, .exp-year, .exp-org, .exp-title, .exp-event-title, .exp-event-date, .sidebar-meta, .tile-bottom, .page-sub, .cert-group-title, .cert-group-count, .section-heading, .project-eyebrow, .project-summary, .spec-label, .spec-value';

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
        if (!cursorEl.classList.contains('is-visible')) {
          cursorEl.classList.add('is-visible');
        }
        updateCursorState(e.target, e.clientX, e.clientY);
        if (!cursorRaf) {
          cursorRaf = requestAnimationFrame(renderCursor);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerdown',
      () => {
        cursorEl.classList.add('is-pressed');
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerup',
      () => {
        cursorEl.classList.remove('is-pressed');
      },
      { passive: true }
    );

    document.addEventListener('click', (e) => {
      const navLink = e.target.closest('a[href$=".html"]');
      if (navLink && targetX >= 0 && targetY >= 0) {
        try {
          sessionStorage.setItem('om4r-cursor-pos', `${Math.round(targetX)},${Math.round(targetY)}`);
        } catch (_) {
          // ignore
        }
      }
    });

    document.addEventListener('pointerleave', () => {
      cursorEl.classList.remove('is-visible', 'is-labeled', 'is-hover', 'is-text', 'is-pressed');
      lastLabel = '';
      cursorLabelEl.textContent = '';
    });

    window.refreshCursorLabel = (el) => {
      const next = el !== undefined ? el : targetX >= 0 ? document.elementFromPoint(targetX, targetY) : null;
      updateCursorState(next);
    };
  }

  // Click-to-copy email link
  function initCopyEmail(root = document) {
    const copyEmailBtn = root.querySelector('#copy-email-btn');
    const copyStatusEl = root.querySelector('#copy-status');
    if (!copyEmailBtn) return;

    const emailAddress = 'omardoestech@gmail.com';
    let copyTimer = null;

    copyEmailBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(emailAddress);
        } else {
          throw new Error('Clipboard API unavailable');
        }
      } catch (_) {
        window.location.href = `mailto:${emailAddress}`;
        return;
      }

      copyEmailBtn.textContent = 'Copied';
      copyEmailBtn.setAttribute('data-cursor', 'Copied!');
      if (typeof window.refreshCursorLabel === 'function') {
        window.refreshCursorLabel(copyEmailBtn);
      }
      if (copyStatusEl) {
        copyStatusEl.textContent = `Copied ${emailAddress} to clipboard.`;
      }

      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyEmailBtn.textContent = 'Email';
        copyEmailBtn.setAttribute('data-cursor', 'Copy email');
        if (typeof window.refreshCursorLabel === 'function') {
          window.refreshCursorLabel(copyEmailBtn);
        }
      }, 1800);
    });
  }
  initCopyEmail(document);

  // Dual stacked decks with dot pagination (Pixel edition)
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

      dotsWrap.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        currentIndex =
          e.key === 'ArrowRight'
            ? (currentIndex + 1) % slots.length
            : (currentIndex - 1 + slots.length) % slots.length;
        updateStack();
        if (dots[currentIndex]) dots[currentIndex].focus();
      });
    }

    let startX = 0;
    let startTime = 0;
    container.addEventListener(
      'touchstart',
      (e) => {
        startX = e.touches[0].clientX;
        startTime = Date.now();
      },
      { passive: true }
    );

    container.addEventListener(
      'touchend',
      (e) => {
        const diffX = startX - e.changedTouches[0].clientX;
        const velocity = Math.abs(diffX) / Math.max(1, Date.now() - startTime);
        if (Math.abs(diffX) > 40 || velocity > 0.3) {
          currentIndex =
            diffX > 0
              ? (currentIndex + 1) % slots.length
              : (currentIndex - 1 + slots.length) % slots.length;
          updateStack();
        }
      },
      { passive: true }
    );

    const nextBtn = document.getElementById(nextBtnId);
    const prevBtn = document.getElementById(prevBtnId);
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % slots.length;
        updateStack();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + slots.length) % slots.length;
        updateStack();
      });
    }
  }

  // Zero-reload client-side router for Work / Certificates / About (keeps sidebar crisp)
  const mainEl = document.getElementById('main');
  const isPortfolioRoute = (pathname) => {
    const clean = (pathname || '/').replace(/\/+$/, '') || '/';
    if (clean === '/' || /^\/projects\/[a-z0-9-]+(?:\.html)?$/i.test(clean)) return true;
    const seg = clean.slice(clean.lastIndexOf('/') + 1).toLowerCase();
    return (
      seg === 'index' ||
      seg === 'index.html' ||
      seg === 'certificates' ||
      seg === 'certificates.html' ||
      seg === 'about' ||
      seg === 'about.html'
    );
  };
  const pageCache = new Map();
  const inflightFetches = new Map();
  let navToken = 0;

  if (sideNav && mainEl && window.location.protocol !== 'file:') {
    const descMeta = document.querySelector('meta[name="description"]');
    const canonLink = document.querySelector('link[rel="canonical"]');
    const initialPath = normPath(window.location.pathname);
    let currentRoutePath = initialPath;

    if (/\/(?:index\.html|certificates\.html|about\.html)$/i.test(window.location.pathname)) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.pathname = initialPath;
      history.replaceState({ path: initialPath }, '', cleanUrl.href);
    }

    pageCache.set(initialPath, {
      title: document.title,
      description: descMeta ? descMeta.getAttribute('content') || '' : '',
      canonical: canonLink ? canonLink.getAttribute('href') || '' : '',
      mainHtml: mainEl.innerHTML,
    });

    const fetchPageData = (url) => {
      const key = normPath(url.pathname);
      if (pageCache.has(key)) return Promise.resolve(pageCache.get(key));
      if (inflightFetches.has(key)) return inflightFetches.get(key);

      const loadHtml = async () => {
        let res = await fetch(url.href, { credentials: 'same-origin' });
        if (!res.ok && key !== '/' && !url.pathname.endsWith('.html')) {
          res = await fetch(`${url.origin}${key}.html`, { credentials: 'same-origin' });
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      };

      const req = loadHtml()
        .then((html) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const parsedMain = doc.querySelector('main#main');
          if (!parsedMain) throw new Error('Missing main#main');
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
      const link = e.target.closest('.side-nav a, .side-nav button[data-href], .mobile-nav a, .mobile-nav button[data-href], .brand');
      if (!link) return;
      const rawHref = link.getAttribute('href') || link.getAttribute('data-href');
      if (!rawHref) return;
      let url;
      try {
        url = new URL(rawHref, window.location.href);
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

    const navigateTo = async (url, { push = true } = {}) => {
      const targetPath = normPath(url.pathname);
      if (targetPath === currentRoutePath && !url.hash) {
        if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const token = ++navToken;
      if (syncNavState) syncNavState(targetPath);
      if (typeof window.refreshCursorLabel === 'function') {
        window.refreshCursorLabel(null);
      }

      const reduceMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion) {
        mainEl.classList.add('is-swapping');
      }

      const exitDelay = reduceMotion
        ? Promise.resolve()
        : new Promise((resolve) => window.setTimeout(resolve, 140));
      const [pageData] = await Promise.all([fetchPageData(url), exitDelay]);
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

      if (push) {
        history.pushState({ path: targetPath }, '', url.href);
      }

      window.scrollTo({ top: 0, behavior: 'instant' });
      initMediaFade(mainEl);
      initCertFilters(mainEl);
      initCopyEmail(mainEl);

      if (typeof window.refreshCursorLabel === 'function') {
        window.refreshCursorLabel();
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'page_view', { page_path: url.pathname });
      }

      requestAnimationFrame(() => {
        if (token !== navToken) return;
        requestAnimationFrame(() => {
          if (token !== navToken) return;
          mainEl.classList.remove('is-swapping');
        });
      });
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
      const link = e.target.closest('a[href], button[data-href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href') || link.getAttribute('data-href');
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
  } else {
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
      const link = e.target.closest('a[href], button[data-href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href') || link.getAttribute('data-href');
      if (!rawHref) return;

      let url;
      try {
        url = new URL(rawHref, window.location.href);
      } catch (_) {
        return;
      }

      if (
        url.origin === window.location.origin &&
        normPath(url.pathname) === normPath(window.location.pathname) &&
        !url.hash
      ) {
        e.preventDefault();
        if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    });
  }

  // External [data-external] opener (avoids browser bottom-left URL preview popups)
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

  createDeckController('notion-stack', 'notion-prev-btn', 'notion-next-btn', 'notion-dots');
  createDeckController('project-stack', 'proj-prev-btn', 'proj-next-btn', 'proj-dots');
})();
