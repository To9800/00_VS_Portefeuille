/* Test · nouveau barème des points de place (Théo, 08/12/2026) :
   dès janvier 2027, 5 · 3 · 2 · 1 · 0 à 5 pilotes (comme le classement des jeux) et 5 · 3 · 2 · 0 à 4 pilotes ;
   le tour de chauffe de décembre 2026 GARDE l'ancien barème (6 · 4 · 2 · 1 · 0 / 6 · 4 · 2 · 0) : le barème dépend du mois.
   1. Points (appli) : décembre 2026 et janvier 2027, à 5 puis à 4 pilotes.
   2. Serveur = appli : même classement et mêmes points calculés par versus/PodiumCommun.js (régénéré) sur décembre 2026 et sur 2027.
   3. Textes : règles (barème 5 · 3 · 2 · 1 · 0, note « tour de chauffe : ancien barème » seulement en décembre 2026), Podium en bref.
   Fausses données seulement ; https://script.google.com/** intercepté. Lancer depuis la racine du dépôt, serveur local ouvert :
   python3 -m http.server 8771 &  puis  node outils-tests/tbareme-2027.js   (PORT=… ; APP_SCRIPTS=… dossier du dépôt serveur ; CAPTURES=dossier pour les captures 390 px) */
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), path = require("path");
const PORT = process.env.PORT || 8771, AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", CAPT = process.env.CAPTURES || "";
const NOMS5 = ["Pilote A", "Pilote B", "Pilote C", "Pilote D", "Pilote E"];
const IDX = ["S&P 500", "Nasdaq-100", "Or (non couvert)", "MSCI Monde", "Euro Stoxx 50", "Marchés émergents", "Semi-conducteurs"];
const KS = [202610, 202611, 202612, 202701, 202702];
// rendements distincts : l'ordre change d'un mois à l'autre (aucun ex æquo)
const R = { 202610: [0.01, 0.01, 0.01, 0.01, 0.01], 202611: [0.03, 0.02, 0.01, 0, -0.01], 202612: [-0.01, 0.04, 0.02, 0.03, 0.005], 202701: [0.02, -0.02, 0.035, 0.01, 0.005], 202702: [0.01, 0.02, -0.01, 0.03, 0.015] };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [0, val, 0, r, 0].concat(Array(20).fill(0))];
function donnees(n, genere) {
  const noms = NOMS5.slice(0, n);
  const personnes = noms.map((nm, i) => { let val = 1000 + 100 * i; return { nom: nm, rows: KS.map(k => { const r = R[k][i]; val = Math.round(val * (1 + r)); return ligne(k, val, r); }) }; });
  return { ok: true, version: 96, genere, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes,
    marche: { indices: IDX, mois: KS.map(k => [k].concat(IDX.map((x, j) => j === 0 ? 0.015 : 0.10))), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: noms[0] }, monRappel: null, rappelsReleve: {},
    mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
const proj = c => ({ classement: c.classement, mois: c.mois.map(m => ({ k: m.k, l: m.l.map(x => ({ nom: x.nom, rg: x.rg, base: x.base, p: x.p })) })) });
function calculServeur(d, quand, y) {
  const RD = Date, t0 = new RD(quand).getTime();
  class FD extends RD { constructor(...a) { super(...(a.length ? a : [t0])); } static now() { return t0; } }
  const ctx = { console, Math, JSON, Object, Array, Set, Map, String, Number, Boolean, RegExp, Error, isFinite, isNaN, parseInt, parseFloat, Date: FD, Intl };
  vm.createContext(ctx);
  ["versus/PodiumCale.js", "versus/PodiumCommun.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(AS, f), "utf8"), ctx, { filename: f }));
  ctx.__D = d; return proj(vm.runInContext("D = __D; MEMO_SAISON = { d: null, m: {} }; championnat(" + y + ")", ctx));
}
async function page(b, quand, d) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "tresors") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, tresors: [], trouves: [], total: 0 }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(d) }); });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.revele", "209912"); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  return { ctx, p, err };
}
async function capturer(p, nom, ouvrir) {
  if (!CAPT) return; fs.mkdirSync(CAPT, { recursive: true });
  for (const sc of ["light", "dark"]) {
    await p.emulateMedia({ colorScheme: sc }); await p.evaluate(ouvrir); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(CAPT, nom + "-" + sc + ".png") });
  }
  await p.emulateMedia({ colorScheme: "light" });
}
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  const quand = "2027-03-05T10:00:00", A = {};
  for (const n of [5, 4]) {
    const d = donnees(n, quand), { ctx, p, err } = await page(b, quand, d);
    A[n] = await p.evaluate(() => { const pr = c => ({ classement: c.classement, mois: c.mois.map(m => ({ k: m.k, l: m.l.map(x => ({ nom: x.nom, rg: x.rg, base: x.base, p: x.p })) })) });
      MEMO_SAISON = { d: null, m: {} }; return { ch: pr(championnat(2026)), s: pr(championnat(2027)), affiche: baremeAffiche().join(" · "), note: noteBaremeChauffe() }; });
    errs.push(...err); await ctx.close();
    const bases = (c, k) => { const m = c.mois.find(z => z.k === k); return m ? m.l.slice().sort((x, y) => x.rg - y.rg).map(x => x.base).join(",") : "absent"; };
    const v1 = n === 5 ? "6,4,2,1,0" : "6,4,2,0", v2 = n === 5 ? "5,3,2,1,0" : "5,3,2,0";
    ok(bases(A[n].ch, 202612) === v1, n + " pilotes · tour de chauffe (décembre 2026) : ancien barème " + v1 + " (" + bases(A[n].ch, 202612) + ")");
    ok(bases(A[n].s, 202701) === v2, n + " pilotes · janvier 2027 : nouveau barème " + v2 + " (" + bases(A[n].s, 202701) + ")");
    ok(Math.max(...bases(A[n].s, 202702).split(",").map(Number)) === 5,n + " pilotes · février 2027 : le vainqueur marque 5 de place, jamais 6 (" + bases(A[n].s, 202702) + ")");
    ok(A[n].affiche === v2.split(",").join(" · "), n + " pilotes · barème affiché dans les règles : " + A[n].affiche);
    ok(A[n].note === "", n + " pilotes · en mars 2027, plus de note « tour de chauffe » dans les règles");
    // serveur = appli
    if (!fs.existsSync(path.join(AS, "versus/PodiumCommun.js"))) { ok(false, "serveur : versus/PodiumCommun.js introuvable dans " + AS); continue; }
    const sCh = calculServeur(d, quand, 2026), sS = calculServeur(d, quand, 2027);
    ok(JSON.stringify(sCh) === JSON.stringify(A[n].ch), n + " pilotes · serveur = appli sur le tour de chauffe de décembre 2026 (classement " + sCh.classement.join(" > ") + ")");
    ok(JSON.stringify(sS) === JSON.stringify(A[n].s), n + " pilotes · serveur = appli sur la saison 2027 (classement " + sS.classement.join(" > ") + ", points " + sS.mois.map(m => m.k + ":" + m.l.map(x => x.p).join("/")).join(" ") + ")");
  }
  // textes pendant le tour de chauffe (aujourd'hui : décembre 2026) : règles 2027 + note sur la chauffe
  { const d = donnees(5, "2026-12-08T10:00:00"); d.personnes.forEach(pp => pp.rows = pp.rows.filter(r => r[0] <= 202611));
    const { ctx, p, err } = await page(b, "2026-12-08T10:00:00", d);
    const t = await p.evaluate(() => { const box = document.createElement("div"); box.innerHTML = htmlRegles(true); return { regles: box.textContent, note: noteBaremeChauffe(), tuto: tutoDiapos()[0].p, bar: [...box.querySelectorAll(".rg-bar .rg-b b")].map(z => z.textContent).join(" ") }; });
    ok(t.bar === "5 3 2 1 0 +1", "décembre 2026 · schéma du barème des règles : 5 3 2 1 0 (+1 🎯) (" + t.bar + ")");
    ok(/ancien barème \(6 · 4 · 2 · 1 · 0\)\. Dès janvier 2027 : 5 · 3 · 2 · 1 · 0/.test(t.note) && t.regles.includes("Tour de chauffe de décembre 2026 : ancien barème"), "décembre 2026 · note dans les règles : « " + t.note.replace(/<[^>]+>/g, "") + " »");
    ok(/5 · 3 · 2 · 1 · 0 points/.test(t.tuto) && !/6 · 4/.test(t.tuto), "Podium en bref : « 5 · 3 · 2 · 1 · 0 points »");
    await capturer(p, "regles-points-dec2026", () => { document.querySelectorAll('.tuto, .revel, [role="dialog"]').forEach(z => z.remove()); if (typeof ouvrirRegles === "function") ouvrirRegles("champ"); });
    errs.push(...err); await ctx.close(); }
  { const d = donnees(5, "2027-01-10T10:00:00");
    const { ctx, p, err } = await page(b, "2027-01-10T10:00:00", d);
    await capturer(p, "regles-points-jan2027", () => { document.querySelectorAll('.tuto, .revel, [role="dialog"]').forEach(z => z.remove()); if (typeof ouvrirRegles === "function") ouvrirRegles("champ"); });
    errs.push(...err); await ctx.close(); }
  ok(!errs.length, "0 erreur JS" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
