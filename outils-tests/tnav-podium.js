/* Test (05/12/2026, Théo sur Firefox Android) · navigation du Podium, en simple joueur (Clément), en clair et en sombre, écran de 390 px au doigt.
   1. Glisser dans Podium › 🏁 Bourse (js/18-jeux.js, jxBrancherGlisser) : sur la carte 2D de la course (avant : exclue en entier, donc rien ne se passait
      sur presque tout l'écran), sur le haut de la page et dans la liste ; glisser à droite revient ; jamais sur la 3D (canvas : un doigt fait tourner),
      ni sur une rangée des mois qui défile, ni en pinçant à deux doigts.
   2. Bouton retour (js/7-bilan.js, navRetourPodium) : 1er retour = l'écran d'où l'on venait vraiment (Vitrine, Mois, Classement, Jeux, Trophées),
      2e retour = l'accueil du Podium (🏁 Bourse › Course, la carte) ; une fenêtre ouverte (règles) se ferme d'abord ; jamais de sortie de l'appli avant l'accueil
      du Podium (ni après : la garde reste) ; le cas signalé (Mois → Podium sur la Vitrine → Bourse → Vitrine → retour) ne ramène plus au Mois.
   3. 0 erreur JS.
   Fausses données uniquement (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tnav-podium.js
   (PORT=…, CAPTURES=dossier ; par défaut /tmp/versus-captures/nav-podium) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "nav-podium");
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
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", { ctx, p, err, cdp } = await ouvrir(b, sombre);
    await toucher(p, '.onglet[data-vue="trophees"]'); await p.waitForTimeout(800);
    ok(await ou(p) === "bourse:gp" && await p.evaluate(() => jxActif() && !adminActif()), "simple joueur, Podium › 🏁 Bourse › Course, l'interrupteur 🏁 · 🎮 · 🗄️ est là" + tag, await ou(p));

    /* ---------- 1. glisser ---------- */
    const carte = await p.evaluate(() => { const pi = document.querySelector("#gp-piste"); return pi && { d2: pi.classList.contains("en2d"), canvas: !!pi.querySelector("canvas") }; });
    let c = await centre(p, "#gp-scene"); await p.screenshot({ path: path.join(DOSSIER, "1-bourse-course" + (sombre ? "-sombre" : "") + ".png") });
    await glisser(p, cdp, 320, c.y, 90);
    const g1 = await ou(p);
    ok(carte && carte.d2 && !carte.canvas && g1 === "bourse:stand", "glisser à gauche SUR la carte 2D de la course : Course → Stand" + tag, { carte, g1 });
    await p.screenshot({ path: path.join(DOSSIER, "2-apres-glisser-stand" + (sombre ? "-sombre" : "") + ".png") });
    c = await centre(p, ".saison .s-corps"); await glisser(p, cdp, 70, Math.min(c.y, 700), 320);
    ok(await ou(p) === "bourse:gp", "glisser à droite dans le Stand : retour à la Course" + tag, await ou(p));
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    c = await centre(p, ".saison .pod-tabs"); await glisser(p, cdp, 320, c.y, 90);
    const g2 = await ou(p); await accueil(p);
    c = await centre(p, ".gp-l"); let g3 = null; if (c) { await glisser(p, cdp, 320, c.y, 90); g3 = await ou(p); await accueil(p); }
    ok(g2 === "bourse:stand" && (!c || g3 === "bourse:stand"), "glisser sur les onglets et sur la liste de la course : ça marche aussi" + tag, { g2, g3 });
    /* un glissement lent (1,2 s) ou surtout vertical ne change rien (c'est qu'on fait défiler) */
    c = await centre(p, "#gp-scene"); await glisser(p, cdp, 320, c.y, 90, 60);
    const lent = await ou(p); await accueil(p);
    ok(lent === "bourse:gp", "un glissement trop lent ne change pas d'onglet" + tag, lent);
    /* deux doigts sur la carte (pincer) : jamais un changement d'onglet */
    c = await centre(p, "#gp-scene"); await pincer(p, cdp, 195, c.y);
    ok(await ou(p) === "bourse:gp", "pincer à deux doigts sur la carte : pas de changement d'onglet" + tag, await ou(p));
    /* la rangée des mois : sans défilement (décembre, un seul mois), glisser dessus change d'onglet ; une fois trop large (comme en 2027), elle défile et l'onglet ne change pas */
    c = await centre(p, ".saison .gp-mois");
    await glisser(p, cdp, 330, c.y, 120); const rg0 = await ou(p); await accueil(p);
    ok(rg0 === "bourse:stand", "glisser sur la rangée des mois quand elle ne défile pas : l'onglet change (comme ailleurs)" + tag, rg0);
    const rangee = await p.evaluate(() => { const r = document.querySelector(".saison .gp-mois"); if (!r) return null;   // en décembre, un seul mois : on l'élargit (comme en 2027, 12 mois)
      r.insertAdjacentHTML("beforeend", '<span style="flex:none;width:700px;height:20px"></span>'); r.scrollLeft = 0; return { sw: r.scrollWidth, cw: r.clientWidth }; });
    if (rangee && rangee.sw > rangee.cw + 2) { c = await centre(p, ".saison .gp-mois"); await glisser(p, cdp, 330, c.y, 120);
      const rg = await p.evaluate(() => document.querySelector(".saison .gp-mois").scrollLeft);
      ok(await ou(p) === "bourse:gp", "glisser sur la rangée des mois qui défile de côté : l'onglet ne change pas (la rangée garde son geste)" + tag, { ou: await ou(p), rg }); }
    else ok(false, "rangée des mois introuvable ou pas défilante" + tag, rangee);
    await p.evaluate(() => { rendreTrophees(); }); await p.waitForTimeout(500);
    /* 3D : un doigt fait tourner la caméra, l'onglet ne change jamais */
    await p.evaluate(() => { ETAT.gp2d = "0"; garder(); rendreTrophees(); }); await p.waitForTimeout(1500);
    const c3 = await p.evaluate(() => { const cv = document.querySelector("#gp-piste canvas"); if (!cv) return null; cv.scrollIntoView({ block: "center" }); const r = cv.getBoundingClientRect(); return { y: Math.round(r.top + r.height / 2) }; });
    if (c3) { await glisser(p, cdp, 320, c3.y, 90); ok(await ou(p) === "bourse:gp", "carte en 3D : glisser dessus fait tourner la caméra, pas d'onglet changé" + tag, await ou(p)); }
    else console.log("(info) 3D indisponible dans ce navigateur de test : la carte reste en 2D" + tag);
    await p.evaluate(() => { ETAT.gp2d = "1"; garder(); rendreTrophees(); window.scrollTo(0, 0); }); await p.waitForTimeout(1800);
    /* glisser puis retour : l'écran d'avant */
    c = await centre(p, "#gp-scene"); await glisser(p, cdp, 320, c.y, 90);
    const gr = [await ou(p), await retour(p)];
    ok(gr.join() === "bourse:stand,bourse:gp", "après un glissement Course → Stand, retour ramène à la Course" + tag, gr);

    /* ---------- 2. bouton retour ---------- */
    const sorties = [];
    const suite = async (nom, aller, attendu1) => { await accueil(p); for (const s of aller) await toucher(p, s); const depart = await ou(p);
      const r1 = await retour(p), r2 = await retour(p); if (/SORTI/.test(r1 + r2)) sorties.push(nom);
      ok(r1 === attendu1 && r2 === "bourse:gp", "depuis " + nom + " (" + depart + ") : 1er retour → " + attendu1 + ", 2e retour → Podium › Bourse (carte)" + tag, { depart, r1, r2 });
      return { depart, r1, r2 }; };
    await suite("la Vitrine", ['.pod-tabs [data-pod="stand"]', '.jx-switch [data-jx="vitrine"]'], "bourse:stand");
    await suite("Jeux › Classement", ['.jx-switch [data-jx="jeux"]', '.jx-tabs [data-jxo="classement"]'], "jeux:jouer");
    await suite("Trophées", ['.pod-tabs [data-pod="ecurie"]', '.pod-tabs [data-pod="defis"]'], "bourse:ecurie");
    /* venu du Mois / du Classement (onglets du bas), le Podium s'ouvrant sur 🎮 Jeux ou 🗄️ Vitrine */
    await suite("le Mois", ['.jx-switch [data-jx="jeux"]', '.onglet[data-vue="mois"]', '.onglet[data-vue="trophees"]'], "mois");
    await suite("le Classement", ['.jx-switch [data-jx="vitrine"]', '.onglet[data-vue="classement"]', '.onglet[data-vue="trophees"]'], "classement");
    /* le cas signalé par Théo : Mois → Podium (Vitrine) → Bourse → Vitrine → retour ne ramène plus au Mois */
    await accueil(p); await toucher(p, '.jx-switch [data-jx="vitrine"]'); await toucher(p, '.onglet[data-vue="mois"]'); await toucher(p, '.onglet[data-vue="trophees"]');
    await toucher(p, '.jx-switch [data-jx="bourse"]'); await toucher(p, '.jx-switch [data-jx="vitrine"]');
    const theo = await retour(p);
    ok(theo === "bourse:gp", "cas signalé : Mois → Podium (Vitrine) → Bourse → Vitrine, retour → Bourse (pas le Mois)" + tag, theo);
    /* une fenêtre ouverte (règles) se ferme d'abord, l'écran reste */
    await accueil(p); await toucher(p, '.pod-tabs [data-pod="stand"]'); await p.locator("#regles-ouvrir").click(); await p.waitForTimeout(700);
    const avant = await p.evaluate(() => !!document.querySelector(".regles"));
    const f1 = await retour(p), ferme = await p.evaluate(() => !document.querySelector(".regles")), f2 = await retour(p);
    ok(avant && ferme && f1 === "bourse:stand" && f2 === "bourse:gp", "règles ouvertes : 1er retour les ferme (on reste au Stand), le suivant ramène à la Course" + tag, { avant, ferme, f1, f2 });
    /* sur l'accueil du Podium : jamais de sortie (la garde reste) */
    await accueil(p); const fin = []; for (let i = 0; i < 3; i++) fin.push(await retour(p));
    ok(!fin.some(x => /SORTI/.test(x)) && !sorties.length, "aucune sortie de l'appli (ni avant l'accueil du Podium, ni 3 retours de plus)" + tag, { fin, sorties });
    await p.screenshot({ path: path.join(DOSSIER, "3-fin" + (sombre ? "-sombre" : "") + ".png") });
    ok(!err.length, "0 erreur JS" + tag, err);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
