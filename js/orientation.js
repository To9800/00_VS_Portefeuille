/* ============================================================
   Versus · 🧭 LA COURSE D'ORIENTATION (Théo, 05/12/2026)
   ------------------------------------------------------------
   Six balises numérotées sur la carte 3D (la Visite, vue hélico). Il faut les toucher DANS L'ORDRE (1 → 6), le plus vite possible.
   Aucun fantôme (Théo : « les fantômes, personne ne les utilise » ; on ne les met plus dans les nouveaux jeux).
   - 💡 Indices automatiques, gratuits (Théo, 08/12/2026 : « c'est compliqué sinon » ; « 1 minute de fouille » d'abord) : pour la balise à chercher, après ORI_IND[0].s s (60) de recherche
     (depuis la balise précédente ou le ▶, pauses non comptées), un grand cercle au sol (rayon ORI_IND[0].r m) qui la contient sans être centré dessus,
     puis après ORI_IND[1].s s (120) un petit cercle (ORI_IND[1].r m) dans le grand. Centres décalés au hasard mais fixes (tirés du jeton et du numéro : même
     dessin en reprise). Rien côté serveur (pas de pénalité). Caché en pause, effacé à la balise touchée. Voir « les indices » plus bas.
   - Une balise ne se voit que DE PRÈS (moins de ORI_VOIR m de la caméra, jamais à travers le décor), son numéro encore plus près (ORI_NUM) :
     depuis la vue d'ensemble, rien ne se voit. Une balise touchée hors de l'ordre ne compte pas, mais on a vu son numéro : il faut s'en souvenir.
   - Les mêmes balises pour tout le monde. Leurs emplacements ne sont PAS dans l'appli : le serveur (Orientation.js, dépôt privé) ne les donne
     qu'au départ (« avent » op « debut »), seulement à partir du jour de la case et à qui l'a ouverte ce jour-là.
   - 08/12 (Théo, iPhone : « écran vide ») : « 🧭 Partir » ouvre DIRECTEMENT la carte 3D en plein écran (écran net) ; le chrono ne part qu'au ▶ Partir
     (confirmation « une seule tentative » à ce moment-là). ⏸ Pause : carte couverte, balises éteintes, chrono arrêté et compté par le serveur
     (3 pauses, 15 min en tout ; pause jamais reprise = chrono qui a continué). Carte 3D coupée par le téléphone → message + « ↻ Réessayer ».
   - Le chrono part au ▶ (le serveur note l'heure du jeton) et s'arrête à la dernière balise. Le serveur vérifie : temps annoncé proche du
     temps qu'il a mesuré, passages dans l'ordre, au moins ORI_GAP_MIN s entre deux balises (un humain doit dézoomer, se déplacer, rezoomer).
   - Noël 2026 : case 9 de l'Avent (à la place des « potins de l'Atelier » ; nouvelle case : seul l'admin la voit tant que Théo n'a pas ouvert la bascule), sur l'Atelier du Père Noël (abudhabi). Compte dans le classement des
     jeux de Noël comme les autres (meilleur temps, 5·3·2·1). Une seule tentative jusqu'au 24/12 à 23 h 59, comme les autres jeux.
   - 2027 : le moteur est prêt (ORI_PARCOURS : un jeu = un circuit), mais rien n'est au calendrier 2027 (Théo décidera du jour).
   - Aperçu admin (AVENT_APERCU) : balises d'EXEMPLE inventées (pas les vraies), rien n'est envoyé.
   - ⚠️ UNE SEULE TENTATIVE (Théo, 05/12/2026) : on part une fois. Si on quitte, le chrono du serveur continue ; « Reprendre » rend la même course
     (le serveur renvoie le même jeton et le temps écoulé), là où on en était (balises déjà prises gardées sur le téléphone : versus.oriCourse).
     Une fois arrivé : la case montre le temps et le classement, plus de départ (le serveur le refuse aussi).
   - Balises très dures (Théo) : visibles seulement en zoomant tout près (ORI_VOIR), le numéro encore plus près (ORI_NUM), dans des recoins.
   - 📸 LA PHOTO MYSTÈRE (Théo, 25/12/2026, après le vote de Noël : « on mixe un peu les deux ») · 2027 seulement (P.photo) : chaque balise touchée
     découvre un des 6 morceaux d'une photo de la carte ; la photo complète montre l'ARRIVÉE SECRÈTE (au centre de la photo), à trouver pour arrêter
     le chrono. L'arrivée est le dernier point de ORI.b (n° N, sans numéro, drapeau à damier), invisible tant que les 6 balises ne sont pas prises.
     La photo est prise par la carte 3D de CE téléphone au ▶ (oriPhoto : même décor, même qualité que ce que le joueur voit), jamais un fichier.
   ============================================================ */
const ORI_PARCOURS = { orientation: { circuit: "abudhabi", caseAvent: 9, n: 6, nom: "La course d'orientation", lieu: "l'Atelier du Père Noël" } };
const ORI_VOIR = 46, ORI_NUM = 38, ORI_GAP_MIN = 2;   // mètres du décor (distance caméra / recul, comme le trésor) ; secondes entre deux balises (le serveur vérifie la même chose)
/* balises d'EXEMPLE (aperçu admin et tests) : inventées, différentes des vraies (qui restent sur le serveur) */
const ORI_EXEMPLE = { abudhabi: [[180, 1.5, 300], [400, 1.5, 215], [560, 1.5, 330], [350, 1.5, 455], [262, 1.5, 205], [470, 1.5, 430]] };
/** le dessin d'une balise (toile blanche et orange sur un piquet, comme en vraie course d'orientation) : sur la carte ET dans la règle (Théo, 10/12/2026 : Nico ne savait pas à quoi ça ressemble) */
const ORI_BALISE_SVG = '<svg viewBox="-20 -20 40 40" aria-hidden="true"><ellipse cx="0" cy="17.6" rx="8" ry="1.9" fill="#000" opacity=".35"/>' +   // 26/12 (Théo : « un meilleur visuel de balise ») : une vraie toile de balise en relief, sur son piquet
  '<path d="M0 -18V17.5" stroke="#3A2413" stroke-width="3" stroke-linecap="round"/><path d="M-.6 -17.6V17" stroke="#B07A45" stroke-width="1.1" stroke-linecap="round"/>' +
  '<path d="M-14 -9.5L0 -14L14 -9.5L0 -5Z" fill="#8F3A08"/><path d="M-14 -9.5L0 -5V12L-14 7.5Z" fill="#fff"/><path d="M0 -5V12L-14 7.5Z" fill="#FF6A13"/>' +
  '<path d="M0 -5L14 -9.5V7.5L0 12Z" fill="#E2E5EA"/><path d="M14 -9.5V7.5L0 12Z" fill="#D9530A"/>' +
  '<path d="M-14 -9.5L0 -14L14 -9.5V7.5L0 12L-14 7.5ZM-14 -9.5L0 -5L14 -9.5M0 -5V12" fill="none" stroke="#4A1E05" stroke-width="1.3" stroke-linejoin="round"/></svg>';
/** « voici une balise » : le dessin, le numéro qui apparaît tout près, et comment incliner la vue */
function oriVoici(court) { return '<div class="ori-voici"><span class="ori-voici-b">' + ORI_BALISE_SVG + '<i>3</i></span><p><b>Voici une balise</b> : une toile blanche et orange sur un piquet. Son numéro apparaît au-dessus quand tu es tout près. ' +
  (court ? "" : "Pour voir de côté : zoome (la vue se penche toute seule), touche les flèches ▲ ▼ à côté du joystick, ou glisse deux doigts ensemble vers le haut ou le bas.") + '</p></div>'; }
/** 🏁 l'arrivée secrète : un drapeau à damier (jamais la forme d'une balise) */
const ORI_ARR_SVG = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M-8 -11V11" stroke="#3B2A1A" stroke-width="2.4" stroke-linecap="round"/><path d="M-7 -10H10V3H-7Z" fill="#fff" stroke="#111" stroke-width="1"/><path d="M-7 -10H-2.75V-5.7H-7ZM1.5 -10H5.75V-5.7H1.5ZM-2.75 -5.7H1.5V-1.3H-2.75ZM5.75 -5.7H10V-1.3H5.75ZM-7 -1.3H-2.75V3H-7ZM1.5 -1.3H5.75V3H1.5Z" fill="#111"/></svg>';
/** l'ordre où les morceaux de la photo se découvrent (grille 3 × 2 : 0 1 2 / 3 4 5) : les coins d'abord, le milieu (l'arrivée) à la fin */
const ORI_MORCEAUX = [2, 3, 0, 5, 4, 1];
/** nombre de balises à trouver (sans l'arrivée secrète) ; cherche-t-on l'arrivée ? */
function oriNb() { return ORI && ORI.b ? ORI.b.length - (ORI.photo ? 1 : 0) : 0; }
function oriArrivee(i) { return !!(ORI && ORI.photo && ORI.b && i === ORI.b.length - 1); }
let ORI = null;   // la course en cours : { jeu, circuit, b: [[x,y,z]…], k (prochaine, 0 = n°1), passes: [s…], t0 (ms, horloge de l'appareil), jeton, essai, fin, vus: [] }

/** 09/12 (Théo) : un temps affiché (classement, case, arrivée) uniquement à la seconde, même à égalité de seconde
    (le classement, lui, reste calculé au dixième). Le chrono en direct garde ses dixièmes (oriDuree). */
