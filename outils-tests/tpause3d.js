/* Test (Théo, 16/12/2026) : 🌀 pause de la 3D pendant le défilement (piste.js, vitrineImage) : la voiture de l'Écurie se fige quand la page défile, repart au lâcher.
   Fausses données uniquement (https://script.google.com/** intercepté). */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "parjeu-2027"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 700))); return c; };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], THEO = { role: "perso", nom: "Théo" };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, t) => ({ ok: true, version: 160, genere: genereDe(t), majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: { "Kévin": { equip: { plaquej: "hiver26" } } }, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/* ---------- le mois de mars 2027 (inventé) : les points du serveur ---------- */
const MOIS3 = (mois, fige, o) => { const total = {}, vic = {}; ["grand", "petit", "photo", "chasse", "enquete"].forEach(k => { const p = o[k]; if (!p) return; Object.keys(p).forEach(n => { total[n] = (total[n] || 0) + p[n]; if (p[n] === 5) vic[n] = (vic[n] || 0) + 1; }); });
  return { mois, fige, grand: o.grand ? { id: "g" + mois, pts: o.grand, prov: !fige } : null, petits: o.petit ? [{ cle: mois + "-1", jeu: o.pj, pts: o.petit, prov: !fige }] : [], photo: o.photo ? { pts: o.photo, prov: !fige } : null,
    chasse: o.chasse ? { circuit: o.ci, pts: o.chasse, prov: !fige } : null, enquete: o.enquete ? { pts: o.enquete, prov: !fige } : null, total, victoires: vic }; };
const MARS = MOIS3(202703, false, { pj: "tasses", ci: "melbourne", grand: { Kévin: 5, Théo: 3, Clément: 2, Devlin: 1 }, petit: { Kévin: 5, Théo: 3, Clément: 2, Devlin: 1 }, photo: { Clément: 3, Devlin: 1 },
  chasse: { Kévin: 5, Clément: 3, Théo: 2, Devlin: 1 }, enquete: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 1 } });
const JANV = MOIS3(202701, true, { pj: "marteleurs", ci: "silverstone", grand: { Kévin: 5, Théo: 3 }, chasse: { Devlin: 5, Kévin: 3 } });
const LES_MOIS = [JANV, MARS], classer = () => { const l = NOMS.map(n => ({ nom: n, pts: 0, victoires: 0, grand: 0 })); LES_MOIS.forEach(m => l.forEach(x => { x.pts += m.total[x.nom] || 0; x.victoires += m.victoires[x.nom] || 0; x.grand += m.grand ? m.grand.pts[x.nom] || 0 : 0; }));
  l.sort((a, b) => b.pts - a.pts || b.victoires - a.victoires || b.grand - a.grand); l.forEach((x, k) => { x.rang = k + 1; x.exaequo = false; }); return l; };
const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270320, fini: false, champions: [], mois: LES_MOIS, jours: {}, stats: {}, classement: classer() };
/* ---------- les classements en direct de chaque jeu (inventés) ---------- */
const MJ = t => ({ ok: true, ouvert: true, aujourdhui: 20270320, calendrier: [{ mois: 202703, ouvert: true, id: "x", univers: "melbourne", ico: "🎮", titre: "EXEMPLE" }], finis: [],
  courant: { mois: 202703, id: "x", univers: "melbourne", type: "choix", contenu: { ico: "🎮", titre: "EXEMPLE grand jeu", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" },
    recompense: { trophee: { ico: "🏅", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] },
    etat: { fait: true, jour: 20, scene: {}, ligne: [], tableau: [{ nom: "Kévin", val: 212, txt: "212 plumes" }, { nom: "Théo", val: 198, txt: "198 plumes" }, { nom: "Clément", val: 176, txt: "176 plumes" }, { nom: "Devlin", val: 150, txt: "150 plumes" }] } } });
const SEM = t => ({ ok: true, ouvert: true, maintenant: t.getTime(), semaines: [{ cle: "202703-1", jeu: "tasses", classement: [{ nom: "Kévin", score: 40, t: 90000 }, { nom: "Théo", score: 26, t: 80000 }, { nom: "Clément", score: 20, t: 70000 }, { nom: "Devlin", score: 9, t: 60000 }] }] });
const TRES = t => ({ ok: true, maintenant: t.getTime(), trouves: ["melbourne"], total: 3, tresors: [{ circuit: "melbourne", saison: 2027, mois: 3, type: "trefle", enigme: "EXEMPLE", chrono: true, final: false, fige: false, pilotes: 5, lance: true, actif: false, cumul: 161,
  chercheurs: [{ nom: "Kévin", j: 20270316, s: 95, pa: 1 }, { nom: "Clément", j: 20270317, s: 130, pa: 1 }, { nom: "Théo", j: 20270318, s: 161, pa: 1 }, { nom: "Devlin", j: 20270319, s: 300, pa: 2 }] }] });
const ENQ = t => ({ ok: true, maintenant: t.getTime(), aujourdhui: 20270320, enquetes: [{ id: 202703, n: 3, finie: false, moi: { fini: true, bonnes: 3, s: 140, n: 3 }, classement: [{ nom: "Théo", bonnes: 3, s: 140 }, { nom: "Kévin", bonnes: 3, s: 200 }, { nom: "Clément", bonnes: 2, s: 90 }, { nom: "Devlin", bonnes: 1, s: 300 }] }] });

async function page(b, o) {
  const vp = o.pc ? { width: 1366, height: 768 } : { width: 390, height: 844 };
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: o.pc ? 1 : 2, hasTouch: !o.pc, isMobile: !o.pc, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "no-preference" });
  const p = await ctx.newPage(), err = [], req = [], t = new Date(o.quand);
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|Service Worker|WebGL|GPU stall|GL_/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(t);
  const en27 = t >= new Date("2027-01-01T00:00:00");
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c.action + (c.op ? ":" + c.op : ""));
    const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "jeux") return rep(en27 ? JEUX : { ok: true, ouvert: false });
    if (c.action === "mj") return rep(en27 ? MJ(t) : { ok: true, ouvert: false });
    if (c.action === "semaine") return rep(en27 ? SEM(t) : { ok: true, ouvert: false, maintenant: t.getTime(), semaines: [] });
    if (c.action === "tresors") return rep(en27 ? TRES(t) : { ok: true, tresors: [], trouves: [], total: 0, maintenant: t.getTime() });
    if (c.action === "enquete") return rep(en27 ? ENQ(t) : { ok: true, enquetes: [] });
    if (c.action === "avent" || c.action === "aventCase") return rep({ ok: true, ouvert: false, repart: 1 });
    if (["tickets", "bug", "mouchard", "awards", "voteNoel", "voteAvent", "photo", "orientation", "failles", "aurore", "historique", "coffre"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action && !["donnees", "lire"].includes(c.action) && c.action !== undefined && /tresor|depart|arret/i.test(c.action)) return rep({ ok: false, message: "EXEMPLE" });
    rep(donnees(THEO, t)); });
  await p.addInitScript(() => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3d:leger", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "aventRepart:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:jeux", "jxOnglet:jouer"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.annVu." + m, "1"); localStorage.setItem("versus.annonce." + m, "1"); localStorage.setItem("versus.annonceVue." + m, "1"); }   // 📣 l'annonce du 20 ne s'ouvre pas pendant le test
    localStorage.setItem("versus.gpVu.2027", "202712"); ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.baVu." + y, "999999")); });
  await p.goto(URL + "#trophees"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); if (process.env.PLAQUES) await p.evaluate(() => { const T = { "Kévin": "chercheuror", "Clément": "roinoel26", "Théo": "hiverdore", "Devlin": "chercheur" }; plaqueJeuxDe = n => T[n] ? htmlPlaquePilote(n, T[n]) : ""; const e0 = equipDe; equipDe = (n, ...a) => T[n] ? Object.assign({}, e0(n, ...a), { plaquej: T[n], medaillon: true }) : e0(n, ...a); try { rendreTrophees(); } catch (e) { } });   // 🎮 v23.76 : PLAQUES=1 → une plaque Jeux à chacun (captures des deux plaques)
  await p.evaluate(async () => { try { if (typeof chargerSemaine === "function" && semPeutCharger()) await chargerSemaine(0); } catch (e) { } try { TRESORS_T = 0; await chargerTresors(); } catch (e) { }
    try { if (typeof enqCharger === "function") await enqCharger(true); } catch (e) { } try { if (typeof chargerJxs === "function") await chargerJxs(); } catch (e) { } });
  await jouer(p);
  return { ctx, p, err, req };
}
const nettoyer = p => p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles:not(.tc-b), .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile, .nv-bulle, .mj-ov, .ann-ov, .ann-tzo, .m-fete, .tv-rev, .tit-ov").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
const jouer = async p => { await nettoyer(p); await p.evaluate(async () => { if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); }); await nettoyer(p); await p.waitForTimeout(500); };
const bandes = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .pjx-b")].map(b => ({ k: b.dataset.pjxB, moi: b.querySelector(".pjx-moi").textContent, vis: b.getClientRects().length > 0, bouton: !!b.querySelector(".pjx-go"), avenir: !!b.closest(".jxf-avenir") })));
const fen = p => p.evaluate(() => { const o = document.querySelector(".pjx-ov"); if (!o) return null;
  return { titre: o.querySelector(".rg-h b").textContent, sous: (o.querySelector(".pjx-sous") || {}).textContent || "", toi: (o.querySelector(".pjx-toi") || {}).textContent || "", note: (o.querySelector(".pjx-note") || {}).textContent || "",
    l: [...o.querySelectorAll(".pjx-l li")].map(li => ({ moi: li.classList.contains("moi"), rg: li.querySelector(".pjx-rg").textContent, nm: (z => { z.querySelectorAll(".sr").forEach(s => s.remove()); return z.textContent; })(li.querySelector(".pjx-nm").cloneNode(true)), sc: li.querySelector(".pjx-sc").textContent, pt: li.querySelector(".pjx-pt").textContent })),
    bt: (o.querySelector(".pjx-jouer") || {}).textContent || "", deb: [...o.querySelectorAll("*")].some(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }) }; });
