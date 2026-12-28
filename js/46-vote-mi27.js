/* ---------- 🗳️ LE VOTE DE MI-SAISON 2027 (Théo, 26/12/2026) ----------
   Du 15/06/2027 0 h au 30/06/2027 23 h 59 (heure de Paris, celle du serveur : aventNum), seulement avec ce qui est déjà sorti de janvier à juin. Chaque partie peut se passer.
   🗺️ Pas de cartes ici : elles se jugent une seule fois, aux Awards de décembre (Théo, 26/12/2026 : « garder les cartes pour décembre, ça évite d'avoir trop de votes »).
   1 · 🎮 LE JEU PRÉFÉRÉ : les 6 grands et les 6 petits jeux ensemble (11 duels, 🔁 repêchage, ✏️ top 5 facultatif), moteur des Awards (js/22-awards.js).
   2 · 📅 LES 4 RENDEZ-VOUS DE CHAQUE MOIS (fouille, enquête, photo, orientation), hors duels (« c'est les mêmes chaque mois ») : un classement de 1 à 4,
       et pour chacun, facultatif : chaque mois / moins souvent / à changer.
   On peut revoter (le dernier compte). 🏁 Tout le monde a voté : vote fermé, résultats tout de suite ; sinon le 1/07/2027 (annonce une fois, jusqu'au 7/07). Le vote de chacun est visible APRÈS le résultat seulement.
   Avant le 15/06/2027 : rien pour un joueur (ni bandeau, ni appel au serveur) ; aperçu admin (Réglages › Admin › Aperçus), qui n'envoie rien.
   Les petits jeux sont lus dans le calendrier (SEM_JEUX) : un jeu remplacé d'ici là suit tout seul, ici comme au serveur (versus/VoteMi27.js, action « voteMi »).
   🍂 ÉDITION 2 (Théo, 26/12/2026 : « le deuxième vote des jeux, du 15 au 30 novembre, ça me paraît bien ») : la même chose pour les 10 jeux de juillet à novembre, du 15 au 30/11/2027, résultats le 1/12
   (ou dès que tout le monde a voté). Elle remplace « le grand jeu de l'année » des Awards : en décembre, il reste les cartes et les 🌀 Failles. VM_ED : les dates et les mots de chaque édition, et son état (srv).
   Tests : outils-tests/tvote-mi27.js, app_scripts/outils/tester-vote-mi27.js */
const VM_ED = {
  1: { ed: 1, ouvre: 20270615, ferme: 20270630, resultats: 20270701, bandeauFin: 20270707, statsHaut: 20270731, statsFin: 20271231, de: 202701, a: 202706, cleVote: "versus.vmVote2027", cleRes: "versus.vmRes2027", file: "vote-mi-2027",
    nom: "Le vote de mi-saison", mois: "janvier → juin 2027", dea: "de janvier à juin", ferm: "30/06", fermL: "30 juin", res: "1<sup>er</sup> juillet", fait: "Tu as voté à la mi-saison", intro: "La mi-saison : qu'est-ce que tu as préféré ?", suite: "Et pour la suite de l'année ?", srv: null, t: 0 },
  2: { ed: 2, ouvre: 20271115, ferme: 20271130, resultats: 20271201, bandeauFin: 20271207, statsHaut: 20271231, statsFin: 20280131, de: 202707, a: 202711, cleVote: "versus.vmVote2027b", cleRes: "versus.vmRes2027b", file: "vote-mi-2027b",
    nom: "Le 2e vote des jeux", mois: "juillet → novembre 2027", dea: "de juillet à novembre", ferm: "30/11", fermL: "30 novembre", res: "1<sup>er</sup> décembre", fait: "Tu as voté pour les jeux", intro: "Depuis juillet : qu'est-ce que tu as préféré ?", suite: "Et pour 2028 ?", srv: null, t: 0 }
};
const VM_RDV = { fouille: ["🗝️", "La fouille", "l'objet caché dans la carte 3D"], enquete: ["🔎", "L'enquête", "les questions du mois"], photo: ["📸", "Le concours photo", "la photo mystère à retrouver"], orientation: ["🧭", "La course d'orientation", "les balises et l'arrivée"] };
const VM_RY = { mois: "🔁 Chaque mois", moins: "🗓️ Moins souvent", change: "🔧 À changer" };
let VMV = null, VM_ESSAIS = 0;   // E.srv : ce que dit le serveur ; VMV : le vote en cours (VMV.E : son édition)

