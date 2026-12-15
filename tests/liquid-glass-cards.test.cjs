const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const modUrl = pathToFileURL(path.join(__dirname, '../assets/js/liquid-glass-cards.js')).href;
  const { CARD_CONFIG, isLiquidLight, computeCoverRect } = await import(modUrl);

  // Screenshot optical parameters + GlassCard defaults.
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

  // Strict Liquid Light activation guard.
  assert.equal(isLiquidLight({ dataset: { style: 'liquid', theme: 'light' } }), true);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid' } }), true);
  assert.equal(isLiquidLight({ dataset: { style: 'liquid', theme: 'dark' } }), false);
  assert.equal(isLiquidLight({ dataset: { style: 'minimal', theme: 'light' } }), false);
  assert.equal(isLiquidLight({ dataset: { style: 'minimal', theme: 'dark' } }), false);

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

  // Verify index.html loads the module and engine exists cleanly.
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert(html.includes('type="module" src="/assets/js/liquid-glass-cards.js'));
  const engineMod = await import(pathToFileURL(path.join(__dirname, '../assets/js/liquid-glass-engine.js')).href);
  assert.equal(typeof engineMod.getGlassEngine, 'function');
  assert.equal(typeof engineMod.stepSpring, 'function');

  console.log('PASS: liquid-glass-cards config, Liquid Light guard, cover math, and engine wiring.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
