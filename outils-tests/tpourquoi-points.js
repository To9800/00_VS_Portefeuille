/* Test (Théo, 12/12/2026) · 🧮 le POURQUOI des points de la Bourse, case par case, et ✨ les BONUS DE SAISON (Podium › Course › 📊 Détail des points)
   A. Toucher une case (un pilote, un mois) du tableau « mois par mois » → le pourquoi (« 1er : +5 · 🎯 bat le S&P 500 : +1 · 🚀 Turbo : +2 ») :
      la somme affichée = le total de la case, pour TOUS les pilotes et TOUS les mois (saison 2027 complète, et tour de chauffe 2026) ;
      toucher la même case referme ; une autre case remplace le détail.
   B. Rival secret : on ne voit QUE le sien (bloc « Bonus de saison » et cases de fin de saison) ; jamais celui d'un autre, même si les données
      en contiennent (joueur, admin en vue joueur, admin).
   C. Bonus de saison : visible en cours d'année (série) ; 🛡️ régularité seulement une fois annoncée (20/11/2027) ; rien pendant le tour de chauffe ;
      en fin de saison, « +3 ✓ » exactement pour ceux qui ont reçu les +3 ; « en fin de saison » écrit pour le rival et la régularité.
   D. Règles (appli) : la régularité dit « encore égalité : +3 chacun ».
   E. 390 px : rien ne déborde ; 0 erreur JS ; captures clair et sombre (CAPTURES=dossier).
   Fausses données uniquement (https://script.google.com/** intercepté ; pilotes inventés, montants masqués comme le vrai serveur).
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tpourquoi-points.js   (PORT=…, API_VERSUS=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", CAPT = process.env.CAPTURES || "";
const API = fs.readFileSync(process.env.API_VERSUS || __dirname + "/../../app_scripts/versus/API.js", "utf8");
const masquer = eval("(" + API.match(/function vsMasquerMontants_\(o, nomMoi\) \{[\s\S]*?\n\}\n/)[0].replace("function vsMasquerMontants_", "function") + ")");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const moisJusqua = j => { const KS = []; for (let y = 2026; y <= 2027; y++) for (let m = 1; m <= 12; m++) { const k = y * 100 + m; if (k >= 202610 && k <= j) KS.push(k); } return KS; };
function pilote(nom, base, jusqua) {
  const st = [{ v: 0, cum: 0 }, { v: 0, cum: 0 }], rows = [];
  moisJusqua(jusqua).forEach((k, i) => { const sai = [], calc = [];
    const env = [0, 1].map(e => { const prev = st[e].v; const verse = i === 0 ? base * (e ? .4 : .6) : (rnd() < .5 ? Math.round((.01 + rnd() * .02) * base) : 0);
      const val = Math.round((prev + verse) * (1 + (rnd() - .45) * .08) * 100) / 100, gain = val - prev - verse, den = prev + verse / 2;
      st[e].cum += verse; st[e].v = val; return { verse, val, gain, r: den > 0 ? gain / den : null, cum: st[e].cum, prev }; });
    env.forEach(x => sai.push(x.verse, x.val)); sai.push(null, null, null, null);
    const T = { verse: env[0].verse + env[1].verse, val: env[0].val + env[1].val, prev: env[0].prev + env[1].prev, cum: env[0].cum + env[1].cum };
    T.gain = T.val - T.prev - T.verse; T.r = T.prev + T.verse / 2 > 0 ? T.gain / (T.prev + T.verse / 2) : null;
    [T, env[0], env[1]].forEach(x => calc.push(x.verse, x.val, x.gain, x.r, x.cum)); for (let j = 0; j < 10; j++) calc.push(0);
    rows.push([k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", sai, calc]); });
  return { nom, rows };
}
/* des cartes et des pronostics variés (révélés : mois passés), pour exercer chaque morceau du pourquoi (Pari perdu → plancher à 0 compris) */
function jeuDe(jusqua) {
  const C = {}, P = {}, ids = ["turbo", "aspiration", "pluie", "pari"];
  moisJusqua(jusqua).filter(k => k >= 202701).forEach((k, i) => NOMS.forEach((n, j) => {
    const id = ids[(i + j) % 4], prec = ((C[n] || {})[k - 1] || {}).c; if (id === prec) return;   // pas deux mois de suite la même carte
    (C[n] = C[n] || {})[k] = id === "pari" ? { c: "pari", cible: NOMS[(j + 1 + i) % 5] === n ? NOMS[(j + 2) % 5] : NOMS[(j + 1 + i) % 5] } : { c: id };
    (P[n] = P[n] || {})[k] = { v: NOMS[(i * 3 + j) % 5], i: (i + j) % 2 ? "h" : "b", p: Math.round((rnd() * 6 - 2) * 10) / 10 }; }));
  return { cartes: { 2027: C }, pronos: { 2027: P } };
}
function donnees(o) {
  seed = 11;
  const KS = moisJusqua(o.jusqua), J = jeuDe(o.jusqua);
  const d = { ok: true, version: 91, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
    personnes: NOMS.map(n => pilote(n, 20000 + 90000 * rnd(), o.jusqua)),
    marche: { indices: ["S&P 500"], mois: KS.map((k, i) => [k, [0.012, -0.018, 0.004, 0.021, -0.006, 0.009][i % 6]]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: J.cartes, duels: {}, pronos: J.pronos, votes: {},
    // ⚠️ des rivaux d'AUTRES pilotes glissés exprès dans les données : l'appli ne doit jamais les montrer (le vrai serveur les masque déjà)
    rivaux: { 2027: { "Kévin": { r: "Nicolas" }, "Clément": { r: "Théo" }, "Devlin": { r: "Kévin" }, "Nicolas": { r: "Devlin" } } }, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {},
    monRival: { 2027: { r: "Clément" } }, monVote: {} };
  const m = masquer(d, "Théo"); m.session = o.admin ? { role: "admin" } : { role: "perso", nom: "Théo" }; return m;
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const rep = donnees(o);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : rep) }); });
  await p.addInitScript(o => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.bullePortrait", "1");
    localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.ecurieTeaser", "1"); localStorage.setItem("versus.chauffeFete", "202612"); localStorage.setItem("versus.revele", "209912");
    ["2026", "2027"].forEach(y => { localStorage.setItem("versus.gpVu." + y, y + "12"); localStorage.setItem("versus.baVu." + y, y + "12"); });
    if (o.adminOn) sessionStorage.setItem("versus.adminOn", "1"); if (o.vueJoueur) localStorage.setItem("versus.vueJoueur", "1"); }, { adminOn: !!o.adminOn, vueJoueur: !!o.vueJoueur });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await nettoie(p);
  return { ctx, p, err };
}
const nettoie = p => p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait, .nv-paquet, [role=dialog]").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
/** Podium › Course de la saison y, « 📊 Détail des points » ouvert */
const course = (p, y) => p.evaluate(async y => { choisirSaison(y); ETAT.podium = "gp"; ETAT.ptsOuvert = "1"; GP_ETAPE = null; GP_CHAUFFE = false; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900));
  document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait, .nv-paquet, [role=dialog]").forEach(x => x.remove()); document.documentElement.classList.remove("fige");
  const d = document.querySelector("#pts-det"); if (d) d.open = true; await new Promise(r => setTimeout(r, 300)); return !!d; }, y);
