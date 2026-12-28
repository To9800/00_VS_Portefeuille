/* Versus · 🏆 LE COFFRE DE LA COUPE (Théo, 08/12/2026) · la chasse finale de « La Coupe brisée », décembre 2027.
   Le CONTENU (la carte du coffre, sa position, l'énigme, la révélation) n'est JAMAIS dans l'appli ni dans ce dépôt public :
   tout vient du serveur (app_scripts/versus/Coffre.js et Eclats.js, privés), et seulement au bon moment.
   Règles de Théo :
   · la carte « 🏆 Le coffre de la Coupe » apparaît dans 🎮 Jeux › Jouer, juste sous la fouille, à partir du 5/12/2027 (rien avant : le serveur
     répond { coffre: null }) ; « 🗝️ Je pars à la recherche du coffre » s'ouvre dès qu'on a trouvé SON éclat de décembre, et pour tous le 20/12 ;
     fin le 31/12/2027 à 23 h 59 (Paris, horloge du serveur) ;
   · pas d'indice, pas de jauge : les signes gravés sur les éclats (et l'énigme, qui en est le lexique) suffisent ;
   · comme les trésors : 2 touchers pour lancer (le chrono part), ⏸️ pause / ▶️ reprise, pause toute seule quand on quitte l'appli ;
     l'énigme n'arrive qu'avec le départ ; on fouille n'importe laquelle des 12 cartes de 2027 (page Course de son mois, 📺 Visite) ;
     la position n'arrive QUE pendant la recherche et seulement pour la bonne carte (action coffreCarte) ; elle est oubliée à la pause ;
     le coffre ne se montre que de très près, au ras du sol (même règle que les trésors : majTresor, js/4-grandprix.js) ;
   · ⏱️ le PLUS RAPIDE à l'ouvrir (le moins de temps de recherche ; à temps égal, le premier arrivé) gagne la Légende 🏆 La Coupe reforgée
     (plaque + traînée) (Théo, 08/12/2026 : plus « le premier en temps réel », qui favorisait celui qui ouvre l'appli à minuit une).
     Le gagnant reste PROVISOIRE (« en tête ») jusqu'à la fin de la chasse : le 1/1/2028, ou plus tôt quand tous les pilotes l'ont ouvert
     (le serveur envoie final). Tous ceux qui l'ouvrent lisent la fin de l'histoire tout de suite, les autres le 1/1/2028.
     Son temps compte aussi pour la Légende 🗺️ Explorateur.
   🛠️ Aperçu admin (Réglages › Aperçus › 🗝️ Le coffre de la Coupe ; double sécurité apercuAutorise) : un EXEMPLE INVENTÉ, rien n'est envoyé.
   📅 Essai comme un joueur (Théo, 28/12/2026) : Réglages › Date par date › 2027 › décembre › 20 ou plus : mêmes écrans, signes et cachette inventés.
   ⏱️ Pendant la recherche, le chrono reste en haut de l'appli (coffreHaut) et sur chaque carte ouverte, en plein écran compris.
   Test : outils-tests/tcoffre.js */
"use strict";
const COFFRE_DEBUT = 20271205, COFFRE_TOUS = 20271220, COFFRE_FIN = 20271231, COFFRE_REV = 20280101, COFFRE_LU = 20280131;
let COFFRE = null, COFFRE_T = 0, COFFRE_AP = null, COFFRE_MODE = false, COFFRE_P = {}, COFFRE_QUITTE = false;
const COFFRE_SVG = '<svg viewBox="-14 -13 28 26"><path d="M-11 -2H11V10Q11 11.5 9.5 11.5H-9.5Q-11 11.5 -11 10Z" fill="#7A4A1E" stroke="#3A1E08" stroke-width="1"/><path d="M-11 -2Q-11 -10 0 -10Q11 -10 11 -2Z" fill="#9A5E26" stroke="#3A1E08" stroke-width="1"/>' +
  '<path d="M-11 -2H11M-7 -9.2V11.5M7 -9.2V11.5" stroke="#F2C94C" stroke-width="1.8"/><rect x="-2.6" y="-3.4" width="5.2" height="6" rx="1" fill="#F7CF55" stroke="#7A4A0C" stroke-width=".8"/><circle cy="-1" r="1" fill="#3A1E08"/><path d="M-9 -6Q-4 -8.6 2 -8.4" stroke="#FFE9A8" stroke-width="1" fill="none" stroke-linecap="round"/></svg>';
