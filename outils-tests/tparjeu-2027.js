/* Test (15/12/2026, Théo, A_FAIRE 25 : « un classement en direct pour chaque jeu de 2027, comme le calendrier de Noël », maquette validée à 18 h 45)
   js/39-par-jeu.js (+ js/37-classement-jeux.js, js/18-jeux.js, js/24-enquete.js). Fausses données uniquement (https://script.google.com/** intercepté).
   Théo (rôle perso), le 20 mars 2027 (tout le mois de mars inventé : grand jeu, petit jeu, photo, fouille, enquête). Vérifie (oui/non) :
   1. 🎮 Jouer : sous chaque carte ouverte, « Toi : … » (bon rang, bons points) et « 🏆 classement » ; rien sous une carte verrouillée ;
   2. la fenêtre commune de chaque jeu : titre « ico nom · mars », « Classement en direct … provisoire », cadre « Toi », 5 pilotes (toi surligné,
      scores du jeu, points du serveur, « pas encore joué »), note de départage, bouton « Rejouer » / « Jouer » selon le jeu ;
      petit jeu : « encore 14 … pour passer 1er » ; fouille : temps et palier ;
   3. 🏆 Classement, mars choisi : le tableau (une colonne par jeu, « · » pour 0, Total = total du serveur, ma ligne surlignée), l'icône d'une colonne
      ouvre la fenêtre de ce jeu ; la saison garde son classement habituel ;
   4. décembre 2026 (joueur) : rien de tout ça ; 1366 px (ordinateur) : la fenêtre s'ouvre et se lit ;
   0 erreur JS, rien ne déborde à 390 px ; captures 390 px clair et sombre (deviceScaleFactor 2) et 1366 px.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  PORT=8771 CAPTURES=… node outils-tests/tparjeu-2027.js */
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
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: o.pc ? 1 : 2, hasTouch: !o.pc, isMobile: !o.pc, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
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
  for (const sombre of [false, true]) { const tag = sombre ? "sombre" : "clair";
    const S = await page(b, { quand: "2027-03-20T12:00:00", sombre }), { p } = S;
    /* 1 · 🎮 Jouer */
    const B = await bandes(p), de = k => B.find(x => x.k === k) || {};
    ok(["grand", "petit", "photo", "chasse", "enquete", "orientation"].every(k => de(k).vis && de(k).bouton) && !B.some(x => x.avenir), "1 · Jouer (" + tag + ") : « 🏆 classement » sous les 6 cartes ouvertes (🧭 depuis le 16), rien sous une carte verrouillée", B);
    ok(/^Toi : 2e · 3 pts pour l'instant$/.test(de("grand").moi) && /^Toi : 2e · 3 pts pour l'instant$/.test(de("petit").moi) && /^Toi : 3e · 2 pts pour l'instant$/.test(de("chasse").moi) && /^Toi : 1er · 5 pts pour l'instant$/.test(de("enquete").moi) && de("photo").moi === "",
      "1 · Jouer (" + tag + ") : « Toi : 2e · 3 pts pour l'instant » (grand et petit jeu), 3e à la fouille, 1er à l'enquête, rien au concours photo (pas de point)", B.map(x => x.k + ": " + x.moi));
    await p.evaluate(() => { const c = document.querySelector('#v-trophees .pjx-b[data-pjx-b="grand"]'); if (c) c.closest(".mj-carte").scrollIntoView({ block: "start" }); scrollBy(0, -70); }); await cap(p, "P1-jouer-haut-" + tag);
    await p.evaluate(() => { const c = document.querySelector('#v-trophees .pjx-b[data-pjx-b="chasse"]'); if (c) c.scrollIntoView({ block: "center" }); }); await cap(p, "P1-jouer-fouille-enquete-" + tag);
    ok(!(await deborde(p)), "1 · rien ne déborde à 390 px (" + tag + ")");
    /* 2 · la fenêtre commune */
    const g = await ouvrir(p, "grand");
    if (!process.env.PLAQUES) { const pk = await p.evaluate(() => { const li = [...document.querySelectorAll(".pjx-ov .pjx-l li")].find(x => /Kévin/.test(x.textContent)), t = li && li.querySelector(".pjx-nm .pq-past"); if (!t) return null; const r = t.getBoundingClientRect(), n = li.querySelector(".pjx-nm");
        const o = { pe: t.dataset.pe, w: Math.round(r.width), cartouche: !!t.querySelector(".pe-cadre, .pe-nom"), une: n.getClientRects().length === 1 && n.scrollHeight <= n.clientHeight + 2, dans: r.right <= n.getBoundingClientRect().right + 0.5 };
        t.click(); const z = document.querySelector("#toast"); o.bulle = !!z && !z.hidden && /Hiver 2026/i.test((z.querySelector(".tst-pe .pe-nom") || {}).textContent || "") && /Hiver 2026/.test((z.querySelector(".tst-t") || {}).textContent || ""); o.ouvert = !!document.querySelector(".pjx-ov"); return o; });
      ok(pk && pk.pe === "hiver26" && !pk.cartouche && pk.w === 20 && pk.une && pk.dans, "2 · 🎮 🏷️ le logo rond (seul, sans le cartouche) de la plaque Jeux de Kévin (Hiver 2026, vraie écurie) à côté de son nom, entier, sur une ligne (" + tag + ")", pk);
      ok(pk && pk.bulle && pk.ouvert, "2 · 🏷️ toucher le logo : la bulle avec la plaque entière et ce qu'elle veut dire, la fenêtre du jeu reste ouverte (" + tag + ")", pk); }
    ok(g && /· mars$/i.test(g.titre.trim()) && /Classement en direct/.test(g.sous) && /provisoire/.test(g.sous) && /31 mars, 23 h 59/.test(g.sous) && g.toi === "" && g.l.length === 5 && g.l[1].moi && /^Théo$/.test(g.l[1].nm.trim()) && g.l[0].rg === "🥇" && /212 plumes/.test(g.l[0].sc) && g.l[0].pt === "5 pts" && g.l[1].pt === "3 pts" && /pas encore joué/.test(g.l[4].sc) && /Nicolas/.test(g.l[4].nm) && /Rejouer/.test(g.bt) && !g.deb,
      "2 · grand jeu (" + tag + ") : « … · mars », classement en direct provisoire jusqu'au 31 mars, Toi 2e, Kévin 🥇 212 plumes 5 pts, moi surligné 3 pts, Nicolas « pas encore joué », « Rejouer »", g);
    await cap(p, "P2-fenetre-grand-" + tag); await fermer(p);
    const s = await ouvrir(p, "petit");
    ok(s && s.toi === "" && s.l[0].pt === "5 pts" && s.l[1].moi && /26 /.test(s.l[1].sc) && s.note === "", "2 · petit jeu (" + tag + ") : « encore 14 … pour passer 1er », scores dans l'unité du jeu, plus de note de départage (Théo, 16/12/2026 : dans 📖 Règles)", s);
    await cap(p, "P2-fenetre-petit-" + tag); await fermer(p);
    const f = await ouvrir(p, "chasse");
    ok(f && /La fouille · mars/i.test(f.titre) && f.l[2].moi && /2 min 41 s · sans indice/.test(f.l[2].sc) && f.l[2].pt === "2 pts" && f.toi === "" && !f.bt && f.note === "", "2 · fouille (" + tag + ") : temps + palier, 3e = 2 pts, « à … du 1er », pas de bouton (déjà trouvée)", f);
    await fermer(p);
    const e = await ouvrir(p, "enquete");
    ok(e && e.l[0].moi && /3\/3/.test(e.l[0].sc) && e.l[0].pt === "5 pts" && e.toi === "" && !e.bt, "2 · enquête (" + tag + ") : 1er avec 3/3, 5 pts, 👑, pas de bouton (déjà faite)", e);
    await fermer(p);
    const ph = await ouvrir(p, "photo");
    ok(ph && ph.l[0].pt === "+3" && /Clément/.test(ph.l[0].nm) && ph.note === "" && /Ouvrir/.test(ph.bt), "2 · concours photo (" + tag + ") : +3 / +1, « Ouvrir », plus de note", ph);
    await fermer(p);
    /* ✂️ (Théo, 16/12/2026) les départages retirés des fenêtres sont dans 📖 Règles › Ce mois-ci */
    const RG = await p.evaluate(() => { const h = rgLignesMois(["mois"]).join(""), d = document.createElement("div"); d.innerHTML = h; return d.textContent; });
    ok(/Départages/.test(RG) && /plus rapide/.test(RG) && /moins d'aide/.test(RG) && /secrets/.test(RG) && /acquis à la fin du mois/.test(RG) && /▲▼ = places gagnées ou perdues en 7 jours/.test(RG) && /🔁 essais = parties jouées/.test(RG),
      "2 · 📖 Règles › Ce mois-ci (" + tag + ") : départages (petit jeu « le plus rapide », fouille « moins d'aide », photo « votes secrets »), points acquis à la fin du mois, légende ▲▼ et 🔁", RG.slice(0, 900));
    /* 3 · 🏆 Classement : le tableau de mars */
    await p.evaluate(async () => { jxChoisirOnglet("classement"); rendreTrophees(); await new Promise(r => setTimeout(r, 800)); }); await nettoyer(p);
    await p.evaluate(() => { const x = document.querySelector('[data-jxc-p="202703"]'); if (x) x.click(); }); await p.waitForTimeout(600);
    const T = await p.evaluate(() => { const t = document.querySelector(".pjx-t"); if (!t) return null; return { th: [...t.querySelectorAll("thead .pjx-th")].map(x => x.textContent), rows: [...t.querySelectorAll("tbody tr")].map(tr => ({ moi: tr.classList.contains("moi"), c: [...tr.children].map(td => td.textContent.trim()) })), leg: (document.querySelector(".pjx-leg") || {}).textContent || "", ancien: !!document.querySelector(".jxc-cl") }; });
    const tot = MARS.total, ordre = T ? T.rows.map(r => r.c[0].replace(/^\S+\s/, "")) : [];
    ok(T && T.th.length === 6 && T.rows.length === 5 && T.rows.every(r => +r.c[r.c.length - 1] === (tot[r.c[0].replace(/^\S+\s/, "")] || 0)) && T.rows.find(r => r.moi) && /Théo/.test(T.rows.find(r => r.moi).c[0]) && T.rows[4].c.slice(1, 7).every(v => v === "·") && T.rows.some(r => r.c.includes("+3")) && !T.ancien,
      "3 · Classement › mars (" + tag + ") : tableau 6 jeux (🧭 compris) × 5 pilotes, Total = serveur, « · » pour 0, +3 photo, ma ligne surlignée (à la place de la liste)", T);
    await p.evaluate(() => { const t = document.querySelector(".pjx-tab"); if (t) t.scrollIntoView({ block: "start" }); scrollBy(0, -120); }); await cap(p, "P3-classement-mars-" + tag);
    await p.locator(".pjx-th").nth(4).tap(); await p.waitForTimeout(400);
    const e2 = await fen(p); ok(e2 && /L'enquête · mars/i.test(e2.titre), "3 · toucher l'icône 🔎 de la colonne ouvre la fenêtre de l'enquête (" + tag + ")", e2 && e2.titre); await fermer(p);
    await p.evaluate(() => { const x = document.querySelector('[data-jxc-p="saison"]'); if (x) x.click(); }); await p.waitForTimeout(500);
    const sai = await p.evaluate(() => ({ t: !!document.querySelector(".pjx-t"), cl: !!document.querySelector(".jxc-cl") }));
    ok(!sai.t && sai.cl, "3 · la saison garde son classement en points habituel (pas de tableau) (" + tag + ")", sai);
    ok(!(await deborde(p)), "3 · rien ne déborde (" + tag + ")");
    ok(!S.err.length, "0 erreur JS (" + tag + ")", S.err.slice(0, 4)); await S.ctx.close(); }

  /* 4 · décembre 2026 : rien ; ordinateur 1366 px */
  { const S = await page(b, { quand: "2026-12-20T12:00:00" }), { p } = S;
    const r = await p.evaluate(() => ({ b: document.querySelectorAll(".pjx-b").length, t: document.querySelectorAll(".pjx-t").length }));
    ok(!r.b && !r.t, "4 · décembre 2026 (joueur) : aucune ligne « 🏆 classement » ni tableau 2027", r);
    ok(!S.err.length, "4 · 0 erreur JS (décembre)", S.err.slice(0, 4)); await S.ctx.close(); }
  { const S = await page(b, { quand: "2027-03-20T12:00:00", pc: true }), { p } = S;
    const B = await bandes(p); ok(B.filter(x => x.vis).length === 6, "4 · ordinateur 1366 px : les 6 lignes « 🏆 classement »", B.map(x => x.k));
    await cap(p, "P4-pc-jouer");
    const g = await ouvrir(p, "petit", true); ok(g && g.l.length === 5 && !g.deb, "4 · ordinateur : la fenêtre du petit jeu s'ouvre et se lit", g && g.titre);
    await cap(p, "P4-pc-fenetre-petit");
    ok(!S.err.length, "4 · 0 erreur JS (ordinateur)", S.err.slice(0, 4)); await S.ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
