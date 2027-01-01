/* Versus · socle : configuration, stockage, chargement, classement, mois, fiches (extrait d'index.html, V14.2). Les fichiers js/ se chargent dans l'ordre de leur numéro. */
"use strict";
/* Version de l'appli : elle se change dans version.js, nulle part ailleurs */
const APP_VERSION = (self.VERSUS_VERSION || {}).app || "?", APP_DATE = (self.VERSUS_VERSION || {}).date || "";
/* Admin : « voir l'appli à une autre date » (Réglages › 🛠️ Admin › Outils). L'horloge de l'appli est décalée ; rien n'est envoyé. */
/* v21.65 : plus de coupure générale des aperçus le 1/2/2027 (ancien APERCUS_FINIS) : chaque aperçu a sa date de sortie et disparaît
   tout seul un mois après (APERCUS, plus bas). C'est l'heure vraie qui décide, jamais l'heure simulée : */
/* 🕰️ Audit (15/12/2026) · le recalage sur l'heure du serveur (téléphone en avance) a été écarté : une réponse du serveur gardée en cache
   (dernier état connu) ferait reculer l'appli d'un joueur honnête. L'heure du téléphone reste la référence, la date simulée reste réservée à l'admin. */
const DATE_APPAREIL = Date;
const maintenantReel = DATE_APPAREIL.now.bind(DATE_APPAREIL);
/** les clés de l'aperçu admin (date simulée, vue joueur, saison simulée, mode admin, vrai joueur) */
const CLES_APERCU_LOCAL = ["versus.adminOn", "versus.vueJoueur", "versus.dateSim", "versus.apercuSaison"], CLES_APERCU_SESSION = ["versus.adminOn", "versus.vraiJoueur", "versus.verrous", "versus.verrousListe", "versus.verrousFermes", "versus.admVerrous", "versus.admMois"];
(function () {
  /* Le mode admin ne dure que jusqu'à la fermeture de l'appli (sessionStorage) : à l'ouverture suivante, plus d'admin ni de simulation */
  try { if (sessionStorage.getItem("versus.adminOn") !== "1" && sessionStorage.getItem("versus.vraiJoueur") !== "1") CLES_APERCU_LOCAL.forEach(k => localStorage.removeItem(k)); } catch (e) { /* stockage indisponible */ }
  let s = null; try { s = localStorage.getItem("versus.dateSim"); } catch (e) { s = null; }
  /* 🔒 16/12/2026 · hors connexion aussi : la date simulée ne se pose QUE si la dernière réponse du serveur gardée sur ce téléphone dit « admin ».
     Sinon (joueur qui pose la clé lui-même, réseau coupé ou pas) l'horloge reste la vraie ; la clé attend la réponse du serveur : « admin » → la copie
     est gardée et l'appli se recharge une fois avec la date simulée ; autre rôle → clés effacées (controlerApercu). Test : outils-tests/tverrous-dates.js (6). */
  if (s) { let adm = false; try { const c = JSON.parse(localStorage.getItem("versus.cache") || "null"), se = c && c.session; adm = !!se && (se.role === "admin" || se.vraiJoueur === true); } catch (e) { adm = false; }
    if (!adm) { window.APERCU_ATTENTE = s; s = null; } }
  const cible = s ? new DATE_APPAREIL(s + "T10:00:00").getTime() : NaN;
  if (!cible) return;
  const D0 = DATE_APPAREIL, decal = cible - D0.now();
  function DateSim(...a) { return a.length ? new D0(...a) : new D0(D0.now() + decal); }
  DateSim.prototype = D0.prototype; DateSim.now = () => D0.now() + decal; DateSim.UTC = D0.UTC; DateSim.parse = D0.parse;
  window.Date = DateSim; window.DATE_SIM = s;
})();
/* ============================================================
   CONFIGURATION : colle ici l'adresse de la web app (se termine par /exec),
   ou saisis-la dans Réglages.
   ============================================================ */
const API_URL = "https://script.google.com/macros/s/AKfycbxVNsHSYTTqolDYjZX18ECAFcNhSJH5Wv4pxZweTpTHbVsm538hE9UI5QSI8ZlofUTf/exec";

const CLES = { api: "versus.api", cle: "versus.cle", theme: "versus.theme", cache: "versus.cache", vue: "versus.vue", etat: "versus.etat" };
/* En simulation (date simulée ou vue joueur de l'admin), ce qui est « vu » (révélation, annonces, paliers, clôture…), l'état des onglets
   et les choix privés de Moi vivent dans une mémoire de session : le vrai stockage reste intact, et on retrouve tout en revenant à l'admin. */
const SIMULATION = (() => { try { return !!window.DATE_SIM || !!localStorage.getItem("versus.vueJoueur") || sessionStorage.getItem("versus.vraiJoueur") === "1"; } catch (e) { return !!window.DATE_SIM; } })();   // 🎮 vrai joueur : ce qui est « vu » reste aussi en mémoire de session
/* 🎮 VRAI JOUEUR (Théo, 09/12/2026, après le bug de la course d'orientation qui marchait en admin mais pas chez un joueur) : depuis Réglages › 🛠️ Admin ›
   👁️ Voir comme un joueur. L'appli oublie le rôle admin que le serveur a donné (D.session.role devient « perso » à chaque réponse : estAdmin, vraiAdmin,
   adminActif, apercuAutorise, gestionAdmin sont faux partout, le bloc admin n'est pas construit), jusqu'à « Revenir à l'admin » (bandeau en haut).
   Option « ouvrir les verrous » : chaque drapeau *_JOUEURS encore à false passe à true sur ce téléphone, pour cette session seulement, et SEULEMENT si le
   serveur a bien dit « admin » (VJ_ADMIN) ; verrous ouverts = rien n'est envoyé au serveur (simulation). Test : outils-tests/tadmin-themes.js */
const VRAI_JOUEUR = (() => { try { return sessionStorage.getItem("versus.vraiJoueur") === "1"; } catch (e) { return false; } })();
let VJ_ADMIN = false;
/** les verrous connus ; la liste complète est relue dans les fichiers de l'appli à l'ouverture de « Voir comme un joueur » (admVerrousScanner, js/admin.js) */
const VERROUS_CONNUS = ["FA_JOUEURS", "FA_ROI_JOUEURS", "AW_JOUEURS", "LEG_ANN_JOUEURS", "VA27_JOUEURS", "LEG_NOUV_JOUEURS", "RACC_ACC_JOUEURS", "ACC_PROFIL_JOUEURS", "ANN_JOUEURS"];
function vraiJoueurActif() { return VRAI_JOUEUR && VJ_ADMIN; }
function verrousDemandes() { try { return VRAI_JOUEUR && sessionStorage.getItem("versus.verrous") === "1"; } catch (e) { return false; } }
function verrousListe() { let l = []; try { l = JSON.parse(sessionStorage.getItem("versus.verrousListe") || "[]"); } catch (e) { l = []; } return [...new Set(VERROUS_CONNUS.concat(Array.isArray(l) ? l : []))].filter(n => /^[A-Z][A-Z0-9_]*_JOUEURS$/.test(n)); }
/** le drapeau existe (déjà chargé) et vaut false */
function verrouFerme(n) { try { return /^[A-Z][A-Z0-9_]*_JOUEURS$/.test(n) && new Function("return typeof " + n + " !== 'undefined' && " + n + " === false")(); } catch (e) { return false; } }
/** ouvre les verrous (appelé à chaque affichage et après le chargement d'un fichier à la demande, ex. les Failles) */
function ouvrirVerrous() { if (!vraiJoueurActif() || !verrousDemandes()) return; verrousListe().forEach(n => { if (verrouFerme(n)) try { new Function(n + " = true")(); } catch (e) { /* drapeau constant : reste fermé */ } }); }
function masquerAdmin() {
  if (!VRAI_JOUEUR || typeof D === "undefined" || !D || !D.session) return;
  if (D.session.role === "admin") { VJ_ADMIN = true; D.session = Object.assign({}, D.session, { role: "perso", vraiJoueur: true }); if (!D.session.nom) D.session.nom = joueurAdmin(); }
  ouvrirVerrous();
}
const CLES_SIM = /^versus\.(accVu|etat|tuto1|revele|nouveaute\.|piegeMois\.|gpVu\.|bilanJeux\.|tonAnneeVu\.|chauffe1|chauffeFete|annonce\.|annonceVue\.|saison1|ecurieTeaser|recapVu|bilanVu|ecuVus|rappelMasque|mesCartes|mesDuels|avent|roiNoelVu|moi\.(?!api$|cle$))/;   // v16.83 : tous les choix privés de Moi, sauf l'adresse et la clé du fichier
const MEM_SIM = {};
const stock = {
  get(k) { if (SIMULATION && k in MEM_SIM) return MEM_SIM[k]; try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { if (SIMULATION && CLES_SIM.test(k)) { MEM_SIM[k] = String(v); return true; } try { localStorage.setItem(k, v); return true; } catch (e) { return false; /* indisponible ou plein (17/12/2026 : Moi le sait) */ } },
  del(k) { if (SIMULATION && CLES_SIM.test(k)) { MEM_SIM[k] = null; return; } try { localStorage.removeItem(k); } catch (e) { /* indisponible */ } }
};
const $ = s => document.querySelector(s);
const reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
let D = null, SOURCE = "";   // "" = rien de chargé, "api" ou "cache" (audit E3 : plus de mode démo)
const ETAT = Object.assign({ env: 0, per: "", i1: 0, i2: 1, moi: "Théo", fiche: null, bandeau: "fige", discret: "non", ouverture: "dernier" }, (() => { try { return JSON.parse(stock.get(CLES.etat) || "{}"); } catch (e) { return {}; } })());
if (!(ETAT.env >= 0 && ETAT.env <= 2)) ETAT.env = 0;   // v17.29 : CTO et crypto ne sont plus dans le Versus
ETAT.gp2d = "1";   // Théo, 25/11 : la course s'ouvre toujours sur la 🗺️ Carte 2D ; le choix 3D n'est gardé que pendant la visite de l'appli
function garder() { stock.set(CLES.etat, JSON.stringify(ETAT)); }

/* ---------- Format ---------- */
const MOINS = "−", NB = " ";
const nf = (a, b) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: a, maximumFractionDigits: b });
const F0 = nf(0, 0), F1 = nf(1, 1), F2 = nf(2, 2);
const ok = v => v !== null && v !== undefined && isFinite(v);
function sg(v) { return v > 0 ? "+" : v < 0 ? MOINS : ""; }
/** v20.26 (Théo, 24/11) · jamais un montant des autres : le serveur les remet à l'échelle et marque le pilote « prive » ; ses euros s'affichent « — » */
function estPrive(nom) { try { const p = D.personnes.find(x => x.nom === nom); return !!(p && p.prive); } catch (e) { return false; } }
function eurDe(nom, v, dec, signe) { return estPrive(nom) ? "—" : eur(v, dec, signe); }
function eur(v, dec = 0, signe = false) {
  if (!ok(v)) return "—";
  if (ETAT.discret === "oui") return (signe ? sg(v) : "") + "•••" + NB + "€";
  const r = Math.round(v * 10 ** dec);
  return (signe ? sg(r) : (r < 0 ? MOINS : "")) + nf(dec, dec).format(Math.abs(v)) + NB + "€";
}
function pct(v, dec = 1, signe = true) {
  if (!ok(v)) return "—";
  const r = Math.round(v * 100 * 10 ** dec);
  return (signe ? sg(r) : (r < 0 ? MOINS : "")) + nf(dec, dec).format(Math.abs(v * 100)) + NB + "%";
}
const RECUL = 6;
function volTxt(s) { return s.n < RECUL ? "peu de recul" : pct(s.vol, 1, false); }
function sharpeTxt(s) { return s.n < RECUL || !ok(s.sharpe) ? "—" : F2.format(s.sharpe); }
function pts(v) { if (!ok(v)) return "—"; const r = Math.round(v * 1000); return sg(r) + F1.format(Math.abs(v * 100)) + NB + "pt" + (Math.abs(v * 100) >= 2 ? "s" : ""); }
/** v21.39 (Théo, 01/12) · le chiffre d'un indice pour le mois k est PROVISOIRE tant que ce mois n'est pas fini (heure de Paris) : le cours de fin de mois
 *  n'existe qu'après la clôture du dernier jour de bourse (ex. 30/11 : −2,2 % le jour, −0,8 % le soir). Il se fige le 1er du mois suivant. */
// v24.65 (Théo, 30/12/2026) : le Sheet prend désormais le cours du jour même le soir du relevé (avant : celui de la veille jusqu'au lendemain) → plus « provisoire » dès 19 h ce soir-là
function moisProvisoire(k) { const d = new Date(), kc = d.getFullYear() * 100 + d.getMonth() + 1; if (k !== kc) return k > kc; const r = jourReleve(d.getFullYear(), d.getMonth() + 1); r.setHours(19, 0, 0, 0); return d < r; }
function sens(v) { return !ok(v) || Math.abs(v) < 1e-9 ? "flat" : v > 0 ? "up" : "down"; }
function esc(t) { return String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
/** trésor compact, 26/11 · où poser une fenêtre : dans l'élément en plein écran s'il y en a un (le navigateur ne montre rien d'autre), sinon dans la page */
function hoteFenetre() { const f = document.fullscreenElement || document.webkitFullscreenElement; return f && f !== document.documentElement && f.appendChild ? f : document.body; }
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/* v16.83 · en « Tout afficher » (admin), le Podium présente la saison simulée comme 2027 (circuits 2027, chiffres réels de 2026) : on affiche l'année + 1 */
function anAff(k) { const y = Math.floor(k / 100); try { return y === 2026 && typeof apercuSaison === "function" && apercuSaison() && typeof vueActive === "function" && vueActive() === "trophees" ? 2027 : y; } catch (e) { return y; } }
/** v16.87 · courbe lissée (cubique monotone : jamais de bosse au-delà des points) ; P = [[x, y], …] avec x croissants */
function lisse(P) {
  const n = P.length; if (!n) return ""; const f = v => (+v).toFixed(1);
  if (n < 3) return "M" + P.map(p => f(p[0]) + " " + f(p[1])).join("L");
  const dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0] || 1e-6; m[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = "M" + f(P[0][0]) + " " + f(P[0][1]);
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += "C" + f(P[i][0] + h) + " " + f(P[i][1] + t[i] * h) + " " + f(P[i + 1][0] - h) + " " + f(P[i + 1][1] - t[i + 1] * h) + " " + f(P[i + 1][0]) + " " + f(P[i + 1][1]); }
  return d;
}
function moisCourt(k) { return MOIS[k % 100 - 1] + " " + String(anAff(k)).slice(2); }
function moisLong(k) { return MOIS_L[k % 100 - 1] + " " + anAff(k); }
function jourReleve(y, m) { const d = new Date(y, m, 0, 12); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); return d; }
function finMois(k) {
  const r = D && D.personnes && D.personnes[0] && D.personnes[0].rows.find(x => x[0] === k);
  const d = r && r[1] ? new Date(r[1] + "T12:00:00") : jourReleve(Math.floor(k / 100), k % 100); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); }
function isoFr(iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "—"; }

/* ---------- Couleurs des personnes ---------- */
function couleur(nom) { const i = D.personnes.findIndex(p => p.nom === nom); return "var(--p" + (i < 0 ? 0 : i % 5) + ")"; }   // V16.20 : 5 couleurs (5e pilote)
function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function couleurReelle(c) { const m = /var\((--[\w-]+)\)/.exec(c); return m ? css(m[1]) : c; }