function vmJeux(E) { E = E || VMV.E; const l = []; for (let m = E.de; m <= E.a; m++) l.push(String(m), SEM_JEUX[m]); return l; }   // = vsVm27Jeux_ (serveur)
function vmGros(k) { return /^\d{6}$/.test(k); }
function vmNomJeu(k) { return vmGros(k) ? awNomJeu(k) : ((PJ_CAT[k] || {}).ico || "🎲") + " " + ((PJ_CAT[k] || {}).nom || k); }
function vmImgJeu(k) { return vmGros(k) ? awImgJeu(k) : "img/pj/" + k + ".webp"; }
function vmSousJeu(k) { const m = vmGros(k) ? Number(k) : Number(Object.keys(SEM_JEUX).find(x => SEM_JEUX[x] === k)); return (vmGros(k) ? "grand jeu · " : "petit jeu · ") + AW_MOIS_LONG[m % 100 - 1]; }
function vmImgRdv(k) { return k === "fouille" ? awImg("suzuka", "3d") : "img/noel/" + k + ".webp"; }
function vmNomRdv(k) { const r = VM_RDV[k] || ["📅", k]; return r[0] + " " + r[1]; }

function vmAuj() { try { return aventNum(); } catch (e) { return aujNum(); } }
/** l'édition du moment : celle de juin, puis celle de novembre dès son ouverture */
function vmEd() { return VM_ED[vmAuj() >= VM_ED[2].ouvre ? 2 : 1]; }
function vmComplet(E) { return !!(E.srv && E.srv.complet && E.srv.res); }
/** « avant » (pas encore ouvert), « vote », « res » */
function vmPhase(E) { const a = vmAuj(); return a < E.ouvre ? "avant" : a <= E.ferme && !vmComplet(E) ? "vote" : "res"; }
function vmAVote(E) { if (E.srv && E.srv.monVote) return true; try { return !!stock.get(E.cleVote); } catch (e) { return false; } }
/** à faire : le vote est ouvert et je n'ai pas encore voté (pastille de 🎮 Jeux) */
function vmAFaire() { try { return typeof D !== "undefined" && !!D && vmPhase(vmEd()) === "vote" && !vmAVote(vmEd()); } catch (e) { return false; } }
function vmNbJoueurs(E) { const n = (E.srv && E.srv.joueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0); return n > 1 ? "les " + n + " pilotes" : "tout le monde"; }
function vmSansEnvoi() { return !!(VMV && VMV.apercu) || (typeof simulation === "function" && simulation()); }

/* ---------- le serveur ---------- */
async function vmCharger(E, force) {
  if (E.charge || (!force && E.srv && Date.now() - E.t < 60000) || typeof SOURCE === "undefined" || SOURCE !== "api") return E.srv;
  E.charge = true;
  try { const r = await posterAdmin({ action: "voteMi", op: "etat", ed: E.ed }); if (r && r.ok && r.visible && (r.ed || 1) === E.ed) { E.srv = r; E.t = Date.now(); } } catch (e) { /* on réessaiera */ } finally { E.charge = false; }
  return E.srv;
}

