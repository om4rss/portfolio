(() => {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem('om4r-theme');
    if (saved === 'light' || saved === 'dark') {
      root.setAttribute('data-theme', saved);
    }
  } catch (_) {
    // ignore storage access issues
  }

  const reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  root.classList.add('page-entering');
  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    root.classList.remove('page-entering');
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      requestAnimationFrame(reveal);
    }, reveal);
  } else {
    requestAnimationFrame(reveal);
  }

  window.setTimeout(reveal, 220);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) reveal();
  });
})();
