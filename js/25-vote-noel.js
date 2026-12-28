/* ---------- 🗳️ LE VOTE DE NOËL 2026 (Théo, 08/12/2026 : « reprendre la structure des Awards 2027 ») ----------
   « 🎄 Le jeu de Noël préféré » : un petit tournoi de duels parmi les 20 jeux de Noël du calendrier de l'Avent (les 16 jeux classés + 🌌 la case du 18
   + 🧭 la course d'orientation du 9 + 🔎 l'enquête du 22 + 📸 le concours photo du 13 : Théo, 14/12, « c'est bien de les inclure »). Deux images, on touche le jeu préféré,
   il passe au tour suivant : 19 duels, puis 🔁 un petit repêchage (0 à 4 duels : les jeux battus directement par ton n°1 se rejouent, le gagnant affronte ton finaliste pour la 2e place),
   ~2 minutes. Même moteur que les Awards (js/22-awards.js : awTournoi, awDuel, awChoisir, awRepEtat, awOrdre).
   👀 (Théo, 14/12/2026) Plus anonyme : après le résultat (jamais avant), toucher le nom d'un joueur → SON top 5 (déduit de ses duels et de son repêchage) et « ses goûts ».
   Du 25/12/2026 au 31/12/2026 (heure de Paris, celle du serveur : aventNum) : un bandeau « 🗳️ Vote pour ton jeu de Noël préféré » sous le calendrier (🎮 Jeux › Jouer)
   et dans le calendrier, une pastille sur 🎮 Jeux tant qu'on n'a pas voté ; « ✅ Tu as voté » ensuite. On peut revoter (le dernier vote compte). Visible de tous après le résultat.
   🏁 (Théo, 08/12) Si TOUS les joueurs ont voté avant le 31/12, le serveur le dit (complet) : le vote se ferme (plus de revote) et les résultats s'annoncent
   tout de suite, une fois, comme la fouille. Sinon, dès le 1/1/2027 : podium 🥇🥈🥉 + classement en % dans 🎮 Jeux › 📊 Stats et le bandeau des résultats jusqu'au 7/1 (plus de petite annonce depuis la v22.85).
   Avant le 25/12 : rien pour les joueurs ; aperçu admin (Réglages › Aperçus), qui n'envoie rien.
   Images : img/noel/<jeu>.webp (le vrai dessin de chaque jeu, fait par outils-tests/photos-vote-noel.js ; 2 à 10 Ko ; 🧭 l'orientation, 🔎 l'enquête et 📸 la photo : la carte 3D de Noël, 13 à 22 Ko).
   Serveur : action « voteNoel » (op « etat » : lecture ; op « voter »), versus/VoteNoel.js. Tests : outils-tests/tvote-noel.js, app_scripts/outils/tester-vote-noel.js */
const VN = { ouvre: 20261225, ferme: 20261231, resultats: 20270101, annonceFin: 20270107, bandeauFin: 20270107, statsHaut: 20270131 };
const VN_JEUX = ["cadeaux", "renne", "pile", "boules", "memory", "cheminees", "flocons", "chaussettes", "bonshommes", "guirlande", "livraison", "biscuits", "rennes", "suisaurore", "luge", "gobelets", "feux", "orientation", "enquete", "photo"];   // = VS_VN_JEUX (serveur)
/** 🎯 « ses goûts » (Théo, 14/12/2026) : une étiquette par jeu (l'appli seule s'en sert, après le résultat) */
const VN_TYPES = { agilite: "🏃 agilité", reflexes: "⚡ réflexes", memoire: "🧠 mémoire", observation: "👀 observation", precision: "🎯 précision", logique: "🧩 logique", creativite: "🎨 créativité" };
const VN_TYPE = { cadeaux: "agilite", cheminees: "agilite", suisaurore: "agilite", luge: "agilite", boules: "reflexes", flocons: "reflexes", bonshommes: "reflexes", biscuits: "reflexes", feux: "reflexes",
  memory: "memoire", guirlande: "memoire", renne: "observation", chaussettes: "observation", rennes: "observation", gobelets: "observation", pile: "precision", livraison: "precision",
  orientation: "logique", enquete: "logique", photo: "creativite" };
/** les « jeux » du vote qui ne sont pas dans JEUX_AVENT (📸 le concours photo, case du 13) */
const VN_AUTRES = { photo: { nom: "Le concours photo", ico: "📸" } };
const VN_NDUELS = VN_JEUX.length - 1;
/** les noms courts (vignettes du vote de chacun : jamais un mot coupé, 2 lignes au plus) */
const VN_COURT = { cadeaux: "Cadeaux du traîneau", cheminees: "Entre les cheminées", renne: "Le renne intrus", boules: "Boules de neige", memory: "Memory de Noël", chaussettes: "Les chaussettes", guirlande: "La guirlande", luge: "Descente en luge",
  bonshommes: "Course des bonshommes", livraison: "Livraison cheminée", biscuits: "Biscuits du Père Noël", aurore: "Dessine ton aurore", gobelets: "Où est le cadeau ?", feux: "Départ du traîneau",
  orientation: "Course d'orientation", enquete: "L'enquête" };
