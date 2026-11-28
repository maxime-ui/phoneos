/* Astéria — Données de base : raretés, cartes, éléments, paliers de difficulté */
"use strict";

const RARITY = { 1: { label: "R", color: "#7d869c" }, 2: { label: "SR", color: "#4f9eff" }, 3: { label: "SSR", color: "#e3b23c" }, 4: { label: "SS", color: "#ff8c5a" } };
const CARD = {
  R: { label: "Brut", color: "#c34a2f", mult: 1.5, element: "feu" },
  B: { label: "Arcane", color: "#3b6bd4", mult: 1.0, element: "arcane" },
  V: { label: "Rapide", color: "#3ba75c", mult: 0.8, element: "vent" },
};

const ELEMENTS = {
  feu: { label: "Feu", icon: "🔥", strong: "nature", weak: "eau" },
  eau: { label: "Eau", icon: "💧", strong: "feu", weak: "foudre" },
  foudre: { label: "Foudre", icon: "⚡", strong: "eau", weak: "terre" },
  nature: { label: "Nature", icon: "🌿", strong: "terre", weak: "feu" },
  terre: { label: "Terre", icon: "🪨", strong: "foudre", weak: "nature" },
  arcane: { label: "Arcane", icon: "🔮", strong: null, weak: null },
  vent: { label: "Vent", icon: "🌪️", strong: null, weak: null },
};

const TIER = {
  facile: { label: "Facile", hp: 7000, atk: 780, reward: 5 },
  normal: { label: "Normal", hp: 15000, atk: 1330, reward: 10 },
  dur: { label: "Difficile", hp: 28000, atk: 2050, reward: 20 },
  infini: { label: "Infini", hp: 7000, atk: 780, reward: 0, infinite: true },
};

const DIFF_ORDER = ["facile", "moyen", "difficile", "impossible", "enfer", "enferPlus"];

const TRAIN_OPPONENTS = [
  { key: "bois", name: "Mannequin de bois", type: "Muraille", hp: 20000, atk: 780 },
  { key: "fer", name: "Mannequin de fer", type: "Golem", hp: 34000, atk: 1500 },
  { key: "boss", name: "Boss simulé", type: "Sorcier", hp: 52000, atk: 2300 },
];
