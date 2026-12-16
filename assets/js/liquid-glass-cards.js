// Liquid theme WebGL2 enhancements (Minimal theme & Search stay untouched):
// 1. Liquid Light & Dark cards (10 large cards + 8 #honors rows) -> WebGL2 GlassCard (radial optics,
//    reduced swell, zero press light) reused in-place across Light <-> Dark toggles, with fixed underlay
//    anchoring for overflow-clipped hosts (.profile) so no scrollbars/blank area appear.
// 2. Liquid Light & Dark:
//    - Theme toggle (.theme-toggle) -> SweepPage circular wave transition
//    - Segmented controls (.appearance-switch, .language-switch) -> GlassTabs WebGL2 travel lens (exact 154x40 size)

const TARGET_SELECTOR = '.profile, .intro, .research-summary, #research .entry, #projects .entry, #honors .plain-list li';
const LIGHT_SCENE_SRC = '/images/themes/liquid-mountains.webp';
const DARK_SCENE_SRC = '/images/themes/liquid-stars.svg';
const LIGHT_PAGE_FALLBACK = '#dce8f5';
const DARK_PAGE_FALLBACK = '#070d18';
const LIGHT_SURFACE_RGB = [220 / 255, 232 / 255, 245 / 255];
const DARK_SURFACE_RGB = [7 / 255, 13 / 255, 24 / 255];
const LIGHT_TINT_RGB = [1, 1, 1];
const DARK_TINT_RGB = [32 / 255, 35 / 255, 43 / 255];

// Tuned hover swell (~1/3 of upstream 6px max) with press light & press scale completely disabled.
const CARD_SWELL = Object.freeze({
  hoverScale: 1.012,
  hoverGrow: 0.024,
  maxGrowPx: 2
});

export const CARD_CONFIG = Object.freeze({
  material: 'clear',
  tint: 0.00,
  blur: 2.0,
  optics: Object.freeze({
    bendMode: 'radial',
    borderColor: [1, 1, 1],
    borderAlpha: 0.32,
    borderWidth: 0.95,
    frostMix: 1,
    frostEdge: 1,
    saturation: 1.00,
    refraction: 1.00,
    bendDepth: 0.34,
    bendCurve: 12,
    dispersion: 0.14,
    magnify: 0,
    light: 0.30,
    rim: 1.40,
    inner: 0.55,
    mirror: 1.15,
    cursorLight: false,
    shadow: 1.00
  }),
  swell: CARD_SWELL,
  pointerLight: false
});

export const DARK_CARD_CONFIG = Object.freeze({
  material: 'clear',
  tint: 0.00,
  blur: 1.0,
  optics: Object.freeze({
    bendMode: 'radial',
    borderColor: [1, 1, 1],
    borderAlpha: 0.45,
    borderWidth: 0.95,
    outlineColor: [0, 0, 0],
    outlineAlpha: 0.17,
    outlineWidth: 0.1,
    frostMix: 1,
    frostEdge: 1,
    saturation: 1.00,
    refraction: 1.00,
    bendDepth: 0.34,
    bendCurve: 12,
    dispersion: 0.14,
    magnify: 0,
    light: 0.7,
    rim: 1.6,
    inner: 0.55,
    mirror: 1.15,
    cursorLight: false,
    shadow: 1.00
  }),
  swell: CARD_SWELL,
  pointerLight: false
});

export const SWEEP_CONFIG = Object.freeze({
  from: 'center',
  run: 1200,
  tight: 12,
  curve: 0.24,
  alpha: 0.92,
  swell: 1.00
});

export function isLiquid(root = document.documentElement) {
  return root.dataset.style === 'liquid';
}

export function isLiquidLight(root = document.documentElement) {
  return root.dataset.style === 'liquid' && root.dataset.theme !== 'dark';
}

export function isLiquidDark(root = document.documentElement) {
  return root.dataset.style === 'liquid' && root.dataset.theme === 'dark';
}

export function getCardConfig(root = document.documentElement) {
  return root.dataset.theme === 'dark' ? DARK_CARD_CONFIG : CARD_CONFIG;
}

