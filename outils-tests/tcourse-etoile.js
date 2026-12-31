/* Test (Théo, 15/12/2026) · ★ 🏁 Bourse › Course : le classement compact avec le détail des points DANS la ligne touchée (maquette validée)
   A. Ordre : carte en direct → 🏆 classement → 📈 courbe → 📊 Mois par mois et 📅 Calendrier repliés ; retirés : paragraphe de règles, barème,
      « Touche un pilote… », tableau des bonus de tout le monde, pastilles de noms sous la courbe (le prénom est au bout de chaque courbe).
   B. Points : ceux de l'appli (championnat, pourquoiPoints) ; pour chaque pilote et chaque mois révélé : somme du pourquoi = total du mois.
   C. Une seule ligne ouverte à la fois ; sa courbe ressort ; 😈 rival secret seulement sur MA ligne ; jamais un montant.
   D. Rien avant sa date : seulement les mois révélés (pas le mois en cours), rideau tant que la course n'est pas vue ; tour de chauffe ; fin de saison.
   E. 390 px clair et sombre : rien ne déborde, cibles ≥ 44 px ; ordinateur 1366 px ; 0 erreur JS.
   Fausses données uniquement (https://script.google.com/** intercepté). Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tcourse-etoile.js   (PORT=…, API_VERSUS=…, CAPTURES=…) */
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
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const rep = donnees(o);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : rep) }); });
  await p.addInitScript(o => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.bullePortrait", "1");
    localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.ecurieTeaser", "1"); localStorage.setItem("versus.chauffeFete", "202612"); localStorage.setItem("versus.revele", "209912"); for (let k = 202701; k <= 202712; k++) localStorage.setItem("versus.piegeMois." + k, "1");
    ["2026", "2027"].forEach(y => { localStorage.setItem("versus.gpVu." + y, o.vu && o.vu[y] ? String(o.vu[y]) : y + "12"); localStorage.setItem("versus.baVu." + y, y + "12"); });
    if (o.adminOn) sessionStorage.setItem("versus.adminOn", "1"); if (o.vueJoueur) localStorage.setItem("versus.vueJoueur", "1"); }, { adminOn: !!o.adminOn, vueJoueur: !!o.vueJoueur, vu: o.vu || null });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await nettoie(p);
  return { ctx, p, err };
}
const nettoie = p => p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait, .nv-paquet, [role=dialog]").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
/** Podium › Course de la saison y (étape par défaut) */
const course = (p, y) => p.evaluate(async y => { choisirSaison(y); ETAT.podium = "gp"; GP_ETAPE = null; GP_CHAUFFE = false; CS_OUVERT = ""; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900));
  document.querySelectorAll(".revel, .regles, .tuto, .ba, .av-ov, .af3d, .fc-voile, .bulle-portrait, .nv-paquet, .nv-bulle, [role=dialog]").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); }, y);
