/* Astéria — Invocations : bannière des héros, portails de classe, pity */
"use strict";

defineSection("summon", function (A) {
  const { content, save, tabSummon } = A;

  /* ---------- Gacha ---------- */

  function rollUnit(pool) {
    const base = (pool || UNITS).filter((u) => u.id !== "graal");
    const roll = Math.random();
    const ssrRate = 0.05 * A.eventSsrBoost();
    const wanted = roll < ssrRate ? 3 : roll < 0.25 ? 2 : 1;
    const arr = base.filter((u) => u.r === wanted).length
      ? base.filter((u) => u.r === wanted)
      : [2, 1, 3].map((r) => base.filter((u) => u.r === r)).find((a) => a.length) || base;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function classPull(cls, n) {
    const cost = n === 1 ? 5 : 45;
    if (save.quartz < cost) {
      notifyGacha("Pas assez de quartz ! Gagnez-en en quête.");
      return [];
    }
    save.quartz -= cost;
    A.trackDaily("pulls", n);
    const pool = UNITS.filter((u) => u.cls === cls && u.id !== "graal");
    const ssr = pool.filter((u) => u.r === 3);
    const results = [];
    for (let i = 0; i < n; i++) {
      save.pity[cls] = (save.pity[cls] || 0) + 1;
      let unit;
      if (ssr.length && save.pity[cls] >= 30) {
        unit = ssr[Math.floor(Math.random() * ssr.length)];
        save.pity[cls] = 0;
      } else {
        unit = rollUnit(pool);
        if (unit.r === 3) save.pity[cls] = 0;
      }
      save.owned[unit.id] = (save.owned[unit.id] || 0) + 1;
      results.push(unit);
    }
    A.persist();
    return results;
  }

  function pull(n) {
    if (save.quartz < (n === 1 ? 3 : 30)) {
      notifyGacha("Pas assez de quartz ! Gagnez-en en quête.");
      return [];
    }
    save.quartz -= n === 1 ? 3 : 30;
    A.trackDaily("pulls", n);
    const results = [];
    for (let i = 0; i < n; i++) {
      save.pity.banniere = (save.pity.banniere || 0) + 1;
      let unit;
      if (save.pity.banniere >= 50) {
        const ssrAge = UNITS.filter((u) => u.r === 3 && u.id !== "graal");
        unit = ssrAge[Math.floor(Math.random() * ssrAge.length)];
        save.pity.banniere = 0;
      } else {
        unit = rollUnit();
        if (unit.r === 3) save.pity.banniere = 0;
      }
      save.owned[unit.id] = (save.owned[unit.id] || 0) + 1;
      results.push(unit);
    }
    if (save.team.filter((id) => save.owned[id]).length < 3 && save.quartz >= 0) {
      save.team = Object.keys(save.owned).slice(0, 3);
    }
    A.persist();
    return results;
  }

  let portalOwnershipFilter = "all";
  function renderPortalDetails(cls, results) {
    const panel = content.querySelector(".portal-detail") || document.createElement("div");
    panel.className = "portal-detail";
    panel.innerHTML = "";
    const pool = UNITS.filter((u) => u.cls === cls && u.id !== "graal");
    const ssrRate = 0.05 * A.eventSsrBoost();
    const weights = { 3: ssrRate, 2: 0.25 - ssrRate, 1: 0.75 };
    const actual = { 1: 0, 2: 0, 3: 0 };
    [3, 2, 1].forEach((wanted) => {
      const fallback = pool.filter((u) => u.r === wanted).length ? wanted : [2, 1, 3].find((r) => pool.some((u) => u.r === r));
      if (fallback) actual[fallback] += weights[wanted];
    });
    const heading = document.createElement("div");
    heading.className = "portal-detail-head";
    heading.innerHTML = "<strong>Portail " + escapeHtml(cls) + "</strong><span>Personnages disponibles dans ce portail</span>";
    panel.appendChild(heading);
    const rates = document.createElement("div");
    rates.className = "portal-rates";
    [3, 2, 1].forEach((r) => {
      const chip = document.createElement("span");
      chip.className = "portal-rate r" + r;
      chip.textContent = RARITY[r].label + " · " + (actual[r] * 100).toFixed(1).replace(".", ",") + " %";
      rates.appendChild(chip);
    });
    panel.appendChild(rates);
    const pity = document.createElement("div");
    pity.className = "team-hint";
    const hasSsr = pool.some((u) => u.r === 3);
    pity.textContent = "Pity du portail : " + (save.pity[cls] || 0) + "/30" + (hasSsr ? ((save.pity[cls] || 0) >= 29 ? " · prochain tirage SSR garanti" : " · SSR garanti au 30e tirage") : " · aucun SSR dans cette classe");
    panel.appendChild(pity);
    const filterWrap = document.createElement("label");
    filterWrap.className = "portal-owned-filter";
    filterWrap.innerHTML = "<span>Afficher les personnages</span>";
    const ownership = document.createElement("select");
    [["all","Tous"],["owned","Possédés"],["missing","Non possédés"]].forEach(([value,label]) => { const option = document.createElement("option"); option.value = value; option.textContent = label; ownership.appendChild(option); });
    ownership.value = portalOwnershipFilter;
    ownership.addEventListener("change", () => { portalOwnershipFilter = ownership.value; renderPortalDetails(cls, results); });
    filterWrap.appendChild(ownership);
    panel.appendChild(filterWrap);
    const list = document.createElement("div");
    list.className = "roster col-grid portal-roster";
    const visiblePool = pool.filter((u) => portalOwnershipFilter === "all" || (portalOwnershipFilter === "owned" ? !!save.owned[u.id] : !save.owned[u.id]));
    const count = document.createElement("div");
    count.className = "team-hint portal-count";
    count.textContent = visiblePool.length + " / " + pool.length + " personnages affichés";
    panel.appendChild(count);
    if (!visiblePool.length) { const empty = document.createElement("div"); empty.className = "team-hint"; empty.textContent = "Aucun personnage dans cette catégorie."; list.appendChild(empty); }
    visiblePool.slice().sort((a,b) => b.r-a.r || a.name.localeCompare(b.name)).forEach((u) => list.appendChild(unitCard(u)));
    panel.appendChild(list);
    const actions = document.createElement("div");
    actions.className = "pull-row";
    [1, 10].forEach((n) => {
      const b = document.createElement("button");
      b.className = "pull-btn";
      b.textContent = "Invoquer " + (n === 1 ? "×1 — 5 ◆" : "×10 — 45 ◆");
      b.addEventListener("click", () => {
        const got = classPull(cls, n);
        if (!got.length) return;
        content.querySelector(".quartz-bar").replaceWith(quartzBar());
        const portalBtn = [...content.querySelectorAll(".portal-btn")].find((x) => x.dataset.portal === cls);
        if (portalBtn) portalBtn.innerHTML = "Portail " + escapeHtml(cls) + "<br><small>pity " + (save.pity[cls] || 0) + "/30</small>";
        OS.sfx.play(got.some((u) => u.r === 3) ? "ssr" : "gacha");
        renderPortalDetails(cls, got);
      });
      actions.appendChild(b);
    });
    panel.appendChild(actions);
    if (results && results.length) {
      const resultBox = document.createElement("div");
      resultBox.className = "pull-results";
      results.forEach((u) => resultBox.appendChild(unitCard(u)));
      panel.appendChild(resultBox);
    }
    if (!panel.isConnected) content.appendChild(panel);
  }

  function renderSummon() {
    A.setActiveTab(tabSummon);
    content.innerHTML = "";
    content.appendChild(quartzBar());

    const banner = document.createElement("div");
    banner.className = "banner";
    banner.innerHTML = '<div class="banner-title">Bannière des héros</div><div class="banner-sub"></div>';
    content.appendChild(banner);
    updateBannerPity();

    const buttons = document.createElement("div");
    buttons.className = "pull-row";
    const single = pullBtn("Invoquer ×1 — 3 ◆", 1);
    const multi = pullBtn("Invoquer ×10 — 30 ◆", 10);
    buttons.append(single, multi);
    content.appendChild(buttons);

    const portalTitle = document.createElement("div");
    portalTitle.className = "team-hint";
    portalTitle.textContent = "Portails de classe — 5 ◆ l'invocation · SSR garanti à 30 (pity par portail)";
    content.appendChild(portalTitle);
    const grid = document.createElement("div");
    grid.className = "portal-grid";
    [...new Set(UNITS.map((u) => u.cls))].forEach((cls) => {
      const b = document.createElement("button");
      b.className = "pull-btn portal-btn";
      b.dataset.portal = cls;
      b.innerHTML = "Portail " + escapeHtml(cls) + "<br><small>pity " + (save.pity[cls] || 0) + "/30</small>";
      b.addEventListener("click", () => {
        grid.querySelectorAll(".portal-btn").forEach((btn) => btn.classList.toggle("active", btn === b));
        renderPortalDetails(cls);
      });
      grid.appendChild(b);
    });
    content.appendChild(grid);

    const result = document.createElement("div");
    result.className = "pull-results";
    content.appendChild(result);
  }

  function updateBannerPity() {
    const sub = content.querySelector(".banner-sub");
    if (sub) sub.innerHTML = "5 % SSR · 20 % SR · 75 % R · SSR garanti à 50 invocations (<b>pity " + (save.pity.banniere || 0) + "/50</b>)";
  }

  function pullBtn(label, n) {
    const b = document.createElement("button");
    b.className = "pull-btn";
    b.textContent = label;
    b.addEventListener("click", (e) => {
      const got = pull(n);
      if (!got.length) return;
      e.target.closest(".gacha-content").querySelector(".quartz-bar").replaceWith(quartzBar());
      const box = e.target.closest(".gacha-content").querySelector(".pull-results");
      box.innerHTML = "";
      got.forEach((u) => box.appendChild(unitCard(u)));
      updateBannerPity();
      OS.sfx.play(got.some((u) => u.r === 3) ? "ssr" : "gacha");
    });
    return b;
  }

  function evoSkillLabels(u, evo) { return evoSkillLabelsOf(u, evo); }

  function unitCard(u) {
    const p = A.unitPower(u);
    const stars = "★".repeat(p.evo || 0);
    const passive = PASSIVE_INFO[u.id];
    const evoLines = evoSkillLabels(u, p.evo || 0);
    const c = document.createElement("div");
    c.className = "unit-card r" + u.r;
    c.innerHTML =
      '<div class="unit-portrait">' + heroPortraitMarkup(u.id) + '</div>' +
      '<div class="unit-rarity">' + escapeHtml(RARITY[u.r].label) + (p.lvl > 1 ? " · Niveau " + p.lvl : "") + "</div>" +
      '<div class="unit-name">' + escapeHtml(u.name) + (stars ? ' <span class="evo-stars">' + stars + "</span>" : "") + "</div>" +
      '<div class="unit-cls">' + escapeHtml(u.cls) + (p.lvl > 1 || p.evo ? " · +" + Math.round((p.atk / u.atk - 1) * 100) + " %" : "") + "</div>" +
      (SKILL_INFO[u.id] ? '<div class="unit-skill">✦ ' + escapeHtml(SKILL_INFO[u.id][0]) + ' — ' + escapeHtml(SKILL_INFO[u.id][1]) + '</div>' : "") +
      (passive ? '<div class="unit-passive">✧ Passif : ' + escapeHtml(passive[0]) + " — " + escapeHtml(passive[1]) + "</div>" : "") +
      (evoLines.length ? '<div class="unit-evo">' + evoLines.map(escapeHtml).join("<br>") + "</div>" : "") +
      '<div class="unit-stats">ATK ' + p.atk + " · PV " + p.hp + "</div>";
    return c;
  }

  function quartzBar() {
    const b = document.createElement("div");
    b.className = "quartz-bar";
    b.textContent = "◆ Quartz : " + save.quartz;
    const ev = A.eventInfo();
    if (ev) {
      const chip = document.createElement("span");
      chip.className = "event-chip";
      chip.textContent = ev.icon + " " + ev.name + " — " + ev.desc;
      b.appendChild(chip);
    }
    return b;
  }

  function notifyGacha(msg) {
    content.querySelector(".gacha-error")?.remove();
    const err = document.createElement("div");
    err.className = "gacha-error";
    err.textContent = msg;
    content.appendChild(err);
  }

  Object.assign(A, { quartzBar, renderSummon, unitCard });
});
