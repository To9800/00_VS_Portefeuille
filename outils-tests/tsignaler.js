/* Test (10/12/2026, Théo) · 🐞 « Un souci pendant la partie ? » (js/signaler.js) : un lien discret sous le résultat d'un jeu de l'Avent,
   un volet à 6 cases, un envoi par partie (action « bug »), jamais un montant ; visible pour tout le monde (SIG_JOUEURS = true, 10/12),
   y compris en « vue joueur » (envoi marqué « essai admin »). Fausses données. PORT=… node outils-tests/tsignaler.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", DOSSIER = process.env.CAPT || "/tmp/versus-captures/signaler";
require("fs").mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, x) => { console.log((c ? "OUI " : "NON ") + m + (x !== undefined && !c ? " " + JSON.stringify(x) : "")); if (!c) ko.push(m); };
async function page(b, session, schema, vueJ) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: schema, serviceWorkers: "block" })).newPage(), err = [], bugs = [];
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "bug" && !c.auto) { bugs.push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "Merci" }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "avent" || c.action === "aventCase" ? { ok: true, repart: 1, ouvert: true, mes: {} } : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(session)) }); });
  await p.addInitScript(v => { for (const k of ["cle:x", "tuto1:1", "aventVies:1", "aventRepart:1", "lutinVu:1"]) { const [a, w] = k.split(":"); localStorage.setItem("versus." + a, w); }
    if (v) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1"); } }, !!vueJ);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.waitForTimeout(800);
  return { p, err, bugs };
}
async function finirPartie(p) {
  return p.evaluate(() => { document.querySelectorAll(".tuto, .nvs, .av-ov, .f1-ov").forEach(x => x.remove());
    let z = document.getElementById("zt"); if (!z) { z = document.createElement("div"); z.id = "zt"; z.style.cssText = "position:fixed;inset:0;z-index:500;background:var(--bg,#111);padding:30px 0;display:flex;justify-content:center"; document.body.appendChild(z); }
    const h = jeuAvent(z, "flocons"); window.__h = h; h.demarrer(); const G = h.etat(); G.son = () => { }; G.score = 41; G.t = 33; G.finir();
    const l = z.querySelector(".sig-lien"); return { lien: !!l, txt: l ? l.textContent : "", h: l ? l.getBoundingClientRect().height : 0, fs: l ? parseFloat(getComputedStyle(l).fontSize) : 0 }; });
}
(async () => {
  const b = await chromium.launch();
  for (const schema of ["dark", "light"]) {
    const { p, err, bugs } = await page(b, { role: "admin" }, schema);
    const f = await finirPartie(p);
    ok(f.lien && /Un souci/.test(f.txt) && f.fs <= 14 && f.h >= 32, "admin (" + schema + ") : lien discret « 🐞 Un souci pendant la partie ? » sous le résultat (≤ 14 px, ≥ 32 px de haut)", f);
    await p.screenshot({ path: DOSSIER + "/1-lien-" + schema + ".png" });
    await p.click(".sig-lien"); await p.waitForTimeout(300);
    const o = await p.evaluate(() => ({ ov: !!document.querySelector(".sig-ov"), n: document.querySelectorAll(".sig-chip").length, dis: document.querySelector(".sig-go").disabled, voile: !document.querySelector("#zt .avj-voile").hidden }));
    ok(o.ov && o.n === 6 && o.dis && o.voile, "toucher le lien ouvre le volet (6 cases, Envoyer grisé tant que rien n'est choisi) sans relancer la partie", o);
    const fond = await p.evaluate(() => { const c = getComputedStyle(document.querySelector(".sig-f")).backgroundColor.match(/\d+/g).map(Number); return (c[0] + c[1] + c[2]) / 3; });
    ok(schema === "light" ? fond > 180 : fond < 80, "le volet suit le thème " + (schema === "light" ? "clair (fond clair)" : "sombre (fond sombre)") + " · " + Math.round(fond), fond);
    await p.keyboard.press("Escape"); await p.waitForTimeout(150);
    const esc1 = await p.evaluate(() => ({ ov: !!document.querySelector(".sig-ov"), fin: !!document.querySelector("#zt .avj-voile.fin, #zt .avj-voile") }));
    await p.click(".sig-lien"); await p.waitForTimeout(250);
    const ret = await p.evaluate(() => { const r = fermerFenetreOuverte(); return { r, ov: !!document.querySelector(".sig-ov"), jeu: !!document.querySelector("#zt .avj-voile") }; });
    await p.click(".sig-lien"); await p.waitForTimeout(250);
    ok(!esc1.ov && esc1.fin && ret.r && !ret.ov && ret.jeu, "Échap, puis le bouton retour du téléphone, ferment le volet sans fermer le jeu derrière", { esc1, ret });
    await p.fill(".sig-mot", "ab"); const d1 = await p.evaluate(() => document.querySelector(".sig-go").disabled);
    await p.fill(".sig-mot", "le flocon doré ne compte pas"); const d2 = await p.evaluate(() => document.querySelector(".sig-go").disabled);
    ok(d1 && !d2, "✏️ zone libre : écrire quelques mots suffit (sans case), 2 lettres ne suffisent pas", { d1, d2 });
    await p.click('.sig-chip[data-sig-c="rame"]'); await p.click('.sig-chip[data-sig-c="geste"]'); await p.fill(".sig-mot", "les flocons dorés");
    await p.screenshot({ path: DOSSIER + "/2-volet-" + schema + ".png" });
    await p.click(".sig-go"); await p.waitForTimeout(500);
    const c = bugs[0] || {};
    ok(bugs.length === 1 && c.action === "bug" && c.ecran === "avent · flocons" && /Ça ramait · Mon geste ne marchait pas — « les flocons dorés »/.test(c.texte) && !!c.version && !/€|\d{4,}/.test(c.texte), "envoi : action bug, jeu, cases choisies + le mot, version, appareil, sans montant", c);
    await p.screenshot({ path: DOSSIER + "/3-merci-" + schema + ".png" });
    await p.click(".sig-ok .sig-x"); await p.waitForTimeout(200);
    const apres = await p.evaluate(() => ({ lien: !!document.querySelector("#zt .sig-lien"), merci: !!document.querySelector("#zt .sig-merci") }));
    ok(!apres.lien && apres.merci, "un seul envoi par partie : le lien devient « Souci signalé, merci ! »", apres);
    const f2 = await finirPartie(p);
    ok(f2.lien, "une nouvelle partie a de nouveau son lien", f2);
    ok(!err.length, "0 erreur JS (" + schema + ")", err);
    await p.context().close();
  }
  { const { p, err, bugs } = await page(b, { role: "admin" }, "dark", true);
    const vj = await p.evaluate(() => ({ vue: vueJoueur(), sim: simulation() }));
    const f = await finirPartie(p);
    ok(vj.vue && f.lien, "admin en « vue joueur » : le lien est là aussi", { vj, f });
    await p.click(".sig-lien"); await p.click('.sig-chip[data-sig-c="score"]'); await p.click(".sig-go"); await p.waitForTimeout(500);
    ok(bugs.length === 1 && /^\[essai admin, vue joueur\] Score faux/.test(bugs[0].texte), "en vue joueur l'envoi part quand même, marqué « essai admin »", bugs[0]);
    await p.screenshot({ path: DOSSIER + "/4-vue-joueur.png" });
    // 🩺 Admin › Santé : signalements et ✉️ mes mails
    const adm = await p.evaluate(() => { const z = document.createElement("div"); z.innerHTML = blocSignalements([{ quand: "10/12/2026 09:40", qui: "Clément · avent · flocons", souci: "Ça ramait  (v22.69 · Android)", statut: "À faire" }]) + blocMailsAdmin({ bug: true, mouchard: false, journal: true });
      return { sig: /1 signalement/.test(z.innerText) && /Clément/.test(z.innerText), n: z.querySelectorAll("[data-mail-adm]").length, coche: [...z.querySelectorAll("[data-mail-adm]")].map(x => x.checked).join() }; });
    ok(adm.sig && adm.n === 3 && adm.coche === "true,false,true", "Admin › Santé : le signalement de Clément, et 3 interrupteurs « ✉️ Mes mails » (le mouchard coupé)", adm);
    ok(!err.length, "0 erreur JS (vue joueur)", err); await p.context().close(); }
  { const { p, err } = await page(b, { role: "perso", nom: "Clément" }, "dark");
    const f = await finirPartie(p);
    ok(f.lien, "un joueur (Clément) voit le lien sous son résultat (SIG_JOUEURS = true, 10/12)", f);
    ok(!err.length, "0 erreur JS (joueur)", err); await p.context().close(); }
  await b.close(); console.log("Captures : " + DOSSIER + (ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI")); process.exit(ko.length ? 1 : 0);
})();
