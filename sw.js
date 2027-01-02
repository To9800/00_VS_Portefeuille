/* Versus : mode hors connexion.
   La coquille de l'appli (page, scripts, icônes) est gardée sur le téléphone pour s'ouvrir sans réseau.
   ⚡ v24.94 (Théo, 02/01/2027 : « ouverture rapide ») · COPIE D'ABORD : quand TOUTE la version est gardée sur l'appareil (marque COMPLET), l'appli s'ouvre
   depuis la copie, sans attendre le réseau ; la page vérifie ensuite UNE fois version.js et se met à jour derrière (verifierMiseAJour, js/7-bilan.js).
   Tant que la copie n'est pas complète et vérifiée : réseau d'abord, comme avant.
   ⚠️ Un fichier de l'appli changé SANS changer version.js n'arrive donc jamais sur les appareils. Test : outils-tests/topen-rapide.js
   Les appels à l'API (script.google.com) ne passent jamais par ici : l'appli garde elle-même ses dernières données. */
importScripts("version.js");   // LE numéro de version (un seul endroit) : un changement là-bas met à jour le hors connexion
const VERSION = "versus-" + ((self.VERSUS_VERSION || {}).app || "0");
const JS = ["sons", "icones", "1-base", "2-jeu", "3-podium", "plaques-email", "4-grandprix", "5-plateau", "6-voiture3d", "7-bilan", "memoire", "8-eredor-demarrage", "9-minijeux", "10-avent", "34-failles-entree", "orientation", "17-semaine", "23-pj", "22-awards", "18-jeux", "28-coffre", "19-vitrine", "20-saison-jeux", "24-enquete", "36-orientation-2027", "25-vote-noel", "32-vote-avent27", "46-vote-mi27", "37-classement-jeux", "39-par-jeu", "42-incursions", "47-cases-jeux", "43-roi-noel", "26-file-du-1er", "35-annonces", "40-ton-annee", "44-annees", "11-regles", "admin", "reglages", "google", "signaler", "preparation", "journal", "photo", "38-ouvre-auj", "ordi", "mouchard", "repos", "moi-recap", "etat-connu"].map(n => "js/" + n + ".js");   // V14.2 : index.html découpé
const COQUILLE = ["./", "index.html", "css/versus.css", "version.js", "moteur.js", "moi.js", "img/cartes/cartes.js", "piste.js", ...JS, "manifest.webmanifest", "icon5-180.png", "icon5-192.png", "icon5-512.png", "icon5.svg"];
/* 🔗 2028 (relecture du 17/12/2026, R1) · les cartes 2D de l'année gardées hors connexion : seulement les années DÉJÀ commencées (2028 … min(année, 2030)),
   jamais une année à venir (rien de neuf n'arrive d'avance sur l'appareil). L'appli les demande avec « ?v=… » : la copie gardée sert quand même (RX_CARTES_AN). */
const RX_CARTES_AN = /\/(js\/cartes|img\/cartes\/cartes)-20\d\d\.js$/;
{ const an = new Date().getFullYear(); for (let a = 2028; a <= Math.min(an, 2030); a++) COQUILLE.push("img/cartes/cartes-" + a + ".js", "js/cartes-" + a + ".js"); }
/* v20.53 · les cartes peintes cuites (img/cartes/*.webp) sont gardées dans un cache à part, qui survit aux mises à jour : chaque image porte
   l'empreinte de son dessin (?v=…), elle n'est retéléchargée que si le dessin change. Ne sont gardées D'AVANCE que les cartes que la page demande
   (les circuits que le joueur peut voir aujourd'hui : jamais un univers pas encore révélé) ; les autres, à leur premier affichage, comme avant. */
const CARTES = "versus-cartes", RX_CARTE = /\/img\/cartes\/[\w-]+\.webp$/;
try { importScripts("img/cartes/cartes.js"); } catch (e) { /* liste absente : aucun ménage des anciennes versions */ }
{ const an = new Date().getFullYear(); for (let a = 2028; a <= Math.min(an, 2030); a++) try { importScripts("img/cartes/cartes-" + a + ".js"); } catch (e) { /* 🔗 2028 : les cartes 2D d'une année commencée ne sont pas effacées par le ménage ; jamais une année à venir (contre-vérification du 17/12/2026) */ } }
async function garderCartes(urls) {
  const c = await caches.open(CARTES), deja = new Set((await c.keys()).map(r => r.url));
  const voulues = (urls || []).map(u => { try { return new URL(u, self.location); } catch (e) { return null; } }).filter(u => u && u.origin === self.location.origin && RX_CARTE.test(u.pathname) && u.search).map(u => u.href);
  await Promise.all(voulues.filter(u => !deja.has(u)).map(u => c.add(u).catch(() => null)));
}
async function menageCartes() {   // anciennes versions d'un dessin (empreinte changée)
  const l = self.CARTES_CUITES; if (!l) return; const c = await caches.open(CARTES);
  await Promise.all((await c.keys()).filter(r => { const u = new URL(r.url), k = (u.pathname.match(/([\w-]+)\.webp$/) || [])[1]; return !l[k] || u.searchParams.get("v") !== l[k]; }).map(r => c.delete(r)));
}
self.addEventListener("message", e => { const d = e.data || {}; if (Array.isArray(d.cartes) && d.cartes.length <= 6) e.waitUntil(garderCartes(d.cartes).catch(() => null)); });
/** la marque « toute la version est là » (une fausse adresse dans le cache de la version) */
const COMPLET = "versus-complet";
async function estComplet(c) { return !!(await c.match(COMPLET)); }
/** garde toute la coquille, revérifiée auprès de GitHub ; la marque n'est posée que si rien ne manque ET si le site est toujours à CETTE version
 *  (avant et après : jamais un mélange de deux versions). Un fichier raté : pas de marque, l'appli reste « réseau d'abord » et on réessaie à l'ouverture suivante. */
