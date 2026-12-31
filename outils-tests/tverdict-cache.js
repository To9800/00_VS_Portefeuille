/* Test (30/12/2026, Théo) · 🏁 TANT QUE LA COURSE DU MOIS N'EST PAS REGARDÉE, RIEN DU RÉSULTAT NE SE VOIT, nulle part ; puis le podium à 5 joueurs (3 marches + 2 lignes).
   Le soir du 31/12/2026, les 5 relevés sont là. Fausses données uniquement. Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tverdict-cache.js  (CAPTURES=dossier) */
const { chromium } = require("playwright"), path = require("path");
const PORT = process.env.PORT || 8771, DOS = process.env.CAPTURES; let ko = 0;
const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko++; };
const L = (k, j, v, r) => [k, j, [0, v, 0, 0, 0, 0, 0, 0], [0, v, 0, r, 0].concat([0, v, 0, r, 0]).concat(Array(15).fill(0)), "pct"];
const DEC = { "Théo": .0731, "Kévin": .0617, "Clément": -.0543, "Devlin": .0489, "Nicolas": .0356 }, noms = Object.keys(DEC);
const data = (sans = [], vide) => ({ ok: true, version: 999, genere: "2026-12-31T19:40:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: noms.map((n, i) => ({ nom: n, pct: true, rows: (n === "Nicolas" ? [] : [L(202610, "2026-10-30", 1000, .011), L(202611, "2026-11-30", 1000 - 3 * i, -.014 - .001 * i)]).concat(sans.includes(n) ? [[202612, "2026-12-31", Array(8).fill(null), Array(25).fill(null)]] : vide === n ? [[202612, "2026-12-31", Array(8).fill(null), Array(25).fill(null), "pct"]] : [L(202612, "2026-12-31", 1000 * (1 + DEC[n]), DEC[n])]) })),
  marche: { indices: ["S&P 500"], mois: [[202610, .002], [202611, -.008], [202612, .0291]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Devlin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const FUITE = /7,3|6,2 %|5,4 %|4,9 %|3,6 %|2,9 %/;   // les % de décembre, les cumuls non arrondis pareil
(async () => {
  const b = await chromium.launch();
  const page = async (o = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: o.sombre ? "dark" : "light", timezoneId: "Europe/Paris", serviceWorkers: "block" }), p = await c.newPage(); p.err = []; p.on("pageerror", e => p.err.push(e.message));
    await p.clock.setFixedTime(new Date(o.date || "2026-12-31T19:45:00+01:00"));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(data(o.sans, o.vide)) }));
    await p.addInitScript(vu => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "cle-de-test"); ["tuto1", "bullePortrait", "chauffe1", "q3dAffichette"].forEach(k => localStorage.setItem("versus." + k, "1")); if (vu) localStorage.setItem("versus.gpVu.2026", "202612"); }, !!o.vu);
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    p.net = () => p.evaluate(() => document.querySelectorAll(".revel,.tuto,.regles,.ba,.av-ov,.nvs,.ere-voile").forEach(x => x.remove())); await p.net(); return p; };
  const caché = async () => { const p = await page();
    for (const v of ["classement", "mois", "trophees", "moi"]) { await p.evaluate(x => allerA(x), v); await p.waitForTimeout(700); await p.net();
      const t = await p.evaluate(x => { const e = document.querySelector("#v-" + x); return e ? e.innerText : ""; }, v), m = t.match(new RegExp(".{0,60}(" + FUITE.source + ").{0,40}", "s")); ok(!m, "course pas regardée : rien de décembre dans « " + v + " »", m && m[0]); }
    for (const n of ["Théo", "Clément", "Nicolas"]) { await p.evaluate(x => { ETAT.fiche = x; allerA("fiche"); }, n); await p.waitForTimeout(600); const t = await p.evaluate(() => (document.querySelector("#v-fiche") || document.body).innerText), m = t.match(new RegExp(".{0,60}(" + FUITE.source + ").{0,40}", "s")); ok(!m, "… ni dans la fiche de " + n, m && m[0]); }
    await p.evaluate(() => { VK = null; allerA("classement"); }); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.querySelector("#boite-verdict .rideau-v, #v-classement [data-nv-manche]") && !document.querySelector("#boite-verdict .vp-podium")), "verdict : « se découvre en course », pas de podium");
    if (DOS) { await p.net(); await p.screenshot({ path: path.join(DOS, "cache.png") }); }
    // on regardait un ancien mois quand le résultat est arrivé : ‹ › ne doivent pas le dévoiler
    await p.evaluate(() => { VK = 202611; rendreVue("classement"); }); await p.waitForTimeout(400);
    const suiv = await p.evaluate(() => { const x = document.querySelector('#boite-verdict [aria-label="Mois suivant"]'); if (!x || x.disabled) return "fermé"; x.click(); return "touché"; }); await p.waitForTimeout(900);
    const z = await p.evaluate(() => document.querySelector("#boite-verdict").innerText); ok(!FUITE.test(z) && !(await p.evaluate(() => /décembre/i.test((document.querySelector("#boite-verdict .v-h") || {}).innerText || ""))), "la flèche « mois suivant » ne dévoile pas décembre (" + suiv + ")", z);
    if (suiv === "touché") ok(await p.evaluate(() => !!document.querySelector("#boite-verdict [data-rideau-voir]")), "… elle montre « Regarder la course »");
    ok(!p.err.length, "aucune erreur", p.err); };
  const vu = async sombre => { const p = await page({ vu: true, sombre }); await p.evaluate(() => { VK = null; allerA("classement"); }); await p.waitForTimeout(1500); await p.net();
    const e = await p.evaluate(() => { const B = document.querySelector("#boite-verdict"), n = s => [...B.querySelectorAll(s)].map(x => x.innerText.replace(/\s+/g, " ")), d = [...B.querySelectorAll("b,em,.vp-tag")].filter(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== "inline").map(x => x.innerText); return { m: n(".vp-m"), l: n(".vp-l"), d, large: document.documentElement.scrollWidth <= 390 }; });
    ok(e.m.length === 3 && e.l.length === 2 && /Nicolas/i.test(e.l[0]) && /Clément/i.test(e.l[1]) && /lanterne/.test(e.l[1]), "course regardée : 3 marches puis 4e et 5e (" + (sombre ? "sombre" : "clair") + ")", e);
    ok(!e.d.length && e.large, "… aucun nom ni % coupé", e); if (DOS) { await p.evaluate(() => { const r = document.querySelector("#boite-verdict").getBoundingClientRect(); window.scrollBy(0, r.top - 90); }); await p.waitForTimeout(400); await p.screenshot({ path: path.join(DOS, "podium5-" + (sombre ? "sombre" : "clair") + ".png") }); }
    ok(!p.err.length, "aucune erreur", p.err); };
  // ⏳ Nicolas (premier relevé) est attendu comme les autres (Théo, 30/12/2026), 7 jours au plus
  const attente = async () => { const etat = p => p.evaluate(() => ({ a: D.attenteMois && D.attenteMois.manquent, r: moisSousRideau(), t: document.querySelector("#v-classement").innerText }));
    const [x, y, z, w] = await Promise.all([page({ sans: ["Nicolas"] }), page({ sans: ["Nicolas"], date: "2027-01-07T12:00:00+01:00" }), page({ sans: ["Nicolas"], date: "2027-01-08T00:05:00+01:00" }), page({ vide: "Nicolas" })]);
    const X = await etat(x), Y = await etat(y), Z = await etat(z), W = await etat(w);
    ok(X.a && X.a.join() === "Nicolas" && !X.r && /Nicolas/i.test(X.t), "31/12, il manque Nicolas : la course l'attend et le dit", X);
    ok(Y.a && Y.a.join() === "Nicolas", "… encore le 7 janvier", Y); ok(!Z.a && Z.r === 202612, "… le 8 janvier, elle part sans lui", Z);
    ok(!W.a && W.r === 202612, "relevé reçu mais rien d'investi : pas d'attente inutile", W);
    if (DOS) { await x.evaluate(() => allerA("classement")); await x.waitForTimeout(500); await x.net(); await x.screenshot({ path: path.join(DOS, "attente-nicolas.png") }); } };
  await Promise.all([caché(), vu(false), vu(true)]); await attente(); await b.close(); console.log(ko ? ko + " NON" : "Tout est OUI"); process.exit(ko ? 1 : 0);
})();
