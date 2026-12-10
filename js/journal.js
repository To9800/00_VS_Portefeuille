/* Versus · 📜 LE JOURNAL DE L'APPLI (admin seulement ; Théo, 05/12/2026 : « voir tout ce qui se passe dans l'appli sans te demander à chaque fois »).
   Une rubrique du bloc 🛠️ Admin des Réglages (js/admin.js), juste sous 🩺 Santé. Une frise lisible au téléphone :
     ⚠️ Préparation : un jeu prévu dans les 30 jours à qui il manque quelque chose (js/preparation.js, fabriqué par outils-tests/preparation.js, sans réseau) ;
     ⏩ Voir l'appli au… : l'appli comme un joueur à une date (allerDateSim de js/admin.js : vue joueur datée, rien n'est envoyé, bandeau « 👁️ Aperçu au … ») ;
     🔜 Bientôt (le plus proche en haut) · 📍 Aujourd'hui · 🕰️ Déjà passé (le plus récent en haut) : le calendrier (grand jeu du 1er, petit jeu du 8,
       fouille du 16, annonce du 20 décembre 2026 seulement, fin de manche et course), la vie du jeu (courses gagnées, mois figés, rois, records) et la vie du serveur
       (rangements, versions, mouchard) ;
     🗄️ Archives : chaque mois figé ouvre ses classements dans 🎮 Jeux › 🏆 Classement › 📜 Archives, et 📊 Stats.
   Jamais un montant : des noms, des dates, des points de jeu. Le serveur ne donne son journal qu'à la clé d'administration (action « journal »,
   versus/Rangement.js) ; un joueur n'a ni la rubrique (le bloc admin n'est construit que pour le rôle admin du serveur) ni la réponse du serveur.
   Test : outils-tests/tjournal-admin.js */