function oriTempsCourt(s) { const sec = Math.floor(Math.max(0, +s || 0)), m = Math.floor(sec / 60), r = sec - m * 60; return m ? m + " min " + String(r).padStart(2, "0") + " s" : r + " s"; }
function oriDuree(s) { s = Math.max(0, +s || 0); const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + " min " + String(Math.floor(r)).padStart(2, "0") : Math.floor(r)) + "," + Math.floor((r * 10) % 10) + " s"; }
/** bascule pas encore ouverte (seul l'admin voit la case) : l'admin fait un essai sur les vraies balises, rien n'est envoyé ni compté */
function oriFermee(jeu) { const P = ORI_PARCOURS[jeu]; return !!(P && P.caseAvent && typeof aventNouveauOuvert === "function" && !aventNouveauOuvert(P.caseAvent)); }
/** secondes de course : depuis ▶ (ou le départ noté par le serveur, en reprise), moins les pauses comptées ; figé pendant une pause */
function oriEcoule() { if (!ORI || !ORI.t0) return 0; const now = ORI.pause ? ORI.pause.d : Date.now(); return Math.max(0, (now - ORI.t0) / 1000 - (ORI.pc || 0)); }
/** 🧭 la règle de 2027 en 4 étapes courtes (Théo, 26/12/2026 : « j'ai pas compris les indices… à quoi ça sert, les photos à côté ») : [icône, titre, texte] */
function oriEtapes(P) { return [
  ["🔎", "Trouve les " + P.n + " balises", "dans l'ordre. Elles ne se voient que de près : zoome !"],
  ["💡", "Les indices :", "en haut à gauche, on te dit près de quel personnage ou de quel lieu chercher. Toujours rien après 1 minute ? Un cercle montre la zone, puis un plus petit."],
  ["📸", "La photo :", "chaque balise en découvre un morceau. Elle montre l'arrivée secrète (au milieu), pas les balises."],
  ["🏁", "L'arrivée :", "photo complète ? Reconnais l'endroit, va toucher le drapeau : le chrono s'arrête."]]; }
function oriAide(jeu) { const P = ORI_PARCOURS[jeu] || ORI_PARCOURS.orientation;
  if (P.photo) return oriEtapes(P).map(x => x[1] + " " + x[2]).join(" ");
  return P.n + " balises numérotées sont cachées sur la carte 3D de " + P.lieu + ". Trouve-les dans l'ordre, de 1 à " + P.n + ", le plus vite possible. " +
    "Une balise n'apparaît que de près, son numéro aussi : si ce n'est pas la bonne, retiens où elle est ! Bloqué ? Au bout d'1 minute, une zone s'allume sur la carte, puis une plus petite au bout de 2 minutes. " +
    "La carte s'ouvre en grand : le chrono ne part que quand tu touches ▶ Partir, et s'arrête à la balise n°" + P.n + ". Zoome bien : de loin, on ne voit rien. " +
    "⏸ Pause possible " + ORI_PAUSES + " fois, " + Math.round(ORI_PAUSE_S / 60) + " min en tout : la carte est cachée et le chrono s'arrête ; au-delà, il repart tout seul. " +
    "Si tu quittes en route (ou fermes l'appli pendant une pause), le chrono continue : tu reprendras là où tu en étais."; }
/** la course en cours, gardée sur le téléphone (pour reprendre aux bonnes balises) : { jeu, jeton, k, passes } */
function oriCourseLue(jeu) { try { const o = JSON.parse(stock.get("versus.oriCourse") || "null"); return o && o.jeu === jeu ? o : null; } catch (e) { return null; } }
function oriCourseGarder(R) { try { if (R && !R.essai) stock.set("versus.oriCourse", JSON.stringify({ jeu: R.jeu, jeton: R.jeton, k: R.k, passes: R.passes, s: R.fin ? R.passes[R.passes.length - 1] : undefined, fin: !!R.fin, envoye: !!R.envoye, refus: R.refus || undefined })); } catch (e) { } }
/** mon temps de l'unique course (record reçu du serveur, sinon celui gardé à l'arrivée), ou undefined */
function oriMonTemps(jeu) { const g = (typeof recordsAvent === "function" ? recordsAvent() : {})[jeu]; if (typeof g === "number") return g; const c = oriCourseLue(jeu); return c && c.fin && c.envoye && !c.refus ? c.s : undefined; }
/** 🧭 2027 (10/12/2026) : une course d'un mois pair de 2027 (P.mois, js/36-orientation-2027.js) passe par l'action « orientation » (id, op « arrivee » pour le temps) ;
    Noël par l'action « avent » (jeu, op « score »). Le reste du jeu est le même. */
function oriCorps(jeu, op, plus) { const P = ORI_PARCOURS[jeu]; return Object.assign(P && P.mois ? { action: "orientation", op: op === "score" ? "arrivee" : op, id: jeu } : { action: "avent", op, jeu }, plus || {}); }
function oriRecu(jeu, rep) { try { const P = ORI_PARCOURS[jeu]; if (P && P.mois) { if (typeof ori27Recevoir === "function") ori27Recevoir(rep); } else recevoirAvent(rep); } catch (e) { } }
function oriDe2027(jeu) { const P = ORI_PARCOURS[jeu]; return !!(P && P.mois); }

/* ---------- la case de l'Avent ---------- */
function htmlCaseOrientation(c) {
  const J = JEUX_AVENT[c.jeu], essai = aventApercu() || oriFermee(c.jeu), g = essai ? undefined : oriMonTemps(c.jeu), cours = essai ? null : oriCourseLue(c.jeu);
  const fini = typeof g === "number", refus = !fini && cours && cours.fin && cours.envoye && cours.refus, attente = !fini && !refus && cours && cours.fin;   // arrivé, mais le temps n'est pas encore parti (réseau)
  const bouton = fini || refus ? "" : attente ? '<button class="btn acc" type="button" data-ori-renvoyer>📤 Envoyer mon temps</button>' :
    '<button class="btn acc" type="button" data-ori-partir>' + (essai ? "🧭 Partir (essai)" : cours ? "🧭 Reprendre ma course (le chrono tourne)" : "🧭 Partir (une seule fois)") + "</button>";
  return '<p class="ori-une">⚠️ Une seule tentative</p><p class="av-t ori-regle">' + esc(oriAide(c.jeu)) + "</p>" + oriVoici() +
    '<p class="ori-rec">' + (fini ? "✅ Course courue : <b>" + esc(avFmt(J, g)) + "</b>" : refus ? "❌ Ton temps (" + esc(oriDuree(cours.s)) + ") a été refusé : " + esc(cours.refus) : attente ? "🏁 Arrivé en <b>" + esc(oriDuree(cours.s)) + "</b>, mais ton temps n'est pas encore parti." :
      cours ? "⏱️ Ta course est lancée : le chrono tourne, reprends-la vite !" : "Tu n'as pas encore couru : prends ton temps avant de partir.") + "</p>" +
    (bouton ? '<div class="btn-row ori-go">' + bouton + "</div>" : "") +
    (!aventApercu() && oriFermee(c.jeu) ? '<p class="ori-ex">🔒 Essai admin : les vraies balises, mais rien n\'est envoyé. Les joueurs voient encore l\'ancienne case.</p>' : "") +
    (aventApercu() ? '<p class="ori-ex">👁️ Aperçu : balises d\'exemple inventées, rien n\'est envoyé.</p>' : '<div class="av-clas" data-jeu="' + c.jeu + '">' + htmlClassementAvent(c.jeu) + "</div>");
}
function brancherCaseOrientation(o, c) {
  const b = o.querySelector("[data-ori-partir]"); if (b) b.addEventListener("click", async () => {
    // 08/12 (Théo) : sans couture : « Partir » → confirmation (sauf reprise d'une course lancée) → la carte 3D en plein écran TOUT DE SUITE → gros ▶ au centre → chrono.
    // La tentative n'est consommée qu'au ▶ (c'est là que le serveur note le départ). L'essai admin passe par les mêmes écrans (rien n'est envoyé).
    const essai = aventApercu() || oriFermee(c.jeu);
    if (!oriCourseLue(c.jeu) && !(await confirmerUneSeule({ quoi: essai ? "pour les joueurs, une fois partis, leur course compte, même s'ils s'arrêtent en route. (👁️ Essai : rien n'est envoyé.)" : "une fois parti, ta course compte, même si tu t'arrêtes en route.",
      plein: "📱 La course se joue en plein écran : la carte s'ouvre tout de suite, et le chrono ne part que quand tu touches le gros ▶ Partir.",
      chrono: "Le chrono s'arrête à la dernière balise. ⏸\uFE0F Pause possible " + ORI_PAUSES + " fois, " + Math.round(ORI_PAUSE_S / 60) + " min en tout (la carte est cachée pendant la pause). Si tu quittes, le chrono continue.",
      oui: essai ? "🧭 Oui, je pars (essai)" : "🧭 Oui, je pars" }))) return;
    lancerOrientation(c.jeu, b); });
  const r = o.querySelector("[data-ori-renvoyer]"); if (r) r.addEventListener("click", () => renvoyerOrientation(c.jeu, r));
}

