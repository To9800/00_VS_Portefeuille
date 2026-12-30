/* Versus · le jeu : verdict du mois, positions, confettis (extrait d'index.html, V14.2). Les fichiers js/ se chargent dans l'ordre de leur numéro. */
"use strict";
/* ============================================================
   LE JEU : verdict du mois, positions, duel, confettis
   Tout est calculé à partir des relevés existants, rien n'est stocké.
   ============================================================ */
/** Référence fixe de la saison (bonus, défis) : portefeuille total contre le S&P 500, quels que soient les filtres */
function iRef() { const i = D.marche.indices.findIndex(n => /S&P\s*500/i.test(n)); return i < 0 ? 0 : i; }
function rangTxt(n) { return n === 1 ? "1er" : n + "e"; }
/** v22.93 (Théo, 10/12/2026 : Nicolas a investi le 10/12) · un nouveau pilote entre au jeu DÈS SON PREMIER INVESTISSEMENT :
    son fichier calcule le % du mois à partir du premier soir où le compte a une valeur (versus/RelevesPct.js) ; un mois sans % ne compte pas.
    (Avant, v20.25 : il attendait son premier mois complet.) */
function rJeu(p, env, k) { const r = serieJeuIdx(p, env).r[k]; return typeof r === "number" ? r : null; }
/** ⚡ (17/12/2026, horizon 2050 : le Classement passait de 0,1 s en 2027 à 3,3 s en 2050) : pendant UN dessin (jusqu'à la prochaine tâche),
 *  la série de chaque pilote est lue une seule fois (index mois → rendement) ; rien n'est gardé au-delà (les relevés peuvent changer entre deux dessins) */
let JEU_MEMO = null;
function serieJeuIdx(p, env) {
  // côté serveur (PodiumCommun.js, Apps Script) il n'y a pas de setTimeout : pas de mémoire du tout, calcul direct comme avant
  const memo = typeof setTimeout === "function";
  if (memo && !JEU_MEMO) { JEU_MEMO = new Map(); setTimeout(() => { JEU_MEMO = null; }, 0); }
  let m = memo ? JEU_MEMO.get(p) : null; if (!m) { m = {}; if (memo) JEU_MEMO.set(p, m); }
  if (!m[env]) { const s = serie(p, env), r = {}; s.forEach(z => { if (typeof z.r === "number" && !(z.k in r)) r[z.k] = z.r; }); m[env] = { s, r }; }
  return m[env];
}
/** le % cumulé (TWR) de ]deb, k], identique à stats(…).twr, sans le reste de stats (MWR, volatilité…) ; undefined sans mois */
function twrJeu(p, env, deb, k) { let v = 1, n = 0; serieJeuIdx(p, env).s.forEach(x => { if (x.k > deb && x.k <= k && typeof x.r === "number") { v *= 1 + x.r; n++; } }); return n ? v - 1 : undefined; }
/** La série d'un pilote telle que le jeu la voit : le mois d'ouverture n'a pas de rendement (victoires, duels, palmarès) */
function serieJeu(p, env) { return serie(p, env).map(z => typeof z.r === "number" && rJeu(p, env, z.k) === null ? Object.assign({}, z, { r: null }) : z); }
function aRendement(p, env, k) { return rJeu(p, env, k) !== null; }
function rendementsDuMois(env, k) {
  return D.personnes.map(p => { const r = rJeu(p, env, k); return r !== null ? { nom: p.nom, r } : null; }).filter(Boolean);
}
/** Places au classement cumulé ]deb, k] (seulement les personnes qui ont un relevé ce mois-là) */
function rangs(env, deb, k) {
  const l = D.personnes.filter(p => aRendement(p, env, k)).map(p => ({ nom: p.nom, t: twrJeu(p, env, deb, k) })).filter(x => ok(x.t)).sort((a, b) => b.t - a.t);
  const o = {}; l.forEach((x, i) => o[x.nom] = i + 1); return o;
}
function debAnnee(k) { return (Math.floor(k / 100) - 1) * 100 + 12; }

/* ---------- Verdict du mois ---------- */
/* v20.30 (Théo, 24/11) · SUSPENSE : tant qu'un mois n'est pas complet (il manque le relevé d'un pilote attendu), rien de ce mois ne se voit
   (ni %, ni places, ni meilleur/pire, ni courbes ou cumuls). On garde la copie brute (D_BRUT : saisie, journal, Moi de Kévin) et, à part,
   seulement { k, manquent } pour dire qui on attend. Les colonnes calculées (r[3]) du mois incomplet sont vidées dans D. */
