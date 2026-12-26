/* Test v22.14 (Théo, 04/12/2026) · 🏆 LES VERSUS AWARDS 2027 (js/22-awards.js), fausses données (serveur Google intercepté).
   A. aperçu admin (aujourd'hui) : tuile Réglages › Aperçus → intro → 🎬 le jury 2D (4 critères) → top 5 → le jury 3D → top 3 des 11 grands jeux → mot → merci ; « revenir » ; galerie (13 × 2 photos) ;
      résultats inventés ; RIEN d'envoyé ; lisible à 390 px en clair et en sombre (captures).
   (Théo, 09/12/2026 : ouverture le 10/12/2027, ni le 15 ni le 25 ; même format que le vote de Noël 2026)
   B0. le 1/12/2027 et le 9/12/2027 au soir, admin : rien (ni carte, ni bandeau, ni pastille, ni annonce, ni appel au serveur).
   B. le 10/12/2027, admin : la carte en haut du Stand, l'annonce s'ouvre toute seule UNE fois (après les autres fenêtres) ; le vote part au serveur (les 2 jurys, le jeu, le mot).
   B2. le 10/12/2027, admin, 🎮 Jeux › Jouer : bandeau « 🏆 Vote aux Versus Awards » + pastille tant qu'on n'a pas voté ; « ✅ Tu as voté », plus de pastille ensuite (captures).
   C. 🗓️ ouvert à tous (Théo, 12/12/2026), mais rien avant la date : un joueur (Kévin) le 12/12/2026, le 1/12/2027 et le 9/12/2027 au soir : ni carte, ni bandeau, ni annonce, ni appel au serveur ;
      et, verrou refermé par le test, toujours rien le 10/12/2027.
   J. 🎮 COMME UN VRAI JOUEUR (Théo, 09/12) : Kévin (rôle « perso »), verrous AW_JOUEURS et FA_JOUEURS ouverts (dans les fichiers depuis le 12/12/2026), le 10/12/2027,
      au téléphone (390 px, doigt) ET sur ordinateur (1366 × 768, souris) : il joue la faille du 10 (🌀 les Failles ouvertes) → l'annonce des Awards attend ;
      il ferme les Failles → l'annonce s'ouvre, une fois ; il vote jusqu'au bout (le vrai chemin serveur, faux serveur) → « ✅ Tu as voté » ; rien ne déborde, 0 erreur JS.
   F. 🏁 le 27/12/2027, tout le monde a voté (le serveur le dit) : le dernier votant voit « Tu étais le dernier » et les résultats ; sinon l'annonce des résultats UNE fois,
      plus de revote, plus de pastille, bandeau et 📊 Stats avec les résultats (sans les titres de l'année, qui arrivent le 1/1) (captures).
   D. le 2/1/2028 : admin : l'annonce des résultats une fois (file du 1er), les résultats dans 🎮 Jeux › 📊 Stats (avec les mots) ; joueur : rien.
   14/12/2026 (Théo) : « visibles de tous après le résultat » ; après le résultat seulement,
      « 🗳️ Le vote de chacun » : toucher un nom → son top 3 des grands jeux, ses cartes 2D et 3D préférées (jamais son mot) ; rien avant.
   26/12/2026 (Théo : « Oui, même jury en décembre ») : les cartes au jury (4 critères, un podium chacun) à la place des duels et du repêchage.
   node outils-tests/tawards.js  (serveur local sur 8771 ; PORT=…, CAPTURES=dossier) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "awards"); require("fs").mkdirSync(OUT, { recursive: true });
/** les grands jeux qui ont déjà leur image (AW_GROS de js/22-awards.js : img/awards/jeu-<aaaamm>.webp) */
const AW_GROS_T = require("vm").runInNewContext("(" + /const AW_GROS = (\{[^\n]*\});/.exec(require("fs").readFileSync(path.join(__dirname, "..", "js", "22-awards.js"), "utf8"))[1] + ")");
const PORT = process.env.PORT || 8771, NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 108, genere: "2027-12-16T10:00:00", majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, "2027-11-28", 1000, .004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [],
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const AWC = ["abudhabi", "silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"];
const CR = { a: ["dessin", "details", "univers", "trace"], b: ["ambiance", "relief", "waouh", "balade"] };
/** un jury : 4 podiums pris dans l à partir de k */
const jury = (f, l, k) => ({ k: Object.fromEntries(CR[f].map((c, i) => [c, [l[k], l[k + 1], l[k + 2 + i % 3]]])), t: null });
/** 👀 le vote de chacun (ce que le serveur envoie après le résultat seulement ; jamais le mot) */
const CHACUN = {}; NOMS.slice(0, 4).forEach((n, k) => { CHACUN[n] = { a: jury("a", AWC, 2 * k), b: jury("b", AWC.slice().reverse(), 2 * k), j: k === 3 ? null : [["202703", "202701", "202702"], ["202707", "202711", "202703"], ["202701", "202704", "202709"]][k] }; });
const L13 = (tete, champ) => tete.concat(AWC.filter(c => !tete.includes(c))).map((c, i) => ({ c, pts: Math.max(0, 37 - 6 * i), champ: champ[i] || 0 }));
const RES = { participants: 4, a: { n: 4, l: L13(["monza", "spa", "miami"], [3, 1]), k: Object.fromEntries(CR.a.map(c => [c, [{ c: "monza", pts: 9 }, { c: "spa", pts: 6 }]])) }, b: { n: 4, l: L13(["suzuka", "abudhabi", "spa"], [2, 2]), k: Object.fromEntries(CR.b.map(c => [c, [{ c: "suzuka", pts: 9 }]])) },
  jeux: [{ j: "202703", pts: 11, or: 3, pct: 46 }, { j: "202701", pts: 7, or: 1, pct: 29 }, { j: "202702", pts: 6, or: 0, pct: 25 }] };