/* Périodes du Classement et de Mois (Théo, 15/12/2026) : « 1 M » retiré (un seul mois, c'est déjà le Podium), « 3 M » remis, et « 2027+ » = depuis janvier 2027, pour toujours
   (tout le monde au même point de départ). Décembre 2026 : 3 M · 6 M · YTD · 1 an · Tout ; en 2027 : 3 M · 6 M · 1 an · 2027+ · Tout (YTD = 2027+ cette année-là : caché) ;
   dès 2028 : 3 M · 6 M · YTD · 1 an · 2027+ · Tout. Par défaut (et chaque 1er janvier) : « 2027+ » dès 2027, « YTD » avant. Rien de 2027 ne s'affiche avant sa date. */
const PERIODES_TOUTES = [["3m", "3 derniers mois"], ["6m", "6 derniers mois"], ["ytd", "Depuis le 1er janvier (YTD, year to date)"], ["12m", "12 derniers mois"], ["d27", "Depuis janvier 2027 : tout le monde au même point de départ"], ["tout", "Depuis le début"]];
function anPeriodes() { try { return typeof aujNum === "function" ? Math.floor(aujNum() / 10000) : new Date().getFullYear(); } catch (e) { return new Date().getFullYear(); } }
function periodes() { const y = anPeriodes(); return PERIODES_TOUTES.filter(([k]) => k === "d27" ? y >= 2027 : k === "ytd" ? y !== 2027 : true); }
function periodeParDefaut() { return anPeriodes() >= 2027 ? "d27" : "ytd"; }
const PERIODES = periodes();   // (ancien nom, gardé pour ce qui le lit encore au démarrage)
delete ETAT.ptsOuvert; delete ETAT.calOuvert;   // v17.58 (Théo) : à chaque ouverture de l'appli, les rubriques dépliables reviennent repliées (l'ouverture ne vaut que pendant la visite)
if (!periodes().some(([k]) => k === ETAT.per)) ETAT.per = periodeParDefaut();
if (ETAT.perAn !== new Date().getFullYear()) { if (ETAT.perAn) ETAT.per = periodeParDefaut(); ETAT.perAn = new Date().getFullYear(); garder(); }   // v17.57 (Théo) : chaque 1er janvier, la période revient au défaut ; ensuite le choix reste mémorisé

const F0_2 = nf(0, 2);
function axeEur(t) { return ETAT.discret === "oui" ? "" : Math.abs(t) >= 1000 ? (t < 0 ? "−" : "") + F0_2.format(Math.abs(t) / 1000) + "k" : F0.format(t); }   // v16.83 : « 22,5k », plus « 23k »

