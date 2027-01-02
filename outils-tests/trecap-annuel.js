/* Test (10/12/2026) · 📒 Récap annuel de Moi (js/moi-recap.js).
   FAUSSES DONNÉES UNIQUEMENT (profils inventés « Alex » et « Bea ») ; le serveur (https://script.google.com/**) est intercepté.
   Date simulée : 2 janvier 2027. moi.js est servi AVEC les 3 branchements à insérer (même texte que celui remis à l'intégrateur) :
   si un point d'ancrage n'existe plus dans moi.js, le test le dit (NON).
   - Alex : PEA (versements mensuels), CTO (un retrait), crypto (ouverte en mars), Livret A, assurance-vie fonds euros, prêt immobilier.
   - Bea : PEA (année en baisse) + Livret A, LDDS, LEP (pas de prêt).  - Bea « partielle » : suivi commencé le 15/04/2026.
   Contrôle des calculs à la main (formules écrites en clair ci-dessous), bandeau, Bilans, fiche, mode discret, 390 px clair et sombre, 0 erreur JS.
   Lancer depuis la racine : python3 -m http.server 8886 &  puis  PORT=8886 node outils-tests/trecap-annuel.js   (CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8886, RACINE = path.join(__dirname, "..");
const DOSSIER = process.env.CAPTURES || ""; if (DOSSIER) fs.mkdirSync(DOSSIER, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const proche = (a, b, tol) => typeof a === "number" && Math.abs(a - b) <= (tol === undefined ? 1 : tol);

/* ---------- branchements à insérer dans moi.js (le MÊME texte est donné à l'intégrateur) ---------- */
const BRANCHEMENTS = [
  ["bandeau + (o === \"jour\" ? htmlCoursSecours() + htmlAFaire() : \"\")",
   "bandeau + (o === \"jour\" ? htmlCoursSecours() + htmlPhotoArretee() + (window.MoiRecap ? MoiRecap.bandeau(M) : \"\") + htmlAFaire() : \"\")"],   // 17/12/2026 : + bandeau « plus de photo du soir »
  ["  brancherPunaises(v);\n  v.querySelectorAll(\"details.acc[data-acc]\")",
   "  brancherPunaises(v);\n  if (window.MoiRecap) MoiRecap.brancher(v, M);   // 📒 récap annuel : bandeau et bouton des bilans\n  v.querySelectorAll(\"details.acc[data-acc]\")"],
  ["🔒 Mon patrimoine ' + an + \"</button>\").join(\"\") + \"</div>\";",
   "🎞️ Mon patrimoine ' + an + \"</button>\").join(\"\") + (window.MoiRecap ? MoiRecap.boutons(M) : \"\") + \"</div>\";"]   // 17/12/2026 : 🎞️ (🔒 voulait dire « fermé »)
];
const moiOrig = fs.readFileSync(path.join(RACINE, "moi.js"), "utf8");
const moiBranche = moiOrig;   // moi.js est branché pour de vrai depuis v22.87 : on vérifie que chaque branchement y est, une fois
BRANCHEMENTS.forEach(([a, b], i) => { const n = moiOrig.split(b.replace("  v.querySelectorAll(\"details.acc[data-acc]\")", "")).length - 1; ok(n === 1, "Branchement " + (i + 1) + " présent une seule fois dans moi.js", n); });

/* ---------- fausses données ---------- */
const J = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), T = d => Date.parse(d + "T00:00:00Z"), num = d => +d.replace(/-/g, "");
const jours = (a, b) => Math.round((T(b) - T(a)) / J);
/** indice linéaire par morceaux entre des points d'ancrage [date, valeur] */
const lin = ancres => d => { if (d <= ancres[0][0]) return ancres[0][1]; for (let i = 1; i < ancres.length; i++) { const [d0, v0] = ancres[i - 1], [d1, v1] = ancres[i]; if (d <= d1) return v0 + (v1 - v0) * jours(d0, d) / jours(d0, d1); } return ancres[ancres.length - 1][1]; };
const finsMois = (deb, fin) => { const l = []; let [a, m] = [+deb.slice(0, 4), +deb.slice(5, 7)]; while (true) { const d = iso(Date.UTC(a, m, 0)); if (d > fin) break; l.push(d); m++; if (m > 12) { m = 1; a++; } } return l; };