const aaaammjj = q => { const d = new Date(q); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
async function ouvrir(b, quand, session, o) {
  o = o || {}; const ctx = await b.newContext(o.pc ? { viewport: { width: 1366, height: 768 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" } : { viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], aw = [];
  // 12/12/2026 (Théo) : AW_JOUEURS et FA_JOUEURS sont ouverts à tous dans les fichiers (o.verrous : on vérifie seulement qu'ils le sont) ; o.fermes : le test les referme (fichier servi réécrit)
  if (o.verrous) for (const [f, z] of [["22-awards", "let AW_JOUEURS = true;"], ["34-failles-entree", "let FA_JOUEURS = true;"]]) if (!require("fs").readFileSync(path.join(__dirname, "..", "js", f + ".js"), "utf8").includes(z)) throw new Error("verrou pas ouvert : " + f);
  if (o.fermes) for (const [f, a, z] of [["22-awards", "let AW_JOUEURS = true;", "let AW_JOUEURS = false;"], ["34-failles-entree", "let FA_JOUEURS = true;", "let FA_JOUEURS = false;"]])
    await p.route(new RegExp("/js/" + f + "\\.js"), async r => { const t = await (await r.fetch()).text(); if (!t.includes(a)) throw new Error("verrou introuvable : " + f); r.fulfill({ contentType: "application/javascript", body: t.replace(a, z) }); });
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(quand));
  const S = o.serveur || {}, a = aaaammjj(quand), admin = session.role === "admin";
  /** le faux serveur (comme Awards.js) : ouvert du 10 au 31/12/2027 (VS_AW_JOUEURS : ouvert à tous depuis le 12/12/2026, refermé par o.fermes ; rien pour un joueur avant le 10/12/2027) ; 🏁 complet = tout le monde a voté → résultats tout de suite (sans les titres avant le 1/1) */
  const etatAw = () => { const res = a >= 20280101 || S.complet ? Object.assign({}, RES, S.complet ? { participants: 5 } : {}, a >= 20280101 ? { titres: [] } : {}) : undefined;
    return { ok: true, visible: true, ouvre: 20271210, ferme: 20271231, ouvert: a >= 20271210 && a <= 20271231 && !S.complet, participants: S.complet ? 5 : 2, manquent: S.complet ? [] : ["Devlin", "Nicolas", "Clément"], nbJoueurs: 5, complet: !!S.complet,
      monVote: S.mon || null, juin: S.juin, res, mots: res && admin ? ["Les cartes sont superbes"] : undefined, chacun: res ? CHACUN : undefined }; };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "awards") { aw.push(c);
      if (!admin && (o.fermes || a < 20271210)) return r.fulfill({ contentType: "application/json", body: JSON.stringify(c.op === "voter" ? { ok: false, erreur: "tot", message: "Les Versus Awards ne sont pas encore ouverts." } : o.fermes ? { ok: true, visible: false, joueurs: false } : { ok: true, visible: false }) });
      if (c.op === "voter") { if (S.complet) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "tard", message: "Tout le monde a voté : le vote des Versus Awards est clos." }) });
        S.mon = { a: c.a, b: c.b, j: c.j, m: c.m }; if (S.dernier) S.complet = true;
        return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: S.complet ? "Merci ! Tout le monde a voté : les résultats sont arrivés 🏆" : "Merci !", awards: etatAw() }) }); }
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(etatAw()) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : /^(semaine|tickets|mj|avent|jeux|failles|faillesEvts)$/.test(c.action) ? { ok: true, ouvert: false } : donnees(session)) }); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026", "versus.aventVies", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.vaVote2027", "surf");   // 🌀 le vote de l'Avent 2027 (25-31/12, sa propre pastille) : déjà fait ici, il a son test (tvote-avent27.js)
    localStorage.setItem("versus.cle", "x"); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); (a.vus || []).forEach(k => localStorage.setItem(k, "1"));
    if (a.jeux) { localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", a.jeux); } window.VER_SON_OFF = true; }, { admin: !!o.admin, vus: o.vus, jeux: o.jeux });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  return { ctx, p, err, aw, S };
}
/** 🎮 Jeux › Jouer (ou un autre sous-onglet) */
async function versJeux(p) { await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(1500); await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(800); await nettoyer(p); }
/* 16/12/2026 : depuis la v23.75 (« ça s'ouvre aujourd'hui », js/38-ouvre-auj.js), la pastille de 🎮 Jeux reste aussi allumée pour un jeu du mois jamais ouvert (photo, fouille…) :
   on note ceux de décembre comme ouverts pour ne regarder que ce que font les Awards (le 10/12, la pastille reste due au vote à faire) */
const etatBandeau = p => p.evaluate(() => { try { const m = Math.floor(jxJour() / 100); oaOuvertures(m).forEach(o => o.items.forEach(it => oaNoterOuvert(m, it.id))); jxMajPastille(); } catch (e) { }
  const z = document.querySelector("#v-trophees > .aw-zone"), bd = z && z.querySelector(".aw-band");
  return { band: !!bd && bd.getClientRects().length > 0, txt: bd ? bd.innerText.replace(/\s+/g, " ") : "", fait: !!bd && bd.classList.contains("fait"), pas: jxAFaire(), pasVue: !!document.querySelector("#v-trophees .jx-switch .jx-pas:not([hidden])") }; });
