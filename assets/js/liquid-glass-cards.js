// WebGL2 Liquid Glass cards for Liquid Light theme (large content modules only).
// Powered by the standalone WebGL2 engine extracted from @thegw/liquidglass-vue (MIT).

const TARGET_SELECTOR = '.profile, .intro, .research-summary, #research .entry, #projects .entry';
const SCENE_SRC = '/images/themes/liquid-mountains.webp';
const PAGE_FALLBACK = '#dce8f5';
const SURFACE_RGB = [220 / 255, 232 / 255, 245 / 255];

export const CARD_CONFIG = Object.freeze({
  material: 'clear',
  tint: 0.00,
  blur: 2.0,
  optics: Object.freeze({
    bendMode: 'edge',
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
  // Tuned hover swell (~1/3 of upstream 6px max) with press light & press scale completely disabled.
  swell: Object.freeze({
    hoverScale: 1.012,
    hoverGrow: 0.024,
    maxGrowPx: 2
  }),
  pointerLight: false
});

export function isLiquidLight(root = document.documentElement) {
  return root.dataset.style === 'liquid' && root.dataset.theme !== 'dark';
}

export function computeCoverRect(vw, vh, iw, ih) {
  const scale = Math.max(vw / iw, vh / ih);
  const w = iw * scale;
  const h = ih * scale;
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

function paintWallpaperPatch(ctx, img, originX, originY, patchW, patchH, vw, vh) {
  ctx.fillStyle = PAGE_FALLBACK;
  ctx.fillRect(0, 0, patchW, patchH);

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const cover = computeCoverRect(vw, vh, img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, cover.x - originX, cover.y - originY, cover.w, cover.h);
  }

  // Exact --veil gradient from assets/css/liquid.css mapped to viewport Y.
  const veil = ctx.createLinearGradient(0, -originY, 0, vh - originY);
  veil.addColorStop(0, 'rgba(226, 238, 250, 0)');
  veil.addColorStop(0.45, 'rgba(226, 238, 250, 0.14)');
  veil.addColorStop(1, 'rgba(223, 236, 249, 0.52)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, patchW, patchH);
}

function parseRadius(value, w, h) {
  return value.endsWith('%') ? (Math.min(w, h) * parseFloat(value)) / 100 : parseFloat(value) || 0;
}

function mountCard(host, engineMod, getWallpaper) {
  const engine = engineMod.getGlassEngine();
  if (!engine) return null;

  const { stepSpring, SPRINGS, clamp, DESIGN_UNIT } = engineMod;
  const { optics, swell } = CARD_CONFIG;
  const canvas = document.createElement('canvas');
  canvas.className = 'liquid-glass-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  host.dataset.glassHost = '';
  // Prepend keeps p:last-child rules in .intro and .research-summary intact.
  host.prepend(canvas);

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
    view.dirty = true;
    engine.wake();
  };

  const view = {
    canvas,
    ctx,
    dirty: true,
    repaint: false,
    visible: false,
    button: false,
    pull: false,
    choices: false,
    grow: 1,
    step(dt, reducedMotion) {
      if (reducedMotion) {
        hoverX.x = hoverY.x = hoverX.v = hoverY.v = 0;
        growSpring.x = 1;
        growSpring.v = 0;
        view.grow = 1;
        return false;
      }
      const targetHover = hovered ? 1 : 0;
      const cap = 1 + (2 * swell.maxGrowPx) / Math.max(w, 1);
      const targetGrow = hovered ? Math.min(swell.hoverScale, cap) : 1;
      const m1 = stepSpring(hoverX, targetHover, SPRINGS.hoverX, dt);
      const m2 = stepSpring(hoverY, targetHover, SPRINGS.hoverY, dt);
      const m3 = stepSpring(growSpring, targetGrow, SPRINGS.press, dt);
      view.grow = growSpring.x;
      return m1 || m2 || m3;
    },
    lens(refresh) {
      if (refresh) {
        w = host.offsetWidth;
        h = host.offsetHeight;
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

      const scaleNow = Math.max(0.5, growSpring.x);
      // Cap hover wobble in px so tall cards (.profile) stay as subtle as compact cards.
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
        Math.round(h * Math.max(0.28, ((shadowOff * 1.6 + shadowSoft * 1.5) / DESIGN_UNIT) + 0.08) + 4)
      );
      const canvasW = w + 2 * padX;
      const canvasH = h + padTop + padBottom;
      const bevelBase = DESIGN_UNIT * 0.42;
      const rScaled = baseRadius === 999 ? 999 : baseRadius * (hy / (h / 2));
      const cornersScaled = corners ? corners.map(r => r * (hy / (h / 2))) : undefined;
      const strength = Math.max(clamp(optics.light, 0, 3), 1e-4);
      const rect = host.getBoundingClientRect();

      return {
        left: -padX - host.clientLeft,
        top: -padTop - host.clientTop,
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
        color: [1, 1, 1],
        border: optics.borderColor,
        borderAlpha: optics.borderAlpha,
        borderWidth: optics.borderWidth,
        surface: SURFACE_RGB,
        edgeClear: 0.2,
        cursorLight: optics.cursorLight,
        pointerLight: CARD_CONFIG.pointerLight,
        reflection: {
          height: Math.max(1, h),
          live: false,
          paint(around, reach) {
            const box = host.getBoundingClientRect();
            const originX = box.left + (box.width - w) / 2 - padX;
            const originY = box.top + (box.height - h) / 2 - padTop;
            around.save();
            around.translate(-reach, -reach);
            paintWallpaperPatch(
              around,
              getWallpaper(),
              originX - reach,
              originY - reach,
              canvasW + 2 * reach,
              canvasH + 2 * reach,
              window.innerWidth,
              window.innerHeight
            );
            around.restore();
          }
        },
        refraction: {
          paint(back) {
            const img = getWallpaper();
            const box = host.getBoundingClientRect();
            const originX = box.left + (box.width - w) / 2 - padX;
            const originY = box.top + (box.height - h) / 2 - padTop;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const key = `${Math.round(originX * 2)}:${Math.round(originY * 2)}:${canvasW}:${canvasH}:${vw}:${vh}:${img?.complete ? 1 : 0}`;
            if (key === lastPaintKey) return false;
            lastPaintKey = key;
            paintWallpaperPatch(back, img, originX, originY, canvasW, canvasH, vw, vh);
            return true;
          },
          refract: 44 * optics.refraction,
          magnify: optics.magnify,
          dispersion: optics.dispersion,
          blurCenter: 0.35,
          blurEdge: 2.2,
          frost: clamp(CARD_CONFIG.tint),
          blur: CARD_CONFIG.blur,
          blurMix: optics.frostMix
        },
        screenX: rect.left + rect.width / 2,
        screenY: rect.top + rect.height / 2,
        scale: rect.width / Math.max(w, 1e-3)
      };
    },
    drawn() {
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

  const io = new IntersectionObserver(([entry]) => {
    view.visible = entry.isIntersecting;
    wakeDirty();
  });
  io.observe(host);

  const ro = new ResizeObserver(wakeDirty);
  ro.observe(host);

  engine.add(view);

  return {
    repaint() {
      if (!view.visible) return;
      view.repaint = true;
      engine.wake();
    },
    refresh() {
      lastPaintKey = '';
      wakeDirty();
    },
    destroy() {
      engine.remove(view);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      canvas.remove();
      delete host.dataset.glassReady;
      delete host.dataset.glassHost;
      host.style.scale = '';
    }
  };
}

export function initLiquidGlassCards() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const root = document.documentElement;
  let active = [];
  let enginePromise = null;
  let wallpaper = null;
  let mounted = false;
  let mountSeq = 0;

  function loadWallpaper() {
    if (wallpaper) return wallpaper;
    const img = new Image();
    img.src = SCENE_SRC;
    const onReady = () => active.forEach(item => item.refresh());
    img.addEventListener('load', onReady, { once: true });
    img.decode?.().then(onReady).catch(() => {});
    wallpaper = img;
    return img;
  }

  const onScroll = () => active.forEach(item => item.repaint());
  const onResize = () => active.forEach(item => item.refresh());

  function unmountAll() {
    if (!mounted) return;
    mounted = false;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('site:languagechange', onResize);
    active.forEach(item => item.destroy());
    active = [];
  }

  async function mountAll() {
    if (mounted) return;
    const seq = ++mountSeq;
    loadWallpaper();
    try {
      enginePromise ||= import('./liquid-glass-engine.js');
      const engineMod = await enginePromise;
      if (seq !== mountSeq || !isLiquidLight(root) || mounted) return;
      if (!engineMod.getGlassEngine()) return;

      const hosts = [...document.querySelectorAll(TARGET_SELECTOR)];
      active = hosts.map(host => mountCard(host, engineMod, () => wallpaper)).filter(Boolean);
      if (!active.length) return;
      mounted = true;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      document.addEventListener('site:languagechange', onResize);
    } catch {
      // Fall back silently to liquid.css backdrop-filter when WebGL2 or module load is unavailable.
    }
  }

  function sync() {
    if (isLiquidLight(root)) {
      mountAll();
    } else {
      mountSeq++;
      unmountAll();
    }
  }

  const mo = new MutationObserver(sync);
  mo.observe(root, { attributes: true, attributeFilter: ['data-style', 'data-theme'] });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync, { once: true });
  } else {
    sync();
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initLiquidGlassCards();
}
