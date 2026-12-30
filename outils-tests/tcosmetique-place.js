/* Test v24.64 (Théo, 30/12/2026 : « un décalage pour Nico, à chaque cosmétique ça fera ça ? ») · un cosmétique ne déplace JAMAIS le portrait.
   Serveur local ouvert, puis : PORT=8771 node outils-tests/tcosmetique-place.js   (CAPTURES=… pour le dossier des captures)
   Chaque casque, fond et finition de l'écurie (portrait et casque), le halo du leader, l'or de l'ère et l'or des mini-jeux : dans la rangée « voiture suivie »
   de l'hélico et seul, le portrait garde exactement la place et la taille du portrait sans cosmétique. Données inventées, serveur Google intercepté. */
const { chromium } = require("playwright"), path = require("path"), os = require("os"), fs = require("fs");
const PORT = process.env.PORT || 8771, DOS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "cosmetique-place");
fs.mkdirSync(DOS, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const data = { ok: true, version: 87, genere: "2026-12-30T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Clément" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
(async () => {
  const b = await chromium.launch(); let non = 0; const ok = (c, t) => { if (!c) non++; console.log((c ? "OUI " : "NON ") + t); };
  for (const sombre of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", reducedMotion: "reduce" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-30T21:00:00"));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(data) }));
    await p.addInitScript(() => localStorage.setItem("versus.cle", "x"));
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    const r = await p.evaluate(() => {
      const z = document.createElement("div"); z.style.cssText = "position:fixed;inset:0;z-index:99999;background:#234;overflow:auto"; document.body.appendChild(z);
      const pose = html => { z.innerHTML = '<div class="gp-piste v2 vue-poursuite" style="position:absolute;left:0;top:0;width:380px;height:200px"><div class="gp-suivi"><button type="button" style="--c:#8c0">' + html + '</button></div></div><div id="seul" style="position:absolute;left:50px;top:300px;width:60px;height:60px;display:grid;place-items:center">' + html + "</div>";
        return ["button", "#seul"].map(s => { const e = z.querySelector(s), a = e.querySelector(".av"), R = e.getBoundingClientRect(), A = a.getBoundingClientRect(); return [A.left - R.left, A.top - R.top, A.width, A.height].map(v => +v.toFixed(2)).join(" "); }).join(" | "); };
      const base = o => Object.assign({}, equipDe("Nicolas"), { casque: "uni", finition: "aucune", fond: "couleur" }, o), n = "Nicolas", out = [];
      ["tete", "casque"].forEach(pilote => { const ref = pose(avatar(n, base({ pilote })));
        ["casque", "fond", "finition"].forEach(s => Object.keys(ITEMS[s]).forEach(id => { const v = pose(avatar(n, base({ pilote, [s]: id }))); out.push([pilote + " · " + s + " · " + id, v === ref, v, ref]); }));
        ["av-lead", "av-or", "av-ormj"].forEach(c => { const v = pose(avatar(n, base({ pilote })).replace('class="av ', 'class="av ' + c + " ")); out.push([pilote + " · " + c, v === ref, v, ref]); }); });
      const rang = [["Théo", "aucune"], ["Clément", "diamant"], ["Kévin", "lauriers"], ["Devlin", "or"], ["Nicolas", "houx"]];
      z.innerHTML = '<div class="gp-piste v2 vue-poursuite" id="rg" style="position:absolute;left:0;top:0;width:380px;height:110px;background:#56607c"><div class="gp-suivi">' + rang.map((x, i) => '<button type="button" data-rg="' + (i + 1) + '" aria-pressed="' + (i === 4) + '" style="--c:' + couleur(x[0]) + '">' + avatarCourse(x[0], { finition: x[1] }) + "</button>").join("") + "</div></div>";
      return out;
    });
    const ko = r.filter(x => !x[1]); ko.forEach(x => console.log("   " + x[0] + " : " + x[2] + " au lieu de " + x[3]));
    ok(!ko.length && r.length > 90, (sombre ? "sombre" : "clair") + " · " + r.length + " cosmétiques, le portrait ne bouge jamais");
    await p.locator("#rg").screenshot({ path: path.join(DOS, "rangee-" + (sombre ? "sombre" : "clair") + ".png") });
    // les récompenses du Roi de Noël (Butin › Légendes) : la couronne visible même si le roi a choisi « aucun accessoire » ou son casque, jamais sur la légende
    const L = await p.evaluate(() => { const vrai = equipDe, z = document.body.lastElementChild, out = [];
      [["aucun", "tete"], ["", "casque"], ["", "tete"]].forEach(([accessoire, pilote], i) => { window.equipDe = n => Object.assign({}, vrai(n), { accessoire, pilote, finition: "houx" });
        z.innerHTML = '<div id="rec" style="position:absolute;left:5px;top:0;width:380px;padding:14px;box-sizing:border-box;background:var(--card, #171b24)">' + htmlGainsRoiNoel("Nicolas", true) + "</div>";
        const o = [...z.querySelectorAll(".av-rf-o")].find(x => /couronne/.test(x.textContent)), a = o.querySelector(".av").getBoundingClientRect(), t = o.querySelector("small").getBoundingClientRect(), pl = [...z.querySelectorAll(".av-rf-o small")].pop().getBoundingClientRect();
        out.push({ ecart: +(t.top - a.bottom).toFixed(1), couronne: !!o.querySelector(".houx-scint"), centre: Math.abs((a.left + a.right) / 2 - (t.left + t.right) / 2) < 1, ligne: Math.abs(pl.top - t.top) < 1 }); });
      window.equipDe = vrai; return out; });
    ok(L.every(x => x.ecart >= 3 && x.couronne && x.centre && x.ligne), "récompenses du Roi de Noël : couronne visible, centrée, jamais sur son texte " + JSON.stringify(L));
    await p.locator("#rec").screenshot({ path: path.join(DOS, "legende-" + (sombre ? "sombre" : "clair") + ".png") });
    ok(!err.length, "0 erreur JS" + (err.length ? " : " + err[0] : "")); await ctx.close();
  }
  await b.close(); console.log(non ? non + " NON" : "tout OUI"); process.exit(non ? 1 : 0);
})();
