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
  const layers = [
    { count: 48, mobile: 28, speed: 17, size: 1.7, tint: '#d9efff', shape: 'dust' },
    { count: 32, mobile: 15, speed: 34, size: 4.8, tint: '#86bfff', shape: 'glass' },
    { count: 20, mobile: 8, speed: 59, size: 18, tint: '#aed8ff', shape: 'trail' }
  ].map((layer, index) => ({
    ...layer,
    seeds: Array.from({ length: layer.count }, (_, i) => {
      const n = i + 17 * index;
      return {
        x: ((n * 67 + 19) % 113) / 113,
        y: ((n * 43 + 11) % 109) / 109,
        scale: 0.42 + (n % 7) / 10,
        phase: n * 1.83
      };
    })
  }));
  const wrap = (value, span) => ((value % span) + span) % span;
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
    const compact = width < 620;
    for (const layer of layers) {
      const count = compact ? layer.mobile : layer.count;
      // The brighter foreground passes through the battle reel, not the body copy.
      const intensity = reelVisible ? 1 : layer.shape === 'dust' ? 0.85 : 0.38;
      ctx.fillStyle = ctx.strokeStyle = layer.tint;
      for (let i = 0; i < count; i++) {
        const p = layer.seeds[i];
        const distance = elapsed * layer.speed * (0.48 + p.scale);
        const x = wrap(p.x * width + distance * 0.64 + 10 * Math.sin(elapsed * 0.65 + p.phase), width + 64) - 32;
        const y = wrap(p.y * height - distance, height + 64) - 32;
        const size = layer.size * p.scale * (compact ? 0.78 : 1);
        const shimmer = 0.42 + 0.58 * (1 + Math.sin(elapsed * 1.5 + p.phase)) / 2;
        ctx.globalAlpha = intensity * shimmer * (layer.shape === 'glass' ? 0.72 : 0.55);
        ctx.beginPath();
        if (layer.shape === 'trail') {
          ctx.lineWidth = 0.65 + p.scale * 0.55;
          ctx.moveTo(x - size * 0.65, y + size);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else if (layer.shape === 'glass') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(elapsed * 0.56 + p.phase);
          ctx.moveTo(0, -size * 1.5);
          ctx.lineTo(size * 0.67, 0);
          ctx.lineTo(-size * 0.15, size);
          ctx.lineTo(-size * 0.46, -size * 0.07);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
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
