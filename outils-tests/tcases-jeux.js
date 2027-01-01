/* Test (01/01/2027, v24.78) · 🎮 Jeux › Jouer : les jeux du mois en cases (js/47-cases-jeux.js). Fausses données, serveur Google intercepté.
   PORT=8771 node outils-tests/tcases-jeux.js   (CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { donnees } = require(path.join(__dirname, "tmj-commun.js"));
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || "/tmp/versus-captures/cases"; fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], ko = [];
const ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
const UNI = { 202701: "silverstone", 202702: "djeddah", 202703: "melbourne" };
async function page(b, o) {
  const pc = o.large > 1000, ctx = await b.newContext({ viewport: { width: o.large || 390, height: pc ? 800 : 844 }, deviceScaleFactor: 2, hasTouch: !pc, isMobile: !pc, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [], t = new Date(o.quand), j = +o.quand.slice(0, 10).replace(/-/g, ""), mois = Math.floor(j / 100);
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall|GL_/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(t);
  const C = { mois, id: "x", univers: UNI[mois] || "melbourne", type: mois === 202701 ? "ver" : "choix", contenu: { ico: "🎮", titre: "EXEMPLE grand jeu", but: "Ton but : EXEMPLE", accroche: "EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" },
    recompense: { trophee: { ico: "🏅", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: null },
    etat: { fait: !!o.fait, jour: j % 100, scene: {}, ligne: [], compteurs: [], options: [], commun: { ico: "🤝", lib: "EXEMPLE", val: 150, objectif: 400, reussi: false }, tableau: o.fait ? [{ nom: "Clément", val: 9, txt: "9" }, { nom: "Kévin", val: 8, txt: "8" }] : [] } };
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") return rep(mois >= 202701 && mois <= 202711 ? { ok: true, ouvert: true, aujourdhui: j, calendrier: [{ mois, ouvert: true, id: "x", univers: C.univers, ico: "🎮", titre: "EXEMPLE" }], finis: [], courant: C } : { ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, ouvert: true, mois, pvMax: 480, pv: 0, battu: false, mesEssais: 1, coups: NOMS.map(n => { const x = o.fait && { "Kévin": 70, "Clément": 65 }[n]; return { nom: n, t: x || null, d: x ? (100 - x) * 5 : 0, essais: x ? 1 : 0 }; }) });
    if (c.action === "semaine") return rep({ ok: true, ouvert: j >= 20270101, maintenant: t.getTime(), semaines: o.sem ? [{ cle: mois + "-1", jeu: "marteleurs", classement: [{ nom: "Kévin", score: 40, t: 90000 }] }] : [] });
    if (c.action === "tresors") return rep({ ok: true, maintenant: t.getTime(), trouves: [], total: 1, tresors: [{ circuit: C.univers, saison: 2027, mois: mois % 100, type: "trefle", enigme: "EXEMPLE", chrono: true, pilotes: 5, chercheurs: [] }] });
    if (c.action === "enquete") return rep({ ok: true, maintenant: t.getTime(), aujourdhui: j, enquetes: [{ id: mois, n: 3, finie: false, moi: null, classement: [] }] });
    if (c.action === "orientation") return rep({ ok: true, courses: [] });
    if (["jeux", "tickets", "bug", "mouchard", "awards", "voteNoel", "voteAvent", "photo", "failles", "aurore", "historique", "coffre", "avent", "aventCase"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (["hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].includes(c.action)) return rep({ ok: true, ouvert: false });
    rep(donnees({ role: "perso", nom: "Kévin" }, mois > 202711 ? 202711 : 202701)); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3d:leger", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:jeux", "jxOnglet:jouer", "gpVu.2027:202712"]) { const i = k.indexOf(":"); if (localStorage.getItem("versus." + k.slice(0, i)) === null) localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202712; m++) for (const k of ["piegeMois.", "mjRev.", "mjFin.", "annVu.", "annonce.", "annonceVue."]) localStorage.setItem("versus." + k + m, "1"); ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.baVu." + y, "999999")); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html#trophees"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  const net = () => p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile, .nv-bulle, .ouvre-bd, .toast, .in-msg").forEach(x => x.remove()));
  await net(); await p.evaluate(async () => { allerA("trophees"); rendreTrophees(); try { await chargerSemaine(0); } catch (e) { } try { TRESORS_T = 0; await chargerTresors(); } catch (e) { } await new Promise(r => setTimeout(r, 1500)); }); await net(); await p.waitForTimeout(300);
  return { ctx, p, err };
}
const lire = p => p.evaluate(() => { const v = document.querySelector("#v-trophees"), vis = e => !!e && e.getClientRects().length > 0;
  return { on: v.classList.contains("cj-on"), cases: [...v.querySelectorAll(".cj-c")].filter(vis).map(c => ({ k: c.dataset.cj, n: +c.querySelector(".cj-n").textContent, t: c.querySelector(".cj-e").textContent, l: c.querySelector("small").textContent, nom: c.querySelector("b").innerText.trim(), ferme: c.classList.contains("cj-f"), point: !!c.querySelector(".cj-pt"), bar: (c.querySelector(".cj-v i") || { style: {} }).style.width || "" })),
    cartes: [...v.querySelectorAll(".mj-carte, .sem-bloc, .jxf-zone .jxf, .ver-bloc")].filter(vis).map(e => e.className), fen: !!document.querySelector(".cj-fond"), deb: document.documentElement.scrollWidth > innerWidth + 1,
    coupe: [...v.querySelectorAll(".cj-c")].some(c => { const e = c.querySelector(".cj-e").getBoundingClientRect(), n = c.querySelector(".cj-n").getBoundingClientRect(), b = c.querySelector(".cj-b").getBoundingClientRect(), r = c.getBoundingClientRect(); return e.left < n.right || e.right > r.right || b.top < e.bottom || b.bottom > r.bottom; }), pas: !document.querySelector(".jx-switch .jx-pas").hidden }; });
const toucher = async (p, k) => { const l = p.locator('.cj-c[data-cj="' + k + '"]'); await l.scrollIntoViewIfNeeded(); await l.click(); await p.waitForTimeout(400); };
const dialogue = p => p.evaluate(() => { const e = document.querySelector("[data-cj-boite]"), r = e && e.getBoundingClientRect(), h = document.querySelector(".cj-t"), q = h && h.getBoundingClientRect(); return { fond: !!document.querySelector(".cj-fond"), txt: e ? e.innerText : "", haut: r && r.top, sousTete: !!(r && q && r.top >= q.bottom - 1), larg: r && r.width, dessus: !!(r && e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 40))), vis: e ? [...e.children].filter(x => x.getClientRects().length).map(x => x.className) : [], deb: e ? e.scrollWidth > e.clientWidth + 1 : false }; });
const cap = (p, n) => p.screenshot({ path: path.join(OUT, n + ".png") });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), T = [];
  T.push(async () => { for (const [sombre, large] of [[true, 390], [false, 360]]) { const S = await page(b, { quand: "2027-01-09T12:00:00", fait: true, sombre, large }), { p } = S, tag = sombre ? "sombre 390" : "clair 360"; let e = await lire(p); await p.evaluate(() => scrollTo(0, 0)); await cap(p, "9janv-" + tag.replace(" ", "-"));
    ok(e.on && e.cases.map(x => x.n + x.k).join() === "1grand,8petit,8photo,12enquete,16fouille,16ori", "le 9 janvier (" + tag + ") : 6 cases dans l'ordre d'ouverture", e.cases);
    ok(!e.cartes.length && !e.fen, "les anciennes cartes et la ligne « ver · Baron » ne sont plus sur la page (" + tag + ")", e.cartes);
    const [g, pj, ph, en, fo, or] = e.cases;
    ok(g.t === "✅ Joué · 2e" && /Baron : \d+ \/ 392/.test(g.l) && parseFloat(g.bar) > 0 && !g.point, "le 1er : « ✅ Joué · 2e », la vie du Baron, pas de point (" + tag + ")", g);
    ok(pj.t === "▶ À jouer" && pj.point && ph.t === "▶ À jouer" && ph.point && /jusqu'au 15/.test(ph.l), "petit jeu et photo : à jouer, point rouge sur leur case (" + tag + ")", [pj, ph]);
    ok(en.ferme && en.t === "🔒 3 j" && en.l === "ouvre mardi" && fo.ferme && fo.l === "ouvre samedi 16" && or.ferme && ![en, fo, or].some(x => x.point), "enquête, fouille, orientation : fermées avec leur jour, sans point (" + tag + ")", [en, fo, or]);
    ok(!e.deb && !e.coupe, "rien ne déborde, rien ne se recouvre (" + tag + ")", e);
    await toucher(p, "grand"); let d = await dialogue(p); await cap(p, "fenetre-" + tag.replace(" ", "-"));
    ok(d.fond && /EXEMPLE GRAND JEU/i.test(d.txt) && d.sousTete && d.dessus && !d.deb && d.vis.some(x => /ver-bloc/.test(x)) && !d.vis.some(x => /sem-bloc/.test(x)), "toucher le 1er : la carte du grand jeu en fenêtre, le Baron en haut, rien d'autre (" + tag + ")", d);
    await p.click(".vb-entree"); await p.waitForTimeout(200); const vb = await p.evaluate(() => !!document.querySelector(".vb-ov")); await p.evaluate(() => fermerFenetreOuverte()); let q = await p.evaluate(() => [!!document.querySelector(".vb-ov"), !!document.querySelector(".cj-fond")]);
    ok(vb && !q[0] && q[1], "la fiche du Baron s'ouvre par-dessus ; « retour » ferme d'abord la fiche (" + tag + ")", q);
    await p.evaluate(() => { document.querySelector("[data-cj-boite]").scrollTop = 60; }); await p.waitForTimeout(100); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(700); d = await dialogue(p); const y = await p.evaluate(() => (document.querySelector("[data-cj-boite]") || {}).scrollTop);
    ok(d.fond && /EXEMPLE GRAND JEU/i.test(d.txt) && y === 60, "la page se redessine : la fenêtre reste, au même endroit (" + tag + ")", [d.fond, y]);
    await p.evaluate(() => fermerFenetreOuverte()); await p.waitForTimeout(100); e = await lire(p); ok(!e.fen && !e.cartes.length && e.cases.length === 6, "bouton retour : on revient aux cases (" + tag + ")", e.cartes);
    await toucher(p, "enquete"); d = await dialogue(p); ok(d.fond && /arrivent ce jour-là/.test(d.txt) && !d.deb, "case fermée : sa petite fiche, rien de plus (" + tag + ")", d.txt); await p.click(".cj-ret"); await p.waitForTimeout(100);
    const foc = await p.evaluate(() => [!!document.querySelector(".cj-fond"), (document.activeElement.dataset || {}).cj]); ok(!foc[0] && foc[1] === "enquete", "« ‹ Les jeux » ferme et rend la case (" + tag + ")", foc);
    await toucher(p, "photo"); ok(await p.evaluate(() => !!document.querySelector(".ph-ov") && !document.querySelector(".cj-fond")), "📸 : la fenêtre du concours s'ouvre tout de suite (" + tag + ")"); await p.evaluate(() => fermerFenetreOuverte()); await p.waitForTimeout(200);
    e = await lire(p); ok(!e.cases[2].point, "📸 ouvert une fois : son point s'éteint (" + tag + ")", e.cases[2]);
    await toucher(p, "petit"); ok(await p.evaluate(() => !!document.querySelector(".sem-ov") && !document.querySelector(".cj-fond")), "🎲 : le petit jeu s'ouvre tout de suite (" + tag + ")"); await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(200);
    await toucher(p, "grand"); await p.evaluate(() => jxAllerOnglet("classement")); await p.waitForTimeout(100); e = await lire(p); ok(!e.fen && !e.on && !e.cases.length, "un autre onglet : la fenêtre se ferme, les cases se cachent (" + tag + ")", e);
    await p.evaluate(() => jxAllerOnglet("jouer")); await toucher(p, "grand"); await p.evaluate(() => allerA("classement")); await p.waitForTimeout(200); ok(await p.evaluate(() => !document.querySelector(".cj-fond")), "une autre page : la fenêtre se ferme (" + tag + ")");
    await p.evaluate(() => allerCarteMJ()); await p.waitForTimeout(900); ok(await p.evaluate(() => !!document.querySelector(".cj-fond") && /EXEMPLE/i.test(document.querySelector("[data-cj-boite]").innerText)), "« C'est parti ! » : la case du grand jeu s'ouvre (" + tag + ")");
    await p.keyboard.press("Escape"); ok(await p.evaluate(() => !document.querySelector(".cj-fond")), "Échap ferme (" + tag + ")"); ok(!S.err.length, "aucune erreur (" + tag + ")", S.err); await S.ctx.close(); } });
  T.push(async () => { const S = await page(b, { quand: "2027-01-01T12:00:00" }), { p } = S, e = await lire(p); await cap(p, "1janv");
    ok(e.cases.length === 6 && e.cases[0].t === "▶ À jouer" && e.cases[0].point && e.cases.slice(1).every(x => x.ferme && !x.point) && e.pas, "le 1er janvier : seule la 1re case est ouverte, avec son point", e.cases);
    await toucher(p, "petit"); const d = await dialogue(p); ok(d.fond && /ouvre le vendredi 8|ouvre le 8/.test(d.txt), "petit jeu fermé : sa fiche « ouvre le 8 »", d.txt); ok(!S.err.length, "1er janvier : aucune erreur", S.err); await S.ctx.close(); });
  T.push(async () => { const S = await page(b, { quand: "2027-01-20T12:00:00", sem: true, fait: true, sombre: true }), { p } = S; let e = await lire(p); await cap(p, "20janv");
    ok(e.cases.every(x => !x.ferme) && e.cases[1].t === "✅ Joué · 1er" && !e.cases[1].point && e.cases[2].t === "🗳️ À voter", "le 20 : tout est ouvert, petit jeu « ✅ Joué · 1er », photo « à voter »", e.cases);
    await toucher(p, "enquete"); ok(await p.evaluate(() => !document.querySelector(".cj-fond") && !!document.querySelector(".regles, .av-case, [role=dialog]")), "🔎 : la fenêtre de l'enquête s'ouvre tout de suite"); await p.evaluate(() => fermerFenetreOuverte()); await p.waitForTimeout(200);
    await toucher(p, "ori"); ok(await p.evaluate(() => !document.querySelector(".cj-fond") && !!document.querySelector(".regles, .av-case, [role=dialog]")), "🧭 : la fenêtre de la course s'ouvre tout de suite"); await p.evaluate(() => fermerFenetreOuverte()); await p.waitForTimeout(200);
    await toucher(p, "fouille"); const d = await dialogue(p); await cap(p, "20janv-fouille"); ok(d.fond && /Fouiller/.test(d.txt), "🗝️ : la fiche de la fouille en fenêtre, avec « Fouiller »", d.txt);
    await p.click("[data-cj-boite] [data-jxf-piste]"); await p.waitForTimeout(600); ok(await p.evaluate(() => !document.querySelector(".cj-fond") && jxMode() === "bourse"), "« Fouiller » : la fenêtre se ferme, on part sur la carte"); ok(!S.err.length, "20 janvier : aucune erreur", S.err); await S.ctx.close(); });
  T.push(async () => { const S = await page(b, { quand: "2027-02-10T12:00:00", large: 1366 }), { p } = S, e = await lire(p); await cap(p, "fevrier-ordi");
    ok(e.cases.length === 6 && e.cases[0].bar === "37.5%" && /Ensemble : 150 \/ 400/.test(e.cases[0].l) && e.cases.some(x => x.k === "ori" && x.n === 14) && !e.deb && !e.coupe, "février, ordinateur : l'objectif commun sur la 1re case, l'orientation le 14", e.cases); await toucher(p, "grand"); await cap(p, "fevrier-ordi-fenetre"); const d = await dialogue(p); ok(d.fond && d.larg <= 640 && d.dessus, "ordinateur : fenêtre de 640 px au plus", d); ok(!S.err.length, "février : aucune erreur", S.err); await S.ctx.close(); });
  T.push(async () => { for (const [q, att] of [["2027-12-06T12:00:00", "fouille,enquete,ori"], ["2028-01-05T12:00:00", ""], ["2026-12-28T12:00:00", ""]]) { const S = await page(b, { quand: q }), { p } = S, e = await lire(p); await cap(p, q.slice(0, 10));
    const k = e.cases.map(x => x.k).filter(x => x !== "grand").join(); ok(k === att && e.on === !!att && !S.err.length, q.slice(0, 10) + " : " + (att ? "cases " + att : "pas de cases, page d'avant"), [e, S.err]); await S.ctx.close(); } });
  const q = process.argv[2]; await Promise.all((q ? [T[+q]] : T).map(f => f().catch(e => ok(false, "test interrompu : " + e.message.slice(0, 300)))));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
