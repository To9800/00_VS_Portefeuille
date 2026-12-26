/* ---------- 🗳️ LE VOTE DE MI-SAISON 2027 (Théo, 26/12/2026) ----------
   Du 15/06/2027 0 h au 30/06/2027 23 h 59 (heure de Paris, celle du serveur : aventNum), seulement avec ce qui est déjà sorti de janvier à juin. Chaque partie peut se passer.
   1 · 🎬 LE JURY DES CARTES 2D et 2 · 3D : 7 cartes, 4 critères par format, un podium par critère ; le même code que les Awards (js/22-awards.js, « LE JURY DES CARTES »).
   3 · 🎮 LE JEU PRÉFÉRÉ : les 6 grands et les 6 petits jeux ensemble (11 duels, 🔁 repêchage, ✏️ top 5 facultatif), moteur des Awards (js/22-awards.js).
   4 · 📅 LES 4 RENDEZ-VOUS DE CHAQUE MOIS (fouille, enquête, photo, orientation), hors duels (« c'est les mêmes chaque mois ») : un classement de 1 à 4,
       et pour chacun, facultatif : chaque mois / moins souvent / à changer.
   On peut revoter (le dernier compte). 🏁 Tout le monde a voté : vote fermé, résultats tout de suite ; sinon le 1/07/2027 (annonce une fois, jusqu'au 7/07). Le vote de chacun est visible APRÈS le résultat seulement.
   Avant le 15/06/2027 : rien pour un joueur (ni bandeau, ni appel au serveur) ; aperçu admin (Réglages › Admin › Aperçus), qui n'envoie rien.
   Les petits jeux sont lus dans le calendrier (SEM_JEUX) : un jeu remplacé d'ici là suit tout seul, ici comme au serveur (versus/VoteMi27.js, action « voteMi »).
   Tests : outils-tests/tvote-mi27.js, app_scripts/outils/tester-vote-mi27.js */
const VM = { ouvre: 20270615, ferme: 20270630, resultats: 20270701, annonceFin: 20270707, bandeauFin: 20270707, statsHaut: 20270731 };
const VM_CARTES = AW_CARTES.slice(0, 7);
const VM_RDV = { fouille: ["🗝️", "La fouille", "l'objet caché dans la carte 3D"], enquete: ["🔎", "L'enquête", "les questions du mois"], photo: ["📸", "Le concours photo", "la photo mystère à retrouver"], orientation: ["🧭", "La course d'orientation", "les balises et l'arrivée"] };
const VM_RY = { mois: "🔁 Chaque mois", moins: "🗓️ Moins souvent", change: "🔧 À changer" };
let VMS = { srv: null, charge: false, t: 0 }, VMV = null, VM_ESSAIS = 0;   // VMS : ce que dit le serveur ; VMV : le vote en cours

function vmJeux() { const l = []; for (let m = 202701; m <= 202706; m++) l.push(String(m), SEM_JEUX[m]); return l; }   // = vsVm27Jeux_ (serveur)
function vmGros(k) { return /^\d{6}$/.test(k); }
function vmNomJeu(k) { return vmGros(k) ? awNomJeu(k) : ((PJ_CAT[k] || {}).ico || "🎲") + " " + ((PJ_CAT[k] || {}).nom || k); }
function vmImgJeu(k) { return vmGros(k) ? awImgJeu(k) : "img/pj/" + k + ".webp"; }
function vmSousJeu(k) { const m = vmGros(k) ? Number(k) : Number(Object.keys(SEM_JEUX).find(x => SEM_JEUX[x] === k)); return (vmGros(k) ? "grand jeu · " : "petit jeu · ") + AW_MOIS_LONG[m % 100 - 1]; }
function vmImgRdv(k) { return k === "fouille" ? awImg("suzuka", "3d") : "img/noel/" + k + ".webp"; }
function vmNomRdv(k) { const r = VM_RDV[k] || ["📅", k]; return r[0] + " " + r[1]; }

