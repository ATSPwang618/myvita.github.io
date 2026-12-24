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
  const preview = viewer(device, device.querySelector('.screen'), 1);
  preview(1);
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
