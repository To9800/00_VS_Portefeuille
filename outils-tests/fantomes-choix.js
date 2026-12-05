/* Test commun 👻 (04/12) : le choix des fantômes sur l'écran d'intro des 4 grands mini-jeux (🦉 hibou, 🦩 croquet, 💍 Anneau, 🪨 montagnes),
   comme le ver : « Les 2 · 👑 Le 1er · 👻 Mon record · Aucun ».
   Vérifie : le choix est là (« Les 2 » par défaut), il est respecté (les fantômes montrés : mon record envoyé à part par le serveur, le 1er du mois),
   il est gardé sur l'appareil (versus.fantMode), puis remet « Les 2 » pour la suite du test.
   Captures de l'intro (390 px, ×2, clair et sombre) dans FANT_CAPTURES (par défaut <tmp>/versus-captures/fantomes-choix).
   o = { jeu: "hibou", intro: ".hib-intro.on", hook: "__HIB_TRACE", premier: "Clément" } ; ok(cond, texte, détail) = la fonction du test appelant. */
const fs = require("fs"), path = require("path"), os = require("os");
const DOS = process.env.FANT_CAPTURES || path.join(os.tmpdir(), "versus-captures", "fantomes-choix");
async function captures(p, jeu) {
  fs.mkdirSync(DOS, { recursive: true });
  const sombre0 = await p.evaluate(() => matchMedia("(prefers-color-scheme: dark)").matches), cdp = await p.context().newCDPSession(p);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  for (const sch of ["light", "dark"]) { await p.emulateMedia({ colorScheme: sch }); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(DOS, jeu + "-intro-" + (sch === "dark" ? "sombre" : "clair") + ".png") }); }
  await cdp.send("Emulation.clearDeviceMetricsOverride"); await p.emulateMedia({ colorScheme: sombre0 ? "dark" : "light" }); await p.waitForTimeout(300); await cdp.detach();
}
module.exports = async function verifierChoixFantomes(p, ok, o) {
  await p.waitForSelector(o.intro + " .mj-fant:not([hidden])", { timeout: 8000 }).catch(() => null);
  const lire = () => p.evaluate(o => {
    const z = document.querySelector(o.intro + " .mj-fant"), H = window[o.hook], r = z && z.getBoundingClientRect();
    return { vis: !!z && !z.hidden && r.height > 0 && r.right <= innerWidth + 1,
      bt: z ? [...z.querySelectorAll("[data-fant]")].map(b => b.dataset.fant + (b.getAttribute("aria-checked") === "true" ? "*" : "")).join() : "",
      leg: z ? (z.querySelector(".avj-fant-q") || {}).textContent : "", ls: localStorage.getItem("versus.fantMode"),
      m: H && H.montres ? H.montres().map(a => a.moi ? "moi" : "1er:" + a.nom).join() : "?" };
  }, o);
  const clic = async v => { await p.click(o.intro + " .mj-fant [data-fant='" + v + "']"); await p.waitForTimeout(80); return lire(); };
  const deux = "moi,1er:" + o.premier;
  await captures(p, o.jeu);
  let r = await lire();
  ok(r.vis && r.bt === "2*,or,moi,off" && r.m === deux, o.jeu + " · 👻 l'intro propose le choix des fantômes (Les 2 · Le 1er · Mon record · Aucun), « Les 2 » par défaut : mon record (envoyé à part par le serveur) et le 1er du mois", r);
  r = await clic("or"); ok(r.ls === "or" && r.bt === "2,or*,moi,off" && r.m === "1er:" + o.premier && /1er/.test(r.leg), o.jeu + " · 👻 « Le 1er » : seulement le 1er du mois, choix gardé sur l'appareil", r);
  r = await clic("moi"); ok(r.ls === "moi" && r.m === "moi" && /ton record/.test(r.leg), o.jeu + " · 👻 « Mon record » : seulement mon record", r);
  r = await clic("off"); ok(r.ls === "off" && r.m === "" && /aucun fantôme/.test(r.leg), o.jeu + " · 👻 « Aucun » : aucun fantôme", r);
  const garde = await p.evaluate(() => { const z = document.createElement("div"); avFantChoix(z, [{ moi: true, nom: "toi" }], () => {}); return { mode: avFantMode(), coche: (z.querySelector("[aria-checked='true']") || {}).dataset.fant }; });
  ok(garde.mode === "off" && garde.coche === "off", o.jeu + " · 👻 le choix est gardé : un nouvel écran de choix le relit sur l'appareil (le même pour les 4 jeux et le ver)", garde);
  r = await clic("2"); ok(r.ls === "2" && r.m === deux, o.jeu + " · 👻 retour à « Les 2 »", r);
};
