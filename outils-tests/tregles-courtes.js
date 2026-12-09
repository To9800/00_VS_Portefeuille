/* Test · 📖 règles courtes (Théo, 08/12/2026) : la révélation de chaque grand jeu 2027 tient sur un écran de téléphone 390×740
   (repli « 📖 Toute la règle » fermé) et le repli ouvert montre TOUTE la règle (chaque ligne), « Ensemble » et la récompense en entier.
   + 🏆 (08/12/2026) le bloc « À gagner » : surnom en clair, plaque floue sur le pilote et trophée flou, chacun avec son nom, dans l'écran.
   Les vrais textes sont lus À LA VOLÉE dans le dépôt privé (APP_SCRIPTS/versus/MJ_*.js) et ne sont JAMAIS écrits ni affichés ici
   (le dépôt est public : seuls des oui/non et des longueurs sont imprimés). Sans dépôt privé : textes inventés longs.
   Serveur Google intercepté (fausses données). Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tregles-courtes.js
   (PORT=…, CAPTURES=dossier des captures, AVANT=1 : captures seules, sans contrôle, pour comparer avec l'ancienne version). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const { chromium, page, compteur, fin, DOSSIER } = require("./tmj-commun.js");
const AVANT = !!process.env.AVANT, JEUX = ["ver", "hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"];

/** les grands jeux 2027 construits, avec leurs vrais textes (dépôt privé), ou des textes inventés longs */
function grandsJeux() {
  const DOS = path.join(process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), "versus");
  if (fs.existsSync(DOS)) {
    const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, Logger: { log() {} } });
    fs.readdirSync(DOS).filter(f => /\.js$/.test(f)).forEach(f => { try { vm.runInContext(fs.readFileSync(path.join(DOS, f), "utf8").replace(/^(const|let) /gm, "var "), ctx); } catch (e) { /* fichier sans grand jeu */ } });
    const L = [];
    Object.keys(ctx).filter(k => /^vsMj[A-Z]\w*_$/.test(k) && typeof ctx[k] === "function" && /contenu:/.test(String(ctx[k])) && /\bmois: 2027\d\d/.test(String(ctx[k]))).forEach(k => {
      try { const d = ctx[k](); if (d && JEUX.includes(d.type) && d.mois >= 202701) L.push({ mois: d.mois, type: d.type, univers: d.univers, recompense: d.recompense, contenu: typeof d.contenu === "function" ? d.contenu({ joueurs: ["a", "b", "c", "d", "e"] }) : d.contenu }); } catch (e) { /* ignoré */ } });
    if (L.length) return { vrais: true, L: L.sort((a, b) => a.mois - b.mois) };
  }
  const long = n => "Phrase inventée assez longue pour le test numéro " + n + ", avec des détails, des chiffres et encore des mots. Une deuxième phrase inventée suit.";
  return { vrais: false, L: JEUX.map((t, i) => ({ mois: 202701 + i, type: t, univers: "silverstone", recompense: { trophee: { ico: "🎲", nom: "Trophée inventé" }, titre: "Titre inventé", objet: ["plaque", "epice"] },
    contenu: { ico: "🎲", titre: "Jeu inventé " + t, accroche: "Accroche inventée pour le test.", but: "Ton but : un but inventé pour le test.", ensemble: "Ensemble : " + long("E") + " Il faut tout le monde (inventé).",
      regle: [1, 2, 3, 4, 5].map(long), recompense: "Le meilleur → surnom « Inventé » + plaque « Inventée » (ex æquo : tous). Paliers communs inventés : 10, 20, 30. Au classement des jeux 🎮 : 5·3·2·1 aux 4 premiers." } })) };
}

