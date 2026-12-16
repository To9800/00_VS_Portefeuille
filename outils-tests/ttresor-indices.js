/* Test v21.50 (Théo, 01/12 ; serveur V111) · AIDES À LA DEMANDE, GRADUELLES : « 💡 Voir le 2e indice », « 🧭 Voir le 3e indice », puis en dernier « 🌡️ Activer la jauge ».
   Faux serveur : énigme, indice et cachette INVENTÉS (textes « EXEMPLE », rien d'un vrai trésor). Serveur Google intercepté.
   Vérifie : aucun bouton d'aide avant le lancement ; pendant la recherche, dès le 3 décembre, le bouton 💡 (pas 🌡️) ; confirmation qui dit le prix
   (« Non » : rien n'est envoyé) ; « Oui » : UNE requête tresorAide niveau 2, le 2e indice s'affiche, le chrono ne repart pas à zéro, puis le bouton 🧭 ;
   🧭 : niveau 3, le 3e indice s'affiche, puis 🌡️ ; 🌡️ : confirmation, requête niveau 4, la jauge apparaît, plus de bouton ; sans 3e indice écrit, 🌡️ suit 💡 ; pause : indice et jauge disparaissent ; reprise : ils reviennent (envoyés par
   le serveur) ; trouvaille « · jauge » ; classement « · 2e indice » ; aide refusée par le serveur = message ; règles « quand tu veux » (plus « le 11 »,
   ni « +30 s ») ; APERÇU ADMIN sur la course de Noël déjà trouvée : parcours complet sur l'exemple, rien n'est envoyé ; 0 erreur JS ; 390 px clair / sombre.
   Lancer depuis la racine : python3 -m http.server 8795 &  puis  PORT=8795 node outils-tests/ttresor-indices.js   (captures : CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8795, CAP = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "tresor-indices");
try { fs.mkdirSync(CAP, { recursive: true }); } catch (e) { /* déjà là */ }
const ENIGME = "ÉNIGME-EXEMPLE pour le test : rien à voir avec un vrai trésor.", INDICE = "INDICE-EXEMPLE : regarde au ras du sol (texte inventé).", INDICE3 = "INDICE3-EXEMPLE : encore plus près (texte inventé).", P_FAUX = [11, 1, -7];
const fausses = (session, genere) => ({ ok: true, version: 111, genere, majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ACTIONS = ["tresors", "tresorDepart", "tresorArret", "tresorTrouve", "tresorAide"];
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date(o.quand) });
  const S = o.serveur || {};
  await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}"); req.push(c);
    const now = ACTIONS.includes(c.action) ? await p.evaluate(() => Date.now()) : 0;
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (ACTIONS.includes(c.action)) return json(S[c.action] ? S[c.action](c, now) : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : { ok: false, message: "non" });
    if (["tickets", "mj", "avent", "ver"].includes(c.action)) return json({ ok: true });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); if (a) sessionStorage.setItem("versus.adminOn", "1"); }, !!o.admin);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  return { ctx, p, err, req };
}
const pageCourse = p => p.evaluate(async () => { montrerVue("trophees"); ETAT.podium = "gp"; garder(); rendreTrophees(); await new Promise(r => setTimeout(r, 700)); const pi = document.getElementById("gp-piste");
  if (pi && typeof FOUILLE_ICI !== "undefined") { FOUILLE_ICI = pi.dataset.circuit; rendreTrophees(); await new Promise(r => setTimeout(r, 500)); }   // 🗝️ (15/12/2026, A_FAIRE 24) depuis décembre 2026, la fouille vit dans 🎮 Jeux : on arrive sur la Bourse par « 🗝️ Fouiller » (jxAllerFouille), sinon rien hors recherche
  return pi ? pi.dataset.circuit : null; });
