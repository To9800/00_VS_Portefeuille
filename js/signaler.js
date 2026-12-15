/* =====================================================================================================
   🐞 « UN SOUCI PENDANT LA PARTIE ? » (Théo, 10/12/2026)
   Un petit lien gris, discret, sous le résultat d'un jeu (jamais pendant la partie). Il ouvre un volet avec 6 cases à toucher
   (+ un mot facultatif). Ça part au serveur (action « bug », versus/API.js › vsSignalerBug_) : une ligne dans l'onglet « Bugs »
   du classeur Versus + un mail à Théo. Joint tout seul : le jeu, la version, le modèle de téléphone. Jamais un montant.
   Pour que ce soit du vrai : le lien n'existe qu'à la fin d'une vraie partie, et un seul envoi par partie.
   SIG_JOUEURS = true (10/12/2026) : tout le monde ; l'admin en « vue joueur » envoie quand même, marqué « essai admin ».
   ===================================================================================================== */
const SIG_JOUEURS = true;   // 10/12/2026 (Théo, après son essai reçu par mail et dans l'onglet Bugs) : ouvert à tout le monde
const SIG_CHOIX = [
  ["rame", "🐢", "Ça ramait"], ["geste", "👆", "Mon geste ne marchait pas"], ["score", "🔢", "Score faux / pas compté"],
  ["ecran", "📱", "Écran coupé ou mal affiché"], ["fige", "🧊", "Ça a figé ou planté"], ["compris", "🤔", "Je n'ai pas compris"]
];   // ✏️ 10/12 (Théo) : + une zone libre, pour ce qui n'est dans aucune case (elle suffit seule)
const SIG_ENVOYES = new Set();   // une partie = un envoi au plus (clé de la partie)

function sigVisible() { try { return SIG_JOUEURS || (typeof roleAdminServeur === "function" && roleAdminServeur()); } catch (e) { return false; } }

/** le lien, à glisser sous le résultat : jeu = « avent · flocons », lib = nom lisible, partie = identifiant de la partie */
function sigLien(jeu, lib, partie) {
  if (!sigVisible()) return "";
  const k = String(partie || jeu + "|" + Date.now());
  if (SIG_ENVOYES.has(k)) return '<p class="sig-merci">🐞 Souci signalé, merci !</p>';
  return '<button type="button" class="sig-lien" data-sig="' + esc(jeu) + '" data-sig-lib="' + esc(lib || jeu) + '" data-sig-k="' + esc(k) + '" title="Un souci pendant la partie ?" aria-label="Un souci pendant la partie ? Le signaler">🐞 Un souci pendant la partie ?</button>';
}

function sigOuvrir(b) {
  document.querySelectorAll(".sig-ov").forEach(x => x.remove());
  const jeu = b.dataset.sig, lib = b.dataset.sigLib, k = b.dataset.sigK;
  const o = document.createElement("div"); o.className = "sig-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Signaler un souci");
  o.innerHTML = '<div class="sig-f"><div class="sig-poi" aria-hidden="true"></div><h3>🐞 Qu\'est-ce qui n\'allait pas ?</h3><small>' + esc(lib) + " · touche ce qui correspond, ou écris-le en dessous.</small>" +
    '<div class="sig-chips">' + SIG_CHOIX.map(c => '<button type="button" class="sig-chip" aria-pressed="false" data-sig-c="' + c[0] + '"><span aria-hidden="true">' + c[1] + "</span> " + esc(c[2]) + "</button>").join("") + "</div>" +
    '<label class="sig-l" for="sig-mot">✏️ Autre chose, ou un détail ? <small>(facultatif)</small></label><textarea id="sig-mot" class="sig-mot" maxlength="300" rows="2" placeholder="Ex. : « le flocon doré ne compte pas »"></textarea>' +
    '<button type="button" class="btn acc sig-go" disabled>Envoyer à Théo</button><button type="button" class="sig-x">Annuler</button>' +
    '<p class="sig-auto">Envoyé avec : le jeu, la version et le modèle de téléphone. Jamais un montant.</p><p class="sig-msg" aria-live="polite"></p></div>';
  document.body.appendChild(o);
  const go = o.querySelector(".sig-go"), choisis = () => [...o.querySelectorAll('.sig-chip[aria-pressed="true"]')], mot = () => o.querySelector(".sig-mot").value.trim();
  const majGo = () => { go.disabled = !choisis().length && mot().length < 3; };   // une case OU quelques mots écrits
  o.querySelector(".sig-mot").addEventListener("input", majGo);
  const fermer = () => o.remove();
  o.addEventListener("click", ev => {
    ev.stopPropagation();
    if (ev.target === o || ev.target.closest(".sig-x")) return fermer();
    const c = ev.target.closest(".sig-chip");
    if (c) { c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true"); majGo(); }
  });
  go.addEventListener("click", async ev => {
    ev.stopPropagation();
    const l = choisis().map(c => SIG_CHOIX.find(x => x[0] === c.dataset.sigC)[2]), libre = mot().slice(0, 300);
    if (!l.length && libre.length < 3) return;
    const essai = typeof simulation === "function" && simulation();
    const texte = (essai ? "[essai admin, vue joueur] " : "") + (l.length ? l.join(" · ") + (libre ? " — « " + libre + " »" : "") : "« " + libre + " »");
    go.disabled = true; go.textContent = "Envoi…";
    let r = null;
    try {
      const cle = stock.get(CLES.cle), url = apiUrl();
      r = await envoyerApi(url, { cle: cle, action: "bug", texte: texte, ecran: jeu, version: (window.VERSUS_VERSION || {}).app || "", appareil: window.Mouchard && Mouchard.appareil ? Mouchard.appareil() : "" }, 20000);
    } catch (e) { r = { ok: false, message: e && e.message }; }
    if (r && r.ok) {
      SIG_ENVOYES.add(k);
      document.querySelectorAll('.sig-lien[data-sig-k="' + CSS.escape(k) + '"]').forEach(x => x.outerHTML = '<p class="sig-merci">🐞 Souci signalé, merci !</p>');
      o.querySelector(".sig-f").innerHTML = '<div class="sig-ok"><i aria-hidden="true">✅</i><h3>Merci !</h3><p>Théo l\'a reçu. On regarde ça vite.</p><button type="button" class="btn acc sig-x">Fermer</button></div>';
    } else {
      go.disabled = false; go.textContent = "Envoyer à Théo";
      o.querySelector(".sig-msg").textContent = (r && r.message) || "📴 Pas envoyé : réessaie quand le réseau revient.";
    }
  });
}

