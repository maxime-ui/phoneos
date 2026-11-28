/* Astéria — Squelette de l'interface : onglets et conteneur de contenu */
"use strict";

defineSection("layout", function (A) {
  const { body } = A;

  /* ---------- Squelette UI ---------- */

  const tabsRow = document.createElement("div");
  tabsRow.className = "gacha-tabs";
  const tabSummon = tab("Invoquer");
  const tabTeam = tab("Équipe");
  const tabTraining = tab("Entraînement");
  const tabCollection = tab("Collection");
  const tabBattle = tab("Quêtes");
  const tabStory = tab("Histoire");
  tabsRow.append(tabSummon, tabTeam, tabTraining, tabCollection, tabBattle, tabStory);

  function tab(label) {
    const b = document.createElement("button");
    b.textContent = label;
    b.addEventListener("click", () => {
      OS.sfx.play("ui");
      if (label === "Invoquer") A.renderSummon();
      else if (label === "Équipe") A.renderTeam();
      else if (label === "Entraînement") A.renderTraining();
      else if (label === "Collection") A.renderCollection();
      else if (label === "Histoire") A.renderStory();
      else A.renderQuests();
    });
    return b;
  }
  function setActiveTab(btn) {
    [tabSummon, tabTeam, tabTraining, tabCollection, tabBattle, tabStory].forEach((b) => b.classList.toggle("active", b === btn));
  }

  body.append(tabsRow);
  const content = document.createElement("div");
  content.className = "gacha-content";
  body.appendChild(content);

  Object.assign(A, { content, setActiveTab, tabBattle, tabCollection, tabStory, tabSummon, tabTeam, tabTraining });
});
