/* Test 09/12/2026 · 🎭 L'accessoire choisi dans « Mon portrait » (Théo : « Nicolas voulait enlever le bonnet de Noël et ne pouvait pas »).
   Lancer depuis la racine, serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/taccessoire-profil.js   (PORT=… pour un autre port, CAPTURES=… pour le dossier des captures)
   Aucune vraie donnée : le serveur Google est intercepté (chiffres inventés).
   Vérifie : la rubrique « 🎭 Accessoire » (Du mois · Aucun · chaque accessoire déjà sorti, jamais un mois à venir, rien avant décembre 2026) ;
   « Aucun » enlève tout de la tête (accessoire du mois, costume mérité, couronne de houx) partout (classement, course, avatar) et chez les autres ;
   un ancien accessoire se remet ; un choix d'un mois à venir (envoyé de force) retombe sur l'automatique ; l'enregistrement part au serveur avec l'écurie
   (champ « accessoire » : "" = automatique) ; 0 erreur JS ; captures 390 px clair et sombre (rubrique, portrait sans bonnet, classement). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "accessoire-profil");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const CLES = ["noel", "dunes", "chateau", "terrier", "anneau", "pandora", "etoiles", "ratatouille", "envers", "odyssee", "chocolat", "titans", "multivers"];
const SEL = CLES.map(k => ".t-acc-" + k).join(", ");
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [0, val, 0, r, 0].concat(Array(20).fill(0))];
function donnees(session, ecurie) {
  const personnes = NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 1000 + i, 0.01), ligne(202611, 1010 + i * 3, 0.01 + i / 200)] }));
  return { ok: true, version: 87, genere: "2026-11-25T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes,
    marche: { indices: ["S&P 500"], mois: [[202610, 0.004, 0.005], [202611, 0.004, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
/** écurie de départ : Nicolas a choisi « aucun », Clément le bonnet, Devlin un accessoire de janvier (à venir : doit être ignoré), Kévin rien (automatique) */
const ECU0 = () => ({ "Nicolas": { equip: { pilote: "tete", accessoire: "aucun" } }, "Clément": { equip: { pilote: "tete", accessoire: "noel" } }, "Devlin": { equip: { pilote: "tete", accessoire: "dunes" } }, "Kévin": { equip: { pilote: "tete" } } });
async function ouvrir(b, quand, o) {
  o = o || {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date(quand));
  const ecurie = o.ecurie || ECU0(), data = donnees(o.session || { role: "perso", nom: "Nicolas" }, ecurie);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") { envois.push(c); const eq = Object.assign({}, c.equip); if (!eq.accessoire) delete eq.accessoire; eq.accMois = +quand.slice(0, 4) * 100 + +quand.slice(5, 7);   // 16/12/2026 : comme le vrai serveur (V189, API.js) : le mois du choix, sinon l'appli l'ignore hors décembre
      ecurie[c.personne] = { equip: eq };
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "Écurie enregistrée 🏎️", ecurie }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" ? { ok: true, ouvert: false } : data) }); });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.bullePortrait", "1"); localStorage.setItem("versus.saison1", "1");
    localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.deJanvier", "1"); localStorage.setItem("versus.feteChauffe", "202612"); localStorage.setItem("versus.aideVisite", "1"); localStorage.setItem("versus.portraitOu", "1"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .ere-voile, .f1-file, .bulle-nouv").forEach(x => x.remove()));
  await p.evaluate(v => { ACC_PROFIL_JOUEURS = !v; RACC_ACC_JOUEURS = !v; }, !!o.verrou);   // le test vérifie la rubrique telle que les joueurs l'auront
  return { p, ctx, err, envois };
}
/** enlève les fenêtres qui s'ouvrent toutes seules (révélations, bulles) avant une capture */
const VOILES = () => document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .ere-voile, .f1-file, .bulle-nouv, [role=dialog]").forEach(x => x.remove());
/** l'accessoire dessiné sur une tête (classe t-acc-*), ou null */
const accDe = (p, html) => p.evaluate(([h, SEL]) => { const d = document.createElement("div"); d.innerHTML = h; const g = d.querySelector(SEL); return g ? [...g.classList].find(c => /^t-acc-(?!or|neuf)/.test(c)).slice(6) : null; }, [html, SEL]);
const rubrique = p => p.evaluate(() => { const r = document.querySelector(".regles.portrait .tp-accs"); if (!r) return null;
  return { choix: [...r.querySelectorAll("[data-acc-choix]")].map(b => b.dataset.accChoix), presse: (r.querySelector('[data-acc-choix][aria-pressed="true"]') || {}).dataset?.accChoix, texte: r.innerText }; });

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  // 0. Tant que Théo n'a pas validé : la rubrique n'existe pas pour un joueur
  { const V = await ouvrir(b, "2026-12-09T10:00:00", { verrou: true });
    ok(await V.p.evaluate(() => htmlChoixAccessoire("Nicolas", equipDe("Nicolas")) === ""), "verrou : pas de rubrique « Accessoire » pour un joueur tant qu'ACC_PROFIL_JOUEURS est faux");
    errs.push(...V.err); await V.ctx.close(); }
  // 1. Le 9/12/2026, Nicolas (« aucun ») : rien sur sa tête, partout ; les autres gardent le bonnet ; Devlin (accessoire à venir) retombe sur le bonnet
  const A = await ouvrir(b, "2026-12-09T10:00:00");
  const eqs = await A.p.evaluate(() => Object.fromEntries(["Nicolas", "Clément", "Devlin", "Kévin"].map(n => [n, equipDe(n).accessoire])));
  ok(eqs.Nicolas === "aucun" && eqs["Clément"] === "noel" && eqs.Devlin === "" && eqs["Kévin"] === "", "equipDe : Nicolas « aucun », Clément le bonnet, Devlin (janvier, pas sorti) → automatique, Kévin automatique " + JSON.stringify(eqs));
  const partout = await A.p.evaluate(() => { const r = {}; for (const n of ["Nicolas", "Kévin", "Devlin", "Clément"]) r[n] = { av: avatar(n), course: avatarCourse(n), course2: avatarCourse(n, { vignette: true }) }; return r; });
  for (const n of ["Nicolas", "Kévin", "Devlin", "Clément"]) {
    const v = [await accDe(A.p, partout[n].av), await accDe(A.p, partout[n].course), await accDe(A.p, partout[n].course2)], att = n === "Nicolas" ? null : "noel";
    // 🎭 Théo, 16/12/2026 : sur la carte (course), chacun porte l'accessoire du thème en cours, même avec « aucun » ; ailleurs, son choix
    ok(v[0] === att && v[1] === "noel" && v[2] === "noel", n + " : " + (att ? "le bonnet" : "aucun accessoire") + " dans l'avatar, le bonnet du mois en course " + JSON.stringify(v));
  }
  ok(!Object.values(partout).some(x => /t-acc-dunes/.test(x.av + x.course)), "Devlin : l'accessoire de janvier (à venir) n'apparaît nulle part");
  // le classement (ce que tout le monde voit)
  await A.p.evaluate(async () => { try { montrerVue("classement"); } catch (e) { } await new Promise(r => setTimeout(r, 500)); });
  const cl = await A.p.evaluate(SEL => ({ n: document.querySelectorAll(".av-tete").length, avec: document.querySelectorAll(".av-tete :is(" + SEL + ")").length }), SEL);
  ok(cl.n >= 5 && cl.avec >= 1 && cl.avec < cl.n, "classement : des têtes avec bonnet, d'autres sans (Nicolas) " + JSON.stringify({ n: cl.n, avec: cl.avec }));
  await A.p.evaluate(VOILES); await A.p.waitForTimeout(150); await A.p.screenshot({ path: DOSSIER + "/classement-clair.png" });
  // costume mérité et couronne de houx : « aucun » les enlève aussi ; un accessoire choisi passe devant
  const sp = await A.p.evaluate(() => { const sk = Object.keys(SKINS_TETE).find(k => k !== "noel") || "noel", e = equipDe("Nicolas"), morceau = (SKINS_TETE[sk](couleur("Nicolas")).dessus || "").slice(0, 80);
    const tout = (x) => svgTete("Nicolas", Object.assign({}, e, x), true);
    return { sk, aucunSkin: !tout({ skin: sk, accessoire: "aucun" }).includes(morceau), autoSkin: tout({ skin: sk, accessoire: "" }).includes(morceau), choisiSkin: !tout({ skin: sk, accessoire: "noel" }).includes(morceau) && /t-acc-noel/.test(tout({ skin: sk, accessoire: "noel" })),
      aucunHoux: !/hx-grand/.test(tout({ finition: "houx", accessoire: "aucun" })), autoHoux: /hx-grand/.test(tout({ finition: "houx", accessoire: "" })), apercuAdmin: /t-acc-titans/.test(tout({ accessoire: "aucun", acc: "titans" })) }; });
  ok(sp.aucunSkin && sp.autoSkin && sp.choisiSkin, "costume mérité (" + sp.sk + ") : montré en automatique, enlevé par « aucun », remplacé par l'accessoire choisi " + JSON.stringify(sp));
  ok(sp.aucunHoux && sp.autoHoux, "couronne de houx du roi de Noël : sur la tête en automatique, enlevée par « aucun »");
  ok(sp.apercuAdmin, "un accessoire imposé (aperçu admin, planche) reste prioritaire");
  // 2. Mon portrait : la rubrique, puis « Du mois », puis le bonnet, chaque fois enregistré au serveur
  await A.p.evaluate(() => ouvrirPortrait()); await A.p.waitForTimeout(400);
  let r = await rubrique(A.p);
  // 16/12/2026 : depuis la v23.10 (Théo, 12/12 : « ça prend toute la place »), l'accessoire du mois n'est plus proposé deux fois : en décembre, le bonnet = « Du mois »
  ok(r && JSON.stringify(r.choix) === '["","aucun"]' && r.presse === "aucun", "9/12 · rubrique 🎭 Accessoire : Du mois (le bonnet) · Aucun (rien d'autre), « Aucun » coché " + JSON.stringify(r && r.choix));
  ok(r && !/Chèche|Écharpe|Chapeau|Cape|Natte|Casque|Toque|Bandeau|Couronne|Éclat/.test(r.texte), "aucun nom d'accessoire à venir dans la rubrique");
  const apercu = await A.p.evaluate(SEL => !document.querySelector(".regles.portrait .tp-duo-av :is(" + SEL + ")"), SEL);
  ok(apercu, "l'aperçu en haut de Mon portrait reste sans accessoire (on voit ses cheveux pendant qu'on règle sa tête)");
  await A.p.evaluate(() => document.querySelector(".regles.portrait .tp-accs").scrollIntoView({ block: "center" })); await A.p.waitForTimeout(200);
  await A.p.screenshot({ path: DOSSIER + "/rubrique-clair.png" });
  await A.p.click('.regles.portrait [data-acc-choix=""]'); await A.p.waitForTimeout(200);
  r = await rubrique(A.p); ok(r && r.presse === "", "toucher « Du mois » le coche");
  await A.p.click("#pt-garder"); await A.p.waitForTimeout(800);
  let env = A.envois[A.envois.length - 1];
  ok(env && env.personne === "Nicolas" && !env.equip.accessoire, "Enregistrer : envoyé au serveur avec l'écurie, accessoire vide (= celui du mois) " + JSON.stringify(env && env.equip.accessoire));
  ok(await accDe(A.p, await A.p.evaluate(() => avatar("Nicolas"))) === "noel", "Nicolas porte de nouveau le bonnet du mois");
  await A.p.evaluate(() => ouvrirPortrait()); await A.p.waitForTimeout(300);
  await A.p.click('.regles.portrait [data-acc-choix="aucun"]'); await A.p.click("#pt-garder"); await A.p.waitForTimeout(800);
  env = A.envois[A.envois.length - 1];
  ok(env && env.equip.accessoire === "aucun" && (await accDe(A.p, await A.p.evaluate(() => avatar("Nicolas")))) === null, "« Aucun » enregistré : parti au serveur, plus rien sur la tête");
  // portrait sans bonnet, en grand, à côté de celui de Kévin (automatique)
  await A.p.evaluate(() => { const d = document.createElement("div"); d.id = "duo-test"; d.style.cssText = "position:fixed;inset:0;z-index:99999;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:600 15px sans-serif";
    d.innerHTML = '<div style="display:flex;gap:24px">' + [["Nicolas", "Nicolas · Aucun"], ["Kévin", "Kévin · Du mois"]].map(([n, l]) => '<div style="text-align:center"><span style="display:inline-block;width:140px;height:140px">' + avatar(n) + "</span><div>" + l + "</div></div>").join("") + "</div>";
    d.querySelectorAll(".av").forEach(a => { a.style.width = "100%"; a.style.height = "100%"; }); document.body.appendChild(d); });
  await A.p.waitForTimeout(200); await A.p.screenshot({ path: DOSSIER + "/portrait-clair.png" });
  errs.push(...A.err); await A.ctx.close();
  // 3. Mode sombre : mêmes captures
  const S = await ouvrir(b, "2026-12-09T10:00:00", { sombre: true });
  await S.p.evaluate(async () => { try { montrerVue("classement"); } catch (e) { } await new Promise(r => setTimeout(r, 500)); }); await S.p.evaluate(VOILES); await S.p.waitForTimeout(150); await S.p.screenshot({ path: DOSSIER + "/classement-sombre.png" });
  await S.p.evaluate(() => ouvrirPortrait()); await S.p.waitForTimeout(300);
  await S.p.evaluate(() => document.querySelector(".regles.portrait .tp-accs").scrollIntoView({ block: "center" })); await S.p.waitForTimeout(200);
  await S.p.screenshot({ path: DOSSIER + "/rubrique-sombre.png" });
  const lisible = await S.p.evaluate(() => { const r = document.querySelector(".regles.portrait .tp-accs"), bs = [...r.querySelectorAll("[data-acc-choix]")];
    return { deborde: document.documentElement.scrollWidth > 390, dehors: bs.some(x => { const q = x.getBoundingClientRect(); return q.right > 392 || q.left < -2; }), haut: Math.min(...bs.map(x => x.getBoundingClientRect().height)) }; });
  ok(!lisible.deborde && !lisible.dehors && lisible.haut >= 40, "390 px (sombre) : la rubrique tient dans l'écran, boutons d'au moins 40 px de haut " + JSON.stringify(lisible));
  await S.p.evaluate(() => { document.querySelector(".regles.portrait").remove(); const d = document.createElement("div"); d.style.cssText = "position:fixed;inset:0;z-index:99999;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:600 15px sans-serif";
    d.innerHTML = '<div style="display:flex;gap:24px">' + [["Nicolas", "Nicolas · Aucun"], ["Kévin", "Kévin · Du mois"]].map(([n, l]) => '<div style="text-align:center"><span style="display:inline-block;width:140px;height:140px">' + avatar(n) + "</span><div>" + l + "</div></div>").join("") + "</div>";
    d.querySelectorAll(".av").forEach(a => { a.style.width = "100%"; a.style.height = "100%"; }); document.body.appendChild(d); });
  await S.p.waitForTimeout(200); await S.p.screenshot({ path: DOSSIER + "/portrait-sombre.png" });
  errs.push(...S.err); await S.ctx.close();
  // 4. Le calendrier : rien avant décembre 2026 ; en mars 2027, bonnet + janvier + février + mars, jamais avril ; un ancien accessoire se remet
  const N = await ouvrir(b, "2026-11-25T10:00:00");
  await N.p.evaluate(() => ouvrirPortrait()); await N.p.waitForTimeout(300);
  ok(!(await rubrique(N.p)), "25/11/2026 : pas encore de rubrique Accessoire (rien n'est sorti)");
  errs.push(...N.err); await N.ctx.close();
  const M = await ouvrir(b, "2027-03-05T10:00:00");
  await M.p.evaluate(() => ouvrirPortrait()); await M.p.waitForTimeout(300);
  r = await rubrique(M.p);
  ok(r && JSON.stringify(r.choix) === '["","aucun","chateau","dunes","noel"]', "5/3/2027 : Du mois (mars, pas en double depuis la v23.10) · Aucun · février · janvier · bonnet (le plus récent d'abord), jamais avril " + JSON.stringify(r && r.choix));
  ok(r && /déc\. 26/.test(r.texte) && /janv\. 27/.test(r.texte), "chaque accessoire dit son mois de sortie");
  await M.p.click('.regles.portrait [data-acc-choix="noel"]'); await M.p.click("#pt-garder"); await M.p.waitForTimeout(800);
  env = M.envois[M.envois.length - 1];
  const vu = await M.p.evaluate(() => [avatar("Nicolas"), avatarCourse("Nicolas"), avatar("Kévin")]);
  ok(env && env.equip.accessoire === "noel" && (await accDe(M.p, vu[0])) === "noel" && (await accDe(M.p, vu[1])) === "terrier" && (await accDe(M.p, vu[2])) === "terrier", "mars 2027 : Nicolas remet le bonnet de Noël (enregistré, partout sauf la carte de course, où chacun porte celui du thème : règle de Théo du 16/12/2026) ; Kévin garde celui du mois " + JSON.stringify([env && env.equip.accessoire, await accDe(M.p, vu[0]), await accDe(M.p, vu[1]), await accDe(M.p, vu[2])]));
  const fut = await M.p.evaluate(() => { D.ecurie["Nicolas"].equip.accessoire = "anneau"; return [equipDe("Nicolas").accessoire, avatar("Nicolas")]; });
  ok(fut[0] === "" && (await accDe(M.p, fut[1])) === "terrier", "un accessoire d'avril (à venir) forcé dans les données retombe sur celui du mois");
  errs.push(...M.err); await M.ctx.close();
  // 4 bis. L'aperçu du haut de Mon portrait montre l'accessoire choisi (Théo, 09/12 : « la visualisation en haut ne se fait pas »)
  { const H = await ouvrir(b, "2026-12-09T10:00:00"); await H.p.evaluate(() => ouvrirPortrait()); await H.p.waitForTimeout(300);
    const haut = async () => accDe(H.p, await H.p.evaluate(() => (document.querySelector(".regles.portrait .tp-duo-av") || {}).innerHTML || ""));
    await H.p.click('.regles.portrait [data-acc-choix=""]'); await H.p.waitForTimeout(200); const a1 = await haut();   // 16/12/2026 : en décembre le bonnet = « Du mois » (v23.10, plus de doublon)
    await H.p.click('.regles.portrait [data-acc-choix="aucun"]'); await H.p.waitForTimeout(200); const a2 = await haut();
    ok(a1 === "noel" && a2 === null, "l'aperçu en haut de Mon portrait suit le choix : bonnet puis rien " + JSON.stringify([a1, a2]));
    errs.push(...H.err); await H.ctx.close(); }
  // 4 ter. 👑 v25.03 (Théo, 02/01/2027, retour de Nicolas) : le roi de Noël retrouve sa couronne parmi les chapeaux, dans la Vitrine, en un toucher
  for (const fin of ["houx", "aucune"]) { const H = await ouvrir(b, "2027-01-02T10:00:00", { ecurie: { Nicolas: { equip: { pilote: "tete", finition: fin, accessoire: "noel", accMois: 202701 } } } }), P = H.p, f = " (finition " + fin + ")";
    await P.evaluate(() => { window.aventRoiNoel = aventRoiNoel = () => "Nicolas"; ouvrirChoixAccessoire(); }); await P.waitForTimeout(700);
    const lis = () => P.evaluate(() => { const B = [...document.querySelectorAll("#vit-pan [data-vit-chapeau]")]; return { v: B.map(x => x.dataset.vitChapeau), on: B.filter(x => x.getAttribute("aria-pressed") === "true").map(x => x.dataset.vitChapeau), houx: B.filter(x => x.querySelector(".hx-grand")).map(x => x.dataset.vitChapeau), ligne: !!document.querySelector(".vit-vu .hx-grand"), cell: document.querySelector('[data-vit-ouv="acc"]').innerText }; });
    const met = async v => { await P.evaluate(v => document.querySelector('#vit-pan [data-vit-chapeau="' + v + '"]').click(), v); await P.waitForTimeout(700); return lis(); };
    const a = await lis(), duMois = fin === "houx" ? "dunes" : "";
    ok(a.v.join() === "houx," + duMois + ",aucun,noel" && a.on.join() === "noel" && a.houx.join() === "houx" && !a.ligne, "roi de Noël avec le bonnet : sa couronne est dans la liste, chaque bouton montre le bon chapeau" + f + " " + JSON.stringify(a));
    const c = await met("houx"); ok(c.on.join() === "houx" && c.ligne && /Couronne/.test(c.cell) && H.envois.slice(-1)[0].equip.accessoire === "houx", "un toucher sur la couronne : mise et enregistrée" + f + " " + JSON.stringify(c));
    const d = await met(duMois); ok(d.on.join() === duMois && !d.ligne, "« Du mois » : le chapeau du mois revient, la couronne s'enlève" + f + " " + JSON.stringify(d));
    const e2 = await met("aucun"); ok(e2.on.join() === "aucun" && !e2.ligne, "« Aucun » : plus rien" + f);
    await met("houx"); await P.clock.setFixedTime(new Date("2027-02-02T10:00:00")); ok(await P.evaluate(() => /hx-grand/.test(avatar("Nicolas"))), "le mois d'après, la couronne reste (gagnée pour toujours)" + f);
    ok(!(await P.evaluate(() => /houx/.test(htmlChoixAccessoire("Kévin", equipDe("Kévin"))))), "un autre joueur ne voit pas la couronne dans ses chapeaux" + f);
    errs.push(...H.err); await H.ctx.close(); }
  // 5. Les raccourcis 🎭 (Théo, 09/12) : depuis ma fiche (toucher mon nom) et depuis Podium › 🗄️ Vitrine, on arrive sur le choix de l'accessoire
  for (const sombre of [false, true]) {
    const R = await ouvrir(b, "2026-12-09T10:00:00", { sombre }), suf = sombre ? "-sombre" : "";
    await R.p.evaluate(async () => { ETAT.fiche = "Nicolas"; garder(); allerA("fiche"); await new Promise(r => setTimeout(r, 600)); document.querySelectorAll(".revel, .tuto, .ba").forEach(x => x.remove()); scrollTo(0, 0); });
    ok(await R.p.evaluate(() => !!document.querySelector("[data-racc-acc]")), "ma fiche : bouton 🎩 Mon chapeau" + suf);
    await R.p.screenshot({ path: DOSSIER + "/raccourci-fiche" + suf + ".png" });
    await R.p.click("[data-racc-acc]"); await R.p.waitForTimeout(500);
    const vis = await R.p.evaluate(() => { const r = document.querySelector("#vit-pan.vit-chap"); if (!r) return false; const b = r.getBoundingClientRect(); return b.top >= 0 && b.top < innerHeight; });
    ok(vis, "toucher 🎩 ouvre la Vitrine sur les chapeaux, visibles à l'écran" + suf);   // v25.03
    await R.p.screenshot({ path: DOSSIER + "/raccourci-ouvert" + suf + ".png" });
    const autre = await R.p.evaluate(async () => { document.querySelectorAll(".regles").forEach(x => x.remove()); ETAT.fiche = "Kévin"; garder(); allerA("fiche"); await new Promise(r => setTimeout(r, 500)); return !!document.querySelector("[data-racc-acc]"); });
    ok(!autre, "la fiche d'un autre pilote n'a pas le bouton" + suf);
    errs.push(...R.err); await R.ctx.close();
  }
  ok(!errs.length, "0 erreur JS " + JSON.stringify(errs.slice(0, 3)));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
