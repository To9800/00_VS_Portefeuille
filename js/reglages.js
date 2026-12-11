/* ============================================================
   📋 MON RELEVÉ DU MOIS (09/12/2026, Théo)
   En haut du bloc 👤 Moi des Réglages : l'état de MON relevé de fin de mois (bien arrivé ✓ / en attente / pas encore arrivé)
   et de la photo quotidienne de mon fichier. C'est la ligne de la tuile admin « 📋 État des relevés », pour moi seul.
   Le serveur (action monReleve, versus/MonReleve.js) ne regarde que le pilote du code : jamais l'état d'un autre,
   jamais un montant ni un % (seulement des états et des dates). Rien n'est gardé sur l'appareil.
   Serveur trop ancien (action inconnue) ou simulation : la carte reste cachée ou le dit, sans erreur.
   ============================================================ */
const MON_RELEVE = { rep: null, t: 0, enCours: false };
const MON_RELEVE_MS = 5 * 60 * 1000;   // comme le cache du serveur : un 2e ouvrir des Réglages ne redemande rien

/** le texte de la carte, à partir de la réponse du serveur (états et dates seulement) */
function texteMonReleve(r) {
  const R = r.releve || {}, P = r.photo || {}, mois = String(R.moisNom || "").replace(/ \d{4}$/, "");
  const de = /^[aeiouyéèh]/i.test(mois) ? "d'" + mois : "de " + mois;
  const PAR = { fichier: "par ton fichier", versus: "lu par le Versus", saisie: "saisi à la main", ancien: "repris de l'ancien relevé" };
  let ico, titre, sous;
  if (R.etat === "recu") { ico = "✅"; titre = "Mon relevé " + de + " est bien arrivé\u00a0✓"; sous = "Reçu" + (R.jour ? " le " + R.jour : "") + (PAR[R.par] ? " · " + PAR[R.par] : "") + "."; }
  else if (R.etat === "retard") { ico = "🔴"; titre = "Mon relevé " + de + " n'est pas encore arrivé"; sous = "Saisis-le toi-même avec le bouton ➕" + (estAdmin() ? "." : ", ou préviens Théo."); }
  else { ico = "⏳"; titre = "Mon relevé " + de + " : en attente"; sous = "Il arrive tout seul le soir du dernier jour ouvré du mois (vers 19 h)."; }
  // 10/12/2026 (Théo : carte plus compacte) : photo du jour et prochain relevé sur UNE ligne courte
  const PHOTO = { ok: "📸 Photo du jour ✓", retard: "📸 Dernière photo le " + P.date + " (en retard)",
    aucune: "📸 Aucune photo pour l'instant", pause: "📸 Photos pas encore lancées",
    illisible: "📸 Fichier illisible par le Versus", envoi: "📤 Envoi reçu le " + P.date,
    envoiAttendu: "📤 Aucun envoi reçu" };
  const photo = P.etat === "ok" && P.date ? "📸 Photo du " + P.date + " ✓" : PHOTO[P.etat] || "";
  return { ico, titre, sous, photo, prochain: r.prochain ? "Prochain : " + r.prochain : "", etat: r.etat === "rouge" ? "rouge" : r.etat === "ok" ? "ok" : "attente" };
}
function rendreMonReleve(el, r) {
  if (!r) { el.hidden = true; return; }
  if (r.message) { el.hidden = false; el.className = "rg-releve neutre"; el.innerHTML = '<span class="rg-r-ico" aria-hidden="true">' + (r.ico || "📋") + '</span><div><b>' + esc(r.message) + "</b></div>"; return; }
  const t = texteMonReleve(r);
  el.hidden = false; el.className = "rg-releve " + t.etat;
  el.innerHTML = '<span class="rg-r-ico" aria-hidden="true">' + t.ico + "</span><div><b>" + esc(t.titre) + "</b><small>" + esc(t.sous) + "</small>" +
    (t.photo || t.prochain ? '<p class="rg-r-l">' + [t.photo, t.prochain ? "🗓️ " + t.prochain : ""].filter(Boolean).map(esc).join(" · ") + "</p>" : "") + "</div>";
}
async function majMonReleve(forcer) {
  const el = document.getElementById("mon-releve"); if (!el) return;
  if (typeof SOURCE === "undefined" || SOURCE !== "api" || typeof D === "undefined" || !D || !D.session) { el.hidden = true; return; }   // pas connecté au serveur : rien à dire
  if (simulation()) { rendreMonReleve(el, { ico: "👁️", message: "Aperçu : l'état de ton relevé s'affiche hors simulation." }); return; }
  if (!forcer && MON_RELEVE.rep && Date.now() - MON_RELEVE.t < MON_RELEVE_MS) { rendreMonReleve(el, MON_RELEVE.rep); return; }
  if (MON_RELEVE.enCours) return;
  MON_RELEVE.enCours = true;
  if (!MON_RELEVE.rep) rendreMonReleve(el, { ico: "⏳", message: "Je regarde où en est ton relevé du mois…" });
  try {
    const r = await posterAdmin({ action: "monReleve" });
    if (r && r.ok && r.releve) { MON_RELEVE.rep = r; MON_RELEVE.t = Date.now(); rendreMonReleve(el, r); }
    else if (r && r.erreur === "format") { MON_RELEVE.rep = null; el.hidden = true; }   // serveur pas encore à jour : la carte reste cachée
    else if (!MON_RELEVE.rep) rendreMonReleve(el, { ico: "📴", message: "État de ton relevé indisponible pour l'instant." });
  } catch (e) { if (!MON_RELEVE.rep) el.hidden = true; }
  finally { MON_RELEVE.enCours = false; }
}

