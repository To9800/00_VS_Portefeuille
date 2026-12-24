/* Test v24.11 (Théo, 18/12/2026) · glisser dans Podium › 🎮 Jeux › 🎖️ Butin : Coupe brisée › Mondes › Objets › Légendes, puis seulement la Vitrine ; et le retour revient sous-onglet par sous-onglet. Fausses données. Lancer : python3 -m http.server 8771 & node outils-tests/tbutin-glisse.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "butin-glisse");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };

/* ---------- fausses données (tout est inventé) ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const avent = cases => ({ ok: true, ouvert: true, repart: 1, aujourdhui: 20261205, maintenant: Date.parse("2026-12-05T09:00:00Z"), fige: false, cases, mes: {},
  classements: { cadeaux: [{ nom: "Kévin", score: 212, essais: 23 }, { nom: "Clément", score: 160, essais: 9 }], renne: [{ nom: "Clément", score: 34, essais: 11 }, { nom: "Kévin", score: 27, essais: 5 }] },
  roi: [{ nom: "Kévin", or: 1, argent: 1, bronze: 0, jeux: 2, essais: 28 }, { nom: "Clément", or: 1, argent: 1, bronze: 0, jeux: 2, essais: 20 }], mesEssais: { cadeaux: 9, renne: 11 } });
const SESSION = { role: "perso", nom: "Clément" };

async function ouvrir(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-05T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" && c.op === "historique") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, historique: { courant: null, archives: [] } }) });
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(avent([1, 2, 3, 4, 5])) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "semaine" ? { ok: true, ouvert: false } : c.action === "ecurie" ? { ok: true } : donnees(SESSION)) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "ficheVue:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.avent", "[1,2,3,4,5]"); localStorage.setItem("versus.aventAuto", "20261205"); localStorage.setItem("versus.podMode", "bourse"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await nettoyer(p);
  p._cdp = await ctx.newCDPSession(p);
  return { ctx, p, err, cdp: p._cdp };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle").forEach(x => x.remove()));
/** où l'on est : la vue du bas, et dans le Podium « mode:onglet » */
const ou = p => p.evaluate(() => { const v = VUE_AFFICHEE; return v !== "trophees" ? v : jxMode() + ":" + (jxMode() === "jeux" ? jxOnglet() : jxMode() === "vitrine" ? VIT.sous : ongletPodium()); });
const dansAppli = p => p.evaluate(() => typeof D !== "undefined" && !!D && location.href.startsWith("http://localhost")).catch(() => false);
/** un vrai toucher du doigt au milieu du bouton (bulles « Nouveau » retirées d'abord ; on attend que la page ne bouge plus) */
const toucher = async (p, sel) => { await nettoyer(p); await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: "center", behavior: "instant" }); }, sel);
  let r = null; for (let i = 0; i < 20; i++) { await p.waitForTimeout(120); const r2 = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; }, sel);
    if (!r2) throw new Error("absent : " + sel); if (r && r.x === r2.x && r.y === r2.y) break; r = r2; }
  const sur = await p.evaluate(([s, x, y]) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest(s)); }, [sel, r.x, r.y]);
  if (!sur) throw new Error("caché sous autre chose : " + sel);
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: r.x, y: r.y }] }); await p.waitForTimeout(40);
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(700); await nettoyer(p); return ou(p); };
const retour = async p => { await p.goBack({ timeout: 2500 }).catch(() => {}); await p.waitForTimeout(700); return (await dansAppli(p)) ? ou(p) : "SORTI DE L'APPLI"; };
/** un glissement du doigt (CDP : vrais évènements tactiles du navigateur) */
/*  Chaque évènement porte l'heure du doigt (timestamp), 20 ms d'écart : comme sur un téléphone, même quand la page de test, ralentie par l'animation
    de la course, met plus longtemps à les lire (c'est justement ce que la correction du 05/12 rend fiable). */
async function glisser(p, cdp, x0, y, x1, n) {
  n = n || 6; const t0 = Date.now() / 1000, pas = .02;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y }], timestamp: t0 });
  for (let i = 1; i <= n; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: Math.round(x0 + (x1 - x0) * i / n), y }], timestamp: t0 + i * pas }); await p.waitForTimeout(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [], timestamp: t0 + (n + 1) * pas }); await p.waitForTimeout(650);
}
async function pincer(p, cdp, x, y) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x - 30, y, id: 1 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x - 30, y, id: 1 }, { x: x + 30, y, id: 2 }] });
  for (let i = 1; i <= 5; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - 30 - i * 25, y, id: 1 }, { x: x + 30 + i * 4, y, id: 2 }] }); await p.waitForTimeout(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [{ x: x + 50, y, id: 2 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(650);
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 }); await p.waitForTimeout(300);   // le navigateur a pu zoomer la page (pincer) : on la remet à 100 %
}
/** remet l'accueil du Podium par de vrais touchers (la suite des retours repart de zéro) */
async function accueil(p) {
  if (await ou(p) === "trophees") return;
  if ((await p.evaluate(() => VUE_AFFICHEE)) !== "trophees") await toucher(p, '.onglet[data-vue="trophees"]');
  if (await p.evaluate(() => jxMode() !== "bourse")) await toucher(p, '.jx-switch [data-jx="bourse"]');
  if (await p.evaluate(() => ongletPodium() !== "gp")) await toucher(p, '.pod-tabs [data-pod="gp"]');
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
}
/** le milieu d'un élément, à l'écran (après l'avoir amené au centre) */
async function centre(p, sel) {
  if (!await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: "center", behavior: "instant" }); return !!e; }, sel)) return null;
  let r = null; for (let i = 0; i < 20; i++) { await p.waitForTimeout(120); const r2 = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), h: Math.round(b.height), sy: Math.round(scrollY) }; }, sel);
    if (r && JSON.stringify(r) === JSON.stringify(r2)) break; r = r2; }
  return r;
}

