/* Test (10/12/2026) · 🗓️ l'échéancier compact de l'admin (js/admin-echeancier.js) : 🚧 Chantiers en haut (repliable, absent si tout est validé),
   filtres en pastilles (Tout · 👍 À valider · 🔨 À faire/en cours · 🐞 Bug), mois en accordéon (seul le mois en cours déplié, rien de mémorisé),
   2028 et après en une ligne par année, le passé replié derrière « Voir les N passés », lignes compactes (3 petites icônes d'état lisibles au lecteur d'écran),
   l'« annonce du 20 » chaque mois du 20/12/2026 au 20/11/2027 (10/12/2026). 390 et 360 px, clair et sombre, cibles ≥ 44 px, 0 erreur JS.
   Et (Théo, 10/12 : « tout au même endroit ») : chaque ligne à venir a ⏩ Voir (l'appli ce jour-là, comme un joueur, rien d'envoyé) et 👁️ Aperçu quand il existe ;
   ⚠️ la préparation des jeux est dans 🚧 Chantiers ; 📜 « Ce qui s'est passé » (le passé seulement, replié) tout en bas du sous-onglet ;
   ⏩ « Voir l'appli au… » dans 👁️ Voir comme un joueur, sous le choix 🎮 / 👁️ ; 👍 « Je valide » (faux serveur qui garde l'état : action « valider »),
   ↩️ annuler, échec du serveur = message et rien ne change, pas de bouton en simulation.
   Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté.
   Lancer depuis la racine : python3 -m http.server 8895 &  puis  PORT=8895 node outils-tests/techeancier-compact.js   (CAPTURES=dossier ; MODE=avant : captures seules) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8895, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-echeancier-compact"), MODE = process.env.MODE || "apres";
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const SRV_JOURNAL = { ok: true, version: 170, jauge: null, mouchard: { n: 0, types: {} }, journal: [] };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko++; };

async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.l || 390, height: 844 }, deviceScaleFactor: o.dsf || 1, hasTouch: true, isMobile: true, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], posts = [], VAL = o.valides || {};
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-10T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    const rep = c.action === "valider" ? (o.valKo && c.op !== "lire" ? { ok: false, erreur: "serveur", message: "le serveur est en panne (exemple)" }
        : (c.op === "oui" ? VAL[c.sujet] = "2026-12-10" : c.op === "non" ? delete VAL[c.sujet] : 0, { ok: true, valides: Object.assign({}, VAL) }))
      : c.action === "journal" ? SRV_JOURNAL : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false }
      : c.action === "avent" && c.op === "historique" ? { ok: true, historique: { courant: null, archives: [] } } : c.action === "avent" ? { ok: true, ouvert: true, cases: [], classements: {}, roi: [], mes: {} }
      : c.action === "demarrage" ? { ok: false, erreur: "format", message: "Action inconnue." } : donnees({ role: "admin" });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); localStorage.setItem("versus.admOnglet", "echeancier");
    if (!sessionStorage.getItem("versus.dejaLa")) { sessionStorage.setItem("versus.adminOn", "1"); sessionStorage.setItem("versus.dejaLa", "1"); } });
  await p.goto(URL); await pret(p);
  return { ctx, p, err, posts, VAL };
}
const ECRITURES = ["releve", "relevePct", "annuler", "objectif", "ecurie", "parametres", "liaison", "importer", "carte", "duel", "prono", "rival", "vote", "aventCase", "bug", "tresorDepart", "tresorArret", "tresorTrouve", "tresorAide", "deballer", "million", "bravo"];
const estEcriture = c => ECRITURES.includes(c.action) || ["score", "debut", "partie", "geste", "coup", "voter", "ranger"].includes(c.op);
async function pret(p) {
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 15000 }); await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
}
/* 17/12/2026 : Théo a tout validé dans la vraie table. Pour éprouver les filtres, les 👍 et le bloc 🚧, l'essai remet l'état du 16/12/2026
   (sujets et chantiers faits « à valider ») ; ouvrirEch(p, true) garde la vraie table. */
const ESSAI_A_VALIDER = () => { ["failles", "fleau", "roifailles", "coffre", "awards27", "bascule2028", "cartes2029", "cartes2030"].forEach(k => { if (ECH_ETATS[k]) ECH_ETATS[k][1] = "à valider"; }); if (ECH_ETATS.bascule2028) ECH_ETATS.bascule2028[0] = "à faire";   /* 30/12/2026 : tout est construit, on remet un sujet « à faire » pour éprouver le filtre */
  ECH_CHANTIERS.forEach(c => { if (c[0] === "fait" && !["ch-stats-2027", "ch-decors-retouches"].includes(c[5])) c[1] = "à valider"; }); if (typeof echRendre === "function") echRendre(); };
async function ouvrirEch(p, vraie) {
  await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { document.getElementById("btn-reglages").click(); } });
  await p.waitForTimeout(300);
  await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="echeancier"]'); if (b) b.scrollIntoView({ block: "center", inline: "center" }); });
  await p.tap('[data-adm-onglet="echeancier"]');
  await p.waitForFunction(() => document.querySelector("#ech-zone .ech-liste"), null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(700);
  if (!vraie) { await p.evaluate(ESSAI_A_VALIDER); await p.waitForTimeout(150); }
  await p.evaluate(() => { const x = document.getElementById("ech-zone"); if (x) x.scrollIntoView({ block: "start" }); window.scrollBy(0, -60); });
  await p.waitForTimeout(200);
}
/** une capture de toute la zone de l'échéancier */
async function capture(p, nom) {   // la fenêtre grandit le temps de la capture (le panneau des Réglages défile : sinon la capture d'élément est tronquée)
  const v = p.viewportSize(), h = await p.evaluate(() => Math.ceil(document.getElementById("ech-zone").getBoundingClientRect().height));
  await p.setViewportSize({ width: v.width, height: Math.min(9000, h + 400) }); await p.waitForTimeout(250);
  await p.evaluate(() => document.getElementById("ech-zone").scrollIntoView({ block: "start" })); await p.waitForTimeout(150);
  const z = await p.$("#ech-zone"); if (z) await z.screenshot({ path: path.join(DOSSIER, nom + ".png") });
  await p.setViewportSize(v); await p.waitForTimeout(150);
}
/** ce que l'on voit (hors replis fermés) */
const vu = p => p.evaluate(() => document.getElementById("ech-zone").innerText);