const fermerFenetres = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles:not(.aide-conf)").forEach(x => x.remove()));
const lire = p => p.evaluate(() => { const en = document.querySelector(".gp-piste .gp-enigme"), q = s => document.querySelector(".gp-piste " + s);
  return { txt: en ? en.textContent : "", ind: !!en && /INDICE-EXEMPLE|Indice d'exemple/.test(en.textContent), ind3: !!en && /INDICE3-EXEMPLE|3e indice d'exemple/.test(en.textContent), b2: !!q('[data-aide="2"]'), b3: !!q('[data-aide="3"]'), b4: !!q('[data-aide="4"]'), pal: (q(".gp-pal") || {}).textContent || "",
    jauge: !!q(".gp-jauge"), arret: !!q(".gp-arret"), chr: (q(".gp-chr") || {}).textContent || "", conf: (document.querySelector(".aide-conf") || {}).innerText || "" }; });
/** capture en plein écran (dans le navigateur de test, la petite vue de la piste est écrasée à 2 px) : l'encadré déplié, puis retour à la petite vue */
const capture = async (p, chemin) => { await p.evaluate(() => ouvrirPleinGP(saisonCourante() || 2026)); await p.waitForTimeout(1500);
  await p.evaluate(() => { const e = document.querySelector(".gp-piste .gp-enigme"); if (e) e.classList.add("ouverte"); }); await p.waitForTimeout(200);
  await p.screenshot({ path: chemin }); await p.evaluate(() => fermerPleinGP()); await p.waitForTimeout(900); };
