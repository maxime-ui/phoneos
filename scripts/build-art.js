#!/usr/bin/env node
/* Régénère les feuilles de sprites SVG à partir des générateurs d'images du jeu :
 *   assets/asteria/heroes/roster.svg      un <symbol id="hero-<id>"> par héros
 *   assets/asteria/enemies/bestiary.svg   un <symbol> par ennemi nommé, boss et archétype
 * Les dessins sont ceux que le jeu affiche (js/art/*.js) : il n'y a qu'une seule source.
 *
 *   node scripts/build-art.js           écrit les fichiers
 *   node scripts/build-art.js --check   échoue si les fichiers ne sont plus à jour
 *                                       (utilisé par `npm run check`) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const SOURCES = [
  "js/data/config.js", "js/data/enemies.js", "js/data/units.js", "js/data/story.js",
  "js/asteria/helpers.js", "js/art/kit.js", "js/art/hero-portraits.js", "js/art/enemy-portraits.js",
];

// Exécute les scripts du jeu dans un contexte isolé (sans navigateur) et en extrait les dessins.
const code = SOURCES.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n;\n") + `
;(function () {
  const inner = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\\/svg>$/, "");
  const sheet = (symbols) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140">' + symbols + "</svg>\\n";
  const heroes = UNITS.map((u) => '<symbol id="hero-' + u.id + '" viewBox="0 0 120 140">' + inner(heroPortraitMarkup(u.id)) + "</symbol>").join("");
  const seen = new Set();
  const list = [];
  const add = (prefix, type, name) => { const id = prefix + artId(name); if (!seen.has(id)) { seen.add(id); list.push([id, type, name]); } };
  ENEMY_NAMES.forEach((n) => add("enemy-", "Brute", n));
  STORY.forEach((c) => c.events.forEach((e) => { if (e.boss) add("enemy-", e.boss.type, e.boss.name); }));
  RAID_PHASES.forEach((r) => add("enemy-", r.type, r.name));
  Object.keys(ENEMY_TYPES).forEach((t) => add("enemy-type-", t, t));
  const enemies = list.map(([id, type, name]) => '<symbol id="' + id + '" viewBox="0 0 120 140">' + inner(enemyPortraitMarkup(type, name)) + "</symbol>").join("");
  return { roster: sheet(heroes), bestiary: sheet(enemies) };
})()`;
const out = vm.runInNewContext(code, { console }, { filename: "art-sources" });

const targets = [
  ["assets/asteria/heroes/roster.svg", out.roster],
  ["assets/asteria/enemies/bestiary.svg", out.bestiary],
];

if (process.argv.includes("--check")) {
  const stale = targets.filter(([file, content]) => !fs.existsSync(path.join(root, file)) || fs.readFileSync(path.join(root, file), "utf8") !== content).map(([file]) => file);
  if (stale.length) {
    console.error("Feuilles de sprites périmées : " + stale.join(", ") + "\nLes dessins du jeu ont changé : lancez `npm run build:art`.");
    process.exit(1);
  }
  console.log("Feuilles de sprites à jour (" + targets.length + " fichiers).");
} else {
  targets.forEach(([file, content]) => {
    fs.writeFileSync(path.join(root, file), content);
    console.log("écrit : " + file + " (" + Math.round(content.length / 1024) + " Ko)");
  });
}
