/* Astéria — illustrations d'histoire (SVG procédural).
 *
 * OS.art.scene(opts) assemble un décor en couches (ciel, astres, reliefs, forêts, bâtiments,
 * brume, particules) puis dessine les personnages. Chaque chapitre du Mode Histoire a sa
 * propre composition, choisie par `opts.art` (voir ART ci-dessous) ; sans `art`, le décor est
 * déduit de `opts.ground` / `opts.sky` pour rester compatible avec les anciennes données.
 * Les briques de dessin sont dans js/art/landscape.js et js/art/figures.js. */
"use strict";

OS.art = (() => {
  const L = Landscape;
  const W = L.W;
  const H = L.H;
  let counter = 0;

  /* Chaque composition reçoit un contexte et renvoie [arrière-plan, avant-plan] :
     l'arrière-plan est dessiné avant les personnages, l'avant-plan (herbe, particules,
     vignettage) par-dessus. */
  const ART = {
    "village-aube": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "dawn") + L.sunRays(232, 80, "#ffe2a8", 9) + L.orb(id("o"), 232, 78, 11, "#ffe2a8", "sun") + L.clouds(rng, 5, "#f4b0a0", 22, 30, 0.45);
      b += L.ridge(rng, 88, 34, "#6a4a78", "mountain") + L.ridge(rng, 98, 20, "#3e3358", "hill");
      [[26, 30, 24], [62, 26, 22], [102, 34, 26], [248, 30, 24], [286, 26, 22]].forEach(([x, w, h], i) => { b += L.house(x, 106, w, h, "#2b2742", "#4a2f4a", "#ffd27a", i % 2 === 0); });
      b += L.pines(rng, 108, 7, "#241f3a", 22, 34, 150, 232) + L.ground(rng, 106, "#1d1a30", "#2a2545") + L.fog(rng, 104, "#f4b0a0", 0.28, 5);
      const f = L.particles(rng, "bird", 4, "#1b1530", 14, 40) + L.particles(rng, "mote", 8, "#ffe2a8", 30, 100) + L.foregroundGrass(rng, "#120f20", 7, 8);
      return [b, f];
    },
    "patrouille-nuit": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "night") + L.stars(rng, 60, 60, true) + L.orb(id("o"), 70, 28, 9, "#dfe6ff", "moon") + L.clouds(rng, 3, "#1c2850", 20, 26, 0.5);
      b += L.ridge(rng, 84, 28, "#0f1630", "mountain") + L.pines(rng, 100, 16, "#0c1224", 28, 52) + L.pines(rng, 108, 12, "#070b18", 34, 60);
      for (let i = 0; i < 6; i++) { const x = 10 + rng() * 300, y = 74 + rng() * 22; b += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="0.9" fill="#ff4a4a"/><circle cx="' + (x + 3.2).toFixed(1) + '" cy="' + y.toFixed(1) + '" r="0.9" fill="#ff4a4a"/>'; }
      b += L.ground(rng, 108, "#070a14", "#0d1426") + L.fog(rng, 102, "#5a6aa0", 0.3, 6);
      const f = L.particles(rng, "bird", 3, "#05070f", 18, 44) + L.foregroundGrass(rng, "#03050a", 6, 9);
      return [b, f];
    },
    "croix-rodeurs": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "forest") + L.lightBeam(86, 0, 108, 16, "#f4f0b8") + L.lightBeam(206, 0, 108, 12, "#f4f0b8") + L.ridge(rng, 80, 22, "#2a5a45", "hill");
      b += L.pines(rng, 104, 14, "#1d4a38", 30, 54) + L.pines(rng, 108, 10, "#143a2c", 38, 64);
      b += L.giantTree(26, 112, 112, "#1a2a20", "#173d2c") + L.giantTree(296, 112, 120, "#1a2a20", "#173d2c");
      b += '<rect x="203" y="70" width="3.4" height="38" fill="#3a2a1c"/><path d="M190 80 L219 74M190 74 L219 80" stroke="#d8c8a0" stroke-width="1.6"/><path d="M219 74 l-4 -1.6 l1 3.2Z M219 80 l-4 -1.6 l1 3.2Z" fill="#d8c8a0"/>';
      b += L.ground(rng, 108, "#14291f", "#245c3c");
      const f = L.particles(rng, "firefly", 14, "#f4f0b8", 40, 104) + L.foregroundGrass(rng, "#0a1a12", 6, 10);
      return [b, f];
    },
    "campement-gortak": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "dawn") + L.orb(id("o"), 250, 74, 10, "#ffb27a", "sun") + L.ridge(rng, 86, 30, "#4a3050", "mountain") + L.pines(rng, 100, 12, "#2a1c34", 24, 40);
      [[58, 36, 26], [118, 30, 22], [252, 38, 28]].forEach(([x, w, h]) => { b += L.tent(x, 108, w, h, "#3a2828", "#ff9a4a"); });
      b += L.banner(92, 108, 38, "#8a1f2a", "#e8dcc0") + L.banner(214, 108, 42, "#8a1f2a", "#e8dcc0");
      [150, 184, 282].forEach((x) => { b += L.torch(x, 108, rng, "#ffb347"); });
      b += L.ground(rng, 108, "#1c1418", "#2a1c1c") + '<path d="M150 90 q-4 -10 2 -18 q6 -8 -1 -18M184 90 q-4 -10 2 -18" stroke="#5a4a4a" stroke-width="3" fill="none" opacity="0.4" stroke-linecap="round"/>';
      const f = L.particles(rng, "ember", 18, "#ffb347", 30, 106) + L.foregroundGrass(rng, "#0e0a0c", 8, 7);
      return [b, f];
    },
    "foret-qui-parle": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "nightGreen") + L.stars(rng, 20, 40, false) + L.ridge(rng, 80, 24, "#0b241d", "hill");
      b += L.pines(rng, 100, 14, "#08201a", 40, 70);
      [[34, 116], [110, 126], [206, 120], [288, 124]].forEach(([x, h]) => { b += L.giantTree(x, 112, h, "#0c1f19", "#0b2b22", "#9affc8"); });
      b += L.ground(rng, 108, "#06120e", "#0c2a20") + L.fog(rng, 96, "#7affc8", 0.2, 8) + L.fog(rng, 106, "#7affc8", 0.18, 5);
      const f = L.particles(rng, "wisp", 12, "#9affc8", 30, 100) + L.foregroundGrass(rng, "#030b08", 6, 11);
      return [b, f];
    },
    "sanctuaire-murmures": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "night") + L.stars(rng, 55, 62, true) + L.orb(id("o"), 238, 30, 12, "#dfe6ff", "moon") + L.ridge(rng, 88, 26, "#12183a", "mountain");
      b += L.temple(160, 108, 1, "#181f3c", "#e3b23c") + L.columns(30, 108, 3, 18, 44, "#181f3c", true, rng) + L.columns(250, 108, 3, 18, 40, "#181f3c", true, rng);
      b += L.ground(rng, 108, "#12172b", "#1a2142") + L.rune(160, 112, 62, "#7affd8") + L.fog(rng, 104, "#8aa0ff", 0.22, 6);
      const f = L.particles(rng, "wisp", 10, "#a8c8ff", 40, 104) + L.foregroundGrass(rng, "#080b18", 8, 6);
      return [b, f];
    },
    "spectre-urnes": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "deep");
      [[60, 74, 50], [160, 84, 66], [260, 74, 50]].forEach(([x, top, w]) => { b += '<path d="M' + (x - w) + " 130 L" + (x - w) + " " + (top + 30) + " Q" + (x - w) + " " + (top - 14) + " " + x + " " + (top - 22) + " Q" + (x + w) + " " + (top - 14) + " " + (x + w) + " " + (top + 30) + " L" + (x + w) + ' 130Z" fill="#0b1c18" stroke="#14382f" stroke-width="1.4"/>'; });
      b += L.columns(18, 108, 2, 284, 70, "#0e2520", false, rng);
      for (let i = 0; i < 7; i++) { const x = 30 + i * 42 + rng() * 14, y = 34 + rng() * 40; b += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')"><circle r="12" fill="#9affc8" opacity="0.12"/><path d="M-5 -6 L5 -6 L6.4 3 Q0 9 -6.4 3Z" fill="#4a4a46" stroke="#0a1210"/><path d="M-4 -6 Q0 -10 4 -6" fill="#2a2a28"/><path d="M0 -10 q3 -5 0 -10 q-3 -4 1 -8" stroke="#9affc8" stroke-width="1.6" fill="none" opacity="0.85"/></g>'; }
      b += L.ground(rng, 108, "#0a1512", null) + L.rune(160, 114, 70, "#9affc8") + L.fog(rng, 102, "#7affc8", 0.22, 7);
      const f = L.particles(rng, "wisp", 12, "#9affc8", 20, 100) + L.vignette(id("v"));
      return [b, f];
    },
    "serment": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "night") + L.stars(rng, 80, 70, true);
      b += '<g fill="none" stroke-linecap="round"><path d="M0 40 C60 10 120 60 180 30 C230 10 280 40 320 24" stroke="#7affc8" stroke-width="14" opacity="0.10"/><path d="M0 52 C70 24 130 70 190 44 C240 26 290 52 320 38" stroke="#b08aff" stroke-width="10" opacity="0.12"/></g>';
      b += L.ridge(rng, 92, 22, "#0e1428", "hill") + L.ground(rng, 108, "#101626", "#18203a") + L.rune(160, 112, 90, "#ffd27a");
      [[70, 98], [108, 92], [160, 88], [212, 92], [250, 98]].forEach(([x, y], i) => { const h = 26 + (i % 2) * 8; b += '<path d="M' + (x - 7) + " " + (y + 8) + " L" + (x - 5) + " " + (y - h) + " L" + (x + 5) + " " + (y - h + 3) + " L" + (x + 7) + " " + (y + 8) + 'Z" fill="#1a2140" stroke="#2c3866"/><path d="M' + x + " " + (y - h + 8) + " l0 12 M" + (x - 2.4) + " " + (y - h + 14) + " l4.8 0" + '" stroke="#ffd27a" stroke-width="1.2"/>' + L.lightBeam(x, 0, y - h, 4, "#ffd27a"); });
      const f = L.particles(rng, "mote", 16, "#ffe9a0", 20, 104) + L.vignette(id("v"));
      return [b, f];
    },
    "escalier-lave": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "ash") + L.clouds(rng, 5, "#3a1a12", 14, 34, 0.6) + L.ridge(rng, 90, 28, "#2a120c", "mountain");
      b += L.volcano(210, 108, 190, 88, "#1c0e0a", "#ff7a3c");
      let steps = "M168 106";
      for (let i = 0; i < 9; i++) steps += " L" + (178 + (i % 2 ? -14 : 20) + i * 3) + " " + (100 - i * 9) + " L" + (170 + (i % 2 ? 22 : -10) + i * 3) + " " + (95 - i * 9);
      b += '<path d="' + steps + '" stroke="#5a3a2a" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="' + steps + '" stroke="#ffb27a" stroke-width="0.6" fill="none" opacity="0.7"/>';
      b += L.lavaRiver(rng, 100, "#ff7a3c") + L.ground(rng, 108, "#1d0f0b", null) + '<path d="M0 118 Q60 112 120 120 T240 118 T320 120" stroke="#ff7a3c" stroke-width="1.6" fill="none" opacity="0.8"/>';
      const f = L.particles(rng, "ember", 28, "#ff9a4a", 10, 110) + L.vignette(id("v"));
      return [b, f];
    },
    "chevalier-cendres": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "ash") + L.orb(id("o"), 70, 60, 10, "#ff8a50", "sun") + L.clouds(rng, 6, "#4a2216", 12, 30, 0.55) + L.ridge(rng, 94, 22, "#26110d", "hill");
      b += '<g fill="#150b09" stroke="#2c1612" stroke-width="1"><path d="M196 108 L196 52 Q196 36 214 34 Q232 36 232 52 L238 70 L252 68 L254 108Z"/><path d="M200 34 L196 18 L208 28 L214 8 L220 28 L232 18 L228 34Z"/><rect x="206" y="44" width="16" height="3.4" fill="#ff7a3c" opacity="0.85"/><rect x="180" y="54" width="5" height="54"/><path d="M174 56 L183 40 L192 56Z"/></g>';
      [[40, 36], [104, 28], [284, 34]].forEach(([x, h]) => { b += L.deadTree(x, 108, h, "#1a0e0b"); });
      b += L.ground(rng, 108, "#241410", "#2e1a14") + L.fog(rng, 104, "#c8603a", 0.2, 6);
      const f = L.particles(rng, "ash", 40, "#d8c8c0", 0, 120) + L.particles(rng, "ember", 10, "#ff7a3c", 40, 108) + L.vignette(id("v"));
      return [b, f];
    },
    "dragon-cendres": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "ash") + L.sunRays(160, 130, "#ff9a5a", 7, 2.6) + L.clouds(rng, 6, "#5a2a1a", 10, 36, 0.6) + L.ridge(rng, 92, 24, "#1d0e0a", "mountain");
      b += L.volcano(66, 108, 120, 70, "#170b08", "#ff7a3c") + L.volcano(262, 108, 100, 56, "#170b08", "#ff7a3c");
      b += ArtFigures.dragon(112, 44, "#140a08") + '<path d="M232 36 Q262 44 280 30" stroke="#ff9a3c" stroke-width="3" fill="none" opacity="0.55"/><circle cx="244" cy="38" r="9" fill="#ff7a3c" opacity="0.28"/>';
      b += L.ground(rng, 108, "#1a0d09", null) + L.lavaRiver(rng, 106, "#ff7a3c");
      const f = L.particles(rng, "ember", 30, "#ffb06a", 10, 110) + L.vignette(id("v"));
      return [b, f];
    },
    "vent-sud": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "storm") + L.clouds(rng, 8, "#2a2e48", 8, 42, 0.7) + L.ridge(rng, 94, 22, "#171a2c", "mountain");
      b += ArtFigures.dragon(26, 52, "#0f1120");
      [[56, 40], [150, 32], [240, 44], [296, 36]].forEach(([x, h]) => { b += '<g transform="rotate(-10 ' + x + ' 108)">' + L.deadTree(x, 108, h, "#0d0f1c") + "</g>"; });
      b += L.ground(rng, 108, "#1a1b26", "#232436");
      let streaks = '<g stroke="#dfe6ff" stroke-linecap="round" fill="none" opacity="0.32">';
      for (let i = 0; i < 16; i++) { const x = rng() * 300, y = 10 + rng() * 100; streaks += '<path d="M' + x.toFixed(0) + " " + y.toFixed(0) + " q" + (14 + rng() * 22).toFixed(0) + " -3 " + (28 + rng() * 40).toFixed(0) + ' 2" stroke-width="' + (0.5 + rng()).toFixed(1) + '"/>'; }
      streaks += "</g>";
      const f = streaks + L.particles(rng, "ash", 40, "#d8d8e8", 0, 120) + L.vignette(id("v"));
      return [b, f];
    },
    "passant-sans-visage": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "night") + L.stars(rng, 36, 50, false) + L.orb(id("o"), 168, 38, 15, "#cfd8f0", "moon") + L.ridge(rng, 90, 18, "#10152a", "hill");
      b += L.deadTree(44, 108, 50, "#080b16") + L.deadTree(280, 108, 56, "#080b16") + L.deadTree(250, 108, 36, "#080b16");
      b += L.ground(rng, 108, "#0d0f1a", null) + '<path d="M130 130 L150 108 L176 108 L214 130Z" fill="#1a1f36" opacity="0.7"/>';
      b += '<g transform="translate(186 108)"><ellipse cy="1" rx="6" ry="1.4" fill="#000" opacity="0.4"/><path d="M-4 0 L-5 -22 Q-5 -30 0 -30 Q5 -30 5 -22 L4 0Z" fill="#070912"/><circle cy="-30" r="3.6" fill="#070912"/><path d="M5 -14 L9 -14 L9 -6 L5 -6Z" fill="#ffd27a"/><circle cx="7" cy="-10" r="9" fill="#ffd27a" opacity="0.18"/></g>';
      b += '<rect x="102" y="70" width="2.2" height="38" fill="#0a0c16"/><circle cx="103" cy="68" r="14" fill="#ffd27a" opacity="0.16"/><circle cx="103" cy="68" r="3" fill="#ffe9a0"/>';
      b += L.fog(rng, 100, "#9aa6d0", 0.34, 8) + L.fog(rng, 108, "#9aa6d0", 0.3, 6);
      const f = L.particles(rng, "mote", 6, "#ffe9a0", 50, 104) + L.vignette(id("v"));
      return [b, f];
    },
    "cendres-prient": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "dusk") + L.orb(id("o"), 160, 76, 14, "#ff9a5a", "sun") + L.clouds(rng, 5, "#6a3a3a", 14, 30, 0.5) + L.ridge(rng, 96, 18, "#2a1620", "hill");
      b += '<g fill="#150c10" stroke="#2a1820"><path d="M92 108 L92 50 L112 50 L112 30 L128 22 L128 44 L192 44 L192 22 L208 30 L208 50 L228 50 L228 108Z"/><path d="M132 108 L132 62 Q160 40 188 62 L188 108Z" fill="#ffb27a" opacity="0.3" stroke="#ffb27a" stroke-opacity="0.5"/></g><path d="M112 50 L116 40 L122 48 L130 36 L134 50Z" fill="#1a0e12"/>';
      [134, 160, 186].forEach((x) => { b += '<g transform="translate(' + x + ' 108)"><ellipse cy="1" rx="7" ry="1.6" fill="#000" opacity="0.4"/><path d="M-5 0 L-3 -9 Q-5 -13 0 -14 Q5 -13 3 -9 L5 0Z" fill="#0a0608"/><circle cy="-15" r="2.8" fill="#0a0608"/></g>'; });
      b += L.deadTree(48, 108, 34, "#1a0e12") + L.deadTree(276, 108, 40, "#1a0e12");
      b += L.ground(rng, 108, "#1c1014", "#26161a") + L.fog(rng, 104, "#c06a5a", 0.22, 6);
      const f = L.particles(rng, "ash", 50, "#e8d8d0", 0, 120) + L.particles(rng, "ember", 8, "#ff9a4a", 50, 108) + L.vignette(id("v"));
      return [b, f];
    },
    "golem-serment": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "deep") + L.ridge(rng, 84, 24, "#0a1c16", "hill");
      b += '<g fill="#0a1a16" stroke="#17332b" stroke-width="1.4"><path d="M92 108 L84 60 L106 46 L132 52 L132 34 L188 34 L188 52 L214 46 L236 60 L228 108Z"/><rect x="140" y="38" width="40" height="26" fill="#0e221c"/></g>';
      b += '<rect x="148" y="46" width="9" height="5" fill="#6affc0"/><rect x="163" y="46" width="9" height="5" fill="#6affc0"/><rect x="144" y="43" width="17" height="11" fill="#6affc0" opacity="0.2"/><rect x="159" y="43" width="17" height="11" fill="#6affc0" opacity="0.2"/><path d="M152 60 L168 60" stroke="#17332b" stroke-width="3"/><path d="M110 70 L118 90M210 72 L204 94M160 70 L158 100" stroke="#6affc0" stroke-width="1" opacity="0.6"/>';
      b += L.pines(rng, 104, 12, "#06130f", 38, 70) + L.giantTree(34, 112, 120, "#0a1814", "#0a241c") + L.giantTree(290, 112, 124, "#0a1814", "#0a241c");
      b += L.ground(rng, 108, "#050e0b", "#0c261d") + L.fog(rng, 100, "#6affc0", 0.18, 8) + L.fog(rng, 108, "#6affc0", 0.16, 5);
      const f = L.particles(rng, "wisp", 10, "#6affc0", 30, 104) + L.foregroundGrass(rng, "#02080a", 6, 10);
      return [b, f];
    },
    "triade-fer": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "gold") + L.sunRays(160, 70, "#fff0c0", 9) + L.orb(id("o"), 160, 62, 13, "#fff0c0", "sun") + L.ridge(rng, 88, 26, "#6a4a5a", "mountain") + L.ridge(rng, 98, 14, "#3a2a40", "hill");
      b += L.palisade(30, 290, 108, 22, "#2a2030") + L.tower(40, 108, 20, 52, "#241a2c", "#ffd27a") + L.tower(280, 108, 20, 52, "#241a2c", "#ffd27a");
      b += '<path d="M138 108 L138 76 Q160 60 182 76 L182 108Z" fill="#0e0a14"/><path d="M138 76 Q160 60 182 76" stroke="#b8a070" stroke-width="2" fill="none"/>' + L.banner(78, 108, 46, "#6a1f2a", "#d8d8e0") + L.banner(236, 108, 46, "#6a1f2a", "#d8d8e0");
      b += L.ground(rng, 108, "#2a2030", "#3a2c3a");
      const f = L.particles(rng, "mote", 14, "#fff0c0", 20, 104) + L.foregroundGrass(rng, "#1a1220", 8, 6);
      return [b, f];
    },
    "crateres": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "blood") + L.stars(rng, 24, 40, false) + L.orb(id("o"), 236, 36, 17, "#ff5a3a", "eclipse") + L.clouds(rng, 4, "#4a1010", 18, 28, 0.5) + L.ridge(rng, 94, 34, "#2a0c0c", "mountain");
      b += '<path d="M-10 108 L20 70 L34 84 L62 56 L84 80 L100 74 L118 108Z M200 108 L224 64 L240 80 L270 50 L296 76 L330 108Z" fill="#1a0808" stroke="#3a1414"/>';
      [[150, 110, 28], [60, 114, 18], [250, 114, 22]].forEach(([x, y, r]) => { b += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 0.22) + '" fill="#ff6a3a"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + (r * 1.7) + '" ry="' + (r * 0.5) + '" fill="#ff6a3a" opacity="0.16"/><path d="M' + x + " " + y + " q-4 -10 2 -18 q6 -8 -1 -16" + '" stroke="#8a5a5a" stroke-width="3" fill="none" opacity="0.35" stroke-linecap="round"/>'; });
      b += L.ground(rng, 108, "#1a0a0a", null) + L.rocks(rng, 112, "#0c0404", 5) + L.fog(rng, 104, "#d24a2a", 0.2, 5);
      const f = L.particles(rng, "ember", 28, "#ff7a4a", 20, 112) + L.vignette(id("v"));
      return [b, f];
    },
    "epilogue": (c) => {
      const { rng, id } = c;
      let b = L.sky(id("s"), "gold") + L.sunRays(160, 96, "#fff0c0", 11, 2.8) + L.stars(rng, 18, 30, false);
      const dr = [[40, 30], [66, 22], [96, 30], [128, 18], [160, 26], [194, 14], [226, 24], [262, 16], [290, 28]];
      b += '<path d="' + dr.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" ") + '" stroke="#fff0c0" stroke-width="0.7" fill="none" opacity="0.55" stroke-dasharray="2 3"/>';
      dr.forEach(([x, y]) => { b += artSpark(x, y, 2.6, "#fff6d0", 0.95); });
      b += L.orb(id("o"), 160, 92, 15, "#fff0c0", "sun") + L.ridge(rng, 92, 22, "#8a5a6a", "hill") + L.temple(160, 108, 0.9, "#3a2f55", "#ffe0a0");
      b += L.roundTree(40, 108, 38, "#3a2a30", "#3a5a4a") + L.roundTree(282, 108, 42, "#3a2a30", "#3a5a4a") + L.ground(rng, 108, "#2a2442", "#3a3258");
      const f = L.particles(rng, "mote", 26, "#fff0c0", 10, 108) + L.foregroundGrass(rng, "#1a1530", 8, 6);
      return [b, f];
    },
  };

  // Anciennes données : un décor déduit de `ground`, sinon un paysage générique selon le ciel.
  const LEGACY = { village: "village-aube", foret: "croix-rodeurs", canopee: "patrouille-nuit", canopee2: "foret-qui-parle", canopee3: "foret-qui-parle", sanctuaire: "sanctuaire-murmures", vulkan: "escalier-lave" };

  function generic(c, opts) {
    const { rng, id } = c;
    const skyName = L.SKIES[opts.sky] ? opts.sky : "night";
    let b = L.sky(id("s"), skyName) + (skyName === "night" ? L.stars(rng, 40, 56, false) : "") + L.orb(id("o"), opts.sunX || 250, 34, 12, L.SKIES[skyName].sun, skyName === "night" ? "moon" : "sun");
    b += L.ridge(rng, 90, 28, "#232038", "mountain") + L.pines(rng, 108, 10, "#141a22", 26, 46) + L.ground(rng, 108, "#15181f", null);
    return [b, L.foregroundGrass(rng, "#0a0c10", 8, 7) + L.vignette(id("v"))];
  }

  function scene(opts) {
    const o = opts || {};
    const name = o.art && ART[o.art] ? o.art : LEGACY[o.ground] || "";
    const seed = "scene|" + (name || o.sky || "x") + "|" + (o.sunX || 0);
    const rng = artRng(seed);
    const n = ++counter;
    const c = { rng, id: (k) => "sc" + n + k };
    const [back, front] = name ? ART[name](c) : generic(c, o);
    let out = '<svg class="story-art" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">';
    out += back;
    if (o.dragon && !(name === "dragon-cendres" || name === "vent-sud")) out += ArtFigures.dragon(o.dragon[0], o.dragon[1], o.dragonColor);
    (o.actors || []).forEach((a) => { out += ArtFigures.silhouette(a.cls, a.color, a.x, H - 20, a.flip, a.evo); });
    out += front + "</svg>";
    return out;
  }

  return { scene, silhouette: ArtFigures.silhouette, dragon: ArtFigures.dragon, recipes: Object.keys(ART) };
})();
