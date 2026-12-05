/* ==========================================================================
   🔎 L'enquête des cartes 3D (Théo, 05/12/2026)
   5 questions sur des détails de la carte 3D, 5 choix, une seule bonne réponse, les mêmes pour tous. Pas d'indice, pas de clavier.
   Classement : le plus de bonnes réponses, puis le plus rapide. Le chrono part quand on commence ; une réponse validée est définitive.
   Points 5·3·2·1 (comme un petit jeu). Noël 2026 : case 22 de l'Avent (à la place de la blague des rennes), compte pour le roi de Noël.
   2027 : chaque mois, du 16 au dernier jour, sur la carte de la fouille du mois (4e famille du classement 🎮 des jeux).
   🔒 SECRET : les vraies questions et leurs réponses vivent SEULEMENT sur le serveur (app_scripts/versus/Enquete.js, V146) :
   rien ici. Le serveur n'envoie le texte des questions qu'à qui a lancé son chrono (à partir du jour d'ouverture, admin compris),
   et la correction seulement à qui a répondu aux 5 (ou une fois l'enquête fermée). Le chrono et la vérification sont au serveur.
   Où répondre (le plus simple au téléphone) : le panneau des questions (dans la case, ou dans sa fenêtre en 2027) a un bouton
   « 🗺️ Voir la carte 3D » qui ferme le panneau et ouvre la piste en 📺 Visite ; une pastille flottante « 🔎 Enquête · 2/5 · ⏱️ »
   rouvre le panneau d'un toucher. Rien ne se perd : le serveur garde le départ du chrono et chaque réponse.
   L'« Exemple d'enquête » (admin seul, 🛠️ Admin › 🧰 Outils ou Jeux › aperçu) : 2 questions INVENTÉES sur l'appli, jamais dans
   le vrai jeu, jouées sur l'appareil, rien n'est envoyé ni compté. Tests : outils-tests/tenquete.js
   ========================================================================== */
const ENQ = { srv: null, t: 0, dec: 0, echec: false, occupe: false, sel: {}, pill: null, ex: null, tic: 0 };
const ENQ_NOEL = 202612;
const ENQ_TEASE = "🔎 Ce type d'enquête reviendra chaque mois de 2027, sur la carte du mois.";
const ENQ_AIDE = "5 questions sur des détails de la carte 3D (page Course, vue 📺 Visite). Pour chacune, 5 choix et une seule bonne réponse. " +
  "Le chrono part quand tu commences ; une réponse validée est définitive. Classement : le plus de bonnes réponses, puis le plus rapide. " +
  "Tu peux aller voir la carte quand tu veux : ton chrono et tes réponses sont gardés.";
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
  enqMaj();
}
/** 🎄 l'enquête de Noël finie : mon score rejoint les records de l'Avent (le roi et les stats de Noël la comptent comme un jeu) */
function enqNoterAvent() {
  try { const v = enqDe(ENQ_NOEL); if (!v || !v.moi || !v.moi.fini || (typeof aventApercu === "function" && aventApercu())) return;
    const R = recordsAvent(), sc = enqScore(v.moi.bonnes, v.moi.s); if (R.enquete !== sc) { R.enquete = sc; stock.set("versus.aventRecords", JSON.stringify(R)); } } catch (e) { }
}
async function enqAgir(id, corps) {
  if (id === "exemple") { enqExAgir(corps); enqMaj(); return; }
  if (ENQ.occupe) return; ENQ.occupe = true; enqMaj();
  let r = null; try { r = await posterAdmin(Object.assign({ action: "enquete", id }, corps)); } catch (e) { r = null; }
  ENQ.occupe = false;
  if (r && r.ok) { enqRecevoir(r); if (r.deja && r.message) toast(r.message); const v = enqDe(id); if (v && v.moi && v.moi.fini && v.avent && typeof chargerAvent === "function") chargerAvent(true); }
  else toast((r && r.message) || "📶 Pas de réponse du serveur : réessaie dans un instant (rien n'est perdu).");
  enqMaj();
}