/* ============================================================
   👥 CODES DES JOUEURS dans 🔐 Connexion (09/12/2026, Théo : « visibles par moi seul, sans allumer le mode admin »)
   Construits dans la page SEULEMENT si le serveur a donné le rôle admin (roleAdminServeur, js/1-base.js), comme le bloc 🛠️ Admin :
   un joueur n'en a aucune trace. Mode admin éteint : toujours là (gestionAdmin ne dépend pas de l'interrupteur).
   Mêmes identifiants qu'avant (bloc-codes, liste-codes, bloc-nouvelle-cle, champ-nouvelle-cle, changer-cle) : la liste est remplie par
   chargerCodes / rendreCodes (js/1-base.js), la clé changée par l'écouteur « #changer-cle » (js/7-bilan.js, surClicAdmin accepte aussi #rg-codes).
   ============================================================ */
function htmlCodesConnexion() {
  return '<div class="rg-sous" id="rg-codes"><h5 class="rg-st">👥 Codes des joueurs</h5>' +
    '<p class="info">Visible par toi seul (clé d\'administration). Chaque code ouvre tout le classement, mais ne modifie que le relevé de sa personne. « Nouveau code » remplace l\'ancien, qui cesse aussitôt de marcher.</p>' +
    '<p class="info" id="rg-codes-note" hidden></p>' +
    '<div id="bloc-codes"><div id="liste-codes" class="codes"></div></div>' +
    '<div class="champ" id="bloc-nouvelle-cle"><label for="champ-nouvelle-cle">🔐 Changer ma clé d\'administration <small>(les codes des joueurs ne changent pas)</small></label>' +
    '<input id="champ-nouvelle-cle" type="password" autocomplete="new-password" placeholder="Nouvelle clé, 12 caractères minimum"><button class="btn ghost" type="button" id="changer-cle">Changer la clé</button></div></div>';
}
/** monte, met à jour ou retire la sous-partie (appelée par afficherTout et ouvrirReglages) */
function majCodesConnexion() {
  let blk = document.getElementById("rg-codes");
  const ok = typeof roleAdminServeur === "function" && roleAdminServeur();
  if (!ok) { if (blk) blk.remove(); return; }   // joueur : rien dans la page
  const cx = document.getElementById("regl-connexion"); if (!cx) return;
  if (!blk) { const t = document.createElement("div"); t.innerHTML = htmlCodesConnexion(); blk = t.firstElementChild; cx.appendChild(blk); }
  const gest = gestionAdmin() && SOURCE === "api", note = blk.querySelector("#rg-codes-note");
  ["#bloc-codes", "#bloc-nouvelle-cle"].forEach(s => { blk.querySelector(s).hidden = !gest; });
  note.hidden = gest; note.textContent = SOURCE !== "api" ? "📴 Hors connexion : les codes reviennent avec le réseau." : "👁️ Simulation en cours : les codes reviennent en « Le réel ».";
}

