/* Astéria — portraits des ennemis et des boss (SVG généré).
 *
 * Chaque archétype d'ennemi a sa propre silhouette (brute, assassin, sorcier, capitaine,
 * golem, oracle, muraille, invocateur, fantassin, nécromant, banshee, sanguinaire,
 * colosse de givre). Les ennemis nommés reconnus (Dragon des cendres, Meute d'ombre,
 * Basilic, Gortak, la Triade de fer, le Seigneur liche…) ont un dessin sur mesure.
 * Les couleurs, cicatrices, cornes et ornements varient d'après le nom, donc deux ennemis
 * du même archétype ne se ressemblent pas. */
"use strict";

const EnemyArt = (function () {
  const OUT = "#10121a";
  const MOODS = {
    ember: ["#ff7a3c", "#240d08"], night: ["#8a6cff", "#0c0a1c"], marsh: ["#5fe38a", "#07130e"], stone: ["#ffb347", "#11131b"],
    arcane: ["#7aa8ff", "#0a0f22"], frost: ["#9ae6ff", "#091520"], blood: ["#ff4a4a", "#1a0707"],
  };
  const TYPE_MOOD = { Brute: "ember", Assassin: "night", Sorcier: "arcane", Capitaine: "stone", Golem: "stone", Oracle: "arcane", Muraille: "stone", Invocateur: "arcane", Fantassin: "stone", "Nécromant": "marsh", Banshee: "night", Sanguinaire: "blood", "Colosse de givre": "frost" };
  const TYPE_SKIN = {
    Brute: ["#6b8f4e", "#7a9a5a", "#5a7f60", "#8a6a4a"], Assassin: ["#2c2c3c", "#22303a", "#33253a"], Sorcier: ["#3a2a66", "#2a3a6a", "#4a2a5a"],
    Capitaine: ["#848c99", "#8a7a68", "#6f7f90"], Golem: ["#8a8f98", "#7a7f88", "#98928a"], Oracle: ["#2a4a6a", "#3a3a6a", "#2a5a5a"],
    Muraille: ["#7f8794", "#8a7a5a", "#6a7a8a"], Invocateur: ["#2a3a4a", "#3a2f4a", "#243f3f"], Fantassin: ["#8a8f9a", "#7a8a7a", "#9a8a7a"],
    "Nécromant": ["#d8d2bc", "#cfd8c8", "#d8c8b8"], Banshee: ["#cfe6f2", "#e0d8f2", "#cfe8e0"], Sanguinaire: ["#a8403a", "#9a3a4a", "#b84a30"],
    "Colosse de givre": ["#a8d4e8", "#98c0e8", "#b0e0e0"],
  };
  const TYPE_GLOW = { Brute: "#ffd24a", Assassin: "#ff4a6a", Sorcier: "#b07aff", Capitaine: "#ff6a3c", Golem: "#6affc0", Oracle: "#9ef0ff", Muraille: "#ffcf6a", Invocateur: "#7affd0", Fantassin: "#ffd36a", "Nécromant": "#6aff8a", Banshee: "#9ad8ff", Sanguinaire: "#ffdd55", "Colosse de givre": "#d8f4ff" };

  const mirror = (s) => '<g transform="translate(120 0) scale(-1 1)">' + s + "</g>";
  const glowEye = (x, y, r, color) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 2.4) + '" fill="' + color + '" opacity="0.28"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/><circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.3) + '" r="' + (r * 0.35) + '" fill="#fff" opacity="0.9"/>';
  const slitEye = (path, color) => '<path d="' + path + '" fill="' + color + '" stroke="' + OUT + '" stroke-width="0.8"/>';

  function shoulders(c, spiked) {
    let s = '<path d="M0 140 C4 112 24 101 46 98 L74 98 C96 101 116 112 120 140Z" fill="' + artShade(c.dk, -0.2) + '" stroke="' + OUT + '"/>';
    const pl = '<path d="M-2 140 C-4 116 8 100 32 96 C40 110 40 128 38 140Z" fill="' + artMix(c.dk, c.sk, 0.3) + '" stroke="' + OUT + '"/>' + (spiked ? '<path d="M8 108 L2 92 L16 102Z M20 100 L16 82 L28 96Z" fill="#c9c2b0" stroke="' + OUT + '"/>' : "");
    return s + pl + mirror(pl);
  }
  const skinGrad = (c) => '<defs><linearGradient id="es-' + c.uid + '" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="' + artShade(c.sk, 0.2) + '"/><stop offset="0.6" stop-color="' + c.sk + '"/><stop offset="1" stop-color="' + artShade(c.sk, -0.45) + '"/></linearGradient></defs>';
  const fillSk = (c) => 'fill="url(#es-' + c.uid + ')" stroke="' + OUT + '" stroke-width="1.4"';

  /* ---------- Silhouettes ---------- */
  function orc(c, warlord) {
    let s = shoulders(c, true) + skinGrad(c);
    s += '<path d="M44 84 L44 106 Q60 114 76 106 L76 84Z" fill="' + c.dk + '"/>';
    const ear = '<path d="M28 50 L5 38 L26 72Z" ' + fillSk(c) + "/>";
    s += ear + mirror(ear);
    s += '<path d="M60 20 C86 20 96 40 94 58 C94 78 84 94 60 96 C36 94 26 78 26 58 C24 40 34 20 60 20Z" ' + fillSk(c) + "/>";
    if (c.v[0] < 0.5 || warlord) s += '<path d="M30 46 C30 22 44 12 60 12 C76 12 90 22 90 46 C80 36 70 32 60 32 C50 32 40 36 30 46Z" fill="#5a5f68" stroke="' + OUT + '" stroke-width="1.4"/><path d="M38 24 Q60 12 82 24" stroke="#fff" stroke-opacity="0.35" stroke-width="2" fill="none"/>' + (warlord ? '<path d="M34 30 C22 28 14 14 16 0 C26 10 36 16 44 22Z" fill="#d8ceb0" stroke="' + OUT + '"/>' + mirror('<path d="M34 30 C22 28 14 14 16 0 C26 10 36 16 44 22Z" fill="#d8ceb0" stroke="' + OUT + '"/>') : "");
    else s += '<path d="M54 22 L50 4 C58 -2 66 -2 70 4 L66 22Z" fill="' + c.dk + '"/>';
    s += '<path d="M32 52 Q60 40 88 52 L86 60 Q60 50 34 60Z" fill="' + artShade(c.sk, -0.55) + '"/>';
    s += '<ellipse cx="46" cy="60" rx="5.4" ry="3.2" fill="#12141a"/>' + glowEye(46, 60, 2.2, c.glow) + '<ellipse cx="74" cy="60" rx="5.4" ry="3.2" fill="#12141a"/>' + glowEye(74, 60, 2.2, c.glow);
    s += '<path d="M53 67 Q60 62 67 67 Q67 76 60 76 Q53 76 53 67Z" fill="' + artShade(c.sk, -0.4) + '" opacity="0.75"/><circle cx="57" cy="72" r="1.4" fill="#10121a"/><circle cx="63" cy="72" r="1.4" fill="#10121a"/>';
    s += '<path d="M38 82 Q60 92 82 82 L80 94 Q60 102 40 94Z" fill="#2a0f12" stroke="' + OUT + '"/>';
    const tusk = '<path d="M44 85 L39 64 L51 83Z" fill="#efe6cc" stroke="' + OUT + '"/>';
    s += tusk + mirror(tusk);
    s += '<path d="M48 90 L50 94 L53 90M60 91 L62 95 L65 91M70 90 L72 94 L75 90" stroke="#efe6cc" stroke-width="1.6" fill="none"/>';
    if (c.v[1] < 0.5) s += '<path d="M70 38 L82 70" stroke="#e8c8b0" stroke-width="2" opacity="0.8"/>';
    if (warlord) s += '<path d="M36 70 L48 74M36 76 L47 80M84 70 L72 74M84 76 L73 80" stroke="#d93a3a" stroke-width="2.4" stroke-linecap="round"/>';
    return s;
  }

  function goblin(c) {
    let s = shoulders(c, false) + skinGrad(c);
    s += '<path d="M46 88 L46 106 Q60 112 74 106 L74 88Z" fill="' + c.dk + '"/>';
    const ear = '<path d="M36 56 L2 38 L8 52 L0 62 L36 76Z" ' + fillSk(c) + '/><path d="M32 58 L10 48" stroke="' + artShade(c.sk, -0.4) + '" fill="none"/>';
    s += ear + mirror(ear);
    s += '<path d="M60 26 C80 26 90 42 88 60 C86 80 76 94 60 96 C44 94 34 80 32 60 C30 42 40 26 60 26Z" ' + fillSk(c) + "/>";
    s += '<path d="M36 46 Q60 34 84 46" stroke="' + artShade(c.sk, -0.5) + '" stroke-width="3" fill="none"/>';
    s += '<path d="M40 44 Q46 38 54 46M80 44 Q74 38 66 46" stroke="#e8e8e0" stroke-width="2.6" fill="none"/>';
    s += '<ellipse cx="46" cy="56" rx="6" ry="4.4" fill="#fff6c8" stroke="' + OUT + '"/>' + glowEye(46, 56, 2.2, c.glow) + '<ellipse cx="74" cy="56" rx="6" ry="4.4" fill="#fff6c8" stroke="' + OUT + '"/>' + glowEye(74, 56, 2.2, c.glow);
    s += '<path d="M56 60 Q60 78 66 76 Q58 80 54 74Z" ' + fillSk(c) + '/>';
    s += '<path d="M44 84 Q60 94 76 84" stroke="#2a0f12" stroke-width="3" fill="none"/><path d="M48 87 L50 92 L52 87M58 90 L60 95 L62 90M68 88 L70 93 L72 87" fill="#efe6cc" stroke="#2a0f12" stroke-width="0.8"/>';
    s += '<path d="M48 92 Q60 118 72 92 Q60 102 48 92Z" fill="#e8e4d8" opacity="0.9"/>';
    return s;
  }

  function wolf(c) {
    const head = (sx, sy, sc, dark) => '<g transform="translate(' + sx + " " + sy + ") scale(" + sc + ')"><path d="M60 24 C80 26 90 44 88 62 C86 80 76 94 60 98 C44 94 34 80 32 62 C30 44 40 26 60 24Z" fill="' + dark + '" stroke="' + OUT + '" stroke-width="1.6"/><path d="M36 40 L28 6 L54 28Z" fill="' + dark + '" stroke="' + OUT + '" stroke-width="1.6"/><path d="M84 40 L92 6 L66 28Z" fill="' + dark + '" stroke="' + OUT + '" stroke-width="1.6"/><path d="M40 36 L34 16 L50 30Z" fill="#6a3a46" opacity="0.7"/><path d="M80 36 L86 16 L70 30Z" fill="#6a3a46" opacity="0.7"/><path d="M42 54 L55 58 L44 61Z" fill="' + c.glow + '"/><path d="M78 54 L65 58 L76 61Z" fill="' + c.glow + '"/></g>';
    const fur = artMix(c.sk, "#4a4f66", 0.5);
    let s = shoulders({ sk: fur, dk: artShade(fur, -0.5) }, false);
    s += '<g opacity="0.55">' + head(-24, 14, 0.62, artShade(fur, -0.55)) + head(70, 14, 0.62, artShade(fur, -0.55)) + "</g>";
    s += head(0, 0, 1, fur);
    s += '<path d="M46 68 C46 58 54 56 60 56 C66 56 74 58 74 68 L70 88 C66 94 54 94 50 88Z" fill="' + artShade(fur, 0.25) + '" stroke="' + OUT + '"/>';
    s += '<ellipse cx="60" cy="63" rx="5.4" ry="3.8" fill="#0c0e14"/><path d="M60 66 L60 74" stroke="#0c0e14" stroke-width="1.4"/>';
    s += '<path d="M48 80 Q60 92 72 80 L70 92 Q60 100 50 92Z" fill="#3a0f14" stroke="' + OUT + '"/><path d="M50 81 L52 90 L55 82ZM65 82 L68 90 L70 81Z" fill="#fff" stroke="' + OUT + '" stroke-width="0.8"/><path d="M45 88 L47 96 L50 89Z M70 89 L73 96 L75 88Z" fill="#f0f0e8" stroke="' + OUT + '" stroke-width="0.8"/>';
    s += '<path d="M38 46 L52 52M82 46 L68 52" stroke="' + artShade(fur, -0.6) + '" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M30 66 L22 72 L32 74 L26 82 L36 80M90 66 L98 72 L88 74 L94 82 L84 80" stroke="' + artShade(fur, -0.4) + '" stroke-width="2" fill="none"/>';
    return s;
  }

  function dragon(c, spectral, heart) {
    const sk = c.sk;
    let s = skinGrad(c) + '<g' + (spectral ? ' opacity="0.9"' : "") + ">";
    s += '<path d="M24 140 C30 112 44 100 60 100 C76 100 90 112 96 140Z" fill="' + artShade(sk, -0.35) + '" stroke="' + OUT + '"/>';
    const horn = '<path d="M40 32 C24 26 12 10 10 -6 C26 4 42 10 52 22Z" fill="' + (spectral ? "#e8f4ff" : "#d6c8a8") + '" stroke="' + OUT + '" stroke-width="1.4"/><path d="M46 30 C38 22 30 14 24 8" stroke="#fff" stroke-opacity="0.4" fill="none"/>';
    s += horn + mirror(horn);
    s += '<path d="M60 18 C82 22 92 44 88 66 C84 86 72 100 60 104 C48 100 36 86 32 66 C28 44 38 22 60 18Z" ' + fillSk(c) + "/>";
    s += '<g fill="none" stroke="' + artShade(sk, -0.35) + '" stroke-width="1.2" opacity="0.7">';
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) s += '<path d="M' + (38 + q * 6) + " " + (38 + r * 8) + " q3 3 6 0M" + (76 - q * 6) + " " + (38 + r * 8) + " q-3 3 -6 0\"/>";
    s += "</g>";
    s += '<path d="M40 42 L36 30 L48 40ZM80 42 L84 30 L72 40Z" fill="' + artShade(sk, -0.3) + '" stroke="' + OUT + '"/>';
    s += slitEye("M38 54 Q46 46 55 55 Q46 59 38 54Z", c.glow) + '<ellipse cx="46.5" cy="54" rx="1.3" ry="3.6" fill="#12141a"/>' + mirror(slitEye("M38 54 Q46 46 55 55 Q46 59 38 54Z", c.glow) + '<ellipse cx="46.5" cy="54" rx="1.3" ry="3.6" fill="#12141a"/>');
    s += '<path d="M44 70 C44 62 52 60 60 60 C68 60 76 62 76 70 L74 88 C70 96 50 96 46 88Z" fill="' + artShade(sk, 0.14) + '" stroke="' + OUT + '"/>';
    s += '<ellipse cx="53" cy="70" rx="2.4" ry="3.4" fill="#12141a"/><ellipse cx="67" cy="70" rx="2.4" ry="3.4" fill="#12141a"/>';
    s += '<path d="M46 90 Q60 100 74 90 L72 100 Q60 106 48 100Z" fill="' + (spectral ? "#8fb8ff" : "#7a1a0a") + '" stroke="' + OUT + '"/><path d="M48 91 L50 100 L53 92ZM58 94 L60 102 L62 94ZM67 92 L70 100 L72 91Z" fill="#f4eee0" stroke="' + OUT + '" stroke-width="0.8"/>';
    s += '<path d="M52 66 C46 54 56 52 52 42M68 66 C74 54 64 52 68 42" stroke="' + (spectral ? "#e8f4ff" : "#ffb070") + '" stroke-width="2" fill="none" opacity="0.5"/>';
    if (heart) s += '<circle cx="60" cy="118" r="9" fill="' + c.glow + '" opacity="0.5"/><circle cx="60" cy="118" r="5" fill="#fff3c4"/>';
    if (spectral) s += '<g fill="none" stroke="#e8f4ff" stroke-width="1" opacity="0.6"><circle cx="60" cy="60" r="54" stroke-dasharray="4 6"/><path d="M60 8 l3 6 l-6 0Z M60 112 l3 -6 l-6 0Z"/></g>';
    return s + "</g>";
  }

  function basilisk(c) {
    let s = skinGrad(c);
    s += '<path d="M30 140 C34 114 46 104 60 104 C74 104 86 114 90 140Z" fill="' + artShade(c.sk, -0.4) + '" stroke="' + OUT + '"/>';
    s += '<path d="M60 4 L52 24 L40 10 L42 32 L28 26 L36 44 L24 48 L38 58 L82 58 L96 48 L84 44 L92 26 L78 32 L80 10 L68 24Z" fill="' + artMix(c.sk, c.glow, 0.35) + '" stroke="' + OUT + '"/>';
    s += '<path d="M60 22 C80 24 88 42 86 62 C84 82 74 98 60 102 C46 98 36 82 34 62 C32 42 40 24 60 22Z" ' + fillSk(c) + "/>";
    s += '<g fill="none" stroke="' + artShade(c.sk, -0.4) + '" stroke-width="1.2" opacity="0.8">';
    for (let r = 0; r < 5; r++) s += '<path d="M' + (40 + (r % 2) * 4) + " " + (34 + r * 9) + " q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0\"/>";
    s += "</g>";
    s += '<path d="M40 50 L54 56 L42 60Z" fill="' + c.glow + '" stroke="' + OUT + '"/><ellipse cx="47" cy="56" rx="1" ry="3" fill="#10121a"/>' + mirror('<path d="M40 50 L54 56 L42 60Z" fill="' + c.glow + '" stroke="' + OUT + '"/><ellipse cx="47" cy="56" rx="1" ry="3" fill="#10121a"/>');
    s += '<ellipse cx="55" cy="74" rx="1.6" ry="2.6" fill="#12141a"/><ellipse cx="65" cy="74" rx="1.6" ry="2.6" fill="#12141a"/>';
    s += '<path d="M44 84 Q60 94 76 84" stroke="#10121a" stroke-width="2.6" fill="none"/><path d="M60 92 L60 108 L54 118M60 108 L66 118" stroke="#d94a5a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M48 87 L50 96 L52 88ZM68 88 L70 96 L72 87Z" fill="#f4eee0" stroke="#10121a" stroke-width="0.8"/>';
    return s;
  }

  function assassin(c) {
    let s = '<path d="M-4 140 C2 112 24 100 46 98 L74 98 C96 100 118 112 124 140Z" fill="' + c.sk + '" stroke="' + OUT + '"/><path d="M40 104 L60 138 L80 104" stroke="#000" stroke-width="3" fill="none" opacity="0.5"/>';
    s += '<path d="M60 8 C84 8 100 30 98 62 C98 82 106 98 114 112 C90 104 76 104 60 104 C44 104 30 104 6 112 C14 98 22 82 22 62 C20 30 36 8 60 8Z" fill="' + artShade(c.sk, 0.04) + '" stroke="' + OUT + '" stroke-width="1.6"/>';
    s += '<path d="M34 46 C34 32 46 24 60 24 C74 24 86 32 86 46 L86 76 C80 88 70 94 60 94 C50 94 40 88 34 76Z" fill="#06070c"/>';
    s += '<path d="M34 72 Q60 90 86 72 L86 92 Q60 108 34 92Z" fill="' + artShade(c.sk, 0.1) + '" stroke="' + OUT + '"/><path d="M40 82 Q60 96 80 82" stroke="' + c.glow + '" stroke-width="1.4" fill="none" opacity="0.8"/>';
    s += slitEye("M38 50 L54 55 L40 58Z", c.glow) + glowEye(47, 54, 1.8, c.glow) + mirror(slitEye("M38 50 L54 55 L40 58Z", c.glow) + glowEye(47, 54, 1.8, c.glow));
    s += '<path d="M14 120 L50 84M106 120 L70 84" stroke="#d6dcea" stroke-width="3.4" stroke-linecap="round"/><path d="M14 120 L50 84" stroke="#fff" stroke-width="1" opacity="0.7"/>';
    s += '<path d="M96 60 C112 70 116 92 110 112 C104 96 98 84 94 74Z" fill="' + c.glow + '" opacity="0.35"/>';
    return s;
  }

  function sorcerer(c, urns) {
    let s = '<path d="M-2 140 C4 112 24 100 46 98 L74 98 C96 100 116 112 122 140Z" fill="' + c.sk + '" stroke="' + OUT + '"/><path d="M60 104 L60 140" stroke="' + c.glow + '" stroke-width="1.6" opacity="0.6"/>';
    s += '<path d="M60 6 C86 6 102 28 100 60 C100 80 108 96 116 110 C92 102 78 102 60 102 C42 102 28 102 4 110 C12 96 20 80 20 60 C18 28 34 6 60 6Z" fill="' + artShade(c.sk, 0.06) + '" stroke="' + OUT + '" stroke-width="1.6"/>';
    s += '<path d="M32 50 C32 34 46 24 60 24 C74 24 88 34 88 50 L88 72 C82 86 72 92 60 92 C48 92 38 86 32 72Z" fill="#07060e"/>';
    s += '<path d="M52 84 L52 76 M60 86 L60 76 M68 84 L68 76" stroke="' + artShade(c.glow, -0.2) + '" stroke-width="1.8" opacity="0.6"/>';
    s += glowEye(47, 56, 3, c.glow) + glowEye(73, 56, 3, c.glow);
    s += '<g fill="none" stroke="' + c.glow + '" stroke-width="1.2" opacity="0.7"><ellipse cx="60" cy="62" rx="56" ry="18" transform="rotate(-18 60 62)"/><ellipse cx="60" cy="62" rx="50" ry="14" transform="rotate(24 60 62)" stroke-dasharray="3 5"/></g>';
    if (urns) {
      [[14, 24], [104, 40], [18, 96], [102, 100]].forEach(([x, y], i) => { s += '<g transform="translate(' + x + " " + y + ') rotate(' + (i * 12 - 18) + ')"><path d="M-6 -8 L6 -8 L8 4 Q0 12 -8 4Z" fill="#6a5a4a" stroke="' + OUT + '"/><path d="M-5 -8 Q0 -13 5 -8" fill="#3a2f26"/><circle cx="0" cy="-3" r="2" fill="' + c.glow + '"/><path d="M0 -12 q3 -6 0 -12" stroke="' + c.glow + '" fill="none" opacity="0.7"/></g>'; });
    } else {
      s += '<path d="M104 130 L96 36" stroke="#4a3a2a" stroke-width="3.4" stroke-linecap="round"/><circle cx="95" cy="30" r="8" fill="' + c.glow + '" opacity="0.4"/><circle cx="95" cy="30" r="4.6" fill="#fff"/>';
    }
    return s;
  }

  function captain(c, flavor) {
    const steel = c.sk;
    let s = '<path d="M-2 140 C-6 100 14 74 40 84 L80 84 C106 74 126 100 122 140Z" fill="#7a1f2e" stroke="' + OUT + '"/>';
    s += shoulders({ sk: steel, dk: artShade(steel, -0.45) }, false) + skinGrad(c);
    s += '<path d="M42 100 Q60 114 78 100 L78 110 Q60 124 42 110Z" fill="' + artShade(steel, 0.05) + '" stroke="' + OUT + '"/>';
    s += '<path d="M60 -2 C54 4 50 12 52 22 L68 22 C70 12 66 4 60 -2Z" fill="#b8322e" stroke="' + OUT + '"/><path d="M32 66 C28 30 42 16 60 16 C78 16 92 30 88 66 L86 86 L76 94 L60 98 L44 94 L34 86Z" ' + fillSk(c) + "/>";
    s += '<path d="M34 54 L86 54 L84 64 L36 64Z" fill="#10121a"/>' + '<path d="M38 59 L82 59" stroke="' + c.glow + '" stroke-width="3.4" stroke-linecap="round"/><path d="M38 59 L82 59" stroke="#fff" stroke-width="1" opacity="0.7"/>';
    s += '<path d="M60 18 L60 54M60 64 L60 98" stroke="' + artShade(steel, -0.5) + '" stroke-width="2"/><path d="M44 70 L44 86M52 70 L52 90M68 70 L68 90M76 70 L76 86" stroke="' + artShade(steel, -0.55) + '" stroke-width="1.6"/>';
    s += '<path d="M40 28 Q60 14 80 28" stroke="#fff" stroke-opacity="0.45" stroke-width="2" fill="none"/>';
    if (flavor === "ember") s += '<g stroke="' + c.glow + '" stroke-width="1.6" fill="none" opacity="0.9"><path d="M40 36 L46 48 L42 56M78 34 L74 46 L80 56M48 80 L52 90 L46 96M72 80 L68 88"/></g><circle cx="60" cy="118" r="7" fill="' + c.glow + '" opacity="0.45"/>';
    if (flavor === "rust") s += '<g fill="#8a4a2a" opacity="0.55"><circle cx="46" cy="34" r="4"/><circle cx="76" cy="42" r="5"/><circle cx="52" cy="80" r="4"/><circle cx="70" cy="76" r="3.4"/></g><path d="M102 70 L116 92 L104 90 L114 112" stroke="#3a2f2a" stroke-width="2" fill="none"/>';
    return s;
  }

  function golem(c, flavor) {
    let s = '<path d="M0 140 L6 104 L36 92 L84 92 L114 104 L120 140Z" fill="' + artShade(c.sk, -0.3) + '" stroke="' + OUT + '"/><path d="M6 104 L18 140M114 104 L102 140" stroke="' + OUT + '" fill="none"/>' + skinGrad(c);
    s += '<path d="M30 24 L90 24 L98 60 L90 98 L30 98 L22 60Z" ' + fillSk(c) + "/>";
    s += '<path d="M30 24 L90 24 L86 36 L34 36Z" fill="' + artShade(c.sk, 0.18) + '"/><path d="M26 52 L94 52 L92 62 L28 62Z" fill="' + artShade(c.sk, -0.45) + '"/>';
    s += '<rect x="38" y="54" width="14" height="7" fill="' + c.glow + '"/><rect x="68" y="54" width="14" height="7" fill="' + c.glow + '"/><rect x="36" y="52" width="18" height="11" fill="' + c.glow + '" opacity="0.28"/><rect x="66" y="52" width="18" height="11" fill="' + c.glow + '" opacity="0.28"/>';
    s += '<path d="M52 72 L68 72 L70 88 L50 88Z" fill="#12141a"/><path d="M54 76 L66 76M54 82 L66 82" stroke="' + artShade(c.sk, -0.2) + '" stroke-width="1.4"/>';
    s += '<g stroke="' + (flavor === "ember" ? c.glow : artShade(c.sk, -0.6)) + '" stroke-width="1.8" fill="none" opacity="0.9"><path d="M44 28 L48 40 L42 50M84 30 L80 44 L86 56M36 66 L44 74 L38 86M82 68 L76 80 L84 92"/></g>';
    s += '<g fill="#4f7a3a" opacity="0.7"><path d="M24 30 q10 -6 18 2 q-8 8 -18 -2Z"/><path d="M80 90 q10 -6 18 0 q-8 8 -18 0Z"/></g>';
    s += '<path d="M60 108 l-6 8 l6 8 l6 -8Z" fill="' + c.glow + '" opacity="0.8"/>';
    return s;
  }

  function oracle(c) {
    let s = '<path d="M-2 140 C4 112 24 100 46 98 L74 98 C96 100 116 112 122 140Z" fill="' + c.sk + '" stroke="' + OUT + '"/>';
    s += '<g fill="none" stroke="' + c.glow + '" stroke-width="1.4" opacity="0.75"><circle cx="60" cy="50" r="46"/><circle cx="60" cy="50" r="38" stroke-dasharray="2 5"/></g>';
    [[18, 40], [102, 40], [10, 72], [110, 72], [24, 100], [96, 100]].forEach(([x, y]) => { s += '<g transform="translate(' + x + " " + y + ')"><ellipse rx="7" ry="4.4" fill="#f4f0e0" stroke="' + OUT + '"/><circle r="2.8" fill="' + c.glow + '"/><circle r="1.2" fill="#10121a"/></g>'; });
    s += '<path d="M60 8 C84 8 98 28 96 58 C96 78 104 92 110 108 C88 100 76 100 60 100 C44 100 32 100 10 108 C16 92 24 78 24 58 C22 28 36 8 60 8Z" fill="' + artShade(c.sk, 0.06) + '" stroke="' + OUT + '" stroke-width="1.6"/>';
    s += '<path d="M34 54 C34 38 46 28 60 28 C74 28 86 38 86 54 L86 80 C80 92 70 96 60 96 C50 96 40 92 34 80Z" fill="#0b1018"/>';
    s += '<path d="M34 70 Q60 88 86 70 L86 96 Q60 108 34 96Z" fill="' + artShade(c.sk, 0.2) + '" stroke="' + OUT + '"/>';
    s += '<ellipse cx="60" cy="40" rx="8" ry="5" fill="#f4f0e0" stroke="' + OUT + '"/><circle cx="60" cy="40" r="3.6" fill="' + c.glow + '"/><circle cx="60" cy="40" r="1.4" fill="#10121a"/>' + glowEye(47, 58, 2.4, c.glow) + glowEye(73, 58, 2.4, c.glow);
    return s;
  }

  function wall(c) {
    let s = shoulders(c, false) + skinGrad(c);
    s += '<path d="M36 38 C34 20 46 12 60 12 C74 12 86 20 84 38 L84 54 L36 54Z" ' + fillSk(c) + '/><path d="M40 44 L80 44 L78 52 L42 52Z" fill="#10121a"/>' + glowEye(50, 48, 2.2, c.glow) + glowEye(70, 48, 2.2, c.glow) + '<path d="M60 12 L60 44" stroke="' + artShade(c.sk, -0.5) + '" stroke-width="2"/>';
    s += '<path d="M10 62 Q60 50 110 62 L104 120 Q60 140 16 120Z" fill="' + artMix(c.sk, c.dk, 0.15) + '" stroke="' + OUT + '" stroke-width="2"/><path d="M16 68 Q60 58 104 68" stroke="' + artShade(c.sk, 0.3) + '" stroke-width="2" fill="none" opacity="0.7"/>';
    s += '<circle cx="60" cy="92" r="15" fill="' + artShade(c.sk, -0.25) + '" stroke="' + OUT + '" stroke-width="1.6"/><circle cx="60" cy="92" r="9" fill="' + c.glow + '" opacity="0.6"/><path d="M60 80 L60 104M48 92 L72 92" stroke="' + OUT + '" stroke-width="2"/>';
    [[22, 74], [98, 74], [24, 110], [96, 110]].forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="' + artShade(c.sk, 0.3) + '" stroke="' + OUT + '"/>'; });
    return s;
  }

  function summoner(c) {
    let s = '<g fill="none" stroke="' + c.glow + '" stroke-width="2" opacity="0.8"><circle cx="60" cy="58" r="52"/><circle cx="60" cy="58" r="42" stroke-width="1" stroke-dasharray="3 4"/><path d="M60 6 L80 82 L14 34 L106 34 L40 82Z" stroke-width="1" opacity="0.5"/></g>';
    s += '<path d="M-2 140 C4 112 24 100 46 98 L74 98 C96 100 116 112 122 140Z" fill="' + c.sk + '" stroke="' + OUT + '"/>';
    s += '<path d="M60 10 C84 10 98 30 96 60 C96 80 104 94 112 108 C90 100 76 100 60 100 C44 100 30 100 8 108 C16 94 24 80 24 60 C22 30 36 10 60 10Z" fill="' + artShade(c.sk, 0.08) + '" stroke="' + OUT + '" stroke-width="1.6"/>';
    s += '<path d="M34 54 C34 38 46 28 60 28 C74 28 86 38 86 54 L86 78 C80 90 70 94 60 94 C50 94 40 90 34 78Z" fill="#06090e"/>' + glowEye(48, 58, 2.6, c.glow) + glowEye(72, 58, 2.6, c.glow);
    [[16, 30], [104, 26], [12, 86], [108, 90]].forEach(([x, y], i) => { s += '<g transform="translate(' + x + " " + y + ')" opacity="0.9"><path d="M0 -9 C7 -9 9 -2 6 4 C4 9 -4 9 -6 4 C-9 -2 -7 -9 0 -9Z" fill="' + c.glow + '" opacity="0.55"/><circle cx="-2.4" cy="-2" r="1.3" fill="#10121a"/><circle cx="2.4" cy="-2" r="1.3" fill="#10121a"/><path d="M-2 3 q2 2 4 0" stroke="#10121a" fill="none"/></g>'; });
    return s;
  }

  function soldier(c, triad) {
    const helm = (cx, cy, sc) => '<g transform="translate(' + cx + " " + cy + ") scale(" + sc + ')"><path d="M60 14 C80 14 92 28 90 50 L90 70 C88 86 76 96 60 96 C44 96 32 86 30 70 L30 50 C28 28 40 14 60 14Z" fill="url(#es-' + c.uid + ')" stroke="' + OUT + '" stroke-width="1.6"/><path d="M26 44 Q60 36 94 44 L92 50 Q60 44 28 50Z" fill="' + artShade(c.sk, -0.3) + '"/><path d="M34 56 L86 56 L84 66 L36 66Z" fill="#10121a"/><path d="M44 60 L52 60M68 60 L76 60" stroke="' + c.glow + '" stroke-width="3.4" stroke-linecap="round"/><path d="M60 30 L60 56M60 66 L60 96" stroke="' + artShade(c.sk, -0.5) + '" stroke-width="2"/><path d="M40 28 Q60 16 80 28" stroke="#fff" stroke-opacity="0.4" stroke-width="2" fill="none"/></g>';
    let s = skinGrad(c) + '<path d="M0 140 C4 112 24 101 46 98 L74 98 C96 101 116 112 120 140Z" fill="' + artShade(c.dk, -0.1) + '" stroke="' + OUT + '"/>';
    if (triad) {
      s += '<g opacity="0.85">' + helm(-26, 22, 0.62) + helm(56, 22, 0.62) + "</g>" + helm(0, 8, 0.92);
      s += '<path d="M40 112 L80 112" stroke="' + c.glow + '" stroke-width="2" opacity="0.7"/>';
    } else {
      s += '<path d="M104 140 L100 4" stroke="#5a4636" stroke-width="3.6"/><path d="M100 4 L95 22 L105 22Z" fill="#d6dcea" stroke="' + OUT + '"/>';
      s += helm(0, 0, 1);
      s += '<path d="M2 80 Q12 74 30 80 L28 130 Q14 140 2 130Z" fill="' + c.dk + '" stroke="' + OUT + '"/>';
    }
    return s;
  }

  function skull(c, lich, ember) {
    const bone = c.sk;
    let s = '<path d="M-2 140 C4 110 24 98 46 96 L74 96 C96 98 116 110 122 140Z" fill="#17201c" stroke="' + OUT + '"/>';
    s += '<g fill="' + c.glow + '" opacity="0.55"><path d="M8 100 C2 84 12 74 8 60 C20 70 22 84 16 100Z"/><path d="M112 100 C118 84 108 74 112 60 C100 70 98 84 104 100Z"/><path d="M26 112 C22 94 32 90 28 76 C38 86 38 100 34 112Z"/><path d="M94 112 C98 94 88 90 92 76 C82 86 82 100 86 112Z"/></g>';
    s += '<path d="M60 8 C84 8 98 28 96 56 C96 72 90 80 84 84 L84 96 L36 96 L36 84 C30 80 24 72 24 56 C22 28 36 8 60 8Z" fill="' + c.hood + '" stroke="' + OUT + '" stroke-width="1.6"/>';
    s += '<path d="M60 22 C78 22 88 38 86 58 C86 70 80 78 74 82 L74 94 L46 94 L46 82 C40 76 34 70 34 58 C32 38 42 22 60 22Z" fill="' + bone + '" stroke="' + OUT + '" stroke-width="1.4"/>';
    s += '<ellipse cx="47" cy="58" rx="9" ry="10" fill="#0a0c10"/><ellipse cx="73" cy="58" rx="9" ry="10" fill="#0a0c10"/>' + glowEye(47, 59, 3.2, c.glow) + glowEye(73, 59, 3.2, c.glow);
    s += '<path d="M60 68 L55 78 L65 78Z" fill="#0a0c10"/><path d="M44 86 L76 86 L76 94 L44 94Z" fill="#cfc8b0" stroke="' + OUT + '"/><path d="M50 86 L50 94M56 86 L56 94M62 86 L62 94M68 86 L68 94" stroke="#0a0c10" stroke-width="1.4"/>';
    s += '<path d="M42 34 L48 44M78 30 L72 42" stroke="#0a0c10" stroke-width="1.2" opacity="0.6"/>';
    if (lich) s += '<path d="M34 24 L38 6 L48 18 L60 0 L72 18 L82 6 L86 24 Q60 16 34 24Z" fill="#c9a247" stroke="' + OUT + '" stroke-width="1.4"/><circle cx="60" cy="14" r="3.4" fill="' + c.glow + '"/><circle cx="44" cy="18" r="2" fill="' + c.glow + '"/><circle cx="76" cy="18" r="2" fill="' + c.glow + '"/>';
    if (ember) s += '<g fill="' + c.glow + '" opacity="0.8"><circle cx="22" cy="40" r="2"/><circle cx="100" cy="30" r="2.4"/><circle cx="14" cy="68" r="1.6"/><circle cx="108" cy="64" r="1.8"/></g>';
    return s;
  }

  function banshee(c, faceless) {
    let s = '<path d="M0 140 C10 112 26 104 46 100 L74 100 C94 104 110 112 120 140Z" fill="' + artShade(c.sk, -0.12) + '" opacity="0.8"/>';
    s += '<g fill="' + artShade(c.sk, -0.1) + '" opacity="0.8"><path d="M30 40 C4 40 -4 70 8 96 C4 74 18 62 32 66Z"/><path d="M90 40 C116 40 124 70 112 96 C116 74 102 62 88 66Z"/><path d="M36 20 C20 4 8 6 2 14 C16 14 24 22 34 34Z"/><path d="M84 20 C100 4 112 6 118 14 C104 14 96 22 86 34Z"/></g>';
    if (faceless) {
      s += '<path d="M60 8 C84 8 98 30 96 60 C96 80 104 94 112 108 C90 100 76 100 60 100 C44 100 30 100 8 108 C16 94 24 80 24 60 C22 30 36 8 60 8Z" fill="#2a2c3a" stroke="' + OUT + '" stroke-width="1.6"/><path d="M34 54 C34 38 46 28 60 28 C74 28 86 38 86 54 L86 78 C80 90 70 94 60 94 C50 94 40 90 34 78Z" fill="' + artShade(c.sk, 0.1) + '"/>';
      s += '<path d="M60 32 L60 90" stroke="' + c.glow + '" stroke-width="2.4" opacity="0.9"/><path d="M60 32 L60 90" stroke="#fff" stroke-width="0.8"/><circle cx="60" cy="60" r="9" fill="' + c.glow + '" opacity="0.18"/>';
    } else {
      s += '<path d="M60 20 C80 20 90 38 88 58 C86 78 76 92 60 94 C44 92 34 78 32 58 C30 38 40 20 60 20Z" fill="' + c.sk + '" stroke="' + artShade(c.sk, -0.4) + '" stroke-width="1.2"/>';
      s += '<ellipse cx="47" cy="54" rx="7" ry="9" fill="#0c1220"/><ellipse cx="73" cy="54" rx="7" ry="9" fill="#0c1220"/>' + glowEye(47, 56, 2.6, c.glow) + glowEye(73, 56, 2.6, c.glow);
      s += '<path d="M40 40 Q47 34 54 42M80 40 Q73 34 66 42" stroke="#1a2236" stroke-width="2" fill="none"/>';
      s += '<ellipse cx="60" cy="78" rx="8" ry="11" fill="#0a0e1a"/><path d="M54 70 L66 70" stroke="#e8f0f8" stroke-width="2.4"/><path d="M50 60 Q48 70 50 80M70 60 Q72 70 70 80" stroke="' + c.glow + '" stroke-width="1" fill="none" opacity="0.5"/>';
    }
    return s;
  }

  function spectre(c) {
    let s = '<g opacity="0.9"><path d="M60 6 C86 6 102 28 100 62 C100 84 110 104 118 140 L100 128 L88 140 L74 126 L60 140 L46 126 L32 140 L20 128 L2 140 C10 104 20 84 20 62 C18 28 34 6 60 6Z" fill="' + artShade(c.sk, -0.15) + '" stroke="' + c.glow + '" stroke-width="1.2" opacity="0.85"/>';
    s += '<path d="M34 52 C34 36 46 26 60 26 C74 26 86 36 86 52 L86 74 C80 86 70 92 60 92 C50 92 40 86 34 74Z" fill="#050810"/></g>';
    s += '<path d="M40 54 Q47 44 56 56 Q47 62 40 54ZM80 54 Q73 44 64 56 Q73 62 80 54Z" fill="' + c.glow + '"/><circle cx="48" cy="55" r="9" fill="' + c.glow + '" opacity="0.2"/><circle cx="72" cy="55" r="9" fill="' + c.glow + '" opacity="0.2"/>';
    s += '<path d="M48 78 Q60 86 72 78" stroke="' + c.glow + '" stroke-width="1.6" fill="none" opacity="0.6"/>';
    s += '<g fill="none" stroke="' + c.glow + '" stroke-width="1.4" opacity="0.55"><path d="M10 100 C0 84 14 74 6 58M110 100 C120 84 106 74 114 58M30 120 C24 108 34 100 28 88M90 120 C96 108 86 100 92 88"/></g>';
    return s;
  }

  function blood(c) {
    let s = shoulders(c, true) + skinGrad(c);
    s += '<path d="M40 112 L64 140M80 108 L100 140" stroke="#2a1008" stroke-width="5"/><path d="M46 84 L46 106 Q60 114 74 106 L74 84Z" fill="' + c.dk + '"/>';
    s += '<path d="M60 20 C84 20 94 40 92 58 C92 78 82 94 60 96 C38 94 28 78 28 58 C26 40 36 20 60 20Z" ' + fillSk(c) + "/>";
    s += '<path d="M34 40 L24 10 L44 32ZM46 30 L44 2 L58 26ZM62 26 L68 -2 L74 28ZM76 32 L94 6 L86 40Z" fill="#1a0a0e" stroke="' + OUT + '"/>';
    s += '<path d="M34 54 Q46 46 56 56 L44 60Z" fill="#12141a"/>' + mirror('<path d="M34 54 Q46 46 56 56 L44 60Z" fill="#12141a"/>') + glowEye(46, 56, 2.2, c.glow) + glowEye(74, 56, 2.2, c.glow);
    s += '<path d="M60 56 L60 70M52 76 Q60 80 68 76" stroke="' + artShade(c.sk, -0.5) + '" stroke-width="2" fill="none"/>';
    s += '<path d="M40 80 Q60 96 80 80 L76 92 Q60 102 44 92Z" fill="#2a0a10" stroke="' + OUT + '"/><path d="M46 83 L48 96 L52 85ZM68 85 L72 96 L74 83Z" fill="#f4eee0" stroke="' + OUT + '"/>';
    s += '<path d="M36 46 L40 76M84 46 L80 76" stroke="#5a0a10" stroke-width="2.6" stroke-linecap="round"/><path d="M48 96 q-2 8 0 14M72 96 q2 8 0 14" stroke="#b3202a" stroke-width="2.4" fill="none"/>';
    return s;
  }

  function frost(c) {
    let s = shoulders(c, false);
    s += '<path d="M10 112 L2 80 L22 100ZM110 112 L118 80 L98 100ZM26 100 L20 62 L40 92ZM94 100 L100 62 L80 92Z" fill="' + artShade(c.sk, 0.2) + '" stroke="' + OUT + '"/>' + skinGrad(c);
    s += '<path d="M60 22 C84 22 94 42 92 60 C90 80 80 96 60 98 C40 96 30 80 28 60 C26 42 36 22 60 22Z" ' + fillSk(c) + "/>";
    s += '<path d="M34 38 L30 12 L44 28 L52 4 L60 24 L68 4 L76 28 L90 12 L86 38 Q60 26 34 38Z" fill="' + artShade(c.sk, 0.3) + '" stroke="' + OUT + '"/>';
    s += '<path d="M36 52 Q48 46 56 56 L42 60Z" fill="#0c1a28"/>' + mirror('<path d="M36 52 Q48 46 56 56 L42 60Z" fill="#0c1a28"/>') + glowEye(47, 56, 2.4, c.glow) + glowEye(73, 56, 2.4, c.glow);
    s += '<path d="M34 78 Q60 100 86 78 L84 98 L76 124 L70 100 L60 128 L50 100 L44 124 L36 98Z" fill="#eaf8ff" stroke="' + OUT + '"/><path d="M48 80 Q60 86 72 80" stroke="#10121a" stroke-width="2.4" fill="none"/>';
    s += '<g fill="#fff" opacity="0.75"><circle cx="16" cy="36" r="1.6"/><circle cx="104" cy="44" r="1.4"/><circle cx="22" cy="86" r="1.2"/><circle cx="100" cy="94" r="1.6"/></g>';
    return s;
  }

  function witch(c) {
    let s = '<path d="M0 140 C8 114 26 104 46 100 L74 100 C94 104 112 114 120 140Z" fill="#2a1f36" stroke="' + OUT + '"/>' + skinGrad(c);
    s += '<g fill="#cfd8d0" opacity="0.5"><path d="M16 112 C6 96 18 80 10 62C26 74 30 96 24 112Z"/><path d="M104 112 C114 96 102 80 110 62C94 74 90 96 96 112Z"/></g>';
    s += '<path d="M60 26 C80 26 90 44 88 62 C86 82 76 94 60 96 C44 94 34 82 32 62 C30 44 40 26 60 26Z" ' + fillSk(c) + "/>";
    s += '<path d="M26 38 Q60 22 94 38 Q60 46 26 38Z" fill="#241a30" stroke="' + OUT + '" stroke-width="1.4"/><path d="M40 34 C48 24 54 12 60 -4 C66 -4 70 14 80 34Z" fill="#2e2240" stroke="' + OUT + '" stroke-width="1.4"/><path d="M40 32 Q60 40 80 32" stroke="' + c.glow + '" stroke-width="2.6" fill="none"/>';
    s += '<ellipse cx="47" cy="56" rx="6" ry="4.6" fill="#f4f0d8" stroke="' + OUT + '"/>' + glowEye(47, 56, 2.4, c.glow) + '<ellipse cx="73" cy="56" rx="6" ry="4.6" fill="#f4f0d8" stroke="' + OUT + '"/>' + glowEye(73, 56, 2.4, c.glow);
    s += '<path d="M60 56 C56 70 54 78 64 80 C62 74 64 68 62 60Z" ' + fillSk(c) + '/><circle cx="58" cy="76" r="2" fill="#4a3a28"/>';
    s += '<path d="M46 86 Q60 92 74 84" stroke="#10121a" stroke-width="2.6" fill="none"/><path d="M52 88 L54 93 L56 89Z" fill="#efe6cc"/>';
    s += '<path d="M36 46 Q44 40 54 46M84 46 Q76 40 66 46" stroke="#1a1a22" stroke-width="2.4" fill="none"/>';
    return s;
  }

  function ghostKnight(c) {
    let s = '<path d="M0 140 C10 112 26 104 46 100 L74 100 C94 104 110 112 120 140Z" fill="' + c.sk + '" opacity="0.7"/>';
    s += '<path d="M30 140 L40 104M90 140 L80 104" stroke="' + c.glow + '" stroke-width="2" stroke-dasharray="3 3" opacity="0.8"/><circle cx="34" cy="126" r="5" fill="none" stroke="' + c.glow + '" stroke-width="1.6"/><circle cx="86" cy="126" r="5" fill="none" stroke="' + c.glow + '" stroke-width="1.6"/>';
    s += '<g opacity="0.88"><path d="M32 66 C28 30 42 16 60 16 C78 16 92 30 88 66 L86 88 L76 96 L60 100 L44 96 L34 88Z" fill="' + artShade(c.sk, -0.25) + '" stroke="' + c.glow + '" stroke-width="1.4"/><path d="M34 54 L86 54 L84 66 L36 66Z" fill="#05070c"/>' + glowEye(48, 60, 3.6, c.glow) + glowEye(72, 60, 3.6, c.glow) + '<path d="M60 18 L60 54M60 66 L60 100" stroke="' + c.glow + '" stroke-width="1.2" opacity="0.6"/></g>';
    s += '<path d="M38 20 C30 6 40 -2 50 4M82 20 C90 6 80 -2 70 4" stroke="' + c.glow + '" stroke-width="2.4" fill="none" opacity="0.8"/>';
    return s;
  }

  /* ---------- Fond et dispatch ---------- */
  function background(mood, rng, uid, th) {
    const [g, d] = MOODS[mood];
    let s = '<defs><radialGradient id="eb-' + uid + '" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="' + artMix(g, d, 0.55) + '"/><stop offset="0.6" stop-color="' + artMix(g, d, 0.88) + '"/><stop offset="1" stop-color="' + d + '"/></radialGradient>' +
      '<radialGradient id="ev-' + uid + '" cx="50%" cy="45%" r="75%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs>';
    s += '<rect width="120" height="140" fill="url(#eb-' + uid + ')"/>';
    const n = 9;
    s += '<g fill="' + g + '">';
    for (let i = 0; i < n; i++) {
      const x = 4 + Math.floor(rng() * 112), y = 6 + Math.floor(rng() * 126);
      if (mood === "frost") s += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.8 + rng() * 1.4).toFixed(1) + '" opacity="0.5"/>';
      else if (mood === "blood") s += '<path d="M' + x + " " + y + " q-2 5 0 7 q2 -2 0 -7Z\" opacity=\"0.55\"/>";
      else s += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.7 + rng() * 1.5).toFixed(1) + '" opacity="' + (0.25 + rng() * 0.45).toFixed(2) + '"/>';
    }
    s += "</g>";
    return s;
  }

  function kindOf(type, name) {
    const w = artWords(name || "");
    const table = [
      [/echo du premier dragon/, "ghostDragon"], [/c(oe|\u0153)ur du dragon/, "dragonHeart"], [/dragon/, "dragon"], [/meute/, "wolf"], [/basilic/, "basilisk"],
      [/gortak/, "warlord"], [/gobelin/, "goblin"], [/sorciere/, "witch"], [/liche/, "lich"], [/ombre du serment/, "ghostKnight"], [/triade/, "triad"],
      [/urne/, "urns"], [/nomade sans visage/, "faceless"], [/pretre des braises/, "emberPriest"], [/chevalier de cendres/, "emberCaptain"],
      [/chevalier dech/, "rustCaptain"], [/fantassin/, "Fantassin"], [/necromant/, "Nécromant"], [/colosse de pierre|golem|gardien de la trempe/, "golem"], [/colosse de givre/, "Colosse de givre"],
      [/commandant du feu/, "emberCaptain"], [/spectre/, "spectre"], [/banshee/, "Banshee"], [/sanguinaire/, "Sanguinaire"],
    ];
    for (const [re, kind] of table) if (re.test(w)) return kind;
    return TYPE_SKIN[type] ? type : "Brute";
  }

  function markup(type, name) {
    const typeKey = TYPE_SKIN[type] ? type : "Brute";
    const seed = "enemy-" + String(type || "monstre") + "-" + String(name || type || "ennemi");
    const rng = artRng(seed);
    const uid = artId(seed);
    const kind = kindOf(typeKey, name);
    // Archétype servant de base de couleurs (certaines formes sur mesure en empruntent un).
    const base = { ghostDragon: "Banshee", dragonHeart: "Sanguinaire", dragon: "Sanguinaire", wolf: "Assassin", basilisk: "Brute", warlord: "Brute", goblin: "Brute", witch: "Brute", lich: "Nécromant", ghostKnight: "Banshee", spectre: "Banshee", triad: "Fantassin", urns: "Sorcier", faceless: "Banshee", emberPriest: "Nécromant", emberCaptain: "Capitaine", rustCaptain: "Capitaine", golem: "Golem", urn: "Sorcier" }[kind] || kind;
    const skins = TYPE_SKIN[base] || TYPE_SKIN.Brute;
    let sk = skins[Math.floor(rng() * skins.length)];
    sk = artMix(sk, artPick(rng, ["#ff9a6a", "#6aa8ff", "#9aff8a", "#d08aff", "#ffe08a"]), 0.06 + rng() * 0.12);
    let glow = TYPE_GLOW[base] || "#ffd24a";
    let mood = TYPE_MOOD[base] || "ember";
    if (kind === "dragon" || kind === "dragonHeart") { sk = artMix("#7a2f22", sk, 0.2); glow = "#ffb347"; mood = "ember"; }
    if (kind === "ghostDragon") { sk = "#9fc8ff"; glow = "#e8f4ff"; mood = "arcane"; }
    if (kind === "goblin") { sk = artMix("#6fa05a", sk, 0.3); glow = "#ffe14a"; mood = "marsh"; }
    if (kind === "basilisk") { sk = artMix("#4f8a5a", sk, 0.2); glow = "#ffe14a"; mood = "marsh"; }
    if (kind === "witch") { sk = artMix("#6fa87a", sk, 0.2); glow = "#b6ff6a"; mood = "marsh"; }
    if (kind === "wolf") { glow = "#ff5a5a"; mood = "night"; }
    if (kind === "emberPriest" || kind === "emberCaptain") { glow = "#ff7a3c"; mood = "ember"; }
    if (kind === "lich") { glow = "#6ad8ff"; mood = "arcane"; }
    if (kind === "ghostKnight") { glow = "#8aa8ff"; mood = "night"; }
    if (kind === "urns") { glow = "#9affc8"; mood = "marsh"; }
    if (kind === "Banshee" && /marais/.test(artWords(name))) mood = "marsh";
    const c = { sk, dk: artShade(sk, -0.5), lt: artShade(sk, 0.2), glow, hood: "#1c2420", uid, v: [rng(), rng(), rng(), rng()] };
    if (kind === "lich" || kind === "emberPriest" || kind === "Nécromant") c.hood = kind === "emberPriest" ? "#2a1612" : kind === "lich" ? "#141a2e" : "#17201c";
    const th = {};
    let body;
    switch (kind) {
      case "Brute": body = orc(c, false); break;
      case "warlord": body = orc(c, true); break;
      case "goblin": body = goblin(c); break;
      case "wolf": body = wolf(c); break;
      case "dragon": body = dragon(c, false, false); break;
      case "dragonHeart": body = dragon(c, false, true); break;
      case "ghostDragon": body = dragon(c, true, false); break;
      case "basilisk": body = basilisk(c); break;
      case "Assassin": body = assassin(c); break;
      case "Sorcier": body = sorcerer(c, false); break;
      case "urns": body = sorcerer(c, true); break;
      case "Capitaine": body = captain(c, ""); break;
      case "emberCaptain": body = captain(c, "ember"); break;
      case "rustCaptain": body = captain(c, "rust"); break;
      case "Golem": case "golem": body = golem(c, kind === "Golem" ? "" : ""); break;
      case "Oracle": body = oracle(c); break;
      case "Muraille": body = wall(c); break;
      case "Invocateur": body = summoner(c); break;
      case "Fantassin": body = soldier(c, false); break;
      case "triad": body = soldier(c, true); break;
      case "Nécromant": body = skull(c, false, false); break;
      case "emberPriest": body = skull(c, false, true); break;
      case "lich": body = skull(c, true, false); break;
      case "Banshee": body = banshee(c, false); break;
      case "spectre": body = spectre(c); break;
      case "faceless": body = banshee(c, true); break;
      case "ghostKnight": body = ghostKnight(c); break;
      case "Sanguinaire": body = blood(c); break;
      case "Colosse de givre": body = frost(c); break;
      case "witch": body = witch(c); break;
      default: body = orc(c, false);
    }
    let svg = '<svg class="portrait-art enemy-art" data-portrait-id="' + uid + '" viewBox="0 0 120 140" role="img" aria-label="Portrait de ' + portraitEscape(name || type) + '" xmlns="http://www.w3.org/2000/svg">';
    svg += background(mood, rng, uid, th) + body;
    svg += '<rect width="120" height="140" fill="url(#ev-' + uid + ')"/></svg>';
    return svg;
  }

  return { markup, kindOf };
})();

function enemyPortraitMarkup(type, name) {
  return EnemyArt.markup(type, name);
}