/* ---------- ⚠️ la confirmation avant un jeu à une seule tentative (orientation, enquête) : résout true (je pars) ou false ---------- */
function confirmerUneSeule(A) {
  return new Promise(ok => {
    document.querySelectorAll(".une-conf").forEach(x => x.remove());
    const o = document.createElement("div"); o.className = "regles aide-conf une-conf"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Une seule tentative");
    o.innerHTML = '<div class="rg-c"><div class="rg-h"><b>⚠️ Une seule tentative</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps">' +
      '<p class="uc-fort">Pas de deuxième chance : ' + A.quoi + "</p>" +
      '<ul class="uc-l">' + (A.plein ? "<li>" + A.plein + "</li>" : "") + "<li>⏱️ " + A.chrono + "</li><li>🧘 Mets-toi au calme : pas entre deux réunions, pas dans le métro.</li><li>📶 Vérifie ton réseau et ta batterie.</li></ul>" +
      '<div class="btn-row"><button class="btn ghost" type="button" data-uc="non">⏳ Plus tard</button><button class="btn acc" type="button" data-uc="oui">' + A.oui + "</button></div></div></div>";
    hoteFenetre().appendChild(o);
    let fini = false; const fin = v => { if (fini) return; fini = true; o.remove(); ok(v); };
    o.querySelector(".rg-x").addEventListener("click", () => fin(false)); o.addEventListener("click", ev => { if (ev.target === o) fin(false); });
    o.addEventListener("keydown", ev => { if (ev.key === "Escape") fin(false); });
    o.querySelector('[data-uc="non"]').addEventListener("click", () => fin(false)); o.querySelector('[data-uc="oui"]').addEventListener("click", () => fin(true));
    o.querySelector('[data-uc="non"]').focus();
  });
}

/* ---------- l'ouverture : la carte en plein écran, rien ne part avant ▶ (Théo, 08/12/2026) ----------
   « 🧭 Partir » (la case) ouvre DIRECTEMENT la carte 3D en plein écran, écran net. Un encadré en bas : ▶ Partir (le chrono part là, pas avant ;
   les balises ne sont demandées au serveur qu'à ce moment-là), ✕ Plus tard. Le ▶ n'est actif qu'une fois la carte 3D vraiment dessinée.
   🩹 Écran vide sur iPhone (08/12) : le navigateur peut couper la 3D (contexte WebGL perdu : mémoire, trop de 3D ouvertes) ; la page Course ne la relançait
   que 2 fois par session (GP_RELANCES) et le plein écran restait blanc. Ici, on surveille : carte pas prête au bout de ORI_CARTE_MS, ou coupée en route
   → message clair + « ↻ Réessayer » (qui relance la 3D), jamais un écran vide. */
