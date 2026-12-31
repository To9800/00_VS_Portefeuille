/* Test (10/12/2026, Théo) · la carte 2D de la course (Podium › Bourse › Course, « L'atelier du Père Noël ») en fin de course :
   1. le décor de la carte se fige (🔋 Économie) mais les VOITURES (et les têtes qui les suivent) roulent jusqu'au bout : à l'arrivée, chaque voiture
      est exactement à sa place finale ; le décor reste figé pendant et après la course (horloge des animations du décor arrêtée) ;
   2. les têtes des pilotes ne recouvrent jamais une pastille de place (1 à 5) ni une autre tête : à l'arrivée de la vraie course, et voitures
      groupées en paquet à 8 endroits du circuit (dont la ligne droite de droite) ;
   3. 0 erreur JS ; captures à 390 px (×2), clair et sombre.
   Fausses données uniquement, script.google.com intercepté.
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tcourse2d-fin.js   (PORT=…, CAPTURES=dossier, PREFIXE=avant|apres, THEMES=light,dark) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), fs = require("fs");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "course2d-fin"), PRE = process.env.PREFIXE || "apres";
fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 108, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, "2026-10-28", 980, .01), ligne(202611, "2026-11-28", 1000, .004 + i / 1000), ligne(202612, "2026-12-09", 1010, [.03, .05, .01, -.02, .02][i])] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005], [202612, .01]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };

/** dans la page : rectangles (à l'écran) des pastilles de place et des têtes visibles, et chevauchements */
const MESURE = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const inter = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const pi = document.getElementById("gp-piste"), cadre = R(pi.querySelector("#gp-scene") || pi);
  const cars = [...document.querySelectorAll("svg.p2-svg .p2-car")].map(g => { const m = g.firstElementChild, t = g.querySelector("text"); return { rang: t ? t.textContent : "?", r: R(m) }; });
  const tetes = [...document.querySelectorAll("#gp-piste .gp-t3")].filter(e => getComputedStyle(e).display !== "none" && +getComputedStyle(e).opacity > .05 && +(e.style.opacity === "" ? 1 : e.style.opacity) > .05).map(e => ({ n: e.dataset.gpt3, r: R(e) }));
  const coll = [];
  tetes.forEach(a => cars.forEach(c => { const s = inter(a.r, c.r); if (s > 1) coll.push("tête " + a.n + " sur pastille " + c.rang + " (" + Math.round(s) + " px²)"); }));
  tetes.forEach((a, i) => tetes.slice(i + 1).forEach(b => { const s = inter(a.r, b.r); if (s > 1) coll.push("tête " + a.n + " sur tête " + b.n + " (" + Math.round(s) + " px²)"); }));
  const dehors = tetes.filter(a => a.r.l < cadre.l - 1 || a.r.r > cadre.r + 1 || a.r.t < cadre.t - 1 || a.r.b > cadre.b + 1).map(a => a.n);
  const taille = tetes.length ? Math.round(Math.max(...tetes.map(a => a.r.r - a.r.l))) : 0;
  return { coll, n: tetes.length, cars: cars.length, dehors, taille };
};

/** capture de la carte seule (remise sous l'en-tête, à l'écran) */
async function capture(p, nom) {
  const r = await p.evaluate(() => { const pi = document.getElementById("gp-piste"); window.scrollTo(0, Math.max(0, pi.getBoundingClientRect().top + scrollY - 90)); const q = pi.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: Math.min(q.height, 844 - q.top) }; });
  await p.waitForTimeout(350); await p.screenshot({ path: nom, clip: r });
}
async function ouvrir(b, theme) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, isMobile: true, colorScheme: theme });
  const p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date("2026-12-10T10:00:00") }); await p.clock.resume();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" ? { ok: true, ouvert: false } : ["mj", "ver", "avent", "aventCase", "ecurie"].includes(c.action) ? { ok: true } : donnees({ role: "perso", nom: "Théo" })) }); });
  await p.addInitScript(th => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.chauffeFete2026", "versus.aventVies", "versus.aventRepart", "versus.ecuBandeau", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); document.addEventListener("DOMContentLoaded", () => { window.courseLongue = () => false; }); /* la grande course (salle d'attente 2D / 3D) a ses tests : tgrande-course, tcourse-vue */ localStorage.setItem("versus.gp2d", "1"); localStorage.setItem("versus.theme", th === "dark" ? "dark" : "light"); window.VER_SON_OFF = true; }, theme);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  const nettoyer = () => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
  await nettoyer();
  await p.evaluate(() => { ETAT.podium = "gp"; ETAT.gp2d = "1"; allerA("trophees"); rendreTrophees(); });
  await p.waitForSelector("svg.p2-svg", { timeout: 10000 });
  await p.evaluate(() => { const s = document.getElementById("gp-scene"); if (s) window.scrollTo(0, Math.max(0, s.getBoundingClientRect().top + scrollY - 70)); });
  return { ctx, p, err, nettoyer };
}

