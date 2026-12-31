/* ============================================================
   Versus · 📸 LE CONCOURS PHOTO DES CARTES 3D (Théo, 05/12/2026 ; serveur : app_scripts/versus/Photo.js)
   1. 📸 Phase photos : chacun cadre sa plus belle vue sur la carte 3D et la prend en photo (une seule, remplaçable tant que le vote n'est pas
      ouvert). On voit seulement « 3 photos sur 5 », jamais les photos des autres.
   2. 🗳️ Le vote s'ouvre dès que les 5 photos sont là (« 📸 Les 5 photos sont là : à toi de voter ! »), au plus tard à la date limite des photos
      (sans les photos manquantes). Vote ANONYME : chacun classe les photos des autres (top 4 à 5 joueurs : 5 · 3 · 2 · 1 pts), jamais la sienne.
   ⚖️ Égalité en tête (Théo, 06/12) : une finale entre les seules photos à égalité ; les autres choisissent leur préférée (une voix) ; encore à égalité : ex aequo.
   3. 🏆 Le résultat se dévoile quand les 5 votes sont faits, ou à la fin de la période de vote ; il faut avoir voté pour gagner. Le gagnant :
      +2 points (Noël : dans la course au roi de Noël ; 2027 : 🥇 +3 et 🥈 +1, voir phGains2027). Sa photo devient la carte postale du mois (vitrine › 📸 Cartes postales).
   Noël 2026 : case 13 de l'Avent. La photo se prend EN PLEIN ÉCRAN sur la carte 3D (vue 📺 Visite, écran net : seule une petite barre
   « 📸 Prendre la photo · ✕ »), puis l'aperçu « Ta photo » : 🔁 Refaire ou ✓ Envoyer (Théo, 08/12). Portrait ou paysage, au format de l'écran.
   Jamais un montant ; jamais un nom d'auteur avant le résultat (le serveur ne l'envoie pas).
   📸 2027 (Théo, 10/12/2026) : un concours CHAQUE MOIS de janvier à novembre (pas décembre 2027 : l'Avent des Failles), avec un thème (texte, envoyé
   par le serveur seulement à partir du 8) : photos du 8 au 15 sur la carte 3D du mois, vote dès le 16 (ou dès que les 5 photos sont là), résultat
   dès que tous ont voté (au plus tard le dernier jour à 23 h 59). 🥇 +3 au gagnant, 🥈 +1 au 2e (Théo, 14/12/2026) au classement 🎮 des jeux du mois (serveur JeuxSaison.js).
   Carte « 📸 Le concours photo du mois » dans 🎮 Jeux › Jouer (photoCarte2027) ; la photo gagnante = « 📸 Carte postale de <mois> », un petit
   bandeau tout en bas de 🏁 Bourse › Course (htmlBandeauCartePostale), qui l'ouvre en grand au toucher.
   ============================================================ */
let PHOTO = null, PHOTO_ERR = "", PHOTO_T = 0, PHOTO_MODE = null, PHOTO_CP = null, PHOTO_CP_T = 0;
const PHOTO_IMG = {}, PHOTO_VOTE = { id: "", l: [] };
const PH_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function phDate(j) { return (j % 100 === 1 ? "1er" : j % 100) + " " + PH_MOIS[Math.floor(j / 100) % 100 - 1]; }
function phMois(m) { return PH_MOIS[m % 100 - 1] + " " + Math.floor(m / 100); }
let PHOTO_EN = null, PHOTO_EN_T = 0, PHOTO_SEQ = 0;   // ⚡ 15/12/2026 : la demande en route (préparée au démarrage, carte de 🎮 Jouer, fenêtre du concours) : une seule à la fois
/** depuis (ms) : une demande déjà en route ne sert que si elle est partie après ce moment (Noël : après la case 13 confirmée, voir photoCaseConfirmee) */
async function photoCharger(force, depuis) {
  if (!force && PHOTO && Date.now() - PHOTO_T < 15000) return PHOTO;
  if (PHOTO_EN && Date.now() - PHOTO_EN_T < 15000 && PHOTO_EN_T >= (depuis || 0)) return PHOTO_EN;   // déjà demandé il y a moins de 15 s : on attend CETTE réponse (pas de 2e question au serveur)
  PHOTO_EN_T = Date.now();
  const n = ++PHOTO_SEQ, en = PHOTO_EN = (async () => {
    const r = await posterAdmin({ action: "photo", op: "etat" }, 15000).catch(e => ({ ok: false, message: e && e.message }));   // 08/12 (Théo : « chargement infini ») : 15 s au plus, et la vraie cause gardée
    if (n !== PHOTO_SEQ) return PHOTO;   // une demande plus récente est partie entre-temps : c'est elle qui fait foi (jamais une réponse d'avant la case confirmée par-dessus)
    if (r && r.ok) { PHOTO = r.photo || null; PHOTO_T = Date.now(); PHOTO_ERR = ""; phGarder(); } else PHOTO_ERR = (r && r.message) || "";
    return PHOTO;
  })();
  try { return await en; } finally { if (PHOTO_EN === en) PHOTO_EN = null; }
}
/** l'état reçu du serveur (état, vote, photo envoyée) : il fait foi (une lecture partie avant ne passera pas par-dessus), et il est gardé sur l'appareil */
function phGarder() { PHOTO_SEQ++; PHOTO_C = phEmpreinte();
  try { if (phPermis()) stock.set("versus.photoEtat", JSON.stringify({ t: PHOTO_T, qui: moiVrai() || "", c: PHOTO_C, v: phVersion(), P: PHOTO })); } catch (e) { } }
/* 🔑 (relecture 15/12, appareil partagé) : la copie du concours (avec MON jeton) est marquée à l'empreinte de la clé de l'appareil et à la version ;
   mêmes règles que les autres copies (js/etat-connu.js) : jamais en simulation, en aperçu admin ni en « vrai joueur » */
let PHOTO_C = "";
function phPermis() { try { return typeof ecPermis === "function" ? ecPermis() : !simulation(); } catch (e) { return false; } }
function phEmpreinte() { try { return typeof ecEmpreinte === "function" ? ecEmpreinte() : ""; } catch (e) { return ""; } }
function phVersion() { try { return String(self.VERSUS_VERSION && self.VERSUS_VERSION.app || ""); } catch (e) { return ""; } }
/* ⚡ 13/12/2026 (Théo : « 5 secondes pour afficher ») : le dernier état connu s'affiche tout de suite (mémoire, sinon l'appareil, moins de 2 jours ;
   jamais une image : des nombres, des dates et MON jeton), puis le serveur met à jour derrière.
   ⚡ 15/12/2026 : seulement le concours d'aujourd'hui (Noël en décembre, celui du mois en 2027) et seulement pour le même joueur. */
function photoConnu() {
  const bon = P => { if (!P) return false; const mois = Math.floor(phAuj() / 100); return mois >= PH_2027.de ? P.mois === mois : !!P.avent; };
  if (PHOTO) return bon(PHOTO) && PHOTO_C === phEmpreinte() ? PHOTO : null;   // la clé a changé depuis (autre joueur) : rien du précédent
  try { if (!phPermis()) return null; const o = JSON.parse(stock.get("versus.photoEtat") || "null");
    return o && o.P && Date.now() - o.t < 2 * 864e5 && Date.now() >= o.t && o.qui && o.qui === moiVrai() && o.c === phEmpreinte() && o.v === phVersion() && bon(o.P) ? o.P : null; } catch (e) { return null; }
}
/** aujourd'hui (aaaammjj), comme le reste des jeux */
function phAuj() { try { return typeof jxJour === "function" ? jxJour() : aujNum(); } catch (e) { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); } }
/* ⚡ 📸 15/12/2026 (Théo, 13/12 : « ça met un peu de temps encore pour charger ») · LE CONCOURS PRÉPARÉ EN AVANCE : les jours de concours (Noël : du 13 au
   31 décembre ; 2027 : du 8 à la fin du mois, de janvier à novembre), l'état du concours est demandé en silence dès l'ouverture de l'appli, en même
   temps que la grande question (une lecture, sans verrou au serveur) : la PREMIÈRE ouverture du concours (case 13, 🎮 Jouer, sa fenêtre) l'a déjà.
   Jamais en simulation ni en aperçu ; au plus une fois toutes les 10 minutes ; rien d'autre ne change (les photos elles-mêmes restent lues à l'ouverture). */
const PH_PRE = { t: 0 };
function photoJourDeConcours(j) { const m = Math.floor(j / 100); return (j >= 20261213 && j <= 20261231) || (photoMoisOuvert(m) && j % 100 >= PH_2027.jour); }
function photoPrecharger() {
  try { if (simulation() || apercuPose() || !stock.get(CLES.cle) || !photoJourDeConcours(phAuj()) || Date.now() - PH_PRE.t < 600000 || (PHOTO && Date.now() - PHOTO_T < 600000)) return;
    PH_PRE.t = Date.now(); photoCharger(true).then(() => { try { if (typeof jxMajJouer === "function") jxMajJouer(); } catch (e) { } }).catch(() => { }); } catch (e) { /* jamais bloquant */ }
}
/* 🐞 13/12/2026 (Théo, 0 h 02 : « il fallait ouvrir cette case le jour même » alors qu'il venait de l'ouvrir) : l'appli envoyait « case 13 ouverte » ET
   demandait le concours en même temps ; le serveur répondait au concours avant d'avoir noté la case. On attend donc que la case du jour soit
   confirmée (file vide, 12 s au plus) avant de demander l'état du concours. */
function photoCaseConfirmee() {
  return new Promise(res => { const t0 = Date.now(), k = () => { let att = false; try { att = typeof fileCases === "function" && fileCases().length > 0; } catch (e) { }
    if (!att || Date.now() - t0 > 12000) return res(); setTimeout(k, 250); }; k(); });
}
/* 🔒 16/12/2026 · une photo n'entre dans la page que si c'est bien une image JPEG en base64 (la même règle que le serveur, versus/Photo.js) :
   tout autre texte reçu (adresse, balise, guillemet…) est ignoré, jamais posé dans un src ni dans un style. Test : outils-tests/tphoto.js */
const PH_IMG_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
function phImgSure(u) { return typeof u === "string" && u.length <= 2000000 && PH_IMG_RE.test(u) ? u : ""; }
async function photoImage(id, tok) {
  const k = id + "|" + tok; if (PHOTO_IMG[k]) return PHOTO_IMG[k];
  const r = await posterAdmin({ action: "photo", op: "image", id, tok }).catch(() => null), u = r && r.ok ? phImgSure(r.image) : "";
  if (u) { PHOTO_IMG[k] = u; return u; }
  return null;
}
/** remplit les <img data-ph-tok> d'une zone, une par une */
function photoRemplir(z, id) {
  z.querySelectorAll("img[data-ph-tok]:not([src])").forEach(async im => { const u = await photoImage(id, im.dataset.phTok); if (u && im.isConnected) phPoser(im, u); });
}
/** pose la photo dans son cadre : entière (portrait ou paysage, jamais déformée), sur un fond flou d'elle-même */
function phPoser(im, u) { u = phImgSure(u); if (!u) return; im.src = u; const c = im.closest(".ph-cadre"); if (c) { c.classList.add("ok"); c.style.setProperty("--ph-fond", 'url("' + u + '")'); } }
/** le style d'un cadre déjà rempli (essai) */
function phFond(u) { u = phImgSure(u); return u ? ' style="--ph-fond:url(&quot;' + u + '&quot;)"' : ""; }
/* ---------- la case du calendrier ---------- */
function photoMonter(zone) {
  if (!zone) return null;
  const charger = () => {   // 08/12 (Théo : « chargement infini ») : jamais bloqué sur « Chargement » ; l'essai admin est là tout de suite (il n'a pas besoin du serveur)
    const connu = photoConnu();
    if (connu) photoRendre(zone, connu, true); else zone.innerHTML = '<p class="ph-att">📸 Chargement du concours…</p>' + htmlPhotoEssai();
    photoCaseConfirmee().then(() => photoCharger(true, phAuj() < 20270101 ? Date.now() : 0)).then(P => {   // Noël : jamais la réponse d'une demande partie avant la case confirmée
      if (!zone.isConnected) return;   // la fenêtre a été fermée avant la réponse : rien à redessiner
      if (connu && P && JSON.stringify(P) === JSON.stringify(connu) && !zone.querySelector(".ph-att")) return;   // ⚡ 15/12 : rien de neuf → pas de 2e dessin (rien ne saute)
      photoRendre(zone, P); }).catch(e => {
      if (zone.isConnected) zone.innerHTML = '<p class="ph-att">📴 Le concours photo n\'a pas pu s\'afficher.</p><p class="ph-quand"><button class="btn ghost" type="button" data-ph-reessayer>🔁 Réessayer</button></p>' + htmlPhotoEssai();
      setTimeout(() => { throw e; }, 0);   // 🩺 le mouchard la voit
    });
  };
  charger();
  zone.addEventListener("click", e => { if (e.target.closest("[data-ph-reessayer]")) { charger(); return; } photoClic(e, zone); });
  return { stop() { } };
}
/** une horloge aaaammjjhhmm : « 24 décembre à 20 h » */
function phHeure(t) { const j = Math.floor(t / 10000), h = Math.floor(t / 100) % 100, m = t % 100; return phDate(j) + " à " + h + " h" + (m ? " " + String(m).padStart(2, "0") : ""); }
/** ce que rapporte le concours : Noël 2026 « 🏆 +2 points » ; 2027 « 🥇 +3 · 🥈 +1 » */
function phGainsTxt(P) { return P && P.mois ? "🥇 +" + PH_GAINS_2027[0] + " · 🥈 +" + PH_GAINS_2027[1] : "🏆 +" + ((P && P.bonus) || 2) + " points"; }
/** où comptent les points : Noël, la course au roi ; 2027, le classement 🎮 des jeux du mois */
function phOuCompte(P) { return P && P.mois ? " au classement 🎮 des jeux " + phDuMois(P.mois) : P && P.avent ? " dans la course au roi de Noël" : ""; }
function phDuMois(m) { const n = PH_MOIS[m % 100 - 1]; return /^[aeiou]/.test(n) ? "d'" + n : "de " + n; }
/** où retrouver la carte postale */
function phOuCarte(P) { return P && P.mois ? "un petit bandeau tout en bas de 🏁 Bourse › Course" : "Podium › 🗄️ Vitrine"; }
function photoCompteTxt(c, quoi) { return c.n + " " + quoi + (c.n > 1 ? "s" : "") + " sur " + c.sur; }
/* 👥 13/12/2026 (Théo : « savoir si des personnes ont déjà pris leur photo… 2 sur 5, sans dire les noms ») : un compteur clair, jamais un nom
   (avec les noms, l'anonymat du vote tomberait). quoi = [singulier, pluriel], ex. ["a pris sa photo", "ont pris leur photo"]. */
