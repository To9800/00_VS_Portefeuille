/* Test v23.75 (Théo, 15/12/2026) : périodes des classements. Déc. 2026 : 3 M · 6 M · YTD · 1 an · Tout (YTD par défaut). En 2027 : 3 M · 6 M · 1 an · 2027+ · Tout (2027+ par défaut, YTD caché). En 2028 : YTD revient, 2027+ reste. « 1 M » retiré. Fausses données. Lancer : PORT=… API_VERSUS=… node outils-tests/tperiodes-2027.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", CAPT = process.env.CAPTURES || "";
const API = fs.readFileSync(process.env.API_VERSUS || __dirname + "/../../app_scripts/versus/API.js", "utf8");
const masquer = eval("(" + API.match(/function vsMasquerMontants_\(o, nomMoi\) \{[\s\S]*?\n\}\n/)[0].replace("function vsMasquerMontants_", "function") + ")");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const moisJusqua = j => { const KS = []; for (let y = 2026; y <= 2027; y++) for (let m = 1; m <= 12; m++) { const k = y * 100 + m; if (k >= 202610 && k <= j) KS.push(k); } return KS; };
function pilote(nom, base, jusqua) {
  const st = [{ v: 0, cum: 0 }, { v: 0, cum: 0 }], rows = [];
  moisJusqua(jusqua).forEach((k, i) => { const sai = [], calc = [];
    const env = [0, 1].map(e => { const prev = st[e].v; const verse = i === 0 ? base * (e ? .4 : .6) : (rnd() < .5 ? Math.round((.01 + rnd() * .02) * base) : 0);
      const val = Math.round((prev + verse) * (1 + (rnd() - .45) * .08) * 100) / 100, gain = val - prev - verse, den = prev + verse / 2;
      st[e].cum += verse; st[e].v = val; return { verse, val, gain, r: den > 0 ? gain / den : null, cum: st[e].cum, prev }; });
    env.forEach(x => sai.push(x.verse, x.val)); sai.push(null, null, null, null);
    const T = { verse: env[0].verse + env[1].verse, val: env[0].val + env[1].val, prev: env[0].prev + env[1].prev, cum: env[0].cum + env[1].cum };
    T.gain = T.val - T.prev - T.verse; T.r = T.prev + T.verse / 2 > 0 ? T.gain / (T.prev + T.verse / 2) : null;
    [T, env[0], env[1]].forEach(x => calc.push(x.verse, x.val, x.gain, x.r, x.cum)); for (let j = 0; j < 10; j++) calc.push(0);
    rows.push([k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", sai, calc]); });
  return { nom, rows };
}
/* des cartes et des pronostics variés (révélés : mois passés), pour exercer chaque morceau du pourquoi (Pari perdu → plancher à 0 compris) */
function jeuDe(jusqua) {
  const C = {}, P = {}, ids = ["turbo", "aspiration", "pluie", "pari"];
  moisJusqua(jusqua).filter(k => k >= 202701).forEach((k, i) => NOMS.forEach((n, j) => {
    const id = ids[(i + j) % 4], prec = ((C[n] || {})[k - 1] || {}).c; if (id === prec) return;   // pas deux mois de suite la même carte
    (C[n] = C[n] || {})[k] = id === "pari" ? { c: "pari", cible: NOMS[(j + 1 + i) % 5] === n ? NOMS[(j + 2) % 5] : NOMS[(j + 1 + i) % 5] } : { c: id };
    (P[n] = P[n] || {})[k] = { v: NOMS[(i * 3 + j) % 5], i: (i + j) % 2 ? "h" : "b", p: Math.round((rnd() * 6 - 2) * 10) / 10 }; }));
  return { cartes: { 2027: C }, pronos: { 2027: P } };
}
function donnees(o) {
  seed = 11;
  const KS = moisJusqua(o.jusqua), J = jeuDe(o.jusqua);
  const d = { ok: true, version: 91, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
    personnes: NOMS.map(n => pilote(n, 20000 + 90000 * rnd(), o.jusqua)),
    marche: { indices: ["S&P 500"], mois: KS.map((k, i) => [k, [0.012, -0.018, 0.004, 0.021, -0.006, 0.009][i % 6]]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: J.cartes, duels: {}, pronos: J.pronos, votes: {},
    // ⚠️ des rivaux d'AUTRES pilotes glissés exprès dans les données : l'appli ne doit jamais les montrer (le vrai serveur les masque déjà)
    rivaux: { 2027: { "Kévin": { r: "Nicolas" }, "Clément": { r: "Théo" }, "Devlin": { r: "Kévin" }, "Nicolas": { r: "Devlin" } } }, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {},
    monRival: { 2027: { r: "Clément" } }, monVote: {} };
  const m = masquer(d, "Théo"); m.session = o.admin ? { role: "admin" } : { role: "perso", nom: "Théo" }; return m;
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const rep = donnees(o);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : rep) }); });
  await p.addInitScript(o => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.bullePortrait", "1");
    localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.ecurieTeaser", "1"); localStorage.setItem("versus.chauffeFete", "202612"); localStorage.setItem("versus.revele", "209912"); for (let k = 202701; k <= 202712; k++) localStorage.setItem("versus.piegeMois." + k, "1");
    ["2026", "2027"].forEach(y => { localStorage.setItem("versus.gpVu." + y, o.vu && o.vu[y] ? String(o.vu[y]) : y + "12"); localStorage.setItem("versus.baVu." + y, y + "12"); });
    if (o.adminOn) sessionStorage.setItem("versus.adminOn", "1"); if (o.vueJoueur) localStorage.setItem("versus.vueJoueur", "1"); }, { adminOn: !!o.adminOn, vueJoueur: !!o.vueJoueur, vu: o.vu || null });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await nettoie(p);
  return { ctx, p, err };
}
const nettoie = p => p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait, .nv-paquet, [role=dialog]").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
/** Podium › Course de la saison y (étape par défaut) */
const course = (p, y) => p.evaluate(async y => { choisirSaison(y); ETAT.podium = "gp"; GP_ETAPE = null; GP_CHAUFFE = false; CS_OUVERT = ""; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900));
  document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait, .nv-paquet, .nv-bulle, [role=dialog]").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); }, y);
