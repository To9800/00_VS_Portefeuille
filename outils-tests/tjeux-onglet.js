/* Test (03/12/2026, maquette validée sur le principe par Théo) · 🏁 Bourse / 🎮 Jeux en haut du Podium et 📊 stats des jeux de Noël (js/18-jeux.js).
   Fausses données uniquement (serveur Google intercepté) : 5 pilotes au 3/12/2026, classements de l'Avent (cadeaux, renne) avec essais,
   et les champs que le serveur n'envoie PAS encore (depuis, premier, heures, series, groupe) pour montrer la maquette en entier.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tjeux-onglet.js   (PORT=…, CAPTURES=dossier pour les captures)
   Vérifie :
   1. un joueur (et l'admin en « vue joueur ») voit EXACTEMENT l'appli d'avant : même Podium, octet pour octet,
      qu'avec js/18-jeux.js retiré ; aucune classe, aucun interrupteur ;
   2. l'admin (mode allumé) : l'interrupteur « 🏁 Bourse / 🎮 Jeux », Bourse par défaut (Course, Stand, Écurie ; le calendrier n'y est plus),
      Jeux = l'entrée du calendrier, puis les stats ; le choix est gardé après rechargement ; retour à Bourse ;
   3. pastille sur « 🎮 Jeux » quand la case du jour attend, aucune quand elle est ouverte ;
   4. stats : roi AUX POINTS (5·3·2·1), ⭐ en vitrine ; acharné ; série ; lève-tôt / noctambule (heure de Paris) ; progression ; compteur du groupe ;
      écart avec le 1er ; records avec paliers 🥉 🥈 🥇 et la médaille de chacun ; jeux des cases à venir cachés ; aucun montant, rien de 2027 ;
   5. 0 erreur JS ; 390 px clair et sombre sans débordement ; aucune animation nouvelle ;
   6. (03/12, Théo) UN SEUL roi, aux points : pour l'admin, plus de bloc vert « course au roi » dans le calendrier, la ligne « 👑 Roi de Noël : tu es 3e · voir »
      mène au classement des stats ; règles (?) aux points ; « qui mène chaque jeu » avec les points ; mêmes jeux comptés que la course au roi
      (un record d'une case pas ouverte le jour même ne donne aucun point) ; pour un joueur, le bloc vert est là, inchangé ;
   7. 🏆 records : une ligne par jeu (🏆 qui et combien, ma médaille), repliée ; le jeu du jour dépliée ; un toucher déplie / replie (aria-expanded). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "jeux-onglet");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** l'état de l'Avent au 3/12 (format de l'op « etat », + les champs proposés au serveur) */
