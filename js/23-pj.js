/* ============================================================================================================
   Versus · 🎲 LA BASE COMMUNE DES PETITS JEUX 2027 (Théo, 05/12/2026 : un grand jeu + la fouille + UN petit jeu par mois)
   ------------------------------------------------------------------------------------------------------------
   Chaque mois de 2027 : le grand jeu tout le mois, UN petit jeu à mécanique neuve du 8 au dernier jour du mois, puis la fouille (chasse
   au trésor) dès le 16 (Théo, 05/12/2026) ; le petit jeu (heure de Paris, le SERVEUR tranche, 5 min de tolérance).
   Le calendrier, la carte, la fenêtre, le jeton de départ et l'envoi vivent dans js/17-semaine.js (SEM_JEUX) ; ce fichier-ci est le MOTEUR
   commun des jeux eux-mêmes ; chaque jeu est un fichier à part, js/pj/<id>.js, chargé SEULEMENT quand on ouvre le jeu (ou quand il est
   ouvert ce jour-là, en arrière-plan) : l'ouverture de l'appli ne grossit pas avec les 24 jeux.
   Le modèle de sécurité est celui de l'Anneau invisible : l'appli NOTE LES GESTES, le serveur REJOUE la partie avec un moteur identique
   (même code, sans dessin) et refuse tout score qui ne sort pas de ces gestes.

   ── POUR AJOUTER UN PETIT JEU (février, mars…) : 4 endroits, rien d'autre ─────────────────────────────────
   1. js/pj/<id>.js (appli) : le moteur (bloc MOTEUR, voir plus bas) + le dessin, enregistrés par pjEnregistrer("<id>", { … }).
   2. PJ_CAT ci-dessous : une ligne { nom, ico, unite, champs, parJoueur?, apercu } (ce qu'il faut AVANT d'avoir chargé le jeu).
   3. SEM_JEUX (js/17-semaine.js) ET VS_SEM_JEUX (app_scripts/versus/Semaine.js) : { aaaamm: "<id>" } (un jeu hors calendrier reste en réserve).
   4. app_scripts/versus/PJ_<Nom>.js (serveur) : la COPIE EXACTE du bloc MOTEUR + VS_PJ.<id> = { nom, ico, champs, traceMax, parJoueur?, moteur }.
   Tests : outils-tests/tpj-janvier.js montre comment tester un jeu (pilote automatique, copie identique appli / serveur, partie rejouée).
   🎭 UN NOUVEAU DÉCOR POUR UN JEU EXISTANT (mai → août 2027) : PJ_CAT[id] avec base: "<jeu d'origine>", js/pj/<id>.js qui appelle
   pjHabiller(id, base, { regles, skin, evenement, bilan }) (aucun moteur), VS_PJ.<id> au serveur dans le fichier du jeu d'origine (même
   fabrique de moteur), et la ligne du calendrier. Le dessin du jeu d'origine lit G.skin (ses dessins et ses mots remplaçables).

   ── LE MOTEUR (pur : aucun dessin, aucun Math.random, aucune horloge) ──────────────────────────────────────
   Écrit entre deux marques « /* <<MOTEUR-<NOM> » et « /* MOTEUR-<NOM>>> *\/ », copiées À L'IDENTIQUE dans le fichier serveur (le test compare
   le texte). Pour donner le même résultat sur Chrome, Firefox, Safari et Google : seulement + − × ÷, Math.floor / round / min / max / abs /
   sqrt / imul ; JAMAIS Math.sin, cos, tan, exp, log, pow, hypot, atan (leurs derniers chiffres changent d'un navigateur à l'autre).
   Le hasard vient de pjAlea_(graine) (bloc PJ-COMMUN). Une fabrique sans argument rend :
     M.nouvelle(graine) → E   l'état d'une partie neuve ; E porte AU MOINS : t (ms de jeu), score, vies, fini (booléen), fin (ms de la fin),
                              ev (tableau d'événements pour le dessin et les sons : { k: "…", t, … } ; mis à null par le serveur, qui n'en a pas besoin)
     M.avancer(E, t)          avance jusqu'à t ms (tout ce qui arrive tout seul : un objet raté, une vie perdue…). Le résultat ne dépend QUE
                              des gestes : avancer(E, a) puis avancer(E, b) == avancer(E, b) (l'appli avance image par image, le serveur d'un coup).
     M.geste(E, g)            un geste g = [t, a, b…] (t ≥ E.t, entiers) : avance d'abord jusqu'à t, puis applique le geste.
                              Renvoie false si le geste est IGNORÉ (recharge, avant le début…) : l'appli ne le note pas (la trace reste
                              courte), et le rejeu donne le même résultat sans lui (avancer ne dépend pas du découpage du temps).
     M.max(graine, t)         le meilleur score possible à t ms (plafond ; refus immédiat au-dessus, sans rejouer).
   La partie se termine quand le moteur met E.fini = true (en général : 0 vie). Un geste = des ENTIERS : t (ms) puis « champs − 1 » valeurs
   de 0 à 4095 (ex. x et y du doigt sur la toile 320 × 400). PJ_CAT[id].champs = 1 (des instants seulement), 3 (instant, x, y), ou ce que le jeu code (février : 6 pour un trait, 2 pour une case du doigt).

   ── LE JEU CÔTÉ APPLI : pjEnregistrer(id, def) ──────────────────────────────────────────────────────────────
     def.moteur               la fabrique du moteur (ci-dessus)
     def.regles               3 ou 4 lignes courtes (écran d'intro), avec un emoji en tête
     def.dessin(G, c, dt)     dessine tout (toile 320 × 400) : G.E (l'état du moteur), G.enJeu (false = écran d'intro, la partie n'a pas
                              commencé), G.horloge (s, pour les animations), G.V (un objet libre pour les effets du jeu), G.couleur (couleur du pilote)
     def.evenement(G, ev)     (option) un événement du moteur : son (pjSon), secousse, éclats, vibration d'ambiance (pjVibrer)
     def.image(G, dt)         (option) à chaque image pendant la partie (ex. sons calés sur le rythme)
     def.toucher(G, x, y)     (option) réponse visuelle immédiate au doigt
     def.debut(G)             (option) au départ d'une partie
     def.poser / glisser / lever (G, x, y, stamp, e)   (option, février 2027) les jeux qui SUIVENT le doigt (tracer, garder appuyé) : le
                              premier doigt posé seulement ; le jeu note lui-même ses gestes avec G.noter([valeurs…], stamp) (false = ignoré).
                              Avec def.poser, un toucher ne fait plus de geste tout seul et la touche Espace ne sert pas.
     def.intro()              (option) un bout de HTML sous les règles de l'intro (ex. les signes en petites images)
     def.couteau = true       (option, novembre 2027 : les gestes-couteau, glisser vite) : pendant la partie, la page ne défile plus et ne se
                              recharge plus en tirant vers le bas (touch-action, overscroll) ; un glissé peut COMMENCER un peu hors de la toile
                              (48 px autour, jamais sur un bouton) ; un doigt resté « coincé » (aucun signe depuis 0,7 s) laisse la place au
                              suivant ; changer d'onglet annule le glissé en cours (def.annuler(G)) ; un toucher sur le fond du cadre ne ferme
                              jamais le jeu en pleine partie (seuls ✕ et « Fermer »). Test : outils-tests/tpj-novembre.js (section 8).
     def.avant(G)             (option) à chaque image, AVANT que le temps du jeu avance (ex. valider un coup déjà fini, sans perdre une image)
     def.annuler(G)           (option) le glissé en cours est abandonné (onglet caché)
   🛡️ Garde-fou (tous les petits jeux) : quand la trace atteindrait PJ_TRACE_GARDE caractères (59 800, le serveur en accepte 60 000 depuis le 15/12/2026), les
   nouveaux gestes ne sont plus ni joués ni notés : l'appli et le serveur rejouent toujours exactement les mêmes gestes, et une partie
   honnête n'est jamais refusée pour « trace trop longue ».
   Le moteur commun (jeuPJ) s'occupe du reste, pareil pour tous les jeux : écran d'intro (règles, record, choix des fantômes), jeton de départ,
   3 cœurs et score en haut, fantômes (👑 le 1er et 👻 mon record, montrés comme une bulle de score au même instant de la partie : le serveur
   rejoue la partie du 1er et n'envoie que sa courbe de score, jamais ses gestes), fin de partie, envoi, file hors réseau, aperçu admin.
   Toucher : un doigt posé = un geste (t = l'instant du toucher, rattrapé sur l'horloge du jeu) ; au clavier (ordinateur), Espace = toucher au centre.

   ── UNE PARTIE DIFFÉRENTE À CHAQUE FOIS (Théo, 05/12/2026 : « si c'est identique, ça va être vite chiant ») ──────────────────
   Le hasard d'un moteur vient de la graine du mois ET d'un geste déjà joué (son instant à la milliseconde, E.dernier), jamais de la graine
   seule : chaque partie est différente, le serveur la recalcule depuis la trace, la difficulté (rythme, paliers) ne change pas. Ce qui est
   tiré d'avance (mesures, trajet…) l'est à un moment fixe de la partie (dans avancer), jamais pendant le dessin. Le plafond M.max ne dépend
   donc plus du tirage : il compte le plus serré possible. PJ_CAT[id].fixe = true : la même partie pour tous (l'intro le dit).

   ── CASSE-TÊTE (une grille par joueur) ─────────────────────────────────────────────────────────────────────
   PJ_CAT[id].parJoueur = true (et VS_PJ.<id>.parJoueur = true) : la graine devient « pj·<id>·<aaaamm-n>·<prénom> » (pjGraine_) : chacun a SA
   grille, toujours la même pour lui. Le moteur doit garantir la même difficulté pour tous à partir de la graine (ex. tirer des grilles jusqu'à en
   trouver une qui se résout en EXACTEMENT N coups au minimum, N fixé par le jeu) ; comme le serveur fait tourner le même moteur avec la même
   graine, la difficulté est vérifiée d'office. Se passer la solution ne sert à rien.

   ── DESSIN ────────────────────────────────────────────────────────────────────────────────────────────────
   Jamais le rouge contre le vert comme seule différence (daltoniens) : un « raté » et un « réussi » diffèrent aussi par la forme, le texte ou
   l'icône (✓ / ✗ / ★), et de préférence par bleu / orange. Lisible à 390 px, fluide sur Firefox Android (pas de flou ni d'ombre à chaque image).
   « réduire les animations » (reduit) : pas de secousse, pas de défilement inutile.
   ============================================================================================================ */
