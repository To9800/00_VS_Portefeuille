/* ============================================================
   Versus · 🏁 BOURSE / 🎮 JEUX : l'interrupteur en haut du Podium (MAQUETTE, 03/12/2026, validée sur le principe par Théo)
   - 🏁 Bourse = le Podium d'aujourd'hui (Course, Stand, Écurie ; Trophées en 2027), sans les mini-jeux empilés sur la page Course ;
   - 🎮 Jeux   = tout ce qui est jeu : l'entrée du calendrier de l'Avent, la carte du mini-jeu du mois, le petit jeu de la semaine,
                 un raccourci vers la chasse au trésor (qui reste sur la piste), puis 📊 les stats des jeux de Noël ;
   - pastille sur « 🎮 Jeux » quand quelque chose attend (case du jour, petit jeu pas joué, geste du mini-jeu du jour) ;
   - le dernier choix est gardé sur l'appareil (versus.podMode).
   📊 Stats calculées EN DIRECT à partir de ce que le serveur envoie déjà pour l'Avent (op « etat » : classements { jeu: [{ nom, score, essais }] }),
   jamais un montant ni une donnée de bourse. Champs facultatifs que le serveur n'envoie PAS encore (affichés seulement s'ils arrivent) :
   classements[jeu][i].depuis (heure du record), .premier (1er score), heures { nom: { tot, totJeu, tard, tardJeu } }, series { nom: n },
   groupe { attrapes: { jeu: n } }.
   👑 UN SEUL roi, AUX POINTS (5·3·2·1 par jeu, à égalité ⭐ puis 2es, 3es, 4es ; courseRoiAvent(true), js/10-avent.js) : le bloc vert « course au roi » du calendrier
      disparaît pour l’admin, sa ligne mène ici. Le serveur (Avent.js, vsAventRoi_) attribue encore le roi aux ⭐ : à passer aux points au déploiement général.
   🏆 Records : une ligne par jeu (ma médaille à droite), dépliée au toucher ; le jeu du jour déplié d’office.
   🔒 UN SEUL DRAPEAU : JX_ADMIN_SEUL. Tant qu'il vaut true, seul l'admin (mode admin allumé, hors « vue joueur ») voit tout ça ;
   pour un joueur, rien ne change (aucune classe, aucun bloc, aucun écouteur actif). Pour l'ouvrir à tous : JX_ADMIN_SEUL = false.
   Test : outils-tests/tjeux-onglet.js
   ============================================================ */
const JX_ADMIN_SEUL = true;
/** 🥉 Bien joué / 🥈 Très bien / 🥇 Légende, jeu par jeu : LA table à réajuster (Théo, mi-décembre, sur les vrais scores).
 *  M = médiane de 15 parties du robot « moyen » d'outils-tests/tavent-faisable.js (réaction 0,5 s, imprécision ~10 px) sur le vrai parcours (03/12/2026).
 *  Jeux à score : 🥉 ≈ M/2, 🥈 ≈ M, 🥇 ≈ 1,5 × M. Jeux à temps (plus petit = mieux) : 🥉 ≈ 1,5 × M, 🥈 ≈ M, 🥇 ≈ M/1,5. Arrondis à un nombre rond. */
const PALIERS_NOEL = {
  cadeaux: [85, 175, 260],      // M = 173
  renne: [15, 30, 45],          // M = 30
  pile: [8, 16, 24],            // M = 16
  boules: [40, 80, 120],        // M = 81
  memory: [14, 9.5, 6],         // M = 9,3 s (temps)
  cheminees: [25, 50, 80],      // M = 52
  flocons: [75, 150, 220],      // M = 148
  chaussettes: [35, 65, 100],   // M = 65
  bonshommes: [9.5, 6, 4],      // M = 6,2 s (temps)
  guirlande: [3, 6, 9],         // M = 6 (modèle de mémoire, voir le rapport)
  livraison: [20, 35, 55],      // M = 37
  biscuits: [30, 60, 90],       // M = 61
  rennes: [2, 4, 5],            // M = 4 sur 5 (🥇 = sans faute)
  luge: [750, 1450, 2200],      // M = 1 456 m
  gobelets: [2, 4, 6],          // M = 4
  feux: [700, 450, 300]         // M = 458 ms (temps)
};
const JX_PALIERS = [["🥉", "Bien joué"], ["🥈", "Très bien"], ["🥇", "Légende"]];


