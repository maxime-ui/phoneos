/* Astéria — Quêtes : liste des combats, lancement des batailles et du raid */
"use strict";

defineSection("quests", function (A) {
  const { content, save, tabBattle } = A;

  /* ---------- Quêtes et combat ---------- */

  A.battle = null;

  function teamUnits() {
    const units = save.team.map(byId).filter(Boolean).filter((u) => save.owned[u.id]).map(A.unitPower);
    return units.slice(0, 3);
  }

  function renderQuests() {
    A.setActiveTab(tabBattle);
    content.innerHTML = "";
    content.appendChild(A.quartzBar());
    content.appendChild(A.dailyPanel());
    content.appendChild(A.raidPanel());

    const team = teamUnits();
    if (team.length < 1) {
      content.innerHTML += '<div class="team-hint">Aucune équipe. Invoquez des héros d\'abord.</div>';
      return;
    }

    const title = document.createElement("div");
    title.className = "team-hint";
    title.textContent = "Équipe : " + team.map((u) => u.name).join(" · ");
    content.appendChild(title);

    const row = document.createElement("div");
    row.className = "pull-row";
    const infiniteHint = document.createElement("div");
    infiniteHint.className = "team-hint infinite-scaling-hint";
    infiniteHint.textContent = "Infini : +18 % PV par étage, ATQ croissante avec des paliers tous les 5 étages. Quartz et butin augmentent avec la profondeur.";
    content.appendChild(infiniteHint);
    Object.keys(TIER).forEach((key) => {
      const t = TIER[key];
      const b = document.createElement("button");
      b.className = "pull-btn tier-" + key;
      b.innerHTML = t.infinite
        ? "Mode Infini<br><small>→ record : étage " + A.infiniteBest + "</small>"
        : "Quête " + escapeHtml(t.label) + "<br><small>→ " + t.reward + " ◆</small>";
      b.addEventListener("click", () => startBattle(key));
      row.appendChild(b);
    });
    content.appendChild(row);

    if (A.battle) content.appendChild(A.battleView());
  }

  function renderBattle() {
    if (A.battle && A.battle.mode === "train") A.renderTraining();
    else renderQuests();
  }

  function enemyPortrait(type, name) { return enemyPortraitMarkup(type, name); }

  function enemyIntent(type) {
    const intents = {
      "Brute": ["Frappe écrasante", "Cible le héros le plus blessé · dégâts élevés"],
      "Assassin": ["Marque mortelle", "Vise le héros avec la plus forte ATK · risque de critique"],
      "Sorcier": ["Déflagration", "Attaque toute l'équipe"],
      "Capitaine": ["Ordre de charge", "Frappe une cible puis augmente sa propre ATK"],
      "Golem": ["Poing de pierre", "Frappe lente et puissante · armure renforcée"],
      "Oracle": ["Prière régénératrice", "Récupère des PV puis attaque"],
      "Muraille": ["Percée du bastion", "Frappe une cible · défense élevée"],
      "Invocateur": ["Appel des ombres", "Deux frappes sur des héros"],
      "Fantassin": ["Rafale martiale", "Deux frappes rapides"],
      "Nécromant": ["Drain funeste", "Se soigne puis attaque"],
      "Banshee": ["Hurlement spectral", "Réduit la jauge d'Ultime puis attaque"],
      "Sanguinaire": ["Traque des blessés", "Vise le héros ayant le moins de PV en proportion"],
      "Colosse de givre": ["Onde glaciale", "Frappe une cible"],
    };
    return intents[type] || ["Attaque", "Frappe un héros au hasard"];
  }

  function startBattle(key) {
    const team = teamUnits();
    const t = TIER[key];
    const types = Object.keys(ENEMY_TYPES);
    const etype = types[Math.floor(Math.random() * types.length)];
    const name = ENEMY_NAMES[Math.floor(Math.random() * ENEMY_NAMES.length)];
    const golemMult = etype === "Golem" ? 1.15 : 1;
    const scale = key === "infini" ? Math.pow(1.16, 0) : 1;
    A.battle = {
      mode: key === "infini" ? "infini" : "quest",
      floor: 1,
      enemy: { name, type: etype, hp: Math.round(t.hp * golemMult * scale), maxHp: Math.round(t.hp * golemMult * scale), atk: Math.round(t.atk * (key === "infini" ? 1.08 : 1)) },
      tier: key,
      units: team,
      hp: team.map((u) => u.hp),
      gauge: 0,
      picks: 0,
      guard: false,
      curse: 0,
      burn: 0,
      valenFury: 0,
      log: ["----- " + name + " [" + etype + "] apparaît · " + ENEMY_TYPES[etype].desc + " -----"],
    };
    A.battle.guard = false;
    A.battle.intent = enemyIntent(etype);
    A.battle.gauge = A.initialGauge(team, 60);
    newHand();
    A.battle.heroStacks = team.map((u) => (u.cls === "Héros" ? 0 : -1));
    renderQuests();
  }

  function startRaid() {
    A.ensureRaid();
    if ((A.raid.elixirs || 0) < 1) return;
    const team = teamUnits();
    if (!team.length) return;
    A.raid.elixirs--;
    A.persistRaid();
    const ph = RAID_PHASES[0];
    A.battle = {
      mode: "raid",
      raidPhase: 1,
      enemy: { name: ph.name, type: ph.type, hp: ph.hp, maxHp: ph.hp, atk: ph.atk },
      tier: "raid",
      units: team,
      hp: team.map((u) => u.hp),
      gauge: 0,
      picks: 0,
      curse: 0,
      burn: 0,
      valenFury: 0,
      log: [],
    };
    if (ph.elite) A.battle.elite = ph.elite;
    newHand();
    A.battle.heroStacks = team.map((u) => (u.cls === "Héros" ? 0 : -1));
    A.battle.intent = enemyIntent(ph.type);
    A.battle.log.unshift("----- RAID · Phase 1/3 : " + ph.name + " -----" );
    if (A.battle.elite) A.battle.log.unshift("[Élite] " + A.battle.elite.name + " : " + A.battle.elite.desc);
    A.battle.gauge = A.initialGauge(team, 60);
    OS.sfx.play("ult");
    renderQuests();
  }

  function newHand() {
    const deck = [];
    A.battle.units.forEach((u, idx) => u.cards.forEach((type) => deck.push({ type, idx })));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    A.battle.hand = deck.slice(0, 5);
    A.battle.picks = 0;
    if (A.battle.heroStacks) {
      aliveIdx().forEach((i) => {
        if (A.battle.heroStacks[i] >= 0) A.battle.heroStacks[i]++;
      });
    }
  }

  function aliveIdx() {
    return A.battle.hp.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
  }

  Object.assign(A, { aliveIdx, enemyIntent, enemyPortrait, newHand, renderBattle, renderQuests, startRaid, teamUnits });
});
