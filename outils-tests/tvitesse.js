/* Test (14/12/2026) · ⏱️ VITESSE : tout s'affiche depuis le téléphone, le serveur met à jour derrière ; Google qui échoue → réessai discret ;
   une écriture réessayée ne compte qu'une fois. Faux serveur Google (fausses données, jamais les vraies) : lent (15 s, 25 s) ou en panne.
   Vérifie :
   1. avec la copie du téléphone (vieille de 3 h) et un serveur qui répond en 15 s : le classement est à l'écran en moins de 1,5 s, une pastille discrète
      « 🕓 Mis à jour · il y a 3 h » le dit pendant l'attente, puis les données du serveur arrivent et la pastille disparaît ;
   2. serveur à 25 s : l'appli attend (la copie est à l'écran) au lieu de couper à 20 s et de tout reposer ;
   3. Google en panne (page d'erreur) 3 fois de suite : la copie reste à l'écran (« 📴 Hors ligne · il y a 3 h »), l'appli réessaie toute seule,
      de plus en plus espacé, et se met à jour sans que personne ne touche rien ;
   4. écritures : avec un serveur qui reconnaît les envois réessayés (« rejeu »), une écriture dont la réponse se perd est renvoyée AVEC LE MÊME
      identifiant et le faux serveur ne la compte qu'une fois ; serveur d'avant (sans « rejeu ») : une écriture n'est jamais renvoyée toute seule
      (sauf « occupé », où le serveur n'a rien fait) ; une lecture l'est ; une action de gestion (code) jamais ;
   5. copie trop grosse pour le téléphone : rien ne casse (copie allégée), 0 erreur JS ; 390 px clair et sombre (captures).
   Mesures AVANT (origin/main, servi à part si AVANT=port est donné) / APRÈS.
   Lancer depuis la racine : python3 -m http.server 8784 &  puis  PORT=8784 node outils-tests/tvitesse.js   (AVANT=8785 pour comparer, CAPTURES=dossier) */
