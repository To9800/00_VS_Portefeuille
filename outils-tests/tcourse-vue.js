/* Test v24.73 (31/12/2026, Théo : « pourquoi tout s'affiche alors que personne n'a vu la course ? ») · une course n'est « regardée » que si elle l'a vraiment été :
   ouvrir Podium ne la lance pas ; « Tout afficher » (admin) ne marque rien ; la fausse marque d'avant s'efface une fois ; le joueur a le choix 2D / 3D.
   Fausses données. python3 -m http.server 8771 &  puis  node outils-tests/tcourse-vue.js  (CAPTURES=dossier) */
const { chromium } = require("playwright"), path = require("path"), PORT = process.env.PORT || 8771, DOS = process.env.CAPTURES; let ko = 0;
const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const noms = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], L = (k, j, v, r) => [k, j, [0, v, 0, 0, 0, 0, 0, 0], [0, v, 0, r, 0, 0, v, 0, r, 0].concat(Array(15).fill(0)), "pct"];
const VIDE = [202612, "2026-12-31", Array(8).fill(null), Array(25).fill(null)];
const data = o => ({ ok: true, version: 999, genere: "2026-12-31T19:40:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: noms.map((n, i) => ({ nom: n, pct: true, rows: [L(202610, "2026-10-30", 1000, .011), L(202611, "2026-11-30", 1000, -.01 - .001 * i), o.sans ? VIDE : L(202612, "2026-12-31", 1050, .01 * (i + 1))] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .002], [202611, -.008], [202612, .0291]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: o.admin ? { role: "admin", nom: "Théo" } : { role: "perso", nom: "Nicolas" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), K = "versus.gpVu.2026";
  const page = async o => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DOS ? 2 : 1, colorScheme: "dark", timezoneId: "Europe/Paris", serviceWorkers: "block", hasTouch: true }), p = await c.newPage(); p.err = []; p.on("pageerror", e => p.err.push(e.message));
    await p.clock.install({ time: new Date(o.date || "2026-12-31T21:30:00+01:00") });
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(data(o)) }));
    await p.addInitScript(o => { if (sessionStorage.getItem("i")) return; sessionStorage.setItem("i", "1"); localStorage.setItem("versus.cle", "x"); ["tuto1", "bullePortrait", "chauffe1", "q3dAffichette", "roiNoelVu"].forEach(k => localStorage.setItem("versus." + k, "1")); localStorage.setItem("versus.baVu.2026", "999999");
      Object.entries(o.st || {}).forEach(([k, v]) => localStorage.setItem(k, v)); if (o.admin) sessionStorage.setItem("versus.adminOn", "1"); }, o);
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    p.net = () => p.evaluate(() => document.querySelectorAll(".revel,.tuto,.regles,.ba,.av-ov,.nvs,.ere-voile,.mj-rev,.fc-voile").forEach(x => x.remove())); await p.net(); p.vu = () => p.evaluate(k => localStorage.getItem(k), K); return p; };
  const joueur = async () => { const p = await page({ st: { [K]: "202612", "versus.memSync": JSON.stringify({ b: { [K]: "202612", "versus.theme": "auto" }, t: { [K]: 1, "versus.theme": 2 }, i: true }) } });
    ok(await p.vu() === null, "la fausse marque de décembre est effacée à l'ouverture");
    const m = await p.evaluate(k => { const f = Date.UTC(2026, 11, 20); memAppliquer({ [k]: ["202612", f, "v"] }); const a = localStorage.getItem(k); memAppliquer({ [k]: ["202612", Date.UTC(2026, 11, 31, 20, 40), "v"] }); const b = localStorage.getItem(k); localStorage.removeItem(k); const s = JSON.parse(localStorage.getItem("versus.memSync")); delete s.b[k]; delete s.t[k]; localStorage.setItem("versus.memSync", JSON.stringify(s)); return [a, b]; }, K);
    ok(m[0] === null && m[1] === "202612", "… la vieille marque du serveur est ignorée, une vraie (après 21 h) est reprise", m);
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(500); ok(await p.evaluate(() => !!document.querySelector("#boite-verdict .rideau-v, #v-classement [data-nv-manche]") && !document.querySelector("#boite-verdict .vp-podium")), "Classement : le verdict est caché");
    await p.evaluate(() => { ETAT.podium = "gp"; allerA("trophees"); }); await p.waitForTimeout(6000); await p.net();
    const e = await p.evaluate(() => ({ court: GP_INST.api.enCours(), rideau: !!document.querySelector(".gp-rideau"), att: !!document.querySelector(".gc-att"), txt: document.querySelector(".gp-st-info").innerText }));
    ok(!e.court && e.rideau && !e.att, "ouvrir Podium ne lance pas la course", e); if (DOS) await p.screenshot({ path: path.join(DOS, "podium.png") });
    await p.evaluate(() => { allerA("classement"); allerVoirCourse(2026); }); await p.waitForTimeout(1800); await p.net();
    ok(await p.evaluate(() => document.querySelectorAll(".gc-att [data-gc-mode]").length === 2), "« Regarder la course » : un joueur a le choix 2D / 3D"); if (DOS) await p.screenshot({ path: path.join(DOS, "choix.png") });
    await p.evaluate(() => { document.querySelector('[data-gc-mode="2d"]').click(); document.querySelector('[data-gc-go="ici"]').click(); }); await p.waitForTimeout(4000);
    ok(await p.evaluate(() => GP_INST.api.enCours()) && await p.vu() === null, "la course roule, pas encore « vue »"); await p.waitForTimeout(9000);
    ok(await p.vu() === "202612" && await p.evaluate(() => !document.querySelector(".gp-rideau") && !GP_INST.api.enCours()), "à l'arrivée : vue, rideau levé", await p.vu());
    await p.waitForTimeout(4500); await p.net(); await p.evaluate(() => document.getElementById("gp-rejouer").click()); await p.waitForTimeout(1500); await p.net();
    ok(await p.evaluate(() => document.querySelectorAll(".gc-att [data-gc-mode]").length === 2 && !GP_INST.api.enCours()), "« ↻ Revoir » : encore le choix 2D / 3D"); if (DOS) await p.screenshot({ path: path.join(DOS, "revoir.png") });
    const ch = await p.evaluate(k => memChangements()[k] || JSON.parse(localStorage.getItem("versus.memSync")).b[k], K); ok(!!ch, "… et la vraie marque part au serveur", ch);
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(800); ok(await p.vu() === "202612", "… elle reste après avoir rouvert l'appli"); ok(!p.err.length, "aucune erreur", p.err); };
  const admin = async () => { const p = await page({ admin: 1, date: "2026-12-31T15:00:00+01:00", sans: 1, st: { "versus.apercuSaison": "1", "versus.gcMode": "2d" } });
    await p.evaluate(() => { ETAT.podium = "gp"; allerA("trophees"); const l = etapesGP(yCourseGP(saisonCourante())); GP_ETAPE = l.findIndex(e => e.k === 202612); GP_REJOUER = true; rendreTrophees(); }); await p.waitForTimeout(2000); await p.net();
    await p.evaluate(() => document.querySelector('[data-gc-go="ici"]').click()); await p.waitForTimeout(14000);
    const e = await p.evaluate(() => [apercuSaison(), SIMULATION, GP_VU_APERCU[2026]]); ok(e[0] && !e[1] && e[2] === 202612, "admin, « Tout afficher » : la course inventée est allée au bout", e); ok(await p.vu() === null, "… mais la vraie course n'est PAS marquée vue"); ok(!p.err.length, "aucune erreur", p.err); };
  /* 1er janvier 2027 (Théo, v24.76 : « enlève le haut, c'est en double ») : une seule rangée ; la chauffe et sa course jamais regardée restent accessibles */
  const janvier = async () => { const p = await page({ date: "2027-01-01T00:30:00+01:00", st: { "versus.saison1": "1" } });
    await p.evaluate(() => { ETAT.podium = "gp"; ETAT.saisonY = 2026; ETAT.saisonYAn = 2027; jxChoisir("bourse"); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500); await p.net();
    const L = () => p.evaluate(() => ({ haut: !!document.querySelector("#v-trophees .s-ys"), puces: [...document.querySelectorAll(".gp-mois button")].map(b => b.textContent.trim() + (b.getAttribute("aria-pressed") === "true" ? "*" : "")), y: saisonCourante(), c: document.getElementById("gp-piste").dataset.circuit }));
    const j = await L(); ok(!j.haut && j.puces.length === 2 && /Chauffe$/.test(j.puces[0]) && /janv/.test(j.puces[1]) && j.y === 2027, "1/1/2027 : plus de rangée « Chauffe / Saison 1 » en haut, les puces du bas suffisent", j);
    if (DOS) await p.screenshot({ path: path.join(DOS, "janvier.png") });
    await p.evaluate(() => document.querySelector("[data-gpch]").click()); await p.waitForTimeout(1500); await p.net();
    const c = await L(); ok(/\*$/.test(c.puces[0]) && c.c !== j.c, "la puce « 🔥 Chauffe » du bas ouvre décembre", c);
    await p.evaluate(() => document.querySelector('.gp-mois [data-gpe]').click()); await p.waitForTimeout(1500); await p.net(); ok((await L()).c === j.c, "« janv. 27 » ramène à janvier");
    await p.evaluate(() => { allerA("classement"); allerVoirCourse(2026); }); await p.waitForTimeout(1800); await p.net();
    ok(await p.evaluate(() => !!document.querySelector(".gc-att") || GP_INST.api.enCours()) && (await L()).c === c.c, "« Regarder la course » de décembre marche encore après le 1er janvier", await L());
    await p.evaluate(() => { const g = document.querySelector('[data-gc-go="ici"]'); if (g) g.click(); }); await p.waitForTimeout(12000); ok(await p.vu() === "202612", "… elle va au bout et devient « vue »", await p.vu()); ok(!p.err.length, "aucune erreur", p.err); };
  await Promise.all([joueur(), admin(), janvier()]); await b.close(); console.log(ko ? ko + " NON" : "Tout est OUI"); process.exit(ko ? 1 : 0);
})();
