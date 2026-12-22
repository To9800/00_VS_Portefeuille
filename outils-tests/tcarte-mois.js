/* Test v24.25 (22/12/2026) · 🗺️ la carte du mois s'ouvre TOUJOURS avant le chrono (enquête, fouille, orientation, photo : preparerCarteGP, js/4-grandprix.js ; enqLancer, js/24-enquete.js).
   Né du cas de Kévin : Saison 1 choisie au Stand (du 20 au 31/12) → la carte de l'enquête ne s'ouvrait jamais, le chrono tournait. Fausses données, questions inventées.
   node outils-tests/tcarte-mois.js [noel|mois1|mois2|mois3]   (sans mot : tout, l'un après l'autre) */
const { chromium } = require("playwright"), path = require("path"), os = require("os"), fs = require("fs");
const URL = "http://localhost:" + (process.env.PORT || 8771) + "/index.html", CAP = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures"); fs.mkdirSync(CAP, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, rows) => ({ ok: true, version: 198, genere: "2026-12-22T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: rows.map((k, m) => ligne(k, 990 + m * 10, 0.004 + i / 1000)) })),
  marche: { indices: ["S&P 500"], mois: rows.map(k => [k, 0.005]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });

const CIR = { 202612: "abudhabi", 202701: "silverstone", 202702: "djeddah", 202703: "melbourne", 202704: "suzuka", 202705: "miami", 202706: "montreal", 202707: "bahrein", 202708: "spa", 202709: "lasvegas", 202710: "singapour", 202711: "interlagos", 202712: "monza" };
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
async function ouvrir(b, o) {
  const id = o.id, j = +o.quand.slice(0, 10).replace(/-/g, ""), ms = Date.parse(o.quand), X = { posts: [], moi: o.moi || null };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date(o.quand));
  const rep = () => ({ ok: true, maintenant: ms, aujourdhui: j, enquetes: [Object.assign({ id, ouvre: id * 100 + (id === 202612 ? 22 : 16), ferme: id * 100 + 28, n: 3, choix: 5, ouverte: true, finie: false, titre: "Titre de test", carte: "carte de test", circuit: CIR[id], classement: [] }, id === 202612 ? { avent: "enquete" } : {}, X.moi ? { moi: X.moi } : {})] });
  await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}"); let k = donnees(o.session || { role: "perso", nom: "Kévin" }, o.rows || [202610, 202611]);
    if (c.action === "enquete") { X.posts.push(c); if (c.op === "debut") { X.etat = await p.evaluate(() => ({ plein: !!GP_PLEIN, type: GP_INST && GP_INST.api.type, images: GP_INST && GP_INST.api.images && GP_INST.api.images(), ci: (document.getElementById("gp-piste") || { dataset: {} }).dataset.circuit })).catch(() => null);
        if (o.panne) return r.abort(); X.moi = X.moi || { debut: ms, n: 0, temps: 0, question: { i: 0, q: "Question inventée ?", choix: ["un", "deux", "trois", "quatre", "cinq"], depuis: ms } }; } if (c.op === "remettre") { X.moi = null; k = Object.assign(rep(), { message: "L'enquête de " + c.nom + " est remise à zéro." }); } else k = rep(); }
    else if (c.action === "avent" || c.action === "aventCase") k = { ok: true, repart: 1, ouvert: true, cases: [21, 22], mes: {}, classements: {}, nouveaux: [22] };
    else if (c.action === "tresors") k = { ok: true, tresors: [], trouves: [], total: 0 }; else if (c.action === "tickets") k = { ok: true, ouvert: false };
    r.fulfill({ contentType: "application/json", body: JSON.stringify(k) }); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); if (a) sessionStorage.setItem("versus.adminOn", "1"); }, !!o.admin);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles").forEach(x => x.remove()); }); await p.evaluate(() => enqCharger(true)); await p.waitForTimeout(200);
  if (o.saison) await p.evaluate(y => { jxChoisir("bourse"); choisirSaison(y); ETAT.podium = "stand"; garder(); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees"); }, o.saison);
  await p.waitForTimeout(400); X.p = p; X.ctx = ctx; X.err = err; return X;
}
const texte = p => p.evaluate(() => (document.querySelector(".enq-jeu") || {}).innerText || "");
const question = (p, t) => p.waitForFunction(() => { const d = document.querySelector("[data-enq-debout]"); if (d) { window.__tourne = true; d.click(); } return /Question 1/.test((document.querySelector(".gp-plein .enq-jeu") || {}).innerText || ""); }, null, { timeout: t || 30000 }).then(() => true, () => false);
const SUITES = {
  async noel(b) {
    { const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00", saison: 2027 }), c = await X.ctx.newCDPSession(X.p); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      ok(await X.p.evaluate(() => saisonCourante() === 2027 && !document.getElementById("gp-piste")), "cas de Kévin : Stand de la Saison 1 affiché, aucune piste sur la page");
      await X.p.evaluate(() => { enqLancer(202612); }); await X.p.waitForTimeout(120); const t0 = await texte(X.p), n0 = X.posts.filter(x => x.op === "debut").length;
      ok(/La carte se prépare/.test(t0) && /pas démarré/.test(t0) && !n0, "« La carte se prépare » s'affiche, le chrono n'est pas parti", { t0, n0 });
      ok(await question(X.p) && X.etat && X.etat.plein && X.etat.type === "3d" && X.etat.images >= 3 && X.etat.ci === "abudhabi", "téléphone lent (÷4) : la question n'est demandée qu'une fois la carte 3D dessinée en grand", X.etat);
      ok(await X.p.evaluate(() => window.__tourne === true && GP_PLEIN.sens === "landscape"), "téléphone debout : « Tourne ton téléphone » avant le chrono, « Rester debout » possible ; la carte se demande en paysage");
      const a = await X.p.evaluate(() => ({ cache: getComputedStyle(document.querySelector(".app")).visibility, act: document.getAnimations().filter(x => x.playState === "running" && x.effect && x.effect.target && !x.effect.target.closest(".gp-plein") && getComputedStyle(x.effect.target).visibility === "visible").length }));
      if (a.act) console.log(await X.p.evaluate(() => document.getAnimations().filter(x => x.playState === 'running' && x.effect && x.effect.target && !x.effect.target.closest('.gp-plein')).map(x => { const c = getComputedStyle(x.effect.target); return x.animationName + '|' + x.effect.target.className + '|' + c.visibility + '|' + c.animationPlayState + '|' + document.documentElement.className + '|' + x.effect.target.closest('body > *').className; }).join('\n')));
      ok(a.cache === "hidden" && !a.act, "derrière la carte : page cachée, plus d'animation qui tourne", a); await X.p.screenshot({ path: CAP + "/enq-kevin.png" });
      await X.p.evaluate(() => fermerPleinGP()); await X.p.waitForTimeout(1300);
      ok(/Ouvrir la carte/.test(await texte(X.p)) && await X.p.evaluate(() => getComputedStyle(document.querySelector(".app")).visibility === "visible"), "plein écran refermé en pleine question : la page revient, bouton « Ouvrir la carte »", await texte(X.p));
      await X.p.evaluate(() => document.querySelector("[data-enq-carte]").click()); ok(await question(X.p), "« Ouvrir la carte » : la carte revient sous la question"); ok(!X.err.length, "0 erreur JS", X.err); await X.ctx.close(); }
    { const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00", saison: 2027, moi: { debut: 1, n: 0, temps: 0, question: { i: 0, q: "Question inventée ?", choix: ["un", "deux", "trois", "quatre", "cinq"], depuis: Date.parse("2026-12-22T17:20:00") } } });
      await X.p.evaluate(() => { enqLancer(202612); }); await X.p.waitForTimeout(150); ok(/Question 1/.test(await texte(X.p)), "question déjà en cours : montrée tout de suite"); ok(await question(X.p), "… et la carte s'ouvre derrière"); await X.ctx.close(); }
    { const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00" }), p = X.p; await p.evaluate(() => { stock.set("versus.pleinSens", "portrait"); window.__l = []; Object.defineProperty(screen.orientation, "lock", { configurable: true, value: s => { window.__l.push(s); return Promise.resolve(); } }); enqOuvrir(202612); });
      await p.waitForTimeout(300); await p.click("[data-enq-go]"); await p.waitForTimeout(300); await p.click('.une-conf [data-uc="oui"]'); await p.waitForTimeout(700);
      const l = await p.evaluate(() => ({ l: window.__l.slice(), f: !!document.fullscreenElement })); ok(l.f && l.l[0] === "landscape", "dès le toucher « je lance » : vrai plein écran et paysage, même si la course se regarde debout", l);
      await p.waitForFunction(() => !!document.querySelector("[data-enq-debout]"), null, { timeout: 30000 }).catch(() => { }); const av = X.posts.some(x => x.op === "debut"); await p.screenshot({ path: CAP + "/enq-tourne.png" });
      const cd = await X.ctx.newCDPSession(p); await cd.send("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 2, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } }); await p.waitForTimeout(1200); const g = await p.evaluate(() => { const r = document.querySelector(".enq-jeu").getBoundingClientRect(); return { t: document.querySelector(".enq-jeu").innerText, w: r.width, h: r.height, b: Math.min(...[...document.querySelectorAll(".enq-ch .btn")].map(x => x.getBoundingClientRect().height)), pref: localStorage.getItem("versus.pleinSens"), l: window.__l.every(x => x === "landscape") }; });
      ok(await p.evaluate(() => { const o = document.createElement("div"); o.className = "revel"; o.id = "essai-annonce"; o.textContent = "annonce"; document.body.appendChild(o); const r = document.querySelector(".enq-jv").getBoundingClientRect(), e = document.elementFromPoint(r.left + 5, r.top + 5), v = getComputedStyle(o).display; o.remove(); return v === "none" && !!e.closest(".enq-jeu"); }), "aucune annonce ne passe par-dessus la question");
      ok(!av && /Question 1/.test(g.t) && g.l && g.pref === "portrait", "téléphone tourné : la question arrive toute seule, le chrono n'était pas parti", { av, g });
      ok(g.w <= 300 && g.h <= 215 && g.b >= 36, "question dépliée compacte : moins d'un cinquième de l'écran, boutons d'au moins 36 px", g);
      const lg = await p.evaluate(() => { const q = enqDe(202612).moi.question; q.q = "Dans cette longue question inventée, dont le texte tient sur plusieurs lignes, que se passe-t-il vraiment après deux ou trois essais ?"; q.choix = ["un parapluie à pois verts", "des chaussettes dépareillées", "un grille-pain tout cabossé", "une trottinette sans roues", "des lunettes de soleil roses"]; enqDessinerJeu(); const j = document.querySelector(".enq-jeu"), r = j.getBoundingClientRect(), c = j.querySelector(".enq-jc"); return { h: r.height, t: r.top, coupe: c.scrollHeight - c.clientHeight, bas: r.bottom }; });
      ok(lg.h <= 260 && lg.t > 100 && lg.coupe <= 1 && lg.bas <= 390, "longue question et longues réponses : tout tient, sans défiler", lg); await p.screenshot({ path: CAP + "/enq-longue.png" }); ok(!X.err.length, "0 erreur JS (paysage)", X.err); await X.ctx.close(); }
    { const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00", panne: true }); await X.p.evaluate(() => { ENQ.debout = true; enqLancer(202612); });
      await X.p.waitForFunction(() => !!document.querySelector(".av-case, .enq-ov") && !GP_PLEIN, null, { timeout: 40000 }).catch(() => { }); ok(!(await texte(X.p)) && !(await X.p.evaluate(() => !!GP_PLEIN)), "réseau coupé au départ : la carte se referme, retour à la case, rien de commencé"); await X.ctx.close(); }
    { const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00", session: { role: "admin" }, admin: true }), p = X.p; p.on("dialog", d => d.accept());
      await p.evaluate(() => { enqOuvrir(202612); }); await p.waitForTimeout(500); const n = await p.evaluate(() => document.querySelectorAll("[data-enq-raz]").length); ok(n === 5, "admin : un bouton de remise à zéro par pilote", n); await p.screenshot({ path: CAP + "/enq-admin.png" });
      await p.evaluate(() => document.querySelector('[data-enq-raz="Kévin"]').click()); await p.waitForTimeout(500); const r = X.posts.filter(x => x.op === "remettre"); ok(r.length === 1 && r[0].nom === "Kévin" && r[0].id === 202612, "admin : un seul envoi, pour Kévin seulement", r); await X.ctx.close(); }
    { const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00" }); await X.p.evaluate(() => { enqOuvrir(202612); }); await X.p.waitForTimeout(400); ok(!(await X.p.evaluate(() => document.querySelector("[data-enq-raz]"))), "pilote : aucun bouton de remise à zéro"); await X.ctx.close(); }
  },
  async lente(b) {   // la 3D ne se monte jamais : 30 s puis « Réessayer », et ça repart
    const X = await ouvrir(b, { id: 202612, quand: "2026-12-22T17:30:00" }), p = X.p; await p.evaluate(() => { window.__m = Piste.monter; Piste.monter = () => { throw new Error("essai"); }; enqLancer(202612); });
    await p.waitForFunction(() => /La carte n'arrive pas|n'affiche pas/.test((document.querySelector(".enq-jeu") || {}).innerText || ""), null, { timeout: 45000 }).catch(() => { }); const t = await texte(p);
    ok(/n'arrive pas/.test(t) && /Réessayer/.test(t) && !X.posts.some(x => x.op === "debut"), "carte qui n'arrive jamais : message clair, « Réessayer », chrono jamais parti", t); await p.screenshot({ path: CAP + "/enq-echec.png" });
    await p.evaluate(() => { Piste.monter = window.__m; document.querySelector("[data-enq-encore]").click(); }); ok(await question(p), "« Réessayer » : la carte puis la question"); await X.ctx.close(); },
  mois1: b => mois(b, [1, 2, 3, 4]), mois2: b => mois(b, [5, 6, 7, 8]), mois3: b => mois(b, [9, 10, 11, 12]) };
async function mois(b, L) {
  for (const m of L) { const id = 202700 + m, rows = [202611, 202612]; for (let k = 1; k < m; k++) rows.push(202700 + k);   // la course du mois d'avant n'a jamais été regardée
    const X = await ouvrir(b, { id, quand: "2027-" + String(m).padStart(2, "0") + "-23T17:30:00", rows, saison: m === 12 ? 2028 : m === 1 ? 2026 : 0 });
    await X.p.evaluate(i => { enqLancer(i); }, id); const q = await question(X.p, 45000);
    ok(q && X.etat && X.etat.type === "3d" && X.etat.ci === CIR[id] && !X.err.length, id + " · la carte du mois (" + CIR[id] + ") en 3D, puis la question" + (m === 12 ? " (saison 2028 choisie au Stand)" : ""), { e: X.etat, err: X.err, t: await texte(X.p) });
    const f = await X.p.evaluate(() => { ENQ.jeu = null; enqDessinerJeu(); fermerPleinGP(); jxChoisir("jeux"); jxAllerFouille(); return document.getElementById("gp-piste").dataset.circuit; }).catch(e => String(e)); ok(f === CIR[id], id + " · « Fouiller » ouvre la même carte", f); await X.ctx.close(); } }
(async () => { const b = await chromium.launch(), q = process.argv[2]; for (const k of q ? [q] : Object.keys(SUITES)) await SUITES[k](b); await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\ntout OUI"); process.exit(ko.length ? 1 : 0); })();
