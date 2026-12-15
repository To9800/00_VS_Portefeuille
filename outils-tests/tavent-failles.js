/* Test (02/12/2026, v21.71, serveur V127) · 🎄 Jeux de Noël sans vies : les failles trouvées par le « chasseur de failles » sont fermées. Fausses données uniquement.
   Un contrôle (ou plus) par faille, avec le vrai code des jeux :
   1. 🎅 Où est le cadeau ? : les 3 bonnets ont la même couleur (lue à l'écran) : la couleur ne trahit plus la réponse.
   2. 🚦 Le départ du traîneau : un faux départ coûte l'essai ; deux faux départs terminent la partie (non classée, rien d'envoyé) ; attente 0,2 à 3,2 s
      et cadence des boules variable (0,55 à 0,9 s) ; la règle est dans l'aide.
   3. 💡 La guirlande : 2 s au plus par toucher pendant « À toi » (petite barre visible) ; au-delà, la partie s'arrête.
   4. ⛄ La course des bonshommes : 10 doigts posés d'un coup = 1 toucher ; 2 touchers à 30 ms = 1 ; minimum 2,5 s (appli = serveur).
   5. 🔢 Compte les rennes (sans fin) : 3 choix espacés de 2, puis 3 nombres qui se suivent, 4 dès la 10e manche ; la bonne réponse à une place au hasard.
   6. 📦 La pile : départ et vitesse de chaque cadeau à ±10 % au hasard ; le « métronome » qui ne regarde pas l'écran ne tient plus.
   7. ⏱️ Chrono en temps réel (memory, bonshommes) sur un appareil qui n'affiche que ~2 images/s.
   8. 🔑 Jeton de départ (serveur V127, le VRAI versus/Avent.js branché à la place de Google si SRV le trouve) : « Jouer » demande un jeton ; un record part
      avec jeton et durée et est accepté ; un score tapé dans la console est refusé ; un score refusé reste affiché sur l'appareil (« gardé sur ton
      téléphone ») et ne bloque pas les records suivants : une partie meilleure que le serveur mais moins bonne que le score refusé part comme record ;
      demande de jeton : 25 s, un seul réessai si le serveur est occupé.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-failles.js   (PORT=… ; SRV=…/app_scripts/versus) */
const { chromium } = require("playwright");
const vm = require("vm"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const T_PAGE = "2026-12-23T09:00:00";

/** le vrai serveur de l'Avent (versus/Avent.js) dans un faux Apps Script : feuille en mémoire, jetons dans de fausses propriétés, horloge = celle de la page */
function serveur() {
  if (!fs.existsSync(path.join(SRV, "Avent.js"))) return null;
  const feuilles = {}, PROPS = { VS_AVENT_REPART: "1" }, debut = Date.now(), T0 = Date.parse(T_PAGE + "+01:00");
  const F = nom => { const t = feuilles[nom]; return { getLastRow: () => t.length, getRange: (r, c, n, m) => ({ getValues: () => t.slice(r - 1, r - 1 + n).map(l => Array.from({ length: m }, (_, k) => l[c - 1 + k] === undefined ? "" : l[c - 1 + k])),
    setValues(v) { t[r - 1] = v[0].slice(); return this; }, setFontWeight() { return this; }, setNumberFormat() { return this; } }), appendRow: l => t.push(l.slice()), setFrozenRows() { }, hideSheet() { } }; };
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(FausseDate.now()); } static now() { return T0 + (Date.now() - debut); } }
  const sb = { console, JSON, Math, Date: FausseDate, feuilles, PROPS, VS_AVENT_MIN: 600, VS_AVENT_AUJ_J: 20261223,
    Utilities: { formatDate: () => "2026-12-23 09:00:00", getUuid: () => require("crypto").randomUUID() },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); } }) },
    SpreadsheetApp: { getActive: () => ({ getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = [[]]; return F(n); } }) },
    vsErreur_: (code, m) => { const e = new Error(m); e.code = code; return e; }, vsPersonnes_: () => NOMS.slice(), vsTresorJoueur_: () => "Clément" };
  vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(SRV, "Avent.js"), "utf8"), sb, { filename: "Avent.js" });
  feuilles.Avent = [["Jour", "Nom", "Jeu", "Score", "Heure", "Ms", "Appareil"]].concat(Array.from({ length: 23 }, (_, i) => [20261201 + i, "Clément", "case", i + 1, "x"]));   // les cases ouvertes le jour même
  sb.appel = c => { try { const S = { role: "perso", nom: "Clément" };
      const r = c.action === "aventCase" ? sb.vsAventOuvrir_(c, S) : c.op === "debut" ? sb.vsAventDebut_(c, S, FausseDate.now()) : c.op === "score" ? sb.vsAventScore_(c, S) : sb.vsAventEtat_(S);
      return Object.assign({ ok: true }, r); } catch (e) { return { ok: false, erreur: e.code || "?", message: e.message }; } };
  return sb;
}

