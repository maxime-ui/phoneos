/* Astéria — Données du Mode Histoire : bénédictions, difficultés, bannières, 18 chapitres */
"use strict";

/* ---------- Mode Histoire ---------- */

const BLESSINGS = {
  fleches: "Lames affûtées (+10 % de dégâts en boss)",
  runes: "Runes allumées (+25 % d'Ultime au début des boss)",
  courage: "Vœu de courage (Ultime à 50 % au début des boss)",
  os: "Médaillon d'os (boss à −10 % de PV)",
  charge: "Charge frontale (+15 % de dégâts en boss)",
  nuit: "Tactique nocturne (Ultime à 50 % au début des boss)",
};
const BLESSING_FX = {
  fleches: { mult: 1.10 },
  charge: { mult: 1.15 },
  runes: { gauge: 25 },
  courage: { gauge: 50 },
  nuit: { gauge: 50 },
  os: { hpMult: 0.90 },
};

const STORY_DIFFS = {
  facile: { label: "Facile", hp: 0.55, atk: 0.60, rw: 0.5 },
  moyen: { label: "Moyen", hp: 1, atk: 1, rw: 1 },
  difficile: { label: "Difficile", hp: 1.6, atk: 1.45, rw: 1.5 },
  impossible: { label: "Impossible", hp: 2.3, atk: 1.9, rw: 2.5 },
  enfer: { label: "Enfer", hp: 3.2, atk: 2.4, rw: 4 },
  enferPlus: { label: "Enfer+", hp: 4.2, atk: 3, rw: 6, elite: true },
};

const BANNERS = [
  { name: "Bannière du Chemin", color: "#2f7a4f" },
  { name: "Bannière des Trois Volontaires", color: "#2f5f8f" },
  { name: "Bannière du Serment", color: "#a06a2c" },
  { name: "Bannière de la Caldeira", color: "#8c2f39" },
  { name: "Bannière du Dragon Rouge", color: "#d33b2f" },
];
const BOSS_IDX = [1, 3, 6, 9, 11];