/* ---------- Thème ---------- */
function appliquerTheme(c) {
  if (c === "light" || c === "dark") document.documentElement.setAttribute("data-theme", c); else document.documentElement.removeAttribute("data-theme");
  document.querySelectorAll("[data-theme-choix]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.themeChoix === (c || "auto"))));
  if (D) rendreVue(vueActive());
}

/** Couleur d'accent : violet par défaut, ou une autre teinte, ou la couleur de son écurie */
function appliquerAccent(a) {
  const r = document.documentElement;
  if (!a || a === "violet") r.removeAttribute("data-accent"); else r.setAttribute("data-accent", a);
  if (a === "ecurie") r.style.setProperty("--accent-perso", D && D.personnes ? couleur(ETAT.moi) : "var(--p0)"); else r.style.removeProperty("--accent-perso");
  document.querySelectorAll("[data-accent-choix]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.accentChoix === (a || "violet"))));
}

/* ---------- Données ---------- */
/** Envoi (POST) avec un délai maximal : plus jamais d'« Enregistrement… » sans fin */
async function envoyerApi(url, corps, ms) {
  const ab = window.AbortController ? new AbortController() : null, minu = ab ? setTimeout(() => ab.abort(), ms || 30000) : null;
  try { return await (await fetch(url, { method: "POST", body: JSON.stringify(corps), signal: ab ? ab.signal : undefined })).json(); }
  catch (e) {   // v20.84 (Théo) : dire la vraie cause (délai dépassé, réponse illisible du serveur, réseau) plutôt que « vérifie la connexion »
    const n = e && e.name;
    throw new Error(n === "AbortError" ? "⏱️ Délai dépassé : le serveur n'a pas répondu en " + Math.round((ms || 30000) / 1000) + " s. Réessaie dans un instant."
      : n === "SyntaxError" ? "🧩 Réponse illisible du serveur (souvent : traitement Google trop long ou mise à jour en cours). Réessaie dans un instant."
      : "📡 Réseau : le serveur est injoignable (connexion coupée ou bloquée). Réessaie dans un instant."); }
  finally { clearTimeout(minu); }
}
/** Lecture d'une API Apps Script sans mettre la clé dans l'adresse (POST). v16.83 : plus de repli en GET (la clé n'est jamais dans l'URL,
    tous les fichiers lisent en POST) et des erreurs en français, comme envoyerApi. */
async function lireApi(url, cle, action, extra, signal) {
  const corps = Object.assign({ cle: cle, action: action }, extra || {});
  try { return await (await fetch(url, { method: "POST", body: JSON.stringify(corps), signal: signal })).json(); }
  catch (e) {
    const n = e && e.name, er = new Error(n === "AbortError" ? "le fichier met trop de temps à répondre" : n === "SyntaxError" ? "réponse illisible du fichier, peut-être en cours de mise à jour" : "impossible de joindre le fichier : vérifie la connexion");
    er.name = n === "AbortError" || n === "SyntaxError" ? n : "Reseau"; throw er;
  }
}
// 14.3.2 : une seule adresse Versus ; une ancienne adresse gardée par le téléphone est oubliée (les anciennes sont supprimées)
try { const a = stock.get(CLES.api); if (a && a.trim() !== API_URL) stock.del(CLES.api); } catch (e) { /* stockage indisponible */ }
function apiUrl() { return (stock.get(CLES.api) || API_URL || "").trim(); }
/* 🔒 Audit (15/12/2026) · un aperçu admin (date simulée, vue joueur, saison simulée, vrai joueur) n'existe que si le SERVEUR a dit « admin ».
   Un joueur qui pose lui-même ces clés dans son navigateur : à la première réponse du serveur, elles sont effacées et l'appli se recharge,
   une seule fois (sans boucle). Sans réponse du serveur (hors connexion) : la date simulée n'est posée au démarrage que si la copie gardée dit « admin » (16/12). Test : outils-tests/tverrous-dates.js (partie 6). */
function apercuPose() { try { return !!window.DATE_SIM || CLES_APERCU_LOCAL.some(k => localStorage.getItem(k) && localStorage.getItem(k) !== "0") || CLES_APERCU_SESSION.some(k => sessionStorage.getItem(k)); } catch (e) { return !!window.DATE_SIM; } }
/** vrai si l'appli se recharge */
function controlerApercu(json) {
  if (!json || !json.session) return false;
  if (json.session.role === "admin") {   // 16/12 : date simulée mise en attente au démarrage (aucune copie « admin » sur ce téléphone) → on garde la réponse, puis un seul rechargement
    if (!window.APERCU_ATTENTE) return false;
    try { if (sessionStorage.getItem("versus.apercuRelance")) return false; sessionStorage.setItem("versus.apercuRelance", "1"); garderCopieDonnees(json); } catch (e) { return false; }
    location.reload(); return true;
  }
  if (!apercuPose()) return false;
  try { CLES_APERCU_LOCAL.forEach(k => localStorage.removeItem(k)); CLES_APERCU_SESSION.forEach(k => sessionStorage.removeItem(k)); if (localStorage.getItem("versus.dateSim")) return false; } catch (e) { return false; }
  if (!window.DATE_SIM) return false;
  location.reload(); return true;   // l'horloge simulée est déjà posée : seul un rechargement l'enlève (clés effacées : pas de boucle possible)
}
async function charger(frais) {
  if (CHARGE_VOL && !frais) return CHARGE_VOL;   // ⏱️ 14/12 : une lecture déjà en route (retour dans l'appli, réseau revenu, réessai discret) : on l'attend, pas de 2e question
  const v = chargerVraiment(frais); CHARGE_VOL = v; try { return await v; } finally { if (CHARGE_VOL === v) CHARGE_VOL = null; }
}
let CHARGE_VOL = null;
async function chargerVraiment(frais) {
  const url = apiUrl();
  if (!url) { toast("Ajoute l'adresse de l'API dans Réglages."); return; }
  const cle = stock.get(CLES.cle);
  if (!cle) { await verifierConfiguration(url); return; }
  const btn = $("#btn-maj"); btn.classList.add("spin"); EN_CHARGEMENT = true;
  clearTimeout(REESSAI.minu);
  try {
    if (navigator.onLine === false && !DEMARRAGE) throw new Error("Hors connexion");   // au démarrage, l'iPhone dit parfois « hors ligne » une fraction de seconde : on essaie quand même
    /* ⏱️ 14/12 (vitesse du serveur) : la copie du téléphone est déjà à l'écran → on laisse à Google jusqu'à 45 s (il répond souvent en 15-20 s ; couper à 20 s
       faisait tout reposer depuis le début) ; sans copie, 25 s puis un nouvel essai, comme avant. */
    const ab = window.AbortController ? new AbortController() : null, minu = ab ? setTimeout(() => ab.abort(), D && SOURCE === "cache" ? 45000 : 25000) : null;
    let json = null;
    if (!DEM_ESSAYE && demarrageAPoser()) { DEM_ESSAYE = true; json = await questionDemarrage(url, cle, frais, ab ? ab.signal : undefined); }   // v21.70 : ⚡ une seule question à l'ouverture
    if (!json) json = await lireApi(url, cle, "data", { frais: !!frais, moi: moiVrai() || undefined }, ab ? ab.signal : undefined);   // ancien serveur, classement en erreur, ou rafraîchissement : comme avant
    clearTimeout(minu);
    if (!json.ok) {
      if (json.erreur === "cle" || json.erreur === "bloque") { stock.del(CLES.cle); ouvrirCle(json.message); return; }
      if (json.erreur === "config") { stock.del(CLES.cle); ouvrirCle("", true); return; }
      const er = new Error(json.message || "Réponse inattendue du fichier"); er.serveur = true; throw er;
    }
    if (controlerApercu(json)) return;   // 🔒 audit 15/12 : date simulée posée par un non-admin → clés effacées, on recharge (une fois)
    ERREUR_SERVEUR = ""; DEMARRAGE = false; D = json; voilerMoisIncomplet(); SOURCE = "api"; EN_CHARGEMENT = false; garderCopieDonnees(json); REESSAI.n = 0; afficherTout();
    try { if (typeof chargerJxs === "function" && jxsVisible() && jxsSaison()) chargerJxs(); } catch (e) { /* plus tard */ }   // ⚡ v22.14 : le classement des jeux, gardé sur le téléphone pour la prochaine ouverture
    if (json.marchesVieux) setTimeout(() => { if (!document.hidden && !simulation()) charger(false); }, 1500);   // ⏱️ v24.69 (serveur V213) : l'ouverture n'attend plus la bourse ; les cours à jour arrivent juste derrière (le classement, lui, est déjà à jour)
    distribuerDemarrage();   // v21.70 : trésor, Avent, mini-jeu du mois, tickets : affichés tout de suite avec la réponse unique (plus d'attente de 2,5 à 3,2 s)
    setTimeout(() => { try { annoncerExclusifs(); } catch (e) { /* rien */ } }, 1200);
    setTimeout(() => { try { if (typeof annoncerLegendes === "function") annoncerLegendes(); } catch (e) { /* rien */ } }, 2600);   // ✨ 08/12 : une Légende décrochée (js/3-podium.js)
    setTimeout(() => { try { bullePortrait(); } catch (e) { /* rien */ } }, 2500);   // V16.26
    setTimeout(() => { try { if (typeof oaAnnoncer === "function") oaAnnoncer(); } catch (e) { /* rien */ } }, 3000);   // 🆕 15/12/2026 : « Ça s'ouvre aujourd'hui » (js/38-ouvre-auj.js)
    setTimeout(() => { try { if (typeof incAnnoncer === "function") incAnnoncer(); } catch (e) { /* rien */ } }, 4500);   // 🌀 16/12/2026 : le message du 22 (incursions, js/42-incursions.js), après les autres annonces
    setTimeout(() => { try { teaserEcurie(); } catch (e) { /* rien */ } }, 1800);
    setTimeout(() => { try { affichette3D(); } catch (e) { /* rien */ } }, 6000);   // v20.80 : l'affichette des décors 3D, une fois, après les autres annonces
    setTimeout(() => { try { if (typeof chargerTresors === "function" && typeof TRESORS !== "undefined" && !TRESORS && tresorsOuverts()) chargerTresors().then(() => { if (chercheursNoel().length && ["classement", "fiche"].includes(vueActive())) rendreVue(vueActive()); }).catch(() => {}); } catch (e) { /* rien */ } }, 3200);   // v20.62 : 🎁 plaques Chercheur de Noël (liste publique des chercheurs)   // v20.61 : « Ton écurie ouvre ses portes » (une fois, à partir du 1/12/2026)
    setTimeout(() => revendiquerExclusifs().then(() => { if (vueActive() === "trophees" || vueActive() === "classement") rendreVue(vueActive()); }).catch(() => {}), 0);
  } catch (e) {
    if (DEMARRAGE && !(e && e.serveur)) { DEMARRAGE = false; setTimeout(() => charger(frais), 1500); return; }   // un seul nouvel essai avant d'afficher « Hors connexion »
    EN_CHARGEMENT = false;
    ERREUR_SERVEUR = e && e.serveur ? String(e.message || e) : "";   // le fichier a répondu, mais avec une erreur : on la montre
    reessaiDiscret();   // ⏱️ 14/12 : Google a échoué (6 % des appels) : on réessaie tout seul, de plus en plus espacé, sans rien demander
    if (D && SOURCE === "cache") { afficherTout(); return; }   // la copie est déjà à l'écran : on la garde (juste la pastille « hors ligne · il y a … »)
    const c = stock.get(CLES.cache);
    if (c) { try { D = JSON.parse(c); voilerMoisIncomplet(); SOURCE = "cache"; afficherTout(); return; } catch (er) { /* cache illisible */ } }
    $("#v-classement").innerHTML = '<div class="vide">Impossible de joindre le fichier.<br><small>' + esc(e.message || e) + '</small><br><br><button class="btn" type="button" id="reessayer">Réessayer</button></div>';
    $("#reessayer").addEventListener("click", () => charger(true));
  } finally { btn.classList.remove("spin"); EN_CHARGEMENT = false; }
}
/* ---------- ⏱️ 14/12/2026 (Théo, « vitesse du serveur ») · LE DERNIER ÉTAT CONNU, GARDÉ SUR LE TÉLÉPHONE ----------
   La dernière réponse du serveur (le classement) est gardée sur le téléphone avec son heure (versus.cacheT) : à l'ouverture, elle s'affiche tout de suite
   (8-eredor-demarrage.js) et le serveur met à jour derrière. Si elle date de plus de 30 min, une petite pastille discrète « 🕓 il y a 2 h » le dit pendant
   la mise à jour ; si Google échoue, « 📴 Hors ligne · il y a 2 h », et l'appli réessaie toute seule (5 s, 15 s, 45 s, 2 min, puis toutes les 5 min, seulement
   appli à l'écran et réseau présent). Téléphone plein : on retire d'abord l'ancienne copie, puis on garde une copie allégée (sans les cours quotidiens
   des marchés, relus à la prochaine réponse) : jamais une erreur, jamais plus de quelques centaines de Ko. */
const CACHE_T = "versus.cacheT", REESSAI = { n: 0, minu: null }, REESSAI_S = [5, 15, 45, 120, 300];
function garderCopieDonnees(json) {
  if (SIMULATION) { stock.set(CLES.cache, JSON.stringify(json)); return; }
  let t = ""; try { t = JSON.stringify(json); } catch (e) { return; }
  const poser = x => { try { localStorage.setItem(CLES.cache, x); localStorage.setItem(CACHE_T, String(Date.now())); return true; } catch (e) { return false; } };
  if (poser(t)) return;
  try { localStorage.removeItem(CLES.cache); } catch (e) { /* indisponible */ }
  if (poser(t)) return;
  try { const leger = Object.assign({}, json); if (leger.marchesMoi) leger.marchesMoi = Object.assign({}, leger.marchesMoi, { quot: undefined }); leger.journal = []; poser(JSON.stringify(leger)); } catch (e) { /* tant pis : la prochaine réponse */ }
}
/** l'âge (ms) des données affichées depuis la copie du téléphone, ou 0 si inconnu */
function ageCopie() {
  let t = Number(stock.get(CACHE_T)) || 0;
  if (!t) try { t = D && D.genere ? new Date(D.genere).getTime() : 0; } catch (e) { t = 0; }
  return t > 0 && Date.now() >= t ? Date.now() - t : 0;
}
/** « il y a 5 min », « il y a 3 h », « il y a 2 j » */
function ilYa(ms) { const m = Math.floor(ms / 60000); return m < 1 ? "à l'instant" : m < 60 ? "il y a " + m + " min" : m < 48 * 60 ? "il y a " + Math.floor(m / 60) + " h" : "il y a " + Math.floor(m / 1440) + " j"; }
/** Google a échoué : un nouvel essai, tout seul, de plus en plus espacé (jamais en simulation, jamais appli cachée ou réseau absent : ils relancent eux-mêmes) */
function reessaiDiscret() {
  if (simulation()) return;
  clearTimeout(REESSAI.minu);
  const s = REESSAI_S[Math.min(REESSAI.n, REESSAI_S.length - 1)]; REESSAI.n++;
  REESSAI.minu = setTimeout(() => { if (document.hidden || navigator.onLine === false || SOURCE === "api") return; charger(false); }, s * 1000);
}
/* ---------- ⚡ v21.70 (Théo, 02/12) · L'OUVERTURE EN UNE SEULE « GRANDE QUESTION » (serveur V126, action demarrage) ----------
   À l'ouverture, l'appli posait une question par morceau (classement, trésors, tickets, Avent, mini-jeu du mois, ver…), chacune 1 à 3 s, certaines
   après des minuteries : le trésor et l'Avent n'arrivaient qu'au bout d'une dizaine de secondes. Désormais UNE question, en lecture seule et sans
   verrou au serveur, rapporte toutes les réponses ; chaque fonction de chargement (chargerTresors, chargerAvent, chargerMJ, chargerTickets, le ver)
   prend SA partie comme si sa réponse était arrivée seule (depuisDemarrage), une seule fois, dans la minute.
   Repli : ancien serveur (« Action inconnue »), réseau coupé, partie en erreur ou absente → l'appel séparé d'avant, rien ne change.
   Simulation (date simulée, vue joueur) : jamais (tout reste comme avant). Rafraîchissements et envois : inchangés (appels séparés). */
const DEM_NOMS = ["data", "tresors", "tickets", "avent", "mj", "ver", "semaine", "voteNoel", "memoire"], DEM_VIE = 60000, DEM_NON = "versus.demNon";   // (10/12/2026, répétition) + « voteNoel » (serveur V183 ; un serveur d'avant l'ignore : appel séparé comme avant)
/** la grande question est-elle à poser ? (pas en simulation ; pas à un ancien serveur qui l'a refusée il y a moins de 6 h) */
function demarrageAPoser() { if (simulation()) return false; const n = Number(stock.get(DEM_NON)) || 0; return !(n > 0 && Date.now() - n < 6 * 3600e3 && Date.now() >= n); }
let DEM_ESSAYE = false, DEM_ATTENTE = null, DEM_PARTS = null, DEM_T = 0;
const DEM_PRIS = {};
/** la grande question : renvoie la partie « data » (le classement) si elle est bonne, la réponse d'erreur de clé telle quelle, ou null (→ appel séparé) */
async function questionDemarrage(url, cle, frais, signal) {
  let fin = () => {}; DEM_ATTENTE = new Promise(r => { fin = r; });
  try {
    const j = await lireApi(url, cle, "demarrage", { frais: !!frais, souple: 1, moi: moiVrai() || undefined, parts: DEM_NOMS }, signal);
    if (j && j.ok === true && j.demarrage === true && j.parts && typeof j.parts === "object") {
      DEM_PARTS = j.parts; DEM_T = Date.now();
      try { if (typeof memDepuisDemarrage === "function") memDepuisDemarrage(j.parts.memoire); } catch (e) { /* 🧠 v23.8 : mémoire partagée (js/memoire.js), jamais bloquante */ }
      fin(true);
      const d = j.parts.data; return d && d.ok === true && Array.isArray(d.personnes) ? d : null;
    }
    fin(false);
    if (j && j.ok === false && j.erreur === "format") stock.set(DEM_NON, String(Date.now()));   // ancien serveur : on ne lui repose pas la question pendant 6 h
    return j && j.ok === false && ["cle", "bloque", "config"].includes(j.erreur) ? j : null;   // clé refusée : traité comme avant ; « Action inconnue » (ancien serveur) ou autre : appels séparés
  } catch (e) { fin(false); throw e; }   // réseau : le chargement habituel réessaie (sans la grande question)
}
/** chaque chargement passe par ici : la partie reçue avec la grande question (bonne, fraîche, pas encore prise), sinon son appel séparé (envoi) */
async function depuisDemarrage(nom, envoi) {
  if (DEM_ATTENTE && !simulation()) {
    try { await DEM_ATTENTE; } catch (e) { /* jamais bloquant */ }
    const r = DEM_PARTS && DEM_PARTS[nom === "verF" ? "ver" : nom];   // le ver : la même partie (avec fantômes) sert au Baron (« ver ») et aux fantômes (« verF »)
    if (r && r.ok === true && !DEM_PRIS[nom] && Date.now() - DEM_T < DEM_VIE) { DEM_PRIS[nom] = true; return r; }
  }
  return envoi();
}
/** un envoi qui change l'une de ces parties (départ de trésor, case, record, geste, course, tablette) : celles pas encore prises ne sont plus à jour (on relira) */
const DEM_ECRIT = /^(tresor(Depart|Arret|Aide|Trouve)|avent|aventCase|mj|ver|deballer)$/;
function oublierDemarrage(corps) { try { if (corps && /^(score|partie|coup|geste|repondre|arrivee)$/.test(String(corps.op)) && typeof JX_HISTO !== "undefined") JX_HISTO.t = 0; } catch (e) { /* 📜 v24.69 : j'ai joué → les courbes des Stats se relisent dès la prochaine visite (sinon au plus toutes les 10 min) */ }
  if (DEM_PARTS && corps && DEM_ECRIT.test(String(corps.action)) && !["etat", "fantome", "apercu"].includes(corps.op)) DEM_PARTS = null; }
/** dès que le classement est là : chaque morceau visible prend sa partie tout de suite (avant : minuteries de 2,5 s et 3,2 s, puis une question chacun) */
function distribuerDemarrage() {
  if (!DEM_PARTS) return;
  try { if (typeof chargerTresors === "function" && typeof TRESORS !== "undefined" && !TRESORS && tresorsOuverts()) chargerTresors().then(() => { if (typeof chercheursNoel === "function" && chercheursNoel().length && ["classement", "fiche"].includes(vueActive())) rendreVue(vueActive()); }).catch(() => {}); } catch (e) { /* plus tard */ }
  try { if (typeof chargerAvent === "function" && typeof aventEnLigne === "function" && aventEnLigne() && !AVENT_SRV_T) chargerAvent(true); } catch (e) { /* plus tard */ }
  try { if (typeof chargerMJ === "function" && typeof mjOuvert === "function" && mjOuvert()) chargerMJ(); } catch (e) { /* plus tard */ }
  try { if (typeof chargerTickets === "function") chargerTickets(); } catch (e) { /* plus tard */ }
  try { if (typeof semDemarrage === "function") semDemarrage(); } catch (e) { /* plus tard */ }   // v21.73 : 🎲 le petit jeu de la semaine (serveur V129)
}
let EN_CHARGEMENT = false;
let ERREUR_SERVEUR = "";
let DEMARRAGE = true;   // premier chargement de l'appli
let CREATION = false;
async function verifierConfiguration(url) {
  try {
    const j = await (await fetch(url + (url.includes("?") ? "&" : "?") + "action=etat", { cache: "no-store" })).json();
    ouvrirCle("", j.ok && !j.configure);
  } catch (e) { ouvrirCle("Impossible de joindre l'API : vérifie l'adresse dans Réglages et que le déploiement est en accès « Tout le monde »."); }
}
function ouvrirCle(msg, creation) {
  CREATION = !!creation;
  $("#ecran-cle").hidden = false;
  $("#texte-cle").textContent = CREATION ? "Première ouverture : choisis la clé d'accès de l'application (12 caractères minimum). Elle sera demandée sur chaque nouvel appareil et reste enregistrée sur celui-ci."
    : "Entre la clé d'accès pour ouvrir le classement. Elle reste enregistrée sur cet appareil.";
  $("#champ-cle2").hidden = !CREATION;
  $("#valider-cle").textContent = CREATION ? "Créer la clé" : "Ouvrir";
  $("#champ-cle").setAttribute("autocomplete", CREATION ? "new-password" : "current-password");
  $("#err-cle").textContent = msg || "";
  setTimeout(() => $("#champ-cle").focus(), 50);
}
$("#form-cle").addEventListener("submit", async e => {
  e.preventDefault();
  const v = $("#champ-cle").value.trim();
  if (!v) { $("#err-cle").textContent = "Saisis la clé d'accès."; return; }
  if (CREATION) {
    if (v.length < 12) { $("#err-cle").textContent = "La clé doit faire au moins 12 caractères."; return; }
    if (v !== $("#champ-cle2").value.trim()) { $("#err-cle").textContent = "Les deux saisies ne correspondent pas."; return; }
    $("#valider-cle").disabled = true;
    let rep;
    try { rep = await envoyerApi(apiUrl(), { action: "initialiser", nouvelleCle: v }); }
    catch (er) { rep = { ok: false, message: "Impossible de joindre l'API : vérifie ta connexion." }; }
    $("#valider-cle").disabled = false;
    if (!rep.ok && rep.erreur === "deja") { ouvrirCle(rep.message, false); return; }
    if (!rep.ok) { $("#err-cle").textContent = rep.message || "Création impossible."; return; }
  }
  stock.set(CLES.cle, v); $("#champ-cle").value = ""; $("#champ-cle2").value = ""; $("#ecran-cle").hidden = true; charger(true);
});

let SESSION = { role: "admin" };
function estAdmin() { return SESSION.role === "admin"; }
/** Gestion (codes des joueurs, clé admin, relevés automatiques, réglages communs) : toujours accessible avec la clé admin,
    même mode admin désactivé — le mode admin ne sert qu'aux aperçus des nouveautés (et à la saisie de secours) */
function gestionAdmin() { return vraiAdmin() && !vueJoueur() && !window.DATE_SIM; }
/** Le vrai rôle (même quand l'admin regarde l'appli comme un joueur) */
function vraiAdmin() { return typeof D === "undefined" || !D || !D.session || D.session.role === "admin"; }
/** Mode admin : la clé d'administration reste, mais par défaut l'appli se comporte comme pour un joueur (réglage « Mode admin ») */
function adminActif() { try { return vraiAdmin() && sessionStorage.getItem("versus.adminOn") === "1"; } catch (e) { return false; } }
/** v20.40 (audit, double sécurité) : un aperçu admin (Circuits 2027, Voir décembre, trésor, fête, saison simulée) ne s'ouvre que si
    le SERVEUR a dit « admin » pour cette session ET que le mode admin est allumé. Sans données (pas encore chargées), c'est non. */
function apercuAutorise() { try { return typeof D !== "undefined" && !!D && !!D.session && D.session.role === "admin" && sessionStorage.getItem("versus.adminOn") === "1"; } catch (e) { return false; } }
/** Le joueur que l'admin incarne quand le mode admin est coupé */
function joueurAdmin() { const l = (typeof D !== "undefined" && D && D.personnes) || []; return (l.find(p => /^th[ée]o$/i.test(p.nom)) || l[0] || {}).nom; }   // la clé admin est Théo, point
/** Qui je suis vraiment : mon joueur, jamais celui que je regarde (l'admin reste son propre joueur, Théo) */
/** 👑 le VRAI premier millionnaire (15/12/2026, relecture) : un premier million marqué « repetition » (essai de l'admin) n'existe pas pour l'appli :
 *  ni 👑, ni objet Légende, ni ère, ni jour d'or, ni liste. Toujours lire D.premierMillion par cette fonction. La répétition de l'admin (Réglages) passe son propre objet. */
function premierMillionVrai() { const pm = typeof D !== "undefined" && D && D.premierMillion; return pm && pm.nom && !pm.repetition ? pm : null; }
function moiVrai() { return estAdmin() ? (joueurAdmin() || "Théo") : SESSION && SESSION.nom; }
function vueJoueur() { return adminActif() && !!stock.get("versus.vueJoueur"); }
/** v21.65 · le bloc 🛠️ Admin des Réglages n'existe (dans la page) que si le SERVEUR a dit « admin » pour cette session (mode allumé ou non) */
function roleAdminServeur() { return typeof D !== "undefined" && !!D && !!D.session && D.session.role === "admin"; }
/** v21.65 · chaque aperçu admin : sa date de sortie (le jour où les joueurs le découvrent) et sa fin. Sans « fin », il disparaît un mois après sa sortie
    (on ne garde pas d'archives longues). mj1…mj12 : le mini-jeu de chaque mois de 2027 (octobre : le ticket d'or). */
const APERCUS = Object.assign({
  avent: { sortie: "2026-12-01", fin: "2026-12-25", lib: "24/12" }, votenoel: { sortie: "2026-12-25", fin: "2027-01-08", lib: "25/12" },   // 🗳️ le vote de Noël (js/25-vote-noel.js)
  circuits: { sortie: "2027-01-01" }, rideau: { sortie: "2027-01-01", lib: "janv." }, fete: { sortie: "2027-01-01", lib: "janv." },
  coupe: { sortie: "2027-01-01" }, acc: { sortie: "2027-01-01" }, coffre: { sortie: "2027-12-05", fin: "2028-01-02", lib: "5/12" },   // 🏆 le coffre de la Coupe (js/28-coffre.js)
  failles: { sortie: "2027-12-01", fin: "2027-12-25", lib: "1/12" },   // 🌀 la guerre des Failles, Avent 2027 (js/29-failles.js, chargé à la demande)
  sem1: { sortie: "2027-01-08", lib: "8/1" },   // 🎲 les petits jeux de 2027 (js/17-semaine.js, js/23-pj.js)
  cartes2028: { sortie: "2028-01-01", lib: "janv. 28" }   // 🗺️ les cartes 2D de 2028 (js/cartes-2028.js, chargé par l'aperçu seulement)
}, Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["mj" + (i + 1), { sortie: "2027-" + String(i + 1).padStart(2, "0") + "-01" }])));
function finApercu(a) { if (a.fin) return new Date(a.fin + "T00:00:00").getTime(); const d = new Date(a.sortie + "T00:00:00"); return new Date(d.getFullYear(), d.getMonth() + 1, d.getDate()).getTime(); }
/** l'aperçu est-il encore proposé aujourd'hui (heure vraie) ? */
function apercuVisible(id) { const a = APERCUS[id]; return !!a && maintenantReel() < finApercu(a); }
/** « → 1/1 » : la date de sortie, courte */
function sortieApercu(id) { const a = APERCUS[id]; if (!a) return ""; if (a.lib) return a.lib; const d = new Date(a.sortie + "T00:00:00"); return d.getDate() + "/" + (d.getMonth() + 1); }
/** Simulation : date simulée ou vue joueur. Rien ne part vers l'API, rien de « vu » n'est gardé. */
function simulation() { return !!window.DATE_SIM || vueJoueur() || (vraiJoueurActif() && verrousDemandes()); }
const MSG_SIMULATION = "👁️ Simulation : rien n'est envoyé. Repasse en admin, aujourd'hui, pour agir pour de vrai.";
function afficherTout() {
  try { if (!(Number.isInteger(ETAT.i1) && ETAT.i1 >= 0 && ETAT.i1 < D.marche.indices.length)) ETAT.i1 = 0; } catch (e) { ETAT.i1 = 0; }   // lot47 : indice mémorisé disparu → le premier
  try { document.documentElement.classList.toggle("j5", !!(D && D.personnes && D.personnes.length >= 5)); } catch (e) { }   // V16.20 : 5e bande du logo
  if (stock.get("versus.accent") === "ecurie") appliquerAccent("ecurie");
  // indice mémorisé hors liste (changement du nombre d'indices) : retour au S&P 500
  const nbIdx = (D.marche.indices || []).length;
  if (!(ETAT.i1 >= 0 && ETAT.i1 < nbIdx)) ETAT.i1 = iRef();
  if (!(ETAT.i2 >= 0 && ETAT.i2 < nbIdx)) ETAT.i2 = Math.min(1, nbIdx - 1);
  if (ETAT.i2c === undefined || ETAT.i2c === null) ETAT.i2c = ok(ETAT.i2) ? ETAT.i2 : -1;
  if (ETAT.i2c >= nbIdx) ETAT.i2c = -1;
  masquerAdmin();   // 🎮 vrai joueur : le rôle admin du serveur est oublié avant tout le reste
  SESSION = D.session || { role: "perso" };   // V16.25 : sans session renvoyée par le serveur, jamais de droits admin par défaut
  if (vueJoueur()) SESSION = { role: "perso", nom: joueurAdmin(), simule: true };   // vue joueur = toi, sans tes droits d'admin (jamais un autre joueur)
  else if (vraiAdmin() && !adminActif()) SESSION = { role: "perso", nom: joueurAdmin(), adminCoupe: true };
  if (D.personnes.find(p => p.nom === moiVrai())) { if (ETAT.moi !== moiVrai()) { ETAT.moi = moiVrai(); ETAT.fiche = moiVrai(); garder(); } } else if (!estAdmin() && D.personnes.find(p => p.nom === SESSION.nom)) { if (ETAT.moi !== SESSION.nom) { ETAT.moi = SESSION.nom; ETAT.fiche = SESSION.nom; garder(); } }
  if (!D.personnes.find(p => p.nom === ETAT.moi)) ETAT.moi = D.personnes[0].nom;
  if (!ETAT.fiche || !D.personnes.find(p => p.nom === ETAT.fiche)) ETAT.fiche = ETAT.moi;
  const b = $("#bandeau");
  b.hidden = SOURCE === "api" || (SOURCE === "cache" && !ERREUR_SERVEUR);   // v17.11 (Théo) : plus de grand bandeau « hors connexion » : une pastille 📴 discrète sur « Relevé Versus »   // copie affichée au démarrage pendant la mise à jour : pas d'alerte
  b.textContent = ERREUR_SERVEUR ? "⚠️ Le fichier a répondu par une erreur : « " + ERREUR_SERVEUR + " ». Chiffres affichés : " + (D.majTexte || "dernière copie") + "."
    : "📴 Hors connexion · " + (D.majTexte || "dernières données reçues") + ". Tout se consulte ; les saisies se font quand le réseau revient.";
  // V15.2 : pastille courte (le long texte était coupé) ; le détail reste dans l'info-bulle. « Relevé Versus · nov. 2026 » : un seul sens pour « relevé »
  { const st = $("#sous-titre"), k = typeof finGlobale === "function" ? finGlobale(D, 0) : null;
    const court = k ? ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][k % 100 - 1] + " " + Math.floor(k / 100) : "";
    st.textContent = (SOURCE === "cache" && !EN_CHARGEMENT ? "📴 Hors ligne\n" : court ? "Relevé Versus\n" : "") + (court || (SOURCE === "cache" && !EN_CHARGEMENT ? "" : "Pas encore de\nrelevé Versus")); st.classList.toggle("hors", SOURCE === "cache" && !EN_CHARGEMENT); st.hidden = !(SOURCE === "cache" && !EN_CHARGEMENT);
    /* v17.12 (Théo) : plus de pastille « Relevé Versus · mois » ; seulement « 📴 Hors ligne » en cas de souci */ st.setAttribute("aria-label", court ? "Relevé Versus · " + court : "Pas encore de relevé Versus"); st.title = D.majTexte || ""; st.classList.add("pastille-releve");
    /* ⏱️ 14/12 : données de la copie du téléphone, vieilles de plus de 30 min : « 🕓 il y a 2 h » pendant la mise à jour, « 📴 Hors ligne · il y a 2 h » si Google n'a pas répondu */
    { const age = SOURCE === "cache" ? ageCopie() : 0; st.classList.toggle("vieux", age >= 30 * 60000);
      if (age >= 30 * 60000) { st.textContent = (EN_CHARGEMENT ? "🕓 Mis à jour\n" : "📴 Hors ligne\n") + ilYa(age); st.hidden = false; st.setAttribute("aria-label", (EN_CHARGEMENT ? "Données du téléphone, mises à jour " : "Hors ligne, données mises à jour ") + ilYa(age) + (EN_CHARGEMENT ? " ; mise à jour en cours" : "")); } } }
  rendreTicker();
  rendreVue(vueActive());
  if (typeof prechargerCartesGP === "function") (window.requestIdleCallback || (f => setTimeout(f, 700)))(prechargerCartesGP, { timeout: 2500 });   // v20.53 : la carte du Podium prête avant qu'on y aille (seulement les circuits visibles)
  majRappels();
  if (typeof rappelReleveJoueur === "function") rappelReleveJoueur();   // v20.29 : relevé manquant rappelé par Théo
  if (SOURCE === "api" && typeof f1Demarrer === "function") f1Demarrer();   // 📬 2027 : la file du 1er attend ses données, puis une fenêtre à la fois (js/26-file-du-1er.js)
  if (SOURCE === "api") setTimeout(() => { if (typeof ereApres === "function") ereApres(verifierRevelation, "revel"); else verifierRevelation(); }, 900);   // v16.93 : la scène du premier million passe avant
  $("#etat-source").textContent = SOURCE === "cache" ? "Source : copie locale, l'API n'a pas répondu." : "Source : le fichier « Versus Portefeuille ».";
  $("#choix-moi").innerHTML = D.personnes.map(p => '<button class="chip" type="button" data-moi="' + esc(p.nom) + '" aria-pressed="' + (p.nom === ETAT.moi) + '"><i style="background:' + couleur(p.nom) + '"></i>' + esc(p.nom) + "</button>").join("");
  document.querySelectorAll("[data-moi]").forEach(x => x.addEventListener("click", () => { ETAT.moi = x.dataset.moi; ETAT.fiche = x.dataset.moi; garder(); afficherTout(); }));
  $("#bloc-moi").hidden = true;   // plus de « Je suis » : chacun est lui-même
  majVueJoueur();
  majVersion();
  if (typeof majBlocAdmin === "function") majBlocAdmin();
  if (typeof majCodesConnexion === "function") majCodesConnexion();   // 09/12 : 👥 codes des joueurs dans 🔐 Connexion, admin seul (js/reglages.js)   // v21.65 : le bloc 🛠️ Admin (js/admin.js), monté seulement pour le rôle admin donné par le serveur
  majChipsAffichage();
  $("#ligne-session").textContent = estAdmin() ? (SOURCE === "api" ? "Connecté avec la clé d'administration : tu vois et modifies tout, et tu gères les réglages communs." : "")
    : "Connecté : " + SESSION.nom + " · tu vois tout, tu modifies ton relevé." + (SESSION.adminCoupe ? " Mode admin désactivé (aperçus des nouveautés masqués) ; la gestion (codes, relevés automatiques, réglages communs) reste plus bas." : "");
  ereDor();
}