function vnCourt(id) { return VN_COURT[vnCle(id)] || vnNom(id); }
let VNS = { srv: null, charge: false, t: 0 }, VNV = null;   // VNS : ce que dit le serveur ; VNV : le vote en cours (gardé tant que l'appli est ouverte)

/** aujourd'hui à Paris (heure du serveur dès qu'il a répondu) */
function vnAuj() { try { return aventNum(); } catch (e) { return aujNum(); } }
function vnPhase() { const a = vnAuj(); return a < VN.ouvre ? "avant" : a <= VN.ferme && !vnComplet() ? "vote" : "res"; }
/** 🏁 tout le monde a voté (le serveur le dit) : vote fermé, résultats tout de suite */
function vnComplet() { return !!(VNS.srv && VNS.srv.complet && VNS.srv.res); }
/** « les 5 pilotes » : le nombre de joueurs du championnat */
/** 👥 13/12/2026 (Théo) : « 2 sur 5 ont voté », jamais un nom */
function vnCompte() { const S = VNS.srv, n = S && S.participants || 0, t = (S && S.joueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0);
  return t ? (n === 0 ? "Personne n'a encore voté (0 sur " + t + ")" : n + " sur " + t + (n > 1 ? " ont voté" : " a voté")) : ""; }
function vnNbJoueurs() { const n = (VNS.srv && VNS.srv.joueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0); return n > 1 ? "les " + n + " pilotes" : "tout le monde"; }
/** le jeu tel que le joueur l'a connu : la case du 18 est « Suis l'aurore » si elle a été ouverte à tous, sinon le dessin libre « Dessine ton aurore boréale » */
function vnCle(id) {
  if (id !== "suisaurore") return id;
  try { if (estAdmin()) return id; const S = aventVu(); return S && Array.isArray(S.nouveaux) && S.nouveaux.indexOf(18) < 0 ? "aurore" : id; } catch (e) { return id; }
}
function vnJ(id) { const k = vnCle(id); return (typeof JEUX_AVENT !== "undefined" && JEUX_AVENT[k]) || VN_AUTRES[k] || { nom: id, ico: "🎄" }; }
function vnNom(id) { return vnJ(id).nom; }
function vnIco(id) { return vnJ(id).ico; }
function vnImg(id) { return "img/noel/" + vnCle(id) + ".webp"; }
function vnCase(id) { try { const n = Object.keys(CASES_AVENT).find(k => CASES_AVENT[k].jeu === id || (!CASES_AVENT[k].jeu && CASES_AVENT[k].type === id) || (CASES_AVENT[k].ancien && CASES_AVENT[k].ancien.jeu === id)); return n ? "case du " + n + " déc." : ""; } catch (e) { return ""; } }
/** l'aperçu (admin) ou une simulation : rien n'est envoyé */
function vnSansEnvoi() { return !!(VNV && VNV.apercu) || (typeof simulation === "function" && simulation()); }
/** mon dernier vote : le serveur d'abord, sinon ce que l'appareil a gardé (le préféré) */
function vnMonChoix() {
  const m = VNS.srv && VNS.srv.monVote; if (m && Array.isArray(m.d) && m.d.length) return m.d[m.d.length - 1][2];
  try { const v = stock.get("versus.vnVote2026"); return v && VN_JEUX.indexOf(v) >= 0 ? v : ""; } catch (e) { return ""; }
}
/** à faire : le vote est ouvert et je n'ai pas encore voté (pastille de 🎮 Jeux) */
function vnAFaire() { try { return typeof D !== "undefined" && !!D && vnPhase() === "vote" && !vnMonChoix(); } catch (e) { return false; } }

/* ---------- le serveur ---------- */
/** (10/12/2026, répétition) une réponse « pas visible » compte aussi 1 min (pas de question répétée) ; sans « force » : la partie reçue avec la grande question d'ouverture (depuisDemarrage), sinon l'appel séparé */
async function vnCharger(force) {
  if (VNS.charge || (!force && VNS.t && Date.now() - VNS.t < 60000) || typeof SOURCE === "undefined" || SOURCE !== "api") return VNS.srv;
  VNS.charge = true;
  try { const env = () => posterAdmin({ action: "voteNoel", op: "etat" }), r = !force && typeof depuisDemarrage === "function" ? await depuisDemarrage("voteNoel", env) : await env(); if (r && r.ok) { VNS.t = Date.now(); if (r.visible) VNS.srv = r; } } catch (e) { /* on réessaiera */ } finally { VNS.charge = false; }
  return VNS.srv;
}

