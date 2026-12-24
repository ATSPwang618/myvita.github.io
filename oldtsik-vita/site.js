'use strict';
(() => {
  const links = [...document.querySelectorAll('[data-photo]')];
  const dialog = document.querySelector('dialog');
  function viewer(container, image, first) {
    let index = first;
    const caption = container.querySelector('.caption');
    function show(i) {
      index = (i + links.length) % links.length;
      const link = links[index];
      const title = link.querySelector('b').textContent;
      if (image.src !== link.href) image.src = link.href;
      image.alt = title;
      caption.textContent = String(index + 1).padStart(2, '0') + ' / ' + links.length + '   ·   ' + title;
    }
    container.querySelector('.prev').addEventListener('click', () => show(index - 1));
    container.querySelector('.next').addEventListener('click', () => show(index + 1));
    container.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(index + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    document.addEventListener('languagechange', () => { if (image.hasAttribute('src')) show(index); });
    return show;
  }
  const device = document.querySelector('.device');
  const preview = viewer(device, device.querySelector('.screen'), 2);
  preview(2);
  device.querySelector('.picker').hidden = false;
  if (!dialog.showModal) return;
  const show = viewer(dialog, dialog.querySelector('img'), 0);
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    show(index);
    dialog.showModal();
  }));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
  });
})();


// Common exhibition navigation and local scene controls.
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const t = key => window.siteI18n.t(key);
  const menu = $('.menu-toggle');
  const nav = $('#mobile-nav');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', t(open ? '关闭导航' : '打开导航'));
    nav.hidden = !open;
  }
  menu.addEventListener('click', () => setMenu(nav.hidden));
  nav.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !nav.hidden) { setMenu(false); menu.focus(); }
  });
  matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));
  const buttons = all('.scene-button');
  const art = all('.hero-image');
  function scene(i) {
    buttons.forEach((button, k) => {
      button.setAttribute('aria-pressed', String(k === i));
      button.classList.toggle('is-active', k === i);
      art[k].classList.toggle('is-active', k === i);
    });
    $('.hero').dataset.sky = i;
    $('.scene-label').textContent = '0' + (i + 1) + ' / ' + buttons[i].querySelector('small').textContent;
    $('.hero-credit').textContent = t(i ? '原作场景' : '原作素材合成');
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => scene(i)));
  scene(0);
  const topics = all('.topic-nav button');
  const panels = all('[data-topic]');
  let current = 0;
  function select(index) {
    current = (index + panels.length) % panels.length;
    panels.forEach((panel, i) => {
      panel.hidden = i !== current;
      topics[i].setAttribute('aria-pressed', String(i === current));
    });
    $('.feature-controls > span').textContent = '0' + (current + 1) + ' / 07';
  }
  topics.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      select(event.key === 'Home' ? 0 : event.key === 'End' ? topics.length - 1 : i + (event.key === 'ArrowLeft' ? -1 : 1));
      topics[current].focus();
    });
  });
  $('.previous').addEventListener('click', () => select(current - 1));
  $('.following').addEventListener('click', () => select(current + 1));
  select(0);
  $('.topic-nav').hidden = $('.feature-controls').hidden = false;
  const code = $('.instructions code');
  const result = $('.copy-result');
  $('.copy-path').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      result.textContent = t('已复制');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      result.textContent = t('请手动复制上方路径。');
    }
  });
  document.addEventListener('languagechange', () => {
    setMenu(!nav.hidden);
    scene(Number($('.hero').dataset.sky));
    result.textContent = '';
  });
})();