/* ---------- Codes personnels (administrateur) ---------- */
let CODES = [], aRevoquer = null;
async function posterAdmin(corps, ms) {   // v20.84 : délai optionnel (ms), 30 s par défaut
  // 28/12/2026 (Théo) : à une date simulée, l'aperçu admin des grands jeux reste jouable (une lecture : le serveur invente, rien n'est gardé)
  if (simulation() && !(corps && corps.action === "mj" && corps.op === "apercu" && apercuAutorise())) return { ok: false, erreur: "simulation", message: MSG_SIMULATION };
  const mes = (t0, r) => { try { if (window.Mouchard && Mouchard.mesure) Mouchard.mesure(corps && corps.action, corps && corps.op, Date.now() - t0, r); } catch (x) { /* jamais gênant */ } };   // ⏱️ vitesse du serveur (js/mouchard.js)
  if (navigator.onLine === false) { mes(Date.now(), { ok: false, erreur: "horsligne" }); return { ok: false, erreur: "reseau", message: "📴 Hors connexion : réessaie quand le réseau revient." }; }
  oublierDemarrage(corps);   // v21.70
  /* ⏱️ 14/12/2026 · RÉESSAI SILENCIEUX : Google échoue parfois (page d'erreur, serveur occupé, réseau qui saute). Jusqu'à 2 nouveaux essais (après 1,5 s puis 4 s),
     sans rien montrer, seulement quand c'est sans risque : une LECTURE ; « occupé » (le serveur n'a rien fait) ; ou une écriture portant son identifiant
     d'envoi (rid) à un serveur qui sait le reconnaître (D.rejeu, serveur du 14/12/2026 : le même rid n'est fait qu'une fois, la réponse d'alors est renvoyée).
     Jamais après un délai dépassé (déjà 30 s d'attente), jamais pour les actions de gestion (codes, clé, rangement, mails) ni un départ de partie. */
  const env = Object.assign({ cle: stock.get(CLES.cle) }, corps), action = String(corps && corps.action || "");
  /* jamais pour un départ de partie (op « debut ») : son heure d'arrivée compte au serveur (jeton), et chaque jeu a déjà sa propre relance avec « retard » ;
     ni pour les balises et pauses de la course d'orientation (heure du serveur) */
  const jamais = REESSAI_JAMAIS.test(action) || (corps && corps.op === "debut") || (/^(avent|orientation)$/.test(action) && /^(balise|pause|reprise)$/.test(corps.op));
  await attendreDepart(corps);   // ⏱️ v24.31
  if (!env.rid && !jamais && rejeuServeur() && !lectureApi(corps)) env.rid = nouveauRid();
  const debut = Date.now(); let r;
  for (let essai = 0; ; essai++) {
    const t0 = Date.now();
    try { r = await envoyerApi(apiUrl(), env, ms); mes(t0, r); }
    catch (e) { mes(t0, e); r = { ok: false, message: e.message, _g: /^⏱️/.test(e.message) ? "delai" : /^🧩/.test(e.message) ? "illisible" : "reseau" }; }
    const g = r && r.ok === false ? (r.erreur === "occupe" ? "occupe" : r._g) : "";
    const permis = g === "occupe" || ((g === "illisible" || (g === "reseau" && navigator.onLine !== false)) && (lectureApi(corps) || !!env.rid));
    if (!permis || essai >= 2 || jamais || Date.now() - debut > 40000) break;
    await new Promise(x => setTimeout(x, essai ? 4000 : 1500));
  }
  if (corps && corps.op === "debut" && r && r.ok) noterDepart(r, Date.now() - debut);
  if (r && r._g) { const x = Object.assign({}, r); delete x._g; return x; }
  return r;
}
/* ⏱️ v24.31 (23/12/2026, Nicolas : 26 manches de « Où est le cadeau ? » refusées, « trop rapide pour le temps écoulé ») · le serveur note le départ d'une partie quand
   la demande lui ARRIVE. Si elle a traîné (réseau faible, Google lent), la partie lui paraît plus courte que la vraie et il refusait un vrai score.
   On retient combien de temps la demande a pris, et la partie attend d'autant (moins 4 s, la marge du serveur) avant de partir. D'habitude : 0 s d'attente. */
