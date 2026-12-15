/* Test (14/12/2026) · 🥇🥈 les points du concours photo 2027 : l'APPLI et le SERVEUR calculent pareil (Théo : « ils doivent calculer pareil »).
   Règle (Théo, 14/12/2026) : 🥇 +3, 🥈 +1 ; égalité en tête au vote → toujours la finale ; encore à égalité après la finale → +3 chacun, pas de 2e ;
   le 2e = le perdant de la finale s'il y en a eu une, sinon le 2e du vote (parmi ceux qui ont voté) ; 2e ex æquo → +1 chacun. Noël 2026 : +2 au gagnant, inchangé.
   Serveur : le VRAI moteur (app_scripts/versus/Photo.js, vsPhotoMoisLu_ → vsPhotoGains_) dans un faux Apps Script, de fausses données (jamais une vraie).
   Appli : phGains2027 / phGainsVue de js/photo.js, appliquées à l'état que le serveur envoie (phase résultat).
   Des milliers de concours tirés au hasard (graine fixe) : nombre de photos, qui vote, classements, voix de finale ; + des cas écrits à la main.
   Lancer depuis la racine : SRV=<dossier versus du serveur> node outils-tests/tphoto-points.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRV = process.env.SRV || "/home/user/app_scripts/versus";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], CLES = { t: "Théo", k: "Kévin", c: "Clément", d: "Devlin", n: "Nicolas" };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };

/* ---------- le vrai serveur ---------- */
function serveur() {
  const PROPS = {}, CACHE = {}, HORLOGE = { ms: Date.parse("2027-06-02T09:00:00Z") }, pad = n => String(n).padStart(2, "0");
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(HORLOGE.ms); } static now() { return HORLOGE.ms; } }
  const sb = { console, JSON, Math, Date: FausseDate, Uint8Array, Set, PROPS,
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], getProperties: () => Object.assign({}, PROPS), setProperty: (k, v) => { PROPS[k] = String(v); }, setProperties: o => { Object.keys(o).forEach(k => { PROPS[k] = String(o[k]); }); }, deleteProperty: k => { delete PROPS[k]; }, getKeys: () => Object.keys(PROPS) }) },
    Utilities: { formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 7200e3); return f.replace("yyyy", x.getUTCFullYear()).replace("MM", pad(x.getUTCMonth() + 1)).replace("dd", pad(x.getUTCDate())).replace("HH", pad(x.getUTCHours())).replace("mm", pad(x.getUTCMinutes())).replace("ss", pad(x.getUTCSeconds())); },
      getUuid: () => "sel-de-test-fixe", computeDigest: (a, s) => Array.from(require("crypto").createHash("sha256").update(String(s), "utf8").digest()).map(b => b > 127 ? b - 256 : b), DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" } },
    SpreadsheetApp: { flush() { }, getActive: () => ({ getSpreadsheetTimeZone: () => "Europe/Paris", getSheets: () => NOMS.map(n => ({ getName: () => "Data " + n })), getSheetByName: () => null, insertSheet: () => null }) },
    LockService: { getScriptLock: () => ({ tryLock() { return true; }, waitLock() { }, releaseLock() { }, hasLock() { return false; } }) },
    CacheService: { getScriptCache: () => ({ get: k => CACHE[k] === undefined ? null : CACHE[k], getAll: () => ({}), put: (k, v) => { CACHE[k] = String(v); }, putAll() { }, remove: k => { delete CACHE[k]; } }) },
    MailApp: { sendEmail() { } }, ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({ setMimeType() { return JSON.parse(t); } }) } };
  vm.createContext(sb);
  const fichiers = fs.readdirSync(SRV).filter(f => /\.js$/.test(f)).sort((a, b) => a === "API.js" ? -1 : b === "API.js" ? 1 : a.localeCompare(b));
  for (const f of fichiers) vm.runInContext(fs.readFileSync(path.join(SRV, f), "utf8"), sb, { filename: f });
  vm.runInContext("vsVerifierCle_ = c => { const n = " + JSON.stringify(CLES) + "[c]; if (!n) throw vsErreur_('cle', 'Clé inconnue'); return n === 'Théo' ? { role: 'admin' } : { role: 'perso', nom: n }; }; vsPersonnes_ = () => " + JSON.stringify(NOMS) + ";", sb);
  sb.quand = (j, min) => { vm.runInContext("VS_AVENT_AUJ_J = " + j + "; VS_AVENT_MIN = " + min + ";", sb); };
  sb.post = (cle, corps) => { const r = sb.doPost({ postData: { contents: JSON.stringify(Object.assign({ cle }, corps)) } }); delete r.srvMs; return r; };
  return sb;
}
/* ---------- l'appli : les fonctions de js/photo.js, telles quelles ---------- */
function appli() {
  const src = fs.readFileSync(path.join(__dirname, "../js/photo.js"), "utf8");
  const bout = re => { const m = src.match(re); if (!m) throw new Error("introuvable dans js/photo.js : " + re); return m[0]; };
  const code = [bout(/const PH_GAINS_2027 = \[[^\]]*\];/), bout(/function phGains2027\([\s\S]*?\n}\n/), bout(/function phGainsVue\([\s\S]*?\n}\n/)].join("\n");
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code + "\nthis.phGains2027 = phGains2027; this.phGainsVue = phGainsVue; this.PH_GAINS_2027 = PH_GAINS_2027;", ctx); return ctx;
}
/* un générateur au hasard à graine fixe (les mêmes cas à chaque lancement) */
let graine = 20270514; const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const melange = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(hasard() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const tri = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));

