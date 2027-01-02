/* ---------- 🎮 Les mini-jeux d'univers (saison 2027) : moteur générique de l'appli ----------
   Un grand jeu par mois, un geste par jour, AUCUN point au championnat, jamais un montant.
   SECRET : ce dépôt est public. Ici, aucun texte de règle : titres, règles, options du jour, messages et résultats
   viennent du serveur (action « mj »), qui ne les envoie qu'à partir du 1er du mois concerné (ou en aperçu à l'admin).
   L'appli ne garde que : le moteur (chargement, carte du jour, pastille, révélation, cérémonie ; l'onglet Trophées › Mondes lit etatMiniJeu),
   des « peintres » d'écran par type de jeu (MJ_PEINTRES) et des décors dessinés par univers (MJ_DECORS), sans mots.
   Le ticket d'or d'octobre (js/4-grandprix.js) reste à part ; depuis le 08/12/2026, octobre a aussi son grand jeu (🍬 la chaîne de la chocolaterie) :
   etatMiniJeu("singapour") lit le grand jeu quand le serveur en a un (sinon le ticket d'or seul), et le trophée du monde va à tous si l'un des deux objectifs communs est réussi. */
let MJ = null, MJ_T = 0, MJ_N = 0, MJ_EN_COURS = null, MJ_GESTE_T = 0, MJ_CARTE = null;   // MJ_GESTE_T : heure du dernier geste réussi ; MJ_CARTE : la carte posée (même détachée par un redessin)
const MJ_DEBUT = new Date(2027, 0, 1);
const MJ_MOIS_NOMS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** objets d'écurie gagnés par un mini-jeu : « emplacement.id » → mois (aaaamm) ; l'objet reste caché tant que son mois n'a pas commencé */
const MJ_OBJETS = { "plaque.epice": 202701, "plaque.voliere": 202702, "plaque.cheshire": 202703, "plaque.precieux": 202704, "plaque.eywa": 202705, "plaque.kyber": 202706, "plaque.toquedor": 202707, "plaque.joyce": 202708, "plaque.ithaque": 202709, "plaque.chocolat": 202710, "plaque.bataillon": 202711 };
// décembre 2027 : PAS de grand jeu (Théo, 05/12/2026 : la guerre des Failles à la place) ; « plaque.multivers » (émail dessiné, js/plaques-email.js) n'est donc jamais branchée.
/** les mois de 2027 SANS grand jeu (Théo, 05/12/2026) : ce qu'il y a à la place ; le serveur n'en a pas non plus (MiniJeux.js, VS_MJ_DECEMBRE = 'aucun') */
const MJ_SANS_GRAND = { 202712: "la guerre des Failles" };

/* vitesse (26/11) : la demande part dès l'ouverture de l'appli (copie du classement à l'écran), en même temps que le classement, sans attendre sa réponse */
function mjOuvert() { return Date.now() + (typeof AVENT_DECAL === "number" ? AVENT_DECAL : 0) >= MJ_DEBUT.getTime() && typeof SOURCE !== "undefined" && (SOURCE === "api" || SOURCE === "cache") && typeof D !== "undefined" && !!D && !simulation(); }
function mjMoisNum() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
/* vitesse (26/11) : le dernier état reçu AUJOURD'HUI est gardé sur ce téléphone (le sien seulement, jamais en simulation) et s'affiche tout de suite ;
   la réponse du serveur arrive par-dessus. Un état d'un autre jour ou d'un autre pilote n'est jamais montré. */
const MJ_MEMOIRE = "versus.mjEtat";
function mjAujJ() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function lireMemoireMJ() {
  try { const c = JSON.parse(stock.get(MJ_MEMOIRE) || "null"), moi = moiVrai();
    return c && c.rep && c.rep.ouvert && moi && c.nom === moi && c.rep.aujourdhui === mjAujJ() ? c.rep : null; } catch (e) { return null; }
}
function garderMemoireMJ() { try { if (MJ && !simulation() && moiVrai()) stock.set(MJ_MEMOIRE, JSON.stringify({ nom: moiVrai(), rep: MJ })); } catch (e) { /* stockage plein ou indisponible */ } }
async function chargerMJ(force) {
  if (!mjOuvert()) return;
  if (!MJ) { const m = lireMemoireMJ(); if (m) appliquerMJ(m, false); }
  if (MJ_EN_COURS) return MJ_EN_COURS;   // une seule demande à la fois
  if (!force && Date.now() - MJ_T < 60000) return;
  MJ_T = Date.now();
  MJ_EN_COURS = (async () => {
    const parti = Date.now(), rep = await depuisDemarrage("mj", () => posterAdmin({ action: "mj", op: "etat" }));   // v21.70 : la partie de la grande question d'ouverture, sinon l'appel seul
    chargerMJ.essai = true;   // 📬 file du 1er : la réponse est arrivée (même vide), inutile de l'attendre
    if (!rep || !rep.ok) { MJ_T = Date.now() - 50000; return; }   // pas de réponse : on réessaie dans 10 s au plus tôt
    if (!rep.ouvert) return;
    if (parti <= MJ_GESTE_T) return;   // relecture jeu-code-donnees : réponse partie AVANT le dernier geste réussi, elle ne sait pas qu'il a eu lieu
    appliquerMJ(rep, true);
  })();
  try { await MJ_EN_COURS; } finally { MJ_EN_COURS = null; }
}
/** pose un état (frais = venu du serveur) ; ne redessine que ce qui a changé, et jamais une carte en train d'être jouée */
function mjOccupee(el) { return !!(el && (el.dataset.envoi === "1" || el.querySelector('[aria-pressed="true"]'))); }   // un geste part, ou un formulaire est à moitié rempli
function appliquerMJ(rep, frais) {
  const ancien = MJ, a = ancien && ancien.courant, n = rep.courant, el = document.querySelector(".mj-carte:not(.mj-ap)");
  // jamais de retour en arrière le même jour : un geste déjà fait ne redevient pas « à jouer » (réponse en retard, mémoire d'un autre onglet…)
  if (a && n && a.mois === n.mois && a.etat && n.etat && a.etat.jour === n.etat.jour && a.etat.fait && !n.etat.fait) rep.courant = a;
  const change = !ancien || JSON.stringify(ancien) !== JSON.stringify(rep);
  const occupe = mjOccupee(el);
  const nn = rep.courant, memeJour = !!(a && nn && a.mois === nn.mois && a.etat && nn.etat && a.etat.jour === nn.etat.jour && !!a.etat.fait === !!nn.etat.fait);   // déjà joué ailleurs, ou un autre jour : on redessine toujours
  const garde = memeJour && (occupe || JSON.stringify(a) === JSON.stringify(nn));
  if (garde) rep.courant = a;   // la carte à l'écran garde son état (et ses boutons branchés)
  MJ = rep;
  if (frais) garderMemoireMJ();
  if (frais && rep.quiCompte && typeof rep.quiCompte === "object" && !simulation()) try { stock.set(MJ_QC_VU, JSON.stringify({ E: rep.quiCompte, H: Array.isArray(rep.quiCompteHist) ? rep.quiCompteHist : [] })); } catch (e) { /* stockage plein */ }   // 🎚️ le dernier « qui compte » connu
  if (change) {
    mjChange();
    if (!(garde && el)) poserMJDOM();
    majPastilleMJ();
    if (vueActive() === "trophees" && ongletPodium() === "defis" && typeof rendreTrophees === "function") rendreTrophees();
    try { if (verPourTous() && typeof chargerVerDuMois === "function") chargerVerDuMois(); if (window.poserEntreeVer) poserEntreeVer(); } catch (e) { /* v21.42 : le ver de janvier se charge pour tous */ }
  }
  if (frais) majProchainMJ();   // 🎯 la phrase « prochain palier » d'un écran de fin ouvert suit la carte du serveur
  if (frais) setTimeout(annoncesMJ, 1200);
}

/* ---------- la pastille : le geste du jour n'est pas fait ---------- */
function mjAFaire() { return !!(MJ && MJ.courant && MJ.courant.etat && !MJ.courant.etat.fait); }
function majPastilleMJ() {
  const a = mjAFaire();
  document.querySelectorAll(".onglet[data-vue='trophees'], .pod-tabs [data-pod='gp']").forEach(b => {
    let p = b.querySelector(".mj-pas");
    if (b.dataset.pod === "gp" && typeof jxActif === "function" && jxActif()) { if (p) p.remove(); return; }   // v24.77 (Théo, 01/01/2027) : le grand jeu est dans 🎮 Jeux (qui a son point) ; plus de point rouge sur « Course », où il n'y a rien à faire
    if (a && !p) { p = document.createElement("span"); p.className = b.classList.contains("onglet") ? "pastille-nav mj-pas" : "pastille mj-pas"; p.setAttribute("aria-label", "Grand jeu du jour à jouer"); b.style.position = b.style.position || "relative"; b.appendChild(p); }
    if (!a && p) p.remove();
  });
  // page Course : « 🎮 Mini-jeu du jour à jouer ↓ » en haut, sous le titre (relecture jeu-joueur, 25/11), qui descend jusqu'à la carte
  const carte = document.querySelector(".mj-carte:not(.mj-ap)"), pi = document.querySelector("#gp-piste");
  let b = document.querySelector(".mj-aller");
  if (!(a && carte && pi)) { if (b) { const z = b.parentNode; b.remove(); if (z && z.classList.contains("mj-aller-z") && !z.children.length) z.remove(); } return; }
  if (b) return;
  b = document.createElement("button"); b.type = "button"; b.className = "mj-aller"; b.textContent = "🎮 Grand jeu du jour à jouer ↓";
  b.addEventListener("click", () => allerCarteMJ());
  const ancre = document.querySelector(".gp-ancre") || pi, av = ancre.previousElementSibling;
  if (av && av.classList.contains("gp-atouts")) av.appendChild(b);
  else { const z = document.createElement("div"); z.className = "gp-atouts mj-aller-z"; z.appendChild(b); ancre.parentNode.insertBefore(z, ancre); }
}
/** ouvre la page Course et descend jusqu'à la carte du mini-jeu (pastille, révélation « C'est parti ! », fiche d'un monde en cours) */
function allerCarteMJ() {
  try { if (typeof jxActif === "function" && jxActif() && MJ && MJ.courant && mjMoisNum() === MJ.courant.mois) {   // v22.09 : avec 🎮 Jeux ouvert, la carte du mini-jeu est dans 🎮 Jeux › Jouer
    jxChoisir("jeux"); jxChoisirOnglet("jouer"); garder(); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees");
    setTimeout(() => { if (typeof cjAller === "function" && cjAller("grand")) return; const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) c.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); }, 500); return; } } catch (e) { /* comme avant */ }
  const vise = () => { const c = document.querySelector(".mj-carte:not(.mj-ap), .gp-tablette:not(.tk-ap)"); if (c) c.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); };
  if (document.querySelector(".mj-carte:not(.mj-ap)") && vueActive() === "trophees" && ongletPodium() === "gp" && GP_ETAPE === null) return vise();
  ETAT.podium = "gp"; GP_ETAPE = null; GP_CHAUFFE = false; garder(); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees");
  setTimeout(vise, 500);
}

/* ---------- la carte « mini-jeu du mois » (page Course, sous la piste du circuit du mois) ---------- */
function poserMJDOM() {
  const pi = document.querySelector("#gp-piste"), C = MJ && MJ.courant, vieux = MJ_CARTE;
  // relecture jeu-code-donnees : la page Course se redessine (classement arrivé…) pendant qu'on coche ou qu'un geste part : la même carte est
  // simplement replacée, jamais refaite (sinon la saisie à moitié faite serait perdue)
  const garder = !!(vieux && C && mjOccupee(vieux) && vieux.__mj && vieux.__mj.C === C && vieux.__mj.mois === C.mois && vieux.__mj.jour === (C.etat || {}).jour && vieux.__mj.fait === !!(C.etat || {}).fait);
  document.querySelectorAll(".mj-carte:not(.mj-ap)").forEach(e => { if (!(garder && e === vieux)) e.remove(); });
  if (!pi || !C || pi.dataset.circuit !== C.univers || mjMoisNum() !== C.mois) { if (garder) vieux.remove(); return; }
  const P = MJ_PEINTRES[C.type]; if (!P) return;
  // sous la barre d'outils de la piste (Carte / Visite / Hélico / son / ⋯ / Plein écran), jamais entre la piste et ses boutons (relecture jeu-joueur, 25/11)
  const ancre = document.querySelector(".gp-vues2") || document.querySelector(".gp-ancre") || pi;
  if (garder) { if (ancre.nextElementSibling !== vieux) ancre.after(vieux); return; }
  ancre.insertAdjacentHTML("afterend", P.carte(C, C.etat, {}));
  brancherCarteMJ(ancre.nextElementSibling, C, null);
}
/** branche les boutons d'une carte ; ap = aperçu admin (null pour le vrai jeu) */
function brancherCarteMJ(el, C, ap) {
  if (!el) return;
  if (!ap) { el.__mj = { C, mois: C.mois, jour: (C.etat || {}).jour, fait: !!(C.etat || {}).fait }; MJ_CARTE = el; }
  const P = MJ_PEINTRES[C.type]; if (P && P.brancher) P.brancher(el, C, ap);
  const r = el.querySelector("[data-mj-regle]"); if (r) r.addEventListener("click", () => revelationMJ(C, true));
}
/** envoie LE geste du jour (g = ce que le peintre a rassemblé) ; un seul envoi même en cas de double clic */
async function jouerMJ(el, C, g, ap, bouton) {
  const bs = el.querySelectorAll("[data-mj-opt], [data-mj-env], [data-mj-v], [data-mj-ap]"); if (el.dataset.envoi === "1") return;
  el.dataset.envoi = "1"; bs.forEach(b => { b.disabled = true; }); if (bouton) bouton.classList.add("choisi");
  if (window.SONS && SONS.actif && SONS.actif()) try { SONS.vibrer([15, 25, 15]); } catch (e) { /* sans vibreur */ }
  const rep = ap ? await ap.geste(g) : await posterAdmin({ action: "mj", op: "geste", mois: C.mois, geste: g });
  if (!rep || !rep.ok) {
    el.dataset.envoi = ""; bs.forEach(x => { x.disabled = !!x.dataset.off; }); if (bouton) bouton.classList.remove("choisi");
    const P = MJ_PEINTRES[C.type]; if (P && P.verifier) P.verifier(el);
    toast(rep && rep.message ? rep.message : "Le serveur ne répond pas : réessaie.");
    if (rep && rep.erreur === "deja" && !ap) chargerMJ(true);
    return rep;
  }
  if (!ap) MJ_GESTE_T = Date.now();
  C.etat = rep.etat; if (!ap) mjChange(); repeindreCarteMJ(el, C, ap, rep.message);
  if (window.SONS) try { SONS.klaxon("confettis"); } catch (e) { /* sans son */ }
  if (!ap) { majPastilleMJ(); poserCacheMJ(); garderMemoireMJ(); }
  return rep;
}
function repeindreCarteMJ(el, C, ap, message) {
  if (!el || !el.isConnected) return;
  const neuf = document.createElement("div"); neuf.innerHTML = MJ_PEINTRES[C.type].carte(C, C.etat, { message, ap: !!ap });
  const c = neuf.firstElementChild; if (ap) c.classList.add("mj-ap");
  el.replaceWith(c); brancherCarteMJ(c, C, ap);
}
/* ---------- ✋ (Théo, 02/12/2026) le nombre d'essais, à côté du score dans les classements des mini-jeux (ver, hibou, croquet, Avent) ---------- */
/** « 23 essais » / « 1 essai » ; rien pour 0 ou un nombre illisible (le serveur ne l'a pas envoyé) */
function texteEssais(n) { n = Math.floor(Number(n)); return n > 0 ? n + " essai" + (n > 1 ? "s" : "") : ""; }
/** le petit bout discret « · 23 essais » à poser après un score */
function htmlEssais(n) { const t = texteEssais(n); return t ? '<small class="ess"> · ' + esc(t) + "</small>" : ""; }
/* ✂️ Théo, 16/12/2026 : plus de ligne d'aide « ✋ essais = parties jouées… » sous les classements (la légende est dans 📖 Règles › Ce mois-ci) */
/* ---------- les peintres : un par type de jeu (aucun texte de règle ici, tout vient du serveur) ---------- */
/** la coque commune : titre, décor, mot de la nuit, ligne du jour, [le milieu du peintre], compteurs, objectif commun, [les actions], tableau, règle */
/** un nombre lisible (« 12 500 ») ; un texte reste tel quel */
const nbMJ = n => typeof n === "number" && isFinite(n) ? n.toLocaleString("fr-FR") : String(n);
/** v22.18 · l'image du grand jeu 2027 (img/awards/jeu-<mois>.webp, la même que les Awards) ; "" si le jeu n'en a pas encore */
function imgMJ(C) { return C && typeof awImgJeu === "function" ? awImgJeu(String(C.mois)) : ""; }
/** 08/12/2026 (Théo) puis règle B (15/12/2026, en 8 jours depuis le 15/12 à 8 h 30) et 🎚️ Qui compte (15/12/2026) · grands jeux 2027 : À L'IDENTIQUE de
 *  vsQcQui_ / vsMjParticipation_ (serveur, versus/MiniJeux.js).
 *  🎚️ les pilotes éteints par l'admin (MJ.quiCompte, envoyé par le serveur : à partir du mois où ils sont éteints) sortent du calcul ; en plus, UN SEUL
 *  pilote sous 10 % (le plus bas ; à égalité, le dernier dans l'ordre alphabétique) est retiré tout seul, seulement À PARTIR DU 11 (Théo, 01/01/2027 ; jusqu'au 10 inclus tous comptent) ; jamais moins de 3 comptés ;
 *  o.acquis = le pilote sans qui le groupe a déjà réussi (noté par le serveur) : jouer ne fait jamais perdre une victoire ;
 *  objectif = parPilote × pilotes comptés, et seuls leurs apports entrent dans le total ;
 *  la part comptée de chacun est plafonnée à parPilote × min(125 % ; jour / 8) (jamais réussi avant le 8 ; 125 % dès le 10 ; mois fini = jour 31) ;
 *  réussi = total compté ≥ objectif ET chacun de ceux qui comptent a apporté au moins 10 % de l'objectif ;
 *  trophée commun : à ceux qui se sont impliqués (v24.87 ; sansTrophee = les autres ; absents = pas joué du mois).
 *  apports { nom: nombre }, noms [prénoms du groupe], jour (facultatif : la date de l'appli, date simulée de l'admin comprise), eteints (facultatif : MJ.quiCompte) →
 *  { qui, dispense, objectif, total, manque: [{ nom, pct }], reussi, eteints, sans, sansTrophee, par, plafond, plafondMax, mini, jour, compte, brut } ; rien de neuf avant janvier 2027 */
