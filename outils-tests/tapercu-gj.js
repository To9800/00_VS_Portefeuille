/* Test (08/12/2026, Théo : « l'aperçu des mini-jeux est coupé en bas sur iPhone, vraiment bizarre ») · 🎮 Aperçu · Grands jeux (js/9-minijeux.js, apercuMJ).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. admin, mode admin allumé : Réglages › 👁️ Aperçus › « Aperçu · Grands jeux » ouvre une page PLEIN ÉCRAN : 12 mois, « ▶ prêt » / « à venir » ;
   2. chaque mois prêt (janvier → juillet) : sa carte du grand jeu en plein écran (badge « rien n'est envoyé »), qui défile jusqu'au bout à 390 × 844 ;
      le bouton pour jouer ouvre le jeu en plein écran (écran d'entrée, badge), le bouton de départ est atteignable, le jeu tourne (l'image bouge) ;
      ✕ du jeu → la carte ; ✕ de la carte → la liste ; aucun envoi de partie (ni départ, ni score : seulement des demandes « mj · apercu ») ;
   3. octobre : son grand jeu (🍬 la chaîne) comme les autres ; l'aperçu du ticket d'or (son propre bouton) défile jusqu'au bout ; un mois « à venir » n'ouvre rien ; ✕ de la liste ferme tout ;
   4. les fenêtres admin de ce genre (Circuits 2027, accessoires, ticket d'or) : le bas est atteignable (plus de bas coupé) ;
   5. un joueur (même en forçant, mode admin allumé) et l'admin mode éteint : rien ne s'ouvre, aucun bouton ;
   6. 0 erreur JS, en clair et en sombre ; captures (deviceScaleFactor 2) dans CAPTURES.
   Lancer depuis la racine : python3 -m http.server 8899 &  puis  PORT=8899 node outils-tests/tapercu-gj.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8899, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "apercu-gj"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
/* les 5 grands jeux prêts : bouton de la carte, plein écran, départ, fermeture, drapeau « rien n'est envoyé » */
const JEUX = { 202701: ["ver", "silverstone", "[data-mj-ver]", ".ver-ov", ".ver-go", ".ver-x", "__VER_SANS_ENVOI"],
  202702: ["hibou", "djeddah", "[data-mj-hibou]", ".hib-ov", ".hib-go", ".hib-x", "__HIBOU_SANS_ENVOI"],
  202703: ["croquet", "melbourne", "[data-mj-croquet]", ".cq-ov", ".cq-go", ".cq-x", "__CROQUET_SANS_ENVOI"],
  202704: ["anneau", "suzuka", "[data-mj-anneau]", ".an-ov", ".an-go", ".an-x", "__ANNEAU_SANS_ENVOI"],
  202705: ["montagnes", "miami", "[data-mj-montagnes]", ".mt-ov", ".mt-go", ".mt-x", "__MONTAGNES_SANS_ENVOI"],
  202706: ["croiseur", "montreal", "[data-mj-croiseur]", ".cr-ov", ".cr-go", ".cr-x", "__CROISEUR_SANS_ENVOI"],
  202707: ["coupdefeu", "bahrein", "[data-mj-coupdefeu]", ".cf-ov", ".cf-go", ".cf-x", "__CF_SANS_ENVOI"],
  202708: ["fuite", "spa", "[data-mj-fuite]", ".fu-ov", ".fu-go", ".fu-x", "__FU_SANS_ENVOI"],
  202709: ["traversee", "lasvegas", "[data-mj-traversee]", ".tr-ov", ".tr-go", ".tr-x", "__TR_SANS_ENVOI"],
  202710: ["chocolaterie", "singapour", "[data-mj-cho]", ".cho-ov", ".cho-go", ".cho-x", "__CHO_SANS_ENVOI"],
  202711: ["grappin", "interlagos", "[data-mj-grappin]", ".grp-ov", ".grp-go", ".grp-x", "__GRP_SANS_ENVOI"] };
