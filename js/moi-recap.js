/* ============================================================
   MOI · 📒 RÉCAP ANNUEL (décisions de Théo du 10/12/2026, demande de Kévin)
   Un récap PAR ANNÉE, personnel, calculé SUR CET APPAREIL à partir du fichier de la personne (rien n'est envoyé).
   v24.92 (Théo, 02/01/2027 : « tableau de bord ») : des petits graphiques au lieu des textes : performance de la bourse, gagné et versé,
   mois par mois, toi et le S&P 500, ce que chaque enveloppe a rapporté, le prêt. « Et si ? » reste, replié tout en bas.
   v25.01 (Théo, 02/01/2027 : « trop de texte, plus de graphiques ») : l'année en 4 colonnes, la CARTE « moi face aux marchés » (risque et résultat, avec mes enveloppes),
   la pire baisse de chaque enveloppe, et « Et si ? » en barres (une pastille par enveloppe ; le détail d'une ligne au toucher).
   Départ personnel : le serveur peut donner une date (recapDebut) : l'année compte à partir de là, comptes fermés à part.
            « Et si ? » : le même argent, aux mêmes dates, placé dans une AUTRE de SES enveloppes (jamais le marché) ;
               toujours dans les deux sens (l'écart à la fin ET le pire moment en chemin) ; au fil de l'eau ou d'un coup
            4) immobilier (seulement si un prêt est dans le fichier)
   Jamais un chiffre inventé : un volet ou une comparaison qui ne se calcule pas proprement ne s'affiche pas.
   Pas de fenêtre qui s'ouvre toute seule : un bandeau sur Moi › Aujourd'hui à partir du 1er janvier, et une entrée dans « Mes bilans ».
   Utilisé par moi.js (branchements : MoiRecap.bandeau, MoiRecap.boutons, MoiRecap.brancher). Dépend de : eur, pct, esc, ok, MOIS_L, ETAT, stock.
   ============================================================ */
(function () {
"use strict";
const JOUR = 864e5;
/* plafonds de versement des livrets réglementés (2026) : une comparaison « sur ton LDDS » le rappelle si elle dépasse */
/* LIVRETS RÉGLEMENTÉS « virtuels » (Théo, 10/12/2026) : seule exception voulue à « seulement ses propres enveloppes ».
   Taux fixés par l'État (jamais un indice de marché), rejoués comme un livret : intérêts au prorata des jours, taux qui change selon la période.
   Source : Journal officiel, arrêtés publiés le 28/01/2026 (taux au 01/02/2026) et le 29/07/2026 (taux au 01/08/2026) ;
   le 1,7 % / 2,7 % d'avant le 01/02/2026 est en vigueur depuis le 01/08/2025 (avant : pas de cible, rien d'inventé).
   ⚠ À COMPLÉTER chaque 1er février et 1er août : une ligne [date d'effet, taux] par livret, puis avancer TAUX_CONNUS_JUSQU. */
const TAUX_CONNUS_JUSQU = "2027-01-31";   // date jusqu'à laquelle les taux ci-dessous sont sûrs (prochaine révision le 01/02/2027)
const REGLEMENTES = [
  { id: "rA", nom: "un Livret A / LDDS", re: /livret\s*a\b|\bldds?\b|d[ée]veloppement durable/i, plafond: 22950, note: "",
    bareme: [["2025-08-01", 0.017], ["2026-02-01", 0.015], ["2026-08-01", 0.017]] },
  { id: "rLEP", nom: "un LEP", re: /\blep\b|[ée]pargne populaire/i, plafond: 10000, note: "si tu y as droit (selon tes revenus)",
    bareme: [["2025-08-01", 0.027], ["2026-02-01", 0.025]] }
];
const jourN = d => Math.round(Date.parse(d + "T12:00:00Z") / JOUR);
/** intérêts d'un euro placé du lendemain de a jusqu'à b inclus, au taux du barème (null si une partie tombe avant le barème) */
function interetBareme(L, a, b) {
  const na = jourN(a), nb = jourN(b); if (nb <= na) return 0;
  if (na + 1 < jourN(L[0][0])) return null;
  let s = 0;
  for (let i = 0; i < L.length; i++) {
    const ns = jourN(L[i][0]), ne = i + 1 < L.length ? jourN(L[i + 1][0]) : Infinity;
    const n = Math.min(nb, ne - 1) - Math.max(na + 1, ns) + 1; if (n > 0) s += n * L[i][1] / 365;
  }
  return s;
}
/** taux successifs sur une période : [0.017, 0.015, 0.017] */
function tauxPeriode(L, a, b) { const out = []; L.forEach((x, i) => { const fin = i + 1 < L.length ? L[i + 1][0] : "9999"; if (x[0] <= b && fin > a && out[out.length - 1] !== x[1]) out.push(x[1]); }); return out; }
const PLAFONDS = [[/livret\s*a\b/i, 22950], [/\bldds\b|\bldd\b|d[ée]veloppement durable/i, 12000], [/\blep\b|[ée]pargne populaire/i, 10000]];
const num = v => typeof v === "number" && isFinite(v);
const isoNum = n => { const s = String(n); return s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8); };
const ecart = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / JOUR);
const finMois = (a, m) => { const d = new Date(Date.UTC(a, m, 0)); return d.toISOString().slice(0, 10); };
const jourL = d => (+d.slice(8, 10) === 1 ? "1er" : String(+d.slice(8, 10))) + " " + MOIS_L[+d.slice(5, 7) - 1];
const jjmm = d => d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4);
const nomCourt = n => String(n || "").replace(/\s+Banque Pop\.?$/i, "").trim();
const ton = n => { const x = String(n || ""); return /^crypto/i.test(x) ? "ta " + x.charAt(0).toLowerCase() + x.slice(1) : "ton " + x; };   // ton PEA, ton assurance-vie, ta crypto
const cls = v => !num(v) || Math.abs(v) < 0.5 ? "" : v > 0 ? "up" : "down";

/** mois d'une ligne « Mois par mois » (date ISO ou « déc. 2026 ») → fin du mois ISO */
const MOISN = { "janv.": 1, "févr.": 2, "mars": 3, "avr.": 4, "mai": 5, "juin": 6, "juil.": 7, "août": 8, "sept.": 9, "oct.": 10, "nov.": 11, "déc.": 12 };
function finMoisDe(m) {
  const s = String(m || "");
  if (/^\d{4}-\d{2}/.test(s)) return finMois(+s.slice(0, 4), +s.slice(5, 7));
  const p = s.split(" "), mo = MOISN[p[0]], an = +p[1];
  return mo && an ? finMois(an, mo) : null;
}

/* ---------------------------------------------------------------
   1. LES ENVELOPPES DE L'ANNÉE, telles que le fichier les donne
   Chaque enveloppe : pts = [{d, v (valeur), c (versé cumulé), i (indice de performance)}] du point de départ à la fin de l'année,
   flux = [{d, m}] versements (+) et retraits (−) après le départ, v0/v1, verse, gain, pct, baisse (pire recul de l'indice).
   modele : "indice" (on rejoue l'argent jour par jour avec l'indice de l'enveloppe) ou "taux" (livret : intérêts au prorata du temps).
   --------------------------------------------------------------- */
/** départ personnel de l'année (donné par le serveur à la personne seule), sinon le 1er janvier */
function departPerso(Y) {
  try { const Dv = typeof D_BRUT !== "undefined" && D_BRUT ? D_BRUT : typeof D !== "undefined" ? D : null, d = Dv && Dv.recapDebut && Dv.recapDebut[Y];
    return /^\d{4}-\d{2}-01$/.test(d || "") && d.slice(0, 4) === String(Y) ? d : null; } catch (e) { return null; }
}
/** une période : 2027 = l'année entière (ouverte le 1er janvier d'après) ; 2027.5 = la mi-année, janvier à juin (ouverte le 1er juillet). v25.02, Théo ; à partir de 2027 */
const demiP = P => P % 1 !== 0, anP = P => Math.floor(P), nomP = P => (demiP(P) ? "mi-" : "") + anP(P);
function bornes(P) { const Y = anP(P), d = demiP(P), p = d ? null : departPerso(Y), fin = Y + (d ? "-06-30" : "-12-31"), finN = Y * 10000 + (d ? 630 : 1231); if (p) return { perso: true, deb: p, fin, debN: +p.replace(/-/g, ""), finN };
  return { deb: Y + "-01-01", fin, debN: Y * 10000 + 101, finN }; }

