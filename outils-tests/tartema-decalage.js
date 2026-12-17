/* Test (11/12/2026, Théo : « je suis moins en négatif alors que l'indice a baissé ») · la valeur d'une part, publiée SANS date et avec retard,
   est rangée à la séance d'avant (week-ends sautés) : courbe, tableau « Mes points » (petite date « séance du »), « depuis le ».
   Ce qui est saisi ne change pas. Aucune vraie donnée : serveur Google intercepté, chiffres inventés.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tartema-decalage.js  (CAPTURES=dossier pour les images) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, L = +process.env.LARGEUR || 390;   // LARGEUR=360 : le plus petit téléphone
let CAS = "jan", QUAND = "2026-12-21", SANS_INI = false, GEN = null;
const AR = () => GEN ? GEN.ar : ({ suivi: true, initial: SANS_INI ? null : 1305.12, actuel: 1268.31, date: "2026-12-21", histo: [["2026-12-04", 1305.12], ["2026-12-15", 1275], ["2026-12-16", 1270], ["2026-12-17", 1299.39], ["2026-12-18", 1268.31], ["2026-12-21", 1268.31]] });
const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021 }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
const moi = () => ({ ok: true, version: 13, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 50000, apports: 48000, gain: 2000, gainPct: 0.04, epargne: 10000 }, indices: [],
  enveloppes: [{ nom: "PEA", type: "env", valeur: 20000, gain: 300, gainPct: 0.01, twr: 0.01 }, { nom: "Assurance-vie", type: "env", valeur: 30090, gain: 90, gainPct: 0.003, twr: 0.003 }],
  groupes: [], fiscalite: [], epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }, { nom: "Total épargne", solde: 10000 }],
  supports: sup, histoAV: { dates: [], ordres: GEN ? GEN.ordres : [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-12-16", "Relevé", "ARTEMA", 10060], ["2026-12-17", "Relevé", "ARTEMA", 10060], ["2026-12-18", "Relevé", "ARTEMA", 10155], ["2026-12-21", "Relevé", "ARTEMA", 10150]] }, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [
    { nom: "Artema : niveau initial de l'indice", derniere: "saisi", prochaine: "", statut: "✓ Fait" },
    { nom: "Artema : niveau actuel de l'indice", derniere: "2026-12-04", prochaine: "2027-12-01", statut: CAS === "dec" ? "⚠ À faire" : "✓ À jour" },
    { nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-12-04", prochaine: CAS === "dec" ? "2027-12-01" : "2027-01-01", statut: "⚠ À faire" }],
    taux: { livretA: 0.017, ldds: 0.017, lep: 0.025 }, fondsEuros: {}, artema: AR(), appart: null },
  prets: null, alertes: [], perfLignes: null, historique: null, ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop." }], actifs: [], journal: [] }, signal: null });
const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function page(b, theme, posts) {
  const ctx = await b.newContext({ viewport: { width: L, height: 844 }, serviceWorkers: "block", colorScheme: theme === "sombre" ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(QUAND + "T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const d = r.request().postData() || "";
    if (/FAUXMOI/.test(r.request().url()) && !/"action":"data"/.test(d) && r.request().method() === "POST") { posts.push(JSON.parse(d)); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) }); }
    return r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi() : versus) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "c"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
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
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const [theme, mode] of [["clair", "base"], ["sombre", "base"], ["clair", "verif"], ["sombre", "verif"]]) {
    GEN = mode === "verif" ? genere() : null; QUAND = GEN ? GEN.quand : "2026-12-21";
    const { p, ctx, err } = await page(b, theme, []);
    await p.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(600);
    await p.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); });
    await p.waitForFunction(() => document.querySelector("#art-courbe svg"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      document.querySelectorAll(".art-journal").forEach(d => d.open = true);
      const svg = document.querySelector("#art-courbe svg"); if (!svg) return null;
      const cx = [...svg.querySelectorAll("circle[data-k]")].map(c => +c.getAttribute("cx")), ux = [...svg.querySelectorAll("rect[data-u]")].map(c => +c.dataset.cx);
      const t = [...svg.querySelectorAll("rect[data-u] title")].map(x => x.textContent);
      const rows = [...document.querySelectorAll(".art-jt tr")].slice(1).map(tr => tr.innerText.replace(/\s+/g, " "));
      const dep = (document.querySelector(".art-depuis") || {}).innerText || "";
      return { cx, ux, t, rows, dep, aide: (document.querySelector(".art-journal") || {}).textContent || "" };
    });
    if (!r) { ok(false, theme + " · écran Artema et sa courbe"); await ctx.close(); continue; }
    if (mode === "verif") {
      const v = r.aide.match(/🔍[^\n]*/) || [""];
      ok(/Sur tes 11 points, la part suit le mieux l'indice avec 1 jour de retard en plus/.test(r.aide), theme + " · 🔍 11 points (le 1er, avant le 1er indice, n'est plus montré) : 1 jour trouvé (" + v[0] + ")");
      if (theme === "clair") {
        const ch = await p.evaluate(() => [...document.querySelectorAll("[data-art-dec]")].map(b => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : "")).join(" "));
        ok(ch === "0 j 1 j ✓* 2 j", "🔍 trois petits boutons 0 / 1 ✓ / 2, 1 choisi par défaut (" + ch + ")");
        await p.evaluate(() => document.querySelector('[data-art-dec="2"]').click()); await p.waitForTimeout(500);
        const apres = await p.evaluate(() => ({ pref: JSON.parse(localStorage.getItem("versus.moi.pref") || "{}").artDec, ouvert: !!(document.querySelector(".art-journal") || {}).open,
          note: (document.querySelector(".art-journal") || {}).textContent || "" }));
        ok(apres.pref === 2 && apres.ouvert && /part : 2 séances avant/.test(apres.note), "🔍 un clic sur « 2 j » : retenu, « Mes points » reste ouvert, la note suit");
        await p.evaluate(() => document.querySelector('[data-art-dec="1"]').click()); await p.waitForTimeout(400);
      }
    }
    if (theme === "clair" && mode === "base") {
      // indices : 04, 08, 09, 10, 11, 14 → cx[0..5] ; parts saisies le 09, 10, 11, 14 → rangées au 08, 09, 10, 11
      // indice saisi le 08, 09, 10, 11, 14 → séances 07, 08, 09, 10, 11 (Natixis : niveau de la veille) ; le départ du 04 reste au 04
      // part saisie le 09, 10, 11, 14 → séances 07, 08, 09, 10 (une séance de plus)
      ok(Math.abs(r.ux[0] - r.cx[0]) < 0.2 && Math.abs(r.ux[1] - r.cx[1]) < 0.2 && Math.abs(r.ux[2] - r.cx[2]) < 0.2, "courbe : la part saisie le 18/12 est sur la même séance (16/12) que l'indice saisi le 17/12");
      ok(Math.abs(r.ux[3] - r.cx[3]) < 0.2, "week-end sauté : la part saisie le lundi 21/12 est sur le jeudi 17/12, comme l'indice saisi le vendredi 18/12");
      ok(/séance du 16\/12/.test(r.t[2]), "détail du carré : « Valeur d'une part (séance du 16/12) » (" + r.t[2] + ")");
      const l11 = r.rows.find(x => /^18\/12/.test(x)) || "", l14 = r.rows.find(x => /^21\/12/.test(x)) || "", l04 = r.rows.find(x => /^04\/12/.test(x)) || "";
      ok(/1\s?268,31 séance 17\/12/.test(l11) && /séance 18\/12/.test(l14), "Mes points : sous l'indice, la séance de la veille (" + l11 + " | " + l14 + ")");
      ok(/€ séance 16\/12/.test(l11) && /€ séance 17\/12/.test(l14), "Mes points : sous la part, une séance de plus");
      ok(/^04\/12 ?départ ?1\s?305,12 ?100\s?% ?100\s?€/.test(l04), "le 4 déc. est la ligne « départ » de « Mes points » (1 305,12 · 100 % · 100 €) (" + l04 + ")");
      ok(/le « au … » de Natixis/.test(r.aide) && /part : une séance avant/.test(r.aide), "Mes points : la note ¹ explique les deux décalages");
      ok(/Vérification du retard dans 6 points/.test(r.aide), "🔍 avant 10 points : une seule petite ligne « dans 6 points »");
      ok(r.dep === "", "plus de ligne « Décembre » sur la fiche (le bilan est dans 📅 Mois par mois)");
    }
    ok(!err.length, theme + " · 0 erreur JS " + JSON.stringify(err));
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && ![...document.querySelectorAll("#v-moi .art-carte, #v-moi .art-carte *")].some(e => e.getBoundingClientRect().width && e.getBoundingClientRect().right > innerWidth + 0.5)), theme + " · pas de débordement à " + L + " px");
    if (DOSSIER) {
      await p.evaluate(() => { document.querySelectorAll("[aria-modal=true], .revel").forEach(e => e.remove()); document.querySelectorAll("*").forEach(e => { const st = getComputedStyle(e); if (st.position === "fixed" && e.offsetHeight > 400) e.remove(); }); const d = document.querySelector(".art-journal"); if (d) d.open = true; document.querySelectorAll(".revel, .toast, [class*=portrait]").forEach(e => { if (e.closest("#art-courbe, .art-journal")) return; if (/Fais ton portrait/.test(e.innerText || "")) e.remove(); }); [...document.querySelectorAll("div")].filter(e => /^\s*👤 Fais ton portrait/.test(e.innerText || "") && e.querySelector("button")).slice(-1).forEach(e => e.remove()); const c = document.querySelector("#art-courbe"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -70); } });
      await p.setViewportSize({ width: L, height: 1150 }); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(DOSSIER, "artema-decalage-" + L + "-" + mode + "-" + theme + ".png") });
    }
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
