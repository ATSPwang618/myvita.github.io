'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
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
})();
