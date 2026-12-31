/* Test · 📬 la file du 1er (Théo, 08/12/2026 ; js/26-file-du-1er.js)
   Le 1er du mois, une file d'attente : jamais deux fenêtres en même temps, dans l'ordre 1. 🎮 le bilan des jeux du mois passé, 2. l'affichette du mois
   (thème + grand jeu qui s'ouvre). Pas de 3e fenêtre (Théo, 08/12 : la course et les résultats restent dans le Podium, rien ne surgit).
   A. 1/3/2027 : bilan puis affichette, une seule fenêtre à la fois ; le bilan montre grand jeu (objectif commun + trophée), petit jeu, fouille (plus de Flair : 🚀 la Fusée, côté Bourse, 12/12/2026),
      enquête, ma place au classement 🎮 ; jamais « € » ; « Voir » ouvre l'ancienne cérémonie puis ramène au bilan ; rien de plus au 2e lancement.
   B. 1/3/2027, manche de février close et course pas encore vue : toujours bilan → affichette, aucune fenêtre résultats ni course qui surgit.
   C. 1/3/2027, course déjà vue la veille : bilan → affichette, rien d'autre.
   D. 1/1/2027 : plaque dorée du trésor de Noël, affichette de janvier avec le grand jeu (plus de diaporama « Nouvelles règles » depuis v23.93) : dans l'ordre, sans chevauchement.
      Depuis la v22.85 (Théo, 10/12/2026), PAS de fenêtre des résultats du vote de Noël (vnAnnonceUneFois ne fait plus rien) : les résultats sont dans
      le bandeau de 🎮 Jeux › Jouer (jusqu'au 7/1, un toucher les ouvre) et dans 🎮 Jeux › 📊 Stats.
   E. 10/3/2027 (jour normal, tout déjà vu) : aucune fenêtre, la file ne retient rien.
   F. 0 erreur JS partout ; rien ne déborde à 390 px (clair et sombre).
   Fausses données uniquement (serveur Google intercepté, textes inventés). Lancer depuis la racine :
     python3 -m http.server 8896 &   puis   node outils-tests/tfile-du-1er.js   (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs");
const { donnees, MJ_ETAT, ETAT, FINI, NOMS } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8896;
const CAP = process.env.CAPTURES || "/tmp/claude-0/-home-user/6d9f1796-e607-5fc4-8119-363a157f01a8/scratchpad/file-1er";
fs.mkdirSync(CAP, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); };
const REGLES = {}; ["atelier", "defi", "duels", "equipe", "finale", "gpspeciaux", "monaco", "niveaux", "pieges", "pioche", "pole", "prono", "regularite", "rival", "serie", "vote"].forEach(id => { REGLES["versus.nouveaute." + id] = "1"; });

/* ---- réponses inventées ---- */
const TRESOR_FEV = { circuit: "djeddah", saison: 2027, mois: 2, type: "trefle", enigme: "ÉNIGME-INVENTÉE", chrono: true, final: true, lance: true, actif: false,
  vainqueur: { nom: "Clément", s: 312 }, chercheurs: [{ nom: "Clément", j: 20270218, s: 312 }, { nom: "Devlin", j: 20270219, s: 500 }, { nom: "Kévin", j: 20270220, s: 640 }] };
const TRESOR_JAN = { circuit: "silverstone", saison: 2027, mois: 1, type: "trefle", enigme: "ÉNIGME-INVENTÉE", chrono: true, final: true, lance: true, actif: false,
  vainqueur: { nom: "Clément", s: 280 }, chercheurs: [{ nom: "Clément", j: 20270118, s: 280 }, { nom: "Kévin", j: 20270119, s: 410 }] };
const TRESOR_NOEL = { circuit: "abudhabi", saison: 2026, mois: 12, type: "trefle", enigme: "ÉNIGME-INVENTÉE", chrono: true, final: true, lance: true, actif: false,
  vainqueur: { nom: "Kévin", s: 492 }, chercheurs: [{ nom: "Kévin", j: 20261204, s: 492 }, { nom: "Clément", j: 20261205, s: 754 }] };
