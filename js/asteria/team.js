/* Astéria — Équipe : composition, reliquaire, forge d'évolution, recyclage */
"use strict";

defineSection("team", function (A) {
  const { content, save, tabTeam } = A;

  /* ---------- Équipe ---------- */

  function renderTeam() {
    A.setActiveTab(tabTeam);
    content.innerHTML = "";
    content.appendChild(A.quartzBar());

    const hint = document.createElement("div");
    hint.className = "team-hint";
    hint.textContent = "Touchez une unité pour l'ajouter ou la retirer de l'équipe (3 max)";
    content.appendChild(hint);

    const help = document.createElement("div");
    help.className = "class-help";
    Object.keys(CLASS_BONUS).forEach((cls) => {
      const line = document.createElement("div");
      line.innerHTML = "<b>" + escapeHtml(cls) + "</b> — " + escapeHtml(CLASS_BONUS[cls]);
      help.appendChild(line);
    });
    content.appendChild(help);

    const box = document.createElement("div");
    box.className = "roster";
    content.appendChild(box);

    const sorted = UNITS.filter((u) => save.owned[u.id]).map(A.unitPower).sort((a, b) => b.r - a.r || b.atk - a.atk);
    sorted.forEach((u) => {
      const card = A.unitCard(u);
      card.classList.add("selectable");
      if (save.team.includes(u.id)) card.classList.add("in-team");
      card.addEventListener("click", () => {
        if (save.team.includes(u.id)) {
          save.team = save.team.filter((id) => id !== u.id);
        } else if (save.team.length < 3) {
          save.team.push(u.id);
        }
        A.persist();
        renderTeam();
      });
      box.appendChild(card);
    });

    content.appendChild(lootBar());
    content.appendChild(forgePanel());
    content.appendChild(recyclePanel());
    content.appendChild(relicPanel());
  }

  function relicPreviewLabel(k, heroId) {
    const un = byId(heroId);
    if (!un || relicTierOf(save, k) < 1) return "";
    const sv2 = { ...save, relicsEquip: { ...save.relicsEquip, [k]: heroId } };
    const main = RELIC_MAIN[k];
    if (main.stat === "atk") {
      const now = corePower(un, save);
      const after = corePower(un, sv2);
      return " (ATK " + now.atk + " → " + after.atk + ")";
    }
    if (main.stat === "hp") {
      const now = corePower(un, save);
      const after = corePower(un, sv2);
      return " (PV " + now.hp + " → " + after.hp + ")";
    }
    const v = (heroRelicFx(sv2, heroId)[main.stat] || 0) - (heroRelicFx(save, heroId)[main.stat] || 0);
    return " (" + RELIC_STAT_LABELS[main.stat] + " +"+ v +" %)";
  }

  function relicTierChip(tier) {
    if (tier < 1) return "";
    const t = RELIC_TIERS[tier - 1];
    return '<span class="tag-chip" style="background:' + t.color + '">' + t.key + " · " + t.label + "</span>";
  }

  function relicLine(k) {
    const rel = RELICS[k];
    const tier = relicTierOf(save, k);
    const line = document.createElement("div");
    line.className = "forge-line relic-line" + (tier >= 1 ? " ready" : "");

    const main = RELIC_MAIN[k];
    let statsTxt = "";
    if (tier >= 1) {
      statsTxt += "<div class=\"forge-req\"><b>Principale :</b> " + main.label + " +" + main.values[tier - 1] + " %</div>";
      const subs = RELIC_SUBS[k].slice(0, tier - 1);
      if (subs.length) {
        const txt = subs.map((sub) => RELIC_STAT_LABELS[Object.keys(sub)[0]] + " +" + Object.values(sub)[0] + " %").join(" · ");
        statsTxt += '<div class="forge-req"><b>Sous-stats :</b> ' + txt + "</div>";
      } else {
        statsTxt += '<div class="forge-req"><small>Aucune sous-stat — améliorez la relique pour en débloquer</small></div>';
      }
    }

    let actionTxt = "";
    let btn = null;
    if (tier < 1) {
      const cost = rel.cost;
      const can = Object.keys(cost).every((c) => (save.loot[c] || 0) >= cost[c]);
      const req = Object.keys(cost).map((c) =>
        '<span class="' + ((save.loot[c] || 0) >= cost[c] ? "ok" : "ko") + '">' + cost[c] + "× " + escapeHtml(LOOT[c] ? LOOT[c].name : c) + "</span>"
      ).join(" ");
      actionTxt = '<div class="forge-req">' + req + "</div>";
      btn = { label: "⚒ Forger", cost: cost, next: tier + 1 };
    } else if (tier < 4) {
      const cost = RELIC_UP[tier + 1];
      const can = Object.keys(cost).every((c) => (save.loot[c] || 0) >= cost[c]);
      const req = Object.keys(cost).map((c) =>
        '<span class="' + ((save.loot[c] || 0) >= cost[c] ? "ok" : "ko") + '">' + cost[c] + "× " + escapeHtml(LOOT[c] ? LOOT[c].name : c) + "</span>"
      ).join(" ");
      actionTxt = '<div class="forge-req">' + req + "</div>";
      btn = { label: "⬆ Améliorer (→ " + RELIC_TIERS[tier].key + ")", cost: cost, next: tier + 1 };
    } else {
      actionTxt = '<div class="forge-req"><b>✓ Rang maximal</b></div>';
    }

    line.innerHTML =
      '<div class="relic-visual"><img loading="lazy" alt="" src="assets/asteria/equipment/' + escapeHtml(k) + '.svg"></div><div class="relic-details"><div class="unit-name">' + escapeHtml(rel.name) + " " + relicTierChip(tier) + "</div>" +
      (tier < 1 ? '<div class="forge-evo">' + escapeHtml(rel.effect) + " (au rang N)</div>" : "") +
      statsTxt + actionTxt + "</div>";
    if (tier >= 1) {
      const wornId = save.relicsEquip[k] || "";
      const holder = wornId ? byId(wornId) : null;
      const status = document.createElement("div");
      status.className = "forge-evo relic-equip";
      status.innerHTML = "<b>✓ Forgée</b> — " + (holder ? "💎 " + escapeHtml(holder.name) : "aucun porteur");
      const lbl = document.createElement("span");
      lbl.textContent = "      Équiper sur : ";
      const sel = document.createElement("select");
      sel.className = "relic-equip-select";
      ["", ...Object.keys(save.owned || {})].forEach((id) => {
        const un = id ? byId(id) : null;
        if (id && !un) return;
        const op = document.createElement("option");
        op.value = id;
        op.textContent = un ? un.name + (id !== wornId ? relicPreviewLabel(k, id) : "") : "— aucun —";
        sel.appendChild(op);
      });
      sel.value = wornId;
      sel.addEventListener("change", () => {
        save.relicsEquip[k] = sel.value || null;
        A.persist();
        renderTeam();
      });
      status.appendChild(lbl);
      status.appendChild(sel);
      line.appendChild(status);
    }

    if (btn) {
      const b = document.createElement("button");
      b.className = "pull-btn";
      b.textContent = btn.label;
      b.disabled = !Object.keys(btn.cost).every((c) => (save.loot[c] || 0) >= btn.cost[c]);
      b.addEventListener("click", () => {
        Object.keys(btn.cost).forEach((c) => { save.loot[c] = (save.loot[c] || 0) - btn.cost[c]; });
        save.relics[k] = btn.next;
        A.persist();
        OS.sfx.play(btn.next === 1 ? "unlock" : "ssr");
        renderTeam();
      });
      line.appendChild(b);
    }
    return line;
  }

  function relicPanel() {
    const wrap = document.createElement("div");
    wrap.className = "forge-panel relic-panel";
    const h = document.createElement("h3");
    h.textContent = "Reliquaire du raid — 5 reliques, chacune s’équipe sur un héros";
    wrap.appendChild(h);
    wrap.appendChild(relicLine("arme"));
    wrap.appendChild(relicLine("armure"));
    wrap.appendChild(relicLine("etendard"));
    wrap.appendChild(relicLine("anneau"));
    wrap.appendChild(relicLine("orbe"));

    const h2 = document.createElement("h3");
    h2.textContent = "Bonus d'ensemble";
    wrap.appendChild(h2);
    RELIC_SETS.forEach((set) => {
      const forged = Object.keys(RELIC_MAIN).filter((k) => relicTierOf(save, k) >= 1 && equipOf(save)[k]);
      const ok = forged.length >= set.need && (!set.sameTier || forged.every((k) => relicTierOf(save, k) >= set.sameTier));
      const line = document.createElement("div");
      line.className = "forge-line relic-line set-line" + (ok ? " ready" : "");
      line.innerHTML =
        '<div class="unit-name">' + (ok ? "✓ " : "◇ ") + escapeHtml(set.name) + "</div>" +
        '<div class="forge-req">' + escapeHtml(set.desc) + (ok ? " — <b>actif !</b>" : "") + "</div>";
      wrap.appendChild(line);
    });
    return wrap;
  }

  function lootBar() {
    const div = document.createElement("div");
    div.className = "loot-bar";
    Object.keys(LOOT).forEach((k) => {
      const chip = document.createElement("span");
      chip.className = "loot-chip";
      chip.innerHTML = '<span class="loot-dot" style="background:' + escapeHtml(LOOT[k].color) + '"></span>' + escapeHtml(LOOT[k].name) + " ×" + (save.loot[k] || 0);
      div.appendChild(chip);
    });
    return div;
  }

  function forgePanel() {
    const wrap = document.createElement("div");
    wrap.className = "forge-panel";
    const h = document.createElement("h3");
    h.textContent = "Forge d'évolution — +10 % ATK/PV par évolution (max ★★★★)";
    wrap.appendChild(h);

    const candidates = UNITS.filter((u) => save.owned[u.id] && u.id !== "graal" && (save.evo[u.id] || 0) < 4)
      .slice().sort((a, b) => b.r - a.r || a.name.localeCompare(b.name));
    if (!candidates.length) {
      const done = document.createElement("div");
      done.className = "team-hint";
      done.textContent = "Toutes vos unités évolutives sont au maximum (★\u2605\u2605\u2605) — le Graal est déjà au-delà.";
      wrap.appendChild(done);
      return wrap;
    }
    candidates.forEach((u) => {
      const evo = save.evo[u.id] || 0;
      const req = evo === 3 ? { [matKeyOf(u.cls)]: EVO4_REQ[u.r] } : EVO_REQ[u.r][evo] || {};
      const can = Object.keys(req).every((k) => (save.loot[k] || 0) >= req[k]);
      const nextEvoLabel = ({
        1: "Éveil I ✦ Jauge de départ +10 %",
        2: "Éveil II ✦ Dégâts +8 %" + (EVO2[u.cls] ? " + Talent ✦ " + EVO2[u.cls].label : ""),
        3: (EVO3[u.cls] ? "Éveil III ✦ " + EVO3[u.cls].label : "") + (EVO3B[u.cls] ? " + Talent ✦ " + EVO3B[u.cls].label : ""),
        4: "Éveil IV ✦ Dégâts +6 % et jauge de départ +5 %",
      })[evo + 1];
      const line = document.createElement("div");
      line.className = "forge-line" + (can ? " ready" : "");
      line.innerHTML =
        '<div class="unit-name">' + escapeHtml(u.name) + "</div>" +
        '<div class="forge-evo">' + "★".repeat(evo) + "→ " + "★".repeat(evo + 1) + " \u00b7 +10 % ATK/PV \u00b7 " + escapeHtml(nextEvoLabel) + "</div>" +
        '<div class="forge-req">' + Object.keys(req).map((k) => {
          const ok = (save.loot[k] || 0) >= req[k];
          return '<span class="' + (ok ? "ok" : "ko") + '">' + req[k] + "× " + escapeHtml(LOOT[k].name) + "</span>";
        }).join(" · ") + "</div>";
      const b = document.createElement("button");
      b.className = "pull-btn claim-btn";
      b.textContent = "Évoluer";
      b.disabled = !can;
      if (can) {
        b.addEventListener("click", () => {
          Object.keys(req).forEach((k) => { save.loot[k] -= req[k]; });
          save.evo[u.id] = (save.evo[u.id] || 0) + 1;
          A.persist();
          OS.sfx.play("unlock");
          renderTeam();
        });
      }
      line.appendChild(b);
      wrap.appendChild(line);
    });
    return wrap;
  }

  function recyclePanel() {
    const wob = UNITS.filter((u) => u.id !== "graal" && (save.owned[u.id] || 0) >= 2)
      .slice().sort((a, b) => b.r - a.r || a.name.localeCompare(b.name));
    if (!wob.length) return document.createElement("div");
    const wrap = document.createElement("div");
    wrap.className = "forge-panel recycle-panel";
    const h = document.createElement("h3");
    h.textContent = "Recyclage des doublons — échangez un doublon contre un matériau de sa classe";
    wrap.appendChild(h);
    wob.forEach((u) => {
      const line = document.createElement("div");
      line.className = "forge-line";
      line.innerHTML =
        '<div class="unit-name">' + escapeHtml(u.name) + " <small>(" + escapeHtml(RARITY[u.r].label) + ")</small></div>" +
        '<div class="forge-req">' + (save.owned[u.id] || 0) + " doublons · recyclage : +" + RECYCLE_GAIN[u.r] + " " + escapeHtml(LOOT[matKeyOf(u.cls)].name) + "</div>";
      const b = document.createElement("button");
      b.className = "pull-btn claim-btn";
      b.textContent = "♻ Recycler ×1";
      b.addEventListener("click", () => {
        save.owned[u.id] = (save.owned[u.id] || 1) - 1;
        save.loot[matKeyOf(u.cls)] = (save.loot[matKeyOf(u.cls)] || 0) + RECYCLE_GAIN[u.r];
        A.persist();
        OS.sfx.play("ui");
        renderTeam();
      });
      line.appendChild(b);
      wrap.appendChild(line);
    });
    return wrap;
  }

  Object.assign(A, { renderTeam });
});
