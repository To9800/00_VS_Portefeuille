/* Test (15/12/2026) · 🐢 « Le serveur met du temps » : RÉESSAI AUTOMATIQUE VISIBLE des jeux de Noël (js/10-avent.js, jeuAvent › attendreServeur).
   Avant : au toucher de « Jouer », si l'état des jeux de Noël n'était pas encore arrivé, le jeu restait sur « ⏳ Connexion au serveur… réessaie »
   (Nicolas, course des bonshommes : « c'est figé »). Fausses données uniquement (serveur Google intercepté).
   Vérifie, sur la course des bonshommes (case 12), téléphone 390 px, en sombre :
     1. serveur en panne : message « Connexion… » puis « nouvel essai dans N s » (compte à rebours), bouton « 🔁 Réessayer » toujours là ;
        toucher « Jouer » plusieurs fois pendant l'attente ne lance rien et ne pose jamais deux questions à la fois ; le serveur revient : la partie
        part toute seule, UNE fois (une seule demande de jeton « debut ») ;
     2. serveur muet (réponse qui n'arrive pas) : une seule question en route, le message passe au compte à rebours après l'attente, et quand la
        réponse arrive enfin, la partie part toute seule ;
     3. serveur absent pour de bon : après 4 essais, « ne répond pas pour l'instant », plus de départ automatique ; « Réessayer » quand il est revenu :
        la partie part ;
     4. 0 erreur JS ; rien ne déborde à 390 px ; capture du message (sombre) et du même en clair.
   Lancer : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tavent-reessai.js   (CAPTURES=dossier pour les captures) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "avent-reessai"); fs.mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = () => ({ ok: true, version: 87, genere: "2026-12-12T12:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Nicolas" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

/** une page : S.etat = "ok" | "panne" (réseau coupé) | "muet" (la réponse n'arrive qu'au « lacher ») ; S.debut = demandes de jeton ; S.max = questions d'état en même temps (au plus) */
async function page(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date("2026-12-12T11:00:00+01:00") }); await p.clock.resume();
  const S = { etat: "panne", debut: 0, enCours: 0, max: 0, lectures: 0, muets: [] };
  const etatOk = () => ({ ok: true, repart: 1, ouvert: true, cases: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], mes: {}, classements: {} });
  await p.route("https://script.google.com/**", async r => {
    const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" && c.op === "debut") { S.debut++; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, jeton: "j" + S.debut }) }); }
    if (c.action === "avent" && c.op === "etat") {
      S.lectures++; S.enCours++; S.max = Math.max(S.max, S.enCours); const fin = () => { S.enCours--; };
      if (S.etat === "panne") { await new Promise(x => setTimeout(x, 300)); fin(); return r.abort(); }
      if (S.etat === "muet") return S.muets.push(() => { fin(); r.fulfill({ contentType: "application/json", body: JSON.stringify(etatOk()) }).catch(() => { }); });
      fin(); return r.fulfill({ contentType: "application/json", body: JSON.stringify(etatOk()) });
    }
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, repart: 1, mes: {} }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "demarrage" ? { ok: false, erreur: "inconnue", message: "Action inconnue" } : donnees()) });
  });
  await p.addInitScript(() => { if (localStorage.getItem("versus.cle")) return; localStorage.setItem("versus.cle", "n"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
    for (const k of ["aventRepart", "q3dAffichette", "tuto1", "lutinVu", "bullePortrait", "chauffe1", "saison1", "ecurieTeaser", "aventVies"]) localStorage.setItem("versus." + k, "1");
    localStorage.setItem("versus.avent", JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])); window.VER_SON_OFF = true; });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .bulle-portrait, .ba, .nvs, .ann-ov, .nv-bulle").forEach(x => x.remove()));
  return { ctx, p, err, S };
}
/** ouvre la case 12 (course des bonshommes) alors que l'état des jeux de Noël n'est pas arrivé */
async function caseBonshommes(p) {
  await p.evaluate(() => { AVENT_SRV = null; document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); ouvrirCaseAvent(12); });
  await p.waitForSelector(".av-case [data-avj='go']", { timeout: 5000 });
}
const lire = p => p.evaluate(() => { const c = document.querySelector(".av-case"), v = c && c.querySelector(".avj-voile"), m = v && v.querySelector(".avj-pause"), g = c && c.jeu && c.jeu.etat ? c.jeu.etat() : null;
  return { msg: m ? m.textContent : "", reessai: !!(m && m.querySelector(".avj-reessai")), cache: !!(v && v.hidden), enJeu: !!(g && g.enJeu) }; });