function phQui(n, sur, quoi) { return n === 0 ? "Personne " + quoi[2] + (sur ? " (0 sur " + sur + ")" : "") : n + " sur " + sur + " " + (n > 1 ? quoi[1] : quoi[0]); }
const PH_QUI = { photo: ["a pris sa photo", "ont pris leur photo", "n'a encore pris sa photo"], vote: ["a voté", "ont voté", "n'a encore voté"], choix: ["a choisi", "ont choisi", "n'a encore choisi"],
  cases: ["a ouvert la case", "ont ouvert la case", "n'a encore ouvert la case"] };
const PH_LOUPE = '<button type="button" class="ph-loupe" data-ph-grand aria-label="Voir la photo en grand">⤢</button>';
/* 🔍 (Théo, 13/12/2026 : « l'afficher en grand avant de choisir », « notre propre photo en grand et en mode paysage, c'est là qu'elle prend tout son sens »)
   ⤢ sur chaque photo (la sienne, le vote, la finale, le résultat) : la photo en plein écran, sur fond noir. Une photo en paysage sur un téléphone
   tenu debout est tournée d'un quart de tour pour remplir l'écran (on tourne le téléphone) ; téléphone couché, elle s'affiche droite. Toucher,
   ✕, Échap ou le bouton retour : on referme. Le vote ne change pas (toucher la photo classe toujours). */
function photoGrand(src, titre) {
  if (!src) return;
  document.querySelectorAll(".ph-grand").forEach(x => x._fermer ? x._fermer() : x.remove());
  const o = document.createElement("div"); o.className = "ph-grand"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titre || "La photo en grand");
  o.innerHTML = '<img alt=""><button type="button" class="ph-grand-x" aria-label="Fermer">✕</button>';
  const im = o.querySelector("img"); im.alt = titre || "La photo";
  const caler = () => { const pay = im.naturalWidth > im.naturalHeight * 1.05, debout = innerHeight > innerWidth; o.classList.toggle("tourne", pay && debout); };
  const touche = e => { if (e.key === "Escape") fermer(); };
  const fermer = () => { o.remove(); removeEventListener("resize", caler); document.removeEventListener("keydown", touche); };
  o._fermer = fermer; im.onload = caler; im.src = src; if (im.complete) caler();
  o.addEventListener("click", e => { e.stopPropagation(); fermer(); });
  addEventListener("resize", caler); document.addEventListener("keydown", touche);
  document.body.appendChild(o); const x = o.querySelector(".ph-grand-x"); if (x) x.focus({ preventScroll: true });
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-grand]"); if (!b) return;
  const z = b.closest(".ph-itz, .ph-mienne, .ph-cp-it, li") || b, im = z.querySelector("img[src]"); e.stopPropagation(); if (im) photoGrand(im.src, im.alt); }, true);
/** 14/12/2026 (Théo : « mets les noms, comme ça je peux les relancer ») · qui manque encore, en clair ; jamais à qui est quelle photo */
function phManque(l, quoi) { return Array.isArray(l) && l.length ? '<p class="ph-manque">⏳ ' + quoi + " : <b>" + l.map(esc).join(", ") + "</b></p>" : ""; }
function phHors(P, c) { if (!P.avent || !Array.isArray(c.horsJeu) || !c.horsJeu.length) return "";
  const jour = typeof aventJour === "function" && aventJour() === P.avent;
  return '<p class="ph-manque">' + (jour ? "🎄 Pas encore ouvert la case : <b>" : "🚪 Case pas ouverte le jour même, hors concours : <b>") + c.horsJeu.map(esc).join(", ") + "</b></p>"; }
/* 🗳️ 14/12/2026 (Théo : « voir où les gens ont voté… il faut que l'interface soit bien faite ») : APRÈS le résultat seulement (le serveur n'envoie
   P.qui = { votant: [auteur de sa 1re, 2e…] } et P.finaleQui = { votant: auteur choisi } qu'en phase résultat).
   1. sous chaque photo : d'où viennent ses points (« Kévin 5 · Clément 3… ») ; 2. « Le vote de chacun » : toucher un nom → son top 4 en vignettes. */
let PH_QUI_SEL = "";
function phDeQui(P, nom) {
  const Q = P.qui; if (!Q || typeof Q !== "object") return "";
  const l = []; Object.keys(Q).forEach(v => (Q[v] || []).forEach((a, k) => { if (a === nom && P.points[k]) l.push({ v, p: P.points[k] }); }));
  if (!l.length) return '<div class="ph-dequi vide">aucune voix</div>';
  l.sort((a, b) => b.p - a.p || a.v.localeCompare(b.v));
  return '<div class="ph-dequi">' + l.map(x => '<span class="ph-pq"><span>' + esc(x.v) + "</span> <b>" + x.p + "</b></span>").join("") + "</div>";
}
function htmlPhChacun(P, R) {
  const Q = P.qui; if (!Q || typeof Q !== "object") return "";
  const tok = {}; R.forEach(x => { tok[x.nom] = x.tok; });
  const V = R.map(x => x.nom).filter(n => Array.isArray(Q[n])).concat(Object.keys(Q).filter(n => Array.isArray(Q[n]) && !(n in tok)));
  if (!V.length) return "";
  if (V.indexOf(PH_QUI_SEL) < 0) PH_QUI_SEL = V[0];
  const MED = ["🥇", "🥈", "🥉", "4."], FQ = P.finaleQui || null, sans = R.filter(x => !Array.isArray(Q[x.nom])).map(x => x.nom);
  return '<section class="ph-chacun" aria-label="Le vote de chacun"><p class="ph-chacun-t"><b>🗳️ Le vote de chacun</b> <small>touche un nom</small></p>' +
    '<div class="ph-noms" role="group">' + V.map(n => '<button type="button" class="ph-nom" data-ph-qui="' + esc(n) + '" aria-pressed="' + (n === PH_QUI_SEL) + '">' + esc(n) + "</button>").join("") + "</div>" +
    V.map(n => '<div class="ph-son" data-ph-son="' + esc(n) + '"' + (n === PH_QUI_SEL ? "" : " hidden") + '><ol class="ph-son-l">' +
      Q[n].map((a, k) => a && tok[a] ? '<li><button type="button" class="ph-voir" data-ph-grand aria-label="Voir en grand la photo de ' + esc(a) + '"><span class="ph-cadre"><img data-ph-tok="' + esc(tok[a]) + '" alt="La photo de ' + esc(a) + '"></span></button>' +
        '<span><i>' + (MED[k] || k + 1 + "e") + "</i> " + esc(a) + "<small>" + (P.points[k] || 0) + " pt" + ((P.points[k] || 0) > 1 ? "s" : "") + "</small></span></li>" : "").join("") + "</ol>" +
      (FQ && FQ[n] ? '<p class="ph-quand">⚖️ En finale, ' + esc(n) + " a choisi la photo de <b>" + esc(FQ[n]) + "</b>.</p>" : "") + "</div>").join("") +
    (sans.length ? '<p class="ph-quand">Pas de vote : ' + sans.map(esc).join(", ") + ".</p>" : "") + "</section>";
}
/* 🏆 14/12/2026 (Théo : « plus compact… le premier et le deuxième avec les points, et le 3e, 4e, 5e juste après ; pas par liste ») : le résultat en
   podium : les 2 premiers côte à côte (grandes photos), puis les suivants par 3 ; sous chaque photo, d'où viennent ses points. */
function htmlPhPodium(P, R, MED, FV) {
  const place = (x, k) => x.gagnant ? 1 : k + 1;
  return '<ol class="ph-res ph-pod">' + R.map((x, k) => { const pl = place(x, k), c = pl <= 3 ? " pl" + pl : "";
    return '<li class="' + (k < 2 ? "haut" : "bas") + c + (x.gagnant ? " or" : "") + '"><button type="button" class="ph-voir" data-ph-grand aria-label="Voir la photo de ' + esc(x.nom) + ' en grand"><span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt="La photo de ' + esc(x.nom) + '"></span>' +
      '<i class="ph-place" aria-label="' + (pl === 1 ? "1re" : pl + "e") + ' place">' + pl + "</i>" + (k < 2 ? '<i class="ph-loupe" aria-hidden="true">⤢</i>' : "") + "</button>" +
      '<div class="ph-pt"><b class="ph-pn">' + esc(x.nom) + '</b><span class="ph-ps">' + x.pts + " pt" + (x.pts > 1 ? "s" : "") + "</span></div>" +
      (FV && x.nom in FV ? '<small class="ph-pf">⚖️ finale : ' + FV[x.nom] + " voix</small>" : "") + (x.vote ? "" : '<small class="ph-pf nv">n\'a pas voté</small>') + phDeQui(P, x.nom) + "</li>"; }).join("") + "</ol>" +
    (R.some(x => !x.vote) ? '<p class="ph-quand">🗳️ ' + R.filter(x => !x.vote).map(x => esc(x.nom)).join(", ") + " n'a pas voté : ne peut pas gagner.</p>" : "");
}
/* ============================================================
   🥇🥈 2027 · LES POINTS DU CONCOURS PHOTO, LE PETIT MOT ET LA CÉRÉMONIE (Théo, 14/12/2026 ; seulement les concours du mois, P.mois ; Noël 2026 ne change pas)
   1. Points : 🥇 +3 au gagnant, 🥈 +1 au 2e, au classement 🎮 des jeux du mois. Égalité en tête : la finale départage (rien n'est révélé avant) ;
      encore à égalité APRÈS la finale : +3 chacun, pas de 2e. Le 2e = le perdant de la finale s'il y en a eu une (à 3 en finale : le plus de voix
      parmi les perdants), sinon le 2e du vote parmi ceux qui ont voté ; 2e ex aequo : +1 chacun.
      phGains2027 = le MÊME calcul que vsPhotoGainsCalc_ du serveur (app_scripts/versus/Photo.js) ; outils-tests/tphoto-points.js compare les deux.
   2. Le petit mot : ceux qui n'ont rien ont un smiley et un mot gentil, tiré au sort une fois pour toutes pour ce mois (stable : le même à chaque affichage).
   3. 🎬 La cérémonie : la 1re fois qu'on ouvre le résultat (sur cet appareil ; « vu une fois » gardé), les places se dévoilent de la dernière à la 1re
      (5e, 4e, 3e, puis 🥈, puis 🥁 et 🥇), environ 4 s, « Passer › » pour tout voir tout de suite. Ensuite, le résultat s'affiche directement.
      Un résultat compact : 🥇 et 🥈 côte à côte, en grand, avec leurs points ; puis 3e, 4e, 5e sur une seule ligne, en petit, avec le petit mot ;
      puis « 🗳️ Le vote de chacun » ; tout en bas, la carte postale du mois (« prise par … »). Style à part (bloc PH27_CSS ci-dessous).
   ============================================================ */
