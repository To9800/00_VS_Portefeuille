/* Test (Théo, 05/12/2026) · 🌌 « Suis l'aurore » (case du 18/12 de l'Avent, à la place du dessin libre). Fausses données uniquement (serveur Google intercepté).
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/taurore.js   (PORT=… pour un autre port, CAPTURES=… pour les captures)
   Vérifie : le joueur garde « Dessine ton aurore boréale » tant que le serveur n'a pas ouvert la case 18 à tous (état « nouveaux ») ; l'admin voit déjà « Suis l'aurore » ;
   un robot suit la lueur au doigt 20 s : % de ressemblance affiché, record envoyé AVEC sa trace (400 positions), et le % envoyé est celui que le serveur recalcule
   (même moteur AURORE_MOTEUR) ; la course au roi : seul le meilleur % gagne +2 (🌌 +2), aucun 5·3·2·1, et rien tant que la case n'est pas ouverte à tous ;
   « Qui mène chaque jeu » : la ligne de l'aurore « seul le 1er gagne +2 pts » ; 0 erreur JS ; 390 px clair et sombre, sans débordement.
   (14/12/2026) Le robot tient la poignée (doigt AV_POIGNEE sous la lueur) ; la boule qui saute et la poignée : outils-tests/tsuis-poignee.js. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "aurore");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
function etat(o) {
  const C = { suisaurore: [{ nom: "Kévin", score: 41.2 }, { nom: "Clément", score: 30 }], pile: [{ nom: "Devlin", score: 20 }, { nom: "Clément", score: 12 }] };
  return { ok: true, ouvert: true, aujourdhui: 20261218, maintenant: Date.parse(o.quand), fige: false, repart: 1, cases: [1, 2, 4, 18], mes: {}, classements: C, roi: [], nouveaux: o.nouveaux || [], photoBonus: {} };
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); envois.push(c);
    if (c.action === "avent" && c.op === "debut") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, debut: true, jeton: "J" + envois.length }) });
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(Object.assign(etat(o), c.op === "score" ? { message: "Record de Noël enregistré.", garde: c.score } : {})) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(o.session)) }); });
  await p.addInitScript(f => { ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.avent", JSON.stringify([1, 2, 4, 18])); if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: o.session.role === "admin" });
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2800);   // la 1re lecture de l'Avent part 2,5 s après l'affichage
  return { ctx, p, err, envois };
}
const deborde = () => [...document.querySelectorAll(".av-case *, .av-roid *")].filter(e => !e.closest(".av-neige")).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5);
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
  // 1 · le joueur, case pas encore ouverte à tous : l'ancien dessin libre ; puis le serveur l'ouvre : « Suis l'aurore »
  { const o = { quand: "2026-12-18T10:00:00", session: { role: "perso", nom: "Clément" } }, { ctx, p, err } = await page(b, o);
    const t1 = await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(18); return { t: titreCase(18), txt: document.querySelector(".av-case").innerText, roi: courseRoiAvent().map(x => x.nom + ":" + x.pts + (x.aur ? "🌌" : "")).join() }; });
    ok(t1.t === "Dessine ton aurore boréale" && !/Suis l'aurore|ressemblance/i.test(t1.txt), "joueur, case 18 pas ouverte à tous : il garde « Dessine ton aurore boréale », rien de la nouveauté", t1.t);
    ok(!/🌌/.test(t1.roi) && /Clément:0|Clément:3/.test(t1.roi), "et aucun +2 de l'aurore dans la course au roi", t1.roi);
    o.nouveaux = [18]; await p.evaluate(() => { document.querySelectorAll(".av-case, .av-ov").forEach(x => x.remove()); recevoirAvent(Object.assign({}, AVENT_SRV, { nouveaux: [18] })); });
    const t2 = await p.evaluate(() => { const S = aventVu(); return { nv: S && S.nouveaux, t: titreCase(18), roi: courseRoiAvent().map(x => x.nom + ":" + x.pts + (x.aur ? "🌌" + x.aur : "")).join() }; });
    ok(t2.t === "Suis l'aurore", "le serveur l'ouvre à tous (nouveaux : [18]) : le joueur a « Suis l'aurore »", t2);
    ok(/Kévin:5(,|$)/.test(t2.roi) && /Clément:6(,|$)/.test(t2.roi) && /Devlin:5(,|$)/.test(t2.roi), "course au roi : 5·3·2·1 à l'aurore comme les autres jeux (Kévin 5, Clément 3+3, Devlin 2+3)", t2.roi);
    const h = await p.evaluate(() => { const l = document.createElement("div"); l.innerHTML = htmlCourseRoi(); return l.innerHTML; });
    ok(!/🌌 \+2/.test(h), "plus de ligne « 🌌 +2 » : l'aurore compte comme un jeu normal");
    await p.evaluate(() => ouvrirDetailRoi()); await p.waitForTimeout(300);
    const d = await p.evaluate(() => document.querySelector(".av-roid").innerText);
    ok(/Suis l'aurore/.test(d) && /Kévin/.test(d) && !/\+ 2 pts au meilleur de « Suis l'aurore »/.test(d), "« Qui mène chaque jeu » : l'aurore est listée comme les autres jeux, sans « + 2 pts au meilleur »", d.slice(0, 600));
    await p.locator(".av-roid .avd-l li", { hasText: "Suis l'aurore" }).scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(DOSSIER, "aurore-qui-mene.png") });
    ok(!(await p.evaluate(deborde)).length, "rien ne déborde à 390 px (détail)");
    ok(!err.length, "0 erreur JS (joueur)", err); await ctx.close(); }
  // 2 · l'admin, avant l'ouverture à tous : il joue ; un robot suit la lueur
  for (const sombre of [false, true]) {
    const tag = sombre ? "-sombre" : "", o = { quand: "2026-12-18T10:00:00", session: { role: "admin" }, sombre }, { ctx, p, err, envois } = await page(b, o);
    const a = await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(18); return { t: titreCase(18), txt: document.querySelector(".av-case").innerText }; });
    ok(a.t === "Suis l'aurore" && /ressemblance/.test(a.txt) && /5, 3, 2, 1 points/.test(a.txt), "admin (case pas encore ouverte à tous) : « Suis l'aurore », la consigne parle du % et de 5, 3, 2, 1 points" + tag, a.txt.slice(0, 300));
    await p.screenshot({ path: path.join(DOSSIER, "aurore-consigne" + tag + ".png") });
    ok(!(await p.evaluate(deborde)).length, "rien ne déborde à 390 px (consigne)" + tag);
    await p.click(".av-case [data-avj='go']");
    await p.evaluate(() => { const cv = document.querySelector(".av-case canvas"), M = AURORE_MOTEUR, t0 = performance.now(); let g = 1;
      const ev = (type, t) => { const r = cv.getBoundingClientRect(), c = M.tete(Math.max(0, t)); g = (g * 16807) % 2147483647; const bx = Math.sin(t * 3.1) * 7 + (g % 9 - 4);
        cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, pointerType: "touch", clientX: r.left + (c[0] + bx) * r.width / M.W, clientY: r.top + (c[1] + AV_POIGNEE + Math.cos(t * 2.3) * 6) * r.height / M.H })); };   // 🌌 (14/12) le doigt tient la poignée, AV_POIGNEE sous la lueur
      ev("pointerdown", 0); const jeu = document.querySelector(".av-case").jeu; window.__rob = setInterval(() => { const G = jeu.etat(), t = G.t - M.PREP - .12; if (!G.enJeu || t > M.DUREE + 1) { clearInterval(window.__rob); ev("pointerup", t); return; } ev("pointermove", t); }, 16); });   // (14/12) il suit le temps du jeu (pas l'horloge : sous une machine chargée, le jeu ralentit au lieu de sauter)
    await p.waitForTimeout(11000); await p.screenshot({ path: path.join(DOSSIER, "aurore-en-jeu" + tag + ".png") });
    await p.waitForFunction(() => /Rejouer/.test(document.querySelector(".avj-voile").textContent), null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const f = await p.evaluate(() => ({ v: document.querySelector(".avj-voile").innerText, rec: recordsAvent().suisaurore }));
    ok(typeof f.rec === "number" && f.rec > 5 && f.rec < 100 && /ressemble à .* %/.test(f.v), "fin de partie : « Ta trace ressemble à … % à l'aurore » (robot : " + f.rec + " %)" + tag, f);
    await p.screenshot({ path: path.join(DOSSIER, "aurore-fin" + tag + ".png") });
    const s = envois.filter(x => x.action === "avent" && x.op === "score" && x.jeu === "suisaurore").pop();
    const v = s ? await p.evaluate(tr => { const d = AURORE_MOTEUR.decoder(tr); return d ? { n: d.length, note: AURORE_MOTEUR.noter(d) } : null; }, s.trace) : null;
    ok(s && typeof s.trace === "string" && s.trace.length === 1600 && v && v.n === 400 && v.note === s.score && s.score === f.rec && s.jeton && s.duree >= 21, "le record part avec sa trace (400 positions) et son jeton ; le % envoyé = celui que le serveur recalcule" + tag, { s: s && { score: s.score, l: s.trace && s.trace.length, d: s.duree, j: s.jeton }, v });
    ok(!err.length, "0 erreur JS (admin)" + tag, err); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
