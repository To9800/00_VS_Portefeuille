/* Test (17/12/2026) · 🔗 BRANCHER 2028 → 2050 (Théo, 17/12/2026 : « Oui fais tout ça », les 7 décisions).
   Dates : 1/1/2028, 1/2/2028, 15/6/2028, 1/12/2028, 1/1/2029, 1/1/2031, 1/1/2040, 31/12/2050 ; joueur ET admin ; 390 px, clair ET sombre.
   À chaque date : 0 erreur JS ; la bonne carte 2D du mois (2028, 2029, 2030, puis les 36 en boucle, chacune à son mois), dessinée en course ;
   la Bourse 2028 sans piège ni mois spécial (rien dans 📖 Règles ni dans l'affichette) ; 🎮 Jeux › Jouer jamais vide (« 📜 Souvenirs 2027 ») ;
   les règles ne promettent plus de trésor ni de grand jeu ; jamais une carte avant son mois ; les titres : plaque « Titre AAAA » (au catalogue,
   gagnée par qui tenait un titre au 31 décembre) ; « 🎆 AAAA : ce qui change » dans l'affichette du 1er janvier, UNE fois (rien au 2e lancement) ;
   aucun diaporama des règles de 2027 ; pas de « 1e » ; admin : « Date par date » jusqu'en 2050. Jamais un montant.
   + fenêtre de décembre : du 20 au 31/12 (2027 et 2049), la saison suivante s'ouvre (carte de janvier, rival) ; le 19/12, rien.
   FAUSSES données uniquement (https://script.google.com/** intercepté).
   Lancer : python3 -m http.server 18890 &  puis  PORT=18890 CAPTURES=dossier node outils-tests/t2028.js   (JOURS=2028-01-01,2031 pour une partie) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "2028"); fs.mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko++; };

/* les cartes attendues (même table que js/4-grandprix.js, recopiée ici pour que le test la vérifie) */
const CAL = { 2028: ["royaume28", "egypte28", "monstres28", "dinos28", "japon28", "foot28", "velo28", "pirates28", "rock28", "fantomes28", "poche28", "vikings28"],
  2029: ["cubes29", "jouets29", "labyrinthe29", "savane29", "olympie29", "herisson29", "lune29", "ocean29", "disco29", "cirque29", "londres29", "dragons29"],
  2030: ["graffiti30", "casse30", "epee30", "gaulois30", "animaux30", "survie30", "farwest30", "temps30", "neon30", "labo30", "jaune30", "briques30"] };
const carteAttendue = k => CAL[2028 + (Math.floor(k / 100) - 2028) % 3][k % 100 - 1];

