/* Versus · Podium : saison, cartes, écurie, défis, exclusifs (extrait d'index.html, V14.2). Les fichiers js/ se chargent dans l'ordre de leur numéro. */
"use strict";
/* ============================================================
   PODIUM · SAISON 1
   Le 1er janvier 2027, tout le monde repart de zéro : championnat à points,
   écurie à personnaliser, défis à débloquer. Ce qui s'est passé avant ne compte pas.
   Jusque-là, les autres voient un teaser ; l'administrateur peut ouvrir un aperçu
   (la saison rejouée sur 2026) pour faire ses retours.
   Tout est recalculé à partir des relevés ; seule l'écurie choisie est stockée (propriété ECURIE).
   Référence fixe : portefeuille total contre le S&P 500, quels que soient les filtres.
   ============================================================ */
// noel : dévoilement détaillé dans le teaser ; chauffe : tour de chauffe de décembre 2026 (tout marche, rien ne compte)
const SAISON = { premiere: 2027, depart: new Date(2027, 0, 1), chauffe: new Date(Date.UTC(2026, 10, 21, 8, 0)), noel: new Date(2026, 10, 20) };
const CHAUFFE_K = 202612;
function saisonOuverte() { return Date.now() >= SAISON.depart.getTime(); }
function chauffeOuverte() { return Date.now() >= SAISON.chauffe.getTime(); }
function apercuSaison() { return !saisonOuverte() && estAdmin() && apercuAutorise() && stock.get("versus.apercuSaison") === "1"; }
function saisonVisible() { return saisonOuverte() || apercuSaison() || chauffeOuverte(); }
/** La « saison » 2026 hors aperçu admin, c'est le tour de chauffe : décembre seul, sans défis, badges ni exclusifs */
function estChauffe(y) { return y === SAISON.premiere - 1 && !apercuSaison(); }
/** v17.5 · la saison 2027 est-elle jouée pour de vrai (ou en aperçu admin) ? Fondé sur la DATE, pas sur l'onglet choisi : avant le 1/1/2027, ni écurie, ni badges, ni trophées, ni univers 2027 */
function saisonJouee() { return saisonOuverte() || apercuSaison(); }
/** v17.5 · à partir du 20 décembre 2026 : l'onglet « Saison 1 » s'ouvre, mais seulement le Stand (carte de janvier, pronostic, rival) ; seul l'univers de janvier est dévoilé */
function janvierAnnonce() { return Date.now() >= new Date(SAISON.premiere - 1, 11, 20).getTime(); }
/** V16.22 · pendant le tour de chauffe : seulement les bases (course + cartes) ; écurie, badges, trophées et objets attendent janvier (demande de Théo) */
function basesSeules() { try { return !apercuSaison() && (!saisonOuverte() || estChauffe(saisonCourante())); } catch (e) { return false; } }
/** v20.61 (Théo, 25/11) · l'Écurie ouvre pendant le tour de chauffe (avant : en janvier, règle v20.44).
 *  Jusqu'au 31 décembre : seulement les objets de DÉPART (rien de 2027 : ni monde, ni succès, ni univers) ; l'onglet Trophées reste caché jusqu'au 1er janvier.
 *  ⭐ OUVERTURE (Théo, 26/11) : avancée du 1er décembre au 26 novembre 2026 à 0 h, heure de Paris. SEUL endroit à changer côté appli ;
 *  même date que VS_ECURIE_OUVRE dans le serveur (app_scripts, versus/API.js). Avent, cartes et tour de chauffe gardent leurs dates. */
const ECURIE_OUVRE = new Date("2026-11-26T00:00:00+01:00");
function ecurieOuverte() { return saisonJouee() || Date.now() >= ECURIE_OUVRE.getTime(); }
/** « 26 novembre » (« 1<sup>er</sup> décembre » si on revenait au 1er) : le jour d'ouverture de l'écurie, en clair, pour les textes */
function jourEcurie(html) { const d = new Date(ECURIE_OUVRE.getTime() + 3600e3), j = d.getUTCDate(); return (j === 1 ? (html ? "1<sup>er</sup>" : "1er") : j) + " " + MOIS_L[d.getUTCMonth()]; }
/* ---------- 26/11 (Théo) · bandeau « 🏎️ Nouveau : ton écurie est ouverte ! » en haut du Classement, pour tous les joueurs, dès l'ouverture ----------
   Disparaît après la première visite de l'Écurie ou au toucher de ✕ (mémoire de l'appareil, versus.ecuBandeau), et au plus tard le 1/12/2026 à 0 h (Paris).
   Jamais en aperçu admin ni en simulation. */
const ECURIE_BANDEAU_FIN = new Date("2026-12-01T00:00:00+01:00");
function ecuBandeauVu() { try { return stock.get("versus.ecuBandeau") === "1"; } catch (e) { return false; } }
function ecuBandeauFini() { try { stock.set("versus.ecuBandeau", "1"); } catch (e) { /* mémoire indisponible : rien */ } }
function ecuBandeauVisible() {
  try { return SOURCE === "api" && ecurieOuverte() && Date.now() < ECURIE_BANDEAU_FIN.getTime() && !apercuSaison() && !(typeof simulation === "function" && simulation()) && !ecuBandeauVu() && !!quiEcurie() && D.personnes.some(p => p.nom === quiEcurie()); } catch (e) { return false; }
}
function poserBandeauEcurie() {
  try {
    const v = document.querySelector("#v-classement"); if (!v) return;
    let el = v.querySelector(":scope > .ecu-bandeau");
    if (!ecuBandeauVisible()) { if (el) el.remove(); return; }
    if (el) return;
    v.insertAdjacentHTML("afterbegin", '<div class="ecu-bandeau" role="region" aria-label="Nouveau : ton écurie est ouverte"><button type="button" class="ecu-b-go" data-ecu-bandeau-go><span class="ecu-b-ico" aria-hidden="true">🏎️</span><span class="ecu-b-t"><b>Nouveau : ton écurie est ouverte !</b><small>Personnalise ta F1 · ' + esc(cheminEcurie()) + '</small></span><span class="ecu-b-btn">Ouvrir</span></button><button type="button" class="ecu-b-x" data-ecu-bandeau-x aria-label="Fermer l\'annonce">✕</button></div>');
    el = v.querySelector(":scope > .ecu-bandeau");
    el.querySelector("[data-ecu-bandeau-x]").addEventListener("click", ev => { ev.stopPropagation(); ecuBandeauFini(); el.remove(); });
    el.querySelector("[data-ecu-bandeau-go]").addEventListener("click", () => { ecuBandeauFini(); el.remove(); jxChoisir("bourse"); ETAT.podium = "ecurie"; garder();
      try { allerA("trophees"); rendreTrophees(); scrollTo(0, 0); } catch (e) { /* rien */ } });
  } catch (e) { /* jamais bloquant */ }
}
if (typeof window.rendreClassement === "function") { const f0 = window.rendreClassement; window.rendreClassement = function () { const r = f0.apply(this, arguments); poserBandeauEcurie(); return r; }; }
/** jusqu'au 31 décembre 2026 : l'écurie est ouverte, mais seulement avec les objets de départ */
function ecurieDepart() { return ecurieOuverte() && basesSeules(); }
/** v17.5 · onglet « Saison 1 » ouvert avant le 1er janvier (du 20 au 31 décembre) : seulement le Stand */
function standSeul(y) { return !saisonJouee() && y >= SAISON.premiere || saisonOuverte() && y > new Date(Date.now()).getFullYear(); }   // 🔗 2028 : la saison suivante (du 20 au 31 décembre) n'a que son Stand
/** Saisons qu'on peut ouvrir dans le Podium : le tour de chauffe (dès le 21 novembre), puis la Saison 1 (à partir du 20 décembre, Stand seul jusqu'au 1er janvier) */
function anneesPodium() {
  if (apercuSaison()) return anneesSaison();
  if (!chauffeOuverte()) return [];
  const l = Date.now() < new Date(SAISON.premiere, 1, 1).getTime() ? [SAISON.premiere - 1] : [];   // la chauffe reste consultable jusqu'à fin janvier
  if (!saisonOuverte() && !janvierAnnonce()) return l;   // v17.5 : pas de Saison 1 avant le 20 décembre
  for (let y = SAISON.premiere; y <= Math.max(SAISON.premiere, anPodiumMax()); y++) l.push(y); return l;
}
/** 🔗 2028 (relecture sécurité du 17/12/2026) : dès le 20 décembre, chaque année jusqu'en 2050, la saison suivante s'ouvre aussi (son Stand :
 *  cartes de janvier, pronostic, rival), comme en décembre 2026 ; le 19 décembre, rien. Le serveur accepte déjà (vsFenetre_ : du 20 du mois d'avant). */
function anPodiumMax() { const d = new Date(Date.now()); return d.getFullYear() + (d.getMonth() === 11 && d.getDate() >= 20 ? 1 : 0); }
/** Jour limite (exclu) pour poser une carte ou lancer un duel du mois k : le 1er de k, à 0 h (chauffe comprise), jour de la révélation.
    Théo (26/11) : cartes du 20 au DERNIER JOUR du mois précédent inclus, révélées le 1er (avant : jusqu'au 1er inclus, révélées le 2). */
function jourLimite(k) { return 1; }
/** Dernier jour (inclus) pour poser la carte du mois k, en clair : « 30 novembre », « 28 février »… */
function finFenetre(k) { const d = new Date(Math.floor(k / 100), k % 100 - 1, 0, 12); return d.getDate() + " " + MOIS_L[d.getMonth()]; }
/** Saisons jouées (2027, 2028…) ; en aperçu, une répétition sur 2026 */
function anneesSaison() {
  if (!saisonOuverte()) return apercuSaison() ? [SAISON.premiere - 1] : [];
  const l = []; for (let y = SAISON.premiere; y <= Math.max(SAISON.premiere, new Date(Date.now()).getFullYear()); y++) l.push(y); return l;
}
function numeroSaison(y) { return Math.max(1, y - SAISON.premiere + 1); }

/* ---------- Championnat : points de place du mois (le dernier ne marque pas, V15), +1 si le mois bat le S&P 500 ----------
   Théo, 08/12/2026 : dès la saison 2027 (janvier 2027 inclus), 5 · 3 · 2 · 1 · 0 à 5 pilotes, comme le classement des jeux ;
   à 4 pilotes 5 · 3 · 2 · 0 (même logique qu'avant : les 3 premiers comme à 5, le dernier à 0).
   Le tour de chauffe de décembre 2026 garde l'ancien barème (6 · 4 · 2 · 1 · 0 / 6 · 4 · 2 · 0) : on ne change rien en cours de route. */
const BAREME = [5, 3, 2, 0], BAREME5 = [5, 3, 2, 1, 0];             // dès janvier 2027
const BAREME_V1 = [6, 4, 2, 0], BAREME5_V1 = [6, 4, 2, 1, 0];       // jusqu'au tour de chauffe (V16.20 : à 5 pilotes, le 4e garde 1 point, Théo 19/11)
const BAREME_DEPUIS = 202701;
/** v20.83 · barème montré dans les règles : celui de la saison 2027 (tous les pilotes inscrits), même avant le 1er relevé du 5e ; le calcul des points garde baremeJ() */
function baremeAffiche() { try { return baremeJ(D && D.personnes ? D.personnes.length : undefined); } catch (e) { return BAREME5; } }
/** barème selon le nombre de pilotes et le mois k (AAAAMM) : avant BAREME_DEPUIS, l'ancien ; sans k, celui de la saison 2027 */
function baremeJ(n, k) { const cinq = (n !== undefined ? n : nbPilotesEnJeu()) >= 5, v1 = k !== undefined && k !== null && k < BAREME_DEPUIS; return v1 ? (cinq ? BAREME5_V1 : BAREME_V1) : (cinq ? BAREME5 : BAREME); }
/** pendant le tour de chauffe : une ligne pour dire que décembre 2026 garde l'ancien barème (vide dès janvier 2027) */
function noteBaremeChauffe() { const d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1; if (k >= BAREME_DEPUIS) return "";
  let n; try { n = nbPilotesEnJeu(); } catch (e) { }   // relecture jeu-arbitre (08/12) : les pilotes en jeu, comme le calcul
  return '<p class="rg-note rg-bar-note">🔥 Tour de chauffe de décembre 2026 : ancien barème (' + baremeJ(n, CHAUFFE_K).join(" · ") + "). Dès janvier 2027 : " + baremeJ(n).join(" · ") + ", comme les jeux.</p>"; }
/** v20.25 · pilotes déjà en jeu (au moins un relevé avec une valeur) : un nouveau venu ne change le barème affiché qu'une fois lancé */
function nbPilotesEnJeu() { try { return D.personnes.filter(p => serie(p, 0).some(z => z.val > 0)).length || D.personnes.length; } catch (e) { return 4; } }
function ptsRang(r, n, k) { const b = baremeJ(n, k); return b[r - 1] !== undefined ? b[r - 1] : 0; }
/* ---------- V15 · Défi du mois : un par mois de l'année, annoncé le 20 du mois d'avant ; +1 à chaque pilote qui le réussit ---------- */
const DEFIS_MOIS = {
  1: { ico: "💻", txt: "Bats le Nasdaq-100", idx: "Nasdaq-100" },
  2: { ico: "📈", txt: "Finis le mois en positif", test: "positif" },
  3: { ico: "🥇", txt: "Fais mieux que l'or", idx: "Or (non couvert)" },
  4: { ico: "🌍", txt: "Bats le MSCI Monde", idx: "MSCI Monde" },
  5: { ico: "🎯", txt: "Bats le S&P 500 d'au moins 1 point", test: "sp1" },
  6: { ico: "🇪🇺", txt: "Fais mieux que l'Euro Stoxx 50", idx: "Euro Stoxx 50" },
  7: { ico: "⏫", txt: "Fais mieux que ton mois de juin", test: "progres" },
  8: { ico: "🌏", txt: "Fais mieux que les marchés émergents", idx: "Marchés émergents" },
  9: { ico: "🛡️", txt: "Ne perds pas plus de 1 %", test: "limite" },
  10: { ico: "⚖️", txt: "Fais mieux que la moyenne des pilotes", test: "moyenne" },
  11: { ico: "🔌", txt: "Fais mieux que les semi-conducteurs", idx: "Semi-conducteurs" },
  12: { ico: "🏆", txt: "Monte sur le podium du mois (top 3)", test: "podium" }
};
function defiDuMois(k) { return k && k !== CHAUFFE_K ? DEFIS_MOIS[k % 100] || null : null; }
function indiceNomMois(nom, k) { const i = D.marche.indices.indexOf(nom), l = i >= 0 ? D.marche.mois.find(x => x[0] === k) : null, v = l ? l[i + 1] : null; return ok(v) ? v : null; }
/** Le pilote x réussit-il le défi du mois k ? (l = tout le mois, prev = mois d'avant, iR = S&P 500 du mois) */
function defiReussi(d, k, x, l, prev, iR) {
  if (!d) return false;
  if (d.idx) { const v = indiceNomMois(d.idx, k); return v !== null && x.r > v + 1e-12; }
  if (d.test === "positif") return x.r > 0;
  if (d.test === "sp1") return iR !== null && x.r > iR + 0.01;
  if (d.test === "progres") { const p = prev && prev.find(z => z.nom === x.nom); return !!p && x.r > p.r + 1e-12; }
  if (d.test === "limite") return x.r >= -0.01;
  if (d.test === "moyenne") return x.r > l.reduce((s, z) => s + z.r, 0) / l.length + 1e-12;
  if (d.test === "podium") return x.rg <= 3;
  return false;
}
function indiceMois(k) { const l = D.marche.mois.find(x => x[0] === k), v = l ? l[iRef() + 1] : null; return ok(v) ? v : null; }
let MEMO_SAISON = { d: null, m: {} };
/** v16.84 · résultats inventés (admin, saison simulée) : rendements fixes entre −4 % et +5 % selon le nom et le mois */
function fauxVerdict(k) {
  const h = t => { let x = 2166136261; for (const c of t) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return ((x >>> 0) % 10000) / 10000; };
  const du = D.personnes.map(p => ({ nom: p.nom, r: -0.04 + 0.09 * h(p.nom + ":" + k) })).sort((a, b) => b.r - a.r);
  return { k, env: 0, du, manquent: [], complet: true, simule: true };
}
/** v17.53 : les premiers du tour de chauffe (ex æquo compris) */
/** 🏆 (Théo, 16/12/2026) début janvier, tant que le classement 2027 est vide : le bouton « Vitrines » ouvre la vitrine du 1er de la Bourse en décembre 2026 (le 2e si c'est soi) */
function vitrineNoel(moi) { try { const m = championnat(SAISON.premiere - 1).mois.find(x => x.k === CHAUFFE_K); if (!m) return null; return m.l.slice().sort((a, b) => a.rg - b.rg).map(x => x.nom).find(n => n !== moi) || null; } catch (e) { return null; } }
function premiersChauffe(c) { const m = c.mois.find(x => x.k === CHAUFFE_K), p = m ? m.l.filter(x => x.rg === 1).map(x => x.nom) : []; return p.length ? p : [c.classement[0]]; }
function championnat(y) {
  if (MEMO_SAISON.d !== D) MEMO_SAISON = { d: D, m: {} };
  if (MEMO_SAISON.m[y]) return MEMO_SAISON.m[y];
  const ch = estChauffe(y), deb = ch ? CHAUFFE_K - 1 : (y - 1) * 100 + 12, f = ch ? CHAUFFE_K : y * 100 + 12;
  const tot = {}; D.personnes.forEach(p => tot[p.nom] = { pts: 0, v: 0, pod: 0, bonus: 0, n: 0, cum: 1 });
  const J = {}; D.personnes.forEach(p => J[p.nom] = { xp: 0, niv: 1, pioche: [], deck: deckBonus(y, p.nom), i: 0, bj: [] });
  const SERIE = {};
  let prevL = null;
  const ordre = (a, b) => tot[b].pts - tot[a].pts || tot[b].v - tot[a].v || tot[b].cum - tot[a].cum;
  const mois = []; let attente = null;
  /* v16.84 · « Tout afficher » (admin) : la saison simulée va jusqu'à décembre ; les mois sans vrais résultats reçoivent des résultats INVENTÉS (fixes, marqués simule) */
  const simu = !ch && y === SAISON.premiere - 1 && apercuSaison(), listeK = moisVerdict(0).filter(k => k > deb && k <= f);
  if (simu) for (let k = y * 100 + 1; k <= f; k++) if (!listeK.includes(k) && k > Math.min(...listeK.concat([f]))) listeK.push(k);
  if (D.attenteMois && D.attenteMois.k > deb && Math.floor(D.attenteMois.k / 100) === y && !listeK.includes(D.attenteMois.k)) listeK.push(D.attenteMois.k);   // v20.30 : le mois voilé reste « en attente »
  listeK.sort((a, b) => a - b).forEach(k => {
    let v = verdictMois(0, k);
    if (simu && (!v || !v.complet)) v = fauxVerdict(k);
    if (!v || !v.complet) { if (v) attente = v; return; }
    const PG = ch ? null : piegeMois(y, k), iR = indiceMois(k);   // V15.5 : piège du circuit
    // v20.52 (Théo, 25/11) : « Un aller et retour » (places sur deux mois cumulés) retiré ; les places se jouent toujours sur le mois seul
    const du = v.du.map(x => Object.assign({}, x, { rc: x.r })).sort((a, b) => b.rc - a.rc), n = du.length;
    // places : ex æquo à 1e-9 près ; « Murs proches » : à moins de 0,2 point du pilote juste devant, on partage sa place
    const RG = []; du.forEach((x, i) => { RG[i] = i && du[i - 1].rc - x.rc < (PG && PG.id === "murs" ? 0.002 : 0) + 1e-9 ? RG[i - 1] : i + 1; });
    const rgMax = n ? Math.max(...RG) : 0;
    const avant = mois.length ? mois[mois.length - 1].places : null, cumAvant = mois.length ? mois[mois.length - 1].cumul : null, spec = moisSpecial(y, k);
    const derniers = avant && Object.keys(avant).length >= 2 ? (mx => Object.keys(avant).filter(nm => avant[nm] === mx))(Math.max(...Object.values(avant))) : [];
    const seuil = PG && PG.id === "mirage" ? 0.005 : 0;   // « Mirage » : le 🎯 demande 0,5 point d'avance sur l'indice
    const l = du.map((x, i) => {
      // 🎯 : +1 ; +2 au Rassemblement des héros et sous « L'œil de l'archer elfe » (avril, v20.52) ; le Turbo y ajoute toujours +2 (donc +3, ou +4 ces mois-là)
      const rg = RG[i], bonus = iR !== null && x.r > iR + seuil + (seuil ? -1e-12 : 0) ? (spec && (spec.id === "monza" || spec.heros) || PG && PG.id === "mille" ? 2 : 1) : 0;
      const dernier = n >= 3 && rg > 1 && rg === rgMax;
      // 🌑 Côté obscur (v20.52, Théo 25/11, option A) : le dernier du championnat avant juin marque ses points de place ×2, et au moins 2 (dernier du mois : 2 au lieu de 0)
      const cote = !!(spec && spec.id === "monaco" && derniers.includes(x.nom));
      // barème du mois (Théo, 08/12/2026) : le tour de chauffe garde l'ancien ; la saison (et sa répétition admin sur 2026) prend celui de 2027
      const mult = spec && (spec.id === "finale" || cote) ? 2 : 1, base = PG && PG.id === "nuit" && dernier ? 2 : ptsRang(rg, n, ch ? k : Math.max(k, BAREME_DEPUIS)), vainq = spec && spec.id === "silverstone" && rg === 1 ? 2 : 0;
      const plancher = cote && base * mult < 2 ? 2 - base * mult : 0;
      const o = { nom: x.nom, r: x.r, rg, base, mult, vainq, p: base * mult + plancher + bonus + vainq, bonus, dernier, ecart: rg === 1 && n > 1 ? x.rc - du[1].rc : null, niv: J[x.nom] ? J[x.nom].niv : 1, piege: PG ? PG.id : undefined };
      if (plancher) o.plancher = plancher;
      return o;
    });
    // cartes révélées, plafonnées à +4 chacune : la carte du mois (main de base) et, EN PLUS (Théo, 26/11), la carte bonus piochée (une par mois au plus, chacune une fois par saison)
    l.forEach(x => {
      const c = carteDe(y, x.nom, k), j = J[x.nom]; if (!c || !j) return;
      const ctx = () => ({ up: amelioAu(y, x.nom, k, j.niv), prev: prevL, cumAvant, piege: PG });
      const bon = bonusPosee(c);
      if (bon && carteDef(bon)) {
        if (!regleActive("pioche", k) || !j.pioche.some(z => z.c === bon && z.k < k)) x.carteB = { id: bon, gain: 0, cible: null, invalide: true };
        else if (j.bj.includes(bon)) x.carteB = { id: bon, gain: 0, cible: null, invalide: true, deja: true };
        else { j.bj.push(bon); x._b = bon; x._gb = effetCarte({ c: bon, revele: true }, x, l, avant, iR, ctx()); }
      }
      const base = basePosee(c); if (!base) return;
      if (PG && PG.id === "chaleur" && base === "turbo") { x.carte = { id: base, gain: 0, cible: null, invalide: true, piege: true }; return; }   // « La forêt endormie » (ex-« Chaleur ») : Turbo interdit
      if (PG && PG.id === "sirenes" && base === "pari") { x.carte = { id: base, gain: 0, cible: null, invalide: true, piege: true }; return; }   // V16.55 « Chant des Sirènes » : Pari interdit   // « Chaleur » : Turbo interdit
      x._c = c; x._g = effetCarte(Object.assign({}, c, { revele: true }), x, l, avant, iR, ctx());
    });
    // Théo, 26/11 : l'atout du circuit (+1, bouchon) est supprimé ; la carte garde son effet, plafonné à +4
    l.forEach(x => {
      if (!x._c) return;
      const c = x._c, g = Math.min(PLAFOND_CARTE, x._g);
      x.carte = { id: c.c, gain: g, cible: c.cible || null }; x.p += g;
      if (c.c === "pari" && c.cible) { const xc = l.find(z => z.nom === c.cible); if (xc) (xc.vise = xc.vise || []).push({ par: x.nom, gain: g }); }
      delete x._c; delete x._g;
    });
    l.forEach(x => { if (!x._b) return; const g = Math.min(PLAFOND_CARTE, x._gb); x.carteB = { id: x._b, gain: g, cible: null }; x.p += g; delete x._b; delete x._gb; });   // la carte bonus, en plus
    // bonus d'équipe : tous les pilotes du mois battent le S&P 500 → +1 chacun
    if (!ch && regleActive("equipe", k) && iR !== null && l.length >= 2 && l.every(x => x.r > iR)) l.forEach(x => { x.equipe = 1; x.p += 1; });
    // série (V15) : +1 à chaque 3e mois d'affilée SANS FINIR DERNIER (remise à zéro à chaque saison)
    l.forEach(x => {
      const ok3 = !x.dernier; SERIE[x.nom] = ok3 ? (SERIE[x.nom] || 0) + 1 : 0;
      if (!ch && ok3 && regleActive("serie", k) && SERIE[x.nom] % 3 === 0) { x.serie = SERIE[x.nom]; x.p += 1; }
    });
    Object.keys(SERIE).forEach(n => { if (!l.some(x => x.nom === n)) SERIE[n] = 0; });   // v20.33 (Théo, 24/11) : absent ce mois-là → la série repart de zéro
    // pronostic du mois : +1 vainqueur juste (victoire partagée comprise), +1 si juste sur « le S&P 500 fait-il plus de +1 % ? » (V15)
    // ⏱️ pole position (V15) : le chiffre le plus proche du S&P 500 du mois gagne +1 (partagé en cas d'égalité)
    if (!ch && regleActive("prono", k)) {
      const P = {}; l.forEach(x => { const pr = pronoDe(y, x.nom, k); if (pr && !pr.cache) P[x.nom] = pr; });
      const poles = regleActive("pole", k) && iR !== null ? Object.keys(P).filter(nm => typeof P[nm].p === "number" && isFinite(P[nm].p)) : [];
      const dMin = poles.length ? Math.min(...poles.map(nm => Math.abs(P[nm].p / 100 - iR))) : null;
      l.forEach(x => {
        const pr = P[x.nom]; if (!pr) return;
        const okV = pr.v ? (l.some(z => z.nom === pr.v && z.rg === 1) ? (PG && PG.id === "chaos" ? 2 : 1) : (PG && PG.id === "chaos" ? -1 : 0)) : 0, okI = pr.i && iR !== null && (pr.i === "h") === (iR > 0.01) ? 1 : 0;
        const okP = dMin !== null && poles.includes(x.nom) && Math.abs(Math.abs(pr.p / 100 - iR) - dMin) < 1e-9 ? 1 : 0;
        x.prono = { v: pr.v || null, i: pr.i || null, p: typeof pr.p === "number" ? pr.p : null, pole: okP, pts: okV + okI + okP }; x.p += okV + okI + okP;
      });
    }
    // 🏁 défi du mois (V15) : +1 à chaque pilote qui le réussit
    const dfM = !ch && regleActive("defi", k) ? defiDuMois(k) : null;
    if (dfM) l.forEach(x => { if (defiReussi(dfM, k, x, l, prevL, iR)) { x.defi = 1; x.p += 1; } });
    l.forEach(x => { x.p = Math.max(0, x.p); });
    // XP, niveaux et pioche (dans l'ordre de la pioche de chacun)
    l.forEach(x => {
      const j = J[x.nom]; if (!j) return;
      j.xp += x.base + x.bonus + (x.dernier ? 3 : 0);
      const nv = niveauXP(j.xp), avecNiv = regleActive("niveaux", k); let tir = (avecNiv ? Math.max(0, nv - j.niv) : 0) + (x.dernier ? 1 : 0); x.monte = avecNiv ? nv - j.niv : 0; j.niv = nv;
      x.pioche = []; while (tir-- > 0 && j.i < j.deck.length) { const c = j.deck[j.i++]; j.pioche.push({ c, k }); x.pioche.push(c); }
    });
    prevL = l;
    l.forEach(x => { const t = tot[x.nom]; t.pts += x.p; t.n++; t.cum *= 1 + x.r; t.bonus += x.bonus; if (x.rg === 1) t.v++; if (x.rg <= 3) t.pod++; });
    const presents = Object.keys(tot).filter(nm => tot[nm].n).sort(ordre), places = {}, cumul = {};
    presents.forEach((nm, i) => { places[nm] = i + 1; cumul[nm] = tot[nm].pts; });
    mois.push({ k, iR, l, places, cumul, spec, piege: PG });
  });
  const finSaison = { rival: {}, regul: [] }; // qui reçoit chaque +3 de fin de saison, même sans ligne en décembre
  // rival de la saison : +3 (V15, au lieu de +5) en fin de saison si tu finis devant ton rival (classement avant ce bonus)
  if (!ch && mois.length && mois[mois.length - 1].k === f && regleActive("rival", f)) {
    const avantR = Object.keys(tot).filter(nm => tot[nm].n).sort(ordre), der = mois[mois.length - 1];
    avantR.forEach(nm => { const r = rivalDe(y, nm); if (!r || r.cache || !r.r) return; const ir = avantR.indexOf(r.r);
      if (ir >= 0 && avantR.indexOf(nm) < ir) { tot[nm].pts += 3; finSaison.rival[nm] = r.r; const x = der.l.find(z => z.nom === nm); if (x) { x.rival = r.r; x.p += 3; } der.cumul[nm] = tot[nm].pts; } });
  }
  // 🛡️ trophée de la régularité (V15) : +3 en fin de saison à qui a fini le moins souvent dernier (départage : le plus de mois positifs)
  if (!ch && mois.length && mois[mois.length - 1].k === f && regleActive("regularite", f)) {
    const der = mois[mois.length - 1], R = {};
    Object.keys(tot).filter(nm => tot[nm].n).forEach(nm => { R[nm] = { d: mois.filter(m => m.l.some(z => z.nom === nm && z.dernier)).length, pos: mois.filter(m => m.l.some(z => z.nom === nm && z.r > 0)).length }; });
    const noms = Object.keys(R), dMin = Math.min(...noms.map(nm => R[nm].d)), pMax = Math.max(...noms.filter(nm => R[nm].d === dMin).map(nm => R[nm].pos));
    if (noms.length >= 2) noms.filter(nm => R[nm].d === dMin && R[nm].pos === pMax).forEach(nm => { tot[nm].pts += 3; finSaison.regul.push(nm); const x = der.l.find(z => z.nom === nm); if (x) { x.regul = R[nm].d; x.p += 3; } der.cumul[nm] = tot[nm].pts; });
  }
  const classement = Object.keys(tot).filter(nm => tot[nm].n).sort(ordre);
  const val = { y, deb, f, jeu: J, chauffe: ch, mois, attente: attente && (!mois.length || attente.k > mois[mois.length - 1].k) ? attente : null, tot, classement, finSaison, complete: mois.length > 0 && mois[mois.length - 1].k === f };
  MEMO_SAISON.m[y] = val;
  return val;
}

/* ---------- Anciens défis (4 familles × 4 niveaux) et anciens secrets : RETIRÉS à la refonte des badges (Théo, 24/11), ni affichés ni comptés.
   Leurs objets d'écurie sont redistribués aux trophées des mondes, au Gant et aux secrets dorés. Gardés ici pour mémoire (et pour 2028). ---------- */
const NIVEAUX = ["", "Bronze", "Argent", "Or", "Platine"], MEDAILLES = ["", "🥉", "🥈", "🥇", "💎"];
const DEFIS = [
  { id: "perf1", fam: "Performance", niv: 1, nom: "Chasseur d'indice", def: "battre le S&P 500 sur 3 mois de la saison", gain: [["trainee", "halo"]] },
  { id: "perf2", fam: "Performance", niv: 2, nom: "Six de rang", def: "devant le S&P 500 sur 6 mois consécutifs, cumulés", gain: [["casque", "eclair"], ["fond", "aurore"]] },
  { id: "perf3", fam: "Performance", niv: 3, nom: "Grand cru", def: "atteindre +20 % cumulés dans la saison", gain: [["livree", "chrome"], ["finition", "or"], ["circuit", "desert"]], unite: " %" },
  { id: "perf4", fam: "Performance", niv: 4, nom: "Dynastie", def: "finir 3 saisons devant le S&P 500", gain: [["livree", "arcenciel"], ["fond", "galaxie"]] },
  { id: "comp1", fam: "Compétition", niv: 1, nom: "Triplé", def: "3 victoires mensuelles dans la saison", gain: [["klaxon", "damier"], ["finition", "argent"]] },
  { id: "comp2", fam: "Compétition", niv: 2, nom: "Série noire", def: "3 victoires mensuelles d'affilée", gain: [["trainee", "flammes"], ["fond", "flammes"]] },
  { id: "comp3", fam: "Compétition", niv: 3, nom: "Champion", def: "remporter le championnat de la saison", gain: [["livree", "or"], ["casque", "etoile"], ["fond", "or"], ["circuit", "monaco"]] },
  { id: "comp4", fam: "Compétition", niv: 4, nom: "Légende", def: "remporter 2 championnats", gain: [["casque", "holo"]] },
  { id: "reg1", fam: "Régularité", niv: 1, nom: "Métronome", def: "verser 6 mois d'affilée", gain: [["plaque", "metronome"]] },
  { id: "reg2", fam: "Régularité", niv: 2, nom: "Fourmi", def: "verser 9 mois d'affilée", gain: [["klaxon", "feu"], ["fond", "neon"]] },
  { id: "reg3", fam: "Régularité", niv: 3, nom: "Douze sur douze", def: "verser chaque mois de la saison", gain: [["livree", "neon"], ["finition", "neon"], ["circuit", "neon"]] },
  { id: "reg4", fam: "Régularité", niv: 4, nom: "Marathon", def: "verser 36 mois d'affilée", gain: [["klaxon", "parade"]] },
  { id: "mai1", fam: "Maîtrise", niv: 1, nom: "Sang-froid", def: "6 mois d'affilée sans mois sous −3 %", gain: [["casque", "carbone"], ["fond", "carbone"], ["circuit", "neige"]] },
  { id: "mai2", fam: "Maîtrise", niv: 2, nom: "Bouclier", def: "perdre moins que le S&P 500 sur 3 de ses mois de baisse", gain: [["plaque", "bouclier"]] },
  { id: "mai3", fam: "Maîtrise", niv: 3, nom: "Main de fer", def: "une saison complète sans mois sous −3 %", gain: [["casque", "chrome"]] },
  { id: "mai4", fam: "Maîtrise", niv: 4, nom: "Roc", def: "3 saisons complètes sans mois sous −3 %", gain: [["trainee", "comete"]] }
];
const SECRETS_ANCIENS = [
  { id: "photo", nom: "Photo finish", def: "gagner un mois avec moins de 0,1 point d'avance", gain: [["casque", "damier"], ["fond", "damier"]] },
  { id: "contre", nom: "Contre-attaque", def: "gagner le mois juste après avoir été dernier", gain: [["plaque", "contre"]] },
  { id: "casse", nom: "Le casse", def: "+10 % en un seul mois", gain: [["trainee", "etincelles"]] },
  { id: "tortue", nom: "Tortue", def: "3 lanternes rouges dans la même saison", gain: [["casque", "tortue"]] },
  { id: "remontada", nom: "Remontada", def: "passer de dernier à premier du championnat dans la même saison", gain: [["plaque", "remontada"]] }
];
const FAMILLES_DEFIS = ["Performance", "Compétition", "Régularité", "Maîtrise"];
let MEMO_DEFIS = { d: null, cle: "", m: {} };
function etatDefis(nom) {
  const ys = anneesSaison(), cle = ys.join(",");
  if (MEMO_DEFIS.d !== D || MEMO_DEFIS.cle !== cle) MEMO_DEFIS = { d: D, cle, m: {} };
  if (MEMO_DEFIS.m[nom]) return MEMO_DEFIS.m[nom];
  const r = {}; DEFIS.concat(SECRETS_ANCIENS).forEach(d => r[d.id] = { ok: false, prog: 0, cible: 1 });
  const monte = (id, v, cible) => { const o = r[id]; o.cible = cible; o.prog = Math.max(o.prog, Math.min(v, cible)); if (v >= cible) o.ok = true; };
  if (!ys.length) { MEMO_DEFIS.m[nom] = r; return r; }
  // Régularité : mois d'affilée avec un versement (relevés publics du Versus), depuis le début de la première saison
  const p = D.personnes.find(x => x.nom === nom), finPf = finGlobale(D, 0), debut = (ys[0] - 1) * 100 + 12;
  const sp = p ? serie(p, 0).filter(z => z.k > debut && z.k <= finPf) : [];
  let run = 0, prec = null;
  sp.forEach(z => {
    run = z.val && (z.verse || 0) > 0 && (prec === null || cleMoins(z.k, 1) === prec) ? run + 1 : z.val && (z.verse || 0) > 0 ? 1 : 0;
    prec = z.k;
    monte("reg1", run, 6); monte("reg2", run, 9); monte("reg4", run, 36);
  });
  let saisonsBat = 0, titres = 0, saisonsRoc = 0;
  ys.forEach(y => {
    const c = championnat(y);
    const verses = sp.filter(z => z.k > c.deb && z.k <= c.f && z.val && (z.verse || 0) > 0).length;
    monte("reg3", verses, 12);
    let bat = 0, win = 0, winRun = 0, lant = 0, calme = 0, boucl = 0, vu = 0, prod = 1, prodI = 1, sansIdx = 0, sansChute = true, etaitDernier = false, avantDernier = false;
    const fen = [];
    c.mois.forEach(m => {
      const x = m.l.find(z => z.nom === nom);
      if (!x) { winRun = 0; calme = 0; fen.length = 0; avantDernier = false; return; }
      vu++;
      if (m.iR !== null && x.r > m.iR) bat++;
      monte("perf1", bat, 3);
      fen.push({ r: x.r, i: m.iR }); if (fen.length > 6) fen.shift();
      if (fen.length === 6 && fen.every(z => z.i !== null) && fen.reduce((a, z) => a * (1 + z.r), 1) > fen.reduce((a, z) => a * (1 + z.i), 1)) monte("perf2", 1, 1);
      prod *= 1 + x.r; if (m.iR !== null) prodI *= 1 + m.iR; else sansIdx++;
      monte("perf3", Math.floor((prod - 1) * 100), 20);
      if (x.rg === 1) { win++; winRun++; } else winRun = 0;
      monte("comp1", win, 3); monte("comp2", winRun, 3);
      if (x.dernier) lant++;
      monte("tortue", lant, 3);
      calme = x.r >= -0.03 ? calme + 1 : 0; monte("mai1", calme, 6);
      if (x.r < -0.03) sansChute = false;
      if (m.iR !== null && m.iR < 0 && x.r > m.iR) boucl++;
      monte("mai2", boucl, 3);
      if (x.rg === 1 && x.ecart !== null && x.ecart > 1e-9 && x.ecart < 0.001) monte("photo", 1, 1);
      if (x.rg === 1 && avantDernier) monte("contre", 1, 1);
      avantDernier = x.dernier;
      if (x.r >= 0.10) monte("casse", 1, 1);
      const nb = Object.keys(m.places).length, place = m.places[nom];
      if (nb >= 3 && place === nb) etaitDernier = true;
      if (etaitDernier && place === 1) monte("remontada", 1, 1);
    });
    if (c.complete && vu === 12) {
      if (!sansIdx && prod > prodI) saisonsBat++;
      if (sansChute) { saisonsRoc++; monte("mai3", 1, 1); }
    }
    if (c.complete && c.classement[0] === nom) titres++;
  });
  monte("perf4", saisonsBat, 3); monte("comp3", titres, 1); monte("comp4", titres, 2); monte("mai4", saisonsRoc, 3);
  MEMO_DEFIS.m[nom] = r;
  return r;
}

/* ---------- Écurie : ce qui se débloque, ce qui est équipé ---------- */
const ITEMS = {
  casque: { uni: "Uni", carbone: "Carbone", eclair: "Éclair", damier: "Damier", tortue: "Tortue", chrome: "Chrome", etoile: "Étoile", holo: "Holo", couronne: "Couronne", foudre: "Foudre", phenix: "Phénix", glace: "Glace", galaxie: "Galaxie", empereur: "Empereur", eclaireur: "Éclaireur", toque: "Toque de chef", anneau: "Anneau gravé", rebelle: "Pilote rebelle", hoplite: "Casque d'Ulysse", fracture: "Éclats du multivers", raye: "Rayé", bicolore: "Bicolore", pois: "Pois" },
  circuit: { classique: "Jour de course", monaco: "Nocturne", desert: "Heure dorée", neige: "Hiver", neon: "Synthwave" },
  fond: { couleur: "Couleur", carbone: "Carbone", aurore: "Aurore", flammes: "Flammes", neon: "Néon", damier: "Damier", or: "Or", galaxie: "Galaxie", chat: "Chat qui sourit", pandora: "Forêt luminescente", ampoules: "Guirlande d'ampoules", portails: "Portails", degrade: "Dégradé", rayures: "Rayures", etoile: "Étoilé" },
  finition: { aucune: "Aucune", argent: "Liseré argent", or: "Liseré or", neon: "Liseré néon", diamant: "Diamant", lauriers: "Lauriers", etoilee: "Étoilée", soleil: "Soleil", ailee: "Balle ailée", elfique: "Cape elfique", biolum: "Bioluminescence", feuilledor: "Feuille d'or", houx: "Houx d'or", lisblanc: "Liseré blanc", lisnoir: "Liseré noir", mat: "Mat", brillant: "Brillant" },
  livree: { couleur: "Couleur", chrome: "Chrome", or: "Or", neon: "Néon", arcenciel: "Prisme", oranime: "Or vivant", platine: "Platine", rubis: "Rubis", galaxie: "Galaxie", orrose: "Or rose", chocolat: "Chocolat fondant", roinoel: "Roi de Noël", carte: "Carte à jouer", ver: "Peau des sables", rayures: "Rayures", damier: "Damier", bicolore: "Bicolore", flammes: "Flammes" },
  trainee: { simple: "Simple", halo: "Halo", flammes: "Flammes", etincelles: "Étincelles", comete: "Comète", supernova: "Supernova", turbo: "Turbo", arcenciel: "Arc-en-ciel", cables: "Câbles d'acier", flocons: "Flocons", sabre: "Sabre lumineux", glitch: "Faille", pointilles: "Pointillés", double: "Double", ruban: "Ruban", fumee: "Fumée", doublor: "Double or", brasier: "Brasier", oracle: "Brume d'oracle", filantes: "Étoiles filantes", empreintes: "Empreintes", sentier: "Sentier au trésor", parfaite: "Ligne parfaite", forge: "Forge" },
  klaxon: { confettis: "Confettis", damier: "Damier", feu: "Feu d'artifice", parade: "Parade", billets: "Pluie de billets", fanfare: "Fanfare royale", cibles: "Dans le mille", fusees: "Décollage", trophees: "Pluie de trophées", ouvriers: "Fanfare de la chocolaterie", pouet: "Pouet", trompette: "Trompette", sifflet: "Sifflet" },
  plaque: { aucune: "Aucune", metronome: "Le Métronome", bouclier: "Bouclier", contre: "Contre-attaque", remontada: "Roi de la remontée", premiersang: "Premier sang", fidele: "Fidèle au poste", vingt: "Pointeur", ratatouille: "Ratatouille", ticketor: "Ticket d'or", carredas: "Carré d'as", epice: "Meilleur de janvier", voliere: "Meilleur de février", cheshire: "Meilleur de mars", precieux: "Meilleur d'avril", eywa: "Meilleur de mai", kyber: "Meilleur de juin", toquedor: "Meilleur de juillet", joyce: "Meilleur d'août", ithaque: "Meilleur de septembre", chocolat: "Meilleur d'octobre", bataillon: "Meilleur de novembre", cheval: "Cheval de bois", hiver26: "Hiver 2026", hiverdore: "Hiver 2026 doré", roinoel26: "Roi de Noël 2026", chercheur: "Chercheur de Noël", chercheuror: "Chercheur de Noël d'or", recrue: "Hiver 2026 Recrue", drapeau2027: "Drapeau 2027", flamme2027: "Flamme 2027", fusee2027: "Fusée 2027", doublee: "Le Doublé", comeback: "Remontada", devin: "Le Devin", chelem: "Grand Chelem", detective27: "Détective 2027", explorateur: "Explorateur", perfection: "La Perfection", reforgee: "La Coupe reforgée" }
};
const BASE_ECURIE = { casque: "uni", circuit: "classique", fond: "couleur", finition: "aucune", livree: "couleur", trainee: "simple", klaxon: "confettis", plaque: "aucune" };
/* v20.61 (Théo, 25/11) · objets de DÉPART en plus de la série : à tout le monde, dès l'ouverture de l'écurie (1/12/2026). Les objets génériques
   retirés des mondes (redessinés à l'image de leur univers) vont ici (le Versus = la course : damier, carbone) ou dans la réserve 2028 (OBJETS_RESERVE). */
/* v20.68 (Théo, 25/11) · l'écurie de décembre était trop vide : 3 à 4 objets de départ NEUTRES de plus par emplacement (rien à voir avec 2027),
   à tout le monde dès le 1/12/2026 et pour toujours. Pas de plaque (une plaque se gagne) ni de filtre de course (à revoir plus tard). */
const DEPART_ECURIE = [["casque", "carbone"], ["casque", "damier"], ["fond", "carbone"], ["fond", "damier"],
  ["casque", "raye"], ["casque", "bicolore"], ["casque", "pois"], ["finition", "lisblanc"], ["finition", "lisnoir"], ["finition", "mat"], ["finition", "brillant"],
  ["fond", "degrade"], ["fond", "rayures"], ["fond", "etoile"], ["livree", "rayures"], ["livree", "damier"], ["livree", "bicolore"], ["livree", "flammes"],
  ["trainee", "pointilles"], ["trainee", "double"], ["trainee", "ruban"], ["trainee", "fumee"], ["klaxon", "pouet"], ["klaxon", "trompette"], ["klaxon", "sifflet"]];
function estDepart(slot, id) { return BASE_ECURIE[slot] === id || DEPART_ECURIE.some(g => g[0] === slot && g[1] === id); }
const OBJETS_RESERVE = [["livree", "or"], ["casque", "chrome"], ["casque", "holo"], ["casque", "etoile"], ["finition", "argent"], ["finition", "or"], ["finition", "neon"], ["fond", "aurore"], ["trainee", "comete"], ["plaque", "metronome"], ["circuit", "neige"]];
const SLOTS = [["casque", "Casque"], ["finition", "Finition"], ["fond", "Avatar"], ["livree", "Livrée"], ["trainee", "Traînée"], ["klaxon", "Klaxon"], ["plaque", "Plaque"], ["circuit", "Filtre de course"]];
const GAINS_MILLION = [["casque", "couronne"], ["livree", "oranime"], ["klaxon", "billets"]];
/* 🎫 Ticket d'or (Chocolaterie, octobre 2027) : la plaque exclusive du gagnant (un seul ticket dans l'année, tirage du serveur, TicketsOr.js) */
const GAIN_TICKET = ["plaque", "ticketor"];
/* 🎫 + la finition « Feuille d'or » (Théo, 25/11) : exclusive, Légende, portée en course (casque, halo, flancs) */
const GAIN_TICKET_FIN = ["finition", "feuilledor"];
const GAINS_TICKET = [GAIN_TICKET, GAIN_TICKET_FIN];
function estGainTicket(slot, id) { return GAINS_TICKET.some(g => g[0] === slot && g[1] === id); }
/** État des tickets d'or reçu du serveur (action « tickets », js/4-grandprix.js) : { empreinte, gagnants: [{ nom, j, n }], … } ou null */
let TICKETS = null;
function gagnantsTicket() { return TICKETS && Array.isArray(TICKETS.gagnants) ? TICKETS.gagnants : []; }
/** Le mois des tablettes : octobre 2027 (circuit de la Chocolaterie, « singapour » dans CAL_GP) */
const TICKET_MOIS = { debut: new Date(2027, 9, 1), fin: new Date(2027, 10, 1), regles: new Date(2027, 0, 1) };
/* 🎄 Souvenir du tour de chauffe (calendrier de l'Avent, case du 24 décembre 2026, js/10-avent.js) : offert à CHAQUE pilote, à porter dès le 24/12/2026 */
const GAINS_SOUVENIR = [["plaque", "hiver26"], ["trainee", "flocons"]], SOUVENIR_DES = new Date(2026, 11, 24);
/* 🏅 (Théo, 25/11) plaque « Hiver 2026 » DORÉE : en plus du souvenir, pour chaque pilote qui a ouvert les 24 cases du calendrier, chacune le jour même.
   Compté par le SERVEUR (Avent.js : liste dores, dès le 24/12/2026, publique comme celle des chercheurs) : changer la date du téléphone n'y fait rien. */
const GAIN_DORE = ["plaque", "hiverdore"];
function estGainDore(slot, id) { return slot === GAIN_DORE[0] && id === GAIN_DORE[1]; }
/** le chemin vers l'Écurie : avec l'interrupteur 🏁 Bourse / 🎮 Jeux (onglet Jeux ouvert), « Podium › 🏁 Bourse › Écurie » (relecture jeu-joueur, 03/12) */
/** v22.07 · 🗄️ Ma vitrine ouverte pour ce pilote (js/19-vitrine.js, drapeau VIT_ADMIN_SEUL) */
function vitOn() { try { return typeof vitrineActive === "function" && vitrineActive(); } catch (e) { return false; } }
function cheminEcurie() { try { return typeof jxActif === "function" && jxActif() ? "Podium › 🏁 Bourse › Écurie" : "Podium › Écurie"; } catch (e) { return "Podium › Écurie"; } }
/* 🎅 Avent 26/11 (Théo, 26/11) · le ROI DES JEUX DE NOËL (calendrier de l'Avent : le plus de points, 5·3·2·1 par jeu, au 24/12 à 23 h 59) gagne pour toujours
   la plaque « Roi de Noël 2026 », la finition « Houx d'or » (dorée : sur le casque, et sur la tête dessinée partout, en course aussi)
   et la livrée « Roi de Noël » (rouge, ruban d'or, houx ; 2D et 3D). Exclusifs : un seul exemplaire, invisibles dans l'écurie des autres.
   Attribués par le SERVEUR le 25/12/2026 à 0 h (Avent.js : gagnants), gardés sur l'appareil (js/10-avent.js, aventRoiNoel). */
const GAINS_ROI = [["plaque", "roinoel26"], ["finition", "houx"], ["livree", "roinoel"]];
function estGainRoi(slot, id) { return GAINS_ROI.some(g => g[0] === slot && g[1] === id); }
/* ⚡ Avent 2027 · la guerre des Failles (Théo, 09/12/2026) : plaque « Invasion 2027 » (défi commun du 8 décembre) et livrée « Ton double 2027 »
   (faille du 20 ouverte le jour même ; couleurs du pilote inversées, en néon). Gagnées au SERVEUR (FaillesEvts.js, qui refuse l'objet à qui ne l'a pas),
   gardées sur l'appareil par js/30-failles-evts.js (versus.faGains). Dans l'écurie, seulement chez qui les a (aucune surprise gâchée). */
ITEMS.plaque.invasion27 = "Invasion 2027"; ITEMS.livree.double27 = "Ton double 2027";
const GAINS_FA_EVTS = [["plaque", "invasion27"], ["livree", "double27"]];
function estGainFaEvt(slot, id) { return GAINS_FA_EVTS.some(g => g[0] === slot && g[1] === id); }
/* 🏁 D (Théo, 16/12/2026, étude des cosmétiques) · la plaque « Vainqueur de Grand Prix 2027 » : une seule plaque émaillée (drapeau à damier, js/plaques-email.js)
   dont le métal monte avec le nombre de mois de 2027 GAGNÉS à la Bourse (1re place du mois : la même victoire que Premier sang, Hat-trick et Grand chelem ;
   à égalité en tête, chacun) : 1 mois = acier, 2 = bronze, 4 = argent, 6 = or. Chaque palier atteint reste gagné ; l'Écurie ne propose que le plus haut
   et la plaque portée monte toute seule (equipDe). Seulement les mois définitifs de la saison 2027 (championnat) : rien avant janvier 2027. */
const GP_PLAQUE_AN = 2027, GP_PALIERS = [[1, "gp27acier", "acier"], [2, "gp27bronze", "bronze"], [4, "gp27argent", "argent"], [6, "gp27or", "or"]];
GP_PALIERS.forEach(([, id, m]) => { ITEMS.plaque[id] = "Vainqueur de Grand Prix 2027 (" + m + ")"; });
function niveauGP(id) { return GP_PALIERS.findIndex(x => x[1] === id); }   // -1 : pas une plaque du Grand Prix
/** le nombre de mois de 2027 gagnés par nom (0 avant que la saison 2027 se joue) */
function victoiresGP(nom) {
  try { if (!nom || !saisonJouee() || !anneesSaison().includes(GP_PLAQUE_AN)) return 0;
    return championnat(GP_PLAQUE_AN).mois.filter(m => m.l.some(x => x.nom === nom && x.rg === 1)).length; } catch (e) { return 0; }
}
/** la plaque du plus haut palier atteint ("" si aucun mois gagné) */
function plaqueGPDe(nom) { const v = victoiresGP(nom); let id = ""; GP_PALIERS.forEach(([n, k]) => { if (v >= n) id = k; }); return id; }
/* 🏅 E (Théo, 16/12/2026) · les 3 succès dont la plaque avait été retirée (v21.90) retrouvent une récompense, avec des médaillons DÉJÀ DESSINÉS
   (js/plaques-email.js, gardés « pour une future récompense ») : ⚔️ Premier sang → plaque « Premier sang » (les chevrons : le premier galon, émail rubis) ;
   🧠 Stratège → plaque « Stratège » (la carte et sa loupe : le plan de bataille) ; 💠 Le mur des 10 % → pour le premier, plaque d'or « Mur des 10 % » (le sceau de cire d'or).
   Voir EXCLUSIFS (gain / bonus) ; serveur : dans VS_OBJETS_2027 (rien avant 2027). */
ITEMS.plaque.galon = "Premier sang"; ITEMS.plaque.stratege = "Stratège"; ITEMS.plaque.mur10 = "Mur des 10 %";
/* ⭐ B (Théo, 16/12/2026) · le MEILLEUR DU MOIS au grand jeu (gagnantsMJ, js/9-minijeux.js : la liste du serveur, une fois le mois fini et révélé ; à même score, le premier arrivé seul (Théo, 16/12/2026) ; sans heure connue ou jeu de rechange, ex æquo : chacun)
   gagne aussi l'objet principal du monde de ce mois en TEINTE OR exclusive, avec le système de teintes (🎨) existant : « veror » = Ver des sables en or,
   comme « rayuresor ». Seul le gagnant peut choisir l'or (teinteAutorisee) ; le serveur refuse « …or » à tout autre (OrDuMois.js). Aucun nouveau dessin :
   2D = l'objet passé à l'or (filtre), 3D = carrosserie ou coque du casque dorée (voitureEcurie → orMJ). Décembre 2027 : pas de grand jeu, donc rien. */
const MJ_OR = { 202701: ["livree", "ver"], 202702: ["casque", "eclair"], 202703: ["livree", "carte"], 202704: ["casque", "anneau"], 202705: ["fond", "pandora"], 202706: ["casque", "rebelle"],
  202707: ["casque", "toque"], 202708: ["livree", "neon"], 202709: ["casque", "hoplite"], 202710: ["livree", "chocolat"], 202711: ["casque", "eclaireur"] };
const OR_MJ_HEX = "#E9B949";
/** le filtre « passé à l'or » (2D) : la luminance de l'objet, remise en or (le blanc → or clair, le noir → bronze sombre) */
const OR_MATRICE = ".33 .64 .13 0 .1  .26 .5 .1 0 .04  .1 .19 .04 0 0  0 0 0 1 0";
/** le mois (aaaamm) dont slot.id est l'objet principal, sinon 0 */
function moisOrMJ(slot, id) { const k = Object.keys(MJ_OR).find(m => MJ_OR[m][0] === slot && MJ_OR[m][1] === id); return k ? +k : 0; }
/** la teinte t peut-elle être portée par nom sur slot.id ? (l'or d'un objet de monde : seulement chez le meilleur de son mois) */
function teinteAutorisee(nom, slot, id, t) { return t !== "or" || !moisOrMJ(slot, id) || debloques(nom || "").has(slot + "." + id + "or"); }
/** e porte-t-il la version or de son objet de monde à cet emplacement ? */
function estOrMJ(slot, e) { return !!(e && e.teintes && e.teintes[slot] === "or" && moisOrMJ(slot, e[slot])); }
/** { livree, casque, fond } : les emplacements dorés (pour la 3D et les classes CSS) ; null si aucun */
function orMJDe(e) { const o = {}; ["livree", "casque", "fond"].forEach(s => { if (estOrMJ(s, e)) o[s] = true; }); return Object.keys(o).length ? o : null; }
/** les clés « slot.idor » gagnées par nom (meilleur du mois d'un grand jeu fini) */
function orMJGains(nom) { if (!nom || typeof gagnantsMJ !== "function") return [];
  try { return Object.keys(MJ_OR).filter(m => gagnantsMJ(+m).includes(nom)).map(m => MJ_OR[m].join(".") + "or"); } catch (e) { return []; } }
function faEvtGains(nom) { try { if (!nom || nom !== moiVrai()) return []; const o = JSON.parse(stock.get("versus.faGains") || "null");
  return o && o.nom === nom && Array.isArray(o.l) ? o.l.filter(k => GAINS_FA_EVTS.some(g => g.join(".") === k)) : []; } catch (e) { return []; } }
/** 👥 la couleur du double : la teinte opposée à celle du pilote, en néon (#rrggbb) */
function couleurDouble(nom) {
  let h = 200; try { const x = couleurReelle(couleur(nom)).replace("#", ""), n = parseInt(x.length === 3 ? x.replace(/./g, "$&$&") : x, 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m;
    if (d) h = (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; } catch (e) { }
  h = (h + 180) % 360; const f = k => { const a = (k + h / 30) % 12, v = .6 - .4 * Math.max(-1, Math.min(a - 3, 9 - a, 1)); return Math.round(v * 255).toString(16).padStart(2, "0"); };
  return "#" + f(0) + f(8) + f(4);
}
/* 👑 Avent 2027 · LE ROI DES FAILLES 2027 (Théo, 09/12/2026). Une course à part : elle ne compte PAS au classement 🎮 des jeux de l'année.
   Le 1er du classement du Roi des Failles (5·3·2·1 par jeu + bonus des événements ; à égalité les mêmes règles que le Roi de Noël 2026), FIGÉ par le
   serveur le 25/12/2027 à 0 h 02 (app_scripts/versus/RoiFailles.js), gagne pour toujours : la plaque « Roi des Failles 2027 », la livrée « Roi des Failles »,
   le badge Légende de la vitrine et l'accessoire de tête exclusif « 👑 La couronne fracturée » (js/5-plateau.js : un seul roi au monde, le serveur la
   refuse à tout autre). ⭐ une étoile des Failles par jeu gagné (1re place finale). Il commence l'Avent suivant « tenant du titre ».
   🌀 Les 3 objets du monde de décembre (TROPHEES_MONDES m-monza) vont à TOUS si le groupe bat le Fléau ensemble au combat final du 21 au 23 (faFinaleReussie, connu le 24).
   Les infos arrivent avec la réponse « jeux » (JXS.r.failles, même réponse pour tous, chargée à l'ouverture) et avec l'état des Failles (FA_SRV) ;
   gardées sur l'appareil (versus.faRoi). Jamais un montant : des noms, des nombres de 1res places, un oui / non.
   ✅ UN SEUL DRAPEAU : FA_ROI_JOUEURS = true, ouvert à tous (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne s'affiche qu'à la bonne date »).
   🗓️ Garde de date (FA_ROI_DES) : avant le 1/12/2027 (le début des Failles), un joueur ne voit ni la carte « Roi des Failles » des Légendes, ni ses objets, ni l'annonce ;
   le nom du roi n'arrive du serveur que le 25/12/2027 à 0 h 02. L'admin (hors « vue joueur ») voit tout en avance. */
let FA_ROI_JOUEURS = true;
const FA_ROI_DES = 20271201;
function faRoiOuvert() { try { return (FA_ROI_JOUEURS === true && aujNum() >= FA_ROI_DES) || (adminActif() && !vueJoueur()); } catch (e) { return false; } }
/** 🎖️ (Théo, 09/12/2026) les récompenses de la guerre des Failles dans 🎮 Jeux › 🎖️ Butin › 🎁 Objets (jxObjetsFailles, js/18-jeux.js) : pour l'admin
 *  (hors « vue joueur ») tout de suite, en aperçu ; pour les joueurs quand les Failles leur sont ouvertes (FA_JOUEURS de js/34-failles-entree.js, chargé
 *  au démarrage) et à partir du 1/12/2027. Le roi garde son propre verrou en plus (faRoiOuvert). */
function faButinVisible() { try { return (adminActif() && !vueJoueur()) || (typeof FA_JOUEURS !== "undefined" && FA_JOUEURS === true && aujNum() >= 20271201); } catch (e) { return false; } }
ITEMS.plaque.roifailles27 = "Roi des Failles 2027"; ITEMS.livree.roifailles = "Roi des Failles";
const GAINS_ROI_FA = [["plaque", "roifailles27"], ["livree", "roifailles"]], FA_ROI_ACC = "fracturee";
function estGainRoiFa(slot, id) { return GAINS_ROI_FA.some(g => g[0] === slot && g[1] === id); }
/* 🧤 (Théo, A_FAIRE n° 10, construit le 15-16/12/2026) · la livrée « Gant de l'infini » : or ciselé, les 6 pierres serties, un fil de lumière aux 6 couleurs.
   Gagnée avec le Gant complet (les 6 pierres, gardées à vie : GANT.gain et etatGantVie, plus bas) ; dessin 2D (svgVoiture : habillageGant), nom (.lv-gantinfini),
   carte 2D de la course (piste.js : marque2D) et voiture 3D (piste.js : voiture, lv === "gantinfini"). */
ITEMS.livree.gantinfini = "Gant de l'infini"; ITEMS.trainee.infinie = "Pierres d'infinité"; ITEMS.plaque.gantinfini = "Gant de l'infini";
/* 💰 (Théo, A_FAIRE n° 10) · souvenirs des 2e à 5e millionnaires : une plaque émaillée chacun (argent, plus modeste que les Légendes du 1er).
   L'ordre vient du serveur (D.millionnaires, voir millionnaires()) ; sans lui, personne n'a de souvenir (rien d'inventé côté appli). */
const GAINS_MILLION_RANG = { 2: ["plaque", "million2"], 3: ["plaque", "million3"], 4: ["plaque", "million4"], 5: ["plaque", "million5"] };
Object.keys(GAINS_MILLION_RANG).forEach(r => { ITEMS.plaque[GAINS_MILLION_RANG[r][1]] = r + "e millionnaire"; });
/** le rang (2 à 5) d'un objet souvenir du million, 0 sinon */
function rangGainMillion(slot, id) { const r = Object.keys(GAINS_MILLION_RANG).find(k => GAINS_MILLION_RANG[k][0] === slot && GAINS_MILLION_RANG[k][1] === id); return r ? +r : 0; }
/** les millionnaires du groupe dans l'ordre (le 1er = D.premierMillion, puis la liste du serveur D.millionnaires : [{ nom, date, rang }]) ; jamais un montant */
function millionnaires() {
  try {
    const pm = premierMillionVrai(), connus = ((D && D.personnes) || []).map(p => p.nom), out = pm && pm.nom && !pm.repetition ? [pm.nom] : [];
    const l = D && Array.isArray(D.millionnaires) ? D.millionnaires.filter(x => x && typeof x.nom === "string" && connus.includes(x.nom)) : [];
    l.map((x, i) => ({ x, i, r: Number(x.rang) > 0 ? Number(x.rang) : 99 + i })).sort((a, b) => a.r - b.r || a.i - b.i).forEach(({ x }) => { if (!out.includes(x.nom)) out.push(x.nom); });
    return out;
  } catch (e) { return []; }
}
/** 1 = premier millionnaire, 2 à 5 = souvenir, 0 = pas (encore) millionnaire ou pas dans la liste */
function rangMillion(nom) { const i = millionnaires().indexOf(nom); return i < 0 ? 0 : i + 1; }
/** { gagnants: { roi, etoiles, date, annee } | null, finale: true | false | null } : nettoyé (rien d'autre ne passe) */
function faInfoPropre(s) {
  const G = s && s.gagnants && typeof s.gagnants === "object" ? s.gagnants : null, et = {};
  if (G && G.etoiles && typeof G.etoiles === "object") Object.keys(G.etoiles).forEach(n => { const v = G.etoiles[n]; if (Number.isInteger(v) && v > 0 && v <= 24) et[n] = v; });
  return { gagnants: G ? { roi: typeof G.roi === "string" && G.roi ? G.roi : null, etoiles: et, date: Number(G.date) || 0, annee: Number(G.annee) || 2027 } : null, finale: s && (s.finale === true || s.finale === false) ? s.finale : null };
}
let FA_INFO = { a: undefined, b: undefined, v: null };
function faInfo() {
  const a = typeof JXS !== "undefined" ? JXS.r : null, b = typeof FA_SRV !== "undefined" ? FA_SRV : null;
  if (FA_INFO.v && FA_INFO.a === a && FA_INFO.b === b) return FA_INFO.v;
  let s = null, garde = null;
  try { if (a && !a.exemple && a.failles && typeof a.failles === "object") s = a.failles; } catch (e) { }
  try { if (b && b.ouvert && (b.gagnants || b.finale !== undefined)) s = Object.assign({}, s || {}, b.gagnants ? { gagnants: b.gagnants } : {}, b.finale !== undefined ? { finale: b.finale } : {}); } catch (e) { }
  try { garde = faInfoPropre(JSON.parse(stock.get("versus.faRoi") || "null") || {}); } catch (e) { garde = faInfoPropre({}); }
  let v = garde;
  if (s) { v = faInfoPropre(s); if (!v.gagnants && garde.gagnants) v.gagnants = garde.gagnants;   // figés pour toujours : une vieille réponse ne les efface pas
    const t = JSON.stringify(v); if (t !== JSON.stringify(garde)) { try { stock.set("versus.faRoi", t); } catch (e) { } setTimeout(() => { try { if (typeof mjChange === "function") mjChange(); if (faRoiOuvert() && typeof rendreVue === "function" && !document.querySelector(".fa-ov, .fa-case")) rendreVue(vueActive()); } catch (e) { } }, 0); } }   // une nouvelle (le roi couronné, la finale) : la page se redessine une fois (couronne, objets)
  FA_INFO = { a, b, v }; return v;
}
/** 👑 le Roi des Failles 2027 (null avant le 25/12/2027 à 0 h 02, ou tant que le verrou est fermé) */
function faRoiNom() { try { const g = faRoiOuvert() && faInfo().gagnants; return g && g.roi || null; } catch (e) { return null; } }
function roiFailles(nom) { return !!nom && faRoiNom() === nom; }
function etoilesFailles(nom) { try { const g = faRoiOuvert() && faInfo().gagnants; return g && nom && g.etoiles[nom] || 0; } catch (e) { return 0; } }
/** 🌀 le combat final contre le Fléau (21-23/12, résultat le 24) : null (pas encore jouée), true (battu tous ensemble), false */
function faFinaleReussie() { try { return faInfo().finale; } catch (e) { return null; } }
function roiNoel(nom) { try { return !!nom && typeof aventRoiNoel === "function" && aventRoiNoel() === nom; } catch (e) { return false; } }
function etoilesNoel(nom) { try { return typeof aventEtoiles === "function" ? aventEtoiles(nom) : 0; } catch (e) { return 0; } }
function aventDore(nom) { try { return !!nom && typeof aventDores === "function" && aventDores().includes(nom); } catch (e) { return false; } }
/* v20.62 (Théo, 25/11) · 🎁 plaque « Chercheur de Noël » : pour chaque pilote qui trouve le trésor de décembre 2026 (l'Atelier du Père Noël, tour de chauffe) ;
   le PLUS RAPIDE (v20.74 : chrono, serveur V92 ; avant : le premier) a la version dorée (exclusive), qui peut changer de main jusqu'au 31/12. Aucun point, gardée pour toujours. Déduite de la liste PUBLIQUE des chercheurs du trésor
   (TRESORS.l[].chercheurs : nom et jour, dans l'ordre ; jamais où), comme la pastille des éclats : aucun changement serveur. L'aperçu admin ne donne rien. */
const GAIN_CHERCHEUR = ["plaque", "chercheur"], GAIN_CHERCHEUR_OR = ["plaque", "chercheuror"], TRESOR_NOEL = "abudhabi";
function chercheursNoel() {
  try { if (typeof TRESOR_APERCU !== "undefined" && TRESOR_APERCU) return [];
    const T = typeof TRESORS !== "undefined" && TRESORS && TRESORS.l, t = T && T.find(x => x.circuit === TRESOR_NOEL && (!x.saison || x.saison === SAISON.premiere - 1));
    return t && Array.isArray(t.chercheurs) ? t.chercheurs.filter(x => x && x.nom) : []; } catch (e) { return []; }
}
/** v20.74 · la plaque DORÉE est-elle attribuée ? Trésor chronométré (serveur V92) : le 1/1/2027 à 0 h (final ; v20.84 : ou dès que tous ont trouvé, serveur V95) ; avant le chrono : tout de suite */
function noelFinal() {
  try { const T = typeof TRESORS !== "undefined" && TRESORS && TRESORS.l, t = T && T.find(x => x.circuit === TRESOR_NOEL && (!x.saison || x.saison === SAISON.premiere - 1));
    return !t || !t.chrono || !!t.final; } catch (e) { return true; }
}
function estGainChercheur(slot, id) { return slot === "plaque" && (id === GAIN_CHERCHEUR[1] || id === GAIN_CHERCHEUR_OR[1]); }
/* v20.70 (Théo, 25/11) · 🔰 plaque « Recrue 2026 » : à chaque pilote qui a JOUÉ le tour de chauffe, à partir du 1/1/2027 et pour toujours (rien à faire, aucun point).
   « A joué » = son mois de décembre 2026 compte au tour de chauffe : un relevé de décembre 2026 avec un rendement, et déjà une valeur à un relevé d'avant
   (exactement la règle d'entrée au classement de la chauffe, rJeu). Lu sur la copie brute (D_BRUT) : pas besoin d'attendre que tout le monde ait saisi. */
const GAIN_RECRUE = ["plaque", "recrue"], RECRUE_DES = new Date(SAISON.premiere, 0, 1);
function estGainRecrue(slot, id) { return slot === GAIN_RECRUE[0] && id === GAIN_RECRUE[1]; }
function recrueChauffe(nom) {
  if (Date.now() < RECRUE_DES.getTime() || !nom) return false;
  try { const B = typeof D_BRUT !== "undefined" && D_BRUT && D_BRUT.personnes && D_BRUT.personnes.some(x => x.nom === nom) ? D_BRUT : D, p = B.personnes.find(x => x.nom === nom); if (!p) return false;
    const s = serie(p, 0); return s.some(z => z.k === CHAUFFE_K && typeof z.r === "number") && s.some(z => z.k < CHAUFFE_K && z.val > 0); } catch (e) { return false; }
}
/* v20.84 (Théo, 26/11) · ⚔️ les 3 titres (🚩 Drapeau, 🔥 Flamme, 🚀 Fusée) bougent de mois en mois ; à la fin de la saison, leur détenteur les GARDE
   POUR TOUJOURS : plaques souvenirs exclusives « Drapeau 2027 », « Flamme 2027 », « Fusée 2027 », attribuées le 1/1 de l'année suivante
   (une fois la saison complète, dernier relevé compris ; 🚀 Fusée, Théo 12/12/2026, à la place du 🗝️ Flair : le meilleur mois de l'année en %). Déduites des titres (etatTitres), aucun point. */
const TITRES_AN = 2027, GAINS_TITRES = { drapeau: ["plaque", "drapeau2027"], flamme: ["plaque", "flamme2027"], fusee: ["plaque", "fusee2027"] };
function titreDeGain(slot, id) { return slot === "plaque" ? Object.keys(GAINS_TITRES).find(t => GAINS_TITRES[t][1] === id) || null : null; }
/** { drapeau: nom, flamme: nom, fusee: nom } : les détenteurs définitifs de la saison TITRES_AN (à partir du 1/1 suivant) ; {} avant */
function titresGardes() { return titresGardesAn(TITRES_AN); }
function titresGardesAn(y) {
  if (!y || y < TITRES_AN || Date.now() < new Date(y + 1, 0, 1).getTime() || (typeof TRESOR_APERCU !== "undefined" && TRESOR_APERCU)) return {};
  try { const C = etatTitres(y), c = championnat(y), o = {};
    if (c && c.complete) ["drapeau", "flamme", "fusee"].forEach(t => { if (C[t]) o[t] = C[t].nom; });
    return o; } catch (e) { return {}; }
}
/* 🔗 BRANCHER 2028 (Théo, 17/12/2026, décision 4) · les titres 🚩 🔥 🚀 continuent chaque année. 2027 garde ses 3 plaques (Drapeau, Flamme, Fusée 2027) ;
   dès 2028, chaque fin de saison donne UNE plaque souvenir générique « Titre AAAA » (id « titreAAAA ») à chaque pilote qui tenait au moins un titre
   au 31 décembre, attribuée le 1/1 suivant (titresGardesAn). Le catalogue (ITEMS.plaque, PE_DEF) la connaît de 2028 à l'année en cours (js/44-annees.js). */
const TITRE_GENERIQUE_DES = 2028;
function plaqueTitreAn(id) { const m = /^titre(20\d\d)$/.exec(id || ""); return m && +m[1] >= TITRE_GENERIQUE_DES ? +m[1] : 0; }
function titresAnGagnes(nom) { const l = []; if (!nom) return l; for (let y = TITRE_GENERIQUE_DES; y < new Date().getFullYear(); y++) { const G = titresGardesAn(y); if (Object.keys(G).some(t => detientTitre(G[t], nom))) l.push(y); } return l; }
/* v20.70 (Théo, 25/11) · 🎨 couleur au choix des objets à motif neutres : Rayures (livrée), Rayé et Bicolore (casque), Liseré blanc / noir (finition).
   Le serveur (V91) n'accepte qu'un identifiant de 2 à 16 lettres par emplacement : la couleur s'écrit DANS l'identifiant (« rayuresor », « lisblancpilote ») ;
   l'appli la relit (lireTeinte) et range la couleur à part dans e.teintes[emplacement]. La couleur par défaut ne s'écrit pas (« rayures » = rayures blanches).
   Liseré : pas d'or (le Liseré or se gagne, et c'est le maillot jaune du leader) ; « blanc » et « noir » sont les objets Liseré blanc / noir eux-mêmes. */
const TEINTES = { blanc: ["Blanc", "#FFFFFF"], noir: ["Noir", "#11151B"], or: ["Or", "#E9B949"], pilote: ["Ta couleur", null] };
const TEINTABLES = { "livree.rayures": ["blanc", "noir", "or"], "casque.raye": ["blanc", "noir", "or"], "casque.bicolore": ["blanc", "noir", "or"], "finition.lisblanc": ["blanc", "noir", "pilote"], "finition.lisnoir": ["blanc", "noir", "pilote"] };
/* ⭐ B · l'objet principal de chaque monde se teinte en or (seulement chez le meilleur du mois : teinteAutorisee) ; « D'origine » = sa couleur dessinée */
TEINTES.origine = ["D'origine", null];
Object.keys(MJ_OR).forEach(m => { TEINTABLES[MJ_OR[m].join(".")] = ["origine", "or"]; });
function teintesDe(slot, id) { return TEINTABLES[slot + "." + id] || null; }
function teinteDefaut(slot, id) { return moisOrMJ(slot, id) ? "origine" : slot === "finition" && id === "lisnoir" ? "noir" : "blanc"; }
/** « rayuresor » → ["rayures", "or"] ; un identifiant connu → [id, null] */
function lireTeinte(slot, v) {
  v = String(v || ""); if (!v || (ITEMS[slot] && ITEMS[slot][v])) return [v, null];
  for (const k of Object.keys(TEINTABLES)) { const [s, id] = k.split("."), t = v.slice(id.length);
    if (s === slot && v.indexOf(id) === 0 && TEINTABLES[k].includes(t) && t !== teinteDefaut(s, id)) return [id, t]; }
  return [v, null];
}
function ecrireTeinte(slot, id, t) { const l = teintesDe(slot, id); return t && l && l.includes(t) && t !== teinteDefaut(slot, id) ? id + t : id; }
/** la teinte choisie pour l'objet porté à cet emplacement (null = sa couleur d'origine) */
function teinteDe(slot, e) { const t = e && e.teintes && e.teintes[slot], l = e && teintesDe(slot, e[slot]); return t && l && l.includes(t) && t !== teinteDefaut(slot, e[slot]) ? t : null; }
function hexTeinte(nom, slot, e) { const t = teinteDe(slot, e); if (!t) return null; try { return t === "pilote" ? couleurReelle(couleur(nom)) : TEINTES[t][1]; } catch (er) { return null; } }
function teintesHex(nom, e) { const o = {}; ["livree", "casque", "finition"].forEach(s => { const h = hexTeinte(nom, s, e); if (h) o[s] = h; }); return o; }
/** 🎄 (Théo, 16/12/2026 : « c'est uniquement quand on affiche la 24e case qu'on a les deux cosmétiques ») : le souvenir (plaque Hiver 2026 + traînée Flocons)
    le 24, se gagne en ouvrant la 24e case ; dès le 25/12 : tout le monde l'a (même qui a manqué la case 24, qui ne se rouvre plus) */
const SOUVENIR_AUTRES = new Date(2026, 11, 25);
function souvenirOuvert(nom) {
  if (saisonJouee()) return true;
  let j = 0; try { j = typeof aventNum === "function" ? aventNum() : 0; } catch (e) { j = 0; }   // heure de Paris (relecture du 16/12 : pas le fuseau du téléphone)
  if (!j) j = Date.now() >= SOUVENIR_AUTRES.getTime() ? 20261225 : Date.now() >= SOUVENIR_DES.getTime() ? 20261224 : 0;
  if (j >= 20261225) return true; if (j < 20261224) return false;   // dès le 25 : tout le monde (la case 24 manquée ne se rouvre plus)
  // le 24 : ce que le pilote porte déjà fait foi (le serveur l'a accepté) : un 2e téléphone avant la réponse de l'Avent, ou la voiture d'un autre pilote
  try { const eq = (((D || {}).ecurie || {})[nom] || {}).equip || {}; if (GAINS_SOUVENIR.some(g => eq[g[0]] === g[1])) return true; } catch (e) { /* rien */ }
  let moi = ""; try { moi = typeof moiVrai === "function" ? moiVrai() : ""; } catch (e) { moi = ""; }
  if (nom && moi && nom !== moi) return false;
  try { return typeof aventOuvertes === "function" && aventOuvertes().includes(24); } catch (e) { return false; }
}
function ticketVisible() { return Date.now() >= TICKET_MOIS.debut.getTime() || gagnantsTicket().some(g => g.nom === moiPilote()); }
/* ⚡ 16/12/2026 (Écurie lente sur téléphone lent : 962 appels par dessin, 1,2 s à l'ouverture le 3/1) : pendant le dessin de l'Écurie
   SEULEMENT (htmlEcurie), debloques() est calculé une fois par pilote ; hors de ce dessin, toujours recalculé (aperçus admin, cartes, trésors…) */
let DEB_MEMO = null;
function debloques(nom) {
  if (DEB_MEMO && DEB_MEMO.has(nom)) return DEB_MEMO.get(nom);
  const o = debloquesCalc(nom); if (DEB_MEMO) DEB_MEMO.set(nom, o); return o;
}
function avecDebloquesMemo(f) { if (DEB_MEMO) return f(); DEB_MEMO = new Map(); try { return f(); } finally { DEB_MEMO = null; } }
function debloquesCalc(nom) {
  const o = new Set(Object.entries(BASE_ECURIE).map(([s, v]) => s + "." + v).concat(DEPART_ECURIE.map(g => g.join("."))));
  // Trophées v2 (Théo, 25/11) : les objets viennent des 🗺️ Mondes (mini-jeu réussi), des 🏅 Succès (commun pour chacun, exclusif pour le 1er), du 🧤 Gant complet et des 💎 Légendes
  if (saisonJouee()) {
    const TM = etatTropheesMondes();
    TROPHEES_MONDES.forEach(t => { if (TM[t.id] && TM[t.id][nom] && TM[t.id][nom].ok) t.gain.forEach(g => o.add(g.join("."))); });
    if (gantDe(nom).n === 6) GANT.gain.forEach(g => o.add(g.join(".")));
    { const v = victoiresGP(nom); GP_PALIERS.forEach(([n, k]) => { if (v >= n) o.add("plaque." + k); }); }   // 🏁 D · Vainqueur de Grand Prix 2027 : chaque palier atteint
  }
  orMJGains(nom).forEach(k => { o.add(k.slice(0, -2)); o.add(k); });   // ⭐ B · meilleur du mois au grand jeu : l'objet principal du monde et sa version or (liste du serveur, mois fini)
  if (souvenirOuvert(nom)) GAINS_SOUVENIR.forEach(g => o.add(g.join(".")));
  { const ch = chercheursNoel(), i = ch.findIndex(x => x.nom === nom); if (i >= 0) { o.add(GAIN_CHERCHEUR.join(".")); if (i === 0 && noelFinal()) o.add(GAIN_CHERCHEUR_OR.join(".")); } }   // 🎁 Chercheur de Noël   // 🎄 souvenir du tour de chauffe, pour tous (dès le 24/12/2026)
  if (roiNoel(nom)) GAINS_ROI.forEach(g => o.add(g.join(".")));   // 🎅 roi des jeux de Noël 2026 (serveur, dès le 25/12/2026)
  if (roiFailles(nom)) GAINS_ROI_FA.forEach(g => o.add(g.join(".")));   // 👑 Roi des Failles 2027 (serveur, dès le 25/12/2027 à 0 h 02 ; verrou FA_ROI_JOUEURS)
  faEvtGains(nom).forEach(k => o.add(k));   // ⚡ guerre des Failles 2027 : plaque Invasion, livrée Ton double (serveur, gardés sur l'appareil)
  if (aventDore(nom)) o.add(GAIN_DORE.join("."));   // 🏅 Hiver 2026 doré : 24 cases sur 24, le jour même (liste du serveur)
  if (recrueChauffe(nom)) o.add(GAIN_RECRUE.join("."));
  if (nom) { const G = titresGardes(); Object.keys(G).forEach(t => { if (detientTitre(G[t], nom)) o.add(GAINS_TITRES[t].join(".")); }); }
  titresAnGagnes(nom).forEach(y => o.add("plaque.titre" + y));   // 🔗 2028+ : « Titre AAAA », dès le 1/1 suivant   // ⚔️ titres 2027 gardés pour toujours (dès le 1/1/2028)   // 🔰 Recrue 2026 : a joué le tour de chauffe (dès le 1/1/2027)
  if (premierMillionVrai() && premierMillionVrai().nom === nom) GAINS_MILLION.forEach(g => o.add(g.join(".")));
  { const r = nom ? rangMillion(nom) : 0; if (GAINS_MILLION_RANG[r]) o.add(GAINS_MILLION_RANG[r].join(".")); }   // 💰 souvenir des 2e à 5e millionnaires (ordre du serveur : D.millionnaires)
  succesDe(nom).forEach(x => o.add(x.gain.join(".")));                      // 🏅 l'objet commun : pour chacun qui réussit
  exclusifsDe(nom).forEach(x => gainsSecret(x).forEach(g => o.add(g.join("."))));   // 🥇 + l'exclusif : pour le premier
  if (possede(CHAMPION_EX.id, nom)) gainsSecret(CHAMPION_EX).forEach(g => o.add(g.join(".")));   // 💎 Légende : le premier champion
  LEGENDES_BOURSE.forEach(x => { if (possede(x.id, nom)) gainsSecret(x).forEach(g => o.add(g.join("."))); });   // 💎 v22.41 · 🥇 Doublé, 🔥 Remontada, 🔮 Devin (figés par le serveur, PodiumCommun.js)
  LEGENDES_JEUX.forEach(x => { if (gagnantLegendeJeux(x.id, nom)) x.gains.forEach(g => o.add(g.join("."))); });   // 💎 v22.41 · 🎩 🕵️ 🗺️ ⭐ (serveur : Legendes.js, action « jeux »)
  if (gagnantsTicket().some(g => g.nom === nom)) GAINS_TICKET.forEach(g => o.add(g.join(".")));
  if (typeof mjDebloques === "function") mjDebloques(nom).forEach(k => o.add(k));   // 🎮 mini-jeux du mois   // 🎫 Ticket d'or
  return o;
}
/** Objets du PREMIER à réussir un succès : l'objet commun + l'exclusif (bonus) */
function gainsSecret(x) { return [x.gain].concat(x.bonus ? [x.bonus] : []); }
/** « Casque « Foudre » + Avatar « Néon » » */
function libGains(l) {
  l = l.filter(([s, id]) => typeof objetRetire !== "function" || !objetRetire(s, id));   // v21.90 : objets retirés ou fondus (plan de collection)
  const vus = l.filter(([s, id]) => !objetMystere(s, id)), n = l.length - vus.length;   // v21.89 : les objets du millionnaire restent secrets (objetMystere)
  return vus.map(([s, id]) => (SLOTS.find(z => z[0] === s) || [, "Objet"])[1] + "\u00a0«\u00a0" + ITEMS[s][id] + "\u00a0»").concat(n ? [(n > 1 ? n + " récompenses secrètes" : "une récompense secrète") + " (on ne les découvre qu'en les gagnant)"] : []).join(" + ");
}
/** Un univers (circuit de la saison) : { cle, drap, nom } ; nom court tiré du Grand Prix (« Mer de dunes », « Château »…) */
function univers(cle) { const g = typeof GPS !== "undefined" && GPS[cle]; return g ? { cle, drap: g.drap, nom: g.gp.replace(/^Grand Prix (de la |de l'|du |des |de )/, "").replace(/^./, c => c.toUpperCase()) } : null; }
/** L'univers se montre une fois la saison lancée (avant le 1er janvier, les 12 univers restent secrets) */
/** « de mars », « d'avril » */
function deMois(m) { return (/^[aeiouéh]/i.test(m) ? "d'" : "de ") + m; }
function universVisible() { return saisonJouee(); }
function htmlUnivers(cle, court) { const u = univers(cle); if (!u) return ""; return universVisible() ? '<span class="univ">' + u.drap + (court ? "" : " " + esc(u.nom)) + "</span>" : '<span class="univ cache">🔒' + (court ? "" : " univers secret") + "</span>"; }
/** D'où vient un objet (Trophées v2) : { monde (🗺️ trophée du mini-jeu), succes + exclusif (🏅 commun pour chacun / 🥇 exclusif du 1er), gant,
 *  million / champion / legendeBourse / legendeJeux / ticket / roi (💎 Légendes), reserve (2028) } */
function origineItem(slot, id) {
  if (estGainTicket(slot, id)) return { ticket: true, legende: true };
  if (estGainRoi(slot, id)) return { roi: true, legende: true };
  if (estGainFaEvt(slot, id)) return { faEvt: true };   // ⚡ Failles 2027
  if (estGainRoiFa(slot, id)) return { roiFa: true, legende: true };   // 👑 Roi des Failles 2027
  { const r = rangGainMillion(slot, id); if (r) return { millionRang: r }; }   // 💰 souvenir du 2e au 5e millionnaire
  if (estDepart(slot, id)) return { depart: true };
  if (estGainRecrue(slot, id)) return { souvenir: true, recrue: true };
  if (titreDeGain(slot, id)) return { souvenir: true, titre: titreDeGain(slot, id) };
  if (slot === "plaque" && plaqueTitreAn(id)) return { souvenir: true, titreAn: plaqueTitreAn(id) };   // 🔗 « Titre AAAA » (2028+)
  if (slot === "plaque" && niveauGP(id) >= 0) return { gp: niveauGP(id) + 1 };   // 🏁 D · Vainqueur de Grand Prix 2027 (palier 1 à 4)
  if (estGainDore(slot, id)) return { souvenir: true, dore: true };
  if (GAINS_SOUVENIR.some(g => g[0] === slot && g[1] === id)) return { souvenir: true };
  if (estGainChercheur(slot, id)) return { souvenir: true, chercheur: true, exclusif: id === GAIN_CHERCHEUR_OR[1] ? { id: "chercheuror", nom: "1er du classement de la fouille de décembre", ico: "🥇" } : null };
  { const m = typeof mjOrigine === "function" && mjOrigine(slot, id); if (m) return m; }   // 🎮 plaque du meilleur d'un mini-jeu (js/9-minijeux.js) : exclusif doré
  const a = (g => !!g && g[0] === slot && g[1] === id);
  const sc = SUCCES.find(x => a(x.gain) || a(x.bonus)); if (sc) return { succes: sc, exclusif: a(sc.bonus) ? sc : null };
  const t = TROPHEES_MONDES.find(z => z.gain.some(a)); if (t) return { monde: t };
  if (GANT.gain.some(a)) return { gant: true };
  if (GAINS_MILLION.some(a)) return { million: true, legende: true };
  if (gainsSecret(CHAMPION_EX).some(a)) return { champion: true, legende: true };
  { const L = LEGENDES_BOURSE.find(x => gainsSecret(x).some(a)); if (L) return { legendeBourse: L, legende: true }; }   // 💎 v22.41
  { const L = LEGENDES_JEUX.find(x => x.gains.some(a)); if (L) return { legendeJeux: L, legende: true }; }
  const r = RESERVE_2028.find(x => a(x.gain)); if (r) return { reserve: r };
  if (OBJETS_RESERVE.some(a)) return { reserve: true };
  return {};
}
/* v22.06 (Théo, 04/12 : « on va s'y perdre ») · 🏁 / 🎮 l'origine de chaque objet : gagné à la Bourse (le championnat) ou aux Jeux
   (grands jeux, calendrier de l'Avent, chasse au trésor) ; « depart » = fourni à tous (rangé avec la Bourse : c'est la voiture de base).
   Filtre « Tout · 🏁 Bourse · 🎮 Jeux » en haut de la grille de l'Écurie ; 🔒 UN SEUL DRAPEAU : ECU_FIL_ADMIN_SEUL (true = l'admin seul, en essai). */
function familleItem(slot, id) { const o = origineItem(slot, id);
  if (o.depart) return "depart";
  if (o.monde || o.ticket || o.mj || o.roi || o.roiFa || o.faEvt || o.legendeJeux || o.chercheur || o.dore || (o.souvenir && !o.recrue && !o.titre && !o.titreAn)) return "jeux";
  return "bourse"; }
const ECU_FIL_ADMIN_SEUL = false,   /* v22.09 (Théo, 04/12) : avec la vitrine, pour tous */ ECU_FAMILLES = [["tout", "Tout"], ["bourse", "🏁 Bourse"], ["jeux", "🎮 Jeux"]];
function filtreEcuActif() { try { return !ECU_FIL_ADMIN_SEUL || (roleAdminServeur() && !vueJoueur()); } catch (e) { return false; } }
function filtreEcu() { if (!filtreEcuActif()) return "tout"; try { const f = stock.get("versus.ecuFam"); return f === "bourse" || f === "jeux" ? f : "tout"; } catch (e) { return "tout"; } }
function passeFiltreEcu(slot, id) { const f = filtreEcu(); if (f === "tout") return true; const k = familleItem(slot, id); return k === f || (k === "depart" && f === "bourse"); }
function htmlFiltreEcu() { if (!filtreEcuActif()) return ""; const f = filtreEcu();
  return '<div class="ecu-fil" role="group" aria-label="Montrer les objets gagnés">' + ECU_FAMILLES.map(([k, l]) => '<button type="button" data-ecu-fam="' + k + '" aria-pressed="' + (f === k) + '">' + l + "</button>").join("") + "</div>"; }
function numeroParDefaut(nom) { const i = D.personnes.findIndex(p => p.nom === nom); return ((i < 0 ? 0 : i) + 1) * 11 % 100 || 7; }
/** 🥇 v23.75 (Théo, 15/12/2026 : « mets la plaque dorée automatiquement, que si elles sont dorées ») : parmi les plaques gagnées, la plus belle en OR
 *  (métal « or » de la plaque émaillée : niveau le plus haut, puis la plus récente dans la liste) ; jamais un objet secret ; rien si aucune n'est dorée */
function plaqueEstOr(id) { try { const k = idPlaqueEmail(id); return !!(k && typeof PE_DEF !== "undefined" && PE_DEF[k] && PE_DEF[k].metal === "or"); } catch (e) { return false; } }
/* 🏁🎮 v23.76 (Théo, 15/12/2026 : « oui sépare les plaques Bourse et Jeux ») · DEUX PLAQUES par pilote :
   la 🏁 plaque Bourse = l'emplacement « plaque » (gardé tel quel : serveur, anciennes applis), affichée au Classement et à la course de la Bourse,
   au podium, sur l'aileron de la F1 et sur la fiche ; la 🎮 plaque Jeux = le champ « plaquej » de l'écurie (serveur : même contrôle que « plaque »),
   affichée dans les classements des jeux (plaqueJeuxDe) et sur la fiche. Chacune se choisit parmi les plaques de SA famille (familleItem) ;
   « Aucune » dans les deux. Migration douce : une plaque des jeux encore rangée dans « plaque » s'affiche comme plaque Jeux (rien n'est réécrit
   au serveur ; elle passe dans « plaquej » au prochain enregistrement). Sans choix, la plus belle plaque DORÉE de la famille se met toute seule. */
/** 🚫 la valeur enregistrée pour « Ne rien afficher » (plaque ou plaquej) : pas un objet, jamais de plaque dorée mise toute seule */
const PLAQUE_MASQUEE = "masquee";
function plaqueEstJeux(id) { return !!id && id !== BASE_ECURIE.plaque && !!ITEMS.plaque[id] && familleItem("plaque", id) === "jeux"; }
/** le champ de l'écurie où va une plaque : « plaquej » (🎮 Jeux) ou « plaque » (🏁 Bourse) */
function champPlaque(id) { return plaqueEstJeux(id) ? "plaquej" : "plaque"; }
/** la catégorie (de l'Écurie) d'une clé « emplacement.objet » : les plaques des jeux vont dans « plaquej » */
function catDeCle(k) { const [s, id] = String(k).split("."); return s === "plaque" && plaqueEstJeux(id) ? "plaquej" : s; }
/** v24.12 (Théo, 18/12/2026 : « L'appli choisit », comme pour les badges) · la plus belle plaque gagnée de la famille : or avant argent avant bronze, à égalité la plus travaillée (n) ;
 *  jamais une plaque sans émail (rang 0) ni un objet encore mystère. Remplace la règle « seulement la dorée » du 15/12 (🚫 « Ne rien afficher » reste le choix de ne rien montrer). */
function plaqueRang(id) { try { const k = idPlaqueEmail(id), m = k && PE_DEF[k] && PE_DEF[k].metal; return m === "or" ? 3 : m === "ar" ? 2 : m === "br" ? 1 : 0; } catch (e) { return 0; } }
function plaqueOrAuto(ouverts, fam) {
  try { const jeux = fam === "jeux", ids = Object.keys(ITEMS.plaque).filter(id => id !== BASE_ECURIE.plaque && ouverts.has("plaque." + id) && plaqueRang(id) > 0 && plaqueEstJeux(id) === jeux && !(typeof objetMystere === "function" && objetMystere("plaque", id)));
    if (!ids.length) return ""; const n = id => PE_DEF[idPlaqueEmail(id)].n || 0, sc = id => plaqueRang(id) * 100 + n(id);
    return ids.reduce((a, b) => sc(b) >= sc(a) ? b : a); } catch (e) { return ""; }
}
/** Équipement affiché : un objet qui n'est pas (ou plus) débloqué retombe sur l'objet de base */
function equipDe(nom) {
  const brut = ((D.ecurie || {})[nom] || {}).equip || {}, ouverts = debloques(nom), e = {};
  SLOTS.forEach(([s]) => { let [b, t] = lireTeinte(s, brut[s]); if (s === "plaque" && niveauGP(b) >= 0 && ouverts.has("plaque." + b)) b = plaqueGPDe(nom) || b;   // 🏁 D : la plaque du Grand Prix portée monte toute seule au plus haut palier atteint
    e[s] = b && ouverts.has(s + "." + b) ? b : BASE_ECURIE[s]; if (t && e[s] === b && (t !== "or" || !moisOrMJ(s, b) || ouverts.has(s + "." + b + "or"))) (e.teintes = e.teintes || {})[s] = t; });   // v20.70 : 🎨 « rayuresor » → rayures + or ; ⭐ B : l'or d'un objet de monde, seulement chez le meilleur du mois
  {   // 🏁🎮 v23.76 · la plaque Jeux (« plaquej ») ; une plaque des jeux encore dans « plaque » (avant la séparation, ou une appli d'avant) = la plaque Jeux
    const bj = typeof brut.plaquej === "string" ? brut.plaquej : "";
    let j = bj && ITEMS.plaque[bj] && ouverts.has("plaque." + bj) && (bj === BASE_ECURIE.plaque || plaqueEstJeux(bj)) ? bj : "";
    if (plaqueEstJeux(e.plaque)) { if (!j || j === BASE_ECURIE.plaque) j = e.plaque; e.plaque = BASE_ECURIE.plaque; }
    e.plaquej = j || BASE_ECURIE.plaque;
    // 🚫 v23.76 (Théo, 15/12, 19 h 30 : « laisser le choix aux gens plutôt que l'imposer ») : « masquee » = « Ne rien afficher », choisi : rien, jamais de plaque mise toute seule
    if (brut.plaque === PLAQUE_MASQUEE) { e.plaque = BASE_ECURIE.plaque; e.plaqueMasquee = true; }
    if (brut.plaquej === PLAQUE_MASQUEE) { e.plaquej = BASE_ECURIE.plaque; e.plaquejMasquee = true; }
  }
  if (e.plaque === BASE_ECURIE.plaque && !e.plaqueMasquee) { const g = plaqueOrAuto(ouverts, "bourse"); if (g) { e.plaque = g; e.plaqueAuto = g; } }   // 🥇 v23.75 (Théo, 15/12) : sans plaque portée, la plus belle plaque DORÉE gagnée se met toute seule (v23.76 : par famille)
  if (e.plaquej === BASE_ECURIE.plaque && !e.plaquejMasquee) { const g = plaqueOrAuto(ouverts, "jeux"); if (g) { e.plaquej = g; e.plaquejAuto = g; } }
  const n = parseInt(brut.numero, 10); e.numero = n >= 1 && n <= 99 ? n : numeroParDefaut(nom);
  e.pilote = brut.pilote === "casque" ? "casque" : "tete";
  e.tete = teteValide(brut.tete) ? brut.tete : presetTete(nom);
  e.tetes = Array.isArray(brut.tetes) ? brut.tetes.slice(0, 4).map(x => teteValide(x) ? x : "") : [];   // V16.26 : jusqu'à 4 têtes enregistrées
  e.amelio = amelioDe(nom, anneeAmelioPour()).s;
  {   // 🏅🎮 v23.78 (Théo, 15/12, 21 h 30) · deux listes de badges : « badges » = 🏁 Bourse, « badgesj » = 🎮 Jeux (null = l'appli choisit, [] = aucun).
    // Migration douce : une ancienne liste mélangée (avant la séparation, ou une appli d'avant) se trie ; ses badges des jeux deviennent le choix Jeux
    // tant que « badgesj » n'a jamais été enregistré (absent ; null enregistré = « l'appli choisit », un vrai choix)
    const bb = Array.isArray(brut.badges) ? brut.badges.filter(x => typeof x === "string") : null, jx = bb ? bb.filter(x => familleBadge(x) === "jeux") : [];
    e.badges = !bb ? null : bb.length && jx.length === bb.length ? null : bb.filter(x => familleBadge(x) === "bourse").slice(0, 3);   // une liste qui n'avait QUE des badges des jeux (ex. [« lutin »]) : la Bourse repasse en automatique
    e.badgesj = Array.isArray(brut.badgesj) ? brut.badgesj.filter(x => typeof x === "string" && familleBadge(x) === "jeux").slice(0, 3)
      : brut.badgesj === undefined && bb ? (!bb.length ? [] : jx.length ? jx.slice(0, 3) : null) : null;
    if (bb && !bb.length && brut.badgesj === undefined) e.badges = null;   // un ancien « aucun badge » ([], d'avant la séparation) : en décembre, seul le Lutin pouvait être masqué → Jeux = aucun, Bourse = automatique
  }
  e.maitre = typeof brut.maitre === "string" && ouverts.has(brut.maitre) && SLOTS.some(z => z[0] === brut.maitre.split(".")[0]) ? brut.maitre : "";   // v22.07 · 🗄️ la pièce maîtresse (js/19-vitrine.js), seulement si elle est gagnée
  e.medaillon = brut.medaillon !== false;   // v22.07 · le médaillon de la plaque au Classement (caché seulement si on l'a choisi)
  e.accessoire = typeof accessoireChoisi === "function" ? accessoireChoisi(brut.accessoire, nom, brut.accMois === undefined ? 202612 : brut.accMois) : "";   // 🎭 09/12 · l'accessoire de la tête (Mon portrait) : "" = celui du mois, "aucun", ou un accessoire déjà sorti
  return e;
}
/** Saison des améliorations : celle de l'aperçu, sinon celle qui se joue (décembre prépare la suivante) */
function anneeAmelioPour() { return apercuSaison() ? SAISON.premiere - 1 : anneeAmelio(); }
function attrLivree(nom, e) {
  if (!saisonVisible()) return "";
  const l = (e || equipDe(nom)).livree;
  return l === "couleur" ? "" : ' class="lv lv-' + l + (stLv(l) ? " lv-s" + stLv(l) : "") + (estOrMJ("livree", e || equipDe(nom)) ? " or-mj" : "") + '" style="--c:' + couleur(nom) + '"';   // ⭐ B : la livrée du monde en or
}
/** v21.11 · la livrée posée sur le NOM SEUL (un <span> qui l'entoure), jamais sur la boîte qui contient aussi la couronne, « (moi) » ou les badges :
 *  le Bicolore se coupe ainsi toujours au même endroit du nom, quelle que soit la largeur de la ligne ou le téléphone */
function nomLivree(nom, e) { const a = attrLivree(nom, e); return a ? "<span" + a + ">" + esc(nom) + "</span>" : esc(nom); }
/** 🏁 la plaque Bourse du pilote (Classement et course de la Bourse, podium, fiche) */
function plaqueDe(nom) { return htmlPlaquePilote(nom, equipDe(nom).plaque); }
/** 🎮 v23.76 · la plaque Jeux du pilote (classements des jeux, fiche) : même dessin que la plaque Bourse */
function plaqueJeuxDe(nom) { return htmlPlaquePilote(nom, equipDe(nom).plaquej); }
function htmlPlaquePilote(nom, p) {
  if (!saisonVisible()) return "";
  if (!p || p === "aucune" || !ITEMS.plaque[p] || (typeof objetMystere === "function" && objetMystere("plaque", p))) return "";
  const o = origineItem("plaque", p), quoi = o.roi ? "titre de 🎅 roi des jeux de Noël 2026 (le plus de points aux jeux du calendrier de l'Avent)" : o.roiFa ? "titre de 👑 Roi des Failles 2027 (le plus de points aux jeux de la guerre des Failles)" : o.dore ? "calendrier de l'Avent ouvert 24 jours sur 24" : o.chercheur ? "trésor de la fouille de décembre" + (p === GAIN_CHERCHEUR_OR[1] ? " (1er du classement)" : "") : o.titre ? "titre " + TITRES.find(c => c.id === o.titre).ico + " " + TITRES.find(c => c.id === o.titre).nom + " de la saison " + TITRES_AN + " (gardé pour toujours)" : o.titreAn ? "titre de la saison " + o.titreAn + " (🚩 🔥 ou 🚀 tenu au 31 décembre)" : o.exclusif ? "succès doré « " + o.exclusif.nom + " » (le premier)" : o.succes ? "succès « " + o.succes.nom + " »" : o.monde ? "trophée du monde « " + nomMonde(o.monde) + " »" : o.gant ? "Gant de l'infini complet" : o.millionRang ? "passage du million (" + o.millionRang + "e du groupe)" : "";
  const bdg = esc("Plaque « " + ITEMS.plaque[p] + " » de " + nom + (quoi ? ", gagnée avec le " + quoi : o.ticket ? ", gagnée avec le 🎫 ticket d'or de la Chocolaterie" : o.mj ? ", gagnée comme 🥇 meilleur du grand jeu " + (/^[aeiou]/.test(MOIS_L[o.mj % 100 - 1]) ? "d'" : "de ") + MOIS_L[o.mj % 100 - 1] : o.souvenir ? ", souvenir du tour de chauffe (décembre 2026)" : "") + ".");
  const pe = plaqueEmail(p); if (pe) return '<span class="pq-pe" data-bdg="' + bdg + '">' + pe + "</span> ";   // v21.89 · plaque émaillée (si STYLE_PLAQUE est choisi)
  return '<span class="plaque' + classePlaque(p) + '" data-bdg="' + bdg + '">' + iconePlaque(p) + esc(ITEMS.plaque[p]) + "</span> ";
}
/* v21.89 (directeur artistique, Théo 03/12 : « ni faites ni à faire ») · plaques émaillées : médaillon gravé dessiné + cartouche émaillé, nom en entier (js/plaques-email.js).
   Théo a choisi le 03/12 : "B" (la boussole) ; "A" (carte au trésor) et "C" (sceau de cire) restent dans js/plaques-email.js pour une future récompense ; "" = l'ancien dessin. */
let STYLE_PLAQUE = "B";
function idPlaqueEmail(id) { if (!STYLE_PLAQUE || typeof peHtml !== "function") return null; if (id === "chercheur") return "ch" + STYLE_PLAQUE; if (id === "chercheuror") return "ch" + STYLE_PLAQUE + "or"; return PE_DEF[id] && !/^ch[ABC]/.test(id) && id !== "serie" && id !== "chevrons" ? id : null; }
/* v21.90 · plan de collection (Théo, 03/12) : 10 plaques RETIRÉES ne sont plus proposées ; la finition « Feuille d'or » est fondue dans la plaque Ticket d'or.
   Règle d'honneur : les identifiants restent (serveur, gains, objets déjà gagnés) ; un objet déjà PORTÉ reste proposé et s'affiche toujours. */
const PLAQUES_RETIREES = ["metronome", "bouclier", "contre", "remontada", "premiersang", "fidele", "vingt", "ratatouille", "carredas", "cheval"];
const OBJETS_FONDUS = [["finition", "feuilledor"]];
function objetRetire(slot, id) { return slot === "plaque" && PLAQUES_RETIREES.includes(id) || OBJETS_FONDUS.some(g => g[0] === slot && g[1] === id); }
/** proposé dans l'écurie ? (retirés : non ; « Meilleur du mois » : les émaux gagnés + celui du mois en cours à gagner ; ce qu'on porte : toujours) */
function objetPropose(slot, id, moi) {
  try {
    if (moi && (equipDe(moi)[slot] === id || (slot === "plaque" && equipDe(moi).plaquej === id))) return true;   // 🎮 v23.76 : la plaque Jeux portée aussi (une plaque retirée qu'on quitte peut être remise)
    if (objetRetire(slot, id)) return false;
    if (estGainFaEvt(slot, id)) return debloques(moi || "").has(slot + "." + id);   // ⚡ Failles 2027 : seulement chez qui l'a gagné
    if (estGainRoiFa(slot, id)) return debloques(moi || "").has(slot + "." + id);   // 👑 Roi des Failles 2027 : seulement chez le roi
    if (rangGainMillion(slot, id)) return debloques(moi || "").has(slot + "." + id);   // 💰 souvenir du million : seulement chez qui l'a (rien d'affiché avant)
    if (slot === "plaque" && niveauGP(id) >= 0) { const h = niveauGP(plaqueGPDe(moi || "")); return niveauGP(id) === h || niveauGP(id) === h + 1; }   // 🏁 D : le palier atteint et le suivant, à gagner
    const m = slot === "plaque" && typeof MJ_OBJETS !== "undefined" ? MJ_OBJETS["plaque." + id] : 0;
    if (m) return debloques(moi || "").has("plaque." + id) || (typeof mjMoisNum === "function" && mjMoisNum() === m);
    return true;
  } catch (e) { return true; }
}
function plaqueEmail(id, o) { const k = idPlaqueEmail(id); return k ? peHtml(k, o) : ""; }
/* v21.90 · pastille de plaque au Classement (Théo, 03/12) : à côté du nom, le seul médaillon, pour une plaque Épique (N3) ou Légende (N4) portée ;
   rien pour N1/N2 (🏷️ 15/12 : toutes les plaques, voir plus bas) ; toucher = la bulle avec la plaque entière. Objet secret du millionnaire : rien.
   🔒 UN SEUL DRAPEAU : PASTILLE_ADMIN_SEUL. Tant qu'il vaut true, seul l'admin (hors « vue joueur ») la voit (essai visuel, Théo valide sur capture). */
const PASTILLE_ADMIN_SEUL = false;   // ouverte à tous (Théo, 03/12)
function pastillePlaque(nom, jeux) {   // 🏁 la plaque Bourse ; jeux = true : 🎮 la plaque Jeux (pastillePlaqueJeux)
  /* 🏷️ (Théo, 15/12/2026 : « logo seul, F1 entière ») · dans TOUS les classements, le seul logo rond de la plaque (toutes les plaques, plus seulement N3/N4),
     anneau doré si la plaque est dorée (pq-or) ; toucher = la bulle avec la plaque entière et ce qu'elle veut dire (écouteur unique plus bas) */
  try {
    if (equipDe(nom).medaillon === false) return "";   // v22.07 · 🗄️ caché par son pilote (Ma vitrine)
    if (PASTILLE_ADMIN_SEUL && !(roleAdminServeur() && !vueJoueur())) return "";
    if (!jeux && !saisonVisible()) return "";
    const p = equipDe(nom)[jeux ? "plaquej" : "plaque"]; if (!p || p === "aucune" || !ITEMS.plaque[p] || objetMystere("plaque", p)) return "";
    const h = jeux ? plaqueJeuxDe(nom) : plaqueDe(nom); if (!h) return "";
    const k = idPlaqueEmail(p), med = k && PE_DEF[k] ? (peHtml(k).match(/<svg[\s\S]*?<\/svg>/) || [""])[0] : "";
    const bdg = (h.match(/data-bdg="([^"]*)"/) || [0, esc("Plaque « " + ITEMS.plaque[p] + " » de " + nom + ".")])[1];
    return '<span class="pq-past' + (plaqueEstOr(p) ? " pq-or" : "") + '" data-pe="' + esc(p) + '" data-pn="' + esc(nom) + '" data-bdg="' + bdg + '" aria-label="' + esc("Plaque " + ITEMS.plaque[p]) + '">' +
      (med || '<span class="pq-ico">' + (iconePlaque(p) || "🏷️") + "</span>") + "</span>";
  } catch (e) { return ""; }
}
/** 🏷️ la plaque ENTIÈRE d'un objet (bulle du logo) : émaillée, sinon l'ancien dessin */
function plaqueEntiere(id) { try { return plaqueEmail(id) || '<span class="plaque' + classePlaque(id) + '">' + iconePlaque(id) + esc(ITEMS.plaque[id]) + "</span>"; } catch (e) { return ""; } }
/** 🏷️ toucher un logo de plaque (.pq-past) : la bulle dit ce qu'elle veut dire, avec la plaque entière au-dessus */
function bullePlaque(b) {
  let t = b.dataset.bdg; try { if (b.dataset.pn && b.dataset.pe) t = textePlaqueVitrine(b.dataset.pn, b.dataset.pe, htmlPlaquePilote(b.dataset.pn, b.dataset.pe)) || t; } catch (e) { /* le texte simple */ }
  toast(t); const z = b.dataset.pe && document.querySelector("#toast .tst-t"); if (z) z.insertAdjacentHTML("afterbegin", '<span class="tst-pe">' + plaqueEntiere(b.dataset.pe) + "</span>");
}
/** 🎮 la plaque Jeux à côté du nom dans les classements des jeux (37-classement-jeux, 20-saison-jeux, 39-par-jeu) : 🏷️ son logo seul (avant : la plaque entière, v23.76) */
function plaqueJeuxLigne(nom) { return pastillePlaque(nom, true); }
/** 🎮 v23.76 · le médaillon de la plaque Jeux, pour une ligne d'un classement des jeux (même règle que pastillePlaque) */
function pastillePlaqueJeux(nom) { return pastillePlaque(nom, true); }
/** v20.46 · plaques émaillées à part : Ratatouille (plaque de rue parisienne, bleue), Ticket d'or (feuille d'or), Carré d'as, et les plaques des mini-jeux ; les autres restent en métal */
function classePlaque(id) { if (plaqueTitreAn(id)) id = "drapeau2027"; return ["ratatouille", "ticketor", "carredas", "epice", "voliere", "cheshire", "precieux", "eywa", "kyber", "toquedor", "joyce", "ithaque", "chocolat", "bataillon", "cheval", "hiver26", "hiverdore", "roinoel26", "roifailles27", "chercheur", "chercheuror", "recrue", "drapeau2027", "flamme2027", "fusee2027"].includes(id) ? " pl-" + id : ""; }
/** leur petit dessin, à nous : un tian de légumes en rosace (Ratatouille), un ticket doré (Ticket d'or) */
function iconePlaque(id) {
  if (plaqueTitreAn(id)) id = "drapeau2027";   // 🔗 « Titre AAAA » (2028+) : le dessin du Drapeau
  if (id === "roinoel26" && STYLES_LEGENDE.plaqueRoi) return iconeRoiNoel(STYLES_LEGENDE.plaqueRoi);   // v21.83 · plus de couronne (réservée au millionnaire)
  if (id === "roinoel26") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#9E1224" stroke="#F7CF55" stroke-width="1.1"/>' +   // 🎅 une couronne d'or sur du houx
    '<path d="M4.6 12.6L4 6.4 7.2 9 10 4.6 12.8 9 16 6.4 15.4 12.6Z" fill="#F7CF55" stroke="#7A4A0C" stroke-width=".6" stroke-linejoin="round"/><path d="M4.8 12.6H15.2V14.2H4.8Z" fill="#E9B43C" stroke="#7A4A0C" stroke-width=".5"/>' +
    '<path d="M5.2 16.4C6.4 14.8 8 15 9.2 16.2 8 17.6 6.4 17.6 5.2 16.4ZM14.8 16.4C13.6 14.8 12 15 10.8 16.2 12 17.6 13.6 17.6 14.8 16.4Z" fill="#2E8B57"/><circle cx="10" cy="15.9" r="1.1" fill="#FF3B4E"/><circle cx="10" cy="4.4" r=".9" fill="#FFF6CC"/></svg>';
  if (id === "ratatouille") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#F4EBD6" stroke="#8A5A2B" stroke-width="1"/>' +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, x = (10 + 5 * Math.cos(a)).toFixed(1), y = (10 + 5 * Math.sin(a)).toFixed(1); return '<circle cx="' + x + '" cy="' + y + '" r="3.1" fill="' + ["#D62839", "#F2B705", "#3F8F3A"][i % 3] + '" stroke="#fff" stroke-width=".5"/>'; }).join("") +
    '<circle cx="10" cy="10" r="2.6" fill="#3F8F3A" stroke="#fff" stroke-width=".5"/></svg>';
  if (id === "epice") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M0 12Q6 8 12 11T24 10V16H0Z" fill="#C97A34"/><path d="M2 7Q6 3 10 7Q6 10 2 7Z" fill="#fff" stroke="#5B3418" stroke-width=".7"/><circle cx="6" cy="7" r="1.9" fill="#2F7BFF"/><circle cx="6" cy="7" r=".8" fill="#0B2A66"/><path d="M14 7Q18 3 22 7Q18 10 14 7Z" fill="#fff" stroke="#5B3418" stroke-width=".7"/><circle cx="18" cy="7" r="1.9" fill="#2F7BFF"/><circle cx="18" cy="7" r=".8" fill="#0B2A66"/></svg>';   // 🎲 plaque du mini-jeu de janvier (deux yeux bleus sur le sable)
  if (id === "voliere") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><ellipse cx="9" cy="9" rx="5" ry="6" fill="#C9B79C" stroke="#4A3A24" stroke-width=".7"/><circle cx="7.3" cy="7" r="1.6" fill="#FFF7DA"/><circle cx="10.7" cy="7" r="1.6" fill="#FFF7DA"/><circle cx="7.3" cy="7" r=".6"/><circle cx="10.7" cy="7" r=".6"/><rect x="15" y="5" width="8" height="6" rx="1" fill="#F7EFD8" stroke="#8A6A3A" stroke-width=".6"/><path d="M15 5L19 8.5 23 5" fill="none" stroke="#8A6A3A" stroke-width=".6"/></svg>';   // 🎲 plaque du mini-jeu de février
  if (id === "cheshire") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M2 5Q12 17 22 5Q12 11 2 5Z" fill="#F3E9FF" stroke="#7B3FB8" stroke-width=".9"/><circle cx="7" cy="2.6" r="1.4" fill="#C9F24E"/><circle cx="17" cy="2.6" r="1.4" fill="#C9F24E"/></svg>';   // 🎲 plaque du mini-jeu de mars
  if (id === "precieux") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><ellipse cx="12" cy="8" rx="8" ry="5.5" fill="none" stroke="#F7CF55" stroke-width="2.4"/><ellipse cx="12" cy="8" rx="8" ry="5.5" fill="none" stroke="#FF7A2B" stroke-width=".6" stroke-dasharray="1.5 1.5"/></svg>';   // 🎲 plaque du mini-jeu d'avril
  if (id === "eywa") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M12 15V6M12 8Q6 2 3 5M12 8Q18 2 21 5" fill="none" stroke="#B7FFF2" stroke-width="1.2"/><circle cx="12" cy="5" r="3.2" fill="#7CF7FF" opacity=".7"/><circle cx="5" cy="6" r="1.4" fill="#7CF7FF"/><circle cx="19" cy="6" r="1.4" fill="#7CF7FF"/></svg>';   // 🎲 plaque du mini-jeu de mai
  if (id === "kyber") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M12 1L17 8 12 15 7 8Z" fill="#7FD3FF" stroke="#1A5A8A" stroke-width=".8"/><path d="M12 1V15M7 8H17" stroke="#FFFFFF" stroke-width=".5" opacity=".8"/></svg>';   // 🎲 plaque du mini-jeu de juin
  if (id === "toquedor") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M7 14V9Q3 8 4 5 5 2 8 3 9 0 12 1 15 0 16 3 19 2 20 5 21 8 17 9V14Z" fill="#FFF6CC" stroke="#9A6716" stroke-width=".8"/><path d="M7 12H17" stroke="#C98E22" stroke-width="1.2"/></svg>';   // 🎲 plaque du mini-jeu de juillet
  if (id === "joyce") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M1 4Q12 10 23 4" fill="none" stroke="#222" stroke-width=".7"/>' + [[4, "#FF3B3B"], [9, "#3BD16F"], [15, "#3B8BFF"], [20, "#F7CF55"]].map(([x, c]) => '<circle cx="' + x + '" cy="' + (6 + Math.sin(x / 23 * Math.PI) * 2) + '" r="2.2" fill="' + c + '"/>').join("") + '</svg>';   // 🎲 plaque du mini-jeu d'août
  if (id === "chocolat") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><rect x="3" y="3" width="18" height="10" rx="1.5" fill="#6A3418" stroke="#2A1208" stroke-width=".6"/><path d="M9 3V13M15 3V13M3 8H21" stroke="#3A1A0A" stroke-width=".7"/><path d="M14 3H21V13H17Z" fill="#E3A83A" opacity=".9"/></svg>';   // 🍬 plaque du meilleur d'octobre (la tablette dans sa feuille d'or)
  if (id === "ithaque") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M3 11H21L18 15H6Z" fill="#7A4A22"/><path d="M12 11V1" stroke="#5A3A1A"/><path d="M13 2Q21 6 13 10Z" fill="#F4EBD6"/></svg>';   // 🎲 plaque du mini-jeu de septembre
  if (id === "bataillon") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M12 8Q6 1 1 4 4 8 12 9Z" fill="#FFFFFF" stroke="#2A4A8A" stroke-width=".6"/><path d="M12 8Q18 1 23 4 20 8 12 9Z" fill="#2A4A8A" stroke="#FFFFFF" stroke-width=".6"/></svg>';   // 🎲 plaque du mini-jeu de novembre
  if (id === "chercheur" || id === "chercheuror") { const o = id === "chercheuror";   // 🎁 un cadeau sous une loupe (rien de la cachette)
    return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><rect x="2" y="6" width="10" height="8" rx="1" fill="' + (o ? "#FFF6CC" : "#D62839") + '" stroke="' + (o ? "#7A4A0C" : "#7A0E1C") + '" stroke-width=".7"/><path d="M7 6V14M2 9.5H12" stroke="' + (o ? "#C98E22" : "#F7CF55") + '" stroke-width="1.3"/>' +
      '<path d="M7 6C5 3 3.4 4.2 4.6 5.6M7 6C9 3 10.6 4.2 9.4 5.6" fill="none" stroke="' + (o ? "#C98E22" : "#F7CF55") + '" stroke-width="1"/><circle cx="16.5" cy="7" r="4.2" fill="rgba(200,235,255,.45)" stroke="' + (o ? "#7A4A0C" : "#2B3A4A") + '" stroke-width="1.4"/><path d="M19.4 10L22.6 13.4" stroke="' + (o ? "#7A4A0C" : "#2B3A4A") + '" stroke-width="2" stroke-linecap="round"/><circle cx="15.4" cy="5.8" r="1" fill="#fff" opacity=".8"/></svg>'; }
  if (id === "cheval") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M5 12V7L7 4H9L10 2 11.5 4 13 5H18L20 7V12" fill="#B9813F" stroke="#5A3412" stroke-width=".8" stroke-linejoin="round"/><path d="M9.5 4C8 3 7 3.6 6.6 4.6" stroke="#5A3412" stroke-width=".6" fill="none"/><circle cx="8.4" cy="5.2" r=".5" fill="#2A1A08"/><path d="M5 9H20M9 7V12M13 7V12M17 7V12" stroke="#5A3412" stroke-width=".5"/><rect x="3" y="12" width="19" height="1.6" rx=".6" fill="#7A4A1A"/><circle cx="6" cy="14.4" r="1.4" fill="#4A2C10"/><circle cx="19" cy="14.4" r="1.4" fill="#4A2C10"/></svg>';   // v20.61 · ⛵ Odyssée : le cheval de bois sur ses roues
  if (id === "carredas") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><rect x="1" y="1" width="18" height="18" rx="3" fill="#FBF8F0" stroke="#C9A227" stroke-width="1"/>' +   // v2 · 🧠 Stratège : les 4 couleurs
    '<path d="M6 3.6L8.2 6.4 6 9.2 3.8 6.4Z" fill="#D62839"/><path d="M14 8.6C11.6 6.8 10.6 6 10.6 4.9 10.6 4 11.3 3.4 12.1 3.4 12.8 3.4 13.5 3.8 14 4.4 14.5 3.8 15.2 3.4 15.9 3.4 16.7 3.4 17.4 4 17.4 4.9 17.4 6 16.4 6.8 14 8.6Z" fill="#D62839"/>' +
    '<path d="M6 11C3.8 12.8 2.8 13.6 2.8 14.7 2.8 15.6 3.5 16.2 4.3 16.2 4.8 16.2 5.3 15.9 5.6 15.5L5.2 17H6.8L6.4 15.5C6.7 15.9 7.2 16.2 7.7 16.2 8.5 16.2 9.2 15.6 9.2 14.7 9.2 13.6 8.2 12.8 6 11Z" fill="#15171B"/>' +
    '<circle cx="14" cy="12.6" r="1.5" fill="#15171B"/><circle cx="12.4" cy="14.6" r="1.5" fill="#15171B"/><circle cx="15.6" cy="14.6" r="1.5" fill="#15171B"/><path d="M14 14.4L13.4 17H14.6Z" fill="#15171B"/></svg>';
  if (id === "hiver26") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#1E4E8C" stroke="#CFEFFF" stroke-width="1"/><g stroke="#fff" stroke-width="1.3" stroke-linecap="round">' +
    [0, 60, 120].map(a => '<path d="M10 3.6V16.4M10 5.6 8.4 4.2M10 5.6 11.6 4.2M10 14.4 8.4 15.8M10 14.4 11.6 15.8" transform="rotate(' + a + ' 10 10)"/>').join("") + '</g><circle cx="10" cy="10" r="1.6" fill="#CFEFFF"/></svg>';
  if (id === "hiverdore") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><defs><radialGradient id="pl-hd" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFF6CC"/><stop offset=".55" stop-color="#F7CF55"/><stop offset="1" stop-color="#B7791F"/></radialGradient></defs>' +   // 🏅 le flocon d'Hiver 2026, en or, sur médaille
    '<circle cx="10" cy="10" r="9" fill="url(#pl-hd)" stroke="#7A4A0C" stroke-width="1"/><circle cx="10" cy="10" r="7.2" fill="none" stroke="#FFF6CC" stroke-width=".5" opacity=".8"/><g stroke="#1E4E8C" stroke-width="1.3" stroke-linecap="round">' +
    [0, 60, 120].map(a => '<path d="M10 4.2V15.8M10 6 8.6 4.8M10 6 11.4 4.8M10 14 8.6 15.2M10 14 11.4 15.2" transform="rotate(' + a + ' 10 10)"/>').join("") + '</g><circle cx="10" cy="10" r="1.6" fill="#FFF6CC" stroke="#1E4E8C" stroke-width=".6"/><path d="M15.6 2.2l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5Z" fill="#fff"/></svg>';
  if (id === "drapeau2027") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.4V18" stroke="#C9D0D8" stroke-width="1.6" stroke-linecap="round"/><path d="M5.8 3.4C9 2 11.4 4.6 14.6 3.4S17.6 3 18 3.4V10.6C17 10 16 10 14.6 10.6S9 9.4 5.8 10.6Z" fill="#E5484D" stroke="#7E1A20" stroke-width=".7"/></svg>';   // v20.84 · 🚩 Drapeau 2027
  if (id === "flamme2027") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18.4C5.4 18.4 3.4 15.2 4 11.6 4.6 8.4 7.2 6.8 7.2 3.6 9.2 5.2 9.8 7.4 9.2 9.4 10.8 8.4 11.8 5.8 11.2 2 15.4 4.6 16.8 9.6 16.2 12.8 15.6 16 13.6 18.4 10 18.4Z" fill="#FF7A1A" stroke="#8E2E06" stroke-width=".8"/></svg>';   // v20.84 · 🔥 Flamme 2027
  if (id === "fusee2027") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6C13 4 14 7.4 13.4 12H6.6C6 7.4 7 4 10 1.6Z" fill="#E9E4FF" stroke="#3A1F7A" stroke-width=".8"/><circle cx="10" cy="7.2" r="1.7" fill="#7B4DFF" stroke="#3A1F7A" stroke-width=".6"/><path d="M6.6 9.6 4 13.6H6.8M13.4 9.6 16 13.6H13.2" fill="#9B6BFF" stroke="#3A1F7A" stroke-width=".6"/><path d="M8 12.4 10 18.4 12 12.4Z" fill="#FF8A1A"/><path d="M9 12.4 10 15.6 11 12.4Z" fill="#FFE38A"/></svg>';   // 🚀 Fusée 2027 (Théo, 12/12/2026, à la place du Flair)
  if (id === "recrue") return '<svg class="pl-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.4 17 4V9.6C17 13.8 14 16.9 10 18.6 6 16.9 3 13.8 3 9.6V4Z" fill="#26313C" stroke="#9FE3C4" stroke-width="1"/>' +   // v20.70 · 🔰 Recrue 2026 : un écusson, deux chevrons de recrue
    '<path d="M6 9.4 10 6.6 14 9.4M6 12.8 10 10 14 12.8" fill="none" stroke="#9FE3C4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="15.2" r=".9" fill="#E9EEF3"/></svg>';
  if (id === "ticketor") return '<svg class="pl-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M1 2H23V6A2 2 0 0 0 23 10V14H1V10A2 2 0 0 0 1 6Z" fill="#F7CF55" stroke="#7A4A0C" stroke-width="1"/><path d="M6 2.5V13.5" stroke="#7A4A0C" stroke-width=".7" stroke-dasharray="1.2 1"/><path d="M14 4.6L15 7 17.6 7.2 15.6 8.8 16.2 11.4 14 10 11.8 11.4 12.4 8.8 10.4 7.2 13 7Z" fill="#FFF6CC" stroke="#9A6716" stroke-width=".5"/></svg>';
  return "";
}

/* ---------- Course aux exclusifs : un seul exemplaire, pour le premier qui y arrive ----------
   Calculé à partir des relevés publics (mêmes règles pour tous), puis figé dans le Versus (propriété EXCLUSIFS)
   dès qu'il est décroché : même si un relevé change ensuite, l'objet reste à son premier propriétaire.
   À égalité dans le même mois : la meilleure valeur du critère l'emporte. */
const NIV_EX = ["", "Facile", "Intermédiaire", "Difficile", "Platine"], MED_EX = ["", "🥉", "🥈", "🥇", "💎"];
/* Trophées v2 (Théo, 25/11) : 12 de ces exploits deviennent les SUCCÈS de la saison, VISIBLES (objectif écrit, plus de secret muet) et sans lien avec les univers.
   Chacun qui réussit gagne le badge + l'objet commun (gain) ; le PREMIER gagne en plus l'objet exclusif (bonus), la version dorée et la cérémonie.
   palier = difficulté réelle (1 bronze, 2 argent, 3 or, 4 légendaire) : le dessin de la case monte avec (matière, cadre, ornement, éclat).
   « Premier champion » (legende: true) passe dans les Légendes. Les 11 autres (saison: 2028) restent dans le code pour 2028 : ni affichés ni comptés
   (le serveur continue de les calculer et de les figer, sans effet). niv = l'ancien niveau, gardé pour les cartes de collection. */
const EXCLUSIFS = [
  { id: "premiersang", niv: 1, palier: 1, ico: "⚔️", nom: "Premier sang", def: "gagner un mois de championnat", gain: ["plaque", "galon"], bonus: ["klaxon", "damier"] },
  { id: "cible", niv: 1, ico: "🎯", nom: "Dans le mille", def: "battre l'indice sur un mois (premier bonus 🎯)", gain: ["klaxon", "cibles"], saison: 2028 },
  { id: "decollage", niv: 1, palier: 2, ico: "🚀", nom: "Décollage", def: "faire +5 % sur un seul mois", gain: ["klaxon", "fusees"], bonus: ["trainee", "halo"] },
  { id: "fidele", niv: 1, ico: "🤝", nom: "Fidèle au poste", def: "verser 3 mois d'affilée", gain: ["plaque", "fidele"], saison: 2028 },
  { id: "vingt", niv: 1, ico: "🔢", nom: "Pointeur", def: "atteindre 12 points de championnat", gain: ["plaque", "vingt"], saison: 2028 },
  { id: "remontee", niv: 1, palier: 1, ico: "⏩", nom: "Coup de turbo", def: "gagner 2 places au championnat d'un mois à l'autre", gain: ["trainee", "turbo"], bonus: ["casque", "tortue"] },
  { id: "hattrick", niv: 2, palier: 3, ico: "⚡", nom: "Hat-trick", def: "gagner 3 mois d'affilée", gain: ["casque", "foudre"], bonus: ["fond", "neon"] },
  { id: "massue", niv: 2, palier: 3, ico: "💥", nom: "Coup de massue", def: "faire au moins 5 % de mieux que l'indice sur un mois", gain: ["trainee", "supernova"], bonus: ["livree", "arcenciel"] },
  // v2 : l'exclusif de « Cinq étoiles » = le klaxon « Dans le mille » (🎯, pris à la réserve 2028) ; la plaque Ratatouille rejoint le monde du Petit Chef
  { id: "cinqetoiles", niv: 2, palier: 2, ico: "🌟", nom: "Cinq étoiles", def: "cumuler 5 bonus 🎯", gain: ["finition", "etoilee"], bonus: ["klaxon", "cibles"] },
  { id: "mur10", niv: 2, palier: 2, ico: "💠", nom: "Le mur des 10 %", def: "atteindre +10 % cumulés depuis le départ de la saison 1", gain: ["livree", "platine"], bonus: ["plaque", "mur10"] },
  // v2 (Théo, 25/11) : 🧠 Stratège, calculé ici ET au serveur (PodiumCommun.js, extrait de ce fichier) ; commun = plaque « Carré d'as » (nouvelle), exclusif = finition « Diamant » (prise à la réserve 2028)
  { id: "stratege", niv: 2, palier: 2, ico: "🧠", nom: "Stratège", def: "marquer des points avec chacune des 4 cartes de base (Aspiration, Turbo, Pneus pluie, Pari) dans la même saison", gain: ["plaque", "stratege"], bonus: ["finition", "diamant"] },
  { id: "cinquante", niv: 2, ico: "🏆", nom: "Trentenaire", def: "atteindre 30 points de championnat, toutes saisons confondues", gain: ["klaxon", "trophees"], saison: 2028 },
  { id: "inarretable", niv: 2, ico: "💎", nom: "Inarrêtable", def: "verser 12 mois d'affilée (relevés du Versus)", gain: ["finition", "diamant"], saison: 2028 },
  { id: "fusee", niv: 3, palier: 4, ico: "❤️‍🔥", nom: "Mois de feu", def: "faire +10 % sur un seul mois", gain: ["livree", "rubis"], bonus: ["trainee", "flammes"] },
  { id: "semestre", niv: 3, ico: "🧊", nom: "Sang-glacé", def: "battre l'indice 6 mois d'affilée", gain: ["casque", "glace"], saison: 2028 },
  { id: "phenix", niv: 3, palier: 4, ico: "🔥", nom: "Phénix", def: "repasser au-dessus de son meilleur niveau après une chute de 10 %", gain: ["casque", "phenix"], bonus: ["fond", "flammes"] },
  { id: "grandchelem", niv: 4, palier: 3, ico: "🌌", nom: "Grand chelem", def: "gagner 5 mois dans une même saison", gain: ["casque", "galaxie"], bonus: ["fond", "galaxie"] },
  { id: "maillot", niv: 3, palier: 3, ico: "☀️", nom: "Maillot jaune", def: "passer 6 mois en tête du championnat, au total", gain: ["finition", "soleil"], bonus: ["fond", "or"] },
  { id: "centurion", niv: 3, ico: "🎺", nom: "Soixante", def: "atteindre 60 points de championnat, toutes saisons confondues", gain: ["klaxon", "fanfare"], saison: 2028 },
  /* 🏅 Théo, 11/12/2026 · 12 succès BOURSE de plus en 2027 (24 au lieu de 12), calculés ici ET au serveur (PodiumCommun.js, extrait de ce fichier), figés comme les autres.
     Objets : ceux de la réserve 2028 encore libres (aucun nouvel objet, « moins mais mieux ») ; l'exclusif du premier seulement pour les succès or et platine. */
  { id: "voyant", regles: ["prono", "pole"], niv: 1, palier: 1, ico: "🔮", nom: "Voyant", def: "réussir un pronostic parfait : bon vainqueur, bon pari sur le S&P 500 (plus ou moins de +1 %) et pole juste au dixième près", gain: ["finition", "argent"] },
  // (Théo, 11/12/2026 : « Départ canon » retiré, doublon de « Premier sang ») → 🎴 Joueur assidu
  { id: "assidu", regles: ["pioche"], niv: 1, palier: 1, ico: "🎴", nom: "Joueur assidu", def: "poser une carte 6 mois d'affilée (carte du mois ou carte bonus)", gain: ["klaxon", "trophees"] },
  { id: "feuvert", niv: 1, palier: 1, ico: "🟢", nom: "Feu vert", def: "finir 3 mois en positif dans la même saison (pas forcément d'affilée)", gain: ["finition", "neon"] },
  { id: "bouclier", niv: 2, palier: 2, ico: "🛡️", nom: "Bouclier", def: "finir un mois en positif alors que l'indice est négatif ce mois-là", gain: ["casque", "chrome"] },
  { id: "poker", niv: 2, palier: 2, ico: "🃏", nom: "Coup de poker", def: "finir 1er des points du mois grâce aux points de sa carte (sans eux, il ne l'aurait pas été)", gain: ["klaxon", "fanfare"] },
  { id: "tireur", niv: 2, palier: 2, ico: "🎯", nom: "Tireur d'élite", def: "battre l'indice 3 mois d'affilée", gain: ["casque", "etoile"] },
  { id: "souspluie", niv: 2, palier: 2, ico: "🌧️", nom: "Sous la pluie", def: "gagner un mois (meilleure performance) où l'indice est négatif", gain: ["circuit", "neige"] },
  { id: "reflet", niv: 2, palier: 2, ico: "🪞", nom: "Miroir", def: "finir un mois à 0,1 point de % près de l'indice (au-dessus ou en dessous)", gain: ["livree", "or"] },
  { id: "ascenseur", niv: 3, palier: 3, ico: "🛗", nom: "Ascenseur", def: "passer de dernier à 1er du championnat d'un mois à l'autre (au moins 3 pilotes classés)", gain: ["fond", "aurore"], bonus: ["trainee", "arcenciel"] },
  { id: "sansfaute", niv: 3, palier: 3, ico: "🧱", nom: "Sans faute", def: "finir 6 mois en positif d'affilée", gain: ["casque", "glace"], bonus: ["livree", "orrose"] },
  { id: "photofinish", niv: 3, palier: 3, ico: "📸", nom: "Photo-finish", def: "gagner seul un mois avec moins de 0,1 point de % d'avance sur le 2e", gain: ["trainee", "comete"], bonus: ["casque", "holo"] },
  { id: "podiumperm", niv: 4, palier: 4, ico: "🏅", nom: "Podium permanent", def: "être sur le podium du championnat (top 3) à la fin de chacun des 12 mois de la saison (au moins 4 pilotes classés)", gain: ["livree", "galaxie"], bonus: ["casque", "empereur"] },
  // Légende : le premier champion (le serveur le fige comme avant)
  { id: "champion", niv: 4, legende: true, ico: "🌿", nom: "Premier champion", def: "remporter une saison complète", gain: ["finition", "lauriers"], bonus: ["klaxon", "parade"] },
  /* 💎 v22.41 (Théo, 08/12/2026) · trois Légendes de la Bourse en plus, calculées ici ET au serveur (PodiumCommun.js), figées par le serveur comme le Premier champion.
     Plusieurs le même mois : chacun (règle des exclusifs du 05/11/2026). Récompense : une plaque à leur nom + une traînée exclusive, visible en course. */
  { id: "double", niv: 4, legende: true, ico: "🥇", nom: "Le Doublé", def: "gagner le championnat 🏁 Bourse ET le classement 🎮 des jeux la même saison", gain: ["plaque", "doublee"], bonus: ["trainee", "doublor"] },
  { id: "comeback", niv: 4, legende: true, ico: "🔥", nom: "Remontada", def: "être dernier du championnat 🏁 Bourse fin juin, puis champion en fin de saison", gain: ["plaque", "comeback"], bonus: ["trainee", "brasier"] },
  { id: "devin", regles: ["prono", "pole"], niv: 4, legende: true, ico: "🔮", nom: "Le Devin", def: "le premier à réussir 3 pronostics parfaits d'affilée : bon vainqueur, bon pari sur le S&P 500 (plus ou moins de +1 %) et pole juste au dixième près", gain: ["plaque", "devin"], bonus: ["trainee", "oracle"] },
  { id: "mur25", niv: 4, ico: "🪐", nom: "Le mur des 25 %", def: "atteindre +25 % cumulés depuis le départ de la saison 1", gain: ["livree", "galaxie"], saison: 2028 },
  { id: "marathon", niv: 4, ico: "🌈", nom: "Marathonien", def: "verser 24 mois d'affilée", gain: ["trainee", "arcenciel"], saison: 2028 },
  { id: "mur50", niv: 4, ico: "🌹", nom: "Le mur des 50 %", def: "atteindre +50 % cumulés depuis le départ de la saison 1", gain: ["livree", "orrose"], saison: 2028 },
  { id: "doublechampion", niv: 4, ico: "🦅", nom: "Empereur", def: "remporter 2 saisons", gain: ["casque", "empereur"], saison: 2028 }
];
/** Les paliers de difficulté des succès (Théo, 25/11 : un succès simple ne doit pas ressembler à un difficile) */
const PALIERS = [null,
  { id: "bronze", nom: "Bronze", ico: "🥉", txt: "à la portée de tous" },
  { id: "argent", nom: "Argent", ico: "🥈", txt: "demande de la régularité" },
  { id: "or", nom: "Or", ico: "🥇", txt: "difficile" },
  { id: "legende", nom: "Platine", ico: "💎", txt: "très rare" }];
/** Les 12 succès de la saison (du plus simple au légendaire), le Premier champion (Légendes) et la réserve pour 2028 */
const SUCCES = EXCLUSIFS.filter(x => !x.saison && !x.legende).sort((a, b) => a.palier - b.palier);
const CHAMPION_EX = EXCLUSIFS.find(x => x.id === "champion");
/** 💎 v22.41 · les Légendes de la Bourse qui s'ajoutent au Premier champion (même mécanique : EXCLUSIFS, figées par le serveur) */
const LEGENDES_BOURSE = EXCLUSIFS.filter(x => x.legende && x.id !== "champion");
/* 💎 v22.41 (Théo, 08/12/2026) · les Légendes des JEUX : calculées et figées par le SERVEUR (Legendes.js), reçues avec le classement des jeux (action « jeux » :
   JXS.r.legendes, js/20-saison-jeux.js). Rien avant l'heure : 🎩 dès qu'un pilote a ses 3 chelems (mois définitifs) ; 🕵️ 🗺️ ⭐ après le 31/12/2027.
   De l'enquête, jamais une question ni une réponse : seulement le nombre de bonnes réponses du gagnant, en fin d'année. */
const LEGENDES_JEUX = [
  { id: "chelem", ico: "🎩", nom: "Grand Chelem", def: "finir 1er du grand jeu ET 1er du petit jeu le même mois, 3 fois dans l'année 2027 (le premier à y arriver)", gains: [["plaque", "chelem"], ["trainee", "filantes"]] },
  { id: "detective", ico: "🕵️", nom: "Détective 2027", def: "le plus de bonnes réponses aux 12 enquêtes de 2027 (résultat le 1er janvier 2028 ; en cas d'égalité, chacun la gagne)", gains: [["plaque", "detective27"], ["trainee", "empreintes"]] },
  { id: "explorateur", ico: "🗺️", nom: "Explorateur", def: "le moins de temps au total pour les 12 fouilles de 2027 et le coffre de la Coupe ; il faut avoir trouvé chaque trésor pendant son mois et le coffre avant le 31 décembre", gains: [["plaque", "explorateur"], ["trainee", "sentier"]] },
  { id: "perfection", ico: "⭐", nom: "La Perfection", def: "le meilleur total sur les grands jeux de 2027 (les 12 mois comptent, octobre aussi) : chaque mois, le meilleur score vaut 100 et les autres en proportion (jeu au chrono : meilleur temps ÷ ton temps × 100 ; pas joué = 0)", gains: [["plaque", "perfection"], ["trainee", "parfaite"]] },
  { id: "reforgee", ico: "🏆", nom: "La Coupe reforgée", def: "le plus rapide à ouvrir le coffre de la Coupe brisée (le moins de temps de recherche), fin décembre 2027 ; résultat le 1er janvier 2028, ou dès que tout le monde l'a ouvert", gains: [["plaque", "reforgee"], ["trainee", "forge"]] }];   // 🏆 Théo, 08/12/2026 (serveur : Coffre.js, Legendes.js)
/** la Légende des jeux décidée par le serveur : { noms, … } ou null (rien avant l'heure, rien dans l'aperçu admin) */
function legendeJeux(id) {
  try { if (typeof apercuSaison === "function" && apercuSaison()) return null;
    const L = typeof JXS !== "undefined" && JXS.r && !JXS.r.exemple && JXS.r.legendes, v = L && L[id];
    return v && Array.isArray(v.noms) && v.noms.length ? v : null; } catch (e) { return null; }
}
function gagnantLegendeJeux(id, nom) { const v = legendeJeux(id); return !!(nom && v && v.noms.includes(nom)); }
const RESERVE_2028 = EXCLUSIFS.filter(x => x.saison === 2028);
/** Objets d'écurie gardés pour 2028 (plus gagnables cette saison : retirés de l'écurie), sauf ceux repris par un succès 2027 */
function objetReserve(slot, id) { const a = g => g && g[0] === slot && g[1] === id; return (RESERVE_2028.some(x => a(x.gain)) || OBJETS_RESERVE.some(a)) && !SUCCES.some(x => a(x.gain) || a(x.bonus)) && !TROPHEES_MONDES.some(t => t.gain.some(a)) && !GANT.gain.some(a) && !GAINS_MILLION.some(a); }
let MEMO_EXCL = { d: null, cle: "", v: null };
let SERIE_DEVIN = {};   // 🔮 série en cours de chaque pilote (remplie par premiersExclusifs)
/** 💎 état d'une Légende encore libre (jamais un montant) : « Ta série : 2/3 », « Encore possible : … » ou « Encore ouverte » */
function etatLegende(id, moi) {
  try {
    if (id === "devin" && moi) { const n = Math.min(2, SERIE_DEVIN[moi] || 0); return "Ta série : " + n + "/3"; }
    if (id === "comeback") { const ys = anneesSaison(), y = ys[ys.length - 1], c = y ? championnat(y) : null, jn = c && c.mois.find(m => m.k === y * 100 + 6);
      if (jn && !c.complete) { const pl = Object.values(jn.places); if (pl.length >= 2) { const mx = Math.max(...pl), l = Object.keys(jn.places).filter(n => jn.places[n] === mx);
        return "Encore possible : " + l.join(" et ") + " seulement (dernier fin juin)"; } } }
  } catch (e) {}
  return "Encore ouverte";
}
/** Pour chaque exclusif : { nom, k, score } du premier (calcul), ou null */
function premiersExclusifs() {
  const mn = Math.floor(Date.now() / 60000);   // ⚡ 16/12/2026 : la mémoire d'abord (même données, même minute), anneesSaison() seulement si besoin
  if (MEMO_EXCL.d === D && MEMO_EXCL.mn === mn && MEMO_EXCL.v) return MEMO_EXCL.v;
  const ys = anneesSaison(), cle = ys.join(",");
  if (MEMO_EXCL.d === D && MEMO_EXCL.cle === cle) { MEMO_EXCL.mn = mn; return MEMO_EXCL.v; }
  const cand = {}; EXCLUSIFS.forEach(x => cand[x.id] = {});
  const note = (id, nom, k, score) => { if (!cand[id][nom]) cand[id][nom] = { nom, k, score }; };
  const rMois = {}, cumMois = {};   // départages : performance du mois, puis cumul de la saison à ce mois
  if (ys.length) {
    const st = {}, titres = {};
    ys.forEach(y => { const cu = {}; championnat(y).mois.forEach(m => m.l.forEach(x => { cu[x.nom] = (cu[x.nom] || 1) * (1 + x.r); (rMois[x.nom] = rMois[x.nom] || {})[m.k] = x.r; (cumMois[x.nom] = cumMois[x.nom] || {})[m.k] = cu[x.nom]; })); });
    const BASE4 = CARTES.map(z => z.id);   // v2 · 🧠 Stratège : les 4 cartes de base (Aspiration, Turbo, Pneus pluie, Pari)
    ys.forEach(y => {
      const c = championnat(y), wins = {}, jeu = {}, posS = {};   // jeu : cartes de base qui ont marqué dans CETTE saison ; posS : 🟢 mois positifs de CETTE saison
      let precPlaces = null;
      c.mois.forEach(m => {
        Object.keys(st).forEach(n => { if (!m.l.some(z => z.nom === n)) { st[n].run = 0; st[n].bat = 0; st[n].pos = 0; st[n].cartes = 0; } });   // v20.44 (arbitre) : un mois d'absence casse les séries (REGLES_PODIUM)
        const ptsMax = nm => Math.max(-Infinity, ...m.l.filter(z => z.nom !== nm).map(z => z.p));   // 🃏 les meilleurs points du mois chez les autres
        m.l.forEach(x => {
          const s = st[x.nom] = st[x.nom] || { run: 0, prod: 1, pic: 1, creux: false, pts: 0, bonus: 0, bat: 0, tete: 0, pos: 0, cartes: 0 };
          if (x.rg === 1) note("premiersang", x.nom, m.k, x.r);
          if (x.bonus) { note("cible", x.nom, m.k, x.r - m.iR); s.bonus++; if (s.bonus >= 5) note("cinqetoiles", x.nom, m.k, s.bonus); }
          if (x.r >= 0.05) note("decollage", x.nom, m.k, x.r);
          if (x.r >= 0.10) note("fusee", x.nom, m.k, x.r);
          s.run = x.rg === 1 ? s.run + 1 : 0; if (s.run >= 3) note("hattrick", x.nom, m.k, x.r);
          if (x.rg === 1) { wins[x.nom] = (wins[x.nom] || 0) + 1; if (wins[x.nom] >= 5) note("grandchelem", x.nom, m.k, x.r); }
          s.bat = m.iR !== null && x.r > m.iR ? s.bat + 1 : 0; if (s.bat >= 6) note("semestre", x.nom, m.k, x.r - m.iR);
          s.prod *= 1 + x.r;
          [["mur10", .10], ["mur25", .25], ["mur50", .50]].forEach(([id, seuil]) => { if (s.prod - 1 >= seuil) note(id, x.nom, m.k, s.prod); });
          if (m.iR !== null && x.r - m.iR >= 0.05) note("massue", x.nom, m.k, x.r - m.iR);
          s.pts += x.p;
          [["vingt", 12], ["cinquante", 30], ["centurion", 60]].forEach(([id, seuil]) => { if (s.pts >= seuil) note(id, x.nom, m.k, s.pts); });
          if (s.prod > s.pic + 1e-12) { if (s.creux) note("phenix", x.nom, m.k, s.prod); s.pic = s.prod; s.creux = false; } else if (s.prod <= s.pic * 0.9) s.creux = true;
          if (m.places[x.nom] === 1) { s.tete++; if (s.tete >= 6) note("maillot", x.nom, m.k, s.pts); }
          if (precPlaces && precPlaces[x.nom] && precPlaces[x.nom] - m.places[x.nom] >= 2) note("remontee", x.nom, m.k, precPlaces[x.nom] - m.places[x.nom]);
          if (x.carte && x.carte.gain > 0 && BASE4.includes(x.carte.id)) { const j = jeu[x.nom] = jeu[x.nom] || []; if (!j.includes(x.carte.id)) j.push(x.carte.id); if (j.length === BASE4.length) note("stratege", x.nom, m.k, x.r); }
          /* 🏅 Théo, 11/12/2026 · les 12 succès Bourse de plus (mêmes mois que les autres : mois définitifs des saisons jouées) */
          s.pos = x.r > 0 ? (s.pos || 0) + 1 : 0; if (s.pos >= 6) note("sansfaute", x.nom, m.k, x.r);   // 🧱 6 mois positifs d'affilée
          if (x.r > 0) { posS[x.nom] = (posS[x.nom] || 0) + 1; if (posS[x.nom] >= 3) note("feuvert", x.nom, m.k, x.r); }   // 🟢 3 mois positifs dans la saison
          if (s.bat >= 3) note("tireur", x.nom, m.k, x.r - m.iR);   // 🎯 l'indice battu 3 mois d'affilée (même compteur que Sang-glacé)
          if (m.iR !== null && m.iR < 0 && x.r > 0) note("bouclier", x.nom, m.k, x.r - m.iR);   // 🛡️ positif un mois où l'indice est négatif
          if (m.iR !== null && m.iR < 0 && x.rg === 1) note("souspluie", x.nom, m.k, x.r);   // 🌧️ vainqueur d'un mois où l'indice est négatif
          if (m.iR !== null && Math.abs(x.r - m.iR) <= 0.001 + 1e-12) note("reflet", x.nom, m.k, -Math.abs(x.r - m.iR));   // 🪞 à 0,1 point de % de l'indice
          if (x.rg === 1 && m.l.length >= 2 && !m.l.some(z => z !== x && z.rg === 1)) {   // 📸 seul vainqueur, moins de 0,1 point d'avance sur le 2e
            const av = x.r - Math.max(...m.l.filter(z => z !== x).map(z => z.r)); if (av > 1e-9 && av < 0.001 - 1e-12) note("photofinish", x.nom, m.k, -av); }
          { const g = ((x.carte && x.carte.gain) || 0) + ((x.carteB && x.carteB.gain) || 0), autres = ptsMax(x.nom);   // 🃏 1er des points du mois grâce aux points de sa carte
            if (g > 0 && m.l.length >= 2 && x.p >= autres && x.p - g < autres) note("poker", x.nom, m.k, g); }
          s.cartes = x.carte || x.carteB ? (s.cartes || 0) + 1 : 0; if (s.cartes >= 6) note("assidu", x.nom, m.k, s.cartes);   // 🎴 une carte posée 6 mois d'affilée (même refusée par un piège)
          if (precPlaces && Object.keys(precPlaces).length >= 3 && precPlaces[x.nom] === Object.keys(precPlaces).length && m.places[x.nom] === 1)
            note("ascenseur", x.nom, m.k, precPlaces[x.nom] - 1);   // 🛗 de dernier à 1er du championnat
        });
        precPlaces = m.places;
      });
      if (c.complete && c.classement[0]) {
        const n = c.classement[0]; titres[n] = (titres[n] || 0) + 1;
        note("champion", n, c.f, c.tot[n].pts);
        // 💎 v22.41 · 🥇 Le Doublé : champion de la Bourse ET des jeux la même saison (champions des jeux figés par le serveur, D.jeuxChampions)
        if ((((D.jeuxChampions || {})[y]) || []).includes(n)) note("double", n, c.f, c.tot[n].pts);
        // 💎 v22.41 · 🔥 Remontada : dernier du championnat à la fin juin (classement après juin, au moins 2 pilotes classés), champion en décembre
        const jn = c.mois.find(m => m.k === y * 100 + 6), pl = jn ? Object.values(jn.places) : [];
        if (pl.length >= 2 && jn.places[n] === Math.max(...pl)) note("comeback", n, c.f, c.tot[n].pts);
        if (titres[n] >= 2) note("doublechampion", n, c.f, c.tot[n].pts);
      }
      // 🏅 Podium permanent : sur le podium du championnat à la fin de CHACUN des 12 mois de la saison (au moins 4 pilotes classés chaque mois)
      if (c.complete && c.mois.length === 12 && c.mois.every(m => Object.keys(m.places).length >= 4))
        c.classement.forEach(n => { if (c.mois.every(m => m.places[n] && m.places[n] <= 3)) note("podiumperm", n, c.f, c.tot[n].pts); });
    });
    // 💎 v22.41 · 🔮 Le Devin : 3 pronostics PARFAITS d'affilée (bon vainqueur, bon sens du S&P 500 « plus de +1 % », pole juste au dixième : ton chiffre = le S&P 500 du mois
    //  arrondi au dixième). Un mois où la pole ne compte pas (règle pas encore ouverte, S&P 500 inconnu) est NEUTRE : il ne compte pas et ne casse pas la série
    //  (Claude, 08/12/2026 : sans pole, un « parfait » ne vaut plus le même exploit). Pas de pronostic, ou absent du mois : la série repart de zéro.
    const dv = {};
    ys.forEach(y => championnat(y).mois.forEach(m => {
      if (estChauffe(y) || !regleActive("prono", m.k) || !regleActive("pole", m.k) || m.iR === null) return;
      const poleJuste = Math.round(m.iR * 1000) / 10;
      D.personnes.forEach(p => { const x = m.l.find(z => z.nom === p.nom), pr = x && x.prono;
        const ok = !!(pr && pr.v && m.l.some(z => z.nom === pr.v && z.rg === 1) && pr.i && (pr.i === "h") === (m.iR > 0.01) && typeof pr.p === "number" && Math.abs(pr.p - poleJuste) < 1e-6);
        dv[p.nom] = ok ? (dv[p.nom] || 0) + 1 : 0;
        if (ok) note("voyant", p.nom, m.k, 1);   // 🔮 Voyant (Théo, 11/12/2026) : UN pronostic parfait, exactement le calcul du Devin
        if (dv[p.nom] >= 3) note("devin", p.nom, m.k, dv[p.nom]); });
    }));
    SERIE_DEVIN = dv;
    const debut = (ys[0] - 1) * 100 + 12, finPf = finGlobale(D, 0);
    D.personnes.forEach(p => {
      let run = 0, prec = null;
      serie(p, 0).filter(z => z.k > debut && z.k <= finPf).forEach(z => {
        const v = z.val && (z.verse || 0) > 0;
        run = v ? (prec !== null && cleMoins(z.k, 1) === prec ? run + 1 : 1) : 0; prec = z.k;
        [["fidele", 3], ["inarretable", 12], ["marathon", 24]].forEach(([id, seuil]) => { if (run >= seuil) note(id, p.nom, z.k, run); });
      });
    });
  }
  const v = {};
  EXCLUSIFS.forEach(x => {
    const val = (o, m) => { const v = (m[o.nom] || {})[o.k]; return v === undefined ? -Infinity : v; };
    const l = Object.values(cand[x.id]).sort((a, b) => a.k - b.k || b.score - a.score || val(b, rMois) - val(a, rMois) || val(b, cumMois) - val(a, cumMois) || a.nom.localeCompare(b.nom));
    // décision du 05/11/2026 : plusieurs le réussissent le même mois → chacun l'obtient
    // refonte des badges : on garde aussi l'ordre de tous les candidats (versions argentées du 2e au 5e, et leur histoire)
    v[x.id] = l.length ? Object.assign({}, l[0], { noms: l.filter(o => o.k === l[0].k).map(o => o.nom), tous: l }) : null;
  });
  MEMO_EXCL = { d: D, cle, v, mn };
  return v;
}
/** Détenteur d'un exclusif : figé dans le Versus s'il a été décroché, sinon le premier selon les relevés */
/** Détenteur(s) d'un exclusif : { noms, nom (« A et B »), k, fige }. Figé = décidé par le serveur (V22) */
function detenteur(id) {
  const fige = !apercuSaison() && D.exclusifs && D.exclusifs[id];
  if (fige) { const noms = fige.noms || [fige.nom]; return { noms, nom: noms.join(" et "), k: fige.mois, fige: true }; }
  const p = premiersExclusifs()[id];
  return p ? { noms: p.noms || [p.nom], nom: (p.noms || [p.nom]).join(" et "), k: p.k, fige: false } : null;
}
function possede(id, nom) { const d = detenteur(id); return !!(d && d.noms.includes(nom)); }
/** Les succès DORÉS d'un pilote (le premier à les réussir) ; la réserve 2028 et le Premier champion (Légende) n'en font pas partie */
function exclusifsDe(nom) { return SUCCES.filter(x => possede(x.id, nom)); }
/** Trophées v2 · un succès : { or: le premier (figé par le serveur ou calculé), autres: [{ nom, k, score }] ceux qui l'ont réussi ensuite, tous: candidats dans l'ordre }.
 *  Même calcul que premiersExclusifs (rien ne change côté serveur) ; tout le monde peut le réussir, sans limite de places. */
function rangsSucces(id) {
  const or = detenteur(id), p = premiersExclusifs()[id], tous = (p && p.tous) || [];
  if (!or) return { or: null, autres: [], tous };
  return { or, autres: tous.filter(o => !or.noms.includes(o.nom)), tous };
}
/** A-t-il réussi ce succès (premier ou non) ? */
function reussi(id, nom) { return possede(id, nom) || rangsSucces(id).autres.some(o => o.nom === nom); }
/** Les succès réussis par un pilote (premier ou non) */
function succesDe(nom) { return SUCCES.filter(x => reussi(x.id, nom)); }
/** … et ceux qu'il a réussis APRÈS le premier (badge du palier, objet commun) */
function succesSuivantDe(nom) { return SUCCES.filter(x => !possede(x.id, nom) && reussi(x.id, nom)); }
/** Ce qui s'est passé (en % ou en points, jamais un montant) : « +11,2 % sur le mois » */
function histoireSecret(id, o) {
  if (!o || o.score === undefined || o.score === null || !isFinite(o.score)) return "";
  const s = o.score, p = v => pct(v, 1), idx = D.marche.indices[iRef()], fin = v => (Math.abs(v) * 100).toFixed(2).replace(".", ",") + "\u00a0pt";   // fin : 🪞 📸 au centième de point
  return ({
    premiersang: () => "première victoire, " + p(s) + " sur le mois", decollage: () => p(s) + " sur le mois", fusee: () => p(s) + " sur le mois",
    remontee: () => "+" + s + " places au championnat en un mois", hattrick: () => "3e victoire d'affilée, " + p(s) + " sur le mois",
    massue: () => pts(s) + " devant le " + idx + " sur le mois", cinqetoiles: () => s + "e mois devant le " + idx, stratege: () => "4e carte de base qui marque, " + p(s) + " sur le mois",
    mur10: () => p(s - 1) + " cumulés depuis le départ", phenix: () => "record de cumul battu après la chute : " + p(s - 1) + " cumulés",
    maillot: () => "6e mois en tête du championnat (" + Math.round(s) + " points)", grandchelem: () => "5e victoire de la saison, " + p(s) + " sur le mois",
    champion: () => "champion de la saison avec " + Math.round(s) + " points",
    double: () => "champion de la Bourse et des jeux avec " + Math.round(s) + " points en Bourse", comeback: () => "dernier fin juin, champion avec " + Math.round(s) + " points",
    devin: () => s + " pronostics parfaits d'affilée",
    // 🏅 les 12 succès de plus (Théo, 11/12/2026) : en % ou en points, jamais un montant
    voyant: () => "pronostic parfait (vainqueur, " + idx + " et pole)", assidu: () => "6e mois d'affilée avec une carte posée",
    feuvert: () => "3e mois positif de la saison, " + p(s) + " sur le mois", bouclier: () => "en positif, " + pts(s) + " devant le " + idx + " en baisse",
    poker: () => "+" + s + " point" + (s > 1 ? "s" : "") + " de carte pour finir 1er des points du mois", tireur: () => "3e mois d'affilée devant le " + idx + ", " + pts(s) + " d'avance",
    souspluie: () => "vainqueur du mois, " + p(s) + " pendant que le " + idx + " baissait", reflet: () => "à " + fin(-s) + " du " + idx + " sur le mois",
    ascenseur: () => "de dernier à 1er du championnat (+" + s + " places)", sansfaute: () => "6e mois positif d'affilée, " + p(s) + " sur le mois",
    photofinish: () => "vainqueur avec " + fin(-s) + " d'avance", podiumperm: () => "12 mois sur 12 sur le podium (" + Math.round(s) + " points)"
  }[id] || (() => ""))();
}
/** La ligne racontée d'un secret pour un pilote : « Mois de feu · mars 2027 · +11,2 % sur le mois » */
function ligneHistoire(x, o) { const h = histoireSecret(x.id, o); return x.nom + " · " + moisLong(o.k) + (h ? " · " + h : ""); }
/* Figer un exclusif dans le Versus : la personne concernée (ou l'admin) le revendique ; le premier enregistré gagne. */
let EXCL_ENVOI = false;
/** V22 : annonce une fois les exclusifs que le serveur vient de t'attribuer */
function annoncerExclusifs() {
  if (typeof f1Apres === "function" && f1Apres(annoncerExclusifs)) return;   // 📬 après la file du 1er
  if (!D || !D.exclusifs || simulation() || apercuSaison() || basesSeules()) return;
  const moi = moiVrai(); if (!moi) return;
  let vus = []; try { vus = JSON.parse(stock.get("versus.exclVus") || "[]"); } catch (e) { vus = []; }
  const nouveaux = SUCCES.filter(x => { const f = D.exclusifs[x.id]; return f && (f.noms || [f.nom]).includes(moi) && !vus.includes(x.id); });   // v2 : seulement les 12 succès de la saison (la réserve 2028 ne se fête pas)
  if (!vus.length && !stock.get("versus.exclVus")) { stock.set("versus.exclVus", JSON.stringify(SUCCES.filter(x => possede(x.id, moi)).map(x => x.id))); return; }   // premier passage : rien à fêter
  if (!nouveaux.length) return;
  stock.set("versus.exclVus", JSON.stringify(vus.concat(nouveaux.map(x => x.id))));
  // V15.9 : une vraie annonce (et plus un simple message de 4 s) : c'est un objet unique, gagné en premier
  const o = document.createElement("div"); o.className = "revel excl-an"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  // Trophées v2 : la cérémonie du succès DORÉ (le premier) : la médaille de son palier, couronnée, avec son histoire
  o.innerHTML = '<div class="rv-c"><span class="tuto-k">🥇 Succès doré · le premier</span>' + nouveaux.map((x, i) => { const r = rangsSucces(x.id), moiO = r.tous.find(z => z.nom === moi), P = PALIERS[x.palier];
    return '<div class="ea-l" style="--i:' + i + '"><div class="sc-grand ea-med p-' + P.id + '">' + svgMedaille(x.palier, true) + '<span class="cc-emo">' + x.ico + '</span></div><b>' + esc(x.ico + " " + x.nom) + '</b><small class="ea-mo">' + esc(P.ico + " " + P.nom + " · gravé à ton nom : " + moi) + "</small>" +
      (moiO ? '<small class="ea-hist">' + esc(ligneHistoire(x, moiO)) + "</small>" : "") + "<small>Tu es le premier : " + esc(libGains([x.gain])) + (x.bonus ? " + l'exclusif " + esc(libGains([x.bonus])) + ", que personne d'autre n'aura" : "") + ". Les suivants gagnent le badge et " + esc(libGains([x.gain])) + ".</small></div>"; }).join("") +
    '<div class="btn-row">' + (btnEquiper(...(nouveaux[0].bonus || nouveaux[0].gain)) || '<button class="btn acc" type="button" data-ea="ecurie">🏎️ Mon écurie</button>') + '<button class="btn ghost" type="button" data-ea="ok">Génial !</button></div></div>';   // v20.70 : « Équiper maintenant » l'exclusif
  document.body.appendChild(o); confettis("damier");
  const t0 = Date.now(), fermer = () => o.remove();
  o.addEventListener("click", e => { if (e.target === o && Date.now() - t0 > 2000) fermer(); });
  o.querySelector('[data-ea="ok"]').addEventListener("click", fermer);
  brancherEquiper(o, fermer);
  const ee = o.querySelector('[data-ea="ecurie"]'); if (ee) ee.addEventListener("click", () => { fermer(); jxChoisir("bourse"); ETAT.podium = "ecurie"; garder(); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees"); });
}
async function revendiquerExclusifs() {
  return;   // V22 : c'est le serveur qui calcule et fige les exclusifs (anti-triche) ; l'appli ne revendique plus rien
  if (EXCL_ENVOI || !saisonOuverte() || SOURCE !== "api" || !D) return;
  const moi = estAdmin() ? null : SESSION && SESSION.nom;
  const aFiger = EXCLUSIFS.filter(x => { const p = premiersExclusifs()[x.id]; return p && !(D.exclusifs && D.exclusifs[x.id]) && (estAdmin() || p.nom === moi); });
  if (!aFiger.length) return;
  EXCL_ENVOI = true;
  try {
    for (const x of aFiger) {
      const p = premiersExclusifs()[x.id];
      const rep = await posterAdmin({ action: "exclusif", id: x.id, personne: p.nom, mois: p.k });
      if (!rep.ok) break;
      D.exclusifs = rep.exclusifs || D.exclusifs;
      const d = D.exclusifs && D.exclusifs[x.id];
      if (d && d.nom === (moi || ETAT.moi) && d.nouveau !== false) { toast(x.ico + " Exclusif décroché : " + ITEMS[x.gain[0]][x.gain[1]] + " (" + x.nom + ")"); confettis("damier"); }
    }
    stock.set(CLES.cache, JSON.stringify(D));
  } finally { EXCL_ENVOI = false; }
}

/* ---------- « Maillot jaune » : le leader du championnat en cours porte le liseré or, qui change de casque quand il perd la tête ---------- */
function leaderSaison() {
  const ys = anneesSaison(); if (!ys.length) return null;
  const c = championnat(ys[ys.length - 1]);
  return c.mois.length ? c.classement[0] : null;
}
function moisEnTete(nom, y) { return championnat(y).mois.filter(m => m.places[nom] === 1).length; }
/* ---------- 🧝 « Lutin impatient » (v21.61, Théo 02/12) : offert à TOUS les pilotes, en excuse pour le nouveau départ des jeux de Noël ----------
   Gagné dès que l'appli reçoit du serveur la remise à zéro de l'Avent (V121, « repart ») : noté pour toujours sur l'appareil (versus.lutin).
   SEULE exception au tour de chauffe : visible dès décembre à côté du nom (ligne du Classement, en-tête de la vitrine), sans les autres badges
   ni l'onglet Badges ; dès janvier, il rejoint les badges possédés (épinglable). Jamais noté en simulation ni en aperçu admin. */
const LUTIN = { id: "lutin", nom: "Lutin impatient", get ico() { return lutinSvg(); }, txt: "🎄", t: "🎄 Lutin impatient : offert à tous les pilotes le 2 décembre 2026, pour le nouveau départ des jeux de Noël (même parcours pour tout le monde). Merci de votre patience !" };
/** 🧝 « impatient » : au toucher, il tape du pied (0,6 s, une fois ; rien avec « réduire les animations ») et la bulle change à chaque fois
 *  (la première = l'explication complète). Au repos : aucune animation (batterie). */
const LUTIN_PHRASES = ["Lutin impatient : « Alors, ce serveur, il arrive ? »", "Lutin impatient : « J'attends depuis le 2 décembre, moi ! »", "Lutin impatient : « Encore un peu de patience… ou pas. »", "🎄 Offert à tous pour le nouveau départ des jeux de Noël", "Lutin impatient : « Tap tap tap… c'est long, la patience ! »"];   // texte pur (la bulle) : pas d'émoji 🧝
let LUTIN_N = 0;
document.addEventListener("click", ev => {   // phase de capture : le texte est changé AVANT que la bulle (toast / vitrine) ne le lise
  const b = ev.target && ev.target.closest && ev.target.closest(".bdg.lutin"); if (!b) return;
  b.dataset.bdg = LUTIN_N === 0 ? LUTIN.t : LUTIN_PHRASES[(LUTIN_N - 1) % LUTIN_PHRASES.length]; LUTIN_N++;
  if (!reduit) { b.classList.remove("tape"); void b.offsetWidth; b.classList.add("tape"); clearTimeout(b._tape); b._tape = setTimeout(() => b.classList.remove("tape"), 700); }
}, true);
function lutinOffert() { try { return Number(stock.get("versus.lutin")) > 0; } catch (e) { return false; } }
function aLutin(nom) { try { return lutinOffert() && !!D && Array.isArray(D.personnes) && D.personnes.some(p => p.nom === nom); } catch (e) { return false; } }
function badgeLutin() { return { id: LUTIN.id, ico: LUTIN.ico, txt: LUTIN.txt, nom: LUTIN.nom, niv: 1, html: '<span class="bdg lutin" aria-label="Lutin impatient" data-bdg="' + esc(LUTIN.t) + '">' + LUTIN.ico + "</span>" }; }   // ico = le dessin (HTML) ; txt = pour les textes purs
/** sur la ligne du Classement quand les autres badges sont cachés (tour de chauffe, rideau de la course) : le Lutin seul */
/** le choix de badges qui compte : pendant le tour de chauffe, une ancienne liste sans aucun badge de décembre (ex. ["gant"]) = choix automatique ; seul [] enregistré = « aucun badge » */
/* 🏅🎮 v23.78 (Théo, 15/12, 21 h 30 : « même logique Bourse / Jeux pour tous les cosmétiques ») · chaque badge a sa famille, comme les plaques :
   🎮 Jeux = ce qui vient des jeux (🧝 Lutin impatient, offert pour les jeux de Noël ; 🎫 Ticket d'or de la Chocolaterie) ; 🏁 Bourse = tout le reste
   (succès, titres, Gant, champion). Les badges Bourse vont au Classement de la Bourse (champ « badges »), les badges Jeux dans les classements des jeux
   (champ « badgesj », serveur : mêmes contrôles). Un nouveau badge des jeux ? L'ajouter ici ET dans VS_BADGES_JEUX (versus/API.js). */
const BADGES_JEUX = ["lutin", "ticket"];
function familleBadge(id) { return BADGES_JEUX.indexOf(id) >= 0 ? "jeux" : "bourse"; }
/** le champ de l'écurie d'une famille de badges */
function champBadges(fam) { return fam === "jeux" ? "badgesj" : "badges"; }
function choixBadgesDe(nom, e, fam) { const f = fam === "jeux" ? "jeux" : "bourse"; let c = null; try { c = (e || equipDe(nom))[champBadges(f)]; } catch (er) { return null; }
  if (!Array.isArray(c)) return null; if (!c.length) return c;
  const cf = c.filter(id => familleBadge(id) === f); if (!cf.length) return null;   // une liste sans aucun badge de la famille (ancienne liste mélangée) = l'appli choisit
  if (!basesSeules()) return cf; const d = cf.filter(id => id === LUTIN.id); return d.length ? d : null; }
/** v21.69 (Théo) · les badges qu'on peut épingler : pendant le tour de chauffe, seulement ceux vraiment possédés de décembre (le Lutin) ; rien de 2027 ne fuit */
function badgesChoix(nom, fam) { const l = basesSeules() ? (aLutin(nom) ? [badgeLutin()] : []) : badgesPossedes(nom); return fam ? l.filter(b => familleBadge(b.id) === fam) : l; }   // 🏅🎮 v23.78 : fam = « bourse » ou « jeux » (rien = tous)
/** la remise à zéro est arrivée du serveur : le Lutin est distribué (une fois pour toutes), annoncé, et la vue se redessine */
function distribuerLutin(rp) {
  try { rp = Number(rp); if (!(rp > 0) || simulation() || (typeof aventApercu === "function" && aventApercu()) || lutinOffert()) return;
    stock.set("versus.lutin", String(rp));
    if (D && document.readyState !== "loading") setTimeout(() => { try { const v = vueActive(); if ((v === "classement" || v === "fiche") && !document.querySelector(".av-ov")) rendreVue(v); else annoncerLutin(); } catch (e) { } }, 0);
  } catch (e) { /* jamais bloquant */ }
}
/** une seule fois par appareil, à la première apparition : la fenêtre d'annonce (même fenêtre que les succès dorés, « revel excl-an »).
 *  Jamais en simulation ni en aperçu admin ; attend qu'aucune autre fenêtre ne soit ouverte (calendrier, cérémonie, règles). Le bouton retour la ferme (fermerFenetreOuverte). */
function annoncerLutin() {
  try { if (typeof f1Apres === "function" && f1Apres(annoncerLutin)) return;   // 📬 après la file du 1er
    if (!lutinOffert() || simulation() || apercuSaison() || (typeof aventApercu === "function" && aventApercu()) || stock.get("versus.lutinVu")) return;
    if (document.querySelector(".revel, .regles, .nvs, .av-ov, .av-case, .af3d") || (typeof BA_OUVERTE !== "undefined" && BA_OUVERTE)) return;   // une autre fenêtre : ce sera au prochain affichage du Classement
    stock.set("versus.lutinVu", "1");
    const o = document.createElement("div"); o.className = "revel excl-an lutin-an"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Nouveau départ des jeux de Noël");
    o.innerHTML = '<div class="rv-c"><span class="tuto-k">🔧 Nouveau départ des jeux de Noël</span>' +
      '<p class="lt-txt">Les scores et les essais des jeux de Noël repartent à zéro, avec le même parcours pour tout le monde. Merci pour votre patience !</p>' +
      '<div class="ea-l" style="--i:0"><span class="ea-ico lt-grand" aria-hidden="true">' + lutinSvg("grand") + "</span><b>" + esc(LUTIN.nom) + "</b><small>Offert à tous les pilotes</small></div>" +
      '<p class="lt-txt">Il est maintenant à côté de ton nom, et de celui de chaque pilote, dans le Classement.</p>' +
      '<div class="btn-row"><button class="btn acc" type="button" data-lt="voir">' + lutinSvg("bouton") + ' Voir mon badge</button><button class="btn ghost" type="button" data-lt="ok" aria-label="Fermer">Fermer</button></div></div>';
    document.body.appendChild(o);
    const fermer = () => o.remove();
    o.querySelector('[data-lt="ok"]').addEventListener("click", fermer);
    o.querySelector('[data-lt="voir"]').addEventListener("click", () => { fermer(); voirLutin(); });
  } catch (e) { /* jamais bloquant */ }
}
/** « Voir mon badge » : le Classement, et la ligne du pilote brille quelques secondes */
function voirLutin() {
  try { const moi = moiPilote(); if (vueActive() !== "classement") allerA("classement");
    setTimeout(() => { const l = [...document.querySelectorAll("#v-classement .pos[data-nom]")].find(x => x.dataset.nom === moi); if (!l) return;
      l.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); l.classList.add("lutin-vu"); setTimeout(() => l.classList.remove("lutin-vu"), 3600); }, 250); } catch (e) { /* rien */ }
}
/* ---------- ✨ L'ANNONCE D'UNE LÉGENDE (Théo, 08/12/2026 : « le jour où on décroche une Légende, il faut que quelqu'un s'affiche… c'est rare ») ----------
   À l'ouverture de l'appli, une fois par Légende et par appareil (versus.legVues, stockage local protégé), chaque joueur voit qui vient de décrocher
   une Légende : icône, nom, condition en une ligne, ce qu'elle rapporte. Si c'est lui : « C'est toi ! », plus festif (sa plaque, confettis, « Équiper »).
   Seulement une Légende GAGNÉE ET FIGÉE par le serveur (jeux : JXS.r.legendes, jamais reforgeeProv ; Bourse : D.exclusifs) ; jamais en simulation,
   en aperçu de saison, ni dans l'exemple inventé. Plusieurs à la fois : UNE seule fenêtre qui les liste. Une Légende figée depuis plus de 45 jours
   (date connue) n'est plus annoncée (nouvel appareil : pas de rafale du passé). Attend la file du 1er (f1Apres) et qu'aucune autre fenêtre ne soit ouverte.
   « Réduire les animations » : pas de confettis ni d'apparition animée (CSS). Aperçu admin : Réglages › Aperçus › ✨ Annonce d'une Légende (exemple inventé).
   Test : outils-tests/tannonce-legende.js */
const LEG_COURT = { chelem: "1er du grand jeu et du petit jeu le même mois, 3 fois en 2027", detective: "le plus de bonnes réponses aux enquêtes de 2027",
  explorateur: "le moins de temps pour les 12 fouilles et le coffre de la Coupe", perfection: "le meilleur total sur les grands jeux de 2027",
  reforgee: "le plus rapide à ouvrir le coffre de la Coupe", double: "champion de la Bourse et des jeux la même saison",
  comeback: "dernier fin juin, puis champion en fin de saison", devin: "le premier à faire 3 pronostics parfaits d'affilée" };
const LEG_ANN_JOURS = 45;
/** les Légendes figées (jeux + Bourse) : [{ id, ico, nom, court, gains, noms, j (aaaammjj, si connu) }] */
function legendesFigees() {
  const l = [];
  try { if (!D || simulation() || apercuSaison()) return l;
    LEGENDES_JEUX.forEach(x => { const v = legendeJeux(x.id); if (v) l.push({ id: "jx." + x.id, ico: x.ico, nom: x.nom, court: LEG_COURT[x.id] || x.def, gains: x.gains, noms: v.noms.slice(), j: Number(v.date) || 0 }); });
    if (D.exclusifs) LEGENDES_BOURSE.forEach(x => { const f = D.exclusifs[x.id]; if (!f) return; const k = Number(f.mois) || 0;
      l.push({ id: "ex." + x.id, ico: x.ico, nom: x.nom, court: LEG_COURT[x.id] || x.def, gains: gainsSecret(x), noms: f.noms || [f.nom], j: k ? k * 100 + 28 : 0 }); });
  } catch (e) { return []; }
  return l;
}
function legVues() { try { const v = JSON.parse(stock.get("versus.legVues") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function legRecente(x) { if (!x.j) return true; try { const a = aujNum(), d = n => new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100).getTime(); return (d(a) - d(x.j)) / 864e5 <= LEG_ANN_JOURS; } catch (e) { return true; } }
let LEG_ANN_ESSAIS = 0;
/* ✅ ouvert à tous (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne s'affiche qu'à la bonne date »). Pas de date : l'annonce ne part que le jour où une Légende est
   RÉELLEMENT figée par le serveur (legendesFigees : jamais une provisoire, jamais un exemple inventé, jamais en simulation), une fois par appareil. */
let LEG_ANN_JOUEURS = true;   // let : ouvrable par la « vue joueur, verrous ouverts » de l'admin (js/1-base.js)
/** à l'ouverture (après les données et le classement des jeux) : les Légendes pas encore annoncées sur cet appareil */
function annoncerLegendes() {
  try { if (typeof f1Apres === "function" && f1Apres(annoncerLegendes)) return;   // 📬 après la file du 1er
    if (!D || simulation() || apercuSaison() || (typeof basesSeules === "function" && basesSeules())) return;
    if (!LEG_ANN_JOUEURS && !window.LEG_ANN_TEST && !(typeof vraiAdmin === "function" && vraiAdmin())) return;   // LEG_ANN_TEST : seulement les tests
    const vus = legVues(), nouv = legendesFigees().filter(x => !vus.includes(x.id) && x.noms.length);
    if (!nouv.length) return;
    if (document.querySelector(".revel, .regles, .nvs, .av-ov, .av-case, .af3d, .sem-ov, .mj-ov, .tuto") || (typeof BA_OUVERTE !== "undefined" && BA_OUVERTE)) {   // une autre fenêtre : on réessaie un peu plus tard
      if (LEG_ANN_ESSAIS++ < 20) setTimeout(annoncerLegendes, 4000); return; }
    stock.set("versus.legVues", JSON.stringify(vus.concat(nouv.map(x => x.id))));
    const aMontrer = nouv.filter(legRecente); if (!aMontrer.length) return;   // trop anciennes : notées vues, sans fenêtre
    ouvrirAnnonceLegendes(aMontrer, moiVrai() || "");
  } catch (e) { /* jamais bloquant */ }
}
/** la fenêtre (vraie ou aperçu) ; o.apercu : exemple inventé, rien n'est noté */
function ouvrirAnnonceLegendes(l, moi, o) {
  o = o || {};
  document.querySelectorAll(".leg-an").forEach(x => x.remove());
  const aMoi = l.filter(x => x.noms.includes(moi)), toi = aMoi.length > 0, n = l.length;
  const qui = x => x.noms.includes(moi) ? (x.noms.length > 1 ? "Toi et " + x.noms.filter(y => y !== moi).join(" et ") + " décrochez" : "Tu décroches") : x.noms.join(" et ") + (x.noms.length > 1 ? " décrochent" : " décroche");
  const gain = x => o.apercu ? "Plaque « Exemple » + Traînée « Exemple »" : libGains(x.gains);
  const ov = document.createElement("div"); ov.className = "revel excl-an leg-an" + (toi ? " leg-toi" : ""); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", n > 1 ? "Nouvelles Légendes" : "Nouvelle Légende");
  ov.innerHTML = '<div class="rv-c">' + (o.apercu ? '<small class="leg-ap">👁️ Aperçu admin · exemple inventé, rien n\'est noté</small>' : "") +
    '<span class="tuto-k">💎 ' + (n > 1 ? n + " Légendes décrochées" : "Une Légende décrochée") + "</span>" +
    (toi ? '<p class="leg-hourra">🎉 C\'est toi !</p>' : "") +
    l.map((x, i) => { const m = x.noms.includes(moi);
      return '<div class="ea-l leg-l' + (m ? " a-moi" : "") + '" style="--i:' + i + '"><span class="ea-ico" aria-hidden="true">' + x.ico + "</span>" +
        '<span class="leg-qui">🏆 ' + esc(qui(x)) + " la Légende</span><b>" + esc(x.ico + " " + x.nom) + "</b><small>" + esc(x.court) + "</small>" +
        (m && !o.apercu && typeof htmlGainLegende === "function" ? '<span class="leg-gv">' + htmlGainLegende(x.gains, true, moi) + "</span>" : "") +
        '<small class="leg-gain">🎁 ' + esc(gain(x)) + "</small></div>"; }).join("") +
    '<p class="lt-txt">' + (toi ? "Un seul gagnant au monde, pour toujours : " + "ces objets sont à toi, personne d'autre ne les aura." : "Un seul gagnant au monde, pour toujours. C'est rare : bravo !") + "</p>" +
    '<div class="btn-row">' + (toi && !o.apercu && typeof btnEquiper === "function" ? btnEquiper(...aMoi[0].gains[0]) : "") +
      (o.apercu ? '<button class="btn acc" type="button" data-lga="autre">' + (toi ? "Voir la version d'un autre pilote" : "Voir la version « C'est toi ! »") + "</button>" : '<button class="btn acc" type="button" data-lga="voir">💎 Voir les Légendes</button>') +
      '<button class="btn ghost" type="button" data-lga="ok">' + (toi ? "Génial !" : "Bravo !") + "</button></div></div>";
  hoteFenetre().appendChild(ov);
  const t0 = Date.now(), fermer = () => ov.remove();
  ov.addEventListener("click", e => { if (e.target === ov && Date.now() - t0 > 1500) fermer(); });
  ov.addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  ov.querySelector('[data-lga="ok"]').addEventListener("click", fermer);
  if (typeof brancherEquiper === "function") brancherEquiper(ov, fermer);
  const v = ov.querySelector('[data-lga="voir"]'); if (v) v.addEventListener("click", () => { fermer(); voirLegendes(l.some(x => x.id.indexOf("jx.") === 0)); });
  const a = ov.querySelector('[data-lga="autre"]'); if (a) a.addEventListener("click", () => { fermer(); apercuAnnonceLegende(!toi); });
  ov.querySelector('[data-lga="ok"]').focus();
  if (toi) { try { confettis("trophees"); } catch (e) { } }   // confettis : rien avec « réduire les animations » (ANIM)
}
/** « 💎 Voir les Légendes » : 🎮 Jeux › 🎖️ Butin › 💎 Légendes (jeux) ou la vitrine des Légendes (Bourse) */
function voirLegendes(jeux) {
  try { if (jeux) { stock.set("versus.podMode", "jeux"); stock.set("versus.jxOnglet", "objets"); if (typeof JX_OBJ !== "undefined") JX_OBJ.sous = "legendes"; }
    if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees();
    setTimeout(() => { const s = document.getElementById(jeux ? "vit-legendes-jeux" : "vit-legendes"); if (s) s.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }, 400); } catch (e) { /* rien */ }
}
/** 🎖️ (Théo, 09/12/2026) « Voir dans 🎖️ Butin » : 🎮 Jeux › 🎖️ Butin › le sous-onglet demandé (coupe, mondes, objets, legendes) */
function voirButin(sous) {
  try { stock.set("versus.podMode", "jeux"); stock.set("versus.jxOnglet", "objets"); if (typeof JX_OBJ !== "undefined" && sous) JX_OBJ.sous = sous;
    if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees();
    setTimeout(() => { const s = document.querySelector(".jx-butin-tabs") || document.querySelector('[data-jxb="obj-b"]'); if (s) s.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }, 400); } catch (e) { /* rien */ }
}
/** 🛠️ aperçu admin : un exemple inventé (Kévin… ou toi), rien n'est noté ni envoyé */
function apercuAnnonceLegende(toi) {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return;
  const moi = moiVrai() || "Théo", autre = ((D && D.personnes) || []).map(p => p.nom).find(x => x !== moi) || "Pilote A";
  ouvrirAnnonceLegendes([{ id: "ex.apercu", ico: "🎩", nom: "Grand Chelem", court: LEG_COURT.chelem, gains: [], noms: [toi ? moi : autre], j: 0 }], moi, { apercu: true });
}
/** 🎅 les récompenses du Roi de Noël 2026 (couronne de houx d'or, livrée, plaque), dessinées sur un pilote comme l'aperçu du calendrier (htmlRoiFlou) :
 *  FLOUES tant qu'il n'y a pas de roi, nettes une fois couronné. 2D seulement (la voiture dessinée, jamais la photo 3D). */
function htmlGainsRoiNoel(nom, pris) {
  let h = "";
  try { const n = nom || (D.personnes[0] || {}).nom || "", e = Object.assign({}, n ? equipDe(n) : {}, { finition: "houx", livree: "roinoel", plaque: "roinoel26", trainee: "", vignette: true });
    const bout = (x, lib, c) => '<span class="av-rf-o' + (c ? " " + c : "") + '"><span class="av-rf-i" aria-hidden="true">' + x + "</span><small>" + lib + "</small></span>";
    h = bout(avatar(n, e), "la couronne de houx d'or") + bout(svgVoiture({ nom: n, e }), "la livrée", "av-rf-v") + bout(plaqueEmail("roinoel26", { deux: true, max: 8 }) || '<span class="plaque grande">🎅</span>', "la plaque"); }
  catch (er) { return ""; }
  return '<div class="av-rf-l fa-ag' + (pris ? " net" : "") + '"' + (pris ? "" : ' title="Aperçu flou : il se dévoile au roi de Noël"') + ">" + h + "</div>";
}
/* ---------- 👑 LE ROI DES FAILLES 2027 : ses récompenses en aperçu, et l'annonce (une seule fois) ---------- */
/** la couronne fracturée sur la tête du pilote, la livrée, la plaque : FLOUES tant qu'il n'est pas couronné (CSS statique, rien d'animé dessous), nettes chez le roi */
function htmlGainsRoiFa(nom, pris) {
  let h = "";
  try { const n = nom || (D.personnes[0] || {}).nom || "", e = n ? equipDe(n) : {};
    const bout = (x, lib, c) => '<span class="av-rf-o' + (c ? " " + c : "") + '"><span class="av-rf-i" aria-hidden="true">' + x + "</span><small>" + lib + "</small></span>";
    h = bout(avatar(n, Object.assign({}, e, { pilote: "tete", acc: FA_ROI_ACC, vignette: true })), "la couronne fracturée") +
      bout(svgVoiture({ nom: n, e: Object.assign({}, e, { livree: "roifailles", trainee: "" }) }), "la livrée", "av-rf-v") +
      bout(plaqueEmail("roifailles27", { deux: true, max: 8 }) || '<span class="plaque grande">👑</span>', "la plaque"); }
  catch (er) { return ""; }
  return '<div class="av-rf-l fa-ag' + (pris ? " net" : "") + '"' + (pris ? "" : ' title="Aperçu flou : il se dévoile au Roi des Failles"') + ">" + h + "</div>";
}
const FA_ROI_ANN = "versus.faRoiAnn";
let FA_ROI_ANN_ESSAIS = 0;
/** à l'ouverture (classement des jeux ou état des Failles reçus) : « 👑 Le Roi des Failles 2027 est … », une seule fois par appareil, après la file du 1er
 *  et sans jamais passer devant une autre fenêtre (Awards, vote de Noël, calendrier…) : on réessaie toutes les 3 s */
function annoncerRoiFailles() {
  try { if (typeof f1Apres === "function" && f1Apres(annoncerRoiFailles)) return;   // 📬 après la file du 1er
    if (!D || simulation() || apercuSaison() || !faRoiOuvert()) return;
    const g = faInfo().gagnants; if (!g || !g.roi) return;
    const k = String(g.annee || 2027); if (stock.get(FA_ROI_ANN) === k) return;
    if (document.querySelector(".revel, .tuto, .regles, .nvs, .av-ov, .av-case, .fa-ov, .fa-case, .sem-ov, .mj-ov, .vn-ov, .aw-ov, .enq-ov, .af3d, .ba, .ere-voile, .gp-plein") || (typeof BA_OUVERTE !== "undefined" && BA_OUVERTE)) {
      if (FA_ROI_ANN_ESSAIS++ < 60) setTimeout(annoncerRoiFailles, 3000); return; }
    stock.set(FA_ROI_ANN, k);
    if (aujNum() > 20280131) return;   // trop ancienne : notée vue, sans fenêtre
    ouvrirAnnonceRoiFailles(g, moiVrai() || "");
  } catch (e) { /* jamais bloquant */ }
}
/** la fenêtre (vraie ou aperçu) ; o.apercu : exemple, rien n'est noté */
function ouvrirAnnonceRoiFailles(g, moi, o) {
  o = o || {};
  document.querySelectorAll(".fa-roi-an").forEach(x => x.remove());
  const roi = g.roi, toi = roi === moi, et = g.etoiles || {}, l = Object.keys(et).sort((a, b) => et[b] - et[a]);
  let portrait = ""; try { portrait = avatar(roi, Object.assign({}, equipDe(roi), { pilote: "tete", acc: FA_ROI_ACC })); } catch (e) { portrait = ""; }
  const ov = document.createElement("div"); ov.className = "revel excl-an fa-roi-an" + (toi ? " leg-toi" : ""); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Le Roi des Failles 2027");
  ov.innerHTML = '<div class="rv-c">' + (o.apercu ? '<small class="leg-ap">👁️ Aperçu admin · exemple, rien n\'est noté</small>' : "") +
    '<span class="tuto-k">🌀 La guerre des Failles · Avent 2027</span>' + (toi ? '<p class="leg-hourra">🎉 C\'est toi !</p>' : "") +
    '<div class="fra-p" aria-hidden="true">' + portrait + "</div>" +
    '<h3 class="fra-t">👑 Le Roi des Failles 2027 est <b style="--c:' + couleur(roi) + '">' + esc(roi) + "</b></h3>" +
    '<p class="fra-s">Le plus de points aux jeux de la guerre des Failles (5·3·2·1 par jeu, plus les bonus des événements), au 24 décembre à 23 h 59. Une course à part : elle ne compte pas au classement 🎮 des jeux.</p>' +
    htmlGainsRoiFa(roi, toi) +
    '<small class="leg-gain">🎁 Pour toujours : la couronne fracturée (un seul roi au monde), la plaque et la livrée « Roi des Failles ».</small>' +
    (l.length ? '<p class="fra-et">⭐ Étoiles des Failles (jeux gagnés) : ' + l.map(n => "<b>" + esc(n) + "</b> ×" + et[n]).join(" · ") + "</p>" : "") +
    '<div class="btn-row">' + (toi && !o.apercu && typeof btnEquiper === "function" ? btnEquiper("plaque", "roifailles27") : "") +
      (o.apercu ? '<button class="btn acc" type="button" data-fra="autre">' + (toi ? "Voir la version d'un autre pilote" : "Voir la version « C'est toi ! »") + "</button>" : "") +
      '<button class="btn ghost" type="button" data-fra="ok">' + (toi ? "Génial !" : "Bravo !") + "</button></div></div>";
  hoteFenetre().appendChild(ov);
  const t0 = Date.now(), fermer = () => ov.remove();
  ov.addEventListener("click", e => { if (e.target === ov && Date.now() - t0 > 1500) fermer(); });
  ov.addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  ov.querySelector('[data-fra="ok"]').addEventListener("click", fermer);
  if (typeof brancherEquiper === "function") brancherEquiper(ov, fermer);
  const a = ov.querySelector('[data-fra="autre"]'); if (a) a.addEventListener("click", () => { fermer(); apercuAnnonceRoiFailles(!toi); });
  if (toi) { try { confettis("trophees"); } catch (e) { } }
}
/** 🛠️ aperçu admin : un exemple (un autre pilote ou toi), rien n'est noté ni envoyé */
function apercuAnnonceRoiFailles(toi) {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return;
  const moi = moiVrai() || "Théo", autre = ((D && D.personnes) || []).map(p => p.nom).find(x => x !== moi) || "Pilote A", roi = toi ? moi : autre;
  ouvrirAnnonceRoiFailles({ roi, etoiles: { [roi]: 3, [toi ? autre : moi]: 1 }, annee: 2027 }, moi, { apercu: true });
}
/** Petits badges à côté du nom (classement) : leader, titres de champion, exclusifs */
/** V16.3 · badges possédés (titres de saison puis exclusifs, du plus prestigieux au moins) : [{ id, ico, nom, html }] */
function badgesPossedes(nom) {
  if (!saisonVisible()) return [];
  const l = [], titres = anneesSaison().filter(y => { const c = championnat(y); return c.complete && c.classement[0] === nom; }).length;
  if (titres) l.push({ id: "titre", ico: "🏆", nom: titres > 1 ? titres + " titres de champion" : "Champion de saison", html: '<span class="bdg" data-bdg="🏆 ' + esc(nom) + " a remporté " + titres + (titres > 1 ? " saisons" : " saison") + ' du championnat.">🏆' + (titres > 1 ? "×" + titres : "") + "</span>" });
  if (!saisonJouee()) return l;   // refonte : secrets, Gant et titres seulement en saison (pas pendant le tour de chauffe)
  const idx = D.marche.indices[iRef()];
  // les titres qu'il détient en ce moment (on se les vole chaque mois)
  const C = etatTitres(anneesSaison().slice(-1)[0]);
  TITRES.forEach(c => { const o = C[c.id]; if (detientTitre(o, nom)) l.push({ id: "t-" + c.id, ico: c.ico, nom: c.nom, niv: 4, html: '<span class="bdg ex titre t-' + c.id + '" data-bdg="' + esc(c.ico + " " + c.nom + " : titre détenu par " + nom + " depuis " + moisLong(o.depuis) + " (" + c.court + "). Il se vole chaque mois.") + '">' + c.ico + "</span>" }); });
  { const tk = gagnantsTicket().find(g => g.nom === nom); if (tk) l.push({ id: "ticket", ico: "🎫", nom: "Ticket d'or", niv: 4, html: '<span class="bdg ex n4 ticket" data-bdg="' + esc("🎫 Ticket d'or : " + nom + " l'a trouvé dans sa tablette de la Chocolaterie (un seul dans toute l'année).") + '">🎫</span>' }); }
  { const r = rangMillion(nom); if (GAINS_MILLION_RANG[r]) l.push({ id: "million" + r, ico: "💰", nom: r + "e millionnaire", niv: 3, html: '<span class="bdg ex n3 bdg-million" data-bdg="' + esc("💰 " + r + "e millionnaire : " + nom + " est le " + r + "e du groupe à passer le million de patrimoine financier. Souvenir pour toujours.") + '">💰</span>' }); }   // 💰 2e à 5e millionnaire
  { const g = gantDe(nom); if (g.n === 6) l.push({ id: "gant", ico: "🧤", nom: "Gant de l'infini" + (g.premier ? " · 1er" : ""), niv: 4, html: '<span class="bdg ex n4' + (g.premier ? " bdg-gant1" : "") + '" data-bdg="' + esc("🧤 Gant de l'infini : " + nom + " a allumé les 6 pierres (en " + moisLong(g.fini) + ")" + (g.premier ? ", le 1er du groupe à le finir" : "") + ". Gardé pour toujours.") + '">🧤</span>' }); }
  if (possede(CHAMPION_EX.id, nom)) l.push({ id: CHAMPION_EX.id, ico: CHAMPION_EX.ico, nom: CHAMPION_EX.nom, niv: 4, html: '<span class="bdg ex n4 or" data-bdg="' + esc("💎 🌿 Premier champion · Légende : " + nom + " a remporté la première saison. Il garde " + libGains(gainsSecret(CHAMPION_EX)) + ", en un seul exemplaire.") + '">' + CHAMPION_EX.ico + "</span>" });
  // Trophées v2 : succès DORÉS (le premier) puis succès réussis ensuite (badge à la couleur du palier)
  exclusifsDe(nom).sort((a, b) => b.palier - a.palier).forEach(x => l.push({ id: x.id, ico: x.ico, nom: x.nom, niv: x.palier, html: '<span class="bdg ex n' + x.palier + ' or" data-bdg="' + esc("🥇 " + x.ico + " " + x.nom + " · succès doré : " + nom + " a été le premier à " + defSucces(x).replace("l'indice", "le " + idx) + (x.bonus ? ". Il garde l'exclusif " + libGains([x.bonus]) + ", en un seul exemplaire." : ". Il garde la version dorée, son nom gravé.")) + '">' + x.ico + "</span>" }));
  succesSuivantDe(nom).sort((a, b) => b.palier - a.palier).forEach(x => l.push({ id: "a-" + x.id, ico: x.ico, nom: x.nom, niv: 0, html: '<span class="bdg ex sc-b p-' + PALIERS[x.palier].id + '" data-bdg="' + esc(PALIERS[x.palier].ico + " " + x.ico + " " + x.nom + " · succès " + PALIERS[x.palier].nom.toLowerCase() + " : " + nom + " l'a réussi (" + defSucces(x).replace("l'indice", "le " + idx) + ").") + '">' + x.ico + "</span>" }));
  if (aLutin(nom)) l.push(badgeLutin());   // 🧝 v21.61 : offert à tous (le moins prestigieux, en dernier)
  return l;
}
/** Les badges affichés : ceux épinglés dans l'Écurie (3 au plus ; [] = aucun badge, gardé), sinon (null) les 3 plus prestigieux */
function badgesAffiches(nom, e, fam) {   // 🏅🎮 v23.78 : fam = « jeux » pour les badges des jeux ; sinon ceux de la Bourse
  const f = fam === "jeux" ? "jeux" : "bourse", tous = badgesChoix(nom, f), choix = choixBadgesDe(nom, e, f);   // 🧝 v21.61 : pendant le tour de chauffe, le Lutin seul (v21.69 : s'il est épinglé)
  if (!Array.isArray(choix)) return tous.slice(0, 3);
  return choix.map(id => tous.find(b => b.id === id)).filter(Boolean).slice(0, 3);
}
/** Sur la ligne du Classement : 🟡 en tête (automatique, hors quota), puis 3 badges au plus, puis « +N » */
function badgesNom(nom, e) {
  if (!saisonVisible()) return "";
  let h = "";
  if (leaderSaison() === nom) h += '<span class="bdg jaune" data-bdg="🟡 ' + esc(nom) + ' est en tête du championnat de la saison : il porte le liseré or sur son casque, jusqu\'à ce qu\'un autre le dépasse.">🟡</span>';
  const tous = badgesPossedes(nom).filter(b => familleBadge(b.id) === "bourse"), vus = badgesAffiches(nom, e), autres = aucunBadge(nom, e) ? [] : tous.filter(b => !vus.some(x => x.id === b.id));   // v21.69 : « aucun badge » = pas de « +N » non plus
  h += vus.map(b => b.html).join("");
  if (autres.length) h += '<span class="bdg bdg-plus" data-bdg="' + esc(nom + " a aussi : " + autres.map(b => (b.txt || b.ico) + " " + b.nom).join(", ") + ". Chacun choisit les 3 badges affichés sur sa ligne dans " + (vitOn() ? cheminVitrine() : cheminEcurie() + " › Badges") + ".") + '">+' + autres.length + "</span>";
  return h;
}
/** v21.69 · le pilote a choisi « aucun badge » (liste vide enregistrée) ; null = choix automatique */
function aucunBadge(nom, e, fam) { const c = choixBadgesDe(nom, e, fam); return Array.isArray(c) && !c.length; }
/** lot47 · badges de la « ligne vivante » du Classement (saison seulement) : les 3 épinglés au plus, puis « +N ».
 *  Plus de 🟡 ici : le leader du championnat se voit à sa tête cerclée d'or (et c'est expliqué dans le détail de sa ligne). */
function badgesLigne(nom, e) {
  if (basesSeules() || !saisonJouee() || (typeof moisSousRideau === "function" && moisSousRideau())) return "";   // v21.44 : les badges attendent la course (🏅🎮 v23.78 : le Lutin est un badge des jeux, il va dans les classements des jeux)
  const tous = badgesPossedes(nom).filter(b => familleBadge(b.id) === "bourse"); if (!tous.length || aucunBadge(nom, e)) return "";   // v21.69 : « aucun badge » = rien, pas même « +N »
  const vus = badgesAffiches(nom, e), autres = tous.filter(b => !vus.some(x => x.id === b.id));
  return '<span class="bdgs">' + vus.map(b => b.html).join("") + (autres.length ? '<span class="bdg bdg-plus" data-bdg="' + esc(nom + " a aussi : " + autres.map(b => (b.txt || b.ico) + " " + b.nom).join(", ") + ". Tout est dans sa vitrine (touche son nom). Chacun choisit ses 3 badges dans " + (vitOn() ? cheminVitrine() : cheminEcurie() + " › Badges") + ".") + '">+' + autres.length + "</span>" : "") + "</span>";
}
/** 🏅🎮 v23.78 · les badges 🎮 Jeux à côté du nom dans les classements des jeux (37-classement-jeux, 20-saison-jeux, 39-par-jeu), avant la plaque Jeux (nomJeuxLigne) :
 *  les épinglés (3 au plus ; l'appli choisit sinon), petits, sans « +N » (la ligne est étroite) ; rien si le pilote a choisi « aucun » */
function badgesJeuxLigne(nom, e) { try { const vus = badgesAffiches(nom, e, "jeux"); return vus.length ? '<span class="bdgs bdg-jx">' + vus.map(b => b.html).join("") + "</span>" : ""; } catch (er) { return ""; } }
/** 🏅🎮 v23.78 · le nom d'une ligne des classements des jeux : le nom (+ avant : « (toi) », 🎅, 🔥), puis les badges Jeux, puis la plaque Jeux, sur une seule ligne.
 *  Quand la place manque (css .nm-jx-x) : la plaque se réduit d'abord (jusqu'à 48 px) puis disparaît, ensuite les badges disparaissent un à un, entiers
 *  (jamais coupés en « … », jamais un bout de plaque) ; le nom passe toujours en premier */
function nomJeuxLigne(nom, avant) { const b = badgesJeuxLigne(nom), p = typeof plaqueJeuxLigne === "function" ? plaqueJeuxLigne(nom) : "";   // 🏷️ (Théo, 15/12) : le nom, puis le logo de la plaque, puis les badges
  return '<span class="nm-jx"><span class="nm-jx-n">' + esc(nom) + (avant || "") + "</span>" + (p || b ? '<span class="nm-jx-x">' + p + b + "</span>" : "") + "</span>"; }   // le logo en tête de la rangée des badges : quand la place manque, les badges partent d'abord (par la fin), puis le logo, entier
/* 🏅🎮 v23.78 · la bulle d'un badge ou d'une plaque dans une ligne des jeux : un seul écouteur pour toute la page (les classements des jeux se redessinent
   par morceaux, jxPatch, sans repasser par expliquerBadges) ; en capture, comme pour le Lutin (son texte change juste avant) : le toucher n'ouvre pas la ligne */
/** 🏷️ (relecture 16/12) le logo d'une plaque touché « presque » : à 10 px près autour de son rond (zone de 40 px ; le ::after de .pq-past est rogné dans les lignes
 *  qui cachent ce qui déborde), seulement s'il est visible (pas passé sur la ligne cachée de la rangée des badges) */
function logoPresDe(ev) {
  try { const row = ev.target.closest(".pos, li, .cs-lg, .vit-ligne"); if (!row || !("clientX" in ev)) return null;
    for (const q of row.querySelectorAll(".pq-past[data-bdg]")) { const r = q.getBoundingClientRect(), z = q.parentNode.getBoundingClientRect(); if (!r.width || r.top >= z.bottom - 1) continue;
      if (ev.clientX >= r.left - 10 && ev.clientX <= r.right + 10 && ev.clientY >= r.top - 10 && ev.clientY <= r.bottom + 10) return q; }
  } catch (e) { /* rien */ } return null;
}
document.addEventListener("click", ev => { const b = ev.target && ev.target.closest && (ev.target.closest(".nm-jx [data-bdg], .pq-past[data-bdg]") || logoPresDe(ev)); if (!b) return;   // 🏷️ + le logo d'une plaque, dans tous les classements
  ev.stopPropagation(); ev.preventDefault(); try { if (b.classList.contains("pq-past")) bullePlaque(b); else toast(b.dataset.bdg); } catch (er) { /* jamais bloquant */ } }, true);
/** lot47 · la vitrine de la fiche commence par un palmarès en 3 chiffres (saison seulement, comme toute la vitrine)
 *  v20.83 (Théo, 26/11) : chaque chiffre s'explique au toucher (ce qu'il compte) ; l'ancienne « étagère » d'icônes faisait doublon
 *  avec les médailles et les puces : ses badges sont rangés avec les médailles, sous un titre « 🎖️ Ses badges » (voir vitrineFiche) */
function palmaresVitrine(nom) {
  const ys = anneesSaison(), y = ys[ys.length - 1]; let titres = 0, manches = 0, tete = 0;
  try { titres = ys.filter(a => { const c = championnat(a); return c.complete && c.classement[0] === nom; }).length; } catch (e) { /* rien */ }
  try { const c = championnat(y); manches = c.mois.filter(m => (m.l || []).some(x => x.nom === nom && x.rg === 1)).length; tete = moisEnTete(nom, y); } catch (e) { /* rien */ }
  const soi = nom === moiPilote(), il = soi ? "Tu en as " : nom + " en a ";
  const case_ = (n, l, t) => '<button type="button" class="vt-chif" data-bdg="' + esc(t) + '"><b>' + n + "</b><small>" + l + "</small></button>";
  return '<div class="vt-palm">' +
    case_(titres, titres > 1 ? "titres" : "titre", "🏆 Titres : les saisons du championnat remportées (1er du classement final, en décembre). " + il + titres + "." + (titres ? "" : " Pour en gagner un : finir 1er du championnat à la fin de la saison.")) +
    case_(manches, manches > 1 ? "manches gagnées" : "manche gagnée", "🏁 Manches gagnées : chaque mois est une manche, gagnée par le meilleur rendement du mois. " + il + manches + " cette saison.") +
    case_(tete, "mois en tête", "🟡 Mois en tête : les fins de mois où l'on mène le championnat de la saison (au total des points). " + il + tete + " cette saison.") + "</div>";
}
/** v20.83 · une bulle à la fois dans la vitrine (le petit message du bas, comme les badges du Classement) ;
 *  elle se ferme au toucher ailleurs, au bouton retour du téléphone, ou toute seule au bout de quelques secondes */
let BULLE_VT = null;   // le texte de la bulle ouverte (un autre message du bas n'est jamais fermé à sa place)
function bulleVitrine(t) { toast(t); BULLE_VT = t; }
function fermerBulleVitrine() {
  const el = $("#toast"), t = BULLE_VT; BULLE_VT = null;
  if (!t || !el || el.hidden || (el.querySelector(".tst-t") || {}).textContent !== t) return false;
  el.hidden = true; return true;
}
document.addEventListener("click", ev => { if (BULLE_VT && !(ev.target.closest && ev.target.closest(".vitrine [data-bdg], .f-tete [data-bdg], #toast"))) fermerBulleVitrine(); }, true);
/** Branche la vitrine d'une fiche : chaque élément s'explique au toucher (bulle), les médailles ouvrent leur fiche de succès */
function brancherVitrine(v, nom) {
  const tt = v && v.querySelector(".f-tete");   // Théo, 26/11 : l'en-tête (plaque, badges épinglés) s'explique pareil
  if (tt) tt.querySelectorAll("[data-bdg]").forEach(b => { b.style.cursor = "help"; if (b.tagName !== "BUTTON") { b.setAttribute("role", "button"); b.tabIndex = 0; }
    const go = ev => { ev.stopPropagation(); bulleVitrine(b.dataset.bdg); };
    b.addEventListener("click", go); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(e); } }); });
  const vt = v && v.querySelector(".vitrine"); if (!vt) return;
  vt.querySelectorAll(".vt-badges > span:not([data-bdg])").forEach(p => {   // une puce ajoutée plus tard sans explication : au moins ce qu'elle est
    p.dataset.bdg = p.textContent.trim() + (p.title ? " : " + p.title : "") + (p.classList.contains("vt-garde") ? ". Titre tenu à la fin de la saison : gardé pour toujours, il ne se vole plus." : ".");
  });
  vt.querySelectorAll("[data-bdg]").forEach(b => { b.style.cursor = "help"; if (b.tagName !== "BUTTON") { b.setAttribute("role", "button"); b.tabIndex = 0; }
    const go = ev => { ev.stopPropagation(); bulleVitrine(b.dataset.bdg); };
    b.addEventListener("click", go); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(e); } }); });
  vt.querySelectorAll("[data-carte-coll]").forEach(b => b.addEventListener("click", () => { fermerBulleVitrine(); ouvrirSucces(b.dataset.carteColl, nom); }));
}
/** Le « ? » d'un objet de l'écurie : d'où il vient (Trophées v2 : 🗺️ Mondes, 🏅 Succès commun, 🥇 Succès exclusif, 🧤 Gant, 💎 Légendes, 2028), qui l'a, ce qu'il reste à faire */
function texteOrigineItem(qui, slot, id) {
  const ouvert = debloques(qui).has(slot + "." + id), org = origineItem(slot, id), idx = D.marche.indices[iRef()];
  if (estDepart(slot, id)) return { t: "🏁 " + (BASE_ECURIE[slot] === id ? "De série" : "Objet de départ"), p: "Fourni à tout le monde dès le départ." };
  if (org.succes) {
    const x = org.succes, r = rangsSucces(x.id), d = r.or, P = PALIERS[x.palier], obj = defSucces(x).replace("l'indice", "le " + idx), moiOk = reussi(x.id, qui);
    if (!org.exclusif) return { t: "🏅 Succès · " + x.ico + " " + x.nom + " (" + P.ico + " " + P.nom + ")", p: (moiOk ? "À toi : tu as réussi à " : "Pour l'avoir : ") + obj + ". Chacun qui réussit le gagne." + (d ? " Déjà réussi par " + d.noms.concat(r.autres.map(o => o.nom)).join(", ") + "." : "") };
    if (!d) return { t: "🥇 Exclusif du succès · " + x.ico + " " + x.nom, p: "Seul le PREMIER à " + obj + " gagnera cet objet, en un seul exemplaire. Personne ne l'a encore réussi." };
    if (d.noms.includes(qui)) return { t: "🥇 Exclusif du succès · " + x.ico + " " + x.nom, p: (d.noms.length > 1 ? "À toi, avec " + d.noms.filter(n => n !== qui).join(" et ") + " (le même mois)" : "À toi seul") + " : tu as été le premier à " + obj + " (" + moisLong(d.k) + ")." };
    return { t: "🥇 Exclusif du succès · " + x.ico + " " + x.nom, p: d.nom + " l'" + (d.noms.length > 1 ? "ont" : "a") + " décroché en premier en " + moisLong(d.k) + " : plus personne ne pourra avoir cet objet" + (moiOk ? " (toi, tu as le badge et l'objet commun du succès)." : " ; les suivants gagnent le badge et l'objet commun du succès.") };
  }
  /* 🗓️ 12/12/2026 (fuite trouvée par outils-tests/tverrous-dates.js) : avant le 1/12/2027, un joueur ne lit RIEN des Failles ni du Fléau ici (🎖️ Butin › 🎁 Objets montrait
     « 🌀 Monde de décembre · La guerre des Failles » dès le 1/1/2027) : les objets du monde de décembre gardent le texte commun des mondes, comme la carte du monde (« objectif commun »). */
  if (org.monde && org.monde.univers === "monza" && (ouvert || faButinVisible())) return ouvert ? { t: "🌀 Monde de décembre · Le Fléau vaincu", p: "Gagné ensemble : le groupe a battu le Fléau au combat final du 21 au 23 décembre 2027 (la guerre des Failles) ; l'objet va à chaque pilote qui l'a combattu." }   // 🌀 Théo, 09/12/2026
    : { t: "🌀 Monde de décembre · La guerre des Failles", p: faFinaleReussie() === false ? "Le Fléau a résisté au combat final du 21 au 23 décembre 2027 : cet objet n'a pas été gagné." : "Battez le Fléau tous ensemble du 21 au 23 décembre 2027, au combat final de la guerre des Failles : chaque pilote qui l'a combattu gagne alors cet objet." };
  if (org.monde) {
    const t = org.monde, o = (etatTropheesMondes()[t.id] || {})[qui] || { ok: false, p: 0, c: 1 }, mois = MOIS_L[t.mois - 1];
    if (moisOrMJ(slot, id) && debloques(qui).has(slot + "." + id + "or")) return { t: "🗺️ Monde · " + icoMonde(t) + " " + nomMonde(t) + " · 🥇 en or", p: "À toi, avec sa version or (🎨) : tu as été le meilleur du grand jeu " + deMois(mois) + "." };   // ⭐ B
    return ouvert ? { t: "🗺️ Monde · " + icoMonde(t) + " " + nomMonde(t), p: "Gagné avec le trophée du monde : l'objectif commun du grand jeu " + deMois(mois) + " a été réussi." }
      : { t: "🗺️ Monde · " + icoMonde(t) + " " + nomMonde(t), p: "Réussissez ensemble l'objectif commun du grand jeu " + deMois(mois) + " : chacun gagne alors le trophée et cet objet.", prog: o.c ? o.p / o.c : 0, pt: o.txt || "" };
  }
  if (org.gp) { const v = victoiresGP(qui), [n, , m] = GP_PALIERS[org.gp - 1], suiv = GP_PALIERS[org.gp], pl = k => k + " mois gagné" + (k > 1 ? "s" : "");   // 🏁 D · Vainqueur de Grand Prix 2027
    return { t: "🏁 Vainqueur de Grand Prix " + GP_PLAQUE_AN + " · " + m, p: (ouvert ? "À toi : " + pl(v) + " en " + GP_PLAQUE_AN + "." + (suiv ? " Le métal monte à " + pl(suiv[0]) + " (" + suiv[2] + ")." : " Le plus haut métal.")
      : "Sois 1er du mois au Classement " + n + " fois en " + GP_PLAQUE_AN + " (aujourd'hui : " + v + "). Le métal monte avec tes victoires : 1 acier, 2 bronze, 4 argent, 6 or."), prog: ouvert ? 1 : Math.min(1, v / n), pt: v + " / " + n + " mois gagnés" }; }
  if (org.gant) { const n = gantDe(qui).n;
    return ouvert ? { t: "🧤 Gant de l'infini", p: "Gagné en allumant les 6 pierres du Gant." } : { t: "🧤 Gant de l'infini", p: "Allume les 6 pierres du Gant (Trophées › 🧤 Gant). Une pierre allumée le reste pour toujours, d'une saison à l'autre.", prog: n / 6, pt: n + " / 6 pierres" }; }
  if (org.ticket) { const g = gagnantsTicket(); return { t: "💎 Légende · 🎫 Ticket d'or", p: g.some(x => x.nom === qui) ? "À toi : tu as trouvé LE ticket d'or dans ta tablette." : "Un seul ticket d'or pour toute la saison, caché dans une tablette de la 🍫 Chocolaterie." + (g.length ? " Trouvé par " + g[0].nom + "." : "") }; }
  if (org.mj) { const g = typeof gagnantsMJ === "function" ? gagnantsMJ(org.mj) : [], mois = MOIS_L[org.mj % 100 - 1];
    return { t: "🥇 Exclusif · 🗺️ grand jeu " + deMois(mois), p: g.includes(qui) ? "À toi : tu as été le meilleur du grand jeu " + deMois(mois) + " (surnom du mois et plaque dorée)." : g.length ? "Gagné par " + g.join(" et ") + ", meilleur" + (g.length > 1 ? "s" : "") + " du grand jeu " + deMois(mois) + "." : "Réservé au meilleur du grand jeu " + deMois(mois) + " (page Course), avec son surnom du mois. Aucun point au championnat." }; }
  if (org.chercheur) { const ch = chercheursNoel(), i = ch.findIndex(x => x.nom === qui), j = i >= 0 ? ch[i].j : 0, jour = j ? (j % 100) + "/12" : "", or = id === GAIN_CHERCHEUR_OR[1], fin = noelFinal();
    const tps = x => x && typeof x.s === "number" && typeof dureeChrono === "function" ? " (" + dureeChrono(x.s) + ")" : "";   // v20.74 : la dorée va au plus rapide, attribuée le 31/12 à minuit
    return { t: "🎁 Souvenir · la fouille de décembre" + (or ? " · 🥇" : ""), p: or ? (i === 0 && fin ? "À toi : trouvé le trésor de la fouille de décembre" + (jour ? " le " + jour : "") + ", 🥇 1er du classement" + tps(ch[0]) + "." : ch.length ? (fin ? "Attribuée au 1er du classement de la fouille de décembre : " : "Pour le 1er du classement, attribuée dès que tout le monde a trouvé, sinon le 31 décembre à minuit · 1er pour l'instant : ") + ch[0].nom + tps(ch[0]) + "." : "Pour le 1er du classement de la fouille de décembre (décembre 2026, chrono lancé avec 🔍), attribuée dès que tout le monde a trouvé, sinon le 31 décembre à minuit.")
      : i >= 0 ? "Trouvé le trésor de la fouille de décembre" + (jour ? " le " + jour : "") + tps(ch[i]) + (i === 0 ? (fin ? " · 🥇 1er du classement" : " · 🥇 1er pour l'instant") : "") + "." : "Pour chaque pilote qui trouve le trésor de la fouille de décembre (décembre 2026)." }; }
  if (org.roi) { const r = typeof aventRoiNoel === "function" ? aventRoiNoel() : null;
    return { t: "💎 Légende du tour de chauffe · 🎅 Roi de Noël 2026", p: r === qui ? "À toi pour toujours : tu as été le roi des jeux de Noël du calendrier de l'Avent, avec le plus de points (5·3·2·1 par jeu ; " + etoilesNoel(qui) + " ⭐) au 24 décembre 2026 à 23 h 59. Un seul exemplaire." : r ? "Réservé à " + r + ", roi des jeux de Noël 2026." : "Pour le roi des jeux de Noël : le plus de points (5·3·2·1 par jeu) aux jeux du calendrier de l'Avent au 24 décembre 2026 à 23 h 59." }; }
  if (org.dore) return { t: "🏅 Souvenir · calendrier de l'Avent, 24 sur 24", p: ouvert ? "À toi : tu as ouvert les 24 cases du calendrier de l'Avent, chacune le jour même. Elle est à toi pour toujours, aucun point." : "Pour chaque pilote qui ouvre les 24 cases du calendrier de l'Avent (décembre 2026), chacune le jour même." };
  if (org.titre) { const T = TITRES.find(c => c.id === org.titre), f = titresGardes()[org.titre], nm = T.ico + " " + T.nom.replace(/^(Le|La) /, "");
    return { t: "⚔️ Souvenir · " + nm + " " + TITRES_AN + " · pour toujours", p: f === qui ? "À toi : tu tenais le titre « " + T.nom + " » à la fin de la saison " + TITRES_AN + " (" + T.court + "). Il est à toi pour toujours." : f ? "Gardé pour toujours par " + f + ", " + T.court + " à la fin de la saison " + TITRES_AN + "." : "Pour le pilote qui tiendra le titre « " + T.nom + " » à la fin de la saison " + TITRES_AN + " : il le garde pour toujours (attribué le 1er janvier " + (TITRES_AN + 1) + ")." }; }
  if (org.titreAn) { const y = org.titreAn, G = titresGardesAn(y), l = TITRES.filter(c => G[c.id]), a = l.filter(c => detientTitre(G[c.id], qui));
    return { t: "⚔️ Souvenir · Titre " + y + " · pour toujours", p: a.length ? "À toi : tu tenais " + a.map(c => c.ico + " " + c.nom).join(" et ") + " à la fin de la saison " + y + ". Elle est à toi pour toujours." : l.length ? "Gardée pour toujours par qui tenait un titre au 31 décembre " + y + " : " + l.map(c => c.ico + " " + G[c.id]).join(" · ") + "." : "Pour chaque pilote qui tiendra un titre (🚩 🔥 ou 🚀) à la fin de la saison " + y + " : il la garde pour toujours (attribuée le 1er janvier " + (y + 1) + ")." }; }
  if (org.roiFa) { const r = faRoiNom(); return { t: "💎 Légende · 👑 Roi des Failles 2027", p: r === qui ? "À toi pour toujours : tu as été le Roi des Failles 2027, le plus de points aux jeux de la guerre des Failles (5·3·2·1 par jeu et bonus des événements ; " + etoilesFailles(qui) + " ⭐) au 24 décembre 2027 à 23 h 59. Un seul exemplaire, avec la couronne fracturée." : r ? "Réservé à " + r + ", Roi des Failles 2027." : "Pour le Roi des Failles 2027 : le plus de points aux jeux de la guerre des Failles (Avent 2027), au 24 décembre à 23 h 59. Un seul exemplaire." }; }
  if (org.faEvt) return id === "double27" ? { t: "⚡ La guerre des Failles · 👥 Ton double", p: ouvert ? "À toi pour toujours : tu as ouvert la faille du 20 décembre 2027 le jour même. Ta voiture d'un autre monde." : "Pour chaque pilote qui ouvre la faille du 20 décembre 2027, le jour même." }
    : { t: "⚡ La guerre des Failles · 👾 L'Invasion", p: ouvert ? "À toi pour toujours : l'invasion du 8 décembre 2027 a été repoussée, tous ensemble." : "Défi commun du 8 décembre 2027 : 12 records battus par le groupe, et la plaque va à chaque pilote qui a ouvert la faille." };
  if (org.recrue) return { t: "🔰 Souvenir · Recrue 2026", p: ouvert ? "À toi : tu as joué le tour de chauffe de décembre 2026. Elle est à toi pour toujours, aucun point." : "Offerte à chaque pilote qui a joué le tour de chauffe de décembre 2026." };
  if (org.souvenir) return { t: "🎄 Souvenir du tour de chauffe", p: "Offert à chaque pilote du tour de chauffe : le cadeau de la case du 24 décembre 2026, dans le calendrier de l'Avent." };
  if (org.legendeBourse) { const x = org.legendeBourse, d = detenteur(x.id); return { t: "💎 Légende · " + x.ico + " " + x.nom, p: d ? (d.noms.includes(qui) ? "À toi pour toujours : " + defSucces(x) + " (" + moisLong(d.k) + ")." : "Réservé à " + d.nom + " : plus personne ne pourra l'avoir.") : "Un seul gagnant au monde : " + defSucces(x) + "." }; }   // 💎 v22.41
  if (org.legendeJeux) { const x = org.legendeJeux, v = legendeJeux(x.id); return { t: "💎 Légende des jeux · " + x.ico + " " + x.nom, p: v ? (v.noms.includes(qui) ? "À toi pour toujours : " + x.def + "." : "Réservé à " + v.noms.join(" et ") + " : plus personne ne pourra l'avoir.") : "Un seul gagnant au monde : " + x.def + "." }; }
  if (org.champion) { const d = detenteur(CHAMPION_EX.id); return { t: "💎 Légende · 🌿 Premier champion", p: d ? (d.noms.includes(qui) ? "À toi : tu as remporté la première saison." : "Réservé à " + d.nom + ", premier champion.") : "Réservé au vainqueur de la première saison complète." }; }
  if (org.millionRang) { const r = org.millionRang, l = millionnaires(), qu = l[r - 1];
    return { t: "💰 Souvenir · " + r + "e millionnaire", p: qu === qui ? "À toi pour toujours : tu es le " + r + "e du groupe à passer le million de patrimoine financier." : qu ? "Réservé à " + qu + ", " + r + "e du groupe à passer le million." : "Pour le " + r + "e du groupe qui passera le million de patrimoine financier." }; }
  if (org.million) return { t: "💎 Légende · 👑 Premier millionnaire", p: premierMillionVrai() ? (premierMillionVrai().nom === qui ? "À toi : premier millionnaire du groupe." : "Réservé à " + premierMillionVrai().nom + ", premier millionnaire du groupe.") : "Réservé au premier du groupe qui atteindra 1 000 000 €. Récompense secrète : on ne découvre à quoi elle ressemble qu'en la gagnant." };
  if (org.reserve) return { t: "🔒 Saison 2028", p: "Cet objet se gagnera à partir de la saison 2." };
  return { t: ITEMS[slot][id], p: ouvert ? "Déjà à toi." : "Pas encore débloqué." };
}

/* ---------- Dessins : casque (avatar) et voiture ---------- */
let NSVG = 0;
/** Motifs et matières (casques, livrées). u = préfixe d'identifiants unique par dessin */
function defsMotif(u, motif, c) {
  const lg = (stops, att) => '<linearGradient id="' + u + 'm" ' + (att || 'x1="0" y1="0" x2="0" y2="1"') + ">" + stops.map(([o, col]) => '<stop offset="' + o + '" stop-color="' + col + '"/>').join("");
  if (STYLES_LEGENDE.casque && motif === "couronne") return defsCasqueCouronne(u, STYLES_LEGENDE.casque);   // v21.83 · 👑 objets uniques redessinés (style au choix de Théo)
  if (STYLES_LEGENDE.oranime && motif === "oranime") return defsOrVivant(u, STYLES_LEGENDE.oranime);
  if (motif === "carbone") return '<pattern id="' + u + 'm" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#16191f"/><rect width="2.5" height="2.5" fill="#2d333d"/><rect x="2.5" y="2.5" width="2.5" height="2.5" fill="#2d333d"/></pattern>';
  if (motif === "damier") return '<pattern id="' + u + 'm" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#f5f5f2"/><rect width="4.5" height="4.5" fill="#101215"/><rect x="4.5" y="4.5" width="4.5" height="4.5" fill="#101215"/></pattern>';
  if (motif === "tortue") return '<pattern id="' + u + 'm" width="11" height="10" patternUnits="userSpaceOnUse"><rect width="11" height="10" fill="#2F8A45"/><path d="M0 5 2.75 0h5.5L11 5 8.25 10h-5.5z" fill="#3FAE5A" stroke="#1B5528" stroke-width="1.3"/></pattern>';
  if (motif === "chrome") return lg([[0, "#ffffff"], [.16, "#d4dae1"], [.3, "#59626d"], [.42, "#eef1f4"], [.58, "#8b95a1"], [.76, "#f6f8fa"], [1, "#454c56"]]) + "</linearGradient>";
  if (motif === "or" || motif === "couronne") return lg([[0, "#FFF6CC"], [.18, "#F7CF55"], [.38, "#9A6716"], [.52, "#FFE596"], [.72, "#C98E22"], [1, "#6B430C"]]) + "</linearGradient>";
  if (motif === "oranime") return lg([[0, "#FFF6CC"], [.18, "#F7CF55"], [.38, "#9A6716"], [.52, "#FFE596"], [.72, "#C98E22"], [1, "#6B430C"]]) + "</linearGradient>";
  if (motif === "foudre") return lg([[0, "#2A3450"], [.45, "#0B1020"], [1, "#05070D"]]) + "</linearGradient>";
  if (motif === "phenix") return lg([[0, "#FFE08A"], [.3, "#FF8A1F"], [.62, "#E0301E"], [1, "#6E0D12"]]) + "</linearGradient>";
  if (motif === "glace") return lg([[0, "#F4FDFF"], [.25, "#BFEFFC"], [.5, "#72C6E8"], [.7, "#E2F8FF"], [1, "#3C8AB5"]]) + "</linearGradient>";
  if (motif === "rubis") return lg([[0, "#FF9BB0"], [.22, "#E0115F"], [.45, "#72001E"], [.6, "#FF4D6D"], [1, "#43000F"]]) + "</linearGradient>";
  if (motif === "orrose") return lg([[0, "#FFE9E1"], [.22, "#E8A598"], [.42, "#9C5562"], [.56, "#F9D1C7"], [.76, "#C47F86"], [1, "#6E3640"]]) + "</linearGradient>";
  if (motif === "empereur") return lg([[0, "#8E5BE0"], [.4, "#4A1A8C"], [1, "#1C0638"]]) + "</linearGradient>";
  if (motif === "galaxie") return '<pattern id="' + u + 'm" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#170A36"/><rect width="14" height="14" fill="#5B2A9E" opacity=".35"/>' +
    '<circle cx="2" cy="3" r=".7" fill="#fff"/><circle cx="9" cy="2" r=".45" fill="#FFC6F2"/><circle cx="6" cy="9" r=".55" fill="#fff"/><circle cx="12" cy="11" r=".7" fill="#B9E6FF"/><circle cx="3" cy="12" r=".35" fill="#fff"/></pattern>';
  if (motif === "platine") return lg([[0, "#FFFFFF"], [.2, "#E3EAF2"], [.38, "#9AA6B6"], [.5, "#F6F9FF"], [.64, "#C9D6EA"], [.8, "#EEF2F8"], [1, "#7D8898"]]) + "</linearGradient>";
  // v20.46 · objets des univers : Éclaireur (Mur des titans), Toque (Petit Chef), Chocolat fondant (Chocolaterie), Carte à jouer (Merveilles)
  if (motif === "eclaireur") return lg([[0, "#5E9C63"], [.3, "#2F6B3B"], [.62, "#1F4A2A"], [1, "#12301B"]]) + "</linearGradient>";
  if (motif === "toque") return lg([[0, "#FFFFFF"], [.35, "#F3F1EA"], [.7, "#DAD6CB"], [1, "#B9B4A8"]]) + "</linearGradient>";
  if (motif === "roinoel") return lg([[0, "#FF5A6A"], [.22, "#D3172B"], [.5, "#8E0B1C"], [.66, "#C8142A"], [1, "#4A0410"]]) + "</linearGradient>";   // 🎅 velours rouge du Roi de Noël
  if (motif === "chocolat") return lg([[0, "#B9733F"], [.16, "#7A3F1D"], [.4, "#4A230F"], [.55, "#9A5A2F"], [.78, "#5B2C13"], [1, "#2E1407"]]) + "</linearGradient>";
  if (motif === "carte") return '<pattern id="' + u + 'm" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#FBF8F0"/>' +
    '<path d="M6 9.6C3.2 7.4 2 6.3 2 4.9 2 3.8 2.9 3 3.9 3 4.8 3 5.5 3.5 6 4.2 6.5 3.5 7.2 3 8.1 3 9.1 3 10 3.8 10 4.9 10 6.3 8.8 7.4 6 9.6Z" fill="#D62839"/>' +
    '<path d="M18 14.6C20.6 16.6 21.8 17.6 21.8 19 21.8 20.1 21 20.8 20 20.8 19.4 20.8 18.8 20.5 18.5 20L19 22H17L17.5 20C17.2 20.5 16.6 20.8 16 20.8 15 20.8 14.2 20.1 14.2 19 14.2 17.6 15.4 16.6 18 14.6Z" fill="#15171B"/></pattern>';
  // v20.61 · objets redessinés à l'image de leur monde : Peau des sables (Dune), Pilote rebelle (Étoiles), Casque d'Ulysse (Odyssée), Éclats du multivers
  if (motif === "ver") return '<pattern id="' + u + 'm" width="26" height="40" patternUnits="userSpaceOnUse"><rect width="26" height="40" fill="#D9A35A"/><rect width="26" height="40" fill="#F2C98A" opacity=".35" y="-20" transform="skewX(-8)"/>' +
    '<path d="M2 -2C6 12 6 28 2 42" stroke="#8A5524" stroke-width="5" fill="none" opacity=".7"/><path d="M7.5 -2C11 12 11 28 7.5 42" stroke="#F6DCAA" stroke-width="1.3" fill="none" opacity=".8"/>' +
    '<circle cx="17" cy="9" r=".9" fill="#7FB8FF" opacity=".75"/><circle cx="21" cy="27" r=".6" fill="#B8DAFF" opacity=".8"/><circle cx="14" cy="33" r=".5" fill="#7FB8FF" opacity=".6"/></pattern>';
  if (motif === "anneau") return lg([[0, "#5A4E44"], [.3, "#2E2722"], [.7, "#1A1512"], [1, "#0B0907"]]) + "</linearGradient>";
  if (motif === "rebelle") return lg([[0, "#FFB27A"], [.3, "#F57A2E"], [.65, "#E0601C"], [1, "#9A3A0A"]]) + "</linearGradient>";
  if (motif === "hoplite") return lg([[0, "#F8DA98"], [.22, "#D39A48"], [.5, "#8A5320"], [.66, "#E6B064"], [1, "#5A3412"]]) + "</linearGradient>";
  if (motif === "roifailles") return '<pattern id="' + u + 'm" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#1A0D38"/><rect width="34" height="17" fill="#3E1F7E" opacity=".5"/>' +   // 👑 Roi des Failles 2027 : nuit violette fendue de failles d'or et de lumière
    '<path d="M0 10 7 13 11 6 18 11 23 4 34 9" fill="none" stroke="#F7CF55" stroke-width="1.3" stroke-linejoin="bevel"/><path d="M3 27 10 22 15 29 22 23 29 28 34 25" fill="none" stroke="#3FE0FF" stroke-width=".8" opacity=".85"/>' +
    '<path d="M18 11 17 17 20 20" fill="none" stroke="#FF3FD2" stroke-width=".7" opacity=".8"/><circle cx="28" cy="16" r=".7" fill="#FFF6CC"/><circle cx="6" cy="19" r=".5" fill="#fff"/></pattern>';
  if (motif === "gantinfini") return lg([[0, "#FFF8D6"], [.16, "#FFD95C"], [.4, "#B47A14"], [.56, "#FFE79A"], [.78, "#C8901E"], [1, "#4A2C05"]]) + "</linearGradient>";   // 🧤 l'or du Gant (les pierres : habillageGant)
  if (motif === "fracture") return lg([[0, "#3A2F5C"], [.45, "#171230"], [1, "#07060F"]]) + "</linearGradient>";
  if (motif === "holo" || motif === "arcenciel") return '<linearGradient id="' + u + 'm" x1="0" y1="0" x2="1" y2=".35" spreadMethod="reflect">' +
    [["#FF6B9A", 0], ["#FFC15E", .2], ["#E9F27A", .38], ["#5CF0B5", .55], ["#5AB8FF", .72], ["#B98CFF", .88], ["#FF6B9A", 1]].map(([col, o]) => '<stop offset="' + o + '" stop-color="' + col + '"/>').join("") +
    (ANIM ? '<animateTransform attributeName="gradientTransform" type="translate" values="0 0;1 0" dur="5s" repeatCount="indefinite"/>' : "") + "</linearGradient>";
  return "";
}
const MOTIFS_PLEINS = ["carbone", "damier", "tortue", "chrome", "or", "couronne", "oranime", "holo", "arcenciel", "foudre", "phenix", "platine", "glace", "rubis", "orrose", "empereur", "galaxie", "eclaireur", "toque", "chocolat", "roinoel", "carte", "ver", "anneau", "rebelle", "hoplite", "fracture", "roifailles", "gantinfini"];
/** livrées claires : numéro et inscriptions en noir */
const LIVREES_CLAIRES = ["chrome", "or", "oranime", "platine", "orrose", "carte", "gantinfini"];
function remplissage(u, motif, c) { return MOTIFS_PLEINS.includes(motif) ? "fill:url(#" + u + "m)" : "fill:" + c; }

/* ---------- v21.83 (directeur artistique, Théo 03/12 : « les cosmétiques sont ultra moches ») · objets UNIQUES redessinés ----------
   Premier millionnaire (casque Couronne et sa couronne, livrée Or vivant, klaxon Pluie de billets, carte « La Couronne d'épice », couronne des cartes)
   et Roi de Noël (plaque Roi de Noël 2026 sans couronne, finition Houx d'or, livrée Roi de Noël). Trois styles au choix de Théo :
   "A" = or massif ciselé et gemmes facettées · "B" = or et velours rouge, royal · "C" = moderne, noir et néon.
   v21.86 · un style PAR OBJET, choisi par Théo le 03/12 ("" = ancien dessin). Les variantes non choisies (B, C) restent dans le code :
   réserve de motifs pour d'autres objets (« le B et C peut être bien pour d'autres choses pour la voiture »). */
const STYLES_LEGENDE = {
  casque: "A",      // casque Couronne (et la couronne posée dessus)
  carte: "A",       // carte « La Couronne d'épice »
  couronneCC: "A",  // petite couronne des cartes
  billets: "A",     // klaxon Pluie de billets
  oranime: "A",     // livrée Or vivant
  houx: "B",        // finition Houx d'or
  plaqueRoi: "A",   // plaque Roi de Noël 2026
  livreeRoi: "B"    // livrée Roi de Noël (manteau du Père Noël : velours rouge et hermine)
};
/** style de la livrée (Or vivant ou Roi de Noël), "" sinon */
function stLv(l) { return l === "oranime" ? STYLES_LEGENDE.oranime : l === "roinoel" ? STYLES_LEGENDE.livreeRoi : ""; }
/* v21.86 · 👑 le premier millionnaire GRANDIOSE (validé par Théo le 03/12, pour tout le monde) : F1 3D en or ciselé (rinceaux, rubis, couronne, paillettes d'or
   en course), couronne dessinée et scintillante à côté du nom, aura d'or sur sa ligne du classement. false = retour à l'ancien rendu. */
const MILLION_GRANDIOSE = true;
let LEG_UID = 0;
/** dégradé linéaire (id = u + k) */
function legLg(u, k, stops, att) { return '<linearGradient id="' + u + k + '" ' + (att || 'x1="0" y1="0" x2=".35" y2="1"') + ">" + stops.map(([o, c, op]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (op !== undefined ? ' stop-opacity="' + op + '"' : "") + "/>").join("") + "</linearGradient>"; }
function legRg(u, k, stops, att) { return '<radialGradient id="' + u + k + '" ' + (att || 'cx=".35" cy=".3" r=".75"') + ">" + stops.map(([o, c, op]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (op !== undefined ? ' stop-opacity="' + op + '"' : "") + "/>").join("") + "</radialGradient>"; }
const LEG_OR = [[0, "#FFF8D6"], [.18, "#FFD95C"], [.42, "#B47A14"], [.58, "#FFE79A"], [.8, "#C8901E"], [1, "#5E3A07"]];
const LEG_GEMMES = { r: ["#FFB3BE", "#E0113F", "#5A0018"], e: ["#C9FFDF", "#13A85C", "#04361C"], s: ["#C9DEFF", "#2D6BFF", "#0A1F66"], d: ["#FFFFFF", "#DDF3FF", "#7FA8C8"] };
/** toutes les définitions communes : or, gemmes, perle, velours */
function legDefs(u) {
  return legLg(u, "o", LEG_OR) + legLg(u, "oh", [[0, "#FFFBE6"], [.5, "#FFD95C"], [1, "#9A6716"]], 'x1="0" y1="0" x2="0" y2="1"') +
    Object.keys(LEG_GEMMES).map(k => legRg(u, "g" + k, [[0, LEG_GEMMES[k][0]], [.45, LEG_GEMMES[k][1]], [1, LEG_GEMMES[k][2]]], 'cx=".38" cy=".32" r=".8"')).join("") +
    legRg(u, "pe", [[0, "#FFFFFF"], [.55, "#F4EAD2"], [1, "#9C855C"]]) +
    legRg(u, "ve", [[0, "#FF5A6E"], [.45, "#C8142A"], [1, "#4A0410"]], 'cx=".4" cy=".3" r=".85"') +
    legLg(u, "in", [[0, "#5A0B16"], [1, "#16020A"]], 'x1="0" y1="0" x2="0" y2="1"');
}
/** une gemme facettée (octogone, table, arêtes, éclat) */
function legGemme(u, x, y, r, g) {
  const pt = (k, rr) => { const a = (k * 45 + 22.5) * Math.PI / 180; return (x + Math.cos(a) * rr).toFixed(2) + "," + (y + Math.sin(a) * rr).toFixed(2); };
  const P = [0, 1, 2, 3, 4, 5, 6, 7], c = LEG_GEMMES[g];
  return '<polygon points="' + P.map(k => pt(k, r)).join(" ") + '" fill="url(#' + u + "g" + g + ')" stroke="' + c[2] + '" stroke-width="' + (r * .14).toFixed(2) + '"/>' +
    '<polygon points="' + P.map(k => pt(k, r * .52)).join(" ") + '" fill="' + c[0] + '" opacity=".55"/>' +
    '<path d="' + P.map(k => "M" + pt(k, r * .52) + "L" + pt(k, r)).join("") + '" stroke="' + c[2] + '" stroke-width="' + (r * .06).toFixed(2) + '" opacity=".55"/>' +
    '<path d="M' + (x - r * .5).toFixed(2) + " " + (y - r * .1).toFixed(2) + "L" + (x - r * .15).toFixed(2) + " " + (y - r * .55).toFixed(2) + "L" + (x + r * .05).toFixed(2) + " " + (y - r * .35).toFixed(2) + 'Z" fill="#fff" opacity=".9"/>';
}
function legPerle(u, x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + u + 'pe)" stroke="#6B4B1C" stroke-width="' + (r * .16).toFixed(2) + '"/><circle cx="' + (x - r * .35).toFixed(2) + '" cy="' + (y - r * .35).toFixed(2) + '" r="' + (r * .3).toFixed(2) + '" fill="#fff"/>'; }
function legEclat(x, y, r, cls) { return '<path class="' + (cls || "leg-eclat") + '" d="M' + x + " " + (y - r) + "L" + (x + r * .22) + " " + (y - r * .22) + "L" + (x + r) + " " + y + "L" + (x + r * .22) + " " + (y + r * .22) + "L" + x + " " + (y + r) + "L" + (x - r * .22) + " " + (y + r * .22) + "L" + (x - r) + " " + y + "L" + (x - r * .22) + " " + (y - r * .22) + 'Z" fill="#FFFDF0"/>'; }
/** 👑 LA couronne du premier millionnaire, dans une boîte 100 × 80 (base en bas). u = préfixe d'identifiants unique */
function couronneLegende(u, st) {
  const bande = t => 55 + 22 * t * (1 - t);   // bord haut du bandeau (courbe en perspective)
  if (st === "B") {   // or et velours : calotte de velours rouge, deux arceaux d'or perlés, globe, bandeau d'or serti, rouleau d'hermine
    const arc = d => '<path d="' + d + '" stroke="#4A2C05" stroke-width="9" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="url(#' + u + 'o)" stroke-width="6.6" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#FFF6CC" stroke-width="1.2" fill="none" opacity=".75" transform="translate(-1 -1)"/>';
    const perlesArc = [[16, 40], [22, 28], [32, 20], [68, 20], [78, 28], [84, 40], [50, 28], [50, 40]].map(([x, y]) => legPerle(u, x, y, 2.1)).join("");
    const hermine = [14, 30, 50, 70, 86].map(x => { const y = 71 + 9 * (1 - Math.pow((x - 50) / 46, 2)); return '<path d="M' + x + " " + (y - 3) + "l1.4 3.2-1.4 2.2-1.4-2.2z" + '" fill="#15171B"/>'; }).join("");
    return "<defs>" + legDefs(u) + "</defs>" +
      '<path d="M13 58C10 20 90 20 87 58Z" fill="url(#' + u + 've)"/><path d="M24 52C24 36 30 28 38 24M62 24C70 28 76 36 76 52" stroke="#FF8A96" stroke-width="1.4" fill="none" opacity=".45"/>' +
      arc("M12 58C12 32 30 18 50 18C70 18 88 32 88 58") + arc("M50 62V18") + perlesArc +
      '<circle cx="50" cy="11" r="7.4" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width="1.4"/><path d="M42.8 11.6Q50 14.6 57.2 11.6" stroke="#4A2C05" stroke-width="1" fill="none"/><circle cx="47.6" cy="8.4" r="1.8" fill="#fff" opacity=".85"/>' +
      legGemme(u, 50, 1.6, 3.4, "d") +
      '<path d="M7 54Q50 66 93 54L93 64Q50 76 7 64Z" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 55.4Q50 67.2 92 55.4" stroke="#FFF6CC" stroke-width="1" fill="none" opacity=".8"/>' +
      legGemme(u, 50, 65, 4.6, "r") + legGemme(u, 30, 62, 3.2, "s") + legGemme(u, 70, 62, 3.2, "s") + legGemme(u, 15, 58.6, 2.4, "e") + legGemme(u, 85, 58.6, 2.4, "e") +
      '<path d="M4 63Q50 76 96 63Q98 69 94 73Q50 86 6 73Q2 69 4 63Z" fill="#FFFDF6" stroke="#9C927C" stroke-width="1.2"/><path d="M8 72Q50 83 92 72" stroke="#D9D0BC" stroke-width="2" fill="none"/>' + hermine +
      legEclat(62, 6, 4.5);
  }
  if (st === "C") {   // néon : couronne de verre fumé à facettes, arêtes d'or lumineuses, pierres qui brillent
    const P = "M10 60L5 20L25 40L32 8L44 36L50 0L56 36L68 8L75 40L95 20L90 60Z";
    return "<defs>" + legLg(u, "n", [[0, "#2B3150"], [.55, "#10131F"], [1, "#05060B"]], 'x1="0" y1="0" x2="0" y2="1"') + "</defs>" +
      '<path d="' + P + '" fill="url(#' + u + 'n)"/>' +
      '<path d="M25 40V58M44 36V58M56 36V58M75 40V58M32 8 32 58M68 8V58" stroke="#3BE8FF" stroke-width=".9" fill="none" opacity=".35"/>' +
      '<path class="leg-neon" d="' + P + '" fill="none" stroke="#FFD84A" stroke-width="3" stroke-linejoin="round" style="filter:drop-shadow(0 0 2.5px #FFB800) drop-shadow(0 0 6px #FF9A00)"/>' +
      '<path d="M8 58H92V74H8Z" fill="#07080E" stroke="#FFD84A" stroke-width="2.6" style="filter:drop-shadow(0 0 2.5px #FFB800)"/>' +
      '<path d="M12 66H88" stroke="#3BE8FF" stroke-width="1.2" stroke-dasharray="3 4" opacity=".8" style="filter:drop-shadow(0 0 2px #3BE8FF)"/>' +
      [[22, "#3BE8FF"], [50, "#FF3BD4"], [78, "#3BE8FF"]].map(([x, c], i) => '<path d="M' + x + " " + (60.5 - i % 2) + "L" + (x + 5 + i % 2) + " 66 " + x + " " + (71.5 + i % 2) + "L" + (x - 5 - i % 2) + ' 66Z" fill="' + c + '" stroke="#fff" stroke-width=".8" style="filter:drop-shadow(0 0 3px ' + c + ')"/>').join("") +
      [[5, 20], [32, 8], [50, 0], [68, 8], [95, 20]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#FFFBE0" style="filter:drop-shadow(0 0 3px #FFD84A)"/>').join("") + legEclat(62, 4, 5);
  }
  // "A" · or massif ciselé : trois grands fleurons galbés (gravés, sertis), deux pointes perlées, intérieur de velours sombre, bandeau perlé serti
  const sp = (cx, b, w, h) => "M" + (cx - w / 2) + " " + b + "C" + (cx - w * .78) + " " + (b - h * .38) + " " + (cx - w * .5) + " " + (b - h * .72) + " " + cx + " " + (b - h) + "C" + (cx + w * .5) + " " + (b - h * .72) + " " + (cx + w * .78) + " " + (b - h * .38) + " " + (cx + w / 2) + " " + b + "Z";
  const fleuron = (cx, b, w, h, g, r) => '<path d="' + sp(cx, b, w, h) + '" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="' + sp(cx, b - h * .12, w * .56, h * .7) + '" fill="none" stroke="#FFF6CC" stroke-width="1" opacity=".7"/><path d="M' + (cx - w * .3) + " " + (b - h * .3) + "C" + (cx - w * .32) + " " + (b - h * .6) + " " + (cx - w * .18) + " " + (b - h * .8) + " " + cx + " " + (b - h * .92) + '" stroke="#FFFBE6" stroke-width="1.4" fill="none" opacity=".8" stroke-linecap="round"/>' +
    legGemme(u, cx, b - h * .42, r, g) + legPerle(u, cx, b - h - 2.6, r * .7);
  const pointe = (cx, b) => '<path d="' + sp(cx, b, 7, 30) + '" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width="1.5" stroke-linejoin="round"/>' + legPerle(u, cx, b - 32, 2.6);
  return "<defs>" + legDefs(u) + "</defs>" +
    '<path d="M10 58L12 40Q50 24 88 40L90 58Z" fill="url(#' + u + 'in)"/>' +
    pointe(34, 61) + pointe(66, 61) + fleuron(17, 59, 20, 36, "e", 3.6) + fleuron(83, 59, 20, 36, "e", 3.6) + fleuron(50, 62, 26, 50, "r", 5.4) +
    '<path d="M8 55Q50 66 92 55L92 69Q50 81 8 69Z" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M9 56.6Q50 67.4 91 56.6" stroke="#FFF6CC" stroke-width="1.1" fill="none" opacity=".85"/><path d="M9 67.4Q50 79 91 67.4" stroke="#7A4A0C" stroke-width="1" fill="none" opacity=".8"/>' +
    [.04, .11, .18, .82, .89, .96, .3, .38, .62, .7].map(t => legPerle(u, (8 + 84 * t).toFixed(1), (bande(t) + 2.2).toFixed(1), 1.25)).join("") +
    legGemme(u, 50, 68.6, 5.4, "r") + legGemme(u, 27, 65.8, 3.8, "s") + legGemme(u, 73, 65.8, 3.8, "s") +
    legEclat(61, 6, 5.5);
}
/** v21.86 (Théo, 03/12) · ⭐ la couronne est RÉSERVÉE au premier millionnaire : les cartes exclusives des mondes, les cartes « premier » des Succès
 *  et la médaille du premier portent désormais une ÉTOILE de niveau Rare : facettes en relief (5 branches taillées, lumière en haut à gauche),
 *  liseré de métal sombre et fil clair, petit éclat qui scintille. etoileRare(u, cx, cy, r) : le dessin seul, à poser dans un <svg>. */
function etoileRare(u, cx, cy, r) {
  const pt = (k, R) => { const a = -Math.PI / 2 + k * Math.PI / 5; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; }, f = p => p[0].toFixed(2) + " " + p[1].toFixed(2), ri = r * .47;
  const mel = (t) => { const A = [176, 118, 18], B = [255, 243, 186]; return "rgb(" + A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(",") + ")"; };
  let facettes = "", contour = "";
  for (let k = 0; k < 10; k++) contour += (k ? "L" : "M") + f(pt(k, k % 2 ? ri : r));
  for (let i = 0; i < 5; i++) { const o = pt(2 * i, r), a = pt(2 * i - 1, ri), b = pt(2 * i + 1, ri);
    [[a, o, -.5], [o, b, .5]].forEach(([p, q, d]) => { const ang = -Math.PI / 2 + (2 * i + d) * Math.PI / 5, lum = .5 + .5 * Math.cos(ang - (-Math.PI * .75));
      facettes += '<path d="M' + cx.toFixed(2) + " " + cy.toFixed(2) + "L" + f(p) + "L" + f(q) + 'Z" fill="' + mel(Math.max(0, Math.min(1, lum * 1.05))) + '"/>'; }); }
  return '<path d="' + contour + 'Z" fill="#8A5A0C" stroke="#4A2C05" stroke-width="' + (r * .2).toFixed(2) + '" stroke-linejoin="round"/>' + facettes +
    '<path d="' + contour + 'Z" fill="none" stroke="#FFF6D0" stroke-width="' + (r * .05).toFixed(2) + '" stroke-linejoin="round" opacity=".7"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .13).toFixed(2) + '" fill="#FFFDF0" opacity=".9"/>';
}
function etoileCC() { return '<svg class="cc-etoile" viewBox="0 0 40 40" aria-hidden="true">' + etoileRare("", 20, 21.5, 16.5) + legEclat(31.5, 8.5, 4) + "</svg>"; }
/** la couronne posée sur les cartes : n'est plus utilisée (v21.86, réservée au millionnaire) ; gardée comme réserve de dessin */
function couronneCC() {
  const st = STYLES_LEGENDE.couronneCC; if (!st) return COURONNE_CC;
  return '<svg class="cc-couronne leg-' + st + '" viewBox="-8 -6 116 90" aria-hidden="true">' + couronneLegende("lc" + (++LEG_UID), st) + "</svg>";
}
/** casque Couronne : la matière de la coque (or ciselé, velours rouge ou noir laqué) */
function defsCasqueCouronne(u, st) {
  if (st === "B") return legLg(u, "m", [[0, "#FF5A6E"], [.25, "#C8142A"], [.6, "#7A0A1C"], [.78, "#B0122A"], [1, "#3A030C"]], 'x1="0" y1="0" x2=".3" y2="1"');
  if (st === "C") return legLg(u, "m", [[0, "#3A4160"], [.3, "#141826"], [.7, "#07080E"], [1, "#000"]], 'x1="0" y1="0" x2=".3" y2="1"');
  return legLg(u, "m", [[0, "#FFF8D6"], [.16, "#FFD95C"], [.36, "#A86E10"], [.5, "#FFE79A"], [.68, "#D49A26"], [.86, "#8A5A0C"], [1, "#4A2C05"]], 'x1="0" y1="0" x2=".3" y2="1"');
}
function decoCasqueCouronne(u, st) {
  if (st === "B") return '<path d="M-17 1.4C-6-4.6 7-8.6 23-9.6" stroke="#4A2C05" stroke-width="4.6" fill="none"/><path d="M-17 1.4C-6-4.6 7-8.6 23-9.6" stroke="url(#' + u + 'cro)" stroke-width="3.2" fill="none"/>' +
    '<path d="M-17 1.4C-6-4.6 7-8.6 23-9.6" stroke="#FFFDF0" stroke-width="1" fill="none" stroke-dasharray=".1 2.4" stroke-linecap="round"/>' +
    '<path d="M-17 6.6C-6 .6 7-3.4 23-4.4" stroke="#F7CF55" stroke-width=".9" fill="none" opacity=".9"/>';
  if (st === "C") return '<path class="leg-neon" d="M-17 1.4C-6-4.6 7-8.6 23-9.6" stroke="#FFD84A" stroke-width="1.5" fill="none" style="filter:drop-shadow(0 0 1.4px #FFB800)"/><path d="M-17 4.6C-6-1.4 7-5.4 23-6.4" stroke="#3BE8FF" stroke-width=".7" fill="none" opacity=".9" style="filter:drop-shadow(0 0 1px #3BE8FF)"/>' +
    '<path d="M-13-8-7-12-2-10" stroke="#FFD84A" stroke-width=".7" fill="none" opacity=".8"/>';
  return '<path d="M-17 3C-6-3 7-7 23-8" stroke="#7A4A0C" stroke-width=".8" fill="none" stroke-dasharray="1.2 1.2" opacity=".8"/>' +
    '<path d="M-17 7C-6 1 7-3 23-4" stroke="#5E3A07" stroke-width="2.4" fill="none"/><path d="M-17 7C-6 1 7-3 23-4" stroke="#FFE79A" stroke-width="1" fill="none"/>' +
    '<g transform="translate(-8 -6.4)"><polygon points="0,-3 2.6,-1.4 2.6,1.4 0,3 -2.6,1.4 -2.6,-1.4" fill="url(#' + u + 'crgr)" stroke="#5A0018" stroke-width=".5"/><path d="M-1.4-.6-.4-1.8" stroke="#fff" stroke-width=".6"/></g>';
}
/** la couronne au-dessus du casque (posée de biais), dans le repère du casque */
function couronneSurCasque(u, st) {
  return '<defs>' + legLg(u, "cro", LEG_OR) + legRg(u, "crgr", [[0, "#FFB3BE"], [.45, "#E0113F"], [1, "#5A0018"]]) + "</defs>" +
    '<g transform="translate(-12.6 -37.6) rotate(-7 13 10) scale(.26)">' + couronneLegende(u + "cr", st) + "</g>";
}
/** 🎅 plaque Roi de Noël 2026 (plus de couronne : elle est au millionnaire) · A sapin d'or étoilé · B bonnet du Père Noël · C étoile du berger sur houx */
function iconeRoiNoel(st) {
  const u = "rn" + (++LEG_UID), s = '<svg class="pl-ico leg-' + st + '" viewBox="0 0 20 20" aria-hidden="true"><defs>' + legDefs(u) + "</defs>";
  const fe = (x, y, a, f) => '<path d="M0-3.2C.9-2.5 1.7-2.6 2.1-2.4 1.6-1.6 2-.7 2.4 0 1.6.2 1.2 1 1.1 1.8.5 1.4 0 2.6 0 3.2 0 2.6-.5 1.4-1.1 1.8-1.2 1-1.6.2-2.4 0-2-.7-1.6-1.6-2.1-2.4-1.7-2.6-.9-2.5 0-3.2Z" transform="translate(' + x + " " + y + ") rotate(" + a + ')" fill="' + f + '" stroke="#5E3A07" stroke-width=".3"/>';
  if (st === "B") return s + '<circle cx="10" cy="10" r="9.3" fill="#0F4A2C" stroke="url(#' + u + 'o)" stroke-width="1.4"/>' +
    '<path d="M4.4 12.4C5 7.6 8 4 12.4 3.6 15.4 3.4 17 5.2 16.6 8.4 15.8 6.8 14.6 6.4 13.4 7 14.4 8.6 15 10.4 15.2 12.4Z" fill="url(#' + u + 've)" stroke="#4A0410" stroke-width=".5"/>' +
    '<path d="M3.6 12.2Q10 10.4 16.2 12.2L16.2 14.8Q10 13 3.6 14.8Z" fill="#FFFDF6" stroke="#B8AE98" stroke-width=".4"/><circle cx="16.4" cy="8.8" r="2" fill="#FFFDF6" stroke="#B8AE98" stroke-width=".4"/><circle cx="15.8" cy="8.2" r=".6" fill="#fff"/>' +
    '<path d="M7 6.6C8.4 5 10.4 4.2 12.2 4.2" stroke="#FF8A96" stroke-width=".6" fill="none" opacity=".8"/>' + legEclat(5, 5, 1.6) + "</svg>";
  if (st === "C") return s + '<circle cx="10" cy="10" r="9.3" fill="#0B1A3A" stroke="url(#' + u + 'o)" stroke-width="1.4"/>' +
    '<path d="M10 1.8L11.1 7.4 15.6 5.8 12.4 9 16.6 10.6 12 11.4 10 15.8 8 11.4 3.4 10.6 7.6 9 4.4 5.8 8.9 7.4Z" fill="url(#' + u + 'o)" stroke="#5E3A07" stroke-width=".35" style="filter:drop-shadow(0 0 1.2px #FFD84A)"/><circle cx="10" cy="9.6" r="1.1" fill="#FFFDF0"/>' +
    fe(7, 16.2, -60, "#2E8B57") + fe(13, 16.2, 60, "#2E8B57") + '<circle cx="10" cy="16.6" r="1" fill="#E0213A" stroke="#5A0018" stroke-width=".3"/></svg>';
  // A · sapin d'or : trois étages ciselés, boules rubis et saphir, étoile au sommet, sur l'émail rouge cerclé d'or
  return s + '<circle cx="10" cy="10" r="9.3" fill="url(#' + u + 've)" stroke="url(#' + u + 'o)" stroke-width="1.4"/>' +
    '<path d="M10 3.4L13 7.6H11.8L14.8 11.4H13.2L16.4 15.4H3.6L6.8 11.4H5.2L8.2 7.6H7Z" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width=".45" stroke-linejoin="round"/>' +
    '<path d="M10 3.4 7.4 7.4M9 7.8 5.8 11.6M8 11.6 4.4 15.2" stroke="#FFFBE6" stroke-width=".45" opacity=".85"/><rect x="9" y="15.4" width="2" height="1.8" fill="#5E3A07"/>' +
    '<circle cx="11.6" cy="9.8" r=".85" fill="url(#' + u + 'gr)"/><circle cx="8.2" cy="13" r=".85" fill="url(#' + u + 'gs)"/><circle cx="12.8" cy="13.8" r=".85" fill="url(#' + u + 'gr)"/>' +
    '<path class="leg-eclat" d="M10 .6L10.7 2.5 12.6 3.2 10.7 3.9 10 5.8 9.3 3.9 7.4 3.2 9.3 2.5Z" fill="#FFFDF0" stroke="#9A6716" stroke-width=".25"/></svg>';
}
/** 🎅 finition Houx d'or · A houx d'or massif · B houx émeraude serti d'or · C houx lumineux (néon) */
function finitionHoux(u, st) {
  const feuille = "M0-5.2C1.2-4.4 2.3-4.6 2.9-4.2 2.3-3 2.9-1.6 3.4-.4 2.3-.2 1.8 1 1.7 2.2 1 1.8.3 3.6 0 5.2-.3 3.6-1 1.8-1.7 2.2-1.8 1-2.3-.2-3.4-.4-2.9-1.6-2.3-3-2.9-4.2-2.3-4.6-1.2-4.4 0-5.2Z";
  const defs = '<defs>' + legLg(u, "ho", LEG_OR) + legLg(u, "hv", [[0, "#6FD39A"], [.5, "#1E8A4A"], [1, "#0A3A1E"]]) + legRg(u, "hb", [[0, "#FFB3BE"], [.4, "#E0113F"], [1, "#5A0018"]]) + "</defs>";
  const brin = (x, y, a, sens) => {   // une branche : 3 feuilles et 3 baies
    const f = (dx, dy, r) => {
      const t = 'transform="translate(' + (x + dx).toFixed(1) + " " + (y + dy).toFixed(1) + ") rotate(" + (a + r) + ')"';
      if (st === "B") return '<path d="' + feuille + '" ' + t + ' fill="url(#' + u + 'hv)" stroke="#F7CF55" stroke-width=".55"/><path d="M0-4.6V4.6" ' + t + ' stroke="#F7CF55" stroke-width=".35"/>';
      if (st === "C") return '<path class="leg-neon" d="' + feuille + '" ' + t + ' fill="#0A1F14" stroke="#4DFF9A" stroke-width=".7" style="filter:drop-shadow(0 0 1.2px #2BFF7A)"/>';
      return '<path d="' + feuille + '" ' + t + ' fill="url(#' + u + 'ho)" stroke="#4A2C05" stroke-width=".5"/><path d="M0-4.6V4.6" ' + t + ' stroke="#FFF6CC" stroke-width=".4" opacity=".9"/>';
    };
    const b = (dx, dy) => st === "C" ? '<circle cx="' + (x + dx).toFixed(1) + '" cy="' + (y + dy).toFixed(1) + '" r="1.3" fill="#FF4060" style="filter:drop-shadow(0 0 1.4px #FF2A4A)"/>'
      : '<circle cx="' + (x + dx).toFixed(1) + '" cy="' + (y + dy).toFixed(1) + '" r="1.45" fill="url(#' + u + 'hb)" stroke="#4A0010" stroke-width=".35"/><circle cx="' + (x + dx - .45).toFixed(1) + '" cy="' + (y + dy - .45).toFixed(1) + '" r=".42" fill="#fff"/>';
    return f(-3.4 * sens, -1, -55 * sens) + f(3.4 * sens, -1.6, 50 * sens) + f(0, -4.6, 0) + b(-.9, 1.6) + b(1.1, 1.8) + b(.1, 0);
  };
  const lis = st === "C" ? '<path class="leg-neon" d="' + COQUE + '" fill="none" stroke="#4DFF9A" stroke-width="1.2" style="filter:drop-shadow(0 0 1.6px #2BFF7A)"/><path d="' + COQUE + '" fill="none" stroke="#FF4060" stroke-width=".5" stroke-dasharray=".1 3" stroke-linecap="round" style="filter:drop-shadow(0 0 1px #FF2A4A)"/>'
    : '<path d="' + COQUE + '" fill="none" stroke="#4A2C05" stroke-width="2.8"/><path d="' + COQUE + '" fill="none" stroke="url(#' + u + 'ho)" stroke-width="1.6"/>';
  return defs + lis + brin(-12.4, 10.4, -15, 1) + brin(15.6, 10.6, 15, -1) +
    (st === "C" ? legEclat(3, -23, 2.2) : legEclat(3, -23, 2.4) );
}
/** 💸 klaxon Pluie de billets (vignette de l'écurie) · A cor d'or et billets · B cor d'or au pavillon de velours · C cor néon et pièces lumineuses */
function klaxonBillets(st) {
  const u = "kb" + (++LEG_UID), billet = (x, y, a, f) => '<g transform="translate(' + x + " " + y + ") rotate(" + a + ')"><rect x="-4.4" y="-2.5" width="8.8" height="5" rx=".6" fill="' + (f || "#5FBF6A") + '" stroke="#1B5528" stroke-width=".45"/><rect x="-3.4" y="-1.6" width="6.8" height="3.2" rx=".4" fill="none" stroke="#E8FFE0" stroke-width=".35"/><circle r="1" fill="#E8FFE0"/></g>';
  const piece = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + u + 'o)" stroke="#5E3A07" stroke-width=".4"/><text x="' + x + '" y="' + (y + r * .42) + '" text-anchor="middle" style="font:800 ' + (r * 1.3).toFixed(1) + 'px sans-serif;fill:#7A4A0C">€</text>';
  const cor = st === "C" ? '<path class="leg-neon" d="M3 14.2H10C13 14.2 16.4 11.4 19 8.6 20 7.6 21.2 6.8 22 6.8V25.2C21.2 25.2 20 24.4 19 23.4 16.4 20.6 13 17.8 10 17.8H3Z" fill="#FFD84A" fill-opacity=".16" stroke="#FFD84A" stroke-width="1.1" stroke-linejoin="round" style="filter:drop-shadow(0 0 1.2px #FFB800)"/>'
    : '<path d="M3 14.2H10C13 14.2 16.4 11.4 19 8.6 20 7.6 21.2 6.8 22 6.8V25.2C21.2 25.2 20 24.4 19 23.4 16.4 20.6 13 17.8 10 17.8H3Z" fill="url(#' + u + 'o)" stroke="#4A2C05" stroke-width=".9" stroke-linejoin="round"/><path d="M4 15H10.4C13.4 15 16.4 12.4 19.6 9.2" stroke="#FFFBE6" stroke-width=".7" fill="none" opacity=".85"/>' +
      (st === "B" ? '<ellipse cx="22" cy="16" rx="2.2" ry="9.2" fill="url(#' + u + 've)" stroke="#4A2C05" stroke-width=".7"/>' : '<ellipse cx="22" cy="16" rx="1.8" ry="9.2" fill="#7A4A0C" stroke="#4A2C05" stroke-width=".6"/>') + legGemme(u, 7, 16, 1.6, "r");
  return '<svg class="kl-svg leg-' + st + '" viewBox="0 0 32 32" width="1.25em" height="1.25em" role="img" aria-label="Pluie de billets"><defs>' + legDefs(u) + "</defs>" + cor +
    (st === "C" ? [[25.5, 8, 2.2], [28.5, 15, 1.8], [25.5, 23.5, 2.2], [30, 27, 1.4]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#FFD84A" stroke-width=".9" style="filter:drop-shadow(0 0 1.4px #FFB800)"/><path d="M' + (x - r * .4) + " " + y + "H" + (x + r * .4) + '" stroke="#FFD84A" stroke-width=".6"/>').join("")
      : billet(26, 7.6, -24) + billet(27.6, 16.4, 8, "#6FCB78") + billet(25.4, 25, 30) + piece(29.4, 11.4, 1.9) + piece(29.6, 22, 1.6)) + "</svg>";
}
/** 👑 la carte « La Couronne d'épice » : la couronne en couleurs, un halo de rayons et des éclats (au lieu du dessin plat doré) */
function artCarteMillion(id, taille) {
  const u = "cm" + id + taille + (++LEG_UID), st = STYLES_LEGENDE.carte || "A";
  const halo = st === "C" ? legRg(u, "h", [[0, "#FFD84A", .55], [.5, "#FF3BD4", .18], [1, "#3BE8FF", 0]], 'cx=".5" cy=".5" r=".5"') : legRg(u, "h", [[0, "#FFF6CC", .85], [.45, "#F7CF55", .35], [1, "#F7CF55", 0]], 'cx=".5" cy=".5" r=".5"');
  const rayons = '<g opacity="' + (st === "C" ? .5 : .55) + '">' + Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9; return '<path d="M50 50L' + (50 + Math.cos(a - .06) * 46).toFixed(1) + " " + (50 + Math.sin(a - .06) * 46).toFixed(1) + "L" + (50 + Math.cos(a + .06) * 46).toFixed(1) + " " + (50 + Math.sin(a + .06) * 46).toFixed(1) + 'Z" fill="' + (st === "C" ? (i % 2 ? "#3BE8FF" : "#FFD84A") : "#FFF1B0") + '"/>'; }).join("") + "</g>";
  return "<defs>" + halo + '</defs><circle cx="50" cy="50" r="44" fill="url(#' + u + 'h)"/>' + rayons +
    '<g transform="translate(13 22) scale(.74)">' + couronneLegende(u + "c", st) + "</g>" +
    legEclat(20, 26, 3) + legEclat(82, 34, 2.4) + legEclat(76, 18, 1.8) + legEclat(24, 74, 2);
}
/** livrée Or vivant (dessin 2D) : la peinture */
function defsOrVivant(u, st) {
  if (st === "C") return legLg(u, "m", [[0, "#3A4160"], [.3, "#161A28"], [.6, "#07080E"], [1, "#000"]], 'x1="0" y1="0" x2="0" y2="1"');
  return legLg(u, "m", [[0, "#FFF8D6"], [.16, "#FFD95C"], [.36, "#A86E10"], [.5, "#FFE79A"], [.68, "#D49A26"], [.86, "#8A5A0C"], [1, "#4A2C05"]], 'x1="0" y1="0" x2="0" y2="1"');
}
/** livrée Or vivant (dessin 2D) : ce qui se pose sur la caisse (gravures, velours ou filets néon) + l'emblème couronne sur le capot moteur */
function habillageOrVivant(u, st) {
  const embleme = '<g transform="translate(152 79) scale(.21)">' + couronneLegende(u + "lc", st) + "</g>";
  if (st === "B") return '<path d="M40 101C150 93 300 93 470 101V111C300 103 150 103 40 111Z" fill="url(#' + u + 'lvv)"/><path d="M40 101C150 93 300 93 470 101M40 111C150 103 300 103 470 111" stroke="#FFE79A" stroke-width="1.4" fill="none"/>' +
    '<defs>' + legRg(u, "lvv", [[0, "#FF5A6E"], [.5, "#B0122A"], [1, "#4A0410"]], 'cx=".5" cy=".3" r=".9"') + "</defs>" + embleme;
  if (st === "C") return '<path class="leg-neon" d="M40 101C150 93 300 93 470 101" stroke="#FFD84A" stroke-width="2.2" fill="none" style="filter:drop-shadow(0 0 3px #FFB800)"/><path d="M60 92C160 82 260 84 330 90" stroke="#3BE8FF" stroke-width="1" fill="none" opacity=".9" style="filter:drop-shadow(0 0 2px #3BE8FF)"/>' + embleme;
  return '<defs>' + legDefs(u + "lg") + '</defs><g fill="none" stroke="#7A4A0C" stroke-width="1.5" opacity=".85"><path d="M130 100C140 88 158 88 162 98S150 110 146 102"/><path d="M162 98C176 84 200 84 214 94"/><path d="M300 98C312 88 330 88 334 98S322 110 318 102"/><path d="M334 98C350 86 372 90 386 100"/></g>' +
    '<path d="M40 104C150 96 300 96 470 104" stroke="#5E3A07" stroke-width="3" fill="none"/><path d="M40 104C150 96 300 96 470 104" stroke="#FFE79A" stroke-width="1.2" fill="none"/>' +
    legGemme(u + "lg", 120, 102.4, 3.4, "r") + legGemme(u + "lg", 238, 100.2, 3.4, "e") + legGemme(u + "lg", 352, 100.6, 3.4, "s") + legEclat(200, 86, 4) + legEclat(420, 104, 3) + embleme;
}
/** 🎅 livrée Roi de Noël (dessin 2D) · A ruban d'or ciselé et houx d'or · B bordure d'hermine et ceinture d'or (le manteau du Père Noël) · C guirlande lumineuse */
function habillageRoiNoelStyle(u, st) {
  const fe = (x, y, a, s, f, tr) => '<path d="M0-7.6C1.8-6.4 3.4-6.6 4.2-6.2 3.4-4.4 4.2-2.4 5-.6 3.4-.3 2.6 1.4 2.4 3.2 1.4 2.6.4 5.2 0 7.6-.4 5.2-1.4 2.6-2.4 3.2-2.6 1.4-3.4-.3-5-.6-4.2-2.4-3.4-4.4-4.2-6.2-3.4-6.6-1.8-6.4 0-7.6Z" transform="translate(' + x + " " + y + ") rotate(" + a + ") scale(" + (s || 1) + ')" fill="' + f + '" stroke="' + (tr || "#4A2C05") + '" stroke-width=".9"/>';
  const baie = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="url(#' + u + 'rb)" stroke="#4A0010" stroke-width=".7"/><circle cx="' + (x - 1) + '" cy="' + (y - 1) + '" r=".9" fill="#fff"/>';
  const defs = "<defs>" + legLg(u, "ro", LEG_OR, 'x1="0" y1="0" x2="0" y2="1"') + legRg(u, "rb", [[0, "#FFB3BE"], [.4, "#E0113F"], [1, "#5A0018"]]) + "</defs>";
  if (st === "B") return defs + '<path d="M40 106C150 99 300 99 470 106V114C300 107 150 107 40 114Z" fill="#FFFDF6"/><path d="M40 106C150 99 300 99 470 106" stroke="#D9D0BC" stroke-width="1.4" fill="none"/>' +
    [80, 140, 200, 300, 360, 420].map(x => '<path d="M' + x + ' 104.4l1.4 3.4-1.4 2.2-1.4-2.2z" fill="#15171B"/>').join("") +
    '<path d="M40 92C150 84 300 84 470 92V98C300 90 150 90 40 98Z" fill="#15171B"/><rect x="232" y="84" width="20" height="14" rx="2" fill="none" stroke="url(#' + u + 'ro)" stroke-width="3.4"/>' + legEclat(176, 70, 4) + legEclat(360, 80, 3);
  if (st === "C") return defs + '<path d="M40 96C100 104 160 104 220 96S340 88 470 98" stroke="#1E3A26" stroke-width="1.4" fill="none"/>' +
    [60, 92, 124, 156, 188, 220, 252, 284, 316, 348, 380, 412, 444].map((x, i) => { const y = 96 + Math.sin(i * .9) * 4 + 3, c = ["#FF3B4E", "#FFD84A", "#4DFF9A"][i % 3]; return '<ellipse class="leg-lampe" style="animation-delay:' + (i % 3) * .5 + 's;filter:drop-shadow(0 0 3px ' + c + ')" cx="' + x + '" cy="' + y.toFixed(1) + '" rx="3" ry="4" fill="' + c + '"/>'; }).join("");
  return defs + '<path d="M40 100C150 92 300 92 470 100V109C300 101 150 101 40 109Z" fill="url(#' + u + 'ro)" stroke="#4A2C05" stroke-width=".8"/><path d="M40 101.4C150 93.4 300 93.4 470 101.4" stroke="#FFFBE6" stroke-width="1" fill="none"/>' +
    fe(336, 98, -38, 1, "url(#" + u + "ro)") + fe(356, 98, 40, 1, "url(#" + u + "ro)") + fe(346, 88, 0, .9, "url(#" + u + "ro)") + baie(342, 101) + baie(350, 103) + baie(346, 95) +
    legEclat(120, 70, 4) + legEclat(330, 76, 3.4) + legEclat(400, 92, 2.6);
}

/* ---------- Casque : coque brillante, visière fumée (irisée pour les plus rares), décor selon le modèle ---------- */
/* v20.48 (Théo : « le casque est mal foutu ») · un vrai casque de pilote, de profil vers la droite : coque ovale qui descend sur la nuque,
   mentonnière avancée, grande visière avec son joint et son pivot, prises d'air sur le dessus, petit aileron arrière, bourrelet de nuque. */
const COQUE = "M-14 9.4C-17.2 3.8-17.6-4.4-13.6-10.6C-9.6-16.8-2.6-19.8 4.8-19.4C13-18.9 19.4-13.6 21.2-5.8C21.9-2.8 22 .8 21.2 3.8L20.2 7.6C19.6 10 17.8 11.4 15.4 11.6L-10.6 11.8C-12.2 11.8-13.3 11-14 9.4Z";
const VISIERE = "M3.4-8.8C9.8-11.6 16.9-11 21.4-6.3C21.9-3.9 21.9-1.4 21.5.7C15.2 2.1 8.8 1.9 4.3.3C2.5-2.6 2.3-6.3 3.4-8.8Z";
function casqueForme(u, m, c, fin, lead, tn) {   // tn (v20.70) = { casque, finition } : couleurs choisies (🎨), sinon celles d'origine
  const iri = ["holo", "couronne", "chrome", "etoile", "foudre", "glace", "galaxie", "fracture"].includes(m), orv = m === "couronne" || m === "phenix" || m === "empereur" || m === "anneau" || m === "hoplite";
  const defs = '<defs>' + defsMotif(u, m, c) + '<clipPath id="' + u + 'k"><path d="' + COQUE + '"/></clipPath>' +
    '<radialGradient id="' + u + 'h" cx=".32" cy=".16" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".28" stop-color="#fff" stop-opacity=".16"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
    '<linearGradient id="' + u + 'v" x1="0" y1="0" x2="1" y2="1">' + (orv ? '<stop offset="0" stop-color="#FFE596"/><stop offset=".5" stop-color="#7A4A0C"/><stop offset="1" stop-color="#F7CF55"/>'
      : iri ? '<stop offset="0" stop-color="#7FE8FF"/><stop offset=".45" stop-color="#6A4BFF"/><stop offset=".75" stop-color="#FF6BB5"/><stop offset="1" stop-color="#FFC15E"/>'
      : '<stop offset="0" stop-color="#4a5466"/><stop offset=".45" stop-color="#090b0f"/><stop offset="1" stop-color="#232a38"/>') + "</linearGradient></defs>";
  let deco = {
    uni: '<path d="M-17 1C-6-5 7-9 23-10" stroke="#fff" stroke-width="3.4" fill="none"/><path d="M-17 5C-6-1 7-5 23-6" stroke="#11151B" stroke-width="1.2" fill="none" opacity=".55"/>',
    carbone: '<path d="M-17 2C-6-4 7-8 23-9" style="stroke:' + c + '" stroke-width="2.6" fill="none"/>',
    eclair: '<path d="M-10-17-15 0-7-2-12 12 4-6-4-5 2-17Z" fill="#FFD84A" stroke="#7A5300" stroke-width=".9"/>',
    damier: '<path d="M-17 3C-6-3 7-7 23-8" style="stroke:' + c + '" stroke-width="3.2" fill="none"/>',
    tortue: "",
    chrome: '<path d="M-17 2C-6-4 7-8 23-9" stroke="#11151B" stroke-width="1.4" fill="none" opacity=".5"/>',
    etoile: '<path d="M-17 4C-6-2 7-6 23-7" stroke="#F7CF55" stroke-width="2.4" fill="none"/><path d="M-5-15-3-9.6 2.6-9.4-1.8-6 0-.6-5-3.8-10-.6-8.2-6-12.6-9.4-7-9.6Z" fill="#FFD84A" stroke="#8A5A10" stroke-width=".7"/>',
    holo: '<path d="M-17 2C-6-4 7-8 23-9" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>',
    couronne: STYLES_LEGENDE.casque ? decoCasqueCouronne(u, STYLES_LEGENDE.casque) : '<path d="M-17 3C-6-3 7-7 23-8" stroke="#11151B" stroke-width="1.6" fill="none" opacity=".45"/>',
    foudre: '<g fill="#5CE1FF" stroke="#E6FBFF" stroke-width=".5"><path d="M-12-16-16-3-10-4.5-14 9-3-6.5-9-5.5-5-16Z"/><path d="M0 2-3 9 1 8.4-1 13 5 6.8 1.5 7.2 4 2Z" opacity=".85"/></g><path d="M-17 4C-6-2 7-6 23-7" stroke="#5CE1FF" stroke-width="1" fill="none" opacity=".7"/>',
    phenix: '<path d="M-15 6C-9-2-2-9 8-13C2-8-1-3 0 2C3-4 7-7 13-9C8-4 6 1 7 6Z" fill="#FFF1B0" opacity=".85"/><path d="M-15 6C-9 0-3-5 4-8" stroke="#7A0B10" stroke-width="1" fill="none" opacity=".6"/>',
    glace: '<g stroke="#fff" stroke-width=".7" fill="none" opacity=".9"><path d="M-12-12-7-6-9 0M-7-6-1-8M-9 0-4 4 2 2M-4 4-6 10"/><path d="M8 4 12 8 16 6M12 8 11 12" opacity=".7"/></g>',
    galaxie: '<path d="M-14 2C-8-8 6-12 14-6C6-8-4-5-8 2C-4-2 4-3 8 1" stroke="#FFB8F0" stroke-width="1.2" fill="none" opacity=".75"/><circle cx="-4" cy="-6" r="1.2" fill="#fff"/><circle cx="10" cy="5" r=".9" fill="#B9E6FF"/>',
    // v20.46 · l'Éclaireur : capuche de cape verte (plis), sangle de cuir, insigne aux deux ailes (blanche et bleue) dessiné par nous
    eclaireur: '<path d="M-15 8C-12-4-4-12 6-14M-11 11C-8 0-1-7 8-9" stroke="#0E2414" stroke-width="1.1" fill="none" opacity=".55"/><path d="M-17 4.5C-6-1.5 7-5.5 23-6.5" stroke="#6B4423" stroke-width="2.4" fill="none"/><path d="M-17 4.5C-6-1.5 7-5.5 23-6.5" stroke="#C99A5B" stroke-width=".6" fill="none" stroke-dasharray="1.5 1.5"/>' +
      '<g transform="translate(-5.5 -6)"><path d="M0 -5.2L4.8 -3.2V1.4C4.8 4.2 2.6 6 0 7 -2.6 6-4.8 4.2-4.8 1.4V-3.2Z" fill="#F4EBD6" stroke="#5A3A1C" stroke-width=".6"/>' +
      '<path d="M-.3 4.6C-1.4 2.6-3.8 1.2-4 -2.2-2.8-.8-1.6-.6-1.2-1.6-2.2-2-2.6-3-2.6-3.8-1.4-2.4-.6-2.2-.3-1.6Z" fill="#FFFFFF" stroke="#7D8794" stroke-width=".35"/>' +
      '<path d="M.3 4.6C1.4 2.6 3.8 1.2 4 -2.2 2.8-.8 1.6-.6 1.2-1.6 2.2-2 2.6-3 2.6-3.8 1.4-2.4.6-2.2.3-1.6Z" fill="#2F6FD6" stroke="#173B78" stroke-width=".35"/></g>',
    // v20.46 · la Toque : coque blanche, foulard tricolore (Paris), la toque plissée est posée au-dessus (après la visière)
    toque: '<path d="M-17 3.6C-6-2.4 7-6.4 23-7.4" stroke="#1F4FA8" stroke-width="1.5" fill="none"/><path d="M-17 5.4C-6-.6 7-4.6 23-5.6" stroke="#FFFFFF" stroke-width="1.5" fill="none"/><path d="M-17 7.2C-6 1.2 7-2.8 23-3.8" stroke="#D62839" stroke-width="1.5" fill="none"/>',
    // v20.61 · 💍 l'Anneau gravé : un anneau d'or qui fait le tour de la coque, et son inscription de feu (des signes à nous, qui rougeoient)
    anneau: '<path d="M-17 2C-6-4 7-8 23-9" stroke="#5A3606" stroke-width="5.2" fill="none"/><path d="M-17 2C-6-4 7-8 23-9" stroke="#F7CF55" stroke-width="3.8" fill="none"/><path d="M-17 1C-6-5 7-9 23-10" stroke="#FFF3B8" stroke-width=".6" fill="none" opacity=".8"/>' +
      '<path class="cq-runes" d="M-16 2.4C-5-3.6 8-7.6 23-8.6" stroke="#FF5A1A" stroke-width="1.1" fill="none" stroke-dasharray="1.8 .6 .5 .7 1.2 .9 .4 .6" style="filter:drop-shadow(0 0 1.2px #FF9A3A)"/>',
    // 🌌 Pilote rebelle : coque orange, deux bandes blanches, l'écusson rond (oiseau stylisé, dessiné par nous)
    rebelle: '<path d="M-17-1.6C-6-7.6 7-11.6 23-12.6" stroke="#FFFFFF" stroke-width="2.4" fill="none"/><path d="M-17 4.4C-6-1.6 7-5.6 23-6.6" stroke="#FFFFFF" stroke-width="2.4" fill="none"/><path d="M-17 1.4C-6-4.6 7-8.6 23-9.6" stroke="#B8321A" stroke-width="1.2" fill="none"/>' +
      '<path d="M-15 8.5H6M-15 10H4" stroke="#FFFFFF" stroke-width=".7" stroke-dasharray="1.4 1" opacity=".8"/>' +
      '<g transform="translate(-7.5 -8.4)"><circle r="3.9" fill="#FFFFFF" stroke="#7A260C" stroke-width=".6"/><path d="M-3-1.4C-2-.2-1 .6 0 2.2 1 .6 2-.2 3-1.4 1.6-.9.8-.9 0 .2-.8-.9-1.6-.9-3-1.4Z" fill="#C8321E"/><path d="M0-.4-.7-2.2 0-2.9.7-2.2Z" fill="#C8321E"/></g>',
    // ⛵ Casque d'Ulysse : bronze martelé, nasal et couvre-joue gravés, frise grecque ; la crête de crin rouge est posée au-dessus (après la visière)
    hoplite: '<path d="M2.6-12.4C.4-6.4.4-.4 3.6 6.4M5.6 6.6C7.6 8.2 10.6 9 14 8.8" stroke="#4A2A0C" stroke-width="1.1" fill="none" opacity=".75"/>',
    // 🌀 Éclats du multivers : la coque se fend, chaque éclat garde un autre univers (magenta, cyan) ; des fragments s'en détachent
    fracture: '<path d="M-6-4 0-12 6-10 3-2Z" fill="#3BE8FF" opacity=".28"/><path d="M-8 3 0 6-2 11-11 9Z" fill="#FF3BD4" opacity=".3"/><path d="M-15-6-6-4-8 3-15 2Z" fill="#F7F24A" opacity=".14"/>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="cq-faille" d="M-15-8-6-4-8 3 0 6 6 2 13 7M-6-4 0-12 6-10M0 6-2 11M-8 3-15 2" stroke="#FF3BD4" stroke-width="1.2" style="filter:drop-shadow(0 0 1.3px #FF3BD4)"/>' +
      '<path d="M-14.3-8.7-5.3-4.7-7.3 2.3.7 5.3 6.7 1.3 13.7 6.3" stroke="#3BE8FF" stroke-width=".7" opacity=".95"/></g>',
    // v20.68 · casques de départ (neutres) : Rayé (deux bandes de course sur le dessus), Bicolore (bas blanc, filet sombre), Pois (pois blancs)
    raye: '<path d="M-17.4-7.6C-11.4-15.4-2.6-19.2 5-19C12.2-18.6 17.8-15 20.6-9.4" stroke="#FFFFFF" stroke-width="3.4" fill="none"/><path d="M-16.2-3.4C-10.2-10.6-2.2-14.2 5-14C11.4-13.7 16.2-10.8 19.2-6.4" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>' +
      '<path d="M-17.4-5.6C-11.4-13.2-2.6-16.8 5-16.6C12-16.2 17.4-12.8 20.2-7.6" stroke="#11151B" stroke-width=".6" fill="none" opacity=".35"/>',
    bicolore: '<path d="M-21 2.6C-8-4.2 6-7.4 25-8.2V14H-21Z" fill="#F4F6F8"/><path d="M-21 2.6C-8-4.2 6-7.4 25-8.2" stroke="#11151B" stroke-width="1.3" fill="none"/><path d="M-21 4.4C-8-2.4 6-5.6 25-6.4" stroke="#11151B" stroke-width=".5" fill="none" opacity=".35"/>',
    pois: [[-11.5, -8.5, 2.3], [-4.6, -13.6, 1.9], [-13.4, 1.6, 2], [-5.4, -3.2, 2.5], [1.2, 6.4, 1.8], [-7.8, 7.4, 1.6], [9.4, 7.6, 1.5], [1.6, -15.8, 1.3], [-15.6, -4.2, 1.2]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFFFFF" stroke="#11151B" stroke-width=".35" stroke-opacity=".35"/>').join(""),
    empereur: '<path d="M-17 1C-6-5 7-9 23-10" stroke="#F7CF55" stroke-width="3" fill="none"/><path d="M-17 4.4C-6-1.6 7-5.6 23-6.6" stroke="#F7CF55" stroke-width=".9" fill="none" opacity=".8"/><path d="M-6-14-4.6-10.6-1-10.4-3.8-8.2-2.8-4.8-6-6.8-9.2-4.8-8.2-8.2-11-10.4-7.4-10.6Z" fill="#FFE596" stroke="#7A5300" stroke-width=".5"/>'
  }[m] || "";
  if (tn && tn.casque && (m === "raye" || m === "bicolore")) { deco = deco.replace(m === "raye" ? /#FFFFFF/g : /#F4F6F8/g, tn.casque); if (m === "bicolore" && tn.casque === TEINTES.noir[1]) deco = deco.replace(/stroke="#11151B"/g, 'stroke="#9AA3AE"'); }   // v20.70 · 🎨
  const brille = ["chrome", "couronne", "empereur", "glace", "holo", "etoile", "foudre", "galaxie", "phenix", "anneau", "rebelle", "hoplite"].includes(m) ? '<path class="cq-brille" d="M-34-30H-28L-40 16H-46Z" fill="#fff" opacity=".55"/>' : "";
  const dor = !!(tn && tn.casque && moisOrMJ("casque", m));   // ⭐ B : la version or du casque du monde (meilleur du mois) : la coque et son décor passés à l'or, la visière intacte
  return defs + (dor ? '<filter id="' + u + 'dor" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + OR_MATRICE + '"/></filter><g filter="url(#' + u + 'dor)">' : "") + '<path d="' + COQUE + '" style="' + remplissage(u, m, c) + '"/>' +
    '<g clip-path="url(#' + u + 'k)">' + deco + '<path d="' + COQUE + '" fill="url(#' + u + 'h)"/>' + brille + "</g>" + (dor ? "</g>" : "") +
    // aileron arrière (gurney), prises d'air du dessus, mentonnière et ses ouïes
    '<path d="M-15.2-7-18.6-8.4-18-11.2-14.4-10.4Z" style="' + remplissage(u, m, c) + '"/><path d="M-15.2-7-18.6-8.4-18-11.2-14.4-10.4Z" fill="#000" opacity=".35"/><path d="M-18.6-8.4-18-11.2" stroke="#0b0d11" stroke-width=".9" stroke-linecap="round"/>' +
    '<path d="M-7.4-15.6l3.8-1.8M-.8-18.2l4-.6" stroke="#0b0d11" stroke-width="1.7" stroke-linecap="round" opacity=".75"/><path d="M-7-14.9l3.2-1.5M-.6-17.5l3.4-.5" stroke="#fff" stroke-width=".5" stroke-linecap="round" opacity=".35"/>' +
    '<path d="M13.4 6.2l.4-2.2M16 5.8l.4-2.2M18.6 5.2l.4-2" stroke="#0b0d11" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>' +
    // visière : joint sombre, verre (fumé, irisé ou doré), reflet, pivot
    '<path d="' + VISIERE + '" fill="#0b0d11" stroke="#0b0d11" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="' + VISIERE + '" fill="url(#' + u + 'v)"/>' +
    '<path d="M6-7.4C11-9.2 16.4-8.6 19.6-5.4" stroke="#fff" stroke-opacity=".75" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M8.6-1.4C12.4-.6 16.4-.6 20-1.4" stroke="#fff" stroke-opacity=".22" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<circle cx="2.2" cy="-3.6" r="2" fill="#0b0d11"/><circle cx="2.2" cy="-3.6" r=".9" fill="#9AA3AE"/>' +
    // bourrelet de nuque et contour
    '<path d="M-12.6 10.4H17" stroke="#0b0d11" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M-9-13.6C-5.4-16.8-.4-18.2 4.2-18" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".45"/>' +
    '<path d="' + COQUE + '" fill="none" stroke="rgba(0,0,0,.55)" stroke-width=".8"/>' +
    (m === "toque" ? '<g class="cq-toque" transform="translate(0 -1.6)"><path d="M-9.5-15.5V-19.5C-13-20.2-13.6-24.6-10.2-25.4-9.6-28.6-5.6-29.4-3.6-27.4-2-29.8 2.6-29.8 3.8-27.2 7.4-28.6 10.8-25.2 8.8-21.6 11-20.6 10.6-17.4 8.6-16.8V-15Z" fill="#FFFFFF" stroke="#B9B4A8" stroke-width=".8"/>' +
      '<path d="M-4.2-26.4C-4.6-23.6-4.4-21-3.8-18.6M1-27.6C.9-24.6 1-21.6 1.4-18.4M5.8-25.6C5.6-23.2 5.8-20.8 6.4-18.6" stroke="#C9C4B8" stroke-width=".7" fill="none"/><path d="M-9.5-17.6C-3-19.2 3-19.2 9-17.6V-15.2C3-16.6-3-16.6-9.5-15Z" fill="#EDEAE2" stroke="#B9B4A8" stroke-width=".6"/></g>' : "") +
    (m === "hoplite" ? '<g class="cq-crete"><path d="M-16.5-6.5C-18.5-19-7.5-30.5 5-30C12.5-29.6 17.6-26.4 19.2-20.6C14.4-23.6 8.6-24.6 2.6-23.8C-5.4-22.8-11.6-17-13-7.6Z" fill="#C8281E" stroke="#5E0B08" stroke-width=".8"/>' +
      '<path d="M-14-10C-14-18-8-24-2-26M-10-11C-9-17-4-21 2-22.6M-6-21.8C-1-25.6 6-27 12-25.4M0-28.6C6-29 12-27.6 16-24" stroke="#7A120E" stroke-width=".7" fill="none" opacity=".8"/><path d="M-12-14C-10-21-3-27 5-28" stroke="#FF7A5A" stroke-width=".8" fill="none" opacity=".7"/>' +
      '<path d="M-13.6-7.8C-11.6-15-6-20 1-21.4" stroke="#8A5320" stroke-width="1.6" fill="none"/></g>' : "") +
    (m === "fracture" ? '<g class="cq-eclats"><path d="M-19.6-12.4-16.4-16.2-15.6-11Z" fill="#3BE8FF" stroke="#E6FBFF" stroke-width=".3"/><path d="M-20.2-5-17.4-7.4-17.6-2.8Z" fill="#FF3BD4" stroke="#FFE6FA" stroke-width=".3"/><path d="M-20.4 3.6-17.6 2.2-18.8 6Z" fill="#F7F24A" opacity=".9"/></g>' : "") +
    (m === "couronne" && STYLES_LEGENDE.casque ? couronneSurCasque(u, STYLES_LEGENDE.casque) : "") +
    (m === "couronne" && !STYLES_LEGENDE.casque ? '<g transform="translate(0 -1.8)"><path d="M-10-16.5-8.5-24-4-19.5 1-26 6-19.5 10.5-24 12-16.5Z" fill="url(#' + u + 'm)" stroke="#6B430C" stroke-width=".8"/><circle cx="1" cy="-26" r="1.6" fill="#FF4D6D"/><circle cx="-8.5" cy="-24" r="1.2" fill="#5AB8FF"/><circle cx="10.5" cy="-24" r="1.2" fill="#5AB8FF"/></g>' : "") +
    finitionCasque(u, fin, c, lead, tn && tn.finition);
}
/* Finitions (liserés autour de la coque) et liseré or du leader, porté en plus de sa finition */
function finitionCasque(u, fin, c, lead, tf) {
  let h = "";
  if (lead) h += '<defs><linearGradient id="' + u + 'lg" x1="-20" y1="0" x2="20" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9A6716"/><stop offset=".42" stop-color="#F7CF55"/><stop offset=".5" stop-color="#FFFBE6"/><stop offset=".58" stop-color="#F7CF55"/><stop offset="1" stop-color="#9A6716"/>' +
    '<animateTransform attributeName="gradientTransform" type="translate" values="-30 0;30 0;30 0" keyTimes="0;.55;1" dur="2.8s" repeatCount="indefinite"/></linearGradient></defs>' +
    '<path d="' + COQUE + '" fill="none" stroke="#2A1A03" stroke-width="4.2"/><path class="lead-or" d="' + COQUE + '" fill="none" stroke="url(#' + u + 'lg)" stroke-width="2.6"/>' +
    '<path class="lead-etoile" d="M15 -24.5L16 -21.6 19 -20.8 16 -19.9 15 -17 14 -19.9 11 -20.8 14 -21.6Z" fill="#FFF6CC" stroke="#9A6716" stroke-width=".4"/>';
  const lis = (col, w, extra) => '<path d="' + COQUE + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (extra || "") + "/>";
  if (fin === "argent") h += lis("#5A626D", 2.6) + lis("#F2F5F8", 1.3);
  else if (fin === "or") h += lis("#6B430C", 2.6) + lis("#F7CF55", 1.4);
  else if (fin === "neon") h += '<path class="fin-neon" d="' + COQUE + '" fill="none" style="stroke:' + c + ';filter:drop-shadow(0 0 2px ' + c + ') drop-shadow(0 0 4px ' + c + ')" stroke-width="1.6"/>';
  else if (fin === "diamant") h += lis("#2B5F72", 2.4) + lis("#C9F6FF", 1.3) +
    [[-13, -12, 2.6], [17, -9, 2.1], [8, 10, 1.8]].map(([x, y, r]) => '<path class="fin-eclat" d="M' + x + " " + (y - r) + "L" + (x + r * .3) + " " + (y - r * .3) + "L" + (x + r) + " " + y + "L" + (x + r * .3) + " " + (y + r * .3) + "L" + x + " " + (y + r) + "L" + (x - r * .3) + " " + (y + r * .3) + "L" + (x - r) + " " + y + "L" + (x - r * .3) + " " + (y - r * .3) + 'Z" fill="#fff"/>').join("");
  else if (fin === "etoilee") h += lis("#6B430C", 2.4) + lis("#F7CF55", 1.2) +
    [[-14, -6], [-6, -17], [6, -17], [16, -9], [19, 5]].map(([x, y]) => '<path d="M' + x + " " + (y - 2.6) + "L" + (x + .8) + " " + (y - .8) + "L" + (x + 2.6) + " " + (y - .6) + "L" + (x + 1.2) + " " + (y + .7) + "L" + (x + 1.6) + " " + (y + 2.6) + "L" + x + " " + (y + 1.5) + "L" + (x - 1.6) + " " + (y + 2.6) + "L" + (x - 1.2) + " " + (y + .7) + "L" + (x - 2.6) + " " + (y - .6) + "L" + (x - .8) + " " + (y - .8) + 'Z" fill="#FFE596" stroke="#7A5300" stroke-width=".35"/>').join("");
  else if (fin === "soleil") h += '<g class="fin-soleil">' + [-150, -125, -100, -75, -50, -25, 0].map(a => { const r = a * Math.PI / 180, cx = 2.5, cy = -2; return '<path d="M' + (cx + 19 * Math.cos(r)).toFixed(1) + " " + (cy + 19 * Math.sin(r)).toFixed(1) + "L" + (cx + 24 * Math.cos(r)).toFixed(1) + " " + (cy + 24 * Math.sin(r)).toFixed(1) + '" stroke="#FFB21E" stroke-width="1.6" stroke-linecap="round"/>'; }).join("") + "</g>" +
    '<path d="' + COQUE + '" fill="none" stroke="#FF8A1F" stroke-width="2.4" style="filter:drop-shadow(0 0 2px #FFB21E)"/>' + lis("#FFE596", 1);
  // v20.61 · finitions des mondes : Balle ailée (Château), Cape elfique (Anneau), Bioluminescence (Pandora), Feuille d'or (🎫 Ticket d'or)
  else if (fin === "ailee") h += lis("#7A5300", 2) + lis("#F7CF55", 1) +
    '<g transform="translate(-9 -21.6)"><g class="fin-ailee"><path d="M-1-.2C-4.4-4.6-8.6-4-10-1-7.4-2-4.6-1.4-1 .8Z" fill="#FFFDF2" stroke="#B9A06A" stroke-width=".4"/><path d="M-2.2-1.4C-4.6-3.2-6.6-3-7.6-2" stroke="#D9C9A0" stroke-width=".3" fill="none"/>' +
    '<path d="M1-.2C4.4-4.6 8.6-4 10-1 7.4-2 4.6-1.4 1 .8Z" fill="#FFFDF2" stroke="#B9A06A" stroke-width=".4"/><circle r="2.3" fill="#F7CF55" stroke="#7A5300" stroke-width=".45"/><path d="M-1.6-.4C-.6.6.6.6 1.6-.4" stroke="#9A6716" stroke-width=".35" fill="none"/><circle cx="-.7" cy="-.8" r=".7" fill="#fff"/></g></g>';
  else if (fin === "elfique") h += '<path d="M-12.6 8.2C-16.6 9.6-19.2 11.6-20.4 13.8-15.6 13.4-11.4 12.8-7.6 11.8Z" fill="#3E7D4A" stroke="#1E3A26" stroke-width=".45"/><path d="M-13 10.4C-15.4 11.4-17.2 12.4-18.4 13.4" stroke="#8FC79A" stroke-width=".4" fill="none"/>' +
    lis("#1E3A26", 2.6) + lis("#CFE8D2", 1.1) +
    '<g transform="translate(-10.6 6.4) rotate(-28)"><path d="M0-4.4C2.8-2.2 2.8 2.2 0 4.4-2.8 2.2-2.8-2.2 0-4.4Z" fill="#4E9A5C" stroke="#EEF4F6" stroke-width=".7"/><path d="M0-3.6V3.8M0-1.4 1.3-2.4M0 .6 1.3-.4M0-1.4-1.3-2.4M0 .6-1.3-.4" stroke="#EEF4F6" stroke-width=".35"/></g>';
  else if (fin === "biolum") h += '<path class="fin-bio" d="' + COQUE + '" fill="none" stroke="#5CF2E6" stroke-width="1.7" stroke-dasharray=".1 2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 1.6px #5CF2E6)"/>' +
    '<path class="fin-bio b2" d="' + COQUE + '" fill="none" stroke="#FF8AE0" stroke-width="1.2" stroke-dasharray=".1 5" stroke-dashoffset="1.2" stroke-linecap="round" style="filter:drop-shadow(0 0 1.2px #FF8AE0)"/>' +
    [[-11, -9, .9], [-4, -14, .7], [-13, 0, .8], [-6, 6, .7], [9, 6.5, .8], [-1, -4, .6]].map(([x, y, r]) => '<circle class="fin-bio" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#9AFFF6" style="filter:drop-shadow(0 0 1px #5CF2E6)"/>').join("");
  else if (fin === "feuilledor") h += '<defs><linearGradient id="' + u + 'fo" x1="-20" y1="-10" x2="22" y2="10" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8A5A0C"/><stop offset=".4" stop-color="#F7CF55"/><stop offset=".5" stop-color="#FFFBE0"/><stop offset=".6" stop-color="#F7CF55"/><stop offset="1" stop-color="#8A5A0C"/>' +
      (ANIM ? '<animateTransform attributeName="gradientTransform" type="translate" values="-34 0;34 0;34 0" keyTimes="0;.6;1" dur="3.6s" repeatCount="indefinite"/>' : "") + "</linearGradient></defs>" +
    lis("#4A2C05", 3) + '<path d="' + COQUE + '" fill="none" stroke="url(#' + u + 'fo)" stroke-width="1.8"/>' +
    [[-12, -11, 2.2, 10], [-5, -15.6, 1.8, 40], [0, -17.4, 1.3, 75], [-14, -2, 2, 120], [-7.4, 3.6, 2.4, 160], [-1, 7.6, 1.6, 205], [8.4, 7.4, 1.9, 250], [-9.6, -5.6, 1.2, 300]].map(([x, y, r, a]) =>
      '<path class="fin-feuille" d="M' + (x - r) + " " + (y - r * .4) + "L" + (x - r * .1) + " " + (y - r) + "L" + (x + r * .9) + " " + (y - r * .5) + "L" + (x + r * .7) + " " + (y + r * .6) + "L" + (x - r * .3) + " " + (y + r * .8) + 'Z" fill="#F7CF55" stroke="#FFF6CC" stroke-width=".35" transform="rotate(' + a + " " + x + " " + y + ')"/>').join("");
  // v20.68 · finitions de départ (neutres) : Liseré blanc, Liseré noir, Mat (coque adoucie, sans reflet), Brillant (vernis : grands reflets et une étincelle)
  else if (fin === "lisblanc") h += lis("#2A2F38", 2.7) + lis(tf || "#FFFFFF", 1.4);   // v20.70 · 🎨 tf : la couleur choisie
  else if (fin === "lisnoir") h += lis("#FFFFFF", 2.7, ' opacity=".55"') + lis(tf || "#0B0D11", 1.6);
  else if (fin === "mat") h += '<path d="' + COQUE + VISIERE + '" fill-rule="evenodd" fill="#3A3F48" opacity=".34"/><path d="M-9-13.6C-5.4-16.8-.4-18.2 4.2-18" stroke="#3A3F48" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".55"/>' + lis("#3A3F48", 1.1);
  else if (fin === "brillant") h += '<g clip-path="url(#' + u + 'k)"><path d="M-15.4-2.4C-14.6-10.4-8.6-16.4-.6-17.6" stroke="#FFFFFF" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/><path d="M-13.4 3.6C-13.4.6-12.6-2-11.2-4.2" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<path class="cq-brille" d="M-30-26H-24L-36 18H-42Z" fill="#fff" opacity=".42"/></g>' + lis("#FFFFFF", .7, ' opacity=".7"') +
    '<path class="fin-eclat" d="M-6.5-20.2L-5.8-18.2-3.8-17.5-5.8-16.8-6.5-14.8-7.2-16.8-9.2-17.5-7.2-18.2Z" fill="#FFFFFF"/>';
  else if (fin === "houx" && STYLES_LEGENDE.houx) h += finitionHoux(u, STYLES_LEGENDE.houx);   // v21.83 · 🎅 Houx d'or redessiné (style au choix de Théo)
  else if (fin === "houx") {   // 🎅 Houx d'or (ancien dessin) : feuilles d'or piquantes de part et d'autre, baies rouges en bas et une petite étoile
    const fe = (x, y, a) => '<path d="M0-3.8L1.3-2.3 2.4-2.6 1.9-.9 2.6.7 1.3.9 0 3.8-1.3.9-2.6.7-1.9-.9-2.4-2.6-1.3-2.3Z" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + a.toFixed(0) + ')" fill="#F2C94C" stroke="#6B4B0C" stroke-width=".45"/>';
    h += '<path d="M-12 13C-18 6-18-3-15-9M17 13C23 6 23-3 21-9" stroke="#8A6414" stroke-width=".9" fill="none"/>' +
      [0, 1, 2, 3].map(i => { const t = i / 3; return fe(-13.4 - 3 * Math.sin(t * 2.4), 10 - t * 18, -25 - t * 40) + fe(18.4 + 3 * Math.sin(t * 2.4), 10 - t * 18, 25 + t * 40); }).join("") +
      [[-9.6, 13.4], [-7.4, 14.6], [-8.2, 12], [12.6, 13.4], [14.8, 14.6], [14, 12]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.5" fill="#E0213A" stroke="#7A0E1C" stroke-width=".4"/>').join("") +
      '<path class="fin-eclat" d="M2.5-22L3.3-19.8 5.5-19 3.3-18.2 2.5-16 1.7-18.2-.5-19 1.7-19.8Z" fill="#FFF6CC" stroke="#9A6716" stroke-width=".35"/>';
  }
  else if (fin === "lauriers") {
    const feuilles = (sens) => [0, 1, 2, 3, 4].map(i => { const t = i / 4, x = sens < 0 ? -13 - 3 * Math.sin(t * 2.4) : 18 + 3 * Math.sin(t * 2.4), y = 12 - t * 20, a = sens < 0 ? -30 - t * 40 : 30 + t * 40;
      return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="1.5" ry="3.3" transform="rotate(' + a.toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')" fill="#E9C25A" stroke="#6B4B0C" stroke-width=".45"/>'; }).join("");
    h += '<path d="M-12 13C-18 6-18-3-15-9M17 13C23 6 23-3 21-9" stroke="#8A6414" stroke-width=".9" fill="none"/>' + feuilles(-1) + feuilles(1);
  }
  return h;
}
/** Avatar public : le casque (avec sa finition) dans une pastille dont le fond se débloque en course */
/* V16.26 : « Mon casque » était masqué en attendant d'être redessiné (demande de Théo). v20.48 : il est redessiné ; il revient avec l'Écurie,
   donc pas avant la saison (tour de chauffe : tout le monde garde sa tête), sauf en aperçu admin. */
function casqueCache() { try { return !ecurieOuverte(); } catch (e) { return true; } }   // v20.61 : le casque en avatar dès l'ouverture de l'écurie (1/12)
/** V16.37 · l'accessoire mérité : le vainqueur de la dernière manche garde l'accessoire du circuit sur sa tête jusqu'à la manche suivante.
 *  Dès janvier (pas pendant la chauffe), et seulement quand on a déjà regardé la course (le résultat reste caché jusque-là). */
let MERITE = null;
function accessoireMerite(nom) {
  try {
    const y = saisonCourante(), vu = +(stock.get("versus.gpVu." + y) || 0);
    if (!MERITE || MERITE.d !== D || MERITE.vu !== vu || MERITE.y !== y) {
      MERITE = { d: D, vu, y, n: {} };
      if (!estChauffe(y) && window.Piste) { const et = etapesGP(y).filter(x => x.m && !x.avenir), der = et[et.length - 1];
        if (der && der.k && vu >= der.k) { const cle = (Piste.TRACES[circuitDe(der.k)] || {}).peint; if (cle) (der.m.l || []).filter(x => x.rg === 1).forEach(x => MERITE.n[x.nom] = cle); } }
    }
    return MERITE.n[nom] || null;
  } catch (er) { return null; }
}
function avatar(nom, e) {
  let eq = e || equipDe(nom); if (!e) { const sk = accessoireMerite(nom); if (sk) eq = Object.assign({}, eq, { skin: sk }); }
  const tete = casqueCache() || (eq.pilote || "tete") === "tete";
  const lead = tete && !eq.vignette && saisonVisible() && leaderSaison() === nom;
  return '<span class="av av-' + (eq.fond || "couleur") + (estOrMJ("fond", eq) ? " av-ormj" : "") + (tete ? " av-tete" : "") + (lead ? " av-lead" : "") + (tete && eq.finition === "houx" ? " av-roi" : "") + ((ereDorActive() || {}).nom === nom ? " av-or" : "") + '" style="--c:' + couleur(nom) + '">' + (tete ? svgTete(nom, eq, eq.vignette) : svgCasque(nom, eq)) + "</span>";
}
/** v20.61 (règle de Théo, 25/11) · EN COURSE (portraits et pastilles de la carte 2D/3D, voiture suivie, bulles et classement en plein écran, verdict de la course)
 *  chacun garde TOUJOURS son visage (portrait importé ou tête dessinée, avec l'accessoire du mois s'il en a un), sur le fond par défaut, pour qu'on sache qui est qui ;
 *  jamais le casque ni l'avatar choisis dans l'écurie. v21.11 (Théo, 26/11) : le profil de l'écurie s'affiche partout ailleurs, y compris dans la liste
 *  « Classement » sous la course (comme au classement de l'accueil, avec avatar()). La voiture, elle, reste personnalisée. extra = réglages en plus (skin, vignette…). */
function avatarCourse(nom, extra) {
  let sk = null; try { sk = accessoireMerite(nom); } catch (er) { sk = null; }
  /* 🎭 Théo, 16/12/2026 : sur la carte (course, portraits posés sur le décor), chacun porte l'accessoire du thème en cours, quel que soit son choix de « Mon portrait »
     (ailleurs, chacun garde ce qu'il a choisi) ; seul le costume mérité du dernier vainqueur passe devant */
  let acM = null; try { acM = sk ? undefined : accessoireDuMois(); } catch (er) { acM = null; }
  return avatar(nom, Object.assign({}, equipDe(nom), sk ? { skin: sk } : {}, acM ? { acc: acM, dore: (() => { try { return leadersSaison().includes(nom); } catch (er) { return false; } })() } : {}, extra || {}, { pilote: "tete", fond: "couleur", sansFond: true }));
}
function svgCasque(nom, e) {
  const eq = e || equipDe(nom), u = "sv" + (++NSVG), c = couleur(nom), lead = !eq.vignette && saisonVisible() && leaderSaison() === nom;
  return '<svg class="casque c-' + eq.casque + (lead ? " leader" : "") + '" viewBox="' + (eq.casque === "couronne" && STYLES_LEGENDE.casque ? "-21.5 -38 46 51" : eq.casque === "toque" || eq.casque === "couronne" || eq.casque === "hoplite" ? "-20.5 -33 44 46" : "-20.5 -26 44 40") + '" aria-hidden="true">' + casqueForme(u, eq.casque, c, eq.finition, lead, teintesHex(nom, eq)) + "</svg>";
}

/* v20.46 · habillages dessinés par-dessus la peinture (dans la découpe de la caisse) */
/** Chocolat fondant : une nappe plus sombre coule du haut de la caisse en gouttes rondes, avec ses reflets caramel */
/** 🎅 Roi de Noël : un ruban d'or le long de la caisse (liseré clair), une branche de houx dorée et ses baies sur le ponton, quelques étoiles */
function habillageRoiNoel() {
  const fe = (x, y, a, s) => '<path d="M0-7.6L2.6-4.6 4.8-5.2 3.8-1.8 5.2 1.4 2.6 1.8 0 7.6-2.6 1.8-5.2 1.4-3.8-1.8-4.8-5.2-2.6-4.6Z" transform="translate(' + x + " " + y + ") rotate(" + a + ") scale(" + (s || 1) + ')" fill="#2E8B57" stroke="#F7CF55" stroke-width=".9"/>';
  return '<path d="M40 100C150 92 300 92 470 100V108C300 100 150 100 40 108Z" fill="#F7CF55"/><path d="M40 100C150 92 300 92 470 100" stroke="#FFF6CC" stroke-width="1" fill="none" opacity=".9"/><path d="M40 108C150 100 300 100 470 108" stroke="#7A4A0C" stroke-width="1" fill="none" opacity=".7"/>' +
    fe(236, 90, -30) + fe(252, 88, 35) + fe(244, 80, 0, .85) + [[240, 93], [247, 95], [244, 88]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#E0213A" stroke="#7A0E1C" stroke-width=".7"/>').join("") +
    [[120, 70], [330, 76], [400, 96], [170, 88]].map(([x, y], i) => '<path d="M' + x + " " + (y - 4) + "L" + (x + 1.2) + " " + (y - 1.2) + "L" + (x + 4) + " " + y + "L" + (x + 1.2) + " " + (y + 1.2) + "L" + x + " " + (y + 4) + "L" + (x - 1.2) + " " + (y + 1.2) + "L" + (x - 4) + " " + y + "L" + (x - 1.2) + " " + (y - 1.2) + 'Z" fill="#FFF6CC" opacity="' + (.9 - i * .15) + '"/>').join("");
}
function habillageChocolat() {
  const g = [[96, 14], [128, 26], [154, 12], [180, 30], [216, 16], [246, 34], [272, 18], [302, 28], [336, 15], [372, 22], [404, 10]];
  const haut = x => (84 + (x - 60) * .045).toFixed(1);
  return '<path d="M40 40H470V' + haut(470) + g.slice().reverse().map(([x, h]) => "L" + (x + 7) + " " + haut(x + 7) + "C" + (x + 6) + " " + (+haut(x) + h * .6).toFixed(1) + " " + (x + 5) + " " + (+haut(x) + h).toFixed(1) + " " + x + " " + (+haut(x) + h).toFixed(1) + "S" + (x - 6) + " " + (+haut(x) + h * .6).toFixed(1) + " " + (x - 7) + " " + haut(x - 7)).join("") + 'L40 ' + haut(40) + 'Z" fill="#2A1205" opacity=".62"/>' +
    g.map(([x, h]) => '<ellipse cx="' + (x - 2) + '" cy="' + (+haut(x) + h - 3).toFixed(1) + '" rx="1.2" ry="1.8" fill="#F3C99B" opacity=".6"/>').join("") +
    '<path d="M130 62C190 52 260 56 330 68" stroke="#F3C99B" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>';
}
/** v20.61 · Peau des sables (Dune) : les anneaux du ver géant sur la caisse, une bouche en rosace de dents sur le museau, la poussière d'épice bleue qui scintille */
function habillageVer() {
  return '<g opacity=".9">' + [[372, 9], [398, 7.5], [420, 6]].map(([x, r]) => '<circle cx="' + x + '" cy="108" r="' + r + '" fill="none" stroke="#5A3412" stroke-width="1.4" opacity=".55"/>').join("") + "</g>" +
    '<g fill="#F6DCAA" opacity=".85">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, x = 446 + 5.2 * Math.cos(a), y = 113 + 5.2 * Math.sin(a); return '<path d="M' + (446 + 2 * Math.cos(a)).toFixed(1) + " " + (113 + 2 * Math.sin(a)).toFixed(1) + "L" + x.toFixed(1) + " " + y.toFixed(1) + '" stroke="#F6DCAA" stroke-width="1.3"/>'; }).join("") + "</g>" +
    '<g class="vt-epice" fill="#8FC8FF">' + [[150, 66], [196, 92], [240, 58], [288, 104], [330, 76], [120, 100], [262, 88]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (1.1 + (i % 3) * .35) + '"/>').join("") + "</g>";
}
/** v20.68 · livrées de départ (neutres), par-dessus la couleur du pilote : Rayures (deux bandes de course), Damier (bande à damier le long du flanc),
 *  Bicolore (arrière anthracite, coupe en biais), Flammes (langues de feu qui partent du museau) */
function habillageDepart(lv, u, t) {   // t (v20.70) : couleur choisie des Rayures (🎨)
  if (lv === "rayures") return '<path d="M0 93.6H480" stroke="' + (t || "#FFFFFF") + '" stroke-width="6"/><path d="M0 100.4H480" stroke="' + (t || "#FFFFFF") + '" stroke-width="2.2"/><path d="M0 90.4H480M0 96.8H480" stroke="#11151B" stroke-width=".7" opacity=".3"/>';
  if (lv === "damier") return '<defs><pattern id="' + u + 'dq" width="10" height="10" patternUnits="userSpaceOnUse" y="89"><rect width="10" height="10" fill="#F5F5F2"/><rect width="5" height="5" fill="#101215"/><rect x="5" y="5" width="5" height="5" fill="#101215"/></pattern></defs>' +
    '<rect x="0" y="89" width="480" height="10" fill="url(#' + u + 'dq)"/><path d="M0 88.5H480M0 99.5H480" stroke="#101215" stroke-width="1"/>';
  if (lv === "bicolore") return '<path d="M0 30H232L206 140H0Z" fill="#1E232B"/><path d="M232 30L206 140" stroke="#FFFFFF" stroke-width="2.2"/><path d="M226 30L200 140" stroke="#FFFFFF" stroke-width=".8" opacity=".55"/>';
  if (lv === "flammes") return '<g transform="translate(470 110) scale(1.9 1.5) translate(-470 -110)">' + '<path d="M470 97C432 97 402 99 372 102.6C392 103.6 404 105.4 410 106.6C378 107.8 348 110 316 113C348 114 372 115 388 116.2C368 117.4 352 119.4 334 122.4L470 124Z" fill="#FF6A1A" stroke="#8A1A05" stroke-width=".5" stroke-linejoin="round"/>' +
    '<path d="M470 103.6C442 103.6 420 104.6 402 106.8C413 107.8 419 108.8 423 110C404 111 388 112.2 370 114C390 115 403 116 411 117.2L470 120Z" fill="#FFD23F"/><path d="M470 107.6C452 107.6 438 108.4 428 109.8C440 110.8 448 111.8 452 113L470 114.6Z" fill="#FFF6CC" opacity=".85"/></g>';
  return "";
}
/** Carte à jouer : un grand as de cœur sur le ponton, et l'index « A♥ » dans le coin */
function habillageCarte() {
  return '<path d="M226 118C210 106 202 99 202 91 202 85 206.5 81 212 81 216 81 219.5 83.5 222 87 224.5 83.5 228 81 232 81 237.5 81 242 85 242 91 242 99 234 106 218 118Z" fill="#D62839" opacity=".92"/>' +
    '<text x="150" y="104" style="font:800 13px Georgia,serif;fill:#D62839">A</text><path d="M155.5 114C151.2 110.6 149.6 109.2 149.6 107.6 149.6 106.4 150.5 105.6 151.6 105.6 152.4 105.6 153 106 153.4 106.6 153.8 106 154.4 105.6 155.2 105.6 156.3 105.6 157.2 106.4 157.2 107.6 157.2 109.2 155.6 110.6 155.5 114Z" fill="#D62839"/>';
}
/** 🧤 livrée « Gant de l'infini » (dessin 2D, sur l'or de defsMotif) : un filet gravé, le fil de lumière aux 6 couleurs des pierres,
 *  les 6 pierres taillées serties d'or sur le capot (derrière le pilote, là où rien d'autre n'est écrit) et deux éclats.
 *  Vivant mais léger : seules les pierres « respirent » (opacité, CSS .gi-p), rien avec « réduire les animations ». */
function habillageGant(u) {
  const C = GANT_COULEURS, f = n => +n.toFixed(2);
  let s = '<defs><linearGradient id="' + u + 'gf" x1="0" x2="1">' + C.map((c, k) => '<stop offset="' + (k / 5).toFixed(2) + '" stop-color="' + c + '"/>').join("") + "</linearGradient>" +
    '<linearGradient id="' + u + 'gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1003"/><stop offset=".55" stop-color="#4A2C05"/><stop offset="1" stop-color="#9C6B12"/></linearGradient>' +   // le fond de l'alvéole : ombre en haut, reflet en bas
    '<linearGradient id="' + u + 'gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E3A07"/><stop offset=".5" stop-color="#C8901E"/><stop offset="1" stop-color="#FFF3B8"/></linearGradient>' +   // le biseau d'or : sombre en haut, clair en bas = creusé
    C.map((c, k) => '<radialGradient id="' + u + "gh" + k + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".8"/><stop offset=".5" stop-color="' + c + '" stop-opacity=".25"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>').join("") + "</defs>";
  // rinceaux d'or gravés sur le museau
  s += '<g fill="none" stroke="#6B430C" stroke-width="1.3" opacity=".8"><path d="M296 100C306 90 322 90 326 99S314 110 310 103"/><path d="M326 99C340 88 362 91 376 101"/><path d="M380 103C392 96 408 98 414 106"/></g>' +
    '<g fill="none" stroke="#FFF3B8" stroke-width=".6" opacity=".75"><path d="M297 101C307 91 322 91 325 100"/><path d="M327 100C340 89 361 92 375 102"/></g>';
  // les 6 pierres SERTIES dans le flanc du ponton : elles suivent sa courbe (position et inclinaison), chacune dans une alvéole creusée au biseau d'or
  const S = [[146, 107.6, -13], [162, 105.2, -8], [178, 103.8, -4], [194, 103.1, -1.5], [210, 102.7, 0], [226, 102.5, 0]];
  // les veines : un sillon gravé dans l'or entre les alvéoles, la lumière des pierres coule dedans ; puis jusqu'au museau, après le numéro
  const vein = d => '<path d="' + d + '" stroke="#3B2405" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#FFF3B8" stroke-width=".7" fill="none" transform="translate(0 1.2)" opacity=".8"/><path d="' + d + '" stroke="url(#' + u + 'gf)" stroke-width=".9" fill="none" stroke-linecap="round"/>';
  s += vein("M" + S.map(([x, y]) => x + " " + y).join("L")) + vein("M266 102.4C330 99 400 100 468 104");
  S.forEach(([x, y, a], i) => {
    const c = C[i], r = 4.6, h = 5.6, R = r + 2.1, H = h + 2.3, d = (rr, hh) => "M0 " + f(-hh) + "L" + f(rr) + " 0L0 " + f(hh) + "L" + f(-rr) + " 0Z";
    s += '<g transform="translate(' + x + " " + y + ") rotate(" + a + ')">' +
      '<circle class="gi-p" style="--gd:' + (i * .5).toFixed(2) + 's" r="7.5" fill="url(#' + u + "gh" + i + ')"/>' +
      '<path d="' + d(R, H) + '" fill="url(#' + u + 'gb)"/>' +   // biseau
      '<path d="' + d(R - 1.2, H - 1.4) + '" fill="url(#' + u + 'gc)"/>' +   // fond de l'alvéole
      '<path class="gi-s" d="' + d(r, h) + '" fill="' + c + '"/>' +   // la pierre, à fleur de la carrosserie
      '<path d="M0 ' + f(-h) + "L" + f(r) + ' 0L0 0Z" fill="#fff" opacity=".4"/><path d="M0 ' + f(h) + "L" + f(-r) + ' 0L0 0Z" fill="#000" opacity=".3"/>' +
      '<path d="M' + f(-r) + " 0L0 " + f(-h) + "L" + f(r) + ' 0" fill="none" stroke="#000" stroke-width="1.1" opacity=".35"/>' +   // l'ombre du rebord sur la pierre
      '<circle cx="-1.3" cy="-1.6" r=".9" fill="#fff"/></g>';
  });
  return s + legEclat(186, 86, 4) + legEclat(352, 92, 3) + legEclat(430, 103, 2.6);
}
/** 🧤 la dérive de l'aileron arrière : les 6 pierres serties dans des alvéoles creusées dans le carbone, bordées d'or, reliées par une veine gravée */
function aileronGant(u) {
  let s = '<path d="M21.6 44V98" stroke="#5E3A07" stroke-width="2.4"/><path d="M21.6 44V98" stroke="url(#' + u + 'gvv)" stroke-width=".9"/>';
  s = '<defs><linearGradient id="' + u + 'gvv" x1="0" y1="0" x2="0" y2="1">' + GANT_COULEURS.map((c, k) => '<stop offset="' + (k / 5).toFixed(2) + '" stop-color="' + c + '"/>').join("") + "</linearGradient></defs>" + s;
  return s + GANT_COULEURS.map((c, i) => { const y = 46 + i * 9.6, x = 21.6 + i * .2;
    return '<rect x="' + (x - 5.4).toFixed(2) + '" y="' + (y - 3.9) + '" width="10.8" height="7.8" rx="2" fill="#F2C440" stroke="#5E3A07" stroke-width=".5"/>' +
      '<rect x="' + (x - 4.4).toFixed(2) + '" y="' + (y - 2.9) + '" width="8.8" height="5.8" rx="1.5" fill="#1E1003"/>' +
      '<rect x="' + (x - 3.6).toFixed(2) + '" y="' + (y - 2) + '" width="7.2" height="4.4" rx="1.1" fill="' + c + '"/>' +
      '<rect x="' + (x - 3.6).toFixed(2) + '" y="' + (y - 2) + '" width="7.2" height="1.3" rx=".6" fill="#000" opacity=".35"/><rect x="' + (x - 2.6).toFixed(2) + '" y="' + (y - .4) + '" width="2.4" height="1" rx=".5" fill="#fff" opacity=".75"/>'; }).join("");
}
/* ---------- Voiture : F1 de profil, ombrée, avec reflet au sol ---------- */
/** o = { nom, e (équipement), drapeau (texte ou null), roule, reflet, label } */
/** v20.80 (Théo) · vue de la voiture dans l'écurie : 3D par défaut, 2D (dessin d'origine) au choix, gardé sur l'appareil */
function ecuVue2D() { try { return stock.get("versus.ecuVue") === "2d"; } catch (e) { return false; } }
function btnVueEcu() { return window.Piste && Piste.supporte && Piste.supporte() ? '<button class="sr-klaxon sr-vue" type="button" data-ecu-vue aria-label="' + (ecuVue2D() ? "Voir la voiture en 3D" : "Voir la voiture en 2D") + '">' + (ecuVue2D() ? "🧊 3D" : "✏️ 2D") + "</button>" : ""; }
function svgVoiture(o) {
  const u = "sv" + (++NSVG), c = o.e.livree === "double27" ? couleurDouble(o.nom) : couleur(o.nom), e = o.e, lv = e.livree, avecDrapeau = o.drapeau !== undefined && o.drapeau !== null;
  const haut = avecDrapeau ? 92 : 10, sol = haut + 150, H = sol + (o.reflet ? 46 : 10);
  const neon = lv === "neon" || lv === "double27", claire = LIVREES_CLAIRES.includes(lv) && !(lv === "oranime" && STYLES_LEGENDE.oranime === "C");   // v21.83 : l'Or vivant « néon » est noir
  const peinture = neon ? "fill:#0a0c11" : remplissage(u, lv === "couleur" || lv === "damier" ? "" : lv, c);   // v20.68 : la livrée Damier = une bande, pas toute la caisse
  const filet = neon ? c : lv === "oranime" && STYLES_LEGENDE.oranime === "C" ? "#FFD84A" : lv === "or" || lv === "oranime" || lv === "gantinfini" ? "#3B2405" : lv === "chrome" || lv === "platine" || lv === "orrose" ? "#11151B" : lv === "rubis" ? "#FFD1DC" : lv === "galaxie" ? "#FFB8F0" : lv === "chocolat" ? "#E8B07A" : lv === "roinoel" || lv === "roifailles" ? "#F7CF55" : lv === "carte" ? "#D62839" : lv === "ver" ? "#F6DCAA" : "#ffffff";
  const CORPS = "M36 112L40 98C70 94 110 88 140 82C156 76 178 56 196 48L210 48C213 58 215 72 216 86L262 86C276 88 300 92 330 96L420 104C440 106 452 110 458 114L456 119C420 121 380 121 330 122L120 124L40 124Z";
  const PONTON = "M118 123C124 106 148 97 184 95L298 94C305 94 309 98 309 104V122Z";
  const traineeFx = {
    simple: '<g class="vt-lignes" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".35"><path d="M-20 74h42M-34 96h56M-16 116h36"/></g>',
    halo: '<path d="M-30 102C10 100 50 98 170 98" style="stroke:' + c + ';filter:blur(8px)" stroke-width="40" stroke-linecap="round" opacity=".42"/>',
    flammes: '<g class="vt-flamme"><path d="M36 92C10 78-12 98-40 84-20 100-36 108-60 108-30 118-4 108 36 112Z" fill="#FF6A1A" opacity=".9"/><path d="M36 98C18 90 2 102-16 96-2 108 14 108 36 108Z" fill="#FFD23F"/><path d="M36 101C26 98 18 104 8 101 16 106 26 106 36 105Z" fill="#fff" opacity=".8"/></g>',
    etincelles: '<g class="vt-etin" fill="#FFD84A">' + [[24, 88], [12, 100], [2, 84], [16, 112], [-6, 104], [6, 72], [-14, 92]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (2.8 - i * .25) + '"/>').join("") + "</g>",
    supernova: '<defs><radialGradient id="' + u + 'sn"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#D9C9FF"/><stop offset="1" stop-color="#7A5CFF" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="vt-nova"><path d="M140 82L-50 102 140 120Z" fill="#9D86FF" opacity=".35"/><circle cx="-6" cy="100" r="22" fill="url(#' + u + 'sn)"/>' +
      [[-6, 100, 9], [30, 86, 5], [20, 116, 4], [-34, 92, 4], [-30, 112, 3]].map(([x, y, r]) => '<path d="M' + x + " " + (y - r * 2) + "L" + (x + r * .4) + " " + (y - r * .4) + "L" + (x + r * 2) + " " + y + "L" + (x + r * .4) + " " + (y + r * .4) + "L" + x + " " + (y + r * 2) + "L" + (x - r * .4) + " " + (y + r * .4) + "L" + (x - r * 2) + " " + y + "L" + (x - r * .4) + " " + (y - r * .4) + 'Z" fill="#fff"/>').join("") + "</g>",
    turbo: '<g class="vt-lignes" stroke="#5AB8FF" stroke-linecap="round"><path d="M-40 80h70M-60 94h96M-30 106h64M-52 118h80" stroke-width="3.4" opacity=".8"/><path d="M-20 87h40M-36 112h50" stroke="#fff" stroke-width="1.6" opacity=".9"/></g>',
    arcenciel: '<g class="vt-arc" opacity=".85">' + ["#FF5A5F", "#FFB547", "#E9F27A", "#3DDC97", "#4C9AFF", "#B57BFF"].map((col, i) => '<path d="M140 ' + (84 + i * 6) + 'C80 ' + (82 + i * 6) + " 10 " + (78 + i * 7) + " -70 " + (70 + i * 9) + '" stroke="' + col + '" stroke-width="6" fill="none" stroke-linecap="round"/>').join("") + "</g>",
    // v20.46 · Câbles d'acier (Mur des titans) : deux filins tendus vers leurs grappins, et les bouffées de gaz de l'équipement
    cables: '<g class="vt-cables">' + [["M118 96C96 60 64 26 22 0", 22, 0], ["M250 90C262 56 290 24 336 -2", 336, -2]].map(([d, x, y]) =>
      '<path d="' + d + '" fill="none" stroke="#3B424B" stroke-width="3.4" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#E3E8EE" stroke-width="1.5" stroke-dasharray="2.4 1.6" stroke-linecap="round"/>' +
      '<g transform="translate(' + x + " " + y + ')" fill="#AEB7C2" stroke="#3B424B" stroke-width=".9"><path d="M0 0L-7-2-3 2-6 8 0 4 6 8 3 2 7-2Z"/></g>').join("") +
      '<g class="vt-gaz" fill="#E6EAEF" stroke="#7D8794" stroke-width=".8" opacity=".9"><circle cx="112" cy="80" r="8"/><circle cx="96" cy="74" r="6.5"/><circle cx="82" cy="80" r="5"/><circle cx="70" cy="74" r="3.6"/><circle cx="60" cy="78" r="2.4"/></g></g>',
    // v20.61 · 🌌 Sabre lumineux (rouge, côté obscur) : la lame court le long de l'aileron arrière, sa poignée au bout ; une traînée rouge derrière
    sabre: '<g class="vt-sabre"><path d="M30 60C0 64-30 70-60 80M30 74C0 78-24 86-50 96" stroke="#FF3A48" stroke-width="2.4" fill="none" opacity=".45" stroke-linecap="round"/></g>',
    // 🌀 Faille : la voiture laisse derrière elle des copies décalées d'autres univers (magenta, cyan, jaune), en blocs qui sautent
    glitch: '<g class="vt-glitch">' + [[-14, 62, 50, 6, "#FF3BD4"], [6, 74, 40, 4, "#3BE8FF"], [-30, 86, 70, 7, "#FF3BD4"], [14, 97, 34, 4, "#F7F24A"], [-10, 106, 60, 6, "#3BE8FF"], [26, 68, 16, 3, "#FFFFFF"], [-40, 116, 56, 4, "#FF3BD4"], [40, 52, 14, 3, "#3BE8FF"]].map(([x, y, w, h, c], i) =>
      '<rect class="gl' + (i % 3) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '" opacity=".8"/>').join("") + "</g>",
    // v20.61 · Flocons (souvenir du tour de chauffe) : une poudreuse de flocons dessinés derrière la voiture
    flocons: '<g class="vt-flocons" stroke="#DDF2FF" stroke-width="1.6" stroke-linecap="round">' + [[28, 86, 7], [6, 102, 9], [-18, 84, 6], [14, 118, 5], [-34, 108, 7], [-50, 90, 4], [40, 108, 4]].map(([x, y, r]) =>
      '<g transform="translate(' + x + " " + y + ')">' + [0, 60, 120].map(a => '<path d="M0 ' + -r + "V" + r + '" transform="rotate(' + a + ')"/>').join("") + "</g>").join("") + '<path d="M120 100C70 98 20 92 -60 100" stroke="#BFE6FF" stroke-width="10" opacity=".25"/></g>',
    // v20.68 · traînées de départ (neutres) : Pointillés, Double (deux filets parallèles), Ruban (bande qui ondule), Fumée (bouffées de pneus)
    pointilles: '<g class="vt-lignes" style="fill:' + c + '">' + [[30, 90, 3.6], [12, 90, 3.1], [-6, 90, 2.6], [-24, 90, 2.1], [-42, 90, 1.6], [26, 110, 3.6], [8, 110, 3.1], [-10, 110, 2.6], [-28, 110, 2.1], [-46, 110, 1.6]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join("") + "</g>",
    double: '<g class="vt-lignes" style="stroke:' + c + '" stroke-width="3.2" stroke-linecap="round" opacity=".8"><path d="M34 92H-58M34 108H-58"/></g><path d="M34 92H-30M34 108H-30" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".55"/>',
    ruban: '<path d="M40 100C14 86-8 114-34 100S-62 88-74 96" style="stroke:' + c + '" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/><path d="M40 100C14 86-8 114-34 100S-62 88-74 96" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>',
    fumee: '<g class="vt-gaz" fill="#C4CAD2" stroke="#8A939E" stroke-width=".8">' + [[22, 112, 9, .75], [2, 106, 12, .6], [-24, 112, 14, .45], [-52, 102, 13, .32], [-74, 110, 10, .2]].map(([x, y, r, o]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" opacity="' + o + '"/>').join("") + "</g>",
    // 🧤 15/12/2026 · ✨ Pierres d'infinité (Gant complet) : 6 rubans aux couleurs des pierres qui se rejoignent derrière la voiture, et 6 gemmes qui s'en échappent
    infinie: '<g class="vt-inf">' + GANT_COULEURS.map((col, i) => '<path d="M150 ' + (92 + i * 4.4).toFixed(1) + 'C100 ' + (92 + i * 4.4).toFixed(1) + " 50 " + (86 + i * 8).toFixed(1) + " -12 " + (70 + i * 14).toFixed(1) + '" stroke="' + col + '" stroke-width="' + (5 - i * .2).toFixed(2) + '" fill="none" stroke-linecap="round" opacity=".9"/>').join("") +
      '<path d="M150 103C100 103 50 105 -12 104" stroke="#FFF6CC" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"/>' +
      [[58, 124], [46, 135], [34, 121], [23, 133], [13, 119], [5, 130]].map(([x, y], i) => { const r = 6.6 - i * .35, col = GANT_COULEURS[i];
        return '<g class="vt-inf-g" style="--gd:' + (-i * .45).toFixed(2) + 's" transform="translate(' + x + " " + y + ')"><path d="M0 ' + (-r).toFixed(1) + "L" + (r * .78).toFixed(1) + " 0L0 " + r.toFixed(1) + "L" + (-r * .78).toFixed(1) + ' 0Z" fill="' + col + '" stroke="#3B2405" stroke-width="1"/><path d="M0 ' + (-r).toFixed(1) + "L" + (r * .78).toFixed(1) + ' 0H0Z" fill="#fff" opacity=".5"/></g>'; }).join("") + "</g>",
    comete: '<defs><linearGradient id="' + u + 'q" x1="1" x2="0"><stop offset="0" style="stop-color:' + c + '"/><stop offset="1" style="stop-color:' + c + '" stop-opacity="0"/></linearGradient></defs><path d="M140 78L-60 100 140 122Z" fill="url(#' + u + 'q)" opacity=".8"/>'
  }[e.trainee] || "";
  const roue = (x, y, r) => '<g transform="translate(' + x + " " + y + ')"><circle r="' + r + '" fill="url(#' + u + 'pn)"/><circle r="' + (r - 1.5) + '" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1"/>' +
    '<circle r="' + (r * .8).toFixed(1) + '" fill="none" stroke="#F7CF55" stroke-width="1.6" opacity=".85"/><path d="M' + (-r * .7).toFixed(1) + " " + (-r * .7).toFixed(1) + "A" + r + " " + r + " 0 0 1 " + (r * .7).toFixed(1) + " " + (-r * .7).toFixed(1) + '" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>' +
    '<circle r="' + (r * .64).toFixed(1) + '" fill="url(#' + u + 'jd)"/><circle r="' + (r * .64).toFixed(1) + '" fill="none" stroke="url(#' + u + 'ja)" stroke-width="1.6"/><g class="vt-jante">' +
    [0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map(a => '<path d="M0 ' + (-r * .17).toFixed(1) + "L0 " + (-r * .56).toFixed(1) + '" stroke="url(#' + u + 'ja)" stroke-width="1.8" opacity=".85" transform="rotate(' + a + ')"/>').join("") +
    '</g><circle r="' + (r * .16).toFixed(1) + '" style="fill:' + c + '"/><circle r="' + (r * .07).toFixed(1) + '" fill="#fff" opacity=".7"/></g>';
  let drap = "", bras = "";
  if (avecDrapeau) {
    const t = String(o.drapeau), fs = t.length <= 4 ? 50 : t.length <= 5 ? 44 : 36;
    drap = '<path d="M276 ' + (haut + 60) + 'L276 6" stroke="#C9CFD6" stroke-width="4" stroke-linecap="round"/>' +
      '<g class="vt-drapeau"><clipPath id="' + u + 'f"><path d="M278 8C312 0 350 16 386 8S446 0 470 8V94C446 86 418 100 386 94S312 86 278 94Z"/></clipPath>' +
      '<g clip-path="url(#' + u + 'f)"><rect x="276" y="0" width="196" height="104" fill="#FBFBF8"/><rect x="446" y="0" width="26" height="104" fill="url(#' + u + 'd)"/><rect x="276" y="0" width="196" height="104" fill="url(#' + u + 'o)"/></g>' +
      '<text id="t-compte" x="362" y="' + (51 + fs * .36).toFixed(0) + '" text-anchor="middle" style="font:italic 800 ' + fs + 'px var(--f-display);letter-spacing:.02em;fill:#11151B">' + esc(t) + "</text></g>" +
      '<defs><pattern id="' + u + 'd" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" fill="#fff"/><rect width="6.5" height="6.5" fill="#111"/><rect x="6.5" y="6.5" width="6.5" height="6.5" fill="#111"/></pattern>' +
      '<linearGradient id="' + u + 'o" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#000" stop-opacity=".1"/><stop offset=".55" stop-color="#fff" stop-opacity=".2"/><stop offset=".8" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>';
    bras = '<path d="M268 ' + (haut + 88) + 'L276 ' + (haut + 50) + '" style="stroke:' + c + '" stroke-width="7.5" stroke-linecap="round"/><path d="M268 ' + (haut + 88) + 'L276 ' + (haut + 50) + '" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="270.5" y="' + (haut + 43) + '" width="11" height="10" rx="4" fill="#1b1f26"/><rect x="270.5" y="' + (haut + 49) + '" width="11" height="3" style="fill:' + c + '"/>';
  }
  const defs = '<defs>' + defsMotif(u, lv === "couleur" || neon ? "" : lv, c) +
    '<linearGradient id="' + u + 'sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".22" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>' +
    '<linearGradient id="' + u + 'cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f38"/><stop offset="1" stop-color="#0a0c0f"/></linearGradient>' +
    '<radialGradient id="' + u + 'pn" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#3a3f48"/><stop offset=".75" stop-color="#121418"/><stop offset="1" stop-color="#050607"/></radialGradient>' +
    '<radialGradient id="' + u + 'ja" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#aeb6c1"/><stop offset="1" stop-color="#4b525c"/></radialGradient>' +
    '<radialGradient id="' + u + 'jd" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4a515b"/><stop offset=".7" stop-color="#1b1f25"/><stop offset="1" stop-color="#0d0f12"/></radialGradient>' +
    '<linearGradient id="' + u + 'ti" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d6570"/><stop offset=".5" stop-color="#f2f4f6"/><stop offset="1" stop-color="#7b838e"/></linearGradient>' +
    '<linearGradient id="' + u + 'br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<clipPath id="' + u + 'cl"><path d="' + CORPS + '"/><path d="' + PONTON + '"/></clipPath>' +
    '<filter id="' + u + 'fl" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>' +
    (o.reflet ? '<linearGradient id="' + u + 'rm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="' + u + 'mk" maskUnits="userSpaceOnUse" x="0" y="' + sol + '" width="480" height="60"><rect x="0" y="' + sol + '" width="480" height="60" fill="url(#' + u + 'rm)"/></mask>' : "") + "</defs>";
  const voiture = '<g id="' + u + 'car"><g class="vt-caisse">' +
    // aileron arrière
    '<path d="M8 30L32 26 36 110 14 112Z" fill="url(#' + u + 'cb)"/>' + (lv === "gantinfini" ? aileronGant(u) : "") + '<path d="M8 30L32 26 32.5 32 8.5 36Z" style="fill:' + (neon ? c : c) + '"/>' +
    '<path d="M44 56L52 56 58 100 48 102Z" fill="url(#' + u + 'cb)"/>' +
    '<path d="M2 50C18 44 40 44 62 48L62 55C40 53 18 53 2 59Z" fill="url(#' + u + 'cb)"/>' +
    '<path d="M4 34C20 28 42 28 62 32L62 39C42 37 20 37 4 43Z" style="' + peinture + '"/><path d="M4 34C20 28 42 28 62 32L62 39C42 37 20 37 4 43Z" fill="url(#' + u + 'sh)"/>' +
    '<text x="33" y="38.5" text-anchor="middle" style="font:italic 800 6.5px var(--f-display);letter-spacing:.12em;fill:' + (claire ? "#11151B" : "#fff") + '" opacity=".9">VERSUS</text>' +
    // fond plat et diffuseur
    '<path d="M28 122L420 122 422 129 70 132 30 128Z" fill="url(#' + u + 'cb)"/>' +
    // caisse et ponton
    '<path d="' + CORPS + '" style="' + peinture + '"/><path d="' + PONTON + '" style="' + peinture + '"/>' +
    '<g clip-path="url(#' + u + 'cl)">' +
      (neon ? '<path d="M120 112H308M150 100H290" style="stroke:' + c + ';filter:drop-shadow(0 0 3px ' + c + ')" stroke-width="1.6"/>' : "") +
      '<rect x="0" y="113" width="480" height="20" fill="url(#' + u + 'cb)" opacity=".92"/>' +
      '<path d="M0 113H480" stroke="' + filet + '" stroke-width="1.6" opacity=".9"/>' +
      '<rect x="0" y="40" width="480" height="92" fill="url(#' + u + 'sh)"/>' +
      (lv === "oranime" && STYLES_LEGENDE.oranime ? habillageOrVivant(u, STYLES_LEGENDE.oranime) : lv === "roinoel" && STYLES_LEGENDE.livreeRoi ? habillageRoiNoelStyle(u, STYLES_LEGENDE.livreeRoi) : lv === "chocolat" ? habillageChocolat() : lv === "roinoel" ? habillageRoiNoel() : lv === "carte" ? habillageCarte() : lv === "ver" ? habillageVer() : lv === "gantinfini" ? habillageGant(u) : habillageDepart(lv, u, hexTeinte(o.nom, "livree", e))) +
      (e.finition === "mat" ? '<rect x="0" y="40" width="480" height="92" fill="#2A2E35" opacity=".22"/>' : "") +   // v20.68 · finition Mat : la caisse adoucie
      (["oranime", "chrome", "or", "platine", "rubis", "orrose", "chocolat", "roinoel", "gantinfini"].includes(lv) || e.finition === "brillant" ? '<rect class="vt-brille" x="-90" y="40" width="70" height="92" fill="url(#' + u + 'br)" transform="skewX(-20)" opacity="' + (lv === "oranime" || lv === "gantinfini" ? ".9" : e.finition === "brillant" ? ".6" : ".35") + '"/>' : "") +
    "</g>" +
    (neon ? '<path d="' + CORPS + '" fill="none" style="stroke:' + c + ';filter:drop-shadow(0 0 4px ' + c + ') drop-shadow(0 0 9px ' + c + ')" stroke-width="2"/>' : "") +
    // entrée d'air du ponton, reflets
    '<path d="M298 96C304 96 307 99 307 104V112H300Z" fill="#07080b"/>' +
    '<path d="M142 83C160 76 178 58 196 50" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M278 90C320 95 380 101 444 108" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
    '<path d="M190 96L296 95" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none"/>' +
    // caméra, rétroviseur, numéro
    '<rect x="197" y="43" width="12" height="5" rx="1.5" fill="#0b0d11"/><rect x="199" y="44" width="8" height="1.6" style="fill:' + c + '"/>' +
    '<path d="M284 92L286 84" stroke="#0b0d11" stroke-width="2"/><rect x="278" y="78" width="15" height="7" rx="3" style="' + peinture + '"/><rect x="278" y="78" width="15" height="7" rx="3" fill="url(#' + u + 'sh)"/>' +
    '<text x="250" y="117" text-anchor="middle" style="font:italic 800 21px var(--f-display);' + (lv === "roinoel" && STYLES_LEGENDE.livreeRoi === "B" ? "fill:#8E0B1C;stroke:#FFFDF6;stroke-width:3.4;stroke-linejoin:round;paint-order:stroke" : "fill:" + (claire ? "#11151B" : "#fff") + ";stroke:rgba(0,0,0,.35);stroke-width:.6;paint-order:stroke") + '">' + e.numero + "</text>" +   // v21.86 : en manteau du Père Noël (B), le numéro passe sur l'hermine blanche : rouge cerné de blanc, lisible partout
    (lv === "gantinfini" ? "" : '<text x="160" y="108" text-anchor="middle" style="font:italic 800 8px var(--f-display);letter-spacing:.2em;fill:' + (claire ? "#11151B" : "#fff") + '" opacity=".75">VERSUS</text>') +   // 🧤 le gantelet prend sa place
    // pilote, rebord du cockpit, halo
    '<g transform="translate(236 75) scale(1.08)">' + casqueForme(u + "c", e.casque, c, e.finition, false, teintesHex(o.nom, e)) + "</g>" +
    '<path d="M214 87C230 83 250 83 264 87" stroke="#0b0d11" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M212 74C224 57 252 56 268 86" fill="none" stroke="url(#' + u + 'ti)" stroke-width="4.6" stroke-linecap="round"/>' +
    (e.trainee === "sabre" ? '<g class="vt-sabre"><path d="M178 44L14 34" stroke="#FF2A3A" stroke-width="13" stroke-linecap="round" opacity=".25" style="filter:blur(3px)"/><path d="M178 44L16 34" stroke="#FF3A48" stroke-width="4.6" stroke-linecap="round"/><path d="M178 44L18 34.2" stroke="#FFF1F1" stroke-width="1.7" stroke-linecap="round"/>' +
      '<g transform="rotate(3.5 190 45)"><rect x="176" y="41" width="22" height="8" rx="2" fill="#2B2F36" stroke="#AEB7C2" stroke-width="1"/><path d="M181 41v8M186 41v8M191 41v8" stroke="#AEB7C2" stroke-width=".9"/><rect x="196" y="42.5" width="3" height="5" fill="#C8321E"/></g></g>' : "") +
    (e.finition === "feuilledor" ? '<g class="vt-feuilles">' + [[120, 104, 20], [150, 90, 70], [176, 100, 130], [214, 96, 200], [256, 104, 250], [300, 100, 300], [340, 108, 40], [380, 110, 160], [96, 108, 110], [60, 46, 80]].map(([x, y, a]) =>
      '<path d="M' + (x - 3) + " " + y + "L" + (x - .4) + " " + (y - 2.6) + "L" + (x + 3) + " " + (y - .8) + "L" + (x + 1.2) + " " + (y + 2.4) + 'Z" fill="#F7CF55" stroke="#FFF6CC" stroke-width=".5" transform="rotate(' + a + " " + x + " " + y + ')"/>').join("") + "</g>" : "") +
    // aileron avant
    '<path d="M420 104L420 128" stroke="#0b0d11" stroke-width="2.4"/>' +
    '<path d="M376 132C400 128 430 128 466 132L466 136C430 134 400 134 376 138Z" fill="url(#' + u + 'cb)"/>' +
    '<path d="M386 126C408 122 436 123 462 126L462 129.5C436 127 408 127 386 131Z" style="' + peinture + '"/><path d="M386 126C408 122 436 123 462 126L462 129.5C436 127 408 127 386 131Z" fill="url(#' + u + 'sh)"/>' +
    '<path d="M458 116L466 116 468 142 456 142Z" fill="url(#' + u + 'cb)"/>' +
    "</g>" + roue(98, 116, 34) + roue(372, 119, 31) + "</g>";
  return '<svg class="voiture' + (o.roule ? " roule" : "") + (o.idle ? " idle" : "") + (estOrMJ("livree", e) ? " or-mj" : "") + '" viewBox="0 0 480 ' + H + '" role="img" aria-label="' + esc(o.label || "Voiture de " + o.nom) + '">' + defs +
    '<g class="vt-sol"><path d="M0 ' + sol + 'H480" stroke="currentColor" stroke-width="1.5" opacity=".22" stroke-dasharray="26 18"/></g>' + drap +
    '<ellipse cx="240" cy="' + (sol - 2) + '" rx="215" ry="7" fill="#000" opacity=".55" filter="url(#' + u + 'fl)"/>' +
    '<g transform="translate(6 ' + haut + ')"><g class="vt-trainee">' + traineeFx + "</g>" + voiture + "</g>" + bras +
    (o.reflet ? '<g mask="url(#' + u + 'mk)"><use href="#' + u + 'car" transform="translate(6 ' + (2 * sol - haut) + ') scale(1 -1)"/></g>' : "") +
    "</svg>";
}

/* ---------- Teaser : la voiture, le drapeau, le compte à rebours ---------- */
function compteRebours(maintenant) {
  const ms = SAISON.chauffe - maintenant;
  if (ms <= 0) return "GO";
  if (ms <= 3600e3) return Math.ceil(ms / 60e3) + " min";
  if (ms <= 96 * 3600e3) return Math.ceil(ms / 3600e3) + " h";
  return "J-" + Math.round((SAISON.chauffe - new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate())) / 864e5);
}
function teaser() {
  const now = new Date(), noel = false;   // v17.14 (Théo) : la page d'attente reste comme avant le 20/11 (rien sur ce qui arrive)
  const qui = D.personnes.some(p => p.nom === ETAT.moi) ? ETAT.moi : (D.personnes[0] || {}).nom;
  const e = Object.assign({}, BASE_ECURIE, { numero: numeroParDefaut(qui) });
  return '<section class="teaser">' + svgVoiture({ nom: qui, e, drapeau: compteRebours(now), roule: true, reflet: true, label: "Tour de chauffe le samedi 21 novembre à 9 h, saison 1 le 1er janvier 2027" }) +
    '<div class="t-txt"><div class="t-saison">Saison 1</div><div class="t-date">🔥 Tour de chauffe le samedi 21 novembre à 9 h · 🏁 départ le 1<sup>er</sup> janvier 2027</div>' +
    '<p class="t-phrase">Tout le monde sur la ligne de départ.<br>Même point de départ, mêmes chances.</p>' +
    (noel ? '<div class="t-concept">' +
      '<div><b>🔥 Tour de chauffe</b><span>Décembre pour découvrir les règles, sans que rien ne compte. Vos cartes de janvier se posent pendant les fêtes.</span></div>' +
      '<div><b>🏁 Championnat</b><span>Chaque mois : ' + baremeAffiche().join(", ") + ' points, et +1 🎯 si tu bats le ' + esc(D.marche.indices[iRef()]) + '.</span></div>' +
      '<div><b>🏎️ Grand Prix</b><span>Un circuit à thème par mois : 12 univers gardés secrets jusqu\'à fin décembre. Vos voitures en 3D, 25 points le tour.</span></div>' +
      '<div><b>🃏 Cartes de course</b><span>4 cartes de stratégie, les mêmes pour tous. Une par mois, face cachée.</span></div>' +
      (estAdmin() ? '<div><b>🎁 Nouveautés en cours de saison</b><span>' + etapesJeu().map(e => e.ico + " " + esc(e.nom) + " (" + esc(moisEtape(e).replace(/ \d{4}$/, "")) + ")").join(" · ") + ". Chaque règle est expliquée le 20 du mois d'avant, quand sa fenêtre s'ouvre.</span></div>" : '<div><b>🎁 Et plus tard…</b><span>D\'autres surprises arrivent en décembre.</span></div>') +   // v17.8 : liste cachée aux joueurs
      '<div><b>🙂 Ta tête au volant</b><span>Ton portrait animé, à côté de ton nom.</span></div></div>' +
      '<button class="btn acc" type="button" id="teaser-regles">📖 Lire toutes les règles</button>' +
      '<p class="t-note">Tout repart de zéro le 1<sup>er</sup> janvier : ce qui s\'est passé avant ne compte pas.</p>'
      : '<p class="t-note">On en dit plus le samedi 21 novembre.</p>') + "</div>" +

    "</section>";
}
let MINUTEUR_TEASER = null;
function animerCompte() {
  clearInterval(MINUTEUR_TEASER);
  MINUTEUR_TEASER = setInterval(() => {
    const t = document.getElementById("t-compte");
    if (!t || vueActive() !== "trophees") { clearInterval(MINUTEUR_TEASER); return; }
    if (chauffeOuverte()) { clearInterval(MINUTEUR_TEASER); rendreTrophees(); return; }
    const txt = compteRebours(new Date());
    if (t.textContent !== txt) { t.textContent = txt; const fs = txt.length <= 4 ? 50 : txt.length <= 5 ? 44 : 36; t.style.fontSize = fs + "px"; t.setAttribute("y", (51 + fs * .36).toFixed(0)); }
  }, 20000);
}

/* ---------- Bloc saison : Course · Stand · Écurie · Défis ---------- */
let ECU = null;   // brouillon de l'écurie en cours de réglage
/* ---------- v21.65 · Podium : la petite barre « 🛠️ Admin · Mode : … · Ouvrir › » (avant : 3 modes et 9 gros boutons ici).
   Tout se règle dans Réglages › 🛠️ Admin (js/admin.js) ; la barre n'apparaît que mode admin allumé, pour le rôle admin du serveur (apercuAutorise). */
function modeAdmin() { return vueJoueur() ? "joueur" : apercuSaison() ? "tout" : "reel"; }
const MODES_ADMIN = { tout: "Tout afficher", joueur: "Vue joueur", reel: "Le réel" };
function barreAdmin() {
  if (!apercuAutorise()) return "";
  const m = modeAdmin(), quand = m === "joueur" && window.DATE_SIM ? " · " + esc(new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "short" })) : "";
  return '<button type="button" class="adm-pil" data-adm-ouvrir aria-label="Ouvrir le bloc Admin des Réglages"><b>🛠️ Admin</b><span>Mode : <em>' + MODES_ADMIN[m] + quand + "</em></span><i>Ouvrir ›</i></button>";
}
function brancherBarreAdmin(v) {
  v.querySelectorAll("[data-adm-ouvrir]").forEach(x => x.addEventListener("click", () => ouvrirReglages("regl-adm")));
}
/** J3 (relecture joueur du 17/12/2026) · plus de 3 saisons (dès 2030, 24 en 2050) : « ◀ [Saison N ▾] ▶ » au lieu d'une rangée qui défile de côté (tient à 360 px) */
function htmlSaisonsCompact(ys, y) {
  const i = ys.indexOf(y), nom = a => estChauffe(a) ? "🔥 Chauffe" : "Saison " + numeroSaison(a), av = ys[i - 1], ap = ys[i + 1];
  const fl = (a, t, l) => '<button type="button" class="chip-s s-yf"' + (a ? ' data-saison="' + a + '" aria-label="' + esc(l + " : " + nom(a)) + '"' : ' disabled aria-hidden="true"') + ">" + t + "</button>";
  return '<div class="s-ys s-ys-c">' + fl(av, "◀", "Saison d'avant") + '<span class="s-ysw"><select class="chip-s on s-ysel" aria-label="Choisir la saison">' +
    ys.slice().reverse().map(a => '<option value="' + a + '"' + (a === y ? " selected" : "") + ">" + nom(a) + (estChauffe(a) ? "" : " · " + a) + "</option>").join("") + "</select></span>" + fl(ap, "▶", "Saison d'après") + "</div>";
}
function blocSaison() {
  const ys = anneesPodium(), y = saisonCourante(), ch = estChauffe(y);
  const o = ongletPodium();
  const b = (id, lib) => '<button type="button" data-pod="' + id + '" aria-pressed="' + (o === id) + '">' + lib + "</button>";
  return '<section class="saison"><div class="saison-h"><div><span class="s-k">' + (ch ? "Tour de chauffe · décembre 2026" : "Saison " + numeroSaison(y) + " · " + y + (apercuSaison() ? " (répétition)" : "")) + "</span><h2>" + (ch ? "La chauffe" : "Le championnat") + '</h2></div><div class="s-droite">' +
    '<button class="regles-b" type="button" id="regles-ouvrir" aria-label="Règles du jeu">' + icoOu("regles", "📖") + ' Règles</button></div></div>' +
    (ys.length > 3 ? htmlSaisonsCompact(ys, y) : ys.length > 1 ? '<div class="s-ys">' + ys.map(a => '<button type="button" class="chip-s' + (a === y ? " on" : "") + '" data-saison="' + a + '">' + (estChauffe(a) ? "🔥 Chauffe" : "Saison " + numeroSaison(a)) + "</button>").join("") + "</div>" : "") +
    /* v21.12 (Théo, 26/11) : plus de bandeau « Tour de chauffe » sous le titre (la piste remonte) ; la chauffe reste expliquée dans 📖 Règles (Ce mois-ci, L'essentiel) */
    (standSeul(y) ? '<div class="chauffe-b">🏁 <span><b>Saison ' + numeroSaison(y) + '</b> le 1<sup>er</sup> janvier · d\'ici le 31/12, au Stand : ta carte, ton pronostic (et ta pole), ton rival.</span></div>' : "") +
    '<div class="pod-tabs" role="group" aria-label="Saison">' + (standSeul(y) ? "" : b("gp", "<span>" + icoOu("course", "🏁") + "</span>Course")) + b("stand", "<span>" + icoOu("stand", "🃏") + "</span>Stand" + compteCartesTab(y) + (rappelCartes() ? '<i class="pastille" aria-label="à faire"></i>' : "")) + (ecurieOuverte() ? b("ecurie", "<span>" + icoOu("ecurie", "🏎️") + "</span>Écurie" + (o !== "ecurie" && nouveauxEcurie(quiEcurie()).length ? '<i class="pastille ecu-nb" aria-label="' + nouveauxEcurie(quiEcurie()).length + ' nouvel objet">' + nouveauxEcurie(quiEcurie()).length + "</i>" : "")) : "") +
    (basesSeules() && !trophAVenir() ? "" : b("defis", "<span>" + icoOu("trophees", "🏆") + "</span>Trophées")) + "</div>" +
    '<div class="s-corps">' + (o === "ecurie" ? htmlEcurie() : o === "defis" ? (basesSeules() && !(adminActif() && !vueJoueur()) && !trophBourseApercu() ? htmlTrophAVenir() : htmlVitrines()) : o === "stand" ? htmlStand(y) : htmlGrandPrix(yCourseGP(y))) + "</div></section>";   // v21.65 : « Règles et idées en réserve » est dans Réglages › 🛠️ Admin › Archives
}
/** Onglet du Podium : l'ancien « Championnat » est maintenant dans le Grand Prix */
/** v22.10 (Théo, 04/12 : « la partie Trophées sera affichée, mais il n'y aura rien dedans : à venir ») · pendant la chauffe, avec la nouvelle
 *  présentation (🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine), l'onglet 🏆 Trophées est là mais vide : rien n'est dévoilé avant le 1er janvier */
/** 🔒 (relecture du 16/12/2026) l'objectif d'un succès ou d'une Légende qui cite une règle pas encore annoncée (pronostic et pole le 20/12, rattrapage le 1/1) :
 *  un texte neutre tant que la règle n'est pas visible (regleVisible), pour que l'aperçu des trophées ne dévoile rien avant sa date */
function defSucces(x) {
  try { const r = (x.regles || []).filter(id => !regleVisible(id)); if (!r.length) return x.def;
    const j = Math.max.apply(null, r.map(id => annonceEtape(etape(id)))), jj = j % 100, mm = Math.floor(j / 100) % 100;
    return "objectif dévoilé le " + (jj === 1 ? "1er" : jj) + " " + ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][mm - 1] + ", avec sa règle 🔒"; }
  catch (e) { return x.def; }
}
function trophAVenir() { try { return typeof vitOn === "function" && vitOn(); } catch (e) { return false; } }
/** 🏆 (Théo, 16/12/2026 : « mets en ligne les trophées de la Bourse », avec la vidéo de la Bourse envoyée le même jour) · à partir du 16/12/2026 à 0 h (heure de Paris),
 *  l'onglet 🏁 Bourse › 🏆 Trophées montre à tous l'APERÇU des trophées (Succès, Titres, Gant, Légendes : ce qui est dans la vidéo), comme l'admin le voyait ;
 *  rien n'est gagnable avant le 1er janvier 2027 (bandeau « Aperçu »), et toujours rien des 12 univers (les Mondes sont dans 🎮 Jeux). */
const TROPH_BOURSE_APERCU = new Date("2026-12-16T00:00:00+01:00").getTime();
function trophBourseApercu() { try { return Date.now() >= TROPH_BOURSE_APERCU && typeof vitOn === "function" && vitOn(); } catch (e) { return false; } }
function htmlTrophAVenir() { return '<div class="troph-avenir"><span aria-hidden="true">🏆</span><b>Trophées : à venir</b><small>Ils seront dévoilés bientôt. Patience…</small></div>'; }
function ongletPodium() {   // v20.44 (règle de Théo) : pendant la chauffe et le Stand de fin décembre, PAS d'onglet Trophées pour les joueurs (révélations du 20/12 et du 1/1) ; l'admin voit tout en « Tout afficher »
  if (standSeul(saisonCourante())) return ETAT.podium === "ecurie" && ecurieOuverte() ? "ecurie" : ETAT.podium === "defis" && trophAVenir() ? "defis" : "stand"; return (basesSeules() ? (ecurieOuverte() ? ["gp", "stand", "ecurie"] : ["gp", "stand"]).concat(trophAVenir() ? ["defis"] : []) : ["gp", "stand", "ecurie", "defis"]).includes(ETAT.podium) ? ETAT.podium : "gp";   // v20.61 : l'Écurie dès le 1/12
}
/** ★ (Théo, 15/12/2026) · sous le classement de la Course : 📈 la courbe de la saison (le prénom au bout de chaque courbe), le champion et les annonces,
 *  puis 📊 Mois par mois (replié : le tableau de tous, chaque case se touche → son pourquoi). Le détail de chaque pilote est dans SA ligne du classement (js/4-grandprix.js). */
function htmlDetailPoints(y, annonces) {
  const c = championnat(y); annonces = annonces || ""; if (!c.mois.length) return annonces;
  const noms = c.classement;
  // 🧮 (Théo, 12/12/2026) : chaque case se touche → le pourquoi de ses points, juste sous le tableau (comme le détail par jeu du classement des Jeux)
  if (PTS_CASE && !caseDePoints(c, PTS_CASE)) PTS_CASE = "";
  const tab = '<div class="scroll-x"><table class="tab ch-t" data-pts-y="' + y + '"><thead><tr><th>Mois</th>' + noms.map(n => '<th><i style="background:' + couleur(n) + '"></i>' + esc(n) + "</th>").join("") + "</tr></thead><tbody>" +
    c.mois.slice().reverse().map(m => "<tr><td>" + GPS[circuitDe(m.k)].drap + " " + esc(moisCourt(m.k)) + (m.spec ? " " + m.spec.ico : "") + "</td>" + noms.map(n => { const x = m.l.find(z => z.nom === n), cle = m.k + "|" + n, on = PTS_CASE === cle;
      return x ? '<td class="pts-c' + (x.rg === 1 ? " r1" : "") + (on ? " on" : "") + '" data-pts-case="' + esc(cle) + '" role="button" tabindex="0" aria-expanded="' + on + '" aria-controls="pts-pq" aria-label="' + esc(n + ", " + moisLong(m.k) + " : " + x.p + " point" + (Math.abs(x.p) > 1 ? "s" : "") + ". Toucher pour le détail.") + '">' + x.p + (x.bonus ? "<sup>🎯</sup>" : "") + "</td>" : '<td class="muted">·</td>'; }).join("") + "</tr>").join("") +
    '<tr class="cs-tot"><td>Total</td>' + noms.map(n => "<td>" + (c.tot[n] ? c.tot[n].pts : 0) + "</td>").join("") + "</tr>" +
    '</tbody></table></div><div class="pts-pq-box" id="pts-pq" aria-live="polite">' + (PTS_CASE ? htmlPourquoiCase(c, PTS_CASE) : "") + "</div>";
  return '<section class="cs-bloc pts-courbe"><header class="cs-bh"><h3>📈 Les points de la saison</h3></header>' + boiteGraphe("g-champ", []) + "</section>" +
    (c.complete ? '<div class="bref">🏆 <b>' + (c.chauffe ? premiersChauffe(c).map(esc).join("</b> & <b>") : esc(c.classement[0])) + "</b> " + (c.chauffe ? (premiersChauffe(c).length > 1 ? "remportent ex æquo le tour de chauffe." : "remporte le tour de chauffe.") : "est champion de la saison " + numeroSaison(y) + ".") + "</div>" : "") + annonces +   // v17.66 (Théo) : la courbe du championnat reste toujours visible
    '<details class="pts-det cs-repli" id="pts-det"' + (ETAT.ptsOuvert === "1" ? " open" : "") + '><summary>📊 Mois par mois <small>le tableau de tous</small></summary>' + tab + "</details>";
}
/* ============================================================
   🧮 LE POURQUOI DES POINTS, case par case, et ✨ LES BONUS DE SAISON (Théo, 12/12/2026)
   Seulement de l'AFFICHAGE, lu dans le calcul existant (championnat) : rien ne change au calcul des points,
   ni au serveur (versus/PodiumCommun.js, généré depuis ce fichier : pas besoin de le régénérer).
   · Une case (un pilote, un mois) → « 1er : +5 · 🎯 bat le S&P 500 : +1 · 🚀 Turbo : +2 » = le total de la case (test : outils-tests/tpourquoi-points.js).
   · Bonus de saison : 🔥 série (où en est chacun), 😈 rival secret (on ne voit QUE le sien, jamais celui d'un autre),
     🛡️ régularité (+3 en fin de saison ; départage : le plus de mois positifs ; encore égalité : +3 chacun). Jamais un montant.
   ============================================================ */
let PTS_CASE = "";   // la case ouverte : "aaaamm|nom" ("" = aucune)
/** la ligne calculée d'une case "aaaamm|nom" (null si elle n'existe pas dans cette saison) */
function caseDePoints(c, cle) {
  const i = String(cle).indexOf("|"), k = +String(cle).slice(0, i), n = String(cle).slice(i + 1);
  const m = c.mois.find(z => z.k === k), x = m && m.l.find(z => z.nom === n);
  return x ? { m, x, k, n } : null;
}
const signePts = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
/** les morceaux des points d'une case : [{ ico, t, v }] ; leur somme = x.p (le total de la case) */
function pourquoiPoints(m, x, moi) {
  const l = [], add = (ico, t, v) => l.push({ ico, t, v });
  const exae = m.l.filter(z => z.rg === x.rg).length > 1, n = m.l.length, idx = (D.marche.indices || [])[iRef()] || "S&P 500";
  // la place (×2 et plancher compris) : toujours affichée, même à 0
  let tp = (x.rg === 1 ? "1er" : x.dernier ? "dernier" : x.rg + "e") + (exae ? " ex æquo" : "") + " du mois";
  if (x.piege === "nuit" && x.dernier) tp += " (🍬 Bonbon de consolation)";
  if (x.mult > 1) tp += " : " + x.base + " pt" + (x.base > 1 ? "s" : "") + " × 2 (" + (m.spec ? m.spec.ico + " " + m.spec.nom : "points doublés") + (x.plancher ? ", 2 au moins" : "") + ")";
  add("🏁", tp, x.base * x.mult + (x.plancher || 0));
  if (x.bonus) add("🎯", "bat le " + idx, x.bonus);
  if (x.vainq) add("🪱", "vainqueur, Chevaucheur des sables", x.vainq);
  cartesLigne(x).forEach(z => { const d = carteDef(z.id); if (!d) return;
    add(d.ico, d.nom + (d.bonus ? " (carte bonus)" : "") + (z.cible ? " contre " + z.cible : "") + (z.invalide ? (z.piege ? " (interdite ce mois-ci)" : z.deja ? " (déjà jouée)" : " (pas encore piochée)") : ""), z.invalide ? 0 : z.gain || 0); });
  if (x.equipe) add("🤝", "équipe : tout le monde bat le " + idx, x.equipe);
  if (x.serie) add("🔥", "série : " + x.serie + " mois d'affilée sans finir dernier", 1);
  if (x.prono && x.prono.pts) add("🔮", "pronostic" + (x.prono.pole ? " (dont 🅿️ pole +1)" : ""), x.prono.pts);
  if (x.defi) add("🏁", "défi du mois réussi", x.defi);
  const avant = l.reduce((s, z) => s + z.v, 0); if (avant < 0) add("🛟", "un mois ne descend jamais sous 0", -avant);
  if (x.rival) add("😈", (x.nom === moi ? "devant ton rival secret (" + x.rival + ")" : "devant son rival secret") + ", en fin de saison", 3);
  if (x.regul !== undefined) add("🛡️", "régularité, en fin de saison", 3);
  return l;
}
/** le détail d'une case, présenté comme le détail par jeu du classement des Jeux : mois · le pourquoi · le total */
function htmlPourquoiCase(c, cle) {
  const o = caseDePoints(c, cle); if (!o) return "";
  const P = pourquoiPoints(o.m, o.x, quiEcurie()), tot = o.x.p;
  return '<ul class="jxs-det pts-pq" aria-label="' + esc("Le pourquoi des points de " + o.n + ", " + moisLong(o.k)) + '"><li class="jxs-som"><span><i class="pts-pq-c" style="background:' + couleur(o.n) + '"></i>' + esc(o.n) + " · " + esc(moisLong(o.k)) + "</span><span>" + tot + " pt" + (Math.abs(tot) > 1 ? "s" : "") + "</span></li>" +
    '<li><span class="jxs-m">' + esc(moisCourt(o.k)) + '</span><span class="jxs-d">' + P.map(z => '<span class="pts-pq-i">' + z.ico + " " + esc(z.t) + " : <b>" + signePts(z.v) + "</b></span>").join("") + '</span><b class="jxs-t">= ' + tot + "</b></li></ul>";
}
function basculerCasePoints(td) {
  const cle = td.dataset.ptsCase, t = td.closest("table"), y = t ? +t.dataset.ptsY : 0, box = document.getElementById("pts-pq"); if (!y || !box) return;
  PTS_CASE = PTS_CASE === cle ? "" : cle;
  t.querySelectorAll("td[data-pts-case]").forEach(z => { const on = z.dataset.ptsCase === PTS_CASE; z.classList.toggle("on", on); z.setAttribute("aria-expanded", String(on)); });
  box.innerHTML = PTS_CASE ? htmlPourquoiCase(championnat(y), PTS_CASE) : "";
  if (PTS_CASE && box.scrollIntoView) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
document.addEventListener("click", ev => { const td = ev.target.closest && ev.target.closest("td[data-pts-case]"); if (td) basculerCasePoints(td); });
document.addEventListener("keydown", ev => { if (ev.key !== "Enter" && ev.key !== " ") return; const td = ev.target.matches && ev.target.matches("td[data-pts-case]") ? ev.target : null; if (!td) return; ev.preventDefault(); basculerCasePoints(td); });
/** ✨ Bonus de saison : où en est chaque pilote (🔥 série, 🛡️ régularité) et MON 😈 rival secret (jamais celui d'un autre), lus dans le calcul existant,
 *  arrêtés au mois kMax (le dernier mois montré par la Course) ; null pendant le tour de chauffe. Affiché dans la ligne dépliée du classement (★, Théo 15/12/2026). */
function etatBonusSaison(c, y, kMax) {
  if (c.chauffe || !c.mois.length) return null;
  const mois = c.mois.filter(m => !kMax || m.k <= kMax); if (!mois.length) return null;
  const vS = regleVisible("serie"), vR = true,   /* Théo, 15/12 : la régularité visible toute l'année (on sait qu'elle existe avant son annonce) */ vRi = regleVisible("rival"), moi = quiEcurie(), noms = c.classement, fin = c.complete && mois.length === c.mois.length, der = mois[mois.length - 1];
  // 🔥 la série de chacun, rejouée comme le calcul : +1 mois sans finir dernier, retour à 0 si dernier ou absent
  const S = {}, G = {}; mois.forEach(m => { Object.keys(S).forEach(n => { if (!m.l.some(x => x.nom === n)) S[n] = 0; }); m.l.forEach(x => { S[x.nom] = x.dernier ? 0 : (S[x.nom] || 0) + 1; if (x.serie) G[x.nom] = (G[x.nom] || 0) + 1; }); });
  // 🛡️ la régularité : fois dernier, mois positifs ; en tête = le moins souvent dernier, puis le plus de mois positifs (encore égalité : chacun)
  const R = {}; noms.forEach(n => { R[n] = { d: mois.filter(m => m.l.some(z => z.nom === n && z.dernier)).length, pos: mois.filter(m => m.l.some(z => z.nom === n && z.r > 0)).length }; });
  const dMin = Math.min(...noms.map(n => R[n].d)), pMax = Math.max(...noms.filter(n => R[n].d === dMin).map(n => R[n].pos)), tete = noms.length >= 2 ? noms.filter(n => R[n].d === dMin && R[n].pos === pMax) : [];
  const pts = n => { for (let j = mois.length - 1; j >= 0; j--) if (mois[j].cumul[n] !== undefined) return mois[j].cumul[n]; return null; };
  const place = n => fin ? (noms.indexOf(n) + 1 || null) : (der.places || {})[n] || null;
  // 😈 MON rival secret, et seulement le mien
  let riv = null;
  if (vRi && moi && c.tot[moi] && c.tot[moi].n) { const r = rivalDe(y, moi), rr = r && !r.cache && r.r;
    riv = !rr ? { aucun: true } : { r: rr, fin, gagne: !!(c.finSaison && c.finSaison.rival[moi]), classe: place(rr) !== null && pts(rr) !== null, devant: (place(moi) || 99) < (place(rr) || 99), ec: pts(rr) !== null ? (pts(moi) || 0) - pts(rr) : null }; }
  return { vS, vR, vRi, fin, der, S, G, R, tete, gagneR: n => (c.finSaison ? c.finSaison.regul : []).includes(n), riv, moi };
}
/** les bonus de saison d'UN pilote, en petites lignes (le rival seulement sur MA ligne) */
function htmlBonusLigne(B, n) {
  if (!B) return "";
  const l = [], li = (ico, h) => l.push('<li><span class="i" aria-hidden="true">' + ico + "</span><span>" + h + "</span></li>");
  if (B.vS) { const s = B.S[n] || 0, reste = 3 - (s % 3), mk = B.der.k % 100 + reste;
    li("🔥", "Série : <b>" + s + " mois</b> sans finir dernier · " + (B.fin ? "saison finie" : s && s % 3 === 0 ? "+1 gagné en " + esc(MOIS_L[B.der.k % 100 - 1]) : mk <= 12 ? "+1 fin " + esc(MOIS_L[mk - 1]) : "plus de +1 cette saison") + (B.G[n] ? " (déjà +" + B.G[n] + ")" : "")); }
  if (B.vR && B.R[n]) { const enTete = B.fin ? B.gagneR(n) : B.tete.includes(n);
    li("🛡️", "Régularité : <b>" + B.R[n].d + "× dernier</b> · " + B.R[n].pos + " mois positif" + (B.R[n].pos > 1 ? "s" : "") + (enTete ? (B.fin ? " · <em>+3 ✓</em>" : " · <em>en tête</em>") : "")); }
  if (B.riv && n === B.moi) { const r = B.riv;
    li("😈", r.aucun ? "Pas de rival secret cette saison."
      : "Ton rival secret <b>" + esc(r.r) + "</b> <small>(toi seul le vois)</small> : " + (r.fin ? (r.gagne ? "tu as fini devant lui, <em>+3 ✓</em>" : "tu n'as pas fini devant lui, pas de +3")
        : !r.classe ? "pas encore classé" : (r.devant ? "tu es devant" : "tu es derrière") + (r.ec ? " (" + signePts(r.ec) + " pt" + (Math.abs(r.ec) > 1 ? "s" : "") + ")" : " (à égalité, au départage)"))); }
  return l.length ? '<ul class="cs-bs" aria-label="Bonus de saison">' + l.join("") + "</ul>" : "";
}
/** la courbe des points de la saison : le prénom au bout de chaque courbe (Théo, 15/12/2026 : plus de pastilles de noms) ; la ligne ouverte du classement fait ressortir sa courbe (fortCourbe) */
function dessinerChampionnat(y) {
  const box = $("#g-champ"); if (!box) return;
  const c = championnat(y), ks = [c.deb].concat(c.mois.map(m => m.k));
  tracer(box, { x: ks, series: c.classement.map(n => ({ nom: n, v: [0].concat(c.mois.map(m => m.cumul[n] !== undefined ? m.cumul[n] : null)), c: couleur(n), w: n === c.classement[0] && c.mois.length ? 3.6 : n === ETAT.moi ? 2.8 : 2, lead: n === c.classement[0] && c.mois.length > 0, fx: equipDe(n).trainee })),
    finEtiq: true, finTxt: (s, v) => s.nom + " " + v, h: 190, fmt: x => x + " pts", fmtAxe: t => Number.isInteger(t) ? String(t) : "", titreX: k => k === c.deb ? "Départ" : "Fin " + moisCourt(k), noteX: k => noteTete(c, k), rangX: (k, n) => rangMois(c, k, n) });
  fortCourbe();
}
/** fait ressortir la courbe du pilote dont la ligne est ouverte (CS_OUVERT), sans redessiner : les autres pâlissent */
function fortCourbe() {
  const svg = document.querySelector("#g-champ svg"); if (!svg) return;
  const fort = typeof CS_OUVERT === "string" && CS_OUVERT && svg.querySelector('[data-s="' + CSS.escape(CS_OUVERT) + '"]') ? CS_OUVERT : "";
  svg.querySelectorAll("[data-s]").forEach(e => { const lui = e.dataset.s === fort, pale = fort && !lui, trait = e.tagName === "path" && !e.classList.contains("fx");
    if (trait && !e.dataset.w0) e.dataset.w0 = e.getAttribute("stroke-width");
    if (pale) e.setAttribute("opacity", "0.22"); else e.removeAttribute("opacity");
    if (trait) e.setAttribute("stroke-width", lui ? "3.8" : e.dataset.w0);
    if (e.classList.contains("fx") || e.classList.contains("g-lead")) e.style.display = fort ? "none" : ""; });
  svg.classList.toggle("g-fort", !!fort);
}
/* v20.23 (idée de Théo du 20/11, avis de l'agent jeu-avocat-du-diable) · la courbe raconte : le mois où le leader change, la bulle le dit.
   Leader = 1re place officielle du mois (même départage que le Classement : points, victoires, performance cumulée) ; le dernier mois d'une
   saison complète suit le classement final (bonus de fin de saison compris). Rien les autres mois. */
/** place officielle d'un pilote à la fin du mois k (dernier mois d'une saison complète : classement final, bonus compris) ; sert à ranger les ex æquo dans la bulle */
function rangMois(c, k, n) {
  const i = c.mois.findIndex(m => m.k === k); if (i < 0) return 99;
  if (i === c.mois.length - 1 && c.complete && !c.chauffe) { const r = c.classement.indexOf(n); return r < 0 ? 99 : r + 1; }
  return c.mois[i].places[n] || 99;
}
function noteTete(c, k) {
  const i = c.mois.findIndex(m => m.k === k); if (i < 0) return "";
  if (c.chauffe) { const p = premiersChauffe(c); if (i !== 0 || !p.length) return "";   // tour de chauffe : pas de départage (relecture jeu-arbitre)
    return "🥇 " + p.join(" & ") + (p.length > 1 ? " prennent la tête ex æquo" : " prend la tête"); }
  const tete = j => { if (j < 0) return null; const m = c.mois[j]; if (j === c.mois.length - 1 && c.complete) return c.classement[0];
    return Object.keys(m.places).find(n => m.places[n] === 1) || null; };
  const t = tete(i), avant = tete(i - 1); if (!t || t === avant) return "";
  const m = c.mois[i], egal = Object.keys(m.cumul).filter(n => n !== t && m.cumul[n] === m.cumul[t]).length > 0;
  return "🥇 " + t + (i === 0 ? " prend la tête" : " passe en tête") + (egal ? " (à égalité de points, au départage)" : "");
}
function quiEcurie() { return moiVrai(); }
/* V16.24 · « Mon portrait » : la tête de chacun se règle hors de l'Écurie (Réglages, ou toucher sa tête dans le Classement), dès le tour de chauffe */
/* v21.65 : « Mon portrait » est ouvert à tous depuis le 21/11/2026 : plus d'accès anticipé pour l'admin (ancien portraitDispo) */
function ouvrirPortrait() {
  const qui = quiEcurie(); if (!qui || !D) { toast("Choisis d'abord qui tu es dans les Réglages."); return; }
  const rg = document.getElementById("reglages"); if (rg && !rg.hidden) rg.hidden = true;
  ECU = { nom: qui, e: equipDe(qui) };
  const o = document.createElement("div"); o.className = "regles portrait"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Mon portrait");
  o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>👤 Mon portrait</b><button class="btn acc pt-h-garder" type="button" data-pt-garder>💾 Enregistrer</button><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
    '<div class="pt-apercu">' + htmlPilote(qui, ECU.e) + "</div>" +   // v21.38 : la tête et la F1 ensemble, en haut de l'éditeur (htmlPilote), à jour à chaque toucher
    '<div class="btn-row"><button class="btn acc" type="button" id="pt-garder">Enregistrer</button></div><p class="info">Ton portrait s\'affiche dans le Classement, la Course et partout ailleurs. Tout le monde le voit. Pour le changer plus tard : ⚙️ Réglages › Mon portrait.</p></div></div>';
  document.body.appendChild(o);
  const depart = JSON.stringify(ECU.e);
  const fermer = () => { o.remove(); ECU = null; };
  // 💾 10/12 (Théo) : « Enregistrer » aussi en haut, et on prévient si on ferme sans avoir enregistré
  const modifie = () => !!ECU && JSON.stringify(ECU.e) !== depart;
  const quitter = () => {
    if (!modifie()) return fermer();
    if (o.querySelector(".pt-quitter")) return;
    const q = document.createElement("div"); q.className = "pt-quitter"; q.setAttribute("role", "alertdialog"); q.setAttribute("aria-label", "Portrait pas enregistré");
    q.innerHTML = '<div class="pt-q-c"><b>💾 Tu n\'as pas enregistré</b><p>Tes changements de portrait seront perdus.</p><button class="btn acc" type="button" data-ptq="oui">Enregistrer</button><button class="btn ghost" type="button" data-ptq="non">Quitter sans enregistrer</button><button class="pt-q-x" type="button" data-ptq="retour">Revenir au portrait</button></div>';
    o.appendChild(q);
    q.addEventListener("click", ev => { ev.stopPropagation(); const b = ev.target.closest("[data-ptq]"); if (!b && ev.target !== q) return;
      const k = b ? b.dataset.ptq : "retour"; q.remove(); if (k === "oui") o.querySelector("#pt-garder").click(); else if (k === "non") fermer(); });
    try { q.querySelector('[data-ptq="oui"]').focus(); } catch (e) { }
  };
  o.addEventListener("click", ev => { if (ev.target === o) quitter(); }); o.querySelector(".rg-x").addEventListener("click", quitter);
  o.querySelector("[data-pt-garder]").addEventListener("click", () => o.querySelector("#pt-garder").click());
  o.querySelector("#pt-garder").addEventListener("click", () => { o.remove(); garderEcurie(); try { rendreVue(vueActive()); } catch (e) { }
    try { if (!stock.get("versus.portraitOu")) { stock.set("versus.portraitOu", "1"); setTimeout(() => toast("👤 Portrait enregistré ! Pour le changer plus tard : ⚙️ Réglages › Mon portrait, ou touche ta tête dans le Classement."), 600); } } catch (e) { } });   // v19.9 (Théo) : dire une fois où il se trouve
  // v21.40 (Théo) : la F1 de l'aperçu se touche : elle mène à l'Écurie, sur ta voiture (le portrait en cours est proposé à l'enregistrement d'abord)
  o.addEventListener("click", ev => { if (!ev.target.closest || !ev.target.closest(".tp-duo-f1")) return;
    if (modifie() && confirm("Enregistrer ton portrait avant d'aller à l'Écurie ?")) o.querySelector("#pt-garder").click(); else fermer();
    jxChoisir("bourse"); ETAT.podium = "ecurie"; garder(); try { allerA("trophees"); rendreTrophees(); scrollTo(0, 0); } catch (e) { /* rien */ } });
  brancherPilote(o);
}
/* V16.26 · la bulle « Fais ton portrait ! » : une seule fois, pour qui n'a jamais réglé sa tête, à partir du lancement */
function bullePortrait(essai) {
  try {
    if (typeof f1Apres === "function" && f1Apres(bullePortrait)) return;   // 📬 après la file du 1er
    if (SOURCE !== "api" || podiumCache() || stock.get("versus.bullePortrait") || document.querySelector(".bulle-portrait")) return;
    const qui = quiEcurie(); if (!qui || !D) return;
    const brut = ((D.ecurie || {})[qui] || {}).equip || {}; if (brut.tete) { stock.set("versus.bullePortrait", "1"); return; }
    if (document.querySelector(".tuto, .regles, .ba, .revel, .voile:not([hidden])")) { if ((essai || 0) < 8) setTimeout(() => bullePortrait((essai || 0) + 1), 4000); return; }
    stock.set("versus.bullePortrait", "1");
    const b = document.createElement("div"); b.className = "bulle-portrait"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Fais ton portrait");
    b.innerHTML = '<div class="bp-av">' + avatar(qui) + '</div><div class="bp-t"><b>👤 Fais ton portrait !</b><small>Choisis ta tête : elle s\'affichera partout à côté de ton nom. Tu pourras la changer quand tu veux dans ⚙️ Réglages › Mon portrait.</small></div><div class="bp-b"><button class="btn acc" type="button" data-bp="go">C\'est parti</button><button class="btn ghost" type="button" data-bp="non">Plus tard</button></div>';
    document.body.appendChild(b);
    b.querySelector('[data-bp="go"]').addEventListener("click", () => { b.remove(); ouvrirPortrait(); });
    b.querySelector('[data-bp="non"]').addEventListener("click", () => { b.remove(); toast("Ton portrait t'attend dans Réglages, ou touche ta tête dans le Classement."); });
  } catch (e) { }
}
let ECU_SLOT = "";   // v20.96 : la catégorie ouverte dans l'écurie (pastille en blanc, sa grille dessous) ; "" = la dernière ouverte sur l'appareil
/* v20.68 · klaxons de départ (neutres), dessinés par nous : Pouet (trompe à poire), Trompette, Sifflet */
const KLAXONS_DESSINES = (() => {
  const svg = (x, nom) => '<svg class="kl-svg" viewBox="0 0 32 32" width="1.25em" height="1.25em" role="img" aria-label="' + nom + '">' + x + "</svg>";
  const laiton = (k) => '<defs><linearGradient id="kl' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B0"/><stop offset=".45" stop-color="#E8B640"/><stop offset="1" stop-color="#8A5A0C"/></linearGradient></defs>';
  return {
    pouet: svg(laiton("p") + '<path d="M12.6 14.6H19L29.2 8.6V23.4L19 17.4H12.6Z" fill="url(#klp)" stroke="#6B430C" stroke-width=".9" stroke-linejoin="round"/><ellipse cx="29" cy="16" rx="1.3" ry="7.2" fill="#6B430C" opacity=".55"/>' +
      '<ellipse cx="7.4" cy="16" rx="6.2" ry="7" fill="#D62839" stroke="#6E0D12" stroke-width=".9"/><ellipse cx="5.6" cy="12.8" rx="2" ry="1.3" fill="#fff" opacity=".55"/><rect x="12" y="13.8" width="2.4" height="4.4" rx=".6" fill="#2A2E35"/>', "Pouet"),
    trompette: svg(laiton("t") + '<path d="M4 14.4H20.4L29.4 8.4V23.6L20.4 17.6H4Z" fill="url(#klt)" stroke="#6B430C" stroke-width=".9" stroke-linejoin="round"/><ellipse cx="29.2" cy="16" rx="1.2" ry="7.4" fill="#6B430C" opacity=".55"/>' +
      '<path d="M6 17.6C6 22.4 18 22.4 18 17.6" fill="none" stroke="#C98E22" stroke-width="1.8"/>' + [9, 12, 15].map(x => '<rect x="' + (x - 1) + '" y="9" width="2" height="5.4" rx=".5" fill="#C98E22" stroke="#6B430C" stroke-width=".5"/><rect x="' + (x - 1.4) + '" y="8" width="2.8" height="1.4" rx=".6" fill="#FFF1B0" stroke="#6B430C" stroke-width=".4"/>').join("") +
      '<rect x="1.4" y="14.8" width="3" height="2.4" rx=".8" fill="#AEB7C2" stroke="#4B525C" stroke-width=".5"/>', "Trompette"),
    sifflet: svg('<defs><linearGradient id="kls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C9D1DA"/><stop offset="1" stop-color="#5E6874"/></linearGradient></defs>' +
      '<path d="M3 11.6H17.6C23 11.6 27.4 15.4 27.4 20.4S23.4 28.6 18.4 28.6 10.2 25.2 10.2 20.6V16.6H3Z" fill="url(#kls)" stroke="#3E4752" stroke-width=".9" stroke-linejoin="round"/>' +
      '<rect x="12.6" y="11.6" width="4.4" height="2.4" fill="#2A2E35"/><circle cx="18.6" cy="20.6" r="3.2" fill="#E5484D" stroke="#7A0E1C" stroke-width=".6"/><path d="M5 13.4H13" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/>' +
      '<circle cx="26.4" cy="8.4" r="3" fill="none" stroke="#3E4752" stroke-width="1.4"/><path d="M14 6.6C15.6 5 17.6 5 19 6.4M12.6 4.2C15.2 1.6 18.4 1.6 20.8 4" stroke="#4C9AFF" stroke-width="1.2" fill="none" stroke-linecap="round"/>', "Sifflet")
  };
})();
const ICONES_KLAXON = { confettis: "🎊", damier: "🏁", feu: "🎆", parade: "🎺", billets: "💸", fanfare: "📯", cibles: "🎯", fusees: "🚀", trophees: "🏆", ouvriers: "🍬", pouet: "📯", trompette: "🎺", sifflet: "📣" };
/** Rareté d'un objet (Trophées v2) : série, monde, succès (pour chacun), exclusif du 1er, Gant, Légende (un seul au monde) */
function rareteItem(slot, id) {
  if (estDepart(slot, id)) return { cls: "r-serie", lib: BASE_ECURIE[slot] === id ? "Série" : "Départ" };
  const o = origineItem(slot, id);
  if (o.legende) return { cls: "r-unique" + (o.ticket ? " r-excl" : ""), lib: "Légende" };
  if (o.recrue) return { cls: "r-argent", lib: "Souvenir" };
  if (o.millionRang) return { cls: "r-argent", lib: "Souvenir" };   // 💰 2e à 5e millionnaire
  if (o.titre || o.titreAn) return { cls: "r-unique r-excl", lib: "Titre" };
  if (o.chercheur) return o.exclusif ? { cls: "r-unique r-excl", lib: "Exclusif" } : { cls: "r-argent", lib: "Souvenir" };
  if (o.exclusif || o.mj) return { cls: "r-unique r-excl", lib: "Exclusif" };
  if (o.gant) return { cls: "r-legende", lib: "Gant" };
  if (o.succes) return { cls: "r-argent", lib: "Succès" };
  if (o.monde) return { cls: "r-argent", lib: "Monde" };
  if (o.gp) return { cls: "r-argent", lib: "Succès" };   // 🏁 D (Théo, 16/12/2026) : la plaque « Vainqueur de Grand Prix 2027 »
  // 🧩 A (Théo, 16/12/2026) : les souvenirs des Jeux (Hiver 2026, Flocons, Hiver 2026 dorée, Invasion 2027, Ton double 2027) n'avaient aucune étiquette
  if (o.souvenir || o.faEvt) return { cls: "r-argent", lib: "Souvenir" };
  return { cls: "r-serie", lib: "" };
}
function vignetteItem(slot, id, nom, e) {
  if (objetMystere(slot, id)) return vignetteMystere();   // v21.89 · 🔒 objet du millionnaire : « ? » pour qui ne l'a pas
  if (slot === "casque") return svgCasque(nom, { casque: id, finition: e.finition, teintes: e.teintes, vignette: true });   // v20.70 : avec les couleurs choisies 🎨
  if (slot === "finition") return svgCasque(nom, { casque: e.casque, finition: id, teintes: e.teintes, vignette: true });
  if (slot === "fond") return avatar(nom, Object.assign({}, e, { fond: id, vignette: true, sansFond: true }));
  if (slot === "circuit") return vignetteAmbiance(id);
  if (slot === "livree") {   // v20.48 : la photo de LA voiture (celle de la course) avec cette livrée ; sans WebGL, le dessin 2D
    const ph = window.Piste && Piste.photo && typeof voitureEcurie === "function" ? Piste.photo(voitureEcurie(nom, Object.assign({}, e, { livree: id }))) : null;
    return ph ? '<img class="vg-3d" alt="" src="' + ph + '">' : svgVoiture({ nom, e: Object.assign({}, e, { livree: id, trainee: "" }) });
  }
  if (slot === "trainee") return '<svg class="vg-trainee" viewBox="0 0 200 80" aria-hidden="true"><path class="fx fx-' + id + '" d="M8 66C50 62 70 30 110 36S170 18 192 12" fill="none" style="stroke:' + couleur(nom) + '" stroke-linecap="round"/>' +
    '<path d="M8 66C50 62 70 30 110 36S170 18 192 12" fill="none" style="stroke:' + couleur(nom) + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="192" cy="12" r="5" style="fill:' + couleur(nom) + '"/>' +
    (id === "infinie" ? GANT_COULEURS.map((col, i) => { const o = i - 2.5; return '<path d="M8 ' + (62 + o * 4.2).toFixed(1) + "C50 " + (58 + o * 3.4).toFixed(1) + " 70 " + (30 + o * 2.6).toFixed(1) + " 110 " + (34 + o * 1.8).toFixed(1) + "S170 " + (14 + o * .8).toFixed(1) + ' 192 12" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"/>'; }).join("") +
      GANT_COULEURS.map((col, i) => { const x = 16 + i * 13, y = 30 - i * 2.2 + (i % 2) * 7; return '<path class="vg-inf-g" style="--gd:' + (-i * .45).toFixed(2) + 's" d="M' + x + " " + (y - 6.5) + 'l5 6.5-5 6.5-5-6.5Z" fill="' + col + '" stroke="#3B2405" stroke-width=".9"/>'; }).join("") : "") +
    (id === "flocons" ? '<g class="vg-flocons" stroke="#CFEFFF" stroke-width="1.6" stroke-linecap="round" style="filter:drop-shadow(0 0 1.5px #3A8FD0)">' + [[30, 52, 6], [62, 40, 4.5], [92, 54, 7], [124, 26, 5], [150, 44, 4], [172, 16, 5.5], [48, 70, 3.5]].map(([x, y, r]) =>
      '<g transform="translate(' + x + " " + y + ')">' + [0, 60, 120].map(a => '<path d="M0 ' + -r + "V" + r + '" transform="rotate(' + a + ')"/>').join("") + "</g>").join("") + "</g>" : "") + "</svg>";
  if (slot === "klaxon") return '<span class="it-emo">' + (id === "billets" && STYLES_LEGENDE.billets ? klaxonBillets(STYLES_LEGENDE.billets) : KLAXONS_DESSINES[id] || ICONES_KLAXON[id]) + "</span>";
  return id === "aucune" ? '<span class="it-emo vide">—</span>' : plaqueEmail(id) ? '<span class="pq-pe">' + plaqueEmail(id, { deux: true, max: 8 }) + "</span>" : '<span class="plaque grande' + classePlaque(id) + '">' + iconePlaque(id) + esc(ITEMS.plaque[id]) + "</span>";
}
/** 🖼️ v23.95 (Théo, 17/12/2026 : « c'est pas du tout ça qu'on gagne ») : le VRAI objet en petit, léger, pour montrer une récompense (Butin › Objets, objets
 *  d'un monde, carte d'un monde) : comme l'Écurie (vignetteItem), mais toujours en 2D (la voiture dessinée, jamais la photo 3D) et la plaque émaillée sur
 *  deux lignes ; un objet secret reste « ? » (vignetteItem) ; en cas de pépin, l'ancienne icône (svgObjet) */
function vignetteObjet(slot, id, nom, e, max) {
  e = e || {};
  try { if (slot === "plaque" && typeof plaqueEmail === "function" && !objetMystere(slot, id)) { const h = plaqueEmail(id, { deux: true, max: max || 8 }); if (h) return '<span class="pq-pe">' + h + "</span>"; }
    if (slot === "livree" && !objetMystere(slot, id)) return svgVoiture({ nom, e: Object.assign({}, e, { livree: id, trainee: "" }) });
    return vignetteItem(slot, id, nom, e); } catch (er) { return svgObjet(slot, id, 64); }
}
/** v21.38 · la F1 du pilote en image (photo 3D gardée en mémoire par piste.js ; sans WebGL, le dessin 2D) : aperçu combiné et « Mes F1 » */
function imageF1(nom, e) {
  let ph = null; try { ph = window.Piste && Piste.photo && Piste.supporte && Piste.supporte() && typeof voitureEcurie === "function" ? Piste.photo(voitureEcurie(nom, e), { zoom: 1.12 }) : null; } catch (er) { ph = null; }
  return ph ? '<img class="vg-3d" alt="" src="' + ph + '">' : svgVoiture({ nom, e: Object.assign({}, e, { trainee: "" }) });
}
/* ---------- v21.38 (Théo) · 🏎️ « Mes F1 » : 4 réglages complets de la voiture gardés sur l'appareil (comme « Mes têtes »), remis d'un toucher ----------
   Le serveur ne garde que la tenue portée (action « ecurie ») : les emplacements vivent sur ce téléphone (versus.mesF1, par pilote). Remettre = un essai,
   « 💾 Enregistrer » le garde pour de bon. Un objet plus disponible retombe sur celui de série. */
const SLOTS_F1 = () => SLOTS.map(x => x[0]);
function mesF1Tout() { try { const o = JSON.parse(stock.get("versus.mesF1") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function mesF1(nom) { const l = mesF1Tout()[nom]; return [0, 1, 2, 3].map(i => Array.isArray(l) && l[i] && typeof l[i] === "object" ? l[i] : null); }
function figerF1(e) { const o = normTenue(e); delete o.plaque; delete o.plaquej; o.numero = +e.numero || 0; return o; }   // 🏁🎮 v23.76 : les F1 gardées ne gardent plus les plaques (deux familles, masquage, dorée automatique : la F1 remise garde les plaques actuelles)
/** la tenue e avec le réglage f remis (seulement les objets que le pilote a) */
function avecF1(nom, e, f) {
  const n = Object.assign({}, e, { teintes: Object.assign({}, e.teintes || {}) }), ouv = debloques(nom);
  SLOTS_F1().filter(s => s !== "plaque").forEach(s => { const [b, t] = lireTeinte(s, f[s]); const ok = b && ITEMS[s] && ITEMS[s][b] && ouv.has(s + "." + b);
    n[s] = ok ? b : BASE_ECURIE[s]; if (ok && t && teinteAutorisee(nom, s, b, t)) n.teintes[s] = t; else delete n.teintes[s]; });   // ⭐ B : l'or d'un objet de monde, seulement chez le meilleur du mois
  const num = parseInt(f.numero, 10); if (num >= 1 && num <= 99) n.numero = num;
  if (!Object.keys(n.teintes).length) delete n.teintes;
  return n;
}
function htmlMesF1(qui, e) {
  const l = mesF1(qui), cur = JSON.stringify(figerF1(e));
  return '<div class="mes-f1"><span class="tp-k">🏎️ Mes F1 <small>gardées sur ce téléphone</small></span><div class="tp-o tp-slots mf1-o">' + l.map((f, i) => {
    if (!f) return '<button type="button" class="tp-slot vide mf1-vide" data-f1-garder="' + i + '" aria-label="Garder ma F1 actuelle dans l\'emplacement ' + (i + 1) + '">＋<small>garder</small></button>';
    const ee = avecF1(qui, e, f), on = JSON.stringify(figerF1(ee)) === cur;
    return '<span class="tp-slot mf1-slot' + (on ? " on" : "") + '"><button type="button" class="mf1-mini" data-f1-mettre="' + i + '" aria-pressed="' + on + '" aria-label="Remettre la F1 ' + (i + 1) + '">' + imageF1(qui, ee) + '<i class="mf1-n">' + (i + 1) + "</i></button>" +
      '<button type="button" class="tp-sv" data-f1-garder="' + i + '" aria-label="Remplacer la F1 ' + (i + 1) + ' par ma F1 actuelle">💾</button></span>';
  }).join("") + "</div></div>";
}
function majMesF1() { const v = $("#v-trophees"), m = v && v.querySelector(".mes-f1"); if (!m || !ECU) return; const t = document.createElement("div"); t.innerHTML = htmlMesF1(ECU.nom, ECU.e); m.replaceWith(t.firstElementChild); }
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("#v-trophees .mes-f1 [data-f1-mettre], #v-trophees .mes-f1 [data-f1-garder]"); if (!b || !ECU) return;
  const qui = ECU.nom;
  if (b.dataset.f1Garder !== undefined) {
    const i = +b.dataset.f1Garder, o = mesF1Tout(), l = mesF1(qui); if (l[i] && !confirm("Remplacer la F1 " + (i + 1) + " par ta F1 actuelle ?")) return;   // v21.38 : jamais écrasée sans le demander
    l[i] = figerF1(ECU.e); o[qui] = l; stock.set("versus.mesF1", JSON.stringify(o));
    majMesF1(); toast(mesF1(qui)[i] ? "🏎️ F1 gardée dans l'emplacement " + (i + 1) + " (sur ce téléphone)." : "Ce téléphone ne peut rien garder en mémoire (navigation privée ?)."); return;
  }
  const f = mesF1(qui)[+b.dataset.f1Mettre]; if (!f) return;
  ECU.e = avecF1(qui, ECU.e, f); ECU_Q = null; rendreTrophees(); popVoiture();
  { const sr = document.querySelector("#v-trophees .showroom"); if (sr) scrollBy({ top: sr.getBoundingClientRect().top - 74, behavior: reduit ? "auto" : "smooth" }); }   // on remonte voir la F1 remise
  toast(ecuModifie() ? "🏎️ F1 " + (+b.dataset.f1Mettre + 1) + " remise : « 💾 Enregistrer » pour la garder." : "🏎️ C'est déjà ta F1 enregistrée.");
});
let ECU_Q = null;   // objet dont on lit le « ? »
function htmlDetailItem(qui) {
  if (!ECU_Q) return '<p class="info" style="margin:0">Touche un objet pour l\'essayer, ou « ? » pour savoir d\'où il vient.</p>';
  const [slot, id] = ECU_Q.split("."); if (!ITEMS[slot] || !ITEMS[slot][id]) return "";
  const o = texteOrigineItem(qui, slot, id), ouvert = debloques(qui).has(ECU_Q), cache = !ouvert && objetCache(slot, id);
  return '<div class="itd-l">' + (ouvert ? "" : '<span class="itd-k">🔒 Comment l\'obtenir</span>') + "<b>" + esc(cache ? "???" : ITEMS[slot][id]) + " <small>" + esc(SLOTS.find(x => x[0] === slot)[1]) + "</small></b><span class=\"itd-t\">" + esc(o.t) + "</span><p>" + esc(o.p) + "</p>" +
    (o.prog !== undefined && !ouvert ? '<span class="jauge"><i style="width:' + Math.round(Math.max(0, Math.min(1, o.prog)) * 100) + '%"></i></span>' + (o.pt ? "<small>" + esc(o.pt) + "</small>" : "") : "") + "</div>";
}
/* v21.89 (Théo, 03/12) · 🔒 MYSTÈRE des objets du premier millionnaire (casque Couronne, livrée Or vivant, klaxon Pluie de billets : GAINS_MILLION) :
   pour quiconque ne les possède pas (admin en « vue joueur » compris), jamais le dessin, la couleur ni le nom : un « ? » et « ??? ».
   Le propriétaire les voit normalement. Seuls les aperçus admin (cérémonie de Réglages › Admin › Outils, répétition ?ere=) lèvent le secret (MYSTERE_LEVE). */
let MYSTERE_LEVE = false;
function objetMystere(slot, id) {
  if (MYSTERE_LEVE || !GAINS_MILLION.some(g => g[0] === slot && g[1] === id)) return false;
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { moi = ""; }
  try { return !(moi && debloques(moi).has(slot + "." + id)); } catch (e) { return true; }
}
/** le « ? » qui remplace le dessin d'un objet secret (vignettes, cérémonies, cases) */
function vignetteMystere() { return '<span class="it-emo it-mystere" role="img" aria-label="Récompense secrète">?</span>'; }
/** lever le secret le temps d'un dessin (aperçus admin seulement) */
function sansMystere(fn) { const a = MYSTERE_LEVE; MYSTERE_LEVE = true; try { return fn(); } finally { MYSTERE_LEVE = a; } }
/** Objet encore mystérieux : celui d'un secret que personne n'a trouvé, ou du premier millionnaire */
function objetCache(slot, id) { const o = origineItem(slot, id); return !!o.million || (!!o.ticket && !gagnantsTicket().length); }   // v2 : les succès sont visibles, leurs objets aussi
/** Objets visibles dans l'écurie : tout sauf la réserve 2028 */
/** (la plaque Ticket d'or n'apparaît qu'à partir d'octobre 2027, ou chez son gagnant) */
function idsSlot(slot) { const dec = ecurieDepart(), a = dec ? debloques(moiPilote() || "") : null;   // v20.61 : en décembre, seulement les objets de départ (et ce qu'on a déjà)
  const moi = moiPilote() || "", ch = slot === "plaque" ? debloques(moi) : null;   // 🎁 Chercheur de Noël, 🔰 Recrue 2026 : seulement si gagnées
  let own = null; const aMoi = k => (own = own || debloques(moi)).has(k);   // 🎅 les objets du roi de Noël : seulement chez le roi
  return Object.keys(ITEMS[slot]).filter(id => objetPropose(slot, id, moi)).filter(id => (!estGainRoi(slot, id) || aMoi(slot + "." + id)) && (!dec || estDepart(slot, id) || a.has(slot + "." + id)) && (!ch || !(estGainChercheur(slot, id) || estGainRecrue(slot, id) || estGainDore(slot, id) || titreDeGain(slot, id)) || ch.has(slot + "." + id)) && !objetReserve(slot, id) && (!estGainTicket(slot, id) || ticketVisible()) && (typeof mjObjetVisible !== "function" || mjObjetVisible(slot, id, moi))
    && !prisParAutre(slot, id, moi)); }
/** v20.70 (Théo, 25/11) · un objet EXCLUSIF (1er seulement, Légende) déjà pris par un autre pilote disparaît des objets bloqués : on ne pourra plus jamais l'avoir */
function prisParAutre(slot, id, moi) {
  try { const k = slot + "." + id; if (!moi || debloques(moi).has(k)) return false;
    const o = origineItem(slot, id), autres = D.personnes.map(p => p.nom).filter(n => n !== moi);
    if (!(o.exclusif || o.legende || o.mj)) return false;
    return autres.some(n => debloques(n).has(k)); } catch (e) { return false; }
}
/* ---------- v20.70 (Théo, 25/11) · ✨ objets gagnés mis en avant ----------
   Dans chaque emplacement : nouveaux gagnés pas encore vus (pastille « ✨ Nouveau ») → gagnés (Légendes et exclusifs d'abord) → départ → bloqués 🔒.
   « Vu » = l'emplacement a été ouvert dans l'écurie (mémoire de l'appareil, versus.ecuVus, par pilote ; en simulation, en mémoire seulement). */
function gagnesDe(nom) { return [...debloques(nom)].filter(k => { const [s, id] = k.split("."); return ITEMS[s] && ITEMS[s][id] && !estDepart(s, id); }); }
function vusEcurieTout() { try { const o = JSON.parse(stock.get("versus.ecuVus") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function marquerVus(nom, l) { if (!nom || !l.length || apercuSaison()) return; const o = vusEcurieTout(), v = new Set(Array.isArray(o[nom]) ? o[nom] : []); l.forEach(k => v.add(k)); o[nom] = [...v]; stock.set("versus.ecuVus", JSON.stringify(o)); }
/** objets gagnés pas encore vus (d'un emplacement, ou de toute l'écurie) */
function nouveauxEcurie(nom, slot) {
  try { if (!nom || !ecurieOuverte() || apercuSaison() || !D.personnes.some(p => p.nom === nom)) return [];
    const vus = new Set((vusEcurieTout()[nom]) || []), vis = {};
    return gagnesDe(nom).filter(k => { const [s, id] = k.split("."); if (vus.has(k) || (slot && s !== slot) || !SLOTS.some(z => z[0] === s)) return false; vis[s] = vis[s] || idsSlot(s); return vis[s].includes(id); }); } catch (e) { return []; }
}
let ECU_NOUV = null;   // { nom, l } : les « ✨ Nouveau » de toute l'écurie (v20.84 : toutes les étagères d'un coup ; restent affichés tant qu'on reste dans l'Écurie)
function rangGagne(slot, id) { const o = origineItem(slot, id); return o.legende ? 0 : o.exclusif || o.mj ? 1 : o.gant ? 2 : 3; }
function ordreItems(qui, slot, ids) {
  const ouv = debloques(qui), nv = ECU_NOUV && ECU_NOUV.nom === qui ? ECU_NOUV.l : [];
  const rang = id => { const k = slot + "." + id; if (!ouv.has(k)) return 90; if (nv.includes(k)) return rangGagne(slot, id) / 10; if (estDepart(slot, id)) return BASE_ECURIE[slot] === id ? 50 : 51; return 10 + rangGagne(slot, id); };
  return ids.map((id, i) => [id, rang(id), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
}
/* ---------- v20.70 · 🏎️ « Équiper maintenant » : depuis une cérémonie, l'écurie s'ouvre sur l'emplacement, l'objet déjà essayé (Enregistrer pour le garder) ---------- */
function btnEquiper(slot, id, cls) {
  try { const qui = quiEcurie(); if (!qui || !ecurieOuverte() || !ITEMS[slot] || !ITEMS[slot][id] || !D.personnes.some(p => p.nom === qui)) return ""; } catch (e) { return ""; }
  return '<button class="btn ' + (cls || "acc") + '" type="button" data-equiper="' + slot + "." + id + '">🏎️ Équiper maintenant</button>';
}
function equiperMaintenant(slot, id) {
  const qui = quiEcurie(); if (!qui || !ITEMS[slot] || !ITEMS[slot][id]) return;
  if (!debloques(qui).has(slot + "." + id)) { toast("🔒 Cet objet n'est pas encore à toi."); return; }
  try { if (typeof jxActif === "function" && jxActif() && jxMode() !== "bourse") jxChoisir("bourse"); } catch (e) { }   // v22.07 : l'Écurie est côté 🏁 Bourse
  if (slot === "plaque" && vitOn()) { ouvrirVitrine("montrer"); garderVitrine({ [champPlaque(id)]: id }, plaqueEstJeux(id) ? "🎮 Plaque Jeux enregistrée" : "🏁 Plaque Bourse enregistrée"); return; }   // 🏁🎮 v23.76 : dans la bonne plaque   // v22.07 (étape 4) : la plaque se pose dans 🗄️ Vitrine   // 26/11 : jamais un objet pas encore gagné (souvenir de l'Avent avant le 24/12, objet de 2027…)
  try { document.querySelectorAll(".av-ov").forEach(x => x.remove()); if (typeof AVENT_APERCU !== "undefined") AVENT_APERCU = false; } catch (e) { }
  const cat = slot === "plaque" ? champPlaque(id) : slot;   // 🏁🎮 v23.76
  ECU = { nom: qui, e: equipDe(qui) }; ECU.e[cat] = id; delete ECU.e[cat + "Auto"]; delete ECU.e[cat + "Masquee"]; if (ECU.e.teintes) delete ECU.e.teintes[slot];
  choisirCatEcu(cat); ECU_Q = slot + "." + id; ECU_VOIR = null; ECU_NOUV = null; jxChoisir("bourse"); ETAT.podium = "ecurie"; garder();   // v20.96 : l'écurie s'ouvre sur la bonne catégorie
  try { if (vueActive() !== "trophees") allerA("trophees"); } catch (e) { }
  rendreTrophees();
  setTimeout(() => montrerObjetEcurie(slot, id), 250);   // v20.96 : la grille de sa catégorie, l'objet au centre de l'écran, mis en évidence
  toast("🏎️ Essayé sur ta voiture : « 💾 Enregistrer » (en haut) pour le garder.");
}
/** v20.84 · amène à un objet de l'écurie : au centre de l'écran, puis un halo quelques secondes (v20.96 : dans la grille de sa catégorie) */
function montrerObjetEcurie(slot, id) {
  const b = document.querySelector('.it[data-slot="' + slot + '"][data-item="' + id + '"]'), w = b && b.closest(".it-w"); if (!b) return;
  if (w.scrollIntoView) w.scrollIntoView({ block: "center", inline: "nearest", behavior: reduit ? "auto" : "smooth" });
  w.classList.add("eta-cible"); setTimeout(() => w.classList.remove("eta-cible"), 2600);
}
/** branche le bouton d'une cérémonie : on ferme (avec ce que la cérémonie fait en fermant), puis on équipe */
function brancherEquiper(o, fermer) {
  o.querySelectorAll("[data-equiper]").forEach(b => { b.dataset.branche = "1"; b.addEventListener("click", ev => { ev.stopPropagation(); const [s, id] = b.dataset.equiper.split("."); try { if (fermer) fermer(); } catch (e) { } equiperMaintenant(s, id); }); });
}
// les autres boutons (vitrines : Gant, monde, succès) : ferment leur fenêtre s'il y en a une, puis équipent
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-equiper]"); if (!b || b.dataset.branche) return;
  const ov = b.closest(".revel, .av-case"); if (ov) ov.remove(); const [s, id] = b.dataset.equiper.split("."); equiperMaintenant(s, id); });
/* ---------- v20.70 · 🎲 « Au hasard » : une tenue complète tirée parmi les objets du pilote (aperçu seulement ; Enregistrer valide, « Ma tenue » revient en arrière) ---------- */
const SLOTS_HASARD = ["casque", "finition", "fond", "livree", "trainee", "klaxon"];
function tenueAuHasard(qui, e, alea) {
  const r = alea || Math.random, ouv = debloques(qui), n = Object.assign({}, e, { teintes: {} });
  SLOTS_HASARD.forEach(s => { const l = idsSlot(s).filter(id => ouv.has(s + "." + id)); if (l.length) n[s] = l[Math.floor(r() * l.length) % l.length];
    const t = (teintesDe(s, n[s]) || []).filter(x => teinteAutorisee(qui, s, n[s], x)); if (t.length) { const c = t[Math.floor(r() * t.length) % t.length]; if (s === "finition" && (c === "blanc" || c === "noir")) n.finition = "lis" + c; else if (c !== teinteDefaut(s, n[s])) n.teintes[s] = c; } });
  if (!Object.keys(n.teintes).length) delete n.teintes;
  return n;
}
/* ---------- v20.61 · 🏎️ « Ton écurie ouvre ses portes » : une seule fois, au premier passage à partir de l'ouverture (ECURIE_OUVRE, 26/11/2026) ----------
   La porte du garage se lève sur la voiture du pilote ; un toucher ferme. Rien de 2027 : seulement ce qu'on peut faire pendant le tour de chauffe. */
function teaserEcurie(essai) {
  try {
    if (typeof f1Apres === "function" && f1Apres(teaserEcurie)) return;   // 📬 après la file du 1er
    if (SOURCE !== "api" || !ecurieOuverte() || saisonJouee() || stock.get("versus.ecurieTeaser") || document.querySelector(".ecu-rev")) return;
    if (typeof podiumCache === "function" && podiumCache()) return;
    const qui = quiEcurie(); if (!qui || !D || !D.personnes.some(p => p.nom === qui)) return;
    if (document.querySelector(".tuto, .regles, .ba, .revel, .voile:not([hidden]), .av-case, .av-ov, .gp-plein, .enq-jeu")) { if ((essai || 0) < 8) setTimeout(() => teaserEcurie((essai || 0) + 1), 4000); return; }
    stock.set("versus.ecurieTeaser", "1");
    const e = Object.assign({}, equipDe(qui));
    const o = document.createElement("div"); o.className = "revel ecu-rev" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Ton écurie ouvre ses portes");
    o.innerHTML = '<div class="rv-c er-c"><span class="tuto-k">🔥 Tour de chauffe</span>' +
      '<div class="er-garage" aria-hidden="true"><span class="er-lum"></span><div class="er-voit">' + svgVoiture({ nom: qui, e, reflet: true, idle: true, label: "" }) + '</div><span class="er-porte"><i></i></span><span class="er-sol"></span></div>' +
      "<h3>🏎️ Ton écurie ouvre ses portes</h3><small class=\"er-ou\">(Podium › 🏎️ Écurie)</small>" +
      '<ul class="er-l"><li>🪖 Personnalise ton <b>casque</b>, ta <b>livrée</b>, ta <b>traînée</b> et ton <b>numéro</b>.</li><li>🏁 Ta voiture les porte en course, sous les yeux de tous.</li><li>🎁 Pour l\'instant, les objets de départ. <b>De nouveaux objets se gagneront tout au long de 2027.</b></li></ul>' +
      '<div class="btn-row"><button class="btn acc" type="button" data-er-go>Ouvrir mon écurie</button></div><small class="er-x">Touche n\'importe où pour fermer</small></div>';
    document.body.appendChild(o);
    const fermer = () => { o.remove(); };
    o.addEventListener("click", ev => { if (ev.target.closest("[data-er-go]")) { fermer(); jxChoisir("bourse"); ETAT.podium = "ecurie"; choisirCatEcu("casque"); garder(); try { allerA("trophees"); rendreTrophees(); setTimeout(() => { const r = document.querySelector('#v-trophees .eta[data-ecu-slot="casque"]'); if (r) r.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); }, 250); } catch (er) { } return; } fermer(); });   // v20.84 : la porte ouvre l'écurie défilée jusqu'à la ligne Casque
  } catch (e) { }
}
/* v20.80 (Théo, 26/11) · l'affichette « 🎨 Nouveau : choisis l'affichage des décors 3D » (réglage de piste.js, bloc QUALITÉ 3D ; Réglages › Affichage › Décors 3D).
   Une seule fois par appareil (versus.q3dAffichette), APRÈS les autres annonces d'ouverture et jamais par-dessus une autre fenêtre : elle attend que
   l'écran soit libre deux fois de suite (la suivante peut s'ouvrir juste après la fermeture de la précédente). Seulement tant qu'on est resté sur l'écran
   d'ouverture (sinon : à la prochaine ouverture de l'appli). Rien si le choix est déjà fait à la main ou sans 3D. */
function affichette3D(essai, libre) {
  try {
    if (!essai && typeof f1Apres === "function" && f1Apres(affichette3D)) return;   // 📬 après la file du 1er
    essai = essai || 0;
    if (SOURCE !== "api" || stock.get("versus.q3dAffichette") || !window.Piste || !Piste.qualite || document.querySelector(".af3d")) return;
    if (Piste.qualite.choix() !== "auto") { stock.set("versus.q3dAffichette", "1"); return; }   // déjà choisi dans les Réglages : rien à annoncer
    if (typeof Piste.supporteVite === "function" && !Piste.supporteVite()) return;
    { const v = typeof vueActive === "function" ? vueActive() : ""; if (!essai) affichette3D.vue = v; else if (v !== affichette3D.vue) return; }   // déjà parti ailleurs dans l'appli : pas d'interruption, ce sera à la prochaine ouverture
    const occupe = () => (typeof ereEnCours === "function" && ereEnCours()) || [...document.querySelectorAll(".tuto, .revel, .regles, .ba, .bulle-portrait, .av-ov, .av-case, .voile:not([hidden]), [aria-modal=true]")].some(x => x.getClientRects().length) ||
      (() => { try { const a = typeof GP_INST !== "undefined" && GP_INST && GP_INST.api; if (a && ((a.enCours && a.enCours()) || (a.survolEnCours && a.survolEnCours()))) return true; } catch (e) { }   // une course ou un survol roule
        try { return typeof TRESOR_EL !== "undefined" && !!TRESOR_EL && !!TRESOR_EL.t && !!TRESOR_EL.t.actif && !TRESOR_EL.pris; } catch (e) { return false; } })();   // une chasse au trésor est en cours
    if (occupe()) { if (essai < 80) setTimeout(() => affichette3D(essai + 1), 3000); return; }   // une autre fenêtre : on attend sa fermeture (4 min au plus, sinon à la prochaine ouverture)
    if (!libre) { setTimeout(() => affichette3D(essai + 1, true), 2500); return; }   // libre : on revérifie 2,5 s plus tard (une annonce peut s'enchaîner)
    let niv = "complet", raison = ""; try { niv = Piste.qualite.niveau(); raison = Piste.qualite.raison() || ""; } catch (e) { /* inconnu : complet */ }
    stock.set("versus.q3dAffichette", "1");
    const o = document.createElement("div"); o.className = "tuto af3d"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Nouveau : choisis tes décors 3D");
    o.innerHTML = '<div class="tuto-c af3d-c"><span class="tuto-k">🎨 Nouveau</span><h3>Choisis tes décors 3D</h3>' +   // les mots des Réglages, dans le même ordre (Auto, Complet, Léger)
      '<ul class="af3d-l"><li><b>Auto</b> l\'appli choisit pour ton téléphone</li><li><b>Complet</b> tout le décor et les effets de lumière</li><li><b>Léger</b> décor allégé, plus fluide</li></ul>' +
      '<p class="af3d-auto">🤖 Pour ce téléphone, l\'auto a choisi : <b>' + (niv === "leger" ? "Léger" : "Complet") + "</b>" + (raison ? "<small>(" + esc(raison) + ")</small>" : "") + "</p>" +
      '<div class="btn-row"><button class="btn ghost" type="button" data-af3d="tard">Plus tard</button><button class="btn acc" type="button" data-af3d="go">Choisir maintenant</button></div></div>';
    document.body.appendChild(o);
    const fermer = () => o.remove();
    o.addEventListener("click", ev => { if (ev.target === o) fermer(); });
    o.querySelector('[data-af3d="tard"]').addEventListener("click", fermer);
    o.querySelector('[data-af3d="go"]').addEventListener("click", () => { fermer();
      try { const rg = document.getElementById("btn-reglages"); if (rg) rg.click(); else ouvrirReglages();
        const ch = document.querySelector("[data-q3d]"), bloc = ch && ch.closest(".champ"), sec = bloc && bloc.closest("section.regl");
        if (sec && sec.classList.contains("ferme") && typeof plierRegl === "function") plierRegl(sec, false);   // la rubrique Affichage repliée : on la déplie d'abord
        if (bloc) { bloc.scrollIntoView({ block: "center" }); bloc.classList.add("af3d-cible"); setTimeout(() => bloc.classList.remove("af3d-cible"), 2600); } } catch (e) { } });
  } catch (e) { /* jamais bloquant */ }
}
function totalObjets() { return SLOTS.reduce((a, [s]) => a + idsSlot(s).length, 0) - Object.keys(BASE_ECURIE).length; }
function htmlEcurie() { return avecDebloquesMemo(htmlEcurieCalc); }
function htmlEcurieCalc() {
  const qui = quiEcurie();
  if (!apercuSaison()) ecuBandeauFini();   // 26/11 : l'écurie visitée, le bandeau « Nouveau » ne revient plus
  if (!D.personnes.some(p => p.nom === qui)) return '<div class="vide">Choisis ton nom dans les réglages pour monter ton écurie.</div>';
  if (!ECU || ECU.nom !== qui) ECU = { nom: qui, e: equipDe(qui) };
  const ouverts = debloques(qui), e = ECU.e;
  // v20.84 (Théo) · les ✨ nouveaux de toute l'écurie sont montrés (pastille ✨ sur leur catégorie, en tête de la grille) puis notés comme vus
  if (!ECU_NOUV || ECU_NOUV.nom !== qui) { ECU_NOUV = { nom: qui, l: nouveauxEcurie(qui) }; marquerVus(qui, ECU_NOUV.l); }
  ECU_SALES.clear();
  const cat = catEcurie(), r = rangsEcurie().find(x => x[0] === cat);
  // v20.96 (Théo) · sur le modèle du Vestiaire de Moi : la carte de la F1 (nom, numéro, objets), les pastilles de catégories avec compteurs, puis la grille des objets de la catégorie choisie
  const showroom = '<div class="showroom sr-compact"><div class="sr-num" aria-hidden="true">' + e.numero + '</div>' +
    '<div class="sr-h">' + htmlTeteEcu(qui, e, ouverts) + "</div>" + btnGarderHaut(qui, e) +
    '<div class="sr-3d" id="sr-3d">' + svgVoiture({ nom: qui, e, reflet: true, idle: true }) + "</div>" +
    '<span class="sr-aide" aria-hidden="true">' + (window.Piste && Piste.supporte() && !ecuVue2D() ? "<em>↔ Tourne-la · 🤏 zoome</em>" : "") + "</span>" + btnVueEcu() + '<button class="sr-klaxon sr-hasard" type="button" id="ecu-hasard">🎲 Au hasard</button><button class="sr-klaxon" type="button" id="ecu-klaxon">📯 Klaxonner</button></div>';   // v20.48 : la voiture de la course, en 3D
  const etageres = htmlCatsEcu(qui, e, ouverts) + '<div class="etageres ecu-v">' + (r ? htmlEtagere(qui, r[0], r[1], e, ouverts) : "") + "</div>" +
    '<p class="eta-aide">Touche un objet pour l\'essayer, « ? » pour son origine.</p>' + aideVuEcu() +
    (vitOn() ? '<button type="button" class="vit-lien" data-vit-aller>🏷️ Ta plaque et 🏅 tes badges sont dans 🗄️ Vitrine <span aria-hidden="true">›</span></button>' : "");   // v22.07 (étape 4)
  return showroom + htmlCollantEcu(qui, e) + htmlHasardEcu(qui, e) + etageres + htmlMesF1(qui, e) +   // v21.38 : « Mes F1 » sous la grille (le premier écran garde catégories et objets)
    '<button class="btn acc plein" type="button" id="ecu-garder">Enregistrer mon écurie</button>' +
    '<p class="info">Ta F1 porte tes objets ; en course, ton visage reste pour qu\'on te reconnaisse.' + (ecurieDepart() ? " Jusqu'au 31 décembre, les objets de départ ; de nouveaux objets se gagneront tout au long de 2027." : "") + "</p>" +
    '<div><h3 class="s-h3">La grille <small>touche une écurie pour la voir, 🏆 pour sa vitrine</small></h3></div><div class="grille-dep">' + htmlGrilleEcu(qui, e) + "</div>" + htmlGarage(qui);
}
/** v21.11 · une ligne discrète : ce que les autres voient de mon écurie au classement (et au Podium).
 *  Secret des accessoires (5-plateau.js, accessoireDuMois) : le bonnet de Noël n'est nommé qu'à partir du 1er décembre 2026 ; avant, on reste vague. */
function aideVuEcu() {
  let acc = null; try { acc = accessoireDuMois(); } catch (er) { acc = null; }
  return '<p class="eta-aide ecu-vu">👀 Ce que les autres voient au classement : ton avatar, ta livrée sur ton nom, et ton casque si tu choisis « 🪖 Mon casque » dans Pilote.' +
    (acc === "noel" ? " En décembre, ta tête porte le bonnet de Noël." : acc ? " Ta tête porte aussi l'accessoire du mois." : " L'accessoire du mois arrive le 1er décembre.") + "</p>";
}
function htmlGrilleEcu(qui, e) {
  return D.personnes.map(p => { const eq = p.nom === qui ? e : equipDe(p.nom); return '<div class="gr-w' + (ECU_VOIR === p.nom ? " on" : "") + '"><button type="button" class="gr-l' + (ECU_VOIR === p.nom ? " on" : "") + '" data-voir="' + esc(p.nom) + '" aria-label="Voir l\'écurie de ' + esc(p.nom) + '">' + avatar(p.nom, eq) + "<b>" + nomLivree(p.nom, eq) + "</b>" + (eq.plaque !== "aucune" ? plaqueEmail(eq.plaque, { deux: true, max: 17 }) || '<span class="plaque">' + esc(ITEMS.plaque[eq.plaque]) + "</span>" : "") + '<span class="num">#' + eq.numero + " ›</span></button>" +
    '<button type="button" class="gr-f" data-gp-fiche="' + esc(p.nom) + '" aria-label="Vitrine de ' + esc(p.nom) + '"><span aria-hidden="true">🏆</span><small>Vitrine</small></button></div>'; }).join("");   // v20.71 (Théo) : la ligne = son écurie, 📂 = sa fiche
}
/* ---------- v20.84 (Théo) · 💾 « Enregistrer » en haut : dans l'en-tête de la voiture, allumé (pastille « modifié ») dès qu'un changement attend ;
   un bandeau collant discret le garde sous la main en défilant ; un rappel si on quitte l'écurie sans enregistrer ---------- */
function tenueComplete(e) { const t = (e.tetes || []).map(x => x || ""); while (t.length && !t[t.length - 1]) t.pop();
  return JSON.stringify([normTenue(e), +e.numero || 0, e.pilote === "casque" ? "casque" : "tete", e.tete || "", t, Array.isArray(e.badges) ? e.badges.join() : null, Array.isArray(e.badgesj) ? e.badgesj.join() : null]); }
function ecuModifie() { try { return !!ECU && !!ECU.nom && D.personnes.some(p => p.nom === ECU.nom) && tenueComplete(ECU.e) !== tenueComplete(equipDe(ECU.nom)); } catch (e) { return false; } }
function btnGarderHaut() { const m = ecuModifie();
  return '<button class="sr-garder' + (m ? " modifie" : "") + '" type="button" id="ecu-garder-haut"' + (m ? "" : ' aria-disabled="true"') + ">" + (m ? '💾 Enregistrer<i class="sr-modif">modifié</i>' : "✓ Enregistrée") + "</button>"; }
function htmlCollantEcu() { const m = ecuModifie();
  return '<div class="ecu-collant"><div class="ecu-collant-b' + (m ? " modifie" : "") + '" role="status"><span>Pas encore enregistré</span><button class="btn ghost" type="button" data-ecu-voir>🏎️ Voir ↑</button><button class="btn acc" type="button" data-ecu-garder>💾 Enregistrer</button></div></div>'; }
/** met à jour le bouton du haut et le bandeau (après chaque essai) */
function majGarderEcu(v) {
  const h = v.querySelector("#ecu-garder-haut"); if (h) { const t = document.createElement("div"); t.innerHTML = btnGarderHaut(); h.replaceWith(t.firstElementChild); }
  const c = v.querySelector(".ecu-collant-b"); if (c) c.classList.toggle("modifie", ecuModifie());
  suivreGarderHaut(v);
}
/** le bandeau collant n'apparaît que lorsque la carte de la voiture (son 💾) est sortie par le haut, et jamais quand le bouton « Enregistrer » du bas est à l'écran.
    Il porte aussi « 🏎️ Voir ↑ » : l'objet essayé loin sous la voiture se regarde d'un toucher (v20.84, remplace la bulle flottante qui cachait les titres) */
function suivreGarderHaut(v) {
  const h = v.querySelector(".showroom"), bas = v.querySelector("#ecu-garder"), c = v.querySelector(".ecu-collant-b"); if (!h || !c) return;
  if (!window.IntersectionObserver) { c.classList.add("loin"); return; }
  if (ECU_PHOTOS.haut) ECU_PHOTOS.haut.disconnect();
  const etat = { haut: true, bas: false };
  const maj = () => { const cc = document.querySelector("#v-trophees .ecu-collant-b"); if (cc) cc.classList.toggle("loin", !etat.haut && !etat.bas); };
  ECU_PHOTOS.haut = new IntersectionObserver(l => { l.forEach(x => { if (x.target === bas) etat.bas = x.isIntersecting; else etat.haut = x.isIntersecting || x.boundingClientRect.top > 0; }); maj(); }, { rootMargin: "-60px 0px -70px 0px" });
  ECU_PHOTOS.haut.observe(h); if (bas) ECU_PHOTOS.haut.observe(bas);
}
let ECU_PASSE = false;
/** on quitte l'écurie (onglet du bas, onglet du Podium, fiche) avec des changements pas enregistrés : petit rappel ; toucher à côté = on reste */
document.addEventListener("click", ev => {
  if (ECU_PASSE) return; const t = ev.target.closest && ev.target.closest(".onglet[data-vue], [data-pod], [data-gp-fiche], .jx-switch [data-jx], [data-vit-ouvrir], .nv-bulle [data-nv=ok]"); if (!t) return;
  try { if (vueActive() !== "trophees" || ongletPodium() !== "ecurie" || !document.querySelector("#v-trophees .etageres") || !ecuModifie()) return; } catch (e) { return; }
  if ((t.dataset.vue && t.dataset.vue === "trophees") || t.dataset.pod === "ecurie" || t.dataset.jx === "bourse") return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const fiche = t.dataset.gpFiche, pod = t.dataset.pod, vue = t.dataset.vue;   // Enregistrer redessine le Podium : le bouton touché peut ne plus exister (relecture : la fiche ne s'ouvrait pas)
  rappelGarderEcurie(() => { ECU_PASSE = true; try { if (t.isConnected) t.click(); else if (fiche) ouvrirFicheDe(fiche); else if (pod) { ETAT.podium = pod; ECU_NOUV = null; garder(); rendreTrophees(); } else if (vue) allerA(vue); } finally { ECU_PASSE = false; } });
}, true);
/** v20.84 · bouton retour du téléphone (js/7-bilan.js, popstate) : rappel ouvert → on le ferme (on reste) ; écurie avec changements → le rappel, puis l'accueil */
function retourEcurie() {
  const r = document.querySelector(".ecu-rappel"); if (r) { r.remove(); return true; }
  if (document.querySelector("#v-trophees .eta-bulle") && vueActive() === "trophees") { fermerBulleEta(); return true; }   // la bulle d'explication se ferme d'abord
  try { if (vueActive() !== "trophees" || ongletPodium() !== "ecurie" || !document.querySelector("#v-trophees .etageres") || !ecuModifie()) return false;
    if ([...document.querySelectorAll(".tuto, .revel, .regles, .av-ov, .av-case, .af3d, .m-fete, .ba, .voile:not([hidden]), [aria-modal=true]")].some(x => x.getClientRects().length)) return false; } catch (e) { return false; }   // une autre fenêtre ouverte : elle se ferme d'abord
  rappelGarderEcurie(() => { const acc = typeof vueAccueil === "function" ? vueAccueil() : "classement"; if (vueActive() !== acc) allerA(acc); });
  return true;
}
function rappelGarderEcurie(suite) {
  if (document.querySelector(".ecu-rappel")) return;
  const o = document.createElement("div"); o.className = "tuto ecu-rappel"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Tu n'as pas enregistré ton écurie");
  o.innerHTML = '<div class="tuto-c"><span class="tuto-k">🏎️ Mon écurie</span><h3>Tu n\'as pas enregistré ton écurie</h3><p>Tes derniers essais ne sont pas encore gardés.</p>' +
    '<div class="btn-row"><button class="btn ghost" type="button" data-rap="non">Annuler les changements</button><button class="btn acc" type="button" data-rap="oui">💾 Enregistrer</button></div></div>';
  document.body.appendChild(o);
  o.addEventListener("click", ev => { if (ev.target === o) o.remove(); });   // à côté : on reste dans l'écurie
  o.querySelector('[data-rap="oui"]').addEventListener("click", () => { o.remove(); garderEcurie(); suite(); });   // garderEcurie redessine tout de suite (l'envoi part en arrière-plan) ; suite() sait repartir sans le bouton d'origine
  o.querySelector('[data-rap="non"]').addEventListener("click", () => { o.remove(); ECU = null; ECU_Q = null; toast("↩️ Changements annulés : ta tenue enregistrée est revenue."); suite(); });
}
/** sous la voiture : « ↩️ Annuler les changements » (le même mot que le rappel), dès qu'un changement attend (objet, couleur, numéro, tête, badges) */
function htmlHasardEcu() {
  return '<div class="ecu-hasard">' + (ecuModifie() ? '<button class="btn ghost" type="button" id="ecu-retour">↩️ Annuler les changements</button>' : "") + "</div>";
}
/* ---------- v20.96 (Théo, 26/11) · 🧥 l'écurie sur le modèle du Vestiaire de Moi ----------
   En haut la carte de la F1 (nom, numéro, « N / total objets ») ; dessous, les pastilles des catégories (3 par ligne, émoji, nom, compteur « 8 / 15 ») ;
   dessous, la grille des objets de la catégorie choisie (4 par ligne). Les catégories viennent des listes existantes (SLOTS, ITEMS) : un nouvel objet
   ou un nouvel emplacement y apparaît tout seul. ECU_SLOT = la catégorie ouverte (mémorisée sur l'appareil) ; ECU_PED = l'éditeur de tête ouvert. */
const ECU_CATS_ORDRE = ["livree", "casque", "finition", "trainee", "plaque", "plaquej", "badges", "pilote", "fond", "klaxon", "circuit", "numero"];   // l'ordre des pastilles (une catégorie inconnue va à la fin)
const ICO_CAT = { pilote: "🙂", casque: "🪖", finition: "🖌️", fond: "🖼️", livree: "🏎️", trainee: "💨", klaxon: "📯", plaque: "🏁", plaquej: "🎮", circuit: "🎞️", numero: "🔢", badges: "🏅" };
const COURT_CAT = { circuit: "Filtre", plaque: "Plaque", plaquej: "Plaque" };   // v23.76 : « 🏁 Plaque » / « 🎮 Plaque » sur les pastilles (le nom entier pour les lecteurs d'écran)   // libellés courts des pastilles (3 par ligne à 360 px)
let ECU_PED = false;
/** v20.84 (Théo) · les catégories qui ont des ✨ nouveautés pas encore vues passent en tête ; ordre habituel sinon.
    Les nouveautés sont celles de l'ouverture en cours (ECU_NOUV) : l'ordre ne bouge pas tant qu'on reste dans l'écurie, et redevient normal à l'ouverture suivante. */
function rangsEcurie() {
  const base = [["pilote", "Pilote"]].concat(SLOTS.flatMap(x => x[0] === "plaque" ? [["plaque", "Plaque Bourse"], ["plaquej", "Plaque Jeux"]] : [x]), [["numero", "Numéro"]], ecurieDepart() ? [] : [["badges", "Badges"]]);   // 🏁🎮 v23.76 : deux plaques   // Théo 02/12 : pas d'onglet Badges avant janvier (le Lutin se masque dans 🙂 Pilote)
  const o = s => { const i = ECU_CATS_ORDRE.indexOf(s); return i < 0 ? 99 : i; };
  const l = base.map((x, i) => [x, i]).sort((a, b) => o(a[0][0]) - o(b[0][0]) || a[1] - b[1]).map(x => x[0]).filter(x => !(vitOn() && (x[0] === "plaque" || x[0] === "plaquej" || x[0] === "badges")));   // v22.07 (étape 4) : la plaque et les badges sont dans 🗄️ Vitrine
  const nv = catsNouvelles();
  return nv.size ? l.filter(x => nv.has(x[0])).concat(l.filter(x => !nv.has(x[0]))) : l;
}
function catsNouvelles() { return ECU_NOUV && ECU_NOUV.l && ECU && ECU_NOUV.nom === ECU.nom ? new Set(ECU_NOUV.l.map(catDeCle)) : new Set(); }
/** 🏁🎮 v23.76 · les objets d'une catégorie de l'Écurie : « plaque » = les plaques 🏁 Bourse (et de départ), « plaquej » = les plaques 🎮 Jeux ; « Aucune » dans les deux */
function idsCatEcu(cat) { if (cat === "plaque" || cat === "plaquej") { const j = cat === "plaquej"; return idsSlot("plaque").filter(id => id !== BASE_ECURIE.plaque && plaqueEstJeux(id) === j); } return idsSlot(cat); }   // Théo, 15/12, 20 h 45 : plus de case « — Aucune », seulement « 🚫 Ne rien afficher »
function slotDeCat(cat) { return cat === "plaquej" ? "plaque" : cat; }
function estCatObjets(cat) { return cat === "plaquej" || SLOTS.some(z => z[0] === cat); }
/** la catégorie ouverte : celle choisie ; sinon la première qui a des ✨ ; sinon la dernière ouverte sur cet appareil ; sinon la première */
function catEcurie() {
  const l = rangsEcurie().map(x => x[0]); if (ECU_SLOT && l.includes(ECU_SLOT)) return ECU_SLOT;
  const nv = catsNouvelles(); let m = null;
  if (nv.size) m = l.find(s => nv.has(s));
  if (!m) { try { m = stock.get("versus.ecuCat"); } catch (e) { m = null; } }
  ECU_SLOT = l.includes(m) ? m : l[0]; ECU_PED = false; return ECU_SLOT;
}
function choisirCatEcu(s) { if (ECU_SLOT !== s) ECU_PED = false; ECU_SLOT = s; try { stock.set("versus.ecuCat", s); } catch (e) { /* mémoire indisponible : rien */ } }
/** le haut de la carte de la F1 : avatar, nom, numéro, « N / total objets » (comme le profil du Vestiaire) */
function htmlTeteEcu(qui, e, ouverts) {
  const total = totalObjets(), nb = ouverts.size - Object.keys(BASE_ECURIE).length;
  return '<span class="sr-id">' + avatar(qui, Object.assign({}, e, { vignette: true })) + "</span>" +
    '<span class="sr-nm"><b>' + nomLivree(qui, e) + '</b><span class="sr-k">#' + e.numero + " · " + (estChauffe(saisonCourante()) ? "Tour de chauffe" : "Saison " + numeroSaison(saisonCourante())) + "</span></span>" +
    '<span class="sr-p" aria-label="' + nb + " objets sur " + total + '"><b>' + nb + "</b> / " + total + "<small>objets</small></span>";
}
/** les pastilles des catégories : émoji, nom, compteur ; la choisie en blanc ; ✨ sur celles qui ont des nouveautés */
function htmlCatsEcu(qui, e, ouverts) {
  const cur = catEcurie(), nv = ECU_NOUV && ECU_NOUV.nom === qui ? ECU_NOUV.l : [];
  return '<div class="chips ecu-cats" role="tablist" aria-label="Catégories de l\'écurie">' + rangsEcurie().map(([s, lib]) => {
    let c = "";
    if (estCatObjets(s)) { const sl = slotDeCat(s), ids = idsCatEcu(s).filter(id => passeFiltreEcu(sl, id)); c = ids.filter(id => ouverts.has(sl + "." + id)).length + " / " + ids.length; }
    else if (s === "numero") c = "#" + e.numero;
    else if (s === "pilote") c = e.pilote === "casque" ? "Casque" : "Tête";
    else if (s === "badges") { const a = badgesChoix(qui).length; c = a + " / " + (a + badgesAGagner(qui).length); }
    const n = nv.filter(k => catDeCle(k) === s).length, court = COURT_CAT[s] || lib;
    return '<button class="chip" type="button" role="tab" data-ecu-cat="' + s + '" aria-pressed="' + (s === cur) + '" aria-selected="' + (s === cur) + '" aria-label="' + esc(lib + " : " + c + (n ? ", " + n + " nouveau" + (n > 1 ? "x" : "") : "")) + '">' +
      (n ? '<i class="ecu-cat-nv" aria-hidden="true">✨</i>' : "") + "<b>" + (ICO_CAT[s] || "🎁") + " " + esc(court) + "</b><small>" + esc(c) + "</small></button>";
  }).join("") + "</div>";
}
function htmlEtagere(qui, slot, lib, e, ouverts) {
  const item = estCatObjets(slot), ouvert = slot === "pilote" ? ECU_PED : item, sl = slotDeCat(slot);   // 🏁🎮 v23.76 : « plaquej » = des objets de l'emplacement « plaque »
  const valeur = slot === "badges" ? (Array.isArray(e.badges) ? (e.badges.length ? e.badges.length + " / 3 affichés" : "aucun badge affiché") : "choix auto") : slot === "numero" ? "#" + e.numero : slot === "pilote" ? (e.pilote === "casque" ? "Casque" : "Tête") : esc(ITEMS[sl][e[slot]] || "");
  let ids = [], nv = 0, corps = "", detail = "";
  if (item) { ids = ordreItems(qui, sl, idsCatEcu(slot).filter(id => passeFiltreEcu(sl, id))); nv = ECU_NOUV.l.filter(k => catDeCle(k) === slot).length; }
  if (slot === "pilote") {
    corps = '<div class="eta-l eta-g">' + [["tete", "🙂 Ma tête", avatar(qui, Object.assign({}, e, { pilote: "tete", acc: "" }))], ["casque", "🪖 Mon casque", avatar(qui, Object.assign({}, e, { pilote: "casque" }))]].map(([m, t, av]) => { const on = (e.pilote === "casque") === (m === "casque");
      return '<div class="it-w"><button type="button" class="it r-serie' + (on ? " on" : "") + '" data-ecu-pmode="' + m + '"><span class="it-v">' + av + '</span><span class="it-n">' + t + "</span>" + (on ? '<span class="it-ok" aria-hidden="true">✓</span>' : "") + "</button></div>"; }).join("") +
      '<div class="it-w"><button type="button" class="it r-serie eta-edit' + (ouvert ? " ouvert" : "") + '" data-ecu-ouvrir="pilote" aria-expanded="' + ouvert + '"><span class="it-v"><span class="it-emo">✏️</span></span><span class="it-n">' + (ouvert ? "Fermer" : "Modifier") + "</span></button></div></div>";
    if (ouvert) detail = htmlPilote(qui, e);
    if (ecurieDepart() && aLutin(qui)) { const vu = !aucunBadge(qui, e, "jeux");   // Théo 02/12 : en décembre, le Lutin s'affiche ou se masque ici (pas d'onglet Badges avant janvier)
      corps += '<div class="eta-lutin"><span class="eta-lutin-t">' + LUTIN.ico + ' Badge « Lutin impatient » dans les classements des jeux</span><div class="bdg-modes">' +
        '<button class="btn ' + (vu ? "acc" : "ghost") + '" type="button" data-ecu-lutin="1" aria-pressed="' + vu + '">' + (vu ? "✓ " : "") + 'Affiché</button>' +
        '<button class="btn ' + (vu ? "ghost" : "acc") + '" type="button" data-ecu-lutin="0" aria-pressed="' + !vu + '">' + (vu ? "" : "✓ ") + 'Masqué</button></div></div>'; }
  } else if (slot === "numero") corps = '<div class="num-bloc eta-num"><input id="ecu-num" class="champ-num" inputmode="numeric" maxlength="2" value="' + e.numero + '" aria-label="Numéro de course (1 à 99)"><p class="info">Ton numéro de course, de 1 à 99 : sur le ponton de ta voiture et dans la grille.</p></div>';
  else if (slot === "badges") corps = htmlChoixBadges(qui, e);
  else {
    corps = htmlFiltreEcu() + (ids.length ? "" : '<p class="eta-aide ecu-fil-vide">' + (filtreEcu() === "jeux" ? "🎮 Pas encore d'objet des jeux dans cette catégorie : ils arrivent avec les grands jeux de 2027." : "Rien ici pour ce choix.") + "</p>") +
      (slot === "plaque" || slot === "plaquej" ? htmlAidePlaque(slot, e, "ecu") : "") +
      '<div class="eta-l eta-g" data-eta-l="' + slot + '">' + ids.map(id => htmlObjetEtagere(qui, sl, id, e, ouverts, slot)).join("") + "</div>" +
      (slot === "fond" && e.pilote !== "casque" && decodeTete(e.tete).fond ? '<p class="eta-aide ecu-fdp">🖼️ Ta tête a son propre fond (🙂 Pilote › ✏️ Modifier › Fond). Choisis « Auto » pour voir celui-ci derrière ta tête.</p>' : "");   // v21.38
    if (ouvert) detail = htmlTeintes(qui, slot, e);
  }
  // comme au Vestiaire, pas de titre au-dessus de la grille : la pastille choisie (en blanc) dit la catégorie et son compteur ; le titre reste pour les lecteurs d'écran
  return '<section class="eta eta-vue' + (detail ? " eta-ouv" : "") + '" data-ecu-slot="' + slot + '" role="tabpanel" aria-label="' + esc(lib + " : " + valeur.replace(/<[^>]*>/g, "") + (nv ? ", " + nv + " nouveau" + (nv > 1 ? "x" : "") : "")) + '">' + corps + (detail ? '<div class="eta-det">' + detail + "</div>" : "") + htmlBulleEta(qui, slot, e) + "</section>";
}
/** 🏁🎮 v23.76 · sous chaque plaque (Écurie ou Vitrine) : où elle s'affiche, « mise automatiquement · tu peux la changer ou la masquer », et 🚫 Ne rien afficher */
function htmlAidePlaque(champ, e, ou) {
  const j = champ === "plaquej", m = !!e[champ + "Masquee"], auto = e[champ + "Auto"];
  return '<div class="pl-aide" data-pl-champ="' + champ + '"><p class="eta-aide">' + (j ? "🎮 Ta plaque Jeux : à côté de ton nom dans les classements des jeux." : "🏁 Ta plaque Bourse : au Classement et à la course de la Bourse, et sur l'aileron de ta F1.") + "</p>" +
    (auto && !m ? '<p class="pl-auto">✨ « ' + esc(ITEMS.plaque[auto]) + " » choisie par l'appli · tu peux la changer ou la masquer.</p>" : "") +
    '<button type="button" class="btn ' + (m ? "acc" : "ghost") + ' pl-masq" data-' + ou + '-masquer="' + champ + '" aria-pressed="' + m + '">' + (m ? "✓ " : "") + "🚫 Ne rien afficher</button>" +
    (m ? '<small class="pl-masq-t">Rien ne s\'affiche, même une plaque dorée. Touche une plaque pour en remettre une.</small>' : "") + "</div>";
}
/** une case de la grille, comme au Vestiaire : l'aperçu, le nom, « ? » en haut à droite, 🔒 si pas encore obtenu, « ??? » si secret, ✓ et cadre bleu si équipé */
function htmlObjetEtagere(qui, slot, id, e, ouverts, cible) {   // cible : le champ de la tenue (🎮 « plaquej » pour une plaque Jeux ; sinon l'emplacement)
  const nouv = ECU_NOUV.l.includes(slot + "." + id), ouvert = ouverts.has(slot + "." + id), org = origineItem(slot, id), r = rareteItem(slot, id), cache = !ouvert && objetCache(slot, id), porte = e[cible || slot] === id && !e[(cible || slot) + "Masquee"];
  const sous = ouvert ? r.lib : org.million ? "👑 Premier millionnaire" : org.champion ? "🌿 Premier champion" : org.monde ? icoMonde(org.monde) + " " + nomMonde(org.monde) : org.succes ? "🏅 " + org.succes.nom : org.gant ? "🧤 Gant de l'infini" : "";
  const ex = org.exclusif ? detenteur(org.exclusif.id) : null;
  const sous2 = !ouvert && org.exclusif ? (ex ? "🔒 À " + ex.nom : "🥇 1er · " + org.exclusif.nom) : sous, nomV = cache ? "???" : ITEMS[slot][id];
  const lab = nomV + (porte ? " (équipé)" : ouvert ? " (essayer)" : " (à gagner)") + (sous2 ? " · " + sous2 : "") + (filtreEcuActif() && familleItem(slot, id) === "jeux" ? " · gagné aux jeux" : "") + (nouv ? " · nouveau" : "");
  return '<div class="it-w' + (ECU_Q === slot + "." + id ? " q-on" : "") + (ouvert ? "" : " it-bloque") + (cache ? " it-secret" : "") + (nouv ? " it-nouv" : "") + '"><button type="button" class="it ' + r.cls + (porte ? " on" : "") + (ouvert ? "" : " verrou") + '" data-slot="' + slot + '"' + (cible && cible !== slot ? ' data-cible="' + cible + '"' : "") + ' data-item="' + id + '" aria-label="' + esc(lab) + '">' +
    '<span class="it-v">' + (cache ? '<span class="it-emo">?</span>' : vignetteEtagere(slot, id, qui, e)) + (filtreEcuActif() && filtreEcu() === "tout" && familleItem(slot, id) === "jeux" ? '<span class="it-fam" title="Gagné aux jeux">🎮</span>' : "") + (ouvert ? "" : '<span class="it-lock" aria-hidden="true">' + (org.million ? "👑" : org.exclusif ? (ex ? org.exclusif.ico : "🥇") : "🔒") + "</span>") + "</span>" +
    '<span class="it-n">' + esc(nomV) + "</span>" + (porte ? '<span class="it-ok" aria-hidden="true">✓</span>' : "") + (nouv ? '<span class="it-nv" aria-hidden="true" title="Nouveau">✨</span>' : "") + "</button>" +
    '<button type="button" class="it-q" data-itq="' + slot + "." + id + '" aria-label="D\'où vient ' + esc(cache ? "cet objet" : ITEMS[slot][id]) + ' ?">?</button></div>';
}
/** les photos 3D des livrées (une image par livrée, jamais une voiture 3D vivante) : prises une à une, en douceur, quand l'étagère approche de l'écran.
    Elles suivent la tenue ENREGISTRÉE (casque, finition, numéro) : essayer un casque ne refait pas les 17 photos ; seule la couleur 🎨 de la livrée essayée compte. */
const ECU_PHOTOS = { faites: new Set(), file: new Map(), obs: null, t: 0 };
function vignetteEtagere(slot, id, qui, e) {
  if (slot !== "livree" || !window.Piste || !Piste.photo || !Piste.supporte || !Piste.supporte() || typeof voitureEcurie !== "function") return vignetteItem(slot, id, qui, e);
  const s = equipDe(qui), T = Object.assign({}, s.teintes || {}); delete T.livree; if (id === e.livree && e.teintes && e.teintes.livree) T.livree = e.teintes.livree;
  const v = voitureEcurie(qui, Object.assign({}, s, { livree: id, teintes: T })), k = JSON.stringify(v);
  if (ECU_PHOTOS.faites.has(k)) { const ph = Piste.photo(v); if (ph) return '<img class="vg-3d" alt="" src="' + ph + '">'; }
  ECU_PHOTOS.file.set(id, { k, v, id });
  return '<img class="vg-3d vg-attente" alt="" data-ph="' + esc(id) + '">';
}
function photosEtagere(v) {
  clearTimeout(ECU_PHOTOS.t); if (ECU_PHOTOS.obs) { ECU_PHOTOS.obs.disconnect(); ECU_PHOTOS.obs = null; }
  const l = v.querySelector('[data-eta-l="livree"]'); if (!l) return;
  const file = [...l.querySelectorAll("img.vg-attente[data-ph]")].map(x => ECU_PHOTOS.file.get(x.dataset.ph)).filter(Boolean); if (!file.length) return;
  const une = () => { const j = file.shift(); if (!j) return; const img = l.isConnected && l.querySelector('img[data-ph="' + j.id + '"]');
    if (img) { let ph = null; try { ph = Piste.photo(j.v); } catch (er) { ph = null; } ECU_PHOTOS.faites.add(j.k); if (ph) { img.src = ph; img.classList.remove("vg-attente"); } }
    if (file.length && l.isConnected) ECU_PHOTOS.t = setTimeout(une, 40); };
  if (!window.IntersectionObserver) { ECU_PHOTOS.t = setTimeout(une, 120); return; }
  ECU_PHOTOS.obs = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { ECU_PHOTOS.obs.disconnect(); ECU_PHOTOS.obs = null; ECU_PHOTOS.t = setTimeout(une, 60); } }, { rootMargin: "400px 0px" });
  ECU_PHOTOS.obs.observe(l);
}
/** v20.84 · ce qu'un objet change dans les autres lignes (les vignettes de casque montrent la finition, l'avatar montre le casque…) */
const ECU_DEPEND = { casque: ["casque", "finition", "fond", "pilote"], finition: ["casque", "finition", "fond", "pilote"], fond: ["fond", "pilote"], pilote: ["pilote", "fond"] };
/** v20.84 · après un toucher : on ne redessine QUE les lignes concernées, la voiture, l'avatar, la barre 🎲 et la grille (pas les ~140 vignettes), à la même place à l'écran */
function majEcurie(slots, el, sansVoiture) {
  const v = $("#v-trophees"), qui = ECU && ECU.nom;
  if (!v || !qui || ECU_VOIR || !v.querySelector(".etageres")) { redessinerEcurie(el); return; }
  const sec = el && el.closest && el.closest(".eta"), ancre = sec && sec.dataset.ecuSlot, haut = sec ? sec.getBoundingClientRect().top : 0;
  const e = ECU.e, tout = new Set(slots), tout1 = new Set();   // tout1 : tout de suite (la ligne touchée, celles qui s'ouvrent ou se ferment) ; les autres : dès qu'elles sont à l'écran
  if (ancre) tout1.add(ancre); v.querySelectorAll(".eta-bulle").forEach(d => tout1.add(d.closest(".eta").dataset.ecuSlot)); v.querySelectorAll(".eta-det").forEach(d => tout1.add(d.closest(".eta").dataset.ecuSlot)); if (ECU_SLOT) tout1.add(ECU_SLOT);
  tout1.forEach(s => remplacerEtagere(v, s)); tout.forEach(s => { if (!tout1.has(s)) ECU_SALES.add(s); });
  const sr = v.querySelector(".showroom");
  if (sr) { const num = sr.querySelector(".sr-num"); if (num) num.textContent = e.numero;
    const h = sr.querySelector(".sr-h"); if (h) h.innerHTML = htmlTeteEcu(qui, e, debloques(qui));
    const box = sr.querySelector("#sr-3d");
    if (box && !sansVoiture) { let fait = false; if (!ecuVue2D()) { try { fait = !!monter3D(box, qui, e); } catch (er) { fait = false; } } if (!fait) box.innerHTML = svgVoiture({ nom: qui, e, reflet: true, idle: true }); } }
  const hz = v.querySelector(".ecu-hasard"); if (hz) { const t = document.createElement("div"); t.innerHTML = htmlHasardEcu(qui, e); hz.replaceWith(t.firstElementChild); brancherHasardEcu(v); }
  const ca = v.querySelector(".ecu-cats"); if (ca) { const t = document.createElement("div"); t.innerHTML = htmlCatsEcu(qui, e, debloques(qui)); ca.replaceWith(t.firstElementChild); }   // v20.96 : « Tête / Casque », « #12 » des pastilles
  const gr = v.querySelector(".grille-dep"); if (gr) { gr.innerHTML = htmlGrilleEcu(qui, e); brancherGrilleEcu(v); }
  majMesF1();
  majGarderEcu(v); brancherHasardEcu(v);
  photosEtagere(v); animerEtageresVisibles(v);
  clearTimeout(ECU_SALES.t); ECU_SALES.t = setTimeout(() => [...ECU_SALES].forEach(s => { const x = v.querySelector('.eta[data-ecu-slot="' + s + '"]'); if (x && x.classList.contains("eta-vue")) remplacerEtagere(v, s); }), 90);
  if (ancre) { const n = v.querySelector('.eta[data-ecu-slot="' + ancre + '"]'); if (n) { const d = n.getBoundingClientRect().top - haut; if (Math.abs(d) > 1) window.scrollBy(0, d); } }
  placerBulle(v);
}
/** les lignes à redessiner (une vignette dépend d'un objet essayé ailleurs) : celles à l'écran juste après le toucher, les autres quand on y arrive */
const ECU_SALES = new Set();
function remplacerEtagere(v, s) {
  ECU_SALES.delete(s); const old = v.querySelector('.eta[data-ecu-slot="' + s + '"]'), r = rangsEcurie().find(x => x[0] === s); if (!old || !r || !ECU) return;
  const l = old.querySelector(".eta-l"), x = l ? l.scrollLeft : 0, t = document.createElement("div"); t.innerHTML = htmlEtagere(ECU.nom, s, r[1], ECU.e, debloques(ECU.nom));
  const n = t.firstElementChild; if (old.classList.contains("eta-vue")) n.classList.add("eta-vue"); old.replaceWith(n); const nl = n.querySelector(".eta-l"); if (nl && x) nl.scrollLeft = x;
  if (ECU_PHOTOS.vues) ECU_PHOTOS.vues.observe(n); if (s === "livree") photosEtagere(v); if (s === "pilote") brancherPilote(v);
}
/** un seul écouteur pour toutes les étagères (posé une fois sur la vue Podium, qui reste la même d'un rendu à l'autre) */
function brancherEtageres(v) {
  if (v.dataset.etageres) return; v.dataset.etageres = "1";
  v.addEventListener("click", ev => {
    const k = ev.target.closest && ev.target.closest("#v-trophees [data-ecu-cat]");
    if (k && ECU) { choisirCatEcu(k.dataset.ecuCat); ECU_Q = null; ouvrirCatEcu(v); return; }
    if (ev.target.closest && ev.target.closest("#v-trophees [data-vit-aller]")) { if (ecuModifie()) rappelGarderEcurie(() => ouvrirVitrine("montrer")); else ouvrirVitrine("montrer"); return; }   // v22.07 (étape 4) : vers 🗄️ Vitrine
    const fm = ev.target.closest && ev.target.closest("#v-trophees [data-ecu-fam]");   // v22.06 : 🏁 / 🎮 le filtre d'origine
    if (fm && ECU) { try { stock.set("versus.ecuFam", fm.dataset.ecuFam); } catch (e) { } ECU_Q = null; ouvrirCatEcu(v); const b = v.querySelector('[data-ecu-fam="' + fm.dataset.ecuFam + '"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } return; }   // v20.96 : une pastille = la grille de sa catégorie
    const mq = ev.target.closest && ev.target.closest("#v-trophees [data-ecu-masquer]");   // 🚫 v23.76 : « Ne rien afficher » (plaque Bourse ou Jeux)
    if (mq && ECU) { const f = mq.dataset.ecuMasquer, on = !ECU.e[f + "Masquee"]; if (on) { ECU.e[f + "Masquee"] = true; ECU.e[f] = BASE_ECURIE.plaque; delete ECU.e[f + "Auto"]; } else delete ECU.e[f + "Masquee"]; ECU_Q = null; majEcurie([f], mq); return; }
    const c = ev.target.closest && ev.target.closest("[data-ecu-pmode], [data-ecu-ouvrir], [data-ecu-bdg], [data-ecu-bdgq], #ecu-bdg-auto, #ecu-bdg-aucun, [data-ecu-lutin], [data-itq], .it[data-slot], [data-teinte]");
    if (!c || !ECU || !c.closest(".etageres")) return;
    if (c.dataset.ecuPmode) { ECU.e.pilote = c.dataset.ecuPmode; majEcurie(["pilote", "fond"], c); return; }
    if (c.dataset.ecuOuvrir) { ECU_PED = !ECU_PED; ECU_Q = null; majEcurie(["pilote"], c); return; }
    if (c.dataset.ecuBdg) { const id = c.dataset.ecuBdg, l = Array.isArray(ECU.e.badges) ? ECU.e.badges.slice() : badgesAffiches(ECU.nom, ECU.e).map(x => x.id), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else { if (l.length >= 3) { toast("3 badges au plus : retires-en un d'abord."); return; } l.push(id); }
      ECU.e.badges = l; majEcurie(["badges"], c); return; }
    if (c.dataset.ecuBdgq) { const k = "badges." + c.dataset.ecuBdgq; ECU_Q = ECU_Q === k ? null : k; majEcurie(["badges"], c); return; }
    if (c.id === "ecu-bdg-auto") { ECU.e.badges = null; majEcurie(["badges"], c); return; }
    if (c.dataset.ecuLutin) { ECU.e.badgesj = c.dataset.ecuLutin === "1" ? null : []; majEcurie(["pilote"], c); return; }   // 🏅🎮 v23.78 : le Lutin est un badge des jeux   // Théo 02/12 : 🧝 affiché (choix auto) ou masqué (aucun badge)
    if (c.id === "ecu-bdg-aucun") { ECU.e.badges = []; ECU_Q = null; majEcurie(["badges"], c); return; }   // v21.69 : un vrai choix « aucun badge », gardé
    if (c.dataset.itq) { const av = ECU_Q && catDeCle(ECU_Q), nq = catDeCle(c.dataset.itq); ECU_Q = ECU_Q === c.dataset.itq ? null : c.dataset.itq; majEcurie(av && av !== nq ? [av, nq] : [nq], c); return; }   // la bulle s'ouvre sous l'objet, sans ouvrir la ligne
    if (c.dataset.teinte) {   // v20.70 · 🎨
      const g = c.closest("[data-teinte-slot]"), s = g ? g.dataset.teinteSlot : ECU_SLOT, t = c.dataset.teinte; if (!teintesDe(s, ECU.e[s])) return;
      const T = Object.assign({}, ECU.e.teintes || {});
      if (s === "finition" && (t === "blanc" || t === "noir")) { ECU.e.finition = "lis" + t; delete T.finition; }
      else if (t === teinteDefaut(s, ECU.e[s])) delete T[s]; else T[s] = t;
      ECU.e.teintes = T; majEcurie(ECU_DEPEND[s] || [s], c); popVoiture(); return; }
    const s = c.dataset.slot, id = c.dataset.item, f = c.dataset.cible || s; if (!s) return;   // 🏁🎮 v23.76 : f = « plaquej » pour une plaque Jeux
    ECU_SLOT = f;
    if (c.classList.contains("verrou")) { ECU_Q = s + "." + id; majEcurie([f], c); return; }   // à gagner : on explique (bulle sous l'objet), on n'essaie pas
    ECU_Q = null;
    ECU.e[f] = id; if (f === "plaque" || f === "plaquej") { delete ECU.e[f + "Auto"]; delete ECU.e[f + "Masquee"]; } if (s === "casque" || s === "finition") ECU.e.pilote = ECU.e.pilote || "tete";
    majEcurie(ECU_DEPEND[f] || [f], c); popVoiture();
    if (s === "klaxon") confettis(id);
  });
  v.addEventListener("change", ev => { const num = ev.target; if (!num || num.id !== "ecu-num" || !ECU) return;
    const n = parseInt(num.value, 10); if (n >= 1 && n <= 99) { ECU.e.numero = n; majEcurie(["numero"], num); } else { num.value = ECU.e.numero; toast("Un numéro entre 1 et 99."); } });
}
function brancherHasardEcu(v) {
  v.querySelectorAll("[data-ecu-voir]").forEach(b => { if (b.dataset.br) return; b.dataset.br = "1"; b.addEventListener("click", () => { const sr = v.querySelector(".showroom"); if (sr) sr.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }); });
  v.querySelectorAll("#ecu-garder-haut, [data-ecu-garder]").forEach(b => { if (b.dataset.br) return; b.dataset.br = "1"; b.addEventListener("click", () => { if (ecuModifie()) garderEcurie(); else toast("✓ Ton écurie est déjà enregistrée."); }); });
  const hz = v.querySelector("#ecu-hasard"); if (hz && !hz.dataset.br) { hz.dataset.br = "1"; hz.addEventListener("click", () => { if (!ECU) return; ECU.e = tenueAuHasard(ECU.nom, ECU.e); ECU_Q = null; rendreTrophees(); popVoiture(); demarrer(v); }); }
  const rt = v.querySelector("#ecu-retour"); if (rt && !rt.dataset.br) { rt.dataset.br = "1"; rt.addEventListener("click", () => { ECU = null; ECU_Q = null; rendreTrophees(); toast("↩️ Changements annulés : ta tenue enregistrée est revenue."); }); }
}
/** v20.96 · change de catégorie : seules les pastilles et la grille sont redessinées (la F1 3D ne bouge pas, la page ne saute pas) */
function ouvrirCatEcu(v) {
  const et = v.querySelector(".etageres"), ca = v.querySelector(".ecu-cats"); if (!et || !ca || !ECU) { rendreTrophees(); return; }
  const qui = ECU.nom, e = ECU.e, ouv = debloques(qui), cat = catEcurie(), r = rangsEcurie().find(x => x[0] === cat), haut = ca.getBoundingClientRect().top;
  ECU_SALES.clear(); clearTimeout(ECU_SALES.t);
  const t = document.createElement("div"); t.innerHTML = htmlCatsEcu(qui, e, ouv); ca.replaceWith(t.firstElementChild);
  et.innerHTML = r ? htmlEtagere(qui, r[0], r[1], e, ouv) : "";
  photosEtagere(v); animerEtageresVisibles(v); brancherPilote(v);
  const n = v.querySelector(".ecu-cats"); if (n) { const d = n.getBoundingClientRect().top - haut; if (Math.abs(d) > 1) window.scrollBy(0, d); }
  const g = v.querySelector(".etageres"), gt = g ? g.getBoundingClientRect().top : 0; if (g && gt > innerHeight - 90) window.scrollBy({ top: gt - (innerHeight - 260), behavior: reduit ? "auto" : "smooth" });   // la grille cachée sous la barre du bas : on en montre le début
}
function brancherGrilleEcu(v) {
  v.querySelectorAll(".grille-dep [data-voir]").forEach(b => b.addEventListener("click", () => { ECU_VOIR = ECU_VOIR === b.dataset.voir ? null : b.dataset.voir; rendreTrophees(); const g = document.getElementById("garage"); if (g) g.scrollIntoView({ behavior: "smooth", block: "start" }); }));
}
/** les animations des vignettes (brillances, traînées, avatars) ne tournent que sur les lignes à l'écran : léger sur téléphone */
function animerEtageresVisibles(v) {
  if (!window.IntersectionObserver) { v.querySelectorAll(".eta").forEach(x => x.classList.add("eta-vue")); return; }
  if (!ECU_PHOTOS.vues) ECU_PHOTOS.vues = new IntersectionObserver(l => l.forEach(x => { x.target.classList.toggle("eta-vue", x.isIntersecting);
    if (x.isIntersecting && ECU_SALES.has(x.target.dataset.ecuSlot) && x.target.isConnected) { const w = x.target.closest("#v-trophees"); if (w) remplacerEtagere(w, x.target.dataset.ecuSlot); } }), { rootMargin: "60px 0px" });
  ECU_PHOTOS.vues.disconnect(); v.querySelectorAll(".eta").forEach(x => ECU_PHOTOS.vues.observe(x));
}
/** redessine l'écurie en gardant la ligne touchée à la même place à l'écran (une ligne ouverte au-dessus qui se referme ne fait pas sauter la page) */
function redessinerEcurie(el) {
  const sec = el && el.closest && el.closest(".eta"), slot = sec && sec.dataset.ecuSlot, haut = sec ? sec.getBoundingClientRect().top : 0;
  rendreTrophees();
  if (!slot) return; const n = document.querySelector('#v-trophees .eta[data-ecu-slot="' + slot + '"]'); if (!n) return;
  const d = n.getBoundingClientRect().top - haut; if (Math.abs(d) > 1) window.scrollBy(0, d);
}
/** v20.70 · 🎨 sous l'objet porté (s'il a un motif neutre) : 3 couleurs au choix */
function htmlTeintes(qui, slot, e) {
  const l = (teintesDe(slot, e[slot]) || []).filter(t => teinteAutorisee(qui, slot, e[slot], t)); if (l.length < 2) return "";   // ⭐ B : sans l'or gagné, un objet de monde n'a pas de choix
  const cur = slot === "finition" && !teinteDe(slot, e) ? teinteDefaut(slot, e[slot]) : teinteDe(slot, e) || teinteDefaut(slot, e[slot]);
  return '<div class="teintes" data-teinte-slot="' + slot + '" role="group" aria-label="Couleur de « ' + esc(ITEMS[slot][e[slot]]) + ' »"><span>🎨 Couleur</span>' + l.map(t => '<button type="button" data-teinte="' + t + '" aria-pressed="' + (t === cur) + '" title="' + esc(TEINTES[t][0]) + '">' +
    '<i style="background:' + (t === "pilote" ? couleur(qui) : t === "origine" ? "linear-gradient(135deg,#9AA3AE,#F4F6F8)" : TEINTES[t][1]) + '"></i>' + esc(TEINTES[t][0]) + "</button>").join("") + "</div>";
}
/** la tenue comparable (pour savoir si l'aperçu diffère de ce qui est enregistré) */
function normTenue(e) { const o = {}; SLOTS.forEach(([s]) => o[s] = ecrireTeinte(s, e[s], (e.teintes || {})[s])); o.plaquej = e.plaquejMasquee ? PLAQUE_MASQUEE : e.plaquej || BASE_ECURIE.plaque; if (e.plaqueMasquee) o.plaque = PLAQUE_MASQUEE; return o; }   // 🎮 v23.76 : + la plaque Jeux
/** V16.3 · Écurie › Badges : jusqu'à 3 badges épinglés sur la ligne du Classement (ou choix automatique).
    v20.84 (Théo) · toucher un badge l'explique dans une bulle juste dessous (ce que le pilote a fait pour l'avoir ; 📌 pour l'afficher) ; les badges pas encore obtenus suivent, 🔒, avec comment les avoir */
function badgesAGagner(qui) {
  if (!saisonJouee()) return [];
  const idx = D.marche.indices[iRef()], a = new Set(badgesChoix(qui).map(b => b.id)), l = [];
  if (!a.has("titre")) l.push({ id: "titre", ico: "🏆", nom: "Champion de saison", t: "Pour l'avoir : finir 1er du championnat à la fin d'une saison." });
  TITRES.forEach(c => { if (!a.has("t-" + c.id)) l.push({ id: "t-" + c.id, ico: c.ico, nom: c.nom, t: "Pour l'avoir : " + c.def + " Il se vole chaque mois." }); });
  if (!a.has("gant")) l.push({ id: "gant", ico: "🧤", nom: "Gant de l'infini", t: "Pour l'avoir : allumer les 6 pierres du Gant (la liste est dans Trophées › 🧤 Gant). Les pierres allumées le restent pour toujours." });
  SUCCES.forEach(x => { if (!a.has(x.id) && !a.has("a-" + x.id)) l.push({ id: "s-" + x.id, ico: x.ico, nom: x.nom, t: "Pour l'avoir : " + defSucces(x).replace("l'indice", "le " + idx) + " (le premier à le réussir le garde en doré)." }); });
  return l;
}
function htmlChoixBadges(qui, e) {
  const tous = badgesChoix(qui, "bourse"), auto = !Array.isArray(e.badges), aucun = !auto && !e.badges.length, vus = badgesAffiches(qui, e).map(b => b.id), aG = badgesAGagner(qui);   // 🏅🎮 v23.78 : ici, les badges Bourse
  const qOn = id => ECU_Q === "badges." + id ? " q-on" : "";
  // v21.69 (Théo) : l'aide en une phrase ; touche un badge puis 📌 pour l'afficher ou le masquer ; « Aucun badge » est un vrai choix, gardé
  return '<div class="bdg-choix"><p class="info">' + (tous.length ? "Choisis jusqu'à 3 badges affichés à côté de ton nom, ou aucun. Les autres sont dans ta vitrine." : "Pas encore de badge : touche-en un pour savoir comment l'avoir.") + "</p>" +
    '<div class="bdg-grille">' + tous.map(b => { const on = vus.includes(b.id), rang = on ? vus.indexOf(b.id) + 1 : 0;
      return '<button type="button" class="bdg-c' + (on ? " on" : "") + (b.niv ? " n" + b.niv : "") + qOn(b.id) + '" data-ecu-bdgq="' + b.id + '" aria-pressed="' + on + '"><span class="ico">' + b.ico + "</span><span>" + esc(b.nom) + "</span>" + (on ? '<i class="rg">' + (auto ? "auto" : rang) + "</i>" : "") + "</button>"; }).join("") +
      aG.map(b => '<button type="button" class="bdg-c bdg-bloque' + qOn(b.id) + '" data-ecu-bdgq="' + b.id + '"><span class="ico">' + b.ico + '</span><span>' + esc(b.nom) + '</span><i class="bdg-lk" aria-label="à gagner">🔒</i></button>').join("") + "</div>" +
    (tous.length ? '<div class="bdg-apercu"><small>Aperçu de ta ligne' + (aucun ? " · aucun badge" : auto ? " · l'appli choisit" : "") + "</small><b>" + esc(qui) + "</b>" + badgesLigne(qui, e) + "</div>" : "") +
    (tous.length ? '<div class="bdg-modes">' + (aucun ? "" : '<button class="btn ghost" type="button" id="ecu-bdg-aucun">🚫 Aucun badge</button>') + (auto ? "" : '<button class="btn ghost" type="button" id="ecu-bdg-auto">✨ Laisser l\'appli choisir</button>') + "</div>" : "") + "</div>";
}
/** le texte d'un badge (celui des bulles du Classement et de la vitrine), ou comment l'avoir */
function htmlDetailBadge(qui, id, e) {
  const b = badgesChoix(qui).find(x => x.id === id);
  if (b) { const t = ((b.html || "").match(/data-bdg="([^"]*)"/) || [, ""])[1], on = badgesAffiches(qui, e).some(x => x.id === id);
    return '<div class="itd-l"><b>' + b.ico + " " + esc(b.nom) + ' <small>Badge</small></b><p>' + t + "</p>" +
      '<button class="btn ' + (on ? "ghost" : "acc") + '" type="button" data-ecu-bdg="' + esc(id) + '">' + (on ? "Retirer de ma ligne" : "📌 Afficher à côté de mon nom") + "</button></div>"; }
  const g = badgesAGagner(qui).find(x => x.id === id); if (!g) return "";
  return '<div class="itd-l"><span class="itd-k">🔒 Comment l\'obtenir</span><b>' + g.ico + " " + esc(g.nom) + ' <small>Badge</small></b><p>' + esc(g.t) + "</p></div>";
}
/* ---------- v20.84 (Théo) · la bulle d'explication (« ? », objet 🔒, badge) s'ouvre JUSTE SOUS l'objet touché, à l'aplomb, sans sortir de l'écran ; une seule à la fois ;
   elle se ferme en touchant ailleurs ou avec le bouton retour du téléphone ---------- */
function htmlBulleEta(qui, slot, e) {
  if (!ECU_Q || catDeCle(ECU_Q) !== slot) return "";   // 🏁🎮 v23.76 : la bulle d'une plaque Jeux dans 🎮 Plaque Jeux
  const id = ECU_Q.slice(slotDeCat(slot).length + 1), h = slot === "badges" ? htmlDetailBadge(qui, id, e) : htmlDetailItem(qui); if (!h) return "";
  return '<div class="it-d eta-bulle" id="it-d" role="note" aria-live="polite"><i class="eta-fl" aria-hidden="true"></i><button class="eta-bx" type="button" aria-label="Fermer l\'explication">✕</button>' + h + "</div>";
}
function placerBulle(v, sansDefiler) {
  const bu = v.querySelector(".eta-bulle"); if (!bu) return; const sec = bu.closest(".eta"), an = sec && sec.querySelector(".it-w.q-on, .bdg-c.q-on"); if (!an) { bu.remove(); return; }
  const sc = an.closest(".eta-l, .bdg-grille");
  if (sc && !sansDefiler) { const r = sc.getBoundingClientRect(), a = an.getBoundingClientRect(); if (a.left < r.left + 4) sc.scrollLeft -= r.left + 12 - a.left; else if (a.right > r.right - 4) sc.scrollLeft += a.right - r.right + 12; }
  if (!sansDefiler) { const t = an.getBoundingClientRect().top, mini = 130; if (t < mini) window.scrollBy(0, t - mini); }   // l'objet reste visible sous l'en-tête et le bandeau « Enregistrer »
  const S = sec.getBoundingClientRect(), A = an.getBoundingClientRect(), W = Math.min(330, S.width - 16), cx = A.left + A.width / 2 - S.left;
  if (sc) { const r = sc.getBoundingClientRect(); if (A.right < r.left + 10 || A.left > r.right - 10) { fermerBulleEta(); return; } }   // l'objet est parti hors de la rangée : la bulle se ferme
  const L = Math.max(8, Math.min(S.width - W - 8, cx - W / 2));
  bu.style.width = W + "px"; bu.style.left = L + "px"; bu.style.top = (A.bottom - S.top + 8) + "px"; bu.style.setProperty("--fl", Math.max(14, Math.min(W - 14, cx - L)) + "px");
  if (sc && !sc.dataset.bulle) { sc.dataset.bulle = "1"; let f = 0; sc.addEventListener("scroll", () => { if (f) return; f = requestAnimationFrame(() => { f = 0; if (sc.closest(".eta") && sc.closest(".eta").querySelector(".eta-bulle")) placerBulle(v, true); }); }, { passive: true }); }
  if (!sansDefiler) { const b = bu.getBoundingClientRect(), bas = innerHeight - 84; if (b.bottom > bas) window.scrollBy(0, Math.min(b.bottom - bas, Math.max(0, A.top - 70))); }
}
function fermerBulleEta() {
  const bu = document.querySelector("#v-trophees .eta-bulle"); if (!bu && !ECU_Q) return false;
  ECU_Q = null; document.querySelectorAll("#v-trophees .q-on").forEach(x => x.classList.remove("q-on")); if (bu) bu.remove(); return !!bu;
}
document.addEventListener("click", ev => { if (!ECU_Q || !ev.target.closest) return;
  if (ev.target.closest(".eta-bx")) { fermerBulleEta(); return; }
  if (ev.target.closest(".eta-bulle, [data-itq], .it.verrou, [data-ecu-bdgq], [data-ecu-bdg]")) return; fermerBulleEta(); });
let ECU_VOIR = null;
/** Garage d'un autre pilote : sa voiture et tout son équipement, en lecture seule */
function htmlGarage(qui) {
  const n = ECU_VOIR; if (!n || !D.personnes.some(p => p.nom === n)) return "";
  const eq = n === qui && ECU ? ECU.e : equipDe(n), ouverts = debloques(n);
  const total = totalObjets(), nb = ouverts.size - Object.keys(BASE_ECURIE).length;
  const ex = exclusifsDe(n);
  return '<div class="garage" id="garage"><div class="showroom">' + '<div class="sr-num" aria-hidden="true">' + eq.numero + '</div><div class="sr-h"><span class="sr-k">Écurie de ' + esc(n) + '</span><span class="sr-id">' + avatar(n, Object.assign({}, eq, { vignette: true })) + "<b>" + nomLivree(n, eq) + "</b></span>" +
    '<span class="sr-p"><span class="sr-barre"><i style="width:' + (total ? nb / total * 100 : 0).toFixed(0) + '%"></i></span>' + nb + " / " + total + " objets</span></div>" + '<div class="sr-3d" id="gar-3d">' + svgVoiture({ nom: n, e: eq, reflet: true, idle: true }) + "</div>" +
    btnVueEcu() + '<button class="sr-klaxon" type="button" id="garage-klaxon">📯 Son klaxon</button></div>' +
    '<div class="gar-eq">' + SLOTS.map(([s, lib]) => '<span><small>' + lib + "</small>" + esc(ITEMS[s][eq[s]]) + "</span>").join("") + "</div>" +
    (ex.length ? '<div class="gar-ex">' + ex.sort((a, b) => b.palier - a.palier).map(x => '<span title="' + esc(x.nom) + '">' + x.ico + " " + esc(x.nom) + "</span>").join("") + "</div>" : "") +
    '<button class="btn acc gar-fiche" type="button" data-gp-fiche="' + esc(n) + '">🏆 Vitrine de ' + esc(n) + " <small>" + (saisonJouee() ? "sa F1, ses trophées, ses chiffres" : "sa F1, ses chiffres") + "</small> ›</button>" +   // v20.71
    '<button class="lien" type="button" id="garage-fermer">Fermer</button></div>';
}
/* ---------- Théo, 26/11 · la vitrine d'un pilote (vue « fiche ») : en-tête, trophées, SA F1, puis « Ses chiffres » repliés ----------
   La F1 = celle de son écurie, telle qu'il l'a ENREGISTRÉE (equipDe : un objet pas encore gagné, de 2027 avant le 1/1 par exemple, retombe sur l'objet de série).
   Une seule voiture 3D à l'écran (V3D.fiche) : changer de pilote la remplace, quitter la vitrine l'arrête. Toujours en 3D à l'ouverture ;
   « ✏️ 2D » vaut pour la vitrine ouverte seulement (FICHE_2D, remis à zéro à la prochaine ouverture et au changement de pilote).
   Sans 3D sur l'appareil, ou en mode léger : le dessin 2D, sans bouton. */
let FICHE_2D = false;
function fiche3DPossible() { try { return !!(window.Piste && Piste.vitrine && Piste.qualite && Piste.qualite.niveau() !== "leger" && Piste.supporte()); } catch (e) { return false; } }
function arreterVoitureFiche() { try { if (V3D.fiche) V3D.fiche.stop(); } catch (e) { /* déjà arrêtée */ } V3D.fiche = null; }
/** l'en-tête : avatar, nom, numéro, plaque, badges épinglés (bulles au toucher, comme la vitrine) */
function enteteFiche(nom) {
  const eq = equipDe(nom), pla = plaqueDe(nom), plj = plaqueJeuxDe(nom), bd = badgesAffiches(nom).concat(badgesAffiches(nom, null, "jeux"));   // 🏅🎮 v23.78 : Bourse puis Jeux
  const unePl = (h, id, k) => '<div class="vt-plaque"><small class="vt-pl-k">' + k + "</small>" + h.replace('class="plaque', 'class="plaque grande').replace(/data-bdg="[^"]*"/, 'role="button" tabindex="0" data-bdg="' + esc(textePlaqueVitrine(nom, id, h)) + '"') + "</div>";   // 🏁🎮 v23.76 : les deux plaques, Bourse puis Jeux
  return '<div class="f-tete" style="--c:' + couleur(nom) + '">' + avatar(nom) + '<div class="f-tete-t"><b class="f-tete-n"><span' + attrLivree(nom) + ">" + esc(nom) + '</span><span class="f-tete-num">#' + eq.numero + "</span></b>" +
    (pla ? unePl(pla, eq.plaque, "🏁 Bourse") : "") + (plj ? unePl(plj, eq.plaquej, "🎮 Jeux") : "") +
    (bd.length ? '<div class="f-tete-b">' + bd.map(b => b.html).join("") + "</div>" : "") + "</div></div>" + (typeof htmlMaitreFiche === "function" ? htmlMaitreFiche(nom) + htmlBoutonMaVitrine(nom) : "");   // v22.07 · ⭐ la pièce maîtresse
}
/** la F1 du pilote : 2D tout de suite (dessin de l'Écurie), la 3D se monte ensuite par-dessus (monterVoitureFiche) */
function htmlVoitureFiche(nom) {
  if (!D.personnes.some(p => p.nom === nom)) return "";
  const brut = ((D.ecurie || {})[nom] || {}).equip, perso = ecurieOuverte() && !!brut && Object.keys(brut).length > 0, soi = nom === moiPilote(), td = fiche3DPossible();
  const eq = equipDe(nom), en3D = td && !FICHE_2D;
  return '<section class="f-voit" aria-label="' + esc((soi ? "Ta" : "Sa") + " F1") + '"><div class="vt-st"><b>🏎️ ' + (soi ? "Ta" : "Sa") + " F1</b><small>" + (perso ? (soi ? "ton écurie enregistrée" : "son écurie enregistrée") : "voiture de série") + (en3D ? " · fais-la tourner du doigt" : "") + "</small></div>" +
    '<div class="showroom f-voit-sr"><div class="sr-num" aria-hidden="true">' + eq.numero + '</div><div class="sr-3d" id="fiche-3d">' + svgVoiture({ nom, e: eq, reflet: true, idle: true }) + "</div>" +
    (td ? '<button class="sr-klaxon sr-vue" type="button" data-fiche-vue aria-label="' + (en3D ? "Voir la voiture en 2D" : "Voir la voiture en 3D") + '">' + (en3D ? "✏️ 2D" : "🧊 3D") + "</button>" : "") +
    (!perso ? '<span class="f-voit-serie">Pas encore personnalisée</span>' : "") + "</div>" +
    (ecurieOuverte() ? '<button class="lien f-voit-gar" type="button" data-fiche-garage="' + esc(nom) + '">' + (soi ? "Voir mon garage ›" : "Voir son garage ›") + "</button>" : "") + "</section>";
}
/** monte (ou remplace) LA voiture 3D de la vitrine ; rien si la vitrine est cachée, en 2D ou sans 3D */
function monterVoitureFiche(v, nom) {
  arreterVoitureFiche();
  const box = v && v.querySelector("#fiche-3d"); if (!box || v.hidden || FICHE_2D || !fiche3DPossible()) return;
  try { V3D.fiche = monter3D(box, nom, equipDe(nom), true); } catch (e) { V3D.fiche = null; /* le dessin 2D reste affiché */ }
}
function brancherVoitureFiche(v, nom) {
  const b = v.querySelector("[data-fiche-vue]"); if (b) b.addEventListener("click", () => { FICHE_2D = !FICHE_2D; if (FICHE_2D) arreterVoitureFiche(); rendreFiche(); });
  const g = v.querySelector("[data-fiche-garage]"); if (g) g.addEventListener("click", () => { const n = g.dataset.ficheGarage;
    ECU_VOIR = n === moiPilote() ? null : n; ECU_NOUV = null; jxChoisir("bourse"); ETAT.podium = "ecurie"; garder(); allerA("trophees");
    setTimeout(() => { const el = document.getElementById(ECU_VOIR ? "garage" : "sr-3d"); if (el) el.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }, 250); });
  monterVoitureFiche(v, nom);
}
/* ================= V16 · La route des 4 mondes : cartes de collection, badges, vitrine =================
   Mondes ORIGINAUX inspirés de nos univers préférés (aucun nom, personnage, logo ni visuel officiel).
   Chaque exclusif = une carte unique illustrée (texte d'ambiance + fragment d'histoire réservé à son détenteur) ;
   les défis et 12 nouveaux trophées = des badges que tout le monde peut gagner. Les règles et les points ne changent pas. */
const MONDES = [
  { id: "royaume", niv: 1, nom: "Le Royaume enchanté", ico: "🌲", c: "#2BB673", c2: "#0E4D2E", txt: "Armoires qui mènent ailleurs, écoles de sorciers, forêts qui murmurent : là où tout commence." },
  { id: "neon", niv: 2, nom: "La Ville néon", ico: "🌃", c: "#4C8DFF", c2: "#12204A", txt: "Pluie sans fin, enseignes qui grésillent, androïdes qui rêvent et gangs en casquette : la ville ne dort jamais." },
  { id: "sombres", niv: 3, nom: "Les Terres sombres", ico: "🕯️", c: "#E5484D", c2: "#3A0D12", txt: "Fêtes du solstice qui tournent mal, monde à l'envers, chasseurs de monstres : rien n'est ce qu'il paraît." },
  { id: "dieux", niv: 4, nom: "Les Dieux et l'Épice", ico: "🏜️", c: "#F2B33A", c2: "#4A2C05", txt: "Mers de dunes, titans derrière les murs, dieux qui jouent aux dés avec les mortels : la fin du voyage." }
];
const mondeDeNiv = n => MONDES[Math.max(0, Math.min(3, n - 1))];
/* Les cartes : une par exclusif (+ la couronne du premier millionnaire). motif = dessin original (voir MOTIFS) */
const CARTES_COLL = {
  premiersang: { t: "L'Épée du premier matin", m: "epee", a: "Forgée à l'aube, elle ne sort du fourreau qu'une fois : pour la toute première victoire.", s: "Sur la lame, une inscription minuscule : « Le premier pas est le seul qu'on n'oublie jamais. »" },
  cible: { t: "La Flèche de l'archer des bois", m: "cible", a: "Tirée depuis la plus haute branche, elle a devancé le vent lui-même.", s: "L'archer n'a jamais visé la cible. Il a visé le marché, et le marché a reculé." },
  decollage: { t: "La Plume des nuages", m: "plume", a: "Arrachée à un oiseau qui volait plus haut que les montagnes.", s: "Tiens-la contre le vent : elle indique toujours où le cours va monter. Ou presque." },
  fidele: { t: "La Clé de l'armoire", m: "cle", a: "Trois tours de clé, trois mois de fidélité : la porte s'ouvre sur l'hiver éternel.", s: "Derrière les manteaux, une lanterne brûle depuis cent ans. Elle attendait quelqu'un de patient." },
  vingt: { t: "Le Grimoire aux douze sceaux", m: "livre", a: "Douze sceaux, douze points : chaque page tournée en libère un nouveau.", s: "Le dernier sceau cache une formule : « Intérêts composés ». Les sorciers la croyaient interdite." },
  remontee: { t: "La Lanterne du raccourci", m: "lanterne", a: "Sa lumière révèle les passages secrets entre deux places du classement.", s: "Elle s'allume toute seule quand quelqu'un te dépasse. Pour que tu le dépasses à ton tour." },
  hattrick: { t: "Les Trois Néons", m: "neons", a: "Trois enseignes qui s'allument d'un coup, trois mois de suite au sommet.", s: "Dans le reflet des flaques, on lit un nom qui n'est pas le tien. Pas encore." },
  massue: { t: "Le Marteau à impulsion", m: "marteau", a: "Un seul coup, et l'indice recule de cinq rues.", s: "Fabriqué dans un atelier de la ville basse, par une inventrice qui ne dort jamais." },
  cinqetoiles: { t: "Le Ticket aux cinq hologrammes", m: "ticket", a: "Cinq hologrammes, cinq fois devant l'indice : l'entrée VIP du monde virtuel.", s: "Au dos, une énigme : « Trois clés, trois portes, un seul gagnant. »" },
  mur10: { t: "La Puce d'accès niveau 10", m: "puce", a: "Implantée derrière l'oreille, elle ouvre les dix premiers étages de la tour.", s: "Un androïde l'a perdue en se demandant s'il était vivant. Tu as trouvé sa réponse." },
  cinquante: { t: "La Tour des trente étages", m: "tour", a: "Trente points, trente étages : la vue d'en haut donne le vertige.", s: "Au dernier étage, une vieille photo : la ville avant la pluie. Personne ne se souvient du soleil." },
  inarretable: { t: "Le Cœur de l'androïde", m: "coeur", a: "Douze battements par an, un par versement : il ne s'est jamais arrêté.", s: "Son fabricant avait écrit dans le code : « La régularité est une forme de liberté. »" },
  fusee: { t: "La Fusée de détresse", m: "flamme", a: "Allumée dans la nuit la plus noire : +10 % en un mois, tout le monde l'a vue.", s: "Ceux qui l'ont aperçue du village du solstice jurent qu'elle a souri." },
  semestre: { t: "Le Masque de glace", m: "masque", a: "Six mois sans trembler : le masque ne fond pas, même devant les monstres.", s: "Retourne-le : à l'intérieur, une seule larme gelée. Il a eu peur, une fois." },
  phenix: { t: "La Plume de cendre", m: "ailes", a: "Tombé de dix pour cent, revenu plus haut qu'avant : seuls les phénix font ça.", s: "La cendre est encore tiède. Elle le restera tant que tu n'abandonnes pas." },
  grandchelem: { t: "Les Cinq Lames d'argent", m: "lames", a: "Cinq victoires dans la saison : une lame par monstre vaincu.", s: "La sixième lame manque. Le chasseur dit qu'il la gardait pour lui-même." },
  maillot: { t: "Le Soleil noir", m: "eclipse", a: "Six mois en tête : même les éclipses s'inclinent.", s: "Pendant l'éclipse, les ombres comptent les points. Elles t'ont compté en premier." },
  centurion: { t: "Le Cor des survivants", m: "cor", a: "Soixante points : un son qui rallie tous ceux qui ont tenu bon.", s: "On dit qu'au bout du monde à l'envers, quelqu'un répond toujours au cor." },
  champion: { t: "Le Trône de sable", m: "trone", a: "Une saison entière, et le désert te reconnaît pour souverain.", s: "Les grains du trône s'écoulent comme dans un sablier : une saison, pas plus. À défendre." },
  mur25: { t: "L'Œil du ver des dunes", m: "ver", a: "Vingt-cinq pour cent de cumul : la bête géante s'est levée pour te saluer.", s: "Il ne dort jamais vraiment. Il attend le prochain qui osera traverser la mer de sable." },
  marathon: { t: "Le Mur des titans", m: "mur", a: "Vingt-quatre mois de suite : un mur que rien ne fait tomber.", s: "Derrière le mur, des géants patients. Ils ont appris la patience en te regardant." },
  mur50: { t: "L'Éclair du roi des dieux", m: "eclair", a: "Cinquante pour cent : l'éclair qu'on ne lance qu'une fois par éternité.", s: "Le roi des dieux l'a perdu aux dés. Contre un mortel. Il n'en parle jamais." },
  doublechampion: { t: "La Hache du dieu-loup", m: "hache", a: "Deux saisons gagnées : la hache passe d'un dieu à un mortel, pour la première fois.", s: "Gravé sur le manche : « Celui qui gagne deux fois n'a plus rien à prouver. Sauf à lui-même. »" },
  /* 🏅 les 12 succès de plus (Théo, 11/12/2026) : petite histoire du premier (motifs existants) */
  voyant: { t: "La Boule de cristal", m: "eclipse", a: "Vainqueur, indice et pole : trois visions justes d'un seul regard.", s: "La boule ne montre jamais l'avenir deux fois de suite. Le Devin, lui, y arrive trois fois." },
  assidu: { t: "Le Jeu de cartes usé", m: "ticket", a: "Six mois, six cartes posées : jamais une fenêtre oubliée.", s: "Les coins sont cornés à force d'être joués. C'est comme ça qu'on reconnaît un vrai joueur." },
  feuvert: { t: "Le Feu vert", m: "lanterne", a: "Trois mois en positif : la route est dégagée.", s: "Le feu ne passe jamais au vert tout seul. Il attend celui qui avance." },
  bouclier: { t: "Le Bouclier de la tempête", m: "masque", a: "Le marché baisse, toi tu montes : le bouclier a tenu.", s: "On ne le remarque que les jours d'orage. C'est pour ça qu'on l'oublie." },
  poker: { t: "L'As caché", m: "ticket", a: "Une seule carte retournée, et la table change de maître.", s: "Personne ne l'a vu venir. C'est tout l'intérêt d'une carte face cachée." },
  tireur: { t: "La Lunette de précision", m: "cible", a: "Trois tirs, trois fois devant l'indice.", s: "Le secret du tireur : ne jamais regarder la cible plus d'un mois à l'avance." },
  souspluie: { t: "Le Parapluie d'or", m: "plume", a: "Quand tout le marché prend l'averse, toi tu gagnes le mois.", s: "Il ne pleut jamais pour tout le monde en même temps. Presque jamais." },
  reflet: { t: "Le Miroir de l'indice", m: "neons", a: "Au dixième près : ton portefeuille et l'indice, comme deux reflets.", s: "Si tu fais exactement comme l'indice, qui est le reflet de qui ?" },
  ascenseur: { t: "La Clé de l'ascenseur", m: "cle", a: "Du sous-sol au dernier étage en un seul mois.", s: "Le bouton du dernier étage est usé. Le tien est neuf." },
  sansfaute: { t: "Le Mur sans fissure", m: "mur", a: "Six mois en positif d'affilée : pas une brique ne bouge.", s: "Un mur se construit brique après brique. Il tombe en une seule." },
  photofinish: { t: "La Photo d'arrivée", m: "eclair", a: "Moins d'un dixième d'écart : il a fallu la photo pour départager.", s: "Sur le cliché, on voit ton nez devant. De très, très peu." },
  podiumperm: { t: "La Marche éternelle", m: "trone", a: "Douze mois, douze fois sur le podium : jamais descendu.", s: "La troisième marche est la plus dure à garder. Tu ne l'as jamais lâchée." },
  million: { t: "La Couronne d'épice", m: "couronne", a: "Un million : l'épice coule à flots, et toute la galaxie le sait.", s: "Le montant ne sera jamais dit. Seule la couronne parle." }
};
/* Dessins originaux (viewBox 0 0 100 100), tracés au trait doré */
const MOTIFS = {
  epee: '<path d="M50 10 L56 22 L54 66 L46 66 L44 22 Z"/><path d="M34 66 H66 V71 H34 Z"/><path d="M47 71 H53 V86 H47 Z"/><circle cx="50" cy="90" r="4"/>',
  cible: '<circle cx="50" cy="50" r="30" fill="none" stroke-width="5"/><circle cx="50" cy="50" r="17" fill="none" stroke-width="5"/><circle cx="50" cy="50" r="5"/><path d="M50 50 L86 16 M86 16 L76 16 M86 16 L86 26" fill="none" stroke-width="5"/>',
  plume: '<path d="M70 12 C40 22 28 50 30 82 L36 82 C44 60 58 42 76 30 C72 26 70 20 70 12 Z"/><path d="M33 82 L52 40" fill="none" stroke="#0006" stroke-width="2"/>',
  cle: '<circle cx="34" cy="34" r="16" fill="none" stroke-width="7"/><path d="M45 45 L82 82 M70 70 L78 62 M77 77 L85 69" fill="none" stroke-width="7"/>',
  livre: '<path d="M18 24 Q34 18 50 26 Q66 18 82 24 V80 Q66 74 50 82 Q34 74 18 80 Z"/><path d="M50 26 V82" stroke="#0007" stroke-width="2.5"/><circle cx="34" cy="50" r="6" fill="#0005"/><circle cx="66" cy="50" r="6" fill="#0005"/>',
  lanterne: '<path d="M38 22 H62 L66 30 H34 Z"/><path d="M36 32 H64 V72 H36 Z" fill-opacity=".85"/><circle cx="50" cy="52" r="9" fill="#fff8"/><path d="M42 74 H58 V80 H42 Z"/><path d="M44 22 Q50 10 56 22" fill="none" stroke-width="4"/>',
  neons: '<rect x="20" y="20" width="12" height="60" rx="6"/><rect x="44" y="12" width="12" height="76" rx="6"/><rect x="68" y="20" width="12" height="60" rx="6"/>',
  marteau: '<rect x="24" y="18" width="52" height="24" rx="5"/><rect x="45" y="42" width="10" height="44" rx="4"/><path d="M28 30 H72" stroke="#0006" stroke-width="3"/>',
  ticket: '<path d="M14 30 H86 V44 Q80 50 86 56 V70 H14 V56 Q20 50 14 44 Z"/><path d="M30 50 l3 -7 3 7 -6 -4 h6 z M44 50 l3 -7 3 7 -6 -4 h6 z M58 50 l3 -7 3 7 -6 -4 h6 z" fill="#0007"/>',
  puce: '<rect x="28" y="28" width="44" height="44" rx="6"/><path d="M36 20 V28 M50 20 V28 M64 20 V28 M36 72 V80 M50 72 V80 M64 72 V80 M20 36 H28 M20 50 H28 M20 64 H28 M72 36 H80 M72 50 H80 M72 64 H80" stroke-width="4" fill="none"/><text x="50" y="57" text-anchor="middle" font-size="18" font-weight="800" fill="#0008">10</text>',
  tour: '<path d="M38 88 V30 L50 12 L62 30 V88 Z"/><path d="M20 88 V52 H34 V88 Z M66 88 V44 H80 V88 Z" fill-opacity=".7"/><path d="M44 36 H56 M44 46 H56 M44 56 H56 M44 66 H56 M44 76 H56" stroke="#0007" stroke-width="3"/>',
  coeur: '<path d="M50 84 C20 62 14 44 24 30 C34 18 46 24 50 34 C54 24 66 18 76 30 C86 44 80 62 50 84 Z"/><path d="M30 50 H42 L46 40 L52 60 L56 50 H70" fill="none" stroke="#0008" stroke-width="3.5"/>',
  flamme: '<path d="M50 10 C64 30 76 40 72 62 C68 80 56 88 50 88 C40 88 28 80 28 62 C28 50 36 42 40 32 C44 42 48 44 50 46 C52 34 50 22 50 10 Z"/><path d="M50 88 C44 88 40 82 42 72 C44 64 50 62 50 54 C56 64 58 70 56 78 C55 84 52 88 50 88 Z" fill="#fff8"/>',
  masque: '<path d="M16 34 Q50 20 84 34 Q84 66 62 78 Q50 72 38 78 Q16 66 16 34 Z"/><ellipse cx="36" cy="46" rx="9" ry="6" fill="#0009"/><ellipse cx="64" cy="46" rx="9" ry="6" fill="#0009"/><path d="M60 54 L58 64" stroke="#fff9" stroke-width="2.5"/>',
  ailes: '<path d="M50 40 C38 20 18 18 8 26 C18 30 22 36 24 44 C14 46 10 52 10 58 C22 54 32 56 40 62 Z"/><path d="M50 40 C62 20 82 18 92 26 C82 30 78 36 76 44 C86 46 90 52 90 58 C78 54 68 56 60 62 Z"/><path d="M50 36 C56 50 56 66 50 86 C44 66 44 50 50 36 Z"/>',
  lames: '<path d="M50 8 L54 60 H46 Z"/><path d="M30 14 L40 62 L33 64 Z"/><path d="M70 14 L60 62 L67 64 Z"/><path d="M14 26 L30 66 L24 69 Z"/><path d="M86 26 L70 66 L76 69 Z"/><path d="M26 70 H74 V78 H26 Z"/>',
  eclipse: '<circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="22" fill="#000c"/><path d="M50 10 V18 M50 82 V90 M10 50 H18 M82 50 H90 M22 22 L28 28 M72 72 L78 78 M78 22 L72 28 M22 78 L28 72" stroke-width="4"/>',
  cor: '<path d="M16 66 C30 66 58 56 74 30 L86 36 C74 66 44 82 18 80 Z"/><path d="M74 30 L86 36 L90 24 L80 20 Z"/><path d="M30 70 L32 78 M44 66 L47 75" stroke="#0007" stroke-width="3"/>',
  trone: '<path d="M30 18 H70 V56 H30 Z"/><path d="M22 50 H78 V62 H22 Z"/><path d="M28 62 V86 H36 V62 Z M64 62 V86 H72 V62 Z"/><path d="M38 26 H62 M38 36 H62 M38 46 H62" stroke="#0007" stroke-width="2.5"/><path d="M30 18 L36 8 L44 18 L50 6 L56 18 L64 8 L70 18 Z"/>',
  ver: '<circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="20" fill="#000c"/><path d="M50 30 L53 38 L50 36 L47 38 Z M70 50 L62 53 L64 50 L62 47 Z M50 70 L47 62 L50 64 L53 62 Z M30 50 L38 47 L36 50 L38 53 Z M64 36 L58 42 M36 36 L42 42 M36 64 L42 58 M64 64 L58 58" fill="#fff9" stroke="#fff9" stroke-width="2"/>',
  mur: '<path d="M10 30 H90 V84 H10 Z"/><path d="M10 48 H90 M10 66 H90 M30 30 V48 M60 30 V48 M45 48 V66 M75 48 V66 M25 66 V84 M58 66 V84" stroke="#0007" stroke-width="2.5"/><path d="M10 30 V22 H20 V30 M30 30 V22 H40 V30 M50 30 V22 H60 V30 M70 30 V22 H80 V30"/>',
  eclair: '<path d="M58 6 L24 54 H46 L36 94 L78 40 H54 L66 6 Z"/>',
  hache: '<rect x="46" y="14" width="8" height="76" rx="3"/><path d="M54 18 C80 18 88 36 86 52 C76 46 66 44 54 46 Z"/><path d="M46 18 C24 22 16 34 18 46 C26 42 36 42 46 44 Z" fill-opacity=".8"/>',
  couronne: '<path d="M14 72 L20 30 L36 50 L50 22 L64 50 L80 30 L86 72 Z"/><rect x="14" y="74" width="72" height="10" rx="3"/><circle cx="50" cy="20" r="5"/><circle cx="20" cy="28" r="4"/><circle cx="80" cy="28" r="4"/>'
};
/* Décor de fond de chaque monde (silhouettes) */
const DECORS = {
  royaume: '<path d="M0 100 V70 L10 56 L18 70 L26 50 L36 72 L44 58 L54 74 L64 52 L74 70 L84 56 L100 72 V100 Z" fill="#0004"/><circle cx="78" cy="22" r="7" fill="#fff3"/>',
  neon: '<path d="M0 100 V62 H12 V48 H22 V66 H30 V38 H42 V60 H52 V44 H62 V70 H72 V34 H82 V58 H92 V50 H100 V100 Z" fill="#0005"/><path d="M8 20 V34 M20 16 V30 M90 18 V32" stroke="#fff3" stroke-width="1"/>',
  sombres: '<path d="M0 100 V74 Q20 66 34 76 Q48 64 62 74 Q80 62 100 72 V100 Z" fill="#0005"/><path d="M14 74 V54 M14 58 L8 52 M14 62 L20 56 M86 72 V50 M86 56 L80 50 M86 60 L92 54" stroke="#0006" stroke-width="2"/><circle cx="24" cy="22" r="8" fill="#ffffff22"/>',
  dieux: '<path d="M0 100 V76 Q24 64 48 76 Q70 86 100 70 V100 Z" fill="#0004"/><path d="M0 100 V86 Q30 76 60 88 Q80 94 100 84 V100 Z" fill="#0005"/><circle cx="72" cy="26" r="11" fill="#fff4"/>'
};
/* 🗺️ Les 12 MONDES (Trophées v2, Théo 25/11) : un trophée par univers = le mini-jeu du mois (moteur : js/9-minijeux.js, construit à part).
   Tout le monde peut l'avoir ; le meilleur du mois a la feuille d'or (sans objet en plus). gain = objets d'écurie de l'univers (carte de référence du 25/11).
   Aucune règle de grand jeu ici (dépôt public) : l'état de chaque monde ne se lit que par etatMondeMiniJeu(). */
const TROPHEES_MONDES = [
  { id: "m-silverstone", univers: "silverstone", mois: 1, gain: [["livree", "ver"], ["circuit", "desert"]] },
  { id: "m-djeddah", univers: "djeddah", mois: 2, gain: [["casque", "eclair"], ["trainee", "etincelles"], ["finition", "ailee"]] },
  { id: "m-melbourne", univers: "melbourne", mois: 3, gain: [["livree", "carte"], ["fond", "chat"]] },
  { id: "m-suzuka", univers: "suzuka", mois: 4, gain: [["casque", "anneau"], ["finition", "elfique"], ["klaxon", "feu"]] },
  { id: "m-miami", univers: "miami", mois: 5, gain: [["fond", "pandora"], ["finition", "biolum"]] },
  { id: "m-montreal", univers: "montreal", mois: 6, gain: [["casque", "rebelle"], ["trainee", "sabre"]] },
  { id: "m-bahrein", univers: "bahrein", mois: 7, gain: [["casque", "toque"], ["plaque", "ratatouille"], ["circuit", "monaco"]] },
  { id: "m-spa", univers: "spa", mois: 8, gain: [["fond", "ampoules"], ["livree", "neon"], ["circuit", "neon"]] },
  { id: "m-lasvegas", univers: "lasvegas", mois: 9, gain: [["casque", "hoplite"], ["plaque", "cheval"], ["plaque", "bouclier"]] },
  { id: "m-singapour", univers: "singapour", mois: 10, gain: [["livree", "chocolat"], ["klaxon", "ouvriers"]] },
  { id: "m-interlagos", univers: "interlagos", mois: 11, gain: [["casque", "eclaireur"], ["trainee", "cables"]] },
  { id: "m-monza", univers: "monza", mois: 12, gain: [["casque", "fracture"], ["trainee", "glitch"], ["fond", "portails"]] }
];
/** Nom court du monde (« Mer de dunes », « Petit Chef »…) et son drapeau */
function nomMonde(t) { const u = univers(t.univers); return u ? u.nom : t.univers; }
function icoMonde(t) { const u = univers(t.univers); return u ? u.drap : "🗺️"; }
/** ÉTAT D'UN MONDE, lu par UNE seule fonction d'adaptation : le pont vers le moteur des mini-jeux (js/9-minijeux.js, etatMiniJeu).
 *  etatMiniJeu(univers, nom) renvoie (ou null tant que rien n'est chargé) :
 *    { gagne: bool (l'OBJECTIF COMMUN est réussi : CE pilote a le trophée du monde et ses objets d'univers),
 *      pourTous: [noms] (les pilotes qui ont le trophée du monde : tout le groupe quand l'objectif commun est réussi),
 *      meilleur: { nom, txt } | null (le ou les meilleurs du mois : titre + objet exclusif doré ; jamais un montant),
 *      progression: { p, c, txt } | null (l'objectif commun : p sur c, texte court),
 *      etat: "a-venir" | "en-cours" | "fini", trophee: { ico, nom } | null, titre, objet: [emplacement, id] | null }
 *  Ici on ajoute aVenir (mini-jeu pas encore dévoilé) et meilleurs (la liste des noms). Rien n'est inventé : sans moteur, personne n'a rien. */
function etatMondeMiniJeu(univers, nom) {
  const vide = { aVenir: true, etat: "a-venir", gagne: false, pourTous: [], meilleur: null, meilleurs: [], progression: null, trophee: null, titre: null, objet: null };
  if (typeof etatMiniJeu !== "function") return vide;
  try {
    const e = etatMiniJeu(univers, nom); if (!e) return vide;
    const best = e.meilleur && e.meilleur.nom ? e.meilleur : null, etat = e.etat || "en-cours";
    return { aVenir: etat === "a-venir", etat, gagne: !!e.gagne, pourTous: Array.isArray(e.pourTous) ? e.pourTous.slice() : [], meilleur: best,
      meilleurs: best ? (Array.isArray(e.meilleurs) && e.meilleurs.length ? e.meilleurs.slice() : best.nom.split(" et ")) : [],
      progression: e.progression || null, trophee: e.trophee || null, titre: e.titre || null, objet: Array.isArray(e.objet) ? e.objet : null };
  } catch (er) { return vide; }
}
let MEMO_TM = { d: null, rev: null, v: null };
/** { id: { nom: { ok, p, c, txt, aVenir, meilleur, pourTous } } } pour tous les pilotes (lu par l'Écurie, la fiche et les cases).
 *  Le moteur des mini-jeux peut changer window.MINIJEUX_REV pour forcer un nouveau calcul. */
function etatTropheesMondes() {
  const rev = window.MINIJEUX_REV || 0;
  if (MEMO_TM.d === D && MEMO_TM.rev === rev && MEMO_TM.v) return MEMO_TM.v;
  const noms = D.personnes.map(p => p.nom), out = {};
  TROPHEES_MONDES.forEach(t => { out[t.id] = {}; noms.forEach(n => {
    const e = saisonJouee() ? etatMondeMiniJeu(t.univers, n) : etatMondeMiniJeu("", ""), pr = e.progression;
    out[t.id][n] = { ok: !!e.gagne, p: pr && pr.c ? pr.p : 0, c: pr && pr.c ? pr.c : 1, txt: pr ? pr.txt || "" : "", aVenir: e.aVenir || !saisonJouee(), etat: e.etat, meilleur: e.meilleur, meilleurs: e.meilleurs, pourTous: e.pourTous, trophee: e.trophee, titre: e.titre, objet: e.objet }; }); });
  MEMO_TM = { d: D, rev, v: out };
  return out;
}
let MEMO_GANT = { d: null, m: {} };
/** Le Gant de chaque pilote pour la saison y : { nom: { p: [mois où chaque pierre s'est allumée, 0 sinon], n } } */
function etatGant(y) {
  if (!y || !D) return {};
  const cle = y + (apercuSaison() ? "a" : "");
  if (MEMO_GANT.d !== D) MEMO_GANT = { d: D, m: {} };
  if (MEMO_GANT.m[cle]) return MEMO_GANT.m[cle];
  const c = championnat(y), out = {}, R = {};
  D.personnes.forEach(p => { out[p.nom] = { p: [0, 0, 0, 0, 0, 0], n: 0 }; R[p.nom] = { bat: 0, run: 0, dernier: false }; });
  let avant = null;
  if (!c.chauffe) c.mois.forEach(m => {
    const leads = avant ? Object.keys(avant).filter(n => avant[n] === 1) : [];   // leader(s) du championnat au départ du mois (la grille), ex æquo compris
    m.l.forEach(x => {
      const o = out[x.nom], r = R[x.nom]; if (!o) return;
      const allume = i => { if (!o.p[i]) { o.p[i] = m.k; o.n++; } };
      if (x.rg === 1) allume(0);
      if (m.iR !== null && x.r > m.iR) { r.bat++; if (r.bat >= 3) allume(1); }
      if (x.carte && x.carte.gain > 0 || x.carteB && x.carteB.gain > 0) allume(2);
      if (x.carte && x.carte.id === "pari" && x.carte.gain > 0 && leads.includes(x.carte.cible)) allume(3);
      r.run = x.dernier ? 0 : r.run + 1; if (r.run >= 3) allume(4);
      if (x.rg === 1 && r.dernier) allume(5);
      if (x.dernier) r.dernier = true;
    });
    Object.keys(R).forEach(n => { if (!m.l.some(x => x.nom === n)) R[n].run = 0; });   // absent : la série repart de zéro (comme la règle de la série)
    avant = m.places;
  });
  MEMO_GANT.m[cle] = out;
  return out;
}
/** 🧤 Le Gant GARDÉ À VIE (Théo, 15/12/2026) : les pierres allumées restent allumées d'une saison à l'autre, pour toujours.
 *  { nom: { p: [1er mois où chaque pierre s'est allumée, toutes saisons jouées confondues, 0 sinon], n, fini: mois de la 6e pierre (0 sinon), premier: le 1er à l'avoir fini } }
 *  Rien pendant le tour de chauffe (décembre 2026) : etatGant le renvoie vide. Seul le Gant est à vie ; les succès restent par saison. */
function etatGantVie() {
  if (!D) return {};
  const ys = anneesSaison(), cle = "vie" + ys.join(",") + (apercuSaison() ? "a" : "");   // le contrôle .f === etatGant suffit (tests qui remplacent etatGant)
  if (MEMO_GANT.d !== D) MEMO_GANT = { d: D, m: {} };
  if (MEMO_GANT.m[cle] && MEMO_GANT.m[cle].f === etatGant) return MEMO_GANT.m[cle].v;
  const out = {};
  D.personnes.forEach(p => { out[p.nom] = { p: [0, 0, 0, 0, 0, 0], n: 0, fini: 0, premier: false }; });
  ys.forEach(y => { const G = etatGant(y) || {};
    Object.keys(G).forEach(n => { const o = out[n], g = G[n]; if (!o || !g || !g.p) return;
      g.p.forEach((k, i) => { if (k && (!o.p[i] || k < o.p[i])) o.p[i] = k; }); }); });
  let min = 0;
  Object.keys(out).forEach(n => { const o = out[n]; o.n = o.p.filter(Boolean).length; o.fini = o.n === 6 ? Math.max(...o.p) : 0; if (o.fini && (!min || o.fini < min)) min = o.fini; });
  if (min) Object.keys(out).forEach(n => { out[n].premier = out[n].fini === min; });   // le 1er à finir (ex æquo : le même mois)
  MEMO_GANT.m[cle] = { f: etatGant, v: out };
  return out;
}
function gantDe(nom) { return etatGantVie()[nom] || { p: [0, 0, 0, 0, 0, 0], n: 0, fini: 0, premier: false }; }
/* ⚔️ Les titres : 3 badges qu'on se vole, recalculés à chaque mois joué, aucun point (v20.45, Théo : rien qui ressemble au 👑 du Premier millionnaire).
   c = couleur du titre (jamais l'or du millionnaire) ; embleme() = son dessin à nous (fanion, flamme, fusée). Tous les 3 côté Bourse (Théo, 12/12/2026 : le 🗝️ Flair des fouilles devient 🚀 la Fusée). */
const TITRES = [
  { id: "drapeau", ico: "🚩", c: "#E5484D", nom: "Le Drapeau de tête", court: "en tête du championnat", def: "Au pilote en tête du championnat. À égalité : celui qui le tient le garde, sinon le mieux classé au championnat." },
  { id: "flamme", ico: "🔥", c: "#FF7A1A", nom: "La Flamme", court: "la plus longue série sans finir dernier", def: "À la plus longue série en cours de mois sans finir dernier. À égalité : celui qui la tient la garde, sinon le mieux classé." },
  { id: "fusee", ico: "🚀", c: "#9B6BFF", nom: "La Fusée", court: "le meilleur mois de l'année", def: "Le meilleur mois de l'année en %. Un record qui se vole ; à égalité, celui qui la tient la garde." }   // Théo, 12/12/2026 : remplace le 🗝️ Flair (les fouilles comptent déjà aux jeux)
];
/** L'emblème d'un titre, dessiné par nous (même rendu sur tous les téléphones) */
function emblemeTitre(id) {
  const svg = b => '<svg class="titre-svg" viewBox="0 0 40 40" aria-hidden="true">' + b + "</svg>";
  if (id === "drapeau") return svg('<path d="M10 5V36" stroke="#9AA3AE" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="5" r="2.4" fill="#C9D0D8"/>' +
    '<path class="ti-flotte" d="M11.5 7C17 4.5 22 9.5 28 7S34 6 35 7V21C33 20 31 20 28 21S17 18.5 11.5 21Z" fill="#E5484D" stroke="#8E1B22" stroke-width="1"/>' +
    '<path d="M11.5 7C17 4.5 22 9.5 28 7S34 6 35 7V12C33 11 31 11 28 12S17 9.5 11.5 12Z" fill="#fff" opacity=".18"/><path d="M19 10.5L20.6 13.6 24 14 21.5 16.3 22.2 19.6 19 18 15.8 19.6 16.5 16.3 14 14 17.4 13.6Z" fill="#fff"/>');
  if (id === "flamme") return svg('<path class="ti-flamme" d="M20 36C11 36 7 30 8 23 9 17 14 14 14 8 18 11 19 15 18 19 21 17 23 12 22 5 30 10 33 19 32 25 31 31 27 36 20 36Z" fill="#FF5A1F" stroke="#9A2A06" stroke-width="1"/>' +
    '<path d="M20 35C15 35 13 31 14 27 15 24 18 22 18 19 21 21 22 24 21.5 27 23 26 24 24 24 22 27 25 27 29 26 31 25 34 22.5 35 20 35Z" fill="#FFC23D"/><path d="M20 34C18 34 17 32 17.6 30 18.2 28.6 19.6 27.8 20 26.6 21.6 28 22.6 30 22 32 21.6 33.4 20.8 34 20 34Z" fill="#FFF6D6"/>');
  // 🚀 la Fusée : une fusée qui décolle (Théo, 12/12/2026)
  return svg('<path d="M14 31C12 33 9 34 6 34 6 31 7 28 9 26" fill="#FF8A1A" stroke="#9A2A06" stroke-width="1"/><path d="M13 29C12 30.6 10.6 31.4 9 31.6 9.2 30 10 28.6 11 27.4" fill="#FFE38A"/>' +
    '<path d="M11 21 6 20 10 14 16 15Z M19 29 20 34 26 30 25 24Z" fill="#7B4DFF" stroke="#3A1F7A" stroke-width="1"/>' +
    '<path d="M11.5 28.5 C10 22 16 10 33 7 30 24 18 30 11.5 28.5Z" fill="#EDE8FF" stroke="#3A1F7A" stroke-width="1.2"/>' +
    '<circle cx="23" cy="17" r="3.4" fill="#9B6BFF" stroke="#3A1F7A" stroke-width="1"/><circle cx="22" cy="16" r="1" fill="#fff" opacity=".8"/><path d="M28 8.2C30 8 31.6 7.6 33 7 32.4 8.6 32 10.2 31.8 12" fill="#9B6BFF"/>');
}
let MEMO_TITRES = { d: null, m: {}, h: {} };
/** Qui détient chaque titre (saison y) : { drapeau|flamme|fusee: { nom, depuis (mois), val, txt } | null } */
function etatTitres(y) {
  if (!y || !D) return {};
  const cle = y + (apercuSaison() ? "a" : "");
  if (MEMO_TITRES.d !== D) MEMO_TITRES = { d: D, m: {}, h: {} };
  let base = MEMO_TITRES.m[cle];
  if (!base) {
    const c = championnat(y); let co = null, fl = null, fu = null; const run = {}, hist = [];
    if (!c.chauffe) c.mois.forEach(m => {
      // le Drapeau de tête : 1re place du championnat après ce mois (classement final, bonus compris, pour le dernier mois d'une saison complète)
      const der = m === c.mois[c.mois.length - 1] && c.complete, leads = der ? [c.classement[0]] : Object.keys(m.places).filter(n => m.places[n] === 1);
      // v20.44 (arbitre) : à égalité parfaite, le détenteur garde le Drapeau ; sans détenteur parmi les ex æquo, personne ne la prend
      // v20.84 (Théo, 26/11) : à égalité de points, celui qui le tient le garde ; sinon le 1er du classement officiel (même départage que le championnat)
      const ptsMax = Math.max(...Object.values(m.cumul)), egaux = Object.keys(m.cumul).filter(n => m.cumul[n] === ptsMax);
      // A2 (arbitre, 17/12/2026) : au dernier mois aussi, le détenteur à égalité PARFAITE avec le 1er (points, victoires, perf cumulée) le garde (l'ordre de la liste ne décide jamais)
      const tD = der && co && c.tot[co.nom], t1 = der && c.tot[c.classement[0]], parfait = !!(tD && t1 && tD.pts === t1.pts && tD.v === t1.v && tD.cum === t1.cum);
      if (co && (leads.includes(co.nom) || (!der && egaux.includes(co.nom)) || parfait)) { /* il le garde */ } else co = leads.length ? { nom: leads[0], depuis: m.k } : null; if (co) co.val = m.cumul[co.nom];
      // 🚀 la Fusée (Théo, 12/12/2026) : le meilleur mois de l'année en %, un record qui se vole ; à égalité le détenteur la garde
      // (deux pilotes à égalité le même mois, sans détenteur devant : le mieux classé du mois)
      const rs = m.l.filter(x => typeof x.r === "number" && isFinite(x.r));
      if (rs.length) { const best = Math.max(...rs.map(x => x.r));
        if (!fu || best > fu.val + 1e-12) { const x = rs.filter(z => z.r >= best - 1e-12).sort((a, b) => (a.rg || 99) - (b.rg || 99) || a.nom.localeCompare(b.nom))[0];
          fu = { nom: x.nom, depuis: m.k, val: x.r }; } }
      // la Flamme : série en cours de mois sans finir dernier (absent = série remise à zéro)
      D.personnes.forEach(p => { const x = m.l.find(z => z.nom === p.nom); run[p.nom] = x ? (x.dernier ? 0 : (run[p.nom] || 0) + 1) : 0; });
      const mx = Math.max(0, ...Object.values(run));
      if (!mx) fl = null;
      else { const cands = Object.keys(run).filter(n => run[n] === mx);
        if (fl && cands.includes(fl.nom)) fl.val = mx;   // à égalité, le détenteur la garde
        else { const tri = cands.sort((a, b) => (m.places[a] || 99) - (m.places[b] || 99) || a.localeCompare(b));   // séries égales : le mieux classé au général (places uniques : jamais de trou)
          fl = { nom: tri[0], depuis: m.k, val: mx }; } }
      // ⚔️ 15/12/2026 · qui tient chaque titre après ce mois (pour l'annonce « Les titres ont bougé ! » du 1er) : une copie, aucune règle changée
      const cp = t => t ? { nom: t.nom, depuis: t.depuis, val: t.val } : null;
      hist.push({ k: m.k, drapeau: cp(co), flamme: cp(fl), fusee: cp(fu) });
    });
    MEMO_TITRES.h[cle] = hist;
    base = MEMO_TITRES.m[cle] = {
      drapeau: co ? Object.assign(co, { txt: co.val + " points" }) : null,
      flamme: fl ? Object.assign(fl, { txt: fl.val + " mois sans finir dernier" }) : null,
      fusee: fu ? Object.assign(fu, { txt: pct(fu.val) + " en " + moisLong(fu.depuis) }) : null
    };
  }
  return Object.assign({}, base);
}
/* ---------- ⚔️ « LES TITRES ONT BOUGÉ ! » (Théo, 15/12/2026 ; remplace l'annonce « Fusée volée ! » du 12/12) : dans la file du 1er (js/26-file-du-1er.js) ----------
   Après la course du dernier mois joué (rideau levé), une seule annonce pour les 3 titres (🚩 Drapeau, 🔥 Flamme, 🚀 Fusée) :
   - au moins un titre a changé de main → une fenêtre : chaque titre volé mis en avant (« 🚩 Kévin prend le Drapeau à Théo »), les autres en une ligne sobre (« 🔥 Théo garde son titre ») ;
   - aucun n'a bougé → pas de fenêtre : une petite bannière discrète en haut de la page (« Personne n'a perdu son titre ce mois-ci »), fermée d'un toucher.
   Mêmes calculs qu'etatTitres (aucune règle changée). Que des % et des points (jamais un montant). Rien avant la saison 2027 (ni pendant le tour de chauffe) ;
   une fois par mois et par appareil (versus.titresVu, partagé entre les appareils par la mémoire 🧠) ; plus annoncé 45 jours après la fin du mois.
   L'admin la voit en avance : 👁️ Aperçus › ⚔️ (1 vol, 3 vols, bannière, à tour de rôle ; rien n'est noté). Test : outils-tests/tannonce-titres.js */
const TITRES_VU = "versus.titresVu", FUSEE_JOURS = 45;
/** les vols de la Fusée de la saison y (même calcul qu'etatTitres : un record qui se vole, à égalité le détenteur la garde ; le détenteur qui bat son propre record ne « vole » rien) :
 *  [{ y, k (mois du vol), nom (qui la prend), r (son %), de (à qui), deR (l'ancien record en %), deK (son mois) }] */
function volsFusee(y) {
  try {
    if (!y || !D) return [];
    const c = championnat(y); if (c.chauffe) return [];
    let fu = null; const L = [];
    c.mois.forEach(m => { const rs = m.l.filter(x => typeof x.r === "number" && isFinite(x.r)); if (!rs.length) return;
      const best = Math.max(...rs.map(x => x.r)); if (fu && !(best > fu.val + 1e-12)) return;
      const x = rs.filter(z => z.r >= best - 1e-12).sort((a, b) => (a.rg || 99) - (b.rg || 99) || a.nom.localeCompare(b.nom))[0];
      if (fu && fu.nom !== x.nom) L.push({ y, k: m.k, nom: x.nom, r: x.r, de: fu.nom, deR: fu.val, deK: fu.depuis });
      fu = { nom: x.nom, depuis: m.k, val: x.r }; });
    return L;
  } catch (e) { return []; }
}
/** les 3 titres avant / après le mois k de la saison y : { y, k, l: [{ id, avant: {nom,…}|null, apres: {nom, depuis, val}|null, bouge }], bouge: nombre de titres changés de main } ; null si k n'est pas joué */
function changementsTitres(y, k) {
  try {
    etatTitres(y); const h = MEMO_TITRES.h[y + (apercuSaison() ? "a" : "")] || [], i = h.findIndex(x => x.k === k); if (i < 0) return null;
    const av = h[i - 1] || {}, ap = h[i];
    const l = TITRES.map(T => { const a = av[T.id] || null, b = ap[T.id] || null; return { id: T.id, avant: a, apres: b, bouge: (a ? a.nom : "") !== (b ? b.nom : "") }; });
    return { y, k, l, bouge: l.filter(x => x.bouge).length };
  } catch (e) { return null; }
}
/** l'annonce à montrer sur cet appareil : les titres après le DERNIER mois joué, pas encore vus, course regardée, récente ; sinon null */
function titresAVoir() {
  try {
    if (!D || simulation() || apercuSaison() || aujNum() < 20270101) return null;
    const a = Math.floor(aujNum() / 10000), vu = stock.get(TITRES_VU) || "";
    for (const y of [a, a - 1]) {
      if (y < TITRES_AN) continue;
      const c = championnat(y); if (c.chauffe || !c.mois.length) continue;
      const der = c.mois[c.mois.length - 1].k; if (vu.split(",").includes(y + "-" + der)) continue;   // 17/12/2026 : l'année en cours ET la précédente (sinon la fenêtre revenait chaque lancement de janvier à mi-février, dès 2028)
      { const rd = typeof moisSousRideau === "function" ? moisSousRideau() : 0; if (rd && rd <= der) return null; }   // 🏁 le mois pas encore regardé en course : rien n'est dévoilé (l'annonce partira à l'ouverture suivante)
      const fin = new Date(Math.floor(der / 100), der % 100, 1).getTime(), auj = new Date(Math.floor(aujNum() / 10000), Math.floor(aujNum() / 100) % 100 - 1, aujNum() % 100).getTime();
      if ((auj - fin) / 864e5 > FUSEE_JOURS) continue;
      const t = changementsTitres(y, der); if (t && t.l.some(x => x.apres)) return t;
    }
  } catch (e) { /* jamais bloquant */ }
  return null;
}
/** une liste de prénoms « A, B et C » */
function listeNoms(l) { return l.length < 2 ? (l[0] || "") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
/** l'annonce (vraie, ou aperçu admin : o.apercu, rien n'est noté) : la fenêtre si un titre a bougé, sinon la bannière ; renvoie la fenêtre, ou true (bannière : elle ne bloque pas la file) */
function ouvrirTitres(t, o) {
  o = o || {};
  if (!o.apercu) { const v = t.y + "-" + t.k, l = (stock.get(TITRES_VU) || "").split(",").filter(x => x && x !== v); l.push(v); stock.set(TITRES_VU, l.slice(-4).join(",")); }   // les 4 dernières annonces vues
  document.querySelectorAll(".titres-an, .titres-bd").forEach(x => x.remove());
  const moi = (typeof moiVrai === "function" && moiVrai()) || "", art = { drapeau: "le Drapeau", flamme: "la Flamme", fusee: "la Fusée" }, ap = o.apercu ? '<small class="leg-ap">👁️ Aperçu admin · exemple inventé, rien n\'est noté</small>' : "";
  const T = id => TITRES.find(x => x.id === id);
  if (!t.bouge) {   // 🤫 rien n'a bougé : une petite bannière, pas de fenêtre
    const tenus = t.l.filter(x => x.apres), noms = [...new Set(tenus.map(x => x.apres.nom))];
    const garde = noms.length === 1 ? (noms[0] === moi ? "Tu gardes " + (tenus.length > 1 ? "tes " + tenus.length + " titres" : "ton titre") : esc(noms[0]) + " garde " + (tenus.length > 1 ? "ses " + tenus.length + " titres" : "son titre"))
      : esc(listeNoms(noms.includes(moi) ? noms.filter(n => n !== moi).concat("toi") : noms)) + (noms.includes(moi) ? " gardez vos titres" : " gardent leur titre");   // arbitre 15/12 : « Kévin et toi gardez vos titres » (toi en dernier)
    const bd = document.createElement("div"); bd.className = "titres-bd"; bd.setAttribute("role", "status"); bd.setAttribute("aria-label", "Titres : personne n'a perdu son titre");
    bd.innerHTML = (o.apercu ? '<small class="tb-ap">👁️ Aperçu admin · rien n\'est noté</small>' : "") + '<span class="tb-ico" aria-hidden="true">' + tenus.map(x => T(x.id).ico).join("") + "</span>" +
      '<span class="tb-t"><b>Personne n\'a perdu son titre ce mois-ci</b><small>' + garde + "</small></span>" + '<button class="tb-x" type="button" aria-label="Fermer">✕</button>';
    const main = document.querySelector("main"); if (main && main.parentNode) main.parentNode.insertBefore(bd, main); else document.body.appendChild(bd);   // dans le fil, en haut de la page : ne recouvre rien
    bd.addEventListener("click", () => bd.remove());
    return true;
  }
  const pris = t.l.filter(x => x.bouge && x.apres && x.apres.nom === moi).length, perdus = t.l.filter(x => x.bouge && x.avant && x.avant.nom === moi).length;
  const premiers = t.l.every(x => !x.avant);   // le 1er mois de la saison : personne à qui prendre
  const ligne = x => { const Ti = T(x.id), a = x.avant && x.avant.nom, n = x.apres && x.apres.nom, ar = art[x.id];
    if (!x.bouge) return '<li class="tt-garde"><span aria-hidden="true">' + Ti.ico + "</span> " + (!n ? "personne ne tient " + ar : n === moi ? "Tu gardes ton titre" : "<b>" + esc(n) + "</b> garde son titre") + "</li>";
    const qui = !n ? "Personne ne tient plus " + ar : n === moi ? "Tu prends " + ar + (a ? " à <b>" + esc(a) + "</b>" : "") + " !" : a === moi ? "<b>" + esc(n) + "</b> te prend " + ar + " !" : "<b>" + esc(n) + "</b> prend " + ar + (a ? " à <b>" + esc(a) + "</b>" : "");
    const v = x.apres, det = !v ? "" : x.id === "drapeau" ? "en tête du championnat · " + v.val + " pt" + (v.val > 1 ? "s" : "") : x.id === "flamme" ? v.val + " mois sans finir dernier"
      : esc(pct(v.val)) + " en " + esc(MOIS_L[v.depuis % 100 - 1]) + (x.avant ? " · avant : " + esc(pct(x.avant.val)) : "");
    return '<li class="tt-vol' + (n === moi ? " a-moi" : "") + '" style="--tc:' + Ti.c + '"><span class="tt-em" aria-hidden="true">' + emblemeTitre(x.id) + '</span><span class="tt-t"><span class="tt-qui">' + qui + "</span>" + (det ? "<small>" + det + "</small>" : "") + "</span></li>"; };
  const ordre = t.l.filter(x => x.bouge).concat(t.l.filter(x => !x.bouge));
  const ov = document.createElement("div"); ov.className = "revel excl-an titres-an" + (pris ? " leg-toi" : ""); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Les titres ont bougé");
  ov.innerHTML = '<div class="rv-c">' + ap + '<span class="tuto-k">⚔️ Les titres · après ' + esc(moisLong(t.k)) + "</span>" +
    '<div class="ea-l"><b>' + (premiers ? "Les premiers titres !" : "Les titres ont bougé !") + "</b></div>" +
    '<ul class="tt-l">' + ordre.map(ligne).join("") + "</ul>" +
    (t.y >= TITRES_AN ? '<p class="lt-txt">' + (t.y >= TITRE_GENERIQUE_DES ? "Un titre tenu au 31 décembre = la plaque « Titre " + t.y + " », pour toujours." : "Tenu au 31 décembre = gardé pour toujours.") + "</p>" : "") +   // arbitre 15/12 : les plaques gardées n'existent que pour la saison 2027
    '<div class="btn-row"><button class="btn acc" type="button" data-tit="ok">' + (pris ? "Génial !" : perdus ? "Je le reprendrai !" : "Bravo !") + "</button></div></div>";
  (typeof hoteFenetre === "function" ? hoteFenetre() : document.body).appendChild(ov);
  const t0 = Date.now(), fermer = () => ov.remove();
  ov.addEventListener("click", e => { if (e.target === ov && Date.now() - t0 > 1500) fermer(); });
  ov.addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  ov.querySelector('[data-tit="ok"]').addEventListener("click", fermer);
  ov.querySelector('[data-tit="ok"]').focus();
  if (pris) { try { confettis("fusees"); } catch (e) { } }
  return ov;
}
/** 🛠️ aperçu admin : des exemples inventés (pilotes réels, points et % inventés), rien n'est noté ; à chaque toucher l'exemple suivant : 1 vol → 3 vols → bannière */
let APERCU_TITRES = 0;
function apercuTitres(n) {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return;
  const moi = moiVrai() || "Théo", l = ((D && D.personnes) || []).map(p => p.nom).filter(x => x !== moi), a = l[0] || "Pilote A", c = l[1] || "Pilote B", d = l[2] || "Pilote C";
  const cas = n === undefined ? APERCU_TITRES++ % 3 : n, k = 202703, x = (nom, depuis, val) => ({ nom, depuis, val });
  const ex = cas === 0 ? [[x(moi, 202701, 23), x(a, 202703, 25)], [x(c, 202701, 3), x(c, 202701, 3)], [x(d, 202702, 0.031), x(d, 202702, 0.031)]]
    : cas === 1 ? [[x(moi, 202701, 23), x(a, 202703, 25)], [x(a, 202701, 2), x(c, 202703, 3)], [x(d, 202702, 0.031), x(moi, 202703, 0.062)]]
      : [[x(a, 202701, 23), x(a, 202701, 25)], [x(moi, 202701, 2), x(moi, 202701, 3)], [x(d, 202702, 0.031), x(d, 202702, 0.031)]];
  const L = TITRES.map((T, i) => ({ id: T.id, avant: ex[i][0], apres: ex[i][1], bouge: ex[i][0].nom !== ex[i][1].nom }));
  return ouvrirTitres({ y: 2027, k, l: L, bouge: L.filter(z => z.bouge).length }, { apercu: true });
}
/** ce pilote détient-il ce titre ? (nom seul, ou ex æquo « A et B ») */
function detientTitre(v, nom) { if (!v || !nom) return false; const x = typeof v === "string" ? v : v.nom; return x === nom || (Array.isArray(v.noms) && v.noms.includes(nom)) || String(x).split(" et ").includes(nom); }
/* Une carte de collection (HTML + SVG) ; taille « m » (route), « g » (grande, ouverte) */
function htmlCarteColl(id, taille, detenteurs) {
  const ex = id === "million" ? { niv: 4, nom: "Premier millionnaire" } : EXCLUSIFS.find(x => x.id === id), cc = CARTES_COLL[id], mo = mondeDeNiv(ex.niv);
  const prise = detenteurs && detenteurs.length;
  return '<div class="carte-coll t-' + taille + (prise ? " prise" : " libre") + '" style="--mc:' + mo.c + ";--mc2:" + mo.c2 + '">' +
    '<svg viewBox="0 0 100 140" aria-hidden="true"><defs><linearGradient id="cg-' + id + taille + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mo.c + '"/><stop offset="1" stop-color="' + mo.c2 + '"/></linearGradient></defs>' +
      '<rect x="2" y="2" width="96" height="136" rx="9" fill="url(#cg-' + id + taille + ')" stroke="#F7CF55" stroke-width="2.5"/>' +
      '<g transform="translate(6 8) scale(.88 .7)">' + DECORS[mo.id] + "</g>" +
      (id === "million" && STYLES_LEGENDE.carte ? artCarteMillion(id, taille) : '<g transform="translate(18 16) scale(.64)" fill="#F7CF55" stroke="#F7CF55">' + MOTIFS[cc.m] + "</g>") +   // v21.83 · 👑 la couronne en couleurs
      '<rect x="8" y="94" width="84" height="38" rx="5" fill="#0008"/>' +
      [1, 2, 3, 4].slice(0, ex.niv).map((_, i) => '<circle cx="' + (50 - (ex.niv - 1) * 4 + i * 8) + '" cy="10" r="2.6" fill="#F7CF55"/>').join("") + "</svg>" +
    '<div class="cc-t"><b>' + esc(cc.t) + "</b>" + (taille === "g" ? "<small>" + esc(ex.nom) + "</small>" : "") + "</div>" +
    (prise ? '<span class="cc-qui" style="--c:' + couleur(detenteurs[0]) + '">' + esc(detenteurs[0].slice(0, 1)) + "</span>" : "") + "</div>";
}
/* Petits dessins des objets à gagner, pour les cases des Trophées (dessins du directeur artistique, v2) : svgObjet(slot, id, taille) */
let OBJ_UID = 0;
const OBJ_TEINTES = {
  or: ["#FFF1B0", "#E8B640", "#8A5A0C"], argent: ["#FFFFFF", "#C9D1DA", "#5E6874"], chrome: ["#FFFFFF", "#AEB8C4", "#3E4752"],
  neon: ["#C8FFF9", "#2EF2E0", "#0B6F8A"], carbone: ["#6A707A", "#2A2E35", "#0D0F12"], damier: ["#FFFFFF", "#9AA3AE", "#111418"],
  eclair: ["#FFF6A8", "#FFD23D", "#A66A00"], etoile: ["#E2D6FF", "#8C6BFF", "#2B1A6E"], eclaireur: ["#FFE3BF", "#FF8A2B", "#7A3300"],
  holo: ["#FFD6F5", "#8FE3FF", "#7A5CFF"], toque: ["#FFFFFF", "#ECEFF3", "#9AA3AE"], chocolat: ["#C88A5A", "#6B3A1E", "#2C1408"],
  carte: ["#FFFFFF", "#F2F2F2", "#C21F3A"], feu: ["#FFE08A", "#FF6A2B", "#A01A0A"], ouvriers: ["#FFE08A", "#FFB020", "#3A3A3A"],
  etincelles: ["#FFFFFF", "#FFE27A", "#FF8A2B"], cables: ["#C8D2DC", "#6E7C8A", "#22303C"], comete: ["#E6F4FF", "#7FC4FF", "#3A3AA8"],
  aurore: ["#B8FFE0", "#2FD1A0", "#3A2A8F"], chat: ["#FFE0B8", "#F2A65A", "#5A3010"], neige: ["#FFFFFF", "#DDEBF7", "#7A9CC0"],
  desert: ["#FFE2A8", "#E3A456", "#8A4A18"], monaco: ["#FFFFFF", "#E8384F", "#7A0E1C"], bouclier: ["#E1ECFF", "#4C8DFF", "#173E8A"],
  metronome: ["#FFF1B0", "#C99A3A", "#5A3A0C"], remontada: ["#FFE3BF", "#FF7A2B", "#7A2A00"],
  // Trophées v2 : objets des succès et des légendes
  premiersang: ["#FFD0D0", "#D62839", "#6E0D12"], fusees: ["#E6F4FF", "#5AB8FF", "#1A3A8A"], halo: ["#FFFFFF", "#CFE3FF", "#6E8FB5"], turbo: ["#E6F6FF", "#5AB8FF", "#1A4A8A"],
  tortue: ["#BDF5C8", "#3FAE5A", "#1B5528"], foudre: ["#FFF6A8", "#3A4A7A", "#0B1020"], supernova: ["#FFFFFF", "#9B87FF", "#3A1A8A"], arcenciel: ["#FFD6F5", "#8FE3FF", "#7A5CFF"],
  etoilee: ["#FFF6CC", "#FFE596", "#9A6716"], cibles: ["#FFFFFF", "#E5484D", "#7A0E1C"], platine: ["#FFFFFF", "#DDE5EF", "#7D8898"], contre: ["#FFE3BF", "#E8833A", "#6B2A00"],
  carredas: ["#E8FFF0", "#1F7A4A", "#0B3A22"], diamant: ["#FFFFFF", "#C9F6FF", "#3A9AC0"], rubis: ["#FF9BB0", "#E0115F", "#43000F"], flammes: ["#FFE08A", "#FF6A1F", "#8A1A06"],
  phenix: ["#FFE08A", "#FF8A1F", "#6E0D12"], galaxie: ["#C9B6FF", "#5B2A9E", "#170A36"], soleil: ["#FFF3B0", "#FFB21E", "#9A4A00"], lauriers: ["#F3F9C8", "#8FB33A", "#3A5A10"],
  parade: ["#FFF1B0", "#E8B640", "#7A4A0C"], couronne: ["#FFF6CC", "#F7CF55", "#6B430C"], oranime: ["#FFF6CC", "#F7CF55", "#6B430C"], billets: ["#E8FFE0", "#4FAE5A", "#1B5528"],
  chercheur: ["#FFD0D0", "#D62839", "#6E0D12"], chercheuror: ["#FFF6CC", "#F7CF55", "#7A4A0C"], hiverdore: ["#FFF6CC", "#F7CF55", "#7A4A0C"], roinoel26: ["#FFD0D0", "#C8142A", "#4A0410"], roinoel: ["#FF9BA6", "#C8142A", "#4A0410"], houx: ["#FFF6CC", "#F2C94C", "#1E5A36"], ticketor: ["#FFF6CC", "#F7CF55", "#7A4A0C"], feuilledor: ["#FFFBE0", "#F7CF55", "#7A4A0C"],
  // v20.61 · objets redessinés à l'image de leur monde
  ver: ["#F6DCAA", "#D9A35A", "#6B3A12"], ailee: ["#FFFDF2", "#F7CF55", "#7A5300"], anneau: ["#FFF3B8", "#F7CF55", "#3A2A1A"], elfique: ["#DFF2E2", "#4E9A5C", "#1E3A26"],
  pandora: ["#9AFFF6", "#1C6E8A", "#071A3A"], biolum: ["#E6FFFC", "#5CF2E6", "#0B5A6E"], rebelle: ["#FFD2B0", "#F57A2E", "#7A2A06"], sabre: ["#FFF1F1", "#FF3A48", "#6E0A12"],
  ampoules: ["#F4EBD6", "#B9A57A", "#4A3A24"], hoplite: ["#F8DA98", "#C98E3E", "#5A3412"], cheval: ["#E8C08A", "#B9813F", "#5A3412"],
  fracture: ["#FFC6F4", "#3A2F5C", "#07060F"], glitch: ["#FFFFFF", "#FF3BD4", "#3BE8FF"], portails: ["#FFE08A", "#FF8A1F", "#2A0E06"], ratatouille: ["#DCE8FF", "#2A5DB0", "#12305A"],
  // v22.41 · 💎 les objets des nouvelles Légendes (Théo, 08/12/2026)
  doublee: ["#FFF6CC", "#E8B640", "#5E6874"], doublor: ["#FFF6CC", "#F7CF55", "#7A4A0C"], comeback: ["#FFE3BF", "#FF5A1F", "#6E0D12"], brasier: ["#FFE08A", "#FF4A1A", "#5A0A06"],
  devin: ["#F0E2FF", "#8A5CFF", "#24104F"], oracle: ["#E6FBFF", "#8A5CFF", "#1A0E4A"], chelem: ["#FFFFFF", "#2E3440", "#0B0D11"], filantes: ["#FFF6CC", "#FFE27A", "#3A2A8F"],
  detective27: ["#DFF7F3", "#17736A", "#0B2A26"], empreintes: ["#DFF7F3", "#2EC4B6", "#0B3A37"], explorateur: ["#FFE8C8", "#C9853A", "#4A2A0C"], sentier: ["#FFE8C8", "#D62839", "#4A2A0C"],
  perfection: ["#FFFFFF", "#F2F6FF", "#8A9BC0"], parfaite: ["#FFFFFF", "#DDE8FF", "#6E8FB5"],
  reforgee: ["#FFF6CC", "#F7CF55", "#7A4A0C"], forge: ["#FFE08A", "#F28C28", "#5A2A06"],
  roifailles27: ["#FFF6CC", "#F7CF55", "#2A1660"], roifailles: ["#C9B6FF", "#3E1F7E", "#1A0D38"],
  gantinfini: ["#FFF6CC", "#F7CF55", "#6B430C"], infinie: ["#FFF6CC", "#B98CFF", "#4A22A8"], million2: ["#FFFFFF", "#C9D6EA", "#2E6B4A"], million3: ["#FFFFFF", "#C9D6EA", "#2E6B4A"], million4: ["#FFFFFF", "#C9D6EA", "#2E6B4A"], million5: ["#FFFFFF", "#C9D6EA", "#2E6B4A"]   // 👑 Roi des Failles 2027
};
function svgObjet(slot, id, px) {
  if (objetMystere(slot, id)) { const z = px || 64; return '<svg class="ob-mystere" width="' + z + '" height="' + z + '" viewBox="0 0 64 64" role="img" aria-label="Récompense secrète"><circle cx="32" cy="32" r="28" fill="#2A2E35" stroke="#8A8F98" stroke-width="2"/><text x="32" y="43" text-anchor="middle" style="font:800 32px var(--f-display, sans-serif);fill:#E6E8EB">?</text></svg>'; }   // v21.89
  const k = "ob" + (++OBJ_UID), T = OBJ_TEINTES[id] || OBJ_TEINTES.or, [hi, md, dk] = T, sz = px || 64;
  const g = `<linearGradient id="${k}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${md}"/><stop offset="1" stop-color="${dk}"/></linearGradient>` +
    `<radialGradient id="${k}r" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${md}"/><stop offset="1" stop-color="${dk}"/></radialGradient>`;
  const motif = id === "damier" ? `<pattern id="${k}p" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#F4F6F8"/><rect width="3" height="3" fill="#111418"/><rect x="3" y="3" width="3" height="3" fill="#111418"/></pattern>`
    : id === "carbone" ? `<pattern id="${k}p" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#1C1F24"/><path d="M0 0L4 4" stroke="#3A3F48" stroke-width="1.4"/></pattern>`
    : id === "holo" || id === "arcenciel" ? `<linearGradient id="${k}p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FF9BE6"/><stop offset=".33" stop-color="#8FE3FF"/><stop offset=".66" stop-color="#B6FF9B"/><stop offset="1" stop-color="#B49BFF"/></linearGradient>` : "";
  const F = motif ? `url(#${k}p)` : `url(#${k}l)`;
  let b = "";
  const reflet = (d, o = .55) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="${o}"/>`;
  if (slot === "casque" && id === "toque") {
    b = `<path d="M18 40C10 38 9 26 18 24C18 14 30 12 33 18C37 11 49 14 47 24C56 25 55 38 46 40Z" fill="url(#${k}r)" stroke="#9AA3AE" stroke-width="1.4"/><rect x="18" y="38" width="28" height="12" rx="2" fill="#F4F6F8" stroke="#9AA3AE" stroke-width="1.4"/><path d="M24 40V48M32 40V48M40 40V48" stroke="#C9D1DA" stroke-width="1.2"/>` + reflet("M20 26C22 22 26 20 29 21");
  } else if (slot === "casque") {
    b = `<path d="M10 40C10 22 22 12 36 12C50 12 56 24 56 36L56 44C56 48 53 50 49 50H18C13 50 10 46 10 40Z" fill="${F}" stroke="${dk}" stroke-width="1.6"/>` +
      `<path d="M30 26H54C56 26 56 36 54 38H34C30 38 28 34 28 31C28 28 28 26 30 26Z" fill="#141821" stroke="${dk}" stroke-width="1.2"/><path d="M34 29H51" stroke="#8FB7FF" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
      (id === "anneau" ? `<path d="M10 36C24 30 40 28 56 28" stroke="#5A3606" stroke-width="6" fill="none"/><path d="M10 36C24 30 40 28 56 28" stroke="#F7CF55" stroke-width="4.2" fill="none"/><path d="M12 36C24 31 40 29 54 29" stroke="#FF5A1A" stroke-width="1.2" fill="none" stroke-dasharray="2.4 .8 .7 1 1.6 1"/>`
       : id === "rebelle" ? `<path d="M10 32C24 26 40 22 56 22M10 40C24 34 40 30 56 30" stroke="#fff" stroke-width="2.6" fill="none"/><circle cx="20" cy="22" r="5" fill="#fff" stroke="#7A260C"/><path d="M16.2 20.4C17.4 22 18.6 23 20 25.2 21.4 23 22.6 22 23.8 20.4 22 21 21 21 20 22.4 19 21 18 21 16.2 20.4Z" fill="#C8321E"/>`
       : id === "hoplite" ? `<path d="M12 22C12 6 30 0 44 6C50 9 52 12 52 16C44 10 34 10 26 14C20 17 16 21 15 26Z" fill="#C8281E" stroke="#5E0B08" stroke-width="1"/><path d="M18 18C22 10 32 6 42 7" stroke="#FF7A5A" stroke-width="1.2" fill="none"/><path d="M32 26C30 34 31 42 34 48" stroke="${dk}" stroke-width="1.4" fill="none"/>`
       : id === "fracture" ? `<path d="M14 30 24 34 22 42 32 44 40 38M24 34 30 24 38 26" stroke="#FF3BD4" stroke-width="1.6" fill="none" style="filter:drop-shadow(0 0 1.5px #FF3BD4)"/><path d="M15 31 25 35 23 43 33 45" stroke="#3BE8FF" stroke-width="1" fill="none"/><path d="M6 22 10 18 11 24Z" fill="#3BE8FF"/><path d="M4 32 8 29 8 35Z" fill="#FF3BD4"/>`
       : id === "eclair" ? `<path d="M18 22L24 32L19 33L25 44L15 31L20 30Z" fill="#fff" opacity=".9"/>` : id === "etoile" ? `<path d="M20 30l2 5 5 .4-4 3 1.4 5-4.4-3-4.4 3 1.4-5-4-3 5-.4z" fill="#fff" opacity=".9"/>` : id === "eclaireur" ? `<circle cx="22" cy="20" r="4" fill="#FFF6C8" stroke="${dk}"/>` : "") +
      reflet("M16 30C17 22 23 16 31 15") + `<path d="M12 46H54" stroke="${dk}" stroke-width="1" opacity=".5"/>`;
  } else if (slot === "livree") {
    b = `<path d="M4 40L10 34H22L28 28H40L46 34H58L60 40L58 44H6Z" fill="${F}" stroke="${dk}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M30 30H38L42 34H27Z" fill="#141821"/><rect x="2" y="30" width="6" height="12" rx="1" fill="${dk}"/><rect x="56" y="36" width="7" height="6" rx="1" fill="${dk}"/>` +
      (id === "carte" ? `<path d="M15 39c0-2 2-3 3-1.5 1-1.5 3-.5 3 1.5 0 2-3 3.5-3 3.5s-3-1.5-3-3.5z" fill="#C21F3A"/>` : id === "ver" ? `<path d="M16 34C17 37 17 40 16 43M24 33C25 36 25 40 24 43M44 34C45 37 45 40 44 43M52 36C53 38 53 40 52 43" stroke="${dk}" stroke-width="1.8" fill="none" opacity=".7"/><circle cx="34" cy="38" r="1" fill="#7FB8FF"/><circle cx="40" cy="36" r=".8" fill="#7FB8FF"/>` : id === "gantinfini" ? GANT_COULEURS.map((c, i) => `<path d="M${13 + i * 7.6} 35.4l2.2 2.6-2.2 2.6-2.2-2.6z" fill="${c}" stroke="#4A2C05" stroke-width=".5"/>`).join("") : "") +
      `<circle cx="16" cy="44" r="6.5" fill="#15181E" stroke="#444B57" stroke-width="2"/><circle cx="48" cy="44" r="6.5" fill="#15181E" stroke="#444B57" stroke-width="2"/><circle cx="16" cy="44" r="2" fill="#8A94A2"/><circle cx="48" cy="44" r="2" fill="#8A94A2"/>` + reflet("M12 36H24L29 31H38", .5);
  } else if (slot === "plaque") {
    b = `<path d="M32 8L52 16V30C52 44 43 52 32 57C21 52 12 44 12 30V16Z" fill="url(#${k}l)" stroke="${dk}" stroke-width="1.6"/><path d="M32 13L47 19V30C47 41 40 47 32 51C24 47 17 41 17 30V19Z" fill="none" stroke="${hi}" stroke-width="1.2" opacity=".8"/>` +
      (id === "hiverdore" ? `<circle cx="32" cy="33" r="13" fill="#1E4E8C" opacity=".9"/><g stroke="#FFF6CC" stroke-width="2.2" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M32 21V45M32 24.5 29.4 22.2M32 24.5 34.6 22.2M32 41.5 29.4 43.8M32 41.5 34.6 43.8" transform="rotate(${a} 32 33)"/>`).join("")}</g><circle cx="32" cy="33" r="2.6" fill="#F7CF55"/><path d="M45 14l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z" fill="#fff"/>` : id === "cheval" ? `<path d="M22 40V30L26 25H29L31 21 33 25 35 27H42L44 31V40" fill="#B9813F" stroke="#5A3412" stroke-width="1.2" stroke-linejoin="round"/><path d="M22 34H44M28 30V40M34 30V40M40 30V40" stroke="#5A3412" stroke-width=".8"/><rect x="20" y="40" width="26" height="2.4" rx="1" fill="#7A4A1A"/><circle cx="24" cy="44" r="2" fill="#4A2C10"/><circle cx="42" cy="44" r="2" fill="#4A2C10"/>` :
       id === "metronome" ? `<path d="M26 44L32 20L38 44Z" fill="${dk}" opacity=".7"/><path d="M32 40L38 24" stroke="#fff" stroke-width="2"/>` : id === "remontada" ? `<path d="M22 42L30 32L35 37L43 24M37 24H43V30" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M32 20L42 25V32C42 39 37 43 32 45C27 43 22 39 22 32V25Z" fill="${hi}" opacity=".75"/>`) + reflet("M18 20L30 14", .6);
  } else if (slot === "fond") {
    b = `<rect x="8" y="10" width="48" height="44" rx="8" fill="${motif ? F : `url(#${k}l)`}" stroke="${dk}" stroke-width="1.4"/>` +
      (id === "aurore" ? `<path d="M8 34C20 22 30 40 56 26V46C40 52 24 40 8 50Z" fill="#B8FFE0" opacity=".45"/><path d="M8 28C22 16 34 34 56 20" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><circle cx="44" cy="18" r="1.2" fill="#fff"/><circle cx="20" cy="16" r="1" fill="#fff"/>`
       : id === "chat" ? `<path d="M22 46V34L26 28L29 34H35L38 28L42 34V46Z" fill="#3A220C"/><circle cx="28.5" cy="38" r="1.4" fill="#FFD23D"/><circle cx="35.5" cy="38" r="1.4" fill="#FFD23D"/>`
       : id === "pandora" ? `<path d="M14 54C16 40 12 30 18 20M22 54C22 44 26 36 24 26M44 54C42 42 48 34 46 22M50 54C52 46 50 38 54 30" stroke="#1A9A9A" stroke-width="1.6" fill="none" opacity=".8"/>` + [[18, 20, 2.2, "#7CF7FF"], [24, 26, 1.6, "#FF8AE0"], [46, 22, 2, "#7CF7FF"], [54, 30, 1.5, "#B7FF6A"], [32, 36, 1.2, "#7CF7FF"], [38, 46, 1.4, "#FF8AE0"], [28, 48, 1, "#B7FF6A"]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" style="filter:drop-shadow(0 0 2px ${c})"/>`).join("")
       : id === "ampoules" ? `<g fill="#C9B98E" opacity=".7"><circle cx="18" cy="20" r="2"/><circle cx="40" cy="24" r="2"/><circle cx="28" cy="42" r="2"/><circle cx="50" cy="44" r="2"/></g><path d="M8 22C20 32 32 18 44 28S54 26 56 24" stroke="#2A2A2A" stroke-width="1" fill="none"/>` + [[14, 26, "#FF3B3B"], [22, 28, "#3BD16F"], [30, 25, "#3B8BFF"], [38, 26, "#F7CF55"], [46, 28, "#FF3B3B"], [53, 25, "#3BD16F"]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y + 3}" rx="2.2" ry="3" fill="${c}" style="filter:drop-shadow(0 0 2px ${c})"/>`).join("")
       : id === "portails" ? `<circle cx="32" cy="32" r="15" fill="#120A20"/><circle cx="32" cy="32" r="15" fill="none" stroke="#FF8A1F" stroke-width="3.4" stroke-dasharray="2 1.4" style="filter:drop-shadow(0 0 2.5px #FFB347)"/><circle cx="32" cy="32" r="11" fill="none" stroke="#FFD27A" stroke-width="1" stroke-dasharray="1 2.4"/>` : "");
  } else if (slot === "finition") {
    b = `<circle cx="32" cy="34" r="20" fill="url(#${k}r)" stroke="${dk}" stroke-width="1.4"/><ellipse cx="25" cy="25" rx="7" ry="4" fill="#fff" opacity=".75" transform="rotate(-30 25 25)"/><path d="M48 12l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="${hi}"/><path d="M14 46l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="${hi}"/>` +
      (id === "feuilledor" ? [[22, 36, 4, 20], [36, 42, 3.4, 70], [40, 28, 3, 130], [28, 46, 2.6, 200]].map(([x, y, r, a]) => `<path d="M${x - r} ${y}L${x} ${y - r}L${x + r} ${y - r * .3}L${x + r * .4} ${y + r * .8}Z" fill="#FFF3B8" stroke="#9A6716" stroke-width=".6" transform="rotate(${a} ${x} ${y})"/>`).join("")
       : id === "ailee" ? `<path d="M30 30C22 20 12 22 8 28C16 26 22 28 28 34Z" fill="#fff" stroke="#B9A06A"/><path d="M34 30C42 20 52 22 56 28C48 26 42 28 36 34Z" fill="#fff" stroke="#B9A06A"/>`
       : id === "elfique" ? `<path d="M32 22C40 28 40 40 32 46C24 40 24 28 32 22Z" fill="#4E9A5C" stroke="#EEF4F6" stroke-width="1.4"/><path d="M32 25V44" stroke="#EEF4F6"/>`
       : id === "biolum" ? `<g fill="#E6FFFC">${[[22, 30], [40, 26], [44, 42], [26, 44], [34, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" style="filter:drop-shadow(0 0 2px #5CF2E6)"/>`).join("")}</g>` : "");
  } else if (slot === "trainee") {
    b = `<path d="M6 44C20 40 34 30 46 22" stroke="${md}" stroke-width="10" stroke-linecap="round" opacity=".3" fill="none"/><path d="M10 42C22 38 34 30 46 22" stroke="url(#${k}l)" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="48" cy="21" r="7" fill="url(#${k}r)"/>` +
      (id === "cables" ? `<path d="M8 50C20 46 30 36 44 28M12 34C22 32 32 26 42 18" stroke="${dk}" stroke-width="1.6" fill="none"/>` :
       id === "sabre" ? `<path d="M10 46L46 22" stroke="#FFF1F1" stroke-width="2" stroke-linecap="round"/><rect x="44" y="14" width="6" height="14" rx="1.5" fill="#2B2F36" stroke="#AEB7C2" transform="rotate(56 47 21)"/>` :
       id === "infinie" ? GANT_COULEURS.map((col, i) => `<path d="M${8 + i * 6.4} ${50 - i * 4.6}l3.2 4-3.2 4-3.2-4Z" fill="${col}" stroke="#5E3A07" stroke-width=".7"/>`).join("") :
       id === "glitch" ? `<g><rect x="8" y="40" width="20" height="4" fill="#3BE8FF"/><rect x="14" y="32" width="18" height="3" fill="#F7F24A"/><rect x="20" y="46" width="14" height="3" fill="#FF3BD4"/></g>` : `<g fill="${hi}"><circle cx="18" cy="48" r="1.6"/><circle cx="28" cy="44" r="1.2"/><circle cx="24" cy="32" r="1.4"/><circle cx="36" cy="40" r="1"/></g>`);
  } else if (slot === "klaxon") {
    b = `<path d="M12 28H20L40 16V48L20 36H12Z" fill="url(#${k}l)" stroke="${dk}" stroke-width="1.5" stroke-linejoin="round"/><rect x="8" y="27" width="6" height="10" rx="2" fill="${dk}"/>` +
      `<path d="M46 24C50 28 50 36 46 40M50 18C57 25 57 39 50 46" stroke="${md}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + reflet("M22 30L37 21", .6);
  } else if (slot === "circuit") {
    b = `<path d="M14 40C8 30 14 16 26 18C34 19 34 28 42 26C52 23 58 32 52 42C47 50 22 52 14 40Z" fill="none" stroke="${dk}" stroke-width="8" stroke-linejoin="round"/><path d="M14 40C8 30 14 16 26 18C34 19 34 28 42 26C52 23 58 32 52 42C47 50 22 52 14 40Z" fill="none" stroke="${md}" stroke-width="5"/>` +
      `<path d="M14 40C8 30 14 16 26 18C34 19 34 28 42 26C52 23 58 32 52 42C47 50 22 52 14 40Z" fill="none" stroke="${hi}" stroke-width="1" stroke-dasharray="3 3"/><path d="M30 46V54" stroke="#111" stroke-width="3"/><path d="M30 46V54" stroke="#fff" stroke-width="3" stroke-dasharray="1.5 1.5"/>`;
  }
  return `<svg class="obj" viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><defs>${g}${motif}</defs><ellipse cx="32" cy="58" rx="18" ry="2.6" fill="#000" opacity=".18"/>${b}</svg>`;
}
/* ================= Trophées v2 (Théo, 25/11) : l'onglet Trophées en 4 sous-onglets =================
   🗺️ Mondes (12 cartes à collectionner, une par grand jeu du mois) · 🏅 Succès (12 objectifs VISIBLES, dessin selon la difficulté)
   · 🧤 Gant (cristal cosmique, 6 pierres) · 💎 Légendes (un seul gagnant au monde). À part, sans objet : ⚔️ Titres et 🏆 Coupe brisée.
   Avant le 1er janvier 2027 l'onglet n'existe pas pour les joueurs (ongletPodium) ; l'aperçu admin le montre sans détenteurs. Aucun montant. */
let VIT_ONGLET = "mondes";
const VIT_ONGLETS = [["mondes", "🗺️", "Mondes"], ["succes", "🏅", "Succès"], ["gant", "🧤", "Gant"], ["legendes", "💎", "Légendes"]];
/** v22.07 (Théo, 04/12) : avec 🎖️ Butin, les Mondes (mini-jeux) et les Légendes des jeux (🎫 Ticket d'or, 🎅 Roi de Noël) passent côté 🎮 Jeux */
function vitOnglets() { const l = vitOn() ? VIT_ONGLETS.filter(x => x[0] !== "mondes") : VIT_ONGLETS;
  if (!vitTitresOnglet()) return l; const i = l.findIndex(x => x[0] === "succes"); return l.slice(0, i + 1).concat([["titres", "⚔️", "Titres"]], l.slice(i + 1)); }   // v22.14 (Théo, 04/12) : ⚔️ Titres juste après 🏅 Succès (admin d'abord)
/** v22.14 : en admin (Butin en sous-onglets), les Titres deviennent un onglet et la ligne « À part » disparaît (la Coupe brisée est déjà dans 🎮 Jeux) */
function vitTitresOnglet() { return typeof jxButinOnglets === "function" && jxButinOnglets(); }
/** Couleurs et petit décor de chaque univers (fond des cartes des Mondes) : dessinés par nous, aucune image officielle */
const PAL_UNIV = {
  silverstone: ["#7A3A12", "#E8B86A", "#FFE2A8"], djeddah: ["#141B33", "#4E5C9A", "#C9D4FF"], melbourne: ["#3B1A5A", "#E77FB8", "#FFD6F5"],
  suzuka: ["#2A1407", "#B5531A", "#FFC08A"], miami: ["#06302E", "#22B58C", "#B8FFE0"], montreal: ["#05060F", "#262A66", "#B9C6FF"],
  bahrein: ["#16213D", "#D9913C", "#FFE2B8"], spa: ["#0B0F14", "#7A1C1C", "#FF8A8A"], lasvegas: ["#082640", "#3A8AC0", "#CDEBFF"],
  singapour: ["#2E1407", "#9A5A2F", "#F3C99B"], interlagos: ["#22201E", "#857463", "#EDE2D4"], monza: ["#180838", "#7A3AFF", "#E0CCFF"]
};
function decorUnivers(cle) {
  const R = n => Array.from({ length: n }, (_, i) => i);
  switch (cle) {
    case "silverstone": return '<circle cx="74" cy="22" r="9" fill="#FFF1C8" opacity=".75"/><circle cx="86" cy="30" r="5" fill="#FFE2A8" opacity=".6"/><path d="M0 72Q22 58 46 68T100 62V100H0Z" fill="#C98A45" opacity=".7"/><path d="M0 84Q30 72 62 82T100 78V100H0Z" fill="#8A4A18" opacity=".8"/><path d="M8 90Q30 84 52 92" stroke="#5A2A08" stroke-width="1.4" fill="none" opacity=".6"/>';
    case "djeddah": return '<circle cx="78" cy="20" r="8" fill="#F4F1DC" opacity=".8"/><circle cx="82" cy="18" r="7" fill="#141B33" opacity=".9"/><path d="M0 100V70H8V58L12 52 16 58V70H26V48L31 40 36 48V70H46V62H54V70H66V44L72 34 78 44V70H88V60L92 55 96 60V70H100V100Z" fill="#0B1022" opacity=".85"/><g fill="#FFD27A">' + [[33, 56], [74, 52], [14, 62], [92, 64]].map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="2" height="3"/>').join("") + "</g>";
    case "melbourne": return '<g opacity=".5">' + R(6).map(i => '<path d="M' + (i * 20 - 10) + ' 100L50 62L' + (i * 20 + 10) + ' 100Z" fill="' + (i % 2 ? "#fff" : "#2A1040") + '"/>').join("") + '</g><g fill="#FFD6F5" opacity=".55"><path d="M16 22c-3-2.4-4.4-3.6-4.4-5.2 0-1.2 1-2.1 2.1-2.1 1 0 1.7.6 2.3 1.3.5-.7 1.3-1.3 2.3-1.3 1.2 0 2.1.9 2.1 2.1 0 1.6-1.4 2.8-4.4 5.2z"/><path d="M84 34l3.4 4.2-3.4 4.2-3.4-4.2z"/></g>';
    case "suzuka": return '<path d="M0 100V78L30 56 44 64 62 30 70 38 78 34 100 70V100Z" fill="#1E0E05" opacity=".85"/><path d="M62 30L66 18 70 30Z" fill="#FF6A1F" opacity=".8"/><circle cx="66" cy="16" r="9" fill="#FF8A2B" opacity=".25"/><circle cx="22" cy="26" r="10" fill="none" stroke="#FFD27A" stroke-width="1.6" opacity=".55"/>';
    case "miami": return '<path d="M10 40Q22 30 34 40Q28 52 22 52Q16 52 10 40Z" fill="#0B4A40" opacity=".8"/><path d="M60 26Q76 18 90 28Q82 42 74 42Q66 42 60 26Z" fill="#0B4A40" opacity=".8"/><path d="M22 52V80M74 42V76" stroke="#0B4A40" stroke-width="1.2" opacity=".6"/><path d="M0 86Q30 74 60 84T100 80V100H0Z" fill="#04211F"/><g fill="#7CFFE0">' + [[18, 70], [40, 78], [64, 66], [86, 72], [50, 58], [30, 88]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1"/>').join("") + "</g>";
    case "montreal": return '<g fill="#fff">' + [[8, 12], [22, 30], [40, 8], [58, 20], [76, 10], [90, 36], [14, 50], [84, 60], [48, 44], [30, 66]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 3 ? .6 : 1) + '" opacity=".8"/>').join("") + '</g><circle cx="80" cy="82" r="22" fill="#3A3F8A" opacity=".6"/><path d="M58 80Q80 72 102 80" stroke="#B9C6FF" stroke-width=".8" fill="none" opacity=".5"/>';
    case "bahrein": return '<path d="M0 100V74L10 70V62H18L22 58 26 62H34V72L44 68 52 72V60H60V72H70L76 66 82 72H92V64H100V100Z" fill="#0A1226" opacity=".9"/><path d="M78 72L84 24 90 72Z M80 48H88" stroke="#0A1226" stroke-width="2" fill="none" opacity=".9"/><g fill="#FFD27A">' + [[14, 76], [30, 78], [56, 74], [94, 76]].map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="2" height="2.6"/>').join("") + '</g><circle cx="22" cy="20" r="6" fill="#FFF1C8" opacity=".6"/>';
    case "spa": return '<path d="M0 0H100V34Q70 24 50 34T0 30Z" fill="#3A0A0A" opacity=".7"/><g fill="#050709" opacity=".9">' + [10, 30, 52, 74, 92].map(x => '<path d="M' + x + ' 0V22L' + (x - 6) + ' 32H' + (x + 6) + 'L' + x + ' 22"/>').join("") + '</g><g fill="#FFB0B0" opacity=".5">' + [[20, 50], [44, 60], [70, 46], [84, 70], [34, 80]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".9"/>').join("") + "</g>";
    case "lasvegas": return '<path d="M0 74Q12 68 24 74T48 74T72 74T100 72V100H0Z" fill="#0A3A6A" opacity=".85"/><path d="M0 84Q14 78 28 84T56 84T84 84T100 82V100H0Z" fill="#06223F"/><path d="M60 70V40L76 66Z" fill="#F4F1DC" opacity=".75"/><path d="M58 70H80L76 76H62Z" fill="#5A3A1A"/><circle cx="20" cy="22" r="7" fill="#FFF1C8" opacity=".55"/>';
    case "singapour": return '<path d="M0 78Q20 70 40 78T80 76T100 74V100H0Z" fill="#4A230F"/><path d="M0 86Q24 80 50 88T100 84" stroke="#B9733F" stroke-width="1.4" fill="none" opacity=".6"/><g><path d="M18 74V40" stroke="#F4EEE6" stroke-width="1.4"/><circle cx="18" cy="36" r="7" fill="#E5484D"/><path d="M14 33Q18 30 22 34" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M82 72V46" stroke="#F4EEE6" stroke-width="1.4"/><circle cx="82" cy="42" r="6" fill="#4C9AFF"/></g>';
    case "interlagos": return '<path d="M0 100V34H6V28H14V34H24V28H32V34H42V28H50V34H60V28H68V34H78V28H86V34H94V28H100V100Z" fill="#3A3530" opacity=".9"/><g stroke="#1E1B18" stroke-width=".8" opacity=".7">' + [44, 56, 68, 80, 92].map(y => '<path d="M0 ' + y + 'H100"/>').join("") + R(9).map(i => '<path d="M' + (i * 12 + (i % 2) * 6) + ' 34V100"/>').join("") + "</g>";
    case "monza": return R(4).map(i => '<circle cx="50" cy="46" r="' + (12 + i * 10) + '" fill="none" stroke="' + ["#E0CCFF", "#FF6BD5", "#5AB8FF", "#FFD23D"][i] + '" stroke-width="1" opacity="' + (.6 - i * .1) + '"/>').join("") + '<circle cx="50" cy="46" r="10" fill="#E0CCFF" opacity=".25"/>';
    default: return "";
  }
}
/** Une médaille de succès, dessinée selon son PALIER (matière, cadre, ornement et éclat qui montent) ; premier = feuille d'or et lauriers */
let MED_UID = 0;
function svgMedaille(palier, premier) {
  const k = "md" + (++MED_UID), P = (PALIERS[palier] || PALIERS[1]).id;
  const T = { bronze: ["#F3C49A", "#B8733D", "#5E3214"], argent: ["#FFFFFF", "#C9D1DA", "#5E6874"], or: ["#FFF6C8", "#E8B640", "#7A4A0C"], legende: ["#F4E8FF", "#9B6BFF", "#24104F"] }[P];
  const rubanC = { bronze: ["#7A4A2A", "#A86A3A"], argent: ["#2F4A7A", "#5A7AB5"], or: ["#B0182E", "#E5484D"], legende: ["#3A1A8A", "#7A4AFF"] }[P];
  let s = '<svg class="sc-med" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="' + k + 'd" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="' + T[0] + '"/><stop offset=".55" stop-color="' + T[1] + '"/><stop offset="1" stop-color="' + T[2] + '"/></radialGradient>' +
    '<linearGradient id="' + k + 'r" x1="0" x2="1"><stop offset="0" stop-color="' + rubanC[0] + '"/><stop offset=".5" stop-color="' + rubanC[1] + '"/><stop offset="1" stop-color="' + rubanC[0] + '"/></linearGradient>' +
    (P === "legende" ? '<linearGradient id="' + k + 'p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9BE6"/><stop offset=".3" stop-color="#8FE3FF"/><stop offset=".6" stop-color="#B6FF9B"/><stop offset="1" stop-color="#FFE27A"/></linearGradient>' : "") + "</defs>";
  // éclat derrière la médaille : rien (bronze), halo (argent), rayons (or), rayons + nébuleuse (légendaire)
  if (P === "argent") s += '<circle cx="50" cy="56" r="40" fill="#fff" opacity=".14"/>';
  if (P === "or" || P === "legende") s += '<g class="sc-rayons" opacity="' + (P === "or" ? .35 : .5) + '">' + Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return '<path d="M50 56L' + (50 + Math.cos(a - .09) * 52).toFixed(1) + " " + (56 + Math.sin(a - .09) * 52).toFixed(1) + "L" + (50 + Math.cos(a + .09) * 52).toFixed(1) + " " + (56 + Math.sin(a + .09) * 52).toFixed(1) + 'Z" fill="' + (P === "or" ? "#FFE596" : i % 2 ? "#8FE3FF" : "#FF9BE6") + '"/>'; }).join("") + "</g>";
  // ruban
  s += P === "bronze" ? '<path d="M38 4H50L56 34H44Z" fill="url(#' + k + 'r)"/><path d="M62 4H50L44 34H56Z" fill="' + rubanC[0] + '"/>'
    : '<path d="M34 2H50L58 36H42Z" fill="url(#' + k + 'r)"/><path d="M66 2H50L42 36H58Z" fill="' + rubanC[0] + '"/>' + (P !== "argent" ? '<path d="M47 2H53L52 30H48Z" fill="' + (P === "or" ? "#FFE596" : "url(#" + k + "p)") + '" opacity=".9"/>' : '<path d="M48 2H52V30H48Z" fill="#fff" opacity=".6"/>');
  // lauriers (or, légendaire, et le PREMIER de tout palier)
  if (P === "or" || P === "legende" || premier) s += '<g fill="' + (premier || P === "or" ? "#E2B13C" : "#B49BFF") + '" stroke="' + (premier || P === "or" ? "#7A4A0C" : "#3A1A8A") + '" stroke-width=".6">' +
    [0, 1, 2, 3, 4].map(i => { const y = 84 - i * 8, x1 = 22 - i * 1.6 + (i > 2 ? (i - 2) * 2 : 0), x2 = 100 - x1; return '<ellipse cx="' + x1.toFixed(1) + '" cy="' + y + '" rx="6" ry="2.6" transform="rotate(' + (-50 - i * 10) + " " + x1.toFixed(1) + " " + y + ')"/><ellipse cx="' + x2.toFixed(1) + '" cy="' + y + '" rx="6" ry="2.6" transform="rotate(' + (50 + i * 10) + " " + x2.toFixed(1) + " " + y + ')"/>'; }).join("") + "</g>";
  // le disque, selon la matière
  if (P === "legende") {
    const hx = Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 - Math.PI / 2; return (50 + Math.cos(a) * 31).toFixed(1) + "," + (58 + Math.sin(a) * 31).toFixed(1); }).join(" ");
    const hx2 = Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 - Math.PI / 2; return (50 + Math.cos(a) * 25).toFixed(1) + "," + (58 + Math.sin(a) * 25).toFixed(1); }).join(" ");
    s += '<polygon points="' + hx + '" fill="url(#' + k + 'p)" stroke="#fff" stroke-width="1.2"/><polygon points="' + hx2 + '" fill="url(#' + k + 'd)"/>' +
      Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 - Math.PI / 2; return '<path d="M50 58L' + (50 + Math.cos(a) * 25).toFixed(1) + " " + (58 + Math.sin(a) * 25).toFixed(1) + '" stroke="#fff" stroke-width=".5" opacity=".35"/>'; }).join("") +
      '<g class="sc-etin" fill="#fff"><path d="M84 22l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z"/><path d="M14 30l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"/><path d="M86 84l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></g>';
  } else {
    const rr = P === "bronze" ? 26 : 29;
    if (P === "or") s += '<polygon points="' + Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 30 : 35; return (50 + Math.cos(a) * r).toFixed(1) + "," + (58 + Math.sin(a) * r).toFixed(1); }).join(" ") + '" fill="url(#' + k + 'd)" stroke="#7A4A0C" stroke-width=".8"/>';
    s += '<circle cx="50" cy="58" r="' + rr + '" fill="url(#' + k + 'd)" stroke="' + T[2] + '" stroke-width="' + (P === "bronze" ? 1.4 : 1) + '"/>' +
      '<circle cx="50" cy="58" r="' + (rr - 5) + '" fill="none" stroke="' + T[0] + '" stroke-width="' + (P === "bronze" ? .8 : 1.2) + '" opacity=".7"/>';
    if (P === "argent") s += Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10; return '<circle cx="' + (50 + Math.cos(a) * (rr - 2.5)).toFixed(1) + '" cy="' + (58 + Math.sin(a) * (rr - 2.5)).toFixed(1) + '" r=".9" fill="#fff" opacity=".85"/>'; }).join("") +
      '<path d="M14 54l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z M86 54l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#E6EBF0"/>';
    s += '<path d="M' + (50 - rr * .62).toFixed(1) + " " + (58 - rr * .5).toFixed(1) + "A" + rr + " " + rr + " 0 0 1 " + (50 + rr * .2).toFixed(1) + " " + (58 - rr * .96).toFixed(1) + '" stroke="#fff" stroke-width="2.2" fill="none" opacity="' + (P === "bronze" ? .25 : .55) + '" stroke-linecap="round"/>';
  }
  if (premier) s += '<g class="sc-etoile">' + etoileRare(k + "e", 50, 18, 11) + legEclat(59.5, 9, 2.8) + "</g>";   // v21.86 : l'étoile (la couronne est réservée au millionnaire)
  return s + "</svg>";
}
/** Gant de l'infini · direction C du directeur artistique : gant de cristal cosmique serti d'or.
 *  svgGant(n, pierres) : n pierres allumées (0 à 6) ; pierres = 6 valeurs dans l'ordre de PIERRES (victoire = cœur du dos, indice, carte, audace, ténacité = base des 4 doigts, retour = pouce).
 *  0 pierre : cristal givré, gris ; chaque pierre éclaircit le cristal, le remplit d'étoiles et allume sa veine ; complet : nébuleuse, six lumières en orbite, cœur en étoile. */
const GANT_COULEURS = ["#9B5CFF", "#3D8BFF", "#FF3B4E", "#FFD23D", "#2FD16A", "#FF8A2B"];
let GANT_UID = 0;
function svgGant(n, allumees) {
  const on = (allumees || []).map(Boolean), k = "gC" + (++GANT_UID), N = Math.max(0, Math.min(6, n | 0));
  const hx = h => (h.length === 4 ? "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h).match(/\w\w/g).map(v => parseInt(v, 16));
  const mix = (a, b, t) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
  const t = Math.sqrt(N / 6), f = v => +v.toFixed(1);
  const X = { hi: mix("#9599A8", "#A493FF", t), md: mix("#575C6B", "#3A2A92", t), dk: mix("#262932", "#110A36", t), ed: mix("#262932", "#07041A", t) };
  const G = { hi: mix("#BDB59E", "#FFF3BE", t), md: mix("#8A8068", "#E2AE3A", t), dk: mix("#4E4738", "#7A4C0B", t) };
  const lum = (ax, ay, bx, by) => { const a = Math.atan2(by - ay, bx - ax) - Math.PI / 2; return .5 + .5 * Math.cos(a - (-2.4)); };
  const facette = (pts, l) => `<polygon points="${pts.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="${mix(X.dk, X.hi, Math.max(0, Math.min(1, l)) * .85)}"/>`;
  const DF = [];
  DF.push(`<linearGradient id="${k}o" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${G.hi}"/><stop offset=".5" stop-color="${G.md}"/><stop offset="1" stop-color="${G.dk}"/></linearGradient>`);
  DF.push(`<radialGradient id="${k}b" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${G.hi}"/><stop offset=".5" stop-color="${G.md}"/><stop offset="1" stop-color="${G.dk}"/></radialGradient>`);
  DF.push(`<linearGradient id="${k}s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
  DF.push(`<radialGradient id="${k}e" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4A4E5A"/><stop offset=".6" stop-color="#22252D"/><stop offset="1" stop-color="#0E0F13"/></radialGradient>`);
  GANT_COULEURS.forEach((c, i) => DF.push(`<radialGradient id="${k}h${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".4" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`));
  const clip = [];
  const pierre = (cx, cy, r, i) => {   // pierre taillée en losange, griffes d'or
    const c = GANT_COULEURS[i]; let s = "";
    if (on[i]) s += `<circle class="gC-pulse" cx="${cx}" cy="${cy}" r="${f(r * 3.2)}" fill="url(#${k}h${i})"/>`;
    const P = [[cx, cy - r * 1.35], [cx + r, cy], [cx, cy + r * 1.35], [cx - r, cy]], Q = P.map(p => [cx + (p[0] - cx) * 1.28, cy + (p[1] - cy) * 1.22]);
    s += `<polygon points="${Q.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="url(#${k}o)" stroke="${G.dk}" stroke-width=".7"/>`;
    if (!on[i]) s += `<polygon points="${P.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="url(#${k}e)"/><polygon points="${P.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="${c}" opacity=".16"/>`;
    else {
      const tri = (a, b, cl) => `<polygon points="${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])} ${cx},${cy}" fill="${cl}"/>`;
      s += tri(P[0], P[1], mix(c, "#fff", .35)) + tri(P[1], P[2], c) + tri(P[2], P[3], mix(c, "#000", i === 3 ? .25 : .45)) + tri(P[3], P[0], mix(c, "#fff", .6));
      s += `<polygon points="${f(cx)},${f(cy - r * .5)} ${f(cx + r * .38)},${f(cy)} ${f(cx)},${f(cy + r * .5)} ${f(cx - r * .38)},${f(cy)}" fill="${mix(c, "#fff", .7)}" opacity=".7"/>`;
    }
    s += `<path d="M${f(P[3][0] + r * .25)} ${f(cy - r * .35)}L${f(cx - r * .05)} ${f(P[0][1] + r * .35)}" stroke="#fff" stroke-width="${f(r * .18)}" stroke-linecap="round" opacity="${on[i] ? .9 : .3}"/>`;
    return s;
  };
  const doigts = [{ x: 65, y: 104, a: -8, L: 80, w: 22, p: 1 }, { x: 90.5, y: 99, a: -2, L: 92, w: 23, p: 2 }, { x: 116, y: 100, a: 4.5, L: 84, w: 22, p: 3 }, { x: 140, y: 108, a: 12, L: 64, w: 19, p: 4 }, { x: 60, y: 166, a: -56, L: 66, w: 24, p: 5 }];
  const doigt = d => {   // doigts facettés : deux pans, arête et capuchon d'or
    const L = d.L, h = d.w / 2, tr = `translate(${d.x} ${d.y}) rotate(${d.a})`;
    const out = `M${-h} 10L${f(-h * .9)} ${f(-L * .7)}L${f(-h * .45)} ${f(-L)}L${f(h * .45)} ${f(-L)}L${f(h * .9)} ${f(-L * .7)}L${h} 10Z`;
    clip.push(`<path transform="${tr}" d="${out}"/>`);
    let s = `<g transform="${tr}">`;
    s += `<polygon points="${-h},10 ${f(-h * .9)},${f(-L * .7)} ${f(-h * .1)},${f(-L * .72)} 0,10" fill="${mix(X.dk, X.hi, .7)}"/>`;
    s += `<polygon points="0,10 ${f(-h * .1)},${f(-L * .72)} ${f(h * .9)},${f(-L * .7)} ${h},10" fill="${mix(X.dk, X.hi, .3)}"/>`;
    s += `<polygon points="${f(-h * .9)},${f(-L * .7)} ${f(-h * .45)},${f(-L)} ${f(h * .45)},${f(-L)} ${f(-h * .1)},${f(-L * .72)}" fill="${mix(X.dk, X.hi, .95)}"/>`;
    s += `<polygon points="${f(-h * .1)},${f(-L * .72)} ${f(h * .45)},${f(-L)} ${f(h * .9)},${f(-L * .7)}" fill="${mix(X.dk, X.hi, .5)}"/>`;
    [-.36, -.62].forEach(q => s += `<path d="M${f(-h * .97)} ${f(L * q)}L${f(-h * .1)} ${f(L * q - 2)}L${f(h * .97)} ${f(L * q)}" stroke="url(#${k}o)" stroke-width="1.6" fill="none"/>`);
    s += `<path d="${out}" fill="url(#${k}s)"/><path d="${out}" fill="none" stroke="${G.md}" stroke-width="1"/>`;
    s += `<path d="M${f(-h * .45)} ${f(-L)}L${f(h * .45)} ${f(-L)}L${f(h * .9)} ${f(-L * .7)}L${f(-h * .1)} ${f(-L * .72)}L${f(-h * .9)} ${f(-L * .7)}Z" fill="none" stroke="${G.hi}" stroke-width=".7" opacity=".9"/></g>`;
    const A = d.a * Math.PI / 180, yl = d.p === 5 ? -L * .34 : -L * .14; d.px = f(d.x - Math.sin(A) * yl); d.py = f(d.y + Math.cos(A) * yl);
    return s;
  };
  const O = [100, 150];
  const bord = [[46, 112], [56, 98], [78, 95], [100, 93], [122, 93], [144, 96], [155, 108], [152, 140], [149, 172], [136, 196], [100, 200], [64, 196], [52, 172], [48, 140]];
  clip.push(`<polygon points="${bord.map(p => p.join(",")).join(" ")}"/>`);
  let corps = "";
  bord.forEach((p, i) => { const q = bord[(i + 1) % bord.length]; corps += facette([p, q, O], lum(p[0], p[1], q[0], q[1]) * .9 + .05); });
  const anneau = bord.map(p => [O[0] + (p[0] - O[0]) * .55, O[1] + (p[1] - O[1]) * .55]);
  anneau.forEach((p, i) => { const q = anneau[(i + 1) % anneau.length]; corps += facette([p, q, O], lum(q[0], q[1], p[0], p[1]) * .7 + .15); });
  corps += `<path d="${bord.map(p => `M${p[0]} ${p[1]}L${O[0]} ${O[1]}`).join("") + "M" + anneau.map(p => f(p[0]) + " " + f(p[1])).join("L") + "Z"}" stroke="${X.hi}" stroke-width=".5" fill="none" opacity=".45"/>`;
  const man = "M60 192L140 192L156 246L44 246Z";   // manchette : bague de cristal, rebords d'or, petite gemme
  clip.push(`<path d="${man}"/>`);
  let mc = "";
  const cols = [44, 58, 76, 100, 124, 142, 156], colsH = [60, 68, 82, 100, 118, 132, 140];
  for (let i = 0; i < 6; i++) mc += facette([[colsH[i], 196], [colsH[i + 1], 196], [cols[i + 1], 244], [cols[i], 244]], .9 - Math.abs(i - 1.6) * .17);
  mc += `<path d="${cols.map((x, i) => `M${colsH[i]} 196L${x} 244`).join("")}" stroke="${X.hi}" stroke-width=".5" opacity=".5"/><path d="${man}" fill="url(#${k}s)"/>`;
  mc += `<path d="M54 186H146L144 197H56Z" fill="url(#${k}o)" stroke="${G.dk}" stroke-width=".8"/><path d="M40 243H160L163 252H37Z" fill="url(#${k}o)" stroke="${G.dk}" stroke-width=".8"/>`;
  mc += `<path d="M56 191.5H144M39 247.5H161" stroke="${G.dk}" stroke-width=".6" stroke-dasharray="1 2.4" opacity=".7"/>`;
  mc += `<path d="M100 204L108 218L100 232L92 218Z" fill="url(#${k}o)" stroke="${G.dk}" stroke-width=".7"/><path d="M100 209L104 218L100 227L96 218Z" fill="${X.ed}"/><path d="M100 209L104 218L100 227L96 218Z" fill="none" stroke="${G.hi}" stroke-width=".5"/>`;
  const D2 = doigts.map(doigt);
  let s = `<svg class="gant-svg gant-C" viewBox="-22 -24 244 296" aria-hidden="true"><defs>${DF.join("")}<clipPath id="${k}k">${clip.join("")}</clipPath></defs>`;
  if (N > 0) { const pos = [[100, 60], [40, 110], [160, 110], [40, 200], [160, 200], [100, 250]];   // nébuleuse : un nuage par pierre allumée
    GANT_COULEURS.forEach((c, i) => { if (on[i]) s += `<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="${f(44 + N * 3)}" fill="url(#${k}h${i})" opacity="${f(.25 + .25 * N / 6)}"/>`; }); }
  s += `<ellipse cx="100" cy="262" rx="64" ry="5" fill="#000" opacity=".22"/>`;
  s += D2[4] + D2.slice(0, 4).join("") + corps + mc;
  { let z = 424242, st = ""; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, nb = 10 + N * 12;   // ciel intérieur : étoiles dans le cristal
    for (let i = 0; i < 82; i++) { const x = f(42 + rnd() * 116), y = f(10 + rnd() * 240), r = f(.35 + rnd() * .8); if (i < nb) st += `<circle cx="${x}" cy="${y}" r="${r}"${i % 7 === 0 && N === 6 ? ` class="gC-tw" style="animation-delay:${(i % 5) * .5}s"` : ""}/>`; }
    s += `<g clip-path="url(#${k}k)"><g fill="#fff" opacity="${f(.25 + .6 * t)}">${st}</g>` + (N < 3 ? `<rect x="20" y="-10" width="160" height="280" fill="#D9DCE4" opacity="${[.12, .07, .03][N]}"/>` : "") + "</g>"; }
  doigts.forEach(d => {   // veines : de chaque pierre vers le cœur
    const i = d.p, x = d.px, y = d.py, mx = f((x + O[0]) / 2 + (O[1] - y) * .12), my = f((y + O[1]) / 2 + (x - O[0]) * .05), v = `M${x} ${y}Q${mx} ${my} ${O[0]} ${O[1]}`;
    s += on[i] ? `<path d="${v}" stroke="${GANT_COULEURS[i]}" stroke-width="4.5" opacity=".35" fill="none" stroke-linecap="round"/><path d="${v}" stroke="${mix(GANT_COULEURS[i], "#fff", .45)}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path class="gC-flux" d="${v}" stroke="#fff" stroke-width="1.3" stroke-dasharray="2 6" fill="none" stroke-linecap="round"/>`
      : `<path d="${v}" stroke="${X.ed}" stroke-width="1.3" fill="none" opacity=".7"/><path d="${v}" stroke="${X.hi}" stroke-width=".5" fill="none" opacity=".5" transform="translate(.6 .6)"/>`;
  });
  let ros = "";   // cœur : rosace d'or à 8 pointes + pierre de la victoire
  for (let i = 0; i < 8; i++) { const A = i * Math.PI / 4, B = A + Math.PI / 8, C2 = A - Math.PI / 8;
    ros += `<polygon points="${f(O[0] + Math.cos(A) * 24)},${f(O[1] + Math.sin(A) * 24)} ${f(O[0] + Math.cos(B) * 12)},${f(O[1] + Math.sin(B) * 12)} ${f(O[0] + Math.cos(C2) * 12)},${f(O[1] + Math.sin(C2) * 12)}" fill="url(#${k}o)" stroke="${G.dk}" stroke-width=".6"/>`; }
  if (N === 6) s += `<path class="gC-pulse" d="M100 108L104.5 145.5L142 150L104.5 154.5L100 192L95.5 154.5L58 150L95.5 145.5Z" fill="#FFF6D0"/><circle class="gC-pulse" cx="100" cy="150" r="30" fill="url(#${k}h0)"/>`;
  s += ros + `<circle cx="${O[0]}" cy="${O[1]}" r="13" fill="url(#${k}b)" stroke="${G.dk}" stroke-width=".8"/>` + pierre(O[0], O[1], 8.5, 0);
  doigts.forEach(d => s += pierre(d.px, d.py, d.p === 5 ? 5.6 : 5.4, d.p));
  if (N === 6) { let o = ""; GANT_COULEURS.forEach((c, i) => { const A = (i * 60 - 90) * Math.PI / 180, x = f(O[0] + Math.cos(A) * 112), y = f(O[1] + Math.sin(A) * 112);
      o += `<circle cx="${x}" cy="${y}" r="7" fill="url(#${k}h${i})"/><circle cx="${x}" cy="${y}" r="2.4" fill="${mix(c, "#fff", .6)}"/>`; });
    s = s.replace(`<ellipse cx="100" cy="262"`, `<g class="gC-orbite"><circle cx="${O[0]}" cy="${O[1]}" r="112" fill="none" stroke="#fff" stroke-width=".5" opacity=".3" stroke-dasharray="1 4"/>${o}</g><ellipse cx="100" cy="262"`); }
  return s + "</svg>";
}
/** Vignette d'un pilote : pastille de sa couleur + nom */
function nomPilote(n) { return '<span class="nmp" style="--c:' + couleur(n) + '"><i></i>' + esc(n) + "</span>"; }
const pastillesPilotes = noms => '<span class="cc-pts">' + noms.map(n => '<i style="--c:' + couleur(n) + '" title="' + esc(n) + '"></i>').join("") + "</span>";
function anneauProg(p, c) { const r = 10, L = 2 * Math.PI * r; return '<svg class="cc-anneau" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="' + r + '" fill="none" stroke="var(--rule)" stroke-width="3.2"/><circle cx="13" cy="13" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + (L * Math.max(0, Math.min(1, p))).toFixed(1) + " " + L.toFixed(1) + '" transform="rotate(-90 13 13)"/></svg>'; }
/** Les lauriers d'or (meilleur du mois, premier à réussir) */
const LAURIERS = '<svg class="cc-laurier" viewBox="0 0 96 40" aria-hidden="true"><g fill="#E2B13C" stroke="#8C5A10" stroke-width=".6">' + [0, 1, 2, 3, 4].map(i => '<ellipse cx="' + (18 - i * 2) + '" cy="' + (34 - i * 6) + '" rx="5" ry="2.4" transform="rotate(' + (-40 - i * 10) + " " + (18 - i * 2) + " " + (34 - i * 6) + ')"/><ellipse cx="' + (78 + i * 2) + '" cy="' + (34 - i * 6) + '" rx="5" ry="2.4" transform="rotate(' + (40 + i * 10) + " " + (78 + i * 2) + " " + (34 - i * 6) + ')"/>').join("") + "</g></svg>";
const COURONNE_CC = '<svg class="cc-couronne" viewBox="0 0 34 20" aria-hidden="true"><path d="M3 18L1 5L10 11L17 1L24 11L33 5L31 18Z" fill="#F5C542" stroke="#8C5A10" stroke-width="1.2" stroke-linejoin="round"/><circle cx="17" cy="12" r="2.2" fill="#FF3B4E"/><circle cx="9" cy="14" r="1.5" fill="#3D8BFF"/><circle cx="25" cy="14" r="1.5" fill="#2FD16A"/></svg>';

/* ---------- 🗺️ Les Mondes : cartes à collectionner (direction B du DA) ; le meilleur du mois = feuille d'or, lauriers et projecteur sur socle (idée des cases A) ---------- */
function htmlCaseMonde(t, apercu, noms, moi) {
  const TM = apercu ? null : etatTropheesMondes(), o = TM && moi ? TM[t.id][moi] : null, qui = TM ? noms.filter(n => TM[t.id][n] && TM[t.id][n].ok) : [];
  const best = o && o.meilleur ? o.meilleur : (TM ? (noms.map(n => TM[t.id][n].meilleur).find(Boolean) || null) : null), aVenir = !o || o.aVenir;
  const bests = o && o.meilleurs && o.meilleurs.length ? o.meilleurs : (TM ? (noms.map(n => TM[t.id][n].meilleurs).find(l => l && l.length) || []) : []), titre = o && o.titre;
  const st = bests.includes(moi) ? "exclusif" : o && o.ok ? "moi" : qui.length ? "autres" : "a-gagner";
  const P = PAL_UNIV[t.univers] || ["#333", "#777", "#ddd"], [s0, i0] = t.gain[0], mois = MOIS_L[t.mois - 1];
  // relecture jeu-joueur (25/11) : un mois fini raté le dit (« ✗ Manqué (80 / 120) »), le mois en cours aussi (« ⏳ En cours · 37 / 120 »)
  const pc = o && o.c > 1 ? o.p + " / " + o.c : o && o.txt ? o.txt : "";
  const pied = st === "a-gagner" ? (aVenir ? "<span>🎁 " + t.gain.length + " objets à gagner</span>" + '<span class="cc-lock" aria-label="pas encore ouvert">🔒</span>'
      : o && o.etat === "fini" ? '<span class="cc-rate">✗ Manqué' + (pc ? " (" + esc(pc) + ")" : "") + "</span>"
      : anneauProg(o && o.c ? o.p / o.c : 0, P[2]) + "<span>⏳ En cours" + (pc ? " · " + esc(pc) : "") + "</span>")
    : st === "exclusif" ? "<span>🌟 <b>" + esc(titre || "Meilleur du mois") + "</b></span>" + pastillesPilotes(qui)
    : st === "moi" ? "<span><b>✓ Gagné</b>" + (best ? " · 🌟 " + esc(best.nom) : "") + "</span>" + pastillesPilotes(qui)
    : (o && o.c > 1 && o.p ? anneauProg(o.p / o.c, P[2]) + "<span>" + esc(o.txt || o.p + " / " + o.c) + "</span>" : "<span>Déjà à " + esc(qui.join(", ")) + "</span>") + pastillesPilotes(qui);
  return '<button type="button" class="cc cc-m ' + st + (aVenir ? " a-venir" : "") + '" data-monde="' + t.id + '" style="--ma:' + P[0] + ";--mb:" + P[1] + ";--macc:" + P[2] + ";--ma-r:" + P[0] + ";--mb-r:" + P[1] + '">' +
    '<span class="cc-in"><span class="cc-art"><svg class="cc-deco" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + decorUnivers(t.univers) + "</svg>" +
    (st === "exclusif" ? '<span class="cc-projo" aria-hidden="true"></span><span class="cc-socle" aria-hidden="true"></span>' : '<span class="cc-halo" aria-hidden="true"></span>') +
    '<span class="cc-ecu">' + icoMonde(t) + '</span><span class="cc-mois">' + esc(MOIS[t.mois - 1]) + '</span><span class="cc-petits">' + t.gain.slice(1).map(([s, i]) => svgObjet(s, i, 20)).join("") + "</span>" + ccVraiObjet(s0, i0, moi) +
    (st === "exclusif" ? LAURIERS : "") + "</span>" +
    '<span class="cc-ruban">' + esc(nomMonde(t)) + '</span><span class="cc-txt"><small>' + (o && o.trophee && !aVenir ? esc(o.trophee.ico + " " + o.trophee.nom) + " · objectif commun" : "Objectif commun du grand jeu " + esc(deMois(mois))) + '</small><span class="cc-pied">' + pied + "</span></span></span>" +
    (st === "moi" ? '<span class="cc-coche">✓</span>' : "") + (st === "exclusif" ? etoileCC() : "") + "</button>";
}
/** 🖼️ v23.95 : le grand objet d'une carte de monde = le VRAI objet (vignetteObjet), dans le cadre de l'ancienne icône (.obj : silhouette tant qu'il est à gagner,
 *  flou s'il est à un autre, net une fois à toi) ; les petites pastilles de 20 px du coin gardent leur icône (trop petites pour un vrai dessin) */
function ccVraiObjet(s, id, moi) {
  let e = {}; try { e = moi ? equipDe(moi) : {}; } catch (er) { e = {}; }
  return '<span class="obj cc-vrai cc-vrai-' + s + '" aria-hidden="true">' + vignetteObjet(s, id, moi || "", e) + "</span>";
}
/** ❓ (Théo, 16/12/2026 : « moins de pavés… soit réduire beaucoup, soit mettre un point d'interrogation ») : sous un titre d'onglet, une ligne courte ;
    l'explication complète derrière un petit « ? » (ouverte ou fermée le temps de l'appli). Test : outils-tests/tpaves.js */
const INFO_Q = {};
function infoQ(id, court, long) {
  const o = !!INFO_Q[id];
  return '<p class="info info-q"><span>' + court + '</span> <button type="button" class="jx-q info-q-b" data-infoq="' + id + '" aria-expanded="' + o + '" aria-label="En savoir plus">?</button></p>' +
    '<p class="info info-plus" data-infoq-t="' + id + '"' + (o ? "" : " hidden") + ">" + long + "</p>";
}
document.addEventListener("click", e => { const b = e.target && e.target.closest && e.target.closest("[data-infoq]"); if (!b) return; const id = b.dataset.infoq; INFO_Q[id] = !INFO_Q[id];
  document.querySelectorAll('[data-infoq="' + id + '"]').forEach(x => x.setAttribute("aria-expanded", String(INFO_Q[id]))); document.querySelectorAll('[data-infoq-t="' + id + '"]').forEach(x => { x.hidden = !INFO_Q[id]; }); });
function htmlMondes(apercu, noms, moi) {
  const TM = apercu ? null : etatTropheesMondes(), mes = TM && moi ? TROPHEES_MONDES.filter(t => TM[t.id][moi] && TM[t.id][moi].ok).length : 0;
  return '<section class="vit" id="vit-mondes"><h3 class="vit-h">🗺️ Les 12 mondes <small>un par grand jeu · chacun peut tout avoir' + (TM && moi ? " · " + mes + "/12 à toi" : "") + "</small></h3>" +
    infoQ("mondes", "Réussissez <b>ensemble</b> l'objectif du mois : chacun gagne son trophée.", "Chaque mois, réussissez <b>ensemble</b> l'objectif commun du grand jeu de l'univers : chacun gagne son trophée et ses objets d'écurie. Le <b>meilleur du mois</b> gagne en plus son <b>surnom du mois</b>, un <b>objet exclusif doré</b> 🌟 et l'<b>objet principal du monde en or</b> (🎨 Or dans l'Écurie).") +
    '<div class="cc-grille">' + TROPHEES_MONDES.map(t => htmlCaseMonde(t, apercu, noms, moi)).join("") + "</div></section>";
}

/* ---------- 🏅 Les Succès : 24 objectifs visibles (SUCCES.length) ; le dessin monte avec la difficulté (bronze, argent, or, légendaire) ---------- */
function htmlCaseSucces(x, r, moi) {
  const P = PALIERS[x.palier], premier = r.or && r.or.noms.includes(moi), aMoi = premier || r.autres.some(o => o.nom === moi), qui = r.or ? r.or.noms.concat(r.autres.map(o => o.nom)) : [];
  const st = premier ? "premier" : aMoi ? "moi" : qui.length ? "autres" : "a-faire";
  const pied = st === "a-faire" ? "<span>Personne pour l'instant</span>"
    : "<span>🥇 <b>" + esc(r.or.nom) + "</b>" + (st === "premier" ? " · toi !" : st === "moi" ? " · ✓ toi aussi" : "") + "</span>" + pastillesPilotes(qui);
  return '<button type="button" class="cc cc-s p-' + P.id + " " + st + '" data-succes="' + x.id + '">' +
    '<span class="cc-in"><span class="cc-art"><span class="cc-palier">' + P.ico + " " + esc(P.nom) + "</span>" +
    '<span class="cc-petits">' + svgObjet(x.gain[0], x.gain[1], 20) + (x.bonus ? '<span class="cc-excl" title="exclusif du premier">' + svgObjet(x.bonus[0], x.bonus[1], 20) + "</span>" : "") + "</span>" +
    '<span class="cc-medw">' + svgMedaille(x.palier, st === "premier") + '<span class="cc-emo" aria-hidden="true">' + x.ico + "</span></span></span>" +
    '<span class="cc-ruban">' + esc(x.nom) + '</span><span class="cc-txt"><small>' + esc(defSucces(x).replace("l'indice", "le " + D.marche.indices[iRef()]).replace(/^./, c => c.toUpperCase())) + '</small><span class="cc-pied">' + pied + "</span></span></span>" +
    (st === "moi" ? '<span class="cc-coche">✓</span>' : "") + "</button>"; // Théo, 11/12/2026 : plus de grande étoile qui dépasse sur un succès « en premier » (la petite étoile de la médaille et le cadre doré suffisent)
}
/* 🏅 Théo, 11/12/2026 · 24 succès : sous-onglets compacts par rareté (Tous · 🥉 · 🥈 · 🥇 · 💎), le choix est retenu sur l'appareil (versus.succesPal) */
function succesPal() { let v = ""; try { v = stock.get("versus.succesPal") || ""; } catch (e) { v = ""; } return ["1", "2", "3", "4"].includes(v) ? +v : 0; }
function choisirSuccesPal(p) { try { stock.set("versus.succesPal", String(p || "")); } catch (e) { /* mémoire indisponible : le choix dure le temps de l'écran */ } SC_PAL_MEM = p || 0; }
let SC_PAL_MEM = null;
let SC_NOM = null;   // 👆 le pilote dont on regarde les succès (null = tout le monde) ; pas gardé sur l'appareil
function palSucces() { return SC_PAL_MEM === null ? succesPal() : SC_PAL_MEM; }
function htmlSucces(apercu, noms, moi) {
  const R = {}; SUCCES.forEach(x => { R[x.id] = apercu ? { or: null, autres: [], tous: [] } : rangsSucces(x.id); });
  const nb = n => ({ or: SUCCES.filter(x => R[x.id].or && R[x.id].or.noms.includes(n)).length, tous: SUCCES.filter(x => (R[x.id].or && R[x.id].or.noms.includes(n)) || R[x.id].autres.some(o => o.nom === n)).length });
  // 👆 Théo, 12/12/2026 : toucher un nom du tableau = SES succès (filtre, nom bien visible) ; toucher à nouveau = tout le monde
  if (SC_NOM && (apercu || !noms.includes(SC_NOM))) SC_NOM = null;
  const aLui = (x, n) => !!(R[x.id].or && R[x.id].or.noms.includes(n)) || R[x.id].autres.some(o => o.nom === n);
  const tab = apercu ? "" : '<div class="ex-tab"><small class="ex-leg">👆 un nom = ses succès · réussis · dont en premier</small>' + noms.slice().sort((a, b) => nb(b).tous - nb(a).tous || nb(b).or - nb(a).or).map(n => { const c = nb(n); return '<button type="button" class="' + (SC_NOM === n ? "on" : "") + '" data-sc-nom="' + esc(n) + '" aria-pressed="' + (SC_NOM === n) + '" style="--c:' + couleur(n) + '" aria-label="' + esc(n) + " : " + c.tous + " réussi" + (c.tous > 1 ? "s" : "") + ", dont " + c.or + " en premier. " + (SC_NOM === n ? "Toucher pour revoir tout le monde." : "Toucher pour voir ses succès.") + '"><em>' + esc(n) + "</em> <b>" + c.tous + "</b><i>· " + c.or + "</i></button>"; }).join("") + "</div>" +
    (SC_NOM ? '<div class="sc-filtre" style="--c:' + couleur(SC_NOM) + '" role="status">' + avatar(SC_NOM) + '<b>Succès de ' + esc(SC_NOM) + "</b><small>" + nb(SC_NOM).tous + " / " + SUCCES.length + '</small><button type="button" data-sc-nom="' + esc(SC_NOM) + '" aria-label="Revoir les succès de tout le monde">✕ Tous</button></div>' : ""); // Théo, 11/12/2026 : compteurs en plus compact (3 par ligne, une légende)
  let h = "";
  const pal = palSucces(), qui = SC_NOM || moi, aMoi = x => !apercu && qui && aLui(x, qui);   // 👆 filtré sur un pilote : les compteurs des paliers sont les siens
  const sous = '<div class="ecu-fil sc-pals" role="group" aria-label="Trier les succès par rareté">' + [[0, "Tous", SUCCES]].concat([1, 2, 3, 4].map(p => [p, PALIERS[p].ico, SUCCES.filter(x => x.palier === p)]))
    .map(([p, lib, l]) => '<button type="button" data-sc-pal="' + p + '" aria-pressed="' + (pal === p) + '" aria-label="' + esc((p ? PALIERS[p].nom : "Tous") + " : " + l.length + " succès" + (qui && !apercu ? ", " + l.filter(aMoi).length + (SC_NOM && SC_NOM !== moi ? " à " + SC_NOM : " à toi") : "")) + '">' + lib + " <small>" + (qui && !apercu ? l.filter(aMoi).length + "/" : "") + l.length + "</small></button>").join("") + "</div>";
  [1, 2, 3, 4].filter(p => !pal || p === pal).forEach(p => { const l = SUCCES.filter(x => x.palier === p && (!SC_NOM || aLui(x, SC_NOM))); if (!l.length) return;
    h += '<h4 class="vit-h4 pal-h p-' + PALIERS[p].id + '">' + PALIERS[p].ico + " " + esc(PALIERS[p].nom) + " <small>" + esc(PALIERS[p].txt) + " · " + l.length + " succès</small></h4>" + '<div class="cc-grille sc-compact">' + l.map(x => htmlCaseSucces(x, R[x.id], moi)).join("") + "</div>"; });
  if (SC_NOM && !h) h = '<p class="vide sc-vide">' + esc(SC_NOM) + (pal ? " n'a aucun succès " + esc(PALIERS[pal].nom.toLowerCase()) + " pour l'instant." : " n'a encore aucun succès.") + "</p>";
  // 🏅 Théo, 11/12/2026 : 24 succès Bourse en 2027 (12 de plus) ; plus de case « ??? 2028 » (la réserve 2028 reste dans le code, invisible)
  // 📏 17/12/2026 (Théo : « compacte le texte, enlève ce qui sert à rien ») : 2 lignes sous le titre au lieu de 3 ; « badge + objet » passe dans le « ? »
  return '<section class="vit" id="vit-succes"><h3 class="vit-h">🏅 Les succès</h3>' +
    infoQ("succes", SUCCES.length + " objectifs · " + (apercu ? "à réussir dès janvier" : (moi ? "<b>" + nb(moi).tous + "/" + SUCCES.length + "</b> à toi · " : "")) + (apercu ? " · " : "") + "🥇 le 1er l'a en doré",
      "Réussis un succès : tu gagnes son <b>badge</b> et son <b>objet</b>. Le <b>premier</b> gagne en plus la version <b>dorée</b>, son nom gravé et, s'il y en a un (la petite icône cerclée d'or en haut à droite), un <b>objet exclusif</b> que personne d'autre n'aura.") + tab + sous + h + "</section>";
}

/* ---------- 🧤 Le Gant de l'infini (direction C : cristal cosmique) ---------- */
const GANT = { gain: [["livree", "gantinfini"], ["trainee", "infinie"], ["plaque", "gantinfini"], ["livree", "chrome"], ["plaque", "remontada"]] };   // 🧤 15-16/12/2026 (Théo : « pas assez beau pour 6 pierres ») : + la livrée et la plaque émaillée « Gant de l'infini » (or, N4), en tête ; Chrome et Remontada (plaque retirée) gardés (règle d'honneur)
const PIERRES = [
  { id: "victoire", c: "#9B5CFF", nom: "Pierre de la victoire", def: "gagner un mois" },
  { id: "indice", c: "#3D8BFF", nom: "Pierre de l'indice", def: "3 mois devant l'indice dans la saison" },
  { id: "carte", c: "#FF3B4E", nom: "Pierre de la carte", def: "marquer des points avec une carte" },
  { id: "pari", c: "#FFD23D", nom: "Pierre de l'audace", def: "gagner un 🎲 Pari contre le leader du championnat (celui en tête au départ du mois, donc dès février)" },
  { id: "tenace", c: "#2FD16A", nom: "Pierre de la ténacité", def: "3 mois d'affilée sans finir dernier" },
  { id: "retour", c: "#FF8A2B", nom: "Pierre du retour", def: "finir dernier un mois, puis gagner un mois plus tard" }
];
function htmlGant(apercu, noms, moi, y) {
  const G = apercu ? {} : etatGantVie(), g = (moi && G[moi]) || { p: [0, 0, 0, 0, 0, 0], n: 0 }, idx = D.marche.indices[iRef()];   // 🧤 gardé à vie (Théo, 15/12/2026) : toutes les saisons jouées
  const prem = apercu ? [] : Object.keys(G).filter(n => G[n].premier);
  return '<section class="vit" id="vit-gant"><h3 class="vit-h">🧤 Le Gant de l\'infini <small>gardé à vie · tout le monde peut le compléter</small></h3>' +
    '<div class="gant' + (g.n === 6 ? " complet" : "") + '"><div class="gant-h">' + svgGant(g.n, g.p) + '<div class="gant-t"><span class="gant-n"><b>' + g.n + "</b> / 6 pierres" + (g.n === 6 ? " · complet !" : "") + (g.premier ? ' <span class="gant-1er">🥇 1er</span>' : "") + "</span>" +
    "<small>Une pierre allumée le reste pour toujours, d'une saison à l'autre. Chaque pierre allumée brille aussi sur ta voiture en course.</small></div></div>" +
    '<ol class="pierres">' + PIERRES.map((pi, i) => '<li class="' + (g.p[i] ? "on" : "") + '" style="--pc:' + pi.c + '"><i aria-hidden="true"></i><span><b>' + esc(pi.nom) + "</b><small>" + esc(pi.def.replace("l'indice", "le " + idx)) + (g.p[i] ? " · ✓ " + esc(moisLong(g.p[i])) : "") + "</small></span></li>").join("") + "</ol>" +
    (apercu ? "" : '<div class="gant-autres"><small>Les autres pilotes (combien de pierres) :</small>' + noms.filter(n => n !== moi).map(n => '<span class="nmp" style="--c:' + couleur(n) + '"><i></i>' + esc(n) + " <b>" + ((G[n] || { n: 0 }).n) + "</b>/6" + (G[n] && G[n].premier ? " 🥇" : "") + "</span>").join("") + "</div>") +
    '<p class="gant-r">🎁 Gant complet : ' + esc(libGains(GANT.gain)) + "." + (prem.length ? " 🥇 1er à le finir : " + esc(prem.join(" et ")) + "." : "") + "</p>" + (!apercu && g.n === 6 ? '<div class="btn-row">' + btnEquiper(...GANT.gain[0]) + "</div>" : "") + "</div></section>";
}

/* ---------- 💎 Les Légendes : un seul gagnant au monde ---------- */
/* v22.41 (Théo, 08/12/2026) · 🏁 Bourse : 👑 Premier millionnaire · 🌿 Premier champion · 🥇 Le Doublé · 🔥 Remontada · 🔮 Le Devin ;
   🎮 Jeux (🎖️ Butin) : 🎅 Roi de Noël 2026 · 🎫 Ticket d'or (caché jusqu'à octobre) · 🎩 Grand Chelem · 🕵️ Détective 2027 · 🗺️ Explorateur · ⭐ La Perfection.
   Le 🗳️ Coup de la saison est supprimé (Théo : « ça alourdit l'appli pour pas grand-chose »). Chaque carte : nom, condition, ce qu'elle rapporte (aperçu FLOU
   tant qu'elle n'est pas gagnée, comme la récompense du grand jeu), et le gagnant (sinon « Un seul gagnant »).
   🔒 UN SEUL DRAPEAU : LEG_NOUV_JOUEURS. Tant qu'il vaut false, les 7 nouvelles cartes ne se voient que de l'admin (hors « vue joueur ») ; true après l'OK de Théo sur captures. */
const LEG_NOUV_JOUEURS = true;
function legNouvVisible() { try { return LEG_NOUV_JOUEURS || (adminActif() && !vueJoueur()); } catch (e) { return false; } }
/** l'aperçu de la récompense : la plaque émaillée et la traînée, floues tant que la Légende n'a pas de gagnant */
function htmlGainLegende(gains, pris, moi) {
  let h = "";
  try { const nom = moi || (D.personnes[0] || {}).nom || "", e = nom ? equipDe(nom) : {};
    gains.forEach(([sl, id]) => { h += '<span class="lg-gi lg-gi-' + sl + '">' + (sl === "plaque" ? '<span class="pq-pe">' + plaqueEmail(id, { deux: true, max: 9 }) + "</span>" : vignetteItem(sl, id, nom, e)) + "</span>"; }); }
  catch (er) { h = ""; }
  return h ? '<span class="lg-gn' + (pris ? "" : " lg-flou") + '"' + (pris ? "" : ' title="Aperçu flou : il se dévoile à son gagnant"') + ' aria-hidden="true">' + h + "</span>" : "";
}
function htmlLegendes(apercu, noms, moi, part) {   // part : "jeux" = les Légendes des jeux (🎖️ Butin) ; sinon, avec la vitrine, celles de la Bourse
  const jeux = part === "jeux", sepa = jeux || vitOn(), nouv = legNouvVisible();
  const pm = apercu ? null : premierMillionVrai(), ch = apercu ? null : detenteur(CHAMPION_EX.id), tk = apercu ? [] : gagnantsTicket().slice(0, 1);
  const champions = apercu ? [] : anneesSaison().map(y => { const c = championnat(y); return c.complete && c.classement[0] ? { y, nom: c.classement[0] } : null; }).filter(Boolean);
  const carte = (id, ico, nom, cond, gains, qui, quand, extra, apercuGain, etat) => { const noms = qui ? String(qui).split(" et ") : [];
    return '<div class="lg lg-' + id + (qui ? " prise" : "") + (moi && noms.includes(moi) ? " a-moi" : "") + '" data-lg="' + id + '"' + (id === "ticket" ? ' id="vit-tickets"' : "") + ">" +
    '<span class="lg-i" aria-hidden="true">' + ico + '</span><div class="lg-t"><b>' + esc(nom) + "</b><small>" + esc(cond) + '</small><span class="lg-o">🎁 ' + esc(libGains(gains)) + "</span>" + (extra || (!qui && etat ? '<span class="lg-x lg-et">' + esc(etat) + "</span>" : "")) + "</div>" +
    '<div class="lg-q">' + (qui ? noms.map(n => '<span class="lg-nom" style="--c:' + couleur(n) + '">' + esc(n) + "</span>").join("") + "<small>" + esc(quand || "pour toujours") + "</small>" : "") + "</div>" +
    (apercuGain || "") + "</div>"; };
  /* les Légendes de la Bourse en plus du Premier champion (EXCLUSIFS légendaires, figées par le serveur) */
  const cBourse = () => LEGENDES_BOURSE.map(x => { const d = apercu ? null : detenteur(x.id), g = gainsSecret(x);
    return carte(x.id, x.ico, x.nom, defSucces(x), g, d ? d.nom : null, d ? moisLong(d.k) : "", "", htmlGainLegende(g, !!d, moi), apercu ? "" : etatLegende(x.id, moi)); }).join("");
  /* les Légendes des jeux (serveur : Legendes.js) */
  const cJeux = () => LEGENDES_JEUX.map(x => { const v = apercu ? null : legendeJeux(x.id);
    const quand = !v ? "" : x.id === "chelem" ? "3e chelem en " + moisLong(v.mois) : x.id === "detective" ? v.bonnes + " bonne" + (v.bonnes > 1 ? "s" : "") + " réponse" + (v.bonnes > 1 ? "s" : "") + " en 2027"
      : x.id === "explorateur" ? (typeof dureeChrono === "function" ? dureeChrono(v.s) : Math.round(v.s / 60) + " min") + " pour les 12 fouilles et le coffre" : x.id === "reforgee" ? "coffre ouvert" + (typeof v.s === "number" && typeof dureeChrono === "function" ? " en " + dureeChrono(v.s) : "") : x.id === "perfection" ? String(v.total).replace(".", ",") + " points sur " + (v.mois || 11) * 100 : "";
    let extra = "";
    if (x.id === "chelem" && !v && !apercu) { const C = (typeof JXS !== "undefined" && JXS.r && !JXS.r.exemple && JXS.r.legendes && JXS.r.legendes.chelemCompte) || {}, l = Object.keys(C).filter(n => C[n] > 0).sort((a, b) => C[b] - C[a]);
      if (l.length) extra = '<span class="lg-x">En course : ' + l.map(n => esc(n) + " " + C[n] + "/3").join(" · ") + "</span>"; }
    if (x.id === "reforgee" && !v && !apercu) { const P = typeof JXS !== "undefined" && JXS.r && !JXS.r.exemple && JXS.r.legendes && JXS.r.legendes.reforgeeProv;   // ⏱️ le plus rapide, pas encore définitif (serveur : Legendes.js)
      if (P && Array.isArray(P.noms) && P.noms.length) extra = '<span class="lg-x">⏱️ En tête (provisoire) : ' + P.noms.map(esc).join(" et ") + (typeof P.s === "number" && typeof dureeChrono === "function" ? " en " + dureeChrono(P.s) : "") + "</span>"; }
    return carte(x.id, x.ico, x.nom, x.def, x.gains, v ? v.noms.join(" et ") : null, quand, extra, htmlGainLegende(x.gains, !!v, moi), apercu ? "" : "Encore ouverte"); }).join("");
  /* 🎫 16/12/2026 (Théo : « chaque carte montre l'image floue de sa récompense ») : la plaque Ticket d'or, TRÈS floue tant que personne ne l'a trouvée
     (comme le Premier millionnaire : un objet secret, « ??? » dans 🎁 Objets), nette chez son gagnant. Même verrou de date qu'avant (tkOk, plus bas). */
  const ticket = carte("ticket", "🎫", "Ticket d'or", "un seul ticket d'or caché dans les tablettes de la 🍫 Chocolaterie (octobre)", GAINS_TICKET, tk.length ? tk[0].nom : null, tk.length && tk[0].j ? "trouvé dans sa tablette" : "", "",
    htmlGainLegende([GAIN_TICKET], !!tk.length, moi).replace(" lg-flou", " lg-flou lg-tres-flou"));
  const tkOk = (() => { try { return (adminActif() && !vueJoueur()) || ticketVisible(); } catch (e) { return false; } })();   /* v22.14 (Théo, 04/12) : l'admin le voit tout de suite ; les joueurs à partir du mois de la 🍫 Chocolaterie (puis pour toujours : la Légende garde son gagnant) */   /* v22.08 (relecture jeu-code-donnees) : le 🎫 Ticket d'or est une règle de 2027, rien avant l'heure */
  if (jeux) { let roi = null; try { roi = typeof aventRoiNoel === "function" ? aventRoiNoel() : null; } catch (e) { roi = null; }
    /* 🎅 16/12/2026 : l'image de sa récompense aussi, sur le modèle du Roi des Failles : floue tant qu'il n'y a pas de roi, et SEULEMENT quand le calendrier
       la montre déjà floue à tous (avRoiFlouVisible, avant le 25) ; nette une fois le roi connu (dès le 25/12/2026) */
    let gRoi = ""; try { gRoi = roi ? htmlGainsRoiNoel(roi, true) : typeof avRoiFlouVisible === "function" && avRoiFlouVisible() ? htmlGainsRoiNoel(moi, false) : ""; } catch (e) { gRoi = ""; }
    const cRoi = carte("roi", "🎅", "Roi des jeux de Noël 2026", "le plus de points aux jeux du calendrier de l'Avent, au 24 décembre", roi ? GAINS_ROI : [], roi || null, roi ? "pour toujours" : "", "", gRoi ? '<div class="lg-gr">' + gRoi + "</div>" : "").replace('<span class="lg-o">🎁 </span>', '<span class="lg-o">🎁 des objets uniques, révélés le 25 décembre</span>');   // rien du roi ne fuit avant le 25
    let cRoiFa = "";   // 👑 Roi des Failles 2027 (Théo, 09/12/2026) : récompenses floues tant qu'il n'est pas couronné (verrou FA_ROI_JOUEURS)
    if (faRoiOuvert()) { const rf = apercu ? null : faRoiNom();
      cRoiFa = carte("roifailles", typeof svgCouronneFracturee === "function" ? svgCouronneFracturee(30) : "👑", "Roi des Failles 2027", "le plus de points aux jeux de la guerre des Failles (Avent 2027), au 24 décembre 2027 à 23 h 59", GAINS_ROI_FA, rf, rf ? "pour toujours" : "", "",
        '<div class="lg-gr">' + htmlGainsRoiFa(rf || moi, !!rf) + "</div>", apercu ? "" : "Décembre 2027").replace('<span class="lg-o">🎁 ', '<span class="lg-o">🎁 Couronne fracturée + '); }
          return '<section class="vit" id="vit-legendes-jeux"><h3 class="vit-h">💎 Les Légendes des jeux <small>un seul gagnant au monde, pour toujours</small></h3>' +
      (nouv ? infoQ("legj", "💎 Récompense floue tant que personne ne l'a gagnée.", "Objets uniques : une fois gagnés, plus personne ne les aura. Récompense <b>floue</b> jusqu'au premier gagnant.") : "") +
'<div class="lg-l">' + cRoi + cRoiFa + (tkOk ? ticket : "") + (nouv ? cJeux() : "") + "</div></section>"; }
  return '<section class="vit" id="vit-legendes"><h3 class="vit-h">💎 Les Légendes <small>un seul gagnant au monde, pour toujours</small></h3>' +
    infoQ("legb", "💎 Récompense floue tant que personne ne l'a gagnée.", "Objets uniques : une fois gagnés, plus personne ne les aura." + (nouv ? " Récompense <b>floue</b> jusqu'au premier gagnant." : "") + (sepa ? " Celles des jeux (🎅 Roi de Noël" + (nouv ? ", 🎩 Grand Chelem, 🕵️ Détective, 🗺️ Explorateur, ⭐ Perfection, 🏆 Coupe reforgée" : "") + (tkOk ? ", 🎫 Ticket d'or" : "") + ") sont dans 🎮 Jeux › 🎖️ Butin." : "")) + '<div class="lg-l">' +
    carte("million", "👑", "Premier millionnaire", "le premier du groupe à atteindre 1 000 000 € de patrimoine financier", GAINS_MILLION, pm ? pm.nom : null, pm ? "pour toujours" : "", "", htmlGainLegende(GAINS_MILLION, !!pm, moi).replace(" lg-flou", " lg-flou lg-tres-flou")) +   /* 09/12 (Théo) : ce qui est à gagner se voit, mais TRÈS flou */
    carte("champion", "🌿", "Premier champion", "remporter la première saison complète", gainsSecret(CHAMPION_EX), ch ? ch.nom : null, ch ? moisLong(ch.k) : "",
      champions.length ? '<span class="lg-x">🏆 ' + champions.map(c => "Saison " + numeroSaison(c.y) + " : " + esc(c.nom)).join(" · ") + "</span>" : "", htmlGainLegende(gainsSecret(CHAMPION_EX), !!ch, moi)) +   /* 09/12 (Théo) : sa récompense aussi, floue */
    (nouv ? cBourse() : "") +
    (sepa ? "" : (ticketVisible() ? ticket : "") + (nouv ? cJeux() : "")) +   /* v22.14 (Théo, 04/12) : le ticket caché aux joueurs avant le mois de la 🍫 Chocolaterie */
    "</div></section>";
}
function htmlTitres(apercu, y) {
  const C = apercu ? {} : etatTitres(y), moi = moiPilote();
  return '<section class="vit" id="vit-titres"><h3 class="vit-h">⚔️ Les titres <small>' + (vitTitresOnglet() ? "" : "à part · ") + 'ils se volent · gardés en fin de saison</small></h3>' +
    infoQ("titres", "Aucun point : l'honneur de les tenir, jusqu'à ce qu'on te les prenne.", "Recalculés à chaque mois joué. À la fin de la saison, chaque détenteur garde son titre pour toujours (plaque souvenir " + ((y || 0) >= TITRE_GENERIQUE_DES ? "« Titre " + y + " »" : "« Drapeau " + TITRES_AN + " », « Flamme " + TITRES_AN + " » ou « Fusée " + TITRES_AN + " »") + ").") +
    (yG => (G0 => Object.keys(G0).length ? '<p class="info titres-gardes">🏛️ Gardés pour toujours, saison ' + yG + " : " + TITRES.filter(c => G0[c.id]).map(c => c.ico + " <b>" + esc(G0[c.id]) + "</b>").join(" · ") + "</p>" : "")(titresGardesAn(yG)))((y || 0) > TITRES_AN ? y - 1 : TITRES_AN) + '<div class="cour-l">' +
    TITRES.map(c => {
      const o = C[c.id], vide = apercu ? "À prendre dès janvier" : "Personne pour l'instant";
      return '<div class="cour' + (detientTitre(o, moi) ? " a-moi" : "") + (o ? "" : " libre") + '" data-cour="' + c.id + '" style="--c:' + (o ? couleur(o.nom) : "var(--rule)") + ";--tc:" + c.c + '"><span class="cour-i" aria-hidden="true">' + emblemeTitre(c.id) + '</span><div class="cour-t"><b>' + esc(c.nom) + "</b><small>" + esc(c.def) + "</small></div>" +
        '<div class="cour-q">' + (o ? '<b>' + esc(o.nom) + "</b><small>depuis " + esc(moisLong(o.depuis)) + "</small><small>" + esc(o.txt) + "</small>" : "<small>" + esc(vide) + "</small>") + "</div></div>";
    }).join("") + "</div></section>";
}
/** L'onglet Trophées : 4 sous-onglets + « à part » (titres, Coupe brisée) */
/** v21.44 : la vitrine attend la course du mois (titres, manches, badges en dépendent) */
function htmlRideauVitrine() { const k = moisSousRideau(); return '<div class="rideau-v" role="status"><span class="gp-rd-i" aria-hidden="true">🏁</span><b>Le résultat ' + esc(deMois(moisLong(k))) + " se découvre en course</b><small>Les vitrines, titres et badges se mettent à jour quand tu as regardé la course.</small>" + '<button type="button" class="btn acc" data-rideau-voir="' + Math.floor(k / 100) + '">▶ Regarder la course</button></div>'; }
function htmlVitrines() {
  if (typeof moisSousRideau === "function" && moisSousRideau()) return htmlRideauVitrine();   // v21.44 : rien du mois pas encore couru avant la course
  const apercu = !saisonJouee(), noms = D.personnes.map(p => p.nom), moi = moiPilote(), y = anneesSaison().slice(-1)[0];
  const OL = vitOnglets(), o = OL.some(z => z[0] === VIT_ONGLET) || VIT_ONGLET === "titres" ? VIT_ONGLET : OL[0][0];
  const corps = o === "succes" ? htmlSucces(apercu, noms, moi) : o === "gant" ? htmlGant(apercu, noms, moi, y) : o === "legendes" ? htmlLegendes(apercu, noms, moi) : o === "titres" ? htmlTitres(apercu, y) : htmlMondes(apercu, noms, moi);
  return (apercu ? '<div class="chauffe-b">🔥 <span>Aperçu : les trophées démarrent le 1<sup>er</sup> janvier 2027. Voici ce qui t\'attend.</span></div>' : "") +
    (premierMillionVrai() ? bandeauMillion() : "") +   /* v17.31 (Théo) : le bandeau « Premier millionnaire » n'apparaît qu'une fois le badge gagné, puis pour toujours */
    '<nav class="vit-tabs" role="tablist" aria-label="Trophées">' + OL.map(([id, ico, lib]) => '<button type="button" role="tab" data-vit="' + id + '" aria-selected="' + (o === id) + '"><span aria-hidden="true">' + ico + "</span>" + lib + "</button>").join("") + "</nav>" +
    (vitTitresOnglet() ? "" : '<div class="vit-apart"><small>À part :</small><button type="button" data-vit="titres" aria-pressed="' + (o === "titres") + '">⚔️ Titres</button><button type="button" data-vit-coupe>🏆 Coupe brisée</button></div>') + corps;   // v22.13 : en admin, la Coupe brisée (un jeu) est dans 🎮 Jeux › 🎖️ Butin
}
/** Ouvrir un succès : sa médaille (selon son palier), l'objectif, les objets, qui l'a réussi (le premier doré, puis les autres) */
function ouvrirSucces(id, de) {   // v20.83 : « de » = le pilote de la vitrine d'où l'on vient
  if (id === "million") return ouvrirCarteMillion();
  const x = SUCCES.find(z => z.id === id); if (!x) return;
  const apercu = !saisonJouee(), r = apercu ? { or: null, autres: [], tous: [] } : rangsSucces(id), moi = moiPilote(), P = PALIERS[x.palier], cc = CARTES_COLL[id] || {}, idx = D.marche.indices[iRef()];
  const premier = !!(r.or && r.or.noms.includes(moi)), dore = !!(r.or && r.or.noms.includes(de || moi));   // v20.83 : depuis une vitrine, la médaille de CE pilote (dorée s'il était le premier)
  const ov = document.createElement("div"); ov.className = "revel cc-ov sec-ov sc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  const hist = (o, med) => '<li class="h-' + med + '" style="--c:' + couleur(o.nom) + '"><span>' + (med === "or" ? "🥇" : "🏅") + "</span><div><b>" + esc(o.nom) + (med === "or" ? ' <em class="h-1er">1<sup>er</sup></em>' : "") + "</b><small>" + esc(moisLong(o.k) + (histoireSecret(id, o) ? " · " + histoireSecret(id, o) : "")) + "</small></div></li>";
  const ors = r.or ? r.or.noms.map(n => r.tous.find(o => o.nom === n) || { nom: n, k: r.or.k }) : [];
  ov.innerHTML = '<div class="rv-c cc-c sc-c p-' + P.id + '"><span class="tuto-k">🏅 Succès · ' + P.ico + " " + esc(P.nom) + "</span>" +
    '<div class="sc-grand p-' + P.id + '">' + svgMedaille(x.palier, dore) + '<span class="cc-emo">' + x.ico + "</span></div>" +
    "<h3>" + esc(x.nom) + "</h3>" + (de && !apercu ? lignePiloteSucces(x, r, de, moi) : "") + '<p class="cc-cond"><b>Objectif :</b> ' + esc(defSucces(x).replace("l'indice", "le " + idx)) + ".</p>" +
    '<ul class="sc-gains"><li>🎁 <b>Pour chacun qui réussit :</b> ' + esc(libGains([x.gain])) + "</li>" + (x.bonus ? "<li>🥇 <b>En plus, au premier seulement :</b> " + esc(libGains([x.bonus])) + " (exclusif), la version dorée et son nom gravé</li>" : "") + "</ul>" +
    (r.or ? '<p class="sec-histoire">📜 ' + esc(ligneHistoire(x, ors[0])) + '</p><ol class="sec-rangs">' + ors.map(o => hist(o, "or")).join("") + r.autres.map(o => hist(o, "arg")).join("") + "</ol>"
      : '<p class="cc-cond">' + (apercu ? "Il se joue dès janvier." : "Personne ne l'a encore réussi : le premier gagnera la version dorée et l'objet exclusif.") + "</p>") +
    (premier && cc.s ? '<p class="cc-s">📜 <i>' + esc(cc.s) + "</i></p>" : "") +
    '<div class="btn-row">' + (!apercu && reussi(id, moi) ? btnEquiper(...(premier && x.bonus ? x.bonus : x.gain)) : "") + '<button class="btn ' + (!apercu && reussi(id, moi) && btnEquiper(...x.gain) ? "ghost" : "acc") + '" type="button" data-cc="ok">Fermer</button></div></div>';
  document.body.appendChild(ov);
  const t0 = Date.now(), fermer = () => ov.remove();
  ov.addEventListener("click", e => { if (e.target === ov && Date.now() - t0 > 600) fermer(); });
  ov.querySelector('[data-cc="ok"]').addEventListener("click", fermer);
}
/** v20.83 · en haut de la fiche d'un succès ouverte depuis une vitrine : quand ce pilote l'a réussi, en premier ou non ; et toi */
function lignePiloteSucces(x, r, de, moi) {
  const o = r.tous.find(z => z.nom === de), prem = !!(r.or && r.or.noms.includes(de)), k = o ? o.k : prem ? r.or.k : null;
  if (!reussi(x.id, de)) return "";
  const qui = de === moi ? "Toi" : esc(de), quand = k ? " en " + esc(moisLong(k)) : "";
  const t = prem ? qui + " : réussi" + quand + ", <b>en premier 🥇</b>" + (x.bonus ? " (version dorée et objet exclusif)" : "") : qui + " : réussi" + quand + ", après " + esc(r.or ? r.or.nom : "le premier") + " (le premier)";
  const toi = de === moi ? "" : reussi(x.id, moi) ? " · toi aussi, tu l'as réussi." : " · toi : pas encore, l'objectif est juste en dessous.";
  return '<p class="cc-cond vt-qui">🎖️ ' + t + toi + "</p>";
}
/** (ancien nom) */
function ouvrirSecret(id) { return ouvrirSucces(id); }
function ouvrirCarteColl(id) { ouvrirSucces(id); }
function ouvrirCarteMillion() {
  const pm = premierMillionVrai(), cc = CARTES_COLL.million, mo = mondeDeNiv(4), o = pm ? [pm.nom] : [];
  const ov = document.createElement("div"); ov.className = "revel cc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  ov.innerHTML = '<div class="rv-c cc-c" style="--mc:' + mo.c + '"><span class="tuto-k">👑 Premier millionnaire</span><div class="cc-flip"><div class="cc-in"><div class="cc-dos"><span>' + mo.ico + '</span></div><div class="cc-face">' + htmlCarteColl("million", "g", o) + "</div></div></div>" +
    '<p class="cc-a">« ' + esc(cc.a) + " »</p>" + (o.length ? '<p class="pl-pris" style="--c:' + couleur(o[0]) + '">🏁 À <b>' + esc(o[0]) + "</b>, pour toujours.</p>" : "") +
    (o.includes(moiPilote()) ? '<p class="cc-s">📜 <i>' + esc(cc.s) + "</i></p>" : "") + '<div class="btn-row"><button class="btn acc" type="button" data-cc="ok">Fermer</button></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener("click", e => { if (e.target === ov) ov.remove(); });
  ov.querySelector('[data-cc="ok"]').addEventListener("click", () => ov.remove());
}
/** Un monde : sa carte en grand, le mini-jeu du mois, ses objets, qui l'a */
function ouvrirMonde(id) {
  const t = TROPHEES_MONDES.find(x => x.id === id); if (!t) return;
  const noms = D.personnes.map(p => p.nom), apercu = !saisonJouee(), moi = moiPilote(), T = apercu ? null : etatTropheesMondes(), u = univers(t.univers);
  const qui = T ? noms.filter(n => T[t.id][n].ok) : [], best = T ? noms.map(n => T[t.id][n].meilleur).find(Boolean) : null, aVenir = !T || T[t.id][noms[0]].aVenir;
  const e0 = T ? T[t.id][moi] || T[t.id][noms[0]] : {}, ex = e0.objet && ITEMS[e0.objet[0]] && ITEMS[e0.objet[0]][e0.objet[1]] ? e0.objet : null;
  const jouer = !aVenir && e0.etat === "en-cours" && typeof allerCarteMJ === "function";   // 🎮 le monde du mois : on va jouer (page Course, sur la carte)
  const ov = document.createElement("div"); ov.className = "revel cc-ov mo-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  ov.innerHTML = '<div class="rv-c cc-c mo-c"><span class="tuto-k">🗺️ Monde ' + esc(deMois(MOIS_L[t.mois - 1])) + (u ? " · " + u.drap + " " + esc(u.nom) : "") + "</span>" +
    '<div class="mo-carte">' + htmlCaseMonde(t, apercu, noms, moi) + "</div>" +
    '<p class="cc-cond">' + (e0.trophee && !aVenir ? "Trophée " + esc(e0.trophee.ico + " « " + e0.trophee.nom + " »") + " : r" : "R") + "éussissez <b>ensemble</b> l'objectif commun du <b>grand jeu</b> " + esc(deMois(MOIS_L[t.mois - 1])) + " : le trophée est alors à chacun.</p>" +
    htmlGainsMonde(t, moi) + '<ul class="sc-gains"><li>🎁 <b>Objets du monde, pour chacun :</b> ' + esc(libGains(t.gain)) + "</li><li>🌟 <b>Le meilleur du mois</b> : " + (e0.titre && !aVenir ? "le surnom du mois « " + esc(e0.titre) + " »" : "son surnom du mois") + (ex ? ", l'exclusif doré " + esc(libGains([ex])) : ", la feuille d'or sur sa carte") + " et l'objet principal du monde en or (🎨 Or dans l'Écurie).</li></ul>" +
    (!aVenir && e0.etat === "en-cours" ? '<p class="cc-cond mo-encours">🤝 <b>Objectif commun : ' + esc(e0.c > 1 ? e0.p + " / " + e0.c : e0.txt || "en cours") + "</b>, jusqu'au " + new Date(new Date().getFullYear(), t.mois, 0).getDate() + " " + esc(MOIS_L[t.mois - 1]) + ".</p>" : "") +
    (aVenir ? '<p class="cc-cond">🔒 Le grand jeu se dévoile en ' + esc(MOIS_L[t.mois - 1]) + ".</p>"
      : '<p class="cc-cond">' + (qui.length ? "✓ Déjà réussi par " + esc(qui.join(", ")) : "Personne ne l'a encore réussi") + (best ? " · 🌟 meilleur du mois : " + esc(best.nom) + (best.txt ? " (« " + esc(best.txt) + " »)" : "") : "") + ".</p>") +
    '<div class="btn-row">' + (jouer ? '<button class="btn acc" type="button" data-mo-jouer>🎮 Jouer aujourd\'hui</button>' : "") + (!aVenir && qui.includes(moi) ? btnEquiper(...t.gain[0], jouer ? "ghost" : "acc") : "") + '<button class="btn ' + (jouer ? "ghost" : "acc") + '" type="button" data-cc="ok">Fermer</button></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener("click", e => { if (e.target === ov) ov.remove(); });
  ov.querySelector('[data-cc="ok"]').addEventListener("click", () => ov.remove());
  const j = ov.querySelector("[data-mo-jouer]"); if (j) j.addEventListener("click", () => { ov.remove(); allerCarteMJ(); });
}
/** 🎁 (Théo, 09/12/2026) les objets d'un monde en petites images : FLOUES tant qu'ils ne sont pas à toi (mêmes classes que l'aperçu flou du Roi de Noël,
 *  .av-rf-o / .av-rf-i, flou CSS fixe), le nom en clair, nets une fois gagnés. Un objet secret reste « ? ». v23.95 : le vrai objet (vignetteObjet), plus l'icône générique. */
function htmlGainsMonde(t, moi) {
  let own = new Set(), eq = {}; try { own = moi ? debloques(moi) : own; eq = moi ? equipDe(moi) : {}; } catch (e) { }
  const l = t.gain.filter(([s, id]) => typeof objetRetire !== "function" || !objetRetire(s, id));
  if (!l.length) return "";
  return '<div class="av-rf-l fa-ag mo-gains" role="group" aria-label="Objets du monde : image floue tant qu\'ils ne sont pas à toi">' + l.map(([s, id]) => { const pris = own.has(s + "." + id), nom = objetMystere(s, id) ? "secret" : ITEMS[s][id];
    return '<span class="av-rf-o' + (pris ? " net" : "") + '"><span class="av-rf-i" aria-hidden="true">' + vignetteObjet(s, id, moi || "", eq) + "</span><small>" + esc(nom) + (pris ? " ✓" : "") + "</small></span>"; }).join("") + "</div>";
}
function ouvrirBadge(id) { return ouvrirMonde(id); }
function brancherVitrines(v) {
  v.querySelectorAll("[data-vit]").forEach(b => b.addEventListener("click", () => { VIT_ONGLET = b.dataset.vit; rendreTrophees(); const n = document.querySelector(".vit-tabs"); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }));
  v.querySelectorAll("[data-vit-coupe]").forEach(b => b.addEventListener("click", () => {
    if (typeof ouvrirCoupe !== "function") return;
    if (typeof coupeDonnees === "function" && coupeDonnees()) return ouvrirCoupe();
    if (typeof chargerTresors === "function") chargerTresors().then(() => { if (typeof coupeDonnees === "function" && coupeDonnees()) ouvrirCoupe(); else toast("🏆 La Coupe brisée se reconstitue avec les trésors des circuits : rien à montrer pour l'instant."); }).catch(() => toast("Coupe indisponible pour l'instant."));
  }));
  v.querySelectorAll("[data-succes]").forEach(b => b.addEventListener("click", () => ouvrirSucces(b.dataset.succes)));
  v.querySelectorAll("[data-sc-pal]").forEach(b => b.addEventListener("click", () => { choisirSuccesPal(+b.dataset.scPal); rendreTrophees(); const n = document.querySelector(".sc-pals"); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }));   // 🏅 sous-onglets par rareté (11/12/2026)
  v.querySelectorAll("[data-sc-nom]").forEach(b => b.addEventListener("click", () => { SC_NOM = SC_NOM === b.dataset.scNom ? null : b.dataset.scNom; rendreTrophees(); const n = document.querySelector("#vit-succes .ex-tab"); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }));   // 👆 les succès d'un pilote (12/12/2026)
  v.querySelectorAll("[data-monde]").forEach(b => b.addEventListener("click", () => ouvrirMonde(b.dataset.monde)));
  // v20.47 · 🎫 le ticket d'or (badges, Légendes, plaque) : chargé à partir d'octobre 2027, puis on redessine une fois
  if (saisonJouee() && typeof chargerTickets === "function" && !TICKETS && Date.now() >= TICKET_MOIS.debut.getTime()) chargerTickets().then(() => { if (TICKETS && vueActive() === "trophees" && ongletPodium() !== "gp") rendreTrophees(); }).catch(() => {});
}
/** v20.61 · 🏆 nombre d'éclats de la Coupe brisée trouvés par un pilote : un éclat = le trésor d'un circuit de la saison trouvé par lui
 *  (classement public des chercheurs, TRESORS.l[].chercheurs : qui et quand, jamais où ni quoi). null tant que les trésors ne sont pas chargés. */
function eclatsDe(nom) {
  const T = typeof TRESORS !== "undefined" && TRESORS && TRESORS.l; if (!T || (typeof TRESOR_APERCU !== "undefined" && TRESOR_APERCU)) return null;
  return T.filter(t => CAL_GP.includes(t.circuit) && (!t.saison || t.saison >= SAISON.premiere) && (t.chercheurs || []).some(x => x.nom === nom)).length;
}
/* La vitrine d'un pilote (fiche du Classement) : sa plaque, son palmarès, ses badges (médailles des succès, dorés en premier, et Légendes), sa saison (mondes, Gant, éclats, titres).
   v20.83 (Théo, 26/11) : TOUT s'explique au toucher, pour soi comme pour les autres : comment il l'a eu, et pour qui ne l'a pas, comment l'avoir. */
function vitrineFiche(nom) {
  if (typeof saisonJouee !== "function" || !saisonJouee()) return "";
  if (typeof moisSousRideau === "function" && moisSousRideau()) return htmlRideauVitrine();   // v21.44 : rien du mois pas encore couru avant la course   // v17.5 : pas de vitrine pendant le tour de chauffe (date, pas onglet)
  const pm = premierMillionVrai(), ors = exclusifsDe(nom), suiv = succesSuivantDe(nom), moi = moiPilote(), soi = nom === moi, Nom = esc(nom);
  const TM = etatTropheesMondes(), nT = TROPHEES_MONDES.filter(t => TM[t.id][nom] && TM[t.id][nom].ok).length, y = anneesSaison().slice(-1)[0], G1 = gantDe(nom), g = G1.n, C = etatTitres(y);   // 🧤 gardé à vie
  const ne = eclatsDe(nom);   // v20.61 · 🏆 combien d'éclats de la Coupe brisée ce pilote a trouvés (un nombre, jamais leur contenu)
  if (ne === null && typeof chargerTresors === "function") chargerTresors().then(() => { if (eclatsDe(nom) !== null && vueActive() === "fiche") rendreVue("fiche"); }).catch(() => {});
  const ep = new Set(badgesAffiches(nom).concat(badgesAffiches(nom, null, "jeux")).map(b => b.id)), pin = id => ep.has(id) ? '<i class="vt-pin" aria-hidden="true">📌</i>' : "", pinT = id => ep.has(id) ? (familleBadge(id) === "jeux" ? " 📌 Affiché à côté de son nom dans les classements des jeux." : " 📌 Affiché à côté de son nom au Classement.") : "";
  const il = soi ? "Tu en as " : nom + " en a ";
  const puce = (c, txt, bdg, id, cls) => '<span' + (cls ? ' class="' + cls + '"' : "") + ' style="--mc:' + c + '" data-bdg="' + esc(bdg + pinT(id)) + '">' + txt + pin(id) + "</span>";
  const puces = [puce("#B9C3CE", "🗺️ " + nT + " / 12 mondes", "🗺️ Mondes : chaque mois a son monde et son grand jeu. Quand le groupe réussit ENSEMBLE l'objectif commun du grand jeu, chacun gagne le trophée du monde et ses objets d'écurie. " + il + nT + " sur 12."),
    puce("#9B6BFF", "🧤 " + g + " / 6 pierres" + (G1.premier ? " · 1er" : ""), "🧤 Pierres du Gant de l'infini : 6 exploits, une pierre chacun (liste dans Trophées › 🧤 Gant). Une pierre allumée le reste pour toujours, d'une saison à l'autre. Les 6 allumées = le badge 🧤 Gant de l'infini et ses objets. " + il + g + " sur 6." + (G1.premier ? " 🥇 " + (soi ? "Tu as" : nom + " a") + " été le 1er du groupe à le finir." : ""), "gant")]
    .concat(ne === null ? [] : [puce("#E8B640", "🏆 " + ne + " / 12 éclats", "🏆 Éclats de la Coupe brisée : un éclat par trésor de circuit trouvé dans la saison (chasse au trésor de la page Course). " + il + ne + " sur 12.", null, "vt-eclats")])
    .concat(TITRES.filter(c => detientTitre(C[c.id], nom)).map(c => puce(c.c, c.ico + " " + esc(c.nom), c.ico + " " + c.nom + " : " + c.def + " " + (soi ? "Tu le tiens" : nom + " le tient") + " depuis " + moisLong(C[c.id].depuis) + ". Il se vole chaque mois, sans point ni objet.", "t-" + c.id)))
    .concat((G0 => TITRES.filter(c => detientTitre(G0[c.id], nom)).map(c => puce(c.c, c.ico + " " + esc(c.nom.replace(/^(Le|La) /, "")) + " " + TITRES_AN + " · pour toujours", c.ico + " " + c.nom + " " + TITRES_AN + " : " + (soi ? "tu tenais" : nom + " tenait") + " ce titre à la fin de la saison " + TITRES_AN + " : il est à " + (soi ? "toi" : "lui") + " pour toujours.", "g-" + c.id, "vt-garde")))(titresGardes()))
    .concat(titresAnGagnes(nom).map(y => puce("#E8B640", "⚔️ Titre " + y + " · pour toujours", "⚔️ Titre " + y + " : " + (soi ? "tu tenais" : nom + " tenait") + " un titre (🚩 🔥 ou 🚀) à la fin de la saison " + y + " : la plaque est à " + (soi ? "toi" : "lui") + " pour toujours.", "g-titre" + y, "vt-garde")));   // v20.84 : titres de fin de saison, gardés pour toujours
  // 🎖️ ses badges : les médailles des succès (une fiche s'ouvre) et les badges qui ne sont nulle part ailleurs (titre de champion, Légendes), expliqués en bulle
  const med = (x, premier) => '<button type="button" class="vt-med p-' + PALIERS[x.palier].id + '" data-carte-coll="' + x.id + '" title="' + esc(x.nom) + '" aria-label="' + esc(x.nom + (premier ? ", réussi en premier" : "") + " : toucher pour voir comment") + '">' + svgMedaille(x.palier, premier) + '<span class="cc-emo">' + x.ico + "</span>" + pin(premier ? x.id : "a-" + x.id) + "</button>";
  const tous = badgesPossedes(nom), a = id => tous.some(b => b.id === id), nTit = (tous.find(b => b.id === "titre") || {}).nom;
  const spe = (id, ico, t) => '<button type="button" class="vt-med vt-spe" data-bdg="' + esc(t + pinT(id)) + '" aria-label="' + esc(t) + '"><span class="cc-emo">' + ico + "</span>" + pin(id) + "</button>";
  const autres = (a("titre") ? spe("titre", "🏆", "🏆 " + nTit + " : " + (soi ? "tu as" : nom + " a") + " fini 1er du championnat à la fin d'une saison. Chaque saison, le 1er du classement final le gagne.") : "") +
    (a(CHAMPION_EX.id) ? spe(CHAMPION_EX.id, CHAMPION_EX.ico, "💎 " + CHAMPION_EX.ico + " Premier champion · Légende : " + (soi ? "tu as" : nom + " a") + " remporté la toute première saison. Un seul gagnant au monde : plus personne ne pourra l'avoir.") : "") +
    LEGENDES_BOURSE.filter(x => possede(x.id, nom)).map(x => spe(x.id, x.ico, "💎 " + x.ico + " " + x.nom + " · Légende, " + (soi ? "à toi" : "à " + nom) + " pour toujours (" + x.def + "). Un seul gagnant au monde : plus personne ne pourra l'avoir.")).join("") +   // 💎 v22.41
    LEGENDES_JEUX.filter(x => gagnantLegendeJeux(x.id, nom)).map(x => spe(x.id, x.ico, "💎 " + x.ico + " " + x.nom + " · Légende des jeux : " + (soi ? "à toi" : "à " + nom) + " pour toujours (" + x.def + "). Un seul gagnant au monde.")).join("") +
    (roiNoel(nom) ? spe("roinoel", "🎅", "💎 🎅 Roi de Noël 2026 · Légende du tour de chauffe : " + (soi ? "tu as" : nom + " a") + " eu le plus de points aux jeux du calendrier de l'Avent (décembre 2026). Un seul roi : plaque, Houx d'or et livrée « Roi de Noël » exclusives, pour toujours.") : "") +
    (etoilesNoel(nom) ? spe("etoiles", "⭐", "⭐ Étoiles de Noël : ×" + etoilesNoel(nom) + " jeu" + (etoilesNoel(nom) > 1 ? "x" : "") + " gagné" + (etoilesNoel(nom) > 1 ? "s" : "") + " au calendrier de l'Avent 2026 (1re place finale au classement du jeu, figé le 24 décembre à 23 h 59).").replace('<span class="cc-emo">⭐</span>', '<span class="cc-emo">⭐</span><small class="vt-n">×' + etoilesNoel(nom) + "</small>") : "") +
    (roiFailles(nom) ? spe("roifailles", svgCouronneFracturee(22), "💎 👑 Roi des Failles 2027 · Légende : " + (soi ? "tu as" : nom + " a") + " eu le plus de points aux jeux de la guerre des Failles (décembre 2027). Un seul roi au monde : la couronne fracturée, la plaque et la livrée « Roi des Failles », pour toujours.") : "") +   // 👑 Théo, 09/12/2026
    (etoilesFailles(nom) ? spe("etoilesfa", "🌠", "⭐ Étoiles des Failles : ×" + etoilesFailles(nom) + " jeu" + (etoilesFailles(nom) > 1 ? "x" : "") + " gagné" + (etoilesFailles(nom) > 1 ? "s" : "") + " à la guerre des Failles 2027 (1re place finale au classement du jeu, figé le 24 décembre à 23 h 59).").replace('<span class="cc-emo">🌠</span>', '<span class="cc-emo">🌠</span><small class="vt-n">×' + etoilesFailles(nom) + "</small>") : "") +
    (a("ticket") ? spe("ticket", "🎫", "💎 🎫 Ticket d'or · Légende : " + (soi ? "tu as" : nom + " a") + " trouvé LE ticket d'or dans sa tablette de la 🍫 Chocolaterie. Un seul dans toute la saison : plus personne ne pourra l'avoir.") : "");
  const nB = ors.length + suiv.length + (pm && pm.nom === nom ? 1 : 0) + (autres ? autres.split("vt-spe").length - 1 : 0);
  return '<div class="vitrine">' +   // Théo, 26/11 : la plaque est montée dans l'en-tête de la vitrine (enteteFiche)
    '<div class="vt-h"><b>🗄️ La vitrine de ' + Nom + "</b><small>" + (ors.length + suiv.length) + " succès sur 12 · " + ors.length + " en premier 🥇</small></div>" +
    palmaresVitrine(nom) +
    '<div class="vt-st"><b>🎖️ ' + (soi ? "Tes" : "Ses") + " badges</b><small>" + (nB ? "touche-en un : comment " + (soi ? "tu l'as eu" : "il l'a eu") + (ep.size ? " · 📌 = affiché au Classement" : "") : "") + "</small></div>" +
    (nB ? '<div class="vt-meds">' + (pm && pm.nom === nom ? '<button type="button" class="vt-med p-legende" data-carte-coll="million" title="Premier millionnaire" aria-label="Premier millionnaire : toucher pour voir comment"><span class="cc-emo">👑</span></button>' : "") + autres + ors.map(x => med(x, true)).join("") + suiv.map(x => med(x, false)).join("") + "</div>" : '<p class="info">Pas encore de badge : chaque succès réussi (Trophées › 🏅 Succès) en donne un, et le premier qui le réussit grave son nom dessus.</p>') +
    '<div class="vt-st"><b>📈 ' + (soi ? "Ta" : "Sa") + ' saison</b><small>touche une pastille : ce qu\'elle compte</small></div><div class="vt-badges">' + puces.join("") + "</div></div>";
}
/** v20.83 · la bulle de la plaque : comment il l'a eue ; pour un autre, si tu l'as aussi ou comment l'avoir (même texte que le « ? » de l'Écurie) */
function textePlaqueVitrine(nom, id, html) {
  const moi = moiPilote(), base = ((html || "").match(/data-bdg="([^"]*)"/) || [, ""])[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  let o = null; try { o = moi ? texteOrigineItem(moi, "plaque", id) : null; } catch (e) { o = null; }
  if (nom === moi) return "🏷️ Ta plaque « " + ITEMS.plaque[id] + " » : " + (o ? o.p : base) + " Tu la changes dans " + (vitOn() ? cheminVitrine() : cheminEcurie()) + ".";
  const aMoi = moi && debloques(moi).has("plaque." + id);
  return "🏷️ " + base + (aMoi ? " Tu l'as aussi : tu peux la mettre dans " + (vitOn() ? cheminVitrine() : cheminEcurie()) + "." : o ? " " + (/^Pour l'avoir : /.test(o.p) ? o.p.replace(/^Pour l'avoir : /, "Pour l'avoir toi aussi : ") : /^Pour /.test(o.p) ? "Pour l'avoir toi aussi : " + o.p.charAt(0).toLowerCase() + o.p.slice(1) : "Pour toi : " + o.p) : "");   // relecture 16/12 : jamais « Pour toi : Pour le pilote… »
}
/* Animations du showroom : la voiture démarre au klaxon, rebondit quand on change un objet */
function demarrer(v) {
  if (v && v.id === "garage" && V3D.gar && v.querySelector("canvas.v3d")) { V3D.gar.boost(); return; }
  if (V3D.inst && (v || document).querySelector(".showroom canvas.v3d")) { V3D.inst.boost(); return; }
  const car = (v || document).querySelector(".showroom .voiture"); if (!car || !ANIM) return;
  car.classList.remove("boost"); void car.getBoundingClientRect(); car.classList.add("boost", "roule");
  setTimeout(() => car.classList.remove("boost", "roule"), 1500);
}
function popVoiture() {
  const car = document.querySelector(".showroom .voiture"); if (!car || !ANIM) return;
  car.classList.add("pop"); setTimeout(() => car.classList.remove("pop"), 500);
}
/* Enregistrement instantané : l'écurie change tout de suite à l'écran, l'envoi part en arrière-plan,
   et tout revient comme avant (avec un message) si l'API refuse ou ne répond pas */
async function garderEcurie(msg) {   // msg : le message de réussite (la vitrine a le sien)
  const qui = ECU.nom, equip = Object.assign({}, ECU.e), avant = D.ecurie, brut = ((avant || {})[qui] || {}).equip || {};
  delete equip.vignette;
  { const ouv = debloques(qui); SLOTS.forEach(([s]) => { if (equip[s] && !ouv.has(s + "." + equip[s])) { equip[s] = BASE_ECURIE[s]; if (equip.teintes) delete equip.teintes[s]; } }); }   // 26/11 : un objet pas encore gagné ne part jamais au serveur (il retombe sur la série)
  { const ouv = debloques(qui); if (equip.maitre && !ouv.has(equip.maitre)) equip.maitre = ""; }   // v22.08 : une pièce maîtresse pas gagnée ne part jamais au serveur
  {   // 🏁🎮 v23.76 · deux plaques : chacune de sa famille, gagnée ; une plaque dorée mise TOUTE SEULE ne part pas comme un choix (« aucune » : une plus belle la remplacera)
    const ouv = debloques(qui), pj = equip.plaquej;
    equip.plaquej = pj && ITEMS.plaque[pj] && ouv.has("plaque." + pj) && (pj === BASE_ECURIE.plaque || plaqueEstJeux(pj)) ? pj : BASE_ECURIE.plaque;
    if (plaqueEstJeux(equip.plaque)) equip.plaque = BASE_ECURIE.plaque;
    if (equip.plaqueAuto && equip.plaque === equip.plaqueAuto) equip.plaque = BASE_ECURIE.plaque;
    if (equip.plaquejAuto && equip.plaquej === equip.plaquejAuto) equip.plaquej = BASE_ECURIE.plaque;
    if (equip.plaqueMasquee) equip.plaque = PLAQUE_MASQUEE;   // 🚫 « Ne rien afficher » : gardé tel quel
    if (equip.plaquejMasquee) equip.plaquej = PLAQUE_MASQUEE;
    delete equip.plaqueAuto; delete equip.plaquejAuto; delete equip.plaqueMasquee; delete equip.plaquejMasquee;
  }
  if (equip.teintes) { Object.keys(equip.teintes).forEach(s => { if (equip[s] && teinteAutorisee(qui, s, equip[s], equip.teintes[s])) equip[s] = ecrireTeinte(s, equip[s], equip.teintes[s]); }); delete equip.teintes; }   // ⭐ B : l'or d'un objet de monde ne part que chez le meilleur du mois   // v20.70 · 🎨 « rayures » + or → « rayuresor » (serveur V91 : 2 à 16 lettres)
  let envoi = Object.assign({}, equip);
  if (brut.aura && envoi.aura === undefined) envoi.aura = brut.aura;
  // en aperçu admin, les améliorations restent sur l'appareil : on renvoie au serveur ses vraies valeurs, intactes
  if (apercuSaison()) { stock.set("versus.amelioApercu", equip.amelio || ""); envoi.amelio = Number(brut.amelioY) === anneeAmelio() ? brut.amelio || "" : ""; delete equip.amelio; }
  const local = Object.assign({}, brut, equip);
  if (!apercuSaison()) {
    const y = anneeAmelio(), deja = amelioDe(qui, y), auj = aujNum();
    local.amelios = Object.assign({}, brut.amelios || {}, { [y]: { s: equip.amelio || "", t: deja.t.slice(0, deja.s.length).concat(Array(Math.max(0, (equip.amelio || "").length - deja.s.length)).fill(auj)) } });
    delete local.amelio; delete local.amelioY; delete local.amelioT;
  }
  D.ecurie = Object.assign({}, avant, { [qui]: Object.assign({}, (avant || {})[qui], { equip: local }) });
  MEMO_SAISON = { d: null, m: {} }; ECU = null;
  toast(SOURCE !== "api" ? "Aperçu : écurie gardée sur cet appareil seulement." : simulation() ? "👁️ Simulation : écurie gardée pour voir, rien n'est envoyé." : msg || "Écurie enregistrée 🏎️"); rendreTrophees();
  if (SOURCE !== "api" || simulation()) return;
  const rep = await posterAdmin({ action: "ecurie", personne: qui, equip: envoi });
  if (rep.ok) { if (rep.ecurie) { D.ecurie = rep.ecurie; MEMO_SAISON = { d: null, m: {} }; } }
  else { D.ecurie = avant; MEMO_SAISON = { d: null, m: {} }; ECU = null; toast((rep.message || "Enregistrement impossible.") + " Ton écurie est revenue comme avant."); rendreTrophees(); }
}
function brancherSaison(v) {
  v.querySelectorAll("[data-pod]").forEach(b => b.addEventListener("click", () => { ETAT.podium = b.dataset.pod; ECU_NOUV = null; if (b.dataset.pod === "stand") { const r = rappelCartes(); if (r && !kOuvertPour(saisonCourante())) choisirSaison(r.y); } garder(); rendreTrophees(); }));
  v.querySelectorAll("[data-saison]").forEach(b => b.addEventListener("click", () => { GP_CHAUFFE = false; choisirSaison(+b.dataset.saison); rendreTrophees(); }));
  v.querySelectorAll(".s-ysel").forEach(s => s.addEventListener("change", () => { GP_CHAUFFE = false; choisirSaison(+s.value); rendreTrophees(); }));   // J3 : le sélecteur compact
  const y = saisonCourante();
  const o = ongletPodium();
  if (typeof majPastilleMJ === "function") majPastilleMJ();   // 🎮 pastille du mini-jeu du jour (js/9-minijeux.js)
  if (o === "defis") brancherVitrines(v);
  if (typeof annoncerNouveauxObjets === "function") setTimeout(annoncerNouveauxObjets, 400);   // v22.07 · ✨ la bulle « Nouveau »
  if (o === "gp") { const yg = yCourseGP(y); brancherGP(v, yg); const dp = v.querySelector("#pts-det"); dessinerChampionnat(yg); if (dp) dp.addEventListener("toggle", () => { ETAT.ptsOuvert = dp.open ? "1" : "0"; garder(); }); }
  if (o === "stand") brancherStand(v, y);
  v.querySelectorAll("[data-aller-stand]").forEach(b => b.addEventListener("click", () => { const r = rappelCartes(); if (r) choisirSaison(r.y); ETAT.podium = "stand"; garder(); rendreTrophees(); const t = document.querySelector(".pod-tabs"); if (t) t.scrollIntoView({ block: "start", behavior: "smooth" }); }));
  if (!stock.get("versus.tuto1")) { stock.set("versus.tuto1", "1"); etapesJeu().filter(e => aujNum() >= annonceEtape(e)).forEach(e => stock.set("versus.nouveaute." + e.id, "1")); }   // v17.17 (Théo) : plus de « Podium en bref » à la première ouverture
  else setTimeout(verifierRevelation, 500);
  bandesDefilantes(v); expliquerBadges(v);
  // v20.84 · étagères : les touchers (objet, « ? », 🎨, Pilote, badges, numéro) passent par un seul écouteur posé une fois (brancherEtageres)
  brancherEtageres(v); photosEtagere(v); animerEtageresVisibles(v); suivreGarderHaut(v); placerBulle(v);
  brancherGrilleEcu(v);
  const gf = v.querySelector("#garage-fermer"); if (gf) gf.addEventListener("click", () => { ECU_VOIR = null; rendreTrophees(); });
  const gk = v.querySelector("#garage-klaxon"); if (gk) gk.addEventListener("click", () => { const g = v.querySelector("#garage"); confettis(equipDe(ECU_VOIR).klaxon); demarrer(g); });
  // v20.48 · la même F1 3D que la course (piste.js) ; sans WebGL, le dessin 2D reste affiché
  // v20.80 (Théo) · bouton « Voir en 2D » : retour au dessin d'origine, choix gardé sur l'appareil (3D par défaut)
  if (ecuVue2D()) { try { if (V3D.inst) { V3D.yaw = V3D.inst.yaw(); V3D.inst.stop(); V3D.inst = null; } if (V3D.gar) { V3D.gar.stop(); V3D.gar = null; } } catch (e) { /* rien */ } }
  else {
  const s3 = v.querySelector("#sr-3d"); if (s3 && ECU) { try { monter3D(s3, ECU.nom, ECU.e); } catch (e) { /* le dessin 2D reste affiché */ } }
  const g3 = v.querySelector("#gar-3d"); if (g3 && ECU_VOIR) { try { if (V3D.gar) V3D.gar.stop(); V3D.gar = monter3D(g3, ECU_VOIR, ECU_VOIR === ECU.nom ? ECU.e : equipDe(ECU_VOIR), true); } catch (e) { /* idem */ } }
  }
  v.querySelectorAll("[data-ecu-vue]").forEach(b => b.addEventListener("click", () => { try { stock.set("versus.ecuVue", ecuVue2D() ? "3d" : "2d"); } catch (e) { /* rien */ } rendreTrophees(); }));
  const kl = v.querySelector("#ecu-klaxon"); if (kl) kl.addEventListener("click", () => { confettis(ECU.e.klaxon); demarrer(v); });
  const g = v.querySelector("#ecu-garder"); if (g) g.addEventListener("click", garderEcurie);
  brancherHasardEcu(v);
  brancherPilote(v);
  v.querySelectorAll("[data-regles]").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); ouvrirRegles(a.dataset.regles); }));
  const rb = v.querySelector("#regles-ouvrir"); if (rb) rb.addEventListener("click", () => ouvrirRegles());
}
/** v21.38 · « Mon portrait » : l'éditeur se redessine à chaque toucher (aperçu tête + F1 compris), à la même place, rangées défilées comprises */
function majPortrait(dlg) {
  const old = dlg.querySelector("#tp"); if (!old || !ECU) return;
  const xs = [...old.querySelectorAll(".tp-o")].map(x => x.scrollLeft), t = document.createElement("div"); t.innerHTML = htmlPilote(ECU.nom, ECU.e);
  const n = t.firstElementChild; old.replaceWith(n); n.querySelectorAll(".tp-o").forEach((x, i) => { if (xs[i]) x.scrollLeft = xs[i]; });
  brancherPilote(dlg);
}
/* Éditeur de tête : on ne redessine que l'éditeur et l'avatar du showroom (pas la voiture), pour rester fluide */
function brancherPilote(v) {
  const tp = v.querySelector("#tp"); if (!tp) return;
  const dlg = tp.closest(".regles.portrait");
  const maj = dlg ? () => majPortrait(dlg) : () => majEcurie(["pilote", "fond"], tp, true);   // v20.84 : la ligne Pilote (et l'éditeur) et les avatars ; pas la voiture, pour rester fluide
  tp.querySelectorAll("[data-pmode]").forEach(b => b.addEventListener("click", () => { ECU.e.pilote = b.dataset.pmode; maj(); }));
  tp.querySelectorAll("[data-acc-choix]").forEach(b => b.addEventListener("click", () => { ECU.e.accessoire = b.dataset.accChoix; maj(); }));   // 🎭 09/12
  tp.querySelectorAll("[data-portrait]").forEach(b => b.addEventListener("click", () => { ECU.e.tete = b.dataset.portrait; ECU.e.pilote = "tete"; maj(); }));
  tp.querySelectorAll("[data-tp]").forEach(b => b.addEventListener("click", () => { const t = decodeTete(ECU.e.tete); if (b.dataset.tp === "cheveux" && t.barbeC === t.cheveux) t.barbeC = +b.dataset.v; t[b.dataset.tp] = +b.dataset.v; ECU.e.tete = encodeTete(t); if (ECU.e.pilote !== "tete") ECU.e.pilote = "tete"; maj(); }));
  const r = tp.querySelector("#tp-reset"); if (r) r.addEventListener("click", () => { if (!confirm("Remettre ta tête par défaut ? (ta voiture ne change pas)")) return; ECU.e.tete = presetTete(ECU.nom); ECU.e.pilote = "tete"; maj(); });
  tp.querySelectorAll("[data-slot-mettre]").forEach(b => b.addEventListener("click", () => { const t = (ECU.e.tetes || [])[+b.dataset.slotMettre]; if (t) { ECU.e.tete = t; ECU.e.pilote = "tete"; maj(); } }));
  tp.querySelectorAll("[data-slot-garder]").forEach(b => b.addEventListener("click", () => { const l = (ECU.e.tetes || []).slice(); while (l.length < 4) l.push(""); l[+b.dataset.slotGarder] = ECU.e.tete; ECU.e.tetes = l; maj(); toast("Tête gardée dans l'emplacement " + (+b.dataset.slotGarder + 1) + " (pense à Enregistrer)."); }));
}

