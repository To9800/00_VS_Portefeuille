/* Versus · Grand Prix : circuits, course, stand, pronostic, rival, vote (extrait d'index.html, V14.2). Les fichiers js/ se chargent dans l'ordre de leur numéro. */
"use strict";
/* ============================================================
   GRAND PRIX · le championnat en vraie course
   Les voitures de chacun (livrée, casque, traînée) tournent sur un circuit : 25 points = un tour.
   Chaque mois se rejoue en animation (toujours par beau temps : plus de météo du marché depuis le 26/11/2026).
   Les cartes de course (une main identique pour tous, chaque saison) ajoutent de la stratégie :
   posées face cachée du 20 au dernier jour du mois précédent inclus, révélées le 1er du mois, elles donnent ou retirent quelques points.
   ============================================================ */
const TOUR_GP = 25;
const CARTES = [
  { id: "aspiration", ico: "🌀", nom: "Aspiration", def: "Si tu bats ce mois-ci le pilote juste devant toi au championnat : +2 pts. Inactive en janvier (pas encore de classement).", court: "+2 si tu bats celui de devant" },
  { id: "turbo", ico: "🚀", nom: "Turbo", def: "Si tu bats l'indice ce mois-ci, ton bonus 🎯 vaut +3 au lieu de +1 (+4 les mois où le 🎯 vaut 2).", court: "+2 au bonus 🎯" },
  { id: "pluie", ico: "🌧️", nom: "Pneus pluie", def: "Un mois où l'indice baisse, si tu fais mieux que lui : +2 pts. La carte du portefeuille bien protégé.", court: "+2 si tu résistes à la baisse" },
  { id: "pari", ico: "🎲", nom: "Pari", def: "Désigne un rival : si tu finis devant lui ce mois-ci, +2 pts ; derrière lui, −1 ; égalité parfaite, 0. Il découvre ton défi à la révélation.", court: "+2 / −1 contre un rival", cible: true }
];
/* Cartes : celles du Versus (révélées après la date limite), les tiennes gardées sur l'appareil, ou celles de l'aperçu admin */
function cartesApercu() { try { return JSON.parse(stock.get("versus.cartesApercu") || "{}"); } catch (e) { return {}; } }
function cleMesCartes() { return "versus.mesCartes." + (moiPilote() || "moi"); }
function cleMesDuels() { return "versus.mesDuels." + (moiPilote() || "moi"); }
function mesCartes() {
  let loc = {}; try { loc = JSON.parse(stock.get(cleMesCartes()) || "{}"); } catch (e) { loc = {}; }
  const srv = (typeof D !== "undefined" && D && D.mesCartes) || {};   // envoyées par l'API à leur seul propriétaire
  Object.keys(srv).forEach(y => { loc[y] = Object.assign({}, loc[y] || {}, srv[y]); });
  return loc;
}
function carteDe(y, nom, k) {
  if (apercuSaison()) { const c = (((cartesApercu()[y] || {})[nom]) || {})[k]; return c && (c.c || c.b) ? c : null; }
  const c = ((((D.cartes || {})[y] || {})[nom]) || {})[k];
  if (c && (c.c || c.b) && vraiAdmin() && !adminActif() && nom !== moiPilote() && !circuitRevele(k) && !devoile5(y, k, "cartes")) return basePosee(c) ? { cache: true } : null;   // une carte bonus seule ne se devine pas
  if (c && (c.c || c.b)) return c;
  // ma propre carte, gardée sur l'appareil, même avant que le Versus la renvoie (face cachée)
  const m = nom === moiPilote() ? ((mesCartes()[Math.floor(k / 100)] || {})[k] || (mesCartes()[y] || {})[k]) : null;
  if (m && (m.c || m.b)) return Object.assign({ cache: true }, m);
  return c && c.cache ? { cache: true } : null;
}
function moiPilote() { return moiVrai(); }
/* Théo, 26/11 · la carte bonus (rattrapage) se joue EN PLUS de la carte du mois : un mois = { c: carte de base, cible, b: carte bonus }.
   Ancien format (une seule carte) : une carte bonus rangée dans c compte comme la carte bonus du mois. Jamais deux cartes bonus le même mois. */
/** 🔓 (Théo, 17/12/2026 : « je dévoilerais les deux, cartes et pronostics ») tous les pilotes ont-ils joué le mois k, avant le 1er ?
    « cartes » : chacun a posé sa carte du mois ; « pronos » : chacun a un pronostic complet. Alors c'est dévoilé à tous et VERROUILLÉ (plus de changement).
    Même règle que le serveur (vsCartesToutes_ / vsPronosTous_, versus/API.js), lue sur les données reçues : pour un joueur, le serveur ne dévoile qu'à 5/5. */
/** « les 5 » : le vrai nombre de pilotes du championnat (relecture sécurité, 17/12 : jamais 5 en dur) */
function txtLesN(maj) { const n = typeof D !== "undefined" && D && Array.isArray(D.personnes) && D.personnes.length > 1 ? D.personnes.length : 0; return (maj ? "L" : "l") + (n ? "es " + n : "es pilotes"); }
function devoile5(y, k, quoi) {
  if (!k || typeof D === "undefined" || !D || !D.personnes || D.personnes.length < 2 || apercuSaison() || aujNum() >= k * 100 + jourLimite(k)) return false;
  // le serveur a DÉJÀ dévoilé (sa note VS_DEVOILE5) : avant le 1er, la carte ou le pronostic d'un autre pilote arrive sans « cache » → on suit le serveur
  // au lieu de recompter seul (un 6e pilote arrivé après le 5/5 ne déverrouille rien). Le vrai admin reçoit tout en clair : pour lui, on compte.
  if (!(typeof vraiAdmin === "function" && vraiAdmin())) {
    const t = ((quoi === "pronos" ? D.pronos : D.cartes) || {})[y] || {}, moi = moiPilote();
    if (Object.keys(t).some(n => { if (n === moi) return false; const e = (t[n] || {})[k]; return !!(e && !e.cache && (quoi === "pronos" ? e.v : basePosee(e))); })) return quoi !== "pronos" || pronoCompte(k);
  }
  if (quoi === "pronos") return pronoCompte(k) && D.personnes.every(p => { const pr = pronoDe(y, p.nom, k); return !!pr && !pr.cache && pronoFait(y, p.nom, k); });
  return D.personnes.every(p => { const c = ((((D.cartes || {})[y] || {})[p.nom]) || {})[k] || (p.nom === moiPilote() ? carteDe(y, p.nom, k) : null); return !!(c && !c.cache && basePosee(c)); });
}
function basePosee(c) { const d = c && c.c ? carteDef(c.c) : null; return d && !d.bonus ? c.c : null; }
function bonusPosee(c) { if (!c) return null; if (c.b) return c.b; const d = c.c ? carteDef(c.c) : null; return d && d.bonus ? c.c : null; }
/** les cartes jouées par un pilote sur un mois calculé : carte du mois, puis carte bonus */
function cartesLigne(x) { return x ? [x.carte, x.carteB].filter(Boolean) : []; }
/** un mois posé, mis à jour : la carte de base (bonus = false) ou la carte bonus (bonus = true), posée (id) ou reprise (null) */
function majMoisCartes(e, bonus, carte, cible) {
  e = Object.assign({}, e || {}); delete e.cache;
  if (e.c && (carteDef(e.c) || {}).bonus && !e.b) { e.b = e.c; delete e.c; delete e.cible; }   // ancien format : la bonus passe à sa place
  if (bonus) { if (carte) e.b = carte; else delete e.b; }
  else if (carte) { e.c = carte; e.cible = cible || null; } else { delete e.c; delete e.cible; }
  return e.c || e.b ? e : null;
}
/** Effet d'une carte sur un mois : x = ligne du pilote, l = tout le mois, avant = places au championnat avant ce mois */
function effetCarte(c, x, l, avant, iR, ctx) {
  if (!c || !c.c || c.cache && !c.revele) return 0;
  const up = (ctx && ctx.up) || { m: 0, a: 0, p: 0 };
  if (c.c === "aspiration" && avant) {   // v20.31 : le premier pilote PRÉSENT ce mois-ci juste devant soi (un absent est sauté)
    const pl = avant[x.nom], devant = Object.keys(avant).filter(n => avant[n] < pl && l.some(z => z.nom === n)).sort((a, b) => avant[b] - avant[a]);
    const xd = devant.length ? l.find(z => z.nom === devant[0]) : null; return xd && x.r > xd.r + 1e-12 ? 2 + up.a : 0; }
  if (c.c === "turbo") return x.bonus ? 2 + up.m : 0;
  const pg = (ctx && ctx.piege) || null;   // V15.5 : piège du circuit
  if (c.c === "pluie") return iR !== null && iR < 0 && x.r > iR + 1e-12 ? 2 + up.p + (pg && pg.id === "ardennes" ? 1 : 0) : 0;   // V15 : il faut aussi faire mieux que l'indice
  if (c.c === "pari" && c.cible) { const xc = l.find(z => z.nom === c.cible); const av = pg && pg.id === "averse"; return xc ? (x.r > xc.r + 1e-12 ? (av ? 3 : 2) : xc.r > x.r + 1e-12 ? (av ? -2 : -1) : 0) : 0; }   // égalité parfaite : 0, comme un duel
  if (c.c === "undercut") return x.r > 0.02 ? 2 : x.r > 0 ? 1 : 0;
  if (c.c === "jaune") return x.dernier ? 2 : 0;
  if (c.c === "safety") { const cu = ctx && ctx.cumAvant; if (!cu || cu[x.nom] === undefined) return 0; return Math.max(...Object.values(cu)) - cu[x.nom] >= 5 ? 2 : 0; }   // Théo 08/12/2026 : écart de 5 (une victoire vaut 5 dès 2027)
  if (c.c === "arret") { const px = ctx && ctx.prev && ctx.prev.find(z => z.nom === x.nom); return px && x.rg < px.rg ? 2 : 0; }
  return 0;
}
/** Mois où l'on peut encore poser une carte : à partir du 20, le mois suivant (jusqu'au dernier jour du mois inclus) ; sinon aucun */
/* Fenêtre des cartes et des duels pour le mois K : du 20 du mois d'avant à son dernier jour inclus, révélation le 1er de K à 0 h (chauffe : du 21/11 à 9 h au 30 novembre ; Théo, 26/11) */
const CHAUFFE_OUVRE = Date.UTC(2026, 10, 21, 8, 0);   // 10 h (Théo, 20/11 soir ; 9 h → 15 h → 10 h)   // v17.1 (Théo) : tour de chauffe ouvert le samedi 21/11 à 9 h (heure de Paris), pas avant
function moisCarteOuvert() {
  const d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1;
  if (d.getTime() < CHAUFFE_OUVRE && k <= CHAUFFE_K) return null;
  if (d.getDate() < jourLimite(k)) return k;
  return d.getDate() >= 20 ? cleMoins(k, -1) : null;
}
/** Prochaine fenêtre quand tout est fermé : { k, du } */
function prochaineFenetre() { if (Date.now() < CHAUFFE_OUVRE) return { k: CHAUFFE_K, du: "21 novembre à 9 h" }; const d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1; return { k: cleMoins(k, -1), du: "20 " + moisLong(k).replace(/ \d{4}$/, "") }; }
/** Mois sur lequel on peut poser une carte (ou lancer un duel) depuis l'onglet de la saison y, ou null */
function kOuvertPour(y) {
  const k = moisCarteOuvert(); if (!k) return null;
  if (estChauffe(y)) return k === CHAUFFE_K ? k : null;
  return Math.floor(k / 100) === y && k !== CHAUFFE_K ? k : null;
}
async function poserCarte(y, k, carte, cible, emplacement) {
  const qui = moiPilote(), bonus = carte ? !!(carteDef(carte) || {}).bonus : emplacement === "bonus";   // Théo, 26/11 : la carte bonus a sa propre place, en plus de la carte du mois
  const ranger = o => { const e = majMoisCartes(o[k], bonus, carte, cible); if (e) o[k] = e; else delete o[k]; };
  const nomC = bonus ? "Carte bonus" : "Carte";
  if (apercuSaison()) {
    const a = cartesApercu(); a[y] = a[y] || {}; a[y][qui] = a[y][qui] || {};
    ranger(a[y][qui]);   // y : saison de l'aperçu
    stock.set("versus.cartesApercu", JSON.stringify(a)); MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: "", v: null };
    toast(carte ? "Aperçu : " + nomC.toLowerCase() + " posée sur " + moisLong(k) + " (sur cet appareil seulement)." : nomC + " reprise."); rendreTrophees(); return;
  }
  if (SOURCE !== "api") { toast("Cartes indisponibles hors connexion."); return; }
  const yk = Math.floor(k / 100), m = mesCartes(), avant = JSON.stringify(m);
  m[yk] = m[yk] || {}; ranger(m[yk]);
  const avantD = D.mesCartes ? JSON.stringify(D.mesCartes) : null;
  if (D.mesCartes) { D.mesCartes[yk] = D.mesCartes[yk] || {}; ranger(D.mesCartes[yk]); }
  stock.set(cleMesCartes(), JSON.stringify(m)); MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: "", v: null };
  if (simulation()) { toast(carte ? "👁️ Simulation : " + nomC.toLowerCase() + " posée pour voir, rien n'est envoyé." : nomC + " reprise (simulation)."); rendreTrophees(); return; }
  toast(carte ? "🂠 " + nomC + " posée face cachée sur " + moisLong(k) + (bonus ? ", en plus de ta carte du mois." : ".") : nomC + " reprise."); rendreTrophees();
  const rep = await posterAdmin({ action: "carte", personne: qui, mois: k, carte: carte || null, cible: cible || null, emplacement: bonus ? "bonus" : "base" });
  if (rep.ok) {
    const n = mesCartes(); n[yk] = rep.mesCartes || n[yk] || {}; stock.set(cleMesCartes(), JSON.stringify(n));
    if (D.mesCartes && rep.mesCartes) D.mesCartes[yk] = rep.mesCartes;
    if (rep.cartes) D.cartes = rep.cartes; MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: "", v: null };
    rendreTrophees(); if (typeof verifierRevelation === "function") verifierRevelation();   // 🔓 j'étais le dernier : le serveur dévoile les cartes, le Stand se verrouille tout de suite (relecture sécurité, 17/12)
  } else {
    stock.set(cleMesCartes(), avant); if (avantD) D.mesCartes = JSON.parse(avantD); MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: "", v: null };
    toast(rep.message || "Impossible de poser la carte."); rendreTrophees();
    if (rep.erreur === "verrou" && typeof charger === "function") charger(true).then(() => { MEMO_SAISON = { d: null, m: {} }; rendreTrophees(); }).catch(() => { });   // 🔒 tout le monde a joué : on relit tout, les tuiles passent en verrouillé
  }
}

/* 26/11/2026 (Théo) · plus de MÉTÉO DU MARCHÉ sur le circuit (ni pluie, ni orage, ni tempête, ni grand soleil, ni pictogramme, ni son) :
   chaque circuit garde son ambiance de beau temps ; le marché se lit dans l'onglet Moi. (Supprimés : meteoMois, meteoDirect, meteoVue, la météo de la démo.) */

/* ---------- v20.47 (Théo) · LA COURSE EN DIRECT pendant le mois (avant les résultats) : seulement le tour 1.
   Le peloton part dans l'ordre de la grille (classement d'avant le mois ; janvier 2027 : le tour de chauffe), à écart FIXE (aucune info sur les %).
   Avancement du peloton (en tours, 0 = ligne de départ, 1 = ligne d'arrivée) au jour d du mois (N jours) :
     brut(d) = d/N + DIRECT_AMPL × m(d) × sin(π·d/N), m(d) = S&P 500 depuis le 1er au soir du jour d / DIRECT_SP, borné à [−1, 1] ;
     brut plafonné à 0,97 avant le dernier jour ; le dernier jour = 1 (ligne d'arrivée).
     avance(j) = max(brut(1), …, brut(j)) : JAMAIS de recul d'un jour à l'autre.
   Source du S&P : les clôtures quotidiennes envoyées à tous (D.marchesMoi.quot, série « S&P 500 ») + la séance du jour (D.marchesMoi.jour) ;
   sans clôtures : D.marche (mois en cours) ; sans rien : le peloton avance avec les jours seulement. Aucun point n'en dépend. ---------- */
const DIRECT_AMPL = .12, DIRECT_SP = .04, DIRECT_ECART = .04;
function closSP() {
  const m = typeof D !== "undefined" && D && D.marchesMoi, q = m && m.quot; if (!q || !q.d || !q.s) return null;
  const s = q.s.find(x => /S&P\s*500/i.test(x.nom)); if (!s) return null; const l = [];
  q.d.forEach((d, i) => { const v = s.v[i]; if (v > 0) l.push([+d, v]); });
  const j = (m.jour || []).find(x => /S&P\s*500/i.test(x.nom)), mh = j && typeof j.pct === "number" && /^(\d{2})\/(\d{2})/.exec(j.heure || "");   // la séance du jour (en direct)
  if (mh && l.length) { const a = new Date(), y = +mh[2] > a.getMonth() + 1 ? a.getFullYear() - 1 : a.getFullYear(), dj = y * 10000 + +mh[2] * 100 + +mh[1], av = l.filter(x => x[0] < dj).pop();
    if (av && !l.some(x => x[0] === dj)) { l.push([dj, av[1] * (1 + j.pct)]); l.sort((a, b) => a[0] - b[0]); } }
  return l.length ? l : null;
}
/** S&P 500 depuis le 1er du mois k, au soir du jour d (null = inconnu) */
function spAuJour(k, d, L) {
  if (L) { const d0 = k * 100, ref = L.filter(x => x[0] <= d0).pop(), cur = L.filter(x => x[0] <= d0 + d).pop(); if (ref) return cur && cur[0] > d0 ? cur[1] / ref[1] - 1 : 0; }
  const a = new Date(), kAuj = a.getFullYear() * 100 + a.getMonth() + 1, r = k === kAuj ? indiceMois(k) : null; return ok(r) ? r : null;   // repli : D.marche (mois en cours)
}
/** v24.88 · le S&P du mois en cours depuis le 1er, comme la course en direct ; null tant qu'aucune séance du mois n'est connue (ex. le 1er janvier) */
function spMoisEnCours(k) { const L = closSP(), v = directGP(k); return !v || v.fini || v.r === null || (L ? !L.some(x => x[0] > k * 100) : v.r === 0) ? null : v.r; }
let MEMO_DIRECT = { d: null, cle: "", v: null };
/** { j (jour, 0 = mois pas commencé, N+1 = mois fini), N, f (avance du peloton en tours), r (S&P depuis le 1er), fini } */
function directGP(k) {
  if (!k) return null; const a = new Date(), kAuj = a.getFullYear() * 100 + a.getMonth() + 1, N = new Date(Math.floor(k / 100), k % 100, 0).getDate();
  const j = kAuj < k ? 0 : kAuj > k ? N + 1 : a.getDate(), cle = k + "|" + j + "|" + (typeof D !== "undefined" && D ? D.genere : "");
  if (MEMO_DIRECT.d === D && MEMO_DIRECT.cle === cle) return MEMO_DIRECT.v;
  const L = closSP(); let f = 0, r = null;
  for (let d = 1; d <= Math.min(j, N); d++) { r = spAuJour(k, d, L); const m = r === null ? 0 : clampN(r / DIRECT_SP, -1, 1);
    f = Math.max(f, d >= N ? 1 : clampN(d / N + DIRECT_AMPL * m * Math.sin(Math.PI * d / N), 0, .97)); }
  const v = { j, N, f, r, fini: j > N }; MEMO_DIRECT = { d: D, cle, v }; return v;
}
/** v20.62 (Théo) · « S&P 500 : +0,4 % depuis le 1er » : les deux-points séparent le nom de l'indice et le chiffre (avant, « S&P 500 0,0 % » se confondait) ;
 *  html = le % en gras, vert / rouge selon le signe (bandeau du direct). */
function texteIndice(r, suite, html) {
  const idx = D.marche.indices[iRef()] || "S&P 500", p = pct(r);
  if (!html) return idx + "\u00a0: " + p + (suite ? " " + suite : "");
  return esc(idx) + '\u00a0: <b class="ix-' + (r > 0.0005 ? "up" : r < -0.0005 ? "down" : "nul") + '">' + esc(p) + "</b>" + (suite ? " " + esc(suite) : "");
}
/* ---------- v20.52 (Théo) · 🎬 COURSE DE DÉMONSTRATION, avant le 1er décembre 2026 (rien à rejouer : la chauffe n'a pas commencé).
   Une course SIMULÉE : performances tirées au hasard à chaque fois, 2 tours, dépassements, arrivée, en 2D comme en 3D et en plein écran.
   Rien n'est lu (aucun %, aucun résultat : seule la grille déjà affichée sert de départ), rien n'est écrit (ni serveur ni « manche vue »), aucun point.
   Le bouton disparaît le 1er décembre (la course en direct prend le relais). ---------- */
const DEMO_FIN = new Date(2026, 11, 1).getTime();
let GP_DEMO = null, GP_GRILLE = null;   // GP_DEMO = { lance, enCours, fini, scen, finir } ; GP_GRILLE = l'ordre de la grille affichée (rang des pastilles avant le départ)
function demoPossible(et, dir) { if (APERCU_RIDEAU && (!APERCU_RIDEAU.leve || courseLongue())) return true;   // v22.13 : la grande course de l'aperçu se revoit (2D ou 3D)
  return Date.now() < DEMO_FIN && !!et && !et.m && !dir && !apercuSaison(); }
function lancerDemo() {
  if (GP_INST && GP_INST.api.enCours()) { try { GP_INST.api.suspendre(false); } catch (e) { } }
  GP_COM.forEach(clearTimeout); GP_COM = []; GP_HORLOGE = null;
  GP_DEMO = { lance: true };
  rendreTrophees();   // la piste se redessine, puis la course part (brancherGP)
}
/** les points « du mois » de la démo : le barème mélangé au hasard, avec au moins deux places qui changent (des dépassements) */
function gainsDemo(noms) {
  const b = baremeJ(noms.length).slice(0, noms.length); while (b.length < noms.length) b.push(0);
  for (let essai = 0; essai < 30; essai++) { const m = b.slice().sort(() => Math.random() - .5), G = {}; noms.forEach((n, k) => G[n] = m[k]);
    const arr = noms.slice().sort((a, c) => G[c] - G[a] || noms.indexOf(a) - noms.indexOf(c)); if (noms.length < 3 || arr.filter((n, k) => n !== noms[k]).length >= 2) return G; }
  const G = {}; noms.forEach((n, k) => G[n] = b[noms.length - 1 - k]); return G;
}
function jouerDemo(y, api, mc, ci) {
  const D0 = GP_DEMO; if (!D0 || !GP_INST || GP_INST.api !== api) return;
  const LG = !!APERCU_RIDEAU && courseLongue(); if (!LG) GP_FIN_LONG = null;
  if (LG && !GC) { const cleGC = "apercu-" + APERCU_RIDEAU.k;   // v22.13 : la salle d'attente de l'aperçu (comme la vraie course)
    ouvrirAttenteGC(y, cleGC, moisLong(APERCU_RIDEAU.k), (mode, plein) => { GC = { mode, cle: cleGC, plein }; ETAT.gp2d = mode === "2d" ? "1" : "0"; if (mode === "3d") ETAT.gpVue3 = "poursuite"; garder(); if (plein) ouvrirPleinGP(y); D0.lance = true; rendreTrophees(); }); return; }
  if (LG) { D0.lance = true; if (passerEnHelico(y, api)) return; D0.lance = false;   // l'aperçu de la grande course de fin de mois
    if (!GP_PLEIN && GC.plein) { GC = null; jouerDemo(y, api, mc, ci); return; }   // plein écran refusé ou fermé : retour à la salle d'attente
    if (gcAttendrePaysage(() => jouerDemo(y, api, mc, ci))) return;
    GC_COURSE = { cle: GC.cle, y, mois: moisLong(APERCU_RIDEAU.k), mode: GC.mode }; GC = null; }
  if (vueGP(ci) === "visite" && api.type === "3d") choisirVueGP("poursuite", y);
  const noms = mc.grille.slice(), AR = APERCU_RIDEAU, G = AR && AR.leve && AR.G && Object.keys(AR.G).length ? AR.G : gainsDemo(noms), SC =   // revue après le dévoilement : le même résultat
    scenarioCourse({ grille: noms, avant: {}, arrivee: G });
  // départ exactement depuis la grille affichée, puis le peloton s'étire (jamais de marche arrière)
  const L = api.T && api.T.L || 1000, g = (api.pasGrille ? api.pasGrille() : 9) / L, base = SC.scen, p0 = noms[0], lis = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
  const scen = w => { const o = base(w), B = o[p0], q = lis(B / .35); if (q >= 1) return o; const r = {}; noms.forEach((n, k) => { r[n] = o[n] + (B - o[n] - k * g) * (1 - q); }); return r; };   // au tour 1, o[n] = B − écart : on passe de l'écart de la grille (k × g) à celui de la course
  const arr = noms.slice().sort((a, c) => G[c] - G[a] || noms.indexOf(a) - noms.indexOf(c)), v1 = arr[0];
  const remonte = noms.map(n => ({ n, g: noms.indexOf(n) - arr.indexOf(n) })).sort((a, c) => c.g - a.g)[0], chute = noms.map(n => ({ n, g: arr.indexOf(n) - noms.indexOf(n) })).sort((a, c) => c.g - a.g)[0];
  const lignes = [[0, "🎬 Démo · 🚦 " + noms[0] + " part en pole, " + noms[noms.length - 1] + " ferme la marche."],
    [.24, remonte && remonte.g > 0 ? "🚀 " + remonte.n + " attaque : " + remonte.g + " place" + (remonte.g > 1 ? "s" : "") + " de gagnée" + (remonte.g > 1 ? "s" : "") + " !" : "💨 Le peloton se tient en quelques mètres !"],
    [SC.wTour2, "🏁 Dernier tour !" + (chute && chute.g > 0 ? " · " + chute.n + " cale…" : "")]];
  const SCL = LG ? scenLongue(scen, SC.wTour2, noms) : null, scenJ = SCL ? SCL.scen : scen;
  api.regler({ tour: 1, grille: null }); GP_GRILLE = null; GP_SCEN = Object.assign({}, SC, { scen: scenJ }, SCL ? { wTour2: SCL.wTour2 } : {});
  const f = api.type === "3d" && !LG, d = LG ? LONGUE_MS : f ? 17000 : 12000, cleS = (Piste.TRACES[ci] || {}).peint, feux = f ? 3200 : 0;   // la grande course : sans feux (elle commence au dernier tour)
  GP_HORLOGE = { t0: performance.now(), pauses: 0, pause: 0, total: d + feux, feux, cle: cleS, son: true, musique: LG };
  if (window.SONS) SONS.course(d, feux, cleS, LG ? { musique: true } : undefined);
  if (LG) {   // le marché : le dernier mois connu du S&P 500 (vraie donnée publique) ; le reste est inventé, comme le résultat de l'aperçu
    const M = (D.marche && D.marche.mois || []).filter(x => ok(x[iRef() + 1])).pop(), iR = M ? M[iRef() + 1] : null;
    GP_FIN_LONG = null; Object.assign(D0, { enCours: true, fini: false, scen: scenJ });
    commenterLong(phrasesLongues({ mois: moisLong(APERCU_RIDEAU.k), grille: noms, scen: scenJ, wTour2: SCL.wTour2, uLigne: SCL.uLigne, iR, nbBat: null, cartes: [] }));
    surveillerFluidite(api, () => { if (GC_COURSE) GC = { mode: "2d", cle: GC_COURSE.cle }; GC_COURSE = null; ETAT.gp2d = "1"; D0.lance = true; D0.enCours = false; rendreTrophees(); });
  }
  const dire = t => { const b = document.querySelector("#gp-piste .gp-com"); if (b) b.innerHTML = t ? '<span class="gp-com-t">' + esc(t) + "</span>" : ""; };
  const info = t => { const b = document.querySelector("#gp-piste .gp-st-info"); if (b) b.textContent = t; };
  if (!LG) { GP_COM.forEach(clearTimeout); GP_COM = []; } const H = GP_HORLOGE; let k0 = -1;
  if (!LG) { const iv = setInterval(() => { if (GP_HORLOGE !== H) { clearInterval(iv); return; } const t = tempsCourse(H); let k = -1; lignes.forEach((x, j) => { if (feux + x[0] * d + 150 <= t) k = j; }); if (k > k0) { k0 = k; dire(lignes[k][1]); } if (t > d + feux + 400) clearInterval(iv); }, 120);
  GP_COM.push(iv); }
  const finir = () => { if (!D0.enCours) return; D0.enCours = false; D0.fini = true; GP_HORLOGE = null; setTimeout(majPauseGP, 0);
    const gc = GC_COURSE; if (gc) { gcMarquer(gc.cle); GC_COURSE = null; if (window.SONS && SONS.finMusique) SONS.finMusique(); bullesArrivee(); }
    else if (window.SONS) SONS.arrivee("fanfare", v1 === moiPilote(), cleS);
    if (APERCU_RIDEAU && !APERCU_RIDEAU.leve) { const tete = arr.filter(n => G[n] === G[v1]); dire("🏁 " + tete.join(" & ") + (tete.length > 1 ? " gagnent" : " gagne") + " · aperçu"); APERCU_RIDEAU.arr = arr; APERCU_RIDEAU.G = G; APERCU_RIDEAU.leve = true; leverRideau(y, APERCU_RIDEAU.k, tete, false); return; }   // v21.44
    dire("🏁 " + v1 + " gagne la course de démo !"); info("🎬 Démo terminée · rien ne compte. Le vrai départ : le 1er décembre."); };
  Object.assign(D0, { enCours: true, fini: false, scen: scenJ, finir });
  api.jouerScenario(scenJ, d, finir, f); majPauseGP();
}
/** la manche i se court-elle en direct (mois en cours, résultats pas connus) ? → { dv, grille, pts } ou null */
function courseDirect(etapes, i, kGP) {
  const et = etapes[i]; if (!et || et.m || i !== etapes.length - 1 || apercuSaison()) return null;
  const dv = directGP(kGP); if (!dv || dv.j < 1) return null;
  const grille = mancheGP(etapes, i, kGP).grille, pts = {}; grille.forEach((n, r) => { pts[n] = dv.f - r * DIRECT_ECART; });
  const dep = {}; grille.forEach((n, r) => { dep[n] = -r * DIRECT_ECART; });
  return { dv, grille, pts, dep };
}
/** v20.47 · le bandeau de sous-titres SOUS le dessin : à gauche le tour (ou « Direct »), à droite une ligne de commentaire, les bulles de points, ou l'état de la manche */
function bandeauST(y, et, i, kGP, dir, mc0, demo) {
  let tour = "", info = "";
  if (demo) { tour = "🎬 Démo"; info = "🎬 Démo · rien ne compte : performances tirées au hasard."; }
  else if (dir && dir.dv.fini) { tour = "🏁 Tour <b>1</b> fini"; info = "🏁 Mois fini : tour 2 dès que tous les relevés sont là."; }   // mois fini, pas encore clos : plus de « direct »
  else if (dir) { tour = '<i class="gp-live" aria-hidden="true"></i>Direct · Tour <b>1</b>/' + TOURS_GP;
    info = "Jour " + dir.dv.j + "/" + dir.dv.N + " · " + (dir.dv.r === null ? "avance avec les jours" : texteIndice(dir.dv.r, "depuis le 1er", true)); }   // court (2 lignes au plus à 390 px), sans répéter la phrase du titre
  else if (!et.m) { tour = "Sur la grille"; info = "🚦 Départ le 1<sup>er</sup> " + esc(moisLong(kGP).replace(/ \d{4}$/, "")) + " : on avance avec les jours et le S&P 500."; }
  else if (et.k && et.k > vuGP(y)) info = "▶ À regarder : le résultat se découvre en course.";   // v21.44 : sous le rideau, jamais « Revoir »
  else info = "🏁 Course courue · ↻ Revoir pour la regarder encore.";
  return '<div class="gp-st"><span class="gp-tour">' + tour + '</span><div class="gp-st-l"><div class="gp-com" aria-live="polite"></div><div class="gp-pops"></div><div class="gp-st-info">' + (/<sup>|<b /.test(info) ? info : esc(info)) + "</div></div></div>";
}
/** 📐 le schéma de la course (sous la piste et dans les règles) : 4 étapes dessinées, une phrase courte chacune */
function svgSchemaCourse() {
  const voit = (x, y, c, n) => '<g transform="translate(' + x + " " + y + ')"><circle r="7" fill="' + c + '" stroke="#fff" stroke-width="1.5"/><text y="3" text-anchor="middle" class="sc-n">' + n + "</text></g>";
  const C = ["#E5484D", "#3E8BFF", "#F2B33D", "#3DDC97", "#B4E33D"], route = '<path d="M8 46H112" class="sc-route"/>', ligne = x => '<g class="sc-ligne"><rect x="' + x + '" y="34" width="4" height="24"/></g>';
  const e = [
    ['<svg viewBox="0 0 120 64" aria-hidden="true">' + route + ligne(96) + voit(84, 40, C[0], 1) + voit(70, 52, C[1], 2) + voit(56, 40, C[2], 3) + voit(42, 52, C[3], 4) + voit(28, 40, C[4], 5) + '<text x="60" y="18" text-anchor="middle" class="sc-t">🚦</text></svg>', "La grille : l'ordre du classement général avant le mois."],
    ['<svg viewBox="0 0 120 64" aria-hidden="true">' + route + '<rect x="30" y="4" width="28" height="22" rx="4" class="sc-cal"/><text x="44" y="20" text-anchor="middle" class="sc-tc">10</text><path d="M64 15H88" class="sc-fl" marker-end="url(#scf)"/>' + voit(98, 46, C[0], 1) + voit(84, 46, C[1], 2) + voit(70, 46, C[2], 3) + voit(56, 46, C[3], 4) + voit(42, 46, C[4], 5) + "</svg>", "Chaque jour, le peloton roule ensemble ; le dernier jour, il passe la ligne d'arrivée."],
    ['<svg viewBox="0 0 120 64" aria-hidden="true"><text x="27" y="22" text-anchor="middle" class="sc-t">📈</text><text x="27" y="40" text-anchor="middle" class="sc-up">S&amp;P ↑</text><text x="27" y="56" text-anchor="middle" class="sc-p">en avance</text><text x="90" y="22" text-anchor="middle" class="sc-t">📉</text><text x="90" y="40" text-anchor="middle" class="sc-down">S&amp;P ↓</text><text x="90" y="56" text-anchor="middle" class="sc-p">en retard</text><path d="M56 8V58" class="sc-sep"/></svg>', "Le S&P 500 donne le rythme : il accélère ou ralentit tout le monde (jamais de recul)."],
    ['<svg viewBox="0 0 120 64" aria-hidden="true">' + route + ligne(96) + '<text x="98" y="26" text-anchor="middle" class="sc-t">🏁</text>' + voit(108, 46, C[2], 1) + voit(86, 40, C[0], 2) + voit(72, 52, C[3], 3) + voit(56, 46, C[1], 4) + voit(40, 52, C[4], 5) + "</svg>", "Fin du mois : ta performance en % donne ta place, ta place donne tes points, et les points font l'ordre d'arrivée."]
  ];
  return '<ol class="gp-schema-l"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="scf" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" class="sc-fm"/></marker></defs></svg>' +
    e.map((x, k) => '<li><span class="sc-k">' + (k + 1) + "</span>" + x[0] + "<p>" + esc(x[1]) + "</p></li>").join("") + "</ol>" +
    '<p class="gp-schema-p">Pendant le mois, le direct n\'est qu\'un spectacle : seule ta performance du mois en % compte, à la fin du mois.</p>';
}
/* ---------- Grands Prix : un circuit à thème par mois (le dessin 3D / 2D est dans piste.js) ---------- */
const GPS = {
  abudhabi: { gp: "L'Atelier du Père Noël", ville: "Atelier du Père Noël", drap: "🎅", fx: "garage", txt: "Là où les lutins montent les voitures de 2027, sous la neige et les guirlandes : le tour de chauffe." },
  bahrein: { gp: "Grand Prix du Petit Chef", ville: "Paris, la nuit", drap: "🐀", fx: "lucioles", piege: "pluie", txt: "Des toits de Paris aux fourneaux du grand restaurant : tout le monde peut cuisiner, mais un seul gagne." },
  djeddah: { gp: "Grand Prix du Château", ville: "Château aux sortilèges", drap: "🏰", fx: "sortileges", piege: "pari", txt: "Les escaliers changent de place et les couloirs se referment derrière toi." },
  melbourne: { gp: "Grand Prix des Merveilles", ville: "Pays des merveilles", drap: "🎩", fx: "petales", piege: "turbo", txt: "On tombe dans un terrier, on boit une fiole, on rétrécit… et le Chapelier sert le thé à toute heure." },
  suzuka: { gp: "Grand Prix de l'Anneau", ville: "Terre de l'Anneau", drap: "💍", fx: "lucioles", piege: "aspiration", txt: "De la Comté à la montagne de feu : un seul anneau, une seule ligne d'arrivée." },
  miami: { gp: "Grand Prix de Pandora", ville: "Pandora", drap: "🌿", fx: "lucioles", piege: "pluie", txt: "Une jungle géante en plein jour, l'Arbre des Âmes au centre et des oiseaux-dragons dans le ciel bleu : on court au cœur de Pandora." },
  montreal: { gp: "Grand Prix des Étoiles", ville: "Bataille spatiale", drap: "🌌", piege: "turbo", txt: "Il y a bien longtemps, dans une galaxie lointaine… cinq pilotes ont rejoint l'escadrille." },
  silverstone: { gp: "Grand Prix de la Mer de dunes", ville: "Mer de dunes", drap: "🏜️", fx: "sable", piege: "pari", txt: "Deux soleils, du sable à l'infini et, sous la piste, quelque chose d'immense qui bouge." },
  spa: { gp: "Grand Prix du Monde à l'envers", ville: "Monde à l'envers", drap: "🔦", fx: "brume", piege: "turbo", txt: "Les lumières clignotent, la forêt se retourne : quelque chose rôde de l'autre côté." },
  monza: { gp: "Grand Prix du Multivers", ville: "Le Multivers", drap: "🌀", fx: "eclairs", piege: "pluie", txt: "Des mondes cousus entre eux, des portails qui s'ouvrent, des héros… et un gant qui n'attend que six pierres." },
  singapour: { gp: "Grand Prix de la Chocolaterie", ville: "La Chocolaterie", drap: "🍫", fx: "sortileges", piege: "aspiration", txt: "Une rivière de chocolat, des sucettes géantes, un ascenseur de verre… et peut-être le dernier ticket d'or." },
  interlagos: { gp: "Grand Prix du Mur des titans", ville: "Mur des titans", drap: "🧱", fx: "cendres", piege: "aspiration", txt: "Une piste au pied d'un mur de cinquante mètres. De l'autre côté, des géants." },
  lasvegas: { gp: "Grand Prix de l'Odyssée", ville: "L'Odyssée", drap: "🌊", fx: "eclairs", piege: "pari", txt: "Dix ans pour rentrer chez soi : Cyclope, Sirènes et tempêtes entre Troie et Ithaque. La dernière course de l'année." },
  monaco: { gp: "Grand Prix du Plateau maudit", ville: "Plateau maudit", drap: "🎲", fx: "des", piege: "turbo", txt: "Un jeu de société géant : chaque case peut te faire avancer… ou reculer. Les dés sont pipés." }
};
const CAL_GP = ["silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"];   // V16.55 (Théo) : Dune en janvier (sortie du film), Ratatouille en juillet, l'Odyssée en septembre, la guerre des Failles en finale (décembre)
/* 🔗 BRANCHER 2028 (Théo, 17/12/2026, décision 1) · à partir de janvier 2028, chaque mois = une CARTE 2D d'un nouvel univers (js/cartes-2028.js,
   -2029, -2030 : le dessin, chargé seulement à partir de 2028 par chargerCartesSaison, js/44-annees.js) ; après 2030, les 36 cartes tournent en boucle
   jusqu'en 2050 (2031 = les cartes de 2028, 2032 = 2029, 2033 = 2030, 2034 = 2028…), chaque carte gardant son mois. 2026 et 2027 : CAL_GP, inchangé.
   L'id de la carte est aussi celui de son accessoire de tête (accessoireDeMoisK, js/5-plateau.js) : mêmes listes au serveur (versus/API.js, PodiumCommun). */
const CARTES_DES = 202801, CARTES_ANS_CAL = { 2028: ["royaume28", "egypte28", "monstres28", "dinos28", "japon28", "foot28", "velo28", "pirates28", "rock28", "fantomes28", "poche28", "vikings28"],
  2029: ["cubes29", "jouets29", "labyrinthe29", "savane29", "olympie29", "herisson29", "lune29", "ocean29", "disco29", "cirque29", "londres29", "dragons29"],
  2030: ["graffiti30", "casse30", "epee30", "gaulois30", "animaux30", "survie30", "farwest30", "temps30", "neon30", "labo30", "jaune30", "briques30"] };
/** l'année des cartes jouées l'année y (2028 → 2030, puis la boucle) ; 0 avant 2028 */
function anDesCartes(y) { return y < 2028 ? 0 : 2028 + (y - 2028) % 3; }
/** la carte 2D du mois k (aaaamm ≥ 202801), sinon "" */
function carteDuMoisK(k) { const a = anDesCartes(Math.floor(k / 100)), l = CARTES_ANS_CAL[a]; return k >= CARTES_DES && l ? l[(k % 100) - 1] || "" : ""; }
/** Circuit d'un mois : le Garage des rêves pour la chauffe, sinon le calendrier (V16.14 : le mois du Côté obscur garde son circuit, la règle s'y ajoute) */
function circuitDe(k) {
  if (!k || (k === CHAUFFE_K && !apercuSaison())) return "abudhabi";   // v16.84 : en saison simulée (admin), décembre = la Finale du Multivers
  if (k >= CARTES_DES) return carteDuMoisK(k) || CAL_GP[((k % 100) - 1 + 12) % 12];   // 🔗 2028 → 2050 : la carte 2D du mois
  return CAL_GP[((k % 100) - 1 + 12) % 12];
}
/* 🔗 2028 · le nom et l'emblème de chaque carte 2D (les mêmes que CAL_2028/2029/2030 des fichiers de dessin) : la phrase d'ambiance (txt) arrive avec le dessin.
   Ajoutés à GPS (gp = ville = nom de l'univers) pour que tout l'écran du mois (titre, calendrier, Ce mois-ci) les lise comme les circuits de 2027. */
const CARTES_NOMS = { royaume28: ["Le royaume des champignons", "🍄"], egypte28: ["L'Égypte des pharaons", "🏺"], monstres28: ["La fabrique de monstres", "🧪"], dinos28: ["L'île aux dinosaures", "🦕"],
  japon28: ["Le Japon des samouraïs", "🏯"], foot28: ["La Coupe du monde de foot", "⚽"], velo28: ["Le Tour de France", "🚴"], pirates28: ["Les pirates des Caraïbes", "🏴‍☠️"], rock28: ["Le festival rock", "🎸"],
  fantomes28: ["Les chasseurs de fantômes à New York", "👻"], poche28: ["Les monstres de poche", "🐾"], vikings28: ["Les Vikings", "🛡️"],
  cubes29: ["Le monde en cubes", "🧱"], jouets29: ["La chambre des jouets", "🧸"], labyrinthe29: ["Le labyrinthe des fantômes gloutons", "🐡"], savane29: ["La savane du roi", "🦁"],
  olympie29: ["Les Jeux olympiques de la Grèce antique", "🏛️"], herisson29: ["Le hérisson supersonique", "🦔"], lune29: ["Le premier pas sur la Lune", "🌕"], ocean29: ["Les profondeurs de l'océan", "🐠"],
  disco29: ["La piste de disco des années 70", "🪩"], cirque29: ["La fête foraine et le cirque", "🎪"], londres29: ["Londres dans le brouillard", "🔍"], dragons29: ["Le royaume des dragons et du mur de glace", "🐉"],
  graffiti30: ["La ville graffiti du rap", "🎤"], casse30: ["Le grand casse de la banque", "💰"], epee30: ["La forêt du héros vert", "🗡️"], gaulois30: ["Le village gaulois", "🛡️"],
  animaux30: ["L'île des animaux", "🍃"], survie30: ["L'île du dernier survivant", "🪂"], farwest30: ["Le Far West", "🤠"], temps30: ["La machine à remonter le temps", "⏱️"],
  neon30: ["Les années 80 au néon", "🌆"], labo30: ["Le labo du génie du mal", "🍌"], jaune30: ["La ville jaune", "🍩"], briques30: ["Le monde en briques", "🧩"] };
Object.keys(CARTES_NOMS).forEach(id => { if (!GPS[id]) GPS[id] = { gp: CARTES_NOMS[id][0], ville: CARTES_NOMS[id][0], drap: CARTES_NOMS[id][1], txt: "", carte2d: true }; });
/** une carte 2D de 2028 → 2050 (pas de 3D, pas de Visite ni d'Hélico) */
function carte2D(ci) { return !!(GPS[ci] && GPS[ci].carte2d); }
/** 🔒 le circuit du mois k peut-il être montré ? (à partir de 2028 : jamais une carte d'un mois à venir, sauf à l'admin en aperçu « Tout afficher ») ;
 *  le mois suivant se découvre le 20, avec la fenêtre de ses cartes (même règle qu'en 2027, Théo 08/12 : « du 20 au dernier jour, la carte montre le mois SUIVANT ») */
function circuitMontrable(k) { if (!k || k < CARTES_DES || apercuSaison()) return true; const d = new Date(), kc = d.getFullYear() * 100 + d.getMonth() + 1; return k <= kc || (d.getDate() >= 20 && k === cleMoins(kc, -1)); }
/** Les cartes d'un mois : secrètes jusqu'à leur révélation (le 1er du mois à 0 h, chauffe comprise) */
function circuitRevele(k) {
  if (!k || apercuSaison()) return true;
  const d = new Date(), kAuj = d.getFullYear() * 100 + d.getMonth() + 1;
  return kAuj > k || (kAuj === k && d.getDate() >= jourLimite(k));
}
function couleurCasque(nom, e) {
  const c = couleur(nom);
  return { uni: c, carbone: "#2d333d", eclair: c, damier: "#f5f5f2", tortue: "#2F8A45", chrome: "#d4dae1", etoile: "#F7CF55", holo: "#B98CFF", couronne: "#F7CF55", foudre: "#0B1020", phenix: "#FF8A1F", glace: "#BFEFFC", galaxie: "#5B2A9E", empereur: "#6B2FB3", eclaireur: "#2F6B3B", toque: "#FAFAF6", anneau: "#2A2420", rebelle: "#F57A2E", hoplite: "#C08A3E", fracture: "#1A1530" }[e && e.casque] || c;
}
const CAMS = { tv: "🎥 TV", helico: "🚁 Hélico", bord: "👁️ Embarquée" };
function camGP() { return "helico"; }   // V16.58 (Théo) : la course se regarde en 2D ou en hélico ; la vue TV et l'embarquée sont retirées
function piste3D() { return !!(window.Piste && (Piste.supporteVite || Piste.supporte)()); }   // v20.53 : sans ouvrir de contexte 3D (le vrai test se fait en montant la 3D, qui retombe sur la 2D au besoin)
/* v17.6 · NOUVELLES VUES (Théo) : 🗺️ Carte 2D · 📺 Visite (la carte 3D seule, caméra libre, pour chercher le trésor) · 🚁 Hélico (poursuite d'une voiture)
   + gros bouton « ⛶ Plein écran » (vrai plein écran, paysage). D'abord sur le circuit de Noël seulement : on ajoute les autres ici quand ils sont prêts. */
const VUES_V2 = ["abudhabi"];
const VUES_TXT = { "2d": ["🗺️", "Carte"], visite: ["📺", "Visite"], poursuite: ["🚁", "Hélico"] };
function vuesV2(ci) { return true; }   // v17.33 (Théo) : les nouvelles vues et le plein écran partout (aperçu « Tout afficher » compris), comme au tour de chauffe
/** la vue choisie sur un circuit « V2 » : "2d", "visite" ou "poursuite" (null sur les autres circuits) */
function vueGP(ci) { if (!vuesV2(ci)) return null; return ETAT.gp2d !== "0" || !piste3D() || carte2D(ci) ? "2d" : ETAT.gpVue3 === "poursuite" ? "poursuite" : "visite"; }
/** la voiture suivie en 🚁 Hélico : la sienne par défaut, sinon la 1re */
function suiviGP() { const ok = n => n && D.personnes.some(p => p.nom === n); return ok(ETAT.gpSuivi) ? ETAT.gpSuivi : ok(moiPilote()) ? moiPilote() : D.personnes[0].nom; }
function selVuesGP(vue, cls, survol, ci) {
  if (ci && carte2D(ci)) return "";   // 🔗 2028 : une carte 2D seule, pas de choix de vue
  return '<div class="gp-sel ' + cls + '" role="group" aria-label="Choisir la vue">' + Object.entries(VUES_TXT).filter(([k]) => k === "2d" || piste3D()).map(([k, [ico, t]]) =>
    '<button type="button" data-gpv="' + k + '" aria-pressed="' + (k === vue) + '"><span aria-hidden="true">' + ico + "</span> " + t + "</button>").join("") +
    (survol && piste3D() ? '<button type="button" data-gpv-survol aria-pressed="false" title="Survol guidé"><span aria-hidden="true">🛸</span> Survol</button>' : "") + "</div>";   // Théo, 19/11 : le survol est un segment du sélecteur en plein écran
}
/** applique la vue 3D à la piste déjà montée (sans la reconstruire ni couper la course) */
function appliquerVue3(api, vue) {
  if (!api || api.type !== "3d") return; const m = vue === "poursuite" ? "poursuite" : "helico";
  if (api.mode() !== m) api.camera(m); if (api.voitures) api.voitures(vue !== "visite" || voituresEnVisite()); if (vue === "poursuite") api.focus(suiviGP());
}
/* v21.38 (Théo) · 📺 Visite et 🛸 Survol : les F1 des pilotes sont à leur place sur la piste, comme en course (avec leurs têtes).
   PENDANT une recherche de trésor (période active, ou aperçu admin du trésor), elles restent au garage, comme avant : garées sur la piste,
   elles pourraient cacher l'objet ou servir de repère, et leurs têtes passeraient sur l'énigme. */
function voituresEnVisite(ci) {
  if (TRESOR_APERCU) return false; const pi = document.getElementById("gp-piste");
  if (pi && pi.querySelector(".gp-enigme.actif")) return false;
  const c = ci || (pi && pi.dataset.circuit); return !(c && rechercheActive(tresorDuCircuit(c)));
}
/** v21.38 · à chaque image en 3D : montre ou range les voitures de la Visite selon la recherche de trésor (rien ne change si c'est déjà bon) */
function majVoituresVisite(api, pi) {
  if (!api || api.type !== "3d" || !api.voitures || !pi || pi.classList.contains("en2d") || api.voitures() === undefined) return;
  const voulu = vueGP(pi.dataset.circuit) !== "visite" || voituresEnVisite(pi.dataset.circuit); if (api.voitures() !== voulu) api.voitures(voulu);
}
function majVueDOM(vue) {
  const pi = document.getElementById("gp-piste"); if (pi) ["visite", "poursuite", "2d"].forEach(v => pi.classList.toggle("vue-" + v, v === vue));
  document.querySelectorAll("[data-gpv]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.gpv === vue)));
  const s = suiviGP(); document.querySelectorAll("[data-suivre]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.suivre === s)));
}
const PRECHARGE_CARTES = {};   // v17.32
/** v20.53 (Théo : écran noir en arrivant sur le Podium) · les cartes que CE joueur peut voir aujourd'hui (jamais un univers pas encore révélé) :
    avant le 1er janvier 2027, la seule carte du tour de chauffe ; ensuite le mois commencé et le précédent. Aperçu admin : rien d'avance (à la demande). */
function cartesVisiblesGP() {
  try { if (!D || !window.Piste || !self.CARTES_CUITES || !saisonVisible() || apercuSaison()) return [];
    const d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1, l = k < SAISON.premiere * 100 + 1 ? [CHAUFFE_K] : [k, k % 100 === 1 ? CHAUFFE_K : k - 1];
    return [...new Set(l.map(m => { const c = (Piste.TRACES[circuitDe(m)] || {}).peint, v = c && self.CARTES_CUITES[c]; return v ? circuitDe(m) + "|img/cartes/" + c + ".webp?v=" + v : null; }).filter(Boolean))].map(x => x.split("|"));
  } catch (e) { return []; }
}
const ECONOMIE_DONNEES = () => { try { return !!(navigator.connection && navigator.connection.saveData); } catch (e) { return false; } };
/** dès que les données sont là, quand le téléphone ne fait rien : ces cartes sont téléchargées et décodées (le Podium les affiche ensuite instantanément),
    leur décor animé est préparé, et le hors connexion les garde. Mode « économie de données » du téléphone : rien d'avance (elles se gardent au 1er affichage). */
function prechargerCartesGP() {
  try { if (ECONOMIE_DONNEES()) return; const l = cartesVisiblesGP(); if (!l.length) return;
    l.forEach(([, u]) => { if (PRECHARGE_CARTES[u]) return; const im = new Image(); im.decoding = "async"; im.src = u; try { im.decode().catch(() => { }); } catch (e) { } PRECHARGE_CARTES[u] = im; });
    const ric = window.requestIdleCallback || (fn => setTimeout(fn, 400));
    l.forEach(([ci], j) => setTimeout(() => ric(() => { if (Piste.prechauffer) Piste.prechauffer(ci); }, { timeout: 4000 }), 1500 + j * 1500));
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ cartes: l.map(([, u]) => u) });
  } catch (e) { /* rien à précharger */ }
}
function choisirVueGP(v, y) {
  const pi = document.getElementById("gp-piste"), de3d = pi && !pi.classList.contains("en2d") && GP_INST && GP_INST.api.type === "3d";
  ETAT.gp2d = v === "2d" ? "1" : "0"; if (v !== "2d") ETAT.gpVue3 = v; garder();
  if (v !== "2d" && de3d && qualiteAChanger()) { GP_NIV_PERMIS = Date.now(); rendreTrophees(); }   // qualité 3D changée : la nouvelle vue part au bon niveau
  else if (v !== "2d" && de3d) { appliquerVue3(GP_INST.api, v); majVueDOM(v); GP_ETQ = null; etiquettesGP(GP_INST.api); }   // 3D → 3D : même piste, la caméra change en douceur
  else rendreTrophees();
  if (v === "2d" || TRESOR_APERCU || SANS_AIDE_VUE) return;   // v17.35 : pendant l'aperçu du trésor, rien de gardé ; v20.74 : ni au départ d'une recherche (la bulle cachait les boutons)
  const cle = "versus.aideVue." + v; if (stock.get(cle)) return; stock.set(cle, "1");
  setTimeout(() => toast(v === "visite" ? "📺 Visite : glisse pour tourner, pince pour zoomer. De près, glisse pour te déplacer, ou utilise le joystick (en bas ; en haut à droite pendant une chasse au trésor). Les F1 restent à leur place ; pendant ta recherche de trésor, elles rentrent au garage." : "🚁 Hélico : la caméra suit ta voiture. Touche une pastille pour suivre un autre pilote."), 600);
}
function suivreGP(n) { ETAT.gpSuivi = n; garder(); if (GP_INST && GP_INST.api.type === "3d") GP_INST.api.focus(n); const pi = document.getElementById("gp-piste"); majVueDOM(pi ? vueGP(pi.dataset.circuit) : null); }
function couleurAccent() { try { return getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#9B87FF"; } catch (e) { return "#9B87FF"; } }
/** Vignette du filtre de course (cosmétique « Filtre de course » de l'écurie, ex-« Ambiance ») */
const AMBIANCES = {
  classique: { h: "#3D86DD", o: "#BFE3F8", s: "#5E9E52", astre: "soleil" },
  monaco: { h: "#03060F", o: "#1C2850", s: "#1E2A22", astre: "lune" },
  desert: { h: "#5C86C9", o: "#FFC98A", s: "#8A7A4A", astre: "couchant" },
  neige: { h: "#9FB5CC", o: "#EEF3F8", s: "#E8EEF4", astre: "neige" },
  neon: { h: "#0B0220", o: "#FF2E97", s: "#12062A", astre: "synth" }
};
function vignetteAmbiance(id) {
  const a = AMBIANCES[id] || AMBIANCES.classique, u = "va" + (++NSVG);
  const astre = { soleil: '<circle cx="290" cy="46" r="20" fill="#FFF3C4"/>', lune: '<circle cx="290" cy="46" r="16" fill="#E8EEFF"/><circle cx="298" cy="40" r="14" fill="' + a.h + '"/>' + [[40, 30], [90, 60], [150, 22], [210, 70], [250, 28], [330, 90], [120, 96]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.6" fill="#fff"/>').join(""),
    couchant: '<circle cx="180" cy="128" r="34" fill="#FFE0A3" opacity=".9"/>', neige: [[30, 40], [80, 90], [140, 30], [200, 100], [260, 50], [320, 80], [110, 150], [300, 170], [60, 190]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="#fff"/>').join(""),
    synth: '<circle cx="180" cy="126" r="40" fill="#FFB347"/>' + [0, 1, 2, 3].map(i => '<rect x="130" y="' + (104 + i * 7) + '" width="100" height="' + (1.5 + i) + '" fill="' + a.o + '"/>').join("") }[a.astre];
  const sol = id === "neon" ? Array.from({ length: 9 }, (_, i) => '<path d="M180 130L' + (i * 60 - 60) + ' 240" stroke="#B03AFF" stroke-width="1.2"/>').join("") + [150, 175, 210].map(y => '<path d="M0 ' + y + 'H360" stroke="#B03AFF" stroke-width="1.2"/>').join("") : "";
  const lum = id === "neon" ? ["#22D3EE", "#FF4FD8"] : id === "monaco" ? ["#FFE7A8", "#FFE7A8"] : ["#ffffff", "#ffffff"];
  return '<svg class="vg-piste" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a.h + '"/><stop offset="1" stop-color="' + a.o + '"/></linearGradient></defs>' +
    '<rect width="360" height="132" fill="url(#' + u + ')"/>' + astre + '<rect y="130" width="360" height="110" fill="' + a.s + '"/>' + sol +
    '<path d="M150 130H210L330 240H30Z" fill="' + (id === "neige" ? "#5A6472" : id === "neon" ? "#120B2A" : "#3A3E46") + '"/><path d="M155 130 46 240M205 130 314 240" stroke="' + lum[0] + '" stroke-width="3"/><path d="M180 136V146M180 160V176M180 192V216" stroke="' + lum[1] + '" stroke-width="3" opacity=".8"/></svg>';
}
/** Position au championnat : cumul de points de chacun, mois par mois (avec le départ) */
/** V16.10 · la manche du mois i : grille (classement avant le mois), points gagnés dans le mois, longueur du tour = meilleur score du mois */
/** v17.10 (Théo) · grille d'une manche SANS classement d'avant :
    tour de chauffe (décembre 2026) = la performance de NOVEMBRE (% du mois, places au barème d'un mois normal ; sans relevé de novembre : derrière) ;
    janvier de la saison 1 = l'ordre du tour de chauffe de décembre (tant que son résultat n'est pas connu : sa grille, novembre), puis les absents de la chauffe par ordre alphabétique ;
    repli (pas de tour de chauffe) : grille tirée au sort, la même pour tous et à chaque ouverture (graine = clé du mois + noms triés), écart fixe.
    Renvoie { avant: valeurs (plus grand = devant), ordre?: tirage, de: "novembre" | "chauffe" | "chauffe-grille" | "tirage" } ou null. Aucun point n'en dépend. */
function grilleSansClassement(k, noms) {
  if (k === CHAUFFE_K) {
    const du = rendementsDuMois(0, CHAUFFE_K - 1).filter(x => noms.includes(x.nom)).sort((a, b) => b.r - a.r), n = du.length, avant = {};
    if (!n) return null;
    const RG = []; du.forEach((x, j) => { RG[j] = j && du[j - 1].r - x.r < 1e-9 ? RG[j - 1] : j + 1; });
    noms.forEach(nm => avant[nm] = -1); du.forEach((x, j) => avant[x.nom] = ptsRang(RG[j], n, CHAUFFE_K));
    return { avant, de: "novembre" };
  }
  if (k === SAISON.premiere * 100 + 1) {
    // v20.47 (Théo) : janvier 2027 part dans l'ordre du tour de chauffe de décembre (tant qu'il n'est pas connu : sa grille, novembre) ; absents derrière, par ordre alphabétique
    const zero = Object.fromEntries(noms.map(n => [n, 0])), alpha = (a, b) => a.localeCompare(b, "fr");
    if (estChauffe(SAISON.premiere - 1)) {
      const ch = championnat(SAISON.premiere - 1); let tete = ch.complete ? ch.classement.filter(n => noms.includes(n)) : [], de = "chauffe";
      if (!tete.length) { const g = grilleSansClassement(CHAUFFE_K, noms); if (g) { tete = noms.filter(n => g.avant[n] >= 0).sort((a, b) => g.avant[b] - g.avant[a] || noms.indexOf(a) - noms.indexOf(b)); de = "chauffe-grille"; } }
      if (tete.length) return { avant: zero, ordre: tete.concat(noms.filter(n => !tete.includes(n)).sort(alpha)), de };
    }
    const l = noms.slice().sort(); let h = 2166136261; for (const ch of k + "|" + l.join("|")) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const alea = () => { h = h + 0x6D2B79F5 >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // mulberry32
    for (let j = l.length - 1; j > 0; j--) { const r = Math.floor(alea() * (j + 1)); [l[j], l[r]] = [l[r], l[j]]; }
    return { avant: Object.fromEntries(noms.map(n => [n, 0])), ordre: l, de: "tirage" };
  }
  return null;
}
function mancheGP(etapes, i, kDef) {
  const noms = D.personnes.map(p => p.nom), et = etapes[i], prec = et.avenir ? et.pts : i > 0 ? etapes[i - 1].pts : Object.fromEntries(noms.map(n => [n, 0]));
  const k = et.k || kDef, sans = (i <= 1 && noms.every(n => !(prec[n] || 0))) ? grilleSansClassement(k, noms) : null, ref = sans ? sans.avant : prec;
  const rang0 = sans && sans.ordre ? sans.ordre : noms;
  const grille = noms.slice().sort((a, b) => (ref[b] || 0) - (ref[a] || 0) || rang0.indexOf(a) - rang0.indexOf(b));
  const gains = {}; noms.forEach(n => gains[n] = i > 0 && !et.avenir ? Math.max(0, (et.pts[n] || 0) - (prec[n] || 0)) : 0);
  const max = Math.max(0, ...Object.values(gains));
  return { grille, avant: ref, grilleDe: sans ? sans.de : null, depart: Object.fromEntries(noms.map(n => [n, 0])), arrivee: gains, tour: max > 0 ? max : TOUR_GP };
}
function etapesGP(y) {
  const c = championnat(y), noms = D.personnes.map(p => p.nom);
  const etapes = [{ k: null, pts: Object.fromEntries(noms.map(n => [n, 0])) }];
  c.mois.forEach(m => { const prec = etapes[etapes.length - 1].pts, pts = {}; noms.forEach(n => pts[n] = m.cumul[n] !== undefined ? m.cumul[n] : prec[n]); etapes.push({ k: m.k, pts, m }); });
  // V16.10 · le mois en cours se montre dès le 1er : son circuit, les voitures sur la grille dans l'ordre du classement
  if (!c.chauffe) { const d = new Date(), kAuj = apercuSaison() ? y * 100 + 12 : d.getFullYear() * 100 + d.getMonth() + 1, fin = Math.min(kAuj, y * 100 + 12);
    /* 28/12/2026 (Théo : « je me simule en décembre 2027 et ça affiche janvier ») : TOUS les mois jusqu'à aujourd'hui, même si un mois d'avant n'est pas encore relevé.
       Avant, un seul mois s'ajoutait : le 8 février, relevés de janvier pas tous là, les jeux de février s'ouvraient sur la carte de janvier. */
    for (let der = etapes[etapes.length - 1], kn; (kn = (der.k || y * 100) + 1) <= fin;) { if (!der.k) Object.assign(der, { k: kn, avenir: true }); else etapes.push(der = { k: kn, pts: Object.assign({}, der.pts), avenir: true }); } }
  // 28/12/2026 · pendant la recherche du coffre, les 12 cartes de 2027 s'ouvrent toutes, même un mois pas encore relevé (ou à une date simulée)
  if (y === 2027 && typeof coffreCherche === "function" && coffreCherche()) { let der = etapes[etapes.length - 1]; while ((der.k ? der.k % 100 : 0) < 12) { const k = (der.k || y * 100) + 1; if (!der.k) Object.assign(der, { k, avenir: true }); else { der = { k, pts: Object.assign({}, der.pts), avenir: true }; etapes.push(der); } } }
  return etapes;
}
/** l'étape montrée par défaut : la course qui vient d'être courue si on ne l'a pas encore vue, sinon le mois en cours */
function etapeParDefaut(etapes, y) {
  // Théo, 11/12/2026 : en « Tout afficher » (admin, avant la saison), la page Course s'ouvre sur JANVIER (1re étape) et non plus sur décembre ;
  // une fois la saison ouverte, l'aperçu n'existe plus et c'est la règle ci-dessous (la dernière course courue, donc le mois en cours)
  try { if (typeof apercuSaison === "function" && apercuSaison()) { const j = etapes.findIndex(e => e.k && e.k % 100 === 1); return j >= 0 ? j : 0; } } catch (e) { /* règle normale */ }
  const vu = +(stock.get("versus.gpVu." + y) || 0); let j = etapes.length - 1; while (j > 0 && etapes[j].avenir) j--;
  if (etapes[j].k && !etapes[j].avenir && etapes[j].k > vu) return j;
  // plusieurs manches sans résultat (le mois d'avant attend encore des relevés) : la page s'ouvre sur la plus ancienne, celle qu'on attend ; à une date simulée, sur le mois simulé
  let sim = false; try { sim = simulation(); } catch (e) { }
  const att = etapes.findIndex(e => e.avenir); return !sim && att >= 0 ? att : etapes.length - 1;
}
let GP_ETAPE = null, GP_ANIM = null;
/** le rang de la manche du mois k (aaaamm) dans la saison VRAIMENT affichée, -1 si elle n'y est pas.
    28/12/2026 (Théo : « ça met un mois de décalage ») : en « Tout afficher », la saison simulée porte les mois 2026 et commence par une étape « Départ » ;
    chercher le mois dans une autre saison que celle affichée ouvrait la carte d'à côté. Toujours passer par ici. */
function rangEtapeGP(k) { const l = etapesGP(yCourseGP(saisonCourante())), i = l.findIndex(e => e.k === k); return i >= 0 || !apercuSaison() || Math.floor(k / 100) !== SAISON.premiere ? i : l.findIndex(e => e.k && e.k % 100 === k % 100); }
/** 🗺️ v24.25 (22/12/2026, enquête de Kévin : la carte ne s'ouvrait jamais) · prépare la page Course sur la carte d'un MOIS (aaaamm ; 202612 = la chauffe) avant de la dessiner,
    pour tous les jeux sur carte (enquête, fouille, course d'orientation, photo). Deux pièges évités :
    1. la saison SUIVANTE choisie au Stand (du 20 au 31 décembre, pour poser sa carte) n'a pas de page Course : on revient à la saison du mois ;
    2. la course du mois d'avant pas encore regardée est l'étape par défaut (donc l'ancienne carte) : on vise l'étape du mois demandé. */
function preparerCarteGP(mois) {
  try { if (typeof jxChoisir === "function") jxChoisir("bourse"); } catch (e) { }
  ETAT.podium = "gp"; GP_ETAPE = null; GP_CHAUFFE = false; ETAT.gp2d = "0"; ETAT.gpVue3 = "visite";
  try { const d = new Date(), k = +mois || d.getFullYear() * 100 + d.getMonth() + 1, y = Math.floor(k / 100), ys = anneesPodium();
    if (saisonCourante() !== y && ys.includes(y)) choisirSaison(y);
    else if (y === SAISON.premiere - 1 && !ys.includes(y) && ys.includes(SAISON.premiere)) { choisirSaison(SAISON.premiere); GP_CHAUFFE = true; }
    if (saisonCourante() === y && !estChauffe(y)) { const l = etapesGP(y), i = l.findIndex(e => e.k === k); if (i >= 0 && i !== etapeParDefaut(l, y)) GP_ETAPE = i; }
    else if (apercuSaison() && y === SAISON.premiere) { const i = rangEtapeGP(k); if (i >= 0) GP_ETAPE = i; } } catch (e) { /* étape par défaut */ }
  garder();
}
/* Théo, 26/11 · 🔥 la puce « Chauffe » de la saison 1 : GP_CHAUFFE = on regarde la chauffe (décembre 2026) depuis la page Course de 2027 (le reste de la page, Stand, Écurie, reste en 2027) */
let GP_CHAUFFE = false;
/** la rangée des mois de cette page a-t-elle la puce « 🔥 Chauffe » ? (saison 1 jouée pour de vrai, pas en aperçu admin) */
function puceChauffeGP(y) { return saisonOuverte() && !apercuSaison() && (y === SAISON.premiere || (GP_CHAUFFE && y === SAISON.premiere - 1)); }
/** la saison que montre la page Course : la chauffe si la puce « 🔥 Chauffe » est choisie, sinon la saison de l'onglet */
function yCourseGP(y) { return GP_CHAUFFE && y === SAISON.premiere && saisonOuverte() && !apercuSaison() ? SAISON.premiere - 1 : y; }
/** les puces de la rangée des mois (page et plein écran) */
function brancherPucesGP(root) {
  root.querySelectorAll("[data-gpe]").forEach(b => b.addEventListener("click", () => { GP_CHAUFFE = false; GP_ETAPE = +b.dataset.gpe; GP_REJOUER = "puce"; rendreTrophees(); }));
  root.querySelectorAll("[data-gpch]").forEach(b => b.addEventListener("click", () => { if (!GP_CHAUFFE) { GP_CHAUFFE = true; GP_ETAPE = null; } GP_REJOUER = "puce"; rendreTrophees(); }));
}
/** v20.16 (Théo) : PLUS AFFICHÉ (doublon avec l'onglet Classement ; le Podium = les points). lot47 · tour de chauffe (jusqu'au 31/12/2026) : un classement d'EXEMPLE sous la grille = la performance 2026 (PEA + assurance-vie,
 *  depuis le 1er janvier 2026), comme l'onglet Classement. Il ne compte pas et ne dévoile rien de la saison 2027. */
/* ---------- v21.44 (Théo) · LA COURSE AVANT LE RÉSULTAT ----------
   Une manche close mais pas encore regardée sur cet appareil (« versus.gpVu.<saison> ») : le classement et les points de la page Course
   (et le verdict du Classement, js/1-base.js) restent sous un rideau « 🏁 se dévoile à l'arrivée ». À l'arrivée : le vainqueur est annoncé,
   puis le rideau se lève et le classement arrive ligne par ligne. Aperçu admin (APERCU_RIDEAU) : même écran avec une course de démonstration
   et un résultat inventé, rien n'est lu ni écrit. */
let APERCU_RIDEAU = null, RIDEAU_LEVE = 0;
/* 31/12/2026 (Théo : « pourquoi tout s'affiche alors que personne n'a vu la course ? ») : 1. en « Tout afficher » (résultats inventés), une course regardée ne compte
   JAMAIS comme vue pour de vrai (gardé en mémoire de page) ; 2. sous le rideau, la course ne part que si on la demande (GP_VOULU), jamais en ouvrant simplement Podium. */
let GP_VOULU = false; const GP_VU_APERCU = {};
function vuGP(y) { const v = +(stock.get("versus.gpVu." + y) || 0); return apercuSaison() ? Math.max(v, GP_VU_APERCU[y] || 0) : v; }
function marquerVuGP(y, k) { GP_VOULU = false; if (k <= vuGP(y)) return; if (apercuSaison()) GP_VU_APERCU[y] = k; else stock.set("versus.gpVu." + y, String(k)); }
function rideauGP(y, et) { if (APERCU_RIDEAU) return !APERCU_RIDEAU.leve; return !!(et && et.m && !et.avenir && et.k && et.k > vuGP(y) && !apercuSaison()); }
function htmlRideau(k) {
  const ap = !!APERCU_RIDEAU;
  return '<div class="gp-rideau" role="status">' + (ap ? '<span class="gp-rd-ap">Aperçu admin · course de démonstration, résultat inventé · <button type="button" class="lien" data-rideau-quitter>✕ Quitter</button></span>' : "") +
    '<span class="gp-rd-i" aria-hidden="true">🏁</span><b>Le résultat ' + esc(deMois(moisLong(k))) + " se découvre en course</b><small>Classement et points sur la ligne d’arrivée.</small>" +
    '<button type="button" class="btn acc gp-rd-go" data-rideau-go>▶ Regarder la course</button></div>';
}
/** aperçu : le classement inventé de la course de démonstration (même présentation que le vrai) */
function htmlListeApercu() {
  const A = APERCU_RIDEAU, qui = quiEcurie();
  return '<p class="gp-rd-ap gp-rd-ap2">Aperçu admin · résultat inventé · <button type="button" class="lien" data-rideau-quitter>✕ Quitter l’aperçu</button></p><div class="gp-liste leve">' +
    A.arr.map((n, r) => '<div class="gp-l' + (n === qui ? " ici" : "") + '"><span class="rk">' + (r + 1) + "</span>" + avatar(n) + '<div class="nm"><b>' + nomLivree(n) + "</b><small>" + (r ? "" : "🏆 vainqueur de la course") + '</small></div><span class="pt"><b>' + (A.G[n] || 0) + '</b><small' + (r ? "" : ' class="top"') + ">+" + (A.G[n] || 0) + "</small></span></div>").join("") + "</div>";
}
/** l'arrivée d'une course qui était sous le rideau : le vainqueur à l'écran, puis le rideau se lève (classement animé) */
function leverRideau(y, k, vainqueurs, chauffe) {
  const pi = document.getElementById("gp-piste"), duo = vainqueurs.length > 1;
  if (pi && !chauffe && vainqueurs.length) {   // la chauffe : le vainqueur est montré par la cérémonie de fin de course
    const a = document.createElement("div"); a.className = "gp-annonce"; a.setAttribute("role", "status");
    a.innerHTML = '<div class="gp-an-c"><span class="gp-an-k">🏁 ' + esc(moisLong(k)) + '</span><div class="gp-an-t">' + vainqueurs.map(n => '<span class="gp-an-v" style="--c:' + couleur(n) + '">' + avatarCourse(n, { vignette: true }) + "</span>").join("") + "</div><b>" + vainqueurs.map(esc).join(" & ") + "</b><small>" + (duo ? "remportent la manche, ex æquo !" : "remporte la manche !") + "</small></div>";
    pi.appendChild(a); if (typeof confettis === "function" && ANIM) try { confettis(); } catch (e) { /* sans fête */ }
    setTimeout(() => a.classList.add("part"), 3000); setTimeout(() => a.remove(), 3600);
  }
  setTimeout(() => { RIDEAU_LEVE = k; if (vueActive() === "trophees") rendreTrophees();
    setTimeout(() => { const l = document.querySelector(".gp-liste.leve"); if (l) l.scrollIntoView({ block: "center", behavior: ANIM ? "smooth" : "auto" }); }, 250);
    setTimeout(() => { RIDEAU_LEVE = 0; }, 4000); }, pi && !chauffe ? 3300 : 900);
}
/** admin : « 🏁 Aperçu · la course avant le résultat » : le Classement d'abord (le verdict caché), puis la course de démonstration */
function apercuRideau() {
  if (!apercuAutorise()) return;
  APERCU_RIDEAU = { leve: false, k: CHAUFFE_K, arr: [], G: {} }; GP_DEMO = null;
  allerA("classement"); setTimeout(() => { const c = document.querySelector(".rideau-v"); if (c) c.scrollIntoView({ block: "center" }); }, 300);
}
/* « ▶ Regarder la course » (Classement, vitrines, bandeau « Nouvelle manche ») : la page Course de ce mois, où que soit le bouton.
   (Théo, 05/12/2026 : « je clique, ça me met dans l'onglet Jeux ») · on passe TOUJOURS par 🏁 Bourse (le dernier choix 🎮 Jeux / 🗄️ Vitrine gardé
   sur l'appareil, versus.podMode, l'emportait), en 🗺️ Carte 2D, et la page défile jusqu'à la piste : la piste et « ▶ Regarder la course » à l'écran. */
function allerVoirCourse(y) {
  if (document.querySelector(".fiche-ov, .vt-ov")) document.querySelectorAll(".fiche-ov, .vt-ov").forEach(x => x.remove());
  if (!APERCU_RIDEAU && y) choisirSaison(y);
  const chauffePuce = !APERCU_RIDEAU && y === SAISON.premiere - 1 && !anneesPodium().includes(y); if (chauffePuce) choisirSaison(SAISON.premiere);   // v24.76 : dès le 1/1/2027, la course de décembre s'ouvre par la puce « 🔥 Chauffe »
  if (!APERCU_RIDEAU) GP_VOULU = true;   // bouton « Regarder la course » : elle part à l'arrivée sur la page
  try { if (typeof jxActif === "function" && jxActif()) jxChoisir("bourse"); } catch (e) { /* sans l'interrupteur */ }
  ETAT.podium = "gp"; GP_ETAPE = null; GP_CHAUFFE = chauffePuce; if (!(GP_INST && GP_INST.api.enCours())) ETAT.gp2d = "1"; garder();
  if (vueActive() !== "trophees") allerA("trophees"); if (vueActive() === "trophees") rendreTrophees();
  const viser = () => { const pi = document.getElementById("gp-piste"); if (!pi) return;
    const h = document.querySelector("header.top"), haut = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;   // l'en-tête, seulement s'il reste à l'écran
    let y = pi.getBoundingClientRect().top + window.scrollY - haut - 8;   // la piste juste sous l'en-tête…
    const go = document.querySelector("#v-trophees [data-rideau-go]");
    if (go) { const bas = Math.min(innerHeight, ...[...document.querySelectorAll('nav[aria-label="Navigation"], .nv-bulle')].map(x => x.getBoundingClientRect().top).filter(t => t > innerHeight / 2)) - 12,   // la barre du bas, la bulle ✨ « Nouveau »
        yGo = go.getBoundingClientRect().bottom + window.scrollY - bas;
      if (yGo > y) y = yGo; }   // …et « ▶ Regarder la course » au-dessus de la barre du bas (la piste reste en grande partie à l'écran)
    window.scrollTo(0, Math.max(0, y)); };
  viser(); viser(); setTimeout(viser, 300);   // 2e passe : l'en-tête collant a pu se replier ; 3e : la page a pu bouger (images, carte du mini-jeu)
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-rideau-voir], [data-nv-manche]"); if (!b) return;
  allerVoirCourse(+(b.dataset.rideauVoir || b.dataset.nvManche)); });
function quitterApercuRideau() { APERCU_RIDEAU = null; GP_DEMO = null; RIDEAU_LEVE = 0; if (vueActive() === "trophees") rendreTrophees(); else rendreVue(vueActive()); }
/* ============================================================
   ★ 🏁 Bourse › Course (maquette validée par Théo le 15/12/2026) : le classement compact, et le détail des points DANS le classement
   · une ligne par pilote : place, tête, écart avec le 1er, points, ▲▼ places gagnées avec le dernier mois révélé (pas de barre de couleur : Théo ; la légende est dans 📖 Règles) ;
   · toucher sa ligne la déplie (une seule à la fois) : les mois révélés en boutons, le pourquoi du mois choisi (pourquoiPoints, le même calcul
     que partout : la somme = le total du mois), 🔥 série / 🛡️ régularité, 😈 le rival secret sur MA ligne seulement, « 🏆 Ta vitrine › » ;
     la courbe du pilote ressort en même temps (dessinerChampionnat). Seulement de l'affichage : rien ne change au calcul des points.
   ============================================================ */
let CS_OUVERT = "", CS_MOIS = 0;   // la ligne dépliée (un nom, "" = aucune) et le mois choisi dans cette ligne (0 = le dernier mois montré)
/** la règle du mois en une ligne (le détail est dans le « ? » et les 📖 Règles) */
function regleCourte(spe) {
  const c = { monaco: "le dernier marque double", silverstone: "le vainqueur gagne 2 points de plus", monza: "le 🎯 vaut 2 points", finale: spe && spe.heros ? "points de place doublés, le 🎯 vaut 2 points" : "points de place doublés" }[spe && spe.id];
  return c || (spe ? spe.bref || spe.txt : "");
}
/** l'ordre du classement à l'étape j (même tri que la liste de la Course : points, puis victoires) */
function ordreEtapeGP(et, c) { return Object.keys(et.pts).sort((a, b) => et.pts[b] - et.pts[a] || (c.tot[b] ? c.tot[b].v : 0) - (c.tot[a] ? c.tot[a].v : 0)); }
/** l'ordre de la liste de la Course à l'étape i (le même calcul que htmlGrandPrix : sur la grille, l'ordre de départ) */
function ordreCourse(y, etapes, i) {
  const et = etapes[i], c = championnat(y), kGP = et.k || (c.chauffe ? CHAUFFE_K : y * 100 + 1);
  const mc0 = !et.m ? mancheGP(etapes, i, kGP) : null; return mc0 && mc0.grilleDe ? mc0.grille : ordreEtapeGP(et, c);
}
const ptsTxt = v => v + " pt" + (Math.abs(v) > 1 ? "s" : "");
/** le bloc 🏆 Le classement de la page Course (étape i) */
/** ce que montre la Course à l'étape i : le dernier mois révélé (ref), l'ordre d'avant (▲▼), les mois révélés, les bonus de saison */
function ctxCourse(y, etapes, i) {
  const et = etapes[i], c = championnat(y), jRef = et.m ? i : i - 1, ref = etapes[jRef] && etapes[jRef].m ? etapes[jRef] : null;   // le dernier mois révélé montré (ses points font le classement)
  return { et, c, ref, prec: ref && etapes[jRef - 1] && etapes[jRef - 1].m ? ordreEtapeGP(etapes[jRef - 1], c) : null,   // ▲▼ : l'ordre d'avant ce mois-là
    moisOk: etapes.slice(1, jRef + 1).filter(e => e.m).map(e => e.m),   // les mois révélés jusqu'ici (jamais un mois à venir)
    B: ref ? etatBonusSaison(c, y, ref.k) : null };
}
function htmlClassementCourse(y, etapes, i, ordre) {
  const { et, c, ref, prec, moisOk, B } = ctxCourse(y, etapes, i), qui = quiEcurie();
  if (CS_OUVERT && !ordre.includes(CS_OUVERT)) CS_OUVERT = "";
  const L = ordre[0], pL = et.pts[L] || 0;
  const vict = n => moisOk.filter(m => m.l.some(x => x.nom === n && x.rg === 1)).length;
  const maxP = Math.max(0, ...ordre.map(n => et.pts[n] || 0));   // la barre de couleur derrière chaque pilote (comme les classements des jeux)
  const lignes = ordre.map((n, r) => {
    const ouv = CS_OUVERT === n, d = prec ? prec.indexOf(n) - r : null, e = pL - (et.pts[n] || 0), moi = n === qui;
    const fo = d === null ? '<span class="cs-fo eq" aria-label="pas encore de place gagnée ni perdue">=</span>' : d > 0 ? '<span class="cs-fo up" aria-label="gagne ' + d + " place" + (d > 1 ? "s" : "") + '">▲ ' + d + "</span>" : d < 0 ? '<span class="cs-fo dn" aria-label="perd ' + -d + " place" + (d < -1 ? "s" : "") + '">▼ ' + -d + "</span>" : '<span class="cs-fo eq" aria-label="même place">=</span>';
    // Théo, 16/12/2026 (maquette validée) : plus de « à N pts de … » ; ses victoires et ses points du dernier mois révélé
    const der = moisOk.length ? moisOk[moisOk.length - 1] : null, xd = der && der.l.find(z => z.nom === n), nv = vict(n);
    const sous = !ref ? "" : [nv ? "🥇 " + nv + " victoire" + (nv > 1 ? "s" : "") : "", xd ? signePts(xd.p) + " en " + esc(MOIS[der.k % 100 - 1]) : ""].filter(Boolean).join(" · ");
    const ouvrable = moisOk.length > 0;
    return '<li class="gp-l cs-l' + (moi ? " ici" : "") + (ouv ? " ouvert" : "") + '" style="--c:' + couleur(n) + ";--s:" + (maxP > 0 ? Math.max(0, et.pts[n] || 0) / maxP : 0).toFixed(3) + '">' +
      (ouvrable ? '<button type="button" class="cs-lg" data-cs="' + esc(n) + '" aria-expanded="' + ouv + '" aria-controls="cs-d-' + r + '" aria-label="' + esc(n + ", " + (r + 1) + (r ? "e" : "er") + ", " + ptsTxt(et.pts[n] || 0) + ". Toucher pour le détail de ses points.") + '">'
        : '<button type="button" class="cs-lg" data-gp-fiche="' + esc(n) + '" aria-label="' + esc("Vitrine de " + n) + '">') +   // pas encore de mois révélé : la ligne ouvre la vitrine
      '<span class="rk">' + (maxP === 0 ? '<span aria-label="tous à égalité, au départ">=</span>' : r < 3 && (et.pts[n] || 0) > 0 ? ["🥇", "🥈", "🥉"][r] : r === 0 ? "1er" : r + 1 + "e") + "</span>" + avatar(n) + '<span class="nm"><b><span class="gp-nom">' + nomLivree(n) + "</span>" + (moi ? '<span class="sr"> (toi)</span>' : "") + (typeof pastillePlaque === "function" ? pastillePlaque(n) : "") + "</b>" + (sous ? "<small>" + sous + "</small>" : "") + "</span>" +
      '<span class="pt"><b>' + (et.pts[n] || 0) + "</b><small>pts</small></span>" + '<span class="cs-foz">' + fo + "</span></button>" +
      (ouvrable ? '<div class="cs-det" id="cs-d-' + r + '">' + htmlDetailLigne(y, c, n, moisOk, B, ouv ? CS_MOIS : 0) + "</div>" : "") + "</li>";   // le détail est déjà là, caché : toucher la ligne ne fait que l'afficher (fluide)
  }).join("");
  const une = !ref || !pL ? "" : (() => { const D2 = ordre[1], e2 = D2 ? pL - (et.pts[D2] || 0) : 0;
    if (!D2) return ""; const t = L === qui ? "<em>Tu mènes</em>, " + esc(D2) + (e2 ? " à " + ptsTxt(e2) : " à égalité") : D2 === qui ? "<em>" + esc(L) + " mène</em>, " + (e2 ? "tu es à " + ptsTxt(e2) : "tu es à égalité") : "<em>" + esc(L) + " mène</em>, " + esc(D2) + (e2 ? " à " + ptsTxt(e2) : " à égalité");
    return '<p class="cs-une">' + t + "</p>"; })();
  return une + '<ul class="gp-liste cs-liste' + (RIDEAU_LEVE && RIDEAU_LEVE === et.k ? " leve" : "") + '" aria-label="Classement">' + lignes + "</ul>";   // ✂️ Théo, 16/12/2026 : plus de ligne « ▲▼ places gagnées avec … » (dans 📖 Règles › Les points)
}
/** la ligne dépliée d'un pilote : les mois en boutons, le pourquoi du mois choisi, ses bonus de saison, sa vitrine */
function htmlDetailLigne(y, c, n, moisOk, B, kMois) {
  const qui = quiEcurie(), m = moisOk.find(z => z.k === kMois) || moisOk[moisOk.length - 1];
  const boutons = '<div class="cs-mo" role="group" aria-label="Le mois" style="--n:' + Math.min(6, moisOk.length) + '">' + moisOk.map(z => { const xz = z.l.find(w => w.nom === n);
    return '<button type="button" data-cs-mois="' + z.k + '" aria-pressed="' + (z === m) + '" aria-label="' + esc(moisLong(z.k) + " : " + (xz ? ptsTxt(xz.p) : "pas classé")) + '"><small>' + esc(MOIS[z.k % 100 - 1]) + "</small><b>" + (xz ? signePts(xz.p) : "·") + "</b></button>"; }).join("") + "</div>";
  return boutons + htmlPqCourse(m, n) + htmlBonusLigne(B, n) + '<button type="button" class="cs-vit" data-gp-fiche="' + esc(n) + '">🏆 ' + (n === qui ? "Ta vitrine" : "La vitrine de " + esc(n)) + " ›</button>";
}
/** le pourquoi des points d'un pilote pour le mois m (pourquoiPoints : le même calcul que partout ; la somme = le total du mois) */
function htmlPqCourse(m, n) {
  const x = m.l.find(z => z.nom === n);
  if (!x) return '<p class="cs-abs">Pas classé en ' + esc(MOIS_L[m.k % 100 - 1]) + " (pas de relevé ce mois-là).</p>";
  const P = pourquoiPoints(m, x, quiEcurie());
  return '<ul class="cs-pq" aria-label="' + esc("Le pourquoi des points de " + n + ", " + moisLong(m.k)) + '">' + P.map(z => '<li><span class="i" aria-hidden="true">' + z.ico + "</span><span>" + esc(z.t) + '</span><b class="' + (z.v < 0 ? "neg" : z.v === 0 ? "z" : "") + '">' + signePts(z.v) + "</b></li>").join("") +
    '<li class="tot"><span class="i"></span><span>Total ' + esc(deMois(MOIS_L[m.k % 100 - 1])) + "</span><b>" + signePts(x.p) + "</b></li></ul>";
}
/** toucher une ligne : elle s'ouvre (les autres se ferment) ; toucher un mois : son pourquoi. On ne touche qu'aux lignes concernées et à la courbe
 *  (pas de nouveau dessin de la liste ni de la piste : fluide sur Firefox Android avec le processeur ralenti). */
function etapeCourse() { const y = yCourseGP(saisonCourante()), etapes = etapesGP(y), i = GP_ETAPE !== null && GP_ETAPE < etapes.length ? GP_ETAPE : etapeParDefaut(etapes, y); return { y, etapes, i }; }
function basculerLigneCourse(n) {
  const liste = document.querySelector("#v-trophees .cs-liste"); if (!liste) return;
  const avant = CS_OUVERT, moisAvant = CS_MOIS; CS_OUVERT = CS_OUVERT === n ? "" : n; CS_MOIS = 0;
  let ouverte = null;
  liste.querySelectorAll(".cs-l").forEach(li => { const b = li.querySelector("[data-cs]"); if (!b) return; const ouv = b.dataset.cs === CS_OUVERT;
    if (ouv) ouverte = li; if (li.classList.contains("ouvert") === ouv) return;
    li.classList.toggle("ouvert", ouv); b.setAttribute("aria-expanded", String(ouv));
    if (!ouv && b.dataset.cs === avant && moisAvant) { const d = li.querySelector(".cs-det"), { y, etapes, i } = etapeCourse(), X = ctxCourse(y, etapes, i); if (d) d.innerHTML = htmlDetailLigne(y, X.c, avant, X.moisOk, X.B, 0); } });   // refermée : elle revient au dernier mois (en coulisses, cachée)
  fortCourbe();
  if (ouverte && ouverte.scrollIntoView) requestAnimationFrame(() => { const r = ouverte.getBoundingClientRect(); if (r.bottom > innerHeight - 70) ouverte.scrollIntoView({ block: "nearest", behavior: ANIM ? "smooth" : "auto" }); });
}
function choisirMoisCourse(k) {
  const li = document.querySelector("#v-trophees .cs-l.ouvert"), b = li && li.querySelector("[data-cs]"), pq = li && li.querySelector(".cs-pq, .cs-abs"); if (!pq) return;
  const { y, etapes, i } = etapeCourse(), X = ctxCourse(y, etapes, i), m = X.moisOk.find(z => z.k === k); if (!m) return;
  CS_MOIS = k; li.querySelectorAll("[data-cs-mois]").forEach(z => z.setAttribute("aria-pressed", String(+z.dataset.csMois === k)));
  pq.outerHTML = htmlPqCourse(m, b.dataset.cs);   // seulement le pourquoi change
}
document.addEventListener("click", ev => {
  const t = ev.target.closest && ev.target.closest("#v-trophees [data-cs], #v-trophees [data-cs-mois]"); if (!t) return;
  if (t.dataset.csMois) choisirMoisCourse(+t.dataset.csMois); else basculerLigneCourse(t.dataset.cs);
});
function htmlGrandPrix(y) {
  if (GP_DEMO && GP_DEMO.fini && !GP_DEMO.lance) GP_DEMO = null;   // v20.52 : une démo finie s'efface au prochain affichage (voitures sur la grille)
  const etapes = etapesGP(y), c = championnat(y);
  const i = GP_ETAPE !== null && GP_ETAPE < etapes.length ? GP_ETAPE : etapeParDefaut(etapes, y), et = etapes[i];
  const nM = et.k ? et.k % 100 : i;   // le n° de manche affiché = le mois (en janvier, la manche 1 est la 1re étape : pas d'étape « Départ » avant elle)
  const qui = quiEcurie(), kGP = et.k || (c.chauffe ? CHAUFFE_K : y * 100 + 1), ci = circuitDe(kGP), G = GPS[ci];
  const spe = et.k ? moisSpecial(y, et.k) : null, pgm = et.m && et.m.piege ? et.m.piege : null;
  const mc0 = !et.m ? mancheGP(etapes, i, kGP) : null, ordre = mc0 && mc0.grilleDe ? mc0.grille : Object.keys(et.pts).sort((a, b) => et.pts[b] - et.pts[a] || (c.tot[b] ? c.tot[b].v : 0) - (c.tot[a] ? c.tot[a].v : 0));   // v17.10 : sur la grille, l'ordre de départ (novembre pour la chauffe, tirage en janvier)
  const tete = ordre[0], tourTete = Math.floor((et.pts[tete] || 0) / TOUR_GP) + 1;
  const deux = ETAT.gp2d !== "0" || !piste3D() || carte2D(ci), cam = camGP();   // V16.58 : la 2D par défaut ; 🔗 2028 : les cartes 2D, toujours en 2D
  const v2 = vuesV2(ci), vue = vueGP(ci), suivi = v2 ? suiviGP() : null;   // v17.6
  const dir = courseDirect(etapes, i, kGP), demoOk = demoPossible(et, dir), demo = demoOk && GP_DEMO ? GP_DEMO : null;   // v20.52 : 🎬 démo avant le 1er décembre
  const stH = v2 ? bandeauST(y, et, i, kGP, dir, mc0, demo) : "";   // v20.47 : course en direct + sous-titres sous le dessin
  // v17.6 · la piste « V2 » ne garde AUCUN bouton sur l'image : vue, plein écran et « ⋯ » (bande-annonce, arrivée, survol) passent juste en dessous
  const menuV2 = '<div class="gp-outils"><button class="gp-son-b" type="button" data-son aria-label="Couper le son">🔊</button>' + '<details class="gp-plus"><summary aria-label="Plus d\'options">⋯</summary><div class="gp-plus-m">' + (piste3D() && !carte2D(ci) ? '<button type="button" class="gp-survol-b" id="gp-survol">🛸 Survol guidé</button>' : "") +   // v17.10 : toujours utilisable (passe tout seul en 📺 Visite)
    '<button type="button" id="gp-fin">⏭ Aller à l\'arrivée</button><button type="button" id="gp-photo">📷 Mode photo</button></div></details></div>';   // v17.48 : le petit 🔊/🔇 à côté de « ⋯ »
  const suiviH = v2 && !deux ? '<div class="gp-suivi" role="group" aria-label="Voiture suivie">' + ordre.map(n => '<button type="button" data-suivre="' + esc(n) + '" style="--c:' + couleur(n) + '" aria-pressed="' + (n === suivi) + '" aria-label="Suivre ' + esc(n) + '">' + avatarCourse(n) + "</button>").join("") + "</div>" : "";
  const fondCuit = (() => { try { const k = (Piste.TRACES[ci] || {}).peint, c = self.CARTES_CUITES; if (!k || !c || !c[k]) return ""; const u = "img/cartes/" + k + ".webp?v=" + c[k];
    if (!(PRECHARGE_CARTES[u])) { const im = new Image(); im.src = u; try { im.decode().catch(() => { }); } catch (e) { } PRECHARGE_CARTES[u] = im; }   // v17.32 : image gardée décodée en mémoire
    return u; } catch (e) { return ""; } })();
  const piste = '<div class="gp-piste' + (deux ? " en2d" : "") + (v2 ? " v2 vue-" + vue : "") + '" id="gp-piste" data-circuit="' + ci + '"><div class="gp-scene" id="gp-scene"' + (deux && fondCuit ? ' style="background:#0B0D12 url(\'' + fondCuit + '\') center/cover no-repeat"' : "") + '></div>' +   // v17.32 (Théo) : plus de flash noir en revenant à la carte 2D
    (v2 ? "" : '<div class="gp-zones"></div>') +   // Théo, 26/11 : plus d'atout du circuit
    '<div class="gp-tags3">' + ordre.map(n => '<span class="gp-t3' + (n === qui ? " ici" : "") + '" data-gpt3="' + esc(n) + '" style="--c:' + couleur(n) + '" title="' + esc(n) + '">' + avatarCourse(n) + '<i class="gp-rg"></i></span>').join("") + "</div>" +
    (v2 ? "" : '<div class="gp-pops"></div><div class="gp-com" aria-live="polite"></div>') +
    (v2 ? stH :   // v20.47 (Théo) : aucun texte posé sur le dessin : tour, commentaires et bulles passent en sous-titres, dans un bandeau sous la course   // v17.6 : « Sur la grille » est déjà dans le titre ; il ne reste que « Tour 1/2 » pendant la course
    '<div class="gp-hud"><span class="gp-tour">' + (et.k && !et.avenir ? "Manche <b>" + nM + "</b>" : "Sur la grille") + "</span></div>") +
    (v2 ? "" : '<div class="gp-btns">' +
    '<button class="gp-vue" type="button" id="gp-vue" aria-label="' + (deux ? "Passer en vue hélico 3D" : "Revenir à la carte 2D") + '">' + (deux ? "🚁 Hélico 3D" : "🗺️ Carte 2D") + '</button><button class="gp-vue gp-son" type="button" data-son aria-label="Son">🔇</button>' + (deux ? "" : '<button class="gp-vue" type="button" id="gp-survol" aria-label="Visite guidée">🎬 Survol</button>') + '<button class="gp-vue" type="button" id="gp-fin" aria-label="Aller directement à la fin de la course">' + icoOu("arrivee", "⏭") + '</button><button class="gp-vue gp-pl" type="button" id="gp-plein" aria-label="Plein écran">' + icoOu("pleinecran", "⛶") + '</button>' + "</div>") + suiviH +
    (v2 ? "" : spe ? '<div class="gp-spe">' + spe.ico + " " + esc(spe.nom) + "</div>" : pgm ? '<div class="gp-spe piege" data-bdg="' + esc("Piège du circuit · " + pgm.nom + " : " + pgm.txt) + '">' + pgm.ico + " " + esc(pgm.nom) + "</div>" : "") + "</div>";
  // Théo, 26/11 · la rangée des mois : en 2027, « 🔥 Chauffe » (décembre 2026) reste en tête, avant « janv. 27 », et rouvre la course et le classement de la chauffe.
  // Elle remplace l'ancienne puce « Départ » (la grille de janvier à 0 point) : la grille de janvier, c'est justement le classement de la chauffe, et la puce de janvier la montre déjà.
  const avecCh = puceChauffeGP(y), enCh = avecCh && y === SAISON.premiere - 1, e27 = avecCh ? (enCh ? etapesGP(SAISON.premiere) : etapes) : null;
  const puceM = (x, j, on) => '<button type="button" data-gpe="' + j + '" aria-pressed="' + on + '">' + (x.k ? GPS[circuitDe(x.k)].drap + " " + esc(moisCourt(x.k)) + (x.avenir ? " ⏳" : "") : "Départ") + "</button>";
  const puceCh = (attr, on) => '<button type="button" class="gp-mch" ' + attr + ' aria-pressed="' + on + '" aria-label="Tour de chauffe, décembre 2026 : ne compte pas au championnat">🔥 Chauffe</button>';
  const chips = '<div class="gp-mois">' + (avecCh ? puceCh('data-gpch="1"', enCh) + e27.map((x, j) => x.k ? puceM(x, j, !enCh && j === i) : "").join("")
    : c.chauffe ? etapes.map((x, j) => x.k || etapes.length === 1 ? puceCh('data-gpe="' + j + '"', true) : "").join("")   // décembre : une seule puce, la chauffe (sa grille, puis sa course)
    : etapes.map((x, j) => puceM(x, j, j === i)).join("")) + "</div>";
  const cal = htmlCalendrierGP(y, kGP);
  const rap = rappelCartes(), versStand = rap ? '<button class="gp-stand" type="button" data-aller-stand>🃏 <span><b>Pose ta carte ' + esc(deMois(moisLong(rap.k)).replace(/ \d{4}$/, "")) + "</b> · jusqu'au " + finFenetreCourt(rap.k) + "</span> ›</button>" : "";
  // ✂️ Théo, 16/12/2026 (« retire tout ») : plus de phrase « 🔥 Tour de chauffe (décembre 2026) : ne compte pas au championnat… » ; la grille de janvier est dans 📖 Règles › La course
  const att = (c.attente ? '<div class="bref">⏳ ' + esc(moisLong(c.attente.k)) + " : le tour 2 se court dès que tout le monde a saisi son relevé, au plus tard 7 jours après la date (il manque " + c.attente.manquent.map(n => "<b>" + esc(n) + "</b>").join(" et ") + ").</div>" : "");   // 🧹 (Théo, 15/12/2026 : « pas utile ») plus de phrase « 🏁 Grille de départ : … » sous le classement (ni novembre/décembre, ni janvier)
  // Théo, 26/11 · ordre de la page, de haut en bas : la course (et ses boutons), la rangée des mois, le classement, la courbe, puis les annonces (champion, attente, grille, fenêtre des cartes),
  // le détail des points, le calendrier, le petit texte des règles, et la carte postale tout en bas. Plus de schéma « Comment avance la course » ici (les « ? » et la fiche « La course » des règles l'expliquent).
  const annonces = att + versStand;
  // 🧹 Théo, 12/12/2026 : la ligne bleue tient sur une ligne à 390 px (« En direct · déc. 2026 » : le titre de la page dit déjà « La chauffe »)
  return '<div class="gp-h"><div><span class="s-k">' + (demo ? "🎬 Démo · rien ne compte" : c.chauffe ? (dir ? (dir.dv.fini ? "Tour 1 terminé" : "En direct") : "Tour de chauffe") : et.avenir ? "Manche " + nM + (dir ? (dir.dv.fini ? " · tour 1 fini" : " · en direct") : " · sur la grille") : et.k ? "Manche " + nM : "Départ") + " · " + esc(MOIS[kGP % 100 - 1] + " " + anAff(kGP)) + '</span><h3 class="gp-titre">' + G.drap + " " + esc(G.gp) + '</h3><p class="gp-met">' + [villeGP(G) && !spe && !pgm ? esc(villeGP(G)) : "", spe ? spe.ico + " <b>" + esc(spe.nom) + "</b> : " + esc(regleCourte(spe)) : vuesV2(ci) && pgm ? '<span data-bdg="' + esc("Piège du circuit · " + pgm.nom + " : " + pgm.txt) + '">' + pgm.ico + " <b>" + esc(pgm.nom) + "</b></span>" : ""].filter(Boolean).join(" · ") + '</p></div><div class="gp-hb"><button class="btn ghost gp-pause" type="button" id="gp-pause" aria-label="Mettre la course en pause" hidden>⏸\uFE0F Pause</button>' + (demoOk ? '<button class="btn ghost gp-rejouer gp-demo" type="button" id="gp-demo" aria-label="Course de démonstration : une course pour de faux, rien ne compte">🎬 Course de<br>démonstration</button>' : '<button class="btn ghost gp-rejouer" type="button" id="gp-rejouer">' + (rideauGP(y, et) ? "▶ Regarder" : "↻ Revoir") + '</button>') + "</div></div>" +
    piste + (v2 ? '<div class="gp-vues2">' + selVuesGP(vue, "", false, ci) + menuV2 + '<button class="gp-plein-gros" type="button" id="gp-plein-gros"><span aria-hidden="true">⛶</span> Plein écran</button></div>' : "") + chips +
    // ★ (Théo, 15/12/2026) : 🏆 le classement compact (le détail des points dans la ligne touchée), 📈 la courbe, puis 📊 Mois par mois et 📅 Calendrier repliés.
    // Retirés : « Touche un pilote pour voir sa vitrine », le paragraphe de règles du bas (tout est dans 📖 Règles), le barème et le tableau des bonus de tout le monde.
    '<section class="cs-bloc cs-bloc-cl"><div class="gp-lh cs-bh"><b>🏆 Le classement</b>' + (D.personnes.some(p => p.nom === moiPilote()) ? '<button class="vers-fiches" type="button" data-gp-fiche="' + esc(ordre.find(n => n !== moiPilote()) || moiPilote()) + '" aria-label="La vitrine du premier (puis celles des autres pilotes)">🏆 Vitrines</button>' : "") + "</div>" +
    (APERCU_RIDEAU && APERCU_RIDEAU.leve ? htmlListeApercu() + "</section>" + annonces : rideauGP(y, et) ? htmlRideau(APERCU_RIDEAU ? APERCU_RIDEAU.k : kGP) + "</section>" + annonces :   // v21.44 : la course avant le résultat
      '<div class="cs-corps">' + htmlClassementCourse(y, etapes, i, ordre) + "</div></section>" + htmlDetailPoints(y, annonces)) + cal +
    (et.m ? '<button class="btn ghost gp-carte" type="button" id="gp-carte">📸 Carte postale · ' + esc(moisLong(et.k)) + "</button>" : "") +
    (!demo && typeof htmlBandeauCartePostale === "function" ? htmlBandeauCartePostale(kGP) : "");   // 📸 (Théo, 10/12/2026) la photo gagnante du concours du mois : un petit bandeau tout en bas (js/photo.js)
}
/** Le calendrier des Grands Prix de la saison */
function htmlCalendrierGP(y, kIci) {
  const ch = estChauffe(y), ks = ch ? [CHAUFFE_K] : Array.from({ length: 12 }, (_, i) => y * 100 + i + 1), auj = new Date(), kAuj = auj.getFullYear() * 100 + auj.getMonth() + 1;
  const lignes = ks.map(k => {
    const ci = circuitDe(k), g = GPS[ci], spe = moisSpecial(y, k), pg = regleVisible("pieges") ? piegeMois(y, k) : null;
    if (!circuitMontrable(k)) return '<div class="gp-cal-l avenir"><span class="mo">' + esc(moisCourt(k).replace(/\.$/, "")) + '</span><span class="p2-vign"></span><span><b>🔒 À découvrir</b><small>le 20 ' + esc(MOIS_L[(k % 100 + 10) % 12]) + "</small></span><span class=\"ap\"></span></div>";   // 🔗 2028 : un univers se dévoile le 20 du mois d'avant (circuitMontrable)
    return '<div class="gp-cal-l' + (k === kIci ? " ici" : "") + (k < kAuj && !apercuSaison() ? " passe" : "") + '"><span class="mo">' + esc(moisCourt(k).replace(/\.$/, "")) + "</span>" + (window.Piste ? Piste.vignette(ci) : "") +
      "<span><b>" + g.drap + " " + esc(g.ville) + (spe && spe.ico !== g.drap ? " " + spe.ico : "") + "</b><small>" + esc(g.gp) + (spe ? " · " + esc(spe.nom) : pg ? " · " + pg.ico + " " + esc(pg.nom) : "") + "</small></span>" +
      '<span class="ap"></span></div>';
  }).join("");
  return '<details class="gp-calend" id="gp-calend"' + (ETAT.calOuvert === "1" ? " open" : "") + '><summary>📅 ' + (ch ? "Le circuit du tour de chauffe" : "Calendrier") + " <small>" + (ch ? "1 Grand Prix" : y >= 2028 ? "12 univers, un par mois" : "12 circuits, un par mois") + "</small></summary>" + lignes + "</details>";
}
/* ---------- Mes cartes ---------- */
let CARTE_CHOIX = null;
function kCartes(y) {
  if (!apercuSaison()) return kOuvertPour(y);
  const et = etapesGP(y); return GP_CIBLE || (et.slice(-1)[0].k ? cleMoins(et.slice(-1)[0].k, -1) : y * 100 + 1);
}
/** Texte d'une carte, avec l'indice et les améliorations du pilote */
function texteCarte(cd, up) {
  let t = cd.def.replace("l'indice", "le " + D.marche.indices[iRef()]);
  const a = Object.entries(AMELIOS).find(([, x]) => x.carte === cd.id);
  if (a && up && up[a[0]]) t += " " + a[1].ico + " " + a[1].nom + " niv. " + up[a[0]] + " : +" + up[a[0]] + ".";
  return t;
}
function htmlCartes(y) {
  const qui = moiPilote(); if (!qui || !D.personnes.some(p => p.nom === qui)) return "";
  const ap = apercuSaison(), src = ap ? ((cartesApercu()[y] || {})[qui] || {}) : Object.assign({}, (((D.cartes || {})[y] || {})[qui]) || {}, (mesCartes()[y] || {}));
  const joues = {}; Object.entries(src).forEach(([k, c]) => { [basePosee(c), bonusPosee(c)].forEach(id => { if (id) (joues[id] = joues[id] || []).push(+k); }); });
  const utilisees = {}; Object.entries(joues).forEach(([id, ks]) => { utilisees[id] = Math.max(...ks); });
  const kOuvert = kCartes(y), j = jeuDe(qui, y), up = kOuvert ? amelioAu(y, qui, kOuvert, j.niv) : { m: 0, a: 0, p: 0 };
  const dejaMois = kOuvert ? basePosee(src[kOuvert]) : null, dejaBonus = kOuvert ? bonusPosee(src[kOuvert]) : null;
  const verrou = !!kOuvert && devoile5(y, kOuvert, "cartes");   // 🔒 Théo, 17/12/2026 : tout le monde a joué → dévoilé et verrouillé   // Théo, 26/11 : carte du mois + carte bonus en plus
  const pioche = regleVisible("pioche") ? j.pioche.map(z => Object.assign({ tire: z.k }, carteDef(z.c))) : [];
  const main = CARTES.concat(pioche);
  const tuile = cd => {
    // base : rejouable, sauf le mois qui suit ; bonus : une seule fois
    const ks = joues[cd.id] || [], ici = !!kOuvert && ks.includes(kOuvert), kPrec = kOuvert ? cleMoins(kOuvert, 1) : null;
    const k = cd.bonus ? utilisees[cd.id] : (ici ? kOuvert : kPrec && ks.includes(kPrec) ? kPrec : undefined), jouee = k !== undefined, aug = Object.entries(AMELIOS).find(([, x]) => x.carte === cd.id), n = aug ? up[aug[0]] : 0;
    const pgO = kOuvert ? piegeMois(y, kOuvert) || {} : {}, interdite = !!kOuvert && regleVisible("pieges") && (cd.id === "turbo" && pgO.id === "chaleur" || cd.id === "pari" && pgO.id === "sirenes");   // V16.55 : Pari interdit sous le chant des Sirènes
    if (interdite) return '<button type="button" class="carte jouee" disabled data-carte="' + cd.id + '"><span class="c-ico">' + icoOu(cd.id, cd.ico) + "</span><b>" + esc(cd.nom) + "</b><small>" + esc(cd.court) + "</small><em>" + (cd.id === "pari" ? "🧜 interdite (Sirènes)" : "🌡️ interdite (Surchauffe)") + "</em></button>";
    // v16.95 : Aspiration grisée quand il n'y a pas encore de classement (tour de chauffe, janvier)
    if (cd.bonus && kOuvert && dejaBonus && dejaBonus !== cd.id && !jouee) return '<button type="button" class="carte bonus jouee" disabled data-carte="' + cd.id + '"><span class="c-ico">' + icoOu(cd.id, cd.ico) + "</span><b>" + esc(cd.nom) + "</b><small>" + esc(cd.court) + "</small><em>une bonus par mois</em></button>";
    if (cd.id === "aspiration" && kOuvert && (kOuvert === CHAUFFE_K || kOuvert % 100 === 1)) return '<button type="button" class="carte jouee" disabled data-carte="aspiration"><span class="c-ico">' + icoOu(cd.id, cd.ico) + "</span><b>" + esc(cd.nom) + "</b><small>" + esc(cd.court) + "</small><em>⏳ s'active en février</em></button>";
    return '<button type="button" class="carte' + (cd.bonus ? " bonus" : "") + (jouee && !ici ? " jouee" : "") + (ici ? " posee" : "") + (CARTE_CHOIX === cd.id ? " choix" : "") + '" data-carte="' + cd.id + '"' + (jouee && !ici || !kOuvert || verrou ? " disabled" : "") + ">" +
      '<span class="c-ico">' + icoOu(cd.id, cd.ico) + "</span><b>" + esc(cd.nom) + "</b><small>" + esc(cd.court) + "</small>" + (n ? '<span class="c-up">+' + n + "</span>" : "") +
      (jouee ? "<em>" + (ici ? "posée" : cd.bonus ? "jouée · " + esc(moisCourt(k)) : "repos · jouée en " + esc(moisCourt(k))) + "</em>" : cd.tire ? "<em>🎴 " + esc(moisCourt(cd.tire)) + "</em>" : "") + "</button>";
  };
  let action = "";
  const cd = CARTE_CHOIX ? carteDef(CARTE_CHOIX) : null;
  if (cd && kOuvert) {
    const rivaux = D.personnes.map(p => p.nom).filter(n => n !== qui);
    action = '<div class="c-action"><p><b>' + cd.ico + " " + esc(cd.nom) + "</b>" + (cd.bonus ? " <small>(carte bonus, en plus de ta carte du mois)</small>" : "") + " · " + esc(texteCarte(cd, up)) + "</p>" +
      (cd.cible ? '<div class="chips" role="group" aria-label="Rival">' + rivaux.map(n => '<button class="chip" type="button" data-rival="' + esc(n) + '" aria-pressed="' + (GP_RIVAL === n) + '">' + esc(n) + "</button>").join("") + "</div>" : "") +
      '<div class="btn-row"><button class="btn acc" type="button" id="c-poser"' + (cd.cible && !GP_RIVAL ? " disabled" : "") + ">" + (cd.bonus ? "Poser en plus" : "Poser face cachée") + " sur " + esc(moisLong(kOuvert)) + '</button><button class="lien" type="button" id="c-annuler">Annuler</button></div></div>';
  } else if (dejaMois || dejaBonus) {
    const dc = dejaMois ? carteDef(dejaMois) : null, db = dejaBonus ? carteDef(dejaBonus) : null, aBonus = pioche.some(c => !joues[c.id]);
    action = '<div class="c-action">' + (dc ? "<p>" + dc.ico + " <b>" + esc(dc.nom) + "</b> posée face cachée sur " + esc(moisLong(kOuvert)) + (src[kOuvert].cible ? " contre " + esc(src[kOuvert].cible) : "") + ". Révélée le 1<sup>er</sup> " + esc(moisLong(kOuvert).replace(/ \d{4}$/, "")) + '.</p><button class="lien" type="button" id="c-reprendre">Reprendre ma carte</button>' : "<p>🃏 Ta carte du mois n'est pas encore posée.</p>") +
      (db ? "<p>+ " + db.ico + " <b>" + esc(db.nom) + "</b> : ta carte bonus, posée en plus, face cachée.</p>" + '<button class="lien" type="button" id="c-reprendre-b">Reprendre ma carte bonus</button>' : dc && aBonus ? "<p><small>+ Tu peux aussi poser ta carte bonus, en plus.</small></p>" : "") + "</div>";
  }
  if (verrou) action = "";   // 🔒 tuiles grisées ; la phrase « Tout le monde a joué : plus de changement » est en haut du Stand (relecture joueur, 17/12)
  const kPr = kOuvert ? cleMoins(kOuvert, 1) : null;
  const reste = CARTES.filter(c => !(kPr && (joues[c.id] || []).includes(kPr))).length + pioche.filter(c => !joues[c.id]).length, aVenir = j.deck.length - j.i;
  const pf = prochaineFenetre();
  const fermeture = !kOuvert ? '<p class="c-ferme">🔒 ' + (estChauffe(y) && Date.now() < CHAUFFE_OUVRE ? "Les cartes du tour de chauffe s'ouvrent samedi 21 novembre à 9 h." : estChauffe(y) ? "Les cartes du tour de chauffe se posaient jusqu'au 30 novembre. Celles de janvier se posent dans l'onglet Saison 1, du 20 au 31 décembre." + (moisCarteOuvert() === (SAISON.premiere * 100 + 1) ? ' <button class="lien" type="button" data-saison="' + SAISON.premiere + '">Poser ma carte de janvier ›</button>' : "") : moisCarteOuvert() ? "La fenêtre ouverte concerne une autre saison : change d'onglet en haut." : "Fenêtre fermée. Prochaine ouverture le " + esc(pf.du) + ", pour " + esc(moisLong(pf.k)) + ".") + "</p>" : "";
  return '<div><h3 class="s-h3">Mes cartes <small>' + reste + " en main" + (regleVisible("pioche") && !basesSeules() ? " · " + aVenir + " dans la pioche" : "") + "</small></h3></div>" +
    // Théo, 26/11 : plus de paragraphe d'explication sous « Mes cartes » : le petit « ? » du titre ouvre la fiche « Les cartes » (reste seulement la note de l'aperçu admin)
    (ap ? '<p class="info">Aperçu : choisis le mois avec les puces ci-dessous ; rien n\'est envoyé.</p>' : "") +
    (ap ? '<div class="gp-mois">' + etapesGP(y).slice(1).map(x => '<button type="button" data-gpcible="' + x.k + '" aria-pressed="' + (x.k === kOuvert) + '">' + esc(moisCourt(x.k)) + "</button>").join("") + "</div>" : "") +
    '<div class="main-cartes">' + main.map(tuile).join("") + "</div>" + action + htmlProno(y, kOuvert) + (kOuvert === y * 100 + 1 ? htmlRival(y, kOuvert) : "");   // v24.85 (Théo, 01/01/2027) : ici seulement pour CHOISIR son rival ; ensuite l'affiche est tout en bas du Stand
}
/* ---------- Rappels : tant que ta carte du mois n'est pas posée, on te le dit partout ---------- */
function aujNum() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
/** Fenêtre ouverte et pas encore de carte posée : { k, y, j } ; sinon null */
function rappelCartes() {
  if (typeof D === "undefined" || !D || !D.personnes || apercuSaison() || !saisonVisible()) return null;
  const qui = moiPilote(); if (!qui || !D.personnes.some(p => p.nom === qui)) return null;
  const k = moisCarteOuvert(); if (!k) return null;
  const y = k === CHAUFFE_K ? SAISON.premiere - 1 : Math.floor(k / 100);
  if (kOuvertPour(y) !== k) return null;
  const c = carteDe(y, qui, k), sansCarte = !basePosee(c);
  // V15.1 : le rappel reste tant que la carte ET le pronostic (quand il compte) ne sont pas faits
  const pr = k !== CHAUFFE_K && regleVisible("prono") && regleActive("prono", k) ? pronoDe(y, qui, k) : true, sansProno = !pr;
  if (!sansCarte && !sansProno) return null;
  return { k, y, j: joursRestants(k), carte: sansCarte, prono: sansProno };
}
const VUES_RAPPEL = ["v-classement", "v-mois", "v-moi"];
function allerAuStand() {
  const r = rappelCartes(); if (r) choisirSaison(r.y);
  ETAT.podium = "stand"; garder();
  if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees");
}
/* v24.09 (Théo, 17/12/2026) : tous les rappels du haut de l'accueil (carte et pronostic, portrait, case de l'Avent) vivent dans UN seul bloc « 📌 À faire »,
   une ligne par rappel ; le bloc disparaît quand il n'y a plus rien à faire. */
function zoneAFaire(vue, creer) {
  let z = vue.querySelector(":scope > .afaire");
  if (!z && creer) { vue.insertAdjacentHTML("afterbegin", '<div class="afaire" role="status"><div class="af-t"></div></div>'); z = vue.querySelector(":scope > .afaire"); }
  return z;
}
function majZoneAFaire(vue) {
  const z = zoneAFaire(vue, false); if (!z) return;
  const n = z.querySelectorAll(":scope > .rappel, :scope > .av-rappel").length;
  if (!n) { z.remove(); return; }
  const t = z.querySelector(":scope > .af-t"), h = "📌 À faire" + (n > 1 ? " · " + n : ""); if (t && t.textContent !== h) t.textContent = h;
}
/* v20.2 (Théo) : petite ligne « Fais ton portrait » sous le rappel de carte, dans tous les onglets, tant que le joueur n'a pas de portrait */
function assurerRappelPortrait(vue) {
  try {
    const ici = vue.querySelector(":scope .afaire > .rappel-portrait");
    const qui = typeof quiEcurie === "function" ? quiEcurie() : null, eq = qui && D && D.ecurie && D.ecurie[qui] && D.ecurie[qui].equip || {};
    const voir = qui && !podiumCache() && !eq.tete && SOURCE === "api";
    if (!voir) { if (ici) ici.remove(); majZoneAFaire(vue); return; }
    if (ici) { majZoneAFaire(vue); return; }
    const html = '<button type="button" class="rappel rp-court rappel-portrait"><span class="rp-i">👤</span><span class="rp-t"><b>Fais ton portrait</b> · choisis ta tête</span><span class="rp-f" aria-hidden="true">›</span></button>';
    zoneAFaire(vue, true).insertAdjacentHTML("beforeend", html);
    vue.querySelector(".afaire > .rappel-portrait").addEventListener("click", () => { if (typeof ouvrirPortrait === "function") ouvrirPortrait(); });
    majZoneAFaire(vue);
  } catch (e) { }
}
/* v24.11 (Théo, 18/12/2026) : « sinon on ne le sait pas » → le vote du jeu de Noël préféré (25 → 31/12) est aussi une ligne du bloc « À faire », tant qu'on n'a pas voté */
function assurerRappelVote(vue) {
  try {
    const ici = vue.querySelector(":scope .afaire > .rappel-vote");
    const du = typeof vnAFaire === "function" && !podiumCache() && SOURCE === "api" && vnAFaire();
    if (typeof vnPhase === "function" && vnPhase() === "vote" && !VNS.srv && typeof vnCharger === "function") vnCharger().then(() => { if (VNS.srv) majRappels(); });   // le vote donné depuis un autre appareil : on le sait dès que le serveur répond
    if (!du) { if (ici) ici.remove(); majZoneAFaire(vue); return; }
    if (ici) { majZoneAFaire(vue); return; }
    zoneAFaire(vue, true).querySelector(":scope > .af-t").insertAdjacentHTML("afterend", '<button type="button" class="rappel rp-court urgent rappel-vote"><span class="rp-i">🗳️</span><span class="rp-t"><b>Vote pour ton jeu de Noël préféré</b> · jusqu\'au 31/12</span><span class="rp-f" aria-hidden="true">›</span></button>');
    vue.querySelector(".afaire > .rappel-vote").addEventListener("click", () => { if (typeof ouvrirVoteNoel === "function") ouvrirVoteNoel(); });
    majZoneAFaire(vue);
  } catch (e) { }
}
function assurerRappel(vue) {
  if (!vue || !VUES_RAPPEL.includes(vue.id)) return;
  setTimeout(() => assurerRappelPortrait(vue), 0);
  setTimeout(() => assurerRappelVote(vue), 0);
  if (podiumCache()) { const ici0 = vue.querySelector(":scope .afaire > .rappel:not(.rappel-portrait):not(.rappel-vote)"); if (ici0) ici0.remove(); majZoneAFaire(vue); return; }
  const r = rappelCartes(), masque = false;   // V15.1 : plus de « rappelle-moi demain » : le rappel reste tant que ce n'est pas fait
  const ici = vue.querySelector(":scope .afaire > .rappel:not(.rappel-portrait):not(.rappel-vote)");
  if (!r || masque) { if (ici) ici.remove(); majZoneAFaire(vue); return; }
  const cle = r.k + "-" + r.j; if (ici && ici.dataset.cle === cle) { majZoneAFaire(vue); return; }
  if (ici) ici.remove();
  // v19.9 (Théo) : rappel réduit à une seule ligne compacte, toute la ligne mène au Stand
  zoneAFaire(vue, true).querySelector(":scope > .af-t").insertAdjacentHTML("afterend", '<button type="button" class="rappel rp-court' + (r.j <= 1 ? " urgent" : "") + '" data-cle="' + cle + '" role="status"><span class="rp-i">🃏</span><span class="rp-t"><b>' + (r.carte && r.prono ? "Carte et pronostic" : r.carte ? "Ta carte" : "Ton pronostic") + " " + esc(deMois(moisLong(r.k))) + "</b> · " +
    (r.j <= 1 ? "dernier jour" : r.j + " j restants") + '</span><span class="rp-f" aria-hidden="true">›</span></button>');
  const el = vue.querySelector(":scope .afaire > .rappel:not(.rappel-portrait):not(.rappel-vote)");
  el.addEventListener("click", allerAuStand); majZoneAFaire(vue);
  const x = el.querySelector(".rp-x"); if (x) x.addEventListener("click", () => { stock.set("versus.rappelMasque", String(aujNum())); majRappels(); toast("D'accord, je te le rappelle demain."); });
}
/** V15.1 : avant l'annonce du 21 novembre 2026, rien du Podium dans les onglets Classement, Mois et Moi (pas de spoil) ; l'onglet Podium garde son teaser */
function podiumCache() { return Date.now() < CHAUFFE_OUVRE && !apercuSaison(); }   // v17.90 : à l'heure d'ouverture (9 h), plus seulement au jour   // l'admin en « Tout afficher » voit tout
/** Bandeaux de toutes les vues + pastille sur l'onglet Podium */
function majRappels() {
  VUES_RAPPEL.forEach(id => assurerRappel(document.getElementById(id)));
  if (typeof majBandeauReleve === "function") majBandeauReleve();
  if (typeof majBadgeValider === "function") try { majBadgeValider(); } catch (e) { }
  if (typeof sigCorriges === "function") setTimeout(() => { try { sigCorriges(); } catch (e) { } }, 1500);   // ✅ ton souci signalé est corrigé (js/signaler.js)   // 🔴 à valider aujourd'hui (admin, js/admin-echeancier.js)   // 📋 ton relevé du mois, corrigeable (js/7-bilan.js)
  { const vt = document.getElementById("v-trophees"); if (vt) setTimeout(() => assurerRappelPortrait(vt), 0); }   // v20.2 : aussi dans le Podium
  const t = document.querySelector('.onglet[data-vue="trophees"]'); if (!t) return;
  let p = t.querySelector(".pastille-nav"); const r = rappelCartes();
  if (r && !p) t.insertAdjacentHTML("beforeend", '<i class="pastille-nav" aria-label="Carte à poser"></i>'); else if (!r && p) p.remove();
}
/* ---------- Révélation : le jour où les cartes se retournent, une fois ---------- */
function revelationAVoir() {
  if (typeof D === "undefined" || !D || apercuSaison() || !saisonVisible()) return null;
  const d = new Date(), kc = d.getFullYear() * 100 + d.getMonth() + 1;
  if (d.getDate() < jourLimite(kc) || +(stock.get("versus.revele") || 0) >= kc) return null;
  const y = kc === CHAUFFE_K ? SAISON.premiere - 1 : Math.floor(kc / 100);
  const l = D.personnes.map(p => ({ nom: p.nom, c: carteDe(y, p.nom, kc), d: regleActive("duels", kc) ? duelDe(y, p.nom, kc) : null })).filter(x => x.c && (x.c.c || x.c.b) && !x.c.cache || x.d && x.d.cible && !x.d.cache);
  return l.length ? { k: kc, y, l } : null;
}
function ouvrirRevelation(r) {
  stock.set("versus.revele", String(r.k));
  const o = document.createElement("div"); o.className = "revel"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = '<div class="rv-c"><span class="tuto-k">Révélation · ' + esc(moisLong(r.k)) + "</span><h3>Les cartes sont retournées</h3>" +
    '<div class="rv-l">' + r.l.map((x, i) => { const id = basePosee(x.c) || bonusPosee(x.c), cd = id ? carteDef(id) : null, cb = basePosee(x.c) && bonusPosee(x.c) ? carteDef(bonusPosee(x.c)) : null;   // Théo, 26/11 : la carte bonus, jouée en plus, s'annonce sous le nom
      return '<div class="rv-p" style="--i:' + i + '">' + avatar(x.nom) + '<div class="rv-n"><b>' + esc(x.nom) + "</b>" + (cb ? "<small>+ " + cb.ico + " " + esc(cb.nom) + " (carte bonus)</small>" : "") + (x.d && x.d.cible ? "<small>⚔️ défie " + esc(x.d.cible) + "</small>" : "") + "</div>" +
        '<div class="rv-carte' + (cd && cd.bonus ? " bonus" : "") + '"><div class="rv-in"><div class="rv-dos">🂠</div><div class="rv-face">' + (cd ? "<span>" + cd.ico + "</span><b>" + esc(cd.nom) + "</b>" + (x.c.cible ? "<small>→ " + esc(x.c.cible) + "</small>" : "") : "<b>Pas de carte</b>") + "</div></div></div></div>"; }).join("") + "</div>" +
    (() => { const moi = moiPilote(), p = r.l.filter(x => x.c && x.c.c === "pari" && x.c.cible === moi).map(x => x.nom); return p.length ? '<p class="duel-recu">🎲 ' + p.map(esc).join(" et ") + " te défi" + (p.length > 1 ? "ent" : "e") + " avec un Pari : " + (p.length > 1 ? "devant l'un d'eux → il perd 1 pt ; derrière → il gagne 2 pts" : "tu finis devant lui → il perd 1 pt ; derrière → il gagne 2 pts") + ".</p>" : ""; })() +
    "<p>Les effets se calculent à la fin du mois, quand tous les relevés sont saisis.</p>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-rv="fermer">Fermer</button><button class="btn acc" type="button" data-rv="course">Voir la course 🏁</button></div></div>';
  document.body.appendChild(o);
  // V15.5 : quand la dernière carte est retournée, une gerbe d'étoiles
  const finFlip = (r.l.length - 1) * 700 + 450 + 700; let fini = false;
  setTimeout(() => { if (!fini && o.isConnected && typeof confettis === "function") confettis("etoiles"); }, finFlip);
  const fermer = () => { fini = true; o.remove(); setTimeout(() => { if (typeof verifierRevelation === "function") verifierRevelation(); }, 400); };   // révélation le 1er (Théo, 26/11) : le même jour que les nouvelles règles du 1/1 et l'affichette du mois, qui suivent
  // V15.9 : un tapotement à côté ne coupe plus la révélation ; il ne ferme qu'une fois toutes les cartes retournées (« Fermer » marche toujours)
  const t0 = Date.now(); o.addEventListener("click", e => { if (e.target === o && Date.now() - t0 > finFlip + 600) fermer(); });
  o.querySelector('[data-rv="fermer"]').addEventListener("click", fermer);
  o.querySelector('[data-rv="course"]').addEventListener("click", () => { fermer(); allerVoirCourse(r.y); });   // (05/12) par 🏁 Bourse, jamais 🎮 Jeux
}
function verifierRevelation() {
  if (typeof f1Actif === "function" && f1Actif()) { const dv = devoileAVoir(); if (dv) f1Inscrire("devoile-" + dv.k + (dv.c ? "c" : "") + (dv.p ? "p" : ""), 46, () => { const w = devoileAVoir(); return w ? ouvrirDevoile(w) : false; }); f1Calculer(); return; }   // 🔓 17/12/2026   // 📬 2027 : la file du 1er (js/26-file-du-1er.js) ; les cartes révélées restent dans le Podium
  if (document.querySelector(".tuto, .revel, .regles")) return;
  if (typeof roiNoelAttendu === "function" && roiNoelAttendu() && (verifierRevelation.n = (verifierRevelation.n || 0) + 1) < 10) { setTimeout(verifierRevelation, 1500); return; }   // au 10e essai (~15 s), la suite passe quand même (relecture du 16/12)   // 👑 25-31/12/2026 : la cérémonie du Roi de Noël passe d'abord (js/43-roi-noel.js)
  const r = revelationAVoir(); if (r) { ouvrirRevelation(r); return; }
  const dv = devoileAVoir(); if (dv) { ouvrirDevoile(dv); return; }   // 🔓 Théo, 17/12/2026 : tout le monde a joué (avant 2027 ; ensuite par la file, ci-dessus)
  const n = nouveautesAVoir(); if (n.length && stock.get("versus.tuto1") && ouvrirNouveautes(n)) return;
  const c = typeof piegeDuMoisAVoir === "function" ? piegeDuMoisAVoir() : null; if (c) ouvrirPiegeDuMois(c);   // v20.62 : l'affichette du mois, puis le mini-jeu
}
/* ---------- Stand : tout ce qu'on joue (cartes, duel, atelier) ---------- */
function joursRestants(k) {
  const fin = new Date(Math.floor(k / 100), k % 100 - 1, jourLimite(k) - 1, 23, 59, 59);
  return Math.max(0, Math.ceil((fin - new Date()) / 864e5));
}
/** Théo, 26/11 : une carte bonus piochée avant le mois k et pas encore jouée cette saison (à poser en plus de la carte du mois) ? */
function bonusDispo(y, qui, k) {
  try { const j = jeuDe(qui, y), src = apercuSaison() ? ((cartesApercu()[y] || {})[qui] || {}) : Object.assign({}, (((D.cartes || {})[y] || {})[qui]) || {}, (mesCartes()[y] || {})), joues = Object.keys(src).filter(m => +m !== k).map(m => bonusPosee(src[m]));
    return j.pioche.some(z => z.k < k && !joues.includes(z.c)); } catch (e) { return false; }
}
/** dernier jour de la fenêtre du mois k, en court : « 31/12 » (Théo, 12/12/2026 : la fenêtre tient sur une ligne) */
function finFenetreCourt(k) { const d = new Date(Math.floor(k / 100), k % 100 - 1, 0, 12); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); }
let ST_FEN_OUVERT = false;   // la ligne de la fenêtre dépliée (qui a posé) : le temps de la visite
/* lot68 (Théo, 21/11) : pendant la fenêtre, qui a déjà posé sa carte du mois k — jamais laquelle (dos de carte ou « en attente ») ;
   disparaît avec la fenêtre (révélation le 1er du mois). On ne lit que « posée ou pas » : ni l'id ni la cible ne sortent d'ici. */
/** v20.12 (Théo) : « 2/4 » sur l'onglet Stand pendant la fenêtre des cartes (combien ont posé, jamais laquelle) */
function compteCartesTab(y) {
  try { const k = kCartes(y); if (!k || apercuSaison() || !D || !D.personnes || D.personnes.length < 2) return "";
    const n = D.personnes.filter(p => { const c = carteDe(y, p.nom, k); return !!(c && (basePosee(c) || c.cache && !c.c && !c.b)); }   /* une carte connue qui n'est pas une carte du mois ne compte pas */).length;
    return ' <small class="pod-cc" aria-label="' + n + " carte" + (n > 1 ? "s" : "") + " posée" + (n > 1 ? "s" : "") + " sur " + D.personnes.length + '">' + n + "/" + D.personnes.length + "</small>"; } catch (e) { return ""; }
}
/** v22.37 (Théo, 08/12) · le pronostic du mois k compte-t-il (règle annoncée et active, hors tour de chauffe) ? */
function pronoCompte(k) { return !!k && k !== CHAUFFE_K && regleVisible("prono") && regleActive("prono", k); }
/** v22.37 · le pronostic de nom pour le mois k est-il complet (vainqueur, +1 %, et la pole quand elle compte) ?
    Avant la révélation, pour les autres, le serveur ne donne qu'un oui/non (« fait ») : jamais le contenu. */
function pronoFait(y, nom, k) {
  const pr = pronoDe(y, nom, k); if (!pr) return false;
  if (pr.cache) return pr.fait === undefined ? true : !!pr.fait;   // ancien serveur (sans « fait ») : un pronostic enregistré compte
  return !!(pr.v && pr.i && (!regleActive("pole", k) || typeof pr.p === "number" && isFinite(pr.p)));
}
/** une ligne du bandeau : titre, n/total, les avatars ✓/… (qui l'a fait, jamais quoi) */
function lignePeloton(cls, titre, l, qui, bulle) {
  const n = l.filter(x => x.ok).length;
  return '<div class="st-pel' + cls + '"><span class="st-pel-t">' + titre(n === l.length) + " <b>" + n + "/" + l.length + "</b></span>" +
    '<div class="st-pel-l">' + l.map(x => '<span class="st-pel-p' + (x.ok ? " ok" : "") + (x.nom === qui ? " ici" : "") + '" data-bdg="' + esc(bulle(x)) + '">' +
      avatar(x.nom) + '<i class="st-pel-c" aria-hidden="true">' + (x.ok ? "✓" : "…") + "</i><small>" + esc(x.nom) + "</small></span>").join("") + "</div></div>";
}
function htmlPeloton(y, k, qui) {
  if (!k || !D || !D.personnes || D.personnes.length < 2) return "";
  const mo = moisLong(k).replace(/ \d{4}$/, "");
  const l = D.personnes.map(p => { const c = carteDe(y, p.nom, k); return { nom: p.nom, ok: !!(c && (basePosee(c) || c.cache && !c.c && !c.b)) }; });   // la carte du mois (une carte bonus seule ne compte pas)
  const dvC = devoile5(y, k, "cartes"), dvP = devoile5(y, k, "pronos");   // 🔓 Théo, 17/12/2026
  const cartes = lignePeloton("", tout => dvC ? "🃏 Cartes dévoilées" : tout ? "Tout le monde a posé sa carte" : "Cartes posées", l, qui,
    x => x.nom + (x.ok ? " : carte posée, face cachée jusqu'à la révélation du 1er " + mo + "." : " : pas encore de carte."));
  if (!pronoCompte(k)) return cartes;
  // v22.37 (Théo, 08/12) : 2e ligne, le pronostic (avec la pole quand elle compte) : ✓ seulement s'il est complet
  const avecPole = regleActive("pole", k), lp = D.personnes.map(p => ({ nom: p.nom, ok: pronoFait(y, p.nom, k) }));
  return cartes + lignePeloton(" st-pel-pr", tout => dvP ? "🔮 Pronostics dévoilés" : tout ? "🔮 Tout le monde a fait son pronostic" : "🔮 Pronostics faits", lp, qui,
    x => x.nom + (x.ok ? " : pronostic fait" + (avecPole ? " (avec la pole)" : "") + ", secret jusqu'à la révélation du 1er " + mo + "."
      : x.nom === qui && pronoDe(y, qui, k) ? " : pronostic pas complet" + (avecPole ? " (vainqueur, +1 % et pole)" : " (vainqueur et +1 %)") + "." : " : pas encore de pronostic."));
}
/* v21.31 (Théo, 01/12) · « on oublie qui a posé quoi » : dans le Stand, les cartes du mois EN COURS de chaque pilote, une fois révélées (le 1er) */
/* v21.31 · Stand : les cartes révélées ce mois, pour chacun. v21.33 (Théo, 01/12) : en une rangée compacte de tuiles, SOUS « Mes cartes »,
   et l'historique de la saison juste en dessous (replié : un tableau mois × pilote avec l'icône de chaque carte) */
function tuileCarteMois(y, nom, k) {
  const c = carteDe(y, nom, k), du = regleActive("duels", k) ? duelDe(y, nom, k) : null, b = c && !c.cache ? basePosee(c) : null, bo = c && !c.cache ? bonusPosee(c) : null, cd = b ? carteDef(b) : null, cb = bo ? carteDef(bo) : null;
  // v22.37 (Théo, 08/12) : le pronostic, seulement une fois révélé (le serveur le rend public le 1er du mois ; avant, « cache »)
  const pr0 = pronoCompte(k) && aujNum() >= k * 100 + jourLimite(k) ? pronoDe(y, nom, k) : null, pr = pr0 && !pr0.cache && (pr0.v || pr0.i || typeof pr0.p === "number") ? pr0 : null;
  return { cd, cb, pr, cible: c && !c.cache ? c.cible : null, duel: du && du.cible && !du.cache ? du.cible : null, vu: !!(c && (c.c || c.b) && !c.cache) };
}
/** v22.37 · le pronostic révélé d'un pilote, en court : 🔮 vainqueur · 📈/📉 · 🅿️ chiffre */
function textePronoCourt(pr) {
  return ["🔮 " + (pr.v || "—"), pr.i ? (pr.i === "h" ? "📈 +1 % oui" : "📉 +1 % non") : "", typeof pr.p === "number" ? "🅿️ " + (pr.p > 0 ? "+" : pr.p < 0 ? "−" : "") + String(Math.abs(pr.p)).replace(".", ",") + " %" : ""].filter(Boolean);
}
function textePronoLong(nom, pr, pts) {
  return nom + " : " + (pr.v ? "vainqueur " + pr.v : "pas de vainqueur") + (pr.i ? ", S&P " + (pr.i === "h" ? "plus de +1 %" : "pas plus de +1 %") : "") + (typeof pr.p === "number" ? ", pole " + (pr.p > 0 ? "+" : "") + String(pr.p).replace(".", ",") + " %" : "") + (pts !== null && pts !== undefined ? " → " + (pts < 0 ? "−" + -pts : "+" + pts) + (Math.abs(pts) > 1 ? " points" : " point") : "") + ".";
}
/** v22.37 · points du pronostic de nom au mois k, une fois le mois fini (null sinon) */
function ptsPronoMois(y, nom, k) {
  try { const m = championnat(y).mois.find(z => z.k === k), x = m && m.l.find(z => z.nom === nom); return x && x.prono ? x.prono.pts : null; } catch (e) { return null; }
}
function htmlCartesDuMois(y) {
  try {
    const d = new Date(), kc = d.getFullYear() * 100 + d.getMonth() + 1, yk = kc === CHAUFFE_K ? SAISON.premiere - 1 : Math.floor(kc / 100);
    if (yk !== y || d.getDate() < jourLimite(kc) || apercuSaison()) return "";
    const noms = D.personnes.map(p => p.nom), l = noms.map(n => Object.assign({ nom: n }, tuileCarteMois(y, n, kc)));
    if (!l.some(x => x.vu || x.pr)) return "";
    const ini = n => esc(String(n).slice(0, 3));
    // v22.38 (Théo, 08/12) : dès qu'un pronostic est révélé, une ligne par pilote (sa carte, puis son pronostic) : lisible même à 360 px
    if (l.some(x => x.pr)) return htmlCartesProno(y, kc, l, noms, ini);
    const tuiles = '<ul class="cm-g">' + l.map(x => "<li>" + avatar(x.nom) + '<b class="cm-n">' + esc(x.nom) + "</b>" +
      (x.cd ? '<span class="cm-ico" aria-hidden="true">' + x.cd.ico + '</span><span class="cm-nc">' + esc(x.cd.nom) + (x.cible ? "<small>→ " + esc(x.cible) + "</small>" : "") + "</span>" : '<span class="cm-vide">—</span>') +
      (x.cb ? '<span class="cm-plus">+ ' + x.cb.ico + " " + esc(x.cb.nom) + "</span>" : "") + (x.duel ? '<span class="cm-plus">⚔️ ' + esc(x.duel) + "</span>" : "") +
      "</li>").join("") + "</ul>";
    return '<div class="cm-bloc"><h3 class="s-h3">Cartes ' + esc(deMois(moisLong(kc))) + " <small>posées par chacun</small></h3>" + tuiles + htmlHistCartes(y, kc, noms, ini) + "</div>";
  } catch (e) { return ""; }
}
/** v24.85 (Théo, 01/01/2027 : maquette B « par question », « en plus compact ») · cartes ET pronostics du mois kc : pour chaque question, les réponses et les têtes de ceux qui la
 *  donnent, juste à côté ; gagnant et S&P sur la même ligne, puis les chiffres (avec les prénoms : la légende des têtes), puis les cartes. Avant : une ligne par pilote (v22.38) */
function htmlCartesProno(y, kc, l, noms, ini) {
  // v24.88 (Théo, 01/01/2027, « Oui vas y ») : contour vert = bon pour l'instant. Seulement ce qui dépend du S&P (public) ; jamais « Qui gagne le mois ? » : les résultats de chacun restent cachés jusqu'à la course
  const sp = spMoisEnCours(kc), dP = sp === null ? null : Math.min(...l.filter(x => x.pr && typeof x.pr.p === "number").map(x => Math.abs(x.pr.p / 100 - sp)));
  // v24.88 (Théo, 01/01/2027 : « ça évite de zoomer ») : toucher une tête dit qui c'est (brancherTetes)
  const tetes = (ns, bon) => '<span class="cq-ts" role="group" aria-label="' + esc(ns.join(", ")) + '">' + ns.map(n => '<button type="button" class="cq-te' + (bon ? " cq-bon" : "") + '" data-tete="' + esc(n) + '" aria-label="' + esc(n) + (bon ? ", bon pour l'instant" : "") + '">' + avatar(n) + "</button>").join("") + "</span>";
  const groupes = (L, cle) => { const m = new Map(); L.forEach(x => { const c = cle(x); if (!m.has(c)) m.set(c, []); m.get(c).push(x.nom); }); return [...m].sort((a, b) => b[1].length - a[1].length); };
  const lignes = (g, bon) => '<ul class="cq-r">' + g.map(([c, ns]) => "<li><span>" + c + "</span>" + tetes(ns, !!bon && bon(c)) + "</li>").join("") + "</ul>", bloc = (cls, titre, h) => '<div class="cq-q ' + cls + '"><b class="cq-t">' + titre + "</b>" + h + "</div>";
  const P = l.filter(x => x.pr), V = P.filter(x => x.pr.v), I = P.filter(x => x.pr.i), N = P.filter(x => typeof x.pr.p === "number").sort((a, b) => b.pr.p - a.pr.p), sans = l.filter(x => !x.pr).map(x => x.nom);
  const nb = v => (v > 0 ? "+" : v < 0 ? "−" : "") + String(Math.abs(v)).replace(".", ",") + " %", vide = '<p class="cq-vide">personne</p>';
  const cartes = groupes(l, x => (x.cd ? x.cd.ico + " " + esc(x.cd.nom) + (x.cible ? " <small>→ " + esc(x.cible) + "</small>" : "") : '<i class="cq-vide">Pas de carte</i>') + (x.cb ? " <small>+ " + x.cb.ico + " " + esc(x.cb.nom) + "</small>" : "") + (x.duel ? " <small>⚔️ " + esc(x.duel) + "</small>" : ""));
  const h = '<div class="cq">' + bloc("", "🔮 Qui gagne le mois ?", V.length ? lignes(groupes(V, x => esc(x.pr.v))) : vide) +
    bloc("", "📈 S&amp;P à plus de +1 % ?", I.length ? lignes(groupes(I, x => x.pr.i === "h" ? '<b class="cq-oui">Oui</b>' : '<b class="cq-non">Non</b>'), c => sp !== null && /cq-oui/.test(c) === sp > 0.01) + (sp === null ? "" : '<p class="cq-now">Pour l\'instant : <b>' + esc(pct(sp)) + "</b></p>") : vide) +
    (N.length ? bloc("large", "🅿️ Son chiffre du mois", '<ul class="cq-p" style="--n:' + Math.max(N.length, 3) + '">' + N.map(x => { const bon = dP !== null && Math.abs(Math.abs(x.pr.p / 100 - sp) - dP) < 1e-9; return '<li><span class="cq-tp' + (bon ? " cq-bon" : "") + '"' + (bon ? ' role="img" aria-label="Le plus proche pour l\'instant"' : "") + ">" + avatar(x.nom) + "</span><small>" + esc(x.nom) + "</small><b>" + nb(x.pr.p) + "</b></li>"; }).join("") + "</ul>") : "") +
    bloc("large cq-c", "🃏 Les cartes posées", lignes(cartes)) + (sans.length ? '<p class="cq-vide large">Pas de pronostic : ' + esc(sans.join(", ")) + "</p>" : "") + "</div>";
  return '<div class="cm-bloc"><h3 class="s-h3">' + esc(moisLong(kc)) + " <small>cartes et pronostics de chacun</small></h3>" + h + htmlHistCartes(y, kc, noms, ini) + "</div>";
}
/** v24.88 · une petite bulle avec le prénom au-dessus de la tête touchée (les têtes se chevauchent : la plus proche du doigt) ; part seule, ou au toucher suivant */
function brancherTetes(v) {
  v.querySelectorAll(".cq").forEach(cq => { let fin = 0; const fermer = () => { clearTimeout(fin); const b = cq.querySelector(".cq-bulle"); if (b) b.remove(); };
    cq.addEventListener("click", e => {
      const ts = e.target.closest(".cq-ts"), avant = (cq.querySelector(".cq-bulle") || {}).cle; fermer(); if (!ts) return;
      const L = [...ts.querySelectorAll(".cq-te")], loin = b => { const r = b.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); };
      const te = e.detail ? L.sort((a, b) => loin(a) - loin(b))[0] : e.target.closest(".cq-te"); if (!te || te === avant) return;   // au clavier : pas de position du doigt
      const R = cq.getBoundingClientRect(), r = te.getBoundingClientRect(), b = document.createElement("span");
      b.className = "cq-bulle"; b.cle = te; b.setAttribute("role", "status"); b.textContent = te.dataset.tete + (te.classList.contains("cq-bon") ? " · ✓ pour l'instant" : ""); cq.appendChild(b);
      const w = b.offsetWidth / 2; b.style.left = Math.max(w, Math.min(R.width - w, r.left + r.width / 2 - R.left)) + "px"; b.style.top = r.top - R.top - 4 + "px";
      fin = setTimeout(fermer, 2500);
    }); });
}
/* ---------- 🔓 « Tout le monde a joué » (Théo, 17/12/2026) : cartes et pronostics dévoilés avant le 1er, puis les pronostics avec ✓ / ✗ une fois le mois compté ---------- */
/** le détail d'un pronostic compté : relu dans le calcul du championnat (m = le mois calculé), rien n'est recalculé : { v, i, p } = points de chaque question */
function detailProno(y, m, pr) {
  const b = baremeProno(y, m.k), gagnants = m.l.filter(z => z.rg === 1).map(z => z.nom), v = pr.v ? (gagnants.includes(pr.v) ? b.juste : b.faux) : 0, p = pr.pole || 0;
  return { v, i: pr.pts - v - p, p, gagnants };
}
/** une ligne par pilote : sa carte de pronostic retournée (🏆 · 📈/📉 · 🅿️), et ses points quand le mois est compté (m) */
function htmlPronosChacun(y, k, m) {
  const avecPole = regleActive("pole", k), l = D.personnes.map(p => { const x = m ? m.l.find(z => z.nom === p.nom) : null, pr = m ? x && x.prono : pronoDe(y, p.nom, k);
    return { nom: p.nom, pr: pr && !pr.cache && (pr.v || pr.i || typeof pr.p === "number") ? pr : null, d: m && x && x.prono ? detailProno(y, m, x.prono) : null }; });
  const pas = (t, n) => "<i" + (n === undefined ? "" : n > 0 ? ' class="ok"' : ' class="ko"') + ">" + t + (n === undefined ? "" : " " + (n > 0 ? "✓" : "✗")) + "</i>";
  const lignes = l.map(x => '<li class="pdv-l' + (x.nom === moiPilote() ? " ici" : "") + '">' + avatar(x.nom) + '<div class="pdv-d"><b class="pdv-n">' + esc(x.nom) + "</b>" +
    (x.pr ? '<span class="pdv-c" aria-label="' + esc(textePronoLong("Pronostic de " + x.nom, x.pr, x.d ? x.pr.pts : null)) + '">' + pas("🏆 " + esc(x.pr.v || "—"), x.d ? x.d.v : undefined) + pas(x.pr.i === "b" ? "📉 pas plus de +1 %" : x.pr.i === "h" ? "📈 plus de +1 %" : "📈 —", x.d ? x.d.i : undefined) +
      (avecPole ? pas("🅿️ " + (typeof x.pr.p === "number" ? txtPole(x.pr.p) : "—"), x.d ? x.d.p : undefined) : "") + "</span>" : '<span class="pdv-c pdv-sans">pas de pronostic</span>') + "</div>" +
    (x.d ? '<b class="pdv-pts' + (x.pr.pts > 0 ? " gagne" : "") + '">' + sgnPts(x.pr.pts) + "</b>" : "") + "</li>").join("");
  const mo = MOIS_L[k % 100 - 1];
  return '<div class="pdv"><h3 class="s-h3">🔮 Pronostics ' + esc(deMois(mo)) + " <small>" + (m ? "posés par chacun · points comptés" : "posés par chacun") + "</small></h3>" + '<ul class="pdv-ul">' + lignes + "</ul></div>";
}
/** pendant la fenêtre : les cartes et/ou les pronostics du mois k, si tout le monde a joué */
function htmlDevoile5(y, k) {
  try {
    let h = "";
    if (devoile5(y, k, "cartes")) { const l = D.personnes.map(p => Object.assign({ nom: p.nom }, tuileCarteMois(y, p.nom, k)));
      h += '<div class="cm-bloc"><h3 class="s-h3">Cartes ' + esc(deMois(MOIS_L[k % 100 - 1])) + ' <small>posées par chacun</small></h3><ul class="cm-g cm-g5">' + l.map(x => "<li>" + avatar(x.nom) + '<b class="cm-n">' + esc(x.nom) + "</b>" +
        (x.cd ? '<span class="cm-ico" aria-hidden="true">' + x.cd.ico + '</span><span class="cm-nc">' + esc(x.cd.nom) + (x.cible ? "<small>→ " + esc(x.cible) + "</small>" : "") + "</span>" : '<span class="cm-vide">—</span>') +
        (x.cb ? '<span class="cm-plus">+ ' + x.cb.ico + " " + esc(x.cb.nom) + "</span>" : "") + "</li>").join("") + "</ul></div>"; }
    if (devoile5(y, k, "pronos")) h += htmlPronosChacun(y, k, null);
    return h;
  } catch (e) { return ""; }
}
/** du 1er au 19 : les pronostics du mois qui vient d'être compté, avec ✓ / ✗ et les points de chacun */
function htmlPronosFinis(y) {
  try {
    if (apercuSaison() || kCartes(y)) return "";
    const d = new Date(), kv = cleMoins(d.getFullYear() * 100 + d.getMonth() + 1, 1);
    if (Math.floor(kv / 100) !== y || !pronoCompte(kv)) return "";
    const m = championnat(y).mois.find(z => z.k === kv); if (!m || !m.l.some(z => z.prono)) return "";
    const rid = typeof moisSousRideau === "function" ? moisSousRideau() : 0;   // 🏁 arbitre, 17/12 : course pas regardée → les choix seulement, ni ✓ / ✗ ni points
    return htmlPronosChacun(y, kv, rid && kv >= rid ? null : m);
  } catch (e) { return ""; }
}
/** l'annonce : une fois par mois et par sorte (cartes, pronostics), quand tout le monde a joué */
function devoileAVoir() {
  try {
    if (typeof D === "undefined" || !D || !D.personnes || apercuSaison() || !saisonVisible() || !moiPilote()) return null;
    const k = moisCarteOuvert(); if (!k) return null;
    const y = k === CHAUFFE_K ? SAISON.premiere - 1 : Math.floor(k / 100);
    const c = devoile5(y, k, "cartes") && !stock.get("versus.devoile.c." + k), p = devoile5(y, k, "pronos") && !stock.get("versus.devoile.p." + k);
    return c || p ? { k, y, c, p } : null;
  } catch (e) { return null; }
}
function ouvrirDevoile(r) {
  if (document.querySelector(".revel")) return false;
  if (r.c) stock.set("versus.devoile.c." + r.k, "1"); if (r.p) stock.set("versus.devoile.p." + r.k, "1");
  const mo = MOIS_L[r.k % 100 - 1], quoi = r.c && r.p ? "Cartes et pronostics dévoilés" : r.c ? "Les cartes sont dévoilées" : "Les pronostics sont dévoilés";
  const o = document.createElement("div"); o.className = "revel dv-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = '<div class="rv-c"><span class="tuto-k">Tout le monde a joué · ' + esc(moisLong(r.k)) + "</span><h3>" + quoi + "</h3>" +
    '<div class="rv-l">' + D.personnes.map((p, i) => { const c = r.c ? carteDe(r.y, p.nom, r.k) : null, cd = c && basePosee(c) ? carteDef(basePosee(c)) : null, pr = r.p ? pronoDe(r.y, p.nom, r.k) : null;
      return '<div class="rv-p" style="--i:' + i + '">' + avatar(p.nom) + '<div class="rv-n"><b>' + esc(p.nom) + "</b>" + (pr && !pr.cache ? '<small class="dv-pr">' + ["🏆 " + esc(pr.v || "—"), pr.i ? (pr.i === "h" ? "📈 plus de +1 %" : "📉 pas plus de +1 %") : "", typeof pr.p === "number" ? "🅿️ " + txtPole(pr.p) : ""].filter(Boolean).join(" · ") + "</small>" : "") + "</div>" +
        (cd ? '<div class="rv-carte"><div class="rv-in"><div class="rv-dos">🂠</div><div class="rv-face"><span>' + cd.ico + "</span><b>" + esc(cd.nom) + "</b>" + (c.cible ? "<small>→ " + esc(c.cible) + "</small>" : "") + "</div></div></div>" : "") + "</div>"; }).join("") + "</div>" +
    "<p>" + txtLesN(true) + " ont joué avant le 1<sup>er</sup> " + esc(mo) + " : tout est dévoilé et verrouillé, plus de changement. Les points se comptent à la fin du mois.</p>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-dv="fermer">Fermer</button><button class="btn acc" type="button" data-dv="stand">Voir au Stand</button></div></div>';
  document.body.appendChild(o);
  const fermer = () => { o.remove(); setTimeout(() => { if (typeof verifierRevelation === "function" && !(typeof f1Actif === "function" && f1Actif())) verifierRevelation(); }, 400); };
  o.querySelector('[data-dv="fermer"]').addEventListener("click", fermer);
  o.querySelector('[data-dv="stand"]').addEventListener("click", () => { fermer(); try { jxChoisir("bourse"); ETAT.podium = "stand"; garder(); if (typeof choisirSaison === "function") choisirSaison(r.y); allerA("trophees"); rendreTrophees(); } catch (e) { } });
  return true;
}
/** l'historique replié des mois déjà joués de la saison (cartes et, v22.37, points du pronostic) */
function htmlHistCartes(y, kc, noms, ini) {
    // l'historique : les mois déjà joués de la saison (avant le mois en cours), du plus récent au plus ancien
    const mois = []; for (let k = kc; ;) { k = k % 100 === 1 ? k - 89 : k - 1; const yy = k === CHAUFFE_K ? SAISON.premiere - 1 : Math.floor(k / 100); if (yy !== y || k < CHAUFFE_K) break; mois.push(k); }
    const lignes = mois.map(k => { const t = noms.map(n => tuileCarteMois(y, n, k)); if (!t.some(x => x.vu || x.pr)) return "";
      return "<tr><th>" + esc(moisCourt(k)) + "</th>" + t.map((x, j) => { const pts = x.pr ? ptsPronoMois(y, noms[j], k) : null;   // v22.37 : 🔮 et les points du pronostic, une fois le mois fini
        return "<td>" + (x.cd ? '<span title="' + esc(x.cd.nom) + (x.cible ? " → " + esc(x.cible) : "") + '">' + x.cd.ico + (x.cible ? "<small>" + ini(x.cible) + "</small>" : "") + "</span>" : "·") + (x.cb ? " " + x.cb.ico : "") +
          (x.pr ? '<b class="cm-pr-pts' + (pts > 0 ? " gagne" : "") + '" title="' + esc(textePronoLong(noms[j], x.pr, pts)) + '">🔮' + (pts === null ? "" : pts < 0 ? "−" + -pts : pts > 0 ? "+" + pts : "0") + "</b>" : "") + "</td>"; }).join("") + "</tr>"; }).join("");
    const hist = lignes ? '<details class="cm-hist"><summary>Historique de la saison</summary><div class="cm-hist-d"><table><thead><tr><th></th>' + noms.map(n => "<th>" + avatar(n) + "</th>").join("") + "</tr></thead><tbody>" + lignes + "</tbody></table></div></details>" : "";
    return hist;
}
function htmlStand(y) {
  const qui = moiPilote();
  if (!qui || !D.personnes.some(p => p.nom === qui)) return '<div class="vide">Choisis ton nom dans les réglages pour jouer.</div>';
  const k = kCartes(y), ap = apercuSaison(), pf = prochaineFenetre();
  let etat;
  /* 🧹 Théo, 12/12/2026 : la fenêtre des cartes tient sur UNE ligne (« 🃏 Cartes à poser jusqu'au 31/12 · révélation le 1er ») pour voir tout de suite
     MES CARTES ; le circuit n'est plus ici (il est dans « Le mois prochain » juste en dessous) ; qui a posé (et le pronostic) : en touchant la ligne */
  if (k) {
    const c = carteDe(y, qui, k), d = duelDe(y, qui, k), j = ap ? null : joursRestants(k), pose = basePosee(c);
    const fin = finFenetreCourt(k), pel = ap ? "" : htmlPeloton(y, k, qui);
    const check = '<div class="st-check"><span class="' + (pose ? "ok" : "") + '">' + (pose ? "✓ Carte posée" : "🃏 Carte à poser") + "</span>" + (bonusPosee(c) ? '<span class="ok">✓ + carte bonus</span>' : regleVisible("pioche") && bonusDispo(y, qui, k) ? "<span>🎴 + ta carte bonus (en plus)</span>" : "") + (regleVisible("duels") && regleActive("duels", k) ? '<span class="' + (d && d.cible ? "ok" : "") + '">' + (d && d.cible ? "✓ Duel lancé" : "⚔️ Duel (facultatif)") + "</span>" : "") + "</div>";
    etat = '<details class="st-etat ouvert st-ligne" id="st-fenetre"' + (ST_FEN_OUVERT ? " open" : "") + '><summary class="st-lh" aria-label="' + esc((pose ? "Carte posée" : "Cartes à poser") + " jusqu'au " + finFenetre(k) + " inclus, révélation le 1er " + moisLong(k).replace(/ \d{4}$/, "") + ". Toucher pour voir qui a posé.") + '"><span class="st-feu"></span><span class="st-lt">' +
      (pose && !ap && devoile5(y, k, "cartes") ? "🔒 Tout le monde a joué : plus de changement" : (pose ? "✓ Carte posée" : "🃏 Cartes à poser" + (j !== null && j <= 1 ? " · dernier jour" : " jusqu'au " + fin)) + " · révélation le 1<sup>er</sup>") + "</span>" + (ap ? "<em>aperçu</em>" : "") + '<i class="st-lv" aria-hidden="true">›</i></summary>' +
      '<div class="st-ld">' + check + pel + "</div></details>";
  } else {
    const autre = moisCarteOuvert();
    const d = new Date(), kc = d.getFullYear() * 100 + d.getMonth() + 1, revele = d.getDate() >= jourLimite(kc) && Math.floor(kc / 100) === y && regleActive("duels", kc);
    const recus = revele ? D.personnes.map(p => p.nom).filter(n => n !== qui && ((duelDe(y, n, kc) || {}).cible === qui)) : [];
    const duMois = htmlCartesDuMois(y);   // v24.88 (Théo, 01/01/2027, « redondant ») : les Paris se lisent déjà dans « cartes et pronostics de chacun », juste en dessous
    const paris = !duMois && d.getDate() >= jourLimite(kc) && Math.floor(kc / 100) === y ? D.personnes.map(p => p.nom).filter(n => { const c = n !== qui && carteDe(y, n, kc); return c && c.c === "pari" && c.cible === qui && !c.cache; }) : [];
    const ySaison = autre ? (autre === CHAUFFE_K ? SAISON.premiere - 1 : Math.floor(autre / 100)) : 0;
    // 08/12 (Théo) : le 20/12, la fenêtre de janvier (autre saison) est ouverte : pas « Fenêtre fermée »
    const ligne = estChauffe(y) && Date.now() < CHAUFFE_OUVRE ? "🔒 Cartes du tour de chauffe : samedi 21 novembre, 9 h"
      : autre ? "🃏 Cartes " + esc(deMois(moisLong(autre)).replace(/ \d{4}$/, "")) + " à poser jusqu'au " + finFenetreCourt(autre) + ' <button class="lien" type="button" data-saison="' + ySaison + '">' + (estChauffe(y) ? "Y aller" : "Saison " + numeroSaison(ySaison)) + " ›</button>"
      : estChauffe(y) ? "🔒 Cartes fermées · celles de janvier : du 20 au 31/12"
      : "🔒 Prochaines cartes le <b>" + esc(pf.du) + "</b>, pour " + esc(moisLong(pf.k).replace(/ \d{4}$/, ""));
    // v24.88 (Théo, 01/01/2027 : « ça sert à rien, on le sait ») : rien à poser et personne ne te défie → pas de ligne « 🔒 Prochaines cartes le… »
    etat = !autre && !recus.length && !paris.length ? "" : '<div class="st-etat st-ligne' + (autre ? " ouvert" : "") + '"><div class="st-lh"><span class="st-feu' + (autre ? "" : " ferme") + '"></span><span class="st-lt">' + ligne + "</span></div>" +
      (recus.length ? '<p class="duel-recu">⚔️ ' + recus.map(esc).join(" et ") + " t'" + (recus.length > 1 ? "ont" : "a") + " défié pour " + esc(moisLong(kc)) + " : le meilleur du mois prend 1 point à l'autre.</p>" : "") +
      (paris.length ? '<p class="duel-recu">🎲 ' + paris.map(esc).join(" et ") + " te défi" + (paris.length > 1 ? "ent" : "e") + " en " + esc(moisLong(kc)) + " : " + (paris.length > 1 ? "devant l'un d'eux → il perd 1 pt ; derrière → il gagne 2 pts" : "tu finis devant lui → il perd 1 pt ; derrière → il gagne 2 pts") + ".</p>" : "") + "</div>";
  }
  const kRm = k || (m => m && Math.floor(m / 100) === y ? m : null)(moisAMettreEnAvant());
  // J8 : du 20 au 31/12, le Stand de la saison suivante s'ouvre sur ses cartes (le vote des Awards reste dans la saison qui finit)
  return (typeof htmlAwards === "function" && (typeof AW === "undefined" || y <= AW.annee || aujNum() >= AW.resultats) ? htmlAwards() : "") + etat + htmlReglesMois(y, kRm) +
    (k ? "" : htmlCartesDuMois(y)) +   // v24.88 (Théo, 01/01/2027) : rien à poser → le mois en cours passe au-dessus de « Mes cartes » ; fenêtre ouverte → mes cartes d'abord
    htmlCartes(y) + (k && !ap ? htmlDevoile5(y, k) : "") + htmlPronosFinis(y) + (k ? htmlCartesDuMois(y) : "") + (regleVisible("niveaux") ? '<div><h3 class="s-h3">' + (regleVisible("atelier") ? "Atelier <small>niveau d\'écurie et améliorations</small>" : "Niveau d\'écurie") + "</h3></div>" + htmlAtelier(qui) : "") + htmlProchainement(false, true) +
    (kCartes(y) === y * 100 + 1 ? "" : htmlRival(y, kCartes(y))) +   // 😈 v24.85 (Théo, 01/01/2027) : l'avis de recherche juste avant la dernière ligne
    '<p class="info">Le Stand : tout ce qui se joue · <a href="#" class="lien-regles" data-regles="cartes">Règles des cartes</a></p>';
}
function brancherStand(v, y) {
  brancherTetes(v);
  const fen = v.querySelector("#st-fenetre"); if (fen) fen.addEventListener("toggle", () => { ST_FEN_OUVERT = fen.open; });   // 🧹 12/12 : la ligne de la fenêtre reste dépliée le temps de la visite
  const kOuvert = () => kCartes(y);
  v.querySelectorAll("[data-carte]").forEach(b => b.addEventListener("click", () => { CARTE_CHOIX = CARTE_CHOIX === b.dataset.carte ? null : b.dataset.carte; GP_RIVAL = null; rendreTrophees(); }));
  v.querySelectorAll("[data-rival]").forEach(b => b.addEventListener("click", () => { GP_RIVAL = b.dataset.rival; rendreTrophees(); }));
  v.querySelectorAll("[data-gpcible]").forEach(b => b.addEventListener("click", () => { GP_CIBLE = +b.dataset.gpcible; rendreTrophees(); }));
  const po = v.querySelector("#c-poser"); if (po) po.addEventListener("click", () => { const c = CARTE_CHOIX, r = GP_RIVAL; CARTE_CHOIX = null; GP_RIVAL = null; poserCarte(y, kOuvert(), c, r); });
  v.querySelectorAll("[data-duel]").forEach(b => b.addEventListener("click", () => { DUEL_RIVAL = DUEL_RIVAL === b.dataset.duel ? null : b.dataset.duel; rendreTrophees(); }));
  const dl = v.querySelector("#duel-lancer"); if (dl) dl.addEventListener("click", () => { const r = DUEL_RIVAL; DUEL_RIVAL = null; if (r) lancerDuel(y, kOuvert(), r); });
  const dr = v.querySelector("#duel-retirer"); if (dr) dr.addEventListener("click", () => lancerDuel(y, kOuvert(), null));
  // 🔮 la carte du pronostic (maquette A, 17/12/2026) : retourner, choisir, − / + sur la pole (sans tout redessiner), poser face cachée, modifier, annuler
  const rt = v.querySelector("#prono-retourner"); if (rt) rt.addEventListener("click", () => { PRONO_FACE = true; PRONO_ANIM = true; rendreTrophees(); });
  const pm = v.querySelector("#prono-modif"); if (pm) pm.addEventListener("click", () => { PRONO_FACE = true; PRONO_ANIM = true; rendreTrophees(); });
  const pa = v.querySelector("#prono-annuler"); if (pa) pa.addEventListener("click", () => { PRONO_FACE = false; PRONO_V = null; PRONO_I = null; PRONO_P = null; rendreTrophees(); });
  v.querySelectorAll("[data-pv]").forEach(b => b.addEventListener("click", () => { PRONO_FACE = true; PRONO_V = b.dataset.pv; rendreTrophees(); }));
  v.querySelectorAll("[data-pi]").forEach(b => b.addEventListener("click", () => { PRONO_FACE = true; PRONO_I = b.dataset.pi; rendreTrophees(); }));
  const pp = v.querySelector("#prono-pole");
  const lirePole = () => { const t = pp.value.trim().replace(",", ".").replace("%", "").replace("−", "-"); return t === "" ? null : (isFinite(+t) ? +t : null); };
  const majCompte = () => { const c = v.querySelector(".pr-compte"), ok = v.querySelector("#prono-ok"); if (!c) return; const tot = +c.textContent.split("/")[1], n = v.querySelectorAll('.pr-pil [aria-pressed="true"], .pr-oui [aria-pressed="true"]').length + (pp && pp.value.trim() !== "" ? 1 : 0);
    c.textContent = n + "/" + tot; c.setAttribute("aria-label", n + " réponse" + (n > 1 ? "s" : "") + " sur " + tot); if (ok) ok.disabled = !n; };
  if (pp) { const maj = () => { PRONO_FACE = true; PRONO_P = lirePole(); majCompte(); }; pp.addEventListener("change", maj); pp.addEventListener("input", maj); }
  v.querySelectorAll("[data-pp]").forEach(b => b.addEventListener("click", () => { if (!pp) return;
    const p = pronoDe(y, moiPilote(), kOuvert()) || {}, base = lirePole() !== null ? lirePole() : (typeof p.p === "number" ? p.p : 0), n = Math.max(-50, Math.min(50, Math.round((base + (+b.dataset.pp) * 0.1) * 10) / 10));
    pp.value = (n > 0 ? "+" : "") + String(n).replace(".", ","); PRONO_FACE = true; PRONO_P = n; majCompte(); }));
  const pk = v.querySelector("#prono-ok"); if (pk) pk.addEventListener("click", () => {
    if (pp && document.activeElement === pp) pp.blur();   // 21/12/2026 : son « change » passe AVANT la remise à zéro (sinon la face restait ouverte après l'envoi)
    const p = pronoDe(y, moiPilote(), kOuvert()) || {}, vv = PRONO_V || p.v || null, ii = PRONO_I || p.i || null;
    const t = pp ? pp.value.trim().replace(",", ".").replace("%", "").replace("−", "-") : "", pole = t !== "" && isFinite(+t) && Math.abs(+t) <= 50 ? +t : (pp && t !== "" ? NaN : (typeof p.p === "number" ? p.p : null));
    if (Number.isNaN(pole)) { toast("Pole position : saisis un nombre entre −50 et +50 (ex. 1,8)."); return; }
    PRONO_FACE = false; PRONO_V = null; PRONO_I = null; PRONO_P = null; envoyerProno(y, kOuvert(), vv, ii, pole); });
  // 😈 l'avis de recherche (maquette R2) : choisir un visage, puis « Choisir » ; « Changer » tant que la fenêtre est ouverte
  v.querySelectorAll("[data-rs]").forEach(b => b.addEventListener("click", () => { RIVAL_CHOIX = b.dataset.rs; rendreTrophees(); }));
  const rk = v.querySelector("#rival-ok"); if (rk) rk.addEventListener("click", () => { const av = rivalDe(y, moiPilote()), r = RIVAL_CHOIX || (av && !av.cache && av.r) || null; RIVAL_CHOIX = null; RIVAL_EDIT = false;
    if (r && !(av && av.r === r)) choisirRival(y, r); else rendreTrophees(); });
  const rc = v.querySelector("#rival-changer"); if (rc) rc.addEventListener("click", () => { RIVAL_EDIT = true; rendreTrophees(); });
  const ra = v.querySelector("#rival-annuler"); if (ra) ra.addEventListener("click", () => { RIVAL_EDIT = false; RIVAL_CHOIX = null; rendreTrophees(); });
  const an = v.querySelector("#c-annuler"); if (an) an.addEventListener("click", () => { CARTE_CHOIX = null; GP_RIVAL = null; rendreTrophees(); });
  const re = v.querySelector("#c-reprendre"); if (re) re.addEventListener("click", () => poserCarte(y, kOuvert(), null, null, "base"));
  const rb = v.querySelector("#c-reprendre-b"); if (rb) rb.addEventListener("click", () => poserCarte(y, kOuvert(), null, null, "bonus"));
  v.querySelectorAll("[data-amelio]").forEach(b => b.addEventListener("click", () => {
    if (estChauffe(saisonCourante())) { toast("🔥 Tour de chauffe : les améliorations s'ouvrent le 1er janvier."); return; }
    if (!ECU || ECU.nom !== quiEcurie()) ECU = { nom: quiEcurie(), e: equipDe(quiEcurie()) };
    ECU.e.amelio = (ECU.e.amelio || "") + b.dataset.amelio; rendreTrophees();
  }));
  const aa = v.querySelector("#at-annuler"); if (aa) aa.addEventListener("click", () => { ECU.e.amelio = amelioDe(ECU.nom, anneeAmelioPour()).s; rendreTrophees(); });
  const ag = v.querySelector("#at-garder"); if (ag) ag.addEventListener("click", garderEcurie);
}
/* ---------- Duel du mois ---------- */
let DUEL_RIVAL = null;
let GP_RIVAL = null, GP_CIBLE = null;
/* ---------- Le circuit du mois : instance 3D (ou 2D) de piste.js, gardée d'un rendu à l'autre ---------- */
let GP_INST = null, GP_PLEIN = null, GP_REJOUER = false;
/** 26/11/2026 · le lieu sous le titre, seulement s'il apporte quelque chose : « Atelier du Père Noël », « Pandora », « Le Multivers »… répètent déjà le titre
    (comparaison sans majuscules ni accents, sans « Grand Prix de / du » ni article) ; « Paris, la nuit » ou « Château aux sortilèges » restent */
function villeGP(G) {
  const n = t => (" " + String(t || "") + " ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/^ *grand prix /, " ").replace(/ (de la|de l|des|du|de|d|la|le|les|l) /g, " ").replace(/ +/g, " ");
  const v = n(G.ville); return v.trim() && !n(G.gp).includes(v) ? G.ville : "";
}
/* 26/11/2026 · QUALITÉ 3D (piste.js) : la piste n'est reconstruite pour un changement de niveau (baisse automatique, ou choix des Réglages) qu'à un VRAI
   changement de vue : arrivée sur l'onglet Course, toucher d'une autre vue, choix dans les Réglages ; jamais sur un simple redessin (rotation, plein écran,
   réponse du serveur, retour sur la page) et jamais pendant une course ni en plein écran. GP_INST.niv garde le niveau de la piste affichée. */
let GP_NIV_PERMIS = 0;   // instant de l'autorisation (valable 2 s : jamais reportée sur un redessin plus tard)
const nivGP = () => window.Piste && Piste.qualite ? Piste.qualite.niveau() : "";
/** le niveau voulu diffère de celui de la piste affichée, et on peut la reconstruire maintenant (pas de course en cours, pas de plein écran) */
function qualiteAChanger() { return !!(GP_INST && GP_INST.niv && GP_INST.api.type === "3d" && !GP_PLEIN && !(GP_INST.api.enCours && GP_INST.api.enCours()) && nivGP() !== GP_INST.niv); }
/** appelé par l'arrivée sur l'onglet Course (js/7-bilan.js) et par les Réglages (piste.js) : autorise UNE reconstruction au prochain dessin de la page */
function permettreQualiteGP() { const ok = qualiteAChanger(); GP_NIV_PERMIS = ok ? Date.now() : 0; return ok; }
function voituresGP() {
  const qui = quiEcurie();
  return D.personnes.map(p => { const e = equipDe(p.nom); return { nom: p.nom, couleur: couleurReelle(couleur(p.nom)), casque: couleurReelle(couleurCasque(p.nom, e)), livree: e.livree, trainee: e.trainee, plaque: typeof plaque3D === "function" ? plaque3D(e) : null, moi: p.nom === qui }; });   // v21.48 : la plaque sur l'aileron en course aussi
}
/** À chaque image : étiquettes au-dessus des voitures, compteur de tours, tableau du plein écran */
/* Étiquettes : les éléments sont repérés une fois (pas à chaque image), et on n'écrit dans la page que ce qui change.
   Aucune lecture de mise en page pendant l'animation : c'est ce qui faisait saccader l'iPhone. */
let GP_ETQ = null;
function cacheEtq(pi) {
  if (GP_ETQ && GP_ETQ.pi === pi && !GP_ETQ.sale) return GP_ETQ;
  majPauseGP.v = undefined;   // v22.18 : boutons peut-être redessinés : le prochain majPauseGP(true) les remet à jour
  const el = (l, f) => [...pi.querySelectorAll(l)].map(e => Object.assign({ e, tr: null, op: null }, f ? f(e) : {}));
  GP_ETQ = { pi, plein: pi.classList.contains("plein"), tags: el("[data-gpt3]", e => ({ n: e.dataset.gpt3, rg: e.querySelector(".gp-rg"), rgv: null })),
    pops: el(":scope > .gp-pops [data-pop]", e => ({ n: e.dataset.pop })), zones: el("[data-zone]", e => ({ z: e.dataset.zone })), tour: pi.querySelector("#gp-tour"), tourv: null };
  return GP_ETQ;
}
function poser1(o, op, tr) { if (o.op !== op) { o.e.style.opacity = op; o.op = op; } if (tr !== null && o.tr !== tr) { o.e.style.transform = tr; o.tr = tr; } }
function etiquettesGP(api) {
  const pi = document.getElementById("gp-piste"); if (!pi) return;
  const C = cacheEtq(pi), cur = api.courant(), ordre = Object.keys(cur).sort((a, b) => cur[b] - cur[a]), pos = [], egaux = !api.enCours() && ordre.every(m => Math.abs(cur[m] - cur[ordre[0]]) < 1e-9);
  const H = api.taille ? api.taille().h : 400;
  /* v22.18 (Théo, 05/12 : « en 2D, beaucoup de joueurs se chevauchent, les bulles c'est bizarre ; mets que les couleurs des voitures, les bulles qu'à la fin ») ·
     pendant la grande course, 2D comme 3D : aucune bulle de pilote sur la piste, seulement les voitures à leurs couleurs (ma voiture garde son halo) ;
     les bulles reviennent à l'arrivée, rangées sans se recouvrir. Rien n'est calculé pour elles pendant la course (plus de travail par image). */
  const roule = gcRoule(api); if (C.roule !== roule) { C.roule = roule; pi.classList.toggle("gc-roule", roule); }
  /* 10/12/2026 (Théo : « les têtes, laisse-les où elles sont dans le décor ; on associe les couleurs aux personnes, il y a juste les couleurs avec le numéro qui bougent ») ·
     carte 2D dont le décor montre déjà les portraits des pilotes (couronnes de Noël, cartouches, hublots…) : plus AUCUNE tête sur la piste, ni au départ, ni en course,
     ni à l'arrivée ; seulement les voitures à leur couleur avec leur place. Les autres cartes gardent les têtes à l'arrivée. */
  const sansTetes = api.type === "2d";   // 10/12 (Théo : « pour la carte 2D, fais pareil partout, ce sera plus stable ») : toutes les cartes 2D
  if (C.st !== sansTetes) { C.st = sansTetes; pi.classList.toggle("p2-sans-tetes", sansTetes); }
  if (roule) C.tags.forEach(o => poser1(o, "0", null));
  else C.tags.forEach(o => {
    const gr = egaux && GP_GRILLE ? GP_GRILLE.indexOf(o.n) : -1, r = gr >= 0 ? gr + 1 : 1 + ordre.filter(m => cur[m] > (cur[o.n] || 0) + 1e-9).length; if (o.rg && o.rgv !== r) { o.rg.textContent = r; o.rgv = r; o.e.style.setProperty("--r", r - 1); }   // V16.18 : ex æquo = même rang ; v20.52 : sur la grille, la place de départ
    const e = api.ecran(o.n); if (!e || e.vis === false) { poser1(o, "0", null); return; }
    const cen = !!e.centre; if (o.cen !== cen) { o.e.classList.toggle("grille", cen); o.cen = cen; }   // v20.52 : grille 2D en quinconce, pastille posée à côté de sa voiture
    pos.push({ o, n: o.n, x: e.x, y: e.y, x0: e.x, y0: e.y, cen });
  });
  // v17.8 · deux étiquettes qui se chevauchent : la seconde s'écarte sur le côté (au plus 30 px), puis monte d'un seul cran au plus.
  // Avant : chacune montait au-dessus de la précédente sans limite → une colonne de têtes qui ne suivait plus les voitures.
  const D0 = 30, recouvre = (p, l) => l.find(q => Math.abs(q.x - p.x) < D0 && Math.abs(q.y - p.y) < D0);
  const arrivee = !roule && courseLongue() && !api.enCours() && !pos.some(p => p.cen);   // v22.18 : la grande course est arrivée (ou pas encore partie) : bulles rangées sans se recouvrir
  if (C.arr !== arrivee) { C.arr = arrivee; pi.classList.toggle("gc-arr", arrivee); }
  /* 10/12 (Théo : « à droite du circuit, les têtes recouvrent les places 1 et 2 ») · carte 2D à l'arrêt (arrivée, voitures posées) : chaque tête se range
     autour des pastilles de place sans jamais en recouvrir une ni une autre tête (les vrais rectangles des pastilles, api.pastille) ; pendant la course, elles suivent leur voiture comme avant */
  const range2D = !roule && api.type === "2d" && !!api.pastille && !api.enCours() && !pos.some(p => p.cen);
  if (C.r2d !== range2D) { C.r2d = range2D; pi.classList.toggle("p2-range", range2D); }
  if (sansTetes) pos.forEach(p => poser1(p.o, "0", null));
  else if (arrivee || range2D) rangerBulles(pos, ordre, api.taille ? api.taille().w : 390, H, api.pastille ? Object.keys(cur).map(n => api.pastille(n)).filter(Boolean) : null);
  else pos.sort((a, b) => b.y - a.y).forEach((p, i) => { const l = pos.slice(0, i), x0 = p.x, y0 = p.y, q = recouvre(p, l); if (!q) return;
    const c = (p.x >= q.x ? [1, -1] : [-1, 1]).flatMap(sx => [[sx, 0]]).concat([[p.x >= q.x ? 1 : -1, -1], [p.x >= q.x ? -1 : 1, -1], [0, -1]]).map(([dx, dy]) => ({ x: x0 + dx * D0, y: y0 + dy * D0 }));
    const ok = c.find(z => !recouvre(z, l)) || c[2]; p.x = ok.x; p.y = ok.y; });
  // le décalage glisse en douceur (pas de saut de 30 px d'une image à l'autre) et reste borné : la tête ne quitte jamais sa voiture
  pos.forEach(p => { const dec = !!p.dec; if (p.o.dec !== dec) { p.o.dec = dec; p.o.e.classList.toggle("dec", dec); } });
  pos.forEach(p => { const o = p.o, ex = p.x - p.x0, ey = p.y - p.y0, k = api.enCours() ? .22 : 1; o.dx = (o.dx || 0) + (ex - (o.dx || 0)) * k; o.dy = (o.dy || 0) + (ey - (o.dy || 0)) * k; p.x = p.x0 + o.dx; p.y = p.y0 + o.dy; });
  if (!sansTetes) pos.forEach(p => { if (p.cen) { poser1(p.o, "", "translate3d(" + p.x.toFixed(0) + "px," + Math.min(p.y, H - 17).toFixed(0) + "px,0) translate(-50%,-50%)"); return; }
    if (p.y < 44 && !C.plein && !arrivee && !range2D) { poser1(p.o, "0", null); p.y = -99; return; } poser1(p.o, "", "translate3d(" + p.x.toFixed(0) + "px," + Math.min(p.y, H - 4).toFixed(0) + "px,0) translate(-50%,-100%)"); });
  C.pops.forEach(o => { const p = pos.find(q => q.n === o.n); if (!p || p.y < 0) { poser1(o, "0", null); return; } poser1(o, "", "translate3d(" + p.x.toFixed(0) + "px," + (p.y - 36).toFixed(0) + "px,0) translate(-50%,-100%)"); });
  C.zones.forEach(o => { const zz = api.zones && api.zones[o.z], e = zz && api.ecranMonde((zz.s0 + zz.s1) / 2, 0, 5);
    if (!e || e.vis === false) { poser1(o, "0", null); return; } poser1(o, "", "translate3d(" + e.x.toFixed(0) + "px," + e.y.toFixed(0) + "px,0) translate(-50%,-50%)"); });
  { const h = pi.querySelector(".gp-tour"); if (h) { if (GP_SCEN && api.enCours()) { const tr = Math.min(TOURS_GP, Math.floor(Math.max(0, ...Object.values(cur))) + 1); if (h.dataset.tr !== String(tr)) { if (!h.dataset.tr) h.dataset.orig = h.innerHTML; h.innerHTML = (GP_DEMO && GP_DEMO.enCours ? "🎬 Démo · " : "") + "Tour <b>" + tr + "</b>/" + TOURS_GP; h.dataset.tr = tr; } } else if (h.dataset.tr) { h.innerHTML = h.dataset.orig || ""; delete h.dataset.orig; delete h.dataset.tr; } } }   // v16.28
  if (api.enCours() && C.tour) { const v = Math.floor(Math.max(0, ...Object.values(cur)) / TOUR_GP) + 1; if (v !== C.tourv) { C.tour.textContent = v; C.tourv = v; } }
  if (GP_PLEIN) majTourPlein(cur);
  majPauseGP(true);
  // v17.8 · 🚁 Hélico : la rangée de têtes « voiture suivie » se range dans l'ordre de la course, avec la place de chacun
  if (C.suivi === undefined) C.suivi = [...document.querySelectorAll("[data-suivre]")].map(e => ({ e, n: e.dataset.suivre, v: "" }));
  C.suivi.forEach(o => { const r = 1 + ordre.filter(m => cur[m] > (cur[o.n] || 0) + 1e-9).length, v = String(r); if (o.v !== v) { o.v = v; o.e.style.order = r; o.e.dataset.rg = v; } });
  majTresor(api, pi); majVoituresVisite(api, pi);   // v21.38
  if (typeof majOrientation === "function") majOrientation(api, pi);   // 🧭 (05/12/2026) la course d'orientation : les balises suivent le décor (js/orientation.js)
}
/** v22.18 (Théo, 05/12) · à l'arrivée de la grande course : chaque bulle (30 × 34 px, pointe en bas) trouve sa place, le 1er d'abord :
 *  juste au-dessus de sa voiture si c'est libre, sinon à côté, un cran plus haut ou sous la voiture ; jamais sur une autre bulle ni sur une voiture,
 *  toujours dans le cadre. Une bulle déplacée perd sa pointe (classe « dec »). p.x, p.y = bas-milieu de la bulle (ancre au-dessus de la voiture). */
function rangerBulles(pos, ordre, W, H, pastilles) {
  if (pastilles && pastilles.length) { rangerTetes2D(pos, ordre, W, H, pastilles); return; }
  const BW = 32, BH = 36, R = 12, voit = pos.map(p => ({ x: p.x0, y: p.y0 + 13 })), libres = [];
  const boite = (x, y) => ({ l: x - BW / 2, r: x + BW / 2, t: y - BH, b: y });
  const inter = (a, c) => Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l)) * Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t));
  const surVoit = (bx, moi) => voit.reduce((s, v, j) => s + (j === moi ? 0 : inter(bx, { l: v.x - R, r: v.x + R, t: v.y - R, b: v.y + R })), 0);
  const OFF = [[0, 0], [34, 0], [-34, 0], [0, -36], [34, -30], [-34, -30], [0, 62], [34, 58], [-34, 58], [68, 0], [-68, 0], [0, -72], [68, -34], [-68, -34], [68, 58], [-68, 58]];
  pos.map((p, j) => ({ p, j })).sort((a, c) => ordre.indexOf(a.p.n) - ordre.indexOf(c.p.n)).forEach(({ p, j }) => {
    let mieux = null;
    OFF.forEach(([dx, dy], k) => { const x = Math.max(BW / 2 + 2, Math.min(W - BW / 2 - 2, p.x0 + dx)), y = Math.max(BH + 2, Math.min(H - 2, p.y0 + dy)), bx = boite(x, y);
      const cout = libres.reduce((s, q) => s + inter(bx, q), 0) * 4 + surVoit(bx, j) + k * 2 + Math.hypot(x - p.x0, y - p.y0) * .5;
      if (!mieux || cout < mieux.c) mieux = { c: cout, x, y, k }; });
    p.x = mieux.x; p.y = mieux.y; p.dec = Math.abs(p.x - p.x0) > 3 || p.y > p.y0 + 3 || p.y < p.y0 - 3; libres.push(boite(p.x, p.y)); });
}
/** 10/12 (Théo) · carte 2D : les têtes (bulle de 28 × 28 px + pointe de 4 px ; CSS .gp-piste.en2d .gp-t3 .av) se rangent une à une, le 1er d'abord,
 *  sur une grille de places autour de leur voiture : jamais sur une pastille de place (numéro, halo, casque compris), jamais sur une autre tête,
 *  toujours dans la carte ; la plus proche de sa voiture gagne. Une tête écartée perd sa pointe (classe « dec ») : sa couleur dit à qui elle est.
 *  p.x, p.y = bas-milieu de la bulle. Seulement à l'arrêt (jamais à chaque image de la course). */
function rangerTetes2D(pos, ordre, W, H, pastilles) {
  const BW = 28, BH = 28, PT = 4, M = 2, prises = pastilles.map(v => ({ l: v.l - M, r: v.r + M, t: v.t - M, b: v.b + M }));
  const boite = (x, y) => ({ l: x - BW / 2, r: x + BW / 2, t: y - BH, b: y + PT });   // la bulle (au-dessus de y) et sa pointe (en dessous)
  const inter = (a, c) => Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l)) * Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t));
  pos.slice().sort((a, c) => ordre.indexOf(a.n) - ordre.indexOf(c.n)).forEach(p => {
    const v = pastilles.find(q => q.n === p.n), ax = v ? v.x : p.x0, ay = v ? v.t - PT - 1 : p.y0;   // l'ancre : juste au-dessus de sa pastille
    let mieux = null;
    for (let i = -5; i <= 5; i++) for (let j = -6; j <= 6; j++) {
      const x = Math.max(BW / 2 + 2, Math.min(W - BW / 2 - 2, ax + j * (BW / 2 + 1))), y = Math.max(BH + 2, Math.min(H - PT - 2, ay + i * (BH / 2 + 2) + (i > 0 && v ? v.b - v.t + PT : 0))), bx = boite(x, y);
      const gene = prises.reduce((s, q) => s + inter(bx, q), 0), cout = gene * 50 + Math.hypot(x - ax, (y - ay) * 1.2);
      if (!mieux || cout < mieux.c) mieux = { c: cout, x, y };
    }
    p.x = mieux.x; p.y = mieux.y; p.dec = Math.abs(p.x - ax) > 3 || Math.abs(p.y - ay) > 3; const bx = boite(p.x, p.y); prises.push({ l: bx.l - M, r: bx.r + M, t: bx.t - M, b: bx.b + M });
  });
}
/* ---------- 🗝️ V16.61 · Chasse au trésor : un objet caché par circuit dans la Visite 3D (vue hélico).
   Les emplacements ne sont pas dans l'appli : le serveur ne les donne qu'à partir du 1er du mois du circuit (saison 2027),
   à tout le monde, admin compris. L'objet n'apparaît que de très près (zoom faible), superposé au décor ; un toucher le ramasse. ---------- */
const TRESOR_DEBUT = 20261201, TRESOR_D = 60;   // distance (mètres du décor) en dessous de laquelle l'objet se montre (v16.64 : plus difficile, il faut zoomer au maximum et regarder au ras du sol ; v20.62 (Théo : « un pixel, le bon angle ») : 92 → 60 m)
let TRESORS_J = 0;   /* v22.08 (chasse, serveur V136 ; le 16 depuis V142) : le jour du dernier chargement ; un nouveau jour = on relit (le trésor du mois ouvre le 16 à 0 h) */
let TRESORS = null, TRESORS_T = 0, TRESOR_EL = null, TRESOR_APERCU = null;   // v17.35 : TRESOR_APERCU = aperçu admin en cours sur la page Course (exemple inventé, rien n'est envoyé)
function tresorsOuverts() { return aujNum() >= TRESOR_DEBUT && SOURCE === "api" && !simulation(); }
async function chargerTresors() {
  if (TRESOR_APERCU || (TRESORS && TRESORS_J === aujNum()) || !tresorsOuverts() || Date.now() - TRESORS_T < 60000) return; TRESORS_T = Date.now(); TRESORS_J = aujNum();
  const rep = await depuisDemarrage("tresors", () => posterAdmin({ action: "tresors", chrono: 1 }));   // v21.70 : la partie de la grande question d'ouverture, sinon l'appel seul   // v20.74 : « chrono » = cette appli sait lancer la recherche chronométrée (serveur V92)
  chargerTresors.essai = true;   // 📬 file du 1er : la réponse est arrivée (même vide), inutile de l'attendre
  if (!rep || !rep.ok) return;
  const T = { l: rep.tresors || [], trouves: rep.trouves || [], total: rep.total || 0, coupe: rep.coupe || null, prochain: rep.prochain || null, decal: typeof rep.maintenant === "number" ? rep.maintenant - Date.now() : 0 };
  if (TRESOR_APERCU) { TRESOR_APERCU.sauve.T = T; return; }   // réponse arrivée pendant l'aperçu : remise à la fermeture
  TRESORS = T; poserTresorDOM(document); setTimeout(annoncerVainqueurTresor, 600);   // v20.74 : le vainqueur définitif du mois fini
}
/* ---------- ⏱️ v20.74 (Théo, 25/11) · Chasse au trésor CHRONOMÉTRÉE : le plus rapide gagne, plus le premier connecté (serveur V92).
   L'énigme se lit dès le 1er, sans chrono. « 🗝️ Je lance ma recherche » ouvre une période ACTIVE (le SERVEUR note l'heure) ; « ⏸️ Mettre en pause »
   (« ⏸️ Mettre en pause ») la ferme, « ▶️ Reprendre » en ouvre une autre : temps compté = somme des périodes actives (calculé par le serveur ; l'appli ne fait qu'afficher).
   Anti-triche : la position n'arrive QUE pendant une période active et l'appli l'oublie à la pause (l'objet n'existe plus, le serveur refuse la trouvaille) ;
   à chaque départ ou reprise, la caméra repart de la vue d'ensemble du circuit (le trajet jusqu'à la cachette est toujours chronométré).
   Classement provisoire pendant le mois ; l'éclat doré et la plaque dorée sont attribués le 1er du mois suivant à 0 h (« final », serveur).
   Un serveur d'avant la V92 (pas de « chrono » dans le trésor) : l'ancien fonctionnement, sans bouton. ---------- */
/** durée lisible : « 34 s », « 12 min 34 s », « 2 h 05 min », « 3 j 4 h » */
function dureeChrono(s) {
  s = Math.max(0, Math.round(+s || 0)); if (s < 60) return s + " s";
  const m = Math.floor(s / 60); if (m < 60) return m + " min " + String(s % 60).padStart(2, "0") + " s";
  const h = Math.floor(m / 60); return h < 24 ? h + " h " + String(m % 60).padStart(2, "0") + " min" : Math.floor(h / 24) + " j " + (h % 24) + " h";
}
/** « 🥇 1er » ou « 2e » (v20.84 : le classement suit le palier d'aide PUIS le temps : « plus rapide » n'était plus exact) */
function rangRapide(r) { return r === 1 ? "🥇 1er" : r ? r + "e" : ""; }
/** v20.74 (Théo) · l'éclat selon le classement au temps ; v20.84 (Théo, 26/11) : 1er or, 2e argent, 3e bronze, 4e fer (gris sombre, un peu rouillé),
 *  5e et suivants pierre (brute, mate). Chacun reste un vrai morceau de la Coupe ; qui ne trouve pas n'a rien. */
const ECLATS_MEDAILLE = { or: "🥇 éclat or", argent: "🥈 éclat argent", bronze: "🥉 éclat bronze", fer: "éclat de fer", pierre: "éclat de pierre" };
function medailleDe(r) { return r >= 1 ? ["or", "argent", "bronze", "fer"][r - 1] || "pierre" : null; }
function texteMedaille(m) { return ECLATS_MEDAILLE[m] || "éclat de pierre"; }
/* ---------- ⏱️ v20.84 (Théo, 26/11) · CLASSEMENT EN DIRECT du trésor et ATTRIBUTION ANTICIPÉE (serveur V95) ----------
   Dès qu'un pilote trouve, son temps s'affiche ; la liste montre TOUS ceux qui ont trouvé, triés par temps (rang, nom, temps, médaille provisoire).
   Visible par tous, y compris ceux qui cherchent encore (un temps à battre motive ; un temps ne dit rien de la cachette).
   Définitif dès que tous les pilotes ont trouvé (« fige », serveur), sinon le dernier soir du mois à minuit (« final »). Jamais où, jamais l'heure de départ. */
function nbPilotesTresor(t) { return (t && +t.pilotes) || (typeof D !== "undefined" && D && D.personnes ? D.personnes.length : 5); }
function estNoelT(t) { return !!t && typeof TRESOR_NOEL !== "undefined" && t.circuit === TRESOR_NOEL; }
/** « dès que les 5 ont trouvé, sinon le 31 décembre à minuit » */
function quandDecide(t) { return "dès que les " + nbPilotesTresor(t) + " ont trouvé, sinon " + (estNoelT(t) ? "le 31 décembre à minuit" : "le dernier soir du mois à minuit"); }
function dansMoisT(t, x) { return !t || !t.chrono || !t.saison || !t.mois || !x.j || Math.floor(x.j / 100) <= t.saison * 100 + t.mois; }
const MED_ICO = ["🥇", "🥈", "🥉"];
/* v20.84 (Théo, 26/11) · PALIERS d'aide (le serveur classe) : 1 = sans indice, 2 = avec le 2e indice, 3 = avec le 3e indice, 4 = avec la jauge chaud-froid.
   Un palier inférieur passe toujours devant, puis le temps ; l'appli ne fait qu'afficher le palier.
   v21.50 (Théo, 01/12 ; serveur V111) : les aides se DEMANDENT pendant la recherche, une par une (« 💡 2e indice », « 🧭 3e indice », puis en dernier
   « 🌡️ jauge »), plus selon la date ; le palier vient du serveur (x.pa). Serveur d'avant la V111 (sans pa) : déduit du jour, comme avant (palierJour ; jauge = 4). */
const PALIERS_TXT = ["", "sans indice", "2e indice", "3e indice", "jauge"];
function palierJour(d) { d = +d || 0; return !d || d < 11 ? 1 : d < 21 ? 2 : 4; }
function palierDe(t, x) { return t && t.chrono && x && x.j && dansMoisT(t, x) ? (+x.pa || palierJour(x.j % 100)) : 0; }
/** le palier de MA trouvaille, tel que le serveur l'a classée (ma ligne dans son classement) ; à défaut, l'aide demandée (V111) ou celui du jour */
function palierTrouve(ci) { const t = TRESORS && TRESORS.l.find(z => z.circuit === ci); return palierMoi(ci) || (t && t.aides ? +t.aide || 1 : palierJour(aujNum() % 100)); }
function palierMoi(ci) { const t = TRESORS && TRESORS.l.find(z => z.circuit === ci), x = t && (t.chercheurs || []).find(z => z.nom === (moiVrai() || "")); return t && x ? palierDe(t, x) : 0; }
/** la liste « ⏱️ Classement du trésor » (encadré, fenêtre, Coupe) */
function classementTresorHTML(t) {
  if (!t) return ""; const l = t.chercheurs || [], n = nbPilotesTresor(t), moi = moiVrai() || "", eclats = (t.saison || 0) >= 2027, nb = l.filter(x => dansMoisT(t, x)).length;
  const etat = !t.chrono ? "" : t.final ? (t.fige ? "✅ Définitif : les " + n + " ont trouvé !" : "✅ Définitif") : "Provisoire · " + nb + " sur " + n + " ont trouvé · définitif " + quandDecide(t) + ".";
  if (!l.length) return '<div class="tc-cl vide"><b class="tc-t">⏱️ Classement du trésor</b><small class="tc-etat">Personne n\'a encore trouvé : le premier temps sera à battre.' + (t.chrono ? " Le 1er du classement gagne." : "") + "</small></div>";
  const jour = x => x.j ? (x.j % 100) + " " + MOIS[Math.floor(x.j / 100) % 100 - 1] : "";
  const li = (x, i) => { const r = i + 1, ok = dansMoisT(t, x), m = eclats ? (ok ? medailleDe(r) : "pierre") : null;
    const ico = ok && r <= 3 ? '<span class="tc-md" aria-label="' + r + 'e">' + MED_ICO[i] + "</span>" : '<span class="tc-md tc-n' + (m ? " m-" + m : "") + '"' + (m ? ' title="' + texteMedaille(m) + '"' : "") + ">" + r + "</span>";
    return '<li class="' + (x.nom === moi ? "moi" : "") + '">' + ico + '<b class="tc-nom">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + "</b>" +
      '<span class="tc-tps">' + (typeof htmlAppareil === "function" ? htmlAppareil(x.app) : "") + (typeof x.s === "number" ? dureeChrono(x.s) + (palierDe(t, x) ? '<small class="tc-pal p' + palierDe(t, x) + '"> · ' + PALIERS_TXT[palierDe(t, x)] + "</small>" : "") : esc(jour(x))) + "</span>" + (ok ? "" : '<small class="tc-tard">après le mois</small>') + "</li>"; };
  return '<div class="tc-cl' + (t.final ? " fin" : "") + '"><b class="tc-t">⏱️ Classement du trésor</b><ol class="tc-l">' + l.map(li).join("") + '</ol><small class="tc-etat">' + (t.chrono ? "Moins d'aide d'abord, puis le temps. " : "") + etat + "</small></div>";
}
/** la fenêtre du classement d'un trésor (2D, Coupe) */
function ouvrirClassementTresor(ci) {
  const t = TRESORS && TRESORS.l.find(x => x.circuit === ci); if (!t) return;
  document.querySelectorAll(".tc-b").forEach(x => x.remove());
  const G = GPS[ci], o = document.createElement("div"); o.className = "regles tc-b"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Classement du trésor");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗝️ Fouille ' + (/^[aeiouo]/i.test(MOIS_L[t.mois - 1] || "") ? "d'" : "de ") + esc(MOIS_L[t.mois - 1] || "") + (G ? " · " + G.drap + " " + esc(G.gp) : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
    (fouilleDansJeux(t) && t.enigme && !t.enigmeCachee && t.chrono && !tresorDuCircuit(ci) ? '<p class="tc-souv">🗝️ Ton énigme : <i>' + esc(t.enigme) + "</i></p>" : "") +   // 15/12/2026 (A_FAIRE 24) : plus d'encadré « ✅ Trouvé » sur la Bourse, l'énigme résolue reste en souvenir ici
    classementTresorHTML(t) + (typeof TRESOR_NOEL !== "undefined" && ci === TRESOR_NOEL ? '<p class="tc-noel">🎁 Le 1er du classement gagne la plaque dorée Chercheur de Noël (attribuée le 31/12 à minuit) ; chaque trouveur a la plaque Chercheur de Noël.</p>' : "") + '<button class="btn ghost tc-aide" type="button">❔ Comment ça marche</button></div></div>';
  hoteFenetre().appendChild(o);   // trésor compact, 26/11 : en plein écran, la fenêtre s'ouvre DANS le plein écran (sinon elle restait invisible derrière)
  const fermer = () => o.remove();
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.addEventListener("keydown", ev => { if (ev.key === "Escape") fermer(); });
  o.querySelector(".tc-aide").addEventListener("click", () => { fermer(); aideTresor(); });
  o.querySelector(".rg-x").focus();
}
/** trésor compact, 26/11 (Théo) · « ❔ Comment ça marche » : la tuile « Le trésor » des règles (js/11-regles.js), ouverte dans le plein écran s'il y en a un ;
 *  si la tuile n'existe pas encore (avant le 1er décembre 2026, aperçu admin), la règle en images dans sa propre fenêtre */
function aideTresor() {
  if (typeof ouvrirRegles === "function" && regleTresor()) { ouvrirRegles("tresor"); if (document.querySelector('.regles #rgt-tresor:not([hidden])')) return; document.querySelectorAll(".regles.rgt").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); }
  ouvrirAideTresor();
}
/** l'aide de l'encadré : les mêmes règles visuelles que dans 📖 Règles */
function ouvrirAideTresor() {
  document.querySelectorAll(".tc-b").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "regles tc-b"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La chasse au trésor");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗝️ La chasse au trésor</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' + htmlRegleTresor() + "</div></div>";
  hoteFenetre().appendChild(o);
  const fermer = () => o.remove();
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.addEventListener("keydown", ev => { if (ev.key === "Escape") fermer(); });
  o.querySelector(".rg-x").focus();
}
/** en direct : toutes les 60 s sur la page Course, le classement (et lui seul) est relu ; la recherche en cours n'est jamais touchée */
let TRESOR_DIRECT = 0;
/** v20.84 (relecture code) : seulement sur la page Course affichée ; s'arrête dès que tous les trésors chronométrés sont définitifs */
function tousDefinitifs() { return !!TRESORS && TRESORS.l.filter(t => t.chrono).every(t => t.final); }
function surPageCourse() { const pi = document.getElementById("gp-piste"); return !!pi && pi.getClientRects().length > 0 && (typeof vueActive !== "function" || vueActive() === "trophees") && !!pi.querySelector(".gp-chercheurs, .gp-tresor-appel"); }
function directTresor() {
  if (TRESOR_DIRECT || TRESOR_APERCU || tousDefinitifs()) return;
  TRESOR_DIRECT = setInterval(async () => {
    if (TRESOR_APERCU || !TRESORS || tousDefinitifs() || !surPageCourse()) { clearInterval(TRESOR_DIRECT); TRESOR_DIRECT = 0; return; }
    if (document.visibilityState === "hidden") return;
    const rep = await posterAdmin({ action: "tresors", chrono: 1 }).catch(() => null); if (!rep || !rep.ok || !TRESORS || TRESOR_APERCU) return;
    let neuf = false;
    (rep.tresors || []).forEach(n => { const t = TRESORS.l.find(x => x.circuit === n.circuit); if (!t) return;
      if (JSON.stringify([t.chercheurs, t.final, t.fige]) !== JSON.stringify([n.chercheurs, n.final, n.fige])) neuf = true;
      Object.assign(t, { chercheurs: n.chercheurs, final: n.final, fige: n.fige, pilotes: n.pilotes, vainqueur: n.vainqueur }); if (!n.vainqueur) delete t.vainqueur; });
    if (rep.coupe) TRESORS.coupe = rep.coupe;
    if (!neuf) return;
    const pi = document.getElementById("gp-piste"), tc = pi && TRESORS.l.find(x => x.circuit === pi.dataset.circuit);
    if (tc) pi.querySelectorAll(".gp-chercheurs").forEach(e => { const ap = e.querySelector(".tc-aide"); e.innerHTML = classementTresorHTML(tc); if (ap) e.appendChild(ap); });
    if (tc && !tresorDuCircuit(tc.circuit)) poserTresorDOM(document);   // déjà trouvé : rien en cours, on peut tout redessiner
    annoncerVainqueurTresor();
    if (tousDefinitifs()) { clearInterval(TRESOR_DIRECT); TRESOR_DIRECT = 0; }
  }, 60000);
}
/** l'objet existe-t-il ? (pendant une période active ; toujours avec un serveur d'avant le chrono) */
function rechercheActive(t) { return !!t && (!t.chrono || !!t.actif); }
/** secondes de recherche comptées (périodes closes + période en cours), à l'heure du serveur */
function chronoDe(t) { return !t ? 0 : (+t.cumul || 0) + (t.actif && t.depuis ? Math.max(0, (Date.now() + ((TRESORS && TRESORS.decal) || 0) - t.depuis) / 1000) : 0); }
let TRESOR_TIC = 0, SANS_AIDE_VUE = false;
function majChronoTresor() {
  const T = TRESOR_EL, els = document.querySelectorAll(".gp-piste .gp-chr");
  if (!T || !T.t || !T.t.actif || T.pris || !els.length) { clearInterval(TRESOR_TIC); TRESOR_TIC = 0; return; }
  const txt = dureeChrono(chronoDe(T.t)); els.forEach(e => { if (e.textContent !== txt) e.textContent = txt; });
}
/** « 🗝️ Je lance ma recherche » : un 1er toucher arme, un 2e dans les 4 s lance (la reprise, elle, part au 1er toucher) */
function armerLancement(bt, t, pi) {
  if (t.lance) { lancerRecherche(t, bt, pi); return; }
  if (bt.dataset.arme !== "1") { bt.dataset.arme = "1"; bt.classList.add("arme"); bt.innerHTML = "▶ Sûr ? Touche encore";
    clearTimeout(bt._t); bt._t = setTimeout(() => { if (!bt.isConnected) return; bt.dataset.arme = ""; bt.classList.remove("arme"); bt.innerHTML = "▶ Lancer"; }, 8000); return; }
  clearTimeout(bt._t); lancerRecherche(t, bt, pi);
}
/** la caméra repart de la vue d'ensemble du circuit (comme au départ) : le trajet jusqu'à la cachette est toujours chronométré */
function cameraAuDepart() { try { const a = GP_INST && GP_INST.api; if (a && a.type === "3d" && a.camera && a.mode && a.mode() === "helico") a.camera("helico"); } catch (e) { /* sans 3D */ } }
async function lancerRecherche(t, bt, pi) {
  const lib = bt ? bt.innerHTML : "", reprise = !!t.lance; if (bt) { bt.disabled = true; bt.innerHTML = "⏱️ Départ…"; }   // trésor compact, 26/11 : « reprise » lu AVANT le départ (l'aperçu admin modifiait t.lance pendant la requête → « Reprise » au 1er départ)
  const rep = TRESOR_APERCU ? TRESOR_APERCU.lancer(t) : await posterAdmin({ action: "tresorDepart", circuit: t.circuit });   // aperçu : départ inventé, rien ne part au serveur
  if (rep && rep.ok && rep.actif) {
    Object.assign(t, { lance: true, actif: true, depuis: rep.depuis, cumul: +rep.cumul || 0 }); if (rep.p) t.p = rep.p;
    if (typeof rep.enigme === "string" && rep.enigme) Object.assign(t, { enigme: rep.enigme, indice2: rep.indice2 || null, indice3: rep.indice3 || null, enigmeCachee: false });   // v20.86 : l'énigme arrive avec le départ (serveur V97)
    if (rep.aides) Object.assign(t, { aides: true, aide: +rep.aide || 1, suivante: rep.suivante, chaudFroid: !!rep.chaudFroid });   // v21.50 : les aides déjà demandées reviennent avec la reprise (serveur V111)
    if (TRESORS && typeof rep.maintenant === "number") TRESORS.decal = rep.maintenant - Date.now();
    if (window.SONS) { try { SONS.vibrer([30, 40, 30]); } catch (e) { /* sans vibreur */ } }
    toast(rep.deja ? "⏱️ Ta recherche est déjà lancée : le chrono tourne." : reprise ? "▶️ Reprise : le chrono repart, et toi aussi, du départ du circuit." : "⏱️ C'est parti ! Le chrono tourne : trouve l'objet en Visite 3D, à l'intérieur ou à l'extérieur de la piste.");
    cameraAuDepart(); poserTresorDOM(document);
    if (pi && pi.classList.contains("en2d")) { SANS_AIDE_VUE = true; try { if (pi.classList.contains("v2")) choisirVueGP("visite"); else { const bv = document.getElementById("gp-vue"); if (bv) bv.click(); } } finally { SANS_AIDE_VUE = false; } }
    return; }
  if (rep && rep.ok && rep.trouve) { TRESORS = null; TRESORS_T = 0; chargerTresors(); return; }
  if (bt) { bt.disabled = false; bt.dataset.arme = ""; bt.innerHTML = lib.indexOf("Sûr") >= 0 ? "▶ Lancer" : lib; }
  toast((rep && rep.message) || "Départ non enregistré : réessaie.");
}
/** « ⏸️ Mettre en pause » : le serveur ferme la période active ; l'appli OUBLIE la cachette (l'objet n'existe plus) */
/** v21.38 (Théo, 01/12) · règle « quitter puis reprendre la recherche = +30 s » : codée côté serveur (Tresors.js, VS_TRESOR_REPRISE_ACTIVE) et ici.
 *  v21.50 : ABANDONNÉE par Théo (01/12) : reste éteinte, rien n'en est dit aux joueurs. (Pour la rallumer un jour : REPRISE_30 = true ici ET VS_TRESOR_REPRISE_ACTIVE = true côté serveur.) */
const REPRISE_30 = false, REPRISE_30_DES = 202701;
function reprise30(t) { return REPRISE_30 && !!t && (Number(t.saison) * 100 + Number(t.mois || 0)) >= REPRISE_30_DES; }
function annonceReprise30() {
  if (!REPRISE_30 || stock.get("versus.annonceReprise30")) return;
  const o = document.createElement("div"); o.className = "regles annonce-r30"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Nouvelle règle du trésor");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>⏱️ Nouvelle règle du trésor</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
    "<p><b>À partir de janvier, chaque reprise d'une recherche en pause ajoute 30 secondes à ton chrono.</b></p>" +
    "<p>Le premier lancement ne coûte rien. Si tu mets en pause puis que tu reprends plus tard : +30 s à chaque reprise.</p>" +
    '<p class="info">Pourquoi ? Pour que personne ne puisse repérer la carte en plusieurs fois sans que ça compte. Le bouton ⏸️ te le rappelle.</p>' +
    '<div class="btn-row"><button class="btn acc" type="button" data-r30="ok">Compris</button></div></div></div>';
  hoteFenetre().appendChild(o); const fermer = () => { o.remove(); try { stock.set("versus.annonceReprise30", "1"); } catch (e) { } };
  o.querySelector(".rg-x").addEventListener("click", fermer); o.querySelector("[data-r30]").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
}
async function arreterRecherche(t, bt) {
  if (bt) { bt.disabled = true; bt.innerHTML = "⏸️ Pause…"; }
  const rep = TRESOR_APERCU ? TRESOR_APERCU.arreter(t) : await posterAdmin({ action: "tresorArret", circuit: t.circuit });
  if (rep && rep.ok) { Object.assign(t, { actif: false, depuis: null, cumul: +rep.cumul || chronoDe(t) }); delete t.p;
    if (!TRESOR_APERCU && t.enigmeCachee !== undefined) Object.assign(t, { enigme: "", indice2: null, indice3: null, enigmeCachee: true, chaudFroid: false });   // v20.86 : en pause, l'énigme et l'indice disparaissent aussi (v21.50 : la jauge aussi ; l'aide demandée, elle, reste comptée)
    if (TRESORS && typeof rep.maintenant === "number") TRESORS.decal = rep.maintenant - Date.now();
    toast("⏸️ Recherche en pause à " + dureeChrono(t.cumul) + ". Reprends quand tu veux : tu repartiras du départ du circuit."); poserTresorDOM(document); return; }
  if (bt) { bt.disabled = false; bt.innerHTML = "⏸️ Pause"; }
  toast((rep && rep.message) || "Pause non enregistrée : réessaie.");
}
/* ---------- 💡 v21.50 (Théo, 01/12 ; serveur V111) · AIDES À LA DEMANDE ----------
   Pendant sa recherche active, dès le 1er, des aides GRADUELLES (Théo : « pour que tout le monde finisse par avoir le fragment ») : « 💡 Voir le 2e indice »,
   puis « 🧭 Voir le 3e indice » (s'il existe : le serveur dit l'aide suivante, t.suivante), puis en dernier « 🌡️ Activer la jauge chaud-froid » ; chacune
   seulement après la précédente, avec une confirmation qui dit le prix. Le serveur garde la plus forte aide demandée (elle ne s'annule pas) :
   c'est le palier de la trouvaille. Les textes et la jauge n'arrivent qu'après la demande. Le chrono continue (il ne repart pas à zéro). */
const AIDES_TXT = {
  2: { ico: "💡", bouton: "Voir le 2e indice", titre: "💡 Voir le 2e indice ?", oui: "💡 Oui, voir l'indice",
    prix: "Tu passeras <b>derrière tous ceux qui trouvent sans indice</b>, même s'ils sont plus lents que toi." },
  3: { ico: "🧭", bouton: "Voir le 3e indice", titre: "🧭 Voir le 3e indice ?", oui: "🧭 Oui, voir l'indice",
    prix: "Tu passeras <b>derrière tous ceux qui trouvent avec moins d'indices</b> (sans indice ou avec le 2<sup>e</sup> seulement), même s'ils sont plus lents que toi." },
  4: { ico: "🌡️", bouton: "Activer la jauge", titre: "🌡️ Activer la jauge chaud-froid ?", oui: "🌡️ Oui, allumer la jauge",
    prix: "C'est la dernière aide. Tu passeras <b>derrière tous ceux qui trouvent sans la jauge</b> (avec les indices seulement, ou sans rien), même s'ils sont plus lents que toi." } };
/** la fenêtre de confirmation (dans le plein écran s'il y en a un) : résout true (oui) ou false */
function confirmerAide(niveau) {
  return new Promise(ok => {
    document.querySelectorAll(".aide-conf").forEach(x => x.remove());
    const A = AIDES_TXT[niveau], o = document.createElement("div"); o.className = "regles aide-conf"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", A.titre);
    o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>' + A.titre + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
      '<p class="ac-prix">' + A.prix + "</p>" +
      "<p>Ton chrono continue, il ne repart pas à zéro. Une aide demandée ne s'annule pas.</p>" +
      '<div class="btn-row"><button class="btn ghost" type="button" data-ac="non">Non, je cherche encore</button><button class="btn acc" type="button" data-ac="oui">' + A.oui + "</button></div></div></div>";
    hoteFenetre().appendChild(o);
    let fini = false; const fin = v => { if (fini) return; fini = true; o.remove(); ok(v); };
    o.querySelector(".rg-x").addEventListener("click", () => fin(false)); o.addEventListener("click", ev => { if (ev.target === o) fin(false); });
    o.addEventListener("keydown", ev => { if (ev.key === "Escape") fin(false); });
    o.querySelector('[data-ac="non"]').addEventListener("click", () => fin(false)); o.querySelector('[data-ac="oui"]').addEventListener("click", () => fin(true));
    o.querySelector('[data-ac="non"]').focus();
  });
}
/** le palier en cours (encadré déplié) */
function aidesHTML(t) {
  if (!t || !t.aides || !t.chrono) return "";
  const n = Math.max(1, Math.min(4, +t.aide || 1));
  return '<span class="gp-aides"><small class="gp-pal p' + n + '">' + (n === 1 ? "🏅 Sans aide pour l'instant : devant ceux qui prennent une aide" : "Ton palier : " + PALIERS_TXT[n] + (n < 4 ? "" : " (toutes les aides)")) + "</small></span>";
}
/** le bouton de l'aide suivante (une seule à la fois), sur la ligne du chrono : visible même encadré replié, sans cacher l'énigme */
function aideBoutonHTML(t) {
  if (!t || !t.aides || !t.chrono) return "";
  const n = Math.max(1, Math.min(4, +t.aide || 1)), nx = typeof t.suivante === "number" ? t.suivante : n < 2 ? 2 : n < 4 ? 4 : 0, A = AIDES_TXT[nx];
  return A ? '<button class="gp-aide-b" type="button" data-aide="' + nx + '" title="Aide : tu passeras derrière ceux qui en prennent moins" aria-label="' + A.bouton + '">' + A.ico + '<span class="gp-aide-t"> ' + A.bouton + "</span></button>" : "";
}
async function demanderAide(t, niveau, bt) {
  if (!t || !rechercheActive(t)) { toast("Les aides se demandent pendant ta recherche."); return; }
  if (!(await confirmerAide(niveau))) return;
  if (bt && bt.isConnected) { bt.disabled = true; bt.textContent = "…"; }
  const rep = TRESOR_APERCU ? TRESOR_APERCU.aide(t, niveau) : await posterAdmin({ action: "tresorAide", circuit: t.circuit, niveau }).catch(() => null);   // aperçu : réponse inventée, rien ne part au serveur
  if (rep && rep.ok) {
    Object.assign(t, { aides: true, aide: +rep.aide || niveau, suivante: rep.suivante, indice2: rep.indice2 || null, indice3: rep.indice3 || null, chaudFroid: !!rep.chaudFroid });
    if (typeof rep.depuis === "number") t.depuis = rep.depuis; if (typeof rep.cumul === "number") t.cumul = rep.cumul;   // VS_TRESOR_AIDE_ZERO (éteint) : le serveur dirait si le chrono repart
    if (TRESORS && typeof rep.maintenant === "number") TRESORS.decal = rep.maintenant - Date.now();
    toast(niveau === 2 ? "💡 2e indice affiché · tu passes derrière ceux qui trouvent sans indice." : niveau === 3 ? "🧭 3e indice affiché · tu passes derrière ceux qui trouvent avec moins d'indices." : "🌡️ Jauge allumée : elle chauffe quand tu vises près de l'objet.");
    poserTresorDOM(document); return; }
  if (bt && bt.isConnected) { bt.disabled = false; bt.textContent = AIDES_TXT[niveau].ico + " " + AIDES_TXT[niveau].bouton; }
  toast((rep && rep.message) || "Aide non enregistrée : réessaie.");
}
/** v20.74 · pause automatique quand on quitte l'appli (onglet caché, page fermée) : « arrêt » envoyé en keepalive ; au retour, on relit le serveur.
 *  Si l'arrêt n'a pas pu partir (pas de réseau), le serveur n'a rien reçu : le temps continue (dit dans la règle). */
let TRESOR_QUITTE = false;
function pauseAuto() {
  if (TRESOR_APERCU || !TRESORS || typeof apiUrl !== "function") return;
  TRESORS.l.filter(t => t.chrono && t.actif).forEach(t => {
    try { fetch(apiUrl(), { method: "POST", keepalive: true, body: JSON.stringify({ cle: stock.get(CLES.cle), action: "tresorArret", circuit: t.circuit }) }).catch(() => {}); TRESOR_QUITTE = true; } catch (e) { /* tant pis : le temps continue */ }
  });
}
function retourAppli() { if (!TRESOR_QUITTE || TRESOR_APERCU) return; TRESOR_QUITTE = false; TRESORS = null; TRESORS_T = 0; try { chargerTresors(); } catch (e) { /* hors connexion */ } }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") pauseAuto(); else retourAppli(); });
window.addEventListener("pagehide", pauseAuto);
/** le 1er du mois suivant (v20.84 : ou dès que tous les pilotes ont trouvé) : l'annonce du vainqueur définitif du trésor (une fois par appareil) */
function annoncerVainqueurTresor() {
  if (!TRESORS || TRESOR_APERCU || typeof aujNum !== "function") return;
  const kAuj = Math.floor(aujNum() / 100), kPrec = (k => k % 100 === 1 ? k - 89 : k - 1)(kAuj);
  const t = TRESORS.l.find(x => x.chrono && x.final && x.vainqueur && (x.saison * 100 + x.mois === kPrec || (x.fige && x.saison * 100 + x.mois === kAuj))); if (!t) return;
  const cle = "versus.tresorVainqueur." + t.circuit; if (stock.get(cle)) return;
  if (typeof f1Actif === "function" && f1Actif()) {   // 📬 2027 : dans la file du 1er ; le trésor du mois passé est dans le bilan des jeux
    if (f1DansBilan(t.saison * 100 + t.mois)) { f1Calculer(); return; }
    f1Inscrire("tresor-" + t.circuit, 25, () => { if (stock.get(cle)) return false; stock.set(cle, "1"); return ouvrirAnnonceTresor(t); }); return; }
  if ([...document.querySelectorAll(".revel, .regles, .tuto, [aria-modal=true]")].some(x => x.getClientRects().length)) { setTimeout(annoncerVainqueurTresor, 2500); return; }   // v20.74 : une fenêtre à la fois (on attend qu'elle se ferme)
  stock.set(cle, "1"); ouvrirAnnonceTresor(t);
}
/** la fenêtre de l'annonce (aussi « Voir » depuis le bilan des jeux, js/26-file-du-1er.js) ; aucune mémoire ici */
function ouvrirAnnonceTresor(t) {
  const kT = t.saison * 100 + t.mois, dansMois = (t.chercheurs || []).filter(x => !x.j || Math.floor(x.j / 100) <= kT), rgMoi = dansMois.findIndex(x => x.nom === (moiVrai() || "")) + 1;
  const v = t.vainqueur, moi = moiVrai() || "", noel = typeof TRESOR_NOEL !== "undefined" && t.circuit === TRESOR_NOEL, mois = MOIS_L ? MOIS_L[t.mois - 1] : "";
  const o = document.createElement("div"); o.className = "revel cb-or tv-rev" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "1er du classement du trésor");
  o.innerHTML = '<div class="rv-c cbo-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">🏆 Fouille ' + (/^[aeiou]/i.test(String(mois)) ? "d'" : "de ") + esc(mois) + " · résultat définitif</span>" +
    "<h3>" + (noel ? "🎁 Plaque dorée Chercheur de Noël" : "🏆 Éclat doré de " + esc(mois)) + '</h3><p class="cbo-grave"><b>' + esc(v.nom) + "</b>" + (typeof v.s === "number" ? " en " + dureeChrono(v.s) : "") + (palierDe(t, (t.chercheurs || []).find(x => x.nom === v.nom)) ? " · " + PALIERS_TXT[palierDe(t, (t.chercheurs || []).find(x => x.nom === v.nom))] : "") + "</p>" +
    (t.fige ? '<p class="tv-fige">Les ' + nbPilotesTresor(t) + " pilotes ont trouvé : c'est décidé tout de suite !</p>" : "") +
    '<p class="cbo-flair">' + (v.nom === moi ? "C'est toi, le 1er du classement ! " + (noel ? "La plaque dorée est à toi pour toujours." : "Ton éclat devient or · 🎮 +5 au classement des jeux.") : rgMoi >= 2 && !noel ? "Ton éclat : " + texteMedaille(medailleDe(rgMoi)) + (rgMoi <= 4 ? " · 🎮 +" + [5, 3, 2, 1][rgMoi - 1] + " au classement des jeux." : ".") : "Moins d'aide, puis le plus petit temps : c'est le 1er du classement qui l'emporte. Rendez-vous à la prochaine fouille !") + "</p>" +
    '<div class="btn-row">' + (noel && v.nom === moi && typeof btnEquiper === "function" ? btnEquiper("plaque", "chercheuror") : "") + '<button class="btn ghost" type="button" data-cb-ok>Génial !</button></div></div>';
  hoteFenetre().appendChild(o);
  const t0 = Date.now(), fermer = () => { o.remove(); try { rendreVue(vueActive()); } catch (er) { } };
  o.addEventListener("click", ev => { if (ev.target === o && Date.now() - t0 > 1500) fermer(); });
  o.querySelector("[data-cb-ok]").addEventListener("click", fermer);
  if (typeof brancherEquiper === "function") brancherEquiper(o, () => o.remove());
  if (v.nom === moi) try { confettis("trophees"); } catch (er) { /* sans fête */ }
  return o;
}
/** v20.84 (Théo, 26/11) · la règle en IMAGES, pas une longue liste : 4 étapes, ce que tu gagnes, quand c'est décidé, coincé ?
 *  Décembre 2026 (tour de chauffe) : la plaque dorée Chercheur de Noël seulement, rien de 2027 (aucun mot sur les récompenses de la saison). */
function htmlRegleTresor() {
  const saison = typeof saisonJouee === "function" && saisonJouee(), n = (typeof D !== "undefined" && D && D.personnes && D.personnes.length) || 5;
  const et = (num, ico, t, p) => '<li class="tr-e"><span class="tr-n">' + num + '</span><span class="tr-i" aria-hidden="true">' + ico + "</span><b>" + t + "</b><small>" + p + "</small></li>";
  const gain = (c, ico, t) => '<li class="tr-g ' + c + '"><span aria-hidden="true">' + ico + "</span><span>" + t + "</span></li>";
  return '<div class="tr-regle">' +
    '<ol class="tr-etapes">' +
      et("1", "🗝️", "Je lance ma recherche", "L'énigme apparaît et le chrono démarre. Avant : rien à lire, rien à préparer.") +
      et("2", "🧭", "Cherche", "Lis l'énigme, puis trouve l'objet dans la Visite 3D. Il peut être <b>à l'intérieur ou à l'extérieur de la piste</b>.") +
      et("3", "⏸️", "Mettre en pause", "Tout disparaît : énigme, indice, objet. À chaque reprise, tu repars du départ et tout revient. Tu quittes l'appli ? Pause toute seule.") +
      et("4", "✅", "Trouvé !", "Touche l'objet : ton temps s'affiche dans le classement, et l'énigme reste à toi en souvenir.") + "</ol>" +
    '<p class="tr-k">🏆 Ce que tu gagnes</p>' + htmlAGagnerTresor(saison) +
    (saison ? '<ul class="tr-gains">' + gain("m-or", "🥇", "or") + gain("m-argent", "🥈", "argent") + gain("m-bronze", "🥉", "bronze") + gain("m-fer", '<i class="tc-md tc-n m-fer">4</i>', "fer") + gain("m-pierre", '<i class="tc-md tc-n m-pierre">5</i>', "pierre") + "</ul>" +
        "<p class=\"tr-p\">Le 1er du classement gagne. Ton éclat de la Coupe selon ta place : 1<sup>er</sup> or, 2<sup>e</sup> argent, 3<sup>e</sup> bronze, 4<sup>e</sup> fer, puis pierre. Pas trouvé : rien.</p>" +
        '<p class="tr-p">🎮 Classement des jeux : 5, 3, 2 et 1 points aux 4 premiers.</p>'
      : '<p class="tr-noel">🎄 Décembre = <b>entraînement</b> : ne compte pas encore pour 2027.</p>' +
        '<ul class="tr-gains">' + gain("m-or", "🎁", "plaque dorée <b>Chercheur de Noël</b> au 1er du classement") + gain("m-plaque", "🎅", "plaque Chercheur de Noël pour chaque trouveur") + "</ul>" +
        '<p class="tr-p">Le 1er du classement gagne. Pas trouvé : rien.</p>') +
    '<p class="tr-k">🧭 Moins tu as d\'aide, plus tu passes devant</p><ol class="tr-paliers"><li><b>1</b><span>Sans indice : devant tout le monde</span></li><li><b>2</b><span>Avec le 💡 2<sup>e</sup> indice</span></li><li><b>3</b><span>Avec la 🌡️ jauge chaud-froid (la dernière aide)</span></li></ol>' +
      '<p class="tr-p">Les aides sont là <b>quand tu veux</b>, pendant ta recherche. Chaque aide te fait passer <b>derrière ceux qui en ont pris moins</b>, même s\'ils sont plus lents. Puis, dans le même palier, le plus petit temps.</p>' +
    '<p class="tr-k">⏱️ Quand c\'est décidé</p><p class="tr-p">Dès que les ' + n + " pilotes ont trouvé : tout de suite. Sinon : le dernier soir du mois, à minuit" + (saison ? "" : " (le 31 décembre)") + ". Avant, le classement est provisoire. À égalité, le premier arrivé.</p>" +
    '<p class="tr-k">🤔 Coincé ?</p><p class="tr-p">Pendant ta recherche, les aides se débloquent une par une, si tu n\'y arrives pas : <b>💡 Voir le 2<sup>e</sup> indice</b>, puis en dernier <b>🌡️ Activer la jauge chaud-froid</b>. Avec tout ça, tout le monde finit par trouver ! Ton chrono continue ; une aide demandée ne s\'annule pas.</p></div>';
}
/* 🎁 (Théo, 09/12/2026) « à chaque fois qu'il y a quelque chose à gagner, tu le mets en flou » : les récompenses de la fouille en petites images FLOUES
   (flou CSS fixe, mêmes classes que l'aperçu flou du Roi de Noël : .av-roi-flou / .av-rf-o / .av-rf-i), le nom en clair, nettes une fois gagnées.
   Jamais le contenu d'un éclat ni l'endroit d'un trésor : un éclat GÉNÉRIQUE dessiné ici, rien d'autre. */
const ECLAT_GENERIQUE = '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M8 30L14 6L31 11L34 27L19 35Z" fill="#E9C46A" stroke="#7A5410" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 6L19 20L31 11M19 20L19 35M19 20L8 30M19 20L34 27" stroke="#FFF1C1" stroke-width="1" fill="none" opacity=".7"/></svg>';
function htmlAGagnerTresor(saison) {
  let moi = "", own = new Set(); try { moi = moiVrai() || ""; own = moi && typeof debloques === "function" ? debloques(moi) : own; } catch (e) { }
  const bout = (x, lib, pris) => '<span class="av-rf-o' + (pris ? " net" : "") + '"><span class="av-rf-i" aria-hidden="true">' + x + "</span><small>" + lib + (pris ? " ✓" : "") + "</small></span>";
  const pq = id => { try { return (typeof plaqueEmail === "function" && plaqueEmail(id, { deux: true, max: 7 })) || (typeof vignetteItem === "function" ? vignetteItem("plaque", id, moi, {}) : "") || "🏷️"; } catch (e) { return "🏷️"; } };
  let h;
  if (saison) { let ec = 0; try { ec = typeof eclatsDe === "function" && moi ? eclatsDe(moi) || 0 : 0; } catch (e) { }
    h = bout(ECLAT_GENERIQUE, "un éclat de la Coupe", ec > 0); }   // Théo, 12/12/2026 : plus de titre 🗝️ Flair (devenu 🚀 la Fusée, côté Bourse)
  else h = bout(pq("chercheur"), "plaque Chercheur de Noël", own.has("plaque.chercheur")) + bout(pq("chercheuror"), "la version dorée", own.has("plaque.chercheuror"));
  return '<div class="av-roi-flou tr-agagner" role="group" aria-label="À gagner à la chasse au trésor : image floue tant que ce n\'est pas gagné"><b>🎁 À gagner</b><div class="av-rf-l fa-ag">' + h + "</div></div>";
}
/** la règle dans 📖 Règles (section Course) */
const FIN_JEUX_2027 = 20280101;   // 🔗 2028 (décision 3) : dès le 1/1/2028, les règles ne promettent plus de trésor, de grand jeu ni de ticket (il n'y en a plus)
function regleTresor() {
  if (aujNum() >= FIN_JEUX_2027 && !apercuSaison()) return "";
  // Théo, 26/11 : aussi dans l'aperçu admin « Tout afficher » (avant le 1er décembre) ; la règle seule, jamais une énigme
  if (!(typeof aujNum === "function" && aujNum() >= TRESOR_DEBUT) && !(typeof apercuSaison === "function" && apercuSaison())) return "";
  return '<li id="rg-tresor" class="rg-tresor"><b>🗝️ Chasse au trésor</b> : chaque mois, un objet caché dans le décor de la Visite 3D.' + htmlRegleTresor() + "</li>";
}
function tresorDuCircuit(ci) { if (!TRESORS) return null; const t = TRESORS.l.find(x => x.circuit === ci); return t && TRESORS.trouves.indexOf(ci) < 0 ? t : null; }
/** v16.66 · classement des chercheurs du circuit (qui et quel jour, jamais où) */
function chercheursTxt(t) {
  const l = (t && t.chercheurs) || []; if (!l.length) return "Personne ne l'a encore trouvé." + (t && t.chrono ? " Le 1er du classement gagne." : "");
  const j = x => x.j ? " (" + (x.j % 100) + " " + MOIS[Math.floor(x.j / 100) % 100 - 1] + ")" : "";
  const chrono = l.some(x => typeof x.s === "number");   // v20.74 : classement par temps (serveur V92)
  return (chrono ? "Classement : " : "Trouvé par : ") + l.map((x, k) => (k ? "" : "🥇 ") + (k ? (k + 1) + ". " : "") + esc(x.nom) + (typeof x.s === "number" ? " ⏱️ " + dureeChrono(x.s) : j(x))).join(" · ");
}
const TRESOR_SVG = {
  talkie: '<svg viewBox="-12 -16 24 32"><rect x="2.6" y="-15" width="2" height="11" rx="1" fill="#2A2A2E" stroke="#111" stroke-width=".6"/><rect x="-6.5" y="-6" width="13" height="20" rx="2.4" fill="#26262C" stroke="#0A0A0C" stroke-width="1"/><rect x="-4.5" y="-3.6" width="9" height="5" rx="1" fill="#9AD8A8" stroke="#0A0A0C" stroke-width=".6"/><circle cx="-3.2" cy="-4.8" r="1" fill="#FF3030"/>' + [4, 6.4, 8.8, 11.2].map(y => '<path d="M-4 ' + y + 'H4" stroke="#55555C" stroke-width="1.2" stroke-linecap="round"/>').join("") + '</svg>',
  chouette: '<svg viewBox="-12 -14 24 28"><path d="M-7 -8L-5 -13L-2 -9H2L5 -13L7 -8C9 -3 9 6 6 10C3 13 -3 13 -6 10C-9 6 -9 -3 -7 -8Z" fill="#E9B53A" stroke="#7A5410" stroke-width="1"/><path d="M-5 2Q0 6 5 2M-4 6Q0 9 4 6" stroke="#9A6A10" stroke-width=".8" fill="none"/><circle cx="-3.2" cy="-5" r="2.8" fill="#FFF3C8" stroke="#7A5410" stroke-width=".7"/><circle cx="3.2" cy="-5" r="2.8" fill="#FFF3C8" stroke="#7A5410" stroke-width=".7"/><circle cx="-3.2" cy="-5" r="1.2" fill="#2A1A08"/><circle cx="3.2" cy="-5" r="1.2" fill="#2A1A08"/><path d="M-1 -2.4L0 -.4L1 -2.4Z" fill="#B07A1E"/><path d="M-3 11.5V13M0 11.8V13.4M3 11.5V13" stroke="#7A5410" stroke-width="1"/></svg>',
  vif: '<svg viewBox="-20 -12 40 24"><path d="M-4 -1C-10 -9 -18 -9 -19 -6C-15 -5 -12 -2 -5 2Z" fill="#FFFDF2" stroke="#C9B98A" stroke-width=".8"/><path d="M4 -1C10 -9 18 -9 19 -6C15 -5 12 -2 5 2Z" fill="#FFFDF2" stroke="#C9B98A" stroke-width=".8"/><circle r="6" fill="#F2C230" stroke="#9A6A10" stroke-width="1"/><path d="M-4 -2Q0 1 4 -2" stroke="#9A6A10" fill="none" stroke-width=".8"/><circle cx="-2" cy="-2.5" r="1.6" fill="#FFF3B8"/></svg>',
  gemme: '<svg viewBox="-12 -12 24 24"><path d="M-7 -4L-3 -9H3L7 -4L0 10Z" fill="#FF8A1F" stroke="#8A3A05" stroke-width="1"/><path d="M-7 -4H7M-3 -9L-2 -4L0 10M3 -9L2 -4L0 10" stroke="#FFD08A" stroke-width=".7" fill="none"/><path d="M-3 -8L-5 -4.5" stroke="#FFF2D6" stroke-width="1.2"/></svg>',
  fiole: '<svg viewBox="-12 -14 24 28"><rect x="-2.4" y="-13" width="4.8" height="3.4" rx="1" fill="#C8A070"/><path d="M-2 -10V-5C-6 -3 -7 1 -7 5C-7 10 -4 12 0 12C4 12 7 10 7 5C7 1 6 -3 2 -5V-10Z" fill="#7FC6FF" stroke="#1F4E86" stroke-width="1"/><path d="M-6.4 4C-4 6 4 6 6.4 4C6.4 9 4 11 0 11C-4 11 -6.4 9 -6.4 4Z" fill="#3A8AE0"/><rect x="-4.6" y="-1.6" width="9.2" height="4.4" rx=".6" fill="#FFFDF2" stroke="#B8203A" stroke-width=".6"/><path d="M-3 .6H3" stroke="#B8203A" stroke-width=".9"/></svg>',
  molette: '<svg viewBox="-14 -14 28 28"><g transform="rotate(-35)"><path d="M-2 -6H2V9A2 2 0 0 1 -2 9Z" fill="#E9B53A" stroke="#7A5410" stroke-width="1"/><path d="M-6 -12A6.5 6.5 0 0 0 6 -12L3.4 -12V-8.6H-3.4V-12Z" transform="translate(0 4)" fill="#F2C94C" stroke="#7A5410" stroke-width="1"/><path d="M-1 -4V8" stroke="#FFF1B8" stroke-width=".9"/></g></svg>',
  krys: '<svg viewBox="-14 -14 28 28"><path d="M-6 7C-5 -4 3 -10 11 -12C6 -7 1 -1 -2 8Z" fill="#F7F1E2" stroke="#8A7A5A" stroke-width="1"/><path d="M-4 5C-2 -3 3 -8 8 -10" stroke="#FFFFFF" stroke-width=".9" fill="none"/><path d="M-7.5 6.5L-1 9" stroke="#C8A050" stroke-width="2" stroke-linecap="round"/><path d="M-5.6 8.2L-8.4 13L-5.8 13.8L-3.4 9" fill="#5A3420" stroke="#2A1408" stroke-width=".7"/></svg>',
  droide: '<svg viewBox="-12 -14 24 28"><path d="M-6 -2A6 6 0 0 1 6 -2Z" fill="#D4DAE2" stroke="#3A4250" stroke-width=".9"/><rect x="-6" y="-2" width="12" height="11" rx="1.4" fill="#F4F6F8" stroke="#3A4250" stroke-width=".9"/><rect x="-3.6" y="1" width="7.2" height="2.4" fill="#2A5AD8"/><rect x="-3.6" y="5" width="3" height="2" fill="#2A5AD8"/><circle cx="1.4" cy="-4.4" r="1.2" fill="#1A1E28"/><circle cx="1.4" cy="-4.4" r=".5" fill="#FF4A4A"/><rect x="-9" y="0" width="2.6" height="11" rx=".8" fill="#E8ECEF" stroke="#3A4250" stroke-width=".8"/><rect x="6.4" y="0" width="2.6" height="11" rx=".8" fill="#E8ECEF" stroke="#3A4250" stroke-width=".8"/></svg>',
  graine: '<svg viewBox="-12 -12 24 26"><circle r="11" fill="#E8C8FF" opacity=".35"/><path d="M-7 1A7 7 0 0 1 7 1Q3.5 3 0 2Q-3.5 3 -7 1Z" fill="#FFFFFF" stroke="#B88AE8" stroke-width=".9"/><path d="M-4.5 2.4Q-6 7 -4 12M-1.5 2.6Q-2 8 -.5 13M1.5 2.6Q2 8 .5 13M4.5 2.4Q6 7 4 12" stroke="#F8DCFF" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M-3.6 -2.4Q-1 -5 2.4 -4" stroke="#FFFFFF" stroke-width="1.2" fill="none" opacity=".9"/></svg>',
  anneau: '<svg viewBox="-12 -12 24 24"><ellipse rx="8.6" ry="6" fill="none" stroke="#7A4A0E" stroke-width="4.6"/><ellipse rx="8.6" ry="6" fill="none" stroke="#F6C84A" stroke-width="3"/><path d="M-6.4 -3.6Q0 -6.8 6.4 -3.6" stroke="#FFF4C0" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>',
  toque: '<svg viewBox="-12 -13 24 26"><path d="M-6.5 9V2C-11 1.4 -11.6 -5.2 -7 -5.8C-6.6 -10.6 -1.4 -11.4 0 -8.2C1.4 -11.4 6.6 -10.6 7 -5.8C11.6 -5.2 11 1.4 6.5 2V9Z" fill="#FFFFFF" stroke="#4A4A42" stroke-width="1"/><path d="M-6.5 5H6.5" stroke="#C9C9C0" stroke-width="1"/><path d="M-3 2V-3M0 2V-4M3 2V-3" stroke="#DADAD2" stroke-width=".8" stroke-linecap="round"/><rect x="-6.5" y="5" width="13" height="4" fill="#F2EFE6" stroke="#4A4A42" stroke-width="1"/></svg>',
  bonbon: '<svg viewBox="-12 -12 24 24"><circle r="11.5" fill="#FFE07A" opacity=".35"/><circle r="9" fill="#FF7EB6" stroke="#7A2A4A" stroke-width="1"/><path d="M-8.6 -2.6Q0 -6 8.6 -2.6" stroke="#FFD04A" stroke-width="2.6" fill="none"/><path d="M-9 1.4Q0 -1.6 9 1.4" stroke="#7EC8F0" stroke-width="2.6" fill="none"/><path d="M-7.6 5Q0 2.6 7.6 5" stroke="#B6E36A" stroke-width="2.4" fill="none"/><path d="M-6.8 -6Q0 -8.6 6.8 -6" stroke="#FF9A2A" stroke-width="2" fill="none"/><path d="M-4.6 -4.6A6 6 0 0 1 0 -6.8" stroke="#FFFFFF" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  cle: '<svg viewBox="-14 -14 28 28"><path d="M-12.5 -13Q-13 -3 -6.2 -5.6" fill="none" stroke="#4A2E18" stroke-width="1.4"/><g transform="rotate(45)"><circle cx="-6" r="4.4" fill="#C8A868" stroke="#4A3418" stroke-width="1"/><circle cx="-6" r="1.9" fill="#2A1E12"/><path d="M-7.8 -3.2A4 4 0 0 1 -3 -2.4" fill="none" stroke="#FFF0C0" stroke-width=".8"/><rect x="-1.8" y="-1.2" width="13" height="2.4" rx=".9" fill="#C8A868" stroke="#4A3418" stroke-width=".9"/><path d="M6.6 1.2V5.4H8.6V3.6H10.4V1.2Z" fill="#C8A868" stroke="#4A3418" stroke-width=".9"/></g></svg>'
};
/** trésor compact, 26/11 · le petit chevron de l'encadré (▾ replié, ▴ déplié) ; un toucher sur l'encadré le déplie ou le replie */
const PLIE_TRESOR = '<span class="gp-plie" aria-hidden="true"></span>';
function plierTresor(en) { const o = en.classList.toggle("ouverte"); en.setAttribute("aria-expanded", String(o)); if (o) en.scrollTop = 0; }
/** 🗝️ (Théo, 15/12/2026, A_FAIRE 24 : « la fouille et son classement ne doivent pas être affichés au niveau de la Bourse pour 2027 mais dans l'onglet Jeux ») ·
 *  une fouille de la saison 2027 : hors recherche, rien d'elle sur la page Bourse (ni bloc « trouvé », ni « ⏱️ Classement du trésor », ni rappel) ;
 *  son classement s'ouvre depuis 🎮 Jeux (tuile « ✅ Effectuée », 🏆 Classement). Décembre 2026 (la chauffe) aussi (Théo, 15/12, 19 h). Test outils-tests/tfouille-2027.js */
function fouilleDansJeux(t) { return !!t && Number(t.saison) * 100 + Number(t.mois) >= 202612; }   // Théo, 15/12/2026, 19 h : « pour la fouille de la chauffe, fais-le aussi comme ça, ça me donne un aperçu » (décembre 2026 compris)
/** dès décembre 2026 (Théo, 15/12, 20 h, capture entourée : « 1 trésor trouvé » à enlever aussi pendant la chauffe ; date simulée comprise) : le compteur « 🗝️ n trésors · 🏆 Coupe n/12 » quitte l'en-tête de la Bourse (la Coupe : 🎮 Jeux › 🎖️ Butin) */
function saisonJeux27() { try { return aujNum() >= 20261201; } catch (e) { return false; } }
/** le circuit de la fouille ouverte par « 🗝️ Fouiller » (🎮 Jouer, js/18-jeux.js jxAllerFouille) : en 2027, l'encadré « ▶ Lancer » n'apparaît que là */
var FOUILLE_ICI = null;
/** 28/12/2026 (check-up) : un autre jeu tient la carte (orientation, photo, enquête) → l'encadré du trésor ne se pose pas par-dessus (il recouvrait le chrono de la course) */
function carteOccupee() { try { return !!(typeof ORI !== "undefined" && ORI || typeof PH_PP !== "undefined" && PH_PP || typeof ENQ !== "undefined" && ENQ.jeu); } catch (e) { return false; } }
/** pose (ou retire) le compteur, l'énigme du mois et l'objet dans la page Course ; sans rien recalculer d'autre */
function poserTresorDOM(v) {
  const pi = (v || document).querySelector ? (v || document).querySelector("#gp-piste") : null; if (!pi) return;
  setTimeout(() => { if (GP_INST) majVoituresVisite(GP_INST.api, document.getElementById("gp-piste")); }, 0);   // v21.38 : recherche lancée / en pause → F1 rangées / revenues, même si la 3D dormait
  if (TRESOR_APERCU && pi.dataset.circuit !== TRESOR_APERCU.ci) quitterApercuTresor(false);   // v17.35 : autre circuit affiché → l'aperçu s'arrête, l'état réel revient
  const AP = TRESOR_APERCU;
  pi.querySelectorAll(".gp-tresor, .gp-enigme, .gp-tresor-appel, .gp-jauge, .tap-band").forEach(e => e.remove()); pi.classList.remove("avec-enigme", "avec-appel"); TRESOR_EL = null; sonChaleur(-1); majChronoTresor();
  if (carteOccupee()) return;
  if (AP) { if (!AP.joueur) apBandeau(pi); apCachette(); }
  const met = document.querySelector(".gp-h .gp-met"), cpt = met && met.querySelector(".gp-tresors"), ga = GP_INST && GP_INST.api;
  if (!TRESORS || !(AP || tresorsOuverts())) { if (cpt) cpt.remove(); return; }
  const sans27 = !AP && saisonJeux27(); if (sans27 && cpt) cpt.remove();   // 2027 : le compteur part dans 🎮 Jeux (🎖️ Butin › 🏆 Coupe brisée)
  const n = TRESORS.total || 0, txt = "🗝️ " + n + " trésor" + (n > 1 ? "s" : "") + " trouvé" + (n > 1 ? "s" : "");
  const cp = coupeDonnees(), txt2 = txt + (cp ? " · 🏆 Coupe " + cp.n + "/12" : "");   // v20.42 : la Coupe brisée (saison 2027), un toucher l'ouvre
  if (met && !sans27) { if (cpt) cpt.textContent = txt2; else met.insertAdjacentHTML("beforeend", ' <span class="gp-tresors"' + (cp ? ' role="button" tabindex="0" title="Ouvrir la Coupe brisée"' : "") + ">" + txt2 + "</span>");
    const c2 = met.querySelector(".gp-tresors"); if (c2 && cp && !c2.dataset.coupe) { c2.dataset.coupe = "1"; c2.classList.add("lien-coupe"); c2.addEventListener("click", ev => { ev.stopPropagation(); ouvrirCoupe(); }); c2.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrirCoupe(); } }); } }
  const tc = TRESORS.l.find(x => x.circuit === pi.dataset.circuit); if (!tc) return;
  const t = tresorDuCircuit(pi.dataset.circuit), parti = rechercheActive(t), ind = (tc.indice2 ? '<b class="gp-indice">💡 ' + esc(tc.indice2) + "</b>" : "") + (tc.indice3 ? '<b class="gp-indice">🧭 ' + esc(tc.indice3) + "</b>" : ""),   /* v21.50 : 3e indice (demandé) */ cf = !!(t && tc.chaudFroid && parti);   // v20.74 : jauge et objet seulement pendant sa recherche   // v17.35 : jauge chaud-froid (v21.50, serveur V111 : seulement si le joueur l'a demandée)
  if (!AP && fouilleDansJeux(tc) && !(t && (t.lance || parti || FOUILLE_ICI === tc.circuit))) return;   // 2027 : hors recherche, rien de la fouille sur la Bourse (classement : 🎮 Jeux)
  if (!t) {   // déjà trouvé : plus d'objet, mais l'énigme résolue et le classement des chercheurs restent consultables
    const l0 = tc.chercheurs || [], rg0 = l0.findIndex(x => x.nom === (moiVrai() || "")) + 1, moiX = rg0 ? l0[rg0 - 1] : null;   // v20.84 : mon temps et ma place, tout de suite
    const resume = moiX && typeof moiX.s === "number" ? "Trouvé en " + dureeChrono(moiX.s) + (palierDe(tc, moiX) ? " · " + PALIERS_TXT[palierDe(tc, moiX)] : "") + " · " + (rg0 === 2 || rg0 === 3 ? MED_ICO[rg0 - 1] + " " : "") + rangRapide(rg0) + (tc.chrono && !tc.final ? " pour l'instant" : "") : "Trésor trouvé !";
    pi.insertAdjacentHTML("beforeend", '<div class="gp-enigme trouvee" aria-expanded="false">✅ <i>' + resume + "</i>" + PLIE_TRESOR + '<div class="gp-chercheurs">' + (tc.enigme && !tc.enigmeCachee && tc.chrono ? '<p class="tc-souv">🗝️ <i>' + esc(tc.enigme) + "</i></p>" : "") + classementTresorHTML(tc) + '<button class="tc-aide" type="button">❔ Comment ça marche</button></div></div>' +
      '<button class="gp-tresor-appel trouve" type="button">✅ ' + esc(resume) + " · <b>⏱️ Classement du trésor</b><small>" + (tc.final ? "Résultat définitif." : (l0.length) + " sur " + nbPilotesTresor(tc) + " ont trouvé · en direct") + "</small></button>");
    const en0 = pi.querySelector(".gp-enigme"); pi.classList.add("avec-enigme"); TRESOR_EL = { pi, b: null, en: en0, t: tc, vu: false, pris: true };
    en0.addEventListener("click", () => plierTresor(en0)); if (ga) majTresor(ga, pi);
    en0.querySelector(".tc-aide").addEventListener("click", ev => { ev.stopPropagation(); aideTresor(); });
    pi.classList.add("avec-appel"); pi.querySelector(".gp-tresor-appel.trouve").addEventListener("click", ev => { ev.stopPropagation(); ouvrirClassementTresor(tc.circuit); });
    if (!AP) directTresor(); return;
  }
  /* v16.67 · rappel en carte 2D (vue par défaut) : un trésor attend sur ce circuit → un toucher ouvre la Visite 3D (validé par le Conseil) */
  const premiere = !stock.get("versus.tresorAide");
  const chr = t.chrono && parti ? '⏱️ <span class="gp-chr">' + dureeChrono(chronoDe(t)) + "</span> · " : t.chrono && t.lance ? "⏸️ En pause à " + dureeChrono(chronoDe(t)) + " · " : "";   // v20.74 : le chrono tourne (ou en pause)
  const nTr = (t.chercheurs || []).length, best = nTr && typeof t.chercheurs[0].s === "number" ? " · en tête : " + dureeChrono(t.chercheurs[0].s) + (palierDe(t, t.chercheurs[0]) ? " · " + PALIERS_TXT[palierDe(t, t.chercheurs[0])] : "") : "";   // v20.84 : le temps à battre, en direct
  /* v20.86 (Théo, anti-préparation, serveur V96) : l'énigme et le 2e indice n'existent QUE pendant la recherche (comme l'objet) ; avant : « Prêt ? » */
  const cache = !!t.chrono && !parti && (!!t.enigmeCachee || !t.enigme);
  pi.insertAdjacentHTML("beforeend", '<button class="gp-tresor-appel" type="button">' + chr + (cf ? "🌡️ Jauge chaud-froid allumée · " : ind ? "💡 2e indice · " : chr ? "" : "🗝️ Un trésor se cache ici · ") + "<b>" + (parti ? "Chercher en 3D" : t.lance ? "Reprendre en 3D" : t.chrono ? "lance ta recherche en 3D" : "Lire l'énigme en 3D") + "</b>" +
    (!parti ? "<small>" + (t.lance ? "À chaque reprise (▶️), tu repars du départ du circuit." : t.chrono ? "L'énigme apparaît au lancement : le chrono compte le temps de la comprendre et de trouver." : "Le chrono ne part que quand tu touches 🗝️ Je lance ma recherche.") + "</small>" : premiere ? "<small>Zoome au maximum, au ras du sol.</small>" : "") +
    (t.chrono && nTr ? '<small class="tc-mini">⏱️ ' + nTr + " sur " + nbPilotesTresor(t) + " ont trouvé" + best + "</small>" : "") + "</button>");
  pi.classList.add("avec-appel");
  pi.querySelector(".gp-tresor-appel").addEventListener("click", ev => { ev.stopPropagation(); if (!AP) stock.set("versus.tresorAide", "1"); /* aperçu : rien de gardé */ if (pi.classList.contains("v2")) { choisirVueGP("visite"); return; } const bv = document.getElementById("gp-vue"); if (bv && pi.classList.contains("en2d")) bv.click(); });
  /* v20.74 : en tête de l'encadré, le bouton « 🗝️ Je lance ma recherche » (avant) ou le chrono qui tourne (pendant) */
  const estNoel = typeof TRESOR_NOEL !== "undefined" && t.circuit === TRESOR_NOEL;
  /* trésor compact, 26/11 (Théo) · replié par défaut : une pastille « 🗝️ Trésor · ▶ Lancer » (09/12/2026 : une seule clé) (ou le chrono, ou la pause) ; un toucher déplie l'explication courte, le classement et « ❔ Comment ça marche ».
     Pendant la recherche, l'énigme et les indices restent affichés (repliés compris). Le long texte des règles est dans « Comment ça marche ». */
  const rp30 = reprise30(t); if (rp30) setTimeout(annonceReprise30, 600);   // v21.38 · règle « reprise = +30 s » (ÉTEINTE tant que Théo n'a pas décidé, voir REPRISE_30)
  const lance = !t.chrono ? "" : parti ? '<span class="gp-lance on">⏱️ <b class="gp-chr">' + dureeChrono(chronoDe(t)) + '</b><button class="gp-arret" type="button" aria-label="Mettre en pause">⏸️ Pause' + (rp30 ? " <small>(+30 s à la reprise)</small>" : "") + "</button>" + aideBoutonHTML(t) + PLIE_TRESOR + "<small>Le 1er du classement gagne · définitif " + quandDecide(t) + "</small></span>"
    : t.lance ? '<span class="gp-lance pause">⏸️ <b>' + dureeChrono(chronoDe(t)) + '</b><button class="gp-lancer" type="button">▶️ Reprendre' + (rp30 ? " (+30 s)" : "") + "</button>" + PLIE_TRESOR + "<small>En pause : l'énigme, l'indice et l'objet ont disparu. À chaque reprise, ils reviennent et tu repars du départ du circuit." + (rp30 ? " Chaque reprise ajoute 30 s à ton chrono (anti-triche)." : "") + "</small></span>"
    : '<span class="gp-lance"><b class="gp-tag">🗝️ Trésor</b><button class="gp-lancer" type="button" aria-label="Je lance ma recherche">▶ Lancer</button>' + PLIE_TRESOR + "<small>Le chrono part au lancement, avec l'énigme" + (estNoel ? " · le 1er du classement gagne la plaque dorée Chercheur de Noël" : "") + ".</small></span>";
  pi.insertAdjacentHTML("beforeend", '<div class="gp-enigme ' + (parti ? "actif" : "repos") + '" aria-expanded="false" title="Chasse au trésor : touche pour déplier ou replier">' + lance + '<span class="gp-txt">' + (ind && !cache ? "💡" : "🗝️") + ' <i>' + (cache ? "Un trésor est caché sur ce circuit. Prêt ?" : esc(t.enigme)) + "</i></span>" + (cache ? "" : ind) + (cf ? '<b class="gp-indice gp-chaud-l">🌡️ Jauge chaud-froid allumée : elle chauffe quand tu vises près de l\'objet.</b>' : "") + (parti ? aidesHTML(t) : "") + '<div class="gp-chercheurs">' + classementTresorHTML(t) + '<button class="tc-aide" type="button">❔ Comment ça marche</button></div></div>' +
    (cf ? '<div class="gp-jauge cache" role="status" aria-live="polite"></div>' : "") +
    (parti ? '<button class="gp-tresor t-' + esc(t.type) + '" type="button" aria-label="Un objet du film : touche-le !" tabindex="-1">' + (TRESOR_SVG[t.type] || TRESOR_SVG.gemme) + "</button>" : ""));   // avant le départ : l'objet n'existe pas
  pi.classList.add("avec-enigme");   // v20.74 : joystick en haut à droite (repli des navigateurs sans :has)
  const b = pi.querySelector(".gp-tresor"), en = pi.querySelector(".gp-enigme"), bl = en.querySelector(".gp-lancer");
  TRESOR_EL = { pi, b, en, t, vu: false, j: pi.querySelector(".gp-jauge") };
  en.addEventListener("click", () => plierTresor(en));
  if (bl) bl.addEventListener("click", ev => { ev.stopPropagation(); armerLancement(bl, t, pi); });
  const ba = en.querySelector(".gp-arret"); if (ba) ba.addEventListener("click", ev => { ev.stopPropagation(); arreterRecherche(t, ba); });
  const aide = en.querySelector(".tc-aide"); if (aide) aide.addEventListener("click", ev => { ev.stopPropagation(); aideTresor(); });
  en.querySelectorAll("[data-aide]").forEach(x => x.addEventListener("click", ev => { ev.stopPropagation(); demanderAide(t, +x.dataset.aide, x); }));   // v21.50 : 💡 / 🌡️ à la demande
  if (t.chrono && !AP) directTresor();
  if (t.chrono && parti && !TRESOR_TIC) TRESOR_TIC = setInterval(majChronoTresor, 1000);
  if (b) b.addEventListener("click", ev => { ev.stopPropagation(); trouverTresor(t, b); });
  if (ga) majTresor(ga, pi);
}
/** à chaque image : l'objet suit le décor, seulement en Visite 3D (hélico, hors course et survol), de très près et à l'écran */
function majTresor(api, pi) {
  const T = TRESOR_EL; if (!T || T.pi !== pi) return;
  const libre = api.type === "3d" && api.projeter && api.mode() === "helico" && !api.enCours() && !(api.survolEnCours && api.survolEnCours()) && !pi.classList.contains("en2d");
  T.en.classList.toggle("cache", (!libre && !(GP_PLEIN && pi.closest(".gp-plein"))) || (!!T.pris && !!T.b));   // v17.55 (Théo) : en plein écran, l'énigme et les indices restent affichés dans toutes les vues
  /* v17.35 : en hauteur (portrait), la caméra recule toute seule pour montrer le circuit ; on ramène la distance à celle d'un écran en largeur → même difficulté dans toutes les orientations */
  const e = libre && !T.pris && T.t.p && api.zoom() <= .2 ? api.projeter(T.t.p) : null, d = e && e.vis ? e.d / (api.recul ? api.recul() : 1) : 1e9;
  /* v20.62 (Théo : « il faut le bon angle ») : si le décor est entre la caméra et l'objet, il reste invisible (avant, il se montrait à travers les murs) */
  const al = d < TRESOR_D && !(api.masque && api.masque(T.t.p)) ? Math.min(.92, (TRESOR_D - d) / 12) : 0;
  if (T.j) { const c = libre && !T.pris && T.t.p && api.cible ? api.cible() : null; T.j.classList.toggle("cache", !c);
    if (c) { const n = palierChaud(Math.hypot(c.x - T.t.p[0], c.z - T.t.p[2]), c.r, al > 0); if (n !== T.jn) { T.jn = n; T.j.dataset.n = n; T.j.innerHTML = '<span class="gj-segs">' + [0, 1, 2, 3].map(k => "<i" + (k <= n ? ' class="on"' : "") + "></i>").join("") + "</span><b>" + JAUGE_TXT[n] + "</b>"; } }
    sonChaleur(c ? T.jn : -1); }   // v17.59 : les grelots de l'ambiance suivent le palier AFFICHÉ (rien de plus, rien avant)
  if (!T.b) return;
  if (!al) { if (T.vu) { T.b.style.opacity = "0"; T.b.style.pointerEvents = "none"; T.vu = false; } return; }
  const s = Math.max(9, Math.min(16, 640 / d));   // v20.62 : plus petit (9 à 16 px, avant 15 à 26) ; la zone de toucher reste large (::before)
  T.b.style.transform = "translate3d(" + e.x.toFixed(1) + "px," + e.y.toFixed(1) + "px,0) translate(-50%,-50%)";
  T.b.style.width = T.b.style.height = s.toFixed(0) + "px"; T.b.style.opacity = al.toFixed(2); T.b.style.pointerEvents = al > .5 ? "auto" : "none"; T.vu = true;
}
/** v17.35 · jauge chaud-froid : 4 paliers vagues selon la distance au sol entre le point visé et l'objet (relative à la taille du circuit), AUCUNE direction ;
    « Brûlant » quand l'objet devient visible (ou presque dessus) */
/** v17.59 · bonus validé par le Conseil : en Visite, les grelots de l'ambiance (plein écran d'un circuit à thème) suivent la jauge chaud-froid,
    exactement le même palier, au même moment, seulement quand la jauge est à l'écran (-1 = pas de jauge : volume normal) */
function sonChaleur(n) { if (window.SONS && SONS.chaleur) SONS.chaleur(n); }
const JAUGE_TXT = ["❄️ Froid", "🌡️ Tiède", "🔥 Chaud", "🔥🔥 Brûlant !"];
function palierChaud(dh, r, vu) { const R = Math.max(150, r || 0); return vu || dh < R * .07 ? 3 : dh < R * .22 ? 2 : dh < R * .5 ? 1 : 0; }
async function trouverTresor(t, b) {
  const T = TRESOR_EL; if (!T || T.pris) return; T.pris = true;
  const r = b.getBoundingClientRect(), pr = T.pi.getBoundingClientRect(), x = r.left - pr.left + r.width / 2, y = r.top - pr.top + r.height / 2;
  b.style.pointerEvents = "none"; b.classList.add("pris");
  if (!reduit) { const fx = document.createElement("div"); fx.className = "gp-tresor-fx"; fx.style.left = x + "px"; fx.style.top = y + "px";
    fx.innerHTML = Array.from({ length: 14 }, (_, k) => '<i style="--a:' + (k / 14 * 360).toFixed(0) + "deg;--d:" + (26 + (k % 3) * 12) + 'px"></i>').join(""); T.pi.appendChild(fx); setTimeout(() => fx.remove(), 1300); }
  if (window.SONS) { SONS.succes(); setTimeout(() => SONS.klaxon("billets"), 250); SONS.vibrer([40, 50, 120]); }
  const rep = TRESOR_APERCU ? TRESOR_APERCU.trouver(t) : await posterAdmin({ action: "tresorTrouve", circuit: t.circuit, jeton: t.depuis || null, app: typeof appareilJeu === "function" ? appareilJeu() : "" });   // 💻 / 📱 l'appareil de la trouvaille (serveur : Appareil.js, Théo 05/12/2026)   // v20.74 : le jeton de la période en cours (un onglet périmé est refusé)   // aperçu : réponse inventée, rien ne part au serveur
  if (rep && rep.ok) { TRESORS.trouves = rep.trouves || TRESORS.trouves.concat([t.circuit]); TRESORS.total = rep.total || TRESORS.trouves.length;
    if (!rep.deja) { const l = TRESORS.l.find(x => x.circuit === t.circuit), n = moiVrai();
      if (l && rep.pilotes) l.pilotes = rep.pilotes;
      if (l && rep.fige) { Object.assign(l, { final: true, fige: true }); if (rep.vainqueur) l.vainqueur = rep.vainqueur;
        if (!TRESOR_APERCU) posterAdmin({ action: "tresors", chrono: 1 }).then(r2 => { if (r2 && r2.ok && r2.coupe && TRESORS) TRESORS.coupe = r2.coupe; }).catch(() => {});   // v20.84 : la Coupe passe en définitif aussi
        setTimeout(annoncerVainqueurTresor, reduit ? 1500 : 3500); }   // v20.84 : le dernier pilote trouve → décidé tout de suite
      if (l && Array.isArray(rep.chercheurs)) l.chercheurs = rep.chercheurs;   // v20.74 : le classement par temps, recalculé par le serveur
      else if (l && !(l.chercheurs || []).some(x => x.nom === n)) { const d = new Date(); (l.chercheurs = l.chercheurs || []).push({ nom: n, j: d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), app: typeof appareilJeu === "function" ? appareilJeu() : "" }); } }
    const tps = typeof rep.temps === "number" ? rep.temps : null;
    toast(rep.deja ? "🗝️ Déjà trouvé !" : (tps !== null ? "🗝️ Trouvé en " + dureeChrono(tps) + " · " + PALIERS_TXT[+rep.palier || palierTrouve(t.circuit)] + " · " + (rep.rang === 1 ? "🥇 1er" + (rep.fige ? "" : " pour l'instant") : rangRapide(rep.rang)) + " !" : "🗝️ Trouvé" + (rep.rang === 1 ? " en premier ! 🥇" : rep.rang ? " (" + rep.rang + "e)" : " !")) + " " + TRESORS.total + " trésor" + (TRESORS.total > 1 ? "s" : "") + " dans ta besace." + (fouilleDansJeux(t) && !TRESOR_APERCU ? " ⏱️ Le classement : 🎮 Jeux › Jouer." : ""));
    if (rep.eclat && !rep.deja) { noterEclat(rep.eclat, moiVrai(), rep.rang, tps); setTimeout(() => revelerEclat(rep.eclat, rep.rang, tps), reduit ? 300 : 1300); }   // v20.74 : avec un temps, l'éclat normal tout de suite (le doré se joue à la fin du mois)   // refonte des badges : le plus rapide = cérémonie dorée   // v20.42 : l'éclat de la Coupe rendu par ce trésor
    if (!rep.deja && !TRESOR_APERCU && typeof TRESOR_NOEL !== "undefined" && t.circuit === TRESOR_NOEL) setTimeout(() => ceremonieChercheurNoel(rep.rang, tps), reduit ? 300 : 1300);   // v20.62 : 🎁 plaque Chercheur de Noël
    setTimeout(() => poserTresorDOM(document), reduit ? 0 : 900); }
  else { T.pris = false; b.classList.remove("pris"); toast((rep && rep.message) || "Trouvaille non enregistrée : réessaie."); }
}
/* ---------- 🏆 v20.41 · « La Coupe brisée » (fil rouge de la saison 2027) ----------
   Le CONTENU (prologue, matières, textes, signes) n'est jamais dans l'appli ni dans ce dépôt public : il vient du serveur (Eclats.js, privé).
   v20.43 (Théo) : la Coupe est PERSONNELLE. Chacun ne reçoit que les éclats qu'il a trouvés lui-même ; un mois fini sans trouvaille = éclat
   « manque » (un de moins pour l'énigme, tant pis). Des autres : seulement combien l'ont trouvé, jamais le contenu. Exemples INVENTÉS pour l'aperçu admin. */
const MOIS_COUPE = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const ECLAT_EX = { matiere: "verre d'exemple", couleur: "#7FB8FF", symbole: "★", texte: "Texte d'exemple : ici, deux phrases racontent ce que l'éclat a vécu dans ce monde. La seconde glisse une pièce du mystère." };
const COUPE_EX = { exemple: true, prologue: "Prologue d'exemple : la vraie histoire s'affichera ici le 1er janvier.", n: 4,
  eclats: ["silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"].map((c, i) =>
    i < 5 && i !== 3 ? { circuit: c, mois: i + 1, etat: "trouve", rang: [1, 3, 2, 0, 1][i], nb: [2, 4, 3, 0, 1][i], premier: "Pilote A", matiere: "matière d'exemple " + (i + 1), couleur: ["#E8B04A", "#9DB4E8", "#E7A1C4", "", "#3BD5E0"][i], symbole: ["★", "◆", "★", "", "◆"][i], texte: ECLAT_EX.texte }
      : i === 3 ? { circuit: c, mois: 4, etat: "manque", nb: 2, premier: "Pilote B" } : { circuit: c, mois: i + 1, etat: "avenir", nb: i === 5 ? 1 : 0, premier: i === 5 ? "Pilote C" : null }) };
function coupeDonnees() { return TRESOR_APERCU && TRESOR_APERCU.coupeEx ? COUPE_EX : TRESORS && TRESORS.coupe || null; }
/** une trouvaille rend son éclat tout de suite (sans attendre le prochain chargement) */
function noterEclat(e, nom, rang, tps) { const c = TRESORS && TRESORS.coupe; if (!c || !c.eclats) return; const x = c.eclats.find(z => z.circuit === e.circuit); if (!x || x.etat === "trouve") return;
  Object.assign(x, { etat: "trouve", rang: rang || (x.nb || 0) + 1, nb: (x.nb || 0) + 1, premier: rang === 1 ? nom : x.premier || nom, matiere: e.matiere, couleur: e.couleur, texte: e.texte, symbole: e.symbole }); if (typeof tps === "number") { x.s = tps; x.medaille = medailleDe(x.rang); x.final = false; } c.n = c.eclats.filter(z => z.etat === "trouve").length; }
/** v20.47 (Théo : « pas fan de plein de couleurs ») · la Coupe en OR MASSIF : 12 éclats de la même matière, sertis dans une coupe à anses.
 *  Trouvé (par moi) = or poli (un seul reflet continu sur toute la coupe, avec son signe gravé) ; à venir = alvéole vide en creux, liseré pointillé et numéro du mois ;
 *  manqué = verre fumé hachuré. La couleur propre de chaque éclat (donnée du serveur) n'est plus affichée. 12/12 : reflet qui passe sur la coupe. */
let CB_N = 0;
function svgCoupe(c, actif) {
  const k = "cb" + (++CB_N), E = c.eclats || [], n = E.filter(e => e.etat === "trouve").length, f = v => Math.round(v * 10) / 10;
  const Y = [-50, -27, -5, 16], hw = y => 58 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 50) / 76, 2)));
  const JX = [[0, 0, 0, 0, 0], [0, 3, -2, 2, 0], [0, -2, 3, -1, 0], [0, 2, -1, 3, 0]], JY = [[0, 0, 0, 0, 0], [0, 2, -2, 1, 0], [0, -2, 2, -2, 0], [0, 1, -1, 2, 0]];
  const MX = [[0, -2, 2, -1, 0], [0, 2, -2, 2, 0], [0, -1, 2, -2, 0]], MY = [[0, 0, 0, 0], [-1.5, 1.5, -1, 1.5], [1.5, -1.5, 1.5, -1], [-1, 1.5, -1.5, 1]];
  const P = (r, q) => [f(hw(Y[r]) * (q - 2) / 2 + JX[r][q]), Y[r] + JY[r][q]], A = (p) => "A58 76 0 0 1 " + p.join(" "), L = p => "L" + p.join(" "), m = (a, b, dx, dy) => [f((a[0] + b[0]) / 2 + dx), f((a[1] + b[1]) / 2 + dy)];
  let g = "", t = "";
  for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const i = r * 4 + q, e = E[i] || { etat: "avenir" }, TL = P(r, q), TR = P(r, q + 1), BR = P(r + 1, q + 1), BL = P(r + 1, q);
    const d = "M" + TL.join(" ") + (r ? L(m(TL, TR, 0, MY[r][q])) : "") + L(TR) + (q === 3 ? A(BR) : L(m(TR, BR, MX[r][q + 1], 0)) + L(BR)) + L(m(BR, BL, 0, MY[r + 1][q])) + L(BL) + (q === 0 ? A(TL) : L(m(BL, TL, MX[r][q], 0)) + "Z");
    const fill = e.etat === "trouve" ? "url(#" + k + "o)" : e.etat === "manque" ? "url(#" + k + "h)" : "url(#" + k + "c)", cx = f((TL[0] + TR[0] + BR[0] + BL[0]) / 4), cy = f((TL[1] + TR[1] + BR[1] + BL[1]) / 4 + 3.7);
    const md = e.etat === "trouve" && typeof e.s === "number" ? (e.medaille !== undefined ? e.medaille : medailleDe(e.rang)) : null;   // v20.74 : liseré or / argent / bronze
    g += '<path class="cb-ec e-' + e.etat + (md ? " m-" + md : "") + (i === actif ? " actif" : "") + '" data-ec="' + i + '" d="' + d + '" fill="' + fill + '"/>';
    if (e.etat === "avenir") t += '<text class="cb-num" x="' + cx + '" y="' + cy + '">' + (i + 1) + "</text>";
    else if (e.etat === "trouve" && e.symbole) t += '<text class="cb-grav' + (i === actif ? " actif" : "") + '" x="' + cx + '" y="' + cy + '">' + esc(e.symbole) + "</text>"; }
  const or = (id, a) => '<linearGradient id="' + k + id + '" gradientUnits="userSpaceOnUse" ' + a + '><stop offset="0" style="stop-color:var(--cb-or0)"/><stop offset=".32" style="stop-color:var(--cb-or1)"/><stop offset=".46" style="stop-color:var(--cb-or2)"/><stop offset=".62" style="stop-color:var(--cb-or1)"/><stop offset="1" style="stop-color:var(--cb-or0)"/></linearGradient>';
  const bol = "M-58 -50A58 76 0 0 0 58 -50Z", reflet = n === 12 || actif >= 0;
  return '<svg class="cb-svg' + (n === 12 ? " complet" : "") + '" viewBox="-80 -60 160 126" aria-hidden="true"><defs>' + or("o", 'x1="-62" y1="0" x2="62" y2="0"') +
    '<linearGradient id="' + k + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--cb-creux2)"/><stop offset=".5" style="stop-color:var(--cb-creux)"/></linearGradient>' +
    '<pattern id="' + k + 'h" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.2" height="3.2" style="fill:var(--cb-fume)"/><path d="M0 0V3.2" style="stroke:var(--cb-hach)" stroke-width=".7"/></pattern>' +
    '<linearGradient id="' + k + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>' +
    '<linearGradient id="' + k + 's" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<clipPath id="' + k + 'b"><path d="' + bol + '"/></clipPath></defs>' +
    '<g class="cb-metal" style="stroke:url(#' + k + 'o)"><path class="cb-anse" d="M-54 -41C-77 -45 -80 -5 -42 4"/><path class="cb-anse" d="M54 -41C77 -45 80 -5 42 4"/></g>' +
    '<g fill="url(#' + k + 'o)"><path d="' + bol + '"/><path d="M-4.5 25H4.5L3 43H-3Z"/><ellipse cx="0" cy="31" rx="7.5" ry="3.4"/><path d="M-15 43H15Q20 43 22 50H-22Q-20 43 -15 43Z"/><rect x="-29" y="50" width="58" height="9" rx="1.6"/></g>' +
    '<rect class="cb-plaque" x="-15" y="52.4" width="30" height="4.2" rx=".8"/>' + g + t +
    '<path d="' + bol + '" fill="url(#' + k + 'v)" pointer-events="none"/>' + (reflet ? '<g clip-path="url(#' + k + 'b)" class="cb-reflets"><rect class="cb-reflet" x="-30" y="-60" width="22" height="100" fill="url(#' + k + 's)"/></g>' : "") +
    '<rect x="-61.5" y="-53.5" width="123" height="4.6" rx="2.3" fill="url(#' + k + 'o)" class="cb-bord"/></svg>';
}
/** v21.37 (Théo, 01/12) · 🏆 le classement de la Coupe brisée : combien d'éclats chacun a trouvés (jamais leur contenu), du plus au moins ; égalité = même place */
function htmlClassementCoupe(c) {
  let l;
  if (c.exemple) l = [["Pilote A", 4], ["Toi", 3], ["Pilote B", 3], ["Pilote C", 1], ["Pilote D", 0]].map(([nom, n]) => ({ nom, n, moi: nom === "Toi" }));
  else { if (typeof eclatsDe !== "function" || !D || !D.personnes) return ""; const moi = moiPilote(); l = D.personnes.map(p => ({ nom: p.nom, n: p.nom === moi && typeof c.n === "number" ? c.n : eclatsDe(p.nom), moi: p.nom === moi })).filter(x => x.n !== null); }   // toi : le même chiffre que le haut de la Coupe
  if (!l.length) return ""; l.sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom, "fr"));
  let rang = 0, avant = null; const L = l.map((x, i) => { if (x.n !== avant) { rang = i + 1; avant = x.n; } return Object.assign({ rang }, x); });
  return '<div class="cb-clas"><b class="cb-clas-t">🏆 Classement des éclats</b><small>Combien d\'éclats chacun a trouvés dans la saison (un par trésor de circuit). Ce qu\'ils contiennent reste secret.</small><ol>' +
    L.map(x => '<li' + (x.moi ? ' class="moi"' : "") + '><span class="cb-rg">' + (x.n ? (x.rang === 1 ? "🥇" : x.rang === 2 ? "🥈" : x.rang === 3 ? "🥉" : x.rang + "e") : "–") + '</span><span class="cb-nm">' + esc(x.nom) + (x.moi && !c.exemple ? '<span class="sr"> (toi)</span>' : "") + '</span><b>' + x.n + " / 12</b></li>").join("") + "</ol></div>";
}
function ouvrirCoupe(c0) {
  const c = c0 || coupeDonnees(); if (!c) return;
  document.querySelectorAll(".coupe-b").forEach(x => x.remove());
  const nomGP = ci => (GPS[ci] ? GPS[ci].drap + " " + GPS[ci].gp : ci), signes = (c.eclats || []).filter(e => e.etat === "trouve" && e.symbole).map(e => e.symbole);
  const autres = e => e.nb ? (e.nb === 1 ? "1 pilote l'a trouvé" : e.nb + " pilotes l'ont trouvé") + (e.premier ? " (1er du classement" + (e.final === false ? " pour l'instant" : "") + " : " + esc(e.premier) + ")" : "") : "personne ne l'a encore trouvé";
  const ligne = (e, i) => '<li class="cb-l e-' + e.etat + '" data-ec="' + i + '"><span class="cb-m">' + MOIS_COUPE[i] + "</span><div><b>" + esc(nomGP(e.circuit)) + "</b>" +
    (e.etat === "avenir" ? "<small>À trouver en " + ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][i] + " : trouve le trésor du mois pour gagner cet éclat" + (e.nb ? " · " + autres(e) : "") + ".</small>"
      : e.etat === "manque" ? "<small>Tu n'as pas trouvé le trésor de ce mois : cet éclat te manquera pour l'énigme. " + autres(e) + ".</small>"
      : "<small>Éclat de " + esc(e.matiere || "") + " · trouvé " + (typeof e.s === "number" ? "en " + dureeChrono(e.s) + (palierMoi(e.circuit) ? " (" + PALIERS_TXT[palierMoi(e.circuit)] + ")" : "") + (e.rang ? " · " + rangRapide(e.rang) + " · " + texteMedaille(e.medaille !== undefined ? e.medaille : medailleDe(e.rang)) + (e.final === false ? " pour l'instant" : "") : "") : e.rang === 1 ? "en premier 🥇" : e.rang ? "en " + e.rang + "e" : "") + (e.nb > 1 ? " · " + e.nb + " pilotes l'ont" : "") + "</small><p>" + esc(e.texte || "") + "</p>") +
    (e.nb && TRESORS && TRESORS.l.some(x => x.circuit === e.circuit) ? '<button class="tc-voir" type="button" data-tcv="' + esc(e.circuit) + '">⏱️ Classement du trésor</button>' : "") +   // v20.84
    "</div>" + (e.etat === "trouve" && e.symbole ? '<span class="cb-s" title="Le signe gravé sur cet éclat">' + esc(e.symbole) + "</span>" : "") + "</li>";
  const o = document.createElement("div"); o.className = "regles coupe-b"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La Coupe brisée");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🏆 La Coupe brisée' + (c.exemple ? " · aperçu (exemple inventé)" : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
    '<div class="cb-haut">' + svgCoupe(c) + '<div><p class="cb-n"><b>' + (c.n || 0) + "</b> éclat" + ((c.n || 0) > 1 ? "s" : "") + " sur 12</p>" +
    '<p class="cb-leg"><span><i class="l-t"></i>trouvé</span><span><i class="l-v"></i>à venir</span><span><i class="l-m"></i>manqué</span></p><p class="cb-pro">' + esc(c.prologue || "") + "</p></div></div>" +
    (signes.length ? '<div class="cb-signes"><span>Les signes gravés</span><b>' + signes.map(esc).join(" ") + "</b><small>Chaque éclat porte un signe. Réunis, ils désignent un endroit…</small></div>" : "") +
    htmlClassementCoupe(c) + '<ol class="cb-liste">' + (c.eclats || []).map(ligne).join("") + "</ol></div></div>";
  hoteFenetre().appendChild(o); document.documentElement.classList.add("fige");
  const fermer = () => { o.remove(); if (!document.querySelector(".regles")) document.documentElement.classList.remove("fige"); };
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.addEventListener("keydown", ev => { if (ev.key === "Escape") fermer(); });
  o.querySelectorAll("[data-tcv]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); ouvrirClassementTresor(b.dataset.tcv); }));
  o.querySelectorAll(".cb-svg [data-ec]").forEach(p => p.addEventListener("click", () => { const l = o.querySelector('.cb-l[data-ec="' + p.dataset.ec + '"]'); if (l) { l.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); l.classList.remove("flash"); void l.offsetWidth; l.classList.add("flash"); } }));
  o.querySelector(".rg-x").focus();
}
/** la révélation d'un éclat, juste après une trouvaille ; rang 1 (le premier à trouver le trésor) : cérémonie dorée plein écran */
function revelerEclat(e, rang, tps) {
  const c = coupeDonnees(), i = c && c.eclats ? c.eclats.findIndex(z => z.circuit === e.circuit) : -1;
  if (rang === 1 && typeof tps !== "number") { ceremonieEclat(e, c, i); return; }   // v20.74 : chronométré, l'or n'est attribué qu'à la fin du mois
  const o = document.createElement("div"); o.className = "regles coupe-b cb-rev"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Un éclat de la Coupe");
  o.innerHTML = '<div class="rg-c"><span class="tuto-k">🏆 Un éclat de la Coupe</span>' + (c ? svgCoupe(c, i) : "") +
    "<h3>Éclat de " + esc(e.matiere || "") + "</h3>" + (typeof tps === "number" ? '<p class="cb-tps">⏱️ Trouvé en <b>' + dureeChrono(tps) + "</b> · " + PALIERS_TXT[palierTrouve(e.circuit)] + (rang ? " · " + rangRapide(rang) + " pour l'instant" : "") + '<small class="cb-med">' + texteMedaille(medailleDe(rang)) + " pour l'instant · or, argent, bronze, fer, pierre selon ta place : définitif dès que tout le monde a trouvé, sinon à la fin du mois (minuit, le soir du dernier jour).</small></p>" : "") + "<p>" + esc(e.texte || "") + "</p>" + (e.symbole ? '<p class="cb-s1">Un signe y est gravé : <b>' + esc(e.symbole) + "</b></p>" : "") +
    '<div class="btn-row">' + (c ? '<button class="btn" type="button" data-cb-voir>Voir la Coupe</button>' : "") + '<button class="btn ghost" type="button" data-cb-ok>Fermer</button></div></div>';
  hoteFenetre().appendChild(o);
  const fermer = () => o.remove();
  o.querySelector("[data-cb-ok]").addEventListener("click", fermer);
  const v = o.querySelector("[data-cb-voir]"); if (v) v.addEventListener("click", () => { fermer(); ouvrirCoupe(); });
  if (window.SONS && SONS.jingle) try { SONS.jingle("garage", "motif"); } catch (er) { /* sans son */ }
}
/** Refonte des badges (Théo, 24/11) · le PLUS RAPIDE (v20.74 ; avant : le premier) à trouver le trésor du mois : grande révélation dorée, son nom gravé ;
 *  le 1er du classement final gagne la fouille (la fouille compte au classement 🎮 des jeux). Animations réduites : tout s'affiche d'un coup, sans mouvement. */
/** v20.62 (Théo) · trésor de décembre 2026 trouvé : la plaque « Chercheur de Noël » (dorée pour le premier). Une ligne, une plaque, rien sur la cachette. */
function ceremonieChercheurNoel(rang, tps) {
  const chrono = typeof tps === "number", moi = moiVrai() || "", or = rang === 1, id = or && !chrono ? "chercheuror" : "chercheur";   // v20.74 : la version dorée va au PLUS RAPIDE, attribuée le 31/12 à minuit
  const o = document.createElement("div"); o.className = "revel cb-or cn-rev" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Chercheur de Noël");
  o.innerHTML = '<div class="rv-c cbo-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">🎅 Trésor de l\'Atelier du Père Noël</span>' +
    (chrono ? "<h3>Trouvé en " + dureeChrono(tps) + '</h3><p class="cn-pal">' + PALIERS_TXT[palierTrouve(TRESOR_NOEL)].replace(/^./, c => c.toUpperCase()) + '</p><p class="cn-rang">' + (or ? "🥇 1er pour l'instant" : rangRapide(rang)) + "</p>" : "<h3>Trouvé" + (or ? " en premier ! 🥇" : " !") + "</h3>") +
    '<p class="cn-gain">🎁 Tu gagnes la plaque <b>Chercheur de Noël</b>' + (chrono ? ". La version dorée ira au 1er du classement : attribuée dès que tout le monde a trouvé, sinon le 31 décembre à minuit." : or ? ", dans sa version dorée : tu es le premier !" : ".") + "</p>" +
    '<div class="tk-obj">' + (typeof vignetteItem === "function" ? vignetteItem("plaque", id, moi, {}) : "") + "</div>" +
    '<p class="cbo-flair">Elle est à toi pour toujours, dans ton écurie · aucun point</p><div class="btn-row">' + (typeof btnEquiper === "function" ? btnEquiper("plaque", id) : "") + '<button class="btn ghost" type="button" data-cb-ok>Génial !</button></div></div>';   // v20.70 · 🏎️
  hoteFenetre().appendChild(o);
  const t0 = Date.now(), fermer = () => { o.remove(); try { rendreVue(vueActive()); } catch (er) { } };
  o.addEventListener("click", ev => { if (ev.target === o && Date.now() - t0 > 1500) fermer(); });
  o.querySelector("[data-cb-ok]").addEventListener("click", fermer);
  if (typeof brancherEquiper === "function") brancherEquiper(o, () => o.remove());
  try { confettis("trophees"); } catch (er) { /* sans fête */ }
}
function ceremonieEclat(e, c, i, tps) {
  const moi = moiVrai() || "toi", G = GPS[e.circuit], chrono = typeof tps === "number";
  const o = document.createElement("div"); o.className = "revel cb-or" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", chrono ? "1er du classement du trésor" : "Premier à trouver le trésor");
  o.innerHTML = '<div class="rv-c cbo-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">' + (chrono ? "🥇 1er du classement (pour l\'instant)" : "🥇 Premier à trouver le trésor") + "</span>" +
    (c ? '<div class="cbo-coupe">' + svgCoupe(c, i) + "</div>" : "") +
    "<h3>Éclat de " + esc(e.matiere || "") + "</h3>" + (G ? '<small class="cbo-u">' + G.drap + " " + esc(G.gp) + "</small>" : "") +
    (chrono ? '<p class="cb-tps">⏱️ Trouvé en <b>' + dureeChrono(tps) + "</b> · " + PALIERS_TXT[palierTrouve(e.circuit)] + " · 🥇 1er pour l'instant<small>La place dorée revient au 1er du classement : elle peut changer de main jusqu'à ce que tout le monde ait trouvé, sinon jusqu'à la fin du mois.</small></p>" : "") +
    '<p class="cbo-grave">Gravé à ton nom : <b>' + esc(moi) + "</b></p><p>" + esc(e.texte || "") + "</p>" + (e.symbole ? '<p class="cb-s1">Un signe y est gravé : <b>' + esc(e.symbole) + "</b></p>" : "") +
    (typeof saisonJouee === "function" && saisonJouee() ? '<p class="cbo-flair">Si tu restes 1er : 🎮 +5 au classement des jeux · aucun point au championnat</p>' : "") +
    '<div class="btn-row">' + (c ? '<button class="btn acc" type="button" data-cb-voir>Voir la Coupe</button>' : "") + '<button class="btn ghost" type="button" data-cb-ok>Génial !</button></div></div>';
  hoteFenetre().appendChild(o);
  const t0 = Date.now(), fermer = () => o.remove();
  o.addEventListener("click", ev => { if (ev.target === o && Date.now() - t0 > 1500) fermer(); });
  o.querySelector("[data-cb-ok]").addEventListener("click", fermer);
  const v = o.querySelector("[data-cb-voir]"); if (v) v.addEventListener("click", () => { fermer(); ouvrirCoupe(); });
  try { confettis("trophees"); } catch (er) { /* sans fête */ }
  if (window.SONS && SONS.jingle) setTimeout(() => { try { SONS.jingle("defaut", "accord"); } catch (er) { /* sans son */ } }, 700);
}
/** aperçu admin : l'écran de la Coupe avec un exemple inventé (rien du vrai contenu) */
function apercuCoupe() { if (!apercuAutorise()) return; ouvrirCoupe(COUPE_EX); }
/** v17.35 · 🗝️ Aperçu admin de la chasse au trésor, DIRECTEMENT sur la page Course (Théo : pas de fenêtre à part) :
    le circuit affiché reçoit une énigme, un 2e indice, des chercheurs et une cachette D'EXEMPLE, inventés (sans rapport avec les vrais trésors),
    et passe en 📺 Visite ; tout le parcours des joueurs marche (carte 2D, Visite, plein écran, trouvaille). Rien n'est envoyé au serveur,
    rien n'est gardé : « ✕ Quitter » (ou changer d'onglet ou de circuit) remet l'état réel. */
/* v20.45 (Théo) : l'exemple dit vrai sur SA cachette (posée au hasard au ras du sol, près du milieu de l'écran) ; les vraies énigmes, elles, décrivent le décor exact autour de chaque trésor */
const TAP_EX = { type: "gemme", enigme: "Énigme d'exemple : une petite gemme orange a roulé hors de la piste. Elle attend au ras du sol, pas loin du centre de la carte, là où personne ne regarde.",
  ind: "Indice d'exemple : elle est à quelques pas du centre de l'écran quand tu touches 🎯, côté gauche.",
  ch: [{ nom: "Pilote A", j: 20271104, s: 754, pa: 1 }, { nom: "Pilote B", j: 20271109, s: 1931, pa: 2 }] };   // v21.50 : paliers d'exemple (A sans aide, B avec le 2e indice)   // v20.74 : temps d'exemple (12 min 34 s, 32 min 11 s)
/** 🗝️ 28/12/2026 (Théo : « quand je clique sur aller à la fouille, il n'y a rien ») : à une date simulée, « 🗝️ Fouiller » joue une fouille INVENTÉE sur la carte du mois,
    comme un joueur (énigme, chrono, aides, trouvaille), sans les outils de l'aperçu. La cachette est une balise d'exemple de l'orientation : aucun lien avec la vraie. */
function fouilleSimulee() {
  const pi = document.getElementById("gp-piste"), ci = pi && pi.dataset.circuit; if (!ci) return;
  if (TRESOR_APERCU && TRESOR_APERCU.ci === ci) { poserTresorDOM(document); return; }   // déjà commencée : on la retrouve
  if (TRESOR_APERCU) quitterApercuTresor(false);
  const p = ((typeof ORI27_EXEMPLE !== "undefined" && ORI27_EXEMPLE[ci]) || [])[2] || null, lieu = p && typeof oriLieu === "function" ? oriLieu(ci, p) : "";
  // 28/12/2026 (Théo : « le 2e indice, c'est évident ») : un vrai repère, le décor voisin (autre que celui de l'énigme), au lieu de « zoome au maximum »
  const V = p && lieu && typeof ORI27_LIEUX === "object" && ORI27_LIEUX[ci] || [], pres = V.filter(l => lieu.replace(/\u00a0/g, " ").indexOf(l[0]) < 0).sort((a, b) => Math.hypot(a[1] - p[0], a[2] - p[2]) - Math.hypot(b[1] - p[0], b[2] - p[2]))[0];
  ouvrirApercuTresor({ p, enigme: "Énigme inventée : " + (lieu || "une petite gemme attend au ras du sol, là où personne ne regarde."),
    ind: pres ? "Indice inventé : cherche du côté où l'on trouve aussi « " + pres[0] + " »." : TAP_EX.ind });   // 28/12/2026 (Théo) : comme les vraies fouilles, une énigme, UN indice, puis la jauge (jamais de 3e indice)
}
function ouvrirApercuTresor(J) {   // J : la fouille simulée, comme un joueur (fouilleSimulee) ; rien = le bac à sable de l'admin
  if (!J || J.p === undefined) J = null;
  if (!apercuAutorise()) return;   // v20.40 : double sécurité
  if (TRESOR_APERCU) { quitterApercuTresor(true); return; }
  // 09/12/2026 (tour téléphone + ordinateur) : comme la fouille d'un joueur (« 🗝️ Fouiller »), on passe d'abord en 🏁 Bourse ; sinon, Podium laissé sur 🎮 Jeux, l'aperçu restait invisible
  let bourse = false; try { if (typeof jxMode === "function" && jxMode() !== "bourse" && typeof jxChoisir === "function") { jxChoisir("bourse"); bourse = true; } } catch (e) { }
  if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees");
  else if (bourse) rendreTrophees();
  if (saisonVisible() && ongletPodium() !== "gp") { ETAT.podium = "gp"; garder(); rendreTrophees(); }
  const pi = document.getElementById("gp-piste");
  if (!pi) { toast("🗝️ L'aperçu se fait sur la page Course : elle n'est pas encore ouverte (passe en « Tout afficher »)."); return; }
  const ci = pi.dataset.circuit;
  TRESOR_APERCU = { ci, F: { circuit: ci, type: TAP_EX.type, p: null, enigme: J ? J.enigme : TAP_EX.enigme }, niv: 1, joueur: !!J, J, avecCh: false, trouves: [],   // v21.50 : niv = aide demandée dans le parcours : 1, 2 (💡) ou 4 (🌡️) ; pas de 3e indice, comme les vraies fouilles
    sauve: { T: TRESORS, Tt: TRESORS_T, gp2d: ETAT.gp2d, gpVue3: ETAT.gpVue3 },
    actif: false, lance: false, cumul: 0, depuis: null, pEx: J ? J.p : null,   // v20.74 : chrono inventé (la cachette d'exemple pEx ne sert que pendant une période active)
    lancer() { if (!this.actif) { this.actif = true; this.lance = true; this.depuis = Date.now(); } apDonnees(); return { ok: true, actif: true, depuis: this.depuis, cumul: this.cumul, maintenant: Date.now(), p: this.pEx }; },
    aide(t, n) { if (!this.actif) return { ok: false, message: "Les aides se demandent pendant ta recherche (aperçu)." }; if (n > this.niv && n !== this.F.suivante) return { ok: false, message: "Les aides viennent une par une (aperçu)." };   // v21.50 : comme le serveur V111
      this.niv = Math.max(this.niv, n); apDonnees(); const F = this.F; return { ok: true, aide: this.niv, niveau: n, suivante: F.suivante, indice2: F.indice2, indice3: F.indice3, chaudFroid: F.chaudFroid, actif: true, depuis: this.depuis, cumul: this.cumul, maintenant: Date.now() }; },
    arreter() { if (this.actif) { this.cumul += (Date.now() - this.depuis) / 1000; this.actif = false; this.depuis = null; } apDonnees(); return { ok: true, actif: false, cumul: this.cumul, maintenant: Date.now() }; },
    trouver(t) { if (!this.actif) return { ok: false, message: "En pause : reprends ta recherche (aperçu)." }; const deja = this.trouves.indexOf(t.circuit) >= 0; if (!deja) this.trouves.push(t.circuit); const s = Math.max(1, Math.round(this.cumul + (Date.now() - this.depuis) / 1000)), ch = this.avecCh ? TAP_EX.ch : [];
      const moi = { nom: moiVrai() || "Toi", j: 20271120, s, pa: this.niv }, l = ch.concat([moi]).sort((a, b) => a.pa - b.pa || a.s - b.s), rang = l.indexOf(moi) + 1;   // v21.50 : palier d'abord, puis le temps
      return { ok: true, deja, trouves: this.trouves.slice(), total: this.trouves.length, rang, palier: this.niv, temps: s, chercheurs: l, eclat: deja ? null : Object.assign({ circuit: t.circuit }, ECLAT_EX) }; } };
  apDonnees();
  if (vuesV2(ci)) choisirVueGP("visite"); else if (piste3D()) { ETAT.gp2d = "0"; garder(); rendreTrophees(); }   // autres circuits : la vue 3D libre (hélico) tient lieu de Visite
  poserTresorDOM(document);
  if (J) { toast("👁️ Simulation : fouille inventée, rien n'est envoyé."); return; }
  toast("👁️ Aperçu du trésor : exemple inventé, rien n'est envoyé. Zoome au maximum, au ras du sol (ou 🎯 dans le bandeau).");
}
/** les données d'exemple, telles que le serveur les donnerait */
function apDonnees() {
  const AP = TRESOR_APERCU; if (!AP) return; const F = AP.F;
  F.chrono = true; F.lance = AP.lance; F.actif = AP.actif; F.depuis = AP.depuis; F.cumul = AP.cumul; F.final = false; F.fige = false; F.pilotes = 5; F.enigmeCachee = !AP.actif;   // v20.86 : comme le serveur V96, l'énigme d'exemple n'apparaît qu'au lancement   // v20.74 : l'objet n'existe que pendant une période active
  if (AP.actif) F.p = AP.pEx; else delete F.p;
  const vu = AP.actif || AP.trouves.length; F.aides = true; F.aide = AP.niv; F.suivante = AP.trouves.length ? 0 : AP.niv < 2 ? 2 : AP.niv < 4 ? 4 : 0;
  F.indice2 = AP.niv >= 2 && vu ? (AP.J || TAP_EX).ind : null; F.indice3 = null; F.chaudFroid = AP.niv >= 4 && AP.actif && !AP.trouves.length;   // v21.50 : aides demandées dans le parcours (comme le serveur V111)
  if (!AP.trouves.length) F.chercheurs = AP.avecCh ? TAP_EX.ch.map(x => Object.assign({}, x)) : []; else if (!F.chercheurs) F.chercheurs = [];   // après la trouvaille : le classement renvoyé (avec ma place) reste
  TRESORS = { l: [F], trouves: AP.trouves.slice(), total: AP.trouves.length };
}
/** remet l'état réel ; vue = true : on revient aussi à la vue d'avant et on redessine la page (bouton « Quitter ») */
function quitterApercuTresor(vue) {
  const AP = TRESOR_APERCU; if (!AP) return;
  TRESOR_APERCU = null; TRESOR_EL = null; TRESORS = AP.sauve.T; TRESORS_T = AP.sauve.Tt;
  document.querySelectorAll(".tap-band, .gp-piste .gp-tresor, .gp-piste .gp-enigme, .gp-piste .gp-tresor-appel, .gp-piste .gp-jauge").forEach(e => e.remove());
  if (!vue) return;
  ETAT.gp2d = AP.sauve.gp2d; ETAT.gpVue3 = AP.sauve.gpVue3; garder();
  if (GP_PLEIN) fermerPleinGP();
  if (vueActive() === "trophees") rendreTrophees();
}
/** le petit bandeau de l'aperçu, posé dans la piste (il la suit en plein écran) */
function apBandeau(pi) {
  const AP = TRESOR_APERCU, pr = (k, v) => ' aria-pressed="' + v + '"';
  /* trésor compact, 26/11 (Théo) · une seule ligne, repliée par défaut (« 👁️ Aperçu · exemple ▸ » et ✕) : elle ne couvre jamais le bouton de lancement */
  pi.insertAdjacentHTML("beforeend", '<div class="tap-band' + (AP.bande ? " ouverte" : "") + '" role="group" aria-label="Aperçu admin du trésor (exemple inventé, rien n\'est envoyé)">' +
    '<button type="button" class="tap-plie" data-tapplie aria-expanded="' + !!AP.bande + '" title="Aperçu admin · exemple inventé · rien n\'est envoyé">' + (AP.bande ? "👁️ ◂" : "👁️ Aperçu · exemple ▸") + '</button><span class="tap-outils">' +
    '<button type="button" data-tapc' + pr(0, AP.avecCh) + ' title="Chercheurs d\'exemple">👥</button><button type="button" data-tapa="pres" title="Me placer près de la cachette">🎯</button><button type="button" data-tapa="rejouer" title="Remettre l\'objet">↺</button></span><button type="button" class="tap-x" data-tapx title="Quitter l\'aperçu" aria-label="Quitter l\'aperçu">✕</button></div>');
  const b = pi.querySelector(".tap-band"), redo = () => { apDonnees(); poserTresorDOM(document); };
  b.addEventListener("pointerdown", ev => ev.stopPropagation());
  b.querySelector("[data-tapc]").addEventListener("click", ev => { ev.stopPropagation(); AP.avecCh = !AP.avecCh; redo(); });
  b.querySelector('[data-tapa="pres"]').addEventListener("click", ev => { ev.stopPropagation(); apPres(); });
  b.querySelector('[data-tapa="rejouer"]').addEventListener("click", ev => { ev.stopPropagation(); AP.trouves = []; Object.assign(AP, { actif: false, lance: false, cumul: 0, depuis: null, niv: 1 }); delete AP.F.chercheurs; redo(); apPres(); toast("↺ Objet remis en place, chrono et aides remis à zéro (aperçu)."); });
  b.querySelector("[data-tapx]").addEventListener("click", ev => { ev.stopPropagation(); quitterApercuTresor(true); });
  b.querySelector("[data-tapplie]").addEventListener("click", ev => { ev.stopPropagation(); AP.bande = !AP.bande; b.classList.toggle("ouverte", AP.bande); ev.currentTarget.setAttribute("aria-expanded", String(AP.bande)); ev.currentTarget.textContent = AP.bande ? "👁️ ◂" : "👁️ Aperçu · exemple ▸"; });
}
function apPres() {
  const AP = TRESOR_APERCU, a = GP_INST && GP_INST.api, pi = document.getElementById("gp-piste");
  if (!AP || !a || a.type !== "3d" || !pi || pi.classList.contains("en2d") || a.mode() !== "helico") { toast("🎯 Passe d'abord en 📺 Visite."); return; }
  if (!AP.pEx) { toast("🎯 La cachette d'exemple se pose… réessaie dans une seconde."); return; }
  if (!AP.actif) toast("🎯 L'objet n'apparaîtra que pendant ta recherche (🗝️ / ▶️).");
  a.viser([AP.pEx[0], AP.pEx[2]], .07, .55); a.reveiller();
}
/** cachette d'exemple : un point quelconque du sol, choisi une fois pour tomber à l'écran en vue rapprochée, puis on reprend de la hauteur (à l'admin de la retrouver, ou 🎯) */
function apCachette() {
  const AP = TRESOR_APERCU; if (!AP || AP.pEx || AP.cherche) return; AP.cherche = true;
  const essai = () => {
    if (TRESOR_APERCU !== AP || AP.pEx) { AP.cherche = false; return; }
    const a = GP_INST && GP_INST.api, pi = document.getElementById("gp-piste");
    if (!a || a.type !== "3d" || !a.projeter || !pi || pi.classList.contains("en2d") || a.mode() !== "helico" || a.enCours() || (a.survolEnCours && a.survolEnCours())) { setTimeout(essai, 600); return; }
    a.viser(null, .07, .55);   // v20.62 (trésors) : assez près pour tomber sous les 60 m
    setTimeout(() => {
      if (TRESOR_APERCU !== AP || AP.pEx) { AP.cherche = false; return; }
      if (!GP_INST || GP_INST.api !== a || a.mode() !== "helico") { setTimeout(essai, 400); return; }
      const { w, h } = a.taille(), cand = [];
      for (let x = -600; x <= 600; x += 8) for (let z = -600; z <= 600; z += 8) { const e = a.projeter([x, 1, z]); if (!e || !e.vis || e.d / (a.recul ? a.recul() : 1) > TRESOR_D - 12) continue; cand.push({ s: Math.hypot(e.x - w / 2, e.y - h * .55), p: [x, 1, z] }); }
      cand.sort((u, v) => u.s - v.s); const best = cand.slice(0, 40).find(c => !(a.masque && a.masque(c.p))) || cand[0] || null;   // v20.62 : une cachette d'exemple que le décor ne cache pas
      if (!best) { setTimeout(essai, 400); return; }
      AP.pEx = best.p; AP.cherche = false; apDonnees(); poserTresorDOM(document); a.viser(null, .3, .38);
    }, 700);
  };
  setTimeout(essai, 300);
}
/** Ce que chacun a marqué ce mois-ci, en bulles au-dessus des voitures, à l'arrivée */
function bullesGP(y, i) {
  const pi = document.getElementById("gp-piste"), et = etapesGP(y)[i]; if (!pi || !et || !et.m) return;
  const box = pi.querySelector(".gp-pops"); if (!box) return; box.innerHTML = "";
  et.m.l.slice().sort((a, b) => a.rg - b.rg).forEach(x => {
    const extra = [];
    cartesLigne(x).forEach(z => { if (!z.invalide && z.gain) { const cd = carteDef(z.id); extra.push((cd ? cd.ico : "🃏") + (z.gain > 0 ? "+" : "") + z.gain); } });
    if (x.bonus) extra.push("🎯+" + x.bonus); if (x.mult > 1) extra.push("×2"); if (x.vainq) extra.push("🇬🇧+2"); if (x.equipe) extra.push("🤝+1"); if (x.serie) extra.push("🔥+1"); if (x.defi) extra.push("🏁+1"); if (x.prono && x.prono.pts) extra.push("🔮+" + x.prono.pts); if (x.rival) extra.push("😈+3"); if (x.regul !== undefined) extra.push("🛡️+3");
    box.insertAdjacentHTML("beforeend", '<span class="gp-pop" data-pop="' + esc(x.nom) + '" style="--c:' + couleur(x.nom) + '" title="' + esc(x.nom) + '" aria-label="' + esc(x.nom + " " + (x.p >= 0 ? "+" : "") + x.p + " points") + '">' + avatarCourse(x.nom) + "<b>" + (x.p >= 0 ? "+" : "") + x.p + '<i class="gp-pop-u"> pt' + (Math.abs(x.p) > 1 ? "s" : "") + "</i></b>" + (extra.length ? "<small>" + esc(extra.join(" ")) + "</small>" : "") + "</span>");
  });
  if (GP_ETQ) GP_ETQ.sale = true;
  if (GP_INST) { GP_INST.api.reveiller(); etiquettesGP(GP_INST.api); }
  setTimeout(() => { if (box.isConnected) { box.innerHTML = ""; if (GP_ETQ) GP_ETQ.sale = true; } }, 5200);
}
/* ---------- 📸 Carte postale du mois (V13.8) : une image prête à partager (WhatsApp…) ---------- */
async function cartePostale(y, et) {
  const m = et && et.m; if (!m) return;
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d"), css = getComputedStyle(document.documentElement), col = v => css.getPropertyValue(v).trim() || "#9B87FF";
  const ci = circuitDe(m.k), G = GPS[ci], spe = m.spec, fond = g.createLinearGradient(0, 0, 0, H);
  fond.addColorStop(0, "#151A2E"); fond.addColorStop(1, "#0B0E14"); g.fillStyle = fond; g.fillRect(0, 0, W, H);
  const reel = c => { const t = document.createElement("i"); t.style.color = c; document.body.appendChild(t); const r = getComputedStyle(t).color; t.remove(); return r; };
  g.fillStyle = reel(col("--accent")); g.fillRect(0, 0, W, 14);
  const txt = (t, x, yy, taille, poids, coul, align, police) => { g.font = (poids || 700) + " " + taille + "px " + (police || "Saira, sans-serif"); g.fillStyle = coul || "#EDF0F4"; g.textAlign = align || "left"; g.fillText(t, x, yy); };
  txt("VERSUS · PODIUM", 70, 110, 34, 800, "#A9B1BD", "left", "'Saira Condensed', sans-serif");
  txt(G.drap + " " + G.gp, 70, 190, 64, 800, "#FFFFFF", "left", "'Saira Condensed', sans-serif");
  txt(moisLong(m.k) + (spe ? " · " + spe.ico + " " + spe.nom : ""), 70, 250, 34, 500, "#A9B1BD");
  const l = m.l.slice().sort((a, b) => b.p - a.p || a.rg - b.rg), med = ["🥇", "🥈", "🥉", "4", "5"];
  const hL = l.length >= 5 ? 142 : 170, pas = hL + (l.length >= 5 ? 22 : 30), q = v => Math.round(v * hL / 170);   // v16.27 : à 5 pilotes, les lignes se resserrent
  l.forEach((x, i) => {
    const y0 = 330 + i * pas;
    g.fillStyle = "rgba(255,255,255,.06)"; g.beginPath(); g.roundRect ? g.roundRect(60, y0, W - 120, hL, 28) : g.rect(60, y0, W - 120, hL); g.fill();
    g.fillStyle = reel(couleur(x.nom)); g.fillRect(60, y0, 14, hL);
    txt(i < 3 ? med[i] : String(i + 1), 125, y0 + q(105), 64, 800, "#FFFFFF", "center");
    txt(x.nom.toUpperCase(), 190, y0 + q(80), 58, 800, "#FFFFFF", "left", "'Saira Condensed', sans-serif");
    const d = []; cartesLigne(x).forEach(z => { if (!z.invalide) { const cd = carteDef(z.id); d.push((cd ? cd.ico : "🃏") + (z.gain > 0 ? "+" : "") + z.gain); } });
    if (x.bonus) d.push("🎯+" + x.bonus); if (x.prono && x.prono.pts) d.push("🔮+" + x.prono.pts); if (x.equipe) d.push("🤝+1"); if (x.serie) d.push("🔥+1"); if (x.defi) d.push("🏁+1"); if (x.vainq) d.push("🇬🇧+2"); if (x.mult > 1) d.push("×2"); if (x.rival) d.push("😈+3"); if (x.regul !== undefined) d.push("🛡️+3");
    txt((x.r >= 0 ? "+" : "") + (x.r * 100).toFixed(1).replace(".", ",") + " % ce mois" + (d.length ? "   " + d.join("  ") : ""), 190, y0 + q(135), 32, 500, "#A9B1BD");
    txt("+" + x.p, W - 110, y0 + q(100), 76, 800, reel(col("--accent-ink")), "right", "'JetBrains Mono', monospace");
    txt("pts", W - 110, y0 + q(140), 26, 600, "#7A8391", "right", "'JetBrains Mono', monospace");
  });
  const cl = Object.keys(m.cumul).sort((a, b) => m.cumul[b] - m.cumul[a]);
  { const t = "Championnat : " + cl.map((n, i) => (i + 1) + ". " + n + " " + m.cumul[n]).join("   "); g.font = "600 32px Saira, sans-serif"; const lw = g.measureText(t).width, tz = lw > W - 90 ? Math.floor(32 * (W - 90) / lw) : 32;   // v16.27 : rétrécit si trop long (5 pilotes)
    txt(t, W / 2, 1200, tz, 600, "#EDF0F4", "center"); }
  txt("to9800.github.io/00_VS_Portefeuille", W / 2, 1290, 26, 500, "#7A8391", "center");
  const blob = await new Promise(res => cv.toBlob(res, "image/png")); if (!blob) { toast("Image impossible à créer."); return; }
  const nomF = "versus-" + m.k + ".png", fichier = window.File ? new File([blob], nomF, { type: "image/png" }) : null;
  try { if (fichier && navigator.canShare && navigator.canShare({ files: [fichier] })) { await navigator.share({ files: [fichier], title: "Versus · " + moisLong(m.k) }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const url = URL.createObjectURL(blob), o = document.createElement("div"); o.className = "regles"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>📸 Carte postale</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps"><img src="' + url + '" alt="Carte postale du mois" style="width:100%;border-radius:12px"><p class="info">Appui long sur l\'image pour l\'enregistrer ou la partager, ou :</p><a class="btn acc" download="' + nomF + '" href="' + url + '">Télécharger l\'image</a></div></div>';
  document.body.appendChild(o); const fermer = () => { o.remove(); URL.revokeObjectURL(url); };
  o.addEventListener("click", e => { if (e.target === o) fermer(); }); o.querySelector(".rg-x").addEventListener("click", fermer);
}
/* ---------- V16.28 · La course en 3 tours : un scénario calculé d'avance (même résultat que les points)
   Tours 1 et 2 : la meute dans l'ordre de la grille (aucun faux dépassement). Tour 3 : les vrais changements du mois, ralenti au moment clé,
   le vainqueur franchit la ligne. Distances en tours (0 → 3). ---------- */
const TOURS_GP = 2, E_TOUR = [0, .525], W_TOUR = E_TOUR.map(e => e / .8 * .74);   // v16.29 : 2 tours (Théo : le 1er de 3 faisait doublon) — tour 1 le départ et le spectacle, tour 2 le sprint   // W_TOUR : début de chaque tour en temps réel (avant le ralenti)
let GP_SCEN = null;
/* v17.8 (Théo) · le déroulé en 2 tours, distances en tours (la base B avance pour tout le monde, chacun a un retard « off » sur B) :
   Tour 1 : départ lancé, voitures ÉCARTÉES selon le classement d'avant le mois (écart ∝ écart de points, au moins ECART_MIN pour que
   les têtes ne se chevauchent pas, au plus ETAL_1 en tout) ; personne ne double. Sans mois d'avant : file à écart fixe.
   Tour 2 : chacun glisse de son écart du tour 1 à son écart d'arrivée (∝ points du mois, au moins ECART_ARR) ; une seule interpolation
   commune ⇒ chaque paire se double au plus une fois (aucun faux dépassement). Le vainqueur passe la ligne en premier, les autres un par
   un (ex æquo côte à côte = même rang), puis tout le monde freine ensemble, la ligne franchie. */
const ECART_MIN = .045, ECART_ARR = .06, ETAL_1 = .32, ETAL_2 = .3;
function ecartsGP(noms, v, pas, mini, etal, egauxColles) {   // noms dans l'ordre (premier d'abord), v = valeurs (plus grand = devant)
  const g = noms.map((n, k) => k ? (egauxColles && v[noms[k - 1]] === v[n] ? 0 : Math.max(mini, (v[noms[k - 1]] - v[n]) * pas)) : 0);
  const base = g.reduce((s, x) => s + (x ? mini : 0), 0), plus = g.reduce((s, x) => s + (x ? x - mini : 0), 0);
  const f = plus > 0 && base + plus > etal ? Math.max(0, etal - base) / plus : 1, out = {}; let o = 0;
  noms.forEach((n, k) => { if (k && g[k]) o += mini + (g[k] - mini) * f; out[n] = o; }); return out;
}
function scenarioCourse(mc) {
  const noms = mc.grille.slice(), G = mc.arrivee, P = mc.avant || {};
  const o1 = ecartsGP(noms, Object.fromEntries(noms.map(n => [n, P[n] || 0])), .012, ECART_MIN, ETAL_1, false);
  const arr = noms.slice().sort((a, b) => (G[b] || 0) - (G[a] || 0) || noms.indexOf(a) - noms.indexOf(b));
  const o2 = ecartsGP(arr, G, .03, ECART_ARR, ETAL_2, true);
  const lisse = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const o2max = Math.max(0, ...noms.map(n => o2[n])), BF = TOURS_GP + o2max + .03, BL = TOURS_GP - .1;
  // vitesse de la base : élan au départ, tour 2 un peu plus posé (les dépassements), arrivées au ralenti, puis on freine jusqu'à l'arrêt
  const vit = B => (B < .1 ? .45 + .55 * lisse(B / .1) : 1) * (B > 1 ? .9 : 1) * (B > BL ? .6 : 1) * (B > BF - .06 ? .3 + .7 * (BF - B) / .06 : 1), N = 800, tab = [0];
  for (let k = 1; k <= N; k++) { const B = BF * (k - .5) / N; tab.push(tab[k - 1] + BF / N / vit(B)); }
  const tot = tab[N], Bde = w => { const t = clampN(w, 0, 1) * tot; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (tab[m] <= t) a = m; else b = m; } return BF * (a + (t - tab[a]) / Math.max(1e-9, tab[b] - tab[a])) / N; };
  const wDe = B => { const k = clampN(B / BF * N, 0, N), a = Math.floor(k), b = Math.min(N, a + 1); return (tab[a] + (tab[b] - tab[a]) * (k - a)) / tot; };
  const scen = w => { const B = w >= 1 ? BF : Bde(w), m = lisse((B - 1.03) / .77), out = {};
    noms.forEach(n => { out[n] = B - (o1[n] + (o2[n] - o1[n]) * m); }); return out; };
  return { scen, gains: G, noms, wTour2: wDe(1), wLigne: wDe(TOURS_GP) };
}
function clampN(v, a, b) { return v < a ? a : v > b ? b : v; }
/* ---------- V16.18 · Le décompte des points d'un pilote : « 4 place + 1 🎯 + 2 🎲 = 7 » ---------- */
function decompte(x, spec) {
  const l = [(x.plancher ? x.base + "×2 → " + (x.base * x.mult + x.plancher) : x.mult > 1 ? x.base + "×2" : String(x.base)) + " de place"], add = (v, t) => { if (v) l.push((v > 0 ? "+ " : "− ") + Math.abs(v) + " " + t); };
  add(x.bonus, "🎯"); add(x.vainq, spec ? spec.ico : "★");
  cartesLigne(x).forEach(z => { if (!z.invalide && z.gain) { const cd = carteDef(z.id); add(z.gain, cd ? cd.ico : "🃏"); } });   // carte du mois, puis carte bonus (en plus)
  add(x.equipe, "🤝"); add(x.serie ? 1 : 0, "🔥"); add(x.prono && x.prono.pts, "🔮"); add(x.defi, "🏁"); add(x.rival ? 3 : 0, "😈"); add(x.regul !== undefined ? 3 : 0, "🛡️");
  return l.join(" ") + " = " + x.p + " pt" + (Math.abs(x.p) > 1 ? "s" : "");
}
/* ---------- V16.18 · Le commentateur : 3 à 4 phrases vraies pendant la course, la dernière à l'arrivée ---------- */
let GP_COM = [];
function phrasesCourse(y, i) {
  const etapes = etapesGP(y), et = etapes[i], m = et && et.m; if (!m) return null;
  const mc = mancheGP(etapes, i), av = mc.grille, ap = Object.keys(et.pts).sort((a, b) => et.pts[b] - et.pts[a] || av.indexOf(a) - av.indexOf(b));
  const l = m.l.slice().sort((a, b) => a.rg - b.rg), v = l[0], dern = av[av.length - 1], debut = [], milieu = [];
  debut.push(av.length > 1 ? "🚦 " + av[0] + " part en pole, " + dern + " ferme la marche." : "🚦 Départ !");
  l.forEach(x => cartesLigne(x).forEach(z => { if (!z.invalide && z.gain) { const cd = carteDef(z.id); if (cd) milieu.push({ p: Math.abs(z.gain) + 1, t: z.gain > 0 ? cd.ico + " " + x.nom + " sort son " + cd.nom + " : +" + z.gain + " !" : cd.ico + " Raté pour " + x.nom + " : son " + cd.nom + " coûte " + Math.abs(z.gain) + " point" + (Math.abs(z.gain) > 1 ? "s" : "") + "." }); } }));
  l.forEach(x => { const g = av.indexOf(x.nom) - ap.indexOf(x.nom); if (g >= 2) milieu.push({ p: g + 1, t: "🚀 " + x.nom + " gagne " + g + " places au championnat !" }); });
  l.forEach(x => { if (x.serie) milieu.push({ p: 2, t: "🔥 " + x.nom + " enchaîne " + x.serie + " mois sans finir dernier." }); });
  if (m.piege) milieu.push({ p: 1.5, t: m.piege.ico + " Piège du circuit : " + m.piege.nom + "." });
  if (m.spec) milieu.push({ p: 1.5, t: m.spec.ico + " " + m.spec.nom + " : " + m.spec.txt.replace(/\.$/, "") + "." });
  milieu.sort((a, b) => b.p - a.p);
  const chg = av[0] !== ap[0] ? "🥇 " + ap[0] + " prend la tête du championnat !" : null;
  const fin = (v ? "🏁 " + v.nom + " remporte la manche (+" + v.p + " pts)" + (v.bonus ? ", et bat l'indice 🎯" : "") + "." : "🏁 Arrivée !") + (chg ? " " + chg : "");
  return { debut, milieu: milieu.slice(0, 2).map(z => z.t), fin };
}
function commenter(y, i, duree, delai) {
  GP_COM.forEach(clearTimeout); GP_COM = [];
  const box = document.querySelector("#gp-piste .gp-com"); if (!box) return; const P = phrasesCourse(y, i); if (!P) { box.innerHTML = ""; return; }
  const dire = (t, dur) => { const b = document.querySelector("#gp-piste .gp-com"); if (!b) return; b.innerHTML = '<span class="gp-com-t">' + esc(t) + "</span>"; if (dur) GP_COM.push(setTimeout(() => { const bb = document.querySelector("#gp-piste .gp-com"); if (bb) bb.innerHTML = ""; }, dur)); };
  if (duree < 0) { dire(GP_FIN_LONG || P.fin, GP_FIN_LONG ? 12000 : 7000); GP_FIN_LONG = null; return; }
  const d0 = delai || 0, n = duree - d0, q = P.debut.concat(P.milieu);
  const l = (GP_SCEN ? [[0, P.debut[0]], [.24, P.milieu[0]], [GP_SCEN.wTour2 || W_TOUR[1], "🏁 Dernier tour !" + (P.milieu[1] ? " · " + P.milieu[1] : "")]].filter(x => x[1]) : q.map((t, k) => [k / Math.max(1, q.length), t])).map(([w, t]) => [d0 + w * n + 150, t]);
  // v20.47 : les phrases suivent l'horloge de la course (⏸ pause = le commentaire attend aussi)
  const H = GP_HORLOGE; let k0 = -1; const iv = setInterval(() => { if (GP_HORLOGE !== H || !H) { clearInterval(iv); return; } const t = tempsCourse(H); let k = -1; l.forEach((x, j) => { if (x[0] <= t) k = j; }); if (k > k0) { k0 = k; dire(l[k][1], 0); } if (t > duree + 400) clearInterval(iv); }, 120);
  GP_COM.push(iv);
}
/* ---------- v22.13 (Théo, 04/12) · LA GRANDE COURSE DE FIN DE MOIS (aperçu admin d'abord) ----------
   La course qui dévoile le résultat du mois se regarde en 🚁 Hélico 3D (le décor du mois enfin vu), pendant 8 secondes (v24.75), avec un commentateur qui raconte le mois : le marché (S&P 500), la barre de l'indice 🎯, puis chaque dépassement AU MOMENT où il
   se voit à l'écran (calculé sur le scénario), les cartes, le dernier tour, l'arrivée. Jamais un montant : seulement des %.
   Téléphone qui peine (moins de ~14 images/s au départ) : la course repart d'elle-même en 2D (même durée, même commentaire). */
const LONGUE_MS = 8000;   // v24.75 (Théo, 31/12/2026 : « 8 sec ce serait mieux ») : 8 s (avant : 25 s, puis 12 s) ; le dernier tour seul, sans feux
/* ---------- 🏁 v22.13 · la salle d'attente de la grande course (admin) : elle ne part JAMAIS toute seule ; elle se lance en plein écran, téléphone à
   l'horizontale, avec la musique du circuit seule. La 1re fois en 3D (pas de connexion → on attend) ; ensuite, la revoir en 2D ou en 3D. ---------- */
let GC = null, GC_COURSE = null;   // GC : le choix fait dans la salle d'attente (consommé au départ) ; GC_COURSE : la grande course en train de se jouer
function gcVus() { try { const l = JSON.parse(stock.get("versus.gcVu") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function gcMarquer(cle) { const l = gcVus(); if (!l.includes(cle)) { l.push(cle); stock.set("versus.gcVu", JSON.stringify(l.slice(-40))); } }
function gcConnexionOk() { try { if (navigator.onLine === false) return false; const c = navigator.connection; if (c && /2g$/.test(c.effectiveType || "")) return false; } catch (e) { } return piste3D(); }
function ouvrirAttenteGC(y, cle, mois, lancer, reprise) {
  const pi = document.getElementById("gp-piste"); if (!pi) return; pi.querySelectorAll(".gc-att").forEach(x => x.remove());
  let mode = reprise && GC_COURSE && GC_COURSE.mode === "3d" ? "3d" : "2d";   // v24.75 (Théo, 31/12/2026 : « par défaut 2D, sans plein écran ») : toujours 2D au départ ; la 3D et le plein écran restent au choix
  const el = document.createElement("div"); el.className = "gc-att"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "La course " + deMois(mois));
  const rendre = () => { if (!el.isConnected && el.dataset.on) { window.removeEventListener("online", rendre); return; } el.dataset.on = "1";
    const faible = GP_2D_FORCE && mode === "3d", bloque = mode === "3d" && !GP_2D_FORCE && !gcConnexionOk();
    if (faible) mode = "2d";
    el.innerHTML = '<div class="gc-c"><b class="gc-t">' + (reprise ? "⏸ Course en pause" : "🏁 La course " + esc(deMois(mois))) + "</b>" +
      (reprise ? "<p>Reprends-la là où elle en était.</p>" : "<p>Le dernier tour, 8 secondes, avec la musique du circuit.</p>" +
      (faible ? '<p class="gc-note">🗺️ Ton téléphone peine en 3D : elle se regarde en 2D.</p>' : '<div class="gc-modes" role="group" aria-label="2D ou 3D"><button type="button" data-gc-mode="2d" aria-pressed="' + (mode === "2d") + '">🗺️ En 2D</button><button type="button" data-gc-mode="3d" aria-pressed="' + (mode === "3d") + '">🚁 En 3D</button></div>')) +
      (bloque && !reprise ? '<p class="gc-attente">📶 Pas assez de connexion pour la 3D. Attends un peu, ou choisis la 2D.</p><button type="button" class="btn ghost" data-gc-re>🔄 Réessayer</button>'
        : '<button type="button" class="btn acc gc-go" data-gc-go="ici">▶ ' + (reprise ? "Reprendre" : "Lancer la course") + '</button><button type="button" class="btn ghost gc-go" data-gc-go="plein">⛶ ' + (reprise ? "Reprendre" : "Lancer") + " en plein écran</button>") + "</div>"; };
  el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation();
    if (b.dataset.gcMode) { mode = b.dataset.gcMode; rendre(); }
    else if (b.hasAttribute("data-gc-re")) rendre();
    else if (b.hasAttribute("data-gc-go")) { window.removeEventListener("online", rendre); el.remove(); lancer(mode, b.dataset.gcGo !== "ici"); } });
  window.addEventListener("online", rendre);
  pi.appendChild(el); rendre();
  if (!GP_PLEIN) setTimeout(() => { try { pi.scrollIntoView({ block: "center", behavior: ANIM ? "smooth" : "auto" }); } catch (e) { } }, 60);
}
/** en plein écran sur un téléphone en hauteur : on attend qu'il soit tourné (true = en attente ; fn partira une fois à l'horizontale) */
function gcAttendrePaysage(fn) {
  const P = GP_PLEIN; if (!P) return false; const mq = matchMedia("(orientation: portrait)"), tactile = matchMedia("(pointer: coarse)").matches;
  if (!mq.matches || !tactile) return false;
  const t0 = P.o.querySelector(".gpp-tourne"); if (t0) t0.hidden = true;
  let m = P.o.querySelector(".gc-tourne"); if (!m) { m = document.createElement("div"); m.className = "gc-tourne"; m.innerHTML = "<b>📱↔️</b>Tourne ton téléphone à l'horizontale<br><small>la course part dès que c'est fait</small>"; P.o.appendChild(m); }
  const f = () => { if (GP_PLEIN !== P) { mq.removeEventListener("change", f); return; } if (mq.matches) return; mq.removeEventListener("change", f); m.remove(); setTimeout(() => { if (GP_PLEIN === P) fn(); }, 450); };
  mq.addEventListener("change", f); return true;
}
/** la grande course : le DERNIER TOUR seul (8 s), avec le suspense des grands soirs : le peloton se resserre, les places s'échangent
 *  (rebondissements), puis l'ordre d'arrivée — le vrai — se dessine dans les derniers mètres. Jamais de marche arrière.
 *  v22.19 (Théo, 05/12 : « des dépassements après la ligne d'arrivée, c'est bizarre ») : les rebondissements et le resserrement étaient réglés
 *  sur l'horloge (jusqu'à 88 % de la course) alors que le 1er passe la ligne vers 65-70 % : des places changeaient APRÈS la ligne. Désormais tout
 *  est réglé sur le moment où le 1er passe la ligne (uL) : les échanges s'éteignent ~1 s avant (uF), les écarts réels sont revenus à ce moment-là,
 *  donc chacun passe la ligne dans l'ordre du classement final, puis ralentit en gardant sa place (aucun dépassement après la ligne). */
function scenLongue(base, wT, noms) {
  const lis = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), warp = u => wT + (1 - wT) * u;
  const tete = u => { const o = base(warp(u)); return Math.max(...noms.map(n => o[n])); };
  let ua = 0, ub = 1; if (tete(1) >= TOURS_GP) for (let k = 0; k < 40; k++) { const m = (ua + ub) / 2; if (tete(m) >= TOURS_GP) ub = m; else ua = m; }
  const uF = ub - .04;   // ub = le 1er passe la ligne ; uF : plus aucun échange, chacun à sa vraie place
  const sq = u => 1 - .6 * lis((u - .03) / .2) + .6 * lis((u - (uF - .45)) / .43), env = u => lis((u - .1) / .1) * (1 - lis((u - (uF - .14)) / .14));
  const graine = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
  const P = noms.map(n => ({ n, f: 1.2 + graine(n + "f") * 1.6, ph: graine(n + "p") * 6.283 }));
  const brut = u => { const o = base(warp(u)), lead = Math.max(...noms.map(n => o[n])), r = {}; P.forEach(({ n, f, ph }) => { r[n] = lead - (lead - o[n]) * sq(u) + .055 * env(u) * Math.sin(6.283 * f * u + ph); }); return r; };
  const N = 600, tab = []; for (let k = 0; k <= N; k++) { const r = brut(k / N); if (k) noms.forEach(n => { r[n] = Math.max(r[n], tab[k - 1][n]); }); tab.push(r); }
  // u ≥ 1 : la dernière ligne du tableau (avant : base(1), qui pouvait reculer d'un cheveu une voiture à la dernière image)
  const scen = u => { const x = clampN(u, 0, 1) * N, a = Math.floor(x), b = Math.min(N, a + 1), q = x - a, r = {}; noms.forEach(n => { r[n] = tab[a][n] + (tab[b][n] - tab[a][n]) * q; }); return r; };
  return { scen, wTour2: 0, noms, uLigne: ub };
}
let GP_2D_FORCE = false;   // la 3D a ramé : jusqu'au rechargement de l'appli, la grande course se joue en 2D
function courseLongue() { return true; }   // 31/12/2026 (Théo : « Nico, ça a lancé la 2D uniquement, pas de choix ») : pour tout le monde (avant : admin seul)
/** v22.18 · la grande course est arrivée : les bulles des pilotes apparaissent tout de suite (une à une, le vainqueur d'abord ; CSS .gc-arr) */
function bullesArrivee() { if (GP_ETQ) GP_ETQ.sale = true; if (GP_INST) try { etiquettesGP(GP_INST.api); } catch (e) { } try { if (window.BATTERIE) BATTERIE.majPistes(); } catch (e) { } }   // + le décor repart (🔋)
/** v22.18 (Théo, 05/12 : « la course est un peu saccadée ») · pendant la grande course en 2D, le décor animé de la carte (~110 petites animations :
 *  flocons, lueurs, foule) reste figé mais complet, comme quand on ne touche à rien (🔋 js/repos.js) : mesuré au processeur ralenti ×4, il coûtait
 *  ~10 ms par image (la moitié du budget). Il repart après l'arrivée, selon le réglage 🔋 Animations (« Toutes » le garde animé). La 3D n'est pas concernée. */
function gcDecorFige(el) { try { const a = GP_INST && GP_INST.api; return !!(GC_COURSE && a && a.type === "2d" && a.enCours() && (!el || !el.closest || el.closest("#gp-piste"))); } catch (e) { return false; } }
/** v22.18 · la grande course roule (ou est en pause) : pas de bulle de pilote sur la piste */
function gcRoule(api) { return !!GC_COURSE && !!api && !!api.enCours && api.enCours(); }   // pour l'instant : seulement en mode admin (Théo valide avant les joueurs)
/** faut-il d'abord passer en 🚁 Hélico 3D ? (true : la vue change, la course partira sur la nouvelle piste) */
function passerEnHelico(y, api) {
  if (!courseLongue() || GP_2D_FORCE || (GC && GC.mode === "2d") || !piste3D() || (api.type === "3d" && vueGP(document.getElementById("gp-piste").dataset.circuit) === "poursuite")) return false;
  if (ETAT.gp2d === "0" && ETAT.gpVue3 === "poursuite" && api.type !== "3d") { GP_2D_FORCE = true; return false; }   // la 3D a déjà été demandée mais n'a pas pu démarrer : on reste en 2D (sinon la page se redessinerait sans fin)
  ETAT.gp2d = "0"; ETAT.gpVue3 = "poursuite"; garder(); rendreTrophees(); return true;
}
/** surveille la fluidité au début (3 s) d'une grande course en 3D ; trop lent → relance en 2D */
function surveillerFluidite(api, relancer) {
  if (api.type !== "3d") return; const H = GP_HORLOGE; let n = 0, t0 = 0;
  const f = t => { if (GP_HORLOGE !== H || !H || H.pause) return; if (!t0) t0 = t; n++;
    if (t - t0 < 2400) { requestAnimationFrame(f); return; }
    if (n / ((t - t0) / 1000) < 14) { GP_2D_FORCE = true; toast("🗺️ Ton téléphone peine en 3D : la course repart en 2D."); try { api.suspendre(false); } catch (e) { } GP_HORLOGE = null; relancer(); } };
  setTimeout(() => requestAnimationFrame(f), (H && H.feux || 0) + 600);
}
const ALEA_COM = l => l[Math.floor(Math.random() * l.length)];
/** les dépassements vus à l'écran : on suit l'ordre sur la piste (scénario) et on note chaque changement → [[w, phrase]] */
function depassementsScen(scen, noms) {
  const out = []; let av = noms.slice();
  for (let k = 1; k <= 500; k++) { const w = k / 500, o = scen(w), ord = noms.slice().sort((a, b) => o[b] - o[a] || av.indexOf(a) - av.indexOf(b));
    ord.forEach((n, r) => { const r0 = av.indexOf(n); if (r < r0) { const dep = av.slice(r, r0).filter(x => ord.indexOf(x) > r); if (dep.length) out.push([w, n, dep, r + 1]); } });
    av = ord; }
  // trop de dépassements pour tout dire : on garde les plus importants (la tête, puis le podium), jamais deux à moins de ~3,7 s, jamais en retard sur l'image
  const pr = x => x[3] === 1 ? 3 : x[3] <= 3 ? 2 : 1, pris = [];
  out.slice().sort((a, b) => pr(b) - pr(a) || a[0] - b[0]).forEach(x => { if (pris.every(z => Math.abs(z[0] - x[0]) >= .06)) pris.push(x); });
  return pris.sort((a, b) => a[0] - b[0]).map(x => { const w = x[0], tete = x[3] === 1;
    return [w, tete ? ALEA_COM(["🥇 " + x[1] + " prend la tête !", "🥇 " + x[1] + " déborde " + x[2].join(" et ") + " : nouveau leader !"])
      : ALEA_COM(["🔥 " + x[1] + " double " + x[2].join(" et ") + " !", "💨 " + x[1] + " se glisse devant " + x[2].join(" et ") + ".", "🏎️ Dépassement de " + x[1] + " sur " + x[2].join(" et ") + " !"]) + (x[3] <= 3 ? " Le voilà " + x[3] + "e." : "")]; });
}
/** le déroulé complet du commentaire de la grande course : [[w (0 → 1 de la course, < 0 : pendant les feux), phrase]] */
function phrasesLongues(o) {   // o = { mois (texte), grille, arr (ordre d'arrivée), iR (S&P du mois ou null), nbBat (pilotes au-dessus de l'indice, ou null), cartes ([phrases]), scen, wTour2, fin }
  let l = []; const mois = o.mois, seul = o.wTour2 === 0, ESP = seul ? .28 : .075;   // seul : la course ne montre que le dernier tour (8 s) ; .28 ≈ 2 s pour lire chaque phrase
  if (seul) { const s0 = o.scen(0), t0 = o.grille.slice().sort((a, b) => s0[b] - s0[a]);
    l.push([-1, "🔔 " + t0[0] + " mène" + (t0.length > 1 ? ", " + t0[1] + " le suit !" : " !") + (o.iR !== null && o.iR !== undefined ? " 🎯 S&P 500 à battre : " + pct(o.iR) : " Dernier tour !")]); }   // v24.75 : course de 8 s, qui mène et la barre à battre en une phrase, puis place aux dépassements
  else l.push([-1, ALEA_COM(["🏁 C'est l'heure : " + mois + " se joue maintenant, sur la piste !", "🏁 Fin " + deMois(mois) + " : place à la course qui décide tout !"])]);
  if (!seul) l.push([0, "🚦 " + o.grille[0] + " s'élance en pole" + (o.grille.length > 1 ? ", " + o.grille[o.grille.length - 1] + " ferme la marche." : ".")]);
  if (o.iR !== null && o.iR !== undefined) {
    const r = o.iR, hum = r > .03 ? ALEA_COM(["un très beau mois pour les marchés", "les marchés ont flambé"]) : r > .005 ? ALEA_COM(["un mois plutôt souriant", "les marchés ont monté"]) : r > -.005 ? ALEA_COM(["un mois sans grand relief", "les marchés ont fait du surplace"]) : r > -.03 ? ALEA_COM(["un mois un peu grincheux", "les marchés ont reculé"]) : ALEA_COM(["un mois de tempête", "les marchés ont plongé"]);
    if (!seul) l.push([.07, "📈 Le S&P 500 a fini " + mois + " à " + pct(r) + " : " + hum + "."]);
    if (!seul) l.push([.15, "🎯 La barre à battre : " + pct(r) + ". Au-dessus, c'est le point bonus" + (o.nbBat === null || o.nbBat === undefined ? "." : o.nbBat ? " : " + o.nbBat + " pilote" + (o.nbBat > 1 ? "s l'ont" : " l'a") + " fait ce mois-ci…" : " : personne n'y est arrivé ce mois-ci !")]);
  }
  if (o.wTour2 > .3) l.push([.24, ALEA_COM(["👀 Pour l'instant, chacun tient sa place : le premier tour est une mise en jambes.", "🛞 Premier tour prudent : tout se jouera au deuxième.", "🌄 Profitez du décor : le vrai combat commence au prochain tour."])]);
  if (!seul) (o.cartes || []).slice(0, 2).forEach((t, k) => l.push([k ? .52 : .2, t]));   // v24.75 : en 8 s, la place va aux dépassements (les cartes se lisent dans le résultat)
  if (!seul) l.push([o.wTour2, "🔔 Dernier tour ! " + ALEA_COM(["Les positions vont bouger…", "C'est maintenant que tout se décide.", "Accrochez-vous !"])]);
  const dep = depassementsScen(o.scen, o.grille).filter(x => x[0] > o.wTour2 + (seul ? .15 : .02));   // seul : ~2 s pour lire la première phrase
  dep.forEach(x => { x.vu = x[0]; l.push(x); });   // vu : l'instant où il se voit à l'écran
  if (!dep.length) l.push([o.wTour2 + .12, ALEA_COM(["🧊 Personne ne lâche rien : les positions se figent.", "🤝 Ordre inchangé : la grille avait vu juste."])]);
  const wL = o.uLigne ? (o.uLigne - .1) / .9 : 0;   // v22.19 · la ligne sur l'échelle du commentaire (commenterLong, course sans feux, dit la phrase w à .1 + .9 w de la course)
  const phL = [wL ? wL - .08 : .95, ALEA_COM(["🏁 La ligne approche…", "🏁 Derniers mètres !"])]; l.push(phL);
  l.sort((a, b) => a[0] - b[0]);
  for (let k = 1; k < l.length; k++) if (l[k][0] >= 0 && l[k][0] - l[k - 1][0] < ESP) { const w = l[k - 1][0] + ESP;   // le temps de lire chaque phrase
    if (seul && l[k].vu !== undefined && w - l[k].vu > .15) { l.splice(k, 1); k--; } else l[k][0] = w; }   // v24.74 : un dépassement qu'il faudrait dire plus d'une seconde trop tard ne se dit pas
  // v22.19 · uLigne = le 1er passe la ligne : « derniers mètres » juste avant, et aucune phrase de dépassement repoussée après la ligne (il n'y en a plus à l'écran)
  if (wL) { phL[0] = Math.min(phL[0], wL - .035); l = l.filter(x => x === phL || x[0] < 0 || x[0] <= phL[0] - (seul ? .2 : .05)).sort((a, b) => a[0] - b[0]); }
  // les blancs du 2e tour : qui mène À CET INSTANT (lu sur la piste : jamais en avance sur l'image)
  const tete = w => { const s = o.scen(w), ord = o.grille.slice().sort((a, b) => s[b] - s[a]); return ord; };
  for (let k = 1; k < l.length; k++) { const a = l[k - 1][0], b = l[k][0]; if ((seul || a > o.wTour2) && b - Math.max(0, a) > (seul ? .5 : .16) && o.grille.length > 1) { const w = Math.max(0, a) + (b - Math.max(0, a)) / 2, t = tete(w);
    l.splice(k, 0, [w, ALEA_COM(["🥇 " + t[0] + " mène, " + t[1] + " en embuscade !", "👀 " + t[0] + " en tête, mais " + t[1] + " n'est pas loin…", "🎙️ Le point : " + t.slice(0, 3).join(", ") + "."])]); k++; } }
  return l.filter(x => x[0] < .99);
}
let GP_FIN_LONG = null;   // la phrase d'arrivée de la grande course (dite par commenter(…, -1))
/** lance le commentaire de la grande course sur l'horloge GP_HORLOGE (la pause le met en attente) */
function commenterLong(L) {
  GP_COM.forEach(clearTimeout); GP_COM = []; const H = GP_HORLOGE; if (!H) return; const d = H.total - H.feux;
  // v22.18 : la phrase suivante remplace le texte de la bulle déjà là (au lieu de reconstruire la bulle) : reconstruire relançait le calcul du style de toute la page, une saccade toutes les ~3 s
  const dire = t => { const b = document.querySelector("#gp-piste .gp-com"); if (!b) return; const sp = b.firstElementChild;
    if (t && sp && sp.classList.contains("gp-com-t") && sp.childNodes.length === 1 && sp.firstChild.nodeType === 3) { sp.firstChild.data = t;
      if (sp.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) sp.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "cubic-bezier(.2,.8,.2,1)" }); return; }
    b.innerHTML = t ? '<span class="gp-com-t">' + esc(t) + "</span>" : ""; };
  const l = L.map(([w, t]) => [w < 0 ? Math.min(300, H.feux) : H.feux + (H.feux ? w : w + .1 * (1 - w)) * d + 150, t]); let k0 = -1;   // sans feux (2D) : la phrase d'ouverture a 2,6 s pour être lue
  const iv = setInterval(() => { if (GP_HORLOGE !== H) { clearInterval(iv); return; } const t = tempsCourse(H); let k = -1; l.forEach((x, j) => { if (x[0] <= t) k = j; }); if (k > k0) { k0 = k; dire(l[k][1]); } if (t > H.total + 9000) clearInterval(iv); }, 120);
  GP_COM.push(iv);
}
/** les données du commentaire pour une vraie manche */
function phrasesLonguesManche(y, i, SC) {
  const etapes = etapesGP(y), et = etapes[i], m = et && et.m; if (!m) return null; const P = phrasesCourse(y, i) || {};
  const iR = m.iR !== undefined ? m.iR : null, nbBat = iR === null ? null : m.l.filter(x => x.bonus > 0).length;
  const cartes = []; m.l.forEach(x => cartesLigne(x).forEach(z => { if (!z.invalide && z.gain) { const cd = carteDef(z.id); if (cd) cartes.push(z.gain > 0 ? cd.ico + " " + x.nom + " avait joué son " + cd.nom + " : ça va payer (+" + z.gain + ")…" : cd.ico + " " + x.nom + " a misé son " + cd.nom + "… raté (" + z.gain + ")."); } }));
  const bat = iR === null ? [] : m.l.filter(x => x.bonus > 0).map(x => x.nom);
  GP_FIN_LONG = (P.fin || "🏁 Arrivée !") + (bat.length ? " 🎯 " + bat.join(", ") + (bat.length > 1 ? " battent" : " bat") + " l'indice." : "");
  return phrasesLongues({ mois: moisLong(et.k), grille: SC.noms, scen: SC.scen, wTour2: SC.wTour2, uLigne: SC.uLigne, iR, nbBat, cartes });
}
/* ---------- v20.47 (Théo) · ⏸ Pause / ▶ Reprendre : l'animation, le commentaire et le son s'arrêtent, puis repartent là où ils en étaient ---------- */
let GP_HORLOGE = null;   // { t0, pauses, pause, total (ms, feux compris), feux, cle }
function tempsCourse(H) { return (H.pause || performance.now()) - H.t0 - H.pauses; }
function enPauseGP() { const a = GP_INST && GP_INST.api; return !!(a && a.suspendu && a.suspendu()); }
function basculerPauseGP(forcer) {
  const api = GP_INST && GP_INST.api; if (!api || !api.suspendre || !api.enCours()) { majPauseGP(); return; }
  const p = forcer !== undefined ? forcer : !api.suspendu(); if (p === api.suspendu()) return; api.suspendre(p); const H = GP_HORLOGE, now = performance.now();
  if (H) { if (p) H.pause = now; else if (H.pause) { H.pauses += now - H.pause; H.pause = 0; } }
  if (window.SONS) { const son = !!(H && H.son);   // la course en direct (sans son) ne bloque jamais l'ambiance
    if (p) { if (son && SONS.pauseCourse) SONS.pauseCourse(); }
    else if (son) { const t = tempsCourse(H), avant = Math.max(0, H.feux - t), reste = H.total - Math.max(t, H.feux); if (reste > 300) SONS.course(reste, avant, H.cle, H.musique ? { musique: true } : undefined); else if (SONS.repriseCourse) SONS.repriseCourse(); }
    else if (SONS.repriseCourse) SONS.repriseCourse(); }
  majPauseGP();
}
/** v20.62 (Théo, 25/11) · plein écran : toujours un ▶ utile, avec son nom écrit. Avant le 1/12/2026 « ▶ Course de démo » (la 🎬 démo, rien ne compte),
 *  ensuite « ↻ Revoir » (la vraie course du mois choisi ; un seul mot partout, relecture du 25/11). ⏭ (aller à l'arrivée) ne se montre que pendant une course. */
function majPlayPlein() {
  const b = document.querySelector(".gpp-play"); if (!b) return;
  const demo = !!document.getElementById("gp-demo"), rj = document.getElementById("gp-rejouer"), neuve = !demo && !!rj && /Regarder/.test(rj.textContent), lib = demo ? "▶ Course de démo" : neuve ? "▶ Regarder" : "↻ Revoir";   // une course pas encore regardée : jamais « Revoir »
  if (b.dataset.lib === lib) return; b.dataset.lib = lib;
  b.textContent = lib; b.title = demo ? "Course de démonstration (rien ne compte)" : neuve ? "Regarder la course" : "Revoir la course";
  b.setAttribute("aria-label", demo ? "Lancer la course de démonstration (rien ne compte)" : b.title);
}
function majPauseGP(leger) {
  const api = GP_INST && GP_INST.api, en = !!(api && api.enCours && api.enCours()), p = en && enPauseGP(), v = en + "|" + p;
  if (leger && majPauseGP.v === v) return; majPauseGP.v = v;   // v22.18 : à chaque image (etiquettesGP), rien à faire si rien n'a changé
  document.querySelectorAll("#gp-pause, .gpp-pause").forEach(b => { if (b.dataset.v === v) return; b.hidden = !en; b.dataset.v = v; b.setAttribute("aria-pressed", String(p));
    b.setAttribute("aria-label", p ? "Reprendre la course" : "Mettre la course en pause"); b.textContent = p ? "▶ Reprendre" : "⏸\uFE0F Pause"; });
  document.querySelectorAll(".gpp-fin").forEach(b => { if (b.hidden !== !en) b.hidden = !en; });   // v20.62 : ⏭ seulement pendant une course (sinon inutile)
  document.querySelectorAll(".gpp-play").forEach(b => { if (b.hidden !== en) b.hidden = en; });   // pendant la course : ⏸ / ⏭ ; à l'arrêt : ▶
}
/* ---------- v20.47 (Théo) · 📷 Mode photo : toute l'interface disparaît (boutons, sous-titres, bandeaux, têtes) pour admirer le décor ; un toucher (ou Échap, ou le retour) la ramène ---------- */
function modePhotoGP(on, y) {
  if (on && !GP_PLEIN) { ouvrirPleinGP(y); setTimeout(() => modePhotoGP(true, y), 350); return; }
  const P = GP_PLEIN; if (!P) return; if (!!P.photo === !!on) return; P.photo = !!on;
  P.o.classList.toggle("photo", P.photo);
  if (P.photo) { const h = document.createElement("div"); h.className = "gpp-photo-aide"; h.textContent = "📷 Mode photo · touche l'écran pour revenir"; P.o.appendChild(h); setTimeout(() => h.remove(), 2600);
    /* v21.23 (Théo, 27/11) : un pincement n'est jamais un « toucher pour revenir » (doigts comptés), et le lâcher n'est plus bloqué : la 3D le reçoit
       (avant, elle gardait un doigt fantôme et le zoom sautait en arrière au geste suivant) */
    let d = null; const doigts = new Set(); P.photoDown = ev => { doigts.add(ev.pointerId); if (doigts.size === 1) d = { x: ev.clientX, y: ev.clientY, t: performance.now(), multi: false }; else if (d) d.multi = true; };
    P.photoUp = ev => { doigts.delete(ev.pointerId); if (!d) return; const tap = !d.multi && !doigts.size && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 8 && performance.now() - d.t < 350; if (!doigts.size) d = null; if (tap && performance.now() - P.photoT > 400) setTimeout(() => modePhotoGP(false), 0); };
    P.photoCancel = ev => { doigts.delete(ev.pointerId); if (!doigts.size) d = null; };
    P.photoT = performance.now(); P.o.addEventListener("pointerdown", P.photoDown, true); P.o.addEventListener("pointerup", P.photoUp, true); P.o.addEventListener("pointercancel", P.photoCancel, true); }
  else { P.o.removeEventListener("pointerdown", P.photoDown, true); P.o.removeEventListener("pointerup", P.photoUp, true); P.o.removeEventListener("pointercancel", P.photoCancel, true); const h = P.o.querySelector(".gpp-photo-aide"); if (h) h.remove(); }
  GP_ETQ = null; if (GP_INST) { GP_INST.api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); }
}
/* ---------- 🎬 V16.12 · Bande-annonce avant la course · V16.70 : « le circuit, la règle, le trésor » (affiche de cinéma) ---------- */
const BA_STYLE = {   // couleurs et police de chaque circuit (la bande-annonce prend le ton de l'univers)
  abudhabi: ["#FF9A3D", "#FFE2B0", "sans"], bahrein: ["#FFB547", "#FFE9C2", "serif"], djeddah: ["#E2B93B", "#F3E6C4", "serif"], melbourne: ["#FF6FA8", "#FFFFFF", "serif"],
  suzuka: ["#E2B93B", "#F4EAD2", "serif"], miami: ["#5CF2FF", "#E6D2FF", "sans"], montreal: ["#FFE81F", "#FFFFFF", "sans"], silverstone: ["#FF8A3D", "#F6D29A", "large"],
  spa: ["#FF2A2A", "#FFFFFF", "serif"], monza: ["#E5484D", "#F7CF55", "sans"], singapour: ["#FF8FB8", "#F7CF55", "serif"], interlagos: ["#C8102E", "#F4F1EA", "sans"], lasvegas: ["#3ED6E0", "#FFFFFF", "serif"] };
let BA_OUVERTE = null;
/* v22.86 (Théo, 10/12/2026 : « la bande-annonce des cartes, ça apporte pas grand-chose ») : plus jamais toute seule, aucun mois ; reste le bouton 🎬 du menu de la piste */
const BA_AUTO = false;
/* V16.70 · Trois plans, un seul message par plan (avis de Théo : « mettre en avant le nouveau circuit, la règle du mois, l'objet à trouver »).
   0-1,8 s LE CIRCUIT (la carte peinte en plein cadre, travelling + lueur qui balaie, le nom de l'univers en titre d'affiche) · 1,8-3,7 LA RÈGLE DU MOIS (carton de film muet)
   · 3,7-6,95 LE TRÉSOR (silhouette noire bordée de lumière, l'énigme ; l'objet ne s'éclaire qu'à moitié en fin de plan) · 6,95 les 5 feux · 8,2 « C'est parti ! » jusqu'à 9,0.
   Un seul des deux (règle ou trésor) : le plan 1 dure 2,2 s. Sans les deux (chauffe sans trésor) : 3,95 s avec deux balayages de lumière (6 s en tout).
   Le trésor n'apparaît que pour la manche du mois (ou la dernière course) : jamais sur la rediffusion d'une vieille manche.
   Jamais affiché : points, classement, pilotes, résultat du mois, emplacement du trésor, chercheurs. Animations réduites : une affiche fixe, 7 s, un toucher ferme. */
function brefRegle(r) { return (r.bref || String(r.txt || "").split(/(?<=[.!?])\s/)[0].replace(/\.$/, "")).replace(/ ([:;!?])/g, "\u00a0$1"); }   // espace insécable : jamais « : » seul en début de ligne
const sansArticle = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^(le |la |les |l')/, "").replace(/[^a-z0-9]/g, "");
function bandeAnnonce(y, i, ensuite) {
  if (BA_OUVERTE) BA_OUVERTE.fermer(false);
  const etapes = etapesGP(y), et = etapes[i], c = championnat(y), kGP = et.k || (c.chauffe ? CHAUFFE_K : y * 100 + 1), ci = circuitDe(kGP), G = GPS[ci];
  const st = BA_STYLE[ci] || ["#9B87FF", "#FFFFFF", "sans"], img = window.Piste && Piste.carte ? Piste.carte(ci) : null;
  const spe = et.k ? moisSpecial(y, et.k) : null, pg = !spe && et.k && typeof piegeMois === "function" ? piegeMois(y, et.k) : null, regle = spe || pg;
  // le trésor : seulement pour la manche du mois, ou la dernière course jouée (pas sur la rediffusion d'une vieille manche) ; pas chargé, absent ou déjà trouvé : plan sauté
  const iDer = etapes.reduce((a, e, q) => e.avenir ? a : q, -1), duMois = !!et.avenir || i === iDer;
  const tr = duMois && typeof tresorsOuverts === "function" && tresorsOuverts() ? tresorDuCircuit(ci) : null;
  // l'horloge du film : chaque plan commence où le précédent s'arrête
  const d1 = regle && tr ? 1.8 : regle || tr ? 2.2 : 3.95, t2 = d1, t3 = t2 + (regle ? 1.9 : 0), dT = 3.25, tFeux = t3 + (tr ? dT : 0), tOut = tFeux + 1.25, total = reduit ? 7000 : Math.round((tOut + .8) * 1000);
  const zFin = tFeux - .22;   // le dernier plan s'efface juste avant que les feux descendent (pas de chevauchement)
  const T = v => v.toFixed(2) + "s", plan = (cl, a, z, h) => '<section class="ba-plan ' + cl + '" style="--a:' + T(a) + ";--z:" + T(z) + '">' + h + "</section>";
  // PLAN 1 · le circuit
  const sous = c.chauffe ? "Tour de chauffe · " + MOIS_L[kGP % 100 - 1] : "Manche " + (et.k ? et.k % 100 : 1) + "/12 · " + MOIS_L[kGP % 100 - 1];
  const p1 = plan("ba-p1", 0, regle || tr ? t2 : zFin, '<h2 class="ba-titre">' + esc(G.ville) + '</h2><i class="ba-barre"></i>' +
    (sansArticle(G.gp) === sansArticle(G.ville) ? "" : '<p class="ba-gp"><span>' + G.drap + "</span> " + esc(G.gp) + "</p>") + '<p class="ba-leg">' + esc(sous) + "</p>");   // chauffe : « Le Garage des rêves » ne répète pas le titre
  // PLAN 2 · la règle du mois, en mots simples
  const p2 = regle ? plan("ba-p2", t2, tr ? t3 : zFin, '<i class="ba-ico">' + regle.ico + '</i><p class="ba-etiq">' + (spe ? "Mois spécial" : "Piège du circuit") + "</p>" +
    '<h3 class="ba-regle">' + esc(regle.nom) + '</h3><p class="ba-bref">' + esc(brefRegle(regle)) + "</p>") : "";
  // PLAN 3 · le trésor du mois : l'objet en silhouette qui s'allume, l'énigme mot à mot (jamais l'emplacement)
  let p3 = "";
  if (tr) {
    // l'énigme arrive vite (0,6 s) puis reste ~2,3 s à lire ; jamais coupée : la police rétrécit avec la longueur
    const brut = String(tr.enigme || "Un trésor est caché sur ce circuit : l'énigme apparaîtra quand tu lanceras ta recherche."),   /* v20.86 : serveur V96, pas d'énigme avant le départ */ mots = brut.split(/\s+/).filter(Boolean), pas = Math.min(.05, .6 / Math.max(1, mots.length)), lg = brut.length > 130 ? " l3" : brut.length > 90 ? " l2" : "";
    const enig = mots.map((m, q) => '<span style="--m:' + T(t3 + .35 + q * pas) + '">' + esc(m) + "</span>").join(" ");
    const parts = [0, 1, 2, 3, 4, 5, 6].map(q => '<b style="--k:' + (q * 51 + 12) + "deg;--q:" + (q % 3) + '"></b>').join("");
    p3 = plan("ba-p3", t3, zFin, '<div class="ba-relique" style="--r:' + T(t3 + .45) + ";--rd:" + T(dT - .45) + '"><i class="ba-rai"></i><i class="ba-rayons"></i><span class="ba-objet">' + (TRESOR_SVG[tr.type] || TRESOR_SVG.gemme) + '</span><span class="ba-parts">' + parts + "</span></div>" +
      '<div class="ba-cart"><p class="ba-etiq">🗝️ ' + (et.avenir || !et.k || c.chauffe ? "Le trésor du mois" : "Le trésor du circuit") + '</p><p class="ba-enig' + lg + '">' + enig + '</p><p class="ba-ou" style="--m:' + T(t3 + 1) + '">À chercher dans la Visite 3D</p>' +
      (tr.indice2 ? '<p class="ba-ind" style="--m:' + T(t3 + 1.15) + '">💡 ' + esc(tr.indice2) + "</p>" : "") + "</div>");   // indice 2 : le serveur ne l'envoie qu'une fois demandé par le joueur (v21.50, serveur V111)
  }
  // les feux sous le rappel du circuit, puis le départ (plus de têtes de pilotes : avis des critiques, elles servaient peu)
  const feux = [0, 1, 2, 3, 4].map(q => { const t = tFeux + q * .25; return '<i style="--d:' + t.toFixed(2) + "s;--l:" + (tOut - t).toFixed(2) + 's"></i>'; }).join("");
  const rappel = '<p class="ba-rappel"><span>' + G.drap + "</span> " + esc(G.ville) + "</p>";
  const go = ensuite ? "C'est parti !" : et.avenir ? "Verdict à la fin du mois" : "Rendez-vous au premier départ";
  const o = document.createElement("div"); o.className = "ba ba-" + st[2] + (reduit ? " reduit" : "") + (tr ? " a-tresor" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Bande-annonce : " + G.gp);
  [["--b1", st[0]], ["--b2", st[1]], ["--t", (total / 1000) + "s"], ["--t2", T(t2)], ["--t3", T(t3)], ["--tf", T(tFeux)], ["--tx", T(tOut)], ["--fz", T(regle || tr ? t2 : tFeux)]].forEach(([k, v]) => o.style.setProperty(k, v));
  o.innerHTML = '<div class="ba-fond' + (regle ? " f2" : "") + (tr ? " f3" : "") + '"' + (img ? ' style="background-image:url(&quot;' + img.replace(/"/g, "%22") + '&quot;)"' : "") + '></div><i class="ba-lueur' + (!regle && !tr ? " x2" : "") + '"></i><div class="ba-voile"></div>' +
    '<div class="ba-plans">' + p1 + p2 + p3 + "</div>" +
    '<div class="ba-s5">' + rappel + '<div class="ba-feux">' + feux + '</div></div><div class="ba-flash"></div><b class="ba-go' + (go.length > 14 ? " long" : "") + '">' + esc(go) + "</b>" +
    '<div class="ba-bande h"></div><div class="ba-bande b"></div><span class="ba-pause-i" aria-hidden="true">❚❚</span>' + (reduit ? '<span class="ba-aide">Touche l\'écran pour fermer</span>' : "") + '<button class="ba-passer" type="button">Passer ›</button>';
  document.body.appendChild(o);
  // V16.16 : seul « Passer » (ou Échap / retour) ferme ; en arrière-plan ou sur appui long (> 350 ms), arrêt sur image
  const pause3d = b => { try { if (GP_INST && GP_INST.api.pause) GP_INST.api.pause(b); } catch (e) { } }; pause3d(true);   // V16.17 : la 3D ne tourne pas sous la bande-annonce
  let fini = false, joue = 0, t0 = performance.now(), t = setTimeout(() => fermer(true), total), raf = 0, feu = 0, appui = 0;
  const raisons = new Set(), ecoule = () => joue + (raisons.size ? 0 : performance.now() - t0);
  // V16.75 · la musique de l'univers (sons.js), posée sur les vrais temps des plans ; figée avec l'image, coupée en fondu à la fermeture
  const S = typeof SONS !== "undefined" ? SONS : null, cleU = (window.Piste && Piste.TRACES && Piste.TRACES[ci] || {}).peint || "";
  const optM = { plans: [0].concat(regle ? [t2 * 1000] : [], tr ? [t3 * 1000] : []), tFeux: tFeux * 1000, tOut: tOut * 1000, reduit };
  let mus = S && S.musiqueBA ? S.musiqueBA(cleU, optM) : null;
  const pauser = r => { if (fini) return; if (!raisons.size) { joue += performance.now() - t0; clearTimeout(t); o.classList.add("pause"); if (mus) mus.pause(); } raisons.add(r); };
  const reprendre = r => { if (fini || !raisons.delete(r) || raisons.size) return; t0 = performance.now(); o.classList.remove("pause"); if (mus) mus.reprendre(); t = setTimeout(() => fermer(true), Math.max(300, total - joue)); };
  /* V16.75 · une petite astuce en haut (jamais sur le titre), qui part seule après 3 s, d'un toucher ailleurs, ou pour de bon avec ✕ :
     son coupé dans l'appli → bouton pour l'activer ; son bloqué par le navigateur → un toucher le réveille ; sinon, une seule fois : monter le volume */
  const memo = k => { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } }, retenir = k => { try { localStorage.setItem(k, "1"); } catch (e) { /* rien */ } };
  let astuce = null, tAst = 0;
  const oterAstuce = () => { clearTimeout(tAst); if (!astuce) return; const a = astuce; astuce = null; a.style.opacity = "0"; setTimeout(() => a.remove(), 260); };
  const reveiller = () => { if (S && S.bloque && S.bloque()) S.debloquer(ecoule()); };
  function montrerAstuce() {
    if (fini || !S) return;
    const cas = !S.actif() ? ["versus.astuceSon.coupe", "🔇 Son coupé", "Activer pour la musique"] : S.bloque && S.bloque() ? ["versus.astuceSon.bloque", "🔊 Touche pour la musique", ""] : ["versus.astuceVolume", "🎵 Monte le volume pour la musique", ""];
    if (memo(cas[0])) return; if (cas[0] === "versus.astuceVolume") retenir(cas[0]);   // celle-ci : une seule fois par appareil (le mode silencieux du téléphone ne se voit pas depuis le web)
    const a = astuce = document.createElement("div"); a.className = "ba-astuce"; a.setAttribute("role", "status");
    a.style.cssText = "position:absolute;z-index:9;top:max(6px,calc(3.5vh - 15px));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;max-width:calc(100% - 32px);padding:4px 4px 4px 12px;border-radius:999px;background:rgba(0,0,0,.78);border:1px solid rgba(255,255,255,.28);font:600 12px/1.2 Saira,sans-serif;color:#fff;white-space:nowrap;transition:opacity .25s;cursor:pointer";
    const bt = "border:0;border-radius:999px;font:700 12px/1 Saira,sans-serif;cursor:pointer;padding:6px 9px;";
    a.innerHTML = "<span>" + cas[1] + "</span>" + (cas[2] ? '<button type="button" class="ba-astuce-ok" style="' + bt + 'background:' + st[0] + ';color:#000">' + cas[2] + "</button>" : "") +
      '<button type="button" class="ba-astuce-x" aria-label="Ne plus afficher" style="' + bt + 'background:transparent;color:rgba(255,255,255,.75)">✕</button>';
    ["pointerdown", "pointerup"].forEach(ev => a.addEventListener(ev, e => e.stopPropagation()));   // ni pause (appui long) ni fermeture (mode réduit)
    a.addEventListener("click", e => { e.stopPropagation();
      if (e.target.closest(".ba-astuce-x")) retenir(cas[0]);
      else if (e.target.closest(".ba-astuce-ok")) { S.basculer(true); if (!fini) mus = S.musiqueBA(cleU, Object.assign({}, optM, { depuis: ecoule() })); }
      else reveiller();
      oterAstuce(); });
    o.appendChild(a); tAst = setTimeout(oterAstuce, 3000);
  }
  setTimeout(montrerAstuce, 300);   // le temps que le navigateur dise si le son est bloqué
  o.addEventListener("pointerup", () => { reveiller(); oterAstuce(); });   // toucher ailleurs : l'astuce part, et le son se réveille s'il était bloqué
  // CHAQUE bip des feux suit l'horloge de l'image : figé avec elle (appui long, arrière-plan)
  const tic = () => { if (fini) return; const e = ecoule() / 1000;
    if (!reduit && feu < 6 && e >= (feu < 5 ? tFeux + feu * .25 : tOut)) { if (typeof SONS !== "undefined" && SONS.feuBA) SONS.feuBA(feu); feu++; }   // un bip par feu, puis le départ
    raf = requestAnimationFrame(tic); };
  raf = requestAnimationFrame(tic);
  const visib = () => { if (document.visibilityState === "hidden") pauser("cache"); else reprendre("cache"); };
  const clavier = e => { if (e.key === "Escape") fermer(true); };
  const bas = e => { if (e.target.closest(".ba-passer")) return; if (reduit) { fermer(true); return; } clearTimeout(appui); appui = setTimeout(() => pauser("appui"), 350); };
  const haut = () => { clearTimeout(appui); reprendre("appui"); };
  o.addEventListener("pointerdown", bas); ["pointerup", "pointercancel", "pointerleave"].forEach(ev => o.addEventListener(ev, haut)); o.addEventListener("contextmenu", e => e.preventDefault());
  document.addEventListener("visibilitychange", visib); document.addEventListener("keydown", clavier);
  function fermer(lancer) { if (fini) return; fini = true; clearTimeout(t); clearTimeout(appui); cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", visib); document.removeEventListener("keydown", clavier);
    clearTimeout(tAst); if (mus) mus.arreter(.3);   // V16.75 : fondu de 0,3 s sur la musique
    if (feu > 0 && feu < 6 && typeof SONS !== "undefined" && SONS.arreter) SONS.arreter();   // « Passer » en plein milieu des feux : on coupe le son
    BA_OUVERTE = null; pause3d(false); o.classList.add("fin"); setTimeout(() => o.remove(), 450); if (lancer && ensuite) setTimeout(ensuite, 250); }
  o.querySelector(".ba-passer").addEventListener("click", e => { e.stopPropagation(); fermer(true); });
  BA_OUVERTE = { fermer };
}
let GP_RELANCES = 0, GP_DIRECT_VU = "";   // audit B6 : relances automatiques du circuit 3D après une coupure du navigateur
/* v20.53 (Théo : écran noir puis lag en arrivant sur le Podium) · en passant d'un onglet à l'autre, la page s'affiche D'ABORD avec la carte cuite
   déjà décodée posée au bon endroit, puis, à l'image suivante, le dessin animé (ou la 3D) est monté ou raccroché par-dessus, à l'identique */
let GP_DIFFERER = false;
function fondImmediatGP(v) {
  try { const pi = v.querySelector("#gp-piste"), sc = v.querySelector("#gp-scene"); if (!pi || !sc || !pi.classList.contains("en2d") || !window.Piste || !Piste.fond2D) return;
    const f = Piste.fond2D(pi.dataset.circuit, sc.clientWidth, sc.clientHeight); if (!f) return;
    sc.style.backgroundColor = f.couleur; sc.style.backgroundImage = f.image; sc.style.backgroundSize = f.taille; sc.style.backgroundPosition = f.position; sc.style.backgroundRepeat = "no-repeat"; } catch (e) { /* le fond « cover » reste */ }
}
function brancherGP(v, y) {
  fondImmediatGP(v);
  if (GP_DIFFERER) { GP_DIFFERER = false; const pi = v.querySelector("#gp-piste");
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!(pi && pi.isConnected && v.querySelector("#gp-piste") === pi)) return;
      if (VUE_AFFICHEE !== "trophees") { delete VUES_FAITES.trophees; return; }   // Podium déjà quitté : rien ne démarre en coulisses ; il sera redessiné au retour
      brancherGP0(v, y); reveillerGP(); })); return; }   // à l'image d'après : la 1re est déjà peinte
  brancherGP0(v, y);
}
function brancherGP0(v, y) {
  const etapes = etapesGP(y), i = GP_ETAPE !== null && GP_ETAPE < etapes.length ? GP_ETAPE : etapeParDefaut(etapes, y), et = etapes[i];
  const pi = v.querySelector("#gp-piste"), scene = v.querySelector("#gp-scene"); if (!pi || !scene) return;
  if (!window.Piste) { scene.innerHTML = '<p class="gp-nopiste">Circuit indisponible : recharge l\'appli.</p>'; return; }
  const c = championnat(y), kGP = et.k || (c.chauffe ? CHAUFFE_K : y * 100 + 1), ci = circuitDe(kGP), deux = pi.classList.contains("en2d"), qui = quiEcurie();
  if (carte2D(ci) && !Piste.TRACES[ci]) {   // 🔗 2028 : le dessin de la carte n'est pas encore là (js/cartes-<an>.js, js/44-annees.js) : on l'attend, puis on redessine
    scene.innerHTML = '<p class="gp-nopiste" data-carte-attend>' + (typeof cartesAttente === "function" ? cartesAttente() : "🗺️ La carte arrive…") + "</p>";
    if (typeof chargerCartesSaison === "function") chargerCartesSaison(true); return; }   // R1 : après un échec, chargerCartesSaison ne redemande rien (attend le réseau)
  const DM = GP_DEMO && demoPossible(et, courseDirect(etapes, i, kGP)) ? GP_DEMO : null;   // v20.52 : 🎬 course de démonstration
  const amb = (equipDe(qui) || {}).circuit || "classique", vs = voituresGP(), vue = vueGP(ci);
  const cle = [ci, amb, deux ? "2d" : "3d", JSON.stringify(vs), "", couleurAccent()].join("|");
  const nivNeuf = GP_NIV_PERMIS && Date.now() - GP_NIV_PERMIS < 2000 && qualiteAChanger(); GP_NIV_PERMIS = 0;   // qualité 3D : seulement à un vrai changement de vue (voir permettreQualiteGP)
  if (GP_INST && GP_INST.cle === cle && !nivNeuf) { scene.appendChild(GP_INST.boite); GP_INST.api.redim(); }
  else {
    if (GP_INST) { try { GP_INST.api.detruire(); } catch (e) { } GP_INST.boite.remove(); GP_INST = null; }
    const boite = document.createElement("div"); boite.className = "gp-rendu"; scene.appendChild(boite);
    const focus = vue === "poursuite" ? suiviGP() : ETAT.gpFocus && D.personnes.some(p => p.nom === ETAT.gpFocus) ? ETAT.gpFocus : (qui && D.personnes.some(p => p.nom === qui) ? qui : D.personnes[0].nom);
    const api = Piste.monter(boite, { circuit: ci, effets: true, ambiance: amb, mode: deux ? "2d" : "3d", camera: vue === "poursuite" ? "poursuite" : camGP(), sansVoitures: vue === "visite" && !voituresEnVisite(ci), tour: TOUR_GP, voitures: vs, pts: et.pts, focus,
      atoutCol: null, piegeCol: null, accent: couleurAccent(), titre: GPS[ci].gp + ", " + GPS[ci].ville, portrait: n => avatarCourse(n),   // v20.59 (relecture jeu-joueur) + v20.61 (Théo : en course, toujours le visage, jamais le casque de l'écurie) : la même tête que partout (accessoire du mois en cours, ou accessoire mérité), plus un 2e costume du même univers
      image: etiquettesGP, toucher: n => { if (vueGP(ci) === "poursuite") { suivreGP(n); return; } if (vueGP(ci) === "visite") return; /* v21.38 : en Visite, toucher une F1 garée ne fait rien (on explore le décor) */ ETAT.gpFocus = n; garder(); if (GP_INST) GP_INST.api.focus(n); toast("👀 " + n + " est mis en avant."); },
      perdu: () => { if (GP_INST && GP_INST.boite === boite) GP_INST = null;   // audit B6 : circuit coupé par le navigateur → on le relance (2 fois au plus)
        if (GP_RELANCES < 2 && typeof rendreTrophees === "function") { GP_RELANCES++; setTimeout(() => { if (boite.isConnected && !document.hidden) rendreTrophees(); }, 400); } } });
    GP_INST = { cle, api, boite, niv: api.type === "3d" && api.qualite ? api.qualite().niveau : "" };
    if (api.type === "2d" && !deux) { pi.classList.add("en2d"); const cb = pi.querySelector("#gp-cam-b"); if (cb) cb.remove(); }
  }
  // V16.10 · une manche par mois : grille de départ dans l'ordre du classement d'avant le mois ; le meilleur du mois boucle exactement un tour
  if (vue && vue !== "2d") appliquerVue3(GP_INST.api, vue);
  // v24.64 (Théo, 30/12/2026) · Atelier du Père Noël, Carte 2D : une fois l'arrivée vue sur cet appareil, la voiture reste découverte, à la couleur du vainqueur, pour toujours
  if (GP_INST.api.vainqueurs) { const AR = APERCU_RIDEAU, fini = kGP === CHAUFFE_K && !AR && et.m && !et.avenir;
    GP_INST.api.vainqueurs(AR ? (AR.leve && AR.arr || []).slice(0, 1) : fini ? et.m.l.filter(z => z.rg === 1).map(z => z.nom) : [], AR ? AR.leve : fini && !rideauGP(y, et)); }
  const api = GP_INST.api, mc = mancheGP(etapes, i, kGP), SC = i > 0 && !et.avenir && et.m && api.jouerScenario ? scenarioCourse(mc) : null;
  const DR = SC ? null : courseDirect(etapes, i, kGP);   // v20.47 : la course en direct (tour 1, le peloton avance avec le mois et le S&P)
  const demoVive = !!(DM && DM.enCours && !DM.lance && api.enCours());   // v20.52 : page redessinée sur la même piste pendant la démo : elle continue
  if (DM && DM.enCours && !DM.lance && !demoVive) { DM.enCours = false; GP_HORLOGE = null; GP_COM.forEach(clearTimeout); GP_COM = []; }   // autre piste (vue changée) : la démo s'arrête, retour sur la grille
  if (!demoVive) { GP_SCEN = SC; GP_GRILLE = SC || DR ? null : mc.grille; if (api.regler) api.regler({ tour: SC || DR ? 1 : mc.tour, grille: SC || DR ? null : mc.grille }); }   // v17.8 : en course scénarisée, les écarts viennent tous du scénario   // v16.28 : en course scénarisée, les distances sont en tours
  const pDep = SC ? SC.scen(0) : DR ? DR.dep : mc.depart, pArr = SC ? SC.scen(1) : DR ? DR.pts : mc.arrivee;
  const vu = vuGP(y), attend = () => rideauGP(y, et) && !APERCU_RIDEAU && !GP_VOULU;   // attend : le résultat est caché et personne n'a demandé la course
  // V16.16 : la manche n'est marquée « vue » qu'à l'arrivée (quitter pendant la bande-annonce ou la course ne la fait plus perdre)
  // V16.17 : un seul départ — après la bande-annonce (qui finit sur les 5 feux), la course part sans refaire les feux
  const finCourse = () => { setTimeout(majPauseGP, 0); const gc = GC_COURSE;
    if (gc) { gcMarquer(gc.cle); GC_COURSE = null; if (window.SONS && SONS.finMusique) SONS.finMusique(); bullesArrivee(); }   // v22.13 : la grande course finit sur la musique du circuit, sans foule ni klaxon
    else if (window.SONS && et.m) { const v1 = et.m.l.slice().sort((a, b) => a.rg - b.rg)[0]; if (v1) SONS.arrivee(saisonVisible() && !estChauffe(y) ? equipDe(v1.nom).klaxon : "fanfare", v1.nom === ETAT.moi, (Piste.TRACES[ci] || {}).peint); }   // V16.43 : la foule et le klaxon du vainqueur
    const sousRideau = !APERCU_RIDEAU && !!document.querySelector(".gp-rideau") && et.m && !et.avenir;   // v21.44 : la course était sous le rideau
    if (et.k && !et.avenir) marquerVuGP(y, et.k); bullesGP(y, i); commenter(y, i, -1);
    if (sousRideau) { const r1 = et.m.l.filter(z => z.rg === 1).map(z => z.nom); leverRideau(y, et.k, r1, et.k === CHAUFFE_K && estChauffe(y)); }
    };
  const jouer = feux => { if (et.k && !et.avenir && et.m) GP_VOULU = true;
    if (vueGP(ci) === "visite" && api.type === "3d") choisirVueGP("poursuite", y);   // v17.6 : la Visite n'a pas de voitures : la course se regarde en 🚁 Hélico
    if (DR) { const d = api.type === "3d" ? 4200 : 3000; GP_HORLOGE = { t0: performance.now(), pauses: 0, pause: 0, total: d, feux: 0, cle: null, son: false }; api.jouer(DR.dep, DR.pts, d, () => { majPauseGP(); if (window.SONS && SONS.repriseCourse) SONS.repriseCourse(); }, false); majPauseGP(); return; }   // v20.47 : le mois jusqu'à aujourd'hui, en accéléré, sans feux ni moteurs
    const LG = !!SC && courseLongue(); if (!LG) GP_FIN_LONG = null;
    if (LG && !GC) { const cleGC = y + "-" + et.k; if (!api.enCours()) api.placer(pDep);
      // v24.90 (Théo, 01/01/2027 : « par défaut en 2D, ça lance la course sans appuyer sur un bouton ; c'est uniquement pour revoir qu'on choisit ») : la 1re fois, elle part seule en 2D
      if (et.k > vuGP(y) && !gcVus().includes(cleGC)) { GC = { mode: "2d", cle: cleGC, plein: false }; ETAT.gp2d = "1"; garder();
        if (api.type !== "2d") { GP_REJOUER = true; rendreTrophees(); return; }
        const pi1 = document.getElementById("gp-piste"); if (pi1 && !GP_PLEIN) pi1.scrollIntoView({ block: "center", behavior: ANIM ? "smooth" : "auto" });
        setTimeout(() => { if (GP_INST && GP_INST.api === api && document.body.contains(GP_INST.boite)) { if (!api.enCours()) jouer(feux); } else if (GC && GC.cle === cleGC) GC = null; }, 700); return; }
      ouvrirAttenteGC(y, cleGC, moisLong(et.k), (mode, plein) => { GC = { mode, cle: cleGC, plein }; ETAT.gp2d = mode === "2d" ? "1" : "0"; if (mode === "3d") ETAT.gpVue3 = "poursuite"; garder(); if (plein) ouvrirPleinGP(y); GP_REJOUER = true; rendreTrophees(); }); return; }
    if (LG) { GP_REJOUER = true; if (passerEnHelico(y, api)) return; GP_REJOUER = false;   // la grande course de fin de mois, en 🚁 Hélico 3D (ou en 2D choisie)
      if (!GP_PLEIN && GC.plein) { GC = null; jouer(feux); return; }   // plein écran refusé ou fermé : retour à la salle d'attente
      if (gcAttendrePaysage(() => jouer(feux))) return;
      GC_COURSE = { cle: GC.cle, y, mois: moisLong(et.k), mode: GC.mode, rejouer: () => jouer(feux) }; GC = null; }
    const SCL = LG ? scenLongue(SC.scen, SC.wTour2, SC.noms) : null; if (SCL) GP_SCEN = Object.assign({}, SC, SCL);
    const f = LG ? false : feux !== false && i >= 1 && api.type === "3d", d = LG ? LONGUE_MS : SC ? (api.type === "3d" ? 17000 : 12000) : api.type === "3d" ? 6400 : 3000, cleS = (Piste.TRACES[ci] || {}).peint;
    GP_HORLOGE = { t0: performance.now(), pauses: 0, pause: 0, total: d + (f ? 3200 : 0), feux: f ? 3200 : 0, cle: cleS, son: true, musique: LG };
    if (LG) { const L = phrasesLonguesManche(y, i, SCL); if (L) commenterLong(L); else commenter(y, i, d + (f ? 3200 : 0), f ? 3200 : 0); surveillerFluidite(api, () => { if (GC_COURSE) GC = { mode: "2d", cle: GC_COURSE.cle }; GC_COURSE = null; ETAT.gp2d = "1"; GP_REJOUER = true; rendreTrophees(); }); }
    else commenter(y, i, d + (f ? 3200 : 0), f ? 3200 : 0); if (window.SONS) SONS.course(d, f ? 3200 : 0, cleS, LG ? { musique: true } : undefined);   // v22.13 : en grande course, la musique du circuit seule   // V16.43 : feux, moteurs ; v17.48 : + le thème du circuit (v20.53 : chaque circuit)
    if (SC) api.jouerScenario((SCL || SC).scen, d, finCourse, f); else api.jouer(mc.depart, mc.arrivee, d, finCourse, f); majPauseGP(); };
  const apresBA = () => { if (GP_INST && GP_INST.api === api && document.body.contains(GP_INST.boite) && !api.enCours()) jouer(false); };   // v22.18 : une course déjà partie (lancée pendant la bande-annonce) n'est jamais relancée   // v16.27 : piste reconstruite entre-temps : on ne lance rien
  if (GP_REJOUER && i > 0 && !et.avenir && !(GP_REJOUER === "puce" && attend())) { GP_REJOUER = false; setTimeout(jouer, 150); }
  else if (i > 0 && attend()) { if (!api.enCours()) api.placer(pDep); }   // sur la grille : « ▶ Regarder la course »
  else if (!et.avenir && et.k && et.k > vu && i > 0) { api.placer(pDep); if (!BA_OUVERTE) setTimeout(() => ereApres(() => { if (BA_OUVERTE) return; if (BA_AUTO) bandeAnnonce(y, i, apresBA); else apresBA(); }, "ba"), 300); }   // v16.93 : ereApres = après la scène du premier million
  else { const kBA = et.k || 0, cleBA = "versus.baVu." + y, baDue = et.avenir && kBA && kBA > +(stock.get(cleBA) || 0), cleDir = DR ? kGP + "|" + DR.dv.j : "";
    if (DR && !APERCU_RIDEAU && GP_DIRECT_VU !== cleDir && !api.enCours() && !(vueGP(ci) === "visite" && api.type === "3d")) { GP_DIRECT_VU = cleDir; api.placer(DR.dep);   // v20.47 : en arrivant, le peloton refait le mois jusqu'à aujourd'hui (une fois par jour et par visite)
      if (baDue && BA_AUTO) { stock.set(cleBA, String(kBA)); setTimeout(() => ereApres(() => bandeAnnonce(y, i, apresBA), "ba"), 400); } else setTimeout(() => { if (GP_INST && GP_INST.api === api && !api.enCours()) jouer(false); }, 450); }
    else { if (!api.enCours()) api.placer(pArr); if (baDue && BA_AUTO) { stock.set(cleBA, String(kBA)); setTimeout(() => ereApres(() => bandeAnnonce(y, i, null), "ba"), 400); } } }
  GP_REJOUER = false;
  if (DM && DM.lance) { DM.lance = false; setTimeout(() => jouerDemo(y, api, mc, ci), 250); }   // v20.52 : 🎬 la démo part une fois la piste montée
  const dm = v.querySelector("#gp-demo"); if (dm) dm.addEventListener("click", lancerDemo);
  const vu3 = v.querySelector("#gp-vue"); if (vu3) vu3.addEventListener("click", () => { const vers3d = pi.classList.contains("en2d"); ETAT.gp2d = vers3d ? "0" : "1"; garder(); rendreTrophees(); if (vers3d && !TRESOR_APERCU && !stock.get("versus.aideVisite")) { stock.set("versus.aideVisite", "1"); setTimeout(() => { toast("🧭 Visite 3D : glisse pour tourner, vers le haut ou le bas pour incliner, pince pour zoomer, deux doigts pour te déplacer ; de près, les flèches ▲ ▼ inclinent la vue, ◀ ▶ la tournent. 🎬 Survol : la visite guidée."); try { if (GP_INST && GP_INST.api.type === "3d" && !GP_INST.api.enCours()) GP_INST.api.survol(12000); } catch (e) { } }, 900); } });
  const sv = v.querySelector("#gp-survol"); if (sv) sv.addEventListener("click", () => { if (GP_INST && GP_INST.api.enCours()) { toast("Attends la fin de la course pour le survol."); return; }
    const pl = sv.closest("details"); if (pl) pl.open = false;
    // v17.10 : depuis la Carte 2D ou l'Hélico, on passe d'abord en 📺 Visite (la carte 3D seule), puis le survol part
    const vueMaint = vueGP(ci) || vue;   // v17.41 : la vue ACTUELLE (elle a pu changer sans redessiner la page : Hélico → Survol ne marchait pas)
    if (vueMaint && vueMaint !== "visite") { choisirVueGP("visite", y); setTimeout(() => { if (GP_INST && GP_INST.api.type === "3d" && !GP_INST.api.enCours()) GP_INST.api.survol(12000); }, 700); return; }
    if (!GP_INST || GP_INST.api.type !== "3d") return; GP_INST.api.survol(12000); });   // V16.59 : visite guidée
  const cb = v.querySelector("#gp-cam-b"); if (cb) cb.addEventListener("click", () => { const l = ["tv", "helico", "bord"], n = l[(l.indexOf(camGP()) + 1) % l.length]; ETAT.gpCam = n; garder(); if (GP_INST) GP_INST.api.camera(n); majBoutonsGP(); });
  const rj = v.querySelector("#gp-rejouer"); if (rj) rj.addEventListener("click", () => { if (i > 0 && !et.avenir || DR) jouer(); else toast(et.avenir ? "Cette manche se court ce mois-ci : la course se joue dès que tout le monde a saisi son relevé." : "Le départ n'a pas encore eu lieu : choisis un mois."); });
  const fb = v.querySelector("#gp-fin"); if (fb) fb.addEventListener("click", () => { if (GP_DEMO && GP_DEMO.enCours && GP_INST && GP_INST.api === api && api.enCours()) { api.placer(GP_DEMO.scen(1)); if (window.SONS && SONS.repriseCourse) SONS.repriseCourse(); GP_DEMO.finir(); return; }   // v20.52 : ⏭ pendant la démo
    if (api.enCours()) { api.placer(pArr); GP_HORLOGE = null; if (window.SONS && SONS.repriseCourse) SONS.repriseCourse(); if (DR) majPauseGP(); else finCourse(); } else toast(i > 0 && !et.avenir ? "La course est déjà arrivée : ↻ Rejouer pour la revoir." : "Pas encore de course pour ce mois-ci."); });
  v.querySelectorAll("[data-rideau-go]").forEach(b => b.addEventListener("click", () => { const p = document.getElementById("gp-piste"); if (p) p.scrollIntoView({ block: "start", behavior: ANIM ? "smooth" : "auto" });   // v21.44
    if (APERCU_RIDEAU) lancerDemo(); else if (api.enCours()) toast("La course est déjà partie : regarde-la jusqu’à l’arrivée !"); else jouer(); }));
  v.querySelectorAll("[data-rideau-quitter]").forEach(b => b.addEventListener("click", quitterApercuRideau));
  const pl = v.querySelector("#gp-plein"); if (pl) pl.addEventListener("click", () => ouvrirPleinGP(y));
  const pz = v.querySelector("#gp-pause"); if (pz) pz.addEventListener("click", () => basculerPauseGP());   // v20.47
  const ph = v.querySelector("#gp-photo"); if (ph) ph.addEventListener("click", () => { const d = ph.closest("details"); if (d) d.open = false; modePhotoGP(true, y); });
  const plg = v.querySelector("#gp-plein-gros"); if (plg) plg.addEventListener("click", () => ouvrirPleinGP(y));   // v17.6
  v.querySelectorAll(".gp-vues2 [data-gpv]").forEach(b => b.addEventListener("click", () => choisirVueGP(b.dataset.gpv, y)));
  v.querySelectorAll("[data-suivre]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); suivreGP(b.dataset.suivre); }));
  const bb = v.querySelector("#gp-ba"); if (bb) bb.addEventListener("click", () => { const j = i > 0 && !et.avenir; if (j) api.placer(pDep); bandeAnnonce(y, i, j ? apresBA : null); });
  if (rideauGP(y, et)) { const c0 = v.querySelector("#gp-carte"); if (c0) c0.remove(); }   // v21.44 : la carte postale (podium, points) attend la course
  const cp = v.querySelector("#gp-carte"); if (cp) cp.addEventListener("click", () => cartePostale(y, et));
  v.querySelectorAll(".gp-mois").forEach(brancherPucesGP);
  const cal = v.querySelector("#gp-calend"); if (cal) cal.addEventListener("toggle", () => { ETAT.calOuvert = cal.open ? "1" : "0"; garder(); });
  GP_ETQ = null; majPauseGP();
  if (GP_PLEIN) placerPlein(y);
  chargerTickets(); poserTabletteDOM(document);   // v20.47 : 🎫 la tablette du jour (Chocolaterie, octobre 2027)
  if (typeof poserMJDOM === "function") { chargerMJ(); poserMJDOM(); majPastilleMJ(); }   // 🎮 la carte du mini-jeu du mois (js/9-minijeux.js)
  chargerTresors(); poserTresorDOM(GP_PLEIN ? document : v);   // v17.55 : en plein écran la piste a été déplacée dans la fenêtre (énigme absente en Carte plein écran)
  etiquettesGP(api);
}
/** V15.5 · Nouvelle manche courue mais pas encore regardée : un bandeau dans le Classement */
function bandeauNouvelleManche() {
  if (typeof D === "undefined" || !D || !saisonVisible()) return "";
  const y = saisonCourante(); if (!y) return "";
  const c = championnat(y), m = c.mois[c.mois.length - 1]; if (!m || vuGP(y) >= m.k) return "";
  const g = GPS[circuitDe(m.k)], x = m.l.slice().sort((a, b) => a.rg - b.rg)[0], moi = m.l.find(z => z.nom === moiPilote());
  return '<button class="nv-manche" type="button" data-nv-manche="' + y + '"><span class="nm-drap">' + g.drap + '</span><span class="nm-t"><b>Nouvelle manche : ' + esc(g.ville) + "</b><small>" + esc(moisLong(m.k)) + " · le résultat est dans la course" + '</small></span><span class="nm-go">🏁 Course</span></button>';
}
function majBoutonsGP() { document.querySelectorAll("#gp-cam-b").forEach(b => b.textContent = CAMS[camGP()]); }
/* ---------- Plein écran : la même piste, déplacée dans une couche qui couvre tout l'écran ---------- */
function ouvrirPleinGP(y) {
  if (GP_PLEIN) return;
  const o = document.createElement("div"); o.className = "gp-plein"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Circuit en plein écran");
  o.innerHTML = '<div class="gpp-corps"></div><div class="gpp-h"><div class="gpp-t"></div><button class="gpp-x gpp-rj" type="button" aria-label="Revoir la course">↻ Revoir</button><button class="gpp-x" type="button" aria-label="Fermer le plein écran">✕</button></div><div class="gpp-tour"></div><div class="gpp-mois"></div>';
  document.body.appendChild(o); document.documentElement.classList.add("fige");
  GP_PLEIN = { o, y, ancre: null, maj: 0 }; majPauseGP.v = undefined;
  o.querySelector('.gpp-x:not(.gpp-rj)').addEventListener("click", fermerPleinGP);
  // V15.6 : rejouer la course sans quitter le plein écran (même action que « Rejouer » sous la piste)
  o.querySelector(".gpp-rj").addEventListener("click", () => { const rj = document.getElementById("gp-rejouer") || document.getElementById("gp-demo"); if (rj) rj.click(); else toast("Choisis d'abord un mois couru."); });
  GP_PLEIN.esc = e => { if (e.key === "Escape") { if (GP_PLEIN && GP_PLEIN.photo) modePhotoGP(false); else fermerPleinGP(); } }; document.addEventListener("keydown", GP_PLEIN.esc);
  const pi0 = document.getElementById("gp-piste"); if (pi0 && pi0.classList.contains("v2")) pleinV2(o, y);
  placerPlein(y);
}
/** 📱↔️ v24.25 (Théo, 22/12/2026 : « la carte en paysage par défaut ») · à appeler DANS le toucher qui lance le jeu : le navigateur n'accepte le vrai plein écran et la
    rotation que dans la seconde qui suit un toucher (Firefox), or la carte met parfois plusieurs secondes à arriver. pleinV2 reprend ensuite ce plein écran. */
function paysageAuToucher() {
  try { if (!matchMedia("(pointer: coarse)").matches || document.fullscreenElement || document.webkitFullscreenElement) return; const e = document.documentElement, rq = e.requestFullscreen || e.webkitRequestFullscreen; if (!rq) return;
    Promise.resolve(rq.call(e, { navigationUI: "hide" })).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => { }); } catch (e) { }
}
/** rend l'écran si la carte ne s'est finalement pas ouverte */
function rendreEcran() { if (GP_PLEIN) return; try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { } try { if (document.fullscreenElement || document.webkitFullscreenElement) Promise.resolve((document.exitFullscreen || document.webkitExitFullscreen).call(document)).catch(() => { }); } catch (e) { } }
/* v17.6 · plein écran « V2 » : rien que la piste, un petit sélecteur de vue, ▶ et ✕ ; vrai plein écran + paysage quand le téléphone le permet */
function pleinV2(o, y) {
  const P = GP_PLEIN; P.v2 = true; o.classList.add("v2");
  /* Théo, 19/11 : [Carte | Visite | Hélico | Survol] puis ▶ ⏭ ✕, ronds et en icônes seules */
  o.insertAdjacentHTML("beforeend", '<div class="gpp-bar">' + selVuesGP(vueGP(document.getElementById("gp-piste").dataset.circuit), "mini", true, document.getElementById("gp-piste").dataset.circuit) +
    '<button class="gpp-b gpp-son" type="button" data-son aria-label="Couper le son">🔊</button><button class="gpp-b gpp-sens gpp-texte" type="button" hidden></button><button class="gpp-b gpp-pause" type="button" aria-label="Mettre la course en pause" hidden>⏸\uFE0F Pause</button><button class="gpp-b gpp-play gpp-texte" type="button" aria-label="Revoir la course" title="Revoir">↻ Revoir</button><button class="gpp-b gpp-fin" type="button" aria-label="Aller à l\'arrivée" title="Aller à l\'arrivée" hidden>⏭</button><button class="gpp-b gpp-photo" type="button" aria-label="Mode photo : cacher toute l\'interface" title="Mode photo">📷</button><button class="gpp-b gpp-fermer" type="button" aria-label="Fermer le plein écran">✕</button></div>' +
    '<div class="gpp-tourne" hidden><b>📱↻</b> Tourne ton téléphone<br><small>pour voir le circuit en grand</small></div>' +
    '<div class="gpp-mini" aria-label="Commandes de la course"><button class="gpp-mb gpp-mpause" type="button" aria-label="Mettre la course en pause">⏸\uFE0F</button><button class="gpp-mb gpp-mrevoir" type="button" aria-label="Revoir la course depuis le départ">↻</button><button class="gpp-mb gpp-mfermer" type="button" aria-label="Fermer le plein écran">✕</button></div>');
  brancherCinema(o);
  const stopSv = () => { try { if (GP_INST && GP_INST.api.arreterSurvol) GP_INST.api.arreterSurvol(); } catch (e) { } };
  o.querySelectorAll(".gpp-bar [data-gpv]").forEach(b => b.addEventListener("click", () => { stopSv(); choisirVueGP(b.dataset.gpv, y); majSurvolPlein(true); }));
  const sv = o.querySelector(".gpp-bar [data-gpv-survol]");   // même action que « 🛸 Survol guidé » sous la piste (passe en 📺 Visite puis survole) ; re-toucher l'arrête
  if (sv) sv.addEventListener("click", () => { if (P.survol) { stopSv(); majSurvolPlein(true); return; } const x = document.getElementById("gp-survol"); if (x) x.click(); sv.setAttribute("aria-pressed", "true"); P.svDemande = performance.now(); });
  P.svTimer = setInterval(() => { majSurvolPlein(); majEcranRecherche(); majCinema(); }, 250);   // le segment reste allumé pendant le survol
  o.querySelector(".gpp-play").addEventListener("click", () => { const rj = document.getElementById("gp-rejouer") || document.getElementById("gp-demo"); if (rj) rj.click(); });   // v20.52 : avant le 1er décembre, ↻ lance la 🎬 démo
  majPlayPlein();
  o.querySelector(".gpp-pause").addEventListener("click", () => basculerPauseGP());   // v20.47
  o.querySelector(".gpp-photo").addEventListener("click", () => modePhotoGP(true, y));
  [["gpp-fin", "gp-fin"]].forEach(([c, id]) => { const b = o.querySelector("." + c); if (b) b.addEventListener("click", () => { const x = document.getElementById(id); if (x) x.click(); }); });   // v17.12 (Théo) : arrivée et survol aussi en plein écran
  o.querySelector(".gpp-fermer").addEventListener("click", fermerPleinGP);
  const rq = o.requestFullscreen || o.webkitRequestFullscreen;
  /* v21.50 (Théo, 01/12) : le plein écran peut rester en PORTRAIT (bouton 📱 dans la barre, choix gardé sur l'appareil) ; par défaut, paysage comme avant.
     Le bouton n'apparaît que si le téléphone sait tourner l'écran tout seul (Android) ; sur iPhone, on tourne simplement le téléphone. */
  /* v24.25 : pendant une enquête, toujours couché au départ, même si la course se regarde debout (P.sens : le choix du moment, pas gardé) */
  if (typeof ENQ !== "undefined" && ENQ && ENQ.jeu) P.sens = "landscape";
  const sensVoulu = () => P.sens || (stock.get("versus.pleinSens") === "portrait" ? "portrait" : "landscape");
  const paysage = () => { try { if (screen.orientation && screen.orientation.lock) return screen.orientation.lock(sensVoulu()).then(() => true, () => false); } catch (e) { } return Promise.resolve(false); };
  const bs = o.querySelector(".gpp-sens"), majSens = () => { const pt = sensVoulu() === "portrait"; bs.textContent = pt ? "↔️ Paysage" : "📱 Portrait"; bs.title = pt ? "Passer en paysage" : "Passer en portrait"; bs.setAttribute("aria-label", bs.title); };
  bs.addEventListener("click", () => { const pt = sensVoulu() !== "portrait"; if (P.sens) P.sens = pt ? "portrait" : "landscape"; else stock.set("versus.pleinSens", pt ? "portrait" : "paysage"); majSens(); const t = o.querySelector(".gpp-tourne"); if (t) t.hidden = true;
    paysage().then(() => { if (GP_INST) { GP_INST.api.redim(); setTimeout(() => GP_INST && GP_INST.api.redim(), 350); } }); });
  majSens();
  const conseil = ok => { if (ok) bs.hidden = false; if (ok || GP_PLEIN !== P || sensVoulu() === "portrait") return; const portrait = matchMedia("(orientation: portrait)").matches, t = o.querySelector(".gpp-tourne"); if (!portrait || !t) return;
    t.hidden = false; const cacher = () => { t.classList.add("fin"); setTimeout(() => { t.hidden = true; }, 400); }; setTimeout(cacher, 3500); P.mq = matchMedia("(orientation: portrait)"); P.mqf = () => { if (!P.mq.matches) cacher(); }; try { P.mq.addEventListener("change", P.mqf); } catch (e) { } };
  // on sort du vrai plein écran (bouton retour, geste, Échap) : on referme aussi la couche ; petit délai pour laisser passer un éventuel « retour » (popstate) qui la fermerait déjà
  P.fsc = () => { if (!(document.fullscreenElement || document.webkitFullscreenElement)) setTimeout(() => { if (GP_PLEIN === P) fermerPleinGP(); }, 250); };
  if (rq) { try { const deja = document.fullscreenElement || document.webkitFullscreenElement, r = deja ? null : rq.call(o, { navigationUI: "hide" }); P.natif = true; document.addEventListener("fullscreenchange", P.fsc); document.addEventListener("webkitfullscreenchange", P.fsc);
    Promise.resolve(r).then(() => paysage(), () => { P.natif = false; return false; }).then(conseil); } catch (e) { P.natif = false; conseil(false); } }
  else conseil(false);   // iPhone : pas de plein écran natif → la couche fixe couvre l'écran, et on propose de tourner le téléphone
}
/* v23.11 (Théo, 12/12) · 🎬 mode cinéma : pendant la course en plein écran, 3 s sans toucher → la barre du haut et la ligne du bas s'effacent,
   il ne reste qu'un petit ⏸ ↻ ✕ dans le coin (⏸ devient ▶ en pause, sans quitter le cinéma). Un toucher (pas un glissé ni un pincement) fait revenir tout pour 3 s.
   Jamais pendant une recherche de trésor, une enquête ou en mode photo. CINE_TOUS : pour tout le monde (Théo, 12/12). */
const CINE_TOUS = true;   // Théo, 12/12 : pour tout le monde
function cineDispo() { return CINE_TOUS || (typeof vraiAdmin === "function" && vraiAdmin()); }
function brancherCinema(o) {
  const P = GP_PLEIN; P.geste = performance.now(); P.cine = false;
  let d = null; const doigts = new Set();
  o.addEventListener("pointerdown", ev => { doigts.add(ev.pointerId); if (doigts.size === 1) d = { x: ev.clientX, y: ev.clientY, t: performance.now(), multi: false }; else if (d) d.multi = true; }, true);
  o.addEventListener("pointerup", ev => { doigts.delete(ev.pointerId); if (!d) return; const tap = !d.multi && !doigts.size && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 8 && performance.now() - d.t < 350; if (!doigts.size) d = null;
    if (tap && !(ev.target && ev.target.closest && ev.target.closest(".gpp-mini"))) { P.geste = performance.now(); majCinema(); } }, true);
  o.addEventListener("pointercancel", ev => { doigts.delete(ev.pointerId); if (!doigts.size) d = null; }, true);
  o.querySelector(".gpp-mpause").addEventListener("click", () => { basculerPauseGP(); majCinema(); });   // Théo, 12/12 : ⏸ ↔ ▶ sans quitter le mode cinéma
  o.querySelector(".gpp-mrevoir").addEventListener("click", () => { const rj = document.getElementById("gp-rejouer") || document.getElementById("gp-demo"); if (rj) rj.click(); });
  o.querySelector(".gpp-mfermer").addEventListener("click", fermerPleinGP);
}
function majCinema() {
  const P = GP_PLEIN; if (!P || !P.v2 || !P.o) return; const o = P.o, api = GP_INST && GP_INST.api;
  const en = !!(api && api.enCours && api.enCours()), pz = en && enPauseGP(), mp = o.querySelector(".gpp-mpause");
  if (mp && mp.dataset.p !== String(pz)) { mp.dataset.p = String(pz); mp.textContent = pz ? "▶" : "⏸\uFE0F"; mp.setAttribute("aria-label", pz ? "Reprendre la course" : "Mettre la course en pause"); }
  const on = cineDispo() && en && !P.photo && !o.classList.contains("recherche") && !o.classList.contains("net") && !o.querySelector(".gp-enigme.actif, .enq-jeu") && performance.now() - (P.geste || 0) > 3000;
  if (on === P.cine) return; P.cine = on; o.classList.toggle("cine", on);
  GP_ETQ = null; if (GP_INST) { GP_INST.api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); }
}
/** 19/11 · plein écran : le segment 🛸 Survol est allumé pendant le survol, la vue choisie sinon */
/* v21.26 (Théo, 30/11) · recherche du trésor en plein écran : écran « image maximum » (comme le mode photo), mais le chrono, la pause et l'énigme restent.
   Les boutons du haut et la ligne d'état reviennent dès la pause (ou la trouvaille). Classe posée ici pour les navigateurs sans :has. */
function majEcranRecherche() { const P = GP_PLEIN; if (!P || !P.o) return; const on = !!P.o.querySelector(".gp-enigme.actif"); if (P.o.classList.contains("recherche") === on) return; P.o.classList.toggle("recherche", on); if (GP_INST) { GP_INST.api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); } }   // la 3D reprend la place de la ligne d'état
function majSurvolPlein(force) {
  const P = GP_PLEIN; if (!P || !P.v2) return; const sv = P.o.querySelector(".gpp-bar [data-gpv-survol]"); if (!sv) return;
  const api = GP_INST && GP_INST.api, en = !!(api && api.survolEnCours && api.survolEnCours()), attente = P.svDemande && performance.now() - P.svDemande < 1500;
  if (en) P.svDemande = 0;
  const allume = en || !!attente; if (!force && allume === P.survol) return; P.survol = allume;
  if (allume) { P.o.querySelectorAll(".gpp-bar [data-gpv]").forEach(b => b.setAttribute("aria-pressed", "false")); sv.setAttribute("aria-pressed", "true"); }
  else { sv.setAttribute("aria-pressed", "false"); const pi = document.getElementById("gp-piste"); if (pi) majVueDOM(vueGP(pi.dataset.circuit)); }
}
function placerPlein(y) {
  const P = GP_PLEIN; if (!P) return;
  const pi = document.querySelector(".saison #gp-piste") || document.getElementById("gp-piste"); if (!pi) { fermerPleinGP(); return; }
  const corps = P.o.querySelector(".gpp-corps");
  if (GP_INST && GP_INST.api.zoom2D) GP_INST.api.zoom2D(true);   // v17.10 : la carte 2D se zoome et se déplace en plein écran
  if (pi.parentNode !== corps) {
    corps.querySelectorAll(".gp-piste").forEach(x => x.remove());
    P.ancre = document.createElement("div"); P.ancre.className = "gp-ancre"; pi.parentNode.insertBefore(P.ancre, pi); corps.appendChild(pi);
  }
  const h = document.querySelector(".saison .gp-h"), t = h ? h.querySelector(".gp-titre") : null, k = h ? h.querySelector(".s-k") : null;
  P.o.querySelector(".gpp-t").innerHTML = "<b>" + (t ? t.innerHTML : "") + "</b><small>" + (k ? k.innerHTML : "") + "</small>"; majPlayPlein();
  const ch = document.querySelector(".saison .gp-mois"); P.o.querySelector(".gpp-mois").innerHTML = ch ? ch.outerHTML : "";
  brancherPucesGP(P.o.querySelector(".gpp-mois"));
  const sel = P.o.querySelector('.gpp-mois [aria-pressed="true"]'); if (sel && !P.v2) sel.scrollIntoView({ inline: "center", block: "nearest" });
  if (P.v2) { majVueDOM(vueGP(pi.dataset.circuit)); P.survol = null; majSurvolPlein(true);
    if (window.SONS && SONS.ambiance) SONS.ambiance((Piste.TRACES[pi.dataset.circuit] || {}).peint); }   // v17.59 : l'ambiance douce du circuit (v20.53 : chaque circuit a la sienne)
  GP_ETQ = null;
  if (GP_INST) { GP_INST.api.redim(); majTourPlein(GP_INST.api.courant(), true); }
}
function majTourPlein(cur, force) {
  const P = GP_PLEIN; if (!P) return; const now = performance.now(); if (!force && now - P.maj < 150) return; P.maj = now;
  const qui = quiEcurie(), ordre = Object.keys(cur).sort((a, b) => cur[b] - cur[a]), t = cur[ordre[0]] || 0, box = P.o.querySelector(".gpp-tour");
  if (force || !P.lignes || P.lignes.cle !== ordre.slice().sort().join("|")) {
    box.innerHTML = Object.keys(cur).map(n => '<div class="r' + (n === qui ? " ici" : "") + '" data-tr="' + esc(n) + '" style="--c:' + couleur(n) + '"><span class="rk"></span>' + avatarCourse(n) + '<span class="n">' + esc(n) + '</span><span class="p"><b></b><small></small></span></div>').join("");
    P.lignes = { cle: ordre.slice().sort().join("|"), m: {} }; box.querySelectorAll("[data-tr]").forEach(e => P.lignes.m[e.dataset.tr] = { e, rk: e.querySelector(".rk"), b: e.querySelector(".p b"), s: e.querySelector(".p small"), v: "" });
  }
  const pt = n => GP_SCEN ? Math.round((GP_SCEN.gains[n] || 0) * clampN(cur[n] / TOURS_GP, 0, 1)) : Math.round(cur[n]), pT = GP_SCEN ? Math.max(...ordre.map(pt)) : Math.round(t);   // v16.28
  ordre.forEach((n, r) => { const l = P.lignes.m[n]; if (!l) return; const v = r + "|" + pt(n) + "|" + (pT - pt(n)); if (v === l.v) return; l.v = v;
    // v22.18 : on change le texte en place (remplacer le nœud relançait le calcul du style de toute la page, plusieurs fois par seconde en plein écran)
    const txt = (e, x) => { x = String(x); const c = e.firstChild; if (c && c.nodeType === 3 && !c.nextSibling) { if (c.data !== x) c.data = x; } else e.textContent = x; };
    l.e.style.order = r; txt(l.rk, r + 1); txt(l.b, pt(n)); txt(l.s, r ? "−" + (pT - pt(n)) : "en tête du mois"); });
}
function fermerPleinGP() {
  const P = GP_PLEIN; if (!P) return; if (P.photo) modePhotoGP(false);
  const gc = null;   // v22.14 (Théo) : le plein écran n'est plus obligatoire : en le quittant, la grande course continue sur la page
  { const t = P.o.querySelector(".gc-tourne"); if (t) { GC = null; GC_COURSE = null; } }
  GP_PLEIN = null;
  if (window.SONS && SONS.ambiance) SONS.ambiance(null);   // v17.59 : l'ambiance s'efface en fondu
  const pi = P.o.querySelector(".gp-piste");
  if (pi && P.ancre && P.ancre.isConnected) P.ancre.replaceWith(pi); else if (P.ancre) P.ancre.remove();
  document.removeEventListener("keydown", P.esc); if (P.svTimer) clearInterval(P.svTimer);
  if (P.v2) { document.removeEventListener("fullscreenchange", P.fsc); document.removeEventListener("webkitfullscreenchange", P.fsc); if (P.mq && P.mqf) try { P.mq.removeEventListener("change", P.mqf); } catch (e) { }
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { }
    try { const fe = document.fullscreenElement || document.webkitFullscreenElement; if (fe) (document.exitFullscreen || document.webkitExitFullscreen).call(document).catch(() => { }); } catch (e) { } }
  const fen = [...P.o.querySelectorAll(":scope > .regles, :scope > .revel")]; fen.forEach(x => document.body.appendChild(x)); const tst = P.o.querySelector(":scope > #toast"); if (tst) document.body.appendChild(tst);   // trésor compact, 26/11 : une fenêtre ouverte en plein écran (règles, classement) reste ouverte dans la page
  P.o.remove(); document.documentElement.classList.toggle("fige", fen.some(x => x.classList.contains("rgt"))); GP_ETQ = null;
  if (GP_INST && GP_INST.api.zoom2D) GP_INST.api.zoom2D(false);
  if (GP_INST) GP_INST.api.redim();
}

/* ---------- v16.81 · ADMIN : visite des circuits 2027 (2D, hélico 3D, Visite rapprochée), sans attendre le mois ni la saison ---------- */
function ouvrirCircuits2027(ci0) {
  if (!apercuAutorise()) return;   // v20.40 : double sécurité (en plus du bouton réservé à l'admin)
  const MOIS_C = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const liste = [["abudhabi", "Chauffe · déc. 26"]].concat(CAL_GP.map((c, i) => [c, MOIS_C[i] + " 27"]));
  let ci = ci0 || liste[0][0], vue = "2d", api = null;
  const o = document.createElement("div"); o.className = "regles circ-gal"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Circuits 2027");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗺️ Circuits 2027 · aperçu admin</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div>' +
    '<div class="cg-chips">' + liste.map(([c, m]) => '<button type="button" class="chip" data-cg="' + c + '">' + (GPS[c] ? GPS[c].drap + " " : "") + esc(m) + "</button>").join("") + "</div>" +
    '<div class="cg-t"></div><div class="cg-vues"><button type="button" class="chip" data-cgv="2d">🗺️ Carte 2D</button><button type="button" class="chip" data-cgv="3d">🚁 Hélico 3D</button><button type="button" class="chip" data-cgv="visite">🔎 Visite rapprochée</button></div>' +
    '<div class="cg-scene"></div><p class="info">Aperçu seulement : rien n\'est enregistré. En 3D, fais glisser pour tourner, pince pour zoomer.</p></div>';
  document.body.appendChild(o);
  const scene = o.querySelector(".cg-scene");
  const monter = () => {
    if (api) { try { api.detruire(); } catch (e) { } api = null; } scene.innerHTML = "";
    o.querySelectorAll("[data-cg]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cg === ci)));
    o.querySelectorAll("[data-cgv]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cgv === vue)));
    const G = GPS[ci] || {}; o.querySelector(".cg-t").innerHTML = "<b>" + esc(G.gp || ci) + "</b> · " + esc(G.ville || "");
    if (!window.Piste) return;
    const boite = document.createElement("div"); boite.className = "cg-rendu"; scene.appendChild(boite);
    const vs = voituresGP(), pts = Object.fromEntries(D.personnes.map(p => [p.nom, 0]));
    api = Piste.monter(boite, { circuit: ci, mode: vue === "2d" ? "2d" : "3d", camera: "helico", tour: 0, voitures: vs, pts, focus: vs[0] && vs[0].nom, accent: couleurAccent(),
      titre: (G.gp || ci), portrait: n => { const pk = (Piste.TRACES[ci] || {}).peint, k = ci === "abudhabi" ? "noel" : ACCESSOIRES_TETE[pk] ? pk : undefined; return avatar(n, Object.assign({}, equipDe(n), k ? { acc: k } : {}, { pilote: "tete", fond: "couleur" })); } });   // v20.59 : aperçu admin (v20.61 : le visage, jamais le casque) = l'accessoire du mois de ce circuit
    if (vue === "visite" && api && api.viser) setTimeout(() => { try { api.viser(null, .3, .38); } catch (e) { } }, 300);
  };
  o.querySelectorAll("[data-cg]").forEach(b => b.addEventListener("click", () => { ci = b.dataset.cg; monter(); }));
  o.querySelectorAll("[data-cgv]").forEach(b => b.addEventListener("click", () => { vue = b.dataset.cgv; monter(); }));
  const fermer = () => { if (api) { try { api.detruire(); } catch (e) { } } o.remove(); };
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  monter();
}
/* ---------- 🗺️ 08/12/2026 · ADMIN : les cartes 2D de 2028 (les 12 univers, 09/12 : et l'accessoire de tête de chacun). Le dessin est dans js/cartes-2028.js,
   chargé SEULEMENT ici (après la double sécurité) : aucun joueur ne le télécharge, rien ne change pour 2026-2027. ---------- */
const CARTES_CHARGE = {};
const MOIS_C28 = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
/** 🗺️ 09/12/2026 · les années que montre l'aperçu (sélecteur en haut de la galerie) : chacune a son dessin js/cartes-<an>.js et ses fonds cuits img/cartes/cartes-<an>.js */
const CARTES_ANS = [2028, 2029, 2030];
function chargerCartesAn(an) {
  if (window["CARTES_" + an]) return Promise.resolve(true);
  if (CARTES_CHARGE[an]) return CARTES_CHARGE[an];
  const v = encodeURIComponent(APP_VERSION), charger = src => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src + "?v=" + v; s.onload = ok; s.onerror = () => { s.remove(); ko(); }; document.head.appendChild(s); });   // R1 : une balise ratée est retirée
  return (CARTES_CHARGE[an] = charger("img/cartes/cartes-" + an + ".js").catch(() => null)   // les fonds cuits (WebP) : sans eux, le dessin se fait sur place
    .then(() => charger("js/cartes-" + an + ".js")).then(() => !!window["CARTES_" + an], () => { CARTES_CHARGE[an] = null; return false; }));
}
function chargerCartes2028() { return chargerCartesAn(2028); }
/** 🎩 09/12/2026 (Théo : « les accessoires sont trop petits sur les cartes ») · la coiffe de l'univers EN GRAND : sur chaque portrait de la carte
    (elle dépasse un peu du cadre par le haut, jamais sur les yeux ; la petite, dans la tête, est cachée par le CSS) et sur chaque pastille de la course
    (posée sur le rond, au-dessus du numéro). Dessin fixe, posé une fois au montage : rien de plus à calculer pendant la course. */
function poserCoiffes28(boite, acc, vs) {
  const svg = boite.querySelector("svg.p2-svg"), C = window["COIFFE_20" + String(acc).slice(-2)] || window.COIFFE_2028; if (!svg || !acc || typeof C !== "function") return;
  const NS = "http://www.w3.org/2000/svg", fos = [...svg.querySelectorAll("foreignObject")].filter(f => f.querySelector(".p2-portrait")), der = fos[fos.length - 1];
  fos.slice().reverse().forEach(fo => { const av = fo.querySelector(".av"), c = (av && av.style.getPropertyValue("--c").trim()) || "#888", g = document.createElementNS(NS, "g");
    g.setAttribute("class", "c28-coiffe"); g.setAttribute("transform", "translate(" + fo.getAttribute("x") + " " + fo.getAttribute("y") + ") scale(" + (+fo.getAttribute("width") / 40).toFixed(4) + ")");
    g.innerHTML = C(acc, c); der.parentNode.insertBefore(g, der.nextSibling); });   // toutes après le dernier portrait : un portrait voisin ne cache jamais une coiffe
  svg.querySelectorAll(".p2-car").forEach((car, i) => { const v = (vs || [])[i], dedans = car.firstElementChild; if (!v || !dedans) return; const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "c28-casq"); g.setAttribute("transform", "translate(0 -5.6) scale(.36)"); g.innerHTML = C(acc, v.couleur, true); dedans.appendChild(g); });
}
async function ouvrirCartes2028(id0, an) {   // an : 2028 par défaut, ou une autre année de CARTES_ANS (déduite aussi de l'id : « cubes29 » → 2029)
  const anId = id0 ? 2000 + +String(id0).slice(-2) : 0; an = CARTES_ANS.includes(+an) ? +an : CARTES_ANS.includes(anId) ? anId : 2028;
  if (!apercuAutorise()) return;   // double sécurité (en plus du bouton réservé à l'admin)
  if (!(await chargerCartesAn(an)) || !window.Piste) { toast("Les cartes " + an + " ne se chargent pas : réessaie."); return; }
  if (!apercuAutorise()) return;
  // 🎭 09/12/2026 · les accessoires de tête des univers de l'année (js/cartes-<an>.js) rejoignent ceux du jeu, le temps de l'aperçu (jamais un accessoire existant remplacé)
  const ACC28 = window["ACCESSOIRES_" + an] || {}; Object.keys(ACC28).forEach(k => { if (!ACCESSOIRES_TETE[k]) ACCESSOIRES_TETE[k] = ACC28[k].f; });
  const L = window["CARTES_" + an], prets = L.filter(c => c.id);
  let ci = id0 && prets.some(c => c.id === id0) ? id0 : (prets[0] || {}).id, api = null, essai = 0;
  const o = document.createElement("div"); o.className = "regles circ-gal c28-gal"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Cartes " + an);
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗺️ Cartes ' + an + ' · aperçu admin</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div>' +
    (CARTES_ANS.length > 1 ? '<div class="cg-chips c28-ans">' + CARTES_ANS.map(x => '<button type="button" class="chip" data-c28an="' + x + '" aria-pressed="' + (x === an) + '">' + x + "</button>").join("") + "</div>" : "") +
    '<div class="cg-chips">' + L.map(c => c.id ? '<button type="button" class="chip" data-c28="' + c.id + '">' + c.drap + " " + MOIS_C28[c.mois - 1] + "</button>"
      : '<button type="button" class="chip c28-avenir" disabled>' + MOIS_C28[c.mois - 1] + " · à venir</button>").join("") + "</div>" +
    '<div class="cg-t"></div><p class="c28-txt"></p><div class="cg-vues"><button type="button" class="chip" data-c28-essai>▶ Tour d\'essai</button></div>' +
    '<div class="cg-scene"></div><div class="c28-acc"></div><p class="info">Aperçu pour toi seul : rien n\'est enregistré ni montré aux joueurs. ' + prets.length + " carte" + (prets.length > 1 ? "s" : "") + " sur 12 dessinées ; carte 2D seulement (plus de 3D dès 2028).</p></div>";
  document.body.appendChild(o);
  const scene = o.querySelector(".cg-scene");
  const monter = () => {
    if (api) { try { api.detruire(); } catch (e) { } api = null; } scene.innerHTML = ""; essai++;
    o.querySelectorAll("[data-c28]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.c28 === ci)));
    const C = L.find(c => c.id === ci) || {}; o.querySelector(".cg-t").innerHTML = "<b>" + esc((C.drap || "") + " " + (C.nom || "")) + "</b> · " + esc((C.moisNom || "") + " " + an);
    o.querySelector(".c28-txt").textContent = C.txt || "";
    const boite = document.createElement("div"); boite.className = "cg-rendu"; scene.appendChild(boite);
    const vs = voituresGP(), pts = Object.fromEntries(D.personnes.map(p => [p.nom, 0]));
    const acc = ACC28[ci] && ACCESSOIRES_TETE[ci] ? ci : null;   // l'accessoire de l'univers (jamais le bonnet du mois en cours)
    api = Piste.monter(boite, { circuit: ci, mode: "2d", tour: 25, voitures: vs, pts, grille: vs.map(v => v.nom), accent: couleurAccent(), titre: C.nom || ci,
      portrait: n => avatar(n, Object.assign({}, equipDe(n), { pilote: "tete", fond: "couleur", acc })) });
    poserCoiffes28(boite, acc, vs);
    // 🎭 sous la carte : l'accessoire de l'univers, en grand, sur la tête de chaque pilote
    o.querySelector(".c28-acc").innerHTML = acc ? '<b>🎭 ' + esc(ACC28[ci].nom.charAt(0).toUpperCase() + ACC28[ci].nom.slice(1)) + "</b>" +
      '<span class="c28-acc-h">' + D.personnes.map(p => avatar(p.nom, Object.assign({}, equipDe(p.nom), { pilote: "tete", acc, vignette: true }))).join("") + "</span>" : "";
    // la boîte prend la forme exacte de la carte (plus de bandes vides en haut et en bas, où le fond cuit se décalait)
    const vb = (boite.querySelector("svg.p2-svg") || { getAttribute: () => "" }).getAttribute("viewBox").split(" ").map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) { scene.style.aspectRatio = (vb[2] / vb[3]).toFixed(3); if (api && api.redim) requestAnimationFrame(() => { try { api.redim(); } catch (e) { } }); }
  };
  o.querySelectorAll("[data-c28]").forEach(b => b.addEventListener("click", () => { ci = b.dataset.c28; monter(); }));
  o.querySelectorAll("[data-c28an]").forEach(b => b.addEventListener("click", () => { if (+b.dataset.c28an !== an) { fermer(); ouvrirCartes2028(null, +b.dataset.c28an); } }));   // changer d'année
  o.querySelector("[data-c28-essai]").addEventListener("click", () => {   // un tour d'essai : les pilotes partent de la grille et finissent dans un ordre tiré au hasard
    monter(); const n = essai, noms = D.personnes.map(p => p.nom), de = Object.fromEntries(noms.map(m => [m, 0])), a = Object.fromEntries(noms.map(m => [m, 15 + Math.round(Math.random() * 10)]));
    setTimeout(() => { if (n === essai && api && api.jouer) api.jouer(de, a, 9000); }, 400); });
  const fermer = () => { essai++; if (api) { try { api.detruire(); } catch (e) { } } o.remove(); };
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  monter();
}
/* (Théo, 08/12/2026) · la mini-cérémonie « 🎅 Le vainqueur du tour de chauffe » est supprimée : la cérémonie de fin de course montre déjà le vainqueur. */

/* ---------- 🎫 v20.47 · Le ticket d'or (mécanique du circuit de la Chocolaterie, octobre 2027) ----------
   Du 1er au 31 octobre 2027, sur la page Course de la Chocolaterie, chaque pilote déballe UNE tablette par jour.
   V88 (Théo, 25/11) : UN SEUL ticket d'or dans l'année, tiré à l'avance par le serveur (app_scripts/versus/TicketsOr.js) : l'appli n'en sait rien.
   Les autres tablettes : un mot drôle, parfois un carré doré (objectif commun du groupe). Aucun point.
   L'appli ne connaît JAMAIS le tirage : elle reçoit l'empreinte (dès le 1/1/2027, affichée dans les règles), les gagnants,
   et la graine seulement après le 31 octobre. Aperçu admin : exemple INVENTÉ, rien n'est envoyé (double sécurité apercuAutorise). */
const TICKET_CI = "singapour";
let TICKETS_T = 0, TICKET_APERCU = null, NTAB = 0;
const MOTS_TABLETTE = ["Juste du chocolat… délicieux quand même.", "Pas de ticket. Mais 100 % cacao, 0 % regret.", "Rien de doré là-dedans, à part ton sourire plein de chocolat.",
  "Le ticket se cache ailleurs. Celle-ci, tu peux la manger.", "Une tablette, zéro ticket, des miettes partout.", "Le chocolatier te fait un clin d'œil : reviens demain.",
  "Toujours pas d'or… mais c'est praliné !", "Le papier brille, pas le ticket. Demain, peut-être ?", "Les chocolatiers chantent quand même. Pour le chocolat."];
/** les tickets se chargent à partir du 1/1/2027 (empreinte dans les règles), pour de vrai seulement (pas en simulation) */
function ticketsOuverts() { return Date.now() >= TICKET_MOIS.regles.getTime() && SOURCE === "api" && !simulation(); }
function moisTablettes() { const n = aujNum(); return n >= 20271001 && n <= 20271031; }
async function chargerTickets(force) {
  if (!ticketsOuverts() || (!force && (TICKETS || Date.now() - TICKETS_T < 60000))) return;
  TICKETS_T = Date.now();
  const rep = await depuisDemarrage("tickets", () => posterAdmin({ action: "tickets" }));   // v21.70
  if (!rep || !rep.ok || !rep.ouvert) return;
  TICKETS = rep; if (typeof mjChange === "function") mjChange(); poserTabletteDOM(document);
}
/** la tablette, dessinée par nous : papier violet et or (déchiré en deux), papier d'argent, carrés de chocolat ; un ticket doré glissé dessous si gagné */
function svgTablette(u) {
  const G = "M0 0H113L106 12 115 24 104 37 114 49 105 61 115 73 106 86 113 98 108 110H0Z", Dd = "M113 0H220V110H108L113 98 106 86 115 73 105 61 114 49 104 37 115 24 106 12Z";
  const carres = []; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) carres.push('<rect x="' + (17 + i * 32) + '" y="' + (13 + k * 30) + '" width="28" height="26" rx="3" fill="url(#' + u + 'c)" stroke="#2A1205" stroke-width="1"/><path d="M' + (20 + i * 32) + " " + (16 + k * 30) + "h22" + '" stroke="#C98A55" stroke-width="1.4" opacity=".5"/>');
  const papier = '<rect width="220" height="110" rx="6" fill="url(#' + u + 'p)"/><path d="M0 34H220M0 76H220" stroke="#F7CF55" stroke-width="3"/><path d="M0 37H220M0 73H220" stroke="#9A6716" stroke-width="1"/>' +
    '<rect x="62" y="40" width="96" height="30" rx="15" fill="#F7CF55" stroke="#7A4A0C" stroke-width="1.2"/><text x="110" y="60" text-anchor="middle" style="font:italic 800 15px var(--f-display);letter-spacing:.14em;fill:#4A1236">CHOCOLAT</text>' +
    '<text x="110" y="24" text-anchor="middle" style="font:800 9px var(--f-display);letter-spacing:.4em;fill:#FFE596">VERSUS</text><text x="110" y="96" text-anchor="middle" style="font:700 8px var(--f-text);letter-spacing:.2em;fill:#FFE596;opacity:.85">FONDANT · OCTOBRE</text>';
  return '<svg class="tb-svg" viewBox="-6 -6 232 122" aria-hidden="true"><defs>' +
    '<linearGradient id="' + u + 'p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B2C7A"/><stop offset=".5" stop-color="#5E1248"/><stop offset="1" stop-color="#3A0A2C"/></linearGradient>' +
    '<linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A4A22"/><stop offset="1" stop-color="#4A230F"/></linearGradient>' +
    '<linearGradient id="' + u + 'f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6F8"/><stop offset=".5" stop-color="#AEB7C2"/><stop offset="1" stop-color="#E3E8EE"/></linearGradient>' +
    '<clipPath id="' + u + 'g"><path d="' + G + '"/></clipPath><clipPath id="' + u + 'd"><path d="' + Dd + '"/></clipPath>' +
    '<g id="' + u + 'w">' + papier + "</g></defs>" +
    '<rect x="-3" y="-3" width="226" height="116" rx="7" fill="url(#' + u + 'f)"/>' +
    '<g class="tb-choco"><rect x="8" y="6" width="204" height="98" rx="5" fill="#3A1A08"/>' + carres.join("") + "</g>" +
    '<g class="tb-ticket"><path d="M40 30H180V48A7 7 0 0 0 180 62V80H40V62A7 7 0 0 0 40 48Z" fill="#F7CF55" stroke="#7A4A0C" stroke-width="2"/><path d="M62 32V78" stroke="#7A4A0C" stroke-dasharray="3 3"/>' +
    '<text x="120" y="61" text-anchor="middle" style="font:italic 800 17px var(--f-display);letter-spacing:.08em;fill:#5A3405">TICKET D\'OR</text></g>' +
    '<g class="tb-papier tb-g"><use href="#' + u + 'w" clip-path="url(#' + u + 'g)"/><path d="M113 0L106 12 115 24 104 37 114 49 105 61 115 73 106 86 113 98 108 110" fill="none" stroke="#FFE7F6" stroke-width="1.2" opacity=".6"/></g>' +
    '<g class="tb-papier tb-d"><use href="#' + u + 'w" clip-path="url(#' + u + 'd)"/></g></svg>';
}
/** la carte « tablette du jour » : l'état (déjà déballée ou non) et le bouton ; o = { apercu } */
function htmlTablette(T, apercu) {
  const fait = !!(T && T.dejaAujourdhui), g = (T && T.gagnants) || [], mien = T && T.monTicket, k = T && T.carres;
  return '<div class="gp-tablette' + (fait ? " ouverte" : "") + (fait && T.dernier && T.dernier.ticket ? " gagne" : "") + '" data-ci="' + TICKET_CI + '">' +
    '<div class="tb-h"><b>🍫 La tablette du jour' + (apercu ? " · aperçu (exemple inventé)" : "") + "</b><small>" + esc(texteTicketEtat(T)) + "</small></div>" +
    '<div class="tb-boite">' + svgTablette("tb" + (++NTAB)) + "</div>" +
    '<p class="tb-mot" aria-live="polite">' + (fait ? esc((T.dernier && T.dernier.mot) || "Tablette déballée aujourd'hui. Reviens demain !") : "Une tablette par jour, du 1er au 31 octobre. Déballe la tienne : le seul ticket d'or de l'année est peut-être dedans aujourd'hui.") + "</p>" +
    (fait ? '<p class="tb-fait">✅ Déballée aujourd\'hui · la prochaine demain</p>' : '<button class="btn acc tb-b" type="button" data-deballer>🍫 Déballer ma tablette</button>') +
    (mien ? '<p class="tb-mien">🎫 Tu as LE ticket d\'or : la plaque « Ticket d\'or » et la finition « Feuille d\'or » t\'attendent dans l\'Écurie.</p>' : "") +
    (k ? '<p class="tb-g-l tb-dores">✨ Carrés dorés du groupe : <b>' + k.total + " / " + k.objectif + "</b>" + (k.reussi ? " · objectif commun réussi !" : "") + (k.moi ? " (dont " + k.moi + " à toi)" : "") + "</p>" : "") + "</div>";
}
/** l'état du ticket en une ligne (V88 : un seul) */
function texteTicketEtat(T) {
  const g = (T && T.gagnants) || [];
  return g.length ? "🎫 Le ticket d'or a été trouvé par " + g[0].nom : "🎫 Le seul ticket d'or de l'année est encore caché";
}
/** pose la carte sous la piste de la Chocolaterie (octobre 2027 seulement, ou l'aperçu admin) */
function poserTabletteDOM(v) {
  document.querySelectorAll(".gp-tablette:not(.tk-ap)").forEach(e => e.remove());
  const pi = document.querySelector("#gp-piste"); if (!pi || pi.dataset.circuit !== TICKET_CI) return;
  if (!TICKETS || !TICKETS.enCours || !moisTablettes()) return;
  const ancre = document.querySelector(".gp-vues2") || document.querySelector(".gp-ancre") || pi;   // sous la barre d'outils de la piste, comme la carte du mini-jeu
  ancre.insertAdjacentHTML("afterend", htmlTablette(TICKETS, false));
  brancherTablette(ancre.nextElementSibling, false);
}
function brancherTablette(el, apercu) {
  const b = el && el.querySelector("[data-deballer]"); if (!b) return;
  b.addEventListener("click", () => deballer(el, apercu));
}
/** déballer : le papier se déchire (sauf animations réduites), puis chocolat… ou ticket d'or */
async function deballer(el, apercu) {
  const b = el.querySelector("[data-deballer]"); if (!b || b.disabled) return; b.disabled = true; b.textContent = "Ça se déchire…";
  if (window.SONS && SONS.actif && SONS.actif()) try { SONS.vibrer([20, 30, 20]); } catch (e) { /* sans vibreur */ }
  const rep = apercu ? apercu.deballer() : await posterAdmin({ action: "deballer" });
  if (!rep || !rep.ok) { b.disabled = false; b.textContent = "🍫 Déballer ma tablette"; toast(rep && rep.message ? rep.message : "Le serveur ne répond pas : réessaie."); if (rep && rep.erreur === "deja" && !apercu) { if (TICKETS) TICKETS.dejaAujourdhui = true; poserTabletteDOM(document); } return; }
  const mot = rep.ticket ? "🎫 Un ticket d'or brille sous le papier !" : (rep.dore ? "✨ Un carré doré ! " : "") + MOTS_TABLETTE[(aujNum() + Math.floor(Math.random() * 97)) % MOTS_TABLETTE.length];
  el.classList.add("ouverte"); if (rep.ticket) el.classList.add("gagne");
  const m = el.querySelector(".tb-mot"); if (m) m.textContent = mot;
  b.remove();
  const T = apercu ? apercu.T : TICKETS;
  if (T) { T.dejaAujourdhui = true; T.dernier = { ticket: rep.ticket, mot }; if (rep.gagnants) T.gagnants = rep.gagnants; if (rep.monTicket) T.monTicket = rep.monTicket;
    if (rep.carres) T.carres = rep.carres; if (!apercu && typeof mjChange === "function") mjChange();
    const sm = el.querySelector(".tb-h small"); if (sm) sm.textContent = texteTicketEtat(T);
    const kd = el.querySelector(".tb-dores b"); if (kd && T.carres) kd.textContent = T.carres.total + " / " + T.carres.objectif; }
  if (window.SONS) try { rep.ticket ? SONS.succes() : SONS.klaxon("confettis"); } catch (e) { /* sans son */ }
  if (rep.ticket) setTimeout(() => ceremonieTicket(rep.ticket, !!apercu), reduit ? 200 : 1300);
  else if (!apercu) setTimeout(() => poserTabletteDOM(document), reduit ? 0 : 2600);
}
/** la cérémonie plein écran : l'ascenseur de verre monte, les portes s'ouvrent sur le ticket d'or ; le nom, la plaque gagnée, aucun point */
function ceremonieTicket(n, exemple) {
  const moi = exemple ? "Pilote d'exemple" : (moiVrai() || "toi");
  const o = document.createElement("div"); o.className = "revel tk-or" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Ticket d'or");
  const e = typeof equipDe === "function" && D && D.personnes.some(p => p.nom === moiVrai()) ? equipDe(moiVrai()) : {};
  o.innerHTML = '<div class="rv-c tk-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">🎫 Le ticket d\'or 2027' + (exemple ? " · exemple inventé" : "") + "</span>" +
    '<div class="tk-scene" aria-hidden="true"><div class="tk-cage"><span class="tk-cable"></span><div class="tk-verre"><span class="tk-p tk-pg"></span><span class="tk-p tk-pd"></span>' +
    '<svg class="tk-ticket" viewBox="0 0 220 110"><defs><linearGradient id="tkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6CC"/><stop offset=".3" stop-color="#F7CF55"/><stop offset=".55" stop-color="#C98E22"/><stop offset=".8" stop-color="#FFE596"/><stop offset="1" stop-color="#9A6716"/></linearGradient></defs>' +
    '<path d="M4 4H216V44A11 11 0 0 0 216 66V106H4V66A11 11 0 0 0 4 44Z" fill="url(#tkg)" stroke="#6B430C" stroke-width="3"/><path d="M40 8V102" stroke="#6B430C" stroke-width="1.5" stroke-dasharray="4 4"/>' +
    '<text x="128" y="50" text-anchor="middle" style="font:italic 800 22px var(--f-display);letter-spacing:.1em;fill:#4A2C05">TICKET D\'OR</text><text x="128" y="74" text-anchor="middle" style="font:700 11px var(--f-text);letter-spacing:.3em;fill:#6B430C">UNIQUE · 2027</text>' +
    '<path d="M22 46L25 53 32 54 27 59 28 66 22 62 16 66 17 59 12 54 19 53Z" fill="#FFF6CC" stroke="#6B430C" stroke-width="1"/></svg></div></div></div>' +
    "<h3>Un ticket d'or !</h3><p class=\"cbo-grave\">Trouvé dans la tablette de <b>" + esc(moi) + "</b></p>" +
    "<p>Un seul ticket dans toute l'année, et il était dans ta tablette : il est à toi pour toujours. Il brille dans tes Trophées, parmi les 💎 Légendes.</p>" +
    '<div class="tk-obj"><span>Objets d\'écurie exclusifs</span><div class="tk-objs">' + (typeof vignetteItem === "function" ? vignetteItem("plaque", "ticketor", moiVrai() || "", e) + '<span class="tk-fin">' + vignetteItem("finition", "feuilledor", moiVrai() || "", e) + "<small>Finition « Feuille d'or »</small></span>" : "") + "</div></div>" +
    '<p class="cbo-flair">Aucun point au championnat : seulement la gloire (la plaque, et ta voiture à la feuille d\'or en course).</p>' +
    '<div class="btn-row">' + (exemple || typeof btnEquiper !== "function" ? "" : btnEquiper("plaque", "ticketor")) + (exemple ? "" : '<button class="btn ghost" type="button" data-tk-vit>Voir ma Légende</button>') + '<button class="btn ghost" type="button" data-tk-ok>Génial !</button></div></div>';   // v20.70 · 🏎️
  document.body.appendChild(o);
  const t0 = Date.now(), fermer = () => o.remove();
  o.addEventListener("click", ev => { if (ev.target === o && Date.now() - t0 > 1500) fermer(); });
  o.querySelector("[data-tk-ok]").addEventListener("click", fermer);
  if (!exemple && typeof brancherEquiper === "function") brancherEquiper(o, fermer);
  const vt = o.querySelector("[data-tk-vit]"); if (vt) vt.addEventListener("click", () => { fermer(); ETAT.podium = "defis"; if (typeof VIT_ONGLET !== "undefined") VIT_ONGLET = "legendes"; if (typeof vitOn === "function" && vitOn()) { jxChoisir("jeux"); jxChoisirOnglet("objets"); }   /* v22.09 : avec la vitrine, le 🎫 Ticket d'or est dans 🎮 Jeux › 🎖️ Butin */ garder(); if (typeof allerA === "function") allerA("trophees"); rendreTrophees(); setTimeout(() => { const s = document.querySelector("#vit-tickets"); if (s) s.scrollIntoView({ block: "center" }); }, 300); });
  setTimeout(() => { try { confettis("ouvriers"); } catch (er) { /* sans fête */ } }, reduit ? 0 : 1600);
  if (window.SONS && SONS.jingle) setTimeout(() => { try { SONS.jingle("defaut", "accord"); } catch (er) { /* sans son */ } }, reduit ? 100 : 1500);
}
/** 🎫 aperçu admin (double sécurité) : une tablette d'exemple dans une fenêtre ; 1re tablette = chocolat, 2e = ticket d'or. Rien n'est envoyé. */
function apercuTicket() {
  if (!apercuAutorise()) return;
  const T = { n: 1, gagnants: [], dejaAujourdhui: false, monTicket: null, carres: { moi: 0, total: 7, objectif: 16, reussi: false } };
  let essais = 0;
  const AP = { T, deballer: () => { essais++; return essais === 1 ? { ok: true, ticket: null, dore: true, carres: { moi: 1, total: 8, objectif: 16, reussi: false } } : { ok: true, ticket: 1, gagnants: [{ nom: "Pilote d'exemple", n: 1 }], monTicket: 1 }; } };
  const o = document.createElement("div"); o.className = "regles tk-apercu"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Aperçu du ticket d'or");
  const corps = () => '<div class="rg-c"><div class="rg-h"><b>🎫 Aperçu · le ticket d\'or</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div>' +
    '<p class="info">Exemple inventé : rien n\'est envoyé au serveur, le vrai tirage reste secret, même pour toi. 1re tablette : du chocolat et un carré doré ; 2e : le ticket d\'or.</p>' +
    htmlTablette(T, true).replace('class="gp-tablette', 'class="gp-tablette tk-ap') + (essais === 1 ? '<button class="btn ghost" type="button" data-tk-encore>🔄 Une autre tablette (exemple)</button>' : "") + "</div>";
  const rendre = () => { o.innerHTML = corps(); o.querySelector(".rg-x").addEventListener("click", () => o.remove()); brancherTablette(o.querySelector(".gp-tablette"), AP);
    const en = o.querySelector("[data-tk-encore]"); if (en) en.addEventListener("click", () => { T.dejaAujourdhui = false; T.dernier = null; rendre(); }); };
  const b0 = AP.deballer; AP.deballer = () => { const r = b0(); setTimeout(rendre, r.ticket ? 2200 : 1600); return r; };
  rendre(); document.body.appendChild(o);
}
/** règles : l'empreinte du tirage (dès le 1/1/2027), le tirage dévoilé après le 31 octobre */
function regleTicket() {
  if (aujNum() >= FIN_JEUX_2027 && !apercuSaison()) return "";   // 🔗 2028
  if (Date.now() < TICKET_MOIS.regles.getTime()) return "";
  const T = TICKETS, emp = T && T.empreinte ? '<code class="tk-emp">' + esc(T.empreinte) + "</code>" : '<span class="tk-emp attente">(empreinte en chargement…)</span>';
  const rev = T && T.revele ? " Tirage dévoilé : le ticket est apparu le " + (T.revele.jour % 100) + " octobre chez " + esc((T.revele.porteurs || []).join(", puis ")) + " (graine <code class=\"tk-emp\">" + esc(T.revele.graine) + "</code>)." : " Le tirage sera dévoilé le 1<sup>er</sup> novembre 2027 : chacun pourra vérifier que personne n'y a touché.";
  return '<li id="rg-ticket"><b>🎫 Ticket d\'or</b> (🍫 Chocolaterie, octobre 2027) : chaque jour du mois, déballe ta tablette sur la page Course. Un seul ticket d\'or dans toute l\'année : un jour secret, il est dans la tablette d\'un pilote tiré au sort ; s\'il ne déballe pas ce jour-là, le ticket passe le lendemain chez un autre (tirage tenu secret : personne ne le connaît, l\'heure ne compte pas). Ensemble, trouvez assez de carrés dorés pour le trophée de la Chocolaterie. Aucun point : une cérémonie, le badge 🎫, la plaque « Ticket d\'or » et la finition « Feuille d\'or » (ta voiture dorée à la feuille, en course). ' +
    "Empreinte du tirage : " + emp + (T && T.depuis ? " (publiée le " + (T.depuis % 100) + "/" + (Math.floor(T.depuis / 100) % 100) + "/" + Math.floor(T.depuis / 10000) + ")" : "") + "." + rev + "</li>";
}
