/* Test (16/12/2026, Théo : « organiser pareil que les succès côté Bourse… tout mettre… en haut, si on clique, afficher chaque objet qui a quoi ») ·
   🎮 Jeux › 🎖️ Butin › 🎁 Objets organisé comme les succès de la Bourse, et l'image floue de la récompense de chaque Légende des jeux.
   Répond OUI / NON à :
     1. titre « 🎁 Les objets des jeux », « x/N à toi » juste dessous (dans la légende, 17/12/2026) (N = les objets visibles pour ce joueur à cette date, x = les siens) ;
     2. tableau des pilotes : chacun avec son nombre d'objets, du plus grand au plus petit ; toucher un nom = ses objets (sa tête, « ✕ Tous ») ;
        toucher à nouveau ou « ✕ Tous » = tout le monde ;
     3. 3 cases fixes (Tous · ✅ À toi · 🔒 À gagner), jamais de rangée qui défile ; les familles = des titres dans la grille, dans l'ordre, avec « a / b » ;
        bons objets, bons compteurs ; filtré sur un pilote, « à <nom> » ;
     3b. un objet UNIQUE (Légende) déjà gagné par Kévin : net, « 🏆 Kévin », sans cadenas, absent de « 🔒 À gagner », présent dans les objets de Kévin ;
     4. vignettes floues (pas à toi) et nettes (à toi) aux bons endroits ; un objet secret reste « ??? », jamais flouté ;
     5. une case touchée s'ouvre (son explication) ; une case à soi garde « Équiper / Mettre » ou « ✓ Porté » ; « ✨ Nouveau » reste ;
        « 🔒 À gagner » : les objets du mois en cours d'abord ;
     6. dates (un joueur, Clément) : 20/12/2026, 15/1/2027, 15/10/2027, 26/12/2027, 15/1/2028 : rien avant sa date (Failles, ticket d'or, plaques des
        grands jeux à venir) ; l'admin (hors « vue joueur ») voit en avance ;
     7. Légendes des jeux : la carte 🎫 Ticket d'or (dès octobre 2027) a l'image floue de sa plaque ; chaque carte des jeux a une image ;
     8. 390 et 360 px, clair et sombre : rien ne déborde ni ne se recouvre, zones à toucher ≥ 40 px ; processeur ralenti ×4 : dessin rapide, pas de 3D ;
     9. 0 erreur JS ;
    10. (v23.95) chaque case fermée montre le VRAI objet (la vraie plaque avec son texte, le vrai casque…), jamais l'icône générique (svgObjet).
   FAUSSES données uniquement (https://script.google.com/** intercepté), jamais un montant. Captures 390 px, DSF 2 (CAPTURES=dossier).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  PORT=8771 CAPTURES=dossier node outils-tests/tbutin-objets.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "butin-objets"); fs.mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko++; };
const num = q => +q.slice(0, 10).replace(/-/g, "");

/* ---------- le faux serveur : il suit les dates comme le vrai (même principe que tverrous-dates.js) ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, o) => ({ ok: true, version: 188, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
function repondre(c, o, j, t) {
  const a = c.action || "";
  if (a === "failles") return j < 20271201 ? { ok: true, ouvert: false, maintenant: t } : { ok: true, ouvert: true, aujourdhui: j, maintenant: t, fige: j > 20271224, cases: [], mes: {}, classements: {}, roi: [], finale: null };
  if (a === "jeux") return j < 20270101 ? { ok: true, ouvert: false } : { ok: true, saison: 2027, ouvert: j <= 20271231, aujourdhui: j, fini: j > 20271231, champions: [], classement: NOMS.map(nom => ({ nom, pts: 0, victoires: 0, grand: 0, rang: 1, exaequo: true })),
    mois: Array.from({ length: Math.min(12, j < 20280101 ? Math.floor(j / 100) % 100 : 12) }, (_, i) => ({ mois: 202701 + i, fige: 202701 + i < Math.floor(j / 100), grand: null, petits: [], chasse: null, total: {}, victoires: {} })), jours: {}, stats: {}, legendes: {} };
  if (a === "awards" || a === "voteAvent" || a === "voteNoel") return { ok: true, visible: false };
  if (a === "semaine") return { ok: true, ouvert: j >= 20270101, maintenant: t, semaines: [] };
  if (a === "tresors") return { ok: true, tresors: [], trouves: [], total: 0, maintenant: t };
  if (a === "avent" || a === "aventCase") return { ok: true, ouvert: false, repart: 1 };
  if (["faillesEvt", "faillesFin", "tickets", "mj", "coffre"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil"].includes(a)) return { ok: true };
  return donnees(o.session, o);
}
const CLEMENT = { role: "perso", nom: "Clément" }, ADMIN = { role: "admin" };

/** o : { quand (ISO, heure de Paris), session, admin, sombre, largeur } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.largeur || 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const t = new Date(o.quand + "+01:00"), j = num(o.quand);
  await p.clock.setFixedTime(t);
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(repondre(c, o, j, t.getTime())) }); });
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:jeux", "jxOnglet:objets"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.baVu." + y, "999999"));
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: !!o.admin });
  await p.goto(URL + "#trophees");
  for (let i = 0; ; i++) { try { await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 }); break; }
    catch (e) { if (i >= 3 || !/context|navigat|destroyed/i.test(e.message)) throw e; await p.waitForLoadState("load"); } }
  await p.waitForTimeout(2200);
  return { ctx, p, err, j };
}
/** ferme ce qui s'ouvre tout seul, puis 🎮 Jeux › 🎖️ Butin › (sous-onglet) */
async function butin(p, sous) {
  await p.evaluate(s => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-ov, .ann-ov").forEach(x => x.remove());
    try { allerA("trophees"); } catch (e) { } jxChoisir("jeux"); try { stock.set("versus.jxOnglet", "objets"); } catch (e) { } JX_OBJ.sous = s; JX_OBJ.q = ""; JX_OBJ.nom = null; JX_OBJ.tri = "tous"; rendreTrophees(); }, sous);
  await p.waitForTimeout(500);
  await p.evaluate(s => { const t = document.querySelector("#v-trophees .jx-tabs [data-jxo='objets']"); if (t && t.getAttribute("aria-selected") !== "true") t.click();
    const b = document.querySelector("#v-trophees [data-jx-sous='" + s + "']"); if (b && b.getAttribute("aria-selected") !== "true") b.click(); }, sous);
  await p.waitForTimeout(400);
}
/** les faux objets de chacun : pris dans la liste visible du joueur (jxObjets, inchangée), puis debloques() remplacé (Kévin : tous sauf un, au plus 4 ; Théo 2 ; Clément 1 ; Devlin 1) */
async function fauxGains(p) {
  return p.evaluate(() => { const L = jxObjets().L.filter(x => !x.sp && !objetCache(x.slot, x.id)), k = L.map(x => x.slot + "." + x.id);
    const U = jxObjets().L.find(x => !x.sp && jxObjUnique(x)), u = U ? U.slot + "." + U.id : null, k2 = k.filter(x => x !== u);   // 💎 un objet unique, à Kévin seul
    const G = { Kévin: k2.slice(0, Math.max(1, Math.min(4, k2.length - 1))).concat(u ? [u] : []), Théo: k2.slice(1, 3), Clément: k2.slice(2, 3), Devlin: k2.slice(0, 1), Nicolas: [], U: u };
    const d0 = window.debloques; window.debloques = n => { const s = new Set(d0(n)); (G[n] || []).forEach(x => s.add(x)); return s; };
    rendreTrophees(); return G; });
}
/** l'état de la grille à l'écran */
const lire = p => p.evaluate(() => { const z = document.querySelector(".jx-objets"); if (!z) return null;
  const cases = [...z.querySelectorAll("li.jx-oc")].map(li => { const ov = li.querySelector(".jx-ov"), f = ov && ov.firstElementChild ? getComputedStyle(ov.firstElementChild).filter : "none";
    return { k: li.querySelector("[data-jx-obj]").dataset.jxObj, fam: li.dataset.fam, bloque: li.classList.contains("bloque"), pris: li.classList.contains("pris"), cache: ov.classList.contains("cache"), flou: /blur/.test(f), nom: li.querySelector(".jx-on").textContent, lock: !!li.querySelector(".jx-olock"), ok: !!li.querySelector(".jx-obok"),
      equip: !!li.querySelector("[data-jx-equip]"), porte: !!li.querySelector(".jx-oporte"), nouv: !!li.querySelector(".jx-onew"), ouvert: li.classList.contains("ouvert"), txt: li.innerText }; });
  return { titre: z.querySelector(".vit-h").textContent + " · " + ((z.querySelector(".jx-otab .ex-leg") || {}).textContent || ""), /* 📏 17/12/2026 : « x/N à toi » dans la légende */ tab: [...z.querySelectorAll(".jx-otab [data-jx-onom]")].map(b => [b.dataset.jxOnom, +b.querySelector("b").textContent, b.getAttribute("aria-pressed")]),
    fil: (z.querySelector(".jx-ofil") || {}).innerText || "", filAv: !!z.querySelector(".jx-ofil .av, .jx-ofil svg"), tris: [...z.querySelectorAll("[data-jx-otri]")].map(b => [b.dataset.jxOtri, b.textContent.trim(), b.getAttribute("aria-pressed")]),
    fams: [...z.querySelectorAll("h4.jx-ofam")].map(h => { const ul = h.nextElementSibling; return { f: h.dataset.fam, t: h.textContent, ks: ul ? [...ul.querySelectorAll("li.jx-oc")].map(li => li.dataset.fam) : [] }; }),
    cases, vide: (z.querySelector(".jx-ovide") || {}).textContent || "", texte: z.innerText }; });
