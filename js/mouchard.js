/* v21.49 · 🩺 Le mouchard (Théo, 01/12/2026)
   L'appli prévient toute seule Théo quand quelque chose ne va pas sur le téléphone d'un joueur, sans qu'il ait à le dire :
     - « erreur »    : une erreur du programme (message + fichier:ligne) ;
     - « lent »      : une animation (course 2D ou 3D, ver, mini-jeu, carte…) qui saccade : images par seconde, saccades (image > 50 ms), gels (> 1/4 s) ;
     - « demarrage » : l'appli a mis plus de 12 s à afficher ses données ;
     - « refus »     : 🔁 v21.81 · un score de jeu de Noël refusé pour de bon par le serveur (envoyé par js/10-avent.js, avSignalerRefus ; serveur V130).
     - « carte »     : 🗺️ v24.26 · la carte 3D de l'enquête ne s'affiche pas (envoyé par js/24-enquete.js, enqAlerte ; serveur V199).
   ⏱️ + la vitesse du serveur (partie 4 en bas : compteurs par jour et par type d'appel, envoyés une fois par jour ; serveur V133).
   Rien de financier n'est envoyé : l'écran, la version, l'appareil (système, navigateur, cœurs, mémoire, écran, réseau) et la mesure.
   Sobre : la mesure de fluidité ne tourne QUE pendant qu'une animation est à l'écran ET bouge (v21.64 : pas au repos, pas sur une course 3D endormie) ; un même souci part au plus une fois par jour et par appareil,
   8 envois au plus par jour ; envoi groupé 4 s après le souci (ou en quittant l'appli). Jamais en test automatique, jamais dans l'aperçu admin.
   Le serveur (versus/Mouchard.js) range tout dans l'onglet « Santé appli » ; l'admin lit la liste dans Réglages › 🩺 Santé de l'appli.
   Ce fichier ne doit JAMAIS casser l'appli : tout est sous try/catch. */
