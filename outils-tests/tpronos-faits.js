/* Test v22.37 · demande de Théo (08/12/2026) : « comme les cartes où on voit qui a posé, une mention pour les pronostics, et voir ceux des autres ».
   1. Serveur (versus/API.js dans un bac à sable, Google simulé) : pendant la fenêtre, le pronostic d'un autre pilote ne sort que sous la forme
      { cache: true, fait: oui/non } (jamais le vainqueur, le sens ni le chiffre de la pole) ; « fait » seulement s'il est complet (avec la pole quand elle compte) ;
      révélé le 1er du mois (contenu complet).
   2. Stand, 22/12/2026 (fenêtre de janvier) : sous « Cartes posées », la ligne « 🔮 Pronostics faits n/5 », ✓ pour qui a tout rempli, … sinon ;
      rien du contenu des autres dans la page ; pas de ligne au tour de chauffe ; ancien serveur (sans « fait ») : un pronostic enregistré compte.
   3. 02/01/2027 : dans « Cartes de janvier posées par chacun », le pronostic de chacun (🔮 vainqueur, 📈/📉, 🅿️ chiffre), sans points (mois pas fini).
   4. 02/02/2027 : l'historique montre pour janvier les points du pronostic (🔮+3, 🔮+1, 🔮0), les mêmes que le calcul du championnat.
   Fausses données seulement ; https://script.google.com/** intercepté. Lancer depuis la racine du dépôt, serveur local ouvert :
   python3 -m http.server 8771 &  puis  node outils-tests/tpronos-faits.js   (PORT=… ; APP_SCRIPTS=… dossier du dépôt serveur ; CAPTURES=dossier pour les captures 390 px clair et sombre) */
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), path = require("path");
const PORT = process.env.PORT || 8771, AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", CAPT = process.env.CAPTURES || "";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const IDX = ["S&P 500", "Nasdaq-100", "Or (non couvert)", "MSCI Monde", "Euro Stoxx 50", "Marchés émergents", "Semi-conducteurs"];
const SP = { 202701: 0.02 };   // le S&P 500 fait +2 % en janvier (donc « plus de +1 % » : oui)
const R = { 202701: { Théo: 0.01, Kévin: 0.04, Clément: 0.02, Devlin: 0.00, Nicolas: -0.01 } };   // Kévin gagne janvier
// les pronostics (inventés) : Théo complet, Kévin sans la pole (incomplet), Devlin complet, Clément et Nicolas rien
const PRONOS = { Théo: { 202701: { v: "Kévin", i: "h", p: 1.5 }, 202702: { v: "Devlin", i: "b", p: -0.4 } }, Kévin: { 202701: { v: "Théo", i: "b", p: null } }, Devlin: { 202701: { v: "Devlin", i: "h", p: -0.5 } } };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [0, val, 0, r, 0].concat(Array(20).fill(0))];
function donnees(nom, pronos, ks) {
  const personnes = NOMS.map((n, i) => { let val = 1000 + 100 * i; return { nom: n, rows: ks.map(k => { const r = R[k] ? R[k][n] : 0.01; val = Math.round(val * (1 + r)); return ligne(k, val, r); }) }; });
  return { ok: true, version: 96, genere: "2027-01-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes,
    marche: { indices: IDX, mois: ks.map(k => [k].concat(IDX.map((x, j) => j === 0 && SP[k] !== undefined ? SP[k] : 0.005))), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom }, monRappel: null, rappelsReleve: {},
    mesCartes: {}, mesDuels: {}, mesPronos: { 2027: PRONOS[nom] || {} }, monRival: {}, monVote: {} };
}
function bacServeur(maintenant) {
  const RD = Date, t0 = new RD(maintenant).getTime(), props = {};
  class FD extends RD { constructor(...a) { super(...(a.length ? a : [t0])); } static now() { return t0; } }
  const pad = n => String(n).padStart(2, "0");
  const ctx = { console, Math, JSON, Object, Array, Set, Map, String, Number, Boolean, RegExp, Error, isFinite, isNaN, parseInt, parseFloat, Date: FD, Intl,
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => Object.assign({}, props), getProperty: k => props[k] === undefined ? null : props[k], setProperty: (k, v) => { props[k] = String(v); }, setProperties: o => Object.assign(props, o), deleteProperty: k => { delete props[k]; } }) },
    SpreadsheetApp: { getActive: () => ({ getSpreadsheetTimeZone: () => "Europe/Paris", getSheets: () => NOMS.map(n => ({ getName: () => "Data " + n })) }) },
    Utilities: { formatDate: (d, tz, f) => f.replace("yyyy", d.getFullYear()).replace("MM", pad(d.getMonth() + 1)).replace("dd", pad(d.getDate())) } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(AS, "versus/API.js"), "utf8"), ctx, { filename: "API.js" });
  props.PRONOS_2027 = JSON.stringify(PRONOS);
  return { ctx, publics: () => vm.runInContext("vsPronosPublics_(vsLireParSaison_('PRONOS'))", ctx) };
}
async function page(b, quand, route, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "tresors") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, tresors: [], trouves: [], total: 0 }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(route(c)) }); });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.revele", "209912"); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  return { ctx, p, err };
}
async function auStand(p) {
  await p.evaluate(() => { document.querySelectorAll('.tuto, .revel, .nvs, .regles, [role="dialog"]').forEach(z => z.remove()); document.documentElement.classList.remove("fige");
    choisirSaison(2027); ETAT.podium = "stand"; if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees"); });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.tuto, .revel, .nvs, [role="dialog"]').forEach(z => z.remove()));
}
async function capture(p, sel, nom) {
  if (!CAPT) return; await p.waitForTimeout(1500);
  const dessus = await p.evaluate(s => { document.querySelectorAll('.tuto, .revel, .nvs, [role="dialog"]').forEach(z => z.remove()); document.documentElement.classList.remove("fige"); const t = document.querySelector("#toast"); if (t) t.hidden = true; const el = document.querySelector(s); if (!el) return "absent"; el.scrollIntoView({ block: "start" }); window.scrollBy(0, -70);
    const r = el.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 120)); return h && !el.contains(h) ? (h.className || h.tagName) + " < " + ((h.closest("[class]") || {}).className || "") : ""; }, sel);
  if (dessus) console.log("   (capture " + nom + " : recouvert par " + dessus + ")");
  const el = await p.$(sel); if (!el) return; const bb = await el.boundingBox();
  await p.waitForTimeout(250); await p.screenshot({ path: path.join(CAPT, nom + ".png"), clip: { x: 0, y: Math.max(0, bb.y - 12), width: 390, height: Math.min(bb.height + 24, 844 - Math.max(0, bb.y - 12)) } });
}
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
  // ---------- 1. serveur
  const pubDec = bacServeur("2026-12-22T09:00:00").publics(), pubJan = bacServeur("2027-01-02T09:00:00").publics(), pubFev = bacServeur("2027-02-02T09:00:00").publics();
  const d = pubDec[2027];
  ok(JSON.stringify(d.Théo[202701]) === '{"cache":true,"fait":true}' && JSON.stringify(d.Devlin[202701]) === '{"cache":true,"fait":true}' && JSON.stringify(d.Kévin[202701]) === '{"cache":true,"fait":false}' && !d.Clément && !d.Nicolas,
    "serveur, 22/12 : un oui/non par pilote (Théo ✓, Devlin ✓, Kévin sans la pole ✗), rien d'autre " + JSON.stringify(d));
  ok(!/"v"|"i"|"p"|1\.5|-0\.5|"h"|"b"/.test(JSON.stringify(pubDec)), "serveur, 22/12 : aucun contenu (vainqueur, sens, pole) dans la réponse publique");
  ok(JSON.stringify(pubJan[2027].Théo[202701]) === JSON.stringify(PRONOS.Théo[202701]) && pubJan[2027].Théo[202702].cache === true && pubJan[2027].Théo[202702].v === undefined,
    "serveur, 02/01 : janvier révélé, février toujours secret " + JSON.stringify(pubJan[2027].Théo));
  { const s = bacServeur("2026-12-22T09:00:00"); vm.runInContext("PropertiesService.getScriptProperties().setProperty('ETAPES', JSON.stringify({ pole: 202702 }))", s.ctx);
    const x = s.publics()[2027]; ok(x.Kévin[202701].fait === true && x.Théo[202702].fait === true, "serveur : si la pole ne compte pas encore ce mois-là, vainqueur + sens suffisent " + JSON.stringify(x)); }

  const ksDec = [202610, 202611, 202612], ksFev = [202610, 202611, 202612, 202701];
  // ---------- 2. pendant la fenêtre (22/12/2026), vu par Théo puis par Clément
  for (const [nom, sombre] of [["Théo", false], ["Théo", true], ["Clément", false]]) {
    const { ctx, p, err } = await page(b, "2026-12-22T09:00:00", () => donnees(nom, pubDec, ksDec), sombre);
    await auStand(p);
    const r = await p.evaluate(() => { const v = document.querySelector("#v-trophees") || document.body, pr = v.querySelector(".st-pel-pr");
      return { pr: pr ? pr.querySelector(".st-pel-t").textContent : null, ok: pr ? [...pr.querySelectorAll(".st-pel-p")].map(z => z.querySelector("small").textContent + (z.classList.contains("ok") ? ":ok" : ":-")) : [],
        bulles: pr ? [...pr.querySelectorAll(".st-pel-p")].map(z => z.dataset.bdg).join(" | ") : "", cartes: (v.querySelector(".st-pel .st-pel-t") || {}).textContent || "", cmpr: v.querySelectorAll(".cm-pr").length,
        txt: (v.querySelector(".st-etat") || {}).textContent || "", chauffe: pronoCompte(CHAUFFE_K) }; });
    if (nom === "Théo" && !sombre) {
      ok(r.pr && /🔮 Pronostics faits\s*2\/5/.test(r.pr), "22/12 : ligne « 🔮 Pronostics faits 2/5 » " + r.pr);
      ok(JSON.stringify(r.ok) === JSON.stringify(["Théo:ok", "Kévin:-", "Clément:-", "Devlin:ok", "Nicolas:-"]), "22/12 : ✓ Théo et Devlin, … pour Kévin (incomplet), Clément, Nicolas " + JSON.stringify(r.ok));
      ok(/Cartes posées/.test(r.cartes), "22/12 : la ligne des cartes reste la première « " + r.cartes + " »");
      ok(!r.chauffe, "tour de chauffe : pas de ligne pronostic");
    }
    if (nom === "Clément") {
      ok(JSON.stringify(r.ok) === JSON.stringify(["Théo:ok", "Kévin:-", "Clément:-", "Devlin:ok", "Nicolas:-"]), "22/12, vu par Clément : mêmes ✓/… " + JSON.stringify(r.ok));
      ok(!/Kévin : pronostic pas complet/.test(r.bulles) && /Clément : pas encore de pronostic/.test(r.bulles), "22/12, vu par Clément : il ne sait pas que Kévin a commencé (seulement « pas encore ») ");
      const pageTxt = await p.evaluate(() => (document.querySelector("#v-trophees") || document.body).innerText);
      ok(!/1,5 %|−0,5|-0,5|🅿️ \+1,5/.test(pageTxt) && r.cmpr === 0, "22/12, vu par Clément : rien du contenu des autres dans la page");
      // ancien serveur : { cache: true } sans « fait »
      const old = await p.evaluate(() => { const av = D.pronos; D.pronos = { 2027: { Théo: { 202701: { cache: true } } } }; const t = document.createElement("div"); t.innerHTML = htmlPeloton(2027, 202701, "Clément"); D.pronos = av;
        return [...t.querySelectorAll(".st-pel-pr .st-pel-p")].map(z => z.querySelector("small").textContent + (z.classList.contains("ok") ? ":ok" : ":-")); });
      ok(old[0] === "Théo:ok" && old[1] === "Kévin:-", "ancien serveur (sans « fait ») : un pronostic enregistré compte ✓ " + JSON.stringify(old));
    }
    await capture(p, ".st-etat", "bandeau-22-12-" + (sombre ? "sombre" : "clair") + (nom === "Clément" ? "-clement" : ""));
    errs.push(...err); await ctx.close();
  }
  // ---------- 3. le 02/01/2027 : janvier révélé, pas encore de points
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, "2027-01-02T10:00:00", () => donnees("Kévin", pubJan, ksDec), sombre);
    await auStand(p);
    const r = await p.evaluate(() => { const bl = document.querySelector(".cm-bloc"); if (!bl) return null;
      return { h: bl.querySelector(".s-h3").textContent, t: [...bl.querySelectorAll(".cq-q")].map(q => q.querySelector(".cq-t").textContent + " " + [...q.querySelectorAll(".cq-r li")].map(l => l.firstElementChild.textContent.trim() + "=" + l.querySelector(".cq-ts").getAttribute("aria-label")).concat([...q.querySelectorAll(".cq-p li")].map(l => l.querySelector("small").textContent + "=" + l.querySelector("b").textContent)).join("/")), leg: (bl.querySelector("p.cq-vide") || {}).textContent, pts: bl.querySelectorAll(".cq .cm-pr-pts").length,
        largeur: [...bl.querySelectorAll(".cq-q, .cq li")].some(i => i.scrollWidth > i.clientWidth + 1 && !/…/.test(i.textContent)), deb: document.documentElement.scrollWidth > 390 }; });
    if (!sombre) {
      ok(r && JSON.stringify(r.t.slice(0, 3)) === JSON.stringify(["🔮 Qui gagne le mois ? Kévin=Théo/Théo=Kévin/Devlin=Devlin", "📈 S&P à plus de +1 % ? Oui=Théo, Devlin/Non=Kévin", "🅿️ Son chiffre du mois Théo=+1,5 %/Devlin=−0,5 %"]) && !r.largeur,
        "02/01 : le pronostic de chacun dans « Cartes de janvier » " + JSON.stringify(r && r.t));
      ok(r && /Pas de pronostic : Clément, Nicolas/.test(r.leg) && r.pts === 0, "02/01 : ceux sans pronostic nommés, pas de points (mois pas fini)");
      ok(r && !r.deb, "02/01 : rien ne déborde à 390 px");
    }
    await capture(p, ".cm-bloc", "revele-02-01-" + (sombre ? "sombre" : "clair"));
    errs.push(...err); await ctx.close();
  }
  // ---------- 4. le 02/02/2027 : janvier fini, ses points dans l'historique
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, "2027-02-02T10:00:00", () => donnees("Théo", pubFev, ksFev), sombre);
    await auStand(p);
    await p.evaluate(() => { const d = document.querySelector(".cm-hist"); if (d) d.open = true; });
    const r = await p.evaluate(() => { const bl = document.querySelector(".cm-bloc"); if (!bl) return null; const tr = [...bl.querySelectorAll(".cm-hist tbody tr")].find(z => /janv/i.test(z.querySelector("th").textContent));
      const calc = championnat(2027).mois.find(m => m.k === 202701), pc = calc ? Object.fromEntries(calc.l.filter(x => x.prono).map(x => [x.nom, x.prono.pts])) : null;
      return { pts: tr ? [...tr.querySelectorAll("td")].map(td => (td.querySelector(".cm-pr-pts") || {}).textContent || "") : null, calc: pc, fev: [...bl.querySelectorAll(".cq-q")].map(q => q.querySelector(".cq-t").textContent + " " + [...q.querySelectorAll(".cq-r li")].map(l => l.firstElementChild.textContent.trim() + "=" + l.querySelector(".cq-ts").getAttribute("aria-label")).concat([...q.querySelectorAll(".cq-p li")].map(l => l.querySelector("small").textContent + "=" + l.querySelector("b").textContent)).join("/")) }; });
    if (!sombre) {
      ok(r && JSON.stringify(r.pts) === JSON.stringify(["🔮+3", "🔮0", "", "🔮+1", ""]), "02/02 : historique de janvier, 🔮+3 (Théo), 🔮0 (Kévin), 🔮+1 (Devlin) " + JSON.stringify(r && r.pts));
      ok(r && r.calc && r.calc.Théo === 3 && r.calc.Kévin === 0 && r.calc.Devlin === 1, "02/02 : mêmes points que le calcul du championnat " + JSON.stringify(r && r.calc));
      ok(r && /Devlin=[^\/]*Théo/.test(r.fev[0]) && /Non=[^\/]*Théo/.test(r.fev[1]) && /Théo=−0,4 %/.test(r.fev[2]), "02/02 : le pronostic de février de Théo (révélé le 1er) dans sa tuile " + JSON.stringify(r && r.fev));
    }
    await capture(p, ".cm-bloc", "historique-02-02-" + (sombre ? "sombre" : "clair"));
    errs.push(...err); await ctx.close();
  }
  ok(!errs.length, "0 erreur JS " + JSON.stringify(errs.slice(0, 3)));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
