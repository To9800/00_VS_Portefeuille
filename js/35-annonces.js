/* ==========================================================================
   📣 L'ANNONCE DU 20 (Théo, 10/12/2026 : « l'annonce du 20 revient dans l'appli chaque mois de 2027 »)
   Le 20 de chaque mois, le programme du mois SUIVANT : le 20/1 annonce février, …, le 20/11 annonce décembre 2027 (pas d'annonce le 20/12/2027).
   L'annonce du 20/12/2026 (janvier) reste celle de la case 20 de l'Avent (js/10-avent.js, nouvelles règles, js/5-plateau.js) : rien ne change pour elle.
   ▸ À la première ouverture à partir du 20 (jusqu'à la fin du mois) : une petite fenêtre « 📣 Février se prépare » avec « 👀 Voir », une seule fois ;
     elle passe dans la file des fenêtres (js/26-file-du-1er.js, rang 45 : après les nouvelles règles du 20), jamais deux fenêtres ensemble.
   ▸ « Voir » : le paquet de cartes à glisser (moteur commun ouvrirPaquetNv, js/5-plateau.js) : le grand jeu du 1er (image FLOUTÉE, nom secret
     jusqu'au 1er), le petit jeu du 8 (image floutée), 📸 le concours photo du 8, la fouille + l'enquête du 16, 🧭 la course d'orientation (mois pairs),
     puis le mois en bref. Tout vient du calendrier du code (SEM_JEUX, JX_FOUILLE, PREPA) : aucun nom de jeu, aucune énigme, aucun lieu.
   ▸ 🎮 Jeux › Jouer › « 📣 Annonces » : les annonces DÉJÀ PARUES (rien de futur, ni affiché ni dans la page), pour les revoir.
   ▸ L'appli signale au serveur « annonce du mois K vue » (une fois par joueur et par annonce, action « annonces », serveur V184, Annonces.js) ;
     l'admin lit qui l'a vue et quand dans Réglages › 🛠️ Admin › 🗓️ Échéancier › 📣 Annonces (annAdminOuvrir). Jamais un montant.
   🔒 ANN_JOUEURS : false tant que Théo n'a pas validé les captures (l'admin seul la voit, comme les autres nouveautés).
   Test : outils-tests/tannonces-mois.js ; serveur : app_scripts/outils/tester-annonces.js
   ========================================================================== */
"use strict";
let ANN_JOUEURS = false;   // ⚠️ false tant que Théo n'a pas validé sur captures (10/12/2026)
/** le calendrier des annonces : premier et dernier mois annoncés ; 📸 concours photo le 8 (Théo, 10/12/2026 : chaque mois ; décembre 2027 : question posée à Théo, pas annoncé) ;
    🧭 orientation du 22 au dernier jour, les mois pairs seulement */
const ANN = { premier: 202702, dernier: 202712, photo: [202702, 202703, 202704, 202705, 202706, 202707, 202708, 202709, 202710, 202711], ori: [202702, 202704, 202706, 202708, 202710] };
const annPrec = k => k % 100 === 1 ? k - 89 : k - 1, annSuiv = k => k % 100 === 12 ? k + 89 : k + 1;
/** le jour où paraît l'annonce du mois k : le 20 du mois d'avant (aaaammjj) */
function annDate(k) { return annPrec(k) * 100 + 20; }
/** aujourd'hui (aaaammjj, Paris ; l'heure du serveur quand elle est connue, comme les jeux) */
function annAuj() { try { return typeof jxJour === "function" ? jxJour() : aujNum(); } catch (e) { return aujNum(); } }
/** l'annonce est-elle ouverte à ce téléphone ? (verrou ANN_JOUEURS ; l'admin la voit avant) */
function annVisible() { try { return ANN_JOUEURS === true || (typeof roleAdminServeur === "function" && roleAdminServeur()); } catch (e) { return false; } }
/** les annonces DÉJÀ PARUES, la plus récente d'abord (jamais une annonce future) */
function annParues() { const j = annAuj(), l = []; for (let k = ANN.premier; k <= ANN.dernier; k = annSuiv(k)) if (annDate(k) <= j) l.push(k); return l.reverse(); }
const annDernier = k => new Date(Math.floor(k / 100), k % 100, 0).getDate();
const annMois = k => MOIS_L[k % 100 - 1], annDu = k => /^[aeiouéè]/.test(annMois(k)) ? "d'" + annMois(k) : "de " + annMois(k);
const annMaj = t => t.charAt(0).toUpperCase() + t.slice(1);