const DEPARTS_LENTS = {};   // identifiant du départ → attente due (ms)
function noterDepart(r, duree) { const id = r.jeton || r.id || r.depart, ms = duree - 4000; if (typeof id === "string" && id && ms > 0) DEPARTS_LENTS[id] = Math.min(ms, 45000); }
async function attendreDepart(c) {
  if (!c || !/^(partie|score|degats|coup)$/.test(c.op)) return; const id = c.jeton || c.depart, ms = typeof id === "string" ? DEPARTS_LENTS[id] : 0; if (!ms) return;
  delete DEPARTS_LENTS[id]; await new Promise(f => setTimeout(f, ms));
}
/** ⏱️ 14/12 · actions jamais réessayées toutes seules (gestion : un code régénéré deux fois, une clé changée deux fois…) */
const REESSAI_JAMAIS = /^(initialiser|changerCle|genererCode|revoquerCode|rangement|mailsAdmin|testerLiaison|parametres|liaison|importer)$/;
/** le serveur reconnaît-il un envoi réessayé (serveur du 14/12/2026 : « rejeu » dans la réponse data) ? */
function rejeuServeur() { try { return !!(D && D.rejeu === 1); } catch (e) { return false; } }
/** un identifiant d'envoi tiré au hasard (16 caractères) */
function nouveauRid() { const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; let s = ""; try { const o = crypto.getRandomValues(new Uint8Array(16)); o.forEach(b => { s += a[b % a.length]; }); } catch (e) { for (let i = 0; i < 16; i++) s += a[Math.floor(Math.random() * a.length)]; } return s; }
/** ⏱️ 14/12 · une LECTURE pure au serveur (aucune écriture possible) : comme l'aiguillage de versus/API.js (lectures avant le verrou) */
function lectureApi(c) {
  const a = String(c && c.action || ""), op = String(c && c.op || "");
  if (/^(data|ping|demarrage|codes|jeux|tresors|coffre|tickets|santeMoi|monReleve|aventParticipation|mouchard)$/.test(a)) return true;
  if (/^(voteNoel|voteAvent|voteMi|awards)$/.test(a)) return op !== "voter";
  if (a === "mj") return op !== "geste";
  if (/^(semaine|montagnes|croiseur|coupdefeu|chocolaterie|fuite|traversee|grappin|croquet|anneau|hibou)$/.test(a)) return op !== "partie" && op !== "debut";
  if (a === "ver") return op !== "coup" && op !== "debut" && op !== "pause" && op !== "reprise";   // ⏸ 15/12/2026 : la pause et la reprise sont des écritures (heure du serveur), comme l'orientation
  if (a === "avent") return /^(etat|fantome|historique)$/.test(op);
  if (a === "enquete") return op !== "debut" && op !== "repondre" && op !== "remettre";
  if (a === "photo") return op === "image" || op === "cartes" || op === "etat" || op === "";
  return false;
}
/** ⏱️ le chargement principal (demarrage, data, ping) mesuré comme posterAdmin : lireApi enveloppée, seulement vers le serveur Versus (pas le fichier Moi) */
lireApi = (function (lire) {
  return async function (url, cle, action, extra, signal) {
    const t0 = Date.now(), mes = r => { try { if (url === apiUrl() && window.Mouchard && Mouchard.mesure) Mouchard.mesure(action, extra && extra.op, Date.now() - t0, r); } catch (x) { /* jamais gênant */ } };
    try { const r = await lire(url, cle, action, extra, signal); mes(r); return r; } catch (e) { mes(e); throw e; }
  };
})(lireApi);
async function chargerCodes() {
  if (!gestionAdmin() || SOURCE !== "api" || !$("#liste-codes")) return;   // v21.65 : la liste n'existe que dans le bloc 🛠️ Admin (rôle admin du serveur)
  $("#liste-codes").innerHTML = '<p class="info">Chargement des codes…</p>';
  const rep = await posterAdmin({ action: "codes" });
  if (!rep.ok) { $("#liste-codes").innerHTML = '<p class="info">' + esc(rep.message || "Lecture impossible.") + "</p>"; return; }
  CODES = rep.codes || []; if ($("#liste-codes")) rendreCodes();
}
function adresseApp() { return location.origin + location.pathname.replace(/index\.html$/, ""); }
function messageCode(c) { return "Voici l'app Versus pour suivre le classement : " + adresseApp() + "\nTon code d'accès : " + c.code + "\nPour l'installer : menu du navigateur › Ajouter à l'écran d'accueil."; }
async function copier(texte, btn) {
  const lib = btn.textContent;
  try { await navigator.clipboard.writeText(texte); btn.textContent = "Copié"; }
  catch (e) { btn.textContent = "Sélectionne le code pour le copier"; }
  setTimeout(() => { btn.textContent = lib; }, 1800);
}
/* 09/12/2026 (Théo) · codes masqués par défaut : « MWFA-•••• », 👁️ Afficher / Masquer par code ; tout se remasque à chaque ouverture des Réglages
   (CODES_VUS vidé dans ouvrirReglages). Le code complet reste dans CODES (donnée interne) : « Copier le message » le copie sans l'afficher. */
let CODES_VUS = new Set();
function codeMasque(code) { const s = String(code || ""); return s.slice(0, 4) + (s.length > 4 ? "-••••" : ""); }
function rendreCodes() {
  const autres = CODES.filter(c => c.personne !== ETAT.moi);
  $("#liste-codes").innerHTML = autres.map((c, i) => { const vu = CODES_VUS.has(c.personne); return '<div class="code-l"><span class="n"><i style="background:' + couleur(c.personne) + '"></i>' + esc(c.personne) + "</span>" +
    '<span class="c' + (c.code ? "" : " aucun") + (c.code && !vu ? " masque" : "") + '">' + (c.code ? esc(vu ? c.code : codeMasque(c.code)) : "pas de code") +
    (c.code ? '<button class="lien code-oeil" type="button" data-cv="' + i + '" aria-pressed="' + vu + '" aria-label="' + (vu ? "Masquer" : "Afficher") + " le code de " + esc(c.personne) + '">👁️ ' + (vu ? "Masquer" : "Afficher") + "</button>" : "") + "</span>" +
    '<div class="a">' + (c.code ? '<button class="lien" type="button" data-cc="' + i + '">Copier le message à envoyer</button>' : "") +
    '<button class="lien" type="button" data-cg="' + i + '">' + (c.code ? "Nouveau code" : "Créer un code") + "</button>" +
    (c.code ? '<button class="lien danger" type="button" data-cr="' + i + '">' + (aRevoquer === c.personne ? "Confirmer la révocation" : "Révoquer") + "</button>" : "") + "</div></div>"; }).join("");
  document.querySelectorAll("[data-cv]").forEach(b => b.addEventListener("click", () => { const n = autres[+b.dataset.cv].personne; if (CODES_VUS.has(n)) CODES_VUS.delete(n); else CODES_VUS.add(n); rendreCodes(); }));
  document.querySelectorAll("[data-cc]").forEach(b => b.addEventListener("click", () => copier(messageCode(autres[+b.dataset.cc]), b)));
  document.querySelectorAll("[data-cg]").forEach(b => b.addEventListener("click", async () => {
    b.disabled = true; b.textContent = "Création…";
    const rep = await posterAdmin({ action: "genererCode", personne: autres[+b.dataset.cg].personne });
    if (rep.ok) { CODES.find(x => x.personne === rep.personne).code = rep.code; CODES_VUS.delete(rep.personne); toast("Nouveau code créé pour " + rep.personne + " : touche 👁️ pour le voir"); } else toast(rep.message || "Création impossible.");
    aRevoquer = null; rendreCodes();
  }));
  document.querySelectorAll("[data-cr]").forEach(b => b.addEventListener("click", async () => {
    const c = autres[+b.dataset.cr];
    if (aRevoquer !== c.personne) { aRevoquer = c.personne; rendreCodes(); return; }
    const rep = await posterAdmin({ action: "revoquerCode", personne: c.personne });
    if (rep.ok) c.code = null;
    aRevoquer = null; toast(rep.message || "Révocation impossible."); rendreCodes();
  }));
}

function rendreTicker() {
  const t = document.querySelector(".ticker");
  t.hidden = ETAT.bandeau === "masque";
  t.classList.toggle("fige", ETAT.bandeau !== "defile");
  const r = (D.marche.resume || []).map(i => '<div class="tk"><span class="n">' + esc(i.nom) + '</span><span class="l">mois</span><span class="' + sens(i.mois) + '">' + pct(i.mois) + '</span><span class="l">depuis janv.</span><span class="' + sens(i.ytd) + '">' + pct(i.ytd) + "</span></div>").join("");
  $("#ticker").innerHTML = r + (reduit || ETAT.bandeau !== "defile" ? "" : r);
}

/* ---------- Filtres partagés ---------- */
/* Sélecteurs communs : enveloppe, période, indice de référence et second indice côte à côte */
function i2Actif() { return ok(ETAT.i2c) && ETAT.i2c >= 0 && ETAT.i2c !== ETAT.i1 && ETAT.i2c < D.marche.indices.length ? ETAT.i2c : -1; }
/* lot47 (Théo, 20/11) · filtres compacts : enveloppe et période en petites pastilles (un toucher), indices en petites listes (trop de choix) ;
   ils prennent le moins de place possible pour laisser la place au classement, aux graphiques et aux images. Mêmes réglages qu'avant (ETAT.env/per/i1/i2c). */
const PER_COURT = { "3m": "3 M", "6m": "6 M", ytd: "YTD", "12m": "1 an", d27: "2027+", tout: "Tout" };
const ENV_COURT = ["Tout", "PEA", "AV"];
function filtres(avecIndices, avecPeriode = true, avecSecond = true) {
  const opt = (v, l, cur) => '<option value="' + v + '"' + (String(v) === String(cur) ? " selected" : "") + ">" + esc(l) + "</option>";
  const pastille = (att, v, l, titre, cur) => '<button type="button" ' + att + '="' + v + '" aria-pressed="' + (String(v) === String(cur)) + '" title="' + esc(titre) + '">' + esc(l) + "</button>";
  const env = '<div class="f-seg f-env" role="group" aria-label="Enveloppe">' + ENVELOPPES.slice(0, 3).map((e, i) => pastille("data-f-env", i, ENV_COURT[i], i ? e : "Portefeuille (PEA + assurance-vie)", ETAT.env)).join("") + "</div>";   /* v17.29 : le Versus ne compte que PEA + assurance-vie */
  const idx = avecIndices ? '<label class="f-mini"><span class="sr">Indice</span><select id="f-i1" aria-label="Indice">' + D.marche.indices.map((n, i) => opt(i, n, ETAT.i1)).join("") + "</select></label>" : "";
  const idx2 = avecIndices && avecSecond ? '<label class="f-mini f-i2"><span class="sr">2e indice</span><select id="f-i2c" aria-label="2e indice">' + opt(-1, "+ 2e indice", i2Actif()) + D.marche.indices.map((n, i) => i === ETAT.i1 ? "" : opt(i, "+ " + n, i2Actif())).join("") + "</select></label>" : "";
  const per = avecPeriode ? '<div class="f-seg f-per" role="group" aria-label="Période">' + periodes().map(([k, l]) => pastille("data-f-per", k, PER_COURT[k] || l, l, ETAT.per)).join("") + "</div>" : "";
  return '<div class="filtres-c"><div class="f-l1">' + env + (idx || idx2 ? '<div class="f-idx">' + idx + idx2 + "</div>" : "") + "</div>" + per + "</div>";
}
function brancherFiltres(vue) {
  [["#f-i1", "i1", Number], ["#f-i2c", "i2c", Number]].forEach(([s, k, f]) => {
    const el = document.querySelector("#v-" + vue + " " + s);
    if (el) el.addEventListener("change", () => { ETAT[k] = f(el.value); if (k === "i1" && ETAT.i2 === ETAT.i1) ETAT.i2 = ETAT.i1 === 1 ? 0 : 1; garder(); rendreVue(vue); });
  });
  document.querySelectorAll("#v-" + vue + " [data-f-env], #v-" + vue + " [data-f-per]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.fEnv !== undefined) ETAT.env = Number(b.dataset.fEnv); else ETAT.per = b.dataset.fPer;
    garder(); rendreVue(vue);
  }));
}
/* v21.44 · le mois du jeu (décembre 2026 et après) dont la course n'a pas encore été regardée sur cet appareil : Classement et Mois s'arrêtent au mois d'avant */
function moisSousRideau() {
  try { const fin = finGlobale(D, 0); if (!fin || typeof CHAUFFE_K === "undefined" || fin < CHAUFFE_K || typeof saisonVisible !== "function" || !saisonVisible()) return 0;
    return +(stock.get("versus.gpVu." + Math.floor(fin / 100)) || 0) >= fin ? 0 : fin; } catch (e) { return 0; } }
function finVisible(fin) { const k = moisSousRideau(); return k && fin >= k ? cleMoins(k, 1) : fin; }
function noteRideau() { const k = moisSousRideau(); return k ? '<p class="note-rideau">🏁 <b>' + esc(moisLong(k)) + "</b> se découvre en course ; ici, arrêt fin " + esc(moisLong(cleMoins(k, 1)).replace(/ \d{4}$/, "")) + ".</p>" : ""; }
function cadre() {
  const fin = finVisible(finGlobale(D, ETAT.env));
  const deb = debutPeriode(D, perEff(fin), fin);
  return { fin, deb };
}
/* v24.02 (check-up 17/12/2026) : « 2027+ » tant qu'aucun mois de 2027 n'est visible (janvier avant la course de janvier) = « Tout », pour ne jamais montrer un classement vide */
function perEff(fin) { return ETAT.per === "d27" && fin && fin <= 202612 ? "tout" : ETAT.per; }
function noteD27(fin) { return ETAT.per === "d27" && fin && fin <= 202612 ? '<p class="note-rideau">🏁 Le classement <b>2027+</b> démarre après la course de janvier ; en attendant, tout depuis le début.</p>' : ""; }
function textePeriode(deb, fin, n) {
  const c = k => finMois(k).replace(/\/(\d{2})(\d{2})$/, "/$2");   // v18.9 (Théo) : une seule ligne, dates courtes (31/10/25)
  return (deb ? c(deb) : "1er relevé") + " → " + c(fin) + " · " + n + " mois";
}

