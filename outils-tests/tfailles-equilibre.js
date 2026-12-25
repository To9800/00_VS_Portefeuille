/* Banc (16/12/2026, Théo : « caler l'équilibrage des Failles sur celui de Noël 2026 ») · ⚖️ Les jeux des Failles face à leur jeu de Noël 2026.
   Les MÊMES robots (débutant, moyen, bon ; ceux d'outils-tests/tavent2027.js, qui ne voient que ce qu'un joueur voit, avec son temps de réaction)
   jouent chaque jeu des Failles qui reprend un jeu de Noël, puis le jeu de Noël lui-même (même moteur, sans habillage, sans retouche 2027, sans tempête,
   sans variante). On compare la durée médiane des parties.
   Vérifie (oui/non) : pour chaque jeu et chaque robot, la durée médiane des Failles reste entre 0,7 et 1,45 fois celle de Noël (« comparable »), sauf
   les jeux au chrono (poing, écussons, décollage : leur durée est leur score, comparée elle aussi) ; jamais infini (900 s au plus).
   VARIANTE=0 : les variantes des Failles coupées (pour le tableau « avant ») ; JEUX=surf,soucoupe : quelques jeux ; PARTIES=8 par robot.
   FAUX serveur, fausses données (rien n'est envoyé : aperçu admin).
   Lancer : python3 -m http.server 18996 &  PORT=18996 node outils-tests/tfailles-equilibre.js */
const { chromium } = require("playwright"), fs = require("fs");
const PORT = process.env.PORT || 18996, PARTIES = +(process.env.PARTIES || 8), SEULS = process.env.JEUX ? process.env.JEUX.split(",") : null, SANS_VAR = process.env.VARIANTE === "0";
// 25/12/2026 : les 4 jeux nés du vote de Noël (détail, photo déchirée, étoiles, recouds) n’ont pas de jumeau de Noël : leur difficulté est dans tavent2027.js
const NOEL = { portails: "boules", sbire: "renne", mondes: "biscuits", lessive: "chaussettes", compte: "rennes", reacteurs: "livraison", surf: "luge",
  fragments: "flocons", poing: "bonshommes", gemme: "gobelets", sequence: "guirlande", toile: "cadeaux" };
