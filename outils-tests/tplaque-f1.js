/* Test v21.48 (Théo) · la plaque gagnée se voit sur la F1 (dérives de l'aileron arrière, 3D) et à côté du nom dans la liste de la course ; sans plaque, rien.
   Fausses données. Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tplaque-f1.js (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ecurie-plus");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie) => ({ ok: true, version: 107, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
// le serveur (versus/API.js, vsEnregistrerEcurie_) : tête et têtes gardées seulement si /^[a-z0-9-]{3,48}$/, objets /^[a-z][a-z0-9]{1,15}$/ ; on imite ce filtre
const filtreServeur = e => { const o = {}; ["casque", "finition", "fond", "livree", "trainee", "klaxon", "plaque", "circuit"].forEach(s => { const v = String(e[s] || ""); if (/^[a-z][a-z0-9]{1,15}$/.test(v)) o[s] = v; });
  const n = parseInt(e.numero, 10); if (n >= 1 && n <= 99) o.numero = n; if (e.pilote === "tete" || e.pilote === "casque") o.pilote = e.pilote;
  if (e.tete && /^[a-z0-9-]{3,48}$/.test(String(e.tete))) o.tete = String(e.tete);
  if (Array.isArray(e.tetes)) o.tetes = e.tetes.slice(0, 4).map(x => /^[a-z0-9-]{3,48}$/.test(String(x)) ? String(x) : ""); return o; };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], envois = [], dialogues = [], S = { ecurie: o.ecu || { "Kévin": { equip: { casque: "damier", numero: 44, plaque: "chercheur" } } } };
  p.on("dialog", d => { dialogues.push(d.message()); d.accept(); });   // v21.38 : « Remplacer la F1 ? », « Remettre ta tête par défaut ? » : on accepte
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-02T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") { envois.push(c.equip); S.ecurie[c.personne] = { equip: filtreServeur(c.equip) }; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ecurie: S.ecurie }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, S.ecurie)) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gpVu.2026", "202612"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  return { ctx, p, err, envois, S };
}
const nettoyer = () => document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov, .av-case, .ere-voile, .mj-rev, .cn-rev, .af3d").forEach(x => x.remove());
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
  const { ctx, p, err } = await page(b, {});
  await p.evaluate(nettoyer);
  await p.evaluate(() => { const f = equipDe; window.equipDe = (n, ...a) => n === "Kévin" ? Object.assign({}, f(n, ...a), { plaque: "chercheur" }) : f(n, ...a); });   // Kévin a trouvé le trésor de Noël (sa plaque, comme Théo)
  const v = await p.evaluate(() => ({ avec: voitureEcurie("Kévin", equipDe("Kévin")).plaque, sans: voitureEcurie("Théo", equipDe("Théo")).plaque, gp: voituresGP().find(x => x.nom === "Kévin").plaque }));
  ok(v.avec && v.avec[0] && !v.sans && v.gp && v.gp[0] === v.avec[0],   /* 03/12 : plaques émaillées, nouvelles couleurs */ "la plaque « Chercheur de Noël » part sur la F1 de Kévin (vitrine et course) ; Théo sans plaque : rien", v);
  await p.evaluate(() => { ETAT.podium = "gp"; garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500); await p.evaluate(nettoyer);
  const l = await p.evaluate(() => [...document.querySelectorAll(".gp-liste .gp-l")].map(x => ({ n: (x.querySelector(".gp-nom") || {}).innerText, pla: !!x.querySelector(".pq-past"), entiere: !!x.querySelector(".plaque.gp-pla, .pq-pe, .pe-cadre") })));
  ok(l.some(x => /kévin/i.test(x.n) && x.pla) && l.filter(x => x.pla).length === 1 && !l.some(x => x.entiere), "liste de la course : 🏷️ le logo rond de la plaque à côté du nom de Kévin seulement (plus la plaque entière, Théo 15/12)", l);
  const fv = await p.evaluate(() => voitureEcurie("Kévin", equipDe("Kévin")).plaque);
  ok(fv && fv[0] && JSON.stringify(fv) === JSON.stringify(v.avec), "🏷️ la F1 garde la plaque ENTIÈRE sur l'aileron (inchangée)", fv);
  await p.evaluate(() => { const g = document.querySelector(".gp-liste"); if (g) g.scrollIntoView({ block: "center" }); }); await p.screenshot({ path: DOSSIER + "/liste.png" });
  const ph = await p.evaluate(() => { try { return Piste.photo(voitureEcurie("Kévin", equipDe("Kévin")), { zoom: 1.12, yaw: 2.6 }); } catch (e) { return "ERR " + e.message; } });
  if (ph && ph.startsWith("data:")) require("fs").writeFileSync(DOSSIER + "/f1-plaque.png", Buffer.from(ph.split(",")[1], "base64"));
  ok(ph && ph.startsWith("data:"), "la photo 3D de la F1 se fabrique avec la plaque (sans erreur)", (ph || "").slice(0, 40));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : pas de débordement");
  ok(!err.length, "0 erreur JS", err.slice(0, 3)); await ctx.close();
  await b.close(); console.log("== tplaque-f1", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
