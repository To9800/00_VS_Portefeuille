/* Test (10/12/2026, Théo) · 🐞 « Un souci pendant la partie ? » (js/signaler.js) sous l'écran de fin des jeux 2027 :
   les 11 GRANDS jeux (js/12-ver.js … js/31-grappin.js : clé « grand · <type> ») et les PETITS jeux (base commune js/23-pj.js : clé « petit · <id> »).
   Fausses données uniquement (serveur Google intercepté, aucune vraie règle ni vrai prénom de classement).
   1. grands jeux : ouverts par l'aperçu admin (Réglages › Aperçus › Grands jeux) ; une partie finie EN APERÇU n'a PAS de lien ;
      puis « Rejouer », le drapeau « rien n'est envoyé » retiré (= une vraie partie) et la partie finie (forcée, comme les tests de chaque jeu) :
      le lien est sous le résultat, ≤ 14 px, ne recouvre ni ne pousse « Rejouer » hors de l'écran, rien ne déborde à 390 px ;
      le toucher ouvre le volet SANS relancer la partie (même état, toujours l'écran de fin) ; clair et sombre ;
   2. petits jeux (le 20/01/2027, un joueur) : 🥁 marteleurs, 🎩 tasses, 🫧 bulle, 🏹 arcnavi (habillage), 🗡️ nuque : mêmes contrôles ;
      en aperçu admin, pas de lien ;
   3. un envoi de chaque sorte : action « bug », écran « grand · hibou » / « petit · tasses », sans montant ; 0 erreur JS.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tsignaler-jeux27.js  (CAPT=… le dossier des captures) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPT || path.join(os.tmpdir(), "versus-captures", "signaler-jeux27"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
/* mois : [type, univers, bouton de la carte, fenêtre, départ, préfixe, drapeau « rien n'est envoyé », lecteur de l'état, fin forcée] */
const GJ = {
  202701: ["ver", "silverstone", "[data-mj-ver]", ".ver-ov", ".ver-go", "ver", "__VER_SANS_ENVOI", "__VER", "const J = __VER(); __VER_PILOTE('gourmand'); J.S.dist = __VER_MOTEUR.L - 600;"],
  202702: ["hibou", "djeddah", "[data-mj-hibou]", ".hib-ov", ".hib-go", "hib", "__HIBOU_SANS_ENVOI", "__HIB", "__HIB_FIN();"],
  202703: ["croquet", "melbourne", "[data-mj-croquet]", ".cq-ov", ".cq-go", "cq", "__CROQUET_SANS_ENVOI", "__CQ", "__CQ().S.fini = true;"],
  202704: ["anneau", "suzuka", "[data-mj-anneau]", ".an-ov", ".an-go", "an", "__ANNEAU_SANS_ENVOI", "__AN", "__AN().E.fini = true;"],
  202705: ["montagnes", "miami", "[data-mj-montagnes]", ".mt-ov", ".mt-go", "mt", "__MONTAGNES_SANS_ENVOI", "__MT", "__MT().S.fin = true;"],
  202706: ["croiseur", "montreal", "[data-mj-croiseur]", ".cr-ov", ".cr-go", "cr", "__CROISEUR_SANS_ENVOI", "__CR", "__CR().S.fin = true;"],
  202707: ["coupdefeu", "bahrein", "[data-mj-coupdefeu]", ".cf-ov", ".cf-go", "cf", "__CF_SANS_ENVOI", "__CF", "__CF().S.fin = true;"],
  202708: ["fuite", "spa", "[data-mj-fuite]", ".fu-ov", ".fu-go", "fu", "__FU_SANS_ENVOI", "__FU", "__FU().S.fin = true;"],
  202709: ["traversee", "lasvegas", "[data-mj-traversee]", ".tr-ov", ".tr-go", "tr", "__TR_SANS_ENVOI", "__TR", "__TR().S.fin = true;"],
  202710: ["chocolaterie", "singapour", "[data-mj-cho]", ".cho-ov", ".cho-go", "cho", "__CHO_SANS_ENVOI", "__CHO", "__CHO().S.fin = true;"],
  202711: ["grappin", "interlagos", "[data-mj-grappin]", ".grp-ov", ".grp-go", "grp", "__GRP_SANS_ENVOI", "__GRP", "__GRP().S.fin = true;"] };