let D_BRUT = null;
function voilerMoisIncomplet() {
  D_BRUT = D; D.attenteMois = null;
  if (!D || !D.personnes || !D.personnes.length) return;
  const copie = JSON.parse(JSON.stringify(D)), voiles = [];
  D = copie; D.attenteMois = null;
  let k = finGlobale(D, 0), garde = 0;
  while (k && garde++ < 3) {
    const v = verdictMois(0, k);
    if (!v || v.complet) break;
    voiles.push(k); if (!D.attenteMois) D.attenteMois = { k: v.k, manquent: v.manquent.slice() };
    D.personnes.forEach(p => p.rows.forEach(r => { if (r[0] === k && Array.isArray(r[3])) r[3] = r[3].map(() => null); }));
    k = cleMoins(k, 1);
  }
  D.moisVoiles = voiles;
  voilerPremierMoisPct(D);
}
/* v21.25 (Théo, 30/11) · le PREMIER relevé d'un pilote sans historique (Nicolas, novembre 2026) n'est que son point de départ :
   la ligne posée pour démarrer ne reflète pas une vraie performance. Le relevé reste (il sert de base au mois suivant),
   mais son % du mois n'est affiché nulle part (Mois, Classement, fiche, bilans). */
function voilerPremierMoisPct(d) {
  ((d && d.personnes) || []).forEach(p => {
    if (!p.pct || !Array.isArray(p.rows)) return;
    const prem = p.rows.filter(r => Array.isArray(r[3]) && [1, 6, 11].some(i => typeof r[3][i] === "number" && r[3][i] > 0)).sort((a, b) => a[0] - b[0])[0];
    if (prem && prem[4] === "pct" && prem[0] < 202612) [3, 8, 13].forEach(i => { prem[3][i] = null; });   // v22.93 : seulement la ligne de départ d'avant le tour de chauffe ; depuis, le premier mois investi compte (Théo, 10/12/2026)
  });
}
/** v20.31 (Théo, 24/11) · Un relevé manquant ne bloque pas le mois plus de 7 jours après le jour du relevé (dernier jour ouvré) :
 *  ensuite le mois se dévoile et se joue sans lui (il ne marque rien ce mois-là) ; s'il rattrape son relevé plus tard, il est recompté. */
