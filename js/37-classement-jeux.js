/* ============================================================
   Versus · 🏆 L'ONGLET « CLASSEMENT » DES JEUX, UN SEUL ÉCRAN COMPÉTITIF (Théo, 15/12/2026 : maquette « variante C », validée
   « avec sélecteur mois / saison, avec le visuel du B » ; « fusionne les onglets » : 📊 Stats disparaît, tout est ici)
   🎮 Jeux › 🎮 Jouer · 🏆 Classement · 🎖️ Butin. Le Classement, de haut en bas :
   0. les votes (Noël 2026, Versus Awards, Avent 2027) pendant leurs dates (les mêmes blocs qu'avant en haut des Stats) ;
   1. le sélecteur compact sur une ligne : Noël 2026 = les semaines (« 1–7 déc. · 8–14 déc. · cette sem. · Tout », Tout par défaut),
      2027 = les mois (« janv. · févr. · … · 🗓️ Saison », la saison par défaut) ;
   2. 🏆 le classement en points (visuel B : barre de couleur de chaque joueur, « 1er de 4 jeux » (rien sinon : Théo, 16/12/2026), ma ligne encadrée,
      « Kévin mène de 10 pts », « Toi : 2e, à 10 pts de Kévin · à 3 pts d'avance sur Devlin », ▲▼ places gagnées ou perdues en 7 jours,
      replié : les médailles de chacun) ;
   3. 📈 la course jour par jour (toucher un nom le fait ressortir ; en 2027, cachée sous 3 jours de parties) ;
   4. ⚔️ qui bat qui (grille : jeux où la ligne est devant la colonne ; toucher une case = le duel détaillé) ;
   5. 🔥 la forme (points pris ces 7 derniers jours) et 🎯 à battre (le record le plus proche) ;
   6. replié : qui mène chaque jeu (avec essais et temps de jeu) ; 7. 📜 Mois passés (js/18-jeux.js).
   Les POINTS sont ceux du classement officiel, jamais recalculés autrement :
   · Noël 2026, « Tout » = courseRoiAvent() (js/10-avent.js, le roi de Noël, le même que le serveur) ; une semaine = les mêmes règles
     appliquées aux seuls jeux dont la case s'ouvre cette semaine-là (5·3·2·1 par place, 📸 +2 du concours photo le 13, 🌌 +2 de l'aurore le 18) :
     la somme des semaines = « Tout » ;
   · 2027, « Saison » = R.classement de l'action « jeux » (htmlSaisonJeux, js/20-saison-jeux.js) ; un mois = jxsClasser([ce mois]).
   Les courbes : l'historique du serveur (op « historique » : roi.pts jour par jour) pour Noël, jxsEtapes (le carnet du jour) pour 2027.
   Seulement des points, des places, des scores de jeu, des essais et des durées : jamais un montant.
   Aperçu admin de 2027 (mode admin, décembre) : l'exemple inventé (jxsExemple / jx27StatsEx), choisi par « 🎮 2027 · aperçu ».
   Test : outils-tests/tclassement-jeux.js
   ============================================================ */
const JXC = { pn: "tout", p27: "saison", fx: "", cel: "", ouv: {}, vu: {} };   // pn / p27 : la période choisie (Noël / 2027) ; fx : le nom qui ressort sur la course ; cel : la case du qui bat qui ouverte ; ouv : les blocs dépliés ; vu : les écrans déjà animés
const JXC_MED = ["🥇", "🥈", "🥉"], JXC_PLACE = { 5: 0, 3: 1, 2: 2, 1: 3 };
/** 2027 ou Noël ? dès le 1/1/2027 pour tous ; en décembre, l'admin choisit l'aperçu de 2027 (JX27.vue, comme avant dans 📊 Stats) */
function jxcEn2027() { try { return typeof jx27On === "function" && jx27On(); } catch (e) { return false; } }
function jxcNoms() { try { return D.personnes.map(p => p.nom); } catch (e) { return []; } }
function jxcCoul(nom) { try { return couleur(nom); } catch (e) { return "var(--p0)"; } }
/* 31/12/2026 (Théo : « pourquoi on n'a pas notre tête ») : la tête de chacun, comme au Classement ; l'initiale seulement si le portrait ne se dessine pas */
function jxcAv(nom) { let a = ""; try { a = avatar(nom); } catch (e) { a = ""; } return '<span class="jxc-av' + (a ? " tt" : "") + '" style="--c:' + jxcCoul(nom) + '" aria-hidden="true">' + (a || esc((nom || "?").charAt(0).toUpperCase())) + "</span>"; }
function jxcPts(v) { return v + (Math.abs(v) > 1 ? " pts" : " pt"); }
/** rangs « olympiques » d'un ordre { nom: valeur } (plus grand = mieux) : { nom: rang } */
function jxcRangs(o, noms) { const L = noms.slice().sort((a, b) => (o[b] || 0) - (o[a] || 0)), r = {}; L.forEach((n, i) => { r[n] = i && (o[n] || 0) === (o[L[i - 1]] || 0) ? r[L[i - 1]] : i + 1; }); return r; }

