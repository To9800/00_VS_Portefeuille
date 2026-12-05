/* ============================================================
   Versus · 🎮 LE CLASSEMENT DES JEUX DE LA SAISON 2027 (v22.08, 04/12/2026 ; décisions de Théo des 02/12 et 03/12, détails tranchés par Claude le 04/12)
   Deux classements séparés, sans classement général : 🏁 Bourse (inchangé) et 🎮 Jeux (ici). Chaque mois :
   · tous les jeux du mois valent 5 · 3 · 2 · 1 (Théo, 05/12/2026 ; avant, grand jeu 10 · 6 · 4 · 2) : · 🎮 grand jeu du mois ; · 🗝️ chasse au trésor ;
     · 🎯 les DEUX petits jeux du mois (n°1 du 8 à la fin du mois, n°2 du 16 à la fin du mois) 5 · 3 · 2 · 1 chacun, et les deux comptent (formule « fouille + 2 », Théo, 04/12/2026 : fin de la règle « 2 meilleurs sur 3 »).
   Égalité : le plus de victoires (1res places), puis le meilleur total au grand jeu. Le mois en cours est provisoire.
   Tout est calculé par le SERVEUR (V136, JeuxSaison.js, action « jeux ») : l'appli ne fait qu'afficher (jamais un montant).
   Place : 🎮 Jeux › 🏆 Classement, en haut ; à partir de 2027, le roi de Noël part dans « 📜 Mois passés ».
   🔒 DRAPEAU : JXS_ADMIN_SEUL. Tant qu'il vaut true : en décembre 2026, l'admin seul (hors « vue joueur ») voit un EXEMPLE inventé ; dès le 1er janvier 2027, tout le monde voit le vrai (sans mise à jour).
   ============================================================ */