(async () => {
  const { vrais, L } = grandsJeux(), b = await chromium.launch(), { ok, ko } = compteur();
  console.log((vrais ? "Textes du dépôt privé" : "Textes inventés") + " : " + L.length + " grands jeux (" + L.map(x => x.mois).join(", ") + ")");
  const CAPT = { 202702: "fevrier-hibou", 202703: "mars-croquet", 202704: "avril-anneau", 202706: "juin-croiseur", 202708: "aout-fuite", 202709: "septembre-traversee", 202710: "octobre-chocolaterie", 202711: "novembre-grappin" };
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { quand: "2027-01-10T09:00:00", sombre, revVu: true, session: { role: "perso", nom: "Kévin" }, jusqua: 202612, mj: () => ({ ok: true, ouvert: true, aujourdhui: 20270110, calendrier: [], courant: null, finis: [] }) });
    await p.setViewportSize({ width: 390, height: 740 }); await p.waitForTimeout(800);
    await p.evaluate(() => document.querySelectorAll(".tuto, .revel").forEach(x => x.remove()));
    for (const G of L) {
      await p.evaluate(C => { document.querySelectorAll(".mj-rev").forEach(x => x.remove()); revelationMJ(C, false); }, G);
      await p.waitForTimeout(1800);   // la fin de l'animation d'arrivée
      const r = await p.evaluate(K => {
        const o = document.querySelector(".mj-rev"), c = o.querySelector(".rv-c"), d = o.querySelector("details.regle-plus"), s = d && d.querySelector("summary");
        const vis = [...c.children].filter(x => x !== d).map(x => x.innerText).join(" ");
        const n = x => String(x || "").replace(/\s+/g, " ").trim();
        const res = { ferme: !!d && !d.open, bouton: !!s && /Toute la règle/.test(s.textContent) && s.getBoundingClientRect().height >= 44,
          haut: Math.round(c.getBoundingClientRect().height), ecran: o.clientHeight, defile: o.scrollHeight - o.clientHeight, large: o.scrollWidth <= o.clientWidth + 1,
          geste: K.regle && K.regle[0] ? n(vis).includes(n(K.regle[0]).slice(0, 25)) : true, deuxieme: K.regle && K.regle[1] ? !n(vis).includes(n(K.regle[1]).slice(0, 40)) : true,
          boutons: !!o.querySelector("[data-mj-go]") && !!o.querySelector("[data-mj-ok]") };
        // 🏆 (Théo, 08/12/2026) le bloc « À gagner » : surnom en clair, plaque (sur le pilote) FLOUE avec son nom, trophée FLOU avec son nom ; dans l'écran
        const g = o.querySelector("[data-mj-gain]"), R = K.R || {}, fl = x => !!x && /blur\(/.test(getComputedStyle(x).filter), gr = g && g.getBoundingClientRect();
        res.gain = !!g && (!R.titre || n(g.querySelector(".mj-gn-m b").textContent).includes(n(R.titre))) &&
          (!R.objet || (fl(g.querySelector(".mj-gn-m .mj-gn-i")) && !!g.querySelector(".mj-gn-m .mj-gn-i .av") && n(g.querySelector(".mj-gn-m").innerText).includes(n(ITEMS[R.objet[0]][R.objet[1]])))) &&
          (!R.trophee || (fl(g.querySelector(".mj-gn-t .mj-gn-i")) && n(g.querySelector(".mj-gn-t b").textContent).includes(n(R.trophee.nom)))) &&
          /meilleur du mois/i.test(g.innerText) && /objectif commun/i.test(g.innerText) && gr.right <= innerWidth && gr.left >= 0 && gr.width > 0 && g.scrollWidth <= g.clientWidth + 1;
        if (!d) return res;   // AVANT=1 : l'ancienne version, sans repli
        s.click(); const t = n(d.innerText);
        res.ouvert = d.open; res.lignes = d.querySelectorAll("ol.mj-rv-regle li").length; res.attendu = (K.regle || []).length;
        res.tout = (K.regle || []).every(l => t.includes(n(l))) && t.includes(n(K.ensemble.replace(/^Ensemble : /, ""))) && t.includes(n(K.recompense)) && (n(vis).includes(n(K.accroche)) || t.includes(n(K.accroche)));   // l'accroche : en entier, en haut ou dans le repli
        return res; }, Object.assign({ R: G.recompense }, G.contenu));
      const nom = G.mois + " " + G.type;
      if (!AVANT) {
        ok(r.ferme && r.bouton && r.boutons, nom + " : repli « 📖 Toute la règle » fermé d'office, gros bouton (≥ 44 px), boutons inchangés" + tag + " " + JSON.stringify({ ferme: r.ferme, bouton: r.bouton, boutons: r.boutons }));
        ok(r.defile <= 24 && r.large, nom + " : tient sur 390×740 sans défiler (repli fermé : " + r.haut + " px pour " + r.ecran + " px d'écran ; reste " + Math.max(0, r.defile) + " px)" + tag);
        ok(r.gain, nom + " : bloc « 🏆 À gagner » = surnom en clair, plaque floue sur le pilote avec son nom, trophée flou avec son nom, rien ne dépasse" + tag);
        ok(r.geste && r.deuxieme, nom + " : visible d'office = le geste (1re ligne) seulement, pas la suite de la règle" + tag);
        ok(r.ouvert && r.lignes === r.attendu && r.tout, nom + " : repli ouvert = les " + r.attendu + " lignes de la règle + « Ensemble » et récompense en entier" + tag + " " + JSON.stringify({ lignes: r.lignes, tout: r.tout }));
      }
      if (CAPT[G.mois]) {
        const f = (AVANT ? "avant-" : "apres-") + CAPT[G.mois] + (sombre ? "-sombre" : "-clair");
        if (!AVANT) { await p.evaluate(() => { const d = document.querySelector(".mj-rev details.regle-plus"); d.open = false; document.querySelector(".mj-rev").scrollTop = 0; }); await p.screenshot({ path: DOSSIER + "/" + f + "-ferme.png" });
          await p.evaluate(() => { const d = document.querySelector(".mj-rev details.regle-plus"); d.open = true; }); await p.waitForTimeout(250); }
        await p.evaluate(() => { document.querySelector(".mj-rev").scrollTop = 0; });
        await p.screenshot({ path: DOSSIER + "/" + f + (AVANT ? "" : "-ouvert") + ".png", fullPage: false });
        await p.evaluate(() => { const o = document.querySelector(".mj-rev"); o.scrollTop = o.scrollHeight; }); await p.waitForTimeout(150);
        await p.screenshot({ path: DOSSIER + "/" + f + (AVANT ? "-bas" : "-ouvert-bas") + ".png" });
      }
    }
    // la page Règles : le geste visible, le reste du mois dans le même repli
    if (!AVANT) {
      const rg = await p.evaluate(C => { MJ = MJ || {}; MJ.courant = C; const d = document.createElement("div"); d.innerHTML = "<ul>" + regleMJ() + "</ul>"; document.body.appendChild(d);
        const x = d.querySelector(".mj-rg-c details.regle-plus"), r = { repli: !!x && !x.open, lignes: x ? x.querySelectorAll("li").length : 0, attendu: C.contenu.regle.length }; d.remove(); return r; }, L.find(x => x.mois === 202702) || L[0]);
      ok(rg.repli && rg.lignes === rg.attendu, "page Règles : « Ce mois-ci » = le geste, puis le repli fermé avec toute la règle" + tag + " " + JSON.stringify(rg));
    }
    if (!AVANT) ok(!err.length, "0 erreur JS" + tag + " " + JSON.stringify(err.slice(0, 3)));
    await ctx.close();
  }
  await b.close(); fin(AVANT ? [] : ko);
})();
