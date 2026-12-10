/* Test 10/12/2026 (Théo) · 💾 « Mon portrait » : « Enregistrer » aussi en haut ; fermer (✕ ou à côté) sans avoir enregistré ouvre
   « Tu n'as pas enregistré » (Enregistrer · Quitter sans enregistrer · Revenir) ; sans changement, ✕ ferme tout de suite. Fausses données. */
const { chromium } = require("playwright"), fs = require("fs");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", DOSSIER = process.env.CAPTURES || "/tmp/versus-captures/portrait-quitter";
fs.mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [0, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, ecurie) => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 1000 + i, 0.01), ligne(202611, 1010 + i * 3, 0.01 + i / 200)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.004, 0.005], [202611, 0.004, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, x) => { console.log((c ? "OUI " : "NON ") + m + (!c && x !== undefined ? " " + JSON.stringify(x) : "")); if (!c) ko.push(m); };
(async () => {
  const b = await chromium.launch();
  for (const sombre of [true, false]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-10T10:00:00"));
    const ecurie = { "Nicolas": { equip: { pilote: "tete" } } };
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      if (c.action === "ecurie") { envois.push(c); ecurie[c.personne] = { equip: c.equip }; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "ok", ecurie }) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" ? { ok: true, ouvert: false } : donnees({ role: "perso", nom: "Nicolas" }, ecurie)) }); });
    await p.addInitScript(() => { for (const k of ["cle:x", "tuto1:1", "bullePortrait:1", "q3dAffichette:1", "lutinVu:1", "portraitOu:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); } });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1000);
    const vider = () => p.evaluate(() => document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .f1-file, .nvs").forEach(x => x.remove()));
    const s = sombre ? "sombre" : "clair";
    // a) sans changement : ✕ ferme tout de suite
    await vider(); await p.evaluate(() => ouvrirPortrait()); await p.waitForTimeout(300);
    const h = await p.evaluate(() => { const b = document.querySelector(".regles.portrait .rg-h [data-pt-garder]"), x = document.querySelector(".regles.portrait .rg-x"), r = b && b.getBoundingClientRect(), rx = x && x.getBoundingClientRect();
      return { b: !!b, h: r ? r.height : 0, dedans: r ? r.right <= innerWidth && r.left >= 0 : false, pasSur: r && rx ? r.right <= rx.left + 1 : false }; });
    ok(h.b && h.h >= 40 && h.dedans && h.pasSur, s + " · « 💾 Enregistrer » en haut, à côté du ✕, lisible (≥ 40 px), dans l'écran", h);
    await p.screenshot({ path: DOSSIER + "/1-haut-" + s + ".png" });
    await p.click(".regles.portrait .rg-x"); await p.waitForTimeout(200);
    ok(!(await p.$(".regles.portrait")), s + " · sans changement, ✕ ferme tout de suite");
    // b) un changement puis ✕ : l'avertissement
    await p.evaluate(() => ouvrirPortrait()); await p.waitForTimeout(300);
    await p.evaluate(() => { ECU.e = Object.assign({}, ECU.e, { teteTest: Date.now() }); });   // un changement (comme un toucher sur une coupe)
    await p.click(".regles.portrait .rg-x"); await p.waitForTimeout(200);
    const q = await p.evaluate(() => { const x = document.querySelector(".pt-quitter"); return { la: !!x, t: x ? x.innerText : "", ouvert: !!document.querySelector(".regles.portrait") }; });
    ok(q.la && /pas enregistré/.test(q.t) && /Quitter sans enregistrer/.test(q.t) && q.ouvert, s + " · fermer avec un changement : « Tu n'as pas enregistré » (le portrait reste ouvert)", q);
    await p.screenshot({ path: DOSSIER + "/2-avertissement-" + s + ".png" });
    await p.click('[data-ptq="retour"]'); await p.waitForTimeout(150);
    ok(!(await p.$(".pt-quitter")) && !!(await p.$(".regles.portrait")), s + " · « Revenir au portrait » : on reste dans le portrait");
    await p.mouse.click(195, 30); await p.waitForTimeout(150);   // toucher à côté (le fond) : même avertissement
    ok(!!(await p.$(".pt-quitter")), s + " · toucher à côté : même avertissement");
    await p.click('[data-ptq="oui"]'); await p.waitForTimeout(600);
    ok(envois.length === 1 && !(await p.$(".regles.portrait")), s + " · « Enregistrer » dans l'avertissement : enregistré au serveur et fermé", envois.length);
    // c) « Quitter sans enregistrer »
    await vider(); await p.evaluate(() => ouvrirPortrait()); await p.waitForTimeout(300);
    await p.evaluate(() => { ECU.e = Object.assign({}, ECU.e, { teteTest: 1 }); });
    await p.click(".regles.portrait .rg-x"); await p.click('[data-ptq="non"]'); await p.waitForTimeout(300);
    ok(envois.length === 1 && !(await p.$(".regles.portrait")), s + " · « Quitter sans enregistrer » : fermé, rien envoyé");
    // d) « Enregistrer » du haut
    await p.evaluate(() => ouvrirPortrait()); await p.waitForTimeout(300); await p.evaluate(() => { ECU.e = Object.assign({}, ECU.e, { teteTest: 2 }); });
    await p.click(".regles.portrait [data-pt-garder]"); await p.waitForTimeout(600);
    ok(envois.length === 2 && !(await p.$(".regles.portrait")), s + " · « 💾 Enregistrer » du haut : enregistré et fermé");
    ok(!err.length, s + " · 0 erreur JS", err);
    await ctx.close();
  }
  await b.close(); console.log("Captures : " + DOSSIER + (ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI")); process.exit(ko.length ? 1 : 0);
})();