/* ---------- 🛠️ l'exemple (admin seul, rien n'est envoyé) ---------- */
function enqExVue() {
  const X = ENQ.ex; if (!X) return null;
  const v = { id: "exemple", exemple: true, titre: "Exemple d'enquête", carte: "exemple inventé", n: ENQ_EX_Q.length, choix: 5, ouverte: true, finie: false, ouvre: 0, ferme: 0 };
  if (X.d) { const rep = X.r.map(a => a ? a[0] : null), fini = X.r.every(a => a), bonnes = X.r.filter((a, k) => a && a[0] === ENQ_EX_Q[k].bonne).length, fin = fini ? Math.max(...X.r.map(a => a[1])) : 0;
    v.moi = { debut: X.d, reponses: rep }; v.questions = ENQ_EX_Q.map(Q => ({ q: Q.q, choix: Q.choix.slice() }));
    if (fini) { v.moi.fini = true; v.moi.bonnes = bonnes; v.moi.s = Math.round((fin - X.d) / 1000); v.correction = ENQ_EX_Q.map(Q => Q.bonne);
      v.classement = [{ nom: enqMoi() || "Toi", bonnes, s: v.moi.s }]; } }
  return v;
}
function enqExAgir(c) {
  const X = ENQ.ex; if (!X) return;
  if (c.op === "debut" && !X.d) X.d = enqMaintenant();
  else if (c.op === "repondre" && X.d && !X.r[c.q]) X.r[c.q] = [c.choix, enqMaintenant()];
}
function enqExemple0() { if (!ENQ.ex) ENQ.ex = { d: 0, r: ENQ_EX_Q.map(() => null) }; }   // 🎄 aperçu admin de l'Avent : la case 22 joue l'exemple
function enqExemple() {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return;   // 🛠️ admin seul (double sécurité)
  ENQ.ex = { d: 0, r: ENQ_EX_Q.map(() => null) }; ENQ.sel = {}; enqOuvrir("exemple");
}

