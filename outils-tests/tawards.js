/* Test v22.14 (Théo, 04/12/2026) · 🏆 LES VERSUS AWARDS 2027 (js/22-awards.js), fausses données (serveur Google intercepté).
   A. aperçu admin (aujourd'hui) : tuile Réglages › Aperçus → intro → 12 duels 2D → la préférée → 12 duels 3D → top 3 des 12 grands jeux → mot → merci ; « revenir » ; galerie (13 × 2 photos) ;
      résultats inventés ; RIEN d'envoyé ; lisible à 390 px en clair et en sombre (captures).
   B. le 16/12/2027, admin : la carte en haut du Stand, l'annonce s'ouvre toute seule UNE fois ; le vote part au serveur (12 + 12 duels valides, le jeu, le mot).
   C. le 16/12/2027, un joueur (Kévin) : rien (ni carte, ni annonce, ni appel au serveur) tant que c'est réservé à l'admin.
   D. le 2/1/2028 : admin : les résultats dans 🎮 Jeux › 📊 Stats (avec les mots) ; joueur : rien.
   node outils-tests/tawards.js  (serveur local sur 8771 ; CAPTURES=dossier) */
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
const RES = { participants: 4, d2: [{ c: "monza", pct: 92, champ: 3 }, { c: "spa", pct: 70, champ: 1 }, { c: "miami", pct: 61, champ: 0 }, { c: "djeddah", pct: 40, champ: 0 }], d3: [{ c: "suzuka", pct: 88, champ: 2 }, { c: "abudhabi", pct: 80, champ: 2 }, { c: "spa", pct: 50, champ: 0 }], jeux: [{ j: "202703", pts: 11, or: 3, pct: 46 }, { j: "202701", pts: 7, or: 1, pct: 29 }, { j: "202702", pts: 6, or: 0, pct: 25 }] };
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
async function ouvrir(b, quand, session, o) {
  o = o || {}; const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], aw = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "awards") { aw.push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify(c.op === "voter" ? { ok: true, message: "Merci !", awards: { ok: true, visible: true, ouvert: true, participants: 1, monVote: { d2: c.d2, d3: c.d3, j: c.j, m: c.m } } }
      : { ok: true, visible: true, ouvert: o.ouvert !== false, participants: 2, monVote: null, res: o.res ? RES : undefined, mots: o.res ? ["Les cartes sont superbes"] : undefined }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : /^(semaine|tickets|mj|avent|jeux)$/.test(c.action) ? { ok: true, ouvert: false } : donnees(session)) }); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026", "versus.aventVies", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; }, { admin: !!o.admin });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  return { ctx, p, err, aw };
}
const deborde = () => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".aw-ov *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1; }).slice(0, 4).map(e => e.className || e.tagName); };
const etape = p => p.evaluate(() => AWV && AWV.etape);
async function duels(p, n, autre) { for (let i = 0; i < n; i++) { await p.click(".aw-c >> nth=" + (autre && i % 2 ? 1 : 0)); await p.waitForTimeout(340); } }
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
    ok(/plus belle carte 2D/i.test(intro) && /3D/.test(intro) && /grand jeu de l'année/i.test(intro) && /top 3/i.test(intro) && /Anonyme/i.test(intro) && /rien n'est envoyé/.test(intro), "intro : 2D, 3D, top 3 des grands jeux, mot, anonyme, « aperçu : rien n'est envoyé »" + tag);
    ok(!(await p.evaluate(deborde)).length, "intro : rien ne déborde à 390 px" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/1-intro" + suf + ".png" });
    await p.click('[data-aw="go"]'); await p.waitForTimeout(300);
    const d1 = await p.evaluate(() => ({ n: document.querySelectorAll(".aw-c").length, t: document.querySelector(".aw-duel-t").innerText, img: [...document.querySelectorAll(".aw-c img")].map(i => i.complete && i.naturalWidth), bas: Math.max(...[...document.querySelectorAll(".aw-c")].map(x => x.getBoundingClientRect().bottom)) }));
    ok(d1.n === 2 && /duel 1 \/ 12/.test(d1.t) && d1.img.every(w => w >= 900) && d1.bas <= 844, "duel 2D : deux photos de cartes, « duel 1 / 12 », les deux visibles sans défiler" + tag, d1);
    await p.screenshot({ path: OUT + "/2-duel" + suf + ".png" });
    await p.evaluate(() => { const c = document.querySelectorAll(".aw-c"); c[0].click(); c[1].click(); }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => AWV.d2.duels.length === 1 && AWV.d2.duels.every(d => d[2] === d[0] || d[2] === d[1])), "double toucher rapide : un seul choix compté" + tag);
    await duels(p, 2); await p.click('[data-aw="annuler"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => AWV.d2.duels.length === 2), "« Revenir au duel d'avant » : un duel en moins" + tag);
    await duels(p, 10, true);
    ok(await etape(p) === "fin2" && await p.evaluate(() => AWV.d2.duels.length === 12 && !!AWV.d2.champ), "12 duels → « 👑 Ta préférée en 2D »" + tag);
    await p.screenshot({ path: OUT + "/3-preferee" + suf + ".png" });
    await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); await duels(p, 12);
    ok(await etape(p) === "fin3" && await p.evaluate(() => AWV.d3.duels.length === 12 && new Set(AWV.d3.duels.flatMap(d => [d[0], d[1]])).size === 13), "3D : 12 duels, les 13 cartes vues" + tag);
    await p.click('[data-aw="suite"]'); await p.waitForTimeout(200);
    const j = await p.evaluate(() => ({ jeux: document.querySelectorAll("[data-aw-jeu]").length, img: document.querySelectorAll(".aw-j img").length, ok: document.querySelector('[data-aw="jeuok"]').disabled }));
    ok(j.jeux === 12 && j.img === Object.keys(AW_GROS_T).length && j.ok, "grands jeux : les 12 du mois (" + Object.keys(AW_GROS_T).length + " avec leur image, les autres une carte), « Valider » attend le top 3" + tag, j);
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
    ok(/inventés/.test(r) && /🥇/.test(r) && /% de duels gagnés/.test(r) && /grand jeu de l'année/i.test(r) && /% des points/.test(r) && !/€/.test(r), "résultats inventés : podiums 2D et 3D, % de duels, jeu de l'année, aucun montant" + tag);
    ok(!(await p.evaluate(deborde)).length, "résultats : rien ne déborde" + tag, await p.evaluate(deborde));
    await p.screenshot({ path: OUT + "/8-resultats" + suf + ".png" });
    ok(!aw.length, "aperçu : aucun appel « awards » au serveur" + tag, aw.map(x => x.op));
    ok(!err.length, "aperçu : 0 erreur JS" + tag, err.slice(0, 3)); await ctx.close(); }
  // B · le vrai vote, admin, le 16 décembre 2027
  { const { ctx, p, err, aw } = await ouvrir(b, "2027-12-16T10:00:00", { role: "admin" }, { admin: true });
    await p.evaluate(() => { ETAT.podium = "stand"; stock.set("versus.podMode", "bourse"); garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const tut = await p.evaluate(() => !!document.querySelector(".tuto") && !document.querySelector(".aw-ov")); await nettoyer(p); await p.waitForTimeout(3500);
    ok(tut, "une autre fenêtre (astuce) ouverte : l'annonce attend qu'elle se ferme");
    const s = await p.evaluate(() => ({ carte: !!document.querySelector("#v-trophees [data-aw-ouvrir]"), ann: !!document.querySelector(".aw-ov"), vu: localStorage.getItem("versus.awAnnonce.2027"), onglet: ongletPodium(), autres: [...document.querySelectorAll(".revel, .tuto")].map(x => x.className) }));
    ok(s.carte && s.ann && s.vu === "1", "16/12/2027 : la carte « 🏆 Les Versus Awards » au Stand, et l'annonce s'ouvre toute seule", s);
    ok(/Nouveau/.test(await p.evaluate(() => document.querySelector(".aw-ov").innerText)), "l'annonce : « 📣 Nouveau »");
    await p.click('[data-aw="go"]'); await p.waitForTimeout(250); await duels(p, 12); await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); await duels(p, 12, true);
    await p.click('[data-aw="suite"]'); await p.waitForTimeout(200); for (const k of ["202703", "202701", "202702"]) await p.click('[data-aw-jeu="' + k + '"]'); await p.click('[data-aw="jeuok"]'); await p.waitForTimeout(150);
    await p.fill("[data-aw-mot]", "Bravo"); await p.click('[data-aw="envoyer"]'); await p.waitForTimeout(800);
    const v = aw.find(x => x.op === "voter"), valide = l => Array.isArray(l) && l.length === 12 && l.every(d => d[0] !== d[1] && (d[2] === d[0] || d[2] === d[1]));
    ok(v && valide(v.d2) && valide(v.d3) && Array.isArray(v.j) && v.j.join() === "202703,202701,202702" && v.m === "Bravo", "le vote part au serveur : 12 + 12 duels valides, le jeu, le mot", v && { d2: v.d2.length, j: v.j });
    ok(await etape(p) === "aw_fin", "l'écran de fin, vote parti");
    await p.evaluate(() => document.querySelector(".aw-ov .rg-x").click()); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(1500);
    ok(!(await p.evaluate(() => document.querySelector(".aw-ov"))), "l'annonce ne revient pas une 2e fois");
    ok(!err.length, "vrai vote : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C · un joueur, le 16 décembre 2027
  { const { ctx, p, err, aw } = await ouvrir(b, "2027-12-16T10:00:00", { role: "perso", nom: "Kévin" });
    await p.evaluate(() => { ETAT.podium = "stand"; stock.set("versus.podMode", "bourse"); garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ carte: !!document.querySelector("[data-aw-ouvrir]") || /Versus Awards/.test(htmlStand(2027)), ann: !!document.querySelector(".aw-ov") }));
    ok(!s.carte && !s.ann && !aw.length, "joueur : ni carte, ni annonce, ni appel au serveur (réservé à l'admin pour l'instant)", s);
    ok(!err.length, "joueur : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // D · résultats dans les Stats, le 2 janvier 2028
  for (const admin of [true, false]) { const { ctx, p, err, aw } = await ouvrir(b, "2028-01-02T10:00:00", admin ? { role: "admin" } : { role: "perso", nom: "Kévin" }, { admin, res: true, ouvert: false });
    const h = await p.evaluate(async () => { const x = htmlAwardsStats(); await new Promise(r => setTimeout(r, 800)); const d = document.createElement("div"); d.innerHTML = htmlAwardsStats(); return d.innerText; });
    if (admin) ok(/Versus Awards 2027/.test(h) && /92 % de duels gagnés/.test(h) && /🥇 🦩 Le croquet de la Reine/.test(h) && /🥇 de 3 pilotes · 46 % des points/.test(h) && /Les cartes sont superbes/.test(h), "2/1/2028, admin : résultats dans 📊 Stats (podiums, jeu, les mots sans nom)", h.slice(0, 300));
    else ok(h === "" && !aw.length, "2/1/2028, joueur : rien tant que c'est réservé à l'admin", h);
    ok(!err.length, "résultats : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
