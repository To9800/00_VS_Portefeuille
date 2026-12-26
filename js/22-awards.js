/* ---------- v22.14 (Théo, 04/12/2026) · 🏆 LES VERSUS AWARDS 2027 ----------
   Le 10 décembre 2027 (Théo, 09/12/2026 : le 10, ni le 15 ni le 25 ; même format que le vote de Noël 2026, js/25-vote-noel.js) : une annonce, puis un vote en 4 temps (5 minutes, chaque partie peut se passer) :
     🎬 LE JURY des 13 cartes 2D puis 3D (Théo, 26/12/2026 : « Oui, même jury en décembre », à la place des duels) : 4 critères par format, un podium 🥇 🥈 🥉 par critère (3, 2, 1 points),
       la somme fait ton top, que tu peux ajuster ; le même code que le vote de mi-saison (js/46-vote-mi27.js : juHtmlCritere, juHtmlTop, juHtmlRes),
     🎮 le grand jeu de l'année : TON TOP 3 parmi les 11 grands jeux du mois (janvier → novembre : décembre 2027 n'en a pas) (🥇 3 pts · 🥈 2 · 🥉 1), chacun avec son image (Théo, 04/12 : « seulement les gros mini-jeux,
     avec des aperçus pour que les gens s'en rappellent »), puis 💬 un mot libre facultatif (lu par l'admin seul, sans nom).
   À l'arrivée, un podium 🥇🥈🥉 par catégorie (cartes 2D, cartes 3D, grands jeux).
   Ouvert du 10/12/2027 0 h au 31/12/2027 23 h 59 (heure de Paris, celle du serveur : aventNum ; 5 min de tolérance au serveur), on peut revoter (le dernier compte) ; 👀 après le résultat (jamais avant), le vote de chacun est visible de tous (Théo, 14/12/2026), sauf le mot libre.
   Accès comme le vote de Noël : annonce une fois le 10 (elle attend que les fenêtres des 🌀 Failles, case du jour comprise, soient fermées), la carte en haut du Stand, un bandeau dans 🎮 Jeux › Jouer et une pastille sur 🎮 Jeux tant qu'on n'a pas voté,
   « ✅ Tu as voté » ensuite. 🏁 Si TOUS les joueurs du championnat (liste du Sheet) ont voté avant le 31, le serveur le dit (complet) : vote fermé (plus de revote),
   résultats servis et annoncés tout de suite, une fois ; sinon dès le 1/1/2028 (annonce une fois, dans la file du 1er, jusqu'au 7/1).
   Résultats dans 🎮 Jeux › 📊 Stats ; les titres de l'année (calculés sur toute l'année) arrivent le 1/1/2028.
   (Pas de bouton dans le calendrier de décembre 2027 : c'est 🌀 la guerre des Failles, js/29-failles.js, qui ne bouge pas.)
   🎬 La galerie des cartes : chaque monde en 2D et en 3D, côte à côte, pour mettre le travail en avant.
   Les photos des cartes sont fixes (img/awards/, faites par outils-tests/photos-awards.js) : rien de lourd à charger pendant les duels.
   Ouvert à tous (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne s'affiche qu'à la bonne date ») : AW_JOUEURS = true, et pareil côté serveur (Awards.js, VS_AW_JOUEURS).
   🗓️ Rien avant le 10/12/2027 pour un joueur (awPhase « avant » : ni carte, ni bandeau, ni pastille, ni question au serveur) ; l'admin voit en avance (aperçu, date simulée) ; l'aperçu admin n'envoie rien.
   Serveur : action « awards » (op « etat » : lecture ; op « voter »). Test : outils-tests/tawards.js */
let AW_JOUEURS = true;   // ouvert à tous, Théo, 12/12/2026 (rien avant le 10/12/2027 : awPhase) ; let : la « vue joueur, verrous ouverts » de l'admin peut l'ouvrir pour sa session (js/1-base.js, ouvrirVerrous)
const AW = { annee: 2027, ouvre: 20271210, ferme: 20271231, resultats: 20280101, annonceFin: 20280107, bandeauFin: 20280107 };
const AW_CARTES = ["abudhabi", "silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"];
const AW_MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
let AWS = { srv: null, charge: false, t: 0 }, AWV = null;   // AWS : ce que dit le serveur ; AWV : le vote en cours (gardé tant que l'appli est ouverte)

function awVisible() { return (adminActif() && !vueJoueur()) || AW_JOUEURS; }
/** aujourd'hui à Paris (heure du serveur dès qu'il a répondu, comme le vote de Noël) */
function awAuj() { try { return aventNum(); } catch (e) { return aujNum(); } }
/** 🏁 tout le monde a voté (le serveur le dit) : vote fermé, résultats tout de suite */
function awComplet() { return !!(AWS.srv && AWS.srv.complet && AWS.srv.res); }
/** « avant » (avant le 10/12), « vote » (10 → 31/12, tant que tout le monde n'a pas voté), « res » (les résultats) */
function awPhase() { const a = awAuj(); return a < AW.ouvre ? "avant" : a <= AW.ferme && !awComplet() ? "vote" : "res"; }
function awOuvert() { return awPhase() === "vote"; }
/** « les 5 pilotes » : le nombre de joueurs du championnat */
/** 👥 13/12/2026 (Théo) : « 2 sur 5 ont voté », jamais un nom */
function awCompte() { const S = AWS.srv, n = S && S.participants || 0, t = (S && S.nbJoueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0);
  return t && S ? (n === 0 ? "Personne n'a encore voté (0 sur " + t + ")" : n + " sur " + t + (n > 1 ? " ont voté" : " a voté")) : ""; }
function awNbJoueurs() { const n = (AWS.srv && AWS.srv.nbJoueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0); return n > 1 ? "les " + n + " pilotes" : "tout le monde"; }
/** ai-je voté ? le serveur d'abord, sinon ce que l'appareil a gardé */
function awAVote() { if (AWS.srv && AWS.srv.monVote) return true; try { return !!stock.get("versus.awVote" + AW.annee); } catch (e) { return false; } }
/** à faire : le vote est ouvert et je n'ai pas encore voté (pastille de 🎮 Jeux) */
function awAFaire() { try { return typeof D !== "undefined" && !!D && awVisible() && awOuvert() && !awAVote(); } catch (e) { return false; } }
function awImg(c, v) { return "img/awards/" + c + "-" + v + ".webp"; }
function awNomCarte(c) { const G = GPS[c] || {}; return (G.drap ? G.drap + " " : "") + (G.ville || c); }
function awQuand(c) { const i = CAL_GP.indexOf(c); return i < 0 ? "Chauffe · déc. 2026" : AW_MOIS[i] + " 2027"; }
/** les 11 grands jeux du mois (un par mois de janvier à novembre, clé = le mois ; décembre 2027 : les Failles, pas de grand jeu) : nom et image quand le jeu existe ; sinon « le grand jeu de <mois> » (à compléter quand il sera construit,
 *  avec son image img/awards/jeu-<mois>.webp faite par outils-tests/photos-awards.js). La même liste côté serveur : VS_AW_JEUX (Awards.js). */
const AW_GROS = { 202701: ["🪱", "Chevaucher le ver"], 202702: ["🦉", "Le hibou postal"], 202703: ["🦩", "Le croquet de la Reine"], 202704: ["💍", "L'Anneau invisible"], 202705: ["🪨", "Les montagnes flottantes"], 202706: ["🚀", "L'assaut du croiseur"], 202707: ["🍳", "Le coup de feu"], 202708: ["🔦", "La fuite"], 202709: ["⛵", "La traversée"], 202710: ["🍬", "La chaîne à bonbons"], 202711: ["🪝", "Le grappin"] };
const AW_MOIS_LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function awJeux() { return Array.from({ length: 11 }, (_, i) => String(202701 + i)); }   // janvier → novembre : décembre 2027 n'a pas de grand jeu (les Failles, Théo 05/12/2026)
function awNomJeu(k) { const g = AW_GROS[k], i = Number(k) % 100 - 1; return g ? g[0] + " " + g[1] : "🎮 Le grand jeu " + deMois(AW_MOIS_LONG[i] || "?"); }
function awImgJeu(k) { return AW_GROS[k] ? "img/awards/jeu-" + k + ".webp" : ""; }
/** l'image d'un grand jeu (ou, s'il n'a pas encore d'image, une carte avec son icône) */
function awVignJeu(k) { const u = awImgJeu(k); return u ? '<img src="' + u + '" alt="" loading="lazy" width="640" height="400">' : '<span class="aw-jv" aria-hidden="true">' + awNomJeu(k).split(" ")[0] + "</span>"; }

/* ---------- le tournoi de duels (vote de Noël 2026, de l'Avent 2027 et jeux de la mi-saison ; plus les cartes des Awards depuis le 26/12/2026) : deux par deux, le seul passe au tour suivant ---------- */
function awTournoi(liste) { const l = (liste || AW_CARTES).slice();   // liste : les candidats (🗳️ le vote de Noël 2026 passe ses 17 jeux, js/25-vote-noel.js)
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return awAvancer({ tour: l, i: 0, suivants: [], duels: [], champ: null }); }
function awAvancer(T) {
  for (;;) { if (T.champ) return T;
    if (T.i + 1 < T.tour.length) return T;   // un duel à jouer
    if (T.i < T.tour.length) T.suivants.push(T.tour[T.i]);   // la carte seule passe
    if (T.suivants.length === 1) { T.champ = T.suivants[0]; return T; }
    T.tour = T.suivants; T.suivants = []; T.i = 0; }
}
function awDuel(T) { return T.champ ? null : [T.tour[T.i], T.tour[T.i + 1]]; }
function awChoisir(T, w) { const [a, b] = awDuel(T); T.duels.push([a, b, w]); T.suivants.push(w); T.i += 2; return awAvancer(T); }

