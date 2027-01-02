/* ============================================================
   MOI · 📒 RÉCAP ANNUEL (décisions de Théo du 10/12/2026, demande de Kévin)
   Un récap PAR ANNÉE, personnel, calculé SUR CET APPAREIL à partir du fichier de la personne (rien n'est envoyé).
   v24.92 (Théo, 02/01/2027 : « tableau de bord ») : des petits graphiques au lieu des textes : performance de la bourse, gagné et versé,
   mois par mois, toi et le S&P 500, ce que chaque enveloppe a rapporté, le prêt. « Et si ? » reste, replié tout en bas.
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
const APERCU_POUR = ["Kévin"];   // joueurs qui voient aussi l'aperçu de décembre (Théo, 10/12/2026)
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
function bornes(Y) { const p = departPerso(Y); if (p) return { perso: true, deb: p, fin: Y + "-12-31", debN: +p.replace(/-/g, ""), finN: Y * 10000 + 1231 };
  return { deb: Y + "-01-01", fin: Y + "-12-31", debN: Y * 10000 + 101, finN: Y * 10000 + 1231 }; }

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
  const R = { an: Y, deb: B.deb, perso: !!B.perso, envs, bourse: bo.total, partiel: false, debutSuivi: null };
  if (!bo.total && !ep.envs.length) return null;
  // une année est « incomplète » si le suivi a commencé après le 1er janvier
  const departs = [bo.total, ...ep.envs].filter(Boolean).filter(e => !e.complet).map(e => e.d0);
  if (departs.length) { R.partiel = true; R.debutSuivi = departs.sort()[0]; }
  const dernier = [bo.total, ...ep.envs].filter(Boolean).map(e => e.d1).sort().pop();
  R.finDonnees = dernier; R.anneeFinie = dernier >= Y + "-12-01";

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

  /* volet 2 : chaque enveloppe, classée par ce qu'elle a rapporté */
  R.classement = envs.filter(e => e.fluxConnus && num(e.gain)).sort((a, b) => b.gain - a.gain);
  R.sansDetail = envs.filter(e => !(e.fluxConnus && num(e.gain)));
  R.interetsAVenir = ep.envs.filter(e => e.modele === "taux" && e.fluxConnus && Math.abs(e.gain) < 0.005 && e.v1 > 50).map(e => e.nom);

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
  const cibles = envs.filter(e => e.fluxConnus && (e.modele === "taux" ? !!e.taux : e.pts.some(x => num(x.i))));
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
    for (let mo = +B.deb.slice(5, 7); mo <= 12 && av; mo++) { const c = Y + "-" + String(mo).padStart(2, "0"), q = P.filter(x => x.d.slice(0, 7) === c); if (!q.length) continue;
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
  const perf = b && num(b.pct) ? '<div class="rcp-c"><span>Ma bourse</span><b class="rcp-g1 ' + signe(b.pct) + '">' + pct(b.pct) + "</b>" + (R.duel ? courbes([{ p: R.duel.moi, c: signe(b.pct) }], 150, 40) : "") + "</div>" : "";
  const g = '<div class="rcp-c"><span>' + (verseOk || !ep ? "Gagné" : "Gagné en bourse") + '</span><b class="rcp-g1 ' + signe(gain) + '">' + eur(gain, 0, true) + "</b><em>" + (Math.abs(v) < .5 ? "rien versé" : v > 0 ? "et " + eur(v) + " versés" : "et " + eur(-v) + " retirés") + "</em><em>" + eur(P.fin) + " à la fin</em></div>";
  /* le % et les € racontent deux choses : on ne l'explique que si l'écart saute aux yeux (v24.92, Théo : « +216 € » et « +5,5 % ») */
  const moyen = b ? (b.v0 + b.v1) / 2 : 0, attendu = b ? b.pct * moyen : 0;
  const mot = b && num(b.pct) && moyen > 50 && Math.abs(b.pct) > .005 && (b.gain * b.pct < 0 || Math.abs(b.gain) < Math.abs(attendu) * .6) ? '<p class="rcp-n">Le % suit un euro placé dès le départ. Une partie de ton argent est arrivée plus tard : elle a eu moins de temps pour gagner.</p>' : "";
  return '<div class="rcp-g' + (perf ? "" : " un") + '">' + perf + g + "</div>" + mot;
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
function htmlEnvs(R) {
  const L = R.classement; if (!L.length) return "";
  const neg = Math.max(0, ...L.map(e => -e.gain)), pos = Math.max(0, ...L.map(e => e.gain)), t = neg + pos || 1, z = neg / t * 100;
  return '<section class="rcp-s"><h3 class="rcp-t">Ce que chaque enveloppe a rapporté</h3><ul class="rcp-l">' + L.map(e => { const w = Math.abs(e.gain) / t * 100;
    return '<li class="rcp-r"><b>' + esc(e.nom) + '</b><span class="rcp-ba" aria-hidden="true"><i class="' + signe(e.gain) + '" style="left:' + (e.gain < 0 ? z - w : z).toFixed(1) + "%;width:" + w.toFixed(1) + '%"></i></span><span class="rcp-rv"><b>' + eur(e.gain, 0, true) + "</b><small>" + pctS(e.pct) + "</small></span></li>"; }).join("") + "</ul>" +
    (R.sansDetail.length ? '<p class="rcp-n">Sans détail dans ton fichier : ' + R.sansDetail.map(e => esc(e.nom)).join(", ") + ".</p>" : "") +
    (R.interetsAVenir.length ? '<p class="rcp-inc">Intérêts ' + R.an + " à noter au 31/12/" + R.an + " : " + R.interetsAVenir.map(esc).join(", ") + ".</p>" : "") + "</section>";
}
const PIRE = (x, fin) => !x || !x.d ? "" : x.d >= fin && x.e < -0.5 ? '<span class="rcp-m">Le plus gros retard, c\'est à la fin de l\'année (le même chiffre qu\'en haut).</span>'
  : x.e < -0.5 ? '<span class="rcp-m">Au pire moment (' + esc(jourL(x.d)) + ') : <b class="down">' + eur(x.e, 0, true) + "</b> par rapport à la réalité</span>"
  : '<span class="rcp-m">Jamais derrière la réalité : toujours au moins ' + eur(Math.max(0, x.e)) + " d'avance</span>";
const BAISSE = x => x && x.eur < -0.5 ? '<span class="rcp-m">Plus forte baisse en chemin : <b class="down">' + eur(x.eur, 0, true) + "</b> (" + pct(x.pct) + ", du " + esc(jourL(x.du)) + " au " + esc(jourL(x.au)) + ")</span>" : '<span class="rcp-m">Aucune baisse en chemin</span>';
function htmlLigneEtsi(l, src) {
  const t = l.cible, taux = t.modele === "taux";
  const an = src.d1.slice(0, 4), tp = t.virtuel ? tauxPeriode(t.bareme, src.d0, src.d1) : null;
  const regl = t.virtuel ? '<span class="rcp-m rcp-off">au taux officiel : ' + tp.map(x => pct(x, 1, false)).join(" puis ") + " en " + an + (t.note ? " · " + esc(t.note) : "") + "</span>" +
    (num(l.tauxMoyen) ? '<span class="rcp-m">Taux moyen de l\'année : <b>' + pct(l.tauxMoyen, 2, false) + "</b></span>" : "") +
    (src.d1 > TAUX_CONNUS_JUSQU ? '<span class="rcp-m rcp-pl">Taux connu jusqu\'au ' + esc(jjmm(TAUX_CONNUS_JUSQU)) + " ; à mettre à jour.</span>" : "") : "";
  return '<li class="rcp-e' + (t.virtuel ? " rcp-virt" : "") + '"><div class="rcp-eh"><span>Si c\'était sur ' + esc(nomE(t)) + (t.virtuel ? " (taux réglementé)" : "") + '</span><b class="' + (l.plafond ? "rcp-gris" : cls(l.ecart)) + '">' + eur(l.ecart, 0, true) + "</b></div>" +
    '<span class="rcp-sous">à la fin, par rapport à la réalité</span>' + regl +
    (l.plafond ? '<span class="rcp-m rcp-pl">Impossible en vrai : ' + esc(nomE(t)) + " est limité à " + eur(l.plafond) + " de versements" +
      (l.deja > 0.5 ? " et il y avait déjà " + eur(l.deja) + " dessus (place libre : " + eur(Math.max(0, l.plafond - l.deja)) + ")" : "") + ".</span>" : "") +
    '<span class="rcp-m">À la fin : ' + eur(l.fin) + " au lieu de " + eur(l.reel) + "</span>" + PIRE(l.pire, src.d1) +
    (taux ? '<span class="rcp-m">Aucune baisse en chemin (' + (t.livret || t.virtuel ? "un livret ne baisse jamais" : "un fonds en euros ne baisse pas") + ")</span>" : BAISSE(l.baisse)) + "</li>";
}
function htmlVolet3(R) {
  const blocs = R.etsi.map((x, j) => {
    const s = x.src, verse = s.flux.reduce((a, f) => a + f.m, 0);
    const meilleur = x.lignes[0];
    return '<details class="rcp-d"' + (j === 0 ? " open" : "") + '><summary><span class="rcp-ds"><b>L\'argent de ' + esc(nomE(s)) + "</b><small>" + eur(s.v0) + " au départ" + (Math.abs(verse) > 0.5 ? (verse > 0 ? " + " + eur(verse) + " versés" : " − " + eur(-verse) + " retirés") + " dans l'année" : "") + "</small></span>" +
      '<span class="rcp-dv">' + x.lignes.length + (x.lignes.length > 1 ? " comparaisons" : " comparaison") + "</span></summary>" +
      '<p class="rcp-p">Dans la réalité : <b>' + eur(s.v1) + "</b> à la fin de l'année. Le même argent, aux mêmes dates :</p>" +
      '<ul class="rcp-el">' + x.lignes.map(l => htmlLigneEtsi(l, s)).join("") + "</ul>" +
      (x.lignes.length > 1 ? '<p class="rcp-n">De ' + eur(x.lignes[x.lignes.length - 1].ecart, 0, true) + " à " + eur(meilleur.ecart, 0, true) + " selon l'enveloppe.</p>" : "") + "</details>";
  }).join("");
  const coups = R.dunCoup.map(x => '<li class="rcp-e"><div class="rcp-eh"><span>' + esc(Nom(x.env)) + " : tout placé le " + esc(jourL(x.le)) + '</span><b class="' + cls(x.ecart) + '">' + eur(x.ecart, 0, true) + "</b></div>" +
    '<span class="rcp-sous">à la fin, par rapport à la réalité</span>' +
    '<span class="rcp-m">Tu as versé ' + eur(x.net) + " en " + x.nbMois + " mois. Tout placé le " + esc(jourL(x.le)) + " : " + eur(x.fin) + " à la fin au lieu de " + eur(x.reel) + ".</span>" +
    PIRE(x.pire, x.env.d1) + BAISSE(x.baisse) + "</li>").join("");
  if (!blocs && !coups) return '';
  const C = R.conclusion, phr = [];
  if (C.meilleur && C.moins && C.meilleur !== C.moins) phr.push(Nom(C.meilleur) + " a le plus rapporté pour chaque euro placé (" + pct(C.meilleur.pct) + "), " + nomE(C.moins) + " le moins (" + pct(C.moins.pct) + ").");
  else if (C.meilleur) phr.push(Nom(C.meilleur) + " a fait " + pct(C.meilleur.pct) + ".");
  if (C.plusBas) phr.push((C.plusBas === C.meilleur ? "C'est aussi l'enveloppe qui a le plus baissé en chemin" : Nom(C.plusBas) + " est l'enveloppe qui a le plus baissé en chemin") + " (" + pct(C.plusBas.baisse.pct) + " au pire, le " + jourL(C.plusBas.baisse.au) + ").");
  if (C.sansBaisse.length) phr.push(C.sansBaisse.map(nomE).map((n, i) => i ? n : n.charAt(0).toUpperCase() + n.slice(1)).join(", ").replace(/, ([^,]*)$/, " et $1") + (C.sansBaisse.length > 1 ? " n'ont jamais baissé." : " n'a jamais baissé."));
  return '<details class="rcp-s rcp-etsi"><summary class="rcp-t">🔁 Et si ?<small>le même argent, placé ailleurs</small></summary>' +
    '<p class="rcp-p">On rejoue ton année avec <b>tes</b> enveloppes : le même argent, aux mêmes dates, placé dans une autre. Toujours les deux côtés : l\'écart à la fin, et le pire moment en chemin. Ce n\'est pas un conseil, juste ce qui se serait passé.</p>' +
    (phr.length ? '<div class="rcp-conc"><b>En résumé</b><p>' + esc(phr.join(" ")) + "</p></div>" : "") +
    blocs +
    (coups ? '<details class="rcp-d rcp-coup"><summary><span class="rcp-ds"><b>Au fil de l\'eau ou d\'un coup ?</b><small>Tes versements de l\'année, mais tous placés dès le début (le 1er jour, ou le jour où l\'enveloppe a commencé).</small></span></summary>' +
      '<p class="rcp-n">Ce calcul suppose que tu avais déjà tout cet argent dès le début.</p><ul class="rcp-el">' + coups + "</ul></details>" : "") + "</details>";
}
function htmlImmo(R) {
  const I = R.immo; if (!I) return "";
  return '<section class="rcp-s"><h3 class="rcp-t">Mon prêt</h3><div class="rcp-pret"><b>' + eur(I.rembourse) + "</b> remboursés" + (I.depuis ? " depuis le " + esc(jjmm(I.depuis)) : "") + ", reste <b>" + eur(I.reste) + "</b></div>" +
    (num(I.part) ? '<div class="rcp-barre" role="img" aria-label="Part du bien déjà à toi : ' + pct(I.part, 0, false) + '"><b style="width:' + (I.part * 100).toFixed(1) + '%"></b></div><p class="rcp-n">' + pct(I.part, 0, false) + " du bien est déjà à toi.</p>" : "") + "</section>";
}
function periode(R) { const m = d => MOIS_L[+d.slice(5, 7) - 1], a = m(R.deb); return R.perso ? (/^[aeiouéà]/.test(a) ? "d'" : "de ") + a + " à décembre" : "de janvier à décembre"; }
function htmlRecap(M, Y) {
  const R = calculer(M, Y); if (!R) return null;
  return '<div class="rcp-in"><header class="rcp-h"><div><h2 id="rcp-titre">Mon année ' + Y + "</h2><small>" + (R.partiel ? "depuis le " + esc(jjmm(R.debutSuivi)) : periode(R)) + ' · 🔒 privé</small></div><button class="rcp-x" type="button" aria-label="Fermer le récap">✕</button></header>' +
    (Y >= new Date().getFullYear() ? '<p class="rcp-inc">👀 Aperçu : l\'année n\'est pas finie.</p>' : "") +
    htmlTuiles(R) + htmlMois(R) + htmlDuel(R) + htmlEnvs(R) + htmlImmo(R) + htmlVolet3(R) +
    '<button class="btn rcp-ok" type="button">Fermer</button></div>';
}
let ouvert = null;
function ouvrir(M, Y) {
  const h = htmlRecap(M, Y); if (!h) { if (typeof toast === "function") toast("Pas assez de données pour le récap " + Y + "."); return; }
  fermer();
  const o = document.createElement("div");
  o.className = "rcp"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "rcp-titre"); o.tabIndex = -1;
  o.innerHTML = h;
  const clavier = e => { if (e.key === "Escape") fermer(); };
  o.addEventListener("click", e => { if (e.target === o || e.target.closest(".rcp-x, .rcp-ok")) fermer(); });
  document.addEventListener("keydown", clavier);
  ouvert = { o, clavier, avant: document.activeElement };
  document.body.appendChild(o); document.documentElement.classList.add("rcp-ouvert");
  o.focus();
  if (Y < new Date().getFullYear()) vu(Y);   // v24.90 : l'aperçu de décembre ne compte pas (il cachait le bandeau du 1er janvier)
}
function fermer() {
  if (!ouvert) return;
  ouvert.o.remove(); document.removeEventListener("keydown", ouvert.clavier); document.documentElement.classList.remove("rcp-ouvert");
  try { if (ouvert.avant && ouvert.avant.focus) ouvert.avant.focus(); } catch (e) { /* rien */ }
  ouvert = null;
}