function profil(o) {
  const debut = o.debut || "2025-11-01", fin = "2027-01-02", D = []; for (let t = T(debut); iso(t) <= fin; t += J) D.push(iso(t));
  const envs = o.bourse.map(e => { let v = 0, a = 0, Iprec = null; const s = D.map(d => { const I = e.indice(d), F = e.flux.filter(f => f[0] === d).reduce((x, f) => x + f[1], 0);
    if (v > 0 && Iprec) v *= I / Iprec; v += F; a += F; Iprec = I; return { v, a, i: v > 0.005 || F ? I : null }; }); return Object.assign({}, e, { s }); });
  const cols = ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr", "v_pea", "a_pea", "v_cto", "a_cto", "v_av", "a_av", "v_cr", "a_cr"];
  let ip = 100; const rows = D.map((d, j) => {
    const v = envs.reduce((x, e) => x + e.s[j].v, 0), a = envs.reduce((x, e) => x + e.s[j].a, 0);
    if (j > 0) { const v0 = envs.reduce((x, e) => x + e.s[j - 1].v, 0), F = a - envs.reduce((x, e) => x + e.s[j - 1].a, 0); if (v0 > 0) ip *= (v - F) / v0; }
    const k = n => envs.find(e => e.k === n);
    return [num(d), v, a, ip, null, null].concat(["pea", "cto", "av", "cr"].map(n => k(n) ? k(n).s[j].i : null))
      .concat(...["pea", "cto", "av", "cr"].map(n => k(n) ? [k(n).s[j].v, k(n).s[j].a] : [null, null]));
  });
  // épargne : soldes de fin de mois reconstitués depuis les mouvements (comme le serveur)
  const fins = finsMois(o.debutEp || "2025-10-31", "2027-01-31").filter(d => d <= fin);
  const solde = (k, d) => o.mvts.filter(m => m[1] === k && m[0] <= d).reduce((x, m) => x + m[2], 0);
  const em = { comptes: o.livrets, rows: fins.map(d => [d].concat(o.livrets.map((_, k) => solde(k, d)))),
    flux: o.mvts.filter(m => m[3] !== "int").map(m => [m[0], m[1], m[2]]) };
  const bourseA = d => { let r = null; rows.forEach(x => { if (x[0] <= num(d)) r = x; }); return r ? r[1] : 0; };
  const mpm = fins.map(d => { const liv = o.livrets.reduce((x, _, k) => x + solde(k, d), 0), av = solde(-1, d); return { mois: d, bourse: bourseA(d), epargne: liv + av, uc: 0, patrimoine: bourseA(d) + liv + av }; });
  const nomsB = envs.map(e => ({ nom: e.nom, type: "env", valeur: e.s[e.s.length - 1].v }));
  return { ok: true, version: 14, genere: "2027-01-02T09:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
    synthese: { valeur: rows[rows.length - 1][1], apports: rows[rows.length - 1][2], gain: 0, epargne: 0, financier: 0 },
    indices: [], enveloppes: nomsB.concat([{ nom: "Portefeuille", type: "total", valeur: rows[rows.length - 1][1] }]), groupes: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [],
    moisParMois: mpm, epargneMois: em, cibles: null, objectif: null,
    parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: o.appart || null }, prets: o.prets || null, alertes: [], perfLignes: {}, signal: null,
    historique: { cols, rows },
    ref: { enveloppes: envs.map(e => ({ nom: e.nom, regime: e.regime, perimetre: "Portefeuille", statut: "Ouvert" })).concat(o.livrets.map(n => ({ nom: n, regime: "Livret", perimetre: "Épargne", statut: "Ouvert" })))
      .concat(o.av ? [{ nom: o.av, regime: "AV", perimetre: "Épargne", statut: "Ouvert" }] : []), types: [], actifs: [], cours: {}, detenu: [], journal: [], raccourcis: [] } };
}
/* Alex : PEA 20 000 € au 31/12/2025, + 500 € le 5 de chaque mois ; CTO 10 000 €, retrait de 2 000 € le 15/09 ; crypto ouverte le 10/03 (1 000 € + 1 000 € le 10/06) */
const iPEA_A = lin([["2025-11-01", 98], ["2025-12-31", 100], ["2026-02-18", 106], ["2026-04-08", 90], ["2026-07-01", 105], ["2026-12-31", 110], ["2027-01-02", 110.5]]);
const iCTO_A = lin([["2025-11-01", 99], ["2025-12-31", 100], ["2026-03-01", 104], ["2026-06-15", 96], ["2026-12-31", 108], ["2027-01-02", 108]]);
const iCR_A = lin([["2025-11-01", 100], ["2026-03-10", 100], ["2026-05-20", 60], ["2026-12-31", 130], ["2027-01-02", 131]]);
const VERS_A = []; for (let m = 1; m <= 12; m++) VERS_A.push(["2026-" + String(m).padStart(2, "0") + "-05", 500]);
const ECH = []; { const c = 200000 / 276; let r = 200000; for (let n = 1; n <= 276; n++) { const d = iso(Date.UTC(2023, n - 1, 5)), it = r * 0.002; r = 200000 - n * c; ECH.push([d, Math.round(r), Math.round(it * 100) / 100]); } }
const ALEX = profil({
  bourse: [{ k: "pea", nom: "PEA Bourso", regime: "PEA", indice: iPEA_A, flux: [["2025-11-01", 19600]].concat(VERS_A) },
    { k: "cto", nom: "CTO Bourso", regime: "CTO", indice: iCTO_A, flux: [["2025-11-01", 9900], ["2026-09-15", -2000]] },
    { k: "cr", nom: "Crypto", regime: "Crypto", indice: iCR_A, flux: [["2026-03-10", 1000], ["2026-06-10", 1000]] }],
  livrets: ["Livret A Banque Pop."], av: "AV Quintessa",
  mvts: [["2025-06-01", 0, 10000], ["2026-07-01", 0, 2000], ["2026-12-31", 0, 200, "int"], ["2025-10-01", -1, 8000], ["2026-03-10", -1, 1000], ["2026-12-31", -1, 225, "int"]],
  appart: { prix: 250000, date: "2023-01-01" }, prets: { fin: "2045-12-05", mensuel: ECH, actuel: null, prochaine: null }
});
/* Bea : PEA 15 000 € au 31/12/2025 (année en baisse), + 300 € le 10 de chaque mois ; Livret A 22 000 €, LDDS 12 000 €, LEP 5 000 € + 5 000 € le 01/04 */
const iPEA_B = lin([["2025-11-01", 100], ["2025-12-31", 100], ["2026-03-31", 92], ["2026-05-15", 85], ["2026-12-31", 96], ["2027-01-02", 96]]);
const VERS_B = []; for (let m = 1; m <= 12; m++) VERS_B.push(["2026-" + String(m).padStart(2, "0") + "-10", 300]);
const optBea = debut => ({ debut, debutEp: debut ? "2026-04-30" : undefined,
  bourse: [{ k: "pea", nom: "PEA Fortuneo", regime: "PEA", indice: iPEA_B, flux: [[debut || "2025-11-01", 15000]].concat(VERS_B.filter(f => !debut || f[0] > debut)) }],
  livrets: ["Livret A", "LDDS", "LEP"],
  mvts: [["2025-01-01", 0, 22000], ["2026-12-31", 0, 374, "int"], ["2025-01-01", 1, 12000], ["2026-12-31", 1, 204, "int"], ["2025-01-01", 2, 5000], ["2026-04-01", 2, 5000], ["2026-12-31", 2, 236.34, "int"]] });
const BEA = profil(optBea()), BEA_P = profil(optBea("2026-04-15"));
/* Chloé : seulement un PEA de 10 000 € au 31/12/2025, rien versé en 2026 (aucun livret : les livrets réglementés « virtuels » sont comparés) */
const iPEA_C = lin([["2025-11-01", 100], ["2025-12-31", 100], ["2026-06-30", 96], ["2026-12-31", 105], ["2027-01-02", 105]]);
const CHLOE = profil({ bourse: [{ k: "pea", nom: "PEA Chloé", regime: "PEA", indice: iPEA_C, flux: [["2025-11-01", 10000]] }], livrets: [], mvts: [] });
/* 10 000 € toute l'année 2026 sur un Livret A / LDDS, au prorata des jours :
   1,7 % × 31 j (janvier) + 1,5 % × 181 j (01/02 → 31/07) + 1,7 % × 153 j (01/08 → 31/12) = 5,843 %·j / 365 → 160,08 €, taux moyen 1,6008 % */
const C_RA = 10000 * (0.017 * 31 + 0.015 * 181 + 0.017 * 153) / 365;
/* LEP : 2,7 % × 31 j + 2,5 % × 334 j → 251,70 € */
const C_LEP = 10000 * (0.027 * 31 + 0.025 * 334) / 365;

/* ---------- attendus, calculés à la main (formules en clair) ---------- */
const A = {};
// PEA d'Alex : 20 000 × 110/100 + chaque versement de 500 × 110 / indice du jour du versement
A.peaV1 = 20000 * 1.1 + VERS_A.reduce((x, f) => x + 500 * 110 / iPEA_A(f[0]), 0);
A.peaGain = A.peaV1 - 20000 - 6000; A.peaPct = 0.10;
// CTO : (10 000 × I(15/09)/100 − 2 000) × 108 / I(15/09)
A.ctoV1 = (10000 * iCTO_A("2026-09-15") / 100 - 2000) * 108 / iCTO_A("2026-09-15");
// crypto : 1 000 × 130/100 + 1 000 × 130 / I(10/06)
A.crV1 = 1000 * 1.3 + 1000 * 130 / iCR_A("2026-06-10");
// patrimoine financier : début 20 000 + 10 000 + 10 000 (Livret A) + 8 000 (AV) = 48 000 ; versé = 6 000 − 2 000 + 2 000 + 2 000 + 1 000 = 9 000
A.debut = 48000; A.fin = A.peaV1 + A.ctoV1 + A.crV1 + 12200 + 9225; A.verse = 9000; A.gain = A.fin - A.debut - A.verse;
// Livret A : taux réel = 200 € ÷ argent moyen (10 000 € × 365 j + 2 000 € × 183 j) / 365
A.livMoyen = (10000 * 365 + 2000 * 183) / 365; A.livTaux = 200 / A.livMoyen;
// Et si l'argent du Livret A avait suivi le PEA : 10 000 × 110/100 + 2 000 × 110/105 = 13 095,24 € au lieu de 12 200 €
A.liv2pea = 10000 * 1.1 + 2000 * 110 / 105; A.liv2peaEcart = A.liv2pea - 12200;
// pire moment : le 8 avril, 10 000 × 90/100 = 9 000 € au lieu de 10 000 € → −1 000 € ; plus forte baisse : 10 600 € (18/02) → 9 000 € (08/04) = −1 600 €
// d'un coup (PEA) : 20 000 × 1,1 + 6 000 × 110 / I(01/01) au lieu de A.peaV1
A.coupPEA = 20000 * 1.1 + 6000 * 110 / iPEA_A("2026-01-01") - A.peaV1;
// prêt : capital constant 200 000/276 par mois ; 2026 = échéances n° 37 à 48
const c = 200000 / 276; A.rembourse = Math.round(200000 - 36 * c) - Math.round(200000 - 48 * c); A.reste = Math.round(200000 - 48 * c); A.part = (250000 - A.reste) / 250000;
A.interets = ECH.filter(x => x[0].startsWith("2026")).reduce((s, x) => s + x[2], 0);
// Bea : PEA 15 000 × 96/100 + 300 × 96 / I(10 de chaque mois)
const Bv = {}; Bv.peaV1 = 15000 * 0.96 + VERS_B.reduce((x, f) => x + 300 * 96 / iPEA_B(f[0]), 0);
// Et si la bourse de Bea avait été sur son LDDS : taux réel 204/12 000 = 1,7 % ; 15 000 × (1 + 1,7 %) + chaque 300 € × (1 + 1,7 % × jours restants / 365)
Bv.rhoLDDS = 204 / 12000; Bv.pea2ldds = 15000 * (1 + Bv.rhoLDDS) + VERS_B.reduce((x, f) => x + 300 * (1 + Bv.rhoLDDS * jours(f[0], "2026-12-31") / 365), 0);
Bv.lepMoyen = (5000 * 365 + 5000 * jours("2026-04-01", "2026-12-31")) / 365;