function coffreJour() { try { return typeof jxJour === "function" ? jxJour() : aujNum(); } catch (e) { return 0; } }
/** le serveur peut-il avoir quelque chose à dire ? (jamais avant le 5/12/2027, jamais en simulation) */
function coffrePossible() { const j = coffreJour(); return j >= COFFRE_DEBUT && j <= COFFRE_LU && typeof SOURCE !== "undefined" && SOURCE === "api" && !simulation(); }
function coffreDonnees() { if (!COFFRE_AP && coffreSimu()) coffreEssai(); return COFFRE_AP ? COFFRE_AP.C : COFFRE; }
/** 📅 l'admin s'est mis à une date de décembre 2027 (Date par date) : un essai complet, sur de l'inventé (Théo, 28/12/2026) */
function coffreSimu() { const j = coffreJour(); try { return j >= COFFRE_DEBUT && j <= COFFRE_LU && simulation() && apercuAutorise(); } catch (e) { return false; } }
/** ma recherche est commencée (en route ou en pause) et le coffre pas encore ouvert */
function coffreCherche() { const C = COFFRE_AP ? COFFRE_AP.C : COFFRE; return !!(C && C.etat === "ouvert" && C.lance && !C.trouve); }
async function chargerCoffre(force) {
  if (COFFRE_AP || !coffrePossible() || (!force && Date.now() - COFFRE_T < 60000)) return; COFFRE_T = Date.now();
  const r = await posterAdmin({ action: "coffre" }).catch(() => null); if (!r || !r.ok || COFFRE_AP) return;
  COFFRE = r.coffre ? Object.assign(r.coffre, { decal: typeof r.maintenant === "number" ? r.maintenant - Date.now() : 0 }) : null;
  if (!COFFRE || !COFFRE.actif) COFFRE_P = {};
  coffreRedessiner();
}
function coffreRedessiner() { coffreHaut(); try { if (typeof jxMajJouer === "function") jxMajJouer(); } catch (e) { } try { if (document.getElementById("gp-piste")) poserTresorDOM(document); } catch (e) { } }
/** secondes de recherche (périodes closes + période en cours), à l'heure du serveur */
function coffreChrono(C) { return !C ? 0 : (+C.cumul || 0) + (C.actif && C.depuis ? Math.max(0, (Date.now() + (C.decal || 0) - C.depuis) / 1000) : 0); }
/** ⏱️ le chrono en haut de l'appli, sur toutes les pages, tant que la recherche tourne (Théo, 28/12/2026) ; en plein écran, c'est la barre de la carte qui le montre */
function coffreHaut() {
  const top = document.querySelector("header.top"), C = COFFRE_AP ? COFFRE_AP.C : COFFRE, on = !!(C && C.actif && !C.trouve); let e = document.getElementById("cof-haut");
  document.documentElement.classList.toggle("cof-court", on && !!top);
  if (!on || !top) { if (e) e.remove(); return; }
  if (e) return;
  e = document.createElement("div"); e.id = "cof-haut"; e.className = "cof-haut"; e.setAttribute("role", "group"); e.setAttribute("aria-label", "Recherche du coffre en cours");
  e.innerHTML = '<button type="button" class="cof-h-v" data-cof-jeux aria-label="Revoir l\'énigme et les cartes">🏆 Coffre <span aria-hidden="true">⏱️</span> <b class="cof-t">' + dureeChrono(coffreChrono(C)) + '</b><small>énigme ›</small></button><button type="button" class="cof-h-p" data-cof-pause>⏸️ Pause</button>';
  top.appendChild(e);
}
/** 28/12/2026 (Théo : « l'énigme n'a aucun sens ») : le lexique des signes en liste, un signe par ligne, au lieu d'un pavé. Autre forme d'énigme : le texte tel quel */
function coffreEnigmeHTML(x) {
  const l = String(x || "").split(" · "), a = l[0].lastIndexOf(" : "), z = l[l.length - 1], f = z.indexOf(". "); if (l.length < 4 || a < 0 || f < 0) return esc(x || "");
  const s = [l[0].slice(a + 3)].concat(l.slice(1, -1), z.slice(0, f));
  // 28/12/2026 (Théo : « oui ») : les lignes de MES signes en couleur, les autres grisées (mais lisibles : un éclat raté peut être l'un d'eux). Aucun signe reconnu : rien n'est grisé
  const nu = t => String(t).replace(/\uFE0F/g, "").trim(), M = coffreSignes(), mes = (M && M.s || []).map(nu).filter(Boolean), aMoi = v => mes.some(m => nu(v).indexOf(m) === 0), tri = s.some(aMoi);
  return esc(l[0].slice(0, a)) + ' :<span class="cof-lex">' + s.map(v => "<span" + (!tri ? "" : aMoi(v) ? ' class="moi"' : ' class="non"') + ">" + esc(v) + "</span>").join("") + "</span>" +
    (tri ? '<small class="cof-leg"><b>En couleur</b> : tes signes. En gris : ceux que tu n\'as pas' + (M.n < 12 ? " (un éclat manqué peut en cacher un)" : "") + ".</small>" : "") + esc(z.slice(f + 2));
}
/** mes signes (les éclats trouvés de MA Coupe ; à l'essai : des signes inventés) */
function coffreSignes() { if (COFFRE_AP) return { s: COFFRE_EX.signes, n: COFFRE_EX.signes.length }; try { const c = typeof coupeDonnees === "function" ? coupeDonnees() : null; return c && c.eclats ? { s: c.eclats.filter(e => e.etat === "trouve" && e.symbole).map(e => e.symbole), n: c.n || 0 } : null; } catch (e) { return null; } }
function coffreNomCarte(ci) { const G = typeof GPS !== "undefined" && GPS[ci]; return G ? G.drap + " " + (G.ville || G.gp) : ci; }
function coffreJourTxt(j) { try { return jxJ(j, true); } catch (e) { return (j % 100) + "/" + (Math.floor(j / 100) % 100); } }

/* ---------- 🎮 Jeux › Jouer : la carte du coffre ---------- */
/** la règle en 4 étapes (Théo, 27/12/2026 : « pour le coffre, j'ai pas compris comment ça fonctionne ») */
function coffreEtapes() { return '<ol class="ori-et cof-et">' + [["🧩", "Toute l'année 2027 :", "chaque fouille du mois te donne un éclat de la Coupe, avec un signe gravé dessus. Garde-les : ce sont tes seuls indices."],
  ["🗝️", "En décembre :", "touche le bouton, le chrono part et une énigme s'affiche. Elle explique ce que veulent dire les signes."],
  ["🗺️", "Trouve la bonne carte :", "il n'y a qu'un seul coffre, sur une seule des 12 cartes de 2027. Tes signes disent laquelle, et à quel endroit : pas besoin de les fouiller toutes. Ouvre-la, zoome au ras du sol, à l'intérieur ou à l'extérieur de la piste, et touche le coffre."],
  ["🏆", "Le plus rapide gagne", "la Légende « La Coupe reforgée ». Seul ton temps de recherche compte ; la pause arrête le chrono."]].map(x => '<li><i aria-hidden="true">' + x[0] + "</i><span><b>" + x[1] + "</b> " + x[2] + "</span></li>").join("") + "</ol>"; }