function depuisPts(e) {
  const p = e.pts; if (!p.length) return null;
  const p0 = p[0], pN = p[p.length - 1];
  e.v0 = num(p0.v) ? p0.v : 0; e.v1 = num(pN.v) ? pN.v : 0;
  e.d0 = p0.d; e.d1 = pN.d;
  if (e.fluxConnus) {
    e.verse = (num(pN.c) ? pN.c : 0) - (num(p0.c) ? p0.c : 0);
    e.gain = e.v1 - e.v0 - e.verse;
  } else { e.verse = null; e.gain = null; }
  return e;
}
/** indice : performance de l'année et pire recul (seulement les jours où l'enveloppe est investie) */
function perfIndice(e) {
  const inv = e.pts.filter(x => num(x.i) && x.i > 0 && num(x.v) && x.v > 0.5);
  e.pct = null; e.baisse = null;
  if (!inv.length) return e;
  // départ : le point de départ s'il est investi, sinon le premier jour investi (ouverture en cours d'année)
  const debut = num(e.pts[0].i) && e.pts[0].i > 0 && e.v0 > 0.5 ? e.pts[0] : inv[0];
  const finI = inv[inv.length - 1];
  e.pct = finI.i / debut.i - 1;
  let haut = debut.i, pire = 0, dH = debut.d, dP = null, dHp = null;
  inv.forEach(x => { if (x.d < debut.d) return; if (x.i > haut) { haut = x.i; dH = x.d; } const r = x.i / haut - 1; if (r < pire) { pire = r; dP = x.d; dHp = dH; } });
  e.baisse = pire < -1e-9 ? { pct: pire, du: dHp, au: dP } : { pct: 0 };
  return e;
}

function enveloppesBourse(M, Y) {
  const h = M.historique; if (!h || !h.cols || !h.rows || !h.rows.length) return { envs: [], total: null };
  const C = n => h.cols.indexOf(n), B = bornes(Y);
  const noms = (M.enveloppes || []).filter(x => x.type === "env").map(x => x.nom);
  const avant = h.rows.filter(r => r[0] < B.debN), dans = h.rows.filter(r => r[0] >= B.debN && r[0] <= B.finN);
  if (!dans.length) return { envs: [], total: null };
  const r0 = avant.length ? avant[avant.length - 1] : null, rows = (r0 ? [r0] : []).concat(dans);
  const fabrique = (id, nom, ci, cv, ca) => {
    const e = { id, nom, famille: "bourse", modele: "indice", fluxConnus: true, complet: !!r0,
      pts: rows.map(r => ({ d: isoNum(r[0]), v: num(r[cv]) ? r[cv] : null, c: num(r[ca]) ? r[ca] : null, i: ci >= 0 && num(r[ci]) && r[ci] > 0 ? r[ci] : null })) };
    let cPrec = null;   // versé cumulé : une case vide garde la valeur précédente
    e.pts.forEach(x => { if (x.c === null) x.c = cPrec; else cPrec = x.c; if (x.v === null) x.v = 0; });
    e.flux = [];
    for (let j = 1; j < e.pts.length; j++) { const m = (e.pts[j].c || 0) - (e.pts[j - 1].c || 0); if (Math.abs(m) > 0.005) e.flux.push({ d: e.pts[j].d, m }); }
    if (!e.pts.some(x => x.v > 0.5)) return null;
    return perfIndice(depuisPts(e));
  };
  const envs = [];
  [["pea", /PEA/, "PEA"], ["cto", /CTO/, "CTO"], ["av", /^AV|Assurance/i, "Assurance-vie"], ["cr", /Crypto/i, "Crypto"]].forEach(([k, re, lib]) => {
    const ci = C(k), cv = C("v_" + k), ca = C("a_" + k); if (cv < 0 || ca < 0) return;
    const e = fabrique(k, nomCourt(noms.find(x => re.test(x)) || lib), ci, cv, ca); if (e) envs.push(e);
  });
  const kv = C("v"), ka = C("a"), ki = C("ip");
  const total = kv >= 0 && ka >= 0 ? fabrique("bourse", "toute ta bourse", ki, kv, ka) : null;
  return { envs, total };
}

/** versements et retraits datés de l'épargne : [[date, k, montant]] (k = n° du livret dans epargneMois.comptes, −1 = assurance-vie épargne) */
function fluxEpargne(M) {
  const em = M.epargneMois;
  if (em && Array.isArray(em.flux)) return { liste: em.flux, douteux: new Set() };   // fichier à jour (API : epargneMois.flux)
  if (M.simple && Array.isArray(M.soldes) && em && em.comptes) {   // profil simple : les mouvements saisis dans l'appli
    const liste = [], douteux = new Set();
    M.soldes.forEach(s => { const k = em.comptes.indexOf(s[1]); if (k < 0) return; const v = +s[6] || 0;
      if (s[3] === "Versement" || s[3] === "Départ") liste.push([s[0], k, v]); else if (s[3] === "Retrait") liste.push([s[0], k, -v]);
      else if (s[3] === "Mise à jour") douteux.add(k + "|" + s[0]); });
    return { liste, douteux };
  }
  return null;
}
/** indice mensuel (Dietz modifié : un versement compte au prorata des jours qu'il a passés dans le mois) */
function indiceMensuel(e) {
  let I = 100; e.pts[0].i = e.v0 > 0.5 ? 100 : null;
  for (let j = 1; j < e.pts.length; j++) {
    const a = e.pts[j - 1], b = e.pts[j], n = Math.max(1, ecart(a.d, b.d));
    const fl = e.flux.filter(f => f.d > a.d && f.d <= b.d), F = fl.reduce((s, f) => s + f.m, 0);
    const base = a.v + fl.reduce((s, f) => s + f.m * ecart(f.d, b.d) / n, 0);
    if (base > 0.5) { I *= 1 + (b.v - a.v - F) / base; b.i = I; } else b.i = b.v > 0.5 ? I : null;
  }
}
/** taux réel d'un livret sur l'année : intérêts ÷ argent moyen présent (au prorata des jours) */
function tauxReel(e) {
  if (!e.fluxConnus || !(e.gain > 0.005)) return null;
  const D = ecart(e.d0, e.d1); if (D < 28) return null;
  const jEur = e.v0 * D + e.flux.reduce((s, f) => s + f.m * ecart(f.d, e.d1), 0);
  if (!(jEur / D > 50)) return null;   // moins de 50 € en moyenne : pas de taux qui ait un sens
  return { rho: e.gain / (jEur / 365), moyen: jEur / D };
}