const ORI_CARTE_MS = 12000, ORI_COUPEE_MS = 3000;
async function lancerOrientation(jeu, bt) {
  const P = ORI_PARCOURS[jeu]; if (!P) return;
  const apercu = P.mois ? typeof ori27Apercu === "function" && ori27Apercu() : typeof aventApercu === "function" && aventApercu(), essai = apercu || oriFermee(jeu);   // 🧭 2027 : l'aperçu admin à une date
  // 🩹 09/12/2026 (Théo : « ça demande du réseau alors que non ») : SOURCE reste « cache » pendant l'ouverture rapide ou après une micro-coupure
  //    (événement offline) ; on ne bloque plus là-dessus : seul un téléphone vraiment hors ligne est arrêté, sinon c'est le serveur (op « debut ») qui tranche
  const enLigne = P.mois ? navigator.onLine !== false : typeof aventEnLigne === "function" && (aventEnLigne() || (typeof SOURCE !== "undefined" && SOURCE === "cache" && navigator.onLine !== false && !simulation() && aventPeriode()));
  if (!apercu && !enLigne) { toast(navigator.onLine === false ? "📶 La course d'orientation demande du réseau au départ." : "📶 La course d'orientation n'est pas ouverte en ce moment."); return; }
  // la case et le calendrier se referment : la course se joue sur la carte de la page Course, en Visite 3D, en plein écran
  document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); });
  document.querySelectorAll(".av-ov").forEach(x => x.fermer ? x.fermer() : x.remove());
  if (ORI && ORI.veille) clearInterval(ORI.veille);
  ORI = { jeu, circuit: P.circuit, b: null, k: 0, passes: [], t0: 0, jeton: "", essai, apercu, fin: false, vus: [], np: 0, ps: 0, pc: 0, pause: null, ouvert: Date.now(), reprise: !essai && !!oriCourseLue(jeu) };
  oriOuvrirCarte();
  if (!ORI) return;   // 🩹 08/12 : la carte n'était pas affichée, oriOuvrirCarte a déjà tout refermé et prévenu (plus de plantage « veille »)
  ORI.veille = setInterval(oriVeiller, 250);
  if (window.SONS && SONS.clic) SONS.clic();
}
/** la page Course, la Visite 3D, le plein écran (rappelé par « ↻ Réessayer ») */
function oriOuvrirCarte(relancer) {
  const P = ORI && ORI_PARCOURS[ORI.jeu]; if (!P) return;
  // 🩹 09/12/2026 (Kévin, sur PC : « la course se joue sur la carte de l'Atelier… ») : comme l'enquête et la photo, on remet d'abord la page Course
  //    sur la carte du mois (mode 🏁 Bourse, manche par défaut, 3D en Visite), quel que soit l'endroit où le joueur l'avait laissée (🎮 Jeux, autre manche, 2D)
  try { preparerCarteGP(P.mois || 202612); } catch (e) { }
  try { if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (e) { }
  try { const pi0 = document.getElementById("gp-piste"); if (P.mois && pi0 && pi0.dataset.circuit !== P.circuit && typeof etapesGP === "function") { GP_CHAUFFE = false;   // 🧭 2027 (10/12/2026) : la manche du mois de la course
    const i = etapesGP(Math.floor(P.mois / 100)).findIndex(e => e.k === P.mois); if (i >= 0) { GP_ETAPE = i; rendreTrophees(); } } } catch (e) { }
  try { let pi0 = document.getElementById("gp-piste"); if (!P.mois && pi0 && pi0.dataset.circuit !== P.circuit && typeof GP_CHAUFFE !== "undefined" && !GP_CHAUFFE) { GP_CHAUFFE = true; GP_ETAPE = null; rendreTrophees(); } } catch (e) { }
  const pi = document.getElementById("gp-piste");
  if (!pi || pi.dataset.circuit !== P.circuit) { const R = ORI; oriFermer(); toast("🧭 La course se court sur la carte de " + P.lieu + " : elle n'est pas affichée sur la page Course."); return R; }
  const avant = SANS_AIDE_VUE; SANS_AIDE_VUE = true;   // pas la longue bulle d'aide de la Visite : l'encadré du départ dit l'essentiel
  try {
    if (relancer) { GP_RELANCES = 0; if (GP_INST) { try { GP_INST.api.detruire(); } catch (e) { } try { GP_INST.boite.remove(); } catch (e) { } GP_INST = null; } }
    ETAT.gp2d = "0"; if (vuesV2(P.circuit)) choisirVueGP("visite"); else { garder(); rendreTrophees(); }
    if (relancer && GP_INST === null) rendreTrophees();
  } catch (e) { } finally { SANS_AIDE_VUE = avant; }
  const pl = document.getElementById("gp-plein-gros") || document.getElementById("gp-plein"); if (pl && !GP_PLEIN) pl.click();   // en grand : la carte entière à l'écran
  oriNet(true);
  ORI.ouvert = Date.now(); ORI.pret = 0; ORI.img = null;
  setTimeout(() => { if (ORI && ORI.t0 && typeof cameraAuDepart === "function") cameraAuDepart(); poserOrientationDOM(); }, 60);
}
/** la carte 3D est-elle vraiment là ? (3D montée, dans la page, pas coupée par le navigateur, au moins une image dessinée) */
function oriCarteOk() {
  const pi = document.getElementById("gp-piste"), a = GP_INST && GP_INST.api;
  if (!pi || !a || a.type !== "3d" || pi.classList.contains("en2d") || !GP_INST.boite || !GP_INST.boite.isConnected) return false;
  const cv = GP_INST.boite.querySelector("canvas"); if (!cv || !cv.width || !cv.clientWidth) return false;
  if (!cv.oriEcoute) { cv.oriEcoute = 1; cv.addEventListener("webglcontextlost", () => { cv.oriPerdu = 1; }); cv.addEventListener("webglcontextrestored", () => { cv.oriPerdu = 0; }); }
  if (cv.oriGl === undefined) try { cv.oriGl = cv.getContext("webgl2") || cv.getContext("webgl") || null; } catch (e) { cv.oriGl = null; }   // la toile a déjà son contexte : on le relit, rien n'est créé
  if (cv.oriGl && cv.oriGl.isContextLost && cv.oriGl.isContextLost()) return false;   // coupé avant qu'on écoute
  return !cv.oriPerdu && !!ORI && ORI.img === GP_INST;
}
/** toutes les 250 ms : chrono, carte prête ou non, limite de pause (indépendant des images : la 3D s'endort quand rien ne bouge) */
function oriVeiller() {
  const R = ORI; if (!R) return; if (R.fin) { clearInterval(R.veille); return; }
  if (!GP_PLEIN && !R.t0 && Date.now() - R.ouvert > 1500) { oriFermer(); return; }   // plein écran refermé avant le départ (bouton retour…) : rien n'est parti
  const pi = document.getElementById("gp-piste"); if (pi && (pi !== R.dom || !pi.querySelector(".ori-hud, .ori-dep"))) poserOrientationDOM();
  if (GP_PLEIN) oriNet(true);
  // 💻 (10/12/2026) ordinateur : Échap en pleine course ferme le grand écran mais le chrono continue (voulu) : on le dit, une fois par sortie
  if (GP_PLEIN) R.plein = true;
  else if (R.plein) { R.plein = false; if (R.t0 && !R.fin && document.documentElement.classList.contains("ordi") && typeof toast === "function") { const P = ORI_PARCOURS[R.jeu] || {};
    toast("⏱️ Le chrono continue : reprends ta course ici, sur la carte" + (P.caseAvent ? ", ou plus tard par la case du " + P.caseAvent : "") + "."); } }
  const ok = oriCarteOk(), now = Date.now();
  if (ok) { R.pret = R.pret || now; R.coupe = 0; } else { R.pret = 0; if (!R.coupe) R.coupe = now; }
  const err = !ok && (R.t0 ? now - R.coupe > ORI_COUPEE_MS : now - R.ouvert > ORI_CARTE_MS);
  oriEtat(ok && now - R.pret >= 800, err);   // ▶ actif seulement si la carte tient depuis un moment (une 3D coupée juste après sa 1re image ne compte pas)
  if (R.t0) { const c = R.dom && R.dom.querySelector(".ori-chr span"); if (c) c.textContent = oriDuree(oriEcoule()); oriCompteIndice();
    if (R.zs && oriNiveau() !== R.niv) { const a = GP_INST && GP_INST.api; oriIndices(a, !!R.libre); try { if (a && a.reveiller) a.reveiller(); } catch (e) { } } }   // 💡 l'indice s'allume même si la 3D dort
  if (R.pause && R.pause.ok && !R.pause.envoi) { const reste = Math.max(0, ORI_PAUSE_S - R.ps - (now - R.pause.d) / 1000), v = R.dom && R.dom.querySelector(".ori-voile [data-reste]");
    if (v) v.textContent = oriMinSec(reste);
    if (reste <= 0) repriseOrientation(true); }
}
function oriMinSec(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0"); }
/** l'encadré du départ (▶ actif seulement carte prête) et le message « carte indisponible » */
function oriEtat(ok, err) {
  const R = ORI, pi = R && R.dom; if (!pi) return;
  const go = pi.querySelector("[data-ori-go]");
  if (go && !go.dataset.envoi) { const v = ok ? "1" : "0"; if (go.dataset.pret !== v) { go.dataset.pret = v; go.disabled = !ok; go.innerHTML = ok ? (R.reprise ? "▶<small>Reprendre ma course</small>" : "▶<small>Partir</small>") : "⏳<small>La carte se charge…</small>"; } }
  const e = pi.querySelector(".ori-err");
  if (pi.classList.contains("ori-erreur") !== !!(err || (e && !ok))) pi.classList.toggle("ori-erreur", !!(err || (e && !ok)));   // la carte morte (blanche ou figée) est cachée derrière le message
  if (err && !e) {
    pi.insertAdjacentHTML("beforeend", '<div class="ori-err" role="alertdialog" aria-label="Carte 3D indisponible"><b>🗺️ La carte 3D ne s\'affiche pas</b>' +
      "<p>Ton téléphone n'a pas réussi à dessiner la carte (mémoire pleine, ou trop d'applis ouvertes). Ferme les autres applis puis réessaie.</p>" +
      "<p class=\"ori-err-c\">" + (R.t0 && !R.essai ? "⏱️ Attention : ton chrono continue pendant ce temps." : "⏱️ Rien n'est parti : ton chrono n'a pas démarré.") + "</p>" +
      '<div class="btn-row"><button class="btn ghost" type="button" data-ori-errx>✕ Fermer</button><button class="btn acc" type="button" data-ori-re>↻ Réessayer</button></div></div>');
    const x = pi.querySelector(".ori-err");
    x.querySelector("[data-ori-re]").addEventListener("click", ev => { ev.stopPropagation(); x.remove(); oriOuvrirCarte(true); });
    x.querySelector("[data-ori-errx]").addEventListener("click", ev => { ev.stopPropagation(); if (ORI && ORI.t0) abandonnerOrientation(); else oriFermer(true); });
  } else if (!err && e && ok) e.remove();
}

/* ---------- ▶ le vrai départ ---------- */
async function partirOrientation(bt) {
  const R = ORI; if (!R || R.t0 || !oriCarteOk()) return;
  const P = ORI_PARCOURS[R.jeu];   // la confirmation « une seule tentative » a été donnée dans la case, juste avant d'ouvrir la carte
  const lib = bt ? bt.innerHTML : ""; if (bt) { bt.disabled = true; bt.dataset.envoi = "1"; bt.innerHTML = "⏱️ Départ…"; }
  let b = null, jeton = "", depuis = 0, pz = null, arr = null;
  if (R.apercu) { b = (ORI_EXEMPLE[P.circuit] || []).map(p => p.slice()); arr = P.photo && typeof ORI27_ARR_EX !== "undefined" ? ORI27_ARR_EX[P.circuit] : null; }
  else { const rep = await posterAdmin(oriCorps(R.jeu, "debut"), 25000).catch(() => null);
    if (ORI !== R) return;
    if (!rep || !rep.ok || !Array.isArray(rep.balises)) { if (bt) { delete bt.dataset.envoi; bt.dataset.pret = ""; bt.disabled = false; bt.innerHTML = lib; } toast(rep && rep.message ? "🧭 " + rep.message : "📶 Départ impossible (réseau ?) : réessaie dans un instant."); return; }
    arr = P.photo && rep.arrivee && Array.isArray(rep.arrivee.p) ? rep.arrivee : null;
    b = rep.balises.slice(); jeton = typeof rep.jeton === "string" ? rep.jeton : ""; R.essai = R.essai || rep.essai === true;
    if (rep.reprise && typeof rep.depuis === "number" && isFinite(rep.depuis)) depuis = Math.max(0, rep.depuis);
    if (rep.pauses && typeof rep.pauses === "object") pz = rep.pauses; }
  if (arr) { b.push(arr.p.slice()); R.photo = { url: oriPhoto(arr) }; } else R.photo = null;
  Object.assign(R, { b, jeton, t0: Date.now() - depuis * 1000, vus: b.map(() => false), k: 0, passes: [], np: pz ? +pz.n || 0 : 0, ps: pz ? +pz.s || 0 : 0, pc: 0 });
  if (!R.essai) { const c = oriCourseLue(R.jeu);   // ⚠️ reprise : les balises déjà prises de CETTE course (même jeton), jamais au-delà du temps écoulé
    if (c && c.jeton === jeton && Array.isArray(c.passes) && c.passes.length < b.length && c.passes.every(x => typeof x === "number" && x <= depuis + 1)) { R.passes = c.passes.slice(); R.k = c.passes.length; }
    oriCourseGarder(R); if (depuis) toast("⏱️ Course reprise : le chrono a continué (" + oriDuree(depuis) + "). Cherche " + (oriArrivee(R.k) ? "l'arrivée secrète 🏁" : "la balise n°" + (R.k + 1)) + "."); }
  if (typeof cameraAuDepart === "function") cameraAuDepart();
  poserOrientationDOM();
  if (R.photo && R.photo.url && !R.k) toast("🧭 Cherche la balise n°1 " + (oriLieuK() || "en zoomant sur la carte") + ". En haut à droite : la photo de l'arrivée 🏁, pas celle des balises.");
  if (window.SONS && SONS.clic) SONS.clic();
}

/* ---------- 📸 la photo mystère ---------- */
/** la vue de l'arrivée secrète, prise par la carte 3D de ce téléphone (A = { p: [x, y, z], v: [zoom, inclinaison, orbite] }), en 3:2, l'arrivée au centre.
    La caméra revient aussitôt où elle était (tout dans la même tâche : rien ne se voit à l'écran). "" si impossible : les cercles aident alors tout de suite. */
function oriPhoto(A) {
  const api = GP_INST && GP_INST.api; if (!api || api.type !== "3d" || !api.viser || !api.photo || !api.projeter) return "";
  try {
    const z0 = api.zoom(), o0 = api.orbite(), c0 = api.cible(), v = A.v || [.2, .6, 0], t = api.taille();
    const voit = api.voitures ? api.voitures() : false; if (voit) api.voitures(false);   // sans les voitures : elles bougent, elles tromperaient
    api.viser([A.p[0], A.p[2]], v[0], v[1], v[2]);
    const cv = GP_INST.boite.querySelector("canvas"), e0 = api.photo(160, .5) && api.projeter(A.p); if (voit) api.voitures(true);
    if (!cv || !e0 || !e0.vis) { api.viser([c0.x, c0.z], z0, .72, o0); return ""; }
    const k = cv.width / t.w, L = Math.min(t.w, t.h * 1.5) * .94, H = L / 1.5, x = Math.max(0, Math.min(t.w - L, e0.x - L / 2)), y = Math.max(0, Math.min(t.h - H, e0.y - H / 2));
    const c = document.createElement("canvas"); c.width = 540; c.height = 360; c.getContext("2d").drawImage(cv, x * k, y * k, L * k, H * k, 0, 0, 540, 360);
    const u = c.toDataURL("image/jpeg", .84);
    api.viser([c0.x, c0.z], z0, .72, o0); api.photo(160, .5);
    return u;
  } catch (e) { return ""; }
}
/** la photo à l'écran : n morceaux découverts sur 6 ; petite dans un coin, grande quand on la touche (la carte reste libre autour) */
function oriPhotoHtml(R) {
  if (!R.photo) return "";
  if (!R.photo.url) return "";
  return '<button class="ori-ph" type="button" aria-expanded="false"><span class="ori-ph-g">' + [0, 1, 2, 3, 4, 5].map(i => '<i data-m="' + i + '" style="background-position:' + (i % 3) * 50 + "% " + (i > 2 ? 100 : 0) + '%">?</i>').join("") + '</span><small></small></button>';
}
function oriPhotoMaj(nouveau) {
  const R = ORI, b = R && R.dom && R.dom.querySelector(".ori-ph"); if (!b || !R.photo) return; const n = Math.min(R.k, 6);
  b.querySelectorAll("i").forEach(i => { const rang = ORI_MORCEAUX.indexOf(+i.dataset.m), vu = rang < n; if (vu && !i.classList.contains("vu")) { i.style.backgroundImage = 'url("' + R.photo.url + '")'; i.classList.add("vu"); if (nouveau) i.classList.add("neuf"); } });
  b.querySelector("small").textContent = n >= 6 ? "🏁 L'arrivée est au milieu" : "🏁 Photo de l'arrivée · " + n + "/6"; b.classList.toggle("complete", n >= 6);
  b.setAttribute("aria-label", "Photo mystère : " + n + " morceau" + (n > 1 ? "x" : "") + " sur 6. Toucher pour l'agrandir ou la réduire.");
}
function oriPhotoGrand(on) { const b = ORI && ORI.dom && ORI.dom.querySelector(".ori-ph"); if (b) { b.classList.toggle("grand", !!on); ORI.dom.classList.toggle("ori-phg", !!on); b.setAttribute("aria-expanded", on ? "true" : "false"); } }

/* ---------- ⏸ la pause (Théo, 08/12/2026) : aucun avantage ----------
   La carte est COUVERTE (voile opaque) et les balises éteintes : impossible de repérer pendant la pause. Le chrono s'arrête : le serveur note l'heure
   de la pause et de la reprise (ops « pause » / « reprise », Orientation.js), et retire ce temps, au plus ORI_PAUSES pauses et ORI_PAUSE_S s en tout ;
   au-delà, le chrono repart tout seul. Une pause jamais reprise (appli fermée) ne compte pas : le chrono a continué, comme quand on quitte.
   Le temps retiré ici est celui que le serveur a compté (jamais plus) : sans réponse du serveur, la pause ne compte pas et on le dit. */
const ORI_PAUSES = 3, ORI_PAUSE_S = 900;
async function pauseOrientation() {
  const R = ORI; if (!R || !R.t0 || R.fin || R.pause) return;
  if (R.np >= ORI_PAUSES || R.ps >= ORI_PAUSE_S - 1) { toast("⏸ Plus de pause possible : " + ORI_PAUSES + " pauses ou " + Math.round(ORI_PAUSE_S / 60) + " min au plus par course."); return; }
  const x = R.pause = { d: Date.now(), ok: !!R.essai }; R.np++;
  { const t = document.getElementById("toast"); if (t) t.hidden = true; }   // rien par-dessus le voile
  poserVoileOri();
  if (window.SONS && SONS.clic) SONS.clic();
  if (R.essai) return;
  const rep = await posterAdmin(oriCorps(R.jeu, "pause", { jeton: R.jeton }), 15000).catch(() => null);
  if (ORI !== R || R.pause !== x) return;
  if (rep && rep.ok && rep.pause) { x.ok = true; if (typeof rep.n === "number") R.np = rep.n; if (typeof rep.s === "number") R.ps = rep.s; poserVoileOri(); return; }
  R.pause = null; R.np = Math.max(0, R.np - 1); poserVoileOri();
  toast(rep && rep.message ? "⏸ " + rep.message + " Le chrono continue." : "📶 Pause pas enregistrée (réseau ?) : le chrono continue.");
}
async function repriseOrientation(auto) {
  const R = ORI, x = R && R.pause; if (!x || !x.ok || x.envoi) return;
  const local = Math.max(0, (Date.now() - x.d) / 1000), compte = Math.min(local, Math.max(0, ORI_PAUSE_S - R.ps));
  let credit = compte;
  if (!R.essai) { x.envoi = true; poserVoileOri();
    let rep = null; for (let n = 0; n < 3 && !(rep && rep.ok); n++) { if (n) await new Promise(r => setTimeout(r, 1500)); rep = await posterAdmin(oriCorps(R.jeu, "reprise", { jeton: R.jeton }), 15000).catch(() => null); }
    if (ORI !== R) return;
    credit = rep && rep.ok && typeof rep.credit === "number" && isFinite(rep.credit) ? Math.max(0, Math.min(rep.credit, local)) : 0;   // jamais plus que ce que le serveur a compté
    if (rep && rep.ok && typeof rep.s === "number") R.ps = rep.s; else R.ps += credit;
    if (!(rep && rep.ok)) toast("📶 Reprise pas enregistrée (réseau ?) : cette pause ne compte pas, le chrono a continué.");
  } else R.ps += credit;
  R.pc += credit; R.pause = null; poserVoileOri();
  if (auto) toast("⏱️ Pause terminée (" + Math.round(ORI_PAUSE_S / 60) + " min au plus) : le chrono repart.");
  if (window.SONS && SONS.clic) SONS.clic();
}
/** le voile de la pause (opaque : on ne voit plus la carte) et le bouton ⏸ du bandeau */
function poserVoileOri() {
  const R = ORI, pi = R && R.dom; if (!pi) return;
  const v = pi.querySelector(".ori-voile"), x = R.pause;
  const bp = pi.querySelector(".ori-p"); if (bp) { const reste = Math.max(0, ORI_PAUSES - R.np), fini = !reste || R.ps >= ORI_PAUSE_S - 1; bp.disabled = fini || !!x;
    bp.setAttribute("aria-label", fini ? "Plus de pause possible" : "Pause (" + reste + " restante" + (reste > 1 ? "s" : "") + ")"); const n = bp.querySelector("small"); if (n) n.textContent = reste; }
  if (!x) { if (v) v.remove(); pi.classList.remove("ori-enpause"); return; }
  pi.classList.add("ori-enpause");
  const reste = Math.max(0, ORI_PAUSE_S - R.ps - (Date.now() - x.d) / 1000), resteN = Math.max(0, ORI_PAUSES - R.np);
  const html = "<b class=\"ori-voile-t\">⏸\uFE0F En pause</b>" +
    (x.ok ? "<p>⏱️ Chrono arrêté à <b>" + oriDuree(oriEcoule()) + "</b>. La carte est cachée : pas de repérage pendant la pause.</p>" +
      "<p class=\"ori-voile-r\">Le chrono repart tout seul dans <b data-reste>" + oriMinSec(reste) + "</b>. " + (resteN ? "Encore " + resteN + " pause" + (resteN > 1 ? "s" : "") + " après celle-ci." : "C'était ta dernière pause.") + "</p>" +
      (!R.essai ? "<p class=\"ori-voile-r\">Si tu fermes l'appli pendant la pause, elle ne compte pas : le chrono continue.</p>" : "")
      : "<p>⏳ Mise en pause…</p>") +
    '<div class="btn-row"><button class="btn acc" type="button" data-ori-reprendre' + (x.ok && !x.envoi ? "" : " disabled") + ">" + (x.envoi ? "⏳ Reprise…" : "▶ Reprendre") + "</button></div>";
  if (!v) { pi.insertAdjacentHTML("beforeend", '<div class="ori-voile" role="dialog" aria-modal="true" aria-label="Course en pause">' + html + "</div>");
    const w = pi.querySelector(".ori-voile"); ["pointerdown", "pointermove", "wheel", "touchstart", "touchmove", "click", "dblclick"].forEach(t => w.addEventListener(t, ev => { ev.stopPropagation(); if (t !== "click" && t !== "pointerdown" && t !== "touchstart" && ev.cancelable) ev.preventDefault(); }, { passive: false }));
    w.addEventListener("click", ev => { if (ev.target.closest("[data-ori-reprendre]")) repriseOrientation(false); }); }
  else v.innerHTML = html;
  pi.querySelectorAll(".ori-b").forEach(b => { b.style.opacity = "0"; b.style.pointerEvents = "none"; b.dataset.vu = "0"; });
}

/* ---------- l'affichage pendant la course ---------- */
/** 🧹 écran net (Théo, 08/12/2026, comme la fouille) : la carte seule + le bandeau balise/chrono (et ses ⏸ ✕) ;
    la barre du haut et son ✕ reviennent à l'arrivée ou si on quitte. Classe « net » sur le plein écran (js/4-grandprix.js ne la touche pas) */
function oriNet(on) {
  const P = typeof GP_PLEIN !== "undefined" && GP_PLEIN; if (!P || !P.o || P.o.classList.contains("net") === !!on) return;
  P.o.classList.toggle("net", !!on);
  try { if (GP_INST && GP_INST.api && GP_INST.api.redim) { GP_INST.api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); } } catch (e) { }
}
function poserOrientationDOM() {
  const pi = document.getElementById("gp-piste"); if (!pi) return;
  pi.querySelectorAll(".ori-hud, .ori-b, .ori-fin, .ori-dep, .ori-go, .ori-voile, .ori-err, .ori-zone, .ori-ind, .ori-ph").forEach(e => e.remove()); pi.classList.remove("ori-enpause", "ori-erreur", "ori-phg");
  if (!ORI) return;
  ORI.dom = pi; ORI.m = {};
  if (!ORI.t0) {   // avant ▶ : la carte, et l'encadré du départ en bas
    const P = ORI_PARCOURS[ORI.jeu];
    pi.insertAdjacentHTML("beforeend", '<div class="ori-dep" role="dialog" aria-label="Départ de la course d\'orientation"><b class="ori-dep-t">🧭 ' + esc(P.nom) + "</b>" +
      (ORI.reprise ? "<p>⏱️ <b>Ta course est déjà lancée : le chrono tourne depuis ton départ.</b> Touche ▶ pour reprendre là où tu en étais.</p>"
        : "<p>" + P.n + " balises à trouver dans l'ordre" + (P.photo ? ", puis l'<b>arrivée secrète</b> 🏁. 📸 Chaque balise découvre un morceau de la photo qui montre où elle est" : "") + ". Les balises n'apparaissent qu'après le départ, et seulement de près. Glisse pour tourner, pince pour zoomer.</p>" + oriVoici(!!P.photo) +
          '<p class="ori-dep-c">⏱️ Le chrono part quand tu touches le gros <b>▶ Partir</b>. ⏸\uFE0F Pause : ' + ORI_PAUSES + " fois, " + Math.round(ORI_PAUSE_S / 60) + " min en tout, carte cachée.</p>" +
          (P.photo ? "<p>🔎 Pour chaque balise, un <b>indice</b> te dit près de quoi chercher. Après 1 minute, un cercle s'allume.</p>" : "<p>💡 Bloqué ? Au bout d'1 minute, une zone s'allume sur la carte.</p>")) +
      (ORI.essai ? '<p class="ori-dep-ap">👁️ Essai : ' + (ORI.apercu ? "balises d'exemple, " : "") + "rien n'est envoyé.</p>" : "") +
      '<div class="btn-row"><button class="btn ghost" type="button" data-ori-tard>✕ Plus tard</button></div></div>' +
      '<button class="ori-go" type="button" data-ori-go disabled>⏳ La carte se charge…</button>');
    const d = pi.querySelector(".ori-dep"), g = pi.querySelector(".ori-go"); [d, g].forEach(x => ["pointerdown", "touchstart", "wheel"].forEach(t => x.addEventListener(t, ev => ev.stopPropagation(), { passive: true })));
    g.addEventListener("click", ev => { ev.stopPropagation(); partirOrientation(ev.currentTarget); });
    d.querySelector("[data-ori-tard]").addEventListener("click", ev => { ev.stopPropagation(); oriFermer(true); });
    oriEtat(false, false);
    return;
  }
  const N = oriNb();
  pi.insertAdjacentHTML("beforeend", '<div class="ori-hud" role="status" aria-live="polite"><b class="ori-k">' + oriHudK() + '</b><b class="ori-chr">⏱️ <span>' + oriDuree(oriEcoule()) + "</span></b>" +
    '<button class="ori-p" type="button" aria-label="Pause">⏸\uFE0F<small></small></button>' +
    '<button class="ori-x" type="button" aria-label="Quitter la carte (le chrono continue)">✕</button>' + (ORI.essai ? '<small class="ori-ap">👁️ ' + (ORI.apercu ? "aperçu" : "essai") + "</small>" : "") + "</div>" +
    '<svg class="ori-zone" aria-hidden="true" style="display:none"><path class="ori-z1"/><path class="ori-z2"/></svg><div class="ori-ind" role="status" aria-live="polite" hidden></div>' + oriPhotoHtml(ORI) +
    ORI.b.map((p, i) => '<button class="ori-b' + (i < ORI.k ? " pris" : "") + (i === N ? " arr" : "") + '" type="button" data-ori="' + i + '" tabindex="-1" aria-label="' + (i === N ? "L'arrivée secrète" : "Balise n°" + (i + 1)) + '">' +
      (i === N ? ORI_ARR_SVG : ORI_BALISE_SVG) +
      '<span class="ori-n">' + (i === N ? "🏁" : i + 1) + "</span></button>").join(""));
  { const ph = pi.querySelector(".ori-ph"); if (ph) { ["pointerdown", "touchstart", "wheel"].forEach(t => ph.addEventListener(t, ev => ev.stopPropagation(), { passive: true }));
    ph.addEventListener("click", ev => { ev.stopPropagation(); oriPhotoGrand(!ph.classList.contains("grand")); }); oriPhotoMaj(false); if (oriArrivee(ORI.k)) oriPhotoGrand(true); } }
  pi.querySelector(".ori-x").addEventListener("click", ev => { ev.stopPropagation(); abandonnerOrientation(); });
  pi.querySelector(".ori-p").addEventListener("click", ev => { ev.stopPropagation(); pauseOrientation(); });
  pi.querySelectorAll(".ori-b").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); toucherBalise(+b.dataset.ori, b); }));
  { const z = pi.querySelector(".ori-zone"); ORI.zs = { svg: z, p1: z.querySelector(".ori-z1"), p2: z.querySelector(".ori-z2"), ind: pi.querySelector(".ori-ind") }; ORI.niv = -1; ORI.zcle = ""; }
  poserVoileOri();
  if (GP_INST && GP_INST.api) majOrientation(GP_INST.api, pi);
}
/** à chaque image (js/4-grandprix.js, à côté du trésor) : chaque balise suit le décor, seulement en Visite 3D (hélico), de près et sans décor devant */
function majOrientation(api, pi) {
  if (!ORI || ORI.fin) return;
  if (api && api.type === "3d") ORI.img = GP_INST;   // une image dessinée : la carte est là
  oriVoitures(api, ORI, false);
  oriNet(true);   // le plein écran s'ouvre un peu après le départ : posé dès qu'il est là (ne fait rien s'il l'est déjà)
  if (!ORI.t0) { if (!pi.querySelector(".ori-dep")) poserOrientationDOM(); return; }
  if (!pi.querySelector(".ori-hud")) { poserOrientationDOM(); return; }   // la piste a été redessinée (autre vue, plein écran) : on repose tout
  const now = Date.now(); if (!ORI.tc || now - ORI.tc > 100) { ORI.tc = now; const c = pi.querySelector(".ori-chr span"); if (c) c.textContent = oriDuree(oriEcoule()); }
  const libre = !ORI.pause && api.type === "3d" && api.projeter && api.mode() === "helico" && !api.enCours() && !(api.survolEnCours && api.survolEnCours()) && !pi.classList.contains("en2d");
  ORI.libre = libre; oriIndices(api, libre);   // 💡 les cercles de l'indice (léger : rien ne se recalcule si la caméra n'a pas bougé)
  const rc = api.recul ? api.recul() : 1;
  pi.querySelectorAll(".ori-b").forEach(b => {
    const i = +b.dataset.ori, p = ORI.b[i];
    if (i < ORI.k || !libre || (i !== ORI.k && oriArrivee(i))) {   // 🏁 l'arrivée secrète n'existe pas avant la 6e balise
      if (b.dataset.vu !== "0") { b.style.opacity = "0"; b.style.pointerEvents = "none"; b.dataset.vu = "0"; } return; }
    const e = api.projeter(p), d = e && e.vis ? e.d / rc : 1e9;
    let cache = d >= ORI_VOIR;
    if (!cache && api.masque) { const m = ORI.m[i] || (ORI.m[i] = { t: 0, r: false }); if (now - m.t > 160) { m.t = now; m.r = api.masque(p); } cache = m.r; }   // le décor devant ? (relu au plus ~6 fois par seconde)
    if (cache) { if (b.dataset.vu !== "0") { b.style.opacity = "0"; b.style.pointerEvents = "none"; b.dataset.vu = "0"; } return; }
    const al = Math.min(1, (ORI_VOIR - d) / 18), s = oriArrivee(i) ? Math.max(18, Math.min(34, 1700 / d)) : Math.max(26, Math.min(52, 2500 / d)), num = d < ORI_NUM;
    b.style.transform = "translate3d(" + e.x.toFixed(1) + "px," + e.y.toFixed(1) + "px,0) translate(-50%,-50%)";
    b.style.width = b.style.height = s.toFixed(0) + "px"; b.style.opacity = al.toFixed(2); b.style.pointerEvents = num ? "auto" : "none";
    if (b.classList.contains("num") !== num) b.classList.toggle("num", num);
    b.dataset.vu = "1"; if (num) ORI.vus[i] = true;
  });
}
function toucherBalise(i, b) {
  if (!ORI || ORI.fin || !ORI.t0 || ORI.pause) return;   // ⏸ en pause : aucune balise
  if (i !== ORI.k) { if (window.SONS && SONS.vibrer) SONS.vibrer(30); b.classList.remove("non"); void b.offsetWidth; b.classList.add("non");
    toast("🧭 Balise n°" + (i + 1) + " : pas encore. Cherche la n°" + (ORI.k + 1) + (i > ORI.k ? ", et retiens où est celle-ci !" : ".")); return; }
  const t = Math.round(oriEcoule() * 10) / 10, avant = ORI.passes.length ? ORI.passes[ORI.passes.length - 1] : 0;
  ORI.passes.push(Math.max(t, avant));
  ORI.k++; b.classList.add("pris"); b.style.pointerEvents = "none";
  if (window.SONS) { if (SONS.succes) SONS.succes(); if (SONS.vibrer) SONS.vibrer(40); }
  const pi = ORI.dom, k = pi && pi.querySelector(".ori-k"); if (k) k.innerHTML = oriHudK();
  oriPhotoMaj(true); if (oriArrivee(ORI.k)) oriPhotoGrand(true);
  oriIndices(GP_INST && GP_INST.api, !!ORI.libre);   // 💡 l'indice de cette balise s'efface tout de suite (la suivante repart de zéro)
  oriCourseGarder(ORI);
  if (!ORI.essai && ORI.jeton) try { posterAdmin(oriCorps(ORI.jeu, "balise", { jeton: ORI.jeton, k: ORI.k }), 15000).catch(() => null); } catch (e) { }   // 07/12 : le serveur note l'heure de la balise (un temps renvoyé plus tard comptera)
  if (ORI.k >= ORI.b.length) finirOrientation(); else toast(oriArrivee(ORI.k) ? ORI.photo.url ? "📸 Photo complète ! L'arrivée secrète est au milieu : trouve cet endroit." : "🏁 Dernière étape : l'arrivée secrète est dans le cercle." : "✅ Balise n°" + (i + 1) + (ORI.photo && ORI.photo.url ? " : un morceau de photo !" : " !") + " Maintenant la n°" + (ORI.k + 1) + (oriLieuK() ? ", " + oriLieuK() : "") + ".");
}
/** le bandeau : « 🧭 Balise 3/6 », puis « 🏁 Arrivée secrète » */
function oriHudK() { const N = oriNb(); return oriArrivee(ORI.k) || (ORI.photo && ORI.k > N) ? "🏁 Arrivée secrète" : "🧭 Balise <span>" + Math.min(N, ORI.k + 1) + "</span>/" + N; }
/* ---------- 💡 les indices (Théo, 08/12/2026 : « pour les balises, peut-être mettre quelques indices, non ? Car c'est compliqué sinon ») ----------
   Gratuits et automatiques, rien n'est envoyé (le serveur n'a rien à vérifier). Calculés sur le téléphone à partir des balises reçues au ▶.
   Temps de recherche de la balise n°k = chrono de la course (pauses non comptées) − passage de la balise précédente (ou 0) : juste aussi en reprise.
   Dessin : deux anneaux au sol (SVG par-dessus la carte, sous les balises), points du cercle calculés UNE fois par balise ; à chaque image, seulement
   leur projection à l'écran, et seulement si la caméra a bougé. Visibles de loin (vue d'ensemble), pas en pause, ni hors de la Visite hélico. */
