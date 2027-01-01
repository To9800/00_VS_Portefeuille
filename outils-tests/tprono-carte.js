/* Test (Théo, 17/12/2026 : « Pronostic le A direct, et le B pour le rival de la saison, corrige le défaut aussi ») :
   🔮 le pronostic en « carte à retourner » (maquette A) et 😈 le rival en « avis de recherche » (maquette R2). Seulement le dessin : mêmes envois, mêmes données.
   1. Fenêtre de mars (25/02/2027, Théo) : dos de carte (3 pastilles, « Retourner la carte »), la vraie règle du mois (🫖 thé du Chapelier : +2 si juste, −1 si faux ;
      plus jamais « +1 par bonne réponse » seul en mars) → face (5 visages, Oui/Non, pole − / + et saisie directe, compteur n/3) → « Poser face cachée » envoie
      { vainqueur, indice, pole } → posée (bordée vert « ✓ Posée », tes 3 choix, « Modifier ») plus basse que l'ancien bloc → Modifier → Annuler.
   2. Février (25/01/2027) : « +1 par bonne réponse » ; mois sans pole : 2 questions, compteur n/2, pas de champ.
   3. Secret : la rangée « 🔮 Tout le monde a fait son pronostic 5/5 » (petits dos de carte), aussi basse que celle des cartes, sans aucun choix d'un autre pilote.
   4. Verdict (02/04/2027) : ✓ +2 / ✓ +1 / ✗ 0, « Au championnat +3 », les mêmes points que le calcul du championnat ; mauvais vainqueur en mars : ✗ −1.
   5. Rival (22/12/2026) : affiche « Recherché » à choisir (4 visages) → « Choisir Kévin » envoie { rival } → tampon « Secret », « Changer » ; en saison : petite bande ;
      fin de saison (05/01/2028) : « +3 ✓ » ou « Raté ».
   Partout : zones de toucher ≥ 44 px, rien ne déborde à 360 et 390 px, 0 erreur JS. Fausses données ; https://script.google.com/** intercepté.
   Lancer : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tprono-carte.js   (CAPTURES=dossier : captures 390 px clair et sombre) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, CAPT = process.env.CAPTURES || "", URL = "http://localhost:" + PORT + "/index.html";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const num = q => +q.slice(0, 10).replace(/-/g, "");
// les résultats inventés : chaque mois de 2027, Kévin gagne mars ; Théo finit devant Kévin (ou derrière si inverse)
const PERF = (k, i, inverse) => { if (k === 202703) return [0.01, 0.05, 0.02, 0.0, -0.01][i]; const base = [0.03, 0.01, 0.02, 0.0, -0.01][i]; return inverse && i < 2 ? [0.01, 0.03][i] : base; };
const SP = k => k === 202703 ? 0.021 : 0.004;
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function moisFinis(j) { const l = []; for (let k = 202611; ; k = k % 100 === 12 ? k + 89 : k + 1) { if (k >= Math.floor(j / 100)) break; l.push(k); } return l; }
function donnees(o) { const ks = moisFinis(num(o.quand));
  return { ok: true, version: 188, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
    personnes: (o.noms || NOMS).map((n, i) => { let v = 1000 + 10 * i; return { nom: n, rows: ks.map(k => { const r = PERF(k, i, o.inverse); v = Math.round(v * (1 + r)); return ligne(k, v, r); }) }; }),
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, SP(k)]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: o.cartes || {}, duels: {}, pronos: o.pronos || {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: o.mesCartes || {}, mesDuels: {},
    mesPronos: o.mesPronos || {}, monRival: o.monRival || {}, monVote: {} }; }
function repondre(c, o) { const a = c.action || "", j = num(o.quand), t = Date.parse(o.quand + "+01:00");
  if (a === "carte") { o.envois.push(c); return o.repCarte ? o.repCarte(c, o) : { ok: true, message: "Carte posée.", mesCartes: { [c.mois]: { c: c.carte } } }; }
  if (a === "prono" && o.repProno) { o.envois.push(c); return o.repProno(c, o); }
  if (a === "prono") { o.envois.push(c); return { ok: true, message: "Pronostic enregistré.", mesPronos: { [c.mois]: { v: c.vainqueur, i: c.indice, p: c.pole } } }; }
  if (a === "rival") { o.envois.push(c); return { ok: true, message: "Rival enregistré.", monRival: c.rival ? { r: c.rival } : null }; }
  if (a === "jeux") return j < 20270101 ? { ok: true, ouvert: false } : { ok: true, saison: 2027, ouvert: true, aujourdhui: j, fini: false, champions: [], classement: NOMS.map((nom, i) => ({ nom, pts: 10 - i, victoires: 1, grand: 0, rang: i + 1 })), mois: [], jours: {}, stats: {}, legendes: {} };
  if (a === "failles") return { ok: true, ouvert: false, maintenant: t };
  if (a === "semaine") return { ok: true, ouvert: j >= 20270101, maintenant: t, semaines: [] };
  if (a === "tresors") return { ok: true, tresors: [], trouves: [], total: 0, maintenant: t };
  if (a === "avent" || a === "aventCase") return { ok: true, ouvert: false, repart: 1, aujourdhui: j, maintenant: t, fige: false, cases: [], mes: {}, classements: {}, roi: [] };
  if (["awards", "voteAvent", "voteNoel"].includes(a)) return { ok: true, visible: false };
  if (["faillesEvt", "faillesFin", "tickets", "mj", "coffre", "enquete", "historique", "orientation", "aurore", "photo"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil", "signaler"].includes(a)) return { ok: true };
  return donnees(o); }
async function page(b, o) {
  o.envois = [];
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.anim ? "no-preference" : "reduce" }), p = await ctx.newPage(), err = [];
  if (o.gpVu) await ctx.addInitScript(v => { window.__GPVU = v; }, o.gpVu);   // 🏁 la course de ce mois pas encore regardée
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand + "+01:00"));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } const corps = JSON.stringify(repondre(c, o)); setTimeout(() => r.fulfill({ contentType: "application/json", body: corps }).catch(() => { }), (c.action === "prono" || c.action === "rival") && o.delai || 0); });
  await p.addInitScript(() => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:bourse", "jxOnglet:jouer", "revele:209912", "legVues:[\"ex.double\",\"ex.comeback\",\"ex.devin\"]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    ["2026", "2027", "2028"].forEach(y => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, (window.__GPVU && window.__GPVU[y]) || (y + "12")); localStorage.setItem("versus.baVu." + y, "999999"); }); });
  await p.goto(URL + "#trophees");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: ".tuto, .nv-bulle, .ann-tzo { display: none !important; }" });
  return { ctx, p, err };
}
const VOILES = ".tuto, .revel:not(.dv-ov), .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .nv-bulle, .f1-ov, .leg-an, .fa-roi-an, .pg-aff, [role=dialog]";
const nettoyer = p => p.evaluate(v => { document.querySelectorAll(v).forEach(x => x.remove()); document.documentElement.classList.remove("fige"); const t = document.querySelector("#toast"); if (t) t.hidden = true; }, VOILES);
async function auStand(p, y) {
  await p.evaluate(async ([y, v]) => { document.querySelectorAll(v).forEach(x => x.remove()); jxChoisir("bourse"); ETAT.podium = "stand"; garder(); GP_CHAUFFE = false; choisirSaison(y); allerA("trophees"); rendreTrophees();
    await new Promise(r => setTimeout(r, 500)); document.querySelectorAll(v).forEach(x => x.remove()); }, [y, VOILES]);
}
const clic = async (p, sel) => { await nettoyer(p); await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(350); };
/** le bloc (titre h3 + ce qui suit) dont le titre contient re : hauteur, texte, petits boutons, débordements */
const bloc = (p, re) => p.evaluate(re => {
  const h = [...document.querySelectorAll("#v-trophees h3.s-h3")].find(x => new RegExp(re).test(x.textContent)); if (!h) return null;
  const d = h.parentElement, z = d.nextElementSibling, a = d.getBoundingClientRect().top, b = z.getBoundingClientRect().bottom;
  const bs = [...z.querySelectorAll("button, input")].filter(x => x.offsetParent && !x.disabled && !x.classList.contains("qr"));   // le « ? » d'aide commun : zone de toucher agrandie par ::after (vérifiée à part)
  const petits = bs.map(x => { const r = x.getBoundingClientRect(); return { t: (x.innerText || x.id || "").trim().slice(0, 16), w: Math.round(r.width), h: Math.round(r.height) }; }).filter(x => x.h < 44 || x.w < 44);
  const sort = [...z.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 0.5 || r.left < -0.5); }).map(e => e.className).slice(0, 3);
  return { h: Math.round(b - a), txt: z.innerText.replace(/\s+/g, " "), cls: z.className, petits, sort, deb: document.documentElement.scrollWidth > innerWidth + 1 };
}, re);
async function capture(p, re, nom) {
  if (!CAPT) return; await nettoyer(p);
  const r = await p.evaluate(re => { [...document.querySelectorAll("body *")].forEach(x => { if (!x.closest(".dv-ov") && getComputedStyle(x).position === "fixed" && !x.closest("nav, .onglets, header")) x.style.visibility = "hidden"; });   // bandeaux flottants : pas sur la capture
    const h = /^[.#]/.test(re) ? document.querySelector("#v-trophees " + re) : [...document.querySelectorAll("#v-trophees h3.s-h3")].find(x => new RegExp(re).test(x.textContent)); if (!h) return null;
    const d = h.matches("h3") ? h.parentElement : h, z = h.matches("h3") ? d.nextElementSibling : h; d.scrollIntoView({ block: "start" }); scrollBy(0, -70);
    const a = d.getBoundingClientRect().top, b = z.getBoundingClientRect().bottom; return { a, b }; }, re);
  if (!r) { console.log("   (capture " + nom + " : bloc absent)"); return; }
  await p.waitForTimeout(200); await p.evaluate(() => document.querySelectorAll(".revel:not(.dv-ov)").forEach(x => x.remove()));
  await p.screenshot({ path: path.join(CAPT, nom + ".png"), clip: { x: 0, y: Math.max(0, r.a - 12), width: await p.evaluate(() => innerWidth), height: Math.min(r.b - r.a + 24, 844 - Math.max(0, r.a - 12)) } });
}
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
  const ANCIEN_POSE = +(process.env.ANCIEN_POSE || 411);   // hauteur de l'ancien bloc « pronostic enregistré » (titre compris), mesurée sur main (v23.97) à 390 px le 17/12/2026

  /* ---------- 1. la fenêtre de mars : dos → face → posée → modifier → annuler ---------- */
  for (const sombre of [false, true]) for (const w of [390, 360]) {
    const sfx = (sombre ? "sombre" : "clair") + (w === 390 ? "" : "-360"), tag = " (" + sfx + ")", premier = !sombre && w === 390;
    const o = { quand: "2027-02-25T10:00:00", sombre, w }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    let r = await bloc(p, "Pronostic");
    if (premier) {
      ok(r && /pr-dos/.test(await p.evaluate(() => document.querySelector("#prono-retourner") ? "pr-dos" : "")), "mars : la carte commence de dos (« Retourner la carte »)");
      ok(r && /Pronostic de mars/i.test(r.txt) && /3 questions · révélée le 1er mars\s+ou dès que les 5 ont joué/.test(r.txt), "mars : dos « Pronostic de mars · 3 questions · révélée le 1er mars ou dès que les 5 ont joué » — " + (r && r.txt.slice(0, 90)));
      ok(r && /🫖 Qui gagne : \+2 si juste, −1 si faux/.test(r.txt) && !/^\+1 par bonne réponse|· \+1 par bonne réponse/.test(r.txt), "mars (défaut corrigé) : la règle dit « 🫖 Qui gagne : +2 si juste, −1 si faux », jamais « +1 par bonne réponse » seul");
    }
    ok(r && !r.petits.length && !r.sort.length && !r.deb, "dos : zones de toucher ≥ 44 px, rien ne déborde" + tag + " " + JSON.stringify(r && [r.petits, r.sort]));
    await capture(p, "Pronostic", "1-prono-dos-" + sfx);
    await clic(p, "#prono-retourner");
    r = await bloc(p, "Pronostic");
    const f = await p.evaluate(() => ({ pil: document.querySelectorAll(".pr-pil button").length, compte: (document.querySelector(".pr-compte") || {}).textContent, the: (document.querySelector(".pr-qh .pr-the") || {}).textContent || "", secret: (document.querySelector(".pr-secret") || {}).textContent || "", okDis: (document.querySelector("#prono-ok") || {}).disabled, pole: !!document.querySelector("#prono-pole") }));
    if (premier) {
      ok(f.pil === 5 && f.compte === "0/3" && f.pole && f.okDis, "face : 5 visages, compteur 0/3, champ de la pole, « Poser face cachée » grisé tant que rien n'est choisi " + JSON.stringify(f));
      ok(/🫖 juste \+2 · faux −1/.test(f.the) && /🫖 Qui gagne : \+2 si juste, −1 si faux/.test(f.secret), "face, mars : « 🫖 juste +2 · faux −1 » sur la question du vainqueur et dans la ligne du secret");
    }
    if (premier) ok(/révélée le 1er mars, ou dès que les 5 ont joué \(alors plus de changement\)/.test(f.secret) && /🅿️ Le S&P 500 en mars, en %/i.test(r.txt) && await p.evaluate(() => !!document.querySelector(".pr-champ .qr, .pr-champ [data-regles], .pr-champ button")), "face : « révélée le 1er mars, ou dès que les 5 ont joué (alors plus de changement) », « 🅿️ Le S&P 500 en mars, en % », le « ? » de la pole");
    ok(r && !r.petits.length && !r.sort.length && !r.deb, "face : zones de toucher ≥ 44 px, rien ne déborde" + tag + " " + JSON.stringify(r && [r.petits, r.sort]));
    await clic(p, '[data-pv="Kévin"]'); await clic(p, '[data-pi="h"]');
    for (let i = 0; i < 3; i++) await clic(p, '[data-pp="1"]');
    let pv = await p.evaluate(() => [document.querySelector("#prono-pole").value, document.querySelector(".pr-compte").textContent, document.querySelector('[data-pv="Kévin"]').getAttribute("aria-pressed")]);
    if (premier) ok(pv[0] === "+0,3" && pv[1] === "3/3" && pv[2] === "true", "face : Kévin choisi, Oui, + + + → « +0,3 », compteur 3/3 " + JSON.stringify(pv));
    await p.fill("#prono-pole", "1,8"); await p.waitForTimeout(150);
    await capture(p, "Pronostic", "2-prono-face-" + sfx);
    await clic(p, "#prono-ok"); await p.waitForTimeout(400);
    if (premier) ok(o.envois.length === 1 && o.envois[0].vainqueur === "Kévin" && o.envois[0].indice === "h" && o.envois[0].pole === 1.8 && o.envois[0].mois === 202703, "« Poser face cachée » envoie le même pronostic qu'avant (action prono, mars, Kévin, h, 1,8) " + JSON.stringify(o.envois[0] || {}));
    r = await bloc(p, "Pronostic");
    const ps = await p.evaluate(() => ({ posee: !!document.querySelector(".pr-dos.posee"), sceau: (document.querySelector(".pr-sceau") || {}).textContent, chips: [...document.querySelectorAll(".pr-chips i")].map(i => i.textContent), modif: (document.querySelector("#prono-modif") || {}).textContent }));
    if (premier) {
      ok(ps.posee && ps.sceau === "✓ Posée" && JSON.stringify(ps.chips) === JSON.stringify(["Kévin", "📈 plus de +1 %", "🅿️ +1,8 %"]) && ps.modif === "Modifier", "posée : carte bordée vert « ✓ Posée », tes 3 choix, « Modifier » " + JSON.stringify(ps));
      ok(r && r.h < ANCIEN_POSE, "posée : plus basse que l'ancien bloc (" + (r && r.h) + " px < " + ANCIEN_POSE + " px)");
      console.log("   hauteur posée : " + (r && r.h) + " px (ancien : " + ANCIEN_POSE + " px)");
    }
    ok(r && !r.petits.length && !r.sort.length && !r.deb, "posée : zones de toucher ≥ 44 px, rien ne déborde" + tag + " " + JSON.stringify(r && [r.petits, r.sort]));
    await capture(p, "Pronostic", "3-prono-posee-" + sfx);
    if (premier) {
      await clic(p, "#prono-modif");
      const m = await p.evaluate(() => ({ v: (document.querySelector('.pr-pil [aria-pressed="true"]') || {}).dataset, pole: document.querySelector("#prono-pole").value, c: document.querySelector(".pr-compte").textContent, an: !!document.querySelector("#prono-annuler") }));
      ok(m.v && m.v.pv === "Kévin" && m.pole === "+1,8" && m.c === "3/3" && m.an, "Modifier : la face revient avec tes choix (Kévin, +1,8, 3/3) et « Annuler » " + JSON.stringify(m));
      await clic(p, "#prono-annuler");
      ok(await p.evaluate(() => !!document.querySelector(".pr-dos.posee")), "Annuler : retour à la carte posée, rien d'envoyé (" + o.envois.length + " envoi)");
      ok(o.envois.length === 1, "Annuler n'envoie rien");
    }
    errs.push(...err); await ctx.close();
  }

  /* ---------- 1 bis (21/12/2026, Théo : « les pronostics s'enregistrent mal », « rival c'est long ») : serveur lent (3 s) ---------- */
  { const o = { quand: "2027-02-25T10:00:00", delai: 3000 }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    await clic(p, "#prono-retourner"); await clic(p, '[data-pv="Kévin"]'); await clic(p, '[data-pi="h"]');
    await p.fill("#prono-pole", "1,8");
    await p.evaluate(() => { const b = document.querySelector("#prono-ok"); b.click(); }); await p.waitForTimeout(300);
    const t = await p.evaluate(() => ({ posee: !!document.querySelector(".pr-dos.posee"), chips: [...document.querySelectorAll(".pr-chips i")].map(i => i.textContent) }));
    ok(t.posee && t.chips.length === 3 && /Kévin/.test(t.chips[0]), "serveur lent : la carte posée s'affiche TOUT DE SUITE avec tes 3 choix " + JSON.stringify(t));
    await p.evaluate(() => envoyerProno(2027, 202703, "Théo", "b", 0)); await p.waitForTimeout(200);
    ok(o.envois.filter(e => e.action === "prono").length === 1, "serveur lent : un 2e envoi pendant l'attente est bloqué (un seul pronostic part, jamais l'ancien par-dessus)");
    await p.waitForTimeout(3300);
    ok(await p.evaluate(() => { const m = pronoDe(2027, moiPilote(), 202703); return !!m && m.v === "Kévin" && m.i === "h" && m.p === 1.8 && !m.envoi; }), "serveur lent : après la réponse, le pronostic gardé est bien celui envoyé");
    o.repProno = () => ({ ok: false, message: "Refusé (test)." });
    await p.evaluate(() => envoyerProno(2027, 202703, "Clément", "b", -2)); await p.waitForTimeout(3400);
    ok(await p.evaluate(() => { const m = pronoDe(2027, moiPilote(), 202703); return m.v === "Kévin" && m.p === 1.8; }), "refusé par le serveur : on revient au pronostic d'avant (rien de faux affiché)");
    await p.evaluate(() => choisirRival(2027, "Devlin")); await p.waitForTimeout(250);
    ok(await p.evaluate(() => (rivalDe(2027, moiPilote()) || {}).r === "Devlin"), "rival, serveur lent : le choix s'affiche tout de suite (avant la réponse)");
    await p.waitForTimeout(3300);
    errs.push(...err); await ctx.close(); }

  /* ---------- 2. février (sans piège sur le vainqueur) et un mois sans pole ---------- */
  { const o = { quand: "2027-01-25T10:00:00" }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    let r = await bloc(p, "Pronostic");
    ok(r && /\+1 par bonne réponse/.test(r.txt) && !/🫖/.test(r.txt), "février : « +1 par bonne réponse » (pas de thé du Chapelier) — " + (r && r.txt.slice(0, 90)));
    await p.evaluate(() => { const av = regleActive; window.regleActive = (id, k) => id === "pole" ? false : av(id, k); rendreTrophees(); }); await p.waitForTimeout(300);
    r = await bloc(p, "Pronostic"); ok(r && /2 questions/.test(r.txt) && (r.txt.match(/🅿️/g) || []).length === 0, "sans pole : dos « 2 questions », pas de pastille 🅿️");
    await clic(p, "#prono-retourner");
    const f = await p.evaluate(() => ({ c: document.querySelector(".pr-compte").textContent, pole: !!document.querySelector("#prono-pole"), q: document.querySelectorAll(".pr-q").length }));
    ok(f.c === "0/2" && !f.pole && f.q === 2, "sans pole : 2 questions, compteur 0/2, pas de champ " + JSON.stringify(f));
    await capture(p, "Pronostic", "2b-prono-face-sans-pole-clair");
    errs.push(...err); await ctx.close(); }

  /* ---------- 3. le secret : tout le monde a fait son pronostic (5/5), aucun choix d'un autre ---------- */
  for (const sombre of [false, true]) {
    const autres = {}; NOMS.slice(1).forEach(n => { autres[n] = { 202703: { cache: true, fait: true } }; });
    const o = { quand: "2027-02-25T10:00:00", sombre, pronos: { 2027: autres }, mesPronos: { 2027: { 202703: { v: "Kévin", i: "h", p: 1.8 } } } }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    await p.evaluate(() => { const d = document.querySelector("#st-fenetre"); if (d) d.open = true; }); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const pr = document.querySelector(".st-pel-pr"), ca = document.querySelector(".st-pel:not(.st-pel-pr)");
      return { t: pr && pr.querySelector(".st-pel-t").textContent, n: pr ? pr.querySelectorAll(".st-pel-p.ok").length : 0, hPr: pr && Math.round(pr.getBoundingClientRect().height), hCa: ca && Math.round(ca.getBoundingClientRect().height),
        dos: pr && getComputedStyle(pr.querySelector(".st-pel-p.ok .st-pel-c")).borderTopColor, txt: pr ? pr.innerText : "", page: document.querySelector("#v-trophees").innerText,
        bulles: pr ? [...pr.querySelectorAll(".st-pel-p")].map(z => z.dataset.bdg).join(" | ") : "" }; });
    if (!sombre) {
      ok(r.t && /🔮 Tout le monde a fait son pronostic\s*5\/5/.test(r.t) && r.n === 5, "secret : « 🔮 Tout le monde a fait son pronostic 5/5 » " + r.t);
      ok(r.dos === "rgb(61, 220, 151)", "secret : chaque pilote a un petit dos de carte du pronostic (bord vert) " + r.dos);
      ok(r.hPr <= r.hCa, "secret : la rangée du pronostic n'est pas plus haute que celle des cartes (" + r.hPr + " ≤ " + r.hCa + " px)");
      ok(!/%|📈|📉|🅿️/.test(r.txt + r.bulles) && (r.page.match(/plus de \+1 %/g) || []).length === 1, "secret : aucun choix d'un autre pilote dans la page (seulement les miens, une fois)");
    }
    await capture(p, ".st-etat", "4-peloton-5sur5-" + (sombre ? "sombre" : "clair"));
    errs.push(...err); await ctx.close();
  }

  /* ---------- 4. le verdict de mars, le 02/04/2027 ---------- */
  for (const [sombre, v, attendu] of [[false, "Kévin", ["✓ +2", "✓ +1", "✗ 0", "+3"]], [true, "Kévin", ["✓ +2", "✓ +1", "✗ 0", "+3"]], [false, "Devlin", ["✗ −1", "✓ +1", "✗ 0", "0"]]]) {
    const mes = { 202703: { v, i: "h", p: 1.8 } };
    const o = { quand: "2027-04-02T10:00:00", sombre, mesPronos: { 2027: mes }, pronos: { 2027: { Théo: mes, Clément: { 202703: { v: "Clément", i: "h", p: 2.0 } } } } }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    const r = await bloc(p, "Pronostic");
    const vd = await p.evaluate(() => ({ pts: [...document.querySelectorAll(".pr-verdict .pr-pts")].map(x => x.textContent), tot: (document.querySelector(".pr-tot b") || {}).textContent, txt: (document.querySelector(".pr-verdict") || {}).innerText || "",
      calc: (() => { const m = championnat(2027).mois.find(z => z.k === 202703), x = m && m.l.find(z => z.nom === "Théo"); return x && x.prono ? x.prono.pts : null; })() }));
    ok(JSON.stringify(vd.pts.concat(vd.tot)) === JSON.stringify(attendu), "verdict mars (" + v + (sombre ? ", sombre" : "") + ") : " + JSON.stringify(vd.pts.concat(vd.tot)));
    ok(vd.tot === (vd.calc > 0 ? "+" + vd.calc : vd.calc < 0 ? "−" + -vd.calc : "0"), "verdict : « Au championnat » = points du calcul du championnat (" + vd.calc + ")");
    if (v === "Kévin" && !sombre) ok(/Le plus proche : Clément \(\+2,0 %\)/.test(vd.txt) && /Il a fait \+2,1/.test(vd.txt), "verdict : « Il a fait +2,1 % », « Le plus proche : Clément (+2,0 %) »");
    ok(r && !r.sort.length && !r.deb, "verdict : rien ne déborde");
    await capture(p, "Pronostic", "5-prono-verdict-" + (v === "Devlin" ? "faux-" : "") + (sombre ? "sombre" : "clair"));
    errs.push(...err); await ctx.close();
  }

  /* ---------- 5. le rival : choisir, secret, en saison, fin de saison ---------- */
  for (const sombre of [false, true]) for (const w of [390, 360]) {
    const sfx = (sombre ? "sombre" : "clair") + (w === 390 ? "" : "-360"), premier = !sombre && w === 390;
    const o = { quand: "2026-12-22T10:00:00", sombre, w }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    let r = await bloc(p, "Rival");
    const a = await p.evaluate(() => ({ g: document.querySelectorAll(".rv2-grille button").length, vide: !!document.querySelector(".rv2-cadre.rv2-q"), dis: (document.querySelector("#rival-ok") || {}).disabled, t: (document.querySelector(".rv2-t") || {}).textContent }));
    if (premier) ok(a.g === 4 && a.vide && a.dis && a.t === "Recherché", "rival : affiche « Recherché » vide, 4 visages, bouton grisé " + JSON.stringify(a));
    if (premier) ok(r && r.h <= 265, "rival à choisir : affiche réduite de moitié (Théo, 17/12 : « réduis-la ») : " + (r && r.h) + " px ≤ 265 (avant : 508)");
    ok(r && !r.petits.length && !r.sort.length && !r.deb, "rival à choisir : zones ≥ 44 px, rien ne déborde (" + sfx + ") " + JSON.stringify(r && [r.petits, r.sort]));
    await capture(p, "Rival", "6-rival-a-choisir-" + sfx);
    await clic(p, '[data-rs="Kévin"]');
    const c = await p.evaluate(() => ({ nom: (document.querySelector(".rv2-nom") || {}).textContent, ok: (document.querySelector("#rival-ok") || {}).textContent }));
    if (premier) ok(c.nom === "Kévin" && c.ok === "Choisir Kévin", "rival : le portrait de Kévin sur l'affiche, « Choisir Kévin » " + JSON.stringify(c));
    await clic(p, "#rival-ok"); await p.waitForTimeout(300);
    if (premier) ok(o.envois.length === 1 && o.envois[0].action === "rival" && o.envois[0].rival === "Kévin" && o.envois[0].saison === 2027, "rival : même envoi qu'avant (action rival, 2027, Kévin) " + JSON.stringify(o.envois[0] || {}));
    r = await bloc(p, "Rival");
    const s = await p.evaluate(() => ({ tampon: (document.querySelector(".rv2-tampon") || {}).textContent, ch: !!document.querySelector("#rival-changer"), grille: !!document.querySelector(".rv2-grille") }));
    if (premier) ok(s.tampon === "Secret" && s.ch && !s.grille && /modifiable jusqu'au 31 décembre/.test(r.txt), "rival choisi : tampon « Secret », « modifiable jusqu'au 31 décembre », « Changer » " + JSON.stringify(s));
    ok(r && !r.petits.length && !r.sort.length && !r.deb, "rival choisi : zones ≥ 44 px, rien ne déborde (" + sfx + ")");
    if (premier) ok(r && r.h <= 215, "rival choisi : affiche réduite : " + (r && r.h) + " px ≤ 215 (avant : 390)");
    await capture(p, "Rival", "7-rival-choisi-" + sfx);
    if (premier) { await clic(p, "#rival-changer"); ok(await p.evaluate(() => document.querySelectorAll('.rv2-grille [aria-pressed="true"]').length === 1 && !!document.querySelector("#rival-annuler")), "« Changer » : la grille revient avec Kévin coché et « Garder Kévin »");
      await clic(p, "#rival-annuler"); ok(await p.evaluate(() => !!document.querySelector("#rival-changer")) && o.envois.length === 1, "« Garder Kévin » : retour à l'affiche, rien d'envoyé"); }
    errs.push(...err); await ctx.close();
  }
  { const o = { quand: "2027-05-05T10:00:00", monRival: { 2027: { r: "Kévin" } } }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    const m = await p.evaluate(() => { const x = document.querySelector(".rv2-mini"); return x ? x.innerText.replace(/\s+/g, " ") : null; });
    ok(m && /Recherché : Kévin/i.test(m) && /Toi 1er · lui 2e · \+3 en décembre/.test(m) && /devant ✓/.test(m), "en saison : petite bande « Recherché : Kévin · Toi 1er · lui 2e · devant ✓ » — " + m);
    ok(await p.evaluate(() => { const x = document.querySelector(".rv2-mini"), i = [...document.querySelectorAll("#v-trophees p.info")].find(e => /tout ce qui se joue/.test(e.textContent)); return !!x && !!i && x.nextElementSibling === i && document.querySelectorAll(".rv2-mini").length === 1; }), "v24.85 : l'avis de recherche est tout en bas, juste avant « tout ce qui se joue » (une seule fois)");
    await capture(p, ".rv2-mini", "8-rival-en-saison-clair");
    const cp = await p.evaluate(() => { const r = document.querySelector("#v-trophees .regles-mois"); return [Math.round(document.querySelector(".rv2-mini").getBoundingClientRect().height), r ? Math.round(r.getBoundingClientRect().height) : 0, !!document.querySelector("#v-classement .regles-mois")]; });
    ok(cp[0] <= 60 && cp[1] <= 125 && !cp[2], "v24.86 : avis de recherche et « ce mois-ci » compacts, et plus de « ce mois-ci » dans Classement (" + cp.join(", ") + ")");
    errs.push(...err); await ctx.close(); }
  for (const [sombre, inverse] of [[false, false], [true, false], [false, true]]) {
    const o = { quand: "2028-01-05T10:00:00", sombre, inverse, monRival: { 2027: { r: "Kévin" } } }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    const r = await bloc(p, "Rival"), t = await p.evaluate(() => (document.querySelector(".rv2-tampon") || {}).textContent);
    ok(inverse ? t === "Raté" && /pas de prime/.test(r.txt) : t === "+3 ✓" && /\+3 au championnat/.test(r.txt), "fin de saison" + (inverse ? " (derrière)" : "") + " : tampon « " + t + " »");
    ok(r && r.h <= 160 && !r.sort.length, "fin de saison : compacte (" + (r && r.h) + " px ≤ 160)");
    await capture(p, "Rival", "9-rival-fin-" + (inverse ? "rate-" : "") + (sombre ? "sombre" : "clair"));
    errs.push(...err); await ctx.close();
  }
  /* ---------- 6. 🔓 tout le monde a joué (Théo, 17/12/2026) : dévoilé et verrouillé avant le 1er, cartes et pronostics ---------- */
  { const CA = { Théo: "turbo", Kévin: "pluie", Clément: "turbo", Devlin: "pari", Nicolas: "pluie" }, PRS = { Théo: ["Kévin", "h", 1.8], Kévin: ["Théo", "b", -0.4], Clément: ["Clément", "h", 2.0], Devlin: ["Devlin", "b", 0.3], Nicolas: ["Kévin", "h", 0.9] };
    const cartes = (n5, cache) => { const t = {}; NOMS.forEach((n, i) => { t[n] = { 202703: i < n5 ? (cache ? { cache: true } : Object.assign({ c: CA[n], date: "2027-02-22" }, CA[n] === "pari" ? { cible: "Théo" } : {})) : undefined }; if (!t[n][202703]) delete t[n][202703]; }); return { 2027: t }; };
    const pronos = (n5, cache) => { const t = {}; NOMS.forEach((n, i) => { if (i < n5) t[n] = { 202703: cache ? { cache: true, fait: true } : { v: PRS[n][0], i: PRS[n][1], p: PRS[n][2] } }; }); return { 2027: t }; };
    const mes = { mesCartes: { 2027: { 202703: { c: "turbo", date: "2027-02-22" } } }, mesPronos: { 2027: { 202703: { v: "Kévin", i: "h", p: 1.8 } } } };
    // 4/5 : rien ne change (secret, modifiable)
    { const o = Object.assign({ quand: "2027-02-25T10:00:00", cartes: cartes(4, true), pronos: pronos(4, true) }, mes), { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      const r = await p.evaluate(() => ({ pdv: document.querySelectorAll(".pdv, .pdv-info").length, modif: !!document.querySelector("#prono-modif"), verrou: !!document.querySelector(".dv-verrou"), dv: !!devoileAVoir(), txt: document.querySelector("#v-trophees").innerText }));
      ok(!r.pdv && r.modif && !r.verrou && !r.dv && !/−0,4|📉 non/.test(r.txt), "4/5 : tout reste secret et modifiable (pas de bloc dévoilé, « Modifier » là, pas d'annonce)");
      errs.push(...err); await ctx.close(); }
    // 5/5 : dévoilé, verrouillé, annoncé
    for (const [sombre, w] of [[false, 390], [true, 390], [false, 360]]) {
      const o = Object.assign({ quand: "2027-02-25T10:00:00", sombre, w, cartes: cartes(5), pronos: pronos(5) }, mes), { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      await p.evaluate(() => { const d = document.querySelector("#st-fenetre"); if (d) d.open = true; }); await p.waitForTimeout(150);
      const r = await p.evaluate(() => ({ lignes: [...document.querySelectorAll(".pdv:not(.cm-bloc) .pdv-l, .pdv .pdv-l")].map(li => li.querySelector(".pdv-n").textContent + "=" + [...li.querySelectorAll(".pdv-c i")].map(i => i.textContent).join("/")),
        cartesBloc: [...document.querySelectorAll(".cm-bloc .cm-g li")].map(li => li.querySelector(".cm-n").textContent + "=" + ((li.querySelector(".cm-nc") || {}).textContent || "")),
        sceau: (document.querySelector(".pr-sceau") || {}).textContent, modif: !!document.querySelector("#prono-modif"), recap: !!document.querySelector(".pr-recap"), reprendre: !!document.querySelector("#c-reprendre, #c-reprendre-b"),
        tlm: (document.querySelector("#v-trophees").innerText.match(/tout le monde a joué/gi) || []).length, info: document.querySelectorAll(".pdv-info").length, hStand: Math.round(document.querySelector("#v-trophees").scrollHeight),
        ligne5: (() => { const li = [...document.querySelectorAll(".cm-g5 li")]; return li.length === 5 && new Set(li.map(x => Math.round(x.getBoundingClientRect().top))).size === 1 && li.every(x => x.scrollWidth <= x.clientWidth + 1); })(),
        tuiles: [...document.querySelectorAll(".main-cartes .carte")].every(c => c.disabled), pel: [...document.querySelectorAll(".st-pel-t")].map(t => t.textContent), lt: (document.querySelector(".st-lt") || {}).textContent }));
      ok(r.ligne5, "5/5 : les 5 cartes « Cartes de mars » sur une seule ligne, rien de coupé (" + w + " px)");
      if (!sombre && w === 390) {
        ok(JSON.stringify(r.lignes) === JSON.stringify(["Théo=🏆 Kévin/📈 plus de +1 %/🅿️ +1,8 %", "Kévin=🏆 Théo/📉 pas plus de +1 %/🅿️ −0,4 %", "Clément=🏆 Clément/📈 plus de +1 %/🅿️ +2,0 %", "Devlin=🏆 Devlin/📉 pas plus de +1 %/🅿️ +0,3 %", "Nicolas=🏆 Kévin/📈 plus de +1 %/🅿️ +0,9 %"]), "5/5 : « 🔮 Pronostics de mars posés par chacun », une carte retournée par pilote " + JSON.stringify(r.lignes));
        ok(r.cartesBloc.length === 5 && /Turbo/.test(r.cartesBloc[0]), "5/5 : « Cartes de mars posées par chacun » dès maintenant " + JSON.stringify(r.cartesBloc));
        ok(r.sceau === "🔒 Dévoilée" && !r.modif && !r.recap, "5/5 : mon pronostic « 🔒 Dévoilée », sans « Modifier » ni « Tes choix » (déjà dans « posés par chacun »)");
        ok(r.tuiles && !r.reprendre, "5/5 : cartes verrouillées (tuiles grisées, plus de « Reprendre »)");
        ok(/🔒 Tout le monde a joué : plus de changement/.test(r.lt) && r.tlm === 1 && !r.info, "5/5 : une seule phrase « 🔒 Tout le monde a joué : plus de changement », en haut (" + r.tlm + " fois)");
        ok(r.pel.length === 2 && /🃏 Cartes dévoilées\s*5\/5/.test(r.pel[0]) && /🔮 Pronostics dévoilés\s*5\/5/.test(r.pel[1]), "5/5 : peloton « 🃏 Cartes dévoilées 5/5 » et « 🔮 Pronostics dévoilés 5/5 » " + JSON.stringify(r.pel));
        console.log("   hauteur du Stand à 5/5 (" + w + " px) : " + r.hStand + " px (avant les corrections de la relecture : 4 210 px)");
        const an = await p.evaluate(() => { document.querySelectorAll(".revel").forEach(x => x.remove()); const w = devoileAVoir(); if (!w) return null; ouvrirDevoile(w); const o = document.querySelector(".dv-ov"); return { c: w.c, p: w.p, t: o && o.innerText.replace(/\s+/g, " "), apres: !!devoileAVoir() }; });
        ok(an && an.c && an.p && /Cartes et pronostics dévoilés/i.test(an.t) && /plus de changement/.test(an.t) && !an.apres, "5/5 : une annonce « Cartes et pronostics dévoilés », une seule fois " + JSON.stringify(an && (an.t || "").slice(0, 80)));
        await p.screenshot({ path: CAPT ? path.join(CAPT, "10-annonce-devoile-clair.png") : "/dev/null" }).catch(() => { });
        await p.evaluate(() => document.querySelectorAll(".dv-ov").forEach(x => x.remove()));
      }
      const m = await bloc(p, "Pronostics de mars"), sx = (sombre ? "sombre" : "clair") + (w === 390 ? "" : "-360"); ok(m && !m.sort.length && !m.deb, "5/5 : rien ne déborde (" + sx + ")");
      await capture(p, "Pronostics de mars", "10-pronos-devoiles-" + sx);
      await capture(p, "Cartes de mars", "10-cartes-devoilees-" + sx);
      await capture(p, "Pronostic", "10-prono-verrouille-" + sx);
      await capture(p, ".st-etat", "10-peloton-devoile-" + sx);
      errs.push(...err); await ctx.close();
    }
    // le 1er : comme avant (pas de verrou affiché, la ligne « cartes et pronostics de chacun » habituelle)
    { const o = Object.assign({ quand: "2027-03-02T10:00:00", cartes: cartes(5), pronos: pronos(5) }, mes), { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      const r = await p.evaluate(() => ({ info: document.querySelectorAll(".pdv-info").length, cm: !!document.querySelector(".cm-bloc .cq .cq-r") }));
      ok(!r.info && r.cm, "le 1er : comme avant (cartes et pronostics de chacun, pas de mention « dévoilés avant le 1er »)");
      errs.push(...err); await ctx.close(); }
    // une fois mars compté : ✓ / ✗ et points de chacun
    for (const sombre of [false, true]) {
      const o = Object.assign({ quand: "2027-04-02T10:00:00", sombre, cartes: cartes(5), pronos: pronos(5) }, mes), { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      const r = await p.evaluate(() => ({ l: [...document.querySelectorAll(".pdv .pdv-l")].map(li => li.querySelector(".pdv-n").textContent + "=" + [...li.querySelectorAll(".pdv-c i")].map(i => i.className).join("/") + "=" + ((li.querySelector(".pdv-pts") || {}).textContent || "")),
        calc: (() => { const m = championnat(2027).mois.find(z => z.k === 202703); return m.l.map(x => x.nom + "=" + (x.prono ? x.prono.pts : "")); })() }));
      if (!sombre) {
        ok(r.l[0] === "Théo=ok/ok/ko=+3" && r.l[1] === "Kévin=ko/ko/ko=−1", "mars compté : ✓ / ✗ par pastille et points (Théo +3, Kévin −1 avec le 🫖 thé du Chapelier) " + JSON.stringify(r.l));
        ok(r.l.every(x => { const [n, , pt] = x.split("="); return r.calc.includes(n + "=" + pt.replace("−", "-").replace("+", "")); }), "mars compté : mêmes points que le calcul du championnat " + JSON.stringify(r.calc));
      }
      await capture(p, "Pronostics de mars", "11-pronos-comptes-" + (sombre ? "sombre" : "clair"));
      errs.push(...err); await ctx.close();
    }
  }
  /* ---------- 7. 🏁 rideau (arbitre, 17/12) : la course du dernier mois pas regardée → ni verdict, ni points, ni place ou prime du rival ---------- */
  { const mes = { 202703: { v: "Kévin", i: "h", p: 1.8 } };
    const o = { quand: "2027-04-02T10:00:00", gpVu: { 2027: "202702" }, mesPronos: { 2027: mes }, pronos: { 2027: { Théo: mes, Clément: { 202703: { v: "Clément", i: "h", p: 2.0 } } } }, monRival: { 2027: { r: "Kévin" } } }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    const remettre = v => p.evaluate(v => { localStorage.setItem("versus.gpVu.2027", v); MEMO_SAISON = { d: null, m: {} }; rendreTrophees(); }, v);   // l'arrivée sur la Course la marque vue : on remet « pas vue »
    await remettre("202702"); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ rid: moisSousRideau(), verdict: !!document.querySelector(".pr-verdict"), pts: document.querySelectorAll(".pdv-pts, .pdv-c i.ok, .pdv-c i.ko").length, choix: document.querySelectorAll(".pdv .pdv-l").length,
      mini: (document.querySelector(".rv2-mini") || {}).innerText || "", fev: (() => { const m = championnat(2027).mois.find(z => z.k === 202702), pl = m.places; return [pl["Théo"], pl["Kévin"]]; })() }));
    const ord = n => n === 1 ? "1er" : n + "e";
    ok(r.rid === 202703 && !r.verdict && !r.pts && r.choix === 5, "rideau (course de mars pas vue) : pas de verdict, ni ✓ / ✗ ni points ; les choix de chacun restent visibles " + JSON.stringify([r.rid, r.verdict, r.pts, r.choix]));
    ok(new RegExp("Toi " + ord(r.fev[0]) + " · lui " + ord(r.fev[1])).test(r.mini.replace(/\s+/g, " ")), "rideau : la bande du rival montre les places de février (dernier mois vu) " + JSON.stringify([r.mini, r.fev]));
    errs.push(...err); await ctx.close(); }
  { const o = { quand: "2028-01-05T10:00:00", gpVu: { 2027: "202711" }, monRival: { 2027: { r: "Kévin" } } }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
    await p.evaluate(() => { localStorage.setItem("versus.gpVu.2027", "202711"); MEMO_SAISON = { d: null, m: {} }; rendreTrophees(); }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ t: !!document.querySelector(".rv2-tampon"), mini: !!document.querySelector(".rv2-mini"), txt: (document.querySelector("#v-trophees").innerText.match(/\+3 ✓|Raté|\+3 au championnat/g) || []) }));
    ok(!r.t && r.mini && !r.txt.length, "rideau : la Finale pas regardée → pas encore de « +3 ✓ » ni « Raté », la petite bande seulement " + JSON.stringify(r));
    errs.push(...err); await ctx.close(); }
  /* ---------- 8. 🔒 relecture sécurité (17/12) ---------- */
  { const CA = { Théo: "turbo", Kévin: "pluie", Clément: "turbo", Devlin: "pari", Nicolas: "pluie" };
    const cartesM = (n5, cache) => { const t = {}; NOMS.forEach((n, i) => { if (i >= 5 - n5) t[n] = { 202703: cache ? { cache: true } : Object.assign({ c: CA[n], date: "2027-02-22" }, CA[n] === "pari" ? { cible: "Théo" } : {}) }; }); return { 2027: t }; };
    const etat = p => p.evaluate(() => ({ bloc: !!document.querySelector(".cm-g5"), tuiles: [...document.querySelectorAll(".main-cartes .carte")].length > 0 && [...document.querySelectorAll(".main-cartes .carte")].every(c => c.disabled),
      reprendre: !!document.querySelector("#c-reprendre, #c-reprendre-b"), lt: (document.querySelector(".st-lt") || {}).textContent || "", revele: /Révélée le 1/i.test((document.querySelector(".c-action") || {}).textContent || "") }));
    // 8a. je suis le 5e : je pose ma carte, la réponse du serveur dévoile les 5 → le Stand se redessine tout de suite
    { const o = { quand: "2027-02-25T10:00:00", cartes: cartesM(4, true) }; o.repCarte = (c, o) => { o.cartes = cartesM(5); return { ok: true, message: "Carte posée face cachée sur mars 2027 🃏", mesCartes: { 202703: { c: c.carte, date: "2027-02-25" } }, cartes: cartesM(5) }; };
      const { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      const av = await etat(p);
      await p.evaluate(() => poserCarte(2027, 202703, "turbo", null, "base")); await p.waitForTimeout(900); await nettoyer(p);
      const r = await etat(p);
      ok(!av.bloc && !av.tuiles && o.envois.some(c => c.action === "carte") && r.bloc && r.tuiles && !r.reprendre && /Tout le monde a joué/.test(r.lt), "je pose la 5e carte : bloc « Cartes de mars » dévoilé, tuiles grisées, plus de « Reprendre », tout de suite " + JSON.stringify({ av, r }));
      errs.push(...err); await ctx.close(); }
    // 8b. refus « verrou » (les 5 ont joué pendant que j'hésitais) → l'appli relit tout et verrouille sans attendre
    { const o = { quand: "2027-02-25T10:00:00", cartes: cartesM(4, true), mesCartes: { 2027: { 202703: { c: "turbo", date: "2027-02-22" } } } }; let lus = 0;
      o.repCarte = (c, o) => { o.cartes = cartesM(5); return { ok: false, erreur: "verrou", message: "Tout le monde a joué : les cartes de mars 2027 sont dévoilées, plus de changement." }; };
      const { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      p.on("request", rq => { if (/script\.google\.com/.test(rq.url()) && !/"action"/.test(rq.postData() || "")) lus++; });
      const av = await etat(p);
      await p.evaluate(() => poserCarte(2027, 202703, "pluie", null, "base")); await p.waitForTimeout(1500); await nettoyer(p);
      const r = await etat(p);
      ok(!av.tuiles && r.bloc && r.tuiles && !r.reprendre, "refus « verrou » sur une carte : relecture, puis Stand verrouillé (dévoilé, tuiles grisées) " + JSON.stringify({ av, r, lus }));
      errs.push(...err); await ctx.close(); }
    { const PRS = { Théo: ["Kévin", "h", 1.8], Kévin: ["Théo", "b", -0.4], Clément: ["Clément", "h", 2.0], Devlin: ["Devlin", "b", 0.3], Nicolas: ["Kévin", "h", 0.9] };
      const pronosM = cache => { const t = {}; NOMS.forEach((n, i) => { if (!cache || i) t[n] = { 202703: cache ? { cache: true, fait: true } : { v: PRS[n][0], i: PRS[n][1], p: PRS[n][2] } }; }); return { 2027: t }; };
      const o = { quand: "2027-02-25T10:00:00", pronos: pronosM(true), mesPronos: { 2027: { 202703: { v: "Kévin", i: "h", p: 1.8 } } } };
      o.repProno = (c, o) => { o.pronos = pronosM(false); return { ok: false, erreur: "verrou", message: "Tout le monde a joué : les pronostics de mars 2027 sont dévoilés, plus de changement." }; };
      const { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      const av = await p.evaluate(() => !!document.querySelector("#prono-modif"));
      await p.evaluate(() => envoyerProno(2027, 202703, "Théo", "h", 1.8)); await p.waitForTimeout(1500); await nettoyer(p);
      const r = await p.evaluate(() => ({ sceau: (document.querySelector(".pr-sceau") || {}).textContent, modif: !!document.querySelector("#prono-modif"), pdv: document.querySelectorAll(".pdv .pdv-l").length }));
      ok(av && r.sceau === "🔒 Dévoilée" && !r.modif && r.pdv === 5, "refus « verrou » sur un pronostic : relecture, puis « 🔒 Dévoilée », plus de « Modifier », les 5 pronostics affichés " + JSON.stringify(r));
      errs.push(...err); await ctx.close(); }
    // 8d. 5/5 déjà dévoilé par le serveur, puis un 6e pilote apparaît (sans carte ni pronostic) : l'appli suit le serveur, tout reste verrouillé
    { const PRS6 = { Théo: ["Kévin", "h", 1.8], Kévin: ["Théo", "b", -0.4], Clément: ["Clément", "h", 2.0], Devlin: ["Devlin", "b", 0.3], Nicolas: ["Kévin", "h", 0.9] }, pr = {}; NOMS.forEach(n => { pr[n] = { 202703: { v: PRS6[n][0], i: PRS6[n][1], p: PRS6[n][2] } }; });
      const o = { quand: "2027-02-25T10:00:00", noms: NOMS.concat(["Zoé"]), cartes: cartesM(5), pronos: { 2027: pr }, mesCartes: { 2027: { 202703: { c: "turbo", date: "2027-02-22" } } }, mesPronos: { 2027: { 202703: { v: "Kévin", i: "h", p: 1.8 } } } };
      const { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      const r = Object.assign(await etat(p), await p.evaluate(() => ({ n: D.personnes.length, dc: devoile5(2027, 202703, "cartes"), dp: devoile5(2027, 202703, "pronos"), sceau: (document.querySelector(".pr-sceau") || {}).textContent, modif: !!document.querySelector("#prono-modif") })));
      ok(r.n === 6 && r.dc && r.dp && r.tuiles && !r.reprendre && r.sceau === "🔒 Dévoilée" && !r.modif, "6e pilote apparu après un 5/5 déjà dévoilé par le serveur : tuiles et pronostic restent verrouillés " + JSON.stringify(r));
      errs.push(...err); await ctx.close(); }
    // 8c. le retournement, animations NORMALES : après 1 s, la face est bien posée (opacité 1, aucune transformation) ; réglage « Aucune » : pas d'animation du tout
    for (const mode of ["complet", "aucune"]) {
      const o = { quand: "2027-02-25T10:00:00", anim: true }, { ctx, p, err } = await page(b, o); await auStand(p, 2027);
      await p.evaluate(m => { localStorage.setItem("versus.anim", m); document.querySelectorAll("[data-anim]").length; const h = document.documentElement; ["complet", "eco", "aucune"].forEach(x => h.classList.toggle("anim-" + x, x === m)); }, mode);
      await clic(p, "#prono-retourner");
      const t0 = await p.evaluate(() => { const f = document.querySelector(".pr-face"); return f ? getComputedStyle(f).animationName : null; });
      await p.waitForTimeout(1000);
      const r = await p.evaluate(() => { const f = document.querySelector(".pr-face"), cs = f && getComputedStyle(f); return f ? { op: cs.opacity, tr: cs.transform, anim: cs.animationName, anims: f.getAnimations().length } : null; });
      if (mode === "complet") ok(r && t0 === "prRetourne" && r.op === "1" && r.tr === "none", "retournement, animations normales : la carte tourne (" + t0 + "), et après 1 s opacité 1, aucune transformation " + JSON.stringify(r));
      else ok(r && t0 === "none" && r.op === "1" && r.tr === "none" && !r.anims, "réglage « Animations : aucune » : la carte se retourne sans mouvement " + JSON.stringify([t0, r]));
      errs.push(...err); await ctx.close();
    }
  }
  ok(!errs.length, "0 erreur JS " + JSON.stringify(errs.slice(0, 3)));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