const JXS_ADMIN_SEUL = true;
const JXS = { r: null, t: 0, charge: false, nom: "", regles: false };
/* ⚡ v22.14 : la dernière copie du classement des jeux (le mien, sur ce téléphone) s'affiche tout de suite ; le serveur la remplace dès qu'il répond */
const JXS_COPIE = "versus.jxsCopie";
try { const c = JSON.parse(stock.get(JXS_COPIE) || "null"); if (c && c.ok && Array.isArray(c.classement)) JXS.r = c; } catch (e) { /* copie illisible : ignorée */ }
document.addEventListener("DOMContentLoaded", () => { try { if (jxsVisible() && jxsSaison()) chargerJxs(); } catch (e) { /* au premier affichage */ } });   // demandé dès l'ouverture, en même temps que le reste
const JXS_DEBUT = 20270101;
function jxsSaison() { try { return aujNum() >= JXS_DEBUT; } catch (e) { return false; } }
function jxsVisible() { try { return typeof jxActif === "function" && jxActif() && (!JXS_ADMIN_SEUL || jxsSaison() || (adminActif() && !vueJoueur())); } catch (e) { return false; } }   // v22.09 (Théo, 04/12) : tout le monde le 1er janvier 2027, tout seul ; avant, l'aperçu (exemple) pour l'admin seul, v22.11 : seulement quand le mode admin est allumé
/** l'exemple inventé de l'aperçu admin (décembre 2026) : de vrais prénoms, de faux points, et c'est écrit dessus */
function jxsExemple() {
  const n = (D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin"]).slice(0, 5), a = (i) => n[i % n.length];
  const g = {}, p1 = {}, p2 = {}, ch = {}; [5, 3, 2, 1].forEach((v, i) => { g[a(i)] = v; }); [5, 3, 2, 1].forEach((v, i) => { p1[a(i + 1)] = v; p2[a(i + 2)] = v; ch[a(i + 3)] = v; });
  const petits = [{ cle: "202701-1", jeu: "marteleurs", pts: p1, prov: false }, { cle: "202701-2", jeu: "embuscade", pts: p2, prov: true }];
  const gardes = {}, total = {}, vic = {};
  n.forEach(x => { gardes[x] = petits.filter(P => P.pts[x]).map(P => P.cle); total[x] = (g[x] || 0) + (p1[x] || 0) + (p2[x] || 0) + (ch[x] || 0); });
  [g, p1, p2, ch].forEach(o => { const m = Object.keys(o).find(k => o[k] === Math.max(...Object.values(o))); if (m) vic[m] = (vic[m] || 0) + 1; });
  const cl = n.map(x => ({ nom: x, pts: total[x] || 0, victoires: vic[x] || 0, grand: g[x] || 0 })).sort((x, y) => y.pts - x.pts || y.victoires - x.victoires || y.grand - x.grand);
  cl.forEach((x, k) => { x.rang = k + 1; x.exaequo = false; });
  return { ok: true, exemple: true, ouvert: true, saison: 2027, aujourdhui: 20270122, fini: false, champions: [], classement: cl,
    mois: [{ mois: 202701, fige: false, grand: { id: "ver", pts: g, prov: true }, petits, gardes, chasse: { circuit: "silverstone", pts: ch, prov: false }, total, victoires: vic }] };
}
async function chargerJxs() {
  if (!jxsSaison() || JXS.charge || (JXS.r && Date.now() - JXS.t < 120000) || typeof posterAdmin !== "function") return;
  JXS.charge = true;
  try { const r = await posterAdmin({ action: "jeux" }); if (r && r.ok && Array.isArray(r.classement)) { JXS.r = r; JXS.t = Date.now(); try { stock.set(JXS_COPIE, JSON.stringify(r)); } catch (e) { /* plein : tant pis */ } jxsRedessiner(); } } catch (e) { /* on réessaiera */ } finally { JXS.charge = false; }
}
function jxsRedessiner() { try { const z = document.querySelector("#v-trophees .jx-stats"); if (z && typeof jxOnglet === "function" && jxOnglet() === "classement") jxPatch(z, htmlJeuxOnglet()); } catch (e) { } }
const JXS_MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** le détail d'un pilote, mois par mois : 🎮 grand jeu · 🎯 petit jeu n°1 + n°2 (les deux comptent) · 🗝️ chasse = total */
function htmlJxsDetail(R, nom) {
  const lignes = (R.mois || []).map(M => {
    const g = M.grand ? M.grand.pts[nom] || 0 : null;
    const pe = (M.petits || []).map(P => { const v = P.pts[nom] || 0; return v ? "<b>" + v + "</b>" : ""; }).filter(Boolean);
    const c = M.chasse ? M.chasse.pts[nom] || 0 : null, t = (M.total || {})[nom] || 0, prov = !M.fige;
    return '<li><span class="jxs-m">' + JXS_MOIS[M.mois % 100 - 1] + '</span><span class="jxs-d">' + (g === null ? "🎮 –" : "🎮 " + g) + " · 🎯 " + (pe.length ? pe.join(" + ") : "0") + " · 🗝️ " + (c === null ? "–" : c) +
      '</span><b class="jxs-t">' + jxPts(t) + "</b>" + (prov ? '<small class="jxs-prov">provisoire</small>' : "") + "</li>";
  });
  return '<ul class="jxs-det" aria-label="' + esc("Les points de " + nom + ", mois par mois") + '">' + (lignes.join("") || '<li class="jx-vide">Pas encore de mois joué.</li>') + "</ul>";
}
function htmlSaisonJeux() {
  if (!jxsVisible()) return "";
  const ex = !jxsSaison(), R = ex ? jxsExemple() : JXS.r;
  if (!ex) chargerJxs();
  const tete = jxTete("🎮 Saison 2027 des jeux", ex ? "🛠️ aperçu admin · EXEMPLE INVENTÉ (le vrai classement démarre le 1er janvier)" : R && R.fini ? "résultat final" : "en direct · le mois en cours est provisoire");
  if (!R) return '<div class="jx-bloc jxs" data-jxb="jxs">' + tete + '<p class="jx-vide">⏳ Chargement du classement des jeux…</p></div>';
  let moi = ""; try { moi = jxNom(); } catch (e) { }
  const MED = ["🥇", "🥈", "🥉"], tous0 = R.classement.every(x => !x.pts);
  const L = R.classement.map(x => { const ouv = ex ? JXS.nom !== x.nom : JXS.nom === x.nom;   // v22.11 (Théo) : l'aperçu admin montre tous les détails d'emblée (toucher un nom le replie)
    return '<li class="' + (x.nom === moi ? "moi" : "") + (x.pts ? "" : " zero") + '"><button type="button" class="jxs-l" data-jxs-nom="' + esc(x.nom) + '" aria-expanded="' + ouv + '">' +
      '<span class="jx-p">' + (x.pts ? MED[x.rang - 1] || x.rang + "e" : "–") + (x.exaequo && x.pts ? '<small class="jxs-eq">ex æquo</small>' : "") + '</span><span class="jx-n">' + esc(x.nom) + (x.nom === moi ? " <small>(toi)</small>" : "") +
      '</span><b class="jx-v">' + jxPts(x.pts) + '</b><small class="jx-e">' + (x.victoires ? "🏅 " + x.victoires : "") + "</small></button>" + (ouv ? htmlJxsDetail(R, x.nom) : "") + "</li>"; }).join("");
  const regles = '<div class="jx-regles" id="jxs-regles"' + (JXS.regles ? "" : " hidden") + '><small class="jx-note">Chaque mois, tous les jeux valent 5 · 3 · 2 · 1 (1er 5 pts · 2e 3 · 3e 2 · 4e 1) : 🎮 grand jeu (à égalité, mêmes points) ; 🗝️ chasse au trésor (dès le 8), moins d\'aide d\'abord puis le temps ; 🎯 petit jeu n°1 (du 8 à la fin du mois) et petit jeu n°2 (du 16 à la fin du mois) : les deux comptent ; pas joué = 0. 🏅 = une 1re place. À égalité de points : le plus de 🏅, puis le meilleur total au grand jeu.</small>' +
    '<small class="jx-note">Un classement à part : il ne change rien au championnat 🏁 Bourse.</small></div>';
  return '<div class="jx-bloc jxs" data-jxb="jxs">' + tete + '<div class="jx-rh4"><h4 tabindex="-1">🎮 Le champion des jeux <small>points de la saison · touche un nom pour le détail</small></h4>' +
    '<button type="button" class="jx-q" data-jxs-regles aria-expanded="' + JXS.regles + '" aria-controls="jxs-regles" aria-label="Le barème des jeux">?</button></div>' +
    (tous0 ? '<p class="jx-vide">Personne n\'a encore de point : 🎮 le grand jeu du mois est ouvert ; 🎯 le 1er petit jeu et 🗝️ la chasse arrivent le 8.</p>' : "") +
    '<ol class="jx-l jxs-ol">' + L + "</ol>" + regles + "</div>";
}
/** les touchers de ce bloc (appelé par l'écouteur de l'onglet 🎮 Jeux) : → le sélecteur à garder sous le doigt, ou null si ce n'est pas pour nous */
function jxsClic(b) {
  if (b.dataset.jxsRegles !== undefined) { JXS.regles = !JXS.regles; return "[data-jxs-regles]"; }
  if (b.dataset.jxsNom) { JXS.nom = JXS.nom === b.dataset.jxsNom ? "" : b.dataset.jxsNom; return '[data-jxs-nom="' + b.dataset.jxsNom + '"]'; }
  return null;
}