/* ---------- le panneau (dans la case 22, ou dans sa fenêtre) ---------- */
function enqN(v) { return v.questions ? v.questions.length : v.n || 5; }
function enqRepondues(v) { return v.moi && Array.isArray(v.moi.reponses) ? v.moi.reponses.filter(x => x !== null && x !== undefined).length : 0; }
function enqEcoule(v) { return v.moi ? (v.moi.fini ? v.moi.s : Math.max(0, (enqMaintenant() - v.moi.debut) / 1000)) : 0; }
function enqPoints(v) { return v.avent ? "comme un jeu de Noël, pour le roi : 1er 5 pts · 2e 3 · 3e 2 · 4e 1" : v.exemple ? "exemple : rien n'est compté ni envoyé" : "au classement 🎮 des jeux : 1er 5 pts · 2e 3 · 3e 2 · 4e 1"; }
function enqHtml(id) {
  const v = enqDe(id);
  if (!v) return '<p class="av-rang">' + (ENQ.echec ? "📶 L'enquête n'a pas pu être chargée (réseau ?). Elle revient toute seule." : "⏳ L'enquête arrive…") + "</p>";
  const tete = '<p class="enq-intro">' + (v.carte ? "🗺️ Sur la carte 3D : <b>" + esc(v.carte) + "</b>. " : "") + esc(ENQ_AIDE) + "</p><p class=\"enq-pts\">🏅 " + esc(enqPoints(v)) + "</p>";
  if (!v.titre) return '<p class="av-rang">🔒 L\'enquête ouvre le ' + esc(enqJourTxt(v.ouvre)) + ".</p>";
  if (!v.moi) {
    if (v.finie || !v.ouverte) return '<p class="av-rang">' + (v.finie ? "L'enquête est terminée : tu ne l'as pas faite." : "🔒 L'enquête n'est pas ouverte.") + "</p>" + enqHtmlClas(v) + (v.avent ? '<p class="enq-tease">' + esc(ENQ_TEASE) + "</p>" : "");
    return tete + (v.avent || v.exemple ? '<p class="enq-tease">' + esc(ENQ_TEASE) + "</p>" : "") + '<div class="btn-row"><button class="btn acc" type="button" data-enq-go' + (ENQ.occupe ? " disabled" : "") + ">🔎 Commencer l'enquête (le chrono part)</button></div>";
  }
  const n = enqN(v), fini = !!(v.moi.fini || v.finie), cor = Array.isArray(v.correction) ? v.correction : null;
  if (fini && cor) {   // ✅ la correction : chaque question, ma réponse (✅ ou ❌ et la bonne réponse), puis le classement en direct
    const L = (v.questions || []).map((Q, k) => { const r = v.moi.reponses[k], ok = r === cor[k];
      return '<li class="' + (ok ? "ok" : "ko") + '"><p><b>' + (k + 1) + ".</b> " + esc(Q.q) + "</p><p>" + (r === null || r === undefined ? "❌ pas de réponse" : (ok ? "✅ " : "❌ ") + esc(Q.choix[r])) +
        (ok ? "" : ' <span class="enq-bonne">· bonne réponse : <b>' + esc(Q.choix[cor[k]]) + "</b></span>") + "</p></li>"; }).join("");
    return '<p class="enq-res">🔎 <b>' + (v.moi.bonnes || 0) + "/" + n + "</b> bonne" + ((v.moi.bonnes || 0) > 1 ? "s" : "") + " réponse" + ((v.moi.bonnes || 0) > 1 ? "s" : "") + " · ⏱️ " + esc(enqDuree(v.moi.s)) + "</p>" +
      '<ol class="enq-cor">' + L + "</ol>" + enqHtmlClas(v) + (v.avent || v.exemple ? '<p class="enq-tease">' + esc(ENQ_TEASE) + "</p>" : "");
  }
  if (fini) return '<p class="av-rang">Enquête terminée.</p>' + enqHtmlClas(v);
  const Q = (v.questions || []).map((x, k) => { const r = v.moi.reponses[k], deja = r !== null && r !== undefined, s = ENQ.sel[id + ":" + k];
    return '<li><p><b>' + (k + 1) + ".</b> " + esc(x.q) + '</p><div class="enq-ch" role="group" aria-label="Choix de la question ' + (k + 1) + '">' +
      x.choix.map((c, i) => '<button type="button" class="btn ghost" data-enq-c="' + k + "," + i + '" aria-pressed="' + (deja ? r === i : s === i) + '"' + (deja || ENQ.occupe ? " disabled" : "") + ">" + esc(c) + "</button>").join("") + "</div>" +
      (deja ? '<p class="enq-ok">🔒 Réponse validée</p>' : s !== undefined ? '<div class="btn-row"><button type="button" class="btn acc" data-enq-ok="' + k + '"' + (ENQ.occupe ? " disabled" : "") + ">✅ Valider « " + esc(x.choix[s]) + " »</button></div>" : "") + "</li>"; }).join("");
  return '<div class="enq-barre"><span>⏱️ <b data-enq-t="' + id + '">' + esc(enqDuree(enqEcoule(v))) + "</b> · " + enqRepondues(v) + "/" + n + " répondue" + (enqRepondues(v) > 1 ? "s" : "") + "</span>" +
    '<button type="button" class="btn ghost" data-enq-carte>🗺️ Voir la carte 3D</button></div><ol class="enq-q">' + Q + "</ol>";
}
/** 🏆 le classement en direct (mêmes codes que celui d'un jeu de Noël) : seulement ceux qui ont fini, bonnes réponses puis temps */
function enqHtmlClas(v) {
  const l = Array.isArray(v.classement) ? v.classement.filter(x => x && typeof x.nom === "string") : [], moi = enqMoi(), i = l.findIndex(x => x.nom === moi), MED = ["🥇", "🥈", "🥉"], P = [5, 3, 2, 1];
  const rang = i >= 0 ? '<p class="av-rang">' + (v.finie ? "Ton rang final" : "Ton rang") + " : <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + (i === 0 ? " 👑" : "") + "</p>" : "";
  const L = l.length ? '<ol class="av-clas-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (k < 3 ? " m" + (k + 1) : "") + '"><span class="av-pl">' + (MED[k] || k + 1 + "e") + '</span><span class="av-nm">' +
    esc(x.nom) + (x.nom === moi ? " <small>(toi)</small>" : "") + '</span><b class="av-sc">' + (typeof htmlAppareil === "function" ? htmlAppareil(x.app) : "") + esc((+x.bonnes || 0) + "/" + enqN(v) + " · " + enqDuree(x.s)) + (P[k] && !v.exemple ? " <small>· " + P[k] + " pt" + (P[k] > 1 ? "s" : "") + "</small>" : "") + "</b></li>").join("") + "</ol>"
    : '<p class="av-vide">Personne n\'a encore fini l\'enquête.</p>';
  return '<div class="av-clas"><div class="av-clas-h"><b>🏆 Classement ' + (v.finie ? "final" : "en direct") + "</b><small>" + (v.finie ? "l'enquête est fermée" : v.exemple ? "exemple" : "jusqu'au " + esc(enqJourTxt(v.ferme)) + ", 23 h 59") + " · le plus de bonnes réponses, puis le plus rapide</small></div>" + rang + L + "</div>";
}
/** pose le panneau dans une zone ; renvoie de quoi l'arrêter (comme un jeu de l'Avent) */
function enqPanneau(zone, id) {
  zone.classList.add("enq"); zone.dataset.enq = id; zone.innerHTML = enqHtml(id); zone._h = zone.innerHTML;
  if (!zone._enq) { zone._enq = true; zone.addEventListener("click", e => enqClic(e, zone)); }
  if (id !== "exemple") enqCharger(!enqDe(id) || enqDe(id).moi ? true : false);
  enqTic(); enqPill();
  return { stop() { zone.dataset.enq = ""; enqPill(); }, etat() { return enqDe(id); } };
}
function enqClic(e, zone) {
  const b = e.target.closest && e.target.closest("button"); if (!b || b.disabled) return; const id = zone.dataset.enq === "exemple" ? "exemple" : +zone.dataset.enq, d = b.dataset;
  if (d.enqGo !== undefined) enqAgir(id, { op: "debut", app: typeof appareilJeu === "function" ? appareilJeu() : "" });
  else if (d.enqC) { const [q, c] = d.enqC.split(",").map(Number); ENQ.sel[id + ":" + q] = c; enqMaj(); }
  else if (d.enqOk !== undefined) { const q = +d.enqOk, c = ENQ.sel[id + ":" + q]; if (c === undefined) return; delete ENQ.sel[id + ":" + q]; enqAgir(id, { op: "repondre", q, choix: c }); }
  else if (d.enqCarte !== undefined) enqVersCarte(id);
}
/** redessine les panneaux ouverts (seulement s'ils ont changé) */
function enqMaj() {
  document.querySelectorAll(".enq[data-enq]").forEach(z => { const v = z.dataset.enq; if (!v) return; const h = enqHtml(v === "exemple" ? "exemple" : +v); if (z._h !== h) { z.innerHTML = h; z._h = h; } });
  enqTic(); enqPill();
  try { if (typeof jxMajJouer === "function") jxMajJouer(); } catch (e) { }
}
/** ⏱️ le chrono qui tourne (une seule horloge, arrêtée quand plus rien ne l'affiche) */
function enqTic() {
  if (ENQ.tic) return;
  ENQ.tic = setInterval(() => {
    const els = document.querySelectorAll("[data-enq-t]"); let vu = false;
    els.forEach(x => { const id = x.dataset.enqT, v = enqDe(id === "exemple" ? "exemple" : +id); if (v && v.moi && !v.moi.fini) { vu = true; x.textContent = enqDuree(enqEcoule(v)); } });
    if (enqPill()) vu = true;
    if (!vu) { clearInterval(ENQ.tic); ENQ.tic = 0; }
  }, 1000);
}