const cliquer = (p, sel) => p.evaluate(s => { const x = document.querySelector(s); if (x) x.click(); return !!x; }, sel);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };

  /* ---------- 1. Joueur (Kévin), 3 décembre 2026, faux serveur V111 ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? "sombre" : "clair";
    const E = { lance: false, actif: false, depuis: null, cumul: 0, aide: 1, refus: false, ch: [{ nom: "Clément", j: 20261202, s: 900, pa: 2 }] };
    const devoile = () => ({ aides: true, aide: E.aide, suivante: E.aide < 4 ? E.aide + 1 : 0, indice2: E.actif && E.aide >= 2 ? INDICE : null, indice3: E.actif && E.aide >= 3 ? INDICE3 : null, chaudFroid: E.actif && E.aide >= 4 });
    const serveur = {
      tresors: (c, maint) => ({ ok: true, maintenant: maint, trouves: [], total: 0, tresors: [Object.assign({ circuit: "abudhabi", saison: 2026, mois: 12, type: "exemple", enigme: E.actif ? ENIGME : "", enigmeCachee: !E.actif, chrono: true, final: false, pilotes: 5,
        lance: E.lance, actif: E.actif, depuis: E.depuis, cumul: E.cumul, chercheurs: E.ch }, devoile(), E.actif ? { p: P_FAUX } : {})] }),
      tresorDepart: (c, maint) => { if (!E.actif) Object.assign(E, { lance: true, actif: true, depuis: maint }); return Object.assign({ ok: true, actif: true, depuis: E.depuis, cumul: E.cumul, maintenant: maint, p: P_FAUX, enigme: ENIGME }, devoile()); },
      tresorArret: (c, maint) => { if (E.actif) { E.cumul += (maint - E.depuis) / 1000; Object.assign(E, { actif: false, depuis: null }); } return { ok: true, actif: false, cumul: E.cumul, maintenant: maint }; },
      tresorAide: (c, maint) => { if (E.refus) return { ok: false, erreur: "pause", message: "REFUS-EXEMPLE : les aides se demandent pendant ta recherche." };
        if (!E.actif) return { ok: false, erreur: "pause", message: "pause" }; if (c.niveau > E.aide && c.niveau !== E.aide + 1) return { ok: false, erreur: "ordre", message: "ordre" };
        E.aide = Math.max(E.aide, c.niveau); return Object.assign({ ok: true, niveau: c.niveau, actif: true, depuis: E.depuis, cumul: E.cumul, maintenant: maint }, devoile()); },
      tresorTrouve: (c, maint) => { const s = Math.round(E.cumul + (maint - E.depuis) / 1000); E.ch = E.ch.concat([{ nom: "Kévin", j: 20261203, s, pa: E.aide }]).sort((x, y) => x.pa - y.pa || x.s - y.s);
        return { ok: true, deja: false, trouves: ["abudhabi"], total: 1, rang: E.ch.findIndex(x => x.nom === "Kévin") + 1, palier: E.aide, temps: s, n: 2, final: false, pilotes: 5, chercheurs: E.ch, eclat: null }; } };
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-03T10:00:00", session: { role: "perso", nom: "Kévin" }, serveur, sombre });
    const ci = await pageCourse(p); await fermerFenetres(p);
    await p.waitForFunction(() => TRESORS && document.querySelector(".gp-piste .gp-enigme"), null, { timeout: 10000 }).catch(() => {});
    let r = await lire(p);
    ok(ci === "abudhabi" && !r.b2 && !r.b3 && !r.b4 && !r.ind && !r.jauge, "(" + tag + ") avant le lancement : aucun bouton d'aide, ni indice ni jauge");
    await cliquer(p, ".gp-piste .gp-lancer"); await p.waitForTimeout(150); await cliquer(p, ".gp-piste .gp-lancer");
    await p.waitForFunction(() => !!document.querySelector(".gp-piste .gp-arret"), null, { timeout: 10000 }).catch(() => {});
    await p.clock.fastForward(125000); await p.clock.runFor(1100);
    r = await lire(p);
    ok(r.arret && r.b2 && !r.b3 && !r.b4 && !r.ind && !r.jauge && /Sans aide/.test(r.pal), "(" + tag + ") 3 décembre, recherche lancée : seulement le bouton « 💡 Voir le 2e indice » (ni 🧭 ni 🌡️), « Sans aide pour l'instant »");
    const chr0 = r.chr;
    await p.evaluate(() => document.querySelector(".gp-piste .gp-enigme").classList.add("ouverte"));
    await capture(p, CAP + "/indices-1-bouton-" + tag + ".png");
    // 💡 → confirmation → Non
    await cliquer(p, '.gp-piste [data-aide="2"]'); await p.waitForTimeout(300); r = await lire(p);
    ok(/derrière tous ceux qui trouvent sans indice/.test(r.conf) && /chrono continue/.test(r.conf) && !req.some(c => c.action === "tresorAide"), "(" + tag + ") 💡 : confirmation qui dit le prix (« derrière tous ceux qui trouvent sans indice »), rien n'est encore envoyé");
    const conf = await p.evaluate(() => { const o = document.querySelector(".aide-conf .rg-c"), r = o.getBoundingClientRect(), bs = [...o.querySelectorAll("button")].map(x => x.getBoundingClientRect()); return { ok: r.left >= 0 && r.right <= innerWidth + 1 && bs.every(x => x.height >= 30 && x.right <= innerWidth + 1), deb: document.documentElement.scrollWidth > innerWidth + 1 }; });
    ok(conf.ok && !conf.deb, "(" + tag + ") la confirmation tient dans 390 px, boutons assez grands");
    await p.screenshot({ path: CAP + "/indices-2-confirmation-" + tag + ".png" });
    await cliquer(p, '.aide-conf [data-ac="non"]'); await p.waitForTimeout(300); r = await lire(p);
    ok(!r.conf && !req.some(c => c.action === "tresorAide") && r.b2 && !r.ind, "(" + tag + ") « Non, je cherche encore » : rien n'est envoyé, rien ne change");
    // 💡 → Oui
    await cliquer(p, '.gp-piste [data-aide="2"]'); await p.waitForTimeout(200); await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(600); await p.clock.runFor(1100);
    r = await lire(p); const a2 = req.filter(c => c.action === "tresorAide");
    ok(a2.length === 1 && a2[0].niveau === 2 && a2[0].circuit === "abudhabi", "(" + tag + ") « Oui » : UNE requête tresorAide (niveau 2)");
    ok(r.ind && !r.ind3 && !r.b2 && r.b3 && !r.b4 && /2e indice/.test(r.pal) && !r.jauge, "(" + tag + ") le 2e indice s'affiche, palier « 2e indice », puis le bouton « 🧭 Voir le 3e indice » (pas encore la jauge)");
    ok(r.chr >= chr0 && /^2 min/.test(r.chr), "(" + tag + ") le chrono ne repart pas à zéro (« " + chr0 + " » → « " + r.chr + " »)");
    await p.evaluate(() => document.querySelector(".gp-piste .gp-enigme").classList.add("ouverte"));
    await capture(p, CAP + "/indices-3-indice-" + tag + ".png");
    // 🧭 → Oui
    await cliquer(p, '.gp-piste [data-aide="3"]'); await p.waitForTimeout(300); r = await lire(p);
    ok(/derrière tous ceux qui trouvent avec moins d'indices/.test(r.conf), "(" + tag + ") 🧭 : confirmation « derrière tous ceux qui trouvent avec moins d'indices »");
    await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(600); r = await lire(p);
    const a3b = req.filter(c => c.action === "tresorAide");
    ok(a3b.length === 2 && a3b[1].niveau === 3 && r.ind && r.ind3 && !r.b3 && r.b4 && /3e indice/.test(r.pal) && !r.jauge, "(" + tag + ") 3e indice (niveau 3) : il s'affiche sous le 2e, palier « 3e indice », puis seulement « 🌡️ Activer la jauge »");
    // 🌡️ → Oui
    await cliquer(p, '.gp-piste [data-aide="4"]'); await p.waitForTimeout(300); r = await lire(p);
    ok(/dernière aide/.test(r.conf) && /derrière tous ceux qui trouvent sans la jauge/.test(r.conf), "(" + tag + ") 🌡️ : confirmation « la dernière aide… derrière tous ceux qui trouvent sans la jauge »");
    await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(600); r = await lire(p);
    const a3 = req.filter(c => c.action === "tresorAide");
    ok(a3.length === 3 && a3[2].niveau === 4 && r.jauge && r.ind && r.ind3 && !r.b2 && !r.b3 && !r.b4 && /jauge/.test(r.pal), "(" + tag + ") jauge demandée (niveau 4) : la jauge est là, les indices restent, plus de bouton, palier « jauge »");
    await p.evaluate(() => document.querySelector(".gp-piste .gp-enigme").classList.add("ouverte"));
    await capture(p, CAP + "/indices-4-jauge-" + tag + ".png");
    // ⏸️ pause puis ▶️ reprise
    await cliquer(p, ".gp-piste .gp-arret"); await p.waitForFunction(() => !document.querySelector(".gp-piste .gp-arret"), null, { timeout: 10000 }).catch(() => {}); r = await lire(p);
    ok(!r.ind && !r.ind3 && !r.jauge && !r.b2 && !r.b3 && !r.b4, "(" + tag + ") en pause : l'indice et la jauge disparaissent, aucun bouton d'aide");
    await p.clock.fastForward(60000); await cliquer(p, ".gp-piste .gp-lancer"); await p.waitForFunction(() => !!document.querySelector(".gp-piste .gp-arret"), null, { timeout: 10000 }).catch(() => {}); r = await lire(p);
    ok(r.ind && r.ind3 && r.jauge && /jauge/.test(r.pal), "(" + tag + ") reprise : l'indice et la jauge déjà demandés reviennent (envoyés par le serveur)");
    // trouvaille
    await p.clock.fastForward(30000); await p.clock.runFor(1100);
    const f = await p.evaluate(async () => { await trouverTresor(TRESORS.l[0], document.querySelector(".gp-piste .gp-tresor")); await new Promise(r => setTimeout(r, 300)); return document.querySelector("#toast").textContent; });
    ok(/Trouvé en \d+ min \d\d s · jauge · 2e/.test(f), "(" + tag + ") trouvaille : « Trouvé en … · jauge · 2e » (derrière Clément, 2e indice) « " + f.replace("✕", "").trim().slice(0, 50) + " »");
    await p.clock.runFor(2000); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelectorAll(".revel, .cn-rev, .cb-rev").forEach(x => x.remove()));
    const cl = await p.evaluate(() => { const t = TRESORS.l[0]; return classementTresorHTML(t).replace(/<span class="sr">[^<]*<\/span>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); });
    ok(/Clément 15 min 00 s · 2e indice/.test(cl) && /Kévin \d+ min \d\d s · jauge/.test(cl) && !/\(toi\)/.test(cl), "(" + tag + ") classement : « Clément 15 min · 2e indice » puis « Kévin · jauge » (sans « (toi) ») " + JSON.stringify(cl.slice(0, 120)));
    ok(!err.length, "(" + tag + ") joueur : 0 erreur JS " + JSON.stringify(err.slice(0, 3)));
    await ctx.close(); }

  /* ---------- 2. Trésor sans 3e indice écrit : 🌡️ suit 💡 ; aide refusée par le serveur : le message s'affiche, rien ne change ---------- */
  { const serveur = {
      tresors: (c, maint) => ({ ok: true, maintenant: maint, trouves: [], total: 0, tresors: [{ circuit: "abudhabi", saison: 2026, mois: 12, type: "exemple", enigme: ENIGME, enigmeCachee: false, chrono: true, final: false, pilotes: 5, lance: true, actif: true, depuis: maint - 60000, cumul: 0, chercheurs: [], aides: true, aide: 2, suivante: 4, indice2: INDICE, chaudFroid: false, p: P_FAUX }] }),
      tresorAide: () => ({ ok: false, erreur: "pause", message: "REFUS-EXEMPLE : les aides se demandent pendant ta recherche." }) };
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-05T10:00:00", session: { role: "perso", nom: "Kévin" }, serveur });
    await pageCourse(p); await fermerFenetres(p); await p.waitForFunction(() => !!document.querySelector('.gp-piste [data-aide]'), null, { timeout: 10000 }).catch(() => {});
    const r0 = await lire(p);
    ok(r0.ind && !r0.b3 && r0.b4, "pas de 3e indice écrit pour ce trésor : après le 2e indice, le bouton suivant est directement 🌡️ (le serveur le dit)");
    await cliquer(p, '.gp-piste [data-aide="4"]'); await p.waitForTimeout(200); await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(600);
    const r = await lire(p), t = await p.evaluate(() => document.querySelector("#toast").textContent);
    ok(req.some(c => c.action === "tresorAide" && c.niveau === 4) && /REFUS-EXEMPLE/.test(t) && r.b4 && !r.jauge, "refus du serveur : son message s'affiche, le bouton 🌡️ revient, pas de jauge");
    ok(!err.length, "refus : 0 erreur JS " + JSON.stringify(err.slice(0, 3)));
    await ctx.close(); }

  /* ---------- 3. Règles : « quand tu veux », plus de date, plus de « +30 s » ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-03T10:00:00", session: { role: "perso", nom: "Kévin" } });
    const r = await p.evaluate(async () => { const img = htmlRegleTresor().replace(/<[^>]+>/g, ""); ouvrirRegles("gp"); await new Promise(r => setTimeout(r, 300));
      document.querySelectorAll(".regles .rgt-f").forEach(f => { f.hidden = false; }); document.querySelectorAll(".regles details").forEach(d => { d.open = true; });
      const tout = [...document.querySelectorAll(".regles")].map(x => x.textContent).join(" "); document.querySelectorAll(".regles").forEach(x => x.remove()); return { img, tout }; });
    ok(/Moins tu as d'aide, plus tu passes devant/.test(r.img) && /quand tu veux/.test(r.img) && /derrière ceux qui en ont pris moins/.test(r.img) && /Voir le 2e indice/.test(r.img) && /Voir le 3e indice/.test(r.img) && /Activer la jauge chaud-froid/.test(r.img) && /une par une/.test(r.img) && /3e indice/.test(r.tout), "règle en images : aides « quand tu veux », une par une (2e indice, 3e indice, jauge), chaque aide fait passer derrière ceux qui en ont pris moins");
    ok(!/Du 11 au 20|dès le 11|dès le 21|indice le 11|jauge chaud-froid le 21|\+30 s/i.test(r.img + " " + r.tout), "plus aucune date d'indice (11, 21) ni règle « +30 s » dans les règles");
    ok(!err.length, "règles : 0 erreur JS " + JSON.stringify(err.slice(0, 3)));
    await ctx.close(); }

  /* ---------- 4. APERÇU ADMIN sur la course de Noël, déjà trouvée par Théo : le nouveau parcours complet sur l'exemple ---------- */
  for (const [sombre, avecAide] of [[false, 4], [true, 4], [false, 2]]) { const tag = (sombre ? "sombre" : "clair") + "-" + (avecAide === 4 ? "jauge" : "indice");
    const serveur = { tresors: (c, maint) => ({ ok: true, maintenant: maint, trouves: ["abudhabi"], total: 1, tresors: [{ circuit: "abudhabi", saison: 2026, mois: 12, type: "exemple", enigme: ENIGME, enigmeCachee: false, chrono: true, final: false, pilotes: 5,
      lance: true, actif: false, cumul: 300, aides: true, aide: 1, indice2: null, chaudFroid: false, chercheurs: [{ nom: "Théo", j: 20261201, s: 300, pa: 1 }] }] }) };
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-03T10:00:00", session: { role: "admin" }, admin: true, sombre, serveur });
    await pageCourse(p); await fermerFenetres(p); await p.waitForTimeout(800);
    const avant = await p.evaluate(() => ({ trouve: !!document.querySelector(".gp-piste .gp-enigme.trouvee") || !document.querySelector(".gp-piste .gp-enigme"), autorise: apercuAutorise() }));   // 🗝️ (15/12/2026, A_FAIRE 24) trouvée : plus rien sur la Bourse depuis décembre 2026 (classement : 🎮 Jeux)
    await p.evaluate(() => ouvrirApercuTresor());
    await p.waitForFunction(() => TRESOR_APERCU && TRESOR_APERCU.pEx, null, { timeout: 20000 }).catch(() => {});
    let r = await lire(p);
    ok(avant.trouve && avant.autorise && !r.b2 && /Lancer/.test(await p.evaluate(() => (document.querySelector(".gp-piste .gp-lancer") || {}).textContent || "")), "aperçu (" + tag + ") : la course de Noël est déjà trouvée par Théo, l'aperçu repart quand même d'un exemple non trouvé (bouton 🔍, aucune aide avant le lancement)");
    await p.evaluate(() => document.querySelectorAll(".gp-piste [data-tapc]").forEach(x => x.click()));   // 👥 chercheurs d'exemple (Pilote A sans aide, Pilote B 2e indice)
    await cliquer(p, ".gp-piste .gp-lancer"); await p.waitForTimeout(150); await cliquer(p, ".gp-piste .gp-lancer"); await p.waitForTimeout(500);
    await p.clock.fastForward(95000); await p.clock.runFor(1100); r = await lire(p);
    ok(r.arret && /^1 min 3\d s$/.test(r.chr) && r.b2 && !r.ind && /Sans aide/.test(r.pal), "aperçu (" + tag + ") : chrono qui tourne (« " + r.chr + " »), bouton « 💡 Voir le 2e indice »");
    await cliquer(p, '.gp-piste [data-aide="2"]'); await p.waitForTimeout(250); r = await lire(p);
    ok(/sans indice/.test(r.conf), "aperçu (" + tag + ") : la même confirmation que les joueurs");
    await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(400); r = await lire(p);
    ok(r.ind && r.b3 && /2e indice/.test(r.pal), "aperçu (" + tag + ") : le 2e indice d'EXEMPLE s'affiche, palier « 2e indice », bouton 🧭");
    if (avecAide === 4) { await cliquer(p, '.gp-piste [data-aide="3"]'); await p.waitForTimeout(250); await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(400); r = await lire(p);
      ok(r.ind3 && r.b4 && /3e indice/.test(r.pal), "aperçu (" + tag + ") : le 3e indice d'EXEMPLE (inventé) s'affiche, palier « 3e indice », bouton 🌡️");
      await cliquer(p, '.gp-piste [data-aide="4"]'); await p.waitForTimeout(250); await cliquer(p, '.aide-conf [data-ac="oui"]'); await p.waitForTimeout(400);
      await p.evaluate(() => apPres()); await p.waitForTimeout(1500); r = await lire(p);
      const jg = await p.evaluate(() => { const j = document.querySelector(".gp-piste .gp-jauge"); return j ? { cache: j.classList.contains("cache"), txt: j.textContent } : null; });
      ok(r.jauge && jg && !jg.cache && /Froid|Tiède|Chaud|Brûlant/.test(jg.txt) && /jauge/.test(r.pal), "aperçu (" + tag + ") : la jauge chaud-froid MARCHE sur l'exemple (près de la cachette : « " + (jg && jg.txt) + " »), palier « jauge »"); }
    await p.evaluate(() => document.querySelector(".gp-piste .gp-enigme").classList.add("ouverte"));
    await capture(p, CAP + "/indices-5-apercu-" + tag + ".png");
    // trouvaille (on se met tout près, puis on touche l'objet d'exemple)
    await p.evaluate(() => apPres()); await p.waitForTimeout(1500);
    const tf = await p.evaluate(async () => { await trouverTresor(TRESOR_EL.t, document.querySelector(".gp-piste .gp-tresor")); await new Promise(r => setTimeout(r, 300)); return document.querySelector("#toast").textContent; });
    const attendu = avecAide === 4 ? "jauge · 3e" : "2e indice · 2e";
    ok(tf.includes(attendu), "aperçu (" + tag + ") : trouvaille rangée selon l'aide (« … · " + attendu + " », derrière Pilote A sans aide" + (avecAide === 4 ? " et Pilote B au 2e indice" : ", devant Pilote B plus lent") + ") « " + tf.replace("✕", "").trim().slice(0, 60) + " »");
    await p.clock.runFor(2500); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll(".revel, .cb-rev, .cn-rev").forEach(x => x.remove()));
    await p.waitForTimeout(600);
    const res = await p.evaluate(() => (document.querySelector(".gp-piste .gp-enigme.trouvee") || {}).textContent || "");
    ok(new RegExp("Trouvé en \\d+ min \\d\\d s · " + (avecAide === 4 ? "jauge · 🥉 3e" : "2e indice · 🥈 2e")).test(res), "aperçu (" + tag + ") : l'encadré trouvé affiche le rang « " + res.slice(0, 50) + " »");
    await p.evaluate(() => document.querySelector(".gp-piste .gp-enigme").classList.add("ouverte"));
    await capture(p, CAP + "/indices-6-apercu-trouve-" + tag + ".png");
    ok(!req.some(x => /^tresor(Depart|Arret|Trouve|Aide)$/.test(x.action)), "aperçu (" + tag + ") : rien n'est envoyé au serveur");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "aperçu (" + tag + ") : rien ne déborde à 390 px");
    ok(!err.length, "aperçu (" + tag + ") : 0 erreur JS " + JSON.stringify(err.slice(0, 3)));
    await ctx.close(); }

  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
