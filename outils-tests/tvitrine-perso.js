/* Test (04/12/2026, Théo : « l'aperçu et montrer dans la même page, la collection dans un sous-onglet ; la bulle C ; l'étape 4 ») · 🗄️ Ma vitrine (js/19-vitrine.js) :
   onglet du Podium (admin seul, VIT_ADMIN_SEUL) · 👀 Ma vitrine (pièce maîtresse, ligne du Classement, badges, plaque, médaillon expliqué et à cacher) ·
   🗄️ Collection (Tout / Bourse / Jeux, ✨ nouveaux, Équiper, ⭐ pièce maîtresse) · ✨ bulle « Nouveau » (une seule fois) · étape 4 (plus de plaque ni badges dans l'Écurie) ·
   ⭐ sur la fiche · 🎖️ Butin · un joueur : tout comme avant. Fausses données (serveurs Google interceptés).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tvitrine-perso.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "vitrine-perso");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** l'état de l'Avent au 3/12 (format de l'op « etat », + les champs proposés au serveur) */
const avent = (nom, cases) => ({ ok: true, ouvert: true, repart: 1, aujourdhui: 20261203, maintenant: Date.parse("2026-12-03T09:00:00Z"), fige: false, cases, mes: {},
  classements: {
    cadeaux: [{ nom: "Kévin", score: 212, essais: 23, depuis: "2026-12-02 22:47:10", premier: 120 }, { nom: "Théo", score: 175, essais: 14, premier: 96 }, { nom: "Clément", score: 160, essais: 9, premier: 150 }, { nom: "Devlin", score: 88, essais: 6 }, { nom: "Nicolas", score: 41, essais: 2 }],
    renne: [{ nom: "Clément", score: 34, essais: 11, depuis: "2026-12-03 07:58:00", premier: 20 }, { nom: "Théo", score: 31, essais: 17, premier: 12 }, { nom: "Kévin", score: 27, essais: 5 }, { nom: "Devlin", score: 16, essais: 3 }] },
  roi: [{ nom: "Kévin", or: 1, argent: 0, bronze: 0, jeux: 2, essais: 28 }, { nom: "Clément", or: 1, argent: 0, bronze: 1, jeux: 2, essais: 20 }, { nom: "Théo", or: 0, argent: 2, bronze: 0, jeux: 2, essais: 31 }, { nom: "Devlin", or: 0, argent: 0, bronze: 0, jeux: 2, essais: 9 }, { nom: "Nicolas", or: 0, argent: 0, bronze: 0, jeux: 1, essais: 2 }],
  mesEssais: nom === "Théo" ? { cadeaux: 14, renne: 17 } : {},
  heures: { Théo: { tot: "06:42", totJeu: "cadeaux", tard: "23:51", tardJeu: "renne" }, Devlin: { tot: "07:15", totJeu: "renne", tard: "23:58", tardJeu: "cadeaux" }, Kévin: { tot: "08:03", totJeu: "cadeaux", tard: "22:47", tardJeu: "cadeaux" } },
  series: { Théo: 3, Kévin: 3, Clément: 2, Devlin: 1, Nicolas: 1 }, groupe: { attrapes: { cadeaux: 4321, renne: 612 } },
  nuit: { cadeaux: { nom: "Devlin", score: 88, h: "01:20" }, renne: { nom: "Devlin", score: 16, h: "01:05" } } });   // 🦉 V132 : le meilleur record fait entre 0 h et 4 h 59, jeu par jeu
