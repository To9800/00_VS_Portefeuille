/* Test (15/12/2026, Théo, point 14 de docs/jeu/A_FAIRE.md) · 🕹️ JOYSTICK ET FLÈCHES DÉPLAÇABLES dans la 3D (piste.js, joyPlacer ; css .p3-regl / .p3-place).
   Fausses données uniquement : le serveur Google est intercepté ; balises de la course d'orientation = celles d'EXEMPLE (aperçu admin, rien n'est envoyé).
   Lancer depuis la racine, serveur local ouvert : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tjoystick.js   (CAPTURES=… pour les captures)
   Vérifie (OUI/NON), à 390 px, en clair puis en sombre :
   1. de près en Visite : joystick, flèches ▲▼ et la petite icône ✥ visibles, dans l'écran, cibles ≥ 44 px ;
   2. ✥ → mode « déplacer » (barre « Valider » / « Place d'origine ») ; on glisse le joystick puis les flèches, SÉPARÉMENT, où l'on veut ;
      pendant ce mode, toucher le joystick ne fait pas bouger la carte ;
   3. « ✓ Valider » : la barre part, l'icône revient, la place est gardée (versus.joyPortrait) ; le joystick dirige de nouveau la carte ;
   4. page rechargée → même place ; dans la page (carte plus petite) et sur une autre carte → même place (mêmes fractions de la boîte) ;
   5. écran couché : sa propre place (versus.joyPaysage), l'écran debout garde la sienne ;
   6. jamais hors de l'écran : place enregistrée hors des bords, glisser au-delà du bord, écran qui rétrécit → tout reste dans la boîte ;
   7. « ↺ Place d'origine » → place d'origine (« 0 » gardé, pour que la mémoire 🧠 ne ramène pas l'ancienne place) ;
   8. mémoire 🧠 : les deux clés sont des réglages qui voyagent (MEM_PREF, type « p »), sans montant ; une place arrivée d'un autre appareil s'applique tout de suite ;
   9. mode photo : pas d'icône ✥ ; ordinateur (1440 × 900, souris) : ni joystick ni icône ;
   10. course d'orientation de décembre (aperçu admin) : joystick ET flèches ▲▼ présents, à la même place ;
   11. fluidité : rien n'est recalculé à chaque image (au plus ~1 mise à jour par seconde du joystick, même avec une place choisie) ; 0 erreur JS.
   Captures : mode déplacer, après validation, course d'orientation avec les flèches (clair et sombre). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "joystick");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const NOMS = ["Théo", "Kévin", "Clément", "Devlin"];
const donnees = session => ({ ok: true, version: 84, genere: "2026-12-09T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let nOk = 0, nKo = 0;
const ok = (c, m, d) => { if (c) { nOk++; console.log("OUI " + m); } else { nKo++; console.log("NON " + m + (d !== undefined ? " → " + JSON.stringify(d).slice(0, 400) : "")); } };
const pres = (a, b, tol) => Math.abs(a - b) <= (tol || 3);

/** état du joystick, des flèches et de l'icône (px de l'écran et fractions de la boîte 3D) */
const etat = () => { const j = document.querySelector(".p3-joy"); if (!j) return null; const h = j.parentNode.getBoundingClientRect(), i = j.querySelector(".p3-incl"), g = j.querySelector(".p3-regl");
  const vu = e => !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden";
  const R = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom, fx: (r.left + r.width / 2 - h.left) / h.width, fy: (r.top + r.height / 2 - h.top) / h.height }; };
  const dedans = r => r.l >= h.left - .5 && r.t >= h.top - .5 && r.r <= h.right + .5 && r.b <= h.bottom + .5 && r.l >= -.5 && r.t >= -.5 && r.r <= innerWidth + .5 && r.b <= innerHeight + .5;
  const o = { joy: vu(j), fl: vu(i), regl: vu(g), place: !!document.querySelector(".p3-place"), bouge: j.classList.contains("p3-bouge"), J: R(j), F: R(i), G: R(g), hote: { w: h.width, h: h.height },
    btn: [...i.querySelectorAll("button")].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }) };
  o.dans = vu(j) && dedans(o.J) && dedans(o.F) && (!o.regl || dedans(o.G)); return o; };
