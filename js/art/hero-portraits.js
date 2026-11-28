/* Astéria — portraits des héros (SVG généré, un dessin unique par héros).
 *
 * Un portrait est la superposition de calques : fond d'ambiance (couleurs tirées des
 * éléments des cartes du héros), accessoires dans le dos, tenue propre à la classe, visage
 * (forme, yeux, sourcils, nez, bouche, signes distinctifs, pilosité), coiffure, couvre-chef
 * (de plus en plus travaillé avec la rareté) et effets. Le nom du héros est lu pour y
 * ajouter un détail qui lui est propre (dragon, braises, aube, sablier, poussin…).
 * Le tout est déterministe : même héros, même dessin, aux couleurs près de la graine. */
"use strict";

const HeroArt = (function () {
  const SKINS = ["#f6d5b8", "#efc29b", "#e3a97f", "#c98a62", "#a8694a", "#7d4a35", "#f2cdb3", "#d9a07c"];
  const HAIRS = ["#2a2230", "#4a3126", "#b87a38", "#dcc58e", "#ece6d8", "#8e3a48", "#27405a", "#6e7d96", "#15171f", "#c85f33", "#5b3a73", "#2f6a58"];
  const EYES = ["#5aa0ff", "#3fbf7f", "#c9893a", "#8a5cd6", "#d9534f", "#38b8c8", "#6b4a2e", "#a7b4c8"];
  const ACCENT = { feu: "#ff8a4c", arcane: "#7aa8ff", vent: "#5fe3a4" };
  const CARD_ELEMENT = { R: "feu", B: "arcane", V: "vent" };
  const PAL = {
    Chevalier: [["#9aa7bd", "#3e5fa8", "#e3b23c"], ["#b4bdcc", "#7a2e3b", "#d9c27a"], ["#8796ab", "#2f6b5a", "#e3b23c"], ["#c1c9d6", "#4a3a7a", "#f0d98a"], ["#a2adbf", "#a9432f", "#e3b23c"]],
    Berserker: [["#b4472f", "#4a2a22", "#e3a35c"], ["#9c3b2c", "#2b2623", "#d9863a"], ["#80422c", "#3b2f24", "#e8c07a"], ["#a8482e", "#33261f", "#c9b18a"]],
    Mage: [["#5b4fb3", "#2d2766", "#e3b23c"], ["#2f6ba6", "#1b2f5c", "#bfe3ff"], ["#8a3fa0", "#40205c", "#f0c8ff"], ["#3a8f8a", "#1a3a4f", "#9ff0e6"], ["#a8456a", "#401a38", "#ffd1e0"]],
    Archer: [["#3f8f4a", "#2a4a2e", "#d8c27a"], ["#5a7f3a", "#33401f", "#e0cf8a"], ["#2f7a6a", "#1c3d3a", "#c8e8b0"], ["#6a8a3e", "#3a2f1c", "#efd9a0"]],
    "Rôdeur": [["#2f6a5a", "#14302a", "#b9d6c6"], ["#3a5a7a", "#18283a", "#a9c9e8"], ["#5a4a38", "#2a2118", "#c9b28a"], ["#3b4a63", "#161c2b", "#9ab0d6"]],
    Soigneur: [["#ece7dc", "#6fb39a", "#e3b23c"], ["#f2e8e2", "#c46f8f", "#f3d27a"], ["#e1ebe8", "#4f8fb0", "#e3b23c"], ["#efe9d6", "#8fa857", "#d9b25a"]],
    "Défenseur": [["#838b98", "#4a5160", "#cfa14a"], ["#8f7f6c", "#4a3d33", "#e0b860"], ["#738597", "#2f3f55", "#b9c7d9"]],
    Tueur: [["#2e2e40", "#15151f", "#b04ad0"], ["#2f3340", "#12151c", "#e04a5a"], ["#38293f", "#150f1a", "#e8c25a"], ["#25363a", "#0e171a", "#4ad0b0"]],
    "Héros": [["#cfa84d", "#7a1f2e", "#fff1c4"], ["#e3b23c", "#2f4a8a", "#ffffff"], ["#d9b25a", "#3a2a66", "#ffe8a8"]],
  };

  const mirror = (inner) => '<g transform="translate(120 0) scale(-1 1)">' + inner + "</g>";

  /* ---------- Thèmes tirés du nom ---------- */
  function themesOf(name, id) {
    const w = artWords(name + " " + id);
    const t = {};
    t.dragon = /dragon|kairo|takumi|hiryu/.test(w);
    t.fire = /braise|cendre|flamb|pyroman|brasier|astree|rouge/.test(w);
    t.dawn = /aube|haru|orlan/.test(w);
    t.storm = /eclair|raiden|vent|hiryu|aile/.test(w);
    t.dark = /tombe|veille|mordevai|faust|sablier|ravenne|corvan|vespera|noire|luna|spectre|ombre/.test(w);
    t.holy = /sanctuaire|mere|apothicaire|edele|sirona|lyra|celestine|juste/.test(w);
    t.heavy = /rempart|mur |porteur|titan|tangru|caoutchouc|bastien|doran|gorm|hedda|garrion|barrok/.test(w);
    t.arrow = /fleche|arc |aelis|haru/.test(w);
    t.chick = /piou/.test(w);
    t.time = /sablier/.test(w);
    t.raven = /ravenne|corvan|ravena|raven/.test(w);
    t.flameHair = /pyroman|flamboy/.test(w);
    t.redblade = /lame rouge/.test(w);
    return t;
  }

  /* ---------- Fond ---------- */
  function background(P, accent, rng, th, rar, cls, uid) {
    const mid = artMix(accent, P.a, 0.4);
    let out = '<defs><radialGradient id="bg-' + uid + '" cx="50%" cy="36%" r="78%"><stop offset="0" stop-color="' + artShade(mid, 0.18) + '"/><stop offset="0.55" stop-color="' + artShade(mid, -0.45) + '"/><stop offset="1" stop-color="' + artShade(P.b, -0.78) + '"/></radialGradient>' +
      '<radialGradient id="vg-' + uid + '" cx="50%" cy="45%" r="75%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient></defs>';
    out += '<rect width="120" height="140" fill="url(#bg-' + uid + ')"/>';
    let deco = Math.floor(rng() * 5);
    if (th.fire) deco = 5;
    else if (th.dawn || th.storm) deco = 0;
    else if (th.holy) deco = 1;
    else if (th.dark) deco = 4;
    else if (th.heavy) deco = 3;
    const al = rar >= 3 ? 0.2 : 0.13;
    if (deco === 0) {
      out += '<g fill="' + accent + '" opacity="' + al + '">';
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.2;
        out += '<path d="M60 58 L' + (60 + Math.cos(a) * 110).toFixed(0) + " " + (58 + Math.sin(a) * 110).toFixed(0) + " L" + (60 + Math.cos(a + 0.16) * 110).toFixed(0) + " " + (58 + Math.sin(a + 0.16) * 110).toFixed(0) + 'Z"/>';
      }
      out += "</g>";
    } else if (deco === 1) {
      out += '<g fill="none" stroke="' + accent + '" opacity="' + (al + 0.1) + '"><circle cx="60" cy="56" r="44" stroke-width="1.4"/><circle cx="60" cy="56" r="56" stroke-width="1"/><circle cx="60" cy="56" r="30" stroke-width="1.8" stroke-dasharray="3 5"/></g>';
    } else if (deco === 2) {
      out += '<g fill="' + accent + '" opacity="' + al + '">';
      for (let i = 0; i < 7; i++) out += '<path d="M' + (8 + i * 17) + " " + (10 + (i % 2) * 40) + " l7 9 l-7 9 l-7 -9Z\"/>";
      out += "</g>";
    } else if (deco === 3) {
      out += '<path d="M14 140 L14 52 Q60 -14 106 52 L106 140" fill="' + accent + '" opacity="' + (al * 0.8) + '" stroke="' + artShade(accent, 0.3) + '" stroke-opacity="0.35" stroke-width="2"/>';
    } else if (deco === 4) {
      out += '<circle cx="' + (30 + Math.floor(rng() * 60)) + '" cy="30" r="15" fill="' + artShade(accent, 0.4) + '" opacity="0.35"/><path d="M0 112 L22 76 L40 100 L62 64 L86 104 L104 82 L120 108 L120 140 L0 140Z" fill="' + artShade(P.b, -0.7) + '" opacity="0.7"/>';
    } else {
      out += '<g fill="' + accent + '" opacity="0.28"><path d="M0 140 L0 100 Q10 110 14 90 Q22 112 30 96 Q38 116 46 98 Q56 120 62 100 Q72 118 80 96 Q90 114 98 94 Q106 110 120 98 L120 140Z"/></g>';
    }
    if (rar >= 2) {
      const n = rar === 2 ? 3 : rar === 3 ? 7 : 12;
      for (let i = 0; i < n; i++) out += artSpark(6 + Math.floor(rng() * 108), 8 + Math.floor(rng() * 112), 1.8 + rng() * (rar >= 3 ? 3.2 : 2), rar >= 3 ? "#fff3c4" : "#d8e6ff", 0.55 + rng() * 0.4);
    }
    return out;
  }

  /* ---------- Objets dans le dos ---------- */
  function backGear(cls, P, th, rng, rar, hoodUp) {
    let out = "";
    if (cls === "Archer") {
      out += '<path d="M20 14 Q2 70 22 126" stroke="#6a4a2c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M20 14 L22 126" stroke="#e8dcc0" stroke-width="0.7" opacity="0.7"/>';
      out += '<g transform="rotate(16 98 80)"><rect x="90" y="46" width="14" height="58" rx="4" fill="#5a3b25" stroke="#2b1a10"/><g stroke="#d8c8a0" stroke-width="1.2"><path d="M93 46 L93 36M97 46 L97 32M101 46 L101 36"/></g><g fill="' + P.t + '"><path d="M91 38 L93 32 L95 38ZM95 34 L97 28 L99 34ZM99 38 L101 32 L103 38Z"/></g></g>';
    } else if (cls === "Tueur") {
      out += '<path d="M14 6 L24 10 L100 124 L90 128Z" fill="#cfd6e4" stroke="#6a7285"/>' + mirror('<path d="M14 6 L24 10 L100 124 L90 128Z" fill="#aab3c6" stroke="#6a7285"/>');
      out += '<path d="M14 6 L24 10 L36 30 L28 28Z" fill="#fff" opacity="0.5"/>';
    } else if (cls === "Mage") {
      const staffX = 100;
      out += '<path d="M' + staffX + " 130 L" + (staffX - 4) + ' 30" stroke="#6a4a2c" stroke-width="3.6" stroke-linecap="round"/><circle cx="' + (staffX - 4) + '" cy="24" r="9" fill="' + P.t + '" opacity="0.35"/><circle cx="' + (staffX - 4) + '" cy="24" r="5.4" fill="' + artShade(P.t, 0.3) + '" stroke="#fff" stroke-opacity="0.6"/>';
    } else if (cls === "Soigneur") {
      out += '<path d="M24 22 C20 62 12 104 6 134 L114 134 C108 104 100 62 96 22 C80 8 40 8 24 22Z" fill="' + P.a + '" opacity="0.9"/><ellipse cx="60" cy="19" rx="31" ry="7.5" fill="none" stroke="' + P.t + '" stroke-width="2.4" opacity="0.95"/><ellipse cx="60" cy="19" rx="31" ry="7.5" fill="none" stroke="#fff" stroke-width="0.8" opacity="0.8"/>';
    } else if (cls === "Héros") {
      out += '<path d="M0 140 C-4 98 18 78 40 88 L80 88 C102 78 124 98 120 140Z" fill="' + P.b + '" stroke="' + artShade(P.b, -0.4) + '"/><path d="M6 140 C4 108 22 92 40 98" fill="none" stroke="' + P.t + '" stroke-width="1.6" opacity="0.8"/>';
    } else if (cls === "Défenseur") {
      out += '<path d="M-2 62 Q14 54 30 66 L30 116 Q14 132 -2 124Z" fill="' + P.b + '" stroke="' + P.t + '" stroke-width="2"/><circle cx="12" cy="92" r="6" fill="' + P.t + '" opacity="0.8"/>';
    } else if (cls === "Rôdeur" && hoodUp) {
      out += '<path d="M22 72 C18 28 36 4 60 4 C84 4 102 28 98 72 C98 90 110 104 114 120 L6 120 C10 104 22 90 22 72Z" fill="' + artShade(P.a, -0.35) + '" stroke="' + artShade(P.a, -0.6) + '"/>';
    } else if (cls === "Berserker" && rar >= 3) {
      out += '<path d="M10 56 L2 30 L22 44ZM110 56 L118 30 L98 44Z" fill="#d9c9a4" opacity="0.9"/>';
    }
    if (th.arrow && cls !== "Archer") out += '<path d="M104 8 L84 130" stroke="#d8c8a0" stroke-width="1.8"/><path d="M104 8 L100 20 L108 18Z" fill="' + P.t + '"/>';
    if (th.storm) out += '<path d="M98 6 L82 44 L94 44 L80 86 L106 34 L94 34 L108 6Z" fill="#fff3a8" opacity="0.28"/>';
    return out;
  }

  /* ---------- Tenues ---------- */
  function garment(cls, P, th, rng, rar, uid) {
    const base = '<defs><linearGradient id="cl-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + artShade(P.a, 0.12) + '"/><stop offset="1" stop-color="' + artShade(P.a, -0.35) + '"/></linearGradient>' +
      '<linearGradient id="st-' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6ecf6"/><stop offset="0.5" stop-color="' + artShade(P.a, 0.05) + '"/><stop offset="1" stop-color="' + artShade(P.a, -0.45) + '"/></linearGradient></defs>';
    const body = '<path d="M4 140 C6 118 22 107 46 102 L74 102 C98 107 114 118 116 140Z" fill="url(#cl-' + uid + ')" stroke="' + artShade(P.a, -0.55) + '" stroke-width="1"/>';
    let out = base;
    const trim = P.t;
    switch (cls) {
      case "Chevalier": {
        out += body;
        out += '<path d="M51 106 L69 106 L72 140 L48 140Z" fill="' + P.b + '" stroke="' + trim + '" stroke-width="1.2"/><path d="M60 112 l5 7 l-5 7 l-5 -7Z" fill="' + trim + '"/>';
        const pauld = '<path d="M3 140 C0 120 10 105 30 101 C37 112 37 128 35 140Z" fill="url(#st-' + uid + ')" stroke="' + artShade(P.a, -0.6) + '" stroke-width="1.2"/><path d="M8 130 C6 118 14 108 28 105" stroke="' + trim + '" stroke-width="1.6" fill="none"/><circle cx="16" cy="122" r="2" fill="' + trim + '"/>';
        out += pauld + mirror(pauld);
        out += '<path d="M43 99 Q60 113 77 99 L77 108 Q60 122 43 108Z" fill="url(#st-' + uid + ')" stroke="' + artShade(P.a, -0.6) + '"/>';
        break;
      }
      case "Berserker": {
        out += '<path d="M4 140 C6 120 22 108 46 103 L74 103 C98 108 114 120 116 140Z" fill="#7a4a34" stroke="#2b1a14"/><path d="M46 104 L60 132 L74 104" fill="none" stroke="#3a2418" stroke-width="4.5"/><path d="M60 132 l-3 7 l6 0Z" fill="#e8dcc0"/>';
        const furC = artMix(P.b, "#b89a74", 0.45);
        const fur = '<path d="M1 140 C-1 122 5 108 17 104 Q21 98 28 101 Q33 96 41 101 Q48 104 46 114 C42 124 46 132 44 140Z" fill="' + furC + '" stroke="#17100c"/><g stroke="' + artShade(furC, 0.35) + '" stroke-width="1.5" stroke-linecap="round"><path d="M10 112 l-3 8M18 108 l-3 9M27 106 l-2 9M36 106 l-1 9M8 128 l-3 7M22 124 l-2 9"/></g>';
        out += fur + mirror(fur);
        break;
      }
      case "Mage": {
        out += body + '<path d="M44 99 L41 117 Q60 126 79 117 L76 99 Q60 109 44 99Z" fill="' + P.b + '" stroke="' + trim + '" stroke-width="1.2"/><circle cx="60" cy="115" r="3.6" fill="' + trim + '" stroke="#fff" stroke-opacity="0.6" stroke-width="0.8"/>';
        out += '<g fill="' + trim + '" opacity="0.7">' + artSpark(24, 128, 3.4, trim, 0.8) + artSpark(98, 124, 2.6, trim, 0.7) + artSpark(78, 134, 2, trim, 0.7) + "</g>";
        break;
      }
      case "Archer": {
        out += body + '<path d="M20 106 L96 140 L108 140 L30 102Z" fill="#6b4a2e" stroke="#2b1a10"/><path d="M26 106 L100 140" stroke="' + trim + '" stroke-width="1" opacity="0.8"/>';
        out += '<path d="M44 100 Q60 110 76 100 L76 106 Q60 116 44 106Z" fill="' + P.b + '"/><circle cx="26" cy="108" r="2.4" fill="' + trim + '"/>';
        break;
      }
      case "Rôdeur": {
        out += '<path d="M3 140 C5 114 22 104 46 100 L74 100 C98 104 115 114 117 140Z" fill="url(#cl-' + uid + ')" stroke="' + artShade(P.a, -0.6) + '"/><path d="M60 104 L60 140" stroke="' + artShade(P.a, -0.5) + '" stroke-width="1.2"/><path d="M52 108 Q60 112 68 108" stroke="' + trim + '" stroke-width="1.6" fill="none"/><circle cx="60" cy="112" r="3" fill="' + trim + '" stroke="#17201c"/>';
        break;
      }
      case "Soigneur": {
        out += body;
        const stole = '<path d="M45 102 L38 140 L51 140 L58 108Z" fill="' + P.b + '" stroke="' + trim + '" stroke-width="1.2"/><path d="M42 120 l5 0M41 128 l6 0" stroke="' + trim + '" stroke-width="1.2"/>';
        out += stole + mirror(stole) + '<circle cx="60" cy="116" r="6" fill="' + trim + '" opacity="0.95"/><path d="M60 111 L60 121M55 116 L65 116" stroke="' + P.b + '" stroke-width="2"/>';
        break;
      }
      case "Défenseur": {
        out += '<path d="M30 105 Q60 98 90 105 L94 140 L26 140Z" fill="url(#st-' + uid + ')" stroke="' + artShade(P.a, -0.6) + '" stroke-width="1.2"/><path d="M60 100 L60 140" stroke="' + artShade(P.a, -0.5) + '" stroke-width="1.4"/><path d="M40 112 L80 112" stroke="' + trim + '" stroke-width="1.6" opacity="0.8"/>';
        const big = '<path d="M-2 140 C-6 116 6 98 30 96 C40 110 40 128 38 140Z" fill="url(#st-' + uid + ')" stroke="' + artShade(P.a, -0.65) + '" stroke-width="1.4"/><path d="M4 128 C2 114 12 104 28 100" stroke="' + trim + '" stroke-width="2" fill="none"/><circle cx="12" cy="120" r="2.2" fill="' + trim + '"/><circle cx="20" cy="112" r="2.2" fill="' + trim + '"/>';
        out += big + mirror(big);
        break;
      }
      case "Tueur": {
        out += body + '<path d="M42 96 L38 119 L60 128 L82 119 L78 96 Q60 107 42 96Z" fill="' + P.b + '" stroke="' + artShade(P.a, -0.6) + '"/><path d="M22 112 L60 134 L98 112" stroke="' + trim + '" stroke-width="1.6" fill="none" opacity="0.85"/><path d="M34 140 L60 124 L86 140" stroke="' + artShade(trim, -0.25) + '" stroke-width="1.2" fill="none" opacity="0.7"/>';
        break;
      }
      default: { // Héros
        out += body + '<path d="M50 104 L70 104 L73 140 L47 140Z" fill="' + P.b + '" stroke="' + trim + '" stroke-width="1.2"/><circle cx="60" cy="118" r="6.4" fill="' + trim + '" stroke="' + artShade(trim, -0.4) + '"/>' + artSpark(60, 118, 4.4, P.b, 1);
        const sh = '<path d="M5 140 C3 120 12 106 30 101 C36 112 36 128 34 140Z" fill="url(#st-' + uid + ')" stroke="' + artShade(P.a, -0.6) + '"/><path d="M9 130 C8 118 15 108 28 104" stroke="' + trim + '" stroke-width="1.8" fill="none"/>';
        out += sh;
      }
    }
    if (th.time) out += '<g transform="translate(60 128)"><path d="M-5 -8 L5 -8 L1 0 L5 8 L-5 8 L-1 0Z" fill="#e8dcc0" stroke="#3a2a1c"/><path d="M-3 6 L3 6 L0 2Z" fill="#e3b23c"/></g>';
    if (th.raven) out += '<path d="M92 112 C100 100 110 104 112 114 C106 110 100 114 98 122 C96 118 92 116 92 112Z" fill="#14161e" stroke="#4a4e66"/><path d="M110 112 L118 116 L110 118Z" fill="#c8a24a"/>';
    return out;
  }

  /* ---------- Visage ---------- */
  const FACES = [
    "M60 24 C78 24 86 40 85 56 C84 74 74 88 60 90 C46 88 36 74 35 56 C34 40 42 24 60 24Z",
    "M60 27 C80 27 88 42 87 58 C86 76 74 87 60 88 C46 87 34 76 33 58 C32 42 40 27 60 27Z",
    "M60 26 C76 26 84 34 84 48 L84 64 C83 78 72 90 60 90 C48 90 37 78 36 64 L36 48 C36 34 44 26 60 26Z",
    "M60 22 C74 22 82 36 80 54 C79 72 71 91 60 94 C49 91 41 72 40 54 C38 36 46 22 60 22Z",
  ];

  function eyePair(style, iris, glow, hairDark, skinDark) {
    const one = (() => {
      switch (style) {
        case 0: return '<ellipse rx="5.6" ry="5" fill="#fff"/><circle r="3.6" fill="' + iris + '"/><circle r="1.7" fill="#12141c"/><circle cx="-1.3" cy="-1.5" r="1.1" fill="#fff"/><path d="M-6.4 -1.6 Q0 -7.4 6.4 -1.6" stroke="#2a2020" stroke-width="1.7" fill="none"/>';
        case 1: return '<path d="M-6.8 1 Q0 -6.4 6.8 -1 Q0 5 -6.8 1Z" fill="#fff"/><circle cy="0" r="3.3" fill="' + iris + '"/><circle r="1.5" fill="#12141c"/><circle cx="-1.2" cy="-1.3" r="0.9" fill="#fff"/><path d="M-6.8 1 Q0 -7 6.8 -1.2" stroke="#2a2020" stroke-width="1.9" fill="none"/><path d="M-6.8 1 L-9 -1.2" stroke="#2a2020" stroke-width="1.3"/>';
        case 2: return '<path d="M-6.8 0 Q0 -3.8 6.8 -0.6 Q0 3.2 -6.8 0Z" fill="#fff"/><circle cy="0.2" r="2.5" fill="' + iris + '"/><circle cy="0.2" r="1.2" fill="#12141c"/><path d="M-7 0 Q0 -4.4 7 -0.8" stroke="#2a2020" stroke-width="2.2" fill="none"/>';
        case 3: return '<ellipse rx="6" ry="5.8" fill="#fff"/><circle r="4.2" fill="' + iris + '"/><circle r="2" fill="#12141c"/><circle cx="-1.5" cy="-1.7" r="1.4" fill="#fff"/><circle cx="1.4" cy="1.6" r="0.7" fill="#fff" opacity="0.8"/><path d="M-6.4 -2 Q0 -8 6.4 -2" stroke="#2a2020" stroke-width="1.5" fill="none"/>';
        case 4: return '<ellipse rx="5.6" ry="5" fill="#fff"/><circle r="3.5" fill="' + iris + '"/><circle r="1.6" fill="#12141c"/><path d="M-6.4 -5.6 L6.4 -5.6 L6.4 -0.6 Q0 -2.6 -6.4 -0.6Z" fill="' + skinDark + '"/><path d="M-6.4 -0.8 Q0 -3 6.4 -0.8" stroke="#2a2020" stroke-width="1.8" fill="none"/>';
        default: return '<path d="M-5.8 1.4 Q0 -5.6 5.8 1.4" stroke="#2a2020" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      }
    })();
    const g = glow ? '<circle r="8" fill="' + iris + '" opacity="0.25"/>' : "";
    return '<g transform="translate(48 58)">' + g + one + '</g><g transform="translate(72 58) scale(-1 1)">' + g + one + "</g>";
  }

  function brows(style, hairDark, thick) {
    const paths = ["M-6.5 0 L6.5 -1.2", "M-6.5 -1.8 L6.5 2.2", "M-6.5 1.8 L6.5 -2.2", "M-6.5 0.4 Q0 -4.2 6.5 0.2"];
    const p = '<path d="' + paths[style] + '" stroke="' + hairDark + '" stroke-width="' + thick + '" stroke-linecap="round" fill="none"/>';
    return '<g transform="translate(48 48)">' + p + '</g><g transform="translate(72 48) scale(-1 1)">' + p + "</g>";
  }

  function mouth(style, lip) {
    switch (style) {
      case 0: return '<path d="M52 77 Q60 85 68 77" stroke="' + lip + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case 1: return '<path d="M51 76 Q60 89 69 76 Q60 80 51 76Z" fill="#fff" stroke="' + lip + '" stroke-width="1.6" stroke-linejoin="round"/>';
      case 2: return '<path d="M54 79.5 L66 79.5" stroke="' + lip + '" stroke-width="2" stroke-linecap="round"/>';
      case 3: return '<path d="M53 79.5 Q60 80.5 68 75.5" stroke="' + lip + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case 4: return '<path d="M53 81 Q60 76.5 67 81" stroke="' + lip + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      default: return '<ellipse cx="60" cy="80" rx="2.7" ry="3" fill="#6d2a34"/>';
    }
  }

  function faceMark(kind, P, accent, hairDark, skinDark, rng) {
    switch (kind) {
      case 1: return '<path d="M71 45 L78 64" stroke="#a84a4a" stroke-width="1.8" stroke-linecap="round"/><path d="M69 52 L76 50M72 58 L79 56" stroke="#a84a4a" stroke-width="1"/>';
      case 2: { let d = ""; for (let i = 0; i < 9; i++) d += '<circle cx="' + (45 + rng() * 30).toFixed(1) + '" cy="' + (62 + rng() * 8).toFixed(1) + '" r="0.7" fill="#a8603e" opacity="0.8"/>'; return d; }
      case 3: return '<path d="M39 64 L50 68M38 69 L49 73M81 64 L70 68M82 69 L71 73" stroke="' + accent + '" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>';
      case 4: return '<path d="M44 40 Q38 48 41 58 M43 46 Q40 50 41 54" stroke="' + accent + '" stroke-width="1.2" fill="none" opacity="0.85"/>';
      case 5: return '<circle cx="45" cy="71" r="0.9" fill="' + hairDark + '"/>';
      default: return "";
    }
  }

  function beard(kind, hair, lip, mouthStyle) {
    switch (kind) {
      case 1: return '<path d="M38 62 C38 84 48 92 60 92 C72 92 82 84 82 62 C80 74 72 78 60 78 C48 78 40 74 38 62Z" fill="' + hair + '" opacity="0.28"/>';
      case 2: return '<path d="M49 74 Q55 70 60 73 Q65 70 71 74 Q65 77 60 76 Q55 77 49 74Z" fill="' + hair + '"/>';
      case 3: return '<path d="M49 74 Q55 70 60 73 Q65 70 71 74 Q65 77 60 76 Q55 77 49 74Z" fill="' + hair + '"/><path d="M54 84 Q60 98 66 84 Q60 88 54 84Z" fill="' + hair + '"/>';
      case 4: return '<path d="M35 60 C35 86 46 98 60 98 C74 98 85 86 85 60 C81 76 73 82 60 82 C47 82 39 76 35 60Z" fill="' + hair + '"/><path d="M49 75 Q55 71 60 74 Q65 71 71 75 Q65 78 60 77 Q55 78 49 75Z" fill="' + hair + '"/>';
      default: return "";
    }
  }

  /* ---------- Coiffures : [arrière, avant] ---------- */
  function hairStyle(n, c, hi, th) {
    const f = (d, extra) => '<path d="' + d + '" fill="' + c + '" stroke="' + artShade(c, -0.5) + '" stroke-width="1"' + (extra || "") + "/>";
    const shine = (d) => '<path d="' + d + '" stroke="' + hi + '" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>';
    switch (n) {
      case 0: return ["", f("M33 54 C30 30 42 14 60 14 C80 14 91 30 87 54 C84 44 80 38 74 34 C66 40 52 40 46 34 C40 38 36 44 33 54Z") + shine("M42 24 Q52 17 62 17")];
      case 1: return ["", f("M32 56 C27 28 44 11 62 12 C83 13 93 30 88 56 C86 44 80 36 70 33 C58 42 46 46 36 58Z") + shine("M44 20 Q58 13 72 17")];
      case 2: return ["", f("M34 52 L30 34 L40 38 L38 18 L49 28 L53 10 L62 24 L70 10 L73 26 L83 16 L82 34 L90 30 L87 52 C84 44 80 38 74 35 C66 40 52 40 46 35 C40 38 37 44 34 52Z")];
      case 3: return [f("M30 50 C26 26 42 12 60 12 C80 12 94 26 90 50 L96 114 L84 108 L82 70 L38 70 L36 108 L24 114Z"),
        f("M33 56 C32 30 46 15 60 15 C58 30 46 40 38 54Z") + f("M87 56 C88 30 74 15 60 15 C62 30 74 40 82 54Z") + f("M31 54 C28 72 26 94 22 114 L36 114 C38 94 38 72 39 58Z") + f("M89 54 C92 72 94 94 98 114 L84 114 C82 94 82 72 81 58Z")];
      case 4: return [f("M28 50 C24 24 42 10 60 10 C80 10 96 24 92 50 C98 70 90 90 98 114 C88 108 84 100 86 90 C80 98 80 108 78 114 L42 114 C40 108 40 98 34 90 C36 100 32 108 22 114 C30 90 22 70 28 50Z"),
        f("M32 56 C27 28 44 11 62 12 C83 13 93 30 88 56 C86 44 80 36 70 33 C58 42 46 46 36 58Z") + shine("M40 30 Q44 50 38 70")];
      case 5: return [f("M84 40 C102 38 110 56 106 74 C104 88 96 98 92 108 C92 94 96 82 96 70 C96 58 92 50 84 46Z"),
        f("M32 56 C27 28 44 11 62 12 C83 13 93 30 88 56 C86 44 80 36 70 33 C58 42 46 46 36 58Z")];
      case 6: return ["", f("M33 54 C30 30 42 14 60 14 C80 14 91 30 87 54 C84 44 80 38 74 34 C66 40 52 40 46 34 C40 38 36 44 33 54Z") + '<circle cx="60" cy="10" r="9.5" fill="' + c + '" stroke="' + artShade(c, -0.5) + '"/><path d="M52 18 Q60 22 68 18" stroke="' + artShade(c, -0.5) + '" stroke-width="2" fill="none"/>'];
      case 7: { let braids = ""; for (let i = 0; i < 6; i++) braids += '<ellipse cx="' + (30 - i * 0.6) + '" cy="' + (72 + i * 9) + '" rx="' + (6.4 - i * 0.5) + '" ry="5.2" fill="' + c + '" stroke="' + artShade(c, -0.5) + '"/>' + '<ellipse cx="' + (90 + i * 0.6) + '" cy="' + (72 + i * 9) + '" rx="' + (6.4 - i * 0.5) + '" ry="5.2" fill="' + c + '" stroke="' + artShade(c, -0.5) + '"/>';
        return ["", f("M33 54 C30 30 42 14 60 14 C80 14 91 30 87 54 C84 44 80 38 74 34 C66 40 52 40 46 34 C40 38 36 44 33 54Z") + braids]; }
      case 8: return [f("M46 36 C44 16 52 2 60 0 C68 2 76 16 74 36Z"), '<path d="M36 40 C36 28 44 20 52 18 L50 36Z" fill="' + c + '" opacity="0.35"/><path d="M84 40 C84 28 76 20 68 18 L70 36Z" fill="' + c + '" opacity="0.35"/>' + f("M48 34 C46 14 52 2 60 0 C68 2 74 14 72 34 C66 30 54 30 48 34Z")];
      case 9: return ["", '<ellipse cx="52" cy="26" rx="9" ry="4" fill="#fff" opacity="0.22"/>'];
      case 10: return ['<g fill="' + c + '" stroke="' + artShade(c, -0.5) + '"><circle cx="60" cy="26" r="24"/><circle cx="38" cy="34" r="15"/><circle cx="82" cy="34" r="15"/><circle cx="29" cy="50" r="9"/><circle cx="91" cy="50" r="9"/><circle cx="46" cy="14" r="14"/><circle cx="74" cy="14" r="14"/></g>',
        '<g fill="' + c + '" stroke="' + artShade(c, -0.5) + '"><circle cx="42" cy="38" r="7"/><circle cx="54" cy="34" r="7"/><circle cx="66" cy="34" r="7"/><circle cx="78" cy="38" r="7"/></g>'];
      case 11: { let br = ""; for (let i = 0; i < 5; i++) br += '<ellipse cx="' + (32 - i * 0.8) + '" cy="' + (74 + i * 9) + '" rx="' + (5.6 - i * 0.5) + '" ry="4.8" fill="' + c + '" stroke="' + artShade(c, -0.5) + '"/>';
        return [f("M28 52 C26 26 42 12 60 12 C80 12 94 26 92 52 L92 90 L28 90Z"), f("M32 56 C28 28 44 12 62 12 C82 12 92 30 88 56 C86 46 82 40 74 38 L62 58 C54 50 46 46 36 52Z") + br]; }
      case 12: return [f("M28 50 C26 24 42 10 60 10 C80 10 94 24 92 50 L92 84 C84 90 74 86 70 80 L50 80 C46 86 36 90 28 84Z"), f("M33 54 C31 30 44 14 60 14 C76 14 89 30 87 54 L87 40 C76 36 68 38 60 38 C52 38 44 36 33 40Z")];
      case 13: return ["", f("M38 46 C36 26 46 12 62 12 C80 12 88 26 84 46 C80 36 72 30 60 30 C48 30 42 36 38 46Z") + '<path d="M34 54 C32 44 34 40 38 40L38 54Z" fill="' + c + '" opacity="0.4"/><path d="M86 54 C88 44 86 40 82 40L82 54Z" fill="' + c + '" opacity="0.4"/>' + shine("M46 20 Q60 14 76 20")];
      default: return [f("M26 54 L18 40 L28 38 L20 22 L34 26 L32 10 L46 18 L52 4 L60 14 L68 4 L74 18 L88 10 L86 26 L100 22 L92 38 L102 40 L94 54 L100 78 L90 72 L92 96 L82 82 L38 82 L28 96 L30 72 L20 78Z"),
        f("M34 52 L36 34 L46 40 L52 26 L60 38 L68 26 L74 40 L84 34 L86 52 C78 44 70 40 60 42 C50 40 42 44 34 52Z")];
    }
  }

  /* ---------- Couvre-chefs ---------- */
  function headgear(cls, kind, P, th, rar, rng, accent) {
    const t = P.t;
    switch (cls + ":" + kind) {
      case "Chevalier:helm": {
        const plume = rar >= 2 ? '<path d="M52 16 C38 -2 72 -8 88 6 C76 6 66 12 62 20Z" fill="' + P.b + '" stroke="' + artShade(P.b, -0.5) + '"/><path d="M58 14 C60 6 72 2 82 6" stroke="' + artShade(P.b, 0.4) + '" fill="none" opacity="0.8"/>' : "";
        return plume + '<path d="M32 64 C28 30 42 14 60 14 C78 14 92 30 88 64 L88 46 C78 38 68 35 60 35 C52 35 42 38 32 46Z" fill="' + P.a + '" stroke="' + artShade(P.a, -0.6) + '" stroke-width="1.2"/><path d="M58 35 L58 58 L62 58 L62 35Z" fill="' + artShade(P.a, 0.15) + '" stroke="' + artShade(P.a, -0.6) + '"/><path d="M32 64 L36 80 L44 76 L41 56Z M88 64 L84 80 L76 76 L79 56Z" fill="' + P.a + '" stroke="' + artShade(P.a, -0.6) + '"/><path d="M38 24 Q60 12 82 24" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.5"/><path d="M33 46 Q60 36 87 46" stroke="' + t + '" stroke-width="2" fill="none"/>';
      }
      case "Mage:hat": {
        return '<ellipse cx="60" cy="29" rx="42" ry="9" fill="' + P.b + '" stroke="' + artShade(P.b, -0.5) + '"/><path d="M36 29 C46 20 54 10 62 3 C68 -3 78 0 74 9 C82 17 86 23 84 29Z" fill="' + P.a + '" stroke="' + artShade(P.a, -0.5) + '"/><path d="M36 27 Q60 36 84 27" stroke="' + t + '" stroke-width="3" fill="none"/>' + artSpark(60, 31, 3.4, "#fff3c4", 1) + (th.chick ? '<g transform="translate(70 4)"><ellipse cx="0" cy="4" rx="7" ry="6" fill="#6ab4ff" stroke="#2f5c9a"/><circle cx="-2.4" cy="2.6" r="1.1" fill="#12141c"/><path d="M-9 4 L-13 5 L-9 6.4Z" fill="#ffb347"/><path d="M-1 -2 Q0 -6 2 -2" stroke="#2f5c9a" fill="none"/></g>' : "");
      }
      case "Mage:circlet": case "Héros:circlet": case "Soigneur:circlet": {
        return '<path d="M34 40 Q60 29 86 40" stroke="' + t + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 40 Q60 29 86 40" stroke="#fff" stroke-width="0.8" fill="none" opacity="0.7"/><circle cx="60" cy="33.4" r="3.6" fill="' + accent + '" stroke="' + t + '"/>' + (rar >= 3 ? '<path d="M46 36 L44 28 L50 33ZM74 36 L76 28 L70 33Z" fill="' + t + '"/>' : "");
      }
      case "Berserker:horns": {
        const horn = '<path d="M34 36 C18 32 12 14 18 0 C26 14 36 20 46 26Z" fill="#e0d2ae" stroke="#5a4a30" stroke-width="1.2"/><path d="M22 14 L30 22" stroke="#bda878" stroke-width="1.2"/>';
        return horn + mirror(horn) + '<path d="M32 42 Q60 29 88 42 L88 49 Q60 38 32 49Z" fill="#5a3a24" stroke="#241610"/><path d="M42 40 L46 47M56 36 L58 44M70 37 L72 44" stroke="#c9a56a" stroke-width="1.4"/>';
      }
      case "Berserker:band": return '<path d="M33 42 Q60 32 87 42 L87 48 Q60 39 33 48Z" fill="' + P.b + '" stroke="#241610"/><path d="M45 44 l3 4M60 41 l2 5M74 43 l2 5" stroke="' + t + '" stroke-width="1.4"/>';
      case "Archer:band": return '<path d="M33 40 Q60 30 87 40 L87 45 Q60 36 33 45Z" fill="' + P.b + '" stroke="' + artShade(P.b, -0.5) + '"/><path d="M84 40 C101 28 105 14 99 4 C97 18 91 28 82 38Z" fill="' + accent + '" stroke="' + artShade(accent, -0.5) + '"/><path d="M99 5 L84 38" stroke="#fff" stroke-width="0.8" opacity="0.7"/>';
      case "Archer:hood": case "Rôdeur:hood": {
        return '<path d="M30 62 C28 30 42 12 60 12 C78 12 92 30 90 62 C88 42 78 28 60 28 C42 28 32 42 30 62Z" fill="' + artShade(P.a, -0.15) + '" stroke="' + artShade(P.a, -0.6) + '" stroke-width="1.2"/><path d="M34 52 C36 38 46 30 60 30 C74 30 84 38 86 52" stroke="#000" stroke-width="4" fill="none" opacity="0.28"/><path d="M40 22 Q60 12 80 22" stroke="#fff" stroke-width="1.4" fill="none" opacity="0.28"/>';
      }
      case "Soigneur:veil": return '<path d="M30 60 C28 30 42 14 60 14 C78 14 92 30 90 60 C88 40 78 28 60 28 C42 28 32 40 30 60Z" fill="' + P.a + '" stroke="' + artShade(P.a, -0.35) + '"/><path d="M60 14 L60 20" stroke="' + t + '"/><circle cx="60" cy="28" r="3.2" fill="' + accent + '" stroke="' + t + '"/>';
      case "Défenseur:helm": {
        return '<path d="M30 68 C26 30 42 12 60 12 C78 12 94 30 90 68 L86 82 L80 72 L80 46 C72 40 66 38 60 38 C54 38 48 40 40 46 L40 72 L34 82Z" fill="url(#st-' + "UID" + ')" stroke="' + artShade(P.a, -0.65) + '" stroke-width="1.4"/><path d="M60 12 L60 38" stroke="' + artShade(P.a, -0.5) + '" stroke-width="2"/><path d="M36 28 Q60 12 84 28" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.5"/><path d="M33 44 Q60 32 87 44" stroke="' + t + '" stroke-width="2.4" fill="none"/>';
      }
      case "Tueur:hood": return '<path d="M30 64 C28 28 42 10 60 10 C78 10 92 28 90 64 C88 44 78 30 60 30 C42 30 32 44 30 64Z" fill="' + P.a + '" stroke="#000" stroke-width="1.2"/><path d="M34 50 C38 38 48 32 60 32 C72 32 82 38 86 50" stroke="#000" stroke-width="5" fill="none" opacity="0.35"/>';
      case "Héros:crown": return '<path d="M36 36 L40 20 L50 30 L60 14 L70 30 L80 20 L84 36 Q60 28 36 36Z" fill="' + t + '" stroke="' + artShade(t, -0.5) + '" stroke-width="1.2"/><circle cx="60" cy="24" r="3.2" fill="' + accent + '"/><circle cx="43" cy="30" r="2" fill="' + accent + '"/><circle cx="77" cy="30" r="2" fill="' + accent + '"/>';
      case "Héros:flames": return '<path d="M34 40 C28 28 34 14 42 8 C42 18 48 20 50 12 C52 4 56 -2 60 -6 C64 -2 68 4 70 12 C72 20 78 18 78 8 C86 14 92 28 86 40 Q60 30 34 40Z" fill="' + accent + '" opacity="0.92"/><path d="M44 36 C42 26 48 18 54 14 C54 22 60 24 62 16 C66 22 72 26 70 36 Q57 30 44 36Z" fill="#fff3c4" opacity="0.85"/>';
      default: return "";
    }
  }

  function masks(kind, P, accent) {
    if (kind === "scarf") return '<path d="M37 66 Q60 84 83 66 L84 90 Q60 102 36 90Z" fill="' + artShade(P.b, 0.05) + '" stroke="' + artShade(P.b, -0.5) + '"/><path d="M42 76 Q60 88 78 76" stroke="' + accent + '" stroke-width="1.4" fill="none" opacity="0.8"/>';
    if (kind === "mask") return '<path d="M37 65 Q60 82 83 65 L84 88 Q60 100 36 88Z" fill="#181824" stroke="#000"/><path d="M42 74 Q60 86 78 74" stroke="' + accent + '" stroke-width="1.6" fill="none"/>';
    return "";
  }

  /* ---------- Assemblage ---------- */
  function markup(id, name, cls, rarity) {
    const seed = String(id || name || "asteria");
    const rng = artRng("hero|" + seed + "|" + name + "|" + cls);
    const rar = Math.max(1, Math.min(4, rarity || 1));
    const th = themesOf(name, seed);
    const uid = artId(seed);
    const unit = typeof UNITS !== "undefined" ? UNITS.find((u) => u.id === id) : null;

    // Éléments de jeu -> couleurs d'ambiance (d'après les cartes du héros).
    const tally = {};
    ((unit && unit.cards) || []).forEach((c) => { const e = CARD_ELEMENT[c]; if (e) tally[e] = (tally[e] || 0) + 1; });
    const ranked = Object.keys(tally).sort((a, b) => tally[b] - tally[a]);
    let accent = ACCENT[ranked[0]] || artPick(rng, Object.values(ACCENT));
    if (th.fire) accent = "#ff7a3c";
    if (th.holy) accent = "#ffe9a0";
    if (th.dark) accent = "#a678ff";

    const palList = PAL[cls] || PAL["Héros"];
    const P0 = palList[Math.floor(rng() * palList.length)];
    const P = { a: P0[0], b: P0[1], t: P0[2] };

    const skin = SKINS[Math.floor(rng() * SKINS.length)];
    let hair = HAIRS[Math.floor(rng() * HAIRS.length)];
    if (th.flameHair) hair = "#ff7a2c";
    if (th.dawn && rng() < 0.6) hair = "#e8c25a";
    const hairHi = artShade(hair, 0.4);
    const hairDark = artShade(hair, -0.5);
    const skinDark = artShade(skin, -0.32);
    let eyeCol = EYES[Math.floor(rng() * EYES.length)];
    if (th.dark || th.redblade) eyeCol = th.redblade ? "#ff4a4a" : "#c9a8ff";
    if (th.fire) eyeCol = "#ffb347";

    const faceN = Math.floor(rng() * FACES.length);
    const eyeStyle = Math.floor(rng() * 6);
    const browStyle = Math.floor(rng() * 4);
    const mouthStyle = Math.floor(rng() * 6);
    const noseStyle = Math.floor(rng() * 3);
    let hairN = Math.floor(rng() * 15);
    const markKind = Math.floor(rng() * 6) * (rng() < 0.6 ? 1 : 0);
    const beardKind = ["Chevalier", "Berserker", "Défenseur", "Héros"].includes(cls) && rng() < 0.4 ? 1 + Math.floor(rng() * 4) : 0;
    const elf = (cls === "Archer" || cls === "Rôdeur" || cls === "Mage") && rng() < 0.38;
    const blush = rng() < 0.45;

    // Couvre-chef selon la classe et la rareté.
    let gear = "";
    let hoodUp = false;
    let maskKind = "";
    const roll = rng();
    const rich = rar >= 3;
    if (cls === "Chevalier") gear = roll < 0.12 + rar * 0.12 ? "helm" : "";
    else if (cls === "Mage") gear = roll < 0.55 ? "hat" : roll < 0.8 ? "circlet" : "";
    else if (cls === "Berserker") gear = rich ? "horns" : roll < 0.5 ? "band" : "";
    else if (cls === "Archer") gear = roll < 0.55 ? "band" : roll < 0.8 ? "hood" : "";
    else if (cls === "Rôdeur") { gear = roll < 0.75 ? "hood" : ""; hoodUp = gear === "hood"; maskKind = rng() < 0.3 ? "scarf" : ""; }
    else if (cls === "Soigneur") gear = roll < 0.5 ? "veil" : "circlet";
    else if (cls === "Défenseur") gear = rar >= 2 || roll < 0.6 ? "helm" : "";
    else if (cls === "Tueur") { gear = roll < 0.45 ? "hood" : ""; maskKind = rng() < 0.55 ? "mask" : ""; }
    else gear = rar === 4 ? "flames" : rich ? "crown" : "circlet";
    if (th.chick && cls === "Mage") gear = "hat";
    if (gear === "helm" || gear === "hood" || gear === "veil") { if (hairN === 9) hairN = 1; }
    const [hairBack, hairFront] = hairStyle(hairN, hair, hairHi, th);

    const dragonBits = th.dragon
      ? '<path d="M34 34 C24 30 20 18 24 8 C30 18 38 22 44 26Z" fill="#d9c9a4" stroke="#6a5a40"/>' + mirror('<path d="M34 34 C24 30 20 18 24 8 C30 18 38 22 44 26Z" fill="#d9c9a4" stroke="#6a5a40"/>') + '<g fill="' + accent + '" opacity="0.45"><circle cx="40" cy="64" r="1.4"/><circle cx="43" cy="68" r="1.4"/><circle cx="37" cy="68" r="1.4"/><circle cx="80" cy="64" r="1.4"/><circle cx="77" cy="68" r="1.4"/><circle cx="83" cy="68" r="1.4"/></g>'
      : "";

    const gearSvg = headgear(cls, gear, P, th, rar, rng, accent).replace('url(#st-UID)', "url(#st-" + uid + ")");

    let svg = '<svg class="portrait-art hero-art" data-portrait-id="' + uid + '" viewBox="0 0 120 140" role="img" aria-label="Portrait de ' + portraitEscape(name) + '" xmlns="http://www.w3.org/2000/svg">';
    svg += background(P, accent, rng, th, rar, cls, uid);
    svg += backGear(cls, P, th, rng, rar, hoodUp);
    svg += hairBack;
    svg += garment(cls, P, th, rng, rar, uid);

    // Cou + visage
    svg += '<defs><linearGradient id="sk-' + uid + '" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="' + artShade(skin, 0.14) + '"/><stop offset="0.6" stop-color="' + skin + '"/><stop offset="1" stop-color="' + skinDark + '"/></linearGradient></defs>';
    svg += '<path d="M50 80 L50 106 Q60 112 70 106 L70 80Z" fill="' + skinDark + '"/><path d="M50 96 Q60 104 70 96 L70 106 Q60 112 50 106Z" fill="#000" opacity="0.18"/>';
    const ear = elf
      ? '<path d="M36 52 L20 44 L34 66 Z" fill="' + skin + '" stroke="' + skinDark + '"/>' + mirror('<path d="M36 52 L20 44 L34 66 Z" fill="' + skin + '" stroke="' + skinDark + '"/>')
      : '<ellipse cx="34.5" cy="60" rx="4.6" ry="7" fill="' + skin + '" stroke="' + skinDark + '"/><ellipse cx="85.5" cy="60" rx="4.6" ry="7" fill="' + skin + '" stroke="' + skinDark + '"/>';
    svg += ear;
    svg += '<path d="' + FACES[faceN] + '" fill="url(#sk-' + uid + ')" stroke="' + artShade(skin, -0.5) + '" stroke-width="1.2"/>';
    svg += '<path d="M38 70 C40 82 48 88 60 90 C54 84 44 80 38 70Z" fill="#000" opacity="0.1"/>';
    if (blush) svg += '<ellipse cx="43" cy="70" rx="6" ry="3.4" fill="#ff7a7a" opacity="0.22"/><ellipse cx="77" cy="70" rx="6" ry="3.4" fill="#ff7a7a" opacity="0.22"/>';
    svg += eyePair(eyeStyle, eyeCol, th.dark || th.fire || th.redblade || rar === 4, hairDark, skinDark);
    svg += brows(browStyle, hairDark, rar >= 3 ? 2.6 : 2);
    const noses = ['<path d="M56.5 68.5 Q60 71.5 63.5 68.5" stroke="' + skinDark + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>', '<path d="M60 56 L57.5 68 Q60 70 63 68" stroke="' + skinDark + '" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', '<circle cx="60" cy="68" r="2.4" fill="' + skinDark + '" opacity="0.55"/>'];
    svg += noses[noseStyle];
    if (maskKind) svg += masks(maskKind, P, accent);
    else svg += mouth(mouthStyle, "#8a3b3b") + beard(beardKind, hair, "#8a3b3b", mouthStyle);
    svg += faceMark(markKind, P, accent, hairDark, skinDark, rng);
    if (th.redblade) svg += '<path d="M72 44 L78 66" stroke="#d93a3a" stroke-width="1.6" stroke-linecap="round"/>';
    svg += dragonBits;

    if (!(gear === "helm" && cls === "Chevalier")) svg += hairFront;
    if (th.flameHair) svg += '<path d="M34 40 C28 30 32 18 40 10 C40 20 46 22 48 14 C50 6 54 2 60 -2 C66 2 70 6 72 14 C74 22 80 20 80 10 C88 18 92 30 86 40Z" fill="#ff9a3c" opacity="0.55"/>';
    svg += gearSvg;

    // Détails de rareté : ornements et vignettage
    if (rar >= 3) svg += '<path d="M46 94 Q60 100 74 94" stroke="' + P.t + '" stroke-width="1.2" fill="none" opacity="0.6"/>';
    svg += '<rect width="120" height="140" fill="url(#vg-' + uid + ')"/>';
    if (rar === 4) svg += '<g>' + artSpark(14, 20, 5, "#fff3c4", 0.95) + artSpark(106, 30, 4, "#ffd7a0", 0.9) + artSpark(100, 118, 3.4, "#fff3c4", 0.9) + artSpark(18, 108, 3, "#ffd7a0", 0.8) + "</g>";
    svg += "</svg>";
    return svg;
  }

  return { markup, themesOf };
})();

function characterPortraitMarkup(id, name, cls, rarity) {
  return HeroArt.markup(id, name, cls, rarity);
}

function heroPortraitMarkup(id) {
  const unit = UNITS.find((u) => u.id === id);
  return characterPortraitMarkup(id, unit ? unit.name : String(id || "Héros"), unit ? unit.cls : "Héros", unit ? unit.r : 1);
}
