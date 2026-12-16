'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const t = key => window.siteI18n?.t(key) ?? key;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const plates = [...document.querySelectorAll('.plate')];
  const box = $('.lightbox');
  const large = box.querySelector('img');
  let visible = plates, active = 0, opener;
  for (const filter of filters) filter.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === filter)));
    visible = plates.filter(plate => {
      plate.hidden = !['all', plate.dataset.category].includes(filter.dataset.filter);
      return !plate.hidden;
    });
  });
  function show(index) {
    active = (index + visible.length) % visible.length;
    const plate = visible[active];
    large.src = plate.href;
    large.alt = plate.querySelector('img').alt;
    $('.lightbox-caption').textContent = plate.querySelector('.plate-title').textContent;
    $('.lightbox-count').textContent = (active + 1) + ' / ' + visible.length;
  }
  for (const plate of plates) plate.addEventListener('click', event => {
    if (!box.showModal || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = plate;
    show(visible.indexOf(plate));
    box.showModal();
  });
  $('.lightbox-close').addEventListener('click', () => box.close());
  $('.lightbox-prev').addEventListener('click', () => show(active - 1));
  $('.lightbox-next').addEventListener('click', () => show(active + 1));
  box.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      box.close();
      return;
    }
    if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      show(active + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  const audio = $('#bgm'), music = $('.music-toggle'), label = $('.music-label'), status = $('#music-status');
  let pending = false, blocked = false, failed = false, optedOut = false;
  try { optedOut = sessionStorage.getItem('tsik-bgm-paused') === '1'; } catch {}
  audio.volume = 0.28;
  function renderMusic() {
    const playing = !audio.paused;
    music.setAttribute('aria-pressed', String(playing));
    label.textContent = t(playing ? '暂停音乐' : pending ? '音乐加载中' : failed ? '重试音乐' : '播放音乐');
    status.textContent = t(failed ? '音乐暂时无法播放，请重试。' : blocked ? '自动播放未开启，点此播放。' : '');
  }
  async function startMusic() {
    if (pending) return;
    pending = true;
    if (failed) audio.load();
    failed = blocked = false;
    renderMusic();
    try { await audio.play(); }
    catch (error) {
      blocked = error?.name === 'NotAllowedError';
      failed = !blocked && error?.name !== 'AbortError';
    } finally { pending = false; renderMusic(); }
  }
  music.addEventListener('click', () => {
    optedOut = !audio.paused;
    try { sessionStorage.setItem('tsik-bgm-paused', optedOut ? '1' : '0'); } catch {}
    if (optedOut) audio.pause();
    else void startMusic();
  });
  audio.addEventListener('play', renderMusic);
  audio.addEventListener('pause', renderMusic);
  audio.addEventListener('error', () => { failed = true; renderMusic(); });
  document.addEventListener('languagechange', renderMusic);
  renderMusic();
  if (!optedOut) void startMusic();
})();