const PJ = ["marteleurs", "tasses", "bulle", "arcnavi", "nuque"];
const CONTENU = t => ({ ico: "🎲", titre: "EXEMPLE " + t, but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" });
const ETAT = { fait: false, jour: 1, scene: {}, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }],
  commun: { ico: "🤝", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false, paliers: [200, 400, 600] }, tableau: [{ nom: "Pilote A", val: 70, txt: "EXEMPLE 70" }] };

async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], bugs = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  let n = 0;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "bug" && !c.auto) { bugs.push(c); return rep({ ok: true, message: "Merci" }); }
    if (c.action === "mj") { if (c.op !== "apercu") return rep({ ok: true, ouvert: false }); const J = GJ[c.mois]; if (!J) return rep({ ok: false, message: "EXEMPLE pas prêt." });
      return rep({ ok: true, mois: c.mois, id: J[0], univers: J[1], type: J[0], contenu: CONTENU(J[0]), recompense: { trophee: { ico: "🎲", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] }, apercu: true, jour: 1, fin: 31, etat: ETAT }); }
    if (c.action === "semaine") { if (c.op === "debut") return rep({ ok: true, jeton: "jt" + (++n) + "abcdef" }); if (c.op === "partie") return rep({ ok: true, message: "EXEMPLE enregistré" }); return rep({ ok: true, semaines: [] }); }
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    if (Object.values(GJ).some(J => J[0] === c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    rep(["tickets", "avent", "bug", "mouchard", "jeux", "awards", "voteNoel", "photo"].includes(c.action) ? { ok: true, ouvert: false } : donnees(o.session, o.jusqua || 202611)); });
  await p.addInitScript(([adminOn]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.semOk"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x");
    ["VER", "MT", "CQ", "HIB", "AN", "CR", "CF", "FU", "TR", "CHO", "GRP"].forEach(k => { window[k + "_SON_OFF"] = true; }); if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && typeof SOURCE !== "undefined" && SOURCE === "api", null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov, .mj-rev").forEach(x => x.remove()));
  return { ctx, p, err, bugs };
}
const geste = async p => { await p.mouse.move(195, 560); await p.mouse.down(); for (let k = 1; k <= 6; k++) { await p.mouse.move(195 - k * 4, 560 + k * 6); await p.waitForTimeout(50); } await p.mouse.up(); };
/** la mesure de l'écran de fin : boîte, lien, bouton « Rejouer », débordements */
const mesurer = (p, boite, rejouer) => p.evaluate(([boite, rejouer]) => {
  const B = document.querySelector(boite); if (!B) return { boite: false };
  const R = B.querySelector(rejouer), L = B.querySelector(".sig-lien"), rr = R && R.getBoundingClientRect(), dans = r => r && r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5;
  const rejouerVu = dans(rr), rb0 = B.getBoundingClientRect(), rejouerDansBoite = !!rr && rr.top >= rb0.top - 0.5 && rr.bottom <= rb0.bottom + 0.5;
  let lienVu = false, chevauche = false, rl = null;
  if (L) { L.scrollIntoView({ block: "nearest" }); rl = L.getBoundingClientRect(); const rb = B.getBoundingClientRect(); lienVu = dans(rl) && (rl.top < 80 || rl.top <= rb.top + 20) && (!rr || rl.bottom <= rr.top);   // v23.75 (Théo) : en haut (écran ou coin de la boîte), au-dessus de « Rejouer »
    chevauche = [...B.querySelectorAll("button:not(.sig-lien)")].some(x => { const r = x.getBoundingClientRect(); return r.width && !(r.bottom <= rl.top || r.top >= rl.bottom || r.right <= rl.left || r.left >= rl.right); }); }
  const deb = [...B.querySelectorAll("*")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className || x.tagName).slice(0, 4);
  return { boite: true, lien: !!L, txt: L ? L.textContent : "", jeu: L ? L.dataset.sig : "", lib: L ? L.dataset.sigLib : "", fs: L ? parseFloat(getComputedStyle(L).fontSize) : 0, h: rl ? Math.round(rl.height) : 0,
    rejouerVu, rejouerDansBoite, lienVu, chevauche, deb, largeur: B.scrollWidth <= B.clientWidth + 1, page: document.documentElement.scrollWidth <= innerWidth + 1 };
}, [boite, rejouer]);
const bon = m => m.lien && /Un souci pendant la partie/.test(m.txt) && m.fs <= 14 && m.h >= 32 && m.rejouerVu && m.rejouerDansBoite && m.lienVu && !m.chevauche && !m.deb.length && m.largeur && m.page;

