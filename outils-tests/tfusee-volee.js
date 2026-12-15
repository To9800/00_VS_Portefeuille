/* Test (15/12/2026) · 🚀 « Fusée volée ! » dans la file du 1er (Théo, 12/12/2026 ; js/3-podium.js : volsFusee ; js/26-file-du-1er.js)
   ⚔️ Depuis le 15/12/2026 (Théo) : la Fusée volée s'annonce DANS l'annonce commune « Les titres ont bougé ! » (titresAVoir, ouvrirTitres ; test complet : tannonce-titres.js).
   Quand le record de la Fusée (le meilleur mois de l'année, en %) change de main, le 1er du mois suivant : qui la prend, à qui, avec quel %. Jamais un montant.
   A. 1/3/2027, Kévin a pris la Fusée à Devlin en février : la fenêtre « Fusée volée ! » s'ouvre (« Tu prends la Fusée à Devlin ! », 3,1 % en février 2027,
      l'ancien 2,0 % en janvier), aucun « € », dans l'écran à 390 px (clair et sombre) ; au 2e lancement, plus rien.
   B. le même vol vu par Théo : « Kévin prend la Fusée à Devlin » ; vu par Devlin : « Kévin te prend la Fusée ! ».
   C. pas de vol (le détenteur bat son propre record, ou égalité : le détenteur la garde) : rien.
   D. un vol plus ancien que le dernier mois joué (janvier, puis rien en février) : rien le 1/3.
   F. le rideau : tant que la course du mois n'est pas regardée, rien n'est annoncé (le résultat ne se dévoile pas) ; ensuite, à l'ouverture suivante.
   E. 15/12/2026 (même avec des mois 2027 dans les données) : rien, jamais (fuseeVolAVoir = null) ; et l'aperçu admin (Réglages › Aperçus) montre l'exemple, sans rien noter.
   Fausses données uniquement (https://script.google.com/** intercepté, % inventés). Lancer depuis la racine :
     python3 -m http.server 8771 &  puis  PORT=8771 CAPTURES=dossier node outils-tests/tfusee-volee.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "fusee-volee"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
/** les % de chaque pilote, mois par mois (r en fraction) : { Théo: [janv, févr, …], … } */
function donneesR(session, R) {
  const D = donnees(session, 202612);
  D.personnes = D.personnes.map(p => { let v = 1010; const rows = [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004)];
    (R[p.nom] || []).forEach((r, i) => { const k = 202701 + i; v = Math.round(v * (1 + r) + 50); rows.push(ligne(k, v, r)); }); return Object.assign({}, p, { rows }); });
  const n = Math.max(...Object.values(R).map(x => x.length)); D.marche.mois = [[202611, 0.01], [202612, 0.005]].concat(Array.from({ length: n }, (_, i) => [202701 + i, 0.004]));
  return D;
}
const VOL = { Théo: [0.010, 0.012], Kévin: [0.005, 0.031], Clément: [0.015, 0.020], Devlin: [0.020, -0.010], Nicolas: [-0.004, 0.003] };   // Devlin la tient en janvier (2,0 %), Kévin la prend en février (3,1 %)
const GARDE = { Théo: [0.010, 0.012], Kévin: [0.005, 0.020], Clément: [0.015, 0.011], Devlin: [0.020, 0.025], Nicolas: [-0.004, 0.003] };   // Devlin bat son propre record ; Kévin l'égale à peine (2,0 % = l'ancien) : rien
const ANCIEN = { Théo: [0.010, 0.012], Kévin: [0.030, 0.001], Clément: [0.015, 0.011], Devlin: [0.020, 0.005], Nicolas: [-0.004, 0.003] };   // pas de vol en février (le seul « vol » possible serait janvier, 1er mois : personne à qui voler)
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await ctx.clock.setFixedTime(new Date(o.quand));
  await ctx.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = c.action === "mj" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, trouves: [], total: 0, tresors: [] } : c.action === "jeux" ? { ok: false }
      : c.action === "voteNoel" ? { ok: true, visible: false } : ["tickets", "semaine", "enquete", "avent", "ver", "mouchard", "memoire", "bug"].includes(c.action) ? { ok: true, ouvert: false }
      : c.action === "demarrage" ? { ok: false, erreur: "inconnue", message: "Action inconnue" } : donneesR({ role: o.admin ? "admin" : "perso", nom: o.nom }, o.R);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await ctx.addInitScript(([st, admin]) => { if (sessionStorage.getItem("fvinit")) return; sessionStorage.setItem("fvinit", "1");
    Object.entries(Object.assign({ "versus.cle": "x", "versus.q3dAffichette": "1", "versus.tuto1": "1", "versus.exclVus": "[]", "versus.bullePortrait": "1", "versus.saison1": "1", "versus.chauffe1": "1", "versus.baVu.2027": "202712", "versus.gpVu.2027": "202712",
      "versus.lutinVu": "1", "versus.ecurieTeaser": "1", "versus.chauffeFete": "202612", "versus.confettis": "x", "versus.portraitOu": "1" }, st)).forEach(([k, v]) => localStorage.setItem(k, v));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.bilanJeux." + m, "1"); }
    if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [o.stock || {}, !!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(o.attente || 6000);
  return { ctx, p, err };
}
/** ferme les fenêtres de la file une à une jusqu'à la Fusée (ou plus rien) ; renvoie ce que dit la fenêtre de la Fusée, ou null */
async function jusquFusee(p) {
  for (let i = 0; i < 8; i++) {
    const f = await p.evaluate(() => { const e = [...document.querySelectorAll(".titres-an, .titres-bd")].find(x => x.getClientRects().length); if (!e) return null; const r = (e.querySelector(".rv-c") || e).getBoundingClientRect();
      return { txt: e.textContent.replace(/\s+/g, " "), dans: r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1, deb: [...e.querySelectorAll("*")].filter(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== "hidden" && x.clientWidth > 0).length }; });
    if (f) return f;
    const ferme = await p.evaluate(() => { const v = [...document.querySelectorAll(".revel, .tuto, .regles, .fc-voile, .vn-ov, .ba")].filter(x => x.getClientRects().length).pop(); if (!v) return false;
      const b = v.querySelector('[data-pg="ok"], [data-f1-ok], [data-ok], .rv-c button:last-of-type, button'); if (b) b.click(); else v.remove(); return true; });
    if (!ferme) { await p.waitForTimeout(1500); if (i > 2) return null; } else await p.waitForTimeout(1200);
  }
  return null;
}

(async () => {
  const b = await chromium.launch();
  // A. Kévin, 1/3/2027 : la fenêtre, puis plus rien au 2e lancement
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom: "Kévin", R: VOL, sombre });
    const f = await jusquFusee(p);
    ok(f && /Les titres ont bougé !/.test(f.txt) && /Tu prends la Fusée à Devlin !/.test(f.txt) && /3,1 ?% en février/.test(f.txt) && /février 2027/.test(f.txt) && /avant : \+2,0 ?%/.test(f.txt),
      "A" + (sombre ? " (sombre)" : "") + ". 1/3/2027, Kévin : « Les titres ont bougé ! · Tu prends la Fusée à Devlin ! · 3,1 % en février · avant : 2,0 % »", f);
    ok(f && !/€|\d\s?\d{3}\b/.test(f.txt.replace(/\b20\d\d\b/g, "")), "A" + (sombre ? " (sombre)" : "") + ". jamais un montant : seulement des % (aucun « € », aucun nombre à 4 chiffres hors l'année)", f && f.txt);
    ok(f && f.dans && !f.deb, "A" + (sombre ? " (sombre)" : "") + ". la fenêtre tient dans l'écran à 390 px, rien ne déborde", f);
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/fusee-volee" + (sombre ? "-sombre" : "") + ".png" });
    if (!sombre) {
      await p.click('.titres-an [data-tit="ok"]'); await p.waitForTimeout(800);
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(6000);
      const f2 = await jusquFusee(p), v = await p.evaluate(() => ({ a: titresAVoir(), vu: localStorage.getItem("versus.titresVu") }));
      ok(!f2 && v.a === null && v.vu === "2027-202702", "A. au 2e lancement du même jour : plus de fenêtre (vu une fois, noté « 2027-202702 »)", { f2, v });
    }
    ok(!err.length, "A" + (sombre ? " (sombre)" : "") + ". 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  // B. le même vol, vu par un autre pilote, puis par celui qui se la fait prendre
  for (const [nom, att] of [["Théo", /Kévin prend la Fusée à Devlin/], ["Devlin", /Kévin te prend la Fusée !/]]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom, R: VOL }), f = await jusquFusee(p);
    ok(f && att.test(f.txt) && /3,1 ?%/.test(f.txt) && !/€/.test(f.txt), "B. vu par " + nom + " : « " + att.source.replace(/\\/g, "") + " », 3,1 %, aucun « € »", f && f.txt);
    if (nom === "Devlin") await p.screenshot({ path: OUT + "/fusee-volee-devlin.png" });
    ok(!err.length, "B. " + nom + " : 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  // F. 🏁 le rideau : la course de février pas encore regardée → rien (le résultat ne se dévoile pas) ; une fois regardée → l'annonce à l'ouverture suivante
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom: "Kévin", R: VOL, stock: { "versus.gpVu.2027": "202701" } }), f = await jusquFusee(p);
    const v = await p.evaluate(() => ({ rideau: moisSousRideau(), a: titresAVoir(), vu: localStorage.getItem("versus.titresVu") }));
    ok(!f && v.rideau === 202702 && v.a === null && v.vu === null, "F. 1/3/2027, la course de février pas encore regardée (rideau) : aucune annonce, rien de noté", { f, v });
    await p.evaluate(() => localStorage.setItem("versus.gpVu.2027", "202702")); await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(6000);
    const f2 = await jusquFusee(p);
    ok(f2 && /Tu prends la Fusée à Devlin !/.test(f2.txt), "F. la course regardée : l'annonce arrive à l'ouverture suivante", f2 && f2.txt);
    ok(!err.length, "F. 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C et D : pas de vol au dernier mois joué → rien
  for (const [lib, R] of [["C. le détenteur bat son propre record, l'autre l'égale (à égalité, il la garde)", GARDE], ["D. pas de vol en février (record de janvier, 1er mois, gardé)", ANCIEN]]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-03-01T09:00:00", nom: "Kévin", R }), f = await jusquFusee(p), v = await p.evaluate(() => ({ a: titresAVoir(), vols: volsFusee(2027).length }));
    ok((!f || !/prend la Fusée|prends la Fusée/.test(f.txt)) && (!v.a || !v.a.l.find(x => x.id === "fusee").bouge) && v.vols === 0, lib + " : la Fusée n'est annoncée volée nulle part", { f, v });
    ok(!err.length, lib.slice(0, 2) + " 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  // E. 15/12/2026 : rien, même avec un vol dans les données ; l'aperçu admin
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-15T10:00:00", nom: "Théo", R: VOL, admin: true });
    const f = await jusquFusee(p), v = await p.evaluate(() => ({ a: titresAVoir(), mot: /prend la Fusée|titres ont bougé/.test(document.body.innerText) }));
    ok(!f && v.a === null && !v.mot, "E. 15/12/2026 (un vol de février 2027 dans les données) : aucune annonce, aucun « prend la Fusée » nulle part", { f, v });
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .av-ov, .fc-voile").forEach(x => x.remove()));
    const ap = await p.evaluate(() => { apercuTitres(1); const e = document.querySelector(".titres-an"); return e ? { txt: e.textContent.replace(/\s+/g, " "), vu: localStorage.getItem("versus.titresVu") } : null; });
    ok(ap && /Aperçu admin/.test(ap.txt) && /Tu prends la Fusée/.test(ap.txt) && /6,2 ?%/.test(ap.txt) && !/€/.test(ap.txt) && ap.vu === null, "E. aperçu admin : l'exemple inventé (Fusée à 6,2 % en mars), marqué « Aperçu admin », rien de noté, aucun « € »", ap);
    await p.screenshot({ path: OUT + "/fusee-volee-apercu-admin.png" });
    const tuile = await p.evaluate(() => typeof apercuTitres === "function" && typeof apercuFuseeVolee === "undefined");
    ok(tuile, "E. l'aperçu existe côté admin (apercuTitres ; l'ancienne fenêtre seule n'existe plus)");
    ok(!err.length, "E. 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