const CONTENU = t => ({ ico: "🎲", titre: "EXEMPLE " + t, but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" });
const ETAT = { fait: false, jour: 1, scene: {}, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }, { ico: "✋", lib: "EXEMPLE", val: 0 }],
  commun: { ico: "🤝", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false, paliers: [200, 400, 600] },
  tableau: [{ nom: "Pilote A", val: 70, txt: "EXEMPLE 70" }, { nom: "Pilote B", val: 50, txt: "EXEMPLE 50" }, { nom: "Pilote C", val: 30, txt: "EXEMPLE 30" }] };
const RES = { gagnants: ["Pilote A"], tableau: [{ nom: "Pilote A", val: 70, txt: "EXEMPLE" }], texte: "Fin EXEMPLE.", commun: { reussi: false, val: 125, objectif: 600, texte: "EXEMPLE" } };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.capt ? 2 : 1, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-08T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    req.push(c.action + (c.op ? ":" + c.op : ""));
    if (c.action === "mj") { if (c.op !== "apercu") return rep({ ok: true, ouvert: false }); const J = JEUX[c.mois]; if (!J) return rep({ ok: false, message: "EXEMPLE pas prêt." });
      return rep(Object.assign({ ok: true, mois: c.mois, id: J[0], univers: J[1], type: J[0], contenu: CONTENU(J[0]), recompense: { trophee: { ico: "🎲", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] }, apercu: true, jour: c.jour || 1, fin: 31, etat: ETAT },
        c.jour === 99 ? { resultat: RES } : {})); }
    if (Object.values(JEUX).some(J => J[0] === c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    rep(["tickets", "avent", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo"].includes(c.action) ? { ok: true, ouvert: false } : donnees(o.session, 202611)); });
  await p.addInitScript(([adminOn]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x");
    window.VER_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.AN_SON_OFF = true; window.CR_SON_OFF = true; window.CF_SON_OFF = true; if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && typeof SOURCE !== "undefined" && SOURCE === "api", null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, req };
}
/** le bas de la page (ou de la fenêtre) est-il atteignable ? on défile au bout, puis le dernier élément doit être entièrement dans l'écran */
const basAtteint = (p, conteneur, dernier) => p.evaluate(([c, d]) => { const C = document.querySelector(c); if (!C) return { manque: c };
  C.scrollTop = C.scrollHeight; const L = d ? C.querySelector(d) : C.lastElementChild, r = L ? L.getBoundingClientRect() : null, rc = C.getBoundingClientRect();
  return { ok: !!r && r.bottom <= innerHeight + 0.5 && r.bottom <= rc.bottom + 0.5 && C.scrollTop + C.clientHeight >= C.scrollHeight - 1, bas: r && Math.round(r.bottom), cadre: Math.round(rc.bottom), h: innerHeight, defile: C.scrollHeight > C.clientHeight }; }, [conteneur, dernier || ""]);
const pleinEcran = p => p.evaluate(() => { const c = document.querySelector(".mj-apercu .rg-c"); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
const signature = (p, ov) => p.evaluate(s => { const l = [...document.querySelectorAll(s + " canvas")]; if (!l.length) return ""; let h = 0, n = 0; try { l.forEach(c => { const d = c.toDataURL("image/png"); n += d.length; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d.charCodeAt(i)) | 0; }); return n + ":" + h; } catch (e) { return "x"; } }, ov);   // toutes les couches du jeu

(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const T = sombre ? "sombre · " : "clair · ";
    const { ctx, p, err, req } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, sombre, capt: true });
    // 1. Réglages › Aperçus : un seul bouton, la page des 12 mois
    const tuile = await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { } const d = document.querySelector("#adm-apercus") || [...document.querySelectorAll("#regl-adm .adm-pan")].find(x => x.querySelector("[data-bamj]")); if (d) d.open = true; const t = document.querySelector("#regl-adm [data-bamj]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true;   /* v22.71 : la tuile est rangée dans un groupe du calendrier, replié s'il n'est pas en cours */ return t ? t.innerText : ""; });
    ok(/Aperçu · Grands jeux/.test(tuile) && /11 prêts/.test(tuile), T + "Réglages › Aperçus : un bouton « Aperçu · Grands jeux » (prêts comptés)", tuile);
    await p.click("#regl-adm [data-bamj]"); await p.waitForSelector(".mj-apercu .gj-liste", { timeout: 5000 });
    const L = await p.evaluate(() => ({ titre: document.querySelector(".mj-apercu .rg-h b").textContent, badge: !!document.querySelector(".mj-apercu .gj-badge"), reglages: !document.querySelector("#reglages") || document.querySelector("#reglages").hidden,
      tuiles: [...document.querySelectorAll(".mj-apercu .gj-t")].map(t => [t.dataset.mjM, t.classList.contains("pret") ? "prêt" : "à venir", t.querySelector(".gj-tx small").textContent]) }));
    const prets = L.tuiles.filter(t => t[1] === "prêt").map(t => +t[0]);
    ok(L.titre === "🎮 Aperçu · Grands jeux" && L.badge && L.reglages && L.tuiles.length === 12 && prets.join() === "202701,202702,202703,202704,202705,202706,202707,202708,202709,202710,202711" && L.tuiles[0][2] === "Chevaucher le ver",
      T + "la liste : titre « 🎮 Aperçu · Grands jeux », badge, 12 mois (janvier → novembre prêts, le reste à venir), noms des jeux", L);
    const pe = await pleinEcran(p); ok(pe && pe.x === 0 && pe.y === 0 && pe.w === 390 && pe.h === 844, T + "la liste occupe tout l'écran (plus une feuille qui monte du bas)", pe);
    const bl = await basAtteint(p, ".mj-apercu .gj-corps", ".gj-liste"); ok(bl.ok, T + "liste : le bas est atteignable à 390 × 844", bl);
    if (!sombre) await p.screenshot({ path: path.join(OUT, "1-liste.png") }); else await p.screenshot({ path: path.join(OUT, "1-liste-sombre.png") });
    await p.evaluate(() => { const c = document.querySelector(".mj-apercu .gj-corps"); c.scrollTop = 0; });
    // un mois à venir n'ouvre rien
    await p.click('.mj-apercu [data-mj-m="202712"]', { force: true }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.querySelector(".mj-apercu").dataset.gjMois && !!document.querySelector(".mj-apercu .gj-liste") && document.querySelectorAll(".regles").length === 1), T + "décembre (à venir) : rien ne s'ouvre");
    // 2. chaque mois prêt
    for (const m of (sombre ? [202701, 202704] : Object.keys(JEUX).map(Number))) {
      const [nom, , btn, ov, go, x, drap] = JEUX[m], N = T + nom + " · ";
      await p.click('.mj-apercu [data-mj-m="' + m + '"]'); await p.waitForSelector(".mj-apercu .mj-ap-carte .mj-carte " + btn, { timeout: 8000 });
      const c = await p.evaluate(() => ({ mois: document.querySelector(".mj-apercu").dataset.gjMois, titre: document.querySelector(".mj-apercu .rg-h b").textContent, badge: (document.querySelector(".mj-apercu .gj-badge") || {}).textContent,
        x: document.querySelector(".mj-apercu .rg-x").getAttribute("aria-label"), h: document.querySelector(".mj-apercu .mj-h").textContent, regle: (document.querySelector(".mj-apercu [data-mj-regle]") || {}).textContent, commun: !!document.querySelector(".mj-apercu .mj-commun") }));
      ok(+c.mois === m && /Aperçu · rien n'est envoyé/.test(c.badge) && /Revenir à la liste/.test(c.x) && /Grand jeu du mois/.test(c.h) && !/Mini-jeu/.test(c.h) && /règle du grand jeu/.test(c.regle) && c.commun,
        N + "la carte du grand jeu en plein écran (objectif commun, chiffres, « Grand jeu du mois », « La règle du grand jeu », badge)", c);
      const pc = await pleinEcran(p); ok(pc && pc.y === 0 && pc.h === 844, N + "la carte occupe tout l'écran", pc);
      const bc = await basAtteint(p, ".mj-apercu .gj-corps", ".gj-note"); ok(bc.ok && bc.defile, N + "carte : défile jusqu'au bout, le bas est atteignable à 390 × 844", bc);
      if (m === 202701 && !sombre) await p.screenshot({ path: path.join(OUT, "3-bas-de-carte.png") });
      if (m === 202701 && sombre) await p.screenshot({ path: path.join(OUT, "3-bas-de-carte-sombre.png") });
      await p.evaluate(s => { const b = document.querySelector(".mj-apercu " + s); b.scrollIntoView({ block: "center" }); }, btn);
      await p.click(".mj-apercu " + btn); await p.waitForSelector(ov + " " + go, { timeout: 15000 });
      await p.waitForTimeout(500);
      const j = await p.evaluate(([ov, go, drap]) => { const o = document.querySelector(ov), g = o.querySelector(go); g.scrollIntoView({ block: "nearest" }); const r = g.getBoundingClientRect(), bd = o.querySelector(".gj-ap-jeu"), rb = bd && bd.getBoundingClientRect(), ro = o.getBoundingClientRect();
        return { drap: window[drap] === true, badge: bd ? bd.textContent : "", badgeClic: bd ? getComputedStyle(bd).pointerEvents : "", badgeBas: rb ? Math.round(rb.bottom) : 0, plein: Math.round(ro.width) === innerWidth && Math.round(ro.height) === innerHeight,
          go: r.top >= 0 && r.bottom <= innerHeight && r.width > 0, goRecouvert: !!(rb && !(rb.bottom <= r.top || rb.top >= r.bottom || rb.right <= r.left || rb.left >= r.right)), apercu: /aperçu/i.test(o.textContent),
          liste: !!document.querySelector(".mj-apercu") && getComputedStyle(document.querySelector(".mj-apercu")).display === "none" || getComputedStyle(document.querySelector(".mj-apercu")).visibility === "hidden" }; }, [ov, go, drap]);
      ok(j.drap && j.plein && /rien n'est envoyé/.test(j.badge) && j.badgeClic === "none" && j.badgeBas <= 844 && j.go && !j.goRecouvert && j.apercu,
        N + "le jeu s'ouvre en plein écran (écran d'entrée, bouton de départ atteignable), badge discret « rien n'est envoyé » qui ne prend pas le doigt ni ne recouvre le départ, drapeau sans envoi posé", j);
      if (nom === "ver") { const f = await p.evaluate(() => document.querySelectorAll(".ver-fant [data-fant]").length); ok(f >= 2, N + "le choix des fantômes est là, comme pour un joueur (fantômes d'exemple)", f); }
      const s0 = await signature(p, ov); await p.click(ov + " " + go); await p.waitForTimeout(1800); const s1 = await signature(p, ov);
      // un geste comme un joueur (certains jeux attendent le doigt : viser au croquet, marcher avec l'Anneau) : appuyer, glisser, tenir, lâcher
      await p.mouse.move(195, 560); await p.mouse.down(); for (let k = 1; k <= 12; k++) { await p.mouse.move(195 - k * 4, 560 + k * 6); await p.waitForTimeout(60); }
      await p.waitForTimeout(500); const s2 = await signature(p, ov); await p.mouse.up(); await p.waitForTimeout(600); const s3 = await signature(p, ov);
      ok(s0 && s1 && s2 && s3 && (s1 !== s2 || s2 !== s3), N + "le jeu tourne (l'image bouge après le départ et au doigt)", { s0, s1, s2, s3 });
      const pt = await p.evaluate(ov => { const bd = document.querySelector(ov + " .gj-ap-jeu"), r = bd && bd.getBoundingClientRect(); return bd ? { petit: bd.classList.contains("petit"), w: Math.round(r.width), h: Math.round(r.height), gauche: Math.round(r.left), bas: Math.round(r.bottom) } : null; }, ov);
      ok(pt && pt.petit && pt.w <= 34 && pt.h <= 24 && pt.gauche <= 10 && pt.bas <= 844, N + "pendant la partie, le badge n'est plus qu'un petit 👁️ dans le coin (ne cache rien du jeu)", pt);
      if (m === 202701 && !sombre) await p.screenshot({ path: path.join(OUT, "2-jeu-plein-ecran.png") });
      if (m === 202704 && !sombre) await p.screenshot({ path: path.join(OUT, "2-jeu-plein-ecran-anneau.png") });
      await p.click(ov + " " + x); await p.waitForTimeout(500);
      const apres = await p.evaluate(ov => { const ouvert = !!document.querySelector(ov); let pause = false; if (ouvert) { const b = [...document.querySelectorAll(ov + " button")].find(z => /Quitter|Fermer|Abandonner/i.test(z.textContent)); if (b) { b.click(); pause = true; } } return { ouvert, pause }; }, ov);
      if (apres.ouvert) await p.waitForTimeout(500);
      const ret = await p.evaluate(ov => ({ jeu: !!document.querySelector(ov), carte: !!document.querySelector(".mj-apercu .mj-ap-carte .mj-carte"), visible: getComputedStyle(document.querySelector(".mj-apercu")).display !== "none" }), ov);
      ok(!ret.jeu && ret.carte && ret.visible, N + "✕ du jeu : retour à la carte du mois", Object.assign(ret, apres));
      await p.click(".mj-apercu .rg-x"); await p.waitForTimeout(300);
      const li = await p.evaluate(() => ({ tuiles: document.querySelectorAll(".mj-apercu .gj-t").length, mois: document.querySelector(".mj-apercu").dataset.gjMois || "" }));
      ok(li.tuiles === 12 && !li.mois, N + "✕ de la carte : retour à la liste des mois", li);
    }
    // 3. le ticket d'or (octobre a maintenant son grand jeu : l'aperçu du ticket garde son propre bouton) ; la fenêtre défile jusqu'au bout
    if (!sombre) {
      await p.evaluate(() => apercuTicket()); await p.waitForSelector(".tk-apercu .rg-c", { timeout: 5000 });
      const bt = await basAtteint(p, ".tk-apercu .rg-c"); ok(bt.ok, T + "octobre : l'aperçu du ticket d'or s'ouvre, son bas est atteignable", bt);
      await p.click(".tk-apercu .rg-x"); await p.waitForTimeout(200);
    }
    // aucun envoi de partie : seulement des demandes d'aperçu
    const jeux = req.filter(q => Object.values(JEUX).some(J => q.split(":")[0] === J[0])), mj = req.filter(q => /^mj:/.test(q) && q !== "mj:apercu" && q !== "mj:etat");
    ok(!jeux.length && !mj.length && req.includes("mj:apercu"), T + "aucun envoi de partie au serveur (ni départ, ni score, ni geste) : seulement des demandes « aperçu »", { jeux, mj });
    await p.click(".mj-apercu .rg-x"); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !document.querySelector(".mj-apercu") && !document.documentElement.classList.contains("fige")), T + "✕ de la liste : tout se ferme, la page défile de nouveau");
    // 4. les autres fenêtres admin du même genre : le bas est atteignable
    if (!sombre) {
      for (const [nomF, f, sel] of [["Circuits 2027", "ouvrirCircuits2027", ".circ-gal:not(.acc-gal) .rg-c"], ["accessoires du mois", "apercuAccessoires", ".acc-gal .rg-c"]]) {
        await p.evaluate(f => { try { window[f](); } catch (e) { } }, f); await p.waitForTimeout(700);
        const r = await basAtteint(p, sel); ok(r.ok, T + nomF + " : le bas de la fenêtre est atteignable", r);
        await p.evaluate(s => document.querySelectorAll(s).forEach(x => x.closest(".regles").remove()), sel);
      }
    }
    ok(!err.length, T + "0 erreur JS", err.slice(0, 4)); await ctx.close();
  }
  // 5. un joueur, même en forçant, et l'admin mode éteint : rien
  for (const [nomCas, session, adminOn] of [["joueur (mode admin forcé)", { role: "perso", nom: "Kévin" }, true], ["admin, mode admin éteint", { role: "admin" }, false]]) {
    const { ctx, p, err, req } = await ouvrir(b, { session, adminOn });
    const r = await p.evaluate(async () => { try { ouvrirReglages("regl-adm"); } catch (e) { } const bouton = !!document.querySelector("[data-bamj]"); try { apercuMJ(); apercuMJ(202701); } catch (e) { } await new Promise(r => setTimeout(r, 800));
      return { bouton, ouvert: !!document.querySelector(".mj-apercu"), jeu: !!document.querySelector(".ver-ov") }; });
    ok(!r.bouton && !r.ouvert && !r.jeu && !req.includes("mj:apercu") && !err.length, nomCas + " : ni bouton, ni page, ni demande d'aperçu, même en forçant ; 0 erreur JS", Object.assign(r, { err }));
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
