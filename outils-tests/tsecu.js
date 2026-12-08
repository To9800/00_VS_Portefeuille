/* Test v20.40 · double sécurité des aperçus admin : un joueur (pas admin) ne voit jamais la barre admin ni un aperçu,
   aux dates clés 3/12, 20/12, 31/12, 1/1, même en forçant (réglages copiés d'un appareil admin, appels directs).
   v21.65 · le bloc 🛠️ Admin des Réglages : un joueur n'en a AUCUNE trace dans la page, même en forçant l'ouverture des Réglages ;
   chaque aperçu admin apparaît puis disparaît à sa date (2/12/2026, 1/1, 1/2, 1/10 et 1/11/2027), le ticket d'or reste jusqu'en octobre.
   Témoin : l'admin, mode admin allumé, les voit. Fausses données ; serveur local ouvert (python3 -m http.server 8771, ou PORT=…). */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
const fausses = session => ({ ok: true, version: 84, genere: "2026-12-01T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** tout ce qui ne doit exister que pour l'admin */
const TRACES_ADMIN = "#regl-adm, .adm-pil, [data-madm], [data-admin-on], [data-bamj], [data-baticket], [data-bacirc], [data-bacoupe], [data-batres], #liaison-sante, #liaison-mouchard, #liste-codes, #bloc-codes, #champ-nouvelle-cle, #p-taux, #regl-vue, #regl-admin, #bloc-admin-joueur";
async function voir(b, session, quand, force) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(quand));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(fausses(session)) }));
  await p.addInitScript(f => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    if (f) { localStorage.setItem("versus.apercuSaison", "1"); sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.admOuverts", JSON.stringify({ apercus: true, outils: true })); } }, force);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 15000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async T => { try { montrerVue("trophees"); } catch (e) { } await new Promise(r => setTimeout(r, 600));
    const o = { barre: !!document.querySelector(".adm-pil, .barre-admin"), saison: typeof apercuSaison === "function" && apercuSaison() };
    // v21.65 : on force l'ouverture des Réglages (et même le montage du bloc) : un joueur ne doit rien avoir
    try { ouvrirReglages(); ouvrirReglages("regl-adm"); } catch (e) { } try { majBlocAdmin(); } catch (e) { } try { $("#reglages").hidden = false; } catch (e) { }
    await new Promise(r => setTimeout(r, 300));
    o.traces = [...document.querySelectorAll(T)].map(x => x.id || x.className || x.tagName);
    o.reglTexte = /🛠️ Admin|Codes personnels|Santé de l'appli|Aperçus/i.test(document.querySelector("#reglages").innerText);
    // les aperçus proposés dans le bloc (admin), par date
    // 08/12/2026 : un seul bouton « Aperçu · Grands jeux » ; ses mois proposés (et octobre, le ticket d'or) sont ceux de sa liste (gjListe, js/9-minijeux.js)
    const ap = []; if (document.querySelector("#regl-adm [data-bamj]") && typeof gjListe === "function") gjListe().filter(x => x.visible).forEach(x => ap.push(x.ticket ? "ticket" : "mj" + (x.mois - 202700)));
    [["baticket", "ticket"], ["bacirc", "circuits"], ["barideau", "rideau"], ["bafete", "fete"], ["bacoupe", "coupe"], ["baacc", "acc"], ["baavent", "avent"], ["batres", "tresor"]].forEach(([a, n]) => { if (document.querySelector("#regl-adm [data-" + a + "]")) ap.push(n); });
    o.apercus = ap; $("#reglages").hidden = true;
    try { ouvrirCircuits2027(); } catch (e) { } await new Promise(r => setTimeout(r, 300)); o.circuits = !!document.querySelector(".circ-gal");
    document.querySelectorAll(".circ-gal").forEach(x => x.remove());
    try { apercuAccessoires(); } catch (e) { } await new Promise(r => setTimeout(r, 200)); o.accessoires = !!document.querySelector(".acc-gal"); document.querySelectorAll(".acc-gal").forEach(x => x.remove());   // v20.59 : planche des accessoires du mois
    try { apercuFeteChauffe(); } catch (e) { } try { ouvrirApercuTresor(); } catch (e) { } await new Promise(r => setTimeout(r, 300));
    o.tresor = typeof TRESOR_APERCU !== "undefined" && !!TRESOR_APERCU; o.texte = /aperçu admin|🛠️ Admin/.test(document.body.innerText); return o; }, TRACES_ADMIN);
  await ctx.close(); return Object.assign(r, { err });
}
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const q of ["2026-12-03T10:00:00", "2026-12-20T10:00:00", "2026-12-31T22:00:00", "2027-01-01T10:00:00"]) {
    const j = await voir(b, { role: "perso", nom: "Clément" }, q, true), d = q.slice(0, 10);
    ok(!j.err.length, d + " · 0 erreur JS " + JSON.stringify(j.err));
    ok(!j.barre && !j.saison && !j.circuits && !j.tresor && !j.texte && !j.accessoires, d + " · joueur, même en forçant : ni barre admin, ni saison simulée, ni Circuits 2027, ni aperçu du trésor, ni planche des accessoires " + JSON.stringify(j));
    ok(!j.traces.length && !j.reglTexte, d + " · joueur, Réglages ouverts de force : aucun bloc admin dans la page " + JSON.stringify(j.traces));
  }
  const a = await voir(b, { role: "admin" }, "2026-11-25T10:00:00", true);
  ok(!a.err.length && a.barre && a.circuits && a.accessoires && a.traces.includes("regl-adm") && a.reglTexte, "témoin : l'admin, mode admin allumé, a la petite barre et le bloc, ouvre Circuits 2027 et la planche des accessoires " + JSON.stringify(a));
  const c = await voir(b, { role: "admin" }, "2026-11-25T10:00:00", false);
  ok(!c.barre && !c.circuits && !c.accessoires && !c.apercus.length, "admin, mode admin éteint : ni barre ni aperçu (comme un joueur) ; le bloc ne garde que la gestion " + JSON.stringify(c));
  /* v21.65 · chaque aperçu à sa date (heure vraie) */
  const tous = ["mj1", "mj2", "mj3", "mj4", "mj5", "mj6", "mj7", "mj8", "mj9", "mj11", "mj12", "ticket", "circuits", "rideau", "fete", "coupe", "acc"];
  const attendu = {
    "2026-12-02T10:00:00": tous.concat(["avent", "tresor"]),
    "2027-01-01T10:00:00": tous.concat(["tresor"]),
    "2027-02-01T10:00:00": ["mj2", "mj3", "mj4", "mj5", "mj6", "mj7", "mj8", "mj9", "mj11", "mj12", "ticket", "tresor"],
    "2027-10-01T10:00:00": ["mj11", "mj12", "ticket", "tresor"],
    "2027-10-31T10:00:00": ["mj11", "mj12", "ticket", "tresor"],
    "2027-11-01T10:00:00": ["mj11", "mj12", "tresor"] };
  for (const q of Object.keys(attendu)) {
    const x = await voir(b, { role: "admin" }, q, true), d = q.slice(0, 10), vu = x.apercus.slice().sort().join(), voulu = attendu[q].slice().sort().join();
    ok(!x.err.length && vu === voulu, d + " · admin : les aperçus proposés sont ceux du jour " + JSON.stringify({ vu: x.apercus, voulu: attendu[q], err: x.err }));
  }
  await b.close(); process.exit(ko.length ? 1 : 0);
})();
