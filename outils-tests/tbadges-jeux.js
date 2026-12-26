/* Test v23.78 · BADGES 🏁 BOURSE / 🎮 JEUX (Théo, 15/12/2026, 21 h 30 : « même logique Bourse / Jeux pour tous les cosmétiques », comme la plaque v23.77).
   1. chaque badge a sa famille (familleBadge) : 🧝 Lutin impatient et 🎫 Ticket d'or = Jeux ; succès, titres, Gant, champion = Bourse ;
   2. migration douce (côté appli, rien n'est écrit au serveur à l'ouverture) : une ancienne liste mélangée « badges » se trie, ses badges des jeux
      deviennent le choix Jeux (« badgesj ») tant qu'il n'a jamais été enregistré ; l'ancien « aucun badge » ([]) vaut pour les deux ;
   3. Classement de la Bourse : seulement les badges Bourse (plus de Lutin) ; classements des jeux : les badges Jeux à côté du nom, avant la plaque Jeux,
      sans faire déborder la ligne à 390 px (nom jamais coupé, plaque qui se réduit) ;
   4. 🗄️ Vitrine : un seul « 🏅 Mes badges » avec deux sous-onglets 🏁 Bourse / 🎮 Jeux ; « 🚫 Aucun » / « ✨ L'appli choisit » par famille, sur une seule
      ligne avec l'aide ; chaque choix part dans son champ (badges / badgesj, null = l'appli choisit) ; rien de 2027 en décembre 2026 ;
   5. 2027 (aperçu par fausses données) : le Ticket d'or est un badge Jeux, jamais au Classement de la Bourse ; fiche : les badges des deux familles.
   Fausses données (serveurs Google interceptés). Lancer : PORT=… node outils-tests/tbadges-jeux.js   (CAPTURES=dossier pour les captures) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "badges-jeux");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie) => ({ ok: true, version: 107, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const TRES = { ok: true, total: 2, trouves: [], tresors: [{ circuit: "abudhabi", mois: 12, chrono: true, final: true, fige: true, chercheurs: [{ nom: "Kévin", j: 20261216, s: 80, pa: 1 }, { nom: "Clément", j: 20261216, s: 314, pa: 1 }] }] };
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".tuto, .nv-bulle, .revel, .lutin-an, .ann-ov, .av-ov").forEach(x => x.remove()));
/** un classement des jeux (js/37-classement-jeux.js, le vrai dessin htmlJxcClassement) avec de longs noms, une plaque Jeux à chacun, posé dans la page */
const POSER_CLASSEMENT = () => {
  const T = { "Kévin": "chercheuror", "Clément": "roinoel26", "Théo": "hiverdore", "Devlin": "chercheur", "Nicolas": "hiver26" };
  plaqueJeuxDe = n => T[n] ? htmlPlaquePilote(n, T[n]) : ""; if (!window.__eqT) { window.__eqT = 1; const e0 = equipDe; equipDe = (n, ...a) => T[n] ? Object.assign({}, e0(n, ...a), { plaquej: T[n], medaillon: true }) : e0(n, ...a); }   // 🏷️ le logo lit la plaque Jeux de l'écurie
  const cl = ["Kévin", "Clément", "Devlin", "Théo", "Nicolas"].map((n, i) => ({ nom: n, pts: 20 - i * 4, rang: i + 1, joue: true, exaequo: false }));
  const M = { cl, moi: "Kévin", G: [], per: { tout: false, k: "s" }, mode: "noel", course: null, regle: "5·3·2·1", roiF: "" };
  const z = document.querySelector("#v-trophees") || document.body, d = document.createElement("div"); d.className = "jx-stats jxb-test"; d.innerHTML = htmlJxcClassement(M);
  z.prepend(d); d.scrollIntoView({ block: "start" });
  return [...d.querySelectorAll(".jxc-l li")].map(li => { const nm = li.querySelector(".jxc-nm > span"), nn = li.querySelector(".nm-jx-n"), r = nm.getBoundingClientRect(), x = li.querySelector(".nm-jx-x"), X = x && x.getBoundingClientRect(), vb = x ? [...x.querySelectorAll(".bdg")].map(q => q.getBoundingClientRect()).filter(q => q.top < X.bottom - 1 && q.width) : [], b = vb.length ? { l: Math.min(...vb.map(q => q.left)), r: Math.max(...vb.map(q => q.right)), n: vb.length } : null, pl = li.querySelector(".nm-jx-x > .pq-past"), PL = pl && pl.getBoundingClientRect(), PZ = pl && pl.parentNode.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(nn.firstChild); const t = rg.getBoundingClientRect();
    return { nom: nn.firstChild.textContent.trim(), li: li.scrollWidth - li.clientWidth, sp: Math.round(r.right), nomFin: Math.round(t.right), bdg: b ? [Math.round(b.l), Math.round(b.r), b.n] : null, pl: pl && PL.top < PZ.bottom - 1 ? Math.round(PL.left) : null, plR: pl ? Math.round(PL.right) : null, plW: pl ? Math.round(PL.width) : 0, page: document.documentElement.scrollWidth - innerWidth }; });
};
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const s = sombre ? " (sombre)" : "", suf = sombre ? "-sombre" : "-clair";
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.clock.setFixedTime(new Date("2026-12-20T10:00:00"));
    // Kévin : son Lutin dans l'ancienne liste unique ; Clément : « aucun badge » ; Devlin : une ancienne liste sans badge des jeux ; Théo : rien de choisi
    const ecu = { "Kévin": { equip: { casque: "damier", badges: ["lutin"] } }, "Clément": { equip: { badges: [] } }, "Devlin": { equip: { badges: ["gant"] } }, "Nicolas": { equip: { badges: ["gant"], badgesj: [] } } };
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      if (c.action === "ecurie") { posts.push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "ok" }) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? TRES : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, ecu)) }); });
    await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu", "versus.aventVies", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.lutin", "1"); localStorage.setItem("versus.cle", "x"); ["202701", "202612"].forEach(k => { localStorage.setItem("versus.annonce." + k, "1"); localStorage.setItem("versus.annonceVue." + k, "1"); }); localStorage.setItem("versus.nvBulle", JSON.stringify({ "Kévin": ["plaque.chercheuror", "plaque.chercheur", "plaque.hiver26", "trainee.flocons"] })); });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    await p.waitForTimeout(1500);

    // 1. familles
    const f = await p.evaluate(() => ({ j: ["lutin", "ticket"].map(familleBadge), b: ["gant", "titre", "t-roi", "a-voyant", "voyant", "champion"].map(familleBadge), c: [champBadges("jeux"), champBadges("bourse")] }));
    ok(f.j.every(x => x === "jeux") && f.b.every(x => x === "bourse") && f.c.join() === "badgesj,badges", "familles : Lutin et Ticket d'or = 🎮 Jeux ; Gant, titres, succès = 🏁 Bourse" + s, f);
    // 2. migration douce
    const e = await p.evaluate(() => Object.fromEntries(["Kévin", "Clément", "Devlin", "Théo", "Nicolas"].map(n => [n, [equipDe(n).badges, equipDe(n).badgesj]])));
    ok(e["Kévin"][0] === null && JSON.stringify(e["Kévin"][1]) === '["lutin"]', "migration : le Lutin de Kévin (ancienne liste unique) devient son choix Jeux ; la Bourse repasse en automatique" + s, e["Kévin"]);
    ok(JSON.stringify(e["Clément"]) === "[null,[]]", "migration : l'ancien « aucun badge » de Clément (en décembre, seul le Lutin se masquait) = Jeux aucun, Bourse automatique" + s, e["Clément"]);
    ok(JSON.stringify(e["Devlin"]) === '[["gant"],null]', "migration : une ancienne liste sans badge des jeux (Devlin) = Bourse gardée, Jeux automatique" + s, e["Devlin"]);
    ok(e["Théo"][0] === null && e["Théo"][1] === null && JSON.stringify(e["Nicolas"]) === '[["gant"],[]]', "rien de choisi = automatique des deux côtés ; un « badgesj » enregistré l'emporte sur l'ancienne liste" + s, { t: e["Théo"], n: e["Nicolas"] });
    ok(!posts.length, "à l'ouverture, rien n'est écrit au serveur (aucune migration forcée)" + s, posts);
    // 3. lignes : Bourse sans Lutin ; Jeux avec
    const lg = await p.evaluate(() => ({ kb: badgesLigne("Kévin"), kj: badgesJeuxLigne("Kévin"), cj: badgesJeuxLigne("Clément"), dj: badgesJeuxLigne("Devlin"), tj: badgesJeuxLigne("Théo"), nj: badgesJeuxLigne("Nicolas"), ch: badgesChoix("Kévin", "jeux").map(x => x.id), cb: badgesChoix("Kévin", "bourse").map(x => x.id) }));
    ok(!/lutin/.test(lg.kb), "Classement de la Bourse : plus de Lutin à côté du nom (c'est un badge des jeux)" + s, lg.kb);
    ok(/bdg lutin/.test(lg.kj) && /bdg lutin/.test(lg.dj) && /bdg lutin/.test(lg.tj) && lg.cj === "" && lg.nj === "", "classements des jeux : le Lutin à côté du nom (Kévin épinglé, Devlin et Théo automatique) ; rien pour qui a choisi « aucun » (Clément, Nicolas)" + s, lg);
    ok(lg.ch.join() === "lutin" && !lg.cb.length, "décembre 2026 : côté Jeux le Lutin seul, côté Bourse rien (rien de 2027 ne fuit)" + s, lg);
    await p.evaluate(() => { allerA("classement"); }); await p.waitForTimeout(1200);
    const cl = await p.evaluate(() => [...document.querySelectorAll(".pos")].map(x => x.innerHTML).filter(h => /lutin/.test(h)).length);
    ok(cl === 0, "Classement de la Bourse affiché : aucun Lutin sur les lignes" + s, cl);
    // 4. 🗄️ Vitrine
    await p.evaluate(() => { allerA("trophees"); }); await p.waitForTimeout(900);
    await p.evaluate(() => { ouvrirVitrine("montrer"); }); await p.waitForTimeout(1000);
    const lire = () => p.evaluate(() => { const z = document.querySelector(".mvit"), h = z.querySelector(".vit-bdh"), pied = z.querySelector(".vit-bdg-pied");
      const r = x => x ? x.getBoundingClientRect() : null, pa = pied && r(pied.querySelector(".vit-aide")), pm = pied && [...pied.querySelectorAll(".vit-modes .btn")].map(r);
      return { n: z.querySelectorAll(".vit-bdh").length, o: [...z.querySelectorAll("[data-vit-bdgong]")].map(x => x.textContent + (x.getAttribute("aria-pressed") === "true" ? "*" : "")), t: z.innerText.replace(/\s+/g, " "),
        b: [...z.querySelectorAll("[data-vit-bdg]")].map(x => x.dataset.vitBdg + (x.classList.contains("on") ? "*" : "") + "@" + x.dataset.vitBchamp), m: [...z.querySelectorAll("[data-vit-bdg-mode]")].map(x => x.dataset.vitBdgMode + "@" + x.dataset.vitBchamp),
        uneLigne: !pied || (pied.getBoundingClientRect().height <= 44 && pm.every(x => Math.abs((x.top + x.bottom) / 2 - (pa.top + pa.bottom) / 2) < 12)), piedH: pied ? Math.round(pied.getBoundingClientRect().height) : 0,
        deb: document.documentElement.scrollWidth - innerWidth, vieux: !!z.querySelector("h3.s-h3:not(.vit-bdh)") && /Mes badges/.test([...z.querySelectorAll("h3.s-h3:not(.vit-bdh)")].map(x => x.textContent).join()) }; });
    let v = await lire(); ok(v.o.join("|") === "Tout*|🏁 Bourse|🎮 Jeux", "v24.35 : « Tout » d'office en arrivant" + s, v.o);
    await p.evaluate(() => document.querySelector('[data-vit-bdgong="badgesj"]').click()); await p.waitForTimeout(400); v = await lire();
    ok(v.n === 1 && !v.vieux && v.o.join("|") === "Tout|🏁 Bourse|🎮 Jeux*", "Vitrine : un seul « 🏅 Mes badges » à deux sous-onglets ; toucher 🎮 Jeux" + s, v.o);
    ok(v.b.join() === "lutin*@badgesj" && v.m.join() === "aucun@badgesj,auto@badgesj", "🎮 Jeux : le Lutin épinglé, « 🚫 Aucun » et « ✨ L'appli choisit » pour les Jeux" + s, { b: v.b, m: v.m });
    ok(v.uneLigne, "l'aide et les deux boutons tiennent sur une seule ligne (390 px)" + s, v.piedH);
    ok(v.deb <= 0, "rien ne déborde de l'écran" + s, v.deb);
    await p.evaluate(() => { const h = document.querySelector(".mvit .vit-bdh"); if (h) scrollTo(0, h.getBoundingClientRect().top + scrollY - 300); }); await nettoyer(p); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/1-vitrine-badges-jeux" + suf + ".png" });
    await p.evaluate(() => document.querySelector('[data-vit-bdg-mode="aucun"]').click()); await p.waitForTimeout(700);
    let d = posts[posts.length - 1] || { equip: {} };
    ok(Array.isArray(d.equip.badgesj) && !d.equip.badgesj.length && d.equip.badges === null, "« 🚫 Aucun » (Jeux) : badgesj = [] envoyé, la Bourse ne bouge pas (automatique)" + s, d.equip);
    const apres = await p.evaluate(() => badgesJeuxLigne("Kévin"));
    ok(apres === "", "plus de Lutin dans les classements des jeux" + s, apres);
    await p.evaluate(() => document.querySelector('[data-vit-bdg-mode="auto"]').click()); await p.waitForTimeout(700);
    d = posts[posts.length - 1] || { equip: {} };
    ok("badgesj" in d.equip && d.equip.badgesj === null, "« ✨ L'appli choisit » (Jeux) : badgesj = null envoyé (un vrai choix, gardé par le serveur)" + s, d.equip);
    await p.evaluate(() => document.querySelector('[data-vit-bdg="lutin"]').click()); await p.waitForTimeout(700);
    d = posts[posts.length - 1] || { equip: {} };
    ok(Array.isArray(d.equip.badgesj) && d.equip.badgesj.length === 0, "toucher le Lutin affiché (automatique) le retire : badgesj = []" + s, d.equip);
    await p.evaluate(() => document.querySelector('[data-vit-bdg="lutin"]').click()); await p.waitForTimeout(700);
    d = posts[posts.length - 1] || { equip: {} };
    ok(JSON.stringify(d.equip.badgesj) === '["lutin"]', "le retoucher l'épingle : badgesj = [lutin]" + s, d.equip);
    await p.evaluate(() => document.querySelector('[data-vit-bdgong="badges"]').click()); await p.waitForTimeout(500);
    v = await lire();
    ok(v.o.join("|") === "Tout|🏁 Bourse*|🎮 Jeux" && !v.b.length && /Pas encore de badge de la Bourse/.test(v.t), "🏁 Bourse en décembre : pas encore de badge (rien de 2027)" + s, { o: v.o, b: v.b });
    await nettoyer(p); await p.screenshot({ path: DOSSIER + "/2-vitrine-badges-bourse-decembre" + suf + ".png" });
    // 4 bis. v24.33 « Tout » : les deux familles, chacune ses réglages
    await p.evaluate(() => document.querySelector('[data-vit-bdgong="tout"]').click()); await p.waitForTimeout(500); v = await lire();
    ok(v.o.join("|") === "Tout*|🏁 Bourse|🎮 Jeux" && v.b.join() === "lutin*@badgesj" && /Bourse : rien encore/.test(v.t) && !/Pas encore de badge de la Bourse/.test(v.t) && v.deb <= 0, "Tout : mes badges Jeux d'abord, une ligne pour la Bourse encore vide" + s, { o: v.o, b: v.b });
    { const n = posts.length; await p.evaluate(() => document.querySelector('[data-vit-bdg="lutin"]').click()); await p.waitForTimeout(600); const q = posts[posts.length - 1].equip; ok(posts.length === n + 1 && q.badgesj.length === 0 && q.badges === null && (await lire()).o[0] === "Tout*", "Tout : retirer le Lutin ne touche que les Jeux, on reste sur Tout" + s, q);
      await p.evaluate(() => document.querySelector('[data-vit-bdg="lutin"]').click()); await p.waitForTimeout(600); }
    // 5. classements des jeux : badges + plaque Jeux, sans déborder
    await p.evaluate(() => { VIT.bdgOng = "badgesj"; });
    const rows = await p.evaluate(POSER_CLASSEMENT); await p.waitForTimeout(300);
    ok(rows.length === 5 && rows.every(r => r.li <= 0 && r.page <= 0), "classement des jeux (390 px) : aucune ligne ne déborde, la page non plus" + s, rows);
    ok(rows.every(r => r.nomFin <= r.sp), "le nom n'est jamais coupé" + s, rows.map(r => [r.nom, r.nomFin, r.sp]));
    const kv = rows.find(r => r.nom === "Kévin"), cv = rows.find(r => r.nom === "Clément");
    ok(kv && kv.bdg && kv.bdg[1] <= kv.sp && kv.bdg[2] === 1 && kv.pl !== null && kv.pl >= kv.nomFin && kv.pl <= kv.bdg[0] && cv && !cv.bdg, "Kévin : le logo de sa plaque Jeux juste après le nom, puis le Lutin entier ; Clément (aucun badge) : rien" + s, { kv, cv });
    ok(rows.every(r => r.pl !== null && r.plW === 20 && r.plR <= r.sp + 1), "🏷️ chaque ligne : le logo rond de la plaque Jeux, entier (20 px), dans la ligne" + s, rows.map(r => [r.nom, r.pl, r.plW, r.plR, r.sp]));
    await nettoyer(p); await p.screenshot({ path: DOSSIER + "/3-classement-jeux-badges" + suf + ".png" });
    const br = await p.evaluate(() => [htmlJxcClassement, htmlSaisonJeux, pjxHtml].map(f => /nomJeuxLigne\(x\.nom/.test(String(f))).concat(/badgesJeuxLigne\(nom\)[^;]*plaqueJeuxLigne\(nom\)/.test(String(nomJeuxLigne))));
    ok(br.every(Boolean), "les trois classements des jeux (37, 20, 39) passent par nomJeuxLigne (nom, logo de la plaque Jeux, badges Jeux)" + s, br);
    // 5 bis. lignes étroites (js/39 .pjx-nm, js/20 .jx-n) : 🎫 Ticket d'or + 🧝 Lutin + « (toi) » + un long score, à 390 px : un badge n'est jamais coupé en « … »
    const et = await p.evaluate(() => { const bp = badgesPossedes, bs = basesSeules;
      basesSeules = () => false; badgesPossedes = n => [{ id: "ticket", ico: "🎫", nom: "Ticket d'or", html: '<span class="bdg ex n4 ticket" data-bdg="ticket">🎫</span>' }, badgeLutin()];
      const plj = plaqueJeuxDe, eqj = equipDe; plaqueJeuxDe = n => htmlPlaquePilote(n, "chercheuror"); equipDe = (n, ...a) => Object.assign({}, eqj(n, ...a), { plaquej: "chercheuror", medaillon: true });
      try { const z = document.querySelector("#v-trophees") || document.body, d = document.createElement("div"); d.className = "jx-bloc jxb-test";
        const nm = ["Zoé-Clémentine", "Maximilien-Alexandre", "Léa"];   // des noms sans choix enregistré (l'appli choisit : 🎫 + 🧝)
        d.innerHTML = '<ol class="pjx-l">' + nm.map((n, i) => '<li class="' + (i ? "" : "moi") + '"><span class="pjx-rg">' + (i + 1) + '</span><b class="pjx-nm">' + nomJeuxLigne(n, i ? "" : " <small>(toi)</small>") + '</b><span class="pjx-sc">' + (i === 2 ? "12 dalles" : "118 dalles · ⏱️ 2 min 05") + '</span><span class="pjx-pt">5 pts</span></li>').join("") + "</ol>" +
          '<ol class="jx-l">' + nm.map((n, i) => '<li class="' + (i ? "" : "moi") + '"><span class="jx-p">🥇</span><span class="jx-n">' + nomJeuxLigne(n, i ? "" : " <small>(toi)</small>") + '<small class="jx-et">🔁 120 essais · ⏱️ 2 h 05</small></span><b class="jx-v">25 pts</b><small class="jx-e">🏅 3</small></li>').join("") + "</ol>";
        z.prepend(d); d.scrollIntoView({ block: "start" });
        return [...d.querySelectorAll(".nm-jx")].map(c => { const r = c.getBoundingClientRect(), cel = c.closest(".pjx-nm, .jx-n").getBoundingClientRect(), n = c.querySelector(".nm-jx-n"), w = c.querySelector(".nm-jx-x");
          const vis = w ? [...w.querySelectorAll(".bdg")].filter(b => { const q = b.getBoundingClientRect(), W = w.getBoundingClientRect(); return q.top < W.bottom - 1 && q.width; }) : [];
          const lg = c.querySelector(".nm-jx-x > .pq-past"), LG = lg && lg.getBoundingClientRect(), LZ = lg && lg.parentNode.getBoundingClientRect(), logo = !lg ? "absent" : LG.top >= LZ.bottom - 1 ? "cache" : LG.width === 20 && LG.right <= Math.min(r.right, cel.right) + 0.5 && LG.left >= n.getBoundingClientRect().right - 0.5 ? "entier" : "coupe";
          return { logo, nom: n.textContent, nomCoupe: n.scrollWidth > n.clientWidth + 1, dans: Math.round(r.right) <= Math.round(cel.right) + 1,
            coupes: vis.filter(b => { const q = b.getBoundingClientRect(); return q.right > Math.min(r.right, cel.right) + 0.5; }).length, vus: vis.length, page: document.documentElement.scrollWidth - innerWidth }; });
      } finally { badgesPossedes = bp; basesSeules = bs; plaqueJeuxDe = plj; equipDe = eqj; } });
    ok(et.every(x => x.logo === "entier" || x.logo === "cache") && et.filter(x => /Léa/.test(x.nom)).every(x => x.logo === "entier"), "🏷️ lignes étroites : le logo de la plaque est entier ou absent, jamais coupé, jamais sur le nom (Léa : entier)" + s, et.map(x => [x.nom, x.logo]));
    ok(et.length === 6 && et.every(x => !x.coupes && x.dans && x.page <= 0), "lignes étroites (par jeu, saison) : aucun badge coupé ; ceux sans place disparaissent entiers" + s, et);
    ok(et.every(x => !x.nomCoupe || x.nom.length > 15), "le nom reste entier (sauf un nom démesuré)" + s, et);
    ok(et.filter(x => /Léa/.test(x.nom)).every(x => x.vus === 2) && et.filter(x => /Zoé/.test(x.nom))[0].vus < 2, "score court (Léa) : les deux badges ; « (toi) » + long score (Zoé, par jeu) : un badge ou rien, jamais coupé" + s, et);
    await nettoyer(p); await p.screenshot({ path: DOSSIER + "/3b-lignes-etroites" + suf + ".png" });
    await p.evaluate(() => document.querySelectorAll(".jxb-test").forEach(x => x.remove()));
    await p.evaluate(() => document.querySelectorAll(".jxb-test").forEach(x => x.remove()));
    // 6. 2027 (fausses données dans la page) : le Ticket d'or est un badge Jeux
    const t27 = await p.evaluate(() => { const bs = basesSeules, sj = saisonJouee, bp = badgesPossedes;
      basesSeules = () => false; saisonJouee = () => true;
      badgesPossedes = n => n === "Kévin" ? [{ id: "gant", ico: "🧤", nom: "Gant de l'infini", html: '<span class="bdg ex n4" data-bdg="gant">🧤</span>' }, { id: "ticket", ico: "🎫", nom: "Ticket d'or", html: '<span class="bdg ex n4 ticket" data-bdg="ticket">🎫</span>' }, badgeLutin()] : [];
      try { const e = Object.assign(equipDe("Kévin"), { badges: null, badgesj: null });
        return { b: badgesAffiches("Kévin", e).map(x => x.id), j: badgesAffiches("Kévin", e, "jeux").map(x => x.id), lb: badgesLigne("Kévin", e), lj: badgesJeuxLigne("Kévin", e),
          mel: badgesAffiches("Kévin", Object.assign({}, e, { badges: ["ticket", "gant"], badgesj: ["gant", "ticket"] }), "jeux").map(x => x.id), melB: badgesAffiches("Kévin", Object.assign({}, e, { badges: ["ticket", "gant"] })).map(x => x.id) };
      } finally { basesSeules = bs; saisonJouee = sj; badgesPossedes = bp; } });
    ok(t27.b.join() === "gant" && t27.j.join() === "ticket,lutin", "2027 : Gant côté Bourse ; Ticket d'or et Lutin côté Jeux (automatique)" + s, t27);
    ok(!/ticket|lutin/.test(t27.lb) && /ticket/.test(t27.lj) && /lutin/.test(t27.lj), "Classement de la Bourse sans Ticket ni Lutin ; classements des jeux avec" + s, t27);
    ok(t27.mel.join() === "ticket" && t27.melB.join() === "gant", "une liste mélangée ne fait jamais passer un badge dans l'autre famille" + s, t27);
    // 7. 📇 la fiche : les badges des deux familles dans l'en-tête
    await p.evaluate(() => ouvrirFicheDe("Kévin")); await p.waitForTimeout(1300);
    const fi = await p.evaluate(() => { const x = document.querySelector(".f-tete-b"); return x ? x.innerHTML : ""; });
    ok(/lutin/.test(fi), "fiche : le Lutin (badge Jeux épinglé) dans l'en-tête" + s, fi.slice(0, 200));
    await p.evaluate(() => { const x = document.querySelector(".f-tete"); if (x) x.scrollIntoView({ block: "start" }); }); await nettoyer(p); await p.waitForTimeout(250);
    await p.screenshot({ path: DOSSIER + "/4-fiche" + suf + ".png" });
    // 8. 🏎️ Écurie de décembre : le bouton du Lutin règle les badges Jeux
    const ec = await p.evaluate(() => { const e = equipDe("Kévin"); e.badgesj = []; return { vu: !aucunBadge("Kévin", e, "jeux"), bourse: aucunBadge("Kévin", e) }; });
    ok(!ec.vu && !ec.bourse, "Écurie (décembre) : « Lutin masqué » = aucun badge Jeux, sans toucher la Bourse" + s, ec);
    ok(!err.length, "0 erreur JS" + s, err);
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
