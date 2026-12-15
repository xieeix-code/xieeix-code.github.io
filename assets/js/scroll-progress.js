(() => {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  const root = document.documentElement;
  let frame = 0;

  function render() {
    frame = 0;
    const viewport = root.clientHeight || window.innerHeight;
    const scrollable = root.scrollHeight - viewport;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    bar.style.setProperty('--scroll-progress', ratio.toFixed(4));
  }

  function schedule() {
    if (frame) return;
    frame = window.requestAnimationFrame(render);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  // Language changes and pinned details can resize the page without scrolling.
  if (window.ResizeObserver) new window.ResizeObserver(schedule).observe(document.body);
  render();
})();