function enveloppesEpargne(M, Y) {
  const B = bornes(Y), em = M.epargneMois, out = [];
  const mpm = (M.moisParMois || []).map(r => ({ d: finMoisDe(r.mois), ep: num(r.epargne) ? r.epargne : null, uc: num(r.uc) ? r.uc : 0 })).filter(r => r.d && r.ep !== null);
  const fx = fluxEpargne(M);
  const garder = l => { const av = l.filter(r => r.d < B.deb), da = l.filter(r => r.d >= B.deb && r.d <= B.fin); return { complet: !!av.length, l: (av.length ? [av[av.length - 1]] : []).concat(da) }; };
  const fabrique = (id, nom, k, lignes, complet, valeur) => {
    if (!lignes.length) return null;
    const e = { id, nom, famille: "epargne", complet, fluxConnus: !!fx, pts: lignes.map(r => ({ d: r.d, v: Math.max(0, valeur(r)) })) };
    if (!e.pts.some(x => x.v > 0.5)) return null;
    const d0 = e.pts[0].d;
    const tous = fx ? fx.liste.filter(f => f[1] === k).map(f => ({ d: String(f[0]).slice(0, 10), m: +f[2] || 0 })) : [];
    if (fx && [...fx.douteux].some(x => { const [kk, d] = x.split("|"); return +kk === k && d > d0 && d <= e.pts[e.pts.length - 1].d; })) e.fluxConnus = false;   // une « mise à jour » mêle versements et intérêts
    e.flux = tous.filter(f => f.d > d0 && f.d <= e.pts[e.pts.length - 1].d && Math.abs(f.m) > 0.005);
    e.pts.forEach(x => { x.c = tous.filter(f => f.d <= x.d).reduce((s, f) => s + f.m, 0); });
    depuisPts(e);
    if (e.fluxConnus) indiceMensuel(e);
    return e;
  };
  // les livrets (soldes de fin de mois)
  const comptes = em && Array.isArray(em.comptes) ? em.comptes : [], rowsEM = em && Array.isArray(em.rows) ? em.rows.map(r => ({ d: String(r[0]).slice(0, 10), s: r.slice(1) })) : [];
  const g = garder(rowsEM);
  comptes.forEach((nom, k) => {
    const e = fabrique("l" + k, nomCourt(nom), k, g.l, g.complet, r => +r.s[k] || 0); if (!e) return;
    e.modele = "taux"; e.livret = true;
    const t = tauxReel(e); e.taux = t; e.pct = t ? e.gain / t.moyen : null;   // rapporté sur l'argent présent en moyenne
    e.baisse = { pct: 0 };
    const pl = PLAFONDS.find(([re]) => re.test(nom)); if (pl) e.plafond = pl[1];
    out.push(e);
  });
  // l'assurance-vie côté épargne (fonds euros, UC Quintessa…) : total épargne du mois moins les livrets
  const parMoisEM = {}; rowsEM.forEach(r => { parMoisEM[r.d.slice(0, 7)] = r.s.reduce((a, b) => a + (+b || 0), 0); });
  const nomsAV = ((M.ref || {}).enveloppes || []).filter(x => x.perimetre && x.perimetre !== "Portefeuille" && x.regime === "AV").map(x => nomCourt(x.nom));
  // v24.90 (Théo, 01/01/2027) : les comptes d'épargne fermés (onglet Archives) à part : leur argent retiré est un retrait, jamais une perte
  const F = em && em.fermes && Array.isArray(em.fermes.rows) && Array.isArray(em.fermes.flux) ? em.fermes : null, soldeF = {};
  if (F) {
    F.rows.forEach(r => { soldeF[String(r[0]).slice(0, 7)] = Math.max(0, +r[1] || 0); });
    const gf = garder(F.rows.map(r => ({ d: String(r[0]).slice(0, 10), v: +r[1] || 0 }))), un = (F.noms || []).length === 1;
    const sauve = fx ? fx.liste : null; if (fx) fx.liste = F.flux.map(f => [f[0], -2, f[1]]);
    const e = fabrique("ferme", un ? nomCourt(F.noms[0]) + " (fermé)" : "Comptes fermés", -2, gf.l, gf.complet, r => r.v); if (fx) fx.liste = sauve;
    if (e && !B.perso) { e.ferme = true; e.modele = "taux"; const t = tauxReel(e); e.taux = t; e.pct = t ? e.gain / t.moyen : null; e.baisse = { pct: 0 }; out.push(e); }
  }
  const gm = garder(mpm.filter(r => !comptes.length || parMoisEM[r.d.slice(0, 7)] !== undefined));
  const av = fabrique("avep", nomsAV.length === 1 ? nomsAV[0] : "assurance-vie (épargne)", -1, gm.l, gm.complet, r => r.ep + r.uc - (parMoisEM[r.d.slice(0, 7)] || 0) - (soldeF[r.d.slice(0, 7)] || 0));
  if (av && av.fluxConnus && av.gain < -.1 * Math.max(...av.pts.map(x => x.v))) { av.fluxConnus = false; av.verse = null; av.gain = null; av.sortie = true; }   // v24.90 : une épargne ne perd pas 10 % : de l'argent est sorti sans être noté → pas de partage inventé
  if (av && av.pts.some(x => x.v > 0.5)) {
    const sansUC = gm.l.every(r => !(r.uc > 0.5));
    av.modele = sansUC ? "taux" : "indice";   // fonds euros seul : intérêts au prorata ; avec des UC, l'indice du mois
    if (av.fluxConnus) {
      if (sansUC) { const t = tauxReel(av); av.taux = t; av.pct = t ? av.gain / t.moyen : null; av.baisse = { pct: 0 }; }
      else perfIndice(av);
    }
    if (!(B.perso && av.sortie)) out.push(av);   // départ personnel : l'argent d'un compte fermé non noté ne compte pas
  }
  return { envs: out, mpm };
}

/* ---------------------------------------------------------------
   2. « ET SI ? » : rejouer l'argent d'une enveloppe (son départ + ses versements, aux mêmes dates) dans une autre
   --------------------------------------------------------------- */
function dernierPt(e, d) { const p = e.pts; let lo = 0, hi = p.length - 1, r = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (p[m].d <= d) { r = p[m]; lo = m + 1; } else hi = m - 1; } return r; }
function cumFlux(e, d) { return e.flux.reduce((s, f) => s + (f.d <= d ? f.m : 0), 0); }
/** valeur réelle de la source à une date : dernier relevé connu + versements faits depuis */
function reelA(e, d) { if (d >= e.d1) return e.v1; const p = dernierPt(e, d); return p ? p.v + cumFlux(e, d) - cumFlux(e, p.d) : 0; }

function simuler(src, tgt, dates, opts) {
  const flux = (opts && opts.flux) || src.flux, t0 = src.d0, ds = dates.filter(d => d > t0 && d <= src.d1);
  if (!ds.length) return null;
  let S = src.v0, K = src.v0, acc = 0, prev = t0, maxK = K;
  let pire = { e: Infinity, d: null }, haut = S, dHaut = t0, baisse = { eur: 0, du: null, au: null };
  const rho = tgt.modele === "taux" ? (tgt.bareme ? 0 : tgt.taux ? tgt.taux.rho : null) : null;
  if (tgt.modele === "taux" && rho === null) return null;
  let kj = 0;   // euros × jours (taux moyen d'une cible réglementée)
  for (const d of ds) {
    const F = flux.reduce((s, f) => s + (f.d > prev && f.d <= d ? f.m : 0), 0);
    if (tgt.modele === "taux") {
      const ip = tgt.bareme ? interetBareme(tgt.bareme, prev, d) : rho * ecart(prev, d) / 365; if (ip === null) return null;
      acc += K * ip; kj += K * ecart(prev, d); K += F; maxK = Math.max(maxK, K);
      if (K < -1) return null;
      S = K + acc;
    } else {
      if (S > 0.5) {
        const a = dernierPt(tgt, prev), b = dernierPt(tgt, d);
        if (!a || !b || !num(a.i) || !num(b.i) || !(a.v > 0.5)) return null;   // l'enveloppe comparée n'était pas investie à ce moment-là
        S *= b.i / a.i;
      }
      S += F; if (S < -1) return null;
    }
    // pire moment : là où cet argent aurait eu le plus de retard (ou le moins d'avance) sur la réalité
    const reel = reelA(src, d), e = S - reel; if ((S > 0.5 || reel > 0.5) && e < pire.e) pire = { e, d };
    // plus forte baisse en chemin (en €, hors versements)
    haut += F; if (S >= haut) { haut = S; dHaut = d; } else if (S - haut < baisse.eur) baisse = { eur: S - haut, du: dHaut, au: d, pct: S / haut - 1 };
    prev = d;
  }
  return { fin: S, reel: src.v1, ecart: S - src.v1, pire, baisse, maxK, tauxMoyen: tgt.bareme && kj > 0 ? acc / (kj / 365) : null };
}

function calendrier(envs) {
  const s = new Set(); envs.forEach(e => { e.pts.forEach(x => s.add(x.d)); e.flux.forEach(f => s.add(f.d)); });
  return [...s].sort();
}

/* ---------------------------------------------------------------
   3. LE RÉCAP D'UNE ANNÉE (données seulement : testé tel quel)
   --------------------------------------------------------------- */
