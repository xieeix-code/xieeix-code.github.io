const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/poster-lightbox.js'), 'utf8');

function createHarness(style = 'minimal', reduced = false) {
  const windowListeners = new Map();
  const dialogListeners = {};
  const imageListeners = {};
  const image = {
    src: '',
    alt: '',
    style: { transform: '' },
    addEventListener(name, handler) { imageListeners[name] = handler; },
    getBoundingClientRect: () => ({ left: 100, top: 100, width: 800, height: 450 })
  };
  const stage = {
    getBoundingClientRect: () => ({ left: 100, top: 100, width: 800, height: 450 })
  };
  const closeButton = {
    contains: target => target === closeButton
  };
  const dialog = {
    open: false,
    dataset: {},
    style: { setProperty(name, value) { this[name] = value; } },
    getBoundingClientRect: () => ({ left: 100, top: 100, width: 800, height: 450 }),
    classList: {
      classes: new Set(),
      add(name) { this.classes.add(name); },
      remove(name) { this.classes.delete(name); },
      contains(name) { return this.classes.has(name); }
    },
    getAnimations: () => [],
    querySelector(selector) {
      if (selector === '.poster-lightbox-image') return image;
      if (selector === '.poster-lightbox-stage') return stage;
      return closeButton;
    },
    addEventListener(name, handler) { dialogListeners[name] = handler; },
    showModal() { this.open = true; },
    close() { this.open = false; dialogListeners.close?.(); }
  };
  const links = [
    ['FOSCA', '/images/publications/FOSCA.png'],
    ['SAWG', '/images/publications/ALDPGA-SAWG.png'],
    ['ALDPGA', '/images/publications/ALDPGA-SAWG.png']
  ].map(([name, asset]) => {
    const handlers = {};
    let rect = { left: 80, top: 120, width: 400, height: 225 };
    const thumbSrc = asset.replace('.png', '-thumb.jpg');
    const thumb = {
      currentSrc: thumbSrc,
      alt: `${name} research poster`,
      getAttribute: attr => attr === 'src' ? thumbSrc : null
    };
    return {
      handlers,
      setRect(next) { rect = next; },
      getBoundingClientRect: () => rect,
      querySelector: () => thumb,
      getAttribute: attr => attr === 'href' ? asset : null,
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
    setTimeout,
    document: {
      documentElement: { dataset: { style } },
      querySelector: selector => selector === '#poster-lightbox' ? dialog : null,
      querySelectorAll: selector => selector === '#research .publication-thumbnail' ? links : []
    }
  });

  return {
    dialog, image, stage, closeButton, links,
    hasWheelListener: () => windowListeners.has('wheel'),
    clickDialog(target, button = 0, coords = {}) {
      dialogListeners.click({ target, button, ...coords, preventDefault() {} });
    },
    pressKey(key) {
      let prevented = false;
      dialogListeners.keydown({ key, preventDefault() { prevented = true; } });
      return prevented;
    },
    wheel(extra = {}) {
      let prevented = false;
      windowListeners.get('wheel')?.({
        ctrlKey: false, deltaY: 100, clientX: 500, clientY: 325,
        preventDefault() { prevented = true; },
        ...extra
      });
      return prevented;
    },
    panImage(startX, startY, endX, endY) {
      let prevented = false;
      imageListeners.pointerdown?.({
        button: 0, pointerId: 1, clientX: startX, clientY: startY,
        preventDefault() { prevented = true; }
      });
      windowListeners.get('pointermove')?.({ pointerId: 1, clientX: endX, clientY: endY });
      windowListeners.get('pointerup')?.({ pointerId: 1, clientX: endX, clientY: endY });
      return prevented;
    }
  };
}

for (const style of ['minimal', 'liquid']) {
  for (const reduced of [true, false]) {
    const page = createHarness(style, reduced);
    page.links[0].click();
    assert.equal(page.dialog.style['--poster-source'], reduced ? undefined : 'translate(-220px, -92.5px) scale(0.5, 0.5)');
    page.links[0].setRect({ left: 40, top: 200, width: 200, height: 112.5 });
    page.clickDialog(page.dialog, 0, { clientX: 20, clientY: 20 });
    assert.equal(page.dialog.style['--poster-source'], reduced ? undefined : 'translate(-360px, -68.75px) scale(0.25, 0.25)');
  }
}

const h = createHarness();
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);

// Modifier clicks and middle clicks keep browser default behavior.
assert.equal(h.links[0].click({ ctrlKey: true }), false);
assert.equal(h.links[0].click({ metaKey: true }), false);
assert.equal(h.links[0].click({ button: 1 }), false);
assert.equal(h.dialog.open, false);

// Plain click on left thumbnail opens centered modal with cached poster asset.
assert.equal(h.links[0].click(), true);
assert.equal(h.dialog.open, true);
assert.equal(h.image.src, '/images/publications/FOSCA.png');
assert.equal(h.image.alt, 'FOSCA research poster');
assert.equal(h.hasWheelListener(), true);

