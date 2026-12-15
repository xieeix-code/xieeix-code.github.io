const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/scroll-progress.js'), 'utf8');

function setup({ scrollHeight = 2000, clientHeight = 800, scrollY = 0, hasBar = true } = {}) {
  let progress = null;
  let queued = null;
  let rafId = 0;
  const listeners = {};
  const bar = hasBar ? {
    style: { setProperty(name, value) { if (name === '--scroll-progress') progress = value; } }
  } : null;
  const root = { scrollHeight, clientHeight };
  const window = {
    innerHeight: clientHeight,
    scrollY,
    ResizeObserver: class {
      constructor(callback) { this.callback = callback; }
      observe() { listeners.contentResize = this.callback; }
    },
    addEventListener(name, handler) { listeners[name] = handler; },
    requestAnimationFrame(fn) { queued = fn; return ++rafId; }
  };
  vm.runInNewContext(source, {
    window,
    document: { documentElement: root, querySelector: () => bar }
  });
  return {
    progress: () => progress,
    rafCount: () => rafId,
    scroll(y) { window.scrollY = y; listeners.scroll(); },
    setPageHeight(height) { root.scrollHeight = height; listeners.contentResize(); },
    resize(height, total = root.scrollHeight) {
      root.clientHeight = height;
      window.innerHeight = height;
      root.scrollHeight = total;
      listeners.resize();
    },
    flush() { const fn = queued; queued = null; fn?.(); }
  };
}

const page = setup({ scrollHeight: 2000, clientHeight: 800, scrollY: 0 });
assert.equal(page.progress(), '0.0000');

page.scroll(300);
page.scroll(600);
assert.equal(page.rafCount(), 1); // Coalesces rapid scroll events into one animation frame.
page.flush();
assert.equal(page.progress(), '0.5000');

page.scroll(1200);
page.flush();
assert.equal(page.progress(), '1.0000');

page.scroll(1500); // Overscroll clamps cleanly to 1.
page.flush();
assert.equal(page.progress(), '1.0000');

page.scroll(-40); // Negative elastic overscroll clamps cleanly to 0.
page.flush();
assert.equal(page.progress(), '0.0000');

page.scroll(600);
page.flush();
page.setPageHeight(3200);
page.flush();
assert.equal(page.progress(), '0.2500');
page.resize(800, 800); // Non-scrollable document collapses progress to 0.
page.flush();
assert.equal(page.progress(), '0.0000');

assert.equal(setup({ hasBar: false }).progress(), null);
console.log('PASS: scroll progress ratio, rAF coalescing, overscroll clamping, resize and non-scrollable fallback.');