const MEMO = new WeakMap();
function calculer(M, Y) {
  if (!M || typeof M !== "object") return null;
  const m = MEMO.get(M) || {}, k = Y + "|" + (departPerso(Y) || ""); if (!(k in m)) { m[k] = calculer0(M, Y); MEMO.set(M, m); } return m[k];
}
function calculer0(M, Y) {
  const B = bornes(Y), bo = enveloppesBourse(M, Y), ep = enveloppesEpargne(M, Y);
  const envs = bo.envs.concat(ep.envs);
  const R = { an: anP(Y), demi: demiP(Y), deb: B.deb, perso: !!B.perso, envs, bourse: bo.total, partiel: false, debutSuivi: null };
  if (!bo.total && !ep.envs.length) return null;
  // une année est « incomplète » si le suivi a commencé après le 1er janvier
  const departs = [bo.total, ...ep.envs].filter(Boolean).filter(e => !e.complet).map(e => e.d0);
  if (departs.length) { R.partiel = true; R.debutSuivi = departs.sort()[0]; }
  const dernier = [bo.total, ...ep.envs].filter(Boolean).map(e => e.d1).sort().pop();
  R.finDonnees = dernier;

  /* volet 1 : patrimoine financier = bourse (relevé du soir) + épargne (fin de mois), jamais l'immobilier */
  const epD = ep.mpm.filter(r => r.d < B.deb).pop() || ep.mpm.find(r => r.d >= B.deb && r.d <= B.fin) || null;
  const epF = ep.mpm.filter(r => r.d <= B.fin && r.d >= B.deb).pop() || null;
  const bD = bo.total ? bo.total.v0 : 0, bF = bo.total ? bo.total.v1 : 0;
  const eD = epD && !B.perso ? epD.ep + epD.uc : (ep.envs.length ? ep.envs.reduce((s, e) => s + e.v0, 0) : 0);
  const eF = epF && !B.perso ? epF.ep + epF.uc : (ep.envs.length ? ep.envs.reduce((s, e) => s + e.v1, 0) : 0);
  const verseEp = ep.envs.length ? (ep.envs.every(e => e.fluxConnus) ? ep.envs.reduce((s, e) => s + e.verse, 0) : null) : 0;
  const verseB = bo.total ? bo.total.verse : 0;
  R.patrimoine = { debut: bD + eD, fin: bF + eF, dateDebut: [bo.total && bo.total.d0, epD && epD.d].filter(Boolean).sort()[0] || null, dateFin: [bo.total && bo.total.d1, epF && epF.d].filter(Boolean).sort().pop() || null,
    bourse: { debut: bD, fin: bF, verse: verseB, gain: bo.total ? bo.total.gain : 0 }, epargne: { debut: eD, fin: eF, verse: verseEp, gain: verseEp === null ? null : eF - eD - verseEp } };
  R.patrimoine.variation = R.patrimoine.fin - R.patrimoine.debut;
  R.patrimoine.verse = verseEp === null ? null : verseB + verseEp;
  R.patrimoine.gain = R.patrimoine.verse === null ? null : R.patrimoine.variation - R.patrimoine.verse;

  /* v25.03 (Kévin, 02/01/2027) : le % de TOUT l'argent, bourse et épargne ensemble, versements neutralisés (mois par mois, comme les livrets).
     Seulement si chaque versement est connu ; jamais l'immobilier. */
  R.global = null;
  if (bo.total && ep.envs.length && verseEp !== null) {
    const Es = [bo.total].concat(ep.envs), d0 = Es.map(e => e.d0).sort()[0], ds = [...new Set([d0].concat(ep.envs.flatMap(e => e.pts.map(x => x.d)), [dernier]))].filter(d => d >= d0 && d <= dernier).sort();
    /* un compte suivi plus tard que les autres : son solde de départ entre comme un versement, pas comme un gain */
    const entrees = Es.filter(e => e.d0 > d0 && e.v0 > 0.5).map(e => ({ d: e.d0, m: e.v0 })), vA = (e, d) => d < e.d0 ? 0 : reelA(e, d);
    const G = { v0: 0, pts: ds.map(d => ({ d, v: Es.reduce((s, e) => s + vA(e, d), 0) })), flux: Es.flatMap(e => e.flux).concat(entrees) };
    G.v0 = G.pts[0].v;
    if (G.pts.length > 1) { indiceMensuel(G); perfIndice(G); if (num(G.pct)) R.global = { pct: G.pct }; }
  }

  /* volet 2 : chaque enveloppe, classée par ce qu'elle a rapporté */
  /* mi-année : les intérêts des livrets ne tombent qu'au 31/12 → pas de « +0 € » trompeur, et leur taux officiel pour « Et si ? » */
  if (R.demi) ep.envs.forEach(e => { if (!(e.livret || e.modele === "taux") || e.taux) return; e.attente = Math.abs(e.gain || 0) < .005; const r = REGLEMENTES.find(x => x.re.test(e.nom)); if (r) e.bareme = r.bareme; });
  R.classement = envs.filter(e => e.fluxConnus && num(e.gain) && !e.attente).sort((a, b) => b.gain - a.gain);
  R.sansDetail = envs.filter(e => !e.attente && !(e.fluxConnus && num(e.gain)));
  R.interetsAVenir = R.demi ? [] : ep.envs.filter(e => e.modele === "taux" && e.fluxConnus && Math.abs(e.gain) < 0.005 && e.v1 > 50).map(e => e.nom);

  /* volet 3 : et si ? */
  const dates = calendrier(envs.concat(bo.total ? [bo.total] : []));
  const utilisable = e => !e.ferme && e.fluxConnus && (e.v0 > 50 || e.flux.some(f => f.m > 0));
  const sources = envs.filter(utilisable).slice();
  if (bo.total && bo.envs.length > 1 && utilisable(bo.total)) sources.push(bo.total);
  const livrets = ep.envs.filter(e => e.livret && e.fluxConnus);
  if (livrets.length > 1) {   // tous les livrets ensemble
    const L = { id: "livrets", nom: "tous tes livrets", famille: "epargne", modele: "taux", fluxConnus: true, complet: livrets.every(e => e.complet) };
    const ds = [...new Set(livrets.flatMap(e => e.pts.map(x => x.d)))].sort();
    L.pts = ds.map(d => ({ d, v: livrets.reduce((s, e) => s + reelA(e, d), 0), c: 0 }));
    L.flux = livrets.flatMap(e => e.flux).sort((a, b) => a.d < b.d ? -1 : 1);
    L.pts[L.pts.length - 1].v = livrets.reduce((s, e) => s + e.v1, 0);
    L.v0 = L.pts[0].v; L.v1 = L.pts[L.pts.length - 1].v; L.d0 = L.pts[0].d; L.d1 = L.pts[L.pts.length - 1].d;
    L.verse = L.flux.reduce((s, f) => s + f.m, 0); L.gain = L.v1 - L.v0 - L.verse;
    if (utilisable(L)) sources.push(L);
  }
  const cibles = envs.filter(e => e.fluxConnus && (e.modele === "taux" ? !!(e.taux || e.bareme) : e.pts.some(x => num(x.i))));
  // livrets réglementés que la personne n'a PAS (si elle en a un, sa vraie enveloppe est déjà comparée : pas de doublon)
  const sesLivrets = ep.envs.filter(e => e.livret).map(e => e.nom).concat(((M.ref || {}).enveloppes || []).filter(x => x.perimetre !== "Portefeuille").map(x => String(x.nom || "")));
  REGLEMENTES.filter(r => !sesLivrets.some(n => r.re.test(n))).forEach(r => cibles.push({ id: r.id, nom: r.nom, modele: "taux", virtuel: true, famille: "reglemente",
    bareme: r.bareme, plafond: r.plafond, note: r.note, fluxConnus: true, pts: [], flux: [] }));
  R.etsi = sources.map(src => {
    const lignes = cibles.filter(t => t !== src && !(src.id === "livrets" && t.livret) && !(src.id === "bourse" && t.famille === "bourse")).map(t => {
      const r = simuler(src, t, dates); if (!r) return null;
      // plafond : ce qu'on y aurait mis + ce qui y dort déjà (un livret plein ne prend plus rien ; Théo, 10/12/2026 : on simule quand même et on le dit)
      const deja = t.livret && t.plafond ? Math.max(0, t.v0 || 0) : 0;
      return Object.assign(r, { cible: t, plafond: t.plafond && r.maxK + deja > t.plafond + 0.5 ? t.plafond : null, deja: Math.round(deja) });
    }).filter(Boolean).sort((a, b) => b.ecart - a.ecart);
    return lignes.length ? { src, lignes } : null;
  }).filter(Boolean);

  /* au fil de l'eau ou d'un coup : les versements nets de l'année placés le premier jour */
  R.dunCoup = bo.envs.concat(bo.envs.length > 1 && bo.total ? [bo.total] : []).map(e => {
    const net = e.flux.reduce((s, f) => s + f.m, 0), moisV = new Set(e.flux.filter(f => f.m > 0).map(f => f.d.slice(0, 7)));
    if (!(net > 50) || moisV.size < 2) return null;
    const ds = dates.filter(d => d > e.d0 && d <= e.d1);
    const d1 = e.v0 > 0.5 ? ds[0] : (e.pts.find(x => x.v > 0.5) || {}).d;
    if (!d1) return null;
    const r = simuler(e, e, dates, { flux: [{ d: d1, m: net }] }); if (!r) return null;
    return Object.assign(r, { env: e, net, le: d1, nbMois: moisV.size });
  }).filter(Boolean);

  /* la bourse mois par mois et face au S&P 500 (mêmes jours, mêmes versements neutralisés) */
  R.mois = []; R.duel = null;
  if (bo.total) {
    const P = bo.total.pts.filter(x => num(x.i) && x.i > 0);
    let av = P.length && P[0].d < B.deb ? P[0].i : P.length ? P[0].i : null;
    for (let mo = +B.deb.slice(5, 7); mo <= +B.fin.slice(5, 7) && av; mo++) { const c = R.an + "-" + String(mo).padStart(2, "0"), q = P.filter(x => x.d.slice(0, 7) === c); if (!q.length) continue;
      const f = q[q.length - 1].i; R.mois.push({ m: mo, v: f / av - 1 }); av = f; }
    const h = M.historique, kS = h.cols.indexOf("isp"), spx = {}; if (kS >= 0) h.rows.forEach(x => { if (num(x[kS]) && x[kS] > 0) spx[isoNum(x[0])] = x[kS]; });
    const S = P.filter(x => spx[x.d]);
    if (P.length > 2) { const ref = S.length > 2 && S[0] === P[0] ? S : null;
      R.duel = { moi: P.map(x => [jourN(x.d), x.i / P[0].i - 1]), sp: ref ? ref.map(x => [jourN(x.d), spx[x.d] / spx[ref[0].d] - 1]) : null }; }
  }

  /* conclusion factuelle */
  const parPct = envs.filter(e => num(e.pct) && e.fluxConnus).sort((a, b) => b.pct - a.pct);
  const parBaisse = envs.filter(e => e.baisse && e.baisse.pct < -0.0005).sort((a, b) => a.baisse.pct - b.baisse.pct);
  const sansBaisse = envs.filter(e => e.baisse && e.baisse.pct === 0 && (e.v0 > 50 || e.v1 > 50));
  R.conclusion = { meilleur: parPct[0] || null, moins: parPct.length > 1 ? parPct[parPct.length - 1] : null, plusBas: parBaisse[0] || null, sansBaisse };

  /* volet 4 : immobilier (seulement si un prêt est dans le fichier) */
  const mens = ((M.prets || {}).mensuel || []).filter(x => x && x[0]);
  if (mens.length && mens.some(x => String(x[0]) <= B.fin) && mens.some(x => String(x[0]) >= B.deb)) {
    let r0 = null, r1 = null, interets = 0, nb = 0;
    mens.forEach(x => { const d = String(x[0]).slice(0, 10); if (d < B.deb) r0 = x[1]; if (d <= B.fin) r1 = x[1]; if (d >= B.deb && d <= B.fin && x.length > 2) { interets += +x[2] || 0; nb++; } });
    let depuis = null;
    if (r0 === null) {   // prêt commencé dans l'année : le capital emprunté
      const P = M.prets || {};
      if (num(P.capital) && P.capital > 0) r0 = P.capital;   // envoyé par le fichier (API à jour)
      else { r0 = mens[0][1]; if (!P.calcule && mens[0].length > 2) depuis = String(mens[0][0]).slice(0, 10); }   // onglet Prêts sans capital : reste dû APRÈS la 1re échéance
    }
    const app = (M.parametres || {}).appart || null, prix = app && num(app.prix) && app.prix > 0 ? app.prix : null;
    if (num(r0) && num(r1)) R.immo = { rembourse: r0 - r1, reste: r1, fin: (M.prets || {}).fin || String(mens[mens.length - 1][0]).slice(0, 10), interets: nb ? interets : null, depuis, prix, part: prix ? Math.max(0, Math.min(1, (prix - r1) / prix)) : null };
  }
  return R;
}