/* ---------- Animations (coupées si « réduire les animations ») ---------- */
const ANIM = !reduit;
const adoucir = t => 1 - Math.pow(1 - t, 3);
const TRACES_ANIMES = new Set();
function devoiler(rect, de, a) {
  if (!rect) return;
  const t0 = performance.now(), duree = 950;
  const pas = t => { const x = Math.min(1, Math.max(0, t - t0) / duree); rect.setAttribute("width", de + (a - de) * adoucir(x)); if (x < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}
/* Chiffres qui défilent : éléments marqués data-cv (valeur) et data-cf (« pct » ou « eur ») */
const DERNIERS_CV = new Map();
function compterChiffres(racine) {
  if (!ANIM || !racine) return;
  racine.querySelectorAll("[data-cv]").forEach(el => {
    const fin = Number(el.dataset.cv), f = el.dataset.cf === "eur" ? (v => eur(v)) : (v => pct(v));
    if (!isFinite(fin) || (el.dataset.cf === "eur" && ETAT.discret === "oui")) return;
    /* v20.15 (Théo) : un chiffre qui n'a pas changé (ex. la valeur du portefeuille quand on change de période) ne défile pas de nouveau */
    const vue = (el.closest(".view") || {}).id || "", cle = vue + "|" + [...racine.querySelectorAll("[data-cv]")].indexOf(el) + "|" + el.dataset.cf;
    if (DERNIERS_CV.get(cle) === fin) { el.textContent = f(fin); return; } DERNIERS_CV.set(cle, fin);
    const t0 = performance.now(), duree = 750;
    const pas = t => { const x = Math.min(1, Math.max(0, t - t0) / duree); el.textContent = f(fin * adoucir(x)); if (x < 1) requestAnimationFrame(pas); else el.textContent = f(fin); };
    requestAnimationFrame(pas);
  });
}
/* Tour de classement : les lignes glissent vers leur nouvelle position */
function positionsTour(v) { const p = {}; v.querySelectorAll(".pos[data-key]").forEach(el => p[el.dataset.key] = el.offsetTop); return p; }
function glisserTour(v, avant) {
  if (!ANIM || !avant || !Object.keys(avant).length) return;
  v.querySelectorAll(".pos[data-key]").forEach(el => {
    const ancien = avant[el.dataset.key]; if (ancien === undefined) return;
    const dy = ancien - el.offsetTop; if (Math.abs(dy) < 2) return;
    el.style.transition = "none"; el.style.transform = "translateY(" + dy + "px)"; el.style.zIndex = dy > 0 ? 2 : 1;
    el.getBoundingClientRect();
    el.style.transition = "transform .55s cubic-bezier(.2,.8,.2,1)"; el.style.transform = "";
    el.addEventListener("transitionend", () => { el.style.zIndex = ""; el.style.transition = ""; }, { once: true });
  });
}

/* ---------- Graphique générique ---------- */
/* 01/12/2026 (Moi › Contre le marché) · zone colorée entre deux courbes A et B : couleur « up » quand A est au-dessus de B, « down » en dessous,
   coupée exactement là où elles se croisent ; bords lissés comme les courbes. Optionnelle (conf.zone) : sans elle, rien ne change. */
function zoneEntre(A, B, X, Y, cUp, cDn) {
  if (!A || !B || !A.v || !B.v) return "";
  const runs = []; let cur = null, prev = -1;
  for (let i = 0; i < A.v.length; i++) {
    const a = A.v[i], b = B.v[i]; if (!ok(a) || !ok(b)) { cur = null; prev = -1; continue; }
    const s = a >= b ? 1 : -1;
    if (cur && cur.s !== s && prev >= 0) {
      const pa = A.v[prev], pb = B.v[prev], f = (pa - pb) / ((pa - pb) - (a - b)), x = X(prev) + f * (X(i) - X(prev)), y = Y(pa + f * (a - pa));
      cur.A.push([x, y]); cur.B.push([x, y]); cur = { s, A: [[x, y]], B: [[x, y]] }; runs.push(cur);
    }
    if (!cur) { cur = { s, A: [], B: [] }; runs.push(cur); }
    cur.A.push([X(i), Y(a)]); cur.B.push([X(i), Y(b)]); prev = i;
  }
  return runs.filter(r => r.A.length > 1).map(r => '<path class="g-zone ' + (r.s > 0 ? "up" : "down") + '" d="' + lisse(r.A) + lisse(r.B.slice().reverse()).replace(/^M/, "L") + 'Z" fill="' + (r.s > 0 ? cUp : cDn) + '" fill-opacity=".22" stroke="none"/>').join("");
}
function tracer(box, conf) {
  const svg = box.querySelector("svg"), tip = box.querySelector(".tip");
  if (!conf._zoom) { box._conf = conf; const vz = box.querySelector(".g-dz"); if (vz) vz.remove(); }   // v21.34 : un nouveau dessin complet efface le zoom
  const xs = conf.x, n = xs.length;
  if (n < 2) { svg.innerHTML = ""; svg.setAttribute("height", 0); return; }
  const W = Math.max(280, box.clientWidth - 20), H = conf.h || (W < 420 ? 220 : W >= 560 && document.documentElement.classList.contains("ordi") ? 300 : 250);   // version ordinateur : courbes plus hautes
  /* 01/12/2026 : la marge droite tient la plus longue étiquette de fin de courbe (« +140,2 % » : jamais coupée) */
  const txtFin = (s, v) => conf.finTxt ? conf.finTxt(s, v) : conf.fmt(v);   // ★ (15/12/2026) : conf.finTxt = le texte au bout de la courbe (ex. « Théo 29 » sur la Course)
  const finLong = conf.finEtiq ? Math.max(0, ...conf.series.map(s => { let v = null; for (let i = s.v.length - 1; i >= 0; i--) if (ok(s.v[i])) { v = s.v[i]; break; } return v === null ? 0 : String(txtFin(s, v)).length; })) : 0;
  const m = { l: 46, r: conf.finEtiq ? Math.max(56, Math.ceil((conf.finTxt ? 16 : 12) + finLong * 6.8)) : 12, t: 10, b: 24 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("height", H);
  const vals = conf.series.flatMap(s => s.v).filter(ok);
  if (conf.ligneH !== undefined) vals.push(conf.ligneH);
  if (conf.ligneZero) vals.push(0);   // lot 27 : « Gain cumulé » se lit depuis la ligne zéro
  let mn = Math.min(...vals), mx = Math.max(...vals);
  const pad = (mx - mn) * .08 || Math.abs(mx) * .05 || 1;
  mn -= pad; mx += pad;
  if (conf.zeroMin && mn < 0 && Math.min(...vals) >= 0) mn = 0;
  if (conf.depuisZero && Math.min(...vals) >= 0) mn = 0;   // lot 27 : « Valeur et apports » part de zéro (l'écart n'est pas grossi à l'œil)
  const brut = (mx - mn) / 4, p10 = Math.pow(10, Math.floor(Math.log10(brut)));
  const pas = [1, 2, 2.5, 5, 10].map(x => x * p10).find(x => x >= brut);
  const ticks = []; for (let v = Math.ceil(mn / pas) * pas; v <= mx; v += pas) ticks.push(+v.toFixed(8));
  const X = i => m.l + i / (n - 1) * iw, Y = v => m.t + ih - (v - mn) / (mx - mn) * ih;
  const C = n2 => couleurReelle(n2);
  let o = "";
  ticks.forEach(t => {
    o += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(t).toFixed(1) + '" y2="' + Y(t).toFixed(1) + '" stroke="' + C((conf.base || conf.ligneZero) && Math.abs(t) < 1e-9 ? "var(--ink-3)" : "var(--rule)") + '" stroke-width="1"/>';
    o += '<text x="' + (m.l - 6) + '" y="' + (Y(t) + 3.5).toFixed(1) + '" text-anchor="end">' + esc(conf.fmtAxe(t)) + "</text>";
  });
  let dx = -99;
  // étiquettes de l'axe : par défaut des clés de mois (AAAAMM) ; conf.etiqX(k, kPrécédent) pour d'autres pas (jours du module Moi)
  const etiq = conf.etiqX || (k => (n <= 14 || (n <= 36 ? k % 100 % 3 === 1 : k % 100 === 1)) ? (k % 100 === 1 ? String(Math.floor(k / 100)) : MOIS[k % 100 - 1]) : "");
  xs.forEach((k, i) => {
    const lab = etiq(k, i ? xs[i - 1] : null);
    if (!lab) return;
    const x = X(i); if (x - dx < 40) return; dx = x;
    o += '<text x="' + x.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(lab) + "</text>";
  });
  if (conf.ligneH !== undefined) o += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(conf.ligneH).toFixed(1) + '" y2="' + Y(conf.ligneH).toFixed(1) + '" stroke="' + C("var(--gold)") + '" stroke-width="1.5" stroke-dasharray="6 4"/>';
  const cid = "clip-" + (box.id || "g");
  o += '<defs><clipPath id="' + cid + '"><rect class="revele" x="0" y="0" width="' + (ANIM ? m.l : W) + '" height="' + H + '"/></clipPath></defs><g clip-path="url(#' + cid + ')">';
  if (conf.zone) o += zoneEntre(conf.series[conf.zone.a], conf.series[conf.zone.b], X, Y, C(conf.zone.up), C(conf.zone.down));   // 01/12/2026 (Moi : TRI contre TWR)
  const fins = [];
  conf.series.forEach(s => {
    let d = "", ouvert = false, dernier = null; const segs = [];
    s.v.forEach((v, i) => {
      if (!ok(v)) { ouvert = false; return; }
      const x = X(i).toFixed(1), y = Y(v).toFixed(1);
      d += (ouvert ? (s.marche ? "H" + x + "V" + y : "L" + x + " " + y) : "M" + x + " " + y);
      if (!ouvert) segs.push([]); segs[segs.length - 1].push([X(i), Y(v)]);
      ouvert = true; dernier = i;
    });
    if (!s.marche && segs.length) d = segs.map(lisse).join("");   // v16.87 : courbes lissées
    if (s.aire && d) {
      const premier = s.v.findIndex(ok);
      o += '<path d="' + d + "L" + X(dernier).toFixed(1) + " " + (m.t + ih) + "L" + X(premier).toFixed(1) + " " + (m.t + ih) + 'Z" fill="' + C(s.c) + '" fill-opacity=".14" stroke="none"/>';
    }
    const ds = s.nom !== undefined && conf.finTxt ? ' data-s="' + esc(s.nom) + '"' : "";   // ★ (15/12/2026) : chaque courbe nommée (la Course fait ressortir celle d'un pilote sans tout redessiner : fortCourbe)
    if (s.fx && s.fx !== "simple" && d) o += '<path class="fx fx-' + s.fx + '" d="' + d + '" fill="none" stroke="' + C(s.c) + '" stroke-linejoin="round" stroke-linecap="round"' + ds + "/>";
    o += '<path d="' + d + '" fill="none" stroke="' + C(s.c) + '" stroke-width="' + (s.w || 2) + '" stroke-linejoin="round" stroke-linecap="round"' + ds + (s.dash ? ' stroke-dasharray="' + (s.dash === true ? "5 4" : s.dash) + '"' : "") + "/>";
    if (dernier !== null) {
      o += '<circle cx="' + X(dernier).toFixed(1) + '" cy="' + Y(s.v[dernier]).toFixed(1) + '" r="3.5" fill="' + C(s.c) + '" stroke="' + C("var(--panel)") + '" stroke-width="2"' + ds + "/>";
      if (s.lead) o += '<circle class="g-lead' + (ANIM ? " anim" : "") + '" cx="' + X(dernier).toFixed(1) + '" cy="' + Y(s.v[dernier]).toFixed(1) + '" r="7" fill="none" stroke="' + C("var(--gold)") + '" stroke-width="2"' + ds + "/>";   // v17.67 : le leader a un anneau doré qui pulse au bout de sa courbe
      if (conf.finEtiq) fins.push({ y: Y(s.v[dernier]), t: txtFin(s, s.v[dernier]), c: s.c, ds });
    }
  });
  fins.sort((a, b) => a.y - b.y);
  for (let i = 1; i < fins.length; i++) if (fins[i].y - fins[i - 1].y < 13) fins[i].y = fins[i - 1].y + 13;
  fins.forEach(f => { o += '<text x="' + (W - m.r + (conf.finTxt ? 10 : 6)) + '" y="' + (f.y + 4).toFixed(1) + '" fill="' + C(f.c) + '" style="fill:' + C(f.c) + ';font-weight:600"' + (f.ds || "") + ">" + esc(f.t) + "</text>"; });
  o += "</g>";
  o += '<line class="cross" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ih) + '" stroke="' + C("var(--ink-3)") + '" visibility="hidden"/><g class="dots"></g>';
  o += '<rect class="hit" x="' + m.l + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent"/>';
  svg.innerHTML = o;
  /* 02/12 (Théo) : la courbe ne se « redévoile » plus quand l'écran se redessine (données du téléphone puis données fraîches) : l'animation
     ne joue qu'une fois par graphique et par période (même boîte, même date de départ, même nombre de courbes) */
  const cleAnim = (box.id || "") + "|" + xs[0] + "|" + conf.series.length;
  if (ANIM && !TRACES_ANIMES.has(cleAnim)) { TRACES_ANIMES.add(cleAnim); devoiler(svg.querySelector(".revele"), m.l, W); }
  else { const rv = svg.querySelector(".revele"); if (rv) rv.setAttribute("width", W); }
  const cross = svg.querySelector(".cross"), dots = svg.querySelector(".dots"), hit = svg.querySelector(".hit");
  let dernI = -1;
  const montrer = ev => {
    const r = svg.getBoundingClientRect();
    const i = Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - r.left) * W / r.width - m.l) / iw * (n - 1))));
    if (i === dernI && !tip.hidden) return; dernI = i;   // v24.29 : même point, rien à redessiner
    const x = X(i);
    cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("visibility", "visible");
    dots.innerHTML = conf.series.filter(s => ok(s.v[i])).map(s => '<circle cx="' + x.toFixed(1) + '" cy="' + Y(s.v[i]).toFixed(1) + '" r="4" fill="' + C(s.c) + '" stroke="' + C("var(--panel)") + '" stroke-width="2"/>').join("");
    const lignes = conf.series.filter(s => ok(s.v[i])).sort((a, b) => b.v[i] - a.v[i] || (conf.rangX ? conf.rangX(xs[i], a.nom) - conf.rangX(xs[i], b.nom) : 0));   // v20.23 : ex æquo dans l'ordre officiel (option)
    tip.hidden = false;
    const note = conf.noteX ? conf.noteX(xs[i]) : "";   // v20.23 · une phrase facultative sous le titre (courbe du championnat : qui passe en tête)
    tip.innerHTML = "<b>" + esc(conf.titreX(xs[i])) + "</b>" + (note ? '<div class="tip-note">' + esc(note) + "</div>" : "") + lignes.map(s => '<div class="row" style="--c:' + C(s.c) + '"><span>' + esc(s.nom) + "</span><span>" + conf.fmt(s.v[i]) + "</span></div>").join("");
    const bx = box.getBoundingClientRect(), px = x / W * r.width + (r.left - bx.left), tw = tip.offsetWidth;
    let left = px + 14; if (left + tw > bx.width - 6) left = px - tw - 14;
    tip.style.left = Math.max(6, left) + "px"; tip.style.top = "38px";
  };
  /* v24.29 (Théo, 23/12/2026 : « le défilement saccade ») : au doigt, la bulle attend 0,09 s ; si c'était pour faire défiler la page, le navigateur annule le toucher et rien n'est dessiné.
     Une seule mise à jour par image. À la souris : tout de suite, comme avant. */
  let evT = null, attT = 0, rafT = 0; const oubli = () => { clearTimeout(attT); attT = 0; evT = null; if (rafT) { cancelAnimationFrame(rafT); rafT = 0; } };
  hit.addEventListener("pointerdown", ev => { if (ev.pointerType !== "touch") { montrer(ev); return; } oubli(); evT = { clientX: ev.clientX }; attT = setTimeout(() => { attT = 0; if (evT) montrer(evT); }, 90); });
  hit.addEventListener("pointermove", ev => { evT = { clientX: ev.clientX }; if (attT || rafT) return; rafT = requestAnimationFrame(() => { rafT = 0; if (evT) montrer(evT); }); });
  hit.addEventListener("pointercancel", oubli);
  hit.addEventListener("pointerleave", () => { oubli(); dernI = -1; cross.setAttribute("visibility", "hidden"); dots.innerHTML = ""; tip.hidden = true; });
  /* v21.34 (Théo, 01/12) · version ordinateur : molette = zoom sur la période, glisser = se déplacer, double-clic ou « ↺ Tout » = toute la période */
  const full = box._conf, z0 = conf._zoom || [0, full.x.length - 1], N = full.x.length;
  const zoomer = (a, b) => { const w = Math.max(5, b - a); if (a < 0) { b = w; a = 0; } if (b > N - 1) { a = N - 1 - w; b = N - 1; } a = Math.max(0, Math.round(a)); b = Math.min(N - 1, Math.round(b));
    if (a <= 0 && b >= N - 1) { tracer(box, full); return; }
    tracer(box, Object.assign({}, full, { x: full.x.slice(a, b + 1), series: full.series.map(s => Object.assign({}, s, { v: s.v.slice(a, b + 1) })), _zoom: [a, b] }));
    if (!box.querySelector(".g-dz")) { const bt = document.createElement("button"); bt.type = "button"; bt.className = "g-dz"; bt.textContent = "↺ Tout"; bt.addEventListener("click", () => tracer(box, box._conf)); box.appendChild(bt); } };
  const ordi = () => document.documentElement.classList.contains("ordi"), idx = ev => { const r = svg.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, ((ev.clientX - r.left) * W / r.width - m.l) / iw * (n - 1))); };
  hit.addEventListener("wheel", ev => { if (!ordi() || N < 8) return; ev.preventDefault(); const c = z0[0] + idx(ev), k = Math.max(.6, Math.min(1.6, Math.exp(ev.deltaY * .002))); zoomer(c - (c - z0[0]) * k, c + (z0[1] - c) * k); }, { passive: false });
  hit.addEventListener("pointerdown", ev => { if (ev.pointerType === "mouse" && conf._zoom) box._tir = { x: ev.clientX, z: conf._zoom.slice(), k: W / iw * (n - 1) / svg.getBoundingClientRect().width, d: 0 }; });
  if (!box._glisse) { box._glisse = true;   // une seule fois par boîte : le glisser survit au redessin de la courbe
    box.addEventListener("pointermove", ev => { const t = box._tir; if (!t || ev.pointerType !== "mouse") return; const di = Math.round((ev.clientX - t.x) * t.k); if (di !== t.d) { t.d = di; box._zoomer(t.z[0] - di, t.z[1] - di); } });
  }
  if (!window.__gTirUp) { window.__gTirUp = true; addEventListener("pointerup", () => document.querySelectorAll(".chart-box").forEach(b => { b._tir = null; })); }   // un seul écouteur pour toutes les courbes (les boîtes sont recréées à chaque rendu)
  box._zoomer = zoomer;
  hit.addEventListener("dblclick", () => { if (conf._zoom) tracer(box, box._conf); });
  if (ordi() && N >= 8) svg.classList.add("zoomable");
}
function boiteGraphe(id, legende) {
  return '<div class="chart-box" id="' + id + '"><div class="legend">' + legende.map(l => '<span><i class="' + (l.dash ? (l.dash === true ? "dash" : "dash dot") : "") + '" style="border-color:' + l.c + '"></i>' + esc(l.nom) + "</span>").join("") +
    '</div><svg class="chart" role="img" aria-label="Graphique"></svg><div class="tip" hidden></div></div>';
}

