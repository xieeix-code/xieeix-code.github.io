document.querySelectorAll('.publication-resources').forEach((resources) => {
  const button = resources.querySelector('.detail-toggle');
  const panel = resources.querySelector('.detail-panel');
  const arrow = button.querySelector('.detail-arrow');
  let pinned = false;
  let revision = 0;

  async function render(preview = false) {
    const current = ++revision;
    const expanded = pinned || preview;
    button.setAttribute('aria-expanded', String(expanded));
    arrow.textContent = pinned ? '▴' : '▾';
    if (expanded) {
      resources.classList.toggle('is-preview', !pinned);
      if (panel.hidden) {
        panel.hidden = false;
        // Establish the folded shape before the transition starts.
        void panel.offsetWidth;
      }
      panel.classList.toggle('is-folded', false);
    } else {
      panel.classList.toggle('is-folded', true);
      const animations = panel.getAnimations?.();
      if (animations?.length) await Promise.allSettled(animations.map(animation => animation.finished));
      if (current !== revision) return;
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
