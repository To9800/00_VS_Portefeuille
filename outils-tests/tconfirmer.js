/* Test (Théo, 21/12/2026 : « remettre le rapport à la fin du mois, semi-automatique : les personnes confirment » → « oui ») ·
   ✅ confirmation du mois : du 1er au 7, « À faire › Confirme ton mois de novembre » → fenêtre avec le % envoyé par le fichier →
   « Oui, c'est ça » (envoie confirmerReleve sans %) ou « Corriger » (j'écris mon %, seuls des % partent).
   1. SERVEUR (vrai versus/RelevesPct.js, faux Apps Script) : confirmation notée ; correction écrite en source « corrige » (passe devant un
      renvoi du fichier), notée au journal ; refus après le 7, refus d'un autre mois, refus d'un % > 60 % ; 3 mois gardés au plus.
   2. APPLI : ligne « À faire » seulement du 1er au 7 et tant que pas confirmé ; rien avec un ancien serveur (sans « confirmes ») ;
      Oui / Corriger / % impossible refusé dans l'appli ; zones ≥ 44 px ; 390 px clair et sombre ; 0 erreur JS.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tconfirmer.js   (CAPTURES=dossier) */
const vm = require("vm");
const RACINE = process.env.APP_SCRIPTS || require("path").join(__dirname, "..", "..", "app_scripts");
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
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, SP(k)]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: o.cartes || {}, duels: {}, pronos: o.pronos || {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: o.mesCartes || {}, mesDuels: {},
    mesPronos: o.mesPronos || {}, monRival: o.monRival || {}, monVote: {}, confirmes: o.confirmes }; }
function repondre(c, o) { const a = c.action || "", j = num(o.quand), t = Date.parse(o.quand + "+01:00");
  if (a === "confirmerReleve") { o.envois.push(c); return o.repConf ? o.repConf(c, o) : { ok: true, message: c.pct ? "Ton % de novembre est corrigé et confirmé ✅" : "Merci ! Ton mois de novembre est confirmé ✅", confirmes: { [c.mois]: [c.personne] } }; }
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
    ["2026", "2027", "2028"].forEach(y => { localStorage.setItem("versus.gpVu." + y, (window.__GPVU && window.__GPVU[y]) || (y + "12")); localStorage.setItem("versus.baVu." + y, "999999"); }); });
  await p.goto(URL + "#trophees");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: ".tuto, .nv-bulle, .ann-tzo { display: none !important; }" });
  return { ctx, p, err };
}