(function () {
  "use strict";
  if (window.Mouchard) return;
  const MAX_JOUR = 8, CLE = "versus.mouchard", file = [];
  let minu = null;
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (e) { return {}; } };
  const ecrire = o => { try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) { /* stockage indisponible */ } };
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

  function ecran() {
    try {
      const v = typeof vueActive === "function" ? vueActive() : (location.hash || "").replace("#", "");
      if (v === "trophees") return "course " + (typeof ETAT !== "undefined" && ETAT.gp2d === "1" ? "2D" : "3D");
      return v || "?";
    } catch (e) { return "?"; }
  }
  /* 📱 14/12/2026 (Théo : « je suis en Android 17, toi tu mets 10 partout ») : Chrome cache la vraie version d'Android (il écrit toujours « Android 10; K »
     dans son identité, pour la vie privée). La vraie version et le modèle du téléphone se demandent à part (navigator.userAgentData, Chrome et Edge) :
     demandés une fois au démarrage, gardés ici ; Firefox et iPhone ne la cachent pas (on garde alors l'identité). */
  const VRAI = { os: "", modele: "" };
  try { const ud = navigator.userAgentData; if (ud && ud.getHighEntropyValues) ud.getHighEntropyValues(["platformVersion", "model"]).then(v => {
    if (v && /android/i.test(v.platform || ud.platform || "") && v.platformVersion) VRAI.os = "Android " + String(v.platformVersion).split(".")[0];
    if (v && v.model && v.model !== "K") VRAI.modele = String(v.model).slice(0, 40); }).catch(() => null); } catch (e) { /* navigateur sans cette question */ }
  function appareil() {
    try {
      const n = navigator, ua = n.userAgent || "";
      const os = /iPhone|iPad/.test(ua) ? "iPhone/iPad " + ((ua.match(/OS (\d+)/) || [])[1] || "") : /Android/.test(ua) ? (VRAI.os || (/Android 10; K\b/.test(ua) ? "Android" : "Android " + ((ua.match(/Android ([\d.]+)/) || [])[1] || "")))
        : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "autre";
      const nav = (ua.match(/Firefox\/(\d+)/) && "Firefox " + ua.match(/Firefox\/(\d+)/)[1]) || (/EdgA?\//.test(ua) && "Edge") || (/SamsungBrowser/.test(ua) && "Samsung")
        || (ua.match(/(?:Chrome|CriOS)\/(\d+)/) && "Chrome " + ua.match(/(?:Chrome|CriOS)\/(\d+)/)[1]) || (/Safari/.test(ua) && "Safari") || "?";
      const ga = (n.connection && n.connection.saveData) ? "économie de données" : "";
      return [os.trim() + (VRAI.modele ? " (" + VRAI.modele + ")" : ""), nav, (n.hardwareConcurrency || "?") + " cœurs", n.deviceMemory ? (n.deviceMemory >= 8 ? "8 Go ou +" : n.deviceMemory + " Go") : "", screen.width + "×" + screen.height + " @" + (Math.round((window.devicePixelRatio || 1) * 10) / 10),
        (n.connection && n.connection.effectiveType) || "", ga].filter(Boolean).join(" · ");
    } catch (e) { return "?"; }
  }

  /** met un souci dans la file (une fois par jour et par appareil pour la même clé) */
  function signaler(type, detail, ec, cleDoublon) {
    try {
      detail = String(detail || "").slice(0, 500); if (!detail) return;
      ec = String(ec || ecran()).slice(0, 80);
      const j = jour(), m = lire(); if (m.j !== j) { m.j = j; m.n = 0; m.vu = []; }
      const k = cleDoublon || (type + "|" + ec + "|" + detail.slice(0, 120));
      if (m.vu.indexOf(k) >= 0 || (m.n >= MAX_JOUR && type !== "carte")) return;   // 🗺️ v24.26 : une carte d'enquête qui ne vient pas passe toujours
      m.vu.push(k); m.n++; ecrire(m);
      file.push({ type: type, ecran: ec, detail: detail });
      clearTimeout(minu); minu = setTimeout(envoyer, 4000);
    } catch (e) { /* jamais d'erreur à cause du mouchard */ }
  }
  function envoyer() {
    try {
      clearTimeout(minu); minu = null;
      if (!file.length) return;
      if (navigator.webdriver && !window.__MOUCHARD_TEST) { file.length = 0; return; }   // tests automatiques : rien ne part
      if (typeof simulation === "function" && simulation()) { file.length = 0; return; }   // aperçu admin / vue joueur : rien ne part
      if (navigator.onLine === false) return;   // la file attend le retour du réseau
      const cle = localStorage.getItem("versus.cle"), url = typeof apiUrl === "function" ? apiUrl() : "";
      if (!cle || !url) return;
      const corps = { cle: cle, action: "bug", auto: true, version: (window.VERSUS_VERSION || {}).app || "", appareil: appareil(), items: file.splice(0, 10) };
      fetch(url, { method: "POST", body: JSON.stringify(corps), keepalive: true }).catch(() => null);
    } catch (e) { /* tant pis : le mouchard ne gêne jamais */ }
  }
  addEventListener("online", () => { if (file.length) envoyer(); });
  addEventListener("pagehide", envoyer);
  document.addEventListener("visibilitychange", () => { if (document.hidden) envoyer(); });

  /* ---------- 1. les erreurs du programme ---------- */
  const fichier = s => String(s || "").replace(location.origin, "").replace(/^\/+/, "").replace(/^.*\/00_VS_Portefeuille\//, "").replace(/\?.*$/, "");
  const premiereLigne = st => { const m = String(st || "").match(/([\w\-./]+\.js)(?:\?[^:]*)?:(\d+)/); return m ? fichier(m[1]) + ":" + m[2] : ""; };
  /** relecture jeu-code-donnees (règle n° 1) : aucun chiffre d'un message d'erreur ne part (il pourrait venir d'un fichier perso) ; le texte cité par une erreur JSON est coupé */
  const propre = m => String(m || "").replace(/(is not valid JSON|Unexpected token)[\s\S]*$/, "$1").replace(/\d[\d\s\u00a0\u202f.,]*/g, "#").trim();
  const BRUIT = /Script error\.?$|ResizeObserver loop|AbortError|aborted|Failed to fetch|NetworkError|Load failed|réseau|Réseau|Délai dépassé|Réponse illisible|network/i;
  addEventListener("error", e => {
    try {
      if (!e || !e.message || BRUIT.test(e.message)) return;   // une image ou un son qui ne charge pas n'a pas de message : ignoré
      if (e.filename && !/^https?:/.test(e.filename)) return;   // extensions du navigateur
      if (e.filename && e.filename.indexOf(location.origin) !== 0) return;   // scripts d'ailleurs (bibliothèques) : message illisible
      signaler("erreur", propre(e.message) + (e.filename ? " (" + fichier(e.filename) + ":" + e.lineno + ")" : ""));
    } catch (x) { }
  });
  addEventListener("unhandledrejection", e => {
    try {
      const r = e && e.reason, msg = r && (r.message || (typeof r === "string" ? r : "")); if (!msg || BRUIT.test(msg)) return;
      const ou = r && r.stack ? premiereLigne(r.stack) : ""; signaler("erreur", propre(msg) + (ou ? " (" + ou + ")" : " (promesse)"));
    } catch (x) { }
  });

  /* ---------- 2. la fluidité des animations ---------- */
  const P = { raf: 0, der: 0, t: 0, n: 0, lent: 0, gel: 0, ec: "", base: 0, deb: 0 };
  function scene() {   // le nom de l'animation à l'écran, ou "" s'il n'y en a pas ; relecture : seulement les jeux et la course (pas les dessins immobiles de Moi ou de l'Avent)
    try {
      if (document.hidden || window.REPOS) return "";   // 🔋 au repos (js/repos.js) : rien à mesurer
      if (typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.enCours && GP_INST.api.enCours()) return ecran();
      const vu = [].slice.call(document.querySelectorAll(".gp-piste canvas, .gp-plein canvas, .ver-cv, [data-mouchard] canvas")).find(c => { const r = c.getBoundingClientRect(); return r.width >= 150 && r.height >= 120 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
      if (!vu) return "";
      // v21.64 · 🔋 la toile de la course qui dort (décor figé, rien ne bouge) : rien à mesurer
      if (vu.closest(".gp-piste, .gp-plein") && typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.anime && !GP_INST.api.anime()) return "";
      const id = vu.closest("[id]"); const e = ecran();
      return id && !/^v-/.test(id.id) ? e + " · " + id.id : e;
    } catch (e) { return ""; }
  }
  function bilan() {
    if (P.t >= 6) {
      const fps = P.n / P.t, pct = P.n ? P.lent / P.n : 0;
      if (fps < 24 || pct > .15 || P.gel >= 3)
        signaler("lent", Math.round(fps) + " images/s · " + Math.round(pct * 100) + " % de saccades · " + P.gel + " gel" + (P.gel > 1 ? "s" : "") + " sur " + Math.round(P.t) + " s", P.ec, "lent|" + P.ec);
    }
    P.t = 0; P.n = 0; P.lent = 0; P.gel = 0;
  }
  function image(now) {
    P.raf = 0;
    if (P.der && now - P.deb > 3000) { const d = now - P.der; if (d < 2000) {   // les 3 premières secondes (chargement de la scène) ne comptent pas ; > 2 s : appli mise de côté
      P.base = P.base ? P.base * .95 + Math.min(d, 100) * .05 : d;   // durée habituelle d'une image sur CET appareil (30, 60 ou 120 images/s)
      P.t += d / 1000; P.n++; if (d > Math.max(50, P.base * 1.7)) P.lent++; if (d > 250) P.gel++; } }
    P.der = now;
    if (P.t >= 20) bilan();
    if (P.ec) P.raf = requestAnimationFrame(image);
  }
  setInterval(() => {
    try {
      const s = scene();
      if (s && !P.ec) { P.ec = s; P.der = 0; P.base = 0; P.deb = performance.now(); P.raf = requestAnimationFrame(image); }
      else if (!s && P.ec) { if (P.raf) cancelAnimationFrame(P.raf); P.raf = 0; bilan(); P.ec = ""; }
      else if (s && s !== P.ec) { bilan(); P.ec = s; }
    } catch (e) { }
  }, 2000);

  /* ---------- 3. l'ouverture de l'appli ---------- */
  const t0 = Date.now(); let cache = document.hidden;   // ouverte en arrière-plan : pas d'« ouverture lente »
  document.addEventListener("visibilitychange", () => { if (document.hidden) cache = true; });
  const guet = setInterval(() => {
    try {
      const pret = typeof D !== "undefined" && D && D.personnes, s = (Date.now() - t0) / 1000;
      if (cache) { clearInterval(guet); return; }
      if (pret) { clearInterval(guet); if (s > 12) signaler("demarrage", "données affichées en " + Math.round(s) + " s", "ouverture", "demarrage"); }
      else if (s > 60) { clearInterval(guet); if (navigator.onLine !== false && localStorage.getItem("versus.cle")) signaler("demarrage", "données toujours pas affichées après 60 s", "ouverture", "demarrage"); }
    } catch (e) { clearInterval(guet); }
  }, 1000);

  /* ---------- 4. ⏱️ la vitesse du serveur (Théo, 03/12 ; serveur V133) ----------
     Mesurer 3-4 semaines la vitesse et la fiabilité du serveur Google, invisible pour les joueurs. Chaque appel au serveur Versus
     (posterAdmin, chargement des données) est additionné ICI, par jour et par type (action·op) : nombre, seaux de durée totale (b),
     seaux du temps passé dans le script (s, « srvMs » renvoyé par le serveur), et les appels pas « ok » par genre (e) :
       delai, illisible, serveur, occupe = échecs Google ; reseau, horsligne = coupures chez le joueur ; refus, format, cle… = réponses normales.
     Les jours terminés partent au plus une fois par jour avec le mouchard (champ « mesures ») : ni nom, ni montant, seulement des compteurs.
     Rien ne bloque un appel : tout sous try/catch, une écriture locale de quelques centaines d'octets. */
  const MES = "versus.mesure", BORNES = [250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000, 12000, 20000, 30000];   // 14 seaux (le dernier : au-delà de 30 s)
  const jourPad = d => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const seau = ms => { let i = 0; while (i < BORNES.length && ms >= BORNES[i]) i++; return i; };
  const lireM = () => { try { const o = JSON.parse(localStorage.getItem(MES) || "{}"); return o && typeof o === "object" && o.d ? o : { d: {} }; } catch (e) { return { d: {} }; } };
  const ecrireM = o => { try { localStorage.setItem(MES, JSON.stringify(o)); } catch (e) { /* stockage plein ou bloqué : tant pis */ } };
  function famille() { try { const ua = navigator.userAgent || ""; return /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "autre"; } catch (e) { return "autre"; } }
  /** le genre d'un résultat : "ok", un code du serveur (ok:false), ou delai / illisible / reseau / horsligne pour une erreur levée */
  function genre(r) {
    if (r instanceof Error || (r && r.name && r.message && r.ok === undefined)) {
      const n = r.name, m = String(r.message || "");
      if (n === "AbortError" || /^⏱️|Délai dépassé|trop de temps/.test(m)) return "delai";
      if (n === "SyntaxError" || /^🧩|illisible/.test(m)) return "illisible";
      return navigator.onLine === false ? "horsligne" : "reseau";
    }
    if (r && r.ok === false) { const c = String(r.erreur || "serveur").toLowerCase().replace(/[^a-z]/g, "").slice(0, 15) || "serveur"; return c === "reseau" && navigator.onLine === false ? "horsligne" : c; }
    return "ok";
  }
  /** une mesure : action (et op) appelée, durée en ms, résultat (réponse ou erreur) */
  function mesure(action, op, ms, r) {
    try {
      const g = genre(r); if (g === "simulation") return;
      const k = (String(action || "?") + (op ? "·" + op : "")).replace(/[^A-Za-z0-9·._-]/g, "").slice(0, 40) || "autre";
      const o = lireM(), j = jourPad(), d = o.d[j] = o.d[j] || {};
      if (!d[k] && Object.keys(d).length >= 40) return;   // 40 types par jour au plus
      const x = d[k] = d[k] || { n: 0, b: Array(14).fill(0), s: Array(14).fill(0), e: {} };
      x.n++;
      if (g !== "reseau" && g !== "horsligne") x.b[seau(Math.max(0, ms || 0))]++;   // sans réponse, pas de durée (sauf le délai dépassé : c'est la plus lente)
      if (r && typeof r.srvMs === "number" && r.srvMs >= 0) x.s[seau(r.srvMs)]++;
      if (g !== "ok") x.e[g] = (x.e[g] || 0) + 1;
      Object.keys(o.d).sort().slice(0, -8).forEach(z => delete o.d[z]);   // 8 jours gardés sur l'appareil au plus
      ecrireM(o);
      if (o.env !== j && Object.keys(o.d).some(z => z < j)) setTimeout(envoyerMesures, 5000);
    } catch (e) { /* la mesure ne gêne jamais */ }
  }
  /** les jours terminés partent au serveur, un envoi réussi par jour au plus (ils sont alors oubliés).
      31/12/2026 : raté (Google échoue parfois), on réessaie 10 min plus tard, 5 essais par jour au plus ; avant, un seul raté faisait perdre la journée. */
  const ESSAIS_MES = 5, ATTENTE_MES = 600000;
  function envoyerMesures() {
    try {
      if (navigator.webdriver && !window.__MOUCHARD_TEST) return;
      if (typeof simulation === "function" && simulation()) return;
      if (navigator.onLine === false) return;
      const o = lireM(), j = jourPad(); if (o.env === j) return;
      const ess = o.ess && o.ess.j === j ? o.ess : { j: j, n: 0, t: 0 }; if (ess.n >= ESSAIS_MES || Date.now() - ess.t < ATTENTE_MES) return;
      const jours = Object.keys(o.d).filter(z => z < j).sort().slice(-7); if (!jours.length) return;
      const cle = localStorage.getItem("versus.cle"), url = typeof apiUrl === "function" ? apiUrl() : ""; if (!cle || !url) return;
      o.ess = { j: j, n: ess.n + 1, t: Date.now() }; ecrireM(o);
      const corps = { cle: cle, action: "bug", auto: true, version: (window.VERSUS_VERSION || {}).app || "", appareil: appareil(), famille: famille(), items: [], mesures: jours.map(z => ({ jour: z, t: o.d[z] })) };
      fetch(url, { method: "POST", body: JSON.stringify(corps), keepalive: true }).then(x => x.json()).then(rep => {
        if (!rep || rep.ok !== true) return;
        const m = lireM(); m.env = j; delete m.ess; jours.forEach(z => delete m.d[z]); ecrireM(m);
      }).catch(() => null);
    } catch (e) { /* tant pis : demain */ }
  }
  setTimeout(envoyerMesures, 30000);   // 30 s après l'ouverture, quand l'appli est calme

  /* ---------- 5. 🌊 la fluidité du défilement et des onglets (Théo, 19/12/2026 : « les onglets du Podium saccadent de temps en temps ») ----------
     a) MESURE : pendant qu'on fait défiler (ou 1 s après un appui sur un onglet), on compte les images lentes. Quand les gestes d'un même écran sont
        vraiment saccadés (plus de 15 % d'images lentes sur 6 s cumulées), le souci « lent » part comme les autres, avec de quoi chercher :
        l'écran et l'onglet, le nombre d'animations qui tournent, le temps depuis l'ouverture, la mémoire (Chrome seulement), le mode fluide.
     b) MODE FLUIDE AUTO : si 3 gestes sur les 5 derniers sont saccadés, l'appareil est marqué « lent » pour 7 jours : pendant chaque défilement
        et chaque changement d'onglet, les décors animés se mettent en pause (classe « calme » sur <html>, retirée 0,4 s après) puis repartent.
        Les jeux ouverts ne sont jamais touchés. Un appareil qui suit n'est jamais marqué. Rien de financier n'est mesuré ni envoyé. */
  const FL = "versus.fluide", JEUX_OUVERTS = ".av-case, .gp-plein, .ver-ov, .hib-ov, .cq-ov, .an-ov, .mt-ov, .sem-ov", ONGLETS = "[data-pod], [data-jxo], [data-jx-sous], [data-vit-fam], .pod-tabs button, .jx-tabs button";
  const F = { on: false, raf: 0, der: 0, deb: 0, t: 0, n: 0, lent: 0, gel: 0, base: 0, fin: 0, quoi: "", hist: [], cumul: {}, calme: false, retire: 0, ouvert: Date.now() };
  const marque = () => { try { return Number((JSON.parse(localStorage.getItem(FL) || "{}") || {}).jusqua) > Date.now(); } catch (e) { return false; } };
  const marquer = () => { try { localStorage.setItem(FL, JSON.stringify({ jusqua: Date.now() + 7 * 864e5 })); } catch (e) { /* tant pis */ } };
  const jeuOuvert = () => { try { return !!document.querySelector(JEUX_OUVERTS); } catch (e) { return false; } };
  const endroit = () => {
    try { const pod = typeof stock !== "undefined" && stock.get ? stock.get("versus.podMode") : ""; const v = ecran();
      return v.indexOf("course") === 0 ? "Podium" + (pod ? " · " + pod : "") + (typeof ETAT !== "undefined" && ETAT.podium ? " › " + ETAT.podium : "") : v; } catch (e) { return "?"; }
  };
  function calmer(on) {
    try { if (on) { clearTimeout(F.retire); F.retire = 0; if (!F.calme && marque() && !jeuOuvert()) { F.calme = true; document.documentElement.classList.add("calme"); } }
      else if (F.calme) { F.calme = false; document.documentElement.classList.remove("calme"); } } catch (e) { }
  }
  function imageF(now) {
    F.raf = 0;
    try {
      if (F.der) { const d = now - F.der; if (d < 2000) { F.base = F.base ? F.base * .95 + Math.min(d, 100) * .05 : d;
        F.t += d / 1000; F.n++; if (d > Math.max(50, F.base * 1.7)) F.lent++; if (d > 250) F.gel++; } }
      F.der = now; if (F.on) F.raf = requestAnimationFrame(imageF);
    } catch (e) { F.on = false; }
  }
  function debut(quoi, ms) {
    try {
      if (document.hidden || jeuOuvert()) return;
      if (!F.on) { F.on = true; F.der = 0; F.t = 0; F.n = 0; F.lent = 0; F.gel = 0; F.quoi = quoi; F.deb = performance.now(); F.raf = requestAnimationFrame(imageF); }
      else if (quoi === "onglet") F.quoi = "onglet";
      calmer(true); clearTimeout(F.fin); F.fin = setTimeout(fin, ms);
    } catch (e) { }
  }
  function fin() {
    try {
      F.on = false; if (F.raf) cancelAnimationFrame(F.raf); F.raf = 0;
      F.retire = setTimeout(() => calmer(false), 400);
      if (F.n < 10) return;   // un geste trop court ne dit rien
      const pct = F.lent / F.n, fps = F.n / Math.max(.1, F.t), mauvais = pct > .2 || fps < 24 || F.gel >= 2;
      F.hist.push(mauvais); if (F.hist.length > 5) F.hist.shift();
      if (F.hist.filter(Boolean).length >= 3) { marquer(); F.hist.length = 0; }   // 3 gestes saccadés sur 5 : appareil « lent » pour 7 jours
      const ec = (F.quoi === "onglet" ? "onglet · " : "défilement · ") + endroit(), c = F.cumul[ec] = F.cumul[ec] || { t: 0, n: 0, lent: 0, gel: 0, g: 0 };
      c.t += F.t; c.n += F.n; c.lent += F.lent; c.gel += F.gel; c.g++;
      if (c.t >= 6 && (c.lent / c.n > .15 || c.n / c.t < 24 || c.gel >= 3)) {
        let anim = "?"; try { anim = document.getAnimations().filter(a => a.playState === "running").length; } catch (e) { }
        let tas = ""; try { if (performance.memory) tas = " · tas " + Math.round(performance.memory.usedJSHeapSize / 1048576) + " Mo"; } catch (e) { }
        signaler("lent", Math.round(c.n / c.t) + " images/s · " + Math.round(100 * c.lent / c.n) + " % de saccades · " + c.gel + " gel" + (c.gel > 1 ? "s" : "") + " sur " + Math.round(c.t) + " s (" + c.g + " gestes) · "
          + anim + " animations · ouverte depuis " + Math.round((Date.now() - F.ouvert) / 60000) + " min" + tas + " · mode fluide " + (marque() ? "actif" : "non"), ec, "lent|" + ec);
        delete F.cumul[ec];
      } else if (c.t >= 20) delete F.cumul[ec];   // assez de mesure sans souci : on repart de zéro
    } catch (e) { }
  }
  // v24.29 (Théo, 23/12/2026 : « le défilement des fois saccade ») : le contrôle complet une seule fois par geste ; ensuite, à chaque cran, on note juste l'heure
  F.vu = 0; F.garde = 0;
  const garder = () => { const r = F.vu + 350 - performance.now(); if (r > 20) { F.garde = setTimeout(garder, r); return; } F.garde = 0; debut("defilement", 0); };
  document.addEventListener("scroll", () => { F.vu = performance.now(); if (F.garde) return; debut("defilement", 60000); F.garde = setTimeout(garder, 350); }, { capture: true, passive: true });
  document.addEventListener("click", e => { try { if (e.target && e.target.closest && e.target.closest(ONGLETS)) debut("onglet", 1000); } catch (x) { } }, { capture: true, passive: true });

  /** 🗺️ v24.32 : le résultat de « Tester ma carte » (js/24-enquete.js) ; → true si le serveur l'a gardé */
  function essai(e) {
    if ((navigator.webdriver && !window.__MOUCHARD_TEST) || (typeof simulation === "function" && simulation()) || navigator.onLine === false) return Promise.resolve(false);
    const cle = localStorage.getItem("versus.cle"), url = typeof apiUrl === "function" ? apiUrl() : ""; if (!cle || !url) return Promise.resolve(false);
    return fetch(url, { method: "POST", body: JSON.stringify({ cle: cle, action: "bug", auto: true, version: (window.VERSUS_VERSION || {}).app || "", appareil: appareil(), items: [], essai: e }), keepalive: true }).then(x => x.json()).then(r => !!(r && r.ok && r.essai !== undefined)).catch(() => false);
  }
  window.Mouchard = { essai: essai, signaler: signaler, envoyer: envoyer, appareil: appareil, _P: P, _F: F, mesure: mesure, envoyerMesures: envoyerMesures, BORNES: BORNES, fluideActif: marque };
})();