"use strict";
const JN = { srv: null, etat: "", t: 0 };
const JN_FENETRE = 45, JN_ALERTE = 30;   // jours montrés dans « Bientôt » ; jours d'avance de l'alerte de préparation
const JN_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function jnNum(t) { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function jnDate(n) { return new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100, 12); }
function jnIso(n) { return Math.floor(n / 10000) + "-" + String(Math.floor(n / 100) % 100).padStart(2, "0") + "-" + String(n % 100).padStart(2, "0"); }
function jnCourt(n) { return (n % 100) + " " + ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][Math.floor(n / 100) % 100 - 1] + (Math.floor(n / 10000) !== new Date().getFullYear() ? " " + Math.floor(n / 10000) : ""); }
function jnPlus(n, j) { return jnNum(jnDate(n).getTime() + j * 864e5); }
function jnMoisDe(k) { return JN_MOIS[k % 100 - 1] + " " + Math.floor(k / 100); }
function jnDernier(k) { return k * 100 + new Date(Math.floor(k / 100), k % 100, 0).getDate(); }
/** ⚠️ les jeux prévus dans les JN_ALERTE prochains jours à qui il manque quelque chose */
function jnAlertes(auj) {
  const fin = jnPlus(auj, JN_ALERTE);
  return (typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux : []).filter(j => j.d >= auj && j.d <= fin && j.manque && j.manque.length);
}
/** le calendrier : [{ d, ico, txt, voir }] de debut à fin (aaaammjj), les deux inclus */
function jnCalendrier(debut, fin) {
  const l = [], TYPE = { grand: "grand jeu du mois", petit: "petit jeu du mois", fouille: "fouille du trésor", enquete: "enquête de la carte 3D" };
  (typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux : []).forEach(j => { if (j.d >= debut && j.d <= fin) l.push({ d: j.d, ico: j.ico, txt: "<b>" + esc(j.nom) + "</b> · " + TYPE[j.type] + " ouvre" + (j.type === "enquete" && j.q >= 5 && !(j.manque && j.manque.length) ? " · enquête prête : " + j.q + " questions" : "") + (j.manque && j.manque.length ? ' <span class="jn-manque">⚠️ manque : ' + esc(j.manque.join(", ")) + "</span>" : ""), voir: true }); });
  for (let k = Math.floor(debut / 100); k <= Math.floor(fin / 100); k = k % 100 === 12 ? k + 89 : k + 1) {
    const a = k * 100 + 20, f = jnDernier(k), s = k % 100 === 12 ? k + 89 : k + 1;
    if (a >= debut && a <= fin && k === 202612) l.push({ d: a, ico: "📣", txt: "Annonce des jeux de <b>" + esc(jnMoisDe(s)) + "</b> (noms et images floutées)", voir: true });
    if (f >= debut && f <= fin && k >= 202612 && k <= 202712) l.push({ d: f, ico: "🏁", txt: "Dernier jour de la manche de <b>" + esc(jnMoisDe(k)) + "</b> : le lendemain, la course se découvre", voir: true });
    const l1 = s * 100 + 1; if (l1 >= debut && l1 <= fin && k === 202612) l.push({ d: l1, ico: "🎆", txt: "<b>Début de la saison 2027</b> : les stats et le classement de Noël passent dans « Mois passés »", voir: true });
  }
  [[20261224, "🎄", "Dernier jour des jeux de Noël"], [20261225, "📜", "Les jeux de Noël entrent dans les archives"]].forEach(([d, i, t]) => { if (d >= debut && d <= fin) l.push({ d, ico: i, txt: esc(t), voir: true }); });
  const J = JN.srv && JN.srv.jauge, p = J && /^\d{4}-\d\d-\d\d$/.test(J.prochain || "") ? +J.prochain.replace(/-/g, "") : 0;
  if (p && p >= debut && p <= fin) l.push({ d: p, ico: "🧹", txt: "Prochain rangement du serveur (mois clos copiés dans « Archives »)" });
  return l.sort((a, b) => a.d - b.d);
}
/** 🎮 la vie du jeu, déjà passée : les courses gagnées (jamais sous le rideau), les mois de jeux figés (roi, records) */
function jnPasse(auj) {
  const l = [];
  try { if (typeof championnat === "function" && D && D.personnes) {
    const rid = typeof moisSousRideau === "function" ? moisSousRideau() : 0;
    [2026, 2027, 2028].forEach(y => { let et = []; try { et = etapesGP(y); } catch (e) { return; }
      for (let i = 1; i < et.length; i++) { const k = et[i].k; if (!k || (rid && k >= rid) || jnDernier(k) >= auj) continue;
        const g = mancheGP(et, i, k).arrivee, max = Math.max(0, ...Object.values(g)); if (!(max > 0)) continue;
        const v = Object.keys(g).filter(n => g[n] === max);
        l.push({ d: jnDernier(k), ico: "🏁", txt: "Manche de <b>" + esc(jnMoisDe(k)) + "</b> : " + esc(v.join(" et ")) + " gagne" + (v.length > 1 ? "nt" : "") + " la course (+" + max + " pts)" }); } });
    if (rid) l.push({ d: jnDernier(rid), ico: "🏁", txt: "Manche de <b>" + esc(jnMoisDe(rid)) + "</b> : la course t'attend (le résultat reste caché jusqu'à ce que tu la regardes)" });
  } } catch (e) { /* le reste du journal s'affiche quand même */ }
  try { const A = typeof JX_HISTO !== "undefined" && JX_HISTO.h ? JX_HISTO.h.archives || [] : [];
    A.forEach(m => { const fin = m.jours && m.jours.length ? m.jours[m.jours.length - 1] : 0, roi = m.final && m.final.roi && m.final.roi[0]; if (!fin) return;
      l.push({ d: fin, ico: m.cle === "noel2026" ? "🎄" : "📅", txt: "<b>" + esc(m.titre) + "</b> figé" + (roi ? " · roi : " + esc(roi.nom) + " (" + roi.pts + " pts)" : ""), arch: m.cle });
      (m.final && m.final.records || []).slice(0, 3).forEach(r => { const J = m.jeux && m.jeux[r.jeu]; if (J) l.push({ d: fin, ico: "🏆", txt: "Record « " + esc(J.nom) + " » : " + esc(r.nom) }); }); });
  } catch (e) { /* idem */ }
  try { ((JN.srv && JN.srv.journal) || []).forEach(e => { const d = +String(e.d || "").slice(0, 10).replace(/-/g, ""); if (d) l.push({ d, ico: e.t === "version" ? "🚀" : e.t === "rangement" ? "🧹" : "🖥️", txt: esc(e.x) + ' <small class="jn-h">' + esc(String(e.d).slice(11)) + "</small>", srv: true }); }); } catch (e) { /* idem */ }
  return l.filter(x => x.d <= auj).sort((a, b) => b.d - a.d);
}
function jnLigne(x, auj) {
  const voir = x.voir && x.d > auj ? '<button class="lien jn-voir" type="button" data-djour="' + jnIso(x.d) + '" aria-label="Voir l\'appli au ' + esc(jnCourt(x.d)) + '">⏩ Voir</button>' : "";
  const arch = x.arch ? '<button class="lien jn-voir" type="button" data-jn-arch="' + esc(x.arch) + '">📜 Ouvrir</button>' : "";
  return '<li class="jn-l' + (x.srv ? " srv" : "") + '"><span class="jn-d">' + esc(jnCourt(x.d)) + '</span><span class="jn-i" aria-hidden="true">' + x.ico + '</span><span class="jn-t">' + x.txt + "</span>" + voir + arch + "</li>";
}
function htmlJournal() {
  const auj = typeof aujNum === "function" ? aujNum() : jnNum(Date.now()), al = jnAlertes(auj), S = JN.srv;
  const venir = jnCalendrier(jnPlus(auj, 1), jnPlus(auj, JN_FENETRE)), passe = jnPasse(auj).slice(0, 40);
  const J = S && S.jauge, M = S && S.mouchard;
  let h = "";
  if (al.length) h += '<div class="jn-alerte" role="status"><b>⚠️ ' + al.length + " jeu" + (al.length > 1 ? "x" : "") + " pas prêt" + (al.length > 1 ? "s" : "") + " dans les " + JN_ALERTE + " jours</b><ul>" +
    al.map(j => "<li>" + j.ico + " <b>" + esc(j.nom) + "</b> (" + esc(jnCourt(j.d)) + ") : manque " + esc(j.manque.join(", ")) + "</li>").join("") + "</ul></div>";
  else h += '<p class="jn-ok">✅ Les jeux des ' + JN_ALERTE + " prochains jours sont prêts (fichier, image, serveur, test).</p>";
  h += '<div class="jn-voirau"><label for="jn-date">⏩ Voir l\'appli au…</label><input id="jn-date" type="date" value="' + jnIso(jnPlus(auj, 1)) + '"><button class="btn ghost" type="button" data-jn-voirau="1">Voir</button></div>' +
    '<p class="info adm-txt">Comme un joueur, ce jour-là, cadenas compris : rien n\'est enregistré. Un bandeau « 👁️ Aperçu au … » reste en haut, avec « Revenir au réel ».' + (adminActif() ? "" : " <b>Allume d'abord l'admin</b> (en haut du bloc).") + "</p>";
  h += '<div class="jn-frise"><div class="adm-etiq">🔜 Bientôt</div>' + (venir.length ? '<ol class="jn-liste">' + venir.map(x => jnLigne(x, auj)).join("") + "</ol>" : '<p class="info">Rien de prévu dans les ' + JN_FENETRE + " prochains jours.</p>") +
    '<p class="jn-auj">📍 Aujourd\'hui, ' + esc(jnCourt(auj)) + "</p>" +
    '<div class="adm-etiq">🕰️ Déjà passé</div>' + (passe.length ? '<ol class="jn-liste">' + passe.map(x => jnLigne(x, auj)).join("") + "</ol>" : '<p class="info">Rien encore.</p>') + "</div>";
  h += '<div class="adm-etiq">🖥️ Le serveur</div><div class="adm-boite jn-srv">' + (JN.etat === "attente" && !S ? '<p class="info">⏳ Lecture…</p>' : !S ? '<p class="info">' + esc(JN.etat === "echec" ? "Le serveur n'a pas répondu : réessaie plus tard." : "") + "</p>" :
    "<p>🚀 Version du serveur : <b>V" + esc(S.version) + "</b></p>" +
    (J ? "<p>📏 Remplissage : <b>" + String(J.pct).replace(".", ",") + " %</b> des 500 Ko · " + J.nCles + " clés · dernier rangement : " + esc(J.dernier || "aucun") + "</p>" : "") +
    (M ? "<p>🩺 Mouchard (7 jours) : " + (M.n ? "<b>" + M.n + " souci" + (M.n > 1 ? "s" : "") + "</b> (" + Object.keys(M.types).map(t => esc(t) + " " + M.types[t]).join(", ") + ")" : "rien à signaler") + "</p>" : "")) +
    '<p class="info jn-mail-txt">📧 Chaque lundi vers 9 h, le résumé du journal (semaine passée, semaine qui vient) part par mail, à toi seul.</p>' +
    '<div class="btn-row"><button class="btn ghost" type="button" data-jn-mail="1"' + (JN.mail === "attente" ? " disabled" : "") + ">📧 M'envoyer le résumé maintenant</button></div>" +
    (JN.mail && JN.mail !== "attente" ? '<p class="info" role="status">' + esc(JN.mail) + "</p>" : "") + "</div>";
  const A = typeof JX_HISTO !== "undefined" && JX_HISTO.h ? JX_HISTO.h.archives || [] : [];
  h += '<div class="adm-etiq">🗄️ Archives</div><div class="jn-arch">' + A.map(m => '<button class="chip" type="button" data-jn-arch="' + esc(m.cle) + '">' + (m.cle === "noel2026" ? "🎄 " : "📅 ") + esc(m.titre) + "</button>").join("") +
    '<button class="chip" type="button" data-jn-stats="1">📊 Stats</button></div>' + (A.length ? "" : '<p class="info">Les mois figés apparaîtront ici (Noël 2026 : le 25 décembre).</p>');
  return h;
}
function jnRendre() { const z = document.getElementById("jn-zone"); if (z) z.innerHTML = htmlJournal(); }
/** la rubrique s'ouvre : le journal du serveur (une lecture toutes les 2 min au plus) et les mois figés */
async function jnOuvrir() {
  jnRendre();
  try { if (typeof jxChargerHisto === "function") jxChargerHisto(); } catch (e) { /* sans les archives */ }
  setTimeout(jnRendre, 1500);
  if (JN.etat === "attente" || (JN.srv && Date.now() - JN.t < 120000) || typeof posterAdmin !== "function") return;
  JN.etat = "attente"; jnRendre();
  const r = await posterAdmin({ action: "journal" });
  if (r && r.ok) { JN.srv = r; JN.t = Date.now(); JN.etat = "ok"; } else JN.etat = "echec";
  jnRendre();
}
/** 📧 « M'envoyer le résumé maintenant » : le résumé du lundi, tout de suite, à l'admin seul (sujet « [Exemple] ») ; versus/JournalMail.js */
async function jnMail() {
  if (JN.mail === "attente" || typeof posterAdmin !== "function") return;
  JN.mail = "attente"; jnRendre();
  let r = null; try { r = await posterAdmin({ action: "journal", op: "mailExemple" }); } catch (e) { r = null; }
  JN.mail = r && r.ok && r.mail && r.mail.ok ? "✉️ Résumé envoyé : regarde ta boîte mail (sujet « [Exemple] 📜 Versus… »)." : "Le mail n'est pas parti : " + ((r && (r.message || (r.mail && r.mail.message))) || "le serveur n'a pas répondu") + ".";
  jnRendre();
}
/** 📜 un mois figé : 🎮 Jeux › 🏆 Classement › 📜 Archives, ce mois déplié */
function jnAllerArchives(cle) {
  try { $("#reglages").hidden = true; jxChoisir("jeux"); if (vueActive() !== "trophees") allerA("trophees");
    jxChoisirOnglet("classement"); JX_ARCHV.on = true; JX_ARCH[cle] = true; rendreTrophees();
    setTimeout(() => { const b = document.querySelector('#v-trophees [data-jxb="arch-' + cle + '"]'); if (b) b.scrollIntoView({ block: "start" }); }, 60); } catch (e) { /* jamais bloquant */ }
}
function jnAllerStats() {
  try { $("#reglages").hidden = true; jxChoisir("jeux"); if (vueActive() !== "trophees") allerA("trophees"); jxChoisirOnglet("stats"); rendreTrophees(); } catch (e) { /* jamais bloquant */ }
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-jn-arch], [data-jn-stats], [data-jn-voirau], [data-jn-mail]"); if (!b || !b.closest("#jn-zone")) return;
  if (b.dataset.jnMail) jnMail();
  else if (b.dataset.jnArch) jnAllerArchives(b.dataset.jnArch);
  else if (b.dataset.jnStats) jnAllerStats();
  else if (b.dataset.jnVoirau) { const v = (document.getElementById("jn-date") || {}).value; if (/^\d{4}-\d\d-\d\d$/.test(v || "") && typeof allerDateSim === "function") allerDateSim(v); }
});

