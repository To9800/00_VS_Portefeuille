/* ============================================================
   Versus · 🧭 LA COURSE D'ORIENTATION (Théo, 05/12/2026)
   ------------------------------------------------------------
   Six balises numérotées sur la carte 3D (la Visite, vue hélico). Il faut les toucher DANS L'ORDRE (1 → 6), le plus vite possible.
   Aucun indice, aucun fantôme (Théo : « les fantômes, personne ne les utilise » ; on ne les met plus dans les nouveaux jeux).
   - Une balise ne se voit que DE PRÈS (moins de ORI_VOIR m de la caméra, jamais à travers le décor), son numéro encore plus près (ORI_NUM) :
     depuis la vue d'ensemble, rien ne se voit. Une balise touchée hors de l'ordre ne compte pas, mais on a vu son numéro : il faut s'en souvenir.
   - Les mêmes balises pour tout le monde. Leurs emplacements ne sont PAS dans l'appli : le serveur (Orientation.js, dépôt privé) ne les donne
     qu'au départ (« avent » op « debut »), seulement à partir du jour de la case et à qui l'a ouverte ce jour-là.
   - Le chrono part au départ (le serveur note l'heure du jeton) et s'arrête à la dernière balise. Le serveur vérifie : temps annoncé proche du
     temps qu'il a mesuré, passages dans l'ordre, au moins ORI_GAP_MIN s entre deux balises (un humain doit dézoomer, se déplacer, rezoomer).
   - Noël 2026 : case 9 de l'Avent (à la place des « potins de l'Atelier » ; nouvelle case : seul l'admin la voit tant que Théo n'a pas ouvert la bascule), sur l'Atelier du Père Noël (abudhabi). Compte dans le classement des
     jeux de Noël comme les autres (meilleur temps, 5·3·2·1). Une seule tentative jusqu'au 24/12 à 23 h 59, comme les autres jeux.
   - 2027 : le moteur est prêt (ORI_PARCOURS : un jeu = un circuit), mais rien n'est au calendrier 2027 (Théo décidera du jour).
   - Aperçu admin (AVENT_APERCU) : balises d'EXEMPLE inventées (pas les vraies), rien n'est envoyé.
   - ⚠️ UNE SEULE TENTATIVE (Théo, 05/12/2026) : on part une fois. Si on quitte, le chrono du serveur continue ; « Reprendre » rend la même course
     (le serveur renvoie le même jeton et le temps écoulé), là où on en était (balises déjà prises gardées sur le téléphone : versus.oriCourse).
     Une fois arrivé : la case montre le temps et le classement, plus de départ (le serveur le refuse aussi).
   - Balises très dures (Théo) : visibles seulement en zoomant tout près (ORI_VOIR), le numéro encore plus près (ORI_NUM), dans des recoins.
   ============================================================ */
const ORI_PARCOURS = { orientation: { circuit: "abudhabi", caseAvent: 9, n: 6, nom: "La course d'orientation", lieu: "l'Atelier du Père Noël" } };
const ORI_VOIR = 46, ORI_NUM = 38, ORI_GAP_MIN = 2;   // mètres du décor (distance caméra / recul, comme le trésor) ; secondes entre deux balises (le serveur vérifie la même chose)
/* balises d'EXEMPLE (aperçu admin et tests) : inventées, différentes des vraies (qui restent sur le serveur) */
const ORI_EXEMPLE = { abudhabi: [[180, 1.5, 300], [400, 1.5, 215], [560, 1.5, 330], [350, 1.5, 455], [262, 1.5, 205], [470, 1.5, 430]] };
let ORI = null;   // la course en cours : { jeu, circuit, b: [[x,y,z]…], k (prochaine, 0 = n°1), passes: [s…], t0 (ms, horloge de l'appareil), jeton, essai, fin, vus: [] }

