(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let appearance = 'minimal';
  let transition;
  let changeVersion = 0;
  try {
    if (localStorage.getItem('appearance') === 'liquid') appearance = 'liquid';
  } catch { /* The control still works when browser storage is unavailable. */ }
  root.dataset.style = appearance;

  document.addEventListener('DOMContentLoaded', () => {
    const group = document.querySelector('#appearance');
    const buttons = group.querySelectorAll('button');

    function syncButtons() {
      buttons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.appearance === appearance));
      });
    }

    function update() {
      root.dataset.style = appearance;
      syncButtons();
    }

    async function changeAppearance() {
      const version = ++changeVersion;
      transition?.skipTransition();
      syncButtons(); // Move the segmented pill immediately on click without waiting on image decode.
      if (root.dataset.style === appearance || !document.startViewTransition || reducedMotion.matches) {
        update();
        return;
      }
      if (appearance === 'liquid') {
        const theme = root.dataset.theme;
        const activeReady = window.__prepareScene(theme);
        window.__prepareScene(theme === 'dark' ? 'light' : 'dark'); // Warm the opposite theme without blocking this click.
        await activeReady;
      }
      if (version !== changeVersion) return;
      window.__appearanceTransitioning = true;
      transition = document.startViewTransition(() => {
        if (version === changeVersion) update();
      });
      transition.types?.add('appearance');
      transition.ready.catch(() => {}); // A newer selection can cancel this animation.
      const onDone = () => {
        if (version !== changeVersion) return;
        window.__appearanceTransitioning = false;
        document.dispatchEvent(new Event('site:appearance-settled'));
      };
      transition.finished.then(onDone, onDone);
    }

    update();
    group.hidden = false;

    // Pre-warm the active theme wallpaper during idle time so the very first click on Liquid is instant.
    window.requestIdleCallback?.(() => window.__prepareScene(root.dataset.theme));

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        if (appearance === button.dataset.appearance) return;
        appearance = button.dataset.appearance;
        changeAppearance();
        try { localStorage.setItem('appearance', appearance); } catch { /* Retain this page's selection. */ }
      });
    });
  });
})();
