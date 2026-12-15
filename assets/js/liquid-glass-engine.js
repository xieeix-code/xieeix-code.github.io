// Standalone WebGL2 Liquid Glass renderer extracted from @thegw/liquidglass-vue@0.5.3 (MIT License).
// Source: https://github.com/TuDouPn/LiquidGlass-Vue (framework-agnostic engine slice, zero Vue runtime).
function vt(e, t, { omega: a, zeta: s }, o) {
  const n = e.x - t;
  if (s > 0.9995) {
    const r = e.v + a * n, l = Math.exp(-a * o);
    e.x = t + (n + r * o) * l, e.v = (e.v - a * r * o) * l;
  } else {
    const r = a * Math.sqrt(1 - s * s), l = (e.v + s * a * n) / r, c = Math.exp(-s * a * o), h = Math.cos(r * o), g = Math.sin(r * o), k = (n * h + l * g) * c;
    e.x = t + k, e.v = c * r * (l * h - n * g) - s * a * k;
  }
  const i = Math.max(1, Math.abs(t)), u = Math.abs(e.x - t) < 5e-4 * i && Math.abs(e.v) < 5e-3 * i;
  return u && (e.x = t, e.v = 0), !u;
}
const rs = {
  /** One press, at the centre of the light. Presses that land before the last has faded add up, to `stack` presses at most. */
  amount: 3.55,
  stack: 3,
  /**
   * A choice made inside an open surface: this much of a press, and a light of its own size. It
   * is a wide, soft light around the choice (`selectReach` at first, `selectSpread` more as it
   * fades, both × the control's height) and it leaves as the surface starts back in.
   */
  select: 0.45,
  selectReach: 1.6,
  selectSpread: 1.2,
  /** A choice's light is gone once the surface is this far back in (0–1 of the way open; higher = it leaves sooner). */
  selectLeave: 0.5,
  /** The light's reach at first, and how much further it spreads as it fades (both × the control's height). */
  reach: 1.65,
  spread: 3,
  /** It stays for at least this long (seconds), comes up at `riseSpeed`, fades at `fadeSpeed` and spreads at `spreadSpeed` (springs: higher = faster). */
  hold: 0.2,
  riseSpeed: 60,
  fadeSpeed: 5.5,
  spreadSpeed: 5,
  /**
   * The press that opens a surface: its light grows with the surface until it covers it whole
   * (its reach ends at `cover` × the surface's diagonal). It lets go once the surface is this
   * far open (0–1) and fades at `coverFadeSpeed`: a flash, not a wash.
   */
  cover: 0.9,
  coverUntil: 0.1,
  coverFadeSpeed: 10,
  /** How much of the light spills past an open surface's edge (0 = none). */
  halo: 0.35
}, sa = {
  /**
   * How much of a neighbour shows on the rim's line (1 at most: the line is the rim light's own,
   * as thin as the one that leans towards the cursor), and in the band that begins inside it.
   */
  line: 1,
  band: 0.7,
  /**
   * How deep that band goes: this × the glass's shorter half (or its reach, on taller glass).
   * The rim's edge looks `reach` far; the look shortens with depth and ends here, so a
   * neighbour's picture fills the band where it is near and thins out where the rim turns
   * away from it: a crescent on a round glass.
   */
  depth: 0.58,
  /** How fast the picture fades from the rim inwards, an exponent (1 = evenly, higher = it keeps closer to the rim). */
  fall: 1,
  /** How soft the picture is: the patch each point gathers, × the reach (0 = a sharp mirror). */
  soft: 1,
  /** How much more than its plain difference from the surface a neighbour counts. */
  gain: 1.8,
  /** How much a darker neighbour dims the rim (× the above; 0 = not at all). */
  dim: 0.65,
  /**
   * Glass that lies on a picture (a photo, a coloured block) mirrors what differs from that
   * picture, not from the page: what is under it shows through and is no neighbour, so the tint
   * covers the glass to its edge. The picture counts from this much difference from the page's
   * surface (0–1; below it, it is a neighbour's colour reaching in), and in full from `underFull`.
   */
  under: 0.08,
  underFull: 0.24,
  /** How far the rim's edge looks: this × the glass's height, between `reachMin` and `reachMax` px. */
  reach: 0.55,
  reachMin: 24,
  reachMax: 96,
  /** What a point gathers along its look: shares from its near part, from further out and from its far end. */
  near: 0.25,
  mid: 0.35,
  far: 0.4,
  /** The rim light's far side: its brightness (× the lit side's), and how much of the surroundings' colour it takes (0 = always white). */
  bounce: 0.6,
  tint: 1,
  /**
   * A new picture of the surroundings does not take the old one's place at once: the rim goes
   * over to it in this long (ms), slowly out of the old colours and slowly into the new ones, as
   * a breath (0 = at once). The two pictures are mixed into the one the glass reads, a few
   * thousand texels: the glass itself reads no more than before. A picture that shows what the
   * last one showed starts nothing.
   */
  fade: 600
}, js = { ...rs, reach: 0.7, spread: 0.7, riseSpeed: 24, coverUntil: 0.5 }, Au = { hold: 0.05, riseSpeed: 90, fadeSpeed: 11, spreadSpeed: 10 }, Hn = { ...rs, stack: 3.5, hold: 0.5 }, Fu = { ...js, stack: Hn.stack, hold: Hn.hold }, ko = {
  /** How white the glass is under the pointer at full light (0–1): on a light page, and on a dark one. */
  strength: 0.3,
  strengthDark: 0.16,
  /** How much of the full light a press brings. */
  press: 1,
  /** The light's radius: `size ×` the glass's longer side, between `sizeMin` and `sizeMax` px. */
  size: 0.9,
  sizeMin: 36,
  sizeMax: 180,
  /** A press comes up in about `rise` seconds, overshooting a little (`riseBounce`: 0 = none), and sinks back in `fade` seconds, without bounce. */
  rise: 0.24,
  riseBounce: 0.2,
  fade: 0.42
}, Ca = {
  press: { omega: 16, zeta: 0.6 },
  hoverX: { omega: 17, zeta: 0.42 },
  hoverY: { omega: 12, zeta: 0.34 },
  /** A droplet separating from the body: slow, one small overshoot. */
  dropletOut: { omega: 5, zeta: 0.72 },
  /** The droplet melting back in (pointer leaves or presses). */
  dropletIn: { omega: 13, zeta: 0.7 },
  /** A row of droplets budding off (BUD): the body pulling back, a droplet on its way out, and all of it going back in. */
  budBody: { omega: 9, zeta: 0.6 },
  budOut: { omega: 10.8, zeta: 0.75 },
  budIn: { omega: 31.46, zeta: 1 },
  /** A lens sliding to the newly selected option. */
  slide: { omega: 14, zeta: 0.75 },
  /** A dragged lens following the finger. */
  drag: { omega: 40, zeta: 0.999 }
}, $a = {
  /**
   * Glass whose longer side is at most this (px) is small: it follows the pointer from the point
   * it was pressed at. Larger glass moves only once the pointer is past its edge, by how far past.
   */
  smallUntil: 72,
  /** The furthest the pull moves small glass, px: `smallReach + smallReachPerPx × its longer side`. */
  smallReach: 4,
  smallReachPerPx: 0.15,
  /** The same for larger glass, `reachMax` at most. */
  reach: 3,
  reachPerPx: 0.04,
  reachMax: 10,
  /** How fast the band stiffens: 0.55 is a scroll view's. */
  resistance: 0.55,
  /** Following the pointer takes `follow + followPerPx × the longer side` seconds, without bounce (larger glass is heavier). */
  follow: 0.18,
  followPerPx: 5e-4,
  /** Let go: back to rest in about `release` seconds, overshooting like gel (`releaseBounce`: 0 = none, towards 1 = more). */
  release: 0.5,
  releaseBounce: 0.42,
  /**
   * The stretch along one axis: `stretch × the pull ÷ the glass's size that way`, plus
   * `stretchPerSpeed ×` the pull's own speed and `stretchPerDrift ×` the speed the glass's place
   * on the page moves at (px/s). Small glass stretches by `smallStretchMax` at most, larger by
   * `stretchMax`. Across, the glass thins by the square root of the stretch.
   */
  stretch: 0.5,
  stretchPerSpeed: 7e-5,
  stretchPerDrift: 5e-5,
  smallStretchMax: 0.2,
  stretchMax: 0.12,
  /** The drift speed is smoothed in at this rate while held, and dies out at `driftOut` (per second). */
  driftIn: 12,
  driftOut: 10
}, No = {
  on: !0,
  /**
   * How soft the bridge is: `reach ×` the shorter glass's height, between `reachMin` and
   * `reachMax` px. Two glasses begin to melt once the gap between them is under this (it eases in
   * until the gap is half of it), and join into one once the gap is under half of it.
   */
  reach: 1.2,
  reachMin: 2,
  reachMax: 6,
  /**
   * How much of the light of a press on one glass runs on into a glass it has melted into, once
   * the bridge between them has some body (0 = none: each keeps its own light; 1 = all of it, as
   * one body). Short of that, the light crosses only where the two meet.
   */
  light: 0.07,
  /** That light fades as it goes into the other glass, as a reflection would: it is down to a third this far from where the two meet (× that glass's half height). */
  lightFade: 1
};
function Zi(e) {
  return Math.min(Math.max(No.reach * e, No.reachMin), Math.max(No.reachMin, No.reachMax));
}
const So = {
  /**
   * The body has pulled back for this long (seconds) before the first droplet shows. The others
   * follow it together, `lead` later, each of them `stagger` after the one before: the first is
   * out and free of the body while the rest are still a small cluster at its end.
   */
  wait: 0.117,
  lead: 0.05,
  stagger: 0.02,
  /** Where the others start from: this share of the way from the first droplet's place to their own (0 = all out of the first, 1 = each in its place). */
  from: 0.5,
  /** A droplet's size as it comes out (× its own). It is full size this far along its way (0–1), each one after the first that much later. */
  seed: 0.35,
  grown: 0.55,
  grownStep: 0.05,
  /** The furthest a droplet swings past its place (× its way there). The canvas keeps room for it. */
  overshoot: 0.06,
  /** The bridge between a droplet and what it buds from: its softness at most, × the glass's height at rest. */
  softness: 0.26
}, is = /* @__PURE__ */ new WeakSet(), hs = {
  /** The stretch (Select, Dropdown Menu): 2.12 × as fast opening (in place by 250 ms), 1.12 × closing (gone by 200 ms). */
  stretch: { open: 2.12, close: 1.12 },
  /** The morph (Popover, Dropdown Menu `over`): the way down included, in place by 250 ms; back in by 200 ms. */
  morph: { open: 3.4, close: 2.08 },
  /** The growing menu (Menu): MENU.open and MENU.close in place of Glass HQ's 0.42 and 0.32. */
  menu: { open: 0.4, close: 0.27 }
};
let nr = "default";
const qn = /* @__PURE__ */ new Set(), Jm = () => nr;
function eg(e) {
  nr = e, typeof document < "u" && (e === "quick" ? document.documentElement.dataset.glassTempo = "quick" : delete document.documentElement.dataset.glassTempo), qn.forEach((t) => t());
}
function Lu(e) {
  return qn.add(e), () => {
    qn.delete(e);
  };
}
const Qi = (e) => e ?? nr, Ji = `[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;
function Zs(e, t, a = 0.55) {
  return t > 0 ? Math.sign(e) * t * (1 - 1 / (Math.abs(e) * a / t + 1)) : 0;
}
const Pu = {
  /** How heavy the two halves are. Heavier glass is thrown less by a jolt and swings back slower. */
  weight: 6,
  /** The panel opening: speed, and damping (below 1 it overshoots as it lands). */
  openSpeed: 11,
  openDamping: 1,
  /** Closing replays the opening backwards, at closeSpeed / openSpeed × its pace (equal = the same pace). */
  closeSpeed: 26,
  /** The panel lets go of the trigger once it is this far open (0–1). */
  detachAt: 0.1,
  /** How fast the neck thins once it lets go (lower = a slower snap). */
  snapSpeed: 5.6,
  /** Bridge softness in px at full strength, and how far the panel leans back towards the trigger. */
  neckSoftness: 50,
  neckPull: 11,
  /** The jolt when the neck snaps: its strength, how fast it swings, how soon it dies out (higher = sooner). */
  kick: 6,
  recoilSpeed: 4,
  recoilDamping: 1,
  /** How far each half is thrown by a jolt, and how far the trigger sags while attached (px). */
  triggerJolt: 0,
  panelJolt: 0,
  triggerSag: 6,
  /** The list: how far open the panel is when the first option appears (0–1), the delay between options and each one's fade (seconds). */
  itemsAt: 0.85,
  itemsGap: 0.06,
  itemsFade: 0.22,
  /**
   * Small controls only: a single icon, or a label of about five letters (up to roughly twice as
   * wide as they are tall). The bridge is as wide as the whole control there, so it gets its own
   * softness in px (in place of neckSoftness), a fade of that softness towards the control's far
   * edge (0–1, and how far in it recovers, × the height) and a neck no thinner than this × the
   * height, at first and once it has gathered. Wider controls keep the values above.
   */
  smallNeckSoftness: 14,
  smallEdgeFade: 1,
  smallEdgeReach: 0.5,
  smallNeck: 0.6,
  smallNeckWide: 1.2
}, It = {
  /** The side that grows the most: its speed, and damping (below 1 it lands past the surface and comes back). */
  openSpeed: 30,
  openDamping: 1,
  /** The other side follows on a slower spring with more bounce. */
  crossSpeed: 16,
  crossDamping: 0.58,
  /**
   * While the first side runs ahead of the other, the glass is this much thinner across (× how
   * far ahead, 0–1); as the other catches up and passes it, as much wider.
   */
  pinch: 0,
  /** Corners, frost and the content's focus follow at this speed, without a bounce. */
  calmSpeed: 12,
  /** Closing replays the opening backwards, at this × its pace. */
  closePace: 1.7,
  /** The control's label is gone once the surface is this far out (0–1). */
  labelOut: 0.02,
  /** The content fades in with the calm follow, and is fully visible once that is this far (0–1). */
  contentFade: 0.75,
  /** How soft the label gets as it goes, and the content as it starts (a blur, CSS px). */
  labelBlur: 0,
  contentBlur: 5.5,
  /** How much of the surface's growth the content takes: 1 = it is as small as the glass is, 0 = full size from the start, only cut to the glass. */
  zoom: 1,
  /** How the surface starts, in the control's middle: 0 = a circle as tall as the control, 1 = the control's own box. */
  seed: 1,
  /** It stays round all the way until the calm follow is this far (0–1); its own corners come after. */
  cornersFrom: 0.3,
  /**
   * Its weight. At the press the control is thrown down (`kick`: how hard; `throw`: how far a
   * throw of 1 carries it, CSS px) and swings back at `swingSpeed`, dying out by `swingDamping`
   * (below 1 it swings to and fro). Heavier glass is thrown less and swings slower.
   */
  weight: 8,
  kick: 8,
  swingSpeed: 17.5,
  swingDamping: 0.6,
  throw: 80,
  /** The surface comes out this long after the press (seconds): the control is thrown first. */
  openDelay: 0.1,
  /**
   * The surface's way into place: as it grows it is carried up to `drop` CSS px above its place
   * (negative: below), and comes down `dropDelay` seconds after the press on a soft spring
   * (`dropSpeed`; `dropDamping` 1 = no bounce). 0 px = it grows where it is.
   */
  drop: 60,
  dropDelay: 0.2,
  dropSpeed: 9,
  dropDamping: 1,
  /** Asked to close, the surface stays as it is this long (seconds) before it goes back in. */
  closeDelay: 0,
  /**
   * `closeSoft: 1`: closing is a motion of its own (`0`: the opening played backwards). The
   * surface goes back into the control on one spring with no bounce (`closeSpeed`), slowing as it
   * lands, and the control stays still: it is not thrown, does not swell and does not light up. The content
   * does not wait for the glass: it is gone `closeFade` seconds after the close begins. A choice's
   * light comes into the control with the surface and narrows to `closeGlowReach` (× the control's
   * height) as it does, so it does not flood the control. `closeKick`:
   * with the opening played backwards, how much of the throw the control takes once the surface
   * is back in (× `kick`; 0 = it stays still).
   */
  closeSoft: 1,
  closeSpeed: 14,
  closeFade: 0.12,
  closeGlowReach: 1,
  /** The control's own glass (clear, lit) gives way to the card's between these two points of the calm follow (0–1). */
  frostFrom: 0,
  frostTo: 0.05
}, la = {
  /**
   * The pace of the opening, a spring's period in seconds (`open`) and its bounce: what lies on
   * the glass follows it (the label, the content, the frost, the corners). 0.94 settles in about
   * 0.59 s, as Popover's shape does.
   */
  open: 0.94,
  openBounce: 0.18,
  /** Closing: one spring for everything. 0.56 settles in about 0.42 s, as Popover's closing does. */
  close: 0.56,
  closeBounce: 0.1,
  /**
   * The shape, opening, along the way to the menu: the edge that leads (`reach`, a period in
   * seconds, and how far past the menu it lands, `reachBounce`) and the size (`size`,
   * `sizeBounce`). The size is there first and the edge lands past its place, so the whole body
   * is thrown past the menu and comes back.
   */
  reach: 0.43,
  reachBounce: 0.47,
  size: 0.33,
  sizeBounce: 0,
  /** The same across it: slower, and only a little past the menu. */
  reachAcross: 0.54,
  reachAcrossBounce: 0.28,
  sizeAcross: 0.58,
  sizeAcrossBounce: 0.2,
  /**
   * On the way the corners stay round: no tighter than `round` × the shape's shorter side (0.5: a
   * pill), until the pace is `roundFrom` of the way (0–1), easing to the menu's own corners by `roundUntil`.
   */
  round: 0.5,
  roundFrom: 0.55,
  roundUntil: 0.85,
  /** The control's label goes between these two points of the way (0–1), softening by `labelBlur` CSS px. */
  labelFrom: 0.01,
  labelTo: 0.12,
  labelBlur: 3,
  /** The menu's content shows between these two points, coming out of a blur of `contentBlur` CSS px (0 = none: the cheapest). */
  contentFrom: 0.3,
  contentTo: 0.7,
  /** Closing, the content does not wait for the glass: it is gone this long (seconds) after the close begins. */
  closeFade: 0.12,
  contentBlur: 8,
  /**
   * The content shows larger than it is by `contentZoom` (0.2: a fifth), from the edge by the
   * control, and is its own size by the end of the way; it starts to settle `contentZoomFrom` of the way along.
   */
  contentZoom: 0.22,
  contentZoomFrom: 0.45,
  /** The control's glass (clear, lit) gives way to the card's between these two points. */
  frostFrom: 0,
  frostTo: 0.3
}, ze = (e, t, a) => e + (t - e) * a, K = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), ea = (e, t, a) => {
  const s = K((a - e) / (t - e));
  return s * s * (3 - 2 * s);
}, Oo = (e, t, a) => [ze(e[0], t[0], a), ze(e[1], t[1], a), ze(e[2], t[2], a)], Qs = (e) => `rgb(${Math.round(e[0] * 255)} ${Math.round(e[1] * 255)} ${Math.round(e[2] * 255)})`, $u = (e) => !!e && e !== "transparent" && !/rgba\(.*,\s*0\)$/.test(e) && !/\/\s*0\)$/.test(e);
function Wo(e) {
  for (let t = e; t; t = t.parentElement) {
    const a = getComputedStyle(t).backgroundColor;
    if ($u(a)) return a;
  }
  return getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "black" : "white";
}
const gs = 120, Fr = ["uDrops[0]", "uDrops[1]", "uDrops[2]", "uDrops[3]"], Bu = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`, zu = `#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`, Iu = `#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir, uRoom;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform vec3 uIridescence;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  // (uRoom: what the canvas keeps at its sides and top for the glass alone. The shadow ends before it.)
  float border = min(min(px.x - uRoom.x, px.y - uRoom.y), min(uSize.x - px.x - uRoom.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  // Opposite faces of the bevel catch cool and warm colours. A white glint sits just outside
  // the coloured band, falling away as the bevel turns away from the light.
  if (uIridescence.x > 0.0 && dist > -9.0 * uCssPx) {
    vec2 lamp = normalize(mix(uIridescence.yz, lightDir, uLightMix * 0.38));
    float incidence = dot(dir, lamp);
    float flank = smoothstep(-0.72, 0.72, dot(dir, vec2(-lamp.y, lamp.x)));
    float arc = smoothstep(0.18, 0.95, abs(incidence));
    float rimPx = max(-dist, 0.0) / uCssPx;
    vec3 cool = mix(vec3(0.20, 0.86, 1.0), vec3(0.60, 0.53, 1.0), flank);
    vec3 warm = mix(vec3(1.0, 0.87, 0.35), vec3(1.0, 0.64, 0.39), flank);
    vec3 spectrum = mix(warm, cool, smoothstep(-0.4, 0.4, incidence));
    float fringe = smoothstep(0.25, 1.8, rimPx) * (1.0 - smoothstep(2.6, 8.5, rimPx));
    glass = mix(glass, spectrum, uIridescence.x * fringe * (0.06 + 0.94 * arc));
    float glint = (1.0 - smoothstep(0.15, 1.45, abs(rimPx - 0.65))) * pow(abs(incidence), 9.0);
    glass = mix(glass, vec3(1.0), glint * uIridescence.x * 0.78);
  }
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;
function Ou() {
  const e = document.createElement("canvas"), t = e.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1, depth: !1, stencil: !1 });
  if (!t) return null;
  const a = (d, y) => {
    const B = t.createShader(d);
    return B ? (t.shaderSource(B, y), t.compileShader(B), B) : null;
  }, s = a(t.VERTEX_SHADER, Bu), o = a(t.FRAGMENT_SHADER, Iu), n = t.createProgram();
  if (!s || !o || !n) return null;
  if (t.attachShader(n, s), t.attachShader(n, o), t.linkProgram(n), !t.getProgramParameter(n, t.LINK_STATUS)) {
    for (const d of [s, o]) t.getShaderParameter(d, t.COMPILE_STATUS) || console.warn("[liquid-glass] shader failed to compile", t.getShaderInfoLog(d));
    return null;
  }
  t.useProgram(n), t.bindBuffer(t.ARRAY_BUFFER, t.createBuffer()), t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), t.STATIC_DRAW);
  const i = t.getAttribLocation(n, "a");
  t.enableVertexAttribArray(i), t.vertexAttribPointer(i, 2, t.FLOAT, !1, 0, 0);
  const u = () => {
    const d = document.createElement("canvas");
    return { canvas: d, ctx: d.getContext("2d") };
  }, r = (d) => {
    t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, d ? t.LINEAR_MIPMAP_LINEAR : t.LINEAR);
  }, l = (d) => {
    const y = t.createTexture();
    return t.bindTexture(t.TEXTURE_2D, y), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, new Uint8Array(4)), r(d), d && t.generateMipmap(t.TEXTURE_2D), y;
  }, c = u(), h = (d, y, B, D) => d.tex && d.w === y && d.h === B ? (t.bindTexture(t.TEXTURE_2D, d.tex), !1) : (d.tex && t.deleteTexture(d.tex), d.tex = t.createTexture(), t.bindTexture(t.TEXTURE_2D, d.tex), r(D), t.texStorage2D(t.TEXTURE_2D, D ? Math.floor(Math.log2(Math.max(y, B))) + 1 : 1, t.RGBA8, y, B), d.w = y, d.h = B, !0), g = (d, y, B, D) => {
    const te = y.width, P = y.height;
    if (h(d, te, P, B) && (D = null), D && c.ctx) {
      const T = Math.min(te, Math.max(c.canvas.width, D.w)), $ = Math.min(P, Math.max(c.canvas.height, D.h));
      (c.canvas.width !== T || c.canvas.height !== $) && (c.canvas.width = T, c.canvas.height = $), D = { x: Math.min(D.x, te - T), y: Math.min(D.y, P - $), w: T, h: $ };
      const q = c.ctx;
      q.globalCompositeOperation = "copy", q.imageSmoothingEnabled = !1, q.drawImage(y, D.x, D.y, D.w, D.h, 0, 0, D.w, D.h), t.texSubImage2D(t.TEXTURE_2D, 0, D.x, P - D.y - D.h, t.RGBA, t.UNSIGNED_BYTE, c.canvas);
    } else
      D = null, t.texSubImage2D(t.TEXTURE_2D, 0, 0, 0, t.RGBA, t.UNSIGNED_BYTE, y);
    return B && t.generateMipmap(t.TEXTURE_2D), D ?? null;
  }, k = u(), w = u();
  if (!k.ctx || !w.ctx) return null;
  const x = 12, M = /* @__PURE__ */ new Map();
  let v = 0;
  const R = (d, y) => {
    const B = u();
    return B.canvas.width = d, B.canvas.height = y, B;
  }, S = (d, y, B, D) => {
    const te = `${d}x${y}|${B}x${D}`;
    let P = M.get(te);
    if (!P) {
      if (M.size >= x) {
        let T = "", $ = 1 / 0;
        for (const [ae, he] of M) he.used < $ && ([T, $] = [ae, he.used]);
        const q = M.get(T);
        for (const ae of q ? [q.back, q.front] : []) ae && (ae.canvas.width = ae.canvas.height = 0);
        M.delete(T);
      }
      M.set(te, P = { back: R(d, y), front: null, used: 0 });
    }
    return B && !P.front && (P.front = R(B, D)), P.used = ++v, P;
  }, f = { most: 2 }, b = (d, y) => {
    const B = d.refraction;
    if (!B || d.blob?.material || K(B.blurMix ?? 1) < 1) return 0;
    const D = Math.max(0, B.blur ?? 0) * Math.min(1, Math.max(0.05, d.tune?.frostEdge ?? 1)) * y;
    return D > 0 ? K(Math.floor(Math.log2(D * 0.8) - 0.5), 0, f.most) : 0;
  }, m = /* @__PURE__ */ new Map(), p = u();
  if (!p.ctx) return null;
  const E = [], C = /* @__PURE__ */ new Map(), F = 0.5, X = /* @__PURE__ */ new Set(), z = 0.25, _ = 2, Q = document.createElement("canvas"), le = Q.getContext("2d", { willReadFrequently: !0 }), V = (d) => {
    if (!le) return null;
    const y = Math.max(1, Math.round(d.width * z)), B = Math.max(1, Math.round(d.height * z));
    return (Q.width < y || Q.height < B) && (Q.width = Math.max(Q.width, y), Q.height = Math.max(Q.height, B)), le.globalCompositeOperation = "copy", le.imageSmoothingQuality = "high", le.drawImage(d, 0, 0, d.width, d.height, 0, 0, y, B), le.getImageData(0, 0, y, B).data;
  }, se = (d, y) => {
    if (d.length !== y.length) return !0;
    for (let B = 0; B < d.length; B++) if (Math.abs(d[B] - y[B]) > _) return !0;
    return !1;
  };
  let oe;
  const W = () => {
    if (oe !== void 0) return oe;
    oe = null;
    const d = a(t.FRAGMENT_SHADER, zu), y = t.createProgram(), B = t.createFramebuffer();
    return !d || !y || !B || (t.attachShader(y, s), t.attachShader(y, d), t.bindAttribLocation(y, i, "a"), t.linkProgram(y), !t.getProgramParameter(y, t.LINK_STATUS)) ? null : (t.useProgram(y), t.uniform1i(t.getUniformLocation(y, "uWas"), 4), t.uniform1i(t.getUniformLocation(y, "uNext"), 5), t.useProgram(n), oe = { program: y, at: t.getUniformLocation(y, "uMix"), fbo: B, sure: !1 });
  }, I = (d) => {
    [d.pic, d.next] = [d.next, d.pic], d.since = 0;
  }, Me = (d, y, B, D) => {
    const te = W();
    if (!te) return I(d);
    if (t.activeTexture(t.TEXTURE4), t.bindTexture(t.TEXTURE_2D, d.was.tex), t.activeTexture(t.TEXTURE5), t.bindTexture(t.TEXTURE_2D, d.next.tex), t.activeTexture(t.TEXTURE2), h(d.pic, d.w, d.h, !0), t.bindFramebuffer(t.FRAMEBUFFER, te.fbo), t.framebufferTexture2D(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, d.pic.tex, 0), !te.sure && (te.sure = !0, t.checkFramebufferStatus(t.FRAMEBUFFER) !== t.FRAMEBUFFER_COMPLETE))
      return t.bindFramebuffer(t.FRAMEBUFFER, null), oe = null, I(d);
    t.viewport(0, 0, d.w, d.h), t.useProgram(te.program), t.uniform4f(te.at, d.dx, d.dy, y, 0), t.drawArrays(t.TRIANGLES, 0, 3), t.bindFramebuffer(t.FRAMEBUFFER, null), t.useProgram(n), t.viewport(0, 0, B, D), t.generateMipmap(t.TEXTURE_2D);
  }, pe = 400, J = 2e3;
  let j = !1, Ce = !1;
  const Xe = { back: l(!0), front: l(!1) };
  t.activeTexture(t.TEXTURE3), t.bindTexture(t.TEXTURE_2D, Xe.front), t.activeTexture(t.TEXTURE0);
  const Tt = 120, Ve = { reach: 48, after: 600 };
  t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, !0), t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), t.uniform1i(t.getUniformLocation(n, "uBack"), 0), t.uniform1i(t.getUniformLocation(n, "uFront"), 1), t.uniform1i(t.getUniformLocation(n, "uAround"), 2);
  const et = { area: 15e4, sigma: 5, texel: 2.5, most: 3 };
  t.uniform1i(t.getUniformLocation(n, "uFrostPic"), 3);
  const tt = t.getUniformLocation(n, "uFrostPass");
  let Ut = 0;
  const Se = { tex: null, fbo: null, w: 0, h: 0, broken: !1 }, ft = (d, y) => {
    if (Se.broken) return !1;
    if (Se.tex && Se.w >= d && Se.h >= y) return !0;
    const B = Math.max(Se.w, d), D = Math.max(Se.h, y);
    return Se.tex && t.deleteTexture(Se.tex), Se.tex = t.createTexture(), t.activeTexture(t.TEXTURE3), t.bindTexture(t.TEXTURE_2D, Se.tex), r(!1), t.texStorage2D(t.TEXTURE_2D, 1, t.RGBA8, B, D), Se.fbo ??= t.createFramebuffer(), t.bindFramebuffer(t.FRAMEBUFFER, Se.fbo), t.framebufferTexture2D(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, Se.tex, 0), Se.broken = t.checkFramebufferStatus(t.FRAMEBUFFER) !== t.FRAMEBUFFER_COMPLETE, t.bindFramebuffer(t.FRAMEBUFFER, null), Se.w = B, Se.h = D, !Se.broken;
  }, Te = /* @__PURE__ */ new Map(), Oe = (d) => (Te.has(d) || Te.set(d, t.getUniformLocation(n, d)), Te.get(d) ?? null), wt = [], ut = [], ce = [], L = (d, y, B, D, te) => {
    ut.push(d), ce.push(B === void 0 ? 1 : D === void 0 ? 2 : te === void 0 ? 3 : 4), wt.push(y, B ?? 0, D ?? 0, te ?? 0);
  }, de = /* @__PURE__ */ new Map(), G = () => {
    for (let d = 0; d < ut.length; d++) {
      const y = d * 4, B = wt[y], D = wt[y + 1], te = wt[y + 2], P = wt[y + 3];
      let T = de.get(ut[d]);
      if (T && T[0] === B && T[1] === D && T[2] === te && T[3] === P) continue;
      T ? [T[0], T[1], T[2], T[3]] = [B, D, te, P] : de.set(ut[d], T = [B, D, te, P]);
      const $ = Oe(ut[d]);
      ce[d] === 1 ? t.uniform1f($, B) : ce[d] === 2 ? t.uniform2f($, B, D) : ce[d] === 3 ? t.uniform3f($, B, D, te) : t.uniform4f($, B, D, te, P);
    }
  }, it = /* @__PURE__ */ new WeakMap(), je = /* @__PURE__ */ new Set(), Ge = window.matchMedia("(prefers-reduced-motion: reduce)");
  let $t = !1;
  const st = document.createElement("canvas");
  st.width = st.height = 1;
  const Bt = st.getContext("2d", { willReadFrequently: !0 }), va = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i, oa = /* @__PURE__ */ new Map(), Ye = (d) => {
    if (!Bt) return [1, 1, 1, 1];
    const y = va.test(d) && !/currentcolor/i.test(d), B = y ? oa.get(d) : void 0;
    if (B) return [B[0], B[1], B[2], B[3]];
    const D = document.createElement("span");
    D.style.color = d, document.body.appendChild(D);
    const te = getComputedStyle(D).color;
    D.remove(), Bt.clearRect(0, 0, 1, 1), Bt.fillStyle = te, Bt.fillRect(0, 0, 1, 1);
    const [P, T, $, q] = Bt.getImageData(0, 0, 1, 1).data;
    return y && (oa.size > 400 && oa.clear(), oa.set(d, [P / 255, T / 255, $ / 255, q / 255])), [P / 255, T / 255, $ / 255, q / 255];
  }, Ze = { x: 0, y: 0, active: !1, moved: !1, mix: 0 }, nt = { x: 0, y: 0, over: null, id: -1 }, Pt = /* @__PURE__ */ new Map();
  let zt = !1;
  const dt = (d) => d.canvas.parentElement, Ht = (d) => !!d.blob && Math.abs(nt.x - (d.sx - d.bodyX + d.blob.x)) <= d.blob.hx && Math.abs(nt.y - (d.sy + d.blob.y)) <= d.blob.hy, pa = (d, y) => {
    if ((Math.abs(nt.x - y.sx) > y.hx || Math.abs(nt.y - y.sy) > y.hy) && !Ht(y)) return !1;
    if (y.free) return !0;
    const B = dt(d);
    return !!B && nt.over instanceof Node && B.contains(nt.over) && !B.matches(':disabled, [data-disabled], [aria-disabled="true"]');
  }, ie = (d) => {
    const y = dt(d);
    for (const [B, D] of Pt) {
      const te = dt(B);
      if (B !== d && !D.free && B.visible && y && te && te !== y && y.contains(te) && pa(B, D)) return !1;
    }
    return !0;
  }, re = (d, y, B) => {
    const D = Pt.get(d);
    if (!D) return !1;
    const te = D.press || D.key, P = te ? ko.press : 0;
    if (B) {
      const T = D.glow.x !== P;
      return D.glow.x = P, D.glow.v = 0, T;
    }
    return vt(D.glow, P, te ? { omega: 2 * Math.PI / Math.max(ko.rise, 0.01), zeta: K(1 - ko.riseBounce, 0.05, 1) } : { omega: 2 * Math.PI / Math.max(ko.fade, 0.01), zeta: 1 }, y);
  }, xe = ":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])", we = /* @__PURE__ */ new Map(), Qe = (d, y = !1) => {
    if (y) return { ...Qe(d), ...Au };
    if (d <= 0) return rs;
    if (d >= 1) return js;
    const B = { ...rs };
    for (const D of Object.keys(B)) B[D] = ze(rs[D], js[D], d);
    return B;
  }, ge = (d, y, B, D, te, P = !1, T = !1) => {
    const $ = dt(d);
    if (!$) return null;
    let q = we.get(d);
    q || we.set(d, q = { glow: { x: 0, v: 0 }, spread: { x: 0, v: 0 }, x: 0, y: 0, hold: 0, level: 0, small: 0, height: 0, by: -1, key: !1, choice: !1, halo: !1, brief: !1 });
    const ae = $.getBoundingClientRect();
    q.glow.x < 0.08 && (q.spread.x = q.spread.v = 0), q.x = y === void 0 ? 0 : K(y - (ae.left + ae.width / 2), -ae.width / 2, ae.width / 2), q.y = B === void 0 ? 0 : K(B - (ae.top + ae.height / 2), -ae.height / 2, ae.height / 2), q.choice = !!D, q.halo = P, q.brief = T, q.height = (D ?? te ?? $).offsetHeight, q.small = D ? 0 : 1 - ea(2, 2.4, (te ?? $).offsetWidth / Math.max(q.height, 1));
    const he = Qe(q.small, q.brief);
    return q.level = Math.min(Math.max(q.glow.x, 0) + (D ? he.select : 1), he.stack), q.hold = he.hold, Le(), q;
  }, ke = (d, y, B) => {
    const D = we.get(d);
    if (!D) return !1;
    if (B) {
      const ae = D.glow.x !== 0;
      return D.glow.x = D.glow.v = D.spread.x = D.spread.v = D.hold = 0, ae;
    }
    const te = D.by !== -1 || D.key || D.hold > 0, P = D.hold > 0;
    D.hold = Math.max(0, D.hold - y);
    const T = Qe(D.small, D.brief), $ = vt(D.glow, te ? D.level : 0, { omega: te ? T.riseSpeed : T.fadeSpeed, zeta: 1 }, y), q = vt(D.spread, te || D.glow.x > 4e-3 ? 1 : 0, { omega: T.spreadSpeed, zeta: 1 }, y);
    return P || $ || q && D.glow.x > 4e-3;
  }, Ae = (d) => {
    const y = we.get(d);
    if (!y || y.glow.x <= 4e-3) return;
    const B = Qe(y.small, y.brief), D = Math.max(0.5, d.grow ?? 1), te = K(y.spread.x), P = y.choice ? B.selectReach + B.selectSpread * te : B.reach + B.spread * te;
    return { x: y.x / D, y: y.y / D, r: y.height * P, amount: Math.max(0, y.glow.x) * B.amount, blob: 1, halo: y.halo ? { around: "body", amount: B.halo } : void 0 };
  }, Be = /* @__PURE__ */ new Map(), $e = (d) => {
    let y = Be.get(d);
    return y || Be.set(d, y = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, by: null, driftX: 0, driftY: 0, own: null, moved: "", scaled: "" }), y;
  }, bt = (d, y) => {
    const B = d.getBoundingClientRect();
    return { x: B.left + B.width / 2 - y.x.x, y: B.top + B.height / 2 - y.y.x };
  }, yt = (d, y) => {
    y.by = null, d.held = !1;
  }, Wt = (d, y, B) => {
    const D = Be.get(d);
    if (!D && d.grow === void 0) return !1;
    const te = dt(d);
    if (!te) return !1;
    const P = D ?? $e(d);
    P.by && d.pull !== !0 && yt(d, P);
    let T = 1, $ = 1, q = !1;
    if (B)
      P.x.x = P.x.v = P.y.x = P.y.v = P.driftX = P.driftY = 0;
    else if (P.by || P.x.x !== 0 || P.y.x !== 0 || P.x.v !== 0 || P.y.v !== 0 || P.driftX !== 0 || P.driftY !== 0) {
      const We = Math.max(te.offsetWidth, 1), ot = Math.max(te.offsetHeight, 1), ct = Math.max(We, ot), Mt = ct <= $a.smallUntil;
      let kt = 0, xt = 0;
      const qe = P.by;
      if (qe) {
        const Ct = bt(te, P), _t = Mt ? qe.nowX - qe.x - (Ct.x - qe.cx) : qe.nowX - K(qe.nowX, Ct.x - We / 2, Ct.x + We / 2), za = Mt ? qe.nowY - qe.y - (Ct.y - qe.cy) : qe.nowY - K(qe.nowY, Ct.y - ot / 2, Ct.y + ot / 2), so = Mt ? $a.smallReach + $a.smallReachPerPx * ct : Math.min($a.reachMax, $a.reach + $a.reachPerPx * ct);
        kt = Zs(_t, so, $a.resistance), xt = Zs(za, so, $a.resistance), y > 0 && (P.driftX += ((Ct.x - qe.lastX) / y - P.driftX) * Math.min(1, y * $a.driftIn), P.driftY += ((Ct.y - qe.lastY) / y - P.driftY) * Math.min(1, y * $a.driftIn)), qe.lastX = Ct.x, qe.lastY = Ct.y;
      } else
        P.driftX = Math.abs(P.driftX) < 1 ? 0 : P.driftX * Math.exp(-y * $a.driftOut), P.driftY = Math.abs(P.driftY) < 1 ? 0 : P.driftY * Math.exp(-y * $a.driftOut);
      const Rt = qe ? { omega: 2 * Math.PI / ($a.follow + $a.followPerPx * qe.size), zeta: 1 } : { omega: 2 * Math.PI / $a.release, zeta: 1 - $a.releaseBounce }, ua = vt(P.x, kt, Rt, y), Yt = vt(P.y, xt, Rt, y), da = Mt ? $a.smallStretchMax : $a.stretchMax, Kt = (Ct, _t, za) => Math.min(da, $a.stretch * Math.abs(Ct.x) / _t + $a.stretchPerSpeed * Math.abs(Ct.v) + $a.stretchPerDrift * Math.abs(za)), ha = Kt(P.x, We, P.driftX), ka = Kt(P.y, ot, P.driftY);
      T = (1 + ha) / Math.sqrt(1 + ka), $ = (1 + ka) / Math.sqrt(1 + ha), q = !!qe || ua || Yt || P.driftX !== 0 || P.driftY !== 0;
    }
    const ae = Math.abs(P.x.x) > 0.01 || Math.abs(P.y.x) > 0.01, he = `${P.x.x.toFixed(3)}px`, fe = `${P.y.x.toFixed(3)}px`, N = ae ? P.own ? `calc(${P.own[0]} + ${he}) calc(${P.own[1] ?? "0px"} + ${fe})` : `${he} ${fe}` : "", me = d.grow ?? 1, Re = Math.abs(T - 1) < 1e-4 && Math.abs($ - 1) < 1e-4, Ie = Re ? me === 1 ? "" : me.toFixed(4) : `${(me * T).toFixed(5)} ${(me * $).toFixed(5)}`;
    (N !== P.moved || Ie !== P.scaled) && (q = !0), N !== P.moved && (te.style.translate = P.moved = N), Ie !== P.scaled && (te.style.scale = P.scaled = Ie);
    const Et = d.pulled ?? (d.pulled = { x: 0, y: 0, sx: 1, sy: 1 });
    return Et.x = ae ? P.x.x : 0, Et.y = ae ? P.y.x : 0, Et.sx = Re ? 1 : T, Et.sy = Re ? 1 : $, q;
  }, ba = (d) => {
    const y = Ze.x - d.screenX, B = Ze.y - d.screenY, D = Math.hypot(y, B), te = d.cursorLight ? Ze.mix : 0;
    return { aim: te > 0 && D > 0.5 ? Math.round(Math.atan2(B, y) * (360 / Math.PI)) * Math.PI / 360 : -Math.PI / 2, mix: te };
  }, ya = (d, y) => {
    const B = y.pointerLight !== !1 ? K(d.glow.x) : 0;
    if (B <= 0) return null;
    const D = 0.2126 * y.surface[0] + 0.7152 * y.surface[1] + 0.0722 * y.surface[2], te = d.onBlob && d.blob ? Math.max(d.blob.hx, d.blob.hy) : Math.max(y.hx, y.hy), P = K(ko.size * 2 * te, ko.sizeMin, Math.max(ko.sizeMin, ko.sizeMax));
    return [d.x, d.y, P, B * K(ze(ko.strengthDark, ko.strength, ea(0.25, 0.6, D)))];
  }, xa = 4, Ea = Array.from(
    { length: xa },
    (d, y) => ["uNear", "uNearShape", "uNearTint", "uNearLine", "uNearLook", "uNearShade", "uNearMirror", "uNearGlow", "uNearLight"].map((B) => `${B}[${y}]`)
  ), qt = Array.from({ length: xa }, (d, y) => `uNearPair[${y}]`), ma = Ea[0].length * 4 + 2, Za = (d) => d.refraction ? d.strength * Math.max(0, d.tune?.mirror ?? 1) * K((1 - d.refraction.frost) / 0.4) : 0, Qa = (d) => {
    const y = d.reflection ? K(d.reflection.height * sa.reach, sa.reachMin, Math.max(sa.reachMin, sa.reachMax)) : 0;
    return { deep: Math.max(0.01, sa.depth) * Math.max(1, Math.min(d.hx, d.hy, y || 1 / 0)), reach: Za(d) > 0 && d.reflection ? y : 0, soft: Math.max(0, sa.soft) * y };
  }, Na = /* @__PURE__ */ new Map();
  let ho = /* @__PURE__ */ new Set(), Ga = !1;
  const Ft = (d, y) => {
    const B = dt(d);
    if (!B || !y || y.width < 2 || y.height < 2) return null;
    const D = y.scale && y.scale > 0 ? y.scale : 1, te = Math.max(0, Math.min(y.radius, y.hx - 0.5, y.hy - 0.5)), P = y.refraction ? (y.band ?? 0) * y.unit : 0;
    return {
      v: d,
      m: y,
      host: B,
      g: D,
      sx: y.screenX,
      sy: y.screenY,
      x: y.screenX + y.bodyX * D,
      y: y.screenY,
      hx: Math.max(y.hx, 0.5 * y.unit) * D,
      hy: Math.max(y.hy, 0.5 * y.unit) * D,
      r: te * D,
      fr: Math.min(Math.max(te, P), Math.max(0, Math.min(y.hx, y.hy) - 0.5)) * D,
      rest: gs * y.unit * D,
      du: y.unit * D
    };
  }, La = (d) => Number.parseInt(getComputedStyle(d).zIndex) || 0, O = (d, y, B, D, te) => {
    const P = 1 / d.du, T = y.m, $ = T.refraction, q = T.border ? Math.max(0, T.borderWidth ?? 1) : 0, ae = T.border ?? T.color;
    te.push((y.x - d.sx) * P, (y.y - d.sy) * P, y.hx * P, y.hy * P), te.push(y.r * P, y.fr * P, Math.max(B * P, 1e-3), Math.max(T.bevel, 2) * y.du * P), te.push(T.color[0], T.color[1], T.color[2], $ ? K($.frost) : 0), te.push(ae[0], ae[1], ae[2], q > 0 ? K(T.borderAlpha ?? 1) : 0), te.push(($?.refract ?? 0) * y.du * P, $ ? 1 : 0, q * y.g * P, ba(T).aim), te.push(T.shadow * T.strength, T.shadowSoftness * y.du * P, T.shadowOffset * y.du * P, y.du * P);
    const he = Qa(T), fe = Za(d.m);
    te.push(he.deep * y.g * P, he.reach * y.g * P, he.soft * y.g * P, fe > 0 ? Za(T) / fe : 0);
    const N = T.glow ?? Ae(y.v);
    N ? te.push((y.sx + N.x * y.g - d.sx) * P, (y.sy + N.y * y.g - d.sy) * P, N.r * y.g * P, Math.max(0, N.amount)) : te.push(0, 0, 1, 0);
    const me = Pt.get(y.v), Re = me ? ya(me, T) : null;
    Re ? te.push((y.sx + Re[0] * y.g - d.sx) * P, (y.sy + Re[1] * y.g - d.sy) * P, Re[2] * y.g * P, Re[3]) : te.push(0, 0, 1, 0);
    const [Ie, Et] = [La(d.host), La(y.host)];
    te.push((Ie !== Et ? Et > Ie : d.host.compareDocumentPosition(y.host) & Node.DOCUMENT_POSITION_FOLLOWING) ? 1 : 0, D);
  }, Z = (d) => {
    const y = [], B = /* @__PURE__ */ new Set();
    for (const T of je) {
      if (T.button !== !0 || !T.visible) continue;
      B.add(T);
      let $ = d.get(T);
      $ === void 0 && d.set(T, $ = T.lens(!1));
      const q = Ft(T, $);
      q && y.push(q);
    }
    ho = B;
    const D = /* @__PURE__ */ new Set(), te = /* @__PURE__ */ new Set(), P = /* @__PURE__ */ new Set();
    for (const T of y) {
      const $ = [];
      for (const N of y) {
        if (N === T || T.host.contains(N.host) || N.host.contains(T.host)) continue;
        const me = Zi(Math.min(T.rest, N.rest));
        if (me <= 0) continue;
        const Re = Math.max(Math.abs(N.x - T.x) - T.hx - N.hx, Math.abs(N.y - T.y) - T.hy - N.hy), Ie = me * (1 - ea(0.5, 1, Re / me));
        Ie > 0.05 && $.push({ b: N, gap: Re, k: Ie, join: (1 - ea(me / 4, me / 2, Re)) * K(No.light) });
      }
      $.sort((N, me) => N.gap - me.gap);
      const q = [], ae = [];
      for (const { b: N, k: me, join: Re } of $.slice(0, xa))
        O(T, N, me, Re, q), ae.push(N.host);
      const he = Na.get(T.v);
      ((he?.length ?? 0) !== q.length || q.some((N, me) => N !== he[me])) && D.add(T.v), q.length ? (Na.set(T.v, q), P.add(T.v)) : Na.delete(T.v);
      const fe = T.v.near ?? [];
      (fe.length !== ae.length || ae.some((N) => !fe.includes(N))) && (T.v.near = ae.length ? ae : void 0, te.add(T.v));
    }
    for (const T of [...Na.keys()])
      P.has(T) || (Na.delete(T), D.add(T));
    return { changed: D, regrouped: te };
  }, ee = { grain: 32, most: 0.85 }, ne = (d, y, B, D, te, P) => {
    const T = y.refraction;
    if (!T?.part || P || (T.blur ?? 0) > 0 || (T.radial ?? 0) > 0 || T.bezel && T.bezel.depth > 0 || T.magnify <= -1 || y.blob || y.droplet && y.droplet.r > 0 || y.droplets?.length || d.button === !0 && No.on && Na.get(d)?.length) return null;
    const $ = y.unit, q = T.magnify >= 0 ? 1 : 1 / (1 + T.magnify), ae = Math.max(y.hx, $ / 2) + 2, he = Math.max(y.hy, $ / 2) + 2, fe = Math.abs(T.refract) * (1 + 0.35 * Math.abs(T.dispersion)) * $, N = Math.max(T.blurCenter, T.blurEdge) + Math.log2(Math.max($ * B / 2.27, 1e-3)), me = 2 ** (Math.ceil(Math.max(N, 0)) + 2) + 4, Re = (ct, Mt, kt) => {
      const xt = Math.max(0, Math.floor(K(ct * B, 0, kt) - me)), qe = Math.min(kt, Math.ceil(K(Mt * B, 0, kt) + me)), Rt = Math.min(kt, Math.ceil((qe - xt) / ee.grain) * ee.grain);
      return [Math.max(0, Math.min(xt, kt - Rt)), Rt];
    }, [Ie, Et] = Re(y.cx + Math.min(0, q * (y.bodyX - ae)) - fe, y.cx + Math.max(0, q * (y.bodyX + ae)) + fe, D), [We, ot] = Re(y.cy - q * he - fe, y.cy + q * he + fe, te);
    return Et * ot < ee.most * D * te ? { x: Ie, y: We, w: Et, h: ot } : null;
  }, Fe = (d, y) => !d || !!y && d.x <= y.x && d.y <= y.y && d.x + d.w >= y.x + y.w && d.y + d.h >= y.y + y.h, Ke = { pad: 3, most: 0.85 }, Ee = (d, y, B, D, te, P) => {
    if (te || P || d.blob || d.droplet && d.droplet.r > 0 || d.droplets?.length) return null;
    const T = d.unit, $ = Math.max(d.hx / T, 0.5), q = Math.max(d.hy / T, 0.5);
    let ae = $, he = q, fe = q;
    if (d.shadow * d.strength > 0) {
      const ct = d.shadowSoftness, Mt = d.shadowOffset;
      if (!(ct > 0) || !Number.isFinite(Mt)) return null;
      ae = $ + 1.5 * ct, he = q + Math.max(0, ct - Mt, 1.5 * ct - 1.6 * Mt), fe = q + Math.max(0, ct + Mt, 1.5 * ct + 1.6 * Mt);
    }
    const N = T * y, me = (d.cx + d.bodyX) / T, Re = d.cy / T, Ie = Math.max(0, Math.floor((me - ae) * N) - Ke.pad), Et = Math.min(B, Math.ceil((me + ae) * N) + Ke.pad), We = Math.max(0, Math.floor((Re - he) * N) - Ke.pad), ot = Math.min(D, Math.ceil((Re + fe) * N) + Ke.pad);
    return Et > Ie && ot > We && (Et - Ie) * (ot - We) < Ke.most * B * D ? { x: Ie, y: We, w: Et - Ie, h: ot - We } : null;
  }, pt = (d, y, B, D, te = !1, P = !1) => {
    const T = D !== void 0 ? D : d.lens(y);
    let $ = it.get(d);
    if ($ || it.set(d, $ = { sent: [], box: "" }), !T || T.width < 2 || T.height < 2) {
      d.ctx.clearRect(0, 0, d.canvas.width, d.canvas.height), $.sent.length = 0;
      return;
    }
    const q = `${T.left}|${T.top}|${T.width}|${T.height}`;
    if (q !== $.box) {
      $.box = q;
      const be = d.canvas.style;
      be.left = `${T.left}px`, be.top = `${T.top}px`, be.width = `${T.width}px`, be.height = `${T.height}px`;
    }
    const ae = Math.min(window.devicePixelRatio || 1, 2), he = Math.max(2, Math.round(T.width * ae)), fe = Math.max(2, Math.round(T.height * ae));
    (d.canvas.width !== he || d.canvas.height !== fe) && (d.canvas.width = he, d.canvas.height = fe, $.sent.length = 0);
    const N = T.unit, me = T.refraction;
    let Re = !0, Ie, Et;
    const We = !!me && me.paint.length > 1, ot = b(T, ae), ct = me?.part ? ne(d, T, ae, he, fe, ot) : null;
    if (me) {
      Ie = m.get(d), Ie || m.set(d, Ie = { back: { tex: null, w: 0, h: 0 }, front: { tex: null, w: 0, h: 0 }, w: 0, h: 0, skip: 0, at: 0, held: null, near: -1 / 0 });
      const be = performance.now(), qa = Ie.w === he && Ie.h === fe && Ie.skip === ot, Xa = Fe(Ie.held, ct);
      Ze.active && Math.abs(Ze.x - T.screenX) <= T.width / 2 + Ve.reach && Math.abs(Ze.y - T.screenY) <= T.height / 2 + Ve.reach && (Ie.near = be);
      const ao = P && be - Ie.near > Ve.after;
      if (Re = !B && qa && Xa && (te || ao || be - Ie.at < Tt), !Re) {
        const wo = ot ? Math.max(2, Math.ceil(he / 2 ** ot)) : he, yo = ot ? Math.max(2, Math.ceil(fe / 2 ** ot)) : fe, Oa = S(wo, yo, We ? he : 0, We ? fe : 0);
        Oa.back.ctx.setTransform(1, 0, 0, 1, 0, 0), Oa.back.ctx.clearRect(0, 0, wo, yo), ot ? Oa.back.ctx.setTransform(wo / T.width, 0, 0, yo / T.height, 0, 0) : Oa.back.ctx.setTransform(ae, 0, 0, ae, 0, 0), We && Oa.front && (Oa.front.ctx.setTransform(1, 0, 0, 1, 0, 0), Oa.front.ctx.clearRect(0, 0, he, fe), Oa.front.ctx.setTransform(ae, 0, 0, ae, 0, 0)), Re = me.paint(Oa.back.ctx, (Oa.front ?? w).ctx) === !1 && qa && Xa, Re || (Et = Oa, Ie.w = he, Ie.h = fe, Ie.skip = ot, Ie.at = be);
      }
    }
    wt.length = ut.length = ce.length = 0;
    const Mt = me ? K((1 - me.frost) / 0.4) : 0, kt = T.strength * Math.max(0, T.tune?.mirror ?? 1) * Mt, xt = kt > 1e-3 ? T.reflection : void 0;
    if (y && T.reflection && !xt) {
      const be = C.get(d);
      be && (be.due = !0);
    }
    let qe, Rt = !1, ua, Yt = -1;
    if (xt) {
      let be = C.get(d);
      be || (W(), C.set(
        d,
        be = {
          pic: { tex: null, w: 0, h: 0 },
          was: { tex: null, w: 0, h: 0 },
          next: { tex: null, w: 0, h: 0 },
          since: 0,
          over: 0,
          even: !1,
          dx: 0,
          dy: 0,
          glance: null,
          w: 0,
          h: 0,
          at: 0,
          left: 0,
          top: 0,
          reach: 0,
          due: !0,
          timer: 0,
          busy: !1
        }
      )), ua = be;
      const qa = be, Xa = K(xt.height * sa.reach, sa.reachMin, Math.max(sa.reachMin, sa.reachMax)), ao = Math.max(2, Math.ceil((T.width + 2 * Xa) * F)), wo = Math.max(2, Math.ceil((T.height + 2 * Xa) * F)), yo = performance.now();
      if ((y || xt.live && B || be.w !== ao || be.h !== wo || be.reach !== Xa) && (be.due = !0), !(be.due && be.w && d.around === "moving" && !xt.live)) {
        if (be.due && be.w && j && !xt.live && yo - be.at < J)
          be.busy = !0;
        else if (be.due && be.w && yo - be.at < pe)
          be.timer || (be.timer = window.setTimeout(
            () => {
              qa.timer = 0, C.get(d) === qa && (d.repaint = !0, Le());
            },
            pe - (yo - be.at)
          ));
        else if (be.due) {
          be.due = !1, (p.canvas.width !== ao || p.canvas.height !== wo) && (p.canvas.width = ao, p.canvas.height = wo);
          const Oa = p.ctx;
          Oa.setTransform(1, 0, 0, 1, 0, 0), Oa.clearRect(0, 0, ao, wo), Oa.setTransform(F, 0, 0, F, Xa * F, Xa * F), xt.paint(Oa, Xa), qe = be, be.since && yo - be.since >= be.over && I(be);
          const gr = Math.max(0, xt.live ? Math.min(sa.fade, pe) : sa.fade), vr = be.pic.tex !== null && be.w === ao && be.h === wo && be.reach === Xa, zl = document.documentElement.getAttribute("data-sweep") !== "navigation", fn = gr > 0 && zl ? V(p.canvas) : null;
          vr && fn && be.glance && se(fn, be.glance) && W() ? (Rt = !0, be.since = yo, be.over = gr, be.even = !!xt.live, be.dx = (T.left - be.left) * F / ao, be.dy = -(T.top - be.top) * F / wo) : vr || (be.since = 0), be.glance = fn, be.w = ao, be.h = wo, be.at = yo, be.left = T.left, be.top = T.top, be.reach = Xa, E.push(be), Re = !1;
        }
      }
      if (be.since) {
        Re = !1;
        const Oa = (yo - be.since) / be.over;
        Yt = Oa >= 1 ? 1 : be.even ? Oa : 0.5 - 0.5 * Math.cos(Math.PI * Oa), Oa < 1 && X.add(d);
      }
      L("uAroundBox", (be.left - T.left - be.reach) / N, (be.top - T.top - be.reach) / N, be.w / F / N, be.h / F / N), L("uAroundScale", F * N), L("uReach", Xa / N);
    } else
      L("uAroundBox", 0, 0, 1, 1), L("uAroundScale", 1), L("uReach", 0);
    L("uTextured", me ? 1 : 0), L("uRefract", me?.refract ?? 0), L("uMag", me?.magnify ?? 0), L("uDisp", me?.dispersion ?? 0), L("uBlurCenter", me?.blurCenter ?? 0), L("uBlurEdge", me?.blurEdge ?? 0), L("uBlurShift", Math.log2(Math.max(N * ae / 2.27, 1e-3))), L("uFrost", me?.frost ?? 0), L("uBackSkip", ot), L("uFrostBlur", Math.max(0, me?.blur ?? 0) / N), L("uFrostMix", K(me?.blurMix ?? 1));
    const da = Math.max(0, me?.radial ?? 0);
    L("uRadial", da * window.innerWidth / N, da * window.innerHeight / N);
    const Kt = me?.bezel && me.bezel.depth > 0 ? me.bezel : void 0;
    L("uBezel", Kt ? Kt.depth / N : 0, Kt ? Kt.bend / N : 0, Kt ? K(Kt.zoom ?? 1, 0.25, 8) : 1, Kt ? Math.max(0, Kt.split ?? 0) : 0), L("uBezelShine", Kt ? K(Kt.shine ?? 0) : 0), L("uCssPx", 1 / N), L("uSize", he, fe), L("uRoom", Math.max(0, T.room?.x ?? 0) * ae, Math.max(0, T.room?.top ?? 0) * ae), L("uUnit", N * ae), L("uDevicePx", 1 / (N * ae)), L("uCenter", T.cx / N, T.cy / N), L("uHalf", Math.max(T.hx / N, 0.5), Math.max(T.hy / N, 0.5));
    const ha = Math.max(0, Math.min(T.radius, T.hx - 0.5, T.hy - 0.5) / N);
    L("uRadius", ha);
    const ka = me ? Kt ? Kt.depth / N : T.band ?? 0 : 0;
    L("uBand", ka);
    const Ct = (be) => Math.min(Math.max(be, ka), Math.max(0, (Math.min(T.hx, T.hy) - 0.5) / N));
    L("uFieldRadius", Ct(ha));
    const [_t, za, so, vo] = T.corners ? T.corners.map((be) => Math.max(0, Math.min(be, T.hx - 0.5, T.hy - 0.5) / N)) : [ha, ha, ha, ha];
    L("uCorners", _t, za, so, vo), L("uFieldCorners", Ct(_t), Ct(za), Ct(so), Ct(vo)), L("uBodyX", T.bodyX / N), L("uDrop", (T.droplet?.x ?? 0) / N, (T.droplet?.r ?? 0) / N, (T.droplet?.k ?? 0) / N);
    const aa = T.droplets, Ja = aa ? Math.min(Fr.length, aa.length) : 0;
    L("uDropCount", Ja);
    for (let be = 0; be < Ja; be++) L(Fr[be], aa[be].x / N, aa[be].y / N, aa[be].r / N, aa[be].k / N);
    const ca = T.blob;
    L("uBlob", (ca?.x ?? 0) / N, (ca?.y ?? 0) / N, (ca?.hx ?? 0) / N, (ca?.hy ?? 0) / N), L("uBlobShape", (ca?.r ?? 0) / N, (ca?.k ?? 0) / N), L("uBlobNeck", (ca?.neck?.x ?? 0) / N, (ca?.neck?.w ?? 0) / N), L("uBlobFade", ca?.fade?.amount ?? 0, ca?.fade?.reach ?? 0.5);
    const Ia = ca?.material;
    L("uBlobMat", K(Ia?.frost ?? 0), Math.max(0, Ia?.blur ?? 0) / N, Math.max(0.05, Ia?.bendCurve ?? 1.6), 0.35 * Math.max(0.05, Ia?.bendDepth ?? 1)), L("uBlobLine", Math.max(0, Ia?.borderWidth ?? 0) / N, K(Ia?.borderAlpha ?? 0), Ia ? 1 : 0, K(Ia?.borderShade ?? 1));
    const eo = Ia?.color ?? T.color;
    L("uBlobLook", eo[0], eo[1], eo[2], Math.max(0, Ia?.saturation ?? T.tune?.saturation ?? 1)), L("uBevel", Math.max(T.bevel, 2));
    const Pa = T.tune ?? {};
    L("uRim", 0.55 * T.strength * (Pa.rim ?? 1)), L("uCaustic", 0.08 * T.strength * (Pa.caustic ?? 1)), L("uInner", 0.1 * T.strength * (Pa.inner ?? 1)), L("uTopRefl", 0.3 * T.strength * (Pa.reflection ?? 1)), L("uTopBase", 0.02 * T.strength * (Pa.reflection ?? 1)), L("uRimWidth", Math.max(0.05, Pa.rimWidth ?? 1)), L("uFresnel", 0.02 * (Pa.fresnel ?? 1));
    const no = Pa.iridescence, bo = no?.angle ?? 0;
    L("uIridescence", K(no?.intensity ?? 0), Math.cos(bo), Math.sin(bo));
    const xo = T.reflection ? K(T.reflection.height * sa.reach, sa.reachMin, Math.max(sa.reachMin, sa.reachMax)) : 0, fa = Math.max(0.01, sa.depth) * Math.max(1, Math.min(T.hx, T.hy, xo || 1 / 0)) / N;
    L("uMirror", K(sa.line) * kt, sa.band * kt, fa, K(sa.dim)), L("uSoft", Math.max(0, sa.soft) * xo / N);
    const Ba = Math.max(sa.near + sa.mid + sa.far, 1e-3);
    L("uSeen", sa.near / Ba, sa.mid / Ba, sa.far / Ba, Math.max(0, sa.gain)), L("uBounce", Math.max(0, sa.bounce), K(sa.tint) * Mt), L("uFall", Math.max(0.05, sa.fall)), L("uUnder", Math.max(0, sa.under), Math.max(sa.under + 1e-3, sa.underFull)), L("uBendCurve", Math.max(0.05, Pa.bendCurve ?? 1.6)), L("uEdgeBand", 0.35 * Math.max(0.05, Pa.bendDepth ?? 1)), L("uSaturation", Math.max(0, Pa.saturation ?? 1)), L("uFrostEdge", Math.max(0.05, Pa.frostEdge ?? 1)), L("uShadow", T.shadow * T.strength), L("uShadowSoft", T.shadowSoftness), L("uShadowOffset", T.shadowOffset), L("uShadowFlush", T.shadowFlush ? 1 : 0), L("uSurface", ...T.surface), L("uColor", ...T.color), L("uEdgeClear", T.edgeClear), L("uBorder", ...T.border ?? T.color);
    const to = T.outline && T.outline.alpha > 0 ? Math.max(0, T.outline.width) : 0;
    L("uBorderWidth", T.border ? (Math.max(0, T.borderWidth ?? 1) + to) / N : 0), L("uOutline", ...T.outline?.color ?? T.color, to ? K(T.outline.alpha) : 0), L("uOutlineWidth", to / N), L("uBorderAlpha", K(T.borderAlpha ?? 1));
    const { aim: _a, mix: fo } = ba(T);
    L("uLightDir", Math.cos(_a), Math.sin(_a)), L("uLightMix", fo);
    const Ua = T.glow ?? Ae(d);
    L("uGlow", (Ua?.x ?? 0) / N, (Ua?.y ?? 0) / N, (Ua?.r ?? 0) / N, Math.max(0, Ua?.amount ?? 0)), L("uGlowHalo", Ua?.halo ? Ua.halo.around === "blob" && ca ? 2 : 1 : 0, K(Ua?.halo?.amount ?? 0)), L("uGlowBlob", K(Ua?.blob ?? 1));
    let ia = Pt.get(d);
    const Ya = T.lightOf && T.lightOf !== d ? Pt.get(T.lightOf) : void 0;
    if (Ya)
      ia = { ...Ya, x: Ya.x + Ya.sx - Ya.bodyX - T.screenX, y: Ya.y + Ya.sy - T.screenY };
    else if (T.pointerLight !== !1) {
      if (!ia) {
        const qa = dt(d);
        ia = { glow: { x: 0, v: 0 }, x: 0, y: 0, press: !1, key: !1, free: !!qa && getComputedStyle(qa).pointerEvents === "none", sx: 0, sy: 0, hx: 0, hy: 0, bodyX: 0, blob: null, onBlob: !1 }, Pt.set(d, ia);
      }
      ia.sx = T.screenX + T.bodyX, ia.sy = T.screenY, ia.hx = T.hx, ia.hy = T.hy, ia.bodyX = T.bodyX, ia.blob = ca ? { x: ca.x, y: ca.y, hx: ca.hx, hy: ca.hy } : null;
      const be = ia.press || nt.id !== -1 && pa(d, ia) && ie(d);
      be !== ia.press && (zt = !0, be && (ia.x = nt.x - T.screenX, ia.y = nt.y - T.screenY, ia.onBlob = Ht(ia) && (Math.abs(nt.x - ia.sx) > ia.hx || Math.abs(nt.y - ia.sy) > ia.hy))), ia.press = be;
    }
    const Ha = ia ? ya(ia, T) : null;
    Ha ? L("uLight", Ha[0] / N, Ha[1] / N, Ha[2] / N, Ha[3]) : L("uLight", 0, 0, 1, 0);
    const zo = d.button === !0 && No.on ? Na.get(d) : void 0, Ls = zo ? Math.min(xa, zo.length / ma) : 0;
    L("uNearCount", Ls), Ls && L("uNearFade", Math.max(0.01, No.lightFade));
    for (let be = 0; be < Ls; be++) {
      const qa = Ea[be];
      for (let Xa = 0; Xa < qa.length; Xa++) {
        const ao = be * ma + Xa * 4;
        L(qa[Xa], zo[ao], zo[ao + 1], zo[ao + 2], zo[ao + 3]);
      }
      L(qt[be], zo[be * ma + ma - 2], zo[be * ma + ma - 1]);
    }
    if (Re && $.sent.length === wt.length && wt.every((be, qa) => be === $.sent[qa])) return;
    $.sent = wt.slice(), (e.width < he || e.height < fe) && (e.width = Math.max(e.width, he), e.height = Math.max(e.height, fe)), t.viewport(0, 0, he, fe), t.activeTexture(t.TEXTURE0), Ie && Et ? Ie.held = g(Ie.back, Et.back.canvas, !0, ct) : t.bindTexture(t.TEXTURE_2D, Ie?.back.tex ?? Xe.back), t.activeTexture(t.TEXTURE1), Ie && Et?.front && We ? g(Ie.front, Et.front.canvas, !1) : t.bindTexture(t.TEXTURE_2D, We && Ie?.front.tex || Xe.front), qe && Rt ? ([qe.pic, qe.was] = [qe.was, qe.pic], t.activeTexture(t.TEXTURE5), g(qe.next, p.canvas, !0)) : qe && (t.activeTexture(qe.since ? t.TEXTURE5 : t.TEXTURE2), g(qe.since ? qe.next : qe.pic, p.canvas, !0)), ua?.since && (Yt >= 1 ? I(ua) : Me(ua, Yt, he, fe)), t.activeTexture(t.TEXTURE2), t.bindTexture(t.TEXTURE_2D, ua?.pic.tex || Xe.back), G();
    const fr = me && !ca?.material ? Math.max(0, me.blur ?? 0) * Math.min(1, Math.max(0.05, Pa.frostEdge ?? 1)) * ae : 0, Co = fr >= et.sigma && 4 * T.hx * T.hy * ae * ae >= et.area ? Math.min(et.most, Math.floor(fr / et.texel)) : 0, pr = Co >= 2 ? Math.ceil(he / Co) + 1 : 0, mr = Co >= 2 ? Math.ceil(fe / Co) + 1 : 0;
    if (Co >= 2 && ft(pr, mr)) {
      const be = 1 / (Co * Se.w), qa = 1 / (Co * Se.h);
      t.activeTexture(t.TEXTURE3), t.bindTexture(t.TEXTURE_2D, Xe.front), t.bindFramebuffer(t.FRAMEBUFFER, Se.fbo), t.invalidateFramebuffer(t.FRAMEBUFFER, [t.COLOR_ATTACHMENT0]), t.viewport(0, 0, pr, mr), t.uniform4f(tt, 1, Co, be, qa), t.drawArrays(t.TRIANGLES, 0, 3), t.bindFramebuffer(t.FRAMEBUFFER, null), t.viewport(0, 0, he, fe), t.bindTexture(t.TEXTURE_2D, Se.tex), t.uniform4f(tt, 2, Co, be, qa), Ut = 2;
    } else Ut && (t.uniform4f(tt, 0, 1, 0, 0), Ut = 0);
    const Ka = Ee(T, ae, he, fe, Ls, !!Ua?.halo);
    Ka && (t.enable(t.SCISSOR_TEST), t.scissor(Ka.x, fe - Ka.y - Ka.h, Ka.w, Ka.h)), t.drawArrays(t.TRIANGLES, 0, 3), d.ctx.clearRect(0, 0, he, fe), Ka ? (t.disable(t.SCISSOR_TEST), d.ctx.drawImage(e, Ka.x, e.height - fe + Ka.y, Ka.w, Ka.h, Ka.x, Ka.y, Ka.w, Ka.h)) : d.ctx.drawImage(e, 0, e.height - fe, he, fe, 0, 0, he, fe), d.drawn?.();
  }, ta = /* @__PURE__ */ new Set(), mt = (d) => {
    let y = !1;
    for (const B of [...ta])
      B(d) ? y = !0 : ta.delete(B);
    return y;
  };
  let Vt = !1, Ue = 0;
  const Lt = (d) => {
    const y = Ue ? Math.min((d - Ue) / 1e3, 0.03333333333333333) : 0.016666666666666666;
    Ue = d, Vt = mt(y), Vt ? requestAnimationFrame(Lt) : Ue = 0;
  }, na = () => {
    Vt || !ta.size || (Vt = !0, requestAnimationFrame(Lt));
  };
  let Jt = 0, gt = 0;
  const ue = (d) => {
    if (Jt = 0, $t) return;
    const y = gt ? Math.min((d - gt) / 1e3, 1 / 30) : 1 / 60;
    gt = d;
    const B = Ge.matches, D = Ze.active && !B ? 1 : 0, te = Ze.mix;
    Ze.mix += (D - Ze.mix) * Math.min(1, y * 6), Math.abs(Ze.mix - D) < 2e-3 && (Ze.mix = D);
    const P = Ze.moved || Ze.mix !== te;
    Ze.moved = !1;
    let T = Ze.mix !== D;
    j = Ce || T, mt(y) && (T = j = !0);
    const $ = [];
    let q = !1, ae = !1, he = Ga;
    Ga = !1;
    for (const fe of je) {
      const N = fe.step(y, B), me = Wt(fe, y, B), Re = N || me, Ie = re(fe, y, B), Et = ke(fe, y, B), We = Ie || Et;
      (Re || We) && (T = j = !0);
      const ot = fe.button === !0;
      ot && fe.visible !== ho.has(fe) && (he = !0);
      let ct = X.delete(fe);
      if (!fe.visible) continue;
      const Mt = fe.repaint === !0;
      if (fe.around === "changed") {
        const kt = C.get(fe);
        kt && q ? ae = !0 : (fe.around = void 0, kt && (q = ct = kt.due = !0));
      }
      if (Re || We || fe.dirty || Mt || P || ct) {
        const kt = !(Re || We || fe.dirty || Mt || P), xt = fe.dirty;
        fe.dirty = !1, fe.repaint = !1;
        const qe = !(Re || We || xt || Mt);
        ot ? $.push({ v: fe, refresh: xt, repaint: Re || xt || Mt, kept: kt, lightOnly: qe }) : pt(fe, xt, Re || xt || Mt, void 0, kt, qe);
      }
    }
    if ($.length || he) {
      const fe = /* @__PURE__ */ new Map();
      for (const Re of $) fe.set(Re.v, Re.v.lens(Re.refresh));
      const { changed: N, regrouped: me } = Z(fe);
      for (const Re of $) pt(Re.v, Re.refresh, Re.repaint || me.has(Re.v), fe.get(Re.v), Re.kept, Re.lightOnly && !N.has(Re.v) && !me.has(Re.v));
      for (const Re of N) Re.visible && !$.some((Ie) => Ie.v === Re) && pt(Re, !1, me.has(Re), fe.get(Re));
    }
    if (zt && (T = !0), zt = !1, T) for (const fe of E) fe.busy = !0;
    if (E.length = 0, Ce = T, T) Le();
    else {
      Jt || (gt = 0);
      let fe = !1;
      for (const [N, me] of C)
        me.busy && (me.busy = !1, me.due = !0, me.at = 0, N.repaint = !0, fe = !0);
      fe && Le();
    }
    (X.size || ae) && Le();
  }, Le = () => {
    !Jt && !$t && (Jt = requestAnimationFrame(ue));
  }, at = () => {
    for (const d of je) d.dirty = !0;
    Le();
  }, ra = 120, At = { at: 0, timer: 0, boxes: /* @__PURE__ */ new Set(), beside: /* @__PURE__ */ new Set() }, ye = () => {
    const d = ra - (performance.now() - At.at);
    if (d > 1) {
      At.timer = window.setTimeout(ye, d);
      return;
    }
    At.timer = 0, At.boxes.clear();
    let y = !1;
    for (const B of At.beside)
      je.has(B) && (B.around = "changed", y = !0);
    At.beside.clear(), y && Le();
  };
  window.addEventListener(
    "scroll",
    (d) => {
      const y = d.target instanceof Element ? d.target : null;
      if (!(!y || !C.size)) {
        if (!At.boxes.has(y)) {
          At.boxes.add(y);
          let B;
          for (const [D, te] of C) {
            if (!D.visible || !te.w || At.beside.has(D) || y.contains(D.canvas)) continue;
            B ??= y.getBoundingClientRect();
            const P = D.canvas.getBoundingClientRect();
            B.right > P.left - te.reach && B.left < P.right + te.reach && B.bottom > P.top - te.reach && B.top < P.bottom + te.reach && (At.beside.add(D), D.around = "moving");
          }
        }
        At.at = d.timeStamp, At.timer || (At.timer = window.setTimeout(ye, ra));
      }
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointermove",
    (d) => {
      d.pointerType === "mouse" && (Ze.x = d.clientX, Ze.y = d.clientY, Ze.active = !0, Ze.moved = !0, Le());
    },
    { passive: !0 }
  ), document.documentElement.addEventListener("pointerleave", () => {
    Ze.active = !1, Ze.moved = !0, Le();
  }), window.addEventListener(
    "pointerdown",
    (d) => {
      if (d.button !== 0 || Ge.matches || !(d.target instanceof Node) || is.has(d)) return;
      let y = null, B = null;
      for (const P of je) {
        const T = dt(P);
        if (!(P.pull !== !0 || !T || !T.contains(d.target) || T.matches(':disabled, [data-disabled], [aria-disabled="true"]'))) {
          if (Be.get(P)?.by) return;
          (!B || B.contains(T)) && (y = P, B = T);
        }
      }
      if (!y || !B) return;
      const D = $e(y);
      if (!D.moved) {
        const P = getComputedStyle(B).translate;
        D.own = !P || P === "none" ? null : P.split(" ");
      }
      const te = bt(B, D);
      D.by = { id: d.pointerId, x: d.clientX, y: d.clientY, nowX: d.clientX, nowY: d.clientY, cx: te.x, cy: te.y, lastX: te.x, lastY: te.y, size: Math.max(B.offsetWidth, B.offsetHeight) }, D.driftX = D.driftY = 0, y.held = !0, Le();
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointermove",
    (d) => {
      for (const y of Be.values())
        y.by?.id === d.pointerId && (y.by.nowX = d.clientX, y.by.nowY = d.clientY, Le());
    },
    { passive: !0, capture: !0 }
  );
  const De = (d) => {
    for (const [y, B] of Be)
      B.by?.id === d.pointerId && (yt(y, B), Le());
  };
  window.addEventListener("pointerup", De, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", De, { passive: !0, capture: !0 });
  const ve = () => {
    Ze.moved = !0, Le();
  };
  window.addEventListener(
    "pointermove",
    (d) => {
      d.pointerId === nt.id && (nt.x = d.clientX, nt.y = d.clientY, nt.over = d.target, ve());
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointerdown",
    (d) => {
      d.button !== 0 || is.has(d) || (nt.x = d.clientX, nt.y = d.clientY, nt.over = d.target, nt.id = d.pointerId, ve());
    },
    { passive: !0, capture: !0 }
  );
  const Ma = (d) => {
    if (d.pointerId === nt.id) {
      nt.id = -1;
      for (const y of Pt.values()) y.press = !1;
      ve();
    }
  };
  window.addEventListener("pointerup", Ma, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Ma, { passive: !0, capture: !0 }), window.addEventListener(
    "pointerdown",
    (d) => {
      if (d.button !== 0 || is.has(d) || !(d.target instanceof Node)) return;
      const y = d.target instanceof Element ? d.target.closest(xe) : null, B = y && !y.matches('[data-disabled], [aria-disabled="true"]') ? y : null;
      let D = null, te = null;
      for (const T of je) {
        const $ = dt(T);
        !$ || $.matches(':disabled, [data-disabled], [aria-disabled="true"]') || (T.button === !0 ? !(T.pressArea ?? $).contains(d.target) : !B || T.choices === !1 || !T.visible || !$.contains(B)) || (!te || te.contains($)) && (D = T, te = $);
      }
      const P = D && ge(D, d.clientX, d.clientY, D.button === !0 ? void 0 : B ?? void 0);
      P && (P.by = d.pointerId);
    },
    { passive: !0, capture: !0 }
  );
  const Ot = (d) => {
    for (const y of we.values())
      y.by === d.pointerId && (y.by = -1, Le());
  };
  window.addEventListener("pointerup", Ot, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Ot, { passive: !0, capture: !0 });
  const Fa = (d) => {
    if (d.key !== " " && d.key !== "Enter") return;
    const y = d.type === "keydown";
    if (y && d.repeat) return;
    if (!y) {
      for (const $ of we.values()) $.key = !1;
      return Le();
    }
    const B = document.activeElement;
    if (!B) return;
    const D = B.closest(xe), te = D && !D.matches('[data-disabled], [aria-disabled="true"]') ? D : null;
    let P = null, T = null;
    for (const $ of je) {
      const q = dt($);
      if (!(!q || q.matches(':disabled, [data-disabled], [aria-disabled="true"]')))
        if ($.button === !0) {
          if (!B.contains($.canvas)) continue;
          const ae = ge($);
          ae && (ae.key = !0);
        } else te && $.choices !== !1 && $.visible && q.contains(te) && (!T || T.contains(q)) && (P = $, T = q);
    }
    if (P && te) {
      const $ = te.getBoundingClientRect(), q = ge(P, $.left + $.width / 2, $.top + $.height / 2, te);
      q && (q.key = !0);
    }
    Le();
  };
  window.addEventListener("keydown", Fa, !0), window.addEventListener("keyup", Fa, !0), window.addEventListener(
    "focusout",
    () => {
      for (const d of we.values()) d.key = !1;
      Le();
    },
    !0
  );
  const Gt = (d) => {
    if (d.key !== " " && d.key !== "Enter") return;
    const y = d.type === "keydown";
    if (y && d.repeat) return;
    const B = document.activeElement;
    for (const [D, te] of Pt) {
      const P = y && !te.free && !!B && B.contains(D.canvas);
      P && !te.key && !te.press && (te.x = te.bodyX, te.y = 0), te.key = P;
    }
    Le();
  };
  return window.addEventListener("keydown", Gt, !0), window.addEventListener("keyup", Gt, !0), window.addEventListener(
    "focusout",
    () => {
      for (const d of Pt.values()) d.key = !1;
      Le();
    },
    !0
  ), new MutationObserver(at).observe(document.documentElement, {
    attributes: !0,
    attributeFilter: ["class", "data-theme", "style"]
  }), new MutationObserver(at).observe(document.body, { attributes: !0, attributeFilter: ["data-theme"], subtree: !0 }), window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", at), window.addEventListener("resize", at, { passive: !0 }), e.addEventListener("webglcontextlost", () => {
    $t = !0;
    for (const d of je)
      d.lost(), d.ctx.clearRect(0, 0, d.canvas.width, d.canvas.height);
    for (const [d, y] of Be) {
      const B = dt(d);
      d.held = !1, B && y.moved && (B.style.translate = ""), B && y.scaled && (B.style.scale = "");
    }
    Be.clear(), na(), Gs = void 0;
  }), {
    add: (d) => {
      je.add(d), Ga = !0, Le();
    },
    remove: (d) => {
      je.delete(d), Pt.delete(d), we.delete(d), d.button === !0 && (Ga = !0, Le()), Na.delete(d), ho.delete(d), d.near = void 0;
      const y = Be.get(d);
      if (y) {
        Be.delete(d), d.held = !1;
        const te = dt(d);
        te && y.moved && (te.style.translate = ""), te && y.scaled && (te.style.scale = "");
      }
      const B = C.get(d);
      B && (C.delete(d), X.delete(d), clearTimeout(B.timer), t.deleteTexture(B.pic.tex), t.deleteTexture(B.was.tex), t.deleteTexture(B.next.tex));
      const D = m.get(d);
      D && (m.delete(d), t.deleteTexture(D.back.tex), t.deleteTexture(D.front.tex));
    },
    wake: Le,
    light: (d, y) => {
      d.button === !0 || y?.press ? ge(d, void 0, void 0, void 0, y?.on, y?.press === !0 && d.button !== !0, y?.brief) : ge(d, void 0, void 0, y?.on ?? dt(d) ?? void 0, void 0, !1, y?.brief);
    },
    lit: (d) => (we.get(d)?.glow.x ?? 0) > 4e-3 || (Pt.get(d)?.glow.x ?? 0) > 4e-3,
    drive: (d) => (ta.add(d), $t ? na() : Le(), () => {
      ta.delete(d);
    }),
    resolveColor: Ye
  };
}
let Gs;
function go() {
  return typeof window > "u" ? null : (Gs === void 0 && (Gs = Ou()), Gs);
}
export { go as getGlassEngine, vt as stepSpring, Ca as SPRINGS, K as clamp, ze as lerp, gs as DESIGN_UNIT };