/** ceux qui l'ont ouvert, du plus rapide au plus lent (le serveur les envoie déjà triés ; tri stable : à temps égal, le premier arrivé) */
function coffreTrouveurs(C) { return (C.trouveurs || []).map((x, i) => ({ x, i })).sort((a, b) => ((typeof a.x.s === "number" ? a.x.s : 1e12) - (typeof b.x.s === "number" ? b.x.s : 1e12)) || a.i - b.i).map(o => o.x); }
/** « en tête (provisoire) » tant que la chasse n'est pas finie, « gagnant » ensuite (final du serveur, ou chasse finie) */
function coffreFinal(C) { return !!(C && (C.final || C.etat === "fini")); }
function coffreTrouveursHTML(C) {
  const l = coffreTrouveurs(C), moi = moiVrai() || "", fin = coffreFinal(C);
  if (!l.length) return '<small class="cof-per">Personne n\'a encore ouvert le coffre' + (C.etat === "fini" ? "." : " : ⏱️ le plus rapide à l'ouvrir gagne la Légende 🏆 La Coupe reforgée.") + "</small>";
  return '<ol class="cof-tr" aria-label="Ceux qui ont ouvert le coffre, du plus rapide au plus lent">' + l.map((x, i) => '<li' + (x.nom === moi ? ' class="moi"' : "") + '><span>' + (i ? (i + 1) + "e" : fin ? "🏆" : "⏱️") + '</span><b>' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + "</b><small>" +
    (typeof x.s === "number" ? "⏱️ " + dureeChrono(x.s) : "") + (i ? "" : fin ? " · 🏆 gagnant" : " · en tête (provisoire)") + "</small></li>").join("") + "</ol>";
}
/** le plus rapide (le 1er de la liste) : { nom, s } ou null */
function coffreEnTete(C) { const x = coffreTrouveurs(C)[0]; return x ? x : C && C.premier ? { nom: C.premier } : null; }
function coffreCarteJeux(j) {
  if (!COFFRE_AP && !COFFRE && coffrePossible()) chargerCoffre();
  const C = coffreDonnees(); if (!C) return "";
  const sg = coffreSignes(), signes = sg && sg.s.length ? '<p class="cof-sg"><span>Tes signes</span><b>' + sg.s.map(esc).join(" ") + "</b><small>" + sg.n + " éclat" + (sg.n > 1 ? "s" : "") + " sur 12</small></p>" : "";
  const tete = '<div class="jxf-h"><b>🏆 Le coffre de la Coupe</b><small>' + (C.exemple ? (COFFRE_AP.essai ? "👁️ Essai · tout est inventé, rien n'est envoyé · " : "👁️ Aperçu admin · exemple inventé, rien n'est envoyé · ") : "") + "La chasse finale de la Coupe brisée · jusqu'au 31 décembre à 23 h 59</small></div>";
  const apx = C.exemple && !COFFRE_AP.essai ? '<div class="chips adm-chips cof-ap" role="group" aria-label="États d\'exemple">' + [["ferme", "🔒 Fermé"], ["ouvert", "🗝️ Ouvert"], ["trouve", "✅ Trouvé"], ["fini", "🏁 Fini"]].map(([k, t]) =>
    '<button type="button" class="chip" data-cofap="' + k + '" aria-pressed="' + (COFFRE_AP.vue === k) + '">' + t + "</button>").join("") + '<button type="button" class="chip" data-cofapx>✕ Quitter</button></div>' : "";
  let corps;
  if (C.etat === "ferme") corps = '<div class="jxf-l cof-l"><span class="jxf-i" aria-hidden="true">🔒</span><span class="jxf-t"><b>Pas encore pour toi</b><small>Trouve <b>ton éclat de décembre</b> (la fouille, juste au-dessus) pour partir à sa recherche. Sinon, il s\'ouvre pour tout le monde le <b>' + esc(coffreJourTxt(C.pourTous || COFFRE_TOUS)) + "</b>.</small></span></div>";
  else if (C.trouve) { const fin = coffreFinal(C), un = C.moi && C.moi.rang === 1, t = coffreEnTete(C);
    corps = '<div class="jxf-l cof-l cof-ok"><span class="jxf-i" aria-hidden="true">✅</span><span class="jxf-t"><b>Coffre ouvert' + (C.moi && typeof C.moi.s === "number" ? " en " + dureeChrono(C.moi.s) : "") + (C.moi && C.moi.rang ? " · " + (un ? (fin ? "🏆 le plus rapide !" : "⏱️ en tête") : C.moi.rang + "e") : "") + "</b><small>" +
      (un ? (fin ? "La Légende 🏆 La Coupe reforgée est à toi, pour toujours." : "Tu es le plus rapide pour l'instant. Si personne ne fait mieux d'ici le 31 décembre, la Légende 🏆 est à toi.")
        : (t && t.nom ? esc(t.nom) + " a été plus rapide" + (typeof t.s === "number" ? " (" + dureeChrono(t.s) + ")" : "") + ". " : "") + (fin ? "Toi, tu connais la fin de l'histoire." : "Le plus rapide gagne la Légende ; toi, tu connais la fin de l'histoire.")) + "</small></span>" +
    (C.revelation ? '<button type="button" class="btn acc jxf-b" data-cof-rev>📜 La fin</button>' : "") + "</div>"; }
  else if (C.etat === "fini") { const t = coffreEnTete(C); corps = '<div class="jxf-l cof-l"><span class="jxf-i" aria-hidden="true">🏁</span><span class="jxf-t"><b>La chasse est finie</b><small>' + (t ? "🏆 " + esc(t.nom) + " a été le plus rapide" + (typeof t.s === "number" ? " (" + dureeChrono(t.s) + ")" : "") + " : la Légende est à lui." : "Personne n'a ouvert le coffre.") + (C.revelation ? "" : " La fin de l'histoire se lit le 1er janvier.") + "</small></span>" +
    (C.revelation ? '<button type="button" class="btn acc jxf-b" data-cof-rev>📜 La fin</button>' : "") + "</div>"; }
  else if (!C.lance) corps = coffreEtapes() +
    '<button type="button" class="btn cof-go" data-cof-go>🗝️ Je pars à la recherche du coffre</button>';
  else if (!C.actif) corps = '<div class="jxf-l cof-l"><span class="jxf-i" aria-hidden="true">⏸️</span><span class="jxf-t"><b>En pause à ' + dureeChrono(coffreChrono(C)) + "</b><small>L'énigme et le coffre ont disparu. Ils reviennent à la reprise.</small></span>" +
    '<button type="button" class="btn acc jxf-b" data-cof-go>▶️ Reprendre</button></div>';
  else corps = '<div class="cof-run"><span class="cof-chr">⏱️ <b class="cof-t">' + dureeChrono(coffreChrono(C)) + '</b></span><button type="button" class="btn ghost cof-pause" data-cof-pause>⏸️ Pause</button></div>' +
    (C.enigme ? '<p class="cof-en">🗝️ <i>' + coffreEnigmeHTML(C.enigme) + "</i></p>" : "") +
    '<p class="cof-k">🗺️ Choisis une carte à fouiller <small>(celle que désignent tes signes ; puis zoome au ras du sol : le coffre n\'apparaît que tout près)</small></p><div class="cof-cartes">' +
    (C.cartes || []).map((ci, i) => '<button type="button" data-cof-carte="' + esc(ci) + '"><small>' + (MOIS_COUPE ? MOIS_COUPE[i] : "") + "</small>" + esc(coffreNomCarte(ci)) + "</button>").join("") + "</div>";
  if (C.lance && !C.trouve && C.etat !== "ferme" && C.etat !== "fini") corps += '<details class="cof-aide"><summary>❓ Comment ça marche</summary>' + coffreEtapes() + "</details>";
  return '<section class="jxf jxf-ouvert cof' + (C.actif ? " cof-actif" : "") + '" aria-label="Le coffre de la Coupe">' + tete + apx + corps + (C.etat !== "ferme" && !C.trouve ? signes : "") + coffreTrouveursHTML(C) + "</section>";
}
function coffreTic() {
  coffreHaut();
  clearInterval(coffreTic.id); coffreTic.id = 0; const C = coffreDonnees(); if (!C || !C.actif) return;
  coffreTic.id = setInterval(() => { const C2 = coffreDonnees(), els = document.querySelectorAll(".cof-t"); if (!C2 || !C2.actif || !els.length) { clearInterval(coffreTic.id); coffreTic.id = 0; return; }
    const t = dureeChrono(coffreChrono(C2)); els.forEach(e => { if (e.textContent !== t) e.textContent = t; }); }, 1000);
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-cof-go], [data-cof-pause], [data-cof-carte], [data-cof-rev], [data-cofap], [data-cofapx], [data-cof-quitter], [data-cof-jeux]"); if (!b) return;
  const d = b.dataset; ev.stopPropagation();
  if (d.cofGo !== undefined) return coffreArmer(b);
  if (d.cofPause !== undefined) return coffreArreter(b);
  if (d.cofCarte) return coffreAllerCarte(d.cofCarte);
  if (d.cofRev !== undefined) return coffreRevelation();
  if (d.cofQuitter !== undefined) { COFFRE_MODE = false; poserTresorDOM(document); return; }
  if (d.cofJeux !== undefined) return coffreRetourJeux();
  if (d.cofapx !== undefined) return quitterApercuCoffre();
  if (d.cofap) return coffreApEtat(d.cofap);
}, true);