let enCours = null;
function remplir() { return enCours || (enCours = (async () => {
  const c = await caches.open(VERSION); if (await estComplet(c)) return true;
  const enLigne = async () => { const r = await fetch("version.js?t=" + Date.now(), { cache: "no-store" }), m = r.ok && /app:\s*"([^"]+)"/.exec(await r.text()); return !!m && "versus-" + m[1] === VERSION; };
  const juste = await enLigne().catch(() => false);
  const l = await Promise.all(COQUILLE.map(async u => { for (let i = 0; i < 2; i++) try { const r = await fetch(u, { cache: "no-cache" }); if (r.ok) { await c.put(u, r); return true; } } catch (e) { /* 2e essai */ } return false; }));
  if (!juste || l.includes(false) || !(await enLigne().catch(() => false))) return false;
  await c.put(COMPLET, new Response("1")); return true;
})().catch(() => false).then(r => { enCours = null; return r; })); }
self.addEventListener("install", e => { e.waitUntil(remplir().then(() => self.skipWaiting())); });
// 14.3.1 : ne nettoie que SES caches (versus-…) : les autres applis du même site (carnets) gardent leur hors connexion
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("versus-") && k !== VERSION && k !== CARTES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
  menageCartes().catch(() => null);
});
function delai(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error("lent")), ms)); }
/** la copie d'abord (version complète) ; sinon réseau d'abord */
async function copieDabord(e) {
  const req = e.request, nav = req.mode === "navigate";
  try {
    const c = await caches.open(VERSION);
    if (await estComplet(c)) {
      const r = nav ? (RACINE.includes(new URL(req.url).pathname) ? await c.match("index.html") : null) : await c.match(req); if (r) return r;
    } else if (nav) e.waitUntil(remplir());
  } catch (x) { /* cache indisponible : le réseau */ }
  return reseauDabord(e, 4000);
}
const RACINE = ["./", "index.html"].map(u => new URL(u, self.location).pathname);
async function reseauDabord(e, ms) {
  const req = e.request;
  const frais = (req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(req, { cache: "no-cache" }))   // revalide auprès de GitHub
    .then(rep => { if (rep && rep.ok) { const copie = rep.clone(); return caches.open(VERSION).then(c => c.put(req, copie)).then(() => rep); } return rep; });
  e.waitUntil(frais.catch(() => null));   // réseau lent : la nouvelle version est gardée même si elle arrive après le délai
  const cache = await caches.open(VERSION);
  // v19.5 : une réponse ratée (404/500 pendant une mise en ligne de GitHub) ou trop lente ne casse plus l'appli :
  // on sert la copie gardée, même d'une version précédente, et à défaut on attend le réseau au lieu d'échouer
  const sansV = req.mode === "navigate" || RX_CARTES_AN.test(new URL(req.url).pathname);   // R1 : une carte 2D gardée sans « ?v= » sert aussi
  const garde = async () => (await cache.match(req, { ignoreSearch: sansV })) || (await caches.match(req, { ignoreSearch: sansV }))
    || (req.mode === "navigate" ? (await cache.match("index.html")) || (await caches.match("index.html")) : null);
  try {
    const rep = await Promise.race([frais, delai(ms)]);
    if (rep && rep.ok) return rep;
    return (await garde()) || rep;
  } catch (err) {
    const c = await garde();
    if (c) return c;
    try { return await frais; } catch (e2) { throw err; }
  }
}
async function cacheDabord(req, nom) {
  const cache = await caches.open(nom || VERSION), c = await cache.match(req);
  if (c && nom === CARTES) return c;   // une carte cuite ne change jamais sous la même adresse : pas besoin de la redemander
  const frais = fetch(req).then(rep => { if (rep && (rep.ok || rep.type === "opaque")) cache.put(req, rep.clone()); return rep; }).catch(() => null);
  return c || (await frais) || Response.error();
}
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.hostname.endsWith("google.com") || u.hostname.endsWith("googleusercontent.com")) return;   // API : jamais en cache ici
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") { e.respondWith(cacheDabord(req)); return; }
  if (u.origin !== self.location.origin) return;
  if (u.pathname.endsWith("version.js") && u.search) return;   // vérification de mise à jour : jamais gardée (sinon le cache gonfle)
  if (RX_CARTE.test(u.pathname) && u.search) { e.respondWith(cacheDabord(req, CARTES)); return; }   // v20.53 : carte cuite (empreinte dans l'adresse)
  if (req.mode === "navigate" || /\.(html|js|css)$/.test(u.pathname) || u.pathname.endsWith("/")) { e.respondWith(copieDabord(e)); return; }
  e.respondWith(cacheDabord(req));
});
