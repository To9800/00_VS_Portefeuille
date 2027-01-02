/* ==========================================================================
   🔎 L'enquête des cartes 3D (Théo, 05/12/2026)
   Des questions sur des détails de la carte 3D (5 à Noël 2026 et 5 par mois en 2027, Théo 22/12/2026), 5 choix,
   une seule bonne réponse, les mêmes pour tous. Pas d'indice, pas de clavier. Le nombre affiché vient du serveur (v.n).
   Classement : le plus de bonnes réponses, puis le temps. Points 5·3·2·1. Noël 2026 : case 22 de l'Avent (à la place de la blague
   des rennes), compte pour le roi de Noël. 2027 : chaque mois du 12 au dernier jour, sur la carte de la fouille du mois.
   ⏱️ DÉROULÉ (Théo, 05/12/2026) : la case ne montre que la règle et « Lancer l'enquête » (comme la fouille). Les questions s'affichent
   UNE À UNE, seulement dans la carte 3D en plein écran (un panneau par-dessus la vue). Une réponse validée est définitive et la suivante
   s'affiche seule après un décompte de 3 s ; « ⏸️ Pause » possible seulement pendant ce décompte, jamais pendant une question.
   Le chrono ne tourne que pendant les questions (de l'envoi par le serveur à la réponse) ; appli fermée en pleine question : le chrono
   continue au serveur, on retrouve la même question. Fin : ✅/❌, bonnes réponses, classement en direct, puis dans la case (figée).
   🔒 SECRET : les vraies questions vivent SEULEMENT sur le serveur (app_scripts/versus/Enquete.js) : rien ici. Le serveur n'envoie
   que la question en cours, la correction seulement à qui a fini. L'« Exemple d'enquête » (admin seul) : 2 questions INVENTÉES,
   même déroulé, joué sur l'appareil, rien n'est envoyé ni compté. Tests : outils-tests/tenquete.js
   ========================================================================== */
const ENQ = { srv: null, t: 0, dec: 0, echec: false, occupe: false, sel: {}, ex: null, tic: 0, jeu: null, pause: null };
const ENQ_NOEL = 202612;
/** 🔢 22/12/2026 (Théo) : 5 questions, à Noël 2026 comme chaque mois de 2027 (le serveur envoie aussi v.n) */
const ENQ_N_NOEL = 5, ENQ_N_2027 = 5;
const ENQ_TEASE = "🔎 Ce type d'enquête reviendra chaque mois de 2027, sur la carte du mois.";
const ENQ_AIDE = "{N} questions sur des détails de la carte 3D. Elles s'affichent une à une, sur la carte 3D en plein écran : explore-la pour trouver. " +
  "Pour chacune, 5 choix et une seule bonne réponse ; une réponse validée est définitive. " +
  "Le chrono ne tourne que pendant les questions : entre deux, la suivante arrive seule en 3 s, sauf si tu touches « ⏸️ Pause » (jamais de pause pendant une question). " +
  "Classement : le plus de bonnes réponses, puis le plus rapide.";
/** les 2 questions INVENTÉES de l'exemple (admin) : sur l'appli, pas sur une carte ; jamais dans le vrai jeu */
const ENQ_EX_Q = [
  { q: "Question inventée (exemple) : dans quel onglet se trouve la piste de la course ?", choix: ["📜 Journal", "🏁 Bourse › Course", "⚙️ Réglages", "🎮 Jeux › Objets", "👤 Moi"], bonne: 1 },
  { q: "Question inventée (exemple) : combien de choix propose chaque question ?", choix: ["3", "4", "5", "6", "7"], bonne: 2 }
];
function enqDuree(s) { s = Math.max(0, Math.round(+s || 0)); if (typeof dureeChrono === "function") return dureeChrono(s); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; }
function enqMoi() { try { return moiVrai() || ""; } catch (e) { return ""; } }
function enqJourTxt(j) { j = +j || 0; return (j % 100 === 1 ? "1er" : String(j % 100)) + " " + (typeof MOIS_L !== "undefined" ? MOIS_L[Math.floor(j / 100) % 100 - 1] || "" : ""); }
/** le score de l'Avent (comme le serveur) : bonnes × 1 000 000 − secondes ; et l'inverse pour l'afficher */
function enqScore(b, s) { return b * 1e6 - Math.min(999999, Math.max(0, Math.round(s))); }
function enqDecode(v) { const b = Math.ceil(v / 1e6); return { b, s: b * 1e6 - v }; }
function enqFmt(v) { const d = enqDecode(+v || 0); return d.b + "/5 · " + enqDuree(d.s); }
function enqIdDe(x) { return x === "exemple" ? "exemple" : +x; }

/* ---------- le serveur ---------- */
function enqDe(id) {
  if (id === "exemple") return enqExVue();
  const l = ENQ.srv && Array.isArray(ENQ.srv.enquetes) ? ENQ.srv.enquetes : [];
  return l.find(e => e && e.id === id) || null;
}
function enqMaintenant() { return Date.now() + ENQ.dec; }
function enqRecevoir(rep) {
  if (!rep || !rep.ok || !Array.isArray(rep.enquetes)) return false;
  ENQ.srv = { enquetes: rep.enquetes, aujourdhui: rep.aujourdhui }; ENQ.t = Date.now();
  if (isFinite(+rep.maintenant) && +rep.maintenant > 0) ENQ.dec = +rep.maintenant - Date.now();
  enqNoterAvent(); return true;
}
async function enqCharger(force) {
  if ((typeof simulation === "function" && simulation()) || (!force && Date.now() - ENQ.t < 20000)) return;
  ENQ.t = Date.now();
  try { const r = await posterAdmin({ action: "enquete", op: "etat" }); ENQ.echec = !enqRecevoir(r); } catch (e) { ENQ.echec = true; }
  enqMaj(); enqReprise();
}
/** 🎄 l'enquête de Noël finie : mon score rejoint les records de l'Avent (le roi et les stats de Noël la comptent comme un jeu) */
function enqNoterAvent() {
  try { const v = enqDe(ENQ_NOEL); if (!v || !v.moi || !v.moi.fini || (typeof aventApercu === "function" && aventApercu())) return;
    const R = recordsAvent(), sc = enqScore(v.moi.bonnes, v.moi.s); if (R.enquete !== sc) { R.enquete = sc; stock.set("versus.aventRecords", JSON.stringify(R)); } } catch (e) { }
}
async function enqAgir(id, corps) {
  if (id === "exemple") { enqExAgir(corps); enqApres(id); return true; }
  if (ENQ.occupe) return false; ENQ.occupe = true; enqDessinerJeu();
  let r = null; try { r = await posterAdmin(Object.assign({ action: "enquete", id }, corps)); } catch (e) { r = null; }
  ENQ.occupe = false;
  if (r && r.ok) { enqRecevoir(r); if (r.deja && r.message) toast(r.message); const v = enqDe(id); if (v && v.moi && v.moi.fini && v.avent && typeof chargerAvent === "function") chargerAvent(true); enqApres(id); return true; }
  toast((r && r.message) || "📶 Pas de réponse du serveur : réessaie dans un instant (rien n'est perdu)."); enqDessinerJeu(); enqMaj(); return false;
}