(async () => {
  const b = await chromium.launch();

  if (MODE === "avant") {
    for (const sombre of [false, true]) {
      const S = await page(b, { sombre, dsf: 2 }); await ouvrirEch(S.p);
      await S.p.screenshot({ path: path.join(DOSSIER, "avant-390-" + (sombre ? "sombre" : "clair") + "-ecran.png") });
      await capture(S.p, "avant-390-" + (sombre ? "sombre" : "clair") + "-tout");
      const h = await S.p.evaluate(() => Math.round(document.getElementById("ech-zone").getBoundingClientRect().height));
      console.log("AVANT " + (sombre ? "sombre" : "clair") + " : hauteur de l'échéancier " + h + " px");
      await S.ctx.close();
    }
    await b.close(); return;
  }

  // ---------- 1. 10/12/2026, 390 px clair : la structure ----------
  {
    const S = await page(b, { dsf: 2 }), { p, err } = S;
    await ouvrirEch(p);
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-ecran.png") });
    await capture(p, "apres-390-clair-tout");
    const R = await p.evaluate(() => {
      const z = document.getElementById("ech-zone"), kids = [...z.children].map(x => x.className || x.tagName), mois = [...z.querySelectorAll("details.ech-m")];
      const ouverts = mois.filter(d => d.open).map(d => d.dataset.k), ch = z.querySelector("details.ech-chantiers");
      const pos = s => { const x = z.querySelector(s); return x ? [...z.querySelectorAll("*")].indexOf(x) : -1; };
      return { kids, ouverts, nMois: mois.length, ans: [...z.querySelectorAll("details.ech-an")].map(d => d.dataset.k), sommaires: mois.slice(0, 4).map(d => d.querySelector("summary").textContent.replace(/\s+/g, " ")),
        ch: ch ? { open: ch.open, txt: ch.querySelector("summary").innerText.replace(/\s+/g, " "), n: ch.querySelectorAll(".ech-l").length } : null,
        chAvantListe: pos("details.ech-chantiers") >= 0 && pos("details.ech-chantiers") < pos("details.ech-m"), filtresAvantListe: pos(".ech-filtres") >= 0 && pos(".ech-filtres") < pos("details.ech-m"),
        filtres: [...z.querySelectorAll(".ech-filtres button")].map(x => x.innerText.replace(/\s+/g, " ")), prochain: (z.querySelector(".ech-prochain") || {}).innerText || "", auj: !!z.querySelector(".ech-auj"),
        ps: z.querySelectorAll(".ech-cal .ech-l .ech-ps").length, grosses: z.querySelectorAll(".ech-cal .ech-p").length,
        sr: [...z.querySelectorAll(".ech-cal .ech-l")].slice(0, 40).every(l => l.querySelectorAll(".ech-ps .ech-sr").length === 3),
        lignes: z.querySelectorAll(".ech-cal li[data-ech-d]").length,
        ordre: ["ech-chantiers", "ech-filtres", "ech-prochain", "ech-cal"].map(c => kids.findIndex(k => String(k).split(" ").includes(c))).every((v, i, a) => v >= 0 && (!i || a[i - 1] < v)) };
    });
    ok(R.ouverts.length === 1 && R.ouverts[0] === "202612", "10/12/2026 : seul le mois en cours (décembre 2026) est déplié", R.ouverts);
    ok(R.ans.join() === "y2028,y2029,y2030", "2028, 2029 et 2030 : une ligne repliée par année", R.ans);
    ok(R.sommaires.slice(1).every(s => /\d+ rendez-vous/.test(s)) && R.sommaires.some(s => /Janvier 2027\s*· \d+ rendez-vous/.test(s)), "chaque mois replié : « Janvier 2027 · N rendez-vous · … »", R.sommaires);
    ok(R.ch && !R.ch.open && /Chantiers · \d+/.test(R.ch.txt) && R.ch.n >= 8 && R.chAvantListe, "🚧 Chantiers en HAUT, replié, avec le nombre (" + (R.ch && R.ch.txt) + ")", R.ch);
    ok(R.filtresAvantListe && R.filtres.length === 4 && /Tout/.test(R.filtres[0]) && /À valider/.test(R.filtres[1]) && /À faire/.test(R.filtres[2]) && /Bug/.test(R.filtres[3]), "4 filtres en pastilles au-dessus de la liste", R.filtres);
    ok(/prochain/i.test(R.prochain) && R.auj, "« ⏭️ Prochain » et « 📍 Aujourd'hui » gardés", { prochain: R.prochain, auj: R.auj });
    ok(R.ordre, "en haut, dans l'ordre : 🚧 Chantiers · filtres · ⏭️ Prochain · la liste", R.kids);
    ok(R.grosses === 0 && R.sr && R.ps === R.lignes, "lignes compactes : 3 petites icônes d'état avec texte pour lecteur d'écran, plus de grosses pastilles", { grosses: R.grosses, sr: R.sr, ps: R.ps, lignes: R.lignes });
    const t = await vu(p), tc = await p.evaluate(() => document.getElementById("ech-zone").textContent);
    ok(!/Fin de la manche de janvier/.test(t) && /Fin de la manche de janvier/.test(tc), "janvier 2027 replié : son contenu n'est pas visible tant qu'on n'y touche pas");
    // ⏳ le 10/12, rien n'est encore passé (l'Avent court jusqu'au 24) : pas de repli « passés » ; l'Avent reste en haut de décembre, « en ce moment »
    const P = await p.evaluate(() => { const cal = document.querySelector("#ech-zone .ech-cal"), dec = cal.querySelector('details.ech-m[data-k="202612"]');
      return { pd: !!cal.querySelector("details.ech-passes"), passes: cal.querySelectorAll("li.passe").length, avent: !!dec.querySelector('li.encours[data-ech-d="20261201"]') }; });
    ok(!P.pd && !P.passes && P.avent, "10/12/2026 : rien de passé, donc pas de repli « passés » ; l'Avent (en cours) reste dans décembre", P);
    // 🔓 toucher janvier le déplie
    await p.evaluate(() => document.querySelector('details.ech-m[data-k="202701"] > summary').scrollIntoView({ block: "center" }));
    await p.tap('details.ech-m[data-k="202701"] > summary'); await p.waitForTimeout(300);
    const J = await p.evaluate(() => ({ open: document.querySelector('details.ech-m[data-k="202701"]').open, t: document.getElementById("ech-zone").innerText }));
    ok(J.open && /Fin de la manche de janvier/.test(J.t), "toucher « Janvier 2027 » le déplie (son contenu devient visible)");
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-janvier-deplie.png") });
    // 🔄 pas de mémoire entre deux ouvertures (on change d'onglet, on revient)
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="apercus"]'); b.scrollIntoView({ inline: "center" }); }); await p.tap('[data-adm-onglet="apercus"]'); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="echeancier"]'); b.scrollIntoView({ inline: "center" }); }); await p.tap('[data-adm-onglet="echeancier"]'); await p.waitForTimeout(500);
    const O = await p.evaluate(() => [...document.querySelectorAll("#ech-zone details.ech-m")].filter(d => d.open).map(d => d.dataset.k));
    ok(O.join() === "202612", "rouvert : de nouveau seul le mois en cours déplié (rien de mémorisé)", O);
    // 🎛️ filtres
    const F = {};
    for (const f of ["valider", "faire", "bug", "tout"]) {
      await p.evaluate(f => document.querySelector('[data-ech-filtre="' + f + '"]').scrollIntoView({ block: "center" }), f); await p.tap('[data-ech-filtre="' + f + '"]'); await p.waitForTimeout(250);
      F[f] = await p.evaluate(f => { const z = document.getElementById("ech-zone"), L = [...z.querySelectorAll(".ech-cal li[data-ech-d]")], et = l => [...l.querySelectorAll(".ech-ps .ech-e")].map(e => e.dataset.v);
        return { n: L.length, bons: L.filter(l => { const e = et(l); return f === "valider" ? e[1] === "à valider" : f === "faire" ? e[0] !== "oui" : f === "bug" ? e[2] === "bug" : true; }).length,
          presse: (z.querySelector('[data-ech-filtre][aria-pressed="true"]') || {}).dataset.echFiltre, vide: (z.querySelector(".ech-vide") || {}).innerText || "" }; }, f);
      if (f === "valider") await capture(p, "apres-390-clair-filtre-a-valider");
    }
    ok(F.valider.n > 0 && F.valider.bons === F.valider.n && F.valider.n < F.tout.n && F.valider.presse === "valider", "filtre 👍 À valider : " + F.valider.n + " lignes, toutes à valider", F.valider);
    ok(F.faire.n > 0 && F.faire.bons === F.faire.n && F.faire.n < F.tout.n, "filtre 🔨 À faire/en cours : " + F.faire.n + " lignes, toutes pas finies", F.faire);
    ok(F.bug.n === 0 && /aucun/i.test(F.bug.vide), "filtre 🐞 Bug : aucune ligne (aucun bug connu), message clair", F.bug);
    ok(F.tout.presse === "tout" && F.tout.n > 60, "filtre Tout : toutes les lignes reviennent (" + F.tout.n + ")", F.tout);
    // 🐞 un bug déclaré → le filtre le trouve
    const B = await p.evaluate(() => { ECH_ETATS.coffre[2] = "bug"; echRendre(); document.querySelector('[data-ech-filtre="bug"]').click();
      const L = [...document.querySelectorAll("#ech-zone .ech-cal li[data-ech-d]")]; const r = { n: L.length, txt: L.map(l => l.querySelector(".ech-t b").textContent) }; ECH_ETATS.coffre[2] = "?"; echOuvrir(); return r; });
    ok(B.n >= 1 && B.txt.every(t => /coffre/i.test(t)), "un bug déclaré (coffre) : le filtre 🐞 ne montre que lui", B);
    // 📣 l'annonce du 20 : le 20/12/2026 (case de l'Avent) puis chaque 20 de janvier à novembre 2027 (Théo, 10/12/2026 : elle revient dans l'appli)
    const A = await p.evaluate(() => { const L = echEvenements().filter(x => x.ico === "📣"); return L.map(x => x.d); });
    ok(A.length === 12 && A[0] === 20261220 && A[11] === 20271120 && A.every(d => d % 100 === 20), "📣 l'annonce du 20 : le 20/12/2026 puis chaque mois jusqu'au 20/11/2027", A);
    // 🎯 cibles ≥ 44 px, rien ne déborde
    const C = await p.evaluate(() => { const z = document.getElementById("ech-zone");
      const petits = [...z.querySelectorAll("summary, button")].filter(x => x.offsetParent).map(x => { const r = x.getBoundingClientRect(); return [x.className || x.tagName, Math.round(r.width), Math.round(r.height)]; }).filter(a => a[1] < 44 || a[2] < 44);
      const deb = [...z.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName);
      return { petits: petits.slice(0, 6), deb: deb.slice(0, 5), h: Math.round(z.getBoundingClientRect().height) }; });
    ok(!C.petits.length, "390 px : chaque bouton et ligne repliable fait au moins 44 px", C.petits);
    ok(!C.deb.length, "390 px : rien ne déborde", C.deb);
    console.log("     hauteur de l'échéancier à l'ouverture (390 px) : " + C.h + " px");
    ok(!err.length, "390 px clair : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 2. tout validé : plus de bloc 🚧 Chantiers ----------
  {
    const S = await page(b, {}), { p, err } = S;
    await ouvrirEch(p, true);
    const V = await p.evaluate(() => { const ch = document.querySelector("#ech-zone details.ech-chantiers"); if (ch) ch.open = true; const t = ch ? ch.textContent : "";
      return { n: ch ? +(/Chantiers · (\d+)/.exec(ch.querySelector("summary").textContent) || [0, 0])[1] : 0, valider: document.querySelectorAll("#ech-zone [data-ech-valider]").length, enCours: /envoyer les vidéos/.test(t) && !/Brancher 2028/.test(t) && !/Variantes des Failles/.test(t) && !/Check-up de Moi/.test(t), fait: /v23\.97|Petits restes/.test(t), point: !!document.querySelector("#btn-reglages .regl-pastille") }; });
    ok(V.n > 0 && V.n <= 30 && V.enCours && !V.fait && !V.point, "vraie table (17/12/2026, Théo a tout validé) : 🚧 Chantiers · " + V.n + " (ce qui reste : en cours et à faire), plus aucun « fait », pas de point rouge", V);
    const r = await p.evaluate(() => { Object.values(ECH_ETATS).forEach(e => { e[1] = "oui"; e[2] = "ok"; }); ECH_CHANTIERS.forEach(c => { c[1] = "oui"; c[0] = "fait"; }); echOuvrir();
      return { ch: !!document.querySelector("#ech-zone .ech-chantiers"), liste: !!document.querySelector("#ech-zone .ech-cal") }; });
    ok(!r.ch && r.liste, "tout fait et validé (et aucun bug ni « ? ») : le bloc 🚧 Chantiers disparaît, la liste reste", r);
    ok(!err.length, "tout validé : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 3. tout au même endroit : ⏩ Voir / 👁️ Aperçu, ⚠️ préparation, 📜 le passé, « Voir l'appli au… » ----------
  {
    const S = await page(b, { dsf: 2 }), { p, err, posts } = S;
    await ouvrirEch(p);
    const V = await p.evaluate(() => { const z = document.getElementById("ech-zone"), auj = echAuj();
      const avenir = [...z.querySelectorAll('.ech-cal li[data-ech-d]')].filter(l => !l.classList.contains("passe") && +l.dataset.echD > auj && +l.dataset.echD < 20280101);
      const sans = avenir.filter(l => !l.querySelector("[data-djour]")).map(l => l.dataset.echD);
      const ap = [...z.querySelectorAll(".ech-cal [data-ech-voir]")].map(x => x.dataset.echVoir);
      const tuilesOk = [...new Set(ap)].every(a => document.querySelector("#regl-adm .adm-pan [" + a + "]"));
      const passeBtn = [...z.querySelectorAll(".ech-cal li.passe")].filter(l => l.querySelector("button")).length;
      return { n: avenir.length, sans, ap: [...new Set(ap)], tuilesOk, passeBtn, pro: [...z.querySelectorAll(".ech-prochain button")].map(x => x.innerText) }; });
    ok(V.n > 50 && !V.sans.length, "chaque ligne à venir (" + V.n + ") a son ⏩ Voir", V.sans);
    ok(["data-bavn", "data-bamj", "data-bafailles", "data-baaw", "data-ba2028"].every(a => V.ap.includes(a)) && V.tuilesOk && !V.passeBtn, "👁️ Aperçu quand l'aperçu existe (" + V.ap.length + " sortes : Noël, grands jeux, Failles, Awards, 2028…), chacun vers sa vraie tuile ; aucun bouton sur le passé", V);
    ok(V.pro.some(t => /Voir/.test(t)), "la carte ⏭️ Prochain a aussi ⏩ Voir", V.pro);
    await p.evaluate(() => { document.querySelector('details.ech-m[data-k="202612"]').scrollIntoView({ block: "start" }); window.scrollBy(0, -60); });
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-voir-apercu.png") });
    // ⚠️ un faux jeu incomplet dans 10 jours (et un autre à 40 jours : hors alerte) → dans 🚧 Chantiers, sans son nom
    const A = await p.evaluate(() => { PREPA.jeux.push({ d: 20261220, type: "petit", id: "faux", ico: "❓", nom: "Le faux jeu", manque: ["image", "copie serveur", "test"] }, { d: 20270119, type: "petit", id: "loin", ico: "❓", nom: "Le jeu lointain", manque: ["image"] });
      echOuvrir(); const c = document.querySelector("#ech-zone details.ech-chantiers"); c.open = true; const r = { t: c.innerText, sum: c.querySelector("summary").innerText, ok: !!document.querySelector("#ech-zone .ech-ok") && /sont prêts/.test(document.getElementById("ech-zone").innerText) };
      PREPA.jeux.splice(-2, 2); return r; });
    ok(/Préparation · 1 jeu/i.test(A.t) && /Petit jeu de décembre 2026/.test(A.t) && /image, copie serveur, test/.test(A.t) && !/faux jeu|lointain/i.test(A.t) && /1 jeu pas prêt/.test(A.sum) && !A.ok,
      "⚠️ préparation dans 🚧 Chantiers : le jeu incomplet à 10 jours (sans son nom), pas celui à 40 jours", A);
    await p.evaluate(() => echOuvrir());
    ok(/✅ Les jeux des 30 prochains jours sont prêts/.test(await vu(p)), "rien d'incomplet : « ✅ Les jeux des 30 prochains jours sont prêts » en tête");
    // 📜 le passé : tout en bas du sous-onglet, replié, plus rien de l'avenir
    const J = await p.evaluate(() => { const pan = document.getElementById("adm-echeancier"), j = document.getElementById("adm-journal");
      return { dans: !!j && j.closest(".adm-pan") === pan, apres: !!j && !!(document.getElementById("ech-zone").compareDocumentPosition(j) & Node.DOCUMENT_POSITION_FOLLOWING), ferme: j && !j.open,
        titre: j && j.querySelector("summary").innerText.replace(/\s+/g, " "), sante: !!document.querySelector("#adm-sante #adm-journal"), date: document.querySelectorAll("#adm-date, #jn-date").length }; });
    ok(J.dans && J.apres && J.ferme && /Ce qui s'est passé/i.test(J.titre) && !J.sante, "📜 « Ce qui s'est passé » : tout en bas du sous-onglet 🗓️ Échéancier, replié (plus dans 🩺 Santé)", J);
    await p.evaluate(() => { const j = document.getElementById("adm-journal"); j.scrollIntoView({ block: "center" }); });
    await p.tap("#adm-journal > summary"); await p.waitForTimeout(1800);
    const JT = await p.evaluate(() => { const z = document.getElementById("jn-zone"); return { t: z.innerText, djour: z.querySelectorAll("[data-djour]").length, date: !!z.querySelector("input[type=date]"), alerte: !!z.querySelector(".jn-alerte"), onglet: (document.querySelector('[data-adm-onglet][aria-selected="true"]') || {}).dataset }; });
    ok(!/Bientôt|Voir l'appli au|prochains jours/.test(JT.t) && !JT.djour && !JT.date && !JT.alerte && /Le serveur/i.test(JT.t) && /Archives/i.test(JT.t) && JT.onglet.admOnglet === "echeancier",
      "📜 ouvert : le passé, le serveur, les archives ; plus de 🔜 Bientôt, ni ⏩, ni date, ni alerte ; on reste dans 🗓️ Échéancier", JT);
    await p.evaluate(() => { document.getElementById("adm-journal").scrollIntoView({ block: "start" }); window.scrollBy(0, -50); });
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-journal-passe.png") });
    // 🗂️ l'admin et ses sous-onglets
    await p.evaluate(() => { document.getElementById("regl-adm").scrollIntoView({ block: "start" }); });
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-admin-onglets.png") });
    // 👁️ Voir comme un joueur : « Voir l'appli au… » sous le choix 🎮 / 👁️
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="outils"]'); b.scrollIntoView({ inline: "center", block: "center" }); }); await p.tap('[data-adm-onglet="outils"]'); await p.waitForTimeout(400);
    const O = await p.evaluate(() => { const c = document.getElementById("adm-corps-outils"), seg = c.querySelector(".adm-vj .adm-seg"), d = c.querySelector("#adm-date"), bt = c.querySelector("[data-adm-voirau]");
      return { la: !!d && !!bt, sous: !!d && (!seg || !!(seg.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)), h: bt ? Math.round(bt.getBoundingClientRect().height) : 0, hi: d ? Math.round(d.getBoundingClientRect().height) : 0, n: document.querySelectorAll("#adm-date").length }; });
    ok(O.la && O.sous && O.n === 1 && O.h >= 44 && O.hi >= 44, "⏩ « Voir l'appli au… » dans 👁️ Voir comme un joueur (sous 🎮 / 👁️ quand ce choix existe), une seule fois, cibles ≥ 44 px", O);
    await p.evaluate(() => { document.getElementById("adm-outils").scrollIntoView({ block: "start" }); });
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-voir-comme-un-joueur.png") });
    ok(!err.length, "tout au même endroit : 0 erreur JS", err);
    // ⏩ Voir l'appli au 2027-01-08 : vue joueur datée, rien d'envoyé
    await p.fill("#adm-date", "2027-01-08"); await p.tap("[data-adm-voirau]");
    await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && window.DATE_SIM, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    const n0 = posts.length, B = await p.evaluate(() => ({ ds: window.DATE_SIM, band: (document.getElementById("simu-band") || {}).innerText || "" }));
    ok(/^2027-01-08/.test(B.ds) && /8 janvier 2027/.test(B.band), "« Voir l'appli au 8/1/2027 » : l'appli à cette date, bandeau en haut", B);
    await p.waitForTimeout(800); ok(!posts.slice(n0).some(estEcriture), "en aperçu daté : aucune écriture envoyée au serveur");
    await S.ctx.close();
  }
  // ⏩ Voir d'une ligne de l'échéancier (22/12) et 👁️ Aperçu (vote de Noël)
  {
    const S = await page(b, {}), { p, err, posts } = S;
    await ouvrirEch(p);
    await p.evaluate(() => document.querySelector('#ech-zone .ech-vote, #ech-zone li[data-ech-d="20261225"] [data-ech-voir="data-bavn"]').scrollIntoView({ block: "center" }));
    await p.tap('#ech-zone li[data-ech-d="20261225"] [data-ech-voir="data-bavn"]'); await p.waitForTimeout(900);
    const v = await p.evaluate(() => ({ regl: document.getElementById("reglages").hidden, vn: !!document.querySelector(".vn-ov") }));
    ok(v.regl && v.vn, "👁️ Aperçu du vote de Noël (ligne du 25/12) : l'aperçu s'ouvre", v);
    await p.evaluate(() => document.querySelectorAll(".vn-ov").forEach(x => x.remove()));
    await ouvrirEch(p);
    await p.evaluate(() => document.querySelector('#ech-zone .ech-cal li[data-ech-d="20261222"] [data-djour]').scrollIntoView({ block: "center" }));
    await p.tap('#ech-zone .ech-cal li[data-ech-d="20261222"] [data-djour]');
    await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && window.DATE_SIM, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    const n0 = posts.length, B = await p.evaluate(() => ({ ds: window.DATE_SIM, band: (document.getElementById("simu-band") || {}).innerText || "" }));
    ok(/^2026-12-22/.test(B.ds) && /22 décembre 2026/.test(B.band), "⏩ Voir de la ligne du 22/12 : l'appli au 22 décembre 2026, bandeau en haut", B);
    await p.waitForTimeout(800); ok(!posts.slice(n0).some(estEcriture), "⏩ Voir : aucune écriture envoyée au serveur");
    ok(!err.length, "⏩ / 👁️ : 0 erreur JS", err);
    await S.ctx.close();
  }
  // ---------- 👍 « Je valide » ----------
  {
    const S = await page(b, { dsf: 2 }), { p, err, posts, VAL } = S;
    await ouvrirEch(p); await p.waitForTimeout(400);
    const etat = () => p.evaluate(() => { const z = document.getElementById("ech-zone"), ch = z.querySelector("details.ech-chantiers");
      return { n: ch ? +(/Chantiers · (\d+)/.exec(ch.querySelector("summary").textContent) || [0, 0])[1] : 0, coffreCh: !!(ch && ch.querySelector('[data-ech-valider="coffre"]')), piloteCh: !!(ch && ch.querySelector('[data-ech-valider="ch-pilote"]')),
        btn: z.querySelectorAll("[data-ech-valider]").length, val: [...z.querySelectorAll('.ech-cal li[data-ech-d="20271201"], .ech-cal li')].filter(l => /coffre/i.test(l.textContent)).map(l => ({ v: (l.querySelectorAll(".ech-ps .ech-e")[1] || {}).dataset.v, le: (l.querySelector(".ech-val small") || {}).textContent || "", an: !!l.querySelector("[data-ech-annuler]") })),
        msg: (z.querySelector(".ech-msg") || {}).textContent || "" }; });
    const E0 = await etat();
    ok(posts.some(c => c.action === "valider" && c.op === "lire") && E0.btn > 10 && E0.coffreCh && E0.piloteCh, "à l'ouverture : validations lues sur le serveur ; « 👍 Je valide » sur chaque chantier et chaque ligne pas validés (" + E0.btn + ")", E0);
    await p.evaluate(() => { const c = document.querySelector("#ech-zone details.ech-chantiers"); c.open = true; c.querySelector('[data-ech-valider="coffre"]').scrollIntoView({ block: "center" }); });
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-clair-je-valide.png") });
    await p.tap('#ech-zone details.ech-chantiers [data-ech-valider="coffre"]'); await p.waitForTimeout(700);
    const E1 = await etat();
    ok(VAL.coffre && posts.some(c => c.action === "valider" && c.op === "oui" && c.sujet === "coffre"), "toucher « 👍 Je valide » (coffre) : envoyé au serveur (op oui, sujet coffre)", VAL);
    ok(E1.n === E0.n - 1 && !E1.coffreCh && E1.val.length && E1.val.every(x => x.v === "oui" && /validé le 10\/12/.test(x.le) && x.an) && /noté/.test(E1.msg),
      "la ligne passe en validé (« validé le 10/12 » + ↩️ annuler) et quitte 🚧 Chantiers tout de suite (" + E0.n + " → " + E1.n + ")", E1);
    await p.evaluate(() => { const c = document.querySelector("#ech-zone details.ech-chantiers"); c.open = true; c.querySelector('[data-ech-valider="ch-pilote"]').scrollIntoView({ block: "center" }); });
    await p.tap('#ech-zone details.ech-chantiers [data-ech-valider="ch-pilote"]'); await p.waitForTimeout(700);
    const E2 = await etat();
    ok(VAL["ch-pilote"] && !E2.piloteCh && E2.n === E1.n - 1, "un chantier de la feuille de route (🤖 Pilote automatique) se valide aussi et quitte le bloc", E2);
    // rouvert : toujours validé (lu sur le serveur)
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="apercus"]'); b.scrollIntoView({ inline: "center" }); }); await p.tap('[data-adm-onglet="apercus"]'); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="echeancier"]'); b.scrollIntoView({ inline: "center" }); }); await p.tap('[data-adm-onglet="echeancier"]'); await p.waitForTimeout(900);
    const E3 = await etat();
    ok(E3.n === E2.n && !E3.coffreCh && E3.val.every(x => x.v === "oui"), "rouvert : les validations reviennent du serveur", E3);
    // ↩️ annuler (ligne du coffre, décembre 2027)
    await p.evaluate(() => { const d = document.querySelector('#ech-zone details.ech-m[data-k="202712"]'); d.querySelector("summary").scrollIntoView({ block: "center" }); });
    await p.tap('#ech-zone details.ech-m[data-k="202712"] > summary'); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('#ech-zone details.ech-m[data-k="202712"] [data-ech-annuler="coffre"]').scrollIntoView({ block: "center" }));
    await capture(p, "apres-390-clair-valide-decembre-2027");
    await p.tap('#ech-zone details.ech-m[data-k="202712"] [data-ech-annuler="coffre"]'); await p.waitForTimeout(700);
    const E4 = await etat(), ouvert = await p.evaluate(() => document.querySelector('#ech-zone details.ech-m[data-k="202712"]').open);
    ok(!VAL.coffre && E4.n === E3.n + 1 && E4.coffreCh && /retirée/.test(E4.msg) && ouvert, "↩️ annuler : retiré du serveur, le coffre revient dans 🚧 Chantiers (et décembre 2027 reste déplié)", { E4, ouvert });
    // 🎭 en simulation : pas de bouton
    const sim = await p.evaluate(() => { window.DATE_SIM = "2026-12-20"; echRendre(); const n = document.querySelectorAll("#ech-zone [data-ech-valider], #ech-zone [data-ech-annuler]").length; delete window.DATE_SIM; echRendre(); return n; });
    ok(sim === 0, "en vue joueur / simulation : aucun bouton « Je valide » ni « annuler »", sim);
    ok(!err.length, "Je valide : 0 erreur JS", err);
    await S.ctx.close();
  }
  // 👍 échec du serveur : message clair, rien ne change
  {
    const S = await page(b, { valKo: true }), { p, err } = S;
    await ouvrirEch(p); await p.waitForTimeout(400);
    const n0 = await p.evaluate(() => document.querySelector("#ech-zone details.ech-chantiers summary").textContent);
    await p.evaluate(() => { const c = document.querySelector("#ech-zone details.ech-chantiers"); c.open = true; c.querySelector('[data-ech-valider="coffre"]').scrollIntoView({ block: "center" }); });
    await p.tap('#ech-zone details.ech-chantiers [data-ech-valider="coffre"]'); await p.waitForTimeout(700);
    const r = await p.evaluate(() => ({ n: document.querySelector("#ech-zone details.ech-chantiers summary").textContent, msg: (document.querySelector("#ech-zone .ech-msg") || {}).textContent || "", encore: !!document.querySelector('#ech-zone [data-ech-valider="coffre"]:not([disabled])') }));
    ok(r.n === n0 && r.encore && /n'est pas partie/.test(r.msg) && /Rien n'a changé/.test(r.msg), "serveur en panne : « La validation n'est pas partie… Rien n'a changé », le bouton reste", r);
    ok(!err.length, "échec : 0 erreur JS", err);
    await S.ctx.close();
  }
  // ---------- 👁️ l'onglet Aperçus rangé : groupes dans l'ordre du calendrier, celui en cours déplié, tuiles de même taille ----------
  for (const sombre of [false, true]) {
    const S = await page(b, { dsf: 2, sombre }), { p, err } = S, th = sombre ? "sombre" : "clair";
    await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { document.getElementById("btn-reglages").click(); } }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-adm-onglet="apercus"]').scrollIntoView({ inline: "center", block: "center" })); await p.tap('[data-adm-onglet="apercus"]'); await p.waitForTimeout(400);
    const G = await p.evaluate(() => { const gs = [...document.querySelectorAll("#adm-apercus details.adm-groupe")];
      return { ids: gs.map(g => g.dataset.groupe), ouverts: gs.filter(g => g.open).map(g => g.dataset.groupe), compte: gs.every(g => +(/· (\d+) aperçu/.exec(g.querySelector("summary").textContent) || [0, -1])[1] === g.querySelectorAll(".adm-tuile").length),
        liste: gs.map(g => g.querySelector("summary b").textContent + " : " + [...g.querySelectorAll(".adm-tuile, [data-etape]")].map(t => ([...t.attributes].find(a => /^data-/.test(a.name)) || {}).name).join(", ")),
        tuiles: document.querySelectorAll("#adm-apercus .adm-tuile").length, hors: document.querySelectorAll("#adm-apercus .adm-tuile:not(.adm-ap-grille .adm-tuile)").length,
        tailles: gs.filter(g => g.open).flatMap(g => [...g.querySelectorAll(".adm-ap-grille .adm-tuile")].map(t => Math.round(t.getBoundingClientRect().height))) }; });
    const ordre = ["dec26", "jeux27", "saison27", "dec27", "futur"];
    ok(G.ids.join() === ordre.join() && G.ouverts.join() === "dec26" && G.compte, th + " · 👁️ Aperçus : 5 groupes dans l'ordre du calendrier, chacun avec son nombre ; seul 🎄 Décembre 2026 (en cours) est déplié", G.ids.concat(["|"], G.ouverts));
    ok(G.tuiles >= 20 && !G.hors && new Set(G.tailles).size <= 1, th + " · " + G.tuiles + " tuiles, toutes dans une grille, de même taille (" + [...new Set(G.tailles)].join("/") + " px)", G);
    if (!sombre) G.liste.forEach(l => console.log("     " + l));
    await p.evaluate(() => document.getElementById("adm-apercus").scrollIntoView({ block: "start" }));
    await p.screenshot({ path: path.join(DOSSIER, "apres-390-" + th + "-apercus-ranges.png") });
    await p.evaluate(() => document.querySelectorAll("#adm-apercus details.adm-groupe").forEach(g => { g.open = true; }));
    const v = p.viewportSize(), h = await p.evaluate(() => Math.ceil(document.getElementById("adm-apercus").getBoundingClientRect().height));
    await p.setViewportSize({ width: v.width, height: Math.min(9000, h + 300) }); await p.waitForTimeout(200);
    await p.evaluate(() => document.getElementById("adm-apercus").scrollIntoView({ block: "start" }));
    const el = await p.$("#adm-apercus"); await el.screenshot({ path: path.join(DOSSIER, "apres-390-" + th + "-apercus-tout-deplie.png") }); await p.setViewportSize(v);
    const deb = await p.evaluate(() => [...document.querySelectorAll("#adm-apercus *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => (e.className || e.tagName) + " " + Math.round(e.getBoundingClientRect().left) + "→" + Math.round(e.getBoundingClientRect().right)).slice(0, 6));
    ok(!deb.length, th + " · Aperçus : rien ne déborde à 390 px", deb);
    // un toucher sur une tuile ouvre toujours son aperçu (vote de Noël)
    if (!sombre) { await p.evaluate(() => document.querySelector("#adm-apercus [data-bavn]").scrollIntoView({ block: "center" })); await p.tap("#adm-apercus [data-bavn]"); await p.waitForTimeout(800);
      ok(await p.evaluate(() => !!document.querySelector(".vn-ov")), "Aperçus : la tuile du vote de Noël ouvre toujours son aperçu"); }
    ok(!err.length, th + " · Aperçus : 0 erreur JS", err);
    await S.ctx.close();
  }
  // plus d'annonce du 20 dans le journal non plus (il ne liste plus l'avenir)
  {
    const S = await page(b, {}), { p, err } = S;
    const r = await p.evaluate(() => ({ cal: typeof jnCalendrier, al: typeof jnAlertes, ech: 0 }));
    ok(r.cal === "undefined" && r.al === "undefined", "📜 le journal ne fabrique plus l'avenir (ni « Bientôt » ni alerte) : un seul endroit, l'échéancier", r);
    ok(!err.length, "journal : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 4. 390 sombre, 360 clair et sombre ----------
  for (const [l, sombre] of [[390, true], [360, false], [360, true]]) {
    const S = await page(b, { l, sombre, dsf: 2 }), { p, err } = S, nom = l + "-" + (sombre ? "sombre" : "clair");
    await ouvrirEch(p);
    await p.screenshot({ path: path.join(DOSSIER, "apres-" + nom + "-ecran.png") });
    await capture(p, "apres-" + nom + "-tout");
    const C = await p.evaluate(() => { const z = document.getElementById("ech-zone");
      const petits = [...z.querySelectorAll("summary, button")].filter(x => x.offsetParent).filter(x => { const r = x.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map(x => (x.className || x.tagName) + " " + x.innerText + " " + Math.round(x.getBoundingClientRect().width) + "x" + Math.round(x.getBoundingClientRect().height));
      const deb = [...z.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName);
      const bg = getComputedStyle(z.querySelector("details.ech-m > summary")).color; return { petits, deb, bg }; });
    ok(!C.petits.length && !C.deb.length, nom + " : cibles ≥ 44 px, rien ne déborde", C);
    ok(!err.length, nom + " : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 5. plus tard (10 février 2027) : mois passés repliés, février seul déplié ----------
  {
    const S = await page(b, { quand: "2027-02-10T10:00:00", dsf: 2 }), { p, err } = S;
    await ouvrirEch(p);
    const r = await p.evaluate(() => { const z = document.getElementById("ech-zone"), pm = z.querySelector(".ech-cal > details.ech-passes:last-child");
      return { ouverts: [...z.querySelectorAll("details.ech-m")].filter(d => d.open).map(d => d.dataset.k), mois: [...z.querySelectorAll("details.ech-m")].map(d => d.dataset.k).slice(0, 3),
        pm: pm ? { open: pm.open, txt: pm.querySelector("summary").innerText, n: pm.querySelectorAll("li[data-ech-d]").length, ok: [...pm.querySelectorAll("li[data-ech-d]")].every(l => l.classList.contains("passe")) } : null,
        dernier: !!pm && z.querySelector(".ech-cal").lastElementChild === pm, fev: pm ? pm.querySelectorAll('li[data-ech-d^="202702"]').length : 0,
        fevAvenir: [...z.querySelectorAll('details.ech-m[data-k="202702"] li[data-ech-d]')].every(l => !l.classList.contains("passe")),
        ans: [...z.querySelectorAll("details.ech-an")].map(d => d.dataset.k), prochain: +((z.querySelector(".ech-l.prochain") || {}).dataset || {}).echD || 0, auj: echAuj() }; });
    ok(r.ouverts.join() === "202702" && r.mois[0] === "202702", "10/2/2027 : février seul déplié, aucun mois passé en accordéon", r);
    ok(r.pm && r.dernier && r.fev > 0 && r.fevAvenir && !r.pm.open && r.pm.n > 10 && r.pm.ok && /Voir les \d+ passés/.test(r.pm.txt), "10/2/2027 : décembre, janvier et début février repliés tout en bas derrière « " + (r.pm && r.pm.txt) + " »", r.pm);
    await p.evaluate(() => document.querySelector("#ech-zone .ech-cal > details.ech-passes > summary").scrollIntoView({ block: "center" }));
    await p.tap("#ech-zone .ech-cal > details.ech-passes > summary"); await p.waitForTimeout(250);
    ok(await p.evaluate(() => document.querySelector("#ech-zone .ech-cal > details.ech-passes").open), "10/2/2027 : toucher « Voir les N passés » les déplie");
    await capture(p, "apres-390-clair-fevrier-2027-passes-deplies");
    ok(r.prochain >= r.auj, "10/2/2027 : le prochain n'est jamais dans le passé", r);
    ok(!err.length, "10/2/2027 : 0 erreur JS", err);
    await S.ctx.close();
  }

  await b.close();
  console.log(ko ? "\n❌ " + ko + " contrôle(s) NON" : "\n✅ tous les contrôles OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
