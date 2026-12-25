/* Versus · 🌀 LA PORTE D'ENTRÉE JOUEUR DE « LA GUERRE DES FAILLES » (l'Avent de décembre 2027) · 09/12/2026
   ------------------------------------------------------------------------------------------------------------
   Ce petit fichier est chargé au démarrage, chez tout le monde. Il ne contient AUCUN jeu, aucun texte de faille, aucun dessin du calendrier :
   · le verrou FA_JOUEURS (le seul endroit où il vit ; avant, dans js/29-failles.js, qu'un joueur ne charge jamais : il n'aurait donc
     jamais vu de porte) ;
   · chargerFailles : le chargement à la demande de js/29-failles.js (et ses photos et jeux préférés, 44 et 45), puis js/30-failles-evts.js (les 5 événements), puis
     js/33-failles-finale.js (le Réveil du Fléau) ; sorti de js/admin.js pour servir aussi aux joueurs ;
   · la carte « 🌀 La guerre des Failles » de 🎮 Jeux › Jouer (là où était le grand jeu du mois : décembre 2027 n'en a pas, Théo 05/12/2026)
     et sa ligne dans l'affichette du 1er décembre 2027.
   ✅ FA_JOUEURS = true : ouvert à tous (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne s'affiche qu'à la bonne date »).
   🗓️ Avant le 1er décembre 2027 : rien n'est visible pour un joueur, et aucun fichier des Failles n'est demandé (fpeVisible). La carte apparaît seulement du 1er au 31 décembre 2027 (heure du serveur, Paris) ; du 1er au 20 elle ouvre le
   calendrier, du 21 au 23 elle mène droit au combat contre le Fléau (calendrier derrière), le 24 au dénouement, du 25 au 31 on revoit tout.
   Test : outils-tests/tfailles-entree.js */
"use strict";
let FA_JOUEURS = true;   // ouvert à tous, Théo, 12/12/2026 (rien avant le 1/12/2027 : fpeVisible, faPourJoueurs) ; le reste des Failles lit ce même drapeau
const FPE = { debut: 20271201, fin: 20271231, fleau: 21, finFleau: 23, derniere: 24 };
/** aujourd'hui (aaaammjj), à l'heure du serveur dès qu'il a répondu (la même horloge que les Failles : faNum) */
function fpeNum() { try { if (typeof semNum === "function") return semNum(); } catch (e) { } try { return typeof aventNum === "function" ? aventNum() : aujNum(); } catch (e) { return 0; } }
/** la porte est là : Failles ouvertes aux joueurs ET décembre 2027 */
function fpeVisible() { try { const n = fpeNum(); return FA_JOUEURS === true && n >= FPE.debut && n <= FPE.fin; } catch (e) { return false; } }
/** la faille du jour (1..24) pas encore ouverte sur cet appareil : la pastille « à faire » de 🎮 Jeux */
function fpeAFaire() {
  try { if (!fpeVisible()) return false; const j = fpeNum() % 100; if (j < 1 || j > FPE.derniere) return false;
    const l = JSON.parse(stock.get("versus.faOuvertes") || "[]"); return !(Array.isArray(l) && l.includes(j)); } catch (e) { return false; }
}
/** 🌀 charge les Failles à la demande (une seule fois) ; apres() une fois les 3 fichiers prêts, echec() si l'un ne répond pas.
 *  Deux demandes pendant le chargement : chacune est servie à la fin (aucun bouton ne reste bloqué sur « ⏳ »). */
