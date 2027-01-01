/* Test (02/12/2026, v21.64) · 🪱 « Chevaucher le ver » en 2D, mini-jeu de JANVIER 2027 (js/12-ver.js, peintre « ver » de js/9-minijeux.js, chargerJeuVer de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. décembre 2026, un joueur : rien du ver (ni fichier chargé, ni carte, ni entrée, ni demande) ; même en forçant, rien ne s'ouvre ;
   2. janvier 2027, Kévin : la carte du mois (bouton, Baron, tableau avec les essais ✋), la pastille, « rejoue autant que tu veux » ; l'entrée du Podium ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu (rien ne tourne sur l'accueil) : le geste, la règle du serveur, les fantômes (mon record venu du serveur, Clément ; jamais moi parmi les amis) ;
      « Chevaucher le ver » : départ noté, 3·2·1 ; le doigt (la souris) guide la tête ; un rocher = +1 s (plus en fin de course) ; une proie avalée = élan, le ver s'allonge et s'épaissit ;
      l'Épice ; 3 proies d'affilée = la frénésie (×1,6, bien visible) ; frénésie = secousse et grondement ; l'alerte du ver géant (ver v2, 04/12/2026) ;
   4. fluidité (processeur normal puis ralenti ×4) pendant une vraie course ; à l'arrivée : le chrono part avec les gestes et le départ, et le moteur rejoue
      EXACTEMENT ce chrono ; la carte est redemandée ; l'écran de fin (record, Baron, ✋ essais) ;
   5. pause quand on quitte l'appli (rien ne tourne), ✕ en pleine course (abandon, rien n'est envoyé), bouton retour, départ refusé, paysage « Tourne ton téléphone » ;
   6. aperçu admin (décembre 2026) : fantômes inventés, RIEN n'est envoyé ; « moins d'animations » : ni secousse ni grondement ;
   7. aucun accès de test chez un joueur ; 0 erreur JS partout.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tver.js  (PORT=…, CAPTURES=…, FINAL=dossier des 3 captures, RAPIDE=1 : fluidité plus courte) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ver"); fs.mkdirSync(OUT, { recursive: true });
const FINAL = process.env.FINAL || OUT; fs.mkdirSync(FINAL, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const CONTENU = { ico: "🪱", titre: "EXEMPLE ver", but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🪱", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] };
const etatVer = (fait, moi) => ({ fait, jour: 5, scene: {}, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: moi ? moi : "—" }],
  commun: { ico: "👹", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false },
  tableau: [{ nom: "Clément", val: 75, txt: "1:15,0 · ⚔️ 125", essais: 7 }, { nom: "Devlin", val: 90, txt: "1:30,0 · ⚔️ 50", essais: 1 }].concat(moi ? [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE", essais: 3 }] : []) });
const mjEtat = (mois, fait, moi) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202701, ouvert: mois >= 202701, id: "ver", univers: "silverstone", ico: "🪱", titre: "EXEMPLE" }],
  courant: mois === 202701 ? { mois: 202701, id: "ver", univers: "silverstone", type: "ver", contenu: CONTENU, recompense: REC, etat: etatVer(fait, moi) } : null, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
let FANT = null;   // les fantômes du faux serveur : de vraies courses jouées par les pilotes automatiques (préparées dans une page, une fois)
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { coups: [], etat: 0, fant: 0, mj: 0, js: 0, debuts: 0, pauses: [], ordre: [] };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/12-ver\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202701, id: "ver", univers: "silverstone", type: "ver", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: Object.assign(etatVer(false, null), { tableau: [{ nom: "Pilote A", val: 70, txt: "1:10,0 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi) : { ok: true, ouvert: false }); }
    if (c.action === "ver") {
      if (c.op === "pause" || c.op === "reprise" || c.op === "coup") recus.ordre.push(c.op);
      if (c.op === "pause" || c.op === "reprise") { recus.pauses.push({ op: c.op, depart: c.depart, pas: c.pas, cle: c.cle });   // ⏸ 15/12/2026 : pauses notées par le serveur
        return o.pauseKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE pause refusée" }) : rep({ ok: true, pause: c.op === "pause", n: 1, s: 0 }); }
      if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, id: "dep" + recus.debuts }); }
      if (c.op === "coup") { recus.coups.push(c); fait = true; moi = o.srvRecord ? Math.min(o.srvRecord, c.temps) : c.temps; return rep({ ok: true, record: moi === c.temps, message: moi === c.temps ? "EXEMPLE enregistré" : "EXEMPLE ton meilleur reste", chrono: c.temps, mois: 202701, ouvert: true, pvMax: 600, pv: 300, battu: false, mesEssais: 4,
        coups: NOMS.map(n => ({ nom: n, t: n === "Clément" ? 75 : n === "Kévin" ? moi : null, d: n === "Clément" ? 125 : n === "Kévin" ? Math.round(Math.min(200, Math.max(20, (100 - moi) * 5))) : 0, essais: n === "Kévin" ? 4 : n === "Clément" ? 7 : 0 })) }); }
      recus.etat++; if (c.fantomes) recus.fant++;
      return rep({ ok: true, ouvert: true, mois: 202701, pvMax: 480, pv: 355, battu: false, mesEssais: fait ? 4 : 3, coups: NOMS.map(n => ({ nom: n, t: n === "Clément" ? 75 : n === "Kévin" && o.srvRecord ? o.srvRecord : null, d: n === "Clément" ? 125 : n === "Kévin" && o.srvRecord ? 200 : 0, essais: n === "Clément" ? 7 : 0 })),
        fantomes: c.fantomes ? FANT.amis : undefined, monFantome: c.fantomes && o.srvRecord ? Object.assign({}, FANT.moi, { t: o.srvRecord }) : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].includes(c.action)) return rep({ ok: true, ouvert: false });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.VER_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); stock.set("versus.podMode", "jeux"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
const etat = p => p.evaluate(() => { const J = __VER(), S = J && J.S; return S && { etat: J.etat, s: S.etat, n: S.n, nc: S.nc, hx: S.hx, chocs: S.chocs, manges: S.manges, epice: S.epice, elan: S.elan, fren: S.fren, frenesies: S.frenesies, fin: S.fin, chrono: S.chrono, raf: J.raf, dist: S.dist }; });

(async () => {
  const b = await chromium.launch({ args: ["--enable-precise-memory-info"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // les fantômes du faux serveur : de vraies courses jouées par les pilotes automatiques (mon record : « parfait » ; Clément : « bon » ; Kévin parmi les amis : à ignorer)
  { const pg = await (await b.newContext()).newPage(); await pg.goto("http://localhost:" + PORT + "/version.js"); await pg.setContent("<!doctype html><body></body>"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/12-ver.js" });
    FANT = await pg.evaluate(() => { const f = n => { const s = __VER_SIM(n); return { t: s.chrono, f: s.f, b: s.b }; }; return { moi: f("parfait"), amis: [Object.assign({ nom: "Clément" }, f("bon")), Object.assign({ nom: "Devlin" }, f("bon")), Object.assign({ nom: "Kévin" }, f("moyen"))] }; });
    await pg.context().close(); }

  // 1. décembre 2026 : rien du ver pour un joueur
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-15T10:00:00", session: joueur, jusqua: 202611 });
    await allerCourse(p); await p.evaluate(() => { ETAT.podium = "defis"; garder(); rendreTrophees(); }); await p.waitForTimeout(800);
    ok(recus.js === 0 && !(await p.$(".ver-bloc, [data-mj-ver]")) && await p.evaluate(() => typeof window.ouvrirVer !== "function"), "décembre 2026, joueur : le fichier du ver n'est pas chargé, ni carte, ni entrée", recus);
    ok(recus.etat === 0 && recus.debuts === 0 && recus.coups.length === 0, "décembre : rien n'est demandé ni envoyé au sujet du ver");
    await p.addScriptTag({ url: "http://localhost:" + PORT + "/js/12-ver.js" }); await p.evaluate(() => { window.__VER_SANS_ENVOI = false; ouvrirVer(); }); await p.waitForTimeout(300);
    ok(!(await p.$(".ver-ov")) && !(await p.$(".ver-bloc")), "décembre : même en chargeant le fichier et en forçant ouvrirVer(), rien ne s'ouvre pour un joueur");
    ok(!err.length, "décembre : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  // 2. janvier : la carte du mois, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-05T10:00:00", session: joueur, jusqua: 202612, mois: 202701, sombre });
    await allerCourse(p);
    const carte = await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-ver:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".mj-tab"); if (t) t.open = true;
      return { bouton: !!c.querySelector("[data-mj-ver]"), baron: !!c.querySelector(".mj-commun .jauge"), tab: !!t, essais: (t || {}).textContent || "", deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1 }; });
    ok(carte && carte.bouton && carte.baron && carte.tab && /7 essais/.test(carte.essais), "5/01, " + (sombre ? "sombre" : "clair") + " : la carte du ver (bouton « Chevaucher le ver », jauge du Baron, tableau avec les essais ✋)", carte);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte);
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/0-carte-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) {
      await p.screenshot({ path: FINAL + "/1-carte-du-mois-390.png" });
      ok(await p.evaluate(() => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore couru : la pastille du mini-jeu est là");
      { const pts = await p.evaluate(() => { const L = {}; for (const m of ["bourse", "jeux"]) { jxChoisir(m); ETAT.podium = "gp"; rendreTrophees(); majPastilleMJ(); const j = document.querySelector(".jx-switch .jx-pas"); L[m] = { course: !!document.querySelector(".pod-tabs [data-pod='gp'] .pastille"), jeux: !!j && !j.hidden, page: !!document.querySelector(m === "bourse" ? ".pod-tabs [data-pod='gp']" : ".jx-tabs") }; } return L; });
        ok(pts.bourse.page && pts.jeux.page && !pts.bourse.course && pts.bourse.jeux && pts.jeux.jeux, "grand jeu pas encore joué : le point rouge est sur 🎮 Jeux, pas sur 🏁 Course", pts); }
      const rv = await p.evaluate(() => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux » (pas « un geste par jour »)", rv.slice(-160));
      await p.evaluate(() => { ETAT.podium = "defis"; garder(); rendreTrophees(); }); await p.waitForTimeout(1200);
      const ent = await p.evaluate(() => { const e = document.querySelector("#v-trophees .ver-bloc"); if (!e) return e; const h = e.getBoundingClientRect().height; e.querySelector(".vb-entree").click(); const o = document.querySelector(".vb-ov"), t = e.innerText + " " + o.innerText + " HAUT" + (h <= 80 ? "OK" : h); o.remove(); return t.replace(/\s+/g, " "); });
      ok(ent && /HAUTOK/.test(ent) && !/Chevaucher le ver/.test(ent) && /331 \/ 392/.test(ent) && /Ta part compte jusqu'à 61 aujourd'hui, 122 dès le 10 \(le Baron ne peut pas tomber avant le 8\)/.test(ent) && /L.objectif est compté pour 4 pilotes : un absent ne bloque pas les autres\./.test(ent) && !/compté sans/.test(ent) && /Chacun doit apporter au moins 10 %/.test(ent) && !/admin|inventés/.test(ent), "janvier : au-dessus de la carte du grand jeu, la vie du Baron en direct, sans 2e bouton « Chevaucher » (v24.78) (le 5 : les 125 dégâts de Clément ne comptent que 61, 331 / 392 ; 4 pilotes pas encore couru, un seul retiré, personne de nommé ; règle B du 15/12/2026 en 8 jours)", ent);
      ok(recus.js === 1, "le fichier du ver se charge une seule fois", recus.js);
    }
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  // 3-4. le jeu (Kévin, janvier) : une vraie course de bout en bout
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-05T10:00:00", session: joueur, jusqua: 202612, mois: 202701 });
    await allerCourse(p);
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click());
    await p.waitForSelector(".ver-ov .ver-go", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(600);
    const intro = await p.evaluate(() => ({ t: (document.querySelector(".ver-carte") || {}).textContent || "", raf: __VER().raf, amis: __VER().G.map(f => f.lab + ":" + f.t) }));
    ok(/Glisse le doigt/.test(intro.t) && /\+1 s/.test(intro.t) && /frénésie/i.test(intro.t) && /🛡️ chemin sûr/.test(intro.t) && /✨ chemin d'Épice/.test(intro.t) && /2\ss gagnées si tu passes sans toucher/.test(intro.t) && /falaise te coûte ≈\s2\ss/.test(intro.t) && !/raccourci/i.test(intro.t) && /ver géant/i.test(intro.t) && /Épice/.test(intro.t) && /Règle EXEMPLE une/.test(intro.t), "l'accueil : le geste, le choc (dès +1 s), la frénésie, les fourches (🛡️ chemin sûr ou ✨ chemin d'Épice : le gain ET le risque, plus jamais « raccourci »), le ver géant, l'Épice, et la règle envoyée par le serveur", intro.t.slice(0, 300));
    ok(intro.raf === 0, "sur l'accueil, rien ne tourne (pas d'animation en boucle)");
    { const best = Math.min(...FANT.amis.map(f => f.t)), qui = FANT.amis.find(f => f.t === best).nom;
      ok(recus.fant >= 1 && intro.amis.length === 1 && intro.amis[0] === "👑 " + qui + " (1er):" + best, "03/12 (Théo) : un seul fantôme d'ami, le 1er du mois (" + qui + ") ; jamais moi parmi les amis (même si le serveur m'envoie)", intro.amis); }
    { const lib = await p.evaluate(() => [...document.querySelectorAll(".ver-carte [data-fant]")].map(b => b.textContent + (b.getAttribute("aria-checked") === "true" ? "*" : "")));
      ok(lib.join("|") === "Les 2*|👑 Le 1er|👻 Mon record|Aucun", "l'accueil propose le choix des fantômes, comme les jeux de Noël : " + lib.join(" · "));
      await p.click(".ver-carte [data-fant='off']"); await p.waitForTimeout(100);
      const z = await p.evaluate(() => ({ n: __VER().G.length, ls: localStorage.getItem("versus.fantMode"), go: !!document.querySelector(".ver-carte .ver-go") }));
      await p.click(".ver-carte [data-fant='2']"); await p.waitForTimeout(100);
      const d = await p.evaluate(() => __VER().G.length);
      ok(z.n === 0 && z.ls === "off" && z.go && d === 1, "« Aucun » : plus aucun fantôme (gardé sur l'appareil, la course ne part pas) ; « Les 2 » les remet", { z, d }); }
    ok(/frappe le Baron Harkonnen/.test(intro.t) && /faites-le tomber pour le trophée/.test(intro.t), "l'accueil parle du Baron (« Ton meilleur chrono du mois frappe le Baron Harkonnen… »)");
    ok(await p.evaluate(() => /🍽️ 0/.test(document.querySelector(".ver-m").textContent) && /🏁/.test(document.querySelector(".ver-barres").textContent)), "le compteur des proies est 🍽️, et un 🏁 attend au bout de la barre de progression");
    await p.screenshot({ path: OUT + "/1-accueil.png" });
    const cadre = await p.evaluate(() => { const c = document.querySelector(".ver-cadre").getBoundingClientRect(), h = document.querySelector(".ver-barres").getBoundingClientRect(); return { top: c.top, bas: h.bottom, w: c.width, h: c.height, bottom: c.bottom }; });
    ok(cadre.top >= cadre.bas && Math.abs(cadre.w / cadre.h - 390 / 640) < .01 && cadre.bottom <= 844, "le désert : un cadre 390 × 640 (la même vue pour tous), sous la barre du chrono (rien ne cache le haut)", cadre);
    await p.click(".ver-go"); await p.waitForTimeout(300);
    ok(recus.debuts === 1, "« Chevaucher le ver » : le départ est noté par le serveur (une demande)", recus.debuts);
    ok((await etat(p)).s === "depart", "3 · 2 · 1 : le ver émerge");
    ok(await p.evaluate(() => [...document.body.children].filter(c => !c.classList.contains("ver-ov") && getComputedStyle(c).display !== "none").length === 0), "pendant le jeu, l'appli est en veille : retirée de l'affichage (rien d'elle ne se redessine)");
    await p.waitForFunction(() => __VER().S.etat === "course", null, { timeout: 6000 });
    // le vrai geste à la souris : la tête suit
    const cv = await (await p.$(".ver-cv")).boundingBox(), x0 = (await etat(p)).hx;
    await p.mouse.move(cv.x + cv.width * .5, cv.y + cv.height * .8); await p.mouse.down(); await p.mouse.move(cv.x + cv.width * .85, cv.y + cv.height * .8, { steps: 8 }); await p.waitForTimeout(700); await p.mouse.up();
    const x1 = (await etat(p)).hx; ok(x1 > x0 + 60, "glisser vers la droite : la tête du ver suit le doigt, avec un peu d'inertie (" + Math.round(x0) + " → " + Math.round(x1) + ")");
    // un rocher droit devant : +1 s (+1,0 à +1,1 s au début de la course) (le « doigt » est commandé, et ses positions sont notées comme de vrais gestes)
    await p.evaluate(() => { const J = __VER(), M = __VER_MOTEUR; let cible = null; J.auto = S => { const hs = M.teteS(S); if (!cible || cible.s < hs - 30) cible = M.P.rocs.find(o => o.s > hs + 150); return [Math.round(cible.x), M.BAS]; }; });
    await p.waitForFunction(() => __VER().S.chocs >= 1, null, { timeout: 15000 }).catch(() => null);
    const ch = await p.evaluate(() => { const J = __VER(), S = J.S; return { chocs: S.chocs, txt: J.textes.map(t => t.t).join(" | "), hud: document.querySelector(".ver-chr").textContent, pen: S.pen }; });
    ok(ch.chocs === 1 && /Rocher ! \+1(,\d)? s/.test(ch.txt) && ch.pen >= 10 && ch.pen <= 12, "un rocher heurté de la tête, au début : « 🪨 Rocher ! +1 s » (le prix monte jusqu'à +2,5 s à la fin)", ch);
    await p.screenshot({ path: OUT + "/2-choc.png" });
    // puis le pilote « gourmand » prend la main (réaction 0,25 s) : proies, Épice, frénésie
    await p.evaluate(() => { window.__VER_PILOTE("gourmand"); window.__FOUGUE = 0; window.__GEANT = false; window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; const J = __VER(); if (J) { __FOUGUE = Math.max(__FOUGUE, J.fougue); if (J.geantVu) __GEANT = true; __SUIVI(J); requestAnimationFrame(f); } }; requestAnimationFrame(f);
      // tout au long de la course : un fantôme est-il passé à l'écran ? les prénoms se chevauchent-ils ? (le fantôme peut être devant ou derrière selon le moment)
      window.__FVU = []; window.__CHEV = { chevauchements: 0, paires: 0, imagesAvecDeuxPrenoms: 0 };
      window.__SUIVI = J => { const u = J.S.nc / 120 / .2; for (const F of J.G) { const i = Math.min(F.p.length / 2 - 1, Math.floor(u)), y = 640 - (F.p[2 * i + 1] - J.S.dist); if (y > -60 && y < 700 && !__FVU.includes(F.lab)) __FVU.push(F.lab); }
        const E = J.etiquettes || []; if (E.length > 2) __CHEV.imagesAvecDeuxPrenoms++;
        for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const a = E[i], c = E[j], ox = Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0), oy = Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0); __CHEV.paires++; if (ox > 0 && oy > 0) __CHEV.chevauchements++; } }; });
    await p.waitForFunction(() => __VER().S.manges >= 1, null, { timeout: 25000 }).catch(() => null);
    const av = await p.evaluate(() => { const J = __VER(); return { manges: J.S.manges, txt: J.textes.map(t => t.t).join(" | "), elan: J.S.elan }; });
    ok(av.manges >= 1 && /avalée? !/.test(av.txt), "une proie Harkonnen avalée : « … avalé ! », de l'élan, le ver s'allonge et s'épaissit", av);
    const mesurer = t0 => p.evaluate(t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length; return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: +__VER().qual.toFixed(2), coutMs: +__VER().cout.toFixed(2) }; }, t0);
    const depart = () => p.evaluate(() => (__IPS.length = 0, performance.now()));
    const D1 = RAPIDE ? 8000 : 14000;
    let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
    ok(m1.ips >= 55 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s de course) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(m2.ips >= 45 && m2.lents <= m2.images * .1, "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
    console.log("   IPS " + JSON.stringify({ normal: m1.ips, x4: m2.ips }));
    // la frénésie (3 proies d'affilée sans choc), avec les fantômes à l'écran (capture)
    await p.waitForFunction(() => { const J = __VER(); return J.frenVue && J.S.fren > 60 && J.S.fren < 220; }, null, { timeout: 60000 }).catch(() => null);   // au milieu de la frénésie : le ver a eu le temps d'accélérer
    const cb = await p.evaluate(() => { const J = __VER(), S = J.S, fr = J.o.querySelector(".ver-fr"), em = J.o.querySelector(".ver-elan em"), r = fr.getBoundingClientRect();
      return { fren: S.fren, frenesies: S.frenesies, classe: J.o.classList.contains("fren"), points: fr.dataset.n, em: em.textContent, epice: S.epice, manges: S.manges, v: Math.round(S.v), dans: r.left >= 0 && r.right <= innerWidth && r.width > 0 }; });
    await p.screenshot({ path: FINAL + "/2-en-course-fantome-frenesie-390.png" });
    ok(cb.fren > 0 && cb.frenesies >= 1 && cb.classe && cb.points === "3" && /×1,6/.test(cb.em), "3 proies d'affilée sans choc : la FRÉNÉSIE se voit (cadre qui pulse, 3 points allumés, « 🔥 ×1,6 » dans la barre d'élan, grand libellé sur le désert)", cb);
    ok(cb.v > 420 && cb.dans && cb.epice >= 1, "pendant la frénésie le ver fonce (" + cb.v + " u/s) ; les 3 points restent dans l'écran à 390 px ; l'Épice ramassée (" + cb.epice + ")", cb);
    // les fantômes et leurs prénoms : vérifiés à l'arrivée sur toute la course (__SUIVI, image par image)
    // l'arrivée : le chrono part avec les gestes
    await p.waitForFunction(() => __VER().S.fin, null, { timeout: 90000 }).catch(() => null);
    const fm = await p.evaluate(() => ({ fougue: __FOUGUE, geant: __GEANT }));
    const vis = await p.evaluate(() => __FVU.slice()), chev = await p.evaluate(() => __CHEV);
    ok(vis.length >= 1, "les fantômes argentés courent avec moi, leur prénom au-dessus (vus à l'écran : " + vis.join(", ") + ")", vis);
    ok(chev.chevauchements === 0 && chev.paires > 0, "le prénom du fantôme ne chevauche jamais rien (ni la tête du ver, ni un autre prénom), sur toute la course", chev);
    ok(fm.fougue > .2, "frénésie : l'écran tremble et le désert gronde (intensité " + fm.fougue.toFixed(2) + ")");
    ok(fm.geant, "le ver géant traverse le chemin : l'alerte « ⚠️ Le ver géant traverse ! » s'affiche avant qu'il n'arrive");
    for (let i = 0; i < 40 && !recus.coups.length; i++) await p.waitForTimeout(250);
    const c = recus.coups[0] || {}, S = await etat(p), rej = await p.evaluate(g => { const R = __VER_MOTEUR.rejouer(g || "", 1e7); return R && { chrono: R.chrono, chocs: R.chocs, manges: R.manges }; }, c.gestes);
    ok(recus.coups.length === 1 && c.temps === S.chrono && c.depart === "dep1" && c.mois === 202701 && /^[A-Za-z0-9_-]+$/.test(c.gestes || "") && rej && rej.chrono === c.temps && rej.chocs === S.chocs && rej.manges === S.manges,
      "à l'arrivée, le chrono part une fois avec les gestes et le départ ; le moteur rejoue EXACTEMENT " + c.temps + " s (" + S.chocs + " choc, " + S.manges + " proies)", { n: recus.coups.length, temps: c.temps, rej, gestes: (c.gestes || "").length });
    await p.waitForSelector(".ver-carte.fin .ver-rejouer", { timeout: 6000 }).catch(() => null); await p.waitForTimeout(600);
    for (let i = 0; i < 40 && recus.mj < 2; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la course, la carte du mini-jeu est redemandée", recus.mj);
    const fin = await p.evaluate(() => { const e = document.querySelector(".ver-carte.fin"), r = e && e.getBoundingClientRect(); return { t: e ? e.innerText.replace(/\s+/g, " ") : "", dans: r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, raf: __VER().raf }; });
    ok(/premier chrono|Nouveau record|Au sietch/.test(fin.t) && /Baron/.test(fin.t) && /Ton coup/.test(fin.t) && /EXEMPLE enregistré/.test(fin.t) && /✋ 4 essais ce mois-ci/.test(fin.t) && fin.t.split("essais ce mois-ci").length === 2 && /Rejouer/.test(fin.t), "l'écran de fin : le chrono, le Baron et mon coup, la course enregistrée, mes essais ✋", fin.t.slice(0, 260));
    ok(/Tes fourches/.test(fin.t) && [1, 2, 3].every(i => new RegExp("Fourche " + i + " (🛡️ chemin sûr|✨ chemin d'Épice ≈ [+−]\\d+,\\d s (✅|💥))").test(fin.t)) && !/raccourci/i.test(fin.t),
      "l'écran de fin : un bilan par fourche (🛡️ chemin sûr, ou ✨ chemin d'Épice ≈ +x,x s ✅ / −x,x s 💥), plus jamais « raccourci »", fin.t.slice(0, 400));
    ok(fin.dans && fin.raf === 0, "l'écran de fin tient dans l'écran à 390 px, et plus rien ne tourne", fin);
    await p.screenshot({ path: FINAL + "/3-fin-de-course-390.png" });
    ok(await p.evaluate(() => +localStorage.getItem("versus.verMeilleur.202701") > 0 && !!JSON.parse(localStorage.getItem("versus.verFantome2d.202701")).f), "le record et son fantôme sont aussi gardés sur l'appareil");
    // 5. pause quand on quitte l'appli
    await p.click(".ver-rejouer"); await p.waitForFunction(() => __VER().S.etat === "course", null, { timeout: 6000 });
    ok(recus.debuts === 2, "↻ Rejouer : un nouveau départ noté", recus.debuts);
    await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
    const n0 = (await etat(p)).n; await p.waitForTimeout(700); const pa = await p.evaluate(() => ({ raf: __VER().raf, t: document.querySelector(".ver-carte").textContent }));
    ok(pa.raf === 0 && (await etat(p)).n === n0 && /Pause/.test(pa.t), "quand on quitte l'appli : pause, le chrono s'arrête, rien ne tourne", pa);
    const voile = await p.evaluate(() => { const c = document.querySelector(".ver-cadre"), a = getComputedStyle(c, "::after"), r = c.getBoundingClientRect(); return { classe: document.querySelector(".ver-ov").classList.contains("en-pause"), fond: a.backgroundColor, pos: a.position, w: parseFloat(a.width), h: parseFloat(a.height), cw: r.width, ch: r.height }; });
    ok(voile.classe && voile.pos === "absolute" && voile.fond === "rgb(30, 20, 36)" && voile.w >= voile.cw - 1 && voile.h >= voile.ch - 1, "pendant la pause, le désert est entièrement recouvert (opaque) : pas de regard gratuit sur la suite", voile);
    await p.screenshot({ path: OUT + "/4-pause.png" });
    await p.evaluate(() => { delete document.visibilityState; }); await p.click(".ver-carte .ver-go"); await p.waitForTimeout(400);
    ok((await etat(p)).n > n0 && await p.evaluate(() => !document.querySelector(".ver-ov").classList.contains("en-pause")), "▶ Reprendre : le désert réapparaît, la course repart");
    // ⏸ 15/12/2026 : la pause et la reprise sont notées par le serveur, avec le départ et le pas de jeu (Ver.js revérifie à l'arrivée)
    for (let i = 0; i < 20 && recus.pauses.length < 2; i++) await p.waitForTimeout(100);
    { const [a, z] = recus.pauses; ok(recus.pauses.length === 2 && a.op === "pause" && z.op === "reprise" && a.depart === "dep2" && z.depart === "dep2" && a.pas === n0 && z.pas === n0 && a.cle === "x",
        "⏸ appli cachée : « pause » envoyée tout de suite (keepalive) avec le bon départ et le pas de jeu (" + n0 + ") ; « Reprendre » : « reprise » au même pas", recus.pauses); }
    // un micro-gel (> 0,25 s) vite repris n'use pas une des 10 pauses du serveur ; un gel dont la pause dure plus de 3 s, si
    const gel = () => p.evaluate(() => { const t = performance.now(); while (performance.now() - t < 500) { /* l'appareil fige */ } });
    await gel(); await p.waitForSelector(".ver-ov.en-pause", { timeout: 3000 }); await p.waitForTimeout(800); await p.click(".ver-carte .ver-go"); await p.waitForTimeout(3000);
    ok(recus.pauses.length === 2, "⏸ un micro-gel (0,5 s) repris en moins de 3 s : la pause n'est PAS envoyée au serveur (elle n'use pas une des 10 pauses)", recus.pauses.length);
    await gel(); await p.waitForSelector(".ver-ov.en-pause", { timeout: 3000 }); const n1 = (await etat(p)).n; await p.waitForTimeout(3600);
    const avantReprise = recus.pauses.length; await p.click(".ver-carte .ver-go"); for (let i = 0; i < 20 && recus.pauses.length < 4; i++) await p.waitForTimeout(100);
    { const [a, z] = recus.pauses.slice(2); ok(avantReprise === 3 && a.op === "pause" && a.pas === n1 && z && z.op === "reprise" && z.pas === n1 && a.depart === "dep2", "⏸ une pause (après un gel) qui dure plus de 3 s : envoyée au serveur (pas " + n1 + "), puis la reprise", recus.pauses.slice(2)); }
    // l'arrivée : la course part APRÈS la dernière reprise
    await p.evaluate(() => { window.__VER_PILOTE("gourmand"); __VER().S.dist = __VER_MOTEUR.L - 600; }); await p.waitForFunction(() => __VER().S.fin, null, { timeout: 20000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.coups.length < 2; i++) await p.waitForTimeout(250);
    ok(recus.coups.length === 2 && recus.coups[1].depart === "dep2" && recus.ordre.slice(-5).join() === "pause,reprise,pause,reprise,coup", "⏸ la course arrive au serveur après ses pauses et reprises, dans l'ordre (pause, reprise, …, coup)", recus.ordre);
    // paysage : on demande de tourner, le jeu attend
    await ctx.close(); }
  // ⏸ le serveur refuse la pause (ou pas de réseau) : on le dit sur la carte de pause
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-05T10:00:00", session: joueur, jusqua: 202612, mois: 202701, pauseKo: true });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click()); await p.waitForSelector(".ver-go", { timeout: 8000 });
    await p.click(".ver-go"); await p.waitForFunction(() => __VER().S.etat === "course", null, { timeout: 6000 });
    await p.evaluate(() => { const t = performance.now(); while (performance.now() - t < 500) { /* l'appareil fige */ } }); await p.waitForSelector(".ver-ov.en-pause", { timeout: 3000 }); await p.waitForTimeout(4500);
    const note = await p.evaluate(() => (document.querySelector(".ver-pnote") || {}).textContent || "");
    ok(recus.pauses.length === 1 && /📶 Pause pas notée par le serveur/.test(note) && /EXEMPLE pause refusée/.test(note), "⏸ pause refusée par le serveur : la carte de pause dit « 📶 Pause pas notée par le serveur » (une longue pause peut faire refuser la course)", { note, n: recus.pauses.length });
    await p.screenshot({ path: OUT + "/4b-pause-pas-notee.png" });
    ok(!err.length, "pause refusée : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-05T10:00:00", session: joueur, jusqua: 202612, mois: 202701, mobile: true });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click()); await p.waitForSelector(".ver-go", { timeout: 8000 });
    await p.click(".ver-go"); await p.waitForFunction(() => __VER().S.etat === "course", null, { timeout: 6000 });
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500);
    const pay = await p.evaluate(async () => { const n0 = __VER().S.n; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".ver-tourne")).display !== "none", txt: document.querySelector(".ver-tourne").textContent, arret: __VER().S.n === n0, raf: __VER().raf }; });
    ok(pay.vis && /Tourne ton téléphone/.test(pay.txt) && pay.arret && pay.raf === 0, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend (rien ne tourne)", pay);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500);
    ok(await p.evaluate(async () => { const n0 = __VER().S.n; await new Promise(r => setTimeout(r, 400)); return __VER().S.n > n0; }), "de nouveau en hauteur : la course repart");
    // ✕ en pleine course : abandon, rien n'est envoyé
    await p.click(".ver-x"); await p.waitForTimeout(400);
    { const ab = { ov: !!(await p.$(".ver-ov")), coups: recus.coups.length, ...(await p.evaluate(() => ({ toast: /Course abandonnée/.test(document.body.textContent), ouvert: document.body.classList.contains("ver-ouvert"), main: getComputedStyle(document.querySelector("main") || document.body).display, carte: !!(document.querySelector(".mj-carte.mj-t-ver") || {}).offsetHeight }))) };
      ok(!ab.ov && ab.coups === 0 && ab.toast && !ab.ouvert && ab.main !== "none" && ab.carte, "✕ en pleine course : le jeu se ferme, « Course abandonnée », rien n'est envoyé, l'appli revient (affichée)", ab); }
    // le bouton retour du téléphone
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click()); await p.waitForSelector(".ver-go", { timeout: 8000 });
    const retour = await p.evaluate(() => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".ver-ov"), jeu: !!__VER() }; });
    ok(retour.f && !retour.reste && !retour.jeu, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // A. nouveau téléphone : record de 57,2 s gardé au serveur, aucun record sur l'appareil ; une course plus lente (≈ 62,5 s)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-05T10:00:00", session: joueur, jusqua: 202612, mois: 202701, srvRecord: 57.2 });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click()); await p.waitForSelector(".ver-go", { timeout: 8000 }); await p.waitForTimeout(800);
    const it = await p.evaluate(() => ({ t: document.querySelector(".ver-carte").textContent, G: __VER().G.map(f => f.lab + ":" + f.t) }));
    ok(/Ton record du mois : 57,20 s/.test(it.t) && it.G[0] === "ton record:57.2", "nouveau téléphone : l'accueil retrouve le record du serveur (57,20 s, au centième depuis le 16/12/2026) et son fantôme", it);
    await p.click(".ver-go"); await p.waitForFunction(() => __VER().S.etat === "course", null, { timeout: 6000 });
    await p.evaluate(() => { const J = __VER(), S = J.S; S.nc = Math.round(62.2 * 120); S.dist = __VER_MOTEUR.L - 300; });   // (faux serveur : le chrono n'est pas rejoué ici)
    await p.waitForSelector(".ver-carte.fin .ver-rejouer", { timeout: 10000 }).catch(() => null); for (let i = 0; i < 20 && !recus.coups.length; i++) await p.waitForTimeout(200); await p.waitForTimeout(600);
    const f = await p.evaluate(() => ({ t: document.querySelector(".ver-carte.fin").innerText.replace(/\s+/g, " "), rec: localStorage.getItem("versus.verMeilleur.202701"), fant: localStorage.getItem("versus.verFantome2d.202701"), chrono: __VER().S.chrono }));
    ok(f.chrono > 57.2 && !/premier chrono|Nouveau record/.test(f.t) && /Au sietch/.test(f.t) && /Ton record gagne de/.test(f.t), "course en " + f.chrono + " s : pas « premier chrono », « Au sietch », et le fantôme du record gagne", f.t.slice(0, 160));
    ok(/Ton coup : 200 dégâts/.test(f.t), "le coup au Baron est celui du serveur (57,2 s → 200), pas celui de la course lente (" + Math.round(Math.min(200, (100 - f.chrono) * 5)) + ")", f.t.match(/Ton coup[^·]*/));
    ok(f.rec !== String(f.chrono) && !f.fant, "le record reste 57,2 : la course plus lente n'est écrite nulle part sur le téléphone", f);
    ok(!err.length, "nouveau téléphone : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // départ refusé : on joue quand même, rien n'est envoyé à l'arrivée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-05T10:00:00", session: joueur, jusqua: 202612, mois: 202701, departKo: true });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click()); await p.waitForSelector(".ver-go", { timeout: 8000 });
    await p.click(".ver-go"); await p.waitForTimeout(800);
    const t = await p.evaluate(() => __VER().textes.map(x => x.t).join(" | "));
    await p.evaluate(() => { const J = __VER(); J.test = true; J.S.dist = __VER_MOTEUR.L - 300; }); await p.waitForFunction(() => __VER().S.fin, null, { timeout: 8000 }); await p.waitForTimeout(400);
    ok(/Départ pas noté/.test(t) && recus.coups.length === 0, "départ refusé par le serveur : la course se joue, un message prévient, rien n'est envoyé", { t, coups: recus.coups.length });
    ok(!err.length, "départ refusé : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", session: { role: "admin" }, jusqua: 202611, admin: true });
    await p.evaluate(async () => { apercuMJ(202701); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-ver]"); ok(!!btn, "aperçu admin de janvier : la carte du ver avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".ver-go", { timeout: 8000 }).catch(() => null);
      ok(/aperçu : rien n'est envoyé/.test(await p.evaluate(() => document.querySelector(".ver-carte").textContent)), "aperçu : l'accueil dit que rien n'est envoyé");
      const am = await p.evaluate(() => __VER().G.map(f => f.nom)); ok(am.join() === "Pilote A", "aperçu : le fantôme est un pilote inventé (le meilleur des deux, joués par les pilotes automatiques)", am);
      await p.click(".ver-go"); await p.waitForTimeout(300);
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); }); await p.waitForTimeout(3600);
      await p.evaluate(() => { delete document.visibilityState; }); await p.click(".ver-carte .ver-go"); await p.waitForTimeout(300);
      await p.evaluate(() => { const J = __VER(); J.test = true; window.__VER_PILOTE("gourmand"); J.S.dist = __VER_MOTEUR.L - 600; }); await p.waitForFunction(() => __VER().etat === "fin", null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(300);
      const f = await p.evaluate(() => (document.querySelector(".ver-carte.fin") || {}).textContent || "");
      ok(!recus.pauses.length, "⏸ aperçu admin : la pause (appli cachée en pleine course) n'envoie rien au serveur", recus.pauses);
      ok(/Aperçu/.test(f) && /inventés/.test(f) && recus.debuts === 0 && recus.coups.length === 0 && recus.etat === 0, "aperçu : la fin montre le Baron avec des coups inventés (c'est écrit), et rien n'est envoyé (ni départ, ni chrono, ni demande)", { f: f.slice(0, 160), debuts: recus.debuts, coups: recus.coups.length, etat: recus.etat });
      await p.evaluate(() => fermerVer()); ok(recus.coups.length === 0 && !(await p.$(".ver-ov")), "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // « moins d'animations » : ni secousse ni grondement, même à élan plein
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await p.evaluate(async () => { apercuMJ(202701); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-ver]"); await p.waitForSelector(".ver-go", { timeout: 8000 }); await p.click(".ver-go");
    await p.waitForFunction(() => __VER().S.etat === "course", null, { timeout: 6000 });
    const r = await p.evaluate(async () => { const J = __VER(); J.test = true; let f = 0; for (let i = 0; i < 20; i++) { J.S.elan = 2; J.S.fren = 300; J.S.v = 600; await new Promise(r => requestAnimationFrame(r)); f = Math.max(f, J.fougue); } return { reduit: J.reduit, fougue: f, secousse: J.secousse }; });
    ok(r.reduit && r.fougue === 0 && r.secousse === 0, "« moins d'animations » demandé par l'appareil : même en frénésie, ni secousse ni grondement", r);
    await p.evaluate(() => fermerVer()); ok(!err.length, "moins d'animations : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. chez un joueur (navigateur normal) : aucun accès de test
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/version.js"); await pg.setContent("<!doctype html><body></body>"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/12-ver.js" });
    const acces = await pg.evaluate(() => ["__VER", "__VER_MOTEUR", "__VER_SIM", "__VER_PILOTE", "__VER_FANT", "__BARON"].filter(k => k in window).concat(typeof window.ouvrirVer === "function" ? [] : ["ouvrirVer absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (ni moteur, ni pilote automatique depuis la console)", acces); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