/* ---------- 🎄 NOËL 2026 ---------- */
function jxcCaseDe(jeu) { return +Object.keys(CASES_AVENT).find(n => CASES_AVENT[n].jeu === jeu); }
/** les périodes : les semaines commencées (la semaine en cours = « cette sem. ») puis « Tout » */
function jxcSemaines() {
  const fige = aventFige(), jd = fige ? 24 : aventJourDec();
  return [[1, 7], [8, 14], [15, 21], [22, 24]].filter(w => w[0] <= jd).map(([a, z]) => { const cette = !fige && jd >= a && jd <= z;
    return { k: "s" + a, a, z: Math.min(z, jd), zz: z, lab: cette ? "cette sem." : a + "–" + z + " déc.", cette }; })
    .concat([{ k: "tout", a: 1, z: jd, zz: 24, lab: "Tout", tout: true }]);
}
/** le roi de Noël sur les seuls jeux d'une semaine : EXACTEMENT les règles de courseRoiAvent (js/10-avent.js), filtrées par la case */
function jxcRoiSemaine(P) {
  const noms = jxcNoms(), S = aventVu(), ordre = S && Array.isArray(S.roi) ? S.roi.map(x => x && x.nom) : [], t = {}, dans = j => { const c = jxcCaseDe(j); return c >= P.a && c <= P.z; };
  const ligne = n => t[n] = t[n] || { nom: n, or: 0, argent: 0, bronze: 0, quatre: 0, jeux: 0, essais: 0, pts: 0 };
  noms.forEach(ligne);
  (typeof avJeuxClasses === "function" ? avJeuxClasses() : AV_JEUX_CLASSES).filter(dans).forEach(jeu => classementJeuAvent(jeu).forEach((x, k) => { const o = ligne(x.nom); o.jeux++; o.essais += x.essais || 0; o.pts += AV_POINTS_ROI[k] || 0; if (k === 0) o.or++; else if (k === 1) o.argent++; else if (k === 2) o.bronze++; else if (k === 3) o.quatre++; }));
  if (13 >= P.a && 13 <= P.z) { const B = S && S.photoBonus || {}; Object.keys(B).forEach(n => { if (t[n] || noms.indexOf(n) >= 0) { const o = ligne(n); o.pts += B[n]; o.photo = B[n]; o.jeux = Math.max(o.jeux, 1); } }); }   // 📸 le concours photo (case du 13)
  Object.keys(JEUX_AVENT).filter(j => JEUX_AVENT[j].bonus && dans(j)).forEach(jeu => { const n = jxcCaseDe(jeu); if (CASES_AVENT[n] && CASES_AVENT[n].ancien && !aventNouveauOuvert(n)) return;   // 🌌 les jeux bonus : seul le 1er gagne (avBonusJeux)
    const c = classementJeuAvent(jeu)[0]; if (c && c.score > 0 && (t[c.nom] || noms.indexOf(c.nom) >= 0)) { const o = ligne(c.nom); o.pts += JEUX_AVENT[jeu].bonus; o.aur = (o.aur || 0) + JEUX_AVENT[jeu].bonus; o.jeux = Math.max(o.jeux, 1); } });
  const rg = n => { const i = ordre.indexOf(n); return i < 0 ? 99 : i; };
  return Object.values(t).sort((a, b) => b.pts - a.pts || b.or - a.or || b.argent - a.argent || b.bronze - a.bronze || b.quatre - a.quatre || (b.jeux ? 1 : 0) - (a.jeux ? 1 : 0) || rg(a.nom) - rg(b.nom) || noms.indexOf(a.nom) - noms.indexOf(b.nom));
}
/** le modèle commun d'une période de Noël : { titre, sous, pers, per, cl, G, ess, tps, course, forme, abattre, menent } */
function jxcModeleNoel() {
  const pers = jxcSemaines(), per = pers.find(p => p.k === JXC.pn) || pers[pers.length - 1], fige = aventFige();
  const base = { mode: "noel", pers, per, titre: "🏆 Noël 2026", sous: "la compétition · " + (per.tout ? (per.z > 1 ? "du 1er au " + per.z + " déc." : "le 1er déc.") : per.a === per.z ? "le " + per.a + " déc." : "du " + per.a + " au " + per.z + " déc.") + " · " + (fige ? "résultat final" : "en direct") };
  const X = jxDonnees(); if (X.attente) return Object.assign(base, { attente: X.attente });
  const jeux = X.jeux.filter(j => { const c = jxcCaseDe(j); return c >= per.a && c <= per.z; });
  const R = per.tout ? courseRoiAvent() : jxcRoiSemaine(per), moi = X.moi;
  const cl = R.map((x, k) => ({ nom: x.nom, pts: x.pts, rang: k + 1, joue: !!x.jeux, photo: x.photo || 0, aur: x.aur || 0 }));
  const G = jeux.map(j => { const l = X.C[j] || classementJeuAvent(j), J = JEUX_AVENT[j], pts = {}, sc = {}; l.forEach((x, k) => { pts[x.nom] = AV_POINTS_ROI[k] || 0; sc[x.nom] = x.score; });
    const r = {}; l.forEach((x, k) => { r[x.nom] = k + 1; });   // (Théo, 16/12/2026) à égalité, le premier arrivé passe devant, comme pour les points : le duel compte aussi ce jeu pour lui
    return { id: j, ico: J.ico, nom: J.nom, pts, r, sc, bas: !!J.bas, manches: !!J.manches, J }; });
  const TJ = jxTempsNoel(X.S), ess = {}, tps = {}, bonus = jxBonusVus().filter(j => { const c = jxcCaseDe(j); return c >= per.a && c <= per.z; });
  jeux.concat(bonus).forEach(j => { (X.C[j] || classementJeuAvent(j)).forEach(x => { if (x.essais > 0) ess[x.nom] = (ess[x.nom] || 0) + x.essais; }); jxAjoute(tps, TJ.jeux[j]); });
  const roiF = fige ? aventRoiNoel() || (cl[0] && cl[0].pts ? cl[0].nom : null) : null;
  const M = Object.assign(base, { moi, cl, G, ess, tps, roiF });
  M.course = jxcCourseNoel(M); M.global = per.tout ? M.course : jxcCourseNoel(Object.assign({}, M, { per: pers[pers.length - 1], cl: courseRoiAvent().map(x => ({ nom: x.nom, pts: x.pts })) }));
  M.menent = '<ul class="jx-ml">' + (jeux.filter(j => (X.C[j] || []).length).map(j => htmlPodiumJeu(j, X.C[j], moi, TJ.jeux[j] || {})).join("") || '<li class="jx-vide">Personne n\'a encore joué à ces jeux.</li>') + "</ul>";
  M.abattre = jxcABattreNoel(G, moi);
  return M;
}
/** 📈 la course de Noël : « Tout » = l'historique officiel du serveur (roi.pts, du 2 décembre) ; une semaine = les records du jour de ses seuls jeux,
 *  aux mêmes points (le dernier jour = les points du classement, comme jxsEtapes pour 2027) */
function jxcCourseNoel(M) {
  const H0 = jxHistoCourant(); if (!H0) return { attente: jxCourbeIndispo(null) };
  const H = jxPourCourbe(H0), noms = jxcNoms(), per = M.per, fin = {}; (M.cl || []).forEach(x => { fin[x.nom] = x.pts; });
  if (per.tout) { const S = Object.keys(H.roi.pts).map(nom => ({ nom, v: H.roi.pts[nom].slice() })); if (!S.length) return { attente: "Personne n'a encore de point." };
    return { jours: H.jours, S }; }
  const idx = H.jours.map((j, i) => ({ j, i })).filter(x => x.j % 100 >= per.a && x.j % 100 <= per.zz).map(x => x.i); if (!idx.length) return { attente: "📈 La course de cette semaine se dessine dès son premier jour." };
  const ordre = {}; (M.cl || []).forEach((x, k) => { ordre[x.nom] = k; });
  const jeux = Object.keys(H.jeux).filter(j => JEUX_AVENT[j] && (() => { const c = jxcCaseDe(j); return c >= per.a && c <= per.z; })());
  const PB = (aventVu() || {}).photoBonus || {};
  const S = noms.map(nom => ({ nom, v: [] }));
  idx.forEach((i, k) => { const jour = H.jours[i] % 100, t = {};
    jeux.forEach(j => { const J = H.jeux[j], Jd = JEUX_AVENT[j]; if (jxcCaseDe(j) > jour) return;
      const l = Object.keys(J.s).filter(n => typeof J.s[n][i] === "number").sort((a, b) => (J.bas ? J.s[a][i] - J.s[b][i] : J.s[b][i] - J.s[a][i]) || (ordre[a] ?? 99) - (ordre[b] ?? 99));
      if (Jd.bonus) { if (l[0] && J.s[l[0]][i] > 0) t[l[0]] = (t[l[0]] || 0) + Jd.bonus; return; }
      l.forEach((n, r) => { t[n] = (t[n] || 0) + (AV_POINTS_ROI[r] || 0); }); });
    if (13 >= per.a && 13 <= per.z && jour >= 13) Object.keys(PB).forEach(n => { t[n] = (t[n] || 0) + (Number(PB[n]) || 0); });
    S.forEach(s => s.v.push(k === idx.length - 1 && typeof fin[s.nom] === "number" ? fin[s.nom] : t[s.nom] || 0)); });   // le dernier jour : les points du classement
  const d0 = 20261200 + Math.max(1, per.a - 1);   // le départ de la semaine : 0 pour tous, la veille de son 1er jour (le 1er décembre pour la 1re)
  if (H.jours[idx[0]] > d0) { S.forEach(s => s.v.unshift(0)); return { jours: [d0].concat(idx.map(i => H.jours[i])), S }; }
  return { jours: idx.map(i => H.jours[i]), S };
}
/** 🎯 à battre : pour chaque jeu dont je ne détiens pas le record, mon record comparé au sien (100 % = égalité) */
function jxcABattreNoel(G, moi) {
  const v = (g, s) => g.manches ? Math.floor(s / 1e5) : s;   // 🔢 les jeux « sans fin » : les manches (score = manches × 100 000 + temps)
  const L = G.filter(g => moi && Object.keys(g.sc).length).map(g => { const l = Object.keys(g.sc).sort((a, b) => g.r[a] - g.r[b]), top = l[0], m = g.sc[moi];
    if (g.r[moi] === 1) return { g, moi1: true };
    const a = v(g, g.sc[top]), b = typeof m === "number" ? v(g, m) : null;
    return { g, top, p: b === null || !a || !b ? 0 : Math.min(99, Math.floor(100 * (g.bas ? a / b : b / a))), txt: avFmt(g.J, g.sc[top]) }; });
  return { L: L.filter(x => !x.moi1).sort((a, b) => b.p - a.p), miens: L.filter(x => x.moi1).length, joue: G.some(g => typeof g.sc[moi] === "number") };
}

