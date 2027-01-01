/* Test (15/12/2026, Théo, A_FAIRE 24 : « la fouille et son classement ne doit pas être affiché au niveau de la Bourse pour 2027 mais bien dans l'onglet Jeux associé »)
   js/4-grandprix.js (fouilleDansJeux, saisonJeux27, FOUILLE_ICI), js/18-jeux.js (jxHtmlFouille, jxAllerFouille), js/20-saison-jeux.js (jxsLienTresor).
   Un joueur (Kévin, rôle perso), fausses données uniquement (https://script.google.com/** intercepté, énigme « EXEMPLE »). Vérifie (oui/non) :
   A. 20/01/2027, trésor de janvier TROUVÉ : sur 🏁 Bourse (2D et 3D) plus de bloc « ✅ Trouvé », plus de « ⏱️ Classement du trésor », plus de compteur
      « 🗝️ n trésors · 🏆 Coupe » dans l'en-tête ; 🎮 Jouer : tuile « ✅ Effectuée · ⏱️ voir le classement du trésor » (plus « sur la piste », pas de « Fouiller »),
      un toucher ouvre la fenêtre « 🗝️ Fouille de janvier » ; 🏆 Classement : la fouille compte (points) et « ⏱️ Les temps de la fouille » ouvre la même fenêtre ;
   B. 20/01/2027, PAS encore trouvé : rien de la fouille sur la Bourse hors recherche ; « 🗝️ Fouiller » → 3D, « ▶ Lancer » ; départ (2 touchers) →
      chrono, énigme, objet, bouton d'aide ; trouvaille → le bloc disparaît de la Bourse, la tuile passe à « Effectuée » ;
   C. 20/01/2027, recherche EN PAUSE : la Bourse garde « ▶️ Reprendre » (la recherche est en cours) ;
   D. 20/12/2026 (la chauffe), trésor trouvé : COMME 2027 (Théo, 15/12, 19 h : « ça me donne un aperçu ») : rien sur la Bourse (le compteur de l'en-tête part aussi, Théo 15/12 20 h),
      tuile « ✅ Effectuée · ⏱️ voir le classement du trésor » qui ouvre la fenêtre, avec la plaque dorée Chercheur de Noël.
   0 erreur JS ; captures 390 px clair et sombre (deviceScaleFactor 2) dans CAPTURES.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  PORT=8771 CAPTURES=… node outils-tests/tfouille-2027.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
/* (relecture 16/12/2026) « (toi) » n'est plus lu que par les lecteurs d'écran (<span class="sr">) : ce test lit le texte qu'on VOIT (les .sr masqués) */
{ const pw = require("playwright").chromium, l0 = pw.launch.bind(pw); pw.launch = async (...a) => { const b = await l0(...a), nc = b.newContext.bind(b); b.newContext = async (...o) => { const x = await nc(...o); await x.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".sr{display:none!important}"; document.head.appendChild(s); })); return x; }; return b; }; }
const { genereDe } = require("./heure-serveur.js");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "fouille-2027"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); return c; };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], KEVIN = { role: "perso", nom: "Kévin" };
const ENIGME = "ÉNIGME-INVENTÉE : un exemple, rien de vrai.", P_FAUX = { x: 10, y: 1, z: -20, r: 300 };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, t) => ({ ok: true, version: 160, genere: genereDe(t), majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** le classement des jeux 2027 au 20 janvier : la fouille de janvier compte (Kévin 1er, Clément 2e) */
const JAN = { mois: 202701, fige: false, grand: { id: "g202701", pts: { Clément: 5, Kévin: 3 }, prov: true }, petits: [], chasse: { circuit: "silverstone", pts: { Kévin: 5, Clément: 3 }, prov: true }, total: { Kévin: 8, Clément: 8 }, victoires: { Kévin: 1, Clément: 1 } };
const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270120, fini: false, champions: [], mois: [JAN], jours: {}, stats: {},
  classement: [{ nom: "Kévin", pts: 8, victoires: 1, grand: 3, rang: 1 }, { nom: "Clément", pts: 8, victoires: 1, grand: 5, rang: 2 }].concat(["Théo", "Devlin", "Nicolas"].map((nom, i) => ({ nom, pts: 0, victoires: 0, grand: 0, rang: 3 + i }))) };

/** o : { quand, sombre, E (état de la fouille : ci, saison, mois, trouve, lance, actif, cumul, ch) } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [], req = [], E = o.E, t = new Date(o.quand);
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|Service Worker|WebGL|GPU stall|GL_/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: t });
  await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) }); req.push(c.action);
    const maint = ["tresors", "tresorDepart", "tresorArret", "tresorTrouve"].includes(c.action) ? await p.evaluate(() => Date.now()) : 0;
    if (c.action === "tresors") return rep({ ok: true, maintenant: maint, trouves: E.trouve ? [E.ci] : [], total: E.trouve ? 2 : 1, tresors: [Object.assign({ circuit: E.ci, saison: E.saison, mois: E.mois, type: "trefle",
      enigme: E.actif || E.trouve ? ENIGME : "", enigmeCachee: !(E.actif || E.trouve), indice2: null, chaudFroid: false, chrono: true, final: false, fige: false, pilotes: 5, lance: E.lance, actif: E.actif, depuis: E.depuis || null, cumul: E.cumul, chercheurs: E.ch,
      aides: true, aide: 1, suivante: 2 }, E.actif ? { p: P_FAUX } : {})] });
    if (c.action === "tresorDepart") { if (!E.actif) Object.assign(E, { lance: true, actif: true, depuis: maint }); return rep({ ok: true, actif: true, depuis: E.depuis, cumul: E.cumul, maintenant: maint, p: P_FAUX, enigme: ENIGME, indice2: null, aides: true, aide: 1, suivante: 2 }); }
    if (c.action === "tresorArret") { if (E.actif) { E.cumul += (maint - E.depuis) / 1000; Object.assign(E, { actif: false, depuis: null }); } return rep({ ok: true, actif: false, cumul: E.cumul, maintenant: maint }); }
    if (c.action === "tresorTrouve") { const s = Math.round(E.cumul + (maint - E.depuis) / 1000); E.ch = [{ nom: "Kévin", j: 20270120, s, pa: 1 }].concat(E.ch).sort((a, b) => a.s - b.s); Object.assign(E, { trouve: true, actif: false });
      return rep({ ok: true, deja: false, trouves: [E.ci], total: 2, rang: E.ch.findIndex(x => x.nom === "Kévin") + 1, temps: s, palier: 1, n: E.ch.length, final: false, chercheurs: E.ch, eclat: null }); }
    if (c.action === "jeux") return rep(t >= new Date("2027-01-01T00:00:00") ? JEUX : { ok: true, ouvert: false });
    if (c.action === "avent" || c.action === "aventCase") return rep({ ok: true, ouvert: false, repart: 1 });
    if (["tickets", "bug", "mouchard", "semaine", "awards", "voteNoel", "voteAvent", "photo", "enquete", "orientation", "failles", "aurore", "mj", "historique", "coffre"].includes(c.action)) return rep({ ok: true, ouvert: false });
    rep(donnees(KEVIN, t)); });
  await p.addInitScript(() => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3d:leger", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "aventRepart:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.baVu." + y, "999999")); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(async () => { try { TRESORS = null; TRESORS_T = 0; await chargerTresors(); } catch (e) { } }); await nettoyer(p);
  return { ctx, p, err, req, E };
}
const nettoyer = async p => { await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles:not(.tc-b), .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile, .nv-bulle, .mj-ov, .ann-ov, .m-fete, .tv-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); }); };
/** 🏁 Bourse, page Course du mois ; d2 = carte 2D (true) ou 3D */
const bourse = async (p, d2) => { await p.evaluate(async d => { jxChoisir("bourse"); ETAT.podium = "gp"; GP_ETAPE = null; ETAT.gp2d = d ? "1" : "0"; ETAT.gpVue3 = "visite"; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900)); }, !!d2); await nettoyer(p); await p.waitForTimeout(300); };
const lireBourse = p => p.evaluate(() => { const pi = document.querySelector("#gp-piste"), v = document.querySelector("#v-trophees"), vis = e => !!e && e.getClientRects().length > 0;
  return { circuit: pi && pi.dataset.circuit, en2d: !!pi && pi.classList.contains("en2d"), enigme: !!pi && !!pi.querySelector(".gp-enigme"), trouvee: !!pi && !!pi.querySelector(".gp-enigme.trouvee"), appel: !!pi && !!pi.querySelector(".gp-tresor-appel"),
    appelTrouve: (pi && pi.querySelector(".gp-tresor-appel.trouve") || {}).innerText || "", objet: !!pi && !!pi.querySelector(".gp-tresor"), lancer: vis(pi && pi.querySelector(".gp-lancer")), reprendre: /Reprendre/.test((pi && pi.querySelector(".gp-lancer") || {}).textContent || ""),
    arret: vis(pi && pi.querySelector(".gp-arret")), aide: !!pi && !!pi.querySelector("[data-aide]"), enigTxt: ((pi && pi.querySelector(".gp-enigme")) || {}).textContent || "",
    compteur: (document.querySelector(".gp-h .gp-met .gp-tresors") || {}).textContent || "", clTxt: /Classement du trésor/.test(v ? v.innerText : "") }; });