/** l'annonce du jour à ouvrir toute seule : celle du mois prochain, du 20 au dernier jour du mois, pas encore montrée sur ce téléphone ; sinon 0 */
function annAVoir() {
  try {
    if (!annVisible() || typeof D === "undefined" || !D || !stock.get("versus.tuto1") || (typeof apercuSaison === "function" && apercuSaison())) return 0;
    const j = annAuj(), k = annSuiv(Math.floor(j / 100));
    if (k < ANN.premier || k > ANN.dernier || j < annDate(k) || stock.get("versus.annonce." + k)) return 0;
    return k;
  } catch (e) { return 0; }
}
/** les cartes de l'annonce du mois k (rien de secret : des dates, des icônes, des images floutées) */
function annCartes(k) {
  const g = GPS[circuitDe(k)] || { drap: "🏁", gp: "" }, dern = annDernier(k), m = annMois(k), C = [], cal = [];
  const fouille = typeof jxFouilleDe === "function" ? jxFouilleDe(k) : { debut: k * 100 + 16 }, jf = fouille ? fouille.debut % 100 : 0;
  const enq = typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux.find(x => x.type === "enquete" && Math.floor(x.d / 100) === k) : { d: k * 100 + 16, q: 3 };
  const pj = typeof SEM_JEUX !== "undefined" ? SEM_JEUX[k] : null, j8 = typeof SEM_JOURS !== "undefined" ? SEM_JOURS[0] : 8;
  const sansGrand = typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[k];
  C.push({ id: "intro", vis: g.drap, h: 45, t: annMaj(m) + " se prépare", ph: "Voici le programme du mois prochain.", q: g.drap + " " + g.gp });
  if (sansGrand) { C.push({ id: "special", vis: "🎁", h: 290, t: "Un mois spécial", ph: "Pas de grand jeu en " + m + " : une surprise t'attend.", q: "🗓️ dévoilée le 1er " + m }); cal.push(["1er", "🎁", "la surprise"]); }
  else { C.push({ id: "grand", vis: "🎮", h: 265, img: "img/awards/jeu-" + k + ".webp", flou: "🔒 dévoilé le 1er", t: "Le grand jeu", ph: "Un nouveau jeu, tout le mois. Son nom reste secret jusqu'au 1er.", q: "🗓️ du 1er au " + dern + " " + m + " · 5·3·2·1 au classement 🎮" }); cal.push(["1er", "🎮", "le grand jeu"]); }
  if (pj) C.push({ id: "petit", vis: "🎲", h: 200, img: "img/pj/" + encodeURIComponent(pj) + ".webp", flou: "🔒 ouvre le " + j8, t: "Le petit jeu", ph: "Une partie rapide, à rejouer pour battre ton record.", q: "🗓️ du " + j8 + " à la fin du mois · 5·3·2·1 au classement 🎮" });
  const photo = ANN.photo.includes(k);
  if (photo) C.push({ id: "photo", vis: "📸", h: 330, g: "+2", t: "Le concours photo", ph: "Ta plus belle photo de la carte du mois.", q: "🗓️ le " + j8 + " · +2 au gagnant" });
  if (pj || photo) cal.push([String(j8), (pj ? "🎲" : "") + (photo ? "📸" : ""), pj && photo ? "petit jeu et photo" : pj ? "le petit jeu" : "la photo"]);
  if (fouille && enq && jf === 16) { C.push({ id: "fouille", vis: "🗝️", h: 150, t: "Fouille et enquête", ph: "Un trésor caché sur la piste et " + (enq.q || 3) + " questions sur la carte.", q: "🗓️ dès le 16 · 5·3·2·1 chacune" }); cal.push(["16", "🗝️🔎", "fouille et enquête"]); }
  else {
    if (fouille) { C.push({ id: "fouille", vis: "🗝️", h: 150, t: "La fouille", ph: "Un trésor caché sur la piste.", q: "🗓️ dès le " + jf + " · 5·3·2·1" }); cal.push([String(jf), "🗝️", "la fouille"]); }
    if (enq) { C.push({ id: "enquete", vis: "🔎", h: 175, t: "L'enquête", ph: (enq.q || 3) + " questions sur la carte du mois.", q: "🗓️ dès le " + enq.d % 100 + " · 5·3·2·1" }); cal.push([String(enq.d % 100), "🔎", "l'enquête"]); }
  }
  if (ANN.ori.includes(k)) { C.push({ id: "orientation", vis: "🧭", h: 20, t: "Course d'orientation", ph: "Trouve toutes les balises de la carte, le plus vite possible.", q: "🗓️ du 22 au " + dern + " " + m + " · comme un petit jeu" }); cal.push(["22", "🧭", "l'orientation"]); }
  C.push({ id: "bref", vis: "🗓️", h: 45, t: annMaj(m) + " en bref", ph: "Les rendez-vous du mois :", cal, calFin: "Tout reste ouvert jusqu'à la fin du mois.",
    boutons: '<button class="btn acc" type="button" data-nv="ok">Compris 🏁</button>' });
  return C;
}
/** ouvre l'annonce du mois k (le paquet de cartes) ; o.apercu (admin) : rien n'est noté ni envoyé */
function annOuvrir(k, o) {
  o = o || {};
  if (!o.apercu) { stock.set("versus.annonce." + k, "1"); annSignalerVue(k); }
  return ouvrirPaquetNv(annCartes(k), { titre: "📣 Annonce " + annDu(k), classe: "ann-ov" + (o.apercu ? " ann-apercu" : ""), apres: o.apres || (() => { try { if (typeof jxRendreAnnonces === "function") jxRendreAnnonces(); } catch (e) { } }) });
}
/** la petite fenêtre du 20 : « 📣 Février se prépare » + « 👀 Voir » (une seule fois) */
function annTeaser(k) {
  if (!k || document.querySelector(".ann-tz")) return false;
  stock.set("versus.annonce." + k, "1");
  const g = GPS[circuitDe(k)] || { drap: "📣" }, m = annMois(k);
  const o = document.createElement("div"); o.className = "tuto ann-tzo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "L'annonce du 20");
  o.innerHTML = '<div class="tuto-c ann-tz"><span class="tuto-k">📣 L\'annonce du 20</span><div class="tuto-i" aria-hidden="true">' + g.drap + "</div><h3>" + esc(annMaj(m)) + " se prépare</h3>" +
    '<p class="ann-tz-p">Le programme du mois prochain est arrivé : les jeux, les dates, ce qui t\'attend.</p>' +
    '<div class="btn-row"><button class="btn ghost" type="button" data-ann="tard">Plus tard</button><button class="btn acc" type="button" data-ann="voir">👀 Voir</button></div>' +
    '<p class="ann-tz-n">Tu la retrouveras dans 🎮 Jeux › Jouer › 📣 Annonces.</p></div>';
  document.body.appendChild(o);
  const fermer = () => o.remove();
  o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.querySelector('[data-ann="tard"]').addEventListener("click", fermer);
  o.querySelector('[data-ann="voir"]').addEventListener("click", () => { fermer(); annOuvrir(k); });
  try { o.querySelector('[data-ann="voir"]').focus({ preventScroll: true }); } catch (e) { }
  return o;
}
/** « annonce du mois k vue » au serveur : une fois par joueur et par annonce (jamais en simulation ni en aperçu) */
async function annSignalerVue(k) {
  try {
    if (typeof D === "undefined" || !D || (typeof simulation === "function" && simulation()) || stock.get("versus.annonceVue." + k)) return;
    const r = await posterAdmin({ action: "annonces", op: "vue", k }, 15000);
    if (r && r.ok) stock.set("versus.annonceVue." + k, "1");   // sinon (réseau, serveur pas à jour) : on réessaiera à la prochaine ouverture
  } catch (e) { /* jamais bloquant */ }
}
/** 🎮 Jeux › Jouer : la liste « 📣 Annonces » (seulement celles déjà parues) */
function annHtmlListe() {
  try {
    if (!annVisible() || (typeof apercuSaison === "function" && apercuSaison())) return "";
    const L = annParues(); if (!L.length) return "";
    const li = L.map((k, i) => { const g = GPS[circuitDe(k)] || { drap: "📣" }, vu = !!stock.get("versus.annonceVue." + k) || !!stock.get("versus.annonce." + k), d = annDate(k);
      return '<li><span class="jxf-i" aria-hidden="true">' + g.drap + '</span><span class="jxf-t"><b>' + esc(annMaj(annMois(k))) + " " + Math.floor(k / 100) + (i === 0 ? ' <em class="ann-new">nouvelle</em>' : "") + "</b><small>parue le 20 " + esc(MOIS_L[Math.floor(d / 100) % 100 - 1]) + (vu ? "" : " · pas encore vue") + "</small></span>" +
        '<button type="button" class="btn ' + (i === 0 ? "acc" : "ghost") + ' jxf-b" data-ann-voir="' + k + '" aria-label="Voir l\'annonce ' + esc(annDu(k)) + '">👀 Voir</button></li>'; }).join("");
    return '<section class="jxf ann-liste" aria-label="Les annonces du 20">' + '<div class="jxf-h"><b>📣 Annonces</b><small>le programme de chaque mois, paru le 20 du mois d\'avant</small></div><ul class="jxf-ul ann-l">' + li + "</ul></section>";
  } catch (e) { return ""; }
}
/** redessine la liste (après une annonce vue) sans toucher au reste de la page */
function jxRendreAnnonces() { try { const z = document.querySelector(".ann-liste"); if (z) z.outerHTML = annHtmlListe() || ""; } catch (e) { } }
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-ann-voir]"); if (!b) return;
  const k = +b.dataset.annVoir; if (annParues().includes(k)) annOuvrir(k);   // jamais une annonce pas encore parue
});