/** ouvre chaque ligne, touche chaque mois : ce qui est affiché comparé au calcul de l'appli */
const toutesLesLignes = p => p.evaluate(async () => {
  const n = v => Number(String(v).replace("−", "-").replace(/[^\d+-]/g, "")), dodo = t => new Promise(r => setTimeout(r, t)), res = [];
  const y = yCourseGP(saisonCourante()), c = championnat(y), noms = [...document.querySelectorAll("#v-trophees [data-cs]")].map(b => b.dataset.cs);
  for (const nom of noms) {
    const bt = () => document.querySelector('#v-trophees [data-cs="' + nom + '"]');
    if (bt().getAttribute("aria-expanded") !== "true") { bt().click(); await dodo(30); }
    const ks = [...document.querySelectorAll("#v-trophees .cs-l.ouvert [data-cs-mois]")].map(b => +b.dataset.csMois);
    for (const k of ks) {
      document.querySelector('#v-trophees .cs-l.ouvert [data-cs-mois="' + k + '"]').click(); await dodo(10);
      const o = document.querySelectorAll("#v-trophees .cs-l.ouvert"), d = o[0], bm = d.querySelector('[data-cs-mois="' + k + '"]');
      const parts = [...d.querySelectorAll(".cs-pq li:not(.tot) b")].map(b => n(b.textContent)), tot = d.querySelector(".cs-pq li.tot b");
      const m = c.mois.find(z => z.k === k), x = m && m.l.find(z => z.nom === nom);
      res.push({ nom, k, ouvertes: o.length, presse: bm.getAttribute("aria-pressed") === "true", app: x ? x.p : null, bouton: bm.querySelector("b").textContent, somme: parts.reduce((s, v) => s + v, 0), tot: tot ? n(tot.textContent) : null, abs: !!d.querySelector(".cs-abs") });
    }
  }
  return res;
});
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  const AUTRES_RIVAUX = ["Nicolas", "Théo", "Kévin", "Devlin"];
  /* ---------- A/B/C. juin 2027, mai révélé : joueur Théo, clair puis sombre ---------- */
  for (const sombre of [false, true]) {
    const tag = sombre ? "sombre" : "clair";
    const { ctx, p, err } = await page(b, { quand: "2027-06-15T10:00:00", jusqua: 202705, sombre, dsf: 2 });
    await course(p, 2027);
    const A = await p.evaluate(() => {
      const v = document.querySelector("#v-trophees .s-corps"), pos = s => { const e = v.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : -1; };
      const ordre = ["#gp-piste", ".cs-bloc-cl", ".pts-courbe", "#pts-det", "#gp-calend"].map(pos), txt = v.innerText;
      const y = yCourseGP(saisonCourante()), et = etapesGP(y), i = GP_ETAPE !== null ? GP_ETAPE : etapeParDefaut(et, y), attendu = ordreCourse(y, et, i);
      const lignes = [...v.querySelectorAll(".cs-l")].map(l => ({ n: l.querySelector("[data-cs]").dataset.cs, pts: +l.querySelector(".pt b").textContent, rk: (t => ({ "🥇": 1, "🥈": 2, "🥉": 3 })[t] || parseInt(t, 10))(l.querySelector(".rk").textContent.trim()) }));
      return { ordre, txt, ferme: !v.querySelector("#pts-det").open && !v.querySelector("#gp-calend").open, aide: !!v.querySelector(".aide-vitr"), bs: !!v.querySelector("#pts-bs, .pts-bs"), bilan: !!v.querySelector(".pts-bilan"),
        legende: v.querySelectorAll(".pts-courbe .legend span, .pts-courbe [data-fort]").length, barres: [...v.querySelectorAll(".cs-l, .cs-l *")].filter(e => /barre/.test(e.className && e.className.baseVal === undefined ? e.className : "")).length,
        lignes, attendu, pts: Object.fromEntries(attendu.map(n => [n, et[i].pts[n]])), une: (v.querySelector(".cs-une") || {}).textContent || "", note: (v.querySelector(".cs-note") || {}).textContent || "",
        met: (document.querySelector("#v-trophees .gp-met") || {}).textContent || "", regles: !!document.querySelector("#regles-ouvrir"),
        fins: [...v.querySelectorAll("#g-champ svg text")].map(t => t.textContent).filter(t => /^[A-ZÉ]\D+ -?\d+$/.test(t)) };
    });
    ok(A.ordre.every((t, j) => t >= 0 && (!j || t > A.ordre[j - 1])) && A.ferme, tag + " · ordre : carte → classement → courbe → 📊 Mois par mois → 📅 Calendrier (les deux repliés)");
    ok(!A.aide && !A.bs && !A.bilan && !/Chaque mois, une manche|barème|Touche un pilote/.test(A.txt) && A.regles, tag + " · retirés : règles du bas, barème, « Touche un pilote… », tableau des bonus de tous ; 📖 Règles gardé");
    ok(A.legende === 0 && A.fins.length === 5 && A.fins.some(t => /^Théo \d+$/.test(t)), tag + " · courbe : pas de pastilles de noms, le prénom au bout de chaque courbe (" + A.fins.join(", ") + ")");
    ok(A.barres === 0, tag + " · pas de barre de couleur sous les lignes");
    ok(JSON.stringify(A.lignes.map(l => l.n)) === JSON.stringify(A.attendu) && A.lignes.every((l, j) => l.rk === j + 1 && l.pts === A.pts[l.n]), tag + " · classement = celui de l'appli (ordre et points) : " + A.lignes.map(l => l.n + " " + l.pts).join(", "));
    ok(/mène|Tu mènes/.test(A.une) && A.note === "", tag + " · phrase « " + A.une + " », plus de ligne « ▲▼ places gagnées avec … » (Théo, 16/12/2026)", A.note);
    ok(/Côté obscur : le dernier marque double/.test(A.met), tag + " · règle du mois en une ligne : « " + A.met.trim() + " »");
    // B. chaque ligne, chaque mois
    const L = await toutesLesLignes(p);
    const faux = L.filter(z => z.ouvertes !== 1 || !z.presse || (z.app === null ? !z.abs : z.somme !== z.app || z.tot !== z.app || Number(z.bouton.replace("−", "-")) !== z.app));
    ok(L.length === 25 && !faux.length, tag + " · " + L.length + " cases (5 pilotes × 5 mois) : somme du pourquoi = total du mois = points de l'appli, une seule ligne ouverte" + (faux.length ? " : " + JSON.stringify(faux.slice(0, 2)) : ""));
    ok(L.every(z => z.k <= 202705), tag + " · seulement les mois révélés (jamais juin, en cours)");
    // C. une seule ligne, la courbe, le rival
    const C = await p.evaluate(async () => { const dodo = t => new Promise(r => setTimeout(r, t)), q = n => document.querySelector('#v-trophees [data-cs="' + n + '"]'), res = {};
      CS_OUVERT = ""; q("Kévin").click(); await dodo(40); q("Devlin").click(); await dodo(40);
      res.une = [...document.querySelectorAll("#v-trophees .cs-l.ouvert")].map(l => l.querySelector("[data-cs]").dataset.cs);
      res.pales = [...document.querySelectorAll('#g-champ svg path[opacity="0.22"]')].length; res.fort = [...document.querySelectorAll('#g-champ svg path[stroke-width="3.8"]')].length;
      res.autres = {}; for (const n of ["Kévin", "Devlin", "Clément", "Nicolas"]) { if (q(n).getAttribute("aria-expanded") !== "true") { q(n).click(); await dodo(30); } res.autres[n] = document.querySelector("#v-trophees .cs-l.ouvert").innerText; }
      q("Théo").click(); await dodo(40); res.moi = document.querySelector("#v-trophees .cs-l.ouvert").innerText; res.vit = (document.querySelector("#v-trophees .cs-l.ouvert .cs-vit") || {}).textContent || "";
      q("Théo").click(); await dodo(40); res.aucune = document.querySelectorAll("#v-trophees .cs-l.ouvert").length; res.pales0 = [...document.querySelectorAll('#g-champ svg path[opacity]')].length;
      res.txt = document.querySelector("#v-trophees").innerText; return res; });
    ok(C.une.join() === "Devlin" && C.aucune === 0, tag + " · une seule ligne ouverte à la fois ; la retoucher la referme");
    ok(C.pales === 4 && C.fort >= 1 && C.pales0 === 0, tag + " · la courbe du pilote ouvert ressort (4 autres pâlies), tout revient à la fermeture");
    ok(/😈 ?Ton rival secret Clément/.test(C.moi.replace(/\n/g, " ")) && /Ta vitrine/.test(C.vit) && /🔥/.test(C.moi) && /🛡️/.test(C.moi), tag + " · MA ligne : 🔥 série, 🛡️ régularité, 😈 mon rival (Clément), « 🏆 Ta vitrine › »");
    ok(Object.values(C.autres).every(t => !/😈|rival/i.test(t)), tag + " · lignes des autres : aucun rival (ni le leur, ni le mien)");
    ok(!/€|\d[\d  ]*,\d\d ?€/.test(C.txt), tag + " · jamais un montant (seulement points et %)");
    // E. 390 px : débordement et cibles, une ligne ouverte
    await p.evaluate(async () => { document.querySelector('#v-trophees [data-cs="Théo"]').click(); await new Promise(r => setTimeout(r, 60)); document.querySelector("#pts-det").open = true; document.querySelector("#gp-calend").open = true; await new Promise(r => setTimeout(r, 60)); });
    const E = await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .nvs, .nv-bulle, [role=dialog]").forEach(x => x.remove()); const W = document.documentElement.clientWidth;   // une annonce peut s'ouvrir toute seule : on mesure sans elle
      const hors = [...document.querySelectorAll("#v-trophees .cs-bloc *, #v-trophees #pts-det *, #v-trophees #gp-calend *")].filter(e => { if (e.closest(".scroll-x")) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).map(e => e.className || e.tagName);
      const debTxt = [...document.querySelectorAll("#v-trophees .cs-l .nm b, #v-trophees .cs-l .nm small")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent);
      const petit = [...document.querySelectorAll("#v-trophees button.cs-lg, #v-trophees .cs-mo button, #v-trophees .cs-vit, #v-trophees .cs-bloc-cl .vers-fiches, #v-trophees #pts-det > summary, #v-trophees #gp-calend > summary")].filter(e => e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); if (r.height >= 44 && r.width >= 44) return false;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2; e.scrollIntoView({ block: "center" }); const r2 = e.getBoundingClientRect(), c2 = r2.top + r2.height / 2, x2 = r2.left + r2.width / 2;
        return !(document.elementFromPoint(x2, c2 - 21.5) === e && document.elementFromPoint(x2, c2 + 21.5) === e && r2.width >= 44); }).map(e => { const r2 = e.getBoundingClientRect(), x2 = r2.left + r2.width / 2, c2 = r2.top + r2.height / 2, f = y => { const z = document.elementFromPoint(x2, y); return z ? z.className || z.tagName : "-"; }; return e.className + " " + e.textContent.trim().slice(0, 12) + " [" + r2.height + " " + f(c2 - 21.5) + " / " + f(c2 + 21.5) + "]"; });
      return { hors, debTxt, petit }; });
    ok(!E.hors.length && !E.debTxt.length, tag + " · 390 px : rien ne dépasse, aucun nom coupé" + (E.hors.length || E.debTxt.length ? " : " + E.hors.slice(0, 4).join(", ") + " " + E.debTxt.join(", ") : ""));
    ok(!E.petit.length, tag + " · cibles ≥ 44 px (lignes, mois, vitrine, Vitrines, replis)" + (E.petit.length ? " : " + E.petit.join(" | ") : ""));
    if (CAPT) { fs.mkdirSync(CAPT, { recursive: true }); await nettoie(p);
      await p.evaluate(() => { document.querySelector("#pts-det").open = false; document.querySelector("#gp-calend").open = false; document.querySelectorAll(".nv-bulle").forEach(x => x.remove()); const l = document.querySelector(".cs-bloc-cl"); scrollTo(0, l.getBoundingClientRect().top + scrollY - 70); }); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(CAPT, "test-deplie-Theo-" + tag + ".png") }); }
    errs.push(...err); await ctx.close();
  }
  /* ---------- D. une étape passée (mars) : seulement janv. → mars, points de fin mars ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-06-15T10:00:00", jusqua: 202705 });
    await course(p, 2027);
    const r = await p.evaluate(async () => { const y = 2027, et = etapesGP(y), j = et.findIndex(e => e.k === 202703); GP_ETAPE = j; CS_OUVERT = ""; rendreTrophees(); await new Promise(r => setTimeout(r, 700));
      document.querySelectorAll(".nv-bulle, [role=dialog], .ba").forEach(x => x.remove());
      document.querySelector('#v-trophees [data-cs="Théo"]').click(); await new Promise(r => setTimeout(r, 50));
      return { ks: [...document.querySelectorAll("#v-trophees .cs-l.ouvert [data-cs-mois]")].map(b => +b.dataset.csMois), pts: [...document.querySelectorAll("#v-trophees .cs-l")].map(l => +l.querySelector(".pt b").textContent),
        att: ordreCourse(y, et, j).map(n => et[j].pts[n]), note: (document.querySelector(".cs-note") || {}).textContent || "" }; });
    ok(r.ks.join() === "202701,202702,202703" && JSON.stringify(r.pts) === JSON.stringify(r.att) && r.note === "", "mars choisi : mois janv.→mars seulement, points de fin mars (" + r.pts.join(", ") + "), sans ligne ▲▼", r.note);
    errs.push(...err); await ctx.close(); }
  /* ---------- D. mai pas encore regardé : le rideau cache le classement et la courbe ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-06-03T10:00:00", jusqua: 202705, vu: { 2027: 202704 } });
    await p.evaluate(async () => { choisirSaison(2027); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900)); });
    const r = await p.evaluate(() => ({ rideau: !!document.querySelector("#v-trophees .gp-rideau"), liste: !!document.querySelector("#v-trophees .cs-liste"), courbe: !!document.querySelector("#v-trophees .pts-courbe"), mai: !!document.querySelector('[data-cs-mois="202705"]') }));
    ok(r.rideau && !r.liste && !r.courbe && !r.mai, "mai pas encore regardé : rideau, ni classement ni courbe ni bouton « mai »");
    errs.push(...err); await ctx.close(); }
  /* ---------- D. tour de chauffe (vu le 5/1/2027) : le pourquoi juste, pas de bonus de saison ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-05T10:00:00", jusqua: 202612 });
    await course(p, 2026);
    const L = await toutesLesLignes(p), bs = await p.evaluate(() => !!document.querySelector("#v-trophees .cs-bs"));
    ok(L.length > 0 && L.every(z => z.app === null || z.somme === z.app && z.tot === z.app), "tour de chauffe : " + L.length + " cases, somme du pourquoi = total");
    ok(!bs, "tour de chauffe : pas de bonus de saison (rien ne compte)");
    errs.push(...err); await ctx.close(); }
  /* ---------- D. fin de saison 2027 (10/01/2028) : +3 ✓ exactement pour ceux qui les ont, total du tableau ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2028-01-10T10:00:00", jusqua: 202712 });
    await course(p, 2027);
    const L = await toutesLesLignes(p);
    ok(L.length === 60 && L.every(z => z.app === null ? z.abs : z.somme === z.app && z.tot === z.app), "saison 2027 complète : " + L.length + " cases, somme du pourquoi = total (rival et régularité de décembre compris)");
    const r = await p.evaluate(async () => { const c = championnat(2027), q = n => document.querySelector('#v-trophees [data-cs="' + n + '"]'), res = { coches: [], riv: "" };
      for (const n of c.classement) { if (q(n).getAttribute("aria-expanded") !== "true") { q(n).click(); await new Promise(r => setTimeout(r, 30)); }
        const t = document.querySelector("#v-trophees .cs-l.ouvert .cs-bs").innerText; if (/Régularité[^\n]*\+3 ✓/.test(t)) res.coches.push(n); if (n === "Théo") res.riv = (t.match(/Ton rival secret[^\n]*/) || [""])[0]; }
      const tab = document.querySelector("#pts-det .cs-tot"), tot = tab ? [...tab.cells].slice(1).map(td => +td.textContent) : [];
      return { coches: res.coches.sort(), attendu: c.finSaison.regul.slice().sort(), riv: res.riv, gagne: !!c.finSaison.rival["Théo"], tot, att: c.classement.map(n => c.tot[n].pts), lignes: [...document.querySelectorAll("#v-trophees .cs-l .pt b")].map(b => +b.textContent) }; });
    ok(r.attendu.length && JSON.stringify(r.coches) === JSON.stringify(r.attendu), "fin de saison : 🛡️ « +3 ✓ » exactement pour " + r.attendu.join(", ") + " (affiché : " + r.coches.join(", ") + ")");
    ok(r.gagne ? /\+3 ✓/.test(r.riv) : /pas de \+3/.test(r.riv), "fin de saison : mon rival « " + r.riv + " »");
    ok(JSON.stringify(r.tot) === JSON.stringify(r.att) && JSON.stringify(r.lignes) === JSON.stringify(r.att), "📊 Mois par mois : ligne Total = points du classement (" + r.tot.join(", ") + ")");
    errs.push(...err); await ctx.close(); }
  /* ---------- E. ordinateur 1366 px ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-06-15T10:00:00", jusqua: 202705, vp: { width: 1366, height: 900 } });
    await course(p, 2027);
    const r = await p.evaluate(async () => { document.querySelector('#v-trophees [data-cs="Théo"]').click(); await new Promise(r => setTimeout(r, 80));
      const W = document.documentElement.clientWidth, bl = document.querySelector(".cs-bloc-cl").getBoundingClientRect();
      const hors = [...document.querySelectorAll("#v-trophees .cs-bloc *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).length;
      return { ordi: document.documentElement.classList.contains("ordi"), w: Math.round(bl.width), hors, ouvert: document.querySelectorAll(".cs-l.ouvert").length, pq: document.querySelectorAll(".cs-l.ouvert .cs-pq li").length }; });
    ok(r.ordi && r.w > 300 && !r.hors && r.ouvert === 1 && r.pq > 1, "ordinateur 1366 px : classement " + r.w + " px de large, ligne dépliée (" + r.pq + " lignes de pourquoi), rien ne dépasse");
    if (CAPT) { await nettoie(p); await p.evaluate(() => { const l = document.querySelector(".cs-bloc-cl"); scrollTo(0, l.getBoundingClientRect().top + scrollY - 90); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAPT, "test-ordinateur-1366.png") }); }
    errs.push(...err); await ctx.close(); }
  ok(!errs.length, "0 erreur JS" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