/** ouvre chaque ligne, touche chaque mois : ce qui est affiché comparé au calcul de l'appli */
const KO = [], OK = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); if (!c) KO.push(m); };
const mur = (p, per) => p.evaluate(async per => { document.querySelectorAll(".titres-an, .titres-bd").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); ETAT.per = per; garder(); allerA("mois"); rendreMois(); await new Promise(r => setTimeout(r, 300));
  const h = [...document.querySelectorAll("#v-mois h2.sec")].find(x => /Mur des records/.test(x.textContent)); const recs = [...document.querySelectorAll("#v-mois .rec em")].map(x => x.textContent), notes = [...document.querySelectorAll("#v-mois p.note")].map(x => x.textContent).join(" ");
  return { titre: h ? h.textContent : "", recs, notes, euro: /€/.test(document.querySelector("#v-mois").textContent) }; }, per);
(async () => { const b = await chromium.launch();
  const cas = [
    { quand: "2026-12-15T10:00:00Z", jusqua: 202611, att: ["3m", "6m", "ytd", "12m", "tout"], def: "ytd" },
    { quand: "2027-03-10T10:00:00Z", jusqua: 202702, att: ["3m", "6m", "12m", "d27", "tout"], def: "d27" },
    { quand: "2028-02-10T10:00:00Z", jusqua: 202712, att: ["3m", "6m", "ytd", "12m", "d27", "tout"], def: "d27" } ];
  for (const c of cas) { const { ctx, p, err } = await page(b, c); const j = c.quand.slice(0, 10);
    const r = await p.evaluate(() => { allerA("mois"); rendreMois(); const boutons = [...document.querySelectorAll("#v-mois [data-per], #v-mois .per button, #v-mois .filtres button")].map(x => x.textContent.trim());
      return { ids: periodes().map(x => x[0]), def: periodeParDefaut(), per: ETAT.per, boutons, txt: document.querySelector("#v-mois").textContent }; });
    OK(JSON.stringify(r.ids) === JSON.stringify(c.att), j + " : périodes proposées = " + c.att.join(" · "), r.ids);
    OK(r.def === c.def && r.per === c.def, j + " : période par défaut = " + c.def, { def: r.def, per: r.per });
    OK(!r.ids.includes("mois") && !/\b1 M\b/.test(r.txt), j + " : plus de « 1 M »");
    if (c.def === "d27") OK(/2027\+/.test(r.txt), j + " : le bouton « 2027+ » est visible", r.boutons);
    OK(!/€/.test(r.txt), j + " : aucun montant en euros");
    OK(err.length === 0, j + " : 0 erreur JS", err.slice(0, 3));
    if (CAPT && c.def === "d27" && j.startsWith("2027")) await p.screenshot({ path: CAPT + "/periodes-2027.png" });
    await ctx.close(); }
  // v24.02 (check-up 17/12/2026) : janvier 2027 avant la course de janvier → « 2027+ » montre tout depuis le début (jamais vide) + une ligne d'explication
  for (const c of [{ quand: "2027-01-02T10:00:00Z", jusqua: 202612, t: "2/1/2027 (pas encore de relevé de janvier)" }]) {
    const { ctx, p, err } = await page(b, c);
    const r = await p.evaluate(async () => { const o = {}; allerA("classement"); rendreClassement(); await new Promise(r => setTimeout(r, 300)); const v = document.querySelector("#v-classement") || document.body;
      o.per = ETAT.per; o.cl = (v.querySelector(".periode") || {}).textContent || ""; o.noteC = /démarre après la course de janvier/.test(v.textContent);
      allerA("mois"); rendreMois(); await new Promise(r => setTimeout(r, 300)); const m = document.querySelector("#v-mois"); o.mo = (m.querySelector(".periode") || {}).textContent || ""; o.noteM = /démarre après la course de janvier/.test(m.textContent); o.vide = /Pas encore de mois en commun/.test(m.textContent); return o; });
    OK(r.per === "d27", c.t + " : la période choisie reste « 2027+ »", r.per);
    OK(!/· 0 mois/.test(r.cl) && /· [1-9]\d* mois/.test(r.cl), c.t + " : Classement pas vide (" + r.cl + ")", r.cl);
    OK(!/· 0 mois/.test(r.mo) && !r.vide, c.t + " : Mois pas vide (" + r.mo + ")", r.mo);
    OK(r.noteC && r.noteM, c.t + " : la ligne « Le classement 2027+ démarre après la course de janvier » est là", r);
    OK(err.length === 0, c.t + " : 0 erreur JS", err.slice(0, 3));
    if (CAPT) await p.screenshot({ path: CAPT + "/janvier-2027-" + c.jusqua + ".png" });
    await ctx.close(); }
  // et après la course de janvier regardée : « 2027+ » repart bien de janvier 2027, sans la ligne
  { const c = { quand: "2027-02-03T10:00:00Z", jusqua: 202701 }; const { ctx, p, err } = await page(b, c);
    const r = await p.evaluate(async () => { allerA("classement"); rendreClassement(); await new Promise(r => setTimeout(r, 300)); const v = document.querySelector("#v-classement") || document.body; return { cl: (v.querySelector(".periode") || {}).textContent || "", note: /démarre après la course de janvier/.test(v.textContent) }; });
    OK(/· 1 mois/.test(r.cl) && !r.note, "3/2/2027, course de janvier vue : « 2027+ » = 1 mois, sans la ligne", r);
    OK(err.length === 0, "3/2/2027 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // une période gardée en mémoire qui n'existe plus (1 M) revient à la période par défaut
  { const c = cas[1]; const { ctx, p, err } = await page(b, c);
    const per = await p.evaluate(async () => { localStorage.setItem("versus.etat", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("versus.etat") || "{}"), { per: "mois" }))); return null; });
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
    const v = await p.evaluate(() => [ETAT.per, periodes().some(x => x[0] === ETAT.per)]); OK(v[0] !== "mois" && v[1], "ancienne période « 1 M » en mémoire → remplacée par une période valable", v);
    await ctx.close(); }
  await b.close(); console.log(KO.length ? "❌ " + KO.length + " NON" : "✅ tout est OUI"); process.exit(KO.length ? 1 : 0);
})();