/* ---------- fausses données : un relevé en % par pilote et par mois, de novembre 2026 au mois d'avant la date ; Clément souvent devant ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const suivant = k => k % 100 === 12 ? k + 89 : k + 1, precedent = k => k % 100 === 1 ? k - 89 : k - 1;
function donnees(session, o) {
  const ks = []; for (let k = 202611; k <= o.k1; k = suivant(k)) ks.push(k);
  const r = (n, i, k) => n === "Clément" ? 0.021 + (k % 3) / 1000 : ((k + i) % 5 - 2) / 100;
  return { ok: true, version: 200, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
    personnes: NOMS.map((n, i) => { let v = 1000; return { nom: n, rows: ks.map(k => { const x = r(n, i, k); v = Math.round(v * (1 + x) + 50); return ligne(k, v, x); }) }; }),
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, 0.006]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
const JEUX27 = { ok: true, ouvert: false, saison: 2027, fini: true, champions: [], jours: {}, mois: [],
  classement: [{ nom: "Kévin", pts: 61, victoires: 9, grand: 20, rang: 1 }, { nom: "Clément", pts: 48, victoires: 5, grand: 14, rang: 2 }, { nom: "Théo", pts: 30, victoires: 2, grand: 8, rang: 3 }, { nom: "Devlin", pts: 12, victoires: 0, grand: 3, rang: 4 }, { nom: "Nicolas", pts: 5, victoires: 0, grand: 1, rang: 5 }] };
function repondre(c, o) {
  const a = c.action || "";
  if (o.envois && ["carte", "rival", "prono"].includes(a)) { o.envois.push(c); return { ok: true, message: "ok" }; }
  if (a === "jeux") return Object.assign({ aujourdhui: o.j }, JEUX27);
  if (a === "tresors") return { ok: true, tresors: [], trouves: [], total: 0, maintenant: o.t };
  if (["awards", "voteAvent", "voteNoel"].includes(a)) return { ok: true, visible: false };
  if (a === "semaine") return { ok: true, ouvert: false, maintenant: o.t, semaines: [] };
  if (a === "mj") return { ok: true, courant: null, calendrier: [], finis: [] };
  if (["avent", "aventCase", "failles", "faillesEvt", "faillesFin", "tickets", "coffre", "photo", "enquete"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil"].includes(a)) return { ok: true };
  return donnees(o.session, o);
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.largeur || 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const t = new Date(o.quand + "+01:00"); o.t = t.getTime(); o.j = +o.quand.slice(0, 10).replace(/-/g, ""); o.k1 = precedent(Math.floor(o.j / 100));
  o.session = o.admin ? { role: "admin" } : { role: "perso", nom: "Clément" };
  await p.clock.setFixedTime(t);
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } r.fulfill({ contentType: "application/json", body: JSON.stringify(repondre(c, o)) }); });
  if (o.bloquer) { o.demandes = []; p.on("request", r => { if (/\/js\/cartes-20\d\d\.js/.test(r.url())) o.demandes.push(r.url()); }); await p.route(o.bloquer, r => r.abort("internetdisconnected")); }   // R1 : hors connexion
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "confettis:x", "nvBulle:{}"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    // un joueur qui a tout vu de 2026 et 2027 (rien de 2028 et après n'est marqué « vu », sauf les courses déjà regardées)
    for (let y = 2026; y <= 2050; y++) { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, String(y * 100 + 12)); localStorage.setItem("versus.baVu." + y, "999999"); localStorage.setItem("versus.tonAnneeVu." + y, "1"); }
    for (let m = 202612; m <= 202712; m = m % 100 === 12 ? m + 89 : m + 1) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.titresVu", f.titresVu);
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: !!o.admin, titresVu: o.titresVu || "" });
  await p.goto(URL + "#classement");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 25000 });
  return { ctx, p, err };
}
const VOILES = ".tuto, .revel, .regles, .nvs, .ba, .aw-ov, .va-ov, .vn-ov, .nv-bulle, .ann-ov, [class*='-ov']";
/** attend l'affichette du mois (jusqu'à ms) ; les autres fenêtres de la file sont fermées et notées */
async function attendreAffichette(p, ms) {
  const autres = [];
  for (let i = 0; i < (ms || 12000) / 400; i++) {
    const r = await p.evaluate(v => { const a = document.querySelector(".pg-aff"); if (a) return { aff: { txt: a.innerText.replace(/\s+/g, " "), cqc: !!a.querySelector(".cqc"), cqcLi: a.querySelectorAll(".cqc li").length, carte: a.classList.contains("pg-carte") } };
      const x = [...document.querySelectorAll(v)].find(z => z.getClientRects().length && getComputedStyle(z).position === "fixed"); if (x) { const n = String(x.className).slice(0, 40), t = x.innerText.replace(/\s+/g, " ").slice(0, 80); x.remove(); document.documentElement.classList.remove("fige"); return { autre: n + " : " + t }; } return null; }, VOILES);
    if (r && r.aff) return { aff: r.aff, autres };
    if (r && r.autre) autres.push(r.autre);
    await p.waitForTimeout(400);
  }
  return { aff: null, autres };
}
const fermerTout = p => p.evaluate(v => { document.querySelectorAll(v).forEach(x => { if (getComputedStyle(x).position === "fixed") x.remove(); }); document.documentElement.classList.remove("fige"); }, VOILES);
const capt = async (p, nom, tout) => { try { await p.screenshot({ path: path.join(DOSSIER, nom + ".png"), fullPage: !!tout }); } catch (e) { } };
const SANS_ARGENT = t => !/€|\bEUR\b/.test(t);