"use strict";

/* <<PJ-COMMUN · copie EXACTE dans app_scripts/versus/Semaine.js (le test outils-tests/tpj-janvier.js compare le texte). Le hasard à graine,
   le codage des gestes et la partie rejouée : le même code des deux côtés. */
const PJ_B64_ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** le hasard à graine fixe (FNV-1a puis mulberry32) : la même suite de nombres partout */
function pjAlea_(graine) {
  let h = 2166136261; const s = String(graine); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0 || 1;
  return function () { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
/** la graine d'une partie : la même pour tous (« pj·marteleurs·202701-1 »), ou une par joueur (casse-tête) */
function pjGraine_(id, cle, nom, parJoueur) { return 'pj·' + id + '·' + cle + (parJoueur ? '·' + nom : ''); }
/** les gestes [[t, a, b…]] en texte : par geste, l'écart de temps (2 caractères, 0 à 4094 ms ; « __ » = 4095 ms de plus, sans geste), puis
    champs − 1 valeurs de 0 à 4095 (2 caractères chacune) */
function pjCoder_(l, champs) {
  let o = '', p = 0; const c2 = v => PJ_B64_[v >> 6] + PJ_B64_[v & 63];
  for (let i = 0; i < l.length; i++) { const g = l[i]; let d = Math.max(0, Math.round(g[0]) - p); p += d;
    while (d >= 4095) { o += '__'; d -= 4095; }
    o += c2(d); for (let k = 1; k < champs; k++) o += c2(Math.max(0, Math.min(4095, Math.round(g[k]) || 0))); }
  return o;
}
/** le texte lu en gestes ; null s'il est mal formé ou trop long (🔓 15/12/2026 : 60 000 caractères, plus de 30 min de jeu ; avant 9 000, plein vers 5 min 30 au vif d'or) */
function pjLire_(s, champs, max) {
  if (typeof s !== 'string' || s.length % 2 || s.length > (max || 60000) || !/^[A-Za-z0-9_-]*$/.test(s)) return null;
  const l = []; let i = 0, t = 0; const lit = () => PJ_B64_.indexOf(s[i++]) * 64 + PJ_B64_.indexOf(s[i++]);
  while (i < s.length) { const v = lit(); if (v === 4095) { t += 4095; if (i >= s.length) return null; continue; }
    t += v; const g = [t]; for (let k = 1; k < champs; k++) { if (i >= s.length) return null; g.push(lit()); } l.push(g); }
  return l;
}
/** la partie rejouée à partir des gestes : { E, score, fin, fini } ; elle s'arrête à la fin de partie, ou à tMax ms au plus tard */
function pjRejouer_(fabrique, graine, gestes, tMax) {
  const M = fabrique(), E = M.nouvelle(graine); E.ev = null;
  for (let i = 0; i < gestes.length && !E.fini; i++) { if (gestes[i][0] > tMax) break; if (gestes[i][0] < E.t) return { E: E, score: E.score, fin: E.fin, fini: false, faux: true }; M.geste(E, gestes[i]); }
  if (!E.fini) M.avancer(E, tMax);
  return { E: E, score: E.score, fin: E.fin, fini: E.fini };
}
/** la courbe du score (une valeur tous les dixièmes de seconde, les 3 premières minutes) : le fantôme qu'on montre aux autres */
function pjCourbe_(fabrique, graine, gestes) {
  const M = fabrique(), E = M.nouvelle(graine), c = []; E.ev = null; let i = 0;
  for (let k = 0; k < 1800; k++) { const t = k * 100;
    while (i < gestes.length && gestes[i][0] <= t && !E.fini) { if (gestes[i][0] >= E.t) M.geste(E, gestes[i]); i++; }
    if (!E.fini) M.avancer(E, t); c.push(E.score); if (E.fini && t >= E.fin) break; }
  return c;
}
/** la courbe en texte (3 caractères par valeur, de 0 à 262 143) et retour */
function pjCourbeCoder_(c) { let o = ''; for (let i = 0; i < c.length; i++) { const v = Math.max(0, Math.min(262143, Math.round(c[i]) || 0)); o += PJ_B64_[v >> 12] + PJ_B64_[(v >> 6) & 63] + PJ_B64_[v & 63]; } return o; }
function pjCourbeLire_(s) {
  if (typeof s !== 'string' || !s.length || s.length % 3 || s.length > 5400 || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
  const o = []; for (let i = 0; i < s.length; i += 3) o.push(PJ_B64_.indexOf(s[i]) * 4096 + PJ_B64_.indexOf(s[i + 1]) * 64 + PJ_B64_.indexOf(s[i + 2])); return o;
}
/* PJ-COMMUN>> */
/** 🛡️ la trace n'atteint jamais la limite du serveur (traceMax 60 000 depuis le 15/12/2026 ; avant 9 000, pleine vers 5 min 30 au vif d'or) : au-delà de
    59 800 caractères, plus aucun geste n'est joué ni noté (voir noter) */
const PJ_TRACE_MAX = 60000, PJ_TRACE_GARDE = 59800;
/** ⏸️ une partie laissée en pause plus de 1 h 55 (le serveur refuse un départ de plus de 2 h) se termine proprement, sans rien envoyer (voir tropLongue) */
const PJ_PAUSE_MAX = 115 * 60 * 1000;

/* ---------- 📇 LE CATALOGUE : ce qu'il faut savoir d'un jeu AVANT de l'avoir chargé (carte, classement, aperçu) ----------
   apercu = le classement INVENTÉ de l'aperçu admin (jamais de vrais prénoms). */
const PJ_CAT = {
  marteleurs: { nom: "Les marteleurs", ico: "🥁", unite: "points", champs: 1, apercu: [["Pilote A", 412], ["Pilote B", 287], ["Pilote C", 133]] },
  embuscade: { nom: "L'embuscade Fremen", ico: "🗡️", unite: "points", champs: 3, apercu: [["Pilote B", 224], ["Pilote A", 118], ["Pilote C", 48]] },
  sortileges: { nom: "Les sortilèges", ico: "🪄", unite: "sorts", champs: 13, apercu: [["Pilote A", 131], ["Pilote C", 88], ["Pilote B", 42]] },
  vif: { nom: "Le vif d'or", ico: "✨", unite: "points", champs: 2, apercu: [["Pilote B", 3240], ["Pilote A", 2175], ["Pilote C", 812]] },
  // mars 2027 (« Le pays des merveilles ») : js/pj/cartes.js, js/pj/tasses.js
  cartes: { nom: "Le château de cartes", ico: "🃏", unite: "étages", champs: 1, apercu: [["Pilote C", 96], ["Pilote A", 61], ["Pilote B", 27]] },
  tasses: { nom: "Le chat sous les tasses", ico: "🎩", unite: "trouvailles", champs: 2, apercu: [["Pilote A", 21], ["Pilote B", 14], ["Pilote C", 6]] },
  // avril 2027 (« La Terre du Milieu ») : js/pj/pont.js, js/pj/fleches.js
  pont: { nom: "Le pont de Khazad-dûm", ico: "🌉", unite: "dalles", champs: 2, apercu: [["Pilote B", 118], ["Pilote A", 74], ["Pilote C", 31]] },
  fleches: { nom: "Les flèches de l'elfe", ico: "🏹", unite: "points", champs: 1, apercu: [["Pilote C", 88], ["Pilote A", 52], ["Pilote B", 17]] },
  // septembre 2027 (« L'Odyssée ») : js/pj/courants.js (tourner des tuiles de mer pour relier le navire d'Ulysse au port d'Ithaque)
  courants: { nom: "Les courants d'Éole", ico: "⛵", unite: "points", champs: 2, apercu: [["Pilote A", 164], ["Pilote C", 97], ["Pilote B", 38]] },
  // octobre 2027 (« La Chocolaterie ») : js/pj/bulle.js (le pari « jusqu'où j'ose » : gonfler la bulle de chewing-gum)
  bulle: { nom: "La bulle de Violette", ico: "🫧", unite: "points", champs: 2, apercu: [["Pilote C", 812], ["Pilote A", 540], ["Pilote B", 236]] },
  // novembre 2027 (« Le Mur des titans ») : js/pj/nuque.js (trancher d'un coup sec, dans le sens de la flèche)
  nuque: { nom: "La nuque du Titan", ico: "🗡️", unite: "nuques", champs: 8, apercu: [["Pilote B", 118], ["Pilote A", 74], ["Pilote C", 39]] },
  // 🎭 mai → août 2027 : les 4 jeux de la réserve reviennent avec un NOUVEL HABILLAGE (base = le jeu d'origine : même moteur, mêmes gestes,
  // même rythme ; js/pj/<id>.js ne contient que le décor, les textes et les sons ; voir pjHabiller plus bas)
  arcnavi: { nom: "L'arc des Na'vi", ico: "🏹", unite: "points", champs: 1, base: "fleches", apercu: [["Pilote A", 91], ["Pilote C", 47], ["Pilote B", 22]] },            // mai · Pandora
  sabrelance: { nom: "Le sabre lancé", ico: "⚔️", unite: "points", champs: 3, base: "embuscade", apercu: [["Pilote C", 231], ["Pilote B", 118], ["Pilote A", 52]] },       // juin · Étoiles (le Côté obscur)
  // juillet 2027 (« Petit Chef ») : js/pj/panier.js (attraper, 25/12/2026, après le vote de Noël) ; « La pièce montée » reste en réserve
  panier: { nom: "Le panier du chef", ico: "🥕", unite: "points", champs: 2, apercu: [["Pilote B", 142], ["Pilote A", 96], ["Pilote C", 41]] },
  piecemontee: { nom: "La pièce montée", ico: "🎂", unite: "étages", champs: 1, base: "cartes", apercu: [["Pilote B", 88], ["Pilote A", 55], ["Pilote C", 30]] },       // en réserve (Petit Chef)
  lueur: { nom: "La lueur dans le noir", ico: "🔦", unite: "points", champs: 2, base: "vif", apercu: [["Pilote A", 3010], ["Pilote C", 1985], ["Pilote B", 740]] }     // août · Monde à l'envers
};
/** le jeu : le catalogue (toujours là), et le jeu complet une fois chargé */
const PJ_JEUX = {}, PJ_CHARGE = {};
function pjEnregistrer(id, def) { PJ_JEUX[id] = def; }
/** 🎭 UN HABILLAGE (Théo, 05/12/2026 : mai → août 2027, les jeux de la réserve reviennent avec un nouveau décor) : PJ_CAT[id].base = le jeu
    d'origine. Son fichier js/pj/<id>.js est chargé APRÈS celui du jeu d'origine et appelle pjHabiller(id, base, h) : le jeu d'origine, avec
    h.regles, h.evenement, h.bilan… et h.skin (les dessins et les mots remplacés : le dessin du jeu d'origine lit G.skin). Le MOTEUR n'est
    jamais remplacé : la partie est exactement celle du jeu d'origine (graine « pj·<id>·<aaaamm-1> » : un autre tirage, même difficulté) et
    le serveur la rejoue avec le même moteur (VS_PJ.<id>, dans le fichier serveur du jeu d'origine). Classement à part (clé du mois). */
function pjHabiller(id, base, h) {
  const B = PJ_JEUX[base]; if (!B) throw new Error("jeu d'origine absent : " + base);
  pjEnregistrer(id, Object.assign({}, B, h, { moteur: B.moteur, base, skin: Object.assign({}, B.skin, h.skin) }));
}
/** 💻 (10/12/2026) la version ordinateur est-elle allumée (js/ordi.js) ? Pour les mots dessinés sur la toile (souris au lieu du doigt) */
function pjOrdi() { return document.documentElement.classList.contains("ordi"); }
/** charge js/pj/<id>.js une seule fois (Promise du jeu ; refusée si le réseau manque : on peut réessayer) ; un habillage charge d'abord son jeu d'origine */
function pjCharger(id) {
  if (PJ_JEUX[id]) return Promise.resolve(PJ_JEUX[id]);
  if (!PJ_CAT[id]) return Promise.reject(new Error("jeu inconnu"));
  if (PJ_CHARGE[id]) return PJ_CHARGE[id];
  const base = PJ_CAT[id].base;
  if (base && !PJ_JEUX[base]) return pjCharger(base).then(() => pjCharger(id));
  return (PJ_CHARGE[id] = new Promise((ok, ko) => {
    const s = document.createElement("script"), v = (self.VERSUS_VERSION || {}).app || "";
    s.src = "js/pj/" + id + ".js" + (v ? "?v=" + encodeURIComponent(v) : ""); s.async = true;
    s.onload = () => { if (PJ_JEUX[id]) ok(PJ_JEUX[id]); else { delete PJ_CHARGE[id]; ko(new Error("jeu vide")); } };
    s.onerror = () => { delete PJ_CHARGE[id]; s.remove(); ko(new Error("réseau")); };
    document.head.appendChild(s);
  }));
}
/** en arrière-plan (le jeu du jour), sans jamais rien casser */
function pjPrecharger(id) { try { if (PJ_CAT[id] && !PJ_JEUX[id]) pjCharger(id).catch(() => { }); } catch (e) { } }

/* ---------- 🔊 LES SONS : une petite boîte à rythmes à elle (js/sons.js ne sait pas jouer une note à un instant précis), qui respecte le
   réglage 🔊/🔇 de l'appli (SONS.actif()). Jamais indispensable : tout se voit à l'écran. ---------- */
const PJ_SON = { c: null, out: null, bruit: null };
function pjAudio() {
  try { if (!(window.SONS && SONS.actif && SONS.actif())) return null;
    if (!PJ_SON.c) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; PJ_SON.c = new AC(); const g = PJ_SON.c.createGain(); g.gain.value = .5; g.connect(PJ_SON.c.destination); PJ_SON.out = g; }
    if (PJ_SON.c.state === "suspended") PJ_SON.c.resume();
    return PJ_SON.c; } catch (e) { return null; }
}
/** le retard du haut-parleur (s), pour qu'un son prévu arrive à l'heure */
function pjRetardSon() { const c = PJ_SON.c; return c ? Math.min(.25, (c.outputLatency || 0) + (c.baseLatency || 0)) : 0; }
function pjNote(c, t, f, dur, type, vol) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type || "sine";
  if (Array.isArray(f)) { o.frequency.setValueAtTime(f[0], t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f[1]), t + dur); } else o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.01, dur / 4)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g); g.connect(PJ_SON.out); o.start(t); o.stop(t + dur + .05);
}
function pjSouffle(c, t, dur, fq, vol, type) {
  if (!PJ_SON.bruit) { const n = c.sampleRate, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; PJ_SON.bruit = b; }
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = PJ_SON.bruit; s.loop = true; fl.type = type || "bandpass"; fl.Q.value = 1;
  if (Array.isArray(fq)) { fl.frequency.setValueAtTime(fq[0], t); fl.frequency.exponentialRampToValueAtTime(fq[1], t + dur); } else fl.frequency.value = fq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  s.connect(fl); fl.connect(g); g.connect(PJ_SON.out); s.start(t); s.stop(t + dur + .05);
}
/** un son, maintenant ou dans « dans » secondes : battement, tambour, parfait, rate, ver, lancer, touche, boum, ralenti, fin */
function pjSon(k, dans) {
  const c = pjAudio(); if (!c) return;
  try { const t = c.currentTime + Math.max(0, dans || 0);
    if (k === "battement") pjNote(c, t, [180, 90], .09, "sine", .22);
    else if (k === "mesure") { pjNote(c, t, [240, 110], .12, "sine", .3); pjSouffle(c, t, .05, 3000, .05, "highpass"); }
    else if (k === "tambour") { pjNote(c, t, [140, 48], .22, "sine", .55); pjSouffle(c, t, .08, [900, 200], .18, "lowpass"); }
    else if (k === "parfait") { pjNote(c, t, [150, 50], .24, "sine", .6); pjSouffle(c, t, .08, [1200, 240], .2, "lowpass"); pjNote(c, t + .01, 1568, .14, "triangle", .07); }
    else if (k === "rate") pjNote(c, t, [210, 110], .2, "square", .07);
    else if (k === "ver") { pjSouffle(c, t, 1.2, [260, 70], .35, "lowpass"); pjNote(c, t, [70, 38], 1.1, "sawtooth", .12); }
    else if (k === "lancer") pjSouffle(c, t, .22, [2400, 900], .12, "bandpass");
    else if (k === "touche") { pjNote(c, t, [1300, 700], .12, "triangle", .1); pjSouffle(c, t, .25, [1800, 300], .2, "lowpass"); }
    else if (k === "boum") { pjNote(c, t, [110, 40], .45, "sine", .45); pjSouffle(c, t, .5, [1600, 120], .3, "lowpass"); }
    else if (k === "ralenti") { pjNote(c, t, [500, 160], .9, "sine", .12); pjNote(c, t, [760, 250], .9, "triangle", .05); }
    else if (k === "fin") [523, 440, 349, 262].forEach((f, q) => pjNote(c, t + q * .12, f, .25, "triangle", .1));
  } catch (e) { /* jamais bloquant */ }
}
/** 📳 une vibration d'AMBIANCE seulement (jamais une information : rien ne vibre sur iPhone ni sur Firefox) ; coupée avec le son */
function pjVibrer(ms) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(ms); } catch (e) { } }   // comme les autres jeux : passe par SONS (vibrations coupées par Théo le 24/11)
/** la couleur du pilote (les variables --p0… du thème, lues une fois) */
function pjCouleur() {
  try { const i = D.personnes.findIndex(p => p.nom === moiVrai()), v = getComputedStyle(document.documentElement).getPropertyValue("--p" + (i < 0 ? 0 : i % 5)).trim(); return v || "#4C9AFF"; } catch (e) { return "#4C9AFF"; }
}

