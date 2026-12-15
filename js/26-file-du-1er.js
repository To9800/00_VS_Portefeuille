/* ==========================================================================
   📬 LA FILE DU 1er (Théo, 08/12/2026) · à partir du 1/1/2027
   Le 1er de chaque mois, plusieurs fenêtres s'empilaient dès l'ouverture (cérémonies du mois passé, affichette, cartes révélées, trophées…).
   Décision de Théo : UNE FILE D'ATTENTE, jamais deux fenêtres en même temps, dans cet ordre :
     (22-25) le 1/1/2027 seulement : l'écran de Noël (plaque dorée du trésor de Noël) ; la fête du tour de chauffe est supprimée (Théo, 08/12) ; plus de fenêtre
             des résultats du vote de Noël depuis la v22.85 (Théo, 10/12) : ils restent dans le bandeau de 🎮 Jeux › Jouer (jusqu'au 7/1) et dans 📊 Stats
     (30)    « 🎮 Le bilan des jeux de <mois passé> » : UN écran qui remplace les cérémonies séparées du mois passé (grand jeu, petit jeu, fouille,
             enquête, ta place au classement 🎮) ; chaque bloc a « Voir » (l'ancienne cérémonie détaillée, ou le détail des points) ; jamais un montant.
     (32)    ⚔️ « Les titres ont bougé ! » (Théo, 15/12/2026 ; remplace « Fusée volée ! » du 12/12) : les 3 titres après le dernier mois joué (course regardée) ;
             une fenêtre si l'un a changé de main, sinon une petite bannière qui ne bloque pas la file (jamais un montant)
     (35-45) la révélation de la saison (1/1 : nouvelles règles + 12 circuits), puis l'affichette du nouveau mois (thème) et le grand jeu qui s'ouvre
   Rien d'autre (Théo, 08/12, décision finale) : PAS de fenêtre « résultats Bourse » ni d'invitation à la course ; la course et les résultats restent
   dans le Podium comme avant, sans rien qui surgisse. Les cartes révélées restent dans le Podium ; trophées, objets, bulles et la fête du
   champion du mois (confettis) attendent la fin de la file (f1Apres).
   Chaque déclencheur s'INSCRIT ici (f1Inscrire) au lieu d'ouvrir sa fenêtre. Chaque élément ne s'affiche qu'une fois : mêmes clés de mémoire que
   les cérémonies (versus.mjFin.<mois>, versus.tresorVainqueur.<circuit>, versus.piegeMois.<mois>, versus.mjRev.<mois>…) + versus.bilanJeux.<mois> (le bilan). Avant le 1/1/2027 (décembre 2026) : rien ne change, chaque écran garde son propre chemin.
   Test : outils-tests/tfile-du-1er.js
   ========================================================================== */
