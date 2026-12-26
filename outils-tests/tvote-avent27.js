/* Test (Théo, 09/12/2026) · 🌀 LE VOTE DE L'AVENT 2027 « Le jeu des Failles préféré » (js/32-vote-avent27.js, serveur versus/VoteAvent27.js), fausses données (serveur Google intercepté).
   0. la liste de l'appli = les 18 jeux des Failles (FA_JEUX_CASES, pluie comprise ; ni événement ni case 24), mêmes noms et icônes que FA_DEFS, et chaque image img/failles/<id>.webp existe.
   A. aperçu admin (aujourd'hui) : tuile Réglages › Admin › Aperçus → intro → 17 duels → le préféré → « Terminer » → merci ; résultats inventés ; RIEN n'est envoyé ; clair et sombre.
   B. verrou fermé (comme livré) : un joueur le 26/12/2027 ne voit rien et n'appelle pas le serveur. Verrou ouvert : un joueur le 24/12/2027 ne voit rien non plus.
   C. 🎮 COMME UN VRAI JOUEUR (Théo, 09/12) : Kévin (rôle « perso »), verrou VA27_JOUEURS mis à true dans le test (le fichier servi est réécrit), le 26/12/2027,
      au téléphone (390 px, doigt, clair et sombre) ET sur ordinateur (1366 × 768, souris) : bandeau + pastille → 17 duels (les deux images visibles sans défiler) → envoi (17 duels valides)
      → « ✅ Tu as voté », plus de pastille ; revote → 2e envoi.
   F. 🏁 le 27/12/2027, les 5 ont voté : le dernier voit « Tu étais le dernier » ; les autres : l'annonce des résultats une fois, plus de revote.
   E. le 1/1/2028 (joueur, verrous des Awards et du vote ouverts) : dans la file du 1er, 🏆 les Awards d'abord, puis 🌀 le vote de l'Avent (jamais deux fenêtres en même temps) ;
      podium 🥇🥈🥉 + % ; bandeau des résultats ; 📊 Stats ; recharger : pas de 2e annonce ; aucun nom de votant ni montant.
   Partout : rien ne déborde, 0 erreur JS. Captures dans CAPTURES.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tvote-avent27.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "vote-avent27");
fs.mkdirSync(OUT, { recursive: true });
const RACINE = path.join(__dirname, ".."), NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const JEUX = ["toile", "portails", "sbire", "mondes", "lessive", "detail", "compte", "reacteurs", "surf", "fragments", "poing", "dechiree", "etoiles", "gemme", "sequence", "recoud", "suisfaille", "pluie"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 170, genere: "2027-12-20T10:00:00", majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202710, 990, 0.01), ligne(202711, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202710, 0.01], [202711, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const aaaammjj = q => { const d = new Date(q); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const RES = { participants: 5, jeux: [{ j: "surf", pct: 89, champ: 3 }, { j: "pluie", pct: 81, champ: 1 }, { j: "portails", pct: 72, champ: 1 }].concat(JEUX.filter(j => !/^(surf|pluie|portails)$/.test(j)).map((j, i) => ({ j, pct: 66 - i * 4, champ: 0 }))) };
const RES_AW = { participants: 5, a: { n: 5, l: [{ c: "monza", pts: 37, champ: 3 }, { c: "spa", pts: 31, champ: 1 }, { c: "miami", pts: 25, champ: 0 }], k: {} }, b: { n: 5, l: [{ c: "suzuka", pts: 37, champ: 2 }, { c: "abudhabi", pts: 31, champ: 2 }, { c: "spa", pts: 25, champ: 0 }], k: {} }, jeux: [], titres: [] };
let FAIT5 = false;   // le prochain vote ajuste son top 5 à la main
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const valide = l => { if (!Array.isArray(l) || l.length !== 17) return false; let t = l.slice(0, 9).flatMap(d => [d[0], d[1]]); if (new Set(t).size !== 18) return false;
  t = t.concat(JEUX.filter(j => !t.includes(j))); let k = 0, s = [], i = 0;   // le tournoi rejoué comme au serveur
  for (;;) { if (i + 1 < t.length) { const d = l[k++]; if (!d || d[0] !== t[i] || d[1] !== t[i + 1] || (d[2] !== d[0] && d[2] !== d[1])) return false; s.push(d[2]); i += 2; continue; }
    if (i < t.length) s.push(t[i]); if (s.length === 1) break; t = s; s = []; i = 0; } return k === 17; };

async function ouvrir(b, quand, session, o) {
  o = o || {};
  const ctx = await b.newContext(o.pc ? { viewport: { width: 1366, height: 768 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" } : { viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], va = [], S = o.serveur || {};
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  // 09/12 : VA27_JOUEURS est ouvert (validé par Théo) ; le test force chaque état : verrous → ouverts, sinon le vote de l'Avent refermé (pour vérifier le verrou)
  const VERR = o.verrous ? [["32-vote-avent27", /let VA27_JOUEURS = (true|false);/, "let VA27_JOUEURS = true;"], ["22-awards", /(?:const|let) AW_JOUEURS = (true|false);/, "let AW_JOUEURS = true;"]] : [["32-vote-avent27", /let VA27_JOUEURS = (true|false);/, "let VA27_JOUEURS = false;"]];
  for (const [f, a, z] of VERR)
    await p.route(new RegExp("/js/" + f + "\\.js"), async r => { const t = await (await r.fetch()).text(); if (!a.test(t)) throw new Error("verrou introuvable : " + f); r.fulfill({ contentType: "application/javascript", body: t.replace(a, z) }); });
  await p.clock.setFixedTime(new Date(quand));
  const a = aaaammjj(quand), admin = session.role === "admin";
  const etat = () => ({ ok: true, visible: true, ouvre: 20271225, ferme: 20271231, ouvert: a >= 20271225 && a <= 20271231 && !S.complet, participants: S.complet ? 5 : 2, manquent: S.complet ? [] : ["Devlin", "Nicolas", "Clément"], joueurs: 5, complet: !!S.complet,
    monVote: S.mon ? { d: S.mon } : null, res: a >= 20280101 || S.complet ? RES : undefined });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "voteAvent") { va.push(c); const vis = admin || (o.verrous && a >= 20271225);   // = VoteAvent27.js (verrou VS_VA27_JOUEURS : o.verrous)
      if (c.op === "voter") { if (!vis) return rep({ ok: false, erreur: "tot", message: "Le vote de l'Avent n'est pas encore ouvert." });
        if (S.complet) return rep({ ok: false, erreur: "tard", message: "Tout le monde a voté : le vote de l'Avent est clos, les résultats sont arrivés." });
        S.mon = c.d; if (S.dernier) S.complet = true;
        return rep({ ok: true, message: S.complet ? "Merci ! Tout le monde a voté : les résultats sont arrivés 🌀" : "Merci ! Ton vote est enregistré 🌀 (secret ; résultats le 1er janvier).", voteAvent: etat() }); }
      return rep(vis ? etat() : { ok: true, visible: false }); }
    if (c.action === "awards") return rep(o.verrous || admin ? { ok: true, visible: true, ouvre: 20271210, ferme: 20271231, ouvert: a <= 20271231, participants: 5, nbJoueurs: 5, complet: false, monVote: { a: null, b: null, j: null, m: "" }, res: a >= 20280101 ? RES_AW : undefined } : { ok: true, visible: false });
    rep(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : /^(semaine|tickets|mj|jeux|avent|failles|faillesEvts|photo|enquete|orientation|voteNoel|coffre)$/.test(c.action) ? { ok: true, ouvert: false } : donnees(session)); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026", "versus.aventVies", "versus.lutinVu", "versus.awAnnonce.2027"].forEach(k => localStorage.setItem(k, "1"));
    (a.vus || []).forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", a.onglet || "jouer");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; }, { admin: !!o.admin, onglet: o.onglet, vus: o.vus });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  if (!o.garder) { await nettoyer(p); await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2500); await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(800); }
  return { ctx, p, err, va, S };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov, .regles:not(.va-ov):not(.aw-ov)").forEach(x => x.remove()));
const deborde = p => p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".va-ov *, .va-zone *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).slice(0, 4).map(e => e.className || e.tagName); });
const etape = p => p.evaluate(() => VAV && VAV.etape);
const bandeau = p => p.evaluate(() => { const z = document.querySelector("#v-trophees > .va-zone"), bd = z && z.querySelector(".va-band");
  return { band: !!bd && bd.getClientRects().length > 0, txt: bd ? bd.innerText.replace(/\s+/g, " ") : "", fait: !!bd && bd.classList.contains("fait"), pas: jxAFaire(), autres: ["aventCaseAttend", "jxSemaineAFaire", "mjAFaire", "vnAFaire", "awAFaire", "fpeAFaire", "oaAFaire"].filter(n => { try { return window[n](); } catch (e) { return false; } }), aFaire: vaAFaire() }; });   // autres : ce qui attend encore le joueur ce jour-là (Awards jusqu'au 31/12, orientation du mois…)
/** le 🔁 repêchage jusqu'au bout */
async function rep(p) { for (let i = 0; i < 12 && await etape(p) === "rep"; i++) { await nettoyer(p); await p.click(".va-ov .vn-c >> nth=0"); await p.waitForTimeout(320); } }
const top5 = p => p.evaluate(() => ({ noms: [...document.querySelectorAll(".t5-l li:not(.vide) [data-t5=non]")].map(x => x.dataset.t5C), vides: document.querySelectorAll(".t5-l .vide").length, reste: document.querySelectorAll(".t5-g .t5-c").length, ok: !document.querySelector('[data-va="top5ok"]').disabled }));
async function duels(p, n, autre) { for (let i = 0; i < n; i++) { await nettoyer(p); await p.click(".va-ov .vn-c >> nth=" + (autre && i % 2 ? 1 : 0)); await p.waitForTimeout(320); } }

