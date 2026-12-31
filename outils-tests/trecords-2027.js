/* Test v23.75 (Théo, 15/12/2026) : 🧱 le mur des records repart de zéro le 1/1/2027 pour tout le monde ; dès 2027 il compte toujours depuis janvier 2027,
   quelle que soit la période (1 M, YTD, Tout…) ; en décembre 2026, il suit la période comme avant. Fausses données. Lancer : PORT=… API_VERSUS=… node outils-tests/trecords-2027.js */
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
  for (const sombre of [false, true]) { const s = sombre ? " (sombre)" : "";
    { const { ctx, p, err } = await page(b, { quand: "2027-04-10T10:00:00", jusqua: 202703, sombre });
      for (const per of ["tout", "ytd", "3m"]) { const r = await mur(p, per);
        OK(/depuis janvier 2027/.test(r.titre), "avril 2027, période « " + per + " » : le mur dit « depuis janvier 2027 »" + s, r.titre);
        OK(r.recs.length > 0 && r.recs.every(t => !/2026/.test(t)), "avril 2027, période « " + per + " » : aucun record de 2026 (tout le monde repart de zéro)" + s, r.recs);
        OK(!r.euro, "aucun montant" + s); }
      { await mur(p, "ytd"); await p.waitForTimeout(900); const nv = await p.evaluate(() => ({ badge: document.querySelectorAll("#v-mois .rec-n, #v-mois .rec.neuf").length, toast: [...document.querySelectorAll(".toast, #toast")].map(x => x.textContent).join(" "), txt: /nouveau/i.test((document.querySelector("#v-mois .recs") || {}).textContent || "") }));
        OK(!nv.badge && !nv.txt && !/Nouveau record/.test(nv.toast), "pas d'étiquette « nouveau » ni d'annonce « Nouveau record » sur le mur (Théo, 17/12/2026)" + s, nv); }
      if (!sombre) await p.screenshot({ path: "/tmp/claude-0/s/758740434477/scratchpad/records-2027.png", fullPage: true });
      OK(!err.length, "0 erreur JS (avril 2027)" + s, err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { quand: "2027-01-10T10:00:00", jusqua: 202612, sombre }); const r = await mur(p, "tout");
      OK(/depuis janvier 2027/.test(r.titre) && /repart de zéro/.test(r.notes) && !r.recs.length, "10 janvier 2027 : mur vide avec « tout le monde repart de zéro »" + s, r);
      OK(!err.length, "0 erreur JS (janvier 2027)" + s, err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { quand: "2026-12-15T10:00:00", jusqua: 202611, sombre }); const r = await mur(p, "tout");
      OK(!/depuis janvier 2027/.test(r.titre) && r.recs.some(t => /2026/.test(t)), "décembre 2026 : le mur suit la période comme avant (records de 2026)" + s, r);
      OK(!err.length, "0 erreur JS (décembre 2026)" + s, err); await ctx.close(); } }
  await b.close(); console.log(KO.length ? "\n✗ " + KO.length + " NON" : "\n✓ tout est OUI"); process.exit(KO.length ? 1 : 0); })();
