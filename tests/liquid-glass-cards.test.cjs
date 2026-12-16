const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const modUrl = pathToFileURL(path.join(__dirname, '../assets/js/liquid-glass-cards.js')).href;
  const { CARD_CONFIG, SWEEP_CONFIG, isLiquid, isLiquidLight, computeCoverRect } = await import(modUrl);

  // Screenshot 1: GlassCard optical parameters + GlassCard defaults.
  assert.equal(CARD_CONFIG.material, 'clear');
  assert.equal(CARD_CONFIG.tint, 0);
  assert.equal(CARD_CONFIG.blur, 2);
  assert.equal(CARD_CONFIG.optics.bendMode, 'edge');
  assert.equal(CARD_CONFIG.optics.refraction, 1);
  assert.equal(CARD_CONFIG.optics.dispersion, 0.14);
  assert.equal(CARD_CONFIG.optics.light, 0.3);
  assert.equal(CARD_CONFIG.optics.rim, 1.4);
  assert.equal(CARD_CONFIG.optics.saturation, 1);
  assert.equal(CARD_CONFIG.optics.shadow, 1);

  // Reduced hover swell & disabled press light.
  assert.equal(CARD_CONFIG.pointerLight, false);
  assert(CARD_CONFIG.swell.maxGrowPx > 0 && CARD_CONFIG.swell.maxGrowPx < 6);
  assert(CARD_CONFIG.swell.hoverScale > 1 && CARD_CONFIG.swell.hoverScale < 1.04);

  // Screenshot 2: SweepPage exact parameters.
  assert.deepEqual(SWEEP_CONFIG, {
    from: 'center',
    run: 1200,
    tight: 12,
    curve: 0.24,
    alpha: 0.92,
    swell: 1
  });

  // Theme activation guards: Minimal never activates Liquid UI or cards.
  assert.equal(isLiquid({ dataset: { style: 'liquid', theme: 'light' } }), true);
  assert.equal(isLiquid({ dataset: { style: 'liquid', theme: 'dark' } }), true);
  assert.equal(isLiquid({ dataset: { style: 'minimal', theme: 'light' } }), false);
  assert.equal(isLiquid({ dataset: { style: 'minimal', theme: 'dark' } }), false);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid', theme: 'light' } }), true);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid' } }), true);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid', theme: 'dark' } }), false);
  assert.equal(isLiquidLight({ dataset: { style: 'minimal', theme: 'light' } }), false);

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

  // Verify index.html, liquid.css, and standalone WebGL2 engine exports.
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert(html.includes('type="module" src="/assets/js/liquid-glass-cards.js'));
  assert(html.includes('href="mailto:yhxieeix@outlook.com">yhxieeix@outlook.com</a>'));
  assert(!html.includes('yhxieeix@gmail.com'));

  const css = fs.readFileSync(path.join(__dirname, '../assets/css/liquid.css'), 'utf8');
  assert(css.includes('.liquid-glass-underlay'));
  assert(css.includes('.liquid-scene-img'));
  assert(css.includes('.segmented[data-glass-tabs]'));
  assert(css.includes('.publication::before'));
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

  console.log('PASS: liquid-glass-cards, SweepPage, GlassTabs, Detail blur hoist, and minimal search checks.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