const DATES = ["2028-01-01T10:00:00", "2028-02-01T10:00:00", "2028-06-15T10:00:00", "2028-12-01T10:00:00", "2029-01-01T10:00:00", "2031-01-01T10:00:00", "2040-01-01T10:00:00", "2050-12-31T10:00:00"];
const VOULU = process.env.JOURS ? process.env.JOURS.split(",") : null;

(async () => {
  const b = await chromium.launch();
  for (const quand of DATES) { if (VOULU && !VOULU.some(v => quand.startsWith(v))) continue;
    const j = +quand.slice(0, 10).replace(/-/g, ""), k = Math.floor(j / 100), y = Math.floor(k / 100), d = quand.slice(0, 10), janv = k % 100 === 1 && j % 100 === 1;
    for (const role of ["joueur", "admin"]) for (const sombre of [false, true]) {
      const tag = " · " + d + " · " + role + (sombre ? " · sombre" : " · clair"), nomC = d + "-" + role + "-" + (sombre ? "sombre" : "clair");
      const { ctx, p, err } = await page(b, { quand, admin: role === "admin", sombre });
      /* 1 · l'affichette du 1er (et le 15/6, 31/12 : celle du mois, pas encore vue sur cet appareil neuf) */
      const A = await attendreAffichette(p, 14000);
      ok(A.aff && A.aff.carte && !/Piège ·|Piège du mois|Mois spécial|Règle spéciale/i.test(A.aff.txt) && SANS_ARGENT(A.aff.txt), "l'affichette montre la carte du mois, sans piège ni mois spécial" + tag, A);
      ok(A.aff && (janv ? A.aff.cqc && A.aff.cqcLi >= 1 && A.aff.cqcLi <= 3 && new RegExp("🎆 " + y + " : ce qui change", "i").test(A.aff.txt) : !A.aff.cqc), janv ? "1er janvier : « 🎆 " + y + " : ce qui change » (3 lignes au plus) dans l'affichette" + tag : "pas de « ce qui change » hors du 1er janvier" + tag, A.aff);
      ok(!A.autres.some(x => /nvs/.test(x)), "aucun diaporama des règles de 2027" + tag, A.autres);
      if (!sombre) await capt(p, nomC + "-1-affichette");
      await fermerTout(p);
      /* 2 · la carte du mois, en course ; le calendrier ne dévoile rien d'avance */
      await p.evaluate(() => { jxChoisir("bourse"); ETAT.podium = "gp"; allerA("trophees"); rendreTrophees(); });
      await p.waitForFunction(() => { const s = document.querySelector("#gp-piste"); return !!s && !document.querySelector(".gp-nopiste"); }, null, { timeout: 15000 }).catch(() => null);
      await p.waitForTimeout(1200);
      const C = await p.evaluate(kk => { const ci = circuitDe(kk), g = GPS[ci] || {}, v = document.querySelector("#v-trophees"), t = v ? v.innerText : "";
        const futurs = []; for (let m = kk + 1; m <= Math.floor(kk / 100) * 100 + 12; m++) { const c = GPS[carteDuMoisK(m)]; if (c && c.gp) futurs.push(c.gp); }
        return { ci, gp: g.gp, trace: !!(window.Piste && Piste.TRACES[ci]), dessin: !!document.querySelector("#gp-piste svg, #gp-piste canvas"), attente: !!document.querySelector(".gp-nopiste"),
          dansPage: t.toLowerCase().includes((g.gp || "§").toLowerCase()), fuite: futurs.filter(n => t.toLowerCase().includes(n.toLowerCase())), un1e: /(^|\s)1e(\s|$)/m.test(t), verrou: (t.match(/À découvrir/g) || []).length, acc: accessoireDuMois(), accDessin: !!ACCESSOIRES_TETE[accessoireDuMois()],
          piege: !!piegeMois(Math.floor(kk / 100), kk), special: !!moisSpecial(Math.floor(kk / 100), kk) }; }, k);
      ok(C.ci === carteAttendue(k) && C.trace && C.dessin && !C.attente && C.dansPage, "la carte du mois : " + carteAttendue(k) + " (« " + C.gp + " »), dessinée en course" + tag, C);
      ok(!C.piege && !C.special, "Bourse " + y + " : aucun piège ni mois spécial ce mois-ci" + tag, C);
      ok(!C.fuite.length, "jamais une carte avant son mois (rien des mois suivants sur la page Course)" + tag, C);
      ok(!C.un1e, "pas de « 1e » (1er / 1re)" + tag);
      ok(C.acc === carteAttendue(k) && C.accDessin, "🎭 l'accessoire du mois = celui de la carte, dessiné" + tag, C);
      if (!sombre || role === "joueur") await capt(p, nomC + "-2-course", true);
      /* 3 · 📖 Règles : ni pièges, ni mois spéciaux, ni trésor, ni grand jeu promis */
      const R = await p.evaluate(() => { ouvrirRegles(); const o = document.querySelector(".regles"), t = o ? o.innerText : "";
        const r = { pieges: !!document.querySelector("#rg-pieges, [data-rgt='pieges']"), speciaux: !!document.querySelector("#rg-speciaux, [data-rgt='speciaux']"),
          tresor: !!document.querySelector("#rg-tresor") || /Chasse au trésor/.test(t), mj: !!document.querySelector("#rg-mj") || /Grand jeu du mois/.test(t), piegeTxt: /Piège ·|Pièges/i.test(t), argent: /€|\bEUR\b/.test(t) };
        return r; });
      ok(!R.pieges && !R.speciaux && !R.piegeTxt && !R.tresor && !R.mj && !R.argent, "📖 Règles : ni pièges, ni mois spéciaux, ni trésor, ni grand jeu promis" + tag, R);
      if (!sombre && role === "joueur") await capt(p, nomC + "-3-regles");
      await fermerTout(p);
      /* 4 · 🎮 Jeux › Jouer : jamais vide */
      await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); }); await p.waitForTimeout(900);
      const J = await p.evaluate(() => { const z = document.querySelector("#v-trophees .jxf-zone"); return { t: z ? z.innerText.replace(/\s+/g, " ").trim() : "", sv: !!document.querySelector("#v-trophees .sv27"), vide: !z || !z.innerText.trim() }; });
      ok(!J.vide && J.sv && /Souvenirs 2027/i.test(J.t) && /Bourse 2027/i.test(J.t) && /Jeux 2027/i.test(J.t) && SANS_ARGENT(J.t), "🎮 Jeux › Jouer : « 📜 Souvenirs 2027 » (podiums Bourse et jeux 2027)" + tag, J.t.slice(0, 200));
      if (!sombre || role === "joueur") await capt(p, nomC + "-4-jeux");
      /* 5 · ⚔️ les titres : « Titre AAAA » */
      const T = await p.evaluate(yy => { const o = { cat: [], gagnees: [], info: "" };
        for (let a = 2028; a <= yy; a++) if (ITEMS.plaque["titre" + a]) o.cat.push(ITEMS.plaque["titre" + a]);
        o.gagnees = [...debloques("Clément")].filter(x => /^plaque\.titre20\d\d$/.test(x)); o.attendu = []; for (let a = 2028; a < yy; a++) { const G = titresGardesAn(a); if (Object.keys(G).some(t => detientTitre(G[t], "Clément"))) o.attendu.push("plaque.titre" + a); }
        const tmp = document.createElement("div"); tmp.innerHTML = htmlTitres(false, yy); o.info = tmp.innerText; o.plaque = plaqueEmail("titre2028") ? "émail" : "métal"; return o; }, y);
      ok(T.cat.length === y - 2027 && T.cat[0] === "Titre 2028" && T.cat[T.cat.length - 1] === "Titre " + y, "⚔️ catalogue : « Titre 2028 » … « Titre " + y + " »" + tag, T.cat);
      ok(JSON.stringify(T.gagnees.sort()) === JSON.stringify(T.attendu.sort()) && (y === 2028 || T.attendu.length >= 1), "⚔️ « Titre AAAA » gagnée par qui tenait un titre au 31 décembre (" + (T.attendu.join(", ") || "aucune avant 2029") + ")" + tag, T);
      ok(new RegExp("Titre " + y, "i").test(T.info) && !/Drapeau 2027 », « Flamme/.test(T.info), "⚔️ l'explication des titres promet « Titre " + y + " »" + tag, T.info.slice(0, 300));
      /* 6 · admin : « Date par date » jusqu'en 2050 */
      if (role === "admin" && !sombre) { const D2 = await p.evaluate(() => { sesSet("versus.admMois", "205012"); const h = htmlDateParDate(), t = document.createElement("div"); t.innerHTML = h;
          const r = { an: (t.querySelector(".adm-an b") || {}).textContent, mois: t.querySelectorAll('[data-dmois^="2050"]').length, apres: !!t.querySelector('[data-dmois="205101"]'), valide: [admMoisValide(202612), admMoisValide(205012), admMoisValide(205101), admMoisValide(202611)] };
          sesSet("versus.admMois", "202807"); const t2 = document.createElement("div"); t2.innerHTML = htmlDateParDate(); r.an2 = (t2.querySelector(".adm-an b") || {}).textContent; r.mois2 = t2.querySelectorAll('.adm-chips:not(.adm-an):not(.adm-jours) [data-dmois]').length; return r; });
        ok(D2.an === "2050" && D2.mois === 12 && !D2.apres && D2.valide.join() === "true,true,false,false" && D2.an2 === "2028" && D2.mois2 === 12, "🛠️ Date par date : de décembre 2026 à décembre 2050, une année à la fois (◀ année ▶, 12 mois)" + tag, D2); }
      /* 7 · 2e lancement : rien ne revient (l'affichette et « ce qui change » une seule fois) */
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 25000 }); await p.waitForTimeout(5000);
      const R2 = await p.evaluate(() => ({ aff: !!document.querySelector(".pg-aff"), cqc: !!document.querySelector(".cqc") }));
      ok(!R2.aff && !R2.cqc, "2e lancement : ni affichette ni « ce qui change » (vu une fois)" + tag, R2);
      ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
      await ctx.close();
    }
  }
  /* 8 · 🔗 fenêtre de décembre (relecture sécurité du 17/12/2026) : du 20 au 31 décembre, la saison suivante s'ouvre (Stand : cartes de janvier,
     pronostic, rival) ; le 19, rien. Le 22/12/2027 et le 22/12/2049 : poser une carte de janvier et choisir le rival de la saison suivante. */
  for (const quand of ["2027-12-19T10:00:00", "2027-12-22T10:00:00", "2049-12-22T10:00:00"]) { if (VOULU && !VOULU.some(v => quand.startsWith(v))) continue;
    const d = quand.slice(0, 10), y = +d.slice(0, 4), yN = y + 1, ouvert = +d.slice(8) >= 20, tag = " · " + d + " · joueur · clair", o = { quand, envois: [] };
    const { ctx, p, err } = await page(b, o), clic = async sel => { await fermerTout(p); await p.click(sel, { timeout: 8000 }); };   // les fenêtres qui s'ouvrent seules (Awards…) sont fermées avant chaque toucher
    await attendreAffichette(p, 6000); await fermerTout(p);
    await p.evaluate(() => { jxChoisir("bourse"); ETAT.podium = "stand"; allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(800);
    const A = await p.evaluate(yN => ({ ys: anneesPodium(), cour: saisonCourante(), lien: !!document.querySelector('#v-trophees [data-saison="' + yN + '"]'), puce: [...document.querySelectorAll("#v-trophees .chip-s")].map(x => x.textContent) }), yN);
    if (!ouvert) {
      ok(!A.ys.includes(yN) && A.cour === y && !A.lien, "le 19 décembre : la saison " + yN + " n'est pas encore visible pour un joueur" + tag, A);
    } else {
      ok(A.ys.includes(yN) && A.cour === y && A.lien && A.puce.some(t => /Saison/.test(t)), "dès le 20 décembre : « Saison " + (yN - 2026) + " › » ouvre la saison " + yN + " (la saison " + y + " reste affichée d'abord)" + tag, A);
      await clic('#v-trophees [data-saison="' + yN + '"]'); await p.waitForTimeout(800);
      const S = await p.evaluate(() => { const v = document.querySelector("#v-trophees"), t = v ? v.innerText : "";
        return { cour: saisonCourante(), k: kCartes(saisonCourante()), stand: standSeul(saisonCourante()), course: !!v.querySelector('[data-pod="gp"]'), cartes: v.querySelectorAll("[data-carte]").length,
          prono: !!v.querySelector("[data-pv], #prono-retourner, .pr-carte"), rival: v.querySelectorAll("[data-rs]").length, banniere: (v.querySelector(".chauffe-b") || {}).innerText || "", argent: /€|\bEUR\b/.test(t), un1e: /(^|\s)1e(\s|$)/m.test(t) }; });
      ok(S.cour === yN && S.k === yN * 100 + 1 && S.stand && !S.course && S.cartes > 0 && S.prono && S.rival === 4 && new RegExp("Saison " + (yN - 2026)).test(S.banniere) && !S.argent && !S.un1e,
        "saison " + yN + " : son Stand (cartes de janvier, pronostic, rival), sans Course avant le 1er janvier" + tag, S);
      await capt(p, d + "-fenetre-decembre", true);
      /* poser une carte de janvier (une carte simple, sans rival à viser) */
      const cId = await p.evaluate(() => { const l = [...document.querySelectorAll("#v-trophees [data-carte]:not([disabled])")].map(x => x.dataset.carte); return l.find(c => !(carteDef(c) || {}).bonus && !(carteDef(c) || {}).cible) || l[0]; });
      await clic('#v-trophees [data-carte="' + cId + '"]'); await p.waitForTimeout(400);
      const r1 = await p.$("#v-trophees [data-rival]"); if (r1) { await fermerTout(p); await r1.click(); await p.waitForTimeout(300); }
      await clic("#v-trophees #c-poser"); await p.waitForTimeout(900);
      await clic("#v-trophees [data-rs]"); await p.waitForTimeout(400); await clic("#v-trophees #rival-ok"); await p.waitForTimeout(900);
      const carte = o.envois.find(e => e.action === "carte"), rival = o.envois.find(e => e.action === "rival");
      ok(carte && carte.mois === yN * 100 + 1 && carte.carte === cId, "carte de janvier " + yN + " posée (envoyée au serveur pour le mois " + (yN * 100 + 1) + ")" + tag, o.envois);
      ok(rival && rival.saison === yN && rival.rival, "rival " + yN + " choisi (envoyé au serveur pour la saison " + yN + ")" + tag, o.envois);
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 25000 }); await p.waitForTimeout(1500);
      const V = await p.evaluate(() => { jxChoisir("bourse"); allerA("trophees"); rendreTrophees(); return { cour: saisonCourante(), course: !!document.querySelector('#v-trophees [data-pod="gp"]') }; });
      ok(V.cour === y && V.course, "nouvelle visite : la saison " + y + " est de nouveau affichée d'abord, avec sa Course" + tag, V);
    }
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
    await ctx.close();
  }
  /* 9 · 🛡️ relecture du 17/12/2026 : R1 (carte qui ne se charge pas), O1 (passage à l'an neuf appli ouverte), A1, J3, J4, J5, J8, J9, J10 */
  const vers = async (p, pod) => { await fermerTout(p); await p.evaluate(x => { jxChoisir("bourse"); ETAT.podium = x; allerA("trophees"); rendreTrophees(); }, pod); await p.waitForTimeout(900); };
  if (!VOULU || VOULU.some(v => "2028-01-15".startsWith(v))) {   // R1
    const o = { quand: "2028-01-15T10:00:00", bloquer: "**/js/cartes-2028.js*" }, { ctx, p, err } = await page(b, o), tag = " · 2028-01-15 · hors connexion";
    await attendreAffichette(p, 4000); await vers(p, "gp"); o.demandes.length = 0;
    const scripts0 = await p.evaluate(() => document.querySelectorAll('script[src*="cartes-20"]').length);
    await p.waitForTimeout(5000);
    const R = await p.evaluate(() => ({ msg: (document.querySelector(".gp-nopiste") || {}).textContent || "", scripts: document.querySelectorAll('script[src*="js/cartes-20"]').length }));
    ok(o.demandes.length <= 2 && R.scripts === 0 && /retour du réseau/.test(R.msg), "R1 : la carte ne se charge pas → au plus 2 demandes en 5 s (" + o.demandes.length + "), aucune balise ratée laissée, message calme" + tag, { R, n: o.demandes.length, scripts0 });
    await capt(p, "2028-01-15-hors-connexion");
    await p.unroute(o.bloquer); await p.evaluate(() => window.dispatchEvent(new Event("online")));
    await p.waitForFunction(() => !!(window.Piste && Piste.TRACES.royaume28) && !document.querySelector(".gp-nopiste"), null, { timeout: 15000 }).catch(() => null);
    const R2 = await p.evaluate(() => ({ trace: !!(window.Piste && Piste.TRACES.royaume28), attente: !!document.querySelector(".gp-nopiste"), dessin: !!document.querySelector("#gp-piste svg, #gp-piste canvas") }));
    ok(R2.trace && !R2.attente && R2.dessin, "R1 : au retour du réseau, la carte arrive toute seule" + tag, R2);
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3)); await ctx.close();
  }
  if (!VOULU || VOULU.some(v => "2028-12-31".startsWith(v))) {   // O1
    const o = { quand: "2028-12-31T23:59:00" }, { ctx, p, err } = await page(b, o), tag = " · 31/12/2028 23 h 59 → 1/1/2029, sans recharger";
    await attendreAffichette(p, 4000); await vers(p, "gp");
    const A = await p.evaluate(() => ({ t29: !!ITEMS.plaque.titre2029, ci: circuitDe(202812), trace: !!Piste.TRACES.vikings28 }));
    await p.clock.setFixedTime(new Date("2029-01-01T00:00:30+01:00"));
    await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await vers(p, "gp");
    await p.waitForFunction(() => !!(window.Piste && Piste.TRACES.cubes29) && !document.querySelector(".gp-nopiste"), null, { timeout: 15000 }).catch(() => null);
    const B = await p.evaluate(() => ({ t29: ITEMS.plaque.titre2029, ci: circuitDe(202901), trace: !!Piste.TRACES.cubes29, attente: (document.querySelector(".gp-nopiste") || {}).textContent || "" }));
    ok(!A.t29 && A.trace && B.t29 === "Titre 2029" && B.ci === "cubes29" && B.trace && !B.attente, "O1 : à minuit, la carte de janvier 2029 arrive et « Titre 2029 » rejoint le catalogue" + tag, { A, B });
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3)); await ctx.close();
  }
  if (!VOULU || VOULU.some(v => "2027-12-22".startsWith(v))) {   // A1, J8
    const o = { quand: "2027-12-22T10:00:00" }, { ctx, p, err } = await page(b, o), tag = " · 22/12/2027 · saison 2028";
    await attendreAffichette(p, 4000); await vers(p, "stand"); await fermerTout(p); await p.click('#v-trophees [data-saison="2028"]', { timeout: 8000 }); await p.waitForTimeout(800);
    const S = await p.evaluate(() => ({ cour: saisonCourante(), aw: !!document.querySelector("#v-trophees .aw-carte"), cartes: document.querySelectorAll("#v-trophees [data-carte]").length }));
    ok(S.cour === 2028 && !S.aw && S.cartes > 0, "J8 : le Stand de la saison 2028 s'ouvre sur les cartes de janvier (pas de bloc Awards 2027 au-dessus)" + tag, S);
    for (const sombre of [false, true]) { await p.emulateMedia({ colorScheme: sombre ? "dark" : "light" }); await capt(p, "J8-2027-12-22-stand-2028-" + (sombre ? "sombre" : "clair")); }
    const R = await p.evaluate(() => { ouvrirRegles(); const t = (document.querySelector(".regles") || {}).innerText || ""; const r = { finale: /Finale/.test(t), pieges: /[Pp]ièges?/.test(t) }; return r; });
    ok(R.finale && R.pieges, "A1 : 📖 Règles, saison 2028 choisie le 22/12/2027 : la Finale et les pièges (décembre 2027 en cours) restent expliqués" + tag, R);
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3)); await ctx.close();
  }
  if (!VOULU || VOULU.some(v => "2028-01-01".startsWith(v) || "2031".startsWith(v))) {   // J3, J4, J5, J9, J10
    for (const sombre of [false, true]) {
      const o = { quand: "2031-03-03T10:00:00", sombre, largeur: 360 }, { ctx, p, err } = await page(b, o), tag = " · 3/3/2031 · 360 px · " + (sombre ? "sombre" : "clair");
      await attendreAffichette(p, 4000); await vers(p, "gp");
      const J = await p.evaluate(() => { const s = document.querySelector("#v-trophees .s-ys"); return { c: !!(s && s.classList.contains("s-ys-c")), deborde: s ? s.scrollWidth > s.clientWidth + 1 : true, page: document.documentElement.scrollWidth, opts: s ? s.querySelectorAll("option").length : 0, prev: !!(s && s.querySelector('[data-saison="2030"]')) }; });
      ok(J.c && !J.deborde && J.page <= 360 && J.opts === 5 && J.prev, "J3 : 5 saisons → « ◀ Saison 5 ▶ », rien ne défile de côté à 360 px" + tag, J);
      await p.evaluate(() => { const s = document.querySelector("#v-trophees .s-ysel"); s.value = "2027"; s.dispatchEvent(new Event("change")); }); await p.waitForTimeout(700);
      const J2 = await p.evaluate(() => ({ cour: saisonCourante(), on: (document.querySelector("#v-trophees .s-ysel") || {}).value }));
      ok(J2.cour === 2027 && J2.on === "2027", "J3 : choisir « Saison 1 » dans le sélecteur ouvre 2027" + tag, J2);
      await p.evaluate(() => { document.querySelector(".saison").scrollIntoView(); }); await capt(p, "J3-2031-03-03-saisons-360-" + (sombre ? "sombre" : "clair"));
      const R = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = rgLignesMois(["cartes", "mois"]).join(""); const t = d.innerText || d.textContent; return { elision: /de (avril|août|octobre)\b/.test(t), carteDe: (t.match(/cartes? d['’]avril/g) || []).length }; });
      ok(!R.elision && R.carteDe >= 1, "J10 : « d'avril » (jamais « de avril »)" + tag, R);
      await fermerTout(p);
      await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("objets"); JX_OBJ.sous = "coupe"; rendreTrophees(); }); await p.waitForTimeout(900);
      const C = await p.evaluate(() => (document.querySelector("#v-trophees .jx-coupe") || {}).innerText || "");
      ok(/Saison 2027 terminée : tes éclats restent à toi/.test(C) && !/Chaque mois, trouve/.test(C), "J4 : Coupe brisée, « Saison 2027 terminée : tes éclats restent à toi »" + tag, C.slice(0, 200));
      await capt(p, "J4-2031-03-03-coupe-" + (sombre ? "sombre" : "clair"));
      ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3)); await ctx.close();
    }
    for (const sombre of [false, true]) {
      const o = { quand: "2028-01-01T10:00:00", sombre }, { ctx, p, err } = await page(b, o), tag = " · 1/1/2028 · " + (sombre ? "sombre" : "clair");
      const A = await attendreAffichette(p, 14000);
      ok(A.aff && /12 nouveaux univers, un par mois/.test(A.aff.txt) && /L'univers du mois/i.test(A.aff.txt) && !/nouvelles cartes|carte du mois/i.test(A.aff.txt), "J5 : l'affichette parle d'« univers » (la « carte » reste celle du Stand)" + tag, A.aff && A.aff.txt);
      await capt(p, "J5-2028-01-01-affichette-" + (sombre ? "sombre" : "clair")); await fermerTout(p);
      await vers(p, "gp");
      const K = await p.evaluate(() => ({ rk: [...document.querySelectorAll("#v-trophees .cs-l .rk")].map(x => x.textContent), cal: ((document.querySelector("#gp-calend summary") || {}).textContent || "") }));
      ok(K.rk.length === 5 && K.rk.every(x => x === "=") && /12 univers, un par mois/.test(K.cal), "J9 : tous à 0 pt, même rang « = » pour tous ; J6 : « 12 univers, un par mois »" + tag, K);
      await p.evaluate(() => document.querySelector("#v-trophees .cs-bloc-cl").scrollIntoView()); await capt(p, "J9-2028-01-01-classement-" + (sombre ? "sombre" : "clair"));
      ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3)); await ctx.close();
    }
  }
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})();