const debordeZone = () => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".aw-zone *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1; }).length; };
const deborde = () => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".aw-ov *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1; }).slice(0, 4).map(e => e.className || e.tagName); };
const etape = p => p.evaluate(() => AWV && AWV.etape);
/** un format du jury : 4 critères, 3 cartes chacun */
async function jures(p, dec) { for (let i = 0; i < 4; i++) { const v = await p.$('.aw-ov [data-aw="vider"]'); if (v) await v.click(); for (const k of [0, 2, 5]) await p.click(".aw-ov [data-ju-sel] >> nth=" + (k + i + (dec || 0)) % 13); await p.click('.aw-ov [data-aw="ok"]'); await p.waitForTimeout(100); } }
(async () => {
  const b = await chromium.launch();
  // A · aperçu admin
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "";
    const { ctx, p, err, aw } = await ouvrir(b, "2026-12-04T10:00:00", { role: "admin" }, { admin: true, sombre });
    await p.evaluate(() => { document.querySelector("#reglages").hidden = false; if (typeof rendreAdmin === "function") rendreAdmin(); });
    const tuile = await p.evaluate(() => { const t = document.querySelector('[data-baaw="1"]'); return t ? t.textContent : null; });
    if (tuile) await p.evaluate(() => document.querySelector('[data-baaw="1"]').click()); else await p.evaluate(() => ouvrirAwards({ apercu: true }));
    if (!sombre) ok(!!tuile && /Versus Awards 2027/.test(tuile), "Réglages › Aperçus : la tuile « 🏆 Versus Awards 2027 »", tuile);
    await p.waitForTimeout(400);
    const intro = await p.evaluate(() => document.querySelector(".aw-ov").innerText);
    ok(/jury des cartes/i.test(intro) && /13 cartes en 2D, puis en 3D/.test(intro) && /grand jeu de l'année/i.test(intro) && /top 3/i.test(intro) && !/duel|repêchage/i.test(intro) && /Après le résultat \(pas avant\), chacun verra tes cartes préférées et ton top 3 ; ton mot reste anonyme\./.test(intro) && /rien n'est envoyé/.test(intro), "intro : le jury 2D puis 3D, plus de duels, top 3 des grands jeux, mot, « visibles de tous après le résultat », « aperçu : rien n'est envoyé »" + tag);
    ok(!(await p.evaluate(deborde)).length, "intro : rien ne déborde à 390 px" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/1-intro" + suf + ".png" });
    await p.click('[data-aw="go"]'); await p.waitForTimeout(300);
    const d1 = await p.evaluate(async () => ({ n: document.querySelectorAll("[data-ju-sel]").length, t: document.querySelector(".aw-ov").innerText, img: await Promise.all([...document.querySelectorAll("[data-ju-sel] img")].map(i => i.decode().then(() => i.naturalWidth, () => 0))) }));
    ok(d1.n === 13 && /critère 1 \/ 4/i.test(d1.t) && /Le plus beau dessin/.test(d1.t) && d1.img.every(w => w >= 900) && !(await p.evaluate(deborde)).length, "jury 2D : les 13 cartes, « critère 1 / 4 », rien ne déborde" + tag, d1);
    const pj = await p.evaluate(() => ({ t: document.querySelector(".aw-ov").innerText, n: document.querySelectorAll(".aw-ov .aw-j.pris").length, neuf: [...document.querySelectorAll(".aw-ov .aw-jn small")].filter(x => /🆕/.test(x.textContent)).length, ok: !document.querySelector("[data-ju-ok]").disabled }));
    ok(/podium de juin \(exemple inventé\)/i.test(pj.t) && pj.n === 3 && pj.neuf === 6 && pj.ok, "🗳️ prérempli : le podium de juin (exemple), 🆕 sur les 6 nouvelles cartes, « Suivant » déjà possible" + tag, pj); await p.screenshot({ path: OUT + "/2a-prerempli" + suf + ".png" });
    await p.click('[data-aw="vider"]'); ok(await p.evaluate(() => !document.querySelector(".aw-ov .aw-j.pris") && document.querySelector("[data-ju-ok]").disabled), "« ↺ Refaire ce podium » : vidé" + tag);
    for (const k of [12, 0, 3]) await p.click(".aw-ov [data-ju-sel] >> nth=" + k); await p.waitForTimeout(300);
    const cr = await p.evaluate(() => { const c = document.querySelector(".aw-corps"); c.scrollTop = c.scrollHeight / 2; const q = document.querySelector(".vm-crit").getBoundingClientRect(), z = c.getBoundingClientRect(); return { k: AWV.a.k.dessin.join(), haut: q.top - z.top, vu: q.top >= z.top - 1 && q.bottom < z.bottom }; });
    ok(cr.k === "monza,abudhabi,melbourne" && cr.vu, "podium dans l'ordre touché ; la question du critère reste visible en défilant" + tag, cr); await p.screenshot({ path: OUT + "/2-jury" + suf + ".png" });
    await p.click('[data-aw="ok"]'); await p.click('[data-aw="annuler"]'); await p.waitForTimeout(100); ok(await etape(p) === "a0" && await p.evaluate(() => document.querySelectorAll(".aw-ov .aw-j.pris").length === 3), "« Revenir en arrière » : le podium est gardé" + tag); await p.click('[data-aw="ok"]');
    for (let i = 1; i < 4; i++) { await p.click('[data-aw="vider"]'); for (const k of [12, 0, i + 3]) await p.click(".aw-ov [data-ju-sel] >> nth=" + k); await p.click('[data-aw="ok"]'); await p.waitForTimeout(100); }
    const f2 = await p.evaluate(() => document.querySelector(".aw-ov").innerText); ok(await etape(p) === "aF" && /Ta meilleure carte 2D/i.test(f2) && /8 pts/.test(f2) && await p.evaluate(() => juTop(AWV.a, AW_CARTES, 5)[0] === "monza"), "4 critères → « 👑 Ta meilleure carte 2D » et le top 5 avec ses points" + tag, f2);
    await p.screenshot({ path: OUT + "/3-preferee" + suf + ".png" });
    { await p.click('[data-aw="top"]'); await p.waitForTimeout(200); const a = await p.evaluate(() => ({ e: AWV.etape, ed: AWV.ed.slice(), auto: juTop(AWV.a, AW_CARTES, 5), li: document.querySelectorAll(".t5-l li").length, g: document.querySelectorAll(".t5-g .t5-c").length }));
      ok(a.e === "aT" && a.ed.join() === a.auto.join() && a.li === 5 && a.g === 8 && !(await p.evaluate(deborde)).length, "✏️ top 5 des cartes 2D (facultatif) : prérempli par les critères, rien ne déborde" + tag, a); await p.screenshot({ path: OUT + "/3b-top5" + suf + ".png" });
      await p.click('[data-t5="bas"][data-t5-c="' + a.ed[0] + '"]'); await p.click('[data-aw="top5ok"]'); await p.waitForTimeout(200);
      const f = await p.evaluate(() => ({ e: AWV.etape, t: AWV.a.t, x: document.querySelector(".aw-ov").innerText, n: awNomCarte(AWV.a.t[0]) })); ok(f.e === "aF" && f.t[0] === a.ed[1] && f.t[1] === a.ed[0] && f.x.toLowerCase().indexOf(f.n.toLowerCase()) >= 0, "✏️ validé : la nouvelle n°1 est la préférée" + tag, f); }
    await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); await jures(p);
    ok(await etape(p) === "bF" && await p.evaluate(() => juFini(AWV.b, "b")), "3D : les 4 critères faits" + tag);
    await p.click('[data-aw="suite"]'); await p.waitForTimeout(200);
    const j = await p.evaluate(() => ({ jeux: document.querySelectorAll("[data-aw-jeu]").length, img: document.querySelectorAll(".aw-j img").length, ok: document.querySelector('[data-aw="jeuok"]').disabled }));
    ok(j.jeux === 11 && j.img === Object.keys(AW_GROS_T).length && j.ok, "grands jeux : les 11 du mois, janvier → novembre (" + Object.keys(AW_GROS_T).length + " avec leur image, les autres une carte), « Valider » attend le top 3" + tag, j);
    for (const k of ["202702", "202705", "202701"]) { await p.click('[data-aw-jeu="' + k + '"]'); await p.waitForTimeout(120); }
    await p.click('[data-aw-jeu="202705"]'); await p.waitForTimeout(120); const j2 = await p.evaluate(() => ({ top: AWV.j.join(), ok: document.querySelector('[data-aw="jeuok"]').disabled }));
    await p.click('[data-aw-jeu="202704"]'); await p.waitForTimeout(120);
    const j3 = await p.evaluate(() => ({ top: AWV.j.join(), med: [...document.querySelectorAll(".aw-j.pris")].map(x => x.dataset.awJeu + x.querySelector(".aw-jm").textContent).join(), ok: document.querySelector('[data-aw="jeuok"]').disabled }));
    ok(j2.top === "202702,202701" && j2.ok && j3.top === "202702,202701,202704" && j3.med === "202701🥈,202702🥇,202704🥉" && !j3.ok, "top 3 : 🥇 🥈 🥉 dans l'ordre touché ; retoucher enlève (et les suivants remontent) ; « Valider » seulement à 3" + tag, { j2, j3 });
    ok(!(await p.evaluate(deborde)).length, "grands jeux : rien ne déborde" + tag, await p.evaluate(deborde));
    const imgs = await p.evaluate(() => Promise.all([...document.querySelectorAll(".aw-j img")].map(i => i.decode().then(() => i.naturalWidth > 0, () => false))));
    ok(imgs.every(Boolean), "les images des 5 grands jeux existent et s'affichent" + tag, imgs);
    await p.screenshot({ path: OUT + "/4-jeu" + suf + ".png" });
    await p.click('[data-aw="jeuok"]'); await p.waitForTimeout(150); await p.fill("[data-aw-mot]", "Super saison !");
    await p.screenshot({ path: OUT + "/5-mot" + suf + ".png" });
    await p.click('[data-aw="envoyer"]'); await p.waitForTimeout(300);
    const mc = await p.evaluate(() => ({ e: AWV.etape, t: document.querySelector(".aw-ov").innerText }));
    ok(mc.e === "aw_fin" && /rien n.a été envoyé/i.test(mc.t), "merci : les deux préférées et le jeu ; aperçu : rien envoyé" + tag, mc);
    await p.screenshot({ path: OUT + "/6-merci" + suf + ".png" });
    await p.click('[data-aw="galerie"]'); await p.waitForTimeout(400);
    const g = await p.evaluate(() => ({ n: document.querySelectorAll(".aw-gm").length, img: document.querySelectorAll(".aw-gm img").length }));
    ok(g.n === 13 && g.img === 26, "🎬 galerie : 13 mondes, 26 photos (2D et 3D)" + tag, g);
    ok(!(await p.evaluate(deborde)).length, "galerie : rien ne déborde" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/7-galerie" + suf + ".png" });
    await p.click('[data-aw="retour"]'); await p.waitForTimeout(150); await p.click('[data-aw="res"]'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => document.querySelector(".aw-ov").innerText);
    ok(/inventés/.test(r) && /🥇/.test(r) && /le jury, 4 critères/i.test(r) && /Le plus beau tracé/.test(r) && !/duels/.test(r) && /grand jeu de l'année/i.test(r) && /% des points/.test(r) && !/€/.test(r), "résultats inventés : podiums 2D et 3D, la gagnante de chaque critère, jeu de l'année, aucun montant" + tag);
    ok(await p.evaluate(() => { const z = document.querySelector(".aw-ov .vt-chacun"); return !!z && z.querySelectorAll(".vt-nom").length === 5 && z.querySelectorAll(".vt-son:not([hidden]) .vt-v").length === 3; }), "résultats inventés : « 🗳️ Le vote de chacun » (5 noms ; top 3 des jeux, cartes 2D, cartes 3D)" + tag);
    ok(!(await p.evaluate(deborde)).length, "résultats : rien ne déborde" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/8-resultats" + suf + ".png" });
    ok(!aw.length, "aperçu : aucun appel « awards » au serveur" + tag, aw.map(x => x.op));
    ok(!err.length, "aperçu : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  // B0 · avant le 10 décembre 2027 : rien
  for (const quand of ["2027-12-01T10:00:00", "2027-12-09T22:30:00"]) { const { ctx, p, err, aw } = await ouvrir(b, quand, { role: "admin" }, { admin: true, jeux: "jouer" });
    await versJeux(p); await p.evaluate(() => { ETAT.podium = "stand"; stock.set("versus.podMode", "bourse"); garder(); rendreTrophees(); }); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ carte: /Versus Awards/.test(htmlStand(2027)), zone: !!document.querySelector(".aw-zone"), ann: !!document.querySelector(".aw-ov"), pas: awAFaire(), stats: htmlAwardsStats() }));
    ok(!s.carte && !s.zone && !s.ann && !s.pas && !s.stats && !aw.length, quand.slice(0, 10) + ", admin : rien avant le 10 (ni carte, ni bandeau, ni annonce, ni pastille, ni appel au serveur)", Object.assign(s, { appels: aw.length }));
    ok(!err.length, quand.slice(0, 10) + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // B · le vrai vote, admin, le 10 décembre 2027 (Stand)
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, aw } = await ouvrir(b, "2027-12-10T10:00:00", { role: "admin" }, { admin: true, sombre });
    await p.evaluate(() => { ETAT.podium = "stand"; stock.set("versus.podMode", "bourse"); garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const tut = await p.evaluate(() => !!document.querySelector(".tuto") && !document.querySelector(".aw-ov"));
    for (let i = 0; i < 25 && !(await p.evaluate(() => !!document.querySelector(".aw-ov"))); i++) { await nettoyer(p); await p.waitForTimeout(700); }   // le 10 : nouvelles règles puis affichette du mois (file du 1er) passent d'abord, fermées comme le ferait un joueur
    if (!sombre) ok(tut, "une autre fenêtre (astuce) ouverte : l'annonce attend qu'elle se ferme");
    const s = await p.evaluate(() => ({ carte: !!document.querySelector("#v-trophees [data-aw-ouvrir]"), ann: !!document.querySelector(".aw-ov"), vu: localStorage.getItem("versus.awAnnonce.2027"), txt: (document.querySelector(".aw-carte") || {}).innerText || "" }));
    ok(s.carte && s.ann && s.vu === "1" && /dès que tout le monde a voté/.test(s.txt), "10/12/2027 : la carte « 🏆 Les Versus Awards » au Stand, et l'annonce s'ouvre toute seule" + tag, s);
    const ann = await p.evaluate(() => document.querySelector(".aw-ov").innerText);
    ok(/2 sur 5 ont voté/.test(ann) && /⏳ Pas encore voté : Devlin, Nicolas, Clément/.test(ann), "Awards : « 2 sur 5 ont voté » et « ⏳ Pas encore voté : … » (14/12, Théo)" + tag, ann.slice(0, 400));
    ok(/Nouveau · les Versus Awards 2027 sont ouverts/.test(ann) && !/Noël/.test(ann) && /31 décembre/.test(ann) && /les 5 pilotes ont voté/.test(ann), "l'annonce : « 📣 Nouveau · les Versus Awards 2027 sont ouverts ! » (plus de « joyeux Noël »), revote jusqu'au 31, fermeture si les 5 pilotes ont voté" + tag, ann);
    ok(!(await p.evaluate(deborde)).length, "l'annonce : rien ne déborde à 390 px" + tag, await p.evaluate(deborde));
    ok(await p.evaluate(() => !document.querySelector(".vt-chacun") && /Après le résultat \(pas avant\), chacun verra tes cartes préférées/.test(document.querySelector(".aw-ov").innerText)), "pendant le vote : rien de nominatif (pas de « vote de chacun »), et la promesse « visibles de tous après le résultat »" + tag);
    await p.screenshot({ path: OUT + "/10-annonce-10" + suf + ".png" });
    if (!sombre) { await p.click('[data-aw="go"]'); await p.waitForTimeout(250); await jures(p); await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); await jures(p, 1);
      await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); for (const k of ["202703", "202701", "202702"]) await p.click('[data-aw-jeu="' + k + '"]'); await p.click('[data-aw="jeuok"]'); await p.waitForTimeout(150);
      await p.fill("[data-aw-mot]", "Bravo"); await p.click('[data-aw="envoyer"]'); await p.waitForTimeout(800);
      const v = aw.find(x => x.op === "voter"), valide = (J, f) => !!J && CR[f].every(k => J.k[k].length === 3 && new Set(J.k[k]).size === 3);
      ok(v && valide(v.a, "a") && valide(v.b, "b") && !("d2" in v) && Array.isArray(v.j) && v.j.join() === "202703,202701,202702" && v.m === "Bravo", "le vote part au serveur : les 2 jurys complets, le jeu, le mot", v);
      ok(await etape(p) === "aw_fin" && /jusqu'au 31 décembre/.test(await p.evaluate(() => document.querySelector(".aw-ov").innerText)), "l'écran de fin, vote parti (on peut revoter jusqu'au 31)");
      await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click()); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(1500);
      ok(!(await p.evaluate(() => document.querySelector(".aw-ov"))), "l'annonce ne revient pas une 2e fois");
      ok(await p.evaluate(() => /Revoir ou changer mon vote/.test(document.querySelector(".aw-carte").innerText) && !awAFaire()), "après le vote : « ✓ Revoir ou changer mon vote », plus rien à faire"); }
    ok(!err.length, "vrai vote : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  // B2 · 🎮 Jeux › Jouer, le 10 décembre 2027 : le bandeau et la pastille, puis « ✅ Tu as voté »
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    { const { ctx, p, err } = await ouvrir(b, "2027-12-10T11:00:00", { role: "admin" }, { admin: true, sombre, jeux: "jouer", vus: ["versus.awAnnonce.2027"] });
      await versJeux(p); const e = await etatBandeau(p);
      ok(e.band && /Vote aux Versus Awards 2027/.test(e.txt) && /jusqu'au 31\/12/.test(e.txt) && !e.fait && e.pas && e.pasVue, "10/12, 🎮 Jeux › Jouer : bandeau « 🏆 Vote aux Versus Awards 2027 » + pastille sur 🎮 Jeux" + tag, e);
      ok(!(await p.evaluate(debordeZone)), "bandeau : rien ne déborde" + tag);
      await p.evaluate(() => document.querySelector(".aw-zone").scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
      await p.screenshot({ path: OUT + "/11-bandeau-a-voter" + suf + ".png" });
      await nettoyer(p); await p.evaluate(() => document.querySelector(".aw-band").click()); await p.waitForTimeout(500);
      ok(await p.evaluate(() => !!document.querySelector(".aw-ov") && AWV.etape === "intro"), "toucher le bandeau ouvre le vote" + tag);
      ok(!err.length, "bandeau : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
    { const { ctx, p, err } = await ouvrir(b, "2027-12-28T11:00:00", { role: "admin" }, { admin: true, sombre, jeux: "jouer", vus: ["versus.awAnnonce.2027"], serveur: { mon: { a: null, b: null, j: null, m: "" } } });
      await versJeux(p); const e = await etatBandeau(p);
      ok(e.band && e.fait && /Tu as voté aux Versus Awards/.test(e.txt) && /changer jusqu'au 31\/12/.test(e.txt) && !e.pas && !e.pasVue, "28/12, déjà voté (le serveur le dit) : « ✅ Tu as voté », plus de pastille" + tag, e);
      await p.evaluate(() => document.querySelector(".aw-zone").scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
      await p.screenshot({ path: OUT + "/12-bandeau-vote" + suf + ".png" });
      ok(!err.length, "« Tu as voté » : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); } }
  // C0 · 🗓️ PAS AVANT LA DATE (Théo, 12/12/2026 : ouvert à tous, mais rien avant le 10/12/2027) : un joueur, aujourd'hui, le 1er et la veille au soir
  for (const q of ["2026-12-12T10:00:00", "2027-12-01T10:00:00", "2027-12-09T22:30:00"]) { const { ctx, p, err, aw } = await ouvrir(b, q, { role: "perso", nom: "Kévin" }, { jeux: "jouer" });
    await versJeux(p); const z = await p.evaluate(() => ({ ouvert: AW_JOUEURS, zone: !!document.querySelector(".aw-zone"), pas: awAFaire(), ph: awPhase(), stats: htmlAwardsStats() }));
    await p.evaluate(() => { ETAT.podium = "stand"; stock.set("versus.podMode", "bourse"); garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ carte: !!document.querySelector("[data-aw-ouvrir]") || /Versus Awards/.test(htmlStand(2027)), ann: !!document.querySelector(".aw-ov"), texte: /Versus Awards/.test(document.body.innerText) }));
    ok(z.ouvert === true && z.ph === "avant" && !s.carte && !s.ann && !s.texte && !z.zone && !z.pas && z.stats === "" && !aw.length, "joueur, " + q.slice(0, 16).replace("T", " ") + " (verrou ouvert, avant la date) : ni carte, ni bandeau, ni pastille, ni annonce, ni résultat, ni appel au serveur", Object.assign(s, z));
    ok(!err.length, "joueur avant la date : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C · un joueur, le 10 décembre 2027, verrou REFERMÉ par le test (le réglage marche toujours)
  { const { ctx, p, err, aw } = await ouvrir(b, "2027-12-10T10:00:00", { role: "perso", nom: "Kévin" }, { jeux: "jouer", fermes: true });
    await versJeux(p); const z = await p.evaluate(() => ({ zone: !!document.querySelector(".aw-zone"), pas: awAFaire() }));
    await p.evaluate(() => { ETAT.podium = "stand"; stock.set("versus.podMode", "bourse"); garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ carte: !!document.querySelector("[data-aw-ouvrir]") || /Versus Awards/.test(htmlStand(2027)), ann: !!document.querySelector(".aw-ov") }));
    ok(!s.carte && !s.ann && !z.zone && !z.pas && !aw.length, "joueur, verrou refermé : ni carte, ni bandeau, ni pastille, ni annonce, ni appel au serveur", Object.assign(s, z));
    ok(!err.length, "joueur : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // P · 🗳️ → 🏆 le jury prérempli avec les podiums de juin (Théo, 26/12/2026) : un joueur ; puis sans vote de juin ; puis en revotant ; puis serveur lent
  { const juin = { a: { k: Object.fromEntries(CR.a.map(c => [c, ["suzuka", "miami", "abudhabi"]])), t: null }, b: null };
    const { ctx, p, err, aw } = await ouvrir(b, "2027-12-10T10:00:00", { role: "perso", nom: "Kévin" }, { vus: ["versus.awAnnonce.2027"], serveur: { juin } });
    await p.evaluate(() => ouvrirAwards()); await p.waitForTimeout(700); ok(/tes podiums de juin sont déjà posés/.test(await p.evaluate(() => document.querySelector(".aw-ov").innerText)), "🗳️ joueur : l'intro annonce les podiums de juin");
    await p.click('[data-aw="go"]'); await p.waitForTimeout(200); ok(await p.evaluate(() => AWV.a.k.dessin.join() === "suzuka,miami,abudhabi" && /Ton podium de juin est déjà posé/.test(document.querySelector(".aw-ov").innerText)), "🗳️ joueur : ses podiums à lui, pas un exemple");
    await p.click('[data-ju-sel="abudhabi"]'); await p.click('[data-ju-sel="monza"]'); for (let i = 0; i < 4; i++) { await p.click('[data-aw="ok"]'); await p.waitForTimeout(80); } await p.click('[data-aw="suite"]'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => AWV.etape === "b0" && !document.querySelector(".aw-juin") && !document.querySelector(".aw-ov .aw-j.pris")), "🗳️ 3D passée en juin : on part de zéro, sans la phrase"); await jures(p); await p.click('[data-aw="suite"]'); await p.click('[data-aw="sansjeu"]'); await p.fill("[data-aw-mot]", "Coucou"); await p.click('[data-aw="envoyer"]'); await p.waitForTimeout(600);
    const v = aw.find(x => x.op === "voter"); ok(v && v.a.k.dessin.join() === "suzuka,miami,monza" && v.a.k.trace.join() === "suzuka,miami,abudhabi" && !!v.b, "🗳️ envoyé : ce que j'ai changé, et le reste de juin gardé", v && v.a);
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(1200); await nettoyer(p); await p.evaluate(() => ouvrirAwards()); await p.waitForTimeout(700); await p.click('[data-aw="go"]'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => AWV.a.k.dessin.join() === "suzuka,miami,monza" && AWV.m === "Coucou" && /Ton vote d'avant est déjà posé/.test(document.querySelector(".aw-ov").innerText)), "🏆 revoter : on retrouve son vote des Awards (et son mot), pas celui de juin");
    await p.evaluate(j => { document.querySelector(".aw-ov")._fermer(); AWS.srv = null; AWV = null; const f0 = awCharger; window.awCharger = () => new Promise(r => setTimeout(() => { AWS.srv = { ok: true, visible: true, monVote: null, juin: j }; r(AWS.srv); }, 700)); ouvrirAwards(); document.querySelector('.aw-ov [data-aw="go"]').click(); }, juin); const n0 = await p.evaluate(() => document.querySelectorAll(".aw-ov .aw-j.pris").length); await p.waitForTimeout(1000);
    ok(n0 === 0 && await p.evaluate(() => document.querySelectorAll(".aw-ov .aw-j.pris").length === 3), "🗳️ serveur lent : prérempli dès que la réponse arrive");
    ok(!(await p.evaluate(deborde)).length && !err.length, "🗳️ prérempli : rien ne déborde, 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // F · 🏁 tout le monde a voté avant le 31
  { // F1 · le dernier votant
    const { ctx, p, err, aw, S } = await ouvrir(b, "2027-12-27T20:00:00", { role: "admin" }, { admin: true, vus: ["versus.awAnnonce.2027"], serveur: { dernier: true } });
    await p.evaluate(() => ouvrirAwards()); await p.waitForTimeout(400);
    await p.click('[data-aw="go"]'); await p.waitForTimeout(250); await jures(p); await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); await p.click('[data-aw="passer"]'); await p.waitForTimeout(200); await p.click('[data-aw="sansjeu"]'); await p.waitForTimeout(150); await p.click('[data-aw="envoyer"]'); await p.waitForTimeout(900);
    const m = await p.evaluate(() => document.querySelector(".aw-ov").innerText);
    ok(S.complet && /Tu étais le dernier/.test(m) && /les 5 pilotes ont voté/.test(m) && /Voir les résultats/.test(m), "🏁 le dernier votant : « Tu étais le dernier : les 5 pilotes ont voté », bouton « Voir les résultats »", m);
    await p.click('[data-aw="res"]'); await p.waitForTimeout(400);
    const r = await p.evaluate(() => document.querySelector(".aw-ov").innerText);
    ok(/37 pts/.test(r) && /titres de l'année/.test(r) && /1er janvier|1 ?er janvier/.test(r), "🏁 le dernier votant voit les résultats tout de suite (les titres de l'année : le 1er janvier)", r.slice(0, 300));
    await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click()); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(2500);
    ok(!(await p.evaluate(() => document.querySelector(".aw-ov"))) && await p.evaluate(() => localStorage.getItem("versus.awRes2027") === "1"), "🏁 le dernier votant : pas d'annonce des résultats en plus");
    ok(!err.length, "🏁 dernier votant : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    // F2 · les autres : l'annonce des résultats une fois
    const { ctx, p, err, aw } = await ouvrir(b, "2027-12-28T10:00:00", { role: "admin" }, { admin: true, sombre, jeux: "jouer", vus: ["versus.awAnnonce.2027"], serveur: { complet: true, mon: { a: null, b: null, j: null, m: "" } } });
    await versJeux(p);
    for (let i = 0; i < 20 && !(await p.evaluate(() => !!document.querySelector(".aw-ov"))); i++) { await p.waitForTimeout(600); await nettoyer(p); }   // après l'affichette du mois (file du 1er)
    await p.waitForTimeout(400);
    const a1 = await p.evaluate(() => ({ ov: !!document.querySelector(".aw-ov"), e: AWV && AWV.etape, t: (document.querySelector(".aw-ov") || {}).innerText || "", vu: localStorage.getItem("versus.awRes2027"),
      tot: (() => { const o = document.querySelector(".aw-ov"); if (!o) return ""; const c = o.cloneNode(true); c.querySelectorAll(".vt-chacun").forEach(x => x.remove()); document.body.appendChild(c); const t = c.innerText; c.remove(); return t; })(), ch: !!document.querySelector(".aw-ov .vt-chacun") }));
    ok(a1.ov && a1.e === "res" && /Les résultats sont arrivés : les 5 pilotes ont voté/.test(a1.t) && /37 pts/.test(a1.t) && a1.vu === "1", "🏁 28/12 : l'annonce des résultats s'ouvre toute seule (« les 5 pilotes ont voté »)" + tag, a1);
    ok(!/Théo|Kévin|Clément|Devlin|Nicolas/.test(a1.tot.replace(/Les cartes sont superbes/, "")) && a1.ch && !/€/.test(a1.t), "🏁 résultats : aucun nom dans les totaux (les noms seulement dans « 🗳️ Le vote de chacun », après le résultat), aucun montant" + tag);
    ok(!(await p.evaluate(deborde)).length, "🏁 résultats : rien ne déborde" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/13-resultats-anticipes" + suf + ".png" });
    await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click()); await p.waitForTimeout(300);
    const e = await etatBandeau(p);
    ok(e.band && /les résultats/.test(e.txt) && /🥇 carte 2D : 🌀 Le Multivers/.test(e.txt) && !e.pas, "🏁 bandeau des résultats (🥇 carte 2D), plus de pastille" + tag, e);
    await p.evaluate(() => document.querySelector(".aw-zone").scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + "/14-bandeau-resultats" + suf + ".png" });
    if (!sombre) {
      await p.evaluate(() => ouvrirAwards()); await p.waitForTimeout(500);
      const it = await p.evaluate(() => ({ e: AWV.etape, go: !!document.querySelector('[data-aw="go"]'), t: document.querySelector(".aw-ov").innerText }));
      ok(!it.go && /Le vote est clos/.test(it.t), "🏁 plus de revote (« Le vote est clos », pas de bouton Revoter)", it);
      await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click());
      const st = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = htmlAwardsStats(); return d.innerText; });
      ok(/Versus Awards 2027/.test(st) && /tout le monde a voté/.test(st) && /37 pts/.test(st), "🏁 📊 Stats : les résultats dès le 28/12 (« tout le monde a voté »)", st.slice(0, 200));
      await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(2500);
      ok(!(await p.evaluate(() => document.querySelector(".aw-ov"))), "🏁 l'annonce des résultats ne revient pas une 2e fois");
      ok(!aw.some(x => x.op === "voter"), "🏁 aucun vote envoyé"); }
    ok(!err.length, "🏁 résultats : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  // D · résultats le 2 janvier 2028
  for (const [admin, fermes] of [[true, false], [false, false], [false, true]]) { const { ctx, p, err, aw } = await ouvrir(b, "2028-01-02T10:00:00", admin ? { role: "admin" } : { role: "perso", nom: "Kévin" }, { admin, fermes, vus: ["versus.awAnnonce.2027"] });
    const h = await p.evaluate(async () => { const x = htmlAwardsStats(); await new Promise(r => setTimeout(r, 800)); const d = document.createElement("div"); d.innerHTML = htmlAwardsStats(); return d.innerText; });
    if (admin) { ok(/Versus Awards 2027/.test(h) && /37 pts/.test(h) && /🥇 🦩 Le croquet de la Reine/.test(h) && /🥇 de 3 pilotes · 46 % des points/.test(h) && /Les cartes sont superbes/.test(h) && !/tout le monde a voté/.test(h), "2/1/2028, admin : résultats dans 📊 Stats (podiums, jeu, les mots sans nom)", h.slice(0, 300));
      await p.evaluate(() => rendreTrophees()); let vu = null; for (let i = 0; i < 20 && !vu; i++) { await p.waitForTimeout(700); await nettoyer(p); vu = await p.evaluate(() => { const o = document.querySelector(".aw-ov"); return o ? { e: AWV.etape, t: o.innerText.slice(0, 120) } : null; }); }
      ok(vu && vu.e === "res" && /Les résultats sont arrivés/.test(vu.t), "2/1/2028, admin : l'annonce des résultats s'ouvre une fois (file du 1er)", vu); }
    else if (fermes) ok(h === "" && !aw.length, "2/1/2028, joueur, verrou refermé : rien", h);
    if (!admin && !fermes) { await p.evaluate(() => { document.querySelectorAll(".aw-ov, .regles").forEach(x => x.remove()); ouvrirAwards({ etape: "res" }); }); await p.waitForTimeout(700);
      const z0 = await p.evaluate(() => { const z = document.querySelector(".aw-ov .vt-chacun"); if (!z) return null; z.scrollIntoView({ block: "start" }); return { noms: [...z.querySelectorAll(".vt-nom")].map(x => x.textContent), t: z.innerText }; });
      ok(!!z0 && z0.noms.join() === "Clément,Devlin,Kévin,Théo" && !/superbes|Bravo/.test(z0.t), "2/1/2028, joueur : « 🗳️ Le vote de chacun » (les 4 votants), sans aucun mot libre", z0);
      await p.click('.aw-ov .vt-nom:has-text("Kévin")'); await p.waitForTimeout(250);
      const z1 = await p.evaluate(() => { const z = document.querySelector(".aw-ov .vt-son:not([hidden])"), cat = [...z.querySelectorAll(".vt-cat")].map(x => x.textContent), V = [...z.querySelectorAll(".vt-v")].map(v => [...v.querySelectorAll(".vt-n")].map(x => x.textContent));
        const r = [...z.querySelectorAll(".vt-v")].map(v => [...v.querySelectorAll("li")].map(x => Math.round(x.getBoundingClientRect().top))); return { qui: z.dataset.vtSon, cat, V, ligne: r.every(l => l.every(y => Math.abs(y - l[0]) < 2)) }; });
      ok(z1.qui === "Kévin" && z1.cat.length === 3 && /top 3 des grands jeux/.test(z1.cat[0]) && z1.V[0].join() === "Le coup de feu,Le grappin,Le croquet de la Reine" && z1.V[1].length >= 3 && z1.V[2].length >= 3,
        "toucher « Kévin » : son top 3 des grands jeux (dans son ordre), ses cartes 2D et 3D préférées, en vignettes", z1);
      ok(await p.evaluate(w => { const z = document.querySelector(".aw-ov .vt-son:not([hidden])"), n = [...z.querySelectorAll(".vt-v")][1].querySelectorAll(".vt-n")[0].textContent; return n === awNomCarte(w); }, CHACUN["Kévin"].a.k.dessin[0]), "sa carte 2D n°1 = la mieux notée de son jury");
      ok(!(await p.evaluate(deborde)).length, "le vote de chacun : rien ne déborde à 390 px", await p.evaluate(deborde));
      await p.evaluate(() => { const z = document.querySelector(".aw-ov .vt-chacun"); z.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(250);
      await p.screenshot({ path: OUT + "/12-vote-de-chacun.png" });
      await p.emulateMedia({ colorScheme: "dark" }); await p.waitForTimeout(250); await p.screenshot({ path: OUT + "/12-vote-de-chacun-sombre.png" }); }
    if (!admin && !fermes) ok(/Versus Awards 2027/.test(h) && /37 pts/.test(h) && /🥇 🦩 Le croquet de la Reine/.test(h) && !/Les cartes sont superbes/.test(h) && !/€/.test(h), "2/1/2028, joueur (ouvert à tous) : les résultats dans 📊 Stats, sans les mots libres (admin seul), aucun montant", h.slice(0, 300));
    ok(!err.length, "résultats : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // J · 🎮 comme un vrai joueur : Kévin, verrous ouverts, le 10/12/2027, téléphone puis ordinateur ; la faille du 10 ouverte d'abord
  for (const pc of [false, true]) { const tag = pc ? " (ordinateur 1366 × 768, souris)" : " (téléphone 390 px)", suf = pc ? "-pc" : "-tel", W = pc ? 1366 : 390;
    const { ctx, p, err, aw } = await ouvrir(b, "2027-12-10T18:00:00", { role: "perso", nom: "Kévin" }, { verrous: true, pc, jeux: "jouer" });
    const v = await p.evaluate(() => ({ aw: AW_JOUEURS, joueur: !adminActif(), vis: awVisible() }));
    ok(v.aw === true && v.joueur && v.vis, "J : verrou des Awards ouvert, rôle joueur (pas admin)" + tag, v);
    // il ouvre 🌀 les Failles et la faille du 10 (comme un joueur), AVANT que l'annonce ne parte
    await p.evaluate(() => { document.querySelectorAll(".aw-ov").forEach(x => x.remove()); localStorage.removeItem("versus.awAnnonce.2027"); });
    await p.evaluate(() => new Promise(ok => chargerFailles(ok))); await p.evaluate(() => ouvrirFailles()); await p.waitForTimeout(500);
    const fa = await p.evaluate(() => ({ ov: !!document.querySelector(".fa-ov"), jour: faJour(), jeu: FA_JEU_DU[10] }));
    ok(fa.ov && fa.jour === 10 && fa.jeu === "reacteurs", "J : 🌀 les Failles s'ouvrent pour le joueur, faille du jour = 10 (les réacteurs)" + tag, fa);
    await p.evaluate(() => { const c = document.querySelector('.fa-c[data-fa="10"]'); if (c) c.click(); }); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.querySelector(".fa-case")), "J : la faille du 10 est ouverte (le jeu)" + tag);
    await p.evaluate(() => awAnnonces()); await p.waitForTimeout(4000);
    const pend = await p.evaluate(() => ({ aw: !!document.querySelector(".aw-ov"), vu: localStorage.getItem("versus.awAnnonce.2027") }));
    ok(!pend.aw && !pend.vu, "J : pendant la faille du 10, l'annonce des Awards attend (rien par-dessus le jeu)" + tag, pend);
    await p.evaluate(() => { const c = document.querySelector(".fa-case"); if (c) c.querySelector(".fa-retour").click(); }); await p.waitForTimeout(3500);
    ok(!(await p.evaluate(() => document.querySelector(".aw-ov"))), "J : retour au calendrier des Failles : l'annonce attend encore" + tag);
    await p.evaluate(() => document.querySelector(".fa-ov .fa-x").click());
    // comme un joueur : les autres fenêtres du jour (affichette du mois, nouvelles règles…) passent d'abord ; il les ferme, l'annonce vient ensuite
    const autres = new Set(); let an = null;
    for (let i = 0; i < 25 && !an; i++) { await p.waitForTimeout(700);
      an = await p.evaluate(() => { const o = document.querySelector(".aw-ov"); return o ? { t: o.innerText, n: document.querySelectorAll(".aw-ov").length, fa: !!document.querySelector(".fa-ov, .fa-case"), autres: document.querySelectorAll(".revel, .tuto, .ba, .nvs, .regles:not(.aw-ov)").length } : null; });
      if (!an) (await p.evaluate(() => [...document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .regles:not(.aw-ov), .bulle-portrait")].map(x => { const c = x.className; if (x._fermer) x._fermer(); else x.remove(); return c; }))).forEach(c => autres.add(c)); }
    console.log("   (fenêtres fermées avant l'annonce : " + ([...autres].join(" | ") || "aucune") + ")");
    ok(an && an.n === 1 && !an.fa && !an.autres && /les Versus Awards 2027 sont ouverts/.test(an.t), "J : Failles fermées → l'annonce des Awards s'ouvre, seule" + tag, an);
    ok(!(await p.evaluate(deborde)).length, "J : l'annonce ne déborde pas" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/20-joueur-annonce-10" + suf + ".png" });
    // il vote jusqu'au bout (doigt ou souris)
    await p.click('[data-aw="go"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelectorAll("[data-ju-sel]").length === 13) && !(await p.evaluate(deborde)).length, "J : le jury, 13 cartes, rien ne déborde" + tag); await p.screenshot({ path: OUT + "/21-joueur-jury" + suf + ".png" });
    await jures(p); await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); await jures(p, 2); await p.click('[data-aw="suite"]'); await p.waitForTimeout(200);
    for (const k of ["202707", "202703", "202711"]) await p.click('[data-aw-jeu="' + k + '"]'); await p.click('[data-aw="jeuok"]'); await p.waitForTimeout(150);
    await p.click('[data-aw="envoyer"]'); await p.waitForTimeout(900);
    const vo = aw.find(x => x.op === "voter");
    ok(vo && !!vo.a && !!vo.b && vo.j.join() === "202707,202703,202711", "J : le vote du joueur part au serveur (les 2 jurys, top 3)" + tag, vo && vo.j);
    await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click()); await p.evaluate(() => { allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const e = await etatBandeau(p);
    ok(e.fait && /Tu as voté aux Versus Awards/.test(e.txt) && !e.pas, "J : « ✅ Tu as voté », plus de pastille" + tag, e);
    ok(!(await p.evaluate(debordeZone)), "J : le bandeau ne déborde pas" + tag);
    ok(!err.length, "J : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