/* ---------- 🛠️ l'exemple (admin seul, rien n'est envoyé) : même déroulé, sur l'appareil ---------- */
function enqExVue() {
  const X = ENQ.ex; if (!X) return null;
  const v = { id: "exemple", exemple: true, titre: "Exemple d'enquête", carte: "exemple inventé", circuit: X.circuit || "", n: ENQ_EX_Q.length, choix: 5, ouverte: true, finie: false, ouvre: 0, ferme: 0 };
  if (X.d) { const n = X.r.filter(Boolean).length, temps = Math.round(X.r.reduce((t, a, k) => t + (a ? a[1] - X.q[k] : 0), 0) / 1000), k = X.q.findIndex((d, i) => d && !X.r[i]);
    v.moi = { debut: X.d, n, temps };
    if (k >= 0) v.moi.question = { i: k, q: ENQ_EX_Q[k].q, choix: ENQ_EX_Q[k].choix.slice(), depuis: X.q[k] };
    if (n === ENQ_EX_Q.length) { const bonnes = X.r.filter((a, i) => a[0] === ENQ_EX_Q[i].bonne).length;
      Object.assign(v.moi, { fini: true, bonnes, s: temps, reponses: X.r.map(a => a[0]) }); v.questions = ENQ_EX_Q.map(Q => ({ q: Q.q, choix: Q.choix.slice() })); v.correction = ENQ_EX_Q.map(Q => Q.bonne);
      v.classement = [{ nom: enqMoi() || "Toi", bonnes, s: temps }]; } }
  return v;
}
function enqExAgir(c) {
  const X = ENQ.ex; if (!X) return; const t = enqMaintenant();
  if (c.op === "debut") { if (!X.d) X.d = t; if (X.q.findIndex((d, i) => d && !X.r[i]) < 0) { const k = X.r.findIndex(a => !a); if (k >= 0) X.q[k] = t; } }
  else if (c.op === "repondre" && X.q[c.q] && !X.r[c.q]) X.r[c.q] = [c.choix, t];
}
function enqExemple0() { if (!ENQ.ex) ENQ.ex = { d: 0, q: ENQ_EX_Q.map(() => 0), r: ENQ_EX_Q.map(() => null) }; }   // 🎄 aperçu admin de l'Avent : la case 22 joue l'exemple
/** 🛠️ 28/12/2026 (Théo) : date simulée par l'admin → la carte de l'enquête joue l'exemple inventé, sur la vraie carte 3D du mois simulé */
function enqSimu() { try { return typeof jxSimAdmin === "function" && jxSimAdmin(); } catch (e) { return false; } }
function enqExemple() {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return;   // 🛠️ admin seul (double sécurité)
  ENQ.ex = null; enqExemple0(); ENQ.ex.circuit = enqSimu() ? CAL_GP[new Date().getMonth()] : ""; ENQ.sel = {}; enqOuvrir("exemple");
}

/* ---------- la case (ou sa fenêtre) : seulement la règle, « Lancer », puis la fin ---------- */
function enqN(v) { return v.questions ? v.questions.length : +v.n || (v.id === ENQ_NOEL ? ENQ_N_NOEL : ENQ_N_2027); }
/** la règle avec le bon nombre de questions (5, ou 2 pour l'exemple inventé) */
function enqAide(v) { return ENQ_AIDE.replace("{N}", enqN(v)); }
function enqRepondues(v) { return v.moi ? +v.moi.n || 0 : 0; }
/** le temps de MES questions : celles répondues + celle en cours (le chrono ne tourne que pendant une question) */
function enqTemps(v) { if (!v || !v.moi) return 0; if (v.moi.fini) return v.moi.s; const q = v.moi.question; return (+v.moi.temps || 0) + (q && q.depuis ? Math.max(0, (enqMaintenant() - q.depuis) / 1000) : 0); }
function enqPoints(v) { return v.avent ? "comme un jeu de Noël, pour le roi : 1er 5 pts · 2e 3 · 3e 2 · 4e 1" : v.exemple ? "exemple : rien n'est compté ni envoyé" : "au classement 🎮 des jeux : 1er 5 pts · 2e 3 · 3e 2 · 4e 1"; }
function enqHtml(id) {
  return enqHtml0(id) + enqAdmHtml(enqDe(id));
}
function enqHtml0(id) {
  const v = enqDe(id);
  if (!v) return '<p class="av-rang">' + (ENQ.echec ? "📶 L'enquête n'a pas pu être chargée (réseau ?). Elle revient toute seule." : "⏳ L'enquête arrive…") + "</p>";
  if (!v.titre) return '<p class="av-rang">🔒 L\'enquête ouvre le ' + esc(enqJourTxt(v.ouvre)) + ".</p>";
  const tease = v.avent || v.exemple ? '<p class="enq-tease">' + esc(ENQ_TEASE) + "</p>" : "";
  const regle = '<p class="ori-une">⚠️ Une seule tentative</p><p class="enq-intro">' + (v.carte ? "🗺️ Sur la carte 3D : <b>" + esc(v.carte) + "</b>. " : "") + esc(enqAide(v)) + "</p><p class=\"enq-pts\">🏅 " + esc(enqPoints(v)) + "</p>" + tease;
  const fini = !!(v.moi && (v.moi.fini || v.finie)), cor = Array.isArray(v.correction) ? v.correction : null;
  if (v.moi && fini && cor && v.questions) {   // ✅ la correction : chaque question, ma réponse (✅ ou ❌ et la bonne réponse), puis le classement en direct
    const n = enqN(v), b = v.moi.bonnes || 0, L = v.questions.map((Q, k) => { const r = (v.moi.reponses || [])[k], ok = r === cor[k];
      return '<li class="' + (ok ? "ok" : "ko") + '"><p><b>' + (k + 1) + ".</b> " + esc(Q.q) + "</p><p>" + (r === null || r === undefined ? "❌ pas de réponse" : (ok ? "✅ " : "❌ ") + esc(Q.choix[r])) +
        (ok ? "" : ' <span class="enq-bonne">· bonne réponse : <b>' + esc(Q.choix[cor[k]]) + "</b></span>") + "</p></li>"; }).join("");
    return '<p class="enq-res">🔎 <b>' + b + "/" + n + "</b> bonne" + (b > 1 ? "s" : "") + " réponse" + (b > 1 ? "s" : "") + " · ⏱️ " + esc(enqDuree(v.moi.s)) + "</p>" +
      '<ol class="enq-cor">' + L + "</ol>" + enqHtmlClas(v) + tease;
  }
  if (v.finie || !v.ouverte) return '<p class="av-rang">' + (v.finie ? (v.moi ? "L'enquête est terminée." : "L'enquête est terminée : tu ne l'as pas faite.") : "🔒 L'enquête n'est pas ouverte.") + "</p>" + enqHtmlClas(v) + tease;
  const enCours = v.moi && !v.moi.fini, q = enCours && v.moi.question;
  const etat = enCours ? '<p class="enq-res">' + (q ? "⏱️ Question " + (q.i + 1) + " en cours : le chrono tourne !" : "⏸️ En pause") + " · " + enqRepondues(v) + "/" + enqN(v) + " répondue" + (enqRepondues(v) > 1 ? "s" : "") +
    " · ⏱️ <b data-enq-t=\"" + id + '">' + esc(enqDuree(enqTemps(v))) + "</b></p>" : "";
  return regle + etat + '<div class="btn-row"><button class="btn acc" type="button" data-enq-go' + (ENQ.occupe ? " disabled" : "") + ">" + (q ? "▶ Retrouver ma question" : enCours ? "▶ Question suivante" : "🔎 Lancer l'enquête") + "</button></div>" + (enCours || v.exemple ? "" : enqEssaiHtml(id));
}
function enqHtmlClas(v) {
  const l = Array.isArray(v.classement) ? v.classement.filter(x => x && typeof x.nom === "string") : [], moi = enqMoi(), i = l.findIndex(x => x.nom === moi), MED = ["🥇", "🥈", "🥉"], P = [5, 3, 2, 1];
  const rang = i >= 0 ? '<p class="av-rang">' + (v.finie ? "Ton rang final" : "Ton rang") + " : <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + (i === 0 ? " 👑" : "") + "</p>" : "";
  const L = l.length ? '<ol class="av-clas-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (k < 3 ? " m" + (k + 1) : "") + '"><span class="av-pl">' + (MED[k] || k + 1 + "e") + '</span><span class="av-nm">' +
    esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + '</span><b class="av-sc">' + (typeof htmlAppareil === "function" ? htmlAppareil(x.app) : "") + esc((+x.bonnes || 0) + "/" + enqN(v) + " · " + enqDuree(x.s)) + (P[k] && !v.exemple ? " <small>· " + P[k] + " pt" + (P[k] > 1 ? "s" : "") + "</small>" : "") + "</b></li>").join("") + "</ol>"
    : '<p class="av-vide">Personne n\'a encore fini l\'enquête.</p>';
  return '<div class="av-clas"><div class="av-clas-h"><b>🏆 Classement ' + (v.finie ? "final" : "en direct") + "</b><small>" + (v.finie ? "l'enquête est fermée" : v.exemple ? "exemple" : "jusqu'au " + esc(enqJourTxt(v.ferme)) + ", 23 h 59") + " · le plus de bonnes réponses, puis le plus rapide</small></div>" + L + "</div>";
}
/** pose le panneau dans une zone ; renvoie de quoi l'arrêter (comme un jeu de l'Avent) */
/** pose le panneau de la case dans une zone ; renvoie de quoi l'arrêter (comme un jeu de l'Avent) */
function enqPanneau(zone, id) {
  zone.classList.add("enq"); zone.dataset.enq = id; zone.innerHTML = enqHtml(id); zone._h = zone.innerHTML;
  if (!zone._enq) { zone._enq = true; zone.addEventListener("click", e => { const es = e.target.closest && e.target.closest("[data-enq-essai]"); if (es) { enqEssai(enqIdDe(zone.dataset.enq)); return; } const z0 = e.target.closest && e.target.closest("[data-enq-raz]"); if (z0) { enqAdmRaz(enqIdDe(zone.dataset.enq), z0.dataset.enqRaz); return; } const b = e.target.closest && e.target.closest("[data-enq-go]"); if (!b || b.disabled) return; const id = enqIdDe(zone.dataset.enq), v = enqDe(id);
    if (v && !v.moi && !v.exemple && typeof confirmerUneSeule === "function") { enqConfirmer().then(oui => { if (oui) { enqEcran(); enqLancer(id); } }); return; }
    enqEcran(); enqLancer(id); }); }
  if (id !== "exemple") enqCharger(true);
  enqTic();
  return { stop() { zone.dataset.enq = ""; }, etat() { return enqDe(id); } };
}
/** redessine les cases ouvertes (seulement si elles ont changé) */
function enqMaj() {
  document.querySelectorAll(".enq[data-enq]").forEach(z => { const v = z.dataset.enq; if (!v) return; const h = enqHtml(enqIdDe(v)); if (z._h !== h) { z.innerHTML = h; z._h = h; } });
  enqTic(); enqPill();
  try { if (typeof jxMajJouer === "function") jxMajJouer(); } catch (e) { }
}
/** ⏱️ une seule horloge pour tous les chronos affichés (arrêtée quand plus rien ne tourne) */
function enqTic() {
  if (ENQ.tic) return;
  ENQ.tic = setInterval(() => {
    let vu = false;
    document.querySelectorAll("[data-enq-t]").forEach(x => { const v = enqDe(enqIdDe(x.dataset.enqT)); if (v && v.moi && v.moi.question) { vu = true; x.textContent = enqDuree(enqTemps(v)); } });
    if (ENQ.jeu) { vu = true; enqVeilleCarte(); if (ENQ.jeu.res && !(typeof GP_PLEIN !== "undefined" && GP_PLEIN)) { enqEssaiFin(ENQ.jeu); return; }   // test fini, plein écran refermé par « retour »
      const o = document.querySelector(".enq-jeu"), h = (typeof GP_PLEIN !== "undefined" && GP_PLEIN && GP_PLEIN.o) || document.body; if (!o || o.parentNode !== h) enqDessinerJeu(); }   // plein écran fermé ou ouvert : le panneau suit
    if (enqPill()) vu = true;
    if (!vu) { clearInterval(ENQ.tic); ENQ.tic = 0; }
  }, 1000);
}

