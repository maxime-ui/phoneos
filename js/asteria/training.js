/* Astéria — Entraînement : combat contre des mannequins */
"use strict";

defineSection("training", function (A) {
  const { content, save, tabTraining } = A;

  /* ---------- Entraînement ---------- */

  let trainPick = null;

  function renderTraining() {
    A.setActiveTab(tabTraining);
    content.innerHTML = "";
    content.appendChild(A.quartzBar());

    const hint = document.createElement("div");
    hint.className = "team-hint";
    hint.textContent = "Mode Entraînement — testez chaque héros, même non possédé, dans un vrai duel contre un adversaire équilibré. Aucun gain ni perte sur votre sauvegarde.";
    content.appendChild(hint);

    // Une fois un héros choisi, le laboratoire devient un écran de combat dédié.
    // Le roster complet reste dans l'écran de sélection, pas au-dessus du combat.
    if (A.battle && A.battle.mode === "train") {
      const selected = document.createElement("div");
      selected.className = "roster training-selected";
      const selectedCard = A.unitCard(A.battle.units[0]);
      selectedCard.classList.add("in-team");
      selected.appendChild(selectedCard);
      content.appendChild(selected);
      const change = document.createElement("button");
      change.className = "pull-btn";
      change.textContent = "↩ Changer de héros";
      change.addEventListener("click", () => { A.battle = null; renderTraining(); });
      content.appendChild(change);
      content.appendChild(A.battleView());
      return;
    }

    const box = document.createElement("div");
    box.className = "roster";
    content.appendChild(box);

    UNITS.slice().sort((a, b) => b.r - a.r || a.cls.localeCompare(b.cls) || a.atk - b.atk).forEach((u) => {
      const card = A.unitCard(u);
      card.classList.add("selectable");
      if (!save.owned[u.id]) card.classList.add("locked");
      if (trainPick === u.id) card.classList.add("in-team");
      card.addEventListener("click", () => { trainPick = u.id; startTrainingBattle(); });
      box.appendChild(card);
    });

    const oppHint = document.createElement("div");
    oppHint.className = "team-hint";
    oppHint.textContent = trainPick ? "Héros sélectionné : " + byId(trainPick).name + " · Lancez un duel réel contre un adversaire aléatoire." : "Choisissez un héros pour commencer le test.";
    content.appendChild(oppHint);
    const row = document.createElement("div");
    row.className = "pull-row";
    const start = document.createElement("button");
    start.className = "pull-btn tier-infini";
    start.textContent = "⚔ Tester ce héros contre un mob aléatoire";
    start.disabled = !trainPick;
    start.addEventListener("click", startTrainingBattle);
    row.appendChild(start);
    content.appendChild(row);
    if (A.battle && A.battle.mode === "train") content.appendChild(A.battleView());
  }

  function startTrainingBattle() {
    const u = trainPick ? byId(trainPick) : null;
    if (!u) return;
    const unit = corePower(u, save);
    const types = Object.keys(ENEMY_TYPES);
    const type = types[Math.floor(Math.random() * types.length)];
    const name = ENEMY_NAMES[Math.floor(Math.random() * ENEMY_NAMES.length)];
    const op = {
      name, type,
      hp: Math.max(9000, Math.round(unit.atk * 30)),
      atk: Math.max(120, Math.round(unit.hp * 0.05)),
    };
    A.battle = {
      mode: "train",
      trainingDamage: 0,
      floor: 1,
      enemy: { name: op.name, type: op.type, hp: op.hp, maxHp: op.hp, atk: op.atk },
      tier: "train",
      units: [unit],
      hp: [unit.hp],
      gauge: Math.min(60, A.unitFx(unit).jaugeInit || 0),
      picks: 0,
      guard: false,
      curse: 0,
      burn: 0,
      valenFury: 0,
      breakGauge: 0,
      intent: A.enemyIntent(type),
      log: ["----- DUEL D'ENTRAÎNEMENT : " + unit.name + " contre " + op.name + " [" + type + "] · combat réel · aucun gain/perte -----"],
    };
    A.battle.heroStacks = [unit.cls === "Héros" ? 0 : -1];
    A.newHand();
    OS.sfx.play("ult");
    A.renderBattle();
  }

  Object.assign(A, { renderTraining });
});