/* ---------- Vue Classement ---------- */
/* Bande du nom (titres, badges) : défile au pouce quand elle déborde, les chiffres restent fixes à droite */
function bandesDefilantes(root) {
  root.querySelectorAll(".pos .who > div, .ch-l .nm small").forEach(d => {
    const maj = () => { const deb = d.scrollWidth > d.clientWidth + 2; d.classList.toggle("deborde", deb); d.classList.toggle("fin", deb && d.scrollLeft + d.clientWidth >= d.scrollWidth - 2); };
    maj(); d.addEventListener("scroll", maj, { passive: true });
  });
}
/* Toucher un badge ou une plaque : ce qu'il veut dire (sans ouvrir la ligne) */
function expliquerBadges(root) {
  root.querySelectorAll("[data-bdg]").forEach(b => { b.style.cursor = "help"; b.addEventListener("click", ev => { ev.stopPropagation(); toast(b.dataset.bdg);
    const t = b.dataset.pe && typeof plaqueEmail === "function" && document.querySelector("#toast .tst-t"); if (t) t.insertAdjacentHTML("afterbegin", '<span class="tst-pe">' + plaqueEmail(b.dataset.pe) + "</span>"); }); });   // v21.90 : la pastille d'une plaque montre la plaque entière
}
/* V15.11 : les animations du Classement ne se jouent qu'une fois par ouverture (pas à chaque nouveau rendu : copie locale puis données fraîches) ;
   elles se rejouent quand on revient sur l'onglet ou quand on touche « Actualiser » */
let ANIM_CL = true;
/* v21.44 (Théo) · la course avant le résultat : tant que la course d'un mois du jeu (décembre 2026 et après) n'a pas été regardée sur cet appareil,
   le verdict de ce mois est remplacé par un rideau « 🏁 Regarde la course » (js/4-grandprix.js : rideauGP, leverRideau ; aperçu admin APERCU_RIDEAU) */
function rideauVerdict(v) {
  try {
    if (typeof APERCU_RIDEAU !== "undefined" && APERCU_RIDEAU && !APERCU_RIDEAU.leve) return { k: APERCU_RIDEAU.k, pret: true, apercu: true };
    if (!v || !v.complet || VK || typeof CHAUFFE_K === "undefined" || v.k < CHAUFFE_K || typeof saisonVisible !== "function" || !saisonVisible()) return null;
    const y = Math.floor(v.k / 100); if (+(stock.get("versus.gpVu." + y) || 0) >= v.k) return null;
    const pret = typeof championnat === "function" && championnat(y).mois.some(m => m.k === v.k);
    return { k: v.k, y, pret };
  } catch (e) { return null; }
}
function htmlRideauVerdict(r) {
  return '<div class="rideau-v" role="status">' + (r.apercu ? '<span class="gp-rd-ap">Aperçu admin · <button type="button" class="lien" data-rideau-quitter>✕ Quitter</button></span>' : "") +
    '<span class="gp-rd-i" aria-hidden="true">🏁</span><b>Le résultat ' + esc(deMois(moisLong(r.k))) + " se découvre en course</b>" +
    (r.pret ? "<small>Tous les relevés sont là : le vainqueur passe la ligne sous tes yeux.</small>" + '<button type="button" class="btn acc" data-rideau-voir="' + (r.y || Math.floor(r.k / 100)) + '">▶ Regarder la course</button>'
      : "<small>Tous les relevés sont là ! La course part dès que la manche est close (48 h pour les dernières corrections). Personne ne verra le résultat avant.</small>") + "</div>";
}
function rendreClassement() {
  const animer = ANIM_CL; ANIM_CL = false;
  const { fin, deb } = cadre();
  const v = $("#v-classement");
  const avantTour = positionsTour(v);
  if (!fin) { v.innerHTML = filtres(true) + '<div class="vide">Aucun relevé pour cette enveloppe.</div>'; brancherFiltres("classement"); return; }
  const env = ETAT.env, i1 = ETAT.i1;
  const st = D.personnes.map(p => stats(D, p, env, deb, fin, i1, null)).filter(s => s.n > 0);
  const idx = statsIndice(D, i1, deb, fin);
  const finPf = finGlobale(D, 0);
  const manque = new Set(D.personnes.filter(p => { const s = serie(p, 0).filter(x => x.val); return s.length && s[s.length - 1].k < finPf; }).map(p => p.nom));
  if (D.attenteMois) D.attenteMois.manquent.forEach(n => manque.add(n));   // v20.30 : mois voilé, on dit seulement qui on attend
  const tri = st.slice().sort((a, b) => b.twr - a.twr);
  const leader = tri[0];
  const lignes = tri.slice();
  if (idx && leader) lignes.push(Object.assign({ fantome: true }, idx));
  lignes.sort((a, b) => b.twr - a.twr);
  let rang = 0;
  const nMois = Math.max(...st.map(s => s.n), idx ? idx.n : 0);

  // En bref : dernier mois
  const der = fin;
  const duMois = D.personnes.map(p => { const r = rJeu(p, env, der); return r !== null ? { nom: p.nom, r } : null; }).filter(Boolean).sort((a, b) => b.r - a.r);
  const iDer = (D.marche.mois.find(l => l[0] === der) || [])[i1 + 1];
  const battent = st.filter(s => s.i1 && s.twr > s.i1.twr).map(s => s.nom);
  const anomalies = anomaliesDonnees(env);
  const pal = victoires(env);
  const dernierVerdict = verdictMois(env);
  if (VK && !moisVerdict(env).includes(VK)) VK = null;
  const verdict = VK ? verdictMois(env, VK) : dernierVerdict;
  const rideauV = rideauVerdict(verdict);   // v21.44 : le verdict d'une manche pas encore regardée reste caché (la course d'abord)
  const enSerie = Object.entries(pal).filter(([, x]) => x.serie >= 2).sort((a, b) => b[1].serie - a[1].serie)[0];
  let bref = "";
  if (duMois.length && !(verdict && (verdict.complet || verdict.voile))) bref += "<b>" + esc(moisLong(der)) + "</b> : meilleur mois pour <b>" + esc(duMois[0].nom) + "</b> (" + pct(duMois[0].r) + ")" + (duMois.length > 1 ? ", plus dur pour <b>" + esc(duMois[duMois.length - 1].nom) + "</b> (" + pct(duMois[duMois.length - 1].r) + ")" : "") + (ok(iDer) ? ", " + esc(D.marche.indices[i1]) + " " + pct(iDer) : "") + ". ";
  if (enSerie) bref += "<b>" + esc(enSerie[0]) + "</b> enchaîne " + enSerie[1].serie + " victoires mensuelles d'affilée. ";
  if (leader) {   // (10/12/2026, répétition) « Kévin, Clément et Nicolas battent le S&P 500 » ; le meneur n'est jamais nommé deux fois
    const idx = "le " + esc(D.marche.indices[i1]), liste = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "";
    const autres = battent.filter(n => n !== leader.nom).map(esc), lui = battent.indexOf(leader.nom) >= 0;
    bref += "Sur la période, <b>" + esc(leader.nom) + "</b> mène avec " + pct(leader.twr) + (lui ? " et bat " + idx + " à mois égaux" + (autres.length ? ", comme " + liste(autres) : "") + "."
      : autres.length ? " ; " + liste(autres) + (autres.length > 1 ? " battent " : " bat ") + idx + " à mois égaux." : " ; personne ne bat " + idx + " à mois égaux.");
  }

  // V15.4 · Classement plus punchy (visible à partir du 21/11/2026) : podium du mois, flèches de place, mini-courbes
  const punchy = typeof podiumCache !== "function" || !podiumCache();
  let rPrev = {}, rNow = {};
  if (punchy) try { rNow = rangs(env, deb, fin); rPrev = deb && cleMoins(fin, 1) <= deb ? {} : rangs(env, deb, cleMoins(fin, 1)); } catch (e) { rNow = {}; rPrev = {}; }
  const fleche = nom => { if (!punchy || !rPrev[nom] || !rNow[nom]) return ""; const d = rPrev[nom] - rNow[nom]; return d > 0 ? '<i class="fl up" title="+' + d + ' place(s) depuis le mois dernier">▲' + d + "</i>" : d < 0 ? '<i class="fl down" title="' + d + ' place(s) depuis le mois dernier">▼' + (-d) + "</i>" : ""; };   // lot47 : pas de « = » (seuls les changements de place se voient)
  const mini = s => {
    if (!punchy || !s.chemin || s.chemin.length < 3) return "";
    const v = s.chemin.slice(-7).map(c => c.v), lo = Math.min(...v), hi = Math.max(...v), H = 14, W = 44, X = i => (i * W / (v.length - 1)).toFixed(1), Y = x => (H - 1 - (hi > lo ? (x - lo) / (hi - lo) : .5) * (H - 2)).toFixed(1);
    return '<svg class="mini-c" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true"><path fill="none" stroke="' + couleur(s.nom) + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" pathLength="1" d="' + lisse(v.map((x, i) => [+X(i), +Y(x)])) + '"/><circle class="mini-pt" cx="' + X(v.length - 1) + '" cy="' + Y(v[v.length - 1]) + '" r="2.2" fill="' + couleur(s.nom) + '"/></svg>';   // lot47 : le point vivant au bout de la mini-courbe
  };
  const tour = lignes.map(s => {
    if (s.fantome) {
      return '<div class="pos ghost" data-key="idx"><span class="rk">IDX</span><div class="who"><i></i><div><b>' + esc(s.nom) + "</b><small>indice · " + s.n + ' mois</small></div></div><span class="t ' + sens(s.twr) + '" data-cv="' + s.twr + '" data-cf="pct">' + pct(s.twr) + '</span><span class="g">' + pts(s.twr - leader.twr) + "</span></div>";
    }
    rang++;
    const ecart = s.i1 ? s.twr - s.i1.twr : null;
    /* lot47 · RÈGLE D'AFFICHAGE D'UNE LIGNE (Conseil du Classement, 20/11) — toujours 3 zones, jamais plus de 2 lignes de texte :
       gauche = place (+ ▲/▼ seulement si elle a bougé) · milieu = tête + NOM (+ 👑 premier millionnaire) / une seule « ligne vivante » · droite = perf + écart au leader.
       « Moi » = ligne surlignée (plus d'étiquette). Relevé manquant = la ligne vivante le dit (⏳), au lieu d'une étiquette coupée.
       Ligne vivante : tour de chauffe = écart à l'indice + mini-courbe ; saison (dès le 1/1/2027) = 3 badges au plus (+N) + mini-courbe,
       l'écart à l'indice passant en tête du détail (la ligne pointillée de l'indice le montre déjà dans le classement). */
    const vivante = manque.has(s.nom) ? '<span class="a-saisir">⏳ relevé à saisir</span>'
      : typeof saisonJouee === "function" && saisonJouee() && typeof badgesLigne === "function" && badgesLigne(s.nom) ? badgesLigne(s.nom) + (s.n < nMois ? '<span class="nmois">' + s.n + " mois</span>" : "") + mini(s)
      : pts(ecart) + " vs " + esc(D.marche.indices[i1]) + (s.n < nMois ? '<span class="nmois">' + s.n + " mois</span>" : "") + mini(s);   // 🏅🎮 v23.78 : plus de Lutin ici (badge des jeux : classements des jeux)   // v20.25 : « N mois » à part (plus de ligne coupée à 5 pilotes)
    return '<div class="pos' + (s.nom === ETAT.moi ? " ici" : "") + (typeof estMillionGrandiose === "function" && estMillionGrandiose(s.nom) ? " pos-million" : "") + '" tabindex="0" role="button" aria-expanded="false" data-key="' + esc(s.nom) + '" data-nom="' + esc(s.nom) + '"><span class="rk">' + rang + fleche(s.nom) + '</span><div class="who">' + (saisonVisible() ? avatar(s.nom) : '<i style="background:' + couleur(s.nom) + '"></i>') + '<div><b>' + nomLivree(s.nom) + couronne(s.nom) + (typeof pastillePlaque === "function" ? pastillePlaque(s.nom) : "") +
      (s.nom === ETAT.moi ? '<span class="sr">(moi)</span>' : "") +
      "</b><small>" + vivante + '</small></div></div><span class="t ' + sens(s.twr) + '" data-cv="' + s.twr + '" data-cf="pct">' + pct(s.twr) + "</span>" +
      (s === leader ? '<span class="g lead">LEADER</span>' : '<span class="g">' + pts(s.twr - leader.twr) + "</span>") + "</div>";
  }).join("");

  // Courbes base 100
  const i2c = i2Actif();
  const idx2 = i2c >= 0 ? statsIndice(D, i2c, deb, fin) : null;
  const ks = [deb || null].concat([...new Set(st.flatMap(s => s.mois.map(x => x.k)).concat(idx ? idx.chemin.slice(1).map(c => c.k) : []).concat(idx2 ? idx2.chemin.slice(1).map(c => c.k) : []))].sort((a, b) => a - b));
  if (!ks[0]) ks[0] = cleMoins(ks[1], 1);
  const aligne = chemin => {
    const out = ks.map(() => null);
    const debutK = cleMoins(chemin[1].k, 1);
    chemin.forEach((c, j) => { const k = j === 0 ? debutK : c.k; const i = ks.indexOf(k); if (i >= 0) out[i] = c.v / 100 - 1; });
    return out;
  };
  const series = st.map(s => ({ nom: s.nom, v: aligne(s.chemin), c: couleur(s.nom), w: s.nom === ETAT.moi ? 2.8 : 2, fx: saisonVisible() ? equipDe(s.nom).trainee : null }));
  if (idx) series.push({ nom: idx.nom, v: aligne(idx.chemin), c: "var(--idx)", dash: true, w: 1.6 });
  if (idx2) series.push({ nom: idx2.nom, v: aligne(idx2.chemin), c: "var(--ink-2)", dash: "1.5 4", w: 1.8 });

  // Plus-value réelle depuis l'ouverture
  const pv = D.personnes.map(p => stats(D, p, env, 0, fin, null, null)).filter(s => ok(s.valeur)).sort((a, b) => (b.pvLatentePct ?? -Infinity) - (a.pvLatentePct ?? -Infinity));
  const maxPv = Math.max(...pv.map(s => Math.abs(s.pvLatentePct || 0)), .01);

 const bnm = punchy && typeof bandeauNouvelleManche === "function" ? bandeauNouvelleManche() : "";   // v24.03 (check-up) : avec « Nouvelle manche », pas de 2e bloc « le résultat se découvre en course »
  v.innerHTML = bnm + (punchy && typeof htmlReglesMois === "function" && moisAMettreEnAvant() ? htmlReglesMois(Math.floor(moisAMettreEnAvant() / 100), moisAMettreEnAvant(), true) : "") + banniereBilan() +
    '<div id="boite-verdict"' + (animer ? "" : ' class="calme"') + ">" + (rideauV ? (bnm ? "" : htmlRideauVerdict(rideauV)) : carteVerdict(verdict)) + "</div>" +
    (bref && !rideauV ? '<div class="bref">' + bref + "</div>" : "") +   // v21.44 : le résumé du mois attend aussi la course
    (anomalies.length ? '<div style="display:grid;gap:6px">' + anomalies.map(t => '<div class="alerte warn">' + t + "</div>").join("") + "</div>" : "") +
    '<div><h2 class="sec">Classement <span class="h-boutons"><button class="million-b' + (premierMillionVrai() ? " pris" : "") + '" type="button" id="info-million" aria-label="Premier millionnaire">👑</button><button class="vers-fiches" type="button" id="vers-fiches" aria-label="Ma vitrine (puis celles des autres pilotes)">🏆 Vitrines</button></span></h2>' + (typeof aideVitrines === "function" ? aideVitrines() : "") + "</div>" +   // Théo, 26/11 : le raccourci vers les vitrines (ma fiche d'abord, les pastilles des noms pour passer aux autres)
    (typeof plaqueMillion === "function" ? plaqueMillion() : "") + filtres(true) +
    noteRideau() + noteD27(fin) + '<div class="periode" title="Performance (TWR), versements neutralisés' + (deb && st.some(s => s.n < nMois) ? " ; chaque courbe démarre au premier relevé de la personne" : "") + '">' + esc(textePeriode(deb, fin, nMois)) + " · TWR, versements neutralisés</div>" +
    '<div class="tour' + (animer ? " entree" : "") + '"><div class="tour-h"><span>Pos.</span><span>Portefeuille</span><span>TWR<span class="h-long"> · écart</span></span></div>' + tour + "</div>" +
    (saisonJouee() ? '<p class="leg-bdg"><b>Sur les lignes</b> tête cerclée d\'or = en tête du championnat · 🏆 champion de saison · ⚡💥… exclusifs (un seul exemplaire) · « +N » = les autres, dans la vitrine. <span>Touche un badge pour savoir ce qu\'il veut dire.</span></p>' : "") +
    "<div>" + '<h2 class="sec">La course <small>performance cumulée</small></h2></div>' +
    boiteGraphe("g-course", series.map(s => ({ nom: s.nom, c: s.c, dash: s.dash }))) +
    (ks.length > 2 && st.length > 1 ? '<div><h2 class="sec">Les positions <small>place au classement à chaque fin de mois</small></h2></div>' + boiteGraphe("g-places", st.map(s => ({ nom: s.nom, c: couleur(s.nom) }))) : "") +
    '<div><h2 class="sec">Gain réel <small>depuis l\'ouverture · ' + esc(ENVELOPPES[env]) + (D.personnes.every(p => p.prive) ? " · 🔒 en %, aucun montant" : D.personnes.some(p => p.prive) ? " · 🔒 montants des autres privés" : "") + "</small></h2>" +
    pv.map(s => '<div class="barre"><span class="a"><i style="width:9px;height:9px;border-radius:2px;transform:skewX(-12deg);background:' + couleur(s.nom) + '"></i>' + esc(s.nom) + '</span><span class="b ' + sens(s.pvLatente) + '">' + (estPrive(s.nom) ? pct(s.pvLatentePct) : eur(s.pvLatente, 0, true)) + "</span>" +
      '<span class="c"><span class="jauge"><i style="width:' + (Math.abs(s.pvLatentePct || 0) / maxPv * 100).toFixed(1) + "%;background:" + (s.pvLatente >= 0 ? "var(--up)" : "var(--down)") + '"></i></span><span>' + (estPrive(s.nom) ? "gain sur ce qui a été versé" : pct(s.pvLatentePct) + " · " + eur(s.valeur) + " pour " + eur(s.verse) + " versés") + "</span></span></div>").join("") + "</div>" +
    '<div><h2 class="sec">Régularité <small>sur la période</small></h2><div class="scroll-x"><table class="tab"><thead><tr><th>Personne</th><th>Mois positifs</th><th>Bat ' + esc(D.marche.indices[i1]) + "</th><th>Gain %</th></tr></thead><tbody>" +
    tri.map(s => '<tr><td><span class="pastille" style="background:' + couleur(s.nom) + '"></span>' + esc(s.nom) + "</td><td>" + pct(s.positifs, 0, false) + "</td><td>" + pct(s.i1 && s.i1.battus, 0, false) + '</td><td class="' + sens(s.twr) + '">' + pct(s.twr) + "</td></tr>").join("") +
    "</tbody></table></div></div>";

  brancherFiltres("classement");
  tracer($("#g-course"), { x: ks, series: series, base: true, finEtiq: true, fmt: x => pct(x), fmtAxe: t => pct(t, 0), titreX: k => "Fin " + moisCourt(k) });
  if ($("#g-places")) {
    const kp = ks.slice(1), parMois = kp.map(k => rangs(env, deb, k));
    tracer($("#g-places"), { x: kp, series: st.map(s => ({ nom: s.nom, v: parMois.map(r => r[s.nom] ? -r[s.nom] : null), c: couleur(s.nom), w: s.nom === ETAT.moi ? 2.8 : 2 })),
      finEtiq: true, h: 170, fmt: x => rangTxt(-x), fmtAxe: t => Number.isInteger(t) && t < 0 ? rangTxt(-t) : "", titreX: k => "Fin " + moisCourt(k) });
  }
  brancherVerdict(verdict);
  if (!animer) v.querySelectorAll(".regles-mois, .nv-manche").forEach(e => e.classList.add("calme"));
  { const bv = $("#boite-verdict"); if (bv) { if (animer) compterChiffres(bv);
      // la première fois qu'on voit le verdict d'un nouveau mois : une petite fête
      if (verdict && verdict.complet && !rideauV && !VK && +(stock.get("versus.verdictVu") || 0) < verdict.k) { const premier = !stock.get("versus.verdictVu"); stock.set("versus.verdictVu", String(verdict.k)); if (!premier && typeof confettis === "function" && !(verdict.champion && verdict.champion.seul && verdict.champion.nom === ETAT.moi)) setTimeout(() => ereApres(() => { if (vueActive() === "classement") confettis(); }, "verdict"), 1100); } } }
  v.querySelectorAll("[data-rideau-quitter]").forEach(b => b.addEventListener("click", () => { if (typeof quitterApercuRideau === "function") quitterApercuRideau(); }));
  // « Nouvelle manche » (data-nv-manche) : même chemin que « ▶ Regarder la course », allerVoirCourse (js/4-grandprix.js) : 🏁 Bourse › Course, la piste à l'écran
  v.querySelectorAll(".regles-mois[data-aller-stand]").forEach(b => { const go = () => { ETAT.podium = "stand"; garder(); allerA("trophees"); }; b.addEventListener("click", go); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
  { const ib = $("#info-million"); if (ib) { if (!premierMillionVrai()) ib.hidden = true;   /* v17.30 (Théo) : le 👑 n'apparaît qu'une fois le badge gagné (le rappel est dans Moi) */ ib.addEventListener("click", () => toast(texteMillion())); } }   // v17.5 : pas de 👑 pendant la chauffe
  $("#vers-fiches").addEventListener("click", () => { const moi = typeof moiPilote === "function" && moiPilote() || ETAT.moi; ouvrirFicheDe((lignes.find(s => !s.fantome && s.nom !== moi) || {}).nom || (typeof vitrineNoel === "function" && vitrineNoel(moi)) || moi); });   // Théo, 16/12/2026 : 🏆 Vitrines = la vitrine du 1er du classement (le 2e si c'est moi), puis on glisse vers les autres
  v.querySelectorAll("[data-bilan]").forEach(b => b.addEventListener("click", () => ouvrirBilan(+b.dataset.bilan)));
  v.querySelectorAll("[data-aller-recap]").forEach(b => b.addEventListener("click", () => { ETAT.bilans = "mensuel"; garder(); allerA("mois"); ouvrirRecap(+b.dataset.allerRecap); }));
  feterChampion(dernierVerdict);
  glisserTour(v, avantTour);
  bandesDefilantes(v);
  expliquerBadges(v);
  if (typeof annoncerNouveauxObjets === "function") setTimeout(annoncerNouveauxObjets, 600);   // ✨ v22.07 : la bulle « Nouveau » (js/19-vitrine.js)
  if (animer) compterChiffres(v.querySelector(".tour"));
  v.querySelectorAll(".pos[data-nom]").forEach(el => {
    el.removeAttribute("aria-expanded");
    const ouvrir = () => { ETAT.fiche = el.dataset.nom; garder(); allerA("fiche"); };   // v18.6 (Théo) : un toucher = la fiche, directement (plus de détail intermédiaire)
    const ancienDetail = () => {
      const s = st.find(x => x.nom === el.dataset.nom);
      const suiv = el.nextElementSibling;
      if (suiv && suiv.classList.contains("detail")) { suiv.remove(); el.setAttribute("aria-expanded", "false"); return; }
      const c = (l, val, cls) => "<div><span>" + l + '</span><b class="' + (cls || "") + '">' + val + "</b></div>";
      const d = document.createElement("div"); d.className = "detail";
      const lead = typeof saisonJouee === "function" && saisonJouee() && typeof leaderSaison === "function" && leaderSaison() === s.nom;
      d.innerHTML = '<button class="btn acc fiche-go" type="button">🏆 Vitrine de ' + esc(s.nom) + " <small>" + (typeof saisonJouee === "function" && saisonJouee() ? "sa F1, ses trophées, ses chiffres" : "sa F1, ses chiffres") + "</small> ›</button>" +
        (lead ? '<p class="det-lead">🟡 En tête du championnat de la saison : sa tête est cerclée d\'or jusqu\'à ce qu\'un autre le dépasse.</p>' : "") +
        '<div class="mini">' + c("Écart vs " + esc(D.marche.indices[i1]), pts(s.i1 ? s.twr - s.i1.twr : null), sens(s.i1 ? s.twr - s.i1.twr : null)) + c("Volatilité", volTxt(s)) + c("Sharpe", sharpeTxt(s)) + c("Pire baisse", pct(s.baisseMax), sens(s.baisseMax)) +
        c("Meilleur (" + moisCourt(s.meilleur.k) + ")", pct(s.meilleur.r), sens(s.meilleur.r)) + c("Pire (" + moisCourt(s.pire.k) + ")", pct(s.pire.r), sens(s.pire.r)) + c("MWR", pct(s.mwr), sens(s.mwr)) +
        c(esc(D.marche.indices[i1]) + " même période", pct(s.i1 && s.i1.twr)) + c("Mois battant l'indice", pct(s.i1 && s.i1.battus, 0, false)) + c("Plus-value période", eurDe(s.nom, s.pvPeriode, 0, true), sens(s.pvPeriode)) +
        "</div>";
      d.querySelector(".fiche-go").addEventListener("click", () => { ETAT.fiche = s.nom; garder(); allerA("fiche"); });
      el.after(d); el.setAttribute("aria-expanded", "true");
    };
    el.addEventListener("click", ouvrir);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(); } });
  });
}