/* ---------- le bandeau (🎮 Jeux › Jouer) et l'annonce des résultats ---------- */
function vmHtmlBandeau(E) {
  const ph = vmPhase(E), B = (fait, att, ico, b, s) => '<button type="button" class="vn-band vm-band' + (fait ? " fait" : "") + '" ' + att + '><span class="vn-bi" aria-hidden="true">' + ico + '</span><span class="vn-bt"><b>' + b + "</b><small>" + s + '</small></span><span class="rp-f" aria-hidden="true">›</span></button>';
  if (ph === "vote") return vmAVote(E) ? B(true, "data-vm-ouvrir", "✅", E.fait, "tu peux changer jusqu'au " + E.ferm) : B(false, "data-vm-ouvrir", "🗳️", E.nom, "tes jeux préférés " + E.dea + " · 3 min · jusqu'au " + E.ferm);
  if (ph === "res" && vmAuj() <= E.bandeauFin && E.srv && E.srv.res) { const c = E.srv.res.c.l[0]; return B(true, "data-vm-res", "🗳️", E.nom + " : les résultats", (c ? "🥇 " + esc(vmNomJeu(c.c)) + " · " : "") + "tout le palmarès"); }
  return "";
}
function vmPoser() {
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    let el = v.querySelector(":scope > .vm-zone"); const E = vmEd(), ph = vmPhase(E);
    if (typeof D === "undefined" || !D || ph === "avant" || vmAuj() > E.bandeauFin) { if (el) el.remove(); return; }
    const pose = h => { if (!h) { if (el) el.remove(); el = null; return; }
      if (!el) { el = document.createElement("div"); el.className = "va-zone vm-zone"; }
      const ap = v.querySelector(":scope > .av-bloc"); if (ap) { if (ap.nextElementSibling !== el) ap.after(el); } else if (!el.isConnected) v.prepend(el);
      if (el._h !== h) { el.innerHTML = h; el._h = h; } };
    pose(vmHtmlBandeau(E));
    vmCharger(E).then(() => { if (!v.isConnected) return; el = v.querySelector(":scope > .vm-zone"); pose(vmHtmlBandeau(E)); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } if (vmPhase(E) === "res") vmAnnonceUneFois(); });
  } catch (e) { /* jamais bloquant */ }
}
/** 📣 les résultats, une fois : dès que tout le monde a voté, sinon le 1er juillet ou le 1er décembre (dans la file du 1er), jusqu'au 7 */
function vmAnnonceUneFois() {
  const E = vmEd(), k = E.cleRes;
  if (vmPhase(E) !== "res" || vmAuj() > E.bandeauFin || stock.get(k) || document.querySelector(".vm-ov") || !(E.srv && E.srv.res && E.srv.res.participants)) return;
  if (vmAuj() >= E.resultats && typeof f1Actif === "function" && f1Actif()) { f1Inscrire(E.file, 24, () => { if (stock.get(k) || document.querySelector(".vm-ov")) return false; stock.set(k, "1"); ouvrirVoteMi({ E, etape: "res", annonce: true }); }); return; }
  if (typeof f1Apres === "function" && f1Apres(vmAnnonceUneFois)) return;
  if (document.querySelector(AW_AUTRES)) { if (VM_ESSAIS++ < 600) setTimeout(vmAnnonceUneFois, 3000); return; }
  stock.set(k, "1"); ouvrirVoteMi({ E, etape: "res", annonce: true });
}

/* ---------- l'écran ----------
   Étapes : intro → c (duels), cR (repêchage), cF (cT : top 5) → rv → envoi → merci ; res. */
