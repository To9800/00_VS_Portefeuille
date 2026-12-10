/* Test (10/12/2026, Théo : « un badge rouge sur l'onglet Admin quand une chose est à valider aujourd'hui ») ·
   admin en « Le réel » : point rouge sur ⚙️ et « N à valider » sur 🗓️ Échéancier quand un sujet en cours aujourd'hui n'est pas validé ;
   rien quand tout est validé, rien pour un joueur, rien en « vue joueur ». Fausses données, script.google.com intercepté.
   PORT=… node outils-tests/tsouci-corrige.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", DOSSIER = process.env.CAPT || "/tmp/versus-captures/souci-corrige";
require("fs").mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {}, mesCorriges: session.corr || [] });
const ko = [], ok = (c, m, x) => { console.log((c ? "OUI " : "NON ") + m + (x !== undefined && !c ? " " + JSON.stringify(x) : "")); if (!c) ko.push(m); };
/* Test (10/12/2026, Théo) · ✅ « Ton souci signalé est corrigé, merci ! » (js/signaler.js, serveur V181 mesCorriges) : une carte en bas, une seule fois ;
   « 👍 Super » la ferme pour de bon (même après rechargement) ; rien sans souci corrigé ; rien en vue joueur ; lisible à 390 px clair et sombre. */
const CORR = [{ id: "abc123", quand: "12/12", ou: "avent · memory", fix: "Les cartes se retournent sans ralentir sur les téléphones modestes.", le: "13/12" }];
async function page(b, session, schema, vueJ) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: schema, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date("2026-12-13T10:00:00") }); await p.clock.resume();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["avent", "aventCase", "mj", "ver", "journal", "valider"].includes(c.action) ? { ok: true, valides: {} } : donnees(session)) }); });
  await p.addInitScript(v => { for (const k of ["cle:x", "tuto1:1", "aventVies:1", "aventRepart:1", "lutinVu:1"]) { const [a, w] = k.split(":"); localStorage.setItem("versus." + a, w); }
    localStorage.setItem("versus.theme", v.th); if (v.vj) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1"); } }, { vj: !!vueJ, th: schema === "dark" ? "dark" : "light" });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
  await p.evaluate(() => { const t = setInterval(() => document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()), 300); setTimeout(() => clearInterval(t), 9000); }); await p.waitForTimeout(7000);
  return { p, err, ctx };
}
const carte = p => p.evaluate(() => { const c = document.querySelector(".sig-corr"); if (!c) return null; const r = c.getBoundingClientRect(), n = document.querySelector(".tabs, nav.onglets, .onglets");
  const rn = n ? n.getBoundingClientRect() : null; return { txt: c.textContent, l: r.left, r: r.right, t: r.top, b: r.bottom, recouvreNav: rn ? r.bottom > rn.top + 1 : false }; });
(async () => {
  const b = await chromium.launch();
  for (const schema of ["light", "dark"]) {
    const { p, err, ctx } = await page(b, { role: "perso", nom: "Clément", corr: CORR }, schema);
    let c = await carte(p);
    ok(c && /Ton souci signalé est corrigé, merci/.test(c.txt) && /12\/12/.test(c.txt) && /jeu de l'Avent · memory/.test(c.txt), schema + " · la carte « ✅ Ton souci signalé est corrigé, merci ! » s'affiche, avec la date, le jeu et la correction", c);
    ok(c && c.l >= 0 && c.r <= 390 && !c.recouvreNav && c.b <= 844, schema + " · la carte tient dans l'écran, sans couvrir la barre des onglets", c);
    await p.screenshot({ path: DOSSIER + "/carte-" + schema + ".png" });
    await p.click(".sig-corr-ok"); await p.waitForTimeout(200);
    ok(!(await carte(p)), schema + " · « 👍 Super » la ferme");
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove())); await p.evaluate(() => { const t = setInterval(() => document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()), 300); setTimeout(() => clearInterval(t), 9000); }); await p.waitForTimeout(7000);
    ok(!(await carte(p)), schema + " · après rechargement, elle ne revient pas");
    ok(!err.length, schema + " · 0 erreur JS", err); await ctx.close();
  }
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage();
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); r.fulfill({ contentType: "application/json", body: JSON.stringify(["avent", "aventCase", "mj", "ver", "journal", "valider", "tickets"].includes(c.action) ? { ok: true } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Clément", corr: CORR })) }); });
    await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.tuto1", "1"); });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
    await p.evaluate(() => { const d = document.createElement("div"); d.className = "nvs"; d.textContent = "fenêtre"; document.body.appendChild(d); }); await p.waitForTimeout(3500);
    const sur = await carte(p); await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove())); await p.waitForTimeout(6000);
    const apres = await carte(p); ok(!sur && !!apres, "une autre fenêtre est ouverte : la carte attend qu'elle soit fermée, puis s'affiche", { sur: !!sur, apres: !!apres }); await ctx.close(); }
  { const { p, err, ctx } = await page(b, { role: "perso", nom: "Kévin", corr: [] }, "dark"); ok(!(await carte(p)), "aucun souci corrigé : pas de carte"); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  { const { p, err, ctx } = await page(b, { role: "admin", corr: CORR }, "dark", true); ok(!(await carte(p)), "admin en « vue joueur » : pas de carte"); await ctx.close(); }
  await b.close(); console.log("Captures : " + DOSSIER + (ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI")); process.exit(ko.length ? 1 : 0);
})();