function oriDuree(s) { s = Math.max(0, +s || 0); const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + " min " + String(Math.floor(r)).padStart(2, "0") : Math.floor(r)) + "," + Math.floor((r * 10) % 10) + " s"; }
/** bascule pas encore ouverte (seul l'admin voit la case) : l'admin fait un essai sur les vraies balises, rien n'est envoyé ni compté */
function oriFermee(jeu) { const P = ORI_PARCOURS[jeu]; return !!(P && P.caseAvent && typeof aventNouveauOuvert === "function" && !aventNouveauOuvert(P.caseAvent)); }
function oriEcoule() { return ORI ? Math.max(0, (Date.now() - ORI.t0) / 1000) : 0; }
function oriAide(jeu) { const P = ORI_PARCOURS[jeu] || ORI_PARCOURS.orientation;
  return P.n + " balises numérotées sont cachées sur la carte 3D de " + P.lieu + ". Trouve-les dans l'ordre, de 1 à " + P.n + ", le plus vite possible. " +
    "Une balise n'apparaît que de près, son numéro aussi : si ce n'est pas la bonne, retiens où elle est ! Aucun indice. " +
    "Le chrono part quand tu touches « Partir » et s'arrête à la balise n°" + P.n + ". Zoome bien : de loin, on ne voit rien. " +
    "Si tu quittes en route, le chrono continue : tu reprendras là où tu en étais."; }
/** la course en cours, gardée sur le téléphone (pour reprendre aux bonnes balises) : { jeu, jeton, k, passes } */
function oriCourseLue(jeu) { try { const o = JSON.parse(stock.get("versus.oriCourse") || "null"); return o && o.jeu === jeu ? o : null; } catch (e) { return null; } }
function oriCourseGarder(R) { try { if (R && !R.essai) stock.set("versus.oriCourse", JSON.stringify({ jeu: R.jeu, jeton: R.jeton, k: R.k, passes: R.passes, s: R.fin ? R.passes[R.passes.length - 1] : undefined, fin: !!R.fin, envoye: !!R.envoye, refus: R.refus || undefined })); } catch (e) { } }
/** mon temps de l'unique course (record reçu du serveur, sinon celui gardé à l'arrivée), ou undefined */
function oriMonTemps(jeu) { const g = (typeof recordsAvent === "function" ? recordsAvent() : {})[jeu]; if (typeof g === "number") return g; const c = oriCourseLue(jeu); return c && c.fin && c.envoye && !c.refus ? c.s : undefined; }

/* ---------- la case de l'Avent ---------- */
function htmlCaseOrientation(c) {
  const J = JEUX_AVENT[c.jeu], essai = aventApercu() || oriFermee(c.jeu), g = essai ? undefined : oriMonTemps(c.jeu), cours = essai ? null : oriCourseLue(c.jeu);
  const fini = typeof g === "number", refus = !fini && cours && cours.fin && cours.envoye && cours.refus, attente = !fini && !refus && cours && cours.fin;   // arrivé, mais le temps n'est pas encore parti (réseau)
  const bouton = fini || refus ? "" : attente ? '<button class="btn acc" type="button" data-ori-renvoyer>📤 Envoyer mon temps</button>' :
    '<button class="btn acc" type="button" data-ori-partir>' + (essai ? "🧭 Partir (essai)" : cours ? "🧭 Reprendre ma course (le chrono tourne)" : "🧭 Partir (une seule fois)") + "</button>";
  return '<p class="ori-une">⚠️ Une seule tentative</p><p class="av-t ori-regle">' + esc(oriAide(c.jeu)) + "</p>" +
    '<p class="ori-rec">' + (fini ? "✅ Course courue : <b>" + esc(avFmt(J, g)) + "</b>" : refus ? "❌ Ton temps (" + esc(oriDuree(cours.s)) + ") a été refusé : " + esc(cours.refus) : attente ? "🏁 Arrivé en <b>" + esc(oriDuree(cours.s)) + "</b>, mais ton temps n'est pas encore parti." :
      cours ? "⏱️ Ta course est lancée : le chrono tourne, reprends-la vite !" : "Tu n'as pas encore couru : prends ton temps avant de partir.") + "</p>" +
    (bouton ? '<div class="btn-row ori-go">' + bouton + "</div>" : "") +
    (!aventApercu() && oriFermee(c.jeu) ? '<p class="ori-ex">🔒 Essai admin : les vraies balises, mais rien n\'est envoyé. Les joueurs voient encore l\'ancienne case.</p>' : "") +
    (aventApercu() ? '<p class="ori-ex">👁️ Aperçu : balises d\'exemple inventées, rien n\'est envoyé.</p>' : '<div class="av-clas" data-jeu="' + c.jeu + '">' + htmlClassementAvent(c.jeu) + "</div>");
}
function brancherCaseOrientation(o, c) {
  const b = o.querySelector("[data-ori-partir]"); if (b) b.addEventListener("click", async () => {
    const premier = !(aventApercu() || oriFermee(c.jeu)) && !oriCourseLue(c.jeu);   // ⚠️ la vraie course, pas encore partie : on confirme d'abord
    if (premier && !(await confirmerUneSeule({ quoi: "une fois parti, ta course compte, même si tu t'arrêtes en route.", chrono: "Le chrono ne s'arrête qu'à la dernière balise : impossible de le mettre en pause.", oui: "🧭 Je suis prêt, je pars" }))) return;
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
      '<ul class="uc-l"><li>⏱️ ' + A.chrono + "</li><li>🧘 Mets-toi au calme : pas entre deux réunions, pas dans le métro.</li><li>📶 Vérifie ton réseau et ta batterie.</li></ul>" +
      '<div class="btn-row"><button class="btn ghost" type="button" data-uc="non">⏳ Plus tard</button><button class="btn acc" type="button" data-uc="oui">' + A.oui + "</button></div></div></div>";
    hoteFenetre().appendChild(o);
    let fini = false; const fin = v => { if (fini) return; fini = true; o.remove(); ok(v); };
    o.querySelector(".rg-x").addEventListener("click", () => fin(false)); o.addEventListener("click", ev => { if (ev.target === o) fin(false); });
    o.addEventListener("keydown", ev => { if (ev.key === "Escape") fin(false); });
    o.querySelector('[data-uc="non"]').addEventListener("click", () => fin(false)); o.querySelector('[data-uc="oui"]').addEventListener("click", () => fin(true));
    o.querySelector('[data-uc="non"]').focus();
  });
}

