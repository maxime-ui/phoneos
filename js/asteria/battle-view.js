/* Astéria — Interface de combat : barres de vie, main de cartes, journal */
"use strict";

defineSection("battle-view", function (A) {
  function bar(label, cur, max, cls) {
    const wrap = document.createElement("div");
    wrap.className = "hp-row " + (cls || "");
    const pct = Math.round((cur / max) * 100);
    const inner = pct > 50 ? "high" : pct > 20 ? "mid" : "low";
    wrap.innerHTML =
      '<div class="hp-label">' + escapeHtml(label) + "</div>" +
      '<div class="hp-track"><div style="width:' + pct + '%" class="hp-fill ' + inner + '"></div></div>' +
      '<div class="hp-num">' + cur + "/" + max + "</div>";
    return wrap;
  }

  function battleView() {
    const view = document.createElement("div");
    view.className = "battle";
    if (A.battle.mode === "train") {
      const lab = document.createElement("div");
      lab.className = "team-hint";
      lab.textContent = "Duel réel · l'adversaire riposte après vos 3 actions. Victoire et K.O. possibles ; aucune récompense ni perte de progression.";
      view.appendChild(lab);
      const score = document.createElement("div");
      score.className = "training-score";
      score.innerHTML = "<strong>Dégâts cumulés</strong><span>" + (A.battle.trainingDamage || 0).toLocaleString("fr-FR") + " infligés · Ennemi : " + Math.max(0, A.battle.enemy.hp).toLocaleString("fr-FR") + " PV · Héros : " + Math.max(0, A.battle.hp[0]).toLocaleString("fr-FR") + " PV · " + A.battle.picks + "/3 actions</span>";
      view.appendChild(score);
    }

    if (A.battle.over) {
      const won = A.battle.enemy.hp <= 0;
      const done = document.createElement("div");
      done.className = "battle-result " + (won ? "win" : "lose");
      done.textContent = won ? "VICTOIRE" : "DÉFAITE";
      view.appendChild(done);
      if (A.battle.mode === "histoire") {
        const row = document.createElement("div");
        row.className = "battle-actions";
        if (won) {
          const cont = document.createElement("button");
          cont.className = "pull-btn story-next";
          cont.textContent = A.battle.storyBoss ? "Continuer l'histoire ▸" : "Poursuivre le niveau ▸";
          cont.addEventListener("click", A.onStoryContinue);
          row.appendChild(cont);
        } else {
          const retry = document.createElement("button");
          retry.className = "pull-btn tier-infini story-boss";
          retry.textContent = "⚔ Réessayer";
          retry.addEventListener("click", A.onStoryRetry);
          row.appendChild(retry);
          const quit = document.createElement("button");
          quit.className = "pull-btn";
          quit.textContent = "↩ Renoncer";
          quit.addEventListener("click", A.renderStory);
          row.appendChild(quit);
        }
        view.appendChild(row);
      }
      if (A.battle.mode === "raid") {
        const row = document.createElement("div");
        row.className = "battle-actions";
        const quit = document.createElement("button");
        quit.className = "pull-btn";
        quit.textContent = "↩ Quitter le raid";
        quit.addEventListener("click", () => { A.battle = null; A.renderQuests(); });
        row.appendChild(quit);
        view.appendChild(row);
      }
      if (A.battle.mode === "train") {
        const row = document.createElement("div");
        row.className = "battle-actions";
        const quit = document.createElement("button");
        quit.className = "pull-btn";
        quit.textContent = "♢ Retour à l'entraînement";
        quit.addEventListener("click", () => { A.battle = null; A.renderTraining(); });
        row.appendChild(quit);
        view.appendChild(row);
      }
    } else {
      if (A.battle.mode === "train") {
        const exit = document.createElement("button");
        exit.className = "pull-btn";
        exit.textContent = "↩ Quitter le test et revenir à l'entraînement";
        exit.addEventListener("click", () => { A.battle = null; A.renderTraining(); });
        const exitRow = document.createElement("div");
        exitRow.className = "battle-actions";
        exitRow.appendChild(exit);
        view.appendChild(exitRow);
      }
      const floorTag = A.battle.mode === "infini" ? " · Étage " + A.battle.floor
        : A.battle.mode === "histoire" ? " · " + (A.battle.storyBoss ? "Boss d'histoire" : "Escarmouche d'histoire") + " · " + A.battle.diffLabel
        : A.battle.mode === "raid" ? " · RAID · Phase " + A.battle.raidPhase + "/3"
        : "";
      view.insertBefore(A.battleSceneArt(), view.firstChild);
      const enemyPortraitBox = document.createElement("div");
      enemyPortraitBox.className = "battle-enemy-art";
      enemyPortraitBox.innerHTML = '<div class="enemy-portrait-frame">' + A.enemyPortrait(A.battle.enemy.type, A.battle.enemy.name) + '</div><div><strong>' + escapeHtml(A.battle.enemy.name) + '</strong><span>' + escapeHtml(A.battle.enemy.type) + '</span></div>';
      view.appendChild(enemyPortraitBox);
      view.appendChild(bar(A.battle.enemy.name + " · " + A.battle.enemy.type + floorTag, A.battle.enemy.hp, A.battle.enemy.maxHp, "enemy"));
      const breakMax = Math.max(1, Math.round(A.battle.enemy.maxHp * 0.28));
      const breakValue = Math.min(100, Math.round((A.battle.breakGauge || 0) / breakMax * 100));
      const breakWrap = document.createElement("div");
      breakWrap.className = "hp-row break-gauge";
      breakWrap.innerHTML = '<div class="hp-label">Rupture</div><div class="hp-track"><div class="hp-fill" style="width:' + breakValue + '%"></div></div><div class="hp-num">' + breakValue + '%</div>';
      view.appendChild(breakWrap);
      if (A.battle.staggered) {
        const broken = document.createElement("div");
        broken.className = "battle-break-alert";
        broken.textContent = "⛓ Ennemi déséquilibré — prochaine action interrompue";
        view.appendChild(broken);
      }
      const intent = A.battle.intent || A.enemyIntent(A.battle.enemy.type);
      const intentBox = document.createElement("div");
      intentBox.className = "battle-intent";
      intentBox.innerHTML = '<strong>⚠ Prochaine action : ' + escapeHtml(intent[0]) + '</strong><span>' + escapeHtml(intent[1]) + '</span>';
      view.appendChild(intentBox);
      const affinity = ENEMY_AFFINITY[A.battle.enemy.type] || "arcane";
      const affinityBox = document.createElement("div");
      affinityBox.className = "battle-affinity";
      affinityBox.textContent = ELEMENTS[affinity].icon + " Affinité ennemie : " + ELEMENTS[affinity].label + " · Faiblesse : " + (ELEMENTS[affinity].weak ? ELEMENTS[ELEMENTS[affinity].weak].label : "aucune");
      view.appendChild(affinityBox);
      const synergies = A.teamSynergies();
      if (synergies.length) {
        const synergyBox = document.createElement("div");
        synergyBox.className = "battle-synergy";
        synergyBox.innerHTML = "<strong>Synergie active</strong><span>" + synergies.map((x) => escapeHtml(x.name + " · " + x.desc)).join(" / ") + "</span>";
        view.appendChild(synergyBox);
      }

      const gwrap = document.createElement("div");
      gwrap.className = "hp-row gauge";
      gwrap.innerHTML =
        '<div class="hp-label">Ultime</div>' +
        '<div class="hp-track"><div style="width:' + A.battle.gauge + '%" class="hp-fill gauge-fill"></div></div>' +
        '<div class="hp-num">' + A.battle.gauge + "%</div>";
      view.appendChild(gwrap);

      A.battle.units.forEach((u, i) => {
        if (A.battle.hp[i] > 0) view.appendChild(bar(u.name, A.battle.hp[i], u.hp, "ally"));
        else {
          const ko = document.createElement("div");
          ko.className = "hp-row ko";
          ko.innerHTML = '<div class="hp-label">' + escapeHtml(u.name) + " — K.O.</div>";
          view.appendChild(ko);
        }
      });

      const hand = document.createElement("div");
      hand.className = "card-hand";
      A.battle.hand.forEach((card, i) => {
        const b = document.createElement("button");
        const c = CARD[card.type];
        b.className = "hand-card type-" + card.type;
        b.innerHTML = "<b>" + escapeHtml(c.label) + "</b><span>" + escapeHtml(A.battle.units[card.idx].name) + "</span>";
        b.addEventListener("click", () => A.playCard(i));
        hand.appendChild(b);
      });
      view.appendChild(hand);

      const actions = document.createElement("div");
      actions.className = "battle-actions";
      const ult = document.createElement("button");
      ult.className = "pull-btn ult" + (A.battle.gauge < 100 ? " disabled" : "");
      ult.textContent = "✦ Ultime (" + A.battle.gauge + "%)";
      ult.addEventListener("click", A.useUltimate);
      actions.appendChild(ult);
      const guard = document.createElement("button");
      guard.className = "pull-btn" + (A.battle.guard ? " disabled" : "");
      guard.textContent = A.battle.guard ? "🛡 Garde active" : "🛡 Garde d'équipe (1 action)";
      guard.disabled = A.battle.guard || A.battle.picks >= 3;
      guard.addEventListener("click", () => {
        if (!A.battle || A.battle.guard || A.battle.picks >= 3) return;
        A.battle.guard = true;
        A.battle.picks++;
        A.battle.log.unshift("🛡 L'équipe se met en garde : les dégâts reçus sont réduits de 35 % jusqu'à la fin du tour ennemi.");
        if (A.battle.picks >= 3) A.enemyTurn();
        A.renderBattle();
      });
      actions.appendChild(guard);
      view.appendChild(actions);
      if (A.battle.mode === "train") {
        const trow = document.createElement("div");
        trow.className = "battle-actions";
        const tquit = document.createElement("button");
        tquit.className = "pull-btn";
        tquit.textContent = "♢ Abandonner l'entraînement";
        tquit.addEventListener("click", () => { A.battle = null; A.renderTraining(); });
        trow.appendChild(tquit);
        view.appendChild(trow);
      }
    }

    const log = document.createElement("div");
    log.className = "battle-log";
    A.battle.log.slice(0, 8).forEach((line) => {
      const row = document.createElement("div");
      row.textContent = line;
      log.appendChild(row);
    });
    view.appendChild(log);
    return view;
  }

  Object.assign(A, { battleView });
});