/** l'interrupteur est-il là ? (le seul endroit qui décide) */
function jxActif() {
  try {
    if (typeof D === "undefined" || !D || !saisonVisible()) return false;
    if (JX_ADMIN_SEUL && !(roleAdminServeur() && !vueJoueur())) return false;   // 03/12 (Théo) : l'admin la voit même mode admin éteint ; jamais un joueur
    return true;
  } catch (e) { return false; }
}
function jxMode() { try { return stock.get("versus.podMode") === "jeux" ? "jeux" : "bourse"; } catch (e) { return "bourse"; } }
function jxChoisir(m) { try { stock.set("versus.podMode", m); } catch (e) { } }

/* ---------- ce qui attend sur « 🎮 Jeux » ---------- */
function jxSemaineAFaire() {
  try { if (typeof semVisible !== "function" || !semVisible()) return false; const R = semRecords();
    return semSemaines().some(S => S.jeu && semEtatDe(S) === "ouvert" && typeof R[S.cle] !== "number"); } catch (e) { return false; }
}
function jxAFaire() {
  try { return (typeof aventCaseAttend === "function" && aventCaseAttend()) || jxSemaineAFaire() || (typeof mjAFaire === "function" && mjAFaire()); } catch (e) { return false; }
}
function htmlSwitchJeux() {
  const m = jxMode(), b = (id, lib, aria) => '<button type="button" data-jx="' + id + '" aria-pressed="' + (m === id) + '" aria-label="' + aria + '">' + lib + "</button>";
  return '<div class="jx-switch" role="group" aria-label="Bourse ou jeux">' + b("bourse", "🏁 Bourse", "Bourse : la course, le stand et l'écurie") +
    b("jeux", '🎮 Jeux<i class="jx-pas" aria-hidden="true"' + (jxAFaire() ? "" : " hidden") + "></i>", "Jeux : calendrier, mini-jeux et stats") + "</div>";
}
function jxMajPastille() {
  try { const p = document.querySelector("#v-trophees .jx-switch .jx-pas"); if (!p) return; const a = jxAFaire(); if (p.hidden === a) p.hidden = !a;
    const b = p.parentNode; if (b) b.setAttribute("aria-label", "Jeux : calendrier, mini-jeux et stats" + (a ? " (quelque chose à faire)" : "")); } catch (e) { }
}

/* ---------- la page « 🎮 Jeux » ---------- */
function jxTresorVisible() { try { return typeof TRESORS !== "undefined" && !!TRESORS && typeof tresorsOuverts === "function" && tresorsOuverts(); } catch (e) { return false; } }
function htmlPageJeux() {
  return '<div class="jx-mj"></div><div class="jx-page">' +
    (jxTresorVisible() ? '<button type="button" class="jx-tresor" data-jx-tresor><span>🗝️ <b>La chasse au trésor du mois</b><small>elle se joue sur la piste, dans 🏁 Bourse › Course</small></span><i aria-hidden="true">›</i></button>' : "") +
    '<section class="jx-stats" aria-label="Les stats des jeux de Noël">' + htmlStatsNoel() + "</section></div>";
}
/** la carte du mini-jeu du mois (2027) : la même que sur la page Course ; rien s'il n'y en a pas ce mois-ci */
function jxPoserMJ() {
  try {
    const z = document.querySelector("#v-trophees .jx-mj"); if (!z) return;
    const C = typeof MJ !== "undefined" && MJ && MJ.courant, P = C && typeof MJ_PEINTRES !== "undefined" && MJ_PEINTRES[C.type];
    if (!C || !P || mjMoisNum() !== C.mois) { z.querySelectorAll(".mj-carte").forEach(x => x.remove()); return; }
    if (z.querySelector(".mj-carte")) return;
    z.insertAdjacentHTML("afterbegin", P.carte(C, C.etat, {})); brancherCarteMJ(z.firstElementChild, C, null);
  } catch (e) { /* jamais bloquant */ }
}

