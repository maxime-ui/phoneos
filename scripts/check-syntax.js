#!/usr/bin/env node
/* Contrôles statiques sans dépendance :
 *   1. chaque fichier .js de js/, test/ et scripts/ passe `node --check` ;
 *   2. chaque <script src> de index.html pointe vers un fichier existant ;
 *   3. chaque fichier de js/ est bien chargé par index.html (détecte un module oublié).
 * La liste des fichiers est découverte automatiquement : ajouter un module ne demande
 * aucune modification de ce script. */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const problems = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(full);
    return entry.name.endsWith(".js") ? [full] : [];
  });
}
const rel = (file) => path.relative(root, file).split(path.sep).join("/");

const sources = ["js", "test", "scripts"].flatMap((d) => (fs.existsSync(path.join(root, d)) ? walk(path.join(root, d)) : []));
sources.forEach((file) => {
  const r = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (r.status !== 0) problems.push("Erreur de syntaxe dans " + rel(file) + "\n" + r.stderr.trim());
});

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const loaded = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
loaded.forEach((src) => { if (!fs.existsSync(path.join(root, src))) problems.push("index.html référence un fichier absent : " + src); });
const dupes = loaded.filter((src, i) => loaded.indexOf(src) !== i);
dupes.forEach((src) => problems.push("index.html charge deux fois : " + src));
sources.map(rel).filter((f) => f.startsWith("js/") && !loaded.includes(f))
  .forEach((f) => problems.push("Fichier non chargé par index.html (module oublié ?) : " + f));

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Syntaxe OK : " + sources.length + " fichiers, " + loaded.length + " scripts chargés par index.html.");