const jouer = async p => { await p.evaluate(async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 700)); }); await nettoyer(p);
  return p.evaluate(() => { const s = document.querySelector("#v-trophees .jxf-ouvert:not(.jxf-grand):not(.ph-jxf)"); return s ? { t: s.innerText.replace(/\s+/g, " ").trim(), cl: (s.querySelector("[data-jxf-cl]") || {}).dataset ? s.querySelector("[data-jxf-cl]").dataset.jxfCl : null, fouiller: !!s.querySelector("[data-jxf-piste]") } : null; }).catch(() => null); };
const fenetre = p => p.evaluate(() => { const o = document.querySelector(".tc-b"); return o ? o.innerText.replace(/\s+/g, " ").trim() : ""; });
const fermerFen = p => p.evaluate(() => document.querySelectorAll(".tc-b").forEach(x => x.remove()));
const debord = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const cap = async (p, nom, sel) => { if (sel) await p.evaluate(s => { const x = document.querySelector(s); if (x) x.scrollIntoView({ block: "center" }); }, sel); await p.waitForTimeout(350); await p.screenshot({ path: path.join(OUT, nom + ".png") }); };

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const ch0 = () => [{ nom: "Clément", j: 20270117, s: 610, pa: 1 }, { nom: "Devlin", j: 20270118, s: 900, pa: 2 }];
  /* ---------- A · 2027, trésor trouvé (clair, sombre) ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? "sombre" : "clair";
    const S = await page(b, { quand: "2027-01-20T12:00:00", sombre, E: { ci: "silverstone", saison: 2027, mois: 1, trouve: true, lance: true, actif: false, cumul: 420, ch: [{ nom: "Kévin", j: 20270116, s: 420, pa: 1 }].concat(ch0()) } }), { p } = S;
    for (const d2 of [true, false]) { await bourse(p, d2); const r = await lireBourse(p);
      ok(r.circuit === "silverstone" && r.en2d === d2 && !r.enigme && !r.appel && !r.objet && !r.clTxt, "A · 2027 trouvé, Bourse " + (d2 ? "2D" : "3D") + " (" + tag + ") : ni bloc « ✅ Trouvé », ni « ⏱️ Classement du trésor »", r);
      if (d2) ok(!r.compteur, "A · 2027 : plus de compteur « 🗝️ trésors · 🏆 Coupe » dans l'en-tête de la Bourse (" + tag + ")", r.compteur);
      await cap(p, "A-bourse-2027-" + (d2 ? "2d" : "3d") + "-" + tag, "#gp-piste"); }
    const f = await jouer(p);
    ok(f && /La fouille de janvier/.test(f.t) && /✅ Effectuée · ⏱️ voir le classement du trésor/.test(f.t) && !/sur la piste/.test(f.t) && !f.fouiller && f.cl === "silverstone", "A · 🎮 Jouer (" + tag + ") : « ✅ Effectuée · ⏱️ voir le classement du trésor », sans « Fouiller »", f);
    await cap(p, "A-jouer-tuile-effectuee-" + tag, "#v-trophees .jxf-cl");
    await p.locator("#v-trophees .jxf-cl").first().tap(); await p.waitForTimeout(400);
    const w = await fenetre(p);
    ok(/Fouille de janvier/i.test(w) && /Kévin/.test(w) && !/\(toi\)/.test(w) && /Clément/.test(w) && /7 min 00 s/.test(w), "A · un toucher sur la tuile ouvre « 🗝️ Fouille de janvier » : classement, ma ligne (toi), mon temps (" + tag + ")", w.slice(0, 300));
    await cap(p, "A-jeux-fenetre-classement-" + tag); await fermerFen(p);
    // 🏆 Classement : la fouille compte, « ⏱️ Les temps de la fouille »
    await p.evaluate(async () => { jxChoisirOnglet("classement"); rendreTrophees(); await new Promise(r => setTimeout(r, 900)); }); await nettoyer(p);
    await p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const x = document.querySelector('[data-jxc-ouv="menent"]'); if (x && x.getAttribute("aria-expanded") !== "true") x.click(); }); await p.waitForTimeout(400);
    const c = await p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats"), lt = z && z.querySelector('[data-jxs-tresor="silverstone"]');
      const li = lt && lt.closest("ul") ? [...lt.closest("ul").querySelectorAll(".jx-mn")].find(x => /La fouille/.test(x.textContent)) : null;
      return { lien: !!lt, txt: lt ? lt.textContent : "", fouille: li ? li.innerText.replace(/\s+/g, " ") : "" }; });
    ok(c.lien && /La fouille/.test(c.fouille) && /Kévin/.test(c.fouille) && /5/.test(c.fouille), "A · 🏆 Classement (" + tag + ") : la fouille de janvier compte (Kévin 5 pts) et « ⏱️ Les temps de la fouille » est là", c);
    if (c.lien) { await cap(p, "A-classement-lien-" + tag, '[data-jxs-tresor="silverstone"]'); await p.locator('[data-jxs-tresor="silverstone"]').first().tap(); await p.waitForTimeout(400);
      ok(/Fouille de janvier/i.test(await fenetre(p)), "A · « ⏱️ Les temps de la fouille » ouvre la même fenêtre du classement (" + tag + ")"); await fermerFen(p); }
    ok(!(await debord(p)), "A · rien ne déborde à 390 px (" + tag + ")");
    ok(!S.err.length, "A · 0 erreur JS (" + tag + ")", S.err.slice(0, 4)); await S.ctx.close(); }

  /* ---------- B · 2027, pas encore trouvé : rien hors recherche, puis Fouiller → recherche complète → trouvaille ---------- */
  { const S = await page(b, { quand: "2027-01-20T12:00:00", E: { ci: "silverstone", saison: 2027, mois: 1, trouve: false, lance: false, actif: false, cumul: 0, ch: ch0() } }), { p } = S;
    for (const d2 of [true, false]) { await bourse(p, d2); const r = await lireBourse(p);
      ok(r.circuit === "silverstone" && !r.enigme && !r.appel && !r.objet, "B · 2027 pas lancé, Bourse " + (d2 ? "2D" : "3D") + " ouverte à la main : aucun rappel ni énigme de la fouille", r); }
    const f0 = await jouer(p);
    ok(f0 && f0.fouiller && /Ouverte/.test(f0.t), "B · 🎮 Jouer : la tuile ouverte avec « 🗝️ Fouiller »", f0);
    await p.locator("#v-trophees [data-jxf-piste]").first().tap(); await p.waitForTimeout(3000); await nettoyer(p);
    const r1 = await lireBourse(p);
    ok(r1.circuit === "silverstone" && !r1.en2d && r1.lancer && !r1.objet, "B · « 🗝️ Fouiller » → page Course en 3D, « ▶ Lancer » visible (pas encore d'objet)", r1);
    await cap(p, "B-fouiller-lancer", "#gp-piste");
    await p.locator("#gp-piste .gp-lancer").first().tap(); await p.waitForTimeout(250); await p.locator("#gp-piste .gp-lancer").first().tap(); await p.waitForTimeout(1200); await nettoyer(p);
    const r2 = await lireBourse(p);
    ok(S.req.filter(x => x === "tresorDepart").length === 1 && r2.arret && r2.objet && r2.enigTxt.includes("ÉNIGME-INVENTÉE") && r2.aide, "B · départ (2 touchers) : chrono + ⏸️, énigme, objet, bouton d'aide (recherche complète)", r2);
    await cap(p, "B-recherche-active", "#gp-piste");
    await p.clock.runFor(95000); await p.evaluate(async () => { await trouverTresor(TRESOR_EL.t, TRESOR_EL.b); }); await p.waitForTimeout(1500);
    const toastTxt = await p.evaluate(() => [...document.querySelectorAll(".toast, #toast")].map(x => x.textContent).join(" | "));
    const r3 = await lireBourse(p);
    ok(S.req.includes("tresorTrouve") && !r3.enigme && !r3.appel && !r3.objet, "B · trouvaille : le bloc de la fouille quitte la Bourse", r3);
    ok(/Trouvé en/.test(toastTxt) && /🎮 Jeux › Jouer/.test(toastTxt), "B · le message de la trouvaille dit où voir le classement (🎮 Jeux › Jouer)", toastTxt);
    const f1 = await jouer(p);
    ok(f1 && /Effectuée · ⏱️ voir le classement du trésor/.test(f1.t) && !f1.fouiller, "B · après la trouvaille, la tuile dit « ✅ Effectuée · ⏱️ voir le classement du trésor »", f1);
    ok(!S.err.length, "B · 0 erreur JS", S.err.slice(0, 4)); await S.ctx.close(); }

  /* ---------- C · 2027, recherche en pause : elle reste sur la Bourse (▶️ Reprendre) ---------- */
  { const S = await page(b, { quand: "2027-01-20T12:00:00", E: { ci: "silverstone", saison: 2027, mois: 1, trouve: false, lance: true, actif: false, cumul: 120, ch: ch0() } }), { p } = S;
    await bourse(p, false); const r = await lireBourse(p);
    ok(r.enigme && r.reprendre && !r.objet, "C · 2027 en pause : la Bourse garde « ▶️ Reprendre » (la recherche est en cours)", r);
    ok(!S.err.length, "C · 0 erreur JS", S.err.slice(0, 4)); await S.ctx.close(); }

  /* ---------- D · décembre 2026 (la chauffe) : comme 2027 (Théo, 15/12/2026, 19 h) ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? "sombre" : "clair";
    const S = await page(b, { quand: "2026-12-20T12:00:00", sombre, E: { ci: "abudhabi", saison: 2026, mois: 12, trouve: true, lance: true, actif: false, cumul: 300, ch: [{ nom: "Kévin", j: 20261205, s: 300 }, { nom: "Clément", j: 20261206, s: 500 }] } }), { p } = S;
    await bourse(p, true); const r = await lireBourse(p);
    ok(r.circuit === "abudhabi" && !r.enigme && !r.appel && !r.objet && !r.clTxt && !r.compteur, "D · décembre 2026 (" + tag + ") : comme 2027, ni bloc « ✅ Trouvé » ni « ⏱️ Classement du trésor » sur la Bourse (compteur de l'en-tête retiré aussi)", r);
    await cap(p, "D-bourse-dec2026-" + tag, "#gp-piste");
    await bourse(p, false); const r3 = await lireBourse(p);
    ok(r3.circuit === "abudhabi" && !r3.en2d && !r3.enigme && !r3.appel && !r3.objet && !r3.clTxt && !/Trouvé en/.test(await p.evaluate(() => document.body.innerText)), "D · décembre 2026, vue 3D (" + tag + ") : plus de barre « ✅ Trouvé en … · 4e » dans la 3D (Théo, 15/12, 21 h)", r3);
    await cap(p, "D-bourse-dec2026-3d-" + tag, "#gp-piste");
    const f = await jouer(p);
    ok(f && /La fouille de décembre/.test(f.t) && /✅ Effectuée · ⏱️ voir le classement du trésor/.test(f.t) && !/sur la piste/.test(f.t) && f.cl === "abudhabi" && !f.fouiller, "D · décembre 2026 (" + tag + ") : tuile « ✅ Effectuée · ⏱️ voir le classement du trésor »", f);
    await p.locator("#v-trophees .jxf-cl").first().tap(); await p.waitForTimeout(400);
    const w = await fenetre(p);
    ok(/Fouille de décembre/i.test(w) && /Kévin/.test(w) && !/\(toi\)/.test(w) && /plaque dorée Chercheur de Noël/.test(w), "D · un toucher ouvre « 🗝️ Fouille de décembre » : classement + plaque dorée Chercheur de Noël (" + tag + ")", w.slice(0, 300));
    await cap(p, "D-jeux-fenetre-dec2026-" + tag); await fermerFen(p);
    ok(!S.err.length, "D · 0 erreur JS (" + tag + ")", S.err.slice(0, 4)); await S.ctx.close(); }

  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
