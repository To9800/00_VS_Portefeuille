/* Test v24.89 (Théo, 01/01/2027 : « il faut que ce que ça affiche soit égal à ce qui est représenté ») · Moi › Marchés : le % de chaque tuile = le bout de sa courbe,
   sur toutes les périodes ; en « Jour » un jour férié = la dernière clôture, le Bitcoin en direct dans la carte et les lignes (v24.90) ; pas de date collée au % sauf un vrai retard. Cours inventés. PORT=8771 CAPTURES=dossier */
const { chromium } = require("playwright");
const NOMS = ["S&P 500", "MSCI ACWI", "MSCI Monde", "Nasdaq-100", "Nasdaq ×2", "Euro Stoxx 50", "Stoxx 600", "Émergents", "Or", "Or couvert €", "Nasdaq ×3", "Bitcoin", "Ethereum", "Semi-conducteurs", "Semis ×3"];
const ORDRE = NOMS.filter(n => n !== "MSCI ACWI").concat("MSCI ACWI");   // le serveur met l'ACWI en dernier dans les courbes (les couleurs des autres ne bougent pas)
const marchesMoi = { jour: NOMS.map((n, i) => ({ nom: n, pct: (i - 6) / 1000, heure: "24/11 17:35" })), series: ORDRE.map(n => ({ nom: n, v: [100, 101, 102] })), semaines: ["2026-11-06", "2026-11-13", "2026-11-20"] };
const JJ = []; for (let t = Date.UTC(2025, 5, 30); t <= Date.UTC(2027, 0, 1); t += 864e5) { const j = new Date(t).getUTCDay(); if (j && j < 6) JJ.push(new Date(t).toISOString().slice(0, 10)); }
const CRY = ["Bitcoin", "Ethereum"];
// comme le 01/01/2027 : bourses fermées ; Paris relevé à des heures différentes (le 30 ou le 31), la crypto a déjà le 1er
marchesMoi.jour = marchesMoi.jour.filter(x => x.nom !== "Or couvert €"); marchesMoi.jour.forEach(x => { x.heure = /^(Or|S&P 500|Nasdaq ×2|MSCI ACWI)$/.test(x.nom) ? "30/12 17:35" : "31/12 14:05"; if (CRY.includes(x.nom)) { x.pct = "—"; x.heure = ""; } });
marchesMoi.quot = { d: JJ.map(x => +x.replace(/-/g, "")), s: ORDRE.map((n, k) => { let v = 100; return { nom: n, v: JJ.map((x, i) => x === "2027-01-01" && !CRY.includes(n) || x === "2026-12-25" ? null :  v = +(v * (1 + Math.sin(i * (.31 + k * .043)) * .006 + ((k * 3) % 5) * .0002)).toFixed(4)) }; }) };
const versus = { ok: true, genere: "2027-01-01T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const L = (code, pct, valeur) => ({ code, nom: "Inventé " + code, valeur, cours: 10, qte: 10, pru: 9, pv: 10, pvPct: 0.11, pct, jour: valeur * pct / (1 + pct), poids: .2 });
const moi = { ok: true, version: 13, genere: "2027-01-01T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "", synthese: { valeur: 1000, apports: 900, gain: 100, epargne: 0 },
  indices: [], enveloppes: [], groupes: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], perfLignes: { "PEA Test|DCAM": { ticker: "EPA:DCAM", seance: -0.006, seanceDu: "2026-12-31" }, "PEA Test|VIEUX": { ticker: "EPA:VIEUX", seance: 0.004, seanceDu: "2026-12-30" }, "Crypto|BTC": { ticker: "CURRENCY:BTCEUR" } }, historique: null, ref: { enveloppes: [], actifs: [], journal: [] }, signal: null };
