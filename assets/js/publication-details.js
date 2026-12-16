document.querySelectorAll('.publication-resources').forEach((resources) => {
  const button = resources.querySelector('.detail-toggle');
  const panel = resources.querySelector('.detail-panel');
  const arrow = button.querySelector('.detail-arrow');
  let pinned = false;
  let revision = 0;
  let popoverOpen = false;

  function syncPopoverRect() {
    if (!popoverOpen || typeof resources.getBoundingClientRect !== 'function') return;
    const rect = resources.getBoundingClientRect();
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.bottom}px`;
    panel.style.width = `${rect.width}px`;
  }

  function closePopover() {
    if (!popoverOpen) return;
    popoverOpen = false;
    window.removeEventListener('scroll', syncPopoverRect, true);
    window.removeEventListener('resize', syncPopoverRect);
    try { panel.hidePopover?.(); } catch { /* Popover may already be closed. */ }
    panel.removeAttribute?.('popover');
    if (panel.style) {
      panel.style.left = '';
      panel.style.top = '';
      panel.style.width = '';
    }
  }

  function openLiquidPopover() {
    if (popoverOpen) return true;
    if (typeof panel.showPopover !== 'function') return false;
    if (document.documentElement?.dataset?.style !== 'liquid') return false;
    panel.classList.toggle('is-folded', false);
    panel.setAttribute('popover', 'manual');
    popoverOpen = true;
    syncPopoverRect();
    try {
      panel.showPopover();
    } catch {
      closePopover();
      return false;
    }
    window.addEventListener('scroll', syncPopoverRect, true);
    window.addEventListener('resize', syncPopoverRect);
    return true;
  }

  async function render(preview = false) {
    const current = ++revision;
    const expanded = pinned || preview;
    button.setAttribute('aria-expanded', String(expanded));
    arrow.textContent = pinned ? '▴' : '▾';
    if (expanded) {
      const isPreview = !pinned;
      resources.classList.toggle('is-preview', isPreview);
      if (!isPreview) closePopover();
      if (panel.hidden) {
        panel.hidden = false;
        if (isPreview && openLiquidPopover()) return;
        // Establish the folded shape before the inline transition starts.
        void panel.offsetWidth;
      } else if (isPreview) {
        openLiquidPopover();
      }
      panel.classList.toggle('is-folded', false);
    } else {
      panel.classList.toggle('is-folded', true);
      const animations = panel.getAnimations?.();
      if (animations?.length) {
        const done = Promise.allSettled(animations.map(animation => animation.finished));
        if (popoverOpen && typeof setTimeout === 'function') {
          let timer;
          await Promise.race([done, new Promise(resolve => { timer = setTimeout(resolve, 260); })]);
          clearTimeout(timer);
        } else {
          await done;
        }
      }
      if (current !== revision) return;
      closePopover();
      panel.hidden = true;
      resources.classList.toggle('is-preview', false);
    }
  }

  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || pinned) return;
    render(true);
  });

  button.addEventListener('pointerleave', (event) => {
    if (!panel.contains(event.relatedTarget)) render();
  });

  panel.addEventListener('pointerleave', (event) => {
    if (!button.contains(event.relatedTarget)) render();
  });

  button.addEventListener('click', () => {
    pinned = !pinned;
    render();
  });

  panel.addEventListener('site:reveal', () => {
    pinned = true;
    render();
  });

  // Escape dismisses only a temporary preview; pinned details close via Detail.
  resources.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !pinned) {
      render();
    }
  });

  panel.hidden = true;
  panel.classList.toggle('is-folded', true);
  button.hidden = false;
});
