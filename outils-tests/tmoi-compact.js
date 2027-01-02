/* Test (15/12/2026, Théo, 12/12 : « moins de texte partout dans Moi ») · Moi plus compact : Aujourd'hui, Patrimoine, Stats, Missions, fiche d'une ligne.
   - captures 390 px, clair et sombre, de chaque écran (CAPTURES=dossier ; MODE=avant ou apres pour le préfixe des images) ;
   - relevé de TOUS les montants et % de chaque écran (replis ouverts) → CHIFFRES=fichier.json ; avec REF=fichier.json (relevé d'avant),
     le test vérifie qu'aucun chiffre n'a changé ni disparu ;
   - 0 erreur JS, rien qui déborde à 390 px, aucune carte de liste de plus de 2 lignes (Aujourd'hui, Stats) ; bouton « Voir » des rendez-vous AV aligné.
   FAUSSES DONNÉES UNIQUEMENT (profil inventé) ; le serveur (https://script.google.com/**) est intercepté.
   Lancer depuis la racine : python3 -m http.server 8800 &  puis  PORT=8800 node outils-tests/tmoi-compact.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8800, DOSSIER = process.env.CAPTURES || "", MODE = process.env.MODE || "apres";
if (DOSSIER) fs.mkdirSync(DOSSIER, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); };

/* ---------- fausses données : un profil inventé (PEA, CTO, crypto, AV Quintessa avec Artema, livrets, appartement + prêt) ---------- */
const J = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), T = d => Date.parse(d + "T00:00:00Z"), num = d => +d.replace(/-/g, "");
const ouvres = (a, b) => { const o = []; for (let t = T(a); iso(t) <= b; t += J) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) o.push(iso(t)); } return o; };
const D = ouvres("2024-12-02", "2026-12-14");
const ond = (i, a, b, c) => 1 + a * i + 0.04 * Math.sin(i / b) + 0.012 * Math.sin(i / c);
const iPEA = D.map((d, i) => 100 * ond(i, 0.00045, 23, 3.1)), iCTO = D.map((d, i) => 100 * ond(i, 0.0006, 17, 2.3)), iCR = D.map((d, i) => 100 * ond(i, 0.0009, 9, 1.7));
const iSP = D.map((d, i) => 5000 * ond(i, 0.0004, 29, 2.9)), iNQ = D.map((d, i) => 18000 * ond(i, 0.0005, 21, 3.3));
const versePEA = i => 30000 + Math.floor(i / 21) * 400, verseCTO = i => 12000 + (i > 300 ? 3000 : 0), verseCR = i => i > 120 ? 2500 : 0;
const vPEA = D.map((d, i) => versePEA(i) * iPEA[i] / 100), vCTO = D.map((d, i) => verseCTO(i) * iCTO[i] / 100), vCR = D.map((d, i) => verseCR(i) ? verseCR(i) * iCR[i] / iCR[121] : 0);
let ip = 100; const IP = D.map((d, i) => { if (i) { const v0 = vPEA[i - 1] + vCTO[i - 1] + vCR[i - 1], f = versePEA(i) + verseCTO(i) + verseCR(i) - versePEA(i - 1) - verseCTO(i - 1) - verseCR(i - 1); ip *= (vPEA[i] + vCTO[i] + vCR[i] - f) / v0; } return ip; });
const r2 = x => Math.round(x * 100) / 100;
const histo = { cols: ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr", "v_pea", "a_pea", "v_cto", "a_cto", "v_av", "a_av", "v_cr", "a_cr"],
  rows: D.map((d, i) => [num(d), r2(vPEA[i] + vCTO[i] + vCR[i]), versePEA(i) + verseCTO(i) + verseCR(i), r2(IP[i]), r2(iSP[i] / 50), r2(iNQ[i] / 180), r2(iPEA[i]), r2(iCTO[i]), null, verseCR(i) ? r2(iCR[i]) : null,
    r2(vPEA[i]), versePEA(i), r2(vCTO[i]), verseCTO(i), null, null, verseCR(i) ? r2(vCR[i]) : null, verseCR(i) || null]) };