// 1. Clicking the enlarged poster image itself does NOT close the modal.
h.clickDialog(h.image, 0, { clientX: 500, clientY: 325 });
assert.equal(h.dialog.open, true);
h.clickDialog(h.stage, 0, { clientX: 500, clientY: 325 });
assert.equal(h.dialog.open, true);
// Clicking inside dialog bezel does NOT close the modal either.
h.clickDialog(h.dialog, 0, { clientX: 102, clientY: 102 });
assert.equal(h.dialog.open, true);

// 2. Plain wheel intercepts background scroll without closing the modal.
assert.equal(h.wheel({ ctrlKey: false, deltaY: 120 }), true);
assert.equal(h.dialog.open, true);
assert.equal(h.image.style.transform, '');

// 3. Ctrl + wheel zooms freely between 100% (1.0) and 200% (2.0), anchored at cursor.
assert.equal(h.wheel({ ctrlKey: true, deltaY: -200, clientX: 600, clientY: 325 }), true);
assert.equal(h.dialog.open, true);
assert.equal('zoomed' in h.dialog.dataset, true);
assert.match(h.image.style.transform, /scale\(1\.\d+\)/);

// Large zoom-in clamps strictly at MAX_SCALE (when finite).
const maxScale = Number(source.match(/const MAX_SCALE = ([^;]+);/)?.[1]);
h.wheel({ ctrlKey: true, deltaY: -5000, clientX: 500, clientY: 325 });
if (Number.isFinite(maxScale)) {
  assert.match(h.image.style.transform, new RegExp(`scale\\(${maxScale.toFixed(4).replace('.', '\\.')}\\)`));
} else {
  assert.match(h.image.style.transform, /scale\(\d+\.\d+\)/);
}

// Drag-panning when zoomed updates translation and suppresses accidental backdrop click on release.
const beforePan = h.image.style.transform;
assert.equal(h.panImage(500, 325, 580, 365), true);
assert.notEqual(h.image.style.transform, beforePan);
h.clickDialog(h.dialog, 0, { clientX: 20, clientY: 20 });
assert.equal(h.dialog.open, true);

// Large zoom-out clamps strictly at 100% (clears transform & data-zoomed).
h.wheel({ ctrlKey: true, deltaY: 5000, clientX: 500, clientY: 325 });
assert.equal(h.image.style.transform, '');
assert.equal('zoomed' in h.dialog.dataset, false);

// 4. Close by clicking blurred backdrop outside the dialog box.
h.clickDialog(h.dialog, 0, { clientX: 20, clientY: 20 });
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);

// 5. Close by clicking top-right close button (resets active zoom too).
h.links[1].click();
assert.equal(h.image.src, '/images/publications/ALDPGA-SAWG.png');
h.wheel({ ctrlKey: true, deltaY: -2000, clientX: 500, clientY: 325 });
assert.equal('zoomed' in h.dialog.dataset, true);
h.clickDialog(h.closeButton, 0, { clientX: 890, clientY: 110 });
assert.equal(h.dialog.open, false);
assert.equal(h.image.style.transform, '');
assert.equal('zoomed' in h.dialog.dataset, false);

// 6. Close by pressing Escape.
h.links[0].click();
assert.equal(h.pressKey('Escape'), true);
assert.equal(h.dialog.open, false);
assert.equal(h.hasWheelListener(), false);
assert.equal(h.wheel(), false);

// Verify index.html points right-side Poster buttons to existing PDF files and deduplicates thumbnails.
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
assert(html.includes('class="poster-lightbox-stage"'));
const posterButtons = [...html.matchAll(/<a href="(\/files\/Poster\/[^"]+\.pdf)"[^>]*>Poster<\/a>/g)];
assert.equal(posterButtons.length, 3);
assert.deepEqual(posterButtons.map(m => m[1]), [
  '/files/Poster/FOSCA.pdf',
  '/files/Poster/ALDPGA%26SAWG.pdf',
  '/files/Poster/ALDPGA%26SAWG.pdf'
]);
posterButtons.forEach(([tag, href]) => {
  assert.match(tag, /target="_blank"/);
  assert.doesNotMatch(tag, /publication-thumbnail/);
  const diskPath = path.join(__dirname, '..', decodeURIComponent(href));
  assert(fs.existsSync(diskPath), `Missing PDF on disk: ${diskPath}`);
});
assert(!html.includes('/images/publications/SAWG.png') && !html.includes('/images/publications/ALDPGA.png'));

// With motion enabled the modal remains active through repeated dismissals (backdrop, close button, Escape).
(async () => {
  for (const dismiss of [
    () => h.clickDialog(h.dialog, 0, { clientX: 20, clientY: 20 }),
    () => h.clickDialog(h.closeButton, 0, { clientX: 890, clientY: 110 }),
    () => h.pressKey('Escape')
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
  console.log('PASS: poster preview, backdrop/button/Escape exits, Ctrl+wheel 100%-200% zoom, pan, and original links.');
})().catch(error => { console.error(error); process.exitCode = 1; });