(async () => {
  const b = await chromium.launch();
  /* ================= 1 · les 11 grands jeux, ouverts par l'aperçu admin ================= */
  for (const sombre of [false, true]) {
    const S = sombre ? "sombre · " : "clair · ";
    const { ctx, p, err, bugs } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, sombre, quand: "2026-12-08T10:00:00" });
    await p.evaluate(() => apercuMJ(0)); await p.waitForSelector(".mj-apercu .gj-liste", { timeout: 5000 });   // = la tuile « Aperçu · Grands jeux » (Réglages › Admin)
    for (const m of Object.keys(GJ).map(Number)) {
      const [type, , btn, ov, go, pf, drap, lire, forcer] = GJ[m], N = S + "grand jeu " + type + " · ", boite = pf === "ver" ? ".ver-carte.fin" : "." + pf + "-msg.fin", rej = "." + pf + "-rejouer";
      const finir = async () => { await p.waitForTimeout(700); await p.evaluate(f => new Function(f)(), forcer);
        await p.waitForFunction(([l, b]) => window[l] && window[l]() && window[l]().etat === "fin" && document.querySelector(b), [lire, boite], { timeout: 20000 }).catch(() => null); await p.waitForTimeout(400); };
      try {
        await p.click('.mj-apercu [data-mj-m="' + m + '"]'); await p.waitForSelector(".mj-apercu .mj-ap-carte .mj-carte " + btn, { timeout: 8000 });
        await p.evaluate(s => document.querySelector(".mj-apercu " + s).scrollIntoView({ block: "center" }), btn);
        await p.click(".mj-apercu " + btn); await p.waitForSelector(ov + " " + go, { timeout: 15000 }); await p.waitForTimeout(400);
        // a) une partie EN APERÇU : pas de lien
        await p.click(ov + " " + go); await p.waitForTimeout(600); await geste(p); await finir();
        const a = await mesurer(p, boite, rej);
        ok(a.boite && !a.lien && await p.evaluate(d => window[d] === true, drap), N + "aperçu admin : écran de fin SANS le lien 🐞", a);
        // b) une vraie partie (drapeau « rien n'est envoyé » retiré)
        await p.click(boite + " " + rej); await p.evaluate(d => { window[d] = false; }, drap); await p.waitForTimeout(500); await geste(p); await finir();
        const f = await mesurer(p, boite, rej);
        ok(bon(f) && f.jeu === "grand · " + type && /\(grand jeu\)$/.test(f.lib), N + "vraie partie : le 🐞 en haut, loin de « Rejouer » (≤ 14 px), « Rejouer » à l'écran, rien ne se recouvre ni ne déborde à 390 px", f);
        if (["ver", "croquet", "grappin", "hibou"].includes(type)) await p.screenshot({ path: path.join(OUT, "gj-" + type + (sombre ? "-sombre" : "-clair") + ".png") });
        await p.evaluate(l => { window.__avantSig = window[l]().S || window[l]().E; }, lire);
        await p.click(boite + " .sig-lien"); await p.waitForTimeout(300);
        const v = await p.evaluate(([l, b, r]) => { const vuOv = () => { const x = document.querySelector(".sig-ov .sig-go"); if (!x) return false; const r = x.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && e.closest(".sig-ov")) && r.bottom <= innerHeight; }; const J = window[l](); return { ov: !!document.querySelector(".sig-ov"), vu: vuOv(), n: document.querySelectorAll(".sig-chip").length, etat: J.etat, meme: (J.S || J.E) === window.__avantSig, fin: !!document.querySelector(b + " " + r) }; }, [lire, boite, rej]);
        ok(v.ov && v.vu && v.n === 6 && v.etat === "fin" && v.meme && v.fin, N + "toucher le lien ouvre le volet (visible au-dessus du jeu) sans relancer la partie (même partie, toujours l'écran de fin)", v);
        if (type === "hibou" && !sombre) {
          await p.click('.sig-chip[data-sig-c="geste"]'); await p.click(".sig-go"); await p.waitForTimeout(500);
          const c = bugs[bugs.length - 1] || {};
          ok(c.action === "bug" && c.ecran === "grand · hibou" && /Mon geste ne marchait pas/.test(c.texte) && !/€/.test(c.texte), N + "envoi : action « bug », écran « grand · hibou », la case cochée, sans montant", c);
          await p.click(".sig-ok .sig-x"); await p.waitForTimeout(200);
          ok(await p.evaluate(b => !document.querySelector(b + " .sig-lien") && !!document.querySelector(b + " .sig-merci"), boite), N + "un seul envoi par partie : « Souci signalé, merci ! »");
          await p.screenshot({ path: path.join(OUT, "gj-hibou-merci.png") });
        } else { await p.click(".sig-ov .sig-x"); await p.waitForTimeout(200); }
        ok(await p.evaluate(([l, b]) => !document.querySelector(".sig-ov") && window[l]().etat === "fin" && !!document.querySelector(b), [lire, boite]), N + "« Annuler » ferme le volet, l'écran de fin est toujours là");
      } catch (e) { ok(false, N + "déroulé sans accroc", String(e.message).slice(0, 200)); }
      // fermer le jeu, puis la carte : retour à la liste
      await p.evaluate(ov => { const o = document.querySelector(ov); if (!o) return; const b = o.querySelector("." + ov.slice(1).replace("-ov", "-fermer")) || [...o.querySelectorAll("button")].find(z => /Fermer|Quitter/i.test(z.textContent)); if (b) b.click(); }, ov);
      await p.waitForTimeout(400); await p.evaluate(ov => document.querySelectorAll(ov + ", .sig-ov").forEach(x => x.remove()), ov);
      if (await p.$(".mj-apercu .mj-ap-carte")) { await p.click(".mj-apercu .rg-x"); await p.waitForTimeout(300); }
    }
    ok(!err.length, S + "grands jeux : 0 erreur JS", err.slice(0, 4)); await ctx.close();
  }

  /* ================= 2 · les petits jeux (le 20 janvier 2027, Clément) ================= */
  for (const sombre of [false, true]) {
    const S = sombre ? "sombre · " : "clair · ";
    const { ctx, p, err, bugs } = await ouvrir(b, { session: { role: "perso", nom: "Clément" }, sombre, quand: "2027-01-20T10:00:00", jusqua: 202612 });
    const vis = await p.evaluate(() => semVisible());
    ok(vis, S + "(préparation) le petit jeu du mois est visible le 20/01/2027", vis);
    for (const id of PJ) {
      const N = S + "petit jeu " + id + " · ", boite = ".sem-ov .avj-voile.fin", rej = '[data-semj="go"]';
      const finir = async () => { await p.waitForTimeout(500); await p.evaluate(() => { const G = SEM_OV.jeu.etat(); G.E.fini = true; G.E.fin = Math.max(1000, G.E.fin || 0, Math.round((G.t || 0) * 1000)); });
        await p.waitForSelector(boite, { timeout: 8000 }).catch(() => null); await p.waitForTimeout(400); };
      try {
        // a) en aperçu admin : pas de lien
        if (id === "marteleurs" || id === "arcnavi") {
          await p.evaluate(id => { fermerSemaine(); SEM_JEUX[202701] = id; ouvrirSemaine("202701-1", { apercu: true }); }, id); await p.waitForSelector(".sem-ov " + rej, { timeout: 15000 });
          await p.click(".sem-ov " + rej); await finir();
          const a = await mesurer(p, boite, rej); ok(a.boite && !a.lien, N + "aperçu admin : écran de fin SANS le lien 🐞", a);
        }
        // b) une vraie partie (jeton du serveur reçu)
        await p.evaluate(id => { fermerSemaine(); SEM_JEUX[202701] = id; ouvrirSemaine("202701-1"); }, id); await p.waitForSelector(".sem-ov " + rej, { timeout: 15000 });
        await p.click(".sem-ov " + rej); await p.waitForFunction(() => SEM_OV && SEM_OV.jeu.etat() && SEM_OV.jeu.etat().enJeu, null, { timeout: 8000 }); await finir();
        const f = await mesurer(p, boite, rej);
        ok(bon(f) && f.jeu === "petit · " + id && /\(petit jeu\)$/.test(f.lib), N + "vraie partie : le 🐞 en haut, loin de « Rejouer » (≤ 14 px), « Rejouer » à l'écran, rien ne se recouvre ni ne déborde à 390 px", f);
        if (id === "tasses" || id === "bulle") await p.screenshot({ path: path.join(OUT, "pj-" + id + (sombre ? "-sombre" : "-clair") + ".png") });
        await p.evaluate(() => { window.__avantSig = SEM_OV.jeu.etat(); });
        await p.click(boite + " .sig-lien"); await p.waitForTimeout(300);
        const v = await p.evaluate(b => { const vuOv = () => { const x = document.querySelector(".sig-ov .sig-go"); if (!x) return false; const r = x.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && e.closest(".sig-ov")) && r.bottom <= innerHeight; }; const G = SEM_OV && SEM_OV.jeu.etat(); return { ov: !!document.querySelector(".sig-ov"), vu: vuOv(), n: document.querySelectorAll(".sig-chip").length, meme: G === window.__avantSig, fin: !!(G && G.fin), voile: !!document.querySelector(b), semOv: !!document.querySelector(".sem-ov") }; }, boite);
        ok(v.ov && v.vu && v.n === 6 && v.meme && v.fin && v.voile && v.semOv, N + "toucher le lien ouvre le volet (visible au-dessus du jeu) sans relancer la partie ni fermer le jeu", v);
        if (id === "tasses" && !sombre) {
          await p.fill(".sig-mot", "la tasse ne se soulève pas"); await p.click(".sig-go"); await p.waitForTimeout(500);
          const c = bugs[bugs.length - 1] || {};
          ok(c.action === "bug" && c.ecran === "petit · tasses" && /la tasse ne se soulève pas/.test(c.texte) && !/€/.test(c.texte), N + "envoi : action « bug », écran « petit · tasses », le mot écrit, sans montant", c);
          await p.click(".sig-ok .sig-x"); await p.waitForTimeout(200);
        } else { await p.click(".sig-ov .sig-x"); await p.waitForTimeout(200); }
        ok(await p.evaluate(b => !document.querySelector(".sig-ov") && !!document.querySelector(b), boite), N + "volet fermé : l'écran de fin est toujours là");
      } catch (e) { ok(false, N + "déroulé sans accroc", String(e.message).slice(0, 200)); }
      await p.evaluate(() => { try { fermerSemaine(); } catch (e) { } document.querySelectorAll(".sig-ov").forEach(x => x.remove()); });
    }
    ok(!err.length, S + "petits jeux : 0 erreur JS", err.slice(0, 4)); await ctx.close();
  }
  await b.close(); console.log("Captures : " + OUT + (ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI")); process.exit(ko.length ? 1 : 0);
})();
