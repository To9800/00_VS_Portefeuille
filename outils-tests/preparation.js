// ⚠️ La préparation des jeux du calendrier (Théo, 05/12/2026) : fabrique js/preparation.js, lu par le 📜 Journal de l'admin (js/journal.js).
// Pour chaque jeu prévu (grand jeu le 1er, fouille le 8, petit jeu le 16, de décembre 2026 à décembre 2027), on regarde SUR LE DISQUE
// s'il a tout ce qu'il faut : son fichier de jeu, son image (l'image floutée de l'annonce est la même, floutée par l'appli), sa copie
// serveur (dépôt app_scripts, dossier versus/) et son test. Ce qui manque part dans « manque ». Aucun réseau : l'appli lit ce fichier.
// Usage : node outils-tests/preparation.js            → réécrit js/preparation.js
//         node outils-tests/preparation.js --verifier → NON si js/preparation.js n'est plus à jour (lancé par outils-tests/tjournal-admin.js)
// Le dépôt serveur : variable APP_SCRIPTS, sinon ../app_scripts à côté de ce dépôt.
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.join(__dirname, ".."), S = process.env.APP_SCRIPTS || path.join(R, "..", "app_scripts"), V = path.join(S, "versus");
const lire = f => { try { return fs.readFileSync(f, "utf8"); } catch (e) { return ""; } };
const existe = f => { try { return fs.statSync(f).size > 0; } catch (e) { return false; } };
/** un objet littéral « const NOM = {…}; » ou « […] » d'un fichier de l'appli, évalué à part */
function litteral(fichier, nom) {
  const t = lire(path.join(R, fichier)), i = t.indexOf("const " + nom + " = "); if (i < 0) throw new Error(nom + " introuvable dans " + fichier);
  let j = t.indexOf("=", i) + 1; while (/\s/.test(t[j])) j++;
  const ouv = t[j], fer = ouv === "{" ? "}" : "]"; let n = 0, k = j, ch = null;
  for (; k < t.length; k++) { const c = t[k];
    if (ch) { if (c === "\\") k++; else if (c === ch) ch = null; continue; }
    if (c === "/" && t[k + 1] === "/") { k = t.indexOf("\n", k); continue; }
    if (c === '"' || c === "'" || c === "`") ch = c; else if (c === ouv) n++; else if (c === fer && --n === 0) break; }
  return vm.runInNewContext("(" + t.slice(j, k + 1) + ")");
}
function etat() {
  if (!existe(path.join(V, "API.js"))) throw new Error("dépôt serveur introuvable (" + V + ") : APP_SCRIPTS=…");
  const SEM_JEUX = litteral("js/17-semaine.js", "SEM_JEUX"), PJ_CAT = litteral("js/23-pj.js", "PJ_CAT"), CAL_GP = litteral("js/4-grandprix.js", "CAL_GP");
  const tests = fs.readdirSync(path.join(R, "outils-tests")).filter(f => /\.js$/.test(f)).map(f => lire(path.join(R, "outils-tests", f)));
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const Maj = s => s.charAt(0).toUpperCase() + s.slice(1);
  const jeux = [];
  // 🎮 le grand jeu du 1er (décembre 2027 : pas de grand jeu, décision de Théo) : fichier 2D, image (celle des Awards), serveur, tests
  const GRANDS = { 202701: ["ver", "🪱", "Chevaucher le ver", "js/12-ver.js", "Ver.js", "tver.js"], 202702: ["hibou", "🦉", "Le hibou postal", "js/13-hibou.js", "Hibou.js", "thibou.js"],
    202703: ["croquet", "🦩", "Le croquet de la Reine", "js/14-croquet.js", "Croquet.js", "tcroquet.js"], 202704: ["anneau", "💍", "L'Anneau invisible", "js/15-anneau.js", "Anneau.js", "tanneau.js"],
    202705: ["montagnes", "🪨", "Les montagnes flottantes", "js/16-montagnes.js", "Montagnes.js", "tmontagnes.js"], 202706: ["croiseur", "🚀", "L'assaut du croiseur", "js/26-croiseur.js", "Croiseur.js", "tcroiseur.js"], 202707: ["coupdefeu", "🍳", "Le coup de feu", "js/27-coup-de-feu.js", "CoupDeFeu.js", "tcoupdefeu.js"],
    202708: ["fuite", "🔦", "La fuite", "js/28-fuite.js", "Fuite.js", "tfuite.js"], 202709: ["traversee", "⛵", "La traversée", "js/29-traversee.js", "Traversee.js", "ttraversee.js"],
    202710: ["chocolaterie", "🍬", "La chaîne à bonbons", "js/29-chocolaterie.js", "Chocolaterie.js", "tchocolaterie.js"], 202711: ["grappin", "🪝", "Le grappin", "js/31-grappin.js", "Grappin.js", "tgrappin.js"] };

  Object.keys(GRANDS).forEach(m => { const [id, ico, nom, client, srv, test] = GRANDS[m], manque = [];
    if (!client || !existe(path.join(R, client))) manque.push("jeu 2D");
    if (id !== "ticket" && !existe(path.join(R, "img/awards/jeu-" + m + ".webp"))) manque.push("image");
    if (!srv || !existe(path.join(V, srv))) manque.push("copie serveur");
    if (!test || !existe(path.join(R, "outils-tests", test))) manque.push("test");
    jeux.push({ d: +m * 100 + 1, type: "grand", id, ico, nom, manque }); });
  // 🎲 le petit jeu du 16 : js/pj/<id>.js, img/pj/<id>.webp (nette et floutée), versus/PJ_<Base>.js qui le connaît, un test qui le joue
  for (let m = 202701; m <= 202712; m++) {
    const id = SEM_JEUX[m]; if (!id) { if (m < 202712) jeux.push({ d: m * 100 + Math.min(16, new Date(Math.floor(m / 100), m % 100, 0).getDate() - 14), type: "petit", id: "", ico: "🎲", nom: "Le petit jeu de " + MOIS[m % 100 - 1], manque: ["jeu choisi"] }); continue; }
    const c = PJ_CAT[id] || {}, base = c.base || id, manque = [], srv = lire(path.join(V, "PJ_" + Maj(base) + ".js"));
    if (!existe(path.join(R, "js/pj", id + ".js"))) manque.push("fichier du jeu");
    if (!existe(path.join(R, "img/pj", id + ".webp"))) manque.push("image");
    if (!srv || srv.indexOf(id) < 0) manque.push("copie serveur");
    if (!tests.some(t => /pj-|tpj/.test(t) && t.indexOf('"' + id + '"') >= 0 || t.indexOf("'" + id + "'") >= 0)) manque.push("test");
    jeux.push({ d: m * 100 + Math.min(16, new Date(Math.floor(m / 100), m % 100, 0).getDate() - 14), type: "petit", id, ico: c.ico || "🎲", nom: c.nom || id, manque });
  }
  // 🗝️ la fouille du 8 (décembre 2026 → décembre 2027) : le trésor du circuit du mois côté serveur, et son test   // déc. 2026 : dès le 1er (trésor de Noël) ; déc. 2027 : le 5 (comme JX_FOUILLE dans js/18-jeux.js)
  const tresors = lire(path.join(V, "Tresors.js")), tTres = existe(path.join(R, "outils-tests/ttresor-vue.js"));
  for (let m = 202612; m <= 202712; m = m % 100 === 12 ? m + 89 : m + 1) {
    const ci = m === 202612 ? "abudhabi" : CAL_GP[(m % 100) - 1], manque = [];
    if (tresors.indexOf("'" + ci + "'") < 0 && tresors.indexOf(ci + ":") < 0) manque.push("trésor serveur");
    if (!tTres) manque.push("test");
    jeux.push({ d: m * 100 + (m === 202612 ? 1 : m === 202712 ? 5 : 8), type: "fouille", id: ci, ico: "🗝️", nom: "La fouille " + ((/^[aeiou]/.test(MOIS[m % 100 - 1]) ? "d'" : "de ") + MOIS[m % 100 - 1]), manque });
  }
  // 🔎 l'enquête de la carte 3D (Théo, 05/12/2026) : Noël le 22/12 (case de l'Avent), puis chaque mois de 2027 le 16. On ne lit QUE le nombre
  // de questions écrites au serveur (versus/Enquete.js) : jamais leur texte ni leurs réponses (secret, ce dépôt est public).
  const ENQ = {}; try { const ctx = {}; vm.runInNewContext(lire(path.join(V, "Enquete.js")) + "\n;this.L = VS_ENQUETES.map(E => [E.id, (E.questions || []).length]);", ctx); ctx.L.forEach(([id, n]) => { ENQ[id] = n; }); } catch (e) { }
  const tEnq = existe(path.join(S, "outils/tester-enquete.js"));
  for (let m = 202612; m <= 202712; m = m % 100 === 12 ? m + 89 : m + 1) {
    const n = ENQ[m] || 0, manque = [], attendu = 5;   // 5 questions, à Noël comme en 2027 (Théo, 22/12/2026)
    if (n < attendu) manque.push(n ? "questions (" + n + "/" + attendu + ")" : "enquête à écrire"); if (!tEnq) manque.push("test");
    jeux.push({ d: m === 202612 ? 20261222 : m * 100 + 12, type: "enquete", id: String(m), ico: "🔎", nom: "L'enquête " + (m === 202612 ? "de Noël" : (/^[aeiouo]/.test(MOIS[m % 100 - 1]) ? "d'" : "de ") + MOIS[m % 100 - 1]), q: n, manque });
  }
  // 🧭 la course d'orientation de chaque mois de 2027, le 16, février le 14 (26/12/2026 ; même calcul que ori27Jour, js/36-orientation-2027.js) : on ne lit QUE le nombre de balises du serveur (versus/Orientation.js), jamais leur position
  const ORI = {}; try { const ctx = {}; vm.runInNewContext(lire(path.join(V, "Orientation.js")) + "\n;this.L = Object.keys(VS_ORI_PARCOURS).map(k => [k, (VS_ORI_PARCOURS[k].balises || []).length + (VS_ORI_PARCOURS[k].arrivee ? 1 : 0)]);", ctx); ctx.L.forEach(([id, n]) => { ORI[id] = n; }); } catch (e) { }
  const tOri = existe(path.join(R, "outils-tests/torientation-2027.js"));
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(x => 202700 + x).forEach(m => { const n = ORI["ori" + m] || 0, manque = [];
    if (n < 7) manque.push(n ? "balises et arrivée (" + n + "/7)" : "balises à poser"); if (!tOri) manque.push("test");
    jeux.push({ d: m * 100 + Math.min(16, new Date(Math.floor(m / 100), m % 100, 0).getDate() - 14), type: "orientation", id: "ori" + m, ico: "🧭", nom: "La course d'orientation " + ((/^[aeiou]/.test(MOIS[m % 100 - 1]) ? "d'" : "de ") + MOIS[m % 100 - 1]), manque }); });
  return jeux.sort((a, b) => a.d - b.d || a.type.localeCompare(b.type));
}
function texte(jeux) {
  return "/* Versus · ⚠️ LA PRÉPARATION DES JEUX DU CALENDRIER : fichier FABRIQUÉ par outils-tests/preparation.js (ne pas modifier à la main).\n" +
    "   Pour le 📜 Journal de l'admin (js/journal.js) : chaque jeu prévu (d = aaaammjj), et ce qui lui manque encore (fichier, image, copie serveur, test).\n" +
    "   L'image floutée de l'annonce est la même image, floutée par l'appli. Relancer l'outil après chaque nouveau jeu. */\n" +
    "\"use strict\";\nconst PREPA = { jeux: [\n" + jeux.map(j => "  " + JSON.stringify(j)).join(",\n") + "\n] };\n";
}
if (require.main === module) {
  const t = texte(etat()), f = path.join(R, "js/preparation.js");
  if (process.argv.includes("--verifier")) { const ok = lire(f) === t; console.log(ok ? "OUI js/preparation.js est à jour" : "NON js/preparation.js n'est plus à jour : node outils-tests/preparation.js"); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(f, t); console.log("js/preparation.js réécrit : " + etat().filter(j => j.manque.length).length + " jeu(x) incomplet(s)");
}
module.exports = { etat, texte };
