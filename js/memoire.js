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
const MEM_PREF = /^versus\.(?:theme|accent|aides|aidesJeu|moi\.pref|joyPortrait|joyPaysage|essaiFinale)$/;   // (relecture) animations et vibrations restent propres à chaque appareil (puissance, téléphone)
// 🧪 16/12/2026 · essaiFinale : les 10 derniers essais de la finale du Fléau par l'admin (date, durée, dégâts, ceux des 3 robots, avis « trop facile / trop dur ») ; ni point, ni montant (js/41-fleau-essai.js)
// 🕹️ 15/12/2026 · joyPortrait / joyPaysage : place du joystick et des flèches de la 3D (piste.js), une par sens de l'écran ; jamais un montant
const MEM_JAMAIS = /^versus\.(?:api|cle|cache|etat|vue|nom|memSync|mouchard|mesure|diag|adminOn|adm[A-Z]\w*|apercu\w*|\w*Apercu|dateSim|vueJoueur|vraiJoueur|verrous\w*|demNon|q3dAffichette|pleinSens|ordi\..*|moi\.(?!pref$|recapVu$).*)$/;   // 17/12/2026 (check-up) : .* et non [\w.]* : « versus.moi.paliers.Théo » (prénom accentué ou avec une espace) est bien reconnu
/* les réglages de Moi qui voyagent (affichage seulement) : JAMAIS « proj » (objectif et versements en euros), ni les noms d'actifs épinglés */
const MEM_MOI_CHAMPS = ["aides", "artDec", "mode", "moisMode", "patri", "patriDet", "per", "serie", "tri", "triInv", "triCache", "vueL", "heroFin", "pointLx", "pointPea", "rep", "idxCourbe", "ambOff", "millionReduit", "vest", "euroH"];
/* 31/12/2026 · la course de décembre notée « regardée » à tort (essais de l'admin, course partie toute seule) : la marque est effacée UNE fois sur chaque appareil,
   et celle du serveur d'avant 21 h ce soir-là est ignorée ; dès que la course est vraiment regardée, la nouvelle marque voyage normalement */
const MEM_GPVU26 = "versus.gpVu.2026", MEM_GPVU26_DES = Date.UTC(2026, 11, 31, 20, 0);
(function () { try { if (localStorage.getItem("versus.apercuVu26")) return; localStorage.setItem("versus.apercuVu26", "1");   // « apercu… » : ne voyage jamais
  if (+(localStorage.getItem(MEM_GPVU26) || 0) < 202612) return;
  localStorage.removeItem(MEM_GPVU26); const s = JSON.parse(localStorage.getItem("versus.memSync") || "null"); if (s && s.b) { delete s.b[MEM_GPVU26]; if (s.t) delete s.t[MEM_GPVU26]; localStorage.setItem("versus.memSync", JSON.stringify(s)); } } catch (e) { /* stockage bloqué */ } })();