const MJ_PART_PCT = 10, MJ_PLAFOND_PCT = 125, MJ_PLAFOND_JOURS = 8, MJ_QC_MIN = 3, MJ_QC_TOUS = 10;
/** le jour du plafond, en heure de Paris comme le serveur (vsMjAujJ_) : un téléphone à New York le 7 à 18 h 30 est déjà le 8 à Paris ; new Date() suit la date simulée de l'admin */
const MJ_PARIS = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }); } catch (e) { return null; } })();
function aujParisMJ() { const d = new Date(); try { const p = {}; MJ_PARIS.formatToParts(d).forEach(x => { p[x.type] = x.value; }); const j = +p.year * 10000 + +p.month * 100 + +p.day; if (j > 0) return j; } catch (e) { /* plus bas */ } return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function jourPlafondMJ(mois) { const j = aujParisMJ(), m = Math.floor(j / 100); return m === Number(mois) ? j % 100 : m > Number(mois) ? 31 : 0; }
/** 🤝 v24.87 (Théo, 01/01/2027 : « les mêmes règles pour tous les jeux », « on est une équipe », « il faut que la victoire se mérite ») = VS_MJ_VRAI_MOIS du serveur :
 *  chaque score compte en entier, sans part limitée, sans minimum par pilote ni date minimum ; l'objectif baisse un peu chaque jour ; la récompense à ceux qui se sont impliqués
 *  (la moitié de l'objectif par pilote, ou MJ_MERITE_ESSAIS essais). Ici, seul le Baron (js/12-ver.js) refait le calcul ; pour les autres mois, tout vient du serveur. */
const MJ_VRAI_MOIS = { 202701: { jour: 10, max: 275, pv: 200, baisse: 3, mini: 150 } };
const MJ_MERITE_ESSAIS = 10;
/** 👹 v24.85 (Théo, 01/01/2027 : « qu'il s'affaiblisse petit à petit ») = vsMjVraiPar_, vsMjVraiMoy_, vsMjVraiTexte_ du serveur, qui envoie aussi ces nombres (reglage, js/12-ver.js) */
function vraiParMJ(mois, jour) { const R = MJ_VRAI_MOIS[Number(mois)]; return R ? Math.max(R.mini, R.pv - R.baisse * Math.max(0, Math.min(31, Number(jour) || 0) - R.jour)) : 0; }
function vraiMoyMJ(par) { const s = Math.floor(100 - par / 5 + 1e-9); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
function vraiTexteMJ(P, mois) { const a = vraiMoyMJ(P.par), d = vraiMoyMJ(P.demain); if (P.jour < P.vrai) return "Jusqu'au " + P.vrai + ", il faut " + a + " de moyenne chacun pour le battre. Ensuite, il faiblit chaque jour."; return "Il faiblit chaque jour. Aujourd'hui, il faut " + a + " de moyenne chacun" + (P.demain < P.par && a !== d ? " ; demain, " + d : "") + "."; }
function plafondMJ(parPilote, jour) { return Math.floor(parPilote * Math.min(MJ_PLAFOND_PCT, 100 * Math.max(0, Number(jour) || 0) / MJ_PLAFOND_JOURS) / 100); }
/** 🎚️ qui compte (= vsQcQui_ du serveur) → { qui, eteints, dispense, sans } */
function quiCompteMJ(apports, noms, parPilote, eteints, tous) { const a = n => Math.max(0, Number(apports[n]) || 0), E = (Array.isArray(eteints) ? eteints : []).filter((n, i, l) => noms.indexOf(n) >= 0 && l.indexOf(n) === i); const et = E.slice(0, Math.max(0, noms.length - MJ_QC_MIN)), reste = noms.filter(n => et.indexOf(n) < 0), obj0 = parPilote * reste.length; const sous = !tous && reste.length > MJ_QC_MIN ? reste.filter(n => a(n) * 100 < MJ_PART_PCT * obj0).sort((x, y) => a(x) - a(y) || (x < y ? 1 : x > y ? -1 : 0)) : []; const dispense = sous.length ? sous[0] : ""; return { qui: reste.filter(n => n !== dispense), eteints: et, dispense, sans: et.concat(dispense ? [dispense] : []) }; }
/** 🎚️ la liste du serveur : MJ.quiCompte = { nom: aaaammjj } et MJ.quiCompteHist = [[nom, de, a]] (extinctions finies) ; avant la réponse « mj », la dernière reçue
 *  sur ce téléphone (versus.qcVu : des noms et des dates, jamais un montant), pour que le Baron n'affiche pas un instant 490 au lieu de 392 */
const MJ_QC_VU = "versus.qcVu";
function qcSourceMJ() { if (typeof MJ !== "undefined" && MJ && MJ.quiCompte && typeof MJ.quiCompte === "object") return { E: MJ.quiCompte, H: Array.isArray(MJ.quiCompteHist) ? MJ.quiCompteHist : [] }; try { const c = typeof stock !== "undefined" ? JSON.parse(stock.get(MJ_QC_VU) || "null") : null; if (c && c.E && typeof c.E === "object") return { E: c.E, H: Array.isArray(c.H) ? c.H : [] }; } catch (e) { /* rien de gardé */ } return { E: {}, H: [] }; }
/** 🎚️ les éteints d'un mois : éteints au plus tard ce mois-là (et pas rallumés avant lui), dans l'ordre où ils l'ont été (= vsQcEteintsMois_) */
function eteintsMoisMJ(mois) { try { mois = Number(mois); if (mois < 202701) return []; const S = qcSourceMJ(), E = S.E, de = {}; Object.keys(E).forEach(n => { const d = Number(E[n]) || 0; if (d >= 20000101 && Math.floor(d / 100) <= mois) de[n] = d; }); S.H.forEach(x => { if (!Array.isArray(x)) return; const d = Number(x[1]) || 0, f = Number(x[2]) || 0; if (d >= 20000101 && f >= d && Math.floor(d / 100) <= mois && mois < Math.floor(f / 100) && !(de[x[0]] <= d)) de[x[0]] = d; }); return Object.keys(de).sort((a, b) => de[a] - de[b] || (a < b ? -1 : a > b ? 1 : 0)); } catch (e) { return []; } }
/** a-t-il joué au moins une partie ? une ligne à son nom suffit (même 0) ; zero = le Baron (tous les pilotes listés : 0 = pas couru) (= vsQcJoue_) */
function joueMJ(apports, noms, zero) { if (zero) return n => (Number(apports[n]) || 0) > 0; return n => Object.prototype.hasOwnProperty.call(apports, n) && apports[n] !== null && apports[n] !== undefined && apports[n] !== ""; }
function participationMJ(apports, noms, parPilote, mois, jour, eteints, o) { const a = n => Math.max(0, Number(apports[n]) || 0), nouveau = Number(mois) >= 202701; if (!nouveau) { const objectif = parPilote * noms.length, t = noms.reduce((s, n) => s + a(n), 0); return { qui: noms.slice(), dispense: "", objectif, total: t, manque: [], reussi: t >= objectif }; } const jr = jour === undefined || jour === null ? jourPlafondMJ(mois) : Number(jour) || 0, Q = quiCompteMJ(apports, noms, parPilote, eteints === undefined || eteints === null ? eteintsMoisMJ(mois) : eteints, jr <= MJ_QC_TOUS); let qui = Q.qui, objectif = parPilote * qui.length, acquis = false; const VR = MJ_VRAI_MOIS[Number(mois)], vrai = VR ? VR.jour : 0, demain = VR ? vraiParMJ(mois, jr + 1) : 0, ess = o && o.essais || {}, plafond = VR ? VR.max : plafondMJ(parPilote, jr), compte = {}, brut = {}; noms.forEach(n => { brut[n] = a(n); compte[n] = Math.min(a(n), plafond); }); let total = qui.reduce((s, n) => s + compte[n], 0); const joue = joueMJ(apports, noms, !!(o && o.zeroPasJoue)); const garde = jr > MJ_QC_TOUS && !Q.dispense && qui.length > MJ_QC_MIN && total < objectif && o && o.acquis || ""; if (garde && qui.indexOf(garde) >= 0) { const q2 = qui.filter(n => n !== garde), o2 = parPilote * q2.length, t2 = q2.reduce((s, n) => s + compte[n], 0); if (t2 >= o2 && (VR || q2.every(n => a(n) * 100 >= MJ_PART_PCT * o2))) { qui = q2; objectif = o2; total = t2; acquis = true; } } const manque = VR ? [] : qui.filter(n => a(n) * 100 < MJ_PART_PCT * objectif).map(n => ({ nom: n, pct: Math.ceil((MJ_PART_PCT * objectif - 100 * a(n)) / objectif) })); return { qui, dispense: Q.dispense, objectif, total, manque, reussi: total >= objectif && !manque.length, eteints: Q.eteints, sans: Q.sans, sansTrophee: noms.filter(n => VR ? !(a(n) > 0 && (a(n) * 2 >= parPilote || (Number(ess[n]) || 0) >= MJ_MERITE_ESSAIS)) : a(n) * 100 < MJ_PART_PCT * objectif), absents: noms.filter(n => !joue(n)), par: parPilote, plafond, plafondMax: VR ? VR.max : plafondMJ(parPilote, 99), vrai, demain, mini: VR ? Math.ceil(parPilote / 2) : Math.ceil(MJ_PART_PCT * objectif / 100), jour: Math.min(31, jr), compte, brut, acquis, essais: VR ? noms.map(n => Number(ess[n]) || 0) : undefined }; }
/** « 1 250 » (= vsMjNb_ du serveur) */
function nbPartMJ(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
/** les trois textes (= vsMjParticipationTextes_ du serveur) : la règle, « 🔒 Il manque le coup de … » quand le total est atteint mais pas les 10 %, et « Ta part compte jusqu'à … » ; fin = ce qui ne peut pas arriver avant le 8 (Ver : « le Baron ne peut pas tomber ») */
function participationTextesMJ(P, mois, fin) { if (Number(mois) < 202701) return { regle: "", manque: "", part: "", sans: "" }; const noms = P.manque.map(x => x.nom), et = noms.length > 1 ? noms.slice(0, -1).join(", ") + " et " + noms[noms.length - 1] : noms[0] || "", pct = P.manque.reduce((m, x) => Math.max(m, x.pct), 0), plein = Math.ceil(MJ_PLAFOND_PCT * MJ_PLAFOND_JOURS / 100); const part = !(P.plafondMax > 0) ? "" : P.vrai ? vraiTexteMJ(P, mois) : P.plafond < P.plafondMax ? "Ta part compte jusqu'à " + nbPartMJ(P.plafond) + " aujourd'hui, " + nbPartMJ(P.plafondMax) + " dès le " + plein + " (" + (fin || "l'objectif ne peut pas être atteint") + " avant le " + MJ_PLAFOND_JOURS + ")." : "Ta part compte jusqu'à " + nbPartMJ(P.plafondMax) + " : au-delà, ton score compte encore pour ton classement."; const sans = P.sans && P.sans.length ? "🎚️ Objectif compté sans " + (P.sans.length > 1 ? P.sans.slice(0, -1).join(", ") + " et " + P.sans[P.sans.length - 1] : P.sans[0]) + " (" + P.qui.length + " pilotes comptés)." : P.acquis ? "🏆 Objectif atteint à " + P.qui.length + " pilotes : il reste gagné." : ""; return { regle: P.vrai ? "La récompense : pour ceux qui ont fait la moitié de l'objectif par pilote, ou " + MJ_MERITE_ESSAIS + " essais." : "Chacun doit apporter au moins " + MJ_PART_PCT + " % (à partir du " + (MJ_QC_TOUS + 1) + ", un seul pilote sous " + MJ_PART_PCT + " % peut être retiré du calcul).", sans, manque: P.total >= P.objectif && noms.length ? "🔒 Il manque le coup de " + et + " : encore " + pct + " %" + (noms.length > 1 ? " chacun" : "") + "." : "", part }; }
/** 🎚️ v24.78 (Théo, 01/01/2027 : « pourquoi l'objectif est compté sans moi ? ») · tant qu'au moins deux pilotes n'ont pas joué, le retrait automatique d'un absent
 *  ne nomme personne (à 0 partout, il tombait sur un prénom au hasard de l'alphabet) ; les pilotes éteints par l'admin restent nommés. Affichage seulement : l'objectif ne bouge pas.
 *  sans = le texte du serveur ; hors = les pilotes retirés ; absents = ceux qui n'ont pas joué ; n = pilotes comptés → { texte, flou (les absents non éteints, mention « pas encore joué ») } */
function sansAbsentMJ(sans, hors, absents, n, mois) {
  const E = eteintsMoisMJ(mois), flou = absents.filter(x => E.indexOf(x) < 0), auto = hors.filter(x => E.indexOf(x) < 0), off = hors.filter(x => E.indexOf(x) >= 0);
  if (!sans || flou.length < 2 || !auto.length || !auto.every(x => flou.indexOf(x) >= 0)) return { texte: sans || "", flou: [] };
  return { texte: "🎚️ L'objectif est compté pour " + n + " pilotes" + (off.length ? " (sans " + (off.length > 1 ? off.slice(0, -1).join(", ") + " et " + off[off.length - 1] : off[0]) + ")" : "") + " : un absent ne bloque pas les autres.", flou };
}
function sansCommunMJ(k) {
  const P = k && Array.isArray(k.parts) ? k.parts : []; if (!P.length) return { texte: k && k.sans || "", flou: [] };
  const abs = Array.isArray(k.absents) ? k.absents : P.filter(x => !(+x.v > 0)).map(x => x.nom);
  return sansAbsentMJ(k.sans, P.filter(x => x.hors).map(x => x.nom), abs, P.filter(x => !x.hors).length, typeof MJ !== "undefined" && MJ && MJ.courant ? MJ.courant.mois : 0);
}
/** 👥 la barre de chacun (Théo, 12/12 ; règle B du 15/12) : son score sur une échelle qui va jusqu'au plafond (125 %), le repère des 10 % (sa part minimum)
 *  et, avant le 10, la zone qui ne compte pas encore aujourd'hui (hachurée). ✅ quand il a ses 10 %, sinon « encore N % » (« hors calcul » pour le pilote retiré ou éteint ; « pas joué : hors calcul » s'il n'a pas joué). Aucun montant : des points du jeu. */
function htmlPartsMJ(k) {
  if (!k || !Array.isArray(k.parts) || !k.parts.length || !(+k.plafondMax > 0)) return "";
  if (+k.vrai > 0 && +k.par > 0) return htmlPartsVraiMJ(k);
  const flou = sansCommunMJ(k).flou, M = +k.plafondMax, pc = x => Math.round(Math.max(0, Math.min(1, x / M)) * 1000) / 10, obj = +k.objectif || 1, moi = typeof moiVrai === "function" ? moiVrai() : "";
  return '<ul class="mj-parts" aria-label="La part de chacun">' + k.parts.map(x => { const manque = x.ok ? 0 : Math.max(1, Math.ceil(((+k.mini || 0) - (+x.v || 0)) * 100 / obj));
    return '<li class="' + (x.nom === moi ? "moi" : "") + (x.ok && !x.hors ? " ok" : "") + '"><span class="nmp" style="--c:' + couleur(x.nom) + '"><i></i>' + esc(x.nom) + "</span>" +
      '<span class="mj-pb" aria-hidden="true"><i style="width:' + pc(x.v) + '%"></i>' + (+k.plafond < M ? '<s style="left:' + pc(k.plafond) + '%"></s>' : "") + '<b style="left:' + pc(k.mini) + '%"></b></span>' +
      "<small>" + (flou.indexOf(x.nom) >= 0 ? "pas encore joué" : x.hors ? (+x.v > 0 ? "hors calcul" : "pas joué : hors calcul") : x.ok ? "✅" : "encore " + manque + " %") + "</small></li>"; }).join("") + "</ul>" +
    '<small class="mj-pals mj-pb-leg">┃ = le minimum de chacun' + (+k.plafond < M ? ' · <i class="mj-hach" aria-label="hachures"></i> = trop d\'avance : comptera les jours suivants (tout dès le ' + Math.ceil(MJ_PLAFOND_PCT * MJ_PLAFOND_JOURS / 100) + ")" : " (" + MJ_PART_PCT + " %)") + "</small>";
}
/** 🎯 v24.85 puis v24.87 (Théo, 01/01/2027 : « afficher en termes de temps », « les mêmes règles pour tous les jeux ») · pour chacun, son score (le Baron, k.chrono : son chrono),
 *  ce qui lui manque pour l'objectif par pilote du jour (k.par ; barre pleine = tenu) et 🏆 s'il a mérité la récompense commune */
function htmlPartsVraiMJ(k) {
  const par = +k.par, pc = x => Math.round(Math.max(0, Math.min(1, x / par)) * 1000) / 10, moi = typeof moiVrai === "function" ? moiVrai() : "", C = !!k.chrono, non = k.sansTrophee || [], rien = C ? "pas couru" : "pas encore joué";
  const ch = v => C ? (v <= 20 ? "plus de 1:35" : vraiMoyMJ(v)) : nbPartMJ(v), reste = v => C ? Math.ceil((par - v) / 5) + " s" : nbPartMJ(Math.ceil(par - v));
  return '<ul class="mj-parts" aria-label="' + (C ? "Le chrono" : "Le score") + ' de chacun">' + k.parts.map(x => { const v = +x.v || 0;
    return '<li class="' + (x.nom === moi ? "moi" : "") + (v >= par ? " ok" : "") + '"><span class="nmp" style="--c:' + couleur(x.nom) + '"><i></i>' + esc(x.nom) + '</span><span class="mj-pb" aria-hidden="true"><i style="width:' + pc(v) + '%"></i></span><small>' +
      (!v ? rien + (x.hors ? " · hors calcul" : "") : ch(v) + (x.hors ? " · hors calcul" : v >= par ? " ✅" : " · encore " + reste(v)) + (non.includes(x.nom) ? "" : " 🏆")) + "</small></li>"; }).join("") + "</ul>" +
    '<small class="mj-pals mj-pb-leg">🎯 barre pleine = ' + ch(par) + " · 🏆 = récompense méritée : " + ch(+k.mini || 0) + " ou " + (+k.meriteEssais || 10) + " essais</small>";
}
/** ce qu'il reste à faire au groupe : la moyenne qu'il faut à ceux qui n'ont pas joué, sinon le reste en tout */
function resteVraiMJ(k) {
  const r = (+k.objectif || 0) - (+k.val || 0), C = !!k.chrono; if (!(r > 0) || k.reussi) return "";
  const A = k.parts.filter(x => !x.hors && !(+x.v > 0)).map(x => x.nom), per = A.length ? r / A.length : 0, m = C ? vraiMoyMJ(per) : nbPartMJ(Math.ceil(per)), joue = C ? "couru" : "joué";
  const deb0 = "Il reste " + nbPartMJ(r) + (C ? " dégât" + (r > 1 ? "s" : "") : ""), deb = deb0 + " : ";
  if (A.length && per <= (C ? 275 : 1.5 * (+k.par || 0))) return deb + (A.length === k.parts.length ? m + " de moyenne chacun." : A.length === 1 ? m + " pour " + A[0] + "." : m + " de moyenne pour les " + A.length + " qui n'ont pas " + joue + ".");
  return C ? deb + Math.ceil(r / 5) + " s à gagner" + (A.length ? ", en comptant ceux qui n'ont pas couru." : " en tout, à vous tous.") : deb0 + " à gagner, à vous tous.";
}
function htmlResteVraiMJ(k) { const t = +k.par > 0 ? resteVraiMJ(k) : ""; return t ? '<small class="mj-pals mj-part"><b>⚔️ ' + esc(t) + "</b></small>" : ""; }
/** sous la jauge (tant que l'objectif n'est pas réussi) : la barre de chacun, « 🔒 Il manque le coup de … » (texte du serveur), puis une seule ligne courte (joueur, 15/12) :
 *  avant le 10 « Personne ne peut finir seul », ensuite « Au-delà de N, ton score compte encore pour ton classement » ; sans barres (ancien serveur) : la part et la règle du serveur */
function htmlPartMJ(k) { if (!k) return ""; const barres = htmlPartsMJ(k), man = k.manque ? '<small class="mj-pals mj-manque"><b>' + esc(k.manque) + "</b></small>" : "";
  if (!barres) return man + (k.part ? '<small class="mj-pals mj-part">⏳ ' + esc(k.part) + "</small>" : "") + (k.regle ? '<small class="mj-pals">👥 ' + esc(k.regle) + "</small>" : "");
  if (+k.vrai > 0) return barres + htmlResteVraiMJ(k) + man + (k.part ? '<small class="mj-pals mj-part">🗓️ ' + esc(k.part) + "</small>" : "");   // 👹 v24.84 : tout compte en entier
  return barres + man + '<small class="mj-pals mj-part">👥 ' + (+k.plafond < +k.plafondMax ? "Personne ne peut finir seul : la part de chacun est limitée." : "Au-delà de " + nbPartMJ(+k.plafondMax) + ", ton score compte encore pour ton classement.") + "</small>"; }
/** 🏆 à qui va le trophée commun, en mots (relecture joueur, 15/12/2026) : depuis janvier 2027, à ceux qui se sont impliqués */
/** ⏳ (v24.80) l'objectif est réussi mais il me manque mes 10 % : ce qu'il me reste à faire avant la fin du mois */
function htmlMeriteMJ(k) { const moi = typeof moiVrai === "function" ? moiVrai() : "", x = (k.parts || []).find(y => y.nom === moi); if (!x || !k.sansTrophee.includes(moi)) return ""; if (+k.vrai > 0) { const e = (+k.meriteEssais || 10) - (+x.e || 0); return '<small class="mj-pals mj-manque"><b>⏳ Pas encore pour toi : ' + (+x.v > 0 ? (k.chrono ? "un chrono de " + vraiMoyMJ(+k.mini || 0) : "atteins " + nbPartMJ(+k.mini || 0)) + ", ou encore " + e + " essai" + (e > 1 ? "s" : "") : "joue, tu as jusqu'à la fin du mois") + ".</b></small>"; } return '<small class="mj-pals mj-manque"><b>⏳ Pas encore pour toi : il te manque ' + Math.max(1, Math.ceil(((+k.mini || 0) - (+x.v || 0)) * 100 / (+k.objectif || 1))) + " %, à faire avant la fin du mois.</b></small>"; }
/* 🎯 « Prochain palier » (Théo, 12/12/2026) : sur l'écran de fin de chaque grand jeu 2027, UNE phrase concrète sur une ligne
   (« 🎯 Encore 2 s plus vite = +10 dégâts », « 🎯 Encore 3 îles = palier 2 pour tous »…) plutôt qu'une formule, calculée avec les vraies règles du mois :
   l'objectif commun de la carte du serveur (MJ.courant.etat.commun : paliers, part minimum des 10 %, part comptée du jour) et le tableau du mois.
   Dans l'ordre : ta part minimum (10 %) → le prochain palier commun (si ton record seul peut l'atteindre) → ta part pleine du jour → la place juste devant.
   Seulement pendant le mois du jeu (rien dans l'aperçu admin) ; jamais un montant. Test : outils-tests/tprochain-palier.js */
const MJ_UNITES = { ver: ["s", "s"], hibou: ["point", "points"], croquet: ["point", "points"], anneau: ["m", "m"], montagnes: ["point", "points"], croiseur: ["point", "points"],
  coupdefeu: ["point", "points"], fuite: ["m", "m"], traversee: ["île", "îles"], chocolaterie: ["bonbon", "bonbons"], grappin: ["m", "m"] };
/** les dégâts au Baron d'un chrono (= vsMjVerDegats_, MJ_Ver.js = degats, js/12-ver.js) */
function verDegatsMJ(t) { t = Number(t); return t > 0 ? Math.max(20, Math.round((100 - t) * 5)) : 0; }
function secMJ(s) { return String(Math.round(s * 10) / 10).replace(".", ","); }
/** la phrase (texte seul, "" si rien à dire) ; score = cette partie, ancien = le record de l'appareil (le meilleur des deux et du serveur compte) */
function prochainPalierMJ(type, score, ancien) {
  try {
    const C = typeof MJ !== "undefined" && MJ && MJ.courant, U = MJ_UNITES[type];
    if (!U || !C || C.type !== type || Number(C.mois) < 202701 || Number(C.mois) !== mjMoisNum()) return "";
    const E = C.etat || {}, K = E.commun || {}, obj = Number(K.objectif) || 0, moi = moiVrai(); if (!(obj > 0) || !moi) return "";
    const bas = type === "ver", ap = bas ? verDegatsMJ : x => Math.max(0, Math.floor(Number(x) || 0)), mieux = (a, b) => !(b > 0) ? a : !(a > 0) ? b : bas ? Math.min(a, b) : Math.max(a, b);
    const L = Array.isArray(E.tableau) ? E.tableau : [], lig = L.find(x => x && x.nom === moi), srv = lig && lig.val !== null && lig.val !== undefined ? Number(lig.val) || 0 : 0;
    const rec = mieux(mieux(Number(score) || 0, Number(ancien) || 0), srv); if (!(rec > 0)) return "";
    const a = ap(rec), plaf = Number(K.plafond) > 0 ? Number(K.plafond) : Infinity, P = (Array.isArray(K.parts) ? K.parts : []).find(x => x && x.nom === moi);
    const hors = !!(P && P.hors), T = (Number(K.val) || 0) - (P ? Number(P.c) || 0 : Math.min(ap(srv), plaf)) + Math.min(a, plaf);
    // ce qu'il faut de plus (secondes pour le ver, unités du jeu sinon) pour un apport « but » ; null si impossible
    const pour = but => { if (!bas) return Math.max(1, Math.ceil(but - a - 1e-9)); if (but > 275) return null; let t = Math.floor((100 - (but - .5) / 5) * 10 + 1e-6) / 10;
      while (t > 0 && verDegatsMJ(t) < but) t = Math.round((t - .1) * 10) / 10;   // même arrondi que le serveur (au dixième, (100 - t) × 5 peut tomber à x,4999…)
      return t > 0 ? Math.max(.1, Math.round((rec - t) * 10) / 10) : null; };
    const dire = (x, quoi) => x === null || !(x > 0) ? "" : "🎯 Encore " + (bas ? secMJ(x) + " s plus vite" : nbPartMJ(x) + " " + (x > 1 ? U[1] : U[0])) + " = " + quoi;
    let r = "";
    if (!hors && !K.reussi) {
      const mini = Number(K.mini) || 0;
      if (mini > 0 && a < mini && !(K.vrai && P && (Number(P.e) || 0) >= (Number(K.meriteEssais) || 10))) r = dire(pour(mini), K.vrai ? "la récompense méritée" : "ta part minimum (10 %)");
      if (!r && a < plaf) {
        const pal = (Array.isArray(K.paliers) && K.paliers.length ? K.paliers : [obj]).map(Number), i = pal.findIndex(p => p > T + 1e-9);
        // l'objectif ne compte que si chaque pilote du calcul a ses 10 % (vsMjParticipation_) : sinon, on ne le promet pas
        const sous = (Array.isArray(K.parts) ? K.parts : []).filter(x => x && x.nom !== moi && x.ok === false && !x.hors).map(x => x.nom);
        const fin = q => sous.length ? q + " (manque les 10 % de " + (sous.length > 2 ? sous.length + " pilotes" : sous.join(" et ")) + ")" : q;
        if (i >= 0) { const besoin = pal[i] - T;
          if (a + besoin <= plaf) r = bas ? (besoin <= 10 ? dire(pour(a + besoin), sous.length ? fin("0 PV au total") : "le Baron à 0 PV") : dire(pour(a + 10), "+10 dégâts"))
            : dire(pour(a + besoin), i === pal.length - 1 ? (sous.length ? fin("le total") : "objectif commun atteint") : "palier " + (i + 1) + " pour tous");
          else if (bas) { const g = Math.min(10, plaf - a); r = dire(pour(a + g), "+" + g + " dégâts"); }
          else if (plaf < Infinity) r = dire(pour(plaf), "ta part pleine du jour"); }
      }
    }
    if (r) return r;
    // sinon, la place juste devant, dans l'ordre du tableau du serveur (🥇 16/12/2026 : à même score, le premier arrivé reste devant ; il faut faire mieux pour le passer)
    const pos = n => L.findIndex(x => x && x.nom === n), ici = srv > 0 && rec === srv && lig ? pos(moi) : -1;   // mon record est déjà au tableau : sa place fait foi
    const autres = L.filter(x => x && x.nom !== moi && x.val !== null && x.val !== undefined && Number(x.val) > 0).map(x => ({ nom: x.nom, v: Number(x.val), i: pos(x.nom) }));
    const mieuxQue = x => bas ? x.v < rec : x.v > rec, devant = x => mieuxQue(x) || (x.v === rec && (ici < 0 || x.i < ici));   // nouveau record pas encore au tableau : à égalité, l'autre y était avant
    const dv = autres.filter(devant), d = dv.sort((x, y) => (bas ? y.v - x.v : x.v - y.v) || y.i - x.i)[0];
    if (!d) { const s = autres.sort((x, y) => bas ? x.v - y.v : y.v - x.v)[0], ec = s ? (bas ? s.v - rec : rec - s.v) : 0;
      return "🏆 Tu mènes le mois" + (s && ec > 0 ? " · " + (bas ? secMJ(ec) + " s" : nbPartMJ(ec) + " " + (ec > 1 ? U[1] : U[0])) + " d'avance" : ""); }
    return dire(bas ? Math.round((rec - d.v + .1) * 10) / 10 : d.v - rec + 1, "devant " + d.nom);
  } catch (e) { return ""; }
}
/** la ligne HTML de l'écran de fin (mise à jour toute seule quand la carte du serveur revient : majProchainMJ) */
function htmlProchainMJ(type, score, ancien) {
  const t = prochainPalierMJ(type, score, ancien);
  return '<small class="mj-proch" data-mj-proch="' + esc(type) + '" data-s="' + (Number(score) || 0) + '" data-a="' + (Number(ancien) || 0) + '"' + (t ? "" : " hidden") + ">" + esc(t) + "</small>";
}
function majProchainMJ() { try { document.querySelectorAll(".mj-proch[data-mj-proch]").forEach(e => { const t = prochainPalierMJ(e.dataset.mjProch, +e.dataset.s, +e.dataset.a); if (t && t !== e.textContent) e.textContent = t; if (t) e.hidden = false; }); } catch (e) { /* jamais bloquant */ } }
function tropheeQuiMJ(mois) { return Number(mois) >= 202701 ? "pour ceux qui se sont impliqués" : "pour tous"; }
/** v24.93 (Théo, 02/01/2027 : « un mélange du tableau et du classement, visible … clair, limpide, comme le calendrier de l'Avent ») · LA FICHE, la même pour tous les jeux :
 *  titre, but en une ligne, 📖 la règle en bouton rond ; l'objectif commun (le Baron : sa vie) en deux petites lignes AU-DESSUS de l'image ; l'image, réduite ; ▶ Jouer ;
 *  UN SEUL tableau (rang, pilote, score, points : jfGrand, js/39-par-jeu.js) ; les deux récompenses. Le détail de l'objectif se déplie en touchant sa barre.
 *  Les jeux « à geste du jour » (la réserve : choix, formulaire, chasse) gardent leurs lignes, leurs compteurs et leurs questions. */
function coqueMJ(C, E, o, milieu, actions) {
  const K = C.contenu || {}, d = MJ_DECORS[C.univers], k = E.commun, libre = !!MJ_UNITES[C.type] || C.type === "invisible";   // libre : un jeu qu'on rejoue autant qu'on veut
  return '<div class="mj-carte jfi mj-t-' + esc(C.type) + " mj-u-" + esc(C.univers) + (E.fait ? " fait" : "") + (o.ap ? " mj-ap" : "") + '" data-mois="' + C.mois + '">' +
    '<div class="mj-h jf-h"><span><b>' + esc(K.ico || "🎮") + " " + esc(K.titre || "Grand jeu du mois") + (o.ap ? " · aperçu" : "") + (typeof incPuce === "function" ? incPuce(C.mois) : "") + "</b>" +
      (K.but ? '<small class="mj-but">' + esc(K.but.replace(/^Ton but : /, "").replace(/^./, x => x.toUpperCase())) + "</small>" : "") + "</span>" +   // « ton but » en une ligne, envoyé par le serveur
      '<button type="button" class="jf-r" data-mj-regle aria-label="La règle du grand jeu">📖</button></div>' +
    (typeof incLigneRegle === "function" ? incLigneRegle(C.mois) : "") +   // 🌀 16/12/2026 · la 4e semaine (du 22 à la fin du mois) : « un autre monde fait irruption » (js/42-incursions.js ; rien avant le 22)
    htmlCommunMJ(C, k) +
    (imgMJ(C) ? '<div class="mj-scene mj-photo" aria-hidden="true"><img src="' + esc(imgMJ(C)) + '" alt="" decoding="async"></div>' : d ? '<div class="mj-scene" aria-hidden="true">' + d(E.scene || {}, o, "mj" + (++MJ_N)) + "</div>" : "") +   // v22.18 (Théo, 05/12) : la vraie image du grand jeu (celle des Awards) au lieu de l'ancien décor dessiné
    (!libre && E.nuit ? '<p class="mj-nuit">' + esc(E.nuit) + "</p>" : "") +
    (!libre && E.ligne && E.ligne.length ? '<ul class="mj-ligne">' + E.ligne.map(l => "<li>" + esc(l) + "</li>").join("") + "</ul>" : "") +
    (milieu || "") +
    (!libre && E.compteurs && E.compteurs.length ? '<div class="mj-cpt">' + E.compteurs.map(c => '<span><i aria-hidden="true">' + esc(c.ico) + "</i><b>" + esc(String(c.val)) + "</b><small>" + esc(c.lib) + "</small></span>").join("") + "</div>" : "") +
    (!E.fait ? actions || "" : o.message || !libre ? '<p class="mj-fait" aria-live="polite">✅ ' + esc(o.message || E.message || "Fait pour aujourd'hui. Reviens demain !") + "</p>" : "") +
    '<div data-jf-tab>' + (typeof jfGrand === "function" ? jfGrand(C, E, o) : "") + "</div>" +
    htmlGainMJ(C, true) + "</div>";   // 08/12/2026 (Théo) : « À gagner » (surnom, plaque et trophée flous), comme dans la révélation
}
/** le bouton d'un grand jeu : « 🪱 Jouer », pareil pour tous (le nom du jeu est déjà le titre de la fiche) */
function btnJouerMJ(cl, data, ico) { return '<button type="button" class="btn acc ' + cl + '" ' + data + ">" + ico + " Jouer</button>"; }
/** 🤝 l'objectif commun (ou la vie du Baron, qui baisse) : deux petites lignes ; toucher = le détail (paliers, ce qu'il reste, qui mérite la récompense) */
function htmlCommunMJ(C, k) {
  if (!k) return "";
  const B = C.type === "ver", obj = +k.objectif || 1, val = Math.min(+k.val || 0, obj), n = B ? Math.max(0, obj - val) : val, pal = Array.isArray(k.paliers) ? k.paliers : null, sansT = Array.isArray(k.sansTrophee) && k.sansTrophee.length;
  const nom = B ? "👹 " + (k.reussi ? "Baron vaincu !" : "Le Baron") : "🤝 " + (k.lib || "Objectif commun");
  const det = (pal ? '<small class="mj-pals">' + pal.map((p, i) => ((+k.val || 0) >= p && (i < pal.length - 1 || k.reussi || !k.manque) ? "✅ " : "🔒 ") + esc(nbMJ(p)) + (Array.isArray(k.palLib) && k.palLib[i] ? " " + esc(k.palLib[i]) : "")).join(" · ") + "</small>" : "") +
    (k.reussi ? "" : +k.vrai > 0 && +k.par > 0 ? htmlResteVraiMJ(k) + (k.manque ? '<small class="mj-pals mj-manque"><b>' + esc(k.manque) + "</b></small>" : "") + (k.part ? '<small class="mj-pals mj-part">🗓️ ' + esc(k.part) + "</small>" : "") : htmlPartMJ(k)) +
    (k.sans ? '<small class="mj-pals mj-sans">' + esc(sansCommunMJ(k).texte) + "</small>" : "") +   // 🎚️ « Objectif compté sans … » (Qui compte, 15/12/2026), réussi ou pas
    (+k.vrai > 0 ? '<small class="mj-pals">🏆 Récompense méritée : ' + (k.chrono ? vraiMoyMJ(+k.mini || 0) : nbPartMJ(+k.mini || 0) + " points") + " ou " + (+k.meriteEssais || 10) + " essais</small>" : k.reussi && sansT ? '<small class="mj-pals mj-sans">🏆 Trophée pour ceux qui se sont impliqués.</small>' : "");
  return '<details class="mj-commun' + (k.reussi ? " ok" : "") + (B ? " baron" : "") + '"><summary><span class="mj-cm-t"><b>' + esc(nom) + "</b><small>" + (k.reussi ? (sansT ? "✅ réussi !" : "✅ réussi : trophée " + tropheeQuiMJ(C.mois) + " !") : esc(nbMJ(n) + " / " + nbMJ(k.objectif))) + ' <i class="jf-v" aria-hidden="true">›</i></small></span>' +
    '<span class="jauge" role="progressbar" aria-label="' + (B ? "Vie du Baron" : "Objectif commun") + '" aria-valuemin="0" aria-valuemax="' + obj + '" aria-valuenow="' + n + '"><i style="width:' + Math.round(n / obj * 1000) / 10 + '%"></i>' +
    (pal ? pal.slice(0, -1).map(p => '<b class="mj-pal' + ((+k.val || 0) >= p ? " ok" : "") + '" style="left:' + Math.round(Math.max(0, Math.min(1, p / obj)) * 100) + '%"></b>').join("") : "") + "</span></summary>" +
    '<div class="jf-det">' + det + "</div></details>" + (k.reussi && sansT ? htmlMeriteMJ(k) : "");
}
/** le décor de la carte du croquet (gravure ancienne : haies taillées, roses, un garde-carte en arceau, le hérisson) ; palier 1 : roses rouges, palier 2 : la couronne tombe */
function decorCroquet(s, u) {
  const p = +s.palier || 0, rose = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="4.2" fill="' + (p >= 1 ? "#B3122B" : "#F7F2E6") + '" stroke="#5E3A2A" stroke-width=".7"/>' + (p >= 1 ? "" : '<path d="M' + (x - 4) + " " + (y - 2) + "Q" + x + " " + (y - 5) + " " + (x + 1) + " " + (y + 4) + "L" + (x - 3) + " " + (y + 3) + 'Z" fill="#B3122B"/>');
  return '<svg class="mj-deco mj-d3" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE3C6"/><stop offset="1" stop-color="#9DB06C"/></linearGradient>' +
    '<pattern id="' + u + 'h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0V5" stroke="#2B1D14" stroke-width=".5" opacity=".18"/></pattern></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'g)"/><rect width="320" height="120" rx="12" fill="url(#' + u + 'h)"/>' +
    '<path d="M0 58H320V70H0Z" fill="#3E5A2C"/><path d="M0 58' + Array.from({ length: 20 }, (_, i) => "q8 -7 16 0").join("") + 'V70H0Z" fill="#577540"/>' +
    '<path d="M0 100Q160 88 320 100V120H0Z" fill="#D9C9A3"/>' +
    [[26, 52], [40, 48], [56, 53], [262, 50], [278, 47], [294, 52]].map(([x, y]) => rose(x, y)).join("") +
    '<g transform="translate(150 96)"><path d="M-22 0Q0 -30 22 0L16 0Q0 -20 -16 0Z" fill="#FBF5E6" stroke="#2B1D14" stroke-width="1.2"/><text x="0" y="-12" font-size="8" text-anchor="middle" fill="#B3122B">♥</text><circle cx="-22" cy="1" r="3.4" fill="#F1D9BE" stroke="#2B1D14" stroke-width=".8"/></g>' +
    '<g transform="translate(108 102)"><circle r="6" fill="#8A6643" stroke="#4A3220" stroke-width="1.6" stroke-dasharray="1.4 1"/></g>' +
    '<g transform="translate(236 64)"><path d="M-10 34L-6 12H6L10 34Z" fill="#B3122B" stroke="#2B1D14"/><circle cx="0" cy="6" r="6" fill="#E9C79F" stroke="#2B1D14"/>' +
    (p >= 2 ? '<path d="M14 38L14 32 17 34 20 30 23 34 26 32 26 38Z" fill="#D4A62A" stroke="#2B1D14" stroke-width=".8"/>' : '<path d="M-5 0L-5 -6 -2.5 -3 0 -8 2.5 -3 5 -6 5 0Z" fill="#D4A62A" stroke="#2B1D14" stroke-width=".8"/>') + "</g>" +
    (s.b ? '<g transform="translate(60 26)"><path d="M-12 0Q0 9 12 0Q0 4 -12 0Z" fill="#FFFDF4" stroke="#2B1D14"/></g>' : "") + "</svg>";
}
/** le décor de la carte de l'Anneau invisible (terre de cendres, tour noire et son Œil, montagne de feu, le voyageur encapuchonné et son faisceau) ;
 *  palier 1 : l'aube se lève sur les cendres ; palier 2 : l'Œil se fêle ; palier 3 : la montagne s'embrase */
function decorAnneau(s, u) {
  const p = +s.palier || 0;
  return '<svg class="mj-deco mj-d4" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140806"/><stop offset="1" stop-color="' + (p >= 1 ? "#9A5426" : "#5A200C") + '"/></linearGradient>' +
    '<radialGradient id="' + u + 'o"><stop offset="0" stop-color="#FFD27A"/><stop offset=".5" stop-color="#FF6A1A" stop-opacity=".7"/><stop offset="1" stop-color="#FF6A1A" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="' + u + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A2A" stop-opacity=".05"/><stop offset="1" stop-color="#FF8A2A" stop-opacity=".45"/></linearGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'c)"/>' +
    (p >= 1 ? '<circle cx="18" cy="100" r="60" fill="#FFD68C" opacity=".22"/>' : "") +
    '<path d="M196 96L246 34 262 32 318 96Z" fill="#1E0C07"/><circle cx="254" cy="32" r="' + (p >= 3 ? 20 : 11) + '" fill="url(#' + u + 'o)"/>' +
    '<path d="M0 98Q80 86 160 94T320 92V120H0Z" fill="#1A0B06"/>' +
    '<path d="M152 98L156 30 150 22 158 26 162 14 166 26 174 22 168 30 172 98Z" fill="#070302"/>' +
    '<circle cx="162" cy="30" r="14" fill="url(#' + u + 'o)"/><ellipse cx="162" cy="30" rx="8" ry="3.4" fill="#FF7A22"/><ellipse cx="162" cy="30" rx="1.2" ry="3" fill="#1A0502"/>' +
    (p >= 2 ? '<path d="M156 27L160 31 158 34" fill="none" stroke="#120604" stroke-width="1"/>' : "") +
    '<path d="M160 32L164 32 112 100 78 100Z" fill="url(#' + u + 'f)"/>' +
    '<g transform="translate(64 100)"><path d="M-5 0Q-4 -10 -2 -15H3Q5 -10 6 0Z" fill="#4E3A26"/><path d="M-3 -15Q1 -23 5 -15Q3 -13 1 -13Q-1 -13 -3 -15Z" fill="#3A2A1A"/><ellipse cx="1" cy="-8" rx="2.4" ry="1.6" fill="none" stroke="#F7CF55" stroke-width=".9"/></g></svg>';
}
/** le décor de la carte des montagnes flottantes (lune-jungle la nuit : planète géante, rochers qui flottent, cascades, plantes qui luisent) ;
 *  palier 1 : plus de lumières, palier 2 : deux grands oiseaux, trophée (b) : l’arbre lointain brille */
function decorMontagnes(s, u) {
  const p = +s.palier || 0, lum = p >= 1 ? 1 : .45;
  const roc = (x, y, w, c) => '<path d="M' + (x - w) + " " + y + "Q" + x + " " + (y - 5) + " " + (x + w) + " " + y + "L" + (x + w * .4) + " " + (y + w * .9) + "L" + (x - w * .1) + " " + (y + w * 1.5) + "L" + (x - w * .5) + " " + (y + w * .8) + 'Z" fill="#26305E" stroke="#5C7BC8" stroke-width=".6"/>' +
    '<path d="M' + (x - w) + " " + y + "Q" + x + " " + (y - 5) + " " + (x + w) + " " + y + '" stroke="#2F8C74" stroke-width="2.2" fill="none"/>' +
    (c ? '<path d="M' + (x + w * .6) + " " + (y + 3) + "V" + (y + 60) + '" stroke="#BEEBFF" stroke-width="2" opacity=".55" class="mj-mt-eau"/>' : "") +
    [-.6, -.2, .35, .7].map((k, i) => '<circle cx="' + (x + k * w) + '" cy="' + (y - 4) + '" r="1.6" fill="' + ["#5FF2E6", "#FF7FD8", "#7CFFB0", "#5FF2E6"][i] + '" opacity="' + lum + '"/>').join("");
  const oiseau = (x, y, k) => '<g transform="translate(' + x + " " + y + ") scale(" + k + ')" class="mj-mt-ois"><path d="M0 0Q-8 -7 -18 -3Q-9 1 0 2Q9 1 18 -3Q8 -7 0 0Z" fill="#1A1440" stroke="#FF8CDC" stroke-width=".6"/></g>';
  return '<svg class="mj-deco mj-d5 mj-mt" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050A1E"/><stop offset=".7" stop-color="#1A1F55"/><stop offset="1" stop-color="#3A2466"/></linearGradient>' +
    '<radialGradient id="' + u + 'p" cx=".3" cy=".3"><stop offset="0" stop-color="#9FD8F2"/><stop offset="1" stop-color="#22306E"/></radialGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'n)"/>' + [[24, 14], [60, 30], [110, 10], [150, 24], [205, 12], [30, 50]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1" fill="#E6F5FF"/>').join("") +
    '<circle cx="292" cy="10" r="46" fill="url(#' + u + 'p)" opacity=".85"/><ellipse cx="292" cy="10" rx="70" ry="9" fill="none" stroke="#BEE1FF" stroke-opacity=".35" stroke-width="1.6" transform="rotate(-18 292 10)"/>' +
    '<g opacity="' + (s.b ? 1 : .55) + '"><path d="M96 78Q100 60 98 48" stroke="#151236" stroke-width="4"/><ellipse cx="98" cy="44" rx="20" ry="9" fill="#1C1846"/>' + [0, 1, 2, 3, 4, 5, 6].map(i => '<path d="M' + (82 + i * 5) + " 48q1 6 0 " + (8 + (i * 5) % 9) + '" stroke="' + (s.b ? "#FFB8EE" : "#8C7CFF") + '" stroke-width=".8" fill="none"/>').join("") + "</g>" +
    roc(46, 70, 26, 1) + roc(160, 84, 20, 0) + roc(250, 66, 30, 1) +
    (p >= 2 ? oiseau(190, 30, 1.1) + oiseau(226, 44, .8) : oiseau(140, 20, .6)) +
    '<g transform="translate(160 74)"><path d="M-2 0L-3 8M2 0L3 8" stroke="#2C2A5A" stroke-width="2"/><ellipse cx="0" cy="-5" rx="4" ry="5.5" fill="#2C2A5A"/><circle cx="1" cy="-13" r="3.4" fill="#E9E4FF"/><path d="M-1 -10Q-6 -10 -9 -7" stroke="#5FF2E6" stroke-width="1.6" fill="none"/></g>' +
    '<path d="M0 104Q80 94 160 104T320 102V120H0Z" fill="#8C82D8" opacity=".35"/></svg>';
}
/** le décor de la carte du croiseur (l'espace du Côté obscur, la coque vue d'en dessous, ses tourelles, le petit chasseur qui monte à l'assaut) ;
 *  la couleur des lumières change à chaque blindage tombé (palier 1 à 4) ; au 4e, la coque se fend */
function decorCroiseur(s, u) {
  const p = Math.max(0, Math.min(4, +s.palier || 0)), lum = ["#FF3B3B", "#FF8A2B", "#C266FF", "#FFE81F", "#7FE8FF"][p];
  return '<svg class="mj-deco mj-d6 mj-cr" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03040A"/><stop offset="1" stop-color="#170A1E"/></linearGradient>' +
    '<linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141823"/><stop offset=".8" stop-color="#2B3142"/><stop offset="1" stop-color="#141823"/></linearGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'n)"/>' + [[30, 70], [70, 100], [120, 84], [210, 96], [262, 76], [300, 104], [160, 108]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1" fill="#E6EBFF"/>').join("") +
    '<path d="M0 0H320V34Q240 52 160 56Q80 52 0 34Z" fill="url(#' + u + 'c)" stroke="' + lum + '" stroke-opacity=".7" stroke-width="1.2"/>' +
    [20, 60, 100, 140, 180, 220, 260, 300].map(x => '<rect x="' + (x - 14) + '" y="6" width="28" height="12" fill="none" stroke="#000" stroke-opacity=".4"/><rect x="' + (x - 6) + '" y="24" width="3" height="2" fill="' + lum + '"/>').join("") +
    [52, 112, 208, 268].map((x, i) => '<circle cx="' + x + '" cy="' + (44 + (i % 3 ? 3 : 0)) + '" r="6" fill="#3A4050" stroke="' + lum + '" stroke-width="1"/><rect x="' + (x - 1.2) + '" y="' + (48 + (i % 3 ? 3 : 0)) + '" width="2.4" height="6" fill="#0E1016"/>').join("") +
    '<circle cx="160" cy="54" r="9" fill="#141823" stroke="' + lum + '" stroke-width="1.4"/><circle cx="160" cy="54" r="3.5" fill="' + lum + '"/>' +
    (p >= 4 ? '<path d="M150 0L158 26 148 40 166 56" fill="none" stroke="#7FE8FF" stroke-width="2"/>' : "") +
    '<g fill="#FF5A4A">' + [[100, 70], [130, 82], [190, 78], [220, 66]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2"/>').join("") + "</g>" +
    '<g transform="translate(160 100)"><path d="M0 -10L3 -3 9 3 8 5 3 3 2 6H-2L-3 3 -8 5 -9 3 -3 -3Z" fill="#D9E2F2"/><circle r="1.6" fill="#fff"/><path d="M-1.5 6L0 11 1.5 6Z" fill="#7FE8FF"/></g>' +
    '<path d="M160 88V62" stroke="#7FE8FF" stroke-width="1.4" stroke-dasharray="3 3"/></svg>';
}
/** le décor de la carte du coup de feu (le passe et ses tickets, la poêle qui flambe, les toits de Paris par la fenêtre) ;
 *  les étoiles du guide s'allument une à une (palier 1 à 3), puis la toque d'or (palier 4) */
function decorCoupDeFeu(s, u) {
  const p = Math.max(0, Math.min(4, +s.palier || 0));
  return '<svg class="mj-deco mj-d7 mj-cf" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1030"/><stop offset="1" stop-color="#2A2A5A"/></linearGradient>' +
    '<linearGradient id="' + u + 'i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF2F6"/><stop offset="1" stop-color="#8F98A6"/></linearGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'n)"/><path d="M0 60L20 48 44 58V44L80 36 110 46 140 34 170 44V30L210 40 240 30 280 42 320 34V80H0Z" fill="#1A1C3A"/>' +
    '<path d="M250 70L262 14 274 70M255 44H269M258 28H266" stroke="#5A5A8E" stroke-width="1.6" fill="none"/>' +
    [[30, 54], [96, 50], [150, 46], [200, 52], [296, 48]].map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="4" height="6" fill="#FFC85A"/>').join("") +
    '<rect x="0" y="8" width="320" height="5" fill="#C9D0DA"/>' + [24, 96, 168].map((x, i) => '<g><rect x="' + x + '" y="10" width="56" height="44" rx="3" fill="' + (i === 1 ? "#FFE58A" : "#FFFDF5") + '" stroke="#CDBFA0"/><circle cx="' + (x + 16) + '" cy="30" r="6" fill="#E2412F"/><circle cx="' + (x + 30) + '" cy="30" r="6" fill="' + ["#3E8E3A", "#F4C430", "#9A6A44"][i] + '"/><circle cx="' + (x + 44) + '" cy="30" r="6" fill="#FAFAF5" stroke="#C9C9BE"/><rect x="' + (x + 6) + '" y="44" width="' + [40, 30, 18][i] + '" height="4" rx="2" fill="' + ["#2FB55A", "#F2A21A", "#E8383A"][i] + '"/></g>').join("") +
    '<rect x="0" y="80" width="320" height="40" fill="url(#' + u + 'i)"/><circle cx="160" cy="98" r="17" fill="#FFFFFF" stroke="#C9CED8"/><circle cx="154" cy="96" r="5" fill="#E2412F"/><circle cx="166" cy="96" r="5" fill="#3E8E3A"/>' +
    '<g><path d="M252 112l6 -14 6 14 6 -16 6 16z" fill="#FF8A1A"/><circle cx="264" cy="94" r="14" fill="#3A3E48" stroke="#1A1D22" stroke-width="2"/><path d="M276 88l18 -8" stroke="#2A2D34" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g transform="translate(244 12)">' + [0, 1, 2].map(k => '<path transform="translate(' + (k * 22) + ' 0)" d="M8 0l2.4 5 5.5 .8 -4 3.9 1 5.5 -4.9 -2.6 -4.9 2.6 1 -5.5 -4 -3.9 5.5 -.8z" fill="' + (p > k ? "#FFD84A" : "none") + '" stroke="#FFD84A" stroke-width="1.2"/>').join("") + "</g>" +
    (p >= 4 ? '<path d="M240 70V62Q232 60 234 54 236 48 242 50 244 44 250 46 256 44 258 50 264 48 266 54 268 60 260 62V70Z" fill="#F7CF55" stroke="#A87A10"/>' : "") + "</svg>";
}
/** le décor de la carte de la fuite (une rue la nuit, vue de face : la ville au loin, 4 lampadaires, le coureur et sa lampe, des yeux dans le noir) ;
 *  un lampadaire se rallume à chaque palier commun (1 à 3), et au 4e toute la ville s'allume */
function decorFuite(s, u) {
  const p = Math.max(0, Math.min(4, +s.palier || 0)), L = [[38, 0], [104, 1], [216, 2], [282, 3]];
  return '<svg class="mj-deco mj-d8 mj-fu" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060A1C"/><stop offset="1" stop-color="#1C2244"/></linearGradient>' +
    '<radialGradient id="' + u + 'l"><stop offset="0" stop-color="#FFD27A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="' + u + 'f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF0B0" stop-opacity=".55"/><stop offset="1" stop-color="#FFF0B0" stop-opacity="0"/></linearGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'n)"/>' + [[20, 14], [64, 26], [120, 8], [250, 18], [300, 30], [180, 22]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1" fill="#E6ECFF"/>').join("") +
    '<path d="M0 62H22V48H40V58H58V40H80V56H96V46H118V60H202V44H222V54H240V38H262V52H280V44H300V58H320V70H0Z" fill="' + (p >= 4 ? "#28305A" : "#121630") + '"/>' +
    [[28, 52], [46, 60], [66, 46], [86, 60], [106, 52], [208, 50], [228, 58], [248, 44], [268, 56], [290, 50]].map(([x, y], i) => '<rect x="' + x + '" y="' + y + '" width="3" height="4" fill="' + (p >= 4 || i % 5 < p ? "#FFD27A" : "#2A3058") + '"/>').join("") +
    '<path d="M0 120L138 66H182L320 120Z" fill="#222838"/><path d="M160 70V120" stroke="#C9CED8" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 8"/>' +
    L.map(([x, i]) => { const on = p > i, hx = x + (x < 160 ? 12 : -12); return (on ? '<ellipse cx="' + x + '" cy="104" rx="30" ry="9" fill="url(#' + u + 'l)"/>' : "") + '<path d="M' + x + ' 106V62H' + hx + '" stroke="#0E1020" stroke-width="2.4" fill="none"/>' +
      '<ellipse cx="' + hx + '" cy="63" rx="4.5" ry="2.4" fill="' + (on ? "#FFF0B0" : "#3A3A48") + '"/>' + (on ? '<circle cx="' + hx + '" cy="63" r="9" fill="url(#' + u + 'l)"/>' : ""); }).join("") +
    '<path d="M165 98L150 70H178Z" fill="url(#' + u + 'f)"/>' +
    '<g transform="translate(166 104)"><path d="M-4 0L-5 9M4 0L5 9" stroke="#2E3E6A" stroke-width="3"/><rect x="-6" y="-12" width="12" height="13" rx="4" fill="#C8403A"/><rect x="-4" y="-10" width="8" height="8" rx="2" fill="#2F6A5A"/><circle cy="-15" r="4" fill="#6A3A22"/><circle cx="-1" cy="-8" r="1.6" fill="#FFF6C8"/></g>' +
    '<g fill="#FF7A2A"><circle cx="150" cy="76" r="1.3"/><circle cx="155" cy="76" r="1.3"/></g>' + (p < 4 ? '<g fill="#FF3A6A"><circle cx="300" cy="96" r="1.5"/><circle cx="306" cy="96" r="1.5"/></g>' : "") + "</svg>";
}
/** le décor de la carte de la traversée (la mer Égée à la manière des vases grecs : volutes, la galère noire à l'œil peint, un écueil, Ithaque au loin) ;
 *  la voile se pare d'une bande dorée à chaque palier commun (1 à 3), puis devient toute d'or (palier 4) */
