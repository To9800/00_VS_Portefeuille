/* Test (16/12/2026, Théo : « moins de pavés… soit réduire beaucoup, soit mettre un point d interrogation ») · sous les titres des onglets Trophées (Succès, Titres,
   Légendes) et Butin (Coupe brisée, Mondes, Légendes), une ligne courte et un « ? » ; l explication complète cachée jusqu au toucher du « ? », puis recachée ;
   aucun paragraphe visible de plus de 110 caractères ; 390 px clair et sombre ; 0 erreur JS. Fausses données (https://script.google.com/** intercepté).
   Lancer : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tpaves.js (CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8895, URL = "http://localhost:" + PORT + "/index.html";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const SRV_JOURNAL = { ok: true, version: 170, jauge: null, mouchard: { n: 0, types: {} }, journal: [] };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko++; };
const CAPT = process.env.CAPTURES || ""; if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
async function page(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: CAPT ? 2 : 1, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-17T09:00:00Z"));
  await p.route("https://script.google.com/**", r => { const c = r.request().postData() || ""; r.fulfill({ contentType: "application/json", body: JSON.stringify(/"action":"tresors"/.test(c) ? { ok: true, tresors: [], trouves: [], total: 0 } : /"action":"avent"/.test(c) ? { ok: true, ouvert: true, cases: [], classements: {}, roi: [], mes: {}, historique: { courant: null, archives: [] } } : /"action":"(tickets|mj|semaine|jeux|awards|photo|voteNoel)"/.test(c) ? { ok: true, ouvert: false } : donnees({ role: "perso", nom: "Kévin" })) }); });
  await p.addInitScript(s => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); localStorage.setItem("versus.theme", s ? "sombre" : "clair"); }, sombre);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  return { ctx, p, err };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .ba, .nvs, .pg-aff, .tuto, .regles, .bulle-portrait, .av-ov").forEach(x => x.remove()));
const vitrine = (p, o) => p.evaluate(async o => { jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = o; garder(); montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 500)); }, o);
const butin = (p, s) => p.evaluate(async s => { jxChoisir("jeux"); jxChoisirOnglet("objets"); JX_OBJ.sous = s; montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 600)); }, s);
const etat = p => p.evaluate(() => { const z = document.getElementById("v-trophees"), q = z.querySelector(".info-q"), b = q && q.querySelector("[data-infoq]"), plus = b && z.querySelector('[data-infoq-t="' + b.dataset.infoq + '"]');
  const longs = [...z.querySelectorAll("p.info, .vit > p, .jx-tro > p")].filter(x => x.offsetParent && (x.innerText || "").trim().length > 110).map(x => x.innerText.slice(0, 80));
  return { court: q ? q.innerText.replace("?", "").trim() : "", id: b ? b.dataset.infoq : "", cache: !!plus && plus.hidden, longs }; });
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", { ctx, p, err } = await page(b, sombre);
    const cas = [["vitrine", "succes"], ["vitrine", "titres"], ["vitrine", "legendes"], ["butin", "coupe"], ["butin", "legendes"], ["butin", "mondes"]];
    for (const [ou, o] of cas) { await nettoyer(p); if (ou === "vitrine") await vitrine(p, o); else await butin(p, o); await nettoyer(p);
      const e = await etat(p), nom = (ou === "vitrine" ? "🏆 Trophées › " : "🎖️ Butin › ") + o + tag;
      if (ou === "butin" && o === "mondes" && !e.id) { ok(!e.longs.length, nom + " : pas encore de mondes, aucun pavé", e); continue; }
      ok(e.id && e.court.length > 0 && e.court.length <= 80 && e.cache, nom + " : une ligne courte (" + e.court.length + " car.) et son « ? », l'explication cachée", e);
      ok(!e.longs.length, nom + " : aucun paragraphe de plus de 110 caractères visible", e.longs);
      if (e.id) { await p.evaluate(() => document.querySelector("#v-trophees .info-q [data-infoq]").scrollIntoView({ block: "center" }));
        if (CAPT && o === "succes" || CAPT && o === "coupe") await p.screenshot({ path: path.join(CAPT, ou + "-" + o + (sombre ? "-sombre" : "-clair") + "-ferme.png") });
        await p.click("#v-trophees .info-q [data-infoq]"); await p.waitForTimeout(150);
        const o2 = await p.evaluate(id => { const t = document.querySelector('#v-trophees [data-infoq-t="' + id + '"]'); return { vu: !!t && !t.hidden && t.innerText.length > 40, exp: document.querySelector('#v-trophees [data-infoq="' + id + '"]').getAttribute("aria-expanded") }; }, e.id);
        if (CAPT && o === "succes" || CAPT && o === "coupe") await p.screenshot({ path: path.join(CAPT, ou + "-" + o + (sombre ? "-sombre" : "-clair") + "-ouvert.png") });
        await p.click("#v-trophees .info-q [data-infoq]"); await p.waitForTimeout(150);
        const o3 = await p.evaluate(id => document.querySelector('#v-trophees [data-infoq-t="' + id + '"]').hidden, e.id);
        ok(o2.vu && o2.exp === "true" && o3, nom + " : toucher « ? » montre l'explication complète, retoucher la cache", o2); } }
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  await b.close(); console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})();