/* ---------- 🔁 LE REPÊCHAGE (Théo, 14/12/2026 : « évite de perdre des jeux qu'on aime bien ») : vote de Noël 2026 et cartes 2D/3D des Awards ----------
   Après la finale, les candidats battus DIRECTEMENT par le n°1 (sauf le finaliste) se rejouent entre eux, dans l'ordre des tours (même petit tableau : deux par deux,
   le seul passe) ; le vainqueur du repêchage affronte le finaliste pour la 2e place. 0 à 4 duels de plus. Le serveur rejoue exactement ce tableau (Awards.js, vsAwRep_)
   et ne s'en sert PAS pour le classement général (% de duels gagnés : les duels du tournoi seulement, comme avant) : il sert à l'ordre de chacun (top 5), après le résultat. */
/** le finaliste : le perdant de la finale */
function awFinaliste(d) { const f = Array.isArray(d) && d[d.length - 1]; return f ? (f[2] === f[0] ? f[1] : f[0]) : ""; }
/** les candidats que le n°1 a battus directement, sauf le finaliste, dans l'ordre des tours (= l'ordre des duels) */
function awRepListe(d) { if (!Array.isArray(d) || !d.length) return []; const c = d[d.length - 1][2]; return d.slice(0, -1).filter(x => x[2] === c).map(x => x[0] === c ? x[1] : x[0]); }
/** où en est le repêchage de T (T.duels : le tournoi fini ; T.r : les duels du repêchage déjà joués) : { liste, fin, duel: [a, b] ou null, n, total, second } */
function awRepEtat(T) {
  const R = awRepListe(T.duels), F = awFinaliste(T.duels), r = Array.isArray(T.r) ? T.r : [], o = { liste: R, fin: F, duel: null, n: r.length + 1, total: R.length, second: false };
  if (!T.champ || !R.length || r.length >= R.length) return o;
  const S = awAvancer({ tour: R.slice(), i: 0, suivants: [], duels: [], champ: null });
  for (let k = 0; k < r.length && !S.champ; k++) awChoisir(S, r[k][2]);
  if (!S.champ) o.duel = awDuel(S); else { o.duel = [S.champ, F]; o.second = true; }
  return o;
}
/** le nombre maximal de duels de repêchage d'un tournoi de n duels (= le nombre de tours - 1 : Noël 19 duels → 4 ; cartes 12 duels → 3) */
function awRepMax(n) { const t = awToursIdx(n); return t.length ? t[t.length - 1] : 0; }
function awRepChoisir(T, w) { const e = awRepEtat(T); if (!e.duel) return T; T.r = (Array.isArray(T.r) ? T.r : []).concat([[e.duel[0], e.duel[1], w]]); return T; }
/** des duels de repêchage reçus (du serveur) collent-ils au tournoi d ? sinon on les ignore */
function awRepValide(d, r) {
  if (!Array.isArray(r) || !Array.isArray(d) || !d.length) return false;
  const T = { duels: d, champ: d[d.length - 1][2], r: [] };
  for (const x of r) { const e = awRepEtat(T); if (!e.duel || !Array.isArray(x) || x[0] !== e.duel[0] || x[1] !== e.duel[1] || (x[2] !== x[0] && x[2] !== x[1])) return false; T.r.push(x); }
  return !awRepEtat(T).duel;
}
/** le n° du tour de chaque duel d'un tournoi de n+1 candidats (20 : 10 duels au 1er tour, 5, 2, 1, 1) */
function awToursIdx(n) { const t = []; let c = n + 1, k = 0; while (c > 1) { const m = Math.floor(c / 2); for (let i = 0; i < m; i++) t.push(k); c -= m; k++; } return t; }
/** 🥇 L'ORDRE D'UN VOTANT, déduit de ses duels (d) et de son repêchage (r) : [{ c, pl, eq }] (pl = la place, eq = ex aequo).
 *  1er = son n°1 ; 2e et 3e = le duel pour la 2e place (sans repêchage : le finaliste 2e) ; puis les battus du repêchage (le plus loin d'abord ;
 *  à égalité, celui qui a perdu le plus tard contre le n°1) ; puis les autres, du tour le plus avancé au premier. Ce que les duels ne départagent pas : ex aequo. */
function awOrdre(d, r) {
  if (!Array.isArray(d) || !d.length) return [];
  const tours = awToursIdx(d.length), elim = {}, cand = [], perd = x => x[2] === x[0] ? x[1] : x[0];
  d.forEach((x, i) => { [x[0], x[1]].forEach(c => { if (cand.indexOf(c) < 0) cand.push(c); }); elim[perd(x)] = tours[i]; });
  const C = d[d.length - 1][2], cle = {}; cand.forEach(c => { cle[c] = [0, elim[c] || 0, 0]; }); cle[C] = [9, 0, 0];
  if (awRepListe(d).length && awRepValide(d, r)) { const z = r[r.length - 1], rt = awToursIdx(r.length - 1); cle[z[2]] = [8, 0, 0]; cle[perd(z)] = [7, 0, 0];
    r.slice(0, -1).forEach((x, i) => { const p = perd(x); cle[p] = [6, rt[i], elim[p] || 0]; }); }
  else cle[awFinaliste(d)] = [8, 0, 0];
  const cmp = (a, b) => { for (let k = 0; k < 3; k++) if (cle[a][k] !== cle[b][k]) return cle[b][k] - cle[a][k]; return 0; };
  const L = cand.slice().sort((a, b) => cmp(a, b) || cand.indexOf(a) - cand.indexOf(b));
  return L.map(c => ({ c, pl: 1 + L.filter(x => cmp(x, c) < 0).length, eq: L.some(x => x !== c && !cmp(x, c)) }));
}
/** les premiers de l'ordre (places 1 à n ; un ex aequo à la dernière place est gardé, 6 au plus) */
function awTopN(d, r, n) { return awOrdre(d, r).filter(x => x.pl <= n).slice(0, n + 1); }
/* ---------- ✏️ LE TOP 5 À LA MAIN, FACULTATIF (Théo, 25/12/2026) : vote de l'Avent 2027, cartes et jeux ----------
   Après les duels, le top 5 déduit des duels est affiché ; qui veut l'ajuste (monter, descendre, enlever, ajouter n'importe quel candidat). T.t = les 5 choisis, dans l'ordre
   (absent : l'ordre des duels). Le % de duels gagnés n'en dépend pas ; le n°1 choisi à la main devient la 👑 du votant (serveur : vsAwTop5_, vsAwClasser_). */