/* ---------- 📊 les stats des jeux de Noël ---------- */
function jxNom() { try { return moiVrai() || ""; } catch (e) { return ""; } }
/** les jeux à score dont la case est passée (secret : un jeu à venir reste caché) */
function jxJeuxVus() {
  try { const jd = aventFige() ? 24 : aventJourDec(), caseDe = jeu => +Object.keys(CASES_AVENT).find(n => CASES_AVENT[n].jeu === jeu);
    return AV_JEUX_CLASSES.filter(jeu => caseDe(jeu) <= jd); } catch (e) { return []; }
}
function jxMedaille(jeu, score) {
  const P = PALIERS_NOEL[jeu], J = JEUX_AVENT[jeu]; if (!P || !J || typeof score !== "number") return -1;
  let k = -1; P.forEach((v, i) => { if (J.bas ? score <= v : score >= v) k = i; }); return k;
}
/** 👑 LE roi de Noël (un seul classement, 03/12 Théo) : 5·3·2·1 par jeu (1er à 4e), puis le plus de ⭐, puis de 2es, 3es, 4es places.
 *  Calculé par la MÊME fonction que la course au roi (courseRoiAvent, js/10-avent.js) : mêmes jeux comptés (cases ouvertes le jour même). */
function jxRoiPoints() { return courseRoiAvent(true); }
/** 🏆 records : les jeux dépliés à la main (jeu → true/false) ; sinon seul le jeu du jour est déplié */
const JX_REC = {};
function jxJeuDuJour() { try { const c = CASES_AVENT[aventJour()]; return c && c.type === "jeu" ? c.jeu : ""; } catch (e) { return ""; } }
function jxRecOuvert(jeu) { return typeof JX_REC[jeu] === "boolean" ? JX_REC[jeu] : jeu === jxJeuDuJour(); }
/** la ligne « 👑 Roi de Noël : tu es 3e · voir » du calendrier : la page Jeux, puis le classement du roi */
function jxAllerRoi() {
  try { if (jxMode() !== "jeux") { jxChoisir("jeux"); rendreTrophees(); }
    const r = document.querySelector("#v-trophees .jx-roi"); if (!r) return;
    r.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); const h = r.querySelector("h4"); if (h) h.focus({ preventScroll: true }); } catch (e) { /* jamais bloquant */ }
}
/** « 3 déc. à 21 h 14 » (heure de Paris envoyée par le serveur, « aaaa-mm-jj hh:mm[:ss] ») */
function jxQuand(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(String(s || "")); if (!m) return "";
  return +m[3] + " déc. à " + +m[4] + " h " + m[5];
}
function jxProgression(J, x) {
  if (!x || typeof x.premier !== "number" || !isFinite(x.premier) || !x.premier || x.premier === x.score) return null;
  const p = J.bas ? (x.premier - x.score) / x.premier : (x.score - x.premier) / x.premier; return p > 0 ? p : null;
}
function jxPct(p) { return "+" + Math.round(p * 100) + "\u00a0%"; }
function jxSerieMoi() {
  try { const l = aventOuvertes().slice().sort((a, b) => a - b); let best = 0, cur = 0, prev = -9;
    l.forEach(n => { cur = n === prev + 1 ? cur + 1 : 1; prev = n; best = Math.max(best, cur); }); return best; } catch (e) { return 0; }
}
function htmlStatsNoel() {
  const S = typeof AVENT_SRV !== "undefined" ? AVENT_SRV : null, jeux = jxJeuxVus(), moi = jxNom();
  const tete = '<div class="jx-sh"><b>📊 Les stats des jeux de Noël</b><small>en direct · seulement des scores de jeu</small></div>';
  if (!S) return tete + '<p class="jx-vide">⏳ Les scores de la bande arrivent…</p>';
  if (!jeux.length) return tete + '<p class="jx-vide">Les stats arrivent avec le premier jeu du calendrier.</p>';
  const C = {}; jeux.forEach(j => { const brut = S.classements && Array.isArray(S.classements[j]) ? S.classements[j] : [];   // + les champs facultatifs du serveur (depuis, premier)
    C[j] = classementJeuAvent(j).map(x => { const b = brut.find(z => z && z.nom === x.nom && Number(z.score) === x.score) || {};
      return Object.assign({}, x, typeof b.depuis === "string" ? { depuis: b.depuis } : {}, isFinite(Number(b.premier)) && b.premier !== null && b.premier !== undefined ? { premier: Number(b.premier) } : {}); }); });
  const joues = jeux.filter(j => C[j].length);
  // 👑 le roi aux points
  const R = jxRoiPoints(), MED = ["🥇", "🥈", "🥉"], fige = aventFige(), ri = R.findIndex(x => x.nom === moi);
  const roiF = fige ? aventRoiNoel() || (R[0] && R[0].pts ? R[0].nom : null) : null;
  const roi = '<div class="jx-bloc jx-roi"><h4 tabindex="-1">👑 Le roi des jeux de Noël <small>aux points · ' + (fige ? "résultat final" : "en direct, figé le 24 décembre à 23 h 59") + '</small></h4><ol class="jx-l">' +
    R.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (x.jeux ? "" : " zero") + '"><span class="jx-p">' + (x.jeux ? MED[k] || k + 1 + "e" : "–") + '</span><span class="jx-n">' + esc(x.nom) + (x.nom === moi ? " <small>(toi)</small>" : "") + (roiF && x.nom === roiF ? " 👑" : "") +
      '</span><b class="jx-v">' + x.pts + " pts</b><small class=\"jx-e\">" + (x.or ? "⭐ " + x.or : "") + "</small></li>").join("") + "</ol>" +
    (ri >= 0 && R[ri].jeux ? '<p class="jx-rang">' + (fige ? "Ton rang final" : "Ton rang") + " : <b>" + (ri ? ri + 1 + "e" : "1er") + "</b> sur " + R.length + " · " + R[ri].pts + " pts" + "</p>" : "") +
    '<small class="jx-note">Par jeu : 1er 5 pts · 2e 3 · 3e 2 · 4e 1. À égalité : le plus de ⭐, puis de 2es, de 3es, de 4es places. Seuls les jeux des cases ouvertes le jour même comptent. Les ⭐ (une par 1re place) restent le trophée de vitrine.</small>' +
    '<small class="jx-note">' + esc(fige ? (roiF ? "🎅 " + roiF + " gagne pour toujours : plaque Roi de Noël 2026, couronne de houx, la livrée « Roi de Noël »" : "") : AV_ROI) + "</small>" +
    '<button type="button" class="jx-detail" data-jx-detail>Qui mène chaque jeu <span aria-hidden="true">›</span></button></div>';
  // 🎁 le compteur du groupe
  const parties = joues.reduce((s, j) => s + C[j].reduce((t, x) => t + (x.essais || 0), 0), 0), G = S.groupe && S.groupe.attrapes;
  const att = G ? joues.filter(j => !JEUX_AVENT[j].bas && Number(G[j]) > 0).map(j => '<span class="jx-chip">' + JEUX_AVENT[j].ico + " <b>" + Number(G[j]).toLocaleString("fr-FR") + "</b> " + esc(JEUX_AVENT[j].unite) + "</span>").join("") : "";
  const groupe = '<div class="jx-bloc jx-groupe"><h4>🎁 La bande, tous ensemble</h4><p class="jx-gros"><b>' + parties.toLocaleString("fr-FR") + "</b> partie" + (parties > 1 ? "s" : "") + " jouée" + (parties > 1 ? "s" : "") + "</p>" +
    (att ? '<div class="jx-chips">' + att + "</div>" : "") + "</div>";
  // tuiles : ✋ acharné, 🔥 série, 🌅 lève-tôt, 🌙 noctambule, 📈 progression
  const tuiles = [];
  { let a = null; joues.forEach(j => C[j].forEach(x => { if (x.essais && (!a || x.essais > a.n)) a = { n: x.essais, nom: x.nom, jeu: j }; }));
    if (a) tuiles.push(["✋", "L'acharné", esc(a.nom), a.n + " essais · " + JEUX_AVENT[a.jeu].ico + " " + esc(JEUX_AVENT[a.jeu].nom)]); }
  { const se = S.series && typeof S.series === "object" ? Object.keys(S.series).map(n => ({ nom: n, n: Math.floor(Number(S.series[n])) || 0 })).sort((a, b) => b.n - a.n)[0] : null;
    if (se && se.n) tuiles.push(["🔥", "La série", esc(se.nom), se.n + " jour" + (se.n > 1 ? "s" : "") + " d'affilée, case ouverte"]);
    else { const m = jxSerieMoi(); if (m) tuiles.push(["🔥", "Ta série", m + " jour" + (m > 1 ? "s" : ""), "d'affilée, case ouverte le jour même"]); } }
  { const H = S.heures && typeof S.heures === "object" ? S.heures : null, hm = h => { const m = /^(\d\d):(\d\d)/.exec(h || ""); return m ? ((+m[1] + 20) % 24) * 60 + +m[2] : null; };   // journée de 4 h à 4 h
    if (H) { let tot = null, tard = null;
      Object.keys(H).forEach(n => { const o = H[n] || {}, a = hm(o.tot), b = hm(o.tard); if (a !== null && (!tot || a < tot.v)) tot = { v: a, nom: n, h: o.tot, jeu: o.totJeu }; if (b !== null && (!tard || b > tard.v)) tard = { v: b, nom: n, h: o.tard, jeu: o.tardJeu }; });
      const h = x => x.h.slice(0, 5).replace(":", " h ") + (JEUX_AVENT[x.jeu] ? " · " + JEUX_AVENT[x.jeu].ico : "");
      if (tot) tuiles.push(["🌅", "Lève-tôt", esc(tot.nom), esc(h(tot))]); if (tard) tuiles.push(["🌙", "Noctambule", esc(tard.nom), esc(h(tard))]); } }
  { let p = null; joues.forEach(j => C[j].forEach(x => { const v = jxProgression(JEUX_AVENT[j], x); if (v && (!p || v > p.v)) p = { v, nom: x.nom, jeu: j }; }));
    if (p) tuiles.push(["📈", "La plus belle progression", esc(p.nom), jxPct(p.v) + " · " + JEUX_AVENT[p.jeu].ico + " " + esc(JEUX_AVENT[p.jeu].nom)]); }
  const grille = tuiles.length ? '<div class="jx-tuiles">' + tuiles.map(t => '<div class="jx-t"><span class="jx-ti" aria-hidden="true">' + t[0] + '</span><small>' + t[1] + "</small><b>" + t[2] + "</b><small>" + t[3] + "</small></div>").join("") + "</div>" : "";
  // 🎯 toi face au 1er, jeu par jeu
  const ecarts = moi ? joues.map(j => { const J = JEUX_AVENT[j], l = C[j], i = l.findIndex(x => x.nom === moi), f = v => esc(avFmt(J, Math.abs(v)));
    const txt = i < 0 ? "pas encore joué" : i === 0 ? (l.length > 1 ? "👑 1er, " + f(l[0].score - l[1].score) + " d'avance" : "👑 1er (seul classé)")
      : "à <b>" + f(l[i].score - l[0].score) + "</b> de " + esc(l[0].nom) + " (" + (i + 1) + "e)";
    return '<li><span>' + J.ico + " " + esc(J.nom) + "</span><small>" + txt + "</small></li>"; }).join("") : "";
  const face = ecarts ? '<div class="jx-bloc"><h4>🎯 Toi face au 1er</h4><ul class="jx-ec">' + ecarts + "</ul></div>" : "";
  // 🏆 records et paliers
  const recs = joues.map(j => htmlRecordJeu(j, C[j], moi)).join("");
  return tete + roi + groupe + grille + face + '<div class="jx-bloc jx-recs"><h4>🏆 Records et paliers <small>touche un jeu pour le détail</small></h4>' + recs +
    '<small class="jx-note">Ta médaille à droite. 🥉 Bien joué · 🥈 Très bien · 🥇 Légende : des paliers atteignables, revus mi-décembre sur vos vrais scores.</small></div>';
}
/** 🏆 un jeu = une ligne compacte (icône, nom, 🏆 qui et combien, MA médaille) ; un toucher la déplie : depuis / progression, les 3 paliers, la médaille de chacun */
function htmlRecordJeu(jeu, l, moi) {
  const J = JEUX_AVENT[jeu], P = PALIERS_NOEL[jeu], r = l[0], prog = jxProgression(J, r), quand = jxQuand(r.depuis), ouv = jxRecOuvert(jeu);
  const mm = moi ? jxMedaille(jeu, (l.find(x => x.nom === moi) || {}).score) : -1, maMed = mm >= 0 ? JX_PALIERS[mm][0] : "—";
  const ariaMed = mm >= 0 ? "ta médaille : " + JX_PALIERS[mm][1] : "pas encore de médaille";
  const ligne = '<button type="button" class="jx-rl" data-jx-rec="' + esc(jeu) + '" aria-expanded="' + ouv + '" aria-controls="jx-rd-' + esc(jeu) + '" aria-label="' + esc(J.nom + " : record de " + r.nom + ", " + avFmt(J, r.score) + " ; " + ariaMed + (ouv ? " (replier)" : " (voir le détail)")) + '">' +
    '<span class="jx-ri" aria-hidden="true">' + J.ico + '</span><span class="jx-rt"><span class="jx-rn">' + esc(J.nom) + '</span><small>🏆 ' + esc(r.nom) + " · " + esc(avFmt(J, r.score)) + "</small></span>" +
    '<span class="jx-rm' + (mm >= 0 ? "" : " vide") + '" aria-hidden="true">' + maMed + '</span><span class="jx-rf" aria-hidden="true">' + (ouv ? "▴" : "▾") + "</span></button>";
  if (!ouv) return '<div class="jx-rec">' + ligne + "</div>";
  const pal = P ? '<div class="jx-pal" role="list">' + P.map((v, i) => '<span role="listitem" class="jx-pi' + (mm >= i ? " eu" : "") + '">' + JX_PALIERS[i][0] + " " + JX_PALIERS[i][1] + "<b>" + esc(avFmt(J, v)) + "</b></span>").join("") + "</div>" : "";
  const qui = P ? '<div class="jx-qui">' + l.map(x => { const k = jxMedaille(jeu, x.score); return '<span class="jx-chip' + (x.nom === moi ? " moi" : "") + '">' + esc(x.nom) + " " + (k >= 0 ? JX_PALIERS[k][0] : "·") + "</span>"; }).join("") + "</div>" : "";
  return '<div class="jx-rec ouvert">' + ligne + '<div class="jx-rdet" id="jx-rd-' + esc(jeu) + '">' +
    ((quand || prog) ? '<small class="jx-rd">' + (quand ? "depuis le " + quand : "") + (quand && prog ? " · " : "") + (prog ? "📈 " + esc(avFmt(J, r.premier)) + " → " + esc(avFmt(J, r.score)) + " (" + jxPct(prog) + ")" : "") + "</small>" : "") +
    pal + qui + "</div></div>";
}