function vmAuj() { try { return aventNum(); } catch (e) { return aujNum(); } }
function vmComplet() { return !!(VMS.srv && VMS.srv.complet && VMS.srv.res); }
/** « avant » (avant le 15/06), « vote », « res » */
function vmPhase() { const a = vmAuj(); return a < VM.ouvre ? "avant" : a <= VM.ferme && !vmComplet() ? "vote" : "res"; }
function vmAVote() { if (VMS.srv && VMS.srv.monVote) return true; try { return !!stock.get("versus.vmVote2027"); } catch (e) { return false; } }
/** à faire : le vote est ouvert et je n'ai pas encore voté (pastille de 🎮 Jeux) */
function vmAFaire() { try { return typeof D !== "undefined" && !!D && vmPhase() === "vote" && !vmAVote(); } catch (e) { return false; } }
function vmNbJoueurs() { const n = (VMS.srv && VMS.srv.joueurs) || (typeof D !== "undefined" && D && Array.isArray(D.personnes) ? D.personnes.length : 0); return n > 1 ? "les " + n + " pilotes" : "tout le monde"; }
function vmSansEnvoi() { return !!(VMV && VMV.apercu) || (typeof simulation === "function" && simulation()); }

/* ---------- le serveur ---------- */
async function vmCharger(force) {
  if (VMS.charge || (!force && VMS.srv && Date.now() - VMS.t < 60000) || typeof SOURCE === "undefined" || SOURCE !== "api") return VMS.srv;
  VMS.charge = true;
  try { const r = await posterAdmin({ action: "voteMi", op: "etat" }); if (r && r.ok && r.visible) { VMS.srv = r; VMS.t = Date.now(); } } catch (e) { /* on réessaiera */ } finally { VMS.charge = false; }
  return VMS.srv;
}

/* ---------- le bandeau (🎮 Jeux › Jouer) et l'annonce des résultats ---------- */
function vmHtmlBandeau() {
  const ph = vmPhase(), B = (fait, att, ico, b, s) => '<button type="button" class="vn-band vm-band' + (fait ? " fait" : "") + '" ' + att + '><span class="vn-bi" aria-hidden="true">' + ico + '</span><span class="vn-bt"><b>' + b + "</b><small>" + s + '</small></span><span class="rp-f" aria-hidden="true">›</span></button>';
  if (ph === "vote") return vmAVote() ? B(true, "data-vm-ouvrir", "✅", "Tu as voté à la mi-saison", "tu peux changer jusqu'au 30/06") : B(false, "data-vm-ouvrir", "🗳️", "Le vote de mi-saison", "cartes, jeux et rendez-vous du mois · 5 min · jusqu'au 30/06");
  if (ph === "res" && vmAuj() <= VM.bandeauFin && VMS.srv && VMS.srv.res) { const c = VMS.srv.res.c.l[0]; return B(true, "data-vm-res", "🗳️", "Le vote de mi-saison : les résultats", (c ? "🥇 " + esc(vmNomJeu(c.c)) + " · " : "") + "tout le palmarès"); }
  return "";
}
function vmPoser() {
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    let el = v.querySelector(":scope > .vm-zone"); const ph = vmPhase();
    if (typeof D === "undefined" || !D || ph === "avant" || vmAuj() > VM.bandeauFin) { if (el) el.remove(); return; }
    const pose = h => { if (!h) { if (el) el.remove(); el = null; return; }
      if (!el) { el = document.createElement("div"); el.className = "va-zone vm-zone"; }
      const ap = v.querySelector(":scope > .av-bloc"); if (ap) { if (ap.nextElementSibling !== el) ap.after(el); } else if (!el.isConnected) v.prepend(el);
      if (el._h !== h) { el.innerHTML = h; el._h = h; } };
    pose(vmHtmlBandeau());
    vmCharger().then(() => { if (!v.isConnected) return; el = v.querySelector(":scope > .vm-zone"); pose(vmHtmlBandeau()); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } if (vmPhase() === "res") vmAnnonceUneFois(); });
  } catch (e) { /* jamais bloquant */ }
}
/** 📣 les résultats, une fois : dès que tout le monde a voté, sinon le 1er juillet (dans la file du 1er), jusqu'au 7 */
function vmAnnonceUneFois() {
  const k = "versus.vmRes2027";
  if (vmPhase() !== "res" || vmAuj() > VM.annonceFin || stock.get(k) || document.querySelector(".vm-ov") || !(VMS.srv && VMS.srv.res && VMS.srv.res.participants)) return;
  if (vmAuj() >= VM.resultats && typeof f1Actif === "function" && f1Actif()) { f1Inscrire("vote-mi-2027", 24, () => { if (stock.get(k) || document.querySelector(".vm-ov")) return false; stock.set(k, "1"); ouvrirVoteMi({ etape: "res", annonce: true }); }); return; }
  if (typeof f1Apres === "function" && f1Apres(vmAnnonceUneFois)) return;
  if (document.querySelector(AW_AUTRES)) { if (VM_ESSAIS++ < 600) setTimeout(vmAnnonceUneFois, 3000); return; }
  stock.set(k, "1"); ouvrirVoteMi({ etape: "res", annonce: true });
}

