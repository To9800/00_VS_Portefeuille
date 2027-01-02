/* ============================================================
   Versus · 🏆 LE CLASSEMENT EN DIRECT DE CHAQUE JEU DE 2027 (Théo, 15/12/2026, 18 h 45, A_FAIRE 25 ; maquette validée « par jeu »)
   ------------------------------------------------------------
   Comme le calendrier de Noël : chaque jeu du mois a son classement en direct, puis le classement 🎮 du mois et de la saison.
   ① 🎮 Jeux › Jouer : sous chaque carte de jeu OUVERTE du mois (🎮 grand jeu, 🎲 petit jeu, 📸 concours photo, 🗝️ fouille, 🔎 enquête,
     🧭 orientation), une ligne « Toi : 2e · 3 pts pour l'instant » (rien si pas joué) et un bouton « 🏆 classement ».
     Une carte verrouillée (🔒) n'a rien.
   ② Ce bouton ouvre UNE fenêtre commune (le bas de l'écran) : « 🦉 Le hibou · mars », « 🏆 Classement en direct · … · provisoire »,
     un cadre « Toi : … », puis chaque pilote : place, nom, score du jeu (son unité, un temps, des bonnes réponses), points 5·3·2·1
     (📸 : +3 / +1) ; « pas encore joué » pour les absents ; une note sur les départages ; « ▶ Jouer » / « Rejouer » si le jeu est ouvert.
   ③ 🎮 Jeux › 🏆 Classement, un mois choisi : un tableau (une ligne par pilote, une colonne par jeu, Total en or) ; toucher l'icône d'une
     colonne ouvre la fenêtre ②. La saison reste dessous (js/37-classement-jeux.js, htmlPjxTableau).
   Les POINTS viennent toujours du serveur (action « jeux », versus/JeuxSaison.js : M.grand.pts, M.petits[0].pts, M.photo.pts, M.chasse.pts,
   M.enquete.pts, M.orientation.pts) : rien n'est recalculé ici. Le SCORE de chacun vient du classement en direct déjà chargé par chaque jeu
   (MJ.courant.etat.tableau, semClassement, TRESORS…chercheurs, enqDe(mois).classement, ori27Vue(mois).classement) ; sinon, seulement les points.
   📸 : les votes restent secrets jusqu'au résultat (seuls +3 / +1 s'affichent).
   Rien de 2027 avant le 1/1/2027 pour un joueur (les cartes de Jouer et le classement suivent déjà leur date) ; l'aperçu admin (exemple
   inventé de jxsSource) ne montre que des points inventés, jamais un score.
   Test : outils-tests/tparjeu-2027.js
   ============================================================ */
"use strict";
const PJX_ORDRE = ["grand", "petit", "photo", "chasse", "enquete", "orientation"];
const PJX_MED = ["🥇", "🥈", "🥉"];
function pjxMoi() { try { return moiVrai() || ""; } catch (e) { return ""; } }
function pjxPlace(r) { return r === 1 ? "1er" : r + "e"; }
function pjxPtsTxt(v) { return v + (Math.abs(v) > 1 ? " pts" : " pt"); }
/** le mois aaaamm vu par le serveur (ou l'exemple de l'admin) : { M, ex, noms } ; M = null tant que l'action « jeux » n'a pas répondu */
function pjxMois(mois) {
  let S = { R: null, ex: "" }; try { S = jxsSource(); } catch (e) { }
  const R = S.R, M = R && Array.isArray(R.mois) ? R.mois.find(x => +x.mois === +mois) || null : null;
  let noms = R && Array.isArray(R.classement) ? R.classement.map(x => x.nom) : [];
  if (!noms.length) try { noms = (D.personnes || []).map(p => p.nom); } catch (e) { }
  return { M, ex: S.ex || "", noms };
}
/** ⏱️ (16/12/2026, équilibre de la compète) le départage du grand jeu d'un mois, d'après le jeu vraiment en place ce mois-là (état du serveur : courant, finis,
 *  calendrier) : seulement pour le Ver, le hibou, l'Anneau invisible et la traversée (même règle que le serveur, vsMjDepartage_) ; ensuite, partout, le premier arrivé
 *  (🥇 Théo, 16/12/2026 : vsMjPremier_ du serveur, plus jamais « mêmes points ») */