function vmNeuf(apercu, E) { return { E, apercu, etape: "intro", c: null, rv: [], ry: {}, pile: [] }; }
function ouvrirVoteMi(o) {
  o = o || {}; const E = o.E || VM_ED[o.ed] || vmEd(); document.querySelectorAll(".vm-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
  if (!VMV || VMV.apercu !== !!o.apercu || VMV.E !== E) VMV = vmNeuf(!!o.apercu, E);
  if (o.etape) VMV.etape = o.etape; else if (VMV.etape === "merci" || VMV.etape === "res") VMV.etape = "intro";
  if (!o.etape && !VMV.apercu && vmPhase(E) === "res") VMV.etape = "res";
  if (!VMV.apercu && VMV.etape === "intro" && vmPhase(E) === "vote") { const v = voteReprendre("vm" + E.ed); if (v && /^(c|cR|cF|rv|envoi)$/.test(v.etape) && Array.isArray(v.pile) && Array.isArray(v.rv) && v.ry && (v.c || !/^c/.test(v.etape))) Object.assign(VMV, v); }
  VMV.annonce = !!o.annonce;
  const ov = document.createElement("div"); ov.className = "regles vm-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", E.nom);
  ov.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗳️ ' + E.nom + (VMV.apercu ? ' <small class="aw-ap">aperçu</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps aw-corps vm-corps"></div></div>';
  document.body.appendChild(ov);
  const clavier = ev => { if (ev.key === "Escape" && !voteRetour(ov)) fermer(); };
  const fermer = () => { ov.remove(); document.removeEventListener("keydown", clavier); try { vmPoser(); } catch (e) { } }; ov._fermer = fermer;
  document.addEventListener("keydown", clavier);
  ov.querySelector(".rg-x").addEventListener("click", fermer); ov.addEventListener("click", ev => { if (ev.target === ov) { if (!ov._plein) fermer(); } else vmClic(ev, ov); });
  vmRendre(ov);
  if (!VMV.apercu) vmCharger(E, true).then(() => { if (ov.isConnected && (VMV.etape === "intro" || VMV.etape === "res")) { if (VMV.etape === "intro" && vmPhase(E) === "res") VMV.etape = "res"; vmRendre(ov); } });
}
function vmRendre(ov) {
  const c = ov.querySelector(".vm-corps"), e = VMV.etape;
  c.innerHTML = e === "intro" ? vmHtmlIntro() : e === "cT" ? t5Html(VMV.ed, vmT()) : e === "c" || e === "cR" ? vmHtmlDuel(e === "cR") : e === "cF" ? vmHtmlJeu() :
    e === "rv" ? vmHtmlRdv() : e === "envoi" ? vmHtmlEnvoi() : e === "merci" ? vmHtmlMerci() : e === "res" ? vmHtmlRes() : "";
  c.scrollTop = 0;
  const cours = /^(c|cR|cF|cT|rv|envoi)$/.test(e), T = VMV.c, N = vmJeux().length - 1;
  votePlein(ov, cours ? { t: e === "envoi" ? "Dernière étape" : "Partie " + (e === "rv" ? 2 : 1) + " sur 2", p: e === "envoi" ? 95 : e === "rv" ? 80 : e === "cF" || e === "cT" ? 75 : 70 * T.duels.length / N * (e === "cR" ? 1 : .9) } : null, VMV.apercu);
  if (!VMV.apercu) { if (cours && e !== "cT") voteGarder("vm" + VMV.E.ed, { etape: e, c: VMV.c, rv: VMV.rv, ry: VMV.ry, pile: VMV.pile }); else if (e === "merci") voteGarder("vm" + VMV.E.ed, null); }
  if (e === "res" && !VMV.apercu && VMV.E.srv && VMV.E.srv.res) try { stock.set(VMV.E.cleRes, "1"); } catch (x) { }
  if (e === "c" && VMV.c) [VMV.c.tour[VMV.c.i + 2], VMV.c.tour[VMV.c.i + 3]].filter(Boolean).forEach(x => { const i = new Image(); i.src = vmImgJeu(x); });
  const z = c.querySelector("[data-vm-focus]"); if (z) try { z.focus({ preventScroll: true }); } catch (x) { /* rien */ }
}
const vmTete = (t, s) => '<div class="aw-duel-t" tabindex="-1" data-vm-focus><b>' + t + "</b><small>" + s + "</small></div>";
const vmRetour = () => '<button type="button" class="aw-lien" data-vm="annuler">↩︎ Revenir en arrière</button>';
const vmPasser = t => '<button type="button" class="aw-lien" data-vm="passer">' + t + "</button>";
function vmHtmlIntro() {
  const E = VMV.E, S = E.srv, fait = !VMV.apercu && vmAVote(E), li = (i, b, s) => '<li><span aria-hidden="true">' + i + "</span><b>" + b + "</b><small>" + s + "</small></li>";
  return '<div class="aw-intro"><p class="aw-tag">🗳️ ' + E.mois + "</p><h4>" + E.intro + '</h4><ol class="aw-etapes">' +
    li("🎮", "Ton jeu préféré", "les " + vmJeux().length + " jeux " + E.dea + ", deux par deux") +
    li("📅", "Les 4 rendez-vous de chaque mois", "ton classement, et ceux qu'il faut changer" + (E.ed === 2 ? " pour 2028" : "")) + "</ol>" +
    '<p class="info">Environ 3 minutes ; tu peux passer une partie. 🗺️ Les cartes, elles, se jugent ' + (E.ed === 2 ? "dès le 10 " : "en ") + 'décembre. 👀 Après le résultat (pas avant), chacun pourra voir ton vote. ' + (VMV.apercu ? "Aperçu admin : rien n'est envoyé." : "Tu peux revoter jusqu'au " + E.fermL + " (le dernier compte). Résultats le " + E.res + ", ou dès que " + vmNbJoueurs(E) + " ont voté.") + "</p>" +
    (!VMV.apercu && S && S.joueurs ? '<p class="ph-compte">🗳️ <b>' + (typeof phQui === "function" ? phQui(S.participants || 0, S.joueurs, PH_QUI.vote) : (S.participants || 0) + " sur " + S.joueurs) + "</b></p>" + (typeof phManque === "function" ? phManque(S.manquent, "Pas encore voté") : "") : "") +
    (fait ? '<p class="aw-ok">✅ Tu as déjà voté</p>' : "") + '<button class="btn acc aw-go" type="button" data-vm="go">' + (fait ? "Revoter" : "C'est parti") + " ▸</button>" +
    (VMV.apercu ? '<button class="btn aw-gal" type="button" data-vm="res">📊 Les résultats (inventés)</button>' : "") + "</div>";
}
/** ce qu'il faut à l'écran « à la main » : le top 5 des jeux */
function vmT() { return { liste: vmJeux(), nom: vmNomJeu, img: vmImgJeu, cle: "vm", titre: "Ton top 5 des jeux" }; }
function vmHtmlDuel(rep) {
  const T = VMV.c, N = vmJeux().length - 1, E = rep ? awRepEtat(T) : null, d = rep ? E.duel : awDuel(T), n = rep ? N + E.n : T.duels.length + 1, t = rep ? N + E.total : N, J = k => esc(vmNomJeu(k));
  const carte = k => '<button type="button" class="vn-c" data-vm-pick="' + k + '" aria-label="' + J(k) + '"><img src="' + vmImgJeu(k) + '" alt="" decoding="async"><span class="vn-cn">' + J(k) + "<small>" + esc(vmSousJeu(k)) + "</small></span></button>";
  return vmTete(!rep ? "🎮 Ton jeu préféré" : E.second ? "🥈 Ta 2<sup>e</sup> place" : "🔁 Repêchage", "duel " + n + " / " + t) + '<div class="aw-barre' + (rep ? " vt-rbarre" : "") + '" aria-hidden="true"><i style="width:' + Math.round(100 * (n - 1) / t) + '%"></i></div>' +
    (!rep ? '<p class="aw-q">Lequel as-tu préféré ? Touche-le.</p>' : E.second ? '<p class="vt-rep">🥈 <b>Pour ta 2<sup>e</sup> place</b> : ' + J(d[1]) + " (battu en finale par ton n°1) contre " + J(d[0]) + ".</p>"
      : '<p class="vt-rep">Ces jeux n\'ont perdu que contre ton n°1 (👑 ' + J(T.champ) + ") : on les rejoue pour ne pas perdre un jeu que tu aimes.</p>") +
    '<div class="vn-duo va-duo">' + carte(d[0]) + '<span class="vn-vs" aria-hidden="true">VS</span>' + carte(d[1]) + "</div>" + vmRetour() + (rep ? "" : vmPasser("Passer les jeux"));
}
function vmHtmlJeu() {
  const c = awTop5(VMV.c)[0];
  return '<div class="aw-champ vn-champ va-champ"><p class="aw-tag">👑 Ton jeu préféré</p><img src="' + vmImgJeu(c) + '" alt=""><h4>' + esc(vmNomJeu(c)) + "</h4><small>" + esc(vmSousJeu(c)) + "</small>" + t5HtmlFin(VMV.c, vmNomJeu, "vm") +
    voteSuite("Les jeux : c'est fait.", "Il reste les rendez-vous.", "vm", "suite", "Suivant : les rendez-vous ▸") + "</div>";
}
function vmHtmlRdv() {
  const K = Object.keys(VM_RDV);
  return vmTete("📅 Les 4 rendez-vous", "ton classement") + '<p class="aw-q">Ils reviennent chaque mois. Touche-les dans ton ordre de préférence.</p>' + juGrille(K, VMV.rv, vmNomRdv, vmImgRdv, k => VM_RDV[k][2]) +
    '<h5 class="vm-h5">' + VMV.E.suite + ' <small>facultatif</small></h5>' + K.map(k => '<div class="vm-ry"><b>' + esc(vmNomRdv(k)) + '</b><div role="group" aria-label="' + esc(VM_RDV[k][1]) + ' : la suite">' +
      Object.keys(VM_RY).map(r => '<button type="button" class="vt-nom" data-vm-ry="' + r + '" data-vm-k="' + k + '" aria-pressed="' + (VMV.ry[k] === r) + '">' + VM_RY[r] + "</button>").join("") + "</div></div>").join("") + juPied(VMV.rv.length, 4, "vm", true, "Passer les rendez-vous");
}
/** ce qui part au serveur : une partie passée ou pas finie = null */
function vmCorps() {
  const T = VMV.c;
  return { c: T && T.champ && !awRepEtat(T).duel ? { d: T.duels, r: T.r || [], t: T.t || null } : null, rv: VMV.rv.length === 4 ? VMV.rv : null, ry: VMV.ry };
}
function vmRecap(V) {
  const L = [["🎮 Jeu", V.c && vmNomJeu(V.c.t ? V.c.t[0] : V.c.d[V.c.d.length - 1][2])], ["📅 Rendez-vous", V.rv && vmNomRdv(V.rv[0])]];
  return '<dl class="vm-recap">' + L.map(x => "<div><dt>" + x[0] + "</dt><dd" + (x[1] ? "" : ' class="non"') + ">" + (x[1] || "passé") + "</dd></div>").join("") + "</dl>";
}
function vmHtmlEnvoi() {
  const V = vmCorps(), vide = !V.c && !V.rv;
  return vmTete("✅ Ton vote", "dernière étape") + vmRecap(V) + (vide ? '<p class="info">Tu as tout passé : réponds à une partie au moins pour voter.</p>' : "") +
    '<div class="aw-pied">' + (vide ? "" : '<p class="vp-reste">Ton vote n\'est pas encore parti. <b>Il reste à l\'envoyer.</b></p>') + '<button class="btn acc" type="button" data-vm="envoyer"' + (vide ? " disabled" : "") + ">" + (vmSansEnvoi() ? "Terminer (aperçu : rien n'est envoyé)" : "🗳️ Envoyer mon vote") + "</button>" + vmRetour() + "</div>";
}
function vmHtmlMerci() {
  const E = VMV.E, der = !VMV.apercu && vmComplet(E);
  return '<div class="aw-champ"><p class="aw-tag">' + (VMV.apercu ? "Fin de l'aperçu" : "✅ Tu as voté !") + '</p><h4>Merci !</h4><p class="info">' + (der ? "🏁 Tu étais le dernier : " + vmNbJoueurs(E) + " ont voté, le vote est fermé. Les résultats sont arrivés !" : (VMV.apercu ? "Aperçu : rien n'a été envoyé." : "Tu peux revoter jusqu'au " + E.fermL + " (le dernier compte).") + " Résultats le " + E.res + " dans 🎮 Jeux › 🏆 Classement, ou dès que tout le monde a voté.") + "</p>" +
    (der || VMV.apercu ? '<button class="btn acc" type="button" data-vm="res">📊 Voir les résultats' + (der ? "" : " (inventés)") + "</button>" : "") + '<button class="btn" type="button" data-vm="fermer">Fermer ✓</button></div>';
}

