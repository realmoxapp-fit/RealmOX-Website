(function () {
  const config = window.REALMOX_CONFIG || {};
  const base = String(config.apiBaseUrl || '').replace(/\/$/, '');

  window.realmoxApi = async function (path, options = {}) {
    if (!base) throw new Error('RealmOX API URL is not configured.');
    const response = await fetch(base + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    let data = null;
    try { data = await response.json(); } catch (_) {}
    if (!response.ok) {
      const detail = data && (data.detail || data.message);
      throw new Error(detail || `Request failed (HTTP ${response.status}).`);
    }
    return data;
  };

  window.showStatus = function (el, message, ok) {
    if (!el) return;
    el.textContent = message;
    el.className = `status show ${ok ? 'ok' : 'error'}`;
  };
})();

// 3D Scrollable Engine: scroll progress bar, viewport-depth 3D parallax,
// staggered 3D scroll reveals, and interactive pointer tilt across pages.
(function () {
  const reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const finePointer = window.matchMedia
    ? window.matchMedia('(pointer: fine)').matches
    : false;

  if (!reduceMotion && !document.querySelector('.scroll-progress-bar')) {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
  }

  let revealObserver = null;
  if (!reduceMotion && typeof window.IntersectionObserver === 'function') {
    document.documentElement.classList.add('motion-ready');
    revealObserver = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -28px 0px' });
  }

  const depthTargets = new Set();

  function attachCardTilt(el, maxTilt = 7) {
    if (reduceMotion || !finePointer || el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';
    let frame = 0;

    el.addEventListener('pointermove', (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = el.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const nx = (event.clientX - bounds.left) / bounds.width;
        const ny = (event.clientY - bounds.top) / bounds.height;
        const dx = nx - 0.5;
        const dy = ny - 0.5;
        if (el.hasAttribute('data-tilt')) {
          el.style.setProperty('--ry', `${(dx * 11).toFixed(2)}deg`);
          el.style.setProperty('--rx', `${(-dy * 9).toFixed(2)}deg`);
        } else {
          el.style.setProperty('--card-ry', `${(dx * maxTilt * 2).toFixed(2)}deg`);
          el.style.setProperty('--card-rx', `${(-dy * maxTilt * 1.6).toFixed(2)}deg`);
        }
        el.style.setProperty('--glare-x', `${(nx * 100).toFixed(1)}%`);
        el.style.setProperty('--glare-y', `${(ny * 100).toFixed(1)}%`);
        frame = 0;
      });
    });

    el.addEventListener('pointerleave', () => {
      if (el.hasAttribute('data-tilt')) {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      } else {
        el.style.setProperty('--card-rx', '0deg');
        el.style.setProperty('--card-ry', '0deg');
      }
      el.style.setProperty('--glare-x', '50%');
      el.style.setProperty('--glare-y', '30%');
    });
  }

  function registerMotion(root = document) {
    if (revealObserver) {
      root.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
        revealObserver.observe(el);
      });
    }

    root.querySelectorAll(
      '[data-scroll-depth], .hero-copy, .hero-visual, .intro-symbol, .feature-card, .manifesto-orb, .manifesto-number, .page-hero'
    ).forEach((el) => depthTargets.add(el));

    root.querySelectorAll('[data-tilt]').forEach((el) => attachCardTilt(el, 10));
    root.querySelectorAll('.feature-card, .content-page .card, .page-hero, .exercise-card, .console-card').forEach((el) => {
      attachCardTilt(el, el.classList.contains('page-hero') ? 4 : 6);
    });
  }

  window.realmoxObserveMotion = registerMotion;
  registerMotion(document);

  if (reduceMotion) return;

  let scrollFrame = 0;
  function updateScroll3D() {
    scrollFrame = 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    document.documentElement.style.setProperty('--scroll-y', scrollY.toFixed(1));
    document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

    const vh = window.innerHeight || 800;
    const viewportCenter = vh * 0.5;
    depthTargets.forEach((el) => {
      if (!el.isConnected) {
        depthTargets.delete(el);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) return;
      const elCenter = rect.top + rect.height * 0.5;
      const norm = Math.max(-1.2, Math.min(1.2, (elCenter - viewportCenter) / vh));
      el.style.setProperty('--depth-p', norm.toFixed(4));
      el.style.setProperty('--depth-abs', Math.min(1, Math.abs(norm)).toFixed(4));
    });
  }

  function scheduleScroll3D() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll3D);
  }

  window.addEventListener('scroll', scheduleScroll3D, { passive: true });
  window.addEventListener('resize', scheduleScroll3D, { passive: true });
  updateScroll3D();
})();