const S = serveur(), A = appli(), C = S.vsPhotoDe_("m202705"), sel = S.vsPhotoSel_(), tk = n => S.vsPhotoTok_(C.id, n, sel);
/** pose un concours de mai 2027 fermé, puis lit au 2 juin 21 h : points du serveur (classement des jeux) et état envoyé à Kévin */
function jouer(ph, votes, fv) {
  const D = { p: {}, v: {}, vms: {}, f1: 202705201200, fv: {}, ff: 0 };
  ph.forEach((n, i) => { D.p[n] = { ms: 1000 + i, r: 2, n: 1, o: 3000 }; });
  Object.keys(votes).forEach(v => { D.v[v] = votes[v].map(tk); });
  Object.keys(fv || {}).forEach(v => { D.fv[v] = tk(fv[v]); });
  S.PROPS["VS_PHOTO_" + C.id] = JSON.stringify(D); S.quand(20270602, 21 * 60);
  const srv = S.vsPhotoMoisLu_(202705, 20270602), vue = S.post("k", { action: "photo" }).photo;
  return { srv, vue, app: A.phGainsVue(vue), F: S.vsPhotoFinalistes_(C, S.vsPhotoLire_(C.id)) };
}
// 1 · des cas écrits à la main (mêmes que app_scripts/outils/tester-photo.js, section 9)
{ const K = "Kévin", Cl = "Clément", De = "Devlin", T = "Théo", N = "Nicolas", o5 = (...l) => l;
  const cas = [
    ["sans égalité : 🥇 Clément +3, 🥈 Kévin +1", NOMS, { [K]: o5(Cl, De, T, N), [Cl]: o5(K, De, T, N), [De]: o5(Cl, K, T, N), [T]: o5(Cl, K, De, N), [N]: o5(Cl, K, De, T) }, null, { [Cl]: 3, [K]: 1 }],
    ["2e ex aequo au vote (Kévin 12, Devlin 12) : +1 chacun", NOMS, { [K]: o5(Cl, De, T, N), [Cl]: o5(K, De, T, N), [De]: o5(Cl, K, T, N), [T]: o5(Cl, De, K, N), [N]: o5(Cl, De, K, T) }, null, { [Cl]: 3, [K]: 1, [De]: 1 }],
    ["égalité en tête, finale 2-1 : 🥇 Clément, 🥈 Kévin (perdant de la finale)", NOMS, { [K]: o5(Cl, De, T, N), [Cl]: o5(K, De, T, N), [De]: o5(K, T, Cl, N), [T]: o5(Cl, K, De, N), [N]: o5(De, Cl, K, T) }, { [De]: Cl, [T]: Cl, [N]: K }, { [Cl]: 3, [K]: 1 }],
    ["finale 1-1 : ex aequo, +3 chacun, pas de 2e", NOMS, { [K]: o5(Cl, De, T, N), [Cl]: o5(K, De, T, N), [De]: o5(K, T, Cl, N), [T]: o5(Cl, K, De, N), [N]: o5(De, Cl, K, T) }, { [De]: Cl, [T]: K }, { [Cl]: 3, [K]: 3 }],
    ["finale sans voix : ex aequo, +3 chacun", NOMS, { [K]: o5(Cl, De, T, N), [Cl]: o5(K, De, T, N), [De]: o5(K, T, Cl, N), [T]: o5(Cl, K, De, N), [N]: o5(De, Cl, K, T) }, {}, { [Cl]: 3, [K]: 3 }],
    ["finale à 3 gagnée 2-0-0 : les 2 perdants +1 chacun", [K, Cl, De], { [K]: o5(Cl, De), [Cl]: o5(De, K), [De]: o5(K, Cl) }, { [T]: K, [N]: K }, { [K]: 3, [Cl]: 1, [De]: 1 }],
    ["finale à 3, 2-1-0 : +3, +1, rien", [K, Cl, De], { [K]: o5(Cl, De), [Cl]: o5(De, K), [De]: o5(K, Cl) }, { [T]: K, [N]: K, [Cl]: De }, null],
    ["Nicolas 2e aux points sans avoir voté : le +1 va au suivant qui a voté", NOMS, { [K]: o5(Cl, N, T, De), [Cl]: o5(N, K, T, De), [De]: o5(Cl, N, K, T), [T]: o5(Cl, N, K, De) }, null, { [Cl]: 3, [K]: 1 }],
    ["personne n'a voté : aucun point", NOMS, {}, null, {}]];
  cas.forEach(([t, ph, votes, fv, attendu]) => { const r = jouer(ph, votes, fv);
    ok(r.vue.phase === "resultat" && tri(r.srv.pts) === tri(r.app) && (!attendu || tri(r.srv.pts) === tri(attendu)), "cas écrit · " + t + " (appli = serveur)", { srv: r.srv.pts, app: r.app, phase: r.vue.phase }); }); }
