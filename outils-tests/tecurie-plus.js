/* Test (v21.38, retours de Théo) · Écurie et « Mon portrait » plus riches :
   1. aperçu combiné tête + F1, à jour en direct à chaque toucher, toujours en vue (Mon portrait et éditeur de l'écurie) ;
   2. « Mes F1 » : garder 4 réglages complets de la voiture (sur l'appareil) et en remettre un d'un toucher ; rien ne casse si la mémoire est bloquée ;
   3. nouvelles tenues, couleurs, lunettes, expressions, cheveux et fonds : dessinés sans erreur, enregistrés (format accepté par le serveur V41 : [a-z0-9-]{3,48})
      et visibles partout où l'avatar s'affiche (classement, écurie, grille), sauf en course (fond par défaut, règle de Théo du 25/11) ;
   4. « ↺ Par défaut » bien visible et remet tout le portrait ; les anciennes têtes (11 chiffres) restent identiques ;
   5. 0 erreur JS ; 390 px clair et sombre, 1440 px (html.ordi) sans débordement.
   Fausses données uniquement (serveur Google intercepté). Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tecurie-plus.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ecurie-plus");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie) => ({ ok: true, version: 107, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
// le serveur (versus/API.js, vsEnregistrerEcurie_) : tête et têtes gardées seulement si /^[a-z0-9-]{3,48}$/, objets /^[a-z][a-z0-9]{1,15}$/ ; on imite ce filtre
const filtreServeur = e => { const o = {}; ["casque", "finition", "fond", "livree", "trainee", "klaxon", "plaque", "circuit"].forEach(s => { const v = String(e[s] || ""); if (/^[a-z][a-z0-9]{1,15}$/.test(v)) o[s] = v; });
  const n = parseInt(e.numero, 10); if (n >= 1 && n <= 99) o.numero = n; if (e.pilote === "tete" || e.pilote === "casque") o.pilote = e.pilote;
  if (e.tete && /^[a-z0-9-]{3,48}$/.test(String(e.tete))) o.tete = String(e.tete);
  if (Array.isArray(e.tetes)) o.tetes = e.tetes.slice(0, 4).map(x => /^[a-z0-9-]{3,48}$/.test(String(x)) ? String(x) : ""); return o; };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], envois = [], dialogues = [], S = { ecurie: { "Kévin": { equip: { casque: "damier", numero: 44 } } } };
  p.on("dialog", d => { dialogues.push(d.message()); d.accept(); });   // v21.38 : « Remplacer la F1 ? », « Remettre ta tête par défaut ? » : on accepte
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-02T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") { envois.push(c.equip); S.ecurie[c.personne] = { equip: filtreServeur(c.equip) }; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ecurie: S.ecurie }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, S.ecurie)) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gpVu.2026", "202612"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  return { ctx, p, err, envois, S };
}
const nettoyer = () => document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov, .av-case, .ere-voile, .mj-rev, .cn-rev, .af3d").forEach(x => x.remove());
const att = (p, ms) => p.waitForTimeout(ms);
const deborde = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  // 0. le code des têtes, sans écran : anciennes têtes inchangées, nouvelles têtes acceptées par le serveur
  { const { ctx, p, err } = await page(b, {});
    const c = await p.evaluate(() => {
      const anciennes = []; for (let k = 0; k < 400; k++) { const v = BORNES_TETE.map(x => Math.floor(Math.random() * x)).join(""); anciennes.push(v); }
      const rond = anciennes.every(v => encodeTete(decodeTete(v)) === v), presets = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas", "Zoé"].every(n => encodeTete(decodeTete(presetTete(n))) === presetTete(n));
      const neuf = encodeTete(Object.assign(decodeTete("01011110000"), { style: 17, couleur: 18, dessous: 12, fond: 21, expr: 4, lunettes: 5, cheveux: 10, barbeC: 9 }));
      const rond2 = JSON.stringify(decodeTete(neuf)) === JSON.stringify(Object.assign(decodeTete("01011110000"), { style: 17, couleur: 18, dessous: 12, fond: 21, expr: 4, lunettes: 5, cheveux: 10, barbeC: 9 }));
      const neuf9 = teteValide("010111100"), faux = ["01011110000-zz", "01011110000-", "abc", "01011110000-00000000a", "0101111000x"].every(x => !teteValide(x));
      let dessins = 0, erreurs = [];
      for (let st = 0; st < TETE.styles.length; st++) for (const f of [0, 9, 15, 20, 21]) { try { const s = svgTete("Kévin", { tete: encodeTete(Object.assign(decodeTete("01011110000"), { style: st, fond: f, dessous: 3 })), acc: "" }, true);
        const d = new DOMParser().parseFromString(s, "image/svg+xml"); if (d.querySelector("parsererror")) erreurs.push(st + "/" + f); else dessins++; } catch (e) { erreurs.push(st + "/" + f + " " + e.message); } }
      const tous = new Set(TETE.styles.map((x, st) => svgTete("Kévin", { tete: encodeTete(Object.assign(decodeTete("01011110000"), { style: st })), acc: "" }, true).replace(/tt\d+/g, ""))).size;
      const fondsTous = new Set(FONDS_TETE.map((x, f) => svgTete("Kévin", { tete: encodeTete(Object.assign(decodeTete("01011110000"), { fond: f })), acc: "" }, true).replace(/tt\d+/g, ""))).size;
      return { rond, presets, neuf, rond2, neuf9, faux, dessins, erreurs, tous, nStyles: TETE.styles.length, fondsTous, nFonds: FONDS_TETE.length, lun: TETE.lunettes.length, expr: TETE.expr.length, coul: TETE.tenues.length, chev: TETE.cheveux.length };
    });
    ok(c.rond && c.presets && c.neuf9 && c.faux, "les têtes d'avant (11 chiffres, 9 chiffres) et les têtes par défaut restent identiques ; une tête mal formée est refusée " + JSON.stringify({ rond: c.rond, presets: c.presets }));
    ok(c.rond2 && /^[a-z0-9-]{3,48}$/.test(c.neuf) && c.neuf.length <= 20, "une tête avec les nouveautés s'écrit « 11 chiffres-suite » (" + c.neuf + "), relue à l'identique et acceptée telle quelle par le serveur (lettres, chiffres, tirets, 48 au plus)");
    ok(c.nStyles >= 18 && c.tous === c.nStyles && c.coul >= 19 && c.lun >= 6 && c.expr >= 5 && c.chev >= 11, "plus de choix : " + c.nStyles + " tenues toutes différentes, " + c.coul + " couleurs, " + c.lun + " lunettes, " + c.expr + " expressions, " + c.chev + " couleurs de cheveux");
    ok(c.fondsTous === c.nFonds && c.nFonds >= 20 && !c.erreurs.length && c.dessins === c.nStyles * 5, c.nFonds + " fonds (Auto, couleurs, dégradés, motifs) tous différents ; " + c.dessins + " dessins tenue × fond valides " + JSON.stringify(c.erreurs));
    ok(!err.length, "0 erreur JS (code des têtes) " + JSON.stringify(err)); await ctx.close(); }

  for (const [sombre, W] of [[false, 390], [true, 390], [false, 1440]]) {
    const tag = " (" + W + " px, " + (sombre ? "sombre" : "clair") + ")", suf = "-" + W + (sombre ? "-sombre" : "-clair");
    const { ctx, p, err, envois, S } = await page(b, { sombre, w: W, h: W > 1000 ? 900 : 844 });
    if (W > 1000) ok(await p.evaluate(() => document.documentElement.classList.contains("ordi")), "à 1440 px avec souris, l'affichage ordinateur est actif (html.ordi)" + tag);
    // 1. Mon portrait : aperçu combiné en direct
    await p.evaluate(nettoyer); await p.evaluate(() => ouvrirPortrait()); await att(p, 500);
    const duo = () => p.evaluate(() => { const d = document.querySelector(".portrait .tp-duo"); if (!d) return null; const r = d.getBoundingClientRect(), c = document.querySelector(".portrait .rg-corps").getBoundingClientRect();
      return { av: d.querySelector(".tp-duo-av .av svg") ? d.querySelector(".tp-duo-av").innerHTML.replace(/(tt|fd|sv)\d+/g, "") : "", f1: !!d.querySelector(".tp-duo-f1 img[src^='data:'], .tp-duo-f1 svg"), def: !!d.querySelector("#tp-reset"), vu: r.top >= c.top - 1 && r.bottom <= innerHeight && r.height > 40 }; });
    const d0 = await duo();
    const clic = async (sel, ms) => { const okc = await p.evaluate(s => { const x = document.querySelector(s); if (!x) return false; x.click(); return true; }, sel); await att(p, ms || 200); return okc; };
    await clic('.portrait [data-tp="coupe"][data-v="5"]'); const d1 = await duo();
    await clic('.portrait [data-tp="style"][data-v="13"]'); await clic('.portrait [data-tp="dessous"][data-v="0"]'); const d2 = await duo();
    await p.evaluate(() => { const c = document.querySelector(".portrait .rg-corps"); c.scrollTop = c.scrollHeight; }); await att(p, 150);
    await clic('.portrait [data-tp="fond"][data-v="9"]'); const d3 = await duo();
    const presse = await p.evaluate(() => ({ coupe: document.querySelector('.portrait [data-tp="coupe"][data-v="5"]').getAttribute("aria-pressed"), fond: document.querySelector('.portrait [data-tp="fond"][data-v="9"]').getAttribute("aria-pressed"), tete: ECU.e.tete, haut: document.querySelector(".portrait .rg-corps").scrollTop }));
    ok(d0 && d0.av && d0.f1 && d0.def && d0.vu, "Mon portrait : aperçu combiné en haut (ta tête + ta F1) avec « ↺ Par défaut » bien visible" + tag);
    ok(d1.av !== d0.av && d2.av !== d1.av && d3.av !== d2.av && presse.coupe === "true" && presse.fond === "true", "Mon portrait : l'aperçu change à chaque toucher (coupe, tenue Costume, fond dégradé) et le choix est coché" + tag);
    ok(d3.vu && presse.haut > 200, "Mon portrait : l'aperçu reste en vue en bas de la liste (collé en haut), la liste ne remonte pas après un toucher" + tag);
    await p.screenshot({ path: DOSSIER + "/portrait-bas" + suf + ".png" });
    await p.evaluate(() => { document.querySelector(".portrait .rg-corps").scrollTop = 0; }); await att(p, 100);
    await p.screenshot({ path: DOSSIER + "/portrait-haut" + suf + ".png" });
    ok(!(await deborde(p)), "Mon portrait sans débordement horizontal" + tag);
    // 2. Par défaut remet tout
    const avantDef = await p.evaluate(() => ECU.e.tete);
    await clic("#tp-reset"); const def = await p.evaluate(() => ({ tete: ECU.e.tete, preset: presetTete("Kévin"), t: decodeTete(ECU.e.tete) }));
    ok(avantDef !== def.preset && def.tete === def.preset && def.t.fond === 0 && def.t.style < 7, "« ↺ Par défaut » remet tout le portrait (tête, tenue, fond)" + tag);
    // 3. on remet une tenue riche et on enregistre : partout sauf en course
    await clic('.portrait [data-tp="style"][data-v="9"]'); await clic('.portrait [data-tp="couleur"][data-v="12"]'); await clic('.portrait [data-tp="fond"][data-v="16"]'); await clic('.portrait [data-tp="lunettes"][data-v="4"]'); await clic('.portrait [data-tp="expr"][data-v="4"]');
    const voulu = await p.evaluate(() => ECU.e.tete);
    await clic("#pt-garder", 900);
    const partout = await p.evaluate(v => { const envoye = D.ecurie["Kévin"].equip.tete, t = decodeTete(envoye);
      const av = avatar("Kévin"), cours = avatarCourse("Kévin");
      return { envoye, t, motif: /fm"/.test(av) || /url\(#tt\d+fm\)/.test(av), cours: /fm"|fd"/.test(cours), classement: [...document.querySelectorAll(".av")].some(a => /url\(#tt\d+fm\)/.test(a.innerHTML)) }; }, voulu);
    ok(envois.length === 1 && envois[0].tete === voulu && S.ecurie["Kévin"].equip.tete === voulu && partout.envoye === voulu && partout.t.style === 9 && partout.t.fond === 16 && partout.t.lunettes === 4,
      "Enregistrer : la tête riche (Sweat turquoise, fond Rayures, aviateur, clin d'œil) part au serveur, il la garde telle quelle et l'appli la relit (" + voulu + ")" + tag);
    ok(partout.motif && partout.classement && !partout.cours, "le fond du portrait se voit partout où l'avatar s'affiche (classement…), mais pas en course (fond de sa couleur)" + tag);
    // 4. Écurie : aperçu combiné dans l'éditeur, Mes F1
    await p.evaluate(nettoyer);
    await p.evaluate(() => { ETAT.podium = "ecurie"; ECU = null; ECU_SLOT = "pilote"; ECU_PED = false; garder(); allerA("trophees"); rendreTrophees(); scrollTo(0, 0); }); await att(p, 900);
    const ecu0 = await p.evaluate(() => ({ grille: [...document.querySelectorAll("#v-trophees .grille-dep .av")].some(a => /url\(#tt\d+fm\)/.test(a.innerHTML)), show: /url\(#tt\d+fm\)/.test((document.querySelector("#v-trophees .showroom .sr-id") || {}).innerHTML || ""),
      mf1: document.querySelectorAll("#v-trophees .mes-f1 [data-f1-garder]").length }));
    ok(ecu0.grille && ecu0.show && ecu0.mf1 === 4, "Écurie : le portrait (avec son fond) dans la carte de la F1 et la grille ; 4 emplacements « Mes F1 » sous la voiture" + tag);
    await p.evaluate(() => document.querySelector("#v-trophees [data-ecu-ouvrir]").click()); await att(p, 500);
    await p.evaluate(() => scrollBy(0, document.querySelector('#v-trophees [data-tp="style"]').getBoundingClientRect().top - 420)); await att(p, 200);
    const e0 = await p.evaluate(() => { const d = document.querySelector("#v-trophees .tp-duo"), r = d && d.getBoundingClientRect(); return d && { av: d.querySelector(".tp-duo-av").innerHTML.replace(/(tt|fd|sv)\d+/g, ""), f1: !!d.querySelector(".tp-duo-f1 img, .tp-duo-f1 svg"), vu: r.top >= 0 && r.bottom < innerHeight && r.top < 200 }; });
    await p.evaluate(() => document.querySelector('#v-trophees [data-tp="style"][data-v="11"]').click()); await att(p, 400);
    const e1 = await p.evaluate(() => { const d = document.querySelector("#v-trophees .tp-duo"), r = d && d.getBoundingClientRect(); return d && { av: d.querySelector(".tp-duo-av").innerHTML.replace(/(tt|fd|sv)\d+/g, ""), vu: r.top >= 0 && r.bottom < innerHeight, show: document.querySelector("#v-trophees .showroom .sr-id").innerHTML.length }; });
    ok(e0 && e0.f1 && e0.vu && e1 && e1.vu && e1.av !== e0.av, "Écurie › Pilote › Modifier : l'aperçu tête + F1 reste collé en haut en défilant et change en direct (Blouson)" + tag);
    await p.screenshot({ path: DOSSIER + "/ecurie-editeur" + suf + ".png" });
    // Mes F1 : garder la F1 actuelle, en changer, garder, remettre la 1re
    await p.evaluate(() => { document.querySelector("#v-trophees [data-ecu-ouvrir]").click(); }); await att(p, 300);
    await p.evaluate(() => { scrollTo(0, 0); document.querySelector('#v-trophees .mes-f1 [data-f1-garder="0"]').click(); }); await att(p, 300);
    const l0 = await p.evaluate(() => ({ livree: ECU.e.livree, casque: ECU.e.casque, num: ECU.e.numero, mem: JSON.parse(localStorage.getItem("versus.mesF1") || "{}"), plein: !!document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="0"]'), on: (document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="0"]') || {}).getAttribute && document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="0"]').getAttribute("aria-pressed") }));
    const autre = await p.evaluate(async () => { const l = idsSlot("livree").filter(id => debloques("Kévin").has("livree." + id) && id !== ECU.e.livree), c = idsSlot("casque").filter(id => debloques("Kévin").has("casque." + id) && id !== ECU.e.casque);
      document.querySelector('[data-ecu-cat="livree"]').click(); await new Promise(r => setTimeout(r, 250)); document.querySelector('.it[data-slot="livree"][data-item="' + l[0] + '"]').click(); await new Promise(r => setTimeout(r, 300));
      document.querySelector('[data-ecu-cat="casque"]').click(); await new Promise(r => setTimeout(r, 250)); document.querySelector('.it[data-slot="casque"][data-item="' + c[0] + '"]').click(); await new Promise(r => setTimeout(r, 300));
      ECU.e.numero = 7; document.querySelector('#v-trophees .mes-f1 [data-f1-garder="1"]').click(); await new Promise(r => setTimeout(r, 300));
      return { livree: ECU.e.livree, casque: ECU.e.casque, l: l[0], c: c[0] }; });
    await p.evaluate(() => { document.querySelectorAll(".toast").forEach(x => x.classList.remove("on")); document.querySelector("#v-trophees .mes-f1").scrollIntoView({ block: "center" }); }); await att(p, 250);
    await p.screenshot({ path: DOSSIER + "/mes-f1" + suf + ".png" });
    await p.evaluate(() => document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="0"]').click()); await att(p, 500);
    const l1 = await p.evaluate(() => ({ livree: ECU.e.livree, casque: ECU.e.casque, num: ECU.e.numero, modif: ecuModifie(), on: document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="0"]').getAttribute("aria-pressed"), on1: document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="1"]').getAttribute("aria-pressed") }));
    ok(l0.plein && l0.on === "true" && l0.mem["Kévin"] && l0.mem["Kévin"][0] && l0.mem["Kévin"][0].livree === l0.livree, "Mes F1 : « ＋ garder » range la F1 actuelle (livrée, casque, numéro…) sur le téléphone, la miniature apparaît et est cochée" + tag);
    ok(autre.livree === autre.l && autre.casque === autre.c && l1.livree === l0.livree && l1.casque === l0.casque && l1.num === l0.num && l1.on === "true" && l1.on1 === "false", "Mes F1 : après d'autres essais, un toucher sur la F1 n° 1 la remet entière (livrée, casque, numéro)" + tag);
    const teteAvant = await p.evaluate(() => ECU.e.tete);
    await p.evaluate(() => document.querySelector('#v-trophees .mes-f1 [data-f1-mettre="1"]').click()); await att(p, 400);
    const nEnv = envois.length;
    await p.evaluate(() => document.querySelector("#ecu-garder-haut, #ecu-garder").click()); await att(p, 900);
    const garde = envois.length === nEnv + 1 && envois[envois.length - 1].livree === autre.l && envois[envois.length - 1].numero === 7 && envois[envois.length - 1].tete === teteAvant;
    ok(garde, "Mes F1 : la F1 n° 2 remise puis « 💾 Enregistrer » part au serveur (livrée, numéro), sans toucher au portrait en cours " + JSON.stringify({ n: envois.length - nEnv, livree: (envois[envois.length - 1] || {}).livree }) + tag);
    // mémoire bloquée : rien ne casse
    const bloque = await p.evaluate(async () => { const g = Storage.prototype.getItem, s = Storage.prototype.setItem; Storage.prototype.getItem = () => { throw new Error("bloqué"); }; Storage.prototype.setItem = () => { throw new Error("bloqué"); };
      let r = true; try { ECU = null; rendreTrophees(); document.querySelector('#v-trophees .mes-f1 [data-f1-garder="2"]').click(); await new Promise(x => setTimeout(x, 200)); r = !!document.querySelector("#v-trophees .showroom"); } catch (e) { r = false; }
      Storage.prototype.getItem = g; Storage.prototype.setItem = s; return r; });
    ok(bloque, "Mes F1 : mémoire du téléphone bloquée = l'écurie marche quand même" + tag);
    // catégorie Avatar : le fond de l'écurie reste visible dans ses vignettes
    await p.evaluate(async () => { ECU = null; rendreTrophees(); document.querySelector('[data-ecu-cat="fond"]').click(); await new Promise(r => setTimeout(r, 300)); });
    const av = await p.evaluate(() => ({ propres: [...document.querySelectorAll('.eta-g[data-eta-l="fond"] .av')].every(a => !/url\(#tt\d+f[dm]\)/.test(a.innerHTML)), note: !!document.querySelector(".ecu-fdp") }));
    ok(av.propres && av.note, "Écurie › Avatar : les vignettes montrent le fond de l'écurie (pas celui du portrait), et une phrase dit que le fond du portrait passe devant" + tag);
    ok(!(await deborde(p)), "Écurie sans débordement horizontal" + tag);
    // classement
    await p.evaluate(() => { allerA("classement"); scrollTo(0, 0); }); await att(p, 600);
    await p.screenshot({ path: DOSSIER + "/classement" + suf + ".png" });
    ok(!err.length, "0 erreur JS " + JSON.stringify(err) + tag);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