function decorTraversee(s, u) {
  const p = Math.max(0, Math.min(4, +s.palier || 0)), or = "#EDBB3A", rouge = "#B8322A";
  const vol = (x, y) => '<path d="M' + x + " " + y + "c10 0 14 -14 26 -14a7 7 0 1 1 -6 10" + '" fill="none" stroke="#9FD0F5" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
  return '<svg class="mj-deco mj-d9 mj-tr" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A7CC0"/><stop offset="1" stop-color="#174F86"/></linearGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'm)"/>' + [[18, 30], [70, 86], [120, 22], [200, 96], [236, 40], [40, 108], [150, 70]].map(([x, y]) => vol(x, y)).join("") +
    '<path d="M268 0H320V120H252Q244 90 262 66 276 40 262 18Z" fill="#EAD49C"/><path d="M278 0H320V120H268Q262 92 276 66 288 42 278 18Z" fill="#7DA24E"/>' +
    '<g transform="translate(290 54)"><rect x="-9" y="-8" width="18" height="16" fill="#F4ECDC"/><path d="M-12 -8L0 -16 12 -8Z" fill="#E8B530"/><path d="M-6 -5v12M-2 -5v12M2 -5v12M6 -5v12" stroke="#C9BFA8" stroke-width="1.6"/></g>' +
    '<g><circle cx="196" cy="34" r="13" fill="rgba(235,248,255,.45)"/><path d="M184 34l5 -9 10 -2 8 6 1 9 -8 6 -11 -1z" fill="#5A4A3E" stroke="#2B211A"/><path d="M188 30l5 -4 7 0 2 5 -5 3z" fill="#8C7A66"/></g>' +
    '<path d="M140 118Q132 96 128 80" stroke="rgba(235,248,255,.4)" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<g transform="translate(124 58)"><path d="M-19 20l11 -5M-19 26l11 -5M-19 14l11 -5M19 20l-11 -5M19 26l-11 -5M19 14l-11 -5" stroke="#C9A46A" stroke-width="2"/>' +
    '<path d="M0 -24Q10 -14 10 0L9 16Q7 24 0 24Q-7 24 -9 16L-10 0Q-10 -14 0 -24Z" fill="#1E1611"/><path d="M0 -18Q7 -10 7 0L6 12Q5 18 0 18Q-5 18 -6 12L-7 0Q-7 -10 0 -18Z" fill="none" stroke="#E0832B" stroke-width="1.6"/>' +
    '<ellipse cx="-6" cy="-13" rx="2.6" ry="1.6" fill="#fff"/><ellipse cx="6" cy="-13" rx="2.6" ry="1.6" fill="#fff"/>' +
    '<path d="M-16 -4H16Q18 8 13 15Q0 19 -13 15Q-18 8 -16 -4Z" fill="' + (p >= 4 ? or : "#F6EEDD") + '" stroke="#8A6A3A"/>' +
    (p >= 4 ? '<circle cx="0" cy="6" r="4.5" fill="' + rouge + '"/>' : [0, 1, 2, 3].map(k => '<rect x="' + (-13 + k * 7.6) + '" y="-4" width="3.6" height="20" fill="' + (k < p ? or : rouge) + '"/>').join("")) +
    '<path d="M-18 -4H18" stroke="#4A3420" stroke-width="2.4"/></g></svg>';
}
/** le décor de la carte de la chaîne de la chocolaterie (l'atelier : la machine à bonbons et son hublot, les tubes de verre, les aiguillages dorés,
 *  quatre boîtes de couleur, la rivière de chocolat) ; les deux vitrines ont 4 étagères : une se remplit à chaque palier commun,
 *  et au 4e une guirlande s'allume au-dessus de la vitrine pleine */
