(() => {
  const dialog = document.querySelector('#poster-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('.poster-lightbox-image');
  const thumbnails = document.querySelectorAll('#research .publication-thumbnail');

  function cleanup() {
    window.removeEventListener('wheel', onWheel);
  }

  function close() {
    cleanup();
    if (dialog.open) dialog.close();
  }

  function onWheel(event) {
    if (!dialog.open) return;
    event.preventDefault();
    close();
  }

  thumbnails.forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const thumb = link.querySelector('img');
      const src = thumb?.currentSrc || thumb?.getAttribute('src') || link.getAttribute('href');
      if (!src) return;
      event.preventDefault();
      image.src = src;
      image.alt = thumb?.alt || '';
      dialog.showModal();
      window.addEventListener('wheel', onWheel, { passive: false });
    });
  });

  dialog.addEventListener('click', event => {
    if (event.button > 0) return;
    close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
  dialog.addEventListener('close', cleanup);
})();
