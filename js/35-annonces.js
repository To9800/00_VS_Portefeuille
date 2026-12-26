/* ==========================================================================
   📣 L'ANNONCE DU 20 (Théo, 10/12/2026 : « l'annonce du 20 revient dans l'appli chaque mois de 2027 »)
   Le 20 de chaque mois, le programme du mois SUIVANT : le 20/1 annonce février, …, le 20/11 annonce décembre 2027 (pas d'annonce le 20/12/2027).
   L'annonce du 20/12/2026 (janvier) reste celle de la case 20 de l'Avent (js/10-avent.js, nouvelles règles, js/5-plateau.js) : rien ne change pour elle.
   ▸ À la première ouverture à partir du 20 (jusqu'à la fin du mois) : une petite fenêtre « 📣 Février se prépare » avec « 👀 Voir », une seule fois ;
     elle passe dans la file des fenêtres (js/26-file-du-1er.js, rang 45 : après les nouvelles règles du 20), jamais deux fenêtres ensemble.
   ▸ « Voir » (refait le 11/12/2026, Théo : « plus pour la Bourse que pour les jeux », plus court) : DEUX cartes (moteur ouvrirPaquetNv, js/5-plateau.js) :
     1. 🏁 la Bourse : ce qu'on peut faire dès le 20 pour le mois suivant (carte du mois, pronostic, pole, défi, circuit), bouton vers le Stand ;
     2. 🎮 les jeux : une ligne par jeu et sa date ; noms du grand et du petit jeu montrés dès le 20 (Théo), image FLOUTÉE en petit. Tout vient du code (PREPA).
   ▸ 🎮 Jeux › 🏆 Classement › « 📣 Annonces » (au-dessus de 📜 Mois passés, v23.10) : les annonces DÉJÀ PARUES (rien de futur, ni affiché ni dans la page), pour les revoir ;
     janvier (20/12/2026) y rouvre les nouvelles règles de la case 20 (11/12/2026).
   ▸ L'appli signale au serveur « annonce du mois K vue » (une fois par joueur et par annonce, action « annonces », serveur V184, Annonces.js) ;
     l'admin lit qui l'a vue et quand dans Réglages › 🛠️ Admin › 🗓️ Échéancier › 📣 Annonces (annAdminOuvrir). Jamais un montant.
   🔒 ANN_JOUEURS : false tant que Théo n'a pas validé les captures (l'admin seul la voit, comme les autres nouveautés).
   Test : outils-tests/tannonces-mois.js ; serveur : app_scripts/outils/tester-annonces.js
   ========================================================================== */
"use strict";
let ANN_JOUEURS = true;    // ✅ ouvert aux joueurs : captures validées par Théo (11/12/2026)
/** le calendrier des annonces : premier et dernier mois annoncés (janvier = l'annonce du 20/12/2026, case 20 de l'Avent : dans la liste seulement) ;
    📸 concours photo le 8 (Théo, 10/12/2026 : chaque mois ; 11/12/2026 : pas en décembre 2027) ;
    🧭 orientation du 16 (février : 14) au dernier jour, chaque mois (Théo, 25/12/2026) */
const ANN = { premier: 202701, dernier: 202712, photo: [202701, 202702, 202703, 202704, 202705, 202706, 202707, 202708, 202709, 202710, 202711], ori: [202701, 202702, 202703, 202704, 202705, 202706, 202707, 202708, 202709, 202710, 202711, 202712] };
const annPrec = k => k % 100 === 1 ? k - 89 : k - 1, annSuiv = k => k % 100 === 12 ? k + 89 : k + 1;
/** le jour où paraît l'annonce du mois k : le 20 du mois d'avant (aaaammjj) */
function annDate(k) { return annPrec(k) * 100 + 20; }
/** aujourd'hui (aaaammjj, Paris ; l'heure du serveur quand elle est connue, comme les jeux) */
function annAuj() { try { return typeof jxJour === "function" ? jxJour() : aujNum(); } catch (e) { return aujNum(); } }
/** l'annonce est-elle ouverte à ce téléphone ? (verrou ANN_JOUEURS ; l'admin la voit avant) */
function annVisible() { try { return ANN_JOUEURS === true || (typeof roleAdminServeur === "function" && roleAdminServeur()); } catch (e) { return false; } }
/** les annonces DÉJÀ PARUES, la plus récente d'abord (jamais une annonce future) */
function annParues() { const j = annAuj(), l = []; for (let k = ANN.premier; k <= ANN.dernier; k = annSuiv(k)) if (annDate(k) <= j) l.push(k); return l.reverse(); }
const annMois = k => MOIS_L[k % 100 - 1], annDu = k => /^[aeiouéè]/.test(annMois(k)) ? "d'" + annMois(k) : "de " + annMois(k);
const annMaj = t => t.charAt(0).toUpperCase() + t.slice(1);

