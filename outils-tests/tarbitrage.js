/* v24.49 (Théo, 27/12/2026, demande de Kévin) · 🔄 Arbitrage d'assurance-vie sur un seul écran : vente + achat + frais, un seul envoi. Faux chiffres.
   1. APPLI (Playwright, Google intercepté) : tuile, frais calculés, miette soldée, refus (trop de parts, achat > vente, date future, déjà saisi), saisie gardée, import de la page Linxea,
      fichier sans type « Frais », panne au milieu, 390 px clair et sombre.
   2. FICHIER : les ordres envoyés passent les vrais contrôles de portefeuille-epargne/commun/API.js (controlerOrdre_), espèces à zéro, position soldée. */
const { chromium } = require("playwright"), path = require("path"), PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || "/tmp";
let nko = 0; const ok = (c, t, x) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
const ENV = "AV Linxea Spirit 2", L = (code, nom, valeur) => ({ code, nom, valeur, cours: 400, qte: valeur / 400, pru: 360, pv: valeur * .1, pvPct: .11, pct: 0, jour: 0, poids: .5 });
const versus = { ok: true, genere: "2026-12-22T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Testeur", rows: [] }], marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null,
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Testeur" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const T = (nom, t, q, f) => ({ nom, tresorerie: t, quantite: q, flux: f });
// coutLx = prix de revient chez Linxea (Moi : 3 600 pour WLD, 1 800 pour MSE)
const moi = (coutLx, coutNote) => ({ ok: true, version: 15, genere: "2026-12-22T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "", synthese: { valeur: 6000, apports: 5400, gain: 600, epargne: 0, jour: 0, jourPct: 0, latente: 600, latentePct: .1 },
  indices: [], enveloppes: [{ nom: ENV, type: "env", valeur: 6000, gain: 600, gainPct: .1, twr: .1 }, { nom: "Portefeuille", type: "total", valeur: 6000 }], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  groupes: [{ env: ENV, total: { valeur: 6000, jour: 0, pct: 0, pv: 600, pvPct: .11 }, lignes: [L("WLD", "Amundi MSCI World II", 4000), L("MSE", "Euro Stoxx 50", 2000)] }], perfLignes: {}, historique: null, cibles: null, objectif: null,
  pointLinxea: { enveloppe: ENV, parDefaut: true }, pointAV: { env: ENV, date: "2026-12-21", total: 6040, moiTotal: 6000, fonds: { WLD: { linxea: 4040, moi: 4000, pv: 4040 - coutLx, cout: coutNote || 3600 }, MSE: { linxea: 2000, moi: 2000, pv: 200, cout: 1800 } } },
  parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], signal: null,
  ref: { enveloppes: [{ nom: ENV, regime: "AV", perimetre: "Portefeuille", statut: "Ouvert" }], types: [T("Achat", -1, 1, 0), T("Vente", 1, -1, 0), T("Apport", 1, 0, 1), T("Intérêts", 1, 0, 0), T("Frais en parts", 0, -1, 0)],
    actifs: [{ code: "WLD", nom: "Amundi Physical Gold ETC" }, { code: "MSE", nom: "BNP Easy MSCI ACWI" }, { code: "ESE", nom: "S&P 500" }], cours: { WLD: 400, MSE: 400 }, detenu: [{ env: ENV, code: "WLD", qte: 10, pru: 360 }, { env: ENV, code: "MSE", qte: 5, pru: 360 }], journal: [], raccourcis: [] } });