export function computeCoverRect(vw, vh, iw, ih) {
  const scale = Math.max(vw / iw, vh / ih);
  const w = iw * scale;
  const h = ih * scale;
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

function paintLightWallpaperPatch(ctx, img, originX, originY, patchW, patchH, vw, vh) {
  ctx.fillStyle = LIGHT_PAGE_FALLBACK;
  ctx.fillRect(0, 0, patchW, patchH);

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const cover = computeCoverRect(vw, vh, img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, cover.x - originX, cover.y - originY, cover.w, cover.h);
  }

  // Exact Light --veil gradient from assets/css/liquid.css mapped to viewport Y.
  const veil = ctx.createLinearGradient(0, -originY, 0, vh - originY);
  veil.addColorStop(0, 'rgba(226, 238, 250, 0)');
  veil.addColorStop(0.45, 'rgba(226, 238, 250, 0.14)');
  veil.addColorStop(1, 'rgba(223, 236, 249, 0.52)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, patchW, patchH);
}

function paintDarkWallpaperPatch(ctx, cachedCanvas, originX, originY, patchW, patchH, vw, vh) {
  ctx.fillStyle = DARK_PAGE_FALLBACK;
  ctx.fillRect(0, 0, patchW, patchH);

  if (cachedCanvas && cachedCanvas.width > 0 && cachedCanvas.height > 0) {
    ctx.drawImage(cachedCanvas, -originX, -originY, vw, vh);
  }
}

function parseRadius(value, w, h) {
  return value.endsWith('%') ? (Math.min(w, h) * parseFloat(value)) / 100 : parseFloat(value) || 0;
}

function mountCard(host, engineMod, getBackdrop, getUnderlay) {
  const engine = engineMod.getGlassEngine();
  if (!engine) return null;

  const { stepSpring, SPRINGS, clamp, DESIGN_UNIT } = engineMod;
  const canvas = document.createElement('canvas');
  canvas.className = 'liquid-glass-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 0;
  canvas.height = 0;
  canvas.style.cssText = 'position:absolute;max-width:none;pointer-events:none;width:0;height:0;';
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let useUnderlay = false;
  let anchor = null;

  function syncAnchorRect() {
    if (!anchor) return;
    const rect = host.getBoundingClientRect();
    anchor.style.left = `${rect.left}px`;
    anchor.style.top = `${rect.top}px`;
    anchor.style.width = `${rect.width}px`;
    anchor.style.height = `${rect.height}px`;
  }

  // Scroll containers like .profile (overflow-y: auto on desktop) cannot hold an overflowing shadow canvas
  // without spawning scrollbars and blank scroll space; re-check on resize as breakpoints flip overflow.
  function syncPlacement() {
    const cs = getComputedStyle(host);
    const wantUnderlay = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
    if (wantUnderlay === useUnderlay && (useUnderlay ? anchor?.isConnected : canvas.parentNode === host)) {
      syncAnchorRect();
      return;
    }
    useUnderlay = wantUnderlay;
    if (useUnderlay) {
      if (!anchor) {
        anchor = document.createElement('div');
        anchor.className = 'liquid-glass-anchor';
      }
      anchor.appendChild(canvas);
      getUnderlay().appendChild(anchor);
      syncAnchorRect();
    } else {
      // Prepend keeps p:last-child rules in .intro and .research-summary intact.
      host.prepend(canvas);
      if (anchor) {
        anchor.remove();
        anchor = null;
      }
    }
  }

  function isHostInViewport() {
    const r = host.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1440;
    return r.width > 0 && r.height > 0 && r.bottom > -200 && r.top < vh + 200 && r.right > -200 && r.left < vw + 200;
  }

  host.dataset.glassHost = '';
  syncPlacement();

  let w = 0;
  let h = 0;
  let baseRadius = 22;
  let corners;
  let hovered = false;
  let ready = false;
  let lastPaintKey = '';

  const hoverX = { x: 0, v: 0 };
  const hoverY = { x: 0, v: 0 };
  const growSpring = { x: 1, v: 0 };

  const wakeDirty = () => {
    syncAnchorRect();
    view.dirty = true;
    engine.wake();
  };

  const view = {
    canvas,
    ctx,
    dirty: true,
    repaint: false,
    visible: isHostInViewport(),
    button: false,
    pull: false,
    choices: false,
    grow: 1,
    step(dt, reducedMotion) {
      const previewing = host.classList.contains('publication') && Boolean(host.querySelector('.is-preview'));
      if (reducedMotion || previewing) {
        hoverX.x = hoverY.x = hoverX.v = hoverY.v = 0;
        growSpring.x = 1;
        growSpring.v = 0;
        view.grow = 1;
        return false;
      }
      const targetHover = hovered ? 1 : 0;
      const cap = 1 + (2 * CARD_SWELL.maxGrowPx) / Math.max(w, 1);
      const targetGrow = hovered ? Math.min(CARD_SWELL.hoverScale, cap) : 1;
      const m1 = stepSpring(hoverX, targetHover, SPRINGS.hoverX, dt);
      const m2 = stepSpring(hoverY, targetHover, SPRINGS.hoverY, dt);
      const m3 = stepSpring(growSpring, targetGrow, SPRINGS.press, dt);
      view.grow = growSpring.x;
      return m1 || m2 || m3;
    },
    lens(refresh) {
      if (refresh) {
        syncPlacement();
        w = host.offsetWidth;
        h = host.offsetHeight;
        syncAnchorRect();
        const cs = getComputedStyle(host);
        const tl = parseRadius(cs.borderTopLeftRadius, w, h);
        const tr = parseRadius(cs.borderTopRightRadius, w, h);
        const br = parseRadius(cs.borderBottomRightRadius, w, h);
        const bl = parseRadius(cs.borderBottomLeftRadius, w, h);
        baseRadius = tl >= Math.min(w, h) / 2 - 0.5 ? 999 : tl;
        corners = baseRadius < 999 && [tr, br, bl].some(r => Math.abs(r - tl) > 0.01)
          ? [tl, tr, br, bl]
          : undefined;
      }
      if (w < 2 || h < 2) return null;

      const dark = document.documentElement.dataset.theme === 'dark';
      const cfg = dark ? DARK_CARD_CONFIG : CARD_CONFIG;
      const { optics, swell } = cfg;

      const scaleNow = Math.max(0.5, growSpring.x);
      const wobblePx = Math.min(h * swell.hoverGrow, swell.maxGrowPx) / scaleNow;
      const hx = w / 2 + wobblePx * hoverX.x;
      const hy = h / 2 + wobblePx * hoverY.x;

      const unit = Math.max(1, h) / DESIGN_UNIT;
      const padX = Math.max(10, Math.ceil(hx - w / 2 + 4));
      const padTop = Math.max(12, Math.ceil(hy - h / 2 + 4));
      const shadowSoft = 34 * 0.6;
      const shadowOff = 22 * 0.5;
      const padBottom = Math.max(
        padTop,
        Math.min(72, Math.round(h * Math.max(0.28, ((shadowOff * 1.6 + shadowSoft * 1.5) / DESIGN_UNIT) + 0.08) + 4))
      );
      const canvasW = w + 2 * padX;
      const canvasH = h + padTop + padBottom;
      const bevelBase = DESIGN_UNIT * 0.42;
      const rScaled = baseRadius === 999 ? 999 : baseRadius * (hy / (h / 2));
      const cornersScaled = corners ? corners.map(r => r * (hy / (h / 2))) : undefined;
      const strength = Math.max(clamp(optics.light, 0, 3), 1e-4);
      const rect = host.getBoundingClientRect();

      return {
        left: useUnderlay ? -padX : -padX - host.clientLeft,
        top: useUnderlay ? -padTop : -padTop - host.clientTop,
        width: canvasW,
        height: canvasH,
        unit,
        cx: padX + w / 2,
        cy: padTop + h / 2,
        hx,
        hy,
        radius: rScaled,
        corners: cornersScaled,
        bodyX: 0,
        bevel: baseRadius === 999 ? bevelBase : Math.min(bevelBase, (rScaled / unit) * 1.2),
        band: baseRadius === 999 ? undefined : bevelBase * 0.35 * optics.bendDepth,
        shadow: (0.12 * 0.55 * optics.shadow) / strength,
        shadowSoftness: shadowSoft,
        shadowOffset: shadowOff,
        strength,
        tune: {
          rim: optics.rim,
          inner: optics.inner,
          mirror: optics.mirror,
          bendCurve: optics.bendCurve,
          bendDepth: optics.bendDepth,
          saturation: optics.saturation,
          frostEdge: optics.frostEdge
        },
        color: dark ? DARK_TINT_RGB : LIGHT_TINT_RGB,
        border: optics.borderColor,
        borderAlpha: optics.borderAlpha,
        borderWidth: optics.borderWidth,
        outline: optics.outlineAlpha > 0
          ? { color: optics.outlineColor, alpha: optics.outlineAlpha, width: optics.outlineWidth }
          : undefined,
        surface: dark ? DARK_SURFACE_RGB : LIGHT_SURFACE_RGB,
        edgeClear: 0.2,
        cursorLight: optics.cursorLight,
        pointerLight: cfg.pointerLight,
        reflection: {
          height: Math.max(1, h),
          live: false,
          paint(around, reach) {
            const box = host.getBoundingClientRect();
            const originX = box.left + (box.width - w) / 2 - padX;
            const originY = box.top + (box.height - h) / 2 - padTop;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const bg = getBackdrop(dark, vw, vh);
            around.save();
            around.translate(-reach, -reach);
            if (dark) {
              paintDarkWallpaperPatch(around, bg.source, originX - reach, originY - reach, canvasW + 2 * reach, canvasH + 2 * reach, vw, vh);
            } else {
              paintLightWallpaperPatch(around, bg.source, originX - reach, originY - reach, canvasW + 2 * reach, canvasH + 2 * reach, vw, vh);
            }
            around.restore();
          }
        },
        refraction: {
          paint(back) {
            const box = host.getBoundingClientRect();
            const originX = box.left + (box.width - w) / 2 - padX;
            const originY = box.top + (box.height - h) / 2 - padTop;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const bg = getBackdrop(dark, vw, vh);
            const key = `${dark ? 'd' : 'l'}:${Math.round(originX * 2)}:${Math.round(originY * 2)}:${canvasW}:${canvasH}:${vw}:${vh}:${bg.ready ? 1 : 0}`;
            if (key === lastPaintKey) return false;
            lastPaintKey = key;
            if (dark) {
              paintDarkWallpaperPatch(back, bg.source, originX, originY, canvasW, canvasH, vw, vh);
            } else {
              paintLightWallpaperPatch(back, bg.source, originX, originY, canvasW, canvasH, vw, vh);
            }
            return true;
          },
          refract: 44 * optics.refraction,
          magnify: optics.magnify,
          dispersion: optics.dispersion,
          blurCenter: 0.35,
          blurEdge: 2.2,
          frost: clamp(cfg.tint),
          blur: cfg.blur,
          blurMix: optics.frostMix,
          radial: optics.bendMode === 'radial' ? 0.065 * Math.max(0, optics.refraction) : undefined
        },
        screenX: rect.left + rect.width / 2,
        screenY: rect.top + rect.height / 2,
        scale: rect.width / Math.max(w, 1e-3)
      };
    },
    drawn() {
      canvas.hidden = false;
      if (!ready) {
        ready = true;
        host.dataset.glassReady = '';
      }
    },
    lost() {
      ready = false;
      delete host.dataset.glassReady;
      view.grow = 1;
    }
  };

  const onEnter = (e) => {
    if (e.pointerType !== 'mouse') return;
    hovered = true;
    wakeDirty();
  };
  const onLeave = () => {
    hovered = false;
    wakeDirty();
  };

  host.addEventListener('pointerenter', onEnter);
  host.addEventListener('pointerleave', onLeave);

  const io = new IntersectionObserver((entries) => {
    const last = entries[entries.length - 1];
    view.visible = last ? last.isIntersecting : isHostInViewport();
    if (view.visible) {
      if (lastPaintKey) canvas.hidden = false;
      wakeDirty();
    }
  }, { rootMargin: '200px 0px' });
  io.observe(host);

  const ro = new ResizeObserver(() => {
    syncPlacement();
    view.visible = isHostInViewport();
    if (!view.visible) {
      lastPaintKey = '';
      canvas.hidden = true;
    }
    wakeDirty();
  });
  ro.observe(host);

  engine.add(view);

  return {
    repaint() {
      syncAnchorRect();
      const vis = isHostInViewport();
      if (vis !== view.visible) {
        view.visible = vis;
        if (vis) {
          if (lastPaintKey) canvas.hidden = false;
          wakeDirty();
          return;
        }
      }
      if (!view.visible) return;
      view.repaint = true;
      engine.wake();
    },
    refresh() {
      lastPaintKey = '';
      syncPlacement();
      view.visible = isHostInViewport();
      if (!view.visible) canvas.hidden = true;
      wakeDirty();
    },
    destroy() {
      engine.remove(view);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      if (anchor) anchor.remove();
      else canvas.remove();
      delete host.dataset.glassReady;
      delete host.dataset.glassHost;
      host.style.scale = '';
    }
  };
}

// GlassTabs WebGL2 travel lens mounted onto .language-switch (exact 154x40 dimensions preserved).
function mountGlassTabs(container, engineMod) {
  const engine = engineMod.getGlassEngine();
  if (!engine || !container) return null;

  const { stepSpring, SPRINGS, clamp, lerp, paintAround, resolveSurface } = engineMod;
  const buttons = [...container.querySelectorAll('button')];
  if (buttons.length < 2) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'glass-tabs-lens';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 0;
  canvas.height = 0;
  canvas.hidden = true;
  canvas.style.cssText = 'position:absolute;z-index:30;max-width:none;pointer-events:none;';
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const prevTouchAction = container.style.touchAction;
  const prevUserSelect = container.style.userSelect;
  container.style.touchAction = 'pan-y';
  container.style.userSelect = 'none';
  container.style.userSelect = 'none';
  container.dataset.glassTabs = '';
  container.prepend(canvas);

  // Place highlight pill as a sibling of <button> so intro-language.js setting button.textContent never deletes it.
  const highlight = document.createElement('span');
  highlight.className = 'glass-tab-highlight';
  highlight.setAttribute('aria-hidden', 'true');
  highlight.dataset.glassHighlight = '';
  container.prepend(highlight);

  function syncHighlights() {
    const activeBtn = buttons.find(b => b.getAttribute('aria-pressed') === 'true') || buttons[0];
    if (!activeBtn) return;
    highlight.style.left = `${activeBtn.offsetLeft}px`;
    highlight.style.top = `${activeBtn.offsetTop}px`;
    highlight.style.width = `${activeBtn.offsetWidth}px`;
    highlight.style.height = `${activeBtn.offsetHeight}px`;
  }
  syncHighlights();

  const BASE_H = 80;
  const UNIT_SCALE = (BASE_H * 1.35) / 120;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let target = null;
  let active = false;
  let pressing = false;
  let pointerId = -1;
  let dragX = null;
  let moved = false;
  let startX = 0;
  let wasTraveling = false;
  let hlColor = [1, 1, 1];
  let surfColor = [1, 1, 1];
  let trackBg = [1, 1, 1];
  let activeTextColor = '#07192c';

  const sx = { x: 0, v: 0 };
  const sy = { x: 0, v: 0 };
  const sw = { x: 0, v: 0 };
  const sh = { x: 0, v: 0 };
  const lift = { x: 0, v: 0 };

  const snapTo = (rect) => {
    sx.x = rect.x;
    sy.x = rect.y;
    sw.x = rect.w;
    sh.x = rect.h;
    sx.v = sy.v = sw.v = sh.v = 0;
  };

  const measureItems = () => {
    const hostRect = container.getBoundingClientRect();
    return buttons.map(btn => {
      const r = btn.getBoundingClientRect();
      return {
        el: btn,
        x: r.left - hostRect.left + r.width / 2,
        y: r.top - hostRect.top + r.height / 2,
        w: r.width,
        h: r.height
      };
    });
  };

  const nearestItem = (px, items = measureItems()) => {
    let best = items[0];
    let bestDist = Infinity;
    for (const item of items) {
      const d = Math.abs(item.x - px);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  };

  const measureActive = () => {
    const btn = buttons.find(b => b.getAttribute('aria-pressed') === 'true') || buttons[0];
    const hostRect = container.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const surfRgb = engine.resolveColor(resolveSurface(container.parentElement));
    surfColor = [surfRgb[0], surfRgb[1], surfRgb[2]];
    const trackRgb = engine.resolveColor(getComputedStyle(container).backgroundColor);
    trackBg = [
      lerp(surfRgb[0], trackRgb[0], trackRgb[3]),
      lerp(surfRgb[1], trackRgb[1], trackRgb[3]),
      lerp(surfRgb[2], trackRgb[2], trackRgb[3])
    ];
    const hlRgb = engine.resolveColor(getComputedStyle(highlight).backgroundColor);
    hlColor = [
      lerp(trackBg[0], hlRgb[0], hlRgb[3]),
      lerp(trackBg[1], hlRgb[1], hlRgb[3]),
      lerp(trackBg[2], hlRgb[2], hlRgb[3])
    ];
    if (!active) activeTextColor = getComputedStyle(btn).color;
    return {
      x: r.left - hostRect.left + r.width / 2,
      y: r.top - hostRect.top + r.height / 2,
      w: r.width,
      h: r.height
    };
  };

  function paintLabels(back, front) {
    const hostRect = container.getBoundingClientRect();
    for (const btn of buttons) {
      const cs = getComputedStyle(btn);
      const r = btn.getBoundingClientRect();
      const text = btn.textContent.trim();
      if (!text) continue;
      for (const [c, col] of [[back, cs.color], [front, activeTextColor]]) {
        c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = col;
        c.fillText(text, r.left - hostRect.left + r.width / 2, r.top - hostRect.top + r.height / 2 + 0.5);
      }
    }
  }

  function settle() {
    active = false;
    lift.x = lift.v = 0;
    wasTraveling = false;
    if (target) snapTo(target);
    delete container.dataset.glassMoving;
    delete container.dataset.glassTraveling;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.hidden = true;
    view.dirty = false;
  }

  const view = {
    canvas,
    ctx,
    dirty: false,
    visible: true,
    step(dt, reduced) {
      if (!active || !target) return false;
      if (reduced) {
        settle();
        return false;
      }
      let goal = target;
      if (dragX !== null) {
        const items = measureItems();
        const xs = items.map(i => i.x);
        const clampedX = clamp(dragX, Math.min(...xs), Math.max(...xs));
        const near = nearestItem(clampedX, items);
        goal = { x: clampedX, y: near.y, w: near.w, h: near.h };
      }
      const spring = dragX !== null ? SPRINGS.drag : SPRINGS.slide;
      const m1 = stepSpring(sx, goal.x, spring, dt);
      const m2 = stepSpring(sy, goal.y, spring, dt);
      const m3 = stepSpring(sw, goal.w, spring, dt);
      const m4 = stepSpring(sh, goal.h, spring, dt);
      const traveling = dragX === null && Math.abs(sx.x - goal.x) > target.w * 0.06;
      if (wasTraveling && !traveling && !pressing) {
        engine.light(view, { brief: true });
      }
      wasTraveling = traveling;
      const lifted = pressing || traveling;
      if (lifted && 'glassMoving' in container.dataset) container.dataset.glassTraveling = '';
      else delete container.dataset.glassTraveling;
      const m5 = stepSpring(lift, lifted ? 1 : 0, SPRINGS.press, dt);
      const lit = engine.lit(view);
      if (!pressing && dragX === null && Math.abs(sx.x - goal.x) < 0.4 && Math.abs(lift.x) < 0.015 && Math.abs(lift.v) < 0.25 && !lit) {
        settle();
        return false;
      }
      const moving = m1 || m2 || m3 || m4 || m5;
      if (!moving && !pressing && !lit) settle();
      return moving || lit;
    },
    lens() {
      if (!active || !target) return null;
      const lRaw = clamp(lift.x, -0.12, 1.15);
      const l = clamp(lift.x);
      const rest = 1 - l;
      const padX = 16;
      const maxH = Math.max(target.h, sh.x);
      const padTop = Math.round(maxH * 0.3 + 6);
      const padBottom = Math.round(maxH * 1.1 + 8);
      const hostRect = container.getBoundingClientRect();
      const unit = sh.x / BASE_H;
      const hx = (sw.x / 2) * (1 + 0.12 * lRaw);
      const hy = (sh.x / 2) * (1 + 0.35 * lRaw);
      const bevel = lerp(BASE_H * 0.42, 62 * UNIT_SCALE, l);
      return {
        left: -padX,
        top: -padTop,
        width: container.offsetWidth + 2 * padX,
        height: container.offsetHeight + padTop + padBottom,
        unit,
        cx: padX + sx.x,
        cy: padTop + sy.x,
        hx,
        hy,
        radius: 999,
        bodyX: 0,
        bevel,
        shadow: 0.12 * lerp(0.55, 1, l),
        shadowSoftness: 34 * UNIT_SCALE * lerp(0.6, 1, l),
        shadowOffset: 22 * UNIT_SCALE * lerp(0.5, 1, l),
        strength: l,
        color: hlColor,
        surface: surfColor,
        edgeClear: 0,
        refraction: {
          paint(back, front) {
            back.translate(padX, padTop);
            front.translate(padX, padTop);
            paintLabels(back, front);
          },
          refract: lerp(6, 37, l) * UNIT_SCALE * lerp(0.06, 1, l),
          magnify: 0.12 * l,
          dispersion: 0.12 * l,
          blurCenter: lerp(0.35, 4, rest),
          blurEdge: lerp(2.2, 4, rest),
          frost: rest
        },
        cursorLight: true,
        pointerLight: true,
        reflection: {
          height: maxH,
          paint(around, reach) {
            paintAround(
              around,
              document.body,
              {
                left: hostRect.left - padX,
                top: hostRect.top - padTop,
                width: container.offsetWidth + 2 * padX,
                height: container.offsetHeight + padTop + padBottom
              },
              reach,
              {
                skip: el => el === canvas || el.hasAttribute('data-glass-skip'),
                onStale: () => {
                  view.dirty = true;
                  engine.wake();
                }
              }
            );
          }
        },
        screenX: hostRect.left + sx.x,
        screenY: hostRect.top + sy.x
      };
    },
    drawn() {
      if (active && !('glassMoving' in container.dataset)) {
        container.dataset.glassMoving = '';
        container.dataset.glassTraveling = '';
      }
    },
    lost() {
      pressing = false;
      pointerId = -1;
      dragX = null;
      settle();
    }
  };

  function updateTarget(animate) {
    syncHighlights();
    const prevColor = activeTextColor;
    const prev = target;
    const next = measureActive();
    if (!next) return;
    if (prev && Math.abs(next.x - prev.x) < 0.5 && Math.abs(next.w - prev.w) < 0.5) return;
    if (!animate || !prev || reducedMotion.matches) {
      target = next;
      if (active && !pressing) settle();
      return;
    }
    activeTextColor = prevColor;
    if (!active) {
      snapTo(prev);
      active = true;
      canvas.hidden = false;
    }
    target = next;
    engine.wake();
  }

  target = measureActive();

  const onMove = (e) => {
    if (e.pointerId !== pointerId) return;
    const relX = e.clientX - container.getBoundingClientRect().left;
    if (!moved && Math.abs(relX - startX) < 4) return;
    moved = true;
    dragX = relX;
    engine.wake();
  };

  let suppressClick = false;

  const onUp = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = -1;
    pressing = false;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (moved && dragX !== null && e.type === 'pointerup') {
      const hit = nearestItem(dragX);
      if (hit && hit.el.getAttribute('aria-pressed') !== 'true') hit.el.click();
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
    dragX = null;
    engine.wake();
  };

  const onDown = (e) => {
    if (e.button !== 0 || pointerId !== -1 || reducedMotion.matches) return;
    if (!target) target = measureActive();
    if (!target) return;
    pressing = true;
    pointerId = e.pointerId;
    moved = false;
    startX = e.clientX - container.getBoundingClientRect().left;
    if (!active) {
      snapTo(target);
      active = true;
      canvas.hidden = false;
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    engine.wake();
  };

  const onClickCapture = (e) => {
    if (!suppressClick || !e.isTrusted) return;
    suppressClick = false;
    e.stopPropagation();
    e.preventDefault();
  };
  const onDragStart = (e) => e.preventDefault();

  container.addEventListener('pointerdown', onDown);
  container.addEventListener('click', onClickCapture, true);
  container.addEventListener('dragstart', onDragStart);
  const mo = new MutationObserver(() => updateTarget(true));
  buttons.forEach(btn => mo.observe(btn, { attributes: true, attributeFilter: ['aria-pressed'] }));

  const ro = new ResizeObserver(() => {
    syncHighlights();
    if (!active) updateTarget(false);
  });
  ro.observe(container);

  const onThemeOrLangChange = () => {
    syncHighlights();
    const measured = measureActive();
    if (measured) target = measured;
    if (active) {
      view.dirty = true;
      engine.wake();
    }
  };
  document.addEventListener('site:languagechange', onThemeOrLangChange);
  const themeMo = new MutationObserver(onThemeOrLangChange);
  themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  engine.add(view);

  return {
    destroy() {
      engine.remove(view);
      mo.disconnect();
      ro.disconnect();
      themeMo.disconnect();
      document.removeEventListener('site:languagechange', onThemeOrLangChange);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('click', onClickCapture, true);
      container.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      container.style.touchAction = prevTouchAction;
      container.style.userSelect = prevUserSelect;
      canvas.remove();
      highlight.remove();
      delete container.dataset.glassTabs;
      delete container.dataset.glassMoving;
      delete container.dataset.glassTraveling;
    }
  };
}

// Lightweight horizontal drag-to-switch for .segmented controls when in Minimal mode
// so 【Minimal / Liquid】 and 【English / 中文】 can always be dragged left & right in both themes.
function bindMinimalSegmentedDrag(container) {
  if (!container) return;
  const buttons = [...container.querySelectorAll('button')];
  if (buttons.length < 2) return;
  let pid = -1;
  let startX = 0;
  let baseLeft = 0;
  let maxShift = 0;
  let lastDx = 0;
  let dragged = false;
  let suppress = false;

  container.style.touchAction = 'pan-y';
  container.style.userSelect = 'none';
  container.addEventListener('dragstart', e => e.preventDefault());
  container.addEventListener('click', e => {
    if (!suppress || !e.isTrusted) return;
    suppress = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  const onMove = (e) => {
    if (e.pointerId !== pid) return;
    const dx = e.clientX - startX;
    if (!dragged && Math.abs(dx) < 4) return;
    dragged = true;
    container.dataset.segDragging = '';
    const minDx = -baseLeft;
    const maxDx = maxShift - baseLeft;
    lastDx = Math.max(minDx, Math.min(maxDx, dx));
    container.style.setProperty('--seg-drag-x', `${lastDx.toFixed(1)}px`);
  };

  const onUp = (e) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (dragged && e.type === 'pointerup') {
      const rect = container.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const targetBtn = relX >= rect.width / 2 ? buttons[1] : buttons[0];
      if (targetBtn.getAttribute('aria-pressed') !== 'true') targetBtn.click();
      suppress = true;
      setTimeout(() => { suppress = false; }, 0);
    }
    delete container.dataset.segDragging;
    container.style.removeProperty('--seg-drag-x');
    dragged = false;
  };

  container.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pid !== -1 || container.hasAttribute('data-glass-tabs')) return;
    const activeIdx = buttons[1].getAttribute('aria-pressed') === 'true' ? 1 : 0;
    const w = container.clientWidth - 6;
    maxShift = Math.max(0, w / 2);
    baseLeft = activeIdx === 1 ? maxShift : 0;
    pid = e.pointerId;
    startX = e.clientX;
    lastDx = 0;
    dragged = false;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });
}

export function initLiquidGlassCards() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const root = document.documentElement;
  let activeCards = [];
  let activeTabs = [];
  let underlay = null;
  let sceneEl = null;
  let lightImg = null;
  let darkImg = null;
  let darkCache = null;
  let darkCacheKey = '';
  let enginePromise = null;
  let cardsMounted = false;
  let liquidUiMounted = false;
  let syncSeq = 0;
  let mountToken = 0;
  let batchRaf = 0;

  // Pre-rasterize the 4K starfield SVG + dark veil once per viewport size so 18 cards scroll at 120fps.
  function getDarkBackdropCanvas(vw, vh) {
    if (!darkImg || !darkImg.complete || darkImg.naturalWidth === 0) return null;
    const key = `${vw}x${vh}`;
    if (darkCache && darkCacheKey === key) return darkCache;
    darkCache ||= document.createElement('canvas');
    darkCache.width = Math.max(1, Math.round(vw));
    darkCache.height = Math.max(1, Math.round(vh));
    const c = darkCache.getContext('2d');
    if (!c) return null;
    c.fillStyle = DARK_PAGE_FALLBACK;
    c.fillRect(0, 0, darkCache.width, darkCache.height);
    // liquid-stars.svg has viewBox="0 0 3840 2160" + preserveAspectRatio="xMidYMid slice", matching object-fit: cover.
    c.drawImage(darkImg, 0, 0, darkCache.width, darkCache.height);
    const veil = c.createLinearGradient(0, 0, 0, darkCache.height);
    veil.addColorStop(0, 'rgba(5, 10, 20, 0.16)');
    veil.addColorStop(1, 'rgba(7, 14, 28, 0.28)');
    c.fillStyle = veil;
    c.fillRect(0, 0, darkCache.width, darkCache.height);
    darkCacheKey = key;
    return darkCache;
  }

  function getBackdrop(dark, vw, vh) {
    if (dark) {
      const source = getDarkBackdropCanvas(vw, vh);
      return { source, ready: Boolean(source) };
    }
    return {
      source: lightImg,
      ready: Boolean(lightImg && lightImg.complete && lightImg.naturalWidth > 0)
    };
  }

  function ensureSceneBackdrop() {
    if (!sceneEl || !sceneEl.isConnected) {
      // Real DOM wallpaper layer so SweepPage snapshots mountains/stars (::before is invisible to it).
      sceneEl = document.createElement('div');
      sceneEl.className = 'liquid-scene';
      sceneEl.setAttribute('aria-hidden', 'true');
      const veil = document.createElement('div');
      veil.className = 'liquid-scene-veil';
      sceneEl.append(veil);
      document.body.prepend(sceneEl);
      document.body.dataset.liquidScene = '';
    }
    const wantDark = root.dataset.theme === 'dark';
    const attachImg = (kind) => {
      if (kind === 'light' && !lightImg) {
        lightImg = document.createElement('img');
        lightImg.className = 'liquid-scene-img liquid-scene-light';
        lightImg.src = LIGHT_SCENE_SRC;
        lightImg.alt = '';
        sceneEl.prepend(lightImg);
        const onReady = () => activeCards.forEach(item => item.refresh());
        lightImg.addEventListener('load', onReady, { once: true });
        lightImg.decode?.().then(onReady).catch(() => { });
      } else if (kind === 'dark' && !darkImg) {
        darkImg = document.createElement('img');
        darkImg.className = 'liquid-scene-img liquid-scene-dark';
        darkImg.src = DARK_SCENE_SRC;
        darkImg.alt = '';
        sceneEl.prepend(darkImg);
        const onReady = () => {
          darkCacheKey = '';
          activeCards.forEach(item => item.refresh());
        };
        darkImg.addEventListener('load', onReady, { once: true });
        darkImg.decode?.().then(onReady).catch(() => { });
      }
    };
    // Decode only the active wallpaper immediately; warm the opposite wallpaper on idle so toggling never stutters.
    attachImg(wantDark ? 'dark' : 'light');
    (window.requestIdleCallback || (fn => setTimeout(fn, 300)))(() => {
      if (sceneEl && sceneEl.isConnected) attachImg(wantDark ? 'light' : 'dark');
    });
    return sceneEl;
  }

  function removeSceneBackdrop() {
    if (sceneEl) {
      sceneEl.remove();
      sceneEl = null;
      lightImg = null;
      darkImg = null;
      darkCache = null;
      darkCacheKey = '';
    }
    delete document.body.dataset.liquidScene;
  }

  function getUnderlay() {
    if (underlay && underlay.isConnected) return underlay;
    underlay = document.createElement('div');
    underlay.className = 'liquid-glass-underlay';
    underlay.setAttribute('aria-hidden', 'true');
    if (sceneEl && sceneEl.isConnected) sceneEl.after(underlay);
    else document.body.prepend(underlay);
    return underlay;
  }

  const onScroll = () => activeCards.forEach(item => item.repaint());
  const onResize = () => activeCards.forEach(item => item.refresh());

  function unmountCards() {
    mountToken++;
    if (batchRaf) {
      cancelAnimationFrame(batchRaf);
      batchRaf = 0;
    }
    if (!cardsMounted && !activeCards.length) return;
    cardsMounted = false;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('site:languagechange', onResize);
    activeCards.forEach(item => item.destroy());
    activeCards = [];
    if (underlay) {
      underlay.remove();
      underlay = null;
    }
  }

  function unmountLiquidUi() {
    if (!liquidUiMounted) return;
    liquidUiMounted = false;
    delete window.__liquidSweepTheme;
    delete window.__liquidIsSweeping;
    activeTabs.forEach(item => item.destroy());
    activeTabs = [];
    removeSceneBackdrop();
  }

  // Mount visible cards first, 2 per animation frame, so switching Minimal -> Liquid never drops frames.
  function mountCardsBatched(engineMod) {
    const token = ++mountToken;
    const hosts = [...document.querySelectorAll(TARGET_SELECTOR)];
    const vh = window.innerHeight || 900;
    hosts.sort((a, b) => {
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const aVis = ar.bottom > 0 && ar.top < vh ? 0 : 1;
      const bVis = br.bottom > 0 && br.top < vh ? 0 : 1;
      return aVis - bVis;
    });
    cardsMounted = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('site:languagechange', onResize);

    let idx = 0;
    const step = () => {
      batchRaf = 0;
      if (token !== mountToken || !isLiquid(root)) return;
      const end = Math.min(hosts.length, idx + 3);
      for (; idx < end; idx++) {
        const mounted = mountCard(hosts[idx], engineMod, getBackdrop, getUnderlay);
        if (mounted) activeCards.push(mounted);
      }
      if (idx < hosts.length) batchRaf = requestAnimationFrame(step);
    };
    step();
  }

  async function sync() {
    const seq = ++syncSeq;
    const wantLiquid = isLiquid(root);

    if (!wantLiquid) {
      unmountCards();
      unmountLiquidUi();
      return;
    }

    // Keep the 420ms Minimal -> Liquid view transition stutter-free; WebGL2 mounts right after it settles.
    if (window.__appearanceTransitioning) return;

    ensureSceneBackdrop();

    // Reuse all 18 mounted card instances synchronously across Light <-> Dark toggles so off-screen
    // canvases hide immediately and visible cards repaint on the very next animation frame.
    if (cardsMounted && liquidUiMounted) {
      activeCards.forEach(item => item.refresh());
      return;
    }

    try {
      enginePromise ||= import('./liquid-glass-engine.js?v=20261216-7');
      const engineMod = await enginePromise;
      if (seq !== syncSeq || !isLiquid(root) || window.__appearanceTransitioning) return;

      if (!liquidUiMounted) {
        liquidUiMounted = true;
        window.__liquidIsSweeping = () => engineMod.isSweeping();
        window.__liquidSweepTheme = (button, work, change) => {
          if (engineMod.isSweeping()) engineMod.finishActiveSweep();
          return engineMod.sweepPage({
            ...engineMod.sweepFrom(button, SWEEP_CONFIG.from),
            tune: {
              run: SWEEP_CONFIG.run,
              tight: SWEEP_CONFIG.tight,
              curve: SWEEP_CONFIG.curve,
              alpha: SWEEP_CONFIG.alpha,
              swell: SWEEP_CONFIG.swell,
              wave: {
                anticipation: 0.16,
                travel: 1.35,
                rimFade: 1.35,
                hairlineFade: 0.9,
                particleLife: 1.35
              }
            },
            work,
            change
          });
        };
        activeTabs = [...document.querySelectorAll('.appearance-switch, .language-switch')]
          .map(el => mountGlassTabs(el, engineMod))
          .filter(Boolean);
      }

      if (!cardsMounted && engineMod.getGlassEngine()) {
        mountCardsBatched(engineMod);
      } else if (cardsMounted) {
        activeCards.forEach(item => item.refresh());
      }
    } catch {
      // Fall back silently to liquid.css when WebGL2 or module load is unavailable.
    }
  }

  const mo = new MutationObserver(sync);
  mo.observe(root, { attributes: true, attributeFilter: ['data-style', 'data-theme'] });
  document.addEventListener('site:appearance-settled', sync);

  // Pre-warm the engine module during idle time so switching to Liquid never stalls on fetch/parse.
  const prewarm = () => {
    (window.requestIdleCallback || (fn => setTimeout(fn, 600)))(() => {
      enginePromise ||= import('./liquid-glass-engine.js?v=20261216-7').catch(() => null);
    });
  };

  const bindSegDrags = () => {
    document.querySelectorAll('.appearance-switch, .language-switch').forEach(bindMinimalSegmentedDrag);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bindSegDrags(); sync(); prewarm(); }, { once: true });
  } else {
    bindSegDrags();
    sync();
    prewarm();
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initLiquidGlassCards();
}
