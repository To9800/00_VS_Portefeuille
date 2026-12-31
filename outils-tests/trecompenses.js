/* Test (A_FAIRE n° 10, construit le 15-16/12/2026) · ⚖️ récompenses à la hauteur :
   🧤 la livrée « Gant de l'infini » (gagnée avec les 6 pierres du Gant ; rien avant 2027, rien pour qui ne l'a pas),
   🧤 le Gant GARDÉ À VIE (pierres cumulées sur toutes les saisons, mention « 1er ») et ✨ la traînée « Pierres d'infinité » (Théo, 15/12/2026),
   👑 le jour d'or (24 h d'appli dorée pour tout le monde après le premier million, puis tout revient ; jamais un montant ; après la cérémonie),
   💰 les souvenirs des 2e à 5e millionnaires (ordre du serveur : D.millionnaires ; sans lui, rien).
   Fausses données uniquement (serveur Google intercepté). Lancer : PORT=… node outils-tests/trecompenses.js
   CAPTURES=<dossier> pour les captures (390 px, ×2, clair et sombre). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "recompenses");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const R = { 202701: [0.02, 0.06, 0.01, 0.005, -0.03], 202702: [0.01, 0, 0.055, -0.02, 0.07] };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function personne(nom, i) {
  const rows = [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)]; let v = 1010;
  [202701, 202702].forEach(k => { v = Math.round(v * (1 + R[k][i]) + 50); rows.push(ligne(k, v, R[k][i])); });
  return { nom, rows };
}
function donnees(o) {
  return { ok: true, version: 85, genere: "2027-03-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes: NOMS.map(personne),
    marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005], [202701, 0.008], [202702, 0.015]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: o.ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: o.pm || null, millionnaires: o.millionnaires, session: o.session || { role: "perso", nom: "Théo" },
    monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.calme ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date(o.quand || "2027-03-10T15:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "tresors") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, tresors: [], trouves: [], total: 0 }) });
    if (c.action === "million") { (o.millions || []).push(c.personne); return r.fulfill({ contentType: "application/json", body: JSON.stringify(o.repMillion ? o.repMillion(c.personne) : { ok: true, message: "" }) }); }   // réponse du faux serveur, comme le vrai : { message, premierMillion, millionnaires }   // 💰 l'annonce d'un millionnaire (comptée, jamais un montant)
    if (c.action === "tickets" || c.action === "avent" || c.action === "jeux") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees(o)) }); });
  await p.addInitScript(a => { ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.gpVu." + y, "209912")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x");
    ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.saison1", "versus.ecurieTeaser", "versus.piegeMois.202703", "versus.chauffe1", "versus.chauffeFete", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.exclVus", "[]");
    if (a.vu) localStorage.setItem("versus.ereVue", a.vu);   // le sacre déjà vu sur cet appareil
    if (a.vue2d) localStorage.setItem("versus.ecuVue", "2d"); }, { vu: o.vu, vue2d: o.vue2d });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  return { ctx, p, err };
}
async function nettoyer(p) { await p.evaluate(() => { document.querySelectorAll('.revel, .regles, .tuto, .bulle-portrait, .nvs, .m-fete, [aria-modal="true"]').forEach(x => x.remove()); const t = document.getElementById("toast"); if (t) t.hidden = true; }); await p.waitForTimeout(150); }
/* le Gant complet pour Théo (6 pierres en 2027) : on remplace le calcul (les règles du Gant ne changent pas, seul l'objet gagné est testé ici) */
const gantComplet = p => p.evaluate(() => { window.etatGant = y => y === 2027 ? { "Théo": { p: [202701, 202701, 202702, 202702, 202702, 202702], n: 6 }, "Kévin": { p: [202701, 0, 0, 0, 0, 0], n: 1 } } : {}; });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
const SANS_MONTANT = t => !/\d[\d\s.,]*\s?€|€\s?\d|\b1\s?000\s?000\b|\b\d{1,3}(?:[\s.]\d{3}){2,}\b/.test(t);
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const s = sombre ? " (sombre)" : " (clair)", cap = n => path.join(DOSSIER, n + "-" + (sombre ? "sombre" : "clair") + ".png");

    /* ---------- 🧤 1. la livrée « Gant de l'infini » ---------- */
    { const { ctx, p, err } = await page(b, { sombre, ecurie: { "Théo": { equip: { livree: "gantinfini", numero: 7 } }, "Kévin": { equip: { livree: "gantinfini" } } }, vue2d: true });
      const avant = await p.evaluate(() => ({ t: debloques("Théo").has("livree.gantinfini"), lv: equipDe("Théo").livree }));
      ok(!avant.t && avant.lv !== "gantinfini", "🧤 sans le Gant complet, la livrée n'est pas à Théo (même enregistrée, elle retombe sur la base)" + s, avant);
      await gantComplet(p);
      const r = await p.evaluate(() => ({ t: debloques("Théo").has("livree.gantinfini"), k: debloques("Kévin").has("livree.gantinfini"), lvT: equipDe("Théo").livree, lvK: equipDe("Kévin").livree,
        org: origineItem("livree", "gantinfini"), rar: rareteItem("livree", "gantinfini").lib, nom: ITEMS.livree.gantinfini, premier: GANT.gain[0].join("."), lib: libGains(GANT.gain),
        txt: texteOrigineItem("Kévin", "livree", "gantinfini"), nomH: nomLivree("Théo", equipDe("Théo")),
        svg: svgVoiture({ nom: "Théo", e: equipDe("Théo") }), obj: svgObjet("livree", "gantinfini", 40), cl: LIVREES_CLAIRES.includes("gantinfini") }));
      ok(r.t && r.lvT === "gantinfini", "🧤 Gant complet (6 pierres en 2027) : Théo gagne et porte la livrée « Gant de l'infini »" + s, { t: r.t, lv: r.lvT });
      ok(!r.k && r.lvK !== "gantinfini", "🧤 Kévin (1 pierre sur 6) ne l'a pas : sa voiture garde la base" + s, { k: r.k, lv: r.lvK });
      ok(!!r.org.gant && r.rar === "Gant" && r.nom === "Gant de l'infini" && r.premier === "livree.gantinfini", "🧤 même mécanique que les autres objets du Gant (origine « gant », rareté « Gant », en tête des gains)" + s, { org: r.org, rar: r.rar });
      ok(/Gant de l'infini/.test(r.lib) && /6 pierres/.test(r.txt.p), "🧤 le texte du Gant annonce la livrée ; son « ? » dit « Allume les 6 pierres »" + s, { lib: r.lib, txt: r.txt });
      ok(/lv-gantinfini/.test(r.nomH), "🧤 le nom de Théo porte la livrée (or ciselé, fil des 6 pierres)" + s, r.nomH.slice(0, 80));
      const pierres = (r.svg.match(/class="gi-p"/g) || []).length, couleurs = ["#9B5CFF", "#3D8BFF", "#FF3B4E", "#FFD23D", "#2FD16A", "#FF8A2B"].every(c => r.svg.includes(c));
      ok(pierres === 6 && couleurs && r.cl, "🧤 dessin 2D : 6 pierres serties aux 6 couleurs du Gant, numéro en foncé sur l'or" + s, { pierres, couleurs });
      ok(["#9B5CFF", "#FF8A2B"].every(c => r.obj.includes(c)), "🧤 la petite icône de l'objet montre aussi les pierres" + s);
      // les pierres tiennent dans la caisse : rien ne déborde de la silhouette (mesuré sur le dessin 2D rendu)
      const deb = await p.evaluate(svg => { const d = document.createElement("div"); d.style.cssText = "position:fixed;left:0;top:0;width:480px"; d.innerHTML = svg; document.body.appendChild(d);
        const sv = d.querySelector("svg"), cl = sv.querySelector("clipPath path");
        const out = [...sv.querySelectorAll(".gi-s")].map(pa => { const bb = pa.getBBox(), M = sv.getScreenCTM().inverse().multiply(pa.getScreenCTM());   // la pierre est sertie (groupe tourné) : ses coins ramenés au repère de la voiture
          const pts = [[bb.x + bb.width / 2, bb.y], [bb.x + bb.width / 2, bb.y + bb.height], [bb.x, bb.y + bb.height / 2], [bb.x + bb.width, bb.y + bb.height / 2]];
          return pts.every(([x, y]) => cl.isPointInFill ? cl.isPointInFill(new DOMPoint(x, y).matrixTransform(M)) : true); });
        d.remove(); return out; }, r.svg);
      ok(deb.length === 6 && deb.every(Boolean), "🧤 mesure : les 6 pierres sont entièrement dans la carrosserie (rien de rogné)" + s, deb);
      // la vitrine de l'écurie (dessin 2D) avec la livrée portée
      await p.evaluate(async () => { ETAT.podium = "ecurie"; ECU = null; ECU_Q = null; garder(); montrerVue("trophees"); choisirCatEcu("livree"); rendreTrophees(); await new Promise(r => setTimeout(r, 900)); window.scrollTo(0, 0); });
      await nettoyer(p);
      const it = await p.evaluate(() => { const i = document.querySelector('#v-trophees .it[data-slot="livree"][data-item="gantinfini"]'); return i ? { n: i.querySelector(".it-n").textContent, on: i.classList.contains("on") } : null; });
      ok(it && /Gant de l'infini/.test(it.n) && it.on, "🧤 dans l'Écurie : la case « Gant de l'infini » est là, portée" + s, it);
      await p.screenshot({ path: cap("gant-ecurie-2d") });
      await p.evaluate(() => { const i = document.querySelector('#v-trophees .it[data-item="gantinfini"]'); if (i) i.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
      await p.screenshot({ path: cap("gant-ecurie-case") });
      ok(!err.length, "🧤 0 erreur JS" + s, err);
      await ctx.close(); }

    /* 🧤 2. la vitrine 3D (photo de la voiture) + rien avant 2027 */
    { const { ctx, p, err } = await page(b, { sombre, ecurie: { "Théo": { equip: { livree: "gantinfini", numero: 7 } } } });
      await gantComplet(p);
      await p.evaluate(async () => { ETAT.podium = "ecurie"; ECU = null; ECU_Q = null; garder(); montrerVue("trophees"); choisirCatEcu("livree"); rendreTrophees(); await new Promise(r => setTimeout(r, 2500)); window.scrollTo(0, 0); });
      await p.waitForTimeout(800); await nettoyer(p);
      const v3 = await p.evaluate(() => ({ gl: !!(window.Piste && Piste.supporte && Piste.supporte()), canvas: !!document.querySelector("#v-trophees canvas") }));
      ok(true, "🧤 vitrine 3D : WebGL " + (v3.gl ? "présent, voiture 3D montée" : "absent (dessin 2D)") + s, v3);
      await p.screenshot({ path: cap("gant-ecurie-3d") });
      ok(!err.length, "🧤 3D : 0 erreur JS" + s, err);
      await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, quand: "2026-12-20T10:00:00", ecurie: { "Théo": { equip: { livree: "gantinfini" } } } });
      const r = await p.evaluate(async () => { const lv = equipDe("Théo").livree; ETAT.podium = "ecurie"; ECU = null; ECU_Q = null; garder(); montrerVue("trophees"); if (typeof choisirCatEcu === "function") choisirCatEcu("livree"); rendreTrophees(); await new Promise(r => setTimeout(r, 700));
        return { lv, case: !!document.querySelector('#v-trophees .it[data-item="gantinfini"]'), texte: /Gant de l'infini/.test(document.body.innerText) }; });
      ok(r.lv !== "gantinfini" && !r.case && !r.texte, "🗓️ 20/12/2026 (tour de chauffe) : aucune trace de la livrée du Gant dans l'appli" + s, r);
      ok(!err.length, "🗓️ 0 erreur JS" + s, err);
      await ctx.close(); }

    /* ---------- 🧤 2 bis. le Gant GARDÉ À VIE + la traînée « Pierres d'infinité » (Théo, 15/12/2026) ---------- */
    { const { ctx, p, err } = await page(b, { sombre, quand: "2028-03-10T15:00:00", vue2d: true, ecurie: { "Théo": { equip: { livree: "gantinfini", trainee: "infinie", numero: 7 } }, "Clément": { equip: { trainee: "infinie" } } } });
      // les règles d'une saison ne changent pas (etatGant) : on fixe ce que chaque saison a allumé, et on vérifie le cumul à vie
      await p.evaluate(() => { window.etatGant = y => y === 2027 ? { "Théo": { p: [202703, 0, 202705, 202709, 0, 0], n: 3 }, "Kévin": { p: [202701, 202702, 202703, 202704, 202706, 202711], n: 6 }, "Clément": { p: [0, 202704, 0, 0, 0, 0], n: 1 } }
        : y === 2028 ? { "Théo": { p: [202801, 202802, 0, 0, 202803, 202802], n: 4 }, "Clément": { p: [0, 0, 202802, 0, 0, 0], n: 1 } } : {}; MEMO_GANT = { d: null, m: {} }; });
      const r = await p.evaluate(() => { const V = etatGantVie(); return { ys: anneesSaison(), t: V["Théo"], k: V["Kévin"], c: V["Clément"], dT: debloques("Théo").has("trainee.infinie"), dTl: debloques("Théo").has("livree.gantinfini"),
        dC: debloques("Clément").has("trainee.infinie"), trC: equipDe("Clément").trainee, trT: equipDe("Théo").trainee, bK: (badgesPossedes("Kévin").find(x => x.id === "gant") || {}), bT: (badgesPossedes("Théo").find(x => x.id === "gant") || {}),
        pier: Piste.pierres ? Piste.pierres("Clément") : null, pierT: Piste.pierres ? Piste.pierres("Théo") : null, gain: GANT.gain.map(g => g.join(".")), nomTr: ITEMS.trainee.infinie,
        orgTr: origineItem("trainee", "infinie"), rarTr: rareteItem("trainee", "infinie").lib, txtC: texteOrigineItem("Clément", "trainee", "infinie"),
        svg: svgVoiture({ nom: "Théo", e: equipDe("Théo") }), vg: vignetteItem("trainee", "infinie", "Théo", equipDe("Théo")), ob: svgObjet("trainee", "infinie", 40) }; });
      ok(r.ys.join() === "2027,2028" && r.t.n === 6 && r.t.p.join() === "202703,202802,202705,202709,202803,202802", "🧤 à vie : les pierres de 2027 restent allumées en 2028 ; Théo finit son Gant en 2028 (3 + 3 nouvelles)" + s, r.t);
      ok(r.k.n === 6 && r.k.premier && !r.t.premier && r.k.fini === 202711 && r.t.fini === 202803, "🧤 tous ceux qui allument les 6 pierres l'ont (Kévin en 2027, Théo en 2028) ; « 1er » seulement pour Kévin, le premier à le finir" + s, { k: r.k, t: r.t });
      ok(r.c.n === 2 && !r.dC && r.trC !== "infinie", "🧤 Clément (1 pierre en 2027 + 1 en 2028 = 2 / 6) n'a ni le Gant ni la traînée (enregistrée, elle retombe sur la base)" + s, { c: r.c, tr: r.trC });
      ok(Array.isArray(r.pier) && r.pier.filter(Boolean).length === 2 && r.pierT.filter(Boolean).length === 6, "🧤 pierres sur la voiture en course : le cumul à vie (Clément 2, Théo 6)" + s, { c: r.pier, t: r.pierT });
      ok(/1er/.test(r.bK.nom || "") && /bdg-gant1/.test(r.bK.html || "") && r.bT.id === "gant" && !/1er/.test(r.bT.nom || ""), "🧤 badge 🧤 pour les deux, avec la mention « 1er » pour Kévin seulement" + s, { k: r.bK.nom, t: r.bT.nom });
      ok(r.dT && r.dTl && r.trT === "infinie" && r.gain[1] === "trainee.infinie" && r.nomTr === "Pierres d'infinité", "✨ traînée « Pierres d'infinité » : gagnée avec le Gant complet, rejoint les objets du Gant, Théo la porte" + s, { gain: r.gain, tr: r.trT });
      ok(!!r.orgTr.gant && r.rarTr === "Gant" && /6 pierres/.test(r.txtC.p) && /pour toujours/.test(r.txtC.p), "✨ même mécanique que les autres objets du Gant (origine, rareté « Gant », le « ? » explique : pierres gardées pour toujours)" + s, { org: r.orgTr, rar: r.rarTr, p: r.txtC.p });
      const six = t => ["#9B5CFF", "#3D8BFF", "#FF3B4E", "#FFD23D", "#2FD16A", "#FF8A2B"].every(c => t.includes(c));
      ok(/vt-inf/.test(r.svg) && six(r.svg) && (r.svg.match(/vt-inf-g/g) || []).length === 6 && six(r.vg) && six(r.ob), "✨ dessin 2D (6 rubans + 6 gemmes), vignette de l'Écurie et icône : les 6 couleurs des pierres" + s);
      // Trophées › 🧤 Gant : le cumul à vie, et la mention du 1er
      await p.evaluate(async () => { document.querySelectorAll(".revel").forEach(x => x.remove()); ETAT.podium = "defis"; VIT_ONGLET = "gant"; garder(); montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 800)); });
      await nettoyer(p);
      const g = await p.evaluate(() => { const v = document.querySelector("#vit-gant"); if (v) v.scrollIntoView({ block: "start" }); window.scrollBy(0, -70);
        return v ? { n: (v.querySelector(".gant-n b") || {}).textContent, li: v.querySelectorAll(".pierres li.on").length, txt: v.innerText, prem: /1er à le finir : Kévin/.test(v.innerText), deb: [...v.querySelectorAll("*")].filter(x => { const b = x.getBoundingClientRect(); return b.width && (b.right > innerWidth + 1 || b.left < -1); }).length } : null; });
      ok(g && g.n === "6" && g.li === 6 && /gardé à vie/.test(g.txt) && /pour toujours/.test(g.txt) && g.prem && !g.deb, "🧤 Trophées › 🧤 Gant : 6 / 6 pour Théo (à vie), « 1er à le finir : Kévin », rien ne déborde à 390 px" + s, g && { n: g.n, li: g.li, prem: g.prem, deb: g.deb });
      await p.waitForTimeout(300); await p.screenshot({ path: cap("gant-a-vie") });
      // la fiche du pilote : la puce « n / 6 pierres » suit le cumul
      const fi = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = vitrineFiche("Kévin") + vitrineFiche("Clément"); return d.innerText; });
      ok(/🧤 6 \/ 6 pierres · 1er/.test(fi) && /🧤 2 \/ 6 pierres/.test(fi), "🧤 fiche du pilote : « 6 / 6 pierres · 1er » pour Kévin, « 2 / 6 pierres » pour Clément" + s, fi.match(/🧤[^\n]{0,30}/g));
      // l'Écurie : la case de la traînée, et Théo qui la porte (dessin 2D)
      await p.evaluate(async () => { ETAT.podium = "ecurie"; ECU = null; ECU_Q = null; garder(); montrerVue("trophees"); choisirCatEcu("trainee"); rendreTrophees(); await new Promise(r => setTimeout(r, 900)); window.scrollTo(0, 0); });
      await nettoyer(p);
      const it = await p.evaluate(() => { const i = document.querySelector('#v-trophees .it[data-slot="trainee"][data-item="infinie"]'); return i ? { n: i.querySelector(".it-n").textContent, on: i.classList.contains("on") } : null; });
      ok(it && /Pierres d'infinité/.test(it.n) && it.on, "✨ dans l'Écurie : la case « Pierres d'infinité » est là, portée" + s, it);
      await p.screenshot({ path: cap("trainee-infinie") });
      ok(!err.length, "🧤 à vie / ✨ traînée : 0 erreur JS" + s, err);
      await ctx.close(); }
    { const { ctx, p } = await page(b, { sombre, quand: "2028-03-10T15:00:00", calme: true, vue2d: true });
      const r = await p.evaluate(() => { const d = document.createElement("div"); d.className = "voiture"; d.innerHTML = svgVoiture({ nom: "Théo", e: Object.assign({}, equipDe("Théo"), { trainee: "infinie" }) }); document.body.appendChild(d);
        const g = d.querySelector(".vt-inf-g"), a = g ? getComputedStyle(g).animationName : "?"; d.remove(); return a; });
      ok(r === "none", "✨ « réduire les animations » : les gemmes ne scintillent plus" + s, r);
      await ctx.close(); }
    { const { ctx, p } = await page(b, { sombre, quand: "2026-12-20T10:00:00", ecurie: { "Théo": { equip: { trainee: "infinie" } } } });
      const r = await p.evaluate(() => ({ v: etatGantVie(), tr: equipDe("Théo").trainee, t: debloques("Théo").has("trainee.infinie") }));
      ok(Object.values(r.v).every(x => !x.n) && r.tr !== "infinie" && !r.t, "🗓️ décembre 2026 (tour de chauffe) : aucune pierre, aucune traînée du Gant" + s, r);
      await ctx.close(); }

    /* ---------- 👑 3. le jour d'or ---------- */
    const PM = { nom: "Kévin", date: "2027-03-10" }, VU = "Kévin|2027-03-10";
    { const { ctx, p, err } = await page(b, { sombre, pm: PM, vu: VU, quand: "2027-03-09T21:00:00" });
      const r = await p.evaluate(() => ({ on: document.documentElement.classList.contains("jour-or"), b: !!document.querySelector(".jour-or-b") }));
      ok(!r.on && !r.b, "👑 la veille (9/03 21 h) : rien de doré" + s, r);
      await p.waitForTimeout(2500); await nettoyer(p); await p.screenshot({ path: cap("jour-or-avant") });
      ok(!err.length, "👑 veille : 0 erreur JS" + s, err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, pm: PM, vu: VU, quand: "2027-03-10T15:00:00" });
      await p.waitForTimeout(2500); await nettoyer(p);
      const r = await p.evaluate(() => { const bn = document.querySelector(".jour-or-b"), top = document.querySelector(".app > .top"), cs = getComputedStyle(document.documentElement);
        const bb = bn && bn.getBoundingClientRect(), tb = top && top.getBoundingClientRect(), tk = document.querySelector(".ticker"), kb = tk && tk.getBoundingClientRect();
        return { on: document.documentElement.classList.contains("jour-or"), txt: bn ? bn.innerText : "", accent: cs.getPropertyValue("--accent").trim(), bb: bb && { l: bb.left, r: bb.right, t: bb.top, b: bb.bottom, h: bb.height },
          tb: tb && { b: tb.bottom }, kb: kb && { t: kb.top }, fs: bn ? parseFloat(getComputedStyle(bn).fontSize) : 0, ere: document.body.classList.contains("ere-or"), apres: bn && bn.previousElementSibling === top }; });
      ok(r.on && /Kévin est le premier millionnaire du groupe/.test(r.txt), "👑 le jour même (10/03 15 h) : appli dorée + bannière « 👑 Kévin est le premier millionnaire du groupe ! »" + s, r);
      ok(/^#(B7791F|A86E10)$/i.test(r.accent), "👑 accent doré, assez profond pour que le texte blanc des boutons reste lisible" + s, r.accent);
      ok(SANS_MONTANT(r.txt), "👑 jamais un montant dans la bannière" + s, r.txt);
      ok(r.bb && r.bb.l >= 0 && r.bb.r <= 390 && r.apres && r.bb.t >= r.tb.b - .5 && r.fs >= 14 && r.bb.h <= 60, "👑 390 px : la bannière tient dans l'écran, sous l'en-tête, sans le recouvrir, texte ≥ 14 px" + s, r);
      await p.screenshot({ path: cap("jour-or") });
      const t = await p.evaluate(async () => { document.querySelector(".jour-or-b").click(); await new Promise(r => setTimeout(r, 300)); const x = document.querySelector(".toast"); return x ? x.innerText : ""; });
      ok(/Kévin/.test(t) && SANS_MONTANT(t), "👑 toucher la bannière = un retour immédiat (le rappel du badge, sans montant)" + s, t);
      await nettoyer(p);
      await p.evaluate(() => { montrerVue("trophees"); }); await p.waitForTimeout(1500); await nettoyer(p);
      await p.screenshot({ path: cap("jour-or-podium") });
      ok(!err.length, "👑 jour même : 0 erreur JS" + s, err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, pm: PM, vu: VU, quand: "2027-03-11T09:00:00" });
      const r = await p.evaluate(() => ({ on: document.documentElement.classList.contains("jour-or"), b: !!document.querySelector(".jour-or-b"), ere: document.body.classList.contains("ere-or") }));
      ok(!r.on && !r.b, "👑 le lendemain (11/03 9 h) : tout est revenu comme avant (seule l'ère d'or durable reste)" + s, r);
      ok(!err.length, "👑 lendemain : 0 erreur JS" + s, err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, pm: { nom: "Kévin", date: "2027-03-10", pose: "2027-03-10T20:30" }, vu: VU, quand: "2027-03-11T09:00:00" });
      const r = await p.evaluate(() => ({ on: document.documentElement.classList.contains("jour-or") }));
      ok(r.on, "👑 avec l'heure posée par le serveur (10/03 20 h 30) : encore doré le 11/03 à 9 h (24 h pleines)" + s, r);
      await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, pm: PM, quand: "2027-03-10T15:00:00" });   // sacre pas encore vu : la cérémonie d'abord
      const r = await p.evaluate(() => ({ on: document.documentElement.classList.contains("jour-or"), cer: !!document.querySelector(".ere-voile") || (typeof ERE !== "undefined" && ERE.enCours) }));
      ok(!r.on, "👑 tant que la cérémonie n'a pas été vue sur l'appareil : pas d'or (c'est elle qui transforme l'appli)" + s, r);
      await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, pm: PM, vu: VU, quand: "2027-03-10T15:00:00", calme: true });
      const r = await p.evaluate(() => { const bn = document.querySelector(".jour-or-b"); return { on: document.documentElement.classList.contains("jour-or"), anim: bn ? getComputedStyle(bn, "::after").animationName : "?", lv: getComputedStyle(document.querySelector(".logo b")).animationName }; });
      ok(r.on && r.anim === "none", "👑 « réduire les animations » : la bannière reste, sans le reflet qui passe" + s, r);
      await ctx.close(); }
    // aperçu admin (Réglages › 🛠️ Admin) : seulement pour l'admin, rien d'envoyé
    { const { ctx, p, err } = await page(b, { sombre, session: { role: "admin", nom: "Théo" }, quand: "2027-03-10T15:00:00" });
      const r = await p.evaluate(() => { sessionStorage.setItem("versus.adminOn", "1"); jourOrApercu(); const a = document.documentElement.classList.contains("jour-or") && /Théo/.test((document.querySelector(".jour-or-b") || {}).innerText || "");
        jourOrApercu(); const b2 = !document.documentElement.classList.contains("jour-or"); sessionStorage.removeItem("versus.adminOn"); jourOrApercu(); const c = !document.documentElement.classList.contains("jour-or"); return { a, b2, c }; });
      ok(r.a && r.b2 && r.c, "👑 aperçu admin : la tuile allume puis éteint le jour d'or ; sans le mode admin, rien" + s, r);
      ok(!err.length, "👑 aperçu : 0 erreur JS" + s, err); await ctx.close(); }

    /* ---------- 💰 4. souvenirs des 2e à 5e millionnaires ---------- */
    { const L = [{ nom: "Kévin", date: "2027-03-10", rang: 1 }, { nom: "Clément", date: "2027-06-30", rang: 2 }, { nom: "Devlin", date: "2027-09-30", rang: 3 }, { nom: "Inconnu", date: "2027-10-30", rang: 4 }];
      const { ctx, p, err } = await page(b, { sombre, pm: PM, vu: VU, quand: "2027-10-15T10:00:00", millionnaires: L, ecurie: { "Clément": { equip: { plaque: "million2" } }, "Devlin": { equip: { plaque: "million2" } } } });
      const r = await p.evaluate(() => ({ l: millionnaires(), c: debloques("Clément").has("plaque.million2"), d: debloques("Devlin").has("plaque.million3"), d2: debloques("Devlin").has("plaque.million2"),
        t: ["million2", "million3", "million4", "million5"].filter(id => debloques("Théo").has("plaque." + id)), k: ["million2", "million3"].filter(id => debloques("Kévin").has("plaque." + id)),
        pc: equipDe("Clément").plaque, pd: equipDe("Devlin").plaque, propT: objetPropose("plaque", "million2", "Théo"), propC: objetPropose("plaque", "million2", "Clément"),
        rar: rareteItem("plaque", "million2").lib, fam: familleItem("plaque", "million2"), pq: plaqueDe("Clément"), bdg: (badgesPossedes("Clément").find(x => x.id === "million2") || {}).html || "",
        pe: plaqueEmail("million2"), txtT: texteOrigineItem("Théo", "plaque", "million3").p, n2: PE_DEF.million2.n, n4: PE_DEF.roinoel26.n }));
      ok(JSON.stringify(r.l) === JSON.stringify(["Kévin", "Clément", "Devlin"]), "💰 l'ordre vient du serveur (le 1er = le premier millionnaire ; un nom inconnu est ignoré)" + s, r.l);
      ok(r.c && r.d && !r.d2 && !r.t.length && !r.k.length, "💰 Clément (2e) a « 2e millionnaire », Devlin (3e) « 3e millionnaire » ; ni Théo ni le 1er n'en ont" + s, r);
      ok(r.pc === "million2" && r.pd !== "million2", "💰 Clément porte sa plaque ; Devlin ne peut pas porter celle du 2e" + s, { pc: r.pc, pd: r.pd });
      ok(!r.propT && r.propC, "💰 rien d'affiché avant d'être gagné : la plaque n'est proposée qu'à son gagnant" + s, r);
      ok(r.rar === "Souvenir" && r.fam === "bourse" && r.n2 < r.n4, "💰 rareté « Souvenir », rangée en 🏁 Bourse, plus modeste que les Légendes (argent N3 < or N4)" + s, r);
      ok(/2e millionnaire/.test(r.pq) && /2e millionnaire/.test(r.bdg) && /pe-ar/.test(r.pe), "💰 plaque émaillée argent « 2e millionnaire » à côté du nom, et son badge 💰" + s, { pq: r.pq.slice(0, 90), bdg: r.bdg.slice(0, 90) });
      ok([r.pq, r.bdg, r.txtT].every(SANS_MONTANT), "💰 jamais un montant (ni dans la plaque, ni le badge, ni le texte)" + s, r.txtT);
      await nettoyer(p);
      await p.evaluate(async () => { ETAT.podium = "ecurie"; ECU = null; ECU_Q = null; ECU_VOIR = null; garder(); montrerVue("trophees"); choisirCatEcu("plaque"); rendreTrophees(); await new Promise(r => setTimeout(r, 700)); });
      const ecu = await p.evaluate(() => ({ m: [...document.querySelectorAll('#v-trophees .it[data-slot="plaque"]')].map(x => x.dataset.item).filter(x => /^million/.test(x)) }));
      ok(!ecu.m.length, "💰 dans l'Écurie de Théo (pas millionnaire) : aucune plaque de millionnaire" + s, ecu);
      // la plaque vue en grand (pour la planche)
      await p.evaluate(() => { const d = document.createElement("div"); d.id = "cap-pe"; d.style.cssText = "position:fixed;inset:0;z-index:9999;background:var(--bg);padding:24px 16px;display:flex;flex-direction:column;gap:18px;font-size:22px";
        d.innerHTML = "<p style='font:700 15px var(--f-text);color:var(--ink)'>Souvenirs du million (2e à 5e)</p>" + ["million2", "million3", "million4", "million5"].map(id => plaqueEmail(id)).join("") +
          "<p style='font:600 13px var(--f-text);color:var(--ink-2)'>À côté du nom : " + plaqueDe("Clément") + "</p><p style='font:600 13px var(--f-text);color:var(--ink-2)'>Badge : " + (badgesPossedes("Clément").find(x => x.id === "million2") || {}).html + "</p>"; document.body.appendChild(d); });
      await p.waitForTimeout(300); await p.screenshot({ path: cap("souvenirs-million") });
      ok(!err.length, "💰 0 erreur JS" + s, err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { sombre, pm: PM, vu: VU, quand: "2027-10-15T10:00:00" });   // le serveur n'envoie pas encore la liste
      const r = await p.evaluate(() => ({ l: millionnaires(), c: ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"].some(n => ["million2", "million3", "million4", "million5"].some(id => debloques(n).has("plaque." + id))) }));
      ok(JSON.stringify(r.l) === '["Kévin"]' && !r.c, "💰 sans la liste du serveur : seul le 1er est connu, aucun souvenir inventé" + s, r);
      await ctx.close(); }
    /* ---------- 💰 5. un 2e à 5e millionnaire s'annonce aussi (revendiquerMillion, moi.js) ---------- */
    if (!sombre) {
      // le faux serveur répond comme le vrai (versus/API.js : vsRevendiquerMillion_) : le premier reste, le nouveau entre dans la liste s'il y a de la place
      const serveur = (pm, liste, place) => qui => ({ ok: true, message: pm && pm.nom && !pm.repetition ? "Badge déjà pris par " + pm.nom + "." : "",
        premierMillion: pm && pm.nom && !pm.repetition ? pm : { nom: qui, date: "2027-10-15" }, millionnaires: place ? liste.concat([{ nom: qui, rang: liste.length + 2 }]) : liste });
      const cas = async (nom, o, attendu, garde, msg) => { const millions = [];
        const { ctx, p, err } = await page(b, Object.assign({ pm: PM, vu: VU, quand: "2027-10-15T10:00:00", millions, session: { role: "perso", nom } }, o));
        await p.evaluate(() => new Promise(r => chargerModuleMoi(r, r)));
        const memo = await p.evaluate(async () => { window.charger = () => {}; stock.del("versus.moi.million"); const m = { synthese: { financier: 1234567 } }; await Moi._million(m); await Moi._million(m); return stock.get("versus.moi.million") || ""; });   // faux fichier : patrimoine financier ≥ 1 M (jamais envoyé)
        await p.waitForTimeout(300);
        ok(JSON.stringify(millions) === JSON.stringify(attendu) && memo === garde && !err.length, msg, { millions, memo, err }); await ctx.close(); };
      await cas("Théo", { repMillion: serveur(PM, [], true) }, ["Théo"], "Théo", "💰 un premier existe (Kévin), Théo passe le million : l'annonce « million » part une fois, et n'est mémorisée qu'une fois confirmée (Théo dans la liste)");
      await cas("Théo", { repMillion: serveur(PM, [], false) }, ["Théo"], "", "💰 réponse sans Théo dans la liste (« Badge déjà pris par Kévin. ») : rien n'est mémorisé sur l'appareil (nouvel essai à la prochaine ouverture), un seul envoi dans la session");
      await cas("Kévin", {}, [], "", "💰 le premier millionnaire lui-même : rien n'est renvoyé");
      await cas("Clément", { millionnaires: [{ nom: "Kévin", rang: 1 }, { nom: "Clément", rang: 2 }] }, [], "", "💰 déjà dans la liste du serveur (2e) : rien n'est renvoyé");
      await cas("Théo", { millionnaires: ["Kévin", "Clément", "Devlin", "Nicolas", "Zoé"].map((nom, i) => ({ nom, rang: i + 1 })) }, [], "", "💰 liste pleine (5 millionnaires) : rien n'est envoyé");
      await cas("Théo", { pm: { nom: "Kévin", date: "2027-10-14", repetition: true }, repMillion: serveur(null, [], false) }, ["Théo"], "Théo", "💰 un premier million marqué « répétition » (admin) ne compte pas : Théo s'annonce et devient le vrai premier");
      const rr = await (async () => { const { ctx, p } = await page(b, { pm: { nom: "Kévin", date: "2027-10-15", repetition: true }, vu: VU, quand: "2027-10-15T12:00:00" });
        await p.waitForTimeout(1500); await nettoyer(p);
        const x = await p.evaluate(async () => { montrerVue("classement"); await new Promise(r => setTimeout(r, 400)); const ib = document.querySelector("#info-million");
          const k = debloques("Kévin"), leg = GAINS_MILLION.some(g => k.has(g.join("."))); montrerVue("trophees"); await new Promise(r => setTimeout(r, 600));
          return { l: millionnaires(), r: rangMillion("Kévin"), or: document.documentElement.classList.contains("jour-or"), ere: ereAttendue(), ereDor: !!ereDorActive(), couronne: !!(ib && !ib.hidden), pris: !!(ib && ib.classList.contains("pris")), leg,
            voile: !!document.querySelector(".ere-voile"), grand: estMillionGrandiose("Kévin"), vrai: premierMillionVrai() }; }); await ctx.close(); return x; })();
      ok(!rr.l.length && !rr.r && !rr.or && !rr.ere && !rr.ereDor && !rr.couronne && !rr.pris && !rr.leg && !rr.voile && !rr.grand && rr.vrai === null, "💰 « répétition » : un simple joueur ne voit rien (aucun 👑, aucun objet Légende, ni ère, ni cérémonie, ni fête, aucune liste)", rr);
      // aura « Masquée pour tout le monde » : pas de fête non plus
      const ao = await (async () => { const { ctx, p } = await page(b, { pm: PM, vu: VU, quand: "2027-03-10T15:00:00", ecurie: { "Kévin": { equip: { aura: "off" } } } });
        await p.waitForTimeout(1500); const x = await p.evaluate(() => ({ actif: jourOrActif(), or: document.documentElement.classList.contains("jour-or"), b: !!document.querySelector(".jour-or-b") })); await ctx.close(); return x; })();
      ok(ao.actif === null && !ao.or && !ao.b, "👑 aura du gagnant « Masquée pour tout le monde » : pas de fête (rien de doré, pas de bannière)", ao);
    }
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
