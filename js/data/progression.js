/* Astéria — Données de progression : butin, évolutions, récompenses, classement de raid */
"use strict";

const COLLECTION_REWARDS = [
  { pct: 25, quartz: 50 },
  { pct: 50, quartz: 100 },
  { pct: 75, quartz: 200 },
  { pct: 100, quartz: 500 },
];

const LOOT = {
  eclat: { name: "Éclat d'acier", color: "#8f9bb3" },
  coeur: { name: "Cœur de braise", color: "#ff8c5a" },
  larme: { name: "Larme de la nuit", color: "#4f9eff" },
  couronne: { name: "Couronne d'aube", color: "#e3b23c" },
  sceau: { name: "Sceau du dragon", color: "#d33b2f" },
  elixir: { name: "Élixir de raid", color: "#3bd4c4" },
  poussiere: { name: "Poussière de relique", color: "#b48ce0" },
  cristal: { name: "Cristal de relique", color: "#7de0e8" },
  "mat_Chevalier": { name: "Insigne de Chevalier", color: "#c8cfe0" },
  "mat_Berserker": { name: "Croc de Berserker", color: "#d46a2f" },
  "mat_Mage": { name: "Rune de Mage", color: "#6b8ce3" },
  "mat_Archer": { name: "Plume d'Archer", color: "#7ee08c" },
  "mat_Rôdeur": { name: "Fleur de Rôdeur", color: "#3ba75c" },
  "mat_Héros": { name: "Étoile du Héros", color: "#e3b23c" },
  "mat_Soigneur": { name: "Baume de Soigneur", color: "#3bd4a0" },
  "mat_Défenseur": { name: "Rivet de Défenseur", color: "#9fb0c8" },
  "mat_Tueur": { name: "Lame du Tueur", color: "#d33b6f" },
};

const RECYCLE_GAIN = { 1: 2, 2: 4, 3: 8 };

const RAID_BOTS = [
  "Sombrevel", "Ironhelm", "Vespera", "Morvane", "Talliasha", "Grondor", "Ombrelys",
  "Arkhanor", "Freyla", "Zarkan", "Mistheal", "Noldrax",
];

const EVO_REQ = {
  1: [{ eclat: 8 }, { eclat: 12, larme: 5 }, { larme: 5, sceau: 2 }],
  2: [{ eclat: 12, coeur: 6 }, { larme: 8, couronne: 3 }, { larme: 4, sceau: 3 }],
  3: [{ eclat: 20, coeur: 10 }, { larme: 12, couronne: 6 }, { sceau: 5 }],
};

const EVO4_REQ = { 1: 3, 2: 4, 3: 5 };

const EVO2 = {
  Chevalier: { fx: { hp: 8 }, label: "PV max +8 %" },
  Berserker: { fx: { crit: 8 }, label: "Critique +8 %" },
  Mage: { fx: { teamAtk: 5 }, label: "ATK d'équipe +5 %" },
  Archer: { fx: { esquive: 8 }, label: "Esquive +8 %" },
  Rôdeur: { fx: { gauge: 4 }, label: "Jauge +4 % par carte" },
  Héros: { fx: { hp: 6 }, label: "PV max +6 %" },
  Soigneur: { fx: { gauge: 5 }, label: "Jauge +5 % par carte" },
  Défenseur: { fx: { renvoi: 8 }, label: "Renvoi +8 %" },
  Tueur: { fx: { execute: 12 }, label: "+12 % (cible < 50 % PV)" },
};

const EVO3 = {
  Chevalier: { fx: { renvoi: 10 }, label: "Renvoi +10 %" },
  Berserker: { fx: { rage: 15 }, label: "Rage +15 % sous le seuil" },
  Mage: { fx: { gauge: 6 }, label: "Jauge +6 % par carte" },
  Archer: { fx: { crit: 15 }, label: "Critique +15 %" },
  Rôdeur: { fx: { esquive: 10 }, label: "Esquive +10 %" },
  Héros: { fx: { growth: 4 }, label: "Croissance +4 %/tour" },
  Soigneur: { fx: { heal: 30 }, label: "Soins +30 %" },
  Défenseur: { fx: { rempart: 5 }, label: "Encaissement +5 %" },
  Tueur: { fx: { fureur: 10 }, label: "Tueur +10 % (cible blessée)" },
};

const EVO3B = {
  Chevalier: { fx: { dmg: 6 }, label: "Dégâts +6 %" },
  Berserker: { fx: { hp: 8 }, label: "PV max +8 %" },
  Mage: { fx: { crit: 8 }, label: "Critique +8 %" },
  Archer: { fx: { gauge: 5 }, label: "Jauge +5 % par carte" },
  Rôdeur: { fx: { crit: 8 }, label: "Critique +8 %" },
  Héros: { fx: { teamAtk: 5 }, label: "ATK d'équipe +5 %" },
  Soigneur: { fx: { hp: 8 }, label: "PV max +8 %" },
  Défenseur: { fx: { esquive: 8 }, label: "Esquive +8 %" },
  Tueur: { fx: { gauge: 4 }, label: "Jauge +4 % par carte" },
};
