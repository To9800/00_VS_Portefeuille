/* Versus · 🔗 BRANCHER 2028 → 2050 (Théo, 17/12/2026 : « Oui fais tout ça », les 7 décisions).
   Avant 2028, ce fichier ne charge RIEN de plus (le démarrage ne bouge pas). Dès le 1/1/2028 :
   · 🗺️ les cartes 2D de l'année (et celles d'avant, pour les accessoires déjà sortis) se chargent pour tous, sans bloquer le démarrage :
     img/cartes/cartes-AAAA.js (les fonds cuits) puis js/cartes-AAAA.js (les dessins), de 2028 à min(année, 2030) ; après 2030, les 36 cartes
     de 2028 à 2030 tournent en boucle (carteDuMoisK, js/4-grandprix.js) ;
   · 🎭 leurs accessoires rejoignent ACCESSOIRES_TETE et ACC_NOMS (l'accessoire du mois = celui de la carte du mois) ;
   · ⚔️ le catalogue connaît la plaque « Titre AAAA » de 2028 à l'année en cours (js/3-podium.js, titresAnGagnes) ;
   · 🎮 Jeux › Jouer, quand rien n'est ouvert : la carte compacte « Souvenirs 2027 » (classements finaux et objets, déjà archivés). */
"use strict";
/** les années de cartes utiles aujourd'hui : [] avant 2028, puis 2028 … min(année, 2030) */
function anneesCartesUtiles() { const y = new Date().getFullYear(), l = []; for (let a = 2028; a <= Math.min(y, 2030); a++) l.push(a); return l; }
/** « le casque à cornes » → « Casque à cornes » (même forme que les noms d'ACC_NOMS) */
function nomAccCourt(n) { const s = String(n || "").replace(/^(le |la |les |l'|l’|un |une )/i, ""); return s.charAt(0).toUpperCase() + s.slice(1); }
function brancherCartesAn(an) {
  const A = window["ACCESSOIRES_" + an] || {};
  Object.keys(A).forEach(k => { if (!ACCESSOIRES_TETE[k] && A[k] && typeof A[k].f === "function") ACCESSOIRES_TETE[k] = A[k].f; if (!ACC_NOMS[k] && A[k]) ACC_NOMS[k] = nomAccCourt(A[k].nom); });
  (window["CARTES_" + an] || []).forEach(c => { const g = c && GPS[c.id]; if (!g) return; if (c.nom) g.gp = g.ville = c.nom; if (c.drap) g.drap = c.drap; if (c.txt) g.txt = c.txt; });
}
let CARTES_SAISON_P = null;
/** charge les cartes utiles (une seule fois ; réessaie au prochain appel si le réseau a manqué) ; rendre : redessine la page si elle attendait une carte */
function chargerCartesSaison(rendre) {
  const ans = anneesCartesUtiles(); if (!ans.length || typeof chargerCartesAn !== "function") return Promise.resolve(false);
  if (CARTES_SAISON_P) return CARTES_SAISON_P;
  CARTES_SAISON_P = Promise.all(ans.map(a => chargerCartesAn(a).then(ok => { if (ok) brancherCartesAn(a); return !!ok; }, () => false))).then(l => {
    const tout = l.every(Boolean); MEMO_ACC_SORTIS = null; if (!tout) CARTES_SAISON_P = null;
    try { if (rendre !== false && document.querySelector(".gp-nopiste") && typeof rendreVue === "function" && typeof vueActive === "function") rendreVue(vueActive()); } catch (e) { /* jamais bloquant */ }
    return tout;
  });
  return CARTES_SAISON_P;
}
if (anneesCartesUtiles().length) setTimeout(() => { chargerCartesSaison(true); }, 0);

/* ---------- ⚔️ la plaque « Titre AAAA » dans le catalogue (de 2028 à l'année en cours ; même émail que le Drapeau 2027) ---------- */
(function () {
  try {
    const fin = new Date().getFullYear();
    for (let y = TITRE_GENERIQUE_DES; y <= fin; y++) {
      const id = "titre" + y; if (!ITEMS.plaque[id]) ITEMS.plaque[id] = "Titre " + y;
      if (typeof PE_DEF !== "undefined" && PE_DEF.drapeau2027 && !PE_DEF[id]) PE_DEF[id] = Object.assign({}, PE_DEF.drapeau2027, { nom: "Titre " + y });
    }
  } catch (e) { /* jamais bloquant */ }
})();

/* ---------- 🎮 « Souvenirs 2027 » (décision 3) : quand rien n'est ouvert dans 🎮 Jeux › Jouer, dès 2028. Une carte compacte, rien d'inventé :
   le podium final de la Bourse 2027 (championnat), celui des jeux 2027 (la réponse du serveur, gardée sur l'appareil) et le nombre de tes objets des jeux. ---------- */
const SOUV_AN = 2027;
function souvJeuxClassement() {
  try { const R = (typeof JXS !== "undefined" && JXS.r) || JSON.parse(stock.get("versus.jxsCopie") || "null"); return R && Array.isArray(R.classement) ? R.classement : null; } catch (e) { return null; }
}
function htmlSouvenirs27() {
  if (aujNum() < 20280101) return "";
  const moi = typeof jxNom === "function" ? jxNom() : "", rg = i => ["🥇", "🥈", "🥉"][i] || (i + 1) + "e";
  const ligne = (ico, t, l, moiRg) => '<li><span class="sv-i" aria-hidden="true">' + ico + '</span><span class="sv-t"><b>' + t + "</b><small>" +
    (l.length ? l.slice(0, 3).map((n, i) => rg(i) + " " + esc(n)).join(" · ") : "classement non disponible") + (moiRg > 3 ? " · toi : " + moiRg + "e" : "") + "</small></span></li>";
  let bourse = []; try { const c = championnat(SOUV_AN); if (c && c.complete) bourse = c.classement.slice(); } catch (e) { }
  const J = souvJeuxClassement(), jeux = J ? J.map(x => x.nom) : [];
  if (!J) try { if (typeof chargerJxs === "function") chargerJxs(); } catch (e) { }
  let nObj = 0; try { nObj = [...debloques(moi)].filter(k => { const [s, i] = k.split("."); return familleItem(s, i) === "jeux"; }).length; } catch (e) { }
  return '<section class="jxf jxf-ouvert sv27" aria-label="Souvenirs ' + SOUV_AN + '">' + jxTeteCarte("📜 Souvenirs " + SOUV_AN, "la saison des grands jeux est finie, tout est gardé") +
    '<ul class="sv-l">' + ligne("🏁", "Bourse " + SOUV_AN, bourse, bourse.indexOf(moi) + 1) + ligne("🎮", "Jeux " + SOUV_AN, jeux, jeux.indexOf(moi) + 1) +
    (moi ? '<li><span class="sv-i" aria-hidden="true">🎖️</span><span class="sv-t"><b>' + nObj + " objet" + (nObj > 1 ? "s" : "") + " des jeux</b><small>à toi pour toujours</small></span></li>" : "") + "</ul>" +
    '<div class="sv-b"><button type="button" class="btn ghost" data-sv27="classement">🏆 Classement</button><button type="button" class="btn ghost" data-sv27="objets">🎖️ Butin</button></div></section>';
}
document.addEventListener("click", e => {
  const b = e.target && e.target.closest && e.target.closest("[data-sv27]"); if (!b) return;
  const t = document.querySelector('#v-trophees .jx-tabs [data-jxo="' + b.dataset.sv27 + '"]'); if (t) t.click();
});