/** l'annonce du jour à ouvrir toute seule : celle du mois prochain, du 20 au dernier jour du mois, pas encore montrée sur ce téléphone ; sinon 0 */
function annAVoir() {
  try {
    if (!annVisible() || typeof D === "undefined" || !D || !stock.get("versus.tuto1") || (typeof apercuSaison === "function" && apercuSaison())) return 0;
    const j = annAuj(), k = annSuiv(Math.floor(j / 100));
    if (k <= 202701 || k > ANN.dernier || j < annDate(k) || stock.get("versus.annonce." + k)) return 0;
    return k;
  } catch (e) { return 0; }
}
/** 🏁 ma place au championnat, en tête de la feuille Bourse (Théo, 11/12/2026) : « 3e · il te manque 4 pts sur Kévin »,
    « 1er · 6 pts d'avance sur Clément », ex æquo gérés. Seulement des POINTS de championnat (jamais un montant) ;
    "" si rien de vrai à dire (pas de saison, pas pilote) ; « tout le monde part à 0 » tant qu'aucun mois n'est compté. */
function annPlace(k) {
  try {
    const y = Math.floor(k / 100), moi = moiPilote();
    if (!moi || typeof championnat !== "function" || !saisonJouee() || estChauffe(y)) return "";
    const c = championnat(y), L = c.classement || [];
    if (!D.personnes.some(x => x.nom === moi)) return "";
    if (!c.mois.length) return "🏁 Tout le monde part à 0 point";
    if (!L.includes(moi)) return "";
    const pts = n => c.tot[n].pts, mp = pts(moi), rang = 1 + L.filter(n => pts(n) > mp).length, eq = L.filter(n => n !== moi && pts(n) === mp);
    const et = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "", pt = n => n + "\u00a0pt" + (n > 1 ? "s" : "");
    const place = (rang === 1 ? "1er" : rang + "e") + (eq.length ? " ex æquo" : "");
    if (rang === 1) {
      if (eq.length === L.length - 1) return "🏁 " + place + " : tout le monde à égalité, " + pt(mp);
      if (eq.length) return "🏁 " + place + " avec " + et(eq) + " · " + pt(mp);
      const p2 = Math.max(...L.filter(n => n !== moi).map(pts)), sec = L.filter(n => pts(n) === p2);
      return "🏁 " + place + " · " + pt(mp - p2) + " d'avance sur " + et(sec);
    }
    const p1 = pts(L[0]), tete = L.filter(n => pts(n) === p1);
    return "🏁 " + place + " · il te manque " + pt(p1 - mp) + " sur " + et(tete);
  } catch (e) { return ""; }
}
/** les DEUX cartes de l'annonce du mois k (Théo, 11/12/2026 : « c'était plus pour la Bourse que pour les jeux… juste un récap ») :
    1. 🏁 la Bourse : ce qui s'ouvre VRAIMENT le 20 pour le mois k (fenêtre des cartes moisCarteOuvert, pronostic et pole si leurs règles jouent ce mois-là,
       défi du mois, circuit et son piège ou sa règle spéciale : reglesDuMois) ; bouton vers le Stand ;
    2. 🎮 les jeux : une ligne par jeu avec sa date ; le nom du grand jeu et du petit jeu montrés dès le 20 (décision de Théo, 11/12/2026), image floutée en petit. */
