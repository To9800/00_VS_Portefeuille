/* Test (v21.69, chantier validé par Théo le 02/12/2026) · choisir ses badges, et les masquer.
   🏅🎮 v23.78 (Théo, 15/12) : le Lutin est un badge des JEUX (champ « badgesj ») : il s'affiche dans les classements des jeux (badgesJeuxLigne),
   plus sur la ligne du Classement de la Bourse ; « Masqué » envoie badgesj: [] ; l'onglet Badges de l'Écurie ne montre que les badges Bourse.
   - décembre 2026 : pas d'onglet Badges (Théo 02/12) ; le 🧝 Lutin s'affiche ou se masque dans Écurie › 🙂 Pilote ;
   - masquer le Lutin : il disparaît de ma ligne, et chez les autres pilotes (données renvoyées par le serveur simulé) ;
   - un vrai choix « aucun badge » ([] enregistré) : ni Lutin, ni « +N » ; null = choix automatique ;
   - le choix est gardé au rechargement ;
   - en janvier, 3 badges épinglés au plus.
   Fausses données uniquement (serveur Google intercepté, qui imite le serveur V125).
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tbadges-choix.js   (PORT=… ; CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const CAP = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "badges-choix");
try { fs.mkdirSync(CAP, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
/** le faux serveur : garde l'écurie de chacun comme le serveur V125 (badges : tableau gardé tel quel, même vide ; absent = choix automatique) */
const SRV = { ecurie: {}, envois: [] };
const donnees = (session, mois) => ({ ok: true, version: 129, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: mois.map((k, j) => ligne(k, 1000 + j * 10, 0.004 + i / 1000)) })),
  marche: { indices: ["S&P 500"], mois: mois.map(k => [k, 0.005]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: JSON.parse(JSON.stringify(SRV.ecurie)), exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
function serveurEcurie(c) {
  const e = c.equip || {}, propre = {};
  const avant = ((SRV.ecurie[c.personne] || {}).equip) || {};
  Object.keys(e).forEach(k => { if (k !== "badges" && k !== "badgesj" && e[k] !== null && e[k] !== undefined) propre[k] = e[k]; });
  if (Array.isArray(e.badges)) propre.badges = e.badges.map(String).filter(x => /^[a-z0-9-]{2,20}$/.test(x)).slice(0, 3);
  if (e.badgesj === null) propre.badgesj = null; else if (Array.isArray(e.badgesj)) propre.badgesj = e.badgesj.filter(x => x === "lutin" || x === "ticket").slice(0, 3); else if ("badgesj" in avant) propre.badgesj = avant.badgesj;   // comme le serveur (badgesj)
  SRV.ecurie[c.personne] = { equip: propre }; SRV.envois.push(JSON.parse(JSON.stringify(e)));
  return { ok: true, message: "Écurie enregistrée 🏎️", ecurie: JSON.parse(JSON.stringify(SRV.ecurie)) };
}
(async () => {
  const b = await chromium.launch(), ko = [], err = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  async function page(o) {
    const ctx = o.ctx || await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
    const p = await ctx.newPage();
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.clock.setFixedTime(new Date(o.quand));
    const mois = o.quand < "2027" ? [202611, 202612] : [202612, 202701];
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      const rep = c.action === "ecurie" ? serveurEcurie(c) : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["tickets", "avent", "aventCase"].includes(c.action) ? { ok: true } : donnees(o.session, mois);
      r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
    if (!o.ctx) await ctx.addInitScript(lutin => { ["tuto1", "bullePortrait", "chauffe1", "chauffeFete", "saison1", "q3dAffichette", "ecurieTeaser", "ecuBandeau", "lutinVu", "aventVies"].forEach(k => localStorage.setItem("versus." + k, "1"));
      localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gpVu.2026", "202612"); localStorage.setItem("versus.gpVu.2027", "202701");
      if (lutin) localStorage.setItem("versus.lutin", "1796300000000"); else localStorage.removeItem("versus.lutin"); }, o.lutin !== false);
    await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && document.querySelectorAll(".pos[data-nom]").length >= 5, null, { timeout: 20000 });
    await p.evaluate(() => document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .lutin-an").forEach(x => x.remove()));
    return { ctx, p };
  }
  const ouvrirEcurie = p => p.addStyleTag({ content: ".tuto.nvs { display: none !important; }" }).then(() => p.evaluate(async () => { document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .lutin-an").forEach(x => x.remove());
    ETAT.podium = "ecurie"; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 400)); }));
  const cats = p => p.evaluate(() => [...document.querySelectorAll("[data-ecu-cat]")].map(x => x.dataset.ecuCat));
  const ouvrirBadges = async p => { await p.evaluate(() => document.querySelectorAll(".nvs, .tuto, .revel, .lutin-an").forEach(x => x.remove())); await p.click('[data-ecu-cat="badges"]'); await p.waitForTimeout(250); };
  const lignes = p => p.evaluate(() => { allerA("classement"); return [...document.querySelectorAll("#v-classement .pos[data-nom]")].map(el => ({ nom: el.dataset.nom, lutin: el.querySelectorAll(".bdg.lutin").length, jx: /bdg lutin/.test(badgesJeuxLigne(el.dataset.nom)) ? 1 : 0, plus: el.querySelectorAll(".bdg-plus").length, bdg: el.querySelectorAll(".bdg").length })); });
  const ligneDe = (L, n) => L.find(x => x.nom === n) || {};
  const garderBtn = async p => { await p.click("#ecu-garder-haut"); await p.waitForTimeout(500); };
  const deborde = p => p.evaluate(() => { const w = innerWidth; return document.documentElement.scrollWidth > w + 1 || [...document.querySelectorAll(".bdg-choix *")].some(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1; }); });

  console.log("— Décembre 2026, Kévin, avec le Lutin (Théo 02/12 : pas d'onglet Badges, le Lutin se règle dans 🙂 Pilote) —");
  const ouvrirPilote = async p => { await p.evaluate(() => document.querySelectorAll(".nvs, .tuto, .revel, .lutin-an").forEach(x => x.remove())); await p.click('[data-ecu-cat="pilote"]'); await p.waitForTimeout(250); };
  const etatLutin = p => p.evaluate(() => { const b = [...document.querySelectorAll("[data-ecu-lutin]")]; return { n: b.length, aff: (b.find(x => x.dataset.ecuLutin === "1") || {}).getAttribute?.("aria-pressed"), txt: (document.querySelector(".eta-lutin") || {}).innerText || "" }; });
  { const { ctx, p } = await page({ quand: "2026-12-04T10:00:00", session: { role: "perso", nom: "Kévin" } });
    await ouvrirEcurie(p);
    const c = await cats(p);
    ok(!c.includes("badges"), "décembre : pas d'onglet Badges (il ouvre en janvier) " + JSON.stringify(c));
    await ouvrirPilote(p);
    let l = await etatLutin(p);
    ok(l.n === 2 && l.aff === "true" && /Lutin impatient/.test(l.txt), "🙂 Pilote : « Badge Lutin impatient » Affiché / Masqué, Affiché au départ " + JSON.stringify(l));
    ok(!/Gant|Champion|Drapeau|Flamme|Flair|succès|Stratège|🔒/i.test(l.txt), "décembre : rien de 2027 dans ce réglage");
    await p.evaluate(() => window.scrollTo(0, document.querySelector(".ecu-cats").getBoundingClientRect().top + scrollY - 120)); await p.waitForTimeout(200);
    await p.screenshot({ path: CAP + "/badges-dec-clair.png" });
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll(".eta-lutin *")].some(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }))), "390 px clair : rien ne déborde (" + CAP + "/badges-dec-clair.png)");
    await p.click('[data-ecu-lutin="0"]'); await p.waitForTimeout(250);
    l = await etatLutin(p);
    ok(l.aff === "false" && await p.evaluate(() => Array.isArray(ECU.e.badgesj) && ECU.e.badgesj.length === 0 && ECU.e.badges === null), "« Masqué » : aucun badge Jeux (badgesj = []), la Bourse ne bouge pas " + JSON.stringify(l));
    await p.screenshot({ path: CAP + "/badges-dec-aucun-clair.png" });
    await garderBtn(p);
    const envoi = SRV.envois[SRV.envois.length - 1] || {};
    ok(Array.isArray(envoi.badgesj) && envoi.badgesj.length === 0 && envoi.badges === null, "💾 : le choix part au serveur (badgesj: [])  " + JSON.stringify([envoi.badgesj, envoi.badges]));
    let L = await lignes(p);
    ok(ligneDe(L, "Kévin").jx === 0 && ligneDe(L, "Kévin").bdg === 0, "masqué : le Lutin n'est plus à côté de mon nom (classements des jeux) " + JSON.stringify(ligneDe(L, "Kévin")));
    ok(["Théo", "Clément", "Devlin", "Nicolas"].every(n => ligneDe(L, n).jx === 1), "les autres pilotes gardent leur Lutin dans les classements des jeux (choix automatique)");
    ok(L.every(x => x.lutin === 0), "Classement de la Bourse : plus aucun Lutin (c'est un badge des jeux) " + JSON.stringify(L));
    ok(await p.evaluate(() => { ouvrirFicheDe("Kévin"); return !document.querySelector(".f-tete .bdg"); }), "vitrine de Kévin : aucun badge dans l'en-tête");
    await ouvrirEcurie(p); await ouvrirPilote(p);
    await p.click('[data-ecu-lutin="1"]'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => ECU.e.badgesj === null && ECU.e.badges === null), "« Affiché » : badges Jeux de nouveau automatiques (null), la Bourse ne bouge pas");
    await garderBtn(p);
    ok(SRV.ecurie["Kévin"].equip.badgesj === null && SRV.envois[SRV.envois.length - 1].badgesj === null, "💾 Affiché : badgesj = null au serveur (l'appli choisit)");
    L = await lignes(p); ok(ligneDe(L, "Kévin").jx === 1, "Affiché : le Lutin revient à côté de mon nom (classements des jeux)");
    await ouvrirEcurie(p); await ouvrirPilote(p); await p.click('[data-ecu-lutin="0"]'); await p.waitForTimeout(250); await garderBtn(p);
    ok(Array.isArray(SRV.ecurie["Kévin"].equip.badgesj) && SRV.ecurie["Kévin"].equip.badgesj.length === 0, "masqué de nouveau, enregistré au serveur simulé (badgesj: [])");
    await ctx.close(); }

  console.log("— Rechargement, et ce que voient les autres —");
  { const { ctx, p } = await page({ quand: "2026-12-04T11:00:00", session: { role: "perso", nom: "Kévin" } });
    const e = await p.evaluate(() => equipDe("Kévin").badgesj); const L = await lignes(p);
    ok(Array.isArray(e) && e.length === 0 && ligneDe(L, "Kévin").jx === 0, "rechargement : « aucun badge Jeux » est gardé (pas de Lutin à côté de mon nom) " + JSON.stringify(e));
    await ouvrirEcurie(p); await ouvrirPilote(p);
    ok((await etatLutin(p)).aff === "false", "rechargement : 🙂 Pilote montre le Lutin « Masqué »");
    await ctx.close(); }
  { const { ctx, p } = await page({ quand: "2026-12-04T11:00:00", session: { role: "perso", nom: "Clément" } });
    const L = await lignes(p);
    ok(ligneDe(L, "Kévin").jx === 0 && ligneDe(L, "Kévin").bdg === 0 && ligneDe(L, "Clément").jx === 1, "chez Clément (données du serveur) : Kévin sans Lutin, Clément avec (classements des jeux) " + JSON.stringify([ligneDe(L, "Kévin"), ligneDe(L, "Clément")]));
    await ctx.close(); }

  console.log("— Décembre, sombre ; et sans badge —");
  { SRV.ecurie = {};
    const { ctx, p } = await page({ quand: "2026-12-04T10:00:00", sombre: true, session: { role: "perso", nom: "Kévin" } });
    await ouvrirEcurie(p); await ouvrirPilote(p);
    await p.evaluate(() => window.scrollTo(0, document.querySelector(".ecu-cats").getBoundingClientRect().top + scrollY - 120)); await p.waitForTimeout(200);
    await p.screenshot({ path: CAP + "/badges-dec-sombre.png" });
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), "390 px sombre : rien ne déborde (" + CAP + "/badges-dec-sombre.png)");
    await ctx.close(); }
  { const { ctx, p } = await page({ quand: "2026-12-04T10:00:00", lutin: false, session: { role: "perso", nom: "Kévin" } });
    await ouvrirEcurie(p);
    ok(!(await cats(p)).includes("badges"), "décembre sans aucun badge : pas d'onglet Badges");
    await ouvrirPilote(p); ok((await etatLutin(p)).n === 0, "décembre sans Lutin : pas de réglage du Lutin dans 🙂 Pilote");
    await ctx.close(); }

  console.log("— Décembre : ancien choix enregistré sans le Lutin (ex. [\"gant\"]) —");
  { SRV.ecurie = { "Kévin": { equip: { badges: ["gant", "titre"] } } };
    const { ctx, p } = await page({ quand: "2026-12-04T10:00:00", session: { role: "perso", nom: "Clément" } });
    const L = await lignes(p);
    ok(ligneDe(L, "Kévin").jx === 1, "un ancien choix [\"gant\",\"titre\"] : Kévin garde son Lutin en décembre (badges Jeux automatiques) " + JSON.stringify(ligneDe(L, "Kévin")));
    await ctx.close(); SRV.ecurie = {}; }

  console.log("— Janvier 2027 : 3 badges épinglés au plus —");
  { SRV.ecurie = {};
    const { ctx, p } = await page({ quand: "2027-01-05T10:00:00", session: { role: "perso", nom: "Kévin" } });
    // 5 badges possédés (inventés pour le test) : on remplace la liste, le reste du code est le vrai
    await p.evaluate(() => { const vrai = badgesPossedes; window.badgesPossedes = nom => nom !== "Kévin" ? vrai(nom) : ["gant", "ticket", "t-drapeau", "t-flamme", "t-coeur"].map(id => ({ id, ico: "🏅", nom: "Badge " + id, niv: 2, html: '<span class="bdg ex" data-bdg="' + id + '">🏅</span>' })).concat(vrai(nom)); });
    await p.addStyleTag({ content: ".revel { display: none !important; }" });   // l'annonce « Les titres ont bougé » de janvier (hors sujet ici) ne doit pas couvrir l'Écurie
    await ouvrirEcurie(p); await ouvrirBadges(p);
    const ids = await p.evaluate(() => [...document.querySelectorAll('.bdg-choix .bdg-c:not(.bdg-bloque)')].map(x => x.dataset.ecuBdgq));
    ok(["gant", "t-drapeau", "t-flamme", "t-coeur"].every(i => ids.includes(i)) && ids.every(i => ["gant", "t-drapeau", "t-flamme", "t-coeur", "reflet"].includes(i)), "janvier : les badges Bourse inventés dans l'onglet, ni 🎫 Ticket ni 🧝 Lutin (badges des jeux, dans la Vitrine) (+ 🪞 Miroir, succès 2027 vraiment gagné par Kévin dans ces fausses données) " + JSON.stringify(ids));
    await p.click("#ecu-bdg-aucun"); await p.waitForTimeout(200);
    for (const id of ["gant", "t-drapeau", "t-flamme"]) { await p.evaluate(() => document.querySelectorAll(".revel").forEach(x => x.remove())); await p.click('[data-ecu-bdgq="' + id + '"]'); await p.waitForTimeout(150); await p.click('[data-ecu-bdg="' + id + '"]'); await p.waitForTimeout(150); if (await p.$(".eta-bx")) { await p.click(".eta-bx"); await p.waitForTimeout(150); } }
    await p.evaluate(() => document.querySelectorAll(".revel").forEach(x => x.remove())); await p.click('[data-ecu-bdgq="t-coeur"]'); await p.waitForTimeout(150); await p.click('[data-ecu-bdg="t-coeur"]'); await p.waitForTimeout(250);
    const r = await p.evaluate(() => ({ e: ECU.e.badges.slice(), toast: (document.querySelector("#toast .tst-t") || document.querySelector("#toast") || {}).textContent || "", ap: document.querySelectorAll(".bdg-apercu .bdg:not(.bdg-plus)").length, plus: (document.querySelector(".bdg-apercu .bdg-plus") || {}).textContent }));
    ok(r.e.join() === "gant,t-drapeau,t-flamme" && /3 badges au plus/.test(r.toast), "janvier : 3 épinglés, le 4e est refusé (« 3 badges au plus ») " + JSON.stringify(r));
    ok(r.ap === 3 && r.plus === "+" + (ids.length - 3), "aperçu : 3 badges puis « +N » (les autres badges possédés, 🪞 Miroir compris s'il est gagné) " + JSON.stringify([r, ids.length]));
    await p.click("#ecu-bdg-aucun"); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !document.querySelector(".bdg-apercu .bdg")), "janvier, « aucun badge » : ni badge, ni « +N » sur l'aperçu");
    await garderBtn(p);
    const L = await lignes(p);
    ok(ligneDe(L, "Kévin").bdg === 0 && ligneDe(L, "Kévin").plus === 0, "janvier, « aucun badge » : ma ligne du Classement est vide (pas de « +N ») " + JSON.stringify(ligneDe(L, "Kévin")));
    ok(await p.evaluate(() => badgesAffiches("Kévin", { badges: [] }).length === 0 && badgesAffiches("Kévin", { badges: null }).length === 3 && badgesNom("Kévin", { badges: [] }).indexOf("bdg-plus") < 0), "badgesAffiches : [] = rien ; null = choix automatique (3) ; badgesNom sans « +N »");
    await ctx.close(); }

  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 5)));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
