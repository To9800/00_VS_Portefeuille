/* Test (08/12/2026) · 🔦 la fuite, grand jeu d'AOÛT 2027 (js/28-fuite.js, peintre « fuite » de js/9-minijeux.js, chargerJeuFuite de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 31/07/2027, un joueur : rien de la fuite (ni fichier chargé, ni carte, ni demande) ;
   2. 5/08/2027, Kévin : la carte « fuite » (bouton, jauge à 4 paliers, tableau avec les essais ✋, l'image du jeu), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : les gestes, les vies, les surprises + la règle du serveur ; AUCUN fantôme ;
   4. les vrais gestes au doigt : glisser = changer de couloir, garder le doigt appuyé = la lampe, lever = elle s'éteint, toucher sans glisser = l'astuce ;
      les nouveautés arrivent une à une avec leur bulle (pile, créature, rangée, lampadaires qui clignotent puis s'éteignent, faille, créature par derrière) ;
      un choc = −1 ❤️ ;
   5. une vraie course finie : elle part au serveur (mètres, gestes que le moteur rejoue AVEC LE JETON = mètres, mois de départ), la carte est redemandée ;
      une course arrêtée (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ; relance rapide ;
   6. aperçu admin (décembre 2026) : RIEN n'est envoyé ; la ville se rallume au fil des paliers (0 à 4) ; paysage : « Tourne ton téléphone » ;
      fluidité 30 s (normal puis processeur ×4) ; une longue course sans fuite de mémoire ; animations réduites (ni secousse, ni flash, monde retourné d'un coup) ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   Captures (CAPTURES, par défaut <tmp>/versus-captures/fuite) : carte clair/sombre, intro, début, chaque nouveauté, choc, ville 0 à 4, fin.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tfuite.js  (PORT=…, CAPTURES=…, RAPIDE=1 : fluidité et mémoire plus courtes) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "fuite"); fs.mkdirSync(OUT, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const CONTENU = { ico: "🔦", titre: "EXEMPLE rue", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "💡", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "joyce"] };
const PALS = [1250, 2000, 3000, 4250];
const etatFu = (fait, moi, palier) => ({ fait, jour: 5, scene: { palier: palier || 0, fuite: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "🏃", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "💡", lib: "EXEMPLE commun", val: 2100, objectif: 4250, reussi: false, paliers: PALS, palLib: ["ex1", "ex2", "ex3", "ex4"] },
  tableau: [{ nom: "Clément", val: 1200, txt: "1200 m", essais: 7 }, { nom: "Devlin", val: 600, txt: "600 m", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " m", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202707, ouvert: true, id: "x", univers: "bahrein", ico: "🍳", titre: "EXEMPLE" }, { mois: 202708, ouvert: mois >= 202708, empreinte: "ab".repeat(32) }],
  courant: mois === 202708 ? { mois: 202708, id: "fuite", univers: "spa", type: "fuite", contenu: CONTENU, recompense: REC, etat: etatFu(fait, moi, palier) }
    : { mois: 202707, id: "x", univers: "bahrein", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🍳", titre: "EXEMPLE juillet" }), recompense: REC, etat: { fait: true, jour: 31, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/28-fuite\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202708, id: "fuite", univers: "spa", type: "fuite", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: Object.assign(etatFu(false, null, o.palier || 0), { tableau: [{ nom: "Pilote A", val: 880, txt: "880 m" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "fuite") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts + "abcdef0123" }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.metres; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202708, total: 1, paliers: PALS }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202708, total: 2100, paliers: PALS, mesEssais: 4 }); }
      recus.etat++;
      return rep({ ok: true, ouvert: true, mois: 202708, total: 2100, palier: 2, paliers: PALS }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "montagnes", "anneau", "croiseur", "coupdefeu"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.FU_SON_OFF = true; window.CF_SON_OFF = true; window.CR_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); });
const T = (p, f, a) => p.evaluate(f, a);
const cap = (p, nom) => p.screenshot({ path: OUT + "/" + nom + ".png" });
const msg = p => T(p, () => (document.querySelector(".fu-msg.on") || {}).textContent || "");
/** un vrai geste au doigt (souris = un doigt : mêmes événements « pointer ») : glisser de dx pixels, ou rester appuyé « ms » millisecondes */
async function glisser(p, dx) { await p.mouse.move(195, 620); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(195 + dx * i / 6, 620 + i); await p.mouse.up(); await p.waitForTimeout(120); }

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien de la fuite
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-07-31T23:30:00", session: joueur, jusqua: 202706, mois: 202707 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-fuite]")) && await T(p, () => typeof window.ouvrirFuite !== "function" && !/la fuite|prendre la fuite/i.test(document.body.textContent)), "31/07/2027 à 23 h 30, joueur : le fichier de la fuite n'est pas chargé, aucune carte, aucun mot « la fuite »", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "31/07 : rien n'est demandé ni envoyé au sujet de la fuite");
    ok(await T(p, () => { try { return fuitePourTous() === false; } catch (e) { return false; } }), "31/07 : même en forçant, le jeu ne s'ouvre pas pour un joueur (fuitePourTous = non)");
    ok(!err.length, "31/07 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. août : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-08-05T10:00:00", session: joueur, jusqua: 202707, mois: 202708, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await T(p, () => { const c = document.querySelector(".mj-carte.mj-t-fuite:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".jf-t");
      const img = c.querySelector(".mj-scene.mj-photo img");
      return { bouton: !!c.querySelector("[data-mj-fuite]"), btTxt: (c.querySelector("[data-mj-fuite]") || {}).textContent, jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img"), photo: !!img, imgSrc: img && img.getAttribute("src"), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1,
        txt: c.textContent }; });
    ok(carte && carte.bouton && /^\S+ Jouer$/.test(carte.btTxt) && carte.jauge && carte.marques === 3 && /1\s?250 ex1/.test(carte.pals) && /4\s?250 ex4/.test(carte.pals) && carte.tab && carte.decor, "5/08, " + (sombre ? "sombre" : "clair") + " : la carte de la fuite (image, bouton « 🔦 Jouer », jauge avec 3 marques + la liste des 4 paliers nommés, tableau)", carte && Object.assign({}, carte, { txt: undefined }));
    ok(carte && /Pilote/.test(carte.essais) && /Points/.test(carte.essais) && !/essai/.test(carte.essais), "un seul tableau : pilote, score, points (les essais sont dans le Classement)", carte && carte.essais.slice(0, 160));
    ok(carte && !/mini-jeu/i.test(carte.txt), "la carte ne dit jamais « mini-jeu »", carte && carte.txt.match(/.{30}mini-jeu.{30}/i));
    ok(carte && carte.photo && carte.imgSrc === "img/awards/jeu-202708.webp" && await T(p, () => new Promise(r => { const i = document.querySelector(".mj-carte.mj-t-fuite .mj-scene.mj-photo img"); if (i.complete) r(i.naturalWidth === 640); else { i.onload = () => r(i.naturalWidth === 640); i.onerror = () => r(false); } })), "la carte montre la vraie image du jeu (img/awards/jeu-202708.webp, 640 × 400, la même que les Awards)", carte && carte.imgSrc);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte && { deborde: carte.deborde, large: carte.large });
    if (!sombre) ok(await T(p, () => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du grand jeu est là");
    if (!sombre) { const rv = await T(p, () => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte »", rv.slice(-200)); }
    // le décor dessiné (sans l'image) suit la ville : un lampadaire de plus à chaque palier, toute la ville au 4e
    const svg = await T(p, () => [0, 1, 2, 3, 4].map(k => decorFuite({ palier: k, fuite: 1 }, "x")));
    if (!sombre) ok(svg.every(h => h.length > 400) && new Set(svg).size === 5, "le décor de secours (sans image) : la rue change à chaque palier (5 dessins différents)");
    await T(p, async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll(".nv-bulle, .revel, .mj-rev").forEach(x => x.remove());
      const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -64); } });
    await p.waitForTimeout(500); await cap(p, "0-carte-" + (sombre ? "sombre" : "clair"));
    await T(p, () => scrollBy(0, 560)); await p.waitForTimeout(300); await cap(p, "0-carte-bas-" + (sombre ? "sombre" : "clair"));
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  if (process.env.SEUL === "carte") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI (carte seulement)"); process.exit(ko.length ? 1 : 0); }
  // 3-5. le jeu (joueur, août)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-08-05T10:00:00", session: joueur, jusqua: 202707, mois: 202708, palier: 1 });
    await allerCourse(p);
    await T(p, () => document.querySelector(".mj-carte.mj-t-fuite [data-mj-fuite]").click());
    await p.waitForSelector(".fu-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await T(p, () => { const e = document.querySelector(".fu-intro.on"); return e && e.textContent; });
    ok(intro && /Glisse à gauche ou à droite pour changer de couloir/.test(intro) && /Garde le doigt appuyé : ta lampe s'allume/.test(intro) && /ramasse les piles/.test(intro) && /3 vies/.test(intro) && /Chaque course est différente/.test(intro),
      "l'intro dit les deux gestes (glisser = couloir, doigt appuyé = lampe), la pile, les vies, et que chaque course est différente", intro && intro.slice(0, 300));
    ok(intro && /Toute la règle/.test(intro) && /Règle EXEMPLE une/.test(intro) && /1 quartier rallumé sur 4/.test(intro) && /Courir/.test(intro) && !/aperçu/.test(intro), "l'intro montre aussi « 📖 Toute la règle » (envoyée par le serveur) et le quartier déjà rallumé ; pas de mention d'aperçu chez un joueur", intro && intro.slice(-220));
    ok(recus.js === 1 && recus.etat === 0 && !(await p.$(".fu-intro .mj-fant")), "le fichier de la fuite se charge au toucher (une fois) ; aucun fantôme : ni choix à l'intro, ni demande au serveur", recus);
    await cap(p, "1-intro-clair");
    await p.click(".fu-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Courir » : le départ est noté par le serveur (une demande)", recus.debuts);
    const deb = await T(p, () => ({ msg: document.querySelector(".fu-msg").textContent, m: document.querySelector(".fu-m").textContent, v: document.querySelector(".fu-v").textContent, graine: __FU().S.jeton }));
    ok(/Glisse pour changer de couloir/.test(deb.msg) && /🏃 \d+ m/.test(deb.m) && deb.v === "❤️❤️❤️", "au départ : la bulle « 👉 Glisse pour changer de couloir », le haut montre 🏃 les mètres, 🔋 la pile, ❤️❤️❤️", deb);
    ok(deb.graine === "jt1abcdef0123", "le jeton du serveur est la graine de la route de cette course", deb.graine);
    await p.waitForTimeout(500); await cap(p, "2-debut-clair");
    // les vrais gestes
    const l0 = await T(p, () => __FU().S.l); await glisser(p, -90); const l1 = await T(p, () => __FU().S.l); await glisser(p, 90); await glisser(p, 90); const l2 = await T(p, () => __FU().S.l);
    ok(l0 === 1 && l1 === 0 && l2 === 2, "glisser à gauche : couloir de gauche ; deux fois à droite : couloir de droite (" + [l0, l1, l2].join(" → ") + ")", { l0, l1, l2 });
    await glisser(p, -90);
    await p.mouse.move(195, 620); await p.mouse.down(); await p.waitForTimeout(400);
    const lp = await T(p, () => ({ lampe: __FU().S.lampe, pile: __FU().S.pile, on: document.querySelector(".fu-pile").classList.contains("on") }));
    await p.waitForTimeout(500); const lp2 = await T(p, () => __FU().S.pile); await cap(p, "2b-lampe");
    await p.mouse.up(); await p.waitForTimeout(150); const lp3 = await T(p, () => __FU().S.lampe);
    ok(lp.lampe && lp.on && lp2 < lp.pile && !lp3, "garder le doigt appuyé : la lampe s'allume (le 🔋 s'éclaire et la pile baisse : " + lp.pile + " → " + lp2 + ") ; lever le doigt : elle s'éteint", { lp, lp2, lp3 });
    await p.waitForFunction(() => !__FU().msgImp || __FU().msgT <= 0, null, { timeout: 5000 }).catch(() => null);   // (une astuce ne passe jamais par-dessus une bulle importante)
    await p.mouse.click(195, 620); await p.waitForTimeout(150); const as = await msg(p);
    ok(/Glisse à gauche ou à droite/.test(as) && /garde le doigt appuyé/.test(as), "toucher sans glisser : l'astuce rappelle les deux gestes (« " + as + " »)", as);
    // les nouveautés, une à une (le pilote « humain parfait » joue ; course marquée « de test » : jamais envoyée)
    await T(p, () => { __FU().test = true; __FU_PILOTE("parfait", 3); });
    const NV = [["pile", /Une pile/], ["creature", /Une créature/], ["rangee", /Toute une rangée/], ["clignote", /clignotent/], ["noir", /Noir complet/], ["faille", /Une faille/], ["envers", /monde à l'envers/], ["traque", /Dans ton dos/]], vus = {};
    for (let i = 0; i < 600 && Object.keys(vus).length < NV.length; i++) {
      const e = await T(p, () => ({ m: (document.querySelector(".fu-msg.on") || {}).textContent || "", t: +(__FU().S.t / 60).toFixed(1) }));
      for (const [k, re] of NV) if (!vus[k] && re.test(e.m)) { vus[k] = e.t; await p.waitForTimeout(250); await cap(p, "3-" + (Object.keys(vus).length) + "-" + k); }
      await p.waitForTimeout(100); }
    ok(NV.every(([k]) => vus[k] !== undefined) && vus.creature < 12 && vus.rangee < 18 && vus.noir < 24 && vus.faille < 34 && vus.traque < 48 && NV.every(([k], i) => !i || vus[k] >= vus[NV[i - 1][0]]),
      "chaque nouveauté a sa bulle, une à une, dans l'ordre : " + NV.map(([k]) => k + " " + vus[k] + " s").join(", "), vus);
    // un choc : −1 ❤️, la bulle le dit
    const ch = await T(p, async () => { const J = __FU(); __FU_PILOTE(null); J.S.vies = 3; for (let i = 0; i < 1500 && J.S.vies === 3; i++) await new Promise(r => setTimeout(r, 20));
      return { v: J.S.vies, msg: (document.querySelector(".fu-msg.on") || {}).textContent || "", hud: document.querySelector(".fu-v").textContent }; });
    ok(ch.v === 2 && /Aïe ! −1 ❤️/.test(ch.msg) && /🤍/.test(ch.hud), "un choc (obstacle ou créature) : −1 ❤️, la bulle dit pourquoi (« " + ch.msg + " »), un cœur blanc dans le haut", ch);
    await p.waitForTimeout(150); await cap(p, "4-choc");
    // 5. une vraie course, jouée de bout en bout (on ne touche plus rien) : elle part au serveur
    await T(p, () => { __FU().S.fin = true; }); await p.waitForTimeout(500);
    const n0 = recus.parties.length;
    ok(n0 === 0, "une course modifiée par le test (temps sauté, pilote) n'est jamais envoyée", n0);
    await p.waitForSelector(".fu-rejouer", { timeout: 5000 }); await p.click(".fu-rejouer"); await p.waitForTimeout(300);
    await p.waitForFunction(() => __FU().etat === "fin", null, { timeout: 120000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await T(p, ([g, j]) => { const R = __FU_MOTEUR.rejouer(g, 1e7, j); return R && { m: R.m, fin: R.fin, sansGraine: R.sansGraine }; }, [c.gestes || "", c.jeton]);
    ok(recus.parties.length === n0 + 1 && c.metres > 0 && c.mois === 202708 && /^jt\d+abcdef0123$/.test(c.jeton) && /^[A-Za-z0-9_-]+$/.test(c.gestes) && rejoue && rejoue.m === c.metres && rejoue.fin && !rejoue.sansGraine,
      "la course part au serveur une fois : " + c.metres + " m, mois de départ, les gestes que le moteur rejoue AVEC SON JETON pour retrouver exactement la même distance", { n: recus.parties.length - n0, metres: c.metres, rejoue, gestes: (c.gestes || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la course, la carte du grand jeu est redemandée", recus.mj);
    const fin = await T(p, () => (document.querySelector(".fu-msg.fin") || {}).textContent || "");
    ok(/Rattrapé dans le noir/.test(fin) && /🏃 \d/.test(fin) && /⏱/.test(fin) && /chassée/.test(fin) && /🔋 \d+ piles?/.test(fin) && /EXEMPLE enregistré/.test(fin) && /la ville : 2\s?100 \/ 4\s?250 m/.test(fin) && /✋ 4 essais/.test(fin) && /Rejouer/.test(fin),
      "l'écran de fin résume : 🏃 mètres, ⏱ durée, créatures chassées, piles, la course enregistrée, la ville du groupe et mes essais ✋", fin.slice(0, 300));
    await cap(p, "9-fin-clair");
    // une course arrêtée en cours (✕) compte telle quelle
    await p.click(".fu-rejouer"); await p.waitForTimeout(300); await T(p, () => __FU_PILOTE("bon", 5)); await p.waitForTimeout(6000);
    await T(p, () => localStorage.removeItem("versus.fuiteMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length, mA = await T(p, () => __FU_MOTEUR.metres(__FU().S)); await p.click(".fu-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await T(p, () => ({ rec: localStorage.getItem("versus.fuiteMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: /Course arrêtée : tes [\d\s ]+ m comptent|Course précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await T(p, a => __FU_MOTEUR.rejouer(a.gestes, 1e7, a.jeton).m, recus.parties[n1]) : -1;
    ok(recus.parties.length === n1 + 1 && Math.abs(recus.parties[n1].metres - mA) < 30 && rj === recus.parties[n1].metres && !(await p.$(".fu-ov")) && ar.rec === String(recus.parties[n1].metres) && ar.toast, "fermer en pleine course (✕) : le jeu se ferme, « 🏁 Course arrêtée : tes … m comptent », record gardé et course envoyée (rejouée : " + rj + " m)", { ar, rj, mA });
    // le bouton retour du téléphone
    await T(p, () => document.querySelector(".mj-carte.mj-t-fuite [data-mj-fuite]").click()); await p.waitForSelector(".fu-intro.on", { timeout: 8000 });
    const retour = await T(p, () => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".fu-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la course se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-08-05T10:00:00", session: joueur, jusqua: 202707, mois: 202708, departKo: true, sombre: true, palier: 2 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-fuite [data-mj-fuite]").click()); await p.waitForSelector(".fu-intro.on", { timeout: 8000 });
    await cap(p, "1-intro-sombre");
    await p.click(".fu-go"); await p.waitForTimeout(900);
    const m = await T(p, () => document.querySelector(".fu-msg").textContent);
    await p.waitForTimeout(2500); await cap(p, "2-debut-sombre");
    await T(p, () => __FU_PILOTE("moyen", 2)); await p.waitForTimeout(20000); await cap(p, "3-nuit-sombre"); await T(p, () => __FU_PILOTE(null));
    await p.waitForFunction(() => __FU().etat === "fin", null, { timeout: 120000 }); await p.waitForTimeout(800);
    const fin = await T(p, () => (document.querySelector(".fu-msg.fin .fu-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on court quand même, le message du serveur dit pourquoi, la course ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    await cap(p, "9-fin-sombre");
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/28-fuite.js" });
    const acces = await pg.evaluate(() => Object.keys(window).filter(k => /^__FU/.test(k) && k !== "__FU_SANS_ENVOI" && k !== "__FU_C").concat(typeof window.ouvrirFuite === "function" ? [] : ["ouvrirFuite absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces); await ctx.close(); }
  // relance rapide : on relance tout de suite ; la réponse de la course précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-08-05T10:00:00", session: joueur, jusqua: 202707, mois: 202708, lent: 2500 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-fuite [data-mj-fuite]").click()); await p.waitForSelector(".fu-intro.on", { timeout: 8000 });
    await p.click(".fu-go"); await p.waitForFunction(() => __FU().etat === "fin", null, { timeout: 120000 });
    await p.waitForSelector(".fu-rejouer", { timeout: 5000 }); await p.click(".fu-rejouer");
    let m = ""; for (let i = 0; i < 30 && !/Course précédente/.test(m); i++) { await p.waitForTimeout(150); m = await T(p, () => document.querySelector(".fu-msg").textContent); }
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1abcdef0123" && recus.debuts === 2 && /Course précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la course part avec SON jeton (jt1…), et sa réponse est signalée (« Course précédente : … ») pendant la nouvelle course", { m, debuts: recus.debuts });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; la ville ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, palier: 0 });
    await T(p, async () => { apercuMJ(202708); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-fuite]"); ok(!!btn, "aperçu admin d'août : la carte de la fuite avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".fu-intro.on", { timeout: 8000 }).catch(() => null);
      const it = await T(p, () => document.querySelector(".fu-intro").textContent);
      ok(/aperçu : rien n'est envoyé/.test(it), "aperçu : l'intro dit que rien n'est envoyé", it.slice(-200));
      await cap(p, "5-apercu-intro");
      await p.click(".fu-go"); await p.waitForTimeout(500);
      // la ville au loin : un quartier de plus se rallume à chaque palier (0 à 4)
      for (const k of [0, 1, 2, 3, 4]) { await T(p, k => { const J = __FU(); J.palier = k; delete J.couches.fond0; delete J.couches.fond1; __FU_ALLER(12 + k); __FU_PILOTE("parfait", 3); }, k); await p.waitForTimeout(600); await T(p, () => document.querySelector(".fu-msg").classList.remove("on")); await cap(p, "6-ville-" + k); }
      ok(await T(p, () => __FU().palier === 4), "la ville : un quartier de plus se rallume à chaque palier, toute la ville au 4e (captures 6-ville-0 à 4)");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await T(p, async () => { const t0 = __FU().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".fu-tourne")).display !== "none", txt: document.querySelector(".fu-tourne").textContent, arret: __FU().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await T(p, () => { const J = __FU(); J.palier = 0; delete J.couches.fond0; delete J.couches.fond1; });
      // fluidité : 30 s de course en vrai (plus de 100 s de jeu : rapide, nuit, failles, rangées serrées, lampe allumée), puis 30 s avec le processeur ralenti ×4
      await T(p, () => { __FU_ALLER(100); const J = __FU(); J.S.vies = 999; __FU_PILOTE("parfait", 3); const a = J.auto, M = __FU_MOTEUR; let k = 0;
        J.auto = S => { S.vies = 999; k++; const g = a(S); if (g >= 0) return g; return k % 90 === 0 ? (S.lampe ? M.G_ETEINT : M.G_ALLUME) : -1; };
        window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__FU()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => T(p, t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __FU().qual, coutMs: +__FU().cout.toFixed(2), t: Math.round(__FU().S.t / 60), objets: __FU().S.obj.length }; }, t0);
      const depart = () => T(p, () => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s de course, après 100 s de jeu) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 45 && m2.lents <= Math.max(2, m2.images * .002), "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue course : la mémoire ne grossit pas
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await T(p, () => ({ t: Math.round(__FU().S.t / 60), couches: Object.keys(__FU().couches).length, objets: __FU().S.obj.length, flots: __FU().flots.length, gestes: __FU().gestes.length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 90000); const a1 = await mem();
      ok(a1.t - a0.t >= (RAPIDE ? 25 : 80) && a1.couches <= 60 && a1.objets <= 60 && a1.flots <= 8 && a1.mo - a0.mo < 8, "longue course (" + (RAPIDE ? 30 : 90) + " s de plus, " + a0.t + " → " + a1.t + " s de jeu) : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.couches + " dessins gardés, " + a1.objets + " objets sur la route (bornés : pas de fuite)", { a0, a1 });
      await T(p, () => { window.__FU_PILOTE(null); const J = __FU(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await T(p, () => (document.querySelector(".fu-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni course, ni demande)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      // une vraie course d'aperçu, jusqu'au bout, sans test : toujours rien d'envoyé
      await p.click(".fu-rejouer"); await p.waitForFunction(() => __FU().etat === "fin", null, { timeout: 120000 }).catch(() => null); await p.waitForTimeout(600);
      await cap(p, "9-fin-apercu");
      await T(p, () => fermerFuite()); ok(recus.parties.length === 0 && recus.debuts === 0, "aperçu : une course finie puis fermée n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 bis. animations réduites : pas de secousse ni de flash, le monde se retourne d'un coup
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await T(p, async () => { apercuMJ(202708); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-fuite]"); await p.waitForSelector(".fu-intro.on", { timeout: 8000 }); await p.click(".fu-go"); await p.waitForTimeout(300);
    const r = await T(p, async () => { const J = __FU(); const v0 = J.S.vies; let max = 0; for (let i = 0; i < 1500 && J.S.vies === v0; i++) { await new Promise(r => setTimeout(r, 20)); max = Math.max(max, J.secousse, J.flash); } await new Promise(r => setTimeout(r, 100)); return { reduit: J.reduit, perdu: J.S.vies < v0, max: Math.max(max, J.secousse, J.flash) }; });
    ok(r.reduit && r.perdu && r.max <= 0, "« animations réduites » : un choc sans secousse ni flash", r);
    const f = await T(p, async () => { __FU_ALLER(27); const J = __FU(); __FU_PILOTE("exact", 3); const sy = new Set(); const e0 = J.S.envers; for (let i = 0; i < 600 && J.S.envers === e0; i++) await new Promise(r => requestAnimationFrame(() => r(sy.add(+J.sy.toFixed(2)))));
      for (let i = 0; i < 30; i++) await new Promise(r => requestAnimationFrame(() => r(sy.add(+J.sy.toFixed(2))))); return { envers: J.S.envers, sy: [...sy], flash: J.flash }; });
    ok(f.envers === 1 && f.sy.every(x => Math.abs(x) === 1) && f.flash <= 0, "« animations réduites » : à la faille, le monde se retourne d'un coup (aucune image entre deux), sans flash", f);
    ok(!err.length, "animations réduites : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Fuite.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* 🔦 <<MOTEUR-FUITE"), z = t.indexOf("/* MOTEUR-FUITE>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "28-fuite.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-FUITE » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
