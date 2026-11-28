/* Astéria — Moteur de combat : cartes, dégâts, ultime, tour ennemi, fin de combat */
"use strict";

defineSection("combat", function (A) {
  const { EVENTS, SAVE_PREFIX, save, storyState } = A;

  function playCard(cardIdx) {
    if (!A.battle || A.battle.picks >= 3) return;
    const card = A.battle.hand[cardIdx];
    if (!card) return;
    A.battle.hand.splice(cardIdx, 1);
    A.battle.picks++;

    const c = CARD[card.type];
    const u = A.battle.units[card.idx];
    const gi = A.aliveIdx().includes(card.idx) ? card.idx : A.aliveIdx()[0];
    const unit = A.battle.units[gi];

    if (u.cls === "Soigneur") {
      A.trackDaily("cards");
      A.trackDaily("heals");
      const fdxHeal = (A.unitFx(u).heal || 0) / 100;
      const needy = A.aliveIdx().sort((a, b) => A.battle.hp[a] - A.battle.hp[b]);
      const wi = needy[0];
      const heal = Math.round(unit.atk * 0.30 * (u.id === "edele" ? 1.5 : 1) * (1 + fdxHeal) * (0.9 + Math.random() * 0.2));
      const healed = Math.min(A.battle.units[wi].hp - A.battle.hp[wi], heal);
      A.battle.hp[wi] = Math.min(A.battle.units[wi].hp, A.battle.hp[wi] + heal);
      A.battle.log.unshift(unit.name + " soigne " + A.battle.units[wi].name + " (+" + healed + " PV)");
      A.battle.gauge = Math.min(100, A.battle.gauge + 12);
      if (u.id === "nadila") A.battle.gauge = Math.min(100, A.battle.gauge + 5);
      OS.sfx.play("heal");
      if (A.battle.picks >= 3) enemyTurn();
      A.renderBattle();
      return;
    }

    A.trackDaily("cards");
    const fx = A.unitFx(u);
    let dmg = Math.round(unit.atk * c.mult * (0.9 + Math.random() * 0.3));
    dmg = Math.round(dmg * teamAtkMult() * (A.battle.storyMult || 1));
    if (fx.dmg) dmg = Math.round(dmg * (1 + fx.dmg / 100));
    let crit = false;
    const critBase = (u.cls === "Archer" ? 0.35 : 0.25) + (fx.crit || 0) / 100;
    const critChance = card.type === "V" ? (u.id === "aelis" ? 0.5 + (fx.crit || 0) / 100 : critBase) : 0;
    if (card.type === "V" && Math.random() < critChance) { dmg *= 2; crit = true; }
    if (u.cls === "Mage" && card.type === "B") dmg = Math.round(dmg * 1.3);
    if (u.cls === "Berserker") {
      const threshold = u.id === "draven" ? 0.7 : 0.5;
      const rage = (u.id === "draven" ? 1.3 : 1.2) + (fx.rage || 0) / 100;
      if (A.battle.hp[gi] < u.hp * threshold) dmg = Math.round(dmg * rage);
    }
    if (u.cls === "Tueur") dmg = Math.round(dmg * (u.id === "orlan" ? 1.45 : 1.30));
    if (u.id === "raiden" && A.battle.enemy.hp / A.battle.enemy.maxHp < 0.25) dmg = Math.round(dmg * 2);
    const execBonus = ((fx.execute || 0) + (fx.fureur || 0)) / 100;
    if (execBonus && A.battle.enemy.hp / A.battle.enemy.maxHp < 0.5) dmg = Math.round(dmg * (1 + execBonus));
    if (u.cls === "Héros" && A.battle.heroStacks && A.battle.heroStacks[gi] > 1) {
      const heroGrowth = ((u.id === "rin" || u.id === "graal") ? 0.08 : 0.05) + (fx.growth || 0) / 100;
      dmg = Math.round(dmg * (1 + heroGrowth * (A.battle.heroStacks[gi] - 1)));
    }
    if (u.id === "kaelith" && card.type === "V") dmg = Math.round(dmg * 1.4);

    const gaugeGain = (card.type === "B" ? (u.cls === "Mage" ? 28 : 22) : 8) + (fx.gauge || 0);
    A.battle.gauge = Math.min(100, A.battle.gauge + (A.battle.elite && A.battle.elite.id === "oriflamme" ? Math.round(gaugeGain * 0.8) : gaugeGain));
    if (u.id === "morgane") A.battle.gauge = Math.min(100, A.battle.gauge + 5);
    if (u.id === "vespera") A.battle.gauge = Math.min(100, A.battle.gauge + 6);
    if (u.id === "ravenne" && card.type === "B") {
      A.battle.curse++;
      A.battle.log.unshift(unit.name + " maudit l'ennemi (+" + (A.battle.curse * 10) + " % dégâts)");
    }

    OS.sfx.play(crit ? "crit" : card.type === "V" ? "quick" : card.type === "B" ? "arcane" : "hit");

    const hits = (u.id === "kairo" && Math.random() < 0.15) ? 2 : 1;
    let totalDealt = 0;
    for (let h = 0; h < hits; h++) {
      totalDealt += hitEnemy(hits === 2 ? Math.round(dmg * 0.75) : dmg, unit.name, (crit ? "CRIT ! " : "") + c.label + (hits === 2 && h === 1 ? " (double frappe !)" : ""), c.element);
      if (A.battle.enemy.hp <= 0) break;
    }
    if (u.id === "graal" && totalDealt > 0 && A.battle.enemy.hp > 0) {
      const graalTarget = A.aliveIdx().sort((a, b) => A.battle.hp[a] - A.battle.hp[b])[0];
      const healedD = Math.min(A.battle.units[graalTarget].hp - A.battle.hp[graalTarget], Math.round(totalDealt * 0.15 * (1 + (fx.heal || 0) / 100)));
      if (healedD > 0) {
        A.battle.hp[graalTarget] += healedD;
        A.battle.log.unshift(unit.name + " canalise les braises : soigne " + A.battle.units[graalTarget].name + " (+" + healedD + " PV)");
      }
    }
    if (u.id === "enzo" && card.type === "R" && A.battle.enemy.hp > 0) {
      A.battle.burn = Math.min(3, A.battle.burn + 1);
      A.battle.log.unshift(unit.name + " enflamme l'ennemi (brûlure ×" + A.battle.burn + ")");
    }

    if (A.battle.enemy.hp <= 0) return endBattle(true);
    if (A.battle.picks >= 3) enemyTurn();
    A.renderBattle();
  }

  function unitName(list) {
    return list.map((u) => u.name).join(" et ");
  }

  function teamSynergies() {
    const alive = A.battle.units.filter((u, i) => A.battle.hp[i] > 0);
    const classes = new Set(alive.map((u) => u.cls));
    const pairs = [];
    if (classes.has("Mage") && classes.has("Archer")) pairs.push({ id: "precision", name: "Convergence arcanique", desc: "+8 % dégâts d'équipe", atk: 0.08 });
    if (classes.has("Chevalier") && classes.has("Soigneur")) pairs.push({ id: "serment", name: "Serment protecteur", desc: "−10 % dégâts reçus", guard: 0.10 });
    if (classes.has("Berserker") && classes.has("Rôdeur")) pairs.push({ id: "traque", name: "Traque coordonnée", desc: "+6 % dégâts d'équipe", atk: 0.06 });
    return pairs;
  }

  function teamAtkMult() {
    let mult = 1;
    teamSynergies().forEach((synergy) => { mult += synergy.atk || 0; });
    A.battle.units.forEach((u, i) => {
      if (A.battle.hp[i] > 0) {
        if (u.id === "aldric") mult += 0.10;
        const fx = A.unitFx(u);
        if (fx.teamAtk) mult += fx.teamAtk / 100;
      }
    });
    mult += A.battle.valenFury * 0.30;
    return mult;
  }

  function hitEnemy(base, actorName, label, element) {
    let dmg = base;
    const affinity = ENEMY_AFFINITY[A.battle.enemy.type] || "arcane";
    if (element && ELEMENTS[element]) {
      if (ELEMENTS[element].strong === affinity) {
        dmg = Math.round(dmg * 1.25);
        A.battle.log.unshift("✧ Faiblesse exploitée : " + ELEMENTS[element].label + " frappe fort contre " + ELEMENTS[affinity].label + " (+25 %)");
      } else if (ELEMENTS[element].weak === affinity) {
        dmg = Math.round(dmg * 0.80);
        A.battle.log.unshift("Résistance : " + ELEMENTS[affinity].label + " atténue " + ELEMENTS[element].label + " (−20 %)");
      }
      if (A.battle.lastElement && A.battle.lastElement !== element) {
        dmg = Math.round(dmg * 1.15);
        A.battle.log.unshift("⚡ Réaction élémentaire : " + ELEMENTS[A.battle.lastElement].label + " + " + ELEMENTS[element].label + " (+15 %)");
      }
      A.battle.lastElement = element;
    }
    if (A.battle.enemy.type === "Golem") dmg = Math.round(dmg * 0.8);
    else if (A.battle.enemy.type === "Muraille") dmg = Math.round(dmg * 0.9);
    else if (A.battle.enemy.type === "Colosse de givre") dmg = Math.round(dmg * 0.85);
    dmg = Math.round(dmg * (1 + 0.10 * A.battle.curse));
    if (A.battle.mode === "train") A.battle.trainingDamage = (A.battle.trainingDamage || 0) + dmg;
    A.battle.enemy.hp = Math.max(0, A.battle.enemy.hp - dmg);
    A.battle.log.unshift(actorName + " (" + label + ") → " + dmg + " dégâts");

    // Jauge de rupture : les assauts coordonnés peuvent interrompre la riposte.
    if (A.battle.enemy.hp > 0 && !A.battle.staggered) {
      A.battle.breakGauge = (A.battle.breakGauge || 0) + dmg;
      const threshold = Math.max(1, Math.round(A.battle.enemy.maxHp * 0.28));
      if (A.battle.breakGauge >= threshold) {
        A.battle.breakGauge = 0;
        A.battle.staggered = true;
        A.battle.log.unshift("✦ RUPTURE ! " + A.battle.enemy.name + " est déséquilibré : sa prochaine action est interrompue.");
        OS.sfx.play("crit");
      }
    }
    return dmg;
  }

  function useUltimate() {
    if (!A.battle || A.battle.gauge < 100 || A.battle.picks >= 3) return;
    const si = A.aliveIdx().sort((a, b) => A.battle.units[b].atk - A.battle.units[a].atk)[0];
    const strongest = A.battle.units[si];
    const heroMult = A.battle.heroStacks && A.battle.heroStacks[si] > 1 ? (1 + (strongest.id === "rin" || strongest.id === "graal" ? 0.08 : 0.05) * (A.battle.heroStacks[si] - 1)) : 1;
    const dmg = Math.round(strongest.atk * 2.4 * heroMult * (1 + (A.unitFx(strongest).dmg || 0) / 100) * teamAtkMult() * (A.battle.storyMult || 1) * (0.95 + Math.random() * 0.1));
    // Les ultimes passent par le même pipeline que les cartes : résistances,
    // malédiction et jauge de rupture restent cohérentes quel que soit le type d’attaque.
    hitEnemy(dmg, strongest.name, "Ultime", null);
    A.battle.gauge = 0;
    A.battle.picks = 3;
    OS.sfx.play("ult");
    if (A.battle.enemy.hp <= 0) return endBattle(true);
    enemyTurn();
    A.renderBattle();
  }

  function attackAlly(ti, raw) {
    const target = A.battle.units[ti];
    const dodgeChance = (target.id === "okatsuro" ? 0.40 : target.cls === "Rôdeur" ? 0.25 : 0) + (A.unitFx(target).esquive || 0) / 100;
    if (Math.random() < dodgeChance) {
      A.battle.log.unshift(target.name + " esquive la riposte !");
      return 0;
    }
    const shieldBearer = A.battle.units.findIndex((u, i) => u.id === "seraphine" && A.battle.hp[i] > 0);
    if (shieldBearer !== ti && shieldBearer !== -1 && Math.random() < 0.20) {
      A.battle.log.unshift("Séraphine dévie l'attaque avec son bouclier !");
      return 0;
    }
    let dmg = A.battle.guard ? Math.round(raw * 0.65) : raw;
    const protection = teamSynergies().find((synergy) => synergy.guard);
    if (protection) {
      dmg = Math.round(dmg * (1 - protection.guard));
      A.battle.log.unshift(protection.name + " : dégâts réduits de " + Math.round(protection.guard * 100) + " %");
    }
    const defenders = A.battle.units.filter((u, i) => u.cls === "Défenseur" && A.battle.hp[i] > 0);
    if (defenders.length) {
      const cut = Math.min(0.30, defenders.reduce((s, u) => s + (u.id === "bastien" ? 0.15 : 0.10) + (A.unitFx(u).rempart || 0) / 100, 0));
      dmg = Math.round(dmg * (1 - cut));
      A.battle.log.unshift(unitName(defenders) + " encaisse : dégâts réduits de " + Math.round(cut * 100) + " %");
    }
    if (target.cls === "Chevalier") dmg = Math.round(dmg * 0.75);
    A.battle.hp[ti] = Math.max(0, A.battle.hp[ti] - dmg);
    A.battle.log.unshift(A.battle.enemy.name + " frappe " + target.name + " → " + dmg + " dégâts");
    if (A.battle.elite && A.battle.elite.id === "siphon" && dmg > 0) {
      const heal = Math.round(dmg * 0.5);
      A.battle.enemy.hp = Math.min(A.battle.enemy.maxHp, A.battle.enemy.hp + heal);
      A.battle.log.unshift("Siphon d'âmes : le boss absorbe " + heal + " PV");
    }

    const RENVOI = {
      gauvin: ["serment d'acier (renvoi)", 0.30],
      barrok: ["poing élastique (renvoi)", 0.35],
      takumi: ["garde-rapprochée (renvoi)", 0.20],
      graal: ["héritage des braises (renvoi)", 0.35],
    };
    const renvoiPct = RENVOI[target.id] ? RENVOI[target.id][1] + (A.unitFx(target).renvoi || 0) / 100 : (A.unitFx(target).renvoi || 0) / 100;
    if (renvoiPct > 0 && A.battle.enemy.hp > 0) {
      hitEnemy(Math.round(dmg * renvoiPct), target.name, RENVOI[target.id] ? RENVOI[target.id][0] : "passif (renvoi)");
    }
    if (A.battle.hp[ti] === 0 && A.battle.enemy.hp > 0) {
      A.battle.log.unshift(target.name + " tombe K.O.");
      const valenAlive = A.battle.units.some((u, i) => u.id === "valen" && A.battle.hp[i] > 0);
      if (valenAlive) {
        A.battle.valenFury++;
        A.battle.log.unshift("Valen rugit de douleur : +" + (A.battle.valenFury * 30) + " % d'ATK pour lui");
      }
    }
    return dmg;
  }

  function enemyTurn() {
    const targets = A.aliveIdx();
    if (!targets.length) return endBattle(false);
    // Une rupture annule la riposte annoncée, mais n'efface pas les dégâts périodiques.
    if (A.battle.staggered) {
      A.battle.staggered = false;
      A.battle.log.unshift("⛓ " + A.battle.enemy.name + " perd son tour : rupture de posture !");
      if (A.battle.burn > 0 && A.battle.enemy.hp > 0) {
        const burnDmg = Math.round(A.battle.enemy.maxHp * 0.04 * A.battle.burn);
        A.battle.enemy.hp = Math.max(0, A.battle.enemy.hp - burnDmg);
        A.battle.log.unshift("Brûlure → " + burnDmg + " dégâts");
        if (A.battle.enemy.hp <= 0) return endBattle(true);
      }
      A.battle.guard = false;
      A.battle.intent = A.enemyIntent(A.battle.enemy.type);
      A.newHand();
      return;
    }
    const type = A.battle.enemy.type;
    let ti;
    switch (type) {
      case "Brute": {
        const tkBrute = targets.filter((i) => A.battle.units[i].cls === "Tueur");
        ti = tkBrute.length ? tkBrute[0] : targets.sort((a, b) => A.battle.hp[a] - A.battle.hp[b])[0];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 1.2 * (0.85 + Math.random() * 0.25)));
        break;
      }
      case "Assassin":
        ti = targets.sort((a, b) => A.battle.units[b].atk - A.battle.units[a].atk)[0];
        let raw = A.battle.enemy.atk * (0.8 + Math.random() * 0.3);
        if (Math.random() < 0.2) {
          raw *= 1.8;
          attackAlly(ti, Math.round(raw));
          A.battle.log.unshift("Assassinat critique !");
        } else {
          attackAlly(ti, Math.round(raw));
        }
        break;
      case "Sorcier":
        A.battle.log.unshift("Le Sorcier embrase toute l'équipe !");
        targets.forEach((i) => {
          attackAlly(i, Math.round(A.battle.enemy.atk * 0.6 * (0.9 + Math.random() * 0.25)));
        });
        break;
      case "Capitaine":
        ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * (0.8 + Math.random() * 0.4)));
        A.battle.enemy.atk = Math.round(A.battle.enemy.atk * 1.04);
        A.battle.log.unshift("Le Capitaine joue de la corne : il frappe plus fort au tour suivant (+4 %)");
        break;
      case "Oracle": {
        const heal = Math.round(A.battle.enemy.maxHp * 0.04);
        A.battle.enemy.hp = Math.min(A.battle.enemy.maxHp, A.battle.enemy.hp + heal);
        A.battle.log.unshift("L'Oracle prie : +" + heal + " PV régénérés");
        ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 0.85 * (0.8 + Math.random() * 0.4)));
        break;
      }
      case "Invocateur": {
        const tkInv = targets.filter((i) => A.battle.units[i].cls === "Tueur");
        ti = tkInv.length && Math.random() < 0.4 ? tkInv[0] : targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 0.75 * (0.8 + Math.random() * 0.4)));
        const restants = A.aliveIdx();
        if (restants.length) {
          const t2 = restants[Math.floor(Math.random() * restants.length)];
          attackAlly(t2, Math.round(A.battle.enemy.atk * 0.5 * (0.8 + Math.random() * 0.4)));
          A.battle.log.unshift("Rituel : une ombre invoquée frappe à son tour !");
        }
        break;
      }
      case "Fantassin": {
        ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 0.6 * (0.85 + Math.random() * 0.25)));
        const restantsD = A.aliveIdx();
        if (restantsD.length) attackAlly(restantsD[Math.floor(Math.random() * restantsD.length)], Math.round(A.battle.enemy.atk * 0.6 * (0.85 + Math.random() * 0.25)));
        A.battle.log.unshift("Rythme de fer : le Fantassin frappe deux fois !");
        break;
      }
      case "Nécromant": {
        const healN = Math.round(A.battle.enemy.maxHp * 0.03);
        A.battle.enemy.hp = Math.min(A.battle.enemy.maxHp, A.battle.enemy.hp + healN);
        A.battle.log.unshift("Juste funeste : le Nécromant absorbe " + healN + " PV");
        ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 0.9 * (0.8 + Math.random() * 0.4)));
        break;
      }
      case "Banshee": {
        A.battle.gauge = Math.max(0, Math.round(A.battle.gauge * 0.88));
        A.battle.log.unshift("Hurlement : la Banshee draine 12 % de votre jauge d'Ultime !");
        ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 0.85 * (0.8 + Math.random() * 0.4)));
        break;
      }
      case "Sanguinaire": {
        const ts = targets.slice().sort((a, b) => (A.battle.hp[a] / A.battle.units[a].hp) - (A.battle.hp[b] / A.battle.units[b].hp));
        ti = ts[0];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 1.35 * (0.85 + Math.random() * 0.25)));
        A.battle.log.unshift("Soif de sang : le Sanguinaire s'acharne sur les blessés !");
        break;
      }
      case "Colosse de givre": {
        ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * (0.8 + Math.random() * 0.25)));
        break;
      }
      default: {
        const tk = targets.filter((i) => A.battle.units[i].cls === "Tueur");
        if (tk.length && Math.random() < 0.6) ti = tk[0];
        else ti = targets[Math.floor(Math.random() * targets.length)];
        attackAlly(ti, Math.round(A.battle.enemy.atk * 0.9 * (0.8 + Math.random() * 0.4)));
      }
    }
    if (A.battle.burn > 0 && A.battle.enemy.hp > 0) {
      const burnDmg = Math.round(A.battle.enemy.maxHp * 0.04 * A.battle.burn);
      A.battle.enemy.hp = Math.max(0, A.battle.enemy.hp - burnDmg);
      A.battle.log.unshift("Brûlure → " + burnDmg + " dégâts");
      if (A.battle.enemy.hp <= 0) return endBattle(true);
    }
    if (A.battle.enemy.hp > 0 && A.battle.elite) {
      if (A.battle.elite.id === "meute") {
        const remaining = A.aliveIdx();
        if (remaining.length) {
          const t2 = remaining[Math.floor(Math.random() * remaining.length)];
          attackAlly(t2, Math.round(A.battle.enemy.atk * 0.6 * (0.8 + Math.random() * 0.4)));
          A.battle.log.unshift("Chasse en meute : un second prédateur bondit !");
        }
      } else if (A.battle.elite.id === "massue") {
        A.battle.enemy.atk = Math.round(A.battle.enemy.atk * 1.06);
        A.battle.log.unshift("Massue écrasante : +6 % d'ATK (cumul)");
      } else if (A.battle.elite.id === "oriflamme") {
        A.battle.log.unshift("L'oriflamme maudite opprime vos cartes…");
      } else if (A.battle.elite.id === "souffle") {
        A.battle.log.unshift("Souffle de cendres : l'équipe étouffe sous les braises !");
        A.aliveIdx().forEach((i) => {
          A.battle.hp[i] = Math.max(0, A.battle.hp[i] - Math.round(A.battle.units[i].hp * 0.03));
          if (A.battle.hp[i] === 0) A.battle.log.unshift(A.battle.units[i].name + " tombe K.O.");
        });
      } else if (A.battle.elite.id === "veil") {
        A.battle.gauge = Math.max(0, Math.round(A.battle.gauge * 0.88));
        A.battle.log.unshift("Voile d'ombre : votre jauge d'Ultime est drainée !");
      }
    }
    if (!A.aliveIdx().length) return endBattle(false);
    A.battle.guard = false;
    A.battle.intent = A.enemyIntent(A.battle.enemy.type);
    A.newHand();
  }

  function endBattle(win) {
    if (A.battle.mode === "train") {
      A.battle.over = true;
      A.battle.log.unshift(win ? "Adversaire vaincu ! Test réussi — aucun gain ni progression enregistrée." : "Votre héros est K.O. — test terminé, aucune perte ni progression enregistrée.");
      OS.sfx.play(win ? "victory" : "defeat");
      A.renderBattle();
      return;
    }
    if (win && A.battle.mode === "infini") return advanceFloor();
    if (win && A.battle.mode === "raid" && A.battle.raidPhase < 3) {
      A.raid.cleared = Math.max(A.raid.cleared || 0, A.battle.raidPhase);
      A.persistRaid();
      const ph = RAID_PHASES[A.battle.raidPhase];
      A.battle.raidPhase++;
      A.battle.enemy = { name: ph.name, type: ph.type, hp: ph.hp, maxHp: ph.hp, atk: ph.atk };
      A.battle.elite = ph.elite;
      A.battle.hp = A.battle.units.map((u) => u.hp);
      A.battle.breakGauge = 0;
      A.battle.staggered = false;
      A.battle.guard = false;
      A.battle.intent = A.enemyIntent(ph.type);
      A.battle.gauge = Math.min(100, A.battle.gauge + 30);
      A.battle.curse = 0;
      A.battle.burn = 0;
      const wonPhases = A.battle.raidPhase - 1;
      A.gainLoot({ cristal: 1, ...A.classMatGains(1) });
      A.battle.log.unshift("Phase " + wonPhases + " franchie ! +1 Cristal de relique. L'équipe est restaurée.");
      A.battle.log.unshift("----- RAID · Phase " + A.battle.raidPhase + "/3 : " + ph.name + " -----");
      if (A.battle.elite) A.battle.log.unshift("[Élite] " + A.battle.elite.name + " : " + A.battle.elite.desc);
      A.newHand();
      A.renderBattle();
      return;
    }
    let reward;
    if (A.battle.mode === "infini") {
      // Récompense progressive : le gain suit la courbe de danger sans exploser.
      reward = Math.round(3 + A.battle.floor * 2 + Math.pow(A.battle.floor, 1.28));
      if (A.battle.floor > A.infiniteBest) {
        A.infiniteBest = A.battle.floor;
        OS.store.set(SAVE_PREFIX + "-infinite-best", A.infiniteBest);
        A.battle.log.unshift("Nouveau record d'étages : " + A.infiniteBest + " !");
      }
    } else if (A.battle.mode === "histoire") {
      reward = win ? A.battle.enemy.reward : 2;
      if (win && A.battle.storyBoss) {
        A.battle.freshWin = storyState.done <= A.battle.storyChapter;
        storyState.done = Math.max(storyState.done, A.battle.storyChapter + 1);
        storyState.bossBeaten = storyState.bossBeaten || {};
        const diffIdx = Math.max(0, Object.keys(STORY_DIFFS).indexOf(storyState.diff));
        const before = A.bannersUnlockedCount();
        storyState.bossBeaten[A.battle.storyChapter] = Math.max(storyState.bossBeaten[A.battle.storyChapter] || 0, diffIdx + 1);
        A.persistStory();
        const after = A.bannersUnlockedCount();
        if (after > before) {
          save.quartz += 25;
          A.persist();
          A.battle.log.unshift("✦ Bannière débloquée : " + BANNERS[after - 1].name + " (+25 ◆)");
          OS.notify("🏆", "#6b4f2a", "Salle des trophées", "Bannière débloquée : " + BANNERS[after - 1].name, 5000);
        }
        if (A.battle.storyChapter === STORY.length - 1 && !storyState.cleared.includes(storyState.diff)) {
          storyState.cleared.push(storyState.diff);
          A.persistStory();
          const nxt = DIFF_ORDER[DIFF_ORDER.indexOf(storyState.diff) + 1];
          if (nxt) A.battle.log.unshift("✨ Difficulté " + STORY_DIFFS[storyState.diff].label + " terminée — " + STORY_DIFFS[nxt].label + " déverrouillée !");
          else A.battle.log.unshift("✨ Histoire entièrement bouclée en Enfer+ : il n'y a rien au-dessus.");
        }
        if (A.battle.storyChapter === 11 && storyState.diff === "enferPlus" && !save.owned.graal) {
          save.owned.graal = 1;
          save.quartz += 50;
          A.persist();
          OS.sfx.play("ssr");
          OS.notify("✦", "#8c2f2f", "Le Graal", "Astrée, Héritière des braises (SS) vous rejoint !", 6000);
          A.battle.log.unshift("✦ Dragon des cendres vaincu en Enfer+ : Astrée, Héritière des braises (SS) rejoint votre collection ! (+50 ◆)");
        }
        const gains = { larme: diffIdx >= 4 ? 3 : diffIdx >= 2 ? 2 : 1 };
        if (diffIdx === 3) gains.couronne = 1;
        if (diffIdx >= 4) gains.couronne = 2;
        if (diffIdx >= 4) gains.elixir = storyState.diff === "enferPlus" ? 2 : 1;
        if (diffIdx >= 4 && storyState.diff === "enferPlus") gains.sceau = 2;
        gains.poussiere = 2 + Math.floor(diffIdx / 2);
        if (diffIdx >= 4) gains.cristal = storyState.diff === "enferPlus" ? 2 : 1;
        else if (diffIdx >= 2) gains.cristal = 1;
        Object.assign(gains, A.classMatGains(1 + Math.floor(diffIdx / 2)));
        A.battle.log.unshift("Butin : " + A.gainLoot(gains));
        A.battle.log.unshift("Boss vaincu ! Le récit continue (+" + reward + " ◆)");
        A.trackDaily("story");
      } else if (win) {
        const chapterTier = Math.floor((A.battle.storyChapter || 0) / 3);
        const gains = { larme: 1 + Math.floor(chapterTier / 2), poussiere: 1 + chapterTier };
        if (chapterTier >= 1) gains.eclat = 1;
        if (chapterTier >= 2) gains.cristal = 1;
        Object.assign(gains, A.classMatGains(1 + Math.floor(chapterTier / 2)));
        A.battle.log.unshift("Butin d'escarmouche : " + A.gainLoot(gains));
        A.battle.log.unshift("Escarmouche remportée ! Le chemin est dégagé.");
      }
    } else if (A.battle.mode === "raid") {
      reward = win ? 40 : 10;
      if (win) {
        A.raid.cleared = 3;
        A.persistRaid();
        A.battle.log.unshift("Raid terminé ! Le coffre hebdomadaire est réclamable dans les Quêtes.");
        if (!A.raid.clearedNotified) {
          A.raid.clearedNotified = true;
          A.persistRaid();
          OS.notify("⚔", "#3bd4c4", "Raid hebdomadaire", "3/3 phases ! Coffre réclamable dans Quêtes.", 5000);
        }
      } else {
        A.raid.cleared = Math.max(A.raid.cleared || 0, A.battle.raidPhase - 1);
        A.persistRaid();
        A.battle.log.unshift("Le Raid s'arrête ici… (" + Math.max(0, A.battle.raidPhase - 1) + "/3 phases) — reprenez avec un autre Élixir.");
      }
    } else {
      reward = win ? TIER[A.battle.tier].reward : 2;
      if (win) {
        const gains = { eclat: A.battle.tier === "facile" ? 1 : A.battle.tier === "normal" ? 2 : 3 };
        if (A.battle.tier === "normal" && Math.random() < 0.3) gains.eclat++;
        gains.poussiere = A.battle.tier === "facile" ? 1 : 2;
        if (A.battle.tier === "dur") { gains.couronne = 1; gains.elixir = 1; gains.cristal = 1; }
        Object.assign(gains, A.classMatGains(A.battle.tier === "facile" ? 1 : A.battle.tier === "normal" ? 2 : 3));
        A.battle.log.unshift("Butin : " + A.gainLoot(gains));
        A.trackDaily("wins");
      }
    }
    if (win && A.eventMult() > 1) {
      reward = Math.round(reward * A.eventMult());
      A.battle.log.unshift("💰 " + EVENTS.fortune.name + " : récompense doublée !");
    }
    OS.sfx.play(win ? "victory" : "defeat");
    save.quartz += reward;
    A.persist();
    A.battle.log.unshift(win ? "Victoire ! +" + reward + " ◆" : "Défaite… +" + reward + " ◆ (réconfort)");
    A.battle.over = true;
    A.renderBattle();
  }

  function advanceFloor() {
    const clearedFloor = A.battle.floor;
    const baseQuartz = Math.round(3 + clearedFloor * 2 + Math.pow(clearedFloor, 1.28));
    const quartzReward = Math.round(baseQuartz * A.eventMult());
    save.quartz += quartzReward;
    A.persist();
    if (clearedFloor > A.infiniteBest) {
      A.infiniteBest = clearedFloor;
      OS.store.set(SAVE_PREFIX + "-infinite-best", A.infiniteBest);
      A.battle.log.unshift("Nouveau record d'étages : " + A.infiniteBest + " !");
    }
    A.battle.log.unshift("Récompense de l'étage " + clearedFloor + " : +" + quartzReward + " ◆");
    A.battle.floor++;
    A.trackDaily("floor", A.battle.floor, "abs");
    const flGain = {
      coeur: 1 + Math.floor((A.battle.floor - 1) / 6),
      poussiere: 1 + Math.floor((A.battle.floor - 1) / 4),
      ...A.classMatGains(1 + Math.floor((A.battle.floor - 1) / 5)),
    };
    if (A.battle.floor % 5 === 0) {
      flGain.elixir = 1 + Math.floor(A.battle.floor / 20);
      flGain.cristal = 1 + Math.floor(A.battle.floor / 25);
    }
    A.battle.log.unshift("Butin : " + A.gainLoot(flGain));
    A.persist();
    const quartzPreview = Math.round(3 + A.battle.floor * 2 + Math.pow(A.battle.floor, 1.28));
    A.battle.log.unshift("--- Étage " + A.battle.floor + " franchi · prochaine victoire : +" + quartzPreview + " ◆ ---");
    A.battle.hp = A.battle.units.map((u, i) => Math.min(u.hp, A.battle.hp[i] + Math.round(u.hp * 0.25)));
    A.battle.gauge = Math.min(100, A.battle.gauge + 15);
    A.battle.curse = 0;
    A.battle.burn = 0;
    // Courbe infinie : PV et ATQ montent à chaque étage ; les paliers
    // renforcent davantage l'ATQ pour obliger à adapter la composition.
    const scale = Math.pow(1.18, A.battle.floor - 1);
    const attackScale = Math.pow(1.105, A.battle.floor - 1) * (1 + Math.floor((A.battle.floor - 1) / 5) * 0.06);
    const etype = Object.keys(ENEMY_TYPES)[Math.floor(Math.random() * Object.keys(ENEMY_TYPES).length)];
    const name = ENEMY_NAMES[Math.floor(Math.random() * ENEMY_NAMES.length)];
    const golemMult = etype === "Golem" ? 1.15 : 1;
    A.battle.enemy = { name, type: etype, hp: Math.round(TIER.infini.hp * golemMult * scale), maxHp: Math.round(TIER.infini.hp * golemMult * scale), atk: Math.round(TIER.infini.atk * attackScale) };
    A.battle.log.unshift(A.battle.enemy.name + " [" + etype + "] arrive · " + ENEMY_TYPES[etype].desc);
    A.newHand();
    A.renderBattle();
  }

  Object.assign(A, { enemyTurn, playCard, teamSynergies, useUltimate });
});