/* ---------- le départ ---------- */
async function lancerOrientation(jeu, bt) {
  const P = ORI_PARCOURS[jeu]; if (!P) return;
  const apercu = typeof aventApercu === "function" && aventApercu(); let essai = apercu || oriFermee(jeu), depuis = 0;
  if (!apercu && !(typeof aventEnLigne === "function" && aventEnLigne())) { toast("📶 La course d'orientation demande du réseau au départ."); return; }
  const lib = bt ? bt.innerHTML : ""; if (bt) { bt.disabled = true; bt.innerHTML = "⏱️ Départ…"; }
  let b = null, jeton = "";
  if (apercu) b = (ORI_EXEMPLE[P.circuit] || []).map(p => p.slice());
  else { const rep = await posterAdmin({ action: "avent", op: "debut", jeu }, 25000).catch(() => null);
    if (!rep || !rep.ok || !Array.isArray(rep.balises)) { if (bt) { bt.disabled = false; bt.innerHTML = lib; } toast(rep && rep.message ? "🧭 " + rep.message : "📶 Départ impossible (réseau ?) : réessaie dans un instant."); return; }
    b = rep.balises; jeton = typeof rep.jeton === "string" ? rep.jeton : ""; essai = essai || rep.essai === true;
    if (rep.reprise && typeof rep.depuis === "number" && isFinite(rep.depuis)) depuis = Math.max(0, rep.depuis); }
  if (bt) { bt.disabled = false; bt.innerHTML = lib; }
  // la case et le calendrier se referment : la course se joue sur la page Course, en Visite 3D
  document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); });
  document.querySelectorAll(".av-ov").forEach(x => x.fermer ? x.fermer() : x.remove());
  try { if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); if (saisonVisible() && ongletPodium() !== "gp") { ETAT.podium = "gp"; garder(); rendreTrophees(); } } catch (e) { }
  const pi = document.getElementById("gp-piste");
  if (!pi || pi.dataset.circuit !== P.circuit) { toast("🧭 La course se court sur la carte de " + P.lieu + " : elle n'est pas affichée sur la page Course."); return; }
  ORI = { jeu, circuit: P.circuit, b, k: 0, passes: [], t0: Date.now() - depuis * 1000, jeton, essai, fin: false, vus: b.map(() => false) };
  if (!essai) { const c = oriCourseLue(jeu);   // ⚠️ reprise : les balises déjà prises de CETTE course (même jeton), jamais au-delà du temps écoulé
    if (c && c.jeton === jeton && Array.isArray(c.passes) && c.passes.length < b.length && c.passes.every(x => typeof x === "number" && x <= depuis + 1)) { ORI.passes = c.passes.slice(); ORI.k = c.passes.length; }
    oriCourseGarder(ORI); if (depuis) toast("⏱️ Course reprise : le chrono a continué (" + oriDuree(depuis) + "). Cherche la balise n°" + (ORI.k + 1) + "."); }
  try { if (vuesV2(P.circuit)) choisirVueGP("visite"); else if (piste3D()) { ETAT.gp2d = "0"; garder(); rendreTrophees(); } } catch (e) { }
  const pl = document.getElementById("gp-plein-gros") || document.getElementById("gp-plein"); if (pl && !GP_PLEIN) pl.click();   // en grand : la carte entière à l'écran
  setTimeout(() => { if (typeof cameraAuDepart === "function") cameraAuDepart(); poserOrientationDOM(); }, 60);
  if (window.SONS && SONS.clic) SONS.clic();
}