const PH_GAINS_2027 = [3, 1];
/** (pur, MIROIR de vsPhotoGainsCalc_) R = [{ nom, pts, vote }], G = gagnants, F = photos de la finale ([] sans finale), FV = { nom: voix } → { nom: points } */
function phGains2027(R, G, F, FV) {
  const o = {}, P = PH_GAINS_2027; G = G || []; F = F || []; FV = FV || {};
  if (!G.length) return o;
  G.forEach(n => { o[n] = P[0]; });
  if (G.length > 1) return o;   // ex aequo après la finale : pas de 2e
  let L;
  if (F.length >= 2) { const pf = F.filter(n => G.indexOf(n) < 0), mx = Math.max.apply(null, pf.map(n => FV[n] || 0)); L = pf.filter(n => (FV[n] || 0) === mx); }
  else { const pr = (R || []).filter(x => x.vote && x.pts > 0 && G.indexOf(x.nom) < 0), mx = pr.length ? Math.max.apply(null, pr.map(x => x.pts)) : 0; L = pr.filter(x => x.pts === mx).map(x => x.nom); }
  L.forEach(n => { o[n] = P[1]; });
  return o;
}
/** les points gagnés, lus dans l'état du serveur (phase résultat) : 2027 → phGains2027 ; Noël 2026 → +2 au(x) gagnant(s) */
function phGainsVue(P) {
  if (!P || P.phase !== "resultat") return {};
  const R = P.resultat || [], G = (P.gagnants && P.gagnants.length ? P.gagnants : R.filter(x => x.gagnant).map(x => x.nom));
  if (!P.mois) { const o = {}; G.forEach(n => { o[n] = P.bonus || 2; }); return o; }
  const FR = P.finaleRes && Array.isArray(P.finaleRes.noms) && P.finaleRes.noms.length >= 2 ? P.finaleRes : null;
  return phGains2027(R, G, FR ? FR.noms : [], FR ? FR.voix : {});
}
/* 🫠 le petit mot (Théo, 14/12/2026 : « jamais méchant ») : un par joueur sans point, tiré une fois pour toutes pour CE concours (graine = son id),
   deux joueurs du même mois n'ont pas le même mot (tant qu'il y en a assez). */
const PH_MOTS = [["🥲", "Si près… et rien du tout !"], ["🫠", "0 point, mais quelle vue"], ["🐌", "La prochaine fois !"], ["🍀", "Le mois prochain, c'est le tien"], ["🤷", "L'art ne se note pas"], ["🙃", "Le jury n'a pas vu le génie"]];
function phHash(s) { let y = 2166136261; for (let i = 0; i < s.length; i++) { y ^= s.charCodeAt(i); y = Math.imul(y, 16777619); } return y >>> 0; }
/** { nom: [smiley, mot] } pour ceux qui n'ont rien (ordre alphabétique des noms, mots dans un ordre mélangé propre au concours) */
function phMots(P, gains) {
  const id = String(P && P.id || ""), ordre = PH_MOTS.map((m, k) => k).sort((a, b) => phHash(id + "|" + a) - phHash(id + "|" + b) || a - b), o = {};
  ((P && P.resultat) || []).map(x => x.nom).filter(n => !gains[n]).sort((a, b) => a.localeCompare(b, "fr")).forEach((n, i) => { o[n] = PH_MOTS[ordre[i % ordre.length]]; });
  return o;
}
/** l'ordre d'affichage : 🥇, puis 🥈, puis les autres dans l'ordre du serveur ; avec la place de chacun (mêmes points de vote = même place) */
function phOrdre2027(P, gains) {
  const R = (P.resultat || []).slice(), b1 = PH_GAINS_2027[0], b2 = PH_GAINS_2027[1];
  const rang = x => gains[x.nom] === b1 ? 0 : gains[x.nom] === b2 ? 1 : 2;
  const L = R.map((x, k) => ({ x, k })).sort((a, b) => rang(a.x) - rang(b.x) || a.k - b.k).map(o => o.x);
  let pl = 0; return L.map((x, i) => { const r = rang(x), av = L[i - 1];
    if (r === 0) pl = 1; else if (r === 1) pl = L.some(y => rang(y) === 0) ? 2 : 1;
    else pl = av && rang(av) === 2 && av.pts === x.pts && av.vote === x.vote ? pl : i + 1;
    return { x, place: pl, haut: r < 2 }; });
}
const PH_MED = { 1: "🥇", 2: "🥈", 3: "🥉" };
/** 🎬 la cérémonie : faut-il la jouer ? (1re ouverture du résultat 2027 sur cet appareil ; jamais en mouvement réduit) */
const PH_CER = { id: "", t0: 0, minuteur: 0 };
const PH_CER_MS = 4300;
function phCerCle(P) { return "versus.phCerVu." + P.id; }   // 🧠 « vu une fois = vu partout » (js/memoire.js : clé « …Vu.m202701 »)
function phCerVue(P) { if (!P || P.apercu) return false; try { return !!stock.get(phCerCle(P)); } catch (e) { return false; } }
function phCerAJouer(P) {
  if (!P || !P.mois || P.phase !== "resultat" || !(P.resultat || []).length) return false;
  if (PH_CER.id === P.id && Date.now() - PH_CER.t0 < PH_CER_MS) return true;   // déjà en cours (le serveur vient de répondre) : on continue, sans recommencer
  if (phCerVue(P)) return false;
  let reduit_ = false; try { reduit_ = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { }
  if (reduit_) { phCerFinir(P); return false; }
  PH_CER.id = P.id; PH_CER.t0 = Date.now(); return true;
}
function phCerFinir(P) { if (!P) return; if (!P.apercu) { try { stock.set(phCerCle(P), "1"); } catch (e) { } } PH_CER.id = ""; PH_CER.t0 = 0; clearTimeout(PH_CER.minuteur); }
/** le résultat 2027 (avec, la 1re fois, la cérémonie) */
function htmlPhRes2027(P) {
  phStyle27();
  const gains = phGainsVue(P), mots = phMots(P, gains), L = phOrdre2027(P, gains), FV = P.finaleRes ? P.finaleRes.voix : null;
  const G = L.filter(o => o.place === 1 && gains[o.x.nom] === PH_GAINS_2027[0]).map(o => o.x), S = L.filter(o => o.place === 2).map(o => o.x), ou = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "";
  const cer = phCerAJouer(P), ecoule = cer ? Date.now() - PH_CER.t0 : 0;
  // les délais de la révélation : du dernier au 1er (le bas d'abord, de droite à gauche), puis le 🥈, le tambour et le 🥇
  const bas = L.filter(o => !o.haut), haut = L.filter(o => o.haut), d = {};
  bas.slice().reverse().forEach((o, i) => { d[o.x.nom] = 300 + i * 380; });
  const t2 = 300 + bas.length * 380 + 150; haut.filter(o => o.place !== 1).forEach(o => { d[o.x.nom] = t2; });
  const tTambour = t2 + (S.length ? 650 : 0), t1 = tTambour + 1100; haut.filter(o => o.place === 1).forEach(o => { d[o.x.nom] = t1; });
  const dl = ms => ' style="--ph-d:' + (ms - ecoule) + 'ms"';
  const loupe = '<i class="ph-loupe" aria-hidden="true">⤢</i>';
  const tuile = o => { const x = o.x, gn = gains[x.nom] || 0, m = mots[x.nom], med = PH_MED[o.place] || "";
    const tete = '<button type="button" class="ph-voir" data-ph-grand aria-label="Voir en grand la photo de ' + esc(x.nom) + '"><span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt="La photo de ' + esc(x.nom) + '"></span>' +
      '<i class="r27-med' + (med ? "" : " num") + '" aria-label="' + (o.place === 1 ? "1re" : o.place + "e") + ' place">' + (med || o.place) + "</i>" + loupe + "</button>";
    const vote = x.pts + " pt" + (x.pts > 1 ? "s" : "") + " de vote" + (FV && x.nom in FV ? " · ⚖️ " + FV[x.nom] + " voix en finale" : "");
    if (o.haut) return '<li class="r27-t r27-p' + o.place + '"' + (cer ? dl(d[x.nom]) : "") + ">" + tete +
      '<div class="r27-l"><b class="r27-n">' + esc(x.nom) + '</b><span class="r27-g">+' + gn + '</span></div><small class="r27-v">' + vote + "</small>" + phDeQui(P, x.nom) + "</li>";
    return '<li class="r27-t r27-b"' + (cer ? dl(d[x.nom]) : "") + ">" + tete + '<b class="r27-n">' + esc(x.nom) + '</b><small class="r27-v">' + x.pts + " pt" + (x.pts > 1 ? "s" : "") + (x.vote ? "" : " · pas voté") + "</small>" +
      (m ? '<small class="r27-mot"><span aria-hidden="true">' + m[0] + "</span> " + esc(m[1]) + "</small>" : "") + "</li>"; };
  const roi = phOuCompte(P);
  const titre = G.length > 1 ? "🏆 Ex aequo ! " + esc(ou(G.map(x => x.nom))) + " gagnent le concours photo : +" + PH_GAINS_2027[0] + " points chacun" + roi + " !"
    : G.length ? "🏆 " + esc(G[0].nom) + " gagne le concours photo" + (FV ? " en finale" : "") + " : +" + PH_GAINS_2027[0] + " points" + roi + " !" : "🏆 Pas de gagnant : personne n'a voté.";
  const second = G.length === 1 && S.length ? '<p class="r27-2">🥈 ' + esc(ou(S.map(x => x.nom))) + " : +" + PH_GAINS_2027[1] + " point" + (S.length > 1 ? " chacun (2es ex aequo)" : "") + (FV ? " (finale)" : "") + "</p>"
    : G.length > 1 ? '<p class="r27-2">⚖️ Toujours à égalité après la finale : pas de 2e ce mois-ci.</p>' : "";
  const nv = (P.resultat || []).filter(x => !x.vote).map(x => esc(x.nom));
  const fin = (nv.length ? '<p class="ph-quand">🗳️ ' + nv.join(", ") + (nv.length > 1 ? " n'ont" : " n'a") + " pas voté : pas de point possible.</p>" : "") + htmlPhChacun(P, P.resultat || []) +
    (G.length ? '<button type="button" class="ph-cp-voir r27-cp" data-ph-cpvoir="' + esc(G[0].tok) + '" data-ph-cpnom="' + esc(G[0].nom) + '"><span aria-hidden="true">📸</span> <b>La carte postale</b> <i>· prise par ' + esc(ou(G.map(x => x.nom))) + " ›</i></button>" : "");
  const h = (cer ? '<div class="r27-cer-b"' + dl(0) + '><span>🎬 Les résultats…</span><button type="button" class="r27-passer" data-ph-cer-passer>Passer ›</button></div>' : "") +
    '<div class="r27-ban-z">' + (cer && G.length ? '<p class="r27-tambour"' + dl(tTambour) + ' aria-hidden="true">🥁 Et la plus belle photo est…</p>' : "") +
    '<div class="r27-ban"' + (cer ? dl(t1) : "") + '><p class="ph-banniere">' + titre + "</p>" + second + "</div></div>" +
    '<ol class="r27-haut" aria-label="Les deux premiers">' + haut.map(tuile).join("") + "</ol>" +
    (bas.length ? '<ol class="r27-bas" start="' + (haut.length + 1) + '" aria-label="Les suivants">' + bas.map(tuile).join("") + "</ol>" : "") +
    '<div class="r27-fin"' + (cer ? dl(t1 + 500) : "") + ">" + fin + "</div>";
  if (cer) { clearTimeout(PH_CER.minuteur); PH_CER.minuteur = setTimeout(() => { const z = document.querySelector(".r27.cer"); phCerFinir(P); if (z) { z.classList.remove("cer"); z.classList.add("vu"); } }, Math.max(0, t1 + 1300 - ecoule)); }
  return '<div class="r27' + (cer ? " cer" : "") + '">' + h + "</div>";
}
/** « Passer › » : tout s'affiche tout de suite */
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-cer-passer]"); if (!b) return; e.stopPropagation();
  const z = b.closest(".r27"), P = (z && z._P) || PHOTO; phCerFinir(P); if (z) { z.classList.remove("cer"); z.classList.add("vu"); } }, true);