function decorChocolaterie(s, u) {
  const p = Math.max(0, Math.min(4, +s.palier || 0)), C = ["#FF5FA2", "#9A5530", "#2FCB92", "#FFD030", "#6E7BFF"];
  const etagere = (x, y, n) => '<path d="M' + x + " " + y + "h56" + '" stroke="#7A4A22" stroke-width="2.4"/>' + (p > n ? [0, 1, 2, 3].map(k => '<rect x="' + (x + 3 + k * 13.5) + '" y="' + (y - 11 - (k % 2) * 3) + '" width="10" height="' + (11 + (k % 2) * 3) + '" rx="1.5" fill="' + C[(k + n) % 5] + '" stroke="#2A1208" stroke-width=".6"/>').join("") : "");
  const vitrine = (x, a) => '<rect x="' + x + '" y="8" width="64" height="74" rx="6" fill="#4A1C12" stroke="' + (p >= 4 ? "#FFD27A" : "#9A6A2A") + '" stroke-width="1.6"/><rect x="' + (x + 4) + '" y="12" width="56" height="66" rx="4" fill="#FFF0DC" fill-opacity=".07"/>' +
    etagere(x + 4, 44, a) + etagere(x + 4, 74, a + 1) + '<path d="M' + (x + 10) + " 16L" + (x + 22) + ' 70" stroke="#FFF" stroke-opacity=".18" stroke-width="1.4"/>';
  const tube = "M160 46V62M160 62L112 84M160 62L208 84M112 84L88 98M112 84L136 98M208 84L184 98M208 84L232 98";
  return '<svg class="mj-deco mj-d10 mj-cho" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A1430"/><stop offset="1" stop-color="#1E0A16"/></linearGradient>' +
    '<linearGradient id="' + u + 'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A3E1C"/><stop offset="1" stop-color="#3E1A0A"/></linearGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'm)"/>' + vitrine(6, 0) + vitrine(250, 2) +
    (p >= 4 ? '<g>' + Array.from({ length: 16 }, (_, i) => '<circle cx="' + (10 + i * 4 + (i >= 8 ? 212 : 0)) + '" cy="' + (5 + (i % 2)) + '" r="1.4" fill="' + ["#FFD27A", "#FF7AB0", "#7AFFC8", "#8A9CFF"][i % 4] + '"/>').join("") + "</g>" : "") +
    '<rect x="128" y="6" width="64" height="40" rx="9" fill="#8A2463" stroke="#E3A83A" stroke-width="1.6"/><circle cx="160" cy="25" r="12" fill="#C9902E"/><circle cx="160" cy="25" r="9" fill="#1A0A1E"/>' +
    '<path d="M154 25a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z" fill="' + C[0] + '" stroke="#A8235E"/><path d="M150 25l-4 -3v6zM170 25l4 -3v6z" fill="#FFD7E8"/>' +
    '<path d="' + tube + '" stroke="#EBE1FF" stroke-opacity=".22" stroke-width="9" stroke-linecap="round" fill="none"/><path d="' + tube + '" stroke="#1E0C1E" stroke-opacity=".6" stroke-width="6" stroke-linecap="round" fill="none"/>' +
    '<path d="M160 46V62L208 84L232 98" stroke="#FFE7A0" stroke-opacity=".8" stroke-width="2" fill="none"/>' +
    [[160, 62], [112, 84], [208, 84]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="5.5" fill="#D9A23A" stroke="#8A5A14"/>').join("") +
    [88, 136, 184, 232].map((x, i) => '<rect x="' + (x - 17) + '" y="98" width="34" height="16" rx="3" fill="' + C[[0, 3, 1, 2][i]] + '" stroke="#2A1208" stroke-width="1"/><rect x="' + (x - 14) + '" y="100" width="28" height="4" rx="2" fill="#2A1208"/>').join("") +
    '<path d="M0 114H320V120H0Z" fill="url(#' + u + 'r)"/><path d="M20 116q6 -2 12 0M120 117q6 -2 12 0M250 116q6 -2 12 0" stroke="#FFCE96" stroke-opacity=".4" fill="none"/>' + "</svg>";
}
/** le décor de la carte du grappin (le soir au pied du grand Mur : sa brèche, les toits, un mât et son anneau qui brille, le coursier au bout de son câble) ;
 *  un pan de la brèche est rebouché à chaque palier commun ; au 4e le Mur est entier et pavoisé (et le Titan curieux n'a plus de trou où passer la tête) */
