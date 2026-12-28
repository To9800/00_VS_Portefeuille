/* 📦 28/12/2026 (Théo : « le vote et les jeux de Noël, tu peux dès maintenant les archiver ») : dès le 28, plus rien de Noël dans 🎮 Jouer ;
   classement final, vote et calendrier repliés dans 🏆 Classement. Le 27 : rien ne change ; un vote pas fini reste ouvert ; 2027 : la puce « 🎄 Noël 2026 ».
   Fausses données. Usage : PORT=8771 CAPTURES=<dossier> node outils-tests/tnoel-range.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || ""; let n = 0;
const ok = (c, t, d) => { if (!c) n++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d).slice(0, 500))); };
const src = fs.readFileSync(path.join(__dirname, "tcheckup-mois.js"), "utf8"), D0 = eval("(" + src.match(/const donnees = ([\s\S]*?\}\));\n/)[1] + ")")(false);
const AV = { classements: Object.fromEntries(["cadeaux", "renne", "pile"].map((j, i) => [j, D0.personnes.map((x, k) => ({ nom: x.nom, score: 40 + ((k * 7 + i * 3) % 11) }))])), nouveaux: [], fige: true, ouvert: true, cases: [1, 2, 3, 24] };
async function ouvrir(b, quand, complet, sombre) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" })).newPage(), err = []; p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(Object.assign({}, D0, AV)) }));
  await p.addInitScript(([q, s]) => { ["cle", "q3dAffichette", "tuto1", "tresorAide", "saison1", "bullePortrait", "chauffe1", "ecurieTeaser", "portraitOu"].forEach(k => localStorage.setItem("versus." + k, "1")); localStorage.setItem("versus.theme", s ? "sombre" : "clair"); localStorage.setItem("versus.avent", "[1,2,3,24]");
    const O = Date.parse(q) - Date.now(), _D = Date; class D2 extends _D { constructor(...x) { if (x.length) super(...x); else super(_D.now() + O); } static now() { return _D.now() + O; } } window.Date = D2;
    setInterval(() => document.querySelectorAll(".tuto,.nvs,.ba,.revel,.aw-ov,.mj-rev").forEach(x => x.remove()), 150); }, [quand, sombre]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 30000 });
  await p.evaluate(c => { VNS.srv = { ok: true, visible: true, complet: c, participants: c ? 5 : 3, joueurs: 5, res: c ? vnResInventes() : null, chacun: c ? {} : null, mon: null }; VNS.t = Date.now(); jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); rendreTrophees(); chargerAvent(0); }, complet);
  await p.waitForTimeout(700); return { p, err };
}
const vu = p => p.evaluate(() => { const v = s => [...document.querySelectorAll("#v-trophees " + s)].some(e => e.getClientRects().length); return { cal: v(".av-bloc"), bande: v(".vn-band"), plie: v("[data-jx27-noelv]"), vote: v(".vn-arch-d"), revoir: v("[data-av-rouvrir]"), stats: v(".vn-stats"), jxc: v(".jxc"), n26: v('[data-jx27-n26="1"]') }; });
const classement = async p => { await p.evaluate(() => { jxChoisirOnglet("classement"); rendreTrophees(); }); await p.waitForTimeout(600); };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const range = async sombre => { const T = sombre ? "sombre" : "clair", { p, err } = await ouvrir(b, "2026-12-28T12:00:00", true, sombre); let e = await vu(p);
    ok(!e.cal && !e.bande, T + " · 28/12, 🎮 Jouer : ni calendrier ni résultats du vote", e); if (CAP) await p.screenshot({ path: CAP + "/noel-jouer-" + T + ".png" });
    await classement(p); e = await vu(p); ok(e.plie && e.vote && e.revoir && !e.stats && !e.jxc, T + " · 🏆 Classement : tout Noël replié", e); if (CAP) await p.screenshot({ path: CAP + "/noel-classement-" + T + ".png" });
    await p.click("[data-jx27-noelv]"); await p.waitForTimeout(500); ok((await vu(p)).jxc, T + " · le classement final se déplie");
    await p.click(".vn-arch-d > summary"); await p.waitForTimeout(500); ok(await p.evaluate(() => [...document.querySelectorAll("#vn-arch .vn-pod figure")].filter(x => x.getClientRects().length).length === 3), T + " · le vote se déplie : podium des 3");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), T + " · rien ne déborde à 390 px");
    await p.click("[data-av-rouvrir]"); await p.waitForTimeout(600); const c = await p.evaluate(() => { const o = document.querySelector(".av-ov"); return { o: !!o, vues: o ? o.querySelectorAll(".av-c.vue").length : 0 }; }); ok(c.o && c.vues === 4, T + " · « Revoir le calendrier » : les 4 cases ouvertes sont là", c);
    await p.click(".av-ov .av-x"); await p.waitForTimeout(500); ok(!(await p.$(".av-ov")), T + " · et il se referme"); ok(!err.length, T + " · 0 erreur JS", err); };
  const autres = async () => {
    let { p, err } = await ouvrir(b, "2026-12-27T12:00:00", true); let e = await vu(p); ok(e.cal && e.bande, "27/12 : rien ne change (calendrier et résultats affichés)", e); ok(!err.length, "27/12 : 0 erreur JS", err);
    ({ p, err } = await ouvrir(b, "2026-12-28T12:00:00", false)); e = await vu(p); ok(e.bande && !e.cal, "28/12, vote pas fini : le bandeau pour voter reste", e); await classement(p); e = await vu(p); ok(e.plie && !e.vote, "… et pas de résultats avant la fin du vote", e); ok(!err.length, "vote pas fini : 0 erreur JS", err); };
  const an27 = async () => { const { p, err } = await ouvrir(b, "2027-01-02T12:00:00", true); let e = await vu(p); ok(!e.cal && !e.bande, "2/1/2027 : rien de Noël dans 🎮 Jouer", e); await classement(p); e = await vu(p); ok(e.n26 && !e.revoir, "2/1/2027 : la puce « 🎄 Noël 2026 » prend le relais", e);
    await p.click('[data-jx27-n26="1"]'); await p.waitForTimeout(600); e = await vu(p); ok(e.stats && e.jxc, "… avec le classement et le vote", e); ok(!err.length, "2027 : 0 erreur JS", err); };
  await Promise.all([range(false), autres(), an27()]); await range(true); await b.close(); console.log(n ? n + " NON" : "Tout est OUI"); process.exit(n ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
