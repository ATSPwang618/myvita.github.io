'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const t = key => window.siteI18n?.t(key) ?? key;
  const plates = [...document.querySelectorAll('[data-lightbox]')];
  const box = $('.lightbox');
  const large = box.querySelector('img');
  let visible = [], active = 0, opener;
  function show(index) {
    active = (index + visible.length) % visible.length;
    const plate = visible[active];
    large.src = plate.href;
    large.alt = plate.querySelector('.plate-title').textContent.trim();
    $('.lightbox-caption').textContent = plate.querySelector('.plate-title').textContent;
    $('.lightbox-count').textContent = (active + 1) + ' / ' + visible.length;
  }
  for (const plate of plates) plate.addEventListener('click', event => {
    if (!box.showModal || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = plate;
    visible = plates.filter(item => item.dataset.lightbox === plate.dataset.lightbox);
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
  let pending = false, blocked = false, failed = false;
  audio.volume = 0.85;
  function renderMusic() {
    const playing = !audio.paused;
    music.setAttribute('aria-pressed', String(playing));
    label.textContent = t(playing ? '暂停音乐' : pending ? '音乐加载中' : failed ? '重试音乐' : '播放音乐');
    status.textContent = t(failed ? '音乐暂时无法播放，请重试。' : blocked ? '浏览器拦截了自动播放，点一下页面即可开启音乐。' : '');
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
    if (!audio.paused) {
      blocked = false;
      audio.pause();
    } else void startMusic();
  });
  // Retry only in response to user activation while autoplay is blocked.
  function retryAfterGesture(event) {
    if (!blocked || music.contains(event.target)) return;
    if (!event.isTrusted && !window.navigator?.userActivation?.isActive) return;
    if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey || !['Enter', ' '].includes(event.key))) return;
    void startMusic();
  }
  document.addEventListener('click', retryAfterGesture, true);
  document.addEventListener('keydown', retryAfterGesture, true);
  audio.addEventListener('play', renderMusic);
  audio.addEventListener('pause', renderMusic);
  audio.addEventListener('error', () => { failed = true; renderMusic(); });
  document.addEventListener('languagechange', renderMusic);
  renderMusic();
  void startMusic();
})();