/* ---------- l'écran ----------
   Étapes : intro → a0 a1 a2 a3 aF (aT : top 7 à la main) → b0 … bF (bT) → c (duels), cR (repêchage), cF (cT : top 5) → rv → envoi → merci ; res. */
function vmNeuf(apercu) { return { apercu, etape: "intro", a: { k: {} }, b: { k: {} }, c: null, rv: [], ry: {}, pile: [] }; }
function ouvrirVoteMi(o) {
  o = o || {}; document.querySelectorAll(".vm-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
  if (!VMV || VMV.apercu !== !!o.apercu) VMV = vmNeuf(!!o.apercu);
  if (o.etape) VMV.etape = o.etape; else if (VMV.etape === "merci" || VMV.etape === "res") VMV.etape = "intro";
  if (!o.etape && !VMV.apercu && vmPhase() === "res") VMV.etape = "res";
  VMV.annonce = !!o.annonce;
  const ov = document.createElement("div"); ov.className = "regles vm-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Le vote de mi-saison");
  ov.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🗳️ Le vote de mi-saison' + (VMV.apercu ? ' <small class="aw-ap">aperçu</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps aw-corps vm-corps"></div></div>';
  document.body.appendChild(ov);
  const clavier = ev => { if (ev.key === "Escape") fermer(); };
  const fermer = () => { ov.remove(); document.removeEventListener("keydown", clavier); try { vmPoser(); } catch (e) { } }; ov._fermer = fermer;
  document.addEventListener("keydown", clavier);
  ov.querySelector(".rg-x").addEventListener("click", fermer); ov.addEventListener("click", ev => { if (ev.target === ov) fermer(); else vmClic(ev, ov); });
  vmRendre(ov);
  if (!VMV.apercu) vmCharger(true).then(() => { if (ov.isConnected && (VMV.etape === "intro" || VMV.etape === "res")) { if (VMV.etape === "intro" && vmPhase() === "res") VMV.etape = "res"; vmRendre(ov); } });
}
function vmRendre(ov) {
  const c = ov.querySelector(".vm-corps"), e = VMV.etape, f = e[0];
  c.innerHTML = e === "intro" ? vmHtmlIntro() : /^[ab]\d$/.test(e) ? juHtmlCritere(f, +e[1], VMV[f].k[JU_CRIT[f][+e[1]][0]] || [], VM_CARTES, "vm", VMV.pile.length) : /^[ab]F$/.test(e) ? juHtmlTop(f, VMV[f], VM_CARTES, 7, "vm", f === "a" ? "les cartes 3D" : "les jeux") : /^[abc]T$/.test(e) ? t5Html(VMV.ed, vmT(f)) : e === "c" || e === "cR" ? vmHtmlDuel(e === "cR") : e === "cF" ? vmHtmlJeu() :
    e === "rv" ? vmHtmlRdv() : e === "envoi" ? vmHtmlEnvoi() : e === "merci" ? vmHtmlMerci() : e === "res" ? vmHtmlRes() : "";
  c.scrollTop = 0;
  if (e === "res" && !VMV.apercu && VMS.srv && VMS.srv.res) try { stock.set("versus.vmRes2027", "1"); } catch (x) { }
  if (e === "c" && VMV.c) [VMV.c.tour[VMV.c.i + 2], VMV.c.tour[VMV.c.i + 3]].filter(Boolean).forEach(x => { const i = new Image(); i.src = vmImgJeu(x); });
  const z = c.querySelector("[data-vm-focus]"); if (z) try { z.focus({ preventScroll: true }); } catch (x) { /* rien */ }
}
const vmTete = (t, s) => '<div class="aw-duel-t" tabindex="-1" data-vm-focus><b>' + t + "</b><small>" + s + "</small></div>";
const vmRetour = () => VMV.pile.length ? '<button type="button" class="aw-lien" data-vm="annuler">↩︎ Revenir en arrière</button>' : "";
const vmPasser = t => '<button type="button" class="aw-lien" data-vm="passer">' + t + "</button>";
function vmHtmlIntro() {
  const S = VMS.srv, fait = !VMV.apercu && vmAVote(), li = (i, b, s) => '<li><span aria-hidden="true">' + i + "</span><b>" + b + "</b><small>" + s + "</small></li>";
  return '<div class="aw-intro"><p class="aw-tag">🗳️ Janvier → juin 2027</p><h4>La mi-saison : qu\'est-ce que tu as préféré ?</h4><ol class="aw-etapes">' +
    li("🎬", "Le jury des cartes", "7 cartes en 2D, puis en 3D : un podium pour chacun des 4 critères") + li("🎮", "Ton jeu préféré", "les 12 jeux de l'année, deux par deux") +
    li("📅", "Les 4 rendez-vous de chaque mois", "ton classement, et ceux qu'il faut changer") + "</ol>" +
    '<p class="info">Environ 5 minutes ; tu peux passer une partie. 👀 Après le résultat (pas avant), chacun pourra voir ton vote. ' + (VMV.apercu ? "Aperçu admin : rien n'est envoyé." : "Tu peux revoter jusqu'au 30 juin (le dernier compte). Résultats le 1<sup>er</sup> juillet, ou dès que " + vmNbJoueurs() + " ont voté.") + "</p>" +
    (!VMV.apercu && S && S.joueurs ? '<p class="ph-compte">🗳️ <b>' + (typeof phQui === "function" ? phQui(S.participants || 0, S.joueurs, PH_QUI.vote) : (S.participants || 0) + " sur " + S.joueurs) + "</b></p>" + (typeof phManque === "function" ? phManque(S.manquent, "Pas encore voté") : "") : "") +
    (fait ? '<p class="aw-ok">✅ Tu as déjà voté</p>' : "") + '<button class="btn acc aw-go" type="button" data-vm="go">' + (fait ? "Revoter" : "C'est parti") + " ▸</button>" +
    (VMV.apercu ? '<button class="btn aw-gal" type="button" data-vm="res">📊 Les résultats (inventés)</button>' : "") + "</div>";
}
/** ce qu'il faut à l'écran « à la main » : top 7 des cartes (toutes, à remettre dans l'ordre) ou top 5 des jeux */
function vmT(f) {
  return f === "c" ? { liste: vmJeux(), nom: vmNomJeu, img: vmImgJeu, cle: "vm", titre: "Ton top 5 des jeux" }
    : juT5(f, VM_CARTES, 7, "vm");
}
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
    '<button class="btn acc" type="button" data-vm="suite">Suivant : les rendez-vous ▸</button><button type="button" class="aw-lien" data-vm="annuler">↩︎ Revenir en arrière</button></div>';
}
function vmHtmlRdv() {
  const K = Object.keys(VM_RDV);
  return vmTete("📅 Les 4 rendez-vous", "ton classement") + '<p class="aw-q">Ils reviennent chaque mois. Touche-les dans ton ordre de préférence.</p>' + juGrille(K, VMV.rv, vmNomRdv, vmImgRdv, k => VM_RDV[k][2]) +
    '<h5 class="vm-h5">Et pour la suite de l\'année ? <small>facultatif</small></h5>' + K.map(k => '<div class="vm-ry"><b>' + esc(vmNomRdv(k)) + '</b><div role="group" aria-label="' + esc(VM_RDV[k][1]) + ' : la suite">' +
      Object.keys(VM_RY).map(r => '<button type="button" class="vt-nom" data-vm-ry="' + r + '" data-vm-k="' + k + '" aria-pressed="' + (VMV.ry[k] === r) + '">' + VM_RY[r] + "</button>").join("") + "</div></div>").join("") + juPied(VMV.rv.length, 4, "vm", VMV.pile.length, "Passer les rendez-vous");
}
/** ce qui part au serveur : une partie passée ou pas finie = null */
function vmCorps() {
  const J = f => juFini(VMV[f], f) ? { k: VMV[f].k, t: VMV[f].t || null } : null, T = VMV.c;
  return { a: J("a"), b: J("b"), c: T && T.champ && !awRepEtat(T).duel ? { d: T.duels, r: T.r || [], t: T.t || null } : null, rv: VMV.rv.length === 4 ? VMV.rv : null, ry: VMV.ry };
}
function vmRecap(V) {
  const L = [["🗺️ Carte 2D", V.a && awNomCarte(juTop(V.a, VM_CARTES, 7)[0])], ["🌐 Carte 3D", V.b && awNomCarte(juTop(V.b, VM_CARTES, 7)[0])], ["🎮 Jeu", V.c && vmNomJeu(V.c.t ? V.c.t[0] : V.c.d[V.c.d.length - 1][2])], ["📅 Rendez-vous", V.rv && vmNomRdv(V.rv[0])]];
  return '<dl class="vm-recap">' + L.map(x => "<div><dt>" + x[0] + "</dt><dd" + (x[1] ? "" : ' class="non"') + ">" + (x[1] || "passé") + "</dd></div>").join("") + "</dl>";
}
function vmHtmlEnvoi() {
  const V = vmCorps(), vide = !V.a && !V.b && !V.c && !V.rv;
  return vmTete("✅ Ton vote", "dernière étape") + vmRecap(V) + (vide ? '<p class="info">Tu as tout passé : réponds à une partie au moins pour voter.</p>' : "") +
    '<div class="aw-pied"><button class="btn acc" type="button" data-vm="envoyer"' + (vide ? " disabled" : "") + ">" + (vmSansEnvoi() ? "Terminer (aperçu : rien n'est envoyé)" : "🗳️ Envoyer mon vote") + "</button>" + vmRetour() + "</div>";
}
function vmHtmlMerci() {
  const der = !VMV.apercu && vmComplet();
  return '<div class="aw-champ"><p class="aw-tag">' + (VMV.apercu ? "Fin de l'aperçu" : "✅ Tu as voté !") + '</p><h4>Merci !</h4><p class="info">' + (der ? "🏁 Tu étais le dernier : " + vmNbJoueurs() + " ont voté, le vote est fermé. Les résultats sont arrivés !" : (VMV.apercu ? "Aperçu : rien n'a été envoyé." : "Tu peux revoter jusqu'au 30 juin (le dernier compte).") + " Résultats le 1<sup>er</sup> juillet dans 🎮 Jeux › 🏆 Classement, ou dès que tout le monde a voté.") + "</p>" +
    (der || VMV.apercu ? '<button class="btn acc" type="button" data-vm="res">📊 Voir les résultats' + (der ? "" : " (inventés)") + "</button>" : "") + '<button class="btn" type="button" data-vm="fermer">Fermer ✓</button></div>';
}