/* ---------- 🗺️ aller voir la carte, puis revenir ---------- */
function enqVersCarte(id) {
  ENQ.pill = id;
  document.querySelectorAll(".av-case, .enq-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); });
  document.querySelectorAll(".av-ov").forEach(x => x.fermer ? x.fermer() : x.remove());
  try { if (typeof avToastDessus === "function") avToastDessus(); } catch (e) { }
  try { if (typeof jxChoisir === "function") jxChoisir("bourse"); ETAT.podium = "gp"; GP_ETAPE = null; ETAT.gp2d = "0"; ETAT.gpVue3 = "visite"; garder(); } catch (e) { }
  try { if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees"); } catch (e) { }
  setTimeout(() => { const p = document.querySelector("#gp-piste"); if (p) p.scrollIntoView({ block: "center", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); }, 300);
  enqPill(); enqTic();
}
/** la pastille flottante « 🔎 Enquête · 2/5 · ⏱️ » : rouvre les questions d'un toucher ; renvoie true si elle est affichée */
function enqPill() {
  const id = ENQ.pill, v = id ? enqDe(id) : null, ouvert = !!document.querySelector('.enq[data-enq="' + id + '"]');
  let p = document.querySelector(".enq-pill");
  if (!v || !v.moi || v.moi.fini || v.finie || ouvert) { if (p) p.remove(); if (v && (v.moi && v.moi.fini || v.finie)) ENQ.pill = null; return false; }
  if (!p) { p = document.createElement("button"); p.type = "button"; p.className = "enq-pill"; p.addEventListener("click", () => enqRouvrir(ENQ.pill)); document.body.appendChild(p); }
  p.textContent = "🔎 Enquête · " + enqRepondues(v) + "/" + enqN(v) + " · ⏱️ " + enqDuree(enqEcoule(v)) + " · Répondre ›";
  return true;
}
function enqRouvrir(id) {
  const v = enqDe(id);
  if (v && v.avent && typeof caseOuvrable === "function" && caseOuvrable(22) && typeof ouvrirCaseAvent === "function") { ouvrirCaseAvent(22); return; }
  enqOuvrir(id);
}
/** la fenêtre de l'enquête (2027 et l'exemple ; Noël vit dans sa case de l'Avent) : les codes d'une carte de l'Avent, sans la neige */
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

/* ---------- 🎮 2027 : la carte de 🎮 Jouer (du 16 au dernier jour du mois) ---------- */
function enqCarte2027(mois, j) {
  if (!(mois >= 202701 && mois <= 202712)) return "";
  const debut = mois * 100 + 16, nom = "L'enquête " + (typeof jxDuMois === "function" ? jxDuMois(mois) : "du mois"), dern = typeof jxDernier === "function" ? jxDernier(mois) : 28;
  const jours = "du 16 au " + dern + " " + (typeof MOIS !== "undefined" ? MOIS[mois % 100 - 1] : "");
  const tete = '<div class="jxf-h"><b>🔎 L\'enquête du mois</b><small>5 questions sur la carte 3D du mois, du 16 au dernier jour · le plus de bonnes réponses, puis le plus rapide' + (typeof JX_PTS === "string" ? esc(JX_PTS) : "") + "</small></div>";
  if (j < debut) return '<section class="jxf jxf-avenir" aria-label="' + esc(nom + " : ouvre le 16") + '">' + tete + '<div class="jxf-l"><span class="jxf-v" aria-hidden="true"><i>🔎</i><span class="jxf-c">🔒 ouvre le 16</span></span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) + "</small><small class=\"jxf-d\">🔒 les questions arrivent ce jour-là</small></span></div></section>";
  const v = enqDe(mois); let det = "🔎 Ouverte : 5 questions t'attendent", bt = "🔎 Enquêter";
  if (!v && ENQ.srv) det = "⏳ L'enquête de ce mois arrive bientôt";
  else if (v && v.moi && (v.moi.fini || v.finie)) { const k = (v.classement || []).findIndex(x => x.nom === enqMoi()); det = "✅ Fini : " + (v.moi.bonnes || 0) + "/5 · " + enqDuree(v.moi.s) + (k >= 0 ? " · " + (k ? k + 1 + "e" : "1er") : ""); bt = "Voir"; }
  else if (v && v.moi) { det = "⏱️ En cours : " + enqRepondues(v) + "/5 répondues"; bt = "Reprendre"; }
  else if (v && v.finie) { det = "L'enquête est fermée"; bt = "Voir"; }
  return '<section class="jxf jxf-ouvert" aria-label="' + esc(nom) + '">' + tete + '<div class="jxf-l"><span class="jxf-i" aria-hidden="true">🔎</span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) + '</small><small class="jxf-d">' + esc(det) + "</small></span>" +
    (v ? '<button type="button" class="btn acc jxf-b" data-jxenq="' + mois + '">' + bt + "</button>" : "") + "</div></section>";
}