const avent = (nom, cases) => ({ ok: true, ouvert: true, repart: 1, aujourdhui: 20261203, maintenant: Date.parse("2026-12-03T09:00:00Z"), fige: false, cases, mes: {},
  classements: {
    cadeaux: [{ nom: "Kévin", score: 212, essais: 23, depuis: "2026-12-02 22:47:10", premier: 120 }, { nom: "Théo", score: 175, essais: 14, premier: 96 }, { nom: "Clément", score: 160, essais: 9, premier: 150 }, { nom: "Devlin", score: 88, essais: 6 }, { nom: "Nicolas", score: 41, essais: 2 }],
    renne: [{ nom: "Clément", score: 34, essais: 11, depuis: "2026-12-03 07:58:00", premier: 20 }, { nom: "Théo", score: 31, essais: 17, premier: 12 }, { nom: "Kévin", score: 27, essais: 5 }, { nom: "Devlin", score: 16, essais: 3 }] },
  roi: [{ nom: "Kévin", or: 1, argent: 0, bronze: 0, jeux: 2, essais: 28 }, { nom: "Clément", or: 1, argent: 0, bronze: 1, jeux: 2, essais: 20 }, { nom: "Théo", or: 0, argent: 2, bronze: 0, jeux: 2, essais: 31 }, { nom: "Devlin", or: 0, argent: 0, bronze: 0, jeux: 2, essais: 9 }, { nom: "Nicolas", or: 0, argent: 0, bronze: 0, jeux: 1, essais: 2 }],
  mesEssais: nom === "Théo" ? { cadeaux: 14, renne: 17 } : {},
  heures: { Théo: { tot: "06:42", totJeu: "cadeaux", tard: "23:51", tardJeu: "renne" }, Devlin: { tot: "07:15", totJeu: "renne", tard: "01:20", tardJeu: "cadeaux" }, Kévin: { tot: "08:03", totJeu: "cadeaux", tard: "22:47", tardJeu: "cadeaux" } },
  series: { Théo: 3, Kévin: 3, Clément: 2, Devlin: 1, Nicolas: 1 }, groupe: { attrapes: { cadeaux: 4321, renne: 612 } } });
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-03T10:00:00"));
  if (o.sans) await p.route("**/js/18-jeux.js*", r => r.fulfill({ contentType: "text/javascript", body: "" }));   // l'appli d'avant : sans le fichier
  const nom = o.session.nom || "Théo";
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") { const a = avent(nom, o.ouvertes);
      if (o.sansTheoCadeaux) { a.classements.cadeaux = a.classements.cadeaux.filter(x => x.nom !== "Théo"); }   // case 2 pas ouverte le jour même : le serveur n'a jamais compté son jeu
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(a) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "semaine" ? { ok: true, ouvert: false } : donnees(o.session)) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); localStorage.setItem("versus.aventAuto", "20261203");
    if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { ouvertes: o.ouvertes, adminOn: !!o.adminOn, ls: o.ls });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2900);   // la 1re lecture de l'Avent part 2,5 s après l'affichage
  await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(400);
  return { ctx, p, err };
}
/** le Podium et la barre d'onglets, sans ce qui bouge tout seul (canvas, styles posés par le dessin de la piste) */
const empreinte = p => p.evaluate(() => { const v = document.querySelector("#v-trophees"), t = document.querySelector(".tabbar");
  const c = v.cloneNode(true); c.querySelectorAll("canvas, #gp-scene, .gp-rendu, svg").forEach(x => x.remove()); c.querySelectorAll("[style]").forEach(x => x.removeAttribute("style"));
  return { cls: v.className, h: c.innerHTML.replace(/\s+/g, " "), tab: t ? t.innerHTML.replace(/\s+/g, " ") : "", jx: !!document.querySelector(".jx-switch, .jx-page, .jx-stats"), ls: localStorage.getItem("versus.podMode") }; });
