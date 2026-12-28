/* Test (28/12/2026, Théo : « rester sur la même interface tout du long sans pouvoir quitter, et même en plein écran ») · les votes à plusieurs étapes, à chaque écran :
   tout l'écran, pas de ✕, « Suivant » visible ; toucher à côté, Échap et le retour du téléphone ne ferment pas ; vote commencé gardé si l'appli est fermée ; ✕ revenu une fois le vote parti.
   SEUL=aw|vm|va   CAPTURES=dossier   PORT=8901 node outils-tests/tvote-plein.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8901, CAP = process.env.CAPTURES || "", SEUL = process.env.SEUL || "";
const VOTES = { aw: { quand: "2027-12-12T10:00:00", ouvrir: "ouvrirAwards", ov: ".aw-ov" }, vm: { quand: "2027-06-17T10:00:00", ouvrir: "ouvrirVoteMi", ov: ".vm-ov" }, va: { quand: "2027-12-27T10:00:00", ouvrir: "ouvrirVoteAvent", ov: ".va-ov" } };
const donnees = quand => ({ ok: true, version: 999, genere: quand, majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "joueur", nom: "Kévin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let nko = 0; const ok = (c, t, d) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d))); };
async function essai(b, k, F) {
  const V = VOTES[k], N = k + " " + F.nom + " · ", ctx = await b.newContext({ viewport: F.vp, isMobile: !F.pc, hasTouch: !F.pc, serviceWorkers: "block", colorScheme: F.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], votes = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.install({ time: new Date(V.quand) });
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } if (c.op === "voter") votes.push(c); r.fulfill({ contentType: "application/json", body: JSON.stringify(c.op === "voter" ? { ok: true } : /^(semaine|tickets?|mj|avent|jeux|failles|tresor|coffre|awards|voteMi|voteAvent|demarrage|enquete|orientation|photo)/.test(c.action || "") ? { ok: true, ouvert: false } : donnees(V.quand)) }); });
  await p.addInitScript(() => location.protocol === "about:" ? 0 : ["versus.cle", "versus.tuto1", "versus.saison1", "versus.q3dAffichette", "versus.tresorAide"].forEach(x => localStorage.setItem(x, "1")));
  const charger = async () => { await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
    await p.evaluate(f => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev, .oa-ov").forEach(x => x._fermer ? x._fermer() : x.remove()); window[f](); }, V.ouvrir); await p.waitForTimeout(400); };
  const st = () => p.evaluate(o => { const ov = document.querySelector(o); if (!ov) return null; const c = ov.querySelector(".rg-c").getBoundingClientRect(), x = ov.querySelector(".rg-x"), go = ov.querySelector(".aw-pied .btn"), g = go && go.getBoundingClientRect(), W = innerWidth;
    return { plein: ov._plein && c.top <= 0 && c.height >= innerHeight - 1, croix: x.getClientRects().length > 0, go: go && go.textContent, vu: !go || (g.top >= 0 && g.bottom <= innerHeight + 1 && go.contains(document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2))), et: (ov.querySelector(".vp-etape small") || {}).textContent, pc: parseFloat((ov.querySelector(".vp-etape i") || { style: {} }).style.width), t: ov.innerText, deb: [...ov.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).length }; }, V.ov);
  const cap = async n => { if (CAP) { fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, "plein-" + k + "-" + F.nom + "-" + n + ".png") }); } };
  const da = { aw: "aw", vm: "vm", va: "va" }[k], clic = a => p.evaluate(s => document.querySelector(s).click(), V.ov + " [data-" + da + '="' + a + '"]');
  await charger(); let s = await st(); ok(s && !s.plein && s.croix, N + "l'accueil du vote garde son ✕", s && s.t.slice(0, 200)); await cap("0-accueil"); await clic("go"); await p.waitForTimeout(200);
  let der = -1, i = 0, refait = false; const mauvais = [], vus = new Set();
  for (; i < 70; i++) { s = await st(); if (!s || !s.plein) break; if (s.croix || !s.vu || s.deb || !s.et || !(s.pc >= der)) mauvais.push({ i, et: s.et, croix: s.croix, vu: s.vu, deb: s.deb, pc: s.pc, der }); der = s.pc;
    const suite = await p.evaluate(o => { const e = document.querySelector(o); return !!e.querySelector(".aw-champ"); }, V.ov);
    const type = suite ? "bilan" : (await p.$(V.ov + " .vn-duo")) ? "duel" : (await p.$(V.ov + " [data-ju-sel]")) ? "choix" : "envoi"; if (!vus.has(type + (suite ? i : ""))) { vus.add(type + (suite ? i : "")); await cap(i + "-" + type); }
    if (suite || i === 3) { const av = await p.evaluate(o => document.querySelector(o + " .rg-corps").innerText, V.ov);
      if (suite) ok(/Il reste/.test(s.t) && /Suivant :|Envoyer/.test(s.go), N + "« " + s.go + " » : l'écran dit qu'il reste quelque chose", s.go);
      await p.evaluate(o => document.querySelector(o).click(), V.ov); ok(!!await st(), N + "toucher à côté ne ferme pas (" + s.et + ")");
      if (!refait) { refait = true; await p.goto("about:blank"); await charger(); const n = await st(); ok(n && n.plein && await p.evaluate(o => document.querySelector(o + " .rg-corps").innerText, V.ov) === av, N + "appli fermée au milieu : on reprend au même écran", n && n.et); }
      const e0 = (await st()).t; await p.evaluate(() => fermerFenetreOuverte()); await p.waitForTimeout(80); let r = await st(); ok(r && r.plein && r.t !== e0, N + "retour du téléphone : un écran en arrière, pas dehors", r && r.et);
      der = -1; if (suite && !s.fait) { der = -1; } if (suite) { if (vus.has("retour" + s.go)) { } vus.add("retour" + s.go); } }
    // on avance
    if (await p.evaluate(o => !!document.querySelector(o + " .aw-champ"), V.ov)) { const envoi = await p.evaluate(o => !!document.querySelector(o + ' .aw-pied [data-' + o.slice(1, 3) + '="envoyer"]'), V.ov); await clic(envoi ? "envoyer" : "suite"); await p.waitForTimeout(250); continue; }
    if (await p.$(V.ov + " .vn-duo")) { await p.evaluate(o => document.querySelector(o + " .vn-c").click(), V.ov); await p.clock.runFor(400); }
    else if (await p.$(V.ov + " [data-ju-sel]")) { for (let q = 0; q < 4; q++) await p.evaluate(o => { const e = document.querySelector(o), b = e.querySelector(".aw-pied .btn"), x = e.querySelector("[data-ju-sel]:not(.pris)"); if (b.disabled && x) x.click(); }, V.ov); await clic("ok"); }
    else await clic("envoyer");
    await p.waitForTimeout(80);
    if (suite) { s = await st(); if (s && s.plein && await p.evaluate(o => !!document.querySelector(o + " .aw-champ"), V.ov)) { await clic(/Suivant :/.test(s.go) ? "suite" : "envoyer"); await p.waitForTimeout(250); } } }
  ok(!mauvais.length, N + "à chaque écran : plein écran, pas de ✕, bouton visible, la barre avance, rien ne déborde", mauvais.slice(0, 4));
  s = await st(); ok(s && !s.plein && s.croix && votes.length === 1, N + "vote envoyé une fois, le ✕ est revenu (" + i + " écrans)", { v: votes.length, t: s && s.t.slice(0, 120) }); await cap("9-fin");
  ok(await p.evaluate(() => !Object.keys(localStorage).some(x => /enCours/.test(x) && localStorage[x])), N + "plus de vote commencé gardé"); ok(!err.length, N + "0 erreur JS", err); await ctx.close();
}
(async () => {
  const b = await chromium.launch(), F = [{ nom: "portrait", vp: { width: 390, height: 844 } }, { nom: "petit-sombre", vp: { width: 360, height: 640 }, sombre: true }, { nom: "couche", vp: { width: 844, height: 390 } }, { nom: "ordi", vp: { width: 1366, height: 768 }, pc: true }];
  for (const k of Object.keys(VOTES)) if (!SEUL || SEUL === k) for (const f of F) await essai(b, k, f).catch(e => ok(false, k + " " + f.nom + " : arrêt", e.message.slice(0, 300)));
  await b.close(); console.log(nko ? nko + " NON" : "Tout est OUI"); process.exit(nko ? 1 : 0);
})();