function awTop5Ok(t, liste) { return Array.isArray(t) && t.length === 5 && new Set(t).size === 5 && t.every(c => liste.indexOf(c) >= 0); }
/** le top 5 d'un vote en cours : à la main, sinon celui des duels */
function awTop5(T) { return Array.isArray(T.t) ? T.t : awOrdre(T.duels, T.r).slice(0, 5).map(x => x.c); }
/** les premiers d'un votant, après le résultat : son top à la main s'il l'a fait, sinon l'ordre de ses duels */
function awTopDe(d, r, t, n, liste) { return awTop5Ok(t, liste) ? t.map((c, i) => ({ c, pl: i + 1, eq: false })) : awTopN(d, r, n); }
/** sous le préféré : les places 2 à 5 et le bouton facultatif */
function t5HtmlFin(T, nom, cle) {
  return '<ol class="t5-fin" start="2">' + awTop5(T).slice(1).map((c, i) => "<li><i>" + (VT_MED[i + 1] || (i + 2) + "<sup>e</sup>") + "</i> " + esc(nom(c)) + "</li>").join("") + "</ol>" +
    '<button type="button" class="aw-lien t5-lien" data-' + cle + '="top5">✏️ ' + (T.t ? "Changer encore mon top 5" : "Ajuster mon top 5 (facultatif)") + "</button>";
}
/** l'écran du top 5 ; E = la liste en cours (0 à 5) ; O = { liste, nom, img, cle, titre } ; facultatifs : n (5), q, garde (🗳️ le top 7 du vote de mi-saison : n = toute la liste, on ne fait que changer l'ordre) */
function t5Html(E, O) {
  const N = O.n || 5, tout = N === O.liste.length;
  const im = c => '<img src="' + O.img(c) + '" alt="" loading="lazy" decoding="async">', bt = (a, c, ico, lib, off) => '<button type="button" class="t5-b" data-t5="' + a + '" data-t5-c="' + c + '" aria-label="' + esc(lib + " : " + O.nom(c)) + '"' + (off ? " disabled" : "") + ">" + ico + "</button>";
  return '<div class="aw-duel-t" tabindex="-1" data-' + O.cle + '-focus><b>✏️ ' + O.titre + '</b><small>facultatif</small></div><p class="aw-q">' + (O.q || "Il vient de tes duels. Change ce que tu veux.") + "</p>" +
    '<ol class="t5-l">' + Array.from({ length: N }, (_, i) => { const c = E[i]; return c === undefined ? '<li class="vide"><i class="t5-p">' + (VT_MED[i] || i + 1) + "</i><span>Touche un choix en dessous</span></li>"
      : '<li><i class="t5-p">' + (VT_MED[i] || i + 1) + "</i>" + im(c) + "<span>" + esc(O.nom(c)) + "</span>" + bt("haut", c, "▲", "Monter", i === 0) + bt("bas", c, "▼", "Descendre", i === E.length - 1) + (tout ? "" : bt("non", c, "✕", "Enlever")) + "</li>"; }).join("") + "</ol>" +
    '<div class="aw-pied"><button class="btn acc" type="button" data-' + O.cle + '="top5ok"' + (E.length === N ? "" : " disabled") + ">" + (E.length === N ? "Valider mon top " + N + " ✓" : "Encore " + (N - E.length) + " à choisir") + '</button><button type="button" class="aw-lien" data-' + O.cle + '="top5non">' + (O.garde || "Garder l'ordre de mes duels") + "</button></div>" + (tout ? "" :
    '<p class="t5-t">' + (E.length === 5 ? "Pour en ajouter un, enlève d'abord un des 5 (✕)." : "Touche pour ajouter :") + '</p><div class="t5-g' + (E.length === 5 ? " plein" : "") + '">' + O.liste.filter(c => E.indexOf(c) < 0).map(c => '<button type="button" class="t5-c" data-t5="oui" data-t5-c="' + c + '"' + (E.length === 5 ? " disabled" : "") + ">" + im(c) + "<span>" + esc(O.nom(c)) + "</span></button>").join("") + "</div>");
}
/** un geste sur le top 5 ; redessine sur place (le défilement et le bouton touché restent) ; vrai si c'en était un */
function t5Clic(ev, corps, E, O) {
  const b = ev.target.closest("[data-t5]"); if (!b || !E || b.disabled) return !!b;
  const a = b.dataset.t5, c = b.dataset.t5C, i = E.indexOf(c);
  if (a === "oui") { if (i >= 0 || E.length >= 5 || O.liste.indexOf(c) < 0) return true; E.push(c); }
  else if (i < 0) return true;
  else if (a === "non") E.splice(i, 1);
  else { const j = a === "haut" ? i - 1 : i + 1; if (j < 0 || j >= E.length) return true; [E[i], E[j]] = [E[j], E[i]]; }
  const y = corps.scrollTop; corps.innerHTML = t5Html(E, O); corps.scrollTop = y;
  const f = corps.querySelector('[data-t5="' + a + '"][data-t5-c="' + c + '"]:not([disabled])') || corps.querySelector('[data-t5-c="' + c + '"]:not([disabled])'); if (f) try { f.focus({ preventScroll: true }); } catch (x) { /* rien */ }
  return true;
}
/** un vote simulé (aperçus admin, résultats inventés) : le préféré = le plus haut dans « gout » */
function awSimuler(liste, gout) {
  const T = awTournoi(liste), pref = (a, b) => gout.indexOf(a) < gout.indexOf(b) ? a : b;
  while (!T.champ) { const [a, b] = awDuel(T); awChoisir(T, pref(a, b)); }
  for (let e = awRepEtat(T); e.duel; e = awRepEtat(T)) awRepChoisir(T, pref(e.duel[0], e.duel[1]));
  return { d: T.duels, r: T.r || [] };
}
/* ---------- 🎬 LE JURY DES CARTES (Théo, 26/12/2026 : « plus de critères pour élire la meilleure carte ») : Awards de décembre et vote de mi-saison (js/46-vote-mi27.js) ----------
   f : « a » = 2D, « b » = 3D. Un vote J = { k: { critère: [🥇, 🥈, 🥉] }, t: top à la main ou absent }. Mêmes critères et même calcul qu'au serveur (Awards.js : VS_JU_CRIT, vsJuPoints_).
   L'écran marque les cartes data-ju-sel et le bouton data-ju-ok ; cle : le préfixe des autres boutons (« aw » ou « vm »). */
const JU_CRIT = {
  a: [["dessin", "🎨", "Le plus beau dessin", "les couleurs, le style"], ["details", "🔍", "Les meilleurs détails", "ce qu'on découvre en regardant de près"], ["univers", "🌍", "L'univers le mieux rendu", "on s'y croirait"], ["trace", "🏁", "Le plus beau tracé", "la forme du circuit"]],
  b: [["ambiance", "🌅", "La plus belle ambiance", "la lumière, le ciel"], ["relief", "🏔️", "Le plus beau relief", "les volumes, les bâtiments"], ["waouh", "🤩", "L'effet « waouh »", "la première fois que tu l'as vue"], ["balade", "🚁", "La plus agréable à explorer", "tourner autour, zoomer, fouiller"]] };