const PROFILS = ["debutant", "moyen", "bon"];
const src = fs.readFileSync(__dirname + "/tavent2027.js", "utf8"), installer = src.slice(src.indexOf("function installer() {"), src.indexOf("\nconst med = "));
const med = l => { const t = l.slice().sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date("2026-12-08T20:00:00") });
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ouvert: false, personnes: [{ nom: "Kévin", rows: [] }], enveloppes: [], marche: { indices: [], mois: [], resume: [] }, session: { role: "perso", nom: "Kévin" } }) }));
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.saison1", "1"); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("29-failles.js pas chargé")), 8000); }));
  await p.evaluate("(() => { " + installer + "\n installer(); })()");
  await p.evaluate(([NOEL, sansVar]) => {
    if (sansVar) window.FA_VAR_COUPEE = true;
    // 🎄 les jeux de Noël, branchés dans le même banc : le moteur de Noël tel quel (pas de dessin), le même pilote
    Object.entries(NOEL).forEach(([id, base]) => { const J = JEUX_AVENT[base], F = FA_DEFS[id];
      FA_DEFS["noel_" + id] = { base, nom: J.nom, ico: J.ico, vies: J.vies, parcours: J.parcours, chrono: J.chrono, bas: J.bas, unDoigt: J.unDoigt, manches: J.manches, dessin() { },
        toucher: id === "toile" ? F.toucher : undefined };
      PILF["noel_" + id] = PILF[id]; });
    // 🔮 le memory de Noël : 6 paires en 3 × 4 (le pilote des écussons, aux places du memory)
    PILF.noel_ecussons = (G, P, rnd, M) => { const vus = new Map(); let pret = 0; const xy = n => [22 + (n % 3) * 96 + 42, 64 + Math.floor(n / 3) * 80 + 35];
      return () => { const S = G.s; S.k.forEach((k, n) => { if (k.vu) vus.set(n, k.id); }); if (G.t < pret || S.att > 0) return;
        const caches = S.k.map((k, n) => n).filter(n => !S.k[n].ok && !S.k[n].vu); let n;
        if (S.sel.length === 1) { const id = S.k[S.sel[0]].id, connu = [...vus].find(([m, i]) => i === id && m !== S.sel[0] && !S.k[m].ok); n = connu && rnd() < P.mem ? connu[0] : caches.filter(m => !vus.has(m))[0] ?? caches[0]; }
        else { const paire = [...vus].find(([a, i]) => !S.k[a].ok && [...vus].some(([c, j]) => c !== a && j === i && !S.k[c].ok)); n = paire && rnd() < P.mem ? paire[0] : caches.filter(m => !vus.has(m))[0] ?? caches[0]; }
        if (n === undefined) return; const [x, y] = xy(n); M.toucher(G, x, y, "down"); pret = G.t + P.pas + P.lat * .5; }; };
  }, [NOEL, SANS_VAR]);
  const T = {}, lignes = [];
  for (const id of Object.keys(NOEL).filter(j => !SEULS || SEULS.includes(j))) { T[id] = {};
    for (const pr of PROFILS) { const f = [], n = [];
      for (let g = 1; g <= PARTIES; g++) { f.push(await p.evaluate(([id, pr, g]) => simFa(id, pr, g, 900, false), [id, pr, g])); n.push(await p.evaluate(([id, pr, g]) => simFa("noel_" + id, pr, g, 900, false), [id, pr, g])); }
      const ch = ["poing", "ecussons"].includes(id), d = l => med(l.map(x => ch ? x.score : x.t));
      T[id][pr] = { fa: d(f), noel: d(n), infini: f.some(x => !x.fin), sf: med(f.map(x => x.score)), sn: med(n.map(x => x.score)) }; }
    lignes.push(id); const r = T[id];
    console.log("  " + id.padEnd(10) + " | " + PROFILS.map(pr => pr + " " + r[pr].fa + " s / Noël " + r[pr].noel + " s (×" + (r[pr].fa / Math.max(.1, r[pr].noel)).toFixed(2) + ")").join(" | ")); }
  fs.writeFileSync(process.env.SORTIE || "/tmp/claude-0/s/758740434477/scratchpad/failles/equilibre" + (SANS_VAR ? "-sans-variante" : "") + ".json", JSON.stringify(T, null, 1));
  // Écarts VOULUS par Théo (déjà validés avant les variantes, gardés tels quels) : on ne les compte pas comme « hors » ;
  // ils sont rappelés dans le tableau (colonne « voulu »).
  const VOULU = { portails: { bon: "plus court, choix de Théo du 08/12" }, reacteurs: { bon: "plus court, choix de Théo du 09/12" },
    soucoupe: { debutant: "départ plus doux, choix de Théo du 09/12" }, ecussons: { debutant: "8 paires, choix de Théo" } };
  for (const id of lignes) { const r = T[id], hors = PROFILS.filter(pr => { if (VOULU[id] && VOULU[id][pr]) return false; const x = r[pr].fa / Math.max(.1, r[pr].noel); return x < .7 || x > 1.45; });
    ok(!hors.length, "⚖️ " + id + " : durée comparable à Noël 2026 (" + NOEL[id] + ") pour chaque robot (×0,7 à ×1,45)", hors.map(pr => pr + " ×" + (r[pr].fa / r[pr].noel).toFixed(2)));
    ok(!PROFILS.some(pr => r[pr].infini), "⚖️ " + id + " : aucune partie infinie (900 s au plus)"); }
  ok(!err.length, "banc : 0 erreur JS", err);
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