const MOIS_JX = (m, o) => Object.assign({ mois: m, fige: true, grand: null, petits: [], chasse: null, enquete: null, total: {}, victoires: {} }, o);
const JEUX_MARS = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270301, fini: false, champions: [], jours: {},
  classement: [{ nom: "Kévin", pts: 24, victoires: 3, grand: 10, rang: 1 }, { nom: "Clément", pts: 21, victoires: 3, grand: 6, rang: 2 }, { nom: "Théo", pts: 12, victoires: 1, grand: 4, rang: 3 }, { nom: "Devlin", pts: 9, victoires: 0, grand: 2, rang: 4 }],
  mois: [MOIS_JX(202701, { grand: { id: "a", pts: { Kévin: 5, Clément: 3 } }, total: { Kévin: 13, Clément: 8 } }),
    MOIS_JX(202702, { grand: { id: "b", pts: { Kévin: 5, Clément: 3, Théo: 2, Devlin: 1 } }, petits: [{ cle: "202702-1", jeu: "sortileges", pts: { Clément: 5, Kévin: 3, Nicolas: 2 } }],
      chasse: { circuit: "djeddah", pts: { Clément: 5, Devlin: 3, Kévin: 2 } }, enquete: { id: 202702, pts: { Théo: 5, Clément: 3, Kévin: 2, Devlin: 1 } }, total: { Clément: 16, Kévin: 15, Théo: 7, Devlin: 5, Nicolas: 2 } }),
    MOIS_JX(202703, { fige: false })] };
const RES_VN = { participants: 5, jeux: [{ j: "luge", pct: 91, champ: 3 }, { j: "feux", pct: 80, champ: 1 }, { j: "cadeaux", pct: 74, champ: 1 }] };

async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await ctx.clock.setFixedTime(new Date(o.quand));
  await ctx.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = c.action === "mj" ? o.mj : c.action === "tresors" ? { ok: true, maintenant: Date.parse(o.quand), trouves: (o.tresors || []).map(t => t.circuit), total: (o.tresors || []).length, tresors: o.tresors || [] }
      : c.action === "jeux" ? (o.jeux || { ok: false }) : c.action === "voteNoel" ? (o.vn || { ok: true, visible: false }) : ["tickets", "semaine", "enquete", "avent", "ver"].includes(c.action) ? { ok: true, ouvert: false }
      : c.action === "demarrage" ? { ok: false, erreur: "inconnue", message: "Action inconnue" } : donnees({ role: "perso", nom: "Clément" }, o.jusqua);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await ctx.addInitScript(st => { if (sessionStorage.getItem("f1init")) return; sessionStorage.setItem("f1init", "1");
    Object.entries(Object.assign({ "versus.apercuVu26": "1", "versus.cle": "x", "versus.q3dAffichette": "1", "versus.tuto1": "1", "versus.exclVus": "[]", "versus.bullePortrait": "1", "versus.saison1": "1", "versus.chauffe1": "1", "versus.baVu.2027": "202712", "versus.lutinVu": "1", "versus.ecurieTeaser": "1", "versus.chauffeFete": "202612", "versus.confettis": "x", "versus.titresVu": "2027-202702" }, st)).forEach(([k, v]) => { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }); }, o.stock || {});
  // le suivi des fenêtres : chaque fenêtre visible, dans l'ordre d'apparition, et le maximum ouvertes en même temps
  await ctx.addInitScript(() => { window.FEN = []; window.FEN_MAX = 0;
    const nom = x => x.classList.contains("f1-bil") ? "bilan" : x.querySelector(".pg-aff") ? (x.querySelector(".f1-gj") ? "affichette+grandjeu" : "affichette") : x.classList.contains("mj-rev") ? "grandjeu" : x.classList.contains("mj-cer") ? "ceremonie-mj" :
      x.classList.contains("tv-rev") ? "tresor" : x.classList.contains("vn-ov") ? "vote-noel" : x.querySelector('[data-nvs-carte="circuits"]') ? "saison" : x.classList.contains("fc-voile") ? "chauffe" : x.classList.contains("revel") && x.querySelector(".rv-l") ? "cartes" : "autre:" + x.className;
    const scan = () => { const f = [...document.querySelectorAll(".revel, .tuto, .regles, .fc-voile, .vn-ov, .gp-plein, .ba, .av-ov")].filter(x => x.getClientRects().length);
      window.FEN_MAX = Math.max(window.FEN_MAX, f.length);
      f.forEach(x => { if (!x.dataset.suivi) { x.dataset.suivi = "1"; window.FEN.push(nom(x)); } }); };
    document.addEventListener("DOMContentLoaded", () => { scan(); new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "hidden"] }); }); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(o.attente || 7500);
  return { ctx, p, err };
}
const fen = p => p.evaluate(() => ({ l: window.FEN.slice(), max: window.FEN_MAX, ouvertes: [...document.querySelectorAll(".revel, .tuto, .regles, .fc-voile, .vn-ov")].filter(x => x.getClientRects().length).length }));
const deborde = p => p.evaluate(() => [...document.querySelectorAll(".f1-bil *, .pg-aff, .pg-aff *")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className || x.tagName).slice(0, 5));
const fermer = async (p, sel) => { await p.click(sel); await p.waitForTimeout(2200); };