/** 📜 le faux historique (op « historique », serveur Historique.js) : du 1er au 3/12 (cadeaux depuis le 2) ; archives = un faux Noël 2026 figé (24 jours) */
const jours = n => Array.from({ length: n }, (_, i) => 20261201 + i);
const histo = archives => ({ ok: true, historique: { courant: { cle: "noel2026", titre: "Noël 2026", fige: false, jours: jours(3),
    jeux: { cadeaux: { nom: "Les cadeaux du traîneau", ico: "🎁", bas: false, s: { Kévin: [null, 190, 212], Théo: [null, 150, 175], Clément: [null, 80, 160], Devlin: [null, 40, 88], Nicolas: [null, null, 41] } },
      renne: { nom: "Le renne pas comme les autres", ico: "🦌", bas: false, s: { Clément: [null, null, 34], Théo: [null, null, 31], Kévin: [null, null, 27], Devlin: [null, null, 16] } } },
    roi: { pts: { Kévin: [0, 5, 7], Théo: [0, 3, 6], Clément: [0, 2, 7], Devlin: [0, 1, 2], Nicolas: [0, 0, 0] }, rang: {} }, final: { roi: [], records: [] } },
  archives: archives ? [{ cle: "noel2026", titre: "Noël 2026", fige: true, figeLe: "2026-12-25 00:02", jours: jours(24),
    jeux: { cadeaux: { nom: "Les cadeaux du traîneau", ico: "🎁", bas: false, s: { Kévin: jours(24).map((_, i) => i < 1 ? null : 100 + i * 7), Clément: jours(24).map((_, i) => i < 1 ? null : 90 + i * 6), Théo: jours(24).map((_, i) => i < 3 ? null : 80 + i * 5) } },
      renne: { nom: "Le renne pas comme les autres", ico: "🦌", bas: false, s: { Clément: jours(24).map((_, i) => i < 2 ? null : 20 + i), Kévin: jours(24).map((_, i) => i < 2 ? null : 18 + i), Théo: jours(24).map((_, i) => i < 4 ? null : 15 + i) } } },
    roi: { pts: { Clément: jours(24).map((_, i) => Math.round(i * 41 / 23)), Kévin: jours(24).map((_, i) => Math.round(i * 38 / 23)), Théo: jours(24).map((_, i) => Math.round(i * 30 / 23)) }, rang: {} },
    final: { roi: [{ nom: "Clément", pts: 41, or: 6 }, { nom: "Kévin", pts: 38, or: 5 }, { nom: "Théo", pts: 30, or: 3 }], records: [{ jeu: "cadeaux", nom: "Kévin", score: 261 }, { jeu: "renne", nom: "Clément", score: 52 }] } }] : [] } });
/** 📊 (03/12, Théo) la carte « Bientôt dans l'appli » des joueurs : exactement ce texte, rien d'autre */
const TEASER = "📊 Bientôt dans l'appli : de nouvelles stats, avec la course au roi jour par jour, les courbes de vos records, votre temps de jeu… et qui est le plus acharné 🔥";
const TEASER_HTML = '<p class="jx-teaser">📊 <b>Bientôt dans l\'appli</b> : de nouvelles stats, avec la course au roi jour par jour, les courbes de vos records, votre temps de jeu… et qui est le plus acharné 🔥</p>';
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-03T10:00:00"));
  if (o.sans) await p.route("**/js/18-jeux.js*", r => r.fulfill({ contentType: "text/javascript", body: "" }));   // l'appli d'avant : sans le fichier
  for (const [motif, corps] of Object.entries(o.route || {})) await p.route(motif, r => r.fulfill({ contentType: "text/javascript", body: corps }));
  const nom = o.session.nom || "Théo";
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") { (o.posts = o.posts || []).push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "ok" }) }); }   // l'enregistrement : noté, rien renvoyé
    if (o.srv && (c.action === "avent" || c.action === "aventCase")) return r.fulfill({ contentType: "application/json", body: JSON.stringify(o.srv.appel(c)) });   // 11 · le vrai serveur
    if (c.action === "avent" && c.op === "historique" && o.histoEchec) { o.nHisto = (o.nHisto || 0) + 1; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "panne" }) }); }   // 13 · serveur en panne
    if (c.action === "avent" && c.op === "historique" && o.figeNoel) { const h = histo(true); h.historique.courant = null; return r.fulfill({ contentType: "application/json", body: JSON.stringify(h) }); }   // 13 · après le 24/12 : Noël dans les archives
    if (c.action === "avent" && c.op === "historique" && !o.vieuxServeur) return r.fulfill({ contentType: "application/json", body: JSON.stringify(histo(o.archives)) });   // un ancien serveur répond l'état de l'Avent
    if (c.action === "avent" || c.action === "aventCase") { const a = Object.assign(avent(nom, o.ouvertes), o.temps || {});   // ⏱️ 12 · temps, tempsEstime (serveur V131+)
      if (o.figeNoel) { a.aujourdhui = 20261226; a.maintenant = Date.parse("2026-12-26T09:00:00Z"); a.fige = true; }
      if (o.sansTheoCadeaux) { a.classements.cadeaux = a.classements.cadeaux.filter(x => x.nom !== "Théo"); }   // case 2 pas ouverte le jour même : le serveur n'a jamais compté son jeu
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(a) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "semaine" ? { ok: true, ouvert: false } : donnees(o.session)) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); localStorage.setItem("versus.aventAuto", "20261203");
    if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { ouvertes: o.ouvertes, adminOn: !!o.adminOn, ls: o.ls });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2900);   // la 1re lecture de l'Avent part 2,5 s après l'affichage
  await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(400);
  return { ctx, p, err };
}


