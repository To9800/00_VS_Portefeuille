/* Test (05/12/2026, revu le 10/12/2026) · 📜 « Ce qui s'est passé » (js/journal.js, le PASSÉ seulement, tout en bas de 🗓️ Échéancier), 🧹 la jauge du serveur
   (Réglages › 🩺 Santé) et ⏩ Voir (depuis une ligne de l'échéancier). Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté.
   Vérifie : la rubrique est là pour l'admin, jamais pour un joueur (ni dans la page, ni demandée au serveur) ; elle ne montre plus l'avenir (ni « Bientôt »,
   ni ⏩, ni alerte) ; ⚠️ la préparation (dans 🚧 Chantiers de l'échéancier) se déclenche sur un faux jeu incomplet dans
   les 30 jours, pas au-delà ; js/preparation.js est à jour ; ⏩ Voir du 16 : bandeau « 👁️ Aperçu au … · rien n'est enregistré »
   et AUCUNE écriture envoyée au serveur ; la jauge (%, familles, boutons) ; aucun montant ; rien ne déborde à 390 px, clair et sombre ; 0 erreur JS.
   Lancer depuis la racine : python3 -m http.server 8885 &  puis  PORT=8885 node outils-tests/tjournal-admin.js   (CAPTURES=dossier pour les images) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const PORT = process.env.PORT || 8885, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const JAUGE = { octets: 61234, limite: 512000, pct: 12, nCles: 87, familles: [{ f: "VS_ESS", lib: "essais des jeux", n: 3, o: 14200 }, { f: "VS_AVENT", lib: "Avent", n: 6, o: 9800 }, { f: "CARTES", lib: "cartes", n: 2, o: 7100 }, { f: "VS_JOURNAL", lib: "journal du serveur", n: 1, o: 3200 }],
  plusGrosse: { famille: "VS_ESS", lib: "essais des jeux", o: 5400, pct: 59 }, dernier: null, aRanger: { n: 0, octets: 0, mois: [] }, prochain: "2027-01-08", archives: { lignes: 0, mois: [] }, enCours: false };
const SRV_JOURNAL = { ok: true, version: 145, jauge: JAUGE, mouchard: { n: 2, types: { lent: 2 } },
  journal: [{ d: "2026-12-05 09:01", t: "version", x: "🚀 serveur V145 en ligne" }, { d: "2026-12-04 09:02", t: "rangement", x: "🧹 rien à ranger" }] };
const ECRITURES = ["releve", "relevePct", "annuler", "objectif", "ecurie", "parametres", "liaison", "importer", "carte", "duel", "prono", "rival", "vote", "aventCase", "bug", "tresorDepart", "tresorArret", "tresorTrouve", "tresorAide", "deballer", "million", "bravo"];
const estEcriture = c => ECRITURES.includes(c.action) || ["score", "debut", "partie", "geste", "coup", "voter", "ranger"].includes(c.op);
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-05T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    const rep = c.action === "journal" && c.op === "mailExemple" ? { ok: true, mail: { ok: true, sujet: "[Exemple] 📜 Versus : ta semaine du sam. 5 décembre" } } : c.action === "journal" ? SRV_JOURNAL : c.action === "rangement" ? { ok: true, jauge: JAUGE, essai: c.op === "essai" ? { essai: true, n: 0, mois: [] } : undefined }
      : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false }
      : c.action === "avent" && c.op === "historique" ? { ok: true, historique: { courant: null, archives: [] } } : c.action === "avent" ? { ok: true, ouvert: true, cases: [], classements: {}, roi: [], mes: {} }
      : c.action === "demarrage" ? { ok: false, erreur: "format", message: "Action inconnue." } : donnees(o.session);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, { adminOn: !!o.adminOn });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1000);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, posts };
}
const ouvrirReglages = p => p.evaluate(() => { document.getElementById("btn-reglages").click(); });
const ouvrirRub = (p, id) => p.evaluate(i => { const d = document.getElementById("adm-" + i); if (!d) return false; d.open = true; d.scrollIntoView({ block: "start" }); return true; }, id);
const debord = p => p.evaluate(() => [...document.querySelectorAll("#regl-adm *, #simu-band *")].filter(e => { if (e.closest(".adm-onglets")) return false; /* la ligne des sous-onglets défile : normal */ const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 5));
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };

