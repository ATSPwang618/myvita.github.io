'use strict';
(() => {
  const canvas = document.querySelector('#moon-dust');
  const toggle = document.querySelector('.motion-toggle');
  const ctx = canvas.getContext('2d');
  const stage = document.querySelector('.hero-stage');
  const hero = stage.closest('.hero');
  const shots = [...stage.querySelectorAll('.hero-shot')];
  let reelVisible = true;
  const decode = image => image.decode().then(() => true, () => false);
  Promise.all(shots.map(decode)).then(ready => {
    if (ready.every(Boolean)) stage.dataset.reelReady = '';
  });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, frame = 0, last = 0, elapsed = 0;
  let width = 0, height = 0;
  const particles = Array.from({ length: 46 }, (_, i) => ({
    x: ((i * 67 + 19) % 113) / 113,
    y: ((i * 43 + 11) % 109) / 109,
    radius: 0.65 + (i % 6) * 0.23,
    drift: 6 + i % 11,
    rise: 4 + (i % 13) * 0.8,
    phase: i * 1.83,
    glass: i % 9 === 0
  }));
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function render(now) {
    frame = 0;
    if (paused || reduce.matches || document.hidden) return;
    elapsed += last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    ctx.clearRect(0, 0, width, height);
    const count = width < 620 ? 23 : particles.length;
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const x = p.x * width + Math.sin(elapsed * 0.35 + p.phase) * p.drift;
      const travel = height + 36;
      const y = ((p.y * travel - elapsed * p.rise) % travel + travel) % travel - 18;
      ctx.globalAlpha = 0.24 + 0.38 * (1 + Math.sin(elapsed * 0.7 + p.phase)) / 2;
      ctx.fillStyle = p.glass ? '#a9c9ff' : '#d9efff';
      ctx.beginPath();
      if (p.glass) {
        ctx.moveTo(x, y - 3);
        ctx.lineTo(x + 1.7, y);
        ctx.lineTo(x, y + 3);
        ctx.lineTo(x - 1.7, y);
      } else ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    frame = requestAnimationFrame(render);
  }
  function sync() {
    stage.toggleAttribute('data-reel-paused', paused || reduce.matches || document.hidden || !reelVisible);
    toggle.hidden = reduce.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    const label = paused ? '开启动效' : '暂停动效';
    toggle.textContent = window.siteI18n?.t(label) ?? label;
    if (!ctx) return;
    if (paused || reduce.matches || document.hidden) {
      cancelAnimationFrame(frame);
      frame = last = 0;
      ctx.clearRect(0, 0, width, height);
    } else if (!frame) {
      resize();
      frame = requestAnimationFrame(render);
    }
  }
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('languagechange', sync);
  new IntersectionObserver(([entry]) => {
    reelVisible = entry.isIntersecting;
    sync();
  }).observe(hero);
  window.addEventListener('resize', () => { if (frame) resize(); });
  sync();
})();