/* ---------- 🗺️ la carte 3D en plein écran, avec la question par-dessus ---------- */
/** « Lancer » / « Question suivante » / « Retrouver ma question » (v24.25, 22/12/2026, retour de Kévin : « 4 minutes sans que la carte ne s'ouvre ») :
    la carte 3D D'ABORD ; seulement quand elle est vraiment dessinée, le serveur envoie la question (et son chrono part). Une question déjà
    commencée s'affiche tout de suite (son chrono tourne au serveur), la carte arrive derrière. */
async function enqLancer(id) {
  ENQ.pause = null; ENQ.sel = {};
  const v0 = enqDe(id), deja = !!(v0 && v0.moi && v0.moi.question);
  if (ENQ.prep) { ENQ.prep.fin("annule"); }
  if (deja) { ENQ.jeu = { id, etape: "question" }; enqVersCarte(id); enqDessinerJeu(); }
  else if (!enqCarteOk(id)) {
    const J = ENQ.jeu = { id, etape: "prep" }, r = await enqVersCarte(id);
    if (ENQ.jeu !== J) return;
    if (r === "annule") { enqAbandon(id); return; }
    if (r !== "ok") { J.echec = r; enqDessinerJeu(); return; }   // « Réessayer » ou « Fermer » : le chrono n'est pas parti
    await enqAttendrePaysage(J); if (ENQ.jeu !== J) return; if (!GP_PLEIN) { enqAbandon(id); return; }
  }
  await enqDebut(id);
}
/* ---------- 🗺️ l'essai à blanc (v24.26, Théo, 22/12/2026) : « Tester ma carte » ouvre la vraie carte du mois comme l'enquête le fera, mesure, et rien d'autre :
   aucune question, aucun chrono, rien n'est demandé ni envoyé au serveur de l'enquête (un échec prévient Théo : enqAlerte) ---------- */
function enqEssaiHtml(id) {
  const r = carteTestLu(id);
  return '<div class="enq-essai"><button type="button" class="btn ghost" data-enq-essai="' + id + '">🗺️ Tester ma carte</button><small>' +
    (r ? (r.ok ? "✅ Testée : ta carte marche sur cet appareil." : "😕 La carte n'est pas venue. Réessaie, ou prends un autre appareil.") : "Sans chrono, rien n'est compté, autant de fois que tu veux.") + "</small></div>";
}
/** 🗺️ v24.28 (Théo, 23/12/2026 : « inclus dans les jeux, pas à l'extérieur, surtout avant de lancer ») : le bouton est dans chaque jeu de la carte, sous son bouton pour jouer.
    retour = le jeu d'où l'on vient : « photo », « fouille », « ori » (l'orientation) ; rien = l'enquête */