const JU_F = { a: { ico: "🗺️", nom: "2D", v: "2d" }, b: { ico: "🌐", nom: "3D", v: "3d" } };
const JU_MED = ["🥇", "🥈", "🥉", "4"];
/** les cartes classées d'après des podiums : points (3, 2, 1), puis 🥇, puis l'ordre des mois */
function juPoints(podiums, liste) {
  const s = {}; liste.forEach(c => { s[c] = { c, pts: 0, or: 0 }; });
  podiums.forEach(p => (p || []).forEach((c, i) => { if (s[c]) { s[c].pts += 3 - i; if (!i) s[c].or++; } }));
  return liste.map(c => s[c]).sort((x, y) => y.pts - x.pts || y.or - x.or || liste.indexOf(x.c) - liste.indexOf(y.c));
}
/** les n premières cartes d'un votant : son top à la main, sinon la somme de ses 4 critères */
function juTop(J, liste, n) { return Array.isArray(J.t) && J.t.length === n ? J.t : juPoints(Object.values(J.k), liste).slice(0, n).map(x => x.c); }
/** les 4 critères sont-ils faits ? */
function juFini(J, f) { return !!J && !!J.k && JU_CRIT[f].every(k => (J.k[k[0]] || []).length === 3); }
const juMed = r => r < 0 ? "" : '<i class="aw-jm' + (r > 2 ? " num" : "") + '" aria-hidden="true">' + JU_MED[r] + "</i>";
/** la grille où l'on touche un podium ou un classement ; sel : les choix dans l'ordre */
function juGrille(liste, sel, nom, img, sous) {
  return '<div class="aw-jeux vm-g">' + liste.map(c => { const r = sel.indexOf(c); return '<button type="button" class="aw-j' + (r >= 0 ? " pris" : "") + '" data-ju-sel="' + c + '" aria-pressed="' + (r >= 0) + '" aria-label="' + esc(nom(c)) + '"><img src="' + img(c) + '" alt="" decoding="async"><span class="aw-jn">' + esc(nom(c)) + (sous ? "<small>" + esc(sous(c)) + "</small>" : "") + "</span>" + juMed(r) + "</button>"; }).join("") + "</div>";
}
function juLibOk(n, max) { return n === max ? "Suivant ▸" : n ? "Encore " + (max - n) + " à choisir" : "Choisis ton 🥇"; }
/** le pied : Suivant, revenir, passer */
function juPied(n, max, cle, retour, passer) {
  return '<div class="aw-pied"><button class="btn acc" type="button" data-ju-ok data-' + cle + '="ok"' + (n === max ? "" : " disabled") + ">" + juLibOk(n, max) + "</button>" + (retour ? '<button type="button" class="aw-lien" data-' + cle + '="annuler">↩︎ Revenir en arrière</button>' : "") +
    '<button type="button" class="aw-lien" data-' + cle + '="passer">' + passer + "</button></div>";
}
/** l'écran d'un critère ; note (facultatif) : une phrase sous la question ; sous (facultatif) : le petit texte de chaque carte */
function juHtmlCritere(f, i, S, liste, cle, retour, note, sous) {
  const F = JU_F[f], K = JU_CRIT[f][i];
  return '<div class="aw-duel-t" tabindex="-1" data-' + cle + '-focus><b>🎬 Le jury des cartes ' + F.nom + "</b><small>critère " + (i + 1) + ' / 4</small></div><div class="aw-barre" aria-hidden="true"><i style="width:' + 25 * i + '%"></i></div>' +
    '<p class="vm-crit"><span aria-hidden="true">' + K[1] + "</span><b>" + K[2] + "</b><small>" + K[3] + '</small></p>' + (note || '<p class="aw-q">Touche ton 🥇, puis ton 🥈, puis ton 🥉.</p>') +
    juGrille(liste, S, awNomCarte, c => awImg(c, F.v), sous || awQuand) + juPied(S.length, 3, cle, retour, "Passer les cartes " + F.nom);
}
/** après les 4 critères : ta meilleure carte et ton top n */
function juHtmlTop(f, J, liste, n, cle, suivant) {
  const F = JU_F[f], T = juTop(J, liste, n), P = juPoints(Object.values(J.k), liste);
  return '<div class="aw-champ"><p class="aw-tag">👑 Ta meilleure carte ' + F.nom + '</p><img src="' + awImg(T[0], F.v) + '" alt="" width="960" height="600"><h4>' + esc(awNomCarte(T[0])) + "</h4>" +
    '<ol class="t5-fin" start="2">' + T.slice(1).map((c, i) => "<li><i>" + (VT_MED[i + 1] || (i + 2) + "<sup>e</sup>") + "</i> " + esc(awNomCarte(c)) + (J.t ? "" : " <small>" + P.find(x => x.c === c).pts + " pts</small>") + "</li>").join("") + "</ol>" +
    '<button type="button" class="aw-lien" data-' + cle + '="top">✏️ ' + (J.t ? "Changer encore mon top " + n : "Ajuster mon top " + n + " (facultatif)") + '</button><p class="info">Le groupe est départagé par les points de tes 4 critères ; ton top ' + n + " sera affiché à ton nom.</p>" +
    '<button class="btn acc" type="button" data-' + cle + '="suite">Suivant : ' + suivant + ' ▸</button><button type="button" class="aw-lien" data-' + cle + '="annuler">↩︎ Revenir en arrière</button></div>';
}
/** ce qu'il faut à t5Html pour ajuster le top n des cartes */
function juT5(f, liste, n, cle) {
  return { liste, n, nom: awNomCarte, img: c => awImg(c, JU_F[f].v), cle, titre: "Ton top " + n + " des cartes " + JU_F[f].nom, garde: "Garder l'ordre de mes critères",
    q: "Il vient de tes 4 critères. " + (n === liste.length ? "Remets-les dans l'ordre que tu veux." : "Change ce que tu veux.") };
}
/** toucher une carte : L (les choix, max au plus) change sur place, sans redessiner ; apres(L, ajoutee) : facultatif, avant l'affichage. Vrai si L a changé */
function juToucher(ov, c, L, max, apres) {
  const i = L.indexOf(c);
  if (i >= 0) L.splice(i, 1); else if (L.length < max) L.push(c); else { toast("Déjà " + max + " choisies : touche-en une pour l'enlever."); return false; }
  if (apres) apres(L, i < 0);
  ov.querySelectorAll("[data-ju-sel]").forEach(x => { const r = L.indexOf(x.dataset.juSel), m = x.querySelector(".aw-jm"); x.classList.toggle("pris", r >= 0); x.setAttribute("aria-pressed", String(r >= 0)); if (m) m.remove(); x.insertAdjacentHTML("beforeend", juMed(r)); });
  const ok = ov.querySelector("[data-ju-ok]"); if (ok) { ok.disabled = L.length !== max; ok.textContent = juLibOk(L.length, max); }
  return true;
}
const juPl = (n, s, p) => n + " " + (n > 1 ? p : s);
function juPodium(L, img, nom, det) {
  return '<div class="aw-pod vm-pod">' + L.slice(0, 3).map((x, i) => '<figure class="p' + (i + 1) + '"><img src="' + img(x.c) + '" alt="" loading="lazy"><figcaption><b>' + VT_MED[i] + " " + esc(nom(x.c)) + "</b><small>" + (x.champ ? "👑 n°1 de " + juPl(x.champ, "pilote", "pilotes") + " · " : "") + det(x) + "</small></figcaption></figure>").join("") + "</div>";
}
function juListe(L, nom, det, max) { return L.length > 3 ? '<details><summary>Tout le classement</summary><ol class="aw-l" start="4">' + L.slice(3).map(x => "<li><span>" + esc(nom(x.c)) + (x.champ ? " 👑" : "") + '</span><i style="--p:' + Math.round(100 * max(x)) + '%"></i><b>' + det(x) + "</b></li>").join("") + "</ol></details>" : ""; }
/** le résultat du groupe pour un format : podium, la gagnante de chaque critère, tout le classement */
function juHtmlRes(f, R) {
  const F = JU_F[f], pts = x => x.pts + " pts";
  return '<div class="aw-rs vm-r"><h5>' + F.ico + " La meilleure carte " + F.nom + " <small>" + (f === "a" ? "le jury, 4 critères" : "vue d'hélicoptère") + "</small></h5>" + (!R || !R.n ? '<p class="info">Personne n\'a répondu à cette partie.</p>' : juPodium(R.l, c => awImg(c, F.v), awNomCarte, pts) +
    '<ul class="vm-prix">' + JU_CRIT[f].map(k => { const g = (R.k[k[0]] || [])[0]; return g ? '<li><span aria-hidden="true">' + k[1] + "</span><small>" + k[2] + "</small><b>" + esc(awNomCarte(g.c)) + "</b></li>" : ""; }).join("") + "</ul>" + juListe(R.l, awNomCarte, pts, x => x.pts / (R.l[0].pts || 1))) + "</div>";
}
/** « le vote de chacun » : ses cartes d'un format (seulement celles qui ont eu des points, sauf top à la main) */
function juVignettes(J, f, liste, n) {
  const P = J && J.k ? juPoints(Object.values(J.k), liste) : [], L = J && J.k ? juTop(J, liste, n).filter(c => J.t || P.find(x => x.c === c).pts) : [];
  return '<p class="vt-cat">' + JU_F[f].ico + " Ses cartes " + JU_F[f].nom + "</p>" + (L.length ? vtVignettes(L.map((c, i) => ({ img: awImg(c, JU_F[f].v), nom: awNomCarte(c), pl: i + 1 })), false, L.length === 5 ? 3 : 4) : '<p class="vt-rien">partie passée</p>');
}
/** un jury inventé (aperçus admin) : le vote d'un pilote, puis le résultat du groupe */
function juInvente(f, liste, melanger) { return { k: Object.fromEntries(JU_CRIT[f].map(k => [k[0], melanger(liste, k[0]).slice(0, 3)])), t: null }; }
function juResultat(votes, f, liste) {
  const V = votes.filter(v => v && v.k), ch = {}; V.forEach(v => { const u = juTop(v, liste, v.t ? v.t.length : 1)[0]; ch[u] = (ch[u] || 0) + 1; });
  return { n: V.length, l: juPoints(V.flatMap(v => Object.values(v.k)), liste).map(x => ({ c: x.c, pts: x.pts, champ: ch[x.c] || 0 })), k: Object.fromEntries(JU_CRIT[f].map(k => [k[0], juPoints(V.map(v => v.k[k[0]]), liste).filter(x => x.pts).slice(0, 3)])) };
}

/* ---------- 🗳️ LE VOTE DE CHACUN, après le résultat (Théo, 14/12/2026 : « voir le top de chacun ») : les noms en ligne, on en touche un ---------- */
const VT_MED = ["🥇", "🥈", "🥉"];
/** la ligne de noms (pilules) ; o.cle : préfixe des attributs (vn, aw) */
function vtNoms(noms, sel, cle) { return '<div class="vt-noms" role="group" aria-label="Le vote de chacun">' + noms.map(n => '<button type="button" class="vt-nom" data-vt-qui="' + esc(n) + '" data-vt-de="' + cle + '" aria-pressed="' + (n === sel) + '">' + esc(n) + "</button>").join("") + "</div>"; }
/** une rangée de vignettes : L = [{ img, e (émoji, dans le coin de l'image), nom, pl, eq }] ; port : images carrées (Noël) ; cols : colonnes (Noël : 3, puis 2 en dessous) */
function vtVignettes(L, port, cols) {
  return '<ol class="vt-v' + (port ? " port" : "") + '" style="--n:' + (cols || Math.max(3, L.length)) + '">' + L.map(x => '<li class="pl' + Math.min(x.pl, 4) + '"><span class="vt-im">' + (x.img ? '<img src="' + x.img + '" alt="" loading="lazy" decoding="async">' : '<span class="vt-ico" aria-hidden="true">' + esc(x.ico || "🎮") + "</span>") +
    (x.e ? '<i class="vt-e" aria-hidden="true">' + esc(x.e) + "</i>" : "") + '<i class="vt-pl" aria-label="' + (x.pl === 1 ? "1re" : x.pl + "e") + " place" + (x.eq ? " ex aequo" : "") + '">' + x.pl + "</i></span><span class=\"vt-n\">" + esc(x.nom) + "</span>" + (x.eq ? '<small class="vt-eq">ex æquo</small>' : "") + "</li>").join("") + "</ol>";
}
/** « Pas de vote : … » (ceux du championnat qui n'ont pas voté ; jamais un votant) */
function vtSans(manquent, noms) { const l = Array.isArray(manquent) ? manquent.filter(n => noms.indexOf(n) < 0) : []; return l.length ? '<p class="vt-rien">Pas de vote : ' + l.map(esc).join(", ") + ".</p>" : ""; }
/** toucher un nom : on montre son vote (dans le même bloc) */
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-vt-qui]"); if (!b) return;
  const z = b.closest(".vt-chacun"); if (!z) return; const n = b.dataset.vtQui;
  if (b.dataset.vtDe === "vn") VN_QUI = n; else if (b.dataset.vtDe === "aw") AW_QUI = n; else if (b.dataset.vtDe === "va") VA_QUI = n; else if (b.dataset.vtDe === "vm") VM_QUI = n;
  z.querySelectorAll("[data-vt-qui]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  z.querySelectorAll("[data-vt-son]").forEach(x => { x.hidden = x.dataset.vtSon !== n; });
});
let AW_QUI = "", VN_QUI = "", VA_QUI = "";

/* ---------- le serveur ---------- */
async function awCharger(force) {
  if (AWS.charge || (!force && AWS.srv && Date.now() - AWS.t < 60000)) return AWS.srv;
  AWS.charge = true;
  try { const r = await posterAdmin({ action: "awards", op: "etat" }); if (r && r.ok) { AWS.srv = r; AWS.t = Date.now(); } } catch (e) { /* on réessaiera */ } finally { AWS.charge = false; }
  return AWS.srv;
}

