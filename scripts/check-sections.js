#!/usr/bin/env node
/* Contrôle du contrat entre les modules d'Astéria (voir js/asteria/context.js).
 *
 * Les modules échangent via un contexte partagé `A`. Comme ils ne se voient pas à la
 * compilation, ce script vérifie statiquement que :
 *   1. tout `A.nom` lu ou appelé est bien publié par un module (Object.assign(A, {...}),
 *      affectation `A.nom = ...`) ou fourni par le point d'entrée (`const A = { body }`) ;
 *   2. toute constante déstructurée en tête de module (`const { x } = A;`) est publiée par
 *      un module chargé AVANT, dans l'ordre des <script> de index.html (elle est lue à
 *      l'installation, contrairement aux fonctions qui sont lues à l'appel) ;
 *   3. aucune fonction/constante n'est publiée par deux modules à la fois (les variables d'état
 *      partagées comme A.battle sont, elles, légitimement réassignées par plusieurs modules).
 * Les noms publiés mais jamais utilisés sont signalés (information, sans échec). */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const loaded = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const sectionFiles = loaded.filter((f) => f.startsWith("js/asteria/"));
const entryFile = "js/apps/asteria.js";
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
// Retire les commentaires pour ne pas compter les exemples de la documentation.
const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

const problems = [];
const provided = new Map();           // nom -> premier fichier (dans l'ordre de chargement) qui le publie
const exported = new Map();           // nom -> fichier (publication par Object.assign uniquement)
const publish = (name, file) => { if (!provided.has(name)) provided.set(name, file); };
const exportName = (name, file) => {
  if (exported.has(name) && exported.get(name) !== file) problems.push("« " + name + " » est publié par deux modules : " + exported.get(name) + " et " + file);
  exported.set(name, file);
  publish(name, file);
};

const entry = strip(read(entryFile));
const base = entry.match(/const A = \{([^}]*)\}/);
if (base) base[1].split(",").map((s) => s.trim()).filter(Boolean).forEach((n) => publish(n, entryFile));

const used = new Map();               // nom -> Set(fichiers) (accès A.nom)
const destructured = [];              // { name, file }
sectionFiles.concat([entryFile]).forEach((file) => {
  const src = strip(read(file));
  for (const m of src.matchAll(/Object\.assign\(A,\s*\{([^}]*)\}\)/g)) {
    m[1].split(",").map((s) => s.trim()).filter(Boolean).forEach((n) => exportName(n, file));
  }
  for (const m of src.matchAll(/\bA\.(\w+)\s*=(?!=)/g)) publish(m[1], file);
  for (const m of src.matchAll(/\bA\.(\w+)/g)) {
    if (!used.has(m[1])) used.set(m[1], new Set());
    used.get(m[1]).add(file);
  }
  for (const m of src.matchAll(/const \{([^}]*)\} = A;/g)) {
    m[1].split(",").map((s) => s.trim()).filter(Boolean).forEach((n) => destructured.push({ name: n, file }));
  }
});

used.forEach((files, name) => {
  if (!provided.has(name)) problems.push("A." + name + " est utilisé (" + [...files].join(", ") + ") mais n'est publié par aucun module");
});
destructured.forEach(({ name, file }) => {
  const from = provided.get(name);
  if (!from) { problems.push("« " + name + " » est déstructuré dans " + file + " mais n'est publié par aucun module"); return; }
  // Les noms fournis par le point d'entrée existent avant l'installation de toute section.
  if (from !== entryFile && loaded.indexOf(from) >= loaded.indexOf(file)) problems.push("« " + name + " » est lu à l'installation dans " + file + " mais publié par " + from + ", chargé après ou au même endroit");
});

const readNames = new Set([...used.keys(), ...destructured.map((d) => d.name)]);
const unused = [...provided.keys()].filter((n) => !readNames.has(n));

if (unused.length) console.log("Information — publiés mais jamais lus : " + unused.join(", "));
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("Contrat des sections OK : " + provided.size + " noms publiés, " + used.size + " accès A.x, " + destructured.length + " déstructurations.");