const n = D.length - 1, VP = r2(vPEA[n]), VC = r2(vCTO[n]), VK = r2(vCR[n]), V = r2(VP + VC + VK), A = versePEA(n) + verseCTO(n) + verseCR(n);
const L = (code, nom, part, env, tot, pct, pvPct, vol) => { const valeur = r2(tot * part); return { code, nom, valeur, cours: 50 + part * 40, qte: r2(valeur / (50 + part * 40)), pru: r2((50 + part * 40) / (1 + pvPct)), pv: r2(valeur * pvPct / (1 + pvPct)), pvPct, pct, jour: r2(valeur * pct / (1 + pct)), poids: part }; };
const gPEA = [L("DCAM", "Amundi MSCI World", 0.45, "PEA", VP, 0.0042, 0.182), L("LQQ", "Amundi Nasdaq-100 ×2", 0.3, "PEA", VP, 0.0121, 0.364), L("PAEEM", "Amundi Emergents", 0.15, "PEA", VP, -0.0063, 0.051), L("ESE", "BNP S&P 500", 0.1, "PEA", VP, 0.0031, 0.127)];
const gCTO = [L("QQQ3", "WisdomTree Nasdaq ×3", 0.4, "CTO", VC, 0.0185, 0.412), L("SMH", "VanEck Semi-conducteurs", 0.35, "CTO", VC, -0.0124, 0.233), L("GLD", "SPDR Or", 0.25, "CTO", VC, 0.0028, 0.094)];
const gCR = [L("BTC", "Bitcoin", 0.7, "Crypto", VK, -0.0211, 0.287), L("ETH", "Ethereum", 0.3, "Crypto", VK, 0.0094, -0.082)];
const tot = (ls, v) => ({ valeur: v, jour: r2(ls.reduce((a, l) => a + l.jour, 0)), pct: ls.reduce((a, l) => a + l.jour, 0) / v, pv: r2(ls.reduce((a, l) => a + l.pv, 0)), pvPct: ls.reduce((a, l) => a + l.pv, 0) / (v - ls.reduce((a, l) => a + l.pv, 0)) });
const jourTot = r2([...gPEA, ...gCTO, ...gCR].reduce((a, l) => a + l.jour, 0));
const perfE = (nom, type, k) => ({ nom, type, s1: 0.0081 * k, m1: 0.0213 * k, m6: 0.0642 * k, ytd: 0.1187 * k, a1: 0.1342 * k, twr: 0.2215 * k, mwr: 0.1034 * k, vol: 0.14 + k / 20 });
const AVsup = [{ nom: "Fonds euros", investi: 20000, valeur: 20512.4, pv: 512.4, pvPct: 0.0256 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9720, pv: -280, pvPct: -0.028, note: "Indice -2,8% · sous le niveau initial (1305,12)" },
  { nom: "Ostrum Credit Ultra Short Plus", investi: 5000, valeur: 5087.15, pv: 87.15, pvPct: 0.0174 }, { nom: "Total AV", investi: 35000, valeur: 35319.55, pv: 319.55, pvPct: 0.0091 }];