const DELAI_RELEVE_JOURS = 7;
function delaiReleveDepasse(k) {
  const j = jourReleve(Math.floor(k / 100), k % 100);
  return Date.now() >= new Date(j.getFullYear(), j.getMonth(), j.getDate() + DELAI_RELEVE_JOURS + 1).getTime();   // à partir de minuit après le 7e jour
}
function verdictMois(env, k) {
  if (D && D.attenteMois && (!k || k === D.attenteMois.k)) return { k: D.attenteMois.k, env, du: [], manquent: D.attenteMois.manquent, complet: false, voile: true };   // v20.30 : mois incomplet, rien n'en sort
  const fin = k || finGlobale(D, env); if (!fin) return null;
  const du = rendementsDuMois(env, fin).sort((a, b) => b.r - a.r);
  const prev = cleMoins(fin, 1);
  // 30/12/2026 (Théo : « Nicolas fait partie du jeu ») : depuis décembre 2026, un pilote SANS relevé le mois d'avant (le tout premier) est attendu aussi, 7 jours comme les autres ;
  // pas s'il a déjà envoyé son relevé sans rien d'investi (ligne « pct » sans rendement).
  const nouveauAttendu = p => env === 0 && fin >= 202612 && !delaiReleveDepasse(fin) && !p.rows.some(r => r[0] === fin && r[4] === "pct");
  const attendus = D.personnes.filter(p => aRendement(p, env, prev) || aRendement(p, env, fin) || nouveauAttendu(p)).map(p => p.nom);
  const manquent = attendus.filter(n => !du.some(x => x.nom === n));
  const delai = manquent.length > 0 && delaiReleveDepasse(fin);   // v20.31 (Théo, 24/11) : 7 jours après le jour du relevé, le mois se joue sans le retardataire
  if (du.length < 2) return manquent.length && du.length ? { k: fin, env, du, manquent, complet: false } : null;
  let remontee = null;
  if (fin % 100 > 1) {
    const avant = rangs(env, debAnnee(fin), prev), apres = rangs(env, debAnnee(fin), fin);
    Object.keys(apres).forEach(n => { const g = (avant[n] || 0) - apres[n]; if (avant[n] && g > 0 && (!remontee || g > remontee.gain)) remontee = { nom: n, de: avant[n], a: apres[n], gain: g }; });
  }
  const tete = Object.entries(rangs(env, debAnnee(fin), fin)).find(([, r]) => r === 1);
  const leader = tete ? { nom: tete[0], t: stats(D, D.personnes.find(p => p.nom === tete[0]), env, debAnnee(fin), fin, null, null).twr } : null;
  const iR = (D.marche.mois.find(l => l[0] === fin) || [])[ETAT.i1 + 1];
  const exaequo = (r) => du.filter(x => Math.abs(x.r - r) < 1e-9).map(x => x.nom).join(" et ");
  return { k: fin, env, du, champion: { nom: exaequo(du[0].r), r: du[0].r, seul: du[0].r - du[1].r > 1e-9 }, lanterne: { nom: exaequo(du[du.length - 1].r), r: du[du.length - 1].r }, remontee, leader, iR: ok(iR) ? iR : null,
    battent: ok(iR) ? du.filter(x => x.r > iR).map(x => x.nom) : null, manquent, complet: !manquent.length || delai, sansReleve: delai ? manquent.slice() : [] };
}
/** Mois qui ont un verdict possible (au moins deux relevés) */
function moisVerdict(env) {
  const fin = finGlobale(D, env);
  return [...new Set(D.personnes.flatMap(p => serie(p, env).filter(z => z.k <= fin && rJeu(p, env, z.k) !== null).map(z => z.k)))]
    .filter(k => rendementsDuMois(env, k).length >= 2).sort((a, b) => a - b);
}
let VK = null;   // mois du verdict affiché (null = le dernier)
function navVerdict(v) {
  const l = moisVerdict(v.env), i = l.indexOf(v.k);
  const b = (sens, cible, lib) => '<button class="nav-v" type="button" aria-label="' + lib + '"' + (cible ? ' data-vk="' + cible + '"' : " disabled") + ">" + sens + "</button>";
  return '<span class="navs">' + b("‹", i > 0 ? l[i - 1] : null, "Mois précédent") + b("›", i >= 0 && i < l.length - 1 ? l[i + 1] : null, "Mois suivant") + "</span>";
}
function carteVerdict(v) {
  if (!v) return "";
  if (!v.complet) return '<div class="bref">⏳ Verdict de <b>' + esc(moisLong(v.k)) + "</b> dès que tout le monde a saisi son relevé : il manque " + v.manquent.map(n => "<b>" + esc(n) + "</b>").join(" et ") + "." +
    (moisVerdict(v.env).some(k => k < v.k) ? ' <button class="lien" type="button" data-vk="' + moisVerdict(v.env).filter(k => k < v.k).pop() + '">Voir le verdict précédent</button>' : "") + "</div>";
  // V15.8 · le verdict en podium : marches 2-1-3, pilotes qui tombent sur leur marche, médaille pour le vainqueur ; puis les suivants et l'indice
  const n = v.du.length, idxOk = v.iR !== null, nomI = esc(D.marche.indices[ETAT.i1]);
  const rangDe = x => v.du.findIndex(y => Math.abs(y.r - x.r) < 1e-9) + 1, rangDernier = rangDe(v.du[n - 1]);
  const tete = nom => (typeof avatar === "function" && saisonVisible() ? avatar(nom) : '<span class="vp-ini" style="--c:' + couleur(nom) + '">' + esc(nom.slice(0, 1)) + "</span>");
  const marche = (x, place) => {
    if (!x) return '<div class="vp-m vp-' + place + ' vide"></div>';
    const rg = rangDe(x), bat = idxOk && x.r > v.iR;
    return '<div class="vp-m vp-' + place + (rg === 1 ? " champ" : "") + '" style="--c:' + couleur(x.nom) + '" data-fiche="' + esc(x.nom) + '" role="button" tabindex="0" aria-label="Vitrine de ' + esc(x.nom) + '">' +
      '<div class="vp-p">' + (rg === 1 ? '<span class="vp-cour" aria-hidden="true">🥇</span>' : "") + tete(x.nom) + '<b style="color:' + couleur(x.nom) + '">' + esc(x.nom) + "</b>" +   /* v22.03 (Théo, 04/12) : plus de plaque sur le podium du verdict, « ça fait lourd » (elle reste au Classement, au Grand Prix et dans la vitrine) */
      '<em class="' + sens(x.r) + '" data-cv="' + x.r + '" data-cf="pct">' + pct(x.r) + "</em>" + (bat ? '<i class="vp-bat" title="Bat ' + nomI + '">🎯</i>' : "") + "</div>" +
      '<div class="vp-s"><span class="vp-rg">' + rg + "</span>" + (rg === 1 ? "<small>champion</small>" : "") + "</div></div>";
  };
  const top = v.du.slice(0, 3), suite = v.du.slice(3);
  const autres = suite.map(x => { const rg = rangDe(x), tortue = n >= 3 && rg === rangDernier && rg > 1, bat = idxOk && x.r > v.iR;
    return '<div class="vp-l' + (tortue ? " lanterne" : "") + '" data-fiche="' + esc(x.nom) + '" role="button" tabindex="0" aria-label="Vitrine de ' + esc(x.nom) + '"><span class="vp-lrg">' + rangTxt(rg) + "</span>" + tete(x.nom) + '<b style="color:' + couleur(x.nom) + '">' + esc(x.nom) + "</b>" + (tortue ? '<span class="vp-tag">🐢 lanterne rouge</span>' : "") +
      '<em class="' + sens(x.r) + '">' + pct(x.r) + (bat ? " 🎯" : "") + "</em></div>"; }).join("");
  const barreIdx = idxOk ? '<div class="vp-idx"><span>🎯 ' + nomI + " <b>" + pct(v.iR) + "</b>" + (moisProvisoire(v.k) ? ' <small class="idx-prov" title="Le mois n\'est pas fini : le chiffre se fige le soir du dernier jour de bourse">provisoire</small>' : "") + "</span><span>" + (v.battent.length ? v.battent.length + " sur " + n + " l'" + (v.battent.length > 1 ? "ont" : "a") + " battu" + (moisProvisoire(v.k) ? " pour l'instant" : "") : "personne ne l'a battu" + (moisProvisoire(v.k) ? " pour l'instant" : "")) +
    '</span><span class="vp-jauge" aria-hidden="true">' + v.du.map(x => '<i style="background:' + (x.r > v.iR ? "var(--up)" : "var(--rule)") + '"></i>').join("") + "</span></div>" : "";
  return '<div class="verdict vp"><div class="v-h"><span>' + navVerdict(v) + "Verdict · " + esc(moisLong(v.k)) + (v.env ? " · " + esc(ENVELOPPES[v.env]) : "") + "</span></div>" +
    '<div class="vp-podium">' + marche(top[1], 2) + marche(top[0], 1) + marche(top[2], 3) + "</div>" +
    (autres ? '<div class="vp-suite">' + autres + "</div>" : "") + barreIdx +
    ((v.sansReleve || []).length ? '<p class="v-n">⏱️ Pas de relevé pour ' + v.sansReleve.map(n => "<b>" + esc(n) + "</b>").join(" et ") + " 7 jours après la date : mois joué sans " + (v.sansReleve.length > 1 ? "eux" : "lui") + " (rattrapable s'" + (v.sansReleve.length > 1 ? "ils saisissent leur" : "il saisit son") + " relevé).</p>" : "") +
    '<p class="v-n">' + esc(moisLong(v.k).replace(/^./, c => c.toUpperCase())) + " seul : la chance y pèse plus que le talent.</p></div>";
}
function brancherVerdict(v) {
  const boite = $("#boite-verdict"); if (!boite) return;
  boite.querySelectorAll("[data-fiche]").forEach(b => { const go = () => { ETAT.fiche = b.dataset.fiche; garder(); allerA("fiche"); };
    b.addEventListener("click", go); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
  boite.querySelectorAll("[data-vk]").forEach(b => b.addEventListener("click", () => {
    const k = +b.dataset.vk, l = moisVerdict(ETAT.env);
    VK = k === l[l.length - 1] ? null : k;
    const nv = verdictMois(ETAT.env, k);
    const rid = rideauVerdict(nv);   // 30/12/2026 : la flèche « mois suivant » ne dévoile jamais une course pas encore regardée
    boite.classList.remove("calme"); boite.innerHTML = rid ? htmlRideauVerdict(rid) : carteVerdict(nv); brancherVerdict(nv); if (!rid) compterChiffres(boite);
  }));
}

