// Standalone WebGL2 Liquid Glass engine (renderer + DOM snapshot + SweepPage + GlassPopup)
// Extracted from @thegw/liquidglass-vue@0.5.3 (MIT License), zero Vue runtime.
const fu = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"];
function xr(e, t, a) {
  const s = e.borderRadius;
  if (s && !s.includes("%") && !s.includes(" ") && !s.includes("/")) return Math.min(parseFloat(s) || 0, t / 2, a / 2);
  const o = e.borderTopLeftRadius;
  return !o.includes("%") && !o.includes(" ") && o === e.borderTopRightRadius && o === e.borderBottomRightRadius && o === e.borderBottomLeftRadius ? Math.min(parseFloat(o) || 0, t / 2, a / 2) : fu.map((n) => {
    const [i = "0", u = i] = e[`border${n}Radius`].split(" ");
    return { x: Math.max(0, Yo(i, t)), y: Math.max(0, Yo(u, a)) };
  });
}
const qi = (e) => typeof e == "number" ? e > 0 : e.some((t) => t.x > 0 && t.y > 0), pu = (e, t) => typeof e == "number" ? Math.max(0, e - t) : e.map((a) => ({ x: Math.max(0, a.x - t), y: Math.max(0, a.y - t) })), ws = (e) => !!e && e !== "transparent" && !/rgba\(.*,\s*0\)$/.test(e) && !/\/\s*0\)$/.test(e);
function $o(e, t) {
  const a = [];
  let s = 0, o = 0;
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    i === "(" ? s++ : i === ")" ? s-- : i === t && s === 0 && (a.push(e.slice(o, n)), o = n + 1);
  }
  return a.push(e.slice(o)), a.map((n) => n.trim()).filter(Boolean);
}
const Yo = (e, t) => e.endsWith("%") ? t * parseFloat(e) / 100 : parseFloat(e) || 0;
function jo(e, t) {
  if (!e) return t / 2;
  const a = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(e);
  return a ? t * Number(a[1]) / 100 + (a[2] === "-" ? -1 : 1) * Number(a[3]) : /^-?[\d.]/.test(e) ? Yo(e, t) : e === "left" || e === "top" ? 0 : e === "right" || e === "bottom" ? t : t / 2;
}
function or(e, t, a) {
  let [s, o, n, i] = $o(e, " ");
  return i ? [s === "right" ? t - jo(o, t) : jo(o, t), n === "bottom" ? a - jo(i, a) : jo(i, a)] : ((s === "top" || s === "bottom" || o === "left" || o === "right") && ([s, o] = [o, s]), [jo(s, t), jo(o, a)]);
}
const wr = /* @__PURE__ */ new WeakMap();
function ns(e, t = "") {
  const a = wr.get(e);
  if (a && a.key === t) return a.ok;
  let s = !1;
  try {
    const o = document.createElement("canvas");
    o.width = o.height = 1;
    const n = o.getContext("2d", { willReadFrequently: !0 });
    n && (n.drawImage(e, 0, 0, 1, 1), n.getImageData(0, 0, 1, 1), s = !0);
  } catch {
  }
  return wr.set(e, { key: t, ok: s }), s;
}
const pn = /* @__PURE__ */ new WeakMap();
function sr(e, t) {
  if (e.complete) return e.naturalWidth > 0;
  if (!t) return !1;
  let a = pn.get(e);
  if (!a) {
    const s = a = /* @__PURE__ */ new Set();
    pn.set(e, s), e.addEventListener(
      "load",
      () => {
        pn.delete(e), s.forEach((o) => o());
      },
      { once: !0 }
    );
  }
  return a.add(t), !1;
}
const Vi = (e) => {
  try {
    const t = new URL(e, location.href);
    return t.protocol === "data:" || t.protocol === "blob:" || t.origin === location.origin;
  } catch {
    return !1;
  }
}, Ps = /* @__PURE__ */ new Map();
function Yi(e) {
  let t = Ps.get(e);
  return t || (Ps.size > 200 && Ps.clear(), t = new Image(), Vi(e) || (t.crossOrigin = "anonymous"), t.decoding = "async", t.src = e, Ps.set(e, t)), t;
}
const yr = 4e6, mu = 8e6, Zo = /* @__PURE__ */ new Map(), mn = /* @__PURE__ */ new WeakMap(), gn = /* @__PURE__ */ new WeakSet(), Mr = /* @__PURE__ */ new WeakMap();
let vn = 0, bn = 0;
function gu(e, t) {
  const { naturalWidth: a, naturalHeight: s, src: o } = e;
  if (a * s > 1e6 && typeof createImageBitmap == "function" && !gn.has(e)) {
    const n = Zo.get(e);
    if (n)
      return Zo.delete(e), Zo.set(e, n), n;
    const i = mn.get(e);
    if (t && i)
      return i.add(t), null;
    if (t && bn < 2 && typeof fetch == "function" && performance.now() >= (Mr.get(e) ?? 0)) {
      const u = /* @__PURE__ */ new Set([t]);
      mn.set(e, u), bn++;
      const r = Math.min(1, Math.sqrt(yr / (a * s)));
      return fetch(o, { credentials: Vi(o) ? "same-origin" : "omit", cache: "force-cache" }).then((l) => l.ok ? l.blob() : Promise.reject()).then((l) => createImageBitmap(l, {
        resizeWidth: Math.max(1, Math.floor(a * r)),
        resizeHeight: Math.max(1, Math.floor(s * r)),
        resizeQuality: "medium"
      })).then((l) => {
        const c = l.width * l.height;
        if (c > yr) {
          l.close(), gn.add(e);
          return;
        }
        for (; vn + c > mu; ) {
          const h = Zo.entries().next().value;
          if (!h) break;
          const [g, k] = h;
          vn -= k.width * k.height, Zo.delete(g), Mr.set(g, performance.now() + 5e3), k.close();
        }
        Zo.set(e, l), vn += c;
      }).catch(() => gn.add(e)).finally(() => {
        bn--, mn.delete(e), u.forEach((l) => l());
      }), null;
    }
  }
  return ns(e) ? e : null;
}
function kr(e, t, a, s, o, n, i) {
  const u = i.objectFit;
  let r = o.w, l = o.h;
  if (u !== "fill") {
    const k = Math.min(o.w / a, o.h / s), w = u === "cover" ? Math.max(o.w / a, o.h / s) : u === "none" ? 1 : u === "scale-down" ? Math.min(1, k) : k;
    r = a * w, l = s * w;
  }
  const [c, h] = or(i.objectPosition, o.w - r, o.h - l), g = qi(n) || r > o.w + 0.5 || l > o.h + 0.5;
  g && (e.save(), e.beginPath(), e.roundRect(o.x, o.y, o.w, o.h, n), e.clip()), e.drawImage(t, o.x + c, o.y + h, r, l), g && e.restore();
}
const Sr = /* @__PURE__ */ new WeakMap();
let Tr = !1;
function vu(e, t, a, s, o, n) {
  if (Tr) return;
  const i = `${a}|${n}|${Math.round(s.w)}x${Math.round(s.h)}`;
  let u = Sr.get(t);
  if (!u || u.key !== i) {
    const r = t.cloneNode(!0), l = [t, ...t.querySelectorAll("*")], c = [r, ...r.querySelectorAll("*")];
    l.forEach((g, k) => {
      const w = getComputedStyle(g), x = c[k];
      x.removeAttribute("class"), x.style.fill = w.fill, x.style.stroke = w.stroke, x.style.animation = "none";
    }), r.setAttribute("xmlns", "http://www.w3.org/2000/svg"), r.setAttribute("width", String(s.w)), r.setAttribute("height", String(s.h)), r.style.color = a;
    const h = new Image();
    h.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(r))}`, u = { key: i, image: h }, Sr.set(t, u);
  }
  sr(u.image, o) && (ns(u.image) ? e.drawImage(u.image, s.x, s.y, s.w, s.h) : Tr = !0);
}
function Er(e, t) {
  const a = [];
  for (const s of e) {
    const o = $o(s, " "), n = [];
    for (; o.length && /^-?[\d.]+(%|px)$/.test(o[o.length - 1]); ) n.unshift(o.pop());
    if (!o.length) continue;
    const i = o.join(" ").replace(/currentcolor/gi, t);
    n.length || a.push({ color: i, at: null, px: !1 });
    for (const u of n) a.push({ color: i, at: parseFloat(u), px: u.endsWith("px") });
  }
  return a.length > 1 ? a : null;
}
function Ki(e, t) {
  const a = /^url\((['"]?)(.*)\1\)$/.exec(e);
  if (a) return { kind: "url", src: a[2] };
  const s = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(e);
  if (!s) return null;
  const o = !!s[1], n = $o(s[3], ","), i = n[0] ?? "", u = i.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i, "").trim(), r = u === "" && i !== "";
  if (s[2] === "linear") {
    let w = Math.PI, x = "", M = r;
    if (/^to\s/.test(u)) {
      const R = /top/.test(u) ? "t" : /bottom/.test(u) ? "b" : "", S = /left/.test(u) ? "l" : /right/.test(u) ? "r" : "";
      R && S ? x = R + S : w = { t: 0, r: Math.PI / 2, b: Math.PI, l: Math.PI * 1.5 }[R || S] ?? Math.PI, M = !0;
    } else if (/^-?[\d.]+(deg|grad|rad|turn)$/.test(u)) {
      const R = parseFloat(u);
      w = u.endsWith("turn") ? R * Math.PI * 2 : u.endsWith("grad") ? R * Math.PI / 200 : u.endsWith("rad") ? R : R * Math.PI / 180, M = !0;
    }
    const v = Er(M ? n.slice(1) : n, t);
    return v && { kind: "linear", repeating: o, stops: v, angle: w, corner: x };
  }
  const l = r || /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(u), [c = "", h = "center"] = l ? u.split(/\s*\bat\s+/) : [], g = c.match(/-?[\d.]+(px|%)/g) ?? [], k = Er(l ? n.slice(1) : n, t);
  return k && {
    kind: "radial",
    repeating: o,
    stops: k,
    circle: /circle/.test(c) || g.length === 1,
    extent: /(closest|farthest)-(side|corner)/.exec(c)?.[0] ?? "farthest-corner",
    size: g,
    at: h
  };
}
const $s = /* @__PURE__ */ new Map();
function bu(e) {
  const t = e.backgroundImage, a = /currentcolor/i.test(t) ? `${t}|${e.color}` : t;
  let s = $s.get(a);
  return s || ($s.size > 300 && $s.clear(), s = $o(t, ",").map((o) => Ki(o, e.color)), $s.set(a, s)), s;
}
function Rr(e) {
  const t = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(e);
  if (t) return `rgba(${t[1]}, ${t[2]}, ${t[3]}, 0)`;
  const a = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(e);
  return a ? `${a[1]} / 0)` : e;
}
function Cr(e, t, a, s = 1) {
  const o = e.map((c) => c.at === null ? null : c.px ? c.at / Math.max(t, 1e-6) : c.at / 100);
  o[0] === null && (o[0] = 0), o[o.length - 1] === null && (o[o.length - 1] = 1);
  for (let c = 1; c < o.length; c++) {
    if (o[c] === null) {
      let h = c;
      for (; o[h] === null; ) h++;
      const g = o[c - 1], k = Math.max(o[h], g);
      for (let w = c; w < h; w++) o[w] = g + (k - g) * (w - c + 1) / (h - c + 1);
    }
    o[c] = Math.max(o[c], o[c - 1]);
  }
  let n = [];
  e.forEach((c, h) => {
    const g = o[h], k = e[h - 1], w = e[h + 1], x = !ws(c.color), M = x && !!k && ws(k.color), v = x && !!w && ws(w.color);
    M && n.push([g, Rr(k.color)]), v && n.push([g, Rr(w.color)]), !M && !v && n.push([g, c.color]);
  });
  let i = n[0][0], u = n[n.length - 1][0];
  const r = u - i;
  if (a && r > 1e-4) {
    const c = Math.floor(-i / r), h = Math.ceil((s - i) / r) - c;
    if (h > 200) return null;
    const g = n;
    n = [];
    for (let k = c; k < c + h; k++) for (const [w, x] of g) n.push([w + k * r, x]);
    i += c * r, u = i + h * r;
  }
  const l = Math.max(u - i, 0.02 / Math.max(t, 1e-6));
  return { from: i, to: i + l, stops: n.map(([c, h]) => [Math.min(1, Math.max(0, (c - i) / l)), h]) };
}
function ji(e, t, a, s) {
  if (t.kind === "linear") {
    let w = t.angle;
    if (t.corner) {
      const m = Math.atan2(s, a);
      w = { tr: m, br: Math.PI - m, bl: Math.PI + m, tl: -m }[t.corner] ?? m;
    }
    const x = Math.sin(w), M = Math.cos(w), v = Math.abs(a * x) + Math.abs(s * M), R = Cr(t.stops, v, t.repeating);
    if (!R) return;
    const S = (m) => a / 2 + x * v * (m - 0.5), f = (m) => s / 2 - M * v * (m - 0.5), b = e.createLinearGradient(S(R.from), f(R.from), S(R.to), f(R.to));
    for (const [m, p] of R.stops) b.addColorStop(m, p);
    e.fillStyle = b, e.fillRect(0, 0, a, s);
    return;
  }
  const [o, n] = or(t.at, a, s), i = [Math.abs(o), Math.abs(a - o)], u = [Math.abs(n), Math.abs(s - n)], r = t.extent.startsWith("closest") ? Math.min : Math.max;
  let l = r(...i), c = r(...u);
  if (t.size.length ? (l = Yo(t.size[0], a), c = t.size[1] ? Yo(t.size[1], s) : l) : t.circle ? l = c = t.extent.endsWith("corner") ? Math.hypot(l, c) : r(l, c) : t.extent.endsWith("corner") && (l *= Math.SQRT2, c *= Math.SQRT2), l < 0.01 || c < 0.01) return;
  const h = Cr(t.stops, l, t.repeating, Math.hypot(Math.max(...i) / l, Math.max(...u) / c));
  if (!h) return;
  const g = Math.max(0, l * h.from), k = e.createRadialGradient(0, 0, g, 0, 0, Math.max(l * h.to, g + 1e-3));
  for (const [w, x] of h.stops) k.addColorStop(w, x);
  e.save(), e.translate(o, n), e.scale(1, c / l), e.fillStyle = k, e.fillRect(-o, -n * l / c, a, s * l / c), e.restore();
}
function xu(e, t, a, s, o) {
  const n = bu(t), i = $o(t.backgroundSize, ","), u = $o(t.backgroundPosition, ","), r = $o(t.backgroundRepeat, ",");
  for (let l = n.length - 1; l >= 0; l--) {
    const c = n[l];
    if (!c) continue;
    let h = null, g = a.w, k = a.h;
    if (c.kind === "url") {
      const z = Yi(c.src);
      if (!sr(z, o) || (h = gu(z, o), !h)) continue;
      g = z.naturalWidth, k = z.naturalHeight;
    }
    const w = i[l % i.length] ?? "auto";
    if (w === "cover" || w === "contain") {
      const z = (w === "cover" ? Math.max : Math.min)(a.w / g, a.h / k);
      g *= z, k *= z;
    } else {
      const [z = "auto", _ = "auto"] = $o(w, " "), Q = g / k;
      z !== "auto" && (g = Yo(z, a.w)), _ !== "auto" && (k = Yo(_, a.h)), h && z !== "auto" && _ === "auto" && (k = g / Q), h && z === "auto" && _ !== "auto" && (g = k * Q);
    }
    if (!(g >= 0.5 && k >= 0.5)) continue;
    const [x, M] = or(u[l % u.length] ?? "0% 0%", a.w - g, a.h - k), v = r[l % r.length] ?? "repeat", [R, S = R] = v.split(" "), f = v !== "repeat-y" && R !== "no-repeat", b = v !== "repeat-x" && S !== "no-repeat", m = a.x + x, p = a.y + M, E = f ? Math.floor((s.x - m) / g) : 0, C = f ? Math.floor((s.x + s.w - m - 0.01) / g) : 0, F = b ? Math.floor((s.y - p) / k) : 0, X = b ? Math.floor((s.y + s.h - p - 0.01) / k) : 0;
    if (!((C - E + 1) * (X - F + 1) > 400))
      try {
        for (let z = F; z <= X; z++)
          for (let _ = E; _ <= C; _++)
            e.save(), e.translate(m + _ * g, p + z * k), h ? e.drawImage(h, 0, 0, g, k) : ji(e, c, g, k), e.restore();
      } catch {
        e.restore();
      }
  }
}
function wu(e, t, a, s, o, n, i, u) {
  const r = t.textContent ?? "";
  let l = r.replace(/\s+/g, " ").trim();
  if (!l) return;
  u.selectNodeContents(t);
  const c = [...u.getClientRects()].filter((S) => S.width > 0.5);
  if (!c.some(i)) return;
  const h = a.textTransform;
  h === "uppercase" ? l = l.toLocaleUpperCase(n) : h === "lowercase" ? l = l.toLocaleLowerCase(n) : h === "capitalize" && (l = l.replace(/(^|\s)(\S)/g, (S, f, b) => f + b.toUpperCase()));
  const g = a.direction === "rtl";
  e.font = `${a.fontStyle} ${a.fontWeight} ${a.fontSize} ${a.fontFamily}`, "letterSpacing" in e && (e.letterSpacing = a.letterSpacing === "normal" ? "0px" : a.letterSpacing), e.direction = g ? "rtl" : "ltr", e.textAlign = "left", e.fillStyle = a.color, e.textBaseline = "alphabetic";
  const k = e.measureText("Hgİş"), w = k.fontBoundingBoxAscent, x = k.fontBoundingBoxDescent, M = e.measureText(" ").width, v = l.split(" ");
  let R = 0;
  c.forEach((S, f) => {
    let b = "";
    if (f === c.length - 1) b = v.slice(R).join(" ");
    else
      for (; R < v.length; ) {
        const E = b ? `${b} ${v[R]}` : v[R];
        if (b && e.measureText(E).width > S.width + 1) break;
        b = E, R++;
      }
    if (!b || !i(S)) return;
    const m = f === 0 && !g && /^\s/.test(r) && S.width - e.measureText(b).width > M * 0.5 ? M : 0, p = S.top - o + (S.height - (w + x)) / 2 + w;
    e.fillText(b, S.left - s + m, p);
  });
}
let Ao;
function yu(e, t, a, s) {
  const o = e.getTransform(), n = o.a, i = o.d, u = Math.max(0, Math.floor(t.x * n + o.e)), r = Math.max(0, Math.floor(t.y * i + o.f)), l = Math.min(e.canvas.width, Math.ceil((t.x + t.w) * n + o.e)) - u, c = Math.min(e.canvas.height, Math.ceil((t.y + t.h) * i + o.f)) - r;
  if (l < 1 || c < 1) return;
  const h = Math.ceil(s * n * 3);
  Ao ??= document.createElement("canvas"), Ao.width = l + 2 * h, Ao.height = c + 2 * h;
  const g = Ao.getContext("2d");
  g && (g.imageSmoothingEnabled = !1, g.drawImage(e.canvas, u, r, l, c, h, h, l, c), g.drawImage(Ao, h, h, 1, c, 0, h, h, c), g.drawImage(Ao, h + l - 1, h, 1, c, h + l, h, h, c), g.drawImage(Ao, 0, h, l + 2 * h, 1, 0, 0, l + 2 * h, h), g.drawImage(Ao, 0, h + c - 1, l + 2 * h, 1, 0, h + c, l + 2 * h, h), e.save(), e.beginPath(), e.roundRect(t.x, t.y, t.w, t.h, a), e.clip(), e.setTransform(1, 0, 0, 1, 0, 0), e.globalAlpha = 1, e.clearRect(u, r, l, c), e.filter = `blur(${s * n}px)`, e.drawImage(Ao, u - h, r - h), e.restore());
}
function Mu(e, t) {
  const a = e.maskImage || e.webkitMaskImage;
  if (!a || a === "none" || !a.includes("gradient(") || $o(a, ",").length !== 1) return null;
  const s = e.maskSize || "auto", o = e.maskPosition || "0% 0%";
  if (s !== "auto" && s !== "auto auto" || !/^(0%|0px) (0%|0px)$/.test(o)) return null;
  const i = /gradient\(\s*(to\s+(left|right)\s*,|(90|270|-90)deg)/.test(a) ? t.w : t.h, u = a.replace(
    /clamp\(\s*([\d.]+)px\s*,\s*([\d.]+)%\s*,\s*([\d.]+)px\s*\)/g,
    (l, c, h, g) => `${Math.max(Number(c), Math.min(i * Number(h) / 100, Number(g)))}px`
  ).replace(
    /calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/g,
    (l, c, h, g) => `${i * Number(c) / 100 + (h === "-" ? -1 : 1) * Number(g)}px`
  );
  if (/\b(?:calc|clamp)\(/.test(u)) return null;
  const r = Ki(u, e.color);
  return r && r.kind !== "url" ? r : null;
}
const ku = [];
let xn = 0;
function Su(e, t, a, s) {
  const o = e.getTransform(), n = Math.max(0, Math.floor(t.x * o.a + o.e)), i = Math.max(0, Math.floor(t.y * o.d + o.f)), u = Math.min(e.canvas.width, Math.ceil((t.x + t.w) * o.a + o.e)) - n, r = Math.min(e.canvas.height, Math.ceil((t.y + t.h) * o.d + o.f)) - i;
  if (u < 1 || r < 1) return;
  const l = ku[xn] ??= [document.createElement("canvas"), document.createElement("canvas")], c = l.map((k) => (k.width = u, k.height = r, k.getContext("2d"))), [h, g] = c;
  if (!h || !g) return void s();
  h.drawImage(e.canvas, n, i, u, r, 0, 0, u, r), e.save(), e.beginPath(), e.rect(t.x, t.y, t.w, t.h), e.clip(), xn++;
  try {
    s();
  } finally {
    xn--, e.restore();
  }
  g.drawImage(e.canvas, n, i, u, r, 0, 0, u, r);
  try {
    for (const [k, w] of [
      [h, "destination-out"],
      [g, "destination-in"]
    ])
      k.globalCompositeOperation = w, k.setTransform(o.a, 0, 0, o.d, o.e - n + t.x * o.a, o.f - i + t.y * o.d), ji(k, a, t.w, t.h), k.setTransform(1, 0, 0, 1, 0, 0), k.globalCompositeOperation = "source-over";
  } catch {
    return;
  }
  e.save(), e.setTransform(1, 0, 0, 1, 0, 0), e.globalAlpha = 1, e.filter = "none", e.clearRect(n, i, u, r), e.drawImage(l[0], n, i), e.globalCompositeOperation = "lighter", e.drawImage(l[1], n, i), e.restore();
}
function Tu(e, t) {
  const a = e.position !== "static", s = (a || t) && e.zIndex !== "auto" && parseInt(e.zIndex, 10) || 0;
  return s ? [s < 0 ? 0 : 3, s] : [a || e.opacity !== "1" || e.transform !== "none" || e.filter !== "none" || e.isolation === "isolate" || (e.backdropFilter || "none") !== "none" ? 2 : 1, 0];
}
function Eu(e, t) {
  if (!e || e === "none") return null;
  const a = /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(e);
  if (a) {
    const x = new Path2D();
    return x.addPath(new Path2D(a[1]), new DOMMatrix().translate(t.x, t.y)), x;
  }
  const s = /^inset\((.*)\)$/s.exec(e);
  if (!s) return null;
  const [o, n = ""] = s[1].split(/\s+round\s+/), i = (x, M) => x.endsWith("%") ? parseFloat(x) / 100 * M : parseFloat(x) || 0, u = o.trim().split(/\s+/), r = i(u[0], t.h), l = i(u[1] ?? u[0], t.w), c = i(u[2] ?? u[0], t.h), h = i(u[3] ?? u[1] ?? u[0], t.w), g = Math.max(0, t.w - h - l), k = Math.max(0, t.h - r - c), w = new Path2D();
  return w.roundRect(t.x + h, t.y + r, g, k, Math.min(n ? i(n.trim().split(/\s+/)[0], Math.min(g, k)) : 0, g / 2, k / 2)), w;
}
const Ru = ["Top", "Right", "Bottom", "Left"], Qo = (e, t) => [2 * e[0] - t[0], 2 * e[1] - t[1]], Ar = (e) => e.width <= 0 || e.height <= 0 || e.width <= 1 && e.height <= 1;
let wn;
function Cu(e) {
  if (wn?.of === e) return wn.is;
  let t;
  try {
    t = Intl.getCanonicalLocales(e)[0];
  } catch {
  }
  return wn = { of: e, is: t }, t;
}
function Uo(e, t, a) {
  const { origin: s, region: o, pinnedIn: n, skip: i, onStale: u, cacheKey: r = document.documentElement.className, found: l } = a, c = s.left, h = s.top, g = [], k = (f) => !o || f.right > o.left && f.left < o.right && f.bottom > o.top && f.top < o.bottom, w = (f, b) => f.hasAttribute("data-glass-snapshot-overflow") && b.overflow === "visible", x = Cu(document.documentElement.lang), M = document.createRange(), v = (f, b, m = !1, p = getComputedStyle(f), E) => {
    if (i?.(f)) return;
    const C = p.display;
    if (C === "none" || p.visibility === "hidden") return;
    const F = b * Number(p.opacity);
    if (F < 0.01) return;
    const X = m || f === t ? "" : p.position;
    if (X === "fixed" || X === "sticky") {
      g.push({ element: f, opacity: b }), l?.pinned.push(f);
      return;
    }
    const z = () => {
      const V = /flex|grid/.test(C), se = [];
      if (p.contentVisibility === "hidden") return;
      const oe = f instanceof HTMLDetailsElement && !f.open ? f.querySelector(":scope > summary") : void 0;
      for (const W of f.childNodes) {
        if (oe !== void 0 && W !== oe) continue;
        if (!(W instanceof Element)) {
          se.push({ node: W, childStyle: null, layer: 1, z: 0 });
          continue;
        }
        const I = getComputedStyle(W);
        let Me;
        const pe = I.position;
        if (pe !== "fixed" && pe !== "sticky" && I.display !== "contents" && (Me = W.getBoundingClientRect(), (Ar(Me) || !k(Me)) && !w(W, I)))
          continue;
        const [J, j] = Tu(I, V);
        se.push({ node: W, childStyle: I, layer: J, z: j, rect: Me });
      }
      se.sort((W, I) => W.layer - I.layer || W.z - I.z);
      for (const { node: W, childStyle: I, rect: Me } of se)
        I ? v(W, F, !1, I, Me) : W.nodeType === Node.TEXT_NODE && (e.globalAlpha = F, wu(e, W, p, c, h, x, k, M));
    };
    if (C === "contents") {
      z();
      return;
    }
    const _ = E ?? f.getBoundingClientRect();
    if (Ar(_) || !k(_)) {
      w(f, p) && z();
      return;
    }
    if (l) {
      if (m) l.touched = !0;
      else if (!l.loose) {
        const V = f.style;
        l.loose = p.animationName !== "none" || p.backgroundImage !== "none" && p.backgroundAttachment.includes("fixed") || !!V && !!(V.transform || V.translate || V.rotate || V.scale);
      }
    }
    const Q = { x: _.left - c, y: _.top - h, w: _.width, h: _.height }, le = Eu(p.clipPath, Q);
    le && (e.save(), e.clip(le));
    try {
      const V = Mu(p, Q);
      V ? Su(e, Q, V, () => S(f, p, _, Q, F, z, C === "inline")) : S(f, p, _, Q, F, z, C === "inline");
    } finally {
      le && e.restore();
    }
  }, R = (f, b, m) => {
    const p = f.backgroundClip !== "text", E = p ? f.backgroundColor : "";
    if (p && ws(E) && (e.beginPath(), e.roundRect(b.x, b.y, b.w, b.h, m()), e.fillStyle = E, e.fill()), p && f.backgroundImage !== "none") {
      const C = { ...b };
      o && (C.x = Math.max(b.x, o.left - c), C.y = Math.max(b.y, o.top - h), C.w = Math.min(b.x + b.w, o.right - c) - C.x, C.h = Math.min(b.y + b.h, o.bottom - h) - C.y);
      const F = f.backgroundAttachment.includes("fixed") ? { x: -c, y: -h, w: innerWidth, h: innerHeight } : b;
      e.save(), e.beginPath(), e.roundRect(b.x, b.y, b.w, b.h, m()), e.clip(), xu(e, f, F, C, u), e.restore();
    }
    if (f.borderWidth !== "0px") {
      const C = Ru.map((se) => ({ width: parseFloat(f[`border${se}Width`]) || 0, line: f[`border${se}Style`], color: f[`border${se}Color`] })), [F, X, z, _] = C.map((se) => se.width), Q = C.every((se) => se.width === F && se.line === C[0].line && se.color === C[0].color), le = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]], V = [[b.x + _, b.y + F], [b.x + b.w - X, b.y + F], [b.x + b.w - X, b.y + b.h - z], [b.x + _, b.y + b.h - z]];
      C.forEach(({ width: se, line: oe, color: W }, I) => {
        if (!(!(se > 0) || oe === "none" || !ws(W) || Q && I > 0)) {
          if (e.save(), e.beginPath(), Q) e.roundRect(b.x + se / 2, b.y + se / 2, b.w - se, b.h - se, pu(m(), se / 2));
          else {
            const [Me, pe, J, j] = [le[I], le[(I + 1) % 4], V[(I + 1) % 4], V[I]];
            qi(m()) && (e.roundRect(b.x, b.y, b.w, b.h, m()), e.clip(), e.beginPath());
            for (const [Tt, Ve] of [Qo(Me, j), Qo(pe, J), Qo(J, pe), Qo(j, Me)]) e.lineTo(Tt, Ve);
            e.clip(), e.beginPath();
            const Ce = [(Me[0] + j[0]) / 2, (Me[1] + j[1]) / 2], Xe = [(pe[0] + J[0]) / 2, (pe[1] + J[1]) / 2];
            e.moveTo(...Qo(Ce, Xe)), e.lineTo(...Qo(Xe, Ce));
          }
          e.lineWidth = se, e.strokeStyle = W, e.setLineDash(oe === "dashed" ? [4, 3] : []), e.stroke(), e.restore();
        }
      });
    }
  }, S = (f, b, m, p, E, C, F) => {
    let X;
    const z = () => X ??= xr(b, m.width, m.height), _ = /blur\(([\d.]+)px\)/.exec(b.backdropFilter);
    _ && yu(e, p, z(), Number(_[1])), e.globalAlpha = E;
    const Q = F ? f.getClientRects() : void 0;
    if (Q && Q.length > 1) {
      const V = (b.boxDecorationBreak || b.getPropertyValue("-webkit-box-decoration-break")) === "clone", se = b.direction === "rtl";
      let oe = 0;
      for (const I of Q) oe += I.width;
      let W = 0;
      for (const I of Q) {
        const Me = { x: I.left - c, y: I.top - h, w: I.width, h: I.height };
        e.save(), e.beginPath(), e.rect(Me.x, Me.y, Me.w, Me.h), e.clip(), V || (Me.x -= se ? oe - W - I.width : W, Me.w = oe), W += I.width;
        let pe;
        R(b, Me, () => pe ??= xr(b, Me.w, Me.h)), e.restore();
      }
    } else R(b, p, z);
    if (f instanceof SVGSVGElement) {
      vu(e, f, b.color, p, u, r);
      return;
    }
    if (f instanceof HTMLCanvasElement) {
      f.width && f.height && ns(f) && e.drawImage(f, p.x, p.y, p.w, p.h);
      return;
    }
    if (f instanceof HTMLImageElement) {
      const V = f.currentSrc || f.src;
      if (!V) return;
      const se = f.complete && f.naturalWidth && ns(f, V) ? f : Yi(V);
      sr(se, u) && ns(se, V) && kr(e, se, se.naturalWidth, se.naturalHeight, p, z(), b);
      return;
    }
    if (f instanceof HTMLVideoElement) {
      f.readyState >= 2 && f.videoWidth && ns(f, f.currentSrc) && kr(e, f, f.videoWidth, f.videoHeight, p, z(), b);
      return;
    }
    const le = f !== t && b.overflow !== "visible" && f !== document.body && f !== document.documentElement;
    le && (e.save(), e.beginPath(), e.roundRect(p.x, p.y, p.w, p.h, z()), e.clip()), C(), le && e.restore();
  };
  v(t, 1);
  for (let f = 0; f < g.length; f++) {
    if (n) {
      const b = g[f].element.getBoundingClientRect();
      if (!(b.right > n.left && b.left < n.right && b.bottom > n.top && b.top < n.bottom)) continue;
    }
    v(g[f].element, g[f].opacity, !0);
  }
  e.globalAlpha = 1;
}
function As(e, t, a, s, o) {
  Uo(e, t, {
    ...o,
    origin: a,
    region: { left: a.left - s, top: a.top - s, right: a.left + a.width + s, bottom: a.top + a.height + s }
  });
}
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
const Du = 1.08, Nu = 1.04, Uu = 0.08, Wu = 6, Gu = 0.25, el = /* @__PURE__ */ new WeakMap(), tl = (e) => el.get(e)?.(), _u = 0.16, Xu = 0.15, Hu = { x: 24, y: 20 }, qu = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 }, _s = { after: 120, apart: 50 };
let Lr = 0, al = 0;
function ol(e, t) {
  const a = () => {
    const s = Math.max(Lr, al + _s.after) - performance.now();
    if (s > 0) return e(window.setTimeout(a, s));
    Lr = performance.now() + _s.apart, e(0), t();
  };
  e(window.setTimeout(a, _s.after));
}
const Ra = {
  span: 420,
  reach: 1.15,
  in: 360,
  release: 220,
  run: 1100,
  ramp: 140,
  ringIn: 120,
  peek: 0.08,
  tight: 28,
  pull: 0.16,
  falloff: 0.45,
  haze: 16,
  crest: 22,
  trough: 8,
  wake: 14,
  split: 2
}, Fd = 120, Ld = `#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, Pd = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2  uRes;     // the field, CSS px
uniform float uDpr;
uniform vec2  uO;       // the point, CSS px from the field's top left
uniform float uSpan;    // the length the lean is measured by, CSS px
uniform float uReach;   // where the field ends, CSS px from the point
uniform float uScale;   // 0..1, how hard the page moves, by the span
uniform float uGather;  // 0..1, pull towards the point (a lean its caller drives: up to 2)
uniform float uHaze;    // 0..1, how much the gather softens
uniform float uFront;   // the crest, CSS px from the point
uniform float uWidth;   // crest half-width, CSS px
uniform float uRing;    // 0..1, ripple strength (fades as it travels)
uniform vec2  uLean;    // the pull at the point, and the share of the span it fades over
uniform vec4  uWave;    // the haze, the crest, the trough and the wake, CSS px
uniform float uSplit;   // how far apart the colours are read at the crest, CSS px
uniform vec4  uKeep;    // what is left as it is: its centre and its half size, CSS px (no size: nothing is)
uniform float uKeepR;   // its corner radius, CSS px
uniform float uKeepSoft; // how far in from its edge the picture fades out, CSS px (0: at the edge)

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  // The field ends where nothing is moved any more: past it the page itself shows.
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);

  // Gather: read further out near the point, so the page there is drawn in towards it. The
  // softening rings it: the point is where something is about to stand, and the blur comes in around it.
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);

  // The crest pushes the page on as it passes and a weaker trough behind it pulls back, so the
  // surface ripples and springs flat. It runs out of the point, every way alike.
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow(abs((u + 2.6) / 1.4), 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  // Heaviest just behind the crest, easing out ahead of it and over a longer run behind.
  blur += uWave.w * uScale * uRing * exp(-pow(abs((u * 0.5 + 0.2) / 0.9), 2.0));

  move *= within;
  blur *= within;

  // The picture shows only where it differs from the page under it.
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  // What was pressed is left as it is, live: the page leans in around it.
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    // (A box of room around what was pressed lets the picture go softly, over its room: light
    // that reaches past the glass, a lit thumb's halo, fades there and is not cut off on a line.)
    shown *= smoothstep(-0.5 - uKeepSoft, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  // Where it does not show, the picture is not read at all. (Only this: the lines above stay as
  // they are written. Keeping the ripple's own lines for when a ripple runs would spare three
  // exponentials a pixel, and the compiler then rounds one value in two million another way.)
  if (shown <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 sp = px + move;
  vec4 col = soft(sp, blur);

  // A hairline of colour either side of the crest, as soft as the page around it.
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }

  outColor = vec4(col.rgb * shown, shown);
}`, Bs = 0.19;
function $d(e, t, a, s) {
  const o = (u) => u * e * Math.exp(-u / a) + t * Math.exp(-2 * u / a);
  if (e * a / Math.E + t * Math.exp(-96 / a) < Bs) return 0;
  if (o(s) >= Bs) return s;
  let n = Math.min(a, s);
  if (o(n) < Bs) return n;
  let i = s;
  for (let u = 0; u < 24; u++) {
    const r = (n + i) / 2;
    o(r) >= Bs ? n = r : i = r;
  }
  return i;
}
let Jo, xs = null;
function cl() {
  if (Jo !== void 0) return Jo;
  Jo = null;
  const e = document.createElement("canvas"), t = e.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1, depth: !1, stencil: !1 }), a = document.createElement("canvas"), s = a.getContext("2d");
  if (!t || !s) return null;
  const o = (c, h) => {
    const g = t.createShader(c);
    return g ? (t.shaderSource(g, h), t.compileShader(g), g) : null;
  }, n = o(t.VERTEX_SHADER, Ld), i = o(t.FRAGMENT_SHADER, Pd), u = t.createProgram();
  if (!n || !i || !u) return null;
  if (t.attachShader(u, n), t.attachShader(u, i), t.linkProgram(u), !t.getProgramParameter(u, t.LINK_STATUS)) {
    for (const c of [n, i]) t.getShaderParameter(c, t.COMPILE_STATUS) || console.warn("[liquid-glass] gather shader failed to compile", t.getShaderInfoLog(c));
    return null;
  }
  t.useProgram(u), t.bindBuffer(t.ARRAY_BUFFER, t.createBuffer()), t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), t.STATIC_DRAW);
  const r = t.getAttribLocation(u, "aPos");
  t.enableVertexAttribArray(r), t.vertexAttribPointer(r, 2, t.FLOAT, !1, 0, 0), t.uniform1i(t.getUniformLocation(u, "uPage"), 0);
  const l = {};
  for (const c of ["uRes", "uDpr", "uO", "uSpan", "uReach", "uScale", "uGather", "uHaze", "uFront", "uWidth", "uRing", "uLean", "uWave", "uSplit", "uKeep", "uKeepR", "uKeepSoft"]) l[c] = t.getUniformLocation(u, c);
  return e.setAttribute("aria-hidden", "true"), e.setAttribute("data-glass-skip", ""), e.setAttribute("data-glass-gather", ""), e.style.cssText = "position:fixed;z-index:2147482999;pointer-events:none;margin:0", e.addEventListener("webglcontextlost", () => {
    ss?.end(), xs = null, Jo = null;
  }), Jo = { canvas: e, gl: t, at: l, tex: null, tw: 0, th: 0, picture: a, ctx: s }, Jo;
}
let ss = null;
const rr = (e, t) => Math.min(2, devicePixelRatio || 1, Math.sqrt(15e5 / (e * t)));
function Bd(e) {
  e.tex && e.gl.deleteTexture(e.tex), e.tex = null, e.tw = e.th = 0, e.canvas.width = e.canvas.height = 1, e.picture.width = e.picture.height = 0;
}
const Sn = (e) => e * e * (3 - 2 * e);
function ul(e, t, a, s, o) {
  if (!dl()) return null;
  const n = go(), i = cl();
  if (!n || !i) return null;
  const { canvas: u, gl: r, at: l, picture: c, ctx: h } = i, g = Math.max(120, t.span ?? Ra.span), k = g * Ra.reach, w = Math.max(0, Math.floor(e.x - k)), x = Math.max(0, Math.ceil(t.above ?? 0), Math.floor(e.y - k)), M = Math.min(innerWidth, Math.ceil(e.x + k)), v = Math.min(innerHeight, Math.ceil(e.y + k)), R = M - w, S = v - x;
  if (R < 8 || S < 8) return null;
  const f = rr(R, S), b = ss?.gather ?? 0;
  ss?.end();
  const m = (Se) => Se.hasAttribute("data-glass-skip") || !!t.skip?.(Se), p = [w, x, R, S, f, scrollX, scrollY].join(","), E = !!s && xs?.key === p && xs.keep === t.keep;
  xs = null;
  let C = !1;
  const F = () => {
    C = !1, c.width !== z && (c.width = z), c.height !== _ && (c.height = _), h.setTransform(f, 0, 0, f, 0, 0), h.fillStyle = Wo(document.body), h.fillRect(0, 0, R, S), Uo(h, document.body, { origin: { left: w, top: x }, region: { left: w, top: x, right: M, bottom: v }, skip: m, onStale: (() => {
      C = !0;
    }) }), r.texSubImage2D(r.TEXTURE_2D, 0, 0, 0, r.RGBA, r.UNSIGNED_BYTE, c), r.generateMipmap(r.TEXTURE_2D);
  }, X = () => document.getAnimations().some((Se) => {
    if (Se.playState !== "running") return !1;
    const ft = Se.effect?.target;
    if (!ft) return !1;
    for (let Oe = ft; Oe; Oe = Oe.parentElement) if (m(Oe)) return !1;
    const Te = ft.getBoundingClientRect();
    return Te.width > 0 && Te.height > 0 && Te.right > w && Te.left < M && Te.bottom > x && Te.top < v;
  }), z = Math.max(1, Math.round(R * f)), _ = Math.max(1, Math.round(S * f));
  u.width !== z && (u.width = z), u.height !== _ && (u.height = _), u.style.left = `${w}px`, u.style.top = `${x}px`, u.style.width = `${R}px`, u.style.height = `${S}px`, r.viewport(0, 0, u.width, u.height), r.activeTexture(r.TEXTURE0), !i.tex || i.tw !== z || i.th !== _ ? (i.tex && r.deleteTexture(i.tex), i.tex = r.createTexture(), r.bindTexture(r.TEXTURE_2D, i.tex), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_S, r.CLAMP_TO_EDGE), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_T, r.CLAMP_TO_EDGE), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MAG_FILTER, r.LINEAR), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, r.LINEAR_MIPMAP_LINEAR), r.texStorage2D(r.TEXTURE_2D, Math.floor(Math.log2(Math.max(z, _))) + 1, r.RGBA8, z, _), i.tw = z, i.th = _) : r.bindTexture(r.TEXTURE_2D, i.tex), E || F();
  let Q = performance.now();
  const le = K(g / 600, 0.25, 1), V = 0.5 * k / Math.sqrt(Ra.tight);
  r.uniform2f(l.uRes, R, S), r.uniform1f(l.uDpr, f), r.uniform2f(l.uO, e.x - w, e.y - x), r.uniform1f(l.uSpan, g), r.uniform1f(l.uReach, k), r.uniform1f(l.uScale, le), r.uniform1f(l.uWidth, V);
  const se = Ra.pull, oe = Ra.falloff * g, W = (t.haze ?? Ra.haze) * le;
  r.uniform2f(l.uLean, se, Ra.falloff), r.uniform4f(l.uWave, t.haze ?? Ra.haze, Ra.crest, Ra.trough, Ra.wake), r.uniform1f(l.uSplit, Ra.split);
  const I = t.keep && parseFloat(getComputedStyle(t.keep).borderTopLeftRadius) || 0, Me = Math.max(0, t.soft ?? 0);
  let pe = "";
  const J = () => {
    const Se = t.keep?.getBoundingClientRect(), ft = Se ? `${Se.left},${Se.top},${Se.width},${Se.height}` : "";
    if (!Se || ft === pe) return;
    pe = ft, r.uniform4f(l.uKeep, Se.left + Se.width / 2 - w, Se.top + Se.height / 2 - x, Se.width / 2, Se.height / 2), r.uniform1f(l.uKeepR, Math.min(Se.width / 2, Se.height / 2, I));
    const Te = t.keep instanceof HTMLElement && t.keep.offsetWidth ? Se.width / t.keep.offsetWidth : 1;
    r.uniform1f(l.uKeepSoft, Me * Te);
  };
  r.uniform4f(l.uKeep, 0, 0, 0, 0), r.uniform1f(l.uKeepR, 0), r.uniform1f(l.uKeepSoft, 0), J();
  const j = performance.now();
  let Ce = !1, Xe = () => {
  };
  const Tt = () => {
    Ce || (Ce = !0, Xe(), removeEventListener("scroll", Ve, { capture: !0 }), removeEventListener("resize", Tt), u.remove(), ss === et && (ss = null, xs || Bd(i)));
  }, Ve = () => {
    s?.() || Tt();
  }, et = { end: Tt, gather: b };
  ss = et;
  let tt = !0;
  const Ut = () => {
    if (Ce) return !1;
    const Se = performance.now();
    s?.() || (C ? F() : Se - Q >= Fd && (Q = Se, X() && F())), t.keep?.isConnected && !s?.() && J();
    const ft = a(Se - j, b, k);
    if (!ft)
      return Tt(), !1;
    et.gather = ft.gather;
    const Te = ft.ring > 0 ? k : $d(Math.abs(ft.gather) * se, Math.abs(ft.haze) * W, oe, k);
    if (Te <= 0)
      return tt || (tt = !0, r.clearColor(0, 0, 0, 0), r.clear(r.COLOR_BUFFER_BIT)), !0;
    tt = !1, r.uniform1f(l.uGather, ft.gather), r.uniform1f(l.uHaze, ft.haze), r.uniform1f(l.uFront, ft.front), r.uniform1f(l.uRing, ft.ring), r.clearColor(0, 0, 0, 0), r.clear(r.COLOR_BUFFER_BIT);
    const Oe = Math.max(0, Math.floor((e.x - w - Te - 1) * f)), wt = Math.min(u.width, Math.ceil((e.x - w + Te + 1) * f)), ut = Math.max(0, Math.floor((e.y - x - Te - 1) * f)), ce = Math.min(u.height, Math.ceil((e.y - x + Te + 1) * f)), L = wt - Oe < u.width || ce - ut < u.height;
    return L && (r.enable(r.SCISSOR_TEST), r.scissor(Oe, u.height - ce, Math.max(0, wt - Oe), Math.max(0, ce - ut))), r.drawArrays(r.TRIANGLES, 0, 3), L && r.disable(r.SCISSOR_TEST), !0;
  };
  return addEventListener("scroll", Ve, { capture: !0, passive: !0 }), addEventListener("resize", Tt), r.clearColor(0, 0, 0, 0), r.clear(r.COLOR_BUFFER_BIT), document.body.appendChild(u), Xe = n.drive(Ut), { end: Tt, canvas: u };
}
function dl() {
  return typeof window > "u" || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? !1 : !!go() && !!cl();
}
function zd(e, t = {}) {
  let a = 1;
  const s = ul(e, t, (o, n, i) => {
    if (o < Ra.in) {
      const g = o / Ra.in;
      return a = n + (1 - n) * Sn(g) * g, { gather: a, haze: a, front: 0, ring: 0 };
    }
    const u = o - Ra.in, r = K(u / Ra.run);
    if (r >= 1) return null;
    const l = a * Math.max(0, 1 - u / Ra.release) ** 2, c = (Ra.peek + (1 - Ra.peek) * (1 - (1 - r) ** 2.4)) * i, h = (1 - r) ** 1.2 * Sn(K(u / Ra.ramp)) * Sn(K(u / Ra.ringIn));
    return { gather: l, haze: l, front: c, ring: h };
  });
  return s && s.end;
}
const Xr = 2;
function Id(e, t = {}) {
  let a = 0, s = 0, o = 0, n = 0, i = !1;
  const u = ul(
    e,
    t,
    (r, l, c) => ({ gather: a, haze: s, front: o * c, ring: n }),
    () => i
  );
  return u && {
    lean: (r, l = r) => {
      a = K(r, 0, Xr), s = K(l);
    },
    ripple: (r, l) => {
      o = K(r), n = K(l, 0, Xr);
    },
    still: () => {
      i = !0;
    },
    end: u.end,
    canvas: u.canvas
  };
}
const Es = {
  colorful: {
    colors: [
      [255, 201, 21],
      [126, 196, 255],
      [180, 40, 230],
      [235, 100, 160],
      [255, 176, 122],
      [154, 160, 255],
      [127, 217, 238]
    ],
    ahead: [255, 122, 182],
    behind: [90, 190, 255]
  },
  green: {
    colors: [
      [53, 186, 0],
      [140, 235, 90],
      [0, 196, 110],
      [190, 250, 130],
      [40, 160, 60],
      [110, 225, 160],
      [90, 210, 40]
    ],
    ahead: [196, 255, 120],
    behind: [0, 150, 70]
  },
  ocean: {
    colors: [
      [40, 120, 255],
      [90, 200, 255],
      [20, 80, 200],
      [120, 230, 240],
      [60, 150, 255],
      [150, 180, 255],
      [0, 180, 220]
    ],
    ahead: [150, 230, 255],
    behind: [30, 70, 220]
  },
  sunset: {
    colors: [
      [255, 140, 60],
      [255, 90, 120],
      [255, 200, 80],
      [240, 70, 90],
      [255, 170, 120],
      [220, 90, 200],
      [255, 120, 80]
    ],
    ahead: [255, 220, 120],
    behind: [200, 60, 160]
  },
  mono: {
    colors: [
      [240, 240, 245],
      [200, 205, 215],
      [255, 255, 255],
      [170, 175, 190],
      [225, 228, 235],
      [190, 195, 205],
      [245, 245, 250]
    ],
    ahead: [255, 255, 255],
    behind: [160, 165, 180]
  }
}, hl = {
  colorful: {
    colors: [
      [255, 186, 0],
      [70, 160, 255],
      [180, 40, 230],
      [235, 90, 150],
      [255, 140, 80],
      [120, 110, 255],
      [40, 190, 220]
    ],
    ahead: [235, 90, 150],
    behind: [70, 160, 255]
  },
  green: {
    colors: [
      [53, 186, 0],
      [40, 160, 60],
      [0, 196, 110],
      [90, 210, 40],
      [0, 150, 70],
      [60, 200, 120],
      [70, 180, 20]
    ],
    ahead: [53, 186, 0],
    behind: [0, 150, 70]
  },
  ocean: {
    colors: [
      [40, 120, 255],
      [20, 80, 200],
      [60, 150, 255],
      [0, 140, 220],
      [30, 70, 220],
      [90, 130, 255],
      [0, 160, 230]
    ],
    ahead: [60, 150, 255],
    behind: [30, 70, 220]
  },
  sunset: {
    colors: [
      [255, 140, 60],
      [255, 90, 120],
      [240, 150, 40],
      [240, 70, 90],
      [255, 120, 80],
      [220, 90, 200],
      [235, 100, 60]
    ],
    ahead: [255, 140, 60],
    behind: [200, 60, 160]
  },
  mono: {
    colors: [
      [150, 154, 162],
      [120, 124, 134],
      [175, 178, 186],
      [105, 109, 118],
      [140, 144, 152],
      [165, 168, 176],
      [128, 132, 140]
    ],
    ahead: [175, 178, 186],
    behind: [100, 104, 112]
  }
};
function Od(e) {
  for (const t in Es) if (Es[t] === e) return hl[t];
  return e;
}
const es = { colour: 0.6, blur: 0.35, trail: 0.5 };
function Dd(e) {
  const t = { ...e };
  return t.strength *= es.colour, t.rimStrength *= es.colour, t.hairlineOpacity *= es.colour, t.gatherGlow *= es.colour, t.blur *= es.blur, t.blurBehind *= es.trail, (e.palette === Es.mono || e.palette === hl.mono) && (t.hairlineOpacity = 0), t.palette = Od(e.palette), t;
}
function Nd(e) {
  const t = {
    type: e,
    anticipation: 0.5,
    travel: 2.28,
    launchGap: 0,
    linger: -0.35,
    rimFade: 3.03,
    returnSpeed: 1.45,
    pull: 24,
    inhale: 56,
    gatherGlow: 0.33,
    gatherDots: 1,
    amplitude: 34,
    lensWidth: 150,
    aberration: 0.78,
    swell: 22,
    blur: 18,
    blurAhead: 90,
    blurBehind: 240,
    lead: 130,
    tail: 300,
    strength: 0.92,
    rimWidth: 14,
    rimUnevenness: 1,
    rimStrength: 0.82,
    rimSoftness: 343,
    cornerRadius: 62,
    rimPulse: 0.6,
    hairlineWidth: 1.5,
    hairlineOpacity: 0.9,
    hairlineWhite: 0.95,
    hairlineLinger: 0.47,
    hairlineFade: 3,
    orientation: 0.5,
    particleCount: 64,
    particleSize: 1.8,
    particleReach: 150,
    particleFlight: 30,
    particleGap: 24,
    particleLife: 2.19,
    particleSpread: 1,
    palette: Es.colorful
  };
  return e !== "center" ? t : {
    ...t,
    anticipation: 0.25,
    travel: 3.43,
    rimFade: 2.51,
    hairlineLinger: 0.96,
    strength: 0.6,
    rimStrength: 0.6,
    aberration: 0,
    gatherGlow: 0,
    gatherDots: 0,
    particleCount: 89,
    particleLife: 3.93,
    particleSpread: 0.64,
    palette: Es.green,
    cornerRadius: 48,
    pull: 14.4,
    inhale: 33.6,
    amplitude: 20.4,
    lensWidth: 90,
    swell: 13.2,
    blur: 10.8,
    blurAhead: 54,
    blurBehind: 144,
    lead: 78,
    tail: 180,
    rimSoftness: 205.8,
    particleReach: 90,
    particleFlight: 18,
    particleGap: 11
  };
}
function fl(e) {
  return e.anticipation + Math.max(e.travel * 0.6, e.linger + e.rimFade, e.linger + e.hairlineLinger + e.hairlineFade, e.particleLife);
}
function ir(e, t, a, s) {
  const o = (n, i, u) => {
    const r = 1 - n;
    return 3 * r * r * n * i + 3 * r * n * n * u + n * n * n;
  };
  return (n) => {
    if (n <= 0) return 0;
    if (n >= 1) return 1;
    let i = 0, u = 1;
    for (let r = 0; r < 24; r++) {
      const l = (i + u) / 2;
      o(l, e, a) < n ? i = l : u = l;
    }
    return o((i + u) / 2, t, s);
  };
}
const pl = ir(0.22, 1, 0.36, 1);
let ps = [0.22, 1, 0.36, 1], Hr = pl;
function Ud(e) {
  const t = e.easeX1 ?? 0.22, a = e.easeY1 ?? 1, s = e.easeX2 ?? 0.36, o = e.easeY2 ?? 1;
  return t === 0.22 && a === 1 && s === 0.36 && o === 1 ? pl : ((t !== ps[0] || a !== ps[1] || s !== ps[2] || o !== ps[3]) && (ps = [t, a, s, o], Hr = ir(Math.min(Math.max(t, 0), 1), a, Math.min(Math.max(s, 0), 1), o)), Hr);
}
const qr = ir(0.42, 0, 0.58, 1), Va = (e, t, a) => {
  const s = Math.min(Math.max((a - e) / (t - e), 0), 1);
  return s * s * (3 - 2 * s);
};
function ml() {
  return {
    ox: 0,
    oy: 0,
    tilt: 0,
    spine: 0,
    radius: 0,
    moved: 0,
    squash: 1,
    time: 0,
    energy: 0,
    swell: 0,
    width: 0,
    height: 0,
    gravity: 0,
    glow: 0,
    clearRadius: 0,
    hairClearRadius: 0,
    rim: 0,
    sparkle: 0,
    flying: 0,
    launched: !1,
    hasCleared: !1,
    ring: !1,
    sideways: !1,
    hold: 0
  };
}
const en = 60, Wd = 1.4, Gd = 0.22, _d = 0.5, Xd = 100, Hd = 0.45, qd = 0.2, Vd = 0.55;
function Yd(e, t, a, s, o, n, i) {
  const u = fl(o), r = Math.min(Math.max(e, 0), 1) * u, l = r - o.anticipation, c = Va(0, Math.max(o.anticipation, 1e-3), r), h = Math.min(Math.max(l / o.travel, 0), 1), g = Ud(o)(h), k = o.type === "center", w = o.type === "horizontal", x = k ? 1 : Wd, M = t.x + t.w / 2, v = t.y + t.h / 2, R = Math.min(t.w, t.h) / 2, S = w ? t.h : t.w, f = k ? 0 : Math.max(0, S / 2 - R), b = w ? Math.PI / 2 : 0, m = Math.cos(b), p = Math.sin(b);
  let E = 0;
  const C = E * S / 2 * o.orientation, F = E * o.orientation * Hd, X = b + F, z = Va(0, 0.45, g), _ = Math.cos(X), Q = Math.sin(X);
  let le = 0;
  for (let Ce = 0; Ce < 4; Ce++) {
    const Xe = (Ce & 1 ? a : 0) - M - C * m, Tt = (Ce & 2 ? s : 0) - v - C * p;
    le = Math.max(le, Math.hypot((_ * Xe + Q * Tt) * x, -Q * Xe + _ * Tt));
  }
  const V = le + (o.swell + en) * x, se = 1 - Va(qd, Vd, h), oe = R + Math.max(o.launchGap, 0), W = l < 0 ? oe + o.inhale * (1 - c) : oe + (V + Xd - oe) * g, I = Math.min(_d * Math.max(o.gatherGlow, 0), 1), Me = R - o.rimSoftness, pe = le + (o.rimSoftness + o.swell) * x, J = i ?? ml(), j = Va(0, 0.1, g);
  return J.ox = M + C * j * m, J.oy = v + C * j * p, J.tilt = b + F * j, J.spine = f * (1 - z), J.radius = W, J.moved = g, J.squash = 1 + (x - 1) * Va(0, 0.5, g), J.time = r, J.energy = Va(0, 0.05, h) * se, J.swell = o.swell * Va(0, 0.3, g), J.width = a, J.height = s, J.gravity = o.pull * c * (1 - Va(0, Gd, l)), J.glow = l < 0 ? I * c : (I + (1 - I) * Va(0, 0.07, h)) * se, J.clearRadius = Me + (pe - Me) * qr((l - o.linger) / Math.max(o.rimFade, 0.01)), J.hairClearRadius = Me + (pe - Me) * qr((l - o.linger - o.hairlineLinger) / Math.max(o.hairlineFade, 0.01)), J.rim = o.rimStrength * Va(0, 0.1, h) * (1 - Va(0.9, 1, r / u)), J.sparkle = Va(0, Math.max(o.anticipation, 1e-3) * 0.35, r), J.flying = Math.max(l, 0), J.launched = l > 0, J.hasCleared = W > V, J.ring = k, J.sideways = w, J.hold = k ? R : 0, J;
}
const cs = 7, Kd = new Float32Array(cs * 3), Tn = (e, t, a) => {
  const s = Math.sin(e * t + a) * 43758.5453;
  return s - Math.floor(s);
};
function Vr(e, t, a, s, o) {
  const n = Math.max(t / 2 - s, 0), i = Math.max(a / 2 - s, 0), u = 4 * (n + i + 0.5 * Math.PI * s), r = Kd;
  for (let l = 0; l < cs; l++) {
    const c = Tn(l, 12.9898, 1.3), h = Tn(l, 78.233, 4.1), g = Tn(l, 39.425, 2.7), k = u * (l + 0.35 * c) / cs + e * (-22 + 44 * h) * (1 + 2 * o), w = u / cs * (0.2 + 0.25 * g), x = (0.25 + 0.3 * o) * Math.sin(e * (1.1 + 1.2 * c) * (1 + o) + l * 2.4);
    r[l * 3] = k, r[l * 3 + 1] = w, r[l * 3 + 2] = (0.2 + 2.6 * h) * (1 + x);
  }
  return r;
}
const jd = 0.22, Zd = 0.3, zs = (e, t, a) => {
  const s = Math.sin(e * 12.9898 + t * 78.233 + a * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
function Qd(e) {
  const t = [];
  for (let a = 0; a < Math.round(e.particleCount); a++) {
    const s = a + 1, o = (i) => s * i % 1, n = o(0.5497004779);
    t.push({
      index: s,
      column: (o(0.7548776662) * 2 - 1) * 0.92,
      heading: o(0.7548776662) * 2 * Math.PI,
      pace: 0.35 + 0.72 * Math.sqrt(o(0.8191725134)),
      drift: 15 + 50 * o(0.6710436067),
      sway: 3 + 11 * o(0.4142135624),
      swayRate: 2.5 + 3.5 * o(0.7320508076),
      twinkleRate: 8 + 12 * o(0.2360679775),
      phase: o(0.6180339887) * 2 * Math.PI,
      life: e.particleLife * (0.4 + 0.6 * o(0.6457513111)),
      size: e.particleSize * (0.55 + 0.45 * n * n),
      brightness: 0.3 + 0.7 * o(0.6055512755),
      hop: 0.16 + 0.14 * o(0.1231056256),
      hopOffset: o(0.472135955)
    });
  }
  return t;
}
function Jd(e, t, a, s, o = { x: 0, y: 0, a: 0 }) {
  const n = 0.5 + 0.5 * Math.sin(t.time * e.twinkleRate + e.phase), i = e.brightness * (0.7 + 0.3 * n), u = Math.min(Math.max(s.particleSpread, 0), 1), r = a.x + a.w / 2, l = a.y + a.h / 2;
  if (!t.launched) {
    const S = t.time / e.hop + e.hopOffset, f = Math.floor(S), b = S - f, m = Va(0, 0.25, b) * (1 - Va(0.55, 1, b)), p = 1 - Va(s.anticipation * 0.75, s.anticipation, t.time), E = t.sparkle * m * p * i * s.gatherDots;
    if (t.ring) {
      const J = zs(e.index, f, 1) * 2 * Math.PI, j = Math.min(a.w, a.h) / 2 + s.particleGap + s.particleFlight, Xe = j + Math.max(s.particleReach - j, 0) * zs(e.index, f, 2) - s.particleFlight * b * b;
      return o.x = r + Math.cos(J) * Xe, o.y = l + Math.sin(J) * Xe, o.a = E, o;
    }
    const C = (t.sideways ? a.h : a.w) / 2, F = (t.sideways ? a.w : a.h) / 2, X = (zs(e.index, f, 1) * 2 - 1) * (C + 24), z = s.particleGap + s.particleFlight, _ = z + Math.max(s.particleReach - z, 0) * zs(e.index, f, 2), Q = Math.min(a.w, a.h) / 2, le = F + _, V = Math.min(Math.max(X, -C + Q), C - Q), se = t.sideways ? r + le : r + X, oe = t.sideways ? l + X : l - le, W = (t.sideways ? r + F : r + V) - se, I = (t.sideways ? l + V : l - F) - oe, Me = Math.max(Math.hypot(W, I), 1), pe = s.particleFlight * b * b;
    return o.x = se + W / Me * pe, o.y = oe + I / Me * pe, o.a = E, o;
  }
  const h = (1 - Va(e.life * 0.55, e.life, t.flying)) * i, g = e.sway * Math.sin(e.swayRate * t.flying + e.phase) * Math.min(t.flying / 0.25, 1);
  if (t.ring) {
    const S = Math.min(a.w, a.h) / 2, f = S + ((t.radius - S) * e.pace + e.drift * t.flying) * u, b = Math.cos(e.heading), m = Math.sin(e.heading);
    return o.x = t.ox + b * f - m * g, o.y = t.oy + m * f + b * g, o.a = h, o;
  }
  const k = Math.min(a.w, a.h) / 2, w = 1 + jd * t.moved * e.pace * u, x = e.column * (t.sideways ? a.h : a.w) / 2 * w + g, M = (k + (t.radius - k) * e.pace * u) * (1 - Zd * e.column * e.column) + e.drift * t.flying * u, v = Math.cos(t.tilt), R = Math.sin(t.tilt);
  return o.x = t.ox + v * x + R * M, o.y = t.oy + R * x - v * M, o.a = h, o;
}
function En(e) {
  const t = (r) => {
    const l = r / 255;
    return l <= 0.04045 ? l / 12.92 : Math.pow((l + 0.055) / 1.055, 2.4);
  }, [a, s, o] = [t(e[0]), t(e[1]), t(e[2])], n = Math.cbrt(0.4122214708 * a + 0.5363325363 * s + 0.0514459929 * o), i = Math.cbrt(0.2119034982 * a + 0.6806995451 * s + 0.1073969566 * o), u = Math.cbrt(0.0883024619 * a + 0.2817188376 * s + 0.6299787005 * o);
  return [0.2104542553 * n + 0.793617785 * i - 0.0040720468 * u, 1.9779984951 * n - 2.428592205 * i + 0.4505937099 * u, 0.0259040371 * n + 0.7827717662 * i - 0.808675766 * u];
}
const Rn = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, eh = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float r = ceil(uSigma * 3.0);
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (float i = -48.0; i <= 48.0; i += 1.0) {
    if (abs(i) > r) continue;
    float w = exp(-0.5 * i * i / (uSigma * uSigma));
    acc += texture(uTex, vUv + uStep * i) * w;
    wsum += w;
  }
  outColor = acc / wsum;
}`, th = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`, ah = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uPx;
uniform float uF[19];
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uR0;
uniform sampler2D uR1;
uniform sampler2D uR2;
uniform int uContent;
uniform int uRevealed;
uniform int uLens;
uniform int uLive;
uniform int uSame;
uniform int uRound;
uniform float uFloor;
uniform float uRelease;
uniform int uCarryOld;
uniform float uAmplitude;
uniform float uLensWidth;
uniform float uAberration;
uniform float uBlur;
uniform float uBlurAhead;
uniform float uBlurBehind;
uniform float uNear;
uniform vec3 uPal[9];
uniform int uPalCount;
uniform vec3 uAhead;
uniform vec3 uBehind;
uniform float uLead;
uniform float uTail;
uniform float uStrength;
uniform float uRimWidth;
uniform float uRimSoftness;
uniform float uCorner;
uniform float uUneven;
uniform float uPulse;
uniform float uHairW;
uniform float uHairO;
uniform float uHairWhite;
uniform float uLight;
uniform vec3 uLumps[${cs}];
out vec4 outColor;

const float coverZone = ${en.toFixed(1)};
const float PI = 3.14159265;

struct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };

float heldAt(vec2 p) {
  if (uF[16] <= 0.0) return 1.0;
  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));
}

Field fieldAt(vec2 p) {
  vec2 raw = p - vec2(uF[0], uF[1]);
  float cs = cos(uF[14]), sn = sin(uF[14]);
  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);
  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];
  float mx = q.x * squash;
  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);
  float l = max(length(v), 1e-3);
  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;
  float g = max(length(grad), 1e-3);
  float bend;
  if (uF[15] > 0.5) {
    float a = atan(q.y, q.x);
    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);
  } else {
    float s = mx * 0.0058;
    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);
  }
  vec2 n = grad / g;
  Field o;
  o.d = (l - radius) / g + swell * bend;
  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);
  o.q = q;
  o.raw = raw;
  o.g = g;
  return o;
}

/* The progressive blur, as the stacked blurred copies: near over sharp, far
   over that, each taking over where the last ends.

   Every read names its level. These calls sit inside branches that differ
   from one pixel to the next, where the derivatives a plain texture() picks
   its mip level from are undefined: along each branch's boundary it would
   read a far smaller level, and draw the boundary as a thin dotted line. */
vec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {
  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;
  vec3 col = textureLod(a, uv, 0.0).rgb;
  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);
  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);
  return col;
}

const vec3 spectrum[5] = vec3[5](
  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)
);

vec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {
  if (dot(split, split) < 0.0625) {
    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);
  }
  vec3 o = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float along = float(i) / 4.0 * 2.0 - 1.0;
    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);
    o += c * spectrum[i];
  }
  return o;
}

float continuousRectSDF(vec2 p, vec2 halfSize, float radius) {
  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - a);
  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);
  const float n = 3.26;
  vec2 u = q / a;
  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);
  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));
  return (norm - 1.0) * a / max(length(gg), 1e-3);
}

/* The area's edge: the continuous corners of an iOS screen, or the circular
   ones CSS draws. */
float edgeSDF(vec2 p, vec2 halfSize, float radius) {
  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);
  float r = min(radius, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 perimeterAt(vec2 p, vec2 halfSize, float r) {
  float ex = max(halfSize.x - r, 0.0);
  float ey = max(halfSize.y - r, 0.0);
  float arc = 0.5 * PI * r;
  float P = 4.0 * (ex + ey + arc);
  float ax = abs(p.x), ay = abs(p.y);
  if (ax > ex && ay > ey) {
    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);
    float a, base;
    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }
    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }
    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }
    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }
    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);
  }
  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));
  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);
  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);
}

float rimThickness(float s, float P) {
  float t = 0.08;
  for (int i = 0; i < ${cs}; i++) {
    float ds = s - uLumps[i].x;
    ds -= P * floor(ds / P + 0.5);
    float k = ds / uLumps[i].y;
    t += uLumps[i].z * exp(-k * k);
  }
  return t / 1.0498;
}

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

vec3 paletteAt(float u) {
  float x = fract(u) * float(uPalCount);
  int i = min(int(x), uPalCount - 1);
  int j = i + 1 == uPalCount ? 0 : i + 1;
  float m = fract(x);
  m = m * m * (3.0 - 2.0 * m);
  return mix(uPal[i], uPal[j], m);
}

vec3 oklabToSRGB(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);

  if (uLive == 0) {
    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);
    return;
  }

  Field w = fieldAt(p);
  float energy = uF[6], gravity = uF[10];
  float held = heldAt(p);

  // ─── The two screens, through the swell (waveLens) ───
  vec2 s = p;
  vec2 split = vec2(0.0);
  if (uLens == 1) {
    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));
    float lift = exp(-u * u);
    float r = max(length(w.raw), 1.0);
    vec2 swollen = w.n * energy * uAmplitude * lift * held;
    vec2 inward = w.raw / r;
    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;
    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;
  }
  // The progressive blur, read where the pixel is (waveBlurMask).
  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);
  float radius = energy * uBlur * exp(-bu * bu) * held;
  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);
  tn = tn * tn * (3.0 - 2.0 * tn);
  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);
  tf = tf * tf * (3.0 - 2.0 * tf);

  float cover = 1.0;
  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);
  if (uContent == 0) cover = 0.0;

  // How much of this pixel the canvas owns. All of it when opaque; over a
  // page, only what the wave changes: where the lens moves, splits or blurs
  // the screen, and where the revealed screen has taken over from the
  // content the page is still showing. Each reaches 1 well before its
  // effect can be seen, so the hand-over to the page has no seam.
  float own = uFloor;
  if (own < 1.0) {
    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));
    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));
    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so
    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)
    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;
    if (uSame == 0 && uContent == 1) own = max(own, (uCarryOld == 1 ? 1.0 : (1.0 - smoothstep(0.9, 1.0, cover))) * kept);
  }

  vec3 col = vec3(0.0);
  if (own > 0.0) {
    if (uSame == 1) {
      col = lensed(0, s, split, tn, tf);
    } else {
      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;
      if (showRevealed) col = lensed(1, s, split, tn, tf);
      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);
    }
  }

  // ─── The colour (waveBand) ───
  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];
  vec2 c = p - uSize * 0.5;
  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);
  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);
  if (glow <= 0.0 && !nearEdge) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  bool ring = uF[15] > 0.5;
  float turn = atan(w.q.y, w.q.x);
  float along = w.q.x * 0.0068;
  float lobes = ring
    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)
    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);
  float bandA = 0.0;
  if (glow > 0.0 && d < uLead) {
    if (d >= 0.0) {
      float k = 1.0 - d / uLead;
      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    } else {
      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);
    }
    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;
  }
  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);
  float rimA = 0.0;
  float hairA = 0.0;
  float shimmer = 0.5;
  if (nearEdge) {
    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);
    float thickness = 1.0;
    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);
    float hk = inset / (uRimWidth * thickness);
    float hug = exp(-hk * hk);
    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);
    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);
    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);
    if (uHairW > 0.0) {
      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);
      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);
      hairA = line * reached * hairKept * rim * uHairO
        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))
        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);
    }
  }
  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);
  float total = 1.0 - (1.0 - a) * (1.0 - hairA);
  if (total <= 0.0005) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));
  vec3 lab = paletteAt(flow);
  lab = mix(lab, uAhead, 0.5 * exp(-pow(abs((d - 30.0) / 50.0), 2.0)));
  lab = mix(lab, uBehind, 0.5 * exp(-pow(abs((d + 84.0) / 72.0), 2.0)));
  lab.yz *= 1.22;
  // the near-white core just behind the front: a glow on a dark screen, a milky ring on a light one
  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * (1.0 - uLight) * exp(-pow(abs((d + 8.0) / 26.0), 2.0)));
  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);
  rimLab.yz *= 1.1;
  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));
  vec3 rgb = oklabToSRGB(lab);
  if (hairA > 0.0) {
    // the edge line leans to white on a dark surface, to near-black on a light one
    vec3 hair = mix(oklabToSRGB(rimLab), mix(vec3(1.0), vec3(0.05), uLight), uHairWhite * (0.5 + 0.5 * shimmer));
    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;
  }
  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;
  // The colour over the screens, as the band view over the transition —
  // premultiplied, so it lies as well over the page where the canvas is clear.
  float over = clamp(total + noise, 0.0, 1.0);
  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));
}`, oh = `#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`, sh = `#version 300 es
precision highp float;
in float vA;
uniform float uScale;
uniform float uPoint;
uniform float uLight;
out vec4 outColor;
void main() {
  float a = fract(vA);
  float size = floor(vA) / 10.0;
  float r = length(gl_PointCoord - 0.5) * uPoint;
  float edge = size * uScale * 0.5;
  float cov = clamp(edge - r + 0.5, 0.0, 1.0);
  // white particles on a dark surface, near-black on a light one
  outColor = vec4(mix(vec3(1.0), vec3(0.05), uLight) * a * cov, a * cov);
}`;
function Yr(e, t, a) {
  const s = e.createShader(t);
  if (e.shaderSource(s, a), e.compileShader(s), !e.getShaderParameter(s, e.COMPILE_STATUS))
    throw new Error(`${t === e.VERTEX_SHADER ? "vertex" : "fragment"} shader: ${e.isContextLost() ? "context lost" : e.getShaderInfoLog(s)}`);
  return s;
}
function Is(e, t, a) {
  const s = e.createProgram();
  if (e.attachShader(s, Yr(e, e.VERTEX_SHADER, t)), e.attachShader(s, Yr(e, e.FRAGMENT_SHADER, a)), e.bindAttribLocation(s, 0, "aPos"), e.bindAttribLocation(s, 0, "aDot"), e.linkProgram(s), !e.getProgramParameter(s, e.LINK_STATUS)) throw new Error(e.getProgramInfoLog(s) || "link");
  const o = /* @__PURE__ */ new Map();
  return { p: s, loc: (i) => (o.has(i) || o.set(i, e.getUniformLocation(s, i)), o.get(i)) };
}
const nh = ["uC0", "uC1", "uC2", "uR0", "uR1", "uR2"], _o = 7;
function Kr(e) {
  const t = e;
  return {
    w: t.naturalWidth || t.videoWidth || t.displayWidth || t.width || 1,
    h: t.naturalHeight || t.videoHeight || t.displayHeight || t.height || 1
  };
}
class rh {
  constructor(t, a = {}) {
    this.canvas = t, this.alpha = !!a.alpha;
    const s = t.getContext("webgl2", {
      antialias: !1,
      premultipliedAlpha: !0,
      alpha: this.alpha,
      depth: !1,
      stencil: !1,
      preserveDrawingBuffer: !1
    });
    if (this.ok = !!s, this.gl = s, !s) {
      this.quad = this.dots = null, this.main = this.blur = this.copy = this.dot = null;
      return;
    }
    this.main = Is(s, Rn, ah), this.blur = Is(s, Rn, eh), this.copy = Is(s, Rn, th), this.dot = Is(s, oh, sh), this.quad = s.createBuffer(), s.bindBuffer(s.ARRAY_BUFFER, this.quad), s.bufferData(s.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), s.STATIC_DRAW), this.dots = s.createBuffer();
  }
  canvas;
  gl;
  quad;
  dots;
  main;
  blur;
  copy;
  dot;
  screens = { content: null, revealed: null };
  blank = null;
  sizePt = { w: 1, h: 1 };
  farBlur = -1;
  /* Reused every frame, so a wave allocates nothing as it plays. */
  field = new Float32Array(19);
  dotsSize = 0;
  pal = new Float32Array(27);
  palKey = null;
  ahead = new Float32Array(3);
  behind = new Float32Array(3);
  alpha;
  ok;
  /** True once the browser has taken the context away; make a new renderer
      on the canvas when `webglcontextrestored` fires. */
  get lost() {
    return !this.ok || this.gl.isContextLost();
  }
  /** The largest picture a screen can hold, per side, in pixels. */
  get maxTextureSize() {
    return this.ok ? this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) : 0;
  }
  /** Whether a screen has been given for this slot. */
  has(t) {
    return !!this.screens[t];
  }
  texture(t, a, s, o = !1) {
    const n = this.gl, i = n.createTexture();
    return n.bindTexture(n.TEXTURE_2D, i), n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), s ? n.texImage2D(n.TEXTURE_2D, 0, n.RGBA, n.RGBA, n.UNSIGNED_BYTE, s) : n.texImage2D(n.TEXTURE_2D, 0, n.RGBA, t, a, 0, n.RGBA, n.UNSIGNED_BYTE, null), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, o ? n.LINEAR_MIPMAP_LINEAR : n.LINEAR), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.LINEAR), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, n.CLAMP_TO_EDGE), o && n.generateMipmap(n.TEXTURE_2D), i;
  }
  target(t, a) {
    const s = this.gl, o = this.texture(t, a), n = s.createFramebuffer();
    return s.bindFramebuffer(s.FRAMEBUFFER, n), s.framebufferTexture2D(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0, s.TEXTURE_2D, o, 0), { tex: o, fb: n, w: t, h: a };
  }
  drop(t) {
    t && (this.gl.deleteTexture(t.tex), this.gl.deleteFramebuffer(t.fb));
  }
  quadDraw(t) {
    const a = this.gl;
    a.useProgram(t.p), a.bindBuffer(a.ARRAY_BUFFER, this.quad), a.enableVertexAttribArray(0), a.vertexAttribPointer(0, 2, a.FLOAT, !1, 0, 0), a.drawArrays(a.TRIANGLE_STRIP, 0, 4);
  }
  /** A blurred copy of `sharp` into `into` (made, or remade at a new size):
      downsampled so the kernel stays short, then blurred along x and y.
      `sigmaPt` is the blur radius in points. */
  blurred(t, a, s, o, n) {
    const i = this.gl, u = a / this.sizePt.w, r = o * u, l = Math.max(1, Math.round(r / 5)), c = Math.max(1, Math.round(a / l)), h = Math.max(1, Math.round(s / l));
    let g = n;
    (!g || g.w !== c || g.h !== h) && (this.drop(g), g = this.target(c, h));
    const k = this.scratch(c, h);
    i.viewport(0, 0, c, h), i.bindFramebuffer(i.FRAMEBUFFER, g.fb), i.activeTexture(i.TEXTURE0), i.bindTexture(i.TEXTURE_2D, t), i.useProgram(this.copy.p), i.uniform1i(this.copy.loc("uTex"), 0), i.uniform1f(this.copy.loc("uLod"), Math.log2(l)), this.quadDraw(this.copy);
    const w = r / l;
    return i.useProgram(this.blur.p), i.uniform1i(this.blur.loc("uTex"), 0), i.uniform1f(this.blur.loc("uSigma"), Math.max(w, 0.01)), i.bindFramebuffer(i.FRAMEBUFFER, k.fb), i.bindTexture(i.TEXTURE_2D, g.tex), i.uniform2f(this.blur.loc("uStep"), 1 / c, 0), this.quadDraw(this.blur), i.bindFramebuffer(i.FRAMEBUFFER, g.fb), i.bindTexture(i.TEXTURE_2D, k.tex), i.uniform2f(this.blur.loc("uStep"), 0, 1 / h), this.quadDraw(this.blur), i.bindFramebuffer(i.FRAMEBUFFER, null), g;
  }
  /** A scratch target per size, kept for the next blur. */
  scratches = /* @__PURE__ */ new Map();
  scratch(t, a) {
    const s = `${t}x${a}`;
    let o = this.scratches.get(s);
    return o || (o = this.target(t, a), this.scratches.set(s, o)), o;
  }
  /** A screen — any picture WebGL can read, drawn at the backing resolution —
        with its blurred copies. `widthPt` × `heightPt` is the wave's area.
  
        With only the content given, both sides of the wave show it, as both
        sides of the app's wave show the same morphing view; give the revealed
        screen too and the wave carries one into the other. Called again while
        a screen changes: the textures are refilled in place. */
  setScreen(t, a, s, o, n = "content") {
    if (!this.ok) return;
    const i = this.gl, { w: u, h: r } = Kr(t);
    this.sizePt.w = a, this.sizePt.h = s;
    let l = this.screens[n];
    l && (l.w !== u || l.h !== r) && (this.dropScreen(l), l = null), l ? (i.bindTexture(i.TEXTURE_2D, l.sharp), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), i.texImage2D(i.TEXTURE_2D, 0, i.RGBA, i.RGBA, i.UNSIGNED_BYTE, t), i.generateMipmap(i.TEXTURE_2D)) : l = { sharp: this.texture(u, r, t, !0), near: null, far: null, w: u, h: r }, l.near = this.blurred(l.sharp, l.w, l.h, _o, l.near), l.far = this.blurred(l.sharp, l.w, l.h, Math.max(o, _o), l.far), this.screens[n] = l, this.farBlur = o;
  }
  /** The wave's area in points, where no screen has said it: a renderer
      over a page can draw the colour alone. */
  setSize(t, a) {
    this.sizePt.w = Math.max(t, 1), this.sizePt.h = Math.max(a, 1);
  }
  /** Lets a screen go: the revealed one, to go back to one screen on both
      sides, or the content, to draw the colour alone. */
  clearScreen(t) {
    this.ok && (this.dropScreen(this.screens[t]), this.screens[t] = null);
  }
  dropScreen(t) {
    t && (this.gl.deleteTexture(t.sharp), this.drop(t.near), this.drop(t.far));
  }
  /** Writes `source` over part of a screen, its top left corner at pixel
      (x, y): a part of the element that changes while the wave is out, such
      as a canvas animating under it. Call `reblur` once the frame's patches
      are in, so the blurred copies carry them too. */
  patchScreen(t, a, s, o) {
    if (!this.ok) return;
    const n = this.screens[t];
    if (!n) return;
    const { w: i, h: u } = Kr(a);
    if (s < 0 || o < 0 || s + i > n.w || o + u > n.h) return;
    const r = this.gl;
    r.bindTexture(r.TEXTURE_2D, n.sharp), r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), r.texSubImage2D(r.TEXTURE_2D, 0, s, o, r.RGBA, r.UNSIGNED_BYTE, a), r.generateMipmap(r.TEXTURE_2D);
  }
  /** Remakes a screen's blurred copies from its sharp one, after patches. */
  reblur(t) {
    if (!this.ok) return;
    const a = this.screens[t];
    a && (a.near = this.blurred(a.sharp, a.w, a.h, _o, a.near), a.far = this.blurred(a.sharp, a.w, a.h, Math.max(this.farBlur, _o), a.far));
  }
  /** Remake the far copies when the style's blur radius moves. */
  setBlur(t) {
    if (!(!this.ok || t === this.farBlur)) {
      this.farBlur = t;
      for (const a of [this.screens.content, this.screens.revealed])
        a && (a.far = this.blurred(a.sharp, a.w, a.h, Math.max(t, _o), a.far));
    }
  }
  /** Empties the canvas: over a page, the page alone shows. */
  clear() {
    if (!this.ok) return;
    const t = this.gl;
    t.bindFramebuffer(t.FRAMEBUFFER, null), t.viewport(0, 0, this.canvas.width, this.canvas.height), t.clearColor(0, 0, 0, 0), t.clear(t.COLOR_BUFFER_BIT);
  }
  /** A single clear texel, bound where a screen is missing. */
  blankTexture() {
    if (!this.blank) {
      const t = this.gl;
      this.blank = t.createTexture(), t.bindTexture(t.TEXTURE_2D, this.blank), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, new Uint8Array(4)), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.NEAREST), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.NEAREST);
    }
    return this.blank;
  }
  /** One frame. `front` null draws the content at rest — or, over a page,
        nothing: the page is the picture.
  
        Without a content screen an opaque renderer has nothing to draw; one
        over a page draws the colour, the rim and the dots alone. */
  render(t, a, s, o, n = {}) {
    if (!this.ok) return;
    const i = this.screens.content;
    if (!i && !this.alpha) return;
    if (!t && this.alpha && (n.floor ?? 0) < 1) {
      this.clear();
      return;
    }
    const u = n.same ? i : this.screens.revealed ?? i, r = this.gl, l = this.canvas.width, c = this.canvas.height;
    r.bindFramebuffer(r.FRAMEBUFFER, null), r.viewport(0, 0, l, c), r.disable(r.BLEND);
    const h = this.main;
    r.useProgram(h.p);
    const g = i ? null : this.blankTexture();
    for (let f = 0; f < 6; f++) {
      const b = f < 3 ? i : u, m = b ? f % 3 === 0 ? b.sharp : f % 3 === 1 ? b.near.tex : b.far.tex : g;
      r.activeTexture(r.TEXTURE0 + f), r.bindTexture(r.TEXTURE_2D, m), r.uniform1i(h.loc(nh[f]), f);
    }
    r.uniform2f(h.loc("uSize"), this.sizePt.w, this.sizePt.h), r.uniform2f(h.loc("uPx"), l, c);
    const k = !!t;
    if (r.uniform1i(h.loc("uLive"), k ? 1 : 0), !t) {
      r.uniform1i(h.loc("uRevealed"), 0), this.quadDraw(h);
      return;
    }
    const w = i ? Math.min(Math.max(n.gain ?? 1, 0), 1) : 0, x = t.energy * w, M = t.gravity * w, v = this.field;
    v[0] = t.ox, v[1] = t.oy, v[2] = t.spine, v[3] = t.radius, v[4] = t.squash, v[5] = t.time, v[6] = x, v[7] = t.swell, v[8] = t.width, v[9] = t.height, v[10] = M, v[11] = t.glow, v[12] = t.clearRadius, v[13] = t.rim, v[14] = t.tilt, v[15] = t.ring ? 1 : 0, v[16] = t.hold, v[17] = t.launched ? 1 : 0, v[18] = t.hairClearRadius, r.uniform1fv(h.loc("uF"), v);
    const R = x > 0;
    r.uniform1i(h.loc("uContent"), t.hasCleared ? 0 : 1), r.uniform1i(h.loc("uRevealed"), t.launched ? 1 : 0), r.uniform1i(h.loc("uLens"), R || M > 0 ? 1 : 0), r.uniform1i(h.loc("uSame"), n.same || u === i ? 1 : 0), r.uniform1i(h.loc("uRound"), n.round ? 1 : 0), r.uniform1f(h.loc("uFloor"), Math.min(Math.max(n.floor ?? (this.alpha ? 0 : 1), 0), 1)), r.uniform1f(h.loc("uRelease"), Math.max(n.release ?? 0, 0)), r.uniform1i(h.loc("uCarryOld"), n.carryOld ? 1 : 0), r.uniform1f(h.loc("uAmplitude"), a.amplitude), r.uniform1f(h.loc("uLensWidth"), a.lensWidth), r.uniform1f(h.loc("uAberration"), a.aberration), r.uniform1f(h.loc("uBlur"), R ? Math.max(a.blur, _o) : 0), r.uniform1f(h.loc("uBlurAhead"), a.blurAhead), r.uniform1f(h.loc("uBlurBehind"), a.blurBehind), r.uniform1f(h.loc("uNear"), _o);
    const S = Math.min(a.palette.colors.length, 9);
    if (this.palKey !== a.palette) {
      this.palKey = a.palette;
      for (let f = 0; f < S; f++) this.pal.set(En(a.palette.colors[f]), f * 3);
      this.ahead.set(En(a.palette.ahead)), this.behind.set(En(a.palette.behind));
    }
    if (r.uniform3fv(h.loc("uPal"), this.pal), r.uniform1i(h.loc("uPalCount"), Math.max(S, 1)), r.uniform3fv(h.loc("uAhead"), this.ahead), r.uniform3fv(h.loc("uBehind"), this.behind), r.uniform1f(h.loc("uLead"), a.lead), r.uniform1f(h.loc("uTail"), a.tail), r.uniform1f(h.loc("uStrength"), a.strength), r.uniform1f(h.loc("uRimWidth"), a.rimWidth), r.uniform1f(h.loc("uRimSoftness"), a.rimSoftness), r.uniform1f(h.loc("uCorner"), a.cornerRadius), r.uniform1f(h.loc("uUneven"), a.rimUnevenness), r.uniform1f(h.loc("uPulse"), a.rimPulse), r.uniform1f(h.loc("uHairW"), a.hairlineWidth), r.uniform1f(h.loc("uHairO"), a.hairlineOpacity), r.uniform1f(h.loc("uHairWhite"), a.hairlineWhite), r.uniform1f(h.loc("uLight"), n.light ? 1 : 0), r.uniform3fv(h.loc("uLumps"), s), this.quadDraw(h), o && o.count > 0) {
      const f = this.dot;
      r.enable(r.BLEND), r.blendFunc(r.ONE, r.ONE_MINUS_SRC_ALPHA), r.useProgram(f.p), r.uniform2f(f.loc("uSize"), this.sizePt.w, this.sizePt.h);
      const b = l / this.sizePt.w;
      r.uniform1f(f.loc("uScale"), b), r.uniform1f(f.loc("uLight"), n.light ? 1 : 0), r.uniform1f(f.loc("uPoint"), Math.ceil((a.particleSize + 1) * b) + 2), r.bindBuffer(r.ARRAY_BUFFER, this.dots), this.dotsSize < o.data.length && (r.bufferData(r.ARRAY_BUFFER, o.data.byteLength, r.DYNAMIC_DRAW), this.dotsSize = o.data.length), r.bufferSubData(r.ARRAY_BUFFER, 0, o.data, 0, o.count * 3), r.enableVertexAttribArray(0), r.vertexAttribPointer(0, 3, r.FLOAT, !1, 0, 0), r.drawArrays(r.POINTS, 0, o.count), r.disable(r.BLEND);
    }
  }
  /** Draws a frame nobody sees. A driver puts off the last of the work on a
      program until it first draws with it, and that would otherwise land in
      the first frame of the first wave. Call it with the screens in, at
      rest: the canvas is left clear. */
  prime(t, a, s, o, n = {}) {
    if (!this.ok) return;
    const i = this.gl;
    i.enable(i.SCISSOR_TEST), i.scissor(0, 0, 1, 1), this.render(t, a, s, o, n), i.disable(i.SCISSOR_TEST), this.clear();
  }
  /** Release page-sized textures between turns, keeping compiled programs for the next one. */
  releaseScreens() {
    this.clearScreen("content"), this.clearScreen("revealed");
    for (const t of this.scratches.values()) this.drop(t);
    this.scratches.clear();
  }
  /* Frees the textures and programs, but keeps the context: React's strict
     mode mounts the same canvas again straight after, and a lost context
     would not come back. The canvas going away frees it. */
  dispose() {
    if (!this.ok) return;
    const t = this.gl;
    this.releaseScreens(), this.blank && t.deleteTexture(this.blank), this.blank = null;
    for (const a of [this.main, this.blur, this.copy, this.dot]) t.deleteProgram(a.p);
    t.deleteBuffer(this.quad), t.deleteBuffer(this.dots);
  }
}
const ih = ["top", "bottom", "left", "right", "center"], gl = {
  look: "wave",
  wave: {},
  letGo: 240,
  from: "top",
  colors: null,
  edge: 0,
  tones: 1,
  soft: 0,
  dusk: 0,
  wake: 600,
  line: 30,
  dots: 0.5,
  linger: 0.5,
  drag: 0.2,
  dragCurve: 3,
  dragHaze: 1,
  warm: 3e3,
  gather: 1500,
  hold: 1.35,
  strike: 1.8,
  sink: 0,
  beat: 0,
  snap: 700,
  ripple: 1,
  rippleRun: 900,
  release: 1200,
  run: 1700,
  ramp: 140,
  peek: 0.08,
  tight: 15,
  curve: 0.4,
  alpha: 1.1,
  brightness: 1.8,
  dim: 1.8,
  swell: 0.3,
  palette: {
    a: [0.3868, 0.4775, 0.9051],
    b: [0.3987, 0.2431, 0.0931],
    c: [0.5, 0.5, 0.5],
    d: [0.4333, 0.0268, 0.7671]
  }
}, lh = `
html[data-sweep] { view-transition-name: root !important; }
html[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }
html[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }
html[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }
html[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }
@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }
html[data-sweep]::view-transition { pointer-events: none; }
html[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }
html[data-sweep]::view-transition-image-pair(*) { isolation: auto; }
html[data-sweep]::view-transition-old(*),
html[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
html[data-sweep]::view-transition-old(root) { z-index: 2; }
html[data-sweep]::view-transition-new(root) { z-index: 1; }
html[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }
html[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }
html[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }
html[data-sweep]::view-transition-old(sweep-lean),
html[data-sweep]::view-transition-old(sweep-band),
html[data-sweep]::view-transition-old(sweep-keep) { display: none; }
html[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }
`, jn = 200, Ms = ["pointerdown", "wheel", "keydown"], ch = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`, uh = `
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;    // 0..1 along the travel
uniform float uAlpha;
uniform float uTight;
uniform vec2  uTravel;      // where the crest starts and ends, in screens from the side it leaves
uniform float uFrom;        // 0 top, 1 bottom, 2 left, 3 right, 4 a ring from uOrigin
uniform vec2  uOrigin;      // where the ring opens, in pixels from the top left corner
uniform float uEdge;        // how far in from the edges its colour is left, in pixels (0: none)
uniform float uWake;        // how long the wake behind the front is, in pixels (0: a crest)
uniform float uLine;        // how thick the pale line at the front is, in pixels
uniform float uDots;        // how many specks of light the wake carries, 0..1
uniform float uDpr;
uniform float uLinger;      // how far past an edge the front is when its colour has gone, in screens
uniform vec4  uUnder;       // what a ring comes out from under: its centre and half size, in pixels (no size: nothing)
uniform float uUnderR;      // its corner radius, in pixels
uniform float uUnderA;      // 0..1, how much of it is still kept clear of the band
uniform float uDusk;        // 0..1, how much the page away from uOrigin darkens (while it leans in)
uniform float uTones;       // how far the colours run across the band and along it
uniform float uStops;       // 1: four colours of its own, 0: the palette
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform float uHue;
uniform float uBrightness;
uniform float uSwell;
uniform float uCurve;       // how far the ends trail the middle, in screen heights
uniform float uCenter;      // where the curve centres, 0..1 across
uniform vec3  uPalA;
uniform vec3  uPalB;
uniform vec3  uPalC;
uniform vec3  uPalD;