/* ---------- départ, pause, trouvaille (aperçu : réponses inventées) ---------- */
function coffreArmer(bt) {
  const C = coffreDonnees(); if (!C) return;
  if (C.lance) return coffreLancer(bt);
  if (bt.dataset.arme !== "1") { bt.dataset.arme = "1"; bt.classList.add("arme"); bt.textContent = "▶ Sûr ? Le chrono part : touche encore";
    clearTimeout(bt._t); bt._t = setTimeout(() => { if (!bt.isConnected) return; bt.dataset.arme = ""; bt.classList.remove("arme"); bt.textContent = "🗝️ Je pars à la recherche du coffre"; }, 4000); return; }
  clearTimeout(bt._t); coffreLancer(bt);
}
async function coffreLancer(bt) {
  const C = coffreDonnees(); if (!C) return; const reprise = !!C.lance;
  if (bt) { bt.disabled = true; bt.textContent = "⏱️ Départ…"; }
  const rep = COFFRE_AP ? COFFRE_AP.lancer() : await posterAdmin({ action: "coffreDepart" }).catch(() => null);
  if (rep && rep.ok && rep.actif) {
    Object.assign(C, { lance: true, actif: true, depuis: rep.depuis, cumul: +rep.cumul || 0, enigme: rep.enigme || C.enigme, decal: typeof rep.maintenant === "number" ? rep.maintenant - Date.now() : C.decal || 0 }); COFFRE_P = {};
    if (window.SONS) { try { SONS.vibrer([30, 40, 30]); } catch (e) { } }
    toast(rep.deja ? "⏱️ Ta recherche est déjà lancée : le chrono tourne." : reprise ? "▶️ Reprise : le chrono repart." : "⏱️ C'est parti ! Lis l'énigme, puis choisis une carte à fouiller.");
    if (typeof cameraAuDepart === "function") cameraAuDepart();
    coffreRedessiner(); coffreTic(); return; }
  if (bt && bt.isConnected) { bt.disabled = false; bt.dataset.arme = ""; bt.textContent = reprise ? "▶️ Reprendre" : "🗝️ Je pars à la recherche du coffre"; }
  toast((rep && rep.message) || "Départ non enregistré : réessaie.");
}
async function coffreArreter(bt) {
  const C = coffreDonnees(); if (!C) return;
  if (bt) { bt.disabled = true; bt.textContent = "⏸️ Pause…"; }
  const rep = COFFRE_AP ? COFFRE_AP.arreter() : await posterAdmin({ action: "coffreArret" }).catch(() => null);
  if (rep && rep.ok) { Object.assign(C, { actif: false, depuis: null, cumul: +rep.cumul || coffreChrono(C) }); if (!COFFRE_AP) delete C.enigme; COFFRE_P = {};
    toast("⏸️ Recherche en pause à " + dureeChrono(C.cumul) + ". Reprends quand tu veux."); coffreRedessiner(); return; }
  if (bt && bt.isConnected) { bt.disabled = false; bt.textContent = "⏸️ Pause"; }
  toast((rep && rep.message) || "Pause non enregistrée : réessaie.");
}
/** la position pour la carte affichée (une seule demande par carte et par période active ; null = pas sur cette carte) */
async function coffrePosition(ci) {
  const C = coffreDonnees(); if (!C || !C.actif || ci in COFFRE_P) return; COFFRE_P[ci] = undefined;
  const rep = COFFRE_AP ? COFFRE_AP.carte(ci) : await posterAdmin({ action: "coffreCarte", circuit: ci }).catch(() => null);
  if (coffreDonnees() !== C || !C.actif) return;
  if (rep && rep.ok) { COFFRE_P[ci] = Array.isArray(rep.p) ? rep.p : null; poserTresorDOM(document); } else delete COFFRE_P[ci];
}
async function coffreTrouver(b) {
  const T = TRESOR_EL, C = coffreDonnees(); if (!T || !T.coffre || T.pris || !C) return; T.pris = true;
  clearInterval(coffreTic.id); coffreTic.id = 0;   // ⏱️ le chrono affiché s'arrête dès qu'on touche le coffre (le serveur compte jusqu'à la réception)
  b.style.pointerEvents = "none"; b.classList.add("pris");
  if (window.SONS) { try { SONS.succes(); SONS.vibrer([40, 50, 120]); } catch (e) { } }
  const rep = COFFRE_AP ? COFFRE_AP.trouver(T.t.circuit) : await posterAdmin({ action: "coffreTrouve", circuit: T.t.circuit, jeton: C.depuis, app: typeof appareilJeu === "function" ? appareilJeu() : "" }).catch(() => null);
  if (rep && rep.ok && !rep.deja) {
    Object.assign(C, { trouve: true, actif: false, lance: true, depuis: null, moi: { s: rep.temps, rang: rep.rang }, revelation: rep.revelation || C.revelation, trouveurs: rep.trouveurs || C.trouveurs, final: !!rep.final, premier: rep.enTete || (rep.trouveurs && rep.trouveurs[0] && rep.trouveurs[0].nom) || C.premier });
    COFFRE_P = {}; COFFRE_MODE = false; coffreHaut();
    setTimeout(() => ceremonieCoffre(rep), reduit ? 200 : 900); setTimeout(coffreRedessiner, reduit ? 0 : 700);
    try { if (typeof JXS !== "undefined" && JXS) { JXS.t = 0; } } catch (e) { }   // la Légende arrive avec le prochain classement des jeux
    return; }
  if (rep && rep.ok && rep.deja) { COFFRE = null; COFFRE_T = 0; chargerCoffre(true); return; }
  T.pris = false; b.style.pointerEvents = ""; b.classList.remove("pris"); toast((rep && rep.message) || "Trouvaille non enregistrée : réessaie."); coffreTic();
}
/** quitter l'appli : pause toute seule (comme les trésors) ; au retour, on relit le serveur */
function coffrePauseAuto() {
  if (COFFRE_AP && COFFRE_AP.essai && COFFRE_AP.C.actif) { COFFRE_AP.arreter(); COFFRE_P = {}; COFFRE_QUITTE = true; return; }   // à l'essai, comme en vrai
  if (COFFRE_AP || !COFFRE || !COFFRE.actif || typeof apiUrl !== "function") return;
  try { fetch(apiUrl(), { method: "POST", keepalive: true, body: JSON.stringify({ cle: stock.get(CLES.cle), action: "coffreArret" }) }).catch(() => {}); COFFRE_QUITTE = true; COFFRE_P = {}; } catch (e) { }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") coffrePauseAuto(); else if (COFFRE_QUITTE) { COFFRE_QUITTE = false; if (COFFRE_AP) coffreRedessiner(); else chargerCoffre(true); } });
window.addEventListener("pagehide", coffrePauseAuto);

/* ---------- 🗺️ fouiller une carte : la page Course de son mois, en 📺 Visite ---------- */
function coffreAllerCarte(ci) {
  const m = CAL_GP.indexOf(ci); if (m < 0) return;
  if (typeof piste3D === "function" && !piste3D()) { toast("🗺️ La fouille se fait en 3D : ce téléphone ne l'affiche pas."); return; }
  COFFRE_MODE = true; const y = 2027, k = y * 100 + m + 1;
  try { if (typeof jxActif === "function" && jxActif()) jxChoisir("bourse"); } catch (e) { }
  try { if (typeof choisirSaison === "function") choisirSaison(y); } catch (e) { }
  ETAT.podium = "gp"; GP_CHAUFFE = false;
  try { const i = etapesGP(y).findIndex(e => e.k === k); GP_ETAPE = i >= 0 ? i : null; } catch (e) { GP_ETAPE = null; }
  ETAT.gp2d = "0"; ETAT.gpVue3 = "visite"; garder();
  if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees();
  setTimeout(() => { try { const pi = document.getElementById("gp-piste"); if (pi && pi.classList.contains("en2d")) choisirVueGP("visite"); } catch (e) { }
    const pi = document.getElementById("gp-piste"); if (pi) pi.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); }, 350);
}
function coffreRetourJeux() {
  COFFRE_MODE = false;
  try { if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } } catch (e) { }
  if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees();
  setTimeout(() => { const s = document.querySelector("#v-trophees .cof"); if (s) s.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }, 300);
}
/** sur la piste : la barre du coffre (chrono, pause, énigme) et le coffre lui-même (seulement s'il est sur CETTE carte, pendant la recherche) */
function coffrePoser() {
  const pi = document.getElementById("gp-piste"); if (!pi) return;
  pi.querySelectorAll(".cof-bar, .t-coffre, .cof-apb").forEach(e => e.remove()); pi.classList.remove("cof-on");
  const C = coffreDonnees(), ci = pi.dataset.circuit;
  if (!C || !(COFFRE_MODE || C.actif) || C.etat !== "ouvert" || C.trouve || !C.lance || !(C.cartes || []).includes(ci)) return;
  if (C.actif) COFFRE_MODE = true;   // la barre reste après une pause, avec « ▶️ Reprendre »
  if (TRESOR_EL && TRESOR_EL.t && TRESOR_EL.t.actif && !TRESOR_EL.coffre && TRESOR_EL.t.circuit === ci && typeof arreterRecherche === "function") arreterRecherche(TRESOR_EL.t, null);   // une seule recherche à la fois
  pi.querySelectorAll(".gp-tresor, .gp-enigme, .gp-tresor-appel, .gp-jauge").forEach(e => e.remove()); pi.classList.add("cof-on", "avec-enigme"); pi.classList.remove("avec-appel");
  if (typeof sonChaleur === "function") sonChaleur(-1);
  const nm = esc(coffreNomCarte(ci)), plie = typeof PLIE_TRESOR !== "undefined" ? PLIE_TRESOR : "";
  const sg = coffreSignes(), signes = sg && sg.s.length ? '<span class="cof-bs"><small>Tes signes</small> ' + [...new Set(sg.s)].map(esc).join(" ") + "</span>" : "";
  const barre = C.actif
    ? '<span class="gp-lance on">🏆 <b class="gp-chr cof-t">' + dureeChrono(coffreChrono(C)) + '</b><button class="gp-arret" type="button" data-cof-pause>⏸️ Pause</button><button class="gp-aide-b" type="button" data-cof-jeux aria-label="Autres cartes">🗺️<span class="gp-aide-t"> Cartes</span></button>' + plie + "<small>Le coffre de la Coupe · ici : " + nm + "</small></span>" + signes + '<span class="cof-lire">🗝️ Lire l\'énigme</span>' +
      '<span class="gp-txt">🗝️ <i>' + coffreEnigmeHTML(C.enigme) + "</i></span>"
    : '<span class="gp-lance pause">🏆 ⏸️ <b>' + dureeChrono(coffreChrono(C)) + '</b><button class="gp-lancer" type="button" data-cof-go>▶️ Reprendre</button>' + plie + "<small>Le coffre de la Coupe · en pause : l'énigme et le coffre ont disparu.</small></span>";
  pi.insertAdjacentHTML("beforeend", '<div class="gp-enigme ' + (C.actif ? "actif" : "repos") + ' cof-bar" aria-expanded="false" title="Le coffre de la Coupe : touche pour déplier ou replier">' + barre +
    (C.actif ? "" : '<button class="tc-aide cof-x" type="button" data-cof-quitter>✕ Quitter le coffre</button>') + "</div>");   // 28/12/2026 : tant que le chrono tourne, la barre reste sur chaque carte (mets en pause pour la quitter)
  const en = pi.querySelector(".cof-bar"); en.addEventListener("click", () => { if (typeof plierTresor === "function") plierTresor(en); });
  if (COFFRE_AP && !COFFRE_AP.essai) coffreApBande(pi, ci);
  if (!C.actif) { TRESOR_EL = null; return; }
  if (!(ci in COFFRE_P)) coffrePosition(ci);
  const p = COFFRE_P[ci] || null;
  if (p) pi.insertAdjacentHTML("beforeend", '<button class="gp-tresor t-coffre" type="button" aria-label="Le coffre : touche-le !" tabindex="-1">' + COFFRE_SVG + "</button>");
  const b = pi.querySelector(".t-coffre");
  TRESOR_EL = { pi, b, en, t: { circuit: ci, type: "coffre", p, actif: true, chrono: true, depuis: C.depuis, cumul: C.cumul }, vu: false, coffre: true };
  if (b) b.addEventListener("click", ev => { ev.stopPropagation(); coffreTrouver(b); });
  coffreTic();
  try { if (GP_INST) majTresor(GP_INST.api, pi); } catch (e) { }
}
if (typeof window.poserTresorDOM === "function") { const f0 = window.poserTresorDOM; window.poserTresorDOM = function () { const r = f0.apply(this, arguments); try { coffrePoser(); } catch (e) { /* jamais bloquant */ } return r; }; }