const tirer = async (p, de, a, pas) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move(a.x, a.y, { steps: pas || 10 }); await p.mouse.up(); await p.waitForTimeout(250); };
const deplus = async p => { await p.evaluate(() => { GP_INST.api.camera("helico"); GP_INST.api.viser(null, .4); }); await p.waitForTimeout(1200); };

async function contexte(b, sombre, vp, admin) {
  const ctx = await b.newContext({ viewport: vp || { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", hasTouch: !vp || vp.width < 1000 }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, ouvert: true, accepte: true, mes: {}, nouveaux: [9] }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(["tresors", "tickets", "ecurie"].includes(c.action) ? { ok: true, ouvert: false, tresors: [], trouves: [], total: 0 } : donnees(admin ? { role: "admin" } : { role: "perso", nom: "Kévin" })) }); });
  await p.addInitScript(adm => { if (adm) sessionStorage.setItem("versus.adminOn", "1"); const OFF = Date.parse("2026-12-09T10:00:00") - Date.now(), _D = Date;
    class D2 extends _D { constructor(...a) { if (a.length) super(...a); else super(_D.now() + OFF); } static now() { return _D.now() + OFF; } } window.Date = D2;
    window.VERSUS_LEGER = true; localStorage.setItem("versus.cle", "x");
    Element.prototype.requestFullscreen = function () { return Promise.resolve(); };   // le vrai plein écran du navigateur empêcherait de tourner l'écran (test)
    ["q3dAffichette", "tuto1", "aventRepart", "lutinVu", "bullePortrait", "chauffe1", "saison1", "ecurieTeaser", "aideVisite"].forEach(k => localStorage.setItem("versus." + k, "1")); }, !!admin);
  return { ctx, p, err };
}
async function demarrer(p) {
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll(".tuto").forEach(x => x.remove()); allerA("trophees"); choisirVueGP("visite"); }); await p.waitForTimeout(3500);
}
const enGrand = async p => { await p.evaluate(() => ouvrirPleinGP(saisonCourante() || 2026)); await p.waitForTimeout(2500); await deplus(p); };
const ferme = async p => { await p.evaluate(() => { try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { } }); await p.waitForTimeout(1200); };

async function passage(b, sombre) {
  const th = sombre ? "sombre" : "clair", { ctx, p, err } = await contexte(b, sombre, null, true);
  await demarrer(p); await enGrand(p);
  // 1. de près : tout est là
  let e = await p.evaluate(etat), defaut = e;
  ok(e && e.joy && e.fl && e.regl && e.dans && !e.place, th + " · de près en Visite : joystick, flèches ▲▼ et icône ✥ visibles, dans l'écran", e);
  ok(e && e.btn.length === 4 && e.btn.every(([w, h]) => w >= 44 && h >= 44) && e.G.w >= 44 && e.G.h >= 44 && e.J.w >= 44, th + " · cibles ≥ 44 px (flèches, icône, joystick)", e && { btn: e.btn, G: [e.G.w, e.G.h] });
  ok(e && Math.hypot(e.G.x - e.F.x, e.G.y - e.F.y) > 40 && !(e.G.r > e.F.l && e.G.l < e.F.r && e.G.b > e.F.t && e.G.t < e.F.b), th + " · l'icône ✥ ne recouvre pas les flèches", e && { G: e.G, F: e.F });
  // 2. mode « déplacer »
  await p.click(".p3-regl"); await p.waitForTimeout(400);
  e = await p.evaluate(etat); const barre = await p.evaluate(() => { const b = document.querySelector(".p3-place"); return b ? { t: b.innerText, bt: [...b.querySelectorAll("button")].map(x => { const r = x.getBoundingClientRect(); return [x.innerText, Math.round(r.height)]; }) } : null; });
  ok(e.place && e.bouge && !e.regl && barre && /joystick/.test(barre.t) && /flèches/.test(barre.t) && barre.bt.length === 2 && /Valider/.test(barre.bt[1][0]) && /Place d'origine/.test(barre.bt[0][0]) && barre.bt.every(x => x[1] >= 44),
    th + " · ✥ ouvre le mode « déplacer » : barre « Fais glisser… », « ↺ Place d'origine », « ✓ Valider » (44 px), l'icône se cache", { e: e && { place: e.place, bouge: e.bouge, regl: e.regl }, barre });
  const cib0 = await p.evaluate(() => GP_INST.api.cible());
  await tirer(p, e.J, { x: 80, y: 300 }); let e2 = await p.evaluate(etat);
  ok(pres(e2.J.x, 80) && pres(e2.J.y, 300) && pres(e2.F.x, e.F.x) && pres(e2.F.y, e.F.y), th + " · le joystick se glisse où l'on veut (les flèches ne bougent pas)", { J: [e2.J.x, e2.J.y], F: [e2.F.x, e2.F.y], avant: [e.F.x, e.F.y] });
  await tirer(p, e2.F, { x: 300, y: 520 }); e = await p.evaluate(etat);
  ok(pres(e.F.x, 300) && pres(e.F.y, 520) && pres(e.J.x, 80) && pres(e.J.y, 300), th + " · les flèches se glissent séparément (le joystick reste où il est)", { J: [e.J.x, e.J.y], F: [e.F.x, e.F.y] });
  const cib1 = await p.evaluate(() => GP_INST.api.cible());
  ok(Math.hypot(cib1.x - cib0.x, cib1.z - cib0.z) < .5, th + " · pendant le mode « déplacer », glisser le joystick ne déplace pas la carte", { cib0, cib1 });
  await p.screenshot({ path: path.join(DOSSIER, "1-mode-deplacer-" + th + ".png") });
  // 3. Valider
  await p.click(".p3-pl-v"); await p.waitForTimeout(400);
  e = await p.evaluate(etat); const lu = await p.evaluate(() => localStorage.getItem("versus.joyPortrait"));
  ok(!e.place && !e.bouge && e.regl && e.dans && pres(e.J.x, 80) && pres(e.J.y, 300) && pres(e.F.x, 300) && pres(e.F.y, 520), th + " · « ✓ Valider » : la barre part, l'icône revient, joystick et flèches restent à leur nouvelle place", e);
  let pos = null; try { pos = JSON.parse(lu); } catch (x) { }
  ok(pos && pos.j && pos.f && pres(pos.j[0], e.J.fx, .005) && pres(pos.f[1], e.F.fy, .005) && !(await p.evaluate(() => localStorage.getItem("versus.joyPaysage"))), th + " · place gardée pour l'écran debout (versus.joyPortrait, en fractions), rien pour l'écran couché", lu);
  await p.screenshot({ path: path.join(DOSSIER, "2-apres-validation-" + th + ".png") });
  const ref = { jx: e.J.fx, jy: e.J.fy, fx: e.F.fx, fy: e.F.fy };
  { const c0 = await p.evaluate(() => GP_INST.api.cible()); await p.mouse.move(e.J.x, e.J.y); await p.mouse.down(); await p.mouse.move(e.J.x, e.J.y - 30, { steps: 3 }); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(200);
    const c1 = await p.evaluate(() => GP_INST.api.cible()), e3 = await p.evaluate(etat);
    ok(Math.hypot(c1.x - c0.x, c1.z - c0.z) > 1 && pres(e3.J.x, e.J.x) && pres(e3.J.y, e.J.y), th + " · après validation, le joystick dirige de nouveau la carte (et ne bouge plus)", { c0, c1 }); }
  // 11. fluidité : aucune mise à jour du joystick à chaque image
  { const n = await p.evaluate(() => new Promise(res => { let k = 0; const els = [document.querySelector(".p3-joy"), document.querySelector(".p3-incl")];
      const mo = new MutationObserver(l => { k += l.length; }); els.forEach(x => mo.observe(x, { attributes: true, attributeFilter: ["style", "class", "hidden"] }));
      const t0 = GP_INST.api.images(); setTimeout(() => { mo.disconnect(); res({ k, img: GP_INST.api.images() - t0 }); }, 3000); }));
    ok(n.k <= 12, th + " · fluidité : joystick et flèches presque jamais touchés pendant 3 s (" + n.k + " changements pour " + n.img + " images)", n); }
  // 4. rechargement → même place
  await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".tuto").forEach(x => x.remove()); allerA("trophees"); choisirVueGP("visite"); }); await p.waitForTimeout(3500); await enGrand(p);
  e = await p.evaluate(etat);
  ok(e.joy && e.fl && e.dans && pres(e.J.x, 80) && pres(e.J.y, 300) && pres(e.F.x, 300) && pres(e.F.y, 520), th + " · page rechargée : même place", e && { J: [e.J.x, e.J.y], F: [e.F.x, e.F.y] });
  await ferme(p); await deplus(p); e = await p.evaluate(etat);
  ok(e.joy && e.dans && pres(e.J.fx, ref.jx, .015) && pres(e.J.fy, ref.jy, .02) && pres(e.F.fx, ref.fx, .02) && pres(e.F.fy, ref.fy, .03), th + " · dans la page (carte plus petite) : même place, ramenée dans la boîte", e && { J: [e.J.fx, e.J.fy], F: [e.F.fx, e.F.fy], ref, hote: e.hote });
  { const autre = await p.evaluate(async () => { ouvrirCircuits2027(CAL_GP[2]); await new Promise(r => setTimeout(r, 300)); document.querySelector('.circ-gal [data-cgv="visite"]').click(); return CAL_GP[2]; });
    await p.waitForTimeout(3500);
    const g = await p.evaluate(() => { const j = document.querySelector(".cg-rendu .p3-joy"); if (!j) return null; const h = j.parentNode.getBoundingClientRect(), i = j.querySelector(".p3-incl"), c = e => { const r = e.getBoundingClientRect(); return { x: (r.left + r.width / 2 - h.left) / h.width, y: (r.top + r.height / 2 - h.top) / h.height, d: r.left >= h.left - .5 && r.right <= h.right + .5 && r.top >= h.top - .5 && r.bottom <= h.bottom + .5 }; };
      return { vu: !j.hidden, J: c(j), F: c(i), hote: [Math.round(h.width), Math.round(h.height)] }; });
    ok(g && g.vu && g.J.d && g.F.d && pres(g.J.x, ref.jx, .015) && pres(g.J.y, ref.jy, .02) && pres(g.F.x, ref.fx, .02) && pres(g.F.y, ref.fy, .03), th + " · une autre carte (" + autre + ", galerie des circuits 2027, autre taille) : même place", { g, ref });
    await p.screenshot({ path: path.join(DOSSIER, "5-autre-carte-" + th + ".png") });
    await p.evaluate(() => document.querySelector(".circ-gal .rg-x").click()); await p.waitForTimeout(500); await enGrand(p); }
  // 5. écran couché : sa propre place
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1200); await deplus(p); e = await p.evaluate(etat);
  ok(e.joy && e.dans && !(pres(e.J.fx, ref.jx, .03) && pres(e.J.fy, ref.jy, .03)), th + " · écran couché : pas la place de l'écran debout (place d'origine)", e && { J: [e.J.fx, e.J.fy] });
  await p.click(".p3-regl"); await p.waitForTimeout(300); e = await p.evaluate(etat);
  ok(/Écran couché/.test(await p.evaluate(() => document.querySelector(".p3-place").innerText)), th + " · la barre dit « Écran couché »");
  await tirer(p, e.J, { x: 120, y: 200 }); await p.click(".p3-pl-v"); await p.waitForTimeout(300);
  e = await p.evaluate(etat); const pay = await p.evaluate(() => localStorage.getItem("versus.joyPaysage"));
  ok(pres(e.J.x, 120) && pres(e.J.y, 200) && !!pay && JSON.parse(pay).j, th + " · écran couché : sa place à lui, gardée (versus.joyPaysage)", pay);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1200); await deplus(p); e = await p.evaluate(etat);
  ok(e.dans && pres(e.J.x, 80) && pres(e.J.y, 300) && pres(e.F.x, 300) && pres(e.F.y, 520), th + " · retour à l'écran debout : sa place à lui", e && { J: [e.J.x, e.J.y] });
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1200); await deplus(p); e = await p.evaluate(etat);
  ok(e.dans && pres(e.J.x, 120) && pres(e.J.y, 200), th + " · et de nouveau couché : la place couchée", e && { J: [e.J.x, e.J.y] });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1200); await deplus(p);
  // 6. jamais hors de l'écran
  await p.evaluate(() => { localStorage.setItem("versus.joyPortrait", JSON.stringify({ j: [1, 1], f: [0, 0] })); window.dispatchEvent(new Event("versus-joy")); }); await p.waitForTimeout(300);
  e = await p.evaluate(etat); ok(e.dans, th + " · place enregistrée tout au bord : joystick et flèches restent dans l'écran", e && { J: e.J, F: e.F });
  await p.setViewportSize({ width: 340, height: 600 }); await p.waitForTimeout(1000); e = await p.evaluate(etat);
  ok(e.dans, th + " · l'écran rétrécit (340 × 600) : ramenés dans l'écran", e && { J: e.J, F: e.F });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1000); await deplus(p);
  await p.click(".p3-regl"); await p.waitForTimeout(300); e = await p.evaluate(etat);
  await tirer(p, e.J, { x: -150, y: 1500 }); await tirer(p, (await p.evaluate(etat)).F, { x: 600, y: -300 }); e = await p.evaluate(etat);
  ok(e.dans, th + " · glisser au-delà du bord : arrêtés au bord, jamais dehors", e && { J: e.J, F: e.F });
  // 7. place d'origine
  await p.click(".p3-pl-o"); await p.waitForTimeout(200); await p.click(".p3-pl-v"); await p.waitForTimeout(300);
  e = await p.evaluate(etat); const o = await p.evaluate(() => localStorage.getItem("versus.joyPortrait"));
  ok(o === "0" && e.dans && pres(e.J.x, defaut.J.x) && pres(e.J.y, defaut.J.y) && pres(e.F.x, defaut.F.x) && pres(e.F.y, defaut.F.y), th + " · « ↺ Place d'origine » puis Valider : place d'origine (« 0 » gardé)", { o, J: [e.J.x, e.J.y], d: [defaut.J.x, defaut.J.y] });
  // 6 bis. place gardée du temps de la colonne ▲▼ : la croix (plus large) ne chevauche pas le joystick
  for (const [jx, fx] of [[338, 268], [52, 122], [180, 250]]) { await p.evaluate(([j, f]) => { localStorage.setItem("versus.joyPortrait", JSON.stringify({ j: [j / 390, 600 / 844], f: [f / 390, 600 / 844] })); window.dispatchEvent(new Event("versus-joy")); }, [jx, fx]); await p.waitForTimeout(300);
    e = await p.evaluate(etat); ok(e.dans && (e.F.l >= e.J.r || e.F.r <= e.J.l), th + " · ancienne place, flèches collées au joystick (" + jx + ") : la croix s'écarte, sans le recouvrir", e && { J: e.J, F: e.F }); }
  await p.evaluate(() => { localStorage.setItem("versus.joyPortrait", "0"); window.dispatchEvent(new Event("versus-joy")); }); await p.waitForTimeout(300);
  // 8. mémoire 🧠
  const m = await p.evaluate(() => { localStorage.setItem("versus.joyPortrait", JSON.stringify({ j: [.3, .4], f: [.8, .7] })); const l = memLocal();
    return { tp: memType("versus.joyPortrait"), tl: memType("versus.joyPaysage"), part: "versus.joyPortrait" in l, val: l["versus.joyPortrait"] }; });
  ok(m.tp === "p" && m.tl === "p" && m.part && !/€|\d{4,}/.test(m.val), th + " · mémoire 🧠 : les deux places sont des réglages qui voyagent (« le dernier changé gagne »), sans montant", m);
  await p.evaluate(() => memRafraichir(["versus.joyPortrait"])); await p.waitForTimeout(300); e = await p.evaluate(etat);
  ok(pres(e.J.fx, .3, .01) && pres(e.F.fy, .7, .01), th + " · une place arrivée d'un autre appareil s'applique tout de suite", e && [e.J.fx, e.J.fy, e.F.fx, e.F.fy]);
  await p.evaluate(() => { localStorage.setItem("versus.joyPortrait", JSON.stringify({ j: [80 / 390, 300 / 844], f: [300 / 390, 520 / 844] })); window.dispatchEvent(new Event("versus-joy")); });
  // 9. mode photo : pas d'icône
  await p.evaluate(() => modePhotoGP(true, saisonCourante() || 2026)); await p.waitForTimeout(2000);
  const ph = await p.evaluate(() => { const g = document.querySelector(".p3-regl"); return { photo: !!(GP_PLEIN && GP_PLEIN.photo), regl: !!g && g.getClientRects().length > 0 && getComputedStyle(g).display !== "none" }; });
  ok(ph.photo && !ph.regl, th + " · mode photo : pas d'icône ✥", ph);
  await p.keyboard.press("Escape"); await p.waitForTimeout(800); await ferme(p);
  // 10. course d'orientation (aperçu admin, balises d'exemple, rien n'est envoyé)
  await p.evaluate(() => { allerA("trophees"); chargerAvent(true); }); await p.waitForTimeout(1500);
  await p.evaluate(() => apercuAvent()); await p.waitForTimeout(600);
  await p.evaluate(() => ouvrirCaseAvent(9)); await p.waitForTimeout(500);
  await p.click("[data-ori-partir]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]'); await p.waitForTimeout(300);
  await p.waitForFunction(() => !!document.querySelector("[data-ori-go]:not([disabled]), .ori-err"), null, { timeout: 25000 }).catch(() => null);
  await p.click("[data-ori-go]").catch(() => null); await p.waitForTimeout(1500);
  const oc = await p.evaluate(() => ({ ori: !!ORI, circ: (document.getElementById("gp-piste") || { dataset: {} }).dataset.circuit, plein: !!GP_PLEIN }));
  await deplus(p); e = await p.evaluate(etat);
  ok(oc.ori && oc.plein && e && e.joy && e.fl && e.dans && e.btn.length === 4 && pres(e.J.x, 80) && pres(e.J.y, 300) && pres(e.F.x, 300) && pres(e.F.y, 520),
    th + " · course d'orientation de décembre : joystick ET flèches ▲▼ présents, à la même place", { oc, J: e && [e.J.x, e.J.y], F: e && [e.F.x, e.F.y], fl: e && e.fl });
  await p.screenshot({ path: path.join(DOSSIER, "3-orientation-fleches-" + th + ".png") });
  // place d'origine dans la course (sans place choisie) : les flèches y sont aussi
  await p.evaluate(() => { localStorage.removeItem("versus.joyPortrait"); window.dispatchEvent(new Event("versus-joy")); }); await p.waitForTimeout(300); e = await p.evaluate(etat);
  ok(e.joy && e.fl && e.dans, th + " · course d'orientation, place d'origine : joystick et flèches dans l'écran", e && { J: e.J, F: e.F });
  await p.screenshot({ path: path.join(DOSSIER, "4-orientation-place-origine-" + th + ".png") });
  ok(err.length === 0, th + " · 0 erreur JS", err.slice(0, 3));
  await ctx.close();
}
async function ordi(b) {
  const { ctx, p, err } = await contexte(b, false, { width: 1440, height: 900 }, false);
  await demarrer(p); await enGrand(p);
  const o = await p.evaluate(() => { const j = document.querySelector(".p3-joy"), g = document.querySelector(".p3-regl"), vu = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== "none";
    return { ordi: document.documentElement.classList.contains("ordi"), joy: vu(j), regl: vu(g) }; });
  ok(o.ordi && !o.joy && !o.regl, "ordinateur (1440 × 900, souris) : ni joystick ni icône ✥, rien ne change", o);
  ok(err.length === 0, "ordinateur · 0 erreur JS", err.slice(0, 3)); await ctx.close();
}
(async () => {
  const b = await chromium.launch({ args: ARGS });
  try { for (const s of [false, true]) await passage(b, s); await ordi(b); } catch (e) { nKo++; console.log("NON plantage du test : " + (e && e.stack || e)); }
  await b.close();
  console.log("\n" + nOk + " OUI, " + nKo + " NON · captures : " + DOSSIER); process.exit(nKo ? 1 : 0);
})();