async function attendre(p, f, max) { const t = Date.now(); while (Date.now() - t < max) { const r = await lire(p); if (f(r)) return r; await p.waitForTimeout(100); } return await lire(p); }
const deborde = () => [...document.querySelectorAll(".av-case *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5);

(async () => {
  const b = await chromium.launch();
  // 1 · panne puis retour du serveur (sombre) : compte à rebours visible, Jouer touché 3 fois sans effet, départ automatique unique
  { const { ctx, p, err, S } = await page(b, true);
    await caseBonshommes(p); const l0 = S.lectures;
    await p.click(".av-case [data-avj='go']");
    const r1 = await attendre(p, r => /Connexion au serveur|Nouvel essai/.test(r.msg), 3000);
    ok(/Connexion au serveur/.test(r1.msg) && r1.reessai && !r1.cache, "1 · au toucher de « Jouer » sans réponse du serveur : « ⏳ Connexion au serveur… » et « 🔁 Réessayer »", r1);
    const r2 = await attendre(p, r => /nouvel essai dans \d+ s/.test(r.msg), 12000);
    ok(/Le serveur met du temps… nouvel essai dans \d+ s/.test(r2.msg) && r2.reessai, "1 · le serveur ne répond pas : « 🐢 Le serveur met du temps… nouvel essai dans 3 s », bouton « Réessayer » toujours là", r2);
    await p.waitForTimeout(150); await p.screenshot({ path: path.join(DOSSIER, "reessai-sombre.png") });
    const a1 = await p.evaluate(() => document.querySelector(".av-case .avj-pause").textContent), _ = await p.waitForTimeout(1100), a2 = await p.evaluate(() => document.querySelector(".av-case .avj-pause").textContent);
    ok(a1 !== a2 && /nouvel essai dans|Nouvel essai/.test(a2), "1 · le compte à rebours bouge tout seul (rien de figé)", [a1, a2]);
    ok(!(await p.evaluate(deborde)).length, "1 · rien ne déborde à 390 px", await p.evaluate(deborde));
    // relecture 15/12 : un appui long sur « Réessayer » à cheval sur un changement de seconde n'est jamais perdu (le bouton n'est plus recréé)
    { await attendre(p, r => /nouvel essai dans 3 s/.test(r.msg), 12000); const n0 = S.lectures, bx = await p.locator(".av-case .avj-reessai").boundingBox();
      await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(1100); await p.mouse.up(); await p.waitForTimeout(500);
      const r = await lire(p);
      ok(S.lectures > n0 && /Connexion au serveur/.test(r.msg), "1 · appui de 1,1 s sur « Réessayer » pendant le compte à rebours : un nouvel essai part", { msg: r.msg, avant: n0, apres: S.lectures }); }
    for (let i = 0; i < 3; i++) { await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(120); }
    const r3 = await lire(p);
    ok(!r3.cache && !r3.enJeu && S.debut === 0, "1 · « Jouer » touché 3 fois pendant l'attente : aucune partie ne part, aucun jeton demandé", { r3, debut: S.debut });
    S.etat = "ok";
    const r4 = await attendre(p, r => r.enJeu, 15000);
    await p.waitForTimeout(3500);
    ok(r4.enJeu && r4.cache && S.debut === 1, "1 · le serveur revient : la partie part toute seule, une seule fois (1 demande de jeton)", { r4, debut: S.debut });
    ok(S.max <= 1, "1 · jamais deux questions d'état en même temps (au plus " + S.max + ")", S.max);
    ok(S.lectures - l0 >= 2, "1 · plusieurs essais automatiques (" + (S.lectures - l0) + " questions)", S.lectures - l0);
    ok(!err.length, "1 · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2 · serveur muet : une seule question en route ; elle répond enfin → départ automatique
  { const { ctx, p, err, S } = await page(b, false);
    S.etat = "muet"; await caseBonshommes(p); await p.click(".av-case [data-avj='go']");
    const r1 = await attendre(p, r => /nouvel essai dans/.test(r.msg), 14000);
    ok(/nouvel essai dans/.test(r1.msg) && S.enCours === 1 && S.max === 1, "2 · réponse qui n'arrive pas : compte à rebours après 8 s, une seule question en route", { r1, enCours: S.enCours, max: S.max });
    await p.screenshot({ path: path.join(DOSSIER, "reessai-clair.png") });
    const r2 = await attendre(p, r => /Nouvel essai|Toujours/.test(r.msg), 6000);
    ok(S.enCours === 1 && S.max === 1, "2 · au nouvel essai, la question déjà en route est attendue (pas une 2e)", { msg: r2.msg, enCours: S.enCours, max: S.max });
    S.etat = "ok"; S.muets.splice(0).forEach(f => f());
    const r3 = await attendre(p, r => r.enJeu, 6000); await p.waitForTimeout(3500);
    ok(r3.enJeu && S.debut === 1, "2 · la réponse arrive enfin : la partie part toute seule, une fois", { r3, debut: S.debut });
    ok(!err.length, "2 · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2 bis · le serveur répond plus de 20 s après le toucher de « Jouer » : pas de départ tout seul, « ✅ … touche Jouer », puis le joueur lance
  { const { ctx, p, err, S } = await page(b, false);
    S.etat = "muet"; await caseBonshommes(p); await p.click(".av-case [data-avj='go']");
    await p.waitForTimeout(21500); S.etat = "ok"; S.muets.splice(0).forEach(f => f());
    const r1 = await attendre(p, r => /a répondu/.test(r.msg), 4000); await p.waitForTimeout(1500); const r2 = await lire(p);
    ok(/✅ Le serveur a répondu : touche « Jouer »/.test(r1.msg) && !r2.enJeu && S.debut === 0, "2 bis · réponse après 20 s : la partie ne part pas toute seule, « ✅ Le serveur a répondu : touche Jouer »", { r1, r2, debut: S.debut });
    await p.click(".av-case [data-avj='go']"); const r3 = await attendre(p, r => r.enJeu, 6000); await p.waitForTimeout(3500);
    ok(r3.enJeu && S.debut === 1, "2 bis · le joueur touche « Jouer » : la partie part, une fois", { r3, debut: S.debut });
    ok(!err.length, "2 bis · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 3 · serveur absent pour de bon : 4 essais, puis « ne répond pas » ; plus de départ tout seul ; « Réessayer » quand il revient
  { const { ctx, p, err, S } = await page(b, true);
    await caseBonshommes(p); await p.click(".av-case [data-avj='go']");
    const r1 = await attendre(p, r => /ne répond pas/.test(r.msg), 90000);
    ok(/ne répond pas pour l'instant/.test(r1.msg) && r1.reessai && !r1.enJeu, "3 · après 4 essais : « 📶 Le serveur ne répond pas pour l'instant… rien n'est perdu », « Réessayer » touchable", r1);
    S.etat = "ok"; await p.waitForTimeout(1500);
    ok(!(await lire(p)).enJeu, "3 · après l'abandon, la partie ne part jamais toute seule", await lire(p));
    await p.click(".av-case .avj-reessai");
    const r2 = await attendre(p, r => r.enJeu, 10000); await p.waitForTimeout(3500);
    ok(r2.enJeu && S.debut === 1, "3 · « Réessayer » avec le serveur revenu : la partie part, une fois", { r2, debut: S.debut });
    // la case refermée pendant une attente : plus rien ne tourne (aucune partie fantôme)
    S.etat = "panne"; await caseBonshommes(p); await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); })); const n0 = S.lectures; S.etat = "ok"; await p.waitForTimeout(12000);
    ok(S.debut === 1 && S.lectures - n0 <= 1, "3 · case refermée pendant l'attente : plus d'essai ni de départ", { debut: S.debut, lectures: S.lectures - n0 });
    ok(!err.length, "3 · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