async function enqEssai(id, retour) {
  const m0 = (enqDe(id) || {}).moi; if (ENQ.occupe || (ENQ.jeu && ENQ.jeu.etape !== "essai")) return;
  if (m0 && !m0.fini && (!retour || m0.question)) { toast("🔎 Ton enquête est commencée : finis-la d'abord."); return; }   // une enquête commencée ne se teste plus : on la reprend
  ENQ.pause = null; if (ENQ.prep) ENQ.prep.fin("annule");
  enqEcran();
  const t0 = performance.now(), J = ENQ.jeu = { id, etape: "essai", retour: retour || "" }, r = await enqVersCarte(id);
  if (ENQ.jeu !== J) return;
  if (r === "annule") { enqEssaiFin(J); return; }
  if (r !== "ok") { J.echec = r; enqEssaiNote(id, false); enqDessinerJeu(); return; }
  J.s = Math.max(1, Math.round((performance.now() - t0) / 1000));
  await enqAttendrePaysage(J); if (ENQ.jeu !== J) return; if (!GP_PLEIN) { enqEssaiFin(J); return; }
  J.mesure = true; enqDessinerJeu(); let ips = await enqImagesParS(3000); if (ENQ.jeu !== J) return;
  // v24.30 (Théo, 23/12/2026 : « oui, allégé si c'est lent ») : carte lente → l'appli l'allège d'un cran, la redessine sur place et remesure (2 crans au plus)
  const avant = ips; let crans = 0;
  while (crans < 2 && ips > 0 && ips < CARTE_IPS_MIN && window.Piste && Piste.qualite.alleger && Piste.qualite.alleger()) {
    crans++; J.allege = true; enqDessinerJeu(); const ok = await enqCarteRefaire(J); if (ENQ.jeu !== J) return;
    if (ok !== "ok") { if (ok === "annule") { enqEssaiFin(J); return; } J.mesure = J.allege = false; J.echec = ok; enqEssaiNote(id, false); enqDessinerJeu(); return; }
    ips = await enqImagesParS(3000); if (ENQ.jeu !== J) return; }
  J.mesure = J.allege = false; J.res = { ips, avant, crans }; enqEssaiNote(id, true, { ips, cr: crans, s: J.s }); enqDessinerJeu();
}
const CARTE_IPS_MIN = 24;   // en dessous, la carte est jugée lente
/** redessine la carte du test au niveau allégé, sans quitter le grand écran (y revenir demanderait un nouveau toucher) */
function enqCarteRefaire(J) {
  try { GP_RELANCES = 0; if (GP_INST) { GP_INST.api.detruire(); GP_INST.boite.remove(); } } catch (e) { } GP_INST = null;
  try { rendreTrophees(); } catch (e) { }
  return enqVersCarte(J.id);
}
/** le résultat, gardé sur CET appareil seulement (un seul mois à la fois) */
function enqEssaiNote(id, ok, r) { try { localStorage.setItem("versus.carteTest", JSON.stringify(Object.assign({ m: +id, ok: !!ok, env: 0 }, r || {}))); } catch (e) { } carteTestEnvoyer(); }
/** 🗺️ v24.32 (Théo, 23/12/2026 : tableau « Qui est prêt ? » de l'admin) · ce résultat part au serveur : la carte vient ou pas, images par seconde, appareil ; rien d'autre.
    Sans réseau, il repart à la prochaine ouverture ; un test fait avant la v24.32 part aussi (sans sa fluidité). */
