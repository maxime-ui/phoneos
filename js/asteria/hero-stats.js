/* Astéria — Calcul des stats d'un héros : talents, reliques, évolutions, puissance */
"use strict";

/* ---------- Calculs d'unité partagés (snapshot = {owned, evo, relics}) ---------- */

function coreFx(u, sv) {
  const fx = {};
  const add = (k, v) => { fx[k] = (fx[k] || 0) + v; };
  const passive = PASSIVE_INFO[u.id];
  if (passive) Object.keys(passive[2]).forEach((k) => add(k, passive[2][k]));
  const evo = (sv.evo && sv.evo[u.id]) || 0;
  if (evo >= 1) add("jaugeInit", 10);
  if (evo >= 2) {
    add("dmg", 8);
    const e2 = EVO2[u.cls];
    if (e2) Object.keys(e2.fx).forEach((k) => add(k, e2.fx[k]));
  }
  if (evo >= 3) {
    [EVO3, EVO3B].forEach((tbl) => {
      const t = tbl[u.cls];
      if (t) Object.keys(t.fx).forEach((k) => add(k, t.fx[k]));
    });
  }
  if (evo >= 4) {
    add("dmg", 6);
    add("jaugeInit", 5);
  }
  return fx;
}

function relicTierOf(sv, k) {
  return Math.min(Math.max(0, Math.round(Number((sv.relics || {})[k]) || 0)), 4);
}

function equipOf(sv) {
  const eq = (sv && sv.relicsEquip) || {};
  const out = {};
  Object.keys(RELIC_MAIN).forEach((k) => { out[k] = (eq[k] && sv.owned && sv.owned[eq[k]]) ? eq[k] : null; });
  return out;
}

function relicFxOf(sv) {
  const fx = {};
  const add = (k, v) => { fx[k] = (fx[k] || 0) + v; };
  const eq = equipOf(sv);
  const worn = Object.keys(RELIC_MAIN).filter((k) => relicTierOf(sv, k) >= 1 && eq[k]);
  RELIC_SETS.forEach((set) => {
    if (worn.length < set.need) return;
    if (set.sameTier && !(worn.length >= set.need && worn.every((k) => relicTierOf(sv, k) >= set.sameTier))) return;
    Object.keys(set.fx).forEach((k) => add(k, set.fx[k]));
  });
  worn.forEach((k) => {
    const tier = relicTierOf(sv, k);
    if (tier < 2) return;
    RELIC_SUBS[k].slice(0, tier - 1).forEach((sub) => { if (sub.teamAtk) add("teamAtk", sub.teamAtk); });
  });
  return fx;
}

function heroRelicFx(sv, heroId) {
  const fx = {};
  const add = (k, v) => { fx[k] = (fx[k] || 0) + v; };
  const eq = equipOf(sv);
  Object.keys(RELIC_MAIN).forEach((k) => {
    if (eq[k] !== heroId) return;
    const tier = relicTierOf(sv, k);
    if (tier < 1) return;
    const main = RELIC_MAIN[k];
    add(main.stat, main.values[tier - 1]);
    RELIC_SUBS[k].slice(0, tier - 1).forEach((sub) => Object.keys(sub).forEach((s2) => { if (s2 !== "teamAtk") add(s2, sub[s2]); }));
  });
  return fx;
}

function corePower(u, sv) {
  const count = (sv.owned && sv.owned[u.id]) || 1;
  const mult = 1 + 0.08 * Math.min(count - 1, 12);
  const evo = Math.min((sv.evo && sv.evo[u.id]) || 0, 4);
  const em = 1 + 0.10 * evo;
  const rfx = relicFxOf(sv);
  const hero = heroRelicFx(sv, u.id);
  const hpFx = (1 + ((coreFx(u, sv).hp || 0) / 100)) * (1 + (hero.hp || 0) / 100);
  return { ...u, lvl: count, evo, atk: Math.round(u.atk * mult * em * (1 + ((rfx.teamAtk || 0) + (hero.atk || 0)) / 100)), hp: Math.round(u.hp * mult * em * hpFx) };
}

function evoSkillLabelsOf(u, evo) {
  const out = [];
  if (evo >= 1) out.push("Éveil I ✦ Jauge de départ +10 %");
  if (evo >= 2) {
    out.push("Éveil II ✦ Dégâts +8 %");
    if (EVO2[u.cls]) out.push("Talent ✦ " + EVO2[u.cls].label);
  }
  if (evo >= 3) {
    if (EVO3[u.cls]) out.push("Éveil III ✦ " + EVO3[u.cls].label);
    if (EVO3B[u.cls]) out.push("Talent ✦ " + EVO3B[u.cls].label);
  }
  if (evo >= 4) out.push("Éveil IV ✦ Dégâts +6 % et jauge de départ +5 %");
  return out;
}
