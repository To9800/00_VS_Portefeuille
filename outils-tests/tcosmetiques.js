/* Test (16/12/2026, Théo : « oui pour tous », étude des cosmétiques Bourse / Jeux) · 4 petits ajouts, sans nouveau dessin lourd :
   A · étiquette « Souvenir » sur les 5 objets des Jeux qui n'en avaient pas (Hiver 2026, Flocons, Hiver 2026 dorée, Invasion 2027, Ton double 2027) ;
   B · le meilleur du mois au grand jeu (gagnantsMJ, liste du serveur une fois le mois fini) gagne l'objet principal du monde en TEINTE OR (🎨), lui seul ;
   D · plaque 🏁 « Vainqueur de Grand Prix 2027 » : acier (1 mois gagné) → bronze (2) → argent (4) → or (6), la plaque portée monte toute seule ;
   E · une récompense pour les 3 succès vides : Premier sang, Stratège, Le mur des 10 % (médaillons déjà dessinés).
   Et rien avant sa date : décembre 2026 et janvier 2027 en cours ne montrent rien de B ni de D/E.
   Fausses données uniquement (serveurs Google interceptés). Lancer : PORT=… node outils-tests/tcosmetiques.js   (CAPTURES=dossier pour les captures) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "cosmetiques");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const MOIS = [202611, 202612, 202701, 202702, 202703, 202704, 202705, 202706, 202707, 202708];
/** Kévin gagne janvier → juin 2027 (6 mois : or), Clément juillet et août (2 : bronze), les autres rien */
const gagnant = k => k >= 202701 && k <= 202706 ? "Kévin" : k >= 202707 ? "Clément" : "";
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function lignes(n, i, jusqua) { let v = 1000; return MOIS.filter(k => k <= jusqua).map(k => { const r = k < 202701 ? 0.004 + i / 1000 : gagnant(k) === n ? 0.03 : 0.005 + i / 1000; v = Math.round(v * (1 + r)); return ligne(k, v, r); }); }
const donnees = (session, o) => ({ ok: true, version: 107, genere: "2027-09-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i, o.jusqua) })),
  marche: { indices: ["S&P 500"], mois: MOIS.filter(k => k <= o.jusqua).map(k => [k, 0.01]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: o.ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** les grands jeux finis (réponse « mj » du serveur) : janvier → Kévin et Devlin ex æquo (objectif commun réussi), février → Clément (raté) */
const FINIS = [{ mois: 202701, univers: "silverstone", gagnants: ["Kévin", "Devlin"], commun: { reussi: true }, recompense: { titre: "Maître des sables" } },
  { mois: 202702, univers: "djeddah", gagnants: ["Clément"], commun: { reussi: false }, recompense: { titre: "Chouette" } }];
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const VERROU_JOURS = ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu", "versus.aventVies", "versus.lutinVu"];
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const aujJ = +o.quand.slice(0, 10).replace(/-/g, "");
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    if (c.action === "mj") return r.fulfill({ contentType: "application/json", body: JSON.stringify(o.finis ? { ok: true, ouvert: true, aujourdhui: aujJ, calendrier: [], courant: null, finis: o.finis } : { ok: true, ouvert: false }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["tickets", "avent", "semaine", "jeux"].includes(c.action) ? { ok: true } : donnees(o.session, o)) }); });
  await p.addInitScript(([cles, mois]) => { cles.forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); mois.forEach(m => localStorage.setItem("versus.mjFin." + m, "1"));
    for (let k = 202612; k <= 202709; k = k % 100 === 12 ? k + 89 : k + 1) localStorage.setItem("versus.piegeMois." + k, "1"); }, [VERROU_JOURS, [202701, 202702]]);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  if (o.finis) await p.waitForFunction(() => typeof MJ !== "undefined" && MJ && MJ.finis && MJ.finis.length, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(900);
  await p.evaluate(() => { MEMO_SAISON = { d: null, m: {} }; if (typeof mjChange === "function") mjChange(); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile").forEach(x => x.remove()); });
  await p.addStyleTag({ content: "nav[aria-label=\"Navigation\"], .nv-bulle { display: none !important; }" });
  return { ctx, p, err };
}
const ouvrirEcurie = (p, slot) => p.evaluate(async s => { document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov, .av-case, .ere-voile, .mj-rev, .nvs").forEach(x => x.remove());
  if (typeof jxChoisir === "function") jxChoisir("bourse"); ETAT.podium = "ecurie"; ECU = null; ECU_SLOT = s; ECU_Q = null; ECU_NOUV = null; garder(); allerA("trophees"); rendreTrophees();
  await new Promise(r => setTimeout(r, 700)); document.querySelectorAll(".revel, .ba, .nvs, .tuto").forEach(x => x.remove()); }, slot);
const ligneEcurie = (p, slot) => p.locator('.eta[data-ecu-slot="' + slot + '"]').first();
const vue = async (p, loc, fichier) => { try { await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await loc.screenshot({ path: path.join(DOSSIER, fichier) }); return true; } catch (e) { console.log("   (capture impossible : " + fichier + " · " + e.message.split("\n")[0] + ")"); return false; } };
/** 🗄️ Ma vitrine › 🏷️ Ma plaque › 🏁 Bourse (là où se choisissent les plaques depuis la v23.76) */
const vitrinePlaques = async (p, fichier) => { await p.evaluate(async () => { document.querySelectorAll(".revel, .tuto, .ba, .sc-ov").forEach(x => x.remove()); allerA("trophees"); await new Promise(r => setTimeout(r, 500)); ouvrirVitrine("montrer"); await new Promise(r => setTimeout(r, 900));
  const b = document.querySelector('[data-vit-plong="plaque"]'); if (b) b.click(); await new Promise(r => setTimeout(r, 400)); document.querySelectorAll(".tuto, .ba").forEach(x => x.remove()); });
  return vue(p, p.locator(".mvit .vit-plh").first().locator("xpath=..").first(), fichier); };
const SOUVENIRS = [["plaque", "hiver26"], ["trainee", "flocons"], ["plaque", "hiverdore"], ["plaque", "invasion27"], ["livree", "double27"]];
const NOUVELLES = ["plaque.gp27acier", "plaque.gp27bronze", "plaque.gp27argent", "plaque.gp27or", "plaque.galon", "plaque.stratege", "plaque.mur10"];

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), errs = [];
  for (const sombre of [false, true]) {
    const s = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "-sombre" : "-clair";

    /* 1 · décembre 2026 (tour de chauffe) : A, et rien de B / D / E */
    { const { ctx, p, err } = await page(b, { quand: "2026-12-26T10:00:00", sombre, jusqua: 202612, session: { role: "perso", nom: "Kévin" } });
      const r = await p.evaluate(S => S.map(([s, id]) => s + "." + id + "=" + rareteItem(s, id).lib + "/" + rareteItem(s, id).cls), SOUVENIRS);
      ok(r.every(x => /=Souvenir\/r-argent$/.test(x)), "A · les 5 souvenirs des Jeux portent l'étiquette « Souvenir » (liseré argent)" + s, r);
      const autres = await p.evaluate(() => ["plaque.recrue", "plaque.chercheur", "plaque.chercheuror", "plaque.roinoel26", "casque.carbone", "plaque.epice", "livree.ver"].map(k => { const [s, id] = k.split("."); return k + "=" + rareteItem(s, id).lib; }));
      ok(autres.join() === "plaque.recrue=Souvenir,plaque.chercheur=Souvenir,plaque.chercheuror=Exclusif,plaque.roinoel26=Légende,casque.carbone=Départ,plaque.epice=Exclusif,livree.ver=Monde", "A · les autres étiquettes ne bougent pas (Recrue, Chercheur, Roi de Noël, départ, meilleur du mois, monde)" + s, autres);
      const fam = await p.evaluate(S => S.map(([s, id]) => familleItem(s, id)), SOUVENIRS);
      ok(fam.every(f => f === "jeux"), "A · ils restent rangés dans 🎮 Jeux" + s, fam);
      const rien = await p.evaluate(N => { const out = []; D.personnes.forEach(x => { const d = debloques(x.nom); N.forEach(k => { if (d.has(k)) out.push(x.nom + ":" + k); });
        [...d].filter(k => /or$/.test(k) && moisOrMJ(...k.slice(0, -2).split("."))).forEach(k => out.push(x.nom + ":" + k)); }); return out.concat(D.personnes.map(x => victoiresGP(x.nom)).filter(Boolean)); }, NOUVELLES);
      ok(!rien.length, "rien avant sa date · décembre 2026 : aucune plaque GP, aucune plaque des 3 succès, aucune version or, chez personne" + s, rien);
      const ids = await p.evaluate(() => idsSlot("plaque"));
      ok(!ids.some(id => /^gp27|^galon$|^stratege$|^mur10$/.test(id)), "rien avant sa date · décembre 2026 : l'Écurie ne propose aucune des nouvelles plaques" + s, ids);
      // captures A : l'étiquette dans l'Écurie (Kévin a le souvenir de l'Avent et, pour l'image, la dorée des 24 cases)
      // à l'écran : dans l'Écurie, la rareté = le liseré de la case (argent) et ce que lit le lecteur d'écran (« · Souvenir ») ; les plaques, elles, se choisissent dans la vitrine
      await p.evaluate(() => stock.set("versus.ecuFam", "jeux"));
      await ouvrirEcurie(p, "trainee");
      const lib = await p.evaluate(() => { const b = document.querySelector('.eta[data-ecu-slot="trainee"] .it[data-item="flocons"]'); return b ? b.className + " | " + b.getAttribute("aria-label") : ""; });
      ok(/\br-argent\b/.test(lib) && /Souvenir/.test(lib), "A · à l'écran : la case Flocons a le liseré argent et se lit « Souvenir »" + s, lib);
      await vue(p, ligneEcurie(p, "trainee"), "A-souvenir-flocons" + sfx + ".png");
      errs.push(...err); await ctx.close(); }

    /* 2 · janvier 2027 en cours : rien de B (le grand jeu n'est pas fini), rien de D (aucun mois définitif) */
    { const { ctx, p, err } = await page(b, { quand: "2027-01-20T10:00:00", sombre, jusqua: 202612, finis: [], session: { role: "perso", nom: "Kévin" } });
      const r = await p.evaluate(() => ({ or: D.personnes.filter(x => [...debloques(x.nom)].some(k => /or$/.test(k) && moisOrMJ(...k.slice(0, -2).split(".")))).map(x => x.nom), gp: D.personnes.map(x => victoiresGP(x.nom)).join(""),
        t: htmlTeintes("Kévin", "livree", Object.assign({}, equipDe("Kévin"), { livree: "ver" })) }));
      ok(!r.or.length && /^0+$/.test(r.gp) && r.t === "", "rien avant sa date · 20/01/2027 : ni version or (mois pas fini), ni plaque GP, ni choix « Or » dans l'Écurie" + s, r);
      const v = await p.evaluate(() => { const e = Object.assign({}, D.ecurie); D.ecurie = { "Kévin": { equip: { livree: "veror", plaque: "gp27or" } } }; const q = equipDe("Kévin"); D.ecurie = e; return { l: q.livree, t: q.teintes || null, p: q.plaque }; });
      ok(v.t === null && v.p !== "gp27or", "rien avant sa date · une écurie qui contiendrait déjà « veror » ou « gp27or » ne s'affiche ni en or ni avec la plaque" + s, v);
      errs.push(...err); await ctx.close(); }

    /* 3 · septembre 2027 : B, D, E en place */
    const ecurie = { "Kévin": { equip: { livree: "veror", casque: "carbone", plaque: "gp27acier" } }, "Clément": { equip: { livree: "veror", plaque: "gp27acier" } }, "Théo": { equip: { livree: "veror" } } };
    { const { ctx, p, err } = await page(b, { quand: "2027-09-10T10:00:00", sombre, jusqua: 202708, finis: FINIS, ecurie, session: { role: "perso", nom: "Kévin" } });
      // D
      const d = await p.evaluate(() => ({ v: D.personnes.map(x => x.nom + ":" + victoiresGP(x.nom) + ":" + (plaqueGPDe(x.nom) || "-")).join(" "),
        kp: equipDe("Kévin").plaque, cp: equipDe("Clément").plaque, prop: { K: idsSlot("plaque").filter(id => /^gp27/.test(id)) },
        rar: ["gp27acier", "gp27or"].map(id => rareteItem("plaque", id).lib + "/" + familleItem("plaque", id)), or: plaqueEstOr("gp27or"), br: PE_DEF.gp27bronze.metal }));
      ok(d.v === "Théo:0:- Kévin:6:gp27or Clément:2:gp27bronze Devlin:0:- Nicolas:0:-", "D · paliers : Kévin 6 mois → or, Clément 2 → bronze, les autres rien" + s, d.v);
      ok(d.kp === "gp27or" && d.cp === "gp27bronze", "D · la plaque portée (acier enregistré) monte toute seule au métal atteint : Kévin or, Clément bronze" + s, [d.kp, d.cp]);
      ok(d.prop.K.join() === "gp27or", "D · l'Écurie de Kévin ne propose que son palier le plus haut (pas 4 plaques)" + s, d.prop.K);
      ok(d.rar.join() === "Succès/bourse,Succès/bourse" && d.or && d.br === "br", "D · étiquette « Succès », famille 🏁 Bourse, l'or compte comme plaque dorée, le bronze a son métal" + s, d);
      const dc = await p.evaluate(() => { const m = moiVrai; moiVrai = moiPilote = () => "Clément"; const l = idsSlot("plaque").filter(id => /^gp27/.test(id)), t = texteOrigineItem("Clément", "plaque", "gp27argent"); moiVrai = moiPilote = m; return { l, t: t.t + " · " + t.p + " · " + t.pt }; });
      ok(dc.l.join() === "gp27bronze,gp27argent" && /2 \/ 4/.test(dc.t) && /argent/.test(dc.t), "D · chez Clément : son bronze, et l'argent à gagner (« 2 / 4 »)" + s, dc);
      // E
      const e = await p.evaluate(() => { const x = id => SUCCES.find(z => z.id === id);
        return { g: [x("premiersang").gain.join("."), x("stratege").gain.join("."), x("mur10").bonus.join(".")], ret: ["galon", "stratege", "mur10"].filter(id => objetRetire("plaque", id)),
          rar: [rareteItem("plaque", "galon").lib, rareteItem("plaque", "stratege").lib, rareteItem("plaque", "mur10").lib], pe: ["galon", "stratege", "mur10"].map(id => !!plaqueEmail(id)),
          k: ["plaque.galon", "plaque.mur10"].map(k => debloques("Kévin").has(k)), c: [debloques("Clément").has("plaque.galon"), debloques("Clément").has("plaque.mur10")], t: debloques("Théo").has("plaque.galon"),
          lib: ["premiersang", "stratege", "mur10"].map(id => libGains(gainsSecret(x(id)))) }; });
      ok(e.g.join() === "plaque.galon,plaque.stratege,plaque.mur10" && !e.ret.length && e.pe.every(Boolean), "E · Premier sang → plaque « Premier sang », Stratège → plaque « Stratège », Mur des 10 % (1er) → plaque « Mur des 10 % » ; plaques émaillées, non retirées" + s, e);
      ok(e.rar.join() === "Succès,Succès,Exclusif", "E · étiquettes : Succès, Succès, Exclusif (le premier)" + s, e.rar);
      ok(e.k.every(Boolean) && e.c[0] && !e.c[1] && !e.t, "E · Kévin (1er mois gagné, 1er à +10 %) les a ; Clément a « Premier sang » seulement ; Théo rien" + s, e);
      ok(e.lib.every(l => /Plaque/.test(l)), "E · chaque succès annonce sa plaque" + s, e.lib);
      // B
      const bb = await p.evaluate(() => { const q = n => equipDe(n), dk = debloques("Kévin");
        return { kG: dk.has("livree.veror"), dG: debloques("Devlin").has("livree.veror"), cG: debloques("Clément").has("livree.veror"), cE: debloques("Clément").has("casque.eclairor") && debloques("Clément").has("casque.eclair"),
          k: [q("Kévin").livree, (q("Kévin").teintes || {}).livree], c: [q("Clément").livree, (q("Clément").teintes || {}).livree || null], t: [q("Théo").livree, (q("Théo").teintes || {}).livree || null],
          v3k: JSON.stringify(voitureEcurie("Kévin", q("Kévin")).orMJ), v3t: JSON.stringify(voitureEcurie("Théo", q("Théo")).orMJ),
          pk: htmlTeintes("Kévin", "livree", q("Kévin")), pt: htmlTeintes("Théo", "livree", q("Théo")),
          dec: Object.keys(MJ_OR).some(m => +m === 202712), svg: /or-mj/.test(svgVoiture({ nom: "Kévin", e: q("Kévin") })), av: /lv-ver[^"]* or-mj/.test(attrLivree("Kévin")) }; });
      ok(bb.kG && bb.dG && !bb.cG && bb.cE, "B · janvier : Kévin et Devlin (ex æquo) ont la livrée Ver des sables en or ; février (objectif commun raté) : Clément a quand même le casque Éclair et sa version or" + s, bb);
      ok(bb.k[0] === "ver" && bb.k[1] === "or" && bb.v3k === '{"livree":true}' && bb.svg && bb.av, "B · Kévin porte « veror » : livrée en or en 3D (orMJ), en 2D et sur son nom" + s, bb);
      ok(bb.t[0] === "ver" && bb.t[1] === null && bb.v3t === "null", "B · Théo (pas meilleur du mois) avec « veror » enregistré : la livrée d'origine, jamais l'or" + s, bb.t);
      ok(/data-teinte="or"/.test(bb.pk) && /D'origine/.test(bb.pk) && bb.pt === "", "B · 🎨 « D'origine · Or » seulement chez le gagnant ; aucun choix chez Théo" + s, [bb.pk.slice(0, 80), bb.pt]);
      ok(!bb.dec, "B · décembre 2027 (pas de grand jeu) : aucun objet en or" + s);
      const h = await p.evaluate(() => { for (let i = 0; i < 80; i++) { const n = typeof tenueAuHasard === "function" ? tenueAuHasard("Théo", equipDe("Théo")) : null; if (n && n.teintes && Object.keys(n.teintes).some(sl => n.teintes[sl] === "or" && moisOrMJ(sl, n[sl]))) return "or tiré"; } return typeof tenueAuHasard === "function" ? "ok" : "absent"; });
      ok(h !== "or tiré", "B · « Au hasard » ne tire jamais l'or chez qui ne l'a pas" + s, h);
      const gain = await p.evaluate(() => { const C = { mois: 202703, recompense: { titre: "Le Chapelier" } }; return htmlGainMJ(C, false); });
      ok(/Carte en or|en or/.test(gain) && /mj-gn-m/.test(gain), "B · le bloc « 🏆 À gagner » du grand jeu annonce l'objet en or du meilleur du mois (flou jusqu'à la fin du mois)" + s, gain.slice(0, 200));
      // captures B et D (Kévin) : Écurie, livrée et plaque
      await ouvrirEcurie(p, "livree"); await p.waitForTimeout(1500);
      await vue(p, ligneEcurie(p, "livree"), "B-livree-or-kevin" + sfx + ".png");
      await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .ba").forEach(x => x.remove()); scrollTo(0, 0); }); await p.waitForTimeout(1200);
      await vue(p, p.locator("#v-trophees .showroom").first(), "B-voiture-or-kevin" + sfx + ".png");
      { const h = await p.evaluate(() => { const x = document.querySelector("#sr-3d"); return x ? x.innerHTML.slice(0, 60) : ""; }); console.log("   (vitrine de la voiture : " + (/<canvas|<img/.test(h) ? "3D" : "2D") + ")"); }
      await vitrinePlaques(p, "D-E-vitrine-plaques-kevin" + sfx + ".png");
      // E : les 3 fiches de succès
      for (const id of ["premiersang", "stratege", "mur10"]) {
        const f = await p.evaluate(async id => { document.querySelectorAll(".sc-ov, .revel, .ba").forEach(x => x.remove()); if (typeof jxChoisir === "function") jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = "succes"; garder(); montrerVue("trophees"); rendreTrophees();
          await new Promise(r => setTimeout(r, 400)); ouvrirSucces(id); await new Promise(r => setTimeout(r, 450)); const o = document.querySelector(".sc-ov .rv-c"); return o ? o.innerText : ""; }, id);
        ok(/Plaque/.test(f) && !/€/.test(f), "E · fiche « " + id + " » : la plaque est annoncée, jamais un montant" + s, f.slice(0, 160));
        await vue(p, p.locator(".sc-ov .rv-c").first(), "E-succes-" + id + sfx + ".png");
      }
      errs.push(...err); await ctx.close(); }

    /* 4 · Clément (bronze) et le casque Éclair en or, vu de chez lui */
    { const { ctx, p, err } = await page(b, { quand: "2027-09-10T10:00:00", sombre, jusqua: 202708, finis: FINIS, ecurie: { "Clément": { equip: { casque: "eclairor", plaque: "gp27acier" } } }, session: { role: "perso", nom: "Clément" } });
      const c = await p.evaluate(() => ({ cq: equipDe("Clément").casque, t: (equipDe("Clément").teintes || {}).casque, svg: /dor"/.test(svgCasque("Clément")), p: equipDe("Clément").plaque }));
      ok(c.cq === "eclair" && c.t === "or" && c.svg && c.p === "gp27bronze", "B · Clément porte le casque Éclair en or (filtre or dans le dessin) ; D · sa plaque est en bronze" + s, c);
      await ouvrirEcurie(p, "casque"); await p.waitForTimeout(800); await vue(p, ligneEcurie(p, "casque"), "B-casque-or-clement" + sfx + ".png");
      await vitrinePlaques(p, "D-vitrine-plaque-bronze-clement" + sfx + ".png");
      errs.push(...err); await ctx.close(); }
  }
  ok(!errs.length, "0 erreur JS", errs.slice(0, 5));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