/* ---------- le style du résultat 2027 (à part : css/versus.css est en cours de travail ailleurs) ---------- */
const PH27_CSS = `
.r27 { position: relative; }
.r27-ban .ph-banniere { margin-bottom: 6px; }
.r27-2 { margin: 0 0 10px; text-align: center; font: 700 14px/1.3 var(--f-text); color: #DCE4F5; }
.r27-haut, .r27-bas { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; align-items: stretch; }
.r27-haut { margin-bottom: 8px; }
.r27-t { position: relative; flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 5px; padding: 6px; border-radius: 14px; background: rgba(255,255,255,.05); box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.r27-t .ph-voir { position: relative; display: block; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; }
.r27-p1 { background: linear-gradient(180deg, rgba(247,207,85,.24), rgba(247,207,85,.06)); box-shadow: inset 0 0 0 2px #F7CF55, 0 0 22px rgba(247,207,85,.28); }
.r27-p2 { background: linear-gradient(180deg, rgba(205,216,234,.16), rgba(205,216,234,.04)); box-shadow: inset 0 0 0 1.5px #C9D3E3; }
.r27-med { position: absolute; left: 5px; top: 5px; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; font: 400 22px/1 var(--f-text); font-style: normal; background: rgba(10,18,42,.55); box-shadow: 0 2px 8px rgba(0,0,0,.45); }
.r27-med.num { font: 800 14px/1 var(--f-text); color: #1E1A10; background: rgba(232,238,250,.9); }
.r27-b .r27-med { width: 24px; height: 24px; left: 4px; top: 4px; font-size: 17px; }
.r27-b .r27-med.num { font-size: 12px; }
.r27-l { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; padding: 0 2px; }
.r27-n { font: 700 15px/1.2 var(--f-text); color: #F2F5FC; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.r27-g { flex: none; font: 800 15px/1 var(--f-text); padding: 5px 10px; border-radius: 999px; background: #C9D3E3; color: #1E1A10; }
.r27-p1 .r27-g { background: linear-gradient(180deg, #FFE79A, #F7CF55); box-shadow: 0 0 12px rgba(247,207,85,.45); }
.r27-v { padding: 0 2px; font: 600 11px/1.25 var(--f-text); color: #B9C6E0; }
.r27-t .ph-dequi { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 3px; margin: 0; }
.r27-t .ph-pq { display: flex; justify-content: space-between; align-items: baseline; gap: 4px; min-width: 0; padding: 3px 7px; border-radius: 7px; background: rgba(255,255,255,.07); font: 500 12px/1.2 var(--f-text); color: #D5DDEE; white-space: nowrap; }
.r27-t .ph-pq span { overflow: hidden; text-overflow: ellipsis; }
.r27-t .ph-pq b { display: inline; font: 700 12px/1.2 var(--f-text); color: #F7CF55; }
.r27-t .ph-dequi.vide { display: block; font: 500 11px/1.2 var(--f-text); color: #8E9BB0; }
.r27-b { padding: 5px; gap: 3px; }
.r27-b .ph-cadre { border-radius: 8px; }
.r27-b .ph-loupe { width: 22px; height: 22px; font-size: 12px; right: 3px; bottom: 3px; }
.r27-b .r27-n { font-size: 13px; padding: 0 2px; }
.r27-b .r27-v { font-size: 10.5px; }
.r27-mot { padding: 0 2px; font: 500 11px/1.25 var(--f-text); color: #E9D9A8; }
.r27-fin .ph-cp-voir.r27-cp { margin-top: 12px; overflow: hidden; }
.r27-fin .ph-cp-voir.r27-cp i { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.r27-cer-b { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 0 8px; padding: 6px 6px 6px 12px; border-radius: 12px; background: rgba(255,255,255,.08); font: 700 14px/1.2 var(--f-text); color: #F2F5FC; }
.r27-passer { flex: none; min-height: 36px; padding: 6px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,.4); background: rgba(255,255,255,.1); color: #fff; font: 700 14px/1 var(--f-text); cursor: pointer; }
.r27-tambour { display: none; }
/* 🎬 la révélation (seulement .r27.cer) : chaque élément apparaît à son tour (--ph-d), du dernier au premier */
.r27.cer .r27-t, .r27.cer .r27-ban, .r27.cer .r27-fin { animation: r27Vient .45s cubic-bezier(.2,.8,.3,1.1) both; animation-delay: var(--ph-d, 0ms); }
.r27.cer .r27-p1 { animation: r27Or .7s cubic-bezier(.2,.8,.3,1.15) both; animation-delay: var(--ph-d, 0ms); }
.r27-ban-z { position: relative; }
.r27.cer .r27-tambour { display: grid; place-items: center; position: absolute; inset: 0 0 10px; z-index: 2; margin: 0; padding: 14px 10px; border-radius: 14px; text-align: center; background: rgba(13,20,48,.92); color: #FFE79A; font: 800 17px/1.3 var(--f-text); pointer-events: none; animation: r27Tambour 1.1s ease both; animation-delay: var(--ph-d, 0ms); }
.r27.vu .r27-cer-b { display: none; }
@keyframes r27Vient { from { opacity: 0; transform: translateY(10px) scale(.94); } to { opacity: 1; transform: none; } }
@keyframes r27Or { 0% { opacity: 0; transform: scale(.8); } 60% { opacity: 1; transform: scale(1.04); } 100% { opacity: 1; transform: none; } }
@keyframes r27Tambour { 0% { opacity: 0; transform: scale(.9); } 15%, 80% { opacity: 1; transform: none; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .r27.cer .r27-t, .r27.cer .r27-ban, .r27.cer .r27-fin, .r27.cer .r27-p1 { animation: none; } .r27.cer .r27-tambour { display: none; } }
/* 📸 la vitrine : « prise par … » sur une ligne, juste sous la photo, cliquable */
.ph-cp-it .ph-cp-par-b { display: block; width: 100%; padding: 0; border: 0; background: none; text-align: left; cursor: zoom-in; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font: 500 13px/1.35 var(--f-text); color: var(--ink); }
.ph-cp-it .ph-cp-par-b b { font: 700 13px/1.35 var(--f-text); text-transform: none; }
`;
function phStyle27() { if (document.getElementById("ph27-style")) return; const s = document.createElement("style"); s.id = "ph27-style"; s.textContent = PH27_CSS; document.head.appendChild(s); }
/** 📸 « la voir › » (Théo, 14/12) : Noël → la vitrine, à l'endroit des cartes postales (la carte gagnante clignote) ; 2027 → en grand */
async function photoVersVitrine(tok, nom) {
  const voirGrand = async () => { const u = await photoImage(PHOTO.id, tok); if (u) photoGrand(u, "La photo de " + nom); else toast("📴 La photo n'a pas pu se charger."); };
  if (!PHOTO || PHOTO.mois || typeof ouvrirVitrine !== "function") return voirGrand();
  document.querySelectorAll(".av-case").forEach(x => { try { if (x.jeu && x.jeu.stop) x.jeu.stop(); } catch (er) { } x.remove(); });
  document.querySelectorAll(".av-ov").forEach(x => { try { x.fermer ? x.fermer() : x.remove(); } catch (er) { x.remove(); } });
  if (!(PHOTO_CP || []).some(c => c.id === PHOTO.id)) { PHOTO_CP = null; PHOTO_CP_T = 0; stock.del("versus.photoCartes"); }   // la carte vient de tomber : on recharge la liste
  ouvrirVitrine("montrer");
  const t0 = Date.now(), cherche = () => { const sec = document.getElementById("ph-cp");
    if (sec) { const it = [...sec.querySelectorAll(".ph-cp-it")].find(f => (f.querySelector("img") || {}).dataset && f.querySelector("img").dataset.phCp === PHOTO.id) || sec;
      it.scrollIntoView({ block: "center", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); it.classList.add("ph-cp-flash"); setTimeout(() => it.classList.remove("ph-cp-flash"), 2600); return; }
    if (Date.now() - t0 < 8000) setTimeout(cherche, 250); else voirGrand(); };
  setTimeout(cherche, 150);
}
function photoRendre(zone, P, provisoire) {
  if (!P) { zone.innerHTML = '<p class="ph-att">📴 Le concours photo n\'a pas pu se charger.' + (PHOTO_ERR ? " " + esc(PHOTO_ERR) : "") + '</p><p class="ph-quand"><button class="btn ghost" type="button" data-ph-reessayer>🔁 Réessayer</button></p>' + htmlPhotoEssai(); return; }
  const c = P.compte || { photos: P.nb || 0, votes: 0, sur: 5 }, regle = '<p class="ph-regle">Chacun classe les photos des autres (' + P.points.join(" · ") + " pts de vote) · le plus de pts gagne, s'il a voté · ⚖️ égalité : finale · " + phGainsTxt(P) + phOuCompte(P) + ".</p>";   // 13/12/2026 (Théo) : plus court ; 14/12 : 2027 🥇 +3 · 🥈 +1
  let h = "";
  const theme = P.theme ? '<p class="ph-theme">🎨 Le thème du mois : <b>« ' + esc(P.theme) + ' »</b></p>' : "", pasLa = P.avent ? "❄️ Il fallait ouvrir cette case le jour même pour " : "Tu ne participes pas à ce concours : impossible de ";
  if (P.phase === "avant") h = '<p class="ph-t">Le concours photo ouvre le ' + phDate(P.dates.photoDe) + ".</p>";
  else if (P.phase === "photo") {
    h = theme + '<p class="ph-t">Ta plus belle vue de la carte 3D' + (P.carte ? " de " + esc(P.carte) : P.mois ? " du mois" : "") + " en photo : une chacun, à refaire jusqu'au vote.</p>" +   // 13/12/2026 (Théo) : plus court
      '<p class="ph-compte" data-ph-compte>📸 <b>' + phQui(c.photos, c.sur, PH_QUI.photo) + "</b></p>" + phManque(c.sansPhoto, "Il manque") + phHors(P, c) +   // 13/12 (Théo) : une seule ligne, « 1 sur 2 a pris sa photo » (sur = ceux qui peuvent participer), même le jour de la case
      (P.moi ? '<div class="ph-mienne"><button type="button" class="ph-voir" data-ph-grand aria-label="Voir ta photo en grand"><span class="ph-cadre"><img data-ph-tok="' + esc(P.moi.tok) + '" alt="Ta photo"></span><i class="ph-loupe" aria-hidden="true">⤢</i></button><small>✓ Ta photo est envoyée. Les autres ne la verront qu\'au vote.</small></div>' : "") +
      (P.peut ? '<div class="btn-row"><button class="btn acc" type="button" data-ph-carte>' + (P.moi ? "🔁 Refaire ma photo" : "📸 Prendre ma photo") + "</button></div>" + (!P.moi && !P.apercu && !PHOTO_ESSAI && typeof enqEssaiHtml === "function" ? enqEssaiHtml(P.mois || 202612) : "")   // 🗺️ v24.27 : tester la carte avant
        : provisoire ? '<p class="ph-att">⏳ Mise à jour…</p>' : '<p class="ph-t">' + pasLa + "participer.</p>") +
      '<p class="ph-quand">🗳️ Vote dès que toutes les photos sont là, au plus tard le ' + phDate(P.dates.voteDe) + ".</p>" + regle;
  } else if (P.phase === "vote") {
    if (PHOTO_VOTE.id !== P.id) { PHOTO_VOTE.id = P.id; PHOTO_VOTE.l = (P.monVote || []).slice(); }
    const autres = (P.photos || []).filter(x => !x.mienne), attendu = Math.min(P.points.length, autres.length), complet = c.photos >= c.sur;
    h = '<p class="ph-banniere">' + (complet ? "📸 Les " + c.sur + " photos sont là : à toi de voter !" : "📸 Le vote est ouvert (" + photoCompteTxt({ n: c.photos, sur: c.sur }, "photo") + ")") + "</p>" +
      theme + (P.peut ? '<p class="ph-t">Touche les photos des autres dans l\'ordre de tes préférences : ta 1re, puis ta 2e… (' + attendu + " à classer). Retouche une photo pour la retirer. Personne ne sait qui a pris quoi avant le résultat ; ensuite, chacun voit le classement de tous.</p>" : '<p class="ph-t">' + pasLa + "voter.</p>") +
      '<div class="ph-grille">' + (P.photos || []).map(x => { const r = PHOTO_VOTE.l.indexOf(x.tok);
        return '<div class="ph-itz"><button type="button" class="ph-it' + (x.mienne ? " mienne" : "") + (r >= 0 ? " choisie" : "") + '" ' + (x.mienne || !P.peut ? "disabled " : "") + 'data-ph-classer="' + esc(x.tok) + '" aria-label="' + (x.mienne ? "Ta photo (on ne vote pas pour soi)" : r >= 0 ? "Classée " + (r + 1) + "e" : "Photo à classer") + '">' +
          '<span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt=""></span>' + (x.mienne ? '<i class="ph-badge moi">ta photo</i>' : r >= 0 ? '<i class="ph-badge">' + (r + 1) + "</i>" : "") + "</button>" + PH_LOUPE + "</div>"; }).join("") + "</div>" +
      (P.peut ? '<div class="btn-row"><button class="btn acc" type="button" data-ph-voter' + (PHOTO_VOTE.l.length === attendu && attendu ? "" : " disabled") + ">🗳️ " + (P.aVote ? "Changer mon vote" : "Valider mon vote") + "</button></div>" : "") +
      '<p class="ph-compte" data-ph-compte>🗳️ <b>' + phQui(c.votes, c.sur, PH_QUI.vote) + "</b>" + (P.aVote ? " · ✓ tu as voté" : "") + "</p>" + phManque(c.sansVote, "Pas encore voté") +
      '<p class="ph-quand">🏆 Le vote se ferme quand les ' + c.sur + " votes sont faits, au plus tard le " + phDate(P.dates.voteA) + " à 23 h 59" + (P.dates.finaleA ? " ; en cas d'égalité en tête, finale jusqu'au " + phHeure(P.dates.finaleA) : "") + ".</p>" + regle;
  } else if (P.phase === "finale") {   // ⚖️ la finale : une voix, jamais pour les auteurs en finale
    const F = P.finale || { photos: [], compte: { n: 0, sur: 0 } }, nf = F.photos.length;
    if (PHOTO_VOTE.id !== P.id + "/f") { PHOTO_VOTE.id = P.id + "/f"; PHOTO_VOTE.l = F.monChoix ? [F.monChoix] : []; }
    h = '<p class="ph-banniere ph-finale">' + (F.enFinale ? "⚖️ Égalité ! Ta photo est en finale : les autres départagent" : "⚖️ Égalité ! Finale entre " + nf + " photos : à toi de départager") + "</p>" +
      '<p class="ph-t">' + (F.peut ? "Touche ta photo préférée parmi les " + nf + " à égalité, puis valide : une seule voix (tu peux changer d'avis jusqu'à la fin). Aucun nom avant le résultat." : F.enFinale ? "Les auteurs des photos en finale ne votent pas : on attend le choix des autres. Toujours anonyme." : pasLa + "voter.") + "</p>" +
      '<div class="ph-grille">' + F.photos.map(x => { const on = PHOTO_VOTE.l[0] === x.tok;
        return '<div class="ph-itz"><button type="button" class="ph-it' + (x.mienne ? " mienne" : "") + (on ? " choisie" : "") + '" ' + (F.peut && !x.mienne ? "" : "disabled ") + 'data-ph-finale="' + esc(x.tok) + '" aria-pressed="' + on + '" aria-label="' + (x.mienne ? "Ta photo, en finale" : on ? "Ta préférée" : "Photo de la finale") + '">' +
          '<span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt=""></span>' + (x.mienne ? '<i class="ph-badge moi">ta photo</i>' : on ? '<i class="ph-badge">❤️</i>' : "") + "</button>" + PH_LOUPE + "</div>"; }).join("") + "</div>" +
      (F.peut ? '<div class="btn-row"><button class="btn acc" type="button" data-ph-fvoter' + (PHOTO_VOTE.l.length ? "" : " disabled") + ">⚖️ " + (F.monChoix ? "Changer mon choix" : "Valider mon choix") + "</button></div>" : "") +
      '<p class="ph-compte" data-ph-compte>⚖️ <b>' + phQui(F.compte.n, F.compte.sur, PH_QUI.choix) + "</b>" + (F.monChoix ? " · ✓ tu as choisi" : "") + "</p>" +
      '<p class="ph-quand">🏆 La finale se ferme quand tous ont choisi, au plus tard le ' + phHeure(P.dates.finaleA) + ". Le plus de voix gagne ; encore à égalité : les photos gagnent ex aequo.</p>";
  } else if (P.mois) {   // 🥇🥈🎬 2027 : +3 / +1, le petit mot, la cérémonie (Théo, 14/12/2026)
    h = htmlPhRes2027(P);
  } else {
    const R = P.resultat || [], G = R.filter(x => x.gagnant), g = G[0], MED = ["🥇", "🥈", "🥉"], FV = P.finaleRes ? P.finaleRes.voix : null, ou = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0];
    const roi = phOuCompte(P);
    h = '<p class="ph-banniere">' + (G.length > 1 ? "🏆 Ex aequo ! " + esc(ou(G.map(x => x.nom))) + " gagnent le concours photo : +" + P.bonus + " points chacun" + roi + " !"
        : g ? "🏆 " + esc(g.nom) + " gagne le concours photo" + (FV ? " en finale" : "") + " : +" + P.bonus + " points" + roi + " !" : "🏆 Pas de gagnant : personne n'a voté.") + "</p>" +
      htmlPhPodium(P, R, MED, FV) + htmlPhChacun(P, R) +
      (G.length > 1 ? '<p class="ph-quand">⚖️ Toujours à égalité après la finale : ' + G.length + " gagnants. 📸 Leurs photos deviennent toutes cartes postales du mois : " + phOuCarte(P) + ".</p>"
        : g ? '<button type="button" class="ph-cp-voir" data-ph-cpvoir="' + esc(g.tok) + '" data-ph-cpnom="' + esc(g.nom) + '"><span aria-hidden="true">📸</span> <b>La carte postale du mois</b> <i>· la voir ›</i></button>' : "");
  }
  zone.innerHTML = h + htmlPhotoEssai(); photoRemplir(zone, P.id);
  const r27 = zone.querySelector(".r27"); if (r27) r27._P = P;
}
async function photoClic(e, zone) {
  const b = e.target.closest("button"); if (!b || !zone.contains(b) || b.disabled) return;
  if (b.dataset.phCpvoir !== undefined) { photoVersVitrine(b.dataset.phCpvoir, b.dataset.phCpnom); return; }   // 14/12 (Théo) : la carte postale en grand, d'un toucher
  if (b.dataset.phQui) { PH_QUI_SEL = b.dataset.phQui; zone.querySelectorAll("[data-ph-qui]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    zone.querySelectorAll("[data-ph-son]").forEach(x => { x.hidden = x.dataset.phSon !== PH_QUI_SEL; }); return; }
  if (b.dataset.enqEssai !== undefined) { enqEssai(+b.dataset.enqEssai, "photo"); return; }   // 🗺️ js/24-enquete.js
  if (b.dataset.phCarte !== undefined) { photoAllerCarte(); return; }
  if (b.dataset.phEssai !== undefined) { photoEssaiCommencer(); return; }   // 🧪 admin : l'essai, rien n'est envoyé
  if (b.dataset.phClasser) { const t = b.dataset.phClasser, i = PHOTO_VOTE.l.indexOf(t), P = PHOTO, n = Math.min(P.points.length, (P.photos || []).filter(x => !x.mienne).length);
    if (i >= 0) PHOTO_VOTE.l.splice(i, 1); else if (PHOTO_VOTE.l.length < n) PHOTO_VOTE.l.push(t);
    photoRendre(zone, P); return; }
  if (b.dataset.phFinale) { PHOTO_VOTE.l = PHOTO_VOTE.l[0] === b.dataset.phFinale ? [] : [b.dataset.phFinale]; photoRendre(zone, PHOTO); return; }
  if (b.dataset.phFvoter !== undefined) { b.disabled = true;
    const r = await posterAdmin({ action: "photo", op: "voter", id: PHOTO.id, choix: PHOTO_VOTE.l[0] });
    if (r && r.ok) { PHOTO = r.photo; PHOTO_T = Date.now(); phGarder(); toast(r.message || "⚖️ Voix enregistrée."); } else { toast("⚠️ " + ((r && r.message) || "Choix impossible pour le moment.")); await photoCharger(true); }
    if (zone.isConnected) photoRendre(zone, PHOTO); return; }
  if (b.dataset.phVoter !== undefined) { b.disabled = true;
    const r = await posterAdmin({ action: "photo", op: "voter", id: PHOTO.id, ordre: PHOTO_VOTE.l.slice() });
    if (r && r.ok) { PHOTO = r.photo; PHOTO_T = Date.now(); phGarder(); toast(r.message || "🗳️ Vote enregistré."); } else { toast("⚠️ " + ((r && r.message) || "Vote impossible pour le moment.")); await photoCharger(true); }
    if (zone.isConnected) photoRendre(zone, PHOTO); }
}
/* ---------- 📸 la prise de vue EN PLEIN ÉCRAN (Théo, 08/12/2026, sur iPhone : « cadrer et prendre la photo en plein écran, puis la valider ») ----------
   « 📸 Prendre ma photo » ouvre la carte 3D (vue 📺 Visite) dans le plein écran de la Course (GP_PLEIN, js/4-grandprix.js : vrai plein écran quand le
   navigateur le permet, sinon le calque fixe de l'appli, comme sur iPhone), en écran net (classes « net » + « photo », sans le « toucher pour revenir »
   du mode photo) : rien par-dessus le décor, sauf une petite barre « 📸 Prendre la photo · ✕ » (et, en essai, le petit bandeau 🧪).
   Glisser pour tourner, pincer pour zoomer : la 3D comme d'habitude. La photo = la toile 3D seule (jamais l'interface), au format de l'écran
   (portrait ou paysage), réduite et compressée sous la limite du serveur. Puis l'aperçu « Ta photo » : 🔁 Refaire (le plein écran, même cadrage)
   ou ✓ Envoyer (quitte le plein écran, retour à la case). ✕, Échap ou le retour : on quitte, rien ne part. 3D impossible : un message clair. */
const PH_LIMITE = 150000;   // caractères du JPEG (le serveur refuse au-delà de VS_PHOTO_MAX = 160 000 : une marge)
let PH_PP = null;   // la prise de vue en cours : { t0, apercu, veille, P (le plein écran ouvert pour elle) }
function photoAllerCarte(essai) {
  if (!essai) { PHOTO_ESSAI = null; photoEssaiBandeau(false); PHOTO_MODE = PHOTO ? PHOTO.id : null; if (!PHOTO_MODE) return; }
  let apercu = false; try { apercu = !!AVENT_APERCU; } catch (er) { }
  document.querySelectorAll(".av-case").forEach(x => { try { if (x.jeu && x.jeu.stop) x.jeu.stop(); } catch (er) { } x.remove(); });
  document.querySelectorAll(".av-ov").forEach(x => { try { x.fermer ? x.fermer() : x.remove(); } catch (er) { x.remove(); } });
  try { AVENT_APERCU = false; } catch (er) { }
  photoPleinEcran(apercu);
}
/** ouvre (ou rouvre, pour « Refaire » depuis l'essai) le plein écran de prise de vue */
function photoPleinEcran(apercu) {
  const avant = PH_PP; if (avant) clearInterval(avant.veille);
  document.querySelectorAll(".ph-barre, .ph-apercu:not(.ph-essai-ov), .ph-pp-err").forEach(x => x.remove());
  try { if (GP_PLEIN && !GP_PLEIN.phPrise) fermerPleinGP(); } catch (er) { }   // un autre plein écran (course, fouille) : refermé d'abord
  const R = PH_PP = { t0: performance.now(), apercu: apercu === undefined && avant ? avant.apercu : !!apercu, P: null, clic: -1e9 };
  try { preparerCarteGP(); } catch (er) { }
  try { if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (er) { }
  R.veille = setInterval(() => photoPPVeiller(R), 200);
}
function photoPPVeiller(R) {
  if (PH_PP !== R) { clearInterval(R.veille); return; }
  const P = typeof GP_PLEIN !== "undefined" ? GP_PLEIN : null, api = typeof GP_INST !== "undefined" && GP_INST && GP_INST.api, en3d = !!(api && api.type === "3d" && typeof api.photo === "function");
  if (R.P && P !== R.P) { photoQuitter(); return; }   // ✕ du plein écran, Échap, retour, sortie du vrai plein écran : on quitte, rien ne part
  if (R.pret) return;
  const no3d = typeof piste3D === "function" && !piste3D();
  if (no3d || performance.now() - R.t0 > 15000) { photoPPEchec(no3d); return; }
  const pi = document.getElementById("gp-piste");
  if (!P) { if (pi && performance.now() - R.clic > 1500) { const b = document.getElementById("gp-plein-gros") || document.getElementById("gp-plein"); if (b) { R.clic = performance.now(); b.click(); } } return; }
  if (!R.P) { R.P = P; P.phPrise = true; P.o.classList.add("net", "photo", "ph-pp"); }   // le plein écran est le nôtre : net dès son ouverture
  if (en3d && pi && P.o.contains(pi) && api.taille && api.taille().w > 0) {
    R.pret = true; R.api = api;
    try { if (api.fixe) api.fixe(true); } catch (er) { }   // la Visite ne tourne plus toute seule : le cadrage ne bouge que sous le doigt
    try { if (api.arreterSurvol) api.arreterSurvol(); if (api.pause) api.pause(false); P.o.querySelectorAll(".p3-joy, .p3-incl").forEach(x => { x.hidden = false; }); } catch (er) { }   // 13/12 (Théo) : la 3D se réveille, le joystick et les flèches apparaissent tout de suite
    try { api.redim(); requestAnimationFrame(() => GP_INST && GP_INST.api.redim()); } catch (er) { }
    photoBarre();
  }
}
/** la 3D n'a pas démarré : un message clair (jamais un écran vide), Réessayer ou revenir à la case */
function photoPPEchec(no3d) {
  if (typeof carteAlerte === "function" && !PHOTO_ESSAI) carteAlerte("concours photo", no3d ? "Cet appareil n'affiche pas la carte 3D" : "La carte 3D n'est pas venue en 15 s");   // 🚨 v24.27
  const R = photoPPFermer();
  const o = document.createElement("div"); o.className = "ph-apercu ph-pp-err"; o.setAttribute("role", "alertdialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La carte 3D n'a pas démarré");
  o.innerHTML = '<div class="ph-ap-c"><b>📺 La carte 3D n\'a pas démarré</b><small>' + (no3d ? "Ce navigateur n'affiche pas la 3D, et la photo du concours se prend sur la carte en 3D. Essaie avec un autre navigateur à jour (Safari, Chrome ou Firefox)."
    : "La 3D met trop de temps à s'ouvrir sur ce téléphone. Ferme les autres applis, puis réessaie.") + '</small><div class="btn-row"><button class="btn ghost" type="button" data-ph-pp-retour>Retour à la case</button><button class="btn acc" type="button" data-ph-pp-reessayer>🔁 Réessayer</button></div></div>';
  document.body.appendChild(o);
  o.addEventListener("click", e => { const x = e.target.closest("button"); if (!x) return; o.remove(); const ap = !!(R && R.apercu);
    if (x.dataset.phPpReessayer !== undefined) photoPleinEcran(ap); else { photoQuitter(); photoRetourCase(ap); } });
}
/** le calque où poser la barre, l'aperçu et le bandeau : dans le plein écran (le vrai plein écran ne montre que lui), sinon la page */
function photoHote() { return (PH_PP && PH_PP.P && PH_PP.P.o && PH_PP.P.o.isConnected && PH_PP.P.o) || document.body; }
function photoBarre() {
  document.querySelectorAll(".ph-barre").forEach(x => x.remove());
  const h = photoHote(), b = document.createElement("div"); b.className = "ph-barre ph-pp-barre"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Prendre la photo du concours");
  b.classList.toggle("essai", !!PHOTO_ESSAI);
  b.innerHTML = '<small class="ph-pp-aide">Glisse pour tourner · pince pour zoomer</small><div><button class="btn acc" type="button" data-ph-prendre>📸 Prendre la photo</button><button class="btn ghost" type="button" data-ph-annuler aria-label="Quitter sans envoyer">✕</button></div>';
  h.appendChild(b);
  const band = document.querySelector(".ph-essai-band"); if (band) { band.classList.toggle("pp", h !== document.body); if (band.parentNode !== h) h.appendChild(band); }
  setTimeout(() => { const a = b.querySelector(".ph-pp-aide"); if (a) a.classList.add("fin"); }, 3500);   // l'aide s'efface : il ne reste que les deux boutons
  b.addEventListener("click", e => { const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.phAnnuler !== undefined) { const ap = !!(PH_PP && PH_PP.apercu); photoQuitter(); photoRetourCase(ap); }
    else if (x.dataset.phPrendre !== undefined) photoPrendre(); });
}
/** ferme le plein écran de prise de vue (la barre, l'aperçu) ; le bandeau 🧪 revient dans la page. Rend la prise de vue fermée (ou null) */
function photoPPFermer() {
  const R = PH_PP; PH_PP = null; if (R) { clearInterval(R.veille); try { if (R.api && R.api.fixe) R.api.fixe(false); } catch (er) { } }
  document.querySelectorAll(".ph-barre, .ph-apercu:not(.ph-essai-ov), .ph-pp-err").forEach(x => x.remove());
  const band = document.querySelector(".ph-essai-band"); if (band) { band.classList.remove("pp"); if (band.parentNode !== document.body) document.body.appendChild(band); }
  try { if (GP_PLEIN && GP_PLEIN.phPrise) fermerPleinGP(); } catch (er) { }
  return R;
}
function photoQuitter() { photoPPFermer(); PHOTO_MODE = null; PHOTO_ESSAI = null; document.querySelectorAll(".ph-barre, .ph-apercu, .ph-essai-band").forEach(x => x.remove()); }
/** retour à la case du concours (comme on l'avait laissée : en aperçu admin avant le 13) */
function photoRetourCase(apercu) {
  if (PHOTO && PHOTO.mois) { setTimeout(() => photoRetourMois(), 60); return; }   // 📸 2027 : retour à 🎮 Jeux › Jouer, concours rouvert
  const n = (PHOTO && PHOTO.avent) || 13;
  setTimeout(() => { try { if (apercu) AVENT_APERCU = true; if (typeof ouvrirCaseAvent === "function") ouvrirCaseAvent(n); } catch (er) { } }, 60);
}
/** la vue de la caméra au format de l'écran (portrait ou paysage), en JPEG sous PH_LIMITE : du plus grand au plus léger ; null sans 3D */
function photoCapturer() {
  const api = typeof GP_INST !== "undefined" && GP_INST && GP_INST.api; if (!api || api.type !== "3d" || typeof api.photo !== "function") return null;
  const t = api.taille ? api.taille() : null, r = t && t.w > 0 && t.h > 0 ? t.w / t.h : 4 / 3;
  for (const [cote, q] of [[1000, .8], [1000, .68], [840, .66], [720, .62], [600, .58], [480, .55], [400, .5]]) {   // cote = le grand côté, en pixels
    const u = api.photo(Math.round(r >= 1 ? cote : cote * r), q); if (!u) return null; if (u.length <= PH_LIMITE) return u;
  }
  return null;
}
function photoPrendre() {
  const u = photoCapturer();
  if (!u) { toast("📺 La photo n'a pas pu être prise : réessaie dans un instant."); return; }
  const h = photoHote(), barre = document.querySelector(".ph-barre"); if (barre) barre.hidden = true;
  document.querySelectorAll(".ph-apercu:not(.ph-essai-ov)").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "ph-apercu ph-pp-ap"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Ta photo");
  o.innerHTML = '<div class="ph-ap-c"><b>📸 Ta photo</b><img alt="Ta photo" src="' + phImgSure(u) + '"><small>Une seule photo par personne : tu pourras la refaire tant que le vote n’est pas ouvert.</small>' + (PHOTO_ESSAI ? '<small class="ph-essai-note">🧪 Essai : « Envoyer » ne part nulle part, la photo reste sur ton téléphone le temps de l’essai.</small>' : "") + '<div class="btn-row"><button class="btn ghost" type="button" data-ph-refaire>🔁 Refaire</button><button class="btn acc" type="button" data-ph-envoyer>✓ Envoyer cette photo</button></div></div>';
  h.appendChild(o);
  o.addEventListener("click", async e => { const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.phRefaire !== undefined) { o.remove(); const b = document.querySelector(".ph-barre"); if (b) b.hidden = false; else if (PH_PP) photoBarre(); return; }   // le plein écran est resté ouvert : même cadrage
    if (x.dataset.phEnvoyer !== undefined && PHOTO_ESSAI) { photoEssaiEnvoye(u); return; }   // 🧪 essai : JAMAIS le serveur
    if (x.dataset.phEnvoyer !== undefined) { x.disabled = true; x.textContent = "Envoi…";
      const r = await posterAdmin({ action: "photo", op: "envoyer", id: PHOTO_MODE || (PHOTO && PHOTO.id), image: u });
      if (r && r.ok) { PHOTO = r.photo; PHOTO_T = Date.now(); phGarder(); if (PHOTO && PHOTO.moi) PHOTO_IMG[PHOTO.id + "|" + PHOTO.moi.tok] = u; const ap = !!(PH_PP && PH_PP.apercu); photoQuitter(); toast(r.message || "📸 Photo envoyée."); photoRetourCase(ap); }
      else { x.disabled = false; x.textContent = "✓ Envoyer cette photo"; toast("⚠️ " + ((r && r.message) || "Envoi impossible pour le moment, réessaie.")); } } });
}
/* ---------- 🧪 LE MODE ESSAI DE L'ADMIN (Théo, 08/12/2026) ----------
   Le même parcours que le vrai (carte 3D, barre « 📸 Prendre la photo », aperçu « Ta photo », Refaire / Envoyer), mais RIEN ne part au serveur :
   la photo reste en mémoire ; puis ce que verrait un joueur (« 1 photo sur 5 »), un faux vote avec 4 photos d'exemple (la même carte 3D vue
   sous d'autres angles) et un résultat d'exemple. Bandeau « 🧪 Essai : rien n'est envoyé, rien ne compte » tout du long.
   Seulement pour l'admin (le serveur a dit « admin » + mode admin allumé, pas en 👁️ Vue joueur) ; possible dans toutes les phases, la vraie photo ne bouge pas. */
let PHOTO_ESSAI = null;   // null hors essai ; sinon { moi: image, ex: [4 images], ordre: [index classés] }
function photoEssaiPermis() { try { return apercuAutorise() && (!vueJoueur() || !!window.DATE_SIM); } catch (e) { return false; } }
function htmlPhotoEssai() { return photoEssaiPermis() ? '<div class="ph-essai-z"><p>🛠️ <b>Admin</b> : essaie tout le concours comme un joueur (photo, vote, résultat). Rien n\'est envoyé, rien ne compte, ta vraie photo ne bouge pas.</p><button class="btn ghost" type="button" data-ph-essai>🧪 Essayer (rien n\'est envoyé)</button></div>' : ""; }
function photoEssaiBandeau(on) {
  document.querySelectorAll(".ph-essai-band").forEach(x => x.remove()); if (!on) return;
  const d = document.createElement("div"); d.className = "ph-essai-band"; d.setAttribute("role", "status"); d.textContent = "🧪 Essai : rien n'est envoyé, rien ne compte"; document.body.appendChild(d);
}
/** le concours essayé : le vrai (sa case, sa carte) ou, à une date simulée, celui du mois simulé (28/12/2026) */
function photoEssaiP() { return PHOTO_ESSAI && PHOTO_ESSAI.mois ? { mois: PHOTO_ESSAI.mois, bonus: PH_GAINS_2027[0], bonus2: PH_GAINS_2027[1] } : PHOTO; }
function photoEssaiCommencer(mois) {
  if (!photoEssaiPermis()) return;
  PHOTO_ESSAI = { moi: null, ex: null, ordre: [], mois: mois || 0 }; photoEssaiBandeau(true); photoAllerCarte(true);
}
/** une image neutre (sans 3D) : un dégradé et un dessin de Noël */
function photoEssaiNeutre(i) {
  try { const v = document.createElement("canvas"); v.width = 400; v.height = 300; const g = v.getContext("2d"), c = ["#2B4A8F", "#B4372E", "#2E7D4F", "#6A3FA0"][i % 4], gr = g.createLinearGradient(0, 0, 0, 300);
    gr.addColorStop(0, "#0B1640"); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 400, 300); g.font = "90px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["🎄", "🛷", "⛄", "🎁"][i % 4], 200, 150);
    return v.toDataURL("image/jpeg", .8); } catch (e) { return ""; }
}
/** 4 photos d'exemple : la carte 3D sous d'autres angles (la caméra revient ensuite là où elle était) ; sans 3D, des images neutres */
function photoEssaiExemples() {
  const api = typeof GP_INST !== "undefined" && GP_INST && GP_INST.api, l = [];
  if (api && api.type === "3d" && typeof api.viser === "function" && typeof api.photo === "function" && (!api.mode || api.mode() === "helico")) {
    try { const o = api.orbite(), z = api.zoom(), c = api.cible();
      [[o + 1.7, .55], [o + 3.1, .9], [o - 1.4, .36], [o + .8, 1.2]].forEach(([orb, zm]) => { api.viser(null, zm, null, orb); const u = api.photo(400, .7); if (u) l.push(u); });
      api.viser([c.x, c.z], z, null, o); } catch (e) { }
  }
  while (l.length < 4) l.push(photoEssaiNeutre(l.length));
  return l;
}
const PHE_NOMS = ["Joueur A", "Joueur B", "Joueur C", "Joueur D"];
function photoEssaiEnvoye(u) {
  if (!PHOTO_ESSAI) return; PHOTO_ESSAI.moi = u; PHOTO_ESSAI.ordre = []; PHOTO_ESSAI.ex = photoEssaiExemples();   // les exemples d'abord, tant que la 3D est là
  const R = photoPPFermer(); if (R) PHOTO_ESSAI.apercu = R.apercu;   // on quitte le plein écran, comme le vrai « Envoyer »
  document.querySelectorAll(".ph-barre, .ph-apercu:not(.ph-essai-ov)").forEach(x => x.remove());
  photoEssaiEcran("envoye");
}
/** les écrans de l'essai, dans une fenêtre par-dessus l'appli (comme l'aperçu « Ta photo ») */
function photoEssaiEcran(etape) {
  const E = PHOTO_ESSAI; if (!E || !E.moi) return; const PHOTO = photoEssaiP();
  let o = document.querySelector(".ph-essai-ov");
  if (!o) { o = document.createElement("div"); o.className = "ph-apercu ph-essai-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Essai du concours photo"); document.body.appendChild(o); o.addEventListener("click", photoEssaiClic); }
  const avant = o.dataset.etape, c0 = o.querySelector(".ph-ap-c"), st = c0 ? c0.scrollTop : 0; o.dataset.etape = etape;
  const ou = PHOTO && PHOTO.mois ? phOuCompte(PHOTO) : " dans la course au roi de Noël", ouCase = PHOTO && PHOTO.mois ? "la carte « 📸 Le concours photo du mois » de 🎮 Jeux › Jouer" : "la case 13 du calendrier";
  const regle = '<p class="ph-regle">Chacun classe les photos des autres (5 · 3 · 2 · 1 pts de vote) · le plus de pts gagne, s\'il a voté · ' + phGainsTxt(PHOTO && PHOTO.mois ? PHOTO : { bonus: 2 }) + ou + '.</p>';
  const img = s => '<span class="ph-cadre ok"' + phFond(s) + '><img alt="" src="' + phImgSure(s) + '"></span>';
  let h = "";
  if (etape === "envoye") {
    h = '<b>🧪 Ce que voit un joueur</b><small>Juste après « Envoyer », le joueur lit : « 📸 Photo envoyée. Tu la retrouves dans ' + ouCase + '. » Puis :</small>' +
      '<div class="ph-zone">' + '<p class="ph-t">Ta plus belle vue de la carte 3D en photo : une chacun, à refaire jusqu\'au vote.</p>' +
      '<p class="ph-compte">📸 <b>1 sur 5 a pris sa photo</b></p><div class="ph-mienne">' + img(E.moi) + '<small>✓ Ta photo est envoyée. Les autres ne la verront qu\'au vote.</small></div>' +
      '<p class="ph-quand">🗳️ Le vote s\'ouvre dès que les 5 photos sont là.</p></div>' +
      '<div class="btn-row"><button class="btn ghost" type="button" data-phe-refaire>🔁 Refaire la photo</button><button class="btn acc" type="button" data-phe-suite>Suite : le vote ›</button></div>';
  } else if (etape === "vote") {
    const n = E.ordre.length, L = [0, 1, -1, 2, 3];   // -1 : ta photo, au milieu des autres
    h = '<b>🧪 Le vote (exemple)</b><div class="ph-zone"><p class="ph-banniere">📸 Les 5 photos sont là : à toi de voter !</p>' +
      '<p class="ph-t">Touche les photos des autres dans l\'ordre de tes préférences : ta 1re, puis ta 2e… (4 à classer). Retouche une photo pour la retirer. Personne ne sait qui a pris quoi avant le résultat ; ensuite, chacun voit le classement de tous.</p>' +
      '<div class="ph-grille">' + L.map(k => { if (k < 0) return '<button type="button" class="ph-it mienne" disabled aria-label="Ta photo (on ne vote pas pour soi)">' + img(E.moi) + '<i class="ph-badge moi">ta photo</i></button>';
        const r = E.ordre.indexOf(k); return '<button type="button" class="ph-it' + (r >= 0 ? " choisie" : "") + '" data-phe-classer="' + k + '" aria-label="' + (r >= 0 ? "Classée " + (r + 1) + "e" : "Photo à classer") + '">' + img(E.ex[k]) + (r >= 0 ? '<i class="ph-badge">' + (r + 1) + "</i>" : "") + "</button>"; }).join("") + "</div>" +
      '<div class="btn-row"><button class="btn acc" type="button" data-phe-voter' + (n === 4 ? "" : " disabled") + ">🗳️ Valider mon vote</button></div>" +
      '<p class="ph-compte">🗳️ <b>2 sur 5 ont voté</b></p>' + regle + "</div>";
  } else {
    const PTS = [5, 3, 2, 1], base = [9, 8, 7, 6], moi = 14, R = E.ex.map((s, k) => ({ nom: PHE_NOMS[k], src: s, pts: base[k] + (E.ordre.indexOf(k) >= 0 ? PTS[E.ordre.indexOf(k)] : 0) }));
    R.push({ nom: "Toi", src: E.moi, pts: moi, toi: true }); R.sort((a, b) => b.pts - a.pts || (b.toi ? 1 : 0) - (a.toi ? 1 : 0));
    const max = R[0].pts, G = R.filter(x => x.pts === max), MED = ["🥇", "🥈", "🥉"];
    const bo = PHOTO && PHOTO.mois ? PH_GAINS_2027[0] : 2;   // 2027 : +3 (14/12/2026)
    h = '<b>🧪 Le résultat (exemple)</b><div class="ph-zone"><p class="ph-banniere">🏆 ' + (G.length > 1 ? "Ex aequo ! " + G.map(x => x.nom).join(" et ") + " gagnent le concours photo : +" + bo + " points chacun" + ou + " !" : (G[0].toi ? "Tu gagnes" : G[0].nom + " gagne") + " le concours photo : +" + bo + " points" + ou + " !") + "</p>" +
      '<ol class="ph-res">' + R.map((x, k) => '<li class="' + (x.pts === max ? "or" : "") + '">' + img(x.src) + '<span class="ph-rl"><b>' + (x.pts === max ? "🥇" : MED[k] || k + 1 + "e") + " " + x.nom + "</b><small>" + x.pts + " pts</small></span></li>").join("") + "</ol>" +
      '<p class="ph-quand">📸 Sa photo devient la carte postale du mois : ' + phOuCarte(PHOTO) + '.</p></div>' +
      '<small class="ph-essai-note">🧪 Les points des 4 autres sont inventés ; ton classement y est ajouté. Rien n\'a été envoyé, ta vraie photo n\'a pas bougé.</small>' +
      '<div class="btn-row"><button class="btn ghost" type="button" data-phe-refaire>🔁 Recommencer</button><button class="btn acc" type="button" data-phe-fin>✓ Terminer l\'essai</button></div>';
  }
  o.innerHTML = '<div class="ph-ap-c">' + h + "</div>";
  const c = o.querySelector(".ph-ap-c"); if (c) c.scrollTop = avant === etape ? st : 0;   // classer une photo ne fait pas remonter la fenêtre
}
function photoEssaiClic(e) {
  const x = e.target.closest("button"), E = PHOTO_ESSAI; if (!x || x.disabled || !E) return;
  if (x.dataset.pheRefaire !== undefined) { document.querySelectorAll(".ph-essai-ov").forEach(o => o.remove()); E.moi = null; E.ordre = []; photoPleinEcran(!!E.apercu); return; }   // retour au plein écran
  if (x.dataset.pheSuite !== undefined) { photoEssaiEcran("vote"); return; }
  if (x.dataset.pheClasser !== undefined) { const k = +x.dataset.pheClasser, i = E.ordre.indexOf(k); if (i >= 0) E.ordre.splice(i, 1); else if (E.ordre.length < 4) E.ordre.push(k); photoEssaiEcran("vote"); return; }
  if (x.dataset.pheVoter !== undefined) { if (E.ordre.length === 4) photoEssaiEcran("resultat"); return; }
  if (x.dataset.pheFin !== undefined) { const ap = !!E.apercu, P = photoEssaiP(), mois = P && P.mois; photoQuitter(); toast("🧪 Essai terminé : rien n'a été envoyé."); if (mois) setTimeout(() => photoRetourMois(), 60); else photoRetourCase(ap); }
}
/* ---------- 📸 les cartes postales (vitrine) ---------- */
let PHOTO_CP_EN = null;   // ⚡ 15/12/2026 : la demande en route (la vitrine, le lien des stats et le bandeau la demandaient chacun : jusqu'à 5 questions à l'ouverture de 📊 Stats)
async function photoChargerCartes() {
  if (PHOTO_CP && Date.now() - PHOTO_CP_T < 600000) return PHOTO_CP;
  if (PHOTO_CP_EN) return PHOTO_CP_EN;
  // ⏱️ v24.69 : des concours finis ne changent plus → la liste gardée sur l'appareil sert 3 h (même clé, même version, même jour) avant de redemander
  if (PHOTO_CP === null) try { const o = phPermis() && JSON.parse(stock.get("versus.photoCartes") || "null");
    if (o && Array.isArray(o.l) && o.c === phEmpreinte() && o.v === phVersion() && new Date(o.t).toDateString() === new Date().toDateString() && Date.now() >= o.t && Date.now() - o.t < 3 * 3600e3) { PHOTO_CP = o.l; PHOTO_CP_T = Date.now(); return PHOTO_CP; } } catch (e) { /* on redemande */ }
  const en = PHOTO_CP_EN = (async () => { const r = await posterAdmin({ action: "photo", op: "cartes" }).catch(() => null);
    if (r && r.ok) { PHOTO_CP = Array.isArray(r.cartes) ? r.cartes : []; PHOTO_CP_T = Date.now(); try { if (phPermis()) stock.set("versus.photoCartes", JSON.stringify({ t: PHOTO_CP_T, c: phEmpreinte(), v: phVersion(), l: PHOTO_CP })); } catch (e) { /* tant pis */ } }
    return PHOTO_CP; })();
  try { return await en; } finally { if (PHOTO_CP_EN === en) PHOTO_CP_EN = null; }
}
/** la rubrique de la vitrine : rien tant qu'aucune carte postale n'existe */
function htmlCartesPostales() {
  if (PHOTO_CP === null) { if (typeof SOURCE !== "undefined" && SOURCE === "api") photoChargerCartes().then(l => { if (l && l.length && typeof rendreTrophees === "function" && document.querySelector(".mvit")) rendreTrophees(); }); return ""; }
  if (!PHOTO_CP.length) return "";
  phStyle27();   // 14/12/2026 (Théo) : « prise par … » sur une ligne, juste sous la photo, cliquable
  return '<section class="ph-cp" id="ph-cp"><h3 class="s-h3">📸 Cartes postales <small>les photos gagnantes des concours photo</small></h3><div class="ph-cp-l">' + PHOTO_CP.map(c => '<figure class="ph-cp-it"><button type="button" class="ph-voir" data-ph-grand aria-label="Voir en grand la carte postale de ' + esc(phMois(c.quand)) + '"><span class="ph-cadre"><img data-ph-cp="' + esc(c.id) + '" data-ph-tok="' + esc(c.tok) + '" alt="La carte postale de ' + esc(phMois(c.quand)) + '"></span><i class="ph-loupe" aria-hidden="true">⤢</i></button><figcaption><b>' + esc(phMois(c.quand)) + "</b>" + '<button type="button" class="ph-cp-par-b" data-ph-grand aria-label="Voir en grand la photo de ' + esc(c.gagnant) + '">📸 prise par <b>' + esc(c.gagnant) + "</b>" + (c.exaequo ? " · ex aequo" : "") + "</button>" + (c.carte ? "<small>🗺️ " + esc(c.carte) + "</small>" : "") + "</figcaption></figure>").join("") + "</div></section>";
}
function photoRemplirCartes() { document.querySelectorAll("img[data-ph-cp]:not([src])").forEach(async im => { const u = await photoImage(im.dataset.phCp, im.dataset.phTok); if (u && im.isConnected) phPoser(im, u); }); }
/** le lien discret, en bas des stats du mois */
function htmlLienCartesPostales() { if (PHOTO_CP === null && typeof SOURCE !== "undefined" && SOURCE === "api") photoChargerCartes().then(l => { if (l && l.length && typeof rendreTrophees === "function" && vueActive() === "trophees") rendreTrophees(); });
  return PHOTO_CP && PHOTO_CP.length ? '<p class="ph-lien" data-jxb="ph-cp"><button type="button" class="lien" data-ph-cartes>📸 Les cartes postales des concours photo ›</button></p>' : ""; }
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-cartes]"); if (!b) return;
  if (typeof ouvrirVitrine === "function") { ouvrirVitrine("montrer"); setTimeout(() => { const s = document.getElementById("ph-cp"); if (s) s.scrollIntoView({ block: "start", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); }, 120); } });