// 2 · des milliers de concours au hasard
{ let n = 0, pareil = 0, finale = 0, exaequo = 0, deux2 = 0, sans2 = 0, vide = 0; const diff = [];
  for (let i = 0; i < 3000; i++) {
    const nb = 2 + Math.floor(hasard() * 4), ph = melange(NOMS).slice(0, nb), votes = {};
    NOMS.forEach(v => { if (hasard() < 0.82) { const autres = melange(ph.filter(x => x !== v)), k = Math.min(4, autres.length); if (k) votes[v] = autres.slice(0, k); } });
    // des égalités plus souvent : parfois un votant recopie le classement d'un autre, retourné
    if (hasard() < 0.4) { const vs = Object.keys(votes); if (vs.length >= 2) { const a = vs[0], b = vs[1], l = votes[a].filter(x => x !== b).reverse(); if (l.length === votes[b].length && l.indexOf(b) < 0) votes[b] = l; } }
    const avant = jouer(ph, votes, null);   // pour connaître la finale éventuelle
    let fv = null;
    if (avant.F.length >= 2) { fv = {}; NOMS.filter(v => avant.F.indexOf(v) < 0).forEach(v => { if (hasard() < 0.75) fv[v] = avant.F[Math.floor(hasard() * avant.F.length)]; }); }
    const r = fv ? jouer(ph, votes, fv) : avant; n++;
    if (r.vue.phase !== "resultat") { diff.push({ i, phase: r.vue.phase }); continue; }
    if (tri(r.srv.pts) === tri(r.app)) pareil++; else diff.push({ i, srv: r.srv.pts, app: r.app, ph, votes, fv });
    const v = Object.values(r.srv.pts); if (r.F.length >= 2) finale++; if (v.filter(x => x === 3).length > 1) exaequo++; if (v.filter(x => x === 1).length > 1) deux2++;
    if (v.length === 1) sans2++; if (!v.length) vide++;
    // la règle elle-même : un seul +3 sauf ex aequo ; pas de +1 si ex aequo ; jamais de point sans avoir voté
    const G = Object.keys(r.srv.pts).filter(k => r.srv.pts[k] === 3), S2 = Object.keys(r.srv.pts).filter(k => r.srv.pts[k] === 1);
    if ((G.length > 1 && S2.length) || Object.keys(r.srv.pts).some(k => !votes[k]) || (S2.length && !G.length) || Object.values(r.srv.pts).some(x => x !== 3 && x !== 1)) diff.push({ i, regle: r.srv.pts, votes: Object.keys(votes) });
  }
  ok(pareil === n && !diff.length, n + " concours au hasard : l'appli et le serveur donnent exactement les mêmes points (" + pareil + "/" + n + ")", diff.slice(0, 3));
  ok(finale > 100 && exaequo > 20 && deux2 > 50 && sans2 > 20 && vide > 5, "les cas difficiles sont bien couverts : " + finale + " finales, " + exaequo + " ex aequo après finale, " + deux2 + " 2es ex aequo, " + sans2 + " sans 2e, " + vide + " sans gagnant", { finale, exaequo, deux2, sans2, vide }); }
