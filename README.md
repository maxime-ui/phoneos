# Astéria

RPG gacha complet en page web, construit en HTML/CSS/JavaScript vanilla : tout l'univers
s'affiche directement dans le navigateur, avec un bouton **⛶ Plein écran**
dans la barre supérieure.
Aucune dépendance à installer pour jouer et aucun back-end. La suite de tests utilise
`jsdom` comme dépendance de développement (Node.js 20 recommandé).

📖 **Guide complet du jeu** : [GUIDE.md](GUIDE.md) — tout y est expliqué (OS, combat, héros, reliques, raid, histoire, stratégies).

## Applications incluses

| App | Fonctions |
|---|---|
| Astéria | Gacha + combat au tour par tour façon FGO + Mode Histoire + Raid — détail ci-dessous |
| Personnages | Fiches détaillées des 133 héros (liste complète, non possédés grisés), accessibles depuis la Collection : classe et bonus, cartes de combat, stats réelles (doublons, évolutions, reliques incluses), compétence, **passif**, éveils et talents acquis, coût de la prochaine évolution, indice d'obtention pour les héros non invoqués (Graal → Enfer+) |
| Trophées | Salle des trophées : étagère des 5 bannières (débloquées/scellées), records des 5 boss (meilleur niveau vaincu, **Enfer+ distingué d'Enfer** avec mise en avant dorée), record du Mode Infini, statut du **Graal** (Astrée, Héritière des braises, SS exclusive débloquée en battant le Dragon des cendres en Enfer+) |
| Réglages | **Vitesse du jeu (Lent/Normal/Rapide — dialogues + musique)**, **vitesse des dialogues du Mode Histoire (Instantané/Lent/Normal/Rapide, indépendante du jeu)**, **mode daltonien (repères visuels en plus des couleurs : badges de rareté, symboles sur les cartes de combat, repères PV)**, **son du jeu on/off**, **notifications système on/off**, volume, réinitialisation (purge complète des données) |

La barre supérieure donne accès aux 4 sections (**Astéria**, Personnages,
Trophées, Réglages), au **sélecteur de difficulté du Mode Histoire** (chaîne de difficultés : change la difficulté en un clic, chaque palier débloqué seulement après que toute l'histoire a été bouclée au palier précédent) et au
**plein écran** (bouton ⛶ ou raccourci clavier **F**).

### Astéria en détail

**Invocations**

- Bannière des héros (3 ◆ l'unité, 30 ◆ pour ×10) : 5 % SSR · 20 % SR · 75 % R, **SSR garanti à la 50ᵉ invocation (pity affichée en direct, remise à zéro à chaque SSR)**
- **9 portails de classe** (5 ◆/invocation, pool restreint à la classe, **pity SSR garanti à 30**, compteur persisté)
- Week-end des invocateurs : taux SSR doublé (détection sur la date réelle)

**Roster**

- **133 personnages (64 R · 38 SR · 30 SSR · 1 SS) en 9 classes** : Chevalier, Berserker, Mage, Archer, Rôdeur, Héros + **Soigneur** (soigne l'allié le plus blessé), **Défenseur** (réduit les dégâts de l'équipe), **Tueur de boss** (+30/+45 % dégâts, attire les ripostes) — archétypes 100 % originaux
- **23 compétences uniques** (à la carte, lors de l'Ultime) + **46 passifs nommés actifs en combat** (renvoi, exécution, soin, jauge, critique, esquive, PV max, ATK d'équipe…)
- Montée en niveau par doublons (+8 %/copie, plafond +96 %)
- **Évolutions** (Forge dans l'onglet Équipe) : ★→★★★★, +10 % ATK/PV par rang, **éveils par rang** (Éveil I jauge de départ, Éveil II dégâts + talent de classe, Éveil III talent + second talent de classe — 2 talents empilables, 20 talents de classe, **Éveil IV** payé avec un **matériau de classe**), **silhouettes évoluées** (aura, halo, couronne d'étoiles dorées, y compris dans les scènes)
- **17 matières** : 8 classiques + **9 matériaux propres à chaque classe** (Insigne de Chevalier, Croc de Berserker, Rune de Mage, Plume d'Archer, Fleur de Rôdeur, Étoile du Héros, Baume de Soigneur, Rivet de Défenseur, Lame du Tueur) — droppés en quête, Infini, Raid et Histoire selon la difficulté, et **les doublons de héros se recyclent en matériau de leur classe** (2/4/8 selon la rareté R/SR/SSR) ; matières classiques : Éclat d'acier (quêtes), Cœur de braise (Infini), Larme de la nuit (boss d'histoire), Couronne d'aube (Difficile→Enfer+), Sceau du dragon (Enfer+), Élixir de raid (Difficile, Infini tous les 5 étages, Enfer/Enfer+), **Poussière de relique** (toutes les victoires ordinaires) et **Cristal de relique** (boss hauts niveaux, phases du raid, étages multiples de 5)
- **Reliquaire du raid v3** : **5 reliques** — Lame du Raid (ATK), Écaille du Dragon (PV), Étendard des trois phases (jauge d'Ultime), **Anneau des serments (critique)** et **Orbe des braises (dégâts)** — **forgées puis équipées sur le héros de votre choix** (sélecteur par relique dans l'onglet Équipe), à **rangs progressifs N → R → SR → SSR** : stat principale recalibrée et croissante pour le héros porteur (ATK/PV +12 → 36 %, jauge +15 → 24 %, critique/dégâts +8 → 22 %), **sous-stats fixes débloquées rang après rang** et **prévisualisation exacte dans chaque sélecteur** (ATK/PV/bonus futurs du héros avant d'équiper), **améliorables avec Poussières (+ Cristaux)** droppées partout en jeu, et **3 bonus d'ensemble passifs** (Pacte du trio à 2 reliques, Trinité du dragon à 4, Harmonie parfaite à 4 en rang Épique+ — comptées seulement une fois équipées)

**Modes**

- **Quêtes** à 3 difficultés, **Mode Infini** (PV ennemis +18 % par étage, ATQ +10,5 % par étage avec paliers renforcés tous les 5 étages, quartz et butin croissants selon la profondeur, record sauvegardé)
- **Mode Histoire** : **18 niveaux en 4 actes + un épilogue** (« Les trois qui restaient debout » — l'origine des reliques et du serment), dialogues machine à écrire (vitesse réglable, option Instantané), scènes SVG procédurales avec votre équipe réelle, **escarmouches jouables dans chaque chapitre + boss narratifs**, choix narratifs + 6 bénédictions persistantes, **6 difficultés (Facile → Enfer+) chaînées**, butin variable selon la difficulté et le niveau, Enfer+ avec compétences de boss élites, +8 ◆ par chapitre
- **Entraînement** : testez tous les héros — **même non possédés** — contre 3 mannequins d'intensité croissante (Bois, Fer, Boss simulé) ; aucun gain, aucune perte
- **Bannières de gloire** : +25 ◆ chacune, **notification système au déblocage**
- **Raid hebdomadaire** : 3 phases enchaînées (Gardien de la trempe, Commandant du feu, Cœur du dragon), 1 Élixir pour entrer, équipe restaurée entre les phases, 40 ◆ sur victoire finale, **coffre hebdomadaire** réinitialisé chaque semaine, **classement hebdo** contre 7 rivaux simulés avec **bonus de rang** au coffre (+60/+40/+20 ◆)
- **Missions quotidiennes** : 3 missions tirées au sort chaque jour réel (cartes, invocations, victoires, soins, étages Infini, boss d'histoire), récompenses ◆ réclamables
- **Événements de week-end** : Week-end de fortune (récompenses ×2), Week-end des invocateurs (taux SSR doublé)
- **13 archétypes d'ennemis (14 ennemis nommés)** : Oracle (se régénère), Muraille (très résistante), Invocateur (frappe d'ombre), **Fantassin** (double frappe), **Nécromant** (drain de vie), **Banshee** (drain de jauge), **Sanguinaire** (frappe le le plus blessé), **Colosse de givre**, élites (Voile d'ombre, Chasse en meute, Siphon d'âmes…)
- Musique chiptune et effets sonores Web Audio sur tout le jeu
- **Équilibrage v3** : reliques recalibrées, ennemis réévalués et plus nombreux (13 archétypes / 14 noms), héros et passifs réévalués, **Graal (SS) rééquilibré** (2 650 ATK · 14 500 PV · passif dégâts +18 % et jauge de départ +20 %), ennemis up (quêtes Normal/Difficile ~+7/8 %, Infini et Raid ~+10 %)

**Collection**

- Tous les héros affichés, non possédés grisés, jauge de complétion
- Récompenses à 25/50/75/100 % : +50/+100/+200/+500 ◆ réclamables
- Touchez un héros pour ouvrir sa fiche détaillée dans l'**app Personnages**

## Structure

```
index.html            Point d'entrée : liste ordonnée de tous les scripts
galerie.html          Galerie : tous les héros, ennemis et scènes en grand, avec filtres
Jouer.bat · jouer.sh  Lanceurs en un clic (ouvrent index.html dans le navigateur)
GUIDE.md              Guide complet du jeu (10 sections)
css/styles.css        Barre supérieure de navigation + styles système et apps
assets/asteria/       Illustrations SVG (héros, ennemis, scènes, éléments, équipement)

js/os.js              Noyau : navigation entre apps, notifications (désactivables),
                      plein écran, persistance
js/sfx.js             Moteur audio Web Audio (sfx synthétisés + musique chiptune)
js/svgart.js          Moteur de scènes du Mode Histoire : 18 compositions, une par chapitre
js/main.js            Initialisation (applique le mode daltonien au démarrage)

js/data/              Données du jeu, sans logique — c'est ici qu'on équilibre ou qu'on ajoute du contenu
  config.js             raretés, cartes, éléments, paliers de difficulté, adversaires d'entraînement
  units.js              les 133 héros, bonus de classe, compétences, passifs
  enemies.js            noms, affinités et archétypes d'ennemis, phases du raid
  progression.js        butin, évolutions, récompenses de collection, rivaux du raid
  relics.js             reliques, rangs, sous-stats, ensembles
  story.js              Mode Histoire : 18 chapitres, bénédictions, difficultés, bannières
js/asteria/           Logique d'Astéria
  helpers.js            utilitaires purs (difficulté, hachage, classement de raid, escapeHtml…)
  hero-stats.js         calcul des stats d'un héros (talents, reliques, évolutions)
  api.js                données exposées aux autres apps (Personnages, Trophées)
  context.js            registre des « sections » (voir ci-dessous)
  state.js              sauvegarde et état partagé
  missions.js           missions quotidiennes, raid hebdomadaire, événements
  layout.js             onglets et conteneur
  summon.js · team.js · training.js · collection.js · quests.js
  combat.js · battle-view.js · story.js      une section par onglet / grande fonction
js/art/               Illustrations : tout est dessiné par du code, rien n'est une image figée
  kit.js                générateur aléatoire reproductible, couleurs, étincelles
  hero-portraits.js     portraits des 133 héros (tenue de classe, visage, coiffure, couvre-chef)
  enemy-portraits.js    ennemis : 13 archétypes + créatures sur mesure (dragon, loups, golem…)
  landscape.js          briques de paysage (reliefs, forêts, village, volcan, brume…)
  figures.js            personnages et dragon des scènes d'histoire
js/apps/asteria.js    Point d'entrée d'Astéria : enregistre l'app et assemble les sections
js/apps/heroes.js     App Personnages (fiches détaillées des héros, lecture seule)
js/apps/settings.js   Réglages (vitesse du jeu, vitesse des dialogues, daltonien, son, notifications)
js/apps/trophies.js   Salle des trophées

scripts/              Contrôles statiques (syntaxe ; contrat entre modules) et build-art.js
test/                 Test de fumée, test de stress, et helpers/load-game.js (chargeur partagé)
```

### Illustrations

Toutes les images du jeu sont **générées par du code** (SVG), de façon reproductible : un même
héros ou un même chapitre donne toujours le même dessin.

- **Héros** — chaque portrait superpose un fond d'ambiance (couleurs tirées des éléments des
  cartes du héros), la tenue de sa classe, un visage (forme, yeux, sourcils, bouche, signes
  distinctifs, pilosité), une coiffure parmi 15 et un couvre-chef de plus en plus travaillé
  avec la rareté. Le **nom** du héros ajoute un détail propre : un poussin pour « Piou-Bleu »,
  un sablier pour « Sablier », des cornes pour les « dragons », des flammes pour « Pyromane »…
- **Ennemis** — chaque archétype a sa silhouette ; les ennemis nommés ont un dessin sur mesure
  (Dragon des cendres, Meute d'ombre, Basilic, Gortak, Triade de fer, Seigneur liche…). Le jeu
  associe nom et type au hasard : c'est le **nom** qui décide de la créature dessinée.
- **Scènes** — le Mode Histoire a 18 compositions (champ `art` de chaque chapitre dans
  `js/data/story.js`), assemblées en couches : ciel, astres, reliefs, forêts, bâtiments, brume,
  particules, puis les personnages avec l'équipement de leur classe.

Pour **voir** le résultat sans lancer une partie, ouvrez `galerie.html`. Pour changer un
dessin, modifiez le fichier de `js/art/` concerné puis lancez `npm run build:art` : cela
régénère `assets/asteria/heroes/roster.svg` et `assets/asteria/enemies/bestiary.svg` (feuilles
de sprites) ; `npm run check` échoue si on oublie. Les autres SVG de `assets/asteria/`
(icônes d'équipement, anciennes illustrations par classe) sont des fichiers statiques.

### Architecture d'Astéria

Il n'y a **ni build ni modules ES** : ce sont des scripts classiques, pour que le jeu
fonctionne par simple double-clic sur `index.html` (plusieurs navigateurs bloquent les modules ES
et `fetch` en `file://`). C'est pourquoi les données sont des fichiers `.js` et non
du JSON.

L'app est assemblée à l'ouverture à partir de « sections » : chaque fichier de `js/asteria/`
appelle `defineSection(nom, installateur)` et tous partagent un contexte `A`
(détails dans `js/asteria/context.js`). **L'ordre des `<script>` dans `index.html` est
l'ordre d'installation** : une constante lue à l'installation doit venir d'un module
chargé avant. `npm run check:sections` le vérifie.

Pour **ajouter un héros**, une relique ou un chapitre, il suffit de modifier le fichier de
`js/data/` correspondant ; le test de fumée relit `js/data/units.js` pour vérifier qu'un
portrait existe pour chaque héros.

> Le préfixe `phoneos:` des clés `localStorage` (et l'objet `OS` du noyau) est un héritage
> d'un ancien concept d'interface de téléphone. Il est conservé volontairement : le renommer
> ferait perdre leurs sauvegardes aux joueurs existants.

## Lancer

```bash
# Pour jouer (hors ligne, rien à installer) :
#   Windows : double-clic sur Jouer.bat     macOS / Linux : ./jouer.sh
#   ou simplement : double-clic sur index.html
python3 -m http.server       # alternative : puis http://localhost:8000

# Pour lancer les contrôles (Node.js 20+) :
npm install                  # installe jsdom, utilisé uniquement par les tests
npm run check                # syntaxe + contrat entre modules + feuilles de sprites à jour
npm test                     # test de fumée
npm run test:stress          # test de stress (batailles aléatoires longues)
npm run test:all             # les deux tests
```

## Tester

Le test de fumée (`npm test`) simule l'ouverture de la page (barre d'apps, Astéria ouverte par défaut, bouton plein écran, horloge),
les 4 apps, roster des 132 unités possédées (sur 133), écran Collection (Graal grisé,
récompense de complétion réclamée, clic → fiche détaillée dans l'app Personnages, retour, fiche du Graal non invoqué), réglages bonus (mode daltonien persisté,
vitesse des dialogues réglée sur Instantané), portail de classe avec pity, **pity de la bannière des héros à 50 invocations (SSR garanti, remise à zéro)**, missions quotidiennes (affichage, réclamation, progression en combat), quête jouée avec équipe 100 % Soigneurs (soin vérifié),
Forge d'évolution (butin semé, évolution de Bron +10 %, étoiles ★, **éveil IV payé en Croc de Berserker**), **recyclage des doublons en matériau de classe** et chasse au butin (victoire facile → Éclat d'acier), Reliquaire v3 (**5 reliques forgées puis équipées, prévisualisation exacte ATK/PV/bonus par héros**, bonus d'ensemble Pacte/Trinité actifs + Harmonie parfaite vérifiée en 4 rangs Épique+, Écaille améliorée en rang R avec sous-stat, 17 matières),
Raid hebdomadaire (3 phases, coffre réclamé, −1 Élixir à l'entrée, silhouettes évoluées),
Mode Infini (**difficulté et récompenses croissantes à chaque étage**), **Entraînement (héros grisés testables, mannequins, aucun gain)**, Mode Histoire (**18 niveaux avec escarmouches jouables et boss, 4 actes + épilogue**, chapitre joué, progression, boss dragon, **chaîne de difficultés Facile → Enfer+**, épilogue « Écho du premier dragon »), records de Trophées avec Enfer+ distingué, notifications, plein écran (bouton + raccourci F), sélecteur de difficulté et classement hebdo du raid, via jsdom :

Le **test de stress** (`npm run test:stress`) enchaîne des centaines de tours aléatoires
(Quêtes et Mode Infini, ultimes) puis traverse le chapitre 4 du Mode Histoire de bout en bout
(escarmouche, puis boss) ; il échoue sur la moindre erreur JavaScript. Il est aléatoire par
nature : un échec isolé mérite d'être relancé avant de conclure à une régression.

Trois contrôles statiques, sans dépendance, s'exécutent aussi dans la CI :

- `npm run check:syntax` — `node --check` sur tous les fichiers `.js` (découverts
  automatiquement), et cohérence avec `index.html` (script manquant, doublon, module oublié) ;
- `npm run check:art` — les feuilles de sprites correspondent bien aux dessins du jeu (sinon : `npm run build:art`) ;
- `npm run check:sections` — chaque `A.nom` utilisé par un module est publié par un autre, et
  aucune constante n'est lue avant d'être chargée.