/* ---------- 👀 l'admin : qui a vu chaque annonce (Réglages › 🛠️ Admin › 🗓️ Échéancier › 📣 Annonces) ---------- */
const ANN_ADM = { r: null, t: 0 };
const annHeure = s => { const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(String(s || "")); return m ? "le " + +m[3] + "/" + +m[2] + " à " + +m[4] + " h " + m[5] : esc(s); };
function annHtmlAdmin(r) {
  const j = annAuj(), V = (r && r.vues) || {}, J = (r && Array.isArray(r.joueurs) && r.joueurs.length ? r.joueurs : ((typeof D !== "undefined" && D && D.personnes) || []).map(p => p.nom));
  const lignes = []; for (let k = 202701; k <= ANN.dernier; k = annSuiv(k)) lignes.push(k);
  const h = lignes.map(k => {
    const d = annDate(k), parue = d <= j, v = V[k] || {}, n = J.filter(x => v[x]).length, g = GPS[circuitDe(k)] || { drap: "📣" };
    const quand = (d % 100) + " " + MOIS[Math.floor(d / 100) % 100 - 1] + (Math.floor(d / 10000) !== 2027 ? " " + Math.floor(d / 10000) : "");
    const etat = !parue ? '<em class="ann-a">paraît le ' + esc(quand) + "</em>" : '<em class="ann-n' + (n === J.length && J.length ? " tous" : "") + '">vue par ' + n + "/" + J.length + "</em>";
    const qui = parue ? '<ul class="ann-qui">' + J.map(x => "<li>" + (v[x] ? "✅ <b>" + esc(x) + "</b> <small>" + annHeure(v[x]) + "</small>" : "⏳ <b>" + esc(x) + "</b> <small>pas encore</small>") + "</li>").join("") + "</ul>" : '<p class="info">Personne ne la voit avant le ' + esc(quand) + ".</p>";
    const voir = k === 202701 ? '<p class="info">C\'est l\'annonce de la case 20 de l\'Avent (les nouvelles règles de janvier).</p>' : '<button type="button" class="btn ghost ann-ap" data-ann-ap="' + k + '">👁️ Voir l\'annonce (aperçu, rien n\'est noté)</button>';
    return '<details class="ann-m' + (parue ? "" : " avenir") + '"><summary><span aria-hidden="true">' + g.drap + "</span><b>" + esc(annMaj(annMois(k))) + (k === 202701 ? " <small>· case 20 de l'Avent</small>" : "") + "</b>" + etat + "</summary>" + qui + voir + "</details>";
  }).join("");
  return '<p class="info">Le 20 de chaque mois, l\'annonce du mois suivant. Touche un mois pour voir qui l\'a vue et quand.' + (ANN_JOUEURS ? "" : " <b>🔒 Pour l'instant, toi seul la vois</b> (en attente de ton OK sur les captures).") + "</p>" +
    (r && r.erreur ? '<p class="info ann-err">⚠️ ' + esc(r.erreur) + "</p>" : "") + '<div class="ann-adm">' + h + "</div>";
}
async function annAdminOuvrir() {
  const z = document.getElementById("ann-adm-zone"); if (!z) return;
  if (!ANN_ADM.r || Date.now() - ANN_ADM.t > 60e3) {
    z.innerHTML = '<p class="info">⏳ Je demande au serveur qui a vu les annonces…</p>';
    let r = null; try { r = await posterAdmin({ action: "annonces", op: "lire" }, 15000); } catch (e) { r = null; }
    ANN_ADM.r = r && r.ok ? r : { erreur: r && r.erreur === "simulation" ? "En simulation, le serveur n'est pas appelé : la liste reste vide." : "Le serveur n'a pas répondu (ou il n'est pas encore à jour : il faut la V184)." }; ANN_ADM.t = Date.now();
  }
  z.innerHTML = annHtmlAdmin(ANN_ADM.r);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-ann-ap]"); if (b) annOuvrir(+b.dataset.annAp, { apercu: true }); });
