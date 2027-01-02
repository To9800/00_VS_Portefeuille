/* Test v23.76 · DEUX PLAQUES (Théo, 15/12/2026 : « oui sépare les plaques Bourse et Jeux » ; 19 h 30 : « laisser le choix aux gens plutôt que l'imposer »).
   🏁 plaque Bourse (« plaque ») au Classement / course / podium / F1 / fiche ; 🎮 plaque Jeux (« plaquej ») dans les classements des jeux et sur la fiche.
   Migration douce (une plaque des jeux encore dans « plaque » = la plaque Jeux, rien n'est écrit au serveur à l'ouverture), plaque dorée mise toute seule
   par famille (jamais envoyée comme un choix), 🚫 « Ne rien afficher » (masquee), Vitrine et Écurie à deux emplacements, rien de 2027 avant sa date.
   Fausses données (serveurs Google interceptés). Lancer : PORT=… node outils-tests/tdeux-plaques.js   (CAPTURES=dossier pour les captures) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "deux-plaques");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie) => ({ ok: true, version: 107, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const TRES = { ok: true, total: 2, trouves: [], tresors: [{ circuit: "abudhabi", mois: 12, chrono: true, final: true, fige: true, chercheurs: [{ nom: "Kévin", j: 20261216, s: 80, pa: 1 }, { nom: "Clément", j: 20261216, s: 314, pa: 1 }] }] };
const PL_2027 = ["bataillon", "bouclier", "cheshire", "chocolat", "cheval", "drapeau2027", "epice", "eywa", "flair2027", "flamme2027", "fusee2027", "ithaque", "joyce", "kyber", "precieux", "ratatouille", "recrue", "remontada", "ticketor", "toquedor", "voliere", "roinoel26", "roifailles27", "invasion27", "doublee", "comeback", "devin", "chelem", "detective27", "explorateur", "perfection", "reforgee"];
/** 🏁 pour avoir une plaque de la famille Bourse en décembre (il n'y en a pas encore de gagnable) : Kévin a la « Recrue 2026 » (faux, dans la page seulement) */
const AVEC_RECRUE = () => { if (window.__recrue) return; window.__recrue = 1; const d0 = debloques; debloques = n => { const s = new Set(d0(n)); if (n === "Kévin") s.add("plaque.recrue"); return s; }; };
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const s = sombre ? " (sombre)" : "", suf = sombre ? "-sombre" : "-clair";
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.clock.setFixedTime(new Date("2026-12-20T10:00:00"));
    // Kévin : rien de choisi (la plaque dorée des jeux se met toute seule) ; Clément : son Chercheur argent encore rangé dans « plaque » (avant la séparation)
    const ecu = { "Clément": { equip: { plaque: "chercheur" } }, "Devlin": { equip: { plaque: "aucune" } }, "Kévin": { equip: { casque: "damier", plaque: "recrue" } } };
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      if (c.action === "ecurie") { posts.push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "ok" }) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? TRES : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, ecu)) }); });
    await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu", "versus.aventVies", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); ["202701", "202612"].forEach(k => { localStorage.setItem("versus.annonce." + k, "1"); localStorage.setItem("versus.annonceVue." + k, "1"); }); localStorage.setItem("versus.nvBulle", JSON.stringify({ "Kévin": ["plaque.chercheuror", "plaque.chercheur", "plaque.hiver26", "trainee.flocons"] })); });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    await p.waitForFunction(() => typeof chercheursNoel === "function" && (typeof TRESORS !== "undefined" && TRESORS ? true : (chargerTresors(), false)), null, { timeout: 15000 }).catch(() => {});
    await p.evaluate(AVEC_RECRUE); await p.evaluate(() => { MEMO_SAISON = { d: null, m: {} }; }); await p.waitForTimeout(1200);

    // 1. les familles
    const f = await p.evaluate(() => ({ j: ["chercheur", "chercheuror", "hiverdore", "hiver26", "roinoel26"].map(champPlaque), b: ["recrue", "fusee2027", "doublee", "aucune"].map(champPlaque) }));
    ok(f.j.every(x => x === "plaquej") && f.b.every(x => x === "plaque"), "familles : Chercheur, Hiver 2026 (et doré), Roi de Noël = 🎮 Jeux ; Recrue, Fusée, Doublé, Aucune = 🏁 Bourse" + s, f);
    // 2. migration douce + dorée par famille
    const e = await p.evaluate(() => { const E = equipDe; return { k: [E("Kévin").plaque, E("Kévin").plaquej, E("Kévin").plaquejAuto], c: [E("Clément").plaque, E("Clément").plaquej], kb: plaqueDe("Kévin"), kj: plaqueJeuxDe("Kévin"), cb: plaqueDe("Clément"), cj: plaqueJeuxDe("Clément") }; });
    ok(e.c[0] === "aucune" && e.c[1] === "chercheur" && e.cb === "" && /Chercheur de Noël/.test(e.cj), "migration douce : le Chercheur de Clément (encore dans « plaque ») s'affiche comme sa plaque Jeux, plus côté Bourse" + s, e);
    ok(e.k[0] === "recrue" && /Recrue/.test(e.kb) && e.k[1] === "chercheuror" && e.k[2] === "chercheuror" && /Chercheur de Noël/.test(e.kj) && !/Chercheur/.test(e.kb), "Kévin : 🏁 Recrue côté Bourse, 🎮 Chercheur DORÉ mis tout seul côté Jeux" + s, e);
    ok(!posts.length, "à l'ouverture, rien n'est écrit au serveur (aucune migration forcée)" + s, posts);
    // 3. la ligne du Classement de la Bourse : la plaque Bourse seulement
    await p.evaluate(() => { allerA("classement"); }); await p.waitForTimeout(1200);
    const cl = await p.evaluate(() => { const l = [...document.querySelectorAll('.pos[data-key="Kévin"], .pos[data-key="Clément"]')]; return l.map(x => x.innerHTML); });
    ok(cl.length >= 1 && !cl.some(h => /Chercheur|data-pe="chercheur/.test(h)), "Classement de la Bourse : aucune plaque des jeux (ni le Chercheur de Kévin, ni celui de Clément)" + s, cl.map(h => h.slice(0, 120)));
    const gp = await p.evaluate(() => { const h = []; D.personnes.forEach(x => h.push(x.nom + ":" + (plaqueDe(x.nom) ? ITEMS.plaque[equipDe(x.nom).plaque] : "-"))); return h.join(" "); });
    ok(/Kévin:[^:]*Recrue/i.test(gp) && /Clément:-/.test(gp), "course / podium / F1 (plaqueDe, aileron) = la plaque Bourse" + s, gp);
    const f1 = await p.evaluate(() => { const v = typeof voitureEcurie === "function" ? voitureEcurie("Clément", equipDe("Clément")) : null; return v ? JSON.stringify(v.plaque || null) : "?"; });
    ok(f1 === "null", "aileron de la F1 de Clément : plus de plaque des jeux" + s, f1);
    await p.evaluate(() => { const x = document.querySelector('.pos[data-key="Kévin"]'); if (x) x.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelectorAll('.tuto, .nv-bulle, .revel').forEach(x => x.remove())); await p.screenshot({ path: DOSSIER + "/1-classement-bourse" + suf + ".png" });
    // 4. 🗄️ Ma vitrine : deux plaques
    await p.evaluate(() => { allerA("trophees"); }); await p.waitForTimeout(900);
    await p.evaluate(() => { ouvrirVitrine("montrer"); }); await p.waitForTimeout(1000);
    /* v25.03 : deux cases 🏁 Bourse | 🎮 Jeux ; « Changer » déplie les choix de la famille */
    const lire = () => p.evaluate(() => { const z = document.querySelector(".mvit"), bl = c => [...z.querySelectorAll('[data-vit-champ="' + c + '"]')].map(x => x.dataset.vitPlaque);
      return { ouv: VIT.ouv, t: z.innerText.replace(/\s+/g, " "), b: bl("plaque"), j: bl("plaquej"), m: [...z.querySelectorAll("[data-vit-masquer]")].map(x => x.dataset.vitMasquer), on: [...z.querySelectorAll(".vit-pl.on")].map(x => x.dataset.vitPlaque), auto: [...z.querySelectorAll("[data-vit-plauto].on")].length, past: [...z.querySelectorAll(".vit-vu .pq-past")].map(x => x.dataset.pe) }; });
    const ouvre = c => p.evaluate(k => { if (VIT.ouv !== k) document.querySelector('[data-vit-ouv="' + k + '"]').click(); }, c).then(() => p.waitForTimeout(500));
    const v0 = await lire(); ok(v0.ouv === "" && !v0.b.length && !v0.j.length, "en arrivant : rien de déplié" + s, v0);
    ok(/Ce que voient les autres/i.test(v0.t) && /Classement de la Bourse/.test(v0.t) && /Classements des jeux/.test(v0.t) && /Quand on touche ton nom/.test(v0.t) && v0.past.includes("chercheuror"), "👀 l'aperçu : Bourse, jeux et fiche, avec les vrais logos" + s, v0);
    { await ouvre("plaquej"); await p.evaluate(() => allerA("classement")); await p.waitForTimeout(400); await p.evaluate(() => allerA("trophees")); await p.waitForTimeout(900); ok((await lire()).ouv === "", "choix dépliés, puis un autre onglet et retour : tout est replié" + s); }
    await ouvre("plaque"); const vb = await lire();
    ok(vb.b.includes("recrue") && !vb.b.includes("aucune") && !vb.b.some(x => /chercheur|hiver/.test(x)) && !vb.j.length && vb.m.join() === "plaque", "🏁 Bourse : seulement les plaques de la Bourse" + s, vb);
    await ouvre("plaquej"); const v = await lire();
    ok(!v.b.length && v.j.includes("chercheuror") && v.j.includes("chercheur") && !v.j.includes("recrue") && !v.j.includes("aucune") && v.m.join() === "plaquej", "🎮 Jeux : seulement les plaques des jeux" + s, v);
    ok(!vb.b.concat(v.j).some(x => PL_2027.includes(x) && x !== "recrue"), "rien de 2027 ne fuit dans les deux listes" + s, vb.b.concat(v.j));
    ok(v.on.join() === "chercheuror" && v.auto === 1, "la dorée mise toute seule : « ✨ L'appli choisit » est allumé" + s, v);
    for (const L of [390, 360]) { await p.setViewportSize({ width: L, height: 844 }); await p.waitForTimeout(400);
      const t = await p.evaluate(() => ({ deb: document.documentElement.scrollWidth - innerWidth, h: Math.max(...[...document.querySelectorAll(".mvit .vit-pl")].map(x => x.getBoundingClientRect().height)), coupe: [...document.querySelectorAll(".vit-c, .vit-mo, .mvit .vit-pt")].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent) }));
      ok(t.deb <= 0 && t.h <= 52 && !t.coupe.length, "Vitrine (" + L + " px) : rien ne déborde, aucun texte coupé, cases fines" + s, t); }
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => document.querySelectorAll('.tuto, .nv-bulle, .revel').forEach(x => x.remove())); await p.screenshot({ path: DOSSIER + "/2-vitrine-deux-plaques" + suf + ".png" });
    // 5. enregistrer autre chose : la dorée mise toute seule ne part PAS comme un choix
    await p.evaluate(() => { garderVitrine({ medaillon: false }); }); await p.waitForTimeout(700);
    let d = posts[posts.length - 1] || { equip: {} };
    ok(d.equip.plaque === "recrue" && d.equip.plaquej === "aucune" && !("plaquejAuto" in d.equip), "un autre enregistrement : plaque Bourse gardée, la dorée automatique part en « aucune » (une plus belle pourra la remplacer)" + s, d.equip);
    // 6. 🚫 Ne rien afficher (Jeux)
    await ouvre("plaquej"); ok(await p.evaluate(() => !document.querySelector("[data-vit-medaillon]") && !!pastillePlaqueJeux("Kévin")), "v25.03 : plus d'interrupteur du logo ; un ancien « caché » ne compte plus" + s);
    await p.evaluate(() => document.querySelector('[data-vit-masquer="plaquej"]').click()); await p.waitForTimeout(800);
    d = posts[posts.length - 1] || { equip: {} };
    const m = await p.evaluate(() => ({ j: plaqueJeuxDe("Kévin"), b: plaqueDe("Kévin"), e: equipDe("Kévin").plaquejMasquee, t: document.querySelector(".mvit").innerText }));
    ok(d.equip.plaquej === "masquee" && d.equip.plaque === "recrue" && m.j === "" && m.e && /Recrue/.test(m.b), "🚫 Ne rien afficher (Jeux) : « masquee » envoyé, plus de plaque Jeux (même dorée), la Bourse ne bouge pas" + s, { post: d.equip, m: { j: m.j, e: m.e } });
    ok(/🚫 Rien d'affiché/.test(m.t), "masquée : la case dit « 🚫 Rien d'affiché »" + s);
    await p.evaluate(() => { const x = document.querySelector('[data-vit-masquer="plaquej"]'); if (x) x.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelectorAll('.tuto, .nv-bulle, .revel').forEach(x => x.remove())); await p.screenshot({ path: DOSSIER + "/3-vitrine-jeux-masquee" + suf + ".png" });
    // 7. un autre choix (le Chercheur argent) : enregistré dans plaquej, il reste
    await p.evaluate(() => document.querySelector('[data-vit-champ="plaquej"][data-vit-plaque="chercheur"]').click()); await p.waitForTimeout(800);
    d = posts[posts.length - 1] || { equip: {} };
    const c = await p.evaluate(() => ({ j: equipDe("Kévin").plaquej, a: equipDe("Kévin").plaquejAuto || "", m: !!equipDe("Kévin").plaquejMasquee }));
    ok(d.equip.plaquej === "chercheur" && d.equip.plaque === "recrue" && c.j === "chercheur" && !c.a && !c.m, "un autre choix (Chercheur argent) : enregistré comme plaque Jeux, il reste (pas de dorée par-dessus)" + s, { post: d.equip, c });
    // 8. 📇 la fiche : les deux plaques, Bourse puis Jeux
    await p.evaluate(() => ouvrirFicheDe("Kévin")); await p.waitForTimeout(1300);
    const fi = await p.evaluate(() => { const x = document.querySelector(".f-tete"); if (x) x.scrollIntoView({ block: "start" }); return x ? [...x.querySelectorAll(".vt-plaque")].map(y => y.innerText.replace(/\s+/g, " ")) : []; });
    ok(fi.length === 2 && /Bourse/.test(fi[0]) && /Recrue/i.test(fi[0]) && /Jeux/.test(fi[1]) && /Chercheur/i.test(fi[1]), "fiche : 🏁 Bourse puis 🎮 Jeux" + s, fi);
    await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('.tuto, .nv-bulle, .revel').forEach(x => x.remove())); await p.screenshot({ path: DOSSIER + "/4-fiche-deux-plaques" + suf + ".png" });
    const fc = await p.evaluate(() => { ouvrirFicheDe("Clément"); return 1; }); await p.waitForTimeout(1000);
    const fic = await p.evaluate(() => [...document.querySelectorAll(".f-tete .vt-plaque")].map(y => y.innerText.replace(/\s+/g, " ")));
    ok(fc && fic.length === 1 && /Jeux/.test(fic[0]), "fiche de Clément (migration) : seulement sa plaque Jeux" + s, fic);
    await p.keyboard.press("Escape").catch(() => {}); await p.waitForTimeout(300);
    // 9. 🏎️ l'Écurie (quand la vitrine n'est pas là) : deux emplacements
    const ec = await p.evaluate(() => { const v0 = vitOn; vitOn = () => false; try { return { cats: rangsEcurie().map(x => x[0] + ":" + x[1]), b: idsCatEcu("plaque"), j: idsCatEcu("plaquej") }; } finally { vitOn = v0; } });
    ok(ec.cats.includes("plaque:Plaque Bourse") && ec.cats.includes("plaquej:Plaque Jeux"), "Écurie : deux emplacements « 🏁 Plaque Bourse » et « 🎮 Plaque Jeux »" + s, ec.cats);
    ok(!ec.b.includes("aucune") && !ec.b.some(x => /chercheur|hiver|roinoel/.test(x)) && !ec.j.includes("aucune") && ec.j.length && ec.j.every(x => /chercheur|hiver/.test(x)), "Écurie : chaque emplacement propose seulement les plaques de sa famille, sans case « Aucune »" + s, ec);
    ok(!ec.b.concat(ec.j).some(x => PL_2027.includes(x) && x !== "recrue"), "Écurie : rien de 2027 avant sa date" + s, ec);
    await p.evaluate(() => { vitOn = () => false; ECU = null; jxChoisir("bourse"); ETAT.podium = "ecurie"; ECU_SLOT = "plaquej"; try { stock.set("versus.ecuCat", "plaquej"); } catch (e) { } garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const eg = await p.evaluate(() => { const z = document.querySelector('.eta[data-ecu-slot="plaquej"]'); if (z) z.scrollIntoView({ block: "center" }); return z ? { items: [...z.querySelectorAll(".it[data-item]")].map(x => x.dataset.item + (x.dataset.cible ? "@" + x.dataset.cible : "")), t: z.innerText.replace(/\s+/g, " "), chips: [...document.querySelectorAll("[data-ecu-cat]")].map(x => x.innerText.replace(/\s+/g, " ")) } : null; });
    ok(eg && eg.items.length && eg.items.every(x => /@plaquej$/.test(x)) && /Ne rien afficher/.test(eg.t) && eg.chips.some(x => /🏁 Plaque/.test(x)) && eg.chips.some(x => /🎮 Plaque/.test(x)), "Écurie : la grille 🎮 Plaque Jeux (pastilles 🏁 / 🎮, « Ne rien afficher »)" + s, eg);
    await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('.tuto, .nv-bulle, .revel').forEach(x => x.remove())); await p.screenshot({ path: DOSSIER + "/5-ecurie-plaque-jeux" + suf + ".png" });
    await p.evaluate(() => { const x = document.querySelector('.eta[data-ecu-slot="plaquej"] .it[data-item="chercheuror"]'); if (x) x.click(); }); await p.waitForTimeout(500);
    const ek = await p.evaluate(() => ({ j: ECU && ECU.e.plaquej, p: ECU && ECU.e.plaque, mod: ecuModifie() }));
    ok(ek.j === "chercheuror" && ek.p === "recrue" && ek.mod, "Écurie : toucher une plaque des jeux l'essaie comme plaque Jeux (la Bourse ne bouge pas)" + s, ek);
    await p.evaluate(() => { ECU_SLOT = "plaque"; stock.set("versus.ecuCat", "plaque"); ECU = null; rendreTrophees(); }); await p.waitForTimeout(900);
    await p.evaluate(() => { const z = document.querySelector('.eta[data-ecu-slot="plaque"]'); if (z) z.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelectorAll('.tuto, .nv-bulle, .revel').forEach(x => x.remove())); await p.screenshot({ path: DOSSIER + "/6-ecurie-plaque-bourse" + suf + ".png" });
    // 🏎️ « Mes F1 » gardées : elles ne gardent ni ne remettent les plaques (deux familles, masquage, dorée automatique : la F1 remise garde les plaques actuelles)
    const mf = await p.evaluate(() => { const e = Object.assign(equipDe("Kévin"), { plaque: "recrue", plaquej: "aucune", plaquejMasquee: true }), fg = figerF1(e);
      const vieille = Object.assign({}, fg, { plaque: "chercheur", casque: "pois" });   // une F1 gardée avant la v23.76 (plaque des jeux sur « plaque »)
      const n = avecF1("Kévin", e, vieille), n2 = avecF1("Kévin", Object.assign({}, e, { plaquejMasquee: false, plaquej: "chercheuror", plaquejAuto: "chercheuror" }), vieille);
      return { fg: "plaque" in fg || "plaquej" in fg, n: [n.plaque, n.plaquej, !!n.plaquejMasquee, n.casque], n2: [n2.plaque, n2.plaquej, n2.plaquejAuto || ""] }; });
    ok(!mf.fg && mf.n[0] === "recrue" && mf.n[1] === "aucune" && mf.n[2] && mf.n[3] === "pois", "🏎️ F1 gardée avec une plaque des jeux : remise, elle change la voiture mais garde les plaques actuelles (Bourse Recrue, Jeux masquée reste masquée)" + s, mf);
    ok(mf.n2[0] === "recrue" && mf.n2[1] === "chercheuror" && mf.n2[2] === "chercheuror", "🏎️ F1 remise : la dorée automatique reste automatique (pas de « aucune » qui la changerait)" + s, mf);
    // 🗝️ une plaque RETIRÉE portée en plaque Jeux reste proposée (on peut la quitter puis la remettre)
    const rt = await p.evaluate(() => { const av = D.ecurie, d0 = debloques; debloques = n => { const x = new Set(d0(n)); if (n === "Kévin") x.add("plaque.ratatouille"); return x; };
      D.ecurie = Object.assign({}, av, { "Kévin": { equip: { plaque: "recrue", plaquej: "ratatouille" } } }); MEMO_SAISON = { d: null, m: {} };
      const r = { pj: equipDe("Kévin").plaquej, prop: objetPropose("plaque", "ratatouille", "Kévin"), autre: (() => { const v = moiPilote; moiPilote = () => "Clément"; try { return objetPropose("plaque", "ratatouille", "Clément"); } finally { moiPilote = v; } })() };
      D.ecurie = av; debloques = d0; MEMO_SAISON = { d: null, m: {} }; return r; });
    ok(rt.pj === "ratatouille" && rt.prop && !rt.autre, "plaque retirée (Ratatouille) portée en plaque Jeux : toujours proposée à qui la porte, cachée aux autres" + s, rt);
    // 🎮 la plaque Jeux entière dans les classements des jeux (Théo, 20 h 45)
    // 🏷️ (Théo, 15/12 : « logo seul ») : dans les classements des jeux, le seul logo rond de la plaque Jeux (le médaillon remis : il a été caché plus haut)
    const lj = await p.evaluate(() => { const e0 = equipDe; equipDe = (n, ...a) => Object.assign({}, e0(n, ...a), { medaillon: true }); try { return { k: plaqueJeuxLigne("Kévin"), d: plaqueJeuxLigne("Devlin"), b: /pl-jx|pq-past/.test(plaqueDe("Kévin")) }; } finally { equipDe = e0; } });
    ok(/class="pq-past/.test(lj.k) && /data-pe="chercheur"/.test(lj.k) && /Chercheur de Noël/.test(lj.k) && !/pe-cadre|pe-nom/.test(lj.k) && lj.d === "" && !lj.b, "plaqueJeuxLigne : le logo rond seul de la plaque Jeux (Kévin), sans le cartouche ; rien sans plaque (Devlin)" + s, lj);
    const br = await p.evaluate(() => ["js/37-classement-jeux.js", "js/20-saison-jeux.js", "js/39-par-jeu.js"].map(f => [...document.scripts].some(x => x.src.includes(f.split("/")[1]))));
    ok(br.every(Boolean), "les trois classements des jeux sont chargés (la plaque y est branchée)" + s, br);
    ok(!err.length, "0 erreur JS" + s, err);
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