/* ---------- l'affichage pendant la course ---------- */
/** 🧹 écran net (Théo, 08/12/2026, comme la fouille) : pendant la course, la carte seule + le bandeau balise/chrono (et son ✕) ;
    la barre du haut et son ✕ reviennent à l'arrivée ou si on quitte. Classe « net » sur le plein écran (js/4-grandprix.js ne la touche pas) */
function oriNet(on) {
  const P = typeof GP_PLEIN !== "undefined" && GP_PLEIN; if (!P || !P.o || P.o.classList.contains("net") === !!on) return;
  P.o.classList.toggle("net", !!on);
  try { if (GP_INST && GP_INST.api && GP_INST.api.redim) { GP_INST.api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); } } catch (e) { }
}
function poserOrientationDOM() {
  const pi = document.getElementById("gp-piste"); if (!pi) return;
  pi.querySelectorAll(".ori-hud, .ori-b, .ori-fin").forEach(e => e.remove());
  if (!ORI) return;
  const N = ORI.b.length;
  pi.insertAdjacentHTML("beforeend", '<div class="ori-hud" role="status" aria-live="polite"><b class="ori-k">🧭 Balise <span>' + Math.min(N, ORI.k + 1) + "</span>/" + N + '</b><b class="ori-chr">⏱️ <span>' + oriDuree(oriEcoule()) + "</span></b>" +
    '<button class="ori-x" type="button" aria-label="Quitter la carte (le chrono continue)">✕</button>' + (ORI.essai ? '<small class="ori-ap">👁️ aperçu</small>' : "") + "</div>" +
    ORI.b.map((p, i) => '<button class="ori-b' + (i < ORI.k ? " pris" : "") + '" type="button" data-ori="' + i + '" tabindex="-1" aria-label="Balise n°' + (i + 1) + '">' +
      '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M-8 -8H8V8H-8Z" fill="#FFFFFF" stroke="#7A2E05" stroke-width="1.2"/><path d="M-8 -8L8 8V-8Z" fill="#FF6A13"/><path d="M-8 -8H8V8H-8Z" fill="none" stroke="#7A2E05" stroke-width="1.2"/></svg>' +
      '<span class="ori-n">' + (i + 1) + "</span></button>").join(""));
  pi.querySelector(".ori-x").addEventListener("click", ev => { ev.stopPropagation(); abandonnerOrientation(); });
  pi.querySelectorAll(".ori-b").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); toucherBalise(+b.dataset.ori, b); }));
  ORI.dom = pi; ORI.m = {};
  if (GP_INST && GP_INST.api) majOrientation(GP_INST.api, pi);
}
/** à chaque image (js/4-grandprix.js, à côté du trésor) : chaque balise suit le décor, seulement en Visite 3D (hélico), de près et sans décor devant */
function majOrientation(api, pi) {
  if (!ORI || ORI.fin) return;
  oriNet(true);   // le plein écran s'ouvre un peu après le départ : posé dès qu'il est là (ne fait rien s'il l'est déjà)
  if (!pi.querySelector(".ori-hud")) { poserOrientationDOM(); return; }   // la piste a été redessinée (autre vue, plein écran) : on repose tout
  const now = Date.now(); if (!ORI.tc || now - ORI.tc > 100) { ORI.tc = now; const c = pi.querySelector(".ori-chr span"); if (c) c.textContent = oriDuree(oriEcoule()); }
  const libre = api.type === "3d" && api.projeter && api.mode() === "helico" && !api.enCours() && !(api.survolEnCours && api.survolEnCours()) && !pi.classList.contains("en2d");
  const rc = api.recul ? api.recul() : 1;
  pi.querySelectorAll(".ori-b").forEach(b => {
    const i = +b.dataset.ori, p = ORI.b[i];
    if (i < ORI.k || !libre) { if (b.dataset.vu !== "0") { b.style.opacity = "0"; b.style.pointerEvents = "none"; b.dataset.vu = "0"; } return; }
    const e = api.projeter(p), d = e && e.vis ? e.d / rc : 1e9;
    let cache = d >= ORI_VOIR;
    if (!cache && api.masque) { const m = ORI.m[i] || (ORI.m[i] = { t: 0, r: false }); if (now - m.t > 160) { m.t = now; m.r = api.masque(p); } cache = m.r; }   // le décor devant ? (relu au plus ~6 fois par seconde)
    if (cache) { if (b.dataset.vu !== "0") { b.style.opacity = "0"; b.style.pointerEvents = "none"; b.dataset.vu = "0"; } return; }
    const al = Math.min(1, (ORI_VOIR - d) / 18), s = Math.max(16, Math.min(30, 1500 / d)), num = d < ORI_NUM;
    b.style.transform = "translate3d(" + e.x.toFixed(1) + "px," + e.y.toFixed(1) + "px,0) translate(-50%,-50%)";
    b.style.width = b.style.height = s.toFixed(0) + "px"; b.style.opacity = al.toFixed(2); b.style.pointerEvents = num ? "auto" : "none";
    if (b.classList.contains("num") !== num) b.classList.toggle("num", num);
    b.dataset.vu = "1"; if (num) ORI.vus[i] = true;
  });
}
function toucherBalise(i, b) {
  if (!ORI || ORI.fin) return;
  if (i !== ORI.k) { if (window.SONS && SONS.vibrer) SONS.vibrer(30); b.classList.remove("non"); void b.offsetWidth; b.classList.add("non");
    toast("🧭 Balise n°" + (i + 1) + " : pas encore. Cherche la n°" + (ORI.k + 1) + (i > ORI.k ? ", et retiens où est celle-ci !" : ".")); return; }
  const t = Math.round(oriEcoule() * 10) / 10, avant = ORI.passes.length ? ORI.passes[ORI.passes.length - 1] : 0;
  ORI.passes.push(Math.max(t, avant));
  ORI.k++; b.classList.add("pris"); b.style.pointerEvents = "none";
  if (window.SONS) { if (SONS.succes) SONS.succes(); if (SONS.vibrer) SONS.vibrer(40); }
  const pi = ORI.dom, k = pi && pi.querySelector(".ori-k span"); if (k) k.textContent = Math.min(ORI.b.length, ORI.k + 1);
  oriCourseGarder(ORI);
  if (!ORI.essai && ORI.jeton) try { posterAdmin({ action: "avent", op: "balise", jeu: ORI.jeu, jeton: ORI.jeton, k: ORI.k }, 15000).catch(() => null); } catch (e) { }   // 07/12 : le serveur note l'heure de la balise (un temps renvoyé plus tard comptera)
  if (ORI.k >= ORI.b.length) finirOrientation(); else toast("✅ Balise n°" + (i + 1) + " ! Maintenant la n°" + (ORI.k + 1) + ".");
}
function abandonnerOrientation() {
  if (!ORI) return; const pi = ORI.dom, essai = ORI.essai; ORI = null; oriNet(false);
  if (pi) pi.querySelectorAll(".ori-hud, .ori-b, .ori-fin").forEach(e => e.remove());
  toast(essai ? "🧭 Essai arrêté." : "⏸️ Tu quittes la carte, mais le chrono continue ! Reprends ta course depuis la case du 9.", essai ? undefined : { reste: true });
}

