/* Astéria — Collection : héros possédés, filtres, récompenses de complétion */
"use strict";

defineSection("collection", function (A) {
  const { content, save, tabCollection } = A;

  /* ---------- Collection ---------- */

  let collectionFilters = { cls: "all", rarity: "all", ownership: "all" };

  function renderCollection() {
    A.setActiveTab(tabCollection);
    content.innerHTML = "";
    content.appendChild(A.quartzBar());

    const total = UNITS.length;
    const have = UNITS.filter((u) => save.owned[u.id]).length;
    const pct = Math.round((have / total) * 100);
    const prog = document.createElement("div");
    prog.className = "col-progress";
    prog.innerHTML = '<div class="col-bar"><div class="col-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="team-hint">Collection : ' + have + " / " + total + " (" + pct + " %)</div>";
    content.appendChild(prog);

    const rew = document.createElement("div");
    rew.className = "collect-rewards";
    COLLECTION_REWARDS.forEach((rw) => {
      const line = document.createElement("div");
      line.className = "collect-line";
      const done = pct >= rw.pct;
      const claimed = save.collected.includes(rw.pct);
      const lab = document.createElement("div");
      lab.innerHTML = "<b>" + rw.pct + " %</b> — " + rw.quartz + " ◆ " + (claimed ? "✓ réclamé" : "");
      line.appendChild(lab);
      if (done && !claimed) {
        const b = document.createElement("button");
        b.className = "pull-btn claim-btn";
        b.textContent = "Réclamer " + rw.quartz + " ◆";
        b.addEventListener("click", () => {
          save.collected.push(rw.pct);
          save.quartz += rw.quartz;
          A.persist();
          OS.sfx.play("unlock");
          renderCollection();
        });
        line.appendChild(b);
      }
      rew.appendChild(line);
    });
    content.appendChild(rew);

    const filters = document.createElement("div");
    filters.className = "collection-filters";
    const makeFilter = (label, key, options) => {
      const wrap = document.createElement("label");
      wrap.className = "collection-filter";
      const caption = document.createElement("span");
      caption.textContent = label;
      const select = document.createElement("select");
      options.forEach((o) => { const opt = document.createElement("option"); opt.value = o.value; opt.textContent = o.label; select.appendChild(opt); });
      select.value = collectionFilters[key];
      select.addEventListener("change", () => { collectionFilters[key] = select.value; renderCollection(); });
      wrap.append(caption, select);
      filters.appendChild(wrap);
    };
    makeFilter("Classe", "cls", [{value:"all",label:"Toutes les classes"}, ...[...new Set(UNITS.map((u)=>u.cls))].sort().map((v)=>({value:v,label:v}))]);
    makeFilter("Rareté", "rarity", [{value:"all",label:"Toutes les raretés"}, ...Object.keys(RARITY).sort((a,b)=>Number(b)-Number(a)).map((v)=>({value:v,label:RARITY[v].label}))]);
    makeFilter("Possession", "ownership", [{value:"all",label:"Tous les héros"}, {value:"owned",label:"Possédés"}, {value:"missing",label:"Non possédés"}]);
    content.appendChild(filters);
    const hint = document.createElement("div");
    hint.className = "team-hint";
    hint.textContent = "Tous les héros du jeu — touchez une carte pour ouvrir sa fiche";
    content.appendChild(hint);
    const grid = document.createElement("div");
    grid.className = "roster col-grid";
    const filteredUnits = UNITS.filter((u) => (collectionFilters.cls === "all" || u.cls === collectionFilters.cls) && (collectionFilters.rarity === "all" || String(u.r) === collectionFilters.rarity) && (collectionFilters.ownership === "all" || (collectionFilters.ownership === "owned" ? !!save.owned[u.id] : !save.owned[u.id])));
    if (!filteredUnits.length) { const empty = document.createElement("div"); empty.className = "team-hint"; empty.textContent = "Aucun personnage ne correspond à ces filtres."; grid.appendChild(empty); }
    filteredUnits.slice().sort((a, b) => b.r - a.r || a.cls.localeCompare(b.cls) || a.atk - b.atk).forEach((u) => {
      if (save.owned[u.id]) {
        const card = A.unitCard(u);
        card.addEventListener("click", () => OS.heroes.open(u.id));
        grid.appendChild(card);
        return;
      }
      const c = document.createElement("div");
      c.className = "unit-card locked r" + u.r;
      c.innerHTML =
        '<div class="unit-portrait">' + heroPortraitMarkup(u.id) + '</div>' +
        '<div class="unit-rarity">' + escapeHtml(RARITY[u.r].label) + "</div>" +
        '<div class="unit-name">' + escapeHtml(u.name) + "</div>" +
        '<div class="unit-cls">Non invoqué…</div>' +
        '<div class="unit-stats">ATK ??? · PV ???</div>';
      c.addEventListener("click", () => OS.heroes.open(u.id));
      grid.appendChild(c);
    });
    content.appendChild(grid);
  }

  Object.assign(A, { renderCollection });
});