/* ---------- 🏁 la carte sur la page Course (10 → 31 décembre ; puis les résultats jusqu'au 7/1) et l'annonce, une fois ---------- */
function htmlAwards() {
  if (!awVisible()) return "";
  const ph = awPhase();
  if (ph === "avant" || (ph === "res" && awAuj() > AW.bandeauFin)) return "";
  if (!AW_ESSAIS) { AW_ESSAIS = 1; setTimeout(() => awCharger().then(awAnnonces), 900); }
  const tete = '<div><h3 class="s-h3">🏆 Les Versus Awards <small>' + AW.annee + "</small></h3></div>";
  if (ph === "res") return tete + '<div class="c-action aw-carte"><p>' + (awComplet() && awAuj() <= AW.ferme ? "🏁 " + awNbJoueurs() + " ont voté : le vote est fermé. " : "Le vote est clos. ") + "Les plus belles cartes 2D et 3D et le grand jeu de l'année : voici les résultats.</p>" +
    '<button class="btn acc" type="button" data-aw-res>📊 Voir les résultats</button></div>';
  return tete + '<div class="c-action aw-carte"><p>Vote pour <b>la meilleure carte 2D</b>, <b>la meilleure carte 3D</b> et ton <b>top 3 des grands jeux de l\'année</b>. 5 minutes, jusqu\'au 31 décembre. Résultats le 1<sup>er</sup> janvier, ou dès que tout le monde a voté ; ensuite, le vote de chacun est visible de tous.</p>' + ((awCompte() ? '<p class="ph-compte">🗳️ <b>' + awCompte() + "</b></p>" : "") + (typeof phManque === "function" && AWS.srv ? phManque(AWS.srv.manquent, "Pas encore voté") : "")) +
    '<button class="btn acc" type="button" data-aw-ouvrir>' + (awAVote() ? "✓ Revoir ou changer mon vote" : "🏆 Voter") + "</button></div>";
}
let AW_ESSAIS = 0, AW_ESSAIS_RES = 0;
/** une autre fenêtre est-elle ouverte ? (astuce, révélation, calendrier, 🌀 les Failles, le vote de Noël…) : l'annonce attend qu'elle se ferme */
const AW_AUTRES = ".revel, .tuto, .regles, .av-ov, .av-case, .fa-ov, .fa-case, .vn-ov, .va-ov, .vm-ov, .nvs, .mj-rev, .mj-ov, .sem-ov, .ba, .ere-voile, .enq-ov, .af3d, .gp-plein";
function awAnnonces() { const ph = awPhase(); if (ph === "vote") awAnnonceUneFois(); else if (ph === "res") awResAnnonceUneFois(); }
/** 📣 le 10 décembre : l'ouverture du vote, une fois (après la file du 1er et les autres fenêtres ; le 10 est aussi une faille des 🌀 Failles : on attend sa fermeture, même longue) */
function awAnnonceUneFois() {
  if (typeof f1Apres === "function" && f1Apres(awAnnonceUneFois)) return;   // 📬 après la file du 1er
  const k = "versus.awAnnonce." + AW.annee;
  if (!awVisible() || !awOuvert() || stock.get(k) || document.querySelector(".aw-ov")) return;
  if (document.querySelector(AW_AUTRES)) { if (AW_ESSAIS++ < 600) setTimeout(awAnnonceUneFois, 3000); return; }   // une autre fenêtre est ouverte : on attend qu'elle se ferme
  stock.set(k, "1"); ouvrirAwards({ annonce: true });
}
/** 📣 les résultats, une fois : dès que tout le monde a voté (décembre), sinon le 1er janvier (dans la file du 1er), jusqu'au 7/1 */
function awResAnnonceUneFois() {
  const k = "versus.awRes" + AW.annee;
  if (!awVisible() || awPhase() !== "res" || awAuj() > AW.annonceFin || stock.get(k) || document.querySelector(".aw-ov") || !(AWS.srv && AWS.srv.res && AWS.srv.res.participants)) return;
  if (awAuj() >= AW.resultats && typeof f1Actif === "function" && f1Actif()) { f1Inscrire("awards-" + AW.annee, 23, () => { if (stock.get(k) || document.querySelector(".aw-ov")) return false; stock.set(k, "1"); ouvrirAwards({ etape: "res", annonce: true }); }); return; }   // 📬 le 1/1/2028 : dans la file du 1er
  if (typeof f1Apres === "function" && f1Apres(awResAnnonceUneFois)) return;
  if (document.querySelector(AW_AUTRES)) { if (AW_ESSAIS_RES++ < 60) setTimeout(awResAnnonceUneFois, 3000); return; }
  stock.set(k, "1"); ouvrirAwards({ etape: "res", annonce: true });
}

/* ---------- 🏆 le bandeau (🎮 Jeux › Jouer) : du 10 au 31 « Vote… » / « ✅ Tu as voté » ; puis les résultats jusqu'au 7 janvier ---------- */
function awHtmlBandeau() {
  if (!awVisible()) return "";
  const ph = awPhase();
  if (ph === "vote") return awAVote()
    ? '<button type="button" class="vn-band aw-band fait" data-aw-ouvrir><span class="vn-bi" aria-hidden="true">✅</span><span class="vn-bt"><b>Tu as voté aux Versus Awards ' + AW.annee + "</b><small>tu peux changer jusqu'au 31/12</small></span><span class=\"rp-f\" aria-hidden=\"true\">›</span></button>"
    : '<button type="button" class="vn-band aw-band" data-aw-ouvrir><span class="vn-bi" aria-hidden="true">🏆</span><span class="vn-bt"><b>Vote aux Versus Awards ' + AW.annee + "</b><small>cartes 2D et 3D, top 3 des grands jeux · 5 min · jusqu'au 31/12</small></span><span class=\"rp-f\" aria-hidden=\"true\">›</span></button>";
  if (ph === "res" && awAuj() <= AW.bandeauFin && AWS.srv && AWS.srv.res) { const r = AWS.srv.res, g = r.a && r.a.n && r.a.l[0];
    return '<button type="button" class="vn-band aw-band fait" data-aw-res><span class="vn-bi" aria-hidden="true">🏆</span><span class="vn-bt"><b>Les Versus Awards ' + AW.annee + " : les résultats</b><small>" + (g ? "🥇 carte 2D : " + esc(awNomCarte(g.c)) + " · tout le palmarès" : "tous les podiums") + '</small></span><span class="rp-f" aria-hidden="true">›</span></button>'; }
  return "";
}
function awPoser() {
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    let el = v.querySelector(":scope > .aw-zone");
    const ph = awPhase();
    if (typeof D === "undefined" || !D || !awVisible() || ph === "avant" || (ph === "res" && awAuj() > AW.bandeauFin)) { if (el) el.remove(); return; }
    const pose = h => { if (!h) { if (el) el.remove(); el = null; return; }
      if (!el) { el = document.createElement("div"); el.className = "aw-zone"; }
      const ap = v.querySelector(":scope > .vn-zone") || v.querySelector(":scope > .av-bloc"); if (ap) { if (ap.nextElementSibling !== el) ap.after(el); } else if (!el.isConnected) v.prepend(el);
      if (el._h !== h) { el.innerHTML = h; el._h = h; } };
    pose(awHtmlBandeau());
    awCharger().then(() => { if (!v.isConnected) return; el = v.querySelector(":scope > .aw-zone"); pose(awHtmlBandeau()); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } awAnnonces(); });
  } catch (e) { /* jamais bloquant */ }
}

/* ---------- l'écran ---------- */
/** o.apercu : aperçu admin (rien n'est envoyé) ; o.annonce : ouverture par l'annonce du 10 décembre (ou des résultats) ; o.etape : « galerie » ou « res » */
function ouvrirAwards(o) {
  o = o || {}; document.querySelectorAll(".aw-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
  if (!AWV || AWV.apercu !== !!o.apercu) AWV = { apercu: !!o.apercu, etape: "intro", a: { k: {} }, b: { k: {} }, j: null, m: "", pile: [] };
  if (o.etape) AWV.etape = o.etape; else if (/^[ab]T$/.test(AWV.etape)) AWV.etape = AWV.etape[0] + "F"; else if (AWV.etape === "aw_fin" || AWV.etape === "res" || AWV.etape === "galerie") AWV.etape = "intro";
  AWV.annonce = !!o.annonce;
  const ov = document.createElement("div"); ov.className = "regles aw-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Versus Awards " + AW.annee);
  ov.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🏆 Versus Awards ' + AW.annee + (AWV.apercu ? ' <small class="aw-ap">aperçu</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps aw-corps"></div></div>';
  document.body.appendChild(ov);
  const fermer = () => { ov.remove(); document.removeEventListener("keydown", clavier); }; ov._fermer = fermer;
  const clavier = ev => { if (ev.key === "Escape") fermer(); };
  document.addEventListener("keydown", clavier);
  ov.querySelector(".rg-x").addEventListener("click", fermer); ov.addEventListener("click", ev => { if (ev.target === ov) fermer(); });
  ov.addEventListener("click", ev => awClic(ev, ov));
  ov.addEventListener("input", ev => { if (ev.target.matches("[data-aw-mot]")) { AWV.m = ev.target.value.slice(0, 280); const n = ov.querySelector(".aw-n"); if (n) n.textContent = AWV.m.length + " / 280"; } });
  awRendre(ov);
  if (!AWV.apercu) awCharger().then(() => { if (ov.isConnected && (AWV.etape === "intro" || AWV.etape === "res")) awRendre(ov);
    else if (ov.isConnected && AWV.etape === "a0" && !AWV.pile.length && !AWV.touche && !(AWV.src && AWV.src.a)) { awDepart(); awRendre(ov); } });   // « C'est parti » touché avant la réponse du serveur : on préremplit dès qu'elle arrive
}
function awRendre(ov) {
  const c = ov.querySelector(".aw-corps"), e = AWV.etape;
  c.innerHTML = e === "intro" ? awHtmlIntro() : /^[ab]\d$/.test(e) ? juHtmlCritere(e[0], +e[1], AWV[e[0]].k[JU_CRIT[e[0]][+e[1]][0]] || [], AW_CARTES, "aw", AWV.pile.length, awNote(e), awSous(e[0])) : /^[ab]F$/.test(e) ? juHtmlTop(e[0], AWV[e[0]], AW_CARTES, 5, "aw", e === "aF" ? "les cartes 3D" : "les grands jeux") :
    /^[ab]T$/.test(e) ? t5Html(AWV.ed, awT5(e)) : e === "jeu" ? awHtmlJeu() : e === "mot" ? awHtmlMot() : e === "aw_fin" ? awHtmlMerci() : e === "galerie" ? awHtmlGalerie() : e === "res" ? awHtmlResOv() : "";
  c.scrollTop = 0;
  const f = c.querySelector("[data-aw-focus]"); if (f) try { f.focus({ preventScroll: true }); } catch (x) { /* rien */ }
}
/* ---------- 🗳️ → 🏆 LE JURY PRÉREMPLI (Théo, 26/12/2026 : « Oui, préremplis le jury avec les podiums de juin ») ----------
   Mes podiums du vote de mi-saison (le serveur n'envoie que les miens : AWS.srv.juin) sont déjà posés ; je garde, ou je change. Pas de vote en juin : on part de zéro.
   Déjà voté aux Awards : c'est ce vote-là qu'on retrouve, pas celui de juin. Mon top 7 à la main de juin n'est pas repris (il ne vaut que pour 7 cartes). */