/* ---------- 🎮 SAISON 2027 ---------- */
function jxcModele27() {
  const { R, ex } = jxsSource(), quand = ex === "sim" ? new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  const tous = R ? (R.mois || []).map(M => M.mois) : [], per = JXC.p27 !== "saison" && tous.indexOf(+JXC.p27) >= 0 ? +JXC.p27 : "saison";
  const pers = [{ k: "saison", lab: "🗓️ Saison", tout: true }].concat(tous.slice().sort((a, b) => b - a).map(m => ({ k: String(m), lab: JXS_MOIS[m % 100 - 1] })));   // v23.75 (Théo, 15/12) : la saison d'abord (par défaut), puis le mois en cours, puis les mois d'avant
  const enCours = R && Math.floor((Number(R.aujourdhui) || 0) / 100);
  const base = { mode: "2027", ex, pers, per: pers.find(p => p.k === String(per)), titre: "🏆 Saison 2027 des jeux",
    sous: ex === "dec" ? "🛠️ aperçu admin · EXEMPLE INVENTÉ : janvier → juin 2027 simulés, faux points (le vrai classement démarre vide le 1er janvier)"
      : ex === "sim" ? "👁️ simulation au " + quand + " · EXEMPLE INVENTÉ : faux points, rien n'est demandé au serveur"
      : (per === "saison" ? "toute la saison" : jx27Maj(MOIS_L[per % 100 - 1]) + " 2027") + " · " + (R && R.fini ? "résultat final" : per === "saison" || per === enCours ? "en direct, le mois en cours est provisoire" : "figé") };
  if (!R) return Object.assign(base, { attente: "⏳ Chargement du classement des jeux…" });
  const noms = R.classement.map(x => x.nom), L = (R.mois || []).filter(M => per === "saison" || M.mois === per);
  const C = per === "saison" ? R.classement : jxsClasser(L, noms);
  const cl = C.map(x => ({ nom: x.nom, pts: x.pts, rang: x.rang, joue: x.pts > 0, exaequo: x.exaequo }));
  const G = []; L.forEach(M => { const dm = jxDuMois(M.mois), add = (ico, nom, p) => { if (!p) return; const r = {}; Object.keys(p).forEach(n => { if (JXC_PLACE[p[n]] !== undefined) r[n] = JXC_PLACE[p[n]] + 1; }); G.push({ id: M.mois + "-" + G.length, ico, nom, pts: p, r }); };
    const g = jx27Grand(M.mois); if (M.grand) add(g.ico, jx27Maj(g.nom), M.grand.pts);
    (M.petits || []).forEach(P => { const J = jx27Petit(P.jeu, M.mois); add(J.ico, "Le petit jeu " + J.nom.replace(/^le petit jeu /, "") + (/^le petit/.test(J.nom) ? "" : " " + dm), P.pts); });
    if (M.chasse) add("🗝️", "La fouille " + dm, M.chasse.pts); if (M.enquete) add("🔎", "L'enquête " + dm, M.enquete.pts); if (M.orientation) add("🧭", "La course d'orientation " + dm, M.orientation.pts); });
  const st = jxsStats(R, ex), stL = {}; L.forEach(M => { if (st[M.mois]) stL[M.mois] = st[M.mois]; });
  const ET = jxsEssTps(stL);
  let moi = ""; try { moi = jxNom(); } catch (e) { }
  const M = Object.assign(base, { R, moi, cl, G, ess: ET.ess, tps: ET.tps, est: ET.est });
  M.global = jxcCourse27(R, "saison", ex); M.course = per === "saison" ? M.global : jxcCourse27(R, per, ex);
  M.menent = typeof htmlJxsMois === "function" ? htmlJxsMois(Object.assign({}, R, { mois: L }), moi, st) : "";
  // 🎯 à battre (2027) : les records du petit jeu de chaque mois (stats rec : seuls des scores de jeu)
  const A = []; let miens = 0, joue = false; L.forEach(Mo => { const S = st[Mo.mois], rec = S && Array.isArray(S.rec) ? S.rec.filter(r => r && typeof r.nom === "string" && isFinite(+r.s)) : []; if (!rec.length) return;
    const P = (Mo.petits || [])[0], B = P && P.jeu && typeof semDef === "function" ? semDef(P.jeu) : null, bas = !!(B && B.bas), J = jx27Petit(P ? P.jeu : "", Mo.mois);
    const l = rec.slice().sort((a, b) => bas ? a.s - b.s : b.s - a.s), top = l[0], m = l.find(r => r.nom === moi); if (m) joue = true;
    if (top.nom === moi || (m && m.s === top.s)) { miens++; return; }
    A.push({ g: { ico: J.ico, nom: J.nom.replace(/[«»]/g, "").trim() + " (" + JXS_MOIS[Mo.mois % 100 - 1] + ")" }, top: top.nom, p: m && top.s && m.s ? Math.min(99, Math.floor(100 * (bas ? top.s / m.s : m.s / top.s))) : 0, txt: jxFr(top.s) + " " + (J.unite || "") }); });
  M.abattre = { L: A.sort((a, b) => b.p - a.p), miens, joue };
  return M;
}
/** 📈 la course 2027 : jxsEtapes (le carnet du jour du serveur ; le dernier jour = les points du classement) ; un mois = ses seuls jours, depuis 0 */
function jxcCourse27(R, per, ex) {
  const jp = jxsJoursParties(R, !!ex);
  if (jp >= 0 && jp < 3) return { attente: "📆 La course jour par jour arrive après 3 jours de parties (" + jp + " pour l'instant).", court: true };
  const E = jxsEtapes(R, "jour"); let idx = E.pas.map((p, i) => i);
  if (per !== "saison") { const k = E.pas.findIndex(p => p.m === per); if (k < 0) return { attente: "📈 La course se dessine dès les premiers points." }; idx = [k - 1].concat(E.pas.map((p, i) => i).filter(i => E.pas[i].m === per)); }
  const b = idx[0], S = E.S.map(s => ({ nom: s.nom, v: idx.map(i => s.v[i] - (per === "saison" ? 0 : s.v[b])) }));
  if (idx.length < 2 || S.every(s => !s.v.some(Boolean))) return { attente: "📈 La course se dessine dès les premiers points : 🎮 le grand jeu dès le 1er, 🗝️ la fouille le 8, 🎲 le petit jeu le 16.", court: true };
  const P = k => E.pas[idx[k]], nomL = m => MOIS_L[m % 100 - 1], pk = E.prov < 0 ? -1 : idx.findIndex((i, k) => k > 0 && i >= E.prov), estProv = k => pk > 0 && k >= pk;
  const mp = pk > 0 ? P(pk).m : 0, dm = mp ? new Date(Math.floor(mp / 100), mp % 100, 0).getDate() : 0;
  const o = { ticks: per === "saison" ? idx.map((i, k) => k > 0 && E.pas[i].d === 1 ? k : -1).filter(k => k >= 0) : null,
    xLong: k => per === "saison" ? JXS_MOIS[P(k).m % 100 - 1] : P(k).d ? P(k).d + " " + JXS_MOIS[P(k).m % 100 - 1] : "départ", xCourt: k => per === "saison" ? JXS_MOIS[P(k).m % 100 - 1] : String(P(k).d || ""),
    xLire: k => (!P(k).d ? "Au départ" : "Le " + P(k).d + " " + nomL(P(k).m)) + (estProv(k) ? " (provisoire)" : ""), xBond: k => "le " + P(k).d + " " + nomL(P(k).m), prov: pk,
    aria: "Courbe des points cumulés du classement des jeux, jour après jour" + (mp ? " ; " + nomL(mp) + " provisoire" : "") + (ex ? " (exemple inventé)" : "") };
  if (!o.ticks) delete o.ticks;
  // 🟨 le mois en cours (provisoire) : sa légende, comme l'ancienne courbe de la saison
  const apres = mp ? '<p class="jx-gbt jxs-provl"><i class="jxs-provi" aria-hidden="true"></i><span><b>' + esc(jx27Maj(nomL(mp))) + " : provisoire</b> · les places du mois en cours bougent jusqu'au " + dm + " " + esc(nomL(mp)) + ", puis se figent</span></p>" : "";
  return { jours: idx.map((i, k) => k), S, o, apres };
}

