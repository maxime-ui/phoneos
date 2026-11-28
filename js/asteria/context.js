/* Astéria — registre des sections de l'application.
 *
 * L'app Astéria est assemblée à l'ouverture à partir de petits modules « sections »
 * (js/asteria/*.js). Chaque module appelle defineSection(nom, installateur) ; le point
 * d'entrée (js/apps/asteria.js) exécute les installateurs dans l'ordre où les <script>
 * sont déclarés dans index.html.
 *
 * Tous partagent un même contexte `A` :
 *   - les variables d'état réassignées entre modules vivent directement sur A
 *     (A.battle, A.raid, A.infiniteBest) ;
 *   - chaque module publie ses fonctions et constantes utiles aux autres avec
 *     Object.assign(A, {...}) ; un module qui lit une constante d'un module précédent la
 *     déstructure en tête (const { save } = A) ; les fonctions d'un autre module sont
 *     appelées à l'exécution (A.renderTeam()), ce qui rend l'ordre d'installation
 *     indifférent pour elles.
 */
"use strict";

const AsteriaSections = [];

function defineSection(name, install) {
  AsteriaSections.push({ name, install });
}