const FPE_ATTENTE = [];
function chargerFailles(apres, echec) { try {
  if (typeof faOuvrir === "function" && typeof faFinBandeau === "function") { apres(); return; }
  FPE_ATTENTE.push([apres, echec]); if (window.__faCharge) return; window.__faCharge = true;
  const v = encodeURIComponent((self.VERSUS_VERSION || {}).app || ""), servir = k => FPE_ATTENTE.splice(0).forEach(x => { try { if (x[k]) x[k](); } catch (e) { console.error(e); } });
  const ko = () => { window.__faCharge = false; try { toast("La guerre des Failles ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } servir(1); };
  const un = (f, suite) => { if (f === "29-failles" ? typeof faOuvrir === "function" : f === "44-failles-photos" ? typeof FA_PHOTOS !== "undefined" : f === "45-failles-preferes" ? typeof FA_RECOUD !== "undefined" : f === "30-failles-evts" ? typeof faEvtOuvrir === "function" : false) { suite(); return; }   // déjà là (un essai précédent à moitié réussi)
    const s = document.createElement("script"); s.src = "js/" + f + ".js?v=" + v; s.onload = suite; s.onerror = ko; document.head.appendChild(s); };
  un("29-failles", () => un("44-failles-photos", () => un("45-failles-preferes", () => un("30-failles-evts", () => un("33-failles-finale", () => {   // ⚡ puis ses 5 événements, 💀 puis la grande finale
    window.__faCharge = false;
    try { if (typeof ouvrirVerrous === "function") ouvrirVerrous(); } catch (e) { /* 🎮 verrous : jamais bloquant */ }
    servir(0); })))));
} catch (e) { /* jamais bloquant */ } }
/** la phase du jour : « calendrier » (1-20), « fleau » (21-23), « denouement » (24), « fini » (25-31) */
function fpePhase() { const j = fpeNum() % 100; return j >= FPE.fleau && j <= FPE.finFleau ? "fleau" : j === FPE.derniere ? "denouement" : j > FPE.derniere ? "fini" : "calendrier"; }
/** 🎮 Jeux › Jouer : la grande carte (rien si la porte est fermée) */
function fpeHtml() {
  if (!fpeVisible()) return "";
  const j = fpeNum() % 100, ph = fpePhase(); let l = []; try { l = JSON.parse(stock.get("versus.faOuvertes") || "[]"); } catch (e) { l = []; }
  const ouverte = Array.isArray(l) && l.includes(j);
  const T = {
    calendrier: ["🌀", "La guerre des Failles", "une faille par jour, du 1er au 24 décembre", ouverte ? "✅ Faille du " + j + " ouverte : rejoue-la jusqu'au 24" : "✨ La faille du " + j + " t'attend aujourd'hui", "🌀 Ouvrir les failles"],
    fleau: ["💀", "Le Fléau se réveille", "combat final tous ensemble, du 21 au 23 décembre", "⚔️ Chacun frappe : la barre de vie est commune" + (ouverte ? "" : " · ✨ la faille du " + j + " t'attend aussi"), "⚔️ Combattre le Fléau"],
    denouement: ["🌀", "Le Réveil du Fléau", "la dernière faille, le 24 décembre", "🌀 Le dénouement : le Fléau est-il tombé ?", "🌀 Ouvrir la faille du 24"],
    fini: ["🌀", "La guerre des Failles", "refermée le 24 décembre", "👑 Revois ton calendrier, tes scores et le Roi des Failles", "🌀 Revoir les failles"]
  }[ph];
  return '<section class="jxf jxf-ouvert fpe' + (ph === "fleau" ? " fpe-fleau" : "") + '" aria-label="' + esc(T[1]) + '">' +
    jxTeteCarte("🌀 L'Avent des Failles", "décembre 2027 · à la place du grand jeu du mois · ne compte pas au classement 🎮") +
    '<div class="jxf-l fpe-l"><span class="jxf-i fpe-i" aria-hidden="true">' + T[0] + '</span><span class="jxf-t"><b>' + esc(T[1]) + "</b><small>" + esc(T[2]) + '</small><small class="jxf-d">' + esc(T[3]) + "</small></span></div>" +
    '<button type="button" class="btn acc fpe-b" data-fpe="' + ph + '">' + esc(T[4]) + "</button></section>";
}
/** ouvre les Failles (chargées à la demande) ; du 21 au 23, droit au combat (le calendrier reste derrière, « ✕ » y ramène) */
function fpeOuvrir(b) {
  if (!fpeVisible()) return;
  const lib = b ? b.textContent : ""; if (b) { b.disabled = true; b.textContent = "⏳ Les failles s'ouvrent…"; }
  const rendre = () => { if (b) { b.disabled = false; b.textContent = lib; } };
  chargerFailles(() => { rendre(); if (typeof ouvrirFailles !== "function") return; ouvrirFailles();
    try { if (fpePhase() === "fleau" && typeof fafCombat === "function" && fafCombat() && typeof fafOuvrirCombat === "function")
      fafOuvrirCombat(() => { const o = document.querySelector(".fa-ov"); if (o && o.redessiner) o.redessiner(); }); } catch (e) { console.error(e); } }, rendre);
}
document.addEventListener("click", e => { const b = e.target && e.target.closest && e.target.closest("[data-fpe]"); if (b && !b.disabled) fpeOuvrir(b); });
/** 📬 l'affichette du 1er décembre 2027 : une ligne « l'Avent des Failles commence » à la place du grand jeu qui s'ouvre */
function fpeAffichette(box, o) {
  try { if (!box || !fpeVisible() || box.querySelector(".fpe-aff")) return; const row = box.querySelector(".btn-row");
    const d = document.createElement("div"); d.className = "f1-gj fpe-aff";
    d.innerHTML = '<span class="f1-gj-k">🌀 L\'Avent des Failles commence</span><div class="f1-gj-l"><span class="f1-gj-i" aria-hidden="true">🌀</span><span><b>La guerre des Failles</b>' +
      "<small>Une faille par jour jusqu'au 24, puis le Fléau à battre tous ensemble. Pas de grand jeu ce mois-ci : ce sont les Failles.</small></span></div>" +
      '<div class="f1-gj-b"><button type="button" class="btn acc" data-fpe-aff>🌀 Ouvrir les failles</button></div>';
    box.insertBefore(d, row);
    d.querySelector("[data-fpe-aff]").addEventListener("click", () => { if (o) o.remove(); fpeOuvrir(null); });
  } catch (e) { /* jamais bloquant */ }
}
