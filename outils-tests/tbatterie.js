/* Test (v21.64, 02/12/2026) · 🔋 la batterie : réglage « 🔋 Animations » (Toutes / Économie / Aucune) et règles de la piste (js/repos.js, piste.js, js/mouchard.js).
   Vérifie : chaque mode ; en Économie, la piste 2D animée 10 s à l'arrivée puis figée, un toucher hors de la piste ne la réveille pas, un toucher SUR la piste
   la réveille 10 s, une course qui roule sur la page ne la réveille pas (10/12 : seules les voitures roulent), une piste hors de l'écran est en pause ; plein écran toujours animé ; 3D à 30 images/s en Économie
   (60 en Toutes) et arrêtée hors de l'écran ou appli cachée ; le mouchard ne mesure rien quand rien ne bouge ; le tableau des vues au repos (toutes
   sous 5 % du processeur en Économie) ; le réglage gardé au rechargement ; le réglage à 390 px en clair et en sombre ; 0 erreur JS.
   Fausses données uniquement, script.google.com intercepté.
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tbatterie.js   (PORT=…, CAPTURES=dossier, VUES=0 pour sauter le tableau des vues) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), fs = require("fs");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "batterie"); fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m) => { console.log((c ? "OUI " : "NON ") + m); if (!c) ko.push(m); };
const err = [];
const ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

async function page(b, o) {
  o = o || {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", isMobile: true, hasTouch: true, colorScheme: o.theme === "dark" ? "dark" : "light" });
  const p = await ctx.newPage(); p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, accepte: true, ouvert: true, cases: [1, 2], mes: {}, classements: {} }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Devlin" })) }); });
  await p.addInitScript(o2 => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "aventRepart:1", "ecuBandeau:1", "lutinVu:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); }
    localStorage.setItem("versus.avent", "[1,2]"); if (o2.mode && !localStorage.getItem("versus.anim.pose")) { localStorage.setItem("versus.anim", o2.mode); localStorage.setItem("versus.anim.pose", "1"); }
    if (o2.q3d) localStorage.setItem("versus.q3d", o2.q3d); if (o2.theme) localStorage.setItem("versus.theme", o2.theme); }, o);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  return { p, ctx };
}
const cpuDe = async (ctx, p) => { const cdp = await ctx.newCDPSession(p); await cdp.send("Performance.enable");
  return async ms => { const m = async () => (await cdp.send("Performance.getMetrics")).metrics.find(x => x.name === "TaskDuration").value; const a = await m(); await p.waitForTimeout(ms); return Math.round((await m() - a) / (ms / 1000) * 100); }; };
const etat2D = p => p.evaluate(() => { const s = document.querySelector("svg.p2-svg"), pi = document.getElementById("gp-piste");
  return s ? { pause: s.animationsPaused(), dort: s.parentNode.classList.contains("p2-dort"), piDort: !!(pi && pi.classList.contains("p2-dort")), plein: !!s.closest(".gp-plein"), repos: document.body.classList.contains("repos") } : { absente: true }; });
const course2D = () => { ETAT.podium = "gp"; ETAT.gp2d = "1"; allerA("trophees"); rendreTrophees(); };

(async () => {
  const b = await chromium.launch({ args: ARGS });

  /* ---------- 1. Économie (par défaut) : piste 2D ---------- */
  { const { p, ctx } = await page(b);
    ok(await p.evaluate(() => BATTERIE.mode() === "eco" && document.documentElement.classList.contains("anim-eco")), "mode par défaut : Économie");
    await p.evaluate(course2D); await p.waitForTimeout(1500); let e = await etat2D(p);
    const roule = await p.evaluate(() => GP_INST.api.enCours());   // v24.65 : la course part toute seule → décor figé dès le départ ; sinon animé 5 s
    ok(!e.absente && (roule ? e.pause && e.dort && e.piDort : !e.pause && !e.dort && !e.piDort), "Économie · arrivée sur la course : décor " + (roule ? "figé (la course roule) " : "animé ") + JSON.stringify(e));
    await p.waitForTimeout(5500); e = await etat2D(p);
    ok(e.pause && e.dort && e.piDort, "Économie · après 5 s : décor figé (SMIL en pause, têtes et effets en pause) " + JSON.stringify(e));
    ok(await p.evaluate(() => { const s = document.querySelector("svg.p2-svg"); return s.querySelectorAll("*").length > 50 && s.getBoundingClientRect().height > 100; }), "Économie · figé mais complet : la piste reste dessinée");
    // toucher HORS de la piste (titre, classement, défilement) : la piste reste figée
    await p.evaluate(() => { const v = document.getElementById("v-trophees"), cible = [...v.querySelectorAll("h2, h3, p, .gp-vues2, .gp-st")].find(x => !x.closest("#gp-scene")) || v;
      ["pointerdown", "touchstart"].forEach(t => cible.dispatchEvent(new (t === "pointerdown" ? PointerEvent : Event)(t, { bubbles: true }))); window.scrollBy(0, 40); });
    await p.waitForTimeout(1500); e = await etat2D(p);
    ok(e.pause && e.dort, "Économie · un toucher hors de la piste ne la réveille pas " + JSON.stringify(e));
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
    // toucher SUR la piste : 10 s de décor animé
    const r = await p.evaluate(() => { const s = document.getElementById("gp-scene").getBoundingClientRect(); return { x: s.left + s.width * .5, y: s.top + Math.min(s.height * .25, 60) }; });
    await p.touchscreen.tap(r.x, r.y); await p.waitForTimeout(300); e = await etat2D(p);
    ok(!e.pause && !e.dort && !e.piDort, "Économie · un toucher sur la piste la réveille " + JSON.stringify(e));
    await p.waitForTimeout(3200); e = await etat2D(p);
    ok(!e.pause, "Économie · … encore animée 3,5 s après " + JSON.stringify(e));
    await p.waitForTimeout(2800); e = await etat2D(p);
    ok(e.pause && e.dort, "Économie · … figée de nouveau après 5 s " + JSON.stringify(e));
    // une course qui roule (10/12, Théo) : le décor reste figé, seules les voitures roulent (fluidité, batterie) ; elles arrivent à leur place
    await p.evaluate(() => { const a = GP_INST.api, c = a.courant(), f = {}; Object.keys(c).forEach(k => f[k] = (c[k] || 0) + .3); window.__but = f; a.jouer(c, f, 3000); });
    await p.waitForTimeout(400); e = await etat2D(p);
    ok(e.pause && e.piDort && await p.evaluate(() => GP_INST.api.enCours()), "Économie · une course qui roule sur la page (hors des 5 s) : décor figé, voitures en route " + JSON.stringify(e));
    await p.waitForTimeout(3000);
    ok(await p.evaluate(() => { const c = GP_INST.api.courant(); return !GP_INST.api.enCours() && Object.keys(window.__but).every(k => Math.abs(c[k] - window.__but[k]) < 1e-9); }), "Économie · … les voitures sont arrivées à leur place");
    await p.waitForTimeout(4500); e = await etat2D(p);
    ok(e.pause, "Économie · course finie (hors des 10 s) : décor figé " + JSON.stringify(e));
    // une course de 20 s regardée sur la page, sans toucher : jamais de repos ; les bulles de points de l'arrivée sont visibles
    await p.evaluate(() => { document.dispatchEvent(new Event("touchstart")); const a = GP_INST.api, c = a.courant(), f = {}; Object.keys(c).forEach(k => f[k] = (c[k] || 0) + .5);
      a.jouerScenario(e => { const o = {}; Object.keys(c).forEach(k => o[k] = (c[k] || 0) + (f[k] - (c[k] || 0)) * e); return o; }, 20000, () => { window.__fin = true; }); });
    let rep = false; for (let i = 0; i < 20; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => document.body.classList.contains("repos"))) rep = true; }
    ok(!rep, "Économie · une course de 20 s regardée sans toucher : jamais de mode repos");
    await p.evaluate(() => { const st = document.querySelector("#gp-piste .gp-st") || document.getElementById("gp-piste"); const b = document.createElement("span"); b.className = "gp-pop"; b.textContent = "+6 pts"; st.appendChild(b); });
    await p.waitForTimeout(1800);
    const bul = await p.evaluate(() => { const b = document.querySelector("#gp-piste .gp-pop"); return { op: b ? +getComputedStyle(b).opacity : -1, repos: document.body.classList.contains("repos") }; });
    ok(bul.op > .95 && !bul.repos, "Économie · bulles de points de l'arrivée visibles (opacité 1), pas de repos tant qu'elles sont là " + JSON.stringify(bul));
    await p.evaluate(() => document.querySelectorAll("#gp-piste .gp-pop").forEach(x => x.remove()));
    // une piste hors de l'écran est en pause, même pendant ses 10 s
    await p.evaluate(() => BATTERIE.toucherPiste()); await p.waitForTimeout(200);
    await p.evaluate(() => { const s = document.querySelector("svg.p2-svg"); window.scrollTo(0, s.getBoundingClientRect().bottom + scrollY + 60); }); await p.waitForTimeout(1300);
    e = await p.evaluate(() => { const s = document.querySelector("svg.p2-svg"), r = s.getBoundingClientRect(); return { hors: r.bottom < 0 || r.top > innerHeight, pause: s.animationsPaused() }; });
    ok(!e.hors || e.pause, "Économie · piste sortie de l'écran : en pause " + JSON.stringify(e));
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600);
    // plein écran : toujours animé
    await p.evaluate(() => { const bt = document.querySelector("#gp-plein-gros, #gp-plein"); if (bt) bt.click(); }); await p.waitForTimeout(12500); e = await etat2D(p);
    ok(e.plein && !e.pause && !e.dort, "Économie · plein écran : décor animé, même après 12 s sans toucher " + JSON.stringify(e));
    ok(!e.repos, "Économie · plein écran : jamais de mode repos");
    await p.evaluate(() => { const a = GP_INST.api, c = a.courant(), f = {}; Object.keys(c).forEach(k => f[k] = (c[k] || 0) + .3); a.jouer(c, f, 3000); }); await p.waitForTimeout(500); e = await etat2D(p);
    ok(e.plein && e.pause && e.dort, "Économie · plein écran, une course roule : décor figé " + JSON.stringify(e));
    await p.waitForTimeout(4200); e = await etat2D(p); ok(e.plein && !e.pause, "Économie · plein écran, course finie : le décor repart " + JSON.stringify(e));
    await p.evaluate(() => { if (typeof fermerPleinGP === "function") fermerPleinGP(); }); await p.waitForTimeout(1500); e = await etat2D(p);
    ok(!e.plein && e.pause, "Économie · plein écran fermé : la piste de la page est figée " + JSON.stringify(e));
    // la page de la course au repos (mode repos atteint) : presque rien
    await p.waitForFunction(() => document.body.classList.contains("repos"), null, { timeout: 40000 }).catch(() => null);
    const cpu = await cpuDe(ctx, p); await p.waitForTimeout(500); const c = await cpu(5000);
    ok(c < 5, "Économie · page de la course 2D au repos : " + c + " % du processeur (< 5 %)");
    await ctx.close(); }

  /* ---------- 2. Toutes : tout bouge tout le temps, pas de repos ---------- */
  { const { p, ctx } = await page(b, { mode: "complet" });
    await p.evaluate(course2D); await p.waitForTimeout(22500); const e = await etat2D(p);
    ok(!e.pause && !e.dort && !e.piDort && !e.repos, "Toutes · 22 s sans toucher : piste animée, pas de mode repos " + JSON.stringify(e));
    await ctx.close(); }

  /* ---------- 3. Aucune : tout le décor figé, sans rien faire disparaître ---------- */
  { const { p, ctx } = await page(b, { mode: "aucune" });
    await p.evaluate(course2D); await p.waitForTimeout(2500); const e = await etat2D(p);
    ok(e.pause && e.dort && e.piDort, "Aucune · piste figée dès l'arrivée " + JSON.stringify(e));
    const inf = await p.evaluate(() => document.getAnimations().filter(a => { const t = a.effect && a.effect.getTiming && a.effect.getTiming(); return t && t.iterations === Infinity && a.playState === "running" && !(a.effect.target && a.effect.target.closest && a.effect.target.closest(".av-case, .gp-plein")); }).length);
    ok(inf === 0, "Aucune · plus aucune animation décorative sans fin en marche (" + inf + ")");
    ok(await p.evaluate(() => { const s = document.querySelector("svg.p2-svg"), t = document.querySelector(".gp-tags3 .tete"); const sansTetes = document.getElementById("gp-piste").classList.contains("p2-sans-tetes"); return s.getBoundingClientRect().height > 100 && (!t || sansTetes || t.getBoundingClientRect().width > 0); }), "Aucune · tout reste affiché (piste, têtes ; en 2D, les têtes sont dans le décor)");
    // un jeu reste fluide : la case de l'Avent ouverte n'est jamais figée par le réglage
    await p.evaluate(() => { allerA("classement"); ouvrirAvent(); ouvrirCaseAvent(2); }); await p.waitForTimeout(2500);
    const j = await p.evaluate(() => { const c = document.querySelector(".av-case"); if (!c) return { absente: true }; const l = document.getAnimations().filter(a => a.effect && a.effect.target && c.contains(a.effect.target)); return { n: l.length, figees: l.filter(a => a.playState === "paused").length, repos: document.body.classList.contains("repos") }; });
    ok(!j.absente && j.figees === 0 && !j.repos, "Aucune · une case de l'Avent ouverte (un jeu) : rien n'y est figé " + JSON.stringify(j));
    await ctx.close(); }

  /* ---------- 3b. v24.08 : après un défilement, le décor endormi reste endormi (la pause du défilement ne doit pas contourner les règles de la feuille de style) ---------- */
  { const { p, ctx } = await page(b, { mode: "eco" });
    await p.evaluate(() => { ETAT.podium = "gp"; allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(2500);
    for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 250); await p.waitForTimeout(80); }
    await p.waitForTimeout(800);
    await p.waitForFunction(() => document.body.classList.contains("repos"), null, { timeout: 40000 }).catch(() => null); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { let piste = 0, total = 0, reste = 0; document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if (!t || !t.closest || a.playState !== "running") return; total++; if (t.closest(".p2-dort")) piste++; });
      document.querySelectorAll("main [style*='animation-play-state']").forEach(() => reste++); return { piste, total, reste, repos: document.body.classList.contains("repos") }; });
    ok(r.repos && r.piste === 0 && r.reste === 0, "Économie · après un défilement, le décor endormi ne tourne plus et aucun style « en pause » ne reste " + JSON.stringify(r));
    await ctx.close(); }

  /* ---------- 4. Course 3D : 30 images/s en Économie, 60 en Toutes ; arrêtée hors de l'écran et appli cachée ; mouchard ---------- */
  { const { p, ctx } = await page(b, { q3d: "leger" });
    await p.evaluate(() => { ETAT.podium = "gp"; ETAT.gp2d = "0"; allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(2500);
    const type = await p.evaluate(() => GP_INST && GP_INST.api.type);
    if (type !== "3d") ok(false, "course 3D montée (" + type + ")");
    else {
      // horloge d'écran simulée (60 Hz) : la toile logicielle du test est trop lente pour un vrai 60 i/s ; on compte les images dessinées par seconde d'écran
      const ips = mode => p.evaluate(async mode => {
        BATTERIE.choisir(mode); const a = GP_INST.api, c = a.courant(), f = {}; Object.keys(c).forEach(k => f[k] = (c[k] || 0) + 2);
        const q = [], raf0 = window.requestAnimationFrame; window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
        await new Promise(r => setTimeout(r, 300)); a.jouer(c, f, 60000);
        let t = performance.now(); const pas = async () => { t += 1000 / 60; q.splice(0).forEach(cb => { try { cb(t); } catch (e) { } }); await new Promise(r => setTimeout(r, 0)); };
        for (let i = 0; i < 6; i++) await pas();
        const i0 = a.images(); for (let i = 0; i < 60; i++) await pas(); const n = a.images() - i0;
        window.requestAnimationFrame = raf0; q.splice(0).forEach(cb => raf0(cb)); a.placer(f); return n; }, mode);
      const eco = await ips("eco"), comp = await ips("complet");
      ok(eco >= 28 && eco <= 31, "3D · Économie : " + eco + " images dessinées pour 1 s d'écran à 60 Hz (30 attendues)");
      ok(comp >= 57, "3D · Toutes : " + comp + " images pour 1 s d'écran à 60 Hz (60 attendues)");
      await p.evaluate(() => BATTERIE.choisir("eco"));
      // hors de l'écran : plus aucune image, même pendant une course
      await p.evaluate(() => { const a = GP_INST.api, c = a.courant(), f = {}; Object.keys(c).forEach(k => f[k] = (c[k] || 0) + 1); a.jouer(c, f, 20000); }); await p.waitForTimeout(600);
      await p.evaluate(() => { document.body.style.paddingBottom = "1400px"; const cv = document.querySelector("#gp-scene canvas"); window.scrollTo(0, cv.getBoundingClientRect().bottom + scrollY + 80); });   // 17/12/2026 : la page est devenue plus courte que l'écran + la toile : on rallonge pour pouvoir vraiment la sortir de l'écran await p.waitForTimeout(800);
      let i1 = await p.evaluate(() => GP_INST.api.images()); await p.waitForTimeout(1500); let i2 = await p.evaluate(() => GP_INST.api.images());
      const hors = await p.evaluate(() => GP_INST.api.horsEcran());
      ok(hors && i2 === i1, "3D · toile hors de l'écran : rendu arrêté (" + (i2 - i1) + " image en 1,5 s, course en cours)");
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1200); i1 = await p.evaluate(() => GP_INST.api.images());
      ok(i1 > i2, "3D · de retour à l'écran : le rendu reprend");
      // appli cachée
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
      await p.waitForTimeout(800); i1 = await p.evaluate(() => GP_INST.api.images()); await p.waitForTimeout(1500); i2 = await p.evaluate(() => GP_INST.api.images());
      ok(i2 === i1, "3D · appli cachée : rendu arrêté (" + (i2 - i1) + " image en 1,5 s)");
      await p.evaluate(() => { delete document.visibilityState; delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); GP_INST.api.placer(GP_INST.api.courant()); });
      // au repos : la 3D s'endort, le mouchard ne mesure plus
      await p.waitForTimeout(16000);
      const m = await p.evaluate(() => ({ anime: GP_INST.api.anime(), mesure: Mouchard._P.ec }));
      ok(!m.anime && !m.mesure, "3D · Économie, 15 s sans toucher : rendu endormi et mouchard arrêté " + JSON.stringify(m));
      await p.waitForFunction(() => document.body.classList.contains("repos"), null, { timeout: 40000 }).catch(() => null);
      const cpu = await cpuDe(ctx, p); const c = await cpu(5000);
      ok(c < 5, "3D · page de la course 3D au repos : " + c + " % du processeur (< 5 %)");
    }
    await ctx.close(); }

  /* ---------- 5. le réglage : gardé au rechargement, 390 px clair et sombre ---------- */
  { const { p, ctx } = await page(b, { dsf: 2 });
    await p.evaluate(() => ouvrirReglages("regl-anim")); await p.waitForTimeout(500);
    ok(await p.evaluate(() => { const b = document.querySelector('[data-anim="eco"]'); return !!b && b.getAttribute("aria-pressed") === "true"; }), "Réglage · « Économie » coché par défaut");
    await p.click('[data-anim="aucune"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => localStorage.getItem("versus.anim") === "aucune" && document.documentElement.classList.contains("anim-aucune")), "Réglage · « Aucune » choisi et gardé sur l'appareil");
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.evaluate(() => ouvrirReglages("regl-anim")); await p.waitForTimeout(400);
    ok(await p.evaluate(() => BATTERIE.mode() === "aucune" && document.querySelector('[data-anim="aucune"]').getAttribute("aria-pressed") === "true"), "Réglage · gardé au rechargement");
    await p.click('[data-anim="complet"]'); await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes);
    ok(await p.evaluate(() => BATTERIE.mode() === "complet"), "Réglage · « Toutes » gardé au rechargement");
    await p.evaluate(() => BATTERIE.choisir("eco"));
    await ctx.close(); }
  for (const theme of ["light", "dark"]) {
    const { p, ctx } = await page(b, { dsf: 2, theme });
    await p.evaluate(() => ouvrirReglages("regl-anim")); await p.waitForTimeout(300);
    await p.click("[data-anim-aide]"); await p.waitForTimeout(200);
    if (theme === "light") { const rep = await p.evaluate(() => { document.getElementById("reglages").hidden = true; document.getElementById("btn-reglages").click(); const h = document.getElementById("anim-aide").hidden; document.querySelector("#regl-confort > h4").click(); return h; });   // 10/12 : Confort replié à l'ouverture, on le déplie
      ok(rep, "Réglage · la phrase d'aide se replie à la réouverture des Réglages"); await p.click("[data-anim-aide]"); await p.waitForTimeout(200); }
    const g = await p.evaluate(() => { const c = document.getElementById("regl-anim"); c.scrollIntoView({ block: "center" }); const r = c.getBoundingClientRect(), a = document.getElementById("anim-aide");
      const debord = [...c.querySelectorAll("*")].some(x => { const q = x.getBoundingClientRect(); return q.right > innerWidth + .5 || q.left < -.5; });
      return { w: r.width, aide: !a.hidden && a.getBoundingClientRect().height > 20, debord, chips: [...c.querySelectorAll("[data-anim]")].map(x => x.textContent.trim()), scroll: document.documentElement.scrollWidth <= innerWidth }; });
    ok(g.aide && !g.debord && g.chips.join() === "Toutes,Économie,Aucune", "Réglage · 390 px " + (theme === "light" ? "clair" : "sombre") + " : 3 choix, phrase d'aide sous le « ? », rien ne déborde " + JSON.stringify(g));
    await p.waitForTimeout(200);
    const f = path.join(OUT, "reglage-animations-390-" + (theme === "light" ? "clair" : "sombre") + ".png");
    const box = await p.evaluate(() => { const r = document.getElementById("regl-anim").getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 70), width: innerWidth, height: Math.min(innerHeight - Math.max(0, r.top - 70), r.height + 140) }; });
    await p.screenshot({ path: f, clip: box }); console.log("  capture : " + f);
    await ctx.close();
  }

  /* ---------- 6. le tableau des vues au repos (Économie) : toutes sous 5 % ---------- */
  if (process.env.VUES !== "0") {
    const VUES = [
      ["classement", () => allerA("classement")], ["mois", () => allerA("mois")], ["fiche (vitrine)", () => ouvrirFicheDe("Kévin")],
      ["course 2D", () => { ETAT.podium = "gp"; ETAT.gp2d = "1"; allerA("trophees"); rendreTrophees(); }],
      ["course 3D", () => { ETAT.podium = "gp"; ETAT.gp2d = "0"; allerA("trophees"); rendreTrophees(); }],
      ["stand", () => { ETAT.gp2d = "1"; ETAT.podium = "stand"; allerA("trophees"); rendreTrophees(); }],
      ["écurie", () => { ETAT.podium = "ecurie"; allerA("trophees"); rendreTrophees(); }],
      ["moi", () => allerA("moi")], ["avent fermé", () => { allerA("classement"); ouvrirAvent(); }]];
    const t = [];
    for (const [nom, f] of VUES) {
      const { p, ctx } = await page(b); await p.waitForTimeout(1000);
      await p.evaluate("(" + f.toString() + ")()"); const t0 = Date.now();
      const cpu = await cpuDe(ctx, p); const actif = await cpu(5000);
      await p.waitForFunction(() => document.body.classList.contains("repos"), null, { timeout: 40000 }).catch(() => null);
      await p.waitForTimeout(Math.max(1500, 16000 - (Date.now() - t0))); const repos = await cpu(6000);   // au repos = mode repos atteint ET au moins 16 s sans toucher (le décor de la course a 10 s)
      t.push({ vue: nom, "actif (5 premières s)": actif + " %", "au repos": repos + " %" }); await ctx.close();
      ok(repos < 5, "Vue « " + nom + " » au repos : " + repos + " % du processeur (< 5 %)");
    }
    console.table(t);
  }

  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 5)));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
