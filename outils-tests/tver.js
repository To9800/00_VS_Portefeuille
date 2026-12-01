/* Test (30/11/2026) · 🪱 prototype « Chevaucher le ver » : visible pour l'ADMIN seulement (carte en haut du Podium), jamais pour un joueur ;
   la course s'ouvre, le ver jaillit, 3·2·1, on dirige au doigt, « Plonger » passe sous un rocher, un rocher touché coûte 1,5 s, l'épice donne de l'élan,
   l'arrivée affiche le temps et garde le record sur l'appareil ; « Fermer » nettoie tout ; 0 erreur JS ; rien n'est envoyé au serveur pendant la course.
   Fausses données (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tver.js  (PORT=…, CAPTURES=dossier) */
const { chromium } = require("playwright"), os = require("os"), path = require("path"), fs = require("fs");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ver"); try { fs.mkdirSync(CAP, { recursive: true }); } catch (e) { }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 105, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: NOMS.map(n => ({ nom: n, rows: [ligne(202610, 990, .01), ligne(202611, 1000, .004)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {},
  pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const [role, sombre, adminOn] of [["perso", false, false], ["admin", false, false], ["admin", false, true], ["admin", true, true]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", hasTouch: true }), p = await ctx.newPage(), err = [], req = [];
    p.on("pageerror", e => err.push(e.message));
    await p.clock.setFixedTime(new Date("2026-12-02T10:00:00"));
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); req.push(c.action);
      r.fulfill({ contentType: "application/json", body: JSON.stringify(["avent", "aventCase", "tickets", "tresors", "mj"].includes(c.action) ? { ok: true, ouvert: true, mes: {}, tresors: [], trouves: [], total: 0 } : donnees(role === "admin" ? { role: "admin" } : { role: "perso", nom: "Clément" })) }); });
    await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); window.VER_SON_OFF = true; });
    if (adminOn) await p.addInitScript(() => { sessionStorage.setItem("versus.adminOn", "1"); window.VER_2D = true; });   // ce test vérifie le dessin 2D de secours (la 3D a son propre test : tver3d.js)
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .ba").forEach(x => x.remove()); allerA("trophees"); }); await p.waitForTimeout(600);
    const entree = await p.evaluate(() => { const e = document.querySelector("#v-trophees > .ver-bloc .ver-entree"); return e ? e.textContent : null; });
    const charge = await p.evaluate(() => !!document.querySelector('script[src*="12-ver"]') || typeof window.ouvrirVer === "function");
    if (role === "perso") { ok(!entree && !charge && !err.length, "joueur : ni entrée, ni fichier du prototype chargé (secret) " + JSON.stringify(err)); await ctx.close(); continue; }
    if (!adminOn) { ok(!entree && !charge, "admin, mode admin éteint : ni entrée, ni fichier chargé (comme les autres aperçus)"); await ctx.close(); continue; }
    ok(charge, "admin, mode admin allumé : le fichier du prototype se charge (seulement chez lui)");
    const tag = sombre ? " (sombre)" : " (clair)";
    ok(!!entree && /Chevaucher le ver/.test(entree), "admin : la carte « 🪱 Chevaucher le ver » est en haut du Podium" + tag);
    if (!sombre) await p.locator("#v-trophees > .ver-bloc").screenshot({ path: CAP + "/entree.png" });
    const n0 = req.length;
    await p.click(".ver-entree"); await p.waitForTimeout(900);
    ok(await p.evaluate(() => !!document.querySelector(".ver-ov canvas") && __VER().etat === "depart"), "la course s'ouvre en plein écran : le ver jaillit du sable" + tag);
    await p.screenshot({ path: CAP + "/depart" + (sombre ? "-s" : "") + ".png" });
    await p.waitForFunction(() => __VER() && __VER().etat === "course", null, { timeout: 8000 });
    ok(true, "après 3 · 2 · 1 : la course part" + tag);
    // diriger au doigt
    const x0 = await p.evaluate(() => __VER().x);
    await p.mouse.move(195, 500); await p.mouse.down(); await p.mouse.move(330, 500, { steps: 8 }); await p.waitForTimeout(900); await p.mouse.up();
    const x1 = await p.evaluate(() => __VER().x);
    ok(x1 > x0 + 10, "glisser le doigt vers la droite : le ver part à droite (" + x0.toFixed(1) + " → " + x1.toFixed(1) + " m)" + tag);
    await p.screenshot({ path: CAP + "/course" + (sombre ? "-s" : "") + ".png" });
    // un rocher droit devant : touché → +1,5 s
    const choc = await p.evaluate(async () => { const J = __VER(), r = J.P.rocs.find(o => o.z > J.s + 40); J.cible = r.x; J.x = r.x; J.vx = 0; const c0 = J.chrono, pen0 = J.penal; await new Promise(res => { const t = setInterval(() => { if (r.touche || J.s > r.z + 5) { clearInterval(t); res(); } }, 50); }); return { touche: r.touche, pen: J.penal - pen0 }; });
    ok(choc.touche === true && Math.abs(choc.pen - 1.5) < 1e-9, "un rocher touché coûte 1,5 s au chrono " + JSON.stringify(choc) + tag);
    // plonger sous un rocher : pas de pénalité
    const sous = await p.evaluate(async () => { const J = __VER(); J.recharge = 0; J.plonge = 0; const r = J.P.rocs.find(o => o.z > J.s + 35 && !o.touche); J.cible = r.x; J.x = r.x; J.vx = 0; const pen0 = J.penal;
      await new Promise(res => { const t = setInterval(() => { if (r.z - J.s < 10 && J.plonge === 0 && J.recharge === 0) J.plonger(); if (r.touche || J.s > r.z + 5) { clearInterval(t); res(); } }, 20); }); return { touche: r.touche, pen: J.penal - pen0 }; });
    ok(sous.touche === "sous" && sous.pen === 0, "« Plonger » : le ver passe SOUS le rocher, sans pénalité " + JSON.stringify(sous) + tag);
    await p.waitForTimeout(300); await p.evaluate(() => { __VER().plonge = .8; }); await p.waitForTimeout(150); await p.screenshot({ path: CAP + "/plonge" + (sombre ? "-s" : "") + ".png" });
    // épice : élan
    const ep = await p.evaluate(async () => { const J = __VER(); J.plonge = 0; J.recharge = 0; const q = J.P.epice.find(o => !o.pris && o.z > J.s + 30); J.cible = q.x; J.x = q.x; J.vx = 0; const e0 = J.ep;
      await new Promise(res => { const t = setInterval(() => { if (q.pris || J.s > q.z + 5) { clearInterval(t); res(); } }, 30); }); return { pris: q.pris, ep: J.ep - e0, boost: J.boost > 0 }; });
    ok(ep.pris && ep.ep >= 1 && ep.boost, "l'épice ramassée donne de l'élan " + JSON.stringify(ep) + tag);
    await p.screenshot({ path: CAP + "/epice" + (sombre ? "-s" : "") + ".png" });
    // fluidité (à titre indicatif, sans carte graphique ici)
    const ips = await p.evaluate(() => { const a = __VER().ips; return Math.round(a.length / a.reduce((s, x) => s + x, 0)); });
    console.log("   images par seconde (machine de test, sans carte graphique) : " + ips);
    // arrivée
    await p.evaluate(() => { const J = __VER(); J.s = 4200 - 120; J.cible = 0; }); await p.waitForFunction(() => __VER() && __VER().etat === "fin", null, { timeout: 10000 }); await p.waitForTimeout(700);
    const fin = await p.evaluate(() => ({ txt: document.querySelector(".ver-msg.fin") ? document.querySelector(".ver-msg.fin").innerText.replace(/\s+/g, " ") : "", rec: localStorage.getItem("versus.verMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)) }));
    ok(/Arrivée au sietch/i.test(fin.txt) && /Rejouer/.test(fin.txt) && +fin.rec > 0, "arrivée : temps, record gardé sur l'appareil, ↻ Rejouer « " + fin.txt.slice(0, 90) + " »" + tag);
    await p.screenshot({ path: CAP + "/arrivee" + (sombre ? "-s" : "") + ".png" });
    ok(/Baron/.test(fin.txt) && /Ton coup/.test(fin.txt), "arrivée : le Baron Harkonnen et « ⚔️ Ton coup » (dégâts selon le meilleur chrono)" + tag);
    const dansEcran = await p.evaluate(() => { const r = document.querySelector(".ver-msg.fin").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; });
    ok(dansEcran, "arrivée : la carte de fin tient dans l'écran à 390 px" + tag);
    ok(req.slice(n0).every(a => ["avent", "aventCase", "tresors", "tickets", "mj", "ver"].includes(a)), "le jeu n’envoie au serveur que son chrono au Baron (« ver ») et la mise à jour habituelle de l’Avent " + JSON.stringify(req.slice(n0)) + tag);
    await p.click(".ver-fermer"); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.querySelector(".ver-ov") && !__VER()), "« Fermer » : la course disparaît, le Podium revient" + tag);
    const bar = await p.evaluate(() => { const e = __BARON(), b = document.querySelector("#v-trophees .vb-entree"); return { pv: e.pv, total: e.total, txt: b ? b.innerText.replace(/\s+/g, " ") : "" }; });
    ok(/Baron Harkonnen/.test(bar.txt) && new RegExp(bar.pv + " / 600 points de vie").test(bar.txt) && /inventés/.test(bar.txt), "Podium : la carte du Baron montre sa vie à jour « " + bar.txt + " »" + tag);
    await p.click(".vb-entree"); await p.waitForTimeout(300);
    const coups = await p.evaluate(() => { const o = document.querySelector(".vb-ov"); return o ? o.innerText.replace(/\s+/g, " ") : ""; });
    ok(/Toi/.test(coups) && /Pilote A/.test(coups) && /inventés/.test(coups), "un toucher : les coups du groupe (prototype : ceux des autres sont inventés, c'est écrit)" + tag);
    if (!sombre) { await p.screenshot({ path: CAP + "/baron-coups.png" }); await p.click(".vb-f"); await p.locator("#v-trophees > .ver-bloc").screenshot({ path: CAP + "/entree-baron.png" }); } else await p.click(".vb-f");
    ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 3)) + tag);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