"use strict";
const F1_DEBUT = 20270101;
const FILE1 = { q: [], cur: null, vus: new Set(), collecte: 0, minu: 0, tFin: 0, apres: [], jour: false, demarre: false, attenteAutre: 0, h: 0, dt: 0 };   // h : horloge interne de la file (ms, avance avec ses propres minuteries : marche aussi avec une date figée)
/** la file gouverne-t-elle les fenêtres d'ouverture ? (à partir du 1/1/2027) */
function f1Actif() { try { return typeof aujNum === "function" && aujNum() >= F1_DEBUT && typeof D !== "undefined" && !!D; } catch (e) { return false; } }
function f1KAuj() { return Math.floor(aujNum() / 100); }
function f1Prec(k) { return k % 100 === 1 ? k - 89 : k - 1; }
/** une fenêtre (de la file ou non) couvre-t-elle l'écran ? */
const F1_SEL = ".revel, .tuto, .regles, .ere-voile, .ba, .av-ov, .av-case, .sem-ov, .mj-ov, .vn-ov, .aw-ov, .va-ov, .fa-ov, .fa-case, .enq-ov, .af3d, .gp-plein, .voile:not([hidden])";
function f1Fenetres() { return [...document.querySelectorAll(F1_SEL)].filter(x => x.isConnected && x.getClientRects().length); }
/** la file travaille (collecte, une fenêtre à elle ouverte, ou des éléments en attente) : les annonces secondaires attendent */
function f1Occupe() { return !!(FILE1.collecte || FILE1.cur || FILE1.q.length); }
/** fn attendra la fin de la file (une fois) ; renvoie true si elle attend */
function f1Apres(fn) {
  if (!f1Actif() || !f1Occupe()) return false;
  if (!FILE1.apres.includes(fn)) FILE1.apres.push(fn);
  return true;
}
/** inscrit une fenêtre : id unique, rang (ordre), ouvrir() ouvre la fenêtre (renvoie false si elle n'est plus due) */
function f1Inscrire(id, rang, ouvrir) {
  if (FILE1.vus.has(id) || FILE1.q.some(x => x.id === id) || (FILE1.cur && FILE1.cur.id === id)) return;
  FILE1.q.push({ id, rang, ouvrir }); FILE1.q.sort((a, b) => a.rang - b.rang); f1Pousser(0);
}
function f1Pousser(ms) { if (!FILE1.minu) { FILE1.dt = ms || 0; FILE1.minu = setTimeout(f1Tour, ms || 0); } }
/** les données du bilan sont-elles arrivées ? (mini-jeu, trésors, classement des jeux ; au plus 6 s d'attente) */
function f1SourcesPretes() {
  try {
    const mj = !(typeof mjOuvert === "function" && mjOuvert()) || !!MJ || !!chargerMJ.essai;
    const tr = !(typeof tresorsOuverts === "function" && tresorsOuverts()) || !!TRESORS || !!chargerTresors.essai;
    const jx = !(typeof jxsVisible === "function" && jxsVisible() && jxsSaison()) || JXS.t > 0 || !!JXS.essai;   // réponse reçue (ou refusée : on n'attend pas pour rien)
    return mj && tr && jx;
  } catch (e) { return true; }
}
function f1Tour() {
  FILE1.minu = 0; FILE1.h += FILE1.dt || 1;
  if (FILE1.cur) {
    if (FILE1.cur.els.some(x => x.isConnected)) { f1Pousser(300); return; }
    FILE1.cur = null; FILE1.tFin = FILE1.h;
  }
  if (FILE1.collecte) {
    const t = FILE1.h - FILE1.collecte;
    if (t < 1200 || (t < 6000 && !f1SourcesPretes())) { f1Pousser(300); return; }
    FILE1.collecte = 0; f1Calculer();
  }
  if (!FILE1.q.length) { f1Vider(); return; }
  if ((typeof ereEnCours === "function" && ereEnCours()) || f1Fenetres().length || FILE1.h - FILE1.tFin < 700) { f1Pousser(400); return; }   // une fenêtre à la fois
  const it = FILE1.q.shift(); FILE1.vus.add(it.id);
  const avant = new Set(f1Fenetres()); let r;
  try { r = it.ouvrir(); } catch (e) { r = false; }
  if (r === false) { f1Pousser(0); return; }
  const els = (r && r.nodeType === 1 ? [r] : []).concat(f1Fenetres().filter(x => !avant.has(x) && x !== r));
  FILE1.cur = els.length ? { id: it.id, els } : null;
  if (!FILE1.cur) FILE1.tFin = FILE1.h;
  f1Pousser(300);
}
/** la file est vide : les annonces qui attendaient passent (une par une, elles vérifient elles-mêmes qu'aucune fenêtre n'est ouverte) */
function f1Vider() {
  if (!FILE1.apres.length) return;
  const l = FILE1.apres.splice(0);
  l.forEach((fn, i) => setTimeout(() => { try { fn(); } catch (e) { /* jamais bloquant */ } }, 800 + i * 50));
}
/** à chaque arrivée des données du serveur (afficherTout) : la file démarre ; le jour d'une file (bilan ou affichette à voir), elle attend d'abord ses données */
function f1Demarrer() {
  if (!f1Actif()) return;
  if (!FILE1.demarre) {
    FILE1.demarre = true;
    const k = f1KAuj();
    FILE1.jour = aujNum() % 100 === 1 || !stock.get("versus.piegeMois." + k) || (f1Prec(k) >= 202701 && !stock.get("versus.bilanJeux." + f1Prec(k)));
    if (FILE1.jour) {
      FILE1.collecte = FILE1.h || 1;
      // le trésor (fouille du bilan) sans attendre les 3 s de secours quand il n'est pas dans la réponse groupée
      try { if (typeof chargerTresors === "function" && typeof TRESORS !== "undefined" && !TRESORS && tresorsOuverts() && !(typeof DEM_PARTS !== "undefined" && DEM_PARTS && DEM_PARTS.tresors)) chargerTresors(); } catch (e) { }
      f1Pousser(300); return;
    }
  }
  f1Calculer();
}
/** ce que la file sait inscrire d'elle-même : révélation de la saison (nouvelles règles), bilan, affichette */
function f1Calculer() {
  if (!f1Actif() || typeof simulationApercu === "function" && simulationApercu()) return;
  if (FILE1.collecte) { f1Pousser(300); return; }
  const k = f1KAuj(), kp = f1Prec(k);
  try {   // 1/1 (et les 20 du mois) : les nouvelles règles, à leur place dans la file
    if (typeof nouveautesAVoir === "function" && stock.get("versus.tuto1") && nouveautesAVoir().length) f1Inscrire("nouveautes-" + aujNum(), 35, () => { const n = nouveautesAVoir(); if (!n.length) return false; ouvrirNouveautes(n); });
  } catch (e) { }
  try {   // 🎞️ (16/12/2026) « Ton année » (js/40-ton-annee.js) : dans le paquet des nouvelles règles s'il y en a (juste après), sinon seule, juste avant
    if (typeof tonAnneeAVoir === "function" && tonAnneeAVoir()) { const ya = tonAnneeAVoir().y;
      f1Inscrire("ton-annee-" + ya, 34, () => { const t = tonAnneeAVoir(); if (!t || (typeof nouveautesAVoir === "function" && stock.get("versus.tuto1") && nouveautesAVoir().length)) return false; return ouvrirTonAnnee(t.y, { cartes: t.cartes }); }); }
  } catch (e) { }
  try {   // l'affichette du mois (décidée au moment de l'ouvrir : le 1/1, les 12 circuits en tiennent lieu)
    if (!stock.get("versus.piegeMois." + k) && typeof piegeDuMoisAVoir === "function") f1Inscrire("piege-" + k, 40, () => f1OuvrirAffichette(k));
  } catch (e) { }
  try { if (f1BilanDu(kp) && f1Blocs(kp).length) f1Inscrire("bilan-" + kp, 30, () => f1OuvrirBilan(kp)); } catch (e) { }
  try {   // ⚔️ (Théo, 15/12/2026) « Les titres ont bougé ! » : 🚩 🔥 🚀 après le dernier mois joué (js/3-podium.js), juste après le bilan
    const v = typeof titresAVoir === "function" ? titresAVoir() : null; if (v) f1Inscrire("titres-" + v.y + "-" + v.k, 32, () => { const w = titresAVoir(); if (!w || w.k !== v.k || w.y !== v.y) return false;
      if (!w.bouge && FILE1.q.length) { f1Apres(() => { const z = titresAVoir(); if (z && z.k === w.k && z.y === w.y) ouvrirTitres(z); }); return true; }   // 🤫 la bannière discrète passe après les autres fenêtres (jamais cachée dessous)
      return ouvrirTitres(w); });
  } catch (e) { }
  try {   // 📣 (10/12/2026) du 20 à la fin du mois : l'annonce du mois prochain (js/35-annonces.js), après les nouvelles règles du 20
    const ka = typeof annAVoir === "function" ? annAVoir() : 0; if (ka) f1Inscrire("annonce-" + ka, 45, () => annAVoir() === ka ? annTeaser(ka) : false);
  } catch (e) { }
  f1Pousser(0);
}
function simulationApercu() { try { return typeof apercuSaison === "function" && apercuSaison(); } catch (e) { return false; } }