/* ---------- 🧮 ce qui se calcule pareil pour Noël et 2027 ---------- */
/** a devant b à ce jeu ? (a classé, et b pas classé ou classé derrière ; égalité : personne) */
function jxcDevant(g, a, b) { const x = g.r[a], y = g.r[b]; return x !== undefined && (y === undefined || x < y); }
function jxcBat(M, a, b) { return M.G.filter(g => jxcDevant(g, a, b)).length; }
function jxcMedailles(M, nom) { const m = [0, 0, 0, 0]; M.G.forEach(g => { const k = JXC_PLACE[g.pts[nom]]; if (k !== undefined) m[k]++; }); return m; }
/** les rangs du jour k d'une course */
function jxcRangsJour(C, k) { const o = {}; C.S.forEach(s => { o[s.nom] = s.v[k] || 0; }); return jxcRangs(o, C.S.map(s => s.nom)); }
/** ▲▼ en 7 jours : { nom: places gagnées } (seulement si la course couvre au moins 8 jours) */
function jxcFleches(C) { if (!C || C.attente || !C.S.length) return null; const n = C.S[0].v.length; if (n < 8) return null; const a = jxcRangsJour(C, n - 8), b = jxcRangsJour(C, n - 1), o = {}; C.S.forEach(s => { o[s.nom] = a[s.nom] - b[s.nom]; }); return o; }
/** 🔥 les points pris ces 7 derniers jours (la course globale) */
function jxcForme(C) { if (!C || C.attente || !C.S.length) return null; const n = C.S[0].v.length, k = Math.max(0, n - 8); return C.S.map(s => ({ nom: s.nom, g: (s.v[n - 1] || 0) - (s.v[k] || 0) })).sort((a, b) => b.g - a.g || a.nom.localeCompare(b.nom)); }