/* ---------- branchements : par-dessus le Podium (rien ne change si jxActif() est faux) ---------- */
function jxRanger() {
  const v = document.querySelector("#v-trophees"); if (!v) return;
  const on = jxActif() && !!v.querySelector(".jx-switch"), m = jxMode();
  v.classList.toggle("jx-bourse", on && m === "bourse"); v.classList.toggle("jx-jeux", on && m === "jeux");
  if (on) jxMajPastille();
}
function brancherJeux(v) {
  v.querySelectorAll("[data-jx]").forEach(b => b.addEventListener("click", () => { if (jxMode() === b.dataset.jx) return; jxChoisir(b.dataset.jx); rendreTrophees(); try { window.scrollTo({ top: 0 }); } catch (e) { } }));
  const z = v.querySelector(".jx-stats");   // 🏆 déplier / replier un record ; 👑 « qui mène chaque jeu » (un seul écouteur, sur la section, qui reste quand les stats se redessinent)
  if (z && !z._jxb) { z._jxb = true; z.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b || !z.contains(b)) return;
    if (b.dataset.jxDetail !== undefined) { try { ouvrirDetailRoi(); } catch (er) { } return; }
    const jeu = b.dataset.jxRec; if (!jeu) return;
    JX_REC[jeu] = !jxRecOuvert(jeu); const h = htmlStatsNoel(); z.innerHTML = h; z._h = h;
    const n = z.querySelector('[data-jx-rec="' + jeu + '"]'); if (n) n.focus({ preventScroll: true }); }); }
  const t = v.querySelector("[data-jx-tresor]");
  if (t) t.addEventListener("click", () => { jxChoisir("bourse"); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } rendreTrophees();
    setTimeout(() => { const p = document.querySelector("#gp-piste"); if (p) p.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); }, 300); });
}
if (typeof window.blocSaison === "function") { const f0 = window.blocSaison; window.blocSaison = function () {
  if (!jxActif()) return f0.apply(this, arguments);
  return htmlSwitchJeux() + (jxMode() === "jeux" ? htmlPageJeux() : f0.apply(this, arguments)); }; }
