(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preparedScenes = new Map();
  let appearance = 'minimal';
  let transition;
  let changeVersion = 0;
  try {
    if (localStorage.getItem('appearance') === 'liquid') appearance = 'liquid';
  } catch { /* The control still works when browser storage is unavailable. */ }
  root.dataset.style = appearance;

  function prepareScene(scene) {
    let pending = preparedScenes.get(scene);
    if (!pending) {
      const background = new Image();
      background.src = `/images/themes/liquid-${scene}`;
      // Retain the decoded Image reference so the browser bitmap cache never evicts the 4K starfield SVG.
      pending = background.decode().catch(() => {}).then(() => background);
      preparedScenes.set(scene, pending);
    }
    return pending;
  }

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
        const activeScene = root.dataset.theme === 'dark' ? 'stars.svg' : 'mountains.webp';
        const inactiveScene = activeScene === 'stars.svg' ? 'mountains.webp' : 'stars.svg';
        const activeReady = prepareScene(activeScene);
        prepareScene(inactiveScene); // Warm the opposite theme in parallel without blocking this click.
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
        document.dispatchEvent?.(new Event('site:appearance-settled'));
      };
      if (transition.finished?.then) transition.finished.then(onDone, onDone);
      else onDone();
    }

    update();
    group.hidden = false;

    // Pre-warm the active theme wallpaper during idle time so the very first click on Liquid is instant.
    window.requestIdleCallback?.(() => {
      prepareScene(root.dataset.theme === 'dark' ? 'stars.svg' : 'mountains.webp');
    });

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
