/* Test (15/12/2026) · ⚔️ « Les titres ont bougé ! » dans la file du 1er (Théo, 15/12/2026 ; remplace « Fusée volée ! » du 12/12)
   js/3-podium.js : etatTitres (historique MEMO_TITRES.h), changementsTitres, titresAVoir, ouvrirTitres, apercuTitres ; js/26-file-du-1er.js (rang 32).
   A. 1/3/2027, seule la 🚀 Fusée change de main (Kévin la prend à Devlin) : une fenêtre, le vol en avant, « 🚩 Devlin garde son titre », « 🔥 Devlin garde son titre » ;
      chaque ligne tient sur UNE ligne à 390 px (clair et sombre), aucun montant ; au 2e lancement, plus rien (versus.titresVu = « 2027-202702 »).
   B. 1/3/2027, les 3 titres changent de main (Devlin finit dernier en février) : 3 lignes mises en avant, vu par Théo puis par Devlin (« … te prend … »).
   C. 1/3/2027, aucun titre ne bouge : PAS de fenêtre, une petite bannière « Personne n'a perdu son titre ce mois-ci » (une ligne, « Devlin garde ses 3 titres »),
      fermée d'un toucher ; elle ne bloque pas la file.
   D. 1/2/2027 (1er mois de la saison) : « Les premiers titres ! » (personne à qui les prendre).
   F. le rideau : course de février pas encore regardée → rien, rien de noté ; la course regardée → l'annonce à l'ouverture suivante.
   E. 15/12/2026 (même avec des mois 2027 dans les données) : rien, jamais ; l'aperçu admin (1 vol → 3 vols → bannière) ne note rien.
   Fausses données uniquement (https://script.google.com/** intercepté, % inventés). Lancer depuis la racine :
     python3 -m http.server 8771 &  puis  PORT=8771 CAPTURES=dossier node outils-tests/tannonce-titres.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "annonce-titres"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function donneesR(session, R) {
  const D = donnees(session, 202612);
  D.personnes = D.personnes.map(p => { let v = 1010; const rows = [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004)];
    (R[p.nom] || []).forEach((r, i) => { const k = 202701 + i; v = Math.round(v * (1 + r) + 50); rows.push(ligne(k, v, r)); }); return Object.assign({}, p, { rows }); });
  const n = Math.max(...Object.values(R).map(x => x.length)); D.marche.mois = [[202611, 0.01], [202612, 0.005]].concat(Array.from({ length: n }, (_, i) => [202701 + i, 0.004]));
  return D;
}
const UN = { Théo: [0.010, 0.012], Kévin: [0.005, 0.031], Clément: [0.015, 0.020], Devlin: [0.020, 0.025], Nicolas: [-0.004, 0.003] };     // Devlin garde Drapeau et Flamme, Kévin prend la Fusée (3,1 %)
const TROIS = { Théo: [0.010, 0.012], Kévin: [-0.010, 0.031], Clément: [0.019, 0.028], Devlin: [0.020, -0.010], Nicolas: [-0.004, 0.003] };   // Devlin dernier en février : il perd les 3 (Drapeau et Flamme à Clément, Fusée à Kévin)
const AUCUN = { Théo: [0.010, 0.012], Kévin: [0.005, 0.020], Clément: [0.015, 0.011], Devlin: [0.020, 0.025], Nicolas: [-0.004, 0.003] };   // Devlin 1er deux fois : il garde tout
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" }), p = await ctx.newPage(), err = [], euros = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await ctx.clock.setFixedTime(new Date(o.quand));
  await ctx.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = c.action === "mj" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, trouves: [], total: 0, tresors: [] } : c.action === "jeux" ? { ok: false }
      : c.action === "voteNoel" ? { ok: true, visible: false } : ["tickets", "semaine", "enquete", "avent", "ver", "mouchard", "memoire", "bug"].includes(c.action) ? { ok: true, ouvert: false }
      : c.action === "demarrage" ? { ok: false, erreur: "inconnue", message: "Action inconnue" } : donneesR({ role: o.admin ? "admin" : "perso", nom: o.nom }, o.R);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await ctx.addInitScript(([st, admin]) => { if (sessionStorage.getItem("tinit")) return; sessionStorage.setItem("tinit", "1");
    Object.entries(Object.assign({ "versus.cle": "x", "versus.q3dAffichette": "1", "versus.tuto1": "1", "versus.exclVus": "[]", "versus.bullePortrait": "1", "versus.saison1": "1", "versus.chauffe1": "1", "versus.baVu.2027": "202712", "versus.gpVu.2027": "202712",
      "versus.lutinVu": "1", "versus.ecurieTeaser": "1", "versus.chauffeFete": "202612", "versus.confettis": "x", "versus.portraitOu": "1" }, st)).forEach(([k, v]) => localStorage.setItem(k, v));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.bilanJeux." + m, "1"); }
    if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [o.stock || {}, !!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(o.attente || 6000);
  return { ctx, p, err };
}
/** ce que montre l'annonce (fenêtre ou bannière) : texte, tient dans l'écran, lignes coupées (ellipsis ou plus d'une ligne) */
const LIRE = () => { const e = [...document.querySelectorAll(".titres-an, .titres-bd")].find(x => x.getClientRects().length); if (!e) return null;
  const c = e.classList.contains("titres-bd") ? e : e.querySelector(".rv-c"), r = c.getBoundingClientRect();
  const lignes = [...e.querySelectorAll(".tt-qui, .tt-t small, .tt-garde, .tb-t b, .tb-t small, .ea-l b, .tuto-k, .lt-txt")];
  const coupees = lignes.filter(x => x.scrollWidth > x.clientWidth + 1 || x.getClientRects().length > 1 || x.getBoundingClientRect().height > parseFloat(getComputedStyle(x).lineHeight || 0) * 1.6 + 2).map(x => x.textContent);
  return { banniere: e.classList.contains("titres-bd"), txt: e.textContent.replace(/\s+/g, " ").trim(), vols: e.querySelectorAll(".tt-vol").length, gardes: e.querySelectorAll(".tt-garde").length, coupees,
    dans: r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 }; };
