/* ---------- 🌀 LE VOTE DE L'AVENT 2027 (Théo, 09/12/2026 : « exactement sur le modèle du vote de Noël 2026 ») ----------
   « 🌀 Le jeu des Failles préféré » : un petit tournoi de duels parmi les 18 jeux de la guerre des Failles (js/29-failles.js, FA_JEUX_CASES : cases 1 → 23,
   la pluie de blocs comprise ; pas les 5 événements cosmiques ni la case 24). Deux images, on touche le jeu préféré, il passe au tour suivant : 17 duels, ~2 min.
   Même moteur que les Awards et le vote de Noël (js/22-awards.js : awTournoi, awDuel, awChoisir) et mêmes habits (classes vn-*, css/versus.css).
   Du 25/12/2027 0 h au 31/12/2027 23 h 59 (heure de Paris, celle du serveur : aventNum ; 5 min de tolérance au serveur) : un bandeau dans 🎮 Jeux › Jouer et une
   pastille sur 🎮 Jeux tant qu'on n'a pas voté ; « ✅ Tu as voté » ensuite. On peut revoter (le dernier compte).
   🔁 + 👀 + ✏️ (Théo, 14 et 25/12/2026) : comme Noël 2026, un petit repêchage après la finale, et le top 5 de chacun visible APRÈS le résultat (jamais avant) ;
   à la fin, on peut ajuster son top 5 à la main (facultatif : js/22-awards.js, t5Html). Le classement général reste le % des duels du tournoi.
   🏁 Si TOUS les joueurs du championnat (liste du Sheet) ont voté avant le 31/12 : vote fermé, résultats annoncés tout de suite, une fois.
   Sinon, le 1/1/2028 : annonce une fois (dans la file du 1er, rang 24 : juste après les 🏆 Awards, rang 23, avant le bilan et la nouvelle saison),
   podium 🥇🥈🥉 + classement en % dans 🎮 Jeux › 📊 Stats (en haut en janvier, en bas ensuite), bandeau des résultats jusqu'au 7/1.
   Avant le 25/12/2027 : rien pour les joueurs ; aperçu admin (Réglages › Admin › Aperçus), qui n'envoie rien.
   ⚠️ Verrou : VA27_JOUEURS = false (et VS_VA27_JOUEURS côté serveur) tant que Théo n'a pas validé sur captures.
   Les noms et icônes sont recopiés ici (js/29-failles.js n'est chargé qu'à la demande) : outils-tests/tvote-avent27.js vérifie qu'ils restent les mêmes que FA_DEFS.
   Images fixes : img/failles/<id>.webp (320 × 200, outils-tests/apercus-failles.js).
   Serveur : action « voteAvent » (op « etat » : lecture ; op « voter »), versus/VoteAvent27.js. Tests : outils-tests/tvote-avent27.js, app_scripts/outils/tester-vote-avent27.js */
let VA27_JOUEURS = true;   // validé par Théo le 09/12 : pour tout le monde (ne s'ouvre que le 25/12/2027)
const VA = { ouvre: 20271225, ferme: 20271231, resultats: 20280101, annonceFin: 20280107, bandeauFin: 20280107, statsHaut: 20280131 };
/** les 18 jeux, dans l'ordre des cases : [id, icône, nom, case] (= FA_DEFS / FA_JEUX_CASES ; = VS_VA27_JEUX au serveur) */
const VA_JEUX_L = [["toile", "🕸️", "La toile entre les mondes", 1], ["portails", "🌀", "Les portails", 2], ["sbire", "🤖", "Le sbire différent", 3], ["mondes", "🌗", "Chacun son monde", 5],
  ["lessive", "🧺", "La lessive des héros", 6], ["detail", "🔎", "Le détail qui cloche", 7], ["compte", "🔢", "Compte les héros", 9], ["reacteurs", "🔋", "Les réacteurs", 10],
  ["surf", "🏄", "Le surf des failles", 11], ["fragments", "💠", "Les fragments du multivers", 13], ["poing", "👊", "Le poing géant", 14], ["dechiree", "🧩", "La photo déchirée", 15],
  ["etoiles", "🌠", "Les étoiles dans le vent", 17], ["gemme", "💎", "Où est la gemme ?", 18], ["sequence", "💡", "La séquence du portail", 19], ["recoud", "🧵", "Recouds la faille", 21],
  ["suisfaille", "⚡", "Suis la faille", 22], ["pluie", "🧱", "La pluie de blocs", 23]];