/* ---------- la fin de l'histoire ---------- */
function ceremonieCoffre(rep) {
  const prem = rep.rang === 1, fin = !!rep.final, o = document.createElement("div");
  const t = !prem ? coffreTrouveurs({ trouveurs: rep.trouveurs || [] })[0] : null; o.className = "revel cb-or cof-rev" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le coffre est ouvert");
  const c = (typeof coupeDonnees === "function" ? coupeDonnees() : null) || (COFFRE_AP && typeof COUPE_EX !== "undefined" ? COUPE_EX : null), coupe = c && typeof svgCoupe === "function" ? svgCoupe(Object.assign({}, c, { eclats: (c.eclats || []).map(e => Object.assign({}, e, { etat: "trouve" })) })) : "";
  const eq = prem && fin && !COFFRE_AP && typeof btnEquiper === "function" ? btnEquiper("plaque", "reforgee") : "";
  o.innerHTML = '<div class="rv-c cbo-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">🏆 Le coffre de la Coupe</span>' + (coupe ? '<div class="cbo-coupe">' + coupe + "</div>" : "") +
    "<h3>La Coupe est reforgée !</h3>" + '<p class="cb-tps">⏱️ Ouvert en <b>' + dureeChrono(rep.temps || 0) + "</b> · " + (prem ? (fin ? "🏆 tu es le plus rapide !" : "⏱️ tu es le plus rapide pour l'instant") : rep.rang + "e" + (t ? " · " + esc(t.nom) + " a été plus rapide (" + dureeChrono(t.s || 0) + ")" : "")) + "</p>" +
    '<p class="cof-rv">' + esc(rep.revelation || "") + "</p>" +
    '<p class="cbo-flair">' + (prem && fin ? "💎 La Légende <b>🏆 La Coupe reforgée</b> est à toi pour toujours : sa plaque et sa traînée uniques t'attendent dans ton écurie."
      : prem ? "💎 Si personne ne fait mieux d'ici le 31 décembre, la Légende <b>🏆 La Coupe reforgée</b> est à toi (résultat le 1er janvier, ou dès que tout le monde l'a ouvert)."
      : "La Légende 🏆 La Coupe reforgée va au plus rapide. Toi, tu connais la fin de l'histoire avant les autres.") + " Ton temps compte aussi pour la Légende 🗺️ Explorateur.</p>" +
    '<div class="btn-row">' + eq + '<button class="btn ghost" type="button" data-cb-ok' + (eq ? "" : ' style="grid-column:1/-1"') + ">Génial !</button></div></div>";
  hoteFenetre().appendChild(o);
  const t0 = Date.now(), fermer = () => o.remove();
  o.addEventListener("click", ev => { if (ev.target === o && Date.now() - t0 > 1500) fermer(); });
  o.querySelector("[data-cb-ok]").addEventListener("click", fermer);
  try { confettis("trophees"); } catch (er) { }
  if (window.SONS && SONS.jingle) setTimeout(() => { try { SONS.jingle("defaut", "accord"); } catch (er) { } }, 700);
}
function coffreRevelation() {
  const C = coffreDonnees(); if (!C || !C.revelation) return;
  document.querySelectorAll(".cof-rb").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "regles cof-rb"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La fin de l'histoire");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>📜 La fin de l\'histoire</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps"><p class="cof-rv">' + esc(C.revelation) + "</p>" +
    (() => { const t = coffreEnTete(C); return t ? '<p class="info">' + (coffreFinal(C) ? "🏆 " : "⏱️ ") + esc(t.nom) + " a été le plus rapide" + (typeof t.s === "number" ? " (" + dureeChrono(t.s) + ")" : "") + (coffreFinal(C) ? "" : " pour l'instant") + ".</p>" : ""; })() + "</div></div>";
  hoteFenetre().appendChild(o);
  const fermer = () => o.remove();
  o.querySelector(".rg-x").addEventListener("click", fermer); o.addEventListener("click", ev => { if (ev.target === o) fermer(); }); o.addEventListener("keydown", ev => { if (ev.key === "Escape") fermer(); });
  o.querySelector(".rg-x").focus();
}