function awJuin() { return AWV.apercu ? { a: juInvente("a", AW_CARTES.slice(0, 7), awMelJuin), b: juInvente("b", AW_CARTES.slice(0, 7), awMelJuin) } : AWS.srv && AWS.srv.juin || null; }
/** l'exemple de l'aperçu admin (inventé, toujours le même) */
function awMelJuin(l, k) { const d = k.length % l.length; return l.slice(d).concat(l.slice(0, d)); }
/** le départ d'un vote : AWV.src[f] = « juin » (podiums de juin), « moi » (mon vote aux Awards) ou « » (rien) */
function awDepart() {
  const M = !AWV.apercu && AWS.srv && AWS.srv.monVote, J = M ? null : awJuin(), copie = x => JSON.parse(JSON.stringify(x));
  AWV.src = { a: "", b: "" }; AWV.touche = false;
  ["a", "b"].forEach(f => { const v = M ? M[f] : J && J[f], bon = juFini(v, f) && JU_CRIT[f].every(k => v.k[k[0]].every(c => AW_CARTES.indexOf(c) >= 0));
    AWV[f] = { k: bon ? copie(v.k) : {} }; if (bon) { AWV.src[f] = M ? "moi" : "juin"; if (M && awTop5Ok(v.t, AW_CARTES)) AWV[f].t = v.t.slice(); } });
  if (M) { if (!awTop().length && Array.isArray(M.j)) AWV.j = M.j.slice(); if (!AWV.m && M.m) AWV.m = String(M.m); }
}
/** la phrase sous la question quand le podium est déjà rempli */
function awNote(e) {
  const s = (AWV.src || {})[e[0]]; if (!s) return "";
  return '<div class="aw-juin"><p>' + (s === "juin" ? "🗳️ <b>Ton podium de juin" + (AWV.apercu ? " (exemple inventé)" : "") + "</b> est déjà posé. Garde-le, ou enlève une carte pour faire entrer une 🆕." : "🏆 <b>Ton vote d'avant</b> est déjà posé. Garde-le, ou change ce que tu veux.") +
    '</p><button type="button" class="aw-lien" data-aw="vider">↺ Refaire ce podium</button></div>';
}
/** 🆕 sur les cartes sorties depuis juin, quand on part des podiums de juin */
function awSous(f) { return (AWV.src || {})[f] === "juin" ? c => (AW_CARTES.indexOf(c) >= 7 ? "🆕 " : "") + awQuand(c) : null; }
function awHtmlIntro() {
  const S = AWS.srv, fait = !AWV.apercu && S && S.monVote, clos = !AWV.apercu && !awOuvert(), J = awJuin(), juin = !!J && (juFini(J.a, "a") || juFini(J.b, "b"));
  return '<div class="aw-intro">' + (AWV.annonce ? '<p class="aw-tag">📣 Nouveau · les Versus Awards ' + AW.annee + " sont ouverts !</p>" : "") +
    "<h4>Les plus belles cartes de l'année, c'est vous qui choisissez</h4>" +
    '<ol class="aw-etapes"><li><span aria-hidden="true">🎬</span><b>Le jury des cartes</b><small>' + AW_CARTES.length + ' cartes en 2D, puis en 3D : un podium pour chacun des 4 critères' + (!fait && juin ? " ; <b>tes podiums de juin sont déjà posés</b>" : "") + '</small></li>' +
    '<li><span aria-hidden="true">🎮</span><b>Le grand jeu de l\'année</b><small>ton top 3 parmi les 11 grands jeux du mois</small></li>' +
    '<li><span aria-hidden="true">💬</span><b>Un mot, si tu veux</b><small>ce que tu as préféré en ' + AW.annee + "</small></li></ol>" +
    '<p class="info">👀 Après le résultat (pas avant), chacun verra tes cartes préférées et ton top 3 ; ton mot reste anonyme. ' + (AWV.apercu ? "Aperçu admin : rien n'est envoyé." : "Tu peux revoter jusqu'au 31 décembre (le dernier vote compte). Tu peux passer une partie. Résultats le 1<sup>er</sup> janvier dans 🎮 Jeux › 🏆 Classement, ou dès que " + awNbJoueurs() + " ont voté (le vote se ferme alors).") +
"</p>" + (!AWV.apercu && awCompte() ? '<p class="ph-compte">🗳️ <b>' + awCompte() + "</b></p>" + (typeof phManque === "function" && AWS.srv ? phManque(AWS.srv.manquent, "Pas encore voté") : "") : "") +
    (fait ? '<p class="aw-ok">✓ Tu as voté' + ["a", "b"].map(f => fait[f] && fait[f].k ? " · carte " + JU_F[f].nom + " : <b>" + esc(awNomCarte(juTop(fait[f], AW_CARTES, 5)[0])) + "</b>" : "").join("") + "</p>" : "") +
    (clos ? '<p class="info">Le vote est clos.</p>' + (S && S.res ? '<button class="btn acc aw-go" type="button" data-aw="res" data-aw-focus>📊 Voir les résultats</button>' : "") : '<button class="btn acc aw-go" type="button" data-aw="go" data-aw-focus>' + (fait ? "Revoter" : "C'est parti") + " ▸</button>") +
    '<button class="btn aw-gal" type="button" data-aw="galerie">🎬 La galerie des cartes</button>' +
    (AWV.apercu ? '<button class="btn aw-gal" type="button" data-aw="res">📊 Les résultats (inventés)</button>' : "") + "</div>";
}
/** ce qu'il faut à l'écran du top 5 à la main (aT : 2D, bT : 3D) */
function awT5(e) { return juT5(e[0], AW_CARTES, 5, "aw"); }
const AW_MED = ["🥇", "🥈", "🥉"];
function awTop() { return Array.isArray(AWV.j) ? AWV.j : []; }
function awBoutonJeuOk() { const n = awTop().length; return n === 3 ? "Valider mon top 3 ▸" : n ? "Encore " + (3 - n) + " à choisir" : "Choisis ton 🥇"; }
function awHtmlJeu() {
  const T = awTop();
  return '<div class="aw-duel-t" tabindex="-1" data-aw-focus><b>🎮 Le grand jeu de l\'année</b><small>ton top 3</small></div>' +
    '<p class="aw-q">Touche ton 🥇, puis ton 🥈, puis ton 🥉. <small>Toucher encore un jeu l\'enlève.</small></p><div class="aw-jeux">' +
    awJeux().map(k => { const r = T.indexOf(k), i = Number(k) % 100 - 1;
      return '<button type="button" class="aw-j' + (r >= 0 ? " pris" : "") + '" data-aw-jeu="' + k + '" aria-pressed="' + (r >= 0) + '" aria-label="' + esc(awNomJeu(k) + ", " + AW_MOIS_LONG[i] + (r >= 0 ? ", ta place " + (r + 1) : "")) + '">' +
        awVignJeu(k) + '<span class="aw-jn">' + esc(awNomJeu(k)) + "<small>" + AW_MOIS[i] + " 2027</small></span>" + (r >= 0 ? '<i class="aw-jm" aria-hidden="true">' + AW_MED[r] + "</i>" : "") + "</button>"; }).join("") + "</div>" +
    '<div class="aw-pied"><button class="btn acc" type="button" data-aw="jeuok"' + (T.length === 3 ? "" : " disabled") + ">" + awBoutonJeuOk() + '</button><button type="button" class="aw-lien" data-aw="sansjeu">Je ne sais pas, passer</button></div>';
}
function awHtmlMot() {
  return '<div class="aw-duel-t"><b>💬 Un mot, si tu veux</b><small>facultatif</small></div>' +
    '<p class="aw-q">Ce que tu as préféré en ' + AW.annee + ", ou une idée pour " + (AW.annee + 1) + " :</p>" +
    '<textarea class="aw-mot" data-aw-mot maxlength="280" rows="4" placeholder="Ex. : la course de Noël en 3D !" data-aw-focus>' + esc(AWV.m) + '</textarea><small class="aw-n">' + AWV.m.length + " / 280</small>" +
    '<p class="info">Lu seulement par l\'organisateur, sans ton nom.</p>' +
    '<div class="aw-pied"><button class="btn acc" type="button" data-aw="envoyer">' + (AWV.apercu ? "Terminer (aperçu : rien n'est envoyé)" : "🏆 Envoyer mon vote") + "</button></div>";
}
function awHtmlMerci() {
  if (!AWV.apercu && awComplet()) return '<div class="aw-champ"><p class="aw-tag">✅ Tu as voté !</p><h4>Ton vote est enregistré</h4>' +
    '<p class="info">🏁 Tu étais le dernier : ' + awNbJoueurs() + " ont voté, le vote est fermé. Les résultats sont arrivés !</p>" +
    '<button class="btn acc" type="button" data-aw="res" data-aw-focus>📊 Voir les résultats</button></div>';
  return '<div class="aw-champ"><p class="aw-tag">🏆 Merci !</p><h4>' + (AWV.apercu ? "Fin de l'aperçu" : "Ton vote est enregistré") + "</h4>" + (AWV.apercu ? '<p class="info">Aperçu : rien n\'a été envoyé.</p>' : "") +
    '<div class="aw-trio">' + ["a", "b"].filter(f => juFini(AWV[f], f)).map(f => { const c = juTop(AWV[f], AW_CARTES, 5)[0]; return '<figure><img src="' + awImg(c, JU_F[f].v) + '" alt="" width="960" height="600"><figcaption>' + JU_F[f].nom + " · " + esc(awNomCarte(c)) + "</figcaption></figure>"; }).join("") + "</div>" +
    (awTop().length ? '<p class="aw-top">' + awTop().map((k, i) => AW_MED[i] + " " + esc(awNomJeu(k))).join("<br>") + "</p>" : "") +
    '<p class="info">Résultats le 1<sup>er</sup> janvier ' + (AW.annee + 1) + " dans 🎮 Jeux › 🏆 Classement, ou dès que tout le monde a voté. Tu peux revoter jusqu'au 31 décembre (le dernier compte).</p>" +
    '<button class="btn" type="button" data-aw="galerie">🎬 La galerie des cartes</button>' + (AWV.apercu ? '<button class="btn" type="button" data-aw="res">📊 Les résultats (inventés)</button>' : "") + '<button class="btn acc" type="button" data-aw="fermer">Fermer ✓</button></div>';
}
function awHtmlGalerie() {
  return '<div class="aw-duel-t"><b>🎬 La galerie des cartes</b><small>' + AW_CARTES.length + " mondes, en 2D et en 3D</small></div>" +
    '<button type="button" class="aw-lien" data-aw="retour" data-aw-focus>‹ Retour</button>' +
    AW_CARTES.map(c => { const G = GPS[c] || {};
      return '<section class="aw-gm"><h5>' + esc(awNomCarte(c)) + " <small>" + esc(awQuand(c)) + "</small></h5>" + (G.txt ? "<p>" + esc(G.txt) + "</p>" : "") +
        '<div class="aw-gm-i"><figure><img src="' + awImg(c, "2d") + '" alt="" loading="lazy" width="960" height="600"><figcaption>🗺️ Carte 2D</figcaption></figure><figure><img src="' + awImg(c, "3d") + '" alt="" loading="lazy" width="960" height="600"><figcaption>🌐 Carte 3D</figcaption></figure></div></section>'; }).join("");
}