function decorGrappin(s, u) {
  const p = Math.max(0, Math.min(4, +s.palier || 0)), pans = [[196, 50], [212, 64], [228, 58], [244, 46]];
  return '<svg class="mj-deco mj-d11 mj-grp" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2C4A"/><stop offset=".55" stop-color="#9C5E58"/><stop offset="1" stop-color="#E9A764"/></linearGradient>' +
    '<radialGradient id="' + u + 'h"><stop offset="0" stop-color="#FFD54A" stop-opacity=".8"/><stop offset="1" stop-color="#FFD54A" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="320" height="120" rx="12" fill="url(#' + u + 'c)"/><circle cx="96" cy="40" r="11" fill="#FFE8C4" opacity=".85"/>' +
    (p < 4 ? '<g><circle cx="' + (204 + Math.min(3, p) * 16) + '" cy="40" r="9" fill="#E2AE8C"/><path d="M' + (195 + Math.min(3, p) * 16) + ' 38a9 7 0 0 1 18 0z" fill="#4A2A1A"/><circle cx="' + (201 + Math.min(3, p) * 16) + '" cy="40" r="2.2" fill="#fff"/><circle cx="' + (208 + Math.min(3, p) * 16) + '" cy="40" r="2.2" fill="#fff"/><circle cx="' + (201.6 + Math.min(3, p) * 16) + '" cy="40.4" r="1" fill="#2A1A12"/><circle cx="' + (208.6 + Math.min(3, p) * 16) + '" cy="40.4" r="1" fill="#2A1A12"/></g>' : "") +
    '<path d="M0 30H320V96H0Z" fill="#9A8C8A"/>' + Array.from({ length: 20 }, (_, i) => '<rect x="' + (i * 16 + 2) + '" y="25" width="9" height="6" fill="#857A7A"/>').join("") +
    '<rect x="40" y="18" width="26" height="78" fill="#8C8082"/><rect x="270" y="18" width="26" height="78" fill="#8C8082"/>' +
    pans.map(([x, d], k) => p > k ? '<rect x="' + x + '" y="30" width="16" height="' + d + '" fill="#B9ADA6"/>' + (p < 4 ? '<path d="M' + (x + 2) + ' 96V24M' + (x + 14) + ' 96V24M' + (x + 2) + ' 50H' + (x + 14) + '" stroke="#7A5A3A" stroke-width="1.2"/>' : "")
      : '<path d="M' + x + ' 29V' + (30 + d - 8) + 'L' + (x + 8) + ' ' + (30 + d) + 'L' + (x + 16) + ' ' + (30 + d - 10) + 'V29Z" fill="url(#' + u + 'c)"/>').join("") +
    (p >= 4 ? [60, 150, 230, 286].map(x => '<path d="M' + x + ' 24V8" stroke="#3A2A20" stroke-width="1.2"/><path d="M' + x + ' 8l12 4 -12 4z" fill="#C8402E"/>').join("") : "") +
    '<path d="M0 96H320V120H0Z" fill="#E9A764" opacity=".35"/>' +
    '<g><rect x="0" y="86" width="92" height="34" fill="#E6D5B5"/><rect x="0" y="86" width="92" height="4" fill="#5A4234"/><rect x="0" y="86" width="92" height="1.6" fill="#F2D9B0"/>' +
    '<rect x="214" y="80" width="106" height="40" fill="#DCC6A2"/><rect x="214" y="80" width="106" height="4" fill="#5A4234"/><rect x="214" y="80" width="106" height="1.6" fill="#F2D9B0"/>' +
    [12, 40, 68, 228, 256, 284, 308].map((x, i) => '<rect x="' + x + '" y="' + (i < 3 ? 96 : 90) + '" width="8" height="11" fill="' + (i % 3 ? "#FFCB6E" : "#3E3A48") + '"/>').join("") + "</g>" +
    '<path d="M150 120V52" stroke="#4A3020" stroke-width="2.4"/><path d="M150 56l-10 3 10 3z" fill="#2E6AA8"/><circle cx="150" cy="48" r="13" fill="url(#' + u + 'h)"/><circle cx="150" cy="48" r="5" fill="none" stroke="#24242C" stroke-width="3.6"/><circle cx="150" cy="48" r="5" fill="none" stroke="#FFD54A" stroke-width="2"/>' +
    '<path d="M150 48L118 70" stroke="#E8DCC0" stroke-width="1.2"/>' +
    '<g transform="translate(114 82) rotate(-28)"><path d="M-2 -18q-8 -2 -14 3l1 3q6 -4 13 -3z" fill="#F2C230"/><path d="M-3 -6l-4 7M2 -6l3 7" stroke="#2E3A55" stroke-width="2.6"/><rect x="-4" y="-17" width="8" height="11" rx="2.5" fill="#D9482B"/><circle cy="-21" r="3.6" fill="#F0C6A0"/><path d="M-3.6 -22a3.8 3.8 0 0 1 7.2 0z" fill="#3A2418"/><path d="M3 -15l6 -4" stroke="#B83C22" stroke-width="2.2"/></g></svg>';
}
const MJ_PEINTRES = {
  /** « choix du jour » : 2 ou 3 gros boutons, un seul toucher */
  choix: {
    carte: (C, E, o) => coqueMJ(C, E, o, "", '<div class="mj-opts">' + (E.options || []).map(x => '<button type="button" class="mj-o" data-mj-opt="' + esc(x.id) + '"' + (x.off ? ' disabled data-off="1"' : "") + '><span class="mj-oi" aria-hidden="true">' + esc(x.ico) + "</span><b>" + esc(x.lib) + "</b><small>" + esc(x.sous || "") + "</small></button>").join("") + "</div>"),
    brancher(el, C, ap) { el.querySelectorAll("[data-mj-opt]").forEach(b => b.addEventListener("click", () => jouerMJ(el, C, { choix: b.dataset.mjOpt }, ap, b))); }
  },
  /** « formulaire » : plusieurs petites questions (groupes de boutons) puis UN bouton qui envoie le tout (un seul geste) */
  formulaire: {
    carte: (C, E, o) => coqueMJ(C, E, o, "", '<div class="mj-form">' + (E.groupes || []).map(g => '<fieldset class="mj-g' + (g.requis ? " requis" : "") + '" data-mj-g="' + esc(g.id) + '"><legend>' + esc(g.titre) + "</legend>" +
        (g.texte ? '<p class="mj-g-txt">' + esc(g.texte) + "</p>" : "") + (g.question ? "<small>" + esc(g.question) + "</small>" : "") +
        '<div class="mj-g-o">' + g.options.map(x => '<button type="button" class="mj-v" data-mj-v="' + esc(x.id) + '" aria-pressed="false">' + esc(x.lib) + "</button>").join("") + "</div></fieldset>").join("") +
      '<button type="button" class="btn acc mj-env" data-mj-env disabled>' + esc(E.bouton || "Valider") + "</button></div>"),
    verifier(el) { const b = el.querySelector("[data-mj-env]"); if (b) b.disabled = [...el.querySelectorAll(".mj-g.requis")].some(g => !g.querySelector('[aria-pressed="true"]')) || !el.querySelector('.mj-g [aria-pressed="true"]'); },
    brancher(el, C, ap) {
      const P = MJ_PEINTRES.formulaire;
      el.querySelectorAll("[data-mj-v]").forEach(b => b.addEventListener("click", () => { if (b.disabled) return; const g = b.closest(".mj-g"), dejaLa = b.getAttribute("aria-pressed") === "true";
        g.querySelectorAll("[data-mj-v]").forEach(x => x.setAttribute("aria-pressed", "false")); if (!dejaLa || g.classList.contains("requis")) b.setAttribute("aria-pressed", "true"); P.verifier(el); }));
      const env = el.querySelector("[data-mj-env]"); if (env) env.addEventListener("click", () => { const R = {};
        el.querySelectorAll(".mj-g").forEach(g => { const v = g.querySelector('[aria-pressed="true"]'); if (v) R[g.dataset.mjG] = v.dataset.mjV; });
        jouerMJ(el, C, { reponses: R }, ap, env); });
      P.verifier(el);
    }
  },
  /** « chasse » : le geste se fait ailleurs dans l'appli (le serveur dit où et envoie le dessin) ; la carte montre la collection */
  chasse: {
    carte(C, E, o) {
      const grille = E.cartes ? '<div class="mj-coll">' + E.cartes.map(c => '<span class="mj-cc' + (c.n ? " a" : "") + (c.rare ? " rare" : "") + '" title="' + esc(c.n ? c.nom : "???") + '"><i aria-hidden="true">' + (c.n ? esc(c.ico) : "?") + "</i><small>" + esc(c.n ? c.nom : c.rare ? "très rare" : "à trouver") + (c.n > 1 ? " ×" + c.n : "") + "</small></span>").join("") + "</div>" : "";
      const act = o.ap && E.chasse ? '<button type="button" class="btn ghost mj-apchasse" data-mj-ap>👀 Aperçu : aujourd\'hui dans l\'onglet « ' + esc(MJ_ONGLETS[E.chasse.onglet] || E.chasse.onglet) + " » : l'attraper</button>" : E.indice ? '<p class="mj-indice">' + esc(E.indice) + "</p>" : "";
      return coqueMJ(C, E, o, grille, act);
    },
    brancher(el, C, ap) { const b = el.querySelector("[data-mj-ap]"); if (b && C.etat.chasse) b.addEventListener("click", () => jouerMJ(el, C, { attraper: 1, onglet: C.etat.chasse.onglet }, ap, b)); }
  }
};
/* v21.42 · le peintre « ver » : un mini-jeu sans geste du jour (v21.64 : en 2D vu du dessus, js/12-ver.js), autant de fois qu'on veut ;
   le serveur garde le meilleur chrono ; la carte montre le tableau, l'objectif commun et le bouton pour lancer la course. */
function verPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "ver" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.ver = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-ver", "data-mj-ver", "🪱"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-ver]"); if (b) b.addEventListener("click", () => { if (!ap && !verPourTous()) return; b.disabled = true;
    chargerJeuVer(() => { b.disabled = false; window.__VER_SANS_ENVOI = !!ap; /* aperçu admin : la course ne part jamais */ window.__VER_C = C; if (window.ouvrirVer) window.ouvrirVer(); }); }); }
};
/* 01/12/2026 · le peintre « hibou » (🦉 février 2027) : comme le ver, pas de geste du jour ; le jeu (js/13-hibou.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur garde la meilleure tournée. Aperçu admin : window.__HIBOU_SANS_ENVOI, rien ne part au serveur. */
function hibouPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "hibou" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.hibou = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-hibou", "data-mj-hibou", "🦉"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-hibou]"); if (b) b.addEventListener("click", () => { if (!ap && !hibouPourTous()) return; b.disabled = true;
    chargerJeuHibou(() => { b.disabled = false; window.__HIBOU_SANS_ENVOI = !!ap; window.__HIBOU_C = C; if (window.ouvrirHibou) window.ouvrirHibou(); }); }); }
};
/* 02/12/2026 · le peintre « croquet » (🦩 mars 2027) : comme le hibou, pas de geste du jour ; le jeu (js/14-croquet.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur garde la meilleure partie. Aperçu admin : window.__CROQUET_SANS_ENVOI, rien ne part au serveur. */
function croquetPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "croquet" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.croquet = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-croquet", "data-mj-croquet", "🦩"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-croquet]"); if (b) b.addEventListener("click", () => { if (!ap && !croquetPourTous()) return; b.disabled = true;
    chargerJeuCroquet(() => { b.disabled = false; window.__CROQUET_SANS_ENVOI = !!ap; window.__CROQUET_C = C; if (window.ouvrirCroquet) window.ouvrirCroquet(); }); }); }
};
/* 02/12/2026 · le peintre « anneau » (💍 avril 2027) : comme le croquet, pas de geste du jour ; le jeu (js/15-anneau.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur garde la plus longue marche. Aperçu admin : window.__ANNEAU_SANS_ENVOI, rien ne part au serveur. */
function anneauPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "anneau" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.anneau = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-anneau", "data-mj-anneau", "💍"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-anneau]"); if (b) b.addEventListener("click", () => { if (!ap && !anneauPourTous()) return; b.disabled = true;
    chargerJeuAnneau(() => { b.disabled = false; window.__ANNEAU_SANS_ENVOI = !!ap; window.__ANNEAU_C = C; if (window.ouvrirAnneau) window.ouvrirAnneau(); }); }); }
};
/* 02/12/2026 · le peintre « montagnes » (🪨 mai 2027) : comme le croquet, pas de geste du jour ; le jeu (js/16-montagnes.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque partie et garde la meilleure. Aperçu admin : window.__MONTAGNES_SANS_ENVOI, rien ne part au serveur. */
function montagnesPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "montagnes" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.montagnes = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-montagnes", "data-mj-montagnes", "🪨"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-montagnes]"); if (b) b.addEventListener("click", () => { if (!ap && !montagnesPourTous()) return; b.disabled = true;
    chargerJeuMontagnes(() => { b.disabled = false; window.__MONTAGNES_SANS_ENVOI = !!ap; window.__MONTAGNES_C = C; if (window.ouvrirMontagnes) window.ouvrirMontagnes(); }); }); }
};
/* 08/12/2026 · le peintre « croiseur » (🚀 juin 2027) : comme les montagnes, pas de geste du jour ; le jeu (js/26-croiseur.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque partie et garde la meilleure. Aperçu admin : window.__CROISEUR_SANS_ENVOI, rien ne part au serveur. */
function croiseurPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "croiseur" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.croiseur = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-croiseur", "data-mj-croiseur", "🚀"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-croiseur]"); if (b) b.addEventListener("click", () => { if (!ap && !croiseurPourTous()) return; b.disabled = true;
    chargerJeuCroiseur(() => { b.disabled = false; window.__CROISEUR_SANS_ENVOI = !!ap; window.__CROISEUR_C = C; if (window.ouvrirCroiseur) window.ouvrirCroiseur(); }); }); }
};
/* 08/12/2026 · le peintre « chocolaterie » (🍬 octobre 2027) : comme la fuite, pas de geste du jour ; le jeu (js/29-chocolaterie.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque partie (gestes + graine du départ) et garde la meilleure. Aperçu admin : window.__CHO_SANS_ENVOI, rien ne part au serveur. */
function chocolateriePourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "chocolaterie" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.chocolaterie = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-chocolaterie", "data-mj-cho", "🍬"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-cho]"); if (b) b.addEventListener("click", () => { if (!ap && !chocolateriePourTous()) return; b.disabled = true;
    chargerJeuChocolaterie(() => { b.disabled = false; window.__CHO_SANS_ENVOI = !!ap; window.__CHO_C = C; if (window.ouvrirChocolaterie) window.ouvrirChocolaterie(); }); }); }
};
/* 08/12/2026 · le peintre « fuite » (🔦 août 2027) : comme le coup de feu, pas de geste du jour ; le jeu (js/28-fuite.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque course (gestes + graine du départ) et garde la plus longue. Aperçu admin : window.__FU_SANS_ENVOI, rien ne part au serveur. */
function fuitePourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "fuite" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.fuite = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-fuite", "data-mj-fuite", "🔦"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-fuite]"); if (b) b.addEventListener("click", () => { if (!ap && !fuitePourTous()) return; b.disabled = true;
    chargerJeuFuite(() => { b.disabled = false; window.__FU_SANS_ENVOI = !!ap; window.__FU_C = C; if (window.ouvrirFuite) window.ouvrirFuite(); }); }); }
};
/* 08/12/2026 · le peintre « grappin » (🪝 novembre 2027) : comme la fuite, pas de geste du jour ; le jeu (js/31-grappin.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque course (ses seuls gestes : le parcours est le même pour tous) et garde la plus longue.
   Aperçu admin : window.__GRP_SANS_ENVOI, rien ne part au serveur. */
function grappinPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "grappin" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.grappin = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-grappin", "data-mj-grappin", "🪝"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-grappin]"); if (b) b.addEventListener("click", () => { if (!ap && !grappinPourTous()) return; b.disabled = true;
    chargerJeuGrappin(() => { b.disabled = false; window.__GRP_SANS_ENVOI = !!ap; window.__GRP_C = C; if (window.ouvrirGrappin) window.ouvrirGrappin(); }); }); }
};
/* 08/12/2026 · le peintre « coupdefeu » (🍳 juillet 2027) : comme le croiseur, pas de geste du jour ; le jeu (js/27-coup-de-feu.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque partie (gestes + graine du départ) et garde la meilleure. Aperçu admin : window.__CF_SANS_ENVOI, rien ne part au serveur. */
function coupdefeuPourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "coupdefeu" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.coupdefeu = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-coupdefeu", "data-mj-coupdefeu", "🍳"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-coupdefeu]"); if (b) b.addEventListener("click", () => { if (!ap && !coupdefeuPourTous()) return; b.disabled = true;
    chargerJeuCoupDeFeu(() => { b.disabled = false; window.__CF_SANS_ENVOI = !!ap; window.__CF_C = C; if (window.ouvrirCoupDeFeu) window.ouvrirCoupDeFeu(); }); }); }
};
/* 08/12/2026 · le peintre « traversee » (⛵ septembre 2027) : comme le coup de feu, pas de geste du jour ; le jeu (js/29-traversee.js, canvas 2D) se charge au toucher,
   rejouable sans limite ; le serveur rejoue chaque partie (gestes + graine du départ) et garde la meilleure. Aperçu admin : window.__TR_SANS_ENVOI, rien ne part au serveur. */
