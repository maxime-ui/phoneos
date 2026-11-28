/* Astéria — Données du Reliquaire : reliques, rangs, stats, sous-stats, ensembles */
"use strict";

const RELICS = {
  arme: { name: "Lame du Raid", effect: "ATK du héros équipé", cost: { couronne: 8, larme: 10 } },
  armure: { name: "Écaille du Dragon", effect: "PV du héros équipé", cost: { eclat: 20, coeur: 15 } },
  etendard: { name: "Étendard des trois phases", effect: "Jauge d’Ultime du héros", cost: { couronne: 12, sceau: 5 } },
  anneau: { name: "Anneau des serments", effect: "Critique du héros équipé", cost: { larme: 14, sceau: 6 } },
  orbe: { name: "Orbe des braises", effect: "Dégâts du héros équipé", cost: { coeur: 18, larme: 10 } },
};

const RELIC_TIERS = [
  { key: "N", label: "Normale", color: "#7d869c" },
  { key: "R", label: "Rare", color: "#4f9eff" },
  { key: "SR", label: "Épique", color: "#b06ee8" },
  { key: "SSR", label: "Légendaire", color: "#e3b23c" },
];

const RELIC_MAIN = {
  arme: { stat: "atk", label: "ATK du héros", values: [12, 18, 26, 36] },
  armure: { stat: "hp", label: "PV du héros", values: [12, 18, 26, 36] },
  etendard: { stat: "jaugeInit", label: "Jauge du héros", values: [15, 18, 21, 24] },
  anneau: { stat: "crit", label: "Critique du héros", values: [8, 12, 16, 22] },
  orbe: { stat: "dmg", label: "Dégâts du héros", values: [8, 12, 16, 22] },
};

const RELIC_SUBS = {
  arme: [{ crit: 3 }, { renvoi: 5 }, { execute: 8 }],
  armure: [{ heal: 4 }, { esquive: 4 }, { hp: 6 }],
  etendard: [{ teamAtk: 3 }, { gauge: 2 }, { growth: 2 }],
  anneau: [{ execute: 6 }, { gauge: 3 }, { renvoi: 5 }],
  orbe: [{ teamAtk: 4 }, { heal: 5 }, { growth: 3 }],
};

const RELIC_SETS = [
  { id: "trio", name: "Pacte du trio", need: 2, fx: { dmg: 4 }, desc: "2 reliques forgées et équipées : dégâts +4 %" },
  { id: "trinite", name: "Trinité du dragon", need: 4, fx: { dmg: 4, jaugeInit: 10 }, desc: "4 reliques forgées et équipées : dégâts +4 % et jauge de départ +10 %" },
  { id: "harmonie", name: "Harmonie parfaite", need: 4, sameTier: 3, fx: { dmg: 8 }, desc: "4 reliques équipées en rang Épique ou + : dégâts +8 %" },
];

const RELIC_UP = { 2: { poussiere: 10 }, 3: { poussiere: 20, cristal: 5 }, 4: { poussiere: 40, cristal: 12 } };

const RELIC_STAT_LABELS = { dmg: "Dégâts", crit: "Critique", esquive: "Esquive", renvoi: "Renvoi", execute: "Exécution", heal: "Soins", gauge: "Ultime par carte", growth: "Croissance/tour", teamAtk: "ATK d’équipe", hp: "PV du héros", jaugeInit: "Jauge du héros", atk: "ATK du héros" };
