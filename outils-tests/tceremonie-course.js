/* Test v22.18 (Théo, 05/12/2026) · grande course : « pas les bulles pendant la course, seulement les couleurs des voitures ; les bulles à la fin ; la course est saccadée »
   A. 2D (390 px, sombre puis clair) : pendant la course, aucune bulle de joueur (seulement les voitures, chacune à sa couleur, la mienne avec son halo) ;
      à l'arrivée (v22.71), toujours aucune bulle : les voitures avec leur place = classement final ; jamais un montant (€).
   B. fluidité (2D, processeur ralenti ×4) : la moitié des images en ~16 ms (60 images/s) ; au plus 3 images de plus de 50 ms pendant la course (hors départ et arrivée).
   C. 3D : même règle (pas de bulle pendant la course, bulles à l'arrivée, sans recouvrement), rien de cassé.
   D. « animations réduites » (prefers-reduced-motion, 2D) : l'arrivée s'affiche quand même (voitures + places), sans erreur.
   E. v22.19 (Théo, 05/12 : « des dépassements après la ligne, c'est bizarre ») · mesuré image par image, en 2D (sombre et clair) et en 3D :
      les voitures passent la ligne dans l'ordre exact du classement final, et après que la 1re l'a passée, plus aucun échange de place jusqu'à l'arrêt.
      Captures : avant la ligne, au passage de la ligne, à l'arrêt.
   v22.71 (Théo, 10/12/2026, confirmé le 10/12 : « pour la carte 2D, fais pareil partout ») · en 2D, plus AUCUNE tête/bulle sur la piste, ni en course
      ni à l'arrivée (les têtes sont dans le décor de la case) : A et D contrôlent donc à l'arrivée 2D « aucune bulle visible, les 5 voitures dans le cadre,
      chacune avec sa place 1 à 5 = classement final, 0 erreur » (et non plus « une bulle par joueur »). La 3D garde ses bulles à l'arrivée (C inchangé).
   Fausses données (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tceremonie-course.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ceremonie"); require("fs").mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8771;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 108, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, "2026-10-28", 980, .01), ligne(202611, "2026-11-28", 1000, .004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));

/** ouvre l'aperçu admin de la grande course jusqu'à la salle d'attente, choisit 2D/3D et lance « ici » (sans plein écran) ; renvoie la page */
async function lancer(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.scheme || "dark", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  // pas d'horloge figée ici : elle remplace les images de l'animation par des minuteries et fausserait la mesure de fluidité (la date du jour suffit : aperçu admin)
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); const lecture = !c.action || !["mj", "ver", "tresors", "tickets", "avent", "ecurie", "carte", "prono", "rival", "vote", "duel", "releve"].includes(c.action);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : lecture ? donnees({ role: "admin" }) : { ok: true }) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gp2d", "1"); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  await p.evaluate(() => { ETAT.gp2d = "1"; garder(); apercuRideau(); }); await p.waitForTimeout(900); await nettoyer(p);
  await p.click("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1500); await nettoyer(p);
  await p.click("[data-rideau-go]"); await p.waitForTimeout(1500);
  await p.click('[data-gc-mode="' + o.mode + '"]');
  let cdp = null; if (o.cpu) { cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: o.cpu }); }
  await p.evaluate(() => { window.__f = []; let l = 0; const f = t => { if (GP_HORLOGE) { if (l) window.__f.push([t - GP_HORLOGE.t0, t - l]); } l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  if (o.pos) await p.evaluate(() => { window.__pos = []; const f = () => { const a = GP_INST && GP_INST.api; if (GP_HORLOGE && a && a.enCours()) window.__pos.push(a.courant()); requestAnimationFrame(f); }; requestAnimationFrame(f); });   // E : les positions (en tours) de chaque voiture, à chaque image
  await p.click('[data-gc-go="ici"]');
  if (o.reduit) await p.waitForFunction(() => document.getElementById("gp-piste").classList.contains("gc-arr"), null, { timeout: 30000 });   // animations réduites : la course saute tout de suite à l'arrivée
  else await p.waitForFunction(() => !!GP_HORLOGE && GP_INST && GP_INST.api.enCours(), null, { timeout: 30000 });
  return { ctx, p, err, cdp };
}
const cap = async (p, nom) => { await p.evaluate(() => document.getElementById("gp-piste").scrollIntoView({ block: "center" })); await p.screenshot({ path: OUT + "/" + nom + ".png" }); };
const attendreT = (p, ms) => p.waitForFunction(m => GP_HORLOGE && performance.now() - GP_HORLOGE.t0 > m, ms, { timeout: 90000 });
const attendreTete = (p, x) => p.waitForFunction(x => { const a = GP_INST && GP_INST.api; if (!a || !a.enCours()) return true; const c = a.courant(); return Math.max(...Object.values(c)) >= x; }, x, { timeout: 90000 });
/** E · la ligne, image par image : ordre de passage = classement final ; après le passage du 1er, aucun échange de place jusqu'à l'arrêt */
const ligneOrdre = p => p.evaluate(() => { const L = TOURS_GP, F = window.__pos || [], G = (APERCU_RIDEAU && APERCU_RIDEAU.G) || {}, noms = Object.keys(F[0] || {});
  const arr = (APERCU_RIDEAU && APERCU_RIDEAU.arr) || [], passe = {}; let k1 = -1, echanges = 0, ex = null, prec = null;
  F.forEach((c, k) => { noms.forEach(n => { if (passe[n] === undefined && c[n] >= L) passe[n] = [k, -c[n]]; }); if (k1 < 0 && noms.some(n => c[n] >= L)) k1 = k;
    const ord = noms.slice().sort((a, b) => c[b] - c[a]);
    if (k1 >= 0 && prec) { for (let i = 0; i < ord.length; i++) for (let j = i + 1; j < ord.length; j++) { const a = ord[i], b = ord[j]; if (G[a] !== G[b] && prec[b] > prec[a] + 1e-9 && c[a] > c[b] + 1e-9) { echanges++; if (!ex) ex = { image: k, double: a, double2: b }; } } }
    prec = c; });
  const ordrePassage = noms.filter(n => passe[n]).sort((a, b) => passe[a][0] - passe[b][0] || passe[a][1] - passe[b][1]);
  const respecte = ordrePassage.length === noms.length && ordrePassage.every((n, k) => k === 0 || (G[ordrePassage[k - 1]] || 0) >= (G[n] || 0));
  return { images: F.length, imageLigne: k1, ordrePassage: ordrePassage.join(","), classement: arr.join(","), respecte, echanges, ex }; });
const attendreFin = p => p.waitForFunction(() => !(GP_INST && GP_INST.api.enCours()), null, { timeout: 120000 });
/** pendant la course : bulles et voitures */
const enCourse = p => p.evaluate(() => { const pi = document.getElementById("gp-piste"), tags = pi.querySelector(".gp-tags3");
  const vis = [...pi.querySelectorAll(".gp-t3")].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && s.visibility !== "hidden" && +s.opacity > 0.05; });
  const cars = [...pi.querySelectorAll(".p2-car")], coul = cars.map(c => { const k = c.querySelector("circle[fill]:not([fill='none'])") || c.querySelector("[fill]"); return k ? k.getAttribute("fill") : ""; });
  return { roule: pi.classList.contains("gc-roule"), bulles: vis.length, tagsCaches: !tags || getComputedStyle(tags).display === "none", cars: cars.length, couleurs: new Set(coul.filter(Boolean)).size, ici: pi.querySelectorAll(".p2-car.ici").length, type: GP_INST.api.type }; });