function carteTestEnvoyer() {
  try { const o = JSON.parse(localStorage.getItem("versus.carteTest") || "null"); if (!o || !o.m || o.env === 1 || !window.Mouchard || !Mouchard.essai) return;
    Mouchard.essai({ m: o.m, ok: !!o.ok, ips: o.ips || 0, cr: o.cr || 0, s: o.s || 0, o: typeof appareilJeu === "function" && appareilJeu() === "o" ? 1 : 0 }).then(ok => { if (!ok) return;
      const x = JSON.parse(localStorage.getItem("versus.carteTest") || "null"); if (x && x.m === o.m && x.ok === o.ok && x.ips === o.ips) { x.env = 1; localStorage.setItem("versus.carteTest", JSON.stringify(x)); } }).catch(() => null); } catch (e) { }
}
setTimeout(carteTestEnvoyer, 15000);
function carteTestLu(id) { try { const o = JSON.parse(localStorage.getItem("versus.carteTest") || "null"); return o && o.m === +id ? o : null; } catch (e) { return null; } }
/** images par seconde de l'écran pendant ms, la première demi-seconde à part (0 si l'écran s'est éteint) */
function enqImagesParS(ms) {
  return new Promise(rendre => { let t0 = 0, n = 0, fini = false; const fin = t => { if (fini) return; fini = true; rendre(t0 && t > t0 && n ? Math.round(n * 1000 / (t - t0)) : 0); };
    const d = performance.now(), pas = t => { if (fini) return; if (t - d > 500) { if (!t0) t0 = t; else n++; } if (t - d >= ms) fin(t); else requestAnimationFrame(pas); };
    requestAnimationFrame(pas); setTimeout(() => fin(performance.now()), ms + 3000); });
}
function enqEssaiFin(J) {
  ENQ.jeu = null; enqDessinerJeu();
  try { if (typeof fermerPleinGP === "function") fermerPleinGP(); if (typeof rendreEcran === "function") rendreEcran(); } catch (e) { }
  if (J.retour === "photo") { photoRetourCase(false); return; }
  if (!J.retour) { enqRouvrir(J.id); return; }
  if (J.retour === "ori" && ori27Ouvrir(J.id)) return;
  try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees"); } catch (e) { }   // la fouille : sa tuile est dans 🎮 Jouer
}
function enqEssaiPanneau(J) {
  if (J.allege) return '<div class="enq-jh"><b>🪶 J\'allège ta carte…</b></div><p class="enq-jn" role="status">Elle est lente ici : moins de détails, plus de fluidité. Quelques secondes.</p>';
  if (J.mesure) return '<div class="enq-jh"><b>🗺️ Test de fluidité…</b></div><p class="enq-jn" role="status">Encore 3 secondes.</p>';
  if (!J.res) return enqPrepHtml(J);
  const s = enqEssaiSuite(J), l = J.res.ips > 0 && J.res.ips < CARTE_IPS_MIN;
  return '<div class="enq-jh"><b>✅ Ta carte marche</b></div><p class="enq-jn" role="status">Prête en ' + J.s + " s. " + (J.res.crans ? "🪶 Elle était lente : je l'ai allégée. " : "") + (l ? "🟠 Elle " + (J.res.crans ? "reste" : "est") + " un peu lente ici : ferme les autres applis avant de jouer." : "🟢 Elle est fluide" + (J.res.crans ? " maintenant" : "") + ".") + " Rien n'a été compté.</p>" +
    '<div class="btn-row">' + (s ? '<button type="button" class="btn acc" data-enq-suite>' + ENQ_SUITES[s] + '</button><button type="button" class="btn ghost" data-enq-annule>Terminer</button>' : '<button type="button" class="btn acc" data-enq-annule>Terminer le test</button>') + "</div>";
}
/** ▶ v24.28 (Théo, 23/12/2026) : le test réussi enchaîne sur le jeu d'où l'on vient, sans refermer la carte ; « » si ce jeu n'est pas jouable */
const ENQ_SUITES = { photo: "📸 Prendre ma photo", fouille: "🗝️ Aller fouiller", ori: "🧭 Partir", enquete: "🔎 Lancer l'enquête" };
function enqEssaiSuite(J) {
  try { if (J.retour === "photo") return PHOTO && PHOTO.phase === "photo" && PHOTO.peut ? "photo" : "";
    if (J.retour === "fouille") return "fouille"; if (J.retour === "ori") return ori27Testable(J.id) ? "ori" : "";
    const v = enqDe(J.id); return !J.retour && v && v.titre && v.ouverte && !v.finie && !v.moi ? "enquete" : ""; } catch (e) { return ""; }
}
async function enqEssaiJouer(J) {
  const s = enqEssaiSuite(J); if (!s || J.demande) return;
  if (s === "photo") { ENQ.jeu = null; enqDessinerJeu(); try { if (GP_PLEIN) GP_PLEIN.phPrise = true; } catch (e) { } photoAllerCarte(); return; }   // phPrise : la prise de vue garde ce plein écran
  if (s === "fouille") { ENQ.jeu = null; enqDessinerJeu(); jxAllerFouille(); return; }   // la recherche ne part qu'au bouton « ▶ Lancer » de la carte
  J.demande = true; const oui = await (s === "ori" ? ori27Confirmer() : enqConfirmer()); J.demande = false;
  if (!oui || ENQ.jeu !== J) return;   // « Plus tard » : on reste sur le résultat du test
  if (s === "ori") { ENQ.jeu = null; enqDessinerJeu(); lancerOrientation("ori" + J.id); return; }   // l'orientation garde le grand écran déjà ouvert
  ENQ.jeu = { id: J.id, etape: "prep" }; enqDessinerJeu(); enqLancer(J.id);
}
/** ⚠️ « Une seule tentative » (la même question, depuis la fenêtre ou depuis la carte) */
function enqConfirmer() { return typeof confirmerUneSeule === "function" ? confirmerUneSeule({ quoi: "une réponse validée est définitive et l'enquête ne se recommence pas.", chrono: "Le chrono tourne pendant chaque question (pause possible seulement entre deux).", oui: "🔎 Je suis prêt, je lance" }) : Promise.resolve(true); }
/** 🚨 v24.27 : la même alerte pour la photo et la fouille (elles n'ont pas de panneau d'enquête) */
function carteAlerte(jeu, quoi) { try { if (window.Mouchard && Mouchard.signaler) Mouchard.signaler("carte", quoi, jeu, "carte|" + jeu + "|" + quoi); } catch (e) { } }
/** « 🗝️ Fouiller » : la carte est-elle venue en 30 s ? (page quittée ou appli mise de côté : on arrête de regarder) */
function carteVeilleFouille() {
  clearInterval(ENQ.vf); const t0 = performance.now(), fin = () => { clearInterval(ENQ.vf); ENQ.vf = 0; };
  ENQ.vf = setInterval(() => { try {
    if (document.hidden || vueActive() !== "trophees" || jxMode() !== "bourse" || ENQ.jeu) { fin(); return; }
    const api = GP_INST && GP_INST.api; if (api && api.type === "3d" && api.images() >= 1) { fin(); return; }
    if (typeof piste3D === "function" && !piste3D()) { fin(); carteAlerte("fouille", "Cet appareil n'affiche pas la carte 3D"); return; }
    if (performance.now() - t0 > 30000) { fin(); carteAlerte("fouille", "La carte 3D n'est pas venue en 30 s"); } } catch (e) { fin(); } }, 1000);
}
/** 🚨 l'alerte (Théo, 22/12/2026) : une carte qui ne vient pas prévient Théo toute seule (mouchard, type « carte », serveur V199). Jamais une question ni une réponse dedans */
function enqAlerte(J, quoi) {
  try { if (!window.Mouchard || !Mouchard.signaler || J.id === "exemple") return; const essai = J.etape === "essai";
    Mouchard.signaler("carte", quoi + (essai ? " · pendant « Tester ma carte »" : ""), "enquête", "carte|" + J.id + "|" + (essai ? "essai|" : "") + quoi); } catch (e) { }
}
const ENQ_ALERTE_S = 15;   // chrono en marche sans la carte à l'écran, sans interruption : on prévient
/** chaque seconde pendant une question : la carte est-elle bien là ? (l'appli mise de côté ne compte pas) */
function enqVeilleCarte() {
  const J = ENQ.jeu; if (!J || J.etape !== "question" || J.alerte) return;
  const v = enqDe(J.id); if (document.hidden || !v || !v.moi || !v.moi.question || enqCarteOk(J.id)) { J.sans = 0; if (v && v.moi && enqCarteOk(J.id)) J.vue = true; return; }
  if (J.vue && !GP_PLEIN) { J.sans = 0; return; }   // il a vu la carte puis l'a refermée lui-même : pas un souci
  const t = performance.now(); if (!J.sans) { J.sans = t; return; }
  if (t - J.sans >= ENQ_ALERTE_S * 1000) { J.alerte = true; enqAlerte(J, "Le chrono tourne sans la carte 3D depuis " + ENQ_ALERTE_S + " s"); }
}
/** 📱↔️ dans le toucher : vrai plein écran couché tout de suite */
function enqEcran() { try { if (typeof paysageAuToucher === "function" && piste3D()) paysageAuToucher(); } catch (e) { } }
/** téléphone encore debout une fois la carte prête (iPhone, rotation bloquée) : on propose de le tourner AVANT que le chrono parte ; « Rester debout » reste possible */
function enqAttendrePaysage(J) {
  const mq = matchMedia("(orientation: portrait)"); if (ENQ.debout || !mq.matches || !matchMedia("(pointer: coarse)").matches) return Promise.resolve();
  J.tourne = true; enqDessinerJeu();
  return new Promise(fin => { const T = setInterval(() => { if (ENQ.jeu === J && GP_PLEIN && mq.matches && !ENQ.debout) return; clearInterval(T); J.tourne = false; fin(); }, 150); });
}
/** demande la question au serveur (son chrono part) */
async function enqDebut(id) {
  const ok = await enqAgir(id, { op: "debut", app: typeof appareilJeu === "function" ? appareilJeu() : "" }), v = enqDe(id);
  if (ok && v && v.moi && v.moi.question) { ENQ.jeu = { id, etape: "question" }; enqDessinerJeu(); return; }
  if (ENQ.jeu && ENQ.jeu.etape === "prep") enqAbandon(id);   // pas de réseau : rien n'a commencé
}
function enqAbandon(id) { ENQ.jeu = null; enqDessinerJeu(); try { if (typeof fermerPleinGP === "function") fermerPleinGP(); if (typeof rendreEcran === "function") rendreEcran(); } catch (e) { } enqRouvrir(id); }
/** la carte 3D de cette enquête est-elle vraiment à l'écran, en grand, avec des images dessinées ? */
function enqCarteOk(id) {
  try { const v = enqDe(id), P = GP_PLEIN, api = GP_INST && GP_INST.api, pi = document.getElementById("gp-piste");
    return !!(P && P.o && pi && P.o.contains(pi) && api && api.type === "3d" && GP_INST.boite.isConnected && (!v || !v.circuit || pi.dataset.circuit === v.circuit) && api.taille().w > 0 && api.images() >= 3); } catch (e) { return false; }
}
const ENQ_PREP_MAX = 30000;   // au-delà : « Réessayer » (jamais une question sans sa carte)
/** ferme la case et le calendrier, ouvre la piste du mois en 📺 Visite 3D puis son plein écran, et insiste jusqu'à ce qu'elle soit dessinée.
    → « ok », « sans3d » (ce téléphone n'affiche pas la 3D), « lent » (30 s sans carte) ou « annule » (plein écran refermé) */