(async () => {
  const b = await chromium.launch(), { p, err, cdp } = await ouvrir(b, false);
  const sous = () => p.evaluate(() => JX_OBJ.sous);
  await toucher(p, '.onglet[data-vue="trophees"]'); await p.waitForTimeout(800);
  await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("objets"); rendreTrophees(); }); await p.waitForTimeout(1200); await nettoyer(p);
  ok(await ou(p) === "jeux:objets" && await p.evaluate(() => !!document.querySelector(".jx-butin-tabs")), "départ : Jeux › Butin, sous-onglets visibles", await ou(p));
  { const q = await p.evaluate(() => { const n = document.querySelectorAll(".jx-q").length, vis = () => [...document.querySelectorAll(".jx-q")].filter(x => getComputedStyle(x).display !== "none").length, a = vis(); document.documentElement.classList.add("sans-qr"); const b = vis(); document.documentElement.classList.remove("sans-qr"); return { n, a, b }; });
    ok(q.n > 0 && q.a === q.n && q.b === 0, "Réglages › Aides « dans le jeu » = Non : les « ? » du Butin disparaissent (v24.13)", q); }
  const aller = async (x0, x1) => { await p.evaluate(() => window.scrollTo(0, 0)); const c = await centre(p, ".jx-stats, .jx-vitp .s-corps"); await glisser(p, cdp, x0, Math.min(c.y, 600), x1); };
  const suite = [];
  for (let i = 0; i < 3; i++) { await aller(320, 90); suite.push(await ou(p) + "/" + await sous()); }
  ok(suite.join() === "jeux:objets/mondes,jeux:objets/objets,jeux:objets/legendes", "glisser à gauche ×3 : Coupe → Mondes → Objets → Légendes, on reste dans le Butin", suite);
  await aller(320, 90); const v = await ou(p);
  ok(v.startsWith("vitrine"), "un 4e glissement (fin du Butin) passe enfin à la Vitrine", v);
  await aller(70, 320); const r = await ou(p) + "/" + await sous();
  ok(r === "jeux:objets/legendes", "glisser à droite depuis la Vitrine : on revient sur Légendes (dernier sous-onglet)", r);
  await aller(70, 320); await aller(70, 320); await aller(70, 320);
  ok(await sous() === "coupe" && await ou(p) === "jeux:objets", "3 glissements à droite : retour à la Coupe brisée", await ou(p) + await sous());
  await aller(70, 320); ok(await ou(p) === "jeux:classement", "encore un à droite : Classement", await ou(p));
  /* retour : sous-onglet par sous-onglet */
  await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("objets"); JX_OBJ.sous = "coupe"; rendreTrophees(); }); await p.waitForTimeout(800); await nettoyer(p);
  await aller(320, 90); await aller(320, 90);
  const avant = await sous(); const rt = await retour(p);
  ok(avant === "objets" && rt === "jeux:objets" && await sous() === "mondes", "retour après 2 glissements : le sous-onglet d'avant (Mondes)", { avant, rt, s: await sous() });
  /* Collection de la Vitrine (page courte, zone vide dessous) : on glisse dans le vide */
  await p.evaluate(() => { jxChoisir("vitrine"); VIT.sous = "collection"; rendreTrophees(); VIT.fam = "bourse"; rendreTrophees(); window.scrollTo(0, 0); }); await p.waitForTimeout(900); await nettoyer(p);
  const vide = async (x0, x1) => { await glisser(p, cdp, x0, 600, x1); return await ou(p) + "/" + await p.evaluate(() => VIT.fam); };
  const c1 = await vide(70, 320);
  ok(c1 === "vitrine:collection/tout", "Collection vide : glisser à droite dans le vide change de filtre (Bourse → Tout)", c1);
  const c2 = await vide(70, 320);
  ok(c2.startsWith("vitrine:montrer"), "encore à droite : Ma vitrine", c2);
  const c3 = await vide(320, 90);
  ok(c3.startsWith("vitrine:collection"), "à gauche : on revient à la Collection", c3);
  ok(!err.length, "0 erreur JS", err);
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