/* ---------- Anomalies dans les relevés déjà saisis ---------- */
function anomaliesDonnees(env) {
  const out = [];
  D.personnes.forEach(p => {
    const rows = p.rows.filter(r => aUnReleveBrut(r[2]) && !(D.moisVoiles || []).includes(r[0]));   // v20.30 : rien sur un mois voilé
    if (rows.length < 2) return;
    const r = rows[rows.length - 1], pr = rows[rows.length - 2];
    ["PEA", "Assurance vie"].forEach((nom, e) => {
      const v = r[2][2 * e + 1], pv = pr[2][2 * e + 1], ve = r[2][2 * e] || 0;
      if (!ok(v) && ok(pv) && pv > 0) out.push("<b>" + esc(p.nom) + "</b>, " + esc(moisLong(r[0])) + " : valeur " + nom + " manquante (" + eurDe(p.nom, pv) + " le mois d'avant). Le total du portefeuille est faussé.");
      else if (ok(v) && ok(pv) && pv > 0 && pv + ve / 2 > 0) {
        const x = (v - pv - ve) / (pv + ve / 2);
        if (Math.abs(x) > .25) out.push("<b>" + esc(p.nom) + "</b>, " + esc(moisLong(r[0])) + " : " + nom + " " + pct(x, 0) + " sur le mois, à vérifier.");
      }
    });
  });
  return out;
}
function aUnReleveBrut(b) { return [1, 3, 5, 7].some(i => ok(b[i])); }

/* ---------- Victoires mensuelles, séries et mois en tête ---------- */
function victoires(env, jusqua, depuis) {
  const fin = jusqua || finGlobale(D, env), deb = depuis || 0;
  const ks = [...new Set(D.personnes.flatMap(p => serieJeu(p, env).filter(x => typeof x.r === "number" && x.k <= fin && x.k > deb).map(x => x.k)))].sort((a, b) => a - b);
  const res = {};
  D.personnes.forEach(p => res[p.nom] = { victoires: 0, serie: 0, record: 0, enTete: 0, battu: 0, mois: 0 });
  const series = D.personnes.map(p => ({ nom: p.nom, s: serieJeu(p, env) }));   // v20.25 : sans le mois d'ouverture
  const iMois = {}; D.marche.mois.forEach(l => iMois[l[0]] = l[ETAT.i1 + 1]);
  const courant = {};
  ks.forEach(k => {
    const du = series.map(x => { const y = x.s.find(z => z.k === k); return { nom: x.nom, r: y && typeof y.r === "number" ? y.r : null }; }).filter(x => x.r !== null);
    du.forEach(x => { res[x.nom].mois++; if (ok(iMois[k]) && x.r > iMois[k]) res[x.nom].battu++; });
    const tri = du.slice().sort((a, b) => b.r - a.r);
    const bests = tri.length > 1 ? tri.filter(z => tri[0].r - z.r < 1e-9).map(z => z.nom) : [];   // égalité en tête : victoire pour chacun (comme au Podium)
    D.personnes.forEach(p => {
      if (bests.includes(p.nom)) { res[p.nom].victoires++; courant[p.nom] = (courant[p.nom] || 0) + 1; res[p.nom].record = Math.max(res[p.nom].record, courant[p.nom]); }
      else courant[p.nom] = 0;   // v20.33 (Théo, 24/11) : un mois d'absence casse aussi la série de victoires
    });
    // en tête du classement de l'année à la fin de ce mois
    const y = Math.floor(k / 100), deb = (y - 1) * 100 + 12;
    let lead = null, lt = -Infinity;
    D.personnes.forEach(p => { const t = twrJeu(p, env, deb, k); if (t !== undefined && t > lt && rJeu(p, env, k) !== null) { lt = t; lead = p.nom; } });   // ⚡ 17/12/2026 : twrJeu (= stats().twr), sans le reste
    if (lead) res[lead].enTete++;
  });
  D.personnes.forEach(p => res[p.nom].serie = courant[p.nom] || 0);
  return res;
}