(async () => {
  const b = await chromium.launch();
  const MARS = (o) => Object.assign({ quand: "2027-03-01T09:00:00", jusqua: 202702, stock: Object.assign({}, REGLES, { "versus.gpVu.2027": "202702" }),
    mj: MJ_ETAT(202703, ETAT(), [FINI(202702, ["Kévin"], true)]), tresors: [TRESOR_JAN, TRESOR_FEV], jeux: JEUX_MARS }, o);

  /* ---------- A. 1/3/2027 ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await ouvrir(b, MARS({ sombre }));
    const a = await fen(p);
    const t = await p.evaluate(() => { const o = document.querySelector(".f1-bil"); return o ? { txt: o.innerText, blocs: [...o.querySelectorAll("[data-f1-b]")].map(x => x.dataset.f1B), voir: o.querySelectorAll("[data-f1-voir]").length } : null; });
    ok(a.l.length === 1 && a.l[0] === "bilan" && a.ouvertes === 1, "1/3 : d'abord le bilan des jeux, seul" + tag, a);
    ok(t && t.blocs.join() === "grand,petit0,fouille,enquete" && t.voir === 4, "le bilan : grand jeu, petit jeu, fouille, enquête, chacun avec « Voir »" + tag, t && t.blocs);
    ok(t && /Février 2027/i.test(t.txt) && /Objectif commun réussi/.test(t.txt) && /Trophée d'essai/.test(t.txt) && /Les sortilèges/.test(t.txt) && !/Flair/.test(t.txt)
      && /L'enquête de la carte/i.test(t.txt) && /2e/.test(t.txt) && /21 pts · \+16 en février/.test(t.txt) && /toi : 1er · \+5 pts/.test(t.txt) && /toi : 2e · \+3 pts/.test(t.txt), "contenu : trophée, sortilèges, plus de Flair, ma place (2e, 21 pts, +16 en février), mes points par jeu" + tag, t && t.txt);
    ok(t && !/€/.test(t.txt), "jamais un montant (€) dans le bilan" + tag);
    ok(!(await deborde(p)).length, "rien ne déborde à 390 px (bilan)" + tag, await deborde(p));
    await p.screenshot({ path: CAP + "/1-bilan-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) {
      // « Voir » du grand jeu : l'ancienne cérémonie à la place du bilan, puis retour au bilan
      await p.click('[data-f1-voir="grand"]'); await p.waitForTimeout(800);
      const v = await p.evaluate(() => ({ cer: !!document.querySelector(".mj-cer"), bilanVisible: !!document.querySelector(".f1-bil").getClientRects().length }));
      await p.screenshot({ path: CAP + "/1b-voir-ceremonie.png" });
      await p.click(".mj-cer [data-mj-ok]"); await p.waitForTimeout(800);
      const v2 = await p.evaluate(() => !!document.querySelector(".f1-bil").getClientRects().length && !document.querySelector(".mj-cer"));
      ok(v.cer && !v.bilanVisible && v2, "« Voir » (grand jeu) : la cérémonie détaillée remplace le bilan, puis le bilan revient", [v, v2]);
      await p.click('[data-f1-voir="fouille"]'); await p.waitForTimeout(800);
      const w = await p.evaluate(() => (document.querySelector(".tv-rev") || {}).innerText || "");
      await p.click(".tv-rev [data-cb-ok]"); await p.waitForTimeout(800);
      ok(/Éclat doré de février/i.test(w) && /Clément/i.test(w), "« Voir » (fouille) : l'annonce du vainqueur de février", w.slice(0, 120));
      await p.click('[data-f1-voir="petit0"]'); await p.waitForTimeout(300);
      const d = await p.evaluate(() => { const x = document.querySelector('[data-f1-b="petit0"] .f1-det'); return x && !x.hidden ? x.innerText : ""; });
      ok(/Clément[\s\S]*\+5 pts[\s\S]*Kévin[\s\S]*\+3 pts/.test(d) && !(await deborde(p)).length, "« Voir » (petit jeu) : le détail des points s'ouvre dans le bloc", d);
    }
    await fermer(p, ".f1-bil [data-f1-ok]");
    const sansVoir = f => Object.assign(f, { l: f.l.filter(x => !["ceremonie-mj", "tresor"].includes(x)) });   // en clair, « Voir » a ouvert les cérémonies détaillées (vérifié plus haut)
    const f = sansVoir(await fen(p));
    const aff = await p.evaluate(() => { const o = document.querySelector(".pg-aff"); return o ? o.innerText : ""; });
    ok(f.l.join(">") === "bilan>affichette+grandjeu" && f.max === 1, "puis l'affichette de mars avec le grand jeu qui s'ouvre, jamais deux fenêtres ensemble" + tag, f);
    ok(/Ce mois-ci · mars 2027/i.test(aff) && /Le grand jeu s'ouvre/i.test(aff) && /Jeu d'essai/i.test(aff), "l'affichette : le thème du mois et le grand jeu" + tag, aff);
    ok(!(await deborde(p)).length, "rien ne déborde à 390 px (affichette)" + tag, await deborde(p));
    await p.screenshot({ path: CAP + "/2-affichette-" + (sombre ? "sombre" : "clair") + ".png" });
    await fermer(p, '[data-pg="ok"]'); await p.waitForTimeout(3000);
    const g = sansVoir(await fen(p));
    const cles = await p.evaluate(() => ["versus.bilanJeux.202702", "versus.mjFin.202702", "versus.tresorVainqueur.djeddah", "versus.piegeMois.202703", "versus.mjRev.202703"].map(k => !!localStorage.getItem(k)));
    ok(g.l.join(">") === "bilan>affichette+grandjeu" && g.max === 1 && cles.every(Boolean), "ensuite plus rien (ni cérémonie séparée, ni grand jeu en double, ni cartes révélées) ; mémoires posées" + tag, [g, cles]);
    if (!sombre) {
      const p2 = await ctx.newPage(); p2.on("pageerror", e => err.push(e.message));
      await p2.goto("http://localhost:" + PORT + "/index.html"); await p2.waitForTimeout(8000);
      const h = await fen(p2); ok(h.l.length === 0, "2e lancement le même jour : aucune fenêtre", h);
    }
    ok(!err.length, "0 erreur JS" + tag, err);
    await ctx.close();
  }
  /* ---------- la suite bilan → affichette, en une image ---------- */
  { const { ctx, p } = await ouvrir(b, MARS({ sombre: true }));
    await p.setViewportSize({ width: 390, height: 844 });
    const s1 = await p.screenshot(); await fermer(p, ".f1-bil [data-f1-ok]"); const s2 = await p.screenshot();
    const q = await ctx.newPage(); await q.setViewportSize({ width: 820, height: 900 });
    await q.setContent('<body style="margin:0;background:#222;display:flex;gap:20px;padding:20px;align-items:center;font:700 40px sans-serif;color:#fff"><img style="width:370px" src="data:image/png;base64,' + s1.toString("base64") + '"><span>→</span><img style="width:370px" src="data:image/png;base64,' + s2.toString("base64") + '"></body>');
    await q.screenshot({ path: CAP + "/3-suite-bilan-affichette.png", fullPage: true }); await ctx.close(); }

  /* ---------- B. résultats de février prêts, course pas encore vue ; C. course déjà vue la veille ---------- */
  for (const [nom, vu] of [["B. manche close, course pas vue", null], ["C. course déjà vue la veille", "202702"]]) {
    const { ctx, p, err } = await ouvrir(b, MARS({ stock: Object.assign({}, REGLES, { "versus.gpVu.2027": vu }) }));
    await fermer(p, ".f1-bil [data-f1-ok]"); await fermer(p, '[data-pg="ok"]'); await p.waitForTimeout(6000);
    const f = await fen(p);
    const riv = await p.evaluate(() => { try { return { rideau: !!rideauVerdict(verdictMois(0)), gpVu: localStorage.getItem("versus.gpVu.2027") }; } catch (e) { return String(e); } });
    ok(f.l.join(">") === "bilan>affichette+grandjeu" && f.max === 1 && !err.length && riv.rideau === !vu, nom + " : seulement bilan → affichette, aucune fenêtre résultats ni course qui surgit" + (vu ? "" : " (le résultat reste derrière le rideau du Podium)"), [f, riv, err]);
    await ctx.close();
  }

  /* ---------- D. 1/1/2027 ---------- */
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-01T10:00:00", jusqua: 202612, stock: { "versus.vue": "trophees", "versus.podMode": "jeux", "versus.jxOnglet": "jouer", "versus.gpVu.2026": "202612" },
      mj: MJ_ETAT(202701, ETAT()), tresors: [TRESOR_NOEL], jeux: { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270101, classement: [], mois: [MOIS_JX(202701, { fige: false })], jours: {} },
      vn: { ok: true, visible: true, ouvert: false, participants: 5, joueurs: 5, complet: true, monVote: null, res: RES_VN }, attente: 9000 });
    const ordre = [];
    for (let i = 0; i < 8; i++) {
      const f = await fen(p); const cur = f.l[f.l.length - 1];
      if (!cur || ordre.includes(cur)) break; ordre.push(cur);
      if (i === 0) await p.screenshot({ path: CAP + "/4-1janvier-premiere.png" });
      const sel = { tresor: ".tv-rev [data-cb-ok]", "vote-noel": ".vn-ov [data-vn-x], .vn-ov .rg-x, .vn-ov [aria-label=Fermer]", "affichette+grandjeu": '[data-pg="ok"]', affichette: '[data-pg="ok"]', grandjeu: ".mj-rev [data-mj-ok]" }[cur];
      if (!sel) break;
      await p.evaluate(s => { const x = document.querySelector(s); if (x) x.click(); else { const o = document.querySelector(".vn-ov"); if (o) o._fermer ? o._fermer() : o.remove(); } }, sel);
      await p.waitForTimeout(3500);
    }
    const f = await fen(p);
    const iT = ordre.indexOf("tresor"), iV = ordre.indexOf("vote-noel"), iS = ordre.indexOf("affichette+grandjeu");
    ok(iT >= 0 && iS > iT && (iV < 0 || (iV < iS)) && f.max === 1 && !ordre.some(x => /^(cartes|bilan|saison|grandjeu)$/.test(x)) && ordre.filter(x => /affichette/.test(x)).length === 1, "1/1/2027 : Noël (trésor" + (iV >= 0 ? ", vote" : "") + ") puis l'affichette de janvier avec le grand jeu, une fenêtre à la fois, sans diaporama ni grand jeu en double", [ordre, f]);
    // v22.85 : aucune fenêtre du vote de Noël le 1/1 ; les résultats attendent dans le bandeau (🎮 Jouer) et dans 📊 Stats
    const vn = await p.evaluate(() => { const b = document.querySelector("#v-trophees .vn-zone [data-vn-res]"), g = vnNom("luge");
      return { g, memoire: localStorage.getItem("versus.vnRes2026"), bandeau: b && b.getClientRects().length ? b.innerText : "" }; });
    ok(iV < 0 && !vn.memoire, "1/1/2027 : pas de fenêtre des résultats du vote de Noël dans la file (v22.85)", [ordre, vn.memoire]);
    ok(/les résultats/i.test(vn.bandeau) && vn.bandeau.includes(vn.g) && /🥇/.test(vn.bandeau), "1/1/2027 : les résultats du vote de Noël dans le bandeau de 🎮 Jouer (🥇 " + vn.g + ")", vn);
    await p.evaluate(() => document.querySelector("#v-trophees .vn-zone [data-vn-res]").click()); await p.waitForTimeout(1500);
    const ouv = await p.evaluate(() => { const o = document.querySelector(".vn-ov"); return o && o.getClientRects().length ? o.innerText : ""; });
    ok(ouv.includes(vn.g) && /🥇/.test(ouv), "1/1/2027 : un toucher sur le bandeau ouvre le podium du vote de Noël", ouv.slice(0, 200));
    await p.evaluate(() => document.querySelectorAll(".vn-ov").forEach(o => o._fermer ? o._fermer() : o.remove())); await p.waitForTimeout(800);
    const bs = await p.$('[data-jxo="classement"]'); if (bs) { await bs.click(); await p.waitForTimeout(2500); }   // 15/12/2026 : 📊 Stats fondu dans 🏆 Classement
    const st = await p.evaluate(() => { const e = document.getElementById("vn-stats"); return e && e.getClientRects().length ? e.innerText : ""; });
    ok(!!bs && st.includes(vn.g) && /🥇/.test(st) && /5 pilotes ont voté/.test(st), "1/1/2027 : les résultats du vote de Noël en haut de 🎮 Jeux › 🏆 Classement (podium + 5 pilotes)", [!!bs, st.slice(0, 200)]);
    await p.screenshot({ path: CAP + "/5-1janvier-stats-vote.png" });
    ok(!err.length, "1/1/2027 : 0 erreur JS", err);
    await ctx.close(); }

  /* ---------- E. 10/3/2027, jour normal ---------- */
  { const { ctx, p, err } = await ouvrir(b, MARS({ quand: "2027-03-10T09:00:00", stock: Object.assign({}, REGLES, { "versus.gpVu.2027": "202702", "versus.bilanJeux.202702": "1", "versus.mjFin.202702": "1", "versus.tresorVainqueur.djeddah": "1", "versus.piegeMois.202703": "1", "versus.mjRev.202703": "1" }) }));
    const f = await fen(p), s = await p.evaluate(() => ({ occ: f1Occupe(), attente: FILE1.apres.length }));
    ok(f.l.length === 0 && !s.occ && !s.attente && !err.length, "10/3 (tout déjà vu) : aucune fenêtre, la file ne retient rien, 0 erreur JS", [f, s, err]);
    await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.log("NON le test s'est arrêté avant la fin (serveur local lancé ? PORT=" + PORT + ") : " + (e && e.message || e)); process.exit(2); });