new MutationObserver(() => { if (document.querySelector("img[data-ph-cp]:not([src])")) photoRemplirCartes(); if (document.querySelector(".ph-cpb-z:not([data-ok])")) photoBandeauRemplir(); }).observe(document.documentElement, { childList: true, subtree: true });

/* ---------- 📸 2027 : LE CONCOURS PHOTO DU MOIS (Théo, 10/12/2026) ----------
   Janvier → novembre 2027 (décembre 2027 : l'Avent des Failles, pas de concours). Ouvre le 8 avec le petit jeu. Avant le 8 : une carte
   verrouillée qui ne dit rien (ni thème ni photo : le serveur n'envoie le thème qu'à partir du 8). Le concours lui-même = photoMonter (le même
   que Noël) dans une fenêtre ; la photo se prend sur la carte 3D du mois (🏁 Bourse › Course, vue 📺 Visite). */
const PH_2027 = { de: 202701, a: 202711, jour: 8 }, PH_CARTE = { t: 0 }, PH_CPB = { t: 0, en: false };
function photoMoisOuvert(mois) { return mois >= PH_2027.de && mois <= PH_2027.a; }
/** la carte de 🎮 Jeux › Jouer (rien hors janvier → novembre 2027) */
function photoCarte2027(mois, j) {
  if (!photoMoisOuvert(mois)) return "";
  const debut = mois * 100 + PH_2027.jour, dern = typeof jxDernier === "function" ? jxDernier(mois) : 28, nom = "Le concours " + phDuMois(mois);
  let sim = false; try { sim = typeof jxSimAdmin === "function" && jxSimAdmin(); } catch (e) { }
  const tete = '<div class="jxf-h"><b>📸 Le concours photo du mois</b><small>ta plus belle vue 3D sur un thème · 🎮 🥇 +' + PH_GAINS_2027[0] + ", 🥈 +" + PH_GAINS_2027[1] + "</small></div>";   // ✂️ 15/12/2026 (Théo) : plus court ; les dates sont juste en dessous
  const jours = "photos du 8 au 15 · vote jusqu'au " + dern;   // 🧹 12/12 (Théo) : le mois est déjà dans le nom de la carte
  if (j < debut) return '<section class="jxf jxf-avenir ph-jxf" aria-label="' + esc(nom + " : ouvre le 8") + '">' + tete + '<div class="jxf-l"><span class="jxf-v" aria-hidden="true"><i>📸</i><span class="jxf-c">🔒 ouvre le 8</span></span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) + '</small><small class="jxf-d">🔒 ouvre le 8 · le thème arrive ce jour-là</small></span></div></section>';
  if (!sim && typeof SOURCE !== "undefined" && SOURCE === "api" && Date.now() - PH_CARTE.t > 60000) { PH_CARTE.t = Date.now(); photoCharger(true).then(() => { if (typeof jxMajJouer === "function") jxMajJouer(); }).catch(() => { }); }
  const C = sim ? null : photoConnu(), P = C && C.mois === mois ? C : null; let det = "", bt = "📸 Ouvrir";   // ⚡ 15/12/2026 : le dernier état connu (mémoire, sinon l'appareil), tout de suite
  if (sim) det = "👁️ Simulation : photo, vote et résultat pour essayer ; rien n'est envoyé";
  else if (!P) det = PHOTO_ERR ? "📴 Le concours n'a pas pu se charger : touche « Ouvrir » pour réessayer" : "⏳ Chargement du concours…";
  else {
    const c = P.compte || { photos: 0, votes: 0, sur: 5 }, th = P.theme ? "🎨 « " + P.theme + " » · " : "";
    if (P.phase === "photo") { det = th + (P.moi ? "✓ ta photo est envoyée · " : "") + phQui(c.photos, c.sur, PH_QUI.photo); bt = P.moi ? "Voir" : "📸 Participer"; }
    else if (P.phase === "vote") { det = "🗳️ Le vote est ouvert · " + phQui(c.votes, c.sur, PH_QUI.vote) + (P.aVote ? " · ✓ tu as voté" : ""); bt = P.aVote ? "Voir" : "🗳️ Voter"; }
    else if (P.phase === "finale") { det = "⚖️ Égalité en tête : la finale départage"; bt = P.finale && P.finale.peut && !P.finale.monChoix ? "⚖️ Choisir" : "Voir"; }
    else if (P.phase === "resultat") { const G = P.gagnants || [], gn = phGainsVue(P), S = Object.keys(gn).filter(n => gn[n] === PH_GAINS_2027[1]);
      det = G.length > 1 ? "🏆 Ex aequo : " + G.join(" et ") + " (+" + PH_GAINS_2027[0] + " chacun)" : G.length ? "🥇 " + G[0] + " +" + PH_GAINS_2027[0] + (S.length ? " · 🥈 " + S.join(" et ") + " +" + PH_GAINS_2027[1] : "") : "🏆 Pas de gagnant ce mois-ci"; bt = "Voir"; }
    else det = "🔒 ouvre le 8";
  }
  return '<section class="jxf jxf-ouvert ph-jxf" aria-label="' + esc(nom) + '">' + tete + '<div class="jxf-l"><span class="jxf-i" aria-hidden="true">📸</span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) + '</small><small class="jxf-d">' + esc(det) + "</small></span>" +
    (sim ? '<button type="button" class="btn acc jxf-b" data-ph-essai27="' + mois + '">📸 Participer</button>' : '<button type="button" class="btn acc jxf-b" data-ph-mois>' + esc(bt) + "</button>") + "</div></section>";
}
/** la fenêtre du concours du mois (la même que la case 13 de Noël) */
function photoOuvrir2027() {
  document.querySelectorAll(".ph-ov").forEach(x => x.remove());
  const titre = (PHOTO && PHOTO.titre) || "Le concours photo du mois", o = document.createElement("div"); o.className = "av-case ph-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titre);
  o.innerHTML = '<div class="av-carte"><div class="av-corps"><button class="av-x" type="button" aria-label="Fermer">✕</button><span class="av-k">📸 Concours photo du mois</span><h3><span aria-hidden="true">📸</span> ' + esc(titre) + "</h3>" +
    '<div class="ph-zone" aria-live="polite"></div><div class="btn-row"><button class="btn ghost" type="button" data-av-fermer>Fermer</button></div></div></div>';
  document.body.appendChild(o);
  photoMonter(o.querySelector(".ph-zone"));
  const fermer = () => { o.remove(); if (typeof jxMajJouer === "function") jxMajJouer(); };
  o.addEventListener("click", e => { if (e.target === o) fermer(); });
  o.querySelector(".av-x").addEventListener("click", fermer); o.querySelector("[data-av-fermer]").addEventListener("click", fermer);
  return o;
}
/* 🎬 ADMIN (mode admin + date simulée) : voir en avance le résultat 2027 et sa cérémonie, sur un exemple (5 pilotes d'exemple, Ana, Bob…, et des images d'exemple ; rien n'est
   envoyé ni gardé ; la cérémonie se rejoue à chaque ouverture). Les joueurs ne voient le vrai résultat qu'après la clôture du vote (serveur). */
