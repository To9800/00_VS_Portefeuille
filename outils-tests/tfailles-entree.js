/* Test (09/12/2026) · 🌀 LA PORTE D'ENTRÉE JOUEUR DE « LA GUERRE DES FAILLES » (js/34-failles-entree.js).
   FAUX serveur, fausses données (https://script.google.com/** intercepté). En rôle JOUEUR (Kévin, « perso »), vérifie :
   1. FA_JOUEURS refermé par le test (le 1/12/2027 et le 21/12/2027) ET, verrou ouvert à tous (le fichier tel quel depuis le 12/12/2026, Théo), AVANT LA DATE
      (12/12/2026, 20/11/2027, 30/11/2027 au soir) : rien de visible dans 🎮 Jeux › Jouer ni dans l'affichette,
      pas de pastille, aucun fichier des Failles demandé (29, 30, 33), aucune requête « failles » ; et pas de grand jeu de décembre (Les portails) ;
   2. FA_JOUEURS = true (le fichier tel quel), au téléphone (390 px) ET sur ordinateur (1366 × 768) :
      · le 30/11/2027 et le 1/1/2028 : pas de carte (hors période) ;
      · le 1/12/2027 : l'affichette du 1er annonce les Failles (pas de grand jeu) et son bouton ouvre le calendrier ; dans 🎮 Jouer, la carte
        « 🌀 La guerre des Failles » en haut, pastille « à faire », son bouton charge les 3 fichiers et ouvre le calendrier ;
      · le 21/12/2027 : la carte dit « Le Fléau se réveille », son bouton ouvre le combat (calendrier derrière, avec le bandeau du Fléau) ;
      · rien ne déborde ; 0 erreur JS.
   CAPTURES=dossier : la carte à 390 px en clair et en sombre (1/12 et 21/12), l'affichette, et l'ordinateur.
   Lancer depuis la racine : python3 -m http.server 8899 &  PORT=8899 node outils-tests/tfailles-entree.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8899, CAP = process.env.CAPTURES || "";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** le faux serveur des Failles (ce qu'il faut pour dessiner le calendrier et le combat) ; le grand jeu du mois : rien en décembre 2027 (comme MiniJeux.js) */