/* ---------- 🛠️ l'aperçu admin : exemple inventé, rien n'est envoyé ---------- */
/* des signes, une énigme et une cachette INVENTÉS : à déchiffrer comme en vrai, mais rien n'y ressemble au vrai coffre (n'en rien déduire) */
const COFFRE_EX = { signes: ["🦉", "🪨", "🌉", "🦉", "🚩", "🪨", "🦉", "🌉", "🚩", "🪨"],
  enigme: "Énigme inventée pour l'essai. Chaque signe désigne un lieu : 🦉 une école où les hiboux apportent le courrier · 🪨 un cercle de pierres levées · 🌉 un pont de bois qui grince · 🚩 une tribune rouge · 🐛 un ver géant sous le sable · 🚀 des vaisseaux · 🍫 une rivière de chocolat · 🗼 une tour de fer · 🐑 des moutons · ⚓ un port. " +
    "Une seule carte réunit tous TES signes : ouvre-la (les autres lieux sont des pièges). Puis va là où les pierres, le pont et la tribune sont voisins : le coffre est posé au ras du sol, à deux pas de la tribune.",
  revelation: "Fin d'histoire d'exemple : la vraie fin ne s'affichera qu'à ceux qui ouvrent le vrai coffre (et à tous le 1er janvier 2028).",
  trouveurs: [{ nom: "Pilote A", j: 20271221, s: 2734 }, { nom: "Pilote B", j: 20271223, s: 1489 }], ci: "djeddah", p: [215, 1.3, 380] };
