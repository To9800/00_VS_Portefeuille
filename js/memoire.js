/* ============================================================
   🧠 v23.8 (Théo, 11/12/2026) · LA MÊME MÉMOIRE SUR TOUS TES APPAREILS
   « Quand je change d'appareil, je me retape toutes les annonces et cérémonies, et je dois refaire mes réglages. »
   Ce que l'appli retient sur l'appareil (cérémonies, annonces, tutos vus ; thème, couleur…) est aussi gardé au serveur,
   rattaché au CODE du joueur (serveur V188, Memoire.js, action « memoire » et partie « memoire » de la grande question).
   Deux règles validées par Théo :
     · « vu une fois = vu partout » (clés « vu ») : jamais rien ne redevient « à voir » ; un mois/une saison retenu → le plus grand ;
     · « le dernier réglage changé gagne » (clés « réglage ») : l'heure de la modification départage.
   Reste sur l'appareil (jamais envoyé) : code et adresse, cache, mode admin, simulation, mémoire hors connexion, plein écran,
   files d'envoi des jeux… et TOUT ce qui touche aux montants : de Moi, seuls quelques réglages d'affichage partent (pas la projection).
   Rien de ce qui part ne contient un montant. En simulation (date simulée, vue joueur) : rien n'est lu ni envoyé.
   Test : outils-tests/tmemoire.js (deux appareils, un faux serveur qui applique les mêmes règles).
   ============================================================ */
