/* Versus · 🗓️ L'ÉCHÉANCIER DE L'ADMIN (Théo, 09/12/2026 : « tout ce qui arrive dans les mois à venir », et la feuille de route : les chantiers).
   Premier sous-onglet de Réglages › 🛠️ Admin (js/admin.js). Chargé à la demande, seulement quand l'admin l'ouvre : un joueur ne le charge jamais.
   ▸ Les DATES viennent du code (constantes déjà là : APERCUS, VN, AW, VA, SAISON, TICKET_MOIS, PREPA des jeux du calendrier, SEM_JEUX…), pour ne jamais être fausses.
   ▸ Les ÉTATS (construit, validé par Théo, santé) et les CHANTIERS : les deux tables juste en dessous, à tenir à jour à la main.
   ▸ Aucun contenu secret : jamais le nom d'un jeu, une énigme, un lieu ; seulement « Grand jeu de mars », « Fouille de mai »…
   Test : outils-tests/tadmin-themes.js */
"use strict";

/* =====================================================================================================
   ✏️ À TENIR À JOUR (Théo ou Claude) : une ligne par sujet.
   construit : "oui" | "en cours" | "à faire"     validé par Théo : "oui" | "à valider"     santé : "ok" (aucun bug connu) | "bug" (bug connu) | "?" (pas encore testé)
   ===================================================================================================== */
const ECH_ETATS = {
  //  sujet          construit    validé       santé   petite note (facultative, jamais un secret)
  avent26:        ["oui",       "oui",       "ok"],
  votenoel:       ["oui",       "oui",       "ok",   "captures validées le 09/12"],
  fouille:        ["oui",       "oui",       "ok"],
  enquete:        ["oui",       "oui",       "ok"],
  annonce20:      ["oui",       "oui",       "ok"],
  manche:         ["oui",       "oui",       "ok"],
  saison27:       ["oui",       "oui",       "ok"],
  gj2027:         ["oui",       "oui",       "ok"],
  pj2027:         ["oui",       "oui",       "ok"],
  ticket:         ["oui",       "oui",       "ok"],
  failles:        ["oui",       "à valider", "?",    "pas encore ouvertes aux joueurs"],
  fleau:          ["en cours",  "à valider", "?",    "la finale est en construction"],
  roifailles:     ["oui",       "à valider", "?"],
  coffre:         ["oui",       "à valider", "?"],
  awards27:       ["oui",       "à valider", "?"],
  va27:           ["oui",       "oui",       "?"],
  bascule2028:    ["à faire",   "à valider", "?",    "branchement 2028 à faire"],
  cartes2028:     ["oui",       "oui",       "ok"],
  cartes2029:     ["oui",       "à valider", "?"],
  cartes2030:     ["oui",       "à valider", "?"]
};
/** 🔧 les chantiers (la feuille de route) : état "en cours" | "à faire" | "fait" (fait récemment) | "idée" ; validé "oui" | "à valider" */
const ECH_CHANTIERS = [
  //  état        validé       icône  intitulé                                   petite note
  ["en cours", "à valider", "💀", "Finale contre le Fléau (le 24/12/2027)",   "le combat final de la guerre des Failles"],
  ["en cours", "à valider", "🎁", "Butin et flou des récompenses",            "ce qui est à gagner reste flou tant qu'on ne l'a pas"],
  ["à faire",  "à valider", "🌀", "Ouvrir les Failles aux joueurs",           "après ton OK sur captures"],
  ["à faire",  "à valider", "🤖", "Pilote automatique",                       ""],
  ["à faire",  "à valider", "🔌", "Branchement 2028",                         "la saison 2028 dans l'appli et le serveur"],
  ["à faire",  "à valider", "🎞️", "Diapo du 1er janvier",                    ""],
  ["à faire",  "à valider", "🧹", "Petits restes",                            ""],
  ["fait",     "à valider", "🗂️", "Admin rangé par thème + échéancier + vrai joueur", "09/12/2026"],
  ["fait",     "à valider", "🗺️", "Cartes 2029 et 2030",                     "à regarder dans 🗺️ 2028-2030"],
  ["idée",     "à valider", "🧩", "Puzzle caché",                             "une idée, rien de construit"]
];
/** 💀 le Fléau (son fichier, js/29-failles.js, n'est chargé qu'à la demande : ses dates sont recopiées ici) */
const ECH_FLEAU = { attaque: 20271221, finAttaque: 20271223, finale: 20271224 };
const ECH_FIN = 20280131;   // la liste détaillée s'arrête fin janvier 2028 ; ensuite, « Plus loin » (2028-2030) en résumé
/* ===================================================================================================== */