const deborde = () => [...document.querySelectorAll("#v-trophees *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .pod-tabs, #gp-piste, .gp-scene, .tp-o"); }).map(e => e.className).slice(0, 5);
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
  // 1 · rien ne change pour un joueur (ni pour l'admin mode éteint, ni en « vue joueur »)
  for (const [lib, o] of [["un joueur (Clément)", { session: CLEMENT, ouvertes: [1, 2] }], 
    ["l'admin en « vue joueur »", { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, ls: { "versus.vueJoueur": "1" } }], ["un joueur qui aurait gardé « Jeux » (versus.podMode)", { session: CLEMENT, ouvertes: [1, 2, 3], ls: { "versus.podMode": "jeux" } }]]) {
    const A = await page(b, o), a = await empreinte(A.p); await A.ctx.close();
    const B = await page(b, Object.assign({ sans: true }, o)), z = await empreinte(B.p); await B.ctx.close();
    ok(!a.jx && !/jx-/.test(a.cls) && a.h === z.h && a.tab === z.tab && a.cls === z.cls && a.h.length > 500, lib + " : le Podium est EXACTEMENT celui de l'appli d'avant (même contenu qu'avec js/18-jeux.js retiré), aucun interrupteur", { jx: a.jx, cls: a.cls, memeH: a.h === z.h, memeTab: a.tab === z.tab });
    ok(!A.err.length && !B.err.length, lib + " : 0 erreur JS", A.err.concat(B.err));
  }
  { // 6 · un joueur : le bloc vert « course au roi » se déplie comme avant, identique à l'appli sans js/18-jeux.js
    const vert = async sans => { const A = await page(b, { session: CLEMENT, ouvertes: [1, 2], sans }); await A.p.click("#v-trophees .av-roiligne"); await A.p.waitForTimeout(300);
      const r = await A.p.evaluate(() => { const c = document.querySelector("#v-trophees .av-roicarte"), l = document.querySelector("#v-trophees .av-roiligne");
        return { h: c ? c.innerHTML : "", t: c ? c.innerText : "", ligne: l ? l.innerText : "", exp: l ? l.getAttribute("aria-expanded") : null }; }); r.err = A.err; await A.ctx.close(); return r; };
    const a = await vert(false), z = await vert(true);
    ok(a.h && a.h === z.h && a.ligne === z.ligne && a.exp === "true" && /Course au roi de Noël/i.test(a.t) && /le plus de ⭐/.test(a.t) && /Course au roi : tu es/.test(z.ligne) && !a.err.length,
      "un joueur : la ligne « 🎅 Course au roi » déplie toujours le bloc vert, EXACTEMENT comme avant (aux ⭐)", { memeH: a.h === z.h, ligne: a.ligne, exp: a.exp, err: a.err }); }
  { // 6 · mêmes jeux comptés que la course au roi : le record de l'appareil d'une case PAS ouverte le jour même (case 2, les cadeaux) ne donne aucun point
    const A = await page(b, { session: ADMIN, ouvertes: [1, 3], adminOn: true, sansTheoCadeaux: true, ls: { "versus.aventRecords": JSON.stringify({ cadeaux: 300 }), "versus.aventRepart": "1", "versus.podMode": "jeux" } });
    const r = await A.p.evaluate(() => { const th = l => l.find(x => x.nom === "Théo") || {}, P = th(courseRoiAvent(true)), E = th(courseRoiAvent()), li = [...document.querySelectorAll(".jx-roi .jx-l li")].map(x => x.innerText.replace(/\s+/g, " ").trim());
      return { rec: recordsAvent().cadeaux, manquee: caseManquee(2), cadeaux: classementJeuAvent("cadeaux").map(x => x.nom), pts: P.pts, jeuxP: P.jeux, jeuxE: E.jeux, li, ligne: (document.querySelector(".av-roiligne") || {}).innerText }; });
    // 6 · égalité (Théo, 03/12) : points, puis ⭐, puis 2es, puis 3es, puis 4es places. Clément (trois 3es) et Kévin (une 3e, quatre 4es) : 6 pts, 0 ⭐, 0 2e chacun → Clément devant
    const eg = await A.p.evaluate(() => { const S0 = AVENT_SRV, L = (...n) => n.map((nom, i) => ({ nom, score: 100 - i }));
      AVENT_SRV = Object.assign({}, S0, { classements: { pile: L("Devlin", "Nicolas", "Clément", "Kévin"), boules: L("Devlin", "Nicolas", "Clément", "Kévin"), memory: L("Devlin", "Nicolas", "Clément", "Kévin"),
        cheminees: L("Devlin", "Nicolas", "Kévin"), flocons: L("Devlin", "Nicolas", "Théo", "Kévin") } });
      const P = courseRoiAvent(true).map(x => x.nom + ":" + x.pts + ":" + x.or + "/" + x.argent + "/" + x.bronze + "/" + x.quatre), E = courseRoiAvent().map(x => x.nom); AVENT_SRV = S0; return { P, E }; });
    ok(eg.P.indexOf("Clément:6:0/0/3/0") >= 0 && eg.P.indexOf("Kévin:6:0/0/1/4") === eg.P.indexOf("Clément:6:0/0/3/0") + 1 && eg.E.indexOf("Kévin") < eg.E.indexOf("Clément"),
      "👑 à égalité de points, de ⭐ et de 2es : le plus de 3es places passe devant (Clément 3 × 3e avant Kévin 1 × 3e + 4 × 4e), puis les 4es", eg);
    ok(r.rec === 300 && r.manquee && !r.cadeaux.includes("Théo") && r.pts === 3 && r.jeuxP === 1 && r.jeuxE === 1 && r.li.some(x => /Théo \(toi\) 3 pts/.test(x)) && !A.err.length,
      "👑 même règle que la course au roi : 300 cadeaux sur l'appareil mais case 2 manquée → 0 point des cadeaux ; Théo n'a que la renne (2e = 3 pts)", r);
    await A.ctx.close(); }
  { const A = await page(b, { session: ADMIN, ouvertes: [1, 2, 3] }), a = await empreinte(A.p); await A.ctx.close();
    ok(a.jx && !A.err.length, "l'admin, mode admin éteint (03/12, Théo) : il voit déjà l'interrupteur 🏁 Bourse / 🎮 Jeux, 0 erreur JS", { jx: a.jx, err: A.err }); }
  ok(fs.readFileSync(path.join(__dirname, "..", "js", "18-jeux.js"), "utf8").includes("const JX_ADMIN_SEUL = true;"), "un seul drapeau, JX_ADMIN_SEUL = true (réservé à l'admin) : à passer à false pour tout le monde");
  // 2 → 5 · l'admin, mode allumé
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, sombre, dsf: 2 });
    const s0 = await p.evaluate(() => { const v = document.querySelector("#v-trophees"), sw = v.querySelector(".jx-switch"), bl = v.querySelector(":scope > .av-bloc");
      return { sw: !!sw, btn: sw ? [...sw.querySelectorAll("button")].map(x => x.innerText.trim() + ":" + x.getAttribute("aria-pressed")) : [], cls: v.className, tabs: [...v.querySelectorAll(".pod-tabs button")].map(x => x.innerText.trim()),
        avent: bl ? getComputedStyle(bl).display : "absent", pas: !!(sw && !sw.querySelector(".jx-pas").hidden), avantSaison: !!(sw && v.querySelector(".saison") && (sw.compareDocumentPosition(v.querySelector(".saison")) & 4)) }; });
    ok(s0.sw && /Bourse:true/i.test(s0.btn[0]) && /Jeux:false/i.test(s0.btn[1]) && /jx-bourse/.test(s0.cls) && s0.tabs.some(t => /Course/i.test(t)) && s0.tabs.some(t => /Stand/i.test(t)) && s0.tabs.some(t => /Écurie/i.test(t)) && !s0.tabs.some(t => /Défis|Trophées/i.test(t)) && s0.avent === "none" && s0.avantSaison,
      "admin · « 🏁 Bourse / 🎮 Jeux » en haut, Bourse par défaut : Course, Stand, Écurie (rien de 2027), le calendrier n'est plus sur la page Course", s0);
    ok(s0.pas, "pastille sur « 🎮 Jeux » : la case du 3 attend" + tag, s0);
    if (!sombre) await p.screenshot({ path: DOSSIER + "/1-podium-bourse" + suf + ".png" }); else await p.screenshot({ path: DOSSIER + "/1-podium-bourse" + suf + ".png" });
    await p.click(".jx-switch [data-jx='jeux']"); await p.waitForTimeout(600);
    const s1 = await p.evaluate(() => { const v = document.querySelector("#v-trophees"), y = e => e ? e.getBoundingClientRect().top : -1, bl = v.querySelector(":scope > .av-bloc"), st = v.querySelector(".jx-stats");
      return { cls: v.className, saison: !!v.querySelector(".saison, .pod-tabs, #gp-piste"), ordre: y(v.querySelector(".jx-switch")) < y(bl) && y(bl) < y(st), avent: bl ? getComputedStyle(bl).display : "absent", mode: localStorage.getItem("versus.podMode"), t: st ? st.innerText : "" }; });
    ok(/jx-jeux/.test(s1.cls) && !s1.saison && s1.ordre && s1.avent !== "none" && s1.mode === "jeux", "🎮 Jeux : l'interrupteur, puis l'entrée du calendrier, puis les stats ; plus de piste ni d'onglets de bourse" + tag, s1);
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/2-podium-jeux-haut" + suf + ".png" });
    const t = s1.t;
    ok(/Le roi des jeux de Noël[\s\S]*aux points/.test(t) && /Kévin\s*7 pts\s*⭐ 1[\s\S]*Clément\s*7 pts\s*⭐ 1[\s\S]*Théo \(toi\)\s*6 pts[\s\S]*Devlin\s*2 pts[\s\S]*Nicolas\s*0 pts/.test(t) && /1er 5 pts · 2e 3 · 3e 2 · 4e 1/.test(t) && /trophée de vitrine/.test(t),
      "👑 roi AUX POINTS : Kévin 7, Clément 7 (⭐ en vitrine), Théo 6 sans aucune 1re place, Devlin 2, Nicolas 0" + tag, t.slice(0, 400));
    ok(/90\s*parties jouées/.test(t) && /4\s*321\s*cadeaux/.test(t) && /612\s*trouvés/.test(t), "🎁 la bande : 90 parties (somme des essais), et les attrapés du groupe quand le serveur les envoie" + tag, t);
    ok(/L'acharné\s*Kévin\s*23 essais/.test(t) && /La série\s*Théo\s*3 jours d'affilée/.test(t) && /Lève-tôt\s*Théo\s*06 h 42/.test(t) && /Noctambule\s*Devlin\s*01 h 20/.test(t) && /La plus belle progression\s*Théo\s*\+158\s%/.test(t),
      "✋ acharné, 🔥 série, 🌅 lève-tôt / 🌙 noctambule (1 h 20 du matin = plus tard que 23 h 51), 📈 progression" + tag, t);
    ok(/Toi face au 1er[\s\S]*à 37 cadeaux de Kévin \(2e\)[\s\S]*à 3 trouvés de Clément \(2e\)/.test(t), "🎯 écart avec le 1er, jeu par jeu" + tag, t);
    // 6 · le roi unique : rang, règles, gains ; le calendrier n'a plus de bloc vert, sa ligne mène ici
    ok(/Ton rang : 3e sur 5 · 6 pts/.test(t) && /À égalité : le plus de ⭐, puis de 2es, de 3es, de 4es places/.test(t) && /Seuls les jeux des cases ouvertes le jour même comptent/.test(t) && /plaque Roi de Noël 2026/.test(t),
      "👑 UN SEUL classement du roi (aux points) : ton rang, la règle (⭐ puis 2es, cases ouvertes le jour même), le gain" + tag, t.slice(0, 700));
    const cal = await p.evaluate(() => { const bl = document.querySelector("#v-trophees > .av-bloc"), l = bl && bl.querySelector(".av-roiligne");
      return { ligne: l ? l.innerText.replace(/\s+/g, " ").trim() : "", exp: l ? l.getAttribute("aria-expanded") : "absent", vert: !!document.querySelector(".av-roicarte"), aria: l ? l.getAttribute("aria-label") : "" }; });
    ok(/^👑 Roi de Noël : tu es 3e · voir ›?$/.test(cal.ligne) && cal.exp === null && !cal.vert && /aux points/.test(cal.aria), "calendrier : « 👑 Roi de Noël : tu es 3e · voir », plus de bloc vert « course au roi »" + tag, cal);
    await p.evaluate(() => scrollTo(0, 0)); await p.click("#v-trophees .av-roiligne"); await p.waitForTimeout(900);
    const va = await p.evaluate(() => { const r = document.querySelector(".jx-roi").getBoundingClientRect(); return { top: Math.round(r.top), vert: !!document.querySelector(".av-roicarte"), y: Math.round(scrollY), focus: document.activeElement && document.activeElement.closest(".jx-roi") ? 1 : 0 }; });
    ok(va.top >= 0 && va.top < 200 && va.y > 0 && !va.vert && va.focus, "un toucher sur la ligne du roi : la page descend au classement du roi (aucun bloc vert ne s'ouvre)" + tag, va);
    await p.evaluate(() => scrollTo(0, 0)); await p.click("#v-trophees .av-bloc .av-q"); await p.waitForTimeout(300);
    const aide = await p.evaluate(() => (document.querySelector("#v-trophees .av-aide") || {}).innerText || "");
    ok(/aux points, par jeu 1er 5 · 2e 3 · 3e 2 · 4e 1 · à égalité le plus de ⭐ \(1res places\), puis de 2es, de 3es, de 4es places · seuls les jeux des cases ouvertes le jour même comptent/.test(aide) && !/le plus de ⭐ \(1res places\), à égalité/.test(aide), "règles du calendrier (?) : le roi aux points (5·3·2·1, à égalité ⭐ puis 2es, cases ouvertes le jour même)" + tag, aide);
    await p.click("#v-trophees .av-bloc .av-q"); await p.waitForTimeout(200);
    // 7 · records : une ligne par jeu ; le jeu du jour (la renne, case 3) dépliée, les cadeaux repliés
    const rl = await p.evaluate(() => [...document.querySelectorAll(".jx-recs .jx-rec")].map(x => { const b = x.querySelector(".jx-rl"), r = b.getBoundingClientRect();
      return { jeu: b.dataset.jxRec, exp: b.getAttribute("aria-expanded"), txt: b.innerText.replace(/\s+/g, " ").trim(), h: Math.round(r.height), pal: !!x.querySelector(".jx-pal"), qui: !!x.querySelector(".jx-qui"), ctl: !!document.getElementById(b.getAttribute("aria-controls")) }; }));
    ok(rl.length === 2 && rl[0].jeu === "cadeaux" && rl[0].exp === "false" && !rl[0].pal && !rl[0].qui && /La pile de cadeaux|cadeaux/i.test(rl[0].txt) && /🏆 Kévin · 212 cadeaux/.test(rl[0].txt) && /🥈/.test(rl[0].txt) && rl.every(x => x.h >= 32),
      "🏆 une ligne par jeu, repliée : 🏆 Kévin · 212 cadeaux et ma médaille 🥈 (175), 32 px au moins" + tag, rl);
    ok(rl[1] && rl[1].jeu === "renne" && rl[1].exp === "true" && rl[1].pal && rl[1].qui && rl[1].ctl && /🏆 Clément · 34/.test(rl[1].txt) && /🥈/.test(rl[1].txt), "le jeu du jour (la renne, case 3) est déplié d'office : paliers et médailles de chacun" + tag, rl[1]);
    await p.evaluate(() => { const s = document.createElement("style"); s.id = "cap-cache0"; s.textContent = ".tabbar, .topbar, header, .fab, .pastille-av { visibility: hidden !important; }"; document.head.appendChild(s); });
    await p.evaluate(() => document.querySelector(".jx-recs .jx-rl[data-jx-rec='renne']").click()); await p.waitForTimeout(200);
    await (await p.$(".jx-recs")).screenshot({ path: DOSSIER + "/6-records-replies" + suf + ".png" });
    await (await p.$(".jx-roi")).screenshot({ path: DOSSIER + "/5-roi-aux-points" + suf + ".png" });
    await (await p.$("#v-trophees > .av-bloc")).screenshot({ path: DOSSIER + "/8-calendrier-ligne-roi" + suf + ".png" });
    await p.evaluate(() => { const x = document.getElementById("cap-cache0"); if (x) x.remove(); });
    ok(await p.evaluate(() => document.querySelectorAll(".jx-recs .jx-rl[aria-expanded='true'], .jx-recs .jx-pal").length === 0), "un toucher replie le jeu du jour : tout est replié" + tag);
    await p.click(".jx-recs .jx-rl[data-jx-rec='cadeaux']"); await p.waitForTimeout(200);
    const t2 = await p.evaluate(() => document.querySelector(".jx-recs").innerText), ex2 = await p.evaluate(() => { const b = document.querySelector(".jx-recs .jx-rl[data-jx-rec='cadeaux']"); return { exp: b.getAttribute("aria-expanded"), focus: document.activeElement === b }; });
    ok(ex2.exp === "true" && ex2.focus && /depuis le 2 déc\. à 22 h 47/.test(t2) && /120 cadeaux → 212 cadeaux \(\+77\s%\)/.test(t2) && /Bien joué\s*85 cadeaux[\s\S]*Très bien\s*175 cadeaux[\s\S]*Légende\s*260 cadeaux/.test(t2),
      "un toucher déplie les cadeaux : depuis quand, progression, paliers 🥉 85 · 🥈 175 · 🥇 260 (le bouton garde le focus)" + tag, { ex2, t2 });
    const med = await p.evaluate(() => [...document.querySelectorAll(".jx-rec")[0].querySelectorAll(".jx-qui .jx-chip")].map(x => x.innerText.trim()));
    ok(med.join("|") === "Kévin 🥈|Théo 🥈|Clément 🥉|Devlin 🥉|Nicolas ·", "déplié : la médaille de chacun (212 et 175 : 🥈 ; 160 et 88 : 🥉 ; 41 : rien)" + tag, med);
    await p.evaluate(() => { const s = document.createElement("style"); s.id = "cap-cache0"; s.textContent = ".tabbar, .topbar, header, .fab, .pastille-av { visibility: hidden !important; }"; document.head.appendChild(s); });
    await (await p.$(".jx-recs")).screenshot({ path: DOSSIER + "/7-record-deplie" + suf + ".png" });
    await p.evaluate(() => { const x = document.getElementById("cap-cache0"); if (x) x.remove(); });
    // 6 · « qui mène chaque jeu » : avec les points
    await p.click(".jx-roi .jx-detail"); await p.waitForTimeout(400);
    const det = await p.evaluate(() => (document.querySelector(".av-roid") || {}).innerText || "");
    ok(/qui mène chaque jeu/i.test(det) && /🥇 Kévin · 212 cadeaux · 5 pts/.test(det) && /toi : 2e · 3 pts/.test(det) && /aux points/.test(det), "« qui mène chaque jeu » : le 1er (5 pts) et ta place avec tes points" + tag, det);
    await p.screenshot({ path: DOSSIER + "/9-qui-mene-chaque-jeu" + suf + ".png" });
    await p.evaluate(() => document.querySelectorAll(".av-roid").forEach(x => x.remove()));
    ok(!(await p.evaluate(deborde)).length, "390 px : rien ne déborde, records dépliés" + tag, await p.evaluate(deborde));
    ok(!/€|PEA|portefeuille|assurance|2027|pile de cadeaux|memory|Les biscuits/i.test(t), "aucun montant, aucune donnée de bourse, rien de 2027, aucun jeu d'une case à venir" + tag, t.match(/€|PEA|portefeuille|assurance|2027|pile de cadeaux|memory|Les biscuits/i));
    ok(!(await p.evaluate(deborde)).length, "390 px : rien ne déborde" + tag, await p.evaluate(deborde));
    const anim = await p.evaluate(() => [...document.querySelectorAll(".jx-switch, .jx-switch *, .jx-page, .jx-page *")].filter(e => getComputedStyle(e).animationName !== "none").map(e => e.className));
    ok(!anim.length, "aucune animation nouvelle" + tag, anim);
    await p.evaluate(() => { const s = document.createElement("style"); s.id = "cap-cache"; s.textContent = ".tabbar, .topbar, header, .fab, .pastille-av { visibility: hidden !important; }"; document.head.appendChild(s); });   // captures d'un bloc : sans les barres fixes posées dessus
    const st = await p.$(".jx-stats"); await st.screenshot({ path: DOSSIER + "/3-stats-entier" + suf + ".png" });
    const rc = await p.$(".jx-rec"); await rc.screenshot({ path: DOSSIER + "/4-record-paliers" + suf + ".png" });
    await p.evaluate(() => { const x = document.getElementById("cap-cache"); if (x) x.remove(); });
    // ouvrir la case du jour : la pastille s'en va
    await p.evaluate(() => { localStorage.setItem("versus.avent", "[1,2,3]"); poserAventEntree(); }); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelector(".jx-switch .jx-pas").hidden), "case du jour ouverte : plus de pastille sur « 🎮 Jeux »" + tag);
    if (!sombre) {
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1000);
      await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .av-ov").forEach(x => x.remove()); allerA("trophees"); }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => ({ cls: document.querySelector("#v-trophees").className, jeux: document.querySelector(".jx-switch [data-jx='jeux']").getAttribute("aria-pressed") }));
      ok(/jx-jeux/.test(r.cls) && r.jeux === "true", "le dernier choix (Jeux) est gardé après rechargement", r);
      await p.click(".jx-switch [data-jx='bourse']"); await p.waitForTimeout(600);
      const r2 = await p.evaluate(() => ({ cls: document.querySelector("#v-trophees").className, saison: !!document.querySelector("#v-trophees .saison .pod-tabs"), stats: !!document.querySelector(".jx-stats"), mode: localStorage.getItem("versus.podMode") }));
      ok(/jx-bourse/.test(r2.cls) && r2.saison && !r2.stats && r2.mode === "bourse", "retour à 🏁 Bourse : le Podium de la bourse revient", r2);
    }
    ok(!err.length, "0 erreur JS" + tag, err);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
