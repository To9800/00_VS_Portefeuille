/* =====================================================================================================
   🐞 « UN SOUCI PENDANT LA PARTIE ? » (Théo, 10/12/2026)
   Un petit lien gris, discret, sous le résultat d'un jeu (jamais pendant la partie). Il ouvre un volet avec 6 cases à toucher
   (+ un mot facultatif). Ça part au serveur (action « bug », versus/API.js › vsSignalerBug_) : une ligne dans l'onglet « Bugs »
   du classeur Versus + un mail à Théo. Joint tout seul : le jeu, la version, le modèle de téléphone. Jamais un montant.
   Pour que ce soit du vrai : le lien n'existe qu'à la fin d'une vraie partie, et un seul envoi par partie.
   SIG_JOUEURS = false : seulement l'admin (même en « vue joueur », où l'envoi part quand même, marqué « essai admin »).
   ===================================================================================================== */
const SIG_JOUEURS = false;
const SIG_CHOIX = [
  ["rame", "🐢", "Ça ramait"], ["geste", "👆", "Mon geste ne marchait pas"], ["score", "🔢", "Score faux / pas compté"],
  ["ecran", "📱", "Écran coupé ou mal affiché"], ["fige", "🧊", "Ça a figé ou planté"], ["compris", "🤔", "Je n'ai pas compris"]
];
const SIG_ENVOYES = new Set();   // une partie = un envoi au plus (clé de la partie)

function sigVisible() { try { return SIG_JOUEURS || (typeof roleAdminServeur === "function" && roleAdminServeur()); } catch (e) { return false; } }

/** le lien, à glisser sous le résultat : jeu = « avent · flocons », lib = nom lisible, partie = identifiant de la partie */
function sigLien(jeu, lib, partie) {
  if (!sigVisible()) return "";
  const k = String(partie || jeu + "|" + Date.now());
  if (SIG_ENVOYES.has(k)) return '<p class="sig-merci">🐞 Souci signalé, merci !</p>';
  return '<button type="button" class="sig-lien" data-sig="' + esc(jeu) + '" data-sig-lib="' + esc(lib || jeu) + '" data-sig-k="' + esc(k) + '">🐞 Un souci pendant la partie ?</button>';
}

function sigOuvrir(b) {
  document.querySelectorAll(".sig-ov").forEach(x => x.remove());
  const jeu = b.dataset.sig, lib = b.dataset.sigLib, k = b.dataset.sigK;
  const o = document.createElement("div"); o.className = "sig-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Signaler un souci");
  o.innerHTML = '<div class="sig-f"><div class="sig-poi" aria-hidden="true"></div><h3>🐞 Qu\'est-ce qui n\'allait pas ?</h3><small>' + esc(lib) + " · touche ce qui correspond, c'est tout.</small>" +
    '<div class="sig-chips">' + SIG_CHOIX.map(c => '<button type="button" class="sig-chip" aria-pressed="false" data-sig-c="' + c[0] + '"><span aria-hidden="true">' + c[1] + "</span> " + esc(c[2]) + "</button>").join("") + "</div>" +
    '<input class="sig-mot" maxlength="200" placeholder="Un mot en plus ? (facultatif)" aria-label="Un mot en plus, facultatif">' +
    '<button type="button" class="btn acc sig-go" disabled>Envoyer à Théo</button><button type="button" class="sig-x">Annuler</button>' +
    '<p class="sig-auto">Envoyé avec : le jeu, la version et le modèle de téléphone. Jamais un montant.</p><p class="sig-msg" aria-live="polite"></p></div>';
  document.body.appendChild(o);
  const go = o.querySelector(".sig-go"), choisis = () => [...o.querySelectorAll('.sig-chip[aria-pressed="true"]')];
  const fermer = () => o.remove();
  o.addEventListener("click", ev => {
    ev.stopPropagation();
    if (ev.target === o || ev.target.closest(".sig-x")) return fermer();
    const c = ev.target.closest(".sig-chip");
    if (c) { c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true"); go.disabled = !choisis().length; }
  });
  go.addEventListener("click", async ev => {
    ev.stopPropagation();
    const l = choisis().map(c => SIG_CHOIX.find(x => x[0] === c.dataset.sigC)[2]), mot = o.querySelector(".sig-mot").value.trim().slice(0, 200);
    if (!l.length) return;
    const essai = typeof simulation === "function" && simulation();
    const texte = (essai ? "[essai admin, vue joueur] " : "") + l.join(" · ") + (mot ? " — « " + mot + " »" : "");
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
["pointerdown", "touchstart", "keydown", "keyup"].forEach(t => document.addEventListener(t, ev => { if (ev.target.closest && ev.target.closest(".sig-lien, .sig-ov")) ev.stopPropagation(); }, true));   // ni le jeu ni ses raccourcis clavier ne voient ces gestes