/** années terminées qui ont un récap (de la plus récente à la plus ancienne) : des relevés jusqu'en décembre (léger : aucun calcul) */
function annees(M, auj) {
  if (!M) return [];
  const a = (auj || new Date()).getFullYear(), fins = {}, debs = {};
  const note = d => { const y = +d.slice(0, 4); if (!fins[y] || d > fins[y]) fins[y] = d; if (!debs[y] || d < debs[y]) debs[y] = d; };
  ((M.historique || {}).rows || []).forEach(r => note(isoNum(r[0])));
  (M.moisParMois || []).forEach(r => { const d = finMoisDe(r.mois); if (d && num(r.epargne)) note(d); });
  return Object.keys(fins).map(Number).filter(y => y < a && y > 2000 && fins[y] >= y + "-12-01" && (fins[y - 1] || ecart(debs[y], fins[y]) >= 28))   // un seul relevé (fichier commencé le 31/12) : pas de récap.sort((x, y) => y - x);
}

/** les récaps ouverts à une date, du plus récent au plus ancien : années finies, et mi-années à partir de 2027 (relevés jusqu'en juin) */
function periodes(M, auj) {
  if (!M) return [];
  const a = (auj || new Date()).getFullYear(), L = annees(M, auj), ds = ((M.historique || {}).rows || []).map(r => isoNum(r[0])).concat((M.moisParMois || []).filter(r => num(r.epargne)).map(r => finMoisDe(r.mois)).filter(Boolean));
  for (let y = 2027; y <= a; y++) { if (y === a && (auj || new Date()).getMonth() < 6) continue;
    const d = ds.filter(x => x <= y + "-06-30").sort(), der = d[d.length - 1]; if (der && der >= y + "-06-01" && (d[0] < y + "-01-01" || ecart(d[0], der) >= 28)) L.push(y + .5); }
  const fin = P => anP(P) * 2 + (demiP(P) ? 0 : 1); return L.sort((x, y) => fin(y) - fin(x));
}

/* ---------------------------------------------------------------
   4. AFFICHAGE
   --------------------------------------------------------------- */
const pctS = v => num(v) ? pct(v) : "—";
function nomE(e) { return e.id === "bourse" || e.id === "livrets" || e.virtuel ? e.nom : ton(e.nom); }
function Nom(e) { const t = nomE(e); return t.charAt(0).toUpperCase() + t.slice(1); }

