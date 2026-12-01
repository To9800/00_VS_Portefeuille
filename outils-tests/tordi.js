/* Test · VERSION ORDINATEUR (Théo, 27/11 : « une vraie interface d'ordi », la même appli). Contrôles OUI/NON.
   Grand écran + souris (1440×900) : classe « ordi », menu latéral visible, plus de barre en bas, chaque onglet s'ouvre (clic et touches 1-4),
   pages en deux colonnes sans cartes qui se chevauchent, rien ne déborde, Échap ferme une fenêtre, N ouvre la saisie, clair et sombre, 0 erreur JS.
   Téléphone (390 px) et tablette tactile (1366 px, doigt) : rien ne change (barre du bas, pas de menu latéral, les touches ne font rien).
   v21.34 · ordinateur (audit « tout est nickel ») : à 1366×768, 1440×900 et 1920×1080, chaque plein écran et fenêtre a sa croix ✕ en haut à droite
   et Échap n'en ferme qu'une (mode photo → plein écran ; case de l'Avent → calendrier ; règles → Réglages) ; 1-4/N ne bougent pas derrière ;
   3D à la souris (glisser, molette, clic droit + glisser de près, pas de joystick) ; la barre des périodes de Moi passe sous l'en-tête ;
   iPad portrait/paysage au doigt : pas de version ordinateur, page centrée, plein écran et 3D OK.
   v21.36 · Mois : le tableau « Mois par mois » se trie d'un clic (mois : meilleur → moins bon puis l'inverse ; Pilote : A → Z, Z → A, origine ; ↺ ou titre : origine),
   l'indice reste en bas, le tri survit aux nouveaux dessins (session), survol ligne + colonne ; 390 px : rien ne change.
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
  perfLignes: { "PEA Test|DCAM": { ticker: "EPA:DCAM", seanceDu: "2026-11-27", seance: 0.003 } }, historique: { cols: ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr"], rows: H.map((d, i) => [num(d), 30000 + i * 60, 28000 + i * 40, ip[i], null, null, ip[i], ip[i], ip[i], null]) },
  cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], signal: null,
  ref: { enveloppes: [{ nom: "PEA Test", type: "PEA" }], actifs: [{ code: "DCAM", nom: "Monde" }], journal: [], detenu: [{ env: "PEA Test", code: "DCAM", qte: 100 }], cours: {}, raccourcis: [],
    types: [{ nom: "Achat", tresorerie: -1, quantite: 1, flux: 0 }, { nom: "Vente", tresorerie: 1, quantite: -1, flux: 0 }, { nom: "Apport", tresorerie: 1, quantite: 0, flux: 1 }] } };

async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce", hasTouch: !!o.doigt, isMobile: !!o.doigt });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|Service Worker/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-11-28T10:00:00"));
  await p.route("https://script.google.com/**", r => { if (/FAUXMOI/.test(r.request().url())) return r.fulfill({ contentType: "application/json", body: JSON.stringify(moi) });
    const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(["tresors", "avent", "aventCase", "tickets", "ecurie"].includes(c.action) ? { ok: true, tresors: [], trouves: [], total: 0 } : versus(o.admin ? { role: "admin", nom: "Théo" } : { role: "perso", nom: "Théo" })) }); });
  await p.addInitScript(adm => { if (adm) sessionStorage.setItem("versus.adminOn", "1"); if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3d", "leger");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x"); }, !!o.admin);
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
    const pat = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }, h = r("#v-moi > .hero"), b = r('#v-moi > section.m-bloc[id^="p-"]'), d = r("#v-moi > details.acc");
      return { deux: !document.getElementById("v-moi").classList.contains("ordi-1col"), gauche: h && Math.round(h.left), droite: b && Math.round(b.left), rub: d && Math.round(d.left), hautBloc: b && Math.round(b.top), hautHero: h && Math.round(h.top) }; });
    ok(pat.deux && pat.droite > pat.gauche + 300 && pat.rub === pat.gauche && Math.abs(pat.hautBloc - pat.hautHero) < 4, "Moi › Patrimoine (v21.34) : le net, la répartition et les rubriques à gauche ; Épargne, Bourse… à droite, en haut" + tag, pat);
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
    await p.evaluate(() => ouvrirTuto()); await p.waitForTimeout(400);   // v21.34 : la croix « ordinateur » n'existe pas hors ordinateur
    ok(!(await p.evaluate(() => !!document.querySelector(".ordi-x"))), "pas de croix « ordinateur » ajoutée (téléphone et tablette inchangés)" + tag);
    await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
    await ctx.close();
  }
  /* 3 · v21.34 · ordinateur (audit « tout est nickel ») : croix + Échap sur chaque plein écran, 3D à la souris, raccourcis bloqués derrière un jeu,
     mots de la souris, barre des périodes de Moi sous l'en-tête ; 1366×768, 1440×900 et 1920×1080 (souris), clair et sombre. Aperçus admin = exemples inventés. */
  const FEN = ".voile:not([hidden]), .regles, .revel, .tuto, .gp-plein, .av-ov, .av-case, .wr, .fc-voile, .ba, .m-fete, .m-folle, .ere-voile";
  const couches = s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && getComputedStyle(e).display !== "none").length;
  /** la croix de la couche du dessus : visible, en haut à droite, cliquable */
  const croixDessus = s => {
    const l = [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && getComputedStyle(e).display !== "none"); if (!l.length) return null;
    const o = l.sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0)).pop();
    const b = [...o.querySelectorAll("button")].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== "hidden" && /✕|×|Fermer/.test(x.textContent + " " + (x.getAttribute("aria-label") || "")) && !/Ne plus/.test(x.getAttribute("aria-label") || ""))
      .map(x => { const r = x.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, e = document.elementFromPoint(cx, cy); return { cx: Math.round(cx), cy: Math.round(cy), touche: !!e && (e === x || x.contains(e)) }; })
      .filter(x => x.cx > innerWidth * .55 && x.cy < innerHeight * .45 && x.touche);
    return { classe: o.className.split(" ").slice(0, 2).join("."), croix: b[0] || null };
  };
  const nettoyer = p => p.evaluate(() => { for (let i = 0; i < 8; i++) if (!fermerFenetreOuverte()) break; document.querySelectorAll(".tuto, .revel, .regles, .nvs, .bulle-portrait, .wr, .fc-voile, .ba, .ere-voile").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  for (const [w, h, sombre] of [[1440, 900, false], [1366, 768, true], [1920, 1080, false]]) {
    const tag = " (" + w + "×" + h + (sombre ? ", sombre" : ", clair") + ")", suf = "-" + w + (sombre ? "-sombre" : "-clair");
    const { ctx, p, err } = await ouvrir(b, { w, h, sombre, admin: true, quand: "2026-12-02T10:00:00" });
    await p.evaluate(() => { localStorage.setItem("versus.aideVisite", "1"); document.querySelectorAll(".tuto, .revel, .regles, .nvs").forEach(x => x.remove()); });
    // Moi › Aujourd'hui : la barre des périodes ne passe plus par-dessus l'en-tête (actualiser, cloche, réglages)
    await p.evaluate(() => { allerA("moi"); const t = document.querySelector('[data-m-ong="jour"]'); if (t) t.click(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => scrollTo(0, 70)); await p.waitForTimeout(300);
    const tete = await p.evaluate(() => ["btn-reglages", "btn-notif", "btn-maj"].map(id => document.getElementById(id)).filter(Boolean).filter(x => x.getClientRects().length).map(x => { const r = x.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === x || x.contains(e)); }));
    const per = await p.evaluate(() => !!document.querySelector("#v-moi .m-per-flot"));
    ok(per && tete.length === 3 && tete.every(Boolean), "Moi › Aujourd'hui, page défilée : les boutons de l'en-tête restent cliquables (la barre des périodes passe dessous)" + tag, { per, tete });
    await p.evaluate(() => scrollTo(0, 0));
    // chaque fenêtre et plein écran : une croix en haut à droite, et Échap ne ferme qu'elle
    const CAS = [
      ["plein écran de la course", `allerA("trophees"); setTimeout(() => ouvrirPleinGP(saisonCourante() || 2026), 1200)`, 4500, { plein: false }],
      ["mode photo", `allerA("trophees"); setTimeout(() => { ouvrirPleinGP(saisonCourante() || 2026); setTimeout(() => modePhotoGP(true, saisonCourante() || 2026), 1500); }, 1200)`, 5000, { plein: true, photo: false }],
      ["recherche du trésor en plein écran", `allerA("trophees"); setTimeout(() => { ouvrirApercuTresor(); setTimeout(() => ouvrirPleinGP(saisonCourante() || 2026), 2500); }, 1000)`, 6500, { plein: false }],
      ["bande-annonce", `allerA("trophees"); setTimeout(() => { const x = document.getElementById("gp-ba"); if (x) x.click(); }, 1500)`, 4000, {}],
      ["guide « Comment ça marche »", `ouvrirTuto()`, 1200, {}],
      ["guide du relevé", `guideReleve()`, 1200, {}],
      ["fête du tour de chauffe", `feteChauffe(["Kévin", "Théo", "Nicolas"], true)`, 1500, {}],
      ["cérémonie du premier million (répétition)", `ereRepetition("admin")`, 2500, {}],
      ["bilan de l'année", `ouvrirBilan(2026)`, 1500, {}],
      ["calendrier de l'Avent", `ouvrirAvent()`, 1500, {}],
      ["case de l'Avent (au-dessus du calendrier)", `ouvrirAvent(); setTimeout(() => ouvrirCaseAvent(2), 400)`, 1800, { reste: 1 }],
      ["règles", `ouvrirRegles()`, 1200, {}],
      ["règles ouvertes par-dessus les Réglages", `document.getElementById("btn-reglages").click(); setTimeout(() => ouvrirRegles(), 300)`, 1500, { reste: 1 }],
      ["Coupe brisée (aperçu)", `apercuCoupe()`, 1200, {}],
      ["succès (carte)", `ouvrirSucces(SUCCES[0].id)`, 1500, {}],
      ["saisie de Moi", `allerA("moi"); setTimeout(() => document.getElementById("btn-saisie").click(), 1500)`, 3000, {}],
    ];
    for (const [nom, js, attente, attendu] of CAS) {
      await nettoyer(p); await p.evaluate(() => allerA("classement")); await p.waitForTimeout(400);
      await p.evaluate(js); await p.waitForTimeout(attente);
      const c = await p.evaluate(croixDessus, FEN), n0 = await p.evaluate(couches, FEN);
      if (nom === "plein écran de la course" || nom === "mode photo" || nom === "fête du tour de chauffe" || nom === "case de l'Avent (au-dessus du calendrier)") await p.screenshot({ path: DOSSIER + "/v2134-" + nom.normalize("NFD").replace(/[^A-Za-z]+/g, "-").replace(/-+$/, "") + suf + ".png" });
      const vue0 = await p.evaluate(() => document.querySelector(".view:not([hidden])").dataset.vue);
      await p.keyboard.press("2"); await p.waitForTimeout(250);   // un raccourci derrière une fenêtre ou un jeu : rien ne bouge
      const vue1 = await p.evaluate(() => document.querySelector(".view:not([hidden])").dataset.vue);
      await p.mouse.move(w / 2, 4); await p.keyboard.press("Escape"); await p.waitForTimeout(900);
      const a = await p.evaluate(s => ({ n: [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && getComputedStyle(e).display !== "none").length, plein: !!GP_PLEIN, photo: !!GP_PLEIN && !!GP_PLEIN.photo, vue: document.querySelector(".view:not([hidden])").dataset.vue }), FEN);
      const reste = attendu.reste || 0, okEsc = (attendu.plein === undefined ? a.n === n0 - 1 && a.n >= reste : a.plein === attendu.plein && (attendu.photo === undefined || a.photo === attendu.photo)) && a.vue === vue0;
      ok(!!c && !!c.croix && n0 >= 1, nom + " : une croix ✕ visible en haut à droite" + tag, c);
      ok(okEsc, nom + " : Échap ne ferme que " + (attendu.photo === false ? "le mode photo (le plein écran reste)" : reste ? "la fenêtre du dessus" : "cette fenêtre") + tag, { avant: n0, apres: a });
      ok(vue1 === vue0, nom + " : la touche 2 ne change pas d'onglet derrière" + tag, { vue0, vue1 });
    }
    // la croix ajoutée fait comme Échap (un clic) ; mots de la souris
    for (const [nom, js] of [["guide", `ouvrirTuto()`], ["fête", `feteChauffe(["Kévin", "Théo", "Nicolas"], true)`], ["mode photo", `allerA("trophees"); setTimeout(() => { ouvrirPleinGP(saisonCourante() || 2026); setTimeout(() => modePhotoGP(true, saisonCourante() || 2026), 1500); }, 1200)`]]) {
      await nettoyer(p); await p.evaluate(js); await p.waitForTimeout(nom === "mode photo" ? 4500 : 1500);
      const mots = await p.evaluate(() => { const o = document.querySelector(".gp-plein, .fc-voile, .tuto"); return o ? o.innerText.replace(/\s+/g, " ") : ""; });
      await p.click(".ordi-x"); await p.waitForTimeout(900);
      const a = await p.evaluate(() => ({ tuto: !!document.querySelector(".tuto"), fete: !!document.querySelector(".fc-voile"), plein: !!GP_PLEIN, photo: !!GP_PLEIN && !!GP_PLEIN.photo }));
      ok(nom === "mode photo" ? a.plein && !a.photo : !a.tuto && !a.fete, "clic sur la croix ajoutée (" + nom + ") : ferme comme Échap" + tag, a);
      if (nom === "mode photo") ok(/clique pour revenir/.test(mots) && !/touche l'écran/i.test(mots), "mode photo : « clique pour revenir (ou Échap) » au lieu de « touche l'écran »" + tag, mots.slice(0, 120));
      if (nom === "fête") ok(/Clique pour continuer/.test(mots) && !/Touche pour/.test(mots), "fête : « Clique pour continuer »" + tag, mots.slice(-60));
      if (nom === "mode photo") { await p.keyboard.press("Escape"); await p.waitForTimeout(600); }
    }
    // 3D à la souris : Visite, dans la page puis en plein écran
    await nettoyer(p); await p.evaluate(() => { try { quitterApercuTresor(); } catch (e) { } allerA("trophees"); }); await p.waitForTimeout(1500);
    await p.evaluate(() => choisirVueGP("visite")); await p.waitForTimeout(3500); await p.evaluate(() => GP_INST.api.camera("helico")); await p.waitForTimeout(600);   // caméra de départ (l'aperçu du trésor l'avait approchée)
    for (const plein of [false, true]) {
      if (plein) { await p.evaluate(() => ouvrirPleinGP(saisonCourante() || 2026)); await p.waitForTimeout(3000); }
      const cam = () => p.evaluate(() => { const a = GP_INST && GP_INST.api, j = document.querySelector(".p3-joy"); return a && a.type === "3d" ? { z: a.zoom(), o: a.orbite(), c: a.cible(), y: scrollY, joy: !!j && !j.hidden && getComputedStyle(j).display !== "none" } : null; });
      const r = await p.evaluate(() => { const c = document.querySelector("#gp-scene canvas, .gp-piste canvas"); if (!c) return null; c.scrollIntoView({ block: "center" }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; });
      await p.waitForTimeout(300);
      const glisser = async (dx, dy, bouton) => { await p.mouse.move(r.x, r.y); await p.mouse.down({ button: bouton || "left" }); await p.mouse.move(r.x + dx, r.y + dy, { steps: 8 }); await p.mouse.up({ button: bouton || "left" }); await p.waitForTimeout(300); };
      const c0 = await cam(); if (!c0) { ok(false, "3D disponible (" + (plein ? "plein écran" : "page") + ")" + tag); continue; }
      if (!plein) { await glisser(160, 0); const c1 = await cam(); ok(Math.abs(c1.o - c0.o) > .3, "Visite 3D à la souris : glisser fait tourner" + tag, { avant: c0.o, apres: c1.o }); }
      if (!plein) { const za = (await cam()).z, ya = await p.evaluate(() => scrollY), bas = await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 4); await p.mouse.move(r.x, r.y); await p.mouse.wheel(0, bas ? -300 : 300); await p.waitForTimeout(400); const cb = await cam(), bul = await p.evaluate(() => !!document.querySelector(".p3-molette.on"));
        ok(cb.z === za && cb.y !== ya && bul, "dans la page, la molette fait défiler la page (pas de zoom piégé) et la bulle « Ctrl + molette » s'affiche" + tag, { z: [za, cb.z], y: [ya, cb.y], bul });
        await p.evaluate(y => scrollTo(0, y), ya); await p.waitForTimeout(300); }
      const z0 = (await cam()).z; await p.mouse.move(r.x, r.y); if (!plein) await p.keyboard.down("Control"); for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, -200); await p.waitForTimeout(50); } if (!plein) await p.keyboard.up("Control"); await p.waitForTimeout(300);
      const c2 = await cam();
      ok(c2.z < z0 * .6, "molette : zoom" + (plein ? " (plein écran, molette seule)" : " (Ctrl + molette)") + tag, { avant: z0, apres: c2.z });
      await p.evaluate(() => { window.__menu = 0; document.addEventListener("contextmenu", e => { window.__menu = e.defaultPrevented ? -1 : 1; }); });
      await glisser(120, 50); const c3 = await cam();
      ok(Math.hypot(c3.c.x - c2.c.x, c3.c.z - c2.c.z) > 3 && Math.abs(c3.o - c2.o) < .01, "de près, glisser déplace la carte" + (plein ? " (plein écran)" : "") + tag, { avant: c2.c, apres: c3.c });
      await glisser(150, 0, "right"); const c4 = await cam(), menu = await p.evaluate(() => window.__menu);
      ok(Math.abs(c4.o - c3.o) > .3 && menu !== 1, "de près, clic droit + glisser fait tourner (sans menu du navigateur)" + (plein ? " (plein écran)" : "") + tag, { avant: c3.o, apres: c4.o, menu });
      ok(!c4.joy, "le joystick du doigt n'apparaît pas à la souris" + (plein ? " (plein écran)" : "") + tag, c4.joy);
      if (plein) {
        const larg = await p.evaluate(() => { const r = document.querySelector(".gp-plein #gp-scene, .gp-plein .gp-piste").getBoundingClientRect(); return { w: Math.round(r.width), iw: innerWidth }; });
        ok(larg.w >= larg.iw - 2, "plein écran de la course : toute la largeur de l'écran" + tag, larg);
        await p.screenshot({ path: DOSSIER + "/v2134-visite-souris" + suf + ".png" });
        await p.keyboard.press("Escape"); await p.waitForTimeout(700);
      }
    }
    ok(!err.filter(e => !/reading 'ico'/.test(e)).length, "0 erreur JS (v21.34)" + tag, err.slice(0, 3));
    await ctx.close();
  }
  /* 4 · v21.34 · tablettes tactiles (iPad portrait et paysage) : pas de version ordinateur, mais plein écran et 3D au doigt OK, rien ne déborde */
  for (const [w, h] of [[1024, 1366], [1366, 1024]]) {
    const tag = " (iPad " + w + "×" + h + ", doigt)";
    const { ctx, p, err } = await ouvrir(b, { w, h, doigt: true, quand: "2026-12-02T10:00:00" });
    await p.evaluate(() => localStorage.setItem("versus.aideVisite", "1"));
    const e = await p.evaluate(etat);
    ok(!e.ordi && e.barreBas && !e.deborde, "pas de version ordinateur, barre du bas, rien ne déborde" + tag, e);
    const app = await p.evaluate(() => { const r = document.querySelector(".app").getBoundingClientRect(); return { l: Math.round(r.left), d: Math.round(innerWidth - r.right), w: Math.round(r.width) }; });
    ok(Math.abs(app.l - app.d) <= 2 && app.w >= 600, "la page est centrée (pas collée d'un côté)" + tag, app);
    await p.evaluate(() => { allerA("trophees"); }); await p.waitForTimeout(1500); await p.evaluate(() => choisirVueGP("visite")); await p.waitForTimeout(3500);
    await p.evaluate(() => ouvrirPleinGP(saisonCourante() || 2026)); await p.waitForTimeout(3000);
    const pl = await p.evaluate(() => { const o = document.querySelector(".gp-plein"), r = o.getBoundingClientRect(), x = o.querySelector(".gpp-fermer"), rx = x && x.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), croix: !!rx && rx.width > 20 && rx.left > innerWidth * .5 && rx.top < 120 }; });
    ok(pl.w === w && pl.h === h && pl.croix, "plein écran de la course : tout l'écran, ✕ en haut à droite" + tag, pl);
    const o0 = await p.evaluate(() => GP_INST.api.orbite());
    await p.evaluate(() => { const c = document.querySelector(".gp-plein canvas"), r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const ev = (t, X, Y) => c.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: "touch", isPrimary: true, clientX: X, clientY: Y, bubbles: true, buttons: t === "pointerup" ? 0 : 1 }));
      ev("pointerdown", x, y); for (let i = 1; i <= 8; i++) ev("pointermove", x + i * 20, y); ev("pointerup", x + 160, y); });
    await p.waitForTimeout(400);
    const o1 = await p.evaluate(() => GP_INST.api.orbite());
    ok(Math.abs(o1 - o0) > .3, "3D au doigt : glisser fait tourner (inchangé)" + tag, { o0, o1 });
    await p.screenshot({ path: DOSSIER + "/v2134-ipad-" + w + "x" + h + "-plein.png" });
    await p.evaluate(() => fermerPleinGP()); await p.waitForTimeout(500);
    await p.evaluate(() => ouvrirTuto()); await p.waitForTimeout(500);
    ok(!(await p.evaluate(() => !!document.querySelector(".ordi-x"))), "pas de croix « ordinateur » ajoutée sur tablette (le geste retour suffit)" + tag);
    ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
    await ctx.close();
  }
  /* 5 · v21.36 · Mois (Théo, 01/12) : le tableau « Mois par mois » triable d'un clic sur ordinateur ; téléphone et tablette strictement inchangés */
  {
    const lire = () => { const t = document.querySelector("#v-mois table.grille"); if (!t) return null; const th = [...t.tHead.rows[0].cells];
      const val = td => { if (!td || td.classList.contains("vide")) return null; const v = parseFloat(td.textContent.replace(/[−–]/g, "-").replace(/[^\d,.+-]/g, "").replace(",", ".")); return isFinite(v) ? v : null; };
      const lignes = [...t.tBodies[0].rows].map(r => ({ nom: r.cells[0].textContent.trim(), indice: r.classList.contains("indice"), v: [...r.cells].slice(1).map(val) }));
      const bn = t.querySelector(".ordi-tri-nom"), rz = t.querySelector(".ordi-tri-raz");
      return { mois: th.slice(1).map(x => x.dataset.ordiCle || x.textContent.trim()), fl: th.map((x, i) => i ? x.dataset.ordiFl || "" : bn ? bn.dataset.ordiFl || "" : ""), lignes,
        raz: !!rz && getComputedStyle(rz).visibility === "visible", cle: sessionStorage.getItem("versus.ordi.triMois") }; };
    const noms = e => e.lignes.map(l => l.nom), pilotes = e => e.lignes.filter(l => !l.indice);
    const indicesEnBas = e => { const i = e.lignes.findIndex(l => l.indice); return i > 0 && e.lignes.slice(i).every(l => l.indice); };
    const range = (e, j, s) => { const v = pilotes(e).map(l => l.v[j]).filter(x => x !== null); return v.length > 2 && v.every((x, i) => !i || s * (v[i - 1] - x) >= -1e-9); };
    const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const sombre of [false, true]) {
      const tag = sombre ? " (1440, sombre)" : " (1440, clair)", suf = sombre ? "-sombre" : "-clair";
      const { ctx, p, err } = await ouvrir(b, { w: 1440, h: 900, sombre });
      await p.evaluate(() => { sessionStorage.removeItem("versus.ordi.triMois"); allerA("mois"); }); await p.waitForTimeout(1200);
      const e0 = await p.evaluate(lire), origine = noms(e0);
      ok(e0 && e0.lignes.length >= 6 && indicesEnBas(e0) && !e0.raz && e0.fl.every(x => !x), "Mois : tableau prêt au tri (ordre d'origine, indice en bas, ni flèche ni ↺)" + tag, e0 && { noms: origine, fl: e0.fl });
      const j = 1, th = "#v-mois table.grille thead th:nth-child(" + (j + 2) + ")";
      const cadre = () => p.evaluate(() => { const s = document.querySelector("#v-mois .scroll-x"); s.scrollIntoView({ block: "center" }); const r = s.getBoundingClientRect(); return { x: Math.max(0, r.left - 10), y: Math.max(0, r.top - 70), width: Math.min(innerWidth - Math.max(0, r.left - 10), r.width + 20), height: r.height + 110 }; });
      await p.click(th); await p.waitForTimeout(200);
      const e1 = await p.evaluate(lire);
      ok(range(e1, j, 1) && indicesEnBas(e1) && e1.fl[j + 1] === "▼" && e1.raz, "clic sur le mois « " + e1.mois[j] + " » : du meilleur au moins bon, flèche ▼, indice en bas, ↺ visible" + tag, { noms: noms(e1), v: pilotes(e1).map(l => l.v[j]), fl: e1.fl });
      await p.mouse.move(700, 5); await p.screenshot({ path: DOSSIER + "/tri-mois-decroissant" + suf + ".png", clip: await cadre() });
      await p.click(th); await p.waitForTimeout(200);
      const e2 = await p.evaluate(lire);
      ok(range(e2, j, -1) && indicesEnBas(e2) && e2.fl[j + 1] === "▲", "re-clic : du moins bon au meilleur, flèche ▲, indice toujours en bas" + tag, { noms: noms(e2), v: pilotes(e2).map(l => l.v[j]) });
      // survol : la colonne et la ligne survolées se surlignent, curseur main sur les en-têtes et les noms
      const cell = await p.evaluate(() => { const c = document.querySelector("#v-mois table.grille tbody tr:nth-child(2) td:nth-child(4)"); c.scrollIntoView({ block: "center" }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await p.mouse.move(cell.x, cell.y); await p.waitForTimeout(250);
      const sv = await p.evaluate(() => { const t = document.querySelector("#v-mois table.grille"), bg = c => getComputedStyle(c).backgroundImage;
        const col = [...t.rows].map(r => r.cells[3]).filter(Boolean), autre = t.tBodies[0].rows[3].cells[6], ligne = t.tBodies[0].rows[1].cells[6];
        return { col: col.every(c => c.classList.contains("ordi-col")), colBg: bg(t.tBodies[0].rows[4].cells[3]) !== "none", ligneBg: bg(ligne) !== "none", autre: bg(autre) === "none" && !autre.classList.contains("ordi-col"),
          main: getComputedStyle(t.tHead.rows[0].cells[3]).cursor === "pointer" && getComputedStyle(t.tBodies[0].rows[0].cells[0]).cursor === "pointer" }; });
      ok(sv.col && sv.colBg && sv.ligneBg && sv.autre && sv.main, "survol : la colonne et la ligne se surlignent (le reste non), curseur main sur les en-têtes et les noms" + tag, sv);
      await p.screenshot({ path: DOSSIER + "/tri-mois-survol" + suf + ".png", clip: await p.evaluate(() => { const r = document.querySelector("#v-mois .scroll-x").getBoundingClientRect(); return { x: Math.max(0, r.left - 10), y: Math.max(0, r.top - 70), width: Math.min(innerWidth - Math.max(0, r.left - 10), r.width + 20), height: r.height + 110 }; }) });
      await p.mouse.move(700, 5); await p.waitForTimeout(150);
      ok(await p.evaluate(() => !document.querySelector("#v-mois .ordi-col")), "la souris sort du tableau : plus de colonne surlignée" + tag);
      // tri gardé après un nouveau dessin de la page et après un aller-retour d'onglet
      await p.evaluate(() => rendreMois()); await p.waitForTimeout(150);
      const e3 = await p.evaluate(lire);
      ok(memes(noms(e3), noms(e2)) && e3.fl[j + 1] === "▲" && /"s":-1/.test(e3.cle || ""), "page redessinée : le tri est reposé (même ordre, flèche ▲), gardé pour la session" + tag, { avant: noms(e2), apres: noms(e3), cle: e3.cle });
      await p.evaluate(() => allerA("classement")); await p.waitForTimeout(400); await p.evaluate(() => allerA("mois")); await p.waitForTimeout(600);
      for (let i = 0; i < 4; i++) await p.evaluate(() => rendreMois());   // plusieurs dessins : pas d'écouteurs en double (vérifié par les clics suivants : un clic = un seul changement)
      await p.waitForTimeout(150);
      ok(memes(noms(await p.evaluate(lire)), noms(e2)), "aller-retour Classement → Mois et 4 nouveaux dessins : toujours trié" + tag);
      // pilote : A → Z, Z → A, puis l'ordre d'origine
      const az = pilotes(e0).map(l => l.nom).sort((x, y) => x.localeCompare(y, "fr", { sensitivity: "base" }));
      await p.click("#v-mois .ordi-tri-nom"); await p.waitForTimeout(150); const a1 = await p.evaluate(lire);
      ok(memes(pilotes(a1).map(l => l.nom), az) && indicesEnBas(a1) && a1.fl[0] === "▲", "« Pilote » : ordre alphabétique A → Z (un clic = un seul changement), indice en bas" + tag, noms(a1));
      await p.click("#v-mois table.grille tbody tr:nth-child(2) td.nom"); await p.waitForTimeout(150); const a2 = await p.evaluate(lire);
      ok(memes(pilotes(a2).map(l => l.nom), az.slice().reverse()) && a2.fl[0] === "▼" && indicesEnBas(a2), "clic sur un nom : Z → A" + tag, noms(a2));
      await p.click("#v-mois table.grille tbody tr:nth-child(1) td.nom"); await p.waitForTimeout(150); const a3 = await p.evaluate(lire);
      ok(memes(noms(a3), origine) && !a3.raz && a3.cle === null, "re-clic sur un nom : l'ordre d'origine revient" + tag, noms(a3));
      // ↺ et clic sur le titre : l'ordre d'origine
      await p.click(th); await p.waitForTimeout(150); await p.click("#v-mois .ordi-tri-raz"); await p.waitForTimeout(150); const r1 = await p.evaluate(lire);
      ok(memes(noms(r1), origine) && r1.fl.every(x => !x) && r1.cle === null && !r1.raz, "↺ : l'ordre d'origine revient, plus de flèche" + tag, noms(r1));
      await p.click(th); await p.waitForTimeout(150); await p.click("#v-mois div:has(+ .scroll-x) h2.sec"); await p.waitForTimeout(150); const r2 = await p.evaluate(lire);
      ok(memes(noms(r2), origine) && r2.fl.every(x => !x), "clic sur le titre « Mois par mois » : l'ordre d'origine revient" + tag, noms(r2));
      // clavier : Entrée sur un en-tête de mois
      await p.focus(th); await p.keyboard.press("Enter"); await p.waitForTimeout(150); const k1 = await p.evaluate(lire);
      ok(range(k1, j, 1) && k1.fl[j + 1] === "▼", "clavier : Entrée sur un mois trie aussi" + tag, noms(k1));
      // fenêtre rétrécie (plus de version ordinateur) : le tableau redevient exactement celui du téléphone
      await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(400);
      const pt = await p.evaluate(() => { const t = document.querySelector("#v-mois table.grille"); return { coin: t.tHead.rows[0].cells[0].innerHTML, attrs: t.querySelectorAll("[data-ordi-i], [data-ordi-cle], [data-ordi-fl], [tabindex], [aria-sort], [title]:not(.idx-prov-c), .ordi-col").length, cls: t.className, data: Object.keys(t.dataset).length }; });
      ok(pt.coin === "" && pt.attrs === 0 && pt.cls === "grille" && !pt.data && memes(noms(await p.evaluate(lire)), origine), "fenêtre rétrécie à 900 px : ordre d'origine, plus aucune trace du tri" + tag, pt);
      await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(400);
      const eg = await p.evaluate(lire);
      ok(range(eg, j, 1) && eg.fl[j + 1] === "▼", "ré-agrandie : le tri de la session revient" + tag, noms(eg));
      ok(!err.length, "0 erreur JS (tri du tableau Mois)" + tag, err.slice(0, 3));
      await ctx.close();
    }
    /* téléphone 390 px (clair, sombre) : même avec un tri gardé dans la session, rien ne change ; aucune commande ajoutée ; un clic sur un mois ne fait rien */
    for (const sombre of [false, true]) {
      const tag = " (390 px" + (sombre ? ", sombre)" : ")");
      const { ctx, p, err } = await ouvrir(b, { w: 390, h: 844, doigt: true, sombre });
      await p.evaluate(() => { sessionStorage.setItem("versus.ordi.triMois", JSON.stringify({ k: "@nom", s: -1 })); allerA("mois"); rendreMois(); }); await p.waitForTimeout(1000);
      const ordre = () => p.evaluate(() => [...document.querySelectorAll("#v-mois table.grille tbody tr")].map(r => r.cells[0].textContent.trim()));
      const o1 = await ordre(), attendu = await p.evaluate(() => D.personnes.map(x => x.nom));
      await p.evaluate(() => document.querySelector("#v-mois table.grille thead th:nth-child(2)").click()); await p.waitForTimeout(200);
      const o2 = await ordre();
      const trace = await p.evaluate(() => { const t = document.querySelector("#v-mois table.grille"); return { coin: t.tHead.rows[0].cells[0].innerHTML, n: t.querySelectorAll("[data-ordi-i], [data-ordi-cle], [data-ordi-fl], [tabindex], [aria-sort], .ordi-col, .ordi-tri-coin").length, cls: t.className, curseur: getComputedStyle(t.tHead.rows[0].cells[1]).cursor }; });
      ok(memes(o1.slice(0, attendu.length), attendu) && memes(o2, o1) && trace.coin === "" && !trace.n && trace.cls === "grille" && trace.curseur !== "pointer",
        "téléphone : tableau Mois inchangé (ordre d'origine, aucun tri, aucune commande ni curseur main)" + tag, { o1, o2, trace });
      await p.evaluate(() => { const t = document.querySelector("#v-mois table.grille"); t.scrollIntoView({ block: "start" }); scrollBy(0, -170); }); await p.waitForTimeout(300);
      await p.screenshot({ path: DOSSIER + "/390-mois" + (sombre ? "-sombre" : "-clair") + ".png" });
      ok(!err.length, "0 erreur JS" + tag, err.slice(0, 3));
      await ctx.close();
    }
  }
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