const fins = []; for (let a = 2024, m = 12; a < 2026 || m <= 11; m === 12 ? (a++, m = 1) : m++) fins.push(iso(Date.UTC(a, m, 0)));
const valA = d => { let r = histo.rows[0]; histo.rows.forEach(x => { if (x[0] <= num(d)) r = x; }); return r[1]; };
const mpm = fins.map((d, i) => ({ mois: d, bourse: valA(d), epargne: 30000 + i * 350, uc: 0, patrimoine: valA(d) + 30000 + i * 350 + 60000 }));
const ECH = []; { let r = 180000; for (let k = 0; k < 300; k++) { const d = iso(Date.UTC(2022, 5 + k, 5)), it = r2(r * 0.0015); r = Math.max(0, r - 600); ECH.push([d, r, it]); } }
const moi = () => ({ ok: true, version: 14, genere: "2026-12-15T09:40:00", majTexte: "Mis à jour le 15/12 à 09:40", versusLie: true, anomalies: "", rappel: "", marches: "", personne: "Alex",
  synthese: { valeur: V, apports: A, gain: r2(V - A), gainPct: (V - A) / A, epargne: 33200, financier: r2(V + 33200 + 35319.55), jour: jourTot, jourPct: jourTot / (V - jourTot), latente: r2(V - A), latentePct: (V - A) / A, epargneLibelle: "livrets et assurance-vie" },
  indices: [{ nom: "S&P 500", pct: 0.0034 }, { nom: "Nasdaq 100", pct: 0.0071 }],
  enveloppes: [Object.assign(perfE("PEA Bourso", "env", 1), { valeur: VP, gain: r2(VP - versePEA(n)), gainPct: (VP - versePEA(n)) / versePEA(n) }), Object.assign(perfE("CTO Bourso", "env", 1.3), { valeur: VC, gain: r2(VC - verseCTO(n)), gainPct: (VC - verseCTO(n)) / verseCTO(n) }),
    Object.assign(perfE("Crypto", "env", 1.8), { valeur: VK, gain: r2(VK - 2500), gainPct: (VK - 2500) / 2500 }), Object.assign(perfE("Portefeuille", "total", 1.1), { valeur: V, gain: r2(V - A), gainPct: (V - A) / A }),
    perfE("S&P 500 (ETF en €)", "indice", 0.9), perfE("Nasdaq 100 (ETF en €)", "indice", 1.2)],
  groupes: [{ env: "PEA Bourso", total: tot(gPEA, VP), lignes: gPEA }, { env: "CTO Bourso", total: tot(gCTO, VC), lignes: gCTO }, { env: "Crypto", total: tot(gCR, VK), lignes: gCR }],
  fiscalite: [{ nom: "PEA Bourso", gainNet: 6120, impot: 1180, fiscal: "05/03/2029" }, { nom: "CTO Bourso", gainNet: 2810, impot: 1205, fiscal: "—" }, { nom: "Crypto", gainNet: 640, impot: 274, fiscal: "—" }, { nom: "Portefeuille", gainNet: 9570, impot: 2659 }],
  epargne: [{ nom: "Livret A Banque Pop.", type: "Livret A", solde: 22950, taux: 0.017, prevus: 368.4, acquis: 351.2, fin31: 23318.4 }, { nom: "LDDS Bourso", type: "LDDS", solde: 10250, taux: 0.017, prevus: 162.1, acquis: 150, fin31: 10412.1 },
    { nom: "Total épargne", solde: 33200, acquis: 501.2, fin31: 33730.5 }],
  supports: AVsup,
  histoAV: { dates: [], ordres: [["2024-06-10", "Apport", "", 20000], ["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-09-02", "Achat", "OSTRUM", 5000], ["2026-11-30", "Relevé", "ARTEMA", 9850], ["2026-12-12", "Relevé", "ARTEMA", 9720]] },
  immo: [{ nom: "Appartement (prix d'achat)", montant: 245000, note: "Acheté en juin 2022" }, { nom: "Prêts restants", montant: -96400, note: "Prochaine échéance le 05/01/2027 : 600,00 € + assurance 18,40 € = 618,40 €." }, { nom: "Valeur nette", montant: 148600 }, { nom: "Patrimoine net", montant: 252439 }],
  versus: null, frais: [{ nom: "PEA Bourso", ter: 0.0031, annuel: 132 }, { nom: "CTO Bourso", ter: 0.0062, annuel: 96 }],
  moisParMois: mpm, cibles: null, objectif: { cible: 1000000, date: "2045-12-31" },
  perfLignes: Object.fromEntries([...gPEA.map(l => ["PEA Bourso|" + l.code, { ticker: "EPA:" + l.code, s1: 0.011, m1: 0.024, m6: 0.07, ytd: 0.12, a1: 0.15, seanceDu: "2026-12-14" }]), ...gCTO.map(l => ["CTO Bourso|" + l.code, { ticker: "NASDAQ:" + l.code, s1: 0.02, m1: 0.04, m6: 0.1, ytd: 0.2, a1: 0.25, seanceDu: "2026-12-14" }])]),
  vol: { t: { "EPA:DCAM": { v: 0.128, an: true, n: 250 }, "EPA:LQQ": { v: 0.41, an: true, n: 250 }, "NASDAQ:QQQ3": { v: 0.62, an: true, n: 250 }, "NASDAQ:SMH": { v: 0.33, an: true, n: 250 } } },
  historique: histo,
  parametres: { rappels: [{ nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-11-30", prochaine: "2026-12-14", statut: "⚠ À faire" }, { nom: "Point PEA du mois", derniere: "2026-11-30", prochaine: "2026-12-31", statut: "✓ À jour" }],
    taux: { livretA: 0.017, ldds: 0.017, lep: 0.025 }, fondsEuros: { taux: 0.025, annee: 2025, bonus: 0.005, bonusFin: "2027-12-31" },
    artema: { suivi: true, initial: 1305.12, actuel: 1268.31, date: "2026-12-11", histo: [["2026-12-04", 1305.12], ["2026-12-11", 1268.31]], parts: { date: "2026-12-12", n: 7.6625 } },
    appart: { prix: 245000, date: "2022-06-01" } },
  prets: { fin: "2047-05-05", mensuel: ECH, actuel: { date: "2026-12-05", restant: 96400 }, prochaine: { date: "2027-01-05", echeance: 600, assurance: 18.4, restant: 95800 }, interetsAnnee: 1820.5, interetsRestants: 21500 },
  alertes: [], signal: null,
  ref: { enveloppes: [{ nom: "PEA Bourso", regime: "PEA", perimetre: "Portefeuille", statut: "Ouvert", ouverture: "2019-03-05" }, { nom: "CTO Bourso", regime: "CTO", perimetre: "Portefeuille", statut: "Ouvert" }, { nom: "Crypto", regime: "Crypto", perimetre: "Portefeuille", statut: "Ouvert" },
    { nom: "AV Quintessa Banque Pop.", regime: "AV", perimetre: "Épargne", statut: "Ouvert", ouverture: "2024-06-10" }, { nom: "Livret A Banque Pop.", regime: "Livret", perimetre: "Épargne", statut: "Ouvert" }, { nom: "LDDS Bourso", regime: "Livret", perimetre: "Épargne", statut: "Ouvert" }],
    types: [], actifs: [], cours: {}, detenu: [], journal: [], raccourcis: [] } });
const MK = ouvres("2025-06-02", "2026-12-14");
const versus = { ok: true, genere: "2026-12-15T09:40:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Alex", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: { jour: [{ nom: "S&P 500", pct: 0.0034, heure: "14/12 22:00" }, { nom: "Nasdaq-100", pct: 0.0071, heure: "14/12 22:00" }, { nom: "Or non couvert", pct: -0.0042, heure: "14/12 22:00" }],
    series: [{ nom: "S&P 500", v: [1, 1] }, { nom: "Nasdaq-100", v: [1, 1] }, { nom: "Or non couvert", v: [1, 1] }], semaines: ["2026-12-04", "2026-12-11"],
    quot: { d: MK.map(num), s: [{ nom: "S&P 500", v: MK.map((d, i) => r2(5000 * ond(i, 0.0004, 29, 2.9))) }, { nom: "Nasdaq-100", v: MK.map((d, i) => r2(18000 * ond(i, 0.0005, 21, 3.3))) }, { nom: "Or non couvert", v: MK.map((d, i) => r2(2000 * ond(i, 0.0003, 13, 2.1))) }] } },
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Alex" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };

async function page(b, theme, larg) {
  const ctx = await b.newContext({ viewport: { width: larg || 390, height: 844 }, serviceWorkers: "block", locale: "fr-FR", colorScheme: theme === "sombre" ? "dark" : "light", deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-15T10:00:00"));
  await p.route("https://script.google.com/**", r => { const d = r.request().postData() || "";
    if (/FAUXMOI/.test(r.request().url()) && r.request().method() === "POST" && !/"action":"data"/.test(d)) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi() : versus) }); });
  await p.addInitScript(() => { try { localStorage.setItem("versus.moi.mkDt", "1"); } catch (e) { /* rien */ } }); await p.addInitScript(t => { for (const [k, v] of [["cle", "c"], ["q3dAffichette", "1"], ["tuto1", "1"], ["bullePortrait", "1"], ["moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"], ["moi.cle", "c"], ["etat", JSON.stringify({ ouverture: "moi" })], ["theme", t === "sombre" ? "sombre" : "clair"]]) localStorage.setItem("versus." + k, v); }, theme);
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  return { ctx, p, err };
}
async function onglet(p, k) {
  await p.evaluate(k => { document.querySelectorAll(".revel, .tuto").forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="' + k + '"]'); if (t) t.click(); }, k);
  await p.waitForTimeout(900); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
}
async function capture(p, nom) {
  if (!DOSSIER) return;
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .bulle-portrait").forEach(e => e.remove()));
  await p.screenshot({ path: path.join(DOSSIER, MODE + "-" + nom + ".png"), fullPage: true });
}
/** tous les montants (€) et % de l'écran, replis ouverts : chaque valeur distincte (texte normalisé) */
const chiffres = p => p.evaluate(() => {
  document.querySelectorAll("#v-moi details").forEach(d => d.open = true);
  document.querySelectorAll("#v-moi [hidden]").forEach(d => { if (d.closest("#v-moi .m-pf-d, #v-moi .m-note-d, #v-moi .m-sup")) d.hidden = false; });
  const w = document.createTreeWalker(document.getElementById("v-moi"), NodeFilter.SHOW_TEXT), bouts = []; while (w.nextNode()) bouts.push(w.currentNode.nodeValue);
  const t = bouts.join(" | ").replace(/[\u202f\u00a0]/g, " ");   // un séparateur entre deux éléments (pas de « +1 » collé au « 1k€ » d'à côté)
  const m = t.match(/[+\-−]?\s?\d{1,3}(?: \d{3})*(?:,\d+)?\s?(?:€|%|k€)/g) || [];
  return [...new Set(m.map(x => x.replace(/\s/g, "").replace("−", "-")))].sort();
});
/** débordements : éléments visibles plus larges que leur boîte, ou qui sortent de l'écran */
const deborde = p => p.evaluate(() => [...document.querySelectorAll("#v-moi *")].filter(e => { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === "hidden") return false;
  if (e.closest(".sr, svg, .m-barres, .stack, .chips, .seg, .f-seg, .m-mk-rang, [style*='overflow']")) return false;
  return r.right > 391 || (e.scrollWidth > e.clientWidth + 2 && ["visible", "hidden", "clip"].includes(getComputedStyle(e).overflowX) && getComputedStyle(e).textOverflow !== "ellipsis" && e.children.length === 0); }).slice(0, 8).map(e => e.className + " « " + e.textContent.trim().slice(0, 40) + " »"));

(async () => {
  const b = await chromium.launch(), releve = {}, REF = process.env.REF ? JSON.parse(fs.readFileSync(process.env.REF, "utf8")) : null;
  for (const theme of ["clair", "sombre"]) {
    const { ctx, p, err } = await page(b, theme);
    for (const k of ["jour", "patrimoine", "stats", "missions"]) {
      await onglet(p, k);
      await capture(p, k + "-" + theme);
      const db = await deborde(p); ok(!db.length, theme + " · " + k + " : rien ne déborde à 390 px", db);
      if (k === "patrimoine") {
        const ecart = await p.evaluate(() => [...document.querySelectorAll(".av-rdv > div")].filter(d => d.querySelector("button") && d.querySelector("span").getBoundingClientRect().height < 26).map(d => { const t = d.querySelector("span").getBoundingClientRect(), bt = d.querySelector("button").getBoundingClientRect(); return Math.round(Math.abs((t.top + t.height / 2) - (bt.top + bt.height / 2)) * 10) / 10; }));
        ok(ecart.length && ecart.every(e => e <= 1.5), theme + " · rendez-vous AV sur une ligne : chaque bouton centré sur son texte (écarts des boîtes " + ecart.join(", ") + " px)");
        /* ce que l'œil voit : la ligne d'écriture du mot « Voir » et celle de la 1re ligne du texte (milieu des lettres, mesuré sur le texte lui-même) */
        const gl = await p.evaluate(() => [...document.querySelectorAll(".av-rdv > div")].filter(d => d.querySelector("button")).map(d => {
          const rg = n => { const r = document.createRange(); r.selectNodeContents(n); return r.getClientRects()[0]; };
          const s = d.querySelector("span"), tn = [...s.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()), a = rg(tn), b = rg(d.querySelector("button").firstChild);
          return Math.round(Math.abs(a.bottom - b.bottom) * 10) / 10; }));
        ok(gl.length && gl.every(e => e <= 1), theme + " · rendez-vous AV : « Voir » / « Ajuster » écrits sur la même ligne que leur texte (écart des lignes d'écriture " + gl.join(", ") + " px)");
        if (DOSSIER) { await p.evaluate(() => { const z = document.querySelector(".av-rdv"); if (z) z.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(200); const z = await p.$(".av-rdv"); if (z) await z.screenshot({ path: path.join(DOSSIER, MODE + "-rdv-" + theme + ".png") }).catch(() => {}); }
      }
      if (k === "jour") {   // relecture moi-utilisateur (15/12) : la légende de la volatilité, visible et sur une ligne
        const lg = await p.evaluate(() => { const e = document.querySelector(".nv-vo-leg"); if (!e) return null; const r = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight); return { t: e.textContent, vu: !!e.offsetParent, l: Math.round((r.height - parseFloat(getComputedStyle(e).paddingTop)) / lh), d: e.scrollWidth > e.clientWidth + 1 }; });
        ok(lg && lg.vu && lg.l === 1 && !lg.d && /volatilité/.test(lg.t), theme + " · légende « 🟢 🟠 🔴 % = volatilité » visible sous le Portefeuille, une ligne", lg);
        const ai = await p.evaluate(() => (document.querySelector(".nv-vo-aide") || {}).textContent || "");
        ok(/^Volatilité/.test(ai) && !/Vol\. =/.test(ai), theme + " · l'aide repliée ne commence plus par « Vol. = »", ai.slice(0, 50));
      }
      if (k === "patrimoine") {
        const fe = await p.evaluate(() => { const d = [...document.querySelectorAll(".av-rdv > div")].find(x => /Fonds euros/.test(x.textContent)); const sm = d && d.querySelector("small"); return sm ? { bloc: getComputedStyle(sm).display, avant: getComputedStyle(sm, "::before").content, t: sm.textContent } : null; });
        ok(fe && fe.bloc === "block" && (fe.avant === "none" || fe.avant === "normal") && /^bonus/.test(fe.t), theme + " · fonds euros : la 2e ligne en bloc, sans « · » devant (« " + (fe && fe.t) + " »)", fe);
        const pr = await p.evaluate(() => [...document.querySelectorAll(".m-pret > div")].map(d => d.textContent).join(" | "));
        ok(/prêt classique/.test(pr), theme + " · « prêt classique » visible dans les cases du prêt", pr.slice(0, 160));
        ok(await p.evaluate(() => /règle des quinzaines|estimation/.test((document.querySelector(".m-int31 small") || {}).textContent || "")), theme + " · intérêts des livrets : « règle des quinzaines » (ou « estimation ») visible");
      }
      if (k === "jour" || k === "stats") {
        const hautes = await p.evaluate(() => [...document.querySelectorAll("#v-moi .m-liste .r, #v-moi .m-env-r, #v-moi .m-carte-s")].filter(e => e.offsetParent).map(e => { const lh = parseFloat(getComputedStyle(e).lineHeight) || 18; return { t: e.textContent.trim().slice(0, 30), l: Math.round(e.getBoundingClientRect().height / lh) }; }).filter(x => x.l > 3));
        ok(!hautes.length, theme + " · " + k + " : aucune carte de liste de plus de 2 lignes", hautes);
      }
      if (k === "jour") await p.evaluate(() => {   // tout ouvert : chaque enveloppe et le détail de chaque ligne (le cours et le PRU y sont)
        document.querySelectorAll('#v-moi .m-enve:not(.ouvert) .nv-h').forEach(b => b.click());
        document.querySelectorAll("#v-moi .m-l[data-code]").forEach(el => { if (!el.querySelector(".m-ligne-det")) el.click(); }); });
      releve[theme + "-" + k] = await chiffres(p);
      if (k === "jour") {   // la fiche d'une ligne (toucher une barre)
        await onglet(p, "patrimoine"); await onglet(p, "jour");
        await p.evaluate(() => { const bt = document.querySelector('#v-moi [data-aller-ligne="PEA Bourso|LQQ"]'); if (bt) bt.click(); }); await p.waitForTimeout(900);
        await capture(p, "fiche-" + theme);
        await p.keyboard.press("Escape").catch(() => {}); await p.evaluate(() => { const f = document.querySelector(".m-fiche-f, .feuille .fermer, [data-fermer]"); if (f) f.click(); });
      }
    }
    ok(!err.length, theme + " · 0 erreur JS", err);
    await ctx.close();
  }
  { // 360 px (petit téléphone) : rien ne coupe dans Aujourd'hui (lignes, légende) ni dans Patrimoine
    const { ctx, p, err } = await page(b, "clair", 360);
    for (const k of ["jour", "patrimoine"]) {
      await onglet(p, k);
      if (k === "jour") await p.evaluate(() => document.querySelectorAll('#v-moi .m-enve:not(.ouvert) .nv-h').forEach(b => b.click()));
      const c = await p.evaluate(() => [...document.querySelectorAll("#v-moi .nv-vl, #v-moi .nv-vo-leg, #v-moi .nv-ln b, #v-moi .m-pret > div > *, #v-moi .av-rdv > div")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== "ellipsis").map(e => e.className + " « " + e.textContent.slice(0, 30) + " »"));
      ok(!c.length, "360 px · " + k + " : rien ne coupe", c);
      const db = await p.evaluate(() => [...document.querySelectorAll("#v-moi *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > 361 && !e.closest(".sr, svg, .chips, .seg, .f-seg, .m-barres"); }).slice(0, 5).map(e => e.className));
      ok(!db.length, "360 px · " + k + " : rien ne sort de l'écran", db);
      if (DOSSIER && k === "jour") await capture(p, "jour-360-clair");
    }
    ok(!err.length, "360 px · 0 erreur JS", err); await ctx.close();
  }
  if (process.env.CHIFFRES) fs.writeFileSync(process.env.CHIFFRES, JSON.stringify(releve, null, 1));
  if (REF) for (const k of Object.keys(REF)) {
    const manque = REF[k].filter(x => !(releve[k] || []).includes(x)), nouveau = (releve[k] || []).filter(x => !REF[k].includes(x));
    ok(!manque.length && !nouveau.length, k + " : mêmes montants et % qu'avant (" + REF[k].length + " valeurs)", { manque, nouveau });
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTOUT OUI"); process.exit(ko.length ? 1 : 0);
})();
