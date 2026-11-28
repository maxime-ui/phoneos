/* Astéria — personnages et dragon des illustrations d'histoire.
 * Les héros y sont dessinés en silhouettes colorées, avec une lumière de bord, une ombre au
 * sol et l'équipement de leur classe. `evo` (0-3) ajoute une aura croissante, puis une
 * couronne d'étoiles au rang III. */
"use strict";

const ArtFigures = (function () {
  const n1 = (v) => (Math.round(v * 10) / 10).toString();

  function silhouette(cls, color, x, groundY, flip, evo) {
    const d = flip ? -1 : 1;
    const y = groundY;
    const ev = evo || 0;
    const base = artShade(color, -0.55);
    const mid = artShade(color, -0.3);
    const lit = artShade(color, 0.4);
    const X = (dx) => n1(x + dx * d);
    const Y = (dy) => n1(y + dy);
    const P = (dx, dy) => X(dx) + " " + Y(dy);

    let aura = "";
    if (ev >= 1) aura += '<ellipse cx="' + x + '" cy="' + (y - 32) + '" rx="14" ry="29" fill="' + color + '" opacity="0.16"/>';
    if (ev >= 2) aura += '<ellipse cx="' + x + '" cy="' + (y - 32) + '" rx="19" ry="35" fill="#ffffff" opacity="0.10"/>';
    if (ev >= 3) {
      aura += '<ellipse cx="' + x + '" cy="' + (y - 61) + '" rx="12" ry="3.5" fill="none" stroke="#e3b23c" stroke-width="1.4" opacity="0.9"/>' +
        '<circle cx="' + (x - 10) + '" cy="' + (y - 76) + '" r="1.6" fill="#e3b23c"/><circle cx="' + x + '" cy="' + (y - 81) + '" r="2" fill="#ffd970"/><circle cx="' + (x + 10) + '" cy="' + (y - 75) + '" r="1.4" fill="#e3b23c"/>';
    }

    let back = "";   // derrière le corps
    let front = "";   // devant le corps
    let head = "";    // sur la tête
    let skirt = false;

    switch (cls) {
      case "Chevalier":
        back += '<ellipse cx="' + X(-12) + '" cy="' + Y(-30) + '" rx="6.5" ry="13" fill="' + mid + '" stroke="' + lit + '" stroke-width="0.8" opacity="0.95"/><circle cx="' + X(-12) + '" cy="' + Y(-30) + '" r="2" fill="' + lit + '"/>';
        front += '<rect x="' + (d > 0 ? x + 13 : x - 16) + '" y="' + Y(-44) + '" width="3" height="36" fill="' + lit + '"/><path d="M' + P(14.5, -50) + " L" + P(12, -44) + " L" + P(17, -44) + 'Z" fill="' + lit + '"/><rect x="' + (d > 0 ? x + 9 : x - 20) + '" y="' + Y(-30) + '" width="11" height="2.6" fill="' + color + '"/>';
        head += '<path d="M' + P(-7, -57) + " Q" + P(-7, -68) + " " + P(0, -69) + " Q" + P(7, -68) + " " + P(7, -57) + 'Z" fill="' + mid + '"/><path d="M' + P(-1, -69) + " Q" + P(-6, -78) + " " + P(2, -79) + " Q" + P(-1, -74) + " " + P(2, -69) + 'Z" fill="' + color + '"/><rect x="' + X(-5) + '" y="' + Y(-60) + '" width="10" height="2" fill="#05070c"/>';
        break;
      case "Mage":
        skirt = true;
        front += '<line x1="' + X(14) + '" y1="' + Y(-50) + '" x2="' + X(14) + '" y2="' + Y(-1) + '" stroke="' + lit + '" stroke-width="2"/><circle cx="' + X(14) + '" cy="' + Y(-54) + '" r="7" fill="' + color + '" opacity="0.22"/><circle cx="' + X(14) + '" cy="' + Y(-54) + '" r="3.8" fill="' + lit + '"/>';
        head += '<path d="M' + P(-11, -63) + " L" + P(0, -88) + " L" + P(11, -63) + 'Z" fill="' + mid + '"/><ellipse cx="' + x + '" cy="' + Y(-63) + '" rx="13" ry="2.8" fill="' + base + '"/><path d="M' + P(-9, -66) + " Q" + P(0, -63) + " " + P(9, -66) + '" stroke="' + lit + '" stroke-width="1" fill="none"/>';
        break;
      case "Archer":
        back += '<rect x="' + X(-11) + '" y="' + Y(-52) + '" width="5" height="22" rx="1.5" fill="' + base + '" transform="rotate(' + (-14 * d) + " " + X(-9) + " " + Y(-40) + ')"/><path d="M' + P(-10, -52) + " l-1 -5 M" + P(-8.5, -52) + " l0 -6 M" + P(-7, -52) + ' l1 -5" stroke="' + lit + '" stroke-width="0.9"/>';
        front += '<path d="M' + P(13, -46) + " Q" + P(24, -26) + " " + P(13, -5) + '" stroke="' + lit + '" stroke-width="2" fill="none"/><line x1="' + X(13) + '" y1="' + Y(-46) + '" x2="' + X(13) + '" y2="' + Y(-5) + '" stroke="' + lit + '" stroke-width="0.7" opacity="0.7"/>';
        head += '<path d="M' + P(-8, -56) + " Q" + P(-9, -69) + " " + P(0, -70) + " Q" + P(9, -69) + " " + P(8, -56) + " L" + P(5, -58) + " Q" + P(0, -64) + " " + P(-5, -58) + 'Z" fill="' + mid + '"/>';
        break;
      case "Rôdeur":
        back += '<path d="M' + P(-10, -50) + " Q" + P(-16, -26) + " " + P(-13, 0) + " L" + P(10, 0) + " Q" + P(14, -26) + " " + P(10, -50) + 'Z" fill="' + base + '"/>';
        front += '<path d="M' + P(12, -22) + " L" + P(21, -17) + " L" + P(12, -13) + 'Z" fill="' + lit + '"/><line x1="' + X(12) + '" y1="' + Y(-19) + '" x2="' + X(12) + '" y2="' + Y(-8) + '" stroke="' + lit + '" stroke-width="2"/>';
        head += '<path d="M' + P(-9, -54) + " Q" + P(-10, -70) + " " + P(0, -71) + " Q" + P(10, -70) + " " + P(9, -54) + " L" + P(5, -57) + " Q" + P(0, -66) + " " + P(-5, -57) + 'Z" fill="' + mid + '"/>';
        break;
      case "Berserker":
        front += '<line x1="' + X(14) + '" y1="' + Y(-46) + '" x2="' + X(14) + '" y2="' + Y(-6) + '" stroke="' + lit + '" stroke-width="2"/><path d="M' + P(14, -48) + " Q" + P(28, -42) + " " + P(14, -30) + 'Z" fill="' + lit + '"/>';
        head += '<path d="M' + P(-6, -62) + " C" + P(-14, -64) + " " + P(-16, -74) + " " + P(-12, -80) + " C" + P(-9, -72) + " " + P(-6, -68) + " " + P(-3, -66) + 'Z" fill="' + lit + '"/><path d="M' + P(6, -62) + " C" + P(14, -64) + " " + P(16, -74) + " " + P(12, -80) + " C" + P(9, -72) + " " + P(6, -68) + " " + P(3, -66) + 'Z" fill="' + lit + '"/>';
        back += '<path d="M' + P(-11, -50) + " Q" + P(-14, -56) + " " + P(-6, -56) + " L" + P(6, -56) + " Q" + P(14, -56) + " " + P(11, -50) + " L" + P(8, -44) + " L" + P(0, -48) + " L" + P(-8, -44) + 'Z" fill="' + mid + '"/>';
        break;
      case "Soigneur":
        skirt = true;
        front += '<line x1="' + X(13) + '" y1="' + Y(-52) + '" x2="' + X(13) + '" y2="' + Y(-1) + '" stroke="' + lit + '" stroke-width="2"/><circle cx="' + X(13) + '" cy="' + Y(-55) + '" r="4" fill="none" stroke="' + lit + '" stroke-width="1.5"/><path d="M' + P(13, -59) + " L" + P(13, -51) + " M" + P(9, -55) + " L" + P(17, -55) + '" stroke="' + lit + '" stroke-width="1.4"/><circle cx="' + X(13) + '" cy="' + Y(-55) + '" r="8" fill="' + lit + '" opacity="0.18"/>';
        head += '<path d="M' + P(-9, -52) + " Q" + P(-11, -70) + " " + P(0, -71) + " Q" + P(11, -70) + " " + P(9, -52) + " L" + P(12, -34) + " L" + P(-12, -34) + 'Z" fill="' + mid + '" opacity="0.92"/><ellipse cx="' + x + '" cy="' + Y(-70) + '" rx="8" ry="2" fill="none" stroke="#e3b23c" stroke-width="1" opacity="0.9"/>';
        break;
      case "Défenseur":
        front += '<path d="M' + P(7, -50) + " L" + P(23, -46) + " L" + P(21, -20) + " Q" + P(15, -8) + " " + P(8, -16) + 'Z" fill="' + mid + '" stroke="' + lit + '" stroke-width="1"/><circle cx="' + X(15) + '" cy="' + Y(-34) + '" r="3" fill="' + lit + '" opacity="0.8"/>';
        head += '<path d="M' + P(-7.5, -56) + " Q" + P(-8, -68) + " " + P(0, -69) + " Q" + P(8, -68) + " " + P(7.5, -56) + " L" + P(5, -52) + " L" + P(-5, -52) + 'Z" fill="' + mid + '"/><rect x="' + X(-5) + '" y="' + Y(-60) + '" width="10" height="2" fill="#05070c"/><line x1="' + X(0) + '" y1="' + Y(-69) + '" x2="' + X(0) + '" y2="' + Y(-60) + '" stroke="' + lit + '" stroke-width="1"/>';
        break;
      case "Tueur":
        back += '<path d="M' + P(-10, -50) + " L" + P(-22, -40) + " L" + P(-12, -30) + 'Z" fill="' + base + '"/>';
        front += '<path d="M' + P(10, -30) + " L" + P(21, -48) + " M" + P(10, -48) + " L" + P(21, -30) + '" stroke="' + lit + '" stroke-width="2" stroke-linecap="round"/>';
        head += '<path d="M' + P(-8, -55) + " Q" + P(-10, -70) + " " + P(0, -71) + " Q" + P(10, -70) + " " + P(8, -55) + " L" + P(4, -58) + " Q" + P(0, -64) + " " + P(-4, -58) + 'Z" fill="' + base + '"/><rect x="' + X(-5) + '" y="' + Y(-59) + '" width="10" height="2" fill="' + lit + '" opacity="0.9"/>';
        break;
      case "Héros":
        back += '<path d="M' + P(-9, -50) + " Q" + P(-22, -30) + " " + P(-24, -4) + " Q" + P(-12, -12) + " " + P(-8, -4) + " L" + P(8, -20) + " L" + P(8, -50) + 'Z" fill="' + color + '" opacity="0.75"/>';
        front += '<rect x="' + (d > 0 ? x + 12 : x - 16) + '" y="' + Y(-56) + '" width="3.4" height="40" fill="' + lit + '" transform="rotate(' + (10 * d) + " " + X(14) + " " + Y(-34) + ')"/>';
        head += '<path d="M' + P(-7, -62) + " Q" + P(0, -66) + " " + P(7, -62) + '" stroke="#e3b23c" stroke-width="1.6" fill="none"/>';
        break;
      default:
        break;
    }

    const legs = skirt
      ? '<path d="M' + P(-9, -26) + " L" + P(-15, -1) + " L" + P(15, -1) + " L" + P(9, -26) + 'Z" fill="' + mid + '"/>'
      : '<path d="M' + P(-7, -26) + " L" + P(-9, 0) + " L" + P(-2, 0) + " L" + P(-1, -26) + " M" + P(1, -26) + " L" + P(2, 0) + " L" + P(9, 0) + " L" + P(7, -26) + 'Z" fill="' + base + '"/>';
    const body = '<path d="M' + P(-9, -26) + " Q" + P(-12, -46) + " " + P(-5, -51) + " L" + P(5, -51) + " Q" + P(12, -46) + " " + P(9, -26) + 'Z" fill="' + mid + '"/>' +
      '<path d="M' + P(9, -26) + " Q" + P(12, -46) + " " + P(5, -51) + '" stroke="' + lit + '" stroke-width="1.2" fill="none" opacity="0.7"/><rect x="' + X(-9) + '" y="' + Y(-31) + '" width="18" height="2.2" fill="' + base + '"/>' +
      '<path d="M' + P(-9, -47) + " Q" + P(-15, -36) + " " + P(-11, -26) + '" stroke="' + mid + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    const skull = '<circle cx="' + x + '" cy="' + Y(-58) + '" r="6.6" fill="' + base + '"/><path d="M' + P(6.4, -60) + " A6.6 6.6 0 0 0 " + P(4, -64) + '" stroke="' + lit + '" stroke-width="1" fill="none" opacity="0.7"/>';

    // Un héros évolué est dessiné 8 % plus grand, autour de ses pieds.
    const open = ev >= 1 ? '<g transform="translate(' + x + " " + y + ") scale(1.08) translate(" + (-x) + " " + (-y) + ')">' : "<g>";
    return open + '<ellipse cx="' + x + '" cy="' + Y(1) + '" rx="15" ry="3" fill="#000" opacity="0.35"/>' + aura + back + legs + body + skull + front + head + "</g>";
  }

  function dragon(x, y, color) {
    const c = color || "#4a3028";
    const lit = artShade(c, 0.28);
    return '<g fill="' + c + '">' +
      '<path d="M' + (x + 36) + " " + (y - 10) + " C" + (x + 30) + " " + (y - 52) + " " + (x + 70) + " " + (y - 70) + " " + (x + 118) + " " + (y - 62) + " C" + (x + 102) + " " + (y - 54) + " " + (x + 96) + " " + (y - 46) + " " + (x + 98) + " " + (y - 38) + " C" + (x + 88) + " " + (y - 42) + " " + (x + 78) + " " + (y - 34) + " " + (x + 80) + " " + (y - 26) + " C" + (x + 70) + " " + (y - 30) + " " + (x + 60) + " " + (y - 22) + " " + (x + 58) + " " + (y - 14) + 'Z" opacity="0.92"/>' +
      '<path d="M' + (x + 42) + " " + (y - 10) + " C" + (x + 46) + " " + (y - 36) + " " + (x + 62) + " " + (y - 44) + " " + (x + 80) + " " + (y - 42) + " C" + (x + 66) + " " + (y - 36) + " " + (x + 62) + " " + (y - 26) + " " + (x + 64) + " " + (y - 14) + 'Z" fill="' + lit + '" opacity="0.25"/>' +
      '<path d="M' + x + " " + y + " Q" + (x + 26) + " " + (y - 22) + " " + (x + 58) + " " + (y - 14) + " Q" + (x + 84) + " " + (y - 22) + " " + (x + 104) + " " + (y - 6) + " Q" + (x + 76) + " " + (y + 6) + " " + (x + 50) + " " + y + " Q" + (x + 22) + " " + (y + 12) + " " + x + " " + y + 'Z"/>' +
      '<path d="M' + (x + 104) + " " + (y - 6) + " L" + (x + 124) + " " + (y - 26) + " L" + (x + 119) + " " + (y - 11) + " L" + (x + 136) + " " + (y - 18) + " L" + (x + 113) + " " + (y + 4) + 'Z"/>' +
      '<path d="M' + (x + 118) + " " + (y - 24) + " L" + (x + 126) + " " + (y - 38) + " L" + (x + 124) + " " + (y - 22) + 'Z"/>' +
      '<path d="M' + (x + 1) + " " + y + " Q" + (x - 22) + " " + (y + 8) + " " + (x - 34) + " " + (y - 8) + " Q" + (x - 20) + " " + (y - 2) + " " + (x - 8) + " " + (y - 6) + 'Z"/>' +
      '<polygon points="' + (x + 30) + "," + (y - 22) + " " + (x + 38) + "," + (y - 34) + " " + (x + 44) + "," + (y - 20) + '"/></g>' +
      '<circle cx="' + (x + 113) + '" cy="' + (y - 14) + '" r="5" fill="#ff9a3c" opacity="0.28"/><circle cx="' + (x + 113) + '" cy="' + (y - 14) + '" r="2.2" fill="#ffd27a"/>';
  }

  return { silhouette, dragon };
})();
