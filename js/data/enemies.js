/* Astéria — Données des ennemis : noms, affinités, archétypes, phases de raid */
"use strict";

const ENEMY_NAMES = ["Gobelin ancien", "Chevalier déchu", "Dragon des cendres", "Spectre des marais", "Colosse de pierre", "Sorcière du brouillard", "Basilic", "Seigneur liche", "Fantassin d'élite", "Nécromant errant", "Banshee des marais", "Sanguinaire du brasier", "Colosse de givre", "Ombre du serment"];

const ENEMY_AFFINITY = {
  "Brute": "terre", "Assassin": "vent", "Sorcier": "feu",
  "Capitaine": "foudre", "Golem": "terre", "Oracle": "eau",
  "Muraille": "terre", "Invocateur": "arcane", "Fantassin": "foudre",
  "Nécromant": "nature", "Banshee": "eau", "Sanguinaire": "feu",
  "Colosse de givre": "eau",
};

const ENEMY_TYPES = {
  "Brute": { desc: "Frappe fort le membre le plus blessé" },
  "Assassin": { desc: "Traque l'attaquant le plus dangereux, critiques fréquents" },
  "Sorcier": { desc: "Brûle toute l'équipe à chaque tour" },
  "Capitaine": { desc: "Se renforce de 4 % à chacun de ses tours" },
  "Golem": { desc: "Carapace : subit 20 % de dégâts en moins, frappe plus lentement" },
  "Oracle": { desc: "Prie à chaque tour : régénère 4 % de ses PV max" },
  "Muraille": { desc: "Bastion : subit 10 % de dégâts en moins" },
  "Invocateur": { desc: "Rituel : appelle une ombre qui frappe une seconde fois" },
  "Fantassin": { desc: "Rythme de fer : frappe deux fois, mais plus légèrement" },
  "Nécromant": { desc: "Juste funeste : se soigne 3 % de ses PV max puis frappe" },
  "Banshee": { desc: "Hurlement : draine 12 % de la jauge d'Ultime de l'équipe" },
  "Sanguinaire": { desc: "Soif de sang : frappe très fort les membres les plus blessés" },
  "Colosse de givre": { desc: "Carapace de givre : subit 15 % de dégâts en moins" },
};

const RAID_PHASES = [
  { name: "Gardien de la trempe", type: "Golem", hp: 66000, atk: 2730, elite: { id: "massue", name: "Massue écrasante", desc: "+6 % d'ATK à chacun de ses tours" } },
  { name: "Commandant du feu", type: "Capitaine", hp: 100000, atk: 3360, elite: { id: "siphon", name: "Siphon d'âmes", desc: "se soigne de la moitié des dégâts infligés" } },
  { name: "Cœur du dragon", type: "Sorcier", hp: 155000, atk: 3990, elite: { id: "souffle", name: "Souffle de cendres", desc: "brûle toute l'équipe (3 % PV max) à chaque tour" } },
];