/** chaque case touchée pour de vrai : total de la case, somme des morceaux affichés, texte du détail */
const toutesLesCases = p => p.evaluate(async () => {
  const n = v => Number(String(v).replace("−", "-").replace(/[^\d+-]/g, "")), res = [];
  for (const td of [...document.querySelectorAll("td[data-pts-case]")]) {
    td.scrollIntoView({ block: "center" }); td.click(); await new Promise(r => setTimeout(r, 5));
    const box = document.getElementById("pts-pq"), parts = [...box.querySelectorAll(".pts-pq-i b")].map(b => n(b.textContent));
    res.push({ cle: td.dataset.ptsCase, total: n(td.childNodes[0].textContent), somme: parts.reduce((s, v) => s + v, 0), affTot: n((box.querySelector(".jxs-t") || {}).textContent || "NaN"),
      on: td.classList.contains("on") && td.getAttribute("aria-expanded") === "true", texte: box.textContent });
  }
  return res;
});
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  const AUTRES_RIVAUX = ["Nicolas", "Théo", "Kévin", "Devlin"];   // rivaux des autres (glissés exprès) : jamais affichés comme rival
  /* ---------- A. saison 2027 complète (10/01/2028) : chaque case, et la fin de saison ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2028-01-10T10:00:00", jusqua: 202712 });
    ok(await course(p, 2027), "A · Podium › Course 2027 : « 📊 Détail des points » présent");
    // calcul : la somme des morceaux = le total, pour chaque pilote et chaque mois (2027 et le tour de chauffe 2026)
    const calc = await p.evaluate(() => [2027, 2026].map(y => { const c = championnat(y), bad = []; let n = 0, morceaux = new Set();
      c.mois.forEach(m => m.l.forEach(x => { n++; const P = pourquoiPoints(m, x, "Théo"), s = P.reduce((a, z) => a + z.v, 0); P.forEach(z => morceaux.add(z.ico)); if (s !== x.p) bad.push(m.k + "|" + x.nom + " : " + s + " ≠ " + x.p); }));
      return { y, n, mois: c.mois.length, bad, morceaux: [...morceaux].join(" "), complete: c.complete }; }));
    calc.forEach(r => ok(r.n > 0 && !r.bad.length, "A · " + r.y + " : somme du pourquoi = total pour les " + r.n + " cases (" + r.mois + " mois)" + (r.bad.length ? " : " + r.bad.slice(0, 3).join(" ; ") : "")));
    ok(["🏁", "🎯", "🎲", "🔥", "🔮", "😈", "🛡️"].every(e => calc[0].morceaux.includes(e)) && calc[0].complete, "A · la saison d'essai exerce les morceaux (place, 🎯, cartes, série, pronostic, rival, régularité) : " + calc[0].morceaux);
    // à l'écran : toucher chaque case
    const C = await toutesLesCases(p);
    ok(C.length === calc[0].n, "A · toutes les cases se touchent (" + C.length + "/" + calc[0].n + ")");
    const faux = C.filter(z => z.somme !== z.total || z.affTot !== z.total || !z.on);
    ok(C.length && !faux.length, "A · à l'écran, pour chaque case : somme des morceaux affichés = total de la case = total du détail" + (faux.length ? " : " + faux.slice(0, 3).map(z => z.cle + " " + z.somme + "/" + z.total).join(" ; ") : ""));
    // cas rares, vérifiés sur une ligne fabriquée : Pari perdu par le dernier (le mois remonte à 0), rival gagné (nommé pour moi seulement)
    const rare = await p.evaluate(() => { const m = championnat(2027).mois[1], tx = P => P.map(z => z.ico + " " + z.t + " : " + z.v).join(" · "), s = P => P.reduce((a, z) => a + z.v, 0);
      const plancher = { nom: "Nicolas", rg: 5, base: 0, mult: 1, bonus: 0, dernier: true, carte: { id: "pari", gain: -1, cible: "Kévin" }, p: 0 };
      const rival = { nom: "Kévin", rg: 2, base: 3, mult: 1, bonus: 1, p: 7, rival: "Nicolas" }, P1 = pourquoiPoints(m, plancher, "Théo"), P2 = pourquoiPoints(m, rival, "Théo"), P3 = pourquoiPoints(m, rival, "Kévin");
      return { t1: tx(P1), s1: s(P1), t2: tx(P2), s2: s(P2), t3: tx(P3) }; });
    ok(rare.s1 === 0 && /🛟 un mois ne descend jamais sous 0 : 1/.test(rare.t1), "A · Pari perdu par le dernier : « " + rare.t1 + " » = 0");
    ok(rare.s2 === 7 && /devant son rival secret, en fin de saison : 3/.test(rare.t2) && !/Nicolas/.test(rare.t2) && /devant ton rival secret \(Nicolas\)/.test(rare.t3), "A · rival gagné : nommé pour lui seul (« " + rare.t3 + " »), jamais pour un autre (« " + rare.t2 + " »)");
    const ex = C.find(z => /^202702\|/.test(z.cle)); console.log("   exemple : " + (ex ? ex.texte : "—"));
    // rival : le mien nommé, celui des autres jamais
    const dec = C.filter(z => /^202712\|/.test(z.cle));
    const decMoi = dec.find(z => /\|Théo$/.test(z.cle)), decAutres = dec.filter(z => !/\|Théo$/.test(z.cle));
    ok(!decMoi || !/😈/.test(decMoi.texte) || /devant ton rival secret \(Clément\), en fin de saison/.test(decMoi.texte), "A · ma case de décembre : « devant ton rival secret (Clément), en fin de saison » s'il est gagné");
    ok(decAutres.every(z => !/😈/.test(z.texte) || /devant son rival secret, en fin de saison : \+3/.test(z.texte) && !/rival secret \(/.test(z.texte)), "A · cases de décembre des autres : « devant son rival secret », sans nom");
    ok(dec.some(z => /🛡️ régularité, en fin de saison : \+3/.test(z.texte)), "A · « 🛡️ régularité, en fin de saison : +3 » dans une case de décembre");
    // toucher la même case referme ; une autre remplace
    const ferme = await p.evaluate(async () => { const t = [...document.querySelectorAll("td[data-pts-case]")]; t[0].click(); await new Promise(r => setTimeout(r, 20)); t[1].click(); await new Promise(r => setTimeout(r, 20));
      const un = document.querySelectorAll("td[data-pts-case].on").length === 1 && t[1].classList.contains("on"); t[1].click(); await new Promise(r => setTimeout(r, 20));
      return { un, vide: document.getElementById("pts-pq").innerHTML === "", aucun: !document.querySelector("td[data-pts-case].on") }; });
    ok(ferme.un && ferme.vide && ferme.aucun, "A · une seule case ouverte à la fois ; toucher la même case referme le détail");
    // bonus de saison en fin de saison
    const bs = await p.evaluate(() => { const c = championnat(2027), der = c.mois[c.mois.length - 1], b = document.getElementById("pts-bs");
      const gagnants = der.l.filter(x => x.regul !== undefined).map(x => x.nom).sort();
      const coches = b ? [...b.querySelectorAll("tbody tr")].filter(tr => /\+3 ✓/.test(tr.textContent)).map(tr => tr.cells[0].textContent.trim()).sort() : null;
      return { txt: b ? b.textContent : "", gagnants, coches, riv: (b && b.querySelector(".pts-bs-riv") || {}).textContent || "" }; });
    ok(/attribués/.test(bs.txt) && JSON.stringify(bs.gagnants) === JSON.stringify(bs.coches), "A · fin de saison : « +3 ✓ » régularité exactement pour " + bs.gagnants.join(", ") + " (affiché : " + (bs.coches || []).join(", ") + ")");
    ok(/Ton rival secret : Clément/.test(bs.riv) && /(Tu as fini devant lui : \+3 ✓|pas de \+3)/.test(bs.riv), "A · mon rival en fin de saison : « " + bs.riv + " »");
    // joueur SANS relevé en décembre : ses +3 de fin de saison restent cochés (lus dans finSaison, pas dans sa case de décembre)
    const abs = await p.evaluate(() => { const c = championnat(2027), der = c.mois[c.mois.length - 1], moi = quiEcurie();
      const g = c.finSaison.regul.slice().sort(), sansDec = Object.assign({}, c, { mois: c.mois.slice(0, -1).concat([Object.assign({}, der, { l: der.l.filter(x => !g.includes(x.nom) && x.nom !== moi) })]) });
      const d = document.createElement("div"); d.innerHTML = htmlBonusSaison(sansDec, 2027);
      const coches = [...d.querySelectorAll("tbody tr")].filter(tr => /\+3 ✓/.test(tr.textContent)).map(tr => tr.cells[0].textContent.trim()).sort();
      const riv = (d.querySelector(".pts-bs-riv") || {}).textContent || "";
      return { g, coches, rivOk: !!c.finSaison.rival[moi] === /Tu as fini devant lui : \+3 ✓/.test(riv), riv }; });
    ok(abs.g.length && JSON.stringify(abs.g) === JSON.stringify(abs.coches) && abs.rivOk, "A · sans relevé en décembre : régularité « +3 ✓ » toujours pour " + abs.g.join(", ") + " (affiché : " + abs.coches.join(", ") + ") et rival juste (« " + abs.riv + " »)");
    await capt(p, "fin-saison-2027", "202712|Théo");
    errs.push(...err); await ctx.close(); }
  /* ---------- B/C. en cours d'année : joueur, admin en vue joueur, admin ---------- */
  for (const cas of [{ tag: "joueur", o: {} }, { tag: "admin en vue joueur", o: { admin: true, adminOn: true, vueJoueur: true } }, { tag: "admin (mode admin)", o: { admin: true, adminOn: true } }]) {
    const { ctx, p, err } = await page(b, Object.assign({ quand: "2027-06-10T10:00:00", jusqua: 202705 }, cas.o));
    await course(p, 2027);
    const r = await p.evaluate(() => { const b = document.getElementById("pts-bs"); return { moi: moiVrai(), b: !!b, txt: b ? b.textContent : "", riv: b ? [...b.querySelectorAll(".pts-bs-riv")].map(e => e.textContent) : [],
      th: b ? [...b.querySelectorAll("thead th")].map(e => e.textContent) : [], lignes: b ? b.querySelectorAll("tbody tr").length : 0 }; });
    ok(r.b && r.lignes === 5, cas.tag + " · juin 2027 : bloc « ✨ Bonus de saison » visible, une ligne par pilote (" + r.lignes + ")");
    ok(r.th.join("|") === "Pilote|🔥 Série|🛡️ Régularité", cas.tag + " · juin 2027 : 🔥 série et 🛡️ régularité visibles toute l'année (Théo, 15/12) : " + r.th.join(" | "));
    ok(r.riv.length === 1 && /^😈 Ton rival secret : Clément \(toi seul le vois\)\. Aujourd'hui tu es (devant|derrière) lui/.test(r.riv[0]) && /\+3 en fin de saison si tu finis devant lui/.test(r.riv[0]), cas.tag + " · seulement MON rival (" + r.moi + ") : « " + (r.riv[0] || "") + " »");
    const autres = AUTRES_RIVAUX.filter(n => n !== "Clément");
    ok(r.riv.every(t => autres.every(n => !t.includes(n))) && !/rival de |son rival/.test(r.txt), cas.tag + " · aucun rival d'un autre pilote dans le bloc");
    const C = await toutesLesCases(p);
    ok(C.length > 0 && C.every(z => z.somme === z.total) && C.every(z => !/😈/.test(z.texte)), cas.tag + " · en cours d'année : " + C.length + " cases justes, aucun rival dans les cases");
    ok(/🔥 Série : \+1 à chaque 3e mois d'affilée/.test(r.txt) && /Rival : \+3 en fin de saison/.test(r.txt) && !/montant|€/.test(r.txt), cas.tag + " · notes : série, « rival : +3 en fin de saison », jamais un montant");
    if (cas.tag === "joueur") await capt(p, "juin-2027", "202705|Théo");
    errs.push(...err); await ctx.close();
  }
  /* ---------- C. 25/11/2027 : la régularité est annoncée → sa colonne et « en tête » ; règles : égalité ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-11-25T10:00:00", jusqua: 202710 });
    await course(p, 2027);
    const r = await p.evaluate(() => { const c = championnat(2027), b = document.getElementById("pts-bs"), noms = c.classement;
      const R = {}; noms.forEach(n => R[n] = { d: c.mois.filter(m => m.l.some(z => z.nom === n && z.dernier)).length, pos: c.mois.filter(m => m.l.some(z => z.nom === n && z.r > 0)).length });
      const dMin = Math.min(...noms.map(n => R[n].d)), pMax = Math.max(...noms.filter(n => R[n].d === dMin).map(n => R[n].pos)), attendu = noms.filter(n => R[n].d === dMin && R[n].pos === pMax).sort();
      const vus = b ? [...b.querySelectorAll("tbody tr")].filter(tr => /en tête/.test(tr.textContent)).map(tr => tr.cells[0].textContent.trim()).sort() : [];
      const box = document.createElement("div"); box.innerHTML = htmlRegles(true);
      return { th: b ? [...b.querySelectorAll("thead th")].map(e => e.textContent) : [], attendu, vus, txt: b ? b.textContent : "", regles: box.textContent }; });
    ok(r.th.join("|") === "Pilote|🔥 Série|🛡️ Régularité", "novembre 2027 : colonnes " + r.th.join(" | "));
    ok(r.attendu.length && JSON.stringify(r.attendu) === JSON.stringify(r.vus), "novembre 2027 : « en tête » de la régularité = le moins souvent dernier puis le plus de mois positifs (" + r.vus.join(", ") + ")");
    ok(/Régularité : \+3 en fin de saison à qui a fini le moins souvent dernier ; départage : le plus de mois positifs ; encore égalité : \+3 chacun/.test(r.txt), "novembre 2027 : note de la régularité (fin de saison, départage, égalité)");
    ok(/en fin de saison : le moins souvent dernier \(puis le plus de mois positifs ; encore égalité : \+3 chacun\)/.test(r.regles), "règles de l'appli : régularité « en fin de saison … encore égalité : +3 chacun »");
    ok(/devant lui en fin de saison/.test(r.regles), "règles de l'appli : rival « devant lui en fin de saison »");
    await capt(p, "novembre-2027", "202710|Théo");
    errs.push(...err); await ctx.close(); }
  /* ---------- tour de chauffe (15/12/2026) : le pourquoi marche, pas de bonus de saison ---------- */
  { const d = { quand: "2026-12-15T10:00:00", jusqua: 202612 };
    const { ctx, p, err } = await page(b, Object.assign({}, d, { quand: "2027-01-05T10:00:00" }));
    await course(p, 2026);
    const C = await toutesLesCases(p), bs = await p.evaluate(() => !!document.getElementById("pts-bs"));
    ok(C.length > 0 && C.every(z => z.somme === z.total), "tour de chauffe : " + C.length + " cases, somme = total (ancien barème)");
    ok(!bs, "tour de chauffe : pas de bloc « Bonus de saison » (rien ne compte)");
    errs.push(...err); await ctx.close(); }
  ok(!errs.length, "0 erreur JS" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);

  /** E. 390 px : rien ne déborde ; captures clair et sombre, une case ouverte, le bloc des bonus visible */
  async function capt(p, nom, cle) {
    const deb = await p.evaluate(cle => { const td = document.querySelector('td[data-pts-case="' + cle + '"]'); if (td && !td.classList.contains("on")) td.click();
      const W = document.documentElement.clientWidth, hors = [...document.querySelectorAll("#pts-det *")].filter(e => { if (e.closest(".scroll-x")) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); });
      const s = [...document.querySelectorAll("#pts-det .scroll-x")].filter(x => x.scrollWidth > x.clientWidth + 1).length;
      return { hors: hors.map(e => e.className || e.tagName).slice(0, 4), s }; }, cle);
    ok(!deb.hors.length, nom + " · 390 px : rien ne dépasse de l'écran dans le détail des points" + (deb.hors.length ? " : " + deb.hors.join(", ") : "") + (deb.s ? " (" + deb.s + " tableau(x) défilant(s))" : ""));
    if (!CAPT) return; fs.mkdirSync(CAPT, { recursive: true });
    for (const sc of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme: sc }); await p.waitForTimeout(250);
      for (const [suf, sel] of [["case", "#pts-pq"], ["bonus", "#pts-bs"]]) {
        await nettoie(p); await p.evaluate(sel => { document.querySelectorAll("#pts-det .scroll-x").forEach(x => x.scrollLeft = 0); const e = document.querySelector(sel); if (e) { const y = e.getBoundingClientRect().top + scrollY - (sel === "#pts-pq" ? 330 : 120); scrollTo(0, Math.max(0, y)); } }, sel); await p.waitForTimeout(200);
        await p.screenshot({ path: path.join(CAPT, nom + "-" + suf + "-" + (sc === "light" ? "clair" : "sombre") + ".png") });
      }
    }
    await p.emulateMedia({ colorScheme: "light" });
  }
})();
