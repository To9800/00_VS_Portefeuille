/* Test 08/12/2026 · premier achat sur un compte vide : l'appli propose le dernier actif ajouté dans « Mes actifs ».
   Fonctions VRAIES de moi.js (journalRecent, preRemplir) dans un bac à sable Node ; données inventées. Lancer : node outils-tests/tpremier-achat.js */
const fs = require("fs"), vm = require("vm");
const SRC = fs.readFileSync(require("path").join(__dirname, "..", "moi.js"), "utf8").split("\n");
const ligne = re => SRC.findIndex(l => re.test(l));
const iJ = ligne(/^function journalRecent\(/), iP = ligne(/^function preRemplir\(/), iF = ligne(/^function formulaire\(/);
const code = ["let M = null; const ETAT = { discret: 'non' }; const AVEC_ACTIF = ['Achat', 'Vente']; const AVEC_FRAIS = ['Achat', 'Vente'];",
  "function refData() { return M.ref; } function mediane(l) { return l.length ? l[0] : 0; } function saisieNombre(x) { return String(x); }",
  SRC[iJ], SRC.slice(iP, iF).join("\n").replace(/^function montantHabituel.*$/m, ""), "function montantHabituel() { return 0; }",
  "this.pr = (ref, f) => { M = { ref }; preRemplir(f); return f; };"].join("\n");
const ctx = { console, Math, String, JSON, Object, Array }; vm.createContext(ctx); vm.runInContext(code, ctx);
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c ? "" : "  →  " + JSON.stringify(d))); };
const actifs = [{ code: "DCAM" }, { code: "PUST" }, { code: "ACWI" }];
let f = ctx.pr({ actifs, detenu: [], journal: [] }, { type: "Achat", env: "PEA", actif: "" });
ok(f.actif === "ACWI" && f.actifAuto, "compte vide : le dernier actif ajouté (ACWI) est proposé", f);
f = ctx.pr({ actifs, detenu: [{ env: "PEA", code: "DCAM", qte: 2 }], journal: [{ type: "Achat", enveloppe: "PEA", actif: "DCAM", date: "2026-11-02" }] }, { type: "Achat", env: "PEA", actif: "" });
ok(f.actif === "DCAM", "déjà un achat : on garde le dernier actif acheté (inchangé)", f);
f = ctx.pr({ actifs, detenu: [], journal: [] }, { type: "Vente", env: "PEA", actif: "" });
ok(!f.actif, "vente sur un compte vide : rien de proposé", f);
f = ctx.pr({ actifs, detenu: [], journal: [] }, { type: "Achat", env: "PEA", actif: "PUST" });
ok(f.actif === "PUST", "un actif déjà choisi n'est jamais remplacé", f);
process.exit(ko.length ? 1 : 0);
