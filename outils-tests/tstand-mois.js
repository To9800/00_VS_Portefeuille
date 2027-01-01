/* Test (Théo, 01/01/2027, v24.88) : le Stand quand le mois est figé (5/1/2027) et quand la fenêtre des cartes est ouverte (25/1/2027).
   Figé : pas de ligne « te défient » (déjà dans « cartes et pronostics de chacun »), ce bloc est AU-DESSUS de « Mes cartes » ; ouvert : mes cartes d'abord.
   Toucher une tête dit qui c'est (bulle) ; une autre la remplace, la même la ferme, et elle part seule. 390 et 360 px, clair et sombre. Fausses données.
   v24.88 : contour vert = bon pour l'instant (S&P du mois en cours : oui / non, et le chiffre le plus proche, ex æquo compris) ; jamais sur « Qui gagne le mois ? » ; rien tant qu'aucune séance.
   Lancer : PORT=8771 node outils-tests/tstand-mois.js   (CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, CAPT = process.env.CAPTURES || "", URL = "http://localhost:" + PORT + "/index.html";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const num = q => +q.slice(0, 10).replace(/-/g, "");
// les résultats inventés : chaque mois de 2027, Kévin gagne mars ; Théo finit devant Kévin (ou derrière si inverse)
const PERF = (k, i, inverse) => { if (k === 202703) return [0.01, 0.05, 0.02, 0.0, -0.01][i]; const base = [0.03, 0.01, 0.02, 0.0, -0.01][i]; return inverse && i < 2 ? [0.01, 0.03][i] : base; };
const SP = k => k === 202703 ? 0.021 : 0.004;
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function moisFinis(j) { const l = []; for (let k = 202611; ; k = k % 100 === 12 ? k + 89 : k + 1) { if (k >= Math.floor(j / 100)) break; l.push(k); } return l; }
function donnees(o) { const ks = moisFinis(num(o.quand));
  return { ok: true, version: 188, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
    personnes: (o.noms || NOMS).map((n, i) => { let v = 1000 + 10 * i; return { nom: n, rows: ks.map(k => { const r = PERF(k, i, o.inverse); v = Math.round(v * (1 + r)); return ligne(k, v, r); }) }; }),
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, SP(k)]).concat(o.sp === undefined ? [] : [[num(o.quand) / 100 | 0, o.sp]]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: o.cartes || {}, duels: {}, pronos: o.pronos || {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: o.mesCartes || {}, mesDuels: {},
    mesPronos: o.mesPronos || {}, monRival: o.monRival || {}, monVote: {} }; }
function repondre(c, o) { const a = c.action || "", j = num(o.quand), t = Date.parse(o.quand + "+01:00");
  if (a === "carte") { o.envois.push(c); return o.repCarte ? o.repCarte(c, o) : { ok: true, message: "Carte posée.", mesCartes: { [c.mois]: { c: c.carte } } }; }
  if (a === "prono" && o.repProno) { o.envois.push(c); return o.repProno(c, o); }
  if (a === "prono") { o.envois.push(c); return { ok: true, message: "Pronostic enregistré.", mesPronos: { [c.mois]: { v: c.vainqueur, i: c.indice, p: c.pole } } }; }
  if (a === "rival") { o.envois.push(c); return { ok: true, message: "Rival enregistré.", monRival: c.rival ? { r: c.rival } : null }; }
  if (a === "jeux") return j < 20270101 ? { ok: true, ouvert: false } : { ok: true, saison: 2027, ouvert: true, aujourdhui: j, fini: false, champions: [], classement: NOMS.map((nom, i) => ({ nom, pts: 10 - i, victoires: 1, grand: 0, rang: i + 1 })), mois: [], jours: {}, stats: {}, legendes: {} };
  if (a === "failles") return { ok: true, ouvert: false, maintenant: t };
  if (a === "semaine") return { ok: true, ouvert: j >= 20270101, maintenant: t, semaines: [] };
  if (a === "tresors") return { ok: true, tresors: [], trouves: [], total: 0, maintenant: t };
  if (a === "avent" || a === "aventCase") return { ok: true, ouvert: false, repart: 1, aujourdhui: j, maintenant: t, fige: false, cases: [], mes: {}, classements: {}, roi: [] };
  if (["awards", "voteAvent", "voteNoel"].includes(a)) return { ok: true, visible: false };
  if (["faillesEvt", "faillesFin", "tickets", "mj", "coffre", "enquete", "historique", "orientation", "aurore", "photo"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil", "signaler"].includes(a)) return { ok: true };
  return donnees(o); }
async function page(b, o) {
  o.envois = [];
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.anim ? "no-preference" : "reduce" }), p = await ctx.newPage(), err = [];
  if (o.gpVu) await ctx.addInitScript(v => { window.__GPVU = v; }, o.gpVu);   // 🏁 la course de ce mois pas encore regardée
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand + "+01:00"));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } const corps = JSON.stringify(repondre(c, o)); setTimeout(() => r.fulfill({ contentType: "application/json", body: corps }).catch(() => { }), (c.action === "prono" || c.action === "rival") && o.delai || 0); });
  await p.addInitScript(() => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:bourse", "jxOnglet:jouer", "revele:209912", "legVues:[\"ex.double\",\"ex.comeback\",\"ex.devin\"]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    ["2026", "2027", "2028"].forEach(y => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, (window.__GPVU && window.__GPVU[y]) || (y + "12")); localStorage.setItem("versus.baVu." + y, "999999"); }); });
  await p.goto(URL + "#trophees");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: ".tuto, .nv-bulle, .ann-tzo { display: none !important; }" });
  return { ctx, p, err };
}
const VOILES = ".tuto, .revel:not(.dv-ov), .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .nv-bulle, .f1-ov, .leg-an, .fa-roi-an, .pg-aff, [role=dialog]";
const nettoyer = p => p.evaluate(v => { document.querySelectorAll(v).forEach(x => x.remove()); document.documentElement.classList.remove("fige"); const t = document.querySelector("#toast"); if (t) t.hidden = true; }, VOILES);
async function auStand(p, y) {
  await p.evaluate(async ([y, v]) => { document.querySelectorAll(v).forEach(x => x.remove()); jxChoisir("bourse"); ETAT.podium = "stand"; garder(); GP_CHAUFFE = false; choisirSaison(y); allerA("trophees"); rendreTrophees();
    await new Promise(r => setTimeout(r, 500)); document.querySelectorAll(v).forEach(x => x.remove()); }, [y, VOILES]);
}

let non = 0; const ok = (c, t, d) => { if (!c) non++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
(async () => { const b = await chromium.launch();
  const base = { monRival: { 2027: { r: "Kévin" } },
    cartes: { 2027: { "Théo": { 202701: { c: "turbo" } }, "Kévin": { 202701: { c: "pari", cible: "Théo" } }, "Clément": { 202701: { c: "pari", cible: "Théo" } }, "Devlin": { 202701: { c: "pari", cible: "Théo" } }, "Nicolas": { 202701: { c: "pari", cible: "Théo" } } } },
    pronos: { 2027: { "Théo": { 202701: { v: "Théo", i: "h", p: 1.8 } }, "Kévin": { 202701: { v: "Kévin", i: "h", p: 2.3 } }, "Clément": { 202701: { v: "Théo", i: "h", p: 1.4 } }, "Devlin": { 202701: { v: "Clément", i: "h", p: 0.6 } }, "Nicolas": { 202701: { v: "Devlin", i: "b", p: 0.9 } } } } };
  const ordre = () => { const v = document.querySelector("#v-trophees"), y = e => e ? Math.round(e.getBoundingClientRect().top) : null;
    return { bloc: y(v.querySelector(".cm-bloc")), mes: y([...v.querySelectorAll("h3.s-h3")].find(x => /^Mes cartes/.test(x.textContent))), defi: /te défi|Prochaines cartes le/.test(v.textContent), paris: /Pari/.test((v.querySelector(".cq-c") || {}).textContent || "") }; };
  const toucher = async (p, t) => { const r = await t.boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(80); };
  await Promise.all([[390, true], [360, false]].map(async ([w, sombre]) => { const tag = w + (sombre ? " sombre" : " clair") + " · ";
    const A = await page(b, Object.assign({ quand: "2027-01-05T10:00:00", sombre, w }, base)), p = A.p; await auStand(p, 2027);
    const o = await p.evaluate(ordre); ok(!o.defi && o.paris, tag + "5/1 : ni « Prochaines cartes le… » ni « te défient » en haut, les Paris se lisent dans « Les cartes posées »", o);
    ok(o.bloc !== null && o.bloc < o.mes, tag + "5/1 : « cartes et pronostics de chacun » au-dessus de « Mes cartes »", o);
    if (CAPT) await p.screenshot({ path: path.join(CAPT, "stand-haut-" + w + ".png") });
    await p.evaluate(() => { document.querySelector(".cm-bloc").scrollIntoView({ block: "start" }); scrollBy(0, -170); }); await p.waitForTimeout(200);
    const noms = [], T = await p.$$(".cq-q:nth-child(2) .cq-r li:first-child .cq-te"), attendus = await Promise.all(T.map(t => t.getAttribute("data-tete")));
    for (const t of T) { await toucher(p, t); noms.push(await p.evaluate(() => [...document.querySelectorAll(".cq-bulle")].map(x => x.textContent).join("+"))); }
    ok(T.length === 4 && noms.join() === attendus.join(), tag + "toucher chacune des 4 têtes qui se chevauchent : la bonne personne, une seule bulle", { noms, attendus });
    ok(await p.evaluate(() => { const e = document.querySelector(".cq-bulle"), r = e && e.getBoundingClientRect(); return !!r && r.left >= 0 && r.right <= innerWidth && r.height < 40 && document.documentElement.scrollWidth <= innerWidth; }), tag + "la bulle tient dans l'écran");
    if (CAPT) await p.screenshot({ path: path.join(CAPT, "stand-bulle-" + w + ".png") });
    await toucher(p, T[3]); ok(!(await p.$(".cq-bulle")), tag + "retoucher la même tête : la bulle se ferme");
    await T[0].focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(80); ok(await p.evaluate(n => (document.querySelector(".cq-bulle") || {}).textContent === n, attendus[0]), tag + "au clavier aussi");
    ok(!A.err.length, tag + "0 erreur", A.err); await A.ctx.close();
    const B = await page(b, Object.assign({ quand: "2027-01-25T10:00:00", sombre, w }, base)); await auStand(B.p, 2027); const q = await B.p.evaluate(ordre);
    ok(q.bloc !== null && q.mes < q.bloc && !q.defi, tag + "25/1, cartes à poser : « Mes cartes » d'abord, le mois en cours dessous", q); ok(!B.err.length, tag + "25/1 : 0 erreur", B.err); await B.ctx.close();
  }));
  // contour vert
  const lire = () => { const q = [...document.querySelectorAll(".cq-q")], v = e => [...e.querySelectorAll(".cq-te.cq-bon")].map(x => x.dataset.tete).sort().join();
    return { gagne: v(q[0]), sp: v(q[1]), pole: [...q[2].querySelectorAll("li")].filter(x => x.querySelector(".cq-bon")).map(x => x.querySelector("small").textContent).sort().join(), now: (q[1].querySelector(".cq-now") || {}).textContent || "", cartes: v(q[3]), deborde: document.documentElement.scrollWidth > innerWidth }; };
  await Promise.all([[undefined, "", "", ""], [0, "", "", ""], [0.0161, "Clément,Devlin,Kévin,Théo", "Théo", "1,6"], [0.016, "Clément,Devlin,Kévin,Théo", "Clément,Théo", "1,6"], [0.01, "Nicolas", "Nicolas", "1,0"], [-0.03, "Nicolas", "Devlin", "3,0"]].map(async ([sp, oui, pole, txt], i) => {
    const A = await page(b, Object.assign({ quand: "2027-01-15T10:00:00", sombre: i % 2 === 0, w: i % 2 ? 360 : 390, sp }, base)), p = A.p; await auStand(p, 2027); const r = await p.evaluate(lire);
    ok(r.sp === oui && r.pole === pole && !r.gagne && !r.cartes && (txt ? r.now.includes(txt) : !r.now) && !r.deborde && !A.err.length, "S&P " + (sp === undefined ? "inconnu" : (sp * 100).toFixed(2) + " %") + " : contour vert sur [" + oui + "], chiffre le plus proche [" + pole + "], rien sur « Qui gagne »", { r, err: A.err });
    if (CAPT && (i === 2 || i === 3)) { await p.evaluate(() => { document.querySelector(".cm-bloc").scrollIntoView({ block: "start" }); scrollBy(0, -170); }); await p.waitForTimeout(250);
      if (i === 2) { await toucher(p, await p.$(".cq-te.cq-bon")); ok(/✓ pour l'instant/.test(await p.evaluate(() => document.querySelector(".cq-bulle").textContent)), "la bulle dit « ✓ pour l'instant »"); } await p.screenshot({ path: path.join(CAPT, "stand-vert-" + i + ".png") }); }
    await A.ctx.close(); }));
  console.log(non ? non + " NON" : "Tout est OUI."); await b.close(); process.exit(non ? 1 : 0); })();