const VOILES = ".tuto, .revel:not(.dv-ov), .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .nv-bulle, .f1-ov, .leg-an, .fa-roi-an, .pg-aff, .vn-ov";
function serveur(ok) {
  const src = fs.readFileSync(path.join(RACINE, "versus", "RelevesPct.js"), "utf8");
  let auj = 20261203; const props = {}, pctTout = { "Théo": { 202611: { jour: "2026-11-30", pct: { pea: { r: 0.02, actif: true, verse: 0, pv: 0.1 }, av: { r: -0.01, actif: true, verse: 1, pv: 0.05 }, pf: { r: 0.012, actif: true, verse: 1, pv: 0.08 } }, source: "fichier" } } };
  const ecrits = [], journal = [];
  const ctx = vm.createContext({ console, JSON, Math, Date, Number, String, Object, Array, isFinite,
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => Object.assign({}, props), getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) } });
  vm.runInContext(src, ctx, { filename: "RelevesPct.js" });
  ctx.__s = { auj: () => auj, pctTout, ecrits, journal };
  vm.runInContext(`vsAujourdhui_ = () => __s.auj(); vsPersonnes_ = () => ["Théo", "Kévin"]; vsNomMois_ = k => "novembre 2026";
    vsErreur_ = (c, m) => { const e = new Error(m); e.code = c; return e; }; vsLirePct_ = () => __s.pctTout; vsDonneesInvalider_ = () => {};
    vsEcrirePct_ = (n, k, j, p, s) => { __s.ecrits.push({ n, k, p, s }); __s.pctTout[n][k] = { jour: j, pct: p, source: s }; };
    vsNoterJournalPct_ = (...a) => __s.journal.push(a);`, ctx);
  const conf = c => vm.runInContext("vsConfirmerReleve_(" + JSON.stringify(c) + ", { role: 'perso', nom: 'Théo' })", ctx);
  let r = conf({ personne: "Théo", mois: 202611 });
  ok(/confirmé/.test(r.message) && JSON.stringify(r.confirmes) === JSON.stringify({ 202611: ["Théo"] }) && !ecrits.length, "Serveur · « Oui » : noté confirmé, rien de réécrit, seul le NOM est renvoyé (jamais un %)", r);
  r = conf({ personne: "Théo", mois: 202611, pct: { pf: 0.015 } });
  const w = ecrits[0];
  ok(w && w.s === "corrige" && w.p.pf.r === 0.015 && w.p.pea.r === 0.02 && w.p.av.r === -0.01 && journal.length === 1 && journal[0][2] === "Correction" && /corrigé/.test(r.message),
    "Serveur · « Corriger » : seul le % changé est réécrit (source « corrige »), le reste gardé, noté « Correction » au journal", w);
  ok(vm.runInContext("VS_PCT_RANG.corrige > VS_PCT_RANG.fichier", ctx), "Serveur · une correction passe devant un renvoi du fichier (rang plus élevé)");
  let e = ""; try { conf({ personne: "Théo", mois: 202611, pct: { pea: 0.9 } }); } catch (x) { e = x.message; }
  ok(/impossible/.test(e) && ecrits.length === 1, "Serveur · % > 60 % : refusé, rien d'écrit", e);
  e = ""; try { conf({ personne: "Théo", mois: 202610 }); } catch (x) { e = x.message; }
  ok(/du 1er au 7/.test(e), "Serveur · un autre mois que celui qui vient de finir : refusé", e);
  auj = 20261208; e = ""; try { conf({ personne: "Théo", mois: 202611 }); } catch (x) { e = x.message; }
  ok(/du 1er au 7/.test(e), "Serveur · le 8 : trop tard, refusé", e);
  auj = 20270102; e = ""; try { conf({ personne: "Kévin", mois: 202612 }); } catch (x) { e = x.message; }
  ok(/Pas encore de relevé/.test(e), "Serveur · janvier → décembre bien trouvé ; sans relevé du mois : refusé (la saisie de Relevés sert)", e);
  props.VS_CONFIRMES = JSON.stringify({ 202608: { a: 1 }, 202609: { a: 1 }, 202610: { a: 1 }, 202611: { a: 1 } }); auj = 20261203; conf({ personne: "Théo", mois: 202611 });
  ok(Object.keys(JSON.parse(props.VS_CONFIRMES)).join() === "202609,202610,202611", "Serveur · 3 mois gardés au plus (horizon 2050)", props.VS_CONFIRMES);
}
const ligneR = (k, r, rp, ra) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, 1000, 0, 0, null, null, null, null], [0, 1000, 0, r, 0, 0, 500, 0, rp, 0, 0, 500, 0, ra, 0].concat(Array(10).fill(0)), "pct"];
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); }, errs = [];
  try { serveur(ok); } catch (e) { ok(false, "Serveur · test lancé (" + e.message + ")"); }
  const lance = async (o) => { const r = await page(b, o); await r.p.evaluate(() => { allerA("classement"); }); await r.p.waitForTimeout(600); return r; };
  const avec = (o) => Object.assign({ confirmes: {} }, o);
  // donnees() de tprono : on remplace les lignes par des mois en % avec PEA et AV
  const D0 = donnees; donnees = o => { const d = D0(o); d.personnes.forEach((p, i) => { p.rows = p.rows.map(r => ligneR(r[0], 0.0123 + i / 1000, 0.021, -0.004)); }); return d; };
  for (const sombre of [false, true]) {
    const o = avec({ quand: "2026-12-03T10:00:00", sombre }), { ctx, p, err } = await lance(o), sfx = sombre ? "sombre" : "clair";
    const ligne = await p.evaluate(() => { const b = document.querySelector(".view:not([hidden]) .afaire > .rappel-conf"); return b && b.innerText.replace(/\s+/g, " "); });
    ok(ligne && /Confirme ton mois de novembre/.test(ligne), sfx + " · le 3 décembre : « À faire › Confirme ton mois de novembre »", ligne);
    await p.evaluate(() => document.querySelector(".view:not([hidden]) .afaire > .rappel-conf").click()); await p.waitForTimeout(300);
    const f = await p.evaluate(() => { const ov = document.querySelector(".conf-ov"); return ov && { t: ov.innerText.replace(/\s+/g, " "), h: [...ov.querySelectorAll(".conf-b .btn")].map(x => x.getBoundingClientRect().height), w: ov.querySelector(".rg-c").getBoundingClientRect().width }; });
    ok(f && /Portefeuille \(PEA \+ assurance-vie\) \+1,23 %/.test(f.t.replace(/\u00a0/g, " ")) && /PEA \+2,10 %/.test(f.t.replace(/\u00a0/g, " ")) && /Assurance-vie −0,40 %/.test(f.t.replace(/\u00a0/g, " ")) && f.h.every(h => h >= 44) && f.w <= 390,
      sfx + " · la fenêtre montre ton % de novembre (portefeuille, PEA, assurance-vie), boutons ≥ 44 px", f);
    if (CAPT) await p.screenshot({ path: CAPT + "/confirmer-" + sfx + ".png" });
    if (!sombre) {
      await p.evaluate(() => document.querySelector('[data-conf="oui"]').click()); await p.waitForTimeout(700);
      const e = o.envois.filter(x => x.action === "confirmerReleve");
      ok(e.length === 1 && e[0].mois === 202611 && e[0].personne === "Théo" && !e[0].pct, "« Oui, c'est ça » : envoie la confirmation (novembre, Théo), sans aucun %", e);
      ok(await p.evaluate(() => !document.querySelector(".conf-ov") && !document.querySelector(".view:not([hidden]) .afaire > .rappel-conf")), "après « Oui » : fenêtre fermée, la ligne « À faire » disparaît");
    } else {
      await p.evaluate(() => document.querySelector('[data-conf="corriger"]').click()); await p.waitForTimeout(250);
      const v = await p.evaluate(() => [...document.querySelectorAll(".conf-ch input")].map(i => [i.name, i.value, i.getBoundingClientRect().height]));
      ok(v.length === 3 && v[0][0] === "pf" && v[0][1] === "1,23" && v[1][1] === "2,10" && v[2][1] === "-0,40" && v.every(x => x[2] >= 44), "Corriger : les champs reprennent les % envoyés (1,23 · 2,10 · -0,40), ≥ 44 px", v);
      if (CAPT) await p.screenshot({ path: CAPT + "/confirmer-corriger-" + sfx + ".png" });
      await p.fill('.conf-ch [name="pf"]', "95"); await p.evaluate(() => document.querySelector('[data-conf="envoyer"]').click()); await p.waitForTimeout(250);
      ok(!o.envois.some(x => x.action === "confirmerReleve") && await p.evaluate(() => /entre −60 et \+60/.test(document.querySelector(".conf-ov").innerText)), "Corriger : 95 % refusé dans l'appli, rien d'envoyé");
      await p.fill('.conf-ch [name="pf"]', "1,5"); await p.evaluate(() => document.querySelector('[data-conf="envoyer"]').click()); await p.waitForTimeout(700);
      const e = o.envois.filter(x => x.action === "confirmerReleve");
      ok(e.length === 1 && e[0].pct && Math.abs(e[0].pct.pf - 0.015) < 1e-9 && Math.abs(e[0].pct.pea - 0.021) < 1e-9 && Object.keys(e[0].pct).length === 3, "Corriger : seuls des % partent (pf 1,5 % → 0,015)", e.map(x => x.pct));
    }
    ok(!err.length, sfx + " · 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  { const o = avec({ quand: "2026-12-08T10:00:00" }), { ctx, p, err } = await lance(o);
    ok(await p.evaluate(() => !document.querySelector(".afaire > .rappel-conf")), "le 8 : plus de ligne « Confirme ton mois »"); await ctx.close(); }
  { const o = avec({ quand: "2026-12-03T10:00:00", confirmes: { 202611: ["Théo"] } }), { ctx, p } = await lance(o);
    ok(await p.evaluate(() => !document.querySelector(".afaire > .rappel-conf")), "déjà confirmé (même sur un autre appareil) : pas de ligne"); await ctx.close(); }
  { const o = { quand: "2026-12-03T10:00:00" }, { ctx, p, err } = await lance(o);
    ok(await p.evaluate(() => !document.querySelector(".afaire > .rappel-conf")) && !err.length, "ancien serveur (sans « confirmes ») : rien ne s'affiche, rien ne casse"); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