/* ---------- 🗳️ le bandeau (sous le calendrier, 🎮 Jeux › Jouer) : du 25 au 31 « Vote… » / « ✅ Tu as voté » ; du 1er au 7 janvier, les résultats ---------- */
function vnHtmlBandeau() {
  const ph = vnPhase(), a = vnAuj();
  if (ph === "vote") { const c = vnMonChoix();
    return c ? '<button type="button" class="vn-band fait" data-vn-ouvrir><span class="vn-bi" aria-hidden="true">✅</span><span class="vn-bt"><b>Tu as voté pour ton jeu de Noël préféré</b><small>' + esc(vnIco(c) + " " + vnNom(c)) + " · tu peux changer jusqu'au 31/12</small></span><span class=\"rp-f\" aria-hidden=\"true\">›</span></button>"
      : '<button type="button" class="vn-band" data-vn-ouvrir><span class="vn-bi" aria-hidden="true">🗳️</span><span class="vn-bt"><b>Vote pour ton jeu de Noël préféré</b><small>' + VN_JEUX.length + ' jeux, 2 minutes · jusqu\'au 31/12</small></span><span class="rp-f" aria-hidden="true">›</span></button>'; }
  if (ph === "res" && a <= VN.bandeauFin && !aventRange()) { const r = VNS.srv && VNS.srv.res, g = r && r.jeux && r.jeux[0];
    return '<button type="button" class="vn-band fait" data-vn-res><span class="vn-bi" aria-hidden="true">🗳️</span><span class="vn-bt"><b>Le jeu de Noël préféré : les résultats</b><small>' + (g ? "🥇 " + esc(vnIco(g.j) + " " + vnNom(g.j)) + " · tout le classement" : "le podium et le classement en %") + '</small></span><span class="rp-f" aria-hidden="true">›</span></button>'; }
  return "";
}
function vnPoser() {
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    let el = v.querySelector(":scope > .vn-zone");
    const h = typeof D !== "undefined" && D ? vnHtmlBandeau() : "";
    if (!h) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.className = "vn-zone"; }
    const av = v.querySelector(":scope > .av-bloc"); if (av) { if (av.nextElementSibling !== el) av.after(el); } else if (!el.isConnected) v.prepend(el);
    if (el._h !== h) { el.innerHTML = h; el._h = h; }
    vnCharger().then(() => { const h2 = vnHtmlBandeau(); if (el.isConnected && el._h !== h2) { el.innerHTML = h2; el._h = h2; } try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } if (vnPhase() === "res") vnAnnonceUneFois(); });
  } catch (e) { /* jamais bloquant */ }
}
/** le bouton dans le calendrier de l'Avent (du 25 au 31) */
function htmlVnAvent() { if (vnPhase() !== "vote" || typeof D === "undefined" || !D) return ""; const c = vnMonChoix();
  return '<button type="button" class="vn-avent" data-vn-ouvrir>' + (c ? "✅ Tu as voté · changer mon vote ›" : "🗳️ Vote pour ton jeu de Noël préféré ›") + (vnCompte() ? "<small>" + vnCompte() + "</small>" : "") + "</button>"; }
/** 📣 le 1er janvier (jusqu'au 7) : les résultats s'ouvrent une fois, après les autres fenêtres */
let VN_ESSAIS = 0;
function vnAnnonceUneFois() {
  return;   // v22.85 (Théo, 10/12 : « ton conseil ») : plus de fenêtre le 1er janvier (4 fenêtres d'affilée, c'était trop) ; les résultats restent dans le bandeau de 🎮 Jouer (jusqu'au 7/1) et dans 📊 Stats
  const k = "versus.vnRes2026";
  if (vnPhase() !== "res" || vnAuj() > VN.annonceFin || stock.get(k) || document.querySelector(".vn-ov") || !(VNS.srv && VNS.srv.res && VNS.srv.res.participants)) return;
  if (typeof f1Actif === "function" && f1Actif()) { f1Inscrire("vote-noel", 22, () => { if (stock.get(k) || document.querySelector(".vn-ov")) return false; stock.set(k, "1"); ouvrirVoteNoel({ etape: "res", annonce: true }); }); return; }   // 📬 le 1/1/2027 : dans la file du 1er, avant l'affichette
  if (document.querySelector(".revel, .tuto, .regles, .av-ov, .nvs, .mj-rev, .ba, .ere-voile")) { if (VN_ESSAIS++ < 60) setTimeout(vnAnnonceUneFois, 3000); return; }
  stock.set(k, "1"); ouvrirVoteNoel({ etape: "res", annonce: true });
}

