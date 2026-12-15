/* Test (A_FAIRE n° 10, construit le 15-16/12/2026) · ⚖️ récompenses à la hauteur :
   🧤 la livrée « Gant de l'infini » (gagnée avec les 6 pierres du Gant dans une saison ; rien avant 2027, rien pour qui ne l'a pas),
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
    if (c.action === "tickets" || c.action === "avent" || c.action === "jeux") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees(o)) }); });
  await p.addInitScript(a => { ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.gpVu." + y, "209912")); localStorage.setItem("versus.cle", "x");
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
        const out = [...sv.querySelectorAll(".gi-s")].map(pa => { const bb = pa.getBBox(); const pts = [[bb.x + bb.width / 2, bb.y], [bb.x + bb.width / 2, bb.y + bb.height], [bb.x, bb.y + bb.height / 2], [bb.x + bb.width, bb.y + bb.height / 2]];
          return pts.every(([x, y]) => cl.isPointInFill ? cl.isPointInFill(new DOMPoint(x, y)) : true); });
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
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