const clic = async (p, sel) => { await p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error("introuvable : " + s); e.click(); }, sel); await p.waitForTimeout(250); };
const memes = (a, b) => a.length === b.length && a.every(x => b.includes(x));

(async () => {
  const b = await chromium.launch();
  /* ---------- 1 à 5 : un joueur (Clément), le 20/12/2026, faux objets pour chacun ; captures clair et sombre ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await page(b, { quand: "2026-12-20T10:00:00", session: CLEMENT, sombre });
    await butin(p, "objets"); const G = await fauxGains(p); await p.waitForTimeout(300);
    const L = await p.evaluate(() => jxObjets().L.map(x => ({ k: x.slot + "." + x.id, a: x.a })));
    let s = await lire(p);
    const N = L.length, mes = L.filter(x => x.a).length;
    ok(s && N > 0 && s.titre.includes("Les objets des jeux") && s.titre.includes(mes + "/" + N + " à toi") && mes === G.Clément.length, "1. titre « 🎁 Les objets des jeux » et « " + mes + "/" + N + " à toi » juste dessous (N = objets visibles pour Clément ce jour-là)" + tag, s && s.titre);
    const attendu = NOMS.map(n => [n, (G[n] || []).length]).sort((x, y) => y[1] - x[1]);
    ok(s.tab.length === NOMS.length && s.tab.every((x, i) => x[1] === attendu[i][1]) && s.tab.every(x => x[1] === G[x[0]].length) && s.tab.every((x, i) => !i || s.tab[i - 1][1] >= x[1]),
      "2. tableau des pilotes : chacun avec son nombre d'objets, du plus grand au plus petit" + tag, { tab: s.tab, attendu });
    ok(s.cases.length === N && memes(s.cases.map(c => c.k), L.map(x => x.k)), "1. « Tous » : tous les objets visibles, exactement ceux d'avant (jxObjets)" + tag, { n: s.cases.length, N });
    ok(s.cases.every(c => c.bloque === (!G.Clément.includes(c.k) && c.k !== G.U)) && s.cases.filter(c => c.bloque).every(c => c.lock), "4. cadenas 🔒 sur chaque objet qui n'est pas à Clément (sauf l'objet unique déjà pris), aucun sur les siens" + tag);
    const cu = s.cases.find(c => c.k === G.U);
    if (G.U) ok(cu && cu.pris && !cu.bloque && !cu.lock && !cu.flou && /🏆 Kévin/.test(cu.txt), "3b. l'objet unique " + G.U + " gagné par Kévin : net, « 🏆 Kévin », sans cadenas" + tag, cu);
    const ordre = await p.evaluate(() => JX_OFAM.map(f => f[0]));
    ok(s.fams.length > 0 && s.fams.every(f => f.ks.length && f.ks.every(x => x === f.f)) && s.fams.every((f, i) => !i || ordre.indexOf(s.fams[i - 1].f) < ordre.indexOf(f.f))
      && s.fams.every(f => { const z = s.cases.filter(c => c.fam === f.f); return f.t.endsWith(z.filter(c => G.Clément.includes(c.k)).length + " / " + z.length); }),
      "3. les familles en titres (" + s.fams.map(f => f.f).join(", ") + "), dans l'ordre, chacune avec ses objets et « a / b »" + tag, s.fams.map(f => f.t));
    ok(s.cases.filter(c => c.bloque && !c.cache).every(c => c.flou) && s.cases.filter(c => !c.bloque).every(c => !c.flou), "4. vignette FLOUE tant que ce n'est pas à toi, NETTE une fois à toi" + tag, s.cases.map(c => [c.k, c.bloque, c.flou]));
    ok(!s.cases.some(c => c.bloque) || s.cases.findIndex(c => c.bloque) > s.cases.findIndex(c => !c.bloque), "« Tous » : les tiens d'abord" + tag);
    // 🖼️ v23.95 (Théo, 17/12/2026 : « Hiver 2026 on a un badge jaune… c'est pas du tout ça qu'on gagne ») : la case FERMÉE montre le vrai objet
    await p.waitForTimeout(300);   // les cases du bas se dessinent juste après l'affichage
    const vr = await p.evaluate(() => [...document.querySelectorAll(".jx-objets li.jx-oc:not(.ouvert)")].map(li => { const k = li.querySelector("[data-jx-obj]").dataset.jxObj, ov = li.querySelector(".jx-ov");
      return { k, plaque: k.startsWith("plaque."), vraie: !!ov.querySelector(".pq-pe .pe, .plaque.grande"), texte: (ov.querySelector(".pe-nom, .plaque") || {}).textContent || "", generique: !!ov.querySelector("svg.obj"), vide: !ov.firstElementChild, cache: ov.classList.contains("cache") }; }));
    const pq = vr.filter(v => v.plaque && !v.cache);
    ok(pq.length >= 1 && pq.every(v => v.vraie && v.texte.trim().length > 0 && !v.generique), "10. la case fermée d'une plaque montre la VRAIE plaque (son style et son texte « " + (pq[0] || {}).texte + " »), plus l'écusson générique" + tag, pq);
    ok(vr.every(v => !v.generique && !v.vide), "10. aucune case fermée avec l'icône générique (svgObjet) ni vide : chaque objet a son vrai dessin" + tag, vr.filter(v => v.generique || v.vide));
    await p.evaluate(() => scrollTo(0, document.querySelector(".jx-objets").getBoundingClientRect().top + scrollY - 8)); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(DOSSIER, "1-objets-tous" + suf + ".png") });
    // 2 · toucher Kévin
    await clic(p, '.jx-otab [data-jx-onom="Kévin"]'); s = await lire(p);
    ok(/Objets de Kévin/i.test(s.fil) && s.fil.includes(G.Kévin.length + " / " + N) && /✕ Tous/.test(s.fil) && s.filAv && s.cases.length === N && memes(s.cases.filter(c => c.ok).map(c => c.k), G.Kévin) && s.tab.find(x => x[0] === "Kévin")[2] === "true",
      "2. toucher Kévin : « Tous » garde les " + N + " objets, ✓ sur ses " + G.Kévin.length + ", sa tête, « ✕ Tous »" + tag, { fil: s.fil, cases: s.cases.map(c => [c.k, c.ok]), G: G.Kévin });
    const tk = s.tris.find(x => x[0] === "a");
    ok(tk && /À Kévin/.test(tk[1]) && tk[1].endsWith(String(G.Kévin.length)) && /\d+\/\d+$/.test(s.tris.find(x => x[0] === "tous")[1]) && s.tris.find(x => x[0] === "tous")[1].endsWith(G.Kévin.length + "/" + N),
      "3. filtré sur Kévin : « ✅ À Kévin " + G.Kévin.length + " » et « Tous " + G.Kévin.length + "/" + N + " »" + tag, s.tris);
    await p.screenshot({ path: path.join(DOSSIER, "2-objets-kevin" + suf + ".png") });
    await clic(p, '[data-jx-otri="b"]'); s = await lire(p);
    ok(memes(s.cases.map(c => c.k), L.map(x => x.k).filter(k => !G.Kévin.includes(k))), "3. filtré sur Kévin, « 🔒 À gagner » = ce qui lui manque" + tag);
    await clic(p, '.jx-ofil [data-jx-onom="Kévin"]'); s = await lire(p);
    ok(!s.fil && s.cases.length === N && s.tab.every(x => x[2] === "false"), "2. « ✕ Tous » : retour à tout le monde" + tag, { fil: s.fil, n: s.cases.length });
    await clic(p, '.jx-otab [data-jx-onom="Devlin"]'); await clic(p, '.jx-otab [data-jx-onom="Devlin"]'); s = await lire(p);
    ok(!s.fil && s.cases.length === N, "2. toucher à nouveau le même nom : retour à tout le monde" + tag);
    // 3 · les tris
    await clic(p, '[data-jx-otri="a"]'); s = await lire(p);
    ok(memes(s.cases.map(c => c.k), G.Clément) && /À toi/.test(s.tris.find(x => x[0] === "a")[1]), "3. « ✅ À toi » : les objets de Clément" + tag, s.cases.map(c => c.k));
    await clic(p, '[data-jx-otri="b"]'); s = await lire(p);
    const cur = await p.evaluate(() => Math.floor(aujNum() / 100)), moisDe = await p.evaluate(k => k.map(x => { const [sl, id] = x.split("."); return jxObjMois({ slot: sl, id }); }), s.cases.map(c => c.k));
    const premAutre = moisDe.findIndex(m => m !== cur), dernCur = moisDe.lastIndexOf(cur);
    ok(memes(s.cases.map(c => c.k), L.filter(x => !x.a && x.k !== G.U).map(x => x.k)) && s.tris.find(x => x[0] === "b")[1].endsWith(String(N - mes - (G.U ? 1 : 0))), "3. « 🔒 À gagner » : tout ce qui n'est pas à Clément ni déjà pris (" + (N - mes - (G.U ? 1 : 0)) + ")" + tag, s.tris);
    ok(!s.cases.some(c => c.k === G.U), "3b. l'objet unique de Kévin n'est PAS dans « 🔒 À gagner » de Clément" + tag);
    ok(dernCur < 0 || premAutre < 0 || dernCur < premAutre, "5. « 🔒 À gagner » : les objets du mois en cours d'abord" + tag, moisDe);
    await p.evaluate(() => scrollTo(0, document.querySelector(".jx-objets").getBoundingClientRect().top + scrollY - 8)); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(DOSSIER, "3-tri-a-gagner" + suf + ".png") });
    ok(s.tris.length === 3, "3. exactement 3 cases de tri (Tous · À toi · À gagner), plus aucune famille en onglet" + tag, s.tris.map(x => x[0]));
    // 5 · une case ouverte, l'équipement, ✨ Nouveau
    await clic(p, '[data-jx-otri="tous"]');
    const k0 = G.Clément[0], kb = L.find(x => !x.a).k;
    await clic(p, '[data-jx-obj="' + kb + '"]'); s = await lire(p);
    const ex = await p.evaluate(k => { const [sl, id] = k.split("."); return texteOrigineItem(jxNom(), sl, id); }, kb), cb = s.cases.find(c => c.k === kb);
    ok(cb && cb.ouvert && cb.txt.includes(ex.p) && cb.txt.includes(ex.t), "5. toucher une case l'ouvre : son explication (texte de texteOrigineItem)" + tag, { cb: cb && cb.txt, ex });
    await p.evaluate(k => document.querySelector('[data-jxb="obj-' + k + '"]').scrollIntoView({ block: "center" }), kb); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(DOSSIER, "4-case-ouverte" + suf + ".png") });
    await clic(p, '[data-jx-obj="' + kb + '"]'); s = await lire(p);
    ok(!s.cases.some(c => c.ouvert), "5. toucher à nouveau : la case se referme" + tag);
    const c0 = s.cases.find(c => c.k === k0);
    ok(c0 && c0.ok && !c0.lock && !c0.equip, "5. une case à soi fermée : petit ✓ dans le coin, pas de bouton (la case reste compacte)" + tag, c0);
    await clic(p, '[data-jx-obj="' + k0 + '"]'); s = await lire(p); const c0o = s.cases.find(c => c.k === k0);
    ok(c0o && (c0o.equip || c0o.porte), "5. une case à soi ouverte : « Équiper / Mettre » ou « ✓ Porté »" + tag, c0o);
    await clic(p, '[data-jx-obj="' + k0 + '"]');
    await p.evaluate(k => { JX_OBJ.nouv = [k]; rendreTrophees(); }, k0); await p.waitForTimeout(250); s = await lire(p);
    ok(s.cases.find(c => c.k === k0).nouv && s.cases.filter(c => c.nouv).length === 1, "5. « ✨ Nouveau » reste sur un objet gagné pas encore vu" + tag);
    await p.evaluate(() => { JX_OBJ.nouv = []; rendreTrophees(); }); await p.waitForTimeout(200);
    if (c0o && c0o.equip) { await clic(p, '[data-jx-obj="' + k0 + '"]'); await clic(p, '[data-jx-equip="' + k0 + '"]'); await p.waitForTimeout(900);
      const e = await p.evaluate(() => ({ mode: jxMode(), pod: typeof ETAT !== "undefined" && ETAT.podium }));
      ok(e.mode !== "jeux", "5. « Équiper » : comme avant, on part vers l'Écurie / la Vitrine avec l'objet" + tag, e); }
    ok(!err.length, "9. 0 erreur JS" + tag, err); await ctx.close(); }

  /* ---------- 4 · un objet secret (ticket d'or sans gagnant, octobre 2027) reste « ??? », jamais flouté ; 7 · la carte Ticket d'or floue ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await page(b, { quand: "2027-10-15T10:00:00", session: CLEMENT, sombre });
    await butin(p, "objets"); const s = await lire(p);
    const sec = s.cases.filter(c => /ticketor|feuilledor/.test(c.k));
    ok(sec.length >= 1 && sec.every(c => c.nom === "???" && c.cache && !c.flou && c.lock), "4. 15/10/2027 : les objets du ticket d'or (secrets) restent « ??? », jamais floutés" + tag, sec);
    await butin(p, "legendes");
    const lg = await p.evaluate(() => { const c = document.querySelector('#vit-legendes-jeux [data-lg="ticket"]'); if (!c) return null; const g = c.querySelector(".lg-gn");
      return { flou: !!g && g.classList.contains("lg-flou") && /blur/.test(getComputedStyle(g).filter), plaque: !!(g && g.querySelector(".lg-gi-plaque .pq-pe, .lg-gi-plaque svg")), n: g ? g.querySelectorAll(".lg-gi").length : 0,
        toutes: [...document.querySelectorAll("#vit-legendes-jeux .lg")].map(x => [x.dataset.lg, !!x.querySelector(".lg-gn, .lg-gr")]) }; });
    ok(lg && lg.flou && lg.plaque && lg.n === 1, "7. Légendes : la carte 🎫 Ticket d'or montre sa plaque, FLOUE (personne ne l'a trouvée)" + tag, lg);
    // le Roi de Noël 2026 sans roi (personne couronné dans ces fausses données) n'a plus rien à gagner après Noël : pas d'image, comme le calendrier
    ok(lg && lg.toutes.length >= 6 && lg.toutes.every(x => x[1] || x[0] === "roi"), "7. chaque carte des Légendes des jeux encore à gagner a l'image de sa récompense" + tag, lg && lg.toutes);
    await p.evaluate(() => document.querySelector('#vit-legendes-jeux [data-lg="ticket"]').scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(DOSSIER, "5-legendes-ticket-flou" + suf + ".png") });
    ok(!err.length, "9. 0 erreur JS (15/10/2027)" + tag, err); await ctx.close(); }

  /* ---------- 6 · rien avant sa date, pour un joueur ; l'admin voit en avance ---------- */
  /* les 3 objets du monde de décembre (fracture, glitch, portails) se voient toute l'année comme les autres mondes (règle du 12/12/2026 : texte commun des mondes,
     famille 🗺️ Mondes) ; tout le reste des Failles, jamais avant le 1/12/2027 */
  const FAILLES = /^(fa\.|plaque\.invasion27|livree\.double27|plaque\.roifailles27|livree\.roifailles)/, MONZA = /^(casque\.fracture|trainee\.glitch|fond\.portails)$/;
  for (const q of ["2026-12-20T10:00:00", "2027-01-15T10:00:00", "2027-10-15T10:00:00", "2027-12-26T10:00:00", "2028-01-15T10:00:00"]) {
    const { ctx, p, err, j } = await page(b, { quand: q, session: CLEMENT }), tag = " (" + q.slice(0, 10) + ")";
    await butin(p, "objets");
    const s = await lire(p), L = await p.evaluate(() => jxObjets().L.map(x => x.slot + "." + x.id)), MJ = await p.evaluate(() => MJ_OBJETS), ym = Math.floor(j / 100);
    const ks = s ? s.cases.map(c => c.k) : [], tris = s ? s.tris.map(x => x[0]) : [];
    ok(s && memes(ks, L), "6. les cases = exactement les objets visibles d'avant (jxObjets : mêmes verrous)" + tag, { ks: ks.length, L: L.length });
    if (j < 20271201) { ok(!ks.some(k => FAILLES.test(k)) && !s.fams.some(f => f.f === "failles") && !/Failles|Fléau/i.test(s.texte) && !s.cases.some(c => c.fam === "failles"), "6. rien des Failles avant le 1/12/2027 (ni objet, ni famille, ni « Failles » ni « Fléau » ; la traînée « Faille » du monde de décembre se voit comme avant)" + tag, { k: ks.filter(k => FAILLES.test(k)), t: /Failles|Fléau/i.test(s.texte) });
      const mz = ks.filter(k => MONZA.test(k));
      for (const k of mz) await clic(p, '[data-jx-obj="' + k + '"]');   // chaque objet du monde de décembre ouvert : son texte reste celui des mondes
      const tx = mz.length ? await p.evaluate(() => document.querySelector(".jx-objets").innerText) : "";
      ok(s.cases.filter(c => MONZA.test(c.k)).every(c => c.fam === "mondes") && !/Failles|Fléau/i.test(tx), "6. les objets du monde de décembre : famille 🗺️ Mondes, aucun mot des Failles même ouverts" + tag, mz); }
    else ok(s.fams.some(f => f.f === "failles") && ks.includes("fa.etoile"), "6. dès décembre 2027 : la famille 🌀 Failles et l'étoile des Failles" + tag, tris);
    if (j < 20271001) ok(!ks.some(k => /ticketor|feuilledor/.test(k)), "6. rien du ticket d'or avant octobre 2027" + tag);
    else ok(ks.some(k => /ticketor/.test(k)), "6. le ticket d'or (« ??? ») apparaît en octobre 2027" + tag);
    ok(!ks.some(k => MJ[k] && MJ[k] > ym), "6. aucune plaque d'un grand jeu à venir" + tag, ks.filter(k => MJ[k] && MJ[k] > ym));
    await butin(p, "legendes");
    const tkc = await p.evaluate(() => !!document.querySelector('#vit-legendes-jeux [data-lg="ticket"]'));
    ok(j < 20271001 ? !tkc : tkc, "6. la carte 🎫 Ticket d'or : " + (j < 20271001 ? "absente avant octobre 2027" : "présente") + tag);
    if (j < 20261225) { const r = await p.evaluate(() => { const c = document.querySelector('#vit-legendes-jeux [data-lg="roi"] .fa-ag'); return c ? { net: c.classList.contains("net"), flou: /blur/.test(getComputedStyle(c.querySelector(".av-rf-i")).filter) } : null; });
      ok(r && !r.net && r.flou, "7. avant le 25/12/2026 : la carte 🎅 Roi de Noël montre sa récompense FLOUE (comme le calendrier)" + tag, r);
      await p.evaluate(() => document.querySelector('#vit-legendes-jeux [data-lg="roi"]').scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
      await p.screenshot({ path: path.join(DOSSIER, "6-legendes-roi-noel-flou.png") }); }
    ok(!err.length, "9. 0 erreur JS" + tag, err); await ctx.close(); }
  { // l'admin (hors « vue joueur ») voit en avance, comme avant ; en « vue joueur », comme un joueur
    const { ctx, p, err } = await page(b, { quand: "2026-12-20T10:00:00", session: ADMIN, admin: true });
    await butin(p, "objets"); let s = await lire(p);
    ok(s && s.cases.some(c => FAILLES.test(c.k)) && s.fams.some(f => f.f === "failles"), "6. l'admin voit les objets des Failles en avance (famille 🌀)", s && s.tris);
    const vj = await p.evaluate(() => { try { stock.set("versus.vueJoueur", typeof joueurAdmin === "function" && joueurAdmin() || "Théo"); return true; } catch (e) { return String(e); } });
    await butin(p, "objets"); s = await lire(p);
    const vue = await p.evaluate(() => typeof vueJoueur === "function" && vueJoueur());
    if (vue) ok(s && !s.cases.some(c => FAILLES.test(c.k)) && !s.fams.some(f => f.f === "failles"), "6. l'admin en « vue joueur » : comme un joueur (rien des Failles)", s && s.tris);
    else console.log("(info) vue joueur non basculée par le test : " + vj);
    ok(!err.length, "9. 0 erreur JS (admin)", err); await ctx.close(); }

  /* ---------- 3b · un objet unique déjà gagné par un ami (26/12/2027 : les Légendes des jeux sont là) ---------- */
  for (const sombre of [false, true]) { const tag = " (26/12/2027, " + (sombre ? "sombre" : "clair") + ")";
    const { ctx, p, err } = await page(b, { quand: "2027-12-26T10:00:00", session: CLEMENT, sombre });
    await butin(p, "objets"); const G = await fauxGains(p); await p.waitForTimeout(300);
    let s = await lire(p); const cu = s.cases.find(c => c.k === G.U);
    ok(G.U && cu && cu.pris && !cu.bloque && !cu.lock && !cu.flou && /🏆 Kévin/.test(cu.txt) && cu.fam === "legendes", "3b. l'objet unique " + G.U + " gagné par Kévin : net, « 🏆 Kévin », sans cadenas, sous 💎 Légendes" + tag, cu || { U: G.U, dans: s.cases.some(c => c.k === G.U), n: s.cases.length, fams: s.fams.map(f => f.t), vide: s.vide });
    await p.evaluate(k => { document.querySelectorAll(".regles, .aw-ov, .ba, .nvs").forEach(x => x.remove()); document.body.style.overflow = ""; document.querySelector('[data-jxb="obj-' + k + '"]').scrollIntoView({ block: "center" }); }, G.U); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(DOSSIER, "3b-unique-pris" + (sombre ? "-sombre" : "-clair") + ".png") });
    await clic(p, '[data-jx-otri="b"]'); s = await lire(p);
    ok(G.U && !s.cases.some(c => c.k === G.U) && s.cases.length && s.cases.every(c => c.bloque), "3b. il n'est PAS dans « 🔒 À gagner » de Clément" + tag);
    await clic(p, '[data-jx-otri="tous"]'); await clic(p, '.jx-otab [data-jx-onom="Kévin"]'); s = await lire(p);
    ok(s.cases.some(c => c.k === G.U), "3b. il est dans les objets de Kévin" + tag);
    await clic(p, '[data-jx-otri="b"]'); s = await lire(p);
    ok(!s.cases.some(c => c.k === G.U) && !s.cases.some(c => c.pris), "3b. « 🔒 À gagner » de Kévin : ni son objet, ni un unique pris par un autre" + tag);
    ok(!err.length, "9. 0 erreur JS" + tag, err); await ctx.close(); }

  /* ---------- 8 · lisibilité 390 / 360 px, clair / sombre ; fluidité ×4 ---------- */
  for (const largeur of [390, 360]) for (const sombre of [false, true]) { const tag = " (" + largeur + " px, " + (sombre ? "sombre" : "clair") + ")";
    const { ctx, p, err } = await page(b, { quand: "2027-12-26T10:00:00", session: CLEMENT, sombre, largeur });
    await butin(p, "objets"); await fauxGains(p); await p.waitForTimeout(300);
    for (const etape of ["tous", "ouvert", "kevin"]) {
      if (etape === "ouvert") { const k = await p.evaluate(() => document.querySelector(".jx-oc.bloque [data-jx-obj]").dataset.jxObj); await clic(p, '[data-jx-obj="' + k + '"]'); }
      if (etape === "kevin") { await clic(p, '[data-jx-obj].jx-ocb[aria-expanded="true"]'); await clic(p, '.jx-otab [data-jx-onom="Kévin"]'); }
      const m = await p.evaluate(() => { const z = document.querySelector(".jx-objets"), W = innerWidth, tri = z.querySelector(".jx-otri");
        const deb = [...z.querySelectorAll("*")].filter(e => !tri.contains(e) || e === tri).filter(e => !(e.closest("svg") && e.tagName.toLowerCase() !== "svg")).filter(e => {   /* v24.13 : on juge le dessin (svg) entier, pas ses morceaux internes, rognés par son cadre */ const r = e.getBoundingClientRect(); return r.width && (r.right > W + .5 || r.left < -.5); }).map(e => e.className.baseVal !== undefined ? "svg" : e.className);
        const cs = [...z.querySelectorAll("li.jx-oc")].map(e => e.getBoundingClientRect()), rec = [];
        for (let i = 0; i < cs.length; i++) for (let k = i + 1; k < cs.length; k++) { const a = cs[i], c = cs[k]; if (a.left < c.right - .5 && c.left < a.right - .5 && a.top < c.bottom - .5 && c.top < a.bottom - .5) rec.push([i, k]); }
        const debTxt = [...z.querySelectorAll(".jx-oc .jx-ok, .jx-oc .jx-on, .jx-opied")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className + ":" + e.textContent.slice(0, 20));
        // 📏 17/12/2026 (Théo : « aussi compact que les succès ») : le DESSIN des noms et des tris est fin (≤ 32 px), la ZONE à toucher reste ≥ 40 px grâce à un bord invisible (::after)
        const zone = e => { const h = e.getBoundingClientRect().height, a = getComputedStyle(e, "::after"); if (a.content === "none" || a.position !== "absolute") return h; const t = parseFloat(a.top) || 0, bo = parseFloat(a.bottom) || 0; return h - Math.min(0, t) - Math.min(0, bo); };
        const petits = [...z.querySelectorAll(".jx-otab button, .jx-ofil button, .jx-otri button, .jx-ocb, .jx-oeq.btn")].filter(e => zone(e) < 40).map(e => e.className + ":" + e.textContent.slice(0, 12) + ":" + Math.round(zone(e)));
        const fins = [...z.querySelectorAll(".jx-otab button, .jx-otri button")].filter(e => e.getBoundingClientRect().height > 32).map(e => e.textContent.slice(0, 12) + ":" + Math.round(e.getBoundingClientRect().height));
        const tab = z.querySelectorAll(".jx-otab button"), zt = [...tab].map(e => { const r = e.getBoundingClientRect(), d = (zone(e) - r.height) / 2; return [r.top - d, r.bottom + d, r.left, r.right]; }), chev = [];
        for (let i = 0; i < zt.length; i++) for (let k = i + 1; k < zt.length; k++) { const a = zt[i], c = zt[k]; if (a[2] < c[3] - .5 && c[2] < a[3] - .5 && a[0] < c[1] - .5 && c[0] < a[1] - .5) chev.push([i, k]); }
        const pied = [...z.querySelectorAll(".jx-opied")].filter(e => { const r = e.getBoundingClientRect(), li = e.closest("li").getBoundingClientRect(); return r.bottom > li.bottom + .5; }).length;
        return { deb, rec, debTxt, petits, fins, chev, pied, defile: tri.scrollWidth > tri.clientWidth ? "oui" : "non", d3: z.querySelectorAll("canvas, img.vg-3d").length }; });
      ok(!m.deb.length && !m.rec.length && !m.debTxt.length && !m.pied, "8. " + etape + " : rien ne déborde ni ne se recouvre" + tag, m);
      ok(m.defile === "non", "8. " + etape + " : les 3 cases de tri tiennent sans défiler" + tag, m.defile);
      ok(!m.petits.length, "8. " + etape + " : zones à toucher ≥ 40 px" + tag, m.petits);
      ok(!m.fins.length && !m.chev.length, "8. " + etape + " : noms et tris dessinés fins comme les Succès (≤ 32 px), zones à toucher des noms sans chevauchement" + tag, { fins: m.fins, chev: m.chev });
      ok(!m.d3, "8. " + etape + " : aucune 3D dans les objets" + tag, m.d3);
      if (etape === "tous") { await p.waitForTimeout(300); const g = await p.evaluate(() => [...document.querySelectorAll(".jx-objets li.jx-oc:not(.ouvert) .jx-ov:not(.cache)")].filter(ov => ov.querySelector("svg.obj") || !ov.firstElementChild).map(ov => ov.closest("li").dataset.jxb));
        const nb = await p.evaluate(() => document.querySelectorAll(".jx-objets li.jx-oc").length);
        ok(!g.length && nb > 30, "10. les " + nb + " cases (casques, livrées, traînées, plaques, avatars…) : chacune son vrai dessin, aucune icône générique ni case vide" + tag, g); } }
    if (largeur === 390 && !sombre) {   // ⏱️ téléphone lent : processeur ×4, le dessin de l'onglet et un tri
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const t = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 3; i++) htmlObjetsJeux(); return (performance.now() - t0) / 3; });
      const t2 = await p.evaluate(async () => { const t0 = performance.now(); document.querySelector('[data-jx-otri="b"]').click(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return performance.now() - t0; });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(t < 250 && t2 < 400, "8. processeur ×4 : l'onglet se dessine en " + Math.round(t) + " ms, un tri s'affiche en " + Math.round(t2) + " ms", { t, t2 }); }
    ok(!err.length, "9. 0 erreur JS" + tag, err); await ctx.close(); }

  await b.close(); console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