const fauxServeur = jour => c => {
  const J = jour % 100;
  if (c.action === "failles" || c.action === "faillesEvt") return { ok: true, ouvert: true, aujourdhui: jour, maintenant: Date.now(), fige: false, cases: [], mes: {}, classements: {}, roi: [], finale: null };
  if (c.action === "faillesFin") return J < 21 ? { ok: true, ouvert: false } : { ok: true, ouvert: true, phase: J <= 23 ? "combat" : "fini", aujourdhui: jour, abattu: 12, tombe: false, resultat: J >= 24 ? false : null,
    classement: [{ nom: "Clément", degats: 300, parties: 2 }], mes: { degats: 0, parties: 0, meilleures: [] }, bouclier: false, vies: 3, pari: null, meilleures: 3 };
  if (c.action === "mj") return { ok: true, ouvert: true, aujourdhui: jour, calendrier: [], courant: null, finis: [] };
  return null;
};
async function page(b, o) {
  const ctx = await b.newContext({ viewport: o.pc ? { width: 1366, height: 768 } : { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", hasTouch: !o.pc });
  const p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/js\/(29|30|33)-failles/.test(r.url())) fichiers.push(r.url().replace(/^.*\/js\//, "").replace(/\?.*$/, "")); });
  // 12/12/2026 (Théo) : FA_JOUEURS est ouvert à tous dans le fichier (o.verrou : on vérifie seulement qu'il l'est) ; o.ferme : le test le referme (fichier servi réécrit)
  if (o.verrou && !fs.readFileSync(path.join(__dirname, "..", "js", "34-failles-entree.js"), "utf8").includes("let FA_JOUEURS = true;")) throw new Error("verrou pas ouvert");
  if (o.ferme) await p.route(/\/js\/34-failles-entree\.js/, async r => { const t = await (await r.fetch()).text(), a = "let FA_JOUEURS = true;";
    if (!t.includes(a)) throw new Error("verrou introuvable"); r.fulfill({ contentType: "application/javascript", body: t.replace(a, "let FA_JOUEURS = false;") }); });
  await p.clock.install({ time: new Date(o.quand) });
  const jour = +o.quand.slice(0, 10).replace(/-/g, ""), srv = fauxServeur(jour);
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    const x = srv(c); if (x) return json(x);
    if (["tickets", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre", "awards", "voteAvent27", "enquete"].includes(c.action)) return json({ ok: true, ouvert: false });
    json(fausses({ role: "perso", nom: "Kévin" }, o.quand)); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027",
      "versus.chauffeFete2026", "versus.aventVies", "versus.lutinVu", "versus.tresorAide"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer"); window.VER_SON_OFF = true;
    if (!a.affichette) for (let m = 202701; m <= 202801; m++) localStorage.setItem("versus.piegeMois." + m, "1"); }, { affichette: !!o.affichette });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  return { ctx, p, err, req, fichiers };
}
const nettoyer = p => p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
async function versJouer(p) { await nettoyer(p); await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(1200);
  await p.evaluate(() => { try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(700); await nettoyer(p); }
const capt = async (p, nom) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png"), fullPage: false }); };
const deborde = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + ", " + s + " *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest("svg"); }).map(e => e.className || e.tagName).slice(0, 5), sel);
const carte = p => p.evaluate(() => { const c = document.querySelector("#v-trophees .jxf-zone .fpe"), r = c && c.getBoundingClientRect(), z = document.querySelector("#v-trophees .jxf-zone");
  return { la: !!c && r.width > 0, txt: c ? c.innerText.replace(/\s+/g, " ") : "", premier: !!c && z.querySelector(".jxf") === c, zone: z ? z.innerText.replace(/\s+/g, " ") : "",
    pas: typeof jxAFaire === "function" && jxAFaire(), fpe: typeof fpeAFaire === "function" && fpeAFaire(), bouton: !!c && !!c.querySelector("[data-fpe]") && c.querySelector("[data-fpe]").getBoundingClientRect().height >= 44 }; });

(async () => {
  const b = await chromium.launch();
  /* ---------- 1. un joueur ne voit rien et ne charge rien : (a) verrou REFERMÉ par le test, en décembre 2027 ; (b) 🗓️ verrou OUVERT (le fichier tel quel, Théo 12/12/2026) mais AVANT LA DATE ---------- */
  for (const [quand, ferme] of [["2027-12-01T10:00:00", true], ["2027-12-21T10:00:00", true], ["2026-12-12T10:00:00", false], ["2027-11-20T10:00:00", false], ["2027-11-30T22:30:00", false]]) { const d = quand.slice(0, 10) + (ferme ? "" : " (verrou ouvert, avant la date)");
    const { ctx, p, err, req, fichiers } = await page(b, { quand, affichette: true, ferme });
    await p.waitForTimeout(2500);
    const aff = await p.evaluate(() => ({ fpe: !!document.querySelector(".fpe-aff"), txt: [...document.querySelectorAll(".tuto, .regles")].map(x => x.innerText).join(" ") }));
    ok(!aff.fpe && !/Failles|portails/i.test(aff.txt), d + " · fermé : l'affichette ne parle ni des Failles ni d'un grand jeu « Les portails »", aff.txt.slice(0, 200));
    await versJouer(p); const c = await carte(p);
    ok(!c.la && !/Failles|Fléau|portails/i.test(c.zone) && !c.fpe, d + " · fermé : rien dans 🎮 Jouer (ni carte des Failles, ni grand jeu de décembre), pas de pastille des Failles (celle de 🎮 Jeux peut venir d'ailleurs : la fouille, les Awards du 10/12/2027)", c);
    ok(await p.evaluate(f => typeof FA_JOUEURS !== "undefined" && FA_JOUEURS === !f && typeof faOuvrir === "undefined" && typeof fafOuvrirCombat === "undefined" && !document.querySelector("[data-fpe]") && !fpeVisible() && !/guerre des Failles|Fléau/i.test(document.body.innerText), ferme), d + " · FA_JOUEURS vaut " + !ferme + ", les Failles n'existent pas dans la page (ni fichier, ni carte, ni texte)");
    await p.evaluate(() => { try { fpeOuvrir(null); } catch (e) { } }); await p.waitForTimeout(600);
    ok(!fichiers.length && !req.some(x => /^failles/.test(x.action || "")) && !(await p.$(".fa-ov")), d + " · même en forçant fpeOuvrir : aucun fichier des Failles demandé, aucune requête « failles », rien ne s'ouvre", { fichiers, req: req.map(x => x.action).filter(Boolean) });
    ok(!err.length, d + " · fermé : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 2. FA_JOUEURS = true (le fichier tel quel) ---------- */
  for (const pc of [false, true]) { const ap = pc ? "ordinateur" : "téléphone";
    for (const quand of ["2027-11-30T10:00:00", "2028-01-01T10:00:00"]) { const { ctx, p, err } = await page(b, { quand, verrou: true, pc }); await versJouer(p); const c = await carte(p);
      // 16/12/2026 : la pastille 🎮 peut rester allumée par un autre jeu du mois (le 30/11/2027 : concours photo et fouille de novembre jamais ouverts, v23.75) :
      // on vérifie que les Failles, elles, n'en demandent pas (fpeAFaire)
      ok(!c.la && !c.fpe, ap + " · " + quand.slice(0, 10) + " (hors décembre 2027) : pas de carte des Failles ni de pastille des Failles, même verrou ouvert", c);
      ok(!err.length, ap + " · " + quand.slice(0, 10) + " : 0 erreur JS", err); await ctx.close(); }
    for (const sombre of (pc ? [false] : [false, true])) { const th = (pc ? "pc" : "390") + "-" + (sombre ? "sombre" : "clair");
      // le 1/12 : l'affichette, puis la carte
      { const { ctx, p, err, req, fichiers } = await page(b, { quand: "2027-12-01T10:00:00", verrou: true, pc, sombre, affichette: true });
        // la file du 1er : d'abord les nouvelles règles de décembre (la Finale), qu'on ferme comme un joueur, puis l'affichette du mois
        let vu = false; for (let i = 0; i < 40 && !vu; i++) { await p.waitForTimeout(500); vu = !!(await p.$(".fpe-aff"));
          if (!vu) await p.evaluate(() => { const n = document.querySelector(".tuto.nvs"); if (n && n.fermer) n.fermer(); }); }
        const t = vu ? await p.evaluate(() => document.querySelector(".pg-aff").innerText.replace(/\s+/g, " ")) : "";
        ok(vu && /L'Avent des Failles commence/i.test(t) && /Pas de grand jeu ce mois-ci/i.test(t) && !/Le grand jeu s'ouvre/i.test(t), th + " · 1/12 : l'affichette du 1er annonce les Failles à la place du grand jeu", t.slice(0, 300));
        if (vu) { await p.evaluate(() => document.querySelector(".fpe-aff").scrollIntoView({ block: "center" })); await capt(p, "affichette-" + th);
          ok(!(await deborde(p, ".pg-aff")).length, th + " · l'affichette : rien ne déborde", await deborde(p, ".pg-aff"));
          await p.click("[data-fpe-aff]"); const cal = await p.waitForSelector(".fa-ov .fa-grille", { timeout: 10000 }).then(() => true, () => false);
          ok(cal && !(await p.$(".pg-aff")), th + " · son bouton « 🌀 Ouvrir les failles » ferme l'affichette et ouvre le calendrier", fichiers);
          await p.evaluate(() => { const x = document.querySelector(".fa-ov .fa-x"); if (x) x.click(); }); await p.waitForTimeout(300); }
        await ctx.close(); ok(!err.length, th + " · affichette : 0 erreur JS", err); }
      { const { ctx, p, err, req, fichiers } = await page(b, { quand: "2027-12-01T10:00:00", verrou: true, pc, sombre });
        await versJouer(p); const c = await carte(p);
        ok(c.la && c.premier && /La guerre des Failles/.test(c.txt) && /faille du 1 t'attend/i.test(c.txt) && /Ouvrir les failles/.test(c.txt) && c.bouton, th + " · 1/12 : la carte « 🌀 La guerre des Failles » en haut de 🎮 Jouer, bouton assez grand pour le doigt", c.txt);
        ok(c.pas && !/Le grand jeu|portails/i.test(c.zone), th + " · 1/12 : pastille « à faire » ; pas de grand jeu de décembre dans 🎮 Jouer", c.zone.slice(0, 200));
        ok(!fichiers.length && !req.some(x => x.action === "failles"), th + " · avant le toucher : aucun fichier des Failles chargé", fichiers);
        ok(!(await deborde(p, "#v-trophees .fpe")).length, th + " · la carte : rien ne déborde", await deborde(p, "#v-trophees .fpe"));
        await p.evaluate(() => document.querySelector("#v-trophees .fpe").scrollIntoView({ block: "center" })); await p.waitForTimeout(200); await capt(p, "carte-1dec-" + th);
        await p.click("#v-trophees [data-fpe]"); const cal = await p.waitForSelector(".fa-ov .fa-grille", { timeout: 10000 }).then(() => true, () => false);
        ok(cal && ["29-failles.js", "30-failles-evts.js", "33-failles-finale.js"].every(f => fichiers.includes(f)), th + " · le toucher charge les 3 fichiers (29, 30, 33) et ouvre le calendrier des Failles", fichiers);
        await p.waitForTimeout(800);
        ok(req.some(x => x.action === "failles"), th + " · le calendrier demande l'état des Failles au serveur (vrai chemin, pas l'aperçu)", req.map(x => x.action).filter(Boolean).slice(-6));
        if (!sombre) await capt(p, "calendrier-1dec-" + th);
        await p.evaluate(() => document.querySelector(".fa-ov .fa-x").click()); await p.waitForTimeout(300);
        await p.click("#v-trophees [data-fpe]"); ok(await p.waitForSelector(".fa-ov .fa-grille", { timeout: 5000 }).then(() => true, () => false), th + " · fermé puis retouché : le calendrier se rouvre (fichiers déjà là)");
        ok(!err.length, th + " · 1/12 : 0 erreur JS", err); await ctx.close(); }
      // le 21/12 : le Fléau
      { const { ctx, p, err, req, fichiers } = await page(b, { quand: "2027-12-21T10:00:00", verrou: true, pc, sombre });
        await versJouer(p); const c = await carte(p);
        ok(c.la && /Le Fléau se réveille/.test(c.txt) && /du 21 au 23/.test(c.txt) && /Combattre le Fléau/.test(c.txt), th + " · 21/12 : la carte mène au Fléau (« ⚔️ Combattre le Fléau »)", c.txt);
        await p.evaluate(() => document.querySelector("#v-trophees .fpe").scrollIntoView({ block: "center" })); await p.waitForTimeout(200); await capt(p, "carte-21dec-" + th);
        await p.click("#v-trophees [data-fpe]");
        const comb = await p.waitForSelector(".faf-case canvas, .faf-case .fa-zone", { timeout: 10000 }).then(() => true, () => false);
        ok(comb && !!(await p.$(".fa-ov .faf-bandeau")), th + " · 21/12 : le toucher ouvre le combat contre le Fléau, le calendrier (avec son bandeau du combat) derrière", fichiers);
        await p.waitForTimeout(600); if (!sombre) await capt(p, "combat-21dec-" + th);
        await p.evaluate(() => { const x = document.querySelector(".faf-case .fa-x") || document.querySelector(".faf-case .fa-retour"); if (x) x.click(); }); await p.waitForTimeout(400);
        ok(!(await p.$(".faf-case")) && !!(await p.$(".fa-ov .faf-bandeau")), th + " · fermer le combat ramène au calendrier des Failles");
        ok(req.some(x => x.action === "faillesFin"), th + " · le combat demande l'état du Fléau au serveur");
        ok(!err.length, th + " · 21/12 : 0 erreur JS", err); await ctx.close(); } } }
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