// 3 · Noël 2026 inchangé (+2 au seul gagnant) et l'état envoyé dit +3 / +1 en 2027
{ const CN = S.vsPhotoDe_("noel2026"), D = { p: {}, v: {}, vms: {}, f1: 1, fv: {}, ff: 0 }, tn = n => S.vsPhotoTok_(CN.id, n, sel);
  NOMS.forEach((n, i) => { D.p[n] = { ms: i }; }); NOMS.forEach(v => { D.v[v] = NOMS.filter(x => x !== v).sort((a, b) => (b === "Devlin") - (a === "Devlin")).map(tn); });
  ok(tri(S.vsPhotoGains_(CN, D)) === tri({ Devlin: 2 }), "Noël 2026 : toujours +2 au seul gagnant, pas de 2e", S.vsPhotoGains_(CN, D));
  const vueN = { phase: "resultat", mois: null, bonus: 2, resultat: NOMS.map(n => ({ nom: n, pts: 1, vote: true, gagnant: n === "Devlin" })), gagnants: ["Devlin"] };
  ok(tri(A.phGainsVue(vueN)) === tri({ Devlin: 2 }), "appli, Noël 2026 : +2 au seul gagnant");
  const r = jouer(NOMS, { Kévin: ["Clément", "Devlin", "Théo", "Nicolas"] }, null); ok(r.vue.bonus === 3 && r.vue.bonus2 === 1, "2027 : l'état envoyé dit 🥇 +3 · 🥈 +1", [r.vue.bonus, r.vue.bonus2]); }
// 4 · le calcul pur est écrit à l'identique des deux côtés (même corps de fonction, aux noms près)
{ const a = fs.readFileSync(path.join(__dirname, "../js/photo.js"), "utf8").match(/function phGains2027\([\s\S]*?\n}\n/)[0], s = fs.readFileSync(path.join(SRV, "Photo.js"), "utf8").match(/function vsPhotoGainsCalc_\([\s\S]*?\n}\n/)[0];
  const corps = t => t.replace(/^function \w+/, "").replace(/\/\/[^\n]*/g, "").replace(/PH_GAINS_2027|VS_PHOTO_GAINS_2027/g, "X").replace(/\s+/g, "");
  ok(corps(a) === corps(s), "phGains2027 (appli) et vsPhotoGainsCalc_ (serveur) : le même code"); }
console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