function annCartes(k, o) {
  const g = GPS[circuitDe(k)] || { drap: "🏁", gp: "" }, m = annMois(k), y = Math.floor(k / 100), C = [];
  // 1 · 🏁 la Bourse
  const B = [], R = typeof reglesDuMois === "function" ? reglesDuMois(y, k) : null, act = id => typeof regleActive === "function" && regleActive(id, k);
  let bonus = false; try { bonus = typeof bonusDispo === "function" && bonusDispo(y, moiPilote(), k); } catch (e) { }
  B.push({ ico: "🃏", t: "Pose ta carte du mois", s: bonus ? "et ta carte bonus, en plus" : "Turbo, aspiration, pari… une par mois" });
  if (act("prono")) B.push({ ico: "🔮", t: "Ton pronostic", s: "qui gagne le mois ? le S&P 500 à plus de +1\u00a0% ?" });
  if (act("pole")) B.push({ ico: "🅿️", t: "La pole position", s: "ton chiffre pour le S&P 500 du mois" });
  if (act("duels")) B.push({ ico: "⚔️", t: "Un duel", s: "défie un pilote, le meilleur lui prend 1 point" });
  // 😈 janvier (annonce du 20/12) : le rival de la saison se choisit du 20 au 31 décembre
  try { if (k % 100 === 1 && typeof regleVisible === "function" && regleVisible("rival")) B.push({ ico: "😈", t: "Ton rival de la saison", s: "choisis-le en secret avant le 31 déc. · +3 si tu finis devant" }); } catch (e) { }
  if (R && R.df) B.push({ ico: R.df.ico, t: "Le défi du mois", s: R.df.txt + " (+1)" });
  const piege = R && (R.spe || R.pg);
  B.push({ ico: g.drap, t: g.gp, s: piege ? (R.spe ? "📅 règle spéciale : " : "🪤 piège : ") + piege.nom : "le circuit du mois" });
  const fin = typeof finFenetre === "function" ? finFenetre(k) : "";
  const place = o && o.apercu ? "" : annPlace(k);   // l'aperçu de l'admin : pas de ligne (rien de faux)
  C.push({ id: "bourse", vis: "🏁", h: 45, tete: place, t: "🏁 La Bourse " + annDu(k), ph: place ? "" : "Dès maintenant, prépare ton mois :", liste: B,
    q: "⏳ " + (place ? "dès maintenant et " : "") + "jusqu'au " + fin + " à 23 h 59 · tout est révélé le 1er " + m,
    boutons: '<button class="btn acc" type="button" data-nvs="1">Suite : les jeux du mois ›</button>' });   // Théo, 12/12 : « J'y vais » ici faisait sauter la 2e carte → le Stand est sur la dernière
  // 2 · 🎮 les jeux
  const J = [], P = typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux.filter(x => Math.floor(x.d / 100) === k) : [], de = t => P.find(x => x.type === t);
  const j8 = typeof SEM_JOURS !== "undefined" ? SEM_JOURS[0] : 8, jour = d => d % 100 === 1 ? "le 1er" : "le " + d % 100;
  const sansGrand = typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[k], gj = de("grand"), pj = de("petit"), fo = de("fouille"), en = de("enquete");
  if (sansGrand) J.push({ ico: "🎁", d: "le 1er", t: "Un mois spécial", s: "pas de grand jeu : une surprise" });
  else if (gj) J.push({ ico: gj.ico, d: jour(gj.d), t: gj.nom, s: "le grand jeu, tout le mois", img: "img/awards/jeu-" + k + ".webp" });
  if (pj) J.push({ ico: pj.ico, d: jour(pj.d), t: pj.nom, s: "le petit jeu", img: "img/pj/" + encodeURIComponent(pj.id) + ".webp" });
  if (ANN.photo.includes(k)) J.push({ ico: "📸", d: "le " + j8, t: "Le concours photo", s: "🥇 +3 · 🥈 +1" });
  if (fo && en && fo.d === en.d) J.push({ ico: "🗝️", d: jour(fo.d), t: "La fouille et l'enquête", s: "le trésor caché · " + (en.q || 3) + " questions" });
  else { if (fo) J.push({ ico: "🗝️", d: jour(fo.d), t: "La fouille", s: "le trésor caché" }); if (en) J.push({ ico: "🔎", d: jour(en.d), t: "L'enquête", s: (en.q || 3) + " questions sur la carte" }); }
  if (ANN.ori.includes(k)) J.push({ ico: "🧭", d: "le " + ori27Jour(k), t: "La course d'orientation", s: "6 balises, une photo mystère · 5·3·2·1" });
  J.sort((a, b) => (parseInt(a.d.slice(3), 10) || 0) - (parseInt(b.d.slice(3), 10) || 0));   // dans l'ordre des jours : l'enquête (le 12) avant la fouille (le 16)
  // janvier (le 20/12) : la promesse du 1er janvier, en une ligne (avant : la dernière carte du diaporama, Théo 15/12/2026)
  const qJ = k % 100 === 1 && Math.floor(k / 100) === 2027 ? "🎁 Et ce n'est que le début… Rendez-vous le 1er janvier : un grand jeu par univers, trophées en 4 vitrines, objets d'écurie" : "🎮 5·3·2·1 au classement des jeux · ouvert jusqu'à la fin du mois";
  C.push({ id: "jeux", vis: "🎮", h: 265, t: "🎮 Les jeux " + annDu(k), ph: "Le programme du mois :", liste: J, q: qJ,
    boutons: '<button class="btn acc" type="button" data-ann-stand>🃏 J\'y vais (le Stand)</button><button class="btn ghost" type="button" data-nv="ok">Compris 🏁</button>' });
  // 11/12/2026 : jamais un « % » seul à la ligne (espace insécable), même dans les textes venus des règles (défi…)
  const nb = t => typeof t === "string" ? t.replace(/ %/g, "\u00a0%").replace(/1er (?=[a-zéû])/g, "1er\u00a0") : t;
  C.forEach(c => { c.ph = nb(c.ph); c.q = nb(c.q); c.tete = nb(c.tete); (c.liste || []).forEach(x => { x.t = nb(x.t); x.s = nb(x.s); }); });
  return C;
}
/** « J'y vais » : ferme l'annonce et ouvre le Stand de la Bourse (là où l'on pose sa carte et son pronostic) */
function annAllerStand() {
  try { document.querySelectorAll(".ann-ov").forEach(x => x.fermer ? x.fermer() : x.remove()); } catch (e) { }
  try { if (typeof jxChoisir === "function") jxChoisir("bourse"); const r = typeof rappelCartes === "function" ? rappelCartes() : null; if (r) choisirSaison(r.y);
    ETAT.podium = "stand"; garder(); allerA("trophees"); if (typeof rendreTrophees === "function") rendreTrophees(); } catch (e) { }
}
document.addEventListener("click", ev => { if (ev.target.closest && ev.target.closest("[data-ann-stand]")) { ev.stopPropagation(); annAllerStand(); } }, true);
/** ouvre l'annonce du mois k (le paquet de cartes) ; o.apercu (admin) : rien n'est noté ni envoyé */
function annOuvrir(k, o) {
  o = o || {};
  // 15/12/2026 (Théo) : janvier (la case 20 de l'Avent) a maintenant les mêmes 2 cartes compactes que les autres mois (plus le diaporama des nouvelles règles)
  if (!o.apercu) { stock.set("versus.annonce." + k, "1"); annSignalerVue(k); }
  return ouvrirPaquetNv(annCartes(k, o), { titre: "📣 Annonce " + annDu(k), classe: "ann-ov" + (o.apercu ? " ann-apercu" : ""), apres: o.apres || (() => { try { if (typeof jxRendreAnnonces === "function") jxRendreAnnonces(); } catch (e) { } }) });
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
    '<p class="ann-tz-n">Tu la retrouveras dans 🎮 Jeux › 🏆 Classement › 📣 Annonces.</p></div>';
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
    const li = L.map((k, i) => { const g = GPS[circuitDe(k)] || { drap: "📣" }, vu = k === 202701 || !!stock.get("versus.annonceVue." + k) || !!stock.get("versus.annonce." + k), d = annDate(k), recent = Math.floor(aujNum() / 100) <= k;   // 🔗 2028 : une annonce de 2027 n'est plus « nouvelle » des années après   // janvier : vue dans la case 20 de l'Avent (11/12/2026)
      return '<li><span class="jxf-i" aria-hidden="true">' + g.drap + '</span><span class="jxf-t"><b>' + esc(annMaj(annMois(k))) + " " + Math.floor(k / 100) + (i === 0 && recent ? ' <em class="ann-new">nouvelle</em>' : "") + "</b><small>parue le 20 " + esc(MOIS_L[Math.floor(d / 100) % 100 - 1]) + (vu || !recent ? "" : " · pas encore vue") + "</small></span>" +
        '<button type="button" class="btn ' + (i === 0 ? "acc" : "ghost") + ' jxf-b" data-ann-voir="' + k + '" aria-label="Voir l\'annonce ' + esc(annDu(k)) + '">👀 Voir</button></li>'; }).join("");
    // v23.10 (Théo, 12/12 : « plus compactes, pour éviter que ça prenne trop de place ») : la dernière parue, les autres repliées sous « Voir les N précédentes »
    const lis = li.split("</li>").filter(Boolean).map(x => x + "</li>");
    return '<section class="jxf ann-liste ann-compact" data-jxb="ann" aria-label="Les annonces du 20">' + '<div class="jxf-h"><b>📣 Annonces</b><small>le programme du mois, paru le 20</small></div><ul class="jxf-ul ann-l">' + lis[0] + "</ul>" +
      (lis.length > 1 ? '<details class="ann-plus"><summary>Voir les ' + (lis.length - 1) + " précédente" + (lis.length > 2 ? "s" : "") + '</summary><ul class="jxf-ul ann-l">' + lis.slice(1).join("") + "</ul></details>" : "") + "</section>";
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
    const voir = '<button type="button" class="btn ghost ann-ap" data-ann-ap="' + k + '">👁️ Voir l\'annonce (aperçu, rien n\'est noté)</button>';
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