const MEM_MAX_VAL = 2000, MEM_MAX_CLES = 400;
function memType(k) { return MEM_JAMAIS.test(k) ? "" : MEM_PREF.test(k) ? "p" : MEM_VU.test(k) && memDansFenetre(k) ? "v" : ""; }
/** (relecture, horizon 2050) le mois écrit dans le nom d'une clé (aaaamm, ou une année seule) : [premier mois, dernier mois] ; null = clé sans date */
function memMoisCle(k) {
  const m = /(?:^|[^\d])(20\d\d)(0[1-9]|1[0-2])(?!\d)/.exec(k); if (m) { const v = +m[1] * 100 + +m[2]; return [v, v]; }
  const a = /\.(20\d\d)(?=\.|$)/.exec(k); return a ? [+a[1] * 100 + 1, +a[1] * 100 + 12] : null;
}
/** ne voyagent que les « vu » sans date, ou des 3 derniers mois ; jamais un mois à venir (reste d'une simulation de l'admin) */
function memDansFenetre(k) {
  const m = memMoisCle(k); if (!m) return true;
  const d = new Date(), cur = d.getFullYear() * 100 + d.getMonth() + 1, x = d.getFullYear() * 12 + d.getMonth() - 3, min = Math.floor(x / 12) * 100 + x % 12 + 1;
  const nx = cur % 100 === 12 ? cur + 89 : cur + 1;   // l'annonce du mois suivant se lit dès le 20 : elle voyage tout de suite
  return m[0] <= (/^versus\.annonce(?:Vue)?\./.test(k) ? nx : cur) && m[1] >= min;
}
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
  if (a === null || a === undefined || a === "") return b; if (b === null || b === undefined || b === "" || a === b) return a;   // un vide n'efface jamais un « vu »
  const na = Number(a), nb = Number(b);
  if (a !== "" && b !== "" && isFinite(na) && isFinite(nb)) return na >= nb ? a : b;
  try { const x = JSON.parse(a), y = JSON.parse(b);
    if (Array.isArray(x) && Array.isArray(y)) { const u = x.slice(); y.forEach(e => { if (!u.some(z => JSON.stringify(z) === JSON.stringify(e))) u.push(e); }); return JSON.stringify(u.slice(-300)); }
    if (x && y && typeof x === "object" && typeof y === "object" && !Array.isArray(x) && !Array.isArray(y)) {   // objet : les deux (une liste par clé : les deux listes, ex. nvBulle)
      const o = Object.assign({}, x, y); Object.keys(x).forEach(c => { if (Array.isArray(x[c]) && Array.isArray(y[c])) o[c] = JSON.parse(memVuMax(JSON.stringify(x[c]), JSON.stringify(y[c]))); }); return JSON.stringify(o); }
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
/** 🧪 (relecture, 16/12/2026) « Mes essais » de la finale (versus.essaiFinale) : deux listes réunies par identifiant (date et heure + dégâts),
    au lieu de la plus récente qui écrase l'autre (deux appareils qui notent chacun un essai les gardent tous les deux) ; un avis donné gagne
    sur « pas d'avis », deux avis différents : celui du côté « b » si bGagne ; les 10 derniers, dans l'ordre des dates. null = pas deux listes */
function memFusionEssais(a, b, bGagne) {
  let x, y; try { x = JSON.parse(a); y = JSON.parse(b); } catch (e) { return null; }
  if (!Array.isArray(x) || !Array.isArray(y)) return null;
  const id = e => String(e.j || "") + "|" + (+e.dg || 0), m = new Map();
  const mettre = (e, prio) => { if (!e || typeof e !== "object") return; const k = id(e), v = m.get(k);
    if (!v) { m.set(k, e); return; } if (!v.avis && e.avis) m.set(k, e); else if (v.avis && e.avis && v.avis !== e.avis && prio) m.set(k, e); };
  x.forEach(e => mettre(e, !bGagne)); y.forEach(e => mettre(e, bGagne));
  return JSON.stringify([...m.values()].sort((u, v) => String(u.j || "").localeCompare(String(v.j || ""))).slice(-10));
}
/** (relecture) l'état est rattaché au code : si le code de l'appareil change (autre joueur), on repart de zéro SANS envoyer ce que l'appareil
    avait déjà (ses « vu » et réglages restent les siens, ils ne partent pas chez le nouveau joueur) ; seuls les changements faits ensuite partent */
function memEmpreinte() { const c = String(stock.get(CLES.cle) || ""); let h = 7; for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) % 1000000007; return String(h); }
function memEtat() {
  let o = {}; try { o = JSON.parse(stock.get(MEM_CLE) || "{}") || {}; } catch (e) { o = {}; }
  const c = memEmpreinte();
  if (o.c !== undefined && o.c !== c) {   // autre code sur cet appareil (relecture) : les « vu » de l'ancien joueur quittent l'appareil (il les retrouve au serveur
    // en remettant son code) pour ne jamais partir chez le nouveau ; ses réglages restent ici sans partir ; puis la mémoire du nouveau joueur arrive
    const loc = memLocal(), b = {};
    Object.keys(loc).forEach(k => { if (memType(k) === "v") { try { localStorage.removeItem(k); } catch (e) { /* bloqué */ } } else b[k] = loc[k]; });
    const s = { b, t: {}, i: false, c }; memGarder(s); return s;
  }
  return { b: o.b || {}, t: o.t || {}, i: !!o.i, c };
}
function memGarder(s) { try { localStorage.setItem(MEM_CLE, JSON.stringify(s)); } catch (e) { /* plein : on réessaiera */ } }
function memActif() { try { return !simulation() && !!stock.get(CLES.cle) && !!apiUrl(); } catch (e) { return false; } }
/** écrit sur l'appareil ce que le serveur sait de plus (appelé AVANT tout affichage, dès la réponse de la grande question) ; renvoie les clés changées */
function memAppliquer(srv) {
  if (!srv || typeof srv !== "object" || !memActif()) return [];
  const s = memEtat(), loc = memLocal(), change = [];
  Object.keys(srv).forEach(k => {
    const e = srv[k]; if (!Array.isArray(e) || !memType(k)) return;
    if (k === MEM_GPVU26 && +e[0] >= 202612 && (+e[1] || 0) < MEM_GPVU26_DES) return;
    const typ = memType(k), l = loc[k];
    if (l === undefined && k !== "versus.moi.pref") { let brut = null; try { brut = localStorage.getItem(k); } catch (er) { brut = null; } if (brut !== null) return; }   // (relecture) trop longue pour voyager : on garde celle de l'appareil, jamais écrasée
    // ce que l'appareil a de son côté : déjà au serveur (son heure), une modif pas encore envoyée (maintenant),
    // ou un réglage d'AVANT la mémoire partagée (heure 0 : il ne l'emporte jamais sur le serveur)
    const ici = l === undefined ? null : [l, l === s.b[k] ? (s.t[k] || 0) : (s.i ? Date.now() : 0), typ];
    // (relecture) première synchronisation de CET appareil : un réglage déjà choisi ici n'est jamais écrasé (le serveur ne remplit que le vide) ;
    // on le note « comme au serveur » pour qu'il ne parte pas imposer son choix aux autres appareils ; ensuite, le dernier changé gagne
    if (k === "versus.essaiFinale" && l !== undefined) {   // 🧪 les essais des deux côtés restent (fusion par identifiant, jamais un écrasement)
      const u = memFusionEssais(l, e[0], (+e[1] || 0) >= (l === s.b[k] ? (s.t[k] || 0) : Date.now()));
      if (u !== null) { if (u !== l) { try { localStorage.setItem(k, u); change.push(k); } catch (er) { /* plein */ } } s.b[k] = e[0]; s.t[k] = +e[1] || 0; return; }
    }
    if (typ === "p" && !s.i && l !== undefined && l !== e[0]) { s.b[k] = l; s.t[k] = Math.max(Date.now(), +e[1] || 0); return; }
    let f = ici ? memFusion(ici, [e[0], +e[1] || 0, typ]) : [e[0], +e[1] || 0, typ];
    if (typ === "v" && l !== undefined && memVuMax(e[0], l) === e[0]) f = [e[0], +e[1] || 0, "v"];   // (relecture) le serveur a déjà tout : on prend son texte (même ordre), sinon deux appareils se renverraient la même liste sans fin
    if (typ === "p" && l !== undefined && l === s.b[k] && f[0] === l) return;   // réglage gardé ici, plus récent que celui du serveur : rien à renvoyer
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
  try { if (l.some(k => /^versus\.joyP/.test(k))) window.dispatchEvent(new Event("versus-joy")); } catch (e) { /* plus tard */ }   // 🕹️ la 3D ouverte reprend la nouvelle place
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
      const s = memEtat(); s.i = true;
      Object.keys(ch).forEach(k => { if (!(k in j.memoire)) { s.b[k] = ch[k][0]; s.t[k] = ch[k][1]; } });   // (relecture) refusée ou déjà partie du serveur (place) : on ne la renvoie pas en boucle
      memGarder(s); MEM_DEJA = true; MEM_ECHECS = 0;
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
  window.addEventListener("online", () => { MEM_ECHECS = 0; memEchanger(); });   // (relecture) retour du réseau : on reprend
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") memEchanger(); });
  setTimeout(() => { if (!MEM_DEJA) memEchanger(true); }, 6000);   // pas de grande question (ancien serveur, repli) : on demande la mémoire seule
}
memDemarrer();