const VA_JEUX = VA_JEUX_L.map(x => x[0]), VA_NDUELS = VA_JEUX.length - 1;
const VA_J = Object.fromEntries(VA_JEUX_L.map(x => [x[0], { ico: x[1], nom: x[2], n: x[3] }]));
let VAS = { srv: null, charge: false, t: 0 }, VAV = null;   // VAS : ce que dit le serveur ; VAV : le vote en cours

/** visible : l'admin (hors vue joueur), ou tout le monde une fois le verrou ouvert */
function vaVisible() { try { return (adminActif() && !vueJoueur()) || VA27_JOUEURS === true; } catch (e) { return VA27_JOUEURS === true; } }
function vaAuj() { try { return aventNum(); } catch (e) { return aujNum(); } }
function vaComplet() { return !!(VAS.srv && VAS.srv.complet && VAS.srv.res); }
function vaPhase() { const a = vaAuj(); return a < VA.ouvre ? "avant" : a <= VA.ferme && !vaComplet() ? "vote" : "res"; }
function vaNbJoueurs() { const n = (VAS.srv && VAS.srv.joueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0); return n > 1 ? "les " + n + " pilotes" : "tout le monde"; }
function vaNom(id) { return (VA_J[id] || { nom: id }).nom; }
function vaIco(id) { return (VA_J[id] || { ico: "🌀" }).ico; }
function vaImg(id) { return "img/failles/" + id + ".webp"; }
function vaCase(id) { const j = VA_J[id]; return j ? "faille du " + j.n + " déc." : ""; }
function vaSansEnvoi() { return !!(VAV && VAV.apercu) || (typeof simulation === "function" && simulation()); }
function vaMonChoix() {
  const m = VAS.srv && VAS.srv.monVote; if (m && Array.isArray(m.d) && m.d.length) return awTop5Ok(m.t, VA_JEUX) ? m.t[0] : m.d[m.d.length - 1][2];
  try { const v = stock.get("versus.vaVote2027"); return v && VA_JEUX.indexOf(v) >= 0 ? v : ""; } catch (e) { return ""; }
}
/** à faire : le vote est ouvert et je n'ai pas encore voté (pastille de 🎮 Jeux) */
function vaAFaire() { try { return typeof D !== "undefined" && !!D && vaVisible() && vaPhase() === "vote" && !vaMonChoix(); } catch (e) { return false; } }

/* ---------- le serveur ---------- */
async function vaCharger(force) {
  if (VAS.charge || (!force && VAS.srv && Date.now() - VAS.t < 60000) || typeof SOURCE === "undefined" || SOURCE !== "api" || !vaVisible()) return VAS.srv;
  VAS.charge = true;
  try { const r = await posterAdmin({ action: "voteAvent", op: "etat" }); if (r && r.ok && r.visible) { VAS.srv = r; VAS.t = Date.now(); } } catch (e) { /* on réessaiera */ } finally { VAS.charge = false; }
  return VAS.srv;
}