const ouvrir = async (p, k, pc) => { await p.evaluate(() => document.querySelectorAll(".ann-tzo").forEach(x => x.remove())); const l = p.locator('#v-trophees .pjx-b[data-pjx-b="' + k + '"] .pjx-go').first(); await l.scrollIntoViewIfNeeded().catch(() => { }); if (pc) await l.click(); else await l.tap(); await p.waitForTimeout(450); return fen(p); };
const fermer = p => p.evaluate(() => document.querySelectorAll(".pjx-ov").forEach(x => x.remove()));
const cap = async (p, nom) => { await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, nom + ".png") }); };
const deborde = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);


(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const { ctx, p, err } = await page(b, { quand: "2026-12-15T10:00:00", sombre: true });
  await p.clock.resume().catch(() => {});
  const r = await p.evaluate(async () => { const w = t => new Promise(r => setTimeout(r, t));
    const v0 = Piste.vitrine; window.__v = []; Piste.vitrine = function () { const i = v0.apply(this, arguments); window.__v.push(i); return i; };
    jxChoisir("bourse"); ETAT.podium = "ecurie"; garder(); allerA("trophees"); rendreTrophees(); await w(1500);
    const i = window.__v.filter(x => x.yaw).pop(); if (!i) return "pas de vitrine " + window.__v.length;
    i.canvas.scrollIntoView({ block: "center" }); await w(400);
    const a0 = i.yaw(); await w(500); const a1 = i.yaw();
    for (let k = 0; k < 30; k++) { window.scrollBy(0, k % 2 ? 2 : -2); await w(40); }
    const a2 = i.yaw(); await w(700); const a3 = i.yaw();
    return { libre: +(a1 - a0).toFixed(3), pendantDefilement: +(a2 - a1).toFixed(3), apres: +(a3 - a2).toFixed(3) }; });
  let non = 0; const ok = (c, t) => { console.log((c ? "OUI " : "NON ") + t); if (!c) non++; };
  ok(r.libre > .05, "la voiture tourne toute seule " + JSON.stringify(r));
  ok(r.pendantDefilement === 0, "🌀 pendant le défilement de la page, elle se fige " + JSON.stringify(r));
  ok(r.apres > .05, "au lâcher, elle repart " + JSON.stringify(r));
  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 3)));
  console.log(non ? non + " NON" : "tout OUI");
  await b.close(); process.exit(non ? 1 : 0);
})().catch(e => { console.log("ERREUR " + (e && e.stack || e)); process.exit(2); });