function pjxJeuGrand(mois) {
  try { if (typeof MJ === "undefined" || !MJ) return "";
    const C = MJ.courant, f = (MJ.finis || []).find(x => x && +x.mois === +mois), c = (MJ.calendrier || []).find(x => x && +x.mois === +mois);
    const x = C && +C.mois === +mois ? C : f || c; return x ? String(x.type || x.id || "") : ""; } catch (e) { return ""; }
}
function pjxNoteGrand(mois) {
  const j = +mois >= 202701 && +mois <= 202712 ? pjxJeuGrand(mois) : "", e = " ; encore à égalité, le premier à l'avoir faite passe devant";
  // 🥇 les 11 grands jeux rejouables : un 0 ne rapporte rien (le serveur ne compte un 0 que dans un jeu de rechange à geste du jour, joué ce mois-là)
  const onze = ["ver", "hibou", "croquet", "anneau", "invisible", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].indexOf(j) >= 0;
  const z = onze ? " ; un score de 0 ne rapporte pas de point." : " ; un score de 0 compte dès que tu as joué.";
  if (j === "ver") return "le meilleur chrono, au centième de seconde" + e.replace("faite", "fait") + z;
  if (j === "hibou") return "à score égal, la tournée qui l'atteint le plus vite passe devant" + e + z;
  if (j === "anneau" || j === "invisible") return "à mètres égaux, la marche allée le plus loin, au millimètre, passe devant" + e + z;
  if (j === "traversee") return "à îles égales, la galère allée le plus loin vers l'île suivante passe devant" + e + z;
  if (onze) return "à score égal, le premier à l'avoir atteint passe devant" + z;
  return "à égalité de score, mêmes points" + z;
}
/** le score d'une ligne ; son départage (« · ⏱️ 3 min 05 », « · 📏 376,13 m », « · 🌊 87 % vers la 10e », vsMjDepartage_ du serveur) passe en petit dessous :
 *  le nom et sa plaque gardent leur place (relecture 16/12/2026) */
function pjxScTxt(t) { t = String(t == null ? "" : t); const k = t.search(/ · (⏱️|📏|🌊|⏳) /);
  return k < 0 ? esc(t) : esc(t.slice(0, k)) + '<small class="pjx-dep">' + esc(t.slice(k + 3)) + "</small>"; }