/* ---------- l'écran ---------- */
/** o.apercu : aperçu admin (rien n'est envoyé) ; o.etape : « res » ; o.annonce : ouvert par l'annonce du 1er janvier */
function ouvrirVoteNoel(o) {
  o = o || {}; document.querySelectorAll(".vn-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
  const cal = document.querySelector(".av-ov"); if (cal) { if (cal.fermer) cal.fermer(); else cal.remove(); }   // une seule fenêtre à la fois : le calendrier se ferme
  if (!VNV || VNV.apercu !== !!o.apercu) VNV = { apercu: !!o.apercu, etape: "intro", T: null, pile: [] };
  VNV.etape = o.etape || (VNV.etape === "fin" || VNV.etape === "merci" || VNV.etape === "res" ? "intro" : VNV.etape);
  if (!o.etape && !VNV.apercu && vnPhase() === "res") VNV.etape = "res";
  VNV.annonce = !!o.annonce;
  const ov = document.createElement("div"); ov.className = "regles vn-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Le jeu de Noël préféré");
  ov.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗳️ Le jeu de Noël préféré' + (VNV.apercu ? ' <small class="aw-ap">aperçu</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps aw-corps vn-corps"></div></div>';
  document.body.appendChild(ov);
  const clavier = ev => { if (ev.key === "Escape") fermer(); };
  const fermer = () => { ov.remove(); document.removeEventListener("keydown", clavier); try { vnPoser(); } catch (e) { } }; ov._fermer = fermer;
  document.addEventListener("keydown", clavier);
  ov.querySelector(".rg-x").addEventListener("click", fermer); ov.addEventListener("click", ev => { if (ev.target === ov) fermer(); });
  ov.addEventListener("click", ev => vnClic(ev, ov));
  vnRendre(ov);
  if (!VNV.apercu) vnCharger(true).then(() => { if (ov.isConnected && (VNV.etape === "intro" || VNV.etape === "res")) vnRendre(ov); });
}
function vnRendre(ov) {
  const c = ov.querySelector(".vn-corps"), e = VNV.etape;
  c.innerHTML = e === "intro" ? vnHtmlIntro() : e === "duel" ? vnHtmlDuel() : e === "rep" ? vnHtmlRep() : e === "fin" ? vnHtmlChamp() : e === "merci" ? vnHtmlMerci() : e === "res" ? vnHtmlResOv() : "";
  c.scrollTop = 0;
  if (e === "res" && !VNV.apercu && VNS.srv && VNS.srv.res) try { stock.set("versus.vnRes2026", "1"); } catch (x) { }   // vus : pas d'autre annonce
  if (e === "duel") { const T = VNV.T; [T.tour[T.i + 2], T.tour[T.i + 3]].filter(Boolean).forEach(x => { const i = new Image(); i.src = vnImg(x); }); }   // les deux suivants, d'avance
  if (e === "rep" && !VNV.T.r) awRepListe(VNV.T.duels).forEach(x => { const i = new Image(); i.src = vnImg(x); });   // les jeux du repêchage, d'avance
  const f = c.querySelector("[data-vn-focus]"); if (f) try { f.focus({ preventScroll: true }); } catch (x) { /* rien */ }
}
function vnHtmlIntro() {
  const S = VNS.srv, choix = VNV.apercu ? "" : vnMonChoix(), clos = !VNV.apercu && vnPhase() !== "vote";
  return '<div class="aw-intro vn-intro"><p class="aw-tag">🎄 Le calendrier de l\'Avent 2026</p><h4>Quel jeu de Noël as-tu préféré ?</h4>' +
    '<p class="vn-icos" aria-hidden="true">' + VN_JEUX.map(vnIco).join(" ") + "</p>" +
    '<ol class="aw-etapes"><li><span aria-hidden="true">⚔️</span><b>Deux jeux à la fois</b><small>touche celui que tu as préféré : il passe au tour suivant</small></li>' +
    '<li><span aria-hidden="true">👑</span><b>' + VN_JEUX.length + " jeux, " + VN_NDUELS + " duels + jusqu'à " + awRepMax(VN_NDUELS) + " de repêchage</b><small>environ 2 minutes, jusqu'à ton préféré</small></li>" +
    '<li><span aria-hidden="true">🔁</span><b>Un petit repêchage</b><small>les jeux battus seulement par ton n°1 : on les rejoue pour ta 2<sup>e</sup> place</small></li></ol>' +
    '<p class="info">👀 Après le résultat (pas avant), chacun pourra voir ton top 5. ' + (VNV.apercu ? "Aperçu admin : rien n'est envoyé." : "Tu peux revoter jusqu'au 31 décembre (le dernier vote compte). Résultats le 1<sup>er</sup> janvier dans 🎮 Jeux › 📊 Stats, ou dès que " + vnNbJoueurs() + " ont voté (le vote se ferme alors).") +
"</p>" + (!VNV.apercu && vnCompte() ? '<p class="ph-compte">🗳️ <b>' + vnCompte() + "</b></p>" + (typeof phManque === "function" && VNS.srv ? phManque(VNS.srv.manquent, "Pas encore voté") : "") : "") +
    (choix ? '<p class="aw-ok">✅ Tu as voté · ton préféré : <b>' + esc(vnIco(choix) + " " + vnNom(choix)) + "</b></p>" : "") +
    (clos ? '<p class="info">Le vote est clos.</p>' : '<button class="btn acc aw-go" type="button" data-vn="go" data-vn-focus>' + (choix ? "Revoter" : "C'est parti") + " ▸</button>") +
    (VNV.apercu ? '<button class="btn aw-gal" type="button" data-vn="res">📊 Les résultats (inventés)</button>' : "") + "</div>";
}
function vnCarte(id) {
  return '<button type="button" class="vn-c" data-vn-pick="' + id + '" aria-label="' + esc(vnNom(id)) + '"><img src="' + vnImg(id) + '" alt="" width="360" height="450" decoding="async">' +
    '<span class="vn-cn"><i aria-hidden="true">' + vnIco(id) + "</i>" + esc(vnNom(id)) + "<small>" + esc(vnCase(id)) + "</small></span></button>";
}
function vnHtmlDuel() {
  const T = VNV.T, d = awDuel(T), n = T.duels.length + 1;
  return '<div class="aw-duel-t" tabindex="-1" data-vn-focus aria-label="Duel ' + n + " sur " + VN_NDUELS + ' : lequel as-tu préféré ?"><b>🎄 Ton jeu préféré</b><small>duel ' + n + " / " + VN_NDUELS + "</small></div>" +
    '<div class="aw-barre" aria-hidden="true"><i style="width:' + Math.round(100 * (n - 1) / VN_NDUELS) + '%"></i></div>' +
    '<p class="aw-q">Lequel as-tu préféré ? Touche-le.</p><div class="vn-duo">' + vnCarte(d[0]) + '<span class="vn-vs" aria-hidden="true">VS</span>' + vnCarte(d[1]) + "</div>" +
    (VNV.pile.length ? '<button type="button" class="aw-lien" data-vn="annuler">↩︎ Revenir au duel d\'avant</button>' : "");
}
/** 🔁 un duel du repêchage */
function vnHtmlRep() {
  const T = VNV.T, e = awRepEtat(T), d = e.duel, n = VN_NDUELS + e.n, t = VN_NDUELS + e.total, J = id => esc(vnIco(id) + " " + vnNom(id));   // compteur continu : duel 20 / 23
  return '<div class="aw-duel-t" tabindex="-1" data-vn-focus aria-label="' + (e.second ? "Ta 2e place" : "Repêchage") + ", duel " + n + " sur " + t + '"><b>' + (e.second ? "🥈 Ta 2<sup>e</sup> place" : "🔁 Repêchage") + "</b><small>duel " + n + " / " + t + "</small></div>" +
    '<div class="aw-barre vt-rbarre" aria-hidden="true"><i style="width:' + Math.round(100 * (n - 1) / t) + '%"></i></div>' +
    (e.second ? '<p class="vt-rep">🥈 <b>Pour ta 2<sup>e</sup> place</b> : ' + J(e.duel[1]) + " (battu en finale par ton n°1) contre " + J(e.duel[0]) + (e.total > 1 ? " (gagnant du repêchage)" : " (repêché)") + ".</p>"
      : '<p class="vt-rep">Ces jeux n\'ont perdu que contre ton n°1 (👑 ' + esc(vnIco(T.champ) + " " + vnNom(T.champ)) + ") : on les rejoue pour ne pas perdre un jeu que tu aimes.</p>") +
    '<div class="vn-duo">' + vnCarte(d[0]) + '<span class="vn-vs" aria-hidden="true">VS</span>' + vnCarte(d[1]) + "</div>" +
    '<button type="button" class="aw-lien" data-vn="annuler">↩︎ Revenir au duel d\'avant</button>';
}
function vnHtmlChamp() {
  const T = VNV.T, c = T.champ, o = awTopN(T.duels, T.r, 3).filter(x => x.c !== c);
  return '<div class="aw-champ vn-champ"><p class="aw-tag">👑 Ton jeu de Noël préféré</p><img src="' + vnImg(c) + '" alt="" width="360" height="450"><h4>' + esc(vnIco(c) + " " + vnNom(c)) + "</h4><small>" + esc(vnCase(c)) + "</small>" +
    (o.length ? '<p class="vn-fin">' + o.map(x => (VT_MED[x.pl - 1] || x.pl + "e") + " " + esc(vnIco(x.c) + " " + vnNom(x.c))).join("<br>") + "</p>" : "") +
    '<button class="btn acc" type="button" data-vn="envoyer" data-vn-focus>' + (vnSansEnvoi() ? "Terminer (aperçu : rien n'est envoyé)" : "🗳️ Envoyer mon vote") + "</button>" +
    '<button type="button" class="aw-lien" data-vn="annuler">↩︎ Revenir au dernier duel</button></div>';
}
function vnHtmlMerci() {
  const c = VNV.T && VNV.T.champ;
  if (!VNV.apercu && vnComplet()) return '<div class="aw-champ vn-champ"><p class="aw-tag">✅ Tu as voté !</p>' + (c ? '<img src="' + vnImg(c) + '" alt="" width="360" height="450"><h4>' + esc(vnIco(c) + " " + vnNom(c)) + "</h4>" : "") +
    '<p class="info">🏁 Tu étais le dernier : ' + vnNbJoueurs() + " ont voté, le vote est fermé. Les résultats sont arrivés !</p>" +
    '<button class="btn acc" type="button" data-vn="res" data-vn-focus>📊 Voir les résultats</button></div>';
  return '<div class="aw-champ vn-champ"><p class="aw-tag">' + (VNV.apercu ? "Fin de l'aperçu" : "✅ Tu as voté !") + "</p>" + (c ? '<img src="' + vnImg(c) + '" alt="" width="360" height="450"><h4>' + esc(vnIco(c) + " " + vnNom(c)) + "</h4>" : "") +
    '<p class="info">' + (VNV.apercu ? "Aperçu : rien n'a été envoyé." : "Tu peux revoter jusqu'au 31 décembre (le dernier compte). 👀 Après le résultat (pas avant), chacun pourra voir ton top 5.") + " Résultats le 1<sup>er</sup> janvier dans 🎮 Jeux › 📊 Stats.</p>" +
    (VNV.apercu ? '<button class="btn" type="button" data-vn="res">📊 Les résultats (inventés)</button>' : "") + '<button class="btn acc" type="button" data-vn="fermer">Fermer ✓</button></div>';
}