/* ---------- navigateur ---------- */
const versus = { ok: true, genere: "2027-01-02T09:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function ouvrir(b, M, theme, quand) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: theme, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(quand || "2027-01-02T10:00:00"));
  await p.route("**/moi.js", r => r.fulfill({ contentType: "application/javascript", body: moiBranche }));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? M : versus) }));
  /* les écrans du jeu (« Nouvelles règles », tutos) passent devant Moi : retirés dès qu'ils apparaissent (jamais la fiche du récap) */
  await p.addInitScript(() => { new MutationObserver(() => document.querySelectorAll(".tuto, .nvs, .revel, .bulle-portrait").forEach(x => { if (!x.closest(".rcp")) x.remove(); }))
    .observe(document, { childList: true, subtree: true }); });
  await p.addInitScript(() => { for (const k of ["cle:cle-de-test", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "cle-de-test"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1200);
  await nettoyer(p);
  return { ctx, p, err };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".tuto, .wr, .revel, .bulle-portrait, .nvs, .fete, .m-ev-ov, .m-fete").forEach(x => x.remove()));
/* v25.01 : le récap est en onglets : chaque page est contrôlée à son tour */
const largeur = p => p.evaluate(() => { const o = document.querySelector(".rcp") || document.body, P = o.querySelector(".rcp-pages"); let hors = 0; const n = P ? P.children.length : 1;
  for (let i = 0; i < n; i++) { if (P) { P.scrollTo({ left: i * P.clientWidth, behavior: "instant" }); if (P.children[i].scrollWidth > P.children[i].clientWidth) hors++; } hors += [...(P ? P.children[i] : o).querySelectorAll("*")].map(e => e.getBoundingClientRect()).filter(r => r.width && (r.right > 391 || r.left < -1)).length; }
  if (P) P.scrollTo({ left: 0, behavior: "instant" }); return { l: document.documentElement.scrollWidth, sw: o.scrollWidth, hors, n }; });
async function capturer(p, nom) {
  if (!DOSSIER) return;
  const n = await p.evaluate(() => { const P = document.querySelector(".rcp-pages"); return P ? P.children.length : 0; });
  for (let i = 0; i < Math.max(1, n); i++) { if (n) await p.evaluate(i => { const P = document.querySelector(".rcp-pages"); P.scrollTo({ left: i * P.clientWidth, behavior: "instant" }); }, i); await p.waitForTimeout(150); await p.screenshot({ path: path.join(DOSSIER, nom + (n ? "-" + (i + 1) : "") + ".png") }); }
  if (n) await p.evaluate(() => document.querySelector(".rcp-pages").scrollTo({ left: 0, behavior: "instant" }));
}
const calc = (p, M, Y) => p.evaluate(([M, Y]) => { const R = MoiRecap.calculer(M, Y); if (!R) return null;
  const e = R.envs.map(x => ({ id: x.id, nom: x.nom, v0: x.v0, v1: x.v1, verse: x.verse, gain: x.gain, pct: x.pct, baisse: x.baisse, taux: x.taux }));
  const etsi = R.etsi.map(x => ({ src: x.src.id, l: x.lignes.map(l => ({ c: l.cible.id, fin: l.fin, ecart: l.ecart, tauxMoyen: l.tauxMoyen, pire: l.pire, baisse: l.baisse, plafond: l.plafond, deja: l.deja })) }));
  return { e, etsi, P: R.patrimoine, coup: R.dunCoup.map(x => ({ id: x.env.id, ecart: x.ecart, le: x.le, net: x.net })), immo: R.immo, partiel: R.partiel, debutSuivi: R.debutSuivi, conc: { m: R.conclusion.meilleur && R.conclusion.meilleur.id, b: R.conclusion.plusBas && R.conclusion.plusBas.id } }; }, [M, Y]);

(async () => {
  const b = await chromium.launch();
  /* ===== Alex ===== */
  for (const theme of ["light", "dark"]) {
    const q = "Alex · " + theme, { ctx, p, err } = await ouvrir(b, ALEX, theme);
    if (theme === "light") {
      const R = await calc(p, ALEX, 2026), E = id => R.e.find(x => x.id === id), S = (s, c) => ((R.etsi.find(x => x.src === s) || {}).l || []).find(x => x.c === c);
      ok(proche(R.P.debut, A.debut) && proche(R.P.fin, A.fin) && proche(R.P.verse, A.verse) && proche(R.P.gain, A.gain), q + " · volet 1 : début 48 000 €, fin, versé 9 000 €, gagné tout seul (fin − début − versé)", { R: R.P, A: { fin: A.fin, gain: A.gain } });
      ok(proche(E("pea").v1, A.peaV1) && proche(E("pea").gain, A.peaGain) && proche(E("pea").pct, A.peaPct, 1e-6), q + " · PEA : valeur de fin, gain (fin − début − 6 000 € versés), +10,0 % (indice 100 → 110)", E("pea"));
      ok(proche(E("pea").baisse.pct, 90 / 106 - 1, 1e-6) && E("pea").baisse.au === "2026-04-08", q + " · PEA : pire recul de l'année −15,1 % (106 le 18/02 → 90 le 08/04)", E("pea").baisse);
      ok(proche(E("cto").v1, A.ctoV1) && proche(E("cto").verse, -2000) && proche(E("cto").pct, 0.08, 1e-6), q + " · CTO : retrait de 2 000 € compté (versé −2 000 €), +8,0 %", E("cto"));
      ok(proche(E("cr").v0, 0) && proche(E("cr").v1, A.crV1) && proche(E("cr").verse, 2000) && proche(E("cr").pct, 0.30, 1e-6), q + " · crypto ouverte en mars : départ 0 €, +30,0 % depuis l'ouverture", E("cr"));
      ok(proche(E("l0").gain, 200, 0.01) && proche(E("l0").pct, A.livTaux, 1e-6), q + " · Livret A : 200 € d'intérêts, rendement 200 ÷ argent moyen (" + A.livMoyen.toFixed(2) + " €) = " + (A.livTaux * 100).toFixed(3) + " %", E("l0"));
      ok(proche(E("avep").gain, 225, 0.01) && proche(E("avep").verse, 1000, 0.01) && E("avep").nom === "AV Quintessa", q + " · assurance-vie épargne : 1 000 € versés, 225 € d'intérêts, nommée d'après le fichier", E("avep"));
      const lp = S("l0", "pea");
      ok(lp && proche(lp.fin, A.liv2pea) && proche(lp.ecart, A.liv2peaEcart), q + " · Et si le Livret A avait suivi le PEA : 10 000 × 1,10 + 2 000 × 110/105 = 13 095 € (+895 € à la fin)", lp);
      ok(lp && proche(lp.pire.e, -1000) && lp.pire.d === "2026-04-08", q + " · … mais au pire moment (8 avril) : −1 000 € par rapport à la réalité", lp && lp.pire);
      ok(lp && proche(lp.baisse.eur, -1600) && lp.baisse.du === "2026-02-18" && lp.baisse.au === "2026-04-08", q + " · … et plus forte baisse en chemin −1 600 € (10 600 € → 9 000 €)", lp && lp.baisse);
      const pl = S("pea", "l0");
      ok(pl && pl.baisse.eur === 0 && pl.ecart < 0 && pl.pire.e < 0, q + " · Et si le PEA avait été sur le Livret A : moins à la fin, aucune baisse en chemin (taux)", pl);
      ok(pl && pl.plafond === 22950, q + " · … avec le rappel du plafond du Livret A (22 950 €)", pl && pl.plafond);
      ok(!S("cr", "cto") === false && !S("pea", "cr"), q + " · une enveloppe pas encore ouverte en janvier (crypto) n'est jamais la cible d'une comparaison qui commence avant (rien d'inventé)", R.etsi.map(x => x.src + ">" + x.l.map(l => l.c).join(",")));
      const cp = R.coup.find(x => x.id === "pea");
      ok(cp && proche(cp.ecart, A.coupPEA) && cp.le === "2026-01-01" && proche(cp.net, 6000), q + " · D'un coup (PEA) : 6 000 € placés le 1er janvier au lieu de 500 €/mois → " + A.coupPEA.toFixed(0) + " €", cp);
      ok(!R.coup.some(x => x.id === "cto"), q + " · pas de « d'un coup » pour le CTO (aucun versement, un retrait seulement)");
      ok(R.immo && proche(R.immo.rembourse, A.rembourse) && proche(R.immo.reste, A.reste) && R.immo.fin === "2045-12-05" && proche(R.immo.part, A.part, 1e-4) && proche(R.immo.interets, A.interets, 0.05), q + " · immobilier : capital remboursé (12 × 724,64 €), reste dû, fin du prêt, part du bien, intérêts de l'année", { R: R.immo, A });
      ok(!R.partiel && R.conc.m === "cr" && R.conc.b === "cr", q + " · année complète ; conclusion : la crypto a le plus rapporté pour chaque euro et c'est aussi elle qui est descendue le plus bas", R.conc);
      ok(JSON.stringify(await p.evaluate(() => MoiRecap.annees(window.__M || null))) === "[]", q + " · sans fichier : aucune année");
      { // fichier commencé le 31/12/2025 : 2025 n'a qu'un relevé → pas de récap 2025 ; 2026 oui
        const M1 = JSON.parse(JSON.stringify(ALEX)); M1.historique.rows = M1.historique.rows.filter(r => r[0] >= 20251231); M1.moisParMois = M1.moisParMois.filter(r => r.mois >= "2025-12-31");
        ok(JSON.stringify(await p.evaluate(M => MoiRecap.annees(M, new Date("2027-01-02T10:00:00")), M1)) === "[2026]", q + " · fichier commencé le 31/12 : pas de récap pour une année d'un seul relevé"); }
      { // prêt commencé dans l'année (onglet Prêts) : capital envoyé par le fichier, sinon « depuis la 1re échéance »
        const ech = [["2026-03-05", 99000, 200], ["2026-04-05", 98000, 198], ["2026-12-05", 90000, 180], ["2027-01-05", 89000, 178]];
        const M2 = JSON.parse(JSON.stringify(ALEX)); M2.prets = { fin: "2040-03-05", mensuel: ech };
        const M3 = JSON.parse(JSON.stringify(M2)); M3.prets.capital = 100000;
        const [i2, i3] = await p.evaluate(([a, b]) => [MoiRecap.calculer(a, 2026).immo, MoiRecap.calculer(b, 2026).immo], [M2, M3]);
        ok(i2.rembourse === 9000 && i2.depuis === "2026-03-05" && i3.rembourse === 10000 && !i3.depuis, q + " · prêt commencé en mars : 10 000 € avec le capital envoyé ; sinon 9 000 € « depuis la 1re échéance du 05/03 »", { i2, i3 }); }
      { // intérêts du 31/12 pas encore saisis : on le dit, et le bandeau attend le 15 janvier
        const M4 = JSON.parse(JSON.stringify(ALEX)); M4.epargneMois.rows = M4.epargneMois.rows.map(r => r[0] >= "2026-12-31" ? [r[0], r[1] - 200] : r); M4.moisParMois = M4.moisParMois.map(r => r.mois >= "2026-12-31" ? Object.assign({}, r, { epargne: r.epargne - 200 }) : r);
        { const oR = optBea(); oR.mvts = oR.mvts.flatMap(m => m[3] === "int" ? [m, [m[0], m[1], -m[2]]] : [m]);   // v24.81 : intérêts utilisés ailleurs (retirés le même jour)
          const r = await p.evaluate(M => { const R = MoiRecap.calculer(M, 2026), e = R.envs.filter(x => x.livret); return { g: e.map(x => Math.round(x.gain * 100) / 100), v: e.map(x => x.v1), av: R.interetsAVenir, b: MoiRecap.bandeau(M) }; }, profil(oR));
          ok(r.g.join() === "374,204,236.34" && r.v.join() === "22000,12000,10000" && !r.av.length && /Ton récap 2026 est prêt/.test(r.b), "intérêts retirés le même jour : solde inchangé, gain compté, récap proposé dès le 2 janvier", r); }
        const x = await p.evaluate(M => { const R = MoiRecap.calculer(M, 2026); return { av: R.interetsAVenir, b: MoiRecap.bandeau(M) }; }, M4);
        ok(x.av.join() === "Livret A" && /Ton récap 2026 est prêt/.test(x.b), q + " · intérêts du Livret A pas encore saisis : bandeau dès janvier quand même, le récap le dit (v24.90)", x); }
      { // v24.90 : un compte d'épargne fermé dans l'année (onglet Archives) : 50 000 € retirés + 300 € d'intérêts, jamais « −50 000 € gagnés »
        const fer = (M, avec) => { const X = JSON.parse(JSON.stringify(M)), s = d => d < "2026-05-11" ? 50000 : 0; X.moisParMois.forEach(r => { if (typeof r.epargne === "number") r.epargne += s(String(r.mois).slice(0, 10)); });
          if (avec) X.epargneMois.fermes = { noms: ["Vieux compte"], flux: [["2025-12-31", 50000], ["2026-05-11", -50300]], rows: X.epargneMois.rows.map(r => [r[0], s(r[0])]) }; return X; };
        const z = await p.evaluate(([a, b, c]) => { const f = M => { const R = MoiRecap.calculer(M, 2026); return { v: R.patrimoine.verse, g: R.patrimoine.gain, f: R.envs.filter(e => e.ferme).map(e => [e.nom, e.gain, e.verse]), et: R.etsi.some(x => x.src.ferme || x.lignes.some(l => (l.t || l.tgt || l.env || {}).ferme)) }; }; return [f(a), f(b), f(c)]; }, [ALEX, fer(ALEX, true), fer(ALEX, false)]);
        ok(Math.abs(z[1].v - (z[0].v - 50300)) < .01 && Math.abs(z[1].g - (z[0].g + 300)) < .01 && JSON.stringify(z[1].f) === '[["Vieux compte (fermé)",300,-50300]]' && !z[1].et, q + " · compte fermé : l'argent sorti est un retrait, ses 300 € d'intérêts comptent", z);
        ok(z[2].v === null && z[2].g === null, q + " · sans le détail du compte fermé (ancien fichier) : pas de partage inventé", z[2]); }
      { const v = await p.evaluate(M => { localStorage.setItem("versus.moi.recapVu", JSON.stringify({ [String(localStorage.getItem("versus.moi.api") || "").slice(-24)]: [2026] })); const b = MoiRecap.bandeau(M); localStorage.removeItem("versus.moi.recapVu"); return b; }, ALEX); ok(/Ton récap 2026/.test(v), q + " · l'aperçu de décembre déjà ouvert ne cache plus le bandeau"); }
      ok(JSON.stringify(await p.evaluate(M => MoiRecap.annees(M, new Date("2026-12-10T10:00:00")), ALEX)) === "[2025]", q + " · le 10/12/2026 : pas de récap 2026 (année pas finie)");
    }
    // bandeau sur Aujourd'hui
    const band = await p.evaluate(() => { const x = document.querySelector("#v-moi .rcp-band"); return x ? { t: x.innerText, h: x.getBoundingClientRect().height, avantAF: !document.querySelector("#v-moi .m-afaire") || !!(x.compareDocumentPosition(document.querySelector("#v-moi .m-afaire")) & 4) } : null; });
    ok(band && /Ton récap 2026 est prêt/.test(band.t) && band.h >= 44, q + " · Aujourd'hui : bandeau « 📒 Ton récap 2026 est prêt › » en haut (au-dessus de « À faire »), touchable (≥ 44 px)", band);
    ok(!(await p.evaluate(() => !!document.querySelector(".rcp"))), q + " · aucune fenêtre ne s'ouvre toute seule");
    if (DOSSIER) await p.locator("#v-moi").screenshot({ path: path.join(DOSSIER, "alex-bandeau-" + theme + ".png"), clip: undefined }).catch(() => {});
    await nettoyer(p); await p.click("#v-moi [data-rcp-ouvrir]"); await p.waitForTimeout(400);
    const txt = await p.evaluate(() => (document.querySelector(".rcp") || {}).innerText || ""), tout = await p.evaluate(() => (document.querySelector(".rcp") || {}).textContent || "");   // textContent : aussi les comparaisons repliées
    ok(["Mon année 2026", "Ma bourse", "Gagné", "Mon argent", "Ma bourse, mois par mois", "Ce que chaque enveloppe a rapporté", "La pire baisse en chemin", "Et si ?", "Mon prêt"].every(x => tout.includes(x)), q + " · v25.01 : tous les graphiques sont là");
    ok(await p.evaluate(() => document.querySelectorAll(".rcp-mois path").length === 12 && document.querySelectorAll(".rcp-an rect").length === 4 && document.querySelectorAll(".rcp-etsi .rcp-qp:not([hidden])").length === 1), q + " · 12 barres de mois, 4 colonnes d'argent, une seule enveloppe montrée dans « Et si ? »");
    { const ou = () => p.evaluate(() => { const P = document.querySelector(".rcp-pages"); return [Math.round(P.scrollLeft / P.clientWidth * 100) / 100, [...document.querySelectorAll("[data-rcp-o]")].findIndex(b => b.getAttribute("aria-selected") === "true")].join(); });
      const noms = await p.evaluate(() => [...document.querySelectorAll("[data-rcp-o]")].map(x => x.textContent).join(" · ")); ok(noms === "Mon année · Enveloppes · Et si ?" || noms === "Mon année · Marchés · Enveloppes · Et si ?", q + " · des onglets, « Et si ? » à part (pas d'onglet Marchés sans cours)", noms);
      await p.click('[data-rcp-o]:last-child'); await p.waitForTimeout(900); const fin = noms.split(" · ").length - 1; ok(await ou() === fin + "," + fin, q + " · toucher « Et si ? » y va", await ou());
      const c = await p.context().newCDPSession(p), glisse = async (a, b) => { const d = (type, x) => c.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 500 }] }); await d("touchStart", a); for (let i = 1; i <= 8; i++) { await d("touchMove", a + (b - a) * i / 8); await p.waitForTimeout(16); } await d("touchEnd"); await p.waitForTimeout(900); };
      await glisse(60, 330); ok(await ou() === (fin - 1) + "," + (fin - 1), q + " · glisser vers la droite : l'onglet d'avant", await ou()); await glisse(330, 60); ok(await ou() === fin + "," + fin, q + " · glisser vers la gauche : l'onglet d'après", await ou());
      await p.click('[data-rcp-o]:first-child'); await p.waitForTimeout(900); ok(await ou() === "0,0", q + " · retour au premier", await ou()); }
    { const z = await p.evaluate(M => { const R = MoiRecap.calculer(M, 2026), P = R.patrimoine; return { g: R.global, v: P.verse, gain: P.gain, d: P.debut, f: P.fin, b: R.bourse.pct, t: document.querySelector(".rcp-g").innerText }; }, ALEX);
      ok(z.g && /Bourse \+ épargne/i.test(z.t) && Math.sign(z.g.pct) === Math.sign(z.gain) && Math.abs(z.g.pct) < Math.max(Math.abs(z.b), .05), q + " · v25.03 (Kévin) : le % de tout, bourse et épargne", z); }
    ok(txt.split(/\s+/).length < 330, q + " · peu de texte", txt.split(/\s+/).length);
    { const z = await p.evaluate(() => { const B = [...document.querySelectorAll("[data-rcp-q]")], b = B.find(x => /Livret A/.test(x.textContent)); b.click(); const v = [...document.querySelectorAll(".rcp-qp")].filter(x => !x.hidden); const r = { n: v.length, t: v[0].textContent, p: B.filter(x => x.getAttribute("aria-pressed") === "true").length, h: Math.min(...B.map(x => x.getBoundingClientRect().height)) }; B[0].click(); return r; });
      ok(z.n === 1 && z.p === 1 && z.h >= 40 && /PEA Bourso/.test(z.t), q + " · toucher une pastille change l'argent comparé", z); }
    if (theme === "light") { const z = await p.evaluate(M => { const X = JSON.parse(JSON.stringify(M)); D_BRUT = Object.assign({}, D_BRUT, { recapDebut: { 2026: "2026-08-01" } }); const k = X.historique.cols.indexOf("isp"); X.historique.rows.forEach((r, i) => { r[k] = 100 + i / 10; }); D_BRUT.marchesMoi = { jour: [], semaines: [], series: [], quot: { d: X.historique.rows.map(r => r[0]), s: [["CAC 40", (r, i) => 200 - i / 10 - i % 2], ["Nasdaq ×2", (r, i) => 100 + i / 5 + 6 * (i % 2)], ["Bitcoin", (r, i) => 100 + 9 * (i % 2)], ["Or", r => r[0] > 20261001 ? 50 + r[0] % 2 : null]].map(([nom, f]) => ({ nom, v: X.historique.rows.map(f) })) } };
        const R = MoiRecap.calculer(X, 2026); MoiRecap.ouvrir(X, 2026); const o = document.querySelector(".rcp"), s = { deb: R.deb, mois: R.mois.map(x => x.m), d0: R.bourse.d0, t: o.innerText, moi: R.duel.moi.slice(-1)[0][1], sp: R.duel.sp.slice(-1)[0][1], G: MoiRecap.carte(X, 2026), env: R.envs.filter(e => e.famille === "bourse").map(e => e.pct), vAtt: (() => { const c = X.historique.rows.filter(r => r[0] >= 20260731 && r[0] <= 20261231), i0 = X.historique.rows.indexOf(c[0]), q = c.slice(1).map((r, k) => (200 - (i0 + k + 1) / 10 - (i0 + k + 1) % 2) / (200 - (i0 + k) / 10 - (i0 + k) % 2) - 1), m = q.reduce((a, x) => a + x, 0) / q.length; return Math.sqrt(q.reduce((a, x) => a + (x - m) ** 2, 0) / (q.length - 1) * 365); })(), pct: R.bourse.pct, prod: R.mois.reduce((a, x) => a * (1 + x.v), 1) - 1, g: R.patrimoine.gain, sg: R.classement.reduce((a, e) => a + e.gain, 0) }; return s; }, ALEX);
      ok(z.deb === "2026-08-01" && z.d0 === "2026-07-31" && z.mois.join() === "8,9,10,11,12" && /d'août à décembre/i.test(z.t) && /Moi .*S&P 500/s.test(z.t), q + " · départ personnel (serveur) : de la photo du 31/07 à décembre, 5 mois, face au S&P 500", z);
      ok(Math.abs(z.prod - z.pct) < 1e-9 && Math.abs(z.moi - z.pct) < 1e-9 && Math.abs(z.g - z.sg) < .01, q + " · les mois multipliés = le % affiché ; les enveloppes additionnées = « Gagné »", z);
      const g = n => z.G.find(c => c.nom === n);
      ok(g("Ma bourse").g === z.pct && Math.abs(g("S&P 500").g - z.sp) < 1e-9 && ["pea", "cto", "cr"].every((k, i) => g("env-" + k) && g("env-" + k).g === z.env[i]) && g("Nasdaq ×2").f === 2 && !g("Or"), q + " · la carte : ma bourse, PEA, CTO et crypto avec les mêmes % qu'ailleurs ; un marché sans cours au départ n'a pas de point", z.G);
      ok(Math.abs(g("CAC 40").vol - z.vAtt) < 1e-9 && g("CAC 40").g < 0, q + " · volatilité recalculée à part : pareil", [g("CAC 40"), z.vAtt]);
      { await p.click('[data-rcp-o="1"]'); await p.waitForTimeout(900); const a = await p.innerText(".rcp-cf"); const bt = await p.evaluate(() => { const r = document.querySelector('.rcp-ca [data-mk-pt="env-cr"] circle:not(.t)').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.mouse.click(...bt); const c = await p.innerText(".rcp-cf"); ok(/^Moi /.test(a) && /^Crypto .*%/.test(c), q + " · toucher un point donne son résultat", [a, c]); }
      { const l = await largeur(p); ok(l.l <= 390 && l.hors === 0, q + " · la carte tient à 390 px", l); }
      await capturer(p, "aout-recap"); await p.evaluate(M => { D_BRUT = Object.assign({}, D_BRUT, { recapDebut: null, marchesMoi: null }); MoiRecap.ouvrir(M, 2026); }, ALEX); }
    ok(!/préjugent/.test(txt), q + " · pas de mention « performances passées » en bas (Théo, 10/12 : on le sait déjà)");
    ok(/\+895\s€/.test(tout) && /−1\s000\s€/.test(tout) && /−1\s600\s€/.test(tout), q + " · Et si Livret A → PEA affiché : +895 €, au pire −1 000 €, baisse −1 600 €");
    ok(!(await p.evaluate(() => document.querySelector(".rcp-ca"))), q + " · pas de carte sans cours des marchés (rien d'inventé)");
    ok(!/tu devrais|conseil(?!\s*,)|il faut que tu/i.test(txt.replace(/Ce n'est pas un conseil/g, "")), q + " · aucune phrase de conseil");
    const l1 = await largeur(p); ok(l1.l <= 390 && l1.hors === 0, q + " · fiche : rien ne déborde à 390 px", l1);
    await capturer(p, "alex-recap-" + theme);
    await nettoyer(p); await p.click(".rcp-x"); await p.waitForTimeout(200);
    ok(!(await p.evaluate(() => !!document.querySelector(".rcp"))) && !(await p.evaluate(() => !!document.querySelector("#v-moi .rcp-band"))), q + " · ✕ ferme la fiche ; le bandeau disparaît une fois le récap ouvert");
    await p.evaluate(() => Moi.rendre()); await p.waitForTimeout(200);
    ok(!(await p.evaluate(() => !!document.querySelector("#v-moi .rcp-band"))), q + " · … et ne revient pas au prochain affichage (mémorisé sur ce téléphone)");
    // Bilans (Missions, tout en bas)
    await p.evaluate(() => { const b = document.querySelector('[data-m-ong="missions"]'); if (b) b.click(); }); await p.waitForTimeout(700); await nettoyer(p);
    const bil = await p.evaluate(() => [...document.querySelectorAll("#v-moi .m-bilans button")].map(x => x.textContent));
    ok(bil.includes("📒 Mon récap 2026"), q + " · Missions › Mes bilans : « 📒 Mon récap 2026 » pour le relire plus tard", bil);
    await p.evaluate(() => { const x = [...document.querySelectorAll("#v-moi [data-rcp-ouvrir]")].find(b => b.dataset.rcpOuvrir === "2026"); x.scrollIntoView(); x.click(); }); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !!document.querySelector(".rcp")), q + " · le bouton des bilans rouvre la fiche");
    await p.keyboard.press("Escape"); await p.waitForTimeout(150);
    ok(!(await p.evaluate(() => !!document.querySelector(".rcp"))), q + " · Échap ferme la fiche");
    if (theme === "dark") {   // mode discret : aucun montant
      await p.evaluate(() => { ETAT.discret = "oui"; });
      await p.evaluate(M => MoiRecap.ouvrir(M, 2026), ALEX); await p.waitForTimeout(200);
      const t2 = await p.evaluate(() => document.querySelector(".rcp").innerText);
      ok(/•••/.test(t2) && !/\d\s€/.test(t2), q + " · mode discret : tous les montants masqués (•••), les % restent", (t2.match(/.{20}\d\s€.{5}/) || [])[0]);
      await capturer(p, "alex-recap-discret");
      await p.evaluate(() => { MoiRecap.fermer(); ETAT.discret = "non"; });
    }
    ok(!err.length, q + " · 0 erreur JS", err.slice(0, 3));
    await ctx.close();
  }
  /* ===== Bea ===== */
  for (const theme of ["light", "dark"]) {
    const q = "Bea · " + theme, { ctx, p, err } = await ouvrir(b, BEA, theme);
    if (theme === "light") {
      const R = await calc(p, BEA, 2026), E = id => R.e.find(x => x.id === id), S = (s, c) => ((R.etsi.find(x => x.src === s) || {}).l || []).find(x => x.c === c);
      ok(proche(E("pea").v1, Bv.peaV1) && proche(E("pea").pct, -0.04, 1e-6) && proche(E("pea").baisse.pct, -0.15, 1e-6), q + " · PEA : −4,0 % sur l'année, pire recul −15,0 % (100 → 85 le 15/05)", E("pea"));
      ok(proche(E("l1").taux.rho, 0.017, 1e-9) && proche(E("l2").taux.moyen, Bv.lepMoyen, 0.01), q + " · LDDS : taux réel 204/12 000 = 1,70 % ; LEP : argent moyen = (5 000 × 365 + 5 000 × 274) / 365", { ldds: E("l1").taux, lep: E("l2").taux });
      const pd = S("pea", "l1");
      ok(pd && proche(pd.fin, Bv.pea2ldds) && pd.ecart > 0 && pd.baisse.eur === 0 && pd.plafond === 12000 && pd.deja === 12000, q + " · Et si la bourse avait été sur le LDDS : " + Bv.pea2ldds.toFixed(0) + " € sûrs, sans les creux ; simulé quand même alors que le LDDS est déjà plein (12 000 € dessus) → « impossible en vrai »", pd);
      const lp = S("l1", "pea");
      ok(lp && lp.ecart < 0 && lp.pire.e < 0 && lp.baisse.eur < 0, q + " · Et si l'argent du LDDS avait suivi le PEA : moins à la fin, et un creux en chemin", lp);
      ok(!!S("livrets", "pea") && !S("livrets", "l0"), q + " · « tous tes livrets » ensemble face au PEA (jamais face à un livret)");
      ok(!R.immo, q + " · pas de prêt : pas de volet immobilier");
      ok(proche(R.P.verse, 3600 + 5000) && proche(R.P.gain, R.P.fin - R.P.debut - 8600), q + " · volet 1 : versé 3 600 € (PEA) + 5 000 € (LEP)", R.P);
      const Rp = await calc(p, BEA_P, 2026);
      ok(Rp.partiel && Rp.debutSuivi === "2026-04-15", q + " · suivi commencé le 15/04/2026 : année incomplète, dite clairement", { partiel: Rp.partiel, debut: Rp.debutSuivi });
    }
    ok(await p.evaluate(() => /Ton récap 2026 est prêt/.test((document.querySelector("#v-moi .rcp-band") || {}).innerText || "")), q + " · bandeau présent");
    await nettoyer(p); await p.click("#v-moi [data-rcp-ouvrir]"); await p.waitForTimeout(400);
    const txt = await p.evaluate(() => document.querySelector(".rcp").innerText), tout = await p.evaluate(() => document.querySelector(".rcp").textContent);
    ok(!/Mon prêt/.test(txt) && /Tous mes livrets/.test(tout) && /Impossible en vrai : plafond 12\s000\s€, déjà 12\s000\s€ dessus/.test(tout), q + " · fiche : pas d'immobilier, « tous tes livrets », rappel du plafond");
    const l1 = await largeur(p); ok(l1.l <= 390 && l1.hors === 0, q + " · fiche : rien ne déborde à 390 px", l1);
    await capturer(p, "bea-recap-" + theme);
    ok(!err.length, q + " · 0 erreur JS", err.slice(0, 3));
    await ctx.close();
  }
  /* ===== Chloé : livrets réglementés virtuels ===== */
  { const { ctx, p, err } = await ouvrir(b, CHLOE, "light");
    const R = await calc(p, CHLOE, 2026), lig = ((R.etsi.find(x => x.src === "pea") || {}).l || []), ra = lig.find(x => x.c === "rA"), lep = lig.find(x => x.c === "rLEP");
    ok(ra && proche(ra.fin, 10000 + C_RA, 0.01) && proche(ra.ecart, 10000 + C_RA - 10500, 0.05), "Chloé · 10 000 € sur un Livret A / LDDS toute l'année 2026 : +" + C_RA.toFixed(2) + " € d'intérêts (1,7 % × 31 j + 1,5 % × 181 j + 1,7 % × 153 j)", ra);
    ok(ra && proche(ra.tauxMoyen, C_RA / 10000, 1e-6), "Chloé · taux moyen de l'année : " + (C_RA / 100).toFixed(4) + " %", ra && ra.tauxMoyen);
    ok(lep && proche(lep.fin, 10000 + C_LEP, 0.01) && !lep.plafond, "Chloé · LEP : +" + C_LEP.toFixed(2) + " € (2,7 % × 31 j + 2,5 % × 334 j), 10 000 € = pile le plafond (pas « impossible »)", lep);
    await p.evaluate(M => MoiRecap.ouvrir(M, 2026), CHLOE); await p.waitForTimeout(300);
    const tout = await p.evaluate(() => document.querySelector(".rcp").textContent);
    ok(/Livret A \/ LDDS/.test(tout) && /Taux officiel : 1,7\s%\spuis 1,5\s%\spuis 1,7\s%/.test(tout), "Chloé · carte « Si c'était sur un Livret A / LDDS (taux réglementé) », « au taux officiel : 1,7 % puis 1,5 % puis 1,7 % en 2026 »");
    ok(/LEP/.test(tout) && /Si tu y as droit \(selon tes revenus\)/.test(tout), "Chloé · carte LEP avec « si tu y as droit (selon tes revenus) »");
    ok(/moyenne 1,60\s%/.test(tout) && /Aucune baisse en chemin/.test(tout), "Chloé · « Taux moyen de l'année : 1,60 % » et « aucune baisse en chemin »");
    ok(!/Taux connu jusqu'au/.test(tout), "Chloé · 2026 : taux sûrs, pas d'avertissement « à mettre à jour »");
    const l1 = await largeur(p); ok(l1.l <= 390 && l1.hors === 0, "Chloé · rien ne déborde à 390 px", l1);
    // pas de doublon quand on possède le livret ; plafond dépassé
    const RA = await calc(p, ALEX, 2026), RB = await calc(p, BEA, 2026), cA = RA.etsi.flatMap(x => x.l.map(l => l.c)), cB = RB.etsi.flatMap(x => x.l.map(l => l.c));
    ok(!cA.includes("rA") && cA.includes("rLEP") && !cB.includes("rA") && !cB.includes("rLEP"), "Pas de doublon : Alex (a un Livret A) → seulement le LEP virtuel ; Bea (Livret A, LDDS, LEP) → aucun", { cA: [...new Set(cA)], cB: [...new Set(cB)] });
    const leA = (RA.etsi.find(x => x.src === "pea") || { l: [] }).l.find(x => x.c === "rLEP");
    ok(leA && leA.plafond === 10000, "Alex · PEA (≈ 28 000 €) sur un LEP : « Impossible en vrai : … limité à 10 000 € »", leA && leA.plafond);
    const M5 = profil({ debut: "2025-03-01", bourse: [{ k: "pea", nom: "PEA Chloé", regime: "PEA", indice: iPEA_C, flux: [["2025-03-01", 10000]] }], livrets: [], mvts: [] });
    const c5 = await p.evaluate(M => { const R = MoiRecap.calculer(M, 2025); return R ? R.etsi.flatMap(x => x.lignes.map(l => l.cible.id)) : ["aucun récap"]; }, M5);
    ok(!c5.includes("rA") && !c5.includes("rLEP") && !c5.includes("aucun récap"), "Avant le 01/08/2025 (début du barème) : pas de cible réglementée, rien d'inventé");
    ok(!err.length, "Chloé · 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }
  /* ===== Bea, année incomplète : la fiche le dit ===== */
  { const { ctx, p, err } = await ouvrir(b, BEA_P, "light");
    await p.evaluate(M => MoiRecap.ouvrir(M, 2026), BEA_P); await p.waitForTimeout(300);
    const txt = await p.evaluate(() => document.querySelector(".rcp").innerText);
    ok(/depuis le 15\/04\/2026/.test(txt), "Bea partielle · « depuis le 15/04/2026 » sous le titre");
    await capturer(p, "bea-partielle-light");
    ok(!err.length, "Bea partielle · 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }
  /* ===== en décembre : pas de bandeau ===== */
  { const { ctx, p, err } = await ouvrir(b, ALEX, "light", "2026-12-20T10:00:00");
    ok(!(await p.evaluate(() => !!document.querySelector("#v-moi .rcp-band"))), "20/12/2026 · pas de bandeau (l'année n'est pas finie)");
    // v25.02 (Théo) : plus d'aperçu en avance, pour personne : le bilan de l'année s'ouvre le 1er janvier
    ok(await p.evaluate(M => { const n = D.session.nom, r = D.session.role, o = []; for (const [nom, role] of [["Kévin", "perso"], ["Théo", "admin"], ["Testeur", "perso"]]) { D.session.nom = nom; D.session.role = role; o.push(MoiRecap.boutons(M)); } D.session.nom = n; D.session.role = r; return o.every(h => !/2026/.test(h)); }, ALEX), "20/12/2026 · aucun récap 2026 en avance (admin, Kévin, joueur)");
    ok(!err.length, "20/12/2026 · 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }
  /* ===== le 1er janvier : l'aperçu disparaît, le vrai récap prend sa place ===== */
  { const { ctx, p, err } = await ouvrir(b, ALEX, "light", "2027-01-02T10:00:00");
    const r = await p.evaluate(M => { const n = D.session.nom, ro = D.session.role, o = []; for (const [nom, role] of [["Kévin", "perso"], ["Théo", "admin"]]) { D.session.nom = nom; D.session.role = role; o.push(MoiRecap.boutons(M)); } D.session.nom = n; D.session.role = ro; return o; }, ALEX);
    ok(r.every(h => !/Aperçu/.test(h) && /Mon récap 2026/.test(h)), "02/01/2027 · plus d'aperçu (Kévin, admin) : le vrai « 📒 Mon récap 2026 » à la place");
    ok(!err.length, "02/01/2027 · 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }
  /* ===== v25.02 (Théo) : la mi-année, de janvier à juin, ouverte le 1er juillet ; le récap de l'année entière le 1er janvier d'après ===== */
  const plus1 = M => JSON.parse(JSON.stringify(M).replace(/"(20(?:24|25|26|27))-/g, (x, y) => '"' + (+y + 1) + "-").replace(/\b(20(?:24|25|26|27))(?=(?:0[1-9]|1[0-2])(?:[0-2]\d|3[01])\b)/g, y => +y + 1).replace(/((?:janv\.|févr\.|mars|avr\.|mai|juin|juil\.|août|sept\.|oct\.|nov\.|déc\.) )(20(?:24|25|26|27))/g, (x, a, y) => a + (+y + 1)));
  { const P27 = plus1(ALEX), { ctx, p, err } = await ouvrir(b, P27, "dark", "2027-07-01T10:00:00");
    await p.evaluate(() => { const d = []; for (let t = Date.UTC(2026, 11, 1); t <= Date.UTC(2027, 5, 30); t += 864e5) { const j = new Date(t).getUTCDay(); if (j && j < 6) d.push(+new Date(t).toISOString().slice(0, 10).replace(/-/g, "")); }   // cours inventés
      D_BRUT = Object.assign({}, D_BRUT, { marchesMoi: { jour: [], series: [], semaines: [], quot: { d, s: ["S&P 500", "MSCI Monde", "CAC 40", "Nasdaq ×2", "Or", "Bitcoin"].map((nom, k) => ({ nom, v: d.map((x, i) => 100 + i * (k - 1.5) / 20 + (k + 1) * Math.sin(i * (k + 2)) * .6) })) } } }); });
    const r = await p.evaluate(M => { const d = s => new Date(s + "T10:00:00"), R = MoiRecap.calculer(M, 2027.5), A = MoiRecap.calculer(M, 2027);
      return { juin: MoiRecap.periodes(M, d("2027-06-30")), juil: MoiRecap.periodes(M, d("2027-07-01")), dec: MoiRecap.periodes(M, d("2027-12-31")), janv: MoiRecap.periodes(M, d("2028-01-01")), fin: R.envs.map(e => e.pts[e.pts.length - 1].d).sort().pop(), finA: A.envs.map(e => e.pts[e.pts.length - 1].d).sort().pop(), cl: R.classement.map(e => [e.nom, e.gain]), b: MoiRecap.bandeau(M), bt: MoiRecap.boutons(M),
        v: R.envs.every(e => e.pts.every(x => x.d <= "2027-06-30") && e.flux.every(f => f.d <= "2027-06-30")) }; }, P27);
    ok(!r.juin.includes(2027.5) && r.juil[0] === 2027.5 && r.dec[0] === 2027.5 && !r.dec.includes(2027) && r.janv[0] === 2027 && r.janv[1] === 2027.5, "mi-2027 : ouverte le 1er juillet, pas le 30 juin ; l'année 2027 le 1er janvier 2028, pas le 31 décembre", r);
    ok(r.v && /^2027-06/.test(r.fin) && /^2027-12/.test(r.finA), "mi-2027 : seulement janvier à juin ; l'année : les 12 mois", [r.fin, r.finA]);
    ok(/Ton récap mi-2027 est prêt/.test(r.b) && /Mon récap mi-2027/.test(r.bt), "mi-2027 : bandeau et bouton", r.b);
    await p.evaluate(M => MoiRecap.ouvrir(M, 2027.5), P27); await p.waitForTimeout(400);
    const tx = await p.evaluate(() => document.querySelector(".rcp").textContent); ok(/Mi-année 2027/.test(tx) && /de janvier à juin/.test(tx) && /Mes 6 mois/.test(tx) && /Moi face aux marchés/.test(tx) && !/NaN|undefined|2027\.5/.test(tx), "mi-2027 : titre et textes", tx.slice(0, 300));
    ok(!r.cl.some(x => Math.abs(x[1]) < .005) && /intérêts de ton épargne arrivent le 31\/12/.test(tx), "mi-2027 : pas de « 0 € » pour une épargne dont les intérêts tombent au 31/12", r.cl);
    await capturer(p, "mi2027");
    ok(await p.evaluate(M => { MoiRecap.fermer(); return !MoiRecap.bandeau(M); }, P27), "mi-2027 : bandeau caché une fois lu");
    ok(!err.length, "mi-2027 · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  /* ===== bouton retour du téléphone : ferme la fiche ===== */
  { const { ctx, p, err } = await ouvrir(b, BEA, "light");
    await p.evaluate(M => MoiRecap.ouvrir(M, 2026), BEA); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const x = fermerFenetreOuverte(); return { x, reste: !!document.querySelector(".rcp") }; });
    ok(r.x === true && !r.reste, "Retour du téléphone : ferme la fiche du récap (fermerFenetreOuverte)", r);
    // v22.91 (Théo) : en janvier, des intérêts sur un livret se datent tout seuls au 31/12 ; un dividende sur la bourse garde la date du jour
    const dts = await p.evaluate(B => { const liv = B.ref.enveloppes.find(e => e.perimetre !== "Portefeuille" && e.regime !== "AV"), bo = B.ref.enveloppes.find(e => e.perimetre === "Portefeuille");
      return { liv: Moi._dateInt(liv.nom), bo: Moi._dateInt(bo.nom), choisi: Moi._dateInt(liv.nom, "2027-01-02") }; }, BEA);
    ok(dts.liv === "2026-12-31" && dts.bo === "2027-01-02" && dts.choisi === "2027-01-02", "Janvier : intérêts d'un livret datés du 31/12 tout seuls (bourse : date du jour ; date choisie : respectée)", dts);
    // intérêts non saisis : la phrase « saisis-les à la date du 31/12 »
    const M4 = JSON.parse(JSON.stringify(BEA)); M4.epargneMois.rows = M4.epargneMois.rows.map(x => x[0] >= "2026-12-31" ? [x[0], x[1] - 374, x[2], x[3]] : x); M4.moisParMois = M4.moisParMois.map(x => x.mois >= "2026-12-31" ? Object.assign({}, x, { epargne: x.epargne - 374 }) : x);
    await p.evaluate(M => MoiRecap.ouvrir(M, 2026), M4); await p.waitForTimeout(200);
    ok(/Intérêts 2026 à noter au 31\/12\/2026 : Livret A/.test(await p.evaluate(() => document.querySelector(".rcp").textContent)), "Intérêts du Livret A pas notés : « à noter au 31/12/2026 »");
    await p.evaluate(() => MoiRecap.fermer());
    ok(!err.length, "20/12/2026 · 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }
  ok(fs.readFileSync(path.join(RACINE, "moi.js"), "utf8") === moiOrig, "moi.js est resté intact sur le disque");
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