/** ce que l'on sait d'un jeu k du mois : ico, nom, jours, mode, note, pts (serveur), l (le score de chacun, dans l'ordre du jeu), ecart(moi, 1er) */
function pjxDef(k, mois, ex) {
  const dern = typeof jxDernier === "function" ? jxDernier(mois) : 28, ml = MOIS_L[mois % 100 - 1] || "", fin = dern + " " + ml;
  let o = null;
  if (k === "grand") { const g = typeof jx27Grand === "function" ? jx27Grand(mois) : { ico: "🎮", nom: "le grand jeu" }, G = typeof ADM_MJ !== "undefined" ? ADM_MJ[mois % 100 - 1] : null;
    o = { ico: g.ico, nom: G && G[3] ? G[2] : "Le grand jeu", debut: 1, mode: "rejoue autant que tu veux", note: pjxNoteGrand(mois) };
    if (!ex) try { const C = MJ && MJ.courant; if (C && +C.mois === +mois && C.etat && Array.isArray(C.etat.tableau)) o.l = C.etat.tableau.filter(t => t && typeof t.nom === "string" && t.val !== null && t.val !== undefined).map(t => ({ nom: t.nom, txt: t.txt || String(t.val) })); } catch (e) { } }
  else if (k === "petit") { const id = typeof SEM_JEUX !== "undefined" ? SEM_JEUX[mois] : null, B = id && typeof semDef === "function" ? semDef(id) : null;
    o = { ico: B ? B.ico : "🎲", nom: B ? B.nom : "Le petit jeu", debut: typeof semJour1 === "function" ? semJour1(mois) : 16, mode: "rejoue autant que tu veux", note: "à score égal, le plus rapide à l'atteindre passe devant." };
    if (!ex && B) try { const cle = mois + "-1"; if (typeof semSrv === "function" && semSrv(cle)) { const J = { unite: B.unite || "points" }, L = semClassement(cle);
      o.l = L.map(x => ({ nom: x.nom, txt: avFmt(J, x.score), v: x.score, dep: x.t }));
      o.ecart = (a, b) => b.v > a.v ? "encore <b>" + esc(avFmt(J, b.v - a.v)) + "</b> pour passer 1er" : "même score que " + esc(b.nom) + " : le plus rapide passe devant"; } } catch (e) { } }
  else if (k === "photo") o = { ico: "📸", nom: "Le concours photo", debut: 8, mode: "photos jusqu'au 15, votes", note: "les votes restent secrets jusqu'au résultat : 🥇 +3 au gagnant, 🥈 +1 au 2e (égalité en tête : une finale).", photo: true };
  else if (k === "chasse") { const F = typeof jxFouilleDe === "function" ? jxFouilleDe(mois) : null;
    o = { ico: "🗝️", nom: "La fouille", debut: F ? F.debut % 100 : 8, mode: "une recherche chacun, avec pauses", note: "moins d'aide d'abord (sans indice, 2e indice, jauge), puis le temps de recherche." };
    if (!ex) try { const t = TRESORS && Array.isArray(TRESORS.l) ? TRESORS.l.find(x => Number(x.saison) * 100 + Number(x.mois) === +mois) : null;
      if (t) { o.l = (t.chercheurs || []).filter(x => x && typeof x.nom === "string").map(x => ({ nom: x.nom, txt: typeof x.s === "number" ? dureeChrono(x.s) + (palierDe(t, x) ? " · " + PALIERS_TXT[palierDe(t, x)] : "") : "trouvé", v: x.s, p: palierDe(t, x) }));
        o.ecart = (a, b) => a.p === b.p && typeof a.v === "number" && typeof b.v === "number" ? "à <b>" + esc(dureeChrono(Math.max(1, a.v - b.v))) + "</b> du 1er" : b.p < a.p ? esc(b.nom) + " a pris moins d'aide" : ""; o.trouve = (TRESORS.trouves || []).includes(t.circuit); } } catch (e) { } }
  else if (k === "enquete") { o = { ico: "🔎", nom: "L'enquête", debut: ENQ_JOUR, mode: "une enquête chacun", note: "le plus de bonnes réponses d'abord, puis le temps." };
    if (!ex) try { const v = typeof enqDe === "function" ? enqDe(mois) : null; if (v && Array.isArray(v.classement)) { const n = typeof enqN === "function" ? enqN(v) : 3;
      o.l = v.classement.filter(x => x && typeof x.nom === "string").map(x => ({ nom: x.nom, txt: (x.bonnes || 0) + "/" + n + " · " + enqDuree(x.s), v: x.s, b: x.bonnes || 0 }));
      o.ecart = (a, b) => b.b > a.b ? esc(b.nom) + " a " + (b.b - a.b) + " bonne" + (b.b - a.b > 1 ? "s" : "") + " réponse" + (b.b - a.b > 1 ? "s" : "") + " de plus" : "à <b>" + esc(enqDuree(Math.max(1, a.v - b.v))) + "</b> du 1er"; } } catch (e) { } }
  else if (k === "orientation") { o = { ico: "🧭", nom: "La course d'orientation", debut: typeof ori27Jour === "function" ? ori27Jour(mois) : 16, mode: "une course chacun", note: "le meilleur temps : 6 balises, puis l'arrivée secrète." };
    if (!ex) try { const v = typeof ori27Vue === "function" ? ori27Vue(mois) : null; if (v && Array.isArray(v.classement)) {
      o.l = v.classement.filter(x => x && typeof x.nom === "string").map(x => ({ nom: x.nom, txt: oriTempsCourt(x.s), v: x.s }));
      o.ecart = (a, b) => "à <b>" + esc(oriTempsCourt(Math.max(1, a.v - b.v))) + "</b> du 1er"; } } catch (e) { } }
  if (!o) return null;
  o.k = k; o.mois = mois; o.fin = fin; o.ml = ml;
  return o;
}
/** les jeux du mois (dans l'ordre de 🎮 Jouer) : ceux qui existent ce mois-là */
function pjxJeuxDuMois(mois, M) {
  const sansG = typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[mois];
  return PJX_ORDRE.filter(k => k === "grand" ? !sansG : k === "petit" ? !!(M && M.petits && M.petits.length) || !!(typeof SEM_JEUX !== "undefined" && SEM_JEUX[mois])
    : k === "photo" ? !!(M && M.photo) || mois % 100 <= 11 : k === "chasse" ? !!(typeof jxFouilleDe === "function" && jxFouilleDe(mois)) : k === "enquete" ? true
    : !!(M && M.orientation) || !!(typeof ori27Def === "function" && ori27Def(mois)));
}
/** les points du serveur pour le jeu k du mois M : { nom: pts } ou null */
function pjxPtsDe(M, k) {
  if (!M) return null; const x = k === "grand" ? M.grand : k === "petit" ? (M.petits || [])[0] : k === "photo" ? M.photo : k === "chasse" ? M.chasse : k === "enquete" ? M.enquete : M.orientation;
  return x && x.pts && typeof x.pts === "object" ? x.pts : null;
}
/** les lignes de la fenêtre : chaque pilote, rangé par points (serveur), puis dans l'ordre du jeu ; absents à la fin */
function pjxLignes(d, pts, noms) {
  const l = d.l || [], idx = n => { const i = l.findIndex(x => x.nom === n); return i < 0 ? 1e9 : i; }, P = n => pts && +pts[n] || 0;
  const tous = noms.slice(); l.forEach(x => { if (tous.indexOf(x.nom) < 0) tous.push(x.nom); }); if (pts) Object.keys(pts).forEach(n => { if (tous.indexOf(n) < 0) tous.push(n); });
  const joue = n => idx(n) < 1e9 || P(n) > 0;
  const L = tous.map(n => ({ nom: n, pts: P(n), joue: joue(n), r: l.find(x => x.nom === n) || null })).sort((a, b) => (b.joue - a.joue) || (d.photo ? b.pts - a.pts : b.pts - a.pts || idx(a.nom) - idx(b.nom)) || a.nom.localeCompare(b.nom, "fr"));
  let rang = 0; L.forEach((x, i) => { if (!x.joue) { x.rang = 0; return; } const prev = L[i - 1]; rang = i && prev && prev.joue && prev.pts === x.pts && x.pts > 0 && !d.l ? prev.rang : i + 1; x.rang = rang; });
  return L;
}
/** le jeu k est-il ouvert aujourd'hui (on peut y jouer) ? */
function pjxOuvert(d) { try { const j = jxJour(), m = Math.floor(j / 100); return m === d.mois && j % 100 >= d.debut; } catch (e) { return false; } }
/** ① v24.93 (Théo, 02/01/2027 : « un seul tableau, le plus important ») · LE TABLEAU d'une fiche, le même pour tous les jeux : rang, pilote, score, (dégâts), points.
 *  rows = [{ nom, txt, v (score), dep, pq }] dans l'ordre du jeu ; ceux qui n'ont pas joué suivent, en gris. Points : ceux du serveur s'ils vont avec cet ordre,
 *  sinon 5·3·2·1 selon la place en direct (un record tout neuf n'attend pas). o = { noms, moi, pts, fige, col, deg, merite(nom), seul (une ligne si personne n'a joué) } */
