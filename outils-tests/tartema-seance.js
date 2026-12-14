/* (base reprise de tartema-decalage.js) Test (11/12/2026, Théo : « je suis moins en négatif alors que l'indice a baissé ») · la valeur d'une part, publiée SANS date et avec retard,
   est rangée à la séance d'avant (week-ends sautés) : courbe, tableau « Mes points » (petite date « séance du »), « depuis le ».
   Ce qui est saisi ne change pas. Aucune vraie donnée : serveur Google intercepté, chiffres inventés.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tartema-decalage.js  (CAPTURES=dossier pour les images) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let CAS = "dec", QUAND = "2026-12-12", SANS_INI = false, GEN = null, SE11 = "", DOUBLE = false, PARTS = null, SUPPR = false, VIEUX = false;
const AR = () => ({ suivi: true, initial: 1305.12, actuel: 1268.31, date: "2026-12-11", histo: [["2026-12-04", 1305.12], ["2026-12-07", 1290], ["2026-12-10", 1299.39], ["2026-12-11", 1268.31]].concat(SE11 ? [SE11] : []), parts: PARTS });
const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021, note: "Indice -2,8% · sous le niveau initial (1305,12)" }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
const moi = () => ({ ok: true, version: 13, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 50000, apports: 48000, gain: 2000, gainPct: 0.04, epargne: 10000 }, indices: [],
  enveloppes: [{ nom: "PEA", type: "env", valeur: 20000, gain: 300, gainPct: 0.01, twr: 0.01 }, { nom: "Assurance-vie", type: "env", valeur: 30090, gain: 90, gainPct: 0.003, twr: 0.003 }],
  groupes: [], fiscalite: [], epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }, { nom: "Total épargne", solde: 10000 }],
  supports: sup, histoAV: { dates: [], ordres: GEN ? GEN.ordres : [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-08-31", "Relevé", "ARTEMA", 9990], ["2026-09-30", "Relevé", "ARTEMA", 10000], ["2026-12-07", "Relevé", "ARTEMA", 9800], ["2026-12-10", "Relevé", "ARTEMA", 9805], ["2026-12-11", "Relevé", "ARTEMA", 9900], ["2026-12-12", "Relevé", "ARTEMA", 9720]].concat(DOUBLE ? [["2026-12-12", "Relevé", "ARTEMA", 9720]] : []) }, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [
    { nom: "Artema : niveau initial de l'indice", derniere: "saisi", prochaine: "", statut: "✓ Fait" },
    { nom: "Artema : niveau actuel de l'indice", derniere: "2026-12-04", prochaine: "2027-12-01", statut: CAS === "dec" ? "⚠ À faire" : "✓ À jour" },
    { nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-12-04", prochaine: CAS === "dec" ? "2027-12-01" : "2027-01-01", statut: "⚠ À faire" }],
    taux: { livretA: 0.017, ldds: 0.017, lep: 0.025 }, fondsEuros: {}, artema: AR(), appart: null },
  prets: null, alertes: [], perfLignes: null, historique: null, ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop." }], actifs: [], journal: DOUBLE ? [1, 2].map(i => ({ date: "2026-12-12", enveloppe: "AV Quintessa Banque Pop.", type: "Relevé", actif: "ARTEMA", quantite: null, montant: 9720, frais: null, n: i })) : SUPPR ? [{ date: "2026-12-11", enveloppe: "AV Quintessa Banque Pop.", type: "Relevé", actif: "ARTEMA", quantite: null, montant: 9900, frais: null, n: 1 }] : [] }, signal: null });
const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function page(b, theme, posts) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", locale: "fr-FR", colorScheme: theme === "sombre" ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(QUAND + "T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const d = r.request().postData() || "";
    if (/FAUXMOI/.test(r.request().url()) && !/"action":"data"/.test(d) && r.request().method() === "POST") { { const o = JSON.parse(d); posts.push(o); if (VIEUX && o.quoi === "oublier") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "saisie", message: "Niveau de l'indice invalide." }) }); if (o.action === "artema" && o.quoi === "parts") PARTS = { date: o.date, n: o.parts }; } return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) }); }
    return r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi() : versus) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "c"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.bullePortrait", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "c"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1800);
  return { p, ctx, err };
}
function genere() {
  const jours = []; for (let d = new Date("2027-01-25T12:00:00"); jours.length < 20; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) jours.push(d.toISOString().slice(0, 10));
  const c = {}; let v = 1290; jours.forEach((d, i) => { v = v * (1 + Math.sin(i * 2.3) * 0.012 + (i % 3 - 1) * 0.006); c[d] = Math.round(v * 100) / 100; });
  const saisies = jours.slice(4, 16), histo = [["2026-12-04", 1305.12]], ordres = [["2026-08-19", "Achat", "ARTEMA", 10000]];
  saisies.forEach(d => { const i = jours.indexOf(d); histo.push([d, c[jours[i - 1]]]); ordres.push([d, "Relevé", "ARTEMA", Math.round(10000 * c[jours[i - 2]] / 1305.12)]); });
  const der = saisies[saisies.length - 1];
  return { ar: { suivi: true, initial: 1305.12, actuel: histo[histo.length - 1][1], date: der, histo }, ordres, quand: der };
}
const path = require("path"), DOSSIER = process.env.CAPTURES || "";

/* Test (12/12/2026, Théo) · Point Artema plus clair :
   1) les points d'avant le 10/12 ne s'affichent plus (31/08, 30/09, 07/12), le fichier n'est pas touché ;
   2) le niveau de l'indice se note avec la date « au … » écrite par Natixis (un samedi, ce n'est pas la veille) : envoyée au serveur ;
   3) renoter un niveau déjà connu pour la même date → avertissement « inutile de le renoter » ;
   4) une date « au … » enregistrée par le serveur (3e valeur) est celle affichée sous l'indice dans « Mes points ».
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tartema-seance.js  (CAPTURES=dossier pour les images) */
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const theme of ["clair", "sombre"]) {
    SE11 = ""; PARTS = null; const posts = [];
    const { p, ctx, err } = await page(b, theme, posts);
    const ouvrirArt = async () => { await p.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(600);
      if (DOSSIER && !ouvrirArt.fait) { ouvrirArt.fait = 1; const l = await p.$('#v-moi [data-m-aller="artema"]'); if (l) { await l.scrollIntoViewIfNeeded(); await l.screenshot({ path: path.join(DOSSIER, "artema-carte-" + theme + ".png") }); } }   // 12/12/2026 : la carte compacte
      await p.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); window.__lien = a ? a.innerText.replace(/\s+/g, " ") : ""; { const s2 = [...document.querySelectorAll(".av-s")].find(x => /Artema/.test(x.textContent)); window.__artNote = s2 ? s2.querySelector(".av-n small").textContent.replace(/\s+/g, " ").trim() : ""; } if (a) { const r = a.getBoundingClientRect(), s = a.querySelector("small").getBoundingClientRect(); window.__carte = { h: Math.round(r.height), deb: a.scrollWidth > a.clientWidth + 1, lignes: Math.round(s.height / parseFloat(getComputedStyle(a.querySelector("small")).lineHeight || 15)),
          rdv: [...document.querySelectorAll(".av-rdv > div")].filter(d => d.querySelector("button")).map(d => { const a = d.querySelector("span").getBoundingClientRect(), b = d.querySelector("button").getBoundingClientRect(); return Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)); }), tu: [...document.querySelectorAll(".av-tu > div")].map(d => Math.round(d.getBoundingClientRect().top)), sup: [...document.querySelectorAll(".av-s:not(.av-tout)")].map(d => Math.round(d.getBoundingClientRect().height)),
          coupe: [...document.querySelectorAll(".av-tu .val")].some(v => v.getBoundingClientRect().right > v.parentElement.getBoundingClientRect().right - 2), pc: Math.round(a.querySelector(".art-mini text").getBoundingClientRect().height) }; } if (a) a.click(); });
      await p.waitForFunction(() => document.querySelector(".art-journal"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
      return p.evaluate(() => { document.querySelectorAll(".art-journal").forEach(d => d.open = true); return { rows: [...document.querySelectorAll(".art-jt tr")].slice(1).map(tr => tr.innerText.replace(/\s+/g, " ")), aide: (document.querySelector(".art-journal") || {}).innerText || "" }; }); };
    const r = await ouvrirArt();
    ok(r.rows.length === 4 && /^12\/12/.test(r.rows[0]) && /^10\/12/.test(r.rows[2]) && /^04\/12 ?départ ?1\s?305,12 ?100\s?% ?100\s?€/.test(r.rows[3]), theme + " · Mes points : 12/12, 11/12, 10/12 puis la ligne du départ 04/12 (1 305,12 · 100 % · 100 €) (" + r.rows.map(x => x.slice(0, 5)).join(" ") + ")");
    ok(!r.rows.some(x => /^(07\/12|30\/09|31\/08)/.test(x)), theme + " · les points du 31/08, 30/09 et 07/12 sont masqués");
    ok(/1\s?268,31 séance 10\/12/.test(r.rows[1] || ""), theme + " · l'indice noté le 11/12 reste à la séance du 10/12 (" + (r.rows[1] || "") + ")");
    if (DOSSIER) { const c = await p.$(".art-carte"); if (c) await c.screenshot({ path: path.join(DOSSIER, "artema-fiche-" + theme + ".png") }); }   // v23.25 : la fiche entière
    { const x = await p.evaluate(() => ({ lien: window.__lien, mt: [...document.querySelectorAll(".art-mt tr")].map(t => [...t.cells].map(c => c.textContent).join(" ").replace(/\s+/g, " ").trim()), ouvert: !!(document.querySelector(".art-mois") || {}).open }));
      ok(/🎯 Artema Déc\. −280\s?€ · rdv déc\. 2029/.test(x.lien), theme + " · Patrimoine : carte compacte « 🎯 Artema · Déc. −280 € · rdv déc. 2029 » (" + x.lien + ")");
      { const c = await p.evaluate(() => window.__carte); ok(c && c.h <= 62 && !c.deb, theme + " · carte Artema : 2 lignes, hauteur " + (c && c.h) + " px (≤ 62), rien ne dépasse"); }
      { const c = await p.evaluate(() => window.__carte); ok(c.tu.length === 4 && new Set(c.tu).size === 1 && !c.coupe, theme + " · AV : les 4 tuiles (valeur, versé, gain, garanti) sur une seule rangée, montants entiers (" + c.tu.join(",") + ")");
        ok(c.sup.length === 2 && c.sup.every(h => h <= 62), theme + " · AV : chaque support sur 2 lignes (" + c.sup.join(", ") + " px ≤ 62)");
        ok(c.rdv.length && c.rdv.every(e => e <= 1.5), theme + " · rendez-vous : le bouton « Voir » au même niveau que son texte (écart " + c.rdv.join(",") + " px)");
        ok(c.pc >= 11, theme + " · jauge Artema : le % lisible (" + c.pc + " px de haut, ≥ 11)"); }
      { const n = await p.evaluate(() => ({ art: window.__artNote, pret: Moi.__ix.noteCourte("Prochaine échéance le 06/01 : 583,14 € + 7,55 € d'assurance MAIF = 590,69 €"), autre: Moi.__ix.noteCourte("Intérêts 2026 : 509 €") }));
        ok(/^versé .* · Indice -2,8\s%$/.test(n.art) && !/sous le niveau/.test(n.art), theme + " · ligne Artema : seulement « Indice −2,8 % » (" + n.art + ")");
        ok(n.pret === "Prochaine échéance le 06/01 : 590,69 € assurance comprise" && n.autre === "Intérêts 2026 : 509 €", theme + " · prêt : le total assurance comprise, sans le détail de l'assurance (" + n.pret + ")"); }
      ok(x.mt.length === 2 && /^Déc\. 2026 −280\s?€ −2,8\s?%$/.test(x.mt[1]) && !x.ouvert, theme + " · 📅 Mois par mois, replié : " + JSON.stringify(x.mt)); }
    { const x2 = await p.evaluate(() => ({ dep: !!document.querySelector(".art-depuis"), m: (document.querySelector(".art-marges") || {}).innerText || "", v: (document.querySelector(".art-verdict") || {}).innerText || "" }));
      ok(!x2.dep && /^Départ 1\s?305\s?pts : −2,8\s?% · barrière 783\s?pts : marge 37,2\s?%$/.test(x2.m.trim()) && !/Indice à/.test(x2.v), theme + " · plus de redite : pas de ligne « Décembre », départ et barrière sur une ligne en % du départ (" + x2.m.trim() + " | " + x2.v.trim() + ")"); }
    { const o = await p.evaluate(() => { const b = document.querySelector(".art-obj"), r = b && b.getBoundingClientRect(), N = [...document.querySelectorAll(".art-note1")], n = N.length === 2 && N[1].classList.contains("art-verif"), avant = n && N.every(x => x.hidden); document.querySelector("[data-art-n1]").click(); return { h: r ? r.height : 0, w: b ? b.scrollWidth <= b.clientWidth + 1 : false, t: b ? b.innerText.replace(/\s+/g, " ") : "", avant, apres: n && N.every(x => !x.hidden) }; });
      ok(o.h > 0 && o.h < 24 && o.w, theme + " · « 1 part → objectif » sur une seule ligne, sans débordement (" + o.t + ", " + Math.round(o.h) + " px)");
      ok(o.avant === true && o.apres === true, theme + " · la note « séance » et la 🔍 vérification sont repliées, le ¹ les ouvre");
      await p.evaluate(() => document.querySelector("[data-art-n1]").click()); }
    { const t = await p.evaluate(() => document.querySelector(".art-carte").innerText); ok(!/Si tu vendais|défaut de Natixis|prélèvements sociaux/.test(t), theme + " · fiche concise : plus de « si tu vendais » ni de mentions longues"); }
    if (DOSSIER) { await p.evaluate(() => { const j = document.querySelector(".art-journal"); if (j) j.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(DOSSIER, "artema-points-" + theme + ".png") }); }
    const dep = await p.evaluate(() => { const c = document.querySelector("#art-courbe .pt-dep"), pu = document.querySelector("#art-courbe path.pu"), pl = document.querySelector("#art-courbe path.pl"); return c ? { x: +c.getAttribute("cx"), pu: (pu || {}).getAttribute && pu.getAttribute("d").slice(0, 12), pl: (pl || {}).getAttribute && pl.getAttribute("d").slice(0, 12) } : null; });
    ok(dep && dep.pu && dep.pl && dep.pu.startsWith("M" + dep.x.toFixed(1).replace(/\.0$/, "")) || (dep && dep.pu && dep.pu.indexOf(String(Math.round(dep.x))) > 0), theme + " · les deux courbes partent du point de départ du 4 déc. (" + JSON.stringify(dep) + ")");
    if (DOSSIER) { await p.evaluate(() => { const c = document.querySelector("#art-courbe"); if (c) c.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(DOSSIER, "artema-courbe-" + theme + ".png") }); }
    // le formulaire, un samedi : la date proposée est la séance d'avant (11/12), on la corrige en 10/12 comme sur Natixis
    await p.evaluate(() => { const x = document.querySelector("[data-art-point]"); if (x) x.click(); }); await p.waitForSelector("#pa-seance", { timeout: 8000 }).catch(() => {});
    const f0 = await p.evaluate(() => ({ se: ($f = id => document.getElementById(id), $f("pa-seance") || {}).value, aide: (document.querySelector(".pa-aide-n") || {}).innerText || "", lab: (document.querySelector('label[for="pa-seance"]') || {}).innerText || "" }));
    ok(f0.se === "2026-12-11" && /Natixis/.test(f0.lab), theme + " · case « Niveau au » proposée au 11/12, à corriger d'après Natixis (" + f0.se + ")");
    ok(/au 10\/12\/2026 \(noté le 11\/12\/2026\)/.test(f0.aide) && /inutile de le renoter tant que cette date ne change pas/.test(f0.aide), theme + " · dernier niveau : « au 10/12 (noté le 11/12) » (" + f0.aide.split("\n")[0] + ")");
    const tape = async (id, v) => { await p.fill("#" + id, v); await p.dispatchEvent("#" + id, "input"); await p.waitForTimeout(150); };
    await tape("pa-niveau", "1268,31"); await tape("pa-seance", "2026-12-10");
    const f1 = await p.evaluate(() => (document.getElementById("pa-alertes") || {}).innerText || "");
    ok(/déjà le niveau au 10\/12\/2026/.test(f1) && /inutile de le renoter/.test(f1), theme + " · même date que la dernière fois → « inutile de le renoter » (" + f1.replace(/\n/g, " ") + ")");
    if (DOSSIER) await p.screenshot({ path: path.join(DOSSIER, "artema-deja-" + theme + ".png") });
    await tape("pa-niveau", "1270,5"); await tape("pa-seance", "2026-12-11");
    const f2 = await p.evaluate(() => ({ al: (document.getElementById("pa-alertes") || {}).innerText || "", ph: (document.getElementById("pa-phrase") || {}).innerText || "" }));
    ok(!/renoter/.test(f2.al) && /au 11\/12\/2026 \(date de Natixis\)/.test(f2.ph), theme + " · nouvelle date : plus d'avertissement, phrase « au 11/12 (date de Natixis) » (" + f2.ph + ")");
    await tape("pa-seance", "2026-12-12");
    const f3 = await p.evaluate(() => (document.getElementById("pa-alertes") || {}).innerText || "");
    ok(/Pas de bourse le 12\/12\/2026/.test(f3), theme + " · un samedi en date « au » → « Pas de bourse » (" + f3.replace(/\n/g, " ") + ")");
    await tape("pa-seance", "2026-12-11");
    if (DOSSIER) { await p.evaluate(() => { const f = document.querySelector("#m-pa .feuille"); if (f) f.scrollTop = 9999; }); await p.waitForTimeout(200); await p.screenshot({ path: path.join(DOSSIER, "artema-saisie-" + theme + ".png") }); }
    await p.click("#pa-envoyer"); await p.waitForTimeout(400);
    if (await p.$("#pa-envoyer.arme")) { await p.click("#pa-envoyer"); }
    await p.waitForTimeout(1200);
    const pa = posts.find(x => x.action === "artema");
    ok(pa && pa.seance === "2026-12-11" && pa.date === "2026-12-12" && Math.abs(pa.niveau - 1270.5) < 1e-6, theme + " · envoyé au fichier : niveau, jour de saisie ET date « au » (" + JSON.stringify(pa || null) + ")");
    // 🔢 la « Quantité » exacte de la banque : ta ligne tombe pile au centime (part × quantité)
    await p.evaluate(() => { window.Moi && document.querySelectorAll(".art-journal").forEach(d => d.open = true); const x = document.querySelector("[data-art-point]"); if (x) x.click(); }); await p.waitForSelector("#pa-parts", { timeout: 8000 }).catch(() => {});
    await tape("pa-valeur", "97"); await tape("pa-parts", "150,12345");
    const lg = await p.evaluate(() => (document.getElementById("pa-ligne") || {}).value || "");
    ok(lg.replace(/\D/g, "") === "1456197", theme + " · 97 € × 150,12345 parts = ta ligne 14 561,97 € au centime (" + lg + ")");
    if (DOSSIER) { await p.evaluate(() => { const f = document.querySelector("#pa-parts"); if (f) f.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(200); await p.screenshot({ path: path.join(DOSSIER, "artema-parts-" + theme + ".png") }); }
    const n0 = posts.length; await p.click("#pa-envoyer"); await p.waitForTimeout(400); if (await p.$("#pa-envoyer.arme")) await p.click("#pa-envoyer"); await p.waitForTimeout(1200);
    const nv = posts.slice(n0), pq = nv.find(x => x.action === "artema" && x.quoi === "parts"), po = nv.find(x => x.action === "ordre");
    ok(pq && Math.abs(pq.parts - 150.12345) < 1e-9 && po && Math.abs(po.ordres[0].montant - 14561.97) < 1e-6, theme + " · envoyé : la quantité, puis le relevé à 14 561,97 € (" + JSON.stringify([pq, po && po.ordres[0].montant]) + ")");
    ok(!nv.some(x => x.action === "supprimer"), theme + " · un seul appel pour la valeur (plus d'effacement préalable : le serveur remplace le relevé du jour)");
    // v23.46 : la quantité notée est préremplie au point suivant, dans une case normale (plus de 🔒)
    await p.evaluate(() => { const x = document.querySelector("[data-art-point]"); if (x) x.click(); }); await p.waitForSelector("#pa-parts", { timeout: 8000 }).catch(() => {});
    const qf = await p.evaluate(() => { const q = document.getElementById("pa-parts"); return { ro: !!(q && q.readOnly), v: q ? q.value : "", mod: !!document.getElementById("pa-qmod") }; });
    await tape("pa-valeur", "98"); const lg2 = await p.evaluate(() => (document.getElementById("pa-ligne") || {}).value || "");
    ok(!qf.ro && qf.v === "150,12345" && !qf.mod && lg2.replace(/\D/g, "") === "147121", theme + " · la quantité notée est préremplie, modifiable, sans 🔒 (" + qf.v + ") et sert au calcul : 98 € → " + lg2);
    if (DOSSIER) await p.screenshot({ path: path.join(DOSSIER, "artema-qfigee-" + theme + ".png") });
    { const al = await p.evaluate(() => { const t = id => { const e = document.getElementById(id); return e ? Math.round(e.getBoundingClientRect().top) + "/" + Math.round(e.getBoundingClientRect().height) : "?"; }; return [t("pa-valeur"), t("pa-parts"), t("pa-ligne"), t("pa-date"), t("pa-niveau"), t("pa-seance")]; });
      ok(al[0] === al[1] && al[2] === al[3] && al[4] === al[5] && new Set(al.map(x => x.split("/")[1])).size === 1, theme + " · les cases côte à côte sont à la même hauteur et de même taille (" + al.join(" ") + ")"); }
    const qo = await p.evaluate(() => { const q = document.getElementById("pa-parts"), dt = document.getElementById("pa-date"); return { ro: !!(q && q.readOnly), qv: q ? q.value : "", val: (document.getElementById("pa-valeur") || {}).value, dro: !!(dt && dt.readOnly && /^\d{4}-\d\d-\d\d$/.test(dt.value) && dt.value < new Date(Date.now()).toISOString().slice(0, 10)), lab: (document.querySelector('label[for="pa-ligne"]') || {}).textContent || "" }; });
    ok(!qo.ro && qo.val === "98" && qo.qv === "150,12345" && qo.dro && /Valorisation/.test(qo.lab), theme + " · v23.46 : quantité modifiable et remplie, date du point 🔒, « Valorisation » (" + JSON.stringify(qo) + ")");
    ok(err.length === 0, theme + " · 0 erreur JS " + JSON.stringify(err));
    await ctx.close();
    // une date « au » enregistrée par le serveur (3e valeur) est bien utilisée
    SE11 = ["2026-12-12", 1270.5, "2026-12-09"]; PARTS = null;
    const q = await page(b, theme, []); const pp = q.p;
    const r2 = await (async () => { await pp.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await pp.waitForTimeout(600);
      await pp.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); }); await pp.waitForFunction(() => document.querySelector(".art-journal"), null, { timeout: 15000 }).catch(() => {});
      await pp.waitForTimeout(400);
      return pp.evaluate(() => { document.querySelectorAll(".art-journal").forEach(d => d.open = true); return [...document.querySelectorAll(".art-jt tr")].slice(1).map(tr => tr.innerText.replace(/\s+/g, " ")); }); })();
    ok(/^12\/12.*1\s?270,5\d? séance 09\/12/.test(r2[0] || ""), theme + " · date « au » du fichier affichée sous l'indice (" + (r2[0] || "") + ")");
    ok(q.err.length === 0, theme + " · 0 erreur JS (date du fichier) " + JSON.stringify(q.err));
    await q.ctx.close();
    // un relevé enregistré deux fois le même jour : alerte + « Garder un seul relevé » (supprime l'autre)
    SE11 = ""; PARTS = null; DOUBLE = true; const pd = [];
    const z = await page(b, theme, pd);
    await z.p.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await z.p.waitForTimeout(600);
    await z.p.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); }); await z.p.waitForSelector(".art-doublon", { timeout: 10000 }).catch(() => {});
    const al = await z.p.evaluate(() => (document.querySelector(".art-doublon") || {}).innerText || "");
    ok(/12\/12\/2026/.test(al) && /2 fois/.test(al), theme + " · relevé en double : alerte claire (" + al.replace(/\n/g, " ") + ")");
    if (DOSSIER) await z.p.screenshot({ path: path.join(DOSSIER, "artema-doublon-" + theme + ".png") });
    await z.p.evaluate(() => { const b = document.querySelector("[data-art-doublon]"); if (b) { b.click(); b.disabled = false; b.click(); } }).catch(() => {});   // deux appuis pendant la suppression
    await z.p.waitForTimeout(1200);
    const sup = pd.filter(x => x.action === "supprimer");
    ok(sup.length === 1 && sup[0].ordre.n === 2, theme + " · un seul des deux relevés supprimé, le plus ancien (même si on retouche le bouton) (" + JSON.stringify(sup.map(x => x.ordre.n)) + ")");
    ok(z.err.length === 0, theme + " · 0 erreur JS (doublon) " + JSON.stringify(z.err));
    await z.ctx.close(); DOUBLE = false;
    // ✕ supprimer le point du 11/12 (relevé de ta ligne + niveau de l'indice), après confirmation ; « Annuler » ne supprime rien
    SUPPR = true; const ps = []; const y = await page(b, theme, ps);
    await y.p.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await y.p.waitForTimeout(600);
    await y.p.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); }); await y.p.waitForSelector(".art-journal", { timeout: 10000 }).catch(() => {});
    await y.p.evaluate(() => document.querySelectorAll(".art-journal").forEach(d => d.open = true));
    const croix = await y.p.evaluate(() => [...document.querySelectorAll("[data-art-sup]")].map(b => b.dataset.artSup));
    ok(croix.includes("2026-12-11") && !croix.includes("2026-12-04"), theme + " · une petite croix ✕ sur les points récents, pas sur le départ (" + croix + ")");
    let msg = ""; y.p.once("dialog", d => { msg = d.message(); d.dismiss(); }); await y.p.click('[data-art-sup="2026-12-11"]'); await y.p.waitForTimeout(500);
    ok(/Supprimer le point Artema du 11\/12\/2026/.test(msg) && !ps.length, theme + " · ✕ demande confirmation ; « Annuler » ne supprime rien");
    if (DOSSIER) { await y.p.evaluate(() => { const j = document.querySelector(".art-journal"); if (j) j.scrollIntoView({ block: "start" }); }); await y.p.screenshot({ path: path.join(DOSSIER, "artema-croix-" + theme + ".png") }); }
    y.p.once("dialog", d => d.accept()); await y.p.click('[data-art-sup="2026-12-11"]'); await y.p.waitForTimeout(1500);
    const s1 = ps.find(x => x.action === "supprimer"), s2 = ps.find(x => x.action === "artema" && x.quoi === "oublier");
    ok(s1 && s1.ordre.date === "2026-12-11" && s2 && s2.date === "2026-12-11" && ps.length === 2, theme + " · OK : supprime le relevé et le niveau du 11/12 " + JSON.stringify(ps.map(x => x.action + ":" + (x.quoi || x.ordre && x.ordre.date))));
    ok(y.err.length === 0, theme + " · 0 erreur JS (suppression) " + JSON.stringify(y.err));
    await y.ctx.close();
    // script du joueur pas encore à jour : le message dit ce qui est déjà supprimé
    VIEUX = true; const pv = []; const w = await page(b, theme, pv);
    await w.p.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await w.p.waitForTimeout(600);
    await w.p.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); }); await w.p.waitForSelector(".art-journal", { timeout: 10000 }).catch(() => {});
    await w.p.evaluate(() => document.querySelectorAll(".art-journal").forEach(d => d.open = true));
    w.p.once("dialog", d => d.accept()); await w.p.click('[data-art-sup="2026-12-11"]'); await w.p.waitForTimeout(1200);
    const tv = await w.p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
    ok(/La valeur de ta ligne est supprimée, mais pas le niveau de l'indice : ton fichier doit d'abord être mis à jour/.test(tv), theme + " · ancien script : le message dit ce qui est déjà supprimé (" + tv.trim() + ")");
    await w.ctx.close(); SUPPR = false; VIEUX = false;
  }
  await b.close();
  console.log(ko.length ? "\n❌ " + ko.length + " contrôle(s) NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
