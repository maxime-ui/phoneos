/* Chargeur partagé des tests : lit index.html, puis inline chaque <script src> dans
 * l'ordre où il y apparaît. Ajouter un module au jeu ne demande donc aucune modification
 * des tests (il suffit de déclarer le <script> dans index.html). */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");

function readText(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

// Liste des scripts déclarés dans index.html (ordre d'exécution du navigateur).
function scriptList(html) {
  return [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
}

// Retourne le HTML complet avec tous les scripts inlinés.
// `preamble` : code JS exécuté avant le premier script du jeu (ex. sauvegarde de départ).
function buildHtml(preamble) {
  let html = readText("index.html");
  const files = scriptList(html);
  let first = true;
  files.forEach((file) => {
    const code = readText(file).replace(/<\/script>/g, "<\\/script>");
    const tag = '<script src="' + file + '"></script>';
    // Fonction de remplacement : évite l'interprétation des motifs $& / $' dans le code.
    html = html.replace(tag, () => {
      const pre = first && preamble ? "<script>" + preamble.replace(/<\/script>/g, "<\\/script>") + "</script>\n" : "";
      first = false;
      return pre + "<script>" + code + "</script>";
    });
  });
  return html;
}

// Identifiants des héros, lus dans la table de données js/data/units.js.
function unitIds() {
  const block = readText("js/data/units.js").match(/UNITS\s*=\s*\[([\s\S]*?)\n\];/);
  if (!block) throw new Error("Table UNITS introuvable dans js/data/units.js");
  return [...block[1].matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]);
}

module.exports = { root, readText, scriptList, buildHtml, unitIds };
