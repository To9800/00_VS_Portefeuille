/* Test · Point Artema v22.74 (Théo, 10/12/2026) : chaque mois la valeur d'UNE part (Moi multiplie par les parts), l'indice en décembre,
   et le niveau de départ (1 305,12) enregistré tout seul s'il manque. Aucune vraie donnée : serveur Google intercepté, montants inventés.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tpoint-artema.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let CAS = "jan", QUAND = "2027-01-02", SANS_INI = false;
const AR = () => ({ suivi: true, initial: SANS_INI ? null : 1305.12, actuel: 1299.12, date: "2026-12-04", histo: [["2026-12-04", 1299.12]] });
const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021 }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
const moi = () => ({ ok: true, version: 13, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 50000, apports: 48000, gain: 2000, gainPct: 0.04, epargne: 10000 }, indices: [],
  enveloppes: [{ nom: "PEA", type: "env", valeur: 20000, gain: 300, gainPct: 0.01, twr: 0.01 }, { nom: "Assurance-vie", type: "env", valeur: 30090, gain: 90, gainPct: 0.003, twr: 0.003 }],
  groupes: [], fiscalite: [], epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }, { nom: "Total épargne", solde: 10000 }],
  supports: sup, histoAV: { dates: [], ordres: [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-12-07", "Relevé", "ARTEMA", 9790]] }, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [
    { nom: "Artema : niveau initial de l'indice", derniere: "saisi", prochaine: "", statut: "✓ Fait" },
    { nom: "Artema : niveau actuel de l'indice", derniere: "2026-12-04", prochaine: "2027-12-01", statut: CAS === "dec" ? "⚠ À faire" : "✓ À jour" },
    { nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-12-04", prochaine: CAS === "dec" ? "2027-12-01" : "2027-01-01", statut: "⚠ À faire" }],
    taux: { livretA: 0.017, ldds: 0.017, lep: 0.025 }, fondsEuros: {}, artema: AR(), appart: null },
  prets: null, alertes: [], perfLignes: null, historique: null, ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop." }], actifs: [], journal: [] }, signal: null });
const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function page(b, theme, posts) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: theme === "sombre" ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(QUAND + "T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const d = r.request().postData() || "";
    if (/FAUXMOI/.test(r.request().url()) && !/"action":"data"/.test(d) && r.request().method() === "POST") { posts.push(JSON.parse(d)); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) }); }
    return r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi() : versus) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "c"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "c"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1800);
  return { p, ctx, err };
}
const path = require("path"), DOSSIER = process.env.CAPTURES || "";
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const theme of ["clair", "sombre"]) {
    CAS = "jan"; QUAND = "2027-01-02"; SANS_INI = false;
    let posts = [], { p, ctx, err } = await page(b, theme, posts);
    const af = await p.evaluate(() => (document.querySelector("#v-moi .m-afaire") || {}).innerText || "");
    ok(/Point Artema : valeur unitaire/.test(af), theme + " · le 1er du mois : une ligne « Point Artema : valeur d'une part »");
    await p.evaluate(() => { D.session.role = "admin"; document.querySelector("#v-moi [data-af-faire]").click(); }); await p.waitForTimeout(600);   // v22.89 : la case « Ta ligne » est d'abord pour l'admin
    ok(await p.locator("#pa-valeur").count() === 1 && await p.locator("#pa-niveau").count() === 1 && /Natixis · facultatif/.test(await p.evaluate(() => [...document.querySelectorAll("#m-pa .pa-sec")].map(x => x.innerText).join(" "))) && await p.locator("#m-pa a.pa-lien").count() === 1, theme + " · en janvier : valeur unitaire + case de l'indice facultative, avec le lien vers le site de l'indice");
    await p.fill("#pa-valeur", "15 513,90"); await p.waitForTimeout(200);
    ok(/total de ta ligne/.test(await p.evaluate(() => document.querySelector("#pa-alertes").innerText)) && await p.evaluate(() => document.getElementById("pa-envoyer").disabled), theme + " · un total tapé à la place d'une part : bloqué (impossible de l'enregistrer)");
    await p.fill("#pa-valeur", "97.84"); await p.waitForTimeout(200);
    ok(/97,84/.test(await p.evaluate(() => document.getElementById("pa-phrase").innerText)), theme + " · « 97.84 » avec un point : lu 97,84 €");
    await p.fill("#pa-valeur", "97,84"); await p.waitForTimeout(200);
    const parts = 10000 / (100 * (1 - 0.01 * 107 / 365)) * Math.pow(1 - 0.008, 136 / 365.25);
    // v22.89 (Théo) : la case « Ta ligne » se remplit toute seule (part × parts) et se corrige
    const calc = await p.evaluate(() => document.getElementById("pa-ligne").value);
    ok(Math.abs(+calc.replace(/\s/g, "").replace(",", ".") - 97.84 * parts) < 0.02, theme + " · « Ta ligne » calculée toute seule : " + calc + " €");
    const corr = Math.round((97.84 * parts + 0.3) * 100) / 100;
    await p.fill("#pa-ligne", String(corr).replace(".", ",")); await p.waitForTimeout(200);
    ok(/✍️/.test(await p.evaluate(() => document.querySelector("label[for=pa-ligne]").innerText)) && /ton chiffre/.test(await p.evaluate(() => document.getElementById("pa-phrase").innerText)), theme + " · ligne corrigée : « ton chiffre » (case et phrase)");
    if (DOSSIER) await p.evaluate(() => [...document.body.children].forEach(x => { if (x.id !== "m-pa" && getComputedStyle(x).position === "fixed" && x.getBoundingClientRect().height > 300) x.remove(); }));
    if (DOSSIER) await p.locator("#m-pa .feuille").screenshot({ path: path.join(DOSSIER, "pa-ligne-" + theme + ".png") });
    await p.evaluate(() => document.getElementById("pa-envoyer").click()); await p.waitForTimeout(900);
    const o = posts.find(x => x.action === "ordre");
    ok(o && o.ordres[0].type === "Relevé" && Math.abs(o.ordres[0].montant - corr) < 0.005, theme + " · envoyé : relevé = ta ligne corrigée (" + (o && o.ordres[0].montant) + " € = " + corr + ")");
    ok(!posts.some(x => x.action === "artema"), theme + " · niveau de départ déjà là : rien d'envoyé tout seul");
    ok(!err.length, theme + " · 0 erreur JS (janvier) " + JSON.stringify(err)); await ctx.close();
    CAS = "dec"; QUAND = "2027-12-02"; posts = []; ({ p, ctx, err } = await page(b, theme, posts));
    ok(/valeur unitaire et indice/.test(await p.evaluate(() => (document.querySelector("#v-moi .m-afaire") || {}).innerText || "")), theme + " · le 1er décembre : « Point Artema : part et indice »");
    await p.evaluate(() => document.querySelector("#v-moi [data-af-faire]").click()); await p.waitForTimeout(600);
    ok(await p.locator("#pa-niveau").count() === 1 && /Natixis · le point annuel/.test(await p.evaluate(() => [...document.querySelectorAll("#m-pa .pa-sec")].map(x => x.innerText).join(" "))), theme + " · en décembre : la case de l'indice est le point annuel");
    ok(!err.length, theme + " · 0 erreur JS (décembre) " + JSON.stringify(err)); await ctx.close();
    CAS = "jan"; QUAND = "2026-12-10"; SANS_INI = true; posts = []; ({ p, ctx, err } = await page(b, theme, posts));
    await p.waitForTimeout(800);
    const ini = posts.filter(x => x.action === "artema" && x.quoi === "initial");
    ok(ini.length === 1 && ini[0].niveau === 1305.12, theme + " · niveau de départ manquant : enregistré tout seul, une fois (1 305,12)");
    ok(!err.length, theme + " · 0 erreur JS (départ auto) " + JSON.stringify(err)); await ctx.close();
  }
  await b.close(); process.exit(ko.length ? 1 : 0);
})();