async function page(b, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(T_PAGE));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") { envois.push(c);
      const rep = opts.srv && c.op === "debut" && opts.srv.occupe > 0 && opts.srv.occupe-- ? { ok: false, erreur: "occupe", message: "Le fichier est occupé" }
        : opts.srv ? opts.srv.appel(c) : { ok: true, accepte: true, ouvert: true, mes: {}, repart: 1 };
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(() => { for (const k of ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser", "versus.aventVies"]) localStorage.setItem(k, "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))); });
  if (opts.lent) await p.addInitScript(() => { let k = 0; window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), (k++ % 2) ? 520 : 480); window.cancelAnimationFrame = id => clearTimeout(id); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  return { ctx, p, err, envois };
}
/** le vrai jeu dans la page (canvas visible, vraie boucle) ; demarrer = comme « Jouer » sans le bouton */
async function monter(p, id) {
  await p.evaluate(id => { const z = document.createElement("div"); z.id = "zoneTest"; z.style.cssText = "position:fixed;left:0;top:0;width:320px;height:400px;z-index:99999;background:#000";
    document.body.appendChild(z); window.H_ = jeuAvent(z, id); }, id);
  await p.evaluate(() => H_.demarrer());
  return p.evaluate(() => { const r = document.querySelector("#zoneTest canvas").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
}
const demonter = p => p.evaluate(() => { if (window.H_) H_.stop(); const z = document.getElementById("zoneTest"); if (z) z.remove(); window.H_ = null; });

(async () => {
  const b = await chromium.launch(), toutesErr = [];
  // ---------- tout ce qui se teste avec le jeu pas à pas, ou à l'écran (serveur Google simulé) ----------
  { const { ctx, p, err } = await page(b);
    // 1 · gobelets : couleur des 3 bonnets pendant « Où est le cadeau ? »
    { const box = await monter(p, "gobelets");
      await p.waitForFunction(() => H_.etat().s.ph === "choix", null, { timeout: 20000 }); await p.waitForTimeout(100);
      const px = await p.evaluate(() => { const c = document.querySelector("#zoneTest canvas"), d = c.width / 320, g = c.getContext("2d"); return [70, 160, 250].map(x => Array.from(g.getImageData(Math.round((x - 6) * d), Math.round(235 * d), 1, 1).data.slice(0, 3))); });
      const pareil = px.every(c => Math.abs(c[0] - px[0][0]) + Math.abs(c[1] - px[0][1]) + Math.abs(c[2] - px[0][2]) < 12) && px[0][0] > 120;
      ok(pareil, "🎅 gobelets : les 3 bonnets ont la même couleur à l'écran (rouge) : la couleur ne trahit plus le cadeau", px); await demonter(p); void box; }
    // pas à pas (vrai code)
    const r = await p.evaluate(() => {
      const neuf = id => { const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer(); const G = h.etat(); G.son = () => { }; G.finir = () => { G.fin = true; }; return G; };
      const out = {};
      // 2 · feux
      { const F = JEUX_AVENT.feux, G = neuf("feux"), S = G.s; avPas(F, G, .3); F.toucher(G, 160, 200, "down");
        out.fx1 = { fx: S.fx, ph: S.ph, essai: S.es.length + S.fx, fin: G.fin };
        for (let i = 0; i < 120 && S.ph !== "feux"; i++) avPas(F, G, 1 / 60); avPas(F, G, .3); F.toucher(G, 160, 200, "down");
        for (let i = 0; i < 120 && !G.fin; i++) avPas(F, G, 1 / 60);
        out.fx2 = { fx: S.fx, fin: G.fin, nonClasse: !!G.nonClasse, msg: G.msg };
        const att = [], ec = []; for (let k = 0; k < 3000; k++) { avNouveauDepart(G); att.push(G.s.att); for (let i = 0; i < 5; i++) ec.push(G.s.lum[i] - (i ? G.s.lum[i - 1] : 0)); }
        out.att = [Math.min(...att), Math.max(...att)]; out.ec = [Math.min(...ec), Math.max(...ec)]; out.aide = F.aide; }
      // 3 · guirlande : sans toucher pendant « À toi », la partie s'arrête après 2 s ; un toucher à temps relance les 2 s
      { const J = JEUX_AVENT.guirlande, G = neuf("guirlande"), S = G.s; let n = 0; while (S.ph !== "joue" && n++ < 2000) avPas(J, G, 1 / 60);
        let t = 0; while (!G.fin && t < 5) { avPas(J, G, 1 / 60); t += 1 / 60; } out.guir = { fin: G.fin, t: +t.toFixed(2), msg: G.msg };
        const G2 = neuf("guirlande"), S2 = G2.s; n = 0; while (S2.ph !== "joue" && n++ < 2000) avPas(J, G2, 1 / 60); for (let i = 0; i < 90; i++) avPas(J, G2, 1 / 60);
        const P = [[56, 220], [128, 250], [192, 250], [264, 220]], k = S2.seq[0]; J.toucher(G2, P[k][0], P[k][1], "down"); out.guir2 = { fin: G2.fin, score: G2.score, reste: S2.reste }; }
      // 5 · rennes (sans fin, 14/12/2026) : manches 1-2 = 3 choix espacés de 2 ; 3-9 = 3 nombres qui se suivent ; dès la 10e = 4 ; la bonne à chaque place au hasard
      { const pos = { 3: [0, 0, 0], 4: [0, 0, 0, 0] }; let suite = true, dedans = true;
        for (let g = 0; g < 600; g++) { const G = neuf("rennes"), S = G.s; for (let m = 1; m <= 14; m++) { if (m > 1) avNouvelleManche(G); const c = S.ch, e = m <= 2 ? 2 : 1, nb = m >= 10 ? 4 : 3;
          if (!(c.length === nb && c.every((v, i) => !i || v === c[i - 1] + e) && c[0] >= 1)) suite = false; const i = c.indexOf(S.n); if (i < 0) dedans = false; else if (m >= 3) pos[nb][i]++; } }
        out.rennes = { suite, dedans, pos }; }
      // 6 · pile : départ et vitesse au hasard ; le métronome aveugle du chasseur
      { const J = JEUX_AVENT.pile, xs = [], vs = []; for (let g = 0; g < 200; g++) { const G = neuf("pile"); xs.push(G.s.c.x); vs.push(G.s.c.v / G.s.v); }
        out.pileX = [Math.min(...xs), Math.max(...xs)]; out.pileV = [Math.min(...vs), Math.max(...vs)];
        const res = []; for (let g = 0; g < 20; g++) { const G = neuf("pile"); const ph = Math.random() / 60; let n = 0, prochain = 87 / 120, k = 0;
          while (!G.fin && G.score < 400 && n++ < 2e6) { const tf = ph + n / 60; while (prochain <= tf && !G.fin && G.score < 400) { J.toucher(G, 160, 200, "down"); k++; prochain += 75 / Math.min(260, 120 + 9 * k); } avPas(J, G, 1 / 60); }
          res.push(G.score); } out.metronome = res; }
      out.bornes = AV_BORNES.bonshommes; out.aideBons = JEUX_AVENT.bonshommes.aide; out.aideGuir = JEUX_AVENT.guirlande.aide;
      return out; });
    ok(r.fx1.fx === 1 && r.fx1.ph === "pause" && r.fx1.essai === 1 && !r.fx1.fin, "🚦 feux : un faux départ (toucher avant le signal) coûte l'essai", r.fx1);
    ok(r.fx2.fx === 2 && r.fx2.fin && r.fx2.nonClasse && /Deux faux départs/.test(r.fx2.msg), "🚦 feux : deux faux départs terminent la partie, non classée (comme en F1)", r.fx2);
    ok(r.att[0] >= .2 && r.att[1] <= 3.2 && r.att[1] - r.att[0] > 2.8 && r.ec[0] >= .55 && r.ec[1] <= .9 && r.ec[1] - r.ec[0] > .3, "🚦 feux : attente de 0,2 à 3,2 s, une boule toutes les 0,55 à 0,9 s (au hasard)", { att: r.att, ec: r.ec });
    ok(/faux départ/i.test(r.aide) && /deux faux départs terminent la partie/i.test(r.aide), "🚦 feux : la règle est dans l'aide du jeu", r.aide);
    ok(r.guir.fin && r.guir.t >= 1.95 && r.guir.t <= 2.1 && /Trop lent/.test(r.guir.msg), "💡 guirlande : sans toucher pendant « À toi », la partie s'arrête au bout de 2 s", r.guir);
    ok(!r.guir2.fin && r.guir2.score === 1 && /2 secondes/.test(r.aideGuir), "💡 guirlande : un toucher à temps (1,5 s) continue la partie ; la règle est dans l'aide", r.guir2);
    ok(r.rennes.suite && r.rennes.dedans && r.rennes.pos[3].every(x => Math.abs(x / 4200 - 1 / 3) < .04) && r.rennes.pos[4].every(x => Math.abs(x / 3000 - 1 / 4) < .04), "🔢 rennes (sans fin) : 3 choix espacés de 2 (manches 1-2), puis 3 nombres qui se suivent, 4 dès la 10e ; la bonne réponse à chaque place au hasard (≈ 1/3, puis ≈ 1/4)", r.rennes);
    ok(r.pileX[1] - r.pileX[0] > 20 && r.pileV[0] >= .9 && r.pileV[1] <= 1.1 && r.pileV[1] - r.pileV[0] > .15, "📦 pile : point de départ et vitesse du cadeau varient (±10 %)", { x: r.pileX, v: r.pileV });
    ok(Math.max(...r.metronome) < 60, "📦 pile : le « métronome » qui ne regarde pas l'écran ne dépasse plus 60 (avant : 400 à chaque partie)", r.metronome);
    ok(r.bornes[0] < 1 && /Un doigt à la fois/.test(r.aideBons), "⛄ bonshommes : plus de minimum dans l'appli (12/12) ; aide « un doigt à la fois »", r.bornes);
    { const t = fs.existsSync(path.join(SRV, "Avent.js")) ? fs.readFileSync(path.join(SRV, "Avent.js"), "utf8") : ""; const m = /bonshommes: \{[^}]*min: ([\d.]+)/.exec(t);
      ok(!m, "⛄ bonshommes : plus de minimum non plus au serveur (versus/Avent.js)", m && m[1]); }
    // 4 · bonshommes : vrais événements tactiles (plusieurs doigts)
    { const box = await monter(p, "bonshommes"), cdp = await ctx.newCDPSession(p);
      const doigts = n => Array.from({ length: n }, (_, i) => ({ x: box.x + 30 + i * 28, y: box.y + 300, id: i + 1 }));
      await p.waitForTimeout(200);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: doigts(10) }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await p.waitForTimeout(150); const d1 = await p.evaluate(() => H_.etat().s.d);
      await Promise.all([["touchStart", doigts(1)], ["touchEnd", []], ["touchStart", doigts(1)], ["touchEnd", []]].map(([type, touchPoints]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints })));   // envoyés d'un bloc : quelques ms d'écart, même machine chargée
      const d2 = await p.evaluate(() => H_.etat().s.d);
      await p.waitForTimeout(150);
      // un doigt posé et gardé, un 2e doigt tape : ignoré
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: doigts(1) });
      await p.waitForTimeout(80); await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: doigts(2) }); await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: doigts(1) });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); const d3 = await p.evaluate(() => H_.etat().s.d);
      ok(d1 === 8.5, "⛄ bonshommes : 10 doigts posés d'un coup = 1 seul toucher (8,5 px)", d1);
      ok(d2 === 17, "⛄ bonshommes : deux touchers à quelques ms d'écart = 1 seul (au moins 0,06 s entre deux)", d2);
      ok(d3 === 25.5, "⛄ bonshommes : un 2e doigt posé pendant que le 1er appuie ne compte pas", d3);
      await demonter(p); }
    toutesErr.push(...err); await ctx.close(); }

  // ---------- 7 · chrono en temps réel sur un appareil qui rame (~2 images/s) ----------
  { const { ctx, p, err } = await page(b, { lent: true });
    const box = await monter(p, "bonshommes"); const t0 = Date.now();
    while (!(await p.evaluate(() => H_.etat().fin))) { await p.mouse.click(box.x + 100, box.y + 300); await p.waitForTimeout(150); }
    const reel = (Date.now() - t0) / 1000, s = await p.evaluate(() => ({ score: H_.etat().score, t: H_.etat().t }));
    ok(s.score >= reel - 1 && s.score <= reel + .5 && s.t < s.score - 1, "⏱️ bonshommes à ~2 images/s : le chrono suit le temps réel (" + s.score.toFixed(2) + " s pour " + reel.toFixed(2) + " s réelles ; temps du jeu " + s.t.toFixed(2) + " s)", s);
    await demonter(p);
    await monter(p, "memory"); await p.waitForTimeout(3000); const m = await p.evaluate(() => ({ c: avChrono(H_.etat()), t: H_.etat().t }));
    ok(m.c >= 2.8 && m.c <= 3.6 && m.t < m.c - .8, "⏱️ memory à ~2 images/s : le chrono suit le temps réel (" + m.c.toFixed(2) + " s après 3 s)", m);
    await demonter(p); toutesErr.push(...err); await ctx.close(); }

  // ---------- 8 · jeton de départ, avec le VRAI serveur de l'Avent (versus/Avent.js) branché à la place de Google ----------
  { const srv = serveur();
    if (!srv) ok(false, "🔑 serveur : versus/Avent.js introuvable (SRV=" + SRV + ")");
    else { const { ctx, p, err, envois } = await page(b, { srv });
      // a · un score tapé dans la console, sans jouer
      await p.evaluate(() => { mettreEnFileAvent("gobelets", 200); mettreEnFileAvent("pile", 400); mettreEnFileAvent("feux", 100); }); await p.waitForTimeout(2500);
      const ecrits = () => srv.feuilles.Avent.filter(l => l[2] !== "case" && l[1] === "Clément").map(l => [l[2], l[3]]);
      const f1 = await p.evaluate(() => fileAvent());
      ok(!ecrits().length && envois.filter(c => c.op === "score").length >= 3, "🔑 faille : 200 manches, 400 cadeaux, 100 ms tapés dans la console → le serveur refuse tout (rien d'écrit)", ecrits());
      const g1 = await p.evaluate(() => ({ g: aventGardes(), R: recordsAvent() }));
      ok(!f1.gobelets && !f1.pile && !f1.feux && g1.g.gobelets === 200 && g1.g.pile === 400 && g1.g.feux === 100 && g1.R.gobelets === undefined && g1.R.pile === undefined,
        "🔑 un score refusé (sans jeton) quitte la file (plus renvoyé en boucle) mais reste gardé sur l'appareil ; le record de l'appareil repart de celui du serveur (aucun)", { f1, g1 });
      { const n0 = envois.filter(c => c.op === "score").length; await p.evaluate(() => envoyerFileAvent()); await p.waitForTimeout(800);
        ok(envois.filter(c => c.op === "score").length === n0, "🔑 il n'est plus renvoyé ensuite", envois.length - n0); }
      // b · une vraie partie : « Jouer » demande un jeton, le record part avec jeton et durée, il est accepté
      await p.evaluate(() => { stock.set("versus.aventFile", "{}"); stock.set("versus.aventRecords", "{}"); stock.set("versus.aventGardes", "{}"); ouvrirAvent(); ouvrirCaseAvent(21); }); await p.waitForTimeout(1500);
      await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(800);
      const deb = envois.filter(c => c.op === "debut");
      ok(deb.length === 1 && deb[0].jeu === "gobelets", "🔑 « Jouer » demande un jeton de départ au serveur (op debut, ce jeu)", deb);
      await p.waitForFunction(() => { const c = document.querySelector(".av-case"); const G = c && c.jeu && c.jeu.etat(); return G && G.s.ph === "choix"; }, null, { timeout: 20000 });
      await p.evaluate(() => { const c = document.querySelector(".av-case"), G = c.jeu.etat(); G.J.toucher(G, [70, 160, 250][G.s.pos[(G.s.cad + 1) % 3]], 240, "down"); });   // le mauvais bonnet : 0 manche, partie finie
      await p.waitForTimeout(3500);
      const env = envois.filter(c => c.op === "score" && c.jeu === "gobelets").pop() || {};
      ok(typeof env.jeton === "string" && env.jeton.length === 16 && typeof env.duree === "number" && env.duree > 1 && env.jetons === 1, "🔑 le score part avec son jeton, la durée de la partie et « jetons: 1 » (l'appli connaît les jetons)", { jeton: env.jeton, duree: env.duree, jetons: env.jetons });
      ok(ecrits().some(l => l[0] === "gobelets" && l[1] === 0) && !(await p.evaluate(() => fileAvent().gobelets)), "🔑 une vraie partie (avec jeton) : acceptée par le serveur, la file est vide", ecrits());
      await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
      // c · une partie toute courte (pile ratée aussitôt) : le jeton arrive après la fin, il rejoint le record
      await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(4); }); await p.waitForTimeout(1200);
      await p.click(".av-case [data-avj='go']"); await p.waitForFunction(() => { const c = document.querySelector(".av-case"), G = c && c.jeu && c.jeu.etat(); return G && G.enJeu; }, null, { timeout: 5000 });   // v21.86 : la partie attend le jeton (3 s au plus)
      await p.evaluate(() => { const c = document.querySelector(".av-case"), G = c.jeu.etat(); G.s.c.x = 300; G.J.toucher(G, 160, 200, "down"); });
      await p.waitForTimeout(3000);
      ok(ecrits().some(l => l[0] === "pile" && l[1] === 0) && !(await p.evaluate(() => fileAvent().pile)), "🔑 partie finie avant l'arrivée du jeton : il rejoint son record, accepté", ecrits());
      await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
      // d · (relecture) un record parti sans jeton (30, refusé), puis une vraie partie meilleure que le serveur (0) mais moins bonne que 30 : elle part comme record
      await p.evaluate(() => { const R = recordsAvent(); R.pile = 30; stock.set("versus.aventRecords", JSON.stringify(R)); mettreEnFileAvent("pile", 30, "", { pid: "horsreseau", j: "", d: 60 }); }); await p.waitForTimeout(2000);
      const d1 = await p.evaluate(() => ({ f: fileAvent().pile, g: aventGardes().pile, r: recordsAvent().pile }));
      ok(!d1.f && d1.g === 30 && d1.r === 0, "🔑 record envoyé sans jeton (30) : refusé, gardé affiché sur l'appareil, record de l'appareil = celui du serveur (0)", d1);
      srv.occupe = 1; const nd = envois.filter(c => c.op === "debut").length;
      await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(4); }); await p.waitForTimeout(1200);
      const avantJeu = await p.evaluate(() => document.querySelector(".av-case .avj-rec").textContent);
      await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(2500);
      ok(envois.filter(c => c.op === "debut").length - nd === 2, "🔑 serveur occupé à la demande de jeton : un seul réessai", envois.filter(c => c.op === "debut").length - nd);
      await p.evaluate(() => { const c = document.querySelector(".av-case"), G = c.jeu.etat(); G.score = 12; G.finir(); }); await p.waitForTimeout(3000);
      const e12 = envois.filter(c => c.op === "score" && c.jeu === "pile").pop() || {}, fin = await p.evaluate(() => document.querySelector(".av-case .avj-rec").textContent);
      ok(e12.score === 12 && typeof e12.jeton === "string" && e12.jeton.length === 16 && ecrits().some(l => l[0] === "pile" && l[1] === 12) && !(await p.evaluate(() => fileAvent().pile)),
        "🔑 puis une partie à 12 (mieux que le serveur, moins bien que 30) part comme record et est acceptée", { e12, ecrits: ecrits() });
      const rx = /Gardé sur ton téléphone \(pas compté\) : 30 cadeaux/; ok(rx.test(avantJeu) && rx.test(fin) && /Ton record : 0/.test(avantJeu), "🔑 le score refusé (30) reste affiché : « 📱 Gardé sur ton téléphone (pas compté) : 30 cadeaux »", { avantJeu, fin });
      await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
      ok(/op: "debut", jeu: id \}, 25000\)/.test(fs.readFileSync(path.join(__dirname, "../js/10-avent.js"), "utf8")), "🔑 la demande de jeton attend 25 s (au lieu de 15)");
      toutesErr.push(...err); await ctx.close(); } }

  ok(!toutesErr.length, "0 erreur JS", toutesErr);
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
