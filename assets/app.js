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
    el.textContent = message;
    el.className = `status show ${ok ? 'ok' : 'error'}`;
  };
})();

// Scroll reveals stay subtle and become static when motion is reduced.
(function () {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  if (typeof window.IntersectionObserver !== 'function' ||
      reduceMotion) return;

  document.documentElement.classList.add('motion-ready');

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });

  items.forEach((item) => observer.observe(item));
})();

// Give the hero dashboard a restrained pointer tilt on desktop.
(function () {
  const visual = document.querySelector('[data-tilt]');
  if (!visual || !window.matchMedia ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches) return;

  let frame = 0;
  visual.addEventListener('pointermove', (event) => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = visual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      visual.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
      visual.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
      frame = 0;
    });
  });

  visual.addEventListener('pointerleave', () => {
    visual.style.setProperty('--rx', '0deg');
    visual.style.setProperty('--ry', '0deg');
  });
})();
