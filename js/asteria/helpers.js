/* Astéria — Utilitaires purs : difficulté, matériaux de classe, hachage, classement de raid, accès aux héros */
"use strict";

// Échappe une valeur avant de l'insérer dans du HTML (texte ou attribut entre guillemets).
// À appliquer à toute chaîne interpolée dans un innerHTML : noms, libellés, textes de données
// ou de sauvegarde. Les nombres n'ont pas besoin d'être échappés.
function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function diffUnlockedSt(st, key) {
  const cleared = (st && Array.isArray(st.cleared)) ? st.cleared : [];
  const i = DIFF_ORDER.indexOf(key);
  if (i <= 0) return true;
  return DIFF_ORDER.slice(0, i).every((dk) => cleared.includes(dk));
}

function matKeyOf(cls) { return "mat_" + cls; }

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h;
}

function raidRwOf(rank) {
  return rank === 1 ? 60 : rank <= 3 ? 40 : 20;
}

function raidLeaderboard(week, cleared) {
  const entries = [];
  const used = {};
  for (let i = 0; i < 7; i++) {
    const v = hashStr(week + "#" + i);
    let ni = v % RAID_BOTS.length;
    let guard = 0;
    while (used[ni] && guard < RAID_BOTS.length) { ni = (ni + 1) % RAID_BOTS.length; guard++; }
    used[ni] = true;
    entries.push({ name: RAID_BOTS[ni], score: 1500 + (Math.floor(v / 13) % 11500) });
  }
  const mine = (cleared >= 1 ? 1500 : 0) + (cleared >= 2 ? 2500 : 0) + (cleared >= 3 ? 4000 : 0);
  entries.push({ name: "Vous", score: mine, you: true });
  entries.sort((a, b) => b.score - a.score);
  const rank = entries.findIndex((e) => e.you) + 1;
  return { entries, rank, myScore: mine };
}

const byId = (id) => UNITS.find((u) => u.id === id);

function artSlug(value) { return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

// Mini-bannière SVG de la salle des trophées et du Mode Histoire (dim = verrouillée).
function bannerSvg(color, dim) {
  return '<svg class="mini-banner" viewBox="0 0 40 56" preserveAspectRatio="xMidYMid meet">' +
    '<path d="M6 2 H34 V44 L20 34 L6 44 Z" fill="' + color + '" opacity="' + (dim ? "0.28" : "1") + '"/>' +
    '<path d="M6 2 H34 V44 L20 34 L6 44 Z" fill="none" stroke="#0e1322"/>' +
    '<rect x="6" y="8" width="28" height="3" fill="#e3b23c" opacity="' + (dim ? "0.15" : "0.85") + '"/>' +
    '<circle cx="20" cy="20" r="5.5" fill="#e3b23c" opacity="' + (dim ? "0.15" : "0.9") + '"/>' +
    '</svg>';
}
