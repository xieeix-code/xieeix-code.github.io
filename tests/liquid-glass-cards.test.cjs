const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const modUrl = pathToFileURL(path.join(__dirname, '../assets/js/liquid-glass-cards.js')).href;
  const {
    CARD_CONFIG,
    DARK_CARD_CONFIG,
    SWEEP_CONFIG,
    isLiquid,
    isLiquidLight,
    isLiquidDark,
    getCardConfig,
    computeCoverRect
  } = await import(modUrl);

  // Liquid Light GlassCard optical parameters (bendMode unified to radial).
  assert.equal(CARD_CONFIG.material, 'clear');
  assert.equal(CARD_CONFIG.tint, 0);
  assert.equal(CARD_CONFIG.blur, 2);
  assert.equal(CARD_CONFIG.optics.bendMode, 'radial');
  assert.equal(CARD_CONFIG.optics.refraction, 1);
  assert.equal(CARD_CONFIG.optics.dispersion, 0.14);
  assert.equal(CARD_CONFIG.optics.light, 0.3);
  assert.equal(CARD_CONFIG.optics.rim, 1.4);
  assert.equal(CARD_CONFIG.optics.saturation, 1);
  assert.equal(CARD_CONFIG.optics.shadow, 1);

  // Liquid Dark GlassCard optical parameters (matching user screenshot + same reduced swell & zero press light).
  assert.equal(DARK_CARD_CONFIG.material, 'clear');
  assert.equal(DARK_CARD_CONFIG.tint, 0);
  assert.equal(DARK_CARD_CONFIG.blur, 1);
  assert.equal(DARK_CARD_CONFIG.optics.bendMode, 'radial');
  assert.equal(DARK_CARD_CONFIG.optics.refraction, 1);
  assert.equal(DARK_CARD_CONFIG.optics.dispersion, 0.14);
  assert.equal(DARK_CARD_CONFIG.optics.light, 0.7);
  assert.equal(DARK_CARD_CONFIG.optics.rim, 1.6);
  assert.equal(DARK_CARD_CONFIG.optics.saturation, 1);
  assert.equal(DARK_CARD_CONFIG.optics.shadow, 1);

  // Reduced hover swell & disabled press light shared across Light and Dark.
  assert.equal(CARD_CONFIG.pointerLight, false);
  assert.equal(DARK_CARD_CONFIG.pointerLight, false);
  assert.deepEqual(DARK_CARD_CONFIG.swell, CARD_CONFIG.swell);
  assert(CARD_CONFIG.swell.maxGrowPx > 0 && CARD_CONFIG.swell.maxGrowPx < 6);
  assert(CARD_CONFIG.swell.hoverScale > 1 && CARD_CONFIG.swell.hoverScale < 1.04);

  // SweepPage exact parameters.
  assert.deepEqual(SWEEP_CONFIG, {
    from: 'center',
    run: 1200,
    tight: 12,
    curve: 0.24,
    alpha: 0.92,
    swell: 1
  });

  // Theme activation guards: Minimal never activates Liquid UI or cards; Light & Dark select their own config.
  assert.equal(isLiquid({ dataset: { style: 'liquid', theme: 'light' } }), true);
  assert.equal(isLiquid({ dataset: { style: 'liquid', theme: 'dark' } }), true);
  assert.equal(isLiquid({ dataset: { style: 'minimal', theme: 'light' } }), false);
  assert.equal(isLiquid({ dataset: { style: 'minimal', theme: 'dark' } }), false);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid', theme: 'light' } }), true);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid' } }), true);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid', theme: 'dark' } }), false);
  assert.equal(isLiquidDark({ dataset: { style: 'liquid', theme: 'dark' } }), true);
  assert.equal(isLiquidDark({ dataset: { style: 'liquid', theme: 'light' } }), false);
  assert.equal(getCardConfig({ dataset: { theme: 'light' } }), CARD_CONFIG);
  assert.equal(getCardConfig({ dataset: { theme: 'dark' } }), DARK_CARD_CONFIG);

  // Wallpaper cover-rect math (wider viewport vs taller viewport).
  const wide = computeCoverRect(1920, 800, 1600, 1000);
  assert.equal(wide.w, 1920);
  assert.equal(wide.h, 1200);
  assert.equal(wide.x, 0);
  assert.equal(wide.y, -200);

  const tall = computeCoverRect(800, 1200, 1600, 1000);
  assert.equal(tall.w, 1920);
  assert.equal(tall.h, 1200);
  assert.equal(tall.x, -560);
  assert.equal(tall.y, 0);

  // Verify index.html, liquid.css, theme-transition.css, and standalone WebGL2 engine exports.
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert(html.includes('type="module" src="/assets/js/liquid-glass-cards.js'));
  assert(html.includes('href="mailto:yhxieeix@outlook.com">yhxieeix@outlook.com</a>'));
  assert(!html.includes('yhxieeix@gmail.com'));

  const cardsSource = fs.readFileSync(path.join(__dirname, '../assets/js/liquid-glass-cards.js'), 'utf8');
  assert(cardsSource.includes("const LIGHT_SCENE_SRC = '/images/themes/liquid-coast.webp';"));
  assert(cardsSource.includes('#honors .plain-list li'));
  assert(cardsSource.includes("radial: optics.bendMode === 'radial' ? 0.065 * Math.max(0, optics.refraction) : undefined"));
  assert(cardsSource.includes('function syncPlacement()'));
  assert(cardsSource.includes('function isHostInViewport()'));
  assert(cardsSource.includes('entries[entries.length - 1]'));
  assert(cardsSource.includes('if (!view.visible) canvas.hidden = true;'));
  assert(cardsSource.includes("host.querySelector('.is-preview')"));

  const css = fs.readFileSync(path.join(__dirname, '../assets/css/liquid.css'), 'utf8');
  assert(css.includes('--scene: url("/images/themes/liquid-coast.webp");'));
  assert(css.includes(':root[data-style="liquid"] .liquid-glass-underlay'));
  assert(css.includes('#honors .plain-list li)[data-glass-ready]'));
  assert(css.includes('#honors .plain-list li:is(:hover, :focus-within)'));
  assert(css.includes('.liquid-scene-img'));
  assert(css.includes('.segmented[data-glass-tabs]'));
  assert(css.includes('.publication::before'));
  assert(css.includes(':root[data-style="liquid"] .publication[data-glass-ready]::before { display: none; }'));
  assert(css.includes('scale: none !important;'));
  assert(css.includes('border-radius: 35% / 48%;'));
  assert(!css.includes('[data-style="liquid"] .is-preview .detail-panel.is-folded'));
  assert(css.includes('[data-style="liquid"] .profile[data-glass-host] { position: relative; top: auto; }'));
  assert(css.includes(':not(.liquid-glass-canvas):not(.publication-year)'));
  assert(css.includes('[data-glass-host]:not(.publication)'));
  assert(css.includes('--popover-filter: blur(16px) saturate(108%)'));
  assert(css.includes('.is-preview .detail-panel:popover-open'));
  assert(!css.includes('@supports (background-clip: border-area)'));
  assert(!css.includes('#search-panel[data-glass-popup]'));
  assert(!css.includes('.search-panel'));

  const baseCss = fs.readFileSync(path.join(__dirname, '../assets/css/style.css'), 'utf8');
  assert(baseCss.includes('scrollbar-gutter: stable'));

  const transitionCss = fs.readFileSync(path.join(__dirname, '../assets/css/theme-transition.css'), 'utf8');
  assert(transitionCss.includes(':root:not([data-style="liquid"])::view-transition-old(root)'));

  const engineSource = fs.readFileSync(path.join(__dirname, '../assets/js/liquid-glass-engine.js'), 'utf8');
  assert(engineSource.includes('stopDrive?.(), stopDrive = null;'));
  assert(engineSource.includes('if (cancelled || !Po) return !1;'));

  const engineMod = await import(pathToFileURL(path.join(__dirname, '../assets/js/liquid-glass-engine.js')).href);
  for (const name of ['getGlassEngine', 'stepSpring', 'sweepPage', 'sweepFrom', 'isSweeping', 'finishActiveSweep']) {
    assert.equal(typeof engineMod[name], 'function', 'missing export ' + name);
  }
  assert.equal(engineMod.createGlassPopup, undefined);
  assert.equal(engineMod.isSweeping(), false);

  console.log('PASS: liquid-glass-cards (Light/Dark radial + #honors), SweepPage, GlassTabs, Detail blur hoist, and minimal search checks.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
