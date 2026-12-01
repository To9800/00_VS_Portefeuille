/* Test · VERSION ORDINATEUR (Théo, 27/11 : « une vraie interface d'ordi », la même appli). Contrôles OUI/NON.
   Grand écran + souris (1440×900) : classe « ordi », menu latéral visible, plus de barre en bas, chaque onglet s'ouvre (clic et touches 1-4),
   pages en deux colonnes sans cartes qui se chevauchent, rien ne déborde, Échap ferme une fenêtre, N ouvre la saisie, clair et sombre, 0 erreur JS.
   Téléphone (390 px) et tablette tactile (1366 px, doigt) : rien ne change (barre du bas, pas de menu latéral, les touches ne font rien).
   Fausses données uniquement (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tordi.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ordi");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };

/* ---------- fausses données (tout est inventé) ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const MOISK = []; for (let a = 2025; a <= 2026; a++) for (let m = 1; m <= 12; m++) { const k = a * 100 + m; if (k >= 202509 && k <= 202611) MOISK.push(k); }
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const iso = t => new Date(t).toISOString().slice(0, 10), num = d => +d.replace(/-/g, "");
const ouvres = (de, a) => { const l = []; for (let t = Date.parse(de + "T00:00:00Z"); iso(t) <= a; t += 864e5) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) l.push(iso(t)); } return l; };
const MK = ouvres("2025-06-02", "2026-11-27"), H = ouvres("2025-10-01", "2026-11-27");
const serie = (b, a, w) => MK.map((d, i) => Math.round(b * (1 + a * i + 0.03 * Math.sin(i / w)) * 100) / 100);
const versus = session => ({ ok: true, version: 91, genere: "2026-11-28T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: MOISK.map((k, j) => ligne(k, 1000 + j * 30 + i * 7, Math.round((Math.sin(j * 1.3 + i * 2.1) * 0.03 + 0.006 + i / 900) * 10000) / 10000)) })),
  marche: { indices: ["S&P 500"], mois: MOISK.map((k, j) => [k, Math.round(Math.sin(j) * 0.02 * 10000) / 10000]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: { jour: [{ nom: "S&P 500", pct: 0.002, heure: "27/11 17:35" }, { nom: "Nasdaq-100", pct: 0.003, heure: "27/11 17:35" }, { nom: "Or non couvert", pct: -0.004, heure: "27/11 17:35" }],
    series: [{ nom: "S&P 500", v: [1, 1] }, { nom: "Nasdaq-100", v: [1, 1] }, { nom: "Or non couvert", v: [1, 1] }], semaines: ["2026-11-13", "2026-11-20"],
    quot: { d: MK.map(num), s: [{ nom: "S&P 500", v: serie(500, 0.0004, 17) }, { nom: "Nasdaq-100", v: serie(400, 0.0006, 11) }, { nom: "Or non couvert", v: serie(200, 0.0003, 23) }] } },
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const L = (code, nom, valeur, pvPct, pct) => ({ code, nom, valeur, cours: 10 + valeur / 1000, qte: Math.round(valeur / 10), pru: 9, pv: valeur * pvPct / (1 + pvPct), pvPct, pct, jour: valeur * pct, poids: 0.2 });
const ip = H.map((d, i) => Math.round((100 + i * 0.06 + 3 * Math.sin(i / 13)) * 100) / 100);
const moi = { ok: true, version: 14, genere: "2026-11-27T19:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 48250, apports: 41000, gain: 7250, epargne: 12000, jour: 96, jourPct: 0.002, latente: 6100, latentePct: 0.148 },
  indices: [], enveloppes: [{ nom: "PEA Test", type: "env", valeur: 21500 }, { nom: "AV Test", type: "env", valeur: 9750 }, { nom: "CTO Test", type: "env", valeur: 5000 }, { nom: "Livret A", type: "env", valeur: 12000 }, { nom: "Total", type: "total", valeur: 48250 }],
  fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  groupes: [{ env: "PEA Test", total: { valeur: 21500, jour: 43, pct: 0.002, pv: 3100, pvPct: 0.168 }, lignes: [L("DCAM", "Monde", 12500, 0.18, 0.003), L("PAEEM", "Émergents", 4000, 0.06, -0.004), L("LQQ", "Nasdaq ×2", 5000, 0.31, 0.006)] },
    { env: "AV Test", total: { valeur: 9750, jour: 10, pct: 0.001, pv: 900, pvPct: 0.1 }, lignes: [L("UC1", "UC Monde", 7750, 0.12, 0.002), L("FE", "Fonds euros", 2000, 0.02, 0)] },
    { env: "CTO Test", total: { valeur: 5000, jour: 15, pct: 0.003, pv: 600, pvPct: 0.136 }, lignes: [L("QQQ3", "Nasdaq ×3", 5000, 0.136, 0.003)] }],
  perfLignes: {}, historique: { cols: ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr"], rows: H.map((d, i) => [num(d), 30000 + i * 60, 28000 + i * 40, ip[i], null, null, ip[i], ip[i], ip[i], null]) },
  cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], signal: null,
  ref: { enveloppes: [{ nom: "PEA Test", type: "PEA" }], actifs: [{ code: "DCAM", nom: "Monde" }], journal: [], detenu: [{ env: "PEA Test", code: "DCAM", qte: 100 }], cours: {}, raccourcis: [],
    types: [{ nom: "Achat", tresorerie: -1, quantite: 1, flux: 0 }, { nom: "Vente", tresorerie: 1, quantite: -1, flux: 0 }, { nom: "Apport", tresorerie: 1, quantite: 0, flux: 1 }] } };

async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce", hasTouch: !!o.doigt, isMobile: !!o.doigt });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|Service Worker/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-11-28T10:00:00"));
  await p.route("https://script.google.com/**", r => { if (/FAUXMOI/.test(r.request().url())) return r.fulfill({ contentType: "application/json", body: JSON.stringify(moi) });
    const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(["tresors", "avent", "aventCase", "tickets", "ecurie"].includes(c.action) ? { ok: true, tresors: [], trouves: [], total: 0 } : versus({ role: "perso", nom: "Théo" })) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3d", "leger");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .nvs, .bulle-portrait").forEach(x => x.remove()));
  return { ctx, p, err };
}
/** état de la page : menu, barre, débordement, cartes qui se chevauchent dans les pages en deux colonnes */
const etat = () => {
  const t = document.querySelector(".tabbar").getBoundingClientRect(), vue = document.querySelector(".view:not([hidden])");
  const grilles = [vue].concat([...vue.querySelectorAll(".s-corps")]).filter(c => getComputedStyle(c).gridAutoRows === "2px");
  const chev = [];
  grilles.forEach(c => { const r = [...c.children].filter(e => getComputedStyle(e).display !== "none").map(e => ({ e, r: e.getBoundingClientRect() })).filter(x => x.r.height > 1 && x.r.width > 1);
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i].r, b = r[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) chev.push((r[i].e.className || r[i].e.tagName) + " × " + (r[j].e.className || r[j].e.tagName)); } });
  const colonnes = new Set(grilles.flatMap(c => [...c.children].filter(e => e.getBoundingClientRect().height > 1).map(e => Math.round(e.getBoundingClientRect().left)))).size;
  return { ordi: document.documentElement.classList.contains("ordi"), vue: vue.dataset.vue, titre: (document.querySelector(".ordi-titre") || {}).textContent || "",
    menuG: t.left === 0 && t.top === 0 && Math.round(t.height) === innerHeight && t.width < 300, barreBas: t.width >= innerWidth - 1 && t.bottom >= innerHeight - 1 && t.top > innerHeight - 140,
    marque: !!document.querySelector(".ordi-marque") && getComputedStyle(document.querySelector(".ordi-marque")).display !== "none",
    deborde: document.documentElement.scrollWidth > innerWidth + 1, grilles: grilles.length, colonnes, chev };
};
const fenetre = () => { if ([...document.querySelectorAll(".voile")].some(v => !v.hidden && getComputedStyle(v).display !== "none")) return true;
  const g = document.querySelector(".tabbar").getBoundingClientRect().right, el = document.elementFromPoint(g + (innerWidth - g) / 2, innerHeight / 2); return !!el && !el.closest(".app, .tabbar, .toast"); };

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  /* 1 · ordinateur, souris, 1440×900, clair puis sombre */
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await ouvrir(b, { w: 1440, h: 900, sombre });
    const e0 = await p.evaluate(etat);
    ok(e0.ordi && e0.menuG && !e0.barreBas && e0.marque, "1440 px souris : version ordinateur, menu latéral à gauche (logo compris), plus de barre en bas" + tag, e0);
    const vues = [["1", "classement", "Classement"], ["2", "mois", "Mois"], ["3", "moi", "Moi"], ["4", "trophees", "Podium"]];
    for (const [k, v, titre] of vues) {
      await p.mouse.click(700, 5);   // le clavier part de la page (pas d'un champ)
      await p.keyboard.press(k); await p.waitForTimeout(v === "moi" || v === "trophees" ? 2500 : 1300);
      await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .nvs, .bulle-portrait").forEach(x => x.remove()));
      const e = await p.evaluate(etat);
      ok(e.vue === v && e.titre === titre && e.menuG && !e.barreBas, "touche " + k + " : l'onglet " + titre + " s'ouvre, son nom en titre, menu à gauche" + tag, e);
      ok(!e.deborde, titre + " : rien ne déborde à droite" + tag, e);
      if (e.grilles) ok(!e.chev.length && e.colonnes >= 2, titre + " : deux colonnes, aucune carte n'en recouvre une autre" + tag, e);
      await p.screenshot({ path: DOSSIER + "/1440-" + v + suf + ".png" });
    }
    // le même chemin à la souris, par le menu
    for (const [, v, titre] of vues.slice().reverse()) { await p.click('.tabbar .onglet[data-vue="' + v + '"]'); await p.waitForTimeout(700); const e = await p.evaluate(etat); ok(e.vue === v && e.titre === titre, "clic sur « " + titre + " » dans le menu latéral" + tag, e); }
    // Moi › Aujourd'hui : le résumé et la courbe des marchés côte à côte
    await p.evaluate(() => { allerA("moi"); const t = document.querySelector('[data-m-ong="jour"]'); if (t) t.click(); }); await p.waitForTimeout(1200);
    const cote = await p.evaluate(() => { const h = document.querySelector("#v-moi .m-hero"), m = document.querySelector("#v-moi .m-mk"); if (!h || !m) return null; const a = h.getBoundingClientRect(), c = m.getBoundingClientRect(); return { gauche: Math.round(a.left), droite: Math.round(c.left), haut: Math.round(c.top - a.top) }; });
    ok(cote && cote.droite > cote.gauche + 300 && Math.abs(cote.haut) < 220, "Moi › Aujourd'hui : le résumé à gauche, la courbe des marchés à droite, à la même hauteur" + tag, cote);
    // Classement : le classement et le verdict du mois côte à côte
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(1200);
    const cl = await p.evaluate(() => { const t = document.querySelector("#v-classement .tour"), v = document.querySelector("#boite-verdict"); if (!t || !v) return null; const a = t.getBoundingClientRect(), c = v.getBoundingClientRect(); return { tour: Math.round(a.left), verdict: Math.round(c.left), tourL: Math.round(a.width) }; });
    ok(cl && cl.verdict > cl.tour + cl.tourL - 5, "Classement : le tableau à gauche, le verdict du mois à droite" + tag, cl);
    /* relecture « utilisateur » (30/11) */
    const bonus = await p.evaluate(() => { const h = document.querySelector("#v-classement h2.sec"); return h ? { taille: getComputedStyle(h).fontSize, vitrines: !!h.querySelector("#vers-fiches") && h.querySelector("#vers-fiches").getBoundingClientRect().width > 0 } : null; });
    ok(bonus && bonus.taille === "0px" && bonus.vitrines, "Classement : pas de second titre « Classement » (le bouton Vitrines reste)" + tag, bonus);
    const mots = await p.evaluate(() => { const t = document.querySelector("main").innerText; return { touche: /Touche un pilote/.test(t), clique: /Clique sur un pilote/.test(t) }; });
    ok(!mots.touche && mots.clique, "textes souris : « Clique sur un pilote » au lieu de « Touche un pilote »" + tag, mots);
    for (const [de, nom] of [["classement", "Classement"], ["mois", "Mois"]]) {
      await p.evaluate(x => allerA(x), de); await p.waitForTimeout(700);
      await p.evaluate(() => ouvrirFicheDe("Kévin")); await p.waitForTimeout(1500);
      const f = await p.evaluate(() => { const r = document.querySelector(".ordi-retour"); return { titre: document.querySelector(".ordi-titre").textContent, retour: r && !r.hidden && r.getBoundingClientRect().width > 0 ? r.textContent : null }; });
      if (de === "classement") { await p.keyboard.press("Escape"); } else { await p.click(".ordi-retour"); }
      await p.waitForTimeout(700);
      const apres = await p.evaluate(() => document.querySelector(".view:not([hidden])").dataset.vue);
      ok(f.titre === "Vitrine" && f.retour === "‹ " + nom && apres === de, "Vitrine ouverte depuis " + nom + " : lien « ‹ " + nom + " » à côté du titre, " + (de === "classement" ? "Échap" : "le lien") + " y ramène" + tag, { f, apres });
    }
    await p.evaluate(() => allerA("mois")); await p.waitForTimeout(900);
    const tab = await p.evaluate(() => { const t = document.querySelector("#v-mois table.grille"), c = t && t.parentElement; return t ? { t: Math.round(t.getBoundingClientRect().width), c: Math.round(c.getBoundingClientRect().width) } : null; });
    ok(tab && tab.t >= tab.c - 8, "Mois : le tableau mois par mois remplit la largeur" + tag, tab);
    await p.evaluate(() => { allerA("moi"); const t = document.querySelector('[data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(1200);
    const pat = await p.evaluate(() => ({ une: document.getElementById("v-moi").classList.contains("ordi-1col"), w: Math.round(document.querySelector("#v-moi details.acc").getBoundingClientRect().width), h: Math.round(document.querySelector("#v-moi .hero, #v-moi section").getBoundingClientRect().width) }));
    ok(pat.une && Math.abs(pat.w - pat.h) < 4, "Moi › Patrimoine : une seule colonne centrée, rubriques repliées à la suite" + tag, pat);
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="jour"]'); if (t) t.click(); }); await p.waitForTimeout(1000);
    const mk = await p.evaluate(() => ({ aide: /Clic droit : un marché seul/.test(document.querySelector("#v-moi").innerText) || !/Toucher long/.test(document.querySelector("#v-moi").innerText), env: /Clique sur une enveloppe/.test(document.querySelector("#v-moi").innerText), avant: document.querySelectorAll("#v-moi [data-mk-cache].on").length }));
    await p.click("#v-moi [data-mk-i]", { button: "right" }); await p.waitForTimeout(500);
    const mk2 = await p.evaluate(() => ({ on: document.querySelectorAll("#v-moi [data-mk-cache].on").length, seul: document.querySelector("#v-moi [data-mk-i]").classList.contains("on") }));
    ok(mk.aide && mk.env && mk2.on === 1 && mk2.seul, "Moi : « Clique sur une enveloppe », clic droit sur un marché = ce marché seul (comme le toucher long)" + tag, { mk, mk2 });
    await p.evaluate(() => allerA("trophees")); await p.waitForTimeout(1500);
    const pod = await p.evaluate(() => { const b = [...document.querySelectorAll(".saison .pod-tabs > button")].filter(x => x.getBoundingClientRect().width > 0), z = document.querySelector(".saison .pod-tabs").getBoundingClientRect(); return { n: b.length, d: Math.round(z.right - b[b.length - 1].getBoundingClientRect().right) }; });
    ok(pod.n >= 3 && pod.d <= 2, "Podium : la barre Course / Stand / Écurie va jusqu'au bout, sans case vide" + tag, pod);
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(800);
    // Échap ferme une fenêtre (Réglages), N ouvre la saisie, Échap la referme
    await p.click("#btn-reglages"); await p.waitForTimeout(400);
    const r1 = await p.evaluate(() => !document.getElementById("reglages").hidden);
    await p.screenshot({ path: DOSSIER + "/1440-reglages" + suf + ".png" });
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    const r2 = await p.evaluate(() => !document.getElementById("reglages").hidden);
    ok(r1 && !r2, "Échap ferme la fenêtre des Réglages" + tag, { ouverte: r1, apres: r2 });
    await p.click("#btn-reglages"); await p.waitForTimeout(300); await p.focus("#champ-api"); await p.keyboard.press("2"); await p.waitForTimeout(300);
    const champ = await p.evaluate(() => ({ vue: document.querySelector(".view:not([hidden])").dataset.vue, ouverte: !document.getElementById("reglages").hidden }));
    ok(champ.vue === "classement" && champ.ouverte, "une touche tapée dans un champ n'est pas un raccourci (pas de changement d'onglet)" + tag, champ);
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    await p.mouse.click(700, 5); await p.keyboard.press("n"); await p.waitForTimeout(1200);
    const n1 = await p.evaluate(fenetre);
    let n2 = true; for (let i = 0; i < 4 && n2; i++) { await p.keyboard.press("Escape"); await p.waitForTimeout(400); n2 = await p.evaluate(fenetre); }
    ok(n1 && !n2, "N ouvre la saisie, Échap la referme" + tag, { ouverte: n1, apres: n2 });
    const onglet = await p.evaluate(() => document.querySelector(".view:not([hidden])").dataset.vue);
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
    void onglet;
    // de l'ordinateur à une petite fenêtre, et retour
    await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(500);
    const pt = await p.evaluate(etat);
    await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(500);
    const gd = await p.evaluate(etat);
    ok(!pt.ordi && pt.barreBas && !pt.marque && gd.ordi && gd.menuG, "fenêtre rétrécie à 900 px : la barre du bas revient ; ré-agrandie : le menu latéral revient" + tag, { petite: pt, grande: gd });
    await ctx.close();
  }
  /* 2 · téléphone 390 px (clair, sombre) et tablette tactile 1366 px : rien ne change */
  for (const o of [{ w: 390, h: 844, doigt: true }, { w: 390, h: 844, doigt: true, sombre: true }, { w: 1366, h: 1024, doigt: true }]) {
    const tag = " (" + o.w + " px" + (o.sombre ? ", sombre" : "") + ")";
    const { ctx, p, err } = await ouvrir(b, o);
    const e = await p.evaluate(etat);
    ok(!e.ordi && e.barreBas && !e.menuG && !e.marque && !e.titre && e.grilles === 0, "pas de version ordinateur : barre du bas présente, pas de menu latéral" + tag, e);
    await p.keyboard.press("2"); await p.waitForTimeout(500);
    const v = await p.evaluate(() => document.querySelector(".view:not([hidden])").dataset.vue);
    ok(v === "classement", "les raccourcis clavier ne font rien hors ordinateur" + tag, v);
    if (o.w === 390) { const t = await p.evaluate(() => /Touche un pilote/.test(document.querySelector("main").innerText) && !/Clique sur/.test(document.querySelector("main").innerText)); ok(t, "textes du téléphone inchangés (« Touche un pilote »)" + tag, t); }
    if (o.w === 390) await p.screenshot({ path: DOSSIER + "/390-classement" + (o.sombre ? "-sombre" : "-clair") + ".png" });
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