const ORI_IND = [{ s: 60, r: 90, n: 48 }, { s: 120, r: 40, n: 32 }];   // Théo (08/12) : « 1 minute de fouille » avant le premier indice
/** l'attente avant le cercle n (0 = grand, 1 = petit) ; l'arrivée sans photo (téléphone qui n'a pas pu la prendre) a le grand cercle tout de suite */
function oriAttente(n) { const R = ORI; return ORI_IND[n].s - (oriArrivee(R.k) && !R.photo.url ? ORI_IND[0].s : 0); }
/* ---------- 🔎 l'indice écrit, dès le départ (Théo, 26/12/2026 : « aller chercher à côté de tel personnage ou tel endroit ») ----------
   Calculé sur le téléphone à partir des lieux de la carte (ORI27_LIEUX) et de la balise reçue au ▶ : rien de secret n'est écrit dans l'appli. */
/** « de » + le nom : du ver, des tasses, de la tour, de l'arbre, d'un portail, de Poséidon */
function oriDe(n) { return n.startsWith("le ") ? "du " + n.slice(3) : n.startsWith("les ") ? "des " + n.slice(4) : /^une? /.test(n) ? "d'" + n : "de " + n; }
/** où est ce point ? « près du chapeau géant » (moins de 80 m ; un nom unique passe avant « un portail », « une tourelle »), « entre A et B » (vraiment entre les deux), sinon « du côté de A » ; "" si la carte n'a pas de lieux */
function oriLieu(circuit, p) {
  const T = typeof ORI27_LIEUX === "object" && ORI27_LIEUX[circuit]; if (!T || !p) return "";
  const d = (x, z, l) => Math.hypot(l[1] - x, l[2] - z), V = new Map();
  T.forEach(l => { const m = d(p[0], p[2], l), v = m + (l[3] || 0) + (/^une? /.test(l[0]) ? 25 : 0), o = V.get(l[0]); if (!o || v < o.v) V.set(l[0], { l, m, v }); });   // le plus proche de chaque nom (les longs décors ont plusieurs points et un handicap)
  const L = [...V.values()].sort((a, b) => a.v - b.v), A = L[0]; if (A.m < 80) return "près " + oriDe(A.l[0]);
  let best = null; const P = L.filter(x => !/^une? /.test(x.l[0])).slice(0, 8);   // de loin : seulement des lieux uniques
  P.forEach((a, i) => P.slice(i + 1).forEach(b => { const e = d(a.l[1], a.l[2], b.l), t = a.m + b.m; if (t < e * 1.2 && (!best || t < best.t)) best = { t, a, b }; }));
  return best && best.t < 300 ? "entre " + best.a.l[0] + " et " + best.b.l[0] : "du côté " + oriDe((P[0] || A).l[0]);
}
/** l'indice écrit de la balise à chercher (jamais pour l'arrivée : c'est la photo qui la montre) */
function oriLieuK() { const R = ORI; return R && R.t0 && R.photo && R.b && !oriArrivee(R.k) && R.k < oriNb() ? oriLieu(R.circuit, R.b[R.k]) : ""; }
/** secondes passées à chercher la balise en cours (0 avant ▶, en fin de course) */
function oriRecherche() { const R = ORI; if (!R || !R.t0 || R.fin || !R.b || R.k >= R.b.length) return 0; return Math.max(0, oriEcoule() - (R.passes.length ? R.passes[R.passes.length - 1] : 0)); }
/** 0 = pas d'indice, 1 = le grand cercle, 2 = + le petit (jamais en pause) */
/** 💡 le compte à rebours de l'indice (Théo, 26/12/2026 : « j'ai pas eu d'indice ») : on sait qu'il arrive, et quand */
function oriCompteIndice() {
  const R = ORI, z = R && R.zs; if (!z || !z.ind || !R.t0 || R.pause || R.fin) return; const n = oriNiveau(), c = z.ind.querySelector(".ori-cp"); if (n >= 2 || !c) return;
  const s = Math.max(1, Math.ceil(oriAttente(n) - oriRecherche())), t = (n ? "Cercle plus petit dans " : oriLieuK() ? "Cercle dans " : "💡 Indice dans ") + s + " s"; if (c.textContent !== t) c.textContent = t;
}
/** 🏎️ sans les voitures pendant la course d'orientation : 5 voitures de moins à dessiner, et rien qui trompe l'œil ; rendues à la fin */
function oriVoitures(api, R, on) { try { if (!api || api.type !== "3d" || !api.voitures) return; if (!on && api.voitures()) { api.voitures(false); R.voit = true; } else if (on && R.voit) { R.voit = false; api.voitures(true); } } catch (e) { } }
function oriNiveau() { if (!ORI || ORI.pause || ORI.fin) return 0; const s = oriRecherche(); return s >= oriAttente(1) ? 2 : s >= oriAttente(0) ? 1 : 0; }
/** les deux cercles de la balise k : centres décalés « au hasard » mais toujours les mêmes pour cette course (graine = jeton + numéro + position) ;
    la balise est dans le grand (à 25-55 m de son centre, rayon 90) et dans le petit (à 10-24 m, rayon 40), le petit tout entier dans le grand */
