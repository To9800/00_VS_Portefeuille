/* Test (02/12/2026, décision de Théo) · 🧝 « Lutin impatient » (v21.61) : badge offert à TOUS les pilotes en excuse pour le nouveau départ des jeux de Noël.
   Gagné dès que le serveur envoie la remise à zéro de l'Avent (V121, « repart »), gardé pour toujours sur l'appareil ; seule exception au tour de chauffe
   (visible en décembre à côté du nom, sans les autres badges) ; annoncé une seule fois par une fenêtre (« 🔧 Nouveau départ des jeux de Noël »,
   boutons « 🧝 Voir mon badge » et « Fermer », bouton retour du téléphone). Fausses données uniquement (serveur Google intercepté).
   🏅🎮 v23.78 (Théo, 15/12) : le Lutin est un badge des JEUX : il n'est plus sur la ligne du Classement de la Bourse, il s'affiche à côté du nom
   dans les classements des jeux (nomJeuxLigne, posé ici dans une bande de test « .pos-jx » sous le Classement pour les contrôles de dessin et de toucher).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tlutin.js   (PORT=… pour un autre port ; CAPTURES=dossier pour les captures) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", CAP = process.env.CAPTURES || "/tmp";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, quand) => ({ ok: true, version: 87, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)].concat(quand >= "2027" ? [ligne(202612, 1005, 0.003), ligne(202701, 1010, 0.002 + i / 1000)] : []) })),   // janvier 2027 : la saison a ses premiers mois (sinon pas de ligne au Classement)
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]].concat(quand >= "2027" ? [[202612, 0.004], [202701, 0.003]] : []), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m) => { console.log((c ? "OUI " : "NON ") + m); if (!c) ko.push(m); };
const TXT = "🎄 Lutin impatient : offert à tous les pilotes le 2 décembre 2026, pour le nouveau départ des jeux de Noël (même parcours pour tout le monde). Merci de votre patience !";
(async () => {
  const b = await chromium.launch(), err = [];
  const S = { repart: 0, muet: false };   // repart 0 = serveur pas encore à jour ; muet = le serveur ne répond plus
  async function page(ctx, quand, theme) {
    const p = await ctx.newPage();
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.clock.install({ time: new Date(quand) });
    await p.route("https://script.google.com/**", r => { if (S.muet) return r.abort();
      const c = JSON.parse(r.request().postData() || "{}");
      if (c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, mes: {} }) });
      if (c.action === "avent") return r.fulfill({ contentType: "application/json", body: JSON.stringify(Object.assign({ ok: true, ouvert: true, mes: {}, cases: [1, 2], mesEssais: {} }, S.repart ? { repart: S.repart } : {})) });
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Kévin" }, quand)) }); });
    await p.addInitScript(th => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "gpVu.2026:202612", "gpVu.2027:202701"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); }
      if (th) localStorage.setItem("versus.theme", th);
      window.__annonces = 0; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains("lutin-an")) window.__annonces++; }))).observe(document, { childList: true, subtree: true }); }, theme || "");
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && document.querySelectorAll(".pos[data-nom]").length >= 5, null, { timeout: 20000 }); await p.clock.runFor(4000);
    return p;
  }
  /** la ligne des jeux de chaque pilote (le vrai nomJeuxLigne), posée sous le Classement : c'est là que vit le Lutin depuis v23.78 */
  const poserJx = p => p.evaluate(() => { document.querySelectorAll(".jx-lutin-test").forEach(x => x.remove()); if (typeof nomJeuxLigne !== "function" || !D || !D.personnes) return;
    const z = document.createElement("div"); z.className = "jx-lutin-test"; z.innerHTML = D.personnes.map(x => '<div class="pos-jx" data-nom="' + x.nom + '" style="padding:6px 16px;font:600 15px var(--f-text)">' + nomJeuxLigne(x.nom) + "</div>").join("");
    (document.querySelector("#v-classement") || document.body).prepend(z); });
  const lutinBourse = p => p.evaluate(() => document.querySelectorAll(".pos[data-nom] .bdg.lutin").length);
  const lignes = p => poserJx(p).then(() => p.evaluate(() => [...document.querySelectorAll(".pos-jx[data-nom]")].map(el => ({ nom: el.dataset.nom, lutin: el.querySelectorAll(".bdg.lutin").length, bdg: el.querySelectorAll(".bdg").length, t: (el.querySelector(".bdg.lutin") || {}).dataset ? el.querySelector(".bdg.lutin").dataset.bdg : "" }))));
  const annonces = p => p.evaluate(() => window.__annonces);
  const debordeAn = pp => pp.evaluate(() => { const c = document.querySelector(".lutin-an .rv-c"); if (!c) return false; const r = c.getBoundingClientRect();
    return document.documentElement.scrollWidth <= window.innerWidth + 1 && r.left >= 0 && r.right <= window.innerWidth + 1 && [...c.querySelectorAll("*")].every(e => { const q = e.getBoundingClientRect(); return q.left >= r.left - 1 && q.right <= r.right + 1; }); });
  const contenuAn = pp => pp.evaluate(() => { const o = document.querySelector(".lutin-an"); if (!o) return null; const t = o.textContent, ico = o.querySelector(".ea-ico");
    return { titre: /🔧 Nouveau départ des jeux de Noël/.test(t), zero: /repartent à zéro/.test(t), parcours: /même parcours pour tout le monde/.test(t), merci: /Merci pour votre patience/.test(t),
      grand: !!ico && !!ico.querySelector("svg.lutin-svg") && parseFloat(getComputedStyle(ico.querySelector("svg.lutin-svg")).width) >= 90 && !/🧝/.test(o.innerText), nom: /Lutin impatient/.test(t) && /Offert à tous les pilotes/.test(t),
      phrase: /Il est maintenant à côté de ton nom, et de celui de chaque pilote, dans le Classement/.test(t), voir: !!o.querySelector('[data-lt="voir"]'), fermer: !!o.querySelector('[data-lt="ok"]') }; });

  // 1 · serveur pas encore à jour : aucun 🧝 nulle part
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, serviceWorkers: "block" });
  let p = await page(ctx, "2026-12-03T19:00:00");
  let L = await lignes(p);
  ok(L.length === 5 && L.every(x => !x.lutin) && !(await p.evaluate(() => document.querySelector(".lutin-svg, .bdg.lutin") || lutinOffert())) && await annonces(p) === 0, "sans « repart » : aucun 🧝, aucune annonce " + JSON.stringify(L.map(x => x.lutin)));
  await p.mouse.click(200, 30); await p.clock.runFor(500);   // un vrai geste : le bouton retour est armé

  // 2 · le serveur envoie « repart » : 🧝 à côté de chaque pilote, la bulle, l'annonce
  S.repart = 1796300000000;
  await p.evaluate(() => chargerAvent(true)); await p.clock.runFor(3000);
  L = await lignes(p);
  ok(L.length === 5 && L.every(x => x.lutin === 1) && NOMS.every(n => L.some(x => x.nom === n)), "avec « repart » : 🧝 à côté du nom de chaque pilote dans les classements des jeux " + JSON.stringify(L.map(x => x.nom + ":" + x.lutin)));
  ok(await lutinBourse(p) === 0, "Classement de la Bourse : aucun 🧝 (c'est un badge des jeux, v23.78)");
  ok(L.every(x => x.bdg === 1), "en décembre, aucun autre badge sur les lignes " + JSON.stringify(L.map(x => x.bdg)));
  ok(await p.evaluate(() => badgesPossedes("Théo").length === 0 && badgesAffiches("Kévin").length === 0 && badgesAffiches("Kévin", null, "jeux").map(b => b.id).join() === "lutin" && basesSeules()), "en décembre : rien dans les badges possédés (onglet Badges), seul le Lutin affiché (côté Jeux)");
  ok(await annonces(p) === 1 && !!(await p.$(".lutin-an")), "la fenêtre d'annonce est apparue");
  const C = await contenuAn(p);
  ok(C && Object.values(C).every(Boolean), "annonce : titre, 3 lignes, badge en grand, phrase du Classement, 2 boutons " + JSON.stringify(C));
  await p.clock.runFor(1500);
  const capA = CAP + "/tlutin-annonce-clair.png"; await p.screenshot({ path: capA });
  ok(await debordeAn(p), "annonce 390 px clair : rien ne déborde (" + capA + ")");
  await p.evaluate(() => history.back()); await p.clock.runFor(800);
  ok(!(await p.$(".lutin-an")) && await p.evaluate(() => vueActive()) === "classement", "le bouton retour du téléphone ferme l'annonce (on reste sur le Classement)");
  await poserJx(p);
  const bouge = pp => pp.evaluate(() => [...document.querySelectorAll(".bdg.lutin")].filter(x => x.classList.contains("tape") || x.getAnimations().length).length);
  const P = await p.evaluate(() => [...document.querySelectorAll(".pos-jx .bdg.lutin")].map(x => { const c = getComputedStyle(x), r = x.getBoundingClientRect();
    return { fond: /radial-gradient/.test(c.backgroundImage) && /46, 138, 87|23, 80, 47/.test(c.backgroundImage), lis: c.borderTopColor === "rgb(226, 177, 60)", rond: Math.abs(r.width - r.height) <= 3 && r.width <= 24 }; }));
  const D1 = await p.evaluate(() => ({ svg: [...document.querySelectorAll(".pos-jx .bdg.lutin")].map(x => { const s = x.querySelector("svg.lutin-svg"); return !!s && s.getBoundingClientRect().width >= 14; }), emoji: /🧝/.test(document.body.innerText) }));
  ok(D1.svg.length === 5 && D1.svg.every(Boolean) && !D1.emoji, "le lutin DESSINÉ (SVG) dans chaque pastille, aucun émoji 🧝 visible " + JSON.stringify(D1));
  ok(P.length === 5 && P.every(x => x.fond && x.lis && x.rond), "pastille ronde vert sapin, liseré doré, petite (≤ 24 px) " + JSON.stringify(P[0]));
  ok(await bouge(p) === 0, "sans toucher : aucun 🧝 ne bouge (aucune animation permanente)");
  await p.click('.pos-jx[data-nom="Devlin"] .bdg.lutin'); const anim = await p.evaluate(() => { const x = document.querySelector('.pos-jx[data-nom="Devlin"] .bdg.lutin'); return { tape: x.classList.contains("tape"), n: x.getAnimations().map(a => a.animationName) }; }); await p.clock.runFor(300);
  const bulle = await p.evaluate(() => { const t = document.querySelector("#toast"); return t && !t.hidden ? t.querySelector(".tst-t").textContent : ""; });
  ok(bulle === TXT, "1re bulle au toucher = l'explication complète : " + bulle);
  ok(anim.tape && anim.n.includes("lutinTape"), "au toucher, il tape du pied (animation lutinTape) " + JSON.stringify(anim));
  await p.clock.runFor(1000);
  ok(await bouge(p) === 0, "l'animation ne se joue qu'une fois (finie après 0,6 s)");
  const lire = () => p.evaluate(() => { const t = document.querySelector("#toast"); return t && !t.hidden ? t.querySelector(".tst-t").textContent : ""; });
  await p.click('.pos-jx[data-nom="Théo"] .bdg.lutin'); await p.clock.runFor(300); const b2 = await lire(); await p.clock.runFor(1000);
  await p.click('.pos-jx[data-nom="Théo"] .bdg.lutin'); await p.clock.runFor(300); const b3 = await lire();
  ok(b2 && b3 && b2 !== TXT && b3 !== b2 && !/🧝/.test(b2 + b3), "la bulle change d'un toucher à l'autre : « " + b2 + " » puis « " + b3 + " »");
  ok(await p.evaluate(() => vueActive()) === "classement", "toucher le badge n'ouvre pas la fiche");
  await p.clock.runFor(8000);
  // vitrine (en-tête de la fiche) : le Lutin aussi
  await p.evaluate(() => ouvrirFicheDe("Clément")); await p.clock.runFor(2000);
  ok(await p.evaluate(() => document.querySelectorAll(".f-tete .bdg.lutin").length === 1 && document.querySelectorAll(".f-tete .bdg").length === 1), "vitrine : 🧝 à côté du nom dans l'en-tête de la fiche, seul");
  await p.evaluate(() => allerA("classement")); await p.clock.runFor(2000);

  // 3 · une seule annonce : nouvel état du serveur, nouveau rendu → pas de 2e annonce
  await p.evaluate(() => chargerAvent(true)); await p.clock.runFor(3000); await p.evaluate(() => rendreVue("classement")); await p.clock.runFor(2000);
  ok(await annonces(p) === 1 && !(await p.$(".lutin-an")), "l'annonce une seule fois (après un nouvel état et un nouveau rendu)");

  // captures 390 px, clair
  const capt = async (pp, nom) => { await poserJx(pp); const el = await pp.$('.pos-jx[data-nom="Théo"]'); const f = CAP + "/" + nom; await (el ? el.screenshot({ path: f }) : pp.screenshot({ path: f })); await pp.screenshot({ path: f.replace(".png", "-page.png") }); return f; };
  const debord = pp => pp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1 && [...document.querySelectorAll(".pos[data-nom]")].every(el => el.getBoundingClientRect().right <= window.innerWidth + 1));
  await p.evaluate(() => { window.scrollTo(0, 0); const t = document.querySelector("#toast"); if (t) t.hidden = true; });
  const c1 = await capt(p, "tlutin-clair.png");
  const zoom = async (pp, nom) => { const r = await pp.evaluate(() => { const x = document.querySelector('.pos-jx[data-nom="Théo"]'); const q = x.getBoundingClientRect(); return { x: q.left, y: q.top, w: Math.min(260, q.width), h: q.height }; }); await pp.screenshot({ path: CAP + "/" + nom, clip: { x: r.x, y: r.y, width: r.w, height: r.h } }); return CAP + "/" + nom; };
  const z1 = await zoom(p, "tlutin-badge-clair.png"); console.log("capture du badge (clair) : " + z1);
  const x4 = async (pp, nom) => { await pp.evaluate(() => { const b = document.querySelector('.pos-jx[data-nom="Théo"] .bdg.lutin').cloneNode(true), z = document.createElement("div");
      z.id = "zoom4"; z.style.cssText = "position:fixed;left:0;top:0;z-index:999;padding:20px;background:var(--panel);width:130px;height:130px"; b.style.cssText = "transform:scale(4);transform-origin:0 0;margin:0"; z.appendChild(b); document.body.appendChild(z); });
    await pp.screenshot({ path: CAP + "/" + nom, clip: { x: 0, y: 0, width: 130, height: 130 } }); await pp.evaluate(() => document.getElementById("zoom4").remove()); return CAP + "/" + nom; };
  console.log("gros plan ×4 (clair) : " + await x4(p, "tlutin-pastille-x4-clair.png"));
  ok(await debord(p), "390 px clair : pas de débordement (" + c1 + ")");
  await p.close();

  // 4 · rechargement sans réponse du serveur : toujours là, pas de 2e annonce
  S.muet = true;
  p = await page(ctx, "2026-12-03T19:30:00", "dark");
  L = await lignes(p);
  ok(L.length === 5 && L.every(x => x.lutin === 1 && x.bdg === 1) && await lutinBourse(p) === 0, "rechargement sans serveur : 🧝 toujours là (classements des jeux), seul " + JSON.stringify(L.map(x => x.lutin)));
  ok(await annonces(p) === 0, "pas de nouvelle annonce au rechargement");
  ok(await p.evaluate(() => document.documentElement.getAttribute("data-theme")) === "dark", "thème sombre appliqué");
  await p.evaluate(() => { window.scrollTo(0, 0); const t = document.querySelector("#toast"); if (t) t.hidden = true; });
  const c2 = await capt(p, "tlutin-sombre.png");
  const z2 = await zoom(p, "tlutin-badge-sombre.png"); console.log("capture du badge (sombre) : " + z2);
  console.log("gros plan ×4 (sombre) : " + await x4(p, "tlutin-pastille-x4-sombre.png"));
  ok(await debord(p), "390 px sombre : pas de débordement (" + c2 + ")");
  await p.close(); await ctx.close();

  // 5 · janvier : le Lutin rejoint les badges possédés (onglet Badges, épinglable)
  S.muet = false;
  const ctxJ = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await ctxJ.addInitScript(() => { if (!localStorage.getItem("versus.lutin")) localStorage.setItem("versus.lutin", "1796300000000"); });
  p = await page(ctxJ, "2027-01-05T19:00:00");
  ok(!!(await p.$(".lutin-an")), "annonce pas encore vue sur cet appareil : elle s'affiche");
  await p.click('.lutin-an [data-lt="ok"]'); await p.clock.runFor(500);
  ok(!(await p.$(".lutin-an")) && await p.evaluate(() => stock.get("versus.lutinVu") === "1"), "« Fermer » ferme l'annonce (vue pour toujours)");
  ok(await p.evaluate(() => saisonJouee() && badgesPossedes("Nicolas").some(b => b.id === "lutin") && badgesAffiches("Nicolas", { badgesj: ["lutin"] }, "jeux").map(b => b.id).join() === "lutin" && !badgesAffiches("Nicolas", { badges: ["lutin"] }).some(b => b.id === "lutin")), "janvier : 🧝 parmi les badges possédés, épinglable côté Jeux (jamais côté Bourse)");
  await p.close(); await ctxJ.close();

  // 5 bis · sombre, depuis l'onglet Mois : « 🧝 Voir mon badge » ferme, emmène au Classement et fait briller la ligne du pilote
  const ctxV = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctxV.addInitScript(() => { if (!localStorage.getItem("versus.lutin")) localStorage.setItem("versus.lutin", "1796300000000"); });
  p = await page(ctxV, "2026-12-04T10:00:00", "dark");
  ok(await annonces(p) === 1 && !!(await p.$(".lutin-an")), "sombre : l'annonce s'affiche");
  await p.clock.runFor(1500);
  const capS = CAP + "/tlutin-annonce-sombre.png"; await p.screenshot({ path: capS });
  ok(await debordeAn(p), "annonce 390 px sombre : rien ne déborde (" + capS + ")");
  await p.evaluate(() => allerA("mois")); await p.clock.runFor(800);
  await p.click('.lutin-an [data-lt="voir"]'); await p.clock.runFor(600);
  const V = await p.evaluate(() => ({ an: !!document.querySelector(".lutin-an"), vue: vueActive(), brille: [...document.querySelectorAll("#v-classement .pos.lutin-vu")].map(x => x.dataset.nom) }));
  ok(!V.an && V.vue === "classement" && V.brille.join() === "Kévin", "« 🧝 Voir mon badge » : fenêtre fermée, Classement, la ligne de Kévin brille " + JSON.stringify(V));
  await p.clock.runFor(4000);
  ok(await p.evaluate(() => !document.querySelector(".pos.lutin-vu")), "la ligne arrête de briller après quelques secondes");
  await poserJx(p); await p.click('.pos-jx[data-nom="Clément"] .bdg.lutin'); const rm = await p.evaluate(() => { const x = document.querySelector('.pos-jx[data-nom="Clément"] .bdg.lutin'), t = document.querySelector("#toast"); return { tape: x.classList.contains("tape"), n: x.getAnimations().length, bulle: !!t && !t.hidden }; });
  ok(!rm.tape && !rm.n && rm.bulle, "« réduire les animations » : pas de rebond, seulement la bulle " + JSON.stringify(rm));
  await p.close(); await ctxV.close();

  // 6 · simulation (date simulée) : jamais distribué
  const ctxS = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  S.repart = 0;   // la page s'ouvre normalement, puis passe en simulation (une date simulée posée avant l'ouverture bloque l'appli sous l'horloge de test)
  p = await page(ctxS, "2026-12-03T19:00:00");
  S.repart = 1796300000000;
  await p.evaluate(() => { simulation = () => true; recevoirAvent({ ok: true, ouvert: true, mes: {}, cases: [1], repart: 1796300000000 }); distribuerLutin(1796300000000); }); await p.clock.runFor(2000);
  ok(await p.evaluate(() => !lutinOffert() && !document.querySelector(".bdg.lutin") && !document.querySelector(".lutin-an")), "simulation : le Lutin n'est jamais distribué, aucune annonce");
  await p.close(); await ctxS.close();

  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