const { chromium, donnees } = require("./tmj-commun.js"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8784, AVANT = process.env.AVANT, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "vitesse"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const QUAND = "2026-12-14T19:00:00";
const DATA = (rejeu, tag) => { const d = donnees({ role: "perso", nom: "Kévin" }, 202611); if (rejeu) d.rejeu = 1; d.genere = "2026-12-14T19:00:00"; if (tag) d.majTexte = tag; return d; };
/** o.delai : ms avant chaque réponse ; o.pannes : nombre de lectures du classement (demarrage/data) qui reçoivent une page d'erreur Google ; o.rejeu ; o.copie (âge en ms ou null) */
async function ouvrir(b, port, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date(QUAND) }); await p.clock.resume();
  const t0 = Date.now(), FAITS = new Map(), etat = { pannes: o.pannes || 0, ecritures: 0, ecr: o.ecr || {} };
  await p.route("https://script.google.com/**", async r => {
    const c = JSON.parse(r.request().postData() || "{}"), e = { a: c.action + (c.op ? ":" + c.op : ""), rid: c.rid, dep: Date.now() - t0 }; req.push(e);
    const classement = c.action === "demarrage" || c.action === "data";
    if (classement) await new Promise(x => setTimeout(x, o.delai || 300));
    if (classement && etat.pannes > 0) { etat.pannes--; e.panne = true; return r.fulfill({ status: 200, contentType: "text/html", body: "<html><body>Google Apps Script : erreur temporaire (inventée)</body></html>" }).catch(() => {}); }
    let rep;
    if (c.action === "demarrage") rep = { ok: true, version: 188, demarrage: true, parts: { data: DATA(o.rejeu, "SERVEUR") } };
    else if (c.action === "data") rep = DATA(o.rejeu, "SERVEUR");
    else if (c.action === "bug" || c.action === "genererCode" || c.action === "tresors") {
      const plan = (etat.ecr[c.action] || []).shift() || "ok";
      if (plan === "occupe") rep = { ok: false, erreur: "occupe", message: "Le fichier est occupé (test)." };
      else {
        // le faux serveur fait l'écriture… sauf s'il reconnaît le rid (comme versus/API.js, vitesse du 14/12/2026)
        if (c.action !== "tresors") { if (o.rejeu && c.rid && FAITS.has(c.rid)) rep = Object.assign({ rejoue: 1 }, FAITS.get(c.rid)); else { etat.ecritures++; rep = { ok: true, n: etat.ecritures }; if (o.rejeu && c.rid) FAITS.set(c.rid, rep); } }
        else rep = { ok: true, tresors: [], trouves: [], total: 0 };
        if (plan === "perdue") return r.fulfill({ status: 200, contentType: "text/html", body: "<html>erreur Google (inventée)</html>" }).catch(() => {});   // l'écriture a eu lieu, la réponse est perdue
      }
    }
    else rep = { ok: true, ouvert: false };
    e.fin = Date.now() - t0; r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }).catch(() => {});
  });
  await p.addInitScript(([copie, age, enorme]) => {
    for (const k of ["tuto1", "bullePortrait", "chauffe1", "chauffeFete", "saison1", "q3dAffichette", "ecurieTeaser", "aventVies", "aventRepart", "ecuBandeau", "lutinVu", "portraitOu", "accVu"]) localStorage.setItem("versus." + k, "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.vue", "classement"); localStorage.setItem("versus.exclVus", "[]"); window.VER_SON_OFF = true;
    if (copie) { localStorage.setItem("versus.cache", copie); if (age !== null) localStorage.setItem("versus.cacheT", String(Date.now() - age)); }
    if (enorme) { try { for (let i = 0; i < 400; i++) localStorage.setItem("test.remplissage" + i, "x".repeat(12000)); } catch (e) { /* plein */ } }
    window.__T = {}; const t0 = performance.now(), note = (k, c) => { try { if (!window.__T[k] && c()) window.__T[k] = Math.round(performance.now() - t0); } catch (e) { /* pas encore là */ } };
    setInterval(() => {
      note("copie", () => D && SOURCE === "cache" && document.querySelector("#v-classement").textContent.includes("Clément"));
      note("pastille", () => { const s = document.querySelector("#sous-titre"); return s && !s.hidden && /il y a/.test(s.textContent) ? (window.__PAST = s.textContent) : false; });
      note("horsligne", () => { const s = document.querySelector("#sous-titre"); return s && !s.hidden && /Hors ligne/.test(s.textContent) && /il y a/.test(s.textContent) ? (window.__HORS = s.textContent) : false; });
      note("serveur", () => D && SOURCE === "api" && D.majTexte === "SERVEUR" && document.querySelector("#v-classement").textContent.includes("Clément"));
    }, 25);
  }, [o.copie === undefined ? null : JSON.stringify(DATA(false, "COPIE")), o.copie === undefined ? null : o.copie, !!o.enorme]);
  await p.goto("http://localhost:" + port + "/index.html");
  return { ctx, p, err, req, etat };
}
const sec = ms => ms === undefined ? "jamais" : (ms / 1000).toFixed(1).replace(".", ",") + " s";
const attendre = async (p, cond, max) => { const t = Date.now(); while (Date.now() - t < max) { if (await p.evaluate(cond).catch(() => false)) return true; await p.waitForTimeout(200); } return false; };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), TAB = [];
  const versions = [["APRÈS", PORT]].concat(AVANT ? [["AVANT", AVANT]] : []);
  for (const [nom, port] of versions) {
    /* 1. serveur à 15 s, copie de 3 h */
    { const P = await ouvrir(b, port, { delai: 15000, copie: 3 * 3600e3, rejeu: true }); await attendre(P.p, () => window.__T.serveur, 22000); const T = await P.p.evaluate(() => window.__T), past = await P.p.evaluate(() => window.__PAST || "");
      TAB.push([nom, "copie 3 h · serveur 15 s", T.copie, T.serveur]);
      if (nom === "APRÈS") {
        ok(T.copie !== undefined && T.copie < 1500, "serveur 15 s : le classement (copie du téléphone) est à l'écran en " + sec(T.copie) + " (< 1,5 s)", T);
        ok(/il y a 3 h/.test(past) && /Mis à jour/.test(past), "serveur 15 s : pastille discrète « " + past.replace(/\n/g, " · ") + " » pendant l'attente", past);
        ok(T.serveur !== undefined && T.serveur < 17500, "serveur 15 s : les données du serveur remplacent la copie à " + sec(T.serveur), T);
        ok(await P.p.evaluate(() => document.querySelector("#sous-titre").hidden), "données à jour : plus de pastille");
        ok(P.req.filter(x => x.a === "demarrage" || x.a === "data").length === 1, "une seule question au serveur (pas de 2e en parallèle)", P.req.map(x => x.a));
        await P.p.evaluate(() => { localStorage.setItem("versus.cacheT", String(Date.now() - 3 * 3600e3)); SOURCE = "cache"; EN_CHARGEMENT = true; afficherTout(); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .toast").forEach(x => x.remove()); });
        await P.p.screenshot({ path: OUT + "/pastille-clair.png", clip: { x: 0, y: 0, width: 390, height: 300 } });
        ok(!P.err.length, "serveur 15 s : 0 erreur JS", P.err.slice(0, 3)); }
      await P.ctx.close(); }
    /* 2. serveur à 25 s */
    { const P = await ouvrir(b, port, { delai: 25000, copie: 3 * 3600e3, rejeu: true }); await attendre(P.p, () => window.__T.serveur, 52000); const T = await P.p.evaluate(() => window.__T);
      TAB.push([nom, "copie 3 h · serveur 25 s", T.copie, T.serveur]);
      if (nom === "APRÈS") { ok(T.copie < 1500 && T.serveur !== undefined && T.serveur < 27500, "serveur 25 s : copie en " + sec(T.copie) + ", données du serveur à " + sec(T.serveur) + " (avant : coupé à 20 s, tout reposé)", T);
        ok(P.req.filter(x => x.a === "demarrage" || x.a === "data").length === 1, "serveur 25 s : une seule question (on attend au lieu de couper)", P.req.map(x => x.a + " " + sec(x.dep)));
        ok(!P.err.length, "serveur 25 s : 0 erreur JS", P.err.slice(0, 3)); }
      await P.ctx.close(); }
    /* 3. Google en panne 3 fois */
    { const P = await ouvrir(b, port, { delai: 300, pannes: 3, copie: 3 * 3600e3, rejeu: true }); await attendre(P.p, () => window.__T.serveur, 30000); const T = await P.p.evaluate(() => window.__T), hors = await P.p.evaluate(() => window.__HORS || "");
      const q = P.req.filter(x => x.a === "demarrage" || x.a === "data");
      TAB.push([nom, "copie 3 h · Google en panne ×3", T.copie, T.serveur]);
      if (nom === "APRÈS") {
        ok(T.copie < 1500, "panne : la copie est à l'écran en " + sec(T.copie), T);
        ok(/Hors ligne/.test(hors) && /il y a 3 h/.test(hors), "panne : pastille « " + hors.replace(/\n/g, " · ") + " »", hors);
        ok(T.serveur !== undefined, "panne ×3 : l'appli se remet à jour toute seule à " + sec(T.serveur) + " (" + q.length + " essais : " + q.map(x => sec(x.dep)).join(", ") + ")", q.map(x => x.a + " " + sec(x.dep)));
        const ecarts = q.slice(1).map((x, i) => x.dep - q[i].dep); ok(ecarts.length >= 3 && ecarts[2] > ecarts[1] && ecarts[1] >= 4500, "panne : essais de plus en plus espacés (" + ecarts.map(sec).join(", ") + ")", ecarts);
        await P.p.waitForTimeout(6000); ok(P.req.filter(x => x.a === "demarrage" || x.a === "data").length === q.length, "une fois à jour : plus aucun réessai");
        ok(!P.err.length, "panne : 0 erreur JS", P.err.slice(0, 3)); }
      await P.ctx.close(); }
    /* sans copie (premier lancement), serveur 15 s : rien à montrer avant le serveur (mesure seulement) */
    { const P = await ouvrir(b, port, { delai: 15000, rejeu: true }); await attendre(P.p, () => window.__T.serveur, 22000); const T = await P.p.evaluate(() => window.__T);
      TAB.push([nom, "sans copie · serveur 15 s", T.copie, T.serveur]); if (nom === "APRÈS") ok(T.serveur < 17500 && !P.err.length, "premier lancement, serveur 15 s : classement à " + sec(T.serveur) + ", 0 erreur JS", T); await P.ctx.close(); }
  }
  /* 4. écritures réessayées */
  { const P = await ouvrir(b, PORT, { delai: 200, copie: 600e3, rejeu: true, ecr: { bug: ["perdue", "ok"] } }); await attendre(P.p, () => window.__T.serveur, 8000); await P.p.waitForTimeout(1500);
    const r = await P.p.evaluate(() => posterAdmin({ action: "bug", texte: "test inventé" })), w = P.req.filter(x => x.a === "bug");
    ok(r.ok === true && w.length === 2 && w[0].rid && w[0].rid === w[1].rid, "écriture dont la réponse se perd : renvoyée en silence avec le MÊME identifiant (" + (w[0] && w[0].rid) + ")", { r, w });
    ok(P.etat.ecritures === 1 && r.rejoue === 1, "le faux serveur ne l'a comptée qu'UNE fois (réponse du 1er envoi rejouée)", { ecritures: P.etat.ecritures, r });
    P.etat.ecr.bug = ["ok"]; const r2 = await P.p.evaluate(() => posterAdmin({ action: "bug", texte: "autre" })), w2 = P.req.filter(x => x.a === "bug");
    ok(r2.ok && w2.length === 3 && w2[2].rid !== w2[0].rid && P.etat.ecritures === 2, "un nouvel envoi a un nouvel identifiant (compté)");
    P.etat.ecr.genererCode = ["perdue", "ok"]; const g = await P.p.evaluate(() => posterAdmin({ action: "genererCode", personne: "Kévin" })), wg = P.req.filter(x => x.a === "genererCode");
    ok(g.ok === false && wg.length === 1 && !wg[0].rid, "action de gestion (nouveau code) : jamais renvoyée toute seule", wg);
    ok(!P.err.length, "écritures : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  { const P = await ouvrir(b, PORT, { delai: 200, copie: 600e3, rejeu: false, ecr: { bug: ["perdue"] } }); await attendre(P.p, () => window.__T.serveur, 8000);
    const r = await P.p.evaluate(() => posterAdmin({ action: "bug", texte: "test" })), w = P.req.filter(x => x.a === "bug");
    ok(r.ok === false && w.length === 1 && !w[0].rid && P.etat.ecritures === 1, "serveur d'avant (sans « rejeu ») : une écriture dont la réponse se perd n'est PAS renvoyée (jamais deux fois)", w);
    P.etat.ecr.bug = ["occupe", "ok"]; const o2 = await P.p.evaluate(() => posterAdmin({ action: "bug", texte: "occupé" })), wo = P.req.filter(x => x.a === "bug");
    ok(o2.ok === true && wo.length === 3 && P.etat.ecritures === 2, "« occupé » (le serveur n'a rien fait) : renvoyée en silence, comptée une fois", { o2, n: wo.length, e: P.etat.ecritures });
    await P.p.waitForTimeout(1500); const avT = P.req.filter(x => x.a === "tresors").length; P.etat.ecr.tresors = ["perdue", "ok"]; const t = await P.p.evaluate(() => posterAdmin({ action: "tresors", chrono: 1 })), wt = P.req.filter(x => x.a === "tresors").slice(avT);
    ok(t.ok === true && wt.length === 2, "une lecture (trésors) dont la réponse se perd : relue en silence", wt);
    ok(!P.err.length, "serveur d'avant : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  /* 5. téléphone plein : la copie ne casse rien */
  { const P = await ouvrir(b, PORT, { delai: 300, copie: 600e3, rejeu: true, enorme: true, sombre: true }); await attendre(P.p, () => window.__T.serveur, 8000); const T = await P.p.evaluate(() => window.__T);
    ok(T.serveur !== undefined && !P.err.length, "téléphone presque plein : données affichées, 0 erreur JS", P.err.slice(0, 3));
    await P.p.evaluate(() => { localStorage.setItem("versus.cacheT", String(Date.now() - 26 * 3600e3)); SOURCE = "cache"; EN_CHARGEMENT = false; afficherTout(); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .toast").forEach(x => x.remove()); });
    const txt = await P.p.evaluate(() => document.querySelector("#sous-titre").textContent);
    ok(/Hors ligne/.test(txt) && /il y a 26 h/.test(txt), "hors ligne, copie d'hier : « " + txt.replace(/\n/g, " · ") + " »", txt);
    await P.p.screenshot({ path: OUT + "/pastille-sombre.png", clip: { x: 0, y: 0, width: 390, height: 300 } });
    const deb = await P.p.evaluate(() => { const s = document.querySelector("#sous-titre").getBoundingClientRect(); return s.right <= 390 && s.left >= 0; }); ok(deb, "390 px : la pastille tient dans l'écran");
    await P.ctx.close(); }
  console.log("\nTemps d'affichage (classement) :");
  console.log("version  scénario                          copie du téléphone   données du serveur");
  TAB.forEach(([v, s, c, d]) => console.log(v.padEnd(8) + " " + s.padEnd(34) + " " + sec(c).padEnd(20) + " " + sec(d)));
  console.log("Captures : " + OUT);
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON :\n- " + ko.join("\n- ") : "\nTout est OUI.");
  process.exit(ko.length ? 1 : 0);
})();