/* ---------- 🌀 le bandeau (🎮 Jeux › Jouer) ---------- */
function vaHtmlBandeau() {
  if (!vaVisible()) return "";
  const ph = vaPhase(), a = vaAuj();
  if (ph === "vote") { const c = vaMonChoix();
    return c ? '<button type="button" class="vn-band va-band fait" data-va-ouvrir><span class="vn-bi" aria-hidden="true">✅</span><span class="vn-bt"><b>Tu as voté pour ton jeu des Failles préféré</b><small>' + esc(vaIco(c) + " " + vaNom(c)) + " · tu peux changer jusqu'au 31/12</small></span><span class=\"rp-f\" aria-hidden=\"true\">›</span></button>"
      : '<button type="button" class="vn-band va-band" data-va-ouvrir><span class="vn-bi" aria-hidden="true">🌀</span><span class="vn-bt"><b>Vote pour ton jeu des Failles préféré</b><small>' + VA_NDUELS + " duels, 2 minutes · jusqu'au 31/12</small></span><span class=\"rp-f\" aria-hidden=\"true\">›</span></button>"; }
  if (ph === "res" && a <= VA.bandeauFin && VAS.srv && VAS.srv.res) { const g = VAS.srv.res.jeux && VAS.srv.res.jeux[0];
    return '<button type="button" class="vn-band va-band fait" data-va-res><span class="vn-bi" aria-hidden="true">🌀</span><span class="vn-bt"><b>Le jeu des Failles préféré : les résultats</b><small>' + (g ? "🥇 " + esc(vaIco(g.j) + " " + vaNom(g.j)) + " · tout le classement" : "le podium et le classement en %") + '</small></span><span class="rp-f" aria-hidden="true">›</span></button>'; }
  return "";
}
function vaPoser() {
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    let el = v.querySelector(":scope > .va-zone");
    const ph = vaPhase();
    if (typeof D === "undefined" || !D || !vaVisible() || ph === "avant" || (ph === "res" && vaAuj() > VA.bandeauFin)) { if (el) el.remove(); return; }
    const pose = h => { if (!h) { if (el) el.remove(); el = null; return; }
      if (!el) { el = document.createElement("div"); el.className = "va-zone"; }
      const ap = v.querySelector(":scope > .aw-zone") || v.querySelector(":scope > .vn-zone") || v.querySelector(":scope > .av-bloc"); if (ap) { if (ap.nextElementSibling !== el) ap.after(el); } else if (!el.isConnected) v.prepend(el);
      if (el._h !== h) { el.innerHTML = h; el._h = h; } };
    pose(vaHtmlBandeau());
    vaCharger().then(() => { if (!v.isConnected) return; el = v.querySelector(":scope > .va-zone"); pose(vaHtmlBandeau()); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } if (vaPhase() === "res") vaAnnonceUneFois(); });
  } catch (e) { /* jamais bloquant */ }
}
/** 📣 les résultats, une fois : dès que tout le monde a voté (décembre), sinon le 1/1/2028 dans la file du 1er (rang 24 : après les 🏆 Awards), jusqu'au 7/1 */
let VA_ESSAIS = 0;
const VA_AUTRES = ".revel, .tuto, .regles, .av-ov, .av-case, .fa-ov, .fa-case, .vn-ov, .aw-ov, .nvs, .mj-rev, .mj-ov, .sem-ov, .ba, .ere-voile, .enq-ov, .af3d, .gp-plein";
function vaAnnonceUneFois() {
  const k = "versus.vaRes2027";
  if (!vaVisible() || vaPhase() !== "res" || vaAuj() > VA.annonceFin || stock.get(k) || document.querySelector(".va-ov") || !(VAS.srv && VAS.srv.res && VAS.srv.res.participants)) return;
  if (vaAuj() >= VA.resultats && typeof f1Actif === "function" && f1Actif()) { f1Inscrire("vote-avent-2027", 24, () => { if (stock.get(k) || document.querySelector(".va-ov")) return false; stock.set(k, "1"); ouvrirVoteAvent({ etape: "res", annonce: true }); }); return; }
  if (typeof f1Apres === "function" && f1Apres(vaAnnonceUneFois)) return;
  if (document.querySelector(VA_AUTRES)) { if (VA_ESSAIS++ < 600) setTimeout(vaAnnonceUneFois, 3000); return; }   // une autre fenêtre (les Failles, les Awards…) : on attend qu'elle se ferme
  stock.set(k, "1"); ouvrirVoteAvent({ etape: "res", annonce: true });
}