/* ============================================================
   📅 MON ANNÉE (09/12/2026, Théo) · en haut du bloc 👤 Moi, pour tous les joueurs
   Un résumé de MA saison en un coup d'œil, calculé avec ce que l'appli a déjà (aucun appel au serveur) :
   place au classement (championnat, js/3-podium.js), meilleure place, mois gagnés et podiums, défis réussis, objets gagnés (debloques),
   parties jouées (classement des jeux 2027 déjà chargé, JXS.r). Jamais un montant : des places et des nombres, seulement les miens.
   Aucun nom d'objet ni de défi (rien de secret). Donnée absente : la ligne est cachée. Avant le 1er janvier 2027 : « Ton année commence… ».
   Chaque ligne mène au bon écran (Podium, Butin, Jeux).
   ============================================================ */
function rangFr(n) { return n === 1 ? "1re" : n + "e"; }
function pluriel(n, un, plus) { return n + " " + (n > 1 ? plus : un); }
/** les lignes de « Mon année » ; null avant la saison */
function lignesMonAnnee(nom) {
  if (typeof saisonOuverte !== "function" || !saisonOuverte()) return null;
  const L = [], ys = anneesSaison(), y = ys[ys.length - 1];
  let c = null; try { c = championnat(y); } catch (e) { c = null; }
  if (c && c.mois.length && c.classement.includes(nom)) {
    const rg = c.classement.indexOf(nom) + 1, n = c.classement.length, t = c.tot[nom] || {};
    L.push({ ico: "🏁", txt: rangFr(rg) + " sur " + n + " au classement de la saison", va: "podium" }); L.court = rangFr(rg) + " sur " + n;
    let best = null; c.mois.forEach(m => { const p = m.places[nom]; if (p && (!best || p < best.p)) best = { p, k: m.k }; });
    if (best && c.mois.length > 1) L.push({ ico: "⭐", txt: "Meilleure place : " + rangFr(best.p) + " (fin " + MOIS_L[best.k % 100 - 1] + ")", va: "podium" });
    if (Number.isFinite(t.v) && Number.isFinite(t.pod)) L.push({ ico: "🏆", txt: t.v ? pluriel(t.v, "mois gagné", "mois gagnés") + " · " + pluriel(t.pod, "podium", "podiums") : t.pod ? pluriel(t.pod, "podium", "podiums") + " (pas encore de mois gagné)" : "Pas encore de podium : ça viendra !", va: "podium" });
  } else L.push({ ico: "🏁", txt: "Ta première place arrive avec le relevé de fin " + MOIS_L[new Date().getMonth()] + ".", va: "podium" });
  try { const s = succesDe(nom).length; L.push({ ico: "🏅", txt: s ? pluriel(s, "défi réussi", "défis réussis") : "Aucun défi réussi pour l'instant", va: "podium" }); } catch (e) { /* ligne cachée */ }
  try { const o = [...debloques(nom)].filter(k => { const i = k.indexOf("."); return !estDepart(k.slice(0, i), k.slice(i + 1)); }).length;
    L.push({ ico: "🎁", txt: o ? pluriel(o, "objet gagné", "objets gagnés") + " pour ton écurie" : "Pas encore d'objet gagné", va: "butin" }); } catch (e) { /* ligne cachée */ }
  try { if (typeof jxsSaison === "function" && jxsSaison() && typeof JXS !== "undefined" && JXS.r && Array.isArray(JXS.r.classement)) {
    const ess = jxsEssTps(jxsStats(JXS.r, false)).ess[nom], x = JXS.r.classement.find(z => z.nom === nom);
    if (x && x.pts) L.push({ ico: "🎮", txt: rangFr(x.rang) + " au classement des jeux" + (ess > 0 ? " · " + pluriel(ess, "partie jouée", "parties jouées") : ""), va: "jeux" });
    else if (ess > 0) L.push({ ico: "🎮", txt: pluriel(ess, "partie jouée", "parties jouées") + " aux jeux", va: "jeux" }); } } catch (e) { /* ligne cachée */ }
  return L;
}
/* 10/12/2026 (Théo) : « Mon année » est une tuile compacte (titre + une ligne courte), à côté de « 👤 Mon portrait » (.rg-duo).
   Toucher la tuile déplie le détail juste dessous (#mon-annee-l, replié à chaque ouverture des Réglages) ; chaque ligne mène au bon écran. */
