/* Astéria — Mode Histoire : chapitres, scènes, dialogues, combats narratifs, difficultés */
"use strict";

defineSection("story", function (A) {
  const { SAVE_PREFIX, content, save, storyState, tabStory } = A;

  function bannersUnlockedCount() {
    const beaten = storyState.bossBeaten || {};
    let n = 0;
    for (let t = 0; t < BANNERS.length; t++) {
      if (BOSS_IDX.every((i) => (beaten[i] || 0) >= t + 1)) n = t + 1;
    }
    return n;
  }

  let storyScene = null;
  let typeTimer = null;

  function clearTyping() {
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
  }

  function storyBackBtn() {
    const b = document.createElement("button");
    b.className = "story-back";
    b.textContent = "↩ Tous les chapitres";
    b.addEventListener("click", () => { OS.sfx.play("page"); renderStory(); });
    return b;
  }

  function storyMusicToggle() {
    const b = document.createElement("button");
    b.className = "music-toggle";
    b.textContent = "♪ Musique : " + (storyState.music ? "ON" : "OFF");
    b.addEventListener("click", () => {
      storyState.music = !storyState.music;
      A.persistStory();
      OS.sfx.setMusic(storyState.music);
      renderStory();
    });
    return b;
  }

  function storyChapterList() {
    const acts = [];
    STORY.forEach((ch, i) => {
      if (!acts.length || acts[acts.length - 1].name !== ch.act) acts.push({ name: ch.act, heads: [], first: i });
    });
    const wrap = document.createElement("div");
    acts.forEach((act) => {
      const head = document.createElement("div");
      head.className = "story-act";
      head.textContent = act.name;
      wrap.appendChild(head);
      const list = document.createElement("div");
      list.className = "story-list";
      STORY.forEach((ch, i) => {
        if (ch.act !== act.name) return;
        const c = document.createElement("button");
        const locked = i > storyState.done;
        const done = i < storyState.done;
        c.className = "story-chapter" + (locked ? " locked" : "") + (done ? " done" : "");
        // Miniature : le décor propre au chapitre, sans personnages.
        const thumb = OS.art.scene({ art: ch.scene.art, sky: ch.scene.sky, ground: ch.scene.ground, sunX: ch.scene.sunX });
        c.innerHTML = '<span class="story-chapter-art">' + thumb + '</span><span class="story-chapter-copy"><b>' + (i + 1) + ". " + escapeHtml(ch.title) + '</b><small>' + (done ? "✓ terminé" : locked ? "verrouillé" : "▶ jouer") + "</small></span>";
        if (!locked) c.addEventListener("click", () => { OS.sfx.play("page"); openScene(i); });
        list.appendChild(c);
      });
      wrap.appendChild(list);
    });
    return wrap;
  }

  function renderStory() {
    clearTyping();
    // Une victoire/défaite d'histoire est terminée : sortir du combat avant
    // de revenir à la carte évite de conserver une équipe de combat obsolète.
    if (A.battle && A.battle.mode === "histoire" && A.battle.over) A.battle = null;
    A.setActiveTab(tabStory);
    content.innerHTML = "";
    content.appendChild(A.quartzBar());
    if (storyState.music) OS.sfx.setMusic(true);

    const hint = document.createElement("div");
    hint.className = "team-hint";
    hint.textContent = "Mode Histoire — 18 niveaux jouables : dialogues, escarmouches, boss et progression de chapitre.";
    content.appendChild(hint);

    const shelf = document.createElement("div");
    shelf.className = "story-banners";
    BANNERS.forEach((bn, t) => {
      const slot = document.createElement("div");
      const unlocked = bannersUnlockedCount() > t;
      slot.className = "banner-slot" + (unlocked ? " unlocked" : " locked");
      slot.innerHTML = bannerSvg(bn.color, !unlocked) + "<span>" + escapeHtml(unlocked ? bn.name : "Bannière scellée") + "</span>";
      shelf.appendChild(slot);
    });
    content.appendChild(shelf);

    const diffTitle = document.createElement("div");
    diffTitle.className = "team-hint";
    diffTitle.textContent = "Difficulté des boss d'histoire :";
    content.appendChild(diffTitle);
    const diffRow = document.createElement("div");
    diffRow.className = "pull-row diff-row";
    Object.keys(STORY_DIFFS).forEach((key) => {
      const d = STORY_DIFFS[key];
      const b = document.createElement("button");
      const locked = !diffUnlockedSt(storyState, key);
      b.className = "pull-btn tier-" + key + (storyState.diff === key ? " active-diff" : "") + (locked ? " locked" : "");
      b.innerHTML = locked
        ? escapeHtml(d.label) + "<br><small>🔒 toute l'histoire d'abord en " + escapeHtml(STORY_DIFFS[key === "enferPlus" ? "enfer" : key].label.toLowerCase()) + "</small>"
        : escapeHtml(d.label) + "<br><small>boss ×" + String(d.hp).replace(".", ",") + " · ◆ ×" + String(d.rw).replace(".", ",") + "</small>";
      if (!locked) b.addEventListener("click", () => {
        storyState.diff = key;
        A.persistStory();
        document.dispatchEvent(new Event("asteria-diff"));
        OS.sfx.play("ui");
        renderStory();
      });
      diffRow.appendChild(b);
    });
    content.appendChild(diffRow);

    if (storyState.blessing) {
      const bl = document.createElement("div");
      bl.className = "story-blessing";
      bl.textContent = "✧ Bénédiction : " + BLESSINGS[storyState.blessing];
      content.appendChild(bl);
    }

    content.appendChild(storyMusicToggle());
    content.appendChild(storyChapterList());
  }

  function openScene(i, step) {
    storyScene = { idx: i, step: step || 0 };
    renderScene();
  }

  function typeCurrentLine(el, text) {
    const storyRaw = OS.store.get("story-speed", null);
    const raw = storyRaw === null || storyRaw === "instant" ? OS.store.get("game-speed", 1) : storyRaw;
    if (storyRaw === "instant") {
      el.textContent = text;
      return;
    }
    const speed = Math.max(0.5, Number(raw) || 1);
    let pos = Math.min(2, text.length);
    el.textContent = text.slice(0, pos);
    typeTimer = setInterval(() => {
      pos += 2;
      el.textContent = text.slice(0, pos);
      if (pos % 8 === 0) OS.sfx.play("type");
      if (pos >= text.length) {
        el.textContent = text;
        clearTyping();
      }
    }, Math.max(8, Math.round(30 / speed)));
  }

  function renderScene() {
    clearTyping();
    A.setActiveTab(tabStory);
    if (!storyScene || !STORY[storyScene.idx] || !STORY[storyScene.idx].events[storyScene.step]) {
      renderStory();
      return;
    }
    const ch = STORY[storyScene.idx];
    const ev = ch.events[storyScene.step];
    content.innerHTML = "";
    content.appendChild(A.quartzBar());
    content.appendChild(storyBackBtn());

    const art = document.createElement("div");
    art.className = "story-art-box";
    art.innerHTML = OS.art.scene(sceneWithTeam(ch.scene));
    content.appendChild(art);
    const actorStrip = document.createElement("div");
    actorStrip.className = "story-actor-strip";
    const cast = [];
    ch.events.forEach((event) => {
      if (event.s && !cast.some((entry) => entry.name === event.s)) cast.push({ name: event.s, boss: false });
      if (event.boss && !cast.some((entry) => entry.name === event.boss.name)) cast.push({ name: event.boss.name, boss: true, type: event.boss.type });
      if (event.fight && !cast.some((entry) => entry.name === event.fight.name)) cast.push({ name: event.fight.name, boss: true, type: event.fight.type });
    });
    cast.forEach((actor) => {
      const actorCard = document.createElement("div");
      actorCard.className = "story-actor";
      const known = UNITS.find((u) => u.name === actor.name);
      const bossEvent = ch.events.find((event) => (event.boss || event.fight) && ((event.boss || event.fight).name === actor.name || actor.name.toLowerCase().includes((event.boss || event.fight).name.toLowerCase()) || (event.boss || event.fight).name.toLowerCase().startsWith(actor.name.toLowerCase())));
      const isEnemy = actor.boss || !!bossEvent || actor.name === "Gortak";
      const portrait = isEnemy
        ? enemyPortraitMarkup(actor.type || (bossEvent && bossEvent.boss.type) || "Brute", actor.name)
        : heroPortraitMarkup(known ? known.id : "story-" + artSlug(actor.name));
      actorCard.innerHTML = portrait + '<span>' + portraitEscape(actor.name) + '</span>';
      actorStrip.appendChild(actorCard);
    });
    if (actorStrip.childElementCount) content.appendChild(actorStrip);

    const title = document.createElement("div");
    title.className = "story-title";
    title.textContent = (storyScene.idx + 1) + ". " + ch.title;
    content.appendChild(title);

    if (ev.q) {
      const text = document.createElement("div");
      text.className = "story-text";
      const line = document.createElement("div");
      line.className = "story-line current";
      text.appendChild(line);
      content.appendChild(text);
      typeCurrentLine(line, ev.q);

      const box = document.createElement("div");
      box.className = "story-choices";
      ev.opts.forEach((o) => {
        const opt = document.createElement("button");
        opt.className = "story-choice";
        opt.innerHTML = "<b>" + escapeHtml(o.label) + "</b><small>" + escapeHtml(BLESSINGS[o.blessing]) + "</small>";
        opt.addEventListener("click", () => {
          storyState.blessing = o.blessing;
          A.persistStory();
          OS.sfx.play("unlock");
          advanceScene();
        });
        box.appendChild(opt);
      });
      content.appendChild(box);
    } else if (ev.boss || ev.fight) {
      const encounter = ev.boss || ev.fight;
      const isBoss = !!ev.boss;
      const text = document.createElement("div");
      text.className = "story-text";
      const line = document.createElement("div");
      line.className = "story-line current";
      text.appendChild(line);
      content.appendChild(text);
      const bossPortrait = document.createElement("div");
      bossPortrait.className = "story-boss-portrait";
      bossPortrait.innerHTML = enemyPortraitMarkup(encounter.type, encounter.name) + '<span>' + escapeHtml(encounter.name) + " · " + escapeHtml(encounter.type) + '</span>';
      content.appendChild(bossPortrait);
      typeCurrentLine(line, encounter.intro);

      const boss = document.createElement("button");
      boss.className = "pull-btn tier-infini story-boss";
      boss.textContent = isBoss ? "⚔ Affronter le boss : " + encounter.name : "⚔ Combattre : " + encounter.name;
      boss.addEventListener("click", () => startStoryBattle(encounter, isBoss));
      content.appendChild(boss);
    } else {
      const text = document.createElement("div");
      text.className = "story-text";
      if (ev.s) {
        const speaker = document.createElement("div");
        speaker.className = "story-speaker-card";
        const known = UNITS.find((u) => u.name === ev.s);
        const bossEvent = ch.events.find((event) => event.boss && (event.boss.name === ev.s || ev.s.toLowerCase().includes(event.boss.name.toLowerCase()) || event.boss.name.toLowerCase().startsWith(ev.s.toLowerCase())));
        const speakerPortrait = bossEvent || ev.s === "Gortak"
          ? enemyPortraitMarkup((bossEvent && bossEvent.boss.type) || "Brute", ev.s)
          : heroPortraitMarkup(known ? known.id : "story-" + artSlug(ev.s));
        speaker.innerHTML = speakerPortrait + '<span>' + portraitEscape(ev.s) + '</span>';
        text.appendChild(speaker);
      }
      const line = document.createElement("div");
      line.className = "story-line current" + (ev.s ? "" : " narration");
      text.appendChild(line);
      content.appendChild(text);
      typeCurrentLine(line, ev.t);

      const next = document.createElement("button");
      next.className = "pull-btn story-next";
      next.textContent = "Suivant ▸";
      next.addEventListener("click", advanceScene);
      content.appendChild(next);
    }
  }

  function advanceScene() {
    const ch = STORY[storyScene.idx];
    if (storyScene.step < ch.events.length - 1) {
      storyScene.step++;
      OS.sfx.play("page");
      renderScene();
    } else {
      const gained = completeChapter(storyScene.idx);
      renderDoneChapter(storyScene.idx, gained > 0 ? "+8 ◆ gagnés" : "déjà lu");
    }
  }

  function completeChapter(i) {
    if (storyState.done <= i) {
      storyState.done = i + 1;
      A.persistStory();
      save.quartz += 8;
      A.persist();
      OS.sfx.play("unlock");
      return 8;
    }
    return 0;
  }

  function renderDoneChapter(i, subtitle) {
    clearTyping();
    A.setActiveTab(tabStory);
    const ch = STORY[i];
    if (!ch) { renderStory(); return; }
    content.innerHTML = "";
    content.appendChild(A.quartzBar());

    const art = document.createElement("div");
    art.className = "story-art-box";
    art.innerHTML = OS.art.scene(sceneWithTeam(ch.scene));
    content.appendChild(art);

    const done = document.createElement("div");
    done.className = "battle-result win";
    done.textContent = i === STORY.length - 1 ? "✓ FIN DE L'HISTOIRE — " + subtitle : "✓ CHAPITRE TERMINÉ — " + subtitle;
    content.appendChild(done);

    if (i + 1 < STORY.length) {
      const nx = document.createElement("button");
      nx.className = "pull-btn story-next";
      nx.textContent = "Chapitre suivant ▸";
      nx.addEventListener("click", () => { OS.sfx.play("page"); openScene(i + 1); });
      content.appendChild(nx);
    }
    content.appendChild(storyBackBtn());
  }

  function teamSceneActors() {
    const src = A.battle && A.battle.mode ? A.battle.units : A.teamUnits();
    return src.map((u, i) => ({ cls: u.cls, color: RARITY[u.r] ? RARITY[u.r].color : "#e3b23c", x: 30 + i * 46, flip: false, evo: (save.evo && save.evo[u.id]) || 0 }));
  }
  function sceneWithTeam(cfg) {
    return { ...cfg, actors: (cfg.actors || []).concat(teamSceneActors()) };
  }

  function battleSceneArt() {
    const idx = A.battle.storyChapter !== undefined ? A.battle.storyChapter : (storyScene ? storyScene.idx : 0);
    const cfg = STORY[idx] ? STORY[idx].scene : STORY[0].scene;
    const full = A.battle.mode === "histoire" ? sceneWithTeam(cfg) : { ...cfg, actors: teamSceneActors() };
    const art = document.createElement("div");
    art.className = "story-art-box";
    art.innerHTML = OS.art.scene(full);
    return art;
  }

  function startStoryBattle(cfg, isBoss) {
    const team = A.teamUnits();
    if (!team.length) { renderStory(); return; }
    const fx = BLESSING_FX[storyState.blessing] || {};
    const d = STORY_DIFFS[storyState.diff] || STORY_DIFFS.facile;
    if (!cfg || !Number.isFinite(cfg.hp) || !Number.isFinite(cfg.atk)) { renderStory(); return; }
    const hp = Math.round(cfg.hp * (fx.hpMult || 1) * d.hp);
    storyScene = { idx: storyScene ? storyScene.idx : 0, step: storyScene ? storyScene.step : 0 };
    A.battle = {
      mode: "histoire",
      tier: "histoire",
      storyChapter: storyScene.idx,
      storyStep: storyScene.step,
      bossCfg: cfg,
      storyBoss: !!isBoss,
      storyMult: fx.mult || 1,
      floor: storyScene.idx + 1,
      enemy: { name: cfg.name, type: cfg.type, hp, maxHp: hp, atk: Math.round(cfg.atk * d.atk), reward: Math.max(2, Math.round(cfg.reward * d.rw)) },
      diffLabel: d.label,
      units: team,
      hp: team.map((u) => u.hp),
      gauge: A.initialGauge(team, 100, fx.gauge || 0),
      picks: 0,
      curse: 0,
      burn: 0,
      valenFury: 0,
      log: [],
    };
    if (d.elite && cfg.elite) A.battle.elite = cfg.elite;
    A.newHand();
    A.battle.heroStacks = team.map((u) => (u.cls === "Héros" ? 0 : -1));
    A.battle.log.unshift("----- " + cfg.name + " [" + (isBoss ? "Boss" : "Escarmouche") + " d'histoire · " + d.label + "] · récompense : " + A.battle.enemy.reward + " ◆ -----");
    if (A.battle.elite) A.battle.log.unshift("[Enfer+] " + A.battle.elite.name + " : " + A.battle.elite.desc);
    if (A.battle.elite) OS.sfx.play("arcane");
    OS.sfx.play("ult");
    A.renderQuests();
  }

  function onStoryContinue() {
    if (!A.battle || A.battle.mode !== "histoire" || !A.battle.over || !A.battle.enemy || A.battle.enemy.hp > 0) return;
    const idx = A.battle.storyChapter;
    const step = A.battle.storyStep + 1;
    const fresh = !!A.battle.freshWin;
    storyScene = { idx, step };
    if (step >= STORY[idx].events.length) renderDoneChapter(idx, fresh ? "boss vaincu !" : "niveau terminé");
    else renderScene();
  }

  function onStoryRetry() {
    if (!A.battle || A.battle.mode !== "histoire" || !A.battle.over || A.battle.enemy.hp <= 0) return;
    storyScene = { idx: A.battle.storyChapter, step: A.battle.storyStep };
    openScene(A.battle.storyChapter, A.battle.storyStep);
  }
  /* ---------- API de données exposée dès le chargement ---------- */
  
  OS.asteriaData.storyDiffs = function () {
    const st = OS.store.get(SAVE_PREFIX + "-story", {});
    const beaten = st.bossBeaten || {};
    let bn = 0;
    for (let t = 0; t < 5; t++) {
      if (BOSS_IDX.every((i) => (beaten[i] || 0) >= t + 1)) bn = t + 1;
    }
    return Object.keys(STORY_DIFFS).map((key) => ({
      key,
      label: STORY_DIFFS[key].label,
      locked: !diffUnlockedSt(st, key),
      active: (st.diff || "facile") === key,
    }));
  };
  OS.asteriaData.setStoryDiff = function (key) {
    const st = OS.store.get(SAVE_PREFIX + "-story", {});
    const infos = OS.asteriaData.storyDiffs();
    const info = infos.find((d) => d.key === key);
    if (!info || info.locked) return false;
    st.diff = key;
    if (st.done === undefined) st.done = 0;
    OS.store.set(SAVE_PREFIX + "-story", st);
    document.dispatchEvent(new Event("asteria-diff"));
    return true;
  };

  Object.assign(A, { bannersUnlockedCount, battleSceneArt, clearTyping, onStoryContinue, onStoryRetry, renderStory });
});