/* ---------- l'écran ---------- */
/** o.apercu : aperçu admin (rien n'est envoyé) ; o.etape : « res » ; o.annonce : ouvert par l'annonce des résultats */
function ouvrirVoteAvent(o) {
  o = o || {}; document.querySelectorAll(".va-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
  if (!VAV || VAV.apercu !== !!o.apercu) VAV = { apercu: !!o.apercu, etape: "intro", T: null, pile: [] };
  VAV.etape = o.etape || (VAV.etape === "top" ? "fin" : VAV.etape === "fin" || VAV.etape === "merci" || VAV.etape === "res" ? "intro" : VAV.etape);
  if (!o.etape && !VAV.apercu && vaPhase() === "res") VAV.etape = "res";
  if (!VAV.apercu && VAV.etape === "intro" && vaPhase() === "vote") { const v = voteReprendre("va2027"); if (v && v.T && Array.isArray(v.T.duels) && Array.isArray(v.pile)) { VAV.T = v.T; VAV.pile = v.pile; VAV.etape = vaEtapeDe(v.T); } }
  VAV.annonce = !!o.annonce;
  const ov = document.createElement("div"); ov.className = "regles va-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Le jeu des Failles préféré");
  ov.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🌀 Le jeu des Failles préféré' + (VAV.apercu ? ' <small class="aw-ap">aperçu</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps aw-corps va-corps"></div></div>';
  document.body.appendChild(ov);
  const clavier = ev => { if (ev.key === "Escape" && !voteRetour(ov)) fermer(); };
  const fermer = () => { ov.remove(); document.removeEventListener("keydown", clavier); try { vaPoser(); } catch (e) { } }; ov._fermer = fermer;
  document.addEventListener("keydown", clavier);
  ov.querySelector(".rg-x").addEventListener("click", fermer); ov.addEventListener("click", ev => { if (ev.target === ov && !ov._plein) fermer(); });
  ov.addEventListener("click", ev => vaClic(ev, ov));
  vaRendre(ov);
  if (!VAV.apercu) vaCharger(true).then(() => { if (ov.isConnected && (VAV.etape === "intro" || VAV.etape === "res")) vaRendre(ov); });
}
function vaRendre(ov) {
  const c = ov.querySelector(".va-corps"), e = VAV.etape;
  c.innerHTML = e === "intro" ? vaHtmlIntro() : e === "duel" ? vaHtmlDuel() : e === "rep" ? vaHtmlRep() : e === "top" ? t5Html(VAV.ed, VA_T5) : e === "fin" ? vaHtmlChamp() : e === "merci" ? vaHtmlMerci() : e === "res" ? vaHtmlResOv() : "";
  c.scrollTop = 0;
  const cours = /^(duel|rep|top|fin)$/.test(e), nb = cours ? VAV.T.duels.length : 0;
  votePlein(ov, cours ? { t: e === "duel" ? "Duel " + (nb + 1) + " sur " + VA_NDUELS : e === "rep" ? "Presque fini" : "Dernière étape", p: e === "duel" ? 85 * nb / VA_NDUELS : e === "rep" ? 88 : 95 } : null, VAV.apercu);
  if (!VAV.apercu) { if (cours && e !== "top") voteGarder("va2027", { T: VAV.T, pile: VAV.pile }); else if (e === "merci") voteGarder("va2027", null); }
  if (e === "res" && !VAV.apercu && VAS.srv && VAS.srv.res) try { stock.set("versus.vaRes2027", "1"); } catch (x) { }   // vus : pas d'autre annonce
  if (e === "duel") { const T = VAV.T; [T.tour[T.i + 2], T.tour[T.i + 3]].filter(Boolean).forEach(x => { const i = new Image(); i.src = vaImg(x); }); }
  if (e === "rep" && !VAV.T.r) awRepListe(VAV.T.duels).forEach(x => { const i = new Image(); i.src = vaImg(x); });
  const f = c.querySelector("[data-va-focus]"); if (f) try { f.focus({ preventScroll: true }); } catch (x) { /* rien */ }
}
function vaHtmlIntro() {
  const S = VAS.srv, choix = VAV.apercu ? "" : vaMonChoix(), clos = !VAV.apercu && vaPhase() !== "vote";
  return '<div class="aw-intro vn-intro"><p class="aw-tag">🌀 La guerre des Failles · Avent 2027</p><h4>Quel jeu des Failles as-tu préféré ?</h4>' +
    '<p class="vn-icos" aria-hidden="true">' + VA_JEUX.map(vaIco).join(" ") + "</p>" +
    '<ol class="aw-etapes"><li><span aria-hidden="true">⚔️</span><b>Deux jeux à la fois</b><small>touche celui que tu as préféré : il passe au tour suivant</small></li>' +
    '<li><span aria-hidden="true">👑</span><b>' + VA_JEUX.length + " jeux, " + VA_NDUELS + " duels + jusqu'à " + awRepMax(VA_NDUELS) + " de 🔁 repêchage</b><small>environ 2 minutes, jusqu'à ton préféré</small></li>" +
    '<li><span aria-hidden="true">✏️</span><b>Ton top 5, si tu veux</b><small>déjà rempli par tes duels ; tu peux le changer à la main</small></li></ol>' +
    '<p class="info">👀 Après le résultat (pas avant), chacun pourra voir ton top 5. ' + (VAV.apercu ? "Aperçu admin : rien n'est envoyé." : "Tu peux revoter jusqu'au 31 décembre (le dernier vote compte). Résultats le 1<sup>er</sup> janvier dans 🎮 Jeux › 📊 Stats, ou dès que " + vaNbJoueurs() + " ont voté (le vote se ferme alors).") +
    "</p>" + (!VAV.apercu && S && S.joueurs ? '<p class="ph-compte">🗳️ <b>' + (typeof phQui === "function" ? phQui(S.participants || 0, S.joueurs, PH_QUI.vote) : (S.participants || 0) + " sur " + S.joueurs) + "</b></p>" + (typeof phManque === "function" ? phManque(S.manquent, "Pas encore voté") : "") : "") +   // 14/12/2026 (Théo) : le compteur et les noms qui manquent
    (choix ? '<p class="aw-ok">✅ Tu as voté · ton préféré : <b>' + esc(vaIco(choix) + " " + vaNom(choix)) + "</b></p>" : "") +
    (clos ? '<p class="info">Le vote est clos.</p>' : '<button class="btn acc aw-go" type="button" data-va="go" data-va-focus>' + (choix ? "Revoter" : "C'est parti") + " ▸</button>") +
    (VAV.apercu ? '<button class="btn aw-gal" type="button" data-va="res">📊 Les résultats (inventés)</button>' : "") + "</div>";
}
function vaCarte(id) {
  return '<button type="button" class="vn-c va-c" data-va-pick="' + id + '" aria-label="' + esc(vaNom(id)) + '"><img src="' + vaImg(id) + '" alt="" width="320" height="200" decoding="async">' +
    '<span class="vn-cn"><i aria-hidden="true">' + vaIco(id) + "</i>" + esc(vaNom(id)) + "<small>" + esc(vaCase(id)) + "</small></span></button>";
}
function vaHtmlDuel() {
  const T = VAV.T, d = awDuel(T), n = T.duels.length + 1;
  return '<div class="aw-duel-t" tabindex="-1" data-va-focus aria-label="Duel ' + n + " sur " + VA_NDUELS + ' : lequel as-tu préféré ?"><b>🌀 Ton jeu préféré</b><small>duel ' + n + " / " + VA_NDUELS + "</small></div>" +
    '<div class="aw-barre" aria-hidden="true"><i style="width:' + Math.round(100 * (n - 1) / VA_NDUELS) + '%"></i></div>' +
    '<p class="aw-q">Lequel as-tu préféré ? Touche-le.</p><div class="vn-duo va-duo">' + vaCarte(d[0]) + '<span class="vn-vs" aria-hidden="true">VS</span>' + vaCarte(d[1]) + "</div>" +
    '<button type="button" class="aw-lien" data-va="annuler">↩︎ ' + (VAV.pile.length ? "Revenir au duel d'avant" : "Revenir en arrière") + "</button>";
}
/** 🔁 un duel du repêchage (comme le vote de Noël 2026) */
function vaHtmlRep() {
  const T = VAV.T, e = awRepEtat(T), d = e.duel, n = VA_NDUELS + e.n, t = VA_NDUELS + e.total, J = id => esc(vaIco(id) + " " + vaNom(id));
  return '<div class="aw-duel-t" tabindex="-1" data-va-focus aria-label="' + (e.second ? "Ta 2e place" : "Repêchage") + ", duel " + n + " sur " + t + '"><b>' + (e.second ? "🥈 Ta 2<sup>e</sup> place" : "🔁 Repêchage") + "</b><small>duel " + n + " / " + t + "</small></div>" +
    '<div class="aw-barre vt-rbarre" aria-hidden="true"><i style="width:' + Math.round(100 * (n - 1) / t) + '%"></i></div>' +
    (e.second ? '<p class="vt-rep">🥈 <b>Pour ta 2<sup>e</sup> place</b> : ' + J(d[1]) + " (battu en finale par ton n°1) contre " + J(d[0]) + (e.total > 1 ? " (gagnant du repêchage)" : " (repêché)") + ".</p>"
      : '<p class="vt-rep">Ces jeux n\'ont perdu que contre ton n°1 (👑 ' + J(T.champ) + ") : on les rejoue pour ne pas perdre un jeu que tu aimes.</p>") +
    '<div class="vn-duo va-duo">' + vaCarte(d[0]) + '<span class="vn-vs" aria-hidden="true">VS</span>' + vaCarte(d[1]) + "</div>" +
    '<button type="button" class="aw-lien" data-va="annuler">↩︎ Revenir au duel d\'avant</button>';
}
const VA_T5 = { liste: VA_JEUX, nom: id => vaIco(id) + " " + vaNom(id), img: vaImg, cle: "va", titre: "Ton top 5 des jeux des Failles" };
/** l'étape d'après l'état du tournoi : duels, 🔁 repêchage, ou fini */
function vaEtapeDe(T) { return !T.champ ? "duel" : awRepEtat(T).duel ? "rep" : "fin"; }
function vaHtmlChamp() {
  const T = VAV.T, c = awTop5(T)[0];
  return '<div class="aw-champ vn-champ va-champ"><p class="aw-tag">👑 Ton jeu des Failles préféré</p><img src="' + vaImg(c) + '" alt="" width="320" height="200"><h4>' + esc(vaIco(c) + " " + vaNom(c)) + "</h4><small>" + esc(vaCase(c)) + "</small>" +
    t5HtmlFin(T, VA_T5.nom, "va") +
    voteSuite("Les duels : c'est fait.", "Il reste à envoyer ton vote.", "va", "envoyer", vaSansEnvoi() ? "Terminer (aperçu : rien n'est envoyé)" : "🌀 Envoyer mon vote") + "</div>";
}
function vaHtmlMerci() {
  const c = VAV.T && VAV.T.champ && awTop5(VAV.T)[0], img = c ? '<img src="' + vaImg(c) + '" alt="" width="320" height="200"><h4>' + esc(vaIco(c) + " " + vaNom(c)) + "</h4>" : "";
  if (!VAV.apercu && vaComplet()) return '<div class="aw-champ vn-champ va-champ"><p class="aw-tag">✅ Tu as voté !</p>' + img +
    '<p class="info">🏁 Tu étais le dernier : ' + vaNbJoueurs() + " ont voté, le vote est fermé. Les résultats sont arrivés !</p>" +
    '<button class="btn acc" type="button" data-va="res" data-va-focus>📊 Voir les résultats</button></div>';
  return '<div class="aw-champ vn-champ va-champ"><p class="aw-tag">' + (VAV.apercu ? "Fin de l'aperçu" : "✅ Tu as voté !") + "</p>" + img +
    '<p class="info">' + (VAV.apercu ? "Aperçu : rien n'a été envoyé." : "Tu peux revoter jusqu'au 31 décembre (le dernier compte). 👀 Après le résultat (pas avant), chacun pourra voir ton top 5.") + " Résultats le 1<sup>er</sup> janvier dans 🎮 Jeux › 📊 Stats.</p>" +
    (VAV.apercu ? '<button class="btn" type="button" data-va="res">📊 Les résultats (inventés)</button>' : "") + '<button class="btn acc" type="button" data-va="fermer" data-va-focus>Fermer ✓</button></div>';
}