// capture : le toucher sur le lien ne relance jamais la partie (le voile de fin écoute les clics)
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest(".sig-lien");
  if (!b) return;
  ev.stopPropagation(); ev.preventDefault(); sigOuvrir(b);
}, true);
["pointerdown", "touchstart", "keydown", "keyup"].forEach(t => document.addEventListener(t, ev => { if (ev.target.closest && ev.target.closest(".sig-lien, .sig-ov")) ev.stopPropagation(); if (t === "keydown" && ev.key === "Escape") { const o = document.querySelector(".sig-ov"); if (o) { ev.stopPropagation(); ev.preventDefault(); o.remove(); } } }, true));   // ⌨️ Échap ferme le volet (relecture « joueur », 10/12)   // ni le jeu ni ses raccourcis clavier ne voient ces gestes

/* ---------- ✅ « Ton souci est corrigé » (Théo, 10/12/2026 ; serveur V181, champ mesCorriges) ----------
   Quand Théo (ou Claude) marque « Corrigé » un signalement dans l'onglet Bugs, son auteur voit UNE fois, à sa prochaine ouverture,
   une petite carte en bas : « ✅ Ton souci du 12/12 est corrigé, merci ! » (+ le jeu et la correction en une ligne). « 👍 Super » la ferme pour de bon.
   Jamais en vue joueur / simulation, jamais pendant un jeu ouvert (elle attend la prochaine ouverture). */
const SIG_VUS = "versus.bugsCorrigesVus";
function sigCorrigesAVoir() {
  try {
    if (typeof D === "undefined" || !D || !Array.isArray(D.mesCorriges) || !D.mesCorriges.length) return [];
    if (typeof simulation === "function" && simulation()) return [];
    const vus = JSON.parse(stock.get(SIG_VUS) || "[]");
    return D.mesCorriges.filter(c => c && c.id && !vus.includes(c.id)).slice(0, 3);
  } catch (e) { return []; }
}
let SIG_CORR_ESSAIS = 0;
const sigOu = o => String(o || "").replace(/^avent · /, "jeu de l'Avent · ").replace(/^grand · /, "grand jeu · ").replace(/^petit · /, "petit jeu · ");
function sigCorriges() {
  if (document.querySelector(".sig-corr")) return;
  const l = sigCorrigesAVoir(); if (!l.length) return;
  // jamais par-dessus un jeu, un volet ou une fenêtre (révélation, tuto, règles, tour de chauffe…) : on réessaie un peu plus tard
  if ([...document.querySelectorAll(".sig-ov, .avj-voile:not([hidden]), .hib-ov, .ver-ov, .cho-ov, .fu-ov, .grp-ov, .pj-ov, .cq-ov, .an-ov, .mt-ov, .cr-ov, .cf-ov, .tr-ov, .revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov, .pt-ov, [role=dialog][aria-modal=true]")].some(e => !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden")) {   // seulement ce qui est vraiment à l'écran
    if (++SIG_CORR_ESSAIS < 40) setTimeout(() => { try { sigCorriges(); } catch (e) { } }, 5000); return; }
  const ligne = c => '<li><b>' + esc("Ton souci du " + c.quand) + "</b>" + (c.ou ? " · " + esc(sigOu(c.ou)) : "") + (c.fix ? "<small>" + esc(c.fix) + "</small>" : "") + "</li>";
  const d = document.createElement("div"); d.className = "sig-corr"; d.setAttribute("role", "status");
  d.innerHTML = '<span class="sig-corr-i" aria-hidden="true">✅</span><div><p class="sig-corr-t">' + (l.length > 1 ? "Tes soucis signalés sont corrigés, merci !" : "Ton souci signalé est corrigé, merci !") + '</p><ul>' + l.map(ligne).join("") + '</ul></div><button class="btn acc sig-corr-ok" type="button">👍 Super</button>';
  document.body.appendChild(d);
  d.querySelector(".sig-corr-ok").addEventListener("click", () => {
    try { const vus = JSON.parse(stock.get(SIG_VUS) || "[]"); l.forEach(c => { if (!vus.includes(c.id)) vus.push(c.id); }); stock.set(SIG_VUS, JSON.stringify(vus.slice(-60))); } catch (e) { }
    d.remove();
  });
}
