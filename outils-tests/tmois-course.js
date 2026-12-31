/* Test (05/12/2026, demandé par Théo) · 🏁 LA RANGÉE DES MOIS DE LA COURSE (.gp-mois, js/4-grandprix.js) en vue joueur, aux dates 31/12/2026,
   1/1/2027, 31/1, 1/2 et 15/2/2027 :
   · elle s'ouvre par défaut sur le MOIS EN COURS dès qu'il commence (puce allumée = le mois du jour ; « 🔥 Chauffe » en décembre) ;
   · les mois à venir n'ont pas de puce et ne dévoilent ni leur carte peinte (img/cartes/…) ni leur univers avant leur 1er ;
   · (cas à part) le 1er février, la course de janvier qui vient d'être courue et pas encore regardée passe d'abord (règle d'avant, gardée) ;
   0 erreur JS ; captures 390 px clair et sombre (CAPTURES=…). Fausses données uniquement (serveur Google intercepté, pilotes inventés de tcourse2.js).
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tmois-course.js   (PORT=…, API_VERSUS=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "mois-course");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const API = fs.readFileSync(process.env.API_VERSUS || __dirname + "/../../app_scripts/versus/API.js", "utf8");
const masquer = eval("(" + API.match(/function vsMasquerMontants_\(o, nomMoi\) \{[\s\S]*?\n\}\n/)[0].replace("function vsMasquerMontants_", "function") + ")");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function pilote(nom, base, jusqua) {
  const KS = []; for (let y = 2025; y <= 2027; y++) for (let m = 1; m <= 12; m++) { const k = y * 100 + m; if (k <= jusqua) KS.push(k); }
  const st = [{ v: 0, cum: 0 }, { v: 0, cum: 0 }], rows = [];
  KS.forEach((k, i) => { const sai = [], calc = [];
    const env = [0, 1].map(e => { const prev = st[e].v; const verse = i === 0 ? base * (e ? .4 : .6) : (rnd() < .6 ? Math.round((.01 + rnd() * .02) * base) : 0);
      const val = Math.round((prev + verse) * (1 + (rnd() - .45) * .08) * 100) / 100, gain = val - prev - verse, den = prev + verse / 2;
      st[e].cum += verse; st[e].v = val; return { verse, val, gain, r: den > 0 ? gain / den : null, cum: st[e].cum, prev }; });
    env.forEach(x => sai.push(x.verse, x.val)); sai.push(null, null, null, null);
    const T = { verse: env[0].verse + env[1].verse, val: env[0].val + env[1].val, prev: env[0].prev + env[1].prev, cum: env[0].cum + env[1].cum };
    T.gain = T.val - T.prev - T.verse; T.r = T.prev + T.verse / 2 > 0 ? T.gain / (T.prev + T.verse / 2) : null;
    [T, env[0], env[1]].forEach(x => calc.push(x.verse, x.val, x.gain, x.r, x.cum)); for (let j = 0; j < 10; j++) calc.push(0);
    rows.push([k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", sai, calc]); });
  return { nom, rows };
}
const ECURIES = { "Théo": { equip: { livree: "rouge", numero: 7 } }, "Kévin": { equip: { livree: "bleu", numero: 44 } }, "Clément": { equip: { numero: 3 } }, "Devlin": { equip: { numero: 16 } } };
function donnees(moi, jusqua) {
  seed = 7;
  const KS = []; for (let y = 2025; y <= 2027; y++) for (let m = 1; m <= 12; m++) { const k = y * 100 + m; if (k <= jusqua) KS.push(k); }
  const d = { ok: true, version: 91, genere: "2027-01-01T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
    personnes: NOMS.map(n => pilote(n, n === moi ? 5e6 : 20000 + 90000 * rnd(), jusqua)),
    marche: { indices: ["S&P 500"], mois: KS.map(k => [k, .004]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ECURIES, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
  const m = masquer(d, moi); m.session = { role: "perso", nom: moi }; return m;
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const rep = donnees("Théo", o.jusqua);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : rep) }); });
  await p.addInitScript(o => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.bullePortrait", "1");
    localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.ecurieTeaser", "1"); localStorage.setItem("versus.chauffeFete", "202612");
    if (o.ficheVue) localStorage.setItem("versus.ficheVue", "1");
    ["2026", "2027"].forEach(y => { localStorage.setItem("versus.gpVu." + y, y + "12"); localStorage.setItem("versus.baVu." + y, y + "12"); }); }, { ficheVue: !!o.ficheVue });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await nettoie(p);
  return { ctx, p, err };
}
const w = (p, t) => p.waitForTimeout(t);
const nettoie = p => p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
const podium = (p, o, y) => p.evaluate(async ([o, y]) => { if (y) choisirSaison(y); ETAT.podium = o; GP_ETAPE = null; GP_CHAUFFE = false; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900));
  document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); await new Promise(r => setTimeout(r, 400)); }, [o, y || 0]);
const puces = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .gp-mois button")].map(b => ({ t: b.textContent.trim(), on: b.getAttribute("aria-pressed") === "true", ch: b.hasAttribute("data-gpch") })));
/** ce que la page montre de chaque mois de 2027 : son circuit, sa carte peinte et son univers (lus dans le code de l'appli) */
const MOIS_TXT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
  const CAS = [
    { tag: "31/12/2026", quand: "2026-12-31T20:00:00", jusqua: 202611, y: 0, k: 202612 },
    { tag: "1/1/2027", quand: "2027-01-01T10:00:00", jusqua: 202612, y: 2027, k: 202701 },
    { tag: "31/1/2027", quand: "2027-01-31T20:00:00", jusqua: 202612, y: 2027, k: 202701 },
    { tag: "1/2/2027", quand: "2027-02-01T10:00:00", jusqua: 202701, y: 2027, k: 202702 },
    { tag: "15/2/2027", quand: "2027-02-15T10:00:00", jusqua: 202701, y: 2027, k: 202702 },
    { tag: "1/2/2027 (janvier pas encore regardé)", quand: "2027-02-01T10:00:00", jusqua: 202701, y: 2027, k: 202702, pasVu: true } ];
  for (const cas of CAS) {
    for (const sombre of [false, true]) {
      if (sombre && cas.pasVu) continue;
      const cartes = [], { ctx, p, err } = await (async () => { const o = await page(b, Object.assign({ sombre }, cas)); return o; })();
      p.on("request", r => { const m = /img\/cartes\/([\w-]+)\.webp/.exec(r.url()); if (m) cartes.push(m[1]); });
      if (cas.pasVu) await p.evaluate(() => { localStorage.removeItem("versus.gpVu.2027"); });
      await podium(p, "gp", cas.y); await w(p, 600);
      const pu = await puces(p), tag = cas.tag + (sombre ? " (sombre)" : " (clair)");
      const info = await p.evaluate(K => { const l = []; for (let k = 202701; k <= 202712; k++) { const ci = circuitDe(k), G = GPS[ci] || {}; l.push({ k, ci, peint: ((Piste.TRACES[ci] || {}).peint) || "", nom: G.gp || "", univers: G.ville || "" }); }
        // le calendrier (#gp-calend) liste les 12 circuits depuis le 1/1 (« Les 12 circuits sont dévoilés ») : on regarde la rangée et la course du mois
        return { l, txt: [...document.querySelectorAll("#v-trophees .gp-mois, #v-trophees .gp-h, #v-trophees .gp-piste")].map(e => e.innerText).join(" "), sk: (document.querySelector("#v-trophees .gp-h .s-k") || {}).textContent || "" }; }, cas.k);
      const on = pu.filter(x => x.on), MC = MOIS_TXT[cas.k % 100 - 1] + " " + String(cas.k).slice(2, 4);
      if (cas.k === 202612) ok(pu.length === 1 && pu[0].t === "🔥 Chauffe" && pu[0].on, tag + " : une seule puce, « 🔥 Chauffe », allumée (aucun mois de 2027)", pu);
      else if (cas.pasVu) ok(on.length === 1 && on[0].t.indexOf("janv. 27") >= 0, tag + " : la course de janvier, courue et pas encore regardée, passe d'abord (puis février)", pu);
      else ok(on.length === 1 && on[0].t.indexOf(MC) >= 0 && !on[0].ch, tag + " : la rangée s'ouvre sur le mois en cours (« " + MC + " »)", pu);
      const futurs = info.l.filter(x => x.k > cas.k);
      ok(!pu.some(x => futurs.some(f => x.t.indexOf(MOIS_TXT[f.k % 100 - 1] + " " + String(f.k).slice(2, 4)) >= 0)), tag + " : aucune puce pour un mois à venir", pu.map(x => x.t));
      const peintsFuturs = futurs.map(f => f.peint).filter(c => c && !info.l.some(x => x.k <= cas.k && x.peint === c));
      ok(!cartes.some(c => peintsFuturs.indexOf(c) >= 0), tag + " : aucune carte peinte d'un mois à venir n'est chargée", { cartes, peintsFuturs });
      const univFuturs = futurs.flatMap(f => [f.univers, f.nom]).filter(u => u && !info.l.some(x => x.k <= cas.k && (x.univers === u || x.nom === u)));
      ok(!univFuturs.some(u => info.txt.indexOf(u) >= 0), tag + " : ni le nom ni l'univers d'un mois à venir dans la rangée ou la course du mois", univFuturs.filter(u => info.txt.indexOf(u) >= 0));
      ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), tag + " : 390 px sans débordement");
      ok(!err.length, tag + " : 0 erreur JS", err);
      if (!cas.pasVu) { await p.evaluate(() => { const r = document.querySelector("#v-trophees .gp-mois"); if (r) r.scrollIntoView({ block: "center" }); }); await w(p, 300);
        const r = await p.evaluate(() => { const e = document.querySelector("#v-trophees .gp-mois"); if (!e) return null; const q = e.getBoundingClientRect(); return { x: 0, y: Math.max(0, q.top - 120), width: innerWidth, height: Math.min(innerHeight, q.height + 200) }; });
        if (r) await p.screenshot({ path: DOSSIER + "/rangee-mois-" + cas.quand.slice(0, 10) + (sombre ? "-sombre" : "-clair") + ".png", clip: r }); }
      await ctx.close(); } }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