/* ---------- les résultats ---------- */
function vmResInventes() {
  const h = s => { let x = 11; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 9973; return x; }, mel = (l, g) => l.slice().sort((a, b) => h(g + a) - h(g + b)), ch = {};
  const noms = (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"]).slice(0, 5), RY = Object.keys(VM_RY);
  noms.forEach((n, i) => { const s = awSimuler(vmJeux(), mel(vmJeux(), n));
    ch[n] = { c: { d: s.d, r: s.r, t: null }, rv: mel(Object.keys(VM_RDV), n), ry: Object.fromEntries(Object.keys(VM_RDV).map((k, x) => [k, RY[h(n + k) % 7 > 4 ? 1 + h(k + n) % 2 : 0]])) }; });
  const V = Object.values(ch);
  const s = Object.fromEntries(vmJeux().map(c => [c, { c, v: 0, n: 0, champ: 0 }])); V.forEach(v => { v.c.d.forEach(d => { s[d[0]].n++; s[d[1]].n++; s[d[2]].v++; }); s[v.c.d[v.c.d.length - 1][2]].champ++; });
  const rv = Object.keys(VM_RDV).map(j => { const o = { j, pts: 0, or: 0, mois: 0, moins: 0, change: 0 }; V.forEach(v => { const i = v.rv.indexOf(j); o.pts += 4 - i; if (!i) o.or++; o[v.ry[j]]++; }); return o; }).sort((a, b) => b.pts - a.pts);
  return { participants: V.length, c: { n: V.length, l: Object.values(s).map(x => ({ c: x.c, pct: Math.round(100 * x.v / x.n), champ: x.champ })).sort((a, b) => b.pct - a.pct) }, rv: { n: V.length, l: rv }, invente: true, chacun: ch };
}
function htmlVmRes(r, ch, manquent, E) {
  if (!r || !r.participants) return '<p class="info">Personne n\'a voté.</p>';
  const rien = '<p class="info">Personne n\'a répondu à cette partie.</p>', pct = x => x.pct + " % de duels gagnés";
  return '<p class="info">' + juPl(r.participants, "pilote a", "pilotes ont") + " voté." + (r.invente ? " <b>Résultats inventés (aperçu).</b>" : "") + "</p>" +
    '<div class="aw-rs vm-r"><h5>🎮 Le jeu préféré</h5>' + (!r.c.n ? rien : juPodium(r.c.l, vmImgJeu, vmNomJeu, pct) + juListe(r.c.l, vmNomJeu, x => x.pct + " %", x => x.pct / 100)) + "</div>" +
    '<div class="aw-rs vm-r"><h5>📅 Les rendez-vous de chaque mois</h5>' + '<ol class="vm-rdv">' + r.rv.l.map((x, i) => "<li><i>" + JU_MED[i] + '</i><img src="' + vmImgRdv(x.j) + '" alt="" loading="lazy"><div><b>' + esc(vmNomRdv(x.j)) + "</b><small>" + (r.rv.n ? x.pts + " pts · " : "") + Object.keys(VM_RY).map(k => VM_RY[k].split(" ")[0] + " " + x[k]).join(" &nbsp; ") + "</small></div></li>").join("") + '</ol><p class="info">' + Object.values(VM_RY).join(" · ") + " : le nombre de pilotes qui le demandent.</p></div>" +
    htmlVmChacun(ch || r.chacun, manquent, E);
}
let VM_QUI = "";
function htmlVmChacun(ch, manquent, E) {
  if (!ch || typeof ch !== "object") return "";
  const noms = Object.keys(ch).filter(n => ch[n] && typeof ch[n] === "object").sort((a, b) => a.localeCompare(b)); if (!noms.length) return "";
  if (noms.indexOf(VM_QUI) < 0) VM_QUI = noms[0];
  const V = (t, L, cols) => '<p class="vt-cat">' + t + "</p>" + (L ? vtVignettes(L, false, cols) : '<p class="vt-rien">partie passée</p>');
  return '<section class="vt-chacun vm-chacun" aria-label="Le vote de chacun"><p class="vt-t"><b>🗳️ Le vote de chacun</b> <small>touche un nom</small></p>' + vtNoms(noms, VM_QUI, "vm") +
    noms.map(n => { const v = ch[n]; return '<div class="vt-son" data-vt-son="' + esc(n) + '"' + (n === VM_QUI ? "" : " hidden") + ">" + V("🎮 Ses jeux préférés", v.c ? awTopDe(v.c.d, v.c.r, v.c.t, 5, vmJeux(E)).map(x => ({ img: vmImgJeu(x.c), nom: vmNomJeu(x.c), pl: x.pl, eq: x.eq })) : null, 3) + V("📅 Ses rendez-vous", v.rv ? v.rv.map((k, i) => ({ img: vmImgRdv(k), nom: vmNomRdv(k), pl: i + 1 })) : null, 4) + "</div>"; }).join("") + vtSans(manquent, noms) + "</section>";
}
function vmHtmlRes() {
  const E = VMV.E, S = E.srv, r = VMV.apercu ? vmResInventes() : S && S.res;
  return (VMV.annonce ? '<p class="aw-tag">📣 Les résultats sont arrivés' + (vmComplet(E) && vmAuj() <= E.ferme ? " : " + vmNbJoueurs(E) + " ont voté" : "") + "</p>" : "") + vmTete("📊 Les résultats", E.mois) +
    (VMV.apercu ? '<button type="button" class="aw-lien" data-vm="retour">‹ Retour</button>' : "") + (r ? htmlVmRes(r, VMV.apercu ? null : S.chacun, VMV.apercu ? null : S.manquent, E) : '<p class="info">' + (vmPhase(E) === "res" ? "Chargement…" : "Les résultats arrivent le " + E.res + ".") + "</p>") +
    (VMV.apercu ? "" : '<button class="btn acc vn-ferme" type="button" data-vm="fermer">Fermer ✓</button>');
}
/** 📊 dans 🎮 Jeux › Classement, dès les résultats : en haut le premier mois, puis en bas (juin : jusqu'à la fin de 2027 ; novembre : jusqu'à fin janvier 2028) */
function htmlVoteMiStats(bas) { return [VM_ED[2], VM_ED[1]].map(E => vmStats(E, bas)).join(""); }
function vmStats(E, bas) {
  const a = vmAuj(); if (typeof D === "undefined" || !D || vmPhase(E) !== "res" || a > E.statsFin || (!!bas !== (a > E.statsHaut))) return "";
  const id = "vm-stats" + (E.ed === 2 ? "2" : ""), S = E.srv, corps = s => "<h4>🗳️ " + E.nom + " <small>" + E.mois + "</small></h4>" + (s && s.res ? htmlVmRes(s.res, s.chacun, s.manquent, E) : '<p class="info">Chargement…</p>');
  if (!S || !S.res) vmCharger(E).then(s => { const el = document.getElementById(id); if (el && s && s.res) el.innerHTML = corps(s); });
  return '<section class="jx-bloc aw-stats vm-stats" id="' + id + '" data-jxb="' + id + '">' + corps(S) + "</section>";
}

/* ---------- les gestes ---------- */
function vmAller(e) { const V = VMV; V.pile.push(JSON.stringify({ etape: V.etape, c: V.c, rv: V.rv, ry: V.ry })); V.etape = e; if (e === "c" && !V.c) V.c = awTournoi(vmJeux()); if (e === "c" && V.c.champ) V.etape = awRepEtat(V.c).duel ? "cR" : "cF"; }
/** le choix en cours de l'écran (classement des rendez-vous) et sa taille */
function vmSel() { return VMV.etape === "rv" ? [VMV.rv, 4] : null; }
function vmClic(ev, ov) {
  const V = VMV, e = V.etape;
  if (e === "cT" && t5Clic(ev, ov.querySelector(".vm-corps"), V.ed, vmT())) return;
  const b = ev.target.closest("[data-vm], [data-vm-pick], [data-ju-sel], [data-vm-ry]"); if (!b || !ov.contains(b) || b.disabled) return;
  const a = b.dataset.vm;
  if (b.dataset.juSel) { const S = vmSel(); if (!S) return;
    juToucher(ov, b.dataset.juSel, S[0], S[1], (L, plus) => { if (plus && L.length === 3) L.push(Object.keys(VM_RDV).find(k => L.indexOf(k) < 0)); });   // le dernier se place tout seul
    return; }
  if (b.dataset.vmRy) { const k = b.dataset.vmK, r = b.dataset.vmRy; if (V.ry[k] === r) delete V.ry[k]; else V.ry[k] = r;
    b.parentElement.querySelectorAll("[data-vm-ry]").forEach(x => x.setAttribute("aria-pressed", String(V.ry[k] === x.dataset.vmRy))); return; }
  if (b.dataset.vmPick) { if ((e !== "c" && e !== "cR") || ov.querySelector(".vn-c.pris")) return;   // un seul choix à la fois
    vmAller(e); b.classList.add("pris"); ov.querySelectorAll(".vn-c").forEach(x => { if (x !== b) x.classList.add("perdu"); });
    setTimeout(() => { if (e === "c") awChoisir(V.c, b.dataset.vmPick); else awRepChoisir(V.c, b.dataset.vmPick); V.etape = !V.c.champ ? "c" : awRepEtat(V.c).duel ? "cR" : "cF"; if (ov.isConnected) vmRendre(ov); }, ANIM ? 260 : 0); return; }
  if (a === "go") { VMV = vmNeuf(V.apercu, V.E); vmAller("c"); VMV.pile = []; }
  else if (a === "ok") { const S = vmSel(); if (!S || S[0].length !== S[1]) return; vmAller("envoi"); }
  else if (a === "passer") { vmAller(e === "rv" ? "envoi" : "rv"); if (e === "c") V.c = null; else { V.rv = []; V.ry = {}; } }
  else if (a === "annuler") { const p = V.pile.pop(); if (p) Object.assign(V, JSON.parse(p)); else { V.etape = "intro"; voteGarder("vm" + V.E.ed, null); } }
  else if (a === "top5") { V.ed = awTop5(V.c).slice(); V.etape = "cT"; }
  else if (a === "top5ok" || a === "top5non") { const T = V.c; if (a === "top5non") delete T.t; else if (V.ed.length !== 5) return; else T.t = V.ed.slice(); V.etape = "cF"; }
  else if (a === "suite") vmAller("rv");
  else if (a === "res") { V.retour = e; V.etape = "res"; }
  else if (a === "retour") V.etape = V.retour || "intro";
  else if (a === "envoyer") { vmEnvoyer(ov, b); return; }
  else if (a === "fermer") { ov.querySelector(".rg-x").click(); return; }
  vmRendre(ov);
}
async function vmEnvoyer(ov, b) {
  if (vmSansEnvoi()) { VMV.etape = "merci"; vmRendre(ov); return; }
  const E = VMV.E; b.disabled = true; b.textContent = "Envoi…";
  const r = await posterAdmin(Object.assign({ action: "voteMi", op: "voter", ed: E.ed }, vmCorps()));
  if (r && r.ok) { if (r.voteMi) { E.srv = r.voteMi; E.t = Date.now(); } try { stock.set(E.cleVote, "1"); if (vmComplet(E)) stock.set(E.cleRes, "1"); } catch (e) { }
    toast(r.message || "Vote enregistré."); VMV.etape = "merci"; if (ov.isConnected) vmRendre(ov); vmPoser(); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } }
  else { toast((r && r.message) || "Envoi impossible : réessaie."); b.disabled = false; b.textContent = "🗳️ Envoyer mon vote"; }
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-vm-ouvrir]")) ouvrirVoteMi();
  else if (ev.target.closest("[data-vm-res]")) ouvrirVoteMi({ etape: "res" });
});
/* le bandeau suit l'onglet (comme les autres votes) */
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); vmPoser(); return r; }; }