/* ---------- 👻 LES FANTÔMES : des courbes de score (une valeur tous les dixièmes de seconde) ---------- */
/** les fantômes de la partie qui commence : mon record (rejoué ici depuis mes gestes gardés) et le 1er (courbe donnée par le serveur) */
function pjFantomesPartie(id, cle, apercu) {
  const C = PJ_CAT[id], def = PJ_JEUX[id];
  if (apercu) return [{ tr: Array.from({ length: 1800 }, (_, i) => Math.floor(i * i / 2600 + i / 9)), nom: "Pilote A", or: true }];
  if (!semVisible() || !def) return [];
  const l = [], x = semLire("versus.semFantomes")[cle], r = semRecords()[cle]; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  if (x && typeof x.g === "string" && x.s === r) { try { const g = pjLire_(x.g, C.champs, PJ_TRACE_MAX); if (g) l.push({ tr: pjCourbe_(def.moteur, pjGraine_(id, cle, moi, C.parJoueur), g), moi: true }); } catch (e) { } }
  const F = SEM_FANT_SRV[cle]; if (F && F.tr && F.nom && F.nom !== moi) l.push({ tr: F.tr, nom: F.nom, or: true });
  return l;
}
/** la bulle « 👑 Kévin 23 · 👻 toi 19 » (en haut, au même instant de la partie) */
function pjBulleFantomes(G, c) {
  const l = G.fants; if (!l || !l.length || !G.enJeu) return;
  const k = Math.min(1799, Math.floor(G.t * 10)), t = l.map(f => (f.or ? "👑 " + f.nom : "👻 toi") + " " + (k < f.tr.length ? f.tr[k] : f.tr[f.tr.length - 1] + " (fini)")).join("  ·  ");
  c.font = "800 12px Saira, system-ui, sans-serif"; const w = Math.min(G.W - 16, c.measureText(t).width + 22);
  c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, (G.W - w) / 2, 42, w, 22, 11); c.fill(); avTexte(c, t, G.W / 2, 53, 12, "#FFE7B0");
}

