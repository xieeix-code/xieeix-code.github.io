(() => {
  const dialog = document.querySelector('#poster-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('.poster-lightbox-image');
  const thumbnails = document.querySelectorAll('#research .publication-thumbnail');

  async function close(event) {
    if (!dialog.open) return;
    event.preventDefault();
    if (dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    // The dialog and its backdrop stay in the top layer until the exit finishes.
    const animations = dialog.getAnimations?.();
    if (animations?.length) {
      await Promise.allSettled(animations.map(animation => animation.finished));
    }
    if (dialog.open) dialog.close();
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
      window.addEventListener('wheel', close, { passive: false });
    });
  });

  dialog.addEventListener('click', event => {
    if (event.button > 0) return;
    close(event);
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') close(event);
  });
  dialog.addEventListener('cancel', close);
  dialog.addEventListener('close', () => {
    dialog.classList.remove('is-closing');
    window.removeEventListener('wheel', close);
  });
})();
