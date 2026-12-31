/* Test (v23.11) · 🎬 mode cinéma du plein écran de la course (Théo, 12/12) : pendant la course, 3 s sans toucher → rien en haut ni en bas, un petit ⏸ ↻ ✕ (⏸ ↔ ▶ sans quitter le cinéma) ;
   un toucher ramène tout, un glissé non ; ⏸ du coin met en pause ; pour tout le monde depuis v23.12 (CINE_TOUS). Paysage 844×390. Fausses données (serveur intercepté) ; node outils-tests/tplein.js (PORT=…). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ecurie-dec");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
/** écuries INVENTÉES : Kévin a déjà enregistré des objets de 2027 (ils ne doivent pas apparaître en décembre) */
const ECURIES = { "Kévin": { equip: { livree: "ver", casque: "anneau", finition: "feuilledor", trainee: "sabre", numero: 44 } }, "Clément": { equip: { casque: "damier", fond: "damier", pilote: "casque", numero: 3 } } };
const donnees = session => ({ ok: true, version: 91, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ECURIES, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function page(b, o) {
  const ctx = o.ctx || await b.newContext({ viewport: o.vp || { width: 844, height: 390 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "ecurie" ? { ok: true } : c.action === "tickets" ? { ok: true } : donnees(o.session)) }); });
  if (!o.ctx) await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); document.addEventListener("DOMContentLoaded", () => { window.courseLongue = () => false; }); /* la grande course (salle d'attente 2D / 3D) a ses tests : tgrande-course, tcourse-vue */ localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.gpVu.2026", "202612"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  return { ctx, p, err };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  const CAP = process.env.CAPTURES || "/tmp";
  const etat = p => p.evaluate(() => { const o = document.querySelector(".gp-plein"), vis = s => { const e = o && o.querySelector(s); return !!e && getComputedStyle(e).display !== "none" && e.getClientRects().length > 0; };
    const m = o && o.querySelector(".gpp-mini"), r = m && m.getBoundingClientRect();
    return { cine: !!o && o.classList.contains("cine"), bar: vis(".gpp-bar"), st: vis(".gp-st"), suivi: vis(".gp-suivi"), mini: vis(".gpp-mini"), miniR: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null,
      scene: (() => { const s = o && o.querySelector(".gp-scene"); return s ? Math.round(s.getBoundingClientRect().height) : 0; })(), en: !!(GP_INST && GP_INST.api.enCours()), pause: enPauseGP() }; });
  for (const [role, vp, sombre] of [["admin", null, false], ["admin", null, true], ["admin", { width: 390, height: 844 }, false], ["perso", { width: 390, height: 844 }, false]]) {
    const sess = role === "admin" ? { role: "admin", nom: "Théo" } : { role: "perso", nom: "Kévin" };
    const { ctx, p, err } = await page(b, { quand: "2026-12-12T10:00:00", sombre, vp, session: sess });
    const tag = " [" + role + (vp ? " portrait" : " paysage") + (sombre ? " sombre" : "") + "]";
    await p.evaluate(async () => { document.querySelectorAll(".revel,.regles,.tuto,.ba,.ecu-rev").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 2000));
      if (GP_INST && GP_INST.api.enCours()) { const x = document.getElementById("gp-fin"); if (x) x.click(); await new Promise(r => setTimeout(r, 600)); }
      ouvrirPleinGP(saisonCourante()); await new Promise(r => setTimeout(r, 1200)); document.querySelector(".gpp-play").click(); });
    await p.waitForFunction(() => GP_INST && GP_INST.api.enCours() && !document.querySelector(".gpp-pause").hidden, null, { timeout: 30000 }).catch(() => {});
    const e0 = await etat(p);
    ok(e0.en && !e0.cine && e0.bar, "au départ de la course, la barre est là" + tag + " " + JSON.stringify(e0));
    await p.waitForTimeout(3800); const e1 = await etat(p);
    await p.screenshot({ path: CAP + "/cine-" + role + (vp ? "-portrait" : "") + (sombre ? "-sombre" : "") + ".png" });
    {
      ok(e1.en && e1.cine && !e1.bar && !e1.st && !e1.suivi && e1.mini, "après 3 s sans toucher : rien en haut ni en bas, seulement le petit ⏸ ↻ ✕" + tag + " " + JSON.stringify(e1));
      ok(e1.miniR && e1.miniR[2] <= 110 && e1.miniR[3] <= 40, "le petit ⏸ ↻ ✕ est compact (≤ 110×40 px)" + tag + " " + JSON.stringify(e1.miniR));
      ok(e1.scene > e0.scene, "la course prend toute la hauteur (" + e0.scene + " → " + e1.scene + " px)" + tag);
      const vw = vp ? vp.width : 844, vh = vp ? vp.height : 390;
      await p.mouse.move(vw / 2, vh / 2); await p.mouse.down(); await p.mouse.move(vw / 2 + 120, vh / 2 + 20, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
      const e2 = await etat(p); ok(e2.cine, "un glissé (tourner la caméra) ne fait pas revenir les boutons" + tag);
      await p.mouse.click(vw / 2, vh / 2); await p.waitForTimeout(400);
      const e3 = await etat(p); ok(!e3.cine && e3.bar && e3.st, "un toucher fait revenir la barre et la ligne du bas" + tag + " " + JSON.stringify(e3));
      await p.waitForTimeout(3800); const e4 = await etat(p); ok(e4.cine || !e4.en, "et elles repartent 3 s après" + tag);
      if (e4.cine) { await p.click(".gpp-mpause"); await p.waitForTimeout(400); const e5 = await etat(p);
        const lb = await p.evaluate(() => document.querySelector(".gpp-mpause").textContent);
        ok(e5.pause && e5.cine && e5.mini && !e5.bar && lb === "▶", "le ⏸ du coin met en pause et devient ▶, toujours en cinéma" + tag + " " + JSON.stringify(e5) + " " + lb);
        if (tag.includes("paysage]")) await p.screenshot({ path: CAP + "/cine-pause.png" });
        await p.click(".gpp-mpause"); await p.waitForTimeout(400); const e6 = await etat(p), lb2 = await p.evaluate(() => document.querySelector(".gpp-mpause").textContent);
        ok(!e6.pause && e6.cine && lb2 !== "▶", "▶ relance la course, toujours en cinéma" + tag);
        await p.waitForTimeout(1500); await p.click(".gpp-mrevoir"); await p.waitForTimeout(800); const e7 = await etat(p);
        ok(e7.en && !e7.pause, "↻ revoit la course depuis le départ" + tag + " " + JSON.stringify(e7)); }
    }
    ok(!err.length, "0 erreur" + tag + " " + JSON.stringify(err.slice(0, 2)));
    await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