function enqVersCarte(id) {
  document.querySelectorAll(".av-case, .enq-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); });
  document.querySelectorAll(".av-ov, .ecu-rev").forEach(x => x.fermer ? x.fermer() : x.remove());   // 07/12 : aussi l'annonce « Ton écurie ouvre ses portes », sinon elle cache la carte
  try { if (typeof avToastDessus === "function") avToastDessus(); } catch (e) { }
  if (ENQ.prep) ENQ.prep.fin("annule");
  enqDessinerJeu();   // « La carte se prépare » s'affiche avant le gros travail
  return new Promise(rendre => {
    const R = ENQ.prep = { t0: performance.now(), clic: -1e9, vu: false, fin(r) { if (R.r) return; R.r = r; clearInterval(R.veille); if (ENQ.prep === R) ENQ.prep = null;
      const J = ENQ.jeu; if (J) { if (r === "lent") enqAlerte(J, "La carte 3D n'est pas venue en 30 s"); else if (r === "sans3d") enqAlerte(J, "Cet appareil n'affiche pas la carte 3D"); else if (r === "annule" && performance.now() - R.t0 >= 10000) enqAlerte(J, "Le joueur a renoncé après plus de 10 s sans la carte 3D"); }
      rendre(r); } };
    const dessiner = () => { try { preparerCarteGP(+id || 0); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees"); } catch (e) { } R.dessin = performance.now(); };
    const voir = () => {
      if (R.r) return;
      if (enqCarteOk(id)) { enqDessinerJeu(); R.fin("ok"); return; }
      const P = typeof GP_PLEIN !== "undefined" ? GP_PLEIN : null, pi = document.getElementById("gp-piste"), now = performance.now();
      if (P) R.vu = true; else if (R.vu) { R.fin("annule"); return; }   // plein écran refermé (✕, retour)
      if (typeof piste3D === "function" && !piste3D() || (P && GP_INST && GP_INST.api.type === "2d" && now - R.t0 > 4000)) { R.fin("sans3d"); return; }
      if (now - R.t0 > ENQ_PREP_MAX) { R.fin("lent"); return; }
      if (P) return;
      if (!pi) { if (now - R.dessin > 3000) dessiner(); return; }   // la page a été redessinée ailleurs entre-temps : on recommence
      if (now - R.clic > 1500 && GP_INST) { R.clic = now; const b = document.getElementById("gp-plein-gros") || document.getElementById("gp-plein"); if (b) { b.click(); enqDessinerJeu(); } }   // GP_INST : la 3D est montée, le bouton est branché
    };
    requestAnimationFrame(() => setTimeout(() => { if (R.r) return; if (!(typeof GP_PLEIN !== "undefined" && GP_PLEIN && enqBonneCarte(id))) { try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { } dessiner(); } R.veille = setInterval(voir, 150); voir(); }, 30));
  });
}
function enqBonneCarte(id) { const v = enqDe(id), pi = document.getElementById("gp-piste"); return !!pi && !pi.classList.contains("en2d") && (!v || !v.circuit || pi.dataset.circuit === v.circuit); }
/** le panneau pendant que la carte arrive (ou n'arrive pas) : le chrono n'est pas parti */
function enqPrepHtml(J) {
  const E = J.etape === "essai";   // 🗺️ essai à blanc : pas de chrono, on n'en parle pas
  if (J.tourne) return '<div class="enq-jh"><b>📱↔️ Tourne ton téléphone</b></div><p class="enq-jn" role="status">La carte est bien plus grande à l\'horizontale. ' + (E ? "Le test continue dès que c'est fait." : "La question arrive dès que c'est fait ; ton chrono n'a pas démarré.") + '</p>' +
    '<div class="btn-row"><button type="button" class="btn ghost" data-enq-debout>Rester debout</button></div>';
  if (!J.echec) return '<div class="enq-jh"><b>🗺️ La carte se prépare…</b></div><p class="enq-jn" role="status">' + (E ? "Test à blanc : ni question ni chrono." : "Ton chrono n'a pas démarré : il partira avec la question, une fois la carte affichée.") + '</p>' +
    '<div class="btn-row"><button type="button" class="btn ghost" data-enq-annule>Annuler</button></div>';
  return '<div class="enq-jh"><b>😕 ' + (J.echec === "sans3d" ? "Cet appareil n\'affiche pas la carte 3D" : "La carte n\'arrive pas") + "</b></div>" +
    '<p class="enq-jn" role="alert">' + (E ? "Mieux vaut le savoir avant l'enquête. " : "Ton chrono n'a pas démarré, rien n'est perdu. ") + (J.echec === "sans3d" ? "Essaie depuis un autre téléphone ou un ordinateur." : "Ferme les autres applis si besoin, puis réessaie.") + "</p>" +
    '<div class="btn-row"><button type="button" class="btn acc" data-enq-encore>↻ Réessayer</button><button type="button" class="btn ghost" data-enq-annule>Fermer</button></div>';
}
/** 🔤 A. B. C. D. E. : la lettre de chaque choix (la même déplié et replié, pour retrouver la correspondance) */
const ENQ_LETTRES = "ABCDEFGHIJ";
/** 📌 le panneau replié (une barre fine) ou déplié : gardé d'une question à l'autre (et d'une ouverture à l'autre) */
function enqPlie() { if (ENQ.plie === undefined) { try { ENQ.plie = stock.get("versus.enqPlie") === "1"; } catch (e) { ENQ.plie = false; } } return ENQ.plie; }
/** le panneau de la carte (08/12, capture de Théo en paysage : la question cachait la carte) : couché ou ordinateur, sur le côté droit ;
    debout, un bandeau en bas. Replié : une barre fine (🔎 Q2/3, chrono, A B C D E, ✓ Valider, « Revoir la question »).
    La question (sans pause possible), ou « entre deux questions » (suivante ou pause) */
/** 🧹 écran net (Théo, 08/12/2026, comme la fouille) : pendant une question, la carte seule (ni barre du haut, ni ✕, ni pastilles des pilotes,
    ni ligne d'état) ; tout revient entre deux questions et à la fin. Classe « net » sur le plein écran (js/4-grandprix.js ne la touche pas) */
function enqNet(on) {
  const P = typeof GP_PLEIN !== "undefined" && GP_PLEIN; if (!P || !P.o || P.o.classList.contains("net") === !!on) return;
  P.o.classList.toggle("net", !!on);
  try { if (typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.redim) { GP_INST.api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); } } catch (e) { }
}
function enqDessinerJeu() {
  const J = ENQ.jeu; let o = document.querySelector(".enq-jeu");
  document.body.classList.toggle("enq-seule", !!J);   // v24.25 : aucune annonce ne se pose sur la carte pendant l'enquête (elle attend dessous et reparaît à la pause ou à la fin)
  if (!J) { if (o) o.remove(); enqNet(false); return; }
  if (J.etape === "essai") { const h0 = (typeof GP_PLEIN !== "undefined" && GP_PLEIN && GP_PLEIN.o) || document.body, he = enqEssaiPanneau(J);
    if (!o) { o = document.createElement("div"); o.className = "enq-jeu"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Test de la carte"); o.addEventListener("click", enqClicJeu); }
    if (o.parentNode !== h0) h0.appendChild(o);
    enqNet(true); o.classList.remove("plie"); o.classList.add("entre"); if (o._h !== he) { o.innerHTML = he; o._h = he; } enqTic(); return; }
  const v = enqDe(J.id), prep = J.etape === "prep" && !(v && v.moi && v.moi.question); if (!v || (!v.moi && !prep)) { if (o) o.remove(); enqNet(false); return; }
  const hote = (typeof GP_PLEIN !== "undefined" && GP_PLEIN && GP_PLEIN.o) || document.body;   // dans le plein écran (sinon il serait caché)
  if (!o) { o = document.createElement("div"); o.className = "enq-jeu"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Enquête"); o.addEventListener("click", enqClicJeu); }
  if (o.parentNode !== hote) hote.appendChild(o);
  if (prep) { const hp = enqPrepHtml(J); enqNet(true); o.classList.remove("plie"); o.classList.add("entre"); if (o._h !== hp) { o.innerHTML = hp; o._h = hp; } enqTic(); return; }
  const q = v.moi.question, n = enqN(v), occ = ENQ.occupe ? " disabled" : "", plie = enqPlie();
  const chrono = t => '<span class="enq-jt">⏱️ <b' + (t ? ' data-enq-t="' + J.id + '"' : "") + ">" + esc(enqDuree(enqTemps(v))) + "</b></span>";
  let h;
  if (q) { const s = ENQ.sel[J.id + ":" + q.i], L = i => ENQ_LETTRES[i] || String(i + 1);
    const valider = () => '<button type="button" class="btn acc enq-jv" data-enq-ok="' + q.i + '"' + (s === undefined ? " disabled" : occ) + ">" +
      (s === undefined ? "✓ Valider" : "✓ Valider " + L(s)) + "</button>";
    if (plie) h = '<div class="enq-jbar"><div class="enq-jb1"><b class="enq-jk">🔎 Q' + (q.i + 1) + "/" + n + "</b>" + chrono(1) +
      '<button type="button" class="btn ghost enq-jrevoir" data-enq-plie="0" aria-expanded="false">▴ Revoir la question</button></div>' +
      '<div class="enq-jb2"><div class="enq-jl" role="group" aria-label="Les ' + q.choix.length + ' choix">' + q.choix.map((c, i) => '<button type="button" class="btn ghost" data-enq-c="' + q.i + "," + i + '" aria-pressed="' + (s === i) + '" aria-label="' + L(i) + ". " + esc(c) + '" title="' + esc(c) + '"' + occ + ">" + L(i) + "</button>").join("") + "</div>" + valider() + "</div></div>";
    else h = '<div class="enq-jh"><b>🔎 Question ' + (q.i + 1) + "/" + n + "</b>" + chrono(1) + '<button type="button" class="btn ghost enq-jplier" data-enq-plie="1" aria-expanded="true" aria-label="Replier la question (voir la carte)">▾ Replier</button></div>' +
      '<div class="enq-jc"><p class="enq-jq">' + esc(q.q) + '</p><div class="enq-ch" role="group" aria-label="Les ' + q.choix.length + ' choix">' +
      q.choix.map((c, i) => '<button type="button" class="btn ghost" data-enq-c="' + q.i + "," + i + '" aria-pressed="' + (s === i) + '"' + occ + '><b class="enq-jlet">' + L(i) + ".</b> " + esc(c) + "</button>").join("") + valider() + "</div>" +   // v24.25 (Théo) : compact, « Valider » dans la même grille que les choix
      (hote === document.body ? (ENQ.prep ? '<p class="enq-jn" role="status">🗺️ La carte arrive…</p>' : '<button type="button" class="btn ghost" data-enq-carte>🗺️ Ouvrir la carte</button>') : "") +
      '</div>';
  } else if (v.moi.fini) { h = ""; }
  else {
    if (J.reste === undefined) enqDecompte(J);   // ⏩ la question suivante s'affiche seule au bout de 3 s (le chrono ne tourne pas : elle n'est pas encore envoyée)
    h = '<div class="enq-jh"><b>✅ Réponse enregistrée · ' + enqRepondues(v) + "/" + n + "</b>" + chrono(0) + "</div>" +
      '<p class="enq-jd" aria-live="polite">Question ' + (enqRepondues(v) + 1) + " dans <b>" + Math.max(1, J.reste) + "…</b></p>" +
      '<p class="enq-jn">Le chrono est arrêté. Besoin d\'une pause ? Touche « Pause » avant la fin du décompte.</p>' +
      '<div class="btn-row"><button type="button" class="btn ghost" data-enq-pause' + occ + ">⏸️ Pause</button></div>";
  }
  enqNet(!!h && !!q);
  if (!h) { o.remove(); return; }
  o.classList.toggle("plie", !!(q && plie)); o.classList.toggle("entre", !q);
  if (o._h !== h) { o.innerHTML = h; o._h = h; }
  enqTic();
}
function enqClicJeu(e) {
  const b = e.target.closest && e.target.closest("button"); if (!b || b.disabled || !ENQ.jeu) return; const d = b.dataset, id = ENQ.jeu.id;
  if (d.enqPlie !== undefined) { ENQ.plie = d.enqPlie === "1"; try { stock.set("versus.enqPlie", ENQ.plie ? "1" : "0"); } catch (x) { } enqDessinerJeu();
    const f = document.querySelector(ENQ.plie ? ".enq-jeu .enq-jrevoir" : ".enq-jeu .enq-jplier"); if (f) try { f.focus({ preventScroll: true }); } catch (x) { } }
  else if (d.enqAnnule !== undefined) { if (ENQ.prep) ENQ.prep.fin("annule"); else if (ENQ.jeu.etape === "essai") enqEssaiFin(ENQ.jeu); else enqAbandon(id); }
  else if (d.enqSuite !== undefined) enqEssaiJouer(ENQ.jeu);
  else if (d.enqDebout !== undefined) ENQ.debout = true;
  else if (d.enqEncore !== undefined) { const J0 = ENQ.jeu; enqEcran(); ENQ.jeu = null; try { if (typeof fermerPleinGP === "function") fermerPleinGP(); if (GP_INST) { GP_RELANCES = 0; GP_INST.api.detruire(); GP_INST.boite.remove(); GP_INST = null; } } catch (x) { GP_INST = null; } if (J0.etape === "essai") enqEssai(id, J0.retour); else enqLancer(id); }
  else if (d.enqCarte !== undefined) { enqEcran(); enqVersCarte(id).then(() => enqDessinerJeu()); }
  else if (d.enqC) { const [q, c] = d.enqC.split(",").map(Number); ENQ.sel[id + ":" + q] = c; enqDessinerJeu(); }
  else if (d.enqOk !== undefined) { const q = +d.enqOk, c = ENQ.sel[id + ":" + q]; if (c === undefined) return; delete ENQ.sel[id + ":" + q]; enqAgir(id, { op: "repondre", q, choix: c }); }
  else if (d.enqPause !== undefined) { clearTimeout(ENQ.jeu.minut); ENQ.pause = id; ENQ.jeu = null; enqDessinerJeu(); enqPill(); }
}
/** ⏩ entre deux questions : 3… 2… 1… puis la question suivante, sauf si « Pause » a été touché */
function enqDecompte(J) {
  J.reste = 3;
  const pas = () => {
    if (ENQ.jeu !== J) return;   // pause, fin ou autre enquête : on s'arrête
    if (--J.reste > 0) { J.minut = setTimeout(pas, 1000); enqDessinerJeu(); return; }
    enqLancer(J.id).then(() => { if (ENQ.jeu === J && !(enqDe(J.id).moi || {}).question) { ENQ.pause = J.id; ENQ.jeu = null; enqDessinerJeu(); enqPill(); } });   // échec réseau : en pause, « Reprendre » relancera
  };
  J.minut = setTimeout(pas, 1000);
}
/** après chaque réponse du serveur : la question suivante aussitôt, ou la fin (dans la case) */
function enqApres(id) {
  enqMaj();
  const J = ENQ.jeu; if (!J || J.id !== id) return;
  const v = enqDe(id);
  if (v && v.moi && v.moi.fini) { ENQ.jeu = null; enqDessinerJeu(); try { if (typeof fermerPleinGP === "function") fermerPleinGP(); } catch (e) { } enqRouvrir(id); return; }
  enqDessinerJeu();   // la question suivante si le serveur l'a envoyée ; sinon ✅ entre deux questions : décompte de 3 s ou « ⏸️ Pause »
}
/** ⏸️ la pastille « Enquête en pause · Reprendre » (et « Question en cours » si l'appli a été fermée en pleine question) */
function enqPill() {
  let p = document.querySelector(".enq-pill"), id = ENQ.pause, v = id ? enqDe(id) : null, txt = "";
  if (!ENQ.jeu) { if (v && v.moi && !v.moi.fini && !v.finie) txt = "🔎 ⏸️ Enquête en pause · " + enqRepondues(v) + "/" + enqN(v) + " · Reprendre ›";
    else { const l = ENQ.srv && Array.isArray(ENQ.srv.enquetes) ? ENQ.srv.enquetes : [], w = l.find(x => x && x.moi && x.moi.question && !x.finie); if (w) { id = w.id; txt = "🔎 ⏱️ Question " + (w.moi.question.i + 1) + " en cours · Reprendre ›"; } } }
  if (!txt || document.querySelector(".enq[data-enq]:not([data-enq=''])")) { if (p) p.remove(); return false; }
  const hote = (typeof GP_PLEIN !== "undefined" && GP_PLEIN && GP_PLEIN.o) || document.body;   // au-dessus du plein écran
  if (p && p.parentNode !== hote) hote.appendChild(p);
  if (!p) { p = document.createElement("button"); p.type = "button"; p.className = "enq-pill"; p.addEventListener("click", () => { const i = p.dataset.id; p.remove(); enqEcran(); enqLancer(enqIdDe(i)); }); hote.appendChild(p); }
  p.dataset.id = id; p.textContent = txt; enqTic(); return true;
}
/** appli rouverte en pleine question : on la retrouve (même question, le chrono a continué au serveur) */
function enqReprise() { if (!ENQ.jeu) enqPill(); }
function enqRouvrir(id) {
  const v = enqDe(id);
  if (v && v.avent && typeof caseOuvrable === "function" && caseOuvrable(22) && typeof ouvrirCaseAvent === "function") { ouvrirCaseAvent(22); return; }
  enqOuvrir(id);
}
/** 🔄 au démarrage, pendant une enquête ouverte (22-24/12, puis du 12 au dernier jour en 2027) : une question laissée en cours est retrouvée */
setTimeout(() => { try { const d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, j = d.getDate();
  if ((y === 2026 && m === 12 && j >= 22 && j <= 24) || (y === 2027 && j >= ENQ_JOUR)) enqCharger(); } catch (e) { } }, 5000);
function enqOuvrir(id) {
  document.querySelectorAll(".enq-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); });
  const v = enqDe(id), o = document.createElement("div"); o.className = "av-case enq-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  const titre = v && v.titre ? v.titre : "L'enquête du mois"; o.setAttribute("aria-label", titre);
  o.innerHTML = '<div class="av-carte"><div class="av-corps"><button class="av-x" type="button" aria-label="Fermer">✕</button><span class="av-k">' + (id === "exemple" ? "🛠️ Exemple · admin seul" : "🔎 Enquête") + "</span><h3><span aria-hidden=\"true\">🔎</span> " + esc(titre) + "</h3>" +
    '<div class="av-jeu"></div><div class="btn-row"><button class="btn ghost" type="button" data-av-fermer>Fermer</button></div></div></div>';
  document.body.appendChild(o);
  o.jeu = enqPanneau(o.querySelector(".av-jeu"), id);
  const fermer = () => { if (o.jeu) o.jeu.stop(); o.remove(); enqPill(); };
  o.addEventListener("click", e => { if (e.target === o) fermer(); });
  o.querySelector(".av-x").addEventListener("click", fermer); o.querySelector("[data-av-fermer]").addEventListener("click", fermer);
  return o;
}

/* ---------- 🛠️ admin (Théo, 22/12/2026) : remettre l'enquête d'UN pilote à zéro (problème technique) ; rien d'autre n'est touché, l'ancienne partie est gardée au serveur ---------- */
function enqAdmPeut() { try { return gestionAdmin() && adminActif(); } catch (e) { return false; } }
function enqAdmHtml(v) {
  if (!v || v.exemple || !v.ouverte || !enqAdmPeut()) return "";
  return '<div class="enq-adm"><b>🛠️ Admin · remettre à zéro l\'enquête de…</b><div class="btn-row">' + ((typeof D !== "undefined" && D && D.personnes) || []).map(p => '<button type="button" class="btn ghost" data-enq-raz="' + esc(p.nom) + '">' + esc(p.nom) + "</button>").join("") + "</div></div>";
}
async function enqAdmRaz(id, nom) {
  if (!enqAdmPeut() || !confirm("Remettre à zéro l'enquête de " + nom + " ?\n\nSes réponses et son temps sont effacés, il pourra la refaire en entier. Les autres pilotes ne changent pas.")) return;
  let r = null; try { r = await posterAdmin({ action: "enquete", op: "remettre", id, nom }); } catch (e) { r = null; }
  if (r && r.ok) { enqRecevoir(r); if (typeof chargerAvent === "function") chargerAvent(true); enqMaj(); }
  toast((r && r.message) || "📶 Pas de réponse du serveur : réessaie dans un instant.");
}

/* ---------- 🎮 2027 : la carte de 🎮 Jouer (du 12 au dernier jour du mois) ---------- */
/** le jour d'ouverture (Théo, 26/12/2026 : le 12, avant la fouille et l'orientation : au moins 15 jours même en février) ; au serveur : « ouvre » dans VS_ENQUETES (Enquete.js) */
const ENQ_JOUR = 12;
function enqCarte2027(mois, j) {
  if (!(mois >= 202701 && mois <= 202712)) return "";
  const debut = mois * 100 + ENQ_JOUR, nom = "L'enquête " + (typeof jxDuMois === "function" ? jxDuMois(mois) : "du mois"), dern = typeof jxDernier === "function" ? jxDernier(mois) : 28;
  const jours = "du " + ENQ_JOUR + " au " + dern + " " + (typeof MOIS !== "undefined" ? MOIS[mois % 100 - 1] : "");
  const tete = '<div class="jxf-h"><b>🔎 L\'enquête du mois</b><small>' + ENQ_N_2027 + ' questions sur la carte 3D, une à une · le plus de bonnes réponses, puis le plus rapide · 🎮 5·3·2·1</small></div>';
  if (j < debut) return '<section class="jxf jxf-avenir" aria-label="' + esc(nom + " : ouvre le " + ENQ_JOUR) + '">' + tete + '<div class="jxf-l"><span class="jxf-v" aria-hidden="true"><i>🔎</i><span class="jxf-c">🔒 ouvre le ' + ENQ_JOUR + '</span></span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) + "</small><small class=\"jxf-d\">🔒 les questions arrivent ce jour-là</small></span></div></section>";
  const v = enqDe(mois); let det = "🔎 Ouverte : " + (v ? enqN(v) : ENQ_N_2027) + " questions t'attendent", bt = "🔎 Enquêter";
  if (!v && enqSimu()) det = "👁️ Simulation : 2 questions inventées, sur la carte du mois ; rien n'est envoyé";
  else if (!v && ENQ.srv) det = "⏳ L'enquête de ce mois arrive bientôt";
  else if (v && v.moi && (v.moi.fini || v.finie)) { const k = (v.classement || []).findIndex(x => x.nom === enqMoi()); det = "✅ Fini : " + (v.moi.bonnes || 0) + "/" + enqN(v) + " · " + enqDuree(v.moi.s) + (k >= 0 ? " · " + (k ? k + 1 + "e" : "1er") : ""); bt = "Voir"; }
  else if (v && v.moi) { det = (v.moi.question ? "⏱️ Question en cours : " : "⏸️ En pause : ") + enqRepondues(v) + "/" + enqN(v) + " répondues"; bt = "Reprendre"; }
  else if (v && v.finie) { det = "L'enquête est fermée"; bt = "Voir"; }
  if (typeof jfFiche === "function") return jfFiche({ cl: "enq27-c", ico: "🔎", nom, but: (v ? enqN(v) : ENQ_N_2027) + " questions sur la carte 3D, une à une", img: jfImg(mois), det: !v || v.moi || v.finie ? esc(det) : "",
    bt: v ? '<button type="button" class="btn acc jxf-b" data-jxenq="' + mois + '">' + bt + "</button>" : enqSimu() ? '<button type="button" class="btn acc jxf-b" data-jxap-enq>🔎 Enquêter</button>' : "" });
  return '<section class="jxf jxf-ouvert enq27-c" aria-label="' + esc(nom) + '">' + tete + '<div class="jxf-l"><span class="jxf-i" aria-hidden="true">🔎</span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) + '</small><small class="jxf-d">' + esc(det) + "</small></span>" +
    (v ? '<button type="button" class="btn acc jxf-b" data-jxenq="' + mois + '">' + bt + "</button>" : enqSimu() ? '<button type="button" class="btn acc jxf-b" data-jxap-enq>🔎 Enquêter</button>' : "") + "</div></section>";
}