(async () => {
  const b = await chromium.launch();
  for (const theme of (process.env.THEMES || "light,dark").split(",")) {
    const { ctx, p, err, nettoyer } = await ouvrir(b, theme);
    const T = theme === "dark" ? "sombre" : "clair";
    // 31/12/2026 : la course ne part plus toute seule, on la demande
    await nettoyer(); await p.evaluate(() => { const b = document.querySelector("[data-rideau-go]"); if (b) b.click(); });
    await p.waitForFunction(() => GP_INST && GP_INST.api.type === "2d" && GP_INST.api.enCours(), null, { timeout: 25000 }).catch(() => { });
    await nettoyer();
    const partie = await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours()));
    ok(partie, T + " · la course 2D est partie");
    // pendant la course : relevés toutes les 250 ms (horloge du décor, voitures)
    const rel = [];
    for (let i = 0; i < 80; i++) {
      const r = await p.evaluate(() => { const sv = document.querySelector("svg.p2-svg"), a = GP_INST && GP_INST.api, c = a ? a.courant() : {};
        return { en: !!(a && a.enCours()), pause: sv.animationsPaused(), horloge: sv.getCurrentTime(), dort: document.getElementById("gp-piste").classList.contains("p2-dort") || BATTERIE.defile(), somme: Object.values(c).reduce((s, v) => s + v, 0) }; });
      rel.push(r); if (!r.en) break; await p.waitForTimeout(250);
    }
    const enCourse = rel.filter(r => r.en), figes = enCourse.filter(r => r.pause && r.dort);
    let bougeFige = 0; for (let i = 1; i < enCourse.length; i++) if (enCourse[i].pause && enCourse[i - 1].pause && enCourse[i].somme > enCourse[i - 1].somme + 1e-6) bougeFige++;
    ok(figes.length >= enCourse.length - 2 && enCourse.length > 5, T + " · pendant la course, le décor de la carte reste figé (SMIL en pause, têtes et effets en pause)", { relevés: enCourse.length, figés: figes.length });
    ok(bougeFige >= 5, T + " · décor figé, les voitures roulent quand même (elles avancent entre deux relevés)", { pas: bougeFige });
    const hor = enCourse.filter(r => r.pause).map(r => r.horloge);
    ok(hor.length > 2 && Math.max(...hor) - Math.min(...hor) < .05, T + " · l'horloge des animations du décor ne tourne pas pendant la course", hor.slice(0, 3).concat(hor.slice(-2)));
    await p.waitForFunction(() => GP_INST && !GP_INST.api.enCours(), null, { timeout: 30000 });
    await p.waitForTimeout(700); await nettoyer();
    const fin = await p.evaluate(() => { const a = GP_INST.api, c = a.courant(), F = GP_SCEN && GP_SCEN.scen ? GP_SCEN.scen(1) : null;
      return { ecart: F ? Math.max(...Object.keys(F).map(n => Math.abs((c[n] || 0) - F[n]))) : null, sv: document.querySelector("svg.p2-svg").animationsPaused() }; });
    ok(fin.ecart !== null && fin.ecart < 1e-6, T + " · à l'arrivée, chaque voiture est exactement à sa place finale", fin);
    await p.waitForTimeout(1200); await p.waitForFunction(() => !BATTERIE.defile(), null, { timeout: 8000 }); await p.waitForTimeout(300);   // l'arrivée redessine la page et la fait défiler : on juge une fois le geste fini
    const h1 = await p.evaluate(() => document.querySelector("svg.p2-svg").getCurrentTime()); await p.waitForTimeout(1500);
    const h2 = await p.evaluate(() => ({ t: document.querySelector("svg.p2-svg").getCurrentTime(), dort: document.getElementById("gp-piste").classList.contains("p2-dort") }));
    ok(Math.abs(h2.t - h1) < .05 && h2.dort, T + " · après l'arrivée, le décor reste figé", { h1, h2 });
    // 2. aucune tête sur une pastille : la vraie arrivée
    const m0 = await p.evaluate(MESURE);
    ok(m0.n === 0 && m0.cars === 5, T + " · arrivée : aucune tête sur la piste (10/12, Théo : elles restent dans le décor), les 5 voitures et leur place", m0);
    const deco = await p.evaluate(() => [...document.querySelectorAll("svg.p2-svg .p2-portrait")].map(e => getComputedStyle(e).boxShadow));
    ok(deco.length === 5 && deco.every(b => /rgb/.test(b)), T + " · les 5 portraits du décor portent un anneau à la couleur de leur voiture", deco);
    ok(!m0.dehors.length, T + " · arrivée : aucune tête ne sort de la carte", m0.dehors);
    await capture(p, path.join(OUT, PRE + "-arrivee-" + T + ".png"));
    // voitures groupées en paquet à 8 endroits du circuit (comme une arrivée serrée) : place, têtes rangées, mesure
    const paquets = [];
    for (let k = 0; k < 8; k++) {
      await p.evaluate(k => { const a = GP_INST.api, c = a.courant(), lead = Math.floor(Math.max(...Object.values(c))) + k / 8, o = {};
        Object.keys(c).forEach((n, j) => { o[n] = lead - j * .012; }); a.placer(o); }, k);
      await p.waitForTimeout(550);   // les têtes glissent à leur place (0,3 s)
      const m = await p.evaluate(MESURE); paquets.push({ k, m });
      if (k === 2 || k === 3) await capture(p, path.join(OUT, PRE + "-paquet" + k + "-" + T + ".png"));
    }
    const mauvais = paquets.filter(x => x.m.n !== 0 || x.m.cars !== 5);
    ok(!mauvais.length, T + " · voitures groupées (8 endroits du circuit) : aucune tête sur la piste, les 5 pastilles visibles", mauvais.map(x => ({ k: x.k, n: x.m.n, cars: x.m.cars })));
    ok(!err.length, T + " · 0 erreur JS", err);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTOUT OUI");
  process.exit(ko.length ? 1 : 0);
})();
