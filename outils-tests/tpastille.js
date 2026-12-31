/* Test (v21.90, Théo 03/12/2026) · pastille de plaque au Classement général.
   Fausses données uniquement (serveur Google intercepté). Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpastille.js
   Vérifie : à côté du nom, le seul médaillon (sans cartouche) ; 🏷️ depuis le 15/12/2026 (Théo : « logo seul ») pour TOUTE plaque portée (N2 comprise),
   avec un anneau doré pour une plaque dorée (pq-or), rien pour une plaque argent ;
   ouverte à tous depuis le 03/12 (PASTILLE_ADMIN_SEUL = false) ; objet secret du millionnaire : rien ;
   toucher la pastille = la bulle avec la plaque entière, sans ouvrir la vitrine ; 390 px : aucun nom à la ligne, les pourcentages ne bougent pas ;
   0 erreur JS ; clair et sombre ; captures (CAPTURES=… pour le dossier). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "pastille");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
// v23.76 (deux plaques) : des plaques 🏁 Bourse. Théo : Le Doublé (N4) · Kévin : Fusée 2027 (N3) · Clément : Recrue 2026 (N2, argent) · Devlin : Drapeau 2027 (N3) · Nicolas : Remontada (N4)
const ECURIES = { "Théo": { equip: { plaque: "doublee" } }, "Kévin": { equip: { plaque: "fusee2027" } }, "Clément": { equip: { plaque: "recrue" } }, "Devlin": { equip: { plaque: "drapeau2027" } }, "Nicolas": { equip: { plaque: "comeback" } } };
const GAGNES = { "Théo": ["plaque.doublee"], "Kévin": ["plaque.fusee2027"], "Clément": ["plaque.recrue"], "Devlin": ["plaque.drapeau2027"], "Nicolas": ["plaque.comeback"] };
const donnees = session => ({ ok: true, version: 120, genere: "2027-05-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202612, 1000, 0.01), ligne(202701, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202612, 0.01], [202701, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ECURIES, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function page(b, sombre, role) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2027-02-10T10:00:00Z"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["ecurie", "tickets"].includes(c.action) ? { ok: true } : donnees({ role, nom: "Théo" })) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.gpVu.2027", "202701"); localStorage.setItem("versus.gpVu.2026", "202612"); });   // courses déjà regardées : le classement est visible
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.evaluate(() => new MutationObserver(() => document.querySelectorAll("body > .tuto, body > .regles").forEach(x => x.remove())).observe(document.body, { childList: true }));   // les annonces (nouvelles règles…) ne font pas partie du test
  await p.evaluate(G => { const vieux = debloques; debloques = nom => { const s = vieux(nom); (G[nom] || []).forEach(k => s.add(k)); return s; }; }, GAGNES);
  await classement(p);
  return { ctx, p, err };
}
const fenetres = p => p.evaluate(() => document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()));   // les fenêtres d'annonce (règles, tuto) ne font pas partie du test
const classement = p => p.evaluate(async () => { allerA("classement"); rendreClassement(); await new Promise(r => setTimeout(r, 700)); document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove());
  [...document.body.querySelectorAll("*")].forEach(x => { const c = getComputedStyle(x), r = x.getBoundingClientRect(); if (c.position === "fixed" && r.width * r.height > 200000) x.remove(); }); });
const lire = p => p.evaluate(() => [...document.querySelectorAll("#v-classement .pos[data-nom]")].map(l => { const b = l.querySelector(".who b"), t = l.querySelector(".t").getBoundingClientRect(), pa = l.querySelector(".pq-past");
  return { nom: l.dataset.nom, past: !!pa, or: !!(pa && pa.classList.contains("pq-or")), w: pa ? Math.round(pa.getBoundingClientRect().width) : 0, cartouche: !!(pa && pa.querySelector(".pe-cadre, .pe-nom")), hb: Math.round(b.getBoundingClientRect().height), tl: Math.round(t.left), tr: Math.round(t.right), large: l.getBoundingClientRect().right <= 390 }; }));
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const sombre of [false, true]) {
    const mode = sombre ? "sombre" : "clair";
    const J = await page(b, sombre, "perso"), joueur = await lire(J.p);
    ok(joueur.length === 5 && joueur.every(x => x.past), "joueur normal : la pastille est ouverte à tous (Théo, 03/12) : mêmes pastilles que l'admin, N2 comprise (15/12) · " + mode);
    const A = await page(b, sombre, "admin"), admin = await lire(A.p), de = n => admin.find(x => x.nom === n) || {};
    ok(["Théo", "Nicolas"].every(n => de(n).past && de(n).or), "admin : logo avec anneau doré pour une Légende N4 dorée (Le Doublé, Remontada) · " + mode);
    ok(["Kévin", "Devlin"].every(n => de(n).past && de(n).or), "admin : logo avec anneau doré pour une Épique N3 dorée (Fusée, Drapeau 2027) · " + mode);
    ok(de("Clément").past && !de("Clément").or, "🏷️ admin : la N2 argent (Recrue 2026) a aussi son logo, sans anneau doré · " + mode);
    ok(admin.every(x => x.w === 20), "🏷️ chaque logo est entier (20 px) · " + mode);
    ok(admin.every(x => !x.cartouche), "la pastille = le médaillon seul, sans le texte du cartouche · " + mode);
    const hj = Math.max(...joueur.map(x => x.hb));
    ok(admin.every(x => x.hb <= hj + 1 && x.hb < 30 && x.large), "390 px : aucun nom ne passe à la ligne, rien ne déborde (hauteur du nom " + JSON.stringify(admin.map(x => x.hb)) + ") · " + mode);
    ok(admin.every(x => { const j = joueur.find(y => y.nom === x.nom); return j && j.tl === x.tl && j.tr === x.tr; }), "les pourcentages ne bougent pas d'un pixel avec la pastille · " + mode);
    await fenetres(A.p); await (await A.p.$("#v-classement .tour")).screenshot({ path: path.join(DOSSIER, "classement-pastille" + (sombre ? "-sombre" : "") + ".png") });
    await fenetres(A.p); await A.p.evaluate(() => document.querySelector('#v-classement .pos[data-nom="Kévin"] .pq-past').dispatchEvent(new MouseEvent("click", { bubbles: true })));   // le toucher (la fenêtre « Nouvelles règles » revient sinon par-dessus) await A.p.waitForTimeout(250);
    const bulle = await A.p.evaluate(() => { const t = document.querySelector("#toast"); return { vue: !!t && !t.hidden, pe: !!(t && t.querySelector(".tst-pe .pe .pe-nom")), nom: t ? (t.querySelector(".tst-pe .pe-nom") || {}).textContent : "", texte: t ? (t.querySelector(".tst-t") || {}).textContent : "", vue2: vueActive() }; });
    ok(bulle.vue && bulle.pe && /Fusée/i.test(bulle.nom) && /Kévin/.test(bulle.texte) && bulle.vue2 === "classement", "toucher la pastille : la bulle montre la plaque entière (« " + bulle.nom + " ») et ce qu'elle est, sans ouvrir la vitrine · " + mode);
    await A.p.screenshot({ path: path.join(DOSSIER, "classement-pastille-bulle" + (sombre ? "-sombre" : "") + ".png") });
    const tp = await A.p.evaluate(() => { const v = texteOrigineItem; texteOrigineItem = () => ({ t: "", p: "Pour le pilote qui tiendra le titre au 31 décembre." }); try { return textePlaqueVitrine("Kévin", "fusee2027", plaqueDe("Kévin")); } finally { texteOrigineItem = v; } });
    ok(/Pour l'avoir toi aussi : pour le pilote qui tiendra/.test(tp) && !/Pour toi : Pour/.test(tp), "🏷️ bulle : « Pour l'avoir toi aussi : pour le pilote… » (jamais « Pour toi : Pour… ») · " + mode + " « " + tp + " »");
    // 🏷️ (relecture 16/12) zone de toucher : un vrai toucher à 8 px à droite du logo (20 px) ouvre la bulle, pas la ligne
    for (const [dx, dy, lib] of [[8, 0, "8 px à droite"], [0, -9, "9 px au-dessus"]]) {
      await A.p.evaluate(() => { const t = document.querySelector("#toast"); if (t) t.hidden = true; document.querySelectorAll('#v-classement .pos[aria-expanded="true"]').forEach(x => x.click()); });
      await fenetres(A.p); const r = await A.p.evaluate(() => { const x = document.querySelector('#v-classement .pos[data-nom="Théo"] .pq-past'); x.scrollIntoView({ block: "center" }); const q = x.getBoundingClientRect(); return { x: q.right, y: q.top + q.height / 2, cx: q.left + q.width / 2, b: q.bottom }; });
      await A.p.mouse.click(dx ? r.x + dx : r.cx, dy ? r.y - 10 + dy : r.y); await A.p.waitForTimeout(300);
      const z = await A.p.evaluate(() => { const t = document.querySelector("#toast"), l = document.querySelector('#v-classement .pos[data-nom="Théo"]'); return { bulle: !!t && !t.hidden && !!t.querySelector(".tst-pe .pe"), ouverte: l.getAttribute("aria-expanded") === "true", vue: vueActive() }; });
      ok(z.bulle && !z.ouverte && z.vue === "classement", "🏷️ toucher " + lib + " du logo : la bulle de la plaque s'ouvre, pas la ligne (zone de 40 px) · " + mode + " " + JSON.stringify(z));
    }
    // objet secret du millionnaire : si une plaque en était un, pas de pastille pour qui ne l'a pas
    const myst = await A.p.evaluate(async () => { GAINS_MILLION.push(["plaque", "comeback"]); rendreClassement(); await new Promise(r => setTimeout(r, 300)); const l = document.querySelector('#v-classement .pos[data-nom="Nicolas"] .pq-past'); GAINS_MILLION.pop(); return !l; });
    ok(myst, "mode mystère du millionnaire : une plaque secrète ne donne pas de pastille à qui ne l'a pas · " + mode);
    ok(!J.err.length && !A.err.length, "0 erreur JS · " + mode + " " + JSON.stringify(J.err.concat(A.err).slice(0, 3)));
    await J.ctx.close(); await A.ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
