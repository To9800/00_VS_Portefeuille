/* Versus · jeu de plateau : pioche, étapes, règles, tutoriel, saisie (extrait d'index.html, V14.2). Les fichiers js/ se chargent dans l'ordre de leur numéro. */
"use strict";
/* ============================================================
   JEU DE PLATEAU · pioche, niveaux d'écurie, duels, mois spéciaux
   Tout se calcule à partir des relevés publics du Versus, de façon déterministe :
   chacun voit le même résultat sur son téléphone.
   ============================================================ */
const CARTES_BONUS = [
  { id: "undercut", ico: "✂️", nom: "Undercut", def: "Si ton mois est positif : +1 ; s'il dépasse +2 % : +2.", court: "+1 / +2 si ton mois monte", bonus: true },
  { id: "jaune", ico: "🟨", nom: "Drapeau jaune", def: "Si tu finis dernier du mois : +2 pour limiter la casse.", court: "+2 si tu finis dernier", bonus: true },
  { id: "safety", ico: "🚨", nom: "Safety car", def: "Si tu es à 5 points ou plus du leader avant ce mois : +2. Inactive en janvier (pas encore de classement).", court: "+2 si tu es loin du leader", bonus: true },
  { id: "arret", ico: "⏱️", nom: "Arrêt éclair", def: "Si tu finis mieux classé ce mois-ci que le mois d'avant : +2. Inactive en janvier (pas de mois d'avant).", court: "+2 si tu progresses", bonus: true }
];
/* ---------- Nouveautés au goutte-à-goutte : chaque règle s'ouvre à sa date ----------
   ouvre = premier mois où la règle compte. Elle est annoncée (et expliquée) le 20 du mois d'avant, à l'ouverture de sa fenêtre.
   v20.24 (Théo, choix C élargi) : pour le premier mois de la saison, seules les règles marquées « jouer » (à choisir pendant la fenêtre :
   carte, piège, mois spécial, défi, pronostic, pole, rival) sont annoncées le 20 décembre ; les autres le 1er janvier.
   Avant ça, on ne montre que son nom et son mois. Pour avancer ou repousser une étape : changer « ouvre ». */
const ETAPES = [
  { id: "pioche", ico: "🎴", nom: "Le rattrapage", ouvre: 202701, regle: "pioche", resume: "Tu finis dernier d'un mois ? Tu pioches une carte bonus (une fois par saison chacune), à jouer EN PLUS de ta carte du mois, dès la prochaine fenêtre des cartes (ouverte le 20) (une carte bonus par mois au plus). Tes cartes piochées t'attendent dans le Stand." },   // Théo, 26/11 : en plus, plus à la place
  { id: "monaco", ico: "🌑", nom: "L'éclipse", ouvre: 202701, quand: "juin 2027", regle: "speciaux", resume: "Un mois de la saison, une éclipse tombe sur le circuit : le dernier du championnat marque ses points de place en double, et au moins 2 (même s'il finit dernier du mois). La date est dans le calendrier du Grand Prix.", nomRevele: "Le Côté obscur", resumeRevele: "En juin, sur la Bataille spatiale : le dernier du championnat avant juin marque ses points de place en double, et au moins 2 (même s'il finit dernier du mois : 2 au lieu de 0)." },   // v17.5 : nom sans univers, mois corrigé (juin)
  { id: "pieges", jouer: true, ico: "🪤", nom: "Les pièges des circuits", ouvre: 202701, regle: "pieges", resume: "Chaque circuit sans mois spécial a son piège, une petite règle qui ne vaut que ce mois-là. Il s\'affiche dès le 20 du mois d\'avant, avec la carte." },
  { id: "gpspeciaux", jouer: true, ico: "📅", nom: "Les mois spéciaux", ouvre: 202701, regle: "speciaux", resume: "Certains mois ont une règle spéciale à la place du piège. Janvier : le vainqueur du mois marque +2 de plus." },   // v20.24 : annoncée le 20/12, donc sans la Finale (dévoilée plus tard) ; v17.5 : sans nom d'univers (révélation fin décembre)
  { id: "prono", jouer: true, ico: "🔮", nom: "Le pronostic du mois", ouvre: 202701, regle: "championnat", resume: "Avec ta carte (du 20 au dernier jour du mois) : qui gagne le mois (+1 si juste) et le S&P 500 fera-t-il plus de +1 % (+1 si juste). Secret jusqu'à la révélation, le 1er ; si les 5 ont joué avant, tout est dévoilé tout de suite et plus rien ne change." },
  { id: "pole", jouer: true, ico: "🅿️", nom: "La pole position", ouvre: 202701, regle: "championnat", resume: "Avec ton pronostic, donne ton chiffre pour le S&P 500 du mois (ex. +1,8 %). Le plus proche marque +1 (partagé en cas d'égalité)." },
  { id: "defi", jouer: true, ico: "🏁", nom: "Le défi du mois", ouvre: 202701, regle: "championnat", resume: "Chaque mois a son défi (battre le Nasdaq, faire mieux que l'or, finir positif…), annoncé le 20 du mois d'avant : +1 à chaque pilote qui le réussit." },
  { id: "rival", jouer: true, ico: "😈", nom: "Le rival de la saison", ouvre: 202701, regle: "championnat", resume: "Entre le 20 et le 31 décembre, choisis un rival secret. En fin de saison (fin décembre), si tu finis devant lui au championnat : +3. Révélé en décembre." },
  { id: "regularite", ico: "🛡️", nom: "Le trophée de la régularité", ouvre: 202712, regle: "speciaux", resume: "En fin de saison : +3 au pilote qui a fini le moins souvent dernier (départage : le plus de mois positifs ; si encore égalité, chacun prend +3)." },
  { id: "equipe", ico: "🤝", nom: "Le bonus d'équipe", ouvre: 202701, regle: "championnat", resume: "Si tous les pilotes battent le S&P 500 le même mois : +1 pour chacun." },
  { id: "serie", ico: "🔥", nom: "La série", ouvre: 202701, regle: "championnat", resume: "+1 à chaque 3e mois d'affilée sans finir dernier (3 mois, 6 mois…). La série repart de zéro dès que tu finis dernier ou que tu n'as pas de relevé ce mois-là." },
  { id: "finale", ico: "🏆", nom: "La Finale", ouvre: 202712, regle: "speciaux", resume: "Décembre, dernier mois de la saison : les points de place comptent double pour tout le monde." },
  { id: "duels", ico: "⚔️", nom: "Les duels", reserve: true, regle: "duels", resume: "Chaque mois, tu peux défier un rival, dans la même fenêtre que ta carte. Le meilleur du mois lui prend 1 point." },
  /* Réserve : des idées codées et prêtes, mais éteintes. Rien ne s'en voit, rien ne compte, tant que l'admin ne leur donne pas une date
     (Podium › tout en bas › « Règles et idées en réserve »). */
  { id: "niveaux", ico: "⭐", nom: "Les niveaux d'écurie", reserve: true, regle: "niveaux", resume: "Tes points de place et tes 🎯 donnent de l'XP. Chaque niveau gagné te fait piocher une carte bonus de plus." },
  { id: "atelier", ico: "🔧", nom: "L'atelier", reserve: true, regle: "niveaux", resume: "Chaque niveau te donne un point à placer en Moteur, Aéro ou Pneus, pour renforcer Turbo, Aspiration et Pneus pluie." }
];
function etape(id) { return ETAPES.find(e => e.id === id) || null; }
/** Mois d'ouverture : celui réglé par l'admin dans l'API s'il y en a un, sinon celui du calendrier */
function programmee(e) { const o = typeof D !== "undefined" && D && D.etapes && +D.etapes[e.id]; return o >= 202601 ? o : 0; }
function ouvreEtape(e) { return programmee(e) || e.ouvre || 999912; }
/** Règle en réserve : codée mais éteinte, tant que l'admin ne lui a pas donné de date */
function enReserve(e) { return !!(e && e.reserve && !programmee(e)); }
function etapesJeu() { return ETAPES.filter(e => !enReserve(e)); }
function annonceEtape(e) {
  const o = ouvreEtape(e);
  if (o === SAISON.premiere * 100 + 1 && !e.jouer && (!programmee(e) || programmee(e) === e.ouvre)) return o * 100 + 1;   // v20.24 : le 1er janvier (une autre date réglée par l'admin reprend la règle du 20)
  return cleMoins(o, 1) * 100 + 20;
}
/** Date d'annonce en clair : « 20 décembre 2026 », « 1er janvier 2027 » */
function dateAnnonce(e) { const a = annonceEtape(e), j = a % 100; return (j === 1 ? "1er" : String(j)) + " " + moisLong(Math.floor(a / 100)); }
/** La règle compte-t-elle pour le mois k ? (l'aperçu admin montre tout) */
function regleActive(id, k) { const e = etape(id); if (enReserve(e)) return false; if (apercuSaison()) return true; return !e || (!!k && k >= ouvreEtape(e)); }
/** La règle est-elle déjà annoncée (expliquée) ? */
function regleVisible(id) { const e = etape(id); if (enReserve(e)) return false; if (apercuSaison()) return true; return !e || aujNum() >= annonceEtape(e); }
function moisEtape(e) { return e.quand || moisLong(ouvreEtape(e)); }   // v17.5 : « quand » = le mois où la règle joue vraiment (l'éclipse : juin)
/** Les nouveautés pas encore annoncées : leur nom et leur mois, rien de plus */
function htmlProchainement(compact, replie) {
  const l = etapesJeu().filter(e => !regleVisible(e.id)); if (!l.length) return "";
  const adm = estAdmin(), tag = adm ? "button" : "span";
  // V16.23 : pendant la chauffe, pas de longue liste (les joueurs découvrent les bases) : quelques phrases d'accroche, la liste reste pour l'admin
  if (!adm) return "";   // v24.11 (Théo, 18/12/2026) : plus rien pour les joueurs (les règles s'annoncent le 20 de chaque mois) ; v17.15 (Théo) : rien sur ce qui arrive, on révélera au bon moment
  if (false) return '<div class="bientot teaser"><span class="bt-k">🎁 Le 1<sup>er</sup> janvier</span><p>Le championnat démarre, avec ' + l.length + ' nouveautés.</p><p><i>« Douze univers. Un seul champion. »</i><br><i>« Cinq tickets d\'or sont cachés quelque part. »</i><br><i>« Un drapeau changera de mains. »</i></p></div>';
  const pastilles = l.map(e => "<" + tag + ' class="bt-e"' + (adm ? ' type="button" data-etape="' + e.id + '"' : "") + "><i>" + (adm ? "🔒" : e.ico) + "</i><b>" + esc(e.nom) + "</b><em>" + esc(moisEtape(e).replace(/ \d{4}$/, "")) + "</em></" + tag + ">").join("");
  // Théo, 26/11 : dans le Stand, « Prochainement » est replié (fermé par défaut) : la fenêtre, les cartes et le pronostic d'abord
  if (replie) return '<details class="bientot-det"><summary>🎁 Prochainement <small>' + l.length + " nouveauté" + (l.length > 1 ? "s" : "") + " à venir</small></summary>" + '<div class="bientot">' + (adm ? '<span class="bt-k">admin : touche une règle pour la voir et régler sa date</span>' : "") + pastilles + "</div></details>";
  return '<div class="bientot' + (compact ? " compact" : "") + '"><span class="bt-k">🎁 Prochainement' + (adm ? " · admin : touche une règle pour la voir et régler sa date" : "") + "</span>" + pastilles + "</div>";
}
/* Admin : voir une règle à venir et régler sa date (enregistrée dans l'API, pour tout le monde) */
function ouvrirEtapeAdmin(id) {
  const e = etape(id); if (!e || !estAdmin()) return;
  const o = document.createElement("div"); o.className = "tuto"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  const base = new Date(), mois = []; for (let i = 0; i < 18; i++) { const d = new Date(base.getFullYear(), base.getMonth() + i, 1); mois.push(d.getFullYear() * 100 + d.getMonth() + 1); }
  const res = enReserve(e), cur = res ? (moisCarteOuvert() || prochaineFenetre().k) : ouvreEtape(e), visible = regleVisible(e.id), mo = moisCarteOuvert() || prochaineFenetre().k;
  o.innerHTML = '<div class="tuto-c etape-adm"><span class="tuto-k">Admin · ' + (res ? "🧪 en réserve, éteinte" : visible ? "déjà annoncée" : "🔒 pas encore visible") + '</span><div class="tuto-i">' + e.ico + "</div><h3>" + esc(e.nom) + "</h3><p>" + esc(e.resume) + "</p>" +
    (res ? '<p class="ea-date">En réserve : personne ne la voit, elle ne compte pas. Donne-lui une date pour la mettre en jeu ; elle sera annoncée le 20 du mois d\'avant.</p>'
      : '<p class="ea-date">S\'ouvre pour <b>' + esc(moisLong(cur)) + "</b>" + (visible ? "" : " · annoncée aux autres le " + esc(dateAnnonce(e))) + ".</p>") +
    '<label class="ea-l">Nouvelle date <select id="ea-mois">' + mois.map(k => '<option value="' + k + '"' + (k === cur ? " selected" : "") + ">" + esc(moisLong(k)) + "</option>").join("") + "</select></label>" +
    '<div class="btn-row"><button class="btn acc" type="button" data-ea="date">Enregistrer la date</button><button class="btn ghost" type="button" data-ea="maintenant">Ouvrir pour ' + esc(moisLong(mo).replace(/ \d{4}$/, "")) + "</button></div>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-ea="regle">Voir la règle complète</button><button class="btn ghost" type="button" data-ea="origine"' + (res ? " disabled" : "") + ">" + (e.reserve ? "Remettre en réserve" : "Date d'origine") + "</button></div>" +
    '<button class="lien" type="button" data-ea="fermer">Fermer</button></div>';
  document.body.appendChild(o);
  const fermer = () => o.remove();
  o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  const regler = async k => {
    fermer();
    if (SOURCE !== "api") { D.etapes = Object.assign({}, D.etapes || {}); if (k) D.etapes[e.id] = k; else delete D.etapes[e.id]; MEMO_SAISON = { d: null, m: {} }; toast("Aperçu : date réglée sur cet appareil seulement."); rendreVue(vueActive()); majRappels(); return; }
    const rep = await posterAdmin({ action: "etapes", id: e.id, ouvre: k || null });
    toast(rep.message || (rep.ok ? "Enregistré." : "Impossible d'enregistrer."));
    if (rep.ok) { D.etapes = rep.etapes || {}; stock.set(CLES.cache, JSON.stringify(D)); MEMO_SAISON = { d: null, m: {} }; rendreVue(vueActive()); majRappels(); }
  };
  o.querySelector('[data-ea="date"]').addEventListener("click", () => regler(+o.querySelector("#ea-mois").value));
  o.querySelector('[data-ea="maintenant"]').addEventListener("click", () => regler(mo));
  o.querySelector('[data-ea="origine"]').addEventListener("click", () => regler(null));
  o.querySelector('[data-ea="regle"]').addEventListener("click", () => { fermer(); if (e.reserve) ouvrirReserve(); else ouvrirRegles(e.regle, true); });
  o.querySelector('[data-ea="fermer"]').addEventListener("click", fermer);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-etape]"); if (b) { ev.preventDefault(); const r = document.querySelector(".regles"); if (r) { r.remove(); document.documentElement.classList.remove("fige"); } ouvrirEtapeAdmin(b.dataset.etape); } });
/* ---------- Admin : règles et idées en réserve ----------
   Tout ce qui a été imaginé reste dans le code. Ici : ce qui est en jeu (et quand), ce qui dort (et comment le réveiller),
   les réglages chiffrés, et les idées pas encore codées. Les autres joueurs ne voient jamais cette page. */
const IDEES_FUTURES = [
  ["🗺️", "Circuit bonus", "Le mois où quelqu'un décroche un exclusif, un Grand Prix spécial remplace la ville du mois."],
  ["🔁", "Saison 2 : nouveaux tracés", "D'autres villes ou les mêmes villes à l'envers, pour renouveler la course chaque saison."],
  ["🎴", "Nouvelles cartes", "Ajouter une carte à la main de base ou à la pioche (une seule à la fois, pour garder le jeu lisible)."]
];
function ouvrirReserve() {
  if (!adminActif()) return;
  const o = document.createElement("div"); o.className = "regles"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Règles et idées en réserve");
  const auj = aujNum();
  const etat = e => enReserve(e) ? "🧪 en réserve" : regleActive(e.id, Math.floor(auj / 100)) ? "✅ en jeu depuis " + moisLong(ouvreEtape(e)) : regleVisible(e.id) ? "📣 annoncée · compte dès " + moisLong(ouvreEtape(e)) : "🔒 " + moisLong(ouvreEtape(e)) + " (annoncée le " + dateAnnonce(e) + ")";
  const ligne = e => '<li><button type="button" class="lien" data-etape="' + e.id + '">' + e.ico + " " + esc(e.nom) + "</button> · <small>" + esc(etat(e)) + "</small><br><small>" + esc(e.resume) + "</small></li>";
  const tmp = document.createElement("div"); tmp.innerHTML = htmlRegles(true, true);
  const sect = id => { const x = tmp.querySelector("#rg-" + id); return x ? x.outerHTML.replace('id="rg-', 'id="rs-') : ""; };
  const reserve = ETAPES.filter(e => e.reserve);
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🧪 Règles et idées en réserve</b><button class="icon-btn rg-x" type="button" id="rg-x" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
    '<p class="rg-admin">👀 Admin seulement. On commence simple ; tout le reste est codé et attend ici. Touche une règle pour lui donner une date (elle sera annoncée le 20 du mois d\'avant) ou la remettre en réserve.</p>' +
    '<section class="rg-s"><h4>✅ En jeu</h4><ul><li>🏁 Championnat : ' + baremeAffiche().join(" · ") + ' points, +1 🎯 si tu bats l\'indice.</li><li>🏎️ Grand Prix : une manche par mois sur un circuit à thème, départ dans l\'ordre du championnat, le meilleur du mois boucle le tour.' + "</li><li>🃏 Main de base : " + CARTES.map(c => c.ico + " " + esc(c.nom)).join(", ") + " (une par mois, rejouables mais pas deux mois de suite ; le Pari prévient sa cible ; une carte bonus se joue en plus).</li><li>⚔️ Duels et 🎴 rattrapage : dès janvier 2027.</li><li>🏆 Trophées : 🏆 12 trophées + le Gant de l'infini, 🔍 secrets (doré au 1er, argenté du 2e au 5e), ⚔️ titres qu'on se vole (🚩 Drapeau de tête, 🔥 Flamme, 🚀 Fusée, aucun point), Premier millionnaire → objets d'écurie.</li><li>🏎️ Écurie : cosmétiques seulement.</li></ul>" +
      "<p><b>Calendrier des nouveautés</b></p><ul>" + etapesJeu().map(ligne).join("") + "</ul></section>" +
    '<section class="rg-s"><h4>🧪 En réserve <small>codé, éteint</small></h4><ul>' + reserve.map(ligne).join("") + "</ul>" +
      "<p><b>Ce qu'elles font, en détail</b> (le texte que les joueurs liront si tu les mets en jeu) :</p>" + sect("niveaux") + "</section>" +
    '<section class="rg-s"><h4>⚙️ Réglages actuels</h4><ul><li>Points de place : ' + baremeAffiche().join(" · ") + ' ; 🎯 : +1 (Turbo : +3) ; +2 en avril et en décembre (Turbo : +4).</li><li>Course : une manche par mois, départ dans l\'ordre du championnat ; le meilleur du mois boucle un tour.' + "</li><li>Gain maximum d'une carte : +" + PLAFOND_CARTE + ".</li><li>Duels : +1 / −1, un seul par paire et par mois ; égalité = 0 (Pari aussi).</li><li>Côté obscur : le dernier du championnat ×2, 2 au moins (en juin) ; Finale : tout le monde ×2 en décembre.</li><li>Rattrapage : 1 carte bonus quand tu finis dernier (4 cartes bonus, mélangées par pilote et par saison), jouée en plus de la carte du mois (une par mois au plus).</li><li>Niveaux (en réserve) : " + XP_NIVEAU + " XP par niveau, niveau " + NIV_MAX + " au plus ; atelier : +1 par niveau sur une carte, 2 au plus.</li></ul><p class=\"rg-admin\">Pour changer un chiffre : une session de modification (constantes en haut des règles dans le code).</p></section>" +
    '<section class="rg-s"><h4>💡 Idées à creuser <small>pas encore codées</small></h4><ul>' + IDEES_FUTURES.map(([i, t, d]) => "<li><b>" + i + " " + esc(t) + "</b> : " + esc(d) + "</li>").join("") + "</ul></section>" +
    "</div></div>";
  document.body.appendChild(o); document.documentElement.classList.add("fige");
  const fermer = () => { o.remove(); document.documentElement.classList.remove("fige"); };
  o.addEventListener("click", e => { if (e.target === o) fermer(); });
  o.querySelector("#rg-x").addEventListener("click", fermer);
}
/* Annonce d'une nouvelle règle, une fois, le jour où elle s'ouvre */
function nouveautesAVoir() {
  if (typeof D === "undefined" || !D || apercuSaison() || !saisonVisible()) return [];
  const neuf = aujNum() >= BOURSE_SIMPLE_DES * 100 + 1;   // 🔗 2028 (décision 7) : pas de diaporama des règles de 2027 sur un appareil neuf ; seules des étapes annoncées dès 2028 passeraient
  // v24.18 (Théo, 19/12/2026) : l'annonce du 20/12 ne s'ouvre JAMAIS toute seule ; elle s'ouvre seulement quand on touche « 📣 Voir l'annonce » sur la case 20 de l'Avent (js/10-avent.js)
  const du20 = (SAISON.premiere - 1) * 10000 + 1220;
  return etapesJeu().filter(e => regleVisible(e.id) && !stock.get("versus.nouveaute." + e.id) && annonceEtape(e) !== du20 && (!neuf || annonceEtape(e) >= BOURSE_SIMPLE_DES * 100 + 1));
}
/* v20.96 (Théo, 26/11) · « NOUVELLES RÈGLES » en PAQUET DE CARTES à glisser, façon « stories » (avant : une longue liste que personne ne lisait).
   Une règle par carte : un grand visuel, un titre de 2 à 4 mots, UNE phrase de 10 mots au plus, le gain en gros (« +1 », « ×2 »…).
   On glisse ou on touche à droite → suivante, à gauche → précédente (flèches du clavier aussi) ; les points en haut montrent où on en est ; « Passer » ferme.
   La dernière carte : « Et ce n'est que le début… » (seulement le 20/12, jamais le 1/1) ou « C'est parti ! », avec « Compris 🏁 » et « 📖 Toutes les règles ».
   LE CONTENU NE CHANGE PAS : les cartes sont celles que nouveautesAVoir() donne à la date (regleVisible, rien avant l'heure) ; le texte complet reste dans 📖 Règles.
   Les faits (points, dates) sont les mêmes que les « resume » d'ETAPES : si une valeur change là-haut, la changer ici aussi. */
const NV_CARTES = {
  pieges: { t: "Les pièges", ph: "Chaque circuit cache une règle, valable un mois" },
  gpspeciaux: { v: "🗓️", t: "Les mois spéciaux", ph: "Janvier : le vainqueur du mois gagne en plus", g: "+2" },
  prono: { t: "Le pronostic", ph: "Qui gagne le mois ? Le S&P passe +1 % ?", g: "+1 · +1", q: "🗓️ du 20 à la fin du mois · révélé le 1er" },
  pole: { t: "La pole position", ph: "Le chiffre du S&P le plus proche", g: "+1", q: "🗓️ avec ton pronostic" },
  defi: { t: "Le défi du mois", ph: "Battre le Nasdaq, faire mieux que l'or…", g: "+1", q: "🗓️ annoncé le 20 du mois d'avant" },
  rival: { t: "Le rival", ph: "Choisis-le en secret, finis la saison devant lui", g: "+3", q: "🗓️ choix du 20 au 31 décembre" },
  pioche: { t: "Le rattrapage", ph: "Dernier du mois ? Une carte bonus en plus", g: "+1 carte" },
  monaco: { v: "🌗", t: "L'éclipse", ph: "Un mois, le dernier du championnat marque double", g: "×2", q: "🛟 2 points au moins", vR: "🌑", tR: "Le Côté obscur", phR: "En juin, le dernier du championnat marque double" },
  equipe: { t: "Le bonus d'équipe", ph: "Tout le monde bat le S&P le même mois", g: "+1 chacun" },
  serie: { t: "La série", ph: "Trois mois d'affilée sans finir dernier", g: "+1" },
  regularite: { t: "La régularité", ph: "En fin de saison : le moins souvent dernier", g: "+3" },
  finale: { t: "La Finale", ph: "Décembre : les points de place comptent double", g: "×2" },
  duels: { t: "Les duels", ph: "Défie un rival : le meilleur lui prend un point", g: "+1" },
  niveaux: { t: "Les niveaux", ph: "Tes points donnent de l'XP, puis des cartes", g: "⭐" },
  atelier: { t: "L'atelier", ph: "Chaque niveau renforce une de tes cartes", g: "+1" }
};
/** v20.58 · le piège ou la règle spéciale du mois k (saison 2027 et après), lus dans PIEGES et moisSpecial : toujours les règles à jour.
    La Finale n'y figure qu'une fois annoncée (le 20 novembre) ; avant, décembre garde le Rassemblement des héros. */