const ECH_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const ECH_MC = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const echNum = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const echIsoNum = s => +String(s).replace(/-/g, "");
const echJour = n => new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100, 12).getTime();
const echCourt = n => (n % 100 === 1 ? "1er" : String(n % 100)) + " " + ECH_MC[Math.floor(n / 100) % 100 - 1] + " " + Math.floor(n / 10000);
const echIso = n => Math.floor(n / 10000) + "-" + String(Math.floor(n / 100) % 100).padStart(2, "0") + "-" + String(n % 100).padStart(2, "0");
const echMoisDe = n => ECH_MOIS[Math.floor(n / 100) % 100 - 1] + (Math.floor(n / 10000) !== 2027 ? " " + Math.floor(n / 10000) : "");
const echDernier = k => k * 100 + new Date(Math.floor(k / 100), k % 100, 0).getDate();
const echSuivant = k => k % 100 === 12 ? k + 89 : k + 1;
/** aujourd'hui : l'heure VRAIE (l'échéancier ne suit pas une date simulée) */
function echAuj() { return echNum(typeof maintenantReel === "function" ? maintenantReel() : Date.now()); }

/** 📅 tous les événements datés, de décembre 2026 à fin janvier 2028 : { d, fin?, ico, txt, sujet, voir?, jour?, manque? } */
function echEvenements() {
  const L = [], add = (d, ico, txt, sujet, o) => { if (d) L.push(Object.assign({ d, ico, txt, sujet }, o || {})); };
  const A = typeof APERCUS !== "undefined" ? APERCUS : {}, ap = id => A[id] ? echIsoNum(A[id].sortie) : 0, apFin = id => A[id] && A[id].fin ? echNum(new Date(A[id].fin + "T12:00:00").getTime() - 864e5) : 0;
  // 🎄 Noël 2026
  add(ap("avent"), "🎄", "Calendrier de l'Avent 2026 : une case par jour", "avent26", { fin: apFin("avent"), voir: "data-baavent" });
  add(apFin("avent"), "🎄", "Dernier jour de l'Avent 2026", "avent26");
  if (apFin("avent")) add(echNum(echJour(apFin("avent")) + 864e5), "👑", "Le Roi de Noël 2026 est couronné", "avent26");
  if (typeof VN !== "undefined") { add(VN.ouvre, "🗳️", "Vote du jeu de Noël préféré", "votenoel", { fin: VN.ferme, voir: "data-bavn" }); add(VN.resultats, "🏆", "Résultats du vote de Noël", "votenoel"); }
  // 🎮 chaque mois de 2027 : le calendrier des jeux (PREPA, fabriqué depuis le code des jeux) ; sans lui, SEM_JEUX et le 1er / 16 du mois
  const T = { grand: ["🎮", "Grand jeu", "gj2027"], petit: ["🎲", "Petit jeu", "pj2027"], fouille: ["🗝️", "Fouille du trésor", "fouille"], enquete: ["🔎", "Enquête de la carte", "enquete"] };
  const P = typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux : null;
  if (P) P.forEach(j => { const t = T[j.type]; if (t) add(j.d, t[0], t[1] + " de " + echMoisDe(j.d), t[2], { manque: j.manque || [], jour: true }); });
  else for (let k = 202701; k <= 202712; k = echSuivant(k)) {
    if (k < 202712) add(k * 100 + 1, T.grand[0], T.grand[1] + " de " + echMoisDe(k * 100 + 1), "gj2027", { jour: true });
    if (typeof SEM_JEUX !== "undefined" && SEM_JEUX[k]) add(k * 100 + (typeof SEM_JOURS !== "undefined" ? SEM_JOURS[0] : 8), T.petit[0], T.petit[1] + " de " + echMoisDe(k * 100 + 1), "pj2027", { jour: true });
    add(k * 100 + 16, T.fouille[0], T.fouille[1] + " de " + echMoisDe(k * 100 + 1), "fouille", { jour: true });
  }
  // 📣 le 20 : l'annonce du mois suivant ; 🏁 le dernier jour : la fin de la manche (la course se découvre le lendemain)
  for (let k = 202612; k <= 202712; k = echSuivant(k)) {
    if (k <= 202711) add(k * 100 + 20, "📣", "Annonce des jeux de " + echMoisDe(echSuivant(k) * 100 + 1), "annonce20", { jour: true });
    add(echDernier(k), "🏁", k === 202712 ? "Finale de la saison 2027 : dernier jour de la dernière manche" : "Fin de la manche de " + echMoisDe(k * 100 + 1) + " (la course se découvre le lendemain)", "manche", { jour: true });
  }
  if (typeof SAISON !== "undefined") add(echNum(SAISON.depart.getTime()), "🎆", "Ouverture de la saison 2027", "saison27", { jour: true });
  if (typeof TICKET_MOIS !== "undefined") add(echNum(TICKET_MOIS.debut.getTime()), "🎫", "Le ticket d'or : une tablette par jour, tout le mois", "ticket", { fin: echNum(TICKET_MOIS.fin.getTime() - 864e5), jour: true });
  // 🌀 décembre 2027
  add(ap("failles"), "🌀", "La guerre des Failles : une faille par jour", "failles", { fin: apFin("failles"), voir: "data-bafailles" });
  (typeof FA_EVTS !== "undefined" ? FA_EVTS : [4, 8, 12, 16, 20]).forEach(j => add(20271200 + j, "⚡", "Événement des Failles (jour " + j + ")", "failles"));
  add(ECH_FLEAU.attaque, "💀", "Le Fléau attaque", "fleau", { fin: ECH_FLEAU.finAttaque });
  add(ECH_FLEAU.finale, "💀", "Le dénouement : la finale contre le Fléau", "fleau");
  if (apFin("failles")) add(echNum(echJour(apFin("failles")) + 864e5), "👑", "Annonce du Roi des Failles 2027", "roifailles", { voir: "data-baroifa" });
  add(ap("coffre"), "🗝️", "La chasse au coffre de la Coupe", "coffre", { voir: "data-bacoffre" });
  if (typeof AW !== "undefined") { add(AW.ouvre, "🏆", "Versus Awards 2027 : le vote", "awards27", { fin: AW.ferme, voir: "data-baaw" }); add(AW.resultats, "🏆", "Résultats des Awards 2027", "awards27"); }
  if (typeof VA !== "undefined") { add(VA.ouvre, "🌀", "Vote du jeu des Failles préféré", "va27", { fin: VA.ferme, voir: "data-bava" }); add(VA.resultats, "🌀", "Résultats du vote des Failles", "va27"); }
  add(ap("cartes2028"), "🗺️", "Bascule en 2028 : la nouvelle saison", "bascule2028", { voir: "data-ba2028" });
  const ordre = { avent26: 0, saison27: 1 };
  return L.filter(x => x.d >= 20261201 && x.d <= ECH_FIN).sort((a, b) => a.d - b.d || (ordre[a.sujet] ?? 5) - (ordre[b.sujet] ?? 5));
}
/** 🔭 plus loin : 2028-2030 en résumé */
function echPlusLoin() {
  return [[2028, "🗺️", "Saison 2028 : 12 nouveaux univers", "cartes2028", "data-ba2028"], [2029, "🗺️", "Saison 2029 : 12 univers", "cartes2029", "data-ba2029"], [2030, "🗺️", "Saison 2030 : 12 univers", "cartes2030", "data-ba2030"]];
}