const signe = v => num(v) && v < 0 ? "down" : "up";
/** un tracé : points [x, y] → chemin SVG dans w × h, mêmes bornes pour toutes les courbes */
function trace(L, w, h, mn, mx, x0, x1) { const p = 4, k = mx - mn || 1, kx = x1 - x0 || 1; return L.map(([x, y], i) => (i ? "L" : "M") + (p + (x - x0) / kx * (w - 2 * p)).toFixed(1) + " " + (h - p - (y - mn) / k * (h - 2 * p)).toFixed(1)).join(""); }
function courbes(Ls, w, h) {   // Ls = [{ p: points, c: classe }]
  const ys = Ls.flatMap(l => l.p.map(q => q[1])).concat(0), mn = Math.min(...ys), mx = Math.max(...ys), xs = Ls.flatMap(l => l.p.map(q => q[0])), x0 = Math.min(...xs), x1 = Math.max(...xs), z = (h - 4 - (0 - mn) / (mx - mn || 1) * (h - 8)).toFixed(1);
  return '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><line x1="0" x2="' + w + '" y1="' + z + '" y2="' + z + '" class="z"/>' + Ls.map(l => '<path d="' + trace(l.p, w, h, mn, mx, x0, x1) + '" class="' + l.c + '"/>').join("") + "</svg>";
}
function htmlTuiles(R) {
  const P = R.patrimoine, b = R.bourse, verseOk = num(P.verse), gain = verseOk ? P.gain : P.bourse.gain, v = verseOk ? P.verse : P.bourse.verse, ep = R.envs.some(e => e.famille === "epargne");
  const perf = b && num(b.pct) ? '<div class="rcp-c"><span>Ma bourse</span><b class="rcp-g1 ' + signe(b.pct) + '">' + pct(b.pct) + "</b></div>" : "";
  const tout = perf && R.global ? '<div class="rcp-c"><span>Bourse + épargne</span><b class="rcp-g1 ' + signe(R.global.pct) + '">' + pct(R.global.pct) + "</b></div>" : "";
  const g = '<div class="rcp-c"><span>' + (verseOk || !ep ? "Gagné" : "Gagné en bourse") + '</span><b class="rcp-g1 ' + signe(gain) + '">' + eur(gain, 0, true) + "</b></div>";
  /* le % et les € racontent deux choses : on ne l'explique que si l'écart saute aux yeux (v24.92, Théo : « +216 € » et « +5,5 % ») */
  const moyen = b ? (b.v0 + b.v1) / 2 : 0, attendu = b ? b.pct * moyen : 0;
  const mot = b && num(b.pct) && moyen > 50 && Math.abs(b.pct) > .005 && (b.gain * b.pct < 0 || Math.abs(b.gain) < Math.abs(attendu) * .6) ? '<p class="rcp-n">Le % part du premier jour. L\'argent versé plus tard a eu moins de temps pour gagner.</p>' : "";
  return '<div class="rcp-g' + (tout ? " trois" : perf ? "" : " un") + '">' + perf + tout + g + "</div>" + mot + (verseOk ? htmlAnnee(P.debut, v, gain, P.fin) : "");
}
/** l'année en 4 colonnes : au départ → versé (ou retiré) → gagné (ou perdu) → à la fin ; chaque colonne part d'où la précédente s'arrête */
function htmlAnnee(deb, v, g, fin) {
  const C = [["Au départ", 0, deb, "n", deb], [v < 0 ? "Retiré" : "Versé", deb, deb + v, "v", v], [g < 0 ? "Perdu" : "Gagné", deb + v, deb + v + g, signe(g), g], ["À la fin", 0, fin, "n", fin]];
  const W = 340, H = 150, h0 = 20, mx = Math.max(1, ...C.flatMap(c => [c[1], c[2]])), y = x => h0 + (1 - Math.max(0, x) / mx) * (H - h0 - 22), s = W / 4, l = 56;
  return '<section class="rcp-s"><h3 class="rcp-t">Mon argent</h3><svg class="rcp-an" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(C.map(c => c[0] + " " + eur(c[4])).join(", ")) + '">' + C.map((c, i) => {
    const x = i * s + (s - l) / 2, a = y(Math.max(c[1], c[2])), b = Math.max(a + 3, y(Math.min(c[1], c[2])));
    return '<rect class="' + c[3] + '" x="' + x + '" y="' + a.toFixed(1) + '" width="' + l + '" height="' + (b - a).toFixed(1) + '" rx="3"/>' + (i < 3 ? '<line class="t" x1="' + (x + l) + '" x2="' + (x + s) + '" y1="' + y(c[2]).toFixed(1) + '" y2="' + y(c[2]).toFixed(1) + '"/>' : "") +
      '<text class="v" x="' + (x + l / 2) + '" y="' + (a - 6).toFixed(1) + '">' + eur(c[4], 0, i === 1 || i === 2) + '</text><text class="m" x="' + (x + l / 2) + '" y="' + (H - 5) + '">' + c[0] + "</text>"; }).join("") + "</svg></section>";
}
function htmlMois(R) {
  const L = R.mois; if (L.length < 2) return "";
  const W = 340, court = L.length > 6, haut = Math.max(0, ...L.map(x => x.v)), bas = Math.max(0, ...L.map(x => -x.v)), k = 92 / (haut + bas || 1), z = 20 + haut * k, H = Math.round(z + (bas ? bas * k + 20 : 20)), s = W / L.length, e = Math.min(24, s * .6), MI = "JFMAMJJASOND", MC = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const B = L.map((x, i) => { const cx = i * s + s / 2, h = Math.max(2, Math.abs(x.v) * k), r = Math.min(4, h), t = pct(x.v, 1).replace(court ? /[\s\u00a0\u202f]*%/ : /^$/, ""), a = x.v < 0;
    return '<path class="' + signe(x.v) + '" d="M' + (cx - e / 2).toFixed(1) + " " + z.toFixed(1) + (a ? "v" + (h - r).toFixed(1) + "q0 " + r + " " + r + " " + r : "v-" + (h - r).toFixed(1) + "q0-" + r + " " + r + "-" + r) + "h" + (e - 2 * r).toFixed(1) + (a ? "q" + r + " 0 " + r + "-" + r : "q" + r + " 0 " + r + " " + r) + "V" + z.toFixed(1) + 'z"/>' +
      '<text class="v' + (court ? " c" : "") + '" x="' + cx.toFixed(1) + '" y="' + (a ? z + h + 14 : z - h - 6).toFixed(1) + '">' + t + '</text><text class="m" x="' + cx.toFixed(1) + '" y="' + (a ? z - 6 : z + 15).toFixed(1) + '">' + (court ? MI[x.m - 1] : MC[x.m - 1]) + "</text>"; }).join("");
  return '<section class="rcp-s"><h3 class="rcp-t">Ma bourse, mois par mois' + (court ? " <small>en %</small>" : "") + '</h3><svg class="rcp-mois" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(L.map(x => MOIS_L[x.m - 1] + " " + pct(x.v)).join(", ")) + '">' + B + '<line x1="0" x2="' + W + '" y1="' + z.toFixed(1) + '" y2="' + z.toFixed(1) + '" class="z"/></svg></section>';
}
function htmlDuel(R) {
  const d = R.duel; if (!d || !d.sp) return "";
  const a = d.moi[d.moi.length - 1][1], b = d.sp[d.sp.length - 1][1];
  return '<section class="rcp-s"><h3 class="rcp-t rcp-cle"><span class="moi">Moi ' + pct(a) + '</span><span class="sp">S&amp;P 500 ' + pct(b) + "</span></h3>" + courbes([{ p: d.sp, c: "sp" }, { p: d.moi, c: "moi" }], 340, 120) + "</section>";
}
/** 🗺️ la carte de l'année (Théo : la même que dans Moi › Marchés) : en haut ce qui a gagné, à droite ce qui a bougé ; les marchés, ma bourse ET chacune de mes enveloppes.
    Tout le monde sur la même période, celle du récap. Volatilité = écart type des variations quotidiennes, ramené à l'année (même méthode que Moi) ; moins de 15 variations : pas de point.
    S&P 500 et Nasdaq-100 : colonnes du fichier (les mêmes que la courbe), sinon les clôtures du Versus ; un marché sans cours au départ ou à la fin n'a pas de point. */