/* ---------- les résultats : % de duels gagnés, et combien de pilotes en ont fait leur préféré (👑) ---------- */
function vnResInventes() {
  const h = s => { let x = 11; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 9973; return x; };
  const l = VN_JEUX.map(j => ({ j, pct: 12 + h(j) % 80, champ: 0 })).sort((a, b) => b.pct - a.pct); l[0].champ = 3; l[1].champ = 1; l[3].champ = 1;
  const ch = {}; (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"]).slice(0, 5).forEach(nom => {   // 🗳️ le vote de chacun, inventé
    const v = awSimuler(VN_JEUX, VN_JEUX.slice().sort((a, b) => h(nom + a) - h(nom + b))); ch[nom] = { d: v.d, r: v.r }; });
  return { participants: 5, jeux: l, invente: true, chacun: ch };
}
/** 🎯 « ses goûts » : le type de jeu qui pèse le plus dans son top 5 (1er : 5 pts … 5e : 1 pt) ; ex aequo : les deux */
function vnGouts(top) {
  const p = {}; top.forEach(x => { const t = VN_TYPE[x.c]; if (t) p[t] = (p[t] || 0) + Math.max(1, 6 - x.pl); });
  const m = Math.max(0, ...Object.values(p)), L = Object.keys(VN_TYPES).filter(t => p[t] === m && m > 0);
  return L.length && L.length < 3 ? L.map(t => VN_TYPES[t]).join(" et ") : L.length ? "un peu de tout" : "";
}
/** 🗳️ (Théo, 14/12/2026) APRÈS le résultat seulement (le serveur n'envoie « chacun » qu'à ce moment-là) : toucher un nom → son top 5 (ses duels + son repêchage) et ses goûts */
function htmlVnChacun(ch, manquent) {
  if (!ch || typeof ch !== "object") return "";
  const noms = Object.keys(ch).filter(n => ch[n] && Array.isArray(ch[n].d) && ch[n].d.length).sort((a, b) => a.localeCompare(b)); if (!noms.length) return "";
  if (noms.indexOf(VN_QUI) < 0) VN_QUI = noms[0];
  return '<section class="vt-chacun vn-chacun" aria-label="Le vote de chacun"><p class="vt-t"><b>🗳️ Le vote de chacun</b> <small>touche un nom</small></p>' + vtNoms(noms, VN_QUI, "vn") +
    noms.map(n => { const top = awTopN(ch[n].d, ch[n].r, 5), g = vnGouts(top);
      return '<div class="vt-son" data-vt-son="' + esc(n) + '"' + (n === VN_QUI ? "" : " hidden") + ">" + '<p class="vt-cat">🎄 Son top 5</p>' + vtVignettes(top.map(x => ({ img: vnImg(x.c), e: vnIco(x.c), nom: vnCourt(x.c), pl: x.pl, eq: x.eq })), true, 3) +
        (g ? '<p class="vt-gout">Ses goûts : <b>' + esc(g) + "</b></p>" : "") + "</div>"; }).join("") +
    vtSans(manquent, noms) + "</section>";
}
function htmlVnRes(r, ch, manquent) {
  if (!r || !r.participants || !Array.isArray(r.jeux) || !r.jeux.length) return '<p class="info">Personne n\'a voté.</p>';
  const MED = ["🥇", "🥈", "🥉"], L = r.jeux.filter(x => VN_JEUX.indexOf(x.j) >= 0);
  return '<p class="info">' + r.participants + " pilote" + (r.participants > 1 ? "s ont" : " a") + " voté." + (r.invente ? " <b>Résultats inventés (aperçu).</b>" : "") + '</p><p class="vn-leg">% = part des duels gagnés · 👑 = préféré d\'un pilote</p>' +
    '<div class="vn-pod">' + L.slice(0, 3).map((x, i) => '<figure class="p' + (i + 1) + '"><img src="' + vnImg(x.j) + '" alt="" loading="lazy" width="360" height="450"><figcaption><b>' + MED[i] + " " + esc(vnIco(x.j) + " " + vnNom(x.j)) + "</b><small>" +
      (x.champ ? "👑 préféré de " + x.champ + " pilote" + (x.champ > 1 ? "s" : "") + " · " : "") + x.pct + " % de duels gagnés</small></figcaption></figure>").join("") + "</div>" +
    (L.length > 3 ? '<h5 class="vn-lt">Tout le classement</h5><ol class="aw-l vn-l" start="4">' + L.slice(3).map(x => "<li><span>" + esc(vnIco(x.j) + " " + vnNom(x.j)) + (x.champ ? " 👑" : "") + '</span><i style="--p:' + x.pct + '%"></i><b>' + x.pct + " %</b></li>").join("") + "</ol>" : "") + (L.some(x => !x.pct) ? '<p class="vn-leg vn-expl">0 % : battu dès son premier duel chez tout le monde. Il peut quand même être dans le top 5 de quelqu\'un, grâce au repêchage.</p>' : "") + htmlVnChacun(ch || r.chacun, manquent);
}
function vnHtmlResOv() {
  const r = VNV.apercu ? vnResInventes() : VNS.srv && VNS.srv.res;
  return (VNV.annonce ? '<p class="aw-tag">📣 Les résultats sont arrivés' + (vnComplet() && vnAuj() <= VN.ferme ? " : " + vnNbJoueurs() + " ont voté" : "") + "</p>" : "") + '<div class="aw-duel-t" tabindex="-1" data-vn-focus><b>📊 Le jeu de Noël préféré</b><small>Noël 2026</small></div>' +
    (VNV.apercu ? '<button type="button" class="aw-lien" data-vn="retour">‹ Retour</button>' : "") +
    (r ? htmlVnRes(r, VNV.apercu ? null : VNS.srv.chacun, VNV.apercu ? null : VNS.srv.manquent) : '<p class="info">' + (vnPhase() === "res" ? "Chargement…" : "Les résultats arrivent le 1<sup>er</sup> janvier.") + "</p>") +
    (VNV.apercu ? "" : '<button class="btn acc vn-ferme" type="button" data-vn="fermer">Fermer ✓</button>');
}
/** 📊 dans 🎮 Jeux › Stats, à partir du 1er janvier 2027 (en haut tout janvier, puis en bas) */
function htmlVoteNoelStats(bas) {
  if (typeof D === "undefined" || !D || vnPhase() !== "res" || (!!bas !== (vnAuj() > VN.statsHaut))) return "";
  const S = VNS.srv; if (!S || !S.res) vnCharger().then(s => { const el = document.getElementById("vn-stats"); if (el && s && s.res) el.innerHTML = vnStatsCorps(s); });
  return '<section class="jx-bloc vn-stats" id="vn-stats" data-jxb="vn-stats">' + (S && S.res ? vnStatsCorps(S) : '<h4>🗳️ Le jeu de Noël préféré</h4><p class="info">Chargement…</p>') + "</section>";
}
/** 📜 (Théo, 10/12/2026 : « les résultats du vote, dans les mois passés, les archives ») : dans 🏆 Classement › 📜 Mois passés, pour toujours, replié */
function htmlVoteNoelArchive() {
  if (typeof D === "undefined" || !D || vnPhase() !== "res") return "";
  const S = VNS.srv;
  if (!S || !S.res) vnCharger().then(s => { const el = document.getElementById("vn-arch"); if (el && s && s.res) el.innerHTML = htmlVnRes(s.res, s.chacun, s.manquent); });
  return '<details class="jx-bloc jx-arch vn-arch-d"><summary class="jx-al"><span class="jx-ri" aria-hidden="true">🗳️</span><span class="jx-rt"><span class="jx-rn">Le jeu de Noël préféré</span><small>le vote : podium et chaque jeu en %</small></span></summary>'
    + '<div class="jx-adet" id="vn-arch">' + (S && S.res ? htmlVnRes(S.res, S.chacun, S.manquent) : '<p class="info">Chargement…</p>') + "</div></details>";
}
function vnStatsCorps(S) { return "<h4>🗳️ Le jeu de Noël préféré <small>vote de Noël 2026" + (S.complet && vnAuj() <= VN.ferme ? " · tout le monde a voté" : "") + "</small></h4>" + htmlVnRes(S.res, S.chacun, S.manquent); }