Object.assign(moi, { synthese: { valeur: 1000, apports: 900, gain: 100, epargne: 0, jour: 1, jourPct: 0.001, latente: 100, latentePct: 0.11 }, enveloppes: [{ nom: "PEA Test", type: "env", valeur: 1000 }, { nom: "Total", type: "total", valeur: 1000 }],
  groupes: [{ env: "PEA Test", total: { valeur: 850, jour: 0, pct: 0, pv: 90, pvPct: 0.11 }, lignes: [L("DCAM", 0, 800), L("VIEUX", 0, 100)] }, { env: "Crypto", total: { valeur: 100, jour: -2, pct: -0.02, pv: 10, pvPct: 0.11 }, lignes: [L("BTC", -0.02, 50)] }],
  historique: { cols: ["d", "v", "a", "ip"], rows: JJ.map((d, i) => [+d.replace(/-/g, ""), 1000, 900, +(100 + i * .05 + Math.sin(i / 9) * 2).toFixed(3)]) } });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " " + JSON.stringify(d).slice(0, 500))); };
  await Promise.all([[390, true], [360, false]].map(async ([w, sombre]) => { const tag = w + (sombre ? " sombre" : " clair") + " · ";
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", timezoneId: "Europe/Paris", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2027-01-01T12:00:00+01:00"));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi : versus) }));
    const src = require("fs").readFileSync(require("path").join(__dirname, "../moi.js"), "utf8"), ancre = "const CMK = { n: 0 },"; ok(src.includes(ancre), tag + "l'accès aux courbes pour le test");
    await p.route(/\/moi\.js/, r => r.fulfill({ contentType: "application/javascript", body: src.replace(ancre, "window.__mk = { marchesMoi, NOMS_MK, vider: () => { F5J = null; }, get C() { return CMK; } }; " + ancre) }));
    await p.addInitScript(() => { try { localStorage.setItem("versus.moi.mkDt", "1"); } catch (e) { /* rien */ } }); await p.addInitScript(v => { const L = localStorage; L.setItem("versus.cle", "x"); L.setItem("versus.q3dAffichette", "1"); L.setItem("versus.tuto1", "1"); L.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); L.setItem("versus.moi.cle", "x"); L.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); L.setItem("versus.moi.pref", JSON.stringify({ mkVis: v, mkTout: true, mkAcwi: 1 })); }, NOMS);
    await p.goto("http://localhost:" + (process.env.PORT || 8771) + "/index.html"); await p.waitForSelector("#m-mk-panneau svg", { timeout: 15000 });
    const lire = () => p.evaluate(() => { const C = __mk.C[document.querySelector("#m-mk-panneau svg").dataset.cmk], fin = {}; C.L.forEach(l => { fin[l.nom] = l.v[l.v.length - 1] / l.v[0] - 1; });
      const avant = {}; (__mk.marchesMoi().quot.s || []).forEach(s => { const v = s.v.filter(x => x > 0); avant[s.nom] = v[v.length - 1] / v[v.length - 2] - 1; });
      return { note: (document.querySelector(".m-mk-5j") || {}).textContent || "", deb: document.documentElement.scrollWidth > innerWidth, t: [...document.querySelectorAll(".m-mk-chips [data-mk-cache]")].map(c => { const n = c.dataset.mkCache, bb = c.querySelector("b"), s = bb.querySelector("small:not(.m-mk-f)"); return { n, date: s ? s.textContent : "", v: (bb.querySelector(".m-mk-f") || bb.lastChild).textContent, fin: fin[__mk.NOMS_MK[n] || n], veille: avant[n] }; }) }; });
    const num = s => parseFloat(s.replace(/[\s\u00a0\u202f%+]/g, "").replace("−", "-").replace(",", "."));
    const pers = await p.evaluate(() => [...document.querySelectorAll(".m-per-flot [data-per]")].map(x => x.dataset.per)); ok(pers.length >= 6, tag + "les périodes sont là", pers);
    for (const k of pers) { await p.evaluate(k => document.querySelector('.m-per-flot [data-per="' + k + '"]').click(), k); await p.waitForTimeout(350); const r = await lire(), jour = /^(jour|seance)?$/.test(k);
      // « Jour » : variation reçue de la dernière séance (31/12), ou la dernière clôture si elle est plus récente (les quatre restés au 30/12) ou si elle est figée à 0 ; crypto : la clôture du jour
      const faux = r.t.filter(x => { const mk = marchesMoi.jour.find(y => y.nom === x.n), direct = jour && mk && mk.pct && typeof mk.pct === "number" && /^31/.test(mk.heure); return !(Math.abs(num(x.v) - (direct ? mk.pct : jour ? x.veille : x.fin) * 100) < (jour || k === "5j" ? .0051 : .051)); });
      ok(r.t.length === 15 && !faux.length, tag + k + " : les 15 tuiles = " + (jour ? "la dernière clôture, la crypto en direct" : "le bout de leur courbe"), faux);
      if (jour) { await p.evaluate(() => document.querySelectorAll(".nv button[aria-expanded=false], [data-nv-env]").forEach(x => x.click())); await p.waitForTimeout(300);
        const h = await p.evaluate(() => ({ carte: document.querySelector(".m-hero").innerText.replace(/\s+/g, " "), sous: document.querySelector(".m-mk-t small").textContent, l: Object.fromEntries([...document.querySelectorAll(".nv-li[data-code]")].map(x => [x.dataset.code, x.innerText.replace(/\s+/g, " ")])) }));
        ok(/fermée · 31\/12/i.test(h.carte) && /−6 €|-6 €/.test(h.carte) && !/attente/.test(h.carte) && h.sous === "Fermée · séance du 31/12", tag + "la carte du haut : la dernière clôture (31/12) + la crypto du jour", h);
        ok(/0,60 %/.test(h.l.DCAM) && /2,00 %/.test(h.l.BTC) && /0,40 %/.test(h.l.VIEUX) && /30\/12/.test(h.l.VIEUX), tag + "les lignes : clôture du 31/12, Bitcoin en direct, la ligne en retard datée du 30/12", h.l); }
      ok(r.t.every(x => !x.date), tag + k + " : aucune date collée au % (toutes les bourses à la même séance, la crypto ne compte pas)", r.t.filter(x => x.date));
      ok(jour === !!r.note, tag + k + " : « Courbe : les 5 dernières séances » seulement en Jour", r.note); ok(!r.deb, tag + k + " : rien ne déborde");
      if (process.env.CAPTURES && /^(jour|5j)?$/.test(k)) { await p.addStyleTag({ content: ".bulle-portrait, .tuto, .m-per-flot, .tabs, nav { visibility: hidden !important }" }); await p.evaluate(() => document.querySelectorAll("body > *").forEach(x => { if (getComputedStyle(x).position === "fixed" && x.getBoundingClientRect().height > 700) x.remove(); })); await p.locator(".m-hero").screenshot({ path: process.env.CAPTURES + "/haut-" + (k || "jour") + "-" + w + ".png" }); await p.locator(".m-mk").screenshot({ path: process.env.CAPTURES + "/tuile-" + (k || "jour") + "-" + w + ".png" }); } }
    // un marché vraiment en retard : sa date revient, avec « au »
    await p.evaluate(() => { __mk.marchesMoi().quot.s.find(s => s.nom === "Or couvert €").v.splice(-2, 2, null, null); __mk.vider(); document.querySelector('.m-per-flot [data-per="5j"]').click(); }); await p.waitForTimeout(350);
    await p.evaluate(() => { document.querySelector('.m-per-flot [data-per="1m"]').click(); }); await p.waitForTimeout(350); const r = await lire();
    ok(r.t.filter(x => x.date).map(x => x.n + x.date).join() === "Or couvert €au 30/12", tag + "un marché en retard garde sa date (« au 30/12 »), lui seul", r.t.filter(x => x.date));
    // lundi 4, 9 h 05 : ouverte, aucun cours encore reçu
    await p.evaluate(() => document.querySelector('.m-per-flot [data-per="jour"]').click()); await p.clock.setFixedTime(new Date("2027-01-04T09:05:00+01:00"));
    await p.evaluate(() => document.querySelector('.m-per-flot [data-per="5j"]').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('.m-per-flot [data-per="jour"]').click()); await p.waitForTimeout(350);
    const l = await p.evaluate(() => ({ h: document.querySelector(".m-hero").innerText.replace(/\s+/g, " "), t: Object.fromEntries([...document.querySelectorAll(".m-mk-chips [data-mk-cache]")].map(c => [c.dataset.mkCache, c.querySelector("b").textContent])) }));
    ok(/Dernière séance · 31\/12/i.test(l.h) && !/fermé/i.test(JSON.stringify(l)), tag + "lundi 9 h 05, avant les premiers cours : « Dernière séance · 31/12 », jamais « fermée »", l);
    ok(!err.length, tag + "0 erreur", err); await ctx.close();
  }));
  console.log(ko.length ? ko.length + " NON" : "Tout est OUI."); await b.close(); process.exit(ko.length ? 1 : 0); })();
