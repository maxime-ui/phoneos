/* Test de stress Astéria : batailles aléatoires longues (mode infini + quêtes) */
const { JSDOM } = require("jsdom");
const { buildHtml } = require("./helpers/load-game");

const html = buildHtml();

const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "http://localhost/",
  pretendToBeVisual: true,
  beforeParse(window) {
    // OS.openApp() appelle scrollTo pendant l'initialisation ; jsdom ne l'implémente pas.
    window.scrollTo = () => {};
  },
});
const { window } = dom;
const { document } = dom.window;

const errors = [];
window.addEventListener("error", (e) => errors.push(e.message));

setTimeout(() => {

  const OSref = () => window.eval("OS");
  let maxFloorSeen = 1;
  let battles = 0;
  let picksCount = 0;

  function inBattle() {
    return !!document.querySelector(".battle") && !document.querySelector(".battle-result");
  }

  function launchBattle() {
    OSref().openApp("asteria");
    const questTab = [...document.querySelectorAll(".gacha-tabs button")].find((b) => b.textContent === "Quêtes");
    if (!questTab) return;
    questTab.click();
    const btn = Math.random() < 0.5
      ? document.querySelector(".pull-btn.tier-infini")
      : document.querySelector(".pull-btn.tier-facile");
    if (btn) btn.click();
    battles++;
  }

  for (let draws = 0; draws < 600; draws++) {
    try {
      if (!inBattle()) launchBattle();
      const card = document.querySelector(".hand-card");
      if (card) {
        card.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
        picksCount++;
        if (picksCount >= 3) picksCount = 0;
      }
      const label = document.querySelector(".hp-row.enemy .hp-label");
      if (label) {
        const m = label.textContent.match(/Étage (\d+)/);
        if (m) maxFloorSeen = Math.max(maxFloorSeen, Number(m[1]));
      }
    } catch (e) {
      errors.push("iteration " + draws + ": " + e.message);
      break;
    }
  }

  // Ultimes : jouer le maximum de clics sur Ultime quand disponible
  let ults = 0;
  for (let i = 0; i < 400; i++) {
    try {
      if (!inBattle()) launchBattle();
      const ult = [...document.querySelectorAll(".battle-actions .pull-btn")].find((b) => !b.classList.contains("disabled"));
      if (ult) {
        ult.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
        ults++;
      } else {
        const card = document.querySelector(".hand-card");
        if (card) card.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
      }
    } catch (e) { errors.push("ult " + i + ": " + e.message); break; }
  }

  // Boss du Mode Histoire : on traverse le chapitre 4 « Le chef de guerre Gortak »
  // (dialogues -> escarmouche -> dialogues -> boss) en suivant l'interface comme un joueur :
  // combat en cours -> on joue ; écran de résultat -> Continuer / Réessayer ; bouton de combat
  // -> on l'affronte ; sinon -> « Suivant ». Le test exige d'avoir réellement atteint le boss.
  let bossTurns = 0;
  let storyFights = 0;
  let bossReached = false;
  let chapterEnded = false;
  const bossBattle = () => document.querySelector(".battle") && !document.querySelector(".battle-result");
  const actionButton = (pattern) => [...document.querySelectorAll(".battle-actions button")].find((b) => pattern.test(b.textContent));
  try {
    // Clé de sauvegarde v2 (SAVE_PREFIX "asteria-v2" dans js/asteria/state.js) : 3 chapitres terminés,
    // le chapitre 4 est donc déverrouillé.
    window.localStorage.setItem("phoneos:asteria-v2-story", JSON.stringify({ done: 3, music: false, diff: "facile", cleared: [] }));
    window.eval("OS").closeApp();
    OSref().openApp("asteria");
    [...document.querySelectorAll(".gacha-tabs button")].find((b) => b.textContent === "Histoire").click();
    const chapter4 = [...document.querySelectorAll(".story-chapter")].find((b) => b.textContent.includes("Gortak"));
    if (!chapter4) throw new Error("chapitre « Gortak » introuvable ou verrouillé");
    chapter4.click();

    for (let guard = 0; guard < 400 && !chapterEnded; guard++) {
      if (bossBattle()) {
        const ult = [...document.querySelectorAll(".battle-actions .pull-btn")].find((b) => !b.classList.contains("disabled"));
        if (ult) ult.click();
        const card = document.querySelector(".hand-card");
        if (card) { card.dispatchEvent(new window.MouseEvent("click", { bubbles: true })); bossTurns++; }
        continue;
      }
      // Écran de fin de chapitre (boss vaincu) : porte lui aussi la classe .battle-result.
      if (/CHAPITRE TERMINÉ|FIN DE L'HISTOIRE/.test(document.getElementById("app-body").textContent)) { chapterEnded = true; break; }
      if (document.querySelector(".battle-result")) {
        // Victoire : « Poursuivre le niveau ▸ » (escarmouche) ou « Continuer l'histoire ▸ » (boss) ; défaite : « Réessayer ».
        const cont = actionButton(/Poursuivre|Continuer/);
        const retry = actionButton(/Réessayer/);
        if (cont) cont.click(); else if (retry) retry.click(); else break;
        continue;
      }
      const fightBtn = document.querySelector(".story-boss");
      if (fightBtn) {
        if (/boss/i.test(fightBtn.textContent)) bossReached = true;
        storyFights++;
        fightBtn.click();
        continue;
      }
      const next = document.querySelector(".story-next");
      if (next) { next.click(); continue; }
      break;
    }
  } catch (e) { errors.push("story boss: " + e.message); }

  console.log("batailles lancées :", battles);
  console.log("étage max atteint :", maxFloorSeen);
  console.log("ultimes déclenchées :", ults);
  console.log("combats d'histoire lancés (escarmouche + boss) :", storyFights);
  console.log("boss du chapitre atteint :", bossReached);
  console.log("tours joués dans les combats d'histoire :", bossTurns);
  console.log("chapitre terminé (boss vaincu) :", chapterEnded);
  console.log("erreurs JS :", errors.length ? errors.slice(0, 5).join(" | ") : "0");
  // Critères : aucune erreur JS ; plusieurs batailles et étages d'Infini ; ultimes déclenchés ;
  // chapitre d'histoire traversé de bout en bout (escarmouche + boss joués, chapitre terminé).
  const ok = errors.length === 0 && battles > 5 && maxFloorSeen >= 3 && ults > 0 &&
    bossReached && chapterEnded && storyFights >= 2 && bossTurns >= 3;
  console.log(ok ? "STRESS TEST : VALIDE" : "STRESS TEST : ÉCHEC");
  process.exit(ok ? 0 : 1);
}, 2600);