/* ---------- le bilan des jeux du mois passé ---------- */
function f1Fini(k) { try { return typeof MJ !== "undefined" && MJ && (MJ.finis || []).find(x => x.mois === k) || null; } catch (e) { return null; } }
function f1Tresor(k) { try { return typeof TRESORS !== "undefined" && TRESORS && TRESORS.l ? TRESORS.l.find(t => t.chrono && t.final && t.vainqueur && t.saison * 100 + t.mois === k) || null : null; } catch (e) { return null; } }
function f1MoisJx(k) { try { const R = typeof JXS !== "undefined" && JXS.r; if (!R || R.exemple || !Array.isArray(R.mois)) return null; return R.mois.find(m => m.mois === k) || null; } catch (e) { return null; } }
/** le bilan du mois k est-il à montrer ? (saison 2027, pas encore vu ; pas si toutes ses anciennes cérémonies ont déjà été vues ici) */
function f1BilanDu(k) {
  if (!f1Actif() || k < 202701 || k >= f1KAuj() || stock.get("versus.bilanJeux." + k)) return false;
  const fini = f1Fini(k), T = f1Tresor(k), anciens = [fini && "versus.mjFin." + k, T && "versus.tresorVainqueur." + T.circuit].filter(Boolean);
  return !(anciens.length && anciens.every(c => stock.get(c)));
}
/** une cérémonie du mois k sera-t-elle couverte par le bilan ? (alors elle ne s'ouvre pas seule) */
function f1DansBilan(k) { try { return f1Actif() && k === f1Prec(f1KAuj()) && f1BilanDu(k); } catch (e) { return false; } }
const F1_RANG = { 5: 1, 3: 2, 2: 3, 1: 4 };
function f1Ordinal(r) { return r === 1 ? "1er" : r + "e"; }
/** { noms: [en tête], moi: { rang, pts } | null, l: [{ nom, pts }] } à partir des points 5·3·2·1 d'un jeu */
function f1Points(pts, moi) {
  const l = Object.keys(pts || {}).map(n => ({ nom: n, pts: +pts[n] || 0 })).filter(x => x.pts > 0).sort((a, b) => b.pts - a.pts || a.nom.localeCompare(b.nom));
  const mx = l.length ? l[0].pts : 0, m = l.find(x => x.nom === moi);
  return { noms: l.filter(x => x.pts === mx).map(x => x.nom), moi: m ? { rang: F1_RANG[m.pts] || 0, pts: m.pts } : null, l };
}
function f1LigneToi(P) { return P.moi ? '<span class="f1-toi">toi : ' + f1Ordinal(P.moi.rang) + " · +" + P.moi.pts + " pt" + (P.moi.pts > 1 ? "s" : "") + "</span>" : '<span class="f1-toi f1-zero">toi : pas classé</span>'; }
function f1Detail(P) { return P.l.length ? '<ol class="f1-det" hidden>' + P.l.map(x => "<li><b>" + esc(x.nom) + "</b><span>+" + x.pts + " pt" + (x.pts > 1 ? "s" : "") + "</span></li>").join("") + "</ol>" : ""; }
/** les blocs du bilan (un jeu absent ce mois-là = pas de bloc) */
function f1Blocs(k) {
  const moi = (typeof moiVrai === "function" && moiVrai()) || "", M = f1MoisJx(k), fini = f1Fini(k), T = f1Tresor(k), B = [];
  if (fini || (M && M.grand)) {
    const K = (fini && fini.contenu) || {}, R = (fini && fini.recompense) || {}, P = f1Points(M && M.grand ? M.grand.pts : null, moi);
    const g = fini && fini.gagnants && fini.gagnants.length ? fini.gagnants : P.noms, c = fini && fini.commun;
    B.push({ id: "grand", ico: K.ico || "🎮", t: "Le grand jeu", s: K.titre || "",
      r: c ? '<p class="f1-r' + (c.reussi ? " ok" : " non") + '">' + (c.reussi ? "🤝 Objectif commun réussi" + (R.trophee ? " · " + esc(R.trophee.ico + " trophée « " + R.trophee.nom + " » " + (typeof tropheeQuiMJ === "function" ? tropheeQuiMJ(fini.mois) : "pour tous")) : "") : "🤝 Objectif commun pas atteint : pas de trophée ce mois-ci") + "</p>" : "",
      g, P, voir: fini ? "ceremonie" : "detail", cle: fini ? "versus.mjFin." + k : "" });
  }
  (M && M.petits || []).forEach((x, i) => { const d = typeof semDef === "function" ? semDef(x.jeu) : null, P = f1Points(x.pts, moi);
    B.push({ id: "petit" + i, ico: (d && d.ico) || "🎲", t: "Le petit jeu", s: (d && d.nom) || "", g: P.noms, P, voir: "detail" }); });
  if (T || (M && M.chasse)) {
    const P = f1Points(M && M.chasse ? M.chasse.pts : null, moi), y = Math.floor(k / 100);
    if (T && !P.moi) { const i = (T.chercheurs || []).filter(x => !x.j || Math.floor(x.j / 100) <= k).findIndex(x => x.nom === moi); if (i >= 0 && i < 4) P.moi = { rang: i + 1, pts: [5, 3, 2, 1][i] }; }
    B.push({ id: "fouille", ico: "🗝️", t: "La fouille", s: T && typeof dureeChrono === "function" && typeof T.vainqueur.s === "number" ? "1er en " + dureeChrono(T.vainqueur.s) : "",
      g: T ? [T.vainqueur.nom] : P.noms, P, voir: T ? "tresor" : "detail", cle: T ? "versus.tresorVainqueur." + T.circuit : "", T });
  }
  if (M && M.enquete) { const P = f1Points(M.enquete.pts, moi); B.push({ id: "enquete", ico: "🔎", t: "L'enquête de la carte", s: "5 questions", g: P.noms, P, voir: "detail" }); }
  if (M && M.orientation) { const P = f1Points(M.orientation.pts, moi); B.push({ id: "orientation", ico: "🧭", t: "La course d'orientation", s: "6 balises", g: P.noms, P, voir: "detail" }); }   // 🧭 les mois pairs (10/12/2026)
  return B.filter(b => b.g.length || b.r || b.P.l.length);
}
function f1HtmlPlace(k) {
  const moi = (typeof moiVrai === "function" && moiVrai()) || "", R = typeof JXS !== "undefined" && JXS.r, M = f1MoisJx(k);
  if (!R || R.exemple || !Array.isArray(R.classement)) return "";
  const x = R.classement.find(z => z.nom === moi), mm = M && M.total ? +M.total[moi] || 0 : 0, mois = MOIS_L[k % 100 - 1];
  if (!x || !x.pts) return '<div class="f1-place vide"><b>🎮</b><span>Pas encore de points au classement des jeux.<small>À toi de jouer ce mois-ci !</small></span></div>';
  return '<div class="f1-place"><b class="f1-rang">' + f1Ordinal(x.rang) + (x.exaequo ? "<small>ex æquo</small>" : "") + "</b><span>au classement 🎮 des jeux<small><b>" + x.pts + " pts</b> · +" + mm + " en " + esc(mois) + (M && !M.fige ? " (provisoire)" : "") + "</small></span></div>";
}
function f1OuvrirBilan(k) {
  if (!f1BilanDu(k)) return false;
  const B = f1Blocs(k); if (!B.length) return false;
  stock.set("versus.bilanJeux." + k, "1"); B.forEach(b => { if (b.cle) stock.set(b.cle, "1"); });   // une seule fois, et les anciennes cérémonies ne se rouvriront pas seules
  const mois = MOIS_L[k % 100 - 1], o = document.createElement("div");
  o.className = "revel f1-bil" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le bilan des jeux de " + mois);
  o.innerHTML = '<div class="f1-c"><span class="tuto-k">🎮 Le bilan des jeux</span><h3>' + esc(mois.charAt(0).toUpperCase() + mois.slice(1)) + " " + Math.floor(k / 100) + "</h3>" + f1HtmlPlace(k) +
    '<ul class="f1-l">' + B.map((b, i) => '<li class="f1-b" style="--i:' + i + '" data-f1-b="' + b.id + '"><span class="f1-i" aria-hidden="true">' + esc(b.ico) + '</span><div class="f1-t"><b>' + esc(b.t) + "</b>" + (b.s ? "<small>" + esc(b.s) + "</small>" : "") + (b.r || "") +
      '<p class="f1-g">' + (b.g.length ? "🥇 " + b.g.map(n => "<b>" + esc(n) + "</b>").join(" et ") : "Personne en tête") + "</p>" + f1LigneToi(b.P) + (b.voir === "detail" ? f1Detail(b.P) : "") + "</div>" +
      (b.voir === "detail" && !b.P.l.length ? "" : '<button type="button" class="f1-voir" data-f1-voir="' + b.id + '" aria-label="Voir le détail : ' + esc(b.t) + '">Voir</button>') + "</li>").join("") + "</ul>" +
    '<p class="f1-note">Points 5 · 3 · 2 · 1 pour chaque jeu. Le détail reste dans 🎮 Jeux.</p><div class="btn-row f1-row"><button class="btn acc" type="button" data-f1-ok>Continuer</button></div></div>';
  document.body.appendChild(o);
  const fermer = () => o.remove();
  o.querySelector("[data-f1-ok]").addEventListener("click", fermer);
  o.querySelectorAll("[data-f1-voir]").forEach(bt => bt.addEventListener("click", () => {
    const b = B.find(z => z.id === bt.dataset.f1Voir); if (!b) return;
    if (b.voir === "detail") { const d = bt.closest(".f1-b").querySelector(".f1-det"); if (d) { d.hidden = !d.hidden; bt.textContent = d.hidden ? "Voir" : "Fermer"; bt.setAttribute("aria-expanded", String(!d.hidden)); } return; }
    f1VoirPardessus(o, () => { if (b.voir === "ceremonie") ceremonieMJ(f1Fini(k), false); else if (b.voir === "tresor" && typeof ouvrirAnnonceTresor === "function") ouvrirAnnonceTresor(b.T); });
  }));
  if (B.some(b => b.g.includes((typeof moiVrai === "function" && moiVrai()) || "")) && typeof confettis === "function") setTimeout(() => { try { confettis("trophees"); } catch (e) { } }, reduit ? 0 : 700);
  return o;
}
/** « Voir » : l'ancienne cérémonie s'ouvre à la place du bilan, qui revient à sa fermeture */
function f1VoirPardessus(o, ouvrir) {
  const avant = new Set(f1Fenetres());
  o.style.display = "none";
  try { ouvrir(); } catch (e) { }
  const neuves = f1Fenetres().filter(x => !avant.has(x) && x !== o);
  if (!neuves.length) { o.style.display = ""; return; }
  let parti = false;   // « Voir le trophée » mène ailleurs (🎮 Jeux › Butin) : le bilan ne revient pas par-dessus, la file continue
  neuves.forEach(n => n.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-mj-vit]")) parti = true; }, true));
  const t = setInterval(() => { if (!o.isConnected) { clearInterval(t); return; } if (neuves.some(x => x.isConnected)) return; clearInterval(t); if (parti) o.remove(); else o.style.display = ""; }, 250);
}