/* bandeau : du 1er janvier au 31 mars de l'année suivante, tant qu'il n'a été ni ouvert ni fermé sur ce téléphone (par fichier) */
const CLE_VU = "versus.moi.recapVu";
function cleFichier() { try { return String(stock.get("versus.moi.api") || "").slice(-24); } catch (e) { return ""; } }
function lusVus() { try { return JSON.parse(stock.get(CLE_VU) || "{}") || {}; } catch (e) { return {}; } }
/* v24.92 (Théo) : « 2026c » : le récap refait se montre à tout le monde, même à qui avait ouvert l'ancien ; v24.90 : « 2026b » : ceux qui avaient ouvert l'aperçu de décembre (ou le récap faux du 1er janvier) revoient le bandeau */
function vu(Y) { try { const v = lusVus(), k = cleFichier(); v[k] = Array.from(new Set((v[k] || []).concat([Y + "c"]))).slice(-5); stock.set(CLE_VU, JSON.stringify(v)); } catch (e) { /* rien */ } }
function dejaVu(Y) { return (lusVus()[cleFichier()] || []).includes(Y + "c"); }
function bandeau(M) {
  try {
    if (!M) return "";
    const auj = new Date(), Y = auj.getFullYear() - 1;
    if (auj.getMonth() > 2 || dejaVu(Y) || !annees(M, auj).includes(Y)) return "";
    if (!calculer(M, Y)) return "";   // v24.90 (Théo, 01/01/2027 : « normalement il doit s'afficher, pour tout le monde ») : dès le 1er janvier, sans attendre les intérêts du 31/12 (le récap dit lesquels manquent)
    return '<section class="m-rappel rcp-band" aria-label="Récap annuel"><button class="rcp-bo" type="button" data-rcp-ouvrir="' + Y + '"><span class="rcp-bi" aria-hidden="true">📒</span><b>Ton récap ' + Y + ' est prêt</b><span class="rcp-bf" aria-hidden="true">›</span></button>' +
      '<button class="rcp-bx" type="button" data-rcp-masquer="' + Y + '" aria-label="Masquer (il reste dans Missions › Mes bilans)">✕</button></section>';
  } catch (e) { return ""; }
}
function boutons(M) {
  try {
    // v22.89 (Théo, 10/12/2026) : aperçu de l'année en cours, en décembre, pour l'admin seulement (voir à quoi ressemble le récap avant le 1er janvier)
    const a = new Date(), moiNom = typeof D !== "undefined" && D && D.session ? D.session.nom : "";
    // 👀 aperçu de décembre : l'admin, et Kévin (Théo, 10/12/2026) ; le 1er janvier il disparaît, le vrai « 📒 Mon récap » prend sa place
    const apercu = a.getMonth() === 11 && ((typeof vraiAdmin === "function" && vraiAdmin()) || APERCU_POUR.indexOf(moiNom) >= 0) ? '<button class="bilan-b prive" type="button" data-rcp-ouvrir="' + a.getFullYear() + '">👀 Aperçu récap ' + a.getFullYear() + "</button>" : "";
    return apercu + annees(M).slice(0, 3).map(Y => '<button class="bilan-b prive" type="button" data-rcp-ouvrir="' + Y + '">📒 Mon récap ' + Y + "</button>").join("");
  } catch (e) { return ""; }
}
function brancher(v, M) {
  if (!v) return;
  v.querySelectorAll("[data-rcp-ouvrir]").forEach(b => b.addEventListener("click", () => { ouvrir(M, +b.dataset.rcpOuvrir); const band = b.closest(".rcp-band"); if (band) band.remove(); }));
  v.querySelectorAll("[data-rcp-masquer]").forEach(b => b.addEventListener("click", () => { vu(+b.dataset.rcpMasquer); const band = b.closest(".rcp-band"); if (band) band.remove();
    if (typeof toast === "function") toast("Ton récap reste dans Missions › Mes bilans."); }));
}

window.MoiRecap = { calculer, annees, bandeau, boutons, brancher, ouvrir, fermer, _simuler: simuler };
})();