function volat(L) {   // L = [[aaaa-mm-jj, valeur]]
  const r = []; for (let i = 1; i < L.length; i++) { const q = L[i][1] / L[i - 1][1]; if (q > .5 && q < 2) r.push(q - 1); }
  if (r.length < 15) return null;
  const m = r.reduce((a, x) => a + x, 0) / r.length, j = ecart(L[0][0], L[L.length - 1][0]);
  return Math.sqrt(r.reduce((a, x) => a + (x - m) * (x - m), 0) / (r.length - 1) * (j > 0 && r.length * 365 / j >= 320 ? 365 : 252));
}
function carte(M, R) {
  const b = R.bourse; if (!b || !num(b.pct)) return [];
  const pts = [], h = M.historique, V = typeof D_BRUT !== "undefined" && D_BRUT ? D_BRUT : typeof D !== "undefined" ? D : null, q = V && V.marchesMoi && V.marchesMoi.quot, deb = b.d0, fin = b.d1;
  const pose = (x, L, g) => { const v = volat(L); if (num(g) && v > 0) pts.push(Object.assign(x, { g, vol: v })); };
  const miens = e => e.pts.filter(x => num(x.i) && x.i > 0 && x.v > .5).map(x => [x.d, x.i]), vus = new Set();
  const marche = (nom, L) => { const a = d => { let r = null; for (const x of L) { if (x[0] > d) break; r = x; } return r && ecart(r[0], d) <= 7 ? r : null; }, A = a(deb), Z = a(fin); if (vus.has(nom) || !A || !Z || A === Z) return; vus.add(nom);
    pose({ nom, lab: nom === "Or" ? "Or non couvert" : nom === "Or couvert €" ? "Or couvert" : nom, c: { "MSCI Monde": "Monde", "MSCI ACWI": "ACWI", "Euro Stoxx 50": "Euro Stoxx", Or: "Or" }[nom], f: /×/.test(nom) ? 2 : /^(Or|Bitcoin|Ethereum)/.test(nom) ? 3 : 1 }, L.filter(x => x[0] >= A[0] && x[0] <= fin), Z[1] / A[1] - 1); };
  [["S&P 500", "isp"], ["Nasdaq-100", "inq"]].forEach(([nom, k]) => { const c = h.cols.indexOf(k); if (c >= 0) marche(nom, h.rows.filter(r => num(r[c]) && r[c] > 0).map(r => [isoNum(r[0]), r[c]])); });
  if (q && q.d && q.s) q.s.forEach(s => marche(s.nom, q.d.map((d, i) => [isoNum(d), s.v[i]]).filter(x => num(x[1]) && x[1] > 0)));
  if (pts.length < 3) return [];
  const n = pts.length; pose({ nom: "Ma bourse", lab: "Moi", f: 0 }, miens(b), b.pct); if (pts.length === n) return [];
  const E = R.envs.filter(e => e.famille === "bourse"); if (E.length > 1) E.forEach(e => { const L = miens(e); pose({ nom: "env-" + e.id, lab: e.nom, c: { pea: "PEA", cto: "CTO", av: "AV", cr: "Crypto" }[e.id], f: 4, depuis: L.length && ecart(deb, L[0][0]) > 7 ? L[0][0] : null }, L, e.pct); });
  return pts;
}
function phraseCarte(p) { return "<b>" + esc(p.lab) + '</b> <b class="' + signe(p.g) + '">' + pct(p.g) + "</b> · bouge de " + pct(p.vol, 0, false) + " par an" + (p.depuis ? " · depuis le " + esc(jourL(p.depuis)) : ""); }
function htmlCarte(M, R) {
  const L = window.Moi && Moi.svgCarte ? carte(M, R) : []; if (!L.length) return "";
  return '<section class="rcp-s rcp-ca"><h3 class="rcp-t">Moi face aux marchés</h3><p class="rcp-cl"><span><i class="f0"></i>Moi</span><span><i class="f4"></i>Mes enveloppes</span><span><i class="f1"></i>Indices</span><span><i class="f2"></i>Levier</span><span><i class="f3"></i>Or, crypto</span></p>' + Moi.svgCarte(L, "a beaucoup bougé ►", "a gagné", "a perdu") + '<p class="rcp-cf" aria-live="polite">' + phraseCarte(L.find(p => !p.f)) + "</p></section>";
}
/** la pire baisse de chaque enveloppe dans l'année (du plus haut au plus bas), de la plus forte à la plus légère */
function htmlBaisses(R) {
  const L = R.envs.filter(e => e.baisse && e.baisse.pct < -.0005).sort((a, b) => a.baisse.pct - b.baisse.pct); if (!L.length) return "";
  const mx = -L[0].baisse.pct;
  return '<section class="rcp-s"><h3 class="rcp-t">La pire baisse en chemin</h3><ul class="rcp-l">' + L.map(e => '<li class="rcp-r"><b>' + esc(e.nom) + '</b><span class="rcp-ba" aria-hidden="true"><i class="chute" style="left:0;width:' + (-e.baisse.pct / mx * 100).toFixed(1) + '%"></i></span><span class="rcp-rv"><b>' + pct(e.baisse.pct) + "</b><small>" + esc(jjmm(e.baisse.au).slice(0, 5)) + "</small></span></li>").join("") + "</ul></section>";
}
function htmlEnvs(R) {
  const L = R.classement; if (!L.length) return "";
  const neg = Math.max(0, ...L.map(e => -e.gain)), pos = Math.max(0, ...L.map(e => e.gain)), t = neg + pos || 1, z = neg / t * 100;
  return '<section class="rcp-s"><h3 class="rcp-t">Ce que chaque enveloppe a rapporté</h3><ul class="rcp-l">' + L.map(e => { const w = Math.abs(e.gain) / t * 100;
    return '<li class="rcp-r"><b>' + esc(e.nom) + '</b><span class="rcp-ba" aria-hidden="true"><i class="' + signe(e.gain) + '" style="left:' + (e.gain < 0 ? z - w : z).toFixed(1) + "%;width:" + w.toFixed(1) + '%"></i></span><span class="rcp-rv"><b>' + eur(e.gain, 0, true) + "</b><small>" + pctS(e.pct) + "</small></span></li>"; }).join("") + "</ul>" +
    (R.sansDetail.length ? '<p class="rcp-n">Sans détail dans ton fichier : ' + R.sansDetail.map(e => esc(e.nom)).join(", ") + ".</p>" : "") +
    (R.demi && R.envs.some(e => e.attente) ? '<p class="rcp-n">Les intérêts de ton épargne arrivent le 31/12.</p>' : "") +
    (R.interetsAVenir.length ? '<p class="rcp-inc">Intérêts ' + R.an + " à noter au 31/12/" + R.an + " : " + R.interetsAVenir.map(esc).join(", ") + ".</p>" : "") + "</section>";
}
/** « Et si ? » en barres : au milieu la réalité ; barre = l'écart à la fin, trait fin = le plus gros retard en chemin. Le détail (chiffres, plafond, taux) s'ouvre au toucher. */
function nomC(e) { return e.id === "bourse" ? "Toute ma bourse" : e.id === "livrets" ? "Tous mes livrets" : e.virtuel ? e.nom.replace(/^une? /, "") : e.nom; }
function detailEtsi(l, src) {
  const t = l.cible, L = ["<b>" + eur(l.fin) + "</b> au lieu de " + eur(l.reel)], fin = src.d1;
  if (l.pire && l.pire.d && l.pire.e < -.5 && l.pire.d < fin) L.push("Plus gros retard : " + eur(l.pire.e, 0, true) + " le " + esc(jourL(l.pire.d)));
  L.push(l.baisse && l.baisse.eur < -.5 ? "Pire baisse : " + eur(l.baisse.eur, 0, true) + " (" + pct(l.baisse.pct) + ", " + esc(jjmm(l.baisse.du).slice(0, 5)) + " → " + esc(jjmm(l.baisse.au).slice(0, 5)) + ")" : "Aucune baisse en chemin");
  if (l.plafond) L.push("🔒 Impossible en vrai : plafond " + eur(l.plafond) + (l.deja > .5 ? ", déjà " + eur(l.deja) + " dessus" : ""));
  if (t && t.bareme) { L.push("Taux officiel : " + tauxPeriode(t.bareme, src.d0, fin).map(x => pct(x, 1, false)).join(" puis ") + (num(l.tauxMoyen) ? " (moyenne " + pct(l.tauxMoyen, 2, false) + ")" : "")); if (t.note) L.push(esc(t.note.charAt(0).toUpperCase() + t.note.slice(1)));
    if (fin > TAUX_CONNUS_JUSQU) L.push("Taux connu jusqu'au " + esc(jjmm(TAUX_CONNUS_JUSQU)) + ", à mettre à jour"); }
  return L.map(x => "<span>" + x + "</span>").join("");
}
function barresEtsi(L) {   // L = [{ nom, l, src }]
  const bas = Math.max(0, ...L.map(x => -Math.min(x.l.ecart, x.l.pire && num(x.l.pire.e) && isFinite(x.l.pire.e) ? x.l.pire.e : 0))), haut = Math.max(0, ...L.map(x => x.l.ecart)), T = bas + haut || 1, z = bas / T * 100;
  return '<div class="rcp-qs">' + L.map(({ nom, l, src }) => { const w = Math.abs(l.ecart) / T * 100, p = l.pire && l.pire.e < -.5 ? -l.pire.e / T * 100 : 0;
    return '<details class="rcp-q' + (l.plafond ? " non" : "") + '"><summary><b>' + esc(nom) + (l.plafond ? ' <i aria-label="au-dessus du plafond">🔒</i>' : "") + '</b><span class="rcp-qv ' + (l.plafond ? "" : cls(l.ecart)) + '">' + eur(l.ecart, 0, true) + '</span><span class="rcp-qb" aria-hidden="true">' + (p ? '<u style="left:' + (z - p).toFixed(1) + "%;width:" + p.toFixed(1) + '%"></u>' : "") +
      '<i class="' + signe(l.ecart) + '" style="left:' + (l.ecart < 0 ? z - w : z).toFixed(1) + "%;width:" + w.toFixed(1) + '%"></i><s style="left:' + z.toFixed(1) + '%"></s></span></summary><div class="rcp-qd">' + detailEtsi(l, src) + "</div></details>"; }).join("") + "</div>";
}
function htmlEtsi(R) {
  const P = R.etsi.map(x => ({ t: nomC(x.src), reel: x.src.v1, h: barresEtsi(x.lignes.map(l => ({ nom: nomC(l.cible), l, src: x.src }))) }));
  if (R.dunCoup.length) P.push({ t: "⏱ Tout d'un coup", h: barresEtsi(R.dunCoup.map(x => ({ nom: nomC(x.env), l: x, src: x.env }))) });
  if (!P.length) return "";
  return '<section class="rcp-s rcp-etsi"><h3 class="rcp-t">Et si ? <small>mon argent, placé ailleurs</small></h3><div class="rcp-ch" role="group" aria-label="Quel argent ?">' + P.map((x, i) => '<button type="button" data-rcp-q="' + i + '" aria-pressed="' + !i + '">' + esc(x.t) + "</button>").join("") + "</div>" +
    P.map((x, i) => '<div class="rcp-qp"' + (i ? " hidden" : "") + '><p class="rcp-n">' + (num(x.reel) ? "En vrai : <b>" + eur(x.reel) + "</b>. Ailleurs, à la fin :" : "Tous mes versements placés dès le départ :") + "</p>" + x.h + "</div>").join("") +
    '<p class="rcp-lg"><span class="a">à la fin</span><span class="b">au pire moment</span><span>🔒 plafond dépassé</span></p></section>';
}
function htmlImmo(R) {
  const I = R.immo; if (!I) return "";
  return '<section class="rcp-s"><h3 class="rcp-t">Mon prêt</h3><div class="rcp-pret"><b>' + eur(I.rembourse) + "</b> remboursés" + (I.depuis ? " depuis le " + esc(jjmm(I.depuis)) : "") + ", reste <b>" + eur(I.reste) + "</b></div>" +
    (num(I.part) ? '<div class="rcp-barre" role="img" aria-label="Part du bien déjà à toi : ' + pct(I.part, 0, false) + '"><b style="width:' + (I.part * 100).toFixed(1) + '%"></b></div><p class="rcp-n">' + pct(I.part, 0, false) + " du bien est déjà à toi.</p>" : "") + "</section>";
}
function periode(R) { const m = d => MOIS_L[+d.slice(5, 7) - 1], a = m(R.deb); if (R.demi) return "de janvier à juin"; return R.perso ? (/^[aeiouéà]/.test(a) ? "d'" : "de ") + a + " à décembre" : "de janvier à décembre"; }
function htmlRecap(M, Y) {
  const R = calculer(M, Y); if (!R) return null;
  /* v25.01 (Théo : « un one page, c'est trop long ») : des onglets, qu'on touche ou qu'on fait glisser ; chaque page défile seule */
  const O = [[R.demi ? "Mes 6 mois" : "Mon année", htmlTuiles(R) + htmlMois(R) + htmlImmo(R)], ["Marchés", htmlCarte(M, R) + htmlDuel(R)], ["Enveloppes", htmlEnvs(R) + htmlBaisses(R)], ["Et si ?", htmlEtsi(R)]].filter(x => x[1]);
  return '<div class="rcp-in"><header class="rcp-h"><div><h2 id="rcp-titre">' + (R.demi ? "Mi-année " : "Mon année ") + R.an + "</h2><small>" + (R.partiel ? "depuis le " + esc(jjmm(R.debutSuivi)) : periode(R)) + ' · 🔒 privé</small></div><button class="rcp-x" type="button" aria-label="Fermer le récap">✕</button></header>' +
    (O.length > 1 ? '<div class="rcp-ong" role="tablist">' + O.map((x, i) => '<button type="button" role="tab" id="rcp-o' + i + '" aria-controls="rcp-p' + i + '" data-rcp-o="' + i + '" aria-selected="' + !i + '">' + x[0] + "</button>").join("") + "</div>" : "") +
    '<div class="rcp-pages">' + O.map((x, i) => '<div class="rcp-page" role="tabpanel" id="rcp-p' + i + '" aria-labelledby="rcp-o' + i + '">' + x[1] + "</div>").join("") + "</div></div>";
}
let ouvert = null;
function ouvrir(M, Y) {
  const h = htmlRecap(M, Y); if (!h) { if (typeof toast === "function") toast("Pas assez de données pour le récap " + nomP(Y) + "."); return; }
  fermer();
  const o = document.createElement("div");
  o.className = "rcp"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "rcp-titre"); o.tabIndex = -1;
  o.innerHTML = h;
  const clavier = e => { if (e.key === "Escape") fermer(); else if (e.key === "ArrowRight") aller(page() + 1); else if (e.key === "ArrowLeft") aller(page() - 1); };
  o.addEventListener("click", e => { if (e.target === o || e.target.closest(".rcp-x")) return fermer();
    const c = e.target.closest("[data-rcp-q]"); if (c) { o.querySelectorAll("[data-rcp-q]").forEach(b => b.setAttribute("aria-pressed", String(b === c))); o.querySelectorAll(".rcp-qp").forEach((x, i) => { x.hidden = i !== +c.dataset.rcpQ; }); } });
  const pages = o.querySelector(".rcp-pages"), ong = [...o.querySelectorAll("[data-rcp-o]")];
  const marquer = k => ong.forEach((b, i) => b.setAttribute("aria-selected", String(i === k)));
  const aller = k => { if (k < 0 || k >= pages.children.length) return; let doux = true; try { doux = !matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { /* doux */ } pages.scrollTo({ left: k * pages.clientWidth, behavior: doux ? "smooth" : "auto" }); };
  const page = () => Math.round(pages.scrollLeft / (pages.clientWidth || 1));
  pages.addEventListener("scroll", () => marquer(page()), { passive: true });   // l'onglet allumé suit le doigt
  ong.forEach((b, i) => b.addEventListener("click", () => aller(i)));
  const ca = o.querySelector(".rcp-ca"), LC = ca ? carte(M, calculer(M, Y)) : [];
  const voir = nom => { const p = LC.find(x => x.nom === nom) || LC.find(x => !x.f); ca.querySelector(".rcp-cf").innerHTML = phraseCarte(p); ca.querySelectorAll("g[data-mk-pt]").forEach(g => { const on = !!p.f && g.dataset.mkPt === p.nom; g.classList.toggle("on", on); g.setAttribute("aria-pressed", String(on)); }); };
  if (ca) { ca.addEventListener("click", e => { if (!e.target.closest("svg")) return; const g = e.target.closest("g[data-mk-pt]"); let m = null, dm = 30;   // le point le plus proche du doigt
      if (e.target.tagName === "text" && g) m = g.dataset.mkPt; else ca.querySelectorAll("circle:not(.t)").forEach(c => { const r = c.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < dm) { dm = d; m = c.parentNode.dataset.mkPt; } });
      voir(m); });
    ca.addEventListener("keydown", e => { const g = e.target.closest("g[data-mk-pt]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); voir(g.dataset.mkPt); } }); }
  document.addEventListener("keydown", clavier);
  ouvert = { o, clavier, avant: document.activeElement };
  document.body.appendChild(o); document.documentElement.classList.add("rcp-ouvert");
  o.focus();
  vu(Y);   // v24.90 : l'aperçu de décembre ne compte pas (il cachait le bandeau du 1er janvier)
}
function fermer() {
  if (!ouvert) return;
  ouvert.o.remove(); document.removeEventListener("keydown", ouvert.clavier); document.documentElement.classList.remove("rcp-ouvert");
  try { if (ouvert.avant && ouvert.avant.focus) ouvert.avant.focus(); } catch (e) { /* rien */ }
  ouvert = null;
}

/* bandeau : du 1er janvier au 31 mars (l'année) et du 1er juillet au 30 septembre (la mi-année), tant qu'il n'a été ni ouvert ni fermé sur ce téléphone (par fichier) */
const CLE_VU = "versus.moi.recapVu";
function cleFichier() { try { return String(stock.get("versus.moi.api") || "").slice(-24); } catch (e) { return ""; } }
function lusVus() { try { return JSON.parse(stock.get(CLE_VU) || "{}") || {}; } catch (e) { return {}; } }
/* v25.01 (Théo) : « 2026d » : refait en graphiques, remontré à tous ; v24.92 : « 2026c » : le récap refait se montre à tout le monde, même à qui avait ouvert l'ancien ; v24.90 : « 2026b » : ceux qui avaient ouvert l'aperçu de décembre (ou le récap faux du 1er janvier) revoient le bandeau */
function vu(Y) { try { const v = lusVus(), k = cleFichier(); v[k] = Array.from(new Set((v[k] || []).concat([Y + "d"]))).slice(-5); stock.set(CLE_VU, JSON.stringify(v)); } catch (e) { /* rien */ } }
function dejaVu(Y) { return (lusVus()[cleFichier()] || []).includes(Y + "d"); }
function bandeau(M) {
  try {
    if (!M) return "";
    const auj = new Date(), mo = auj.getMonth(), Y = mo < 3 ? auj.getFullYear() - 1 : auj.getFullYear() + .5;   // janvier à mars : l'année finie ; juillet à septembre : la mi-année
    if ((mo > 2 && mo < 6) || mo > 8 || dejaVu(Y) || !periodes(M, auj).includes(Y)) return "";
    if (!calculer(M, Y)) return "";   // v24.90 (Théo, 01/01/2027 : « normalement il doit s'afficher, pour tout le monde ») : dès le 1er janvier, sans attendre les intérêts du 31/12 (le récap dit lesquels manquent)
    return '<section class="m-rappel rcp-band" aria-label="Récap annuel"><button class="rcp-bo" type="button" data-rcp-ouvrir="' + Y + '"><span class="rcp-bi" aria-hidden="true">📒</span><b>Ton récap ' + nomP(Y) + ' est prêt</b><span class="rcp-bf" aria-hidden="true">›</span></button>' +
      '<button class="rcp-bx" type="button" data-rcp-masquer="' + Y + '" aria-label="Masquer (il reste dans Missions › Mes bilans)">✕</button></section>';
  } catch (e) { return ""; }
}
function boutons(M) {
  try {
    return periodes(M).slice(0, 4).map(Y => '<button class="bilan-b prive" type="button" data-rcp-ouvrir="' + Y + '">📒 Mon récap ' + nomP(Y) + "</button>").join("");
  } catch (e) { return ""; }
}
function brancher(v, M) {
  if (!v) return;
  v.querySelectorAll("[data-rcp-ouvrir]").forEach(b => b.addEventListener("click", () => { ouvrir(M, +b.dataset.rcpOuvrir); const band = b.closest(".rcp-band"); if (band) band.remove(); }));
  v.querySelectorAll("[data-rcp-masquer]").forEach(b => b.addEventListener("click", () => { vu(+b.dataset.rcpMasquer); const band = b.closest(".rcp-band"); if (band) band.remove();
    if (typeof toast === "function") toast("Ton récap reste dans Missions › Mes bilans."); }));
}

window.MoiRecap = { calculer, annees, periodes, bandeau, boutons, brancher, carte: (M, Y) => carte(M, calculer(M, Y)), ouvrir, fermer, _simuler: simuler };
})();