/** le faux serveur de l'exemple (rien ne part sur Internet) */
function coffreExemple(essai) {
  return { essai: !!essai, sauve: { mode: COFFRE_MODE, P: COFFRE_P }, vue: "ouvert", C: null,
    lancer() { const C = this.C; if (!C.actif) Object.assign(C, { actif: true, lance: true, depuis: Date.now() }); return { ok: true, actif: true, depuis: C.depuis, cumul: C.cumul, enigme: COFFRE_EX.enigme, maintenant: Date.now() }; },
    arreter() { const C = this.C; if (C.actif) { C.cumul += (Date.now() - C.depuis) / 1000; Object.assign(C, { actif: false, depuis: null }); } return { ok: true, actif: false, cumul: C.cumul, maintenant: Date.now() }; },
    carte(ci) { return { ok: true, circuit: ci, p: ci === COFFRE_EX.ci ? COFFRE_EX.p.slice() : null }; },
    trouver() { const C = this.C, s = Math.max(1, Math.round(C.cumul + (Date.now() - C.depuis) / 1000)), moi = moiVrai() || "Toi", l = coffreTrouveurs({ trouveurs: COFFRE_EX.trouveurs.concat([{ nom: moi, j: 20271224, s }]) }), rang = l.findIndex(x => x.nom === moi) + 1;
      return { ok: true, temps: s, rang, premier: rang === 1, final: false, enTete: l[0].nom, revelation: COFFRE_EX.revelation, trouveurs: l }; } };   // comme le serveur : le plus rapide en tête, provisoire
}
/** l'essai du jour simulé : 🔒 fermé du 5 au 19 (sans l'éclat de décembre), ouvert du 20 au 31, fini ensuite */
function coffreEssai() { const j = coffreJour(); COFFRE_AP = coffreExemple(true); coffreApBase(COFFRE_AP, j < COFFRE_TOUS ? "ferme" : j <= COFFRE_FIN ? "ouvert" : "fini"); }
function apercuCoffre() {
  if (!apercuAutorise()) return;
  COFFRE_AP = coffreExemple(false);
  coffreApEtat("ouvert");
  try { if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } } catch (e) { }
  if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees();
  setTimeout(() => { jxMajJouer(); const s = document.querySelector("#v-trophees .cof"); if (s) s.scrollIntoView({ block: "center" }); }, 300);
  toast("👁️ Aperçu du coffre : exemple inventé, rien n'est envoyé.");
}
function coffreApEtat(k) {
  const A = COFFRE_AP; if (!A) return; COFFRE_P = {}; COFFRE_MODE = false; coffreApBase(A, k); coffreHaut(); jxMajJouer('[data-cofap="' + k + '"]');
}
function coffreApBase(A, k) {
  A.vue = k;
  const base = { exemple: true, etat: k === "ferme" ? "ferme" : k === "fini" ? "fini" : "ouvert", pourTous: COFFRE_TOUS, fin: COFFRE_FIN, cartes: CAL_GP.slice(), lance: false, actif: false, depuis: null, cumul: 0, decal: 0,
    trouve: k === "trouve", trouveurs: coffreTrouveurs({ trouveurs: COFFRE_EX.trouveurs.map(x => Object.assign({}, x)) }), final: k === "fini", pilotes: 5 };
  if (k === "trouve") Object.assign(base, { lance: true, moi: { s: 1934, rang: 2 }, enigme: COFFRE_EX.enigme, revelation: COFFRE_EX.revelation, trouveurs: coffreTrouveurs({ trouveurs: base.trouveurs.concat([{ nom: moiVrai() || "Toi", j: 20271224, s: 1934 }]) }) });
  base.premier = base.trouveurs[0].nom;   // le plus rapide (Pilote B, 24 min 49 s, arrivé après Pilote A)
  if (k === "fini") base.revelation = COFFRE_EX.revelation;
  A.C = base;
}
function quitterApercuCoffre() {
  const A = COFFRE_AP; if (!A) return; COFFRE_AP = null; COFFRE_MODE = A.sauve.mode; COFFRE_P = A.sauve.P;
  if (TRESOR_EL && TRESOR_EL.coffre) TRESOR_EL = null;
  coffreRedessiner(); toast("Aperçu du coffre fermé.");
}
/** le bandeau de l'aperçu sur la piste : 🎯 me placer près du coffre d'exemple, ✕ */
function coffreApBande(pi, ci) {
  pi.insertAdjacentHTML("beforeend", '<div class="tap-band cof-apb" role="group" aria-label="Aperçu admin du coffre (exemple inventé)"><button type="button" class="tap-plie" title="Aperçu admin · exemple inventé">👁️ Aperçu' + (ci === COFFRE_EX.ci ? "" : " · pas ici") + '</button><span class="tap-outils" style="display:inline-flex">' +
    (ci === COFFRE_EX.ci ? '<button type="button" data-cofpres title="Me placer près du coffre d\'exemple">🎯</button>' : "") + '</span><button type="button" class="tap-x" data-cofapx title="Quitter l\'aperçu" aria-label="Quitter l\'aperçu">✕</button></div>');
  const bd = pi.querySelector(".cof-apb"); bd.addEventListener("pointerdown", ev => ev.stopPropagation());
  const pr = bd.querySelector("[data-cofpres]"); if (pr) pr.addEventListener("click", ev => { ev.stopPropagation(); const a = GP_INST && GP_INST.api; if (a && a.viser) { a.viser([COFFRE_EX.p[0], COFFRE_EX.p[2]], .07, .55); a.reveiller && a.reveiller(); } });
}