(async () => {
  // 0 · js/preparation.js à jour (fabriqué depuis le disque, sans réseau)
  try { execFileSync("node", [path.join(__dirname, "preparation.js"), "--verifier"], { stdio: "pipe" }); ok(true, "js/preparation.js est à jour (fichiers, images, copies serveur, tests des jeux du calendrier)"); }
  catch (e) { ok(false, "js/preparation.js n'est plus à jour : node outils-tests/preparation.js", String(e.stdout || e.message)); }
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, sombre });
    const th = sombre ? "sombre" : "clair";
    await ouvrirReglages(p); await p.waitForTimeout(300);
    await p.waitForFunction(() => typeof echOuvrir === "function" && document.querySelector("#ech-zone .ech-cal"), null, { timeout: 8000 }).catch(() => {});
    ok(await ouvrirRub(p, "journal"), th + " · admin : la rubrique 📜 « Ce qui s'est passé » est dans Réglages › Admin");
    await p.waitForTimeout(1800);
    const j = await p.evaluate(() => { const z = document.getElementById("jn-zone"), jn = document.getElementById("adm-journal"); return { t: z.innerText, voir: z.querySelectorAll("[data-djour], input").length,
      pan: (jn.closest(".adm-pan") || {}).id, apres: !!(document.getElementById("ech-zone").compareDocumentPosition(jn) & Node.DOCUMENT_POSITION_FOLLOWING), titre: jn.querySelector("summary").innerText, e: document.getElementById("ech-zone").innerText }; });
    ok(j.pan === "adm-echeancier" && j.apres && /Ce qui s'est passé/i.test(j.titre), th + " · 📜 « Ce qui s'est passé » tout en bas du sous-onglet 🗓️ Échéancier", { pan: j.pan, titre: j.titre });
    ok(!/Bientôt|Voir l'appli au|prochains jours/.test(j.t) && !j.voir, th + " · le passé seulement : ni 🔜 Bientôt, ni ⏩, ni date, ni alerte", j.t.slice(0, 300));
    // 📧 « M'envoyer le résumé maintenant » : une seule demande au serveur (journal, op mailExemple), message de confirmation
    const avantMail = posts.length;
    await p.evaluate(() => { const x = document.querySelector("#jn-zone [data-jn-mail]"); if (x) x.click(); }); await p.waitForTimeout(600);
    const pm = posts.slice(avantMail).filter(c => c.action === "journal" && c.op === "mailExemple"), tm = await p.evaluate(() => document.getElementById("jn-zone").innerText);
    ok(pm.length === 1 && /Résumé envoyé/.test(tm) && /Chaque lundi vers 9 h/.test(tm), th + " · 📧 « M'envoyer le résumé maintenant » demande le mail exemple au serveur et le confirme", { n: pm.length, t: (tm.match(/📧[^\n]*|✉️[^\n]*/g) || []) });
    ok(/✅ Les jeux des 30 prochains jours sont prêts/.test(j.e), th + " · le 5/12 : aucun jeu des 30 jours n'est incomplet (✅ en tête de l'échéancier)");
    ok(/V145/.test(j.t) && /12 %/.test(j.t) && /prochain : 2027-01-08/.test(j.t) && /2 soucis/.test(j.t) && /serveur V145 en ligne/.test(j.t), th + " · 🖥️ le serveur : version, remplissage, prochain rangement, mouchard, événements du journal", j.t.slice(-500));
    ok(!/€|\d\s?\d{3},\d{2}/.test(j.t), th + " · aucun montant dans le journal");
    // ⚠️ un faux jeu incomplet dans 10 jours (et un autre à 40 jours : hors alerte) : dans 🚧 Chantiers de l'échéancier
    await p.evaluate(() => { PREPA.jeux.push({ d: 20261215, type: "petit", id: "faux", ico: "❓", nom: "Le faux jeu", manque: ["image", "copie serveur", "test"] }, { d: 20270114, type: "petit", id: "loin", ico: "❓", nom: "Le jeu lointain", manque: ["image"] }); echRendre(); });
    const a = await p.evaluate(() => { const x = document.querySelector("#ech-zone .ech-chantiers"); return x ? x.textContent : ""; });
    ok(/1 jeu des 30 prochains jours pas prêt/.test(a) && /Petit jeu de décembre 2026/.test(a) && /image, copie serveur, test/.test(a) && !/lointain|faux jeu/i.test(a), th + " · ⚠️ préparation (🚧 Chantiers) : le faux jeu incomplet du 15/12 est signalé (image, copie serveur, test), sans son nom, pas celui à 40 jours", a.slice(0, 300));
    await p.evaluate(() => { PREPA.jeux.splice(-2, 2); echRendre(); });
    ok(!(await debord(p)).length, th + " · rien ne déborde à 390 px", await debord(p));
    await p.evaluate(() => { const z = document.getElementById("jn-zone"); z.scrollIntoView({ block: "start" }); });
    await p.screenshot({ path: path.join(DOSSIER, "journal-" + th + ".png"), fullPage: false });
    // 🧹 la jauge (🩺 Santé)
    await ouvrirRub(p, "sante"); await p.evaluate(() => document.getElementById("liaison-rangement").click()); await p.waitForTimeout(600);
    const g = await p.evaluate(() => { const z = document.querySelector("#liaison-res .jauge-srv"); return z ? { t: z.innerText, w: z.querySelector(".jg-barre i").style.width, b: [...z.querySelectorAll("[data-jg]")].map(x => x.dataset.jg + (x.disabled ? ":off" : "")) } : null; });
    ok(g && /12 %/.test(g.t) && /des 500 Ko/.test(g.t) && /essais des jeux/.test(g.t) && /9 Ko/.test(g.t) && /prochain : 2027-01-08/.test(g.t) && g.w === "12%" && g.b.join() === "essai,ranger:off",
      th + " · 🧹 la jauge : 12 %, familles, plus grosse valeur, prochain rangement ; « Ranger maintenant » grisé quand rien n'est à ranger", g);
    await p.evaluate(() => document.querySelector("#liaison-res .jauge-srv").scrollIntoView({ block: "start" }));
    await p.screenshot({ path: path.join(DOSSIER, "jauge-" + th + ".png"), fullPage: false });
    ok(!(await debord(p)).length, th + " · jauge : rien ne déborde", await debord(p));
    // ⏩ Voir l'appli au 22/12 : bandeau, puis AUCUNE écriture
    await ouvrirRub(p, "echeancier");
    await p.evaluate(() => { const x = document.querySelector('#ech-zone li[data-ech-d="20261222"] [data-djour="2026-12-22"]'); x.click(); });
    await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && window.DATE_SIM, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    const n0 = posts.length;
    const band = await p.evaluate(() => { const x = document.getElementById("simu-band"); const r = x.getBoundingClientRect(); return { t: x.innerText, vis: !x.hidden && r.height > 20, cls: x.className }; });
    ok(band.vis && /👁️ Aperçu au 22 décembre 2026/.test(band.t) && /rien n'est enregistré/.test(band.t) && /Revenir au réel/.test(band.t) && /apercu-date/.test(band.cls), th + " · ⏩ Voir (ligne du 22/12 de l'échéancier) : bandeau « 👁️ Aperçu au 22 décembre 2026 · rien n'est enregistré » + « Revenir au réel »", band);
    if (!sombre) await p.screenshot({ path: path.join(DOSSIER, "apercu-au-16.png"), fullPage: false });
    // on se promène et on essaie d'écrire : rien ne doit partir
    const tent = await p.evaluate(async () => { const r = []; try { allerA("trophees"); rendreTrophees(); } catch (e) { }
      for (const c of [{ action: "releve" }, { action: "carte" }, { action: "rangement", op: "ranger" }, { action: "journal" }]) { const x = await posterAdmin(c); r.push(x.erreur); } return r; });
    await p.evaluate(() => { document.documentElement.classList.remove("fige"); window.scrollTo(0, 600); });   // le 22/12, une fenêtre du jour (fermée par le test) laissait la page figée await p.waitForTimeout(1500);
    const bandBas = await p.evaluate(() => { const x = document.getElementById("simu-band").getBoundingClientRect(); return x.top >= 0 && x.bottom <= innerHeight; });
    const ecrits = posts.slice(n0).filter(estEcriture);
    ok(tent.every(e => e === "simulation") && !ecrits.length, th + " · en aperçu : relevé, carte, rangement : refusés dans l'appli, aucune écriture envoyée au serveur", { tent, ecrits });
    ok(bandBas, th + " · le bandeau reste à l'écran quand on descend dans la page");
    ok(!err.length, th + " · 0 erreur JS", err);
    await ctx.close();
  }
  // un joueur : aucune trace du journal ni de la jauge, rien demandé au serveur
  { const { ctx, p, err, posts } = await page(b, { session: { role: "perso", nom: "Clément" } });
    await ouvrirReglages(p); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ j: !!document.getElementById("jn-zone"), g: !!document.getElementById("liaison-rangement"), html: document.documentElement.innerHTML.includes("adm-journal") }));
    ok(!r.j && !r.g && !r.html, "Clément (joueur) : ni 📜 Journal ni 🧹 jauge dans la page", r);
    ok(!posts.some(c => c.action === "journal" || c.action === "rangement"), "Clément : l'appli ne demande jamais le journal ni la jauge au serveur");
    ok(!err.length, "Clément : 0 erreur JS", err);
    await ctx.close(); }
  await b.close();
  console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI");
  process.exit(ko ? 1 : 0);
})();