function traverseePourTous() { return !!(MJ && MJ.courant && MJ.courant.type === "traversee" && mjMoisNum() === MJ.courant.mois); }
MJ_PEINTRES.traversee = {
  carte: (C, E, o) => coqueMJ(C, E, o, btnJouerMJ("mj-traversee", "data-mj-traversee", "⛵"), ""),
  brancher(el, C, ap) { const b = el.querySelector("[data-mj-traversee]"); if (b) b.addEventListener("click", () => { if (!ap && !traverseePourTous()) return; b.disabled = true;
    chargerJeuTraversee(() => { b.disabled = false; window.__TR_SANS_ENVOI = !!ap; window.__TR_C = C; if (window.ouvrirTraversee) window.ouvrirTraversee(); }); }); }
};
const MJ_ONGLETS = { classement: "Classement", mois: "Mois", fiche: "Vitrine", trophees: "Podium" };
/* ---------- la chasse : l'objet caché (dessin et texte envoyés par le serveur) posé dans l'onglet tiré pour moi, tant qu'il n'est pas attrapé ---------- */
function poserCacheMJ() {
  const C = MJ && MJ.courant, ch = C && C.type === "chasse" && C.etat && !C.etat.fait && C.etat.chasse, ici = ch && !!document.querySelector('section.view[data-vue="' + ch.onglet + '"]:not([hidden])') && !document.querySelector(".revel, .regles, .tuto");
  let s = document.querySelector(".mj-cache");
  if (!ici) { if (s) s.remove(); return; }
  if (s) return;
  s = document.createElement("button"); s.type = "button"; s.className = "mj-cache"; s.setAttribute("aria-label", ch.aide || "Touche-moi");
  s.style.left = ch.x + "%"; s.style.top = ch.y + "%";
  s.innerHTML = ch.svg || '<span aria-hidden="true">✨</span>';
  document.body.appendChild(s);
  s.addEventListener("click", async () => { if (s.disabled) return; s.disabled = true; s.classList.add("pris");
    const rep = await posterAdmin({ action: "mj", op: "geste", mois: C.mois, geste: { attraper: 1, onglet: ch.onglet } });
    setTimeout(() => s.remove(), reduit ? 0 : 900);
    if (!rep || !rep.ok) { toast(rep && rep.message ? rep.message : "Le serveur ne répond pas : réessaie."); if (rep && rep.erreur !== "reseau") chargerMJ(true); return; }
    MJ_GESTE_T = Date.now(); C.etat = rep.etat; mjChange(); garderMemoireMJ(); toast(rep.message); majPastilleMJ(); poserMJDOM();
    if (window.SONS) try { SONS.klaxon("confettis"); } catch (e) { /* sans son */ } });
}
// toutes les 1,2 s : l'objet caché de la chasse, et la pastille (que d'autres parties de l'appli peuvent redessiner)
setInterval(() => { try { poserCacheMJ(); if (MJ) majPastilleMJ(); } catch (e) { /* jamais bloquant */ } }, 1200);
/* ---------- les décors dessinés (par univers) : seulement des formes ; leurs réglages (a, b, c…) viennent du serveur (« scene ») ---------- */
const MJ_DECORS = {
    silverstone(s, o, u) {
    const m = Math.min(12, s.a || 0), abri = Math.min(15, s.b || 0), w = 8 + m * 2.2, h = 3 + m * 1.5;
    const tas = m ? '<path d="M' + (100 - w) + " 98Q100 " + (98 - h * 2) + " " + (100 + w) + ' 98Z" fill="#E8742A" stroke="#9A3B0C" stroke-width="1"/><path d="M' + (100 - w * .5) + " " + (98 - h * .5) + "Q100 " + (98 - h * 1.4) + " " + (100 + w * .4) + " " + (98 - h * .6) + '" fill="none" stroke="#FFB067" stroke-width="1.4" opacity=".8"/>' +
      '<g class="p1" fill="#FFD08A">' + [0, 1, 2, 3].map(i => '<circle cx="' + (94 + i * 5) + '" cy="' + (82 - h - (i % 2) * 6) + '" r="1.3"/>').join("") + "</g>" : "";
    const lum = []; for (let i = 0; i < abri; i++) lum.push('<circle cx="' + (229 + (i % 5) * 6) + '" cy="' + (70 - Math.floor(i / 5) * 5) + '" r="1.8" fill="#FFB347"/>');
    const dents = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, c = Math.cos(a), si = Math.sin(a); dents.push('<path d="M' + (150 + 12 * c).toFixed(1) + " " + (40 + 7 * si).toFixed(1) + "L" + (150 + 7 * Math.cos(a + .22)).toFixed(1) + " " + (40 + 4 * Math.sin(a + .22)).toFixed(1) + "L" + (150 + 12 * Math.cos(a + .45)).toFixed(1) + " " + (40 + 7 * Math.sin(a + .45)).toFixed(1) + 'Z" fill="#F3E6CF"/>'); }
    const forme3 = '<g class="p3"><path d="M118 124C118 84 128 58 150 46" fill="none" stroke="#6E4B2E" stroke-width="22" stroke-linecap="round"/>' +
      [0, 1, 2, 3, 4].map(i => '<path d="M' + (108 + i * 3) + " " + (114 - i * 15) + "q12 " + (-4 + i) + " 22 " + (-2 - i) + '" fill="none" stroke="#4B3019" stroke-width="2" opacity=".7"/>').join("") +
      '<ellipse cx="150" cy="40" rx="17" ry="10" fill="#7B5A3A" stroke="#4B3019" stroke-width="2"/><ellipse cx="150" cy="40" rx="12" ry="7" fill="#2A160A"/>' + dents.join("") +
      '<path d="M110 106q-14 -8 -30 0M128 104q16 -10 34 -2" fill="none" stroke="#F2C887" stroke-width="2" opacity=".8"/>' +
      (s.e ? '<g class="p4"><path d="M126 66l4 -12 4 12z" fill="#2B2340"/><circle cx="130" cy="51" r="3.2" fill="#2B2340"/><path d="M130 56l10 -10M140 46v16" stroke="#2B2340" stroke-width="1.6"/><path d="M122 60q-10 -4 -18 4" fill="none" stroke="#C9773A" stroke-width="2"/><circle cx="128.6" cy="50.6" r=".7" fill="#4FA3FF"/><circle cx="131.4" cy="50.6" r=".7" fill="#4FA3FF"/></g>' : "") + '</g>';
    return '<svg class="mj-deco mj-d1' + (s.c ? " e1" : "") + (s.e ? " e2" : "") + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120">' +
      '<defs><linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6B76B"/><stop offset="1" stop-color="#F9DDA4"/></linearGradient>' +
      '<linearGradient id="' + u + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9A85A"/><stop offset="1" stop-color="#B86A2C"/></linearGradient></defs>' +
      '<rect width="320" height="120" rx="12" fill="url(#' + u + 'c)"/><circle cx="58" cy="34" r="16" fill="#FFF1C9" opacity=".9"/><circle cx="84" cy="24" r="7" fill="#FFF1C9" opacity=".6"/>' +
      '<path d="M0 74Q50 52 110 70T220 62T320 70V120H0Z" fill="#E2A15B"/>' + (s.d ? forme3 : "") +
      '<g class="p5"><path d="M0 92Q60 76 130 92T260 86T320 92V120H0Z" fill="url(#' + u + 's)"/>' + tas + "</g>" +
      '<path d="M206 100L214 56 238 44 262 52 272 100Z" fill="#8A5530" stroke="#5B3418" stroke-width="1.5"/><path d="M231 100V80Q239 71 247 80V100Z" fill="#2E1A0C"/><g class="p2">' + lum.join("") + "</g>" +
      (s.c ? '<g class="p6" fill="none" stroke="#7A4A1E" stroke-width="1.4" opacity=".6"><path d="M30 106q8 -4 16 0t16 0"/><path d="M150 112q8 -4 16 0t16 0"/><path d="M280 110q8 -4 16 0t16 0"/></g>' : "") + "</svg>";
  },
    djeddah(s, o, u) {
    const n = Math.min(6, s.a || 0), lettres = [];
    for (let i = 0; i < n; i++) lettres.push('<g transform="translate(' + (150 + i * 22) + " " + (30 + (i % 2) * 14) + ") rotate(" + (i % 2 ? 8 : -8) + ')"><rect width="16" height="11" rx="1.5" fill="#F7EFD8" stroke="#8A6A3A" stroke-width=".8"/><path d="M0 0L8 6 16 0" fill="none" stroke="#8A6A3A" stroke-width=".8"/></g>');
    const oiseau = (x, y, k) => '<g transform="translate(' + x + " " + y + ") scale(" + k + ')"><ellipse cx="0" cy="0" rx="7" ry="9" fill="#C9B79C" stroke="#5B4A33" stroke-width="1"/><circle cx="-2.6" cy="-3" r="2.4" fill="#FFF7DA"/><circle cx="2.6" cy="-3" r="2.4" fill="#FFF7DA"/><circle cx="-2.6" cy="-3" r="1" fill="#1A1208"/><circle cx="2.6" cy="-3" r="1" fill="#1A1208"/><path d="M-1 0L0 2 1 0Z" fill="#E8A23A"/><path d="M-7 -1Q-13 4 -9 9M7 -1Q13 4 9 9" fill="none" stroke="#5B4A33" stroke-width="1.2"/></g>';
    return '<svg class="mj-deco mj-d2' + (s.b ? " e1" : "") + '" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2347"/><stop offset="1" stop-color="#3E3F73"/></linearGradient></defs>' +
      '<rect width="320" height="120" rx="12" fill="url(#' + u + 'n)"/>' + [[30, 20], [80, 12], [260, 18], [300, 40], [120, 30], [210, 10]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.2" fill="#FFF6D0"/>').join("") +
      '<circle cx="272" cy="28" r="11" fill="#F6EBC4"/><circle cx="277" cy="25" r="10" fill="url(#' + u + 'n)"/>' +
      '<path d="M0 120V96Q80 84 160 92T320 90V120Z" fill="#20283F"/>' +
      '<g fill="#2B2F4E" stroke="#151A33" stroke-width="1"><path d="M30 96V54H44V46H50V54H62V40L69 26 76 40V96Z"/><path d="M76 96V62H112V96Z"/><path d="M112 96V48L120 34 128 48V96Z"/></g>' +
      '<g fill="#FFD27A">' + [[38, 62], [52, 66], [66, 50], [88, 72], [100, 72], [117, 58]].map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="4" height="6" rx="1"/>').join("") + "</g>" +
      oiseau(132, 60, 1.1) + '<g class="p1">' + oiseau(214, 56, .8) + "</g>" + '<g class="p2">' + lettres.join("") + "</g>" +
      (s.b ? '<circle class="p3" cx="300" cy="96" r="9" fill="#E8B04A" stroke="#7A4A0C" stroke-width="1.5"/>' : "") + "</svg>";
  },
    melbourne(s, o, u) {
    if (s.croquet) return decorCroquet(s, u);   // 🦩 mars 2027 : le jardin de la Reine (paliers : roses repeintes, couronne perdue)
    const k = Math.min(10, s.a || 0), op = s.b ? 1 : 0.15 + k * 0.06;
    return '<svg class="mj-deco mj-d3' + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6F5"/><stop offset="1" stop-color="#EAF7E8"/></linearGradient></defs>' +
      '<rect width="320" height="120" rx="12" fill="url(#' + u + 'c)"/><path d="M0 120V92Q100 82 200 90T320 88V120Z" fill="#8CCB6E"/>' +
      '<path d="M236 96V52" stroke="#7A5232" stroke-width="10" stroke-linecap="round"/><circle cx="236" cy="40" r="30" fill="#5FAE58"/><circle cx="214" cy="52" r="18" fill="#6DBB5E"/><circle cx="258" cy="50" r="18" fill="#6DBB5E"/>' +
      '<g class="p1" opacity="' + op.toFixed(2) + '"><path d="M218 40Q236 56 254 40Q236 48 218 40Z" fill="#F3E9FF" stroke="#7B3FB8" stroke-width="1.6"/><circle cx="226" cy="30" r="3" fill="#C9F24E"/><circle cx="246" cy="30" r="3" fill="#C9F24E"/>' +
      (s.b ? '<path d="M212 22L218 10 224 22M248 22L254 10 260 22" fill="#B58AD6" stroke="#7B3FB8" stroke-width="1"/>' : "") + "</g>" +
      '<rect x="30" y="80" width="130" height="8" rx="3" fill="#FFFFFF" stroke="#C9A2C9"/><path d="M40 88V100M150 88V100" stroke="#8A6A3A" stroke-width="3"/>' +
      '<g transform="translate(60 66)"><path d="M0 14H22L19 0H3Z" fill="#E86A92" stroke="#A33D63"/><path d="M22 4Q30 6 22 11" fill="none" stroke="#A33D63" stroke-width="2"/></g>' +
      '<g transform="translate(104 70)"><path d="M0 10H14L12 0H2Z" fill="#7FB7E8" stroke="#3D6E9B"/></g>' +
      '<g transform="translate(126 54)"><rect x="0" y="12" width="20" height="14" rx="2" fill="#3B2A4A"/><rect x="-4" y="24" width="28" height="3" rx="1.5" fill="#3B2A4A"/><rect x="0" y="16" width="20" height="3" fill="#E86A92"/></g>' + "</svg>";
  }
,
    suzuka(s, o, u) {
    if (s.anneau) return decorAnneau(s, u);   // 💍 avril 2027 : la terre de cendres (paliers : l'aube se lève, l'Œil se fêle, la montagne s'embrase)
    const nuit = !!s.a;
    return '<svg class="mj-deco mj-d4' + (s.b ? " e1" : "") + '" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (nuit ? "#1A1220" : "#5B2A2A") + '"/><stop offset="1" stop-color="' + (nuit ? "#3A2230" : "#D9774A") + '"/></linearGradient>' +
      '<radialGradient id="' + u + 'a"><stop offset="0" stop-color="#FFE38A"/><stop offset=".6" stop-color="#F2A93B"/><stop offset="1" stop-color="#F2A93B" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="320" height="120" rx="12" fill="url(#' + u + 'c)"/><path d="M150 120L210 30 222 34 236 26 300 120Z" fill="#2B1A18"/><path d="M208 34Q222 18 238 28" fill="none" stroke="#FF6A2B" stroke-width="3" opacity=".8"/>' +
      '<path d="M0 120V96Q60 86 120 100T320 98V120Z" fill="#1E1412"/>' +
      '<g class="p1"><path d="M60 100V44L66 30 72 44V100Z" fill="#141010"/>' + (s.c || s.d >= 2 ? '<ellipse class="p2" cx="66" cy="24" rx="9" ry="4" fill="#FF5A1F"/><ellipse cx="66" cy="24" rx="1.6" ry="3.6" fill="#1A0A05"/>' : "") + "</g>" +
      (nuit ? [0, 1, 2].map(i => '<path class="p3" d="M' + (110 + i * 34) + " " + (30 + (i % 2) * 10) + 'l10 -6 10 6 -10 2z" fill="#0A0608"/>').join("") :
        '<g class="p4"><circle cx="128" cy="72" r="22" fill="url(#' + u + 'a)" opacity="' + (s.b ? 0.9 : 0.4) + '"/><ellipse cx="128" cy="72" rx="13" ry="10" fill="none" stroke="#F7CF55" stroke-width="4"/><ellipse cx="128" cy="72" rx="13" ry="10" fill="none" stroke="#FFF3B8" stroke-width="1" stroke-dasharray="2 3"/></g>') + "</svg>";
  },
    miami(s, o, u) {
    if (s.montagnes) return decorMontagnes(s, u);   // 🪨 mai 2027 : les montagnes flottantes (paliers : forêt illuminée, grands oiseaux, l'arbre qui brille)
    const br = s.a || [0, 0, 0], zones = [[160, 98, 34, 10], [160, 62, 14, 30], [160, 30, 52, 22]];
    return '<svg class="mj-deco mj-d5' + (s.b ? " e1" : "") + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><defs><radialGradient id="' + u + 'g"><stop offset="0" stop-color="#7CF7FF"/><stop offset="1" stop-color="#7CF7FF" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="320" height="120" rx="12" fill="#0B1630"/>' + [[30, 20], [70, 40], [260, 16], [290, 52], [230, 34]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.2" fill="#BFF6FF"/>').join("") +
      '<path d="M0 120V102Q80 92 160 100T320 100V120Z" fill="#12263F"/><path d="M152 110V40M168 110V40" stroke="#3A2A4A" stroke-width="10"/><path d="M160 46Q120 20 96 34M160 46Q200 20 224 34M160 60Q126 50 110 62M160 60Q194 50 210 62" fill="none" stroke="#3A2A4A" stroke-width="5"/>' +
      zones.map(([x, y, rx, ry], i) => '<ellipse class="p1' + (s.c === i ? " on" : "") + '" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + u + 'g)" opacity="' + (0.15 + 0.85 * Math.max(0, Math.min(1, br[i] || 0))).toFixed(2) + '"/>').join("") +
      '<g fill="#B7FFF2">' + Array.from({ length: 14 }, (_, k) => '<path d="M' + (96 + (k * 37) % 128) + " " + (24 + (k * 23) % 60) + 'v6" stroke="#B7FFF2" stroke-width="1" opacity=".7"/>').join("") + "</g>" +
      (s.c >= 0 ? '<path class="p2" d="M' + [254, 182, 270][s.c] + " " + [104, 64, 34][s.c] + 'q-8 -10 0 -20q8 10 0 20z" fill="#FF7A2B"/>' : "") + "</svg>";
  },
    montreal(s, o, u) {
    if (s.croiseur) return decorCroiseur(s, u);   // 🚀 juin 2027 : le croiseur vu d'en dessous (sa couleur change à chaque blindage tombé, il se fend au 4e)
    const c = s.a === 2 ? "#FF3B3B" : s.a === 1 ? "#3BA8FF" : "#C9D2DE";
    return '<svg class="mj-deco mj-d6' + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><rect width="320" height="120" rx="12" fill="#090C14"/>' +
      [[40, 30], [90, 14], [250, 22], [290, 60], [200, 12], [130, 40]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1" fill="#DDE6FF"/>').join("") +
      '<rect x="0" y="96" width="320" height="6" fill="#2A3040"/><g fill="#FF3B3B">' + [30, 90, 230, 290].map(x => '<circle cx="' + x + '" cy="99" r="1.6"/>').join("") + "</g>" +
      '<g class="p1"><path d="M100 96L196 22" stroke="' + c + '" stroke-width="5" stroke-linecap="round" filter="drop-shadow(0 0 4px ' + c + ')"/><path d="M100 96L196 22" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><rect x="88" y="94" width="18" height="6" rx="2" fill="#9AA4B2" transform="rotate(-38 97 97)"/></g>' +
      '<g class="p2"><path d="M220 96L124 22" stroke="#FF3B3B" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M220 96L124 22" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><rect x="214" y="94" width="18" height="6" rx="2" fill="#5A6270" transform="rotate(38 223 97)"/></g>' +
      '<circle cx="160" cy="50" r="6" fill="#FFFFFF" opacity=".85"/></svg>';
  },
    bahrein(s, o, u) {
    if (s.coupdefeu) return decorCoupDeFeu(s, u);   // 🍳 juillet 2027 : la cuisine du coup de feu (les étoiles du guide s'allument à chaque palier, la toque d'or au 4e)
    return '<svg class="mj-deco mj-d7' + (s.a ? " e1" : "") + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><rect width="320" height="120" rx="12" fill="#F6E9D2"/>' +
      '<path d="M0 0H320V18H0Z" fill="#2A5DB0"/><path d="M0 18H320" stroke="#fff" stroke-width="2" stroke-dasharray="10 10"/><rect x="0" y="86" width="320" height="34" fill="#8A5A2B"/>' +
      [70, 160, 250].map((x, i) => '<g class="p1' + (s.b === i ? " on" : "") + '"><ellipse cx="' + x + '" cy="80" rx="30" ry="8" fill="#FFFFFF" stroke="#BFA27A"/><path d="M' + (x - 18) + " 78Q" + x + " " + (52 - i * 4) + " " + (x + 18) + ' 78Z" fill="' + ["#D62839", "#F2B705", "#3F8F3A"][i] + '"/>' + (s.b === i ? '<path d="M' + (x - 6) + ' 40l6 -8 6 8z" fill="#2A5DB0"/>' : "") + "</g>").join("") +
      '<g class="p2"><path d="M290 60v-14q-8 -2 -6 -10 2 -8 10 -6 4 -8 12 -4 8 -2 8 8 6 4 0 12v14z" fill="#FFFFFF" stroke="#8A8A8A"/><ellipse cx="296" cy="66" rx="9" ry="7" fill="#9AA3AE"/></g>' +
      (s.a ? '<g class="p3"><rect x="16" y="34" width="22" height="46" rx="4" fill="#1A1A2A"/><circle cx="27" cy="28" r="8" fill="#E8D9C4"/><path d="M19 22h16" stroke="#1A1A2A" stroke-width="3"/></g>' : "") + "</svg>";
  },
    spa(s, o, u) {
    if (s.fuite) return decorFuite(s, u);   // 🔦 août 2027 : la rue de la fuite (un lampadaire se rallume à chaque palier, toute la ville au 4e)
    const c = ["#FF3B3B", "#3BD16F", "#3B8BFF"];
    return '<svg class="mj-deco mj-d8' + (s.a ? " e1" : "") + '" viewBox="0 0 320 120"><rect width="320" height="120" rx="12" fill="#2A1E1A"/><rect x="0" y="0" width="320" height="60" fill="#4A3426"/>' +
      '<path d="M10 22Q160 46 310 22" fill="none" stroke="#1A1A1A" stroke-width="1.6"/>' + Array.from({ length: 12 }, (_, i) => { const x = 22 + i * 25, y = 22 + Math.sin((i + .5) / 12 * Math.PI) * 13;
        return '<circle class="p1' + (i % 3 === s.b ? " on" : "") + '" cx="' + x + '" cy="' + (y + 4) + '" r="4.5" fill="' + c[i % 3] + '" opacity="' + (i % 3 === s.b ? 1 : .35) + '"/>'; }).join("") +
      '<path d="M0 120V90Q80 80 160 92T320 88V120Z" fill="#170F14"/><path class="p2" d="M150 120Q160 98 156 86Q170 96 168 120Z" fill="#B8203A" opacity=".8"/>' +
      (s.a ? '<g class="p3" stroke="#4A6B3A" stroke-width="2" fill="none"><path d="M120 120q10 -20 30 -18"/><path d="M200 120q-12 -16 -36 -14"/></g>' : "") + "</svg>";
  },
    singapour(s, o, u) { return decorChocolaterie(s, u); },   // 🍬 octobre 2027 : l'atelier de la chaîne (une étagère de la vitrine se remplit à chaque palier)
    lasvegas(s, o, u) {
    if (s.traversee) return decorTraversee(s, u);   // ⛵ septembre 2027 : la galère de la traversée (une bande dorée sur la voile à chaque palier, toute d'or au 4e)
    const x = 30 + Math.min(1, (s.a || 0) / (s.b || 26)) * 236;
    return '<svg class="mj-deco mj-d9' + (s.c ? " e1" : "") + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><defs><linearGradient id="' + u + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FC8F0"/><stop offset=".55" stop-color="#2E7DB8"/><stop offset="1" stop-color="#14466E"/></linearGradient></defs>' +
      '<rect width="320" height="120" rx="12" fill="url(#' + u + 'm)"/><path d="M276 70Q290 44 314 52V120H276Z" fill="#C9A86A"/><path d="M286 58h8v-8h4v8h6" stroke="#F4EBD6" stroke-width="2" fill="none"/>' +
      '<path d="M10 80q10 -4 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#BFE6F8" stroke-width="1.4" opacity=".7"/>' +
      '<path d="M20 86H266" stroke="#F4EBD6" stroke-width="1" stroke-dasharray="2 6" opacity=".7"/>' +
      '<g class="p1" transform="translate(' + x.toFixed(1) + ' 66)"><path d="M-14 12H14L9 20H-9Z" fill="#7A4A22"/><path d="M0 12V-12" stroke="#5A3A1A" stroke-width="2"/><path d="M1 -10Q14 -2 1 8Z" fill="#F4EBD6"/><path d="M-1 -8Q-10 -2 -1 6Z" fill="#E8DCC8"/></g>' +
      (s.c ? '<g fill="#F7CF55" opacity=".8">' + [100, 140, 180].map(x2 => '<path d="M' + x2 + ' 50q4 -8 8 0t8 0"/>').join("") + "</g>" : "") + "</svg>";
  },
    interlagos(s, o, u) {
    if (s.grappin) return decorGrappin(s, u);   // 🪝 novembre 2027 : le grand Mur et sa brèche (un pan rebouché à chaque palier, le Mur pavoisé au 4e)
    const f =Math.min(12, s.a || 0), fis = [];
    for (let i = 0; i < f; i++) fis.push('<path d="M' + (40 + (i * 53) % 240) + " " + (40 + (i * 17) % 30) + "l6 8 -4 6 7 10" + '" stroke="#2A1A14" stroke-width="1.6" fill="none"/>');
    return '<svg class="mj-deco mj-d11' + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><rect width="320" height="120" rx="12" fill="#C9B8A2"/>' +
      '<rect x="10" y="30" width="300" height="80" fill="#9A8A74" stroke="#5A4A3A"/>' + Array.from({ length: 5 }, (_, r) => '<path d="M10 ' + (46 + r * 16) + 'H310" stroke="#7A6A54" stroke-width="1"/>').join("") +
      [70, 160, 250].map((x, i) => '<g><path d="M' + (x - 16) + " 110V78Q" + x + " 62 " + (x + 16) + ' 78V110Z" fill="#3A2E26"/><circle cx="' + x + '" cy="95" r="' + (2 + i) + '" fill="#E8DCC8"/></g>').join("") +
      fis.join("") + '<path class="p1" d="M290 30q-6 -24 6 -26q12 2 6 26z" fill="#C98A6A" opacity=".8"/><path d="M14 22l8 -10 8 10" stroke="#2A5A3A" stroke-width="3" fill="none"/></svg>';
  },
    monza(s, o, u) {
    const R = s.a || [], ico = ["🏜️", "🏰", "🎩", "💍", "🌿", "🌌", "🐀", "🔦", "🌊", "🍫", "🧱"];
    return '<svg class="mj-deco mj-d12' + (o.message && s.anim ? " a-" + esc(s.anim) : "") + '" viewBox="0 0 320 120"><rect width="320" height="120" rx="12" fill="#120A24"/>' +
      ico.map((e, i) => { const a = i / 11 * Math.PI * 2 - Math.PI / 2, x = 160 + Math.cos(a) * 118, y = 60 + Math.sin(a) * 44, on = R.includes(i);
        return '<g class="p1' + (on ? " on" : "") + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11" fill="' + (on ? "#F7A83B" : "#2A1E4A") + '" stroke="#F7A83B" stroke-width="' + (on ? 2 : .8) + '" opacity="' + (on ? 1 : .6) + '"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" style="font-size:10px" opacity="' + (on ? 1 : .45) + '">' + e + "</text></g>"; }).join("") +
      '<circle class="p2" cx="160" cy="60" r="22" fill="none" stroke="#F7A83B" stroke-width="3" stroke-dasharray="6 4"/><circle cx="160" cy="60" r="14" fill="#3A1E6A"/></svg>';
  }
};

/* ---------- révélation animée du 1er du mois (une fois), puis cérémonie de fin (une fois) ---------- */
let MJ_ATTENTE = 0;
function annoncesMJ() {
  if (!MJ) return;
  if (typeof f1Actif === "function" && f1Actif()) { f1AnnoncesMJ(); return; }   // 📬 2027 : la file du 1er (js/26-file-du-1er.js)
  // une autre fenêtre est ouverte (révélation de la saison, règles, tuto…) : on attend qu'elle se ferme (au plus 10 min)
  if (document.querySelector(".revel, .regles, .tuto, .ba")) { if (++MJ_ATTENTE < 200) setTimeout(annoncesMJ, 3000); return; }
  MJ_ATTENTE = 0;
  const ecart = (a, b) => (Math.floor(a / 100) * 12 + a % 100) - (Math.floor(b / 100) * 12 + b % 100);   // en mois (décembre 2027 → janvier 2028 = 1)
  const r = (MJ.finis || []).slice().reverse().find(x => !stock.get("versus.mjFin." + x.mois) && ecart(mjMoisNum(), x.mois) <= 2);
  if (r) return ceremonieMJ(r, false, () => setTimeout(annoncesMJ, 400));
  // v20.62 : les nouvelles règles puis l'affichette du mois (piège ou règle spéciale) passent avant la révélation du mini-jeu
  if (typeof nouveautesAVoir === "function" && nouveautesAVoir().length && stock.get("versus.tuto1")) { if (++MJ_ATTENTE < 200) setTimeout(annoncesMJ, 3000); return; }
  const P = typeof piegeDuMoisAVoir === "function" ? piegeDuMoisAVoir() : null;
  if (P) return ouvrirPiegeDuMois(P, () => setTimeout(annoncesMJ, 400));
  const C = MJ.courant;
  if (C && !stock.get("versus.mjRev." + C.mois)) revelationMJ(C, false);
}
/** 📬 la file du 1er : la cérémonie du mois passé est dans le bilan des jeux ; une plus ancienne (pas vue) garde sa fenêtre ;
 *  le grand jeu du nouveau mois s'annonce dans l'affichette, ou seul s'il arrive après elle (ou le 1/1, après la révélation de la saison) */
function f1AnnoncesMJ() {
  const ecart = (a, b) => (Math.floor(a / 100) * 12 + a % 100) - (Math.floor(b / 100) * 12 + b % 100);
  (MJ.finis || []).forEach(r => { if (stock.get("versus.mjFin." + r.mois) || ecart(mjMoisNum(), r.mois) > 2 || f1DansBilan(r.mois)) return;
    f1Inscrire("mjfin-" + r.mois, 29, () => { if (stock.get("versus.mjFin." + r.mois)) return false; ceremonieMJ(r, false); }); });
  const C = MJ.courant;
  if (C && !stock.get("versus.mjRev." + C.mois)) f1Inscrire("mjrev-" + C.mois, 45, () => { if (stock.get("versus.mjRev." + C.mois)) return false; revelationMJ(C, false); });
  f1Calculer();
}
/** les mini-jeux qu'on rejoue autant qu'on veut (la meilleure partie compte) : pas de « geste par jour » */
const MJ_REJOUABLES = ["grappin", "chocolaterie", "fuite", "traversee", "coupdefeu", "croiseur", "montagnes", "croquet", "hibou", "anneau", "ver"];
/** 🎮 08/12/2026 (Théo) : les grands jeux de 2027 donnent des points au classement des jeux (à part du championnat de la Bourse) */
const MJ_PTS_JX = "Au classement des jeux 🎮 : 5·3·2·1 aux 4 premiers.";
/** 08/12/2026 (Théo) : « moins long et clair, plus de détails mais cachés ». Coupes faites ici, sur les textes du serveur (jamais modifiés) */
function phrasesMJ(t) { return String(t || "").trim().split(/(?<=[.!?])\s+(?=[A-ZÀ-ÝŒ«])/); }
/** « Ensemble » : la 1re phrase ; si elle reste longue, sans les parenthèses (« (soit 5 400 en tout à 5) ») */
function ensembleCourtMJ(t) { let p = phrasesMJ(String(t || "").replace(/^Ensemble : /, ""))[0] || ""; if (p.length > 110) p = p.replace(/\s*\([^()]*\)/g, "").replace(/\s+([,.:])/g, "$1"); return p; }
/** le geste : la 1re ligne de la règle, réduite à sa 1re phrase si elle est longue */
function gesteCourtMJ(t) { t = String(t || ""); return t.length <= 120 ? t : phrasesMJ(t)[0]; }
/** la récompense : la phrase du meilleur (surnom, plaque), sans les paliers ni le classement des jeux (redit plus bas) */
function gainCourtMJ(t) { const L = phrasesMJ(t).filter(x => !/^Au classement des jeux/.test(x)); return (L.find(x => /surnom/.test(x) && x.length <= 140) || L[0] || "").replace(/\s*\([^()]*\)/g, "").replace(/\s+([,.:])/g, "$1"); }
/** l'accroche : sa 1re phrase (le reste est en tête du repli) */
function accrocheCourteMJ(t) { return phrasesMJ(t)[0] || ""; }
/** le repli commun « 📖 Toute la règle » (classe .regle-plus, versus.css) : la règle numérotée, « Ensemble » et la récompense en entier */
function repliRegleMJ(K) {
  if (!(K.regle || []).length && !K.ensemble && !K.recompense) return "";
  const ac = String(K.accroche || "").trim();
  return '<details class="regle-plus mj-rv-plus"><summary>📖 Toute la règle</summary>' + (ac && ac !== accrocheCourteMJ(ac) ? "<p><i>" + esc(ac) + "</i></p>" : "") + ((K.regle || []).length ? '<ol class="mj-rv-regle">' + K.regle.map(l => "<li>" + esc(l) + "</li>").join("") + "</ol>" : "") +
    (K.ensemble ? "<p><b>🤝 Ensemble :</b> " + esc(K.ensemble.replace(/^Ensemble : /, "")) + "</p>" : "") + (K.recompense ? "<p><b>🏆 Récompenses :</b> " + esc(K.recompense) + "</p>" : "") + "</details>";
}
/** 🏆 (Théo, 08/12/2026) « plus précis sur la récompense, avec un floutage comme pour Noël » (modèle : htmlRoiFlou, js/10-avent.js).
 *  Le bloc « À gagner » du mois RÉVÉLÉ seulement (C.recompense, jamais un autre mois) : à gauche, le meilleur du mois (surnom en clair,
 *  la plaque d'écurie FLOUE posée sous TON pilote, son nom en clair) ; à droite, tout le monde si l'objectif commun est atteint (trophée flou + nom).
 *  Le flou (CSS statique, petite image, sans animation) se lève à la cérémonie de fin du mois (ceremonieMJ, inchangée).
 *  carte = version de la page Course (plus serrée) ; ap = aperçu admin (le pilote reste celui de l'admin). "" si le mois n'a pas de récompense. */
function htmlGainMJ(C, carte) {
  const R = (C && C.recompense) || {}, ob = Array.isArray(R.objet) && typeof ITEMS !== "undefined" && ITEMS[R.objet[0]] && ITEMS[R.objet[0]][R.objet[1]] ? R.objet : null, tr = R.trophee && R.trophee.nom ? R.trophee : null;
  if (!R.titre && !ob && !tr) return "";   // (pas de bloc pour un mois sans récompense annoncée)
  let pil = "", nomOb = "";
  if (ob) try { const noms = (D && D.personnes || []).map(p => p.nom), m = typeof moiVrai === "function" ? moiVrai() : null, nom = m && noms.includes(m) ? m : noms[0] || "";
    const eq = nom && typeof equipDe === "function" ? equipDe(nom) : {}, e = Object.assign({}, eq, { [ob[0]]: ob[1], vignette: true });
    nomOb = (ob[0] === "plaque" ? "plaque" : ((typeof SLOTS !== "undefined" && SLOTS.find(x => x[0] === ob[0])) || [0, "objet"])[1].toLowerCase()) + " « " + ITEMS[ob[0]][ob[1]] + " »";
    pil = (ob[0] === "plaque" ? avatar(nom, e) : "") + (ob[0] === "livree" ? svgVoiture({ nom, e: Object.assign({}, e, { trainee: "" }) }) : vignetteItem(ob[0], ob[1], nom, e)); }   // la livrée : le dessin 2D (léger), jamais la photo 3D
  catch (er) { pil = ""; }
  const cel = (k, qui, img, gros, sous) => '<div class="mj-gn-o ' + k + '"><small class="mj-gn-q">' + qui + "</small>" + (img ? '<span class="mj-gn-i" aria-hidden="true">' + img + "</span>" : "") + "<b>" + gros + "</b>" + (sous && !carte ? "<small>" + sous + "</small>" : "") + "</div>";   // v24.93 : sur la fiche, le nom suffit (le détail est dans 📖 et l'aria-label)
  // ⭐ B (Théo, 16/12/2026) : + l'objet principal du monde en or (MJ_OR, js/3-podium.js), flou lui aussi jusqu'à la fin du mois
  let orImg = "", orNom = ""; try { const k = typeof MJ_OR !== "undefined" ? MJ_OR[Number(C.mois)] : null;
    if (k && ITEMS[k[0]] && ITEMS[k[0]][k[1]]) { const noms = (D && D.personnes || []).map(p => p.nom), m = typeof moiVrai === "function" ? moiVrai() : null, nom = m && noms.includes(m) ? m : noms[0] || "", eq = nom ? equipDe(nom) : {};
      const e = Object.assign({}, eq, { [k[0]]: k[1], teintes: Object.assign({}, eq.teintes || {}, { [k[0]]: "or" }), vignette: true });
      orImg = k[0] === "livree" ? svgVoiture({ nom, e: Object.assign({}, e, { trainee: "" }) }) : vignetteItem(k[0], k[1], nom, e); orNom = ITEMS[k[0]][k[1]] + " en or"; } } catch (er) { orImg = ""; orNom = ""; }
  const g = R.titre || ob ? cel("mj-gn-m", "🥇 Le meilleur du mois", pil + orImg, R.titre ? "« " + esc(R.titre) + " »" : esc(nomOb), (R.titre ? (ob ? "+ " + esc(nomOb) : "le surnom du mois") : "") + (orNom ? (R.titre || ob ? " + " : "") + esc(orNom) : "")) : "";
  // 🎁 (Théo, 09/12/2026) les objets du monde du mois (TROPHEES_MONDES, gagnés avec l'objectif commun) : dans la même image floue que le trophée, noms en clair
  let mo = null; try { mo = Number(C.mois) >= 202701 && typeof TROPHEES_MONDES !== "undefined" ? TROPHEES_MONDES.find(z => z.mois === Number(C.mois) % 100) || null : null; } catch (er) { mo = null; }
  const moL = mo ? mo.gain.filter(([s, i]) => typeof ITEMS !== "undefined" && ITEMS[s] && ITEMS[s][i] && (typeof objetRetire !== "function" || !objetRetire(s, i))) : [];
  const moImg = moL.length && typeof svgObjet === "function" ? moL.map(([s, i]) => svgObjet(s, i, 28)).join("") : "", moNoms = moL.length && typeof libGains === "function" ? libGains(moL) : "";
  const t = tr || moL.length ? cel("mj-gn-t", "🤝 Tous ensemble", (tr ? '<span class="mj-gn-tro">' + esc(tr.ico || "🏆") + "</span>" : "") + moImg, tr ? "Trophée « " + esc(tr.nom) + " »" : esc(moNoms), "si l'objectif commun est atteint" + (Number(C.mois) >= 202701 ? " et que tu y as contribué" : "") + (tr && moL.length ? " · + " + moL.length + " objet" + (moL.length > 1 ? "s" : "") + " du monde" : "")) : "";   // la révélation tient sur un écran (Théo, 08/12) : les noms sont dans l'aria-label et dans 🗺️ Mondes
  const lab = "À gagner : " + (R.titre ? "le surnom « " + R.titre + " »" + (ob ? " et la " + nomOb : "") + (orNom ? " et « " + orNom + " »" : "") + " pour le meilleur du mois" : nomOb ? "la " + nomOb + (orNom ? " et « " + orNom + " »" : "") + " pour le meilleur du mois" : "") + (tr ? (R.titre || ob ? " ; " : "") + "le trophée « " + tr.nom + " » " + tropheeQuiMJ(C.mois) + " si l'objectif commun est atteint" : "") + (moNoms ? (R.titre || ob || tr ? " ; " : "") + "les objets du monde " + tropheeQuiMJ(C.mois) + " : " + moNoms.replace(/ /g, " ") : "") + ". Aperçu flou jusqu'à la fin du mois.";
  return '<div class="mj-gain' + (carte ? " mj-gain-c" : "") + '" role="group" aria-label="' + esc(lab) + '" data-mj-gain><b class="mj-gn-h">🏆 À gagner</b><div class="mj-gn-l">' + g + t + "</div></div>";
}
function revelationMJ(C, relire, exemple) {
  const K = C.contenu || {}, m = (typeof MOIS_L !== "undefined" ? MOIS_L : MJ_MOIS_NOMS)[C.mois % 100 - 1] || "";   // le mois en entier (« janvier »)
  const o = document.createElement("div"); o.className = "revel mj-rev" + (reduit ? " reduit" : "") + (relire ? " relire" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le grand jeu du mois");
  o.innerHTML = '<div class="rv-c mj-rv-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">🎮 Le grand jeu ' + esc(typeof deMois === "function" ? deMois(m) : "de " + m) + (exemple ? " · aperçu" : "") + "</span>" +
    '<div class="mj-rv-ico" aria-hidden="true">' + esc(K.ico || "🎮") + "</div><h3>" + esc(K.titre || "") + '</h3><p class="cbo-grave">' + esc(accrocheCourteMJ(K.accroche)) + "</p>" +
    // en haut, les deux buts en une ligne chacun (relecture jeu-joueur, 25/11) : le sien (le meilleur du mois) et celui du groupe (l'objectif commun)
    // 08/12/2026 (Théo) : la révélation tient sur un écran ; le détail (règle numérotée, « Ensemble » et récompense complets) dans le repli « 📖 Toute la règle »
    (K.but || K.ensemble || (K.regle || []).length ? '<div class="mj-rv-buts">' + (K.but ? '<p><b>🎯 Ton but :</b> ' + esc(K.but.replace(/^Ton but : /, "")) + "</p>" : "") +
      ((K.regle || [])[0] ? '<p class="mj-rv-geste"><b>👆 Comment on joue :</b> ' + esc(gesteCourtMJ(K.regle[0])) + "</p>" : "") +
      (K.ensemble ? '<p class="mj-rv-ens"><b>🤝 Ensemble :</b> ' + esc(ensembleCourtMJ(K.ensemble)) + "</p>" : "") + "</div>" : "") +
    // 08/12/2026 (Théo) : « plus précis sur la récompense, avec un floutage comme pour Noël » : surnom, plaque floue sur ton pilote, trophée flou (htmlGainMJ) ; sinon la phrase courte
    (htmlGainMJ(C) || (K.recompense ? '<p class="mj-rv-gain">🏆 <b>À gagner :</b> ' + esc(gainCourtMJ(K.recompense)) + "</p>" : "")) +
    '<p class="cbo-flair">' + (MJ_REJOUABLES.indexOf(C.type) >= 0 ? "Rejoue autant que tu veux : ta meilleure partie compte. " : "Un geste par jour, sur la page Course. ") + (Number(C.mois) >= 202701 ? MJ_PTS_JX : "Aucun point au championnat.") + '</p>' + (typeof incLigneRegle === "function" ? incLigneRegle(C.mois) : "") + repliRegleMJ(K) +   // 08/12 (Théo) : les grands jeux 2027 comptent au classement des jeux 🎮   // jeux rejouables : pas de « geste par jour »
    '<div class="btn-row">' + (relire || exemple ? "" : '<button class="btn acc" type="button" data-mj-go>C\'est parti !</button>') + '<button class="btn ghost" type="button" data-mj-ok>' + (relire || exemple ? "Fermer" : "Plus tard") + "</button></div></div>";
  document.body.appendChild(o);
  const vu = () => { if (!relire && !exemple) stock.set("versus.mjRev." + C.mois, "1"); }, fermer = () => { vu(); o.remove(); };
  o.querySelector("[data-mj-ok]").addEventListener("click", fermer);
  const go = o.querySelector("[data-mj-go]"); if (go) go.addEventListener("click", () => { fermer(); allerCarteMJ(); });
  if (!relire && window.SONS && SONS.jingle) setTimeout(() => { try { SONS.jingle("defaut", "accord"); } catch (e) { /* sans son */ } }, reduit ? 0 : 700);
}
/** la cérémonie de fin du mois : le décor du monde, les gagnants, le titre, l'objet ; aucun point */
let MJ_EQ = "";
function ceremonieMJ(r, exemple, apres) {
  const K = r.contenu || {}, R = r.recompense || {}, moi = exemple ? "Toi (aperçu)" : moiVrai(), d = MJ_DECORS[r.univers], g = r.gagnants || [];
  const o = document.createElement("div"); o.className = "revel mj-cer" + (reduit ? " reduit" : ""); o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Fin du grand jeu");
  const e = !exemple && typeof equipDe === "function" && g[0] && D.personnes.some(p => p.nom === g[0]) ? equipDe(g[0]) : {};
  o.innerHTML = '<div class="rv-c mj-cer-c"><span class="cbo-rayons" aria-hidden="true"></span><span class="tuto-k">🎮 Fin du grand jeu · ' + esc((K.ico || "") + " " + (K.titre || "")) + (exemple ? " · exemple inventé" : "") + "</span>" +
    (d ? '<div class="mj-scene mj-cer-scene" aria-hidden="true">' + d(r.scene || {}, { fin: true }, "mjc" + (++MJ_N)) + "</div>" : "") +
    "<h3>" + (g.length ? "🥇 " + g.map(n => "<b>" + esc(n) + "</b>").join(" et ") : "Personne en tête cette fois") + "</h3>" +
    (R.titre && g.length ? '<p class="cbo-grave">Surnom du mois « ' + esc(R.titre) + " »" + (g.includes(moi) ? " : c'est toi !" : "") + "</p>" : "") +
    (r.commun ? '<p class="mj-cer-commun' + (r.commun.reussi ? " ok" : "") + '">' + (r.commun.reussi ? "🤝 " + esc(R.trophee ? R.trophee.ico + " Trophée « " + R.trophee.nom + (Number(r.mois) >= 202701 || Array.isArray(r.commun.sansTrophee) ? " » pour ceux qui se sont impliqués ! " : " » pour tout le monde ! ") : "") : "🤝 ") + esc(r.commun.texte || "") + "</p>" : "") +
    (r.texte ? "<p>" + esc(r.texte) + "</p>" : "") +
    (r.tableau && r.tableau.length ? '<ol class="mj-cer-tab">' + r.tableau.slice(0, 5).map(t => '<li class="' + (g.includes(t.nom) ? "or" : "") + '"><b>' + esc(t.nom) + "</b><small>" + (typeof htmlAppareil === "function" ? htmlAppareil(t.app) : "") + esc(t.txt || String(t.val)) + htmlEssais(t.essais) + "</small></li>").join("") + "</ol>" : "") +
    (R.objet && g.length && typeof vignetteItem === "function" && ITEMS[R.objet[0]] && ITEMS[R.objet[0]][R.objet[1]] ? '<div class="tk-obj"><span>Objet d\'écurie gagné</span>' + vignetteItem(R.objet[0], R.objet[1], exemple ? "" : g[0], e) + "</div>" : "") +
    '<p class="cbo-flair">' + (Number(r.mois) >= 202701 ? MJ_PTS_JX : "Aucun point au championnat : seulement la gloire.") + "</p>" +
    '<div class="btn-row">' + (MJ_EQ = (exemple || typeof btnEquiper !== "function" ? "" : R.objet && g.includes(moi) ? btnEquiper(R.objet[0], R.objet[1]) : r.commun && r.commun.reussi && !(r.commun.sansTrophee || []).includes(moi) && typeof TROPHEES_MONDES !== "undefined" && (TROPHEES_MONDES.find(t => t.univers === r.univers) || {}).gain ? btnEquiper(...TROPHEES_MONDES.find(t => t.univers === r.univers).gain[0]) : "")) + (exemple ? "" : '<button class="btn ' + (MJ_EQ ? "ghost" : "acc") + '" type="button" data-mj-vit>Voir le trophée</button>') +   // v20.70 · 🏎️ Équiper maintenant
    '<button class="btn ghost" type="button" data-mj-ok>Génial !</button></div></div>';
  document.body.appendChild(o);
  const fermer = () => { if (!exemple) stock.set("versus.mjFin." + r.mois, "1"); o.remove(); if (apres) apres(); };
  o.querySelector("[data-mj-ok]").addEventListener("click", fermer);
  if (typeof brancherEquiper === "function") brancherEquiper(o, fermer);
  const v = o.querySelector("[data-mj-vit]"); if (v) v.addEventListener("click", () => { fermer(); ETAT.podium = "defis"; if (typeof VIT_ONGLET !== "undefined") VIT_ONGLET = "mondes"; if (typeof vitOn === "function" && vitOn()) { jxChoisir("jeux"); jxChoisirOnglet("objets"); }   /* v22.09 : avec la vitrine, les 🗺️ Mondes sont dans 🎮 Jeux › 🎖️ Butin */ garder(); if (vueActive() !== "trophees") allerA("trophees"); rendreTrophees(); setTimeout(() => { const s = document.querySelector('#vit-mondes [data-monde="m-' + r.univers + '"]') || document.querySelector("#vit-mondes"); if (s) s.scrollIntoView({ block: "center" }); }, 300); });
  if (g.includes(moi) || (r.commun && r.commun.reussi && !(r.commun.sansTrophee || []).includes(moi))) setTimeout(() => { try { confettis("confettis"); } catch (er) { /* sans fête */ } }, reduit ? 0 : 900);
}

/* ---------- les meilleurs du mois (titre + objet exclusif doré) ; la vitrine, c'est l'onglet Trophées › 🗺️ Mondes (js/3-podium.js) ---------- */
function gagnantsMJ(mois) {
  const r = MJ && (MJ.finis || []).find(x => x.mois === mois); return r ? r.gagnants || [] : [];
}
/* ---------- pour l'onglet Trophées (sous-onglet « Mondes » : etatMondeMiniJeu dans js/3-podium.js appelle celle-ci) ----------
   etatMiniJeu(univers, nom) → { gagne (le trophée du monde est à lui), pourTous: [noms des pilotes qui ont le trophée du monde],
   meilleur: { nom, txt } | null (le ou les meilleurs du mois et leur titre), progression: { p, c, txt } | null (l'objectif commun),
   etat: "a-venir" | "en-cours" | "fini", trophee { ico, nom }, titre, objet [emplacement, id] } ; null tant que rien n'est chargé.
   Le trophée du monde va à tous les pilotes quand l'objectif commun est réussi ; depuis janvier 2027 (🎚️ Qui compte), seulement à ceux
   qui se sont impliqués (commun.sansTrophee : les autres ne l'ont pas, qu'ils soient éteints, retirés ou comptés). Jamais un texte de règle avant le 1er.
   window.MINIJEUX_REV augmente à chaque changement d'état (chargement, geste) : l'onglet Trophées sait qu'il faut recalculer. */
window.MINIJEUX_REV = window.MINIJEUX_REV || 0;
function mjChange() { window.MINIJEUX_REV = (window.MINIJEUX_REV || 0) + 1; }
function etatMiniJeu(univers, nom) {
  nom = nom || (typeof moiVrai === "function" ? moiVrai() : "");
  const tous = typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : [];
  const forme = (etat, ok, g, titre, k, R, sans) => { const hors = Array.isArray(sans) ? sans : k && Array.isArray(k.sansTrophee) ? k.sansTrophee : [], pourTous = ok ? tous.filter(n => !hors.includes(n)) : [];   // 🏆 le trophée commun, à ceux qui se sont impliqués
    return { etat, gagne: pourTous.includes(nom), pourTous, meilleur: g && g.length ? { nom: g.join(" et "), txt: titre || "" } : null, meilleurs: g && g.length ? g.slice() : [],
      progression: k && k.objectif ? { p: +k.val || 0, c: +k.objectif, txt: k.txt || (k.val + " / " + k.objectif) } : null, trophee: (R && R.trophee) || null, titre: titre || null, objet: (R && R.objet) || null }; };
  if (univers === "singapour") {   // octobre : le grand jeu (🍬 la chaîne) s'il y en a un, et le ticket d'or (TicketsOr.js) avec ses carrés dorés
    const T = typeof TICKETS !== "undefined" ? TICKETS : null, tk = !!(T && T.carres && T.carres.reussi);
    const r = MJ && (MJ.finis || []).find(x => x.univers === univers), C = MJ && MJ.courant && MJ.courant.univers === univers ? MJ.courant : null;
    if (r) { const R = r.recompense || {}; return forme("fini", tk || !!(r.commun && r.commun.reussi), r.gagnants || [], R.titre, r.commun, R); }
    if (C) { const R = C.recompense || {}, k = (C.etat || {}).commun || null; return forme("en-cours", tk || !!(k && k.reussi), [], R.titre, k, R); }
    if (!T) return null;
    const k = T.carres;
    return forme(T.fini ? "fini" : T.enCours ? "en-cours" : "a-venir", !!(k && k.reussi), (T.gagnants || []).map(x => x.nom), "Ticket d'or",
      k ? { val: k.total, objectif: k.objectif, txt: k.total + " / " + k.objectif + " carrés dorés" } : null, { trophee: { ico: "🍫", nom: "La Chocolaterie" }, objet: ["plaque", "ticketor"] });
  }
  if (univers === "monza") {   // 🌀 (Théo, 09/12/2026) le monde de décembre 2027 = battre le Fléau TOUS ENSEMBLE au combat final du 21 au 23 (la guerre des Failles) : ses 3 objets vont à tous
    const f = typeof faFinaleReussie === "function" ? faFinaleReussie() : null, R = { trophee: { ico: "🌀", nom: "Le Fléau vaincu" }, objet: null }, d = new Date(), k = d.getFullYear() * 100 + d.getMonth() + 1;
    const st = (() => { try { const x = typeof JXS !== "undefined" && JXS && JXS.r && !JXS.r.exemple && JXS.r.failles; return x && Array.isArray(x.sansTrophee) ? x.sansTrophee : []; } catch (e) { return []; } })();   // 🎚️ pas d'objets pour qui n'a pas combattu (RoiFailles.js)
    if (f === true || f === false) return forme("fini", f, [], null, null, R, st);   // serveur : vsFaFinaleReussie_ (RoiFailles.js), qui refuse ces objets tant que ce n'est pas true
    return forme(k >= 202712 ? "en-cours" : "a-venir", false, [], null, k >= 202712 ? { val: 0, objectif: 1, txt: "Battre le Fléau du 21 au 23 décembre" } : null, R);
  }
  if (!MJ) return null;
  const r = (MJ.finis || []).find(x => x.univers === univers);
  if (r) { const R = r.recompense || {}; return forme("fini", !!(r.commun && r.commun.reussi), r.gagnants || [], R.titre, r.commun, R); }
  const C = MJ.courant;
  if (C && C.univers === univers) { const R = C.recompense || {}, k = (C.etat || {}).commun || null; return forme("en-cours", !!(k && k.reussi), [], R.titre, k, R); }
  return forme("a-venir", false, [], null, null, null);
}
/* ---------- l'écurie : l'objet d'un mini-jeu n'est à personne avant la fin de son mois ---------- */
function mjOrigine(slot, id) { const m = MJ_OBJETS[slot + "." + id]; return m ? { mj: m } : null; }
function mjDebloques(nom) { return Object.keys(MJ_OBJETS).filter(k => gagnantsMJ(MJ_OBJETS[k]).includes(nom)); }
function mjObjetVisible(slot, id, nom) { const m = MJ_OBJETS[slot + "." + id]; return !m || mjMoisNum() >= m || mjDebloques(nom || "").includes(slot + "." + id); }

/* ---------- les règles : les 12 empreintes dès le 1/1/2027 (le tirage de chaque mois est vérifiable après coup) ---------- */
function regleMJ() {
  if (typeof FIN_JEUX_2027 !== "undefined" && aujNum() >= FIN_JEUX_2027 && !apercuSaison()) return "";   // 🔗 2028 : plus de grand jeu à promettre
  if (Date.now() < MJ_DEBUT.getTime()) return "";
  const C = MJ && MJ.courant;
  const emp = MJ && MJ.calendrier ? '<ol class="mj-emp">' + MJ.calendrier.filter(c => c.empreinte).map(c => { const r = (MJ.finis || []).find(x => x.mois === c.mois), dp = String(c.depuis || "");
    return "<li>" + MJ_MOIS_NOMS[c.mois % 100 - 1] + ' <code class="tk-emp">' + esc(c.empreinte) + "</code>" + (dp.length === 8 ? " (publiée le " + (+dp.slice(6)) + "/" + (+dp.slice(4, 6)) + "/" + dp.slice(0, 4) + ")" : "") + (r && r.revele && r.revele.graine ? ' · graine dévoilée <code class="tk-emp">' + esc(r.revele.graine) + "</code>" : "") + "</li>"; }).join("") + "</ol>" : '<span class="tk-emp attente">(empreintes en chargement…)</span>';
  return '<li id="rg-mj"><b>🎮 Grands jeux du mois</b> : chaque univers a sa surprise, dévoilée le 1<sup>er</sup> du mois sur la page Course. Au <b>classement des jeux 🎮</b> : 5·3·2·1 aux 4 premiers ; en plus, des trophées, des surnoms du mois et des objets d\'écurie. <b>À égalité</b> dans la compétition du mois, le premier à avoir atteint ce score passe devant (un seul gagnant). Les tirages sont faits à l\'avance par le serveur. Chaque mois a son <b>empreinte</b> (ci-dessous) : un code qui prouve que le tirage était fait d\'avance, donc que personne n\'y touche en cours de route. La « graine » du tirage est dévoilée à la fin du mois : on peut alors vérifier qu\'elle donne bien la même empreinte.' +
    (C && C.contenu ? '<div class="mj-rg-c"><b>' + esc(C.contenu.ico + " Ce mois-ci : " + C.contenu.titre) + "</b>" + ((C.contenu.regle || [])[0] ? "<p>👆 " + esc(gesteCourtMJ(C.contenu.regle[0])) + "</p>" + repliRegleMJ(C.contenu) : "") + "</div>" : "")   // 08/12/2026 : le geste visible, tout le reste dans le repli + emp + "</li>";
}

/* ---------- 🎮 aperçu admin (double sécurité apercuAutorise) : le mini-jeu joué sur des données INVENTÉES par le serveur ----------
   Le serveur rejoue la vraie logique avec une graine d'aperçu (jamais la vraie) et des pilotes inventés ; rien n'est écrit.
   Vitesse (26/11) : une même demande (mois, jour, faux tirage, mes gestes) donne toujours la même réponse : elle est gardée pendant la visite,
   et la suite probable (jour suivant, les autres mois) est demandée d'avance, deux à la fois au plus. */
const MJ_AP = { sel: Math.floor(Math.random() * 1e9), memo: new Map(), file: [], actif: 0 };
function demanderApercuMJ(q) {
  const corps = { action: "mj", op: "apercu", mois: q.mois, jour: q.jour, sel: MJ_AP.sel, gestes: (q.gestes || []).slice() }, k = JSON.stringify(corps);
  if (!MJ_AP.memo.has(k)) MJ_AP.memo.set(k, posterAdmin(corps).then(r => { if (!r || !r.ok) MJ_AP.memo.delete(k); return r; }));
  return MJ_AP.memo.get(k);
}
/** demandes d'avance, deux au plus en même temps ; les plus urgentes passent devant */
function prechargerApercuMJ(liste, devant) {
  if (!apercuAutorise()) return;
  const cles = liste.map(q => JSON.stringify(q)), reste = MJ_AP.file.filter(x => !cles.includes(JSON.stringify(x)));
  MJ_AP.file = devant ? liste.concat(reste) : reste.concat(liste);
  const suivant = () => { const q = MJ_AP.file.shift(); if (!q) { MJ_AP.actif--; return; } demanderApercuMJ(q).then(suivant, suivant); };
  while (MJ_AP.actif < 2 && MJ_AP.file.length) { MJ_AP.actif++; suivant(); }   // deux demandes d'avance au plus en même temps
}
/** appelée quand la barre admin s'affiche : l'aperçu de janvier est prêt avant même d'être ouvert */
function prechargerApercuMJAdmin() { if (MJ_AP.pre || !apercuAutorise()) return; MJ_AP.pre = 1; setTimeout(() => prechargerApercuMJ([{ mois: 202701, jour: 1 }]), 2500); }
/* ---------- 🎮 Aperçu · Grands jeux (Théo, 08/12/2026 : « toucher un mois ouvre le grand jeu en plein écran, comme un joueur le jour J ») ----------
   Avant : une feuille qui montait du bas, coupée en bas sur iPhone (rien ne défilait). Maintenant une page PLEIN ÉCRAN qui défile jusqu'au bout :
   · la liste des 12 mois (icône, nom du jeu, « ▶ prêt » / « à venir ») ; un mois à venir n'ouvre rien ;
   · un mois prêt : la carte du grand jeu telle que le joueur la voit le 1er (objectif commun, chiffres, règle, bouton pour jouer) sur des données
     INVENTÉES par le serveur, puis le jeu en plein écran (même écran d'entrée, choix des fantômes, fantômes d'exemple) avec un petit badge
     « 👁️ Aperçu · rien n'est envoyé » ; le jeu n'envoie rien (window.__<JEU>_SANS_ENVOI, posé par son peintre quand ap est donné) ;
   · ✕ : du jeu à la carte (le ✕ du jeu), de la carte à la liste, de la liste à l'appli ; le bouton retour du téléphone fait pareil (.rg-x).
   Octobre : le grand jeu (🍬 la chaîne de la chocolaterie) ; l'aperçu du ticket d'or reste dans Réglages (son propre bouton). Double sécurité apercuAutorise ; un mois dont l'aperçu a disparu (apercuVisible) ne s'ouvre plus.
   Test : outils-tests/tapercu-gj.js */
/** les 12 mois : { mois, ico, nom, pret, visible, ticket } (ADM_MJ de js/admin.js : 4e case = jeu construit ; AW_GROS de js/22-awards.js : le nom du jeu) */
function gjListe() {
  if (typeof ADM_MJ === "undefined") return [];
  return ADM_MJ.map((m, i) => { const k = 202701 + i, g = typeof AW_GROS !== "undefined" && AW_GROS[k];
    const sans = MJ_SANS_GRAND[k];   // 🌀 décembre 2027 : pas de grand jeu, les Failles à la place
    return { mois: k, ico: sans ? "🌀" : m[0], nom: sans ? "pas de grand jeu : " + sans : g ? g[1] : i === 9 ? "Le ticket d'or" : "", pret: !sans && !!m[3], sans: !!sans, visible: typeof apercuVisible !== "function" || apercuVisible("mj" + (i + 1)), ticket: i === 9 && !g }; });
}
const GJ_OV = ".ver-ov, .hib-ov, .cq-ov, .an-ov, .mt-ov, .cr-ov, .cf-ov, .fu-ov, .tr-ov, .cho-ov, .grp-ov";   // les grands jeux en plein écran (js/12-ver.js … js/16-montagnes.js, js/26-croiseur.js, js/27-coup-de-feu.js, js/28-fuite.js, js/29-traversee.js, js/29-chocolaterie.js, js/31-grappin.js)
const GJ_BADGE = "👁️ Aperçu · rien n'est envoyé";
/** mois = 0 : la liste ; un mois prêt : directement sa carte (la liste reste derrière le ✕) */
function apercuMJ(mois) {
  if (!apercuAutorise()) return;
  document.querySelectorAll(".mj-apercu").forEach(x => x.remove());
  const A = { mois: 0, jour: 1, gestes: [] }, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  let tour = 0, guet = 0;
  const o = document.createElement("div"); o.className = "regles mj-apercu"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Aperçu des grands jeux");
  document.body.appendChild(o); document.documentElement.classList.add("fige");
  const fermer = () => { tour++; clearInterval(guet); o.remove(); if (!document.querySelector(".regles")) document.documentElement.classList.remove("fige"); };
  const demander = extra => extra ? posterAdmin(Object.assign({ action: "mj", op: "apercu", mois: A.mois, jour: A.jour, sel: MJ_AP.sel, gestes: A.gestes }, extra)) : demanderApercuMJ(A);
  const tete = (titre, x, attente) => '<div class="rg-h"><b>' + titre + (attente ? ' <small class="mj-ap-attente" aria-live="polite">⏳ chargement…</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="' + x + '">✕</button></div>';
  const page = (h, corps) => '<div class="rg-c">' + h + '<div class="rg-corps gj-corps">' + corps + "</div></div>";
  const badge = '<p class="gj-badge">' + GJ_BADGE + "</p>" + (typeof incBoutonApercu === "function" ? incBoutonApercu() + incBoutonMessage() : "");   // 🌀 l'interrupteur des incursions et l'exemple du message du 22 (js/42-incursions.js)
  /* la liste des 12 mois */
  const liste = () => {
    tour++; A.mois = 0; delete o.dataset.gjMois;
    const tuiles = gjListe().map(x => { const pret = x.pret && x.visible, img = pret && typeof awImgJeu === "function" ? awImgJeu(String(x.mois)) : "";
      return '<button type="button" class="gj-t ' + (pret ? "pret" : "avenir") + '" data-mj-m="' + x.mois + '"' + (pret ? "" : ' aria-disabled="true"') + ">" +
        (img ? '<span class="gj-img" aria-hidden="true"><img src="' + esc(img) + '" alt="" decoding="async"></span>' : '<span class="gj-img gj-ico" aria-hidden="true">' + esc(x.ico) + "</span>") +
        '<span class="gj-tx"><b>' + esc(cap(MOIS_L[x.mois % 100 - 1])) + "</b><small>" + esc(x.nom || "le grand jeu") + "</small></span>" +
        '<em class="gj-etat">' + (pret ? "▶ prêt" : x.sans ? "—" : x.pret ? "sorti" : "à venir") + "</em></button>"; }).join("");
    o.innerHTML = page(tete("🎮 Aperçu · Grands jeux", "Fermer"), badge + '<p class="info gj-aide">Touche un mois prêt : son grand jeu s\'ouvre tel qu\'un joueur le verra le 1<sup>er</sup> du mois, la carte puis le jeu en plein écran.</p><div class="gj-liste">' + tuiles + "</div>");
  };
  /* un mois : sa carte (comme le joueur le jour J), puis le jeu */
  const ouvrirMois = m => {
    const x = gjListe().find(y => y.mois === m); if (!x || !x.pret || !x.visible) return;   // à venir : rien ne s'ouvre
    if (x.ticket) { if (typeof apercuTicket === "function") apercuTicket(); return; }      // 🎫 octobre sans grand jeu (AW_GROS sans 202710) : l'aperçu du ticket d'or
    A.mois = m; A.jour = 1; A.gestes = []; o.dataset.gjMois = m; rendre();
  };
  const titreMois = () => { const x = gjListe().find(y => y.mois === A.mois) || {}; return esc((x.ico || "🎮") + " " + cap(MOIS_L[A.mois % 100 - 1]) + (x.nom ? " · " + x.nom : "")); };
  /** le badge « rien n'est envoyé » posé dans le jeu dès qu'il s'ouvre (le jeu cache le reste de la page) ; au bout de 4 s il se réduit à un petit 👁️
      dans le coin en bas à gauche, pour ne rien cacher du jeu (consignes, boutons) ; il ne prend jamais le doigt */
  const guetterJeu = () => { clearInterval(guet); let n = 0; guet = setInterval(() => { const j = document.querySelector(GJ_OV);
    if (j && !j.querySelector(".gj-ap-jeu")) { j.insertAdjacentHTML("beforeend", '<div class="gj-ap-jeu" aria-hidden="true"><span>👁️</span><span class="gj-ap-txt"> ' + GJ_BADGE.replace(/^👁️ /, "") + "</span></div>"); clearInterval(guet);
      const bd = j.querySelector(".gj-ap-jeu"); setTimeout(() => bd.classList.add("petit"), 4000); } else if (++n > 75 || !o.isConnected) clearInterval(guet); }, 200); };
  const rendre = async () => {
    const t = ++tour, deja = o.querySelector(".mj-ap-carte .mj-carte");
    // le contenu déjà là reste affiché pendant le chargement (seul un petit « chargement… » s'ajoute) : plus d'écran vide à chaque jour
    if (deja) { const h = o.querySelector(".rg-h b"); if (h && !h.querySelector(".mj-ap-attente")) h.insertAdjacentHTML("beforeend", ' <small class="mj-ap-attente" aria-live="polite">⏳ chargement…</small>');
      o.querySelectorAll(".mj-ap-carte button, .mj-ap-b button").forEach(b => { b.disabled = true; }); }   // l'ancienne carte ne se joue plus pendant ce temps
    else o.innerHTML = page(tete(titreMois(), "Revenir à la liste des mois", true), badge + '<p class="info">Chargement…</p>');
    const rep = await demander();
    if (t !== tour || !o.isConnected) return;   // un autre jour, un autre mois ou la liste a été demandé entre-temps
    const rejouable = !!rep && MJ_REJOUABLES.indexOf(rep.type) >= 0;
    const corps = !rep || !rep.ok ? '<p class="info">' + esc(rep && rep.message ? rep.message : "Le serveur ne répond pas.") + "</p>"
      : badge + '<div class="mj-ap-carte"></div><div class="btn-row mj-ap-b">' + (!rejouable && A.jour < rep.fin ? '<button class="btn ghost" type="button" data-mj-j>☀️ Jour suivant (' + (A.jour + 1) + ")</button>" : "") +
        '<button class="btn ghost" type="button" data-mj-rev>✨ La révélation du 1<sup>er</sup></button><button class="btn ghost" type="button" data-mj-fin>🏁 La cérémonie de fin</button></div>' +
        '<p class="info gj-note">Exemple inventé : le serveur rejoue la vraie règle avec un faux tirage et des pilotes inventés. Rien n\'est enregistré, le vrai tirage reste secret, même pour toi.</p>';
    o.innerHTML = page(tete(titreMois(), "Revenir à la liste des mois", false), corps);
    if (!rep || !rep.ok) return;
    const C = { mois: rep.mois, univers: rep.univers, type: rep.type, contenu: rep.contenu, recompense: rep.recompense, etat: rep.etat };
    const P = MJ_PEINTRES[C.type], zone = o.querySelector(".mj-ap-carte");
    if (P) zone.innerHTML = P.carte(C, C.etat, { ap: true });
    const lendemain = () => !rejouable && A.jour < rep.fin ? [{ mois: A.mois, jour: A.jour + 1, gestes: A.gestes.slice() }] : [];
    const ap = { geste: async g => { const r = await demander({ geste: g }); if (r && r.ok) { A.gestes.push({ jour: A.jour, g: r.g || g }); prechargerApercuMJ(lendemain(), true); } return r; } };
    brancherCarteMJ(zone.firstElementChild, C, ap);
    zone.addEventListener("click", ev => { if (ev.target.closest && ev.target.closest("[data-mj-ver], [data-mj-hibou], [data-mj-croquet], [data-mj-anneau], [data-mj-montagnes], [data-mj-croiseur], [data-mj-coupdefeu], [data-mj-fuite], [data-mj-traversee], [data-mj-cho], [data-mj-grappin]")) guetterJeu(); }, true);
    o.querySelector("[data-mj-rev]").addEventListener("click", () => revelationMJ(C, false, true));
    const j = o.querySelector("[data-mj-j]"); if (j) j.addEventListener("click", () => { A.jour++; rendre(); });
    o.querySelector("[data-mj-fin]").addEventListener("click", async () => { const r = await demanderApercuMJ({ mois: A.mois, jour: 99, gestes: A.gestes.slice() });
      if (r && r.ok && r.resultat) ceremonieMJ(Object.assign({ mois: r.mois, univers: r.univers, contenu: r.contenu, recompense: r.recompense }, r.resultat), true); else toast(r && r.message ? r.message : "Le serveur ne répond pas."); });
    // d'avance : le jour suivant d'abord, puis le 1er jour des autres mois prêts (deux demandes à la fois au plus)
    prechargerApercuMJ(lendemain(), true);
    prechargerApercuMJ(gjListe().filter(y => y.pret && y.visible && !y.ticket && y.mois !== A.mois).map(y => ({ mois: y.mois, jour: 1, gestes: [] })), false);
  };
  o.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("button"); if (!b || !o.contains(b)) return;
    if (b.classList.contains("rg-x")) { if (A.mois) liste(); else fermer(); return; }
    if (b.hasAttribute("data-gj-inc") && typeof incBasculer === "function") { incBasculer(); b.outerHTML = incBoutonApercu(); if (A.mois) rendre(); return; }   // 🌀 montrer l'incursion de la 4e semaine (ou suivre la date)
    if (b.dataset.mjM) ouvrirMois(+b.dataset.mjM);
  });
  liste();
  if (mois) ouvrirMois(+mois);
}

/* au démarrage (en fin de fichier : les peintres et les décors doivent déjà exister) : tout de suite si une copie du classement est là, sinon dès que le classement arrive ; et au retour dans l'appli (un autre jour, peut-être) */
(function demarrerMJ() {
  const go = () => { if (typeof D !== "undefined" && D && D.personnes && mjOuvert()) { chargerMJ(); return true; } return false; };
  if (!go()) { let n = 0; const t = setInterval(() => { if (go() || ++n > 400) clearInterval(t); }, 300); }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && MJ && Date.now() - MJ_T > 10 * 60000) chargerMJ(true); });
})();