/* ---------- 🖊️ le dessin ---------- */
function jxcPlie(k, ferme, ouvert) { const o = !!JXC.ouv[k]; return '<button type="button" class="jxc-plus" data-jxc-ouv="' + k + '" aria-expanded="' + o + '">' + (o ? "▴ " + (ouvert || "Replier") : "▾ " + ferme) + "</button>"; }
function htmlJxcPeriodes(M) {
  return '<div class="chips jxc-per" data-jxb="jxc-per" role="group" aria-label="' + (M.mode === "noel" ? "La semaine" : "Le mois ou la saison") + '">' + M.pers.map(p =>
    '<button type="button" class="chip" data-jxc-p="' + p.k + '" aria-pressed="' + (p.k === M.per.k) + '">' + esc(p.lab) + "</button>").join("") + "</div>";
}
function htmlJxcClassement(M) {
  const cl = M.cl, moi = M.moi, a = cl[0], b = cl[1], max = Math.max(1, ...cl.map(x => x.pts)), F = M.per.tout ? jxcFleches(M.course) : null;
  const rang = x => M.mode === "2027" ? x.rang : x.rang, plc = r => r === 1 ? "1er" : r + "e";
  const une = !a || !a.pts ? "Personne n'a encore de point" + (M.per.tout ? "" : " sur cette période")
    : b && b.pts === a.pts ? "<em>" + esc(a.nom) + "</em> et <em>" + esc(b.nom) + "</em> à égalité" : "<em>" + esc(a.nom) + "</em> mène de " + jxcPts(a.pts - (b ? b.pts : 0));
  const L = cl.map((x, i) => { const r = rang(x), n1 = M.G.filter(g => g.pts[x.nom] === 5).length, d = F ? F[x.nom] || 0 : null;
    const sous = [n1 ? "🥇 1er de " + (n1 > 1 ? n1 + " jeux" : "1 jeu") : x.joue ? "" : "pas encore joué", x.photo ? "📸 +" + x.photo : "", x.aur ? "🌌 +" + x.aur : ""].filter(Boolean).join(" · ");
    return '<li class="' + (x.nom === moi ? "moi" : "") + (x.joue ? "" : " zero") + '" style="--c:' + jxcCoul(x.nom) + '"><i class="jxc-bar" style="--s:' + (x.pts / max).toFixed(3) + '" aria-hidden="true"></i>' +
      '<span class="jxc-rg">' + (x.joue ? JXC_MED[r - 1] || r + "e" : "–") + (x.exaequo && x.pts ? '<small class="jxs-eq">ex æquo</small>' : "") + "</span>" + jxcAv(x.nom) +
      '<span class="jxc-nm"><span>' + nomJeuxLigne(x.nom, (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + (M.roiF && x.nom === M.roiF ? " 🎅" : "")) + "</span>" + (sous ? "<small>" + esc(sous) + "</small>" : "") + "</span>" +
      '<b class="jxc-v">' + x.pts + "\u00a0<small>" + (x.pts > 1 ? "pts" : "pt") + "</small></b>" +
      (F ? '<span class="jxc-fl ' + (d > 0 ? "up" : d < 0 ? "dn" : "eq") + '" title="places depuis il y a 7 jours"><span aria-hidden="true">' + (d > 0 ? "▲ " + d : d < 0 ? "▼ " + -d : "=") + '</span><span class="sr">' + (d > 0 ? "a gagné " + d + " place" + (d > 1 ? "s" : "") : d < 0 ? "a perdu " + -d + " place" + (d < -1 ? "s" : "") : "même place") + " en 7 jours</span></span>" : "") + "</li>"; }).join("");
  const mi = cl.findIndex(x => x.nom === moi), me = cl[mi];
  let toi = "";
  if (me && me.joue && a && a.pts) { const r = rang(me), avant = cl.slice(0, mi).filter(x => x.pts > me.pts), apres = cl.slice(mi + 1).find(x => x.pts < me.pts), eg = cl.filter(x => x !== me && x.pts === me.pts);
    toi = "Toi : <b>" + plc(r) + "</b>" + (avant.length ? ", à <b>" + jxcPts(a.pts - me.pts) + "</b> de " + esc(a.nom) : "") + (eg.length ? " · à égalité avec " + eg.map(x => esc(x.nom)).join(" et ") : "") + (apres ? (avant.length || eg.length ? " · " : ", ") + jxcPts(me.pts - apres.pts) + " d'avance sur " + esc(apres.nom) : "");
  } else if (me) toi = M.per.tout ? "Toi : pas encore de point · " + (M.mode === "noel" ? "joue aux jeux du calendrier le jour de leur case" : "joue au grand jeu du mois") : "Toi : pas encore de point sur cette période";
  const det = JXC.ouv.med ? '<div class="jxc-det" id="jxc-med">' + cl.map(x => { const m = jxcMedailles(M, x.nom); return "<p><b>" + esc(x.nom) + "</b> : 🥇 " + m[0] + " · 🥈 " + m[1] + " · 🥉 " + m[2] + " · 4e " + m[3] + "</p>"; }).join("") + "</div>" : "";   // ✂️ Théo, 16/12/2026 : plus de note « Sur N jeux · ▲▼ … · 5·3·2·1 » (barème et ▲▼ : 📖 Règles)
  const U = jxcUnivers();
  return '<div class="jx-bloc jx-roi jxc-cl" data-jxb="roi"' + (U ? ' data-u="' + U.k + '"' : "") + '><h4 tabindex="-1">🏆 Le classement en points' + (U ? ' <span class="jxc-drap" aria-hidden="true">' + U.drap + "</span>" : "") + (M.roiF ? " <small>🎅 " + esc(M.roiF) + ", roi de Noël 2026</small>" : "") + "</h4>" +
    '<p class="jxc-une">' + une + '</p><ol class="jxc-l">' + L + "</ol>" + det + jxcPlie("med", "Médailles de chacun") + "</div>";
}
function htmlJxcCourse(M) {
  const C = M.course, t = '<h4>📈 La course, jour par jour <small>points cumulés' + (M.per.tout ? "" : " · " + esc(M.per.lab)) + (M.ex ? ' · <b class="jxs-ex">exemple inventé</b>' : "") + "</small></h4>";
  if (!C || C.attente) return '<div class="jx-bloc jx-graph jxc-g" data-jxb="g-roi">' + t + htmlCourbeAttente((C && C.attente) || "⏳ La course arrive…", true) + "</div>";
  const fx = undefined, id = "jxc-" + M.mode;   // Théo, 15/12/2026 : les noms ne sont plus des boutons (« ça sert à rien »), juste une légende compacte
  const o = Object.assign({ min0: true, roi: true, fmt: jxcPts, axe: v => String(v), fx, sansBond: true, rejouer: false, lecture: false, fmtLeg: v => String(v) }, C.o || {});   // Théo, 15/12/2026 : ni « Rejouer la course », ni la lecture d'un jour
  const svg = htmlCourbes(id, C.jours, C.S, o), gd = JX_GDATA[id], n = C.S[0].v.length;
  let det = "";
  { const k = Math.max(0, n - 8), L = C.S.slice().sort((a, b) => (b.v[k] || 0) - (a.v[k] || 0));   // Théo, 15/12/2026 : le grand bond et il y a 7 jours, collés aux noms, sans bouton
    const l1 = gd && gd.gb ? "⚡ Grand bond : <b>" + esc(gd.gb.nom) + "</b> +" + jxcPts(gd.gb.d) + " " + esc(gd.gb.quand.replace(/\.$/, "")) : "", l2 = n >= 8 && L[0] && L[0].v[k] ? "⏪ il y a 7 jours, <b>" + esc(L[0].nom) + "</b> menait (" + jxcPts(L[0].v[k]) + ")" : "";
    det = l1 || l2 ? '<p class="jxc-gb">' + [l1, l2].filter(Boolean).join(" · ") + "</p>" : ""; }
  return '<div class="jx-bloc jx-graph jxc-g" data-jxb="g-roi">' + t + svg + (C.apres || "") + det + "</div>";
}
function htmlJxcQbq(M) {
  const N = M.cl.map(x => x.nom), moi = M.moi, cel = JXC.cel.split("|"), ok = cel.length === 2 && N.indexOf(cel[0]) >= 0 && N.indexOf(cel[1]) >= 0;
  if (!M.G.length) return '<div class="jx-bloc jxc-qbq" data-jxb="jxc-qbq"><h4>⚔️ Qui bat qui</h4><p class="jx-vide">Les duels arrivent avec les premiers jeux classés.</p></div>';
  let g = '<span aria-hidden="true"></span>' + N.map(n => '<span class="jxc-h" aria-hidden="true">' + jxcAv(n) + "</span>").join("");
  N.forEach(a => { g += '<span class="jxc-h' + (a === moi ? " moi" : "") + '" aria-hidden="true">' + jxcAv(a) + "</span>";
    N.forEach(b => { if (a === b) { g += '<span class="jxc-c d" aria-hidden="true"></span>'; return; } const w = jxcBat(M, a, b), l = jxcBat(M, b, a), k = a + "|" + b;
      g += '<button type="button" class="jxc-c' + (w > l ? " g" : w < l ? " p" : "") + '" data-jxc-cel="' + esc(k) + '" aria-pressed="' + (ok && JXC.cel === k) + '" aria-label="' + esc(a + " devant " + b + " dans " + w + " jeu" + (w > 1 ? "x" : "") + ", derrière dans " + l) + '">' + w + "<small>–" + l + "</small></button>"; }); });
  let det = "";
  if (ok) { const [a, b] = cel, P = {}; M.cl.forEach(x => { P[x.nom] = x.pts; });
    const v1 = n => M.G.filter(x => x.pts[n] === 5).length;
    const R = [["🏆 Points", P[a] || 0, P[b] || 0, jxcPts], ["🥇 Jeux gagnés", v1(a), v1(b), String], ["🔁 Essais", M.ess[a] || 0, M.ess[b] || 0, v => jxFr(v)], ["⏱️ Temps de jeu", M.tps[a] || 0, M.tps[b] || 0, v => v ? jxDuree(v) : "–"]];
    if (!R[3][1] && !R[3][2]) R.pop();   // ⏱️ pas de temps de jeu mesuré : pas de ligne vide
    const sa = jxcBat(M, a, b), sb = jxcBat(M, b, a);   // Théo, 15/12/2026 : le score du duel = les jeux où chacun est devant l'autre (plus de « lignes gagnées »)
    const inverse = r => /Essais|Temps/.test(r[0]);   // 🔁⏱️ Théo, 15/12/2026 : essais et temps comptent à l'envers : la ligne est gagnée par celui qui en a eu besoin de MOINS (si les deux ont joué)
    const jeux = M.G.map(x => { const w = jxcDevant(x, a, b) ? a : jxcDevant(x, b, a) ? b : "";
      return '<span class="jxc-jj' + (w ? " w" : "") + '" style="--c:' + (w ? jxcCoul(w) : "var(--ink-3)") + '" title="' + esc(x.nom + " : " + (w || "égalité ou personne")) + '" role="img" aria-label="' + esc(x.nom + " : " + (w ? w + " devant" : "personne devant")) + '">' + x.ico + "</span>"; }).join("");
    det = '<div class="jxc-det jxc-duel" id="jxc-duel"><div class="jxc-face"><span class="jxc-j">' + jxcAv(a) + esc(a) + '</span><b class="jxc-sc">' + sa + " – " + sb + '<small>' + (sa + sb > 1 ? "jeux" : "jeu") + " devant l’autre</small></b>" + '<span class="jxc-j">' + jxcAv(b) + esc(b) + "</span></div>" +
      '<div class="jxc-lig">' + R.map(r => { const m = Math.max(1, r[1], r[2]), inv = inverse(r), g1 = inv ? r[1] > 0 && r[2] > 0 && r[1] < r[2] : r[1] > r[2], g2 = inv ? r[1] > 0 && r[2] > 0 && r[2] < r[1] : r[2] > r[1];
        return '<div class="jxc-lg"><div class="jxc-lab">' + r[0] + '</div><div class="jxc-row"><span class="jxc-vv' + (g1 ? " g" : "") + '">' + esc(r[3](r[1])) + '</span><span class="jxc-b ga" style="--c:' + jxcCoul(a) + '"><i class="' + (g1 ? "g" : "") + '" style="--s:' + (r[1] / m).toFixed(3) + '"></i></span>' +
          '<span class="jxc-b dr" style="--c:' + jxcCoul(b) + '"><i class="' + (g2 ? "g" : "") + '" style="--s:' + (r[2] / m).toFixed(3) + '"></i></span><span class="jxc-vv' + (g2 ? " g" : "") + '">' + esc(r[3](r[2])) + "</span></div></div>"; }).join("") + "</div>" +
      '<p class="jxc-note">Jeu par jeu (couleur = qui est devant) :</p><div class="jxc-jeux">' + jeux + "</div>" +
      '<button type="button" class="jxc-plus" data-jxc-cel="' + esc(JXC.cel) + '" aria-expanded="true">▴ Fermer le duel</button></div>'; }
  return '<div class="jx-bloc jxc-qbq" data-jxb="jxc-qbq"><h4>⚔️ Qui bat qui</h4><p class="jxc-note">Chaque case : jeux où la <b>ligne</b> est devant la <b>colonne</b> – derrière. <b class="jxc-vert">Vert</b> = devant le plus souvent. Touche une case pour le duel.</p>' +
    '<div class="jxc-grille" style="--n:' + N.length + '">' + g + "</div>" + det + "</div>";
}
function htmlJxcDuo(M) {
  const F = jxcForme(M.global), A = M.abattre || { L: [], miens: 0 }, r0 = A.L.find(x => x.p > 0) || A.L[0], mx = F ? Math.max(1, F[0].g) : 1;
  const forme = F && F[0].g > 0 ? "<em>" + esc(F[0].nom) + "</em> +" + jxcPts(F[0].g) : F ? "Personne" : "⏳";
  const rec = r0 && r0.p ? r0.g.ico + " <em>" + r0.p + " %</em>" : r0 ? r0.g.ico + " <em>à jouer</em>" : A.miens ? "👑 <em>tous à toi</em>" : "–";
  const recS = r0 ? (r0.p ? "du record de " + esc(r0.top) : "record de " + esc(r0.top) + ", pas encore tenté") + (A.miens ? " · tu en détiens " + A.miens : "") : A.miens ? "tous les records de la période" : "pas encore de record";
  let h = '<div class="jxc-duo" data-jxb="jxc-duo" data-jxp><button type="button" class="jx-bloc jxc-carte" data-jxb="jxc-fo" data-jxc-ouv="forme" aria-expanded="' + !!JXC.ouv.forme + '"><h4>🔥 La forme</h4><span class="jxc-gros">' + forme + "</span><small>le plus de points pris en 7 jours " + (JXC.ouv.forme ? "▴" : "▾") + "</small></button>" +
    '<button type="button" class="jx-bloc jxc-carte" data-jxb="jxc-ab" data-jxc-ouv="rec" aria-expanded="' + !!JXC.ouv.rec + '"><h4>🎯 À battre</h4><span class="jxc-gros">' + rec + "</span><small>" + recS + " " + (JXC.ouv.rec ? "▴" : "▾") + "</small></button>";
  if (JXC.ouv.forme) h += '<div class="jx-bloc jxc-plein" data-jxb="jxc-fod"><h4>🔥 Points pris ces 7 derniers jours</h4>' + (F ? '<ul class="jxc-liste">' + F.map(f => '<li style="--c:' + jxcCoul(f.nom) + '">' + jxcAv(f.nom) + '<span class="jxc-nj">' + esc(f.nom) + '</span><span class="jxc-b2"><i style="--s:' + (Math.max(0, f.g) / mx).toFixed(3) + '"></i></span><b>' + (f.g > 0 ? "+" : "") + f.g + "</b></li>").join("") + "</ul>" : '<p class="jx-vide">⏳ La forme arrive avec la course jour par jour.</p>') + "</div>";
  if (JXC.ouv.rec) h += '<div class="jx-bloc jxc-plein" data-jxb="jxc-abd"><h4>🎯 Les records à battre, du plus proche</h4>' + (A.L.length ? '<ul class="jxc-liste">' + A.L.slice(0, 6).map(r => '<li style="--c:' + jxcCoul(r.top) + '"><span class="jxc-i" aria-hidden="true">' + r.g.ico + '</span><span class="jxc-nj"><b>' + esc(r.top) + "</b> · " + esc(r.g.nom) + " <small>" + esc(r.txt || "") + '</small></span><b>' + (r.p ? r.p + " %" : "–") + "</b></li>").join("") +
    (A.L.length > 6 ? '<li class="jxc-reste"><span></span><span class="jxc-nj">… et ' + (A.L.length - 6) + " autre" + (A.L.length > 7 ? "s" : "") + ", plus loin</span><span></span></li>" : "") + "</ul>" : '<p class="jx-vide">' + (A.miens ? "👑 Tous les records de la période sont à toi." : "Pas encore de record à battre.") + "</p>") + "</div>";   // ✂️ Théo, 16/12/2026 : plus de légende « % = ton record comparé au sien… » (📖 Règles)
  return h + "</div>";
}
/** 🔁⏱️ la phrase de l'acharnement (Théo, 15/12/2026 : « un truc qualitatif ») : le plus gros joueur comparé à la moyenne de ceux qui ont joué */
function jxcAchPhrase(M, N) {
  const par = M.tps, t = N.filter(n => (par[n] || 0) > 0), e = N.filter(n => (M.ess[n] || 0) > 0), mots = ["", "", "deux", "trois", "quatre", "cinq"];
  const L = t.length ? t : e, v = n => t.length ? par[n] || 0 : M.ess[n] || 0, f = x => t.length ? jxDuree(x) : jxFr(x) + " essai" + (x > 1 ? "s" : "");
  if (!L.length) return "Personne n'a encore joué sur cette période.";
  const top = L.slice().sort((a, b) => v(b) - v(a))[0], moy = L.reduce((s, n) => s + v(n), 0) / L.length, r = moy ? v(top) / moy : 1;
  const debut = "<em>" + esc(top) + "</em> " + (t.length ? "a joué " : "a fait ") + f(v(top));
  if (L.length < 2) return debut + ", seul à avoir joué pour l'instant.";
  if (r >= 1.9) { const k = Math.round(r); return debut + ", " + (mots[k] ? mots[k] + " fois" : k + " fois") + " plus que la moyenne."; }
  if (r >= 1.25) return debut + ", bien plus que la moyenne (" + f(Math.round(moy)) + ").";
  return debut + ", à peine plus que les autres : ça se joue au coude-à-coude.";
}
/** 🔁⏱️ L'acharnement : essais et temps de jeu de chacun sur la période ; déplié = jeu par jeu (qui mène, essais et temps, un tiroir par jeu) */
function htmlJxcMenent(M) {
  const N = M.cl.map(x => x.nom), ess = n => M.ess[n] || 0, tps = n => M.tps[n] || 0, mE = Math.max(0, ...N.map(ess)), mT = Math.max(0, ...N.map(tps));
  const L = N.slice().sort((a, b) => tps(b) - tps(a) || ess(b) - ess(a) || a.localeCompare(b)), o = !!JXC.ouv.menent;
  const lis = L.map(n => '<li class="' + (n === M.moi ? "moi" : "") + (ess(n) || tps(n) ? "" : " rien") + '" style="--c:' + jxcCoul(n) + '">' + jxcAv(n) +
    '<span class="jxc-achn"><span class="jxc-nj">' + esc(n) + (n === M.moi ? '<span class="sr"> (toi)</span>' : "") + (mE && ess(n) === mE ? ' <span class="jx-feu" title="le plus d\'essais" aria-label="le plus d\'essais">🔥</span>' : "") + "</span>" +
    '<span class="jxc-achb" aria-hidden="true"><span class="jxc-b2"><i style="--s:' + (mE ? ess(n) / mE : 0).toFixed(3) + '"></i></span><span class="jxc-b2 t"><i style="--s:' + (mT ? tps(n) / mT : 0).toFixed(3) + '"></i></span></span></span>' +
    '<span class="jxc-achv">🔁 ' + jxFr(ess(n)) + "<br>⏱️ " + (tps(n) ? (M.est && M.est[n] ? "≈ " : "") + jxDuree(tps(n)) : "–") + "</span></li>").join("");
  return '<div class="jx-bloc jx-menent jxc-menent jxc-ach" data-jxb="menent"><h4>🔁⏱️ L\'acharnement <small>essais et temps de jeu' + (M.per.tout ? "" : " · " + esc(M.per.lab)) + "</small></h4>" +
    '<p class="jxc-achp">' + jxcAchPhrase(M, N) + '</p><ul class="jxc-liste jxc-achl">' + lis + "</ul>" +
    // ✂️ Théo, 16/12/2026 : plus de légende « Barre du haut : 🔁 essais · du bas : ⏱️ temps de jeu… » (les chiffres 🔁 / ⏱️ sont au bout de chaque ligne ; 📖 Règles)
    '<button type="button" class="jxc-plus" data-jxc-ouv="menent" aria-expanded="' + o + '">' + (o ? "▴ Replier le détail par jeu" : "▾ Jeu par jeu : qui mène, essais et temps") + "</button>" +
    (o ? '<div class="jx-adet">' + (M.menent || '<p class="jx-vide">Pas encore de jeu classé.</p>') + "</div>" : "") + "</div>";
}
/** 🏆 tout l'écran d'une période (Noël ou 2027) */
function htmlJxcEcran(M) {
  const cle = M.mode + "|" + M.per.k, anim = !M.attente && !JXC.vu[cle];
  /* ✨ l'animation (barres qui poussent, courbes qui se tracent) : une fois par période. La classe va sur le CONTENEUR, juste après le dessin
     (avant l'affichage), jamais dans le HTML : sinon le dessin suivant (sans elle) remplacerait tout l'écran (focus perdu, page qui saute). */
  if (anim) { JXC.vu[cle] = true; queueMicrotask(() => { document.querySelectorAll('.jxc[data-jxb="jxc-' + M.mode + '"]').forEach(e => { const z = e.parentElement; if (!z) return;
    z.classList.add("jxc-anim"); clearTimeout(z._jxcA); z._jxcA = setTimeout(() => z.classList.remove("jxc-anim"), 1600); }); }); }
  const tete = '<div class="jx-sh jxc-tete" data-jxb="tete"><b>' + M.titre + "</b><small>" + esc(M.sous) + "</small></div>";
  if (M.attente) return tete + (M.pers.length > 1 ? htmlJxcPeriodes(M) : "") + '<p class="jx-vide" data-jxb="att">' + esc(M.attente) + "</p>";
  return '<div class="jxc" data-jxb="jxc-' + M.mode + '" data-jxp>' + tete + htmlJxcPeriodes(M) + (M.mode === "2027" && !M.per.tout && typeof htmlPjxTableau === "function" && htmlPjxTableau(M) || htmlJxcClassement(M)) + htmlJxcCourse(M) + htmlJxcQbq(M) + htmlJxcDuo(M) + htmlJxcMenent(M) + "</div>";
}
/** 📦 Noël 2026 rangé (Théo, 28/12/2026) : le classement final, le vote et le calendrier, repliés ; en 2027, la puce « 🎄 Noël 2026 » prend le relais */
function htmlNoelRange() {
  return jxTete("📦 Noël 2026", "rangé ici, tout est gardé") + htmlNoelArchive() + htmlVoteNoelArchive() +
    (aventPeriode() ? '<button type="button" class="jx-lien" data-av-rouvrir><span>🎄 <b>Revoir le calendrier de l\'Avent</b><small>tes cases ouvertes, jusqu\'au 31 décembre</small></span><i aria-hidden="true">›</i></button>' : "");
}
/** le contenu du sous-onglet 🏆 Classement (appelé par htmlJeuxOnglet, js/18-jeux.js), avant les annonces et 📜 Mois passés */
function htmlClassementOnglet() {
  // 🎄 en 2027, TOUT Noël 2026 au même endroit (Théo, 26/12/2026) : le vote du jeu de Noël préféré est rangé dans « 🎄 Noël 2026 », avec les mini-jeux ; plus rien dans « 🎮 Saison 2027 »
  const s27 = typeof jxsSaison === "function" && jxsSaison() && typeof jxsVisible === "function" && jxsVisible(), voteN = bas => typeof htmlVoteNoelStats === "function" ? htmlVoteNoelStats(bas) : "";
  const range = !s27 && aventRange();
  const haut = (s27 || range ? "" : voteN()) + (typeof htmlAwardsStats === "function" ? htmlAwardsStats() : "") + (typeof htmlVoteAventStats === "function" ? htmlVoteAventStats() : "") + (typeof htmlVoteMiStats === "function" ? htmlVoteMiStats() : "");
  const bas = (s27 || range ? "" : voteN(true)) + (typeof htmlVoteAventStats === "function" ? htmlVoteAventStats(true) : "") + (typeof htmlVoteMiStats === "function" ? htmlVoteMiStats(true) : "");
  // 🛠️ décembre, admin : l'aperçu de 2027 (exemple inventé) ou Noël 2026
  const ap = typeof jxsSaison === "function" && !jxsSaison() && typeof jxsVisible === "function" && jxsVisible() ? '<div class="chips jx27-vues" data-jxb="jx27-vues" role="group" aria-label="Quel classement">' + [["noel", "🎄 Noël 2026"], ["2027", "🎮 2027 · aperçu"]].map(v =>
    '<button type="button" class="chip" data-jx27-vue="' + v[0] + '" aria-pressed="' + (JX27.vue === v[0]) + '">' + v[1] + "</button>").join("") + "</div>" : "";
  // 🎄 en 2027 (Théo, 15/12/2026 : « tu peux laisser Noël, pas besoin de l'archiver ») : « 🎮 Saison 2027 » (par défaut) ou « 🎄 Noël 2026 », pour tout le monde
  const n26 = !ap && typeof jxsSaison === "function" && jxsSaison() && typeof jxsVisible === "function" && jxsVisible() ? '<div class="chips jxc-n26" data-jxb="jx27-n26" role="group" aria-label="Quel classement">' + [["0", "🎮 Saison 2027"], ["1", "🎄 Noël 2026"]].map(v =>
    '<button type="button" class="chip" data-jx27-n26="' + v[0] + '" aria-pressed="' + (!!JX27.n26 === (v[0] === "1")) + '">' + v[1] + "</button>").join("") + "</div>" : "";
  if (range && !jxcEn2027()) return haut + ap + '<p class="jx-vide" data-jxb="noel-range">🎮 Le classement des jeux de 2027 commence le 1<sup>er</sup> janvier.</p>' + htmlNoelRange() + bas;
  let M; try { M = jxcEn2027() ? jxcModele27() : jxcModeleNoel(); } catch (e) { return haut + ap + n26 + '<p class="jx-vide" data-jxb="err">Le classement n\'a pas pu s\'afficher.</p>' + bas; }
  setTimeout(jxcCadrer, 0);
  return haut + ap + n26 + htmlJxcEcran(M) + (s27 && JX27.n26 ? voteN() + voteN(true) : "") + bas;   // v24.84 (Théo, 01/01/2027) : 🎄 Noël 2026 : le classement d'abord, le vote du jeu préféré à la fin
}
/** le sélecteur défile de côté : la période choisie toujours visible (« 🗓️ Saison », au bout de la ligne, par défaut) */
function jxcCadrer() {
  try { document.querySelectorAll("#v-trophees .jxc-per").forEach(r => { const b = r.querySelector('[aria-pressed="true"]'); if (!b) return;
    const g = b.offsetLeft - r.offsetLeft, d = g + b.offsetWidth - r.clientWidth; if (g < r.scrollLeft) r.scrollLeft = Math.max(0, g - 8); else if (d > r.scrollLeft) r.scrollLeft = d + 8; }); } catch (e) { /* jamais bloquant */ }
}
/** 📜 dans Mois passés (2027) : Noël 2026 sous la même forme (toute la période) */
function htmlJxcNoelArchive() { try { return htmlJxcEcran(jxcModeleNoel()); } catch (e) { return ""; } }
/** les touchers (appelé par jxsClic, js/20-saison-jeux.js) : → le sélecteur à garder sous le doigt, ou null */
function jxcClic(b) {
  const d = b.dataset;
  if (d.jxcP) { if (/^(s\d+|tout)$/.test(d.jxcP)) JXC.pn = d.jxcP; else JXC.p27 = d.jxcP; JXC.cel = ""; return '[data-jxc-p="' + d.jxcP + '"]'; }
  if (d.jxcFx) { JXC.fx = JXC.fx === d.jxcFx ? "" : d.jxcFx; return '[data-jxc-fx="' + d.jxcFx + '"]'; }
  if (d.jxcCel) { JXC.cel = JXC.cel === d.jxcCel ? "" : d.jxcCel; return JXC.cel ? '[data-jxc-cel="' + d.jxcCel + '"]' : ".jxc-grille [data-jxc-cel]"; }
  if (d.jxcOuv) { JXC.ouv[d.jxcOuv] = !JXC.ouv[d.jxcOuv]; return '[data-jxc-ouv="' + d.jxcOuv + '"]'; }
  return null;
}

/** Théo, 16/12/2026 · 🎨 l'habillage du classement des jeux change chaque mois avec l'univers du mois en cours (bande décorée + couleur + emoji ; la Bourse garde son vibreur).
    Seulement le mois d'aujourd'hui (déjà ouvert) : jamais l'univers d'un mois à venir. */
function jxcUnivers() {
  try { if (typeof circuitDe !== "function" || typeof GPS === "undefined") return null;
    const d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1, c = circuitDe(k), g = GPS[c];
    return g ? { k: c, drap: g.drap } : null; } catch (e) { return null; }
}
