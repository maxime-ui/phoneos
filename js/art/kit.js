/* Astéria — outils partagés par les générateurs d'images (héros, ennemis, décors).
 * Tout est déterministe : une même graine donne toujours le même dessin. */
"use strict";

// Générateur pseudo-aléatoire reproductible (mulberry32) initialisé par une chaîne.
function artRng(seed) {
  let a = hashStr(String(seed)) || 1;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function artPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// Accepte #rgb et #rrggbb ; toute autre valeur donne un gris neutre plutôt que NaN.
function artRgb(hex) {
  let h = String(hex).replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return [128, 128, 128];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function artHex(rgb) {
  return "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}

// Mélange deux couleurs : t = 0 → a, t = 1 → b.
function artMix(a, b, t) {
  const ca = artRgb(a);
  const cb = artRgb(b);
  return artHex(ca.map((v, i) => v + (cb[i] - v) * t));
}

// Éclaircit (amt > 0) ou assombrit (amt < 0) une couleur.
function artShade(color, amt) {
  return amt >= 0 ? artMix(color, "#ffffff", amt) : artMix(color, "#000000", -amt);
}

// Identifiant SVG sûr (lettres, chiffres, tirets) à partir d'un texte libre.
function artId(text) {
  return String(text).toLowerCase().replace(/\u0153/g, "oe").replace(/\u00e6/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
}

// Texte sans accents ni majuscules, pour détecter des mots-clés dans un nom.
function artWords(text) {
  return String(text).toLowerCase().replace(/\u0153/g, "oe").replace(/\u00e6/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Étoile à 4 branches (étincelle) centrée en (x, y). Les arguments sont convertis en nombres :
// un texte comme "12.5" donnerait sinon "12.50.3" en s'additionnant à un entier.
function artSpark(x, y, r, color, opacity) {
  x = Number(x);
  y = Number(y);
  r = Number(r);
  const k = r * 0.28;
  const q = (v) => Math.round(v * 10) / 10;
  return '<path d="M' + q(x) + " " + q(y - r) + " L" + q(x + k) + " " + q(y - k) + " L" + q(x + r) + " " + q(y) + " L" + q(x + k) + " " + q(y + k) + " L" + q(x) + " " + q(y + r) +
    " L" + q(x - k) + " " + q(y + k) + " L" + q(x - r) + " " + q(y) + " L" + q(x - k) + " " + q(y - k) + ' Z" fill="' + color + '" opacity="' + (opacity == null ? 0.9 : opacity) + '"/>';
}

// Alias historique : échappe un texte avant insertion dans un attribut ou un libellé SVG.
function portraitEscape(value) {
  return escapeHtml(value);
}