function regleCircuit(k) {
  if (!k || Math.floor(k / 100) < SAISON.premiere) return null;
  const y = Math.floor(k / 100), g = GPS[circuitDe(k)], sp = moisSpecial(y, k, !regleVisible("finale")), pg = sp ? null : PIEGES[circuitDe(k)], r = sp || pg;
  return g && r ? { k, g, r, spe: !!sp } : null;
}
/** une seule icône quand le piège a la même que le circuit (mai : 🌿) */
function icoCircuit(c) { return c.r.ico === c.g.drap ? "" : c.r.ico + " "; }
/** les cartes du paquet, dans l'ordre : une par règle, puis (le 1/1) les 12 circuits, puis la carte de fin */
function cartesNouveautes(l) {
  const y = SAISON.premiere, vingt = (y - 1) * 10000 + 1220, premier = y * 10000 + 101, revele = saisonJouee();
  const lotVingt = l.some(e => annonceEtape(e) === vingt), lotPremier = revele && l.some(e => annonceEtape(e) === premier);
  const c = l.map(e => { const f = NV_CARTES[e.id] || {}, mots = String(e.resume || "").split(/\s+/);
    return { id: e.id, vis: (revele && f.vR) || f.v || e.ico, t: (revele && f.tR) || f.t || (revele && e.nomRevele) || e.nom, ph: (revele && f.phR) || f.ph || mots.slice(0, 9).join(" ") + (mots.length > 9 ? "…" : ""), g: f.g || "", q: f.q || "", regle: e.regle }; });
  if (lotVingt && !revele) c.push(   // v21.38 (Théo, 01/12) : deux cartes pour que personne ne soit perdu en janvier (deux phrases chacune, le détail reste dans 📖 Règles)
    { id: "coupe", vis: "🏆", t: "La Coupe brisée", ph: "Chaque trésor trouvé te donne un éclat de la Coupe.", q: "Réunis les 12 : ensemble, ils cachent une dernière énigme." },
    { id: "minijeux", vis: "🎮", t: "Grand jeu du mois", ph: "Chaque univers a son jeu, dévoilé le 1er du mois.", q: "5·3·2·1 au classement des jeux 🎮, plus des trophées, des surnoms du mois, des objets d'écurie.",
      // v22.37 (Théo, 08/12) : le calendrier du mois, en clair
      cal: [["1er", "🎮", "le grand jeu"], ["8", "🗝️", "la fouille et le concours photo"], ["12", "🔎", "l'enquête"], ["16", "🎲", "le petit jeu et la course d'orientation"]], calFin: "Tout reste ouvert jusqu'à la fin du mois." });
  if (lotPremier) c.push({ id: "circuits", y });
  c.push({ id: "fin", promesse: lotVingt && !revele, lancement: lotVingt || lotPremier });
  return { c, lotPremier };
}
/** v22.37 · le calendrier d'un mois de jeux (carte « Grand jeu du mois ») : « Le 1er le grand jeu, le 8 la fouille et le concours photo, le 12 l'enquête, le 16 le petit jeu et la course d'orientation · tout reste ouvert jusqu'à la fin du mois. » */
function htmlCalNv(c) {
  const phrase = c.cal.map(x => "Le " + x[0] + " " + x[2]).join(", ") + " · " + c.calFin.charAt(0).toLowerCase() + c.calFin.slice(1);
  return '<div class="nvs-cal" role="group" aria-label="' + esc(phrase) + '"><ol>' + c.cal.map(x => '<li><b>Le ' + esc(x[0]) + '</b><i aria-hidden="true">' + x[1] + "</i><small>" + esc(x[2]) + "</small></li>").join("") + "</ol>" +
    '<p class="nvs-cal-fin">⏳ ' + esc(c.calFin) + "</p></div>";
}
/** 📣 (11/12/2026) une liste compacte dans une carte (l'annonce du 20) : [{ ico, d (date), t (titre), s (détail), img (vignette floutée) }] */
function htmlListeNv(l) {
  return '<ul class="nvs-liste' + (l.length > 5 ? " serre" : "") + '">' + l.map(x => '<li><span class="nvs-li-v' + (x.img ? " flou" : "") + '" aria-hidden="true">' + (x.img ? '<img src="' + esc(x.img) + '" alt="" decoding="async" onerror="this.remove()">' : "") + "<i>" + x.ico + "</i></span>" +
    '<span class="nvs-li-t">' + (x.d ? "<em>" + esc(x.d) + "</em>" : "") + "<b>" + esc(x.t) + "</b>" + (x.s ? "<small>" + esc(x.s) + "</small>" : "") + "</span></li>").join("") + "</ul>";
}
function htmlCarteNv(c, i, n) {
  const h = "nvs-carte";
  if (c.id === "circuits") {
    const l = CAL_GP.map((id, m) => regleCircuit(c.y * 100 + m + 1)).filter(Boolean);
    const tuiles = l.map(x => { const mo = moisCourt(x.k).replace(/ \d+$/, ""), plein = mo + " · " + x.g.drap + " " + x.g.ville + " · " + icoCircuit(x) + x.r.nom + " : " + x.r.bref;
      return '<button type="button" class="nvs-m' + (x.spe ? " spe" : "") + '" data-nvs-m="' + x.k + '" title="' + esc(plein) + '" aria-label="' + esc(plein) + '"><em>' + esc(mo) + "</em><i>" + x.r.ico + "</i></button>"; }).join("");
    return '<article class="' + h + ' nvs-circ" data-nvs-carte="circuits" style="--nvs-h:200"><div class="nvs-vis nvs-grille" role="group" aria-label="Les 12 circuits">' + tuiles + "</div>" +
      '<h3 class="nvs-t">12 circuits dévoilés</h3><p class="nvs-ph">Chaque mois, son piège ou sa règle spéciale</p><p class="nvs-detail" aria-live="polite"></p></article>';
  }
  if (c.id === "fin") {
    const ic = c.promesse ? '<div class="nvs-vis nvs-trio"><span><i>🎮</i><small>Un grand jeu par univers</small></span><span><i>🏆</i><small>Trophées en 4 vitrines</small></span><span><i>🛠️</i><small>Objets d\'écurie</small></span></div>'
      : '<div class="nvs-vis"><i class="nvs-emo">🏁</i></div>';
    return '<article class="' + h + ' nvs-fin" data-nvs-carte="fin" style="--nvs-h:45">' + ic + '<h3 class="nvs-t">' + (c.promesse ? "Et ce n'est que le début…" : c.lancement ? "C'est parti !" : "À toi de jouer !") + "</h3>" +
      '<p class="nvs-ph">' + (c.promesse ? "Rendez-vous le 1er janvier" : "Tout le détail est dans les règles") + "</p>" +
      '<div class="nvs-fin-b"><button class="btn acc" type="button" data-nv="ok">Compris 🏁</button><button class="btn ghost" type="button" data-nv="regles">📖 Toutes les règles</button></div></article>';
  }
  const teinte = c.h !== undefined ? c.h : [265, 200, 330, 150, 20, 290, 175, 45, 230, 0][i % 10];
  // 📣 (10/12/2026) l'annonce du 20 (js/35-annonces.js) : une image FLOUTÉE à la place de l'emoji (c.img + c.flou), et des boutons sur sa dernière carte (c.boutons)
  const vis = c.img ? '<div class="nvs-vis nvs-img" aria-hidden="true"><img src="' + esc(c.img) + '" alt="" decoding="async" onerror="this.remove()"><i class="nvs-img-e">' + c.vis + "</i>" + (c.flou ? '<span class="nvs-img-c">' + esc(c.flou) + "</span>" : "") + "</div>"
    : '<div class="nvs-vis"><i class="nvs-emo" aria-hidden="true">' + c.vis + "</i>" + (c.g ? '<b class="nvs-gain">' + esc(c.g) + "</b>" : "") + "</div>";
  return '<article class="' + h + (c.img ? " nvs-a-img" : "") + (c.ta ? " ta-carte" : "") + '" data-nvs-carte="' + c.id + '" style="--nvs-h:' + teinte + '">' + vis +
    '<h3 class="nvs-t">' + esc(c.t) + "</h3>" + (c.tete ? '<p class="nvs-tete">' + esc(c.tete) + "</p>" : "") + (c.ph ? '<p class="nvs-ph">' + esc(c.ph) + "</p>" : "") + (c.cal ? htmlCalNv(c) : "") + (c.liste ? htmlListeNv(c.liste) : "") + (c.q ?'<p class="nvs-q">' + esc(c.q) + "</p>" : "") +
    (c.boutons ? '<div class="nvs-fin-b">' + c.boutons + "</div>" : "") + "</article>";
}
/** → true si une fenêtre s'est ouverte (l'annonce de janvier, le 20/12) ; false sinon (les règles sont seulement notées vues) */
function ouvrirNouveautes(l) {
  if (!l || !l.length) return false;
  l.forEach(e => stock.set("versus.nouveaute." + e.id, "1"));
  const { lotPremier } = cartesNouveautes(l), y = SAISON.premiere;
  // 📣 (10/12/2026) l'annonce du 20/12 (règles de janvier) : notée « vue » au serveur pour la liste de l'admin (js/35-annonces.js)
  try { if (typeof annSignalerVue === "function" && !saisonJouee() && l.some(e => annonceEtape(e) === (y - 1) * 10000 + 1220)) annSignalerVue(y * 100 + 1); } catch (e) { }
  // 📣 15/12/2026 (Théo : « diapo par diapo c'est très long et tu retiens rien ; compact comme ça c'est parfait ») : les règles annoncées le 20/12
  // s'ouvrent comme l'annonce des autres mois, les 2 cartes « 🏁 La Bourse de janvier » + « 🎮 Les jeux de janvier » (js/35-annonces.js) ; le détail reste dans 📖 Règles
  try { if (typeof annCartes === "function" && l.every(e => annonceEtape(e) === (y - 1) * 10000 + 1220)) { if (lotPremier) stock.set("versus.piegeMois." + (y * 100 + 1), "1");
    stock.set("versus.annonce." + (y * 100 + 1), "1"); ouvrirPaquetNv(annCartes(y * 100 + 1), { titre: "📣 Annonce de janvier", classe: "ann-ov" }); return true; } } catch (e) { }
  // 🗑️ (Théo, 16/12/2026 : « ça normalement on l'avait supprimé… supprime-le partout ») : plus de diaporama « Nouvelles règles » (ni le 1/1, ni le 20/11/2027) ;
  // les règles sont seulement notées vues, l'affichette « Ce mois-ci » du mois reprend sa place, le détail reste dans 📖 Règles
  return false;
}
/** 🃏 le paquet de cartes à glisser (moteur commun, 10/12/2026) : les nouvelles règles, et l'annonce du 20 (js/35-annonces.js).
    o2 : { titre (en haut, et nom de la fenêtre), classe (en plus sur la fenêtre), apres (à la fermeture ; par défaut, verifierRevelation) } */