const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
const GAGNES = ["trainee.flocons", "plaque.chercheur", "plaque.hiverdore"];   // faux objets gagnés par Théo (2 des jeux, 1 doré avec médaillon)
const stub = p => p.evaluate(g => { const d0 = window.debloques; window.debloques = n => { const s = new Set(d0(n)); if (n === "Théo") g.forEach(k => s.add(k)); return s; }; }, GAGNES);
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees *, .nv-bulle *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .jx-car, .pod-tabs"); }).map(e => e.className).slice(0, 5));
const clic = (p, sel) => p.evaluate(s => { const x = document.querySelector(s); if (!x) throw new Error("absent : " + s); x.click(); }, sel);
const dernier = o => (o.posts || []).slice(-1)[0] || { equip: {} };
(async () => { const b = await chromium.launch(); fs.mkdirSync(DOSSIER, { recursive: true });
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const o = { session: ADMIN, ouvertes: [1, 2, 3, 4], adminOn: true, sombre, dsf: 2, quand: "2026-12-04T10:00:00", ls: { "versus.podMode": "bourse", "versus.nvBulle": JSON.stringify({ "Théo": ["plaque.chercheur", "plaque.hiverdore"] }) } };
    const { ctx, p, err } = await page(b, o);
    await stub(p); await p.evaluate(() => { ETAT.podium = "ecurie"; ECU = null; ECU_NOUV = null; garder(); allerA("classement"); }); await p.waitForTimeout(1200);   // la bulle s'annonce au Classement (l'accueil)
    // ✨ la bulle C : un seul objet pas encore annoncé (les 2 plaques l'ont déjà été)
    const bu = await p.evaluate(() => { const x = document.querySelector(".nv-bulle"); return x ? { t: x.innerText.replace(/\s+/g, " "), btn: x.querySelector("[data-nv=ok]").textContent, vg: !!x.querySelector(".nv-v svg, .nv-v img") } : null; });
    ok(bu && /Nouveau : traînée « Flocons »/.test(bu.t) && bu.btn === "Équiper" && bu.vg, "✨ bulle « Nouveau : traînée « Flocons » » avec son dessin et « Équiper »" + tag, bu);
    await p.screenshot({ path: DOSSIER + "/1-bulle-nouveau" + suf + ".png" });
    // étape 4 : l'Écurie sans plaque ni badges, et le lien vers la vitrine
    await p.evaluate(() => { const x = document.querySelector(".nv-bulle"); if (x) x.remove(); allerA("trophees"); }); await p.waitForTimeout(900);
    const vu = await p.evaluate(() => nvBulleVus()["Théo"] || []);
    await p.evaluate(f => { localStorage.setItem("versus.nvBulle", JSON.stringify({ "Théo": f })); }, ["plaque.chercheur", "plaque.hiverdore"]);   // pour essayer « Équiper » juste après
    const ec = await p.evaluate(() => ({ cats: [...document.querySelectorAll("[data-ecu-cat]")].map(x => x.dataset.ecuCat), lien: !!document.querySelector("[data-vit-aller]"), tabs: [...document.querySelectorAll(".jx-switch [data-jx]")].map(x => x.dataset.jx + ":" + x.textContent).join("|"), pod: [...document.querySelectorAll(".pod-tabs [data-pod]")].map(x => x.dataset.pod).join() }));
    ok(!ec.cats.includes("plaque") && !ec.cats.includes("badges") && ec.cats.includes("trainee") && ec.lien, "étape 4 : l'Écurie n'a plus Plaque ni Badges ; lien « 🗄️ Vitrine »" + tag, ec);
    ok(/^bourse:🏁 Bourse\|jeux:🎮 Jeux\|vitrine:🗄️ Vitrine/.test(ec.tabs) && !/vitrine/.test(ec.pod), "en haut : 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine (plus d'onglet Vitrine dans la Bourse)" + tag, ec);
    ok(vu.includes("trainee.flocons"), "la bulle est notée comme annoncée" + tag, vu);
    await p.evaluate(() => { ECU_NOUV = null; ETAT.podium = "stand"; garder(); localStorage.removeItem("versus.ecuVus"); allerA("classement"); }); await p.waitForTimeout(1200);
    await clic(p, ".nv-bulle [data-nv=ok]"); await p.waitForTimeout(1200);
    const eq = await p.evaluate(() => ({ pod: ETAT.podium, cat: ECU_SLOT, tr: ECU && ECU.e.trainee, bulle: !!document.querySelector(".nv-bulle") }));
    ok(eq.pod === "ecurie" && eq.cat === "trainee" && eq.tr === "flocons" && !eq.bulle, "« Équiper » : l'Écurie, catégorie Traînée, Flocons essayée ; la bulle part" + tag, eq);
    await p.evaluate(() => { ECU = null; allerA("classement"); }); await p.waitForTimeout(1200);
    ok(!(await p.evaluate(() => !!document.querySelector(".nv-bulle"))), "la bulle ne revient pas (annoncée une seule fois)" + tag);
    await p.evaluate(() => { localStorage.removeItem("versus.ecuVus"); allerA("trophees"); }); await p.waitForTimeout(800);
    // 👀 Ma vitrine
    await clic(p, "[data-jx=vitrine]"); await p.waitForTimeout(900);
    const v1 = await p.evaluate(() => { const z = document.querySelector(".mvit"); return { t: z.innerText.replace(/\s+/g, " "), pls: [...z.querySelectorAll("[data-vit-plaque]")].map(x => x.dataset.vitPlaque), sous: [...z.querySelectorAll("[data-vit-sous]")].map(x => x.textContent).join("|") }; });
    ok(/Ma vitrine/i.test(v1.sous) && /Collection/i.test(v1.sous) && /Ma pièce maîtresse/i.test(v1.t) && /Ce que les autres voient/i.test(v1.t) && /Mes badges/i.test(v1.t) && /Ma plaque/i.test(v1.t), "👀 Ma vitrine : pièce maîtresse, ce que les autres voient, badges, plaque ; sous-onglet 🗄️ Collection" + tag, v1);
    await p.evaluate(() => { const b = document.querySelector('[data-vit-plong="plaquej"]'); if (b) b.click(); }); await p.waitForTimeout(500);
    v1.pls = v1.pls.concat(await p.evaluate(() => [...document.querySelectorAll(".mvit [data-vit-plaque]")].map(x => x.dataset.vitPlaque)));
    await p.evaluate(() => { const b = document.querySelector('[data-vit-plong="plaque"]'); if (b) b.click(); }); await p.waitForTimeout(500);
    v1.med = await p.evaluate(() => !!document.querySelector(".mvit .vit-med"));
    ok(["chercheur", "hiverdore"].every(x => v1.pls.includes(x)) && !v1.pls.some(x => /ticketor|roinoel|epice/.test(x)), "plaques : seulement celles gagnées (rien de 2027, rien du roi)" + tag, v1.pls);
    ok(!v1.med, "plaque Bourse sans médaillon : pas de ligne du médaillon (Vitrine compacte, Théo 15/12)" + tag, v1.med);
    ok(!(await debord(p)).length, "rien ne dépasse à 390 px (Ma vitrine)" + tag, await debord(p));
    await p.evaluate(() => scrollTo(0, document.querySelector(".jx-switch").getBoundingClientRect().top + scrollY - 70)); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/2-ma-vitrine-haut" + suf + ".png" });
    // 🏷️ la plaque dorée (médaillon) : enregistrée tout de suite
    await p.evaluate(() => document.querySelector('[data-vit-plong="plaquej"]').click()); await p.waitForTimeout(500);
    await clic(p, "[data-vit-plaque=hiverdore]"); await p.waitForTimeout(900);
    const v2 = await p.evaluate(() => ({ med: !!document.querySelector(".vit-med .vit-mdi svg"), past: !!document.querySelector(".vit-ligne .pq-past"), pl: equipDe("Théo").plaque, pj: equipDe("Théo").plaquej, j: !!pastillePlaqueJeux("Théo") }));
    // v23.76 (deux plaques) : « Hiver 2026 » dorée est une plaque des 🎮 Jeux → enregistrée comme plaque Jeux ; le médaillon de la vitrine et de la ligne du Classement = la plaque 🏁 Bourse
    ok(dernier(o).equip.plaquej === "hiverdore" && v2.pj === "hiverdore" && v2.pl === "aucune" && v2.med && !v2.past && v2.j, "toucher une plaque des jeux : enregistrée comme plaque Jeux, son médaillon montré sous l'onglet 🎮 Jeux ; la ligne de la Bourse n'en a pas" + tag, { v2, post: dernier(o).equip });
    await p.evaluate(() => document.querySelector(".vit-med").scrollIntoView({ block: "center" })); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/3-plaque-medaillon" + suf + ".png" });
    // v23.76 : en décembre il n'y a pas encore de plaque Bourse avec médaillon → pas d'interrupteur ; le choix « médaillon caché » vaut pour les deux plaques
    ok(await p.evaluate(() => !!document.querySelector("[data-vit-medaillon]")), "onglet 🎮 Jeux, plaque à médaillon : l'interrupteur du médaillon est là" + tag);
    await p.evaluate(() => document.querySelector('[data-vit-plong="plaque"]').click()); await p.waitForTimeout(500);
    ok(!(await p.evaluate(() => !!document.querySelector("[data-vit-medaillon]"))), "onglet 🏁 Bourse sans plaque à médaillon : pas d'interrupteur" + tag);
    await p.evaluate(() => garderVitrine({ medaillon: false }, "x")); await p.waitForTimeout(700);
    ok(dernier(o).equip.medaillon === false && (await p.evaluate(() => pastillePlaqueJeux("Théo"))) === "", "médaillon caché : enregistré (medaillon: false), plus à côté du nom (classements des jeux compris)" + tag, dernier(o).equip);
    await p.evaluate(() => garderVitrine({ medaillon: true }, "x")); await p.waitForTimeout(700);
    ok(dernier(o).equip.medaillon === true && !!(await p.evaluate(() => pastillePlaqueJeux("Théo"))), "rallumé : le médaillon revient" + tag, dernier(o).equip);
    // ⭐ pièce maîtresse : Choisir → Collection en mode choix → toucher la traînée
    await clic(p, "[data-vit-maitre-choisir]"); await p.waitForTimeout(700);
    const c1 = await p.evaluate(() => ({ choix: !!document.querySelector(".vit-choix"), n: document.querySelectorAll("[data-vit-q]").length, nv: document.querySelectorAll(".vit-it .vit-nv").length }));
    ok(c1.choix && c1.n === 3, "« Choisir » : la collection s'ouvre, bandeau « ⭐ Touche l'objet… »" + tag, c1);
    await p.screenshot({ path: DOSSIER + "/4-choisir-piece" + suf + ".png" });
    await clic(p, "[data-vit-q='trainee.flocons']"); await p.waitForTimeout(900);
    const m1 = await p.evaluate(() => ({ sous: VIT.sous, t: (document.querySelector(".vit-maitre") || {}).innerText, e: equipDe("Théo").maitre }));
    ok(dernier(o).equip.maitre === "trainee.flocons" && m1.e === "trainee.flocons" && m1.sous === "montrer" && /Flocons/.test(m1.t), "toucher l'objet : pièce maîtresse enregistrée, retour à Ma vitrine" + tag, { m1, post: dernier(o).equip.maitre });
    await p.evaluate(() => scrollTo(0, document.querySelector(".jx-switch").getBoundingClientRect().top + scrollY - 70)); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/5-ma-vitrine-piece" + suf + ".png" });
    // 🗄️ Collection : filtres, détail, Équiper
    await clic(p, "[data-vit-sous=collection]"); await p.waitForTimeout(600);
    // v24.76 (Théo) : toucher un objet nouveau enlève son ✨ et baisse le compteur, sans changer l'ordre
    { const N = () => p.evaluate(() => ({ l: [...document.querySelectorAll("[data-vit-q]")].map(x => x.dataset.vitQ), nv: [...document.querySelectorAll(".vit-it .vit-nv")].map(x => x.parentNode.dataset.vitQ), n: (document.querySelector(".vit-nb") || {}).textContent || "" }));
      const k = await p.evaluate(() => { const c = [...document.querySelectorAll("[data-vit-q]")].map(x => x.dataset.vitQ).slice(-2); VIT.nouv = c.slice(); VIT.nouvOrdre = c.slice(); rendreTrophees(); return c; }); await p.waitForTimeout(400);
      const a0 = await N(); await clic(p, "[data-vit-q='" + k[0] + "']"); await p.waitForTimeout(500); const a1 = await N();
      await clic(p, "[data-vit-q='" + k[1] + "']"); await p.waitForTimeout(500); const a2 = await N();
      ok(a0.nv.length === 2 && a0.n === "✨2" && a1.nv.length === 1 && a1.nv[0] === k[1] && a1.n === "✨1" && !a2.nv.length && a2.n === "" && a0.l.join() === a2.l.join(), "objet nouveau touché : son ✨ part, le compteur suit, l'ordre ne bouge pas" + tag, { a0, a1, a2 }); }
    await clic(p, "[data-vit-fam=bourse]"); await p.waitForTimeout(500);
    const f1 = await p.evaluate(() => [...document.querySelectorAll("[data-vit-q]")].map(x => x.dataset.vitQ));
    await clic(p, "[data-vit-fam=jeux]"); await p.waitForTimeout(500);
    const f2 = await p.evaluate(() => [...document.querySelectorAll("[data-vit-q]")].map(x => x.dataset.vitQ));
    ok(!f1.includes("trainee.flocons") && f2.includes("trainee.flocons") && f2.includes("plaque.chercheur"), "Collection : 🏁 Bourse / 🎮 Jeux trient les objets" + tag, { f1, f2 });
    { const f = () => p.evaluate(() => document.querySelector('[data-vit-fam][aria-pressed="true"]').dataset.vitFam), a = await f(); await p.evaluate(() => rendreTrophees()); await p.waitForTimeout(300); const r = await f();
      await p.evaluate(() => allerA("classement")); await p.waitForTimeout(500); await p.evaluate(() => allerA("trophees")); await p.waitForTimeout(700); const c = await f();
      ok(a === "jeux" && r === "jeux" && c === "tout", "v24.36 : filtre de la Collection gardé pendant la visite, « Tout » au retour" + tag, [a, r, c]); }
    await clic(p, "[data-vit-fam=tout]"); await p.waitForTimeout(400);
    await clic(p, "[data-vit-q='plaque.chercheur']"); await p.waitForTimeout(600);
    const d1 = await p.evaluate(() => { const x = document.querySelector("#vit-det"); return x ? x.innerText.replace(/\s+/g, " ") : ""; });
    ok(/Chercheur/i.test(d1) && /Mettre/i.test(d1) && /Pièce maîtresse/i.test(d1), "toucher un objet : d'où il vient, « 🏷️ Mettre » et « ⭐ Pièce maîtresse »" + tag, d1);
    ok(!(await debord(p)).length, "rien ne dépasse à 390 px (Collection)" + tag, await debord(p));
    await p.evaluate(() => scrollTo(0, document.querySelector(".jx-switch").getBoundingClientRect().top + scrollY - 70)); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/6-collection" + suf + ".png" });
    // 👉 glisser : Collection ← Ma vitrine, puis le haut (Jeux, dernier sous-onglet), puis retour
    const gl = await p.evaluate(() => { const r = []; const etat = () => jxMode() + "/" + (jxMode() === "jeux" ? jxOnglet() : jxMode() === "vitrine" ? VIT.sous : ETAT.podium);
      r.push(etat()); jxGlisserVers(-1); r.push(etat()); jxGlisserVers(-1); r.push(etat()); jxGlisserVers(1); r.push(etat()); jxGlisserVers(1); r.push(etat()); r.push(String(jxGlisserVers(1))); return r; });
    ok(gl.join() === "vitrine/collection,vitrine/montrer,jeux/objets,vitrine/montrer,vitrine/collection,true", "👉 glisser : Collection › Ma vitrine › (bout) 🎮 Jeux, dernier onglet (Butin) › retour ; ensuite le filtre Tout › Bourse › Jeux de la Collection (v24.12)" + tag, gl);
    // 🏎️ v22.69 (Théo, 10/12) : plus de note ni de « Modifier mon écurie » en bas de Ma vitrine (le bouton est en haut)
    await p.evaluate(() => { jxChoisir("vitrine"); VIT.sous = "montrer"; rendreTrophees(); }); await p.waitForTimeout(400);
    const bas = await p.evaluate(() => ({ n: document.querySelectorAll("#v-trophees [data-vit-ecurie]").length, txt: /sert à montrer/.test(document.querySelector("#v-trophees").innerText) }));
    ok(bas.n === 1 && !bas.txt, "🏎️ un seul « Écurie » (en haut), plus de note en bas de Ma vitrine", bas);
    await p.evaluate(() => { jxChoisir("vitrine"); VIT.sous = "collection"; rendreTrophees(); }); await p.waitForTimeout(300);
    // ⭐ sur la fiche
    await p.evaluate(() => ouvrirFicheDe("Théo")); await p.waitForTimeout(1200);
    const fi = await p.evaluate(() => { const x = document.querySelector(".f-maitre"); if (x) x.scrollIntoView({ block: "center" }); return x ? (x.innerText + " " + (x.nextElementSibling ? x.nextElementSibling.innerText : "")).replace(/\s+/g, " ") : ""; }); await p.waitForTimeout(250);
    ok(/Pièce maîtresse/i.test(fi) && /Flocons/.test(fi) && /Modifier ma vitrine/i.test(fi), "sa fiche montre la pièce maîtresse en grand, et « ✏️ Modifier ma vitrine »" + tag, fi);
    await p.screenshot({ path: DOSSIER + "/7-fiche-piece" + suf + ".png" });
    // 🎖️ Butin
    await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("objets"); allerA("trophees"); }); await p.waitForTimeout(900);
    const bt = await p.evaluate(() => ({ tab: document.querySelector(".jx-tabs [data-jxo=objets]").textContent, t: document.querySelector(".jx-stats").innerText }));
    ok(/🎖️Butin/.test(bt.tab) && /Ton butin/i.test(bt.t) && /Vitrine/.test(bt.t), "🎮 Jeux › 🎖️ Butin (plus « Objets ») ; la note renvoie à la Vitrine" + tag, bt.tab);
    await p.evaluate(() => { const b = document.querySelector("#v-trophees [data-jx-sous='legendes']"); if (b) b.click(); }); await p.waitForTimeout(450);   // v22.13 : en admin, le Butin est en sous-onglets
    const tro = await p.evaluate(() => ({ mondes: document.querySelectorAll(".jx-stats [data-monde]").length, secret: (document.querySelector(".jx-stats #vit-mondes") || {}).innerText || "", leg: document.querySelector(".jx-stats #vit-legendes-jeux") ? document.querySelector(".jx-stats #vit-legendes-jeux").innerText : "" }));
    ok(tro.mondes === 0 && tro.secret === "" && !/12 mondes|Château|Pandora/i.test(tro.leg) && /Ticket d'or/i.test(tro.leg) && /Roi des jeux de Noël/i.test(tro.leg) && /révélés le 25 décembre/.test(tro.leg) && !/Houx|Roi de Noël »/.test(tro.leg), "🎖️ Butin : pas d'encart des 12 Mondes en décembre (v22.10 : seulement Noël), les Légendes des jeux (Roi de Noël, rien de ses objets avant le 25 ; 🎫 Ticket d'or visible de l'admin dès maintenant, v22.14)" + tag, tro);
    await p.evaluate(() => document.querySelector(".jx-stats #vit-legendes-jeux").scrollIntoView({ block: "start" })); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/8-butin-trophees" + suf + ".png" });
    await p.evaluate(() => { jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = "mondes"; garder(); rendreTrophees(); }); await p.waitForTimeout(700);
    const tb = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = htmlVitrines(); VIT_ONGLET = "legendes"; const d2 = document.createElement("div"); d2.innerHTML = htmlVitrines(); VIT_ONGLET = "mondes";
      return { tabs: [...d.querySelectorAll(".vit-tabs [data-vit]")].map(x => x.dataset.vit).join(), t: (d.querySelector("#vit-succes, #vit-mondes") || {}).id || "", leg: d2.innerText }; });
    ok(tb.tabs === "succes,titres,gant,legendes" && tb.t === "vit-succes" && /Premier millionnaire/i.test(tb.leg) && !/Ticket d'or/i.test(tb.leg.replace(/Celles des jeux[^.]*\./, "")), "🏆 Trophées (Bourse, admin) : Succès · Titres · Gant · Légendes (v22.14), sans les Mondes ni le Ticket d'or" + tag, tb);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  { // un joueur : tout comme avant (pas de vitrine, ni bulle, l'Écurie garde Plaque)
    const o = { session: CLEMENT, ouvertes: [1, 2, 3, 4], quand: "2026-12-03T10:00:00" };   /* v22.09 : jusqu'au 3/12 ; ouvert à tous dès le 4 (outils-tests/touverture-jeux.js) */
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => { ETAT.podium = "ecurie"; garder(); rendreTrophees(); }); await p.waitForTimeout(1000);
    const j = await p.evaluate(() => ({ vit: !!document.querySelector("[data-pod=vitrine]"), cats: [...document.querySelectorAll("[data-ecu-cat]")].map(x => x.dataset.ecuCat), lien: !!document.querySelector("[data-vit-aller]"), bulle: !!document.querySelector(".nv-bulle") }));
    ok(!j.vit && j.cats.includes("plaque") && !j.lien && !j.bulle && !err.length, "un joueur (Clément), le 3/12 : pas de Vitrine ni de bulle, l'Écurie garde la Plaque ; 0 erreur JS", { j, err }); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
