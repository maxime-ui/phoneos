/* Astéria — État et sauvegarde : sauvegarde principale, histoire, puissance des héros, butin */
"use strict";

defineSection("state", function (A) {
  function unitFx(u) {
    const fx = coreFx(u, save);
    const add = (k, v) => { fx[k] = (fx[k] || 0) + v; };
    const teamDmg = relicFxOf(save).dmg;
    if (teamDmg) add("dmg", teamDmg);
    const hero = heroRelicFx(save, u.id);
    ["jaugeInit", "crit", "esquive", "renvoi", "execute", "heal", "gauge", "growth", "dmg"].forEach((k) => {
      if (hero[k]) add(k, hero[k]);
    });
    return fx;
  }

  function gainLoot(gains) {
    return Object.keys(gains).filter((k) => gains[k] > 0).map((k) => {
      save.loot[k] = (save.loot[k] || 0) + gains[k];
      return "+" + gains[k] + " " + LOOT[k].name;
    }).join(", ");
  }

  function classMatGains(n) {
    const team = (A.battle && A.battle.units && A.battle.units.length) ? A.battle.units : A.teamUnits();
    const pool = {};
    team.forEach((u) => { if (u.cls) pool[u.cls] = true; });
    const keys = Object.keys(pool).length ? Object.keys(pool) : ["Chevalier"];
    const gains = {};
    for (let i = 0; i < n; i++) {
      const k = matKeyOf(keys[Math.floor(Math.random() * keys.length)]);
      gains[k] = (gains[k] || 0) + 1;
    }
    return gains;
  }

  function unitPower(u) { return corePower(u, save); }

  function initialGauge(team, cap, extra) {
    return Math.min(cap, team.reduce((s, u) => s + (unitFx(u).jaugeInit || 0), 0) + (relicFxOf(save).jaugeInit || 0) + (extra || 0));
  }

  /*
   * Astéria 2.0 : espace de sauvegarde isolé.
   * Aucun import automatique depuis "asteria" ou "epopee" :
   * la nouvelle progression démarre volontairement de zéro.
   * Les anciennes données restent intactes dans leurs clés historiques.
   */
  const SAVE_PREFIX = "asteria-v2";
  // Nettoyage unique des anciennes sauvegardes Astéria/Épopée.
  // Les préférences globales du téléphone ne sont pas concernées.
  (function clearLegacyGameSavesOnce() {
    const cleanupKey = "phoneos:asteria-v2-legacy-cleanup";
    try {
      if (localStorage.getItem(cleanupKey) === "done") return;
      [
        "phoneos:asteria", "phoneos:asteria-story", "phoneos:asteria-daily",
        "phoneos:asteria-raid", "phoneos:asteria-infinite-best",
        "phoneos:epopee", "phoneos:epopee-story", "phoneos:epopee-daily",
        "phoneos:epopee-raid", "phoneos:infinite-best"
      ].forEach((key) => localStorage.removeItem(key));
      localStorage.setItem(cleanupKey, "done");
    } catch (_) {
      // Si le stockage est indisponible, la nouvelle sauvegarde reste isolée.
    }
  })();
  A.infiniteBest = OS.store.get(SAVE_PREFIX + "-infinite-best", 0);

  function loadSave() {
    const saved = OS.store.get(SAVE_PREFIX, null);
    if (saved && saved.schemaVersion === 2) return saved;
    return {
      schemaVersion: 2,
      quartz: 30,
      owned: { bron: 1, tilia: 1, nerys: 1 },
      team: ["bron", "tilia", "nerys"],
    };
  }
  let save = loadSave();
  if (!save.pity) save.pity = {};
  if (!save.collected) save.collected = [];
  if (!save.loot) save.loot = {};
  if (!save.evo) save.evo = {};
  if (!save.relics) save.relics = {};
  if (!save.relicsEquip) save.relicsEquip = {};
  Object.keys(RELIC_MAIN).forEach((k) => {
    const wornId = save.relicsEquip[k];
    if (wornId && (!save.owned || !save.owned[wornId])) save.relicsEquip[k] = null;
  });
  function persist() { OS.store.set(SAVE_PREFIX, save); }

  let storyState = OS.store.get(SAVE_PREFIX + "-story", { done: 0, music: false, diff: "facile" });
  if (!storyState.diff) storyState.diff = "facile";
  if (!Array.isArray(storyState.cleared)) storyState.cleared = [];
  if (!diffUnlockedSt(storyState, storyState.diff)) storyState.diff = "facile";
  function persistStory() { OS.store.set(SAVE_PREFIX + "-story", storyState); }

  Object.assign(A, { SAVE_PREFIX, classMatGains, gainLoot, initialGauge, persist, persistStory, save, storyState, unitFx, unitPower });
});
