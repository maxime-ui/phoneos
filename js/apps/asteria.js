/* App : Astéria — gacha + combat au tour par tour (personnages fictifs)
 *
 * Point d'entrée : enregistre l'app auprès de l'OS et assemble ses sections.
 *   données   : js/data/*.js        (héros, ennemis, reliques, histoire, progression)
 *   logique   : js/asteria/*.js     (helpers, stats, portraits, API, puis les sections)
 * L'ordre de chargement est fixé par index.html ; voir js/asteria/context.js.
 */
"use strict";

OS.registerApp({
  id: "asteria",
  name: "Astéria",
  icon: "⚔️",
  color: "#6b4f9e",
  render(body) {
    body.classList.add("padend");
    const A = { body };
    this.onClose = () => A.clearTyping();

    AsteriaSections.forEach((section) => section.install(A));

    /* ---------- Démarrage ---------- */
    A.persist();
    A.ensureDaily();
    A.ensureRaid();
    A.renderSummon();
  },
});