/* ---------- fenêtre 2 : l'affichette du nouveau mois = le thème (piège ou règle spéciale) ET le grand jeu qui s'ouvre ---------- */
/** le grand jeu du mois k, pas encore annoncé sur cet appareil (MJ.courant) */
function f1GrandJeu(k) { try { const C = typeof MJ !== "undefined" && MJ && MJ.courant; return C && C.mois === k && !stock.get("versus.mjRev." + k) ? C : null; } catch (e) { return null; } }
function f1OuvrirAffichette(k) {
  const c = typeof piegeDuMoisAVoir === "function" ? piegeDuMoisAVoir() : null;
  if (!c) return false;   // déjà vue, ou le 1/1 (les 12 circuits en tiennent lieu) : le grand jeu garde alors sa propre révélation
  const avant = new Set(f1Fenetres());
  ouvrirPiegeDuMois(c, () => { });
  const o = f1Fenetres().find(x => !avant.has(x)) || null, C = f1GrandJeu(k), box = o && o.querySelector(".pg-aff");
  if (box && C) {
    stock.set("versus.mjRev." + k, "1");   // le grand jeu est annoncé ici : pas de seconde fenêtre
    const K = C.contenu || {}, row = box.querySelector(".btn-row");
    const d = document.createElement("div"); d.className = "f1-gj";
    d.innerHTML = '<span class="f1-gj-k">🎮 Le grand jeu s\'ouvre</span><div class="f1-gj-l"><span class="f1-gj-i" aria-hidden="true">' + esc(K.ico || "🎮") + "</span><span><b>" + esc(K.titre || "Le grand jeu du mois") + "</b>" + (K.accroche ? "<small>" + esc(K.accroche) + "</small>" : "") + "</span></div>" +
      '<div class="f1-gj-b"><button type="button" class="lien" data-f1-gj="regles">Ses règles</button><button type="button" class="btn acc" data-f1-gj="go">🎮 Jouer</button></div>';
    box.insertBefore(d, row);
    d.querySelector('[data-f1-gj="regles"]').addEventListener("click", () => { f1VoirPardessus(o, () => revelationMJ(C, true)); });
    d.querySelector('[data-f1-gj="go"]').addEventListener("click", () => { o.remove(); try { allerCarteMJ(); } catch (e) { } });
  } else if (box && k === 202712 && typeof fpeAffichette === "function") fpeAffichette(box, o);   // 🌀 décembre 2027 : pas de grand jeu, l'Avent des Failles à la place (js/34-failles-entree.js ; FA_JOUEURS ouvert à tous le 12/12/2026)
  return o || undefined;
}