const MEM_CLE = "versus.memSync";   // sur l'appareil : { b: {clé: valeur au serveur}, t: {clé: son heure}, i: déjà synchronisé une fois }
const MEM_VU = /^versus\.(?:[A-Za-z0-9]*(?:Vu|Vue|Vus|Vues|Teaser|Bandeau|Masque|Bravo)(?:\.[\w.-]*)?|annonce\.[\w.-]+|annonceVue\.[\w.-]+|awAnnonce\.[\w.-]+|nouveaute\.[\w.-]+|bilanJeux\.[\w.-]+|piegeMois\.[\w.-]+|tresorVainqueur\.[\w.-]+|mjFin\.[\w.-]+|mjRev\.[\w.-]+|guideReleve\.[\w.-]+|releveOk\.[\w.-]+|aideVue\.[\w.-]+|astuce[\w.-]*|revele|chauffe1|chauffeFete|saison1|tuto1|deJanvier|bullePortrait|nvBulle|aideVisite|tresorAide|faRoiAnn|fafCer|annonceReprise30|confettis|moi\.recapVu)$/;
const MEM_PREF = /^versus\.(?:theme|accent|anim|vibre|aides|aidesJeu|moi\.pref)$/;
const MEM_JAMAIS = /^versus\.(?:api|cle|cache|etat|vue|nom|memSync|mouchard|mesure|diag|adminOn|adm[A-Z]\w*|apercu\w*|\w*Apercu|dateSim|vueJoueur|vraiJoueur|verrous\w*|demNon|q3dAffichette|pleinSens|ordi\.[\w.]*|moi\.(?!pref$|recapVu$)[\w.]*)$/;
/* les réglages de Moi qui voyagent (affichage seulement) : JAMAIS « proj » (objectif et versements en euros), ni les noms d'actifs épinglés */
const MEM_MOI_CHAMPS = ["aides", "artDec", "mode", "moisMode", "patri", "patriDet", "per", "serie", "tri", "triInv", "triCache", "vueL", "heroFin", "pointLx", "pointPea", "rep", "idxCourbe", "ambOff", "millionReduit", "vest", "euroH"];
const MEM_MAX_VAL = 2000, MEM_MAX_CLES = 400;
function memType(k) { return MEM_JAMAIS.test(k) ? "" : MEM_PREF.test(k) ? "p" : MEM_VU.test(k) ? "v" : ""; }
/** la valeur telle qu'elle voyage (Moi : seulement les champs d'affichage) ; null = rien */
function memVal(k, brut) {
  if (brut === null || brut === undefined) return null;
  if (k === "versus.moi.pref") { try { const o = JSON.parse(brut) || {}, f = {}; MEM_MOI_CHAMPS.forEach(c => { if (o[c] !== undefined) f[c] = o[c]; }); return Object.keys(f).length ? JSON.stringify(f) : null; } catch (e) { return null; } }
  const s = String(brut); return s.length > MEM_MAX_VAL ? null : s;
}
/** ce que cet appareil a (les clés qui voyagent seulement) */
function memLocal() {
  const o = {}; let n = 0;
  try { for (let i = 0; i < localStorage.length && n < MEM_MAX_CLES; i++) { const k = localStorage.key(i); if (!k || !memType(k)) continue; const v = memVal(k, localStorage.getItem(k)); if (v !== null) { o[k] = v; n++; } } } catch (e) { /* stockage bloqué */ }
  return o;
}
/** « vu une fois = vu partout » : de deux valeurs « vu », la plus avancée (nombre : le plus grand ; liste : les deux ; objet : les deux) */
function memVuMax(a, b) {
  if (a === null || a === undefined) return b; if (b === null || b === undefined || a === b) return a;
  const na = Number(a), nb = Number(b);
  if (a !== "" && b !== "" && isFinite(na) && isFinite(nb)) return na >= nb ? a : b;
  try { const x = JSON.parse(a), y = JSON.parse(b);
    if (Array.isArray(x) && Array.isArray(y)) { const u = x.slice(); y.forEach(e => { if (!u.some(z => JSON.stringify(z) === JSON.stringify(e))) u.push(e); }); return JSON.stringify(u.slice(-300)); }
    if (x && y && typeof x === "object" && typeof y === "object" && !Array.isArray(x) && !Array.isArray(y)) return JSON.stringify(Object.assign({}, x, y));
  } catch (e) { /* deux textes */ }
  return null;   // deux textes différents : la plus récente départage (appelant)
}
/** fusion d'une entrée [valeur, heure, type] : même règle que le serveur (Memoire.js, vsMemFusion_) */
function memFusion(a, b) {
  if (!a) return b; if (!b) return a;
  const typ = b[2] || a[2], t = Math.max(+a[1] || 0, +b[1] || 0);
  if (typ === "v") { const m = memVuMax(a[0], b[0]); return [m !== null ? m : ((+b[1] || 0) >= (+a[1] || 0) ? b[0] : a[0]), t, "v"]; }
  return (+b[1] || 0) >= (+a[1] || 0) ? [b[0], +b[1] || 0, "p"] : a;
}
function memEtat() { try { const o = JSON.parse(stock.get(MEM_CLE) || "{}"); return { b: o.b || {}, t: o.t || {}, i: !!o.i }; } catch (e) { return { b: {}, t: {}, i: false }; } }
function memGarder(s) { try { localStorage.setItem(MEM_CLE, JSON.stringify(s)); } catch (e) { /* plein : on réessaiera */ } }
function memActif() { try { return !simulation() && !!stock.get(CLES.cle) && !!apiUrl(); } catch (e) { return false; } }
/** écrit sur l'appareil ce que le serveur sait de plus (appelé AVANT tout affichage, dès la réponse de la grande question) ; renvoie les clés changées */
function memAppliquer(srv) {
  if (!srv || typeof srv !== "object" || !memActif()) return [];
  const s = memEtat(), loc = memLocal(), change = [];
  Object.keys(srv).forEach(k => {
    const e = srv[k]; if (!Array.isArray(e) || !memType(k)) return;
    const typ = memType(k), l = loc[k];
    // ce que l'appareil a de son côté : déjà au serveur (son heure), une modif pas encore envoyée (maintenant),
    // ou un réglage d'AVANT la mémoire partagée (heure 0 : il ne l'emporte jamais sur le serveur)
    const ici = l === undefined ? null : [l, l === s.b[k] ? (s.t[k] || 0) : (s.i ? Date.now() : 0), typ];
    const f = ici ? memFusion(ici, [e[0], +e[1] || 0, typ]) : [e[0], +e[1] || 0, typ];
    if (f[0] !== l && f[0] !== null && f[0] !== undefined) {
      try {
        if (k === "versus.moi.pref") { const cur = JSON.parse(localStorage.getItem(k) || "{}") || {}, neu = Object.assign(cur, JSON.parse(f[0])); localStorage.setItem(k, JSON.stringify(neu)); try { if (window.Moi && window.Moi.prefDepuis) window.Moi.prefDepuis(JSON.parse(f[0])); } catch (er) { /* Moi pas chargé */ } }
        else localStorage.setItem(k, f[0]);
        change.push(k);
      } catch (er) { /* stockage plein */ }
    }
    s.b[k] = e[0]; s.t[k] = +e[1] || 0;   // ce que le serveur a ; si l'appareil a plus (vu fusionné), il partira au prochain échange
  });
  memGarder(s);
  if (change.length) memRafraichir(change);
  return change;
}
/** un réglage arrivé d'un autre appareil : on l'applique tout de suite (thème, couleur) ; le reste se lit à son prochain usage */
function memRafraichir(l) {
  try { if (l.includes(CLES.theme) && typeof appliquerTheme === "function") appliquerTheme(stock.get(CLES.theme) || "auto"); } catch (e) { /* plus tard */ }
  try { if (l.includes("versus.accent") && typeof appliquerAccent === "function") appliquerAccent(stock.get("versus.accent") || "violet"); } catch (e) { /* plus tard */ }
}
/** ce qui a changé sur l'appareil depuis le dernier échange (une modif = l'heure de maintenant) */
function memChangements() {
  const s = memEtat(), loc = memLocal(), ch = {}, now = Date.now();
  Object.keys(loc).forEach(k => { if (loc[k] !== s.b[k]) ch[k] = [loc[k], s.i ? now : 0, memType(k)]; });
  return ch;
}
let MEM_DEJA = false, MEM_EN_COURS = false, MEM_MIN = null, MEM_ECHECS = 0;
/** envoie les changements (et reçoit la mémoire fusionnée du serveur) ; sans changement et déjà synchronisé : rien */
async function memEchanger(forcer) {
  if (MEM_EN_COURS || !memActif() || MEM_ECHECS >= 3) return;
  const ch = memChangements(); if (!Object.keys(ch).length && MEM_DEJA && !forcer) return;
  MEM_EN_COURS = true;
  try {
    const j = await envoyerApi(apiUrl(), { action: "memoire", cle: stock.get(CLES.cle), changements: ch }, 20000);
    if (j && j.ok && j.memoire) {
      memAppliquer(j.memoire);
      const s = memEtat(); s.i = true; memGarder(s); MEM_DEJA = true; MEM_ECHECS = 0;
    } else if (j && j.ok === false && j.erreur === "format") MEM_ECHECS = 3;   // ancien serveur : on n'insiste pas pendant cette visite
    else MEM_ECHECS++;
  } catch (e) { MEM_ECHECS++; }   // réseau : on réessaiera au prochain tour
  finally { MEM_EN_COURS = false; }
}
/** la mémoire reçue avec la grande question d'ouverture (1-base.js, questionDemarrage) : appliquée avant le premier affichage */
function memDepuisDemarrage(part) {
  if (!part || part.ok !== true || !part.memoire) return false;
  memAppliquer(part.memoire); MEM_DEJA = true; setTimeout(() => memEchanger(true), 4000);   // puis on envoie ce que CET appareil a de plus
  return true;
}
/** toutes les 20 s, et quand l'appli passe en arrière-plan : ce qui a changé part au serveur */
function memDemarrer() {
  if (MEM_MIN) return;
  MEM_MIN = setInterval(() => memEchanger(), 20000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") memEchanger(); });
  setTimeout(() => { if (!MEM_DEJA) memEchanger(true); }, 6000);   // pas de grande question (ancien serveur, repli) : on demande la mémoire seule
}
memDemarrer();