/* ---------- les résultats : les points du jury, la gagnante de chaque critère, et 👑 = la n°1 d'un votant ---------- */
function awResInventes() {
  const h = s => { let x = 7; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 9973; return x; };
  const J = awJeux().map(j => ({ j, pts: h(j) % 11, or: h("o" + j) % 3 })).filter(x => x.pts).sort((a, b) => b.pts - a.pts || b.or - a.or), t = J.reduce((s, x) => s + x.pts, 0) || 1;
  const n = (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément"]).slice(0, 3);
  const titres = [{ k: "acharne", ico: "🔥", titre: "L'acharné de l'année", quoi: "le plus de temps de jeu en 2027", noms: [n[1] || n[0]], s: 151380 },
    { k: "sniper", ico: "🎯", titre: "Le sniper", quoi: "le plus de points au classement des jeux par partie jouée (au moins 20 parties)", noms: [n[2] || n[0]], pts: 64, essais: 212, par: 0.3 },
    { k: "nuit", ico: "🦉", titre: "Le noctambule", quoi: "la partie la plus tardive de l'année (heure de Paris)", noms: [n[0]], h: "03:12" }];
  const ch = {}; (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"]).slice(0, 5).forEach((nom, k) => {   // 🗳️ le vote de chacun, inventé
    const g = (l, x) => l.slice().sort((a, b) => h(nom + (x || "") + a) - h(nom + (x || "") + b));
    ch[nom] = { a: juInvente("a", AW_CARTES, g), b: juInvente("b", AW_CARTES, g), j: k === 4 ? null : g(awJeux()).slice(0, 3) }; });
  return { participants: 5, a: juResultat(Object.values(ch).map(v => v.a), "a", AW_CARTES), b: juResultat(Object.values(ch).map(v => v.b), "b", AW_CARTES), jeux: J.map(x => ({ j: x.j, pts: x.pts, or: x.or, pct: Math.round(100 * x.pts / t) })), titres, invente: true, chacun: ch };
}
/* 🔥 (Théo, 06/12/2026) LES TITRES DE L'ANNÉE (calculés par le serveur, Awards.js vsAwTitres_ : pas votés) : 🔥 l'acharné (temps de jeu), 🎯 le sniper (points par partie), 🦉 le noctambule (la partie la plus tardive) */
function awDetailTitre(t) {
  const h = typeof t.h === "string" && /^\d\d:\d\d$/.test(t.h) ? (+t.h.slice(0, 2)) + " h " + t.h.slice(3) : "";
  if (t.k === "acharne") return (typeof jxDuree === "function" ? jxDuree(t.s) : Math.round((+t.s || 0) / 60) + " min") + " de jeu";
  if (t.k === "sniper") return t.pts + " pt" + (t.pts > 1 ? "s" : "") + " en " + t.essais + " parties";
  if (t.k === "nuit") return h ? "une partie à " + h : "";
  return "";
}
function htmlAwTitres(r) {
  if (r && !r.invente && !Array.isArray(r.titres)) return '<p class="info aw-tit-att">🏅 Les titres de l\'année (calculés avec vos parties de toute l\'année) arrivent le 1<sup>er</sup> janvier.</p>';   // 🏁 résultats en avance (tout le monde a voté)
  const L = (r && Array.isArray(r.titres) ? r.titres : []).filter(t => t && Array.isArray(t.noms) && t.noms.length);
  if (!L.length) return "";
  return '<div class="aw-rs aw-tit"><h5>🏅 Les titres de l\'année <small>calculés avec vos parties, pas votés</small></h5><ul class="aw-tl">' + L.map(t =>
    '<li><span class="aw-ti" aria-hidden="true">' + esc(t.ico || "🏅") + '</span><span class="aw-tt"><b>' + esc(t.titre) + " : " + esc(t.noms.join(" & ")) + "</b><small>" + esc(awDetailTitre(t)) + (awDetailTitre(t) ? " · " : "") + esc(t.quoi || "") + "</small></span></li>").join("") + "</ul></div>";
}
/** 🗳️ (Théo, 14/12/2026) APRÈS le résultat seulement (le serveur n'envoie « chacun » qu'à ce moment-là) : toucher un nom → son top 3 des grands jeux et ses cartes préférées (2D, 3D) ; jamais son mot */
function htmlAwChacun(ch, manquent) {
  if (!ch || typeof ch !== "object") return "";
  const noms = Object.keys(ch).filter(n => ch[n] && typeof ch[n] === "object").sort((a, b) => a.localeCompare(b)); if (!noms.length) return "";
  if (noms.indexOf(AW_QUI) < 0) AW_QUI = noms[0];
  return '<section class="vt-chacun aw-chacun" aria-label="Le vote de chacun"><p class="vt-t"><b>🗳️ Le vote de chacun</b> <small>touche un nom</small></p>' + vtNoms(noms, AW_QUI, "aw") +
    noms.map(n => { const v = ch[n];
      return '<div class="vt-son" data-vt-son="' + esc(n) + '"' + (n === AW_QUI ? "" : " hidden") + ">" +
        '<p class="vt-cat">🎮 Son top 3 des grands jeux</p>' + (Array.isArray(v.j) && v.j.length ? vtVignettes(v.j.map((k, i) => ({ img: awImgJeu(k), ico: awNomJeu(k).split(" ")[0], nom: awNomJeu(k).replace(/^\S+\s/, ""), pl: i + 1 }))) : '<p class="vt-rien">n\'a pas choisi de grand jeu</p>') +
        juVignettes(v.a, "a", AW_CARTES, 5) + juVignettes(v.b, "b", AW_CARTES, 5) + "</div>"; }).join("") +
    vtSans(manquent, noms) + "</section>";
}
function htmlAwRes(r, mots, ch, manquent) {
  if (!r || !r.participants) return '<p class="info">Personne n\'a voté.</p>' + htmlAwTitres(r);
  const MED = ["🥇", "🥈", "🥉"];
  return '<p class="info">' + r.participants + " pilote" + (r.participants > 1 ? "s ont" : " a") + " voté. Cartes : la somme des podiums des 4 critères (🥇 3 pts · 🥈 2 · 🥉 1). 👑 = la n°1 d'un pilote." + (r.invente ? " <b>Résultats inventés (aperçu).</b>" : "") + "</p>" +
    juHtmlRes("a", r.a) + juHtmlRes("b", r.b) +
    ((r.jeux || []).length ? '<div class="aw-rs"><h5>🎮 Le grand jeu de l\'année <small>🥇 3 pts · 🥈 2 · 🥉 1</small></h5><div class="aw-pod">' + r.jeux.slice(0, 3).map((x, i) => '<figure class="p' + (i + 1) + ' aw-pj">' + awVignJeu(x.j) +
      "<figcaption><b>" + MED[i] + " " + esc(awNomJeu(x.j)) + "</b><small>" + (x.or ? "🥇 de " + x.or + " pilote" + (x.or > 1 ? "s" : "") + " · " : "") + x.pct + " % des points</small></figcaption></figure>").join("") + "</div>" +
      (r.jeux.length > 3 ? "<details><summary>Tout le classement</summary><ol class=\"aw-l\" start=\"4\">" + r.jeux.slice(3).map(x => "<li><span>" + esc(awNomJeu(x.j)) + '</span><i style="--p:' + x.pct + '%"></i><b>' + x.pct + " %</b></li>").join("") + "</ol></details>" : "") + "</div>" : "") +
    htmlAwChacun(ch || r.chacun, manquent) + htmlAwTitres(r) +
    (mots && mots.length ? '<div class="aw-rs"><h5>💬 Vos mots <small>admin seul, sans nom</small></h5><ul class="aw-mots">' + mots.map(m => "<li>« " + esc(m) + " »</li>").join("") + "</ul></div>" : "");
}
function awHtmlResOv() {
  const r = AWV.apercu ? awResInventes() : AWS.srv && AWS.srv.res;
  return (AWV.annonce ? '<p class="aw-tag">📣 Les résultats sont arrivés' + (!AWV.apercu && awComplet() && awAuj() <= AW.ferme ? " : " + awNbJoueurs() + " ont voté" : "") + "</p>" : "") +
    '<div class="aw-duel-t"><b>📊 Les résultats</b><small>Versus Awards ' + AW.annee + '</small></div><button type="button" class="aw-lien" data-aw="retour" data-aw-focus>‹ Retour</button>' +
    (r ? htmlAwRes(r, AWV.apercu ? ["La course de Noël en 3D, incroyable !", "Le petit jeu des hiboux, j'y ai passé des heures."] : AWS.srv.mots, AWV.apercu ? null : AWS.srv.chacun, AWV.apercu ? null : AWS.srv.manquent) : '<p class="info">' + (awPhase() === "res" && !AWV.apercu ? "Chargement…" : "Les résultats arrivent le 1<sup>er</sup> janvier.") + "</p>") +
    (AWV.apercu ? "" : '<button class="btn acc vn-ferme" type="button" data-aw="fermer">Fermer ✓</button>');
}
/** 📊 dans 🎮 Jeux › Stats, à partir du 1er janvier 2028 (ou dès que tout le monde a voté) */
function htmlAwardsStats() {
  if (!awVisible() || awPhase() !== "res") return "";
  const S = AWS.srv; if (!S) awCharger().then(s => { const el = document.getElementById("aw-stats"); if (el && s) el.innerHTML = awStatsCorps(s); });
  return '<section class="jx-bloc aw-stats" id="aw-stats" data-jxb="aw-stats">' + (S ? awStatsCorps(S) : '<h4>🏆 Versus Awards ' + AW.annee + '</h4><p class="info">Chargement…</p>') + "</section>";
}
function awStatsCorps(S) { return "<h4>🏆 Versus Awards " + AW.annee + (S.complet && awAuj() <= AW.ferme ? " <small>tout le monde a voté</small>" : "") + "</h4>" + (S.res ? htmlAwRes(S.res, S.mots, S.chacun, S.manquent) : '<p class="info">Résultats indisponibles pour l\'instant.</p>') + '<button class="btn" type="button" data-aw-galerie>🎬 La galerie des cartes</button>'; }