if (typeof window.brancherSaison === "function") { const f0 = window.brancherSaison; window.brancherSaison = function (v) {
  if (!jxActif()) return f0.apply(this, arguments);
  brancherJeux(v);
  if (jxMode() === "bourse") return f0.apply(this, arguments);
  jxPoserMJ(); if (typeof chargerAvent === "function") chargerAvent(15000);
}; }
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); jxRanger(); return r; }; }
if (typeof window.poserMJDOM === "function") { const f0 = window.poserMJDOM; window.poserMJDOM = function () { const r = f0.apply(this, arguments); if (jxActif() && jxMode() === "jeux") jxPoserMJ(); return r; }; }
if (typeof window.poserAventEntree === "function") { const f0 = window.poserAventEntree; window.poserAventEntree = function () { const r = f0.apply(this, arguments); jxApresAvent(); return r; }; }
if (typeof window.poserSemaine === "function") { const f0 = window.poserSemaine; window.poserSemaine = function () { const r = f0.apply(this, arguments); if (jxActif()) jxMajPastille(); return r; }; }
/** les scores de l'Avent ont bougé : la pastille, et les stats si la page Jeux est à l'écran (redessinées seulement si elles changent) */
function jxApresAvent() {
  try { if (!jxActif()) return; jxMajPastille(); if (jxMode() !== "jeux") return;
    const z = document.querySelector("#v-trophees .jx-stats"); if (!z) return; const h = htmlStatsNoel(); if (z._h !== h) { z.innerHTML = h; z._h = h; } } catch (e) { /* jamais bloquant */ }
}