/* ---------- les résultats ---------- */
function vmResInventes() {
  const h = s => { let x = 11; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 9973; return x; }, mel = (l, g) => l.slice().sort((a, b) => h(g + a) - h(g + b)), ch = {};
  const noms = (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"]).slice(0, 5), RY = Object.keys(VM_RY);
  noms.forEach((n, i) => { const J = f => juInvente(f, VM_CARTES, (l, k) => mel(l, n + k)), s = awSimuler(vmJeux(), mel(vmJeux(), n));
    ch[n] = { a: J("a"), b: J("b"), c: { d: s.d, r: s.r, t: null }, rv: mel(Object.keys(VM_RDV), n), ry: Object.fromEntries(Object.keys(VM_RDV).map((k, x) => [k, RY[h(n + k) % 7 > 4 ? 1 + h(k + n) % 2 : 0]])) }; });
  const V = Object.values(ch), jury = f => juResultat(V.map(v => v[f]), f, VM_CARTES);
  const s = Object.fromEntries(vmJeux().map(c => [c, { c, v: 0, n: 0, champ: 0 }])); V.forEach(v => { v.c.d.forEach(d => { s[d[0]].n++; s[d[1]].n++; s[d[2]].v++; }); s[v.c.d[v.c.d.length - 1][2]].champ++; });
  const rv = Object.keys(VM_RDV).map(j => { const o = { j, pts: 0, or: 0, mois: 0, moins: 0, change: 0 }; V.forEach(v => { const i = v.rv.indexOf(j); o.pts += 4 - i; if (!i) o.or++; o[v.ry[j]]++; }); return o; }).sort((a, b) => b.pts - a.pts);
  return { participants: V.length, a: jury("a"), b: jury("b"), c: { n: V.length, l: Object.values(s).map(x => ({ c: x.c, pct: Math.round(100 * x.v / x.n), champ: x.champ })).sort((a, b) => b.pct - a.pct) }, rv: { n: V.length, l: rv }, invente: true, chacun: ch };
}
function htmlVmRes(r, ch, manquent) {
  if (!r || !r.participants) return '<p class="info">Personne n\'a voté.</p>';
  const rien = '<p class="info">Personne n\'a répondu à cette partie.</p>', pct = x => x.pct + " % de duels gagnés";
  return '<p class="info">' + juPl(r.participants, "pilote a", "pilotes ont") + " voté." + (r.invente ? " <b>Résultats inventés (aperçu).</b>" : "") + "</p>" +
    juHtmlRes("a", r.a) + juHtmlRes("b", r.b) + '<div class="aw-rs vm-r"><h5>🎮 Le jeu préféré</h5>' + (!r.c.n ? rien : juPodium(r.c.l, vmImgJeu, vmNomJeu, pct) + juListe(r.c.l, vmNomJeu, x => x.pct + " %", x => x.pct / 100)) + "</div>" +
    '<div class="aw-rs vm-r"><h5>📅 Les rendez-vous de chaque mois</h5>' + '<ol class="vm-rdv">' + r.rv.l.map((x, i) => "<li><i>" + JU_MED[i] + '</i><img src="' + vmImgRdv(x.j) + '" alt="" loading="lazy"><div><b>' + esc(vmNomRdv(x.j)) + "</b><small>" + (r.rv.n ? x.pts + " pts · " : "") + Object.keys(VM_RY).map(k => VM_RY[k].split(" ")[0] + " " + x[k]).join(" &nbsp; ") + "</small></div></li>").join("") + '</ol><p class="info">' + Object.values(VM_RY).join(" · ") + " : le nombre de pilotes qui le demandent.</p></div>" +
    htmlVmChacun(ch || r.chacun, manquent);
}
let VM_QUI = "";
function htmlVmChacun(ch, manquent) {
  if (!ch || typeof ch !== "object") return "";
  const noms = Object.keys(ch).filter(n => ch[n] && typeof ch[n] === "object").sort((a, b) => a.localeCompare(b)); if (!noms.length) return "";
  if (noms.indexOf(VM_QUI) < 0) VM_QUI = noms[0];
  const V = (t, L, cols) => '<p class="vt-cat">' + t + "</p>" + (L ? vtVignettes(L, false, cols) : '<p class="vt-rien">partie passée</p>');
  return '<section class="vt-chacun vm-chacun" aria-label="Le vote de chacun"><p class="vt-t"><b>🗳️ Le vote de chacun</b> <small>touche un nom</small></p>' + vtNoms(noms, VM_QUI, "vm") +
    noms.map(n => { const v = ch[n]; return '<div class="vt-son" data-vt-son="' + esc(n) + '"' + (n === VM_QUI ? "" : " hidden") + ">" + juVignettes(v.a, "a", VM_CARTES, 7) + juVignettes(v.b, "b", VM_CARTES, 7) +
      V("🎮 Ses jeux préférés", v.c ? awTopDe(v.c.d, v.c.r, v.c.t, 5, vmJeux()).map(x => ({ img: vmImgJeu(x.c), nom: vmNomJeu(x.c), pl: x.pl, eq: x.eq })) : null, 3) + V("📅 Ses rendez-vous", v.rv ? v.rv.map((k, i) => ({ img: vmImgRdv(k), nom: vmNomRdv(k), pl: i + 1 })) : null, 4) + "</div>"; }).join("") + vtSans(manquent, noms) + "</section>";
}
function vmHtmlRes() {
  const S = VMS.srv, r = VMV.apercu ? vmResInventes() : S && S.res;
  return (VMV.annonce ? '<p class="aw-tag">📣 Les résultats sont arrivés' + (vmComplet() && vmAuj() <= VM.ferme ? " : " + vmNbJoueurs() + " ont voté" : "") + "</p>" : "") + vmTete("📊 Les résultats", "janvier → juin 2027") +
    (VMV.apercu ? '<button type="button" class="aw-lien" data-vm="retour">‹ Retour</button>' : "") + (r ? htmlVmRes(r, VMV.apercu ? null : S.chacun, VMV.apercu ? null : S.manquent) : '<p class="info">' + (vmPhase() === "res" ? "Chargement…" : "Les résultats arrivent le 1<sup>er</sup> juillet.") + "</p>") +
    (VMV.apercu ? "" : '<button class="btn acc vn-ferme" type="button" data-vm="fermer">Fermer ✓</button>');
}
/** 📊 dans 🎮 Jeux › Classement, dès les résultats : en haut tout juillet, puis en bas jusqu'à la fin de 2027 */
function htmlVoteMiStats(bas) {
  const a = vmAuj(); if (typeof D === "undefined" || !D || vmPhase() !== "res" || a > 20271231 || (!!bas !== (a > VM.statsHaut))) return "";
  const S = VMS.srv, corps = s => "<h4>🗳️ Le vote de mi-saison <small>janvier → juin 2027</small></h4>" + (s && s.res ? htmlVmRes(s.res, s.chacun, s.manquent) : '<p class="info">Chargement…</p>');
  if (!S || !S.res) vmCharger().then(s => { const el = document.getElementById("vm-stats"); if (el && s && s.res) el.innerHTML = corps(s); });
  return '<section class="jx-bloc aw-stats vm-stats" id="vm-stats" data-jxb="vm-stats">' + corps(S) + "</section>";
}

/* ---------- les gestes ---------- */
function vmAller(e) { const V = VMV; V.pile.push(JSON.stringify({ etape: V.etape, a: V.a, b: V.b, c: V.c, rv: V.rv, ry: V.ry })); V.etape = e; if (e === "c" && !V.c) V.c = awTournoi(vmJeux()); if (e === "c" && V.c.champ) V.etape = awRepEtat(V.c).duel ? "cR" : "cF"; }
/** le choix en cours de l'écran (podium d'un critère, classement des rendez-vous) et sa taille */
function vmSel() { const V = VMV, e = V.etape; if (/^[ab]\d$/.test(e)) { const k = JU_CRIT[e[0]][+e[1]][0]; return [V[e[0]].k[k] = V[e[0]].k[k] || [], 3]; } return e === "rv" ? [V.rv, 4]: null; }
function vmClic(ev, ov) {
  const V = VMV, e = V.etape, f = e[0];
  if (/^[abc]T$/.test(e) && t5Clic(ev, ov.querySelector(".vm-corps"), V.ed, vmT(f))) return;
  const b = ev.target.closest("[data-vm], [data-vm-pick], [data-ju-sel], [data-vm-ry]"); if (!b || !ov.contains(b) || b.disabled) return;
  const a = b.dataset.vm;
  if (b.dataset.juSel) { const S = vmSel(); if (!S) return;
    if (juToucher(ov, b.dataset.juSel, S[0], S[1], (L, plus) => { if (S[1] === 4 && plus && L.length === 3) L.push(Object.keys(VM_RDV).find(k => L.indexOf(k) < 0)); }) && /^[ab]\d$/.test(e)) delete V[f].t;   // rendez-vous : le dernier se place tout seul ; un critère changé : le top 7 se recalcule
    return; }
  if (b.dataset.vmRy) { const k = b.dataset.vmK, r = b.dataset.vmRy; if (V.ry[k] === r) delete V.ry[k]; else V.ry[k] = r;
    b.parentElement.querySelectorAll("[data-vm-ry]").forEach(x => x.setAttribute("aria-pressed", String(V.ry[k] === x.dataset.vmRy))); return; }
  if (b.dataset.vmPick) { if ((e !== "c" && e !== "cR") || ov.querySelector(".vn-c.pris")) return;   // un seul choix à la fois
    vmAller(e); b.classList.add("pris"); ov.querySelectorAll(".vn-c").forEach(x => { if (x !== b) x.classList.add("perdu"); });
    setTimeout(() => { if (e === "c") awChoisir(V.c, b.dataset.vmPick); else awRepChoisir(V.c, b.dataset.vmPick); V.etape = !V.c.champ ? "c" : awRepEtat(V.c).duel ? "cR" : "cF"; if (ov.isConnected) vmRendre(ov); }, ANIM ? 260 : 0); return; }
  if (a === "go") { VMV = vmNeuf(V.apercu); VMV.etape = "a0"; }
  else if (a === "ok") { const S = vmSel(); if (!S || S[0].length !== S[1]) return; vmAller(/^[ab]\d$/.test(e) ? (e[1] === "3" ? f + "F" : f + (+e[1] + 1)) : "envoi"); }
  else if (a === "passer") { vmAller(f === "a" ? "b0" : f === "b" ? "c" : e === "rv" ? "envoi" : "rv"); if (f === "a" || f === "b") V[f] = { k: {} }; else if (e === "c") V.c = null; else { V.rv = []; V.ry = {}; } }
  else if (a === "annuler") { const p = V.pile.pop(); if (p) Object.assign(V, JSON.parse(p)); }
  else if (a === "top" || a === "top5") { V.ed = (f === "c" ? awTop5(V.c) : juTop(V[f], VM_CARTES, 7)).slice(); V.etape = f + "T"; }
  else if (a === "top5ok" || a === "top5non") { const T = V[f]; if (a === "top5non") delete T.t; else if (V.ed.length !== (f === "c" ? 5 : 7)) return; else T.t = V.ed.slice(); V.etape = f + "F"; }
  else if (a === "suite") vmAller(f === "a" ? "b0" : f === "b" ? "c" : "rv");
  else if (a === "res") { V.retour = e; V.etape = "res"; }
  else if (a === "retour") V.etape = V.retour || "intro";
  else if (a === "envoyer") { vmEnvoyer(ov, b); return; }
  else if (a === "fermer") { ov.querySelector(".rg-x").click(); return; }
  vmRendre(ov);
}
async function vmEnvoyer(ov, b) {
  if (vmSansEnvoi()) { VMV.etape = "merci"; vmRendre(ov); return; }
  b.disabled = true; b.textContent = "Envoi…";
  const r = await posterAdmin(Object.assign({ action: "voteMi", op: "voter" }, vmCorps()));
  if (r && r.ok) { if (r.voteMi) { VMS.srv = r.voteMi; VMS.t = Date.now(); } try { stock.set("versus.vmVote2027", "1"); if (vmComplet()) stock.set("versus.vmRes2027", "1"); } catch (e) { }
    toast(r.message || "Vote enregistré."); VMV.etape = "merci"; if (ov.isConnected) vmRendre(ov); vmPoser(); try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { } }
  else { toast((r && r.message) || "Envoi impossible : réessaie."); b.disabled = false; b.textContent = "🗳️ Envoyer mon vote"; }
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-vm-ouvrir]")) ouvrirVoteMi();
  else if (ev.target.closest("[data-vm-res]")) ouvrirVoteMi({ etape: "res" });
});
/* le bandeau suit l'onglet (comme les autres votes) */
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); vmPoser(); return r; }; }