/** ferme les fenêtres de la file une à une jusqu'à l'annonce des titres (ou plus rien) */
async function jusquTitres(p) {
  for (let i = 0; i < 8; i++) {
    const f = await p.evaluate(LIRE); if (f) return f;
    const ferme = await p.evaluate(() => { const v = [...document.querySelectorAll(".revel, .tuto, .regles, .fc-voile, .vn-ov, .ba")].filter(x => x.getClientRects().length).pop(); if (!v) return false;
      const b = v.querySelector('[data-pg="ok"], [data-f1-ok], [data-ok], .rv-c button:last-of-type, button'); if (b) b.click(); else v.remove(); return true; });
    if (!ferme) { await p.waitForTimeout(1500); if (i > 2) return null; } else await p.waitForTimeout(1200);
  }
  return null;
}
const sansMontant = t => !/€|\d\s?\d{3}\b/.test(String(t).replace(/\b20\d\d\b/g, ""));
const recharger = async p => { await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(6000); };

(async () => {
  const b = await chromium.launch();
  // A. 1 titre volé (la Fusée), vu par Théo : clair et sombre ; puis plus rien au 2e lancement
  for (const sombre of [false, true]) {
    const s = sombre ? " (sombre)" : "", { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom: "Théo", R: UN, sombre });
    const f = await jusquTitres(p);
    ok(f && !f.banniere && /Les titres ont bougé !/.test(f.txt) && f.vols === 1 && f.gardes === 2 && /Kévin prend la Fusée à Devlin/.test(f.txt) && /\+3,1 ?% en février · avant : \+2,0 ?%/.test(f.txt)
      && /🚩 Devlin garde son titre/.test(f.txt) && /🔥 Devlin garde son titre/.test(f.txt), "A" + s + ". 1 vol : fenêtre, « Kévin prend la Fusée à Devlin » en avant (3,1 % en février · avant : 2,0 %), 🚩 et 🔥 « Devlin garde son titre »", f);
    ok(f && sansMontant(f.txt), "A" + s + ". jamais un montant (aucun « € », aucun nombre à 4 chiffres hors l'année)", f && f.txt);
    ok(f && f.dans && !f.coupees.length, "A" + s + ". tout tient dans l'écran à 390 px, chaque phrase sur une seule ligne, rien de coupé", f);
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/titres-1-vol" + (sombre ? "-sombre" : "-clair") + ".png" });
    if (!sombre) {
      await p.click('.titres-an [data-tit="ok"]'); await p.waitForTimeout(800); await recharger(p);
      const f2 = await jusquTitres(p), v = await p.evaluate(() => ({ a: titresAVoir(), vu: localStorage.getItem("versus.titresVu"), sync: typeof memType === "function" ? memType("versus.titresVu") : "?" }));
      ok(!f2 && v.a === null && v.vu === "2027-202702", "A. 2e lancement du même jour : plus rien (vu une fois, noté « 2027-202702 »)", { f2, v });
      ok(v.sync === "v", "A. « vu » partagé entre les appareils par la mémoire 🧠 (versus.titresVu voyage)", v);
    }
    ok(!err.length, "A" + s + ". 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  // B. 3 titres volés : vu par Théo (clair, sombre), puis par Devlin, qui perd tout
  for (const [nom, sombre] of [["Théo", false], ["Théo", true], ["Devlin", false], ["Kévin", false]]) {
    const s = " (" + nom + (sombre ? ", sombre" : "") + ")", { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom, R: TROIS, sombre }), f = await jusquTitres(p);
    const ch = await p.evaluate(() => changementsTitres(2027, 202702));
    const att = nom === "Devlin" ? [/Clément te prend le Drapeau !/, /Clément te prend la Flamme !/, /Kévin te prend la Fusée !/, /Je le reprendrai/]
      : nom === "Kévin" ? [/Clément prend le Drapeau à Devlin/, /Tu prends la Fusée à Devlin !/, /Génial/] : [/Clément prend le Drapeau à Devlin/, /Clément prend la Flamme à Devlin/, /Kévin prend la Fusée à Devlin/, /Bravo/];
    ok(ch && ch.bouge === 3 && f && !f.banniere && f.vols === 3 && f.gardes === 0 && att.every(x => x.test(f.txt)), "B" + s + ". 3 vols : 3 lignes en avant, " + att.map(x => "« " + x.source + " »").join(", "), { f, ch: ch && ch.l.map(x => [x.id, x.avant && x.avant.nom, x.apres && x.apres.nom]) });
    ok(f && sansMontant(f.txt) && f.dans && !f.coupees.length, "B" + s + ". aucun montant, tient à 390 px, une ligne par phrase", f);
    if (nom === "Théo") await p.screenshot({ path: OUT + "/titres-3-vols" + (sombre ? "-sombre" : "-clair") + ".png" });
    if (nom === "Devlin") await p.screenshot({ path: OUT + "/titres-3-vols-devlin.png" });
    ok(!err.length, "B" + s + ". 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  // C. aucun titre ne bouge : la bannière, pas de fenêtre ; fermée d'un toucher ; plus rien ensuite
  for (const sombre of [false, true]) {
    const s = sombre ? " (sombre)" : "", { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom: "Théo", R: AUCUN, sombre }), f = await jusquTitres(p);
    const fen = await p.evaluate(() => document.querySelectorAll(".titres-an").length);
    ok(f && f.banniere && !fen && /Personne n'a perdu son titre ce mois-ci/.test(f.txt) && /Devlin garde ses 3 titres/.test(f.txt) && /🚩🔥🚀/.test(f.txt), "C" + s + ". aucun vol : pas de fenêtre, la bannière « Personne n'a perdu son titre ce mois-ci · Devlin garde ses 3 titres »", { f, fen });
    ok(f && sansMontant(f.txt) && f.dans && !f.coupees.length, "C" + s + ". bannière : aucun montant, dans l'écran, chaque phrase sur une ligne", f);
    await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/titres-banniere" + (sombre ? "-sombre" : "-clair") + ".png" });
    if (!sombre) {
      const bloque = await p.evaluate(() => typeof f1Occupe === "function" && !!(FILE1.cur && FILE1.cur.els.some(x => x.classList.contains("titres-bd"))));
      ok(!bloque, "C. la bannière ne bloque pas la file du 1er", bloque);
      await p.click(".titres-bd .tb-t"); await p.waitForTimeout(300);
      const reste = await p.evaluate(() => document.querySelectorAll(".titres-bd").length);
      ok(reste === 0, "C. un toucher sur la bannière la ferme", reste);
      await recharger(p); const f2 = await jusquTitres(p);
      ok(!f2, "C. 2e lancement : plus de bannière", f2);
    }
    ok(!err.length, "C" + s + ". 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  // D. 1/2/2027 : les premiers titres (personne à qui les prendre)
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-01T09:00:00", nom: "Théo", R: { Théo: [0.010], Kévin: [0.005], Clément: [0.015], Devlin: [0.020], Nicolas: [-0.004] } }), f = await jusquTitres(p);
    ok(f && !f.banniere && /Les premiers titres !/.test(f.txt) && f.vols === 3 && /Devlin prend le Drapeau(?! à)/.test(f.txt) && sansMontant(f.txt) && !f.coupees.length, "D. 1/2/2027 : « Les premiers titres ! », 3 titres pris (sans « à … »), aucun montant", f);
    ok(!err.length, "D. 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // F. 🏁 le rideau : la course de février pas encore regardée → rien ; regardée → l'annonce à l'ouverture suivante
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom: "Théo", R: UN, stock: { "versus.gpVu.2027": "202701" } }), f = await jusquTitres(p);
    const v = await p.evaluate(() => ({ rideau: moisSousRideau(), a: titresAVoir(), vu: localStorage.getItem("versus.titresVu") }));
    ok(!f && v.rideau === 202702 && v.a === null && v.vu === null, "F. avant la course (rideau baissé) : aucune annonce, rien de noté", { f, v });
    await p.evaluate(() => localStorage.setItem("versus.gpVu.2027", "202702")); await recharger(p);
    const f2 = await jusquTitres(p);
    ok(f2 && /Kévin prend la Fusée à Devlin/.test(f2.txt), "F. la course regardée : l'annonce arrive à l'ouverture suivante", f2 && f2.txt);
    ok(!err.length, "F. 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // E. 15/12/2026 : rien, même avec des vols de 2027 dans les données ; l'aperçu admin
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-15T10:00:00", nom: "Théo", R: TROIS, admin: true });
    const f = await jusquTitres(p), v = await p.evaluate(() => ({ a: titresAVoir(), mot: /titres ont bougé|Personne n'a perdu son titre/.test(document.body.innerText) }));
    ok(!f && v.a === null && !v.mot, "E. 15/12/2026 (vols de 2027 dans les données) : aucune annonce nulle part", { f, v });
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .av-ov, .fc-voile").forEach(x => x.remove()));
    const ap2 = await p.evaluate(() => { const r = []; for (let i = 0; i < 3; i++) { apercuTitres(i); const e = document.querySelector(".titres-an, .titres-bd"); r.push(e ? { bd: e.classList.contains("titres-bd"), vols: e.querySelectorAll(".tt-vol").length, ap: /Aperçu admin/.test(e.textContent), eur: /€/.test(e.textContent) } : null); }
      return { r, vu: localStorage.getItem("versus.titresVu") }; });
    ok(ap2.r[0] && ap2.r[0].vols === 1 && ap2.r[1] && ap2.r[1].vols === 3 && ap2.r[2] && ap2.r[2].bd && ap2.r.every(x => x.ap && !x.eur) && ap2.vu === null, "E. aperçu admin : 1 vol → 3 vols → bannière, marqué « Aperçu admin », rien de noté, aucun « € »", ap2);
    ok(!err.length, "E. 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