function ouvrirPaquetNv(c, o2) {
  o2 = o2 || {};
  document.querySelectorAll(".nvs").forEach(x => x.remove());
  const n = c.length;
  const calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const o = document.createElement("div"); o.className = "tuto nvs" + (o2.classe ? " " + o2.classe : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", o2.titre);
  o.innerHTML = '<div class="tuto-c nvs-c' + (calme ? " calme" : "") + '" tabindex="-1"><div class="nvs-pts" aria-hidden="true">' + c.map(() => "<i><b></b></i>").join("") + "</div>" +
    '<div class="nvs-h"><span class="tuto-k"><span class="nvs-tt">' + esc(c[0] && c[0].entete || o2.titre) + '</span> · <span class="nvs-n">1</span>/' + n + '</span><button type="button" class="nvs-passer" data-nv="passer">Passer ✕</button></div>' +
    '<div class="nvs-pile">' + c.map((x, i) => htmlCarteNv(x, i, n)).join("") + "</div>" +
    '<div class="nvs-nav"><button type="button" class="nvs-fl" data-nvs="-1" aria-label="Carte précédente">‹</button><span class="nvs-aide">Touche ou glisse</span><button type="button" class="nvs-fl" data-nvs="1" aria-label="Carte suivante">›</button></div></div>';
  document.body.appendChild(o); document.documentElement.classList.add("fige");
  const cartes = [...o.querySelectorAll(".nvs-carte")], pts = [...o.querySelectorAll(".nvs-pts i")], cc = o.querySelector(".nvs-c");
  let i = -1;
  const son = k => { try { if (typeof SONS === "undefined") return; if (k === n - 1) SONS.succes(); else SONS.noel("ton", k); } catch (e) { } };
  const aller = (k, sens) => {
    k = Math.max(0, Math.min(n - 1, k)); if (k === i) return;
    cartes.forEach((x, j) => { x.hidden = j !== k; x.classList.remove("in-d", "in-g"); });
    if (!calme && i >= 0) { void cartes[k].offsetWidth; cartes[k].classList.add(sens < 0 ? "in-g" : "in-d"); }
    pts.forEach((p, j) => { p.classList.toggle("vu", j < k); p.classList.toggle("on", j === k); });
    if (i >= 0) son(k);
    i = k; o.querySelector(".nvs-n").textContent = i + 1; cc.classList.toggle("derniere", i === n - 1); cc.classList.toggle("premiere", i === 0);
    o.dataset.carte = c[i].id; o.querySelector(".nvs-tt").textContent = c[i].entete || o2.titre;   // 🎞️ « Ton année » a son propre titre en haut
  };
  const fermer = () => { if (!o.isConnected) return; o.remove(); document.removeEventListener("keydown", clavier, true); document.documentElement.classList.remove("fige");
    setTimeout(() => { if (o2.apres) { try { o2.apres(); } catch (e) { } } else if (typeof verifierRevelation === "function") verifierRevelation(); }, 400); };   // v20.62 : ensuite, l'affichette du mois
  o.fermer = fermer;
  const clavier = ev => { if (!o.isConnected) return; if (ev.key === "ArrowRight") { ev.preventDefault(); aller(i + 1, 1); } else if (ev.key === "ArrowLeft") { ev.preventDefault(); aller(i - 1, -1); } else if (ev.key === "Escape") { ev.preventDefault(); fermer(); } };
  document.addEventListener("keydown", clavier, true);
  // le doigt : glisser (au moins 40 px) ou toucher à gauche / à droite de la carte
  let x0 = null, y0 = 0, glisse = false;
  cc.addEventListener("pointerdown", ev => { x0 = ev.clientX; y0 = ev.clientY; glisse = false; });
  cc.addEventListener("pointerup", ev => { if (x0 === null) return; const dx = ev.clientX - x0, dy = ev.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { glisse = true; aller(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } });
  cc.addEventListener("click", ev => {
    if (glisse) { glisse = false; return; }
    const b = ev.target.closest("button");
    if (b) {
      if (b.dataset.nv === "ok" || b.dataset.nv === "passer") fermer();
      else if (b.dataset.nv === "regles") { o.remove(); document.removeEventListener("keydown", clavier, true); document.documentElement.classList.remove("fige"); ouvrirRegles(); }
      else if (b.dataset.nvs) aller(i + +b.dataset.nvs, +b.dataset.nvs);
      else if (b.dataset.nvsM) { const d = o.querySelector(".nvs-detail"); o.querySelectorAll(".nvs-m").forEach(m => m.classList.toggle("on", m === b)); d.textContent = b.title; }
      return;
    }
    if (ev.target.closest(".nvs-pts, .nvs-h")) return;
    const r = cc.getBoundingClientRect(); aller(i + (ev.clientX < r.left + r.width / 3 ? -1 : 1), ev.clientX < r.left + r.width / 3 ? -1 : 1);
  });
  o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  aller(0, 1);
  // les 12 circuits : le mois en cours (janvier) déjà ouvert
  { const m = o.querySelector(".nvs-m"); if (m) { m.classList.add("on"); o.querySelector(".nvs-detail").textContent = m.title; } }
  try { cc.focus({ preventScroll: true }); } catch (e) { }
  return o;
}
/* v20.62 (Théo, 25/11) · l'affichette du 1er du mois : « 🗺️ Ce mois-ci sur [circuit] : [piège ou règle spéciale] », une fois par mois et par joueur,
   à la première ouverture du mois (à partir du 1/1/2027). Ordre : cartes retournées / nouvelles règles, puis l'affichette, puis le grand jeu du mois
   (annoncesMJ, js/9-minijeux.js, l'attend). Le 1/1, la grande révélation des 12 circuits en tient lieu. */
function piegeDuMoisAVoir() {
  if (typeof D === "undefined" || !D || apercuSaison() || !saisonOuverte()) return null;
  const d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1;
  if (k >= CARTES_DES) return stock.get("versus.piegeMois." + k) ? null : carteDuMoisAVoir(k);   // 🔗 2028+ : la carte du mois (plus de piège)
  if (stock.get("versus.piegeMois." + k) || !(regleVisible("pieges") || regleVisible("gpspeciaux"))) return null;
  if (stock.get("versus.tuto1") && nouveautesAVoir().length) return null;   // les nouvelles règles d'abord
  return regleCircuit(k);
}
/* 🔗 BRANCHER 2028 (Théo, 17/12/2026, décisions 1 et 7) · dès janvier 2028, l'affichette du 1er montre la CARTE du mois (son nom, son drapeau, le défi
   et l'accessoire du mois) ; le 1er janvier, elle porte en plus la petite carte « 🎆 AAAA : ce qui change » (3 lignes, pas de diaporama). Une fois par mois. */
function carteDuMoisAVoir(k) {
  const ci = carteDuMoisK(k), g = GPS[ci]; if (!g) return null;
  const df = typeof regleActive === "function" && regleActive("defi", k) ? defiDuMois(k) : null;
  return { k, g, ci, carte: true, df, nouvelAn: k % 100 === 1 };
}
/** les 3 lignes de « 🎆 AAAA : ce qui change » (le 1er janvier, dès 2028) */
function ceQuiChange(y) {
  const cy = typeof anDesCartes === "function" ? anDesCartes(y) : y, neuves = cy === y;
  return [["🗺️", neuves ? "12 nouveaux univers, un par mois, dévoilés le 20 du mois d'avant." : "Les 12 univers de " + cy + " reviennent, un par mois."],
    ["🏁", y === Math.floor(BOURSE_SIMPLE_DES / 100) ? "Bourse plus simple : plus de pièges ni de mois spéciaux." : "Même Bourse : cartes, pronostic, rival, série."],
    ["⚔️", "Titres 🚩 🔥 🚀 remis en jeu : tenus au 31 décembre, plaque « Titre " + y + " »."]];
}
function htmlCeQuiChange(y) { return '<div class="cqc"><b class="cqc-t">🎆 ' + y + " : ce qui change</b><ul>" + ceQuiChange(y).map(([i, t]) => "<li><i>" + i + "</i><span>" + esc(t) + "</span></li>").join("") + "</ul></div>"; }
function ouvrirCarteDuMois(c, apres) {
  stock.set("versus.piegeMois." + c.k, "1");
  const acc = typeof accessoireDeMoisK === "function" ? accessoireDeMoisK(c.k) : null, nAcc = acc && typeof ACC_NOMS !== "undefined" && ACC_NOMS[acc];
  const o = document.createElement("div"); o.className = "tuto"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Ce mois-ci");
  o.innerHTML = '<div class="tuto-c pg-aff pg-carte"><span class="tuto-k">🗺️ Ce mois-ci · ' + esc(moisLong(c.k)) + "</span>" +
    '<div class="tuto-i">' + c.g.drap + "</div><h3>" + esc(c.g.gp) + "</h3>" + (c.g.txt ? '<p class="pg-txt">' + esc(c.g.txt) + "</p>" : "") +
    (c.df || nAcc ? '<ul class="pg-plus">' + (c.df ? "<li><i>" + c.df.ico + "</i><span><b>Défi du mois</b> " + esc(c.df.txt) + " : +1.</span></li>" : "") + (nAcc ? "<li><i>🎭</i><span><b>Accessoire du mois</b> " + esc(nAcc) + "</span></li>" : "") + "</ul>" : "") +
    (c.nouvelAn ? htmlCeQuiChange(Math.floor(c.k / 100)) : "") +
    '<span class="pg-tag">🗺️ L\'univers du mois</span>' +
    '<div class="btn-row"><button class="btn ghost" type="button" data-pg="regles">Les règles</button><button class="btn acc" type="button" data-pg="ok">Compris 🏁</button></div></div>';
  document.body.appendChild(o);
  const suite = apres || (() => { if (typeof annoncesMJ === "function") setTimeout(annoncesMJ, 400); });
  const fermer = () => { o.remove(); suite(); };
  o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.querySelector('[data-pg="ok"]').addEventListener("click", fermer);
  o.querySelector('[data-pg="regles"]').addEventListener("click", () => { o.remove(); ouvrirRegles(); suite(); });
}
function ouvrirPiegeDuMois(c, apres) {
  if (!c || document.querySelector(".pg-aff")) return;
  if (c.carte) return ouvrirCarteDuMois(c, apres);
  stock.set("versus.piegeMois." + c.k, "1");
  const o = document.createElement("div"); o.className = "tuto"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Ce mois-ci");
  o.innerHTML = '<div class="tuto-c pg-aff"><span class="tuto-k">🗺️ Ce mois-ci · ' + esc(moisLong(c.k)) + '</span><p class="pg-lieu">sur <b>' + (c.r.ico === c.g.drap ? "" : c.g.drap + " ") + esc(c.g.ville) + "</b></p>" +
    '<div class="tuto-i">' + c.r.ico + "</div><h3>" + esc(c.r.nom) + '</h3><p class="pg-bref">' + esc(c.r.bref) + '.</p>' + (c.r.id === "silverstone" ? "" : '<p class="pg-txt">' + esc(c.r.txt) + "</p>") +
    '<span class="pg-tag' + (c.spe ? " spe" : "") + '">' + (c.spe ? "📅 Règle spéciale du mois" : "🪤 Piège du mois") + "</span>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-pg="regles">Les règles</button><button class="btn acc" type="button" data-pg="ok">Compris 🏁</button></div></div>';
  document.body.appendChild(o);
  const suite = apres || (() => { if (typeof annoncesMJ === "function") setTimeout(annoncesMJ, 400); });
  const fermer = () => { o.remove(); suite(); };
  o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.querySelector('[data-pg="ok"]').addEventListener("click", fermer);
  o.querySelector('[data-pg="regles"]').addEventListener("click", () => { o.remove(); ouvrirRegles(c.spe ? "speciaux" : "pieges"); suite(); });   // le mini-jeu attend que les règles soient fermées
}
function carteDef(id) { return CARTES.find(z => z.id === id) || CARTES_BONUS.find(z => z.id === id) || null; }
const AMELIOS = {
  m: { ico: "🔧", nom: "Moteur", carte: "turbo", txt: "Turbo : +1 par niveau" },
  a: { ico: "🪽", nom: "Aéro", carte: "aspiration", txt: "Aspiration : +1 par niveau" },
  p: { ico: "🛞", nom: "Pneus", carte: "pluie", txt: "Pneus pluie : +1 par niveau" }
};
const XP_NIVEAU = 15, NIV_MAX = 7, PLAFOND_CARTE = 4;
function niveauXP(xp) { return Math.min(NIV_MAX, 1 + Math.floor(xp / XP_NIVEAU)); }
function hashTxt(t) { let h = 2166136261; for (const ch of String(t)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function alea(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** Ordre de la pioche bonus d'un pilote pour une saison : mélangé une fois pour toutes */
function deckBonus(y, nom) {
  const r = alea(hashTxt(y + "|" + nom)), l = CARTES_BONUS.map(c => c.id);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
/* ---------- Mois spéciaux ---------- */
function monacoMois(y) { return y * 100 + 6; }   // V16.22 : le Côté obscur est toujours en juin (avant : tiré d'avril à octobre, ce qui faisait perdre son piège à un autre circuit certaines années)
/* 🔗 BRANCHER 2028 (Théo, 17/12/2026, décision 2) · à partir de janvier 2028, la Bourse garde cartes, pronostic, pole, défi, rival, série, régularité,
   équipe et rattrapage, mais les PIÈGES des circuits et les MOIS SPÉCIAUX (Côté obscur, Chevaucheur, Rassemblement des héros, Finale) restent à 2027 :
   ils n'existent plus dès le mois BOURSE_SIMPLE_DES. 2026 et 2027 ne bougent pas (les points passés restent les mêmes ; serveur : PodiumCommun.js régénéré). */
const BOURSE_SIMPLE_DES = 202801;
function moisSpecial(y, k, sansFinale) {   // sansFinale : pour l'annonce du 1/1, la Finale n'est pas encore dévoilée (annoncée le 20 novembre)
  if (!k || k >= BOURSE_SIMPLE_DES) return null;
  if (k % 100 === 12 && !sansFinale && regleActive("finale", k)) return circuitDe(k) === "monza" && regleActive("gpspeciaux", k)
    ? { id: "finale", heros: true, ico: "🦸", nom: "Finale · le Rassemblement des héros", txt: "Points de place doublés pour tout le monde, et le 🎯 vaut +2 au lieu de +1.", bref: "Points de place doublés, et le 🎯 vaut 2 points" }   // V16.55 : la guerre des Failles en finale
    : { id: "finale", ico: "🏆", nom: "Finale", txt: "Points de place doublés pour tout le monde.", bref: "Tous les points de place sont doublés" };
  if (k === monacoMois(y) && regleActive("monaco", k)) return { id: "monaco", ico: "🌑", nom: "Le Côté obscur", txt: "Le dernier du championnat avant ce mois marque ses points de place en double, et au moins 2 (ex. 2e : 3 × 2 = 6 ; dernier du mois : 2 au lieu de 0).", bref: "Le dernier du classement marque double (2 points au moins)" };   // v20.52 (Théo, 25/11) : + le plancher de 2
  if (circuitDe(k) === "silverstone" && regleActive("gpspeciaux", k)) return { id: "silverstone", ico: "🪱", nom: "Le Chevaucheur des sables", txt: "Le vainqueur du mois marque +2 de plus.", bref: "Le vainqueur du mois gagne 2 points de plus" };
  if (circuitDe(k) === "monza" && regleActive("gpspeciaux", k)) return { id: "monza", ico: "🦸", nom: "Le Rassemblement des héros", txt: "Le 🎯 vaut +2 au lieu de +1.", bref: "Battre l'indice 🎯 rapporte 2 points au lieu d'un" };
  return null;
}
/* ---------- V15.5 · Pièges des circuits : une petite règle propre à chaque circuit qui n'a pas de mois spécial ---------- */
const PIEGES = {
  bahrein: { id: "mirage", ico: "🧐", nom: "Le critique gastronomique", txt: "Le 🎯 ne compte que si tu bats le S&P 500 d'au moins 0,5 point.", bref: "Pour le 🎯, bats le S&P d'au moins 0,5 point" },
  djeddah: { id: "murs", ico: "🚪", nom: "Couloirs mouvants", txt: "À moins de 0,2 point d'écart avec le pilote juste devant toi (ex. 3,1 % et 3,2 %), vous partagez la même place et les mêmes points.", bref: "À moins de 0,2 point d'écart (ex. 3,1 % et 3,2 %), même place" },   // v20.52 : texte plus clair, règle inchangée
  melbourne: { id: "chaos", ico: "🫖", nom: "Le thé du Chapelier", txt: "Pronostic « qui gagne le mois » : +2 si juste, mais −1 si faux.", bref: "Pronostic juste : 2 points. Faux : 1 point en moins" },
  suzuka: { id: "mille", ico: "🏹", nom: "L'œil de l'archer elfe", txt: "Dans le mille : battre le S&P 500 ce mois-ci rapporte 2 points au lieu de 1 (avec 🚀 Turbo : +4 au lieu de +3).", bref: "Battre le S&P 500 rapporte 2 points au lieu d'un" },   // v20.52 (Théo, 25/11) : remplace « Un aller et retour »
  miami: { id: "chaleur", ico: "🌿", nom: "La forêt endormie", txt: "🚀 Turbo interdit ce mois-ci.", bref: "Carte 🚀 Turbo interdite ce mois-ci" },
  spa: { id: "ardennes", ico: "🌫️", nom: "Brume", txt: "Si le S&P 500 baisse, 🌧️ Pneus pluie vaut +3 au lieu de +2.", bref: "Si le S&P baisse, 🌧️ Pneus pluie rapporte 3 points" },
  singapour: { id: "nuit", ico: "🍬", nom: "Bonbon de consolation", txt: "Le dernier du mois marque 2 points de place au lieu de 0.", bref: "Le dernier du mois gagne quand même 2 points" },
  lasvegas: { id: "sirenes", ico: "🧜", nom: "Le chant des Sirènes", txt: "🎲 Pari interdit ce mois-ci.", bref: "Carte 🎲 Pari interdite ce mois-ci" },   // V16.55 : l'Odyssée en septembre
  interlagos: { id: "averse", ico: "💥", nom: "Assaut", txt: "🎲 Pari : +3 si tu finis devant ton rival, −2 derrière (au lieu de +2 / −1).", bref: "🎲 Pari gagné : 3 points. Perdu : 2 points en moins" }
};
/** Piège du mois k (null : chauffe, mois spécial, Côté obscur, ou règle pas encore ouverte) */
function piegeMois(y, k) {
  if (!k || k === CHAUFFE_K || k >= BOURSE_SIMPLE_DES || estChauffe(y) || !regleActive("pieges", k) || moisSpecial(y, k)) return null;   // 🔗 plus de piège dès 2028
  return PIEGES[circuitDe(k)] || null;
}
/** V15.5 · « Ce mois-ci à … » : le circuit, son piège ou son mois spécial, et le défi, mis en avant au début de chaque mois */
function reglesDuMois(y, k) {
  if (!k || k === CHAUFFE_K || estChauffe(y)) return null;
  const g = GPS[circuitDe(k)], spe = moisSpecial(y, k), pg = regleVisible("pieges") ? piegeMois(y, k) : null, df = regleVisible("defi") && regleActive("defi", k) ? defiDuMois(k) : null;
  if (!g || !(spe || pg || df)) return null;
  return { k, g, spe, pg, df };
}
/** le nom du Grand Prix avec son article (« la Mer de dunes », « le Petit Chef », « l'Anneau ») ; sinon la ville */
function gpAvecArticle(g) { const m = /^Grand Prix (de la |de l'|du |des |de )(.+)$/.exec(g.gp || ""); return m ? { "de la ": "la ", "de l'": "l'", "du ": "le ", "des ": "les ", "de ": "" }[m[1]] + m[2] : g.ville; }
function htmlReglesMois(y, k) {
  const r = reglesDuMois(y, k); if (!r) return "";
  const d = new Date(), prochain = k > d.getFullYear() * 100 + d.getMonth() + 1;   // 08/12 (Théo) : du 20 au dernier jour, la carte montre le mois SUIVANT
  const l = [];
  if (r.spe) l.push('<li class="rm-spe"><i>' + r.spe.ico + "</i><span><b>" + esc(r.spe.nom) + "</b> " + esc(r.spe.txt) + "</span></li>");
  if (r.pg) l.push('<li class="rm-pg"><i>' + r.pg.ico + "</i><span><b>Piège · " + esc(r.pg.nom) + "</b> " + esc(r.pg.txt) + "</span></li>");
  if (r.df) l.push('<li><i>' + r.df.ico + "</i><span><b>Défi du mois</b> " + esc(r.df.txt) + " : +1.</span></li>");
  // v24.86 (Théo, 01/01/2027 : « ça prend trop de place ») : compacte, et seulement au Stand (plus dans Classement)
  return '<div class="regles-mois"><div class="rm-h"><span class="rm-drap">' + r.g.drap + "</span><div><b>" + esc(gpAvecArticle(r.g).replace(/^./, c => c.toUpperCase())) + "</b><small>" + esc(moisLong(k).replace(/ \d{4}$/, "")) + (prochain ? " · le mois prochain" : "") + "</small></div></div><ul>" + l.join("") + "</ul></div>";
}
/** Mois à mettre en avant : la fenêtre des cartes (du 20 au dernier jour du mois), sinon le mois en cours jusqu'au 7 */
function moisAMettreEnAvant() { const k = moisCarteOuvert(); if (k) return k; const d = new Date(); return d.getDate() <= 7 ? d.getFullYear() * 100 + d.getMonth() + 1 : null; }
/* ---------- Améliorations : choix datés, valables pour les cartes posées après ---------- */
/** Saison des améliorations : celle du mois dont la fenêtre est ouverte, sinon celle de la prochaine fenêtre
    (jusqu'au 30 novembre on améliore encore pour la Finale ; dès le 1er décembre, on prépare la saison suivante) */
function anneeAmelio() { const k = moisCarteOuvert() || prochaineFenetre().k; return Math.floor(k / 100); }
function amelioApercu() { return stock.get("versus.amelioApercu") || ""; }
/** Améliorations enregistrées pour une saison : { s: "mmap", t: [dates] } */
function amelioDe(nom, y) {
  if (apercuSaison()) return { s: nom === moiPilote() ? amelioApercu() : "", t: [] };
  const b = ((D.ecurie || {})[nom] || {}).equip || {}, parAn = (b.amelios || {})[y];
  if (parAn && /^[map]{0,8}$/.test(parAn.s || "")) return { s: parAn.s || "", t: parAn.t || [] };
  return Number(b.amelioY) === y && /^[map]{0,8}$/.test(b.amelio || "") ? { s: b.amelio || "", t: b.amelioT || [] } : { s: "", t: [] };   // ancien format (V9)
}
/** Niveaux d'amélioration actifs pour les cartes du mois k (n = niveau au départ du mois) */
function amelioAu(y, nom, k, n) {
  const a = amelioDe(nom, y), up = { m: 0, a: 0, p: 0 }; if (!regleActive("atelier", k)) return up;
  for (let i = 0; i < a.s.length && i < n - 1; i++) { const d = a.t[i]; if (apercuSaison() || (d && d < k * 100 + jourLimite(k))) up[a.s[i]] = Math.min(2, up[a.s[i]] + 1); }
  return up;
}
/* ---------- Duels annoncés ---------- */
/* ---------- Pronostic du mois et rival de la saison (V21) ---------- */
function pronosApercu() { try { return JSON.parse(stock.get("versus.pronosApercu") || "{}"); } catch (e) { return {}; } }
function pronoDe(y, nom, k) {
  if (apercuSaison()) return ((pronosApercu()[y] || {})[nom] || {})[k] || null;
  if (nom === moiPilote()) { const m = ((D.mesPronos || {})[y] || {})[k]; if (m) return m; }
  return (((D.pronos || {})[y] || {})[nom] || {})[k] || null;
}
function rivalDe(y, nom) {
  if (apercuSaison()) return (JSON.parse(stock.get("versus.rivalApercu") || "{}"))[y] || null;
  if (nom === moiPilote()) { const m = (D.monRival || {})[y]; if (m) return m; }
  return ((D.rivaux || {})[y] || {})[nom] || null;
}
async function envoyerProno(y, k, v, i, p) {
  p = typeof p === "number" && isFinite(p) ? Math.round(p * 10) / 10 : null;
  const qui = moiPilote();
  if (apercuSaison()) { const a = pronosApercu(); a[y] = a[y] || {}; a[y][qui] = a[y][qui] || {}; if (v || i || p !== null) a[y][qui][k] = { v, i, p }; else delete a[y][qui][k]; stock.set("versus.pronosApercu", JSON.stringify(a)); MEMO_SAISON = { d: null, m: {} }; toast("Aperçu : pronostic enregistré sur cet appareil."); rendreTrophees(); return; }
  if (SOURCE !== "api") { toast("Pronostic indisponible hors connexion."); return; }
  if (simulation()) { toast(MSG_SIMULATION); return; }
  /* 21/12/2026 (Théo : « les pronostics s'enregistrent mal ») : affiché TOUT DE SUITE (comme les cartes), un seul envoi à la fois.
     Avant : la carte revenait à l'ancien pronostic pendant l'attente du serveur, et un 2e appui renvoyait l'ANCIEN pronostic par-dessus. */
  if (ENVOI_PRONO) { toast("⏳ Pronostic en cours d'envoi…"); return; }
  ENVOI_PRONO = true;
  D.mesPronos = D.mesPronos || {}; const avantP = JSON.stringify(D.mesPronos[y] || null);
  D.mesPronos[y] = Object.assign({}, D.mesPronos[y] || {}); D.mesPronos[y][k] = { v: v || null, i: i || null, p: p, envoi: true };
  MEMO_SAISON = { d: null, m: {} }; toast("🔮 Pronostic posé, envoi…"); rendreTrophees();
  let rep; try { rep = await posterAdmin({ action: "prono", personne: qui, mois: k, vainqueur: v || null, indice: i || null, pole: p }); } finally { ENVOI_PRONO = false; }
  if (rep.ok) { D.mesPronos[y] = rep.mesPronos || {}; if (rep.pronos) D.pronos = rep.pronos; MEMO_SAISON = { d: null, m: {} }; toast(rep.message || "Pronostic enregistré."); }
  else {
    const a = JSON.parse(avantP); if (a) D.mesPronos[y] = a; else delete D.mesPronos[y]; MEMO_SAISON = { d: null, m: {} };   // refusé : on remet l'ancien
    toast(rep.message || "Pronostic impossible.");
    if (rep.erreur === "verrou" && typeof charger === "function") charger(true).then(() => { MEMO_SAISON = { d: null, m: {} }; rendreTrophees(); }).catch(() => {});   // les 5 ont joué entre-temps : on recharge pour verrouiller tout de suite
  }
  rendreTrophees();
}
async function choisirRival(y, r) {
  const qui = moiPilote();
  if (apercuSaison()) { const a = JSON.parse(stock.get("versus.rivalApercu") || "{}"); if (r) a[y] = { r }; else delete a[y]; stock.set("versus.rivalApercu", JSON.stringify(a)); MEMO_SAISON = { d: null, m: {} }; toast("Aperçu : rival choisi sur cet appareil."); rendreTrophees(); return; }
  if (SOURCE !== "api") { toast("Choix du rival indisponible hors connexion."); return; }
  if (simulation()) { toast(MSG_SIMULATION); return; }
  /* 21/12/2026 (Théo : « rival, c'est long ») : le choix s'affiche tout de suite, le serveur confirme ensuite (remis comme avant s'il refuse) */
  if (ENVOI_RIVAL) { toast("⏳ Choix du rival en cours d'envoi…"); return; }
  ENVOI_RIVAL = true;
  D.monRival = D.monRival || {}; const avantR = D.monRival[y] ? JSON.stringify(D.monRival[y]) : null;
  if (r) D.monRival[y] = Object.assign({}, D.monRival[y] || {}, { r: r, envoi: true }); else delete D.monRival[y];
  MEMO_SAISON = { d: null, m: {} }; toast(r ? "😈 Rival choisi, envoi…" : "Envoi…"); rendreTrophees();
  let rep; try { rep = await posterAdmin({ action: "rival", personne: qui, saison: y, rival: r || null }); } finally { ENVOI_RIVAL = false; }
  if (rep.ok) { if (rep.monRival) D.monRival[y] = rep.monRival; else delete D.monRival[y]; if (rep.rivaux) D.rivaux = rep.rivaux; MEMO_SAISON = { d: null, m: {} }; toast(rep.message || "Rival enregistré."); }
  else { if (avantR) D.monRival[y] = JSON.parse(avantR); else delete D.monRival[y]; MEMO_SAISON = { d: null, m: {} }; toast(rep.message || "Choix impossible."); }
  rendreTrophees();
}
let PRONO_V = null, PRONO_I = null, PRONO_P = null, RIVAL_CHOIX = null, ENVOI_PRONO = false, ENVOI_RIVAL = false;
/* 🗳️ Le vote de fin de saison (« le coup de la saison », V13.9) est SUPPRIMÉ (Théo, 08/12/2026 : « ça alourdit l'appli pour pas grand-chose ») ;
   personne ne l'avait gagné. Côté serveur, l'action « vote » reste en place, inutilisée. */
/* ---------- 🔮 Pronostic « la carte à retourner » et 😈 rival « l'avis de recherche » (maquettes A et R2 validées par Théo, 17/12/2026) ----------
   Seulement le dessin : mêmes données, mêmes envois (envoyerProno, choisirRival), mêmes règles. Le verdict relit les points déjà calculés (championnat). */
let PRONO_FACE = false, PRONO_ANIM = false, RIVAL_EDIT = false;
/** le barème du pronostic du mois k, lu dans les règles actives (même lecture que le calcul du championnat : le piège du mois, la pole) */
function baremeProno(y, k) {
  const pg = !k || k === CHAUFFE_K || estChauffe(y) ? null : piegeMois(y, k), the = !!(pg && pg.id === "chaos");
  return { juste: the ? 2 : 1, faux: the ? -1 : 0, pg: the ? pg : null, pole: !!k && regleActive("pole", k) };
}
function sgnPts(n) { return n > 0 ? "+" + n : n < 0 ? "−" + -n : "0"; }
function txtPole(p) { return (p > 0 ? "+" : p < 0 ? "−" : "") + Math.abs(p).toFixed(1).replace(".", ",") + " %"; }
/** la règle du mois en une phrase (jamais en dur : mars et son 🫖 thé du Chapelier compris) */
function txtBaremeProno(b) { return b.faux ? b.pg.ico + " Qui gagne : +" + b.juste + " si juste, −" + -b.faux + " si faux · le reste : +1" : "+1 par bonne réponse"; }
function htmlProno(y, kOuvert) {
  const qui = moiPilote(); if (!qui || estChauffe(y) || !regleVisible("prono")) return "";
  if (!kOuvert || !regleActive("prono", kOuvert)) return htmlPronoVerdict(y, qui);
  const k = kOuvert, b = baremeProno(y, k), idx = esc(D.marche.indices[iRef()]), mo = MOIS_L[k % 100 - 1], titre = "Pronostic " + deMois(mo);
  const verrou = devoile5(y, k, "pronos");   // 🔒 Théo, 17/12/2026 : tout le monde a joué → dévoilé et verrouillé
  if (verrou) { PRONO_FACE = false; PRONO_V = null; PRONO_I = null; PRONO_P = null; }
  const p = pronoDe(y, qui, k), edit = PRONO_FACE || !!PRONO_V || !!PRONO_I || PRONO_P !== null;
  const v = PRONO_V || (p && p.v) || null, i = PRONO_I || (p && p.i) || null, pv = PRONO_P !== null ? PRONO_P : (p && typeof p.p === "number" ? p.p : null);
  const tot = b.pole ? 3 : 2, n = (v ? 1 : 0) + (i ? 1 : 0) + (b.pole && pv !== null ? 1 : 0);
  const h = '<div><h3 class="s-h3">🔮 Pronostic <small>' + esc(moisLong(k)) + "</small></h3></div>";
  const pips = (ok) => '<span class="pr-pips" aria-hidden="true"><i' + (ok[0] ? ' class="ok"' : "") + ">🏆</i><i" + (ok[1] ? ' class="ok"' : "") + ">📈</i>" + (b.pole ? "<i" + (ok[2] ? ' class="ok"' : "") + ">🅿️</i>" : "") + "</span>";
  const bar = '<span class="pr-bar' + (b.faux ? " the" : "") + '">' + esc(txtBaremeProno(b)) + "</span>";
  const rev = "révélée le 1<sup>er</sup> " + esc(mo) + ", ou dès que " + txtLesN() + " ont joué (alors plus de changement)";   // relecture joueur (17/12) : prévenir AVANT le verrou
  if (!edit && !p) return h + '<button type="button" class="pr-carte pr-dos" id="prono-retourner" aria-label="' + esc(titre + " : " + tot + " questions, révélée le 1er " + mo + " ou dès que " + txtLesN() + " ont joué. " + txtBaremeProno(b) + ". Retourner la carte") + '">' +
    '<span class="pr-orbe" aria-hidden="true">🔮</span><b>' + esc(titre) + "</b><small>" + tot + " questions · révélée le 1<sup>er</sup> " + esc(mo) + '</small><small class="pr-ou">ou dès que ' + txtLesN() + " ont joué</small>" + bar + pips([0, 0, 0]) + '<span class="pr-toque">Retourner la carte</span></button>';
  if (!edit) {
    const fait = !!(p.v && p.i && (!b.pole || typeof p.p === "number"));
    const chips = (p.v ? "<i>" + avatar(p.v) + esc(p.v) + "</i>" : "") + (p.i ? "<i>" + (p.i === "h" ? "📈 plus de +1 %" : "📉 pas plus de +1 %") + "</i>" : "") + (b.pole && typeof p.p === "number" ? "<i>🅿️ " + txtPole(p.p) + "</i>" : "");
    return h + '<div class="pr-pose"><div class="pr-carte pr-dos posee' + (fait ? "" : " partiel") + '"><span class="pr-sceau">' + (verrou ? "🔒 Dévoilée" : fait ? "✓ Posée" : "À compléter") + '</span><span class="pr-orbe" aria-hidden="true">🔮</span>' +
      "<b>" + esc(titre) + "</b><small>" + (verrou ? txtLesN(true) + " ont joué : plus de changement" : "Face cachée · " + rev) + "</small>" + pips([p.v, p.i, typeof p.p === "number"]) + "</div>" +
      (verrou ? "" : '<div class="pr-recap"><div><span class="pr-sec">Tes choix, toi seul les vois :</span><span class="pr-chips">' + chips + '</span></div><button type="button" class="pr-lien" id="prono-modif">' + (fait ? "Modifier" : "Compléter") + "</button></div>") + "</div>";   // verrouillée : tes choix sont dans « Pronostics posés par chacun »
  }
  const anim = PRONO_ANIM; PRONO_ANIM = false;
  const qh = (t, pts) => '<div class="pr-qh"><span class="pr-k">' + t + "</span>" + pts + "</div>";
  const ptsV = b.faux ? '<span class="pr-the">' + b.pg.ico + " juste +" + b.juste + " · faux −" + -b.faux + "</span>" : "<em>+1</em>";
  return h + '<div class="pr-carte pr-face' + (anim ? " pr-anim" : "") + '">' +
    '<p class="pr-secret">🤫 Secret · ' + rev + " · " + esc(txtBaremeProno(b)) + "</p>" +
    '<div class="pr-q">' + qh("🏆 Qui gagne " + esc(mo) + " ?", ptsV) + '<div class="pr-pil" role="group" aria-label="Vainqueur du mois" style="--n:' + D.personnes.length + '">' +
      D.personnes.map(x => '<button type="button" data-pv="' + esc(x.nom) + '" aria-pressed="' + (v === x.nom) + '">' + avatar(x.nom) + "<span>" + esc(x.nom) + "</span></button>").join("") + "</div></div>" +
    '<div class="pr-q">' + qh("📈 Le " + idx + " : plus de +1 % ?", "<em>+1</em>") + '<div class="pr-oui" role="group" aria-label="Le ' + idx + ' fera-t-il plus de +1 % ?"><button type="button" data-pi="h" aria-pressed="' + (i === "h") + '">📈 Oui</button><button type="button" data-pi="b" aria-pressed="' + (i === "b") + '">📉 Non</button></div></div>' +
    (b.pole ? '<div class="pr-q">' + qh("🅿️ Le " + idx + " en " + esc(mo) + ", en %", "<em>+1</em>") + '<div class="pr-pas"><button type="button" data-pp="-1" aria-label="moins 0,1">−</button>' +
      '<label class="pr-champ"><input id="prono-pole" type="text" inputmode="decimal" autocomplete="off" placeholder="ex. +1,8" aria-label="Pole position : ton chiffre pour le ' + idx + ' du mois, en %" value="' + (pv !== null ? (pv > 0 ? "+" : "") + String(pv).replace(".", ",") : "") + '"><span>%</span></label>' +
      '<button type="button" data-pp="1" aria-label="plus 0,1">+</button></div><span class="pr-sec prono-pole-aide">Le plus proche du vrai chiffre gagne (partagé si égalité).</span></div>' : "") +
    '<div class="pr-pied"><span class="pr-compte" aria-label="' + n + " réponse" + (n > 1 ? "s" : "") + " sur " + tot + '">' + n + "/" + tot + '</span><button class="btn pr-btn" type="button" id="prono-ok"' + (n ? "" : " disabled") + ">Poser face cachée</button></div>" +
    (p ? '<button type="button" class="pr-lien pr-annuler" id="prono-annuler">Annuler</button>' : "") + "</div>";
}
/** le verdict du mois fini (du 1er au 19 du mois suivant) : relit les points DÉJÀ calculés par le championnat, rien n'est recalculé */
function htmlPronoVerdict(y, qui) {
  if (apercuSaison()) return "";
  const d = new Date(), kc = d.getFullYear() * 100 + d.getMonth() + 1, kv = cleMoins(kc, 1);
  if (Math.floor(kv / 100) !== y || !pronoCompte(kv)) return "";
  let m = null; try { m = championnat(y).mois.find(z => z.k === kv); } catch (e) { return ""; }
  const rid = typeof moisSousRideau === "function" ? moisSousRideau() : 0; if (rid && kv >= rid) return "";   // 🏁 arbitre, 17/12 : pas de verdict avant d'avoir regardé la course
  const x = m && m.l.find(z => z.nom === qui), pr = x && x.prono; if (!pr) return "";
  const b = baremeProno(y, kv), mo = MOIS_L[kv % 100 - 1], idx = esc(D.marche.indices[iRef()]), gagnants = m.l.filter(z => z.rg === 1).map(z => z.nom);
  const okV = pr.v ? (gagnants.includes(pr.v) ? b.juste : b.faux) : 0, okP = pr.pole || 0, okI = pr.pts - okV - okP;
  const pts = n => '<span class="pr-pts ' + (n > 0 ? "ok" : "ko") + '">' + (n > 0 ? "✓ " : "✗ ") + sgnPts(n) + "</span>";
  const ligne = (ico, t, s, n) => '<div class="pr-res"><i aria-hidden="true">' + ico + "</i><span><b>" + t + "</b><small>" + s + "</small></span>" + pts(n) + "</div>";
  const proches = m.l.filter(z => z.prono && z.prono.pole && typeof z.prono.p === "number");
  return '<div><h3 class="s-h3">🔮 Pronostic <small>' + esc(moisLong(kv)) + "</small></h3></div>" + '<div class="pr-carte pr-face pr-verdict">' +
    '<div class="pr-vt"><b>' + esc(mo.replace(/^./, c => c.toUpperCase())) + " : verdict</b>" + (m.iR !== null ? '<span class="pr-sec">' + idx + ' : <b class="pr-n">' + pct(m.iR) + "</b></span>" : "") + "</div>" +
    ligne("🏆", pr.v ? esc(pr.v) : "Pas de choix", pr.v ? (gagnants.includes(pr.v) ? "Juste !" : "Gagnant : " + esc(gagnants.join(" et ") || "—")) + (b.pg ? " · " + b.pg.ico + " juste +" + b.juste + ", faux −" + -b.faux : "") : "pas répondu", okV) +
    ligne(pr.i === "b" ? "📉" : "📈", pr.i ? (pr.i === "h" ? "Plus de +1 %" : "Pas plus de +1 %") : "Pas de choix", m.iR !== null ? "Il a fait " + pct(m.iR) : idx + " inconnu", okI) +
    (b.pole && m.iR !== null ? ligne("🅿️", typeof pr.p === "number" ? txtPole(pr.p) : "Pas de chiffre", okP ? "Le plus proche !" : proches.length ? "Le plus proche : " + proches.map(z => esc(z.nom) + " (" + txtPole(z.prono.p) + ")").join(", ") : "pas de pole ce mois", okP) : "") +
    '<div class="pr-tot"><span class="pr-k">Au championnat</span><b class="' + (pr.pts > 0 ? "" : "ko") + '">' + sgnPts(pr.pts) + "</b></div></div>";
}
/** 😈 l'affiche « Recherché » (papier ancien, lisible en clair et en sombre) ; Théo, 17/12 : « réduis-la » → portrait à gauche, texte à droite (≈ 100 px de haut) */
function afficheRival(y, r, tampon, pied) {
  return '<div class="rv2-aff">' + (r ? '<span class="rv2-cadre">' + avatar(r) + "</span>" : '<span class="rv2-cadre rv2-q" aria-hidden="true">?</span>') +
    '<span class="rv2-d"><span class="rv2-t">Recherché</span>' + (r ? '<span class="rv2-nom">' + esc(r) + "</span>" : '<span class="rv2-nom rv2-q">???</span>') +
    '<span class="rv2-pr"><span class="rv2-prime">Prime : +3</span></span><span class="rv2-pt">' + (pied || "si tu finis devant lui en décembre") + "</span></span>" + (tampon || "") + "</div>";
}
function htmlRival(y, kOuvert) {
  const qui = moiPilote(); if (!qui || estChauffe(y) || !regleVisible("rival") || !regleActive("rival", y * 100 + 1)) return "";
  const r = rivalDe(y, qui), rr = r && !r.cache && r.r || null, fenetre = kOuvert === y * 100 + 1, autres = D.personnes.map(p => p.nom).filter(n => n !== qui);
  const h = '<div><h3 class="s-h3">😈 Rival de la saison <small>' + y + "</small></h3></div>";
  if (!fenetre) {
    if (!rr) return "";
    const rid = typeof moisSousRideau === "function" ? moisSousRideau() : 0, kMax = rid ? cleMoins(rid, 1) : 0;   // 🏁 arbitre, 17/12 : rien du mois dont la course n'est pas regardée
    let c = null, B = null; try { c = championnat(y); B = typeof etatBonusSaison === "function" ? etatBonusSaison(c, y, kMax || undefined) : null; } catch (e) { B = null; }
    const riv = B && B.riv && B.riv.r === rr ? B.riv : null;
    if (riv && riv.fin) return h + '<div class="rv2">' + afficheRival(y, rr, riv.gagne ? '<span class="rv2-tampon vert">+3 ✓</span>' : '<span class="rv2-tampon gris">Raté</span>',
      riv.gagne ? "Tu as fini devant lui : <b>+3</b> au championnat." : "Tu as fini derrière lui : pas de prime cette saison.") + "</div>";
    const vus = c ? c.mois.filter(m => !kMax || m.k <= kMax) : [], pl = vus.length ? vus[vus.length - 1].places || {} : {}, ord = n => n === 1 ? "1<sup>er</sup>" : n + "<sup>e</sup>";
    const rang = riv && riv.classe && pl[qui] && pl[rr];
    return '<div class="rv2-mini">' + avatar(rr) + "<span><b>Recherché : " + esc(rr) + "</b><small>" + (rang ? "Toi " + ord(pl[qui]) + " · lui " + ord(pl[rr]) + " · +3 en décembre" : "Prime +3 si tu finis devant lui en décembre") + "</small></span>" +
      (rang ? "<em" + (riv.devant ? "" : ' class="der"') + ">" + (riv.devant ? "devant ✓" : "derrière") + "</em>" : "") + "</div>";
  }
  const lim = "modifiable jusqu'au " + finFenetre(kOuvert);
  if (rr && !RIVAL_CHOIX && !RIVAL_EDIT) return h + '<div class="rv2">' + afficheRival(y, rr, '<span class="rv2-tampon">Secret</span>') +
    '<div class="rv2-etat"><span aria-hidden="true">🤫</span><span>Secret jusqu\'en décembre · ' + esc(lim) + '.</span><button type="button" class="pr-lien" id="rival-changer">Changer</button></div></div>';
  const sel = RIVAL_CHOIX || rr;
  return h + '<div class="rv2">' + afficheRival(y, sel, "", "secret · prime si tu finis devant lui en décembre") + '<div class="rv2-grille" role="group" aria-label="Rival de la saison" style="--n:' + autres.length + '">' + autres.map(n => '<button type="button" data-rs="' + esc(n) + '" aria-pressed="' + (sel === n) + '">' + avatar(n) + "<span>" + esc(n) + "</span></button>").join("") + "</div>" +
    '<div class="rv2-pied"><button class="btn rv2-btn" type="button" id="rival-ok"' + (sel ? "" : " disabled") + ">" + (sel ? "Choisir " + esc(sel) : "Choisis ton rival") + "</button>" + (rr ? '<button type="button" class="pr-lien" id="rival-annuler">Garder ' + esc(rr) + "</button>" : "") + "</div></div>";
}
function duelsApercu() { try { return JSON.parse(stock.get("versus.duelsApercu") || "{}"); } catch (e) { return {}; } }
function mesDuels() {
  let loc = {}; try { loc = JSON.parse(stock.get(cleMesDuels()) || "{}"); } catch (e) { loc = {}; }
  const srv = (typeof D !== "undefined" && D && D.mesDuels) || {};
  Object.keys(srv).forEach(y => { loc[y] = Object.assign({}, loc[y] || {}, srv[y]); });
  return loc;
}
function duelDe(y, nom, k) {
  if (apercuSaison()) { const d = (((duelsApercu()[y] || {})[nom]) || {})[k]; return d && d.cible ? d : null; }
  const d = ((((D.duels || {})[y] || {})[nom]) || {})[k];
  if (d && d.cible && vraiAdmin() && !adminActif() && nom !== moiPilote() && !circuitRevele(k)) return { cache: true };
  if (d && d.cible) return d;
  if (nom === moiPilote()) { const m = (mesDuels()[y] || {})[k]; if (m && m.cible) return Object.assign({ cache: true }, m); }
  return d && d.cache ? { cache: true } : null;
}
async function lancerDuel(y, k, cible) {
  const qui = moiPilote();
  if (apercuSaison()) {
    const a = duelsApercu(); a[y] = a[y] || {}; a[y][qui] = a[y][qui] || {};
    if (cible) a[y][qui][k] = { cible }; else delete a[y][qui][k];
    stock.set("versus.duelsApercu", JSON.stringify(a)); MEMO_SAISON = { d: null, m: {} };
    toast(cible ? "Aperçu : duel lancé contre " + cible + " sur " + moisLong(k) + "." : "Duel retiré."); rendreTrophees(); return;
  }
  if (SOURCE !== "api") { toast("Duels indisponibles hors connexion."); return; }
  // tout de suite à l'écran ; l'envoi suit, et on revient en arrière s'il échoue
  const m = mesDuels(), avant = JSON.stringify(m); m[y] = m[y] || {};
  if (cible) m[y][k] = { cible }; else delete m[y][k];
  const avantD = D.mesDuels ? JSON.stringify(D.mesDuels) : null;
  if (D.mesDuels) { D.mesDuels[y] = D.mesDuels[y] || {}; if (cible) D.mesDuels[y][k] = { cible }; else delete D.mesDuels[y][k]; }
  stock.set(cleMesDuels(), JSON.stringify(m)); MEMO_SAISON = { d: null, m: {} };
  if (simulation()) { toast(cible ? "👁️ Simulation : duel lancé pour voir, rien n'est envoyé." : "Duel retiré (simulation)."); rendreTrophees(); return; }
  toast(cible ? "⚔️ Duel lancé contre " + cible + " sur " + moisLong(k) + "." : "Duel retiré."); rendreTrophees();
  const rep = await posterAdmin({ action: "duel", personne: qui, mois: k, cible: cible || null });
  if (rep.ok) { if (rep.mesDuels) { const n = mesDuels(); n[y] = rep.mesDuels; stock.set(cleMesDuels(), JSON.stringify(n)); if (D.mesDuels) D.mesDuels[y] = rep.mesDuels; } if (rep.duels) D.duels = rep.duels; MEMO_SAISON = { d: null, m: {} }; }
  else { stock.set(cleMesDuels(), avant); if (avantD) D.mesDuels = JSON.parse(avantD); MEMO_SAISON = { d: null, m: {} }; toast(rep.message || "Duel impossible."); rendreTrophees(); }
}

/* ---------- Avatars « tête » : un portrait animé par pilote ---------- */
const TETE = {
  peau: ["#F6D5B8", "#EBC29F", "#D8A47C", "#B47A50", "#7F5034"],
  cheveux: ["#2A1C13", "#4A2F1E", "#7A5230", "#C9A063", "#141414", "#8E939B", "#9C4A22", "#C26A35", "#E9E1C8", "#D0558A", "#3557B8"],   // v21.38 : + platine, rose, bleu
  tenues: ["#D63333", "#17181B", "#5E6B3C", "#2F5FD0", "#EDEDED", "#7A3FB8", "#F08DB5", "#F2A33A", "#6B1F2C",   // v17.68 : + bordeaux (Nicolas)
    "#1E2A4A", "#4A6FA5", "#D9C3A0", "#1FA6A0", "#F2D13A", "#8A8F98", "#1F5E3A", "#7A4A2A", "#FF6B4A", "#F4EFE4"],   // v21.38 : marine, denim, beige, turquoise, jaune, gris, sapin, cuir, corail, crème
  coupes: ["Chauve", "Court", "Mèche", "Bouclés longs", "Rasé", "En pétard", "Bouclés courts", "Attachés"],
  barbes: ["Rasé de près", "3 jours", "Barbe courte", "Bouc", "Moustache", "Moustache + bouc"],
  lunettes: ["Sans", "Fines", "Rondes", "Soleil", "Aviateur", "Épaisses"],
  styles: ["T-shirt", "Polo", "Chemise ouverte", "Pull", "Capuche", "Combi de course", "Veste de ski",
    "Col V", "Marinière", "Sweat", "Veste en jean", "Blouson", "Bomber", "Costume", "Doudoune", "Maillot", "Col roulé", "Débardeur"],   // v21.38 (Théo) : plus de tenues
  expr: ["Sourire", "Grand sourire", "En coin", "Étonné", "Clin d'œil"],
  formes: ["Ovale", "Fin", "Rond"]
};
/* v21.38 (Théo) · fonds derrière le portrait (dessinés dans la tête, donc partout où elle s'affiche ; jamais en course, où chacun garde le fond de sa couleur).
   [nom, genre, valeurs] : 0 = Auto (le fond « Avatar » de l'écurie), puis couleurs unies, dégradés et motifs simples. */
const FONDS_TETE = [["Auto", "auto"],
  ["Crème", "uni", "#F4F1EA"], ["Pêche", "uni", "#FFD6A5"], ["Ciel", "uni", "#BDE0FE"], ["Menthe", "uni", "#C8F0D2"], ["Lavande", "uni", "#E4D4FF"], ["Rose", "uni", "#FFC8DD"], ["Ardoise", "uni", "#3A4050"], ["Nuit", "uni", "#111317"],
  ["Coucher de soleil", "deg", "#FFC56B", "#FF5E8A", "#6B2FA8"], ["Océan", "deg", "#7FE3F0", "#2F5FD0", "#14245E"], ["Forêt", "deg", "#C4F07A", "#3E9B4F", "#143D24"], ["Aube", "deg", "#FFF0B8", "#FFB3A7", "#B98BD9"], ["Nuit bleue", "deg", "#4B63C9", "#1B2466", "#070B22"], ["Ma couleur", "deg", "pilote"],
  ["Pois", "motif", "#FFE7A3", "#F2A33A"], ["Rayures", "motif", "#DDE8FF", "#4C7BE0"], ["Damier", "motif", "#F5F5F2", "#22252B"], ["Vagues", "motif", "#BFEFFF", "#2FA6D6"], ["Éclats", "motif", "#FFE08A", "#FF9F1C"], ["Confettis", "motif", "#FFFFFF", "#7A3FB8"], ["Étoiles", "motif", "#141B3D", "#FFE9A8"]];
const CHAMPS_TETE = ["peau", "coupe", "cheveux", "barbe", "lunettes", "style", "couleur", "expr", "dessous", "barbeC", "forme"];
const BORNES_TETE = [5, 8, 8, 6, 4, 7, 9, 3, 9, 8, 3];   // les 11 chiffres d'origine (ne jamais changer : têtes enregistrées, têtes par défaut)
/* v21.38 · suite « -xxxxxxxx » (base 36) : les choix au-delà des 11 chiffres (nouvelles tenues, couleurs, lunettes, expressions, cheveux, fond).
   Le serveur garde la tête telle quelle (V41 : lettres, chiffres et tirets, 48 au plus) ; une tête sans nouveauté reste à 11 chiffres. */
const EXT_TETE = ["style", "couleur", "dessous", "fond", "expr", "lunettes", "cheveux", "barbeC"];
const BORNES_EXT = { style: TETE.styles.length, couleur: TETE.tenues.length, dessous: TETE.tenues.length, fond: FONDS_TETE.length, expr: TETE.expr.length, lunettes: TETE.lunettes.length, cheveux: TETE.cheveux.length, barbeC: TETE.cheveux.length };
/* Portraits de départ, d'après les photos (plusieurs pour ceux qui changent souvent de tête) : chacun peut ensuite retoucher le sien */
const PRESETS_TETE = {
  theo: [["Portrait", "01011110000"]],
  clement: [["Portrait", "12110001010"]],
  kevin: [["Portrait", "10422210640"]],
  nicolas: [["Portrait", "16020080002"], ["Au ski", "16020600102"]],   // v17.69 (Théo, 2 photos) : bouclés courts bruns, front dégagé, barbe courte, visage rond, sourire ; T-shirt bordeaux ou veste de ski rouge
  devlin: [["Bouclés", "03050601261"], ["Attachés", "07020012021"], ["Coupé court", "06050601261"]]
};
function normNom(n) { return String(n || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
function portraitsDe(nom) { return PRESETS_TETE[normNom(nom)] || null; }
function presetTete(nom) {
  const p = portraitsDe(nom); if (p) return p[0][1];
  const h = hashTxt(nom), v = BORNES_TETE.map((b, i) => Math.floor(h / (i * 7 + 1)) % b); v[9] = v[2]; v[10] = 0; return v.join("");
}
/** Ancien format (9 chiffres) accepté : couleur de barbe = cheveux, visage ovale */
function teteValide(s) {
  if (typeof s !== "string") return false;
  const m = /^(\d{11})-([0-9a-z]{1,8})$/.exec(s), b = m ? m[1] : s;
  if (!((b.length === 9 || b.length === 11) && /^\d+$/.test(b) && b.split("").every((c, i) => +c < BORNES_TETE[i]))) return false;
  return !m || m[2].split("").every((c, i) => parseInt(c, 36) < BORNES_EXT[EXT_TETE[i]]);
}
function decodeTete(s) {
  const ok = teteValide(s), m = ok ? /^(\d+)(?:-([0-9a-z]+))?$/.exec(s) : null, v = m ? m[1] : "01011110000", o = { fond: 0 }; CHAMPS_TETE.forEach((c, i) => o[c] = i < v.length ? +v[i] : 0);
  if (v.length === 9) { o.barbeC = o.cheveux; o.forme = 0; }
  if (m && m[2]) m[2].split("").forEach((c, i) => o[EXT_TETE[i]] = parseInt(c, 36));   // v21.38 : la suite remplace les choix d'origine
  return o;
}
function encodeTete(o) {
  const borne = (k, b) => Math.max(0, Math.min(b - 1, o[k] | 0));
  const base = CHAMPS_TETE.map((c, i) => String(borne(c, BORNES_TETE[i]))).join("");
  const ext = EXT_TETE.some(k => (o[k] | 0) >= (k === "fond" ? 1 : BORNES_TETE[CHAMPS_TETE.indexOf(k)]));
  return ext ? base + "-" + EXT_TETE.map(k => borne(k, BORNES_EXT[k]).toString(36)).join("") : base;
}
/** v21.38 · le fond du portrait (dessiné derrière la tête, dans le cercle) ; "" = Auto (le fond « Avatar » de l'écurie) */
function fondTeteSvg(i, u, c) {
  const f = FONDS_TETE[i]; if (!f || f[1] === "auto") return "";
  const R = '<circle cx="20" cy="20" r="17.8" fill="', fin = '"/>';
  if (f[1] === "uni") return R + f[2] + fin;
  if (f[1] === "deg") { const s = f[2] === "pilote" ? ["color-mix(in srgb," + c + " 35%,#fff)", c, "color-mix(in srgb," + c + " 45%,#0d1016)"] : f.slice(2);
    return '<linearGradient id="' + u + 'fd" x1="0" y1="0" x2=".4" y2="1">' + s.map((x, k) => '<stop offset="' + k / (s.length - 1) + '" style="stop-color:' + x + '"/>').join("") + "</linearGradient>" + R + "url(#" + u + "fd)" + fin; }
  const a = f[2], b = f[3], P = (w, h, x, tr) => '<pattern id="' + u + 'fm" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse"' + (tr ? ' patternTransform="' + tr + '"' : "") + ">" + x + "</pattern>";
  const motif = {
    "Pois": P(8, 8, '<rect width="8" height="8" fill="' + a + '"/><circle cx="2" cy="2" r="1.3" fill="' + b + '"/><circle cx="6" cy="6" r="1.3" fill="' + b + '"/>'),
    "Rayures": P(6, 6, '<rect width="6" height="6" fill="' + a + '"/><rect width="3" height="6" fill="' + b + '"/>', "rotate(35)"),
    "Damier": P(8, 8, '<rect width="8" height="8" fill="' + a + '"/><rect width="4" height="4" fill="' + b + '"/><rect x="4" y="4" width="4" height="4" fill="' + b + '"/>'),
    "Vagues": P(10, 6, '<rect width="10" height="6" fill="' + a + '"/><path d="M0 4C2.5 1.6 7.5 1.6 10 4" stroke="' + b + '" stroke-width="1.2" fill="none"/>'),
    "Confettis": P(14, 14, '<rect width="14" height="14" fill="' + a + '"/><rect x="2" y="2" width="2.4" height="1.2" fill="' + b + '" transform="rotate(30 3 3)"/><rect x="9" y="4" width="2.4" height="1.2" fill="#F2A33A" transform="rotate(-25 10 5)"/><circle cx="5" cy="10" r=".9" fill="#1FA6A0"/><rect x="10" y="10" width="2.4" height="1.2" fill="#D63333" transform="rotate(60 11 11)"/>'),
    "Étoiles": P(12, 12, '<rect width="12" height="12" fill="' + a + '"/><path d="M3 1.6L3.5 3 5 3 3.8 3.9 4.2 5.3 3 4.5 1.8 5.3 2.2 3.9 1 3 2.5 3Z" fill="' + b + '"/><circle cx="9" cy="8.5" r=".6" fill="' + b + '"/><circle cx="7" cy="2.5" r=".35" fill="#fff"/>')
  }[f[0]];
  if (motif) return motif + R + "url(#" + u + "fm)" + fin;
  // Éclats : rayons de soleil autour du centre
  return '<clipPath id="' + u + 'fk"><circle cx="20" cy="20" r="17.8"/></clipPath>' + R + a + fin + '<g clip-path="url(#' + u + 'fk)" fill="' + b + '" opacity=".75">' + Array.from({ length: 12 }, (_, k) => '<path d="M20 20L' + (20 + 24 * Math.cos((k * 30 - 6) * Math.PI / 180)).toFixed(1) + " " + (20 + 24 * Math.sin((k * 30 - 6) * Math.PI / 180)).toFixed(1) + "L" + (20 + 24 * Math.cos((k * 30 + 6) * Math.PI / 180)).toFixed(1) + " " + (20 + 24 * Math.sin((k * 30 + 6) * Math.PI / 180)).toFixed(1) + 'Z"/>').join("") + "</g>";
}
/** V16.35 · accessoire du thème, posé sur la tête de chacun UNIQUEMENT dans les cartes 2D des circuits (clé = TRACES[id].peint).
 *  Chaque entrée renvoie { derriere?, corps?, cache? (masque la frange), dessus } dans le repère 40×40 de svgTete. */
const SKINS_TETE = {
  // v18.3 (Théo) : bonnet de Noël du vainqueur du tour de chauffe, dessiné SUR la tête (bande de fourrure au front, pointe tombante, pompon)
  noel: () => ({ cache: true, dessus: '<path d="M10.8 10.8C11.2 4.6 15.8 1.2 21 1.3C26.6 1.5 30.6 4.2 32.6 8.8C30.6 7.4 28.6 7 27.1 7.6C27.9 8.6 28.7 9.7 29.2 10.8Z" fill="#D62839"/><path d="M21 1.3C26.6 1.5 30.6 4.2 32.6 8.8C30.6 7.4 28.6 7 27.1 7.6C25.6 5 23.6 2.6 21 1.3Z" fill="#A51C2B"/><path d="M14 4.6C16 2.8 18.4 2 21 2" stroke="#fff" stroke-width=".6" opacity=".25" fill="none" stroke-linecap="round"/><rect x="9.6" y="9.4" width="20.8" height="4" rx="2" fill="#FBFAF7" stroke="#DDD9D0" stroke-width=".35"/><circle cx="32.7" cy="9.7" r="2.5" fill="#FBFAF7" stroke="#DDD9D0" stroke-width=".35"/>' }),
  // décembre · Garage : casquette de mécano à la couleur du pilote
  garage: c => ({ dessus: '<path d="M11.2 11.8C11 6.4 14.8 3.6 20 3.6S29 6.4 28.8 11.8Z" fill="' + c + '"/><path d="M11.2 11.8C11 6.4 14.8 3.6 20 3.6" fill="none" stroke="#fff" stroke-width=".5" opacity=".35"/><path d="M20 3.6V11.8" stroke="rgba(0,0,0,.2)" stroke-width=".5"/><path d="M9.6 11.4C13 13.6 27 13.6 30.4 11.4C30 13.8 27.6 14.6 20 14.6S10 13.8 9.6 11.4Z" fill="#1B1D22"/><circle cx="20" cy="8" r="2.1" fill="#fff"/><path d="M18.9 7.2L20 9.2 21.1 7.2" stroke="' + c + '" stroke-width=".7" fill="none"/>' }),
  // janvier · Forêt : guirlande de feuilles et une luciole
  foret: () => ({ dessus: [[11.4, 10.6, -50], [13.6, 7.6, -30], [16.6, 5.8, -12], [20, 5.2, 0], [23.4, 5.8, 12], [26.4, 7.6, 30], [28.6, 10.6, 50]].map(([x, y, a], i) => '<ellipse cx="' + x + '" cy="' + y + '" rx="1.6" ry="3" fill="' + (i % 2 ? "#5FA83F" : "#7BC24E") + '" transform="rotate(' + a + " " + x + " " + y + ')"/>').join("") + '<path d="M11 11.6C14 6.6 26 6.6 29 11.6" stroke="#3E7A2A" stroke-width=".7" fill="none"/><circle cx="31" cy="5.4" r="2.6" fill="#FFE77A" opacity=".35"/><circle cx="31" cy="5.4" r="1.1" fill="#FFF6B0"/>' }),
  // janvier 2027 · Ratatouille : la toque du petit chef
  ratatouille: () => ({ dessus: '<path d="M12.6 11.6V7.4C9.6 6.8 9.4 2.6 12.6 2.2C13.4 -.6 17 -1 18.6 .8C20 -1.2 24 -1 25 1.2C28.6 .6 30.6 5 27.4 7.4V11.6Z" fill="#FAFAF6" stroke="#C9C9C2" stroke-width=".7"/><path d="M12.6 9.2H27.4V11.8H12.6Z" fill="#ECECE6"/><path d="M16 3.4C16.4 5.4 16.6 7 16.4 9M20 2.6C20.2 5 20.2 7 20 9M24 3.4C23.6 5.4 23.4 7 23.6 9" stroke="#D8D8D0" stroke-width=".6" fill="none"/>' }),
  // février · Château : chapeau de sorcier pointu étoilé
  chateau: () => ({ dessus: '<path d="M12.6 10.4C15 7 17.6 1.6 22.4 -1.4C24.6 -2.6 26.6 -1.4 25 .4C24.2 1.6 25.4 6 27.6 10.4Z" fill="#3B2F63"/><path d="M14 9.2C17 8.6 23 8.6 26.6 9.2L26.9 10.4C23 9.9 17 9.9 13.4 10.4Z" fill="#C9A23A"/><ellipse cx="20" cy="10.8" rx="11.2" ry="2" fill="#2C2350"/><path d="M19.6 4.6L20.1 5.8 21.4 5.9 20.4 6.7 20.7 8 19.6 7.3 18.5 8 18.8 6.7 17.8 5.9 19.1 5.8Z" fill="#F5D76E"/><circle cx="23.4" cy="2.6" r=".5" fill="#F5D76E"/>' }),
  // mars · Pays des merveilles : haut-de-forme du Chapelier (et sa carte 10/6)
  terrier: () => ({ dessus: '<path d="M13.2 10.4L12.2 .6C16 -.6 24 -.6 27.8 .6L26.8 10.4Z" fill="#4A6B47"/><path d="M12.9 7.4C17 6.6 23 6.6 27.1 7.4L26.9 9.6C23 8.9 17 8.9 13.1 9.6Z" fill="#C8455C"/><ellipse cx="20" cy="10.8" rx="11.4" ry="2.1" fill="#3B5639"/><rect x="22.4" y="3.8" width="3.6" height="4.4" rx=".4" fill="#F7F1E0" transform="rotate(10 24 6)"/><text x="24.2" y="6.9" font-size="1.9" font-family="Georgia,serif" text-anchor="middle" fill="#7A2E2E" transform="rotate(10 24 6)">10/6</text>' }),
  // avril · Terre de l'Anneau : cape et capuche elfique, broche feuille
  anneau: () => ({ derriere: '<path d="M7.6 41C6.6 26 9 8.6 20 3.4C31 8.6 33.4 26 32.4 41Z" fill="#344F31"/>', corps: '<path d="M3 41C4 31 11 28.4 20 28.4S36 31 37 41Z" fill="#3F5B3A"/><path d="M20 28.6V41" stroke="rgba(0,0,0,.2)" stroke-width=".8"/><path d="M18.4 31.4C19.6 29.6 21.6 29.8 22 31.2 21.4 33.2 19.6 33.6 18.4 31.4Z" fill="#9BD07A" stroke="#E6E9EA" stroke-width=".45"/>',
    cache: true, dessus: '<path d="M10.4 19C9.8 9.4 14.2 4.8 20 4.8S30.2 9.4 29.6 19C28.6 12 25.4 8.8 20 8.8S11.4 12 10.4 19Z" fill="#4A6B43"/><path d="M12.4 13C14.4 9.6 25.6 9.6 27.6 13" stroke="#2C4229" stroke-width=".6" fill="none"/>' }),
  // mai 2027 · Pandora : marques bleues lumineuses sur le visage et natte
  pandora: () => ({ dessus: '<path d="M14 13.2C15.4 12.6 16.8 12.8 17.8 13.6M22.2 13.6C23.2 12.8 24.6 12.6 26 13.2" stroke="#7FE9FF" stroke-width=".8" fill="none"/><circle cx="13.4" cy="19.6" r=".7" fill="#7FE9FF"/><circle cx="14.8" cy="21.2" r=".6" fill="#7FE9FF"/><circle cx="26.6" cy="19.6" r=".7" fill="#7FE9FF"/><circle cx="25.2" cy="21.2" r=".6" fill="#7FE9FF"/><path d="M20 8.6V11.6M18.6 9.2L20 10.2 21.4 9.2" stroke="#7FE9FF" stroke-width=".6" fill="none"/><path d="M29.6 12C33 15 32 22 34 27C34.6 29 33.4 31.4 31.6 31.6C32.4 28.6 30.4 24 30.6 19.6C30.8 16.6 30 14.2 29.6 12Z" fill="#2A1C14" stroke="#120A06" stroke-width=".5"/><path d="M31 18.4L32.4 19.2M31.2 22.4L32.8 23.2M31.6 26.4L33.2 27.2" stroke="#7FE9FF" stroke-width=".5"/>' }),
  // mai 2028 · L'Arène : tenue noire et broche dorée à l'oiseau
  arene: () => ({ corps: '<path d="M3 41C4 32 11 28.5 20 28.5S36 32 37 41Z" fill="#23252B"/><path d="M15 28.6C16.4 31 23.6 31 25 28.6L25.4 30.4C23.6 32.6 16.4 32.6 14.6 30.4Z" fill="#14161A"/><circle cx="26.2" cy="34.2" r="2.5" fill="none" stroke="#E2B23C" stroke-width=".8"/><path d="M24.4 34.6C25.4 33.4 26.4 33.6 27.6 33C27 34.4 26 35.4 24.4 34.6Z" fill="#E2B23C"/>' }),
  // juin · Bataille spatiale : casque et combinaison orange de pilote de chasseur
  etoiles: c => ({ corps: '<path d="M3 41C4 32 11 28.5 20 28.5S36 32 37 41Z" fill="#E2762E"/><path d="M12 30.4L20 36.4 28 30.4M20 36.4V41" stroke="#F1F1EE" stroke-width="2" fill="none"/><rect x="17.2" y="35" width="5.6" height="3.2" rx=".6" fill="#8E9499"/>',
    cache: true, dessus: '<path d="M10.2 20C9.4 9.6 13.8 4 20 4S30.6 9.6 29.8 20L27.6 20C27.8 13.6 25 10.6 20 10.6S12.2 13.6 12.4 20Z" fill="#EEF0F2"/><path d="M12.2 9.6C14.6 6.4 25.4 6.4 27.8 9.6L27.4 11C25 8.6 15 8.6 12.6 11Z" fill="' + c + '"/><path d="M19 4.2H21V10.4H19Z" fill="' + c + '" opacity=".85"/><circle cx="11.4" cy="17.6" r="1.6" fill="#B7BCC2"/><circle cx="28.6" cy="17.6" r="1.6" fill="#B7BCC2"/>' }),
  // août · Monde à l'envers : casque audio orange des années 80
  envers: () => ({ dessus: '<path d="M10.8 17C10.4 7.8 14.6 4.4 20 4.4S29.6 7.8 29.2 17" fill="none" stroke="#2A2C31" stroke-width="1.5"/><rect x="8.9" y="14.4" width="4.4" height="6.6" rx="2" fill="#E8762C"/><rect x="26.7" y="14.4" width="4.4" height="6.6" rx="2" fill="#E8762C"/><rect x="8.4" y="15.4" width="2" height="4.6" rx=".8" fill="#2A2C31"/><rect x="29.6" y="15.4" width="2" height="4.6" rx=".8" fill="#2A2C31"/>' }),
  // décembre 2027 · Multivers (finale) : masque de héros à la couleur du pilote
  multivers: c => ({ dessus: '<path d="M11.6 15.2C14 13.2 18 13.8 20 15 22 13.8 26 13.2 28.4 15.2L27.8 18.8C25 19.6 22 18.6 20 17.6 18 18.6 15 19.6 12.2 18.8Z" fill="' + c + '"/><path d="M11.6 15.2C14 13.2 18 13.8 20 15 22 13.8 26 13.2 28.4 15.2" fill="none" stroke="#fff" stroke-width=".4" opacity=".4"/><path d="M14.8 16.8C15.8 15.9 17.6 15.9 18.4 16.9 17.4 17.6 15.8 17.6 14.8 16.8ZM25.2 16.8C24.2 15.9 22.4 15.9 21.6 16.9 22.6 17.6 24.2 17.6 25.2 16.8Z" fill="#fff"/>' }),
  // janvier 2027 · Dune : capuche de distille, masque et yeux bleus de l'épice
  dunes: () => ({ derriere: '<path d="M7.6 41C6.8 26 9.2 8.4 20 3.4C30.8 8.4 33.2 26 32.4 41Z" fill="#A9784A"/>', corps: '<path d="M3 41C4 31 11 28.4 20 28.4S36 31 37 41Z" fill="#5A4A3C"/><path d="M8 34H32M6.4 37.6H33.6M14 29.6V41M26 29.6V41" stroke="#3E3229" stroke-width=".8"/>',
    cache: true, dessus: '<path d="M10.4 19C9.8 9.4 14.2 4.8 20 4.8S30.2 9.4 29.6 19C28.6 12 25.4 8.8 20 8.8S11.4 12 10.4 19Z" fill="#B98A57"/><path d="M12.6 20.6C15 22.4 25 22.4 27.4 20.6L27 25.4C24.4 27.6 15.6 27.6 13 25.4Z" fill="#4A3D33"/><path d="M27 23C29.4 23.4 30.4 25.6 29.6 28.4" stroke="#4A3D33" stroke-width="1.1" fill="none"/><circle cx="16.6" cy="16.9" r="1.15" fill="#2F9BFF"/><circle cx="23.4" cy="16.9" r="1.15" fill="#2F9BFF"/><circle cx="16.6" cy="16.9" r="2.2" fill="#6CC4FF" opacity=".25"/><circle cx="23.4" cy="16.9" r="2.2" fill="#6CC4FF" opacity=".25"/>' }),
  // octobre · Chocolaterie : haut-de-forme prune à ruban doré
  chocolat: () => ({ dessus: '<path d="M13.4 10.4V2.2C16.4 1 23.6 1 26.6 2.2V10.4Z" fill="#5B2A4E"/><rect x="13.4" y="6.8" width="13.2" height="2.2" fill="#E3A83A"/><ellipse cx="20" cy="10.8" rx="11.2" ry="2" fill="#4A2140"/><path d="M14.4 2.6V9.8" stroke="#fff" stroke-width=".5" opacity=".2"/>' }),
  // novembre · Titans : veste du bataillon, sangles et cape verte
  titans: () => ({ derriere: '<path d="M4 41C4.6 33 7 29.6 11 28.6L29 28.6C33 29.6 35.4 33 36 41Z" fill="#2F5D3A"/>', corps: '<path d="M6 41C7 32 12 28.5 20 28.5S33 32 34 41Z" fill="#8A6A45"/><path d="M20 30V41" stroke="#F1EEE6" stroke-width="2.6"/><path d="M10 33L30 39M30 33L10 39" stroke="#3A2A1C" stroke-width=".9"/><path d="M11.4 33.4C12.4 32 14 32 14.4 33.6 13.4 34.6 12.2 34.6 11.4 33.4Z" fill="#fff"/><path d="M14.6 33.6C15.2 32 16.8 32 17.6 33.4 16.8 34.6 15.4 34.6 14.6 33.6Z" fill="#3C6DD8"/>' }),
  // décembre 2027 · L'Odyssée : casque grec de bronze à crête rouge
  odyssee: () => ({ cache: true, dessus: '<path d="M10.8 18C10.4 9.2 14.6 5 20 5S29.6 9.2 29.2 18L27.4 23.4C26.8 19 26.6 15.6 25.6 13.6C23.6 12.6 16.4 12.6 14.4 13.6C13.4 15.6 13.2 19 12.6 23.4Z" fill="#B98A3E"/><path d="M14.4 13.6C16.4 12.6 23.6 12.6 25.6 13.6" stroke="#7A5A22" stroke-width=".7" fill="none"/><path d="M19.2 13.2H20.8V19.6H19.2Z" fill="#B98A3E"/><path d="M10.6 9.4C11.6 1.6 28.4 1.6 29.4 9.4 27 5.8 13 5.8 10.6 9.4Z" fill="#D2402F"/><path d="M12.6 6.2C15.6 3.6 24.4 3.6 27.4 6.2M14.6 4.6V7M17.4 3.8V6.2M20 3.6V6M22.6 3.8V6.2M25.4 4.6V7" stroke="#8E2A20" stroke-width=".45" fill="none"/><path d="M13 9.6C16 8.4 24 8.4 27 9.6" stroke="#E4C06A" stroke-width=".8" fill="none"/>' })
};
/** v20.59 (Théo, 25/11) · ACCESSOIRE DU MOIS : la tête dessinée de chaque pilote porte un petit accessoire de l'univers du circuit du mois en cours
 *  (classement, course 2D/3D, écurie…). Il suit la tête, ne cache jamais le visage et reste lisible dans une pastille de 24 px.
 *  Secret : chacun n'apparaît qu'à partir du 1er de son mois ; décembre 2026 (chauffe) = le bonnet de Noël ; avant, rien.
 *  Un costume de carte (SKINS_TETE : carte 2D du circuit, accessoire mérité du dernier vainqueur) passe devant.
 *  Chaque entrée (c = couleur du pilote, ch = cheveux, u = identifiant unique) renvoie { fond? (derrière le corps), cache? (masque la frange), dessus }. */
const MOIS_ACCESSOIRE = ["dunes", "chateau", "terrier", "anneau", "pandora", "etoiles", "ratatouille", "envers", "odyssee", "chocolat", "titans", "multivers"];   // = Piste.TRACES[CAL_GP[mois]].peint (contrôlé par tavatars.js)
const ACCESSOIRES_TETE = {
  noel: () => SKINS_TETE.noel(),
  // janvier · Dune : chèche couleur sable (pan qui tombe sur l'épaule, tour de cou) et lunettes de sable relevées, verres bleu épice
  dunes: () => ({ cache: true, fond: '<path d="M11 12.4C8.4 16.4 8 22.6 9.4 29.4C10.4 32.4 13.4 33 14.4 31C12.6 25.8 12.4 19.4 13.6 13.6Z" fill="#E6D0A2" stroke="#B48A52" stroke-width=".45"/><path d="M10 18.2C9.7 22 10 25.8 11.2 29.6" stroke="#B5652E" stroke-width=".9" fill="none"/><path d="M11.6 15.4C11.2 19.6 11.5 24.6 12.6 30.4" stroke="#C6A46C" stroke-width=".5" fill="none"/>',
    dessus: '<path d="M10.6 15.6C9.8 7.6 14.2 3 20 3S30.2 7.6 29.4 15.6C28.4 12.8 27 11.6 25.2 11.3C21.8 12 18.2 12 14.8 11.3C13 11.6 11.6 12.8 10.6 15.6Z" fill="#EEDCB2" stroke="#B48A52" stroke-width=".45"/>' +
      '<path d="M11.6 9.6C15.2 5.8 24.4 4.8 28.6 7.8M13.4 6C17 3.6 23.4 3.4 26.4 5.4" stroke="#C49A5E" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
      '<path d="M10.8 13.6C14.4 10.2 25.6 10.2 29.2 13.6L29.3 14.9C25.6 11.8 14.4 11.8 10.7 14.9Z" fill="#B5652E"/>' +
      '<path d="M14.4 26.4C17 28.4 23 28.4 25.6 26.4L26.8 29.4C23.6 31.8 16.4 31.8 13.2 29.4Z" fill="#E6D0A2" stroke="#B48A52" stroke-width=".4"/><path d="M13.9 27.9C17 30.1 23 30.1 26.1 27.9" stroke="#B5652E" stroke-width=".8" fill="none"/>' +
      '<path d="M10.6 10.2C14 8.2 26 8.2 29.4 10.2" stroke="#4E3A28" stroke-width="1.3" fill="none"/>' +
      '<circle cx="16.3" cy="8.8" r="2.6" fill="#2F9BFF" stroke="#8A6A3A" stroke-width="1"/><circle cx="23.7" cy="8.8" r="2.6" fill="#2F9BFF" stroke="#8A6A3A" stroke-width="1"/>' +
      '<path d="M18.9 8.8H21.1" stroke="#8A6A3A" stroke-width="1"/><circle cx="15.5" cy="8" r=".8" fill="#fff" opacity=".75"/><circle cx="22.9" cy="8" r=".8" fill="#fff" opacity=".75"/>' }),
  // février · Château : écharpe de maison rayée (bordeaux et or), un pan qui tombe sur la poitrine
  chateau: () => ({ dessus: '<path d="M21.6 29.6L27.4 29L28.8 40.4L22.6 41Z" fill="#7A1F2B" stroke="#4A0F18" stroke-width=".4"/>' +
      [31.6, 34.6, 37.6].map(y => '<path d="M' + (21.8 + (y - 29.6) * .1).toFixed(2) + " " + y + "L" + (27.6 + (y - 29.6) * .12).toFixed(2) + " " + (y - .4) + "L" + (27.8 + (y + 1.4 - 29.6) * .12).toFixed(2) + " " + (y + 1) + "L" + (21.9 + (y + 1.4 - 29.6) * .1).toFixed(2) + " " + (y + 1.4) + 'Z" fill="#E2B33C"/>').join("") +
      '<path d="M12.4 24.6C15.8 27.6 24.2 27.6 27.6 24.6L29.2 30C24.8 34 15.2 34 10.8 30Z" fill="#7A1F2B" stroke="#4A0F18" stroke-width=".4"/>' +
      '<path d="M11.8 26.6C15.6 30.2 24.4 30.2 28.2 26.6M11.2 28.6C15.4 32.4 24.6 32.4 28.8 28.6" stroke="#E2B33C" stroke-width="1.2" fill="none"/>' +
      '<path d="M20.8 29.6C22 28.4 26 28.2 27.4 29.6 26.8 32.4 22 32.6 20.8 29.6Z" fill="#8E2533" stroke="#4A0F18" stroke-width=".35"/>' }),
  // mars · Merveilles : haut-de-forme du Chapelier, penché, ruban rouge et sa carte « 10/6 »
  terrier: () => ({ dessus: '<g transform="rotate(-9 20 8)"><path d="M14 8.2L13 .6C16.6 -.2 23.4 -.2 27 .6L26 8.2Z" fill="#46684F"/><path d="M14.8 1.2L15.5 7.6" stroke="#fff" stroke-width=".6" opacity=".22"/>' +
      '<path d="M13.6 5H26.4L26.2 7.4H13.8Z" fill="#C8455C"/><ellipse cx="20" cy="8.5" rx="10.8" ry="2" fill="#33503D"/>' +
      '<rect x="22.6" y="1.4" width="3.6" height="4.4" rx=".4" fill="#F7F1E0" stroke="#B9A98A" stroke-width=".25" transform="rotate(12 24.4 3.6)"/><text x="24.4" y="4.2" font-size="1.7" font-family="Georgia,serif" text-anchor="middle" fill="#7A2E2E" transform="rotate(12 24.4 3.6)">10/6</text></g>' }),
  // avril · Anneau : cape elfique verte, broche feuille, fin diadème d'argent
  anneau: () => ({ fond: '<path d="M4 41C4.6 33.6 7.4 29.8 11.6 28.8H28.4C32.6 29.8 35.4 33.6 36 41Z" fill="#3A5636"/>',
    dessus: '<path d="M4.8 41C5.8 33.6 9.4 29.8 14.6 29L16 31C12.8 32.6 10.6 36 10 41ZM35.2 41C34.2 33.6 30.6 29.8 25.4 29L24 31C27.2 32.6 29.4 36 30 41Z" fill="#4A6B43"/>' +
      '<path d="M17.6 31.6C18.2 29.2 21.6 28.6 22.8 29.6C22.4 32 19.4 33 17.6 31.6Z" fill="#9BD07A" stroke="#E6EAEC" stroke-width=".55"/><path d="M18.2 31.4L22.2 29.8" stroke="#5E8F44" stroke-width=".35"/>' +
      '<path d="M11.4 12.6C14.6 10.2 25.4 10.2 28.6 12.6" stroke="#5E666D" stroke-width="1.9" fill="none"/><path d="M11.4 12.6C14.6 10.2 25.4 10.2 28.6 12.6" stroke="#EEF1F3" stroke-width="1.1" fill="none"/>' +
      '<path d="M20 6.6C23.2 8.4 23.4 12.2 20 14.6C16.6 12.2 16.8 8.4 20 6.6Z" fill="#8FCB6A" stroke="#F2F4F5" stroke-width=".7"/><path d="M20 7.6V13.8M20 10.2L21.6 9.2M20 11.8L18.4 10.8" stroke="#4E7F36" stroke-width=".45" fill="none"/>' }),
  // mai · Pandora : natte perlée (plume au bout) et points bleus lumineux sur les pommettes
  pandora: (c, ch) => ({ dessus: [12.6, 15.2, 17.8, 20.4, 23, 25.6, 28.2].map((y, i) => '<ellipse cx="' + (29.2 + i * .34).toFixed(2) + '" cy="' + y + '" rx="1.9" ry="1.85" fill="' + ch + '" stroke="#0B3D4A" stroke-width=".55" transform="rotate(' + (i % 2 ? 28 : -28) + " " + (29.2 + i * .34).toFixed(2) + " " + y + ')"/>').join("") +
      '<path d="M29.4 12.6C29.8 18 30.6 24 31.4 28.6" stroke="#3FD8F0" stroke-width=".45" fill="none" opacity=".9"/>' + [[29.8, 16.6], [30.5, 22.4], [31.6, 29.8]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.35" fill="#3FD8F0" stroke="#0B3D4A" stroke-width=".45"/>').join("") +
      '<path d="M31.6 30.6C32.8 32.6 32.6 35 31.2 36.4C30.4 34.6 30.4 32.4 31.6 30.6Z" fill="#E8643A"/>' +
      [[13, 14.4, .55], [12.9, 15.9, .65], [13.1, 19.6, .65], [13.7, 21, .5], [27, 14.4, .55], [27.1, 15.9, .65], [26.9, 19.6, .65], [26.3, 21, .5]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 2.2).toFixed(2) + '" fill="#6CE6FF" opacity=".28"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#7FF0FF"/>').join("") +
      '<path d="M19.1 15.2L20 16 20.9 15.2" stroke="#7FF0FF" stroke-width=".6" fill="none" stroke-linecap="round"/>' }),
  // juin · Étoiles : casque blanc de pilote de chasseur (visière relevée, bandes à sa couleur) et col de combinaison orange
  etoiles: c => ({ cache: true, dessus: '<path d="M10.4 19.6C9.6 9.4 14 4 20 4S30.4 9.4 29.6 19.6L27.8 19.8C27.8 13.6 25 10.8 20 10.8S12.2 13.6 12.2 19.8Z" fill="#F1F2F0" stroke="#B9BEC3" stroke-width=".5"/>' +
      '<path d="M12.6 9C15 6.4 25 6.4 27.4 9L27 10.4C24.6 8.4 15.4 8.4 13 10.4Z" fill="' + c + '"/><path d="M19.1 4.1H20.9V8H19.1Z" fill="' + c + '"/>' +
      '<path d="M12.6 10.6C15.6 9.2 24.4 9.2 27.4 10.6L27 12.6C24.2 11.6 15.8 11.6 13 12.6Z" fill="#E9A23B" stroke="#9A6418" stroke-width=".4"/><path d="M14.4 10.8C16 10.4 17.6 10.3 19 10.3" stroke="#fff" stroke-width=".5" opacity=".7"/>' +
      '<circle cx="11.2" cy="17.4" r="2" fill="#C9CED3" stroke="#8E959C" stroke-width=".4"/><circle cx="28.8" cy="17.4" r="2" fill="#C9CED3" stroke="#8E959C" stroke-width=".4"/><circle cx="28.8" cy="17.4" r=".7" fill="' + c + '"/><circle cx="11.2" cy="17.4" r=".7" fill="' + c + '"/>' +
      '<path d="M11.8 19.4C12.8 23.4 15.6 26 18 26.8M28.2 19.4C27.2 23.4 24.4 26 22 26.8" stroke="#6B7177" stroke-width=".55" fill="none"/>' +
      '<path d="M15.2 28.4C17.2 30.6 22.8 30.6 24.8 28.4L25.6 31C22.8 33.2 17.2 33.2 14.4 31Z" fill="#E2762E"/><path d="M20 30.6V33" stroke="#B4561B" stroke-width=".5"/>' }),
  // juillet · Petit Chef : la toque plissée… et un petit rat gris qui pointe le museau
  ratatouille: () => ({ dessus: '<path d="M12.8 11.2V7.2C9.8 6.6 9.6 2.6 12.6 2C13.4 -.6 17 -.8 18.6 .8C20 -1 24 -.8 25 1.2C28.6 .6 30.4 4.8 27.2 7.2V11.2Z" fill="#FBFBF7" stroke="#BDBDB5" stroke-width=".6"/>' +
      '<path d="M12.8 8.6H27.2V11.4H12.8Z" fill="#ECECE5" stroke="#BDBDB5" stroke-width=".4"/><path d="M16.2 3.4C16.6 5.4 16.8 7 16.6 8.6M20 2.4C20.2 4.8 20.2 6.8 20 8.6M23.8 3.4C23.4 5.4 23.2 7 23.4 8.6" stroke="#D4D4CC" stroke-width=".6" fill="none"/>' +
      '<path d="M26.8 6.6C29.6 6.6 31.2 8 31.4 10.2" stroke="#C99A9A" stroke-width=".55" fill="none" stroke-linecap="round"/>' +
      '<circle cx="25.4" cy="2.2" r="1.25" fill="#9A9AA3"/><circle cx="25.4" cy="2.2" r=".65" fill="#F2B8C0"/><circle cx="28.4" cy="2.6" r="1.25" fill="#9A9AA3"/><circle cx="28.4" cy="2.6" r=".65" fill="#F2B8C0"/>' +
      '<ellipse cx="27" cy="4.4" rx="2.3" ry="1.8" fill="#A9A9B1"/><path d="M27 6.2C27.4 6.4 28 6.4 28.4 6" stroke="#6E6E78" stroke-width=".3" fill="none"/><circle cx="27.1" cy="5.6" r=".45" fill="#E88A9A"/>' +
      '<circle cx="26.2" cy="4.2" r=".35" fill="#1d1d1f"/><circle cx="27.9" cy="4.2" r=".35" fill="#1d1d1f"/>' }),
  // août · Monde à l'envers : bandeau éponge des années 80 et talkie-walkie à la poitrine
  envers: () => ({ dessus: '<path d="M10.8 11.4C14.4 8.2 25.6 8.2 29.2 11.4L29.2 14.6C25.6 11.6 14.4 11.6 10.8 14.6Z" fill="#F7F4EC" stroke="#3A2A24" stroke-width=".5"/>' +
      '<path d="M10.9 12.4C14.5 9.3 25.5 9.3 29.1 12.4" stroke="#D8343A" stroke-width="1.1" fill="none"/><path d="M10.9 13.7C14.5 10.6 25.5 10.6 29.1 13.7" stroke="#2E5BB8" stroke-width=".95" fill="none"/>' +
      '<path d="M29 30.4L30.4 24.6" stroke="#1B1C20" stroke-width="1.1" stroke-linecap="round"/><circle cx="30.4" cy="24.4" r=".8" fill="#1B1C20"/>' +
      '<rect x="24.8" y="30" width="5.6" height="8.8" rx=".9" fill="#2A2C31" stroke="#0A0A0C" stroke-width=".4"/><path d="M25.8 34H29.4M25.8 35.4H29.4M25.8 36.8H29.4" stroke="#7A7E86" stroke-width=".5"/>' +
      '<rect x="25.6" y="30.8" width="4" height="2.1" rx=".4" fill="#9DD87A"/><circle cx="29.6" cy="38" r=".5" fill="#FF8A3A"/>' }),
  // septembre · Odyssée : couronne de laurier dorée
  odyssee: () => ({ dessus: (() => {
    const cy = 14.8, rx = 9.4, ry = 9.4, f = (x, y, a, c) => '<ellipse cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" rx=".9" ry="2.1" fill="' + c + '" stroke="#6E4C0C" stroke-width=".35" transform="rotate(' + a.toFixed(0) + " " + x.toFixed(2) + " " + y.toFixed(2) + ')"/>';
    let s = '<path d="M' + (20 - rx * Math.sin(1.45)).toFixed(2) + " " + (cy - ry * Math.cos(1.45)).toFixed(2) + "A" + rx + " " + ry + " 0 0 1 " + (20 + rx * Math.sin(1.45)).toFixed(2) + " " + (cy - ry * Math.cos(1.45)).toFixed(2) + '" stroke="#8A6414" stroke-width=".8" fill="none"/>';
    for (const sens of [-1, 1]) for (let i = 0; i < 5; i++) {
      const t = 1.4 - i * .27, x = 20 + sens * rx * Math.sin(t), y = cy - ry * Math.cos(t), nx = sens * Math.sin(t), ny = -Math.cos(t);   // normale vers l'extérieur
      const a = Math.atan2(ny, nx) * 57.3;   // feuille couchée le long de la branche
      s += f(x + nx * 1.1, y + ny * 1.1, a + sens * 30, "#E2BE4E") + f(x - nx * 1.1, y - ny * 1.1, a - sens * 30, "#C79A2E");
    }
    return s + '<circle cx="20" cy="' + (cy - ry + .2) + '" r="1.05" fill="#F5D76E" stroke="#6E4C0C" stroke-width=".35"/>';
  })() }),
  // octobre · Chocolaterie : grand haut-de-forme violet, ruban doré et sucette en spirale
  chocolat: () => ({ dessus: '<g transform="rotate(7 20 8)"><path d="M14.2 8.3V-.4H25.8V8.3Z" fill="#5B2A86"/><path d="M15 .2V7.6" stroke="#fff" stroke-width=".6" opacity=".22"/>' +
      '<path d="M14.2 5H25.8V7.3H14.2Z" fill="#E3A83A"/><ellipse cx="20" cy="8.6" rx="10.8" ry="2" fill="#44206A"/>' +
      '<path d="M24.6 6.2L26.6 1.6" stroke="#F4EDE0" stroke-width=".55"/><circle cx="26.8" cy="1.4" r="1.7" fill="#FF6FA8"/><path d="M26.8 1.4m-.9 0a.9 .9 0 1 1 .9 .9a.5 .5 0 1 1 -.4 -.5" stroke="#fff" stroke-width=".4" fill="none"/></g>' }),
  // novembre · Titans : cape verte du bataillon (capuche baissée), sangles et insigne aux deux ailes
  titans: () => ({ fond: '<path d="M4 41C4.6 33.4 7.4 29.6 11.6 28.6H28.4C32.6 29.6 35.4 33.4 36 41Z" fill="#2A5534"/><path d="M12.4 27.6C14.6 25.2 25.4 25.2 27.6 27.6L28.8 30.2H11.2Z" fill="#24492D"/>',
    dessus: '<path d="M10.6 33.4H29.4M11.2 36.6H28.8" stroke="#3A2A1C" stroke-width=".8"/>' +
      '<path d="M4.6 41C5.4 33.4 8.8 29.6 13.6 28.8L14.6 30.8C11.6 32.2 9.8 36 9.4 41ZM35.4 41C34.6 33.4 31.2 29.6 26.4 28.8L25.4 30.8C28.4 32.2 30.2 36 30.6 41Z" fill="#2F5D3A"/>' +
      '<path d="M18.4 30.8C19.4 29.6 20.6 29.6 21.6 30.8 20.6 31.8 19.4 31.8 18.4 30.8Z" fill="#C9CED3" stroke="#6B7177" stroke-width=".3"/>' +
      '<path d="M21.6 35.4C22.6 33.6 24.4 33.6 24.8 35.6 23.8 36.8 22.4 36.8 21.6 35.4Z" fill="#fff" stroke="#3A2A1C" stroke-width=".25"/><path d="M24.6 35.6C25.2 33.6 27 33.6 27.8 35.2 27 36.6 25.4 36.8 24.6 35.6Z" fill="#3C6DD8" stroke="#1F3A80" stroke-width=".25"/>' }),
  // décembre · Multivers : un éclat cosmique qui flotte au-dessus de la tête, des étincelles et un anneau de portail
  multivers: (c, ch, u) => ({ dessus: '<defs><linearGradient id="' + u + 'mv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#C79BFF"/><stop offset="1" stop-color="#3FD0F0"/></linearGradient></defs>' +
      '<ellipse cx="20" cy="7.4" rx="10.4" ry="2.3" fill="none" stroke="#FFB547" stroke-width=".75" stroke-dasharray="1.4 .9" opacity=".95"/>' +
      '<circle cx="29" cy="6.6" r="5.8" fill="#B57BFF" opacity=".32"/><path d="M29 .6L32.8 6.2 29.8 12.8 25.6 7Z" fill="url(#' + u + 'mv)" stroke="#2A0F5C" stroke-width=".85" stroke-linejoin="round"/><path d="M29 .6L29.8 12.8M25.6 7L32.8 6.2" stroke="#fff" stroke-width=".4" opacity=".65"/>' +
      [[23.6, 2.4, 1.1], [33.2, 9, .9], [12.6, 4.2, .8]].map(([x, y, r]) => '<path d="M' + x + " " + (y - r * 1.8) + "L" + (x + r * .35) + " " + (y - r * .35) + "L" + (x + r * 1.8) + " " + y + "L" + (x + r * .35) + " " + (y + r * .35) + "L" + x + " " + (y + r * 1.8) + "L" + (x - r * .35) + " " + (y + r * .35) + "L" + (x - r * 1.8) + " " + y + "L" + (x - r * .35) + " " + (y - r * .35) + 'Z" fill="#FFF3C4"/>').join("") })
};
/** 👑 Roi des Failles 2027 (Théo, 09/12/2026) · « la couronne fracturée », accessoire de tête EXCLUSIF (un seul roi au monde ; js/3-podium.js : roiFailles) :
 *  une couronne d'or fendue en deux par une faille de lumière (cyan, magenta, cœur blanc), les deux moitiés décalées, une gemme de chaque côté,
 *  deux éclats qui flottent. Dessin à nous, sans filtre ni animation : lisible en vignette comme en grand, en clair comme en sombre. Repère 40×40 de svgTete. */
function COURONNE_FRACTUREE(u) {
  const o = "url(#" + u + "cfo)", faille = "M19.9 .4 19.3 5 20.5 7.8 19.5 10.2 20.4 13.2";
  return '<defs><linearGradient id="' + u + 'cfo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6CC"/><stop offset=".45" stop-color="#F2C440"/><stop offset="1" stop-color="#9A6716"/></linearGradient></defs>' +
    '<path d="M10.2 12.4L9.6 4 13.4 7.8 16.4 1.8 18.8 7 18 9 19.2 10.6 18.4 12.4Z" fill="' + o + '" stroke="#4A2C05" stroke-width=".55" stroke-linejoin="round"/>' +   // la moitié gauche
    '<path d="M21.4 11.8L20.6 9.8 21.8 8.2 20.9 6.4 23.6 1.2 26.6 7.2 30.6 3.2 30 11.8Z" fill="' + o + '" stroke="#4A2C05" stroke-width=".55" stroke-linejoin="round"/>' +   // la moitié droite, décalée
    '<path d="M10.1 10.3H18.9L18.4 12.4H10.2ZM21.1 9.7H30.1L30 11.8H21.4Z" fill="#2A1660"/>' +   // le bandeau d'obsidienne
    '<circle cx="14.2" cy="11.3" r="1" fill="#FF3FD2" stroke="#FFF6CC" stroke-width=".35"/><circle cx="25.8" cy="10.7" r="1" fill="#3FE0FF" stroke="#FFF6CC" stroke-width=".35"/>' +
    [[9.6, 4], [16.4, 1.8], [23.6, 1.2], [30.6, 3.2]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".8" fill="#FFF6CC" stroke="#4A2C05" stroke-width=".3"/>').join("") +
    '<path d="' + faille + '" fill="none" stroke="#3FE0FF" stroke-width="2" opacity=".45" stroke-linecap="round"/><path d="' + faille + '" fill="none" stroke="#FF3FD2" stroke-width="1" opacity=".75" stroke-linecap="round" transform="translate(.35 0)"/>' +
    '<path d="' + faille + '" fill="none" stroke="#FFFFFF" stroke-width=".45" stroke-linecap="round"/>' +   // la faille qui la fend
    '<path d="M12.3 .3L13.3 1.5 12.5 2.7 11.6 1.5Z" fill="#B57BFF" stroke="#2A1660" stroke-width=".3"/><path d="M33 6.6L34.2 7.6 33.4 9 32.5 7.8Z" fill="#F2C440" stroke="#4A2C05" stroke-width=".3"/>';   // deux éclats qui flottent
}
ACCESSOIRES_TETE.fracturee = (c, ch, u) => ({ dessus: '<g class="acc-cf">' + COURONNE_FRACTUREE(u) + "</g>" });
/** la couronne fracturée seule (badge de la vitrine, carte Légende), px de large */
function svgCouronneFracturee(px) { const w = px || 24; return '<svg class="cf-svg" width="' + w + '" height="' + Math.round(w * 15 / 28) + '" viewBox="8 -.4 28 15" aria-hidden="true">' + COURONNE_FRACTUREE("cf" + (++NSVG)) + "</svg>"; }
/** 🎅 Avent 26/11 · la couronne de houx dorée (roi des jeux de Noël 2026) : un cercle d'or sur le front, feuilles de houx dorées, baies rouges, une étoile */
function COURONNE_HOUX() {
  const fe = (x, y, a) => '<path d="M0-2.3L.8-1.4 1.5-1.6 1.2-.5 1.6.4.8.5 0 2.3-.8.5-1.6.4-1.2-.5-1.5-1.6-.8-1.4Z" transform="translate(' + x + " " + y + ") rotate(" + a + ')" fill="#F2C94C" stroke="#6B4B0C" stroke-width=".35"/>';
  // 👑 (Théo, 05/12/2026 : « c'est le roi de Noël, il faut que ce soit génial pour lui ») couronne agrandie (×1,32, posée au-dessus des sourcils) et étoile qui scintille (CSS, coupée en mode léger)
  return { dessus: '<g class="hx-grand" transform="translate(20 11.8) scale(1.32) translate(-20 -11.4)"><path d="M11 11.4C14.2 7.6 25.8 7.6 29 11.4" stroke="#7A4A0C" stroke-width="1.9" fill="none"/><path d="M11 11.4C14.2 7.6 25.8 7.6 29 11.4" stroke="#F7CF55" stroke-width="1.1" fill="none"/>' +
    [[12.2, 10.4, -55], [14.6, 8.6, -30], [17.2, 7.7, -12], [22.8, 7.7, 12], [25.4, 8.6, 30], [27.8, 10.4, 55]].map(([x, y, a]) => fe(x, y, a)).join("") +
    '<circle cx="19.1" cy="7.6" r="1" fill="#E0213A" stroke="#7A0E1C" stroke-width=".3"/><circle cx="20.9" cy="7.6" r="1" fill="#E0213A" stroke="#7A0E1C" stroke-width=".3"/><circle cx="20" cy="6.6" r="1" fill="#E0213A" stroke="#7A0E1C" stroke-width=".3"/></g>' +
    '<g class="houx-scint"><path d="M20 2.2L20.6 3.9 22.3 4.4 20.6 4.9 20 6.6 19.4 4.9 17.7 4.4 19.4 3.9Z" transform="translate(20 2.7) scale(1.15) translate(-20 -4.4)" fill="#FFF6CC" stroke="#9A6716" stroke-width=".3"/></g>' };
}
/** Clé de l'accessoire du mois (null = aucun) : bonnet de Noël en décembre 2026, puis celui du circuit du mois, jamais avant le 1er du mois.
 *  Aperçu admin (double sécurité) : « versus.apercuAcc » en mémoire de session, seulement si apercuAutorise(). */
function accessoireDuMois(quand) {
  try { if (!quand && apercuAutorise() && !simulation() && apercuVisible("acc")) { const a = sessionStorage.getItem("versus.apercuAcc"); if (a && ACCESSOIRES_TETE[a]) return a; } } catch (e) { /* stockage indisponible */ }
  const d = quand ? new Date(quand) : new Date();
  return accessoireDeMoisK(d.getFullYear() * 100 + d.getMonth() + 1);
}
/* 🎭 (Théo, 09/12/2026 : « Nicolas voulait enlever le bonnet de Noël et ne pouvait pas ») · L'ACCESSOIRE CHOISI, dans « Mon portrait ».
   Chaque mois sort un accessoire, offert à tous (gagnant ou pas) : on peut garder « celui du mois » (automatique, par défaut), n'en mettre « aucun »,
   ou remettre un accessoire DÉJÀ SORTI. Jamais celui d'un mois à venir (secret). Enregistré avec l'écurie (champ « accessoire » : absent = automatique,
   "aucun", ou la clé), donc tout le monde le voit, partout où la tête est dessinée (svgTete). Le serveur (versus/API.js, vsAccessoiresSortis_) refait la même liste.
   Plus tard (2028…) : ajouter le mois dans ACC_PAR_MOIS (aaaamm → clé), son dessin dans ACCESSOIRES_TETE et son nom dans ACC_NOMS (et pareil au serveur). */
const ACC_PAR_MOIS = { 202612: "noel" };
function accessoireDeMoisK(k) { if (k < 202612) return null; if (k >= CARTES_DES) return carteDuMoisK(k) || null; return ACC_PAR_MOIS[k] || MOIS_ACCESSOIRE[k % 100 - 1] || null; }   // 🔗 2028 (décision 5) : l'accessoire de la carte 2D du mois (même clé que la carte ; son dessin arrive avec elle, js/44-annees.js)
const ACC_NOMS = { noel: "Bonnet de Noël", dunes: "Chèche des sables", chateau: "Écharpe de maison", terrier: "Chapeau du Chapelier", anneau: "Cape elfique", pandora: "Natte perlée",
  etoiles: "Casque de chasseur", ratatouille: "Toque et petit rat", envers: "Bandeau des années 80", odyssee: "Couronne de laurier", chocolat: "Chapeau violet", titans: "Cape du bataillon", multivers: "Éclat cosmique", fracturee: "Couronne fracturée", houx: "Couronne du roi" };
let MEMO_ACC_SORTIS = null;
function moisReelAcc() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
/** les accessoires déjà sortis (vraie date, jamais l'aperçu admin), du plus ancien au plus récent : [{ k: clé, m: aaaamm de sa sortie }] */
function accessoiresObtenus() {
  const d = new Date(), fin = d.getFullYear() * 100 + d.getMonth() + 1;
  if (MEMO_ACC_SORTIS && MEMO_ACC_SORTIS.fin === fin) return MEMO_ACC_SORTIS.l;
  const l = [];
  for (let k = 202612; k <= fin; k = k % 100 === 12 ? k + 89 : k + 1) { const a = accessoireDeMoisK(k); if (a && ACCESSOIRES_TETE[a] && !l.some(x => x.k === a)) l.push({ k: a, m: k }); }
  MEMO_ACC_SORTIS = { fin, l }; return l;
}
/** le choix enregistré, s'il est valable : "" = celui du mois (automatique), "aucun", ou un accessoire déjà sorti (un accessoire à venir retombe sur l'automatique) */
function accessoireChoisi(v, nom, m) {
  /* 🎭 v23.9 (Théo, 11/12/2026 : « le 1er de chaque mois, tout le monde a le même accessoire, ça fait plus roleplay ») · un choix ne vaut que pour le mois
     où il a été fait (m = aaaamm donné par le serveur ; absent = décembre 2026, mois de tous les anciens choix) : le 1er, chacun repasse à « Du mois ». */
  if (v === "houx") return v;   // 👑 v25.03 : la couronne du roi de Noël 2026 (le serveur ne l'accepte que de lui) : gagnée pour toujours, elle ne repart pas le 1er du mois
  if (m !== undefined && v && (parseInt(m, 10) || 202612) !== moisReelAcc()) return "";
  if (v === "aucun") return "aucun"; if (v === "fracturee") return typeof roiFailles === "function" && roiFailles(nom) ? v : "";   // 👑 la couronne fracturée : au Roi des Failles 2027 seul
  return typeof v === "string" && v && accessoiresObtenus().some(x => x.k === v) ? v : ""; }
/** v20.60 · ADMIN : la planche des accessoires (12 univers + bonnet) sur les têtes de tous, et « porter partout » le temps de la session */
function apercuAccessoires() {
  if (!apercuAutorise()) return;   // double sécurité (en plus du bouton réservé à l'admin)
  const MOIS_C = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const lignes = [["noel", "Chauffe · déc. 26", "🎅"]].concat(MOIS_ACCESSOIRE.map((k, i) => { const g = GPS[CAL_GP[i]] || {}; return [k, MOIS_C[i] + " 27 · " + (g.ville || k), g.drap || ""]; }), [["fracturee", "Roi des Failles 2027 · exclusif", "👑"]]);
  let porte = ""; try { porte = sessionStorage.getItem("versus.apercuAcc") || ""; } catch (e) { /* indisponible */ }
  const gens = (D.personnes || []).map(p => p.nom);
  const o = document.createElement("div"); o.className = "regles circ-gal acc-gal"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Accessoires du mois");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🎭 Accessoires du mois · aperçu admin</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div>' +
    '<p class="info">Chaque mois, les têtes portent l\'accessoire de l\'univers du circuit, à partir du 1er du mois (avant le 1/1, seulement le bonnet de Noël). Le leader du championnat (et les co-leaders à égalité) le porte en or, à partir de janvier. « Porter » : seulement chez toi, le temps de la session.</p><div class="acc-pl">' +
    lignes.map(([k, lib, ico]) => '<div class="acc-l" data-acc-l="' + k + '"><div class="acc-t"><b>' + ico + " " + esc(lib) + '</b><button type="button" class="chip" data-acc-porte="' + k + '" aria-pressed="' + (porte === k) + '">' + (porte === k ? "✓ Porté" : "Porter") + "</button></div>" +
      '<div class="acc-h">' + gens.map(n => avatar(n, Object.assign({}, equipDe(n), { pilote: "tete", acc: k, vignette: true }))).join("") + '<span class="acc-mini">' + avatar(gens[0], Object.assign({}, equipDe(gens[0]), { pilote: "tete", acc: k, vignette: true })) + "</span>" + '<span class="acc-dore" title="Version dorée du leader">' + avatar(gens[0], Object.assign({}, equipDe(gens[0]), { pilote: "tete", acc: k, dore: k !== "noel", vignette: true })) + "<small>" + (k === "noel" ? "pas de doré" : "leader") + "</small></span></div></div>").join("") +
    '</div><div class="cg-vues"><button type="button" class="chip" data-acc-porte="" aria-pressed="' + !porte + '">Revenir au mois réel</button></div></div>';
  document.body.appendChild(o);
  const fermer = () => o.remove();
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
  o.querySelectorAll("[data-acc-porte]").forEach(b => b.addEventListener("click", () => { try { if (b.dataset.accPorte) sessionStorage.setItem("versus.apercuAcc", b.dataset.accPorte); else sessionStorage.removeItem("versus.apercuAcc"); } catch (e) { /* indisponible */ } location.reload(); }));
}
/** v20.60 (Théo) · ACCESSOIRE DORÉ du leader : en saison seulement (jamais pendant le tour de chauffe), en tête du classement de la saison ;
 *  à égalité de points, tous les co-leaders. Même règle que la couronne d'or du classement (rien du mois incomplet ne compte). */
let MEMO_LEADERS = null;
function leadersSaison() {
  try {
    if (!saisonJouee() || basesSeules()) return [];
    const ys = anneesSaison(); if (!ys.length) return [];
    const y = ys[ys.length - 1]; if (estChauffe(y)) return [];
    if (MEMO_LEADERS && MEMO_LEADERS.d === D && MEMO_LEADERS.y === y) return MEMO_LEADERS.l;
    const c = championnat(y), t = c.classement[0], l = c.mois.length && t ? c.classement.filter(n => c.tot[n].pts === c.tot[t].pts) : [];
    MEMO_LEADERS = { d: D, y, l }; return l;
  } catch (e) { return []; }
}
/** v20.59 (Théo) · SCINTILLEMENT : la première fois qu'on voit l'accessoire d'un nouveau mois, toutes les têtes affichées pendant quelques secondes
 *  scintillent une fois (rien si « réduire les animations »). Mémorisé sur l'appareil (« versus.accVu », une fois par mois). */
let ACC_NEUF = null;
function accessoireNeuf(cle) {
  if (!cle || reduit) return false;
  const k = cle + "." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1);
  if (!ACC_NEUF || ACC_NEUF.k !== k) {
    let vu = null; try { vu = stock.get("versus.accVu"); } catch (e) { /* indisponible */ }
    ACC_NEUF = { k, fin: vu === k ? 0 : Date.now() + 6000 };
    try { stock.set("versus.accVu", k); } catch (e) { /* indisponible */ }
  }
  return Date.now() < ACC_NEUF.fin;
}
const ECLAT_ACC = (x, y, r, cl) => '<path class="' + cl + '" d="M' + x + " " + (y - r * 1.9) + "L" + (x + r * .32) + " " + (y - r * .32) + "L" + (x + r * 1.9) + " " + y + "L" + (x + r * .32) + " " + (y + r * .32) + "L" + x + " " + (y + r * 1.9) + "L" + (x - r * .32) + " " + (y + r * .32) + "L" + (x - r * 1.9) + " " + y + "L" + (x - r * .32) + " " + (y - r * .32) + 'Z" fill="#FFF6CC" stroke="#B07A12" stroke-width=".3"/>';
/** v21.38 (Théo) · les nouvelles tenues (style 7 et plus), dans le repère 40×40 de svgTete : ten = couleur choisie, des = 2e couleur (t-shirt, col, cravate…) */
function corpsTeteEnPlus(st, T, ten, des, peau, sombre, u) {
  const clip = '<clipPath id="' + u + 'tb"><path d="' + T + '"/></clipPath>', dans = x => '<g clip-path="url(#' + u + 'tb)">' + x + "</g>";
  const pans = (g, d, c) => '<path d="M3 41C4 32 ' + g + 'Z" fill="' + c + '"/><path d="M37 41C36 32 ' + d + 'Z" fill="' + c + '"/>';
  switch (st) {
    case 7: return '<path d="' + T + '" fill="' + ten + '"/><path d="M16.6 28.6L20 33.6 23.4 28.6Z" fill="' + peau + '"/><path d="M16 28.5L20 34.2 24 28.5" fill="none" stroke="' + sombre + '" stroke-width="1"/>';
    case 8: return clip + '<path d="' + T + '" fill="#F4F2EC"/>' + dans('<path d="M0 31.4H40M0 34.2H40M0 37H40M0 39.8H40" stroke="' + ten + '" stroke-width="1.4"/>') + '<path d="M15.6 28.7C17 31 23 31 24.4 28.7" fill="none" stroke="' + sombre + '" stroke-width="1"/>';
    case 9: return '<path d="' + T + '" fill="' + ten + '"/><path d="M15.2 28.6C17 31.4 23 31.4 24.8 28.6" fill="none" stroke="' + sombre + '" stroke-width="2.2"/><path d="M13.4 41L14.6 36.4H25.4L26.6 41Z" fill="' + sombre + '"/><circle cx="20" cy="33.8" r="1.2" fill="rgba(255,255,255,.55)"/>';
    case 10: return '<path d="' + T + '" fill="' + des + '"/><path d="M15.8 28.6C17.6 30.6 22.4 30.6 24.2 28.6" fill="none" stroke="' + sombre + '" stroke-width=".9"/>' + pans("10.6 28.8 15.4 28.5L17.6 41", "29.4 28.8 24.6 28.5L22.4 41", ten) +
      '<path d="M15.4 28.5L17.2 33.2 13.4 31.4Z M24.6 28.5L22.8 33.2 26.6 31.4Z" fill="' + ten + '" stroke="rgba(0,0,0,.25)" stroke-width=".5"/>' +
      '<rect x="9.6" y="33.4" width="4.4" height="3" rx=".5" fill="none" stroke="#E8C98A" stroke-width=".5" stroke-dasharray=".7 .5"/><rect x="26" y="33.4" width="4.4" height="3" rx=".5" fill="none" stroke="#E8C98A" stroke-width=".5" stroke-dasharray=".7 .5"/><circle cx="16.4" cy="37" r=".5" fill="#C9A15A"/><circle cx="23.6" cy="37" r=".5" fill="#C9A15A"/>';
    case 11: return '<path d="' + T + '" fill="' + des + '"/>' + pans("10.6 28.8 15.6 28.4L18.4 41", "29.4 28.8 24.4 28.4L21.6 41", ten) +
      '<path d="M15.6 28.4L18 35 12.6 31Z M24.4 28.4L22 35 27.4 31Z" fill="' + ten + '" stroke="rgba(255,255,255,.3)" stroke-width=".5"/><path d="M18.3 35.4V41" stroke="#C9CDD3" stroke-width=".6" stroke-dasharray=".6 .4"/><path d="M6.6 37C7.4 34.6 8.6 33 10 32M33.4 37C32.6 34.6 31.4 33 30 32" stroke="rgba(255,255,255,.32)" stroke-width=".9" fill="none" stroke-linecap="round"/>';
    case 12: return '<path d="' + T + '" fill="' + ten + '"/><path d="M14.8 28.4C17 31.2 23 31.2 25.2 28.4L25.4 30.6C23 33.2 17 33.2 14.6 30.6Z" fill="' + des + '"/><path d="M16 29.6V31.4M18 30.3V32.2M20 30.5V32.4M22 30.3V32.2M24 29.6V31.4" stroke="rgba(0,0,0,.18)" stroke-width=".4"/>' +
      '<path d="M20 32.4V41" stroke="#D9DCE1" stroke-width=".8"/><rect x="28.4" y="33.4" width="3" height="1.8" rx=".4" fill="' + sombre + '"/><path d="M8 36.5C10 35.6 12 35.4 14 35.6M32 36.5C30 35.6 28 35.4 26 35.6" stroke="' + sombre + '" stroke-width=".6" fill="none"/>';
    case 13: return '<path d="' + T + '" fill="#F4F5F7"/><path d="M19.2 29.4H20.8L21.4 31 20.8 38.6 20 39.8 19.2 38.6 18.6 31Z" fill="' + des + '"/><path d="M19.2 29.4H20.8L21.2 30.8H18.8Z" fill="rgba(0,0,0,.2)"/>' +
      '<path d="M16.4 28.4L19 31.4 17.6 32.4 15.4 29.6Z M23.6 28.4L21 31.4 22.4 32.4 24.6 29.6Z" fill="#fff" stroke="#C9CDD3" stroke-width=".4"/>' + pans("10.4 28.9 15 28.6L18.6 41", "29.6 28.9 25 28.6L21.4 41", ten) +
      '<path d="M15 28.6L18.4 38 14.2 33.4 15.4 32Z M25 28.6L21.6 38 25.8 33.4 24.6 32Z" fill="rgba(0,0,0,.22)"/><path d="M27 34.6H30.4" stroke="#fff" stroke-width=".8"/>';
    case 14: return clip + '<path d="' + T + '" fill="' + ten + '"/>' + dans('<path d="M0 33.2C10 31.6 30 31.6 40 33.2M0 36.4C10 34.8 30 34.8 40 36.4M0 39.6C10 38 30 38 40 39.6" fill="none" stroke="' + sombre + '" stroke-width=".8"/><path d="M0 32.4C10 30.8 30 30.8 40 32.4M0 35.6C10 34 30 34 40 35.6M0 38.8C10 37.2 30 37.2 40 38.8" fill="none" stroke="rgba(255,255,255,.22)" stroke-width=".6"/>');
    case 15: return '<path d="' + T + '" fill="' + ten + '"/><path d="M16.4 28.6L20 33.2 23.6 28.6Z" fill="' + peau + '"/><path d="M16 28.4L20 33.8 24 28.4" fill="none" stroke="' + des + '" stroke-width="1.3"/>' +
      '<path d="M6.4 32.6C8 31 10.4 29.8 12.8 29.2M33.6 32.6C32 31 29.6 29.8 27.2 29.2" stroke="' + des + '" stroke-width="1.4" fill="none"/><text x="27.4" y="38.4" font-size="3.8" font-weight="800" fill="' + des + '" font-family="sans-serif" text-anchor="middle">10</text>';
    case 16: return '<path d="' + T + '" fill="' + ten + '"/><path d="M9 34.5V41M12.5 33V41M27.5 33V41M31 34.5V41" stroke="rgba(0,0,0,.12)" stroke-width=".7"/>';
    default: return '<path d="' + T + '" fill="' + peau + '"/><path d="M11 41C11.4 35.6 12.4 31.6 13.6 29.4L15.6 29.2C16.6 32.4 23.4 32.4 24.4 29.2L26.4 29.4C27.6 31.6 28.6 35.6 29 41Z" fill="' + ten + '"/><path d="M10.6 41C10.8 36 11.6 32.6 12.8 30.6M29.4 41C29.2 36 28.4 32.6 27.2 30.6" stroke="rgba(0,0,0,.12)" stroke-width=".6" fill="none"/>';
  }
}
function svgTete(nom, eq, statique) {
  const t = decodeTete(eq.tete || presetTete(nom)), u = "tt" + (++NSVG);
  // 🎭 09/12 · le choix de « Mon portrait » (eq.accessoire) : « aucun » enlève tout de la tête (accessoire du mois, costume mérité, couronne de houx) ;
  // un accessoire choisi passe devant les autres ; un acc explicite (aperçu admin, éditeur, carte sans bonnet) reste prioritaire
  const choix = eq.acc === undefined ? accessoireChoisi(eq.accessoire, nom) : "", aucun = choix === "aucun", choisi = choix && !aucun ? choix : null;
  const SK = !choix && eq.skin && SKINS_TETE[eq.skin] ? SKINS_TETE[eq.skin](couleur(nom)) : null;   // V16.35 : accessoire du thème (cartes 2D)
  const houx = !SK && (eq.acc === "houx" || choix === "houx" || (!choix && eq.finition === "houx"));   // 🎅 Avent 26/11 : la couronne de houx dorée du roi de Noël 2026, portée partout (classement, course, écurie) à la place de l'accessoire du mois
  const kAc = SK || houx || aucun ? null : eq.acc !== undefined ? eq.acc : choisi || accessoireDuMois(), AC = houx ? COURONNE_HOUX() : kAc && ACCESSOIRES_TETE[kAc] ? ACCESSOIRES_TETE[kAc](couleur(nom), TETE.cheveux[t.cheveux], u) : null;   // v20.59 : accessoire du mois
  const dore = !!AC && !houx && kAc !== "fracturee" && (eq.dore !== undefined ? !!eq.dore : eq.acc === undefined && leadersSaison().includes(nom)), neuf = !!AC && eq.acc === undefined && !choisi && !statique && accessoireNeuf(kAc);   // v20.59 : doré du leader, scintillement du nouveau mois
  const acF = dore ? ' filter="url(#' + u + 'or)"' : "", defOr = dore ? '<filter id="' + u + 'or" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues=".36 .78 .97 1"/><feFuncG type="table" tableValues=".2 .52 .8 .97"/><feFuncB type="table" tableValues=".03 .1 .3 .72"/></feComponentTransfer></filter>' : "";
  const peau = TETE.peau[t.peau], ch = TETE.cheveux[t.cheveux], bc = TETE.cheveux[t.barbeC], ten = t.style === 5 ? couleur(nom) : TETE.tenues[t.couleur], des = TETE.tenues[t.dessous];
  const lead = !statique && saisonVisible() && leaderSaison() === nom, expr = lead ? 1 : t.expr, retard = -((hashTxt(nom) % 37) / 10).toFixed(1);
  const sombre = "rgba(0,0,0,.22)", T = "M3 41C4 32 11 28.5 20 28.5S36 32 37 41Z";
  // visage : ovale, fin (plus long, menton plus bas) ou rond
  const VIS = [
    "M20 7.2C25.4 7.2 28.4 11 28.4 16.4C28.4 22.4 24.6 26.4 20 26.4S11.6 22.4 11.6 16.4C11.6 11 14.6 7.2 20 7.2Z",
    "M20 7C24.8 7 27.6 10.8 27.6 16.2C27.6 22.6 24.2 27.4 20 27.4S12.4 22.6 12.4 16.2C12.4 10.8 15.2 7 20 7Z",
    "M20 7.4C25.8 7.4 29 11 29 16.6C29 22 25 26 20 26S11 22 11 16.6C11 11 14.2 7.4 20 7.4Z"][t.forme];
  const menton = [26.4, 27.4, 26][t.forme], oreX = [11.9, 12.6, 11.3][t.forme];
  let corps = "";
  if (t.style === 0) corps = '<path d="' + T + '" fill="' + ten + '"/><path d="M15.8 28.8C17 31.2 23 31.2 24.2 28.8" fill="none" stroke="' + sombre + '" stroke-width="1.2"/>';
  else if (t.style === 1) corps = '<path d="' + T + '" fill="' + ten + '"/><path d="M15.4 28.6L20 31.6 17.4 33.6 13.8 30.2Z M24.6 28.6L20 31.6 22.6 33.6 26.2 30.2Z" fill="' + ten + '" stroke="rgba(255,255,255,.28)" stroke-width=".6"/><path d="M20 31.6V37" stroke="rgba(255,255,255,.25)" stroke-width=".7"/><circle cx="20" cy="33.6" r=".45" fill="rgba(255,255,255,.5)"/><circle cx="20" cy="35.4" r=".45" fill="rgba(255,255,255,.5)"/>';
  else if (t.style === 2) corps = '<path d="' + T + '" fill="' + des + '"/><path d="M3 41C4 32 11 28.5 16.4 28.6L18.6 41Z" fill="' + ten + '"/><path d="M37 41C36 32 29 28.5 23.6 28.6L21.4 41Z" fill="' + ten + '"/>' +
    '<path d="M16.4 28.6L18.4 34 15.6 32.6Z M23.6 28.6L21.6 34 24.4 32.6Z" fill="' + ten + '" stroke="rgba(255,255,255,.22)" stroke-width=".5"/>';
  else if (t.style === 3) corps = '<path d="' + T + '" fill="' + ten + '"/><path d="M15.4 28.7C17 32 23 32 24.6 28.7" fill="none" stroke="' + sombre + '" stroke-width="1.8"/>' +
    '<path d="M9 34.5V41M12.5 33V41M27.5 33V41M31 34.5V41" stroke="rgba(0,0,0,.12)" stroke-width=".7"/>';
  else if (t.style === 4) corps = '<ellipse cx="20" cy="29.4" rx="9.6" ry="3.6" fill="' + ten + '"/><ellipse cx="20" cy="29.4" rx="9.6" ry="3.6" fill="' + sombre + '"/><path d="' + T + '" fill="' + ten + '"/>' +
    '<path d="M17.6 31V36.4M22.4 31V36.4" stroke="#fff" stroke-width=".7" stroke-linecap="round"/><path d="M14 38.5H26" stroke="' + sombre + '" stroke-width=".8"/>';
  else if (t.style === 5) corps = '<path d="' + T + '" fill="' + ten + '"/><path d="M8 33L13 41M32 33L27 41" stroke="#fff" stroke-width="1.6" opacity=".85"/>' +
    '<path d="M15 28.5C17 30.6 23 30.6 25 28.5L25.2 30.4C23 32.6 17 32.6 14.8 30.4Z" fill="#14161b"/><rect x="25.4" y="34" width="5" height="2.6" rx=".6" fill="#fff" opacity=".9"/>';
  else if (t.style >= 7) corps = corpsTeteEnPlus(t.style, T, ten, des, peau, sombre, u);   // v21.38 : nouvelles tenues
  else corps = // veste de ski ouverte (couleur) sur un col zippé (dessous)
    '<path d="' + T + '" fill="' + des + '"/><path d="M15.2 28.2C17.2 30.4 22.8 30.4 24.8 28.2L25 30.8C22.8 32.8 17.2 32.8 15 30.8Z" fill="' + des + '"/><path d="M15.2 28.2C17.2 30.4 22.8 30.4 24.8 28.2L25 30.8C22.8 32.8 17.2 32.8 15 30.8Z" fill="rgba(0,0,0,.18)"/>' +
    '<path d="M20 31.2V41" stroke="#C9CDD3" stroke-width=".7" stroke-dasharray=".6 .5"/><rect x="19.4" y="31.6" width="1.2" height="2.6" rx=".4" fill="#D9DCE1"/>' +
    '<path d="M3 41C4 32 9.4 29.2 14.6 28.6L17.4 41Z" fill="' + ten + '"/><path d="M37 41C36 32 30.6 29.2 25.4 28.6L22.6 41Z" fill="' + ten + '"/>' +
    '<path d="M12.4 29.6L15.6 41M27.6 29.6L24.4 41" stroke="#F4F5F7" stroke-width="2.4"/>' +
    '<path d="M14.6 28.6C12.6 29.2 11 30.8 10.2 33L13.2 33.8C13.6 31.8 14.6 30.4 16 29.6Z M25.4 28.6C27.4 29.2 29 30.8 29.8 33L26.8 33.8C26.4 31.8 25.4 30.4 24 29.6Z" fill="#1B1D22"/>';
  // cheveux derrière la tête (longs, attachés)
  let derriere = "";
  if (t.coupe === 3) derriere = '<path d="M20 3.6C13.4 3.6 9.6 7.4 9 12.6C7.2 14.8 7.8 17.6 8.4 19.6C7.4 22 8 25 9.6 27.4C10.6 29 12.6 29.6 14 28.6L13.2 23C12.6 19 12.4 15 13.6 12.4L26.4 12.4C27.6 15 27.4 19 26.8 23L26 28.6C27.4 29.6 29.4 29 30.4 27.4C32 25 32.6 22 31.6 19.6C32.2 17.6 32.8 14.8 31 12.6C30.4 7.4 26.6 3.6 20 3.6Z" fill="' + ch + '"/>' +
    [[10.4, 13.6], [9.6, 19.2], [10.6, 24.6], [29.6, 13.6], [30.4, 19.2], [29.4, 24.6], [14, 6.4], [26, 6.4], [20, 4.8]].map(([x, y]) => '<path d="M' + (x - 1.4) + " " + y + "a1.5 1.5 0 1 1 1.4 1.5" + '" stroke="#fff" stroke-width=".45" opacity=".16" fill="none"/>').join("");
  else if (t.coupe === 7) derriere = '<circle cx="20" cy="4.2" r="3.4" fill="' + ch + '"/><path d="M17.8 3.6A2.2 2.2 0 1 1 21.6 5.4" stroke="#000" stroke-width=".5" opacity=".3" fill="none"/>';
  const barbe = [
    "",
    '<path d="M12 17.5C12.4 23 16 ' + menton + " 20 " + menton + "S27.6 23 28 17.5C27 21 25 22.6 23.6 22.2C22 21.7 18 21.7 16.4 22.2C15 22.6 13 21 12 17.5Z\" fill=\"" + bc + '" opacity=".3"/><path d="M17 21.1C18.5 20.3 21.5 20.3 23 21.1" stroke="' + bc + '" stroke-width="1.2" opacity=".32" fill="none"/>',
    '<path d="M11.9 17.4C12 23.8 15.6 ' + (menton + 1) + " 20 " + (menton + 1) + "S28 23.8 28.1 17.4C27.4 20 26.2 21.4 24.6 21.6C23 20.6 17 20.6 15.4 21.6C13.8 21.4 12.6 20 11.9 17.4Z\" fill=\"" + bc + '" opacity=".88"/><path d="M16 21.7C17.4 19.9 22.6 19.9 24 21.7C22.6 21.2 21 21.4 20 21.9 19 21.4 17.4 21.2 16 21.7Z" fill="' + bc + '"/>',
    '<path d="M17.4 22.6C17.6 ' + (menton - .2) + " 22.4 " + (menton - .2) + ' 22.6 22.6C21.4 23.6 18.6 23.6 17.4 22.6Z" fill="' + bc + '"/><path d="M17.2 21.5C18.6 20.5 21.4 20.5 22.8 21.5" stroke="' + bc + '" stroke-width="1.1" fill="none"/>',
    '<path d="M16 21.9C17.4 19.8 22.6 19.8 24 21.9C22.6 21.3 21 21.5 20 22.1 19 21.5 17.4 21.3 16 21.9Z" fill="' + bc + '"/>',
    // moustache fournie qui descend aux coins, et bouc sous la lèvre jusqu'au menton (Devlin)
    '<path d="M12.4 18C12.8 23.4 16.2 ' + menton + " 20 " + menton + "S27.2 23.4 27.6 18C26.6 21.4 24.8 22.8 23.6 22.4C22 21.8 18 21.8 16.4 22.4C15.2 22.8 13.4 21.4 12.4 18Z\" fill=\"" + bc + '" opacity=".22"/>' +
      '<path d="M15.8 22.6C16.2 20.6 18.2 20 20 20.6 21.8 20 23.8 20.6 24.2 22.6C23.4 21.9 22.4 21.6 21.4 21.7 20.8 21.8 19.2 21.8 18.6 21.7 17.6 21.6 16.6 21.9 15.8 22.6Z" fill="' + bc + '"/>' +
      '<path d="M18 24.8C18.2 ' + (menton - .6) + " 19 " + (menton + .3) + " 20 " + (menton + .3) + "S21.8 " + (menton - .6) + ' 22 24.8C21 25.3 19 25.3 18 24.8Z" fill="' + bc + '" opacity=".9"/>'
  ][t.barbe] || "";
  const bouche = [
    '<path d="M17.4 22.6C18.8 23.8 21.2 23.8 22.6 22.6" fill="none" stroke="#6B2E25" stroke-width=".9" stroke-linecap="round"/>',
    '<path d="M16.6 22.1C17.4 25.4 22.6 25.4 23.4 22.1Z" fill="#5A1F1A"/><path d="M17 22.2H23C22.8 23.2 17.2 23.2 17 22.2Z" fill="#fff"/><path d="M18 22.3V23M20 22.3V23.1M22 22.3V23" stroke="rgba(0,0,0,.12)" stroke-width=".2"/>',
    '<path d="M17.4 22.9C19.2 23.5 21.4 23.2 23.2 21.8" fill="none" stroke="#6B2E25" stroke-width=".95" stroke-linecap="round"/><path d="M22.9 21.6C23.3 21.9 23.5 22.3 23.4 22.7" stroke="rgba(0,0,0,.2)" stroke-width=".5" fill="none"/>',
    '<ellipse cx="20" cy="23.1" rx="1.3" ry="1.6" fill="#5A1F1A"/><ellipse cx="20" cy="23.6" rx=".7" ry=".6" fill="#C2554A"/>',   // v21.38 : étonné
    '<path d="M17.2 22.2C18.6 24 21.8 23.8 23.2 21.8" fill="none" stroke="#6B2E25" stroke-width=".95" stroke-linecap="round"/>'   // v21.38 : clin d'œil
  ][expr] || "";
  const yeux = expr === 4 ? '<circle cx="16.6" cy="16.9" r="1" fill="#1d1d1f"/><circle cx="16.9" cy="16.6" r=".32" fill="#fff"/><path d="M22.3 17.1C22.9 16.5 23.9 16.5 24.5 17.1" stroke="#1d1d1f" stroke-width=".75" fill="none" stroke-linecap="round"/>'
    : '<circle cx="16.6" cy="16.9" r="1" fill="#1d1d1f"/><circle cx="23.4" cy="16.9" r="1" fill="#1d1d1f"/><circle cx="16.9" cy="16.6" r=".32" fill="#fff"/><circle cx="23.7" cy="16.6" r=".32" fill="#fff"/>';
  // col montant (col roulé, doudoune) : par-dessus le cou
  const col = t.style === 16 ? '<path d="M16.2 25.2C17.8 26.4 22.2 26.4 23.8 25.2L24.4 29.6C22.6 31 17.4 31 15.6 29.6Z" fill="' + ten + '"/><path d="M17 26.4V30.2M18.6 26.9V30.7M20 27V30.9M21.4 26.9V30.7M23 26.4V30.2" stroke="rgba(0,0,0,.16)" stroke-width=".45"/>'
    : t.style === 14 ? '<path d="M15.4 26.2C17 27.4 23 27.4 24.6 26.2L25.2 30.6C23 32.4 17 32.4 14.8 30.6Z" fill="' + ten + '"/><path d="M15.4 26.2C17 27.4 23 27.4 24.6 26.2L25.2 30.6C23 32.4 17 32.4 14.8 30.6Z" fill="rgba(0,0,0,.14)"/><path d="M20 27.6V31.8" stroke="#D9DCE1" stroke-width=".7"/>' : "";
  const fondP = eq.sansFond ? "" : fondTeteSvg(t.fond, u, couleur(nom));   // v21.38 : le fond choisi derrière le portrait (jamais en course)
  const lun = [
    "",
    '<g fill="rgba(255,255,255,.1)" stroke="#16171a" stroke-width=".75"><rect x="13.9" y="15.3" width="5" height="3.2" rx=".8"/><rect x="21.1" y="15.3" width="5" height="3.2" rx=".8"/></g><path d="M18.9 16.4H21.1M13.9 16.3H12M26.1 16.3H28" stroke="#16171a" stroke-width=".7"/>',
    '<g fill="rgba(30,30,34,.35)" stroke="#232428" stroke-width=".9"><circle cx="16.5" cy="16.9" r="2.5"/><circle cx="23.5" cy="16.9" r="2.5"/></g><path d="M19 16.6C19.6 16.1 20.4 16.1 21 16.6M14 16.4H12M26 16.4H28" stroke="#232428" stroke-width=".8" fill="none"/>',
    '<g fill="#101114"><rect x="13.6" y="15.1" width="5.6" height="3.6" rx="1.4"/><rect x="20.8" y="15.1" width="5.6" height="3.6" rx="1.4"/></g><path d="M19.2 16.2H20.8" stroke="#101114" stroke-width=".9"/><path d="M14.4 15.8L16 15.8M21.6 15.8L23.2 15.8" stroke="#fff" stroke-width=".5" opacity=".6"/>',
    // v21.38 : aviateur (monture dorée, verres teintés) et épaisses
    '<g fill="rgba(90,60,20,.38)" stroke="#B8902F" stroke-width=".6"><path d="M13.6 15.3H18.8C19 17.6 18.2 19.2 16.4 19.2S13.4 17.6 13.6 15.3Z"/><path d="M21.2 15.3H26.4C26.6 17.6 25.6 19.2 23.6 19.2S21 17.6 21.2 15.3Z"/></g><path d="M18.8 15.5H21.2M13.6 15.5H12M26.4 15.5H28" stroke="#B8902F" stroke-width=".6"/>',
    '<g fill="rgba(255,255,255,.08)" stroke="#16171a" stroke-width="1.4"><rect x="13.4" y="15" width="5.6" height="3.8" rx="1"/><rect x="21" y="15" width="5.6" height="3.8" rx="1"/></g><path d="M19 16.4H21M13.4 16.2H11.8M26.6 16.2H28.2" stroke="#16171a" stroke-width="1.1"/>'
  ][t.lunettes] || "";
  const boucle = (x, y, r, o) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + ch + '"/><path d="M' + (x - r * .5) + " " + (y + r * .15) + "A" + (r * .5) + " " + (r * .5) + " 0 1 1 " + (x + r * .35) + " " + (y + r * .4) + '" stroke="' + (o ? "#fff" : "#000") + '" stroke-width=".45" opacity="' + (o ? .2 : .28) + '" fill="none"/>';
  const devant = [
    '<ellipse cx="17" cy="9.6" rx="3" ry="1.3" fill="#fff" opacity=".22"/>',
    '<path d="M11.6 15.6C11 9.4 14.2 6.4 20 6.4S29 9.4 28.4 15.6C27.6 12.6 26.6 11.4 25.6 11C22.6 11.8 17.6 11.6 14.4 11C13 11.6 12.2 13.2 11.6 15.6Z" fill="' + ch + '"/>',
    '<path d="M11.4 16C10.4 8.6 14.4 5.2 20.4 5.2C26.6 5.2 30.2 8.8 28.6 16C28 12.6 27 11 25.8 10.4C23 11.6 18.4 12.6 13.6 12.2C12.6 13.2 11.9 14.4 11.4 16Z" fill="' + ch + '"/><path d="M13.6 12.2C17 9 22.6 8.2 27 9.6C24 7.4 17.4 7.6 13.6 12.2Z" fill="#fff" opacity=".13"/>',
    // bouclés longs : raie au milieu, deux rideaux de boucles, mèches sur les oreilles jusqu'à la mâchoire, quelques anglaises sur le front
    '<path d="M11.4 16C10.8 8.8 14.6 5.2 20 5.2S29.2 8.8 28.6 16C27.8 12.6 26.2 10.6 23.6 10.2C22.2 10.8 20.8 11.8 20 13C19.2 11.8 17.8 10.8 16.4 10.2C13.8 10.6 12.2 12.6 11.4 16Z" fill="' + ch + '"/>' +
      '<path d="M12.6 11.2C10 13.4 11 16.4 10.1 18.8C9.3 21 10.6 22.8 9.8 25.4C12.2 24.6 13.2 22.4 12.8 20.4C13.4 18.6 12.4 16.6 13.2 14.6C13.6 13.4 13.6 12.2 12.6 11.2Z" fill="' + ch + '"/>' +
      '<path d="M27.4 11.2C30 13.4 29 16.4 29.9 18.8C30.7 21 29.4 22.8 30.2 25.4C27.8 24.6 26.8 22.4 27.2 20.4C26.6 18.6 27.6 16.6 26.8 14.6C26.4 13.4 26.4 12.2 27.4 11.2Z" fill="' + ch + '"/>' +
      '<path d="M16.8 10.4C16 11.6 16.2 12.8 17.2 13.2C17.9 13.5 18.4 12.8 17.9 12.3M23.2 10.4C24 11.6 23.8 12.8 22.8 13.2C22.1 13.5 21.6 12.8 22.1 12.3M14.2 11.4C13.6 12.8 14.2 14 15 14" stroke="' + ch + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
      '<path d="M13.4 8.6a1.4 1.4 0 1 1 1.6 1.2M18 6.6a1.3 1.3 0 1 1 1.5 1.1M22.6 6.8a1.3 1.3 0 1 1 1.5 1.1M26 9a1.3 1.3 0 1 1 1.4 1.2M11.4 18a1.2 1.2 0 1 1 1.2 1.2M27.6 18.6a1.2 1.2 0 1 1 1.2 1.2" stroke="#fff" stroke-width=".4" opacity=".2" fill="none"/>',
    '<path d="M11.6 15.6C11 9.4 14.2 6.4 20 6.4S29 9.4 28.4 15.6C27.6 12.6 26.6 11.4 25.6 11C22.6 11.8 17.6 11.6 14.4 11C13 11.6 12.2 13.2 11.6 15.6Z" fill="' + ch + '" opacity=".5"/>',
    '<path d="M11.6 15C11 10 12 8 13 7.4L13.6 4.6 15.8 6.6 17.4 3.6 19.4 6 21.4 3.4 23 6.2 25.4 4.4 25.8 7.2 28.6 7 28.4 15C27.6 12 26.4 11 25.4 10.8C21 11.8 18 11.6 14.6 10.8C13.2 11.4 12.2 12.8 11.6 15Z" fill="' + ch + '"/>',
    // bouclés courts : boucles serrées sur le dessus
    '<path d="M11.8 14.6C11.4 9 14.6 6.4 20 6.4S28.6 9 28.2 14.6C27.4 12 25.6 10.8 20 10.8S12.6 12 11.8 14.6Z" fill="' + ch + '"/>' +
      [[13.4, 10, 2], [16.4, 8.2, 2.1], [19.8, 7.6, 2.2], [23.2, 8.2, 2.1], [26.4, 10, 2], [15, 11.4, 1.5], [24.8, 11.4, 1.5], [12.4, 13.4, 1.5], [27.6, 13.4, 1.5]].map(([x, y, r], i) => boucle(x, y, r, i % 2 === 0)).join(""),
    // attachés : cheveux tirés en arrière, front dégagé
    '<path d="M12 14.2C11.6 8.4 15 6 20 6S28.4 8.4 28 14.2C27.4 11.2 25.6 9.6 20 9.4S12.6 11.2 12 14.2Z" fill="' + ch + '"/><path d="M14.6 8.6C17 7.4 23 7.4 25.4 8.6M15.4 7.4C17.6 6.6 22.4 6.6 24.6 7.4" stroke="#fff" stroke-width=".4" opacity=".18" fill="none"/>' +
      '<circle cx="' + (oreX + .1) + '" cy="19.2" r=".45" fill="#E8EBEF"/>'
  ][t.coupe] || "";
  return '<svg class="tete' + (statique ? " fixe" : "") + (lead ? " lead" : "") + '" viewBox="0 0 40 40" style="--d:' + retard + 's" aria-hidden="true"><defs><clipPath id="' + u + 'c"><circle cx="20" cy="20" r="20"/></clipPath>' + defOr + '</defs><g clip-path="url(#' + u + 'c)">' +
    fondP + '<g class="t-tete' + (kAc && AC ? " t-acc-" + kAc : "") + (dore ? " t-acc-or" : "") + (neuf ? " t-acc-neuf" : "") + '">' + (SK && SK.derriere != null ? SK.derriere : derriere) + (AC && AC.fond ? "<g" + acF + ">" + AC.fond + "</g>" : "") + (SK && SK.corps || corps) +
    '<path d="M16.6 22.5H23.4V29C22 30.6 18 30.6 16.6 29Z" fill="' + peau + '"/><path d="M16.6 24.6C18.6 26 21.4 26 23.4 24.6V26.4C21.4 27.6 18.6 27.6 16.6 26.4Z" fill="rgba(0,0,0,.12)"/>' + (SK && SK.corps ? "" : col) +
    '<ellipse cx="' + oreX + '" cy="17.6" rx="1.6" ry="2.3" fill="' + peau + '"/><ellipse cx="' + (40 - oreX) + '" cy="17.6" rx="1.6" ry="2.3" fill="' + peau + '"/>' +
    '<path d="' + VIS + '" fill="' + peau + '"/>' +
    '<circle cx="15" cy="20.4" r="1.5" fill="#ff7f7f" opacity=".16"/><circle cx="25" cy="20.4" r="1.5" fill="#ff7f7f" opacity=".16"/>' +
    barbe + bouche +
    '<path d="M20 17.6C19.4 19.4 19.2 20 20.4 20.2" stroke="rgba(0,0,0,.28)" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '<g class="t-yeux">' + yeux + '</g>' +
    '<path d="M14.9 14.5C15.9 13.8 17.4 13.8 18.3 14.3M21.7 14.3C22.6 13.8 24.1 13.8 25.1 14.5" stroke="' + ch + '" stroke-width=".95" fill="none" stroke-linecap="round"/>' +
    lun + (SK && SK.cache || AC && AC.cache ? "" : devant) + (SK ? SK.dessus || "" : "") + (AC ? "<g" + acF + ">" + (AC.dessus || "") + "</g>" : "") + (dore ? ECLAT_ACC(31.6, 4.2, 1.25, "acc-or-eclat") + ECLAT_ACC(8.4, 9.2, .8, "acc-or-eclat e2") : "") +
    (neuf ? ECLAT_ACC(30, 5, 1.6, "acc-scint") + ECLAT_ACC(10, 7.5, 1.1, "acc-scint e2") : "") + "</g></g></svg>";
}

/* ---------- Atelier : niveau d'écurie et améliorations ---------- */
let SAISON_VISITE = false;   // la saison suivante (du 20 au 31 décembre) ne reste choisie que pendant la visite
function choisirSaison(y) { SAISON_VISITE = true; ETAT.saisonY = y; ETAT.saisonYAn = new Date().getFullYear(); garder(); }
function saisonCourante() {
  const ys = anneesPodium(); if (ys.includes(ETAT.saisonY) && ETAT.saisonYAn === new Date().getFullYear() && (SAISON_VISITE || !standSeul(ETAT.saisonY))) return ETAT.saisonY;
  const an = new Date().getFullYear();   // 🔗 2028 : du 20 au 31 décembre, la saison qui se termine reste affichée d'abord (la suivante : « Saison N › »)
  return !saisonOuverte() && !apercuSaison() && ys.length ? ys[0] : ys.includes(an) ? an : ys[ys.length - 1];   // en décembre 2026 : la chauffe
}
function jeuDe(nom, y) { const c = championnat(y || saisonCourante()); return (c.jeu || {})[nom] || { xp: 0, niv: 1, pioche: [], deck: deckBonus(y, nom), i: 0 }; }
function htmlAtelier(qui) {
  if (!ECU || ECU.nom !== qui) ECU = { nom: qui, e: equipDe(qui) };
  const ch = estChauffe(saisonCourante()), yA = anneeAmelioPour(), j = jeuDe(qui, ch ? saisonCourante() : yA), brouillon = ECU.e.amelio || "", sauve = amelioDe(qui, yA).s;
  const at = regleVisible("atelier"), dispo = ch || !at ? 0 : Math.max(0, j.niv - 1 - brouillon.length), plein = j.niv >= NIV_MAX, dans = j.xp - (j.niv - 1) * XP_NIVEAU;
  const lignes = Object.entries(AMELIOS).map(([t, a]) => {
    const n = brouillon.split(t).length - 1, neuf = n - (sauve.split(t).length - 1);
    return '<div class="at-l"><span class="at-ico">' + a.ico + '</span><span class="at-n"><b>' + a.nom + "</b><small>" + a.txt + '</small></span><span class="at-pips">' +
      [0, 1].map(i => '<i class="' + (i < n ? (i >= n - neuf ? "on neuf" : "on") : "") + '"></i>').join("") + "</span>" +
      '<button type="button" class="at-plus" data-amelio="' + t + '"' + (dispo && n < 2 ? "" : " disabled") + ' aria-label="Améliorer ' + a.nom + '">+</button></div>';
  }).join("");
  return '<div class="atelier"><div class="at-h"><span class="at-niv">Niv. <b>' + j.niv + "</b></span><div class=\"at-xp\"><span class=\"jauge\"><i style=\"width:" + (plein ? 100 : Math.round(dans / XP_NIVEAU * 100)) + '%"></i></span><small>' +
    (plein ? "Niveau max · " + j.xp + " XP" : j.xp + " XP · niveau " + (j.niv + 1) + " à " + j.niv * XP_NIVEAU + " XP") + "</small></div>" +
    (at ? '<span class="at-dispo' + (dispo ? " vif" : "") + '">' + (ch ? "🔥 démo" : dispo + " point" + (dispo > 1 ? "s" : "") + " à placer") + "</span>" : "") + "</div>" + (at ? lignes : "") +
    (ch ? '<p class="info" style="margin:0">🔥 Tour de chauffe : tu vois ton niveau grimper, mais les points d\'amélioration se placent à partir du 1<sup>er</sup> janvier.</p>' : "") +
    (brouillon.length > sauve.length ? '<div class="at-brouillon"><span>Choix pas encore enregistré. Une fois enregistré, il ne se reprend pas.</span><div class="btn-row"><button class="btn acc" type="button" id="at-garder">Enregistrer</button><button class="lien" type="button" id="at-annuler">Annuler</button></div></div>' : "") +
    (at ? '<p class="info" style="margin:0">Chaque niveau donne 1 point d\'amélioration et 1 carte bonus. XP = tes points de place et 🎯 chaque mois, +3 les mois où tu finis dernier. Une amélioration compte pour les cartes posées après son enregistrement. <a href="#" class="lien-regles" data-regles="niveaux">Règles</a></p>' : '<p class="info" style="margin:0">Chaque niveau gagné te donne une carte bonus. XP = tes points de place et 🎯 chaque mois, +3 les mois où tu finis dernier. <a href="#" class="lien-regles" data-regles="pioche">Règles</a></p>') + "</div>";
}
/* ---------- Éditeur de pilote : casque ou tête ---------- */
function htmlPilote(qui, e) {
  const t = decodeTete(e.tete), mode = e.pilote === "casque" ? "casque" : "tete";
  const ligne = (cle, lib, opts, swatch, note) => '<div class="tp-l"><span class="tp-k">' + lib + '</span><div class="tp-o">' + opts.map((o, i) =>
    '<button type="button" class="tp-b' + (swatch ? " sw" : "") + '" data-tp="' + cle + '" data-v="' + i + '" aria-pressed="' + (t[cle] === i) + '"' + (swatch ? ' style="--sw:' + o + '" aria-label="' + lib + " " + (i + 1) + '"' : "") + ">" + (swatch ? "" : esc(o)) + "</button>").join("") + "</div>" + (note ? '<small class="tp-note">' + note + "</small>" : "") + "</div>";
  // v21.38 (Théo) · fonds derrière le portrait : Auto, couleurs, dégradés, motifs (chaque bouton montre le fond)
  const fonds = (genre, lib) => '<div class="tp-l"><span class="tp-k">' + lib + '</span><div class="tp-o">' + FONDS_TETE.map((f, i) => [f, i]).filter(([f]) => genre.includes(f[1])).map(([f, i]) =>
    '<button type="button" class="tp-b' + (f[1] === "auto" ? "" : " sw tp-fd") + '" data-tp="fond" data-v="' + i + '" aria-pressed="' + (t.fond === i) + '" aria-label="Fond ' + esc(f[0]) + '" title="' + esc(f[0]) + '">' +
    (f[1] === "auto" ? "Auto" : '<svg viewBox="2 2 36 36" aria-hidden="true">' + fondTeteSvg(i, "fd" + (++NSVG), couleur(qui)) + "</svg>") + "</button>").join("") + "</div></div>";
  const lDessous = { 2: "T-shirt", 6: "Dessous (col zippé)", 10: "T-shirt", 11: "T-shirt", 12: "Col", 13: "Cravate", 15: "Col et bandes" }[t.style];
  return '<div class="tp" id="tp">' +
    // v21.38 (Théo) · l'aperçu combiné : la tête et la F1 ensemble, à jour à chaque toucher, toujours en vue (collé en haut), avec « Par défaut » bien visible
    '<div class="tp-duo" role="group" aria-label="Aperçu : ta tête et ta F1"><span class="tp-duo-av">' + avatar(qui, Object.assign({}, e, { pilote: mode, vignette: true })) + "</span>" +
      '<span class="tp-duo-f1">' + (typeof imageF1 === "function" ? imageF1(qui, e) : "") + "</span>" +
      '<button type="button" class="tp-def-b" id="tp-reset">↺ Tête par défaut</button></div>' +
    '<div class="seg tp-mode" role="group" aria-label="Pilote"><button type="button" data-pmode="tete" aria-pressed="' + (mode === "tete") + '">🙂 Ma tête</button><button type="button" data-pmode="casque" aria-pressed="' + (mode === "casque") + '">🪖 Mon casque</button></div>' +
    '<p class="info" style="margin:0">' + (mode === "tete" ? "Ta tête s'affiche partout à côté de ton nom. Au volant, tu gardes ton casque." : "Ton casque s'affiche partout à côté de ton nom. Tu peux repasser à ta tête quand tu veux.") + "</p>" +
    '<div class="tp-l"><span class="tp-k">Mes têtes</span><div class="tp-o tp-slots">' +
      [0, 1, 2, 3].map(i => { const tt = (e.tetes || [])[i]; return tt ? '<span class="tp-slot"><button type="button" class="tp-mini" data-slot-mettre="' + i + '" aria-label="Mettre la tête ' + (i + 1) + '">' + avatar(qui, Object.assign({}, e, { tete: tt, pilote: "tete", vignette: true, acc: "" })) + '</button><button type="button" class="tp-sv" data-slot-garder="' + i + '" aria-label="Remplacer par la tête actuelle">💾</button></span>'
        : '<button type="button" class="tp-slot vide" data-slot-garder="' + i + '" aria-label="Enregistrer la tête actuelle">＋<small>garder</small></button>'; }).join("") + "</div></div>" +
    (portraitsDe(qui) && portraitsDe(qui).length > 1 ? '<div class="tp-l"><span class="tp-k">Mes portraits</span><div class="tp-o">' + portraitsDe(qui).map(([lib, v]) => '<button type="button" class="tp-b tp-por" data-portrait="' + v + '" aria-pressed="' + (e.tete === v) + '">' + avatar(qui, Object.assign({}, e, { pilote: "tete", tete: v, vignette: true, acc: "" })) + esc(lib) + "</button>").join("") + "</div></div>" : "") +
    htmlChoixAccessoire(qui, e) +
    ligne("peau", "Peau", TETE.peau, true) + ligne("forme", "Visage", TETE.formes) + ligne("coupe", "Coupe", TETE.coupes) + ligne("cheveux", "Cheveux", TETE.cheveux, true) + ligne("barbe", "Barbe", TETE.barbes) +
    (t.barbe ? ligne("barbeC", "Couleur de barbe", TETE.cheveux, true) : "") +
    ligne("lunettes", "Lunettes", TETE.lunettes) + ligne("style", "Tenue", TETE.styles) +
    ligne("couleur", "Couleur", TETE.tenues, true, t.style === 5 ? "La combi prend la couleur de ton écurie." : t.style === 13 ? "La veste du costume." : "") +
    (lDessous ? ligne("dessous", lDessous, TETE.tenues, true) : "") + ligne("expr", "Expression", TETE.expr) +
    fonds(["auto", "uni"], "Fond") + fonds(["deg"], "Fond dégradé") + fonds(["motif"], "Fond à motif") +
    '<small class="tp-note">Auto = le fond « Avatar » de ton écurie. En course, chacun garde le fond de sa couleur pour qu\'on le reconnaisse.</small>' +
    "</div>";
}

/** 🎭 09/12 · la rubrique « Accessoire » de Mon portrait : Du mois (automatique) · Aucun · chaque accessoire déjà sorti (le plus récent d'abord).
 *  Chaque bouton montre ta tête avec cet accessoire ; rien avant le bonnet de Noël (décembre 2026), jamais un accessoire à venir. */
let ACC_PROFIL_JOUEURS = true;   // 🎭 09/12 · validé par Théo le 09/12 : pour tout le monde (false = aperçu admin seul)
function htmlChoixAccessoire(qui, e) {
  if (!ACC_PROFIL_JOUEURS && !(typeof estAdmin === "function" && estAdmin())) return "";
  const sortis = accessoiresObtenus(); if (!sortis.length) return "";
  const ch = accessoireChoisi(e.accessoire, qui), mois = accessoireDuMois();
  const MOIS_C = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const roi = typeof roiNoel === "function" && roiNoel(qui), cour = ch === "houx" || (!ch && e.finition === "houx"), V0 = e.finition === "houx" && mois ? mois : "";   // 👑 v25.03 : la couronne du roi est un chapeau comme les autres (avec la finition « Houx d'or », « automatique » = la couronne : « Du mois » enregistre donc le chapeau du mois)
  const b = (v, lib, acc, sous) => '<button type="button" class="tp-b tp-por tp-acc" data-acc-choix="' + v + '" aria-pressed="' + (v === "houx" ? cour : !cour && (ch === v || (v === V0 && (!ch || ch === mois)))) + '">' +
    avatar(qui, Object.assign({}, e, { pilote: "tete", vignette: true, acc, accessoire: "", finition: acc === "houx" ? "houx" : "aucune" })) + '<span class="tp-acc-t">' + esc(lib) + (sous ? "<small>" + esc(sous) + "</small>" : "") + "</span></button>";
  // v23.10 (Théo, 12/12 : « ça prend toute la place ») : « Du mois », « Aucun » et les 3 derniers sortis AVANT le mois en cours (celui du mois = « Du mois », jamais deux fois), du plus récent au plus ancien ; les autres repliés sous « Voir les N autres » (ouvert si le choix y est)
  const tous = sortis.slice().reverse().filter(x => x.k !== mois).map(x => b(x.k, ACC_NOMS[x.k] || x.k, x.k, MOIS_C[x.m % 100 - 1] + " " + String(Math.floor(x.m / 100)).slice(2)));
  return '<div class="tp-l tp-accs tp-accs-c"><span class="tp-k">🎩 Chapeau</span><div class="tp-o">' +
    (roi ? b("houx", ACC_NOMS.houx, "houx", "🎅 roi de Noël 2026") : "") + b(V0, "Du mois", mois || null, "automatique") + b("aucun", "Aucun", null, "on voit tes cheveux") +
    (typeof roiFailles === "function" && roiFailles(qui) ? b("fracturee", ACC_NOMS.fracturee, "fracturee", "👑 Roi des Failles 2027") : "") +   // 👑 toi seul au monde
    tous.slice(0, 3).join("") + "</div>" +
    (tous.length > 3 ? '<details class="tp-acc-plus"' + (tous.slice(3).some(x => x.includes('aria-pressed="true"')) ? " open" : "") + '><summary>Voir les ' + (tous.length - 3) + " autres accessoires</summary><div class=\"tp-o\">" + tous.slice(3).join("") + "</div></details>" : "") +
    '<small class="tp-note">Tout le monde voit ton choix, partout (classement, course, cartes…). Le 1er de chaque mois, tout le monde repasse à l\'accessoire du nouveau mois ; ton choix vaut jusqu\'à la fin du mois. Chaque nouvel accessoire s\'ajoute ici, pour tous.</small></div>';
}

/* ---------- Règles : toujours accessibles (bouton 📖 du Podium et réglages) · V15 : réécrites, courtes, avec schémas ---------- */
function htmlRegles(tout, modeReserve) {
  const idx = esc(D.marche.indices[iRef()]), y = Math.max(saisonCourante() || 0, SAISON.premiere), mo = monacoMois(y);
  const s = (id, ico, t, corps) => '<section class="rg-s" id="rg-' + id + '"><h4>' + ico + " " + t + "</h4>" + corps + "</section>";
  const secret = !tout && !modeReserve && !estAdmin() && !saisonJouee() && !janvierAnnonce();   // v20.24 : dès le 20/12, les règles annoncées (à jouer en janvier) se lisent ; v17.9 (Théo) : jusqu'au 20 décembre, les joueurs ne lisent que les règles de décembre
  const simple = !modeReserve && aujNum() >= BOURSE_SIMPLE_DES * 100 + 1;   // 🔗 dès le 1/1/2028 : ni pièges ni mois spéciaux (restés à 2027) ; A1 : selon le vrai mois, pas la saison choisie (le 22/12/2027, décembre et sa Finale sont encore en jeu)
  const vu = id => !secret && !(simple && ["pieges", "gpspeciaux", "monaco", "finale"].includes(id)) && (modeReserve || (tout && !enReserve(etape(id))) || regleVisible(id));
  const vP = vu("pioche"), vN = vu("niveaux"), vA = vu("atelier"), vM = vu("monaco"), vF = vu("finale"), vS = vu("gpspeciaux");
  const vB = ["prono", "pole", "defi", "rival", "equipe", "serie", "regularite"].some(vu), bientot = tout || modeReserve || (!saisonJouee() && !estAdmin()) ? [] : etapesJeu().filter(e => !regleVisible(e.id));   // v17.8 (Théo) : rien de « Bientôt » pour les joueurs avant la saison
  const base = !tout && !modeReserve && basesSeules(), ecuDec = base && typeof ecurieOuverte === "function" && ecurieOuverte(), vSp = vM || vS || vF;   // V16.23 : pendant la chauffe, les règles ne montrent que les bases
  // v17.5 · univers 2027 gardés secrets jusqu'au 31/12 23:59 : seulement janvier (à partir du 20/12) ; l'admin (« tout », réserve, aperçu) voit tout
  const univ = tout || modeReserve || saisonJouee(), univJanv = univ || (janvierAnnonce() && !secret);
  const sommaire = [["essentiel", "L'essentiel"], ["champ", "Points"], ["cartes", "Cartes"]].concat(vB ? [["bonus", "Bonus"]] : [], vSp ? [["speciaux", "Mois spéciaux"]] : [], vu("pieges") ? [["pieges", "Pièges"]] : [], vP ? [["pioche", "Rattrapage"]] : [], vN ? [["niveaux", "Niveaux"]] : [], [["gp", base ? "La course" : "Course et trophées"]], bientot.length ? [["bientot", "🎁 Bientôt"]] : []);
  // schémas (HTML/CSS, lisibles en clair comme en sombre)
  // v20.62 · le piège (ou la règle spéciale) du mois en cours, en évidence en haut des règles
  const dNow = new Date(), kNow = dNow.getFullYear() * 100 + dNow.getMonth() + 1, cNow = univ && (vu("pieges") || vS) ? regleCircuit(kNow) : null;
  const actuel = cNow ? '<div class="rg-actuel" id="rg-actuel"><small>🗺️ Ce mois-ci · ' + esc(moisLong(kNow)) + " · " + cNow.g.drap + " " + esc(cNow.g.ville) + "</small><b>" + icoCircuit(cNow) + esc(cNow.r.nom) + "</b><span>" + esc(cNow.r.txt) + "</span><em>" + (cNow.spe ? "📅 mois spécial" : "🪤 piège du mois") + "</em></div>" : "";
  const etapeSch = (ico, quand, quoi) => '<div class="rg-et"><i>' + ico + "</i><b>" + quand + "</b><small>" + quoi + "</small></div>";
  const schemaMois = '<div class="rg-sch rg-flux" aria-label="Un mois en trois temps">' + etapeSch("🃏", "du 20 au dernier jour du mois", "je pose ma carte" + (vu("prono") ? " et mon pronostic" : "")) + '<span class="rg-fl">→</span>' +
    etapeSch("👀", "le 1<sup>er</sup>", "tout est révélé") + '<span class="rg-fl">→</span>' + etapeSch("📊", "fin du mois", "relevé → points") + "</div>";
  const schemaBareme = '<div class="rg-sch rg-bar" aria-label="Barème">' + baremeAffiche().map((p, i) => '<div class="rg-b"><span style="height:' + (8 + p * 9) + 'px"></span><b>' + p + "</b><small>" + (i + 1) + (i ? "<sup>e</sup>" : "<sup>er</sup>") + "</small></div>").join("") +
    '<div class="rg-b plus"><span style="height:17px"></span><b>+1</b><small>🎯 bats le ' + idx + "</small></div></div>" + noteBaremeChauffe();
  const chip = (t, c) => '<span class="rg-ch' + (c ? " " + c : "") + '">' + t + "</span>";
  const schemaCalcul = '<div class="rg-sch rg-calc" aria-label="Calcul d\'un mois">' + chip("Place") + "+" + chip("🎯") + "+" + chip("🃏 carte ≤ +" + PLAFOND_CARTE) + "+" + chip("✨ bonus") + "=" + chip("points du mois", "tot") + "</div>";
  const schemaCartes = '<div class="rg-sch rg-cartes">' + CARTES.map(c => '<div class="rg-ca"><i>' + c.ico + "</i><b>" + esc(c.nom) + "</b><small>" + esc(c.court) + "</small></div>").join("") + "</div>";
  return (modeReserve ? "" : '<div class="rg-sommaire">' + sommaire.map(([id, l]) => '<button type="button" data-rg="' + id + '">' + l + "</button>").join("") + "</div>" + actuel) +
    (modeReserve ? "" : s("essentiel", "⚡", "L'essentiel",
      "<p>Chaque mois, les pilotes sont classés sur la <b>performance de leur PEA et de leur assurance-vie</b> (versements neutralisés : seul le % compte ; les autres comptes restent privés). La saison va de janvier à décembre ; le plus de points gagne.</p>" + schemaMois +
      '<p class="rg-note">🔥 Décembre 2026 = tour de chauffe : tout marche, rien ne compte (cartes jusqu\'au 30 novembre, révélées le 1er décembre).</p>')) +
    s("champ", "🏁", "Les points du mois", schemaBareme + schemaCalcul +
      "<ul><li>Ex æquo : mêmes points. Un mois ne descend jamais sous 0.</li><li>Nouveau pilote : il entre en jeu <b>dès son premier investissement</b> (son premier mois compte à partir de ce jour-là).</li><li>Le mois compte quand tout le monde a saisi son relevé ; 7 jours après le jour du relevé, il se joue sans le retardataire (rattrapable s'il saisit son relevé ensuite).</li><li>Égalité au championnat : le plus de victoires, puis la meilleure performance cumulée.</li><li>▲▼ au classement : places gagnées ou perdues depuis le mois d'avant.</li></ul>") +
    s("cartes", "🃏", "Les cartes", schemaCartes +
      "<ul><li><b>Une par mois</b>, face cachée dans le Stand (modifiable jusqu'au dernier jour du mois précédent), révélée le 1<sup>er</sup>. Si les 5 ont joué avant le 1<sup>er</sup>, tout est dévoilé tout de suite et plus rien ne change (pareil pour le pronostic).</li><li>Rejouable, mais <b>pas deux mois de suite</b>. Au plus <b>+" + PLAFOND_CARTE + "</b> par carte.</li>" + (vP ? "<li>🎴 Une carte bonus piochée se joue <b>en plus de ta carte du mois</b> (une seule carte bonus par mois).</li>" : "") + "</ul>") +
    (vB ? s("bonus", "✨", "Les bonus", '<div class="rg-tab">' +
      (vu("defi") ? "<div><b>🏁 Défi du mois</b><span>un objectif différent chaque mois (battre le Nasdaq, faire mieux que l'or, finir positif…), annoncé le 20</span><em>+1</em></div>" : "") +
      (vu("prono") ? "<div><b>🔮 Pronostic</b><span>qui gagne le mois ? · le " + idx + " fera-t-il plus de +1 % ? (si les 5 ont joué avant le 1<sup>er</sup>, tout est dévoilé tout de suite et plus rien ne change)</span><em>+1 / +1</em></div>" : "") +
      (vu("pole") ? "<div><b>🅿️ Pole position</b><span>ton chiffre pour le " + idx + " du mois : le plus proche</span><em>+1</em></div>" : "") +
      (vu("equipe") ? "<div><b>🤝 Équipe</b><span>tout le monde bat le " + idx + " le même mois</span><em>+1 chacun</em></div>" : "") +
      (vu("serie") ? "<div><b>🔥 Série</b><span>chaque 3<sup>e</sup> mois d'affilée sans finir dernier</span><em>+1</em></div>" : "") +
      (vu("rival") ? "<div><b>😈 Rival</b><span>choisi en secret (20 → 31 déc.) ; devant lui en fin de saison</span><em>+3</em></div>" : "") +
      (vu("regularite") ? "<div><b>🛡️ Régularité</b><span>en fin de saison : le moins souvent dernier (puis le plus de mois positifs ; encore égalité : +3 chacun)</span><em>+3</em></div>" : "") + "</div>") : "") +
    (!vSp ? "" : s("speciaux", "📅", "Les mois spéciaux", '<div class="rg-tab">' +
      (vM && univ ? "<div><b>🌑 Le Côté obscur</b><span>" + (regleActive("monaco", mo) ? esc(moisLong(mo)) : "juin") + " : le dernier du championnat (2 points de place au moins)</span><em>place ×2</em></div>" : "") +
      (vS && univJanv ? "<div><b>🪱 Le Chevaucheur des sables</b><span>janvier : le vainqueur du mois</span><em>+2</em></div>" : "") + (vS && univ ? "<div><b>🦸 Le Rassemblement des héros</b><span>décembre (avec la Finale) : le 🎯</span><em>vaut +2</em></div>" : "") +   // v20.24 : rien sur la Finale avant la saison
      (vM && !univ ? "<div><b>🌑 L'éclipse</b><span>un mois de la saison : le dernier du championnat (2 points de place au moins)</span><em>place ×2</em></div>" : "") +
      (vF ? "<div><b>🏆 Finale</b><span>décembre : tout le monde</span><em>place ×2</em></div>" : "") +
      "</div>")) +
    (vu("pieges") ? s("pieges", "🪤", "Les pièges des circuits", "<p>Les autres mois, le circuit a son <b>piège</b> : une petite règle qui ne vaut que ce mois-là. Il s'affiche dès le 20 du mois d'avant (Stand et Classement).</p>" +
      '<div class="rg-tab">' + CAL_GP.filter((id, i) => PIEGES[id] && (univ || (univJanv && i === 0))).map(id => "<div" + (cNow && circuitDe(kNow) === id && !cNow.spe ? ' class="actuel"' : "") + "><b>" + GPS[id].drap + " " + esc(GPS[id].ville) + "</b><span>" + PIEGES[id].ico + " <b>" + esc(PIEGES[id].nom) + "</b> : " + esc(PIEGES[id].txt) + "</span><em>" + esc(moisCourt(y * 100 + CAL_GP.indexOf(id) + 1).replace(/ \d+$/, "")) + "</em></div>").join("") + "</div>" +
      (univ ? '<p class="rg-note">Le Côté obscur tombe en juin, sur la Bataille spatiale.</p>' : '<p class="rg-note">Janvier n\'a pas de piège : c\'est un mois spécial (le vainqueur du mois marque +2). Les autres circuits et leurs pièges se dévoilent plus tard.</p>')) : "") +
    (vP ? s("pioche", "🎴", "Le rattrapage",
      "<p>Dernier d'un mois ? Tu pioches <b>1 carte bonus</b>, jouable dès la prochaine fenêtre (ouverte le 20), une fois par saison, <b>à jouer en plus de ta carte du mois</b> (une seule carte bonus par mois, au plus +" + PLAFOND_CARTE + ") :</p><ul>" + CARTES_BONUS.map(c => "<li>" + c.ico + " <b>" + esc(c.nom) + "</b> : " + esc(c.court || c.def) + "</li>").join("") + "</ul>") : "") +
    (vN ? s("niveaux", "🔧", vA ? "Niveaux et atelier" : "Niveaux d'écurie",
      "<ul><li>XP = tes points de place + ton 🎯 (+3 les mois où tu finis dernier). Un niveau tous les " + XP_NIVEAU + " XP (max " + NIV_MAX + "), remis à 1 chaque saison.</li><li>Chaque niveau : 1 carte bonus" + (vA ? " et 1 point d'amélioration" : "") + ".</li></ul>") : "") +
    s("gp", "🏎️", base ? (ecuDec ? "La course et l'écurie" : "La course du mois") : "Course, écurie et trophées",
      "<ul><li><b>Course</b> : une manche par mois sur " + (y >= 2028 ? "l'univers du mois" : "un circuit à thème") + ", départ dans l'ordre du championnat" + (y <= SAISON.premiere ? " (en janvier " + SAISON.premiere + " : l'ordre du tour de chauffe)" : "") + ", le meilleur du mois boucle le tour.</li>" +
      (typeof svgSchemaCourse === "function" ? '<li class="rg-schema"><b>📐 Pendant le mois, en direct</b>' + svgSchemaCourse() + "</li>" : "") +   // v20.47 (Théo) : un schéma plutôt qu'un pavé
      (base ? (ecuDec ? '<li id="rg-ecurie"><b>Écurie</b> (ouverte depuis le ' + jourEcurie(true) + ') : casque, livrée, traînée, numéro… purement cosmétique, ta voiture les porte en course. Jusqu\'au 31 décembre, les objets de départ ; de nouveaux objets se gagneront tout au long de 2027.</li>' : "") + (typeof regleTresor === "function" ? regleTresor() : "") + "</ul>" : '<li id="rg-ecurie"><b>Écurie</b> : casque, livrée, klaxon… purement cosmétique (ta voiture la porte en course), débloqué par les mondes, les succès, le Gant et les légendes (touche « ? » sur un objet pour savoir d\'où il vient).</li>' +
      (typeof vitOn === "function" && vitOn() ? '<li id="rg-defis"><b>🏆 Trophées</b> (🏁 Bourse) : 🏅 <b>Succès</b> (' + (typeof SUCCES !== "undefined" ? SUCCES.length : 24) + ' objectifs visibles : l\'objet pour chacun qui réussit, l\'exclusif doré pour le premier)' + (typeof GP_PLAQUE_AN !== "undefined" && new Date() >= new Date(GP_PLAQUE_AN, 0, 1) ? ', 🏁 <b>Vainqueur de Grand Prix ' + GP_PLAQUE_AN + '</b>' + (aujNum() >= 20280101 ? ' (saison 2027, terminée)' : ' (une plaque dont le métal monte à chaque mois fini 1er au Classement : 1 acier, 2 bronze, 4 argent, 6 or)') : '') + ', 🧤 <b>Gant de l\'infini</b> (6 pierres, qui brillent aussi sur ta voiture), 💎 <b>Légendes</b> (un seul gagnant : 👑 premier millionnaire, montant jamais montré ; 🌿 premier champion' + (typeof legNouvVisible === "function" && legNouvVisible() ? " ; 🥇 le Doublé (Bourse et jeux la même saison) ; 🔥 Remontada (dernier fin juin, champion en décembre) ; 🔮 le Devin (3 pronostics parfaits d\'affilée)" : "") + '). À part : ⚔️ <b>titres</b> qu\'on se vole chaque mois (aucun point).</li>' + '<li id="rg-butin"><b>🎖️ Butin</b> (🎮 Jeux) : les objets des grands jeux, 🗺️ <b>Mondes</b>' + (aujNum() >= 20280101 ? ' (saison 2027, terminée)' : ' (un par univers : réussissez ensemble l\'objectif commun du grand jeu du mois et chacun gagne le trophée et ses objets ; le meilleur du mois gagne son surnom du mois, un objet exclusif doré et l\'objet principal du monde en or)') + ' et 💎 <b>Légendes des jeux</b> (🎫 ticket d\'or, 🎅 roi des jeux de Noël' + (typeof legNouvVisible === "function" && legNouvVisible() ? ", 🎩 Grand Chelem, 🕵️ Détective 2027, 🗺️ Explorateur, ⭐ la Perfection" : "") + ').</li>' + '<li id="rg-vitrine"><b>🗄️ Vitrine</b> : tout ce que tu as gagné, réuni ; ta ⭐ pièce maîtresse (en grand sur ta fiche), ta plaque et son médaillon (le petit rond à côté de ton nom), tes badges. Tout reste acquis pour toujours, sauf les titres.</li>' : '<li id="rg-defis"><b>Trophées</b> : 🗺️ <b>Mondes</b>' + (aujNum() >= 20280101 ? ' (saison 2027, terminée)' : ' (un par univers : réussissez ensemble l\'objectif commun du grand jeu du mois et chacun gagne le trophée et ses objets ; le meilleur du mois gagne son surnom du mois, un objet exclusif doré et l\'objet principal du monde en or)') + ', 🏅 <b>Succès</b> (' + (typeof SUCCES !== "undefined" ? SUCCES.length : 24) + ' objectifs visibles : l\'objet pour chacun qui réussit, l\'exclusif doré pour le premier)' + (typeof GP_PLAQUE_AN !== "undefined" && new Date() >= new Date(GP_PLAQUE_AN, 0, 1) ? ', 🏁 <b>Vainqueur de Grand Prix ' + GP_PLAQUE_AN + '</b>' + (aujNum() >= 20280101 ? ' (saison 2027, terminée)' : ' (une plaque dont le métal monte à chaque mois fini 1er au Classement : 1 acier, 2 bronze, 4 argent, 6 or)') : '') + ', 🧤 <b>Gant de l\'infini</b> (6 pierres, qui brillent aussi sur ta voiture), 💎 <b>Légendes</b> (un seul gagnant : 👑 premier millionnaire, montant jamais montré ; 🌿 premier champion' + (typeof legNouvVisible === "function" && legNouvVisible() ? " ; 🥇 le Doublé (Bourse et jeux la même saison) ; 🔥 Remontada (dernier fin juin, champion en décembre) ; 🔮 le Devin (3 pronostics parfaits d\'affilée)" : "") + ' ; 🎫 ticket d\'or). À part : ⚔️ <b>titres</b> qu\'on se vole chaque mois (aucun point). Tout reste acquis pour toujours, sauf les titres.</li>') + (typeof regleTresor === "function" ? regleTresor() : "") + (typeof regleTicket === "function" ? regleTicket() : "") + (typeof regleMJ === "function" ? regleMJ() : "") + '</ul>')) +
    (bientot.length ? s("bientot", "🎁", "Bientôt", "<ul>" + bientot.map(e => "<li>" + (estAdmin() ? '<button type="button" class="lien" data-etape="' + e.id + '">🔒 ' + esc(e.nom) + "</button>" : e.ico + " <b>" + esc(e.nom) + "</b>") + " · " + esc(moisEtape(e)) + "</li>").join("") + "</ul>") : "");
}
/* ouvrirRegles (sommaire en tuiles, fiches courtes, « ? » d'aide) : voir js/11-regles.js */

/* ---------- Tuto : à la première ouverture du championnat, et depuis les règles ---------- */
/* v20.59 (Théo, 25/11) · « Le Podium en bref » : barème selon le nombre de pilotes, et chaque règle 2027 seulement une fois révélée
   (regleVisible) ; les univers (Côté obscur, Rassemblement des héros) seulement quand ils sont dévoilés. Avant : tout était cité dès la chauffe. */
function tutoDiapos() {
  const idx = (D && D.marche && D.marche.indices && esc(D.marche.indices[iRef()])) || "S&amp;P 500", univ = saisonJouee(), v = id => regleVisible(id);
  const mois = [v("defi") && "🏁 un défi", v("prono") && "🔮 un pronostic", v("pole") && "🅿️ la pole position"].filter(Boolean);
  const saison = [v("serie") && "🔥 série", v("rival") && "😈 rival", v("regularite") && "🛡️ régularité"].filter(Boolean);
  const spe = [univ && v("monaco") && "le Côté obscur (le dernier du championnat ×2, 2 points au moins)", v("gpspeciaux") && janvierAnnonce() && "le Chevaucheur des sables (+2 au vainqueur de janvier)",
    univ && v("gpspeciaux") && "le Rassemblement des héros (🎯 à +2 en décembre)", v("finale") && "la Finale ×2"].filter(Boolean);
  const liste = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0];
  return [{ ico: "🏁", t: "Le Podium en bref", html: true, p:
    "• <b>Chaque mois</b> : " + baremeAffiche().join(" · ") + " points selon ta performance, <b>+1 🎯</b> si tu bats le " + idx + ".<br>" +
    "• <b>Ta carte</b> : une par mois, posée du 20 au dernier jour du mois dans le <b>Stand</b>, révélée le 1er (jusqu'à +" + PLAFOND_CARTE + ")" + (v("pioche") ? ", + ta carte bonus si tu en as une, à jouer en plus" : "") + ".<br>" +
    (mois.length ? "• <b>Chaque mois aussi</b> : " + liste(mois) + " (+1 chacun).<br>" : "") +
    (saison.length || spe.length ? "• <b>Sur la saison</b> : " + [saison.join(", "), spe.length ? liste(spe) : ""].filter(Boolean).join(" ; ") + ".<br>" : "") +
    (univ ? "" : "Décembre 2026 = tour de chauffe : rien ne compte. ") + "Tout le détail, avec schémas : 📖 Règles." }];
}
function ouvrirTuto() { ouvrirGuide("Comment ça marche", tutoDiapos(), "C'est parti 🏁"); }
/** Petit guide en diapos (tuto du jeu, saisie d'un ordre, relevé du Versus) ; les textes acceptent <b> */
function ouvrirGuide(titre, diapos, finLib) {
  const o = document.createElement("div"); o.className = "tuto"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titre); let i = 0;
  const peindre = () => {
    const s = diapos[i];
    const un = diapos.length === 1;   // un seul écran : texte à gauche, sans compteur ni « Précédent »
    o.innerHTML = '<div class="tuto-c"><span class="tuto-k">' + esc(titre) + (un ? "" : " · " + (i + 1) + " / " + diapos.length) + '</span><div class="tuto-i">' + s.ico + "</div><h3>" + esc(s.t) + "</h3><p" + (un ? ' style="text-align:left"' : "") + ">" + (s.html ? s.p : esc(s.p)) + "</p>" +
      (un ? "" : '<div class="tuto-pts">' + diapos.map((x, j) => "<i" + (j === i ? ' class="on"' : "") + "></i>").join("") + "</div>") +
      '<div class="btn-row">' + (un ? "" : '<button class="btn ghost" type="button" data-t="-1"' + (i ? "" : " disabled") + ">Précédent</button>") + '<button class="btn acc" type="button" data-t="1">' + (i === diapos.length - 1 ? esc(finLib || "Compris") : "Suivant") + "</button></div></div>";
    o.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => { const n = i + +b.dataset.t; if (n >= diapos.length) { o.remove(); return; } i = Math.max(0, n); peindre(); }));
  };
  peindre(); document.body.appendChild(o);
  o.addEventListener("click", e => { if (e.target === o && diapos.length === 1) o.remove(); });   // 28/12/2026 : plusieurs écrans = « Suivant » jusqu'au bout, toucher à côté ne ferme plus
}
/* Guide du relevé mensuel du Versus (ouvert tout seul la première fois, puis depuis « ❓ ») */
const TUTO_RELEVE = [
  { ico: "📅", t: "Une fois par mois", html: true, p: "Le <b>dernier jour ouvré du mois</b>, après la clôture de 18 h, la ligne du mois s'ouvre. Saisis ton relevé ce soir-là ou dans les jours qui suivent : la course avance quand tout le monde l'a fait (au plus tard 7 jours après : sans le retardataire)." },
  { ico: "💶", t: "Versé ce mois", html: true, p: "Pour chaque enveloppe (PEA, assurance vie, CTO, crypto) : l'argent que tu as <b>viré dessus</b> pendant le mois. Négatif si tu en as retiré, 0 si rien. Pas tes achats d'actions : seulement ce qui entre ou sort de l'enveloppe." },
  { ico: "📈", t: "Valeur fin de mois", html: true, p: "La <b>valeur totale</b> de l'enveloppe affichée par ta banque le dernier jour : titres et espèces compris. 0 si l'enveloppe est vidée. C'est elle qui fait ta performance du mois." },
  { ico: "✏️", t: "7 jours pour corriger", html: true, p: "Après l'envoi, ton relevé reste <b>modifiable et annulable 7 jours</b> (onglet Journal), puis il est figé. Pareil pour les relevés remplis automatiquement : 7 jours pour les corriger. L'app te prévient si un chiffre a l'air bizarre." }
];
function guideReleve() { ouvrirGuide("Ton relevé du mois", TUTO_RELEVE, "C'est compris"); }