/* ---------- les résultats ---------- */
function vaResInventes() {
  const h = s => { let x = 13; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 9973; return x; };
  const l = VA_JEUX.map(j => ({ j, pct: 12 + h(j) % 80, champ: 0 })).sort((a, b) => b.pct - a.pct); l[0].champ = 3; l[1].champ = 1; l[2].champ = 1;
  const ch = {}; (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"]).slice(0, 5).forEach((nom, k) => {   // 🗳️ le vote de chacun, inventé
    const g = VA_JEUX.slice().sort((a, b) => h(nom + a) - h(nom + b)), v = awSimuler(VA_JEUX, g); ch[nom] = { d: v.d, r: v.r, t: k % 2 ? null : g.slice(0, 5) }; });
  return { participants: 5, jeux: l, invente: true, chacun: ch };
}
/** 🗳️ APRÈS le résultat seulement (le serveur n'envoie « chacun » qu'à ce moment-là) : toucher un nom → son top 5 (à la main, sinon ses duels) */
function htmlVaChacun(ch, manquent) {
  if (!ch || typeof ch !== "object") return "";
  const noms = Object.keys(ch).filter(n => ch[n] && Array.isArray(ch[n].d) && ch[n].d.length).sort((a, b) => a.localeCompare(b)); if (!noms.length) return "";
  if (noms.indexOf(VA_QUI) < 0) VA_QUI = noms[0];
  return '<section class="vt-chacun va-chacun" aria-label="Le vote de chacun"><p class="vt-t"><b>🗳️ Le vote de chacun</b> <small>touche un nom</small></p>' + vtNoms(noms, VA_QUI, "va") +
    noms.map(n => '<div class="vt-son" data-vt-son="' + esc(n) + '"' + (n === VA_QUI ? "" : " hidden") + '><p class="vt-cat">🌀 Son top 5' + (awTop5Ok(ch[n].t, VA_JEUX) ? " <small>✏️ ajusté à la main</small>" : "") + "</p>" +
      vtVignettes(awTopDe(ch[n].d, ch[n].r, ch[n].t, 5, VA_JEUX).map(x => ({ img: vaImg(x.c), e: vaIco(x.c), nom: vaNom(x.c), pl: x.pl, eq: x.eq })), false, 3) + "</div>").join("") + vtSans(manquent, noms) + "</section>";
}
function htmlVaRes(r, ch, manquent) {
  if (!r || !r.participants || !Array.isArray(r.jeux) || !r.jeux.length) return '<p class="info">Personne n\'a voté.</p>';
  const MED = ["🥇", "🥈", "🥉"], L = r.jeux.filter(x => VA_JEUX.indexOf(x.j) >= 0);
  return '<p class="info">' + r.participants + " pilote" + (r.participants > 1 ? "s ont" : " a") + " voté ; chacun a fait " + VA_NDUELS + " duels. 👑 = le préféré d'un pilote." + (r.invente ? " <b>Résultats inventés (aperçu).</b>" : "") + "</p>" +
    '<div class="vn-pod va-pod">' + L.slice(0, 3).map((x, i) => '<figure class="p' + (i + 1) + '"><img src="' + vaImg(x.j) + '" alt="" loading="lazy" width="320" height="200"><figcaption><b>' + MED[i] + " " + esc(vaIco(x.j) + " " + vaNom(x.j)) + "</b><small>" +
      (x.champ ? "👑 préféré de " + x.champ + " pilote" + (x.champ > 1 ? "s" : "") + " · " : "") + x.pct + " % de duels gagnés</small></figcaption></figure>").join("") + "</div>" +
    (L.length > 3 ? '<h5 class="vn-lt">Tout le classement</h5><ol class="aw-l vn-l" start="4">' + L.slice(3).map(x => "<li><span>" + esc(vaIco(x.j) + " " + vaNom(x.j)) + (x.champ ? " 👑" : "") + '</span><i style="--p:' + x.pct + '%"></i><b>' + x.pct + " %</b></li>").join("") + "</ol>" : "") + htmlVaChacun(ch || r.chacun, manquent);
}
function vaHtmlResOv() {
  const r = VAV.apercu ? vaResInventes() : VAS.srv && VAS.srv.res;
  return (VAV.annonce ? '<p class="aw-tag">📣 Les résultats sont arrivés' + (vaComplet() && vaAuj() <= VA.ferme ? " : " + vaNbJoueurs() + " ont voté" : "") + "</p>" : "") + '<div class="aw-duel-t" tabindex="-1" data-va-focus><b>📊 Le jeu des Failles préféré</b><small>Avent 2027</small></div>' +
    (VAV.apercu ? '<button type="button" class="aw-lien" data-va="retour">‹ Retour</button>' : "") +
    (r ? htmlVaRes(r, VAV.apercu ? null : VAS.srv.chacun, VAV.apercu ? null : VAS.srv.manquent) : '<p class="info">' + (vaPhase() === "res" ? "Chargement…" : "Les résultats arrivent le 1<sup>er</sup> janvier.") + "</p>") +
    (VAV.apercu ? "" : '<button class="btn acc vn-ferme" type="button" data-va="fermer">Fermer ✓</button>');
}
/** 📊 dans 🎮 Jeux › Stats, à partir du 1er janvier 2028 (ou dès que tout le monde a voté) : en haut tout janvier, puis en bas */
function htmlVoteAventStats(bas) {
  if (typeof D === "undefined" || !D || !vaVisible() || vaPhase() !== "res" || (!!bas !== (vaAuj() > VA.statsHaut))) return "";
  const S = VAS.srv; if (!S || !S.res) vaCharger().then(s => { const el = document.getElementById("va-stats"); if (el && s && s.res) el.innerHTML = vaStatsCorps(s); });
  return '<section class="jx-bloc vn-stats va-stats" id="va-stats" data-jxb="va-stats">' + (S && S.res ? vaStatsCorps(S) : '<h4>🌀 Le jeu des Failles préféré</h4><p class="info">Chargement…</p>') + "</section>";
}
function vaStatsCorps(S) { return "<h4>🌀 Le jeu des Failles préféré <small>vote de l'Avent 2027" + (S.complet && vaAuj() <= VA.ferme ? " · tout le monde a voté" : "") + "</small></h4>" + htmlVaRes(S.res, S.chacun, S.manquent); }

