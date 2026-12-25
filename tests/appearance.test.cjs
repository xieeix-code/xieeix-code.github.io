const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/appearance.js'), 'utf8');
function load({ saved = null, blocked = false, theme = 'light', chromium = true, animated = false, reduced = false, imageError = false } = {}) {
  const root = { dataset: { theme } };
  const listeners = {};
  const ready = [], languageListeners = [], animations = [], decodedImages = [];
  let savedTheme = null;
  const buttons = ['minimal', 'liquid'].map(appearance => ({
    dataset: { appearance }, attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, handler) { this[name] = handler; }
  }));
  const group = { hidden: true, querySelectorAll: () => buttons };
  const themeButton = {
    setAttribute() {},
    addEventListener: (_, handler) => { listeners.themeClick = handler; }
  };
  const document = {
    documentElement: root,
    dispatchEvent() {},
    querySelector: selector => selector === '#appearance' ? group : selector.startsWith('meta') ? {} : themeButton,
    addEventListener: (name, handler) => {
      if (name === 'DOMContentLoaded') ready.push(handler);
      else if (name === 'site:languagechange') languageListeners.push(handler);
    }
  };
  if (animated) document.startViewTransition = update => {
    animations.at(-1)?.skipTransition(); // A new document transition skips the previous animation, but not its callback.
    const animation = { update, ready: Promise.resolve(), finished: Promise.resolve(), skipped: false,
      skipTransition() { this.skipped = true; } };
    animations.push(animation);
    return animation;
  };
  const context = {
    document,
    Event: class { constructor(type) { this.type = type; } },
    window: { matchMedia: query => query.includes('reduced-motion') ? { matches: reduced } : { matches: theme === 'dark', addEventListener() {} } },
    Image: class {
      decode() {
        decodedImages.push(this.src);
        return imageError ? Promise.reject(Error('Image unavailable')) : Promise.resolve();
      }
    },
    navigator: { userAgent: chromium ? 'Chrome/140.0' : 'Version/26.0 Safari/605.1.15' },
    CSS: { supports: () => true },
    localStorage: {
      getItem(key) { if (blocked) throw Error('Blocked'); return key === 'appearance' ? saved : savedTheme; },
      setItem(key, value) { if (blocked) throw Error('Blocked'); if (key === 'appearance') saved = value; else savedTheme = value; }
    }
  };
  // appearance.js reuses window.__prepareScene from theme.js, which the page loads first.
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/theme.js'), 'utf8'), context);
  vm.runInNewContext(source, context);
  const initial = root.dataset.style;
  ready.forEach(handler => handler());
  return {
    root, group, buttons, initial, animations, decodedImages, saved: () => saved, savedTheme: () => savedTheme,
    select(appearance) { buttons.find(button => button.dataset.appearance === appearance).click(); },
    pressed() { return buttons.filter(button => button.attributes['aria-pressed'] === 'true').map(b => b.dataset.appearance); },
    setLang(lang) { root.lang = lang; languageListeners.forEach(fn => fn()); },
    themeClick: () => listeners.themeClick(),
    async flush(reverse = false) {
      await new Promise(setImmediate);
      const pending = animations.filter(animation => !animation.ran);
      if (reverse) pending.reverse();
      for (const animation of pending) { animation.ran = true; await animation.update(); }
    }
  };
}

for (const theme of ['light', 'dark']) {
  const page = load({ theme });
  assert.equal(page.initial, 'minimal');
  assert.equal(page.group.hidden, false);
  assert.deepEqual(page.pressed(), ['minimal']);
  assert(page.buttons.every(button => !button.pointerenter && !button.focus && !button.input));
  page.select('liquid');
  assert.equal(page.root.dataset.style, 'liquid');
  assert.equal(page.root.dataset.theme, theme);
  assert.deepEqual(page.pressed(), ['liquid']);
  page.setLang('zh-CN');
  assert.deepEqual(page.pressed(), ['liquid']);
  page.setLang('en');
  assert.deepEqual(page.pressed(), ['liquid']);
  assert.equal(page.saved(), 'liquid');
  const reloaded = load({ saved: page.saved(), theme });
  assert.equal(reloaded.initial, 'liquid');
  assert.deepEqual(reloaded.pressed(), ['liquid']);
  page.select('minimal');
  assert.equal(page.root.dataset.style, 'minimal');
  assert.equal(page.root.dataset.theme, theme);
  assert.equal(page.saved(), 'minimal');
}
assert.equal(load({ saved: 'invalid' }).initial, 'minimal');
const blocked = load({ blocked: true });
blocked.select('liquid');
assert.equal(blocked.root.dataset.style, 'liquid');
assert.equal(load().root.dataset.refraction, undefined);
(async () => {
  assert.equal(load({ saved: 'liquid', animated: true }).animations.length, 0);
  for (const theme of ['light', 'dark']) {
    const page = load({ animated: true, theme });
    page.select('liquid');
    assert.equal(page.root.dataset.style, 'minimal'); // The old view stays in place until the snapshot callback.
    assert.deepEqual(page.pressed(), ['liquid']); // Button pill responds immediately on click.
    assert.equal(page.saved(), 'liquid');
    await page.flush();
    assert.equal(page.root.dataset.style, 'liquid');
    assert.equal(page.root.dataset.theme, theme);
    assert.deepEqual(page.pressed(), ['liquid']);
    assert.deepEqual([...page.decodedImages].sort(), ['/images/themes/liquid-coast.webp', '/images/themes/liquid-stars.svg']);
    page.select('minimal');
    assert.deepEqual(page.pressed(), ['minimal']);
    assert.equal(page.root.dataset.style, 'liquid');
    await page.flush();
    assert.equal(page.root.dataset.style, 'minimal');

    page.select('liquid'); page.select('minimal');
    await page.flush(true);
    assert.equal(page.root.dataset.style, 'minimal'); // A pending decode cannot restore an old selection.
    page.select('liquid'); await page.flush();
    page.select('minimal'); page.select('liquid');
    await page.flush(true);
    assert.equal(page.root.dataset.style, 'liquid'); // A skipped snapshot callback cannot restore an old selection.
    assert.deepEqual(page.pressed(), ['liquid']);
    assert.equal(page.saved(), 'liquid');
    assert.equal(page.decodedImages.length, 2); // Cached scenes are never decoded twice on repeat toggles.
  }
  const reduced = load({ animated: true, reduced: true });
  reduced.select('liquid');
  assert.equal(reduced.root.dataset.style, 'liquid');
  assert.equal(reduced.animations.length, 0);
  const failedImages = load({ animated: true, imageError: true, blocked: true });
  failedImages.select('liquid'); await failedImages.flush();
  assert.equal(failedImages.root.dataset.style, 'liquid');

  const mixed = load({ animated: true });
  mixed.select('liquid'); mixed.themeClick(); await mixed.flush(true);
  assert.equal(mixed.root.dataset.style, 'liquid');
  assert.equal(mixed.root.dataset.theme, 'dark');
  mixed.select('minimal'); mixed.themeClick(); mixed.select('liquid'); mixed.themeClick(); mixed.select('minimal');
  await mixed.flush(true);
  assert.equal(mixed.root.dataset.style, 'minimal');
  assert.equal(mixed.root.dataset.theme, 'dark');
  assert.equal(mixed.saved(), 'minimal');
  assert.equal(mixed.savedTheme(), 'dark');
  console.log('PASS: appearance snapshots, image preparation, rapid and interleaved changes, reduced motion, persistence and fallback.');
})().catch(error => { console.error(error); process.exitCode = 1; });