function majMonAnnee() {
  const el = document.getElementById("mon-annee"), det = document.getElementById("mon-annee-l"); if (!el || !det) return;
  det.hidden = true; det.innerHTML = "";
  const nom = typeof moiVrai === "function" ? moiVrai() : ""; if (typeof D === "undefined" || !D || !nom || !D.personnes.some(p => p.nom === nom)) { el.hidden = true; return; }
  let L = null; try { L = lignesMonAnnee(nom); } catch (e) { L = []; }
  const an = (typeof anneesSaison === "function" && anneesSaison().slice(-1)[0]) || (typeof SAISON !== "undefined" ? SAISON.premiere : 2027);
  el.hidden = false;
  if (!L) { el.innerHTML = '<div class="rg-tuile rg-an-tuile"><b><span aria-hidden="true">📅</span> Mon année</b><small>Dès janvier ' + (typeof SAISON !== "undefined" ? SAISON.premiere : 2027) + "</small></div>"; return; }
  if (!L.length) { el.hidden = true; return; }
  el.innerHTML = '<button type="button" class="rg-tuile rg-an-tuile" id="mon-annee-b" aria-expanded="false" aria-controls="mon-annee-l"><b><span aria-hidden="true">📅</span> Mon année</b><small>' + esc(L.court ? L.court + " en " + an : "ta saison " + an) + ' <span class="rg-an-ch" aria-hidden="true">›</span></small></button>';
  det.innerHTML = '<ul class="rg-an-l">' + L.map(l => '<li><button type="button" class="rg-an-b" data-an-va="' + l.va + '"><span class="rg-an-i" aria-hidden="true">' + l.ico + "</span><span>" + esc(l.txt) + '</span><span class="rg-an-f" aria-hidden="true">›</span></button></li>').join("") + "</ul>";
}
document.addEventListener("click", ev => {
  const t = ev.target.closest && ev.target.closest("#mon-annee-b"); if (!t) return;
  const det = document.getElementById("mon-annee-l"), ouvre = det.hidden; det.hidden = !ouvre; t.setAttribute("aria-expanded", String(ouvre));
});
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-an-va]"); if (!b || !b.closest("#mon-annee-l")) return;
  const va = b.dataset.anVa; $("#reglages").hidden = true;
  try {
    if (va === "butin") voirButin("objets");
    else { stock.set("versus.podMode", va === "jeux" ? "jeux" : "bourse"); if (va === "jeux") stock.set("versus.jxOnglet", "classement");
      if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); window.scrollTo(0, 0); }
  } catch (e) { /* jamais bloquant */ }
});

/* ============================================================
   📍 POINTS DE CONTRÔLE dans ⚙️ Réglages › 👤 Moi (11/12/2026, Théo : « désactivable dans les paramètres, rangé au bon endroit »)
   Le point Linxea et le point PEA (moi.js) : seulement si mon fichier a l'enveloppe ; Oui / Non pour chacun (sur cet appareil).
   Désactivés par défaut, sauf si le fichier les active d'office (Kévin). Aucun montant ici : seulement le nom du point.
   ============================================================ */
function majPointsMoi() {
  const sec = document.getElementById("regl-profil"); if (!sec) return;
  let blk = document.getElementById("rg-points");
  const pts = window.Moi && typeof window.Moi.points === "function" ? window.Moi.points() : [];
  if (!pts.length) { if (blk) blk.remove(); return; }
  if (!blk) { blk = document.createElement("div"); blk.className = "champ"; blk.id = "rg-points"; const ap = document.getElementById("bloc-moi"); sec.insertBefore(blk, ap || null); }
  blk.innerHTML = '<label>📍 Points de contrôle <small>(dans Moi, sous l\'enveloppe : recopier ce qu\'affiche la banque, simple repère)</small></label>' +
    pts.map(p => '<div class="rg-pt"><span>' + esc(p.nom) + '</span><div class="chips" role="group" aria-label="' + esc(p.nom) + '">' +
      '<button class="chip" type="button" data-pt-k="' + p.k + '" data-pt-v="1" aria-pressed="' + p.actif + '">Oui</button>' +
      '<button class="chip" type="button" data-pt-k="' + p.k + '" data-pt-v="0" aria-pressed="' + !p.actif + '">Non</button></div></div>').join("");
  blk.querySelectorAll("[data-pt-k]").forEach(b => b.addEventListener("click", () => { window.Moi.basculerPoint(b.dataset.ptK, b.dataset.ptV === "1"); majPointsMoi(); }));
}