/** à l'arrivée : une bulle par joueur, numérotée, sans recouvrement, dans le cadre */
/** v22.71 · à l'arrivée en 2D : aucune bulle/tête sur la piste ; les voitures visibles, dans le cadre, chacune avec sa place (1 à 5) = le classement final */
const aLArrivee2D = p => p.evaluate(() => { const pi = document.getElementById("gp-piste"), R = pi.getBoundingClientRect();
  const bulles = [...pi.querySelectorAll(".gp-t3")].filter(e => { const s = getComputedStyle(e); return e.getBoundingClientRect().width > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; }).length;
  const norm = c => { const d = document.createElement("i"); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
  const coulNom = {}; D.personnes.forEach(x => { coulNom[norm(couleurReelle(couleur(x.nom)))] = x.nom; });
  const cars = [...pi.querySelectorAll(".p2-car")].map(c => { const r = c.getBoundingClientRect(), s = getComputedStyle(c), k = c.querySelector("circle[fill]:not([fill='none'])");
    return { nom: k ? coulNom[norm(k.getAttribute("fill"))] || "?" : "?", rg: ((c.querySelector("text") || {}).textContent || "").trim(), vis: r.width > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.5,
      dedans: r.left >= R.left - 1 && r.right <= R.right + 1 && r.top >= R.top - 1 && r.bottom <= R.bottom + 1 }; });
  const arr = (APERCU_RIDEAU && APERCU_RIDEAU.arr) || [], parPlace = cars.slice().sort((a, b) => a.rg - b.rg).map(c => c.nom);
  return { arr: pi.classList.contains("gc-arr"), roule: pi.classList.contains("gc-roule"), bulles, cars: cars.length, visibles: cars.filter(c => c.vis).length, horsCadre: cars.filter(c => !c.dedans).length,
    places: cars.map(c => c.rg).sort().join(","), parPlace: parPlace.join(","), classement: arr.join(","), euro: /€/.test(pi.textContent) }; });
const aLArrivee = p => p.evaluate(() => { const pi = document.getElementById("gp-piste"), R = pi.getBoundingClientRect();
  const vis = [...pi.querySelectorAll(".gp-t3")].filter(e => { const s = getComputedStyle(e); return e.getBoundingClientRect().width > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.5; });
  const bx = vis.map(e => e.getBoundingClientRect()); let rec = 0, horsCadre = 0;
  for (let i = 0; i < bx.length; i++) { const a = bx[i]; if (a.left < R.left - 1 || a.right > R.right + 1 || a.top < R.top - 1 || a.bottom > R.bottom + 1) horsCadre++;
    for (let j = i + 1; j < bx.length; j++) { const c = bx[j], w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 1 && h > 1) rec++; } }
  const places = vis.map(e => (e.querySelector(".gp-rg") || {}).textContent || "").filter(Boolean).sort().join(",");
  return { arr: pi.classList.contains("gc-arr"), roule: pi.classList.contains("gc-roule"), bulles: vis.length, recouvrements: rec, horsCadre, places, euro: /€/.test(pi.textContent) }; });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  // A. 2D, sombre puis clair, avec les captures (début, milieu, arrivée)
  for (const scheme of ["dark", "light"]) {
    const { ctx, p, err } = await lancer(b, { mode: "2d", scheme, pos: true });
    await attendreT(p, 2000); await cap(p, "2d-390-" + scheme + "-1-debut");
    await attendreT(p, 12500); const m = await enCourse(p); await cap(p, "2d-390-" + scheme + "-2-milieu");
    await attendreTete(p, 1.93); await cap(p, "2d-390-" + scheme + "-4-avant-ligne"); await attendreTete(p, 2); const com = await p.evaluate(() => (document.querySelector("#gp-piste .gp-com") || {}).textContent || ""); await cap(p, "2d-390-" + scheme + "-5-ligne");
    ok(/La ligne approche|Derniers mètres/.test(com), "2D " + scheme + " · au passage de la ligne, le commentaire dit « la ligne approche » (plus aucun dépassement annoncé après la ligne)", com);
    ok(m.roule && m.bulles === 0 && m.tagsCaches, "2D " + scheme + " · pendant la course : aucune bulle de joueur", m);
    ok(m.cars === NOMS.length && m.couleurs === NOMS.length, "2D " + scheme + " · les " + NOMS.length + " voitures, chacune à sa couleur", m);
    await attendreFin(p); await p.waitForTimeout(NOMS.length * 140 + 900); const a = await aLArrivee2D(p); await cap(p, "2d-390-" + scheme + "-3-arrivee");
    const lo = await ligneOrdre(p);
    ok(lo.images > 600 && lo.imageLigne > 0 && lo.respecte, "2D " + scheme + " · les voitures passent la ligne dans l'ordre exact du classement final (image par image)", lo);
    ok(lo.imageLigne > 0 && lo.echanges === 0, "2D " + scheme + " · après le passage du 1er : aucun échange de place jusqu'à l'arrêt", lo);
    ok(a.arr && !a.roule && a.bulles === 0, "2D " + scheme + " · à l'arrivée : aucune bulle ni tête sur la piste (v22.71 : les têtes sont dans le décor)", a);
    ok(a.cars === NOMS.length && a.visibles === NOMS.length && a.horsCadre === 0 && a.places === "1,2,3,4,5", "2D " + scheme + " · à l'arrivée : les " + NOMS.length + " voitures visibles dans le cadre, chacune avec sa place (1 à 5)", a);
    ok(a.classement.split(",").length === NOMS.length && a.parPlace === a.classement, "2D " + scheme + " · à l'arrivée : la place sur chaque voiture = le classement final", a);
    ok(!a.euro, "2D " + scheme + " · jamais un montant (€) sur la piste", a);
    ok(!err.length, "2D " + scheme + " · aucune erreur", err.slice(0, 3));
    await ctx.close();
  }
  // B. fluidité : 2D, processeur ralenti ×4 (comme un téléphone moyen)
  { const { ctx, p, err } = await lancer(b, { mode: "2d", cpu: 4 });
    await attendreFin(p); const f = await p.evaluate(() => window.__f);
    const c = f.filter(x => x[0] > 1500 && x[0] < 24500).map(x => x[1]).sort((a, b) => a - b), med = c[Math.floor(c.length / 2)], sup50 = c.filter(x => x > 50).length;
    const r = { images: c.length, mediane: +med.toFixed(1), p95: +c[Math.floor(.95 * (c.length - 1))].toFixed(1), max: +c[c.length - 1].toFixed(1), plusDe50ms: sup50 };
    console.log("     mesure ×4 :", JSON.stringify(r));
    ok(med < 20, "fluidité ×4 : la moitié des images en ~16 ms (60 images/s)", r);
    ok(sup50 <= 3, "fluidité ×4 : au plus 3 images de plus de 50 ms pendant la course (hors départ et arrivée)", r);
    ok(!err.length, "fluidité · aucune erreur", err.slice(0, 3));
    await ctx.close(); }
  // C. 3D : même règle, rien de cassé
  { const { ctx, p, err } = await lancer(b, { mode: "3d", pos: true });
    await attendreT(p, 9000); const m = await enCourse(p); await cap(p, "3d-390-dark-2-milieu");
    await attendreTete(p, 1.93); await cap(p, "3d-390-dark-4-avant-ligne"); await attendreTete(p, 2); const com = await p.evaluate(() => (document.querySelector("#gp-piste .gp-com") || {}).textContent || ""); await cap(p, "3d-390-dark-5-ligne");
    ok(/La ligne approche|Derniers mètres/.test(com), "3D" + " · au passage de la ligne, le commentaire dit « la ligne approche » (plus aucun dépassement annoncé après la ligne)", com);
    ok(m.type === "3d" && m.roule && m.bulles === 0 && m.tagsCaches, "3D · pendant la course : aucune bulle de joueur", m);
    await attendreFin(p); await p.waitForTimeout(NOMS.length * 140 + 900); const a = await aLArrivee(p); await cap(p, "3d-390-dark-3-arrivee");
    const lo = await ligneOrdre(p);
    ok(lo.images > 100 && lo.imageLigne > 0 && lo.respecte, "3D · les voitures passent la ligne dans l'ordre exact du classement final (image par image)", lo);
    ok(lo.imageLigne > 0 && lo.echanges === 0, "3D · après le passage du 1er : aucun échange de place jusqu'à l'arrêt", lo);
    ok(a.arr && a.bulles >= 1 && a.recouvrements === 0, "3D · à l'arrivée : les bulles des voitures dans le champ de la caméra reviennent, sans recouvrement (les autres sont hors de l'image)", a);
    ok(!err.length, "3D · aucune erreur", err.slice(0, 3));
    await ctx.close(); }
  // D. animations réduites
  { const { ctx, p, err } = await lancer(b, { mode: "2d", reduit: true });
    await p.waitForFunction(() => document.getElementById("gp-piste").classList.contains("gc-arr"), null, { timeout: 60000 }); await p.waitForTimeout(600); const a = await aLArrivee2D(p);
    ok(a.arr && a.bulles === 0 && a.visibles === NOMS.length && a.horsCadre === 0 && a.places === "1,2,3,4,5" && a.parPlace === a.classement, "animations réduites (2D) : l'arrivée s'affiche quand même (voitures avec leur place = classement final, aucune bulle)", a);
    ok(!err.length, "animations réduites · aucune erreur", err.slice(0, 3));
    await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTOUT OUI"); console.log("captures : " + OUT); process.exit(ko.length ? 1 : 0);
})();