function photoApercu2027(mois, exaequo) {
  const id = "apercu" + mois, noms = ["Ana", "Bob", "Cléo", "Dan", "Ève"];   // des prénoms d'exemple
  const N5 = { A: "Ana", B: "Bob", C: "Cléo", D: "Dan", E: "Ève" }, o5 = l => l.split("").map(c => N5[c]);   // les classements de chacun (ex aequo : A et B à 14 points, finale 1-1)
  const ordres = exaequo ? { "Ana": o5("BDCE"), "Bob": o5("ACDE"), "Cléo": o5("ADBE"), "Dan": o5("BCEA"), "Ève": o5("CABD") }
    : { "Ana": o5("BCDE"), "Bob": o5("ACDE"), "Cléo": o5("ABED"), "Dan": o5("ABCE"), "Ève": o5("ACBD") };
  const pts = {}; noms.forEach(n => { pts[n] = 0; }); Object.keys(ordres).forEach(v => ordres[v].forEach((n, k) => { pts[n] += [5, 3, 2, 1][k]; }));
  const R = noms.map((n, i) => ({ nom: n, tok: "ex" + i, pts: pts[n], voix: 4, vote: true, gagnant: n === "Ana" || (!!exaequo && n === "Bob") })).sort((a, b) => b.pts - a.pts);
  noms.forEach((n, i) => { if (!PHOTO_IMG[id + "|ex" + i]) PHOTO_IMG[id + "|ex" + i] = photoEssaiNeutre(i); });
  const G = R.filter(x => x.gagnant).map(x => x.nom);
  const P = { id, apercu: true, titre: "Le concours photo " + phDuMois(mois) + " (exemple)", mois, phase: "resultat", points: [5, 3, 2, 1], bonus: PH_GAINS_2027[0], bonus2: PH_GAINS_2027[1], resultat: R, gagnants: G, gagnant: G.length === 1 ? G[0] : null, exaequo: G.length > 1,
    finaleRes: exaequo ? { noms: ["Ana", "Bob"], voix: { "Ana": 1, "Bob": 1 } } : null, finaleQui: exaequo ? { "Cléo": "Ana", "Dan": "Bob" } : null, qui: ordres, dates: {}, compte: { photos: 5, votes: 5, sur: 5 } };
  PH_CER.id = ""; PH_CER.t0 = 0;
  document.querySelectorAll(".ph-ov").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "av-case ph-ov ph-ov-apercu"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", P.titre);
  o.innerHTML = '<div class="av-carte"><div class="av-corps"><button class="av-x" type="button" aria-label="Fermer">✕</button><span class="av-k">🎬 Aperçu admin · rien n\'est envoyé</span><h3><span aria-hidden="true">📸</span> ' + esc(P.titre) + "</h3>" +
    '<div class="ph-zone" aria-live="polite"></div><div class="btn-row"><button class="btn ghost" type="button" data-ph-ap-rejouer>🔁 Rejouer</button><button class="btn ghost" type="button" data-ph-ap-ex>' + (exaequo ? "Sans égalité" : "⚖️ Ex aequo") + '</button><button class="btn ghost" type="button" data-av-fermer>Fermer</button></div></div></div>';
  document.body.appendChild(o);
  const zone = o.querySelector(".ph-zone"); photoRendre(zone, P);
  const fermer = () => { o.remove(); PH_CER.id = ""; };
  o.addEventListener("click", e => { if (e.target === o) return fermer(); const b = e.target.closest("button"); if (!b) return;
    if (b.matches(".av-x, [data-av-fermer]")) return fermer();
    if (b.dataset.phApRejouer !== undefined) return photoApercu2027(mois, exaequo);
    if (b.dataset.phApEx !== undefined) return photoApercu2027(mois, !exaequo);
    if (b.dataset.phCpvoir !== undefined) { const u = PHOTO_IMG[id + "|" + b.dataset.phCpvoir]; if (u) photoGrand(u, "La photo de " + b.dataset.phCpnom); return; }
    if (b.dataset.phQui) { PH_QUI_SEL = b.dataset.phQui; zone.querySelectorAll("[data-ph-qui]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); zone.querySelectorAll("[data-ph-son]").forEach(x => { x.hidden = x.dataset.phSon !== PH_QUI_SEL; }); } });
  return o;
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-apercu27], [data-ph-essai27]"); if (!b) return;
  if (b.dataset.phEssai27) photoEssaiCommencer(+b.dataset.phEssai27); else photoApercu2027(+b.dataset.phApercu27); });
/** après l'envoi de la photo (ou ✕) : retour à 🎮 Jeux › Jouer, concours rouvert */
function photoRetourMois() {
  try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (e) { }
  if (typeof jxSimAdmin === "function" && jxSimAdmin()) return;   // date simulée : pas de vrai concours à rouvrir (28/12/2026)
  photoOuvrir2027();
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-mois]"); if (b) photoOuvrir2027(); });

/* ---------- 🖼️ la carte postale du mois : un PETIT bandeau tout en bas de 🏁 Bourse › Course (Théo, 10/12/2026 : pas en grand dans la page) ----------
   « 📸 Carte postale de janvier » : la photo gagnante du concours du mois de la manche affichée (sinon, la plus récente d'avant) ; au toucher,
   la photo en grand dans une fenêtre. Rien avant la première carte postale de 2027 (Noël 2026 reste dans la vitrine). */
function htmlBandeauCartePostale(k) { return k >= PH_2027.de ? '<div class="ph-cpb-z" data-k="' + k + '"></div>' : ""; }
function photoCarteDuMois(k) { const L = (Array.isArray(PHOTO_CP) ? PHOTO_CP : []).filter(c => c.mois); return L.find(c => c.mois === k) || L.filter(c => c.mois < k).sort((a, b) => b.mois - a.mois)[0] || null; }
function photoBandeauRemplir() {
  const zs = document.querySelectorAll(".ph-cpb-z:not([data-ok])"); if (!zs.length) return;
  if (PHOTO_CP === null) {
    if (typeof SOURCE !== "undefined" && SOURCE === "api" && !PH_CPB.en && Date.now() - PH_CPB.t > 60000) { PH_CPB.en = true; PH_CPB.t = Date.now(); photoChargerCartes().then(() => { PH_CPB.en = false; if (PHOTO_CP) photoBandeauRemplir(); }).catch(() => { PH_CPB.en = false; }); }
    return;
  }
  zs.forEach(z => { z.dataset.ok = "1"; const c = photoCarteDuMois(+z.dataset.k); if (!c) return;
    const n = (PHOTO_CP || []).filter(x => x.mois === c.mois).map(x => x.gagnant);
    z.innerHTML = '<button type="button" class="ph-cpb" data-ph-cpb="' + c.mois + '" aria-label="' + esc("Carte postale " + phDuMois(c.mois) + " : la photo gagnante de " + n.join(" et ") + ". Toucher pour l'ouvrir en grand.") + '">' +
      '<span class="ph-cpb-t"><b>📸 Carte postale ' + esc(phDuMois(c.mois)) + "</b><small>la photo gagnante · " + esc(n.join(" & ")) + '</small></span><span class="ph-cpb-f" aria-hidden="true">›</span></button>'; });
}
/** la carte postale en grand (toutes les photos gagnantes du mois, ex aequo compris) */
function photoCartePostaleOuvrir(mois) {
  const L = (PHOTO_CP || []).filter(c => c.mois === mois); if (!L.length) return;
  document.querySelectorAll(".ph-cpb-ov").forEach(x => x.remove());
  const t = "📸 Carte postale " + phDuMois(mois) + " " + Math.floor(mois / 100), o = document.createElement("div"); o.className = "ph-apercu ph-cpb-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", t);
  o.innerHTML = '<div class="ph-ap-c"><b>' + esc(t) + "</b>" + (L[0].theme ? "<small>🎨 Le thème : « " + esc(L[0].theme) + " »</small>" : "") +
    L.map(c => '<span class="ph-cadre"><img data-ph-cp="' + esc(c.id) + '" data-ph-tok="' + esc(c.tok) + '" alt="' + esc("La photo gagnante de " + c.gagnant) + '"></span><small>🏆 la photo de <b class="ph-cpb-qui">' + esc(c.gagnant) + "</b>" + (c.exaequo ? " (ex aequo)" : "") + "</small>").join("") +
    '<div class="btn-row"><button class="btn acc" type="button" data-ph-cpb-fermer>Fermer</button></div></div>';
  document.body.appendChild(o);
  const fermer = () => { o.remove(); document.removeEventListener("keydown", esc_); }, esc_ = e => { if (e.key === "Escape") fermer(); };
  document.addEventListener("keydown", esc_);
  o.addEventListener("click", e => { if (e.target === o || e.target.closest("[data-ph-cpb-fermer]")) fermer(); });
  const f = o.querySelector("[data-ph-cpb-fermer]"); if (f) f.focus({ preventScroll: true });
  photoRemplirCartes();
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-cpb]"); if (b) photoCartePostaleOuvrir(+b.dataset.phCpb); });