/* ---------- les gestes ---------- */
function vnClic(ev, ov) {
  const b = ev.target.closest("[data-vn], [data-vn-pick]"); if (!b || !ov.contains(b)) return;
  const a = b.dataset.vn;
  if (b.dataset.vnPick) { const e = VNV.etape; if ((e !== "duel" && e !== "rep") || ov.querySelector(".vn-c.pris")) return;   // un seul choix à la fois (double toucher rapide)
    VNV.pile.push(JSON.stringify(VNV.T)); b.classList.add("pris"); ov.querySelectorAll(".vn-c").forEach(x => { if (x !== b) x.classList.add("perdu"); });
    setTimeout(() => { if (e === "duel") awChoisir(VNV.T, b.dataset.vnPick); else awRepChoisir(VNV.T, b.dataset.vnPick); VNV.etape = vnEtapeDe(VNV.T); if (ov.isConnected) vnRendre(ov); }, ANIM ? 260 : 0); return; }
  if (a === "go") { VNV.T = awTournoi(VN_JEUX); VNV.pile = []; VNV.etape = "duel"; }
  else if (a === "annuler") { const p = VNV.pile.pop(); if (p) { VNV.T = JSON.parse(p); VNV.etape = vnEtapeDe(VNV.T); } }
  else if (a === "res") { VNV.retour = VNV.etape; VNV.etape = "res"; }
  else if (a === "retour") VNV.etape = VNV.retour || "intro";
  else if (a === "envoyer") { vnEnvoyer(ov, b); return; }
  else if (a === "fermer") { ov.querySelector(".rg-x").click(); return; }
  vnRendre(ov);
}
/** l'étape d'après l'état du tournoi : duels, 🔁 repêchage, ou fini */
function vnEtapeDe(T) { return !T.champ ? "duel" : awRepEtat(T).duel ? "rep" : "fin"; }
async function vnEnvoyer(ov, b) {
  if (vnSansEnvoi()) { VNV.etape = "merci"; vnRendre(ov); return; }
  b.disabled = true; b.textContent = "Envoi…";
  const r = await posterAdmin({ action: "voteNoel", op: "voter", d: VNV.T.duels, r: VNV.T.r || [] });
  if (r && r.ok) { if (r.voteNoel) { VNS.srv = r.voteNoel; VNS.t = Date.now(); } try { stock.set("versus.vnVote2026", VNV.T.champ); } catch (e) { } try { if (typeof majRappels === "function") majRappels(); } catch (e) { }
    toast(r.message || "Vote enregistré."); VNV.etape = "merci"; if (ov.isConnected) vnRendre(ov); vnPoser(); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } }
  else { toast((r && r.message) || "Envoi impossible : réessaie."); b.disabled = false; b.textContent = "🗳️ Envoyer mon vote"; }
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-av-rouvrir]")) ouvrirAvent();
  else if (ev.target.closest("[data-vn-ouvrir]")) ouvrirVoteNoel();
  else if (ev.target.closest("[data-vn-res]")) ouvrirVoteNoel({ etape: "res" });
});
/* le bandeau suit l'onglet (comme le calendrier) */
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); vnPoser(); return r; }; }