function oriZones(k) {
  const R = ORI, Z = R.z || (R.z = {}); if (Z[k]) return Z[k];
  const p = R.b[k]; let h = 2166136261; const g = (R.jeton || "exemple") + "|" + R.jeu + "|" + k + "|" + p.join(",");
  for (let i = 0; i < g.length; i++) { h ^= g.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a1 = rnd() * Math.PI * 2, d1 = 25 + rnd() * 30, a2 = a1 + (rnd() - .5) * Math.PI / 2, d2 = 10 + rnd() * 14;
  const c1 = [p[0] + Math.cos(a1) * d1, p[2] + Math.sin(a1) * d1], c2 = [p[0] + Math.cos(a2) * d2, p[2] + Math.sin(a2) * d2], y = p[1] - 1.2;
  const cercle = (c, I) => Array.from({ length: I.n + 1 }, (_, i) => { const a = i / I.n * Math.PI * 2; return [c[0] + Math.cos(a) * I.r, y, c[1] + Math.sin(a) * I.r]; });
  return (Z[k] = { c: [c1, c2], y, pts: [cercle(c1, ORI_IND[0]), cercle(c2, ORI_IND[1])] });
}
/** un cercle du sol → tracé SVG à l'écran (un bout derrière la caméra coupe le trait au lieu de le tordre) */
function oriTrace(api, pts) { let d = "", up = false; for (const q of pts) { const e = api.projeter(q); if (!e || e.x === undefined) { up = false; continue; } d += (up ? "L" : "M") + e.x.toFixed(1) + " " + e.y.toFixed(1); up = true; } return d; }
/** le bandeau et les cercles (chaque image depuis majOrientation, et toutes les 250 ms depuis oriVeiller quand le niveau change) */
function oriIndices(api, libre) {
  const R = ORI, z = R && R.zs; if (!z || !z.svg || !z.svg.isConnected) return;
  const niv = R.t0 ? oriNiveau() : 0;
  if (niv !== R.niv || R.k !== R.nivK) { R.niv = niv; R.nivK = R.k; R.zcle = ""; z.svg.dataset.niv = niv;
    if (niv) { z.ind.innerHTML = niv === 1 ? (oriLieuK() ? "💡 Elle" : "💡 <b>Indice</b> : " + (oriArrivee(R.k) ? "l'arrivée" : "la balise n°" + (R.k + 1))) + " est dans le <b class=\"ori-i1\">cercle jaune</b>" : (oriLieuK() ? "💡 Plus près : elle" : "💡 <b>Plus près</b> : " + (oriArrivee(R.k) ? "l'arrivée" : "la n°" + (R.k + 1))) + " est dans le <b class=\"ori-i2\">cercle orange</b>"; z.ind.hidden = false; }
    else { z.ind.innerHTML = ""; z.ind.hidden = !R.t0; }
    const lieu = oriLieuK(); if (lieu) z.ind.insertAdjacentHTML("afterbegin", '<span class="ori-lieu">🔎 Balise n°' + (R.k + 1) + " : <b>" + esc(lieu) + "</b></span>");
    if (niv < 2) z.ind.insertAdjacentHTML("beforeend", '<small class="ori-cp" aria-hidden="true"></small>'); oriCompteIndice(); }
  if (!niv || !libre || !api || !api.projeter) { if (z.svg.style.display !== "none") { z.svg.style.display = "none"; R.zcle = ""; } return; }
  const Z = oriZones(R.k), a = api.projeter(Z.pts[0][0]), b = api.projeter(Z.pts[0][12]);
  const cle = R.k + "|" + niv + "|" + (a && a.x !== undefined ? a.x.toFixed(1) + "," + a.y.toFixed(1) : "-") + "|" + (b && b.x !== undefined ? b.x.toFixed(1) + "," + b.y.toFixed(1) : "-") + "|" + (api.taille ? api.taille().w : 0);
  if (cle === R.zcle) return;   // la caméra n'a pas bougé : rien à redessiner
  R.zcle = cle;
  z.p1.setAttribute("d", oriTrace(api, Z.pts[0])); z.p2.setAttribute("d", niv >= 2 ? oriTrace(api, Z.pts[1]) : "");
  if (z.svg.style.display) z.svg.style.display = "";
}
/** avant ▶ (ou carte impossible) : on referme sans rien envoyer ; plein = fermer aussi le plein écran */
function oriFermer(plein) {
  const R = ORI; if (!R) return; if (R.veille) clearInterval(R.veille); ORI = null; oriVoitures(GP_INST && GP_INST.api, R, true); oriNet(false);
  const pi = R.dom || document.getElementById("gp-piste"); if (pi) { pi.querySelectorAll(".ori-hud, .ori-b, .ori-fin, .ori-dep, .ori-go, .ori-voile, .ori-err, .ori-zone, .ori-ind, .ori-ph").forEach(e => e.remove()); pi.classList.remove("ori-enpause", "ori-erreur", "ori-phg"); }
  if (plein) try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { }
}
function abandonnerOrientation() {
  if (!ORI) return; const essai = ORI.essai, parti = !!ORI.t0, jeu = ORI.jeu; oriFermer(false);
  const ou = oriDe2027(jeu) ? "🎮 Jeux › Jouer" : "la case du 9";
  if (parti) toast(essai ? "🧭 Essai arrêté." : "✕ Tu quittes la carte, mais le chrono continue ! Reprends ta course depuis " + ou + ".", essai ? undefined : { reste: true });
}

/* ---------- l'arrivée ---------- */
async function finirOrientation() {
  const R = ORI; if (!R) return; R.fin = true; if (R.veille) clearInterval(R.veille); oriVoitures(GP_INST && GP_INST.api, R, true); oriNet(false);   // l'arrivée : la barre du haut et son ✕ reviennent
  const s = R.passes[R.passes.length - 1], pi = R.dom;
  if (pi) { pi.querySelectorAll(".ori-b, .ori-hud .ori-p, .ori-zone, .ori-ind, .ori-ph").forEach(e => e.remove()); const h = pi.querySelector(".ori-hud .ori-chr span"); if (h) h.textContent = oriDuree(s); }
  { const t = document.getElementById("toast"); if (t) t.hidden = true; }   // le dernier « ✅ Balise n°5 ! » ne reste pas derrière l'arrivée
  oriCourseGarder(R);
  if (window.SONS && SONS.klaxon) setTimeout(() => SONS.klaxon("billets"), 250);
  afficherArriveeOri(R, s, null, true);
  if (R.essai) { afficherArriveeOri(R, s, { essai: true }); return; }
  let rep = null;
  for (let n = 0; n < 3 && !(rep && (rep.ok || rep.erreur)); n++) {
    if (n) await new Promise(r => setTimeout(r, 4000));
    rep = await posterAdmin(oriCorps(R.jeu, "score", { score: s, duree: s, jeton: R.jeton, passes: R.passes.slice(), app: typeof appareilJeu === "function" ? appareilJeu() : "",
      repart: oriDe2027(R.jeu) ? 0 : aventRepart(), jetons: 1, essais: 1, temps: s, essaisT: 1 }), 25000).catch(() => null);
  }
  if (rep && rep.ok) { R.envoye = true; oriCourseGarder(R); oriRecu(R.jeu, rep); }
  else if (rep && rep.erreur && rep.erreur !== "reseau") { R.envoye = true; R.refus = rep.message || "temps refusé"; oriCourseGarder(R); }   // refusé par le serveur : la course est jouée quand même (une seule tentative)
  afficherArriveeOri(R, s, rep || { erreur: "reseau" });
}
/** l'arrivée n'avait pas pu partir (réseau) : on renvoie le temps gardé sur le téléphone */
async function renvoyerOrientation(jeu, bt) {
  const c = oriCourseLue(jeu); if (!c || !c.fin) return; if (bt) { bt.disabled = true; bt.textContent = "📤 Envoi…"; }
  const R = { jeu, jeton: c.jeton, passes: c.passes, k: c.passes.length, fin: true, b: c.passes, dom: null };
  const s = c.s, rep = await posterAdmin(oriCorps(jeu, "score", { score: s, duree: s, jeton: c.jeton, passes: c.passes.slice(), app: typeof appareilJeu === "function" ? appareilJeu() : "",
    repart: oriDe2027(jeu) ? 0 : aventRepart(), jetons: 1, essais: 1, temps: s, essaisT: 1 }), 25000).catch(() => null);
  if (rep && (rep.ok || (rep.erreur && rep.erreur !== "reseau"))) { R.envoye = true; if (!rep.ok) R.refus = rep.message || "temps refusé"; oriCourseGarder(R); if (rep.ok) oriRecu(jeu, rep); }
  toast(rep && rep.ok ? "🏁 Temps envoyé : " + oriTempsCourt(s) : "🧭 " + (rep && rep.message || "Toujours pas de réseau : réessaie plus tard."));
  if (bt) { bt.disabled = false; bt.textContent = "📤 Envoyer mon temps"; }
  document.querySelectorAll(".av-case").forEach(x => x.remove()); if (oriDe2027(jeu)) { if (typeof ori27Ouvrir === "function") ori27Ouvrir(ORI_PARCOURS[jeu].mois); } else if (typeof ouvrirCaseAvent === "function") { const n = ORI_PARCOURS[jeu] && ORI_PARCOURS[jeu].caseAvent; if (n) ouvrirCaseAvent(n); }
}
function afficherArriveeOri(R, s, rep, attente) {
  const pi = R.dom; if (!pi || !pi.isConnected) { if (!attente && rep) toast(rep.ok ? "🏁 Course d'orientation : " + oriTempsCourt(s) : "🧭 " + (rep.message || "Temps pas compté (réseau ?).")); return; }
  pi.querySelectorAll(".ori-fin").forEach(e => e.remove());
  const J = JEUX_AVENT[R.jeu], N = ORI_PARCOURS[R.jeu] ? ORI_PARCOURS[R.jeu].n : R.b.length;
  let msg = "";
  if (attente) msg = "⏳ Envoi de ton temps…";
  else if (rep.essai) msg = "👁️ Aperçu : rien n'est envoyé.";
  else if (rep.ok && rep.pasMieux) msg = "Ton record reste <b>" + esc(avFmt(J, +rep.garde)) + "</b>.";
  else if (rep.ok) { const l = oriDe2027(R.jeu) ? (typeof ori27Classement === "function" ? ori27Classement(R.jeu) : []) : classementJeuAvent(R.jeu), moi = moiVrai() || "", r = l.findIndex(x => x.nom === moi) + 1; msg = "✅ Temps enregistré." + (r ? " " + (r === 1 ? "🥇 1er" : r + "e") + " du classement pour l'instant." : ""); }
  else msg = "⚠️ " + esc(rep.message || "Pas de réseau : ton temps est gardé sur ton téléphone. Renvoie-le depuis " + (oriDe2027(R.jeu) ? "🎮 Jeux › Jouer" : "la case du 9") + " (📤 Envoyer mon temps).");
  pi.insertAdjacentHTML("beforeend", '<div class="ori-fin" role="dialog" aria-label="Arrivée de la course d\'orientation"><h4>🏁 Arrivée !</h4><p class="ori-t">' + N + " balises" + (oriDe2027(R.jeu) ? " et l'arrivée secrète" : "") + " en <b>" + oriTempsCourt(s) + "</b></p>" + (R.photo && R.photo.url ? '<img class="ori-fin-ph" alt="La photo mystère" src="' + R.photo.url + '">' : "") + "<p>" + msg + "</p>" +
    '<div class="btn-row"><button class="btn acc" type="button" data-ori-cal>' + (oriDe2027(R.jeu) ? "🎮 Les jeux" : "🎄 Calendrier") + "</button></div></div>");
  const f = pi.querySelector(".ori-fin");
  f.querySelector("[data-ori-cal]").addEventListener("click", ev => { ev.stopPropagation(); ORI = null; pi.querySelectorAll(".ori-hud, .ori-fin, .ori-zone, .ori-ind").forEach(e => e.remove()); try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { } if (oriDe2027(R.jeu)) { if (typeof ori27Retour === "function") ori27Retour(R.jeu); } else if (typeof ouvrirAvent === "function") ouvrirAvent(); });
}