#define PI 3.14159265359

vec3 pal(float t) {
  if (uStops < 0.5) return uPalA + uPalB * cos(2.0 * PI * (uPalC * t + uPalD));
  // Four colours in a ring, each run into the next.
  float f = fract(t) * 4.0;
  float k = smoothstep(0.0, 1.0, fract(f));
  if (f < 1.0) return mix(uC0, uC1, k);
  if (f < 2.0) return mix(uC1, uC2, k);
  if (f < 3.0) return mix(uC2, uC3, k);
  return mix(uC3, uC0, k);
}

// The page under the band darkens a little while it leans in, least at the point it leans towards.
vec4 dusked(vec4 c) {
  if (uDusk <= 0.0) return c;
  vec2 at = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float near = exp(-distance(at, uOrigin) / (0.45 * min(uRes.x, uRes.y)));
  return vec4(c.rgb, c.a + (1.0 - c.a) * uDusk * (1.0 - near));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 s = vec2(uv.x, 1.0 - uv.y);   // from the top left corner
  // What a ring comes out from under is left clear: the band is drawn around it, not over it.
  float clear = 1.0;
  if (uUnder.z > 0.0) {
    vec2 q = abs(s * uRes - uUnder.xy) - uUnder.zw + uUnderR;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uUnderR;
    clear = mix(1.0, smoothstep(-0.5 * uDpr, 0.5 * uDpr, edge), uUnderA);
  }
  float pos = uTravel.x + uProgress * (uTravel.y - uTravel.x);
  float cross = s.x;
  float unit = uRes.y;   // what d is measured in, in pixels
  float d;
  if (uFrom > 3.5) {
    // A ring: how far out from where it opened, in screen heights.
    d = distance(s * uRes, uOrigin) / uRes.y - pos;
  } else {
    // A band: away from the side it leaves, down the screen from the top.
    bool sideways = uFrom > 1.5;
    float axis = sideways ? s.x : s.y;
    if (sideways) cross = s.y;
    if (mod(uFrom, 2.0) > 0.5) axis = 1.0 - axis;
    float shape = sideways ? uRes.x / uRes.y : uRes.y / uRes.x;
    if (sideways) unit = uRes.x;

    // The ends trail the middle on a parabola.
    float c = (cross - uCenter) / 0.5;
    float cc = clamp(c, -1.0, 1.0);
    d = axis - pos + uCurve * cc * cc;
    // Measured square to the band, not along its travel: its slanted ends would come out thinner.
    // Past the end of the curve (a band centred on something near a side of the screen runs
    // straight from there on) the measure is let go over a quarter of the screen, not at once:
    // the band would change its width along a line.
    float bend = 2.0 * uCurve * cc / 0.5 * (1.0 - smoothstep(1.0, 1.5, abs(c))) * shape;
    d /= sqrt(1.0 + bend * bend);
  }
  if (uWake > 0.5 && uStops > 0.5) {
    // A front with a wake. From the front back: a pale line, the light colour, the vivid one,
    // then the deep one thinning out; ahead of it, a faint dark haze.
    float far = d * unit;
    vec2 at = s * uRes;
    float turn = uFrom > 3.5 ? atan(at.y - uOrigin.y, at.x - uOrigin.x) / (2.0 * PI) : cross;
    float uneven = 1.0 + uTones * (sin(turn * 2.0 * PI * 3.0 + uTime * 0.6) * 0.18 + sin(turn * 2.0 * PI * 7.0 - uTime * 0.4) * 0.08);
    float b = max(-far, 0.0) / (uWake * uneven);
    float a = max(far, 0.0) / (uWake * 0.3);
    vec3 wakeCol = b < 0.07 ? mix(uC3, uC2, b / 0.07) : b < 0.22 ? mix(uC2, uC1, (b - 0.07) / 0.15) : mix(uC1, uC0, clamp((b - 0.22) / 0.4, 0.0, 1.0));
    float wakeA = step(far, 0.0) * min(0.9 * exp(-b * 4.5) + 0.35 * (1.0 - smoothstep(0.35, 1.0, b)), 1.0);
    float hazeA = step(0.0, far) * 0.45 * exp(-a * a * 1.6);
    vec3 rgb = uC0 * 0.45 * hazeA + wakeCol * wakeA;
    float alpha = hazeA + wakeA;

    // Specks of light in the wake, each in a cell of its own, coming and going.
    vec2 cell = floor(at / (16.0 * uDpr));
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 spot = (cell + 0.2 + 0.6 * vec2(fract(h * 17.0), fract(h * 71.0))) * 16.0 * uDpr;
    float speck = step(1.0 - uDots * 0.35, h) * (1.0 - smoothstep(0.5 * uDpr, 1.5 * uDpr, distance(at, spot)));
    speck *= (0.5 + 0.5 * sin(uTime * 3.0 + h * 40.0)) * step(far, 0.0) * (1.0 - smoothstep(0.1, 1.0, b));
    rgb = rgb * (1.0 - speck) + vec3(speck);
    alpha = alpha * (1.0 - speck) + speck;

    // The colour it leaves on the edges of the screen: pale as it arrives, then vivid, then deep, then gone.
    float behindIt = max(-d, 0.0);
    float inset = min(min(at.x, uRes.x - at.x), min(at.y, uRes.y - at.y)) / max(uEdge, 1.0);
    float age = clamp(behindIt / uLinger, 0.0, 1.0);
    vec3 rimCol = age < 0.12 ? mix(uC3, uC2, age / 0.12) : age < 0.4 ? mix(uC2, uC1, (age - 0.12) / 0.28) : mix(uC1, uC0, (age - 0.4) / 0.6);
    rimCol = mix(rimCol, uC0, clamp(inset * 0.6, 0.0, 1.0));
    float rimA = exp(-inset * inset) * smoothstep(0.0, 0.04, behindIt) * (1.0 - smoothstep(0.55, 1.0, age)) * step(0.5, uEdge);
    rgb = rgb * (1.0 - rimA) + rimCol * rimA;
    alpha = alpha * (1.0 - rimA) + rimA;

    // The line at the front, over all of it.
    float line = 0.85 * exp(-far * far / (uLine * uLine));
    rgb = rgb * (1.0 - line) + mix(uC3, vec3(1.0), 0.6) * line;
    alpha = alpha * (1.0 - line) + line;

    float k = min(uAlpha, 1.0);
    gl_FragColor = dusked(vec4(rgb * uBrightness * k, alpha * k) * clear);
    return;
  }

  float band = exp(-d * d * uTight);

  // The slope of the crest, as if it stood up from the page: the colours turn with it.
  float slope = -2.0 * d * uTight * band;
  vec3 N = normalize(vec3(0.0, -slope * 0.18, 1.0));

  // A short, faint wake behind the crest, and a halo while it is mid-screen.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;
  float halo = exp(-d * d * 2.5) * 0.05 * 4.0 * uProgress * (1.0 - uProgress);
  // The colour it leaves on the edges of the screen, where it has passed.
  vec2 px = s * uRes;
  float inset = min(min(px.x, uRes.x - px.x), min(px.y, uRes.y - px.y)) / max(uEdge, 1.0);
  float rim = exp(-inset * inset) * smoothstep(0.0, 0.12, behind) * step(0.5, uEdge);
  float intensity = clamp(max(band, trail) + halo * (1.0 - band) + rim, 0.0, 1.0);

  float ripple = sin(cross * 12.0 + uv.y * 3.0 + uTime * 0.40) * 0.015;
  float t = N.y * 0.08 + uv.y * 0.90 + cross * 0.16 + ripple + uHue + uTime * 0.04;
  // Several tones at once: the colours run across the band, front to back, and drift along it.
  float along = uFrom > 3.5 ? atan(s.y * uRes.y - uOrigin.y, s.x * uRes.x - uOrigin.x) / (2.0 * PI) : cross;
  t += uTones * (d * 2.4 + sin(along * 2.0 * PI * 2.0 + uTime * 0.30) * 0.14 + sin(along * 2.0 * PI * 5.0 - uTime * 0.22) * 0.06);
  // Neighbouring hues run into one another instead of standing in lanes (less so with tones on: they would run into one).
  float near = mix(0.18, 0.05, clamp(uTones, 0.0, 1.0));
  vec3 col = (pal(t) * 0.50 + pal(t - near) * 0.25 + pal(t + near) * 0.25) * uBrightness;

  vec3 H = normalize(normalize(vec3(0.35, 0.55, 0.9)) + vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
  float spec = pow(clamp(dot(N, H), 0.0, 1.0), 80.0);

  // Weaker as it comes on and as it leaves the screen.
  float entry = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));
  float bodyA = intensity * uAlpha * entry;
  float high = band * uAlpha * entry * uSwell;
  vec3 emit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * high;
  gl_FragColor = dusked(vec4(col * bodyA + emit, min(bodyA + (fresnel * 0.4 + spec * 0.9) * high, 1.0)) * clear);
}`;
let ts;
function dh() {
  if (ts !== void 0) return ts;
  ts = null;
  const e = document.createElement("canvas"), t = e.getContext("webgl", { alpha: !0, antialias: !1, premultipliedAlpha: !0, depth: !1, stencil: !1 });
  if (!t) return null;
  const a = (r, l) => {
    const c = t.createShader(r);
    return c ? (t.shaderSource(c, l), t.compileShader(c), c) : null;
  }, s = a(t.VERTEX_SHADER, ch), o = a(t.FRAGMENT_SHADER, uh), n = t.createProgram();
  if (!s || !o || !n) return null;
  if (t.attachShader(n, s), t.attachShader(n, o), t.linkProgram(n), !t.getProgramParameter(n, t.LINK_STATUS))
    return console.warn("[sweep] the band shader failed to compile", t.getShaderInfoLog(o)), null;
  t.useProgram(n), t.bindBuffer(t.ARRAY_BUFFER, t.createBuffer()), t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), t.STATIC_DRAW);
  const i = t.getAttribLocation(n, "a");
  t.enableVertexAttribArray(i), t.vertexAttribPointer(i, 2, t.FLOAT, !1, 0, 0);
  const u = {};
  for (const r of ["uRes", "uTime", "uProgress", "uAlpha", "uTight", "uTravel", "uHue", "uBrightness", "uSwell", "uCurve", "uCenter", "uFrom", "uOrigin", "uEdge", "uWake", "uLine", "uDots", "uDpr", "uLinger", "uUnder", "uUnderR", "uUnderA", "uDusk", "uTones", "uStops", "uC0", "uC1", "uC2", "uC3", "uPalA", "uPalB", "uPalC", "uPalD"]) u[r] = t.getUniformLocation(n, r);
  return e.setAttribute("aria-hidden", "true"), e.setAttribute("data-glass-skip", ""), e.setAttribute("data-sweep-band", ""), e.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0", e.addEventListener("webglcontextlost", () => {
    e.remove(), ts = void 0;
  }), vl(), ts = { canvas: e, gl: t, at: u, hue: Math.random() * 0.4, born: performance.now() }, ts;
}
function vl() {
  if (document.querySelector("style[data-sweep-css]")) return;
  const e = document.createElement("style");
  e.setAttribute("data-sweep-css", ""), e.textContent = lh, document.head.appendChild(e);
}
function tn(e) {
  const t = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
  let a = t.nextNode();
  for (; a; ) {
    let s = !0;
    if (!e.has(a) && !a.hasAttribute("data-glass-gather") && !a.hasAttribute("data-sweep-band")) {
      const o = getComputedStyle(a), n = o.getPropertyValue("view-transition-name");
      n && n !== "none" && (a.setAttribute("data-sweep-unnamed", ""), e.add(a)), s = o.display !== "none";
    }
    a = s ? t.nextNode() : hh(t);
  }
}
function hh(e) {
  do
    if (e.nextSibling()) return e.currentNode;
  while (e.parentNode());
  return null;
}
function bl(e) {
  for (const t of e) t.removeAttribute("data-sweep-unnamed");
  e.clear();
}
let ms;
const fh = 393 * 852, ph = 2e6, mh = { anticipation: 0, pull: 0, inhale: 0, gatherGlow: 0, gatherDots: 0 };
function gh() {
  if (ms !== void 0) return ms;
  ms = null;
  const e = document.createElement("canvas"), t = new rh(e, { alpha: !0 });
  if (!t.ok) return null;
  e.setAttribute("aria-hidden", "true"), e.setAttribute("data-glass-skip", ""), e.setAttribute("data-sweep-band", ""), e.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";
  const a = document.createElement("canvas");
  a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none";
  const s = { canvas: e, renderer: t, picture: a, cut: null };
  e.addEventListener("webglcontextlost", () => {
    e.remove(), a.remove(), ms = void 0;
  }), vl();
  try {
    const o = document.createElement("style");
    o.setAttribute("data-sweep-cut", ""), document.head.appendChild(o);
    const n = o.sheet;
    n && (n.insertRule("html[data-sweep]::view-transition-old(root) {}", 0), n.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}", 1), s.cut = [n.cssRules[0], n.cssRules[1]]);
  } catch {
  }
  return ms = s, s;
}
const vh = (e) => {
  const [t, a, s] = wl(e);
  return [t * 255, a * 255, s * 255];
}, Os = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a, e[2] + (t[2] - e[2]) * a];
function bh(e, t) {
  if (e) {
    const [s, o, n, i] = [0, 1, 2, 3].map((u) => vh(e[u % e.length]));
    return { colors: [o, n, s, i, o, Os(n, i, 0.5), Os(o, s, 0.5)], ahead: i, behind: s };
  }
  const a = (s) => [0, 1, 2].map((o) => K(t.a[o] + t.b[o] * Math.cos(2 * Math.PI * (t.c[o] * s + t.d[o]))) * 255);
  return { colors: [0, 1, 2, 3, 4, 5, 6].map((s) => a(s / 7)), ahead: Os(a(0.2), [255, 255, 255], 0.45), behind: Os(a(0.7), [0, 0, 0], 0.3) };
}
let Xo = null;
function xh(e) {
  if (!Xo) {
    const n = document.createElement("canvas");
    n.width = n.height = 1, Xo = n.getContext("2d", { willReadFrequently: !0 });
  }
  if (!Xo) return !1;
  Xo.clearRect(0, 0, 1, 1), Xo.fillStyle = e, Xo.fillRect(0, 0, 1, 1);
  const [t, a, s] = Xo.getImageData(0, 0, 1, 1).data, o = (n) => (n /= 255) <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
  return 0.2126 * o(t) + 0.7152 * o(a) + 0.0722 * o(s) > 0.3;
}
function wh({ point: e, keep: t, under: a, work: s, change: o, S: n, from: i, colors: u, taken: r, finishOnInput: l, engine: c, w: h }) {
  Po = !0;
  const g = t instanceof HTMLElement ? t : null, k = g?.contains(document.activeElement) ? document.activeElement : null;
  g && (g.inert = !0);
  const w = () => {
    !g || !g.inert || (g.inert = !1, k?.isConnected && document.activeElement === document.body && k.focus({ preventScroll: !0 }));
  }, { canvas: x, renderer: M, picture: v } = h, R = document.documentElement, S = innerWidth, f = innerHeight, b = devicePixelRatio || 1, m = typeof document.startViewTransition == "function" && S * f * b * b <= ph, p = r?.lean.canvas.isConnected ? r : null, E = !p;
  let C = p?.lean ?? null;
  const F = p?.gather ?? 0, X = p?.haze ?? 0, z = Ml(t, e, n.sink, F), _ = () => n.beat > 0 ? Ho(n.beat) : void 0, Q = i === "center", le = Q ? "center" : i === "left" || i === "right" ? "horizontal" : "vertical", V = i === "right", se = i === "top", oe = K(Math.sqrt(S * f / fh), 0.6, 2.2), W = S / oe, I = f / oe, Me = Nd(le), pe = Me;
  for (const [ge, ke] of Object.entries({ ...Q && !E ? mh : null, ...n.wave })) typeof ke == "number" && Number.isFinite(ke) && (pe[ge] = ke);
  Me.palette = bh(u, n.palette), Me.cornerRadius = 0, Me.hairlineWidth /= Math.sqrt(oe), Me.particleSize /= Math.sqrt(oe);
  const J = xh(Wo(document.body)), j = J ? Dd(Me) : Me, Ce = fl(j), Xe = Qd(j), Tt = { data: new Float32Array(Xe.length * 3), count: 0 }, Ve = ml(), et = { x: 0, y: 0, a: 0 }, tt = Q && a?.isConnected ? a.getBoundingClientRect() : null, Ut = V ? S - e.x : e.x, Se = se ? f - e.y : e.y;
  let ft;
  if (Q) ft = tt && tt.width > 0 ? { x: tt.left, y: tt.top, w: tt.width, h: tt.height } : { x: Ut - 29 * oe, y: Se - 29 * oe, w: 58 * oe, h: 58 * oe };
  else if (le === "horizontal") {
    const ge = f - 48 * oe;
    ft = { x: -20 * oe, y: (f - ge) / 2, w: 40 * oe, h: ge };
  } else {
    const ge = S - 48 * oe;
    ft = { x: (S - ge) / 2, y: f - 20 * oe, w: ge, h: 40 * oe };
  }
  const Te = { x: ft.x / oe, y: ft.y / oe, w: ft.w / oe, h: ft.h / oe }, Oe = rr(S, f), wt = Math.max(1, Math.round(S * Oe)), ut = Math.max(1, Math.round(f * Oe)), ce = (ge) => ge.hasAttribute("data-glass-skip") || m && ge === t, L = () => {
    v.remove(), v.width = v.height = 0;
  }, de = (ge) => {
    v.isConnected || document.body.appendChild(v), (v.width !== wt || v.height !== ut) && (v.width = wt, v.height = ut);
    const ke = v.getContext("2d");
    return ke ? (ke.setTransform(V ? -Oe : Oe, 0, 0, se ? -Oe : Oe, V ? wt : 0, se ? ut : 0), ke.globalAlpha = 1, ke.fillStyle = Wo(document.body), ke.fillRect(0, 0, S, f), Uo(ke, document.body, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: S, bottom: f }, skip: ce }), M.setScreen(v, W, I, j.blur, ge), !0) : !1;
  };
  x.width = wt, x.height = ut, x.style.width = `${S}px`, x.style.height = `${f}px`, x.style.transform = V || se ? `scale(${V ? -1 : 1}, ${se ? -1 : 1})` : "", M.clear();
  const G = (ge = 0, ke = 0) => {
    const Ae = Ve.radius - en;
    if (Ae <= 0) return "none";
    const Be = [], $e = (Wt, ba) => Be.push(`${(Wt - ge).toFixed(1)}px ${(ba - ke).toFixed(1)}px`);
    for (const [Wt, ba] of [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]]) $e(Wt * S, ba * f);
    const bt = Math.cos(Ve.tilt), yt = Math.sin(Ve.tilt);
    for (let Wt = 0; Wt <= 56; Wt++) {
      const ba = Wt / 56 * Math.PI * 2, ya = ((Math.cos(ba) >= 0 ? Ve.spine : -Ve.spine) + Ae * Math.cos(ba)) / Ve.squash, xa = Ae * Math.sin(ba), Ea = (Ve.ox + bt * ya - yt * xa) * oe, qt = (Ve.oy + yt * ya + bt * xa) * oe;
      $e(V ? S - Ea : Ea, se ? f - qt : qt);
    }
    return `polygon(evenodd, ${Be.join(", ")})`;
  }, it = en + j.swell + 12;
  let je = "waiting";
  const Ge = performance.now();
  let $t = 0, st = 0, Bt = 0, va = 1, oa = { gather: F, haze: X }, Ye = !1, Ze = null, nt = null;
  const Pt = /* @__PURE__ */ new Set(), zt = () => {
    for (const ge of h.cut ?? []) ge.style.clipPath = "";
  }, dt = () => {
    const ge = Ze, ke = (!!ge || !m && Ye) && !Ve.hasCleared;
    Ze = null, ge?.skipTransition(), m || (pa(), ke || M.clearScreen("content")), C?.end(), C = null, w(), ke && Ye && (Ye = !1, de("content"), L());
  }, Ht = (ge) => {
    dt(), ge instanceof PointerEvent && ge.isPrimary && ge.button === 0 && yl(ge);
  }, pa = () => {
    const ge = !!Ze;
    Ze = null, nt?.cancel(), nt = null, zt();
    for (const ke of Ms) removeEventListener(ke, Ht, !0);
    R.removeAttribute("data-sweep"), bl(Pt), t?.removeAttribute("data-sweep-kept"), ge && je === "run" && dt();
  }, ie = () => {
    Bt = performance.now(), va = oa.gather, je = "run";
  }, re = (ge) => ge.catch(() => {
  }).then(() => {
    Po && (dt(), Ye = !1, de("content"), L(), requestAnimationFrame(ie));
  }), xe = () => {
    if (je = "turn", C?.still(), de("content"), !m) {
      M.setSize(W, I), M.render(null, j, Vr(0, W, I, 0, j.rimPulse), null, { floor: 1 }), document.body.appendChild(x), C?.end(), C = null, R.setAttribute("data-sweep", "");
      let Be = Promise.resolve(), $e = !1;
      (async () => {
        if (Be = Promise.resolve().then(o), $e = !await Promise.race([Be.then(() => !0, () => !0), Ho(jn).then(() => !1)]), !!Po) {
          if ($e) {
            L(), re(Be);
            return;
          }
          Ye = de("revealed"), L();
          for (const bt of Ms) addEventListener(bt, Ht, { capture: !0, passive: !0 });
          ie();
        }
      })();
      return;
    }
    document.body.appendChild(x), tn(Pt), R.setAttribute("data-sweep", ""), tt && t?.setAttribute("data-sweep-kept", "");
    let ge = Promise.resolve(), ke = !1;
    const Ae = document.startViewTransition(async () => {
      ge = Promise.resolve().then(o), ke = !await Promise.race([ge.then(() => !0, () => !0), Ho(jn).then(() => !1)]), ke || (Ye = de("revealed"), L(), tn(Pt));
    });
    Ze = Ae, Ae.finished.catch(() => {
    }).then(pa), Ae.ready.then(
      () => {
        if (ke) {
          Ae.skipTransition(), L(), re(ge);
          return;
        }
        if (tt)
          try {
            nt = R.animate({ opacity: [1, 0] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" }), nt.pause();
          } catch {
          }
        for (const Be of Ms) addEventListener(Be, Ht, { capture: !0, passive: !0 });
        ie();
      },
      () => {
        L(), re(ge);
      }
    );
  }, we = () => {
    C?.end(), C = null, z.end(), Ze?.skipTransition(), m || pa(), zt(), x.remove(), L(), M.releaseScreens(), x.width = x.height = 1, Po = !1, w();
  };
  Promise.all([s, Ho(E ? 0 : n.gather)]).then(_).then(
    () => {
      $t = performance.now(), st = oa.gather, je = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    we
  );
  const Qe = tt ? Math.max(...[tt.left, tt.right].flatMap((ge) => [tt.top, tt.bottom].map((ke) => Math.hypot(ge - (tt.left + tt.width / 2), ke - (tt.top + tt.height / 2))))) : 0;
  return c.drive(() => {
    if (!Po) return !1;
    const ge = performance.now();
    let { gather: ke, haze: Ae } = oa;
    if (E && je === "snap")
      return xe(), !0;
    if (E && je === "waiting") return !0;
    if (je === "waiting" || je === "snap") {
      const Be = K((ge - Ge) / (n.gather + n.beat));
      if (ke = F + Math.max(0, n.hold - F) * mo(Be) * Be, Ae = X, je === "snap") {
        const $e = Math.max(n.strike, st), bt = $e > 0 ? n.snap * (1 - st / $e) : 0, yt = bt > 0 ? K((ge - $t) / bt) : 1;
        if (ke = st + ($e - st) * xl(yt), Ae = X + (1 - X) * mo(yt), yt >= 1)
          return oa = { gather: ke, haze: Ae }, C?.lean(ke, Ae), z.to(ke), xe(), !0;
      }
    } else if (je === "run") {
      if (M.lost)
        return we(), !1;
      const Be = ge - Bt, $e = K(Be / (Ce * 1e3)), bt = Math.max(0, 1 - Math.max(0, Be - j.anticipation * 1e3) / Math.max(1, n.letGo)) ** 2;
      if (ke = va * bt, Ae = Math.min(1, va) * bt, $e >= 1)
        return we(), !1;
      if (Yd($e, Te, W, I, j, null, Ve), Ze) {
        if (Ve.hasCleared) dt();
        else if (h.cut) {
          h.cut[0].style.clipPath = G();
          const Wt = C?.canvas.getBoundingClientRect();
          h.cut[1].style.clipPath = Wt ? G(Wt.left, Wt.top) : "";
        }
        nt && (nt.currentTime = mo(K((Ve.radius * oe - Qe - 24) / (0.3 * f))) * 1e3);
      } else !m && R.hasAttribute("data-sweep") && Ve.hasCleared && dt();
      let yt = 0;
      for (const Wt of Xe)
        Jd(Wt, Ve, Te, j, et), !(et.a <= 2e-3) && (Tt.data[yt * 3] = et.x, Tt.data[yt * 3 + 1] = et.y, Tt.data[yt * 3 + 2] = Math.floor(Wt.size * 10) + Math.min(et.a, 0.999), yt++);
      Tt.count = yt, M.setSize(W, I), M.setBlur(j.blur), M.render(Ve, j, Vr($e * Ce, W, I, 0, j.rimPulse), Tt, { floor: 0, gain: 1, round: !0, same: !Ye, light: J, release: Ye ? it : 0, carryOld: !m && Ye });
    }
    return oa = { gather: ke, haze: Ae }, C?.lean(ke, Ae), z.to(ke), !0;
  }), !0;
}
const mo = (e) => e * e * (3 - 2 * e), xl = (e) => 1 - (1 - e) ** 3, wl = (e) => {
  const t = e.replace("#", ""), a = parseInt(t.length === 3 ? t.replace(/./g, "$&$&") : t, 16) || 0;
  return [(a >> 16) / 255, (a >> 8 & 255) / 255, (a & 255) / 255];
}, Ho = (e) => new Promise((t) => setTimeout(t, e));
function yl(e) {
  const t = (o) => {
    if (s(), o.target !== document.documentElement) return;
    const n = document.elementFromPoint(e.clientX, e.clientY);
    !(n instanceof HTMLElement) || n === document.documentElement || (o.stopImmediatePropagation(), n.closest("a[href], button, input, select, textarea, summary, [tabindex]")?.focus({ preventScroll: !0 }), n.click());
  }, a = setTimeout(() => s(), 1500), s = () => {
    clearTimeout(a), removeEventListener("click", t, !0);
  };
  addEventListener("click", t, !0);
}
function yh({ zone: e, along: t, lag: a, center: s, sideways: o, far: n }) {
  const r = a + e, l = Math.ceil((r + e + 1.5 * t) / 4), c = l * 4, h = document.createElement("canvas");
  h.width = o ? l : 96, h.height = o ? 96 : l;
  const g = h.getContext("2d");
  if (!g) return null;
  const k = g.createImageData(h.width, h.height);
  for (let M = 0; M < 96; M++) {
    const v = K(((M + 0.5) / 96 - s) / 0.5, -1, 1), R = r - a * v * v;
    for (let S = 0; S < l; S++) {
      const f = K(((S + 0.5) * 4 - R + e) / (2 * e)), b = n ? l - 1 - S : S;
      k.data[(o ? M * h.width + b : b * h.width + M) * 4 + 3] = Math.round(255 * f * f * (3 - 2 * f));
    }
  }
  g.putImageData(k, 0, 0);
  const w = h.toDataURL("image/png"), x = new Image();
  return x.src = w, x.decode?.().catch(() => {
  }), { url: w, length: c, crest: r, read: x };
}
let Po = !1;
const Mh = () => typeof document < "u" && !document.hidden && typeof document.startViewTransition == "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches, kh = (e, t, a, s) => Id(e, { span: t ?? Math.min(innerWidth, innerHeight), keep: a, soft: Sh(a), above: s, skip: a && ((o) => o === a) }), Sh = (e) => {
  if (!e?.hasAttribute("data-sweep-keep")) return 0;
  const t = getComputedStyle(e);
  return Math.max(0, Math.min(parseFloat(t.paddingTop), parseFloat(t.paddingRight), parseFloat(t.paddingBottom), parseFloat(t.paddingLeft)) || 0);
};
function Ml(e, t, a, s) {
  const o = a > 0 && e instanceof HTMLElement ? e : null;
  if (!o) return { to: (u) => {
  }, end: () => {
  } };
  const n = o.getBoundingClientRect(), i = { origin: o.style.transformOrigin, transform: o.style.transform };
  return o.style.transformOrigin = `${t.x - n.left}px ${t.y - n.top}px`, {
    to: (u) => {
      o.style.transform = `scale(${(1 / (1 + a * Ra.pull * Math.max(0, u - s))).toFixed(4)})`;
    },
    end: () => {
      o.style.transformOrigin = i.origin, o.style.transform = i.transform;
    }
  };
}
let jr = null;
function Th(e) {
  return Eh(e, !1);
}
function Eh({ at: e, keep: t, under: a = t, span: s, above: o, tune: n, work: i, change: u, ...r }, l) {
  const c = { ...gl, ...n }, h = r.from ?? c.from, g = r.colors !== void 0 ? r.colors : c.colors, k = jr;
  jr = null;
  const w = Mh() && !Po ? go() : null, x = w && c.look === "wave" ? gh() : null;
  if (w && x) return wh({ point: e, keep: t, under: a, work: i, change: u, S: c, from: h, colors: g?.length ? g : null, taken: k, finishOnInput: l, engine: w, w: x });
  const M = w && dh();
  if (!w || !M)
    return k?.lean.end(), !1;
  Po = !0;
  const v = t instanceof HTMLElement ? t : null, R = v?.contains(document.activeElement) ? document.activeElement : null;
  v && (v.inert = !0);
  const { canvas: S, gl: f, at: b } = M, m = document.documentElement, p = innerWidth, E = innerHeight, C = rr(p, E), F = k?.lean.canvas.isConnected ? k : null;
  let X = F ? F.lean : kh(e, s, t, o);
  const z = F?.gather ?? 0, _ = F?.haze ?? 0, Q = Ml(t, e, c.sink, z), le = () => c.beat > 0 ? Ho(c.beat) : void 0, V = g?.length ? g : null, se = h === "center", oe = h === "left" || h === "right", W = h === "bottom" || h === "right", I = c.wake > 0 && !!V, Me = Math.max(0.2, c.linger), pe = I ? Me : Math.max(0.2, Math.sqrt(4.6 / c.tight)), J = Math.hypot(Math.max(e.x, p - e.x), Math.max(e.y, E - e.y)) / E, j = se ? { start: 0, end: J + pe } : { start: -0.2, end: 1 + pe + c.curve }, Ce = K(oe ? e.y / E : e.x / p), Xe = (re, xe) => {
    const we = W ? 1 - xe : xe;
    return oe ? [we * p, re * E] : [re * p, we * E];
  }, Tt = (re, xe = 0, we = 0) => {
    const Qe = j.start + (j.end - j.start) * re, ge = [], ke = (Ae, Be) => ge.push(`${(Ae - xe).toFixed(1)}px ${(Be - we).toFixed(1)}px`);
    if (se) {
      const Ae = [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]];
      for (const [Be, $e] of Ae) ke(Be * p, $e * E);
      for (let Be = 0; Be <= 48; Be++) {
        const $e = Be / 48 * Math.PI * 2;
        ke(e.x + Math.cos($e) * Qe * E, e.y + Math.sin($e) * Qe * E);
      }
      return `polygon(evenodd, ${ge.join(", ")})`;
    }
    for (let Ae = 0; Ae <= 32; Ae++) {
      const Be = -0.02 + 1.04 * Ae / 32, $e = K((Be - Ce) / 0.5, -1, 1);
      ke(...Xe(Be, Qe - c.curve * $e * $e));
    }
    return ke(...Xe(1.02, Qe + 3)), ke(...Xe(-0.02, Qe + 3)), `polygon(${ge.join(", ")})`;
  }, Ve = oe ? p : E, et = se ? 0 : Math.max(0, c.soft) * 0.5 * Ve / Math.sqrt(c.tight), tt = et > 0 ? yh({ zone: et, along: Ve, lag: c.curve * Ve, center: Ce, sideways: oe, far: W }) : null, Ut = ((se ? J : 1 + c.curve + et / Ve) - j.start) / (j.end - j.start);
  S.width = Math.round(p * C), S.height = Math.round(E * C), S.style.width = `${p}px`, S.style.height = `${E}px`, f.viewport(0, 0, S.width, S.height), f.uniform2f(b.uRes, S.width, S.height), f.uniform1f(b.uTight, c.tight), f.uniform2f(b.uTravel, j.start, j.end), f.uniform1f(b.uHue, M.hue), f.uniform1f(b.uBrightness, m.getAttribute("data-theme") === "dark" ? c.dim : c.brightness), f.uniform1f(b.uSwell, c.swell), f.uniform1f(b.uCurve, c.curve), f.uniform1f(b.uCenter, Ce), f.uniform1f(b.uFrom, ih.indexOf(h)), f.uniform2f(b.uOrigin, e.x * C, e.y * C), f.uniform1f(b.uEdge, c.edge * C), f.uniform1f(b.uTones, c.tones), f.uniform1f(b.uWake, c.wake * C), f.uniform1f(b.uLine, Math.max(0.5, c.line) * C), f.uniform1f(b.uDots, c.dots), f.uniform1f(b.uDpr, C), f.uniform1f(b.uLinger, Me);
  const Se = se && a ? a.getBoundingClientRect() : null, ft = () => {
    const re = a?.isConnected ? a.getBoundingClientRect() : null;
    if (!a || !re || re.width <= 0) return;
    const xe = Math.min(re.width / 2, re.height / 2, parseFloat(getComputedStyle(a).borderTopLeftRadius) || 0);
    f.uniform4f(b.uUnder, (re.left + re.width / 2) * C, (re.top + re.height / 2) * C, re.width / 2 * C, re.height / 2 * C), f.uniform1f(b.uUnderR, xe * C);
  };
  f.uniform4f(b.uUnder, 0, 0, 0, 0), Se && ft();
  const Te = Se ? Math.max(Math.hypot(Se.left - e.x, Se.top - e.y), Math.hypot(Se.right - e.x, Se.top - e.y), Math.hypot(Se.left - e.x, Se.bottom - e.y), Math.hypot(Se.right - e.x, Se.bottom - e.y)) : 0, Oe = [(Te + 24) / (j.end * E), (Te + 24) / (j.end * E) + 0.3 / j.end].map((re) => K(re, 0, 0.98)), wt = (re) => 1 - mo(K((re - Oe[0]) / Math.max(1e-3, Oe[1] - Oe[0])));
  if (f.uniform1f(b.uStops, V ? 1 : 0), V) for (let re = 0; re < 4; re++) f.uniform3f(b[`uC${re}`], ...wl(V[re % V.length]));
  const { a: ut, b: ce, c: L, d: de } = c.palette;
  f.uniform3f(b.uPalA, ut[0], ut[1], ut[2]), f.uniform3f(b.uPalB, ce[0], ce[1], ce[2]), f.uniform3f(b.uPalC, L[0], L[1], L[2]), f.uniform3f(b.uPalD, de[0], de[1], de[2]), f.clearColor(0, 0, 0, 0), f.clear(f.COLOR_BUFFER_BIT), document.body.appendChild(S);
  const G = c.hold >= c.strike;
  let it = "waiting";
  const je = performance.now();
  let Ge = 0, $t = 0, st = 0, Bt = 1, va = 1, oa = { gather: z, haze: _, progress: 0, strength: 0 }, Ye = null, Ze = [];
  const nt = /* @__PURE__ */ new Set(), Pt = () => {
    Ye?.skipTransition(), X?.end(), X = null;
  }, zt = (re) => {
    Pt(), re instanceof PointerEvent && re.isPrimary && re.button === 0 && yl(re);
  }, dt = () => {
    Ye = null;
    for (const re of Ze) re.cancel();
    Ze = [];
    for (const re of Ms) removeEventListener(re, zt, !0);
    m.removeAttribute("data-sweep"), bl(nt), t?.removeAttribute("data-sweep-kept"), it === "run" && Pt();
  }, Ht = () => {
    st = performance.now(), Bt = oa.strength, va = oa.gather, it = "run";
  }, pa = () => {
    it = "turn", X?.still(), tn(nt), m.setAttribute("data-sweep", ""), Se && t?.setAttribute("data-sweep-kept", "");
    let re = Promise.resolve(), xe = !1;
    const we = document.startViewTransition(async () => {
      re = Promise.resolve().then(u), xe = !await Promise.race([re.then(() => !0, () => !0), Ho(jn).then(() => !1)]), xe || tn(nt);
    });
    Ye = we, we.finished.catch(() => {
    }).then(dt), we.ready.then(
      () => {
        if (xe) {
          we.skipTransition(), re.catch(() => {
          }).then(() => {
            Pt(), requestAnimationFrame(Ht);
          });
          return;
        }
        const Qe = (Be, $e = 0, bt = 0) => {
          try {
            const yt = m.animate({ clipPath: [Tt(0, $e, bt), Tt(1, $e, bt)] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: Be });
            yt.pause(), Ze.push(yt);
          } catch {
          }
        }, ge = (Be, $e = 0, bt = 0) => {
          if (!tt) return !1;
          try {
            const yt = (xa) => {
              const Ea = (j.start + (j.end - j.start) * xa) * Ve - tt.crest, qt = W ? Ve - Ea - tt.length : Ea;
              return oe ? `${(qt - $e).toFixed(1)}px ${-bt}px` : `${-$e}px ${(qt - bt).toFixed(1)}px`;
            }, Wt = oe ? `${tt.length}px ${E}px` : `${p}px ${tt.length}px`, ba = `url("${tt.url}")`, ya = m.animate(
              { maskImage: [ba, ba], maskSize: [Wt, Wt], maskRepeat: ["no-repeat", "no-repeat"], maskPosition: [yt(0), yt(1)] },
              { duration: 1e3, fill: "both", easing: "linear", pseudoElement: Be }
            );
            return ya.pause(), Ze.push(ya), !0;
          } catch {
            return !1;
          }
        }, ke = (Be, $e = 0, bt = 0) => {
          ge(Be, $e, bt) || Qe(Be, $e, bt);
        };
        ke("::view-transition-old(root)");
        const Ae = X?.canvas.getBoundingClientRect();
        if (Ae && ke("::view-transition-new(sweep-lean)", Ae.left, Ae.top), Se)
          try {
            const Be = m.animate({ opacity: [1, 1, 0, 0], offset: [0, Oe[0], Oe[1], 1] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" });
            Be.pause(), Ze.push(Be);
          } catch {
          }
        for (const Be of Ms) addEventListener(Be, zt, { capture: !0, passive: !0 });
        Ht();
      },
      // No transition after all (the browser skipped it): the band still runs, over the new page.
      () => re.catch(() => {
      }).then(() => {
        Pt(), Ht();
      })
    );
  }, ie = () => {
    X?.end(), X = null, Q.end(), Ye?.skipTransition(), S.remove(), S.width = S.height = 1, Po = !1, v && (v.inert = !1, R?.isConnected && document.activeElement === document.body && R.focus({ preventScroll: !0 }));
  };
  return Promise.all([i, Ho(c.gather)]).then(le).then(
    () => {
      Ge = performance.now(), $t = oa.gather, it = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    ie
  ), w.drive(() => {
    if (!Po) return !1;
    const re = performance.now();
    let { gather: xe, haze: we, progress: Qe, strength: ge } = oa, ke = { along: 0, ring: 0 };
    if (it === "waiting" || it === "snap") {
      const Ae = K((re - je) / (c.gather + c.beat));
      if (xe = z + Math.max(0, c.hold - z) * mo(Ae) * Ae, we = G ? Math.max(_, Math.min(1, xe)) : _, ge = (G ? 1 : 0.55) * mo(Ae), Qe = c.peek * mo(Ae), it === "snap") {
        const Be = Math.max(c.strike, $t), $e = Be > 0 ? c.snap * (1 - $t / Be) : 0, bt = $e > 0 ? K((re - Ge) / $e) : 1;
        xe = $t + (Be - $t) * xl(bt), we = _ + (1 - _) * mo(bt), ge = Math.max(ge, mo(bt)), bt >= 1 && pa();
      }
    } else if (it === "run") {
      const Ae = re - st, Be = K(Ae / c.run), $e = Math.max(0, 1 - Ae / c.release) ** 2;
      xe = va * $e, we = Math.min(1, va) * $e;
      const bt = c.rippleRun > 0 ? K(Ae / c.rippleRun) : 1;
      ke = { along: Ra.peek + (1 - Ra.peek) * (1 - (1 - bt) ** 2.4), ring: c.ripple * (1 - bt) ** 1.2 * mo(K(Ae / c.ramp)) }, Qe = c.peek + (1 - c.peek) * (1 - (1 - Be) ** 2.4), ge = (I ? 1 - mo(K((Be - 0.7) / 0.3)) : (1 - Be) ** 1.2) * (Bt + (1 - Bt) * mo(K(Ae / c.ramp)));
      for (const yt of Ze) yt.currentTime = K(Qe) * 1e3;
      if (Ye && Qe >= Ut && Pt(), Be >= 1)
        return ie(), !1;
    }
    return oa = { gather: xe, haze: we, progress: Qe, strength: ge }, X?.lean(xe, we), Q.to(xe), X?.ripple(ke.along, ke.ring), f.uniform1f(b.uTime, (re - M.born) / 1e3), f.uniform1f(b.uProgress, Qe), f.uniform1f(b.uAlpha, K(ge * c.alpha, 0, 1.5)), f.uniform1f(b.uUnderA, it === "run" ? wt(Qe) : 1), f.uniform1f(b.uDusk, K(c.dusk) * K(xe)), Se && ft(), f.clear(f.COLOR_BUFFER_BIT), f.drawArrays(f.TRIANGLE_STRIP, 0, 4), !0;
  }), !0;
}
function Rh(e, t = gl.from) {
  const a = e.getBoundingClientRect(), s = t === "center" && e.matches('[role="slider"]'), o = { x: s ? a.right - a.height / 2 : a.left + a.width / 2, y: a.top + a.height / 2 };
  let n = 0;
  for (const c of document.querySelectorAll("[data-sweep-above]")) n = Math.max(n, c.getBoundingClientRect().bottom);
  const i = n < o.y ? n : 0, u = t === "top" ? { x: o.x, y: i } : t === "bottom" ? { x: o.x, y: innerHeight } : t === "left" ? { x: 0, y: o.y } : t === "right" ? { x: innerWidth, y: o.y } : o, r = t === "center" && n < o.y ? (o.y - n) / Ra.reach : 1 / 0, l = s && e.querySelector('[data-glass-slide="disc"]') || e;
  return { at: u, keep: e.closest("[data-sweep-keep]") ?? e, under: l, span: Math.min(innerWidth, innerHeight, r), above: i, from: t };
}
const Ch = ["type", "data-state", "aria-busy", "aria-disabled", "disabled"], Ah = ["data-glass-letter"], Fh = ["data-glass-in"], Lh = ["data-glass-in"], Ph = { class: "sr-only" }, $h = {
  role: "status",
  class: "sr-only"
}, Bh = 0.54, zh = 0.6, Ih = `
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`;
const Zr = 120, Qr = 0.6, Da = { tint: 0.6, darkTint: 0.6, dark: [0, 0, 0], blur: 10.25, frostMix: 0.89, frostEdge: 1.15, saturation: 1.5, bendCurve: 12, bendDepth: 0.7 }, Hh = 0.92, Lo = { alpha: 0.08, darkAlpha: 0.79, width: 0.3 }, qs = {
  tint: Da.tint,
  blur: Da.blur,
  optics: {
    borderColor: "#000000",
    borderAlpha: Lo.alpha,
    borderWidth: Lo.width,
    frostMix: Da.frostMix,
    frostEdge: Da.frostEdge,
    saturation: Da.saturation,
    bendDepth: Da.bendDepth,
    bendCurve: Da.bendCurve,
    dark: { tintColor: "#000000", borderColor: "#ffffff", borderAlpha: Lo.darkAlpha }
  }
}, Ds = 16, qh = 1, Fn = 28, Vh = 56, Sa = Pu, Ln = ":is([role=option],[role=menuitem],[data-glass-item])", kl = 7, Jr = (e) => Math.min(e, kl) * Sa.itemsGap + Math.max(Sa.itemsFade, 0.01), ei = ":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])", Yh = ":is([role=listbox],[role=menu],[data-glass-list])", ti = 0.07, Sl = ["--glass-ride-x", "--glass-ride-y", "--glass-zoom", "--glass-clip", "--glass-soft"], Kh = { omega: 28, zeta: 1 }, jh = { omega: 16, zeta: 1 }, Zh = 0.3, ai = 1.08, Qh = 1.04, Jh = 0.08, ef = 6, tf = 0.16, Pn = { lift: 0.55, bloom: 7, alpha: 0.65 }, $n = { duration: 0.4, gap: 0.01, blur: 10 }, Ns = 1.06, af = 2, oi = (e, t) => e * (window.devicePixelRatio || 1) >= af ? `blur(${e.toFixed(t)}px)` : "";
function of(e, t, a, s, o) {
  const n = Math.min(e.r, e.hx, e.hy), i = (l) => {
    const c = Math.abs(t * l) + s * l, h = Math.abs(a * l) + o * l;
    if (c > e.hx + 0.5 || h > e.hy + 0.5) return !1;
    const g = c - (e.hx - n), k = h - (e.hy - n);
    return g <= 0 || k <= 0 || g * g + k * k <= (n + 0.5) * (n + 0.5);
  };
  if (i(1)) return 1;
  let u = 0.2, r = 1;
  for (let l = 0; l < 12; l++) {
    const c = (u + r) / 2;
    i(c) ? u = c : r = c;
  }
  return u;
}
const sf = `
${Ji}
${[...Sl, "--glass-list-lit"].map((e) => `@property ${e}{syntax:'*';inherits:false}`).join(`
`)}
[data-glass-popup]{isolation:isolate;overflow:visible!important;background:transparent;border:0}
[data-glass-popup][data-glass-off]{background:rgb(255 255 255 / .86);border:1px solid rgb(0 0 0 / .1);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
:is(.dark,[data-theme=dark]) [data-glass-popup][data-glass-off]{background:rgb(23 23 23 / .86);border-color:rgb(255 255 255 / .14);color:white}
[data-glass-popup]:not([data-glass-off]) :is([role=listbox],[role=menu],[data-glass-list]){opacity:var(--glass-out,0)}
[data-glass-popup]:not([data-glass-off]) :is([role=option],[role=menuitem],[data-glass-item]){--glass-in:clamp(0,calc((var(--glass-items,0) - min(var(--glass-i,0),${kl}) * var(--glass-gap)) / var(--glass-fade)),1);opacity:calc(var(--glass-base,1) * var(--glass-in));translate:0 calc((1 - var(--glass-in)) * 6px)}
[data-glass-popup] :is([role=option],[role=menuitem],[data-glass-item])[data-disabled]{--glass-base:.4}
[data-glass-popup][data-glass-arriving] :is([role=listbox],[role=menu],[data-glass-list]){overflow:hidden}
[data-glass-popup][data-glass-off] :is([role=listbox],[role=menu],[data-glass-list]){transition:opacity .16s ease}
[data-glass-popup][data-glass-off]:is([data-starting-style],[data-ending-style]) :is([role=listbox],[role=menu],[data-glass-list]){opacity:0}
[data-glass-anchor]>:not(canvas){translate:0 var(--glass-sway-y,0px);scale:var(--glass-sway-sx,1) var(--glass-sway-sy,1);filter:var(--glass-lit,none)}
[data-glass-popup]:not([data-glass-off]) :is([role=listbox],[role=menu],[data-glass-list]){translate:var(--glass-ride-x,0px) var(--glass-ride-y,0px);scale:var(--glass-zoom,1);clip-path:var(--glass-clip,none);filter:var(--glass-list-lit,) var(--glass-soft,)}
[data-glass-anchor][data-glass-morphing]>:not(canvas){filter:var(--glass-lit,) blur(var(--glass-label-blur,0px)) opacity(var(--glass-label,1))}
[data-glass-hold]{position:absolute;width:0;height:0;opacity:1;pointer-events:none}
[data-glass-card-shadow]{position:absolute;inset:0;z-index:-2;border-radius:inherit;pointer-events:none;opacity:0;box-shadow:0 20px 48px oklch(0 0 0 / .105),0 3px 10px oklch(0 0 0 / .045)}
[data-glass-popup][data-glass-tone=dark]>[data-glass-card-shadow]{box-shadow:0 22px 55px oklch(0 0 0 / .34)}
[data-glass-popup][data-glass-off]>[data-glass-card-shadow]{opacity:1!important}
[data-glass-anchor][data-glass-label=in] :is([data-glass-char],svg){animation:glass-char var(--glass-letter-time,${$n.duration}s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-at,0s) + var(--glass-c,0) * ${$n.gap}s)}
[data-glass-anchor][data-glass-morphing] :is([data-glass-char],svg){opacity:0}
@keyframes glass-char{from{opacity:0;filter:blur(${$n.blur}px) brightness(0)}to{opacity:1;filter:blur(0) brightness(1)}}
@keyframes glass-char-fade{from{opacity:0}}
@keyframes glass-hold{to{opacity:0}}
[data-glass-popup]:not([data-glass-off])[data-ending-style]>[data-glass-hold]{animation:glass-hold 60s linear forwards}
@media (prefers-reduced-motion:reduce){
[data-glass-anchor]:not([data-glass-label=in]) :is([data-glass-char],svg){opacity:1!important;animation:none!important}
[data-glass-anchor][data-glass-label=in] :is([data-glass-char],svg){animation:glass-char-fade .15s ease-out both!important}
[data-glass-popup]:not([data-glass-off])[data-ending-style]>[data-glass-hold]{animation:none}
[data-glass-popup][data-glass-off] :is([role=listbox],[role=menu],[data-glass-list]){transition:none}
[data-glass-popup][data-glass-off][data-open] :is([role=listbox],[role=menu],[data-glass-list]){opacity:1}
}
`, si = () => ({ canvas: document.createElement("canvas"), ctx: null, key: "", at: 0, stale: !0, fill: "", size: "", left: 0, top: 0, sx: 0, sy: 0, pinned: [], rigid: !1, scrolled: !1, timer: 0 });
function nf(e, t, a) {
  let s;
  const o = () => Qi(s) === "quick", n = t === "morph", i = t === "grow", u = a === "bottom" ? -1 : 1;
  let r = null, l = null, c = null, h = null, g = null, k = null;
  const w = { x: 0, v: 0 }, x = { x: 0, v: 0 }, M = { x: 0, v: 0 }, v = { x: 0, v: 0 }, R = { x: 0, v: 0 }, S = { x: 0, v: 0 }, f = { x: 0, v: 0 }, b = { x: 0, v: 0 }, m = { x: 0, v: 0 }, p = [S, f, b, m];
  let E = 0;
  const C = { x: 0, v: 0 };
  let F = 0, X = !1;
  const z = { x: 0, v: 0 }, _ = { x: 0, v: 0 }, Q = { x: 0, v: 0 }, le = { x: 1, v: 0 }, V = { x: 0, v: 0 }, se = { x: 0, v: 0 }, oe = { x: 0, y: 0 };
  let W = 0, I = !1, Me = !1, pe = "";
  const J = (O) => {
    pe !== O && (pe = O, l && (O ? l.dataset.glassLabel = O : delete l.dataset.glassLabel));
  };
  let j = 0;
  const Ce = (O, Z) => 1 - ea(2, 2.4, O / Math.max(Z, 1)), Xe = () => {
    const O = n ? Hn : rs, Z = n ? Fu : js;
    if (j <= 0) return O;
    if (j >= 1) return Z;
    const ee = { ...O };
    for (const ne of Object.keys(ee)) ee[ne] = ze(O[ne], Z[ne], j);
    return ee;
  };
  let Tt = 0, Ve = !1, et = !1, tt = !1, Ut = !1, Se = 0, ft = !0, Te = !1, Oe = !1, wt = !1, ut = !1, ce = !1, L = [], de = 0, G = null, it = !1, je = !1, Ge = 1, $t = [1, 1, 1], st = [1, 1, 1], Bt = Qr, va = Da.tint, oa = [1, 1, 1], Ye = !0, Ze = 24;
  const nt = () => !!c && c.hasAttribute("data-open") && !c.hasAttribute("data-ending-style"), Pt = () => h?.getAnimations().forEach((O) => O.finish());
  let zt = 0, dt = 0, Ht = -1, pa = -1;
  const ie = (O, Z, ee, ne) => {
    if (!c) return !1;
    if (i) {
      const Ue = ee ? O : ea(la.contentFrom, Math.max(la.contentTo, la.contentFrom + 0.01), K(w.x));
      dt = !ee && !O ? Math.min(Ue, Math.max(0, dt - Z / Math.max(la.closeFade, 0.01))) : Ue, zt = dt > 0 ? 99 : 0;
    } else if (n) {
      const Ue = ee ? O : ea(0, Math.max(It.contentFade, 0.01), K(R.x));
      dt = !ee && !O && It.closeSoft > 0.5 ? Math.min(Ue, Math.max(0, dt - Z / Math.max(It.closeFade, 0.01))) : Ue, zt = dt > 0 ? 99 : 0;
    } else ne !== void 0 ? (zt = ne, dt = Math.max(0, dt - Z / ti)) : ee ? (zt = O ? 99 : 0, dt = O) : O ? (dt = 1, w.x > Sa.itemsAt && (zt = Math.min(zt + Z, 99))) : (dt = Math.max(0, dt - Z / ti), dt || (zt = 0));
    const Fe = c.style, Ke = (Ue, Lt) => {
      Fe.getPropertyValue(Ue) !== Lt && Fe.setProperty(Ue, Lt);
    }, Ee = c.querySelectorAll(Ln), pt = Ee.length;
    if (zt === 0) Ht = -1;
    else if (Ht < 0 || pt !== pa) {
      Ht = 0, pa = pt;
      for (const Ue of Ee) Ht = Math.max(Ht, parseFloat(Ue.style.getPropertyValue("--glass-i") || getComputedStyle(Ue).getPropertyValue("--glass-i")) || 0);
    }
    const ta = Math.max(Sa.itemsFade, 0.01), mt = Jr(Math.max(Ht, pt));
    Ke("--glass-items", (Ht < 0 ? zt : Math.min(zt, mt)).toFixed(3)), Ke("--glass-out", dt.toFixed(3)), Ke("--glass-gap", String(Sa.itemsGap)), Ke("--glass-fade", String(ta));
    const Vt = !n && !i && (!!O || ne !== void 0) && zt < mt;
    return Vt !== "glassArriving" in c.dataset && (Vt ? c.dataset.glassArriving = "" : delete c.dataset.glassArriving), n || i ? !1 : O ? Vt : dt > 0;
  }, re = /* @__PURE__ */ new WeakMap(), xe = (O, Z, ee) => {
    let ne = re.get(O);
    ne || re.set(O, ne = {}), ne[Z] !== ee && (ne[Z] = ee, O.style.setProperty(Z, ee));
  };
  let we = null;
  const Qe = () => we?.isConnected && c?.contains(we) ? we : we = c?.querySelector(Yh) ?? null, ge = () => {
    const O = c?.getBoundingClientRect();
    return O && O.width > 2 && O.height > 2 ? O : null;
  };
  let ke = !1;
  const Ae = () => {
    g && (g.dirty = !0), k && (k.dirty = !0), r?.wake();
  }, Be = (O, Z, ee = 1, ne = !1, Fe = !ne && !nt()) => {
    if (!l || i && ne) return;
    i && (Fe = !1);
    const Ke = l.getBoundingClientRect();
    V.x < 0.08 && (se.x = se.v = 0);
    const Ee = ne ? 1 / 0 : 0.5;
    oe.x = O === void 0 ? 0 : K(O - (Ke.left + Ke.width / 2), -Ke.width * Ee, Ke.width * Ee), oe.y = Z === void 0 ? 0 : K(Z - (Ke.top + Ke.height / 2), -Ke.height * Ee, Ke.height * Ee), j = Ce(l.offsetWidth, l.offsetHeight);
    const pt = Xe();
    Tt = Math.min(Math.max(V.x, 0) + ee * (ne ? pt.select : 1), pt.stack), I = Fe, Me = ne, W = pt.hold;
  }, $e = (O) => {
    const Z = I && nt(), ee = Xe(), ne = Z ? w.x < ee.coverUntil : et || g?.held === !0 || W > 0;
    W = Math.max(0, W - O);
    const Fe = vt(V, ne ? Tt : 0, { omega: ne ? ee.riseSpeed : Z ? ee.coverFadeSpeed : ee.fadeSpeed, zeta: 1 }, O), Ke = vt(se, ne || V.x > 4e-3 ? 1 : 0, { omega: ee.spreadSpeed, zeta: 1 }, O);
    return W > 0 || Fe || Ke && V.x > 4e-3;
  }, bt = () => 1 + 2 * ef / Math.max(l?.offsetWidth ?? 1, 1), yt = (O, Z) => {
    if (!l) return !1;
    const ee = !nt() && w.x < 4e-3;
    if (Z)
      return z.x = _.x = Q.x = z.v = _.v = Q.v = le.v = 0, le.x = 1, V.x = V.v = se.x = se.v = W = 0, g && (g.grow = 1), Se = 0, ft = ee, J(""), !1;
    ee && !ft && (n && It.closeSoft > 0.5 || (Se = tf), n && J("in")), ee || J(""), ft = ee;
    const ne = Se > 0;
    Se = Math.max(0, Se - O);
    const Fe = (Ve || ne) && ee ? 1 : 0;
    g && (g.pull = ee);
    const Ke = (et || g?.held === !0) && ee, Ee = Ke ? Math.min(ai, bt()) : Fe ? Math.min(Qh, bt()) : 1, pt = vt(z, Ke ? 1 : 0, Ca.press, O), ta = vt(_, Fe, Ca.hoverX, O), mt = vt(Q, Fe, Ca.hoverY, O), Vt = vt(le, Ee, Ca.press, O);
    g && (g.grow = le.x);
    const Ue = $e(O);
    return pt || ta || mt || Vt || Ue || ne;
  }, Wt = () => ({
    frost: va,
    blur: Da.blur,
    bendCurve: Da.bendCurve,
    bendDepth: Da.bendDepth,
    borderAlpha: Ye ? Lo.alpha : Lo.darkAlpha,
    borderWidth: Lo.width,
    color: oa,
    saturation: Da.saturation,
    borderShade: Ye ? 0 : 1
  }), ba = () => {
    if (!l) return null;
    const O = l.getBoundingClientRect(), Z = Math.max(0.5, Number(le.x.toFixed(4))), ee = { x: g?.pulled?.sx ?? 1, y: g?.pulled?.sy ?? 1 }, ne = Z === 1 && ee.x === 1 && ee.y === 1 ? O : new DOMRect(O.left + (O.width - l.offsetWidth) / 2, O.top + (O.height - l.offsetHeight) / 2, l.offsetWidth, l.offsetHeight);
    if (ne.width < 2 || ne.height < 2) return null;
    j = Ce(ne.width, ne.height);
    const Fe = ze(1, Math.min(ai, bt()), K(z.x, -0.12, 1.15)), Ke = ne.height * Jh, Ee = ge(), pt = K(x.x, 0, 1.1), ta = Math.round(M.x * 128) / 128, mt = n ? 0 : ta;
    Ee && (Ge = Ee.top < ne.top ? -1 : 1);
    const Vt = Ee ? pt * ea(0, 0.6, K(w.x)) : 0, Ue = {
      cx: ne.left + ne.width / 2,
      // (A morphing control is thrown down by its own weight at the press, before its surface comes out.)
      cy: ne.top + ne.height / 2 + Ge * (Sa.triggerSag * Vt - Sa.triggerJolt * mt) + (n ? u * It.throw * ta : 0),
      hx: (ne.width / 2 * Fe + Ke * _.x) * ee.x - 1.5 * Vt + 3.2 * mt,
      hy: (ne.height / 2 * Fe + Ke * Q.x) * ee.y + Vt - 2 * mt
    };
    let Lt, na = 0;
    if (Oe = !1, Ee && !n && !i) {
      const P = K(w.x, -0.04, 1.08), T = K(P), $ = Ge < 0 ? ne.top : ne.bottom, q = Ge < 0 ? Ee.bottom : Ee.top, ae = Ge < 0 ? Ee.top : Ee.bottom, he = Ge * Sa.panelJolt * mt * ea(0, 0.35, T), fe = ze($ - Ge * 6, q - Ge * Sa.neckPull * pt, ea(0, Zh, T)) + he, N = ze($ - Ge, ae, P) + he * 0.5, me = ze(ne.width * 0.3, Ee.width / 2, P) * (1 - 0.012 * mt), Re = Math.max(Math.abs(N - fe) / 2, 0.5);
      na = ea(0, 48, Ge * (N - $));
      const Ie = 1 - ea(2, 2.4, ne.width / ne.height), Et = Math.max(ze(Sa.neckSoftness, Sa.smallNeckSoftness, Ie) * pt * ea(0, 90, Ge * (N - $)), 0.05);
      Oe = Et > 2 * Math.max(Ge * (fe - (Ue.cy + Ge * Ue.hy)), 0), Lt = {
        x: ze(Ue.cx, Ee.left + Ee.width / 2, T) - Ue.cx,
        y: (fe + N) / 2 - Ue.cy,
        hx: me,
        hy: Re,
        // Still attached, the panel is rounder: surface tension lets go as the neck does.
        r: Math.min(ze(Ze, Ze * 1.8, pt), me, Re),
        k: Et,
        // The bridge spans the whole trigger at first and gathers into a neck at its middle. On a
        // small control a neck that narrow would stand out as a ridge: there it is no thinner
        // than the control's height allows, and the softness fades towards its far edge.
        neck: { x: 0, w: Math.max(ne.width * ze(0.2, 0.6, K(pt)), Ie * ne.height * ze(Sa.smallNeck, Sa.smallNeckWide, K(pt))) },
        fade: { amount: K(Sa.smallEdgeFade) * Ie, reach: Sa.smallEdgeReach },
        // One surface from start to finish: the card's glass, melted into the control's at the neck.
        material: Wt()
      };
    }
    let Jt;
    if (Ee && n && c) {
      const P = Math.abs(Ee.height - ne.height) >= Math.abs(Ee.width - ne.width), T = w.x, $ = v.x, q = K(1 - It.pinch * (T - $), 0.5, 1.3), ae = Math.max(ze(ze(Math.min(Ue.hx, Ue.hy), Ue.hx, K(It.seed)), Ee.width / 2, P ? $ : T) * (P ? q : 1), 1), he = Math.max(ze(Ue.hy, Ee.height / 2, P ? T : $) * (P ? 1 : q), 1), fe = ze(Ue.cx, Ee.left + Ee.width / 2, P ? $ : T), N = ze(Ue.cy, Ee.top + Ee.height / 2, P ? T : $) - u * It.drop * (K(T) - Math.min(C.x, K(T))), me = Math.min(ze(Math.min(ae, he), Ze, ea(Math.min(It.cornersFrom, 0.99), 1, K(R.x))), ae, he), Re = Qe();
      na = ea(0, 48, 2 * Math.max(ae - Ue.hx, he - Ue.hy)), Lt = { x: fe - Ue.cx, y: N - Ue.cy, hx: ae, hy: he, r: me, k: 0.05, material: Wt() };
      const Ie = ae / (Ee.width / 2), Et = he / (Ee.height / 2), We = Math.sqrt(Ie * Et);
      Jt = {
        cx: fe,
        cy: N,
        hx: ae,
        hy: he,
        r: me,
        // The content is as large as the glass is far along (MORPH.zoom of that: 0 keeps it full size),
        // side by side: it takes the swing of each, as far as its text can stretch without showing it.
        zoomX: ze(1, K(We * K(Ie / We, 1 / Ns, Ns), 0.1, 1.5), K(It.zoom)),
        zoomY: ze(1, K(We * K(Et / We, 1 / Ns, Ns), 0.1, 1.5), K(It.zoom)),
        list: Re && { L: Ee.left + c.clientLeft + Re.offsetLeft, T: Ee.top + c.clientTop + Re.offsetTop, W: Re.offsetWidth, H: Re.offsetHeight }
      };
    }
    let gt;
    if (Ee && i && c) {
      const P = w.x, T = Ee.top >= ne.bottom - 0.5 || Ee.bottom <= ne.top + 0.5, $ = Ee.left >= ne.right - 0.5 || Ee.right <= ne.left + 0.5, q = Math.abs(Ee.left + Ee.width / 2 - Ue.cx) / Math.max(Ee.width, 1), ae = Math.abs(Ee.top + Ee.height / 2 - Ue.cy) / Math.max(Ee.height, 1), he = T === $ ? ae >= q : T, fe = (Rt, ua, Yt, da, Kt, ha) => {
        const ka = da - ua, Ct = K(Math.abs(Yt - Rt) / Math.max(Math.abs(ka), 1)), _t = ze(Kt, ha, Ct);
        return { half: Math.max(ua + ka * _t, 0.5), mid: Rt + (Yt - Rt) * Kt + Ct * Math.sign(Yt - Rt) * ka * (Kt - _t) };
      }, N = fe(Ue.cx, Ue.hx, Ee.left + Ee.width / 2, Ee.width / 2, he ? b.x : S.x, he ? m.x : f.x), me = fe(Ue.cy, Ue.hy, Ee.top + Ee.height / 2, Ee.height / 2, he ? S.x : b.x, he ? f.x : m.x), Re = N.half, Ie = me.half, Et = N.mid, We = me.mid, ot = Math.min(Re, Ie), ct = K(P), Mt = ze(Math.min(Ue.hx, Ue.hy), Math.min(Ze, ot), ct), kt = Math.min(ot, Math.max(Mt, 2 * la.round * ot)), xt = Math.min(ot, ze(Mt, kt, 1 - ea(la.roundFrom, Math.max(la.roundUntil, la.roundFrom + 0.01), ct))), qe = Qe();
      na = ea(0, 48, 2 * Math.max(Re - Ue.hx, Ie - Ue.hy)), Lt = { x: Et - Ue.cx, y: We - Ue.cy, hx: Re, hy: Ie, r: xt, k: 0.05, material: Wt() }, gt = { cx: Et, cy: We, hx: Re, hy: Ie, r: xt, alongY: he, dir: Math.sign(he ? Ee.top + Ee.height / 2 - Ue.cy : Ee.left + Ee.width / 2 - Ue.cx) || 1, list: qe && { L: Ee.left + c.clientLeft + qe.offsetLeft, T: Ee.top + c.clientTop + qe.offsetTop, W: qe.offsetWidth, H: qe.offsetHeight } };
    }
    const ue = K(w.x), Le = Ee ? i ? ea(la.frostFrom, Math.max(la.frostTo, la.frostFrom + 0.01), ue) : n ? ea(It.frostFrom, Math.max(It.frostTo, It.frostFrom + 0.01), K(R.x)) : (1 - ea(0, 0.35, K(pt))) * ea(0.35, 0.8, ue) : 0, at = { y: Ue.cy - (ne.top + ne.height / 2), sx: 1 + (3.2 * mt - 1.5 * Vt) / (ne.width / 2), sy: 1 + (Vt - 2 * mt) / (ne.height / 2) }, ra = Ee ? 0.75 * Ge * Sa.panelJolt * mt * ea(0, 0.35, K(w.x)) : 0, At = Xe(), ye = I && Lt && At.cover > 0 ? ea(0, 1, ue) : 0, De = K(se.x), ve = n && Me && It.closeSoft > 0.5 && !nt(), Ma = ve ? 1 - ea(0, 1, ue) : 0, Ot = ne.height * Z * (Me ? At.selectReach + At.selectSpread * De : At.reach + At.spread * De), Fa = V.x > 4e-3 ? {
      x: ze(ze(oe.x, 0, Ma), Lt?.x ?? 0, ye),
      y: ze(ze(oe.y - at.y, 0, Ma), Lt?.y ?? 0, ye),
      r: ze(ze(Ot, Math.min(Ot, ne.height * Z * It.closeGlowReach), Ma), Math.max(Ot, 2 * At.cover * Math.hypot(Lt?.hx ?? 0, Lt?.hy ?? 0)), ye),
      amount: Math.max(0, V.x) * At.amount * (Me && !ve ? ea(Math.min(At.selectLeave, 0.99), 1, ue) : 1),
      blob: I || Me ? 1 : 0,
      spill: At.halo
    } : void 0, Gt = { hostLeft: l.clientLeft, hostTop: l.clientTop, left: c?.clientLeft ?? 0, top: c?.clientTop ?? 0 }, d = !!Jt && it && (ue >= 4e-3 || nt()), y = window.devicePixelRatio || 1, B = (P) => Math.round(P * y) / y, D = { left: B(ne.left), top: B(ne.top), right: B(ne.right), bottom: B(ne.bottom) }, te = !!gt && Le >= 0.999 && ue >= la.labelTo;
    return { a: ne, c: Ee, sc: Z, stretch: ee, seam: D, body: Ue, blob: Lt, t: ue, card: Le, out: na, sway: at, ride: ra, lit: Fa, edge: Gt, morph: Jt, grow: gt, onPanel: d, parted: i ? te : n ? !!Lt && Le >= 0.999 : Le > 0 && !Oe };
  };
  let ya = null, xa = !1;
  const Ea = () => (xa || (xa = !0, ya = ba(), queueMicrotask(() => xa = !1)), ya), qt = (O) => {
    const Z = (ue, Le, at, ra) => {
      ue && (at === ra ? ue.style.removeProperty(Le) : ue.style.getPropertyValue(Le) !== at && ue.style.setProperty(Le, at));
    }, ee = Qe();
    if (Z(l, "--glass-sway-y", `${O.sway.y.toFixed(2)}px`, "0.00px"), Z(l, "--glass-sway-sx", O.sway.sx.toFixed(4), "1.0000"), Z(l, "--glass-sway-sy", O.sway.sy.toFixed(4), "1.0000"), i) {
      const ue = O.grow ? ea(la.labelFrom, Math.max(la.labelTo, la.labelFrom + 0.01), O.t) : 0;
      l && ue > 0 != "glassMorphing" in l.dataset && (ue > 0 ? l.dataset.glassMorphing = "" : delete l.dataset.glassMorphing), Z(l, "--glass-label", (1 - ue).toFixed(3), "1.000"), Z(l, "--glass-label-blur", `${(la.labelBlur * ue).toFixed(2)}px`, "0.00px");
      const Le = O.grow, at = Le?.list, ra = K((O.t - la.contentZoomFrom) / Math.max(1 - la.contentZoomFrom, 0.01)), At = Le && at && dt > 0 ? 1 + la.contentZoom * (1 - ra) ** 1.5 : 1, ye = Math.abs(At - 1) > 5e-4, De = Le && at && ye && !Le.alongY ? Le.dir * (At - 1) * at.W / 2 : 0, ve = Le && at && ye && Le.alongY ? Le.dir * (At - 1) * at.H / 2 : 0;
      Z(ee, "--glass-zoom", ye ? At.toFixed(4) : "", ""), Z(ee, "--glass-ride-x", De ? `${De.toFixed(2)}px` : "", ""), Z(ee, "--glass-ride-y", ve ? `${ve.toFixed(2)}px` : "", "");
      const Ma = at ? at.L + at.W / 2 : 0, Ot = at ? at.T + at.H / 2 : 0, Fa = Le && at ? [at.H / 2 + (Le.cy - Le.hy - ve - Ot) / At, at.W / 2 - (Le.cx + Le.hx - De - Ma) / At, at.H / 2 - (Le.cy + Le.hy - ve - Ot) / At, at.W / 2 + (Le.cx - Le.hx - De - Ma) / At] : null, Gt = !!Le && !!Fa && dt > 0 && Fa.some((y) => y > 0.5);
      Z(ee, "--glass-clip", Gt ? `inset(${Fa.map((y) => `${y.toFixed(1)}px`).join(" ")} round ${(Le.r / At).toFixed(1)}px)` : "", "");
      const d = dt > 0 && dt < 1 ? la.contentBlur * (1 - dt) : 0;
      Z(ee, "--glass-soft", oi(d, 1), "");
      return;
    }
    if (!n) return Z(ee, "--glass-ride-y", `${O.ride.toFixed(2)}px`, "0.00px");
    const ne = ea(0, It.labelOut, O.t);
    l && ne > 0 != "glassMorphing" in l.dataset && (ne > 0 ? l.dataset.glassMorphing = "" : delete l.dataset.glassMorphing), Z(l, "--glass-label", (1 - ne).toFixed(3), "1.000"), Z(l, "--glass-label-blur", `${(It.labelBlur * ne).toFixed(2)}px`, "0.00px");
    const Fe = O.morph, Ke = Fe?.list, Ee = (ue, Le) => {
      if (!O.lit) return "";
      const at = Math.hypot(ue - O.lit.x, Le - O.lit.y) / Math.max(O.lit.r, 1), ra = O.lit.amount * Math.exp(-at * at);
      return ra < 0.02 ? "" : `brightness(${(1 + ra * Pn.lift).toFixed(3)}) drop-shadow(0 0 ${(Pn.bloom * Math.min(ra, 1)).toFixed(1)}px rgb(255 255 255 / ${(Pn.alpha * Math.min(ra / 2, 1)).toFixed(3)}))`;
    };
    if (Z(l, "--glass-lit", Ee(0, 0), ""), Z(ee, "--glass-list-lit", Fe && O.lit?.blob ? Ee(Fe.cx - O.body.cx, Fe.cy - O.body.cy) : "", ""), !Fe || !Ke || !O.c || Math.abs(w.x - 1) < 1e-3 && Math.abs(v.x - 1) < 1e-3 && R.x > 0.999 && C.x > 0.9995) {
      for (const ue of Sl) Z(ee, ue, "", "");
      return;
    }
    const pt = of(Fe, (Ke.L + Ke.W / 2 - (O.c.left + O.c.width / 2)) * Fe.zoomX, (Ke.T + Ke.H / 2 - (O.c.top + O.c.height / 2)) * Fe.zoomY, Ke.W / 2 * Fe.zoomX, Ke.H / 2 * Fe.zoomY), ta = Fe.zoomX * pt, mt = Fe.zoomY * pt, Vt = Ke.L + Ke.W / 2, Ue = Ke.T + Ke.H / 2, Lt = Fe.cx + (Vt - (O.c.left + O.c.width / 2)) * ta, na = Fe.cy + (Ue - (O.c.top + O.c.height / 2)) * mt, Jt = [Ke.H / 2 + (Fe.cy - Fe.hy - na) / mt, Ke.W / 2 - (Fe.cx + Fe.hx - Lt) / ta, Ke.H / 2 - (Fe.cy + Fe.hy - na) / mt, Ke.W / 2 + (Fe.cx - Fe.hx - Lt) / ta], gt = It.contentBlur * (1 - ea(0, 1, K(R.x)));
    Z(ee, "--glass-ride-x", `${(Lt - Vt).toFixed(2)}px`, ""), Z(ee, "--glass-ride-y", `${(na - Ue).toFixed(2)}px`, ""), Z(ee, "--glass-zoom", `${ta.toFixed(4)} ${mt.toFixed(4)}`, ""), Z(ee, "--glass-clip", `inset(${Jt.map((ue) => `${ue.toFixed(1)}px`).join(" ")} round ${(Fe.r / ta).toFixed(1)}px / ${(Fe.r / mt).toFixed(1)}px)`, ""), Z(ee, "--glass-soft", oi(gt, 2), "");
  }, ma = (O, Z, ee, ne, Fe = 0) => {
    const Ke = Z.a.height * Z.sc / Zr;
    return {
      width: O.W,
      height: O.H,
      unit: Ke,
      cx: Z.body.cx - O.L,
      cy: Z.body.cy - O.T,
      hx: Z.body.hx,
      hy: Z.body.hy,
      radius: 999,
      bodyX: 0,
      blob: Z.blob,
      bevel: Zr * 0.42,
      // The engine scales the shadow with `strength`, so both leave together as the card arrives.
      shadow: 0.12 * ze(0.55, 1, Z.t),
      shadowSoftness: 34 * ze(0.6, 1, Z.t),
      shadowOffset: 22 * ze(0.5, 1, Z.t),
      strength: 1 - Fe,
      // (Only the surface is frosted, so its rim's frost can be set for the whole lens.)
      tune: { bendCurve: ze(1.6, Da.bendCurve, Fe), bendDepth: ze(1, Da.bendDepth, Fe), saturation: ze(1, Da.saturation, Fe), frostEdge: Da.frostEdge, fresnel: 1 - Fe },
      color: Fe > 0 ? Oo(st, oa, Fe) : st,
      border: Fe > 0 ? Ye ? [0, 0, 0] : [1, 1, 1] : void 0,
      borderAlpha: Fe > 0 ? Fe * (Ye ? Lo.alpha : Lo.darkAlpha) : void 0,
      borderWidth: Fe > 0 ? Lo.width : void 0,
      surface: $t,
      edgeClear: 0.2,
      cursorLight: Fe < 0.5,
      // The light may spill past the surface's edge, never past the control's.
      glow: Z.lit && (Z.blob && !Z.parted && Z.lit.blob ? { ...Z.lit, halo: { around: "blob", amount: Z.out * Z.lit.spill } } : Z.lit),
      refraction: {
        paint: (Ee) => {
          const pt = Qs($t), ta = pt !== ee.fill;
          ee.fill = pt, Ee.fillStyle = pt, Ee.fillRect(0, 0, O.W, O.H);
          const mt = Ee.canvas, Vt = `${mt.width}:${mt.height}:${O.L}:${O.T}:${Math.round(scrollX)}:${Math.round(scrollY)}`, Ue = performance.now();
          ee.ctx || (ee.ctx = ee.canvas.getContext("2d"));
          const Lt = { left: O.L, top: O.T, right: O.L + O.W, bottom: O.T + O.H }, na = ee.rigid && ee.size === `${mt.width}:${mt.height}` && Math.abs(O.L - ee.left + scrollX - ee.sx) < 0.05 && Math.abs(O.T - ee.top + scrollY - ee.sy) < 0.05 && !ee.pinned.some((Le) => {
            const at = Le.getBoundingClientRect();
            return at.width > 0 && at.height > 0 && at.right > Lt.left && at.left < Lt.right && at.bottom > Lt.top && at.top < Lt.bottom;
          }), Jt = Ue - ee.at > 120, gt = na && ee.scrolled;
          ee.scrolled = !1;
          const ue = !!ee.ctx && (ee.stale || Vt !== ee.key && !na || !Te && Jt && !gt);
          if (clearTimeout(ee.timer), ee.timer = 0, gt && Jt && !ue && !Te && ol(
            (Le) => ee.timer = Le,
            () => {
              ee.stale = !0, g && (g.repaint = !0), k && (k.repaint = !0), r?.wake();
            }
          ), ee.ctx && ue) {
            ee.stale = !1, ee.key = Vt, ee.at = Ue, ee.size = `${mt.width}:${mt.height}`, ee.left = O.L, ee.top = O.T, ee.sx = scrollX, ee.sy = scrollY, (ee.canvas.width !== mt.width || ee.canvas.height !== mt.height) && (ee.canvas.width = mt.width, ee.canvas.height = mt.height), ee.ctx.setTransform(1, 0, 0, 1, 0, 0), ee.ctx.clearRect(0, 0, mt.width, mt.height), ee.ctx.setTransform(Ee.getTransform());
            const Le = { pinned: [], touched: !1, loose: !1 };
            Uo(ee.ctx, document.body, {
              origin: { left: O.L, top: O.T },
              region: Lt,
              skip: (at) => at === l || at === c || at.hasAttribute("data-glass-skip"),
              onStale: () => {
                ee.stale = !0, ne();
              },
              found: Le
            }), ee.pinned = Le.pinned, ee.rigid = !Le.loose && !Le.touched;
          }
          return Ee.save(), Ee.setTransform(1, 0, 0, 1, 0, 0), Ee.drawImage(ee.canvas, 0, 0), Ee.restore(), ue || ta;
        },
        refract: 44,
        magnify: 0,
        dispersion: ze(0.12, 0, Fe),
        blurCenter: 0.35,
        blurEdge: 2.2,
        frost: ze(Bt, va, Fe),
        blur: Da.blur * Fe,
        blurMix: Da.frostMix
      },
      screenX: Z.body.cx,
      screenY: Z.body.cy
    };
  }, Za = (O, Z) => ({
    height: Z,
    paint: (ee, ne) => {
      As(ee, document.body, { left: O.L, top: O.T, width: O.W, height: O.H }, ne, {
        skip: (Fe) => Fe === l || Fe === c || Fe.hasAttribute("data-glass-skip"),
        onStale: Ae
      });
    }
  }), Qa = (O, Z) => O.grow && O.blob ? {
    cx: O.grow.cx - Z.L,
    cy: O.grow.cy - Z.T,
    hx: O.grow.hx,
    hy: O.grow.hy,
    radius: O.grow.r,
    blob: void 0,
    // (Kept inside the glass: a growing surface has no halo.)
    glow: O.lit && { ...O.lit, x: O.lit.x - O.blob.x, y: O.lit.y - O.blob.y, halo: void 0 },
    // Where this lens is on screen: the engine's light of a press (LIGHT) is measured from here.
    screenX: O.grow.cx,
    screenY: O.grow.cy
  } : null, Na = () => {
    if (!l || !r) return;
    const O = r.resolveColor(Wo(l.parentElement));
    $t = [O[0], O[1], O[2]];
    let Z = 0.2126 * O[0] + 0.7152 * O[1] + 0.0722 * O[2] > 0.5;
    if (st = Z ? [1, 1, 1] : [0, 0, 0], Bt = Qr, va = Z ? Da.tint : Da.darkTint, oa = Z ? [1, 1, 1] : Da.dark, "glassFill" in l.dataset) {
      const ne = "glassReady" in l.dataset;
      ne && delete l.dataset.glassReady;
      const Fe = r.resolveColor(getComputedStyle(l).backgroundColor);
      ne && (l.dataset.glassReady = ""), Fe[3] > 0.02 && (st = [Fe[0], Fe[1], Fe[2]], Bt = 1, va = Hh, oa = st, Z = 0.2126 * st[0] + 0.7152 * st[1] + 0.0722 * st[2] > 0.5);
    }
    Ye = Z;
    const ee = Z ? "light" : "dark";
    if (l.dataset.glassTone !== ee && (l.dataset.glassTone = ee), c) {
      c.dataset.glassTone !== ee && (c.dataset.glassTone = ee), Ze = parseFloat(getComputedStyle(c).borderTopLeftRadius) || 24;
      const ne = `${l.offsetWidth}px`;
      e && c.style.width !== ne && (c.style.width = ne);
    }
  }, ho = (O) => {
    const Z = O?.parentElement, ee = O?.getContext("2d");
    if (r = go(), !O || !Z || !ee || !r) return () => {
    };
    const ne = r;
    l = Z, c && delete c.dataset.glassOff, Z.dataset.glassAnchor = "", s && (Z.dataset.glassTempo = s);
    const Fe = si(), Ke = [Fe], Ee = (ye, De) => {
      const ve = nt() ? 1 : 0, Ma = !!ge();
      if (De) {
        w.x = v.x = R.x = C.x = ve, w.v = v.v = R.v = C.v = x.x = x.v = M.x = M.v = 0;
        for (const P of p) P.x = ve, P.v = 0;
        return ke = !1, ie(ve, ye, !0), L = [], G = null, ve || Pt(), Te = !1;
      }
      if (ve && w.x === 0 && !ut) {
        !et && !W && V.x < 0.08 && Be(void 0, void 0, 1, !1, !0);
        for (const P of [...Ke, Ga]) P && (P.stale = !0);
        L = [], de = 0;
      }
      if (i) {
        if (ut = !!ve, ve && !Ma) return Te = !0;
        const P = ve ? { omega: 2 * Math.PI / Math.max(o() ? hs.menu.open : la.open, 0.05), zeta: 1 - K(la.openBounce, 0, 0.95) } : { omega: 2 * Math.PI / Math.max(o() ? hs.menu.close : la.close, 0.05), zeta: 1 - K(la.closeBounce, 0, 0.95) };
        Te = vt(w, ve, P, ye);
        const T = o() ? hs.menu.open / Math.max(la.open, 0.05) : 1, $ = (N, me) => ve ? { omega: 2 * Math.PI / Math.max(N * T, 0.05), zeta: 1 - K(me, 0, 0.95) } : P, q = vt(S, ve, $(la.reach, la.reachBounce), ye), ae = vt(f, ve, $(la.size, la.sizeBounce), ye), he = vt(b, ve, $(la.reachAcross, la.reachAcrossBounce), ye), fe = vt(m, ve, $(la.sizeAcross, la.sizeAcrossBounce), ye);
        if (Te = Te || q || ae || he || fe, ie(ve, ye, !1), !ve && w.x <= 0.012 && Math.abs(w.v) <= 0.15) {
          w.x = w.v = 0;
          for (const N of p) N.x = N.v = 0;
          X || (X = !0, ie(0, ye, !0), Pt(), Ae()), Te = !1;
        } else X = !1;
        return Te;
      }
      if (o()) {
        const P = n ? hs.morph : hs.stretch;
        ye *= ve ? P.open : P.close;
      }
      if (ve) F = 0, ke = !1;
      else if (n && G === null && w.x > 4e-3 && F < It.closeDelay)
        return F += ye, Te = !0;
      const Ot = n && It.closeSoft > 0.5;
      if (!ve && G === null && L.length > 1 && w.x > 4e-3 && !Ot) {
        const P = Jr(Math.max(Ht, c?.querySelectorAll(Ln).length ?? 0));
        let T = L.length - 1;
        const $ = (q) => n ? Math.abs(q.open - 1) < 0.012 && Math.abs(q.cross - 1) < 0.012 && q.calm > 0.95 && Math.abs(q.rc) < 0.01 && q.drop > 0.995 : q.open >= 0.995 && q.bridge <= 0.02 && q.reveal >= P;
        for (; T > 0 && $(L[T]); ) T--;
        G = L[Math.min(T + 1, L.length - 1)].t;
      }
      if (ve && G !== null) {
        const P = G;
        L = L.filter((T) => T.t <= P), de = P, G = null, w.v = v.v = R.v = x.v = M.v = 0, ut = w.x > 0.02;
      }
      if (G !== null) {
        if (G -= ye * (n ? It.closePace : Sa.closeSpeed / Math.max(Sa.openSpeed, 0.1)), G <= 0)
          return G = null, L = [], w.x = w.v = v.x = v.v = R.x = R.v = C.x = C.v = x.x = x.v = M.x = M.v = 0, ut = ce = wt = !1, ie(0, ye, !0), Pt(), Ae(), Te = ke;
        let P = L.length - 2;
        for (; P > 0 && L[P].t > G; ) P--;
        const T = L[P], $ = L[P + 1], q = K((G - T.t) / Math.max($.t - T.t, 1e-4));
        return w.x = ze(T.open, $.open, q), x.x = ze(T.bridge, $.bridge, q), M.x = ze(T.rc, $.rc, q), v.x = ze(T.cross, $.cross, q), R.x = ze(T.calm, $.calm, q), C.x = ze(T.drop, $.drop, q), C.v = 0, w.v = v.v = R.v = x.v = M.v = 0, ce = T.snapped, wt = Oe, ie(0, ye, !1, ze(T.reveal, $.reveal, q)), Te = !0;
      }
      if (n) {
        const P = { omega: Ot ? It.closeSpeed : It.openSpeed * 1.5, zeta: 1 }, T = Math.max(It.weight, 0.1);
        ve && !ut && (ut = !0, w.x > 0.02 ? E = Math.max(It.openDelay, It.dropDelay) : (E = 0, M.v += It.kick / T)), ve || (ut = !1);
        const $ = ve === 1 && E < It.openDelay;
        ve && (E += ye);
        const q = $ || vt(w, ve, ve ? { omega: It.openSpeed, zeta: It.openDamping } : P, ye), ae = $ || vt(v, ve, ve ? { omega: It.crossSpeed, zeta: It.crossDamping } : P, ye), he = $ || vt(R, ve, ve ? { omega: It.calmSpeed, zeta: 1 } : P, ye), fe = ve === 1 && E >= It.dropDelay, N = ve === 1 && !fe || vt(C, fe ? 1 : ve, ve ? { omega: It.dropSpeed, zeta: Math.min(It.dropDamping, 1) } : P, ye);
        let me = vt(M, 0, ve || ke ? { omega: It.swingSpeed / Math.sqrt(T), zeta: Math.min(It.swingDamping, 0.999) } : P, ye);
        return me && Math.abs(M.x) < 6e-3 && Math.abs(M.v) < 0.02 && (M.x = M.v = 0, me = !1), ie(ve, ye, !1), !ve && Math.max(w.x, v.x, R.x) < 4e-3 ? ((w.x || v.x || R.x) && (me = ke), w.x = w.v = v.x = v.v = R.x = R.v = C.x = C.v = 0, me || (M.x = M.v = 0, ke = !1), (ke || !X) && (Pt(), Ae()), X = !ke, Te = ke) : (X = !1, Te = q || ae || he || me || N, ve && Te && L.length < 1500 && (de += ye, L.push({ t: de, open: w.x, bridge: 0, rc: M.x, reveal: zt, snapped: !1, cross: v.x, calm: R.x, drop: C.x })), Te);
      }
      const Fa = Math.max(Sa.weight, 0.1), Gt = Sa.kick / Fa, d = vt(w, ve, ve ? { omega: Sa.openSpeed, zeta: Sa.openDamping } : { omega: Sa.closeSpeed, zeta: 0.7 }, ye), y = Ma && (ve ? w.x < Sa.detachAt : !0), B = vt(x, y ? 1 : 0, y || !ve ? Kh : ce ? jh : { omega: Sa.snapSpeed, zeta: 1 }, ye);
      ve && !ut && w.x > 0.02 && (ut = !0, M.v += Gt * 0.5), ve || (ut = ce = !1), wt && !Oe && ve && !ce && (ce = !0, M.v += Gt), !wt && Oe && !ve && (M.v += Gt * 0.5), wt = Oe;
      let D = vt(M, 0, { omega: Sa.recoilSpeed / Math.sqrt(Fa), zeta: Math.min(Sa.recoilDamping, 0.999) }, ye);
      D && Math.abs(M.x) < 6e-3 && Math.abs(M.v) < 0.02 && (M.x = M.v = 0, D = !1);
      const te = ie(ve, ye, !1);
      return !ve && w.x < 4e-3 && Pt(), Te = d || B || D || te, ve && Te && L.length < 1500 && (de += ye, L.push({ t: de, open: w.x, bridge: x.x, rc: M.x, reveal: zt, snapped: ce, cross: 0, calm: 0, drop: 0 })), Te;
    }, pt = {
      canvas: O,
      ctx: ee,
      dirty: !0,
      visible: !1,
      // The light around a choice is the engine's on a growing surface; the others bring their own (see `light`).
      choices: i,
      // Shut, the control is a button, pulled after the pointer that holds it (see stepSwell).
      pull: !0,
      grow: 1,
      // The one place the springs advance; the popup's view reports the same answer.
      step: (ye, De) => {
        const ve = nt(), Ma = De || ve !== Ut && tt;
        Ut = ve;
        const Ot = Ee(ye, Ma);
        return yt(ye, Ma) || Ot;
      },
      lens: (ye) => {
        ye && Na();
        const De = Ea();
        if (!De || (qt(De), De.onPanel || De.grow && De.parted && it)) return null;
        const { a: ve } = De, Ma = n ? Math.ceil(Math.abs(It.throw) * It.kick / (Math.sqrt(Math.max(It.weight, 0.1)) * Math.max(It.swingSpeed, 1))) : 0, Ot = Math.ceil(Math.max(0, De.stretch.x - 1) * ve.width * 0.5), Fa = Math.ceil(Math.max(0, De.stretch.y - 1) * ve.height * 0.5), Gt = {
          L: Math.floor(ve.left - Ds - Ot),
          T: Math.floor(ve.top - Ds - Ma - Fa),
          W: Math.ceil(ve.width + 2 * (Ds + Ot)) + 1,
          H: Math.ceil(ve.height * 1.8 + 2 * (Ds + Fa) + Ma) + 1
        }, d = De.sc * De.stretch.x, y = De.sc * De.stretch.y;
        xe(O, "transform-origin", `${ve.left + ve.width / 2 - Gt.L}px ${ve.top + ve.height / 2 - Gt.T}px`), xe(O, "scale", d === 1 && y === 1 ? "" : d === y ? (1 / d).toFixed(6) : `${(1 / d).toFixed(6)} ${(1 / y).toFixed(6)}`);
        const B = qh;
        return xe(
          O,
          "clip-path",
          De.c && it && !De.parted ? `inset(${De.seam.top - Gt.T - B}px ${Gt.L + Gt.W - De.seam.right - B}px ${Gt.T + Gt.H - De.seam.bottom - B}px ${De.seam.left - Gt.L - B}px)` : ""
        ), {
          ...ma(Gt, De, Fe, Ae, De.grow ? De.card : 0),
          // What the control's rim mirrors while it is clear glass: the page around it. (Painted in its own fill it mirrors nothing, and neither does the surface: it is unlit.)
          reflection: Za(Gt, ve.height),
          blob: De.parted ? void 0 : De.blob,
          ...Qa(De, Gt),
          left: Gt.L - ve.left - De.edge.hostLeft,
          top: Gt.T - ve.top - De.edge.hostTop
        };
      },
      drawn: () => {
        je || (je = !0, Z.dataset.glassReady = "");
      },
      lost: () => {
        je = !1, delete Z.dataset.glassReady, pt.grow = 1, delete Z.dataset.glassMorphing, c && (c.dataset.glassOff = ""), Pt();
      }
    };
    g = pt;
    const ta = () => Z.matches(":disabled, [aria-disabled='true']"), mt = (ye) => {
      ta() || ye.button > 0 || is.has(ye) || (et = !0, Be(ye.clientX, ye.clientY), Ae());
    }, Vt = () => {
      et = !1, Ae();
    };
    let Ue = null;
    const Lt = (ye) => {
      if (is.has(ye) || ye.button !== 0 || ye.pointerType === "touch" || !(ye.target instanceof Element)) return;
      const De = ye.target.closest("[aria-haspopup]");
      !De || !Z.contains(De) || De.matches(":disabled, [data-disabled], [aria-disabled='true']") || De.getAttribute("aria-expanded") === "true" || nt() || (ye.stopPropagation(), Ue = { id: ye.pointerId, control: De }, mt(ye));
    }, na = (ye) => {
      const De = Ue;
      if (!De || ye.pointerId !== De.id || (Ue = null, et = !1, Ae(), ye.type !== "pointerup" || !(ye.target instanceof Node) || !De.control.contains(ye.target))) return;
      const ve = new PointerEvent("pointerdown", {
        bubbles: !0,
        cancelable: !0,
        composed: !0,
        view: window,
        pointerId: ye.pointerId,
        pointerType: ye.pointerType,
        isPrimary: ye.isPrimary,
        button: 0,
        buttons: 1,
        // (As a mouse reports a press: one with no pressure reads as an assistive tool's.)
        pressure: 0.5,
        width: ye.width,
        height: ye.height,
        clientX: ye.clientX,
        clientY: ye.clientY,
        screenX: ye.screenX,
        screenY: ye.screenY,
        ctrlKey: ye.ctrlKey,
        shiftKey: ye.shiftKey,
        altKey: ye.altKey,
        metaKey: ye.metaKey
      });
      is.add(ve), De.control.dispatchEvent(ve), Ae();
    }, Jt = (ye) => {
      ye.pointerType !== "mouse" || ta() || (Ve = !0, Ae());
    }, gt = () => {
      et = Ve = !1, Ae();
    }, ue = () => {
      tt = !0;
    }, Le = () => {
      tt = !1;
    };
    addEventListener("keydown", ue, { capture: !0 }), addEventListener("pointerdown", Le, { capture: !0 }), Z.addEventListener("pointerdown", Lt, { capture: !0 }), addEventListener("pointerup", na, { capture: !0 }), addEventListener("pointercancel", na, { capture: !0 }), Z.addEventListener("pointerdown", mt), Z.addEventListener("pointerup", Vt), Z.addEventListener("pointercancel", Vt), Z.addEventListener("pointerenter", Jt), Z.addEventListener("pointerleave", gt);
    const at = new IntersectionObserver(([ye]) => {
      pt.visible = ye.isIntersecting, Ae();
    });
    at.observe(Z);
    const ra = new ResizeObserver(Ae);
    ra.observe(Z);
    const At = (ye) => {
      if (!(ye.target instanceof Element))
        for (const De of [...Ke, Ga]) De && (De.scrolled = !0);
      g && (g.repaint = !0), k && (k.repaint = !0), ne.wake();
    };
    return addEventListener("scroll", At, { passive: !0, capture: !0 }), ne.add(pt), () => {
      removeEventListener("keydown", ue, { capture: !0 }), removeEventListener("pointerdown", Le, { capture: !0 }), Z.removeEventListener("pointerdown", Lt, { capture: !0 }), removeEventListener("pointerup", na, { capture: !0 }), removeEventListener("pointercancel", na, { capture: !0 }), Z.removeEventListener("pointerdown", mt), Z.removeEventListener("pointerup", Vt), Z.removeEventListener("pointercancel", Vt), Z.removeEventListener("pointerenter", Jt), Z.removeEventListener("pointerleave", gt);
      for (const ye of ["--glass-sway-y", "--glass-sway-sx", "--glass-sway-sy", "--glass-label", "--glass-label-blur", "--glass-lit"]) Z.style.removeProperty(ye);
      delete Z.dataset.glassAnchor, delete Z.dataset.glassMorphing, J(""), et = Ve = !1, ne.remove(pt), ee.clearRect(0, 0, O.width, O.height), at.disconnect(), ra.disconnect(), removeEventListener("scroll", At, { capture: !0 });
      for (const ye of Ke) clearTimeout(ye.timer);
      delete Z.dataset.glassReady, delete Z.dataset.glassTone, g = null, l = null, Te = !1, c && (c.dataset.glassOff = ""), Pt();
    };
  };
  let Ga = null;
  return { setTrigger: ho, setPanel: (O, Z, ee) => {
    const ne = O?.parentElement, Fe = O?.getContext("2d");
    if (!O || !ne || !Fe) return () => {
    };
    const Ke = go();
    if (!Ke)
      return ne.dataset.glassOff = "", () => {
        delete ne.dataset.glassOff;
      };
    r = Ke, c = ne, ne.toggleAttribute("data-glass-off", !l), h = Z;
    const Ee = Ga = si(), pt = {
      canvas: O,
      ctx: Fe,
      dirty: !0,
      // An open surface is drawn from its first frame: the observer below answers a frame late,
      // and a morphing surface is the only canvas its control has by then.
      visible: ne.hasAttribute("data-open"),
      // The light around a choice is the engine's on a growing surface; the others bring their own (see `light`).
      choices: i,
      step: () => Te,
      lens: (gt) => {
        gt && Na();
        const ue = Ea();
        if (!ue?.c || ue.t < 4e-3 && !nt())
          return it = !1, null;
        const { a: Le, c: at } = ue, ra = Math.floor(Math.min(Le.left, at.left) - Fn), At = n ? u * It.drop : 0, ye = Math.floor(Math.min(Le.top, at.top) - Fn - Math.max(At, 0)), De = { L: ra, T: ye, W: Math.ceil(Math.max(Le.right, at.right) + Fn - ra), H: Math.ceil(Math.max(Le.bottom, at.bottom) + Vh + Math.max(-At, 0) - ye) }, ve = ue.seam.left - ra, Ma = ue.seam.top - ye;
        if (xe(O, "clip-path", ue.parted || ue.morph ? "" : `path(evenodd,"M0 0H${De.W}V${De.H}H0Z M${ve} ${Ma}H${ue.seam.right - ra}V${ue.seam.bottom - ye}H${ve}Z")`), ee && ue.blob) {
          const Gt = ue.body.cx + ue.blob.x, d = ue.body.cy + ue.blob.y;
          xe(
            ee,
            "inset",
            `${(d - ue.blob.hy - at.top - ue.edge.top).toFixed(1)}px ${(at.right - Gt - ue.blob.hx - ue.edge.left).toFixed(1)}px ${(at.bottom - d - ue.blob.hy - ue.edge.top).toFixed(1)}px ${(Gt - ue.blob.hx - at.left - ue.edge.left).toFixed(1)}px`
          ), xe(ee, "border-radius", `${ue.blob.r.toFixed(1)}px`), xe(ee, "opacity", ue.out.toFixed(3));
        }
        const Ot = ue.parted && ue.blob && !ue.grow ? {
          cx: ue.body.cx + ue.blob.x - De.L,
          cy: ue.body.cy + ue.blob.y - De.T,
          hx: ue.blob.hx,
          hy: ue.blob.hy,
          radius: ue.blob.r,
          blob: void 0,
          // The same light, seen from the surface's own centre.
          // (A light kept to the control never reaches it.)
          glow: ue.lit && ue.lit.blob ? { ...ue.lit, x: ue.lit.x - ue.blob.x, y: ue.lit.y - ue.blob.y, halo: { around: "body", amount: ue.out * ue.lit.spill } } : void 0,
          // Where this lens is on screen: the engine's light of a press (LIGHT) is measured from here.
          screenX: ue.body.cx + ue.blob.x,
          screenY: ue.body.cy + ue.blob.y
        } : {}, Fa = !ue.parted && !ue.morph && g ? g : void 0;
        return ue.grow ? { ...ma(De, ue, Ee, Ae, ue.card), ...Qa(ue, De), reflection: ue.parted ? void 0 : Za(De, Le.height), lightOf: Fa, left: ra - at.left - ue.edge.left, top: ye - at.top - ue.edge.top } : { ...ma(De, ue, Ee, Ae, ue.parted ? 1 : ue.morph ? ue.card : 0), ...Ot, lightOf: Fa, left: ra - at.left - ue.edge.left, top: ye - at.top - ue.edge.top };
      },
      drawn: () => {
        it || (it = !0, g && (g.dirty = !0));
      },
      lost: () => {
        ne.dataset.glassOff = "";
      }
    };
    k = pt;
    const ta = (gt) => !!gt && !gt.matches("[data-disabled], [aria-disabled='true']"), mt = (gt) => {
      gt.button > 0 || !(gt.target instanceof Element) || !ta(gt.target.closest(ei)) || (Be(gt.clientX, gt.clientY, 1, !0), Ae());
    }, Vt = (gt) => {
      if (gt.key !== "Enter" && gt.key !== " ") return;
      const ue = document.activeElement?.closest(ei) ?? ne.querySelector(`${Ln}[data-highlighted]`);
      if (!ta(ue) || !ne.contains(ue)) return;
      const Le = ue.getBoundingClientRect();
      Be(Le.left + Le.width / 2, Le.top + Le.height / 2, 1, !0), Ae();
    };
    ne.addEventListener("pointerdown", mt), ne.addEventListener("keydown", Vt);
    const Ue = /--glass-(?:items|out|gap|fade|ride-x|ride-y|zoom|clip|soft)\s*:[^;]*;?\s*/g, Lt = new MutationObserver((gt) => {
      const ue = (ne.getAttribute("style") ?? "").replace(Ue, "");
      if (gt.every((Le) => Le.attributeName === "style")) {
        gt.some((Le) => (Le.oldValue ?? "").replace(Ue, "") !== ue) && (g && (g.repaint = !0), pt.repaint = !0, Ke.wake());
        return;
      }
      nt() && (pt.visible = !0), Ae();
    });
    Lt.observe(ne, { attributes: !0, attributeOldValue: !0, attributeFilter: ["data-open", "data-closed", "data-ending-style", "data-side", "style"] });
    const na = new ResizeObserver(Ae);
    na.observe(ne);
    const Jt = new IntersectionObserver(([gt]) => {
      pt.visible = gt.isIntersecting, Ae();
    });
    return Jt.observe(ne), Ke.add(pt), Ae(), () => {
      Ke.remove(pt), ne.removeEventListener("pointerdown", mt), ne.removeEventListener("keydown", Vt), Fe.clearRect(0, 0, O.width, O.height), Lt.disconnect(), na.disconnect(), Jt.disconnect(), delete ne.dataset.glassTone, delete ne.dataset.glassOff, k = null, clearTimeout(Ee.timer), Ga = null, it = !1, c = null, h = null, Ae();
    };
  }, setTempo: (O) => {
    s = O, l && (O ? l.dataset.glassTempo = O : delete l.dataset.glassTempo);
  } };
}
const isSweeping = () => Po;
export {
  go as getGlassEngine,
  vt as stepSpring,
  Ca as SPRINGS,
  K as clamp,
  ze as lerp,
  gs as DESIGN_UNIT,
  Uo as paintDom,
  As as paintAround,
  Wo as resolveSurface,
  Eh as sweepPage,
  Rh as sweepFrom,
  gl as SWEEP,
  isSweeping,
  nf as createGlassPopup,
  sf as POPUP_CSS
};
