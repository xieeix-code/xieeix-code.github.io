const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/poster-lightbox.js'), 'utf8');

function createHarness(style = 'minimal', reduced = false) {
  const windowListeners = new Map();
  const dialogListeners = {};
  const image = { src: '', alt: '' };
  const closeButton = {};
  const dialog = {
    open: false,
    style: { setProperty(name, value) { this[name] = value; } },
    getBoundingClientRect: () => ({ left: 100, top: 100, width: 800, height: 450 }),
    classList: {
      classes: new Set(),
      add(name) { this.classes.add(name); },
      remove(name) { this.classes.delete(name); },
      contains(name) { return this.classes.has(name); }
    },
    getAnimations: () => [],
    querySelector: selector => selector === '.poster-lightbox-image' ? image : closeButton,
    addEventListener(name, handler) { dialogListeners[name] = handler; },
    showModal() { this.open = true; },
    close() { this.open = false; dialogListeners.close?.(); }
  };
  const links = ['FOSCA', 'SAWG', 'ALDPGA'].map(name => {
    const handlers = {};
    const thumb = {
      currentSrc: `/images/publications/${name}.png`,
      alt: `${name} research poster`,
      getAttribute: attr => attr === 'src' ? `/images/publications/${name}.png` : null
    };
    return {
      handlers,
      getBoundingClientRect: () => ({ left: 80, top: 120, width: 400, height: 225 }),
      querySelector: () => thumb,
      getAttribute: attr => attr === 'href' ? `/images/publications/${name}.png` : null,
      addEventListener(name, handler) { handlers[name] = handler; },
      click(extra = {}) {
        let prevented = false;
        handlers.click({
          button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false,
          defaultPrevented: false,
          preventDefault() { prevented = true; },
          ...extra
        });
        return prevented;
      }
    };
  });

  const window = {
    matchMedia: () => ({ matches: reduced }),
    addEventListener(name, handler) { windowListeners.set(name, handler); },
    removeEventListener(name, handler) {
      if (windowListeners.get(name) === handler) windowListeners.delete(name);
    }
  };

  vm.runInNewContext(source, {
    window,
    document: {
      documentElement: { dataset: { style } },
      querySelector: selector => selector === '#poster-lightbox' ? dialog : null,
      querySelectorAll: selector => selector === '#research .publication-thumbnail' ? links : []
    }
  });

  return {
    dialog, image, closeButton, links,
    hasWheelListener: () => windowListeners.has('wheel'),
    clickDialog(target, button = 0) { dialogListeners.click({ target, button, preventDefault() {} }); },
    pressKey(key) {
      let prevented = false;
      dialogListeners.keydown({ key, preventDefault() { prevented = true; } });
      return prevented;
    },
    wheel() {
      let prevented = false;
      windowListeners.get('wheel')?.({ preventDefault() { prevented = true; } });
      return prevented;
    }
  };
}

for (const reduced of [true, false]) {
  const page = createHarness('liquid', reduced);
  page.links[0].click();
  assert.equal(page.dialog.style['--poster-source'], reduced ? undefined : 'translate(-220px, -92.5px) scale(0.5, 0.5)');
}

const h = createHarness();
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);

// Modifier clicks and middle clicks keep browser default behavior.
assert.equal(h.links[0].click({ ctrlKey: true }), false);
assert.equal(h.links[0].click({ metaKey: true }), false);
assert.equal(h.links[0].click({ button: 1 }), false);
assert.equal(h.dialog.open, false);

// Plain click on left thumbnail opens centered modal with cached 3000x1688 asset.
assert.equal(h.links[0].click(), true);
assert.equal(h.dialog.open, true);
assert.equal(h.image.src, '/images/publications/FOSCA.png');
assert.equal(h.image.alt, 'FOSCA research poster');
assert.equal(h.hasWheelListener(), true);

// 1. Close by clicking blurred backdrop (event target === dialog).
h.clickDialog(h.dialog);
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);

// 2. Close by clicking top-right close button.
h.links[1].click();
assert.equal(h.image.src, '/images/publications/SAWG.png');
h.clickDialog(h.closeButton);
assert.equal(h.dialog.open, false);

// 3. Close by clicking the enlarged poster image itself (right-click does not close).
h.links[2].click();
h.clickDialog(h.image, 2);
assert.equal(h.dialog.open, true);
h.clickDialog(h.image, 0);
assert.equal(h.dialog.open, false);

// 4. Close by pressing Escape.
h.links[0].click();
assert.equal(h.pressKey('Escape'), true);
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);

// 5. Close by scrolling mouse wheel, intercepting scroll-through on the closing event.
h.links[1].click();
assert.equal(h.wheel(), true);
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);
assert.equal(h.wheel(), false);

// Verify index.html keeps right-side Poster buttons opening 25MB originals in a new tab.
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const posterButtons = [...html.matchAll(/<a href="\/files\/Poster\/[^"]+\.png"[^>]*>Poster<\/a>/g)];
assert.equal(posterButtons.length, 3);
posterButtons.forEach(([tag]) => {
  assert.match(tag, /target="_blank"/);
  assert.doesNotMatch(tag, /publication-thumbnail/);
});

// With motion enabled the modal remains active, even through repeated dismissals.
(async () => {
  for (const dismiss of [
    () => h.clickDialog(h.dialog), () => h.clickDialog(h.closeButton), () => h.clickDialog(h.image),
    () => h.pressKey('Escape'), () => h.wheel()
  ]) {
    let finish;
    const finished = new Promise(resolve => { finish = resolve; });
    let starts = 0;
    h.dialog.getAnimations = () => {
      starts++;
      return [{ finished }];
    };
    h.links[0].click();
    dismiss();
    assert(h.dialog.classList.contains('is-closing'));
    assert.equal(h.dialog.open, true);
    assert.equal(h.wheel(), true);
    assert.equal(h.pressKey('Escape'), true);
    assert.equal(starts, 1);
    finish();
    await new Promise(setImmediate);
    assert.equal(h.dialog.open, false);
    assert(!h.dialog.classList.contains('is-closing'));
    assert.equal(h.hasWheelListener(), false);
  }
  console.log('PASS: poster preview, animated and immediate exits, wheel interception, and original links.');
})().catch(error => { console.error(error); process.exitCode = 1; });