/* ---------- l'affichage ---------- */
const ECH_P = {
  c: { "oui": ["ok", "🔨 construit"], "en cours": ["att", "🔨 en cours"], "à faire": ["ko", "🔨 à faire"] },
  v: { "oui": ["ok", "👍 validé"], "à valider": ["att", "👀 à valider"] },
  s: { "ok": ["ok", "✅ aucun bug connu"], "bug": ["ko", "⚠️ bug connu"], "?": ["neutre", "❔ pas encore testé"] },
  ch: { "en cours": ["att", "🚧 en cours"], "à faire": ["ko", "📝 à faire"], "fait": ["ok", "✔️ fait"], "idée": ["neutre", "💡 idée"] }
};
const echPastille = (g, v) => { const x = ECH_P[g][v] || ["neutre", "❔ " + v]; return '<span class="ech-p ' + x[0] + '">' + x[1] + "</span>"; };
/** l'état d'un événement : la table, et ce qui manque encore au jeu (PREPA) */
function echEtat(x) {
  const e = (ECH_ETATS[x.sujet] || ["à faire", "à valider", "?"]).slice();
  if (x.manque && x.manque.length) { if (e[0] === "oui") e[0] = "en cours"; e[3] = "manque : " + x.manque.join(", "); }
  return e;
}
/** le bouton « Voir » : la tuile de son aperçu (si elle est dans le bloc), sinon l'appli ce jour-là comme un joueur */
function echVoir(x, auj, blk) {
  if (x.voir && blk && blk.querySelector(".adm-pan [" + x.voir + "]")) return '<button class="lien ech-voir" type="button" data-ech-voir="' + x.voir + '">👁️ Voir</button>';
  if (x.jour && x.d > auj && typeof adminActif === "function" && adminActif()) return '<button class="lien ech-voir" type="button" data-djour="' + echIso(x.d) + '">⏩ Voir ce jour</button>';
  return "";
}
function echLigne(x, auj, blk, prochain) {
  const e = echEtat(x), passe = (x.fin || x.d) < auj, encours = x.d <= auj && x.fin && x.fin >= auj;
  return '<li class="ech-l' + (passe ? " passe" : "") + (encours ? " encours" : "") + (prochain ? " prochain" : "") + '" data-ech-d="' + x.d + '">' +
    '<span class="ech-d">' + esc(echCourt(x.d).replace(/ \d{4}$/, "")) + (x.fin && x.fin !== x.d ? "<small>→ " + esc(echCourt(x.fin).replace(/ \d{4}$/, "")) + "</small>" : "") + "</span>" +
    '<span class="ech-i" aria-hidden="true">' + x.ico + '</span><span class="ech-t"><b>' + esc(x.txt) + "</b>" + (encours ? ' <em class="ech-enc">en ce moment</em>' : "") +
    '<span class="ech-ps">' + echPastille("c", e[0]) + echPastille("v", e[1]) + echPastille("s", e[2]) + "</span>" + (e[3] ? '<small class="ech-note">' + esc(e[3]) + "</small>" : "") + echVoir(x, auj, blk) + "</span></li>";
}
/** 🩺 la jauge du mouchard (lue avec le 📜 journal du serveur, ou déjà lue dans 🩺 Santé de l'appli) : en tête s'il y a des erreurs récentes */
function echSante() {
  const M = typeof JN !== "undefined" && JN.srv && JN.srv.mouchard, n = M ? M.n : typeof ADM_SANTE !== "undefined" ? ADM_SANTE.mouchard : null;
  if (n) return '<div class="ech-alerte" role="status"><b>🩺 ' + n + " souci" + (n > 1 ? "s" : "") + " repéré" + (n > 1 ? "s" : "") + " par le mouchard ces 7 derniers jours</b>" +
    (M && M.types ? "<span>" + Object.keys(M.types).map(t => esc(t) + " " + M.types[t]).join(" · ") + "</span>" : "") + '<button class="lien" type="button" data-ech-sante="1">🩺 Voir le détail</button></div>';
  if (n === 0) return '<p class="ech-ok">🩺 Mouchard : rien à signaler ces 7 derniers jours.</p>';
  return typeof JN !== "undefined" && JN.etat === "attente" ? '<p class="info">🩺 Lecture du mouchard…</p>' : "";
}
function htmlEcheancier() {
  const auj = echAuj(), blk = document.getElementById("regl-adm"), L = echEvenements();
  const pi = L.findIndex(x => x.d >= auj), P = pi >= 0 ? L[pi] : null;
  let h = echSante();
  if (P) { const n = Math.round((echJour(P.d) - echJour(auj)) / 864e5);
    h += '<div class="ech-prochain"><small>⏭️ Prochain</small><b>' + P.ico + " " + esc(P.txt) + "</b><span>" + (n === 0 ? "aujourd'hui" : n === 1 ? "demain" : "dans " + n + " jours") + " · " + esc(echCourt(P.d)) + "</span>" + echVoir(P, auj, blk) + "</div>"; }
  h += '<p class="info ech-leg">Chaque ligne : 🔨 construit · 👍 validé par toi · ✅ santé. Le passé s\'estompe. Aucun contenu secret ici : seulement des dates et des intitulés.</p>';
  // 📅 mois par mois, « 📍 Aujourd'hui » à sa place
  let mois = 0, aujMis = false;
  const marque = '<li class="ech-auj" aria-label="Aujourd\'hui">📍 Aujourd\'hui · ' + esc(echCourt(auj)) + "</li>";
  L.forEach((x, i) => {
    const k = Math.floor(x.d / 100);
    if (k !== mois) { if (mois) h += "</ol>"; h += '<h5 class="ech-mois">' + esc(ECH_MOIS[k % 100 - 1].replace(/^./, c => c.toUpperCase()) + " " + Math.floor(k / 100)) + '</h5><ol class="ech-liste">'; mois = k; }
    if (!aujMis && x.d >= auj) { h += marque; aujMis = true; }
    h += echLigne(x, auj, blk, i === pi);
  });
  if (mois) h += (aujMis ? "" : marque) + "</ol>";
  // 🔭 2028-2030
  h += '<h5 class="ech-mois">🔭 Plus loin</h5><ol class="ech-liste">' + echPlusLoin().map(([y, ico, txt, s, v]) => echLigne({ d: y * 10000 + 101, ico, txt, sujet: s, voir: v }, auj, blk).replace(/<span class="ech-d">[^]*?<\/span>/, '<span class="ech-d">' + y + "</span>")).join("") + "</ol>";
  // 🔧 les chantiers
  const G = [["en cours", "🚧 En cours"], ["à faire", "📝 À faire"], ["fait", "✔️ Fait récemment"], ["idée", "💡 Idées"]];
  h += '<h5 class="ech-mois" id="ech-chantiers">🔧 Chantiers</h5>' + G.map(([e, t]) => { const l = ECH_CHANTIERS.filter(c => c[0] === e); return l.length ? '<div class="adm-etiq">' + t + '</div><ul class="ech-liste ech-ch">' +
    l.map(c => '<li class="ech-l"><span class="ech-i" aria-hidden="true">' + c[2] + '</span><span class="ech-t"><b>' + esc(c[3]) + '</b><span class="ech-ps">' + echPastille("ch", c[0]) + echPastille("v", c[1]) + "</span>" + (c[4] ? '<small class="ech-note">' + esc(c[4]) + "</small>" : "") + "</span></li>").join("") + "</ul>" : ""; }).join("");
  return h;
}
function echRendre() { const z = document.getElementById("ech-zone"); if (z) z.innerHTML = htmlEcheancier(); }
/** le sous-onglet s'ouvre : l'échéancier, puis (en « Le réel », une fois toutes les 2 min au plus) le journal du serveur pour la jauge du mouchard */
function echOuvrir() {
  echRendre();
  if (typeof JN === "undefined" || typeof posterAdmin !== "function" || typeof gestionAdmin !== "function" || !gestionAdmin() || SOURCE !== "api") return;
  if (JN.etat === "attente" || (JN.srv && Date.now() - JN.t < 120000)) return;
  JN.etat = "attente"; echRendre();
  posterAdmin({ action: "journal" }).then(r => { if (r && r.ok) { JN.srv = r; JN.t = Date.now(); JN.etat = "ok"; } else JN.etat = "echec"; echRendre(); }).catch(() => { JN.etat = "echec"; echRendre(); });
}