/* ---------- les gestes ---------- */
function vaClic(ev, ov) {
  if (VAV.etape === "top" && t5Clic(ev, ov.querySelector(".va-corps"), VAV.ed, VA_T5)) return;   // ✏️ le top 5 à la main
  const b = ev.target.closest("[data-va], [data-va-pick]"); if (!b || !ov.contains(b)) return;
  const a = b.dataset.va;
  if (b.dataset.vaPick) { const e = VAV.etape; if ((e !== "duel" && e !== "rep") || ov.querySelector(".vn-c.pris")) return;   // un seul choix à la fois (double toucher rapide)
    VAV.pile.push(JSON.stringify(VAV.T)); b.classList.add("pris"); ov.querySelectorAll(".vn-c").forEach(x => { if (x !== b) x.classList.add("perdu"); });
    setTimeout(() => { if (e === "duel") awChoisir(VAV.T, b.dataset.vaPick); else awRepChoisir(VAV.T, b.dataset.vaPick); VAV.etape = vaEtapeDe(VAV.T); if (ov.isConnected) vaRendre(ov); }, ANIM ? 260 : 0); return; }
  if (a === "go") { VAV.T = awTournoi(VA_JEUX); VAV.pile = []; VAV.etape = "duel"; }
  else if (a === "annuler") { const p = VAV.pile.pop(); if (p) { VAV.T = JSON.parse(p); VAV.etape = vaEtapeDe(VAV.T); } else { VAV.etape = "intro"; voteGarder("va2027", null); } }
  else if (a === "top5") { VAV.ed = awTop5(VAV.T).slice(); VAV.etape = "top"; }
  else if (a === "top5ok") { if (!awTop5Ok(VAV.ed, VA_JEUX)) return; VAV.T.t = VAV.ed.slice(); VAV.etape = "fin"; }
  else if (a === "top5non") { delete VAV.T.t; VAV.etape = "fin"; }
  else if (a === "res") { VAV.retour = VAV.etape; VAV.etape = "res"; }
  else if (a === "retour") VAV.etape = VAV.retour || "intro";
  else if (a === "envoyer") { vaEnvoyer(ov, b); return; }
  else if (a === "fermer") { ov.querySelector(".rg-x").click(); return; }
  vaRendre(ov);
}
async function vaEnvoyer(ov, b) {
  if (vaSansEnvoi()) { VAV.etape = "merci"; vaRendre(ov); return; }
  b.disabled = true; b.textContent = "Envoi…";
  const r = await posterAdmin({ action: "voteAvent", op: "voter", d: VAV.T.duels, r: VAV.T.r || [], t: VAV.T.t || null });
  if (r && r.ok) { if (r.voteAvent) { VAS.srv = r.voteAvent; VAS.t = Date.now(); } try { stock.set("versus.vaVote2027", awTop5(VAV.T)[0]); if (vaComplet()) stock.set("versus.vaRes2027", "1"); } catch (e) { }   // 🏁 le dernier votant voit les résultats tout de suite : pas d'autre annonce
    toast(r.message || "Vote enregistré."); VAV.etape = "merci"; if (ov.isConnected) vaRendre(ov); vaPoser(); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } }
  else { toast((r && r.message) || "Envoi impossible : réessaie."); b.disabled = false; b.textContent = "🌀 Envoyer mon vote"; }
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-va-ouvrir]")) ouvrirVoteAvent();
  else if (ev.target.closest("[data-va-res]")) ouvrirVoteAvent({ etape: "res" });
});
/* le bandeau suit l'onglet (comme le vote de Noël et les Awards) */
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); vaPoser(); return r; }; }
