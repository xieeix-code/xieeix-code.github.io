(() => {
  const dialog = document.querySelector('#poster-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('.poster-lightbox-image');
  const stage = dialog.querySelector('.poster-lightbox-stage') || image;
  const closeButton = dialog.querySelector('.poster-lightbox-close');
  const thumbnails = document.querySelectorAll('#research .publication-thumbnail');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MIN_SCALE = 1;
  const MAX_SCALE = 100;
  let activeTrigger = null;
  let scale = MIN_SCALE;
  let tx = 0;
  let ty = 0;
  let panId = -1;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;
  let panMoved = false;
  let suppressBackdropClick = false;
  let ctrlPressed = false;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function stageRect() {
    return stage?.getBoundingClientRect?.() || dialog.getBoundingClientRect();
  }

  function applyTransform() {
    const rect = stageRect();
    const maxX = Math.max(0, (rect.width * (scale - 1)) / 2);
    const maxY = Math.max(0, (rect.height * (scale - 1)) / 2);
    tx = scale <= MIN_SCALE ? 0 : clamp(tx, -maxX, maxX);
    ty = scale <= MIN_SCALE ? 0 : clamp(ty, -maxY, maxY);
    if (image.style) {
      image.style.transform = scale <= MIN_SCALE
        ? ''
        : `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)})`;
    }
    if (dialog.dataset) {
      if (scale > MIN_SCALE) dialog.dataset.zoomed = '';
      else delete dialog.dataset.zoomed;
    }
  }

  function stopPan() {
    if (panId === -1) return;
    panId = -1;
    if (dialog.dataset) delete dialog.dataset.panning;
    window.removeEventListener('pointermove', onPanMove);
    window.removeEventListener('pointerup', onPanEnd);
    window.removeEventListener('pointercancel', onPanEnd);
  }

  function resetZoom() {
    stopPan();
    scale = MIN_SCALE;
    tx = 0;
    ty = 0;
    applyTransform();
  }

  function zoomTo(nextScale, clientX, clientY) {
    const clamped = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    if (Math.abs(clamped - scale) < 1e-4) return;
    const rect = stageRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const ox = typeof clientX === 'number' ? clientX - cx : 0;
    const oy = typeof clientY === 'number' ? clientY - cy : 0;
    const ratio = clamped / scale;
    tx = ox - (ox - tx) * ratio;
    ty = oy - (oy - ty) * ratio;
    scale = clamped;
    applyTransform();
  }

  function onWheel(event) {
    if (!dialog.open) return;
    event.preventDefault();
    if ((!event.ctrlKey && !ctrlPressed) || dialog.classList.contains('is-closing')) return;
    const factor = Math.exp(-(event.deltaY || 0) * 0.0018);
    zoomTo(scale * factor, event.clientX, event.clientY);
  }

  function onKeyDown(event) {
    if (event.key === 'Control') ctrlPressed = true;
  }

  function onKeyUp(event) {
    if (event.key === 'Control') ctrlPressed = false;
  }

  function onBlur() {
    ctrlPressed = false;
  }

  function onPanMove(event) {
    if (event.pointerId !== panId) return;
    const dx = event.clientX - panStartX;
    const dy = event.clientY - panStartY;
    if (!panMoved && Math.hypot(dx, dy) > 3) panMoved = true;
    tx = panOriginX + dx;
    ty = panOriginY + dy;
    applyTransform();
  }

  function onPanEnd(event) {
    if (event.pointerId !== panId) return;
    const moved = panMoved;
    panMoved = false;
    stopPan();
    if (moved) {
      suppressBackdropClick = true;
      setTimeout(() => { suppressBackdropClick = false; }, 0);
    }
  }

  image.addEventListener?.('dragstart', event => event.preventDefault());
  image.addEventListener?.('pointerdown', event => {
    if (!dialog.open || scale <= MIN_SCALE || event.button !== 0 || panId !== -1) return;
    event.preventDefault();
    panId = event.pointerId;
    panStartX = event.clientX;
    panStartY = event.clientY;
    panOriginX = tx;
    panOriginY = ty;
    panMoved = false;
    if (dialog.dataset) dialog.dataset.panning = '';
    window.addEventListener('pointermove', onPanMove);
    window.addEventListener('pointerup', onPanEnd);
    window.addEventListener('pointercancel', onPanEnd);
  });

  function syncSource(link) {
    if (!link) return;
    const from = link.getBoundingClientRect();
    const to = dialog.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const x = from.left - to.left + (from.width - to.width) / 2;
    const y = from.top - to.top + (from.height - to.height) / 2;
    dialog.style.setProperty('--poster-source',
      `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})`);
  }

  async function close(event) {
    if (!dialog.open) return;
    event.preventDefault();
    if (dialog.classList.contains('is-closing')) return;
    resetZoom();
    if (!reducedMotion.matches) syncSource(activeTrigger);
    dialog.classList.add('is-closing');
    // The dialog and its backdrop stay in the top layer until the exit finishes.
    const animations = dialog.getAnimations?.();
    if (animations?.length) {
      await Promise.allSettled(animations.map(animation => animation.finished));
    }
    if (dialog.open) dialog.close();
  }

  function isBackdropClick(event) {
    if (event.target !== dialog) return false;
    if (typeof event.clientX !== 'number' || typeof event.clientY !== 'number') return true;
    if (event.clientX === 0 && event.clientY === 0) return true;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom;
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
      activeTrigger = link;
      resetZoom();
      image.src = src;
      image.alt = thumb?.alt || '';
      dialog.showModal();
      if (!reducedMotion.matches) {
        syncSource(link);
        dialog.classList.add('is-launching');
        void dialog.offsetWidth;
        dialog.classList.remove('is-launching');
      }
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', onBlur);
    });
  });

  dialog.addEventListener('click', event => {
    if (event.button > 0) return;
    if (suppressBackdropClick) {
      suppressBackdropClick = false;
      return;
    }
    if (event.target === closeButton || closeButton?.contains?.(event.target) || isBackdropClick(event)) {
      close(event);
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') close(event);
  });
  dialog.addEventListener('cancel', close);
  dialog.addEventListener('close', () => {
    activeTrigger = null;
    suppressBackdropClick = false;
    ctrlPressed = false;
    resetZoom();
    dialog.classList.remove('is-closing');
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
  });
})();
