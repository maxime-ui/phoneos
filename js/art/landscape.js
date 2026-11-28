/* Astéria — briques de paysage des illustrations d'histoire.
 * Chaque fonction renvoie un fragment SVG (viewBox 320 × 130). Les décors sont assemblés en
 * couches, de l'arrière vers l'avant, par js/svgart.js ; tout est déterministe grâce au
 * générateur aléatoire reproductible fourni en argument. */
"use strict";

const Landscape = (function () {
  const W = 320;
  const H = 130;
  const n1 = (v) => (Math.round(v * 10) / 10).toString();

  const SKIES = {
    dawn: { stops: ["#2a2150", "#a05a7a", "#f6b26b"], sun: "#ffe2a8" },
    morning: { stops: ["#4f78ad", "#9ec4e0", "#f6e8c4"], sun: "#fff6d0" },
    forest: { stops: ["#2f5a4a", "#6fa584", "#d6e8a4"], sun: "#f4f0b8" },
    dusk: { stops: ["#241d4a", "#86466a", "#f08a5a"], sun: "#ffb27a" },
    night: { stops: ["#080d22", "#18254a", "#3a4c80"], sun: "#dfe6ff" },
    nightGreen: { stops: ["#050f0c", "#11332a", "#2c6a58"], sun: "#c8ffe8" },
    ash: { stops: ["#26110d", "#6a2a1a", "#e0642c"], sun: "#ff9a5a" },
    blood: { stops: ["#200707", "#661616", "#d24a2a"], sun: "#ff6a4a" },
    storm: { stops: ["#161a2c", "#3a405e", "#7a82a0"], sun: "#c8d0f0" },
    gold: { stops: ["#35265a", "#c27a5a", "#ffe0a0"], sun: "#fff0c0" },
    deep: { stops: ["#040a08", "#0c1f1a", "#1c4a3c"], sun: "#9affc8" },
  };

  function sky(id, name) {
    const [a, b, c] = (SKIES[name] || SKIES.night).stops;
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="0.62" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>';
  }

  function stars(rng, count, maxY, bright) {
    let s = '<g fill="#e8eeff">';
    for (let i = 0; i < count; i++) {
      s += '<circle cx="' + n1(rng() * W) + '" cy="' + n1(rng() * maxY) + '" r="' + n1(0.35 + rng() * (bright ? 1.1 : 0.7)) + '" opacity="' + n1(0.3 + rng() * 0.7) + '"/>';
    }
    return s + "</g>";
  }

  // Astre (soleil / lune) avec halo ; type "moon" ajoute des cratères.
  function orb(id, x, y, r, color, kind) {
    let s = '<defs><radialGradient id="' + id + '"><stop offset="0" stop-color="' + color + '" stop-opacity="0.85"/><stop offset="0.35" stop-color="' + color + '" stop-opacity="0.28"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></radialGradient></defs>';
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 4.2) + '" fill="url(#' + id + ')"/>';
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
    if (kind === "moon") s += '<g fill="#000" opacity="0.13"><circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.2) + '" r="' + (r * 0.22) + '"/><circle cx="' + (x + r * 0.35) + '" cy="' + (y + r * 0.3) + '" r="' + (r * 0.3) + '"/><circle cx="' + (x + r * 0.1) + '" cy="' + (y - r * 0.5) + '" r="' + (r * 0.14) + '"/></g>';
    if (kind === "eclipse") s += '<circle cx="' + (x + r * 0.22) + '" cy="' + y + '" r="' + (r * 0.94) + '" fill="#06060c"/>';
    return s;
  }

  function clouds(rng, count, color, y0, spread, opacity) {
    let s = '<g fill="' + color + '" opacity="' + (opacity || 0.5) + '">';
    for (let i = 0; i < count; i++) {
      const x = rng() * W, y = y0 + rng() * (spread || 20), w = 30 + rng() * 50;
      s += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(w) + '" ry="' + n1(3 + rng() * 4) + '"/><ellipse cx="' + n1(x - w * 0.3) + '" cy="' + n1(y + 2) + '" rx="' + n1(w * 0.6) + '" ry="' + n1(3) + '"/>';
    }
    return s + "</g>";
  }

  // Ligne de relief : "mountain" (arêtes vives) ou "hill" (courbes douces).
  function ridge(rng, baseY, amp, color, kind, opts) {
    const o = opts || {};
    const step = kind === "mountain" ? 24 : 36;
    const f = 0.01 + rng() * 0.02, p = rng() * 6.28, f2 = 0.035 + rng() * 0.03, p2 = rng() * 6.28;
    const pts = [];
    for (let x = -step; x <= W + step; x += step) {
      const wave = 0.55 * (0.5 + 0.5 * Math.sin(x * f + p)) + 0.3 * (0.5 + 0.5 * Math.sin(x * f2 + p2)) + 0.15 * rng();
      pts.push([x + (kind === "mountain" ? (rng() - 0.5) * 8 : 0), baseY - amp * wave]);
    }
    let d = "M" + pts[0][0] + " " + H + " L" + n1(pts[0][0]) + " " + n1(pts[0][1]);
    if (kind === "mountain") {
      pts.forEach((p1, i) => { if (i) { d += " L" + n1(p1[0]) + " " + n1(p1[1]); } });
    } else {
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2;
        d += " Q" + n1(pts[i - 1][0]) + " " + n1(pts[i - 1][1]) + " " + n1(mx) + " " + n1(my);
      }
      d += " L" + n1(pts[pts.length - 1][0]) + " " + n1(pts[pts.length - 1][1]);
    }
    d += " L" + pts[pts.length - 1][0] + " " + H + "Z";
    let s = '<path d="' + d + '" fill="' + color + '"/>';
    if (o.snow && kind === "mountain") s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="0.8"/>';
    return s;
  }

  /* ----- Arbres ----- */
  function pine(x, y, h, color) {
    const w = h * 0.34;
    const t1 = y - h * 0.42, t2 = y - h * 0.72, top = y - h;
    return '<path d="M' + n1(x) + " " + n1(top) + " L" + n1(x + w * 0.55) + " " + n1(t2) + " L" + n1(x + w * 0.3) + " " + n1(t2) + " L" + n1(x + w * 0.8) + " " + n1(t1) + " L" + n1(x + w * 0.45) + " " + n1(t1) + " L" + n1(x + w) + " " + n1(y - h * 0.1) +
      " L" + n1(x + 1.2) + " " + n1(y - h * 0.1) + " L" + n1(x + 1.2) + " " + n1(y) + " L" + n1(x - 1.2) + " " + n1(y) + " L" + n1(x - 1.2) + " " + n1(y - h * 0.1) + " L" + n1(x - w) + " " + n1(y - h * 0.1) + " L" + n1(x - w * 0.45) + " " + n1(t1) + " L" + n1(x - w * 0.8) + " " + n1(t1) + " L" + n1(x - w * 0.3) + " " + n1(t2) + " L" + n1(x - w * 0.55) + " " + n1(t2) + 'Z" fill="' + color + '"/>';
  }

  function pines(rng, y, count, color, hMin, hMax, x0, x1) {
    let s = "";
    const a = x0 == null ? -10 : x0, b = x1 == null ? W + 10 : x1;
    for (let i = 0; i < count; i++) {
      const x = a + ((i + rng() * 0.8) / count) * (b - a);
      s += pine(x, y + rng() * 4, hMin + rng() * (hMax - hMin), color);
    }
    return s;
  }

  function roundTree(x, y, h, trunk, leaf) {
    return '<rect x="' + n1(x - h * 0.05) + '" y="' + n1(y - h * 0.55) + '" width="' + n1(h * 0.1) + '" height="' + n1(h * 0.55) + '" fill="' + trunk + '"/>' +
      '<g fill="' + leaf + '"><circle cx="' + n1(x) + '" cy="' + n1(y - h * 0.72) + '" r="' + n1(h * 0.3) + '"/><circle cx="' + n1(x - h * 0.2) + '" cy="' + n1(y - h * 0.55) + '" r="' + n1(h * 0.22) + '"/><circle cx="' + n1(x + h * 0.2) + '" cy="' + n1(y - h * 0.55) + '" r="' + n1(h * 0.22) + '"/></g>';
  }

  function deadTree(x, y, h, color) {
    return '<path d="M' + n1(x) + " " + n1(y) + " L" + n1(x + 0.8) + " " + n1(y - h * 0.5) + " L" + n1(x + h * 0.25) + " " + n1(y - h * 0.8) + " M" + n1(x + 0.8) + " " + n1(y - h * 0.5) + " L" + n1(x - h * 0.22) + " " + n1(y - h * 0.78) + " M" + n1(x + 0.6) + " " + n1(y - h * 0.7) + " L" + n1(x + h * 0.04) + " " + n1(y - h) + " M" + n1(x + h * 0.1) + " " + n1(y - h * 0.68) + " L" + n1(x + h * 0.3) + " " + n1(y - h * 0.62) + '" stroke="' + color + '" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  // Arbre colossal ; faceGlow ajoute un visage sculpté dans l'écorce.
  function giantTree(x, y, h, trunk, leaf, faceGlow) {
    const w = h * 0.2;
    let s = '<path d="M' + n1(x - w * 1.6) + " " + n1(y) + " C" + n1(x - w * 0.6) + " " + n1(y - h * 0.2) + " " + n1(x - w * 0.5) + " " + n1(y - h * 0.6) + " " + n1(x - w * 0.6) + " " + n1(y - h * 0.8) + " L" + n1(x + w * 0.6) + " " + n1(y - h * 0.8) + " C" + n1(x + w * 0.5) + " " + n1(y - h * 0.6) + " " + n1(x + w * 0.6) + " " + n1(y - h * 0.2) + " " + n1(x + w * 1.6) + " " + n1(y) + 'Z" fill="' + trunk + '"/>';
    s += '<g fill="' + leaf + '"><ellipse cx="' + n1(x) + '" cy="' + n1(y - h * 0.92) + '" rx="' + n1(h * 0.42) + '" ry="' + n1(h * 0.22) + '"/><ellipse cx="' + n1(x - h * 0.28) + '" cy="' + n1(y - h * 0.8) + '" rx="' + n1(h * 0.24) + '" ry="' + n1(h * 0.14) + '"/><ellipse cx="' + n1(x + h * 0.3) + '" cy="' + n1(y - h * 0.82) + '" rx="' + n1(h * 0.26) + '" ry="' + n1(h * 0.15) + '"/></g>';
    if (faceGlow) {
      const fy = y - h * 0.5;
      s += '<g fill="' + faceGlow + '"><path d="M' + n1(x - w * 0.34) + " " + n1(fy) + " l" + n1(w * 0.22) + " -2.4 l0 3.4Z M" + n1(x + w * 0.34) + " " + n1(fy) + " l" + n1(-w * 0.22) + " -2.4 l0 3.4Z" + '"/></g>' +
        '<path d="M' + n1(x - w * 0.22) + " " + n1(fy + h * 0.1) + " Q" + n1(x) + " " + n1(fy + h * 0.14) + " " + n1(x + w * 0.22) + " " + n1(fy + h * 0.1) + '" stroke="' + faceGlow + '" stroke-width="1" fill="none" opacity="0.8"/>';
    }
    return s;
  }

  /* ----- Bâtiments ----- */
  function house(x, y, w, h, wall, roof, lit, smoke) {
    let s = '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + wall + '"/>';
    s += '<path d="M' + (x - 3) + " " + (y - h) + " L" + (x + w / 2) + " " + (y - h - w * 0.45) + " L" + (x + w + 3) + " " + (y - h) + 'Z" fill="' + roof + '"/>';
    s += '<rect x="' + (x + w * 0.6) + '" y="' + (y - h - w * 0.5) + '" width="3.4" height="' + (w * 0.3) + '" fill="' + wall + '"/>';
    if (lit) s += '<rect x="' + (x + w * 0.18) + '" y="' + (y - h * 0.7) + '" width="' + (w * 0.22) + '" height="' + (h * 0.32) + '" fill="' + lit + '"/><ellipse cx="' + (x + w * 0.29) + '" cy="' + (y - h * 0.55) + '" rx="' + (w * 0.3) + '" ry="' + (h * 0.4) + '" fill="' + lit + '" opacity="0.18"/>';
    s += '<rect x="' + (x + w * 0.62) + '" y="' + (y - h * 0.55) + '" width="' + (w * 0.2) + '" height="' + (h * 0.55) + '" fill="#000" opacity="0.4"/>';
    if (smoke) s += '<path d="M' + (x + w * 0.66) + " " + (y - h - w * 0.5) + " q-5 -8 1 -14 q6 -6 -1 -14" + '" stroke="#cfd6e8" stroke-width="2.4" fill="none" opacity="0.28" stroke-linecap="round"/>';
    return s;
  }

  function columns(x, y, count, gap, height, color, broken, rng) {
    let s = "";
    for (let i = 0; i < count; i++) {
      const hh = broken ? height * (0.35 + rng() * 0.65) : height;
      const cx = x + i * gap;
      s += '<rect x="' + (cx - 3.2) + '" y="' + (y - hh) + '" width="6.4" height="' + hh + '" fill="' + color + '"/>';
      s += '<rect x="' + (cx - 4.4) + '" y="' + (y - hh - 2) + '" width="8.8" height="2.6" fill="' + color + '"/><rect x="' + (cx - 4.4) + '" y="' + (y - 2) + '" width="8.8" height="2.4" fill="' + color + '"/>';
      if (broken && hh < height) s += '<path d="M' + (cx - 3.2) + " " + (y - hh) + " l2 -3 l2 2 l2 -3 l1.4 4Z" + '" fill="' + color + '"/>';
    }
    return s;
  }

  function temple(x, y, scale, color, glow) {
    const s0 = scale;
    let s = '<g transform="translate(' + x + " " + y + ") scale(" + s0 + ')">';
    s += '<rect x="-50" y="-4" width="100" height="4" fill="' + color + '"/><rect x="-44" y="-8" width="88" height="4" fill="' + color + '"/><rect x="-38" y="-12" width="76" height="4" fill="' + color + '"/>';
    for (let i = -3; i <= 3; i++) s += '<rect x="' + (i * 11 - 2.6) + '" y="-50" width="5.2" height="38" fill="' + color + '"/>';
    s += '<rect x="-40" y="-54" width="80" height="5" fill="' + color + '"/><path d="M-44 -54 L0 -76 L44 -54Z" fill="' + color + '"/>';
    if (glow) s += '<rect x="-7" y="-46" width="14" height="34" fill="' + glow + '" opacity="0.55"/><ellipse cx="0" cy="-30" rx="22" ry="30" fill="' + glow + '" opacity="0.16"/>';
    return s + "</g>";
  }

  function volcano(x, y, w, h, body, lava) {
    let s = '<path d="M' + (x - w / 2) + " " + y + " L" + (x - w * 0.09) + " " + (y - h) + " L" + (x + w * 0.09) + " " + (y - h) + " L" + (x + w / 2) + " " + y + 'Z" fill="' + body + '"/>';
    s += '<ellipse cx="' + x + '" cy="' + (y - h) + '" rx="' + (w * 0.1) + '" ry="2.6" fill="' + lava + '"/><ellipse cx="' + x + '" cy="' + (y - h) + '" rx="' + (w * 0.22) + '" ry="7" fill="' + lava + '" opacity="0.28"/>';
    s += '<g stroke="' + lava + '" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.85"><path d="M' + (x - 2) + " " + (y - h + 1) + " Q" + (x - w * 0.14) + " " + (y - h * 0.5) + " " + (x - w * 0.24) + " " + y + "M" + (x + 2) + " " + (y - h + 1) + " Q" + (x + w * 0.1) + " " + (y - h * 0.55) + " " + (x + w * 0.2) + " " + y + '"/></g>';
    s += '<g fill="#2a1a18" opacity="0.5"><circle cx="' + (x + 6) + '" cy="' + (y - h - 8) + '" r="7"/><circle cx="' + (x - 3) + '" cy="' + (y - h - 17) + '" r="9"/><circle cx="' + (x + 8) + '" cy="' + (y - h - 28) + '" r="11"/></g>';
    return s;
  }

  function banner(x, y, h, cloth, emblem) {
    return '<rect x="' + (x - 0.8) + '" y="' + (y - h) + '" width="1.6" height="' + h + '" fill="#2a2018"/><path d="M' + x + " " + (y - h) + " L" + (x + 14) + " " + (y - h + 2) + " L" + (x + 12) + " " + (y - h + 12) + " L" + (x + 14) + " " + (y - h + 22) + " L" + x + " " + (y - h + 20) + 'Z" fill="' + cloth + '"/>' +
      (emblem ? '<circle cx="' + (x + 7) + '" cy="' + (y - h + 11) + '" r="3" fill="' + emblem + '" opacity="0.85"/>' : "");
  }

  function tent(x, y, w, h, color, glow) {
    return '<path d="M' + (x - w / 2) + " " + y + " L" + x + " " + (y - h) + " L" + (x + w / 2) + " " + y + 'Z" fill="' + color + '"/><path d="M' + x + " " + (y - h) + " L" + (x - 4) + " " + y + " L" + (x + 4) + " " + y + 'Z" fill="' + (glow || "#000") + '" opacity="' + (glow ? 0.55 : 0.4) + '"/>';
  }

  function torch(x, y, rng, color) {
    return '<rect x="' + (x - 0.9) + '" y="' + (y - 14) + '" width="1.8" height="14" fill="#2a2018"/><circle cx="' + x + '" cy="' + (y - 17) + '" r="9" fill="' + color + '" opacity="0.2"/><path d="M' + x + " " + (y - 24) + " q4 5 0 9 q-4 -2 -2 -6 q1 -1 2 -3Z" + '" fill="' + color + '"/><circle cx="' + x + '" cy="' + (y - 16) + '" r="1.6" fill="#fff3c4"/>';
  }

  function palisade(x0, x1, y, h, color) {
    let s = "";
    for (let x = x0; x < x1; x += 5) s += '<path d="M' + x + " " + y + " L" + x + " " + (y - h) + " L" + (x + 2.5) + " " + (y - h - 4) + " L" + (x + 5) + " " + (y - h) + " L" + (x + 5) + " " + y + 'Z" fill="' + color + '"/>';
    return s;
  }

  function tower(x, y, w, h, color, lit) {
    return '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + color + '"/><path d="M' + (x - w / 2 - 3) + " " + (y - h) + " L" + x + " " + (y - h - w * 0.8) + " L" + (x + w / 2 + 3) + " " + (y - h) + 'Z" fill="' + color + '"/>' +
      (lit ? '<rect x="' + (x - 2) + '" y="' + (y - h * 0.7) + '" width="4" height="7" fill="' + lit + '"/>' : "");
  }

  function rune(x, y, rx, color, rotateA) {
    return '<g transform="translate(' + x + " " + y + ')"><ellipse rx="' + rx + '" ry="' + (rx * 0.28) + '" fill="none" stroke="' + color + '" stroke-width="1.2" opacity="0.9"/><ellipse rx="' + (rx * 0.72) + '" ry="' + (rx * 0.2) + '" fill="none" stroke="' + color + '" stroke-width="0.8" stroke-dasharray="3 3" opacity="0.8"/><ellipse rx="' + rx + '" ry="' + (rx * 0.28) + '" fill="' + color + '" opacity="0.12"/></g>';
  }

  function lightBeam(x, y0, y1, w, color) {
    return '<path d="M' + (x - w * 0.4) + " " + y1 + " L" + (x - w) + " " + y0 + " L" + (x + w) + " " + y0 + " L" + (x + w * 0.4) + " " + y1 + 'Z" fill="' + color + '" opacity="0.14"/><path d="M' + (x - w * 0.18) + " " + y1 + " L" + (x - w * 0.4) + " " + y0 + " L" + (x + w * 0.4) + " " + y0 + " L" + (x + w * 0.18) + " " + y1 + 'Z" fill="' + color + '" opacity="0.22"/>';
  }

  function sunRays(x, y, color, count, spread) {
    let s = '<g fill="' + color + '" opacity="0.10">';
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + ((i / (count - 1)) - 0.5) * (spread || 2.2);
      s += '<path d="M' + x + " " + y + " L" + n1(x + Math.cos(a - 0.05) * 260) + " " + n1(y + Math.sin(a - 0.05) * 260) + " L" + n1(x + Math.cos(a + 0.05) * 260) + " " + n1(y + Math.sin(a + 0.05) * 260) + 'Z"/>';
    }
    return s + "</g>";
  }

  function fog(rng, y, color, opacity, thickness) {
    let s = '<g fill="' + color + '">';
    for (let i = 0; i < 5; i++) s += '<ellipse cx="' + n1(-20 + i * 85 + rng() * 30) + '" cy="' + n1(y + rng() * 6) + '" rx="' + n1(60 + rng() * 50) + '" ry="' + n1((thickness || 6) * (0.6 + rng() * 0.6)) + '" opacity="' + n1((opacity || 0.3) * (0.5 + rng() * 0.6)) + '"/>';
    return s + "</g>";
  }

  function lavaRiver(rng, y, color) {
    let d = "M-10 " + (y + 10);
    for (let x = 0; x <= W + 20; x += 40) d += " Q" + n1(x - 20) + " " + n1(y + 2 + rng() * 8) + " " + x + " " + n1(y + 6 + rng() * 6);
    return '<path d="' + d + '" stroke="' + color + '" stroke-width="3.4" fill="none" opacity="0.9"/><path d="' + d + '" stroke="#ffe0a0" stroke-width="1.1" fill="none" opacity="0.8"/><path d="' + d + '" stroke="' + color + '" stroke-width="9" fill="none" opacity="0.18"/>';
  }

  /* ----- Sol et avant-plan ----- */
  function ground(rng, y, color, grass) {
    let s = '<rect x="0" y="' + y + '" width="' + W + '" height="' + (H - y) + '" fill="' + color + '"/>';
    if (grass) {
      let d = "M0 " + (y + 1);
      for (let x = 0; x <= W; x += 6) d += " L" + x + " " + n1(y - 2 - rng() * 4) + " L" + (x + 3) + " " + (y + 1);
      s += '<path d="' + d + ' L' + W + " " + (y + 3) + " L0 " + (y + 3) + 'Z" fill="' + grass + '"/>';
    }
    return s;
  }

  function foregroundGrass(rng, color, density, height) {
    let d = "M-4 " + H;
    for (let x = -4; x <= W + 4; x += density) {
      const hh = 3 + rng() * (height || 9);
      d += " L" + n1(x) + " " + H + " L" + n1(x + 1 + rng() * 2) + " " + n1(H - hh) + " L" + n1(x + 3) + " " + H;
    }
    return '<path d="' + d + ' L' + (W + 4) + " " + H + 'Z" fill="' + color + '"/>';
  }

  function rocks(rng, y, color, count) {
    let s = '<g fill="' + color + '">';
    for (let i = 0; i < count; i++) {
      const x = rng() * W, w = 6 + rng() * 14, h = 4 + rng() * 8;
      s += '<path d="M' + n1(x) + " " + y + " L" + n1(x + w * 0.2) + " " + n1(y - h) + " L" + n1(x + w * 0.7) + " " + n1(y - h * 0.8) + " L" + n1(x + w) + " " + y + 'Z"/>';
    }
    return s + "</g>";
  }

  /* ----- Particules ----- */
  function particles(rng, kind, count, color, y0, y1) {
    let s = "";
    const lo = y0 == null ? 0 : y0, hi = y1 == null ? H : y1;
    for (let i = 0; i < count; i++) {
      const x = rng() * W, y = lo + rng() * (hi - lo);
      if (kind === "ember") s += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(0.5 + rng() * 1.1) + '" fill="' + color + '" opacity="' + n1(0.4 + rng() * 0.6) + '"/>';
      else if (kind === "ash") s += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(0.6 + rng() * 1.1) + '" ry="0.5" fill="' + color + '" opacity="' + n1(0.25 + rng() * 0.5) + '" transform="rotate(' + Math.round(rng() * 180) + " " + n1(x) + " " + n1(y) + ')"/>';
      else if (kind === "firefly") s += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="3" fill="' + color + '" opacity="0.18"/><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="0.9" fill="' + color + '"/>';
      else if (kind === "wisp") s += '<path d="M' + n1(x) + " " + n1(y) + " q2 -3 4 0 q-1 3 -4 0Z" + '" fill="' + color + '" opacity="' + n1(0.3 + rng() * 0.5) + '"/><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="3.4" fill="' + color + '" opacity="0.14"/>';
      else if (kind === "mote") s += artSpark(Math.round(x * 10) / 10, Math.round(y * 10) / 10, 1.2 + rng() * 1.6, color, 0.5 + rng() * 0.5);
      else if (kind === "bird") s += '<path d="M' + n1(x) + " " + n1(y) + " q2 -2.4 4 0 q2 -2.4 4 0" + '" stroke="' + color + '" stroke-width="0.9" fill="none"/>';
    }
    return s;
  }

  function vignette(id) {
    return '<defs><radialGradient id="' + id + '" cx="50%" cy="50%" r="75%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>';
  }

  return { W, H, SKIES, sky, stars, orb, clouds, ridge, pine, pines, roundTree, deadTree, giantTree, house, columns, temple, volcano, banner, tent, torch, palisade, tower, rune, lightBeam, sunRays, fog, lavaRiver, ground, foregroundGrass, rocks, particles, vignette };
})();