(async () => {
  // 0 · la liste, les noms, les images
  { const src = fs.readFileSync(path.join(RACINE, "js", "29-failles.js"), "utf8") + fs.readFileSync(path.join(RACINE, "js", "45-failles-preferes.js"), "utf8"), CASES = new Function(src.match(/const FA_JEUX_CASES = [^;]*;/)[0] + " return FA_JEUX_CASES;")();
    const tri = Object.keys(CASES).sort((x, y) => CASES[x] - CASES[y]);
    ok(JSON.stringify(tri) === JSON.stringify(JEUX) && CASES.pluie === 23 && !Object.values(CASES).some(n => [4, 8, 12, 16, 20, 24].includes(n)), "les 18 jeux des Failles (FA_JEUX_CASES), pluie comprise, ni événement ni case 24", tri);
    const L = require("vm").runInNewContext("(" + /const VA_JEUX_L = (\[[\s\S]*?\]\]);/.exec(fs.readFileSync(path.join(RACINE, "js", "32-vote-avent27.js"), "utf8"))[1] + ")");
    const defs = id => { const m = new RegExp("\\n  " + id + ': \\{[^\\n]*?nom: "([^"]+)", ico: "([^"]+)"').exec(src); if (m) return [m[2], m[1]]; const k = { detail: "FA_DETAIL", dechiree: "FA_DECHIREE", etoiles: "FA_ETOILES", recoud: "FA_RECOUD" }[id], n = k && new RegExp("const " + k + ' = \\{[^\\n]*?nom: "([^"]+)", ico: "([^"]+)"').exec(fs.readFileSync(path.join(RACINE, "js", "45-failles-preferes.js"), "utf8")); return n ? [n[2], n[1]] : null; };
    const diff = L.filter(([id, ico, nom, n]) => { const d = defs(id); return !d || d[0] !== ico || d[1] !== nom || CASES[id] !== n; }).map(x => x[0]);
    ok(L.length === 18 && JSON.stringify(L.map(x => x[0])) === JSON.stringify(JEUX) && !diff.length, "VA_JEUX_L (js/32-vote-avent27.js) = mêmes ids, cases, noms et icônes que FA_DEFS", diff);
    const manque = JEUX.filter(j => !fs.existsSync(path.join(RACINE, "img", "failles", j + ".webp")) || fs.statSync(path.join(RACINE, "img", "failles", j + ".webp")).size < 800);
    ok(!manque.length, "les 18 images img/failles/<id>.webp existent", manque);
    const pub = fs.readFileSync(path.join(RACINE, "js", "32-vote-avent27.js"), "utf8");
    ok(!new RegExp(["mar", "vel|sec", "ret wars"].join(""), "i").test(pub), "univers original (js/32-vote-avent27.js) : aucun nom de licence"); }
  const b = await chromium.launch();
  // A · aperçu admin
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, va } = await ouvrir(b, "2026-12-09T10:00:00", { role: "admin" }, { admin: true, sombre });
    await p.evaluate(() => { document.querySelector("#reglages").hidden = false; if (typeof rendreAdmin === "function") rendreAdmin(); }); await p.waitForTimeout(300);
    const tuile = await p.evaluate(() => { const t = document.querySelector('[data-bava="1"]'); return t ? t.textContent : null; });
    if (tuile) await p.evaluate(() => document.querySelector('[data-bava="1"]').click()); else await p.evaluate(() => ouvrirVoteAvent({ apercu: true }));
    if (!sombre) ok(!!tuile && /jeu des Failles préféré/.test(tuile) && /25 au 31 décembre 2027/.test(tuile), "Réglages › Aperçus : la tuile « 🌀 Le jeu des Failles préféré »", tuile);
    await p.waitForTimeout(400);
    const intro = await p.evaluate(() => document.querySelector(".va-ov").innerText);
    ok(/Quel jeu des Failles as-tu préféré/i.test(intro) && /18 jeux, 17 duels/.test(intro) && !/Anonyme|secret/i.test(intro) && /Après le résultat \(pas avant\), chacun pourra voir ton top 5/.test(intro) && /top 5, si tu veux/i.test(intro) && /rien n'est envoyé/.test(intro) && !/Noël/.test(intro), "intro : 18 jeux, 17 duels, top 5 facultatif et visible après le résultat, aperçu : rien n'est envoyé" + tag, intro.slice(0, 300));
    ok(!(await deborde(p)).length, "intro : rien ne déborde" + tag, await deborde(p));
    await p.screenshot({ path: OUT + "/A1-apercu-intro" + suf + ".png" });
    await p.click('[data-va="go"]'); await p.waitForTimeout(300);
    const d1 = await p.evaluate(() => Promise.all([...document.querySelectorAll(".va-ov .vn-c img")].map(i => i.decode().then(() => i.naturalWidth, () => 0))).then(w => ({ w, t: document.querySelector(".va-ov .aw-duel-t").innerText,
      bas: Math.max(...[...document.querySelectorAll(".va-ov .vn-c")].map(x => x.getBoundingClientRect().bottom)) })));
    ok(d1.w.length === 2 && d1.w.every(x => x >= 300) && /duel 1 \/ 17/.test(d1.t) && d1.bas <= 844, "duel : deux images qui s'affichent, « duel 1 / 17 », les deux visibles sans défiler" + tag, d1);
    await p.evaluate(() => { const c = document.querySelectorAll(".va-ov .vn-c"); c[0].click(); c[1].click(); }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => VAV.T.duels.length === 1), "double toucher rapide : un seul choix" + tag);
    await duels(p, 2); await p.click('[data-va="annuler"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => VAV.T.duels.length === 2), "« Revenir au duel d'avant » : un duel en moins" + tag);
    await duels(p, 15, true);
    ok(await etape(p) === "rep" && /Repêchage/i.test(await p.evaluate(() => document.querySelector(".va-ov").innerText)) && !(await deborde(p)).length, "après la finale : 🔁 le repêchage, rien ne déborde" + tag);
    { const bas = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".va-ov .vn-c")].map(x => x.getBoundingClientRect().bottom))); ok(bas <= 844, "repêchage : les deux jeux visibles en entier sans défiler" + tag, bas); }
    await p.screenshot({ path: OUT + "/A2a-repechage" + suf + ".png" }); await rep(p);
    const ch = await p.evaluate(() => ({ e: VAV.etape, n: VAV.T.duels.length, vus: new Set(VAV.T.duels.flatMap(d => [d[0], d[1]])).size, t: document.querySelector(".va-ov").innerText }));
    ok(ch.e === "fin" && ch.n === 17 && ch.vus === 18 && /Ton jeu des Failles préféré/.test(ch.t) && /🥈/.test(ch.t) && /🥉/.test(ch.t) && /5e/.test(ch.t) && /Ajuster mon top 5 \(facultatif\)/.test(ch.t), "17 duels, les 18 jeux vus → « 👑 Ton jeu des Failles préféré », les places 2 à 5 et « ✏️ Ajuster mon top 5 (facultatif) »" + tag, ch);
    await p.screenshot({ path: OUT + "/A2-apercu-prefere" + suf + ".png" });
    { await nettoyer(p); const auto = await p.evaluate(() => awTop5(VAV.T)); await p.click('.va-ov [data-va="top5"]'); await p.waitForTimeout(250);
      const a = await top5(p); ok(a.noms.join() === auto.join() && a.reste === 13 && a.ok && !(await deborde(p)).length, "✏️ top 5 : prérempli par les duels, les 13 autres jeux en dessous, rien ne déborde" + tag, a);
      await p.screenshot({ path: OUT + "/A2b-top5" + suf + ".png" });
      const petit = await p.evaluate(() => [...document.querySelectorAll(".t5-b, .t5-c")].filter(x => { const r = x.getBoundingClientRect(); return r.width < 40 || r.height < 40; }).length); ok(!petit, "✏️ top 5 : boutons assez grands pour le doigt" + tag, petit);
      await p.click('[data-t5="haut"][data-t5-c="' + auto[1] + '"]'); await p.click('[data-t5="non"][data-t5-c="' + auto[4] + '"]'); const m = await top5(p);
      ok(m.noms.join() === [auto[1], auto[0], auto[2], auto[3]].join() && m.vides === 1 && !m.ok, "✏️ monter, enlever : l'ordre suit ; « Valider » attend le 5e" + tag, m);
      const neuf = await p.evaluate(() => document.querySelectorAll(".t5-g .t5-c")[7].dataset.t5C); await p.click('.t5-g [data-t5-c="' + neuf + '"]'); await p.click('[data-va="top5ok"]'); await p.waitForTimeout(250);
      const t = await p.evaluate(() => ({ e: VAV.etape, t: VAV.T.t, fig: document.querySelector(".va-ov .vn-gagne, .va-ov figcaption, .va-ov .aw-champ").innerText, x: document.querySelector(".va-ov").innerText, n: vaNom(VAV.T.t[0]) }));
      ok(t.e === "fin" && t.t.join() === [auto[1], auto[0], auto[2], auto[3], neuf].join() && t.x.toLowerCase().indexOf(t.n.toLowerCase()) >= 0 && /Changer encore mon top 5/.test(t.x), "✏️ validé : le n°1 choisi à la main devient le préféré affiché" + tag, t);
      await nettoyer(p); await p.click('.va-ov [data-va="top5"]'); await p.click('[data-va="top5non"]'); await p.waitForTimeout(200);
      ok(await p.evaluate(a => VAV.etape === "fin" && !VAV.T.t && awTop5(VAV.T).join() === a, auto.join()), "✏️ « Garder l'ordre de mes duels » : retour aux duels" + tag); }
    await p.click('[data-va="envoyer"]'); await p.waitForTimeout(300);
    ok(await etape(p) === "merci" && /rien n'a été envoyé/.test(await p.evaluate(() => document.querySelector(".va-ov").innerText)), "« Terminer » : fin de l'aperçu, rien envoyé" + tag);
    await nettoyer(p); await p.click('.va-ov [data-va="res"]'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ t: document.querySelector(".va-ov").innerText, img: document.querySelectorAll(".va-pod img").length, ch: document.querySelectorAll(".va-ov .vt-chacun .vt-nom").length, v: document.querySelectorAll(".va-ov .vt-son:not([hidden]) .vt-v li").length }));
    ok(r.ch === 5 && r.v === 5, "🗳️ « Le vote de chacun » (inventé) : 5 noms, un top 5" + tag, r);
    await nettoyer(p); await p.evaluate(() => document.querySelector(".va-ov .vt-chacun").scrollIntoView({ block: "start" })); await p.click(".va-ov .vt-nom >> nth=1"); await p.waitForTimeout(300); ok(await p.evaluate(() => { const s = [...document.querySelectorAll(".va-ov .vt-son:not([hidden])")]; return s.length === 1 && s[0] === document.querySelectorAll(".va-ov .vt-son")[1]; }), "🗳️ toucher un autre nom : son vote" + tag); await p.screenshot({ path: OUT + "/A4-chacun" + suf + ".png" });
    ok(/inventés/.test(r.t) && /🥇/.test(r.t) && /% de duels gagnés/.test(r.t) && r.img === 3 && /Tout le classement/.test(r.t) && !/€/.test(r.t), "résultats inventés : podium 🥇🥈🥉 avec images, classement en %" + tag, r.t.slice(0, 200));
    ok(!(await deborde(p)).length, "résultats : rien ne déborde" + tag, await deborde(p));
    await p.screenshot({ path: OUT + "/A3-apercu-resultats" + suf + ".png" });
    ok(!va.length, "aperçu : aucun appel « voteAvent » au serveur" + tag, va.map(x => x.op));
    ok(!err.length, "aperçu : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  // B · verrou fermé (comme livré), puis verrou ouvert avant le 25
  { const { ctx, p, err, va } = await ouvrir(b, "2027-12-26T10:00:00", { role: "perso", nom: "Kévin" });
    const s = await p.evaluate(() => ({ verrou: VA27_JOUEURS, zone: !!document.querySelector(".va-zone"), pas: vaAFaire(), stats: htmlVoteAventStats() + htmlVoteAventStats(true) }));
    ok(s.verrou === false && !s.zone && !s.pas && !s.stats && !va.length, "verrou fermé (VA27_JOUEURS = false), joueur le 26/12/2027 : rien (ni bandeau, ni pastille, ni appel au serveur)", Object.assign(s, { appels: va.length }));
    ok(!err.length, "verrou fermé : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const { ctx, p, err, va } = await ouvrir(b, "2027-12-24T22:00:00", { role: "perso", nom: "Kévin" }, { verrous: true });
    const s = await p.evaluate(() => ({ verrou: VA27_JOUEURS, zone: !!document.querySelector(".va-zone"), pas: vaAFaire(), ov: !!document.querySelector(".va-ov") }));
    ok(s.verrou === true && !s.zone && !s.pas && !s.ov && !va.length, "verrou ouvert, joueur le 24/12/2027 : rien avant le 25", Object.assign(s, { appels: va.length }));
    ok(!err.length, "24/12/2027 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C · 🎮 comme un vrai joueur : téléphone clair, téléphone sombre, ordinateur
  for (const [pc, sombre] of [[false, false], [false, true], [true, false]]) { const tag = pc ? " (ordinateur 1366 × 768, souris)" : sombre ? " (téléphone, sombre)" : " (téléphone, clair)", suf = pc ? "-pc" : sombre ? "-sombre" : "-clair", H = pc ? 768 : 844;
    const { ctx, p, err, va } = await ouvrir(b, "2027-12-26T18:00:00", { role: "perso", nom: "Kévin" }, { verrous: true, pc, sombre });
    const e0 = await bandeau(p);
    ok(await p.evaluate(() => !adminActif() && VA27_JOUEURS === true), "C : joueur (pas admin), verrou ouvert" + tag);
    ok(e0.band && /Vote pour ton jeu des Failles préféré/.test(e0.txt) && /17 duels/.test(e0.txt) && /jusqu'au 31\/12/.test(e0.txt) && !e0.fait && e0.pas && e0.aFaire, "26/12/2027 : bandeau « 🌀 Vote pour ton jeu des Failles préféré » + pastille 🎮" + tag, e0);
    ok(!(await deborde(p)).length, "bandeau : rien ne déborde" + tag, await deborde(p));
    await nettoyer(p); await p.evaluate(() => document.querySelector(".va-zone").scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + "/C1-bandeau" + suf + ".png" });
    await nettoyer(p); await p.click(".va-band"); await p.waitForTimeout(600);
    { const ti = await p.evaluate(() => document.querySelector(".va-ov").innerText);
      ok(await etape(p) === "intro" && /Quel jeu des Failles/i.test(ti) && /2 sur 5 ont voté/.test(ti) && /⏳ Pas encore voté : Devlin, Nicolas, Clément/.test(ti), "toucher le bandeau ouvre le vote : « 2 sur 5 ont voté » et « ⏳ Pas encore voté : … » (14/12, Théo)" + tag, ti.slice(0, 400)); }
    await nettoyer(p); await p.click('.va-ov [data-va="go"]'); await p.waitForTimeout(400);
    const d1 = await p.evaluate(H => Promise.all([...document.querySelectorAll(".va-ov .vn-c img")].map(i => i.decode().then(() => i.naturalWidth, () => 0))).then(w => ({ w,
      vus: [...document.querySelectorAll(".va-ov .vn-c")].every(x => { const r = x.getBoundingClientRect(); return r.top >= 0 && r.bottom <= H + 1 && r.width > 120; }) })), H);
    ok(d1.w.length === 2 && d1.w.every(x => x >= 300) && d1.vus, "un duel : les deux images s'affichent, les deux jeux visibles en entier sans défiler" + tag, d1);
    ok(!(await deborde(p)).length, "duel : rien ne déborde" + tag, await deborde(p));
    await p.screenshot({ path: OUT + "/C2-duel" + suf + ".png" });
    await duels(p, 17, true); await rep(p);
    ok(await etape(p) === "fin", "17 duels → le préféré" + tag);
    await nettoyer(p); await p.click('.va-ov [data-va="envoyer"]'); await p.waitForTimeout(900);
    const v1 = va.filter(x => x.op === "voter");
    ok(v1.length === 1 && v1[0].t === null && Array.isArray(v1[0].r) && valide(v1[0].d), "le vote part au serveur (vrai chemin « voteAvent » / « voter ») : 17 duels valides" + tag, v1[0] && v1[0].d.length);
    ok(await etape(p) === "merci" && /Tu as voté/.test(await p.evaluate(() => document.querySelector(".va-ov").innerText)), "« ✅ Tu as voté ! »" + tag);
    await p.evaluate(() => document.querySelector(".va-ov .rg-x").click()); await p.waitForTimeout(800);
    const e1 = await bandeau(p);
    ok(e1.band && e1.fait && /Tu as voté pour ton jeu des Failles préféré/.test(e1.txt) && !e1.aFaire && (!e1.pas || e1.autres.length > 0), "après le vote : « ✅ Tu as voté », plus de pastille du vote (reste à faire ailleurs : " + (e1.autres.join(", ") || "rien") + ")" + tag, e1);
    await nettoyer(p); await p.evaluate(() => document.querySelector(".va-zone").scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + "/C3-tu-as-vote" + suf + ".png" });
    if (!pc && !sombre) { FAIT5 = true; await nettoyer(p); await p.click(".va-band"); await p.waitForTimeout(500); await nettoyer(p); await p.click('.va-ov [data-va="go"]'); await p.waitForTimeout(300); await duels(p, 17); await rep(p); await nettoyer(p); if (FAIT5) { await p.click('.va-ov [data-va="top5"]'); await p.click('.t5-l li:nth-child(3) [data-t5="haut"]'); await p.click('[data-va="top5ok"]'); await p.waitForTimeout(200); await nettoyer(p); } FAIT5 = false; await p.click('.va-ov [data-va="envoyer"]'); await p.waitForTimeout(800);
      const v2 = va.filter(x => x.op === "voter"); ok(v2.length === 2 && valide(v2[1].d) && Array.isArray(v2[1].t) && v2[1].t.length === 5, "revote : un 2e envoi, avec un top 5 à la main (le dernier compte)", v2.length); }
    ok(!err.length, "vrai joueur : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  // F · 🏁 tout le monde a voté le 27/12/2027
  { const { ctx, p, err, S } = await ouvrir(b, "2027-12-27T20:00:00", { role: "perso", nom: "Kévin" }, { verrous: true, serveur: { dernier: true } });
    await nettoyer(p); await p.click(".va-band"); await p.waitForTimeout(500); await nettoyer(p); await p.click('.va-ov [data-va="go"]'); await p.waitForTimeout(300); await duels(p, 17); await rep(p); await nettoyer(p); if (FAIT5) { await p.click('.va-ov [data-va="top5"]'); await p.click('.t5-l li:nth-child(3) [data-t5="haut"]'); await p.click('[data-va="top5ok"]'); await p.waitForTimeout(200); await nettoyer(p); } FAIT5 = false; await p.click('.va-ov [data-va="envoyer"]'); await p.waitForTimeout(900);
    const m = await p.evaluate(() => document.querySelector(".va-ov").innerText);
    ok(S.complet && /Tu étais le dernier/.test(m) && /les 5 pilotes ont voté/.test(m), "🏁 le dernier votant : « Tu étais le dernier : les 5 pilotes ont voté »", m.slice(0, 200));
    await nettoyer(p); await p.click('.va-ov [data-va="res"]'); await p.waitForTimeout(400);
    ok(/89 % de duels gagnés/.test(await p.evaluate(() => document.querySelector(".va-ov").innerText)), "🏁 il voit les résultats tout de suite");
    await p.evaluate(() => document.querySelector(".va-ov .rg-x").click()); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(2500);
    ok(!(await p.evaluate(() => document.querySelector(".va-ov"))), "🏁 le dernier votant : pas d'annonce en plus");
    ok(!err.length, "🏁 dernier votant : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const { ctx, p, err, va } = await ouvrir(b, "2027-12-28T10:00:00", { role: "perso", nom: "Clément" }, { verrous: true, serveur: { complet: true, mon: [["surf", "pluie", "surf"]] } });
    let vu = null; for (let i = 0; i < 25 && !vu; i++) { await nettoyer(p); await p.waitForTimeout(700); vu = await p.evaluate(() => { const o = document.querySelector(".va-ov"); return o ? { e: VAV.etape, t: o.innerText } : null; }); }
    ok(vu && vu.e === "res" && /Les résultats sont arrivés : les 5 pilotes ont voté/.test(vu.t) && !/Théo|Kévin|Devlin|Nicolas/.test(vu.t) && !/€/.test(vu.t), "🏁 28/12 : l'annonce des résultats s'ouvre une fois (sans nom de votant, sans montant)", vu && vu.t.slice(0, 160));
    await p.evaluate(() => document.querySelector(".va-ov .rg-x").click()); await p.waitForTimeout(300);
    await p.evaluate(() => ouvrirVoteAvent()); await p.waitForTimeout(400); await p.evaluate(() => { VAV.etape = "intro"; vaRendre(document.querySelector(".va-ov")); });
    ok(await p.evaluate(() => !document.querySelector('.va-ov [data-va="go"]') && /Le vote est clos/.test(document.querySelector(".va-ov").innerText)), "🏁 plus de revote");
    await p.evaluate(() => document.querySelector(".va-ov .rg-x").click()); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(2500);
    ok(!(await p.evaluate(() => document.querySelector(".va-ov"))) && !va.some(x => x.op === "voter"), "🏁 pas de 2e annonce, aucun vote envoyé");
    ok(!err.length, "🏁 résultats : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // E · le 1/1/2028 : la file du 1er (🏆 Awards, puis 🌀 le vote de l'Avent), une fenêtre à la fois
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await ouvrir(b, "2028-01-01T10:00:00", { role: "perso", nom: "Kévin" }, { verrous: true, sombre, garder: true, serveur: { mon: [["surf", "pluie", "surf"]] } });
    await p.evaluate(() => { window.__ordre = []; window.__deux = 0; new MutationObserver(() => { const a = !!document.querySelector(".aw-ov"), v = !!document.querySelector(".va-ov");
      if (a && v) window.__deux++; const d = a ? "aw" : v ? "va" : ""; if (d && window.__ordre[window.__ordre.length - 1] !== d) window.__ordre.push(d); }).observe(document.body, { childList: true }); });
    await p.evaluate(() => { try { allerA("trophees"); rendreTrophees(); } catch (e) { } });
    let capt = false;
    for (let i = 0; i < 70; i++) { await p.waitForTimeout(600);
      const s = await p.evaluate(() => ({ aw: !!document.querySelector(".aw-ov"), va: !!document.querySelector(".va-ov"), autre: [...document.querySelectorAll(".regles:not(.aw-ov):not(.va-ov), .revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .f1-ov, .av-ov")].length }));
      if (s.va) { if (!capt) { capt = true; await p.waitForTimeout(500); const t = await p.evaluate(() => document.querySelector(".va-ov").innerText);
          ok(/Les résultats sont arrivés/.test(t) && /🥇/.test(t) && /89 % de duels gagnés/.test(t) && /Tout le classement/.test(t) && !/Théo|Clément|Devlin|Nicolas|€/.test(t), "1/1/2028 : l'annonce des résultats du vote de l'Avent (podium + %)" + tag, t.slice(0, 200));
          ok(!(await deborde(p)).length, "résultats : rien ne déborde" + tag, await deborde(p));
          await p.screenshot({ path: OUT + "/E1-resultats-1er-janvier" + suf + ".png" }); }
        await p.evaluate(() => document.querySelector(".va-ov .rg-x").click()); continue; }
      if (s.aw) { await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click()); continue; }
      if (s.autre) { await p.evaluate(() => document.querySelectorAll(".regles:not(.aw-ov):not(.va-ov), .revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .f1-ov, .av-ov").forEach(x => { const b = x.querySelector(".rg-x, .icon-btn, button"); if (x._fermer) x._fermer(); else x.remove(); })); continue; }
      if (capt && i > 20) break; }
    const o = await p.evaluate(() => ({ ordre: window.__ordre, deux: window.__deux, aw: localStorage.getItem("versus.awRes2027"), va: localStorage.getItem("versus.vaRes2027") }));
    ok(o.ordre.join() === "aw,va" && !o.deux && o.aw === "1" && o.va === "1", "file du 1er : 🏆 les Awards d'abord, puis 🌀 le vote de l'Avent, jamais deux fenêtres en même temps" + tag, o);
    if (!sombre) {
      const e = await bandeau(p); ok(e.band && /les résultats/.test(e.txt) && /🥇 🏄 Le surf des failles/.test(e.txt), "bandeau des résultats (🥇 le surf)", e);
      const st = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = htmlVoteAventStats() + "|" + htmlVoteAventStats(true); return d.innerText; });
      ok(/Le jeu des Failles préféré/.test(st) && /89 % de duels gagnés/.test(st) && /\|$/.test(st.trim()), "📊 Stats : en haut en janvier (pas en bas)", st.slice(0, 120));
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(6000);
      ok(!(await p.evaluate(() => document.querySelector(".va-ov"))), "recharger : pas de 2e annonce"); }
    ok(!err.length, "1/1/2028 : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