/* ---------- 🧹 Rangement du serveur (Réglages › 🩺 Santé) : la jauge, l'essai, « Ranger maintenant » ---------- */
function htmlJauge(J, essai, rg) {
  if (!J) return '<p class="info">Jauge illisible.</p>';
  const ko = o => (Math.round(o / 102.4) / 10).toLocaleString("fr-FR") + " Ko", niv = J.pct >= 80 ? "rouge" : J.pct >= 60 ? "orange" : "vert";
  return '<div class="jauge-srv"><p class="info sante-titre">🧹 Le rangement du serveur</p>' +
    '<div class="jg-barre ' + niv + '" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + J.pct + '" aria-label="Remplissage du serveur"><i style="width:' + Math.min(100, J.pct) + '%"></i></div>' +
    '<p class="jg-chiffre"><b>' + String(J.pct).replace(".", ",") + " %</b> des 500 Ko · " + ko(J.octets) + " · " + J.nCles + " clés</p>" +
    '<ul class="jg-fam">' + J.familles.map(f => "<li><span>" + esc(f.lib) + '</span><b>' + ko(f.o) + "</b><small>" + f.n + " clé" + (f.n > 1 ? "s" : "") + "</small></li>").join("") + "</ul>" +
    (J.plusGrosse ? '<p class="info">La plus grosse valeur : ' + esc(J.plusGrosse.lib) + ", " + ko(J.plusGrosse.o) + " (" + J.plusGrosse.pct + " % de la limite de 9 Ko par valeur)</p>" : "") +
    '<p class="info">Dernier rangement : <b>' + esc(J.dernier || "jamais") + "</b> · prochain : <b>" + esc(J.prochain || "rien de prévu") + "</b> · " + (J.archives.lignes === null ? "Archives illisibles" : J.archives.lignes + " ligne" + (J.archives.lignes > 1 ? "s" : "") + " dans l'onglet « Archives »") + "</p>" +
    (J.aRanger.n ? '<p class="info">À ranger maintenant : ' + J.aRanger.n + " clé" + (J.aRanger.n > 1 ? "s" : "") + " (" + ko(J.aRanger.octets) + ", " + J.aRanger.mois.map(m => esc(jnMoisDe(m))).join(", ") + ")</p>" : "") +
    (essai ? '<p class="info">🔍 Essai : ' + (essai.n ? essai.n + " clé(s) partiraient (" + essai.mois.map(m => esc(jnMoisDe(m.mois)) + " : " + m.n).join(", ") + "). Rien n'a été touché." : "rien ne partirait aujourd'hui.") + "</p>" : "") +
    (rg ? '<p class="info">' + esc(rg.message || "") + "</p>" : "") +
    '<div class="btn-row"><button class="btn ghost" type="button" data-jg="essai">🔍 Essai (rien n\'est touché)</button><button class="btn ghost" type="button" data-jg="ranger"' + (J.aRanger.n ? "" : " disabled") + ">🧹 Ranger maintenant</button></div>" +
    '<p class="info">Après un premier « Ranger maintenant » fait à la main, chaque jour vers 9 h, les mois finis depuis plus de 7 jours sont copiés dans l\'onglet « Archives » du Sheet, la copie est relue, puis seulement retirée du serveur. Les écrans ne changent pas.</p></div>';
}
async function jgAction(op) {
  const z = $("#liaison-res"); if (!z) return;
  if (op === "jauge") z.innerHTML = '<p class="info">⏳ Lecture…</p>';
  const r = await posterAdmin({ action: "rangement", op: op });
  if (!r.ok) { z.innerHTML = '<p class="info">' + esc(r.message || "Lecture impossible.") + "</p>"; return; }
  z.innerHTML = htmlJauge(r.jauge, r.essai, r.rangement);
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("#liaison-rangement, [data-jg]"); if (!b || !b.closest("#regl-adm")) return;
  if (b.id === "liaison-rangement") jgAction("jauge"); else jgAction(b.dataset.jg);
});