const STORY = [
  /* --- Acte I --- */
  {
    act: "Acte I — La route du nord",
    title: "L'appel du village",
    scene: { art: "village-aube", sky: "dawn", ground: "village", sunX: 60, actors: [
      { cls: "Chevalier", color: "#e3b23c", x: 205 },
      { cls: "Berserker", color: "#c34a2f", x: 248, flip: true },
    ] },
    events: [
      { t: "Le village de Hautefeuille s'éveille sous une aube de lave. L'an dernier, le roi a rappelé ses chevaliers : plus personne ne protège la frontière du nord." },
      { s: "Orwen", t: "Les bêtes descendent des collines chaque nuit. Et quelque chose de plus grand brûle là-haut — le ciel sent le soufre jusqu'ici." },
      { s: "Dame Elise", t: "Alors nous irons nous-mêmes. Trois volontaires, une route, et pas un denier du roi." },
      { t: "Vous regardez vos compagnons : la force, l'arcane, la vitesse. La route du nord commence." },
    ],
  },
  {
    act: "Acte I — La route du nord",
    title: "La patrouille des ombres",
    scene: { art: "patrouille-nuit", sky: "night", ground: "foret", stars: true, sunX: 250, actors: [
      { cls: "Berserker", color: "#c34a2f", x: 120 },
      { cls: "Archer", color: "#3ba75c", x: 160, flip: true },
    ] },
    events: [
      { t: "À la lisière du bois, les corbeaux se taisent d'un seul coup. Des ombres encerclent le chemin, lourdes de chaînes." },
      { s: "Orwen", t: "Ce ne sont pas des loups. Ces ombres portaient des chaînes — quelqu'un les envoie sur nous." },
      { boss: { name: "Meute d'ombre", type: "Brute", hp: 9000, atk: 1050, reward: 12, elite: { id: "meute", name: "Chasse en meute", desc: "un second prédateur frappe chaque tour" }, intro: "La meute se jette sur vous. Premier vrai combat." } },
    ],
  },
  {
    act: "Acte I — La route du nord",
    title: "La croix des rôdeurs",
    scene: { art: "croix-rodeurs", sky: "forest", ground: "canopee2", sunX: 250, actors: [
      { cls: "Rôdeur", color: "#4f9eff", x: 160 },
      { cls: "Mage", color: "#3b6bd4", x: 205, flip: true },
    ] },
    events: [
      { t: "Au carrefour des chasseurs, une croix de flèches plantées dans un tronc marque la route sûre. Les rôdeurs d'autrefois y laissaient toujours un don." },
      { s: "Kaeren", t: "La forêt donne sa protection à qui laisse un don. Choisissons le nôtre." },
      { q: "Quel don laissez-vous au carrefour ?", opts: [
        { label: "Affûter les lames", blessing: "fleches" },
        { label: "Allumer les runes", blessing: "runes" },
      ] },
    ],
  },
  {
    act: "Acte I — La route du nord",
    title: "Le chef de guerre Gortak",
    scene: { art: "campement-gortak", sky: "dawn", ground: "foret", sunX: 60, actors: [
      { cls: "Chevalier", color: "#e3b23c", x: 120 },
      { cls: "Berserker", color: "#c34a2f", x: 160, flip: true },
    ] },
    events: [
      { s: "Dame Elise", t: "Voilà qui menait la meute. Un chef de guerre ceinturé de chaînes brisées, congédié des guerres du sud." },
      { s: "Gortak", t: "PETITS SEIGNEURS. VOTRE ROI VOUS A VENDUS. MOI, JE VOUS OFFRE LA GUERRE." },
      { s: "Orwen", t: "Il annonce ça comme un cadeau. Répondons-lui." },
      { boss: { name: "Gortak, chef de guerre", type: "Brute", hp: 14000, atk: 1350, reward: 18, elite: { id: "massue", name: "Massue écrasante", desc: "+6 % d'ATK à chacun de ses tours" }, intro: "Gortak lève sa masse de fer. Le sol en tremble." } },
    ],
  },
  /* --- Acte II --- */
  {
    act: "Acte II — La forêt des mille flèches",
    title: "La forêt qui parle",
    scene: { art: "foret-qui-parle", sky: "forest", ground: "canopee2", sunX: 250, actors: [
      { cls: "Mage", color: "#3b6bd4", x: 160 },
      { cls: "Archer", color: "#3ba75c", x: 205, flip: true },
    ] },
    events: [
      { t: "La forêt avale le bruit. Des milliers de flèches anciennes hérissent les troncs, plantées là par des rôdeurs oubliés." },
      { s: "Lia", t: "Chaque flèche pointe une direction sûre. Suivez les pointes, jamais les yeux." },
      { s: "Kaeren", t: "Les archers d'autrefois veillaient encore, il y a un mois. Maintenant, il n'y a plus que nous." },
    ],
  },
  {
    act: "Acte II — La forêt des mille flèches",
    title: "Le sanctuaire des murmures",
    scene: { art: "sanctuaire-murmures", sky: "night", ground: "sanctuaire", stars: true, sunX: 160, actors: [
      { cls: "Mage", color: "#6b4f9e", x: 170 },
      { cls: "Soigneur", color: "#e3b23c", x: 215, flip: true },
    ] },
    events: [
      { t: "Au sommet des marches, un sanctuaire qu'aucun cartographe n'a nommé. Dans la pierre, des runes murmurent dans une langue morte." },
      { s: "Morgane", t: "Les murmures disent : le dragon des cendres dort sous la montagne. Nos ancêtres l'ont scellé, et le sceau faiblit." },
      { s: "Morgane", t: "Le sanctuaire aide qui lui laisse une offrande. Dépêchez-vous : le sceau agonise." },
      { q: "Quelle offrande déposez-vous ?", opts: [
        { label: "Le médaillon d'os", blessing: "os" },
        { label: "Le vœu de courage", blessing: "courage" },
      ] },
    ],
  },
  {
    act: "Acte II — La forêt des mille flèches",
    title: "Le spectre des urnes",
    scene: { art: "spectre-urnes", sky: "night", ground: "sanctuaire", stars: true, sunX: 250, actors: [
      { cls: "Mage", color: "#6b4f9e", x: 170 },
    ] },
    events: [
      { t: "Les urnes du sanctuaire se fissurent. Une voix froide monte de la poussière — une voix qui a oublié d'être humaine." },
      { s: "Séraphine", t: "Un gardien corrompu. Il a veillé ici pendant des siècles, et il ne supporte plus d'être réveillé." },
      { boss: { name: "Spectre des urnes", type: "Sorcier", hp: 24000, atk: 1800, reward: 25, elite: { id: "siphon", name: "Siphon d'âmes", desc: "se soigne de la moitié des dégâts infligés" }, intro: "Le spectre embrase le parvis de runes bleues." } },
    ],
  },
  {
    act: "Acte II — La forêt des mille flèches",
    title: "Le serment",
    scene: { art: "serment", sky: "night", ground: "sanctuaire", stars: true, sunX: 60, actors: [
      { cls: "Chevalier", color: "#e3b23c", x: 130 },
      { cls: "Archer", color: "#3ba75c", x: 175 },
      { cls: "Mage", color: "#6b4f9e", x: 220, flip: true },
    ] },
    events: [
      { s: "Séraphine", t: "Nous avons survécu au pire. Ce qui nous attend dort sous la montagne." },
      { s: "Sir Gauvin", t: "Alors gravez-le. Sur la pierre, sur les mains, partout où la peur pourra le lire." },
      { t: "Chacun grave trois mots sur le porche du sanctuaire : avancer, ou mourir en chemin." },
    ],
  },
  /* --- Acte III --- */
  {
    act: "Acte III — Le dragon des cendres",
    title: "L'escalier de lave",
    scene: { art: "escalier-lave", sky: "ash", ground: "vulkan", sunX: 250, actors: [
      { cls: "Berserker", color: "#c34a2f", x: 140 },
      { cls: "Chevalier", color: "#e3b23c", x: 185, flip: true },
    ] },
    events: [
      { t: "Mille marches taillées dans la roche chaude. À chaque palier, l'air brûle un peu plus, et le murmure des runes s'éteint." },
      { s: "Draven", t: "Enfin quelque chose d'honnête. Ici, au moins, on verra l'ennemi venir." },
    ],
  },
  {
    act: "Acte III — Le dragon des cendres",
    title: "Le chevalier de cendres",
    scene: { art: "chevalier-cendres", sky: "ash", ground: "vulkan", sunX: 250, actors: [
      { cls: "Chevalier", color: "#c34a2f", x: 170 },
      { cls: "Chevalier", color: "#e3b23c", x: 215, flip: true },
    ] },
    events: [
      { s: "Sir Gauvin", t: "Un chevalier de nos couleurs, figé face à la montagne. Il contemple le dragon depuis cent ans." },
      { s: "Le chevalier de cendres", t: "NI L'ORAGE, NI LA LAVE, NI LE DRAGON. VOUS SEULS RESSEMBLEZ À UNE MENACE." },
      { boss: { name: "Chevalier de cendres", type: "Capitaine", hp: 30000, atk: 2050, reward: 30, elite: { id: "oriflamme", name: "Oriflamme maudite", desc: "votre Ultime se charge 20 % moins vite" }, intro: "Le chevalier lève son oriflamme brûlée : il gagnera en force à chaque tour." } },
    ],
  },
  {
    act: "Acte III — Le dragon des cendres",
    title: "Le dragon des cendres",
    scene: { art: "dragon-cendres", sky: "ash", ground: "vulkan", sunX: 250, dragon: [176, 96], actors: [
      { cls: "Berserker", color: "#c34a2f", x: 110 },
      { cls: "Chevalier", color: "#e3b23c", x: 150 },
      { cls: "Mage", color: "#6b4f9e", x: 188, flip: true },
    ] },
    events: [
      { t: "Un ciel de braises. Aucun soleil n'éclaire ce versant : seule la caldeira rouge arrose la montagne d'une lumière fauve." },
      { s: "Le dragon des cendres", t: "PETITS RÔDEURS. VOUS AVEZ RALLUMÉ LES RUNES. VENEZ DONC JOUER." },
      { s: "Draven", t: "Enfin quelque chose à ma taille." },
      { q: "Comment entrez-vous dans la caldeira ?", opts: [
        { label: "Charger d'un coup", blessing: "charge" },
        { label: "Attendre la nuit", blessing: "nuit" },
      ] },
    ],
  },
  {
    act: "Acte III — Le dragon des cendres",
    title: "Le vent du sud",
    scene: { art: "vent-sud", sky: "ash", ground: "vulkan", sunX: 250, dragon: [176, 96], actors: [
      { cls: "Berserker", color: "#c34a2f", x: 110 },
      { cls: "Chevalier", color: "#e3b23c", x: 150 },
      { cls: "Mage", color: "#6b4f9e", x: 188, flip: true },
    ] },
    events: [
      { t: "Les ailes se déploient au-dessus du nuage de cendres. Chaque battement fait trembler le sol comme un tambour de guerre." },
      { boss: { name: "Dragon des cendres", type: "Brute", hp: 42000, atk: 2250, reward: 40, elite: { id: "souffle", name: "Souffle de cendres", desc: "brûle toute l'équipe (3 % PV max) à chaque tour" }, intro: "Le boss final. Toute la légende tient dans ce combat." } },
      { t: "Le dragon s'effondre en une pluie de braises. Sur l'horizon, pour la première fois depuis un an, le ciel se lève clair." },
      { s: "Dame Elise", t: "La route du nord est ouverte. Qu'on raconte que trois volontaires l'ont faite." },
      { t: "FIN — La légende du dragon des cendres, qu'un village nomme encore celle des Trois Volontaires." },
    ],
  },
  /* --- Acte IV --- */
  {
    act: "Acte IV — Les braises d'avant",
    title: "Le passant sans visage",
    scene: { art: "passant-sans-visage", sky: "night", ground: "foret", stars: true, sunX: 60, actors: [
      { cls: "Archer", color: "#3ba75c", x: 120 },
      { cls: "Chevalier", color: "#e3b23c", x: 160, flip: true },
    ] },
    events: [
      { t: "Le village chante ce soir. Mais sur la route du sud, un passant sans visage demande à chacun les mêmes mots : « Souviens-tu du premier serment ? »" },
      { s: "Orwen", t: "Il ne marche pas, il glisse. Et là où il est passé, même les braises du feu de camp restent grises." },
      { s: "Dame Elise", t: "Il efface ce qu'il touche. Alors parlons-lui de la forge et des bannières : on ne peut pas tout effacer d'un coup." },
      { boss: { name: "Nomade sans visage", type: "Banshee", hp: 46000, atk: 2350, reward: 42, elite: { id: "veil", name: "Voile d'ombre", desc: "draine 12 % de votre jauge d'Ultime à chaque tour" }, intro: "Le visage vide fixe votre serment. Il veut le rendre gris." } },
    ],
  },
  {
    act: "Acte IV — Les braises d'avant",
    title: "Les cendres qui prient",
    scene: { art: "cendres-prient", sky: "ash", ground: "sanctuaire", sunX: 250, actors: [
      { cls: "Mage", color: "#6b4f9e", x: 120 },
      { cls: "Soigneur", color: "#3bd4a0", x: 160, flip: true },
    ] },
    events: [
      { t: "Au sanctuaire du cratère, de vieilles robes veillent dans l'encens. Elles réclament le retour de leur « crépuscule doré » — le brasier d'avant la guerre." },
      { s: "Kaeren", t: "Leur juste est noirci : elles prient les cendres elles-mêmes. Elles ne veulent pas de la paix, elles veulent un dieu mort." },
      { boss: { name: "Prêtre des braises", type: "Nécromant", hp: 50000, atk: 2500, reward: 45, intro: "Le juste funeste buvra vos forces. Frappez sans relâche." } },
    ],
  },
  {
    act: "Acte IV — Les braises d'avant",
    title: "Le golem du serment",
    scene: { art: "golem-serment", sky: "forest", ground: "canopee3", sunX: 250, actors: [
      { cls: "Défenseur", color: "#9fb0c8", x: 120 },
      { cls: "Berserker", color: "#c34a2f", x: 160, flip: true },
    ] },
    events: [
      { t: "Les pierres du vieux pont se soulèvent une à une et s'assemblent en une silhouette colossale. Un golem dressé par un serment que personne n'a jamais levé." },
      { s: "Gortak", t: "CE GARDIEN A SERMENTÉ AVANT VOUS, ET SES MAÎTRES SONT MORTS. FRAPPEZ : LIBÉREZ-LE DE SA TÂCHE !" },
      { q: "Comment aider ce vieux gardien à se libérer ?", opts: [
        { label: "Rallumer les runes des originels", blessing: "runes" },
        { label: "Le relever à mains nues, face à lui", blessing: "courage" },
      ] },
      { boss: { name: "Golem du serment", type: "Golem", hp: 54000, atk: 2600, reward: 48, elite: { id: "massue", name: "Massue écrasante", desc: "+6 % d'ATK à chacun de ses tours" }, intro: "Le golem baisse sa garde pour vous écouter : il en profite pour frapper." } },
    ],
  },
  {
    act: "Acte IV — Les braises d'avant",
    title: "La triade de fer",
    scene: { art: "triade-fer", sky: "dawn", ground: "village", sunX: 250, actors: [
      { cls: "Chevalier", color: "#e3b23c", x: 120 },
      { cls: "Rôdeur", color: "#4f9eff", x: 160, flip: true },
    ] },
    events: [
      { t: "Trois fantassins d'élite, alignés d'un seul pas, se présentent comme la garde morte des serments anciens. Les villages les racontent comme des fables." },
      { s: "Dame Elise", t: "Trois d'un coup, qui portent des armes que je reconnais — celles de notre armurerie du serment." },
      { s: "Orwen", t: "Ils frappent ensemble. Une seule seconde d'écart, et leur formation de fer ne suffit plus." },
      { boss: { name: "La triade de fer", type: "Fantassin", hp: 58000, atk: 2700, reward: 50, elite: { id: "meute", name: "Chasse en meute", desc: "un second prédateur frappe chaque tour" }, intro: "Trois fantassins qui frappent en même temps. Attention au second coup." } },
    ],
  },
  {
    act: "Acte IV — Les braises d'avant",
    title: "Le sanguinaire des cratères",
    scene: { art: "crateres", sky: "ash", ground: "vulkan", sunX: 60, actors: [
      { cls: "Berserker", color: "#c34a2f", x: 120 },
      { cls: "Archer", color: "#3ba75c", x: 160, flip: true },
    ] },
    events: [
      { t: "Au fond du dernier cratère, dans la poussière sèche, attend ce que les villages nomment le Sanguinaire : une hache de braise qui traque les blessés." },
      { s: "Kaeren", t: "Il suit les blessures, il sait les trouver. Alors soignez-vous entre deux coups, ou tenez debout jusqu'au bout." },
      { boss: { name: "Sanguinaire des cratères", type: "Sanguinaire", hp: 62000, atk: 2850, reward: 52, elite: { id: "souffle", name: "Souffle de cendres", desc: "brûle toute l'équipe (3 % PV max) à chaque tour" }, intro: "L'ordre de braise chasse les blessés. Restez debout." } },
    ],
  },
  /* --- Epilogue --- */
  {
    act: "Epilogue — Les origines",
    title: "Les trois qui restaient debout",
    scene: { art: "epilogue", sky: "dawn", ground: "sanctuaire", sunX: 160, actors: [
      { cls: "Chevalier", color: "#e3b23c", x: 120 },
      { cls: "Mage", color: "#6b4f9e", x: 160, flip: true },
    ] },
    events: [
      { t: "Sous le cratère refroidi, vos lanternes trouvent un sanctuaire que personne n'avait vu depuis un siècle. Trois statues veillent sur une muraille de serments." },
      { t: "Sur le socle, une inscription : « Trois restèrent debout : la lame, la rune et l'ordre. Ils forgèrent les premières reliques et portèrent les premières bannières. »" },
      { s: "Dame Elise", t: "La lame, la rune et l'ordre. C'est nous. C'était eux avant nous — et avant eux, d'autres. Il y a toujours eu des volontaires." },
      { t: "La plus vieille statue se penche vers vous, et le sanctuaire raconte : bien avant les rois défaillants, un premier dragon descendit du nord, et trois volontaires restèrent debout pour lui tenir tête." },
      { t: "Leur serment fut le premier. La Lame du Raid, l'Étendard des trois phases, les runes et l'orbe : tout ce que la Forge répare aujourd'hui a été forgé par leur main, transmis de génération en génération." },
      { t: "Le souffle du sanctuaire se soulève d'un coup : du fond de la dalle, l'écho du premier dragon se lève comme un défi jeté au temps." },
      { boss: { name: "Écho du premier dragon", type: "Sorcier", hp: 66000, atk: 3000, reward: 55, intro: "Le souvenir brûle plus fort que la cendre. Regardez-le endurer, puis tomber." } },
      { t: "L'écho retombe en poussière tiède. Sur la muraille, une dernière ligne s'allume : « Trois restèrent debout, et le monde se souvint. »" },
      { t: "FIN DE L'EPILOGUE — Astéria commence toujours par trois volontaires : ceux qui restent debout. La suite, c'est vous qui la perpétuez." },
    ],
  },
];

// Chaque chapitre devient un véritable niveau : une escarmouche jouable
// est insérée dans le parcours, avant le boss lorsqu'il y en a un.
const STORY_SKIRMISH_TYPES = ["Brute", "Assassin", "Sorcier", "Capitaine", "Fantassin", "Nécromant", "Banshee", "Golem", "Oracle"];
STORY.forEach((chapter, index) => {
  if (chapter.events.some((event) => event.fight)) return;
  const bossIndex = chapter.events.findIndex((event) => event.boss);
  const insertAt = bossIndex >= 0 ? Math.max(1, bossIndex - 1) : Math.max(1, Math.min(2, chapter.events.length - 1));
  const type = STORY_SKIRMISH_TYPES[index % STORY_SKIRMISH_TYPES.length];
  chapter.events.splice(insertAt, 0, {
    fight: {
      name: ["Éclaireur des ombres", "Garde renégat", "Traqueur des runes", "Sentinelle corrompue"][index % 4] + " · " + (index + 1),
      type,
      hp: 3000 + index * 650,
      atk: 420 + index * 35,
      reward: 5 + index * 2,
      intro: "La route est barrée. Une escarmouche vous attend avant de poursuivre."
    }
  });
});