/* ---------- les gestes ---------- */
function awClic(ev, ov) {
  const e = AWV.etape, f = e[0];
  if (/^[ab]T$/.test(e) && t5Clic(ev, ov.querySelector(".aw-corps"), AWV.ed, awT5(e))) return;   // ✏️ le top 5 à la main
  const b = ev.target.closest("[data-aw], [data-ju-sel], [data-aw-jeu]"); if (!b || !ov.contains(b) || b.disabled) return;
  const a = b.dataset.aw, sauver = () => AWV.pile.push(JSON.stringify({ etape: AWV.etape, a: AWV.a, b: AWV.b }));
  if (b.dataset.juSel) { if (!/^[ab]\d$/.test(e)) return; const k = JU_CRIT[f][+e[1]][0]; if (juToucher(ov, b.dataset.juSel, AWV[f].k[k] = AWV[f].k[k] || [], 3)) { delete AWV[f].t; AWV.touche = true; } return; }   // un critère changé : le top se recalcule
  if (b.dataset.awJeu) { const k = b.dataset.awJeu, T = awTop().slice(), r = T.indexOf(k); if (r >= 0) T.splice(r, 1); else if (T.length < 3) T.push(k); else return; AWV.j = T;
    ov.querySelectorAll("[data-aw-jeu]").forEach(x => { const q = T.indexOf(x.dataset.awJeu), m = x.querySelector(".aw-jm"); x.classList.toggle("pris", q >= 0); x.setAttribute("aria-pressed", String(q >= 0));   // sans tout redessiner : rien ne bouge sous le doigt
      if (m) m.remove(); if (q >= 0) x.insertAdjacentHTML("beforeend", '<i class="aw-jm" aria-hidden="true">' + AW_MED[q] + "</i>"); });
    const ok = ov.querySelector('[data-aw="jeuok"]'); if (ok) { ok.disabled = T.length !== 3; ok.textContent = awBoutonJeuOk(); } return; }
  if (a === "go") { awDepart(); AWV.pile = []; AWV.etape = "a0"; }
  else if (a === "annuler") { const p = AWV.pile.pop(); if (p) Object.assign(AWV, JSON.parse(p)); }
  else if (a === "ok") { if ((AWV[f].k[JU_CRIT[f][+e[1]][0]] || []).length !== 3) return; sauver(); AWV.etape = e[1] === "3" ? f + "F" : f + (+e[1] + 1); }
  else if (a === "vider") { delete AWV[f].k[JU_CRIT[f][+e[1]][0]]; delete AWV[f].t; AWV.touche = true; }
  else if (a === "passer") { sauver(); AWV[f] = { k: {} }; AWV.etape = f === "a" ? "b0" : "jeu"; }
  else if (a === "top") { AWV.ed = juTop(AWV[f], AW_CARTES, 5).slice(); AWV.etape = f + "T"; }
  else if (a === "top5ok" || a === "top5non") { if (a === "top5non") delete AWV[f].t; else if (!awTop5Ok(AWV.ed, AW_CARTES)) return; else AWV[f].t = AWV.ed.slice(); AWV.etape = f + "F"; }
  else if (a === "suite") { sauver(); AWV.etape = e === "aF" ? "b0" : "jeu"; }
  else if (a === "jeuok" || a === "sansjeu") { if (a === "sansjeu") AWV.j = null; else if (awTop().length !== 3) return; AWV.etape = "mot"; }
  else if (a === "galerie") { AWV.retour = AWV.etape; AWV.etape = "galerie"; }
  else if (a === "res") { AWV.retour = AWV.etape; AWV.etape = "res"; }
  else if (a === "retour") AWV.etape = AWV.retour || "intro";
  else if (a === "envoyer") { awEnvoyer(ov, b); return; }
  else if (a === "fermer") { ov.querySelector(".rg-x").click(); return; }
  awRendre(ov);
}
async function awEnvoyer(ov, b) {
  if (AWV.apercu) { AWV.etape = "aw_fin"; awRendre(ov); return; }
  b.disabled = true; b.textContent = "Envoi…";
  const J = f => juFini(AWV[f], f) ? { k: AWV[f].k, t: AWV[f].t || null } : null;
  const r = await posterAdmin({ action: "awards", op: "voter", a: J("a"), b: J("b"), j: AWV.j, m: AWV.m });
  if (r && r.ok) { if (r.awards) { AWS.srv = r.awards; AWS.t = Date.now(); } try { stock.set("versus.awVote" + AW.annee, "1"); if (awComplet()) stock.set("versus.awRes" + AW.annee, "1"); } catch (e) { }   // 🏁 le dernier votant voit les résultats tout de suite : pas d'autre annonce
    toast(r.message || "Vote enregistré."); AWV.etape = "aw_fin"; if (ov.isConnected) awRendre(ov); rendreTrophees(); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } }
  else { toast((r && r.message) || "Envoi impossible : réessaie."); b.disabled = false; b.textContent = "🏆 Envoyer mon vote"; }
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-aw-ouvrir]")) ouvrirAwards();
  else if (ev.target.closest("[data-aw-res]")) ouvrirAwards({ etape: "res" });
  else if (ev.target.closest("[data-aw-galerie]")) ouvrirAwards({ etape: "galerie" });
});
/* le bandeau suit l'onglet (comme le vote de Noël) */
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); awPoser(); return r; }; }