const JF_PTS = [5, 3, 2, 1];
function jfTableau(rows, o) {
  const P = o.pts, cle = x => JSON.stringify([x.v, x.dep, x.pq]), place = rows.map((x, i) => { let k = i; while (k > 0 && x.v !== undefined && cle(rows[k - 1]) === cle(x)) k--; return k; });
  const accord = P && rows.every((x, i) => !i || (+P[rows[i - 1].nom] || 0) >= (+P[x.nom] || 0)) && rows.every((x, i) => (+P[x.nom] || 0) > 0 || i >= 4 || x.v === 0), pts = (x, i) => o.fige || accord ? +(P || {})[x.nom] || 0 : x.v === 0 ? 0 : JF_PTS[place[i]] || 0;
  const L = rows.map((x, i) => ({ x, nom: x.nom, r: place[i] + 1, p: pts(x, i) })).concat((o.noms || []).filter(n => !rows.some(x => x.nom === n)).map(n => ({ nom: n })));
  const sc = x => { const t = String(x.txt || "").replace(o.col === "Score" ? / (points?|pts?)(?= ·|$)/ : /$^/, ""), k = t.indexOf(" · "); return k < 0 ? esc(t) : esc(t.slice(0, k)) + "<small>" + esc(t.slice(k + 3)) + "</small>"; };
  let med = false;
  const li = L.map(l => { const m = l.x && o.merite && o.merite(l.nom); if (m) med = true;
    return '<tr class="' + (l.nom === o.moi ? "moi" : "") + (l.x ? "" : " absent") + '"><td class="jf-rg">' + (l.x ? l.r : "–") + '</td><td class="jf-n"><span class="nmp" style="--c:' + (l.nom === "Toi (aperçu)" ? "var(--accent)" : couleur(l.nom)) + '"><i></i>' + esc(l.nom) + "</span>" + (m ? ' <span class="jf-m" title="Récompense commune méritée">🏆</span>' : "") + "</td>" +
      (l.x ? '<td class="jf-s">' + sc(l.x) + "</td>" + (o.deg ? "<td>" + esc(String(l.x.d || 0)) + "</td>" : "") + '<td class="jf-p">' + (l.p || "–") + "</td>" : (o.deg ? "<td>–</td>" : "") + '<td aria-label="pas encore joué">–</td><td>–</td>') + "</tr>"; }).join("");
  return '<table class="jf-t"><thead><tr><th></th><th class="jf-n">Pilote</th><th>' + o.col + "</th>" + (o.deg ? "<th>Dégâts</th>" : "") + "<th>Points</th></tr></thead><tbody>" + li + "</tbody></table>" + (med ? '<small class="jf-leg">🏆 récompense commune méritée</small>' : "");
}
/** le tableau du grand jeu : la carte du serveur (E.tableau), et les points du mois quand ils sont arrivés */
function jfGrand(C, E, o) {
  const T = (E.tableau || []).filter(t => t && typeof t.nom === "string"), k = E.commun || {}, ver = C.type === "ver"; if (!T.length) return "";
  let pts = null, fige = false; if (!(o && o.ap)) try { const S = pjxMois(+C.mois); pts = pjxPtsDe(S.M, "grand"); fige = !!(S.M && S.M.fige); } catch (e) { }
  const rows = T.filter(t => t.val !== null && t.val !== undefined).map(t => { const m = ver ? /^(.*?)(?: s)? · ⚔️ (\d+)(.*)$/.exec(t.txt || "") : null; return { nom: t.nom, txt: m ? m[1] + m[3] : t.txt || String(t.val), d: m ? +m[2] : 0, v: t.val, dep: t.dep, pq: t.pq }; });
  const sans = +k.vrai > 0 && Array.isArray(k.sansTrophee) ? k.sansTrophee : null;
  return jfTableau(rows, { noms: T.map(t => t.nom), moi: o && o.ap ? "Toi (aperçu)" : pjxMoi(), pts, fige, col: ver ? "Chrono" : "Score", deg: ver, merite: sans ? n => !sans.includes(n) : null });
}
const JF_COL = { petit: "Score", chasse: "Temps", enquete: "Réponses", orientation: "Temps", photo: "" };
/** le tableau des autres jeux ; "" pour la photo tant que le résultat n'est pas tombé (les votes restent secrets) */
function jfAutre(k, mois) {
  const S = pjxMois(mois), d = pjxDef(k, mois, S.ex); if (!d || S.ex) return "";
  const pts = pjxPtsDe(S.M, k), fige = !!(S.M && S.M.fige);
  if (d.photo) { const g = pts ? Object.keys(pts).filter(n => +pts[n] > 0).sort((a, b) => pts[b] - pts[a]) : []; return g.length ? jfTableau(g.map(n => ({ nom: n, txt: +pts[n] >= 3 ? "🥇" : "🥈", v: +pts[n] })), { noms: g, moi: pjxMoi(), pts, fige: true, col: "" }) : ""; }
  return d.l ? jfTableau(d.l, { noms: S.noms, moi: pjxMoi(), pts, fige, col: JF_COL[k] }) : "";
}
/** la fiche des autres jeux (petit jeu, photo, fouille, enquête, orientation) : x = { cl, ico, nom, but, img, det, bt (bouton), plus } ; son tableau est posé par pjxDecorer */
function jfFiche(x) {
  return '<section class="jxf jxf-ouvert jfi ' + (x.cl || "") + '" aria-label="' + esc(x.aria || x.nom) + '"><div class="jf-h jxf-t"><span><b><span aria-hidden="true">' + x.ico + "</span> " + esc(x.nom) + "</b><small>" + esc(x.but) + "</small></span></div>" +
    (x.img ? '<div class="mj-scene mj-photo" aria-hidden="true"><img src="' + esc(x.img) + '" alt="" decoding="async" onerror="this.parentNode.remove()"></div>' : "") +
    (x.det ? '<small class="jxf-d">' + x.det + "</small>" : "") + (x.bt || "") + (x.plus || "") + "<div data-jf-tab></div></section>";
}
/** l'image des jeux sur la carte 3D : le circuit du mois (déjà ouvert) */
function jfImg(mois) { try { const c = circuitDe(mois); return c ? "img/awards/" + c + "-3d.webp" : ""; } catch (e) { return ""; } }
/** les cartes de 🎮 Jouer et leur jeu (seulement les cartes OUVERTES du mois en cours) */
function pjxCartes() {
  const v = document.querySelector("#v-trophees"); if (!v) return [];
  const c = [], add = (el, k) => { if (el && !el.classList.contains("jxf-avenir")) c.push([el, k]); };
  add(v.querySelector(".jx-mj .mj-carte:not(.mj-ap)"), "grand");
  const sb = v.querySelector(".jx-mj .sem-bloc, :scope > .sem-bloc"); if (sb) { const j = jxJour(); if (j % 100 >= 8) add(sb, "petit"); }
  const z = v.querySelector(".jxf-zone"); if (z) { add(z.querySelector(".ph-jxf.jxf-ouvert"), "photo"); add(z.querySelector(".jxf-fouille.jxf-ouvert"), "chasse"); add(z.querySelector(".enq27-c.jxf-ouvert"), "enquete"); add(z.querySelector(".ori27-c.jxf-ouvert"), "orientation"); }
  return c;
}
/** pose (ou met à jour) le tableau de chaque fiche ; rien hors de la saison 2027 ni en simulation admin (cartes d'exemple) */
function pjxDecorer() {
  try {
    const j = jxJour(), mois = Math.floor(j / 100);
    if (mois < 202701 || mois > 202712 || (typeof jxActif === "function" && !jxActif())) { return; }
    if (typeof jxSimAdmin === "function" && jxSimAdmin()) return;
    pjxCartes().forEach(([el, k]) => { const z = el.querySelector("[data-jf-tab]"); if (!z) return; const C = k === "grand" && typeof MJ !== "undefined" && MJ ? MJ.courant : null;
      if (k === "grand" && !(C && C.etat && +C.mois === mois)) return; const h = C ? jfGrand(C, C.etat, {}) : jfAutre(k, mois); if (z._h !== h) { z.innerHTML = h; z._h = h; } });
  } catch (e) { /* jamais bloquant */ }
}
/** ② la fenêtre commune du classement en direct d'un jeu */
function pjxHtml(k, mois) {
  const S = pjxMois(mois), d = pjxDef(k, mois, S.ex); if (!d) return "";
  const pts = pjxPtsDe(S.M, k), moi = pjxMoi(), L = pjxLignes(d, pts, S.noms), me = L.find(x => x.nom === moi), fige = !!(S.M && S.M.fige), ouvert = !S.ex && pjxOuvert(d);
  const sous = (fige ? "🏆 Classement final · figé le " + d.fin : "🏆 Classement en direct · " + d.mode + " jusqu'au " + d.fin + ", 23 h 59 · provisoire") + (S.ex ? " · 👁️ exemple inventé" : "");
  let toi;
  if (!me || !me.joue) toi = ouvert ? "Toi : pas encore joué · joue pour entrer au classement !" : "Toi : pas joué à ce jeu.";
  else if (d.photo) toi = me.pts ? "Toi : " + (me.pts >= 3 ? "🥇" : "🥈") + " <b>+" + me.pts + " pts</b>" : "Toi : pas de point au concours" + (fige ? "" : " pour l'instant");
  else { const p1 = L[0], a = me.r, b = p1 && p1.r, ec = me.rang > 1 && d.ecart && a && b ? d.ecart(a, b) : "";
    toi = "Toi : <b>" + pjxPlace(me.rang) + "</b>" + (me.rang === 1 ? " 👑" : "") + (ec ? " · " + ec : pts ? " · " + pjxPtsTxt(me.pts) + (fige ? "" : " pour l'instant") : ""); }
  const li = L.map(x => { const med = x.joue && x.rang <= 3 && !d.photo ? PJX_MED[x.rang - 1] : "", pt = d.photo ? (x.pts ? "+" + x.pts : "0") : pjxPtsTxt(x.pts);
    return '<li class="' + (x.nom === moi ? "moi" : "") + (x.joue ? "" : " absent") + '"><span class="pjx-rg' + (med ? "" : " n") + '">' + (med || (x.joue ? x.rang : "–")) + '</span><b class="pjx-nm">' + nomJeuxLigne(x.nom, x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + "</b>" +
      '<span class="pjx-sc">' + (!x.joue ? "pas encore joué" : x.r ? pjxScTxt(x.r.txt) : d.photo ? (x.pts >= 3 ? "🥇 gagnant" : x.pts ? "🥈 2e" : "") : "") + '</span><span class="pjx-pt' + (x.pts ? "" : " z") + '">' + pt + "</span></li>"; }).join("");
  const bt = !ouvert ? "" : k === "chasse" ? (d.trouve ? "" : "🗝️ Fouiller") : k === "photo" ? "📸 Ouvrir" : k === "enquete" ? (me && me.joue ? "" : "🔎 Enquêter") : k === "orientation" ? (me && me.joue ? "" : "🧭 Courir") : me && me.joue ? "Rejouer" : "▶ Jouer";
  return '<p class="pjx-sous">' + esc(sous) + "</p>" + (S.M || d.l ? '<ol class="pjx-l">' + li + "</ol>" : '<p class="pjx-att">⏳ Le classement arrive…</p>') +
    // ✂️ Théo, 16/12/2026 : plus de note « Les points 5 · 3 · 2 · 1 sont gagnés pour de bon à la fin du mois. Départage : … » (📖 Règles › Ce mois-ci)
    (bt ? '<button type="button" class="btn acc pjx-jouer" data-pjx-jouer="' + k + '">' + (bt === "Rejouer" || bt === "▶ Jouer" ? d.ico + " " + bt.replace("▶ ", "") : bt) + "</button>" : "");
}
function pjxOuvrir(k, mois) {
  mois = +mois; const S = pjxMois(mois), d = pjxDef(k, mois, S.ex); if (!d) return null;
  document.querySelectorAll(".tc-b, .pjx-ov").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "regles tc-b pjx-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Classement en direct : " + d.nom);
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>' + d.ico + " " + esc(d.nom) + " · " + esc(d.ml) + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps pjx-corps" data-pjx-k="' + k + '" data-pjx-m="' + mois + '">' + pjxHtml(k, mois) + "</div></div>";
  hoteFenetre().appendChild(o);
  const fermer = () => o.remove();
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.addEventListener("keydown", ev => { if (ev.key === "Escape") fermer(); });
  o.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-pjx-jouer]"); if (!b) return; fermer(); pjxJouer(b.dataset.pjxJouer); });
  o.querySelector(".rg-x").focus({ preventScroll: true });
  // les classements en direct de chaque jeu se chargent à la demande : la fenêtre se redessine quand ils arrivent
  try { if (k === "petit" && typeof chargerSemaine === "function" && typeof semPeutCharger === "function" && semPeutCharger()) chargerSemaine(0).then(pjxRafraichir, () => { }); } catch (e) { }
  try { if (k === "orientation" && typeof ori27Charger === "function") ori27Charger().then(pjxRafraichir, () => { }); } catch (e) { }
  try { if (k === "enquete" && typeof enqCharger === "function") { const p = enqCharger(); if (p && p.then) p.then(pjxRafraichir, () => { }); } } catch (e) { }
  return o;
}
function pjxRafraichir() { document.querySelectorAll(".pjx-corps").forEach(z => { const h = pjxHtml(z.dataset.pjxK, +z.dataset.pjxM); if (z._h !== h) { z.innerHTML = h; z._h = h; } }); pjxDecorer(); }
/** « Jouer » : retour à 🎮 Jouer, puis le bouton de la carte du jeu (chaque jeu garde sa propre entrée) */
function pjxJouer(k) {
  try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (e) { }
  setTimeout(() => { const c = pjxCartes().find(x => x[1] === k); if (!c) return; const el = c[0];
    const vis = x => !x.closest(".pjx-b") && !x.disabled && x.getClientRects().length, b = [...el.querySelectorAll(".btn.acc")].find(vis);   // le bouton principal de la carte (▶ Jouer, 🗝️ Fouiller, 📸 Ouvrir…)
    el.scrollIntoView({ block: "center" }); if (b) b.click(); }, 350);   // sans bouton (ex. grand jeu déjà fait aujourd'hui) : la carte, sous les yeux
}
/** ③ le tableau du mois (🏆 Classement, un mois choisi) : M = le modèle du mois (jxcModele27) */
function htmlPjxTableau(MM) {
  const mois = +MM.per.k, S = pjxMois(mois), M = S.M; if (!M) return "";
  const ks = pjxJeuxDuMois(mois, M), moi = MM.moi, cl = MM.cl || [];
  const th = ks.map(k => { const d = pjxDef(k, mois, "x"); return '<th><button type="button" class="pjx-th" data-pjx="' + k + "|" + mois + '" aria-label="' + esc("Classement en direct : " + (d ? d.nom : k)) + '">' + (d ? d.ico : "?") + "</button></th>"; }).join("");
  const rows = cl.map(x => { const r = x.rang, med = x.joue ? JXC_MED[r - 1] || r : "–";
    return '<tr class="' + (x.nom === moi ? "moi" : "") + '"><td class="pjx-tn"><span class="pjx-tm">' + med + "</span> " + esc(x.nom) + "</td>" + ks.map(k => { const p = pjxPtsDe(M, k), v = p && +p[x.nom] || 0;
      return '<td class="' + (v ? "" : "z") + '">' + (v ? (k === "photo" ? "+" + v : v) : "·") + "</td>"; }).join("") + '<td class="pjx-tt">' + x.pts + "</td></tr>"; }).join("");
  const icos = ks.map(k => { const d = pjxDef(k, mois, "x"); return d ? d.ico : ""; }).join(" ");
  return '<div class="jx-bloc pjx-tab" data-jxb="pjx-tab"><h4>🏆 ' + esc(jx27Maj(MOIS_L[mois % 100 - 1])) + " 2027 · " + (M.fige ? "final" : "en direct") + '</h4><div class="pjx-tw"><table class="pjx-t"><thead><tr><th class="pjx-tn">Pilote</th>' + th + '<th class="pjx-tt">Total</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
    '<p class="pjx-leg">Touche une icône (' + icos + ") : le classement en direct de ce jeu. Chaque jeu : 1er 5 pts · 2e 3 · 3e 2 · 4e 1 ; 📸 🥇 +3, 🥈 +1 ; « · » = 0." + "</p></div>";
}
/* les touchers (n'importe où : 🎮 Jouer, 🏆 Classement) */
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-pjx]"); if (!b) return; const [k, m] = b.dataset.pjx.split("|"); e.stopPropagation(); pjxOuvrir(k, +m); }, true);
/* la ligne des cartes suit chaque dessin de 🎮 Jeux (les cartes se redessinent seules : une seule surveillance, légère) */
(function () {
  let att = 0, der = 0; const go = () => { att = 0; der = Date.now(); pjxDecorer(); };
  const plusTard = () => { att = setTimeout(() => requestAnimationFrame(go), Math.max(0, 250 - (Date.now() - der))); };
  const v = document.getElementById("v-trophees"); if (!v || typeof MutationObserver === "undefined") return;
  new MutationObserver(() => { if (!att && v.querySelector(".jxf-zone")) plusTard(); }).observe(v, { childList: true, subtree: true });   // seulement sur 🎮 Jeux, au plus 4 fois par seconde
})();