(async () => {
  const b = await chromium.launch();
  const ouvrir = async (data, sombre, rep = () => ({ ok: true, message: "Enregistré." })) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-22T10:00:00"));
    await p.route("https://script.google.com/**", r => { const q = r.request(); let c = null; try { c = JSON.parse(q.postData() || "null"); } catch (e) {}
      if (/FAUXMOI/.test(q.url()) && c && (c.action === "ordre" || c.ordre)) { posts.push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep(c, posts.length)) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(q.url()) ? data : versus) }); });
    await p.addInitScript(() => { for (const [k, v] of [["versus.cle", "x"], ["versus.q3dAffichette", "1"], ["versus.tuto1", "1"], ["versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"], ["versus.moi.cle", "x"], ["versus.etat", '{"ouverture":"moi"}']]) localStorage.setItem(k, v); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3000);
    await p.evaluate(s => { document.querySelectorAll(".tuto, .bulle-portrait, .revel").forEach(x => x.remove()); const e = document.querySelector(s); if (e && !e.classList.contains("ouvert")) e.querySelector(".nv-h").click(); }, '#v-moi [data-env-nom="' + ENV + '"]'); await p.waitForTimeout(500);
    return { ctx, p, err, posts };
  };

  const vm = require("vm"), fs = require("fs"), RACINE = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
  // faux fichier : 10 WLD + 5,003 MSE achetés ; l'assureur a déjà pris 0,003 MSE de frais, la confirmation dit 5 parts
  const O = (type, actif, quantite, montant, date) => ({ ligne: 5, date: date || "2026-11-02", enveloppe: ENV, type, actif, quantite, montant, frais: null });
  const base = f => { const d = moi(3600); d.ref.actifs[0].nom = "Monde II"; d.ref.detenu[1].qte = 5.0028; d.ref.journal = [O("Achat", "WLD", 10, 3600), O("Achat", "MSE", 5.003, 1800)]; d.ref.journalSuite = 0; if (f) f(d); return d; };
  const clic = (p, s) => p.evaluate(x => { document.querySelectorAll(".tuto, .guide").forEach(y => y.remove()); const e = document.querySelector(x); if (!e) throw new Error("absent : " + x); e.click(); }, s);
  const aller = async p => { await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(500); await clic(p, "#f-arb"); await p.waitForTimeout(200); };
  const remplir = async (p, x) => { x = Object.assign({ v: "MSE", vq: "5", vm: "2000", h: "ESE", hq: "4", hm: "1999,56", d: "2026-12-21" }, x); await p.selectOption("#f-arb-v0a", x.v); await p.waitForTimeout(80); await p.fill("#f-arb-v0q", x.vq); await p.fill("#f-arb-v0m", x.vm);
    await p.selectOption("#f-arb-h0a", x.h); await p.waitForTimeout(80); await p.fill("#f-arb-h0q", x.hq); await p.fill("#f-arb-h0m", x.hm); await p.fill("#f-arb-date", x.d); await p.waitForTimeout(80); };
  const msg = p => p.evaluate(() => ({ b: document.querySelector("#f-arb-ok").textContent, bloque: document.querySelector("#f-arb-ok").disabled, m: document.querySelector("#f-arb-msg").textContent }));
  /** le vrai contrôle du fichier, ordre par ordre */
  const controle = ordres => { const p2 = n => String(n).padStart(2, "0"), jour = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
    const ctx = vm.createContext({ console, Date, Utilities: { formatDate: (d, z, f) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()), parseDate: jour }, SpreadsheetApp: {}, PropertiesService: {}, CacheService: {} });
    vm.runInContext(fs.readFileSync(path.join(RACINE, "portefeuille-epargne/commun/API.js"), "utf8"), ctx); const d = base(); ctx.O = ordres;
    ctx.C = { tz: "Europe/Paris", ref: d.ref, ordres: [] }; ctx.J = d.ref.journal;
    return JSON.parse(vm.runInContext(`(() => { C.ordres = J.map(o => [lireDate_(o.date, C.tz), o.enveloppe, o.type, o.actif, o.quantite, o.montant, ""]); const s = []; O.forEach(o => s.push(controlerOrdre_(o, C, true, s).ligne));
      const t = n => C.ref.types.find(x => x.nom === n); return JSON.stringify({ n: s.length, esp: s.reduce((a, l) => a + l[5] * t(l[2]).tresorerie, 0), reste: quantiteDetenue_(C, O[0].enveloppe, O[0].actif, lireDate_(O[0].date, C.tz), s) }); })()`, ctx)); };
  const page = "Arbitrage\nCaractéristiques\nMontant brut\n2 000,00 €\nFrais de gestion\n0,44 €\nMontant net\n1 999,56 €\nDate de saisie\n19/12/2026\nDate d'effet\n21/12/2026\nDésinvestissement\n1\nCompartiment 1\n2 000,00 €\nSupport\tMontant brut (€)\tNbr. de parts\tValeur de la part\nAMUNDI EURO STOXX 50 II\nFR0007054358\n2 000,00 €\t5.0000\t400,00 € au 21/12/2026\nRéinvestissement\n1\nCompartiment 1\n1 999,56 €\nSupport\tRépartition\tMontant net\tNbr. de parts\tValeur de la part\nAMUNDI MSCI WORLD SWAP II ETF\nFR0010315770\n100,00 %\t1 999,56 €\t4.9989\t400,00 € au 21/12/2026";
  const importer = async (p, txt) => { await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(400); await clic(p, "#f-imp"); await clic(p, "#f-imp-coller"); await p.fill("#f-imp-txt", txt); await clic(p, "#f-imp-lire"); await p.waitForTimeout(400); };
  const jeux = [
    ...[false, true].map(sombre => async () => { const q = sombre ? "sombre" : "clair", { ctx, p, err, posts } = await ouvrir(base(), sombre);
      await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll(".tuto, .guide").forEach(y => y.remove())); await p.screenshot({ path: path.join(CAP, "arb-1-tuile-" + q + ".png") });
      await clic(p, "#f-arb"); await p.waitForTimeout(200); ok((await msg(p)).bloque, q + " · écran vide : bouton bloqué, dit quoi remplir", await msg(p));
      await remplir(p, {}); const f = await p.inputValue("#f-arb-frais"), t = await p.evaluate(() => document.querySelector(".m-arb").innerText.replace(/\s+/g, " "));
      ok(f === "0,44", q + " · frais calculés tout seuls : vendu − réinvesti = 0,44 €", f); ok(/0,44 € de frais/.test(t) && /pas un versement/.test(t) && /400,00 € la part/.test(t), q + " · la phrase à relire dit tout", t);
      ok(await p.isVisible("#f-arb-solde") && await p.isChecked("#f-arb-solde") && /0,003 part de MSE/.test(t), q + " · la miette (0,003 part) est proposée à solder", t);
      const g = await p.evaluate(() => { const z = document.querySelector("#m-saisie .m-feuille"), r = z.getBoundingClientRect(); return [z.scrollWidth - z.clientWidth, [...z.querySelectorAll(".m-arb *")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right + 1 || b.left < r.left - 1); }).length]; }); ok(g[0] <= 0 && !g[1], q + " · rien ne déborde à 390 px", g);
      await p.evaluate(() => { document.querySelector("#m-saisie .m-feuille").scrollTop = 0; }); await p.screenshot({ path: path.join(CAP, "arb-2-haut-" + q + ".png") }); await p.evaluate(() => document.querySelector("#f-arb-ok").scrollIntoView({ block: "end" })); await p.waitForTimeout(150); await p.screenshot({ path: path.join(CAP, "arb-3-bas-" + q + ".png") });
      await p.press("#f-arb-frais", "Enter"); await p.waitForTimeout(100); ok(!posts.length && await p.isVisible("#f-arb-ok"), q + " · touche Entrée : rien ne part, l'écran reste");
      await clic(p, "#f-arb-ok"); await p.waitForTimeout(1000); const o = (posts[0] || {}).ordres || [], v = o[0] || {}, m = o[1] || {}, h = o[2] || {};
      ok(posts.length === 1 && o.length === 3 && o.every(x => x.date === "2026-12-21" && x.enveloppe === ENV), q + " · un seul envoi, 3 lignes, même date", posts);
      ok(v.type === "Vente" && v.actif === "MSE" && v.quantite === 5 && v.montant === 1999.56 && v.frais === .44 && h.type === "Achat" && h.actif === "ESE" && h.quantite === 4 && h.montant === 1999.56 && !h.frais, q + " · vente nette 1 999,56 € dont 0,44 € de frais, achat 1 999,56 €", o);
      ok(m.type === "Frais en parts" && m.quantite === .003 && m.montant === 1.2, q + " · miette : 0,003 part en « Frais en parts »", m);
      if (!sombre) { let c; try { c = controle(o); } catch (e) { c = String(e.message || e); } ok(c.n === 3 && Math.abs(c.esp) < .005 && Math.abs(c.reste) < 1e-9, "fichier (vrai code) : accepté, espèces inchangées, plus aucune part de MSE", c); }
      ok(await p.evaluate(() => document.querySelector("#m-saisie").hidden) && !err.length, q + " · la feuille se referme, 0 erreur JS", err); await ctx.close(); }),
    async () => { const { ctx, p, posts } = await ouvrir(base()); await aller(p);
      await remplir(p, { vq: "6" }); let m = await msg(p); ok(m.bloque && /détiens que 5,003/.test(m.m), "plus de parts que détenues : refusé, avec la raison", m);
      await remplir(p, { hm: "2500" }); m = await msg(p); ok(m.bloque && /plus que ta vente/.test(m.m), "achat plus gros que la vente : refusé", m);
      await remplir(p, { vm: "2.000" }); m = await msg(p); ok(m.bloque && /deux façons/.test(m.m), "« 2.000 » : on demande de préciser", m);
      await remplir(p, { h: "MSE" }); m = await msg(p); ok(m.bloque && /deux fois/.test(m.m), "même support des deux côtés : refusé", m);
      await remplir(p, { d: "2027-01-05" }); m = await msg(p); ok(m.bloque && /futur/.test(m.m), "date future : refusée", m);
      await remplir(p, { hm: "1900" }); await clic(p, "#f-arb-ok"); await p.waitForTimeout(150); m = await msg(p); ok(!posts.length && /plus de 2 %/.test(m.m) && /quand même/.test(m.b), "100 € de frais : confirmation demandée d'abord", m);
      await remplir(p, {}); await p.fill("#f-arb-frais", "0,40"); await p.waitForTimeout(80); let t = await p.innerText("#f-arb-ph"); ok(/0,04.€ resteront en espèces/.test(t), "frais tapés 0,40 € : les 0,04 € restants sont annoncés", t);
      await p.fill("#f-arb-frais", ""); await p.press("#f-arb-frais", "Tab"); await p.waitForTimeout(80); ok(await p.inputValue("#f-arb-frais") === "0,44", "frais effacés : le calcul revient");
      await p.uncheck("#f-arb-solde"); await clic(p, "#m-fermer-saisie"); await p.waitForTimeout(200); await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(400); ok(/gardée/.test(await p.innerText("#f-arb")), "feuille fermée : « ta saisie est gardée »");
      await clic(p, "#f-arb"); await p.waitForTimeout(150); ok(await p.inputValue("#f-arb-v0m") === "2000", "la saisie est reprise"); await clic(p, "#f-arb-ok"); await p.waitForTimeout(900); ok(posts.length === 1 && posts[0].ordres.length === 2, "miette décochée : seulement vente + achat", posts); await ctx.close(); },
    async () => { const { ctx, p, posts } = await ouvrir(base(d => d.ref.journal.push(O("Vente", "MSE", 5, 2000, "2026-12-21")))); await aller(p); await remplir(p, { vq: "0,001" }); const m = await msg(p); ok(m.bloque && /déjà dans ton journal/.test(m.m) && /Modifier/.test(m.m), "vente déjà saisie : renvoi vers « Modifier »", m); ok(!posts.length, "rien d'envoyé"); await ctx.close(); },
    async () => { const { ctx, p, posts, err } = await ouvrir(base(d => { d.ref.actifs[0].isin = "FR0010315770"; d.ref.actifs[1].isin = "FR0007054358"; })); await importer(p, page); const x = await p.evaluate(() => ["v0a", "v0q", "v0m", "h0a", "h0q", "h0m", "date", "frais"].map(i => (document.querySelector("#f-arb-" + i) || {}).value));
      ok(x[0] === "MSE" && /^5(,0+)?$/.test(x[1]) && x[2].replace(/\s/g, "") === "2000,00" && x[3] === "WLD" && x[6] === "2026-12-21" && x[7] === "0,44", "page Linxea collée : l'écran se remplit tout seul", x);
      await clic(p, "#f-arb-ok"); await p.waitForTimeout(900); ok(posts.length === 1 && posts[0].ordres.length === 3 && !err.length, "… un bouton, un envoi", [posts, err]); await ctx.close(); },
    async () => { const { ctx, p } = await ouvrir(base(d => { d.ref.actifs = d.ref.actifs.slice(0, 2); d.ref.actifs[1].isin = "FR0007054358"; d.ref.actifs[0] = { code: "XYZ", nom: "Autre" }; })); await importer(p, page); const t = await p.evaluate(() => document.querySelector(".m-arb").innerText); ok(/Lu dans le document : « AMUNDI MSCI WORLD/.test(t), "support acheté inconnu : on demande de choisir", t.slice(0, 300));
      await p.selectOption("#f-arb-h0a", "__nouvel"); await p.waitForTimeout(150); ok(await p.isVisible("#fn-code"), "« Nouveau support… » : création sur place"); await ctx.close(); },
    async () => { let n = 0; const { ctx, p, posts } = await ouvrir(base(), false, () => ++n === 1 ? { ok: false, erreur: "partiel", message: "Panne.", details: { ecrites: [0], manquantes: [1, 2] } } : { ok: true, message: "ok" }); await aller(p); await remplir(p, {}); await clic(p, "#f-arb-ok"); await p.waitForTimeout(1200); const m = await msg(p);
      ok(!m.bloque && /Renvoyer/.test(m.b) && /Déjà enregistré/.test(m.m), "panne au milieu : dit ce qui est passé, « Renvoyer »", m); await clic(p, "#f-arb-ok"); await p.waitForTimeout(900); ok(posts.length === 2 && JSON.stringify(posts[0].ordres) === JSON.stringify(posts[1].ordres), "renvoi : exactement les mêmes ordres (le fichier saute ce qui y est déjà)"); await ctx.close(); },
    async () => { const { ctx, p } = await ouvrir(base()); await p.evaluate(e => window.Moi.saisir({ type: "Vente", env: e, actif: "MSE", qte: "5", montant: "2000" }), ENV); await p.waitForTimeout(600); await clic(p, "#f-arb"); await p.waitForTimeout(200); ok(await p.inputValue("#f-arb-v0a") === "MSE" && await p.inputValue("#f-arb-v0m") === "2000", "depuis une vente : lien vers l'arbitrage, chiffres repris"); await ctx.close(); },
    async () => { const { ctx, p } = await ouvrir(base(d => { d.ref.enveloppes[0].regime = "PEA"; })); await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(400); ok(!(await p.$("#f-arb")), "sans assurance-vie : pas de tuile"); await ctx.close(); }
  ];
  const file = jeux.slice(), un = async () => { while (file.length) { const f = file.shift(); try { await f(); } catch (e) { ok(false, "scène interrompue", String(e.message || e).slice(0, 400)); } } }; await Promise.all([un(), un(), un()]);
  await b.close(); console.log(nko ? nko + " NON" : "tout OUI"); process.exit(nko ? 1 : 0);
})();