/* ---------- 🕹️ LE MOTEUR COMMUN D'UNE PARTIE (une toile, une boucle) : jeuPJ(zone, id, { cle, apercu, apres }) ---------- */
function jeuPJ(zone, id, o) {
  const C = PJ_CAT[id], W = 320, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1);
  zone.innerHTML = '<div class="avj sem-j pj-j"><canvas class="avj-c" width="' + W * dpr + '" height="' + H * dpr + '" aria-label="' + esc(C.nom) + '"></canvas>' +
    '<div class="avj-voile"><span class="avj-ico" aria-hidden="true">' + C.ico + '</span><p class="pj-charge">⏳ Le jeu arrive…</p></div></div>';
  const cv = zone.querySelector("canvas"), ctx = cv.getContext("2d"), voile = zone.querySelector(".avj-voile");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // 💻 (10/12/2026) version ordinateur : la toile est affichée en grand, sa finesse suit la taille affichée (le jeu reste en 320 × 400) ; téléphone inchangé
  let finesse = dpr;
  const regler = () => { const n = pjOrdi() && cv.clientWidth > 0 ? Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * cv.clientWidth / W)) : dpr;
    if (Math.abs(n - finesse) < .02) return; finesse = n; cv.width = W * n; cv.height = H * n; ctx.setTransform(n, 0, 0, n, 0, 0); };
  const redim = () => { if (!vivant || !cv.isConnected) { removeEventListener("resize", redim); return; } regler(); };
  if (pjOrdi()) regler(); addEventListener("resize", redim);
  let def = null, M = null, G = null, raf = 0, last = 0, vivant = true, enDepart = false;
  const J = { unite: C.unite }, fmt = v => avFmt(J, v);
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const graine = () => pjGraine_(id, o.cle, moi, C.parJoueur);
  function nouveau(enJeu) {
    G = { W, H, t: 0, horloge: G ? G.horloge : 0, ts: 0, enJeu, fin: false, V: {}, E: M.nouvelle(graine()), gestes: [], taille: 0, tDernier: 0, couleur: pjCouleur(), apercu: !!o.apercu, vies0: 0, skin: def.skin || {} };
    G.vies0 = G.E.vies; G.noter = noter;
    if (enJeu) G.fants = avFantFiltre(pjFantomesPartie(id, o.cle, o.apercu));
  }
  const htmlIntro = () => '<span class="avj-ico" aria-hidden="true">' + C.ico + '</span><p class="avj-parcours">🧭 ' + (C.parJoueur ? "Ta grille, de même difficulté pour tous" : C.fixe ? "La même partie pour tout le monde" : "Une partie différente à chaque fois, aussi dure pour tous") + "</p>" +
    '<ul class="pj-regles">' + (def.regles || []).map(r => "<li>" + esc(r) + "</li>").join("") + "</ul>" + (def.intro ? def.intro() : "") + (!def.poser && C.champs < 3 ? '<p class="ordi-clavier">⌨️ Au clavier : <kbd>Espace</kbd> fait comme un clic</p>' : "") + '<p class="avj-rec"></p><button class="btn acc" type="button" data-semj="go">▶ Jouer</button><div class="avj-fant" hidden></div>';   // « Jouer » avant les fantômes : toujours visible sans faire défiler
  const majRecord = () => { const r = o.apercu ? undefined : semRecords()[o.cle], z = voile.querySelector(".avj-rec"); if (z) z.textContent = r !== undefined ? "🏅 Ton record : " + fmt(r) : ""; };
  function majLegende() { try { avFantChoix(voile.querySelector(".avj-fant"), pjFantomesPartie(id, o.cle, o.apercu), majLegende); } catch (e) { } }
  const direVoile = (b, t) => { let m = voile.querySelector(".avj-pause"); if (!m) { m = document.createElement("p"); m.className = "avj-pause"; m.setAttribute("aria-live", "polite"); b.before(m); } m.textContent = t; };
  function lancer(dep) { pjAudio(); nouveau(true); G.depart = dep; G.parti = Date.now(); voile.hidden = true; last = 0; verrou(true); montrerToile(); if (def.debut) try { def.debut(G); } catch (e) { console.error(e); } }
  /** 💻 (10/12/2026) ordinateur : au départ, toute la toile à l'écran (la molette ne fait plus défiler pendant la partie, voir « molette ») */
  function montrerToile() { if (!pjOrdi()) return; const r = cv.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) try { cv.scrollIntoView({ block: r.height > innerHeight ? "start" : "nearest" }); } catch (e) { } }
  /** 🔒 (def.couteau) pendant la partie : rien ne défile, rien ne se recharge en tirant, ni la fenêtre ni le cadre du jeu ; tout revient après */
  let verrouille = null;
  function verrou(on) {
    if (!def || !def.couteau || !!verrouille === !!on) return;
    const hote = cv.closest(".sem-ov") || zone, l = [[hote, "touchAction"], [hote, "overscrollBehavior"], [document.documentElement, "overscrollBehavior"], [document.body, "overscrollBehavior"]];
    if (on) { verrouille = l.map(([el, k]) => [el, k, el.style[k]]); for (const [el, k] of l) el.style[k] = "none"; }
    else { for (const [el, k, v] of verrouille) el.style[k] = v; verrouille = null; }
  }
  function brancherGo() {
    const b = voile.querySelector('[data-semj="go"]'); if (!b) return;
    b.addEventListener("click", async ev => { ev.stopPropagation(); if (enDepart) return;
      if (!o.apercu && !semJouable(o.cle)) { const S = semDeCle(o.cle); direVoile(b, semNum() < S.debut ? "🔒 Ce petit jeu ouvre le " + semJourTxt(S.debut, true) + "." : "🔒 Ce petit jeu est fini : il ne se joue plus."); return; }
      if (o.apercu) { lancer(null); return; }
      enDepart = true; b.disabled = true; direVoile(b, "⏳ Départ…"); chargerFantomeSemaine(o.cle);
      let dep = null; try { dep = await semDemanderJeton(id); } finally { enDepart = false; b.disabled = false; }
      if (!vivant || !cv.isConnected) return;
      if (dep.refus) { direVoile(b, "⚠️ " + dep.message); return; }
      const m = voile.querySelector(".avj-pause"); if (m) m.remove();
      lancer(dep); });
  }
  function terminer() {
    if (!G || G.fin) return; G.fin = true; G.enJeu = false; verrou(false); doigt = null;
    const E = G.E, sc = Math.round(E.score), duree = Math.round(E.fin / 10) / 100, code = pjCoder_(G.gestes, C.champs);
    const valide = Number.isInteger(sc) && sc >= 0 && sc <= M.max(graine(), E.fin) && code.length <= PJ_TRACE_MAX;
    const Rr = semRecords(), av = o.apercu ? undefined : Rr[o.cle], dep = G.depart, compte = !o.apercu && valide && !!dep && dep.ok, mieux = compte && (av === undefined || sc > av);
    if (mieux && semVisible()) { Rr[o.cle] = sc; stock.set("versus.semRecords", JSON.stringify(Rr)); const F = semLire("versus.semFantomes"); F[o.cle] = { s: sc, g: code }; try { stock.set("versus.semFantomes", JSON.stringify(F)); } catch (e) { } }
    pjSon("fin", .15);
    const msg = !valide ? "Cette partie sort des limites du jeu : elle ne compte pas." : "💔 Plus de vies ! Tu as tenu " + avDuree(E.fin / 1000) + ".";
    const etat = o.apercu ? "👁️ Aperçu : rien n'est envoyé ni gardé." : !valide ? "" : compte ? "⏳ Envoi au serveur…" : "📴 Pas de réseau au départ : c'était un entraînement, cette partie ne compte pas au classement.";
    voile.classList.add("fin");
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">' + (mieux ? "🏅" : C.ico) + "</span><b>" + esc(fmt(sc)) + "</b><p>" + esc(msg) + "</p>" + (def.bilan ? '<p class="pj-bilan">' + esc(def.bilan(G)) + "</p>" : "") + '<p class="avj-rec">' +
      (mieux ? (av === undefined ? "Premier score : c'est ton record !" : "Nouveau record !") : av !== undefined ? "🏅 Ton record : " + esc(fmt(av)) : "") + '</p><p class="sem-envoi" aria-live="polite">' + esc(etat) + '</p><div class="avj-fant" hidden></div><button class="btn acc" type="button" data-semj="go">🔁 Rejouer</button>';
    if (typeof sigLien === "function" && !o.apercu) voile.insertAdjacentHTML("beforeend", sigLien("petit · " + id, C.ico + " " + C.nom + " (petit jeu)", (dep && dep.jeton) || id + "|" + G.parti));   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    voile.hidden = false; brancherGo(); majLegende();
    if (compte) semEnvoyerPartie(dep, { jeu: id, score: sc, duree, trace: code, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, o.cle, t => { const z = voile.querySelector(".sem-envoi"); if (z && z.isConnected) z.textContent = t; }, () => chargerFantomeSemaine(o.cle, majLegende));
    if (typeof o.apres === "function") try { o.apres(); } catch (e) { }
  }
  /** ⏸️ partie laissée en pause trop longtemps (le serveur refuse un départ de plus de 2 h) : finie proprement, sans rien envoyer ni garder */
  function tropLongue() {
    if (!G || G.fin) return; G.fin = true; G.enJeu = false; verrou(false); doigt = null; voile.classList.add("fin");
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">⏸️</span><p>Partie trop longue en pause : elle ne compte pas, relance-la.</p><div class="avj-fant" hidden></div><button class="btn acc" type="button" data-semj="go">🔁 Rejouer</button>';
    voile.hidden = false; brancherGo(); majLegende();
  }
  function vider() { const l = G.E.ev; if (!l || !l.length) return; G.E.ev = []; if (def.evenement) for (const ev of l) try { def.evenement(G, ev); } catch (e) { console.error(e); } }
  function boucle(ts) {
    if (!vivant || !cv.isConnected) { vivant = false; return; }
    raf = requestAnimationFrame(boucle);
    if (document.hidden) { last = 0; return; }
    // un appareil qui rame ne fait pas jouer au ralenti ; au-delà d'une demi-seconde bloquée : pause (jamais une vie perdue sur un blocage).
    // def.pasMax (s, option d'un jeu à suivre des yeux) : une image en retard n'avance le jeu que de pasMax (le jeu ralentit un instant au
    // lieu de sauter : jamais une tasse qui « saute » d'une place à l'autre sur un à-coup du téléphone)
    const brut = last ? (ts - last) / 1000 : 0, dt = brut > .5 ? 0 : def.pasMax ? Math.min(brut, def.pasMax) : brut; last = ts;
    try {
      G.horloge += dt; if (G.V.flash > 0) G.V.flash = Math.max(0, G.V.flash - dt);
      if (G.enJeu && !G.fin && G.depart && G.depart.ok && Date.now() - G.parti > PJ_PAUSE_MAX) { tropLongue(); return; }
      if (G.enJeu && !G.fin && def.avant) def.avant(G);
      if (G.enJeu && !G.fin) { G.t += dt; G.ts = ts; M.avancer(G.E, Math.round(G.t * 1000)); vider(); if (def.image) def.image(G, dt); if (G.E.fini) terminer(); }
      ctx.clearRect(0, 0, W, H); AV_MUET = !G.enJeu; try { def.dessin(G, ctx, dt); } finally { AV_MUET = false; }
      if (G.enJeu || G.fin) pjHud(G, ctx, fmt);
      pjBulleFantomes(G, ctx);
      if (G.enJeu && G.depart && !G.depart.ok) { ctx.fillStyle = "rgba(0,0,0,.55)"; avRond(ctx, 60, H - 30, 200, 22, 11); ctx.fill(); avTexte(ctx, "📴 Entraînement : ne compte pas", W / 2, H - 19, 11, "#FFE7B0"); }
    } catch (e) { vivant = false; console.error(e); }
  }
  /** un geste noté : l'instant (rattrapé sur l'horloge du jeu grâce à l'heure de l'événement) puis les valeurs du jeu (entiers) ;
      renvoie ce que dit le moteur (false = ignoré, pas noté) */
  function noter(vals, stamp) {
    if (!G || !G.enJeu || G.fin) return false;
    if (G.depart && G.depart.ok && Date.now() - G.parti > PJ_PAUSE_MAX) { tropLongue(); return false; }
    const now = performance.now(), s = typeof stamp === "number" && stamp > 0 && stamp <= now + 5 && stamp > now - 250 ? stamp : now;
    let t = Math.round((G.t + (G.ts ? (s - G.ts) / 1000 : 0)) * 1000); t = Math.max(t, Math.ceil(G.E.t), 0); t = Math.min(t, Math.ceil(G.E.t) + 250);
    const g = [t].concat(vals); let r = false;
    const cout = 2 * C.champs + 2 * Math.floor(Math.max(0, t - G.tDernier) / 4095);   // ce que ce geste ajouterait à la trace (pjCoder_)
    if (G.taille + cout > PJ_TRACE_GARDE) return false;   // 🛡️ trace presque pleine : le geste n'est ni joué ni noté (l'appli et le serveur restent d'accord)
    try { r = M.geste(G.E, g); if (r !== false) { G.gestes.push(g); G.taille += cout; G.tDernier = t; } vider(); if (G.E.fini) terminer(); } catch (e) { console.error(e); }
    return r;
  }
  /** un toucher : l'instant et, si le jeu le note, l'endroit */
  function toucher(x, y, stamp) {
    if (!G || !G.enJeu || G.fin) return;
    noter(C.champs >= 3 ? [Math.round(avBorne(x, 0, W)), Math.round(avBorne(y, 0, H))] : [], stamp);
    try { if (def.toucher && G && !G.fin) def.toucher(G, x, y); } catch (e) { console.error(e); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  // 🖐️ février 2027 : les jeux qui suivent le doigt (tracer un signe, garder le doigt sur une cible) reçoivent poser / glisser / lever
  // (def.poser, def.glisser, def.lever) et notent eux-mêmes leurs gestes (G.noter) ; un seul doigt compte (le premier posé)
  let doigt = null, signe = 0;   // signe = l'heure du dernier événement du doigt suivi (def.couteau : un doigt « coincé » laisse la place)
  const appel = (f, e) => { if (!G || !G.enJeu || G.fin || !def[f]) return; const p = pos(e); try { def[f](G, p.x, p.y, e.timeStamp, e); } catch (x) { console.error(x); } };
  const prendre = e => { if (doigt !== null && doigt !== e.pointerId) { if (!def.couteau || performance.now() - signe < 700) return false; if (def.annuler) try { def.annuler(G); } catch (x) { } }
    doigt = e.pointerId; signe = performance.now(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } appel("poser", e); return true; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); if (!G || !G.enJeu) return;
    if (def.poser) { prendre(e); return; }
    const p = pos(e); toucher(p.x, p.y, e.timeStamp); });
  const bouger = e => { if (doigt === null || e.pointerId !== doigt || !def || !def.glisser) return; e.preventDefault(); signe = performance.now();
    const l = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : null; if (l && l.length > 1) l.forEach(x => appel("glisser", x)); else appel("glisser", e); };
  const lacher = e => { if (doigt === null || e.pointerId !== doigt) return; doigt = null; appel("lever", e); };
  cv.addEventListener("pointermove", bouger);
  cv.addEventListener("pointerup", lacher); cv.addEventListener("pointercancel", lacher); cv.addEventListener("lostpointercapture", lacher);
  // 🗡️ def.couteau : un glissé qui commence un peu HORS de la toile (48 px autour, jamais sur un bouton) compte aussi ; si la toile n'a pas pu
  // garder le doigt, ses mouvements arrivent ici (sur le cadre) et sont suivis pareil ; changer d'onglet annule le glissé en cours
  const hote = cv.closest(".sem-ov") || zone, horsToile = e => e.target !== cv && vivant && cv.isConnected && def && def.couteau && G && G.enJeu && !G.fin;
  hote.addEventListener("pointerdown", e => { if (!horsToile(e) || !def.poser || (e.target.closest && e.target.closest("button, a, input, select, textarea, summary, [role=button]"))) return;
    const r = cv.getBoundingClientRect(), m = 48; if (e.clientX < r.left - m || e.clientX > r.right + m || e.clientY < r.top - m || e.clientY > r.bottom + m) return;
    e.preventDefault(); prendre(e); });
  hote.addEventListener("pointermove", e => { if (horsToile(e)) bouger(e); });
  for (const k of ["pointerup", "pointercancel"]) hote.addEventListener(k, e => { if (horsToile(e)) lacher(e); });
  // pendant la partie, un toucher ou un glissé sur le fond du cadre ne ferme JAMAIS le jeu (seuls ✕ et « Fermer » le ferment) ; tous les petits jeux (05/12, trouvé sur la nuque)
  const clicFond = e => { if (!vivant || !cv.isConnected) { window.removeEventListener("click", clicFond, true); return; }
    if (def && G && G.enJeu && !G.fin && hote.contains(e.target) && !(e.target.closest && e.target.closest("button, a, input, select, textarea, summary, [role=button]"))) { e.stopPropagation(); e.preventDefault(); } };
  window.addEventListener("click", clicFond, true);
  // 🖱️ (10/12/2026) pendant la partie, la molette ne fait plus défiler la fenêtre du jeu (tous les petits jeux) ; tout revient à la fin
  hote.addEventListener("wheel", e => { if (vivant && G && G.enJeu && !G.fin) e.preventDefault(); }, { passive: false });
  const cache = () => { if (!vivant || !cv.isConnected) { document.removeEventListener("visibilitychange", cache); return; }
    if (document.hidden && doigt !== null && def && def.couteau) { doigt = null; if (def.annuler && G) try { def.annuler(G); } catch (x) { } } };
  document.addEventListener("visibilitychange", cache);
  const clavier = e => { if (!vivant || !cv.isConnected) { document.removeEventListener("keydown", clavier); return; } if (e.repeat || (e.key !== " " && e.code !== "Space") || !G || !G.enJeu || (def && def.poser)) return; e.preventDefault(); toucher(W / 2, H / 2, e.timeStamp); };
  document.addEventListener("keydown", clavier);
  const pret = pjCharger(id).then(d => {
    if (!vivant) return; def = d; M = def.moteur(); nouveau(false);
    voile.innerHTML = htmlIntro(); majRecord(); brancherGo(); majLegende(); if (!o.apercu) chargerFantomeSemaine(o.cle, majLegende);
    raf = requestAnimationFrame(boucle);
  }).catch(() => {
    if (!vivant) return;
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">📶</span><p>Le jeu n\'a pas pu se charger (réseau ?).</p><button class="btn acc" type="button" data-pj-re>🔁 Réessayer</button>';
    const b = voile.querySelector("[data-pj-re]"); if (b) b.addEventListener("click", ev => { ev.stopPropagation(); const z = zone; const ov = z.closest(".sem-ov"); const inst = jeuPJ(z, id, o); if (ov) ov.jeu = inst; });
  });
  return { stop() { vivant = false; cancelAnimationFrame(raf); removeEventListener("resize", redim); document.removeEventListener("keydown", clavier); document.removeEventListener("visibilitychange", cache); window.removeEventListener("click", clicFond, true); verrou(false); }, demarrer() { if (M) lancer(null); }, etat: () => G, pret, majLegende, majRecord, moteur: () => M, def: () => def, toucher };
}
/** le score en haut à gauche, les 3 cœurs en haut à droite (le cœur perdu se vide : forme ET couleur), le flash d'une vie perdue */
function pjHud(G, c, fmt) {
  const E = G.E;
  if (G.V.flash > 0) { if (reduit) { c.strokeStyle = "rgba(255,140,40,.9)"; c.lineWidth = 8; c.strokeRect(4, 4, G.W - 8, G.H - 8); } else { c.fillStyle = "rgba(255,120,30," + (G.V.flash * .9).toFixed(2) + ")"; c.fillRect(0, 0, G.W, G.H); } }
  c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 8, 8, 128, 28, 14); c.fill(); avTexte(c, fmt(E.score), 20, 22, 15, "#fff", "left");
  c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 214, 8, 98, 28, 14); c.fill();
  for (let i = 0; i < G.vies0; i++) avCoeur(c, 238 + i * 25, 22, 8, i < E.vies);
}