/* ---------- l'arrivée ---------- */
async function finirOrientation() {
  const R = ORI; if (!R) return; R.fin = true; oriNet(false);   // l'arrivée : la barre du haut et son ✕ reviennent
  const s = R.passes[R.passes.length - 1], pi = R.dom;
  if (pi) { pi.querySelectorAll(".ori-b").forEach(e => e.remove()); const h = pi.querySelector(".ori-hud .ori-chr span"); if (h) h.textContent = oriDuree(s); }
  { const t = document.getElementById("toast"); if (t) t.hidden = true; }   // le dernier « ✅ Balise n°5 ! » ne reste pas derrière l'arrivée
  oriCourseGarder(R);
  if (window.SONS && SONS.klaxon) setTimeout(() => SONS.klaxon("billets"), 250);
  afficherArriveeOri(R, s, null, true);
  if (R.essai) { afficherArriveeOri(R, s, { essai: true }); return; }
  let rep = null;
  for (let n = 0; n < 3 && !(rep && (rep.ok || rep.erreur)); n++) {
    if (n) await new Promise(r => setTimeout(r, 4000));
    rep = await posterAdmin({ action: "avent", op: "score", jeu: R.jeu, score: s, duree: s, jeton: R.jeton, passes: R.passes.slice(), app: typeof appareilJeu === "function" ? appareilJeu() : "",
      repart: aventRepart(), jetons: 1, essais: 1, temps: s, essaisT: 1 }, 25000).catch(() => null);
  }
  if (rep && rep.ok) { R.envoye = true; oriCourseGarder(R); try { recevoirAvent(rep); } catch (e) { } }
  else if (rep && rep.erreur && rep.erreur !== "reseau") { R.envoye = true; R.refus = rep.message || "temps refusé"; oriCourseGarder(R); }   // refusé par le serveur : la course est jouée quand même (une seule tentative)
  afficherArriveeOri(R, s, rep || { erreur: "reseau" });
}
/** l'arrivée n'avait pas pu partir (réseau) : on renvoie le temps gardé sur le téléphone */
async function renvoyerOrientation(jeu, bt) {
  const c = oriCourseLue(jeu); if (!c || !c.fin) return; if (bt) { bt.disabled = true; bt.textContent = "📤 Envoi…"; }
  const R = { jeu, jeton: c.jeton, passes: c.passes, k: c.passes.length, fin: true, b: c.passes, dom: null };
  const s = c.s, rep = await posterAdmin({ action: "avent", op: "score", jeu, score: s, duree: s, jeton: c.jeton, passes: c.passes.slice(), app: typeof appareilJeu === "function" ? appareilJeu() : "",
    repart: aventRepart(), jetons: 1, essais: 1, temps: s, essaisT: 1 }, 25000).catch(() => null);
  if (rep && (rep.ok || (rep.erreur && rep.erreur !== "reseau"))) { R.envoye = true; if (!rep.ok) R.refus = rep.message || "temps refusé"; oriCourseGarder(R); if (rep.ok) try { recevoirAvent(rep); } catch (e) { } }
  toast(rep && rep.ok ? "🏁 Temps envoyé : " + oriDuree(s) : "🧭 " + (rep && rep.message || "Toujours pas de réseau : réessaie plus tard."));
  if (bt) { bt.disabled = false; bt.textContent = "📤 Envoyer mon temps"; }
  document.querySelectorAll(".av-case").forEach(x => x.remove()); if (typeof ouvrirCaseAvent === "function") { const n = ORI_PARCOURS[jeu] && ORI_PARCOURS[jeu].caseAvent; if (n) ouvrirCaseAvent(n); }
}
function afficherArriveeOri(R, s, rep, attente) {
  const pi = R.dom; if (!pi || !pi.isConnected) { if (!attente && rep) toast(rep.ok ? "🏁 Course d'orientation : " + oriDuree(s) : "🧭 " + (rep.message || "Temps pas compté (réseau ?).")); return; }
  pi.querySelectorAll(".ori-fin").forEach(e => e.remove());
  const J = JEUX_AVENT[R.jeu], N = R.b.length;
  let msg = "";
  if (attente) msg = "⏳ Envoi de ton temps…";
  else if (rep.essai) msg = "👁️ Aperçu : rien n'est envoyé.";
  else if (rep.ok && rep.pasMieux) msg = "Ton record reste <b>" + esc(avFmt(J, +rep.garde)) + "</b>.";
  else if (rep.ok) { const l = classementJeuAvent(R.jeu), moi = moiVrai() || "", r = l.findIndex(x => x.nom === moi) + 1; msg = "✅ Temps enregistré." + (r ? " " + (r === 1 ? "🥇 1er" : r + "e") + " du classement pour l'instant." : ""); }
  else msg = "⚠️ " + esc(rep.message || "Pas de réseau : ton temps est gardé sur ton téléphone. Renvoie-le depuis la case du 9 (📤 Envoyer mon temps).");
  pi.insertAdjacentHTML("beforeend", '<div class="ori-fin" role="dialog" aria-label="Arrivée de la course d\'orientation"><h4>🏁 Arrivée !</h4><p class="ori-t">' + N + " balises en <b>" + oriDuree(s) + "</b></p><p>" + msg + "</p>" +
    '<div class="btn-row"><button class="btn acc" type="button" data-ori-cal>🎄 Calendrier</button></div></div>');
  const f = pi.querySelector(".ori-fin");
  f.querySelector("[data-ori-cal]").addEventListener("click", ev => { ev.stopPropagation(); ORI = null; pi.querySelectorAll(".ori-hud, .ori-fin").forEach(e => e.remove()); try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { } if (typeof ouvrirAvent === "function") ouvrirAvent(); });
}
