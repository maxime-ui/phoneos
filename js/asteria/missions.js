/* Astéria — Missions quotidiennes, raid hebdomadaire, événements du week-end */
"use strict";

defineSection("missions", function (A) {
  const { SAVE_PREFIX, save } = A;

  /* ---------- Missions quotidiennes ---------- */

  const DAILY_TYPES = [
    { t: "cards", label: "Jouer 30 cartes en combat", goal: 30, reward: 20 },
    { t: "pulls", label: "Invoquer 10 héros", goal: 10, reward: 25 },
    { t: "wins", label: "Gagner 3 quêtes", goal: 3, reward: 30 },
    { t: "heals", label: "Soigner 8 fois", goal: 8, reward: 20 },
    { t: "floor", label: "Atteindre l'étage 3 en Mode Infini", goal: 3, reward: 25 },
    { t: "story", label: "Vaincre 1 boss d'histoire", goal: 1, reward: 40 },
  ];
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  let daily = OS.store.get(SAVE_PREFIX + "-daily", null);
  function persistDaily() { OS.store.set(SAVE_PREFIX + "-daily", daily); }
  function ensureDaily() {
    const tk = todayKey();
    if (!daily || daily.date !== tk) {
      const picks = DAILY_TYPES.slice().sort(() => Math.random() - 0.5).slice(0, 3);
      daily = { date: tk, missions: picks.map((d) => ({ t: d.t, label: d.label, goal: d.goal, reward: d.reward, p: 0, claimed: false })) };
      persistDaily();
    }
  }
  function trackDaily(type, amt, absolute) {
    if (A.battle && A.battle.mode === "train") return;
    if (!daily) return;
    daily.missions.forEach((m) => {
      if (m.t !== type || m.claimed) return;
      m.p = absolute === "abs" ? Math.max(m.p, amt) : Math.min(m.goal, m.p + (amt || 1));
    });
    persistDaily();
  }
  /* ---------- Raid hebdomadaire ---------- */

  function weekKey() {
    const d = new Date();
    const t = new Date(d.getFullYear(), 0, 1);
    const wk = Math.ceil(((d - t) / 86400000 + t.getDay() + 1) / 7);
    return d.getFullYear() + "-S" + wk;
  }
  A.raid = OS.store.get(SAVE_PREFIX + "-raid", null);
  function persistRaid() { OS.store.set(SAVE_PREFIX + "-raid", A.raid); }
  function ensureRaid() {
    const wk = weekKey();
    if (!A.raid || A.raid.week !== wk) {
      A.raid = { week: wk, elixirs: (A.raid && A.raid.elixirs) || 0, cleared: 0, claimed: false, lastChest: A.raid ? A.raid.lastChest : "" };
    }
  }

  function raidPanel() {
    ensureRaid();
    const wrap = document.createElement("div");
    wrap.className = "raid-panel";
    const h = document.createElement("div");
    h.className = "team-hint";
    h.textContent = "Raid hebdomadaire — 3 phases qui enchaînent, impossible de soigner entre deux ;";
    wrap.appendChild(h);
    const chips = document.createElement("div");
    chips.className = "raid-chips";
    RAID_PHASES.forEach((ph, i) => {
      const c = document.createElement("span");
      c.className = "raid-chip" + (A.raid.cleared >= i + 1 ? " done" : "");
      c.textContent = (A.raid.cleared >= i + 1 ? "✓ " : "⚔ ") + "P" + (i + 1) + " " + ph.name;
      chips.appendChild(c);
    });
    wrap.appendChild(chips);
    const info = document.createElement("div");
    info.className = "team-hint";
    info.textContent = "Élixirs de raid : " + (A.raid.elixirs || 0) + " — farmés en Difficile, Infini (tous les 5 étages) et Histoire (Enfer/Enfer+). Équipe restaurée entre les phases.";
    wrap.appendChild(info);
    const enter = document.createElement("button");
    enter.className = "pull-btn";
    enter.textContent = "⚔ Entrer dans le Raid (1 Élixir)";
    if ((A.raid.elixirs || 0) < 1) enter.disabled = true;
    enter.addEventListener("click", () => A.startRaid());
    wrap.appendChild(enter);
    const board = raidLeaderboard(A.raid.week, A.raid.cleared);
    const boardBox = document.createElement("div");
    boardBox.className = "raid-board";
    const bt = document.createElement("div");
    bt.className = "team-hint";
    bt.textContent = "🏆 Classement hebdo du raid — votre rang : " + board.rank + "/8 · bonus au coffre : +" + raidRwOf(board.rank) + " ◆";
    boardBox.appendChild(bt);
    board.entries.forEach((e, i) => {
      const r = document.createElement("div");
      r.className = "raid-board-row" + (e.you ? " me" : "") + (i === 0 ? " first" : "");
      r.innerHTML = '<span class="rb-rank">' + (i + 1) + (i === 0 ? "\u1d49\u02b3" : "\u1d49") + '</span><span class="rb-name">' + escapeHtml(e.name) + '</span><span class="rb-score">' + e.score + "</span>";
      boardBox.appendChild(r);
    });
    wrap.appendChild(boardBox);
    if (A.raid.cleared >= 1 && !A.raid.claimed) {
      const chest = document.createElement("button");
      chest.className = "pull-btn claim-btn raid-chest";
      chest.textContent = "🎁 Coffre hebdomadaire : +" + 30 * A.raid.cleared + " ◆ + " + raidRwOf(board.rank) + " ◆ (rang " + board.rank + ") et matières";
      chest.addEventListener("click", () => {
        const gains = [
          { couronne: 5, poussiere: 5 },
          { couronne: 10, larme: 3, poussiere: 8, cristal: 3 },
          { couronne: 10, larme: 3, sceau: 3, poussiere: 12, cristal: 5 },
        ][Math.min(A.raid.cleared, 3) - 1];
        const boardC = raidLeaderboard(A.raid.week, A.raid.cleared);
        const bonus = raidRwOf(boardC.rank);
        const qz = 30 * A.raid.cleared;
        save.quartz += qz + bonus;
        const line = A.gainLoot(gains);
        A.raid.claimed = true;
        A.raid.lastChest = "Coffre réclamé : +" + qz + " ◆ + " + bonus + " ◆ (rang " + boardC.rank + ") · " + line;
        A.persist();
        persistRaid();
        OS.sfx.play("unlock");
        OS.notify("🎁", "#3bd4c4", "Coffre hebdomadaire", "+" + qz + " ◆ + " + bonus + " ◆ (rang " + boardC.rank + ") · " + line, 5000);
        A.renderQuests();
      });
      wrap.appendChild(chest);
    } else if (A.raid.claimed) {
      const done = document.createElement("div");
      done.className = "team-hint";
      done.textContent = (A.raid.lastChest || "Coffre déjà réclamé cette semaine. Revenez la semaine prochaine !") + " Nouveau coffre la semaine prochaine.";
      wrap.appendChild(done);
    }
    return wrap;
  }

  /* ---------- Événements du week-end ---------- */

  const EVENTS = {
    fortune: { name: "Week-end de fortune", desc: "récompenses de victoire ×2", icon: "💰" },
    invoqueurs: { name: "Week-end des invocateurs", desc: "taux SSR doublé", icon: "✨" },
  };
  function eventInfo() {
    const d = new Date();
    const forced = OS.store.get("event-debug", "");
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const kind = forced && EVENTS[forced] ? forced : weekend ? (d.getDate() < 16 ? "fortune" : "invoqueurs") : null;
    return kind ? { k: kind, ...EVENTS[kind] } : null;
  }
  function eventMult() {
    const ev = eventInfo();
    return ev && ev.k === "fortune" ? 2 : 1;
  }
  function eventSsrBoost() {
    const ev = eventInfo();
    return ev && ev.k === "invoqueurs" ? 2 : 1;
  }

  function dailyPanel() {
    ensureDaily();
    const wrap = document.createElement("div");
    wrap.className = "daily-panel";
    const h = document.createElement("div");
    h.className = "team-hint";
    h.textContent = "Missions du jour — renouvelées chaque jour réel :";
    wrap.appendChild(h);
    daily.missions.forEach((m) => {
      const line = document.createElement("div");
      line.className = "daily-mission" + (m.claimed ? " claimed" : "");
      const done = m.p >= m.goal;
      line.innerHTML = "<b>" + escapeHtml(m.label) + "</b><small>" + Math.min(m.p, m.goal) + " / " + m.goal + (m.claimed ? " · ✓ réclamé" : "") + "</small>";
      if (done && !m.claimed) {
        const b = document.createElement("button");
        b.className = "pull-btn claim-btn";
        b.textContent = "+" + m.reward + " ◆";
        b.addEventListener("click", () => {
          m.claimed = true;
          save.quartz += m.reward;
          A.persist();
          persistDaily();
          OS.sfx.play("unlock");
          A.renderQuests();
        });
        line.appendChild(b);
      }
      wrap.appendChild(line);
    });
    return wrap;
  }

  Object.assign(A, { EVENTS, dailyPanel, ensureDaily, ensureRaid, eventInfo, eventMult, eventSsrBoost, persistRaid, raidPanel, trackDaily });
});
