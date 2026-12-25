/* Versus · 🌀 LA GUERRE DES FAILLES : le calendrier de l'Avent de décembre 2027 (Théo, 08/12/2026 : taille complète, construit du plus simple au
   plus compliqué, publié petit à petit en APERÇU ADMIN, Théo valide au fur et à mesure ; visuel « Les Failles v2 » validé).
   ------------------------------------------------------------------------------------------------------------
   · 24 failles du 1er au 24 décembre 2027 ; chaque faille s'ouvre le jour même (le serveur tranche, heure de Paris), derrière : un monde et son défi.
     Chaque faille ouverte fissure le masque du Fléau (notre grand méchant, dessiné par nous) ; le 24, il se réveille (combat final, à construire).
   · Héros et décors ORIGINAUX, dessinés ici (aucun personnage, nom, logo ni costume d'un film ou d'une BD).
   · Ce fichier est chargé À LA DEMANDE (chargerFailles, js/34-failles-entree.js) : rien au démarrage de l'appli ; chez un joueur, seulement
     quand il touche la carte « 🌀 La guerre des Failles » (🎮 Jeux › Jouer, visible si FA_JOUEURS et en décembre 2027).
   · 25/12/2026 (Théo, vote de Noël) : décollage, marteau, écussons et soucoupe ne sont plus au calendrier (code gardé, en réserve) ; à leur place :
     détail, photo déchirée, étoiles, recouds la faille (js/45-failles-preferes.js, photos : js/44-failles-photos.js) ; la toile ouvre l'Avent.
   · Les jeux rejouables des étapes 1 et 2 sont des HABILLAGES des jeux de Noël 2026 (JEUX_AVENT, js/10-avent.js, jamais modifié) : même moteur
     (init, maj, toucher, même difficulté, même « toujours faisable »), nouveau dessin et nouveaux mots. Quatre jeux ont leur propre petit
     moteur reprenant celui de Noël : le poing (la course des bonshommes, autres mots), les écussons (memory à 8 paires au lieu de 6).
     Étape 3 (09/12/2026) : 8 habillages de plus (décollage = feux, sbire = renne, mondes = biscuits, lessive = chaussettes, compte = rennes,
     réacteurs = livraison, surf = luge, soucoupe = cheminées), moteurs de Noël inchangés.
     Retouches (Théo, 09/12/2026) : réacteurs qui accélèrent après 1 min, soucoupe plus douce au début (faReacMaj, faSoucMaj : 2027 seulement) ;
     case 22 « Suis la faille », variante plus dure de « Suis l'aurore » (bloc FAILLE-MOTEUR, trace rejouée par le serveur).
     Case 23 (09/12/2026) : 🧱 « La pluie de blocs », un jeu à nous (esquiver au doigt, ombres au sol, 3 vies, doux 20 s puis accélère ; faPluie…).
   · Anti-triche comme l'Avent 2026 (serveur app_scripts/versus/Failles.js) : jeton de départ au toucher de « Jouer », record envoyé avec sa
     durée, bornes et vitesse plausibles vérifiées au serveur. FA_JEUX_CASES = les jeux et leur case, les mêmes qu'au serveur (VS_FA_JEUX, testé).
   · Ouvert aux joueurs quand FA_JOUEURS = true (ouvert à tous, Théo 12/12/2026) ET en décembre 2027 seulement (faPourJoueurs). Avant : aperçu admin
     (double sécurité apercuAutorise + apercuVisible("failles")), toutes les failles construites jouables, rien n'est gardé ni envoyé.
   · 👑 Le Roi des Failles 2027 (Théo, 09/12/2026) : une course À PART, elle ne compte PAS au classement 🎮 des jeux de l'année. Figé par le serveur le
     25/12/2027 à 0 h 02 (RoiFailles.js) ; ses récompenses, les ⭐ et les objets du monde de décembre : js/3-podium.js (roiFailles, faFinaleReussie).
     🎁 « À gagner » (Théo : « à chaque fois qu'il y a quelque chose à gagner, tu le mets en flou ») : dans 🎮 Jeux › 🎖️ Butin › 🎁 Objets, flou tant que ce n'est pas gagné ; le calendrier n'en garde qu'une ligne (faHtmlButinLien).
   Tests : outils-tests/tavent2027.js, troi-failles.js ; serveur : app_scripts/outils/tester-failles.js, tester-roi-failles.js */
"use strict";
const FA = { debut: 20271201, fin: 20271231, derniere: 24 };
// FA_JOUEURS (le verrou des joueurs) vit dans js/34-failles-entree.js, chargé chez tout le monde : c'est lui qui montre la porte d'entrée (09/12/2026)
let FA_APERCU = false;
/** les jeux construits et leur case (le même tableau qu'au serveur, VS_FA_JEUX ; contrôlé par app_scripts/outils/tester-failles.js) */
// 25/12/2026 (Théo, après le vote de Noël) : la toile ouvre l'Avent ; detail, dechiree, etoiles et recoud (js/45-failles-preferes.js) remplacent marteau, écussons, soucoupe et le décollage, gardés EN RÉSERVE ici sans case
const FA_JEUX_CASES = { toile: 1, portails: 2, sbire: 3, mondes: 5, lessive: 6, detail: 7, compte: 9, reacteurs: 10, surf: 11, fragments: 13, poing: 14, dechiree: 15, etoiles: 17, gemme: 18, sequence: 19, recoud: 21, suisfaille: 22, pluie: 23 };
/** les jours des événements cosmiques (cadre or et rouge ; proposés 4 · 8 · 12 · 16 · 20, et le 24 : à confirmer par Théo) */
const FA_EVTS = [4, 8, 12, 16, 20];
/** le monde de chaque faille : [nom, couleur du filet] (toutes différentes) */
const FA_MONDES = [null, ["glace", "#6FD3FF"], ["désert", "#F5B041"], ["jungle", "#2FD06A"], ["néon", "#FF3DCB"], ["lave", "#FF4B1F"], ["océan", "#2E9BFF"],
  ["cosmos", "#B57BFF"], ["ville néon", "#FF5FD8"], ["marais", "#A6D83C"], ["cristal", "#7FFFE0"], ["braise", "#FF8A3D"], ["aurore", "#5CFFB0"],
  ["givre", "#CFEFFF"], ["corail", "#FF6F91"], ["sable rouge", "#E0703F"], ["orage", "#8FA0FF"], ["toxique", "#C6FF3A"], ["améthyste", "#D06BFF"],
  ["abysse", "#22D3D3"], ["soleil", "#FFE14A"], ["rouille", "#D08850"], ["plasma", "#FF7BF2"], ["émeraude", "#18D48A"], ["nuit polaire", "#6F8FFF"]];
/** l'ordre des 23 portails dans la grille (le 24 est à part, en bas) : celui de la maquette validée */
const FA_ORDRE = [7, 15, 1, 20, 11, 4, 18, 23, 9, 2, 13, 22, 5, 17, 10, 14, 8, 3, 19, 21, 12, 6, 16];
const FA_JEU_DU = Object.fromEntries(Object.entries(FA_JEUX_CASES).map(([id, n]) => [n, id]));

/* ---------- l'heure (celle du serveur dès qu'il a répondu, comme l'Avent et les petits jeux) ---------- */
function faNum() { try { if (typeof semNum === "function") return semNum(); } catch (e) { } return typeof aventNum === "function" ? aventNum() : 0; }
function faPeriode() { const n = faNum(); return n >= FA.debut && n <= FA.fin; }
function faJourDec() { return faPeriode() ? faNum() % 100 : 0; }
function faJour() { const j = faJourDec(); return j >= 1 && j <= FA.derniere ? j : 0; }
function faFige() { return faNum() > 20271224; }
function faApercu() { try { return FA_APERCU && apercuVisible("failles") && apercuAutorise(); } catch (e) { return false; } }
function faPourJoueurs() { return FA_JOUEURS === true && faPeriode(); }
function faLire(k, def) { try { const v = JSON.parse(stock.get(k) || "null"); return v && typeof v === "object" ? v : def; } catch (e) { return def; } }
function faOuvertes() { const l = (faLire("versus.faOuvertes", []) || []).filter(n => Number.isInteger(n) && n >= 1 && n <= 24);
  (FA_SRV && Array.isArray(FA_SRV.cases) ? FA_SRV.cases : []).forEach(n => { if (!l.includes(n)) l.push(n); }); return l; }
/** jouable : en aperçu, toute faille construite ; sinon la faille du jour, ou une faille déjà ouverte (rejouable jusqu'au 24) */
function faOuvrable(n) { return n >= 1 && n <= 24 && (faApercu() ? !!FA_JEU_DU[n] || (typeof faEvtPret === "function" && faEvtPret(n)) : faPeriode() && (n === faJour() || faOuvertes().includes(n))); }
function faManquee(n) { return !faApercu() && n >= 1 && n <= 24 && n < faJourDec() && !faOuvertes().includes(n); }
function faRecords() { return faLire("versus.faRecords", {}) || {}; }

/* ---------- le serveur (Failles.js) : jamais en aperçu ni en simulation ---------- */
let FA_SRV = null;
function faEnLigne() { try { return !faApercu() && !simulation() && faPourJoueurs() && SOURCE === "api"; } catch (e) { return false; } }
async function faCharger() {
  if (!faEnLigne()) return; let r = null; try { r = await posterAdmin({ action: "failles", op: "etat" }, 15000); } catch (e) { r = null; }
  if (r && r.ok && r.ouvert) { FA_SRV = r; faCalerRecords(r); faEnvoyerFile(); faRedessiner(); if (r.gagnants && typeof annoncerRoiFailles === "function") setTimeout(annoncerRoiFailles, 1500); }   // 👑 r.gagnants, r.finale : lus par faInfo (js/3-podium.js)
}
/** mes records = ceux du serveur (il tranche) */
function faCalerRecords(r) { if (!r || !r.mes) return; const R = faRecords(); Object.keys(r.mes).forEach(k => { if (FA_DEFS[k]) R[k] = r.mes[k]; }); stock.set("versus.faRecords", JSON.stringify(R)); }
function faRedessiner() { document.querySelectorAll(".fa-ov").forEach(o => { if (o.redessiner) o.redessiner(); }); document.querySelectorAll(".fa-case .fa-clas[data-jeu]").forEach(z => { z.innerHTML = faHtmlClassement(z.dataset.jeu); }); }
/** la faille du jour ouverte : le serveur la note (le jour même seulement) */
async function faNoterCase(n) {
  const l = faLire("versus.faOuvertes", []); if (!l.includes(n)) { l.push(n); stock.set("versus.faOuvertes", JSON.stringify(l)); }
  if (!faEnLigne()) return; let r = null; try { r = await posterAdmin({ action: "failles", op: "case", jour: n }, 15000); } catch (e) { r = null; }
  if (r && r.ok && r.ouvert !== false) { FA_SRV = r; faRedessiner(); if (r.accepte === false && r.message) try { toast(r.message); } catch (e) { } }
}
/** les records pas encore arrivés (pas de réseau à la fin de la partie) repartent tout seuls */
async function faEnvoyerFile() {
  const F = faLire("versus.faFile", {}); for (const id of Object.keys(F)) { const x = F[id]; if (!x || !FA_DEFS[id]) { delete F[id]; continue; }
    const r = await faPoster(id, x); if (r.ok || r.refus) delete F[id]; else break; }
  stock.set("versus.faFile", JSON.stringify(F));
}
async function faPoster(id, x) {
  let r = null; try { r = await posterAdmin(Object.assign({ action: "failles", op: "score", jeu: id, score: x.score, jeton: x.jeton, duree: x.duree }, x.trace ? { trace: x.trace } : {}), 20000); } catch (e) { r = null; }
  if (r && r.ok) { FA_SRV = r; faCalerRecords(r); faRedessiner(); return { ok: true, message: r.message }; }
  if (!r || r.erreur === "reseau" || r.erreur === "occupe" || !r.erreur) return { ok: false };
  try { if (window.Mouchard) Mouchard.signaler("refus", id + " · score " + x.score + (typeof x.duree === "number" ? " · partie " + Math.round(x.duree) + " s" : "") + " · refus « " + r.erreur + " » : " + String(r.message || "").slice(0, 200), "failles · " + id, "refus|fa|" + id + "|" + x.score + "|" + r.erreur); } catch (e) { }   // ⚖️ v24.32 : comme l'Avent 2026, l'admin le voit dans 🩺 Santé et peut l'accepter (serveur Arbitre.js)
  return { refus: true, message: r.message || "Score refusé par le serveur." };
}

/* ---------- 🎨 les dessins (canvas 320 × 400, tout à nous : formes simples, aucun flou ni ombre à chaque image) ---------- */
const FA_TOILES = {};
/** un fond fixe (dégradé, nébuleuses, étoiles) dessiné UNE fois hors écran, puis recopié à chaque image */
function faFondCache(k, dessin) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), cle = k + "@" + dpr; if (FA_TOILES[cle]) return FA_TOILES[cle];
  const cv = document.createElement("canvas"); cv.width = 320 * dpr; cv.height = 400 * dpr; const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); dessin(c); return (FA_TOILES[cle] = cv);
}
function faAlea(g) { let a = g >>> 0 || 1; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; }
function faCosmos(c, haut, bas, neb) {
  const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, haut); g.addColorStop(1, bas); c.fillStyle = g; c.fillRect(0, 0, 320, 400);
  (neb || []).forEach(([x, y, r, col]) => { const n = c.createRadialGradient(x, y, 0, x, y, r); n.addColorStop(0, col); n.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = n; c.fillRect(x - r, y - r, 2 * r, 2 * r); });
  const r = faAlea(77); for (let i = 0; i < 70; i++) { const x = r() * 320, y = r() * 400, s = .5 + r() * 1.2; c.globalAlpha = .35 + r() * .6; c.fillStyle = r() < .2 ? "#9AF0FF" : r() < .3 ? "#FFB8EE" : "#fff"; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
/** quelques étoiles qui scintillent par-dessus le fond (rien si « réduire les animations ») */
function faScintille(G, c) { if (reduit) return; const r = faAlea(5); for (let i = 0; i < 10; i++) { const x = r() * 320, y = r() * 300, p = r() * 6; c.globalAlpha = .25 + .55 * (.5 + .5 * Math.sin(G.horloge * 2.2 + p)); c.fillStyle = "#fff"; c.fillRect(x - .9, y - .9, 1.8, 1.8); } c.globalAlpha = 1; }
function faFond(G, c, k) {
  const F = {
    portails: () => faFondCache("portails", x => { faCosmos(x, "#12062E", "#2A0F4F", [[60, 60, 140, "rgba(255,61,203,.22)"], [270, 110, 120, "rgba(52,230,255,.16)"]]);
      const s = x.createLinearGradient(0, 140, 0, 400); s.addColorStop(0, "#2A1458"); s.addColorStop(1, "#140A30"); x.fillStyle = s; x.fillRect(0, 140, 320, 260);
      x.strokeStyle = "rgba(52,230,255,.22)"; x.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = 140 + Math.pow(i / 8, 1.8) * 260; x.beginPath(); x.moveTo(0, y); x.lineTo(320, y); x.stroke(); }
      for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(160 + i * 12, 140); x.lineTo(160 + i * 70, 400); x.stroke(); }
      x.strokeStyle = "rgba(255,61,203,.55)"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 140); x.lineTo(320, 140); x.stroke();
      // le fond des 6 portails (fixes) est dessiné une fois pour toutes : plus de dégradé recréé à chaque image (fluidité, Firefox Android)
      [[60, 200], [160, 200], [260, 200], [60, 320], [160, 320], [260, 320]].forEach(([px, py], i) => faPortailSol(x, px, py + 4, 46, 15, i, false)); }),
    fragments: () => faFondCache("fragments", x => { faCosmos(x, "#05030F", "#1A0830", [[160, 360, 220, "rgba(255,61,203,.18)"], [60, 80, 120, "rgba(110,60,220,.18)"]]); }),
    toile: () => faFondCache("toile", x => { faCosmos(x, "#1A0636", "#3A0B3E", [[160, 40, 160, "rgba(52,230,255,.14)"], [40, 300, 140, "rgba(255,61,203,.2)"]]);
      const r = faAlea(9); x.fillStyle = "#12042A"; for (let i = 0; i < 12; i++) { const w = 18 + r() * 22, h = 40 + r() * 110, px = i * 28 - 6; x.fillRect(px, 400 - h, w, h); }
      x.fillStyle = "rgba(52,230,255,.5)"; for (let i = 0; i < 60; i++) x.fillRect(r() * 320, 300 + r() * 100, 2, 2); }),
    poing: () => faFondCache("poing", x => { faCosmos(x, "#160A30", "#2B1450", [[280, 220, 160, "rgba(255,61,203,.2)"]]);
      x.fillStyle = "rgba(255,255,255,.05)"; x.fillRect(0, 100, 320, 250); }),
    ecussons: () => faFondCache("ecussons", x => { faCosmos(x, "#0E0826", "#22124A", [[160, 200, 220, "rgba(181,123,255,.16)"]]); }),
    gemme: () => faFondCache("gemme", x => { faCosmos(x, "#100726", "#2A0F48", [[160, 250, 170, "rgba(208,107,255,.22)"]]);
      x.fillStyle = "#3A2A5C"; x.fillRect(14, 268, 292, 14); x.fillStyle = "#5A4686"; x.fillRect(14, 266, 292, 4); x.fillStyle = "#24183C"; x.fillRect(30, 282, 12, 80); x.fillRect(278, 282, 12, 80); }),
    sequence: () => faFondCache("sequence", x => { faCosmos(x, "#03101C", "#0C2A3A", [[160, 110, 150, "rgba(34,211,211,.2)"]]); }),
    marteau: () => faFondCache("marteau", x => { faCosmos(x, "#1C0A14", "#3A1410", [[160, 420, 260, "rgba(255,120,40,.28)"], [250, 60, 110, "rgba(255,61,203,.14)"]]); })
  };
  c.drawImage((F[k] || FA_FONDS_PLUS[k])(), 0, 0, 320, 400); faScintille(G, c);
}
/** un portail ovale au sol : le bord arrière (avant ce qui en sort) ou le bord avant (après) */
function faPortailSol(c, x, y, rx, ry, phase, avant, t) {
  if (!avant) { const g = c.createRadialGradient(x, y, 2, x, y, rx); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.25, "#B57BFF"); g.addColorStop(.7, "#3A0F6E"); g.addColorStop(1, "#12062A");
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  c.lineWidth = 4; c.strokeStyle = avant ? "#34E6FF" : "#FF3DCB"; c.beginPath(); c.ellipse(x, y, rx, ry, 0, avant ? 0 : Math.PI, avant ? Math.PI : 2 * Math.PI); c.stroke();
  if (avant && !reduit) { c.strokeStyle = "rgba(255,201,74,.9)"; c.lineWidth = 2; const a = (t || 0) * 2 + phase; c.beginPath(); c.ellipse(x, y, rx + 4, ry + 3, 0, a, a + .9); c.stroke(); }
}
/** 👾 un intrus d'un autre monde : corps d'ombre violet, cornes, un grand œil jaune, sourire pointu */
function faIntrus(c, x, y, s, k) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#FF3DCB"; c.beginPath(); c.moveTo(-14, -14); c.lineTo(-20, -30); c.lineTo(-6, -19); c.moveTo(14, -14); c.lineTo(20, -30); c.lineTo(6, -19); c.fill();
  c.fillStyle = k % 2 ? "#5B2A9E" : "#4A1F86"; c.beginPath(); c.ellipse(0, 0, 19, 22, 0, 0, 7); c.fill();
  c.fillStyle = "#7A45C8"; c.beginPath(); c.ellipse(0, 9, 11, 10, 0, 0, 7); c.fill();
  c.strokeStyle = "#2A0F55"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-17, 4); c.lineTo(-26, -6); c.moveTo(17, 4); c.lineTo(26, -6); c.stroke();
  c.fillStyle = "#FFE14A"; c.beginPath(); c.ellipse(0, -6, 9, 8, 0, 0, 7); c.fill();
  c.fillStyle = "#1A0A2E"; c.beginPath(); c.ellipse(0, -6, 2.2, 6, 0, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-8, 8); for (let i = 0; i < 4; i++) { c.lineTo(-6 + i * 4, 13); c.lineTo(-4 + i * 4, 8); } c.closePath(); c.fill();
  c.restore();
}
/** 🐈 le chat de la passeuse de portails (ne jamais le toucher) : tête ronde orange, oreilles, museau blanc, yeux verts */
function faChat(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#F08A2C"; c.beginPath(); c.moveTo(-16, -8); c.lineTo(-14, -28); c.lineTo(-3, -16); c.moveTo(16, -8); c.lineTo(14, -28); c.lineTo(3, -16); c.fill();
  c.beginPath(); c.ellipse(0, -2, 19, 17, 0, 0, 7); c.fill();
  c.fillStyle = "#FFC2D6"; c.beginPath(); c.moveTo(-12, -14); c.lineTo(-12, -23); c.lineTo(-6, -15); c.moveTo(12, -14); c.lineTo(12, -23); c.lineTo(6, -15); c.fill();
  c.fillStyle = "#C25E12"; c.fillRect(-3, -18, 2, 7); c.fillRect(1, -18, 2, 7);
  c.fillStyle = "#FFF4E6"; c.beginPath(); c.ellipse(0, 7, 10, 7, 0, 0, 7); c.fill();
  c.fillStyle = "#2EC46B"; c.beginPath(); c.ellipse(-7, -4, 3.4, 4.2, 0, 0, 7); c.ellipse(7, -4, 3.4, 4.2, 0, 0, 7); c.fill();
  c.fillStyle = "#111"; c.fillRect(-7.6, -7, 1.4, 6); c.fillRect(6.4, -7, 1.4, 6);
  c.fillStyle = "#FF6F91"; c.beginPath(); c.moveTo(-2.5, 3); c.lineTo(2.5, 3); c.lineTo(0, 6); c.fill();
  c.strokeStyle = "rgba(60,30,10,.7)"; c.lineWidth = 1; c.beginPath(); [-1, 1].forEach(d => { c.moveTo(d * 6, 6); c.lineTo(d * 20, 3); c.moveTo(d * 6, 8); c.lineTo(d * 20, 9); }); c.stroke();
  c.restore();
}
/** 💠 un fragment de monde (cristal à facettes) ; col = une des 3 couleurs */
const FA_CRISTAUX = [["#34E6FF", "#B6F7FF", "#0A6F8A"], ["#FF3DCB", "#FFB8EE", "#8A0F68"], ["#B57BFF", "#E2CCFF", "#4A2390"]];
function faCristal(c, x, y, r, k, a) {
  const C = FA_CRISTAUX[k % 3]; c.save(); c.translate(x, y); c.rotate(a || 0);
  c.globalAlpha = .28; c.fillStyle = C[0]; c.beginPath(); c.arc(0, 0, r * 1.45, 0, 7); c.fill(); c.globalAlpha = 1;
  c.fillStyle = C[0]; c.beginPath(); c.moveTo(0, -r * 1.15); c.lineTo(r * .75, 0); c.lineTo(0, r * 1.15); c.lineTo(-r * .75, 0); c.closePath(); c.fill();
  c.fillStyle = C[1]; c.beginPath(); c.moveTo(0, -r * 1.15); c.lineTo(r * .75, 0); c.lineTo(0, -r * .1); c.closePath(); c.fill();
  c.fillStyle = C[2]; c.beginPath(); c.moveTo(0, r * 1.15); c.lineTo(-r * .75, 0); c.lineTo(0, r * .1); c.closePath(); c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -r * 1.15); c.lineTo(r * .75, 0); c.lineTo(0, r * 1.15); c.lineTo(-r * .75, 0); c.closePath(); c.stroke();
  c.restore();
}
/** 👻 un fragment effacé (variante) : juste un reflet qui tremble, là où il est */
function faCristalFantome(c, f) { c.globalAlpha = .18; c.strokeStyle = "#E2CCFF"; c.lineWidth = 1.5; c.beginPath(); c.arc(f.x, f.y, f.r + 2, 0, 7); c.stroke(); c.globalAlpha = 1; }
/** ⭐ une étoile d'or (vaut 3) */
function faEtoile(c, x, y, r, a) {
  c.save(); c.translate(x, y); c.rotate(a || 0);
  c.globalAlpha = .3; c.fillStyle = "#FFC94A"; c.beginPath(); c.arc(0, 0, r * 1.5, 0, 7); c.fill(); c.globalAlpha = 1;
  c.fillStyle = "#FFC94A"; c.strokeStyle = "#FFF4C2"; c.lineWidth = 1.6; c.beginPath();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .48 : r * 1.12, t = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } c.closePath(); c.fill(); c.stroke();
  c.restore();
  c.fillStyle = "#7A4A00"; c.font = "900 " + Math.round(r * .9) + "px Saira, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("3", x, y + 1);
}
/** 💣 une bombe du Fléau : sphère noire, cœur rouge, mèche qui crépite */
function faBombe(c, x, y, r, t) {
  c.fillStyle = "#16101F"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = "#FF3B4E"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.fillStyle = "#FF3B4E"; c.beginPath(); c.moveTo(x - 4, y - 2); c.lineTo(x + 4, y - 2); c.lineTo(x, y + 5); c.closePath(); c.fill();
  c.strokeStyle = "#C9A86A"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + r * .6, y - r * .7); c.quadraticCurveTo(x + r, y - r * 1.4, x + r * 1.3, y - r * 1.2); c.stroke();
  c.fillStyle = (Math.floor((t || 0) * 12) % 2) ? "#FFE14A" : "#FF8A3D"; c.beginPath(); c.arc(x + r * 1.3, y - r * 1.2, 3, 0, 7); c.fill();
}
/** 🛡️ un écusson de héros (memory) : 8 symboles et 8 couleurs, jamais la couleur seule (daltoniens : la forme change aussi) */
const FA_ECUS = [["#4C9AFF", "étoile"], ["#FF8A3D", "marteau"], ["#B57BFF", "toile"], ["#E63946", "poing"], ["#2FD3FF", "spirale"], ["#F4B400", "éclair"], ["#FF4FC8", "flamme"], ["#2EC46B", "aile"]];
function faEcusson(c, x, y, s, k) {
  const [col] = FA_ECUS[k]; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col; c.strokeStyle = "#12062A"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-22, -24); c.lineTo(22, -24); c.lineTo(22, 2); c.quadraticCurveTo(20, 20, 0, 28); c.quadraticCurveTo(-20, 20, -22, 2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(-20, -22, 40, 8);
  c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineWidth = 3.4; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
  if (k === 0) { for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, t = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(t) * r, Math.sin(t) * r + 2); } c.closePath(); c.fill(); }
  else if (k === 1) { c.fillRect(-11, -10, 22, 9); c.fillRect(-2, -2, 4, 18); }
  else if (k === 2) { c.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; c.moveTo(0, 2); c.lineTo(Math.cos(t) * 13, Math.sin(t) * 13 + 2); } c.stroke(); c.beginPath(); c.arc(0, 2, 6, 0, 7); c.moveTo(11, 2); c.arc(0, 2, 11, 0, 7); c.stroke(); }
  else if (k === 3) { if (c.roundRect) c.roundRect(-10, -8, 20, 18, 5); else c.rect(-10, -8, 20, 18); c.fill(); c.fillStyle = col; c.fillRect(-9, -2, 18, 1.6); c.fillRect(-3, -8, 1.6, 6); c.fillRect(3, -8, 1.6, 6); }
  else if (k === 4) { c.lineWidth = 3; c.arc(0, 2, 2, 0, 7); for (let a = 0; a < 12; a += .3) c.lineTo(Math.cos(a) * a, Math.sin(a) * a + 2); c.stroke(); }
  else if (k === 5) { c.moveTo(3, -14); c.lineTo(-8, 4); c.lineTo(0, 4); c.lineTo(-3, 18); c.lineTo(9, -2); c.lineTo(1, -2); c.closePath(); c.fill(); }
  else if (k === 6) { c.moveTo(0, -14); c.quadraticCurveTo(12, 0, 7, 12); c.quadraticCurveTo(0, 18, -7, 12); c.quadraticCurveTo(-12, 0, 0, -14); c.fill(); }
  else { c.moveTo(-12, 10); c.quadraticCurveTo(-8, -12, 12, -12); c.quadraticCurveTo(4, -6, 8, -2); c.quadraticCurveTo(0, 0, 4, 4); c.quadraticCurveTo(-4, 6, -12, 10); c.fill(); }
  c.restore();
}
/** ⛑️ un casque de héros (gemme) : tous pareils (la couleur ne trahit jamais la réponse) */
function faCasque(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#5B4B8A"; c.strokeStyle = "#1A1033"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-32, 16); c.lineTo(-32, -6); c.quadraticCurveTo(-30, -42, 0, -44); c.quadraticCurveTo(30, -42, 32, -6); c.lineTo(32, 16); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#7C6AB5"; c.beginPath(); c.moveTo(-4, -44); c.lineTo(4, -44); c.lineTo(3, -54); c.lineTo(-3, -54); c.closePath(); c.fill();
  c.fillStyle = "#1A1033"; c.fillRect(-26, -12, 52, 11);
  c.fillStyle = "#34E6FF"; c.fillRect(-22, -9, 44, 5);
  c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(-14, -28, 8, 5, -.5, 0, 7); c.fill();
  c.fillStyle = "#FFC94A"; c.fillRect(-32, 10, 64, 6);
  c.restore();
}
/** 💎 la gemme */
function faGemme(c, x, y, r) {
  c.globalAlpha = .35; c.fillStyle = "#FF8AE0"; c.beginPath(); c.arc(x, y, r * 1.5, 0, 7); c.fill(); c.globalAlpha = 1;
  c.fillStyle = "#FF3DCB"; c.beginPath(); c.moveTo(x - r, y - r * .3); c.lineTo(x - r * .5, y - r * .8); c.lineTo(x + r * .5, y - r * .8); c.lineTo(x + r, y - r * .3); c.lineTo(x, y + r); c.closePath(); c.fill();
  c.fillStyle = "#FFB8EE"; c.beginPath(); c.moveTo(x - r * .5, y - r * .8); c.lineTo(x + r * .5, y - r * .8); c.lineTo(x + r * .3, y - r * .3); c.lineTo(x - r * .3, y - r * .3); c.closePath(); c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - r, y - r * .3); c.lineTo(x + r, y - r * .3); c.moveTo(x - r * .3, y - r * .3); c.lineTo(x, y + r); c.lineTo(x + r * .3, y - r * .3); c.stroke();
}
/** 🦸 un héros vu de profil (poing géant) : tête, cape, bras tendu jusqu'au poing en x ; col = sa couleur */
function faHeros(c, y, x, col, s, moi) {
  const hx = 22; c.lineCap = "round";
  c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 10 * s; c.beginPath(); c.moveTo(hx + 6, y + 2); c.lineTo(x - 8, y + 2); c.stroke();
  c.strokeStyle = col; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(hx + 6, y); c.lineTo(x - 8, y); c.stroke();
  c.fillStyle = "#1A1033"; c.beginPath(); c.moveTo(hx - 4, y - 6 * s); c.lineTo(hx - 16 * s, y + 18 * s); c.lineTo(hx + 8, y + 14 * s); c.closePath(); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(hx, y + 4 * s, 9 * s, 13 * s, 0, 0, 7); c.fill();
  c.fillStyle = "#F2D0B0"; c.beginPath(); c.arc(hx, y - 14 * s, 8 * s, 0, 7); c.fill();
  c.fillStyle = col; c.fillRect(hx - 8 * s, y - 17 * s, 16 * s, 5 * s);
  const fs = (moi ? 15 : 12) * s; c.fillStyle = col; c.strokeStyle = "#12062A"; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(x - fs, y - fs * .85, fs * 2, fs * 1.7, fs * .5); else c.rect(x - fs, y - fs * .85, fs * 2, fs * 1.7); c.fill(); c.stroke();
  c.strokeStyle = "rgba(18,6,42,.7)"; c.lineWidth = 1.5; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(x + fs * .55, y + i * fs * .45); c.lineTo(x + fs, y + i * fs * .45); } c.stroke();
}
/** 🔶 la plaque forgée (marteau) : métal, bord chaud */
function faPlaque(c, x, y, w, h, chaud, k) {
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, chaud ? "#FFB347" : k % 2 ? "#8E97B5" : "#A9B2CF"); g.addColorStop(1, chaud ? "#D2461E" : k % 2 ? "#4D5578" : "#5E6790");
  c.fillStyle = g; avRond(c, x - w / 2, y - h / 2, w, h, 4); c.fill();
  c.strokeStyle = chaud ? "#FFE0A0" : "#1A1430"; c.lineWidth = 1.5; avRond(c, x - w / 2, y - h / 2, w, h, 4); c.stroke();
  if (!chaud) { c.fillStyle = "rgba(255,170,80,.55)"; c.fillRect(x - w / 2 + 2, y - h / 2 + 1, w - 4, 2); }
  if (w > 26) { c.fillStyle = chaud ? "#7A2A0A" : "#2A2F4A"; [-1, 1].forEach(d => { c.beginPath(); c.arc(x + d * (w / 2 - 8), y, 2.2, 0, 7); c.fill(); }); }
}
/** 🔨 le marteau de la forgeronne qui frappe (en haut à droite de la plaque) */
function faMarteauFrappe(c, x, y, f) {
  c.save(); c.translate(x + 26, y - 20); c.rotate(-.9 + f * 1.1);
  c.fillStyle = "#8A5A2B"; c.fillRect(-3, -4, 6, 46);
  c.fillStyle = "#C9D2E6"; c.strokeStyle = "#1A1430"; c.lineWidth = 2; avRond(c, -16, -18, 32, 16, 3); c.fill(); c.stroke();
  c.restore();
}

/* ---------- 🎮 les 8 jeux (étapes 1 et 2 du plan) ---------- */
/** le poing géant : la course des bonshommes de Noël (même rythme : un doigt à la fois, 0,06 s entre deux touchers, 30 touchers), autres mots */
function faPoingInit(G) { G.s.b = [0, 1, 2].map(() => ({ d: 0, v: 44 + Math.random() * 14 })); G.s.d = 0; G.s.arr = 0; }
function faPoingMaj(G, dt) { const S = G.s; S.b.forEach(b => { if (b.d < 250) { b.d += b.v * dt * (.8 + Math.random() * .4); if (b.d >= 250) S.arr++; } }); if (S.pouf > 0) S.pouf -= dt;
  if (avChrono(G) > 30) { G.score = 30; G.msg = "Les autres héros t'attendent encore au mur !"; G.finir(); } }
function faPoingToucher(G, x, y, t) { if (t !== "down") return; const S = G.s, mt = performance.now();
  if (S.der && G.t - S.der.t < AV_BONS_ECART && mt - S.der.r < AV_BONS_ECART * 1000) return;
  S.der = { t: G.t, r: mt }; S.d = Math.min(250, S.d + 8.5); S.pouf = .12;
  if (S.d >= 250) { const place = S.arr + 1; G.score = avChrono(G); G.msg = place === 1 ? "🥇 Ton poing brise le mur le premier !" : place + "e sur 4 : les autres héros ont frappé avant toi."; G.son("ok"); avEclats(G, 290, 318, "#FF8AE0"); G.finir(); } }
/** les écussons : le memory de Noël, à 8 paires (4 × 4) */
function faEcuInit(G) { G.s.k = avMelange([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]).map(id => ({ id, vu: false, ok: false })); G.s.sel = []; G.s.att = 0; }
function faEcuMaj(G, dt) { const S = G.s; G.score = avChrono(G); if (S.att > 0) { S.att -= dt; if (S.att <= 0) { S.sel.forEach(i => S.k[i].vu = false); S.sel = []; } } }
const FA_ECU = { x0: 10, y0: 58, w: 70, h: 78, gx: 6, gy: 8, att: .45 };   // ⚖️ 16/12/2026 : deux cartes ratées se referment en 0,45 s (0,7 à Noël) : 8 paires au lieu de 6, durée calée sur le memory de Noël (outils-tests/tfailles-equilibre.js)
function faEcuCase(x, y) { const E = FA_ECU, i = Math.floor((x - E.x0 + E.gx / 2) / (E.w + E.gx)), j = Math.floor((y - E.y0 + E.gy / 2) / (E.h + E.gy)); return i < 0 || i > 3 || j < 0 || j > 3 ? -1 : j * 4 + i; }
function faEcuToucher(G, x, y, t) { if (t !== "down") return; const S = G.s; if (S.att > 0 || S.sel.length >= 2) return;
  const n = faEcuCase(x, y), k = S.k[n]; if (!k || k.vu || k.ok) return; k.vu = true; S.sel.push(n); G.son("pop");
  if (S.sel.length === 2) { const [a, b] = S.sel.map(z => S.k[z]);
    if (a.id === b.id) { a.ok = b.ok = true; S.sel = []; G.son("ok"); if (S.k.every(z => z.ok)) { G.score = avChrono(G); G.finir(); } } else S.att = FA_ECU.att; } }

const FA_FMT_S = s => s.toFixed(1).replace(".", ",") + " s";
/* ---------- 🌪️ la tempête (15/12/2026, Théo : « corrige 2027 » : aucun jeu sans fin, même pour un joueur sans faute) ----------
   Dans les jeux qui restaient « toujours faisables » sans jamais durcir au-delà (portails, sbire, mondes, lessive, réacteurs, toile, pluie), rien ne
   change avant 2 min 30 ; ensuite, en 3 minutes, la garantie « faisable par un humain » se resserre doucement : le temps pour voir passe de 0,25 à
   0,15 s et le temps entre deux gestes de 0,18 à 0,12 s (ce qui laisse tomber les objets plus vite : toile 760 → 1 064 px/s, mondes 807 → 1 256 px/s),
   le temps par grille (sbire) ou par fil (lessive) raccourcit de 30 % ; les réacteurs et la pluie accélèrent encore de +1 px/s chaque seconde.
   Toujours faisable par un très bon humain ; même le meilleur finit par tomber, vers 4 à 5 min. Les jeux de Noël 2026 ne changent pas : les réglages
   communs (js/10-avent.js : AV_REACTION, AV_GESTE, AV_CAD_VMAX, AV_BISC_VMAX, AV_TEMPS_F) ne sont modifiés que pendant un pas de ces jeux, puis remis. */
const FA_TEM = { t0: 150, d: 180 }, FA_TEMPETE = ["portails", "sbire", "mondes", "lessive", "reacteurs", "toile", "etoiles", "pluie"];
/** la force de la tempête au temps t (s) : 0 jusqu'à 2 min 30, puis elle monte doucement (au carré), jusqu'à 1 à 5 min 30 */
function faTem(t) { if (t <= FA_TEM.t0) return 0; const u = Math.min(1, (t - FA_TEM.t0) / FA_TEM.d); return u * u; }   // tout doux au début (au carré)
/** f() joué avec les réglages de la tempête au temps t, remis à ceux de Noël juste après (même en cas d'erreur) */
function faTempete(t, f) { const k = faTem(t); if (!k) return f();
  AV_REACTION = .25 - .1 * k; AV_GESTE = .18 - .06 * k; AV_CAD_VMAX = 266 / (.35 - .1 * k); AV_BISC_VMAX = 226 / (.28 - .1 * k); AV_TEMPS_F = 1 - .3 * k;
  try { return f(); } finally { AV_REACTION = .25; AV_GESTE = .18; AV_CAD_VMAX = 760; AV_BISC_VMAX = 226 / .28; AV_TEMPS_F = 1; } }
/** 🌀 les portails : le moteur des boules de neige de Noël 2026 (même parcours, même garantie « toujours faisable »), mais qui ne plafonne plus après
 *  1 min (08/12/2026, coordination : un bon joueur doit finir par perdre, vers 1 min 30 - 2 min 30) : les intrus restent de moins en moins longtemps
 *  dehors et sortent de plus en plus souvent. Avant 60 s : exactement le jeu de Noël. Un intrus n'est lancé que s'il reste touchable par un humain
 *  parfait (0,25 s pour voir, un geste par 0,18 s ; avFile) : sinon c'est le chat. L'Avent 2026 (JEUX_AVENT.boules) ne change pas. */
const FA_PORT = { t0: 60, vieMin: .4, vieK: .006, gapMin: .26, gapK: .004 };
function faPortVie(tn) { return tn < FA_PORT.t0 ? Math.max(.6, 1.4 - tn * .012) : Math.max(FA_PORT.vieMin - .1 * faTem(tn), .68 - (tn - FA_PORT.t0) * FA_PORT.vieK); }   // 🌪️ tempête : 0,4 → 0,3 s
function faPortEcart(tn) { return tn < FA_PORT.t0 ? .4 : Math.max(FA_PORT.gapMin - .06 * faTem(tn), .4 - (tn - FA_PORT.t0) * FA_PORT.gapK); }   // 🌪️ tempête : 0,26 → 0,2 s
function faPortailsMaj(G, dt) { const S = G.s; S.p -= dt;
  S.tr.forEach(t => { if (!t.type) return; t.vie -= dt; t.h = avBorne(t.vie > .15 ? t.h + dt * 6 : t.h - dt * 6, 0, 1);
    if (t.vie <= 1e-6) { if (t.type === "lutin" && !t.touche) G.perdre(true); t.type = ""; } });
  while (S.p <= 0) { const tn = G.t + S.p, libres = S.tr.filter(t => !t.type && !(t.res + .45 > tn + 1e-6));
    if (libres.length) { const t = libres[Math.floor(G.rp() * libres.length)], vie = faPortVie(tn); let type = G.rp() < Math.min(.6, .2 + tn * .001) ? "renne" : "lutin";
      if (type === "lutin" && (tn - (S.dl ?? -9) < faPortEcart(tn) || !avFile(S.pl, tn, [tn + .05 + AV_REACTION, tn + vie - .04]))) type = "renne";
      if (type === "lutin") S.dl = tn;
      t.type = type; t.res = tn + vie; t.vie = t.res - G.t; t.t0 = tn; t.h = 0; t.touche = false; }
    S.p += Math.max(tn < FA_PORT.t0 ? .3 : .24 - .06 * faTem(tn), (tn < FA_PORT.t0 ? .8 - tn * .011 : .3 - (tn - FA_PORT.t0) * .0006)) * (.75 + G.rp() * .5); }
  S.spl.forEach(s => s.v -= dt); S.spl = S.spl.filter(s => s.v > 0); }
const FA_DEFS = {
  portails: { base: "boules", nom: "Les portails", ico: "🌀", unite: "intrus", fmt: v => Math.round(v) + " intrus", vies: true, parcours: true, monde: 2,
    regle: "Touche les intrus qui sortent des portails, jamais le chat.",
    maj: faPortailsMaj,
    aide: "Touche les intrus avant qu'ils ne repartent. 3 vies : un intrus qui s'échappe ou le chat touché en coûte une. Ça accélère !",
    dessin(G, c, dt) { const S = G.s; faFond(G, c, "portails");
      S.tr.forEach((t, i) => {
        if (t.type) { c.save(); c.beginPath(); c.rect(t.x - 50, t.y - 96, 100, 100); c.clip(); const yy = t.y + 30 - t.h * 58;
          if (t.type === "lutin") faIntrus(c, t.x, yy, 1.25, i); else faChat(c, t.x, yy + 4, 1.2); c.restore(); }
        faPortailSol(c, t.x, t.y + 4, 46, 15, i, true, G.horloge); });
      S.spl.forEach(s => { c.globalAlpha = Math.min(1, s.v * 2.5); c.strokeStyle = "#B6F7FF"; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * .785; c.moveTo(s.x + Math.cos(a) * 6, s.y + Math.sin(a) * 6); c.lineTo(s.x + Math.cos(a) * (14 + (.4 - s.v) * 30), s.y + Math.sin(a) * (14 + (.4 - s.v) * 30)); } c.stroke(); c.globalAlpha = 1; });
      avTexte(c, "Touche les intrus · jamais le chat 🐈", 160, 124, 13, "rgba(255,255,255,.88)"); } },
  marteau: { base: "pile", nom: "Le marteau de la forgeronne", ico: "🔨", unite: "plaques", monde: 7,
    regle: "Touche pour fixer la plaque qui glisse : ce qui dépasse est tranché.",
    aide: "Touche au bon moment : la forgeronne fixe la plaque sur la tour. Ce qui dépasse tombe : monte la tour le plus haut possible !",
    toucher(G, x, y, t) { const n = G.s.p.length; JEUX_AVENT.pile.toucher(G, x, y, t); if (t === "down" && G.s.p.length > n) { const b = G.s.p[G.s.p.length - 1]; G.s.coup = { x: b.x + b.w / 2, y: G.H - 44 + G.s.cam - (G.s.p.length - 1) * 26, v: .22 }; avEclats(G, b.x, G.H - 44 + G.s.cam - (G.s.p.length - 1) * 26 - 12, "#FFB347"); } },
    dessin(G, c, dt) { const S = G.s, base = G.H - 44 + S.cam; faFond(G, c, "marteau");
      c.fillStyle = "#2A1A20"; c.fillRect(70, base + 12, 180, 40); c.fillStyle = "#3D2630"; c.fillRect(56, base + 8, 208, 8);
      S.p.forEach((b, i) => faPlaque(c, b.x, base - i * 26, b.w, 24, false, i));
      if (!G.fin) faPlaque(c, S.c.x, base - S.p.length * 26 - 34, S.c.w, 24, true, 0);
      S.ch.forEach(o => faPlaque(c, o.x, o.y, o.w, 24, false, 1));
      if (S.coup && S.coup.v > 0) { S.coup.v -= dt; faMarteauFrappe(c, S.coup.x, S.coup.y, Math.min(1, (.22 - S.coup.v) / .08)); }
      avMajEclats(G, c, dt); } },
  fragments: { base: "flocons", nom: "Les fragments du multivers", ico: "💠", unite: "fragments", vies: true, parcours: true, monde: 13,
    regle: "Touche les fragments avant qu'ils ne tombent dans la faille ; les étoiles d'or valent 3.",
    aide: "Le multivers se brise : touche les fragments avant la faille du bas. Étoile d'or = 3 points. 3 vies : chaque fragment perdu en coûte une.",
    dessin(G, c, dt) { faFond(G, c, "fragments");
      const y = G.H - 26; c.strokeStyle = "rgba(255,61,203,.45)"; c.lineWidth = 9; c.beginPath(); c.moveTo(0, y + 6); for (let x = 0; x <= 320; x += 20) c.lineTo(x, y + 6 + ((x / 20) % 2 ? -5 : 5)); c.stroke();
      c.strokeStyle = "#FFE0F7"; c.lineWidth = 2; c.stroke();
      G.s.f.forEach(f => faVarCache(G, f) ? (reduit ? 0 : faCristalFantome(c, f)) : f.or ? faEtoile(c, f.x, f.y, f.r + 2, reduit ? 0 : G.t * .8 + f.w) : faCristal(c, f.x, f.y, f.r, Math.floor(f.w * 10), reduit ? 0 : Math.sin(G.t * 2 + f.w) * .3));
      avMajEclats(G, c, dt); } },
  poing: { nom: "Le poing géant", ico: "👊", unite: "s", bas: true, chrono: true, fmt: FA_FMT_S, unDoigt: true, monde: 14,
    regle: "Tapote le plus vite possible : ton poing doit briser le mur avant ceux des 3 autres héros.",
    aide: "Tapote l'écran le plus vite possible : ton poing géant (en bas, à ta couleur) avance à chaque toucher. Un doigt à la fois.",
    init: faPoingInit, maj: faPoingMaj, toucher: faPoingToucher,
    dessin(G, c) { const S = G.s; faFond(G, c, "poing");
      for (let i = 0; i < 4; i++) { c.strokeStyle = "rgba(255,255,255,.18)"; c.setLineDash([6, 6]); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 152 + i * 62); c.lineTo(G.W, 152 + i * 62); c.stroke(); c.setLineDash([]); }
      c.fillStyle = "rgba(52,230,255,.12)"; c.fillRect(0, 290, 320, 56);
      const fend = S.d >= 250 || (G.fin && S.d >= 250);
      for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#B57BFF" : "#7A3FD0"; c.beginPath(); c.moveTo(290, 100 + i * 31); c.lineTo(306, 104 + i * 31); c.lineTo(304, 131 + i * 31); c.lineTo(288, 127 + i * 31); c.closePath(); c.fill(); }
      c.strokeStyle = "#E2CCFF"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(297, 100); c.lineTo(297, 348); c.stroke();
      if (fend) { c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(296, 300); c.lineTo(286, 318); c.lineTo(300, 330); c.moveTo(296, 318); c.lineTo(310, 308); c.stroke(); }
      const COUL = ["#F4B400", "#2FD3FF", "#2EC46B"];
      S.b.forEach((b, i) => faHeros(c, 128 + i * 62, 40 + Math.min(250, b.d), COUL[i], .9, false));
      faHeros(c, 318, 40 + S.d + (S.pouf > 0 && !reduit ? 3 : 0), G.couleur, 1.15, true);
      avTexte(c, "toi", 24, 350, 12, "#fff"); avTexte(c, "MUR", 297, 90, 12, "#E2CCFF"); } },
  ecussons: { nom: "Le memory des écussons", ico: "🃏", unite: "s", bas: true, chrono: true, fmt: FA_FMT_S, monde: 15,
    regle: "Retrouve les 8 paires d'écussons de nos héros, le plus vite possible.",
    aide: "Retourne deux cartes à la fois et retrouve les 8 paires d'écussons. Le chrono compte : le plus rapide gagne.",
    init: faEcuInit, maj: faEcuMaj, toucher: faEcuToucher,
    dessin(G, c) { const S = G.s, E = FA_ECU; faFond(G, c, "ecussons");
      S.k.forEach((k, n) => { const x = E.x0 + (n % 4) * (E.w + E.gx), y = E.y0 + Math.floor(n / 4) * (E.h + E.gy);
        if (k.ok) { c.fillStyle = "rgba(255,255,255,.07)"; avRond(c, x, y, E.w, E.h, 10); c.fill(); c.globalAlpha = .45; faEcusson(c, x + E.w / 2, y + E.h / 2 - 2, .95, k.id); c.globalAlpha = 1; return; }
        if (k.vu) { c.fillStyle = "#F4EEFF"; avRond(c, x, y, E.w, E.h, 10); c.fill(); faEcusson(c, x + E.w / 2, y + E.h / 2 - 2, 1.05, k.id); return; }
        c.fillStyle = "#3A1F70"; avRond(c, x, y, E.w, E.h, 10); c.fill(); c.strokeStyle = "#FFC94A"; c.lineWidth = 2; avRond(c, x + 4, y + 4, E.w - 8, E.h - 8, 7); c.stroke();
        c.strokeStyle = "rgba(52,230,255,.75)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x + E.w / 2, y + E.h / 2, 16, 20, 0, 0, 7); c.stroke();
        c.strokeStyle = "rgba(255,61,203,.75)"; c.beginPath(); c.ellipse(x + E.w / 2, y + E.h / 2, 9, 12, 0, 0, 7); c.stroke(); }); } },
  gemme: { base: "gobelets", nom: "Où est la gemme ?", ico: "💎", unite: "manches", manches: true, pasMax: .034, monde: 18, exemple: [1499512, 1199468, 799601],   // ⏱️ 15/12/2026 : comme les gobelets, manches puis temps de réponse : 14 · 11 · 7 manches
    fmt: v => avRenFmt(v), court: v => avRenCourt(v), clas: v => avRenClas(v), hud: G => avGobHud(G),
    regle: "Suis des yeux la gemme cachée sous un casque, puis touche le bon casque.",
    aide: "Une gemme se cache sous un casque, puis les casques se mélangent : suis-la des yeux et touche le bon. De plus en plus de casques, de plus en plus vite. À égalité de manches, le plus rapide à répondre passe devant.",
    dessin(G, c) { const S = G.s, P = avGobPlaces(S.N); faFond(G, c, "gemme");
      avGobEtat(S).forEach(({ i, x, y }) => { let lev = 0;
        if (S.ph === "montre" || (S.ph === "rep" && (i === S.cad || i === S.choix))) lev = 46;
        if (i === S.cad && lev) faGemme(c, x, 252, 15);
        if (faVarCasques(G)) { if (!reduit) { c.globalAlpha = .35; c.strokeStyle = "#B57BFF"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 12, 26 * P.s / .9, 30 * P.s / .9, 0, 0, 7); c.stroke(); c.globalAlpha = 1; } return; }   // 👻 casques effacés
        faCasque(c, x, y - lev, P.s); });
      const neuf = S.r === 5 || S.r === 12 ? "Un casque de plus ! Regarde bien…" : "Regarde bien…", double = S.r === AV_GOB_DOUBLE && S.ph === "melange" && S.sw.some(p => p.length > 1);
      avTexte(c, S.ph === "choix" ? "Où est la gemme ?" : S.ph === "rep" ? (S.bon ? "Trouvée !" : "Raté…") : S.ph === "montre" ? neuf : double ? "👀 Deux échanges à la fois !" : "", 160, 120, S.ph === "montre" && neuf.length > 15 ? 17 : 20);
      avTexte(c, "Manche " + (S.r + 1) + (S.N > 3 ? " · " + S.N + " casques" : ""), 160, 56, 13, "rgba(255,255,255,.85)"); } },
  sequence: { base: "guirlande", nom: "La séquence du portail", ico: "💡", unite: "lumières", monde: 19,
    regle: "Regarde l'ordre des lumières du portail, puis touche-les dans le même ordre.",
    aide: "Le portail allume ses lumières dans un ordre : refais-le. Une lumière de plus à chaque tour, 2 secondes au plus pour chacune (la petite barre).",
    maj(G, dt) { JEUX_AVENT.guirlande.maj(G, dt); if (G.msg && /ampoule/.test(G.msg)) G.msg = "⏱️ Trop lent : 2 secondes au plus pour chaque lumière !"; },
    dessin(G, c) { const S = G.s, P = [[56, 220], [128, 250], [192, 250], [264, 220]], C = ["#FF4FC8", "#2EC46B", "#F4B400", "#2FD3FF"]; faFond(G, c, "sequence");
      const on = S.on >= 0 ? C[S.on] : "#22D3D3";
      c.lineWidth = 10; c.strokeStyle = "rgba(34,211,211,.18)"; c.beginPath(); c.ellipse(160, 160, 132, 118, 0, Math.PI * .02, Math.PI * .98); c.stroke();
      c.lineWidth = 3; c.strokeStyle = on; c.beginPath(); c.ellipse(160, 160, 132, 118, 0, Math.PI * .02, Math.PI * .98); c.stroke();
      if (S.on >= 0) { c.globalAlpha = .3; c.fillStyle = on; c.beginPath(); c.ellipse(160, 140, 64, 56, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
      [[64, 56, on], [44, 38, "rgba(255,255,255,.35)"], [24, 20, on]].forEach(([a, b2, col]) => { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.ellipse(160, 140, a, b2, 0, 0, 7); c.stroke(); });
      P.forEach(([x, y], i) => { const allume = S.on === i;
        if (allume) { c.fillStyle = C[i]; c.globalAlpha = .35; c.beginPath(); c.arc(x, y, 44, 0, 7); c.fill(); c.globalAlpha = 1; }
        c.fillStyle = allume ? C[i] : "#0A1C28"; c.strokeStyle = C[i]; c.lineWidth = 4; c.beginPath();
        if (i === 0) { c.moveTo(x, y - 28); c.lineTo(x + 26, y + 18); c.lineTo(x - 26, y + 18); c.closePath(); }
        else if (i === 1) c.arc(x, y, 25, 0, 7);
        else if (i === 2) { c.moveTo(x, y - 29); c.lineTo(x + 25, y); c.lineTo(x, y + 29); c.lineTo(x - 25, y); c.closePath(); }
        else { c.rect(x - 22, y - 22, 44, 44); }
        c.fill(); c.stroke(); });
      const rev = G.var && G.var.rev && S.ph === "joue";   // ⏪ à rebours
      avTexte(c, S.ph === "joue" ? (rev ? "⏪ À rebours ! (" : "À toi ! (") + S.i + " / " + S.seq.length + ")" : "Regarde bien…", 160, 330, 18, rev ? "#FFE14A" : "#fff");
      if (S.ph === "joue" && G.enJeu) avBarreLimite(c, S.reste, AV_GUIR_LIM); } },
  toile: { base: "cadeaux", nom: "La toile entre les mondes", ico: "🕸️", unite: "fragments", vies: true, parcours: true, monde: 1, miroir: true,
    regle: "Glisse pour déplacer la toile : attrape les fragments, évite les bombes. En miroir !",
    aide: "Attrape les fragments avec la toile, évite les bombes du Fléau. 🪞 Miroir : ton doigt va à droite, la toile part à gauche. 3 vies.",
    toucher(G, x, y, t) { JEUX_AVENT.cadeaux.toucher(G, 320 - x, y, t); G.s.doigt = t === "up" ? null : x; },
    dessin(G, c, dt) { const S = G.s; faFond(G, c, "toile");
      const tx = S.tx || 160; c.fillStyle = "rgba(52,230,255,.25)"; c.beginPath(); c.ellipse(tx, 52, 34, 16, 0, 0, 7); c.fill();
      c.fillStyle = "#12042A"; c.beginPath(); c.ellipse(tx, 52, 26, 10, 0, 0, 7); c.fill(); c.strokeStyle = "#34E6FF"; c.lineWidth = 3; c.stroke();
      c.strokeStyle = "#FF3DCB"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(tx, 52, 31, 13, 0, 0, 7); c.stroke();
      S.l.forEach(o => o.ch ? faBombe(c, o.x, o.y, 13, G.horloge) : faCristal(c, o.x, o.y, 12, AV_COUL.indexOf(o.col) % 3, 0));
      const x = S.hx, y0 = 344, y1 = 378;
      c.strokeStyle = "#E8E2FF"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 40, y0); c.lineTo(x - 30, y1); c.moveTo(x + 40, y0); c.lineTo(x + 30, y1); c.stroke();
      c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 40, y0); c.quadraticCurveTo(x, y0 + 18, x + 40, y0); c.moveTo(x - 36, y0 + 12); c.quadraticCurveTo(x, y0 + 28, x + 36, y0 + 12); c.moveTo(x - 31, y1 - 2); c.quadraticCurveTo(x, y1 + 6, x + 31, y1 - 2);
      for (let i = -3; i <= 3; i++) { c.moveTo(x + i * 12, y0 + 6 - Math.abs(i)); c.lineTo(x + i * 9, y1 + 2); } c.stroke();
      c.fillStyle = G.couleur; c.beginPath(); c.arc(x - 40, y0, 4.5, 0, 7); c.arc(x + 40, y0, 4.5, 0, 7); c.fill();
      if (S.doigt !== null && S.doigt !== undefined && G.enJeu) { c.strokeStyle = "rgba(255,255,255,.4)"; c.setLineDash([4, 5]); c.lineWidth = 1.5; c.beginPath(); c.arc(S.doigt, 392, 9, 0, 7); c.stroke(); c.setLineDash([]); }
      avTexte(c, G.var && G.var.endroit ? "↔️ à l'endroit !" : "🪞 miroir", 264, 392, 12, G.var && G.var.endroit ? "#FFE14A" : "rgba(255,255,255,.75)");   // 🔁 le miroir brisé
      avMajEclats(G, c, dt); } }
};
/* ---------- 🎮 étape 3 (09/12/2026) : 8 jeux de plus, du plus simple au plus dur (1 décollage, 3 sbire, 5 mondes, 6 lessive, 9 compte, 10 réacteurs,
   11 surf, 17 soucoupe). Toujours des HABILLAGES des jeux de Noël 2026 (JEUX_AVENT, js/10-avent.js, jamais modifié) : même moteur, même difficulté,
   même garantie « toujours faisable » (outils-tests/tavent-faisable.js) ; seuls le dessin et les mots changent. Ce qu'on touche = ce qui est dessiné :
   chaque dessin suit la géométrie du moteur (cases, cordes, cheminées, rayon des obstacles, largeur des colonnes). ---------- */
/** les fonds fixes de l'étape 3 (dessinés une fois hors écran, comme les autres) */
const FA_FONDS_PLUS = {
  decollage: () => faFondCache("decollage", x => { faCosmos(x, "#04101F", "#0E3A5C", [[80, 80, 150, "rgba(111,211,255,.22)"], [260, 260, 140, "rgba(255,61,203,.12)"]]);
    x.fillStyle = "#123E63"; [[0, 330, 40, 250], [40, 330, 70, 280], [250, 330, 285, 270], [285, 330, 320, 240]].forEach(([a, b, m, h]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(m, h); x.lineTo(a + (m - a) * 2, b); x.fill(); });
    const g = x.createLinearGradient(0, 330, 0, 400); g.addColorStop(0, "#CFF1FF"); g.addColorStop(1, "#6FB6E0"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 340); x.quadraticCurveTo(160, 318, 320, 340); x.lineTo(320, 400); x.lineTo(0, 400); x.fill();
    x.strokeStyle = "rgba(20,70,120,.45)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(30, 360); x.lineTo(60, 372); x.lineTo(52, 390); x.moveTo(250, 356); x.lineTo(270, 375); x.lineTo(300, 380); x.stroke();
    x.fillStyle = "#2B3F5C"; avRond(x, 112, 330, 96, 14, 5); x.fill(); x.fillStyle = "#FFC94A"; for (let i = 0; i < 6; i++) x.fillRect(118 + i * 15, 335, 8, 3); }),
  sbire: () => faFondCache("sbire", x => { faCosmos(x, "#04140B", "#0E2C1C", [[60, 330, 180, "rgba(47,208,106,.2)"], [270, 60, 120, "rgba(255,61,203,.12)"]]);
    x.fillStyle = "rgba(10,40,22,.9)"; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(i * 40, 396, 34, 22, 0, 0, 7); x.fill(); } }),
  mondes: () => faFondCache("mondes", x => {
    const gl = x.createLinearGradient(0, 0, 0, 400); gl.addColorStop(0, "#071A33"); gl.addColorStop(1, "#1E5C8C"); x.fillStyle = gl; x.fillRect(0, 0, 160, 400);
    const lv = x.createLinearGradient(0, 0, 0, 400); lv.addColorStop(0, "#2A0705"); lv.addColorStop(1, "#8A2508"); x.fillStyle = lv; x.fillRect(160, 0, 160, 400);
    const r = faAlea(31); x.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * 150, r() * 400, .6 + r() * 1.4, 0, 7); x.fill(); }
    x.fillStyle = "rgba(255,170,60,.75)"; for (let i = 0; i < 34; i++) x.fillRect(165 + r() * 150, r() * 400, 2, 2);
    x.strokeStyle = "rgba(255,120,40,.45)"; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 5; i++) { const y0 = 140 + i * 45; x.moveTo(200 + r() * 40, y0); x.lineTo(240 + r() * 40, y0 + 18); x.lineTo(290 + r() * 25, y0 + 10); } x.stroke();
    [[70, "#6FD3FF", "#0B3A66"], [250, "#FF8A3D", "#5A1404"]].forEach(([px, bord, fond]) => { const g = x.createRadialGradient(px, 340, 2, px, 340, 60); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.3, bord); g.addColorStop(1, fond);
      x.fillStyle = g; x.beginPath(); x.ellipse(px, 340, 60, 18, 0, 0, 7); x.fill(); x.strokeStyle = bord; x.lineWidth = 3; x.stroke(); }); }),
  lessive: () => faFondCache("lessive", x => { faCosmos(x, "#030C22", "#0A2B52", [[250, 70, 120, "rgba(46,155,255,.2)"]]);
    x.fillStyle = "#EAF6FF"; x.beginPath(); x.arc(262, 62, 18, 0, 7); x.fill(); x.fillStyle = "#0A2246"; x.beginPath(); x.arc(270, 56, 15, 0, 7); x.fill();
    const g = x.createLinearGradient(0, 340, 0, 400); g.addColorStop(0, "#1462A8"); g.addColorStop(1, "#06264A"); x.fillStyle = g; x.fillRect(0, 344, 320, 56);
    x.strokeStyle = "rgba(160,220,255,.55)"; x.lineWidth = 2; for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 320; i += 10) x.lineTo(i, 350 + k * 16 + Math.sin(i * .07 + k * 2) * 3); x.stroke(); }
    x.fillStyle = "#5A3A1C"; x.fillRect(2, 96, 6, 250); x.fillRect(312, 96, 6, 250); }),
  compte: () => faFondCache("compte", x => { faCosmos(x, "#07120C", "#1A2A12", [[160, 220, 200, "rgba(166,216,60,.14)"]]);
    const b = x.createLinearGradient(0, 160, 0, 250); b.addColorStop(0, "rgba(166,216,60,0)"); b.addColorStop(.5, "rgba(166,216,60,.1)"); b.addColorStop(1, "rgba(166,216,60,0)"); x.fillStyle = b; x.fillRect(0, 160, 320, 90);
    x.fillStyle = "#14240E"; x.fillRect(0, 340, 320, 60); x.fillStyle = "#1E3A16"; x.beginPath(); x.moveTo(0, 340); for (let i = 0; i <= 320; i += 16) x.lineTo(i, 336 + (i / 16 % 2) * 6); x.lineTo(320, 400); x.lineTo(0, 400); x.fill();
    x.strokeStyle = "#2E5A20"; x.lineWidth = 2; const r = faAlea(12); for (let i = 0; i < 26; i++) { const px = r() * 320; x.beginPath(); x.moveTo(px, 344); x.quadraticCurveTo(px + 4, 320, px + (r() - .5) * 10, 300 + r() * 20); x.stroke(); } }),
  reacteurs: () => faFondCache("reacteurs", x => { faCosmos(x, "#060A22", "#122E48", [[90, 120, 160, "rgba(127,255,224,.14)"], [270, 60, 110, "rgba(255,61,203,.12)"]]);
    x.fillStyle = "rgba(20,40,70,.8)"; const r = faAlea(8); for (let i = 0; i < 14; i++) { const w = 16 + r() * 18, h = 30 + r() * 70; x.fillRect(i * 24 - 4, 360 - h, w, h); }
    x.fillStyle = "#1A2238"; x.fillRect(0, 360, 320, 40); x.fillStyle = "#7FFFE0"; for (let i = 0; i < 16; i++) x.fillRect(i * 20 + 4, 364, 10, 2); }),
  surf: () => faFondCache("surf", x => { faCosmos(x, "#14040A", "#3A0E08", [[60, 300, 190, "rgba(255,138,61,.2)"], [280, 120, 140, "rgba(255,61,203,.14)"]]); }),
  suisfaille: () => faFondCache("suisfaille", x => { faCosmos(x, "#12031C", "#2A0836", [[70, 90, 150, "rgba(255,123,242,.2)"], [270, 300, 160, "rgba(52,230,255,.12)"]]);
    const r = faAlea(22); x.fillStyle = "#1A0628"; for (let i = 0; i < 5; i++) { const cx = 20 + i * 72 + r() * 20, w = 34 + r() * 26, y = 362 + r() * 14; x.beginPath(); x.moveTo(cx - w, y); x.lineTo(cx + w, y); x.lineTo(cx + w * .4, y + 26); x.lineTo(cx - w * .2, y + 38); x.closePath(); x.fill(); }
    x.fillStyle = "rgba(255,123,242,.5)"; for (let i = 0; i < 5; i++) x.fillRect(20 + i * 72 - 20, 361, 40, 2); }),
  soucoupe: () => faFondCache("soucoupe", x => { faCosmos(x, "#041006", "#14300C", [[160, 380, 220, "rgba(198,255,58,.18)"], [60, 60, 110, "rgba(52,230,255,.12)"]]);
    x.fillStyle = "#0E2208"; x.fillRect(0, 370, 320, 30); x.fillStyle = "#C6FF3A"; x.globalAlpha = .55; x.fillRect(0, 368, 320, 3); x.globalAlpha = 1; })
};
/** 🚀 la fusée des héros (décollage) ; h = hauteur de vol (0 au sol), feu = flamme */
function faFusee(c, x, y, s, feu, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (feu) { const f = reduit ? 1 : .8 + .25 * Math.sin((t || 0) * 40); c.fillStyle = "#FF8A3D"; c.beginPath(); c.moveTo(-10, 30); c.quadraticCurveTo(0, 30 + 46 * f, 10, 30); c.fill(); c.fillStyle = "#FFE14A"; c.beginPath(); c.moveTo(-5, 30); c.quadraticCurveTo(0, 30 + 26 * f, 5, 30); c.fill(); }
  c.fillStyle = "#E63946"; c.strokeStyle = "#12062A"; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 12); c.lineTo(-26, 34); c.lineTo(-12, 30); c.closePath(); c.moveTo(14, 12); c.lineTo(26, 34); c.lineTo(12, 30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#F2F6FF"; c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(18, -22, 14, 30); c.lineTo(-14, 30); c.quadraticCurveTo(-18, -22, 0, -44); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#E63946"; c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(10, -32, 11, -24); c.lineTo(-11, -24); c.quadraticCurveTo(-10, -32, 0, -44); c.fill();
  c.fillStyle = "#34E6FF"; c.beginPath(); c.arc(0, -6, 7, 0, 7); c.fill(); c.strokeStyle = "#12062A"; c.stroke();
  c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(-2, -8, 2.4, 0, 7); c.fill();
  c.restore();
}
/** 🤖 un sbire du Fléau : casque, visière à un œil, antenne ; v = { nezBrun: œil orange, sansBois: sans antenne, clair: plus pâle, sens: regarde de l'autre côté } */
function faSbire(c, x, y, s, v) {
  v = v || {}; c.save(); c.translate(x, y); c.scale(v.sens ? -s : s, s);
  if (!v.sansBois) { c.strokeStyle = "#C9D2E6"; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -18); c.lineTo(10, -30); c.stroke(); c.fillStyle = "#FF3DCB"; c.beginPath(); c.arc(10, -31, 4.5, 0, 7); c.fill(); }
  c.fillStyle = v.clair ? "#B9A8F0" : "#4E3A8E"; c.strokeStyle = "#140A2E"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-20, 18); c.lineTo(-20, -2); c.quadraticCurveTo(-19, -22, 0, -22); c.quadraticCurveTo(19, -22, 20, -2); c.lineTo(20, 18); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#140A2E"; avRond(c, -16, -10, 32, 14, 6); c.fill();
  c.fillStyle = v.nezBrun ? "#FF8A3D" : "#34E6FF"; c.beginPath(); c.ellipse(6, -3, 8, 5.5, 0, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(11, -4, 2.6, 0, 7); c.fill();
  c.fillStyle = "rgba(20,10,46,.75)"; for (let i = 0; i < 3; i++) c.fillRect(3 + i * 5, 9, 3, 6);
  c.restore();
}
/** 🧊 / 🔥 un morceau de monde (k = 0 glace : cristal à 6 pans et flocon ; k = 1 lave : roche ronde, fissures rouges et flamme) — formes différentes, pas seulement la couleur */
function faMorceau(c, x, y, s, k, a) {
  c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s); c.lineJoin = "round";
  if (!k) { c.fillStyle = "#BFEFFF"; c.strokeStyle = "#0B4F7A"; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 - Math.PI / 2; c.lineTo(Math.cos(t) * 22, Math.sin(t) * 22); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#E8FAFF"; c.beginPath(); c.moveTo(0, -22); c.lineTo(19, -11); c.lineTo(0, 0); c.closePath(); c.fill();
    avFlocon(c, 0, 0, 11, "#1C7FC0"); }
  else { c.fillStyle = "#FFB020"; c.beginPath(); c.moveTo(-8, -14); c.quadraticCurveTo(-6, -30, 2, -34); c.quadraticCurveTo(0, -24, 8, -16); c.closePath(); c.fill();
    c.fillStyle = "#3A1A12"; c.strokeStyle = "#140604"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-20, 4); c.quadraticCurveTo(-22, -16, -4, -18); c.quadraticCurveTo(18, -20, 21, -2); c.quadraticCurveTo(24, 18, 2, 20); c.quadraticCurveTo(-18, 22, -20, 4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#FF5A1F"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(-12, -6); c.lineTo(-2, 0); c.lineTo(-6, 10); c.moveTo(-2, 0); c.lineTo(10, -4); c.lineTo(14, 8); c.stroke();
    c.strokeStyle = "#FFE14A"; c.lineWidth = 1.2; c.stroke(); }
  c.restore();
}
/** 🦸 une cape de héros pendue au fil (pince en haut) ; col = couleur, m = motif (0 uni, 1 rayures, 2 pois, 3 étoile, 4 éclair, 5 ceinture) */
function faCape(c, x, y, s, col, m) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col; c.strokeStyle = "#0A1430"; c.lineWidth = 2; c.beginPath(); c.moveTo(-11, -24); c.lineTo(11, -24); c.lineTo(18, 18); c.quadraticCurveTo(12, 24, 6, 18); c.quadraticCurveTo(0, 25, -6, 18); c.quadraticCurveTo(-12, 24, -18, 18); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.9)"; c.strokeStyle = "rgba(255,255,255,.95)";
  if (m === 1) for (let i = 0; i < 4; i++) c.fillRect(-20, -14 + i * 9, 40, 3.5);
  else if (m === 2) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-9 + (i % 3) * 9, -12 + Math.floor(i / 3) * 10, 2, 0, 7); c.fill(); }
  else if (m === 3) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10, t = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(t) * r, Math.sin(t) * r + 1); } c.closePath(); c.fill(); }
  else if (m === 4) { c.beginPath(); c.moveTo(3, -14); c.lineTo(-7, 3); c.lineTo(0, 3); c.lineTo(-3, 16); c.lineTo(8, -2); c.lineTo(1, -2); c.closePath(); c.fill(); }
  else if (m === 5) c.fillRect(-20, -2, 40, 7);
  c.restore();
  c.strokeStyle = "#0A1430"; c.lineWidth = 2; c.beginPath(); c.moveTo(-11, -24); c.lineTo(11, -24); c.lineTo(18, 18); c.quadraticCurveTo(12, 24, 6, 18); c.quadraticCurveTo(0, 25, -6, 18); c.quadraticCurveTo(-12, 24, -18, 18); c.closePath(); c.stroke();
  c.fillStyle = "#D9B27C"; c.fillRect(-3, -32, 6, 11); c.fillStyle = "#8A6A3A"; c.fillRect(-1, -31, 2, 9);
  c.restore();
}
/** 🏃 un héros qui court vers la droite (compte les héros) : cape au vent, masque, jambes qui bougent */
const FA_COUL_HEROS = ["#E63946", "#2FD3FF", "#F4B400", "#2EC46B", "#FF8A3D", "#4C9AFF"];
function faCoureur(c, x, y, s, col, ph, sansCape) {   // 🔢 sansCape : le double (un piège qui ressemble, à ne pas compter)
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round";
  if (!sansCape) { c.fillStyle = "#C1121F"; c.beginPath(); c.moveTo(-4, -12); c.quadraticCurveTo(-22, -6 + Math.sin(ph) * 3, -26, 6); c.lineTo(-6, 4); c.closePath(); c.fill(); }
  c.strokeStyle = "#1A1033"; c.lineWidth = 4; c.beginPath(); c.moveTo(-2, 6); c.lineTo(-2 + Math.sin(ph) * 7, 18); c.moveTo(2, 6); c.lineTo(2 - Math.sin(ph) * 7, 18); c.stroke();
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -3, 8, 11, 0, 0, 7); c.fill();
  c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.moveTo(3, -6); c.lineTo(13, -10 + Math.cos(ph) * 2); c.stroke();
  c.fillStyle = "#F2D0B0"; c.beginPath(); c.arc(2, -19, 7, 0, 7); c.fill();
  c.fillStyle = "#1A1033"; c.fillRect(-4, -22, 13, 4); c.fillStyle = "#fff"; c.fillRect(5, -21, 2.5, 2);
  c.restore();
}
/** 🔋 une pile d'énergie (réacteurs) : 16 × 14, comme le cadeau du moteur */
function faPile(c, x, y) {
  c.fillStyle = "#2EC46B"; c.strokeStyle = "#0A2A14"; c.lineWidth = 1.5; avRond(c, x - 8, y - 7, 16, 14, 3); c.fill(); c.stroke();
  c.fillStyle = "#C6FF3A"; c.fillRect(x - 8, y - 7, 16, 4); c.fillStyle = "#0A2A14"; c.fillRect(x - 3, y - 10, 6, 3);
  c.fillStyle = "#fff"; c.fillRect(x - 3.5, y + 1, 7, 1.6); c.fillRect(x - .8, y - 1.6, 1.6, 7);
}
/** 🛰️ le cargo des héros (réacteurs) : la trappe est sous lui, en (x, y + 14) */
function faCargo(c, x, y, t) {
  c.save(); c.translate(x, y);
  if (!reduit) { c.fillStyle = "rgba(52,230,255,.6)"; c.beginPath(); c.moveTo(-30, -4); c.lineTo(-44 - Math.sin(t * 30) * 4, 0); c.lineTo(-30, 4); c.fill(); }
  c.fillStyle = "#C9D2E6"; c.strokeStyle = "#12062A"; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, -8); c.lineTo(18, -10); c.quadraticCurveTo(34, -4, 30, 6); c.lineTo(-30, 8); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#34E6FF"; c.beginPath(); c.ellipse(16, -4, 8, 4.5, 0, 0, 7); c.fill();
  c.fillStyle = "#5B4B8A"; c.fillRect(-22, -2, 28, 4); c.fillStyle = "#FFC94A"; c.fillRect(-6, 8, 12, 4);
  c.restore();
}
/** 🏄 le surfeur vu de dessus (surf) : planche, tête à ta couleur ; la zone qui compte est un rond de 10 px autour de (x, y) */
function faSurfeur(c, x, y, a, col) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = "#FFC94A"; c.strokeStyle = "#3A1A00"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 10, 22, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#FF3DCB"; c.fillRect(-1.5, -20, 3, 40);
  c.fillStyle = "#C1121F"; c.beginPath(); c.moveTo(-8, -2); c.lineTo(8, -2); c.lineTo(6, -16); c.lineTo(-6, -16); c.closePath(); c.fill();
  c.fillStyle = col || "#4C9AFF"; c.beginPath(); c.arc(0, 2, 8.5, 0, 7); c.fill(); c.strokeStyle = "#12062A"; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = "#1A1033"; c.fillRect(-7, 4, 14, 3.5);
  c.restore();
}
/** ☄️ un astéroïde (rayon r = la zone qui compte) */
function faAsteroide(c, x, y, r) {
  c.fillStyle = "#4A3A36"; c.strokeStyle = "#FF8A3D"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#2E2220"; c.beginPath(); c.arc(x - r * .35, y - r * .2, r * .28, 0, 7); c.arc(x + r * .3, y + r * .3, r * .2, 0, 7); c.fill();
  c.fillStyle = "rgba(255,200,140,.35)"; c.beginPath(); c.arc(x + r * .25, y - r * .4, r * .25, 0, 7); c.fill();
}
/** 💎 un pic de cristal (rayon r = la zone qui compte) : trois pointes dans le rond */
function faPic(c, x, y, r) {
  c.strokeStyle = "#FFE0F7"; c.lineWidth = 1.6; c.lineJoin = "round";
  [[-.55, .7, "#9A2FD0"], [.55, .75, "#C23CA8"], [0, 1, "#FF3DCB"]].forEach(([dx, h, col]) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + dx * r - r * .45, y + r * .8); c.lineTo(x + dx * r, y - r * h); c.lineTo(x + dx * r + r * .45, y + r * .8); c.closePath(); c.fill(); c.stroke(); });
  c.fillStyle = "#4A1A5A"; c.beginPath(); c.ellipse(x, y + r * .8, r, r * .28, 0, 0, 7); c.fill();
}
/** 🛸 la soucoupe (36 × 22, exactement la zone qui compte) */
function faSoucoupe(c, x, y, a, col, t) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = "rgba(180,240,255,.55)"; c.beginPath(); c.ellipse(0, -3, 9, 8, 0, Math.PI, 0); c.fill();
  c.fillStyle = col || "#4C9AFF"; c.beginPath(); c.arc(0, -3, 4.5, 0, 7); c.fill();
  c.fillStyle = "#C9D2E6"; c.strokeStyle = "#12062A"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 3, 18, 7, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#5B4B8A"; c.fillRect(-18, 2, 36, 2.5);
  for (let i = 0; i < 4; i++) { c.fillStyle = (Math.floor((t || 0) * 6) + i) % 2 && !reduit ? "#FFE14A" : "#C6FF3A"; c.beginPath(); c.arc(-11 + i * 7.3, 6, 1.8, 0, 7); c.fill(); }
  c.restore();
}
/** une colonne d'un monde brisé (soucoupe) : large de 56 px, de y0 à y1 ; haut = elle pend du plafond */
function faColonne(c, x, y0, y1, haut) {
  if (y1 - y0 < 1) return;
  c.fillStyle = "#1E3A14"; c.fillRect(x - 28, y0, 56, y1 - y0);
  c.fillStyle = "#2E5A1C"; c.fillRect(x - 28, y0, 12, y1 - y0); c.fillStyle = "#132A0C"; c.fillRect(x + 16, y0, 12, y1 - y0);
  c.fillStyle = "rgba(198,255,58,.45)"; for (let k = 0; k < 12; k++) { const yy = haut ? y1 - 18 - k * 34 : y0 + 18 + k * 34; if (yy < y0 + 4 || yy > y1 - 8) continue; c.fillRect(x - 6 + (k % 2) * 10, yy, 3, 12); }
  c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 1; c.beginPath(); const p = haut ? y1 : y0; for (let k = 1; k < 30; k++) { const yy = haut ? p - k * 22 : p + k * 22; if (yy < y0 || yy > y1) break; c.moveTo(x - 28, yy); c.lineTo(x + 28, yy); } c.stroke();
  const bord = haut ? y1 - 6 : y0; c.fillStyle = "#C6FF3A"; c.fillRect(x - 28, bord, 56, 6); c.fillStyle = "#0E2208"; c.fillRect(x - 28, haut ? bord - 2 : bord + 6, 56, 2);
}
/** une tour aux réacteurs (livraison) : la maison du moteur, 70 px de large ; le réacteur = la cheminée (22 px, ouverture en haut) */
const FA_TOURS = { "#3557A8": ["#2A3F7A", "#4C6AC8"], "#2A9D8F": ["#1F5E66", "#2FA8A0"], "#8C5A2B": ["#4A3A6A", "#7A64B0"], "#B5523B": ["#5A2A4A", "#A04A7A"] };
function faTour(c, m, H) {
  const y = H - 40 - m.h, T = FA_TOURS[m.col] || ["#2A3F7A", "#4C6AC8"];
  c.fillStyle = T[0]; c.fillRect(m.x, y, 70, m.h + 10); c.fillStyle = T[1]; c.fillRect(m.x, y, 70, 5); c.fillRect(m.x, y, 6, m.h + 10);
  c.fillStyle = m.servie ? "#C6FF3A" : m.ratee ? "#2A2F3A" : "rgba(127,255,224,.35)";
  for (let r = 0; r < Math.min(4, Math.floor((m.h - 6) / 22)); r++) { c.fillRect(m.x + 14, y + 12 + r * 22, 12, 9); c.fillRect(m.x + 44, y + 12 + r * 22, 12, 9); }
}
function faReacteur(c, m, H, t) {
  const y = H - 40 - m.h, x = m.x + m.cx, haut = y - 26;
  c.fillStyle = "#3A4258"; c.fillRect(x - 11, haut, 22, 28); c.fillStyle = "#59627E"; c.fillRect(x - 11, haut, 5, 28);
  c.fillStyle = "#12182A"; c.fillRect(x - 15, haut - 4, 30, 7);
  const on = m.servie ? "#C6FF3A" : m.ratee ? "#4A4F5A" : "#7FFFE0"; c.strokeStyle = on; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, haut - .5, 11, 3.5, 0, 0, 7); c.stroke();
  if (!m.servie && !m.ratee && !reduit) { c.globalAlpha = .35 + .25 * Math.sin(t * 6 + m.p); c.fillStyle = on; c.beginPath(); c.ellipse(x, haut - .5, 9, 2.5, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
}
/** les runes de départ (décollage) : allumées en rouge une à une ; éteintes = on part */
function faRune(c, x, y, on, i) {
  c.fillStyle = on ? "#FF2E3B" : "#232A3C"; c.strokeStyle = on ? "#FFD0D4" : "#56607A"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.stroke();
  if (on) { c.globalAlpha = .3; c.fillStyle = "#FF2E3B"; c.beginPath(); c.arc(x, y, 27, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = on ? "#fff" : "#6A7590"; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath();
  if (i === 0) { c.moveTo(x, y - 10); c.lineTo(x, y + 10); c.moveTo(x - 7, y - 3); c.lineTo(x + 7, y + 3); }
  else if (i === 1) { c.moveTo(x - 8, y + 8); c.lineTo(x, y - 9); c.lineTo(x + 8, y + 8); }
  else if (i === 2) { c.arc(x, y, 8, 0, 7); c.moveTo(x, y - 12); c.lineTo(x, y + 12); }
  else if (i === 3) { c.moveTo(x - 8, y - 8); c.lineTo(x + 8, y + 8); c.moveTo(x + 8, y - 8); c.lineTo(x - 8, y + 8); }
  else { c.moveTo(x - 9, y); c.lineTo(x, y - 9); c.lineTo(x + 9, y); c.lineTo(x, y + 9); c.closePath(); }
  c.stroke();
}
/* ---------- 🔋 les réacteurs, 2027 seulement (Théo, 09/12/2026 : « trop long pour un bon joueur », ~4 min) ----------
   Avant 60 s : exactement la livraison de Noël 2026 (JEUX_AVENT.livraison, inchangée). Ensuite le cargo accélère, comme les portails :
   +0,1 px/s chaque seconde, 250 px/s au plus (atteint vers 9 min). Pour rester TOUJOURS faisable (0,25 s pour voir, un geste par 0,18 s),
   un réacteur trop bas (pile trop longue à tomber) est relevé : chaque réacteur est à l'écran au moins 0,27 s avant l'instant où il faut lâcher
   (240 px d'écran devant le cargo). Mêmes règles que Noël pour le reste (2 piles en l'air au plus, 0,2 s entre deux lâchers). */
// 🌪️ 15/12/2026 (la tempête, faTem) : après 2 min 30, le cargo prend en plus +1 px/s chaque seconde (plus de plafond à 250) et un réacteur peut
// n'être à l'écran que 0,17 s avant le lâcher (0,27 s avant : le temps pour voir passe de 0,25 à 0,15 s)
const FA_REAC = { t0: 60, a: .1, voir: .27, tv: 150, b: 1 };
/** 🌬️ le vent de faille (variante des réacteurs) : de min à max px/s vers l'arrière ; un réacteur n'est raté que marge px plus loin (une pile poussée peut encore l'atteindre) */
const FA_VENT = { min: 10, max: 46, marge: 32 };
function faReacV(t) { const R = FA_REAC; return t < R.t0 ? avLivV(t) : 200 + R.a * (t - R.t0) + R.b * Math.max(0, t - R.tv); }
/** l'instant où le réacteur passe sous le cargo (x 80) : l'inverse du chemin parcouru (avLivTau avant 60 s) */
function faReacTau(m) { const R = FA_REAC, T1 = 600 / 11, d0 = 80 * T1 + 1.1 * T1 * T1 + 200 * (R.t0 - T1), U = R.tv - R.t0, d1 = d0 + 200 * U + R.a / 2 * U * U, v1 = 200 + R.a * U, A = R.a + R.b, q = Math.max(0, m.p + m.cx - 80);
  if (q <= d0) return avLivTau(m); if (q <= d1) return R.t0 + (-200 + Math.sqrt(40000 + 2 * R.a * (q - d0))) / R.a; return R.tv + (-v1 + Math.sqrt(v1 * v1 + 2 * A * (q - d1))) / A; }
function faReacEcart(l, m) { const a = l[l.length - 1], b = l[l.length - 2], lache = z => faReacTau(z) - avLivChute(z);
  for (let i = 0; i < 400 && ((a && lache(m) - lache(a) < AV_GESTE + .02) || (b && lache(m) < faReacTau(b) + .1)); i++) m.p += 4; }
/** le réacteur relevé s'il le faut (jamais avant 60 s) ; sa hauteur garde son tirage (même parcours pour tous). Le relever ne rend jamais un lâcher
    plus serré : la pile tombe moins longtemps, donc on lâche plus tard. */
function faReacHausse(m, te) { const tau = faReacTau(m), T = 240 / faReacV(tau) - (FA_REAC.voir - .1 * faTem(tau)), hmin = 250 - 260 * T * T;
  const u = Math.max(0, (te || 0) - 600 / 11), lo = Math.max(30, 50 - .1 * u), hi = Math.min(140, 110 + .15 * u); if (hmin <= lo) return;
  m.h = hmin + avBorne((m.h - lo) / (hi - lo), 0, 1) * Math.max(40, hi - hmin); }
function faReacMaj(G, dt) { const S = G.s, v = faReacV(G.t); S.d += v * dt; S.m.forEach(m => m.x = m.p - S.d); S.m = S.m.filter(m => m.x > -80);
  for (let der = S.m[S.m.length - 1]; !der || der.x < 400; der = S.m[S.m.length - 1]) { const te = der ? faReacTau(der) : G.t, m = avMaison((der ? der.p : 300 + S.d) + 150 + G.rp() * 50, G.rp, te); faReacEcart(S.m, m); faReacHausse(m, te); m.x = m.p - S.d; S.m.push(m); }
  S.c.forEach(o => { o.vy += 520 * dt; o.y += o.vy * dt;
    S.m.forEach(m => { const cx = m.x + m.cx, top = G.H - 40 - m.h - 26; if (!o.fin && !m.servie && o.y >= top && o.y - o.vy * dt < top && Math.abs(o.x - cx) < 13) { o.fin = 1; m.servie = true; G.score++; G.son("ok"); avEclats(G, cx, top); } });
    if (!o.fin) { const m = S.m.find(z => o.x > z.x - 2 && o.x < z.x + 72); const sol = m ? G.H - 40 - m.h - 6 : G.H - 40; if (o.y >= sol) { o.fin = 2; G.son("pop"); } } });
  S.c = S.c.filter(o => !o.fin);
  const marge = faVarOn(G) && G.var.id === "reacteurs" ? FA_VENT.marge : 0;   // 🌬️ le vent de faille : une pile poussée en arrière peut encore servir le réacteur
  S.m.forEach(m => { if (!m.servie && !m.ratee && m.x + m.cx < 80 - 14 - marge) { m.ratee = true; G.perdre(true); } }); }

/* ---------- 🛸 la soucoupe, 2027 seulement (Théo, 09/12/2026 : « trop dure pour un débutant ») ----------
   Les 20 premières secondes, c'est plus doux, puis ça redevient peu à peu le traîneau de Noël 2026 (exactement lui dès 35 s) :
   · trous plus larges (+60 px ; le surplus fond de 20 à 35 s). Les hauteurs des trous restent celles de Noël (avChemEcart, calculées avec le
     trou normal) : un trou plus large autour du même milieu contient toujours le trou normal, donc tout reste faisable ;
   · deux trous qui se suivent ne changent pas de hauteur de plus de 50 px (puis de plus en plus) : on rapproche seulement le trou de celui
     d'avant, ce qui reste dans ce que Noël juge faisable ;
   · chaque toucher porte plus fort (335 au départ, de moins en moins jusqu'à 255, la poussée de Noël, à 35 s ; Théo 09/12/2026 : « plus fort
     au début, retour à la normale progressif jusqu'à 35 s ») : il suffit de toucher toutes les 0,93 s pour garder sa hauteur au départ
     (0,71 s à Noël). Mesuré : les trous seuls ne suffisaient pas (un débutant qui touche moins d'1,4 fois par seconde coule doucement,
     quel que soit le trou). */
const FA_SOUC = { t: 20, fin: 35, plus: 60, tape: 80, saut: 50 };
/** le plus grand écart de hauteur entre deux trous qui se suivent : 50 px les 20 premières secondes, puis de plus en plus, sans limite dès 35 s (Noël) */
function faSoucSaut(t) { const S = FA_SOUC; return t < S.t ? S.saut : t < S.fin ? S.saut + (t - S.t) * 20 : 1e9; }
function faSoucPlus(t) { const S = FA_SOUC; return t < S.t ? S.plus : t < S.fin ? S.plus * (S.fin - t) / (S.fin - S.t) : 0; }
/** la vitesse donnée par un toucher (vers le haut) : −335 au départ, puis de moins en moins, −255 (Noël) dès 35 s */
function faSoucTape(t) { return -(255 + (t < FA_SOUC.fin ? FA_SOUC.tape * (FA_SOUC.fin - t) / FA_SOUC.fin : 0)); }
function faSoucMaj(G, dt) { const S = G.s, v = avChemV(G.t); S.vy += 720 * dt; S.y += S.vy * dt; S.d += v * dt;
  for (let der = S.o[S.o.length - 1]; !der || der.p - S.d < G.W + 30 + 201; der = S.o[S.o.length - 1]) {
    const i = S.i++; let cy = 110 + G.rp() * 170, p = G.W + 30 + 78, gap = avChemGap(.6), tv = .6; if (!der) cy = avBorne(cy, 170 - faSoucSaut(0), 170 + faSoucSaut(0));
    if (der) { const e = avChemEcart(der, cy); p = e.p; cy = e.cy; gap = e.gap; tv = avChemT(p - 350); const J = faSoucSaut(tv); cy = avBorne(cy, der.cy - J, der.cy + J); }
    S.o.push({ p, x: p - S.d, gap: gap + faSoucPlus(tv), cy, i }); }
  S.o.forEach(o => { o.x = o.p - S.d; if (!o.ok && o.x + 28 < 62) { o.ok = true; G.score++; G.son("pop"); }
    if (o.x - 28 < 98 && o.x + 28 > 62 && (S.y + 11 > o.cy + o.gap / 2 || S.y - 11 < o.cy - o.gap / 2)) G.finir(); });
  S.o = S.o.filter(o => o.x > -50); if (S.y > G.H - 30 || S.y < -10) G.finir(); }

/* ---------- ⚡ « Suis la faille » (case du 22) : variante plus dure de « Suis l'aurore » (Noël 2026, js/10-avent.js, jamais modifié) ----------
   Une étincelle file le long d'une faille en zigzag qui ondule, plus vite que la lueur de l'aurore, et plonge 4 fois dans la faille (0,6 s sans la
   voir : on continue sur la fissure). Le serveur REJOUE la trace du doigt avec le même moteur (bloc FAILLE-MOTEUR, copié au caractère près dans
   app_scripts/versus/Failles.js ; outils/tester-failles.js le vérifie) et refuse un % qui ne lui correspond pas. */
/* FAILLE-MOTEUR-DEBUT */
/** ⚡ « Suis la faille » (case du 22/12/2027) : LE MOTEUR COMMUN, texte identique dans l'appli (js/29-failles.js) et le serveur (versus/Failles.js).
 *  Toutes les 0,05 s, on note où est le doigt (ou « levé ») ; la ressemblance = la moyenne de exp(−(écart/SIG)²), en %, au dixième.
 *  Le chemin est le même pour tout le monde (aucun hasard). Une trace = 4 caractères par 0,05 s (x et y entiers, base64url). */
var FAILLE_MOTEUR = (function () {
  var HZ = 20, PREP = 2, DUREE = 20, N = HZ * DUREE, W = 320, H = 400, SIG = 13, SAUT = 80, LEVE = 4095;
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  /** les 4 plongées dans la faille (s depuis le début de la partie notée) : l'étincelle n'est pas dessinée, elle continue son chemin */
  var CACHE = [[5.4, 6], [10.2, 10.8], [14.4, 15], [17.6, 18.2]];
  function zig(u) { var f = u - Math.floor(u); return f < 0.5 ? 4 * f - 1 : 3 - 4 * f; }
  /** la hauteur de la faille à l'abscisse x, au temps t : un zigzag qui glisse, plus deux ondulations */
  function faille(x, t) { var u = x / W; return 205 + 46 * zig(u * 1.7 + 0.12 * t) + 16 * Math.sin(6.2832 * (u * 2.8 - 0.2 * t) + 1.3) + 12 * Math.sin(1.05 * t); }
  /** 🔀 la variante « Le demi-tour » (16/12/2026) : de VIRE[0] à VIRE[1] s, l'étincelle repart en arrière sur son chemin, puis reprend sa route ;
   *  allure(t) = où elle en est sur son chemin (la faille, elle, continue d'onduler avec le vrai temps) */
  var VIRE = [12, 14];
  function allure(t) { return t < VIRE[0] ? t : t < VIRE[1] ? 2 * VIRE[0] - t : t - 2 * (VIRE[1] - VIRE[0]); }
  /** l'étincelle à suivre : [x, y] au temps t (plus rapide que la lueur de l'aurore, et elle change d'allure) */
  function tete(t) { var u = allure(t), x = 160 + 116 * Math.sin(0.78 * u - 1.2 + 0.3 * Math.sin(0.41 * u)) + 26 * Math.sin(1.9 * u + 0.4); return [x, faille(x, t)]; }
  function cachee(t) { for (var i = 0; i < CACHE.length; i++) if (t >= CACHE[i][0] && t < CACHE[i][1]) return true; return false; }
  /** la note d'un échantillon (0 à 1) : p = [x, y] ou null (doigt levé) */
  function note(p, k) { if (!p) return 0; var c = tete(k / HZ), dx = p[0] - c[0], dy = p[1] - c[1]; return Math.exp(-(dx * dx + dy * dy) / (SIG * SIG)); }
  /** la ressemblance (%, au dixième) d'une partie : pts = N échantillons ; un échantillon manquant compte 0 */
  function noter(pts) { var s = 0; for (var k = 0; k < N; k++) s += note(pts[k], k); return Math.round(1000 * s / N) / 10; }
  function coder(pts) { var o = ""; for (var k = 0; k < pts.length; k++) { var p = pts[k]; if (!p) { o += "____"; continue; }
    var x = Math.max(0, Math.min(W, Math.round(p[0]))), y = Math.max(0, Math.min(H, Math.round(p[1]))); o += B64[x >> 6] + B64[x & 63] + B64[y >> 6] + B64[y & 63]; } return o; }
  /** 🔓 15/12/2026 (Théo) : un relevé tel qu'il est gardé et noté, le MÊME calcul dans l'appli (à chaque relevé) et au serveur (en relisant la trace) :
   *  le doigt arrondi et ramené dans le cadre ; null si le doigt est levé, ou s'il « saute » de plus de SAUT depuis le relevé gardé d'avant (av) : ce relevé
   *  compte alors comme doigt levé (0 point), la partie n'est plus refusée ; le relevé suivant repart de zéro (comme après un doigt levé). */
  function garder(p, av) { if (!p) return null; var x = Math.max(0, Math.min(W, Math.round(p[0]))), y = Math.max(0, Math.min(H, Math.round(p[1])));
    if (av && Math.hypot(x - av[0], y - av[1]) > SAUT) return null; return [x, y]; }
  /** la trace lue (ou null si elle est mal formée ou impossible : plus de N échantillons, hors du cadre) ; un doigt qui saute de plus de SAUT en 0,05 s compte comme levé (garder) */
  function decoder(s) {
    if (typeof s !== "string" || s.length % 4 || s.length > 4 * N || !/^[A-Za-z0-9_-]*$/.test(s)) return null;
    var l = [], av = null;
    for (var i = 0; i < s.length; i += 4) {
      var x = B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1]), y = B64.indexOf(s[i + 2]) * 64 + B64.indexOf(s[i + 3]);
      if (x === LEVE && y === LEVE) { l.push(null); av = null; continue; }
      if (x > W || y > H) return null;
      av = garder([x, y], av); l.push(av);
    }
    return l;
  }
  return { HZ: HZ, PREP: PREP, DUREE: DUREE, N: N, W: W, H: H, SIG: SIG, VIRE: VIRE, allure: allure, faille: faille, tete: tete, cachee: cachee, note: note, noter: noter, coder: coder, decoder: decoder, garder: garder };
})();
/* FAILLE-MOTEUR-FIN */
/** le halo de l'étincelle, dessiné UNE fois hors écran (aucun dégradé recréé à chaque image : Firefox Android) */
let FA_ETINCELLE = null;
function faEtincelleHalo() {
  if (FA_ETINCELLE) return FA_ETINCELLE; const dpr = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement("canvas"); cv.width = cv.height = 64 * dpr;
  const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,200,250,.85)"); g.addColorStop(.6, "rgba(255,90,220,.3)"); g.addColorStop(1, "rgba(255,60,200,0)");
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (FA_ETINCELLE = cv);
}
/** ⚡ l'étincelle : halo, étoile à 4 branches, anneau (le rond = là où poser le doigt) */
function faEtincelle(c, x, y, t, r) {
  c.drawImage(faEtincelleHalo(), x - 30, y - 30, 60, 60);
  const a = reduit ? 0 : t * 3; c.fillStyle = "#FFFFFF"; c.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? 3 : 11, an = a + i * Math.PI / 4; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,230,250,.95)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
}
Object.assign(FA_DEFS, {
  decollage: { base: "feux", nom: "Le décollage", ico: "🚀", unite: "ms", bas: true, dec: 0, ms: true, fmt: s => Math.round(s) + " ms", monde: 1, exemple: [212, 248, 305],
    hud: G => G.s.es && G.s.es.length ? "Meilleur : " + Math.round(Math.min(...G.s.es)) + " ms" : "3 essais",
    regle: "Quand les 5 runes s'éteignent, touche vite : ton meilleur temps de réaction sur 3 essais compte.",
    aide: "Les 5 runes s'allument une à une. Dès qu'elles s'éteignent toutes : touche ! 3 essais, ton meilleur temps compte. Toucher trop tôt = essai perdu ; deux fois, la partie s'arrête.",
    dessin(G, c) { const S = G.s; faFond(G, c, "decollage");
      c.fillStyle = "rgba(8,16,36,.82)"; avRond(c, 14, 112, 292, 82, 16); c.fill(); c.strokeStyle = "#6FD3FF"; c.lineWidth = 2; avRond(c, 14, 112, 292, 82, 16); c.stroke();
      const fant = faVarEteint(G); for (let i = 0; i < 5; i++) faRune(c, 48 + i * 56, 153, S.ph === "feux" && i < S.n && !fant, i);   // 👻 la rune fantôme : toutes éteintes 0,2 s… pour de faux
      const vole = S.ph === "pause" && S.txt && /ms/.test(S.txt), h = vole ? Math.min(150, S.tm * S.tm * 190) : 0;
      faFusee(c, 160, 296 - h, 1, vole || S.ph === "go", G.horloge);
      avTexte(c, S.ph === "go" ? "TOUCHE !" : S.txt || "", 160, 218, S.ph === "go" ? 24 : 19, S.ph === "go" ? "#FFE14A" : "#fff");
      avTexte(c, "Essai " + Math.min(3, S.es.length + S.fx + (S.ph === "pause" ? 0 : 1)) + " / 3", 160, 92, 14, "rgba(255,255,255,.85)");
      const l = S.es.map(v => Math.round(v) + " ms").concat(Array(S.fx).fill("trop tôt")); if (l.length) avTexte(c, l.join(" · "), 160, 384, 14, "#0B2A4A"); } },
  sbire: { base: "renne", nom: "Le sbire différent", ico: "🤖", unite: "trouvés", vies: true, monde: 3, exemple: [64, 41, 22],
    regle: "Un sbire du Fléau n'est pas comme les autres : touche-le avant la fin de la petite barre.",
    aide: "Un sbire est différent : couleur de l'œil, sans antenne, plus pâle, ou il regarde de l'autre côté. Touche-le avant la fin de la barre. 3 vies : une erreur ou trop lent en coûte une.",
    dessin(G, c) { const S = G.s; faFond(G, c, "sbire"); const n = S.n, z = 300 / n;
      for (let i = 0; i < n * n; i++) { const cx = 10 + (i % n + .5) * z, cy = 58 + (Math.floor(i / n) + .5) * z;
        c.fillStyle = "rgba(255,255,255,.07)"; avRond(c, cx - z / 2 + 3, cy - z / 2 + 3, z - 6, z - 6, 8); c.fill();
        faSbire(c, cx, cy + z * .1, z / 68, i === S.d ? S.v : null); }
      if (G.enJeu) avBarreLimite(c, S.reste, S.lim); } },
  mondes: { base: "biscuits", nom: "Chacun son monde", ico: "🌗", unite: "morceaux", vies: true, parcours: true, monde: 5, exemple: [118, 76, 41],
    regle: "Un morceau de monde tombe : touche à gauche pour la glace, à droite pour la lave.",
    aide: "La faille crache des morceaux de deux mondes. Glace (cristal bleu) : touche à GAUCHE. Lave (roche en feu) : touche à DROITE. 3 vies : un mauvais tri ou un morceau qui tombe au fond en coûte une.",
    dessin(G, c, dt) { const S = G.s, inv = !!(G.var && G.var.inv); if (inv) { c.save(); c.translate(320, 0); c.scale(-1, 1); }   // 🔄 les mondes échangés : tout le jeu en miroir (le doigt aussi), les mots à l'endroit
      faFond(G, c, "mondes");
      c.fillStyle = "#12062A"; c.beginPath(); c.ellipse(160, 74, 52, 20, 0, 0, 7); c.fill(); c.strokeStyle = "#FF3DCB"; c.lineWidth = 3; c.stroke(); c.strokeStyle = "#34E6FF"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(160, 74, 44, 15, 0, 0, 7); c.stroke();
      c.setLineDash([5, 7]); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(160, 100); c.lineTo(160, 322); c.stroke(); c.setLineDash([]);
      [[70, 0], [250, 1]].forEach(([x, k]) => { for (let i = 0; i < Math.min(5, S.ok[k]); i++) faMorceau(c, x - 24 + i * 12, 334 - i * 2, .32, k, 0); });
      if (S.brule) { c.globalAlpha = Math.min(1, S.brule.v * 2.5); faMorceau(c, S.brule.x, S.brule.y, 1, S.brule.k, S.brule.a); c.fillStyle = "rgba(20,0,30,.7)"; c.beginPath(); c.arc(S.brule.x, S.brule.y, 24, 0, 7); c.fill(); c.globalAlpha = 1; }
      if (S.b) faMorceau(c, S.b.x, S.b.y, 1, S.b.k, S.b.a);
      avMajEclats(G, c, dt); if (inv) c.restore();
      avTexte(c, "❄️ GLACE", inv ? 250 : 70, 376, 15, "#DDF4FF"); avTexte(c, "LAVE 🔥", inv ? 70 : 250, 376, 15, "#FFE0C8"); } },
  lessive: { base: "chaussettes", nom: "La lessive des héros", ico: "🧺", unite: "paires", vies: true, monde: 6, exemple: [96, 61, 30],
    regle: "Touche deux capes identiques pour faire une paire, et vide le fil avant la fin de la barre.",
    aide: "Les capes des héros sèchent sur le fil. Touche deux capes identiques (même couleur, même motif) pour les ranger. Vide le fil avant la fin de la barre. 3 vies.",
    dessin(G, c) { const S = G.s; faFond(G, c, "lessive");
      [150, 290].forEach(y => { c.strokeStyle = "#E8D8B0"; c.lineWidth = 2; c.beginPath(); c.moveTo(4, y - 34); c.quadraticCurveTo(160, y - 18, 316, y - 34); c.stroke(); });
      S.l.forEach((z, i) => { if (z.ok) return; const x = 35 + (i % 6) * 50 + (S.sh > 0 && S.err && S.err.includes(i) && !reduit ? Math.sin(G.horloge * 60) * 3 : 0), y = i < 6 ? 150 : 290;
        if (S.sel === i) { c.fillStyle = "rgba(255,201,74,.4)"; avRond(c, x - 22, y - 34, 44, 62, 8); c.fill(); c.strokeStyle = "#FFC94A"; c.lineWidth = 2; avRond(c, x - 22, y - 34, 44, 62, 8); c.stroke(); }
        faCape(c, x, y, 1, AV_COUL[z.c], z.m); });
      if (G.enJeu) avBarreLimite(c, S.nv ? S.lim : S.reste, S.lim); } },
  compte: { base: "rennes", nom: "Compte les héros", ico: "🔢", unite: "manches", vies: true, manches: true, monde: 9, exemple: [2299587, 1799512, 1199468],   // 🔢 sans fin (Théo, 12/12/2026), même moteur que les rennes : 22 · 17 · 11 manches
    fmt: v => avRenFmt(v), court: v => avRenCourt(v), clas: v => avRenClas(v), hud: G => avRenHud(G),
    regle: "Compte les héros à cape (ni intrus, ni doubles sans cape), puis touche le bon nombre. 3 vies, sans fin.",   // une phrase de 110 signes au plus (le détail est dans l’aide)
    aide: "Une troupe traverse le marais à toute vitesse. Compte seulement les héros à cape : pas les intrus violets, ni les doubles sans cape. Puis touche le bon nombre. Chaque manche est plus dure, sans fin. 3 vies : une erreur en coûte une. À égalité de manches, le plus rapide à répondre passe devant.",
    dessin(G, c) { const S = G.s; faFond(G, c, "compte");
      const tm = faVarTm(G);   // ⏳ le temps qui hoquette : la troupe se fige puis saute (dessin seulement, la réponse ne change pas)
      if (S.ph === "defile") S.l.forEach((o, k) => { const x = -40 + (tm - o.d) * o.v; if (x > -40 && x < G.W + 40) { if (o.lutin) faIntrus(c, x, o.y, .62, k); else faCoureur(c, x, o.y, 1.05, FA_COUL_HEROS[k % 6], tm * 14 + k, o.sosie); } });
      else avRenChoix(G, c, "héros", "héros", "#A6D83C");
      avRenManche(G, c); } },
  reacteurs: { base: "livraison", nom: "Les réacteurs", ico: "🔋", unite: "piles", vies: true, parcours: true, monde: 10, exemple: [88, 52, 27],
    maj: faReacMaj,   // 2027 : accélère après 1 min (Noël inchangé)
    regle: "Le cargo survole les tours : touche pour lâcher une pile d'énergie dans chaque réacteur.",
    aide: "Le cargo survole la ville : touche l'écran pour lâcher une pile, elle doit tomber dans le réacteur (le tube lumineux sur le toit). 3 vies : un réacteur oublié en coûte une. Ça accélère !",
    dessin(G, c, dt) { const S = G.s; faFond(G, c, "reacteurs");
      S.m.forEach(m => faTour(c, m, G.H)); S.m.forEach(m => faReacteur(c, m, G.H, G.horloge));
      S.c.forEach(o => faPile(c, o.x, o.y));
      faCargo(c, 80, 70 + (reduit ? 0 : Math.sin(G.horloge * 3) * 4), G.horloge); avMajEclats(G, c, dt); } },
  surf: { base: "luge", nom: "Le surf des failles", ico: "🏄", unite: "m", parcours: true, monde: 11, exemple: [2480, 1530, 760],
    regle: "Glisse le doigt à gauche et à droite pour éviter astéroïdes et cristaux : va le plus loin possible.",
    aide: "Tu surfes dans la faille : glisse le doigt à gauche et à droite pour éviter les astéroïdes et les pics de cristal. Un seul choc et c'est fini. Ça va de plus en plus vite !",
    finMsg: G => "💥 Choc à " + G.score + " m !",
    dessin(G, c) { const S = G.s; faFond(G, c, "surf");
      if (!reduit) { c.strokeStyle = "rgba(255,190,140,.28)"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 12; i++) { const x = (i * 83) % 320 + 10, y = ((i * 61 - S.d * .9) % 440 + 440) % 440 - 20; c.moveTo(x, y); c.lineTo(x, y + 26); } c.stroke(); }
      c.strokeStyle = "rgba(255,61,203,.5)"; c.lineWidth = 3; c.beginPath(); S.tr.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.strokeStyle = "rgba(52,230,255,.6)"; c.lineWidth = 1.2; c.stroke();
      S.o.forEach(o => o.roc ? faAsteroide(c, o.x, o.y, o.r) : faPic(c, o.x, o.y, o.r));
      faSurfeur(c, S.x, 104, avBorne((S.c - S.x) / 120, -.5, .5), G.couleur); } },
  soucoupe: { base: "cheminees", nom: "Le vol de la soucoupe", ico: "🛸", unite: "passages", parcours: true, monde: 17, exemple: [74, 41, 18],
    regle: "Touche l'écran pour faire monter la soucoupe : passe entre les colonnes, sans rien toucher.",
    aide: "Chaque toucher fait monter la soucoupe, elle retombe toute seule. Passe dans les trous entre les colonnes des mondes brisés, sans toucher ni le haut ni le sol. Un seul choc et c'est fini.",
    finMsg: G => "💥 Choc après " + G.score + " passage" + (G.score > 1 ? "s" : "") + " !",
    maj: faSoucMaj,   // 2027 : plus doux les 20 premières secondes, puis peu à peu comme Noël (exactement dès 35 s) ; Noël inchangé
    toucher(G, x, y, t) { if (t === "down") { G.s.vy = faSoucTape(G.t); G.son("pop"); } },
    dessin(G, c) { const S = G.s; faFond(G, c, "soucoupe");
      S.o.forEach(o => { faColonne(c, o.x, 0, o.cy - o.gap / 2, true); faColonne(c, o.x, o.cy + o.gap / 2, G.H - 30, false); });
      faSoucoupe(c, 80, S.y, avBorne(S.vy / 900, -.4, .5), G.couleur, G.horloge); } },
  suisfaille: { nom: "Suis la faille", ico: "⚡", unite: "%", dec: 1, monde: 22, exemple: [38.6, 27.4, 15.9], pasLisse: true,   // ⚡ (14/12/2026) pasLisse : l'étincelle ne saute plus (avPasLisse)
   
    fmt: v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",") + " %",
    regle: "Garde l'étincelle dans ton rond (le doigt sur la poignée, juste dessous) 20 s, même quand elle disparaît.",
    aide: "Pose ton doigt sur la poignée, sous l'étincelle : ton rond est juste au-dessus. Garde l'étincelle dans ton rond 20 secondes sans lever le doigt. Plus rapide que l'aurore de Noël, et 4 fois elle plonge dans la faille : continue sur la fissure, elle ressort plus loin. Plus tu colles, plus ton % monte.",
    preuveTrace: G => FAILLE_MOTEUR.coder(G.s.pts),
    init(G) { const S = G.s; S.pts = []; S.doigt = null; S.main = null; S.som = 0; S.trail = []; },
    maj(G, dt) { const S = G.s, M = FAILLE_MOTEUR, tj = G.t - M.PREP;
      while (tj >= 0 && S.pts.length < M.N && tj >= S.pts.length / M.HZ) { const p = M.garder(S.doigt, S.pts.length ? S.pts[S.pts.length - 1] : null); S.som += M.note(p, S.pts.length); S.pts.push(p);   // 🔓 15/12 : un doigt qui « saute » compte comme levé (0 point), comme au serveur (garder)
        if (p) { S.trail.push(p); if (S.trail.length > 12) S.trail.shift(); } else S.trail.length = 0; }
      G.score = S.pts.length ? Math.round(1000 * S.som / S.pts.length) / 10 : 0;
      if (S.pts.length >= M.N) { G.score = M.noter(S.pts); G.msg = "⚡ Ta trace colle à " + faFmt("suisfaille", G.score) + " à l'étincelle."; G.finir(); } },
    dessin(G, c) { const S = G.s, M = FAILLE_MOTEUR, tj = Math.max(0, G.t - M.PREP), ht = G.enJeu || G.fin ? tj : G.horloge * .5; faFond(G, c, "suisfaille");   // ⚡ (14/12) à la fin, la faille s'arrête avec l'étincelle
      const P = []; for (let x = 0; x <= 320; x += 8) P.push([x, M.faille(x, ht)]);
      const trait = (l, col, dy, dent) => { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); P.forEach(([x, y], i) => { const z = y + dy + (dent ? (i % 2 ? dent : -dent) : 0); if (i) c.lineTo(x, z); else c.moveTo(x, z); }); c.stroke(); };   // dent : le bord dentelé d'une fissure (dessin seulement)
      c.lineCap = "round"; c.lineJoin = "round"; trait(22, "rgba(255,123,242,.14)", 0); trait(8, "rgba(255,123,242,.5)", 0); trait(1.5, "rgba(52,230,255,.55)", 5, 2); trait(2.5, "#FFF0FC", 0, 2.5);
      if (!G.enJeu && !G.fin) return;
      const L = M.tete(tj), pr = G.enJeu && G.t < M.PREP, cache = G.enJeu && !pr && M.cachee(tj);
      if (!cache) faEtincelle(c, L[0], L[1], G.horloge, 22 * (pr && !reduit ? 1 + .18 * Math.sin(G.horloge * 7) : 1));
      S.vu = L; S.vuPoignee = null;   // où est l'étincelle (même cachée), lu par les tests
      if (S.trail.length > 1 || (S.trail.length && S.doigt)) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.beginPath(); S.trail.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (S.doigt) c.lineTo(S.doigt[0], S.doigt[1]); c.stroke(); }   // ⚡ (14/12) le sillage finit au rond
      if (S.doigt) { const d = Math.hypot(S.doigt[0] - L[0], S.doigt[1] - L[1]), ok = d < M.SIG, moy = d < 2.2 * M.SIG;   // le retour : vert collé, jaune proche, rouge loin (blanc pendant une plongée et au compte à rebours)
        const col = pr || cache ? "rgba(255,255,255,.85)" : ok ? "#5BFFB0" : moy ? "#FFD25A" : "#FF6B7A"; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(S.doigt[0], S.doigt[1], 32, 0, 7); c.stroke();
        if (S.main) avPoignee(c, S.doigt[0], S.doigt[1], 32, S.main[0], S.main[1], col); }   // ⚡ la poignée tenue : le doigt dessous, le rond au-dessus
      else if (G.enJeu && !cache && !document.documentElement.classList.contains("ordi")) { S.vuPoignee = [L[0], L[1] + AV_POIGNEE]; avPoignee(c, L[0], L[1], 22, L[0], L[1] + AV_POIGNEE, "rgba(130,240,255,.95)", true, G.horloge); }   // ⚡ doigt levé : la poignée pend sous l'étincelle (pas pendant une plongée : elle la trahirait)
      if (pr) { avTexte(c, document.documentElement.classList.contains("ordi") ? "Clique sur l'étincelle et garde le bouton appuyé" : "Pose ton doigt sur la poignée", 160, 316, 17); avTexte(c, String(Math.ceil(M.PREP - G.t)), 160, 346, 28, "#FFE58A"); }
      else if (G.enJeu) { if (cache) avTexte(c, "⚡ Elle plonge dans la faille : continue !", 160, 342, 15, "#FFE58A");
        const r = Math.max(0, M.DUREE - tj); c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 232, 8, 80, 28, 14); c.fill(); avTexte(c, "⏱ " + Math.ceil(r) + " s", 272, 22, 15); } },
    toucher(G, x, y, t, type) { const S = G.s; if (t === "up") { S.doigt = S.main = null; return; } const r = avRondPoignee(x, y, type); S.doigt = r.rond; S.main = r.main; } }   // ⚡ (14/12) au doigt, le rond est AV_POIGNEE au-dessus (la poignée)
});
/* ---------- 🧱 « La pluie de blocs » (case du 23, 09/12/2026) : un jeu À NOUS (pas un habillage de Noël) ----------
   Le Fléau fait pleuvoir des blocs de pierre par une faille du plafond ; on glisse le doigt pour déplacer le héros et les esquiver. Chaque bloc qui
   s'écrase au sol sans te toucher = 1 point. 3 vies : un bloc sur la tête en coûte une (1 s d'invincibilité, comme partout). L'OMBRE de chaque bloc
   est au sol dès sa sortie : on sait toujours où il va tomber.
   · Doux au début (Théo : « les débuts sont trop durs ailleurs ») : les 20 premières secondes, un seul bloc à la fois, lent (2,5 s pour tomber),
     plus d'une seconde entre deux ; puis ça accélère sans fin : blocs plus rapides et plus larges, deux à la fois (dès 20 s), des rangées avec
     un seul trou (dès 40 s).
   · Même parcours pour tous (G.rp, instants nominaux) ; ✅ toujours faisable (comme les cadeaux de Noël) : un lâcher n'est accepté que si
     l'« humain parfait » (0,25 s pour voir, héros à 800 px/s) peut encore tout esquiver de partout où il le pouvait (avViable/avContient,
     js/10-avent.js) ; sinon une autre place (6 essais), puis le lâcher attend un peu.
   · Ce qu'on touche = ce qui est dessiné : le héros fait 24 px de large (12 de chaque côté), un bloc 2·w ; choc dès que le bas du bloc
     atteint la tête (y 328) jusqu'au sol (y 360). Aucun flou ni ombre portée à chaque image : fond dessiné une fois, formes pleines. */
const FA_PLUIE = { y0: 64, tete: 328, sol: 360, demi: 12, vmax: 900, x0: 20, x1: 300, pas: 4, h: 26, doux: 20, deux: 20, mur: 40, trou: 84,
  vk: 4, vfin: 700, pk: .012, pmin: .2, deuxK: .012, deuxMax: .8, murDe: 6, murVar: 3, largeMax: 36 };   // la montée après 20 s (réglée sur les robots)
/** la vitesse de chute (px/s) au temps t : 105 au départ, 135 à 20 s, puis +4 px/s chaque seconde (700 au plus) */
function faPluieV(t) { const P = FA_PLUIE; return t < P.doux ? 105 + t * 1.5 : Math.min(P.vfin, 135 + (t - P.doux) * P.vk) + Math.max(0, t - FA_TEM.t0); }   // 🌪️ tempête : +1 px/s chaque seconde après 2 min 30
/** le temps entre deux lâchers : 1,25 s → 0,95 s les 20 premières secondes, puis de moins en moins (0,2 s au plus serré) */
function faPluieP(t) { const P = FA_PLUIE; return t < P.doux ? 1.25 - t * .015 : Math.max(P.pmin, .95 - (t - P.doux) * P.pk); }
/** la fenêtre de danger d'un bloc : du moment où son bas atteint la tête du héros à celui où il s'écrase */
function faPluieFen(o) { const P = FA_PLUIE; return [o.ts + (P.tete - P.y0) / o.v, o.ts + (P.sol - P.y0) / o.v]; }
/** ✅ les nouveaux blocs laissent-ils l'humain parfait s'en sortir, de partout où il le pouvait ? */
function faPluieOk(G, neufs, tn) {
  const P = FA_PLUIE, en = G.s.b.filter(o => o.y < P.sol), tous = en.concat(neufs), qui = tn + AV_REACTION;
  const t1 = Math.max(...tous.map(o => faPluieFen(o)[1])) + .02; if (t1 <= qui) return true;
  const bloque = l => (t, m) => l.forEach(o => { const [a, b] = faPluieFen(o); if (t > a - .02 && t < b + .02) avEfface(m, P.x0, P.pas, o.x - o.w - P.demi - 2, o.x + o.w + P.demi + 2); });
  return avContient(avViable(P.x0, P.x1, P.pas, P.vmax, qui, t1, .01, bloque(tous)), avViable(P.x0, P.x1, P.pas, P.vmax, qui, t1, .01, bloque(en)));
}
/** une rangée de blocs avec un seul trou (de 84 px) centré en g */
function faPluieMur(g, bloc) {
  const P = FA_PLUIE, l = []; [[0, g - P.trou / 2], [g + P.trou / 2, 320]].forEach(([a, b]) => { const L = b - a; if (L < 12) return; const n = Math.ceil(L / 64), w = L / n / 2;
    for (let i = 0; i < n; i++) l.push(bloc(a + w + i * 2 * w, w - 1)); }); return l;
}
function faPluieInit(G) { const S = G.s; S.hx = 160; S.c = 160; S.b = []; S.p = .8; S.mur = FA_PLUIE.mur; S.pou = []; S.doigt = null; }
function faPluieMaj(G, dt) {
  const S = G.s, P = FA_PLUIE; S.hx += avBorne(S.c - S.hx, -P.vmax * dt, P.vmax * dt);
  S.p -= dt;
  while (S.p <= 0) { const tn = G.t + S.p, v = faPluieV(tn);
    const bloc = (x, w) => ({ x, w, v, ts: tn, y: P.y0, k: Math.floor(G.rp() * 4) });
    const mettre = l => l.forEach(o => { o.y = P.y0 + o.v * (G.t - tn); S.b.push(o); });
    if (tn >= S.mur) {   // 🧱 une rangée avec un seul trou
      S.mur = tn + P.murDe + G.rp() * P.murVar; let fait = false;
      for (let i = 0; i < 6 && !fait; i++) { const l = faPluieMur(50 + G.rp() * 220, bloc); if (faPluieOk(G, l, tn)) { mettre(l); fait = true; } }
      if (fait) { S.p += Math.max(.5, faPluieP(tn) * 1.8); continue; } }
    const large = () => 15 + G.rp() * Math.min(P.largeMax, 9 + tn * .22);
    let o1 = null; for (let i = 0; i < 6 && !o1; i++) { const w = large(), o = bloc(avBorne(20 + G.rp() * 280, w, 320 - w), w); if (faPluieOk(G, [o], tn)) o1 = o; }
    if (!o1) { S.p += .08; continue; }   // rien de faisable maintenant : on attend un peu
    mettre([o1]);
    if (tn > P.deux && G.rp() < Math.min(P.deuxMax, (tn - P.deux) * P.deuxK)) { const w = large(), dx = (G.rp() < .5 ? -1 : 1) * (o1.w + w + 40 + G.rp() * 120), o2 = bloc(o1.x + dx, w);   // le Fléau en lâche parfois deux
      if (o2.x - w > 0 && o2.x + w < 320 && faPluieOk(G, [o2], tn)) mettre([o2]); }
    S.p += faPluieP(tn); }
  for (let i = S.b.length - 1; i >= 0; i--) { const o = S.b[i]; o.y += o.v * dt;
    if (o.y >= P.tete && Math.abs(o.x - S.hx) < o.w + P.demi) { S.b.splice(i, 1); G.perdre(); avEclats(G, o.x, P.tete - 6, "#FF6B7A"); S.pou.push({ x: o.x, w: o.w, v: .35, choc: true }); continue; }
    if (o.y >= P.sol) { S.b.splice(i, 1); G.score++; if (G.score % 5 === 0) G.son("pop"); S.pou.push({ x: o.x, w: o.w, v: .35 }); } }
  S.pou.forEach(z => z.v -= dt); S.pou = S.pou.filter(z => z.v > 0);
}
/** 🧱 un bloc de pierre des mondes brisés : 2·w de large, 26 de haut, son bas en y ; k = sa couleur (4 roches) ; formes pleines seulement */
const FA_ROCHES = [["#4B6B5A", "#7FA88E", "#24382D"], ["#5A5470", "#8E86AE", "#2A2638"], ["#6B5A48", "#A88E70", "#382A1E"], ["#3F6470", "#76A2B0", "#1E3038"]];
function faBloc(c, x, y, w, k) {
  const R = FA_ROCHES[k % 4], h = FA_PLUIE.h; c.fillStyle = R[0]; c.strokeStyle = R[2]; c.lineWidth = 2; avRond(c, x - w, y - h, 2 * w, h, 4); c.fill(); c.stroke();
  c.fillStyle = R[1]; c.fillRect(x - w + 3, y - h + 3, 2 * w - 6, 4);
  c.strokeStyle = "#18D48A"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - w * .4, y - h + 8); c.lineTo(x - w * .1, y - h * .5); c.lineTo(x - w * .3, y - 4); c.moveTo(x - w * .1, y - h * .5); c.lineTo(x + w * .35, y - h * .45); c.stroke();
}
/** 🦸 le héros vu de face (pluie) : cape, corps à ta couleur, masque, bras levés ; 24 px de large = la zone qui compte */
function faHerosFace(c, x, y, col, t, bouge) {
  c.save(); c.translate(x, y); c.lineCap = "round";
  c.fillStyle = "#C1121F"; c.beginPath(); c.moveTo(-9, -22); c.lineTo(9, -22); c.lineTo(14 + (bouge && !reduit ? Math.sin(t * 18) * 2 : 0), 8); c.lineTo(-14, 8); c.closePath(); c.fill();
  c.strokeStyle = "#1A1033"; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-5, 10); c.moveTo(4, 0); c.lineTo(5, 10); c.stroke();
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -10, 9, 13, 0, 0, 7); c.fill(); c.strokeStyle = "#12062A"; c.lineWidth = 1.5; c.stroke();
  c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(-7, -18); c.lineTo(-11, -30); c.moveTo(7, -18); c.lineTo(11, -30); c.stroke();
  c.fillStyle = "#F2D0B0"; c.beginPath(); c.arc(0, -28, 7, 0, 7); c.fill();
  c.fillStyle = "#1A1033"; c.fillRect(-7, -31, 14, 4); c.fillStyle = "#fff"; c.fillRect(-4.5, -30.2, 2.5, 2); c.fillRect(2, -30.2, 2.5, 2);
  c.fillStyle = "#FFC94A"; c.beginPath(); c.moveTo(0, -15); c.lineTo(3, -10); c.lineTo(0, -5); c.lineTo(-3, -10); c.closePath(); c.fill();
  c.restore();
}
FA_FONDS_PLUS.pluie = () => faFondCache("pluie", x => { faCosmos(x, "#03140E", "#0C3324", [[160, 40, 170, "rgba(24,212,138,.22)"], [40, 300, 120, "rgba(52,230,255,.1)"], [290, 260, 120, "rgba(255,61,203,.1)"]]);
  // le plafond de roche et sa faille (la lueur qui bat est dessinée par-dessus, en simple trait)
  x.fillStyle = "#0A1F17"; x.beginPath(); x.moveTo(0, 0); x.lineTo(320, 0); x.lineTo(320, 54); for (let i = 16; i >= 0; i--) x.lineTo(i * 20, 50 + (i % 3) * 4 + (i % 2 ? 3 : -2)); x.closePath(); x.fill();
  x.fillStyle = "#123528"; for (let i = 0; i < 9; i++) x.fillRect(8 + i * 36, 40 + (i % 2) * 5, 22, 4);
  // le sol en dalles
  x.fillStyle = "#0E2A1F"; x.fillRect(0, 360, 320, 40); x.fillStyle = "#18D48A"; x.globalAlpha = .55; x.fillRect(0, 360, 320, 2); x.globalAlpha = 1;
  x.strokeStyle = "rgba(24,212,138,.22)"; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= 8; i++) { x.moveTo(i * 40 + (i % 2) * 10, 362); x.lineTo(i * 40 - 6, 400); } x.moveTo(0, 380); x.lineTo(320, 380); x.stroke();
  // des colonnes en ruine sur les côtés (décor, loin derrière)
  x.fillStyle = "rgba(24,212,138,.1)"; [[6, 150], [290, 190]].forEach(([a, h]) => { x.fillRect(a, 360 - h, 24, h); x.fillRect(a - 4, 360 - h, 32, 8); });
});
const FA_FAILLE_PLAFOND = [[12, 46], [40, 54], [66, 47], [98, 57], [126, 49], [160, 60], [194, 50], [222, 58], [254, 47], [282, 55], [308, 46]];
Object.assign(FA_DEFS, {
  pluie: { nom: "La pluie de blocs", ico: "🧱", unite: "blocs", vies: true, parcours: true, monde: 23, exemple: [214, 131, 58],
    regle: "Glisse le doigt pour déplacer le héros et esquiver les blocs : regarde leurs ombres au sol.",
    aide: "Le Fléau fait pleuvoir des blocs par la faille du plafond. Glisse le doigt pour déplacer ton héros : l'ombre au sol montre où chaque bloc va tomber. Chaque bloc esquivé = 1 point. 3 vies. Ça accélère !",
    init: faPluieInit, maj: faPluieMaj,
    toucher(G, x, y, t) { const S = G.s; if (t === "up") { S.doigt = null; return; } S.c = avBorne(x, FA_PLUIE.x0, FA_PLUIE.x1); S.doigt = x; },
    dessin(G, c, dt) { const S = G.s, P = FA_PLUIE; faFond(G, c, "pluie");
      // la faille du plafond : un trait qui bat (pas de flou)
      const bat = reduit ? .7 : .55 + .35 * Math.sin(G.horloge * 3);
      c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = "rgba(24,212,138," + (bat * .35).toFixed(2) + ")"; c.lineWidth = 10; c.beginPath(); FA_FAILLE_PLAFOND.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke();
      c.strokeStyle = "rgba(200,255,230," + bat.toFixed(2) + ")"; c.lineWidth = 2.5; c.stroke();
      // les ombres au sol (de plus en plus nettes quand le bloc approche, rouges juste avant le choc), puis les blocs
      S.b.forEach(o => { const f = avBorne((o.y - P.y0) / (P.sol - P.y0), 0, 1); c.fillStyle = f > .72 ? "rgba(255,80,100," + (.25 + f * .35).toFixed(2) + ")" : "rgba(0,0,0," + (.25 + f * .35).toFixed(2) + ")";
        c.beginPath(); c.ellipse(o.x, P.sol + 5, o.w * (.7 + f * .3), 4 + f * 2, 0, 0, 7); c.fill(); });
      S.b.forEach(o => faBloc(c, o.x, o.y, o.w, o.k));
      // la poussière d'un bloc écrasé
      S.pou.forEach(z => { const a = z.v / .35; c.fillStyle = z.choc ? "rgba(255,107,122," + (a * .7).toFixed(2) + ")" : "rgba(160,220,190," + (a * .5).toFixed(2) + ")";
        for (let i = -2; i <= 2; i++) c.fillRect(z.x + i * z.w * .45 - 3, P.sol - 4 - (1 - a) * (14 + Math.abs(i) * 4), 6, 4); });
      faHerosFace(c, S.hx, P.sol - 2, G.couleur, G.horloge, Math.abs(S.c - S.hx) > 2);
      if (S.doigt !== null && S.doigt !== undefined && G.enJeu) { c.strokeStyle = "rgba(255,255,255,.4)"; c.setLineDash([4, 5]); c.lineWidth = 1.5; c.beginPath(); c.arc(S.doigt, 388, 9, 0, 7); c.stroke(); c.setLineDash([]); }
      if (G.enJeu && G.t < 4) avTexte(c, "Glisse le doigt · regarde les ombres", 160, 120, 15, "rgba(255,255,255," + Math.min(1, 4 - G.t).toFixed(2) + ")");
      avMajEclats(G, c, dt); } }
});
/** les bornes de l'appli = celles du serveur (Failles.js) : un score hors bornes ne part pas */
const FA_BORNES = { portails: [0, 1e12], marteau: [0, 1e12], fragments: [0, 1e12], poing: [0.1, 1e12], ecussons: [0.1, 1e12], gemme: [0, 1e12], sequence: [0, 1e12], toile: [0, 1e12],
  decollage: [1, 1e12], sbire: [0, 1e12], mondes: [0, 1e12], lessive: [0, 1e12], compte: [0, 1e12], reacteurs: [0, 1e12], surf: [0, 1e12], soucoupe: [0, 1e12], suisfaille: [0, 100], pluie: [0, 1e12], detail: [0, 1e12], dechiree: [0, 1000], etoiles: [0, 1e12], recoud: [0, 100] };   // 🔓 15/12/2026 (Théo) : plus aucun score ni temps maximum (1e12), comme le serveur ; seul le % de « Suis la faille » reste sur 100
/* ---------- 🌀 LES VARIANTES (Théo, 16/12/2026 : « il faut que ça soit bien implémenté ») ----------
   Chaque jeu repris de Noël 2026 reçoit, en cours de partie, une variante liée aux Failles (la faille « déraille » le jeu) : 🌊 houle au surf (le miroir jusqu'au 17/12),
   🌫️ brouillard à la soucoupe, 💨 aspiration à la lessive, ⏳ temps qui hoquette à « Compte les héros », etc. (FA_VARIANTE.L : le jeu → sa variante).
   · Elle arrive après 20 s de partie (FA_VARIANTE.QUAND) ; les jeux plus courts que ça l'ont à mi-partie : décollage dès le 2e essai, poing à
     mi-course, écussons à la 4e paire, « Suis la faille » à mi-parcours (12 s notées). Elle est annoncée sur la case du jour (faOuvrirCase), puis
     le jeu se fige 1,5 s avec un message qui dit ce qui change (⏸️ faVarPauser, plus bas), et une pastille la rappelle à côté du score.
   · Déterministe : aucun Math.random ; ce qui est tiré au hasard vient de FA_VARIANTE.graine(jeu) (le même tirage pour tout le monde, à chaque partie),
     de l'état du jeu et du temps de jeu. « Suis la faille » : le demi-tour de l'étincelle est DANS le moteur commun (FAILLE_MOTEUR.allure), donc le
     serveur, qui rejoue la trace du doigt, trouve exactement le même %. Les autres jeux ne sont pas rejoués au serveur (il n'a que le score, le jeton
     et la durée) : une variante ne fait que compliquer le jeu, jamais marquer plus vite, donc les plafonds de vitesse du serveur restent justes.
   · Bloc FA-VARIANTE-MOTEUR : texte identique au caractère près dans app_scripts/versus/Failles.js (outils/tester-failles.js le vérifie).
   · Les durées sont recalées avec les robots sur celles de Noël 2026 : outils-tests/tfailles-equilibre.js ; test des variantes : outils-tests/tfailles-variantes.js.
   · 👁️ Aperçu admin : chaque case annonce sa variante ; « ⏩ Variante dès le départ » (aperçu seulement) la fait arriver après 2 s pour l'essayer vite. */
/* FA-VARIANTE-MOTEUR-DEBUT */
/** 🌀 les variantes des Failles : LE BLOC COMMUN, texte identique dans l'appli (js/29-failles.js) et le serveur (versus/Failles.js).
 *  L[jeu] = [icône, nom, ce qui change (une phrase), quand elle arrive : "t" après QUAND s, "essai" dès le 2e essai, "mi" à mi-course, "paires" à la 4e paire, "faille" à mi-parcours, "photo" à la 6e photo, "rune" à la 4e faille]. */
var FA_VARIANTE = (function () {
  var QUAND = 20, TOT = 2;
  var L = {
    decollage: ["👻", "La rune fantôme", "Les runes s'éteignent un instant, puis se rallument : attends la vraie extinction.", "essai"],
    portails: ["👻", "Les mirages", "Un intrus sur trois a son mirage dans un autre portail : le toucher ne sert à rien.", "t"],
    sbire: ["🔀", "Le sbire qui saute", "Le sbire différent saute dans une autre case (la barre se recharge).", "t"],
    mondes: ["🔄", "Les mondes s'échangent", "Glace et lave changent de côté toutes les 8 secondes.", "t"],
    lessive: ["💨", "L'aspiration", "La faille aspire le fil : deux capes échangent leur place, souvent.", "t"],
    marteau: ["🌊", "La plaque qui ondule", "La plaque accélère et ralentit sans arrêt.", "t"],
    compte: ["⏳", "Le temps qui hoquette", "La troupe se fige un instant, puis saute en avant.", "t"],
    reacteurs: ["🌬️", "Le vent de faille", "Un vent de face pousse les piles en arrière pendant leur chute, plus ou moins fort.", "t"],
    surf: ["🌊", "La houle", "Un courant pousse ta planche d'un côté, puis de l'autre : compense avec ton doigt.", "t"],
    fragments: ["👻", "Les fragments fantômes", "En tombant, chaque fragment s'efface un instant : touche-le quand même.", "t"],
    poing: ["🌀", "Le contre-courant", "La faille repousse tous les poings : tape encore plus vite.", "mi"],
    ecussons: ["🔀", "Les écussons qui s'échangent", "Toutes les deux erreurs, deux écussons cachés échangent leur place.", "paires"],
    soucoupe: ["🌫️", "Le brouillard", "La brume cache les colonnes au loin : tu les vois au dernier moment.", "t"],
    gemme: ["👻", "Les casques qui s'effacent", "Pendant le mélange, les casques disparaissent un instant.", "t"],
    sequence: ["⏪", "À rebours", "Une manche sur trois, refais les lumières à l'envers.", "t"],
    toile: ["🔁", "Le miroir brisé", "La toile repasse à l'endroit, puis en miroir, toutes les 8 secondes.", "t"],
    suisfaille: ["🔀", "Le demi-tour", "L'étincelle fait demi-tour, puis repart : suis-la.", "faille"],
    detail: ["🪞", "La vue retournée", "La photo du bas passe en miroir : gauche et droite s'échangent.", "t"],
    dechiree: ["🔀", "Les morceaux mélangés", "Les morceaux tombent à la mauvaise place : reconnais quand même le lieu.", "photo"],
    etoiles: ["🌪️", "La bourrasque", "Le vent tourbillonne : les étoiles zigzaguent en tombant.", "t"],
    recoud: ["👻", "La faille qui s'efface", "Les traits disparaissent après un instant : recouds de mémoire.", "rune"]
  };
  /** le tirage d'une variante : le même pour tout le monde et à chaque partie (FNV-1a puis mulberry32, comme avParcours) */
  function graine(id) {
    var h = 2166136261, t = "failles·" + id + "·variante·2027";
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    var a = h >>> 0 || 1;
    return function () { a = (a + 0x6D2B79F5) | 0; var x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  /** quand elle arrive, en mots (la case du jour) */
  function quand(id) { var q = L[id] ? L[id][3] : ""; return q === "essai" ? "Dès le 2e essai" : q === "mi" ? "À mi-course" : q === "paires" ? "À la 4e paire" : q === "faille" ? "À mi-parcours" : q === "photo" ? "Dès la 6e photo" : q === "rune" ? "Dès la 4e faille" : "Après " + QUAND + " s"; }
  return { QUAND: QUAND, TOT: TOT, L: L, graine: graine, quand: quand };
})();
/* FA-VARIANTE-MOTEUR-FIN */
/** 👁️ aperçu admin : la variante arrive après 2 s (le bouton « ⏩ Variante dès le départ » de la case) ; jamais pour un joueur */
let FA_VAR_TOT = false;
/** la variante est-elle là ? (lu par les dessins et par les robots des tests) */
const faVarOn = G => !!(G && G.var && G.var.on);
/** la variante doit-elle arriver maintenant ? */
function faVarArrivee(id, G) {
  const q = FA_VARIANTE.L[id][3], S = G.s, tot = !!G.varTot;
  if (q === "essai") return tot || (S.es && S.es.length + S.fx >= 1 && S.ph === "feux");
  if (q === "mi") return tot || S.d >= 125;
  if (q === "paires") return tot || (S.k && S.k.filter(k => k.ok).length >= 8);
  if (q === "photo") return tot || S.r >= 5;
  if (q === "rune") return tot || S.r >= 3;
  if (q === "faille") return G.t >= FAILLE_MOTEUR.PREP + FAILLE_MOTEUR.VIRE[0] - .6;
  return G.t >= (tot ? FA_VARIANTE.TOT : FA_VARIANTE.QUAND);
}
/** ⚠️ le préavis (Théo, 16/12/2026) : « La faille se réveille… » pendant 2 s juste avant la variante, et l'écran du jeu tremble un peu.
 *  Purement visuel : rien du jeu ni du moment de la variante ne change (hors du bloc commun avec le serveur). Quand le préavis commence :
 *  après 18 s (aperçu admin « ⏩ » : dès le départ, la variante arrive à 2 s) ; « Suis la faille » 2 s avant le demi-tour ; poing : dès le 1er coup
 *  (la mi-course vient 1,3 à 4 s plus tard) ; décollage : à la fin du 1er essai (la pause de 1,2 s avant le 2e) ;
 *  écussons : à la 3e paire trouvée (2 s, la 4e paire peut venir plus tard). Il s'efface à l'arrivée de la variante. */
const FA_PREAVIS = 2;
function faVarPreavis(id, G) {
  const q = FA_VARIANTE.L[id][3], S = G.s, tot = !!G.varTot;
  if (q === "essai") return !tot && S.es && S.es.length + S.fx >= 1 && S.ph === "pause";
  if (q === "mi") return !tot && S.d > 0;   // la course est courte (la mi-course vient 1,3 à 4 s après le 1er coup) : dès le 1er coup de poing
  if (q === "paires") return !tot && S.k && S.k.filter(k => k.ok).length >= 6;
  if (q === "photo") return !tot && S.r >= 4;
  if (q === "rune") return !tot && S.r >= 2;
  if (q === "faille") return G.t >= FAILLE_MOTEUR.PREP + FAILLE_MOTEUR.VIRE[0] - .6 - FA_PREAVIS;
  return G.t >= (tot ? FA_VARIANTE.TOT : FA_VARIANTE.QUAND) - FA_PREAVIS;
}
/** 🌫️ le brouillard de la soucoupe, dessiné UNE fois hors écran (aucun dégradé recréé à chaque image) */
let FA_BRUME = null;
function faBrumeCache() {
  if (FA_BRUME) return FA_BRUME; const dpr = 1, cv = document.createElement("canvas"); cv.width = FA_BRUME_L * dpr; cv.height = 400 * dpr;
  const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); const g = c.createLinearGradient(0, 0, 190, 0);
  // (dpr 1 : une brume n'a pas de détail, deux fois moins de pixels à recopier à chaque image)
  // (Théo, 17/12/2026 : « pas assez présent ») un voile léger sur 150 px (on voit encore à travers), puis la brume épaisse : x = 150 est le bord (faBrumeBord)
  g.addColorStop(0, "rgba(176,206,170,0)"); g.addColorStop(.5, "rgba(176,206,170,.4)"); g.addColorStop(.84, "rgba(170,200,164,.9)"); g.addColorStop(1, "rgba(160,192,156,.98)"); c.fillStyle = g; c.fillRect(0, 0, 190, 400);
  c.fillStyle = "rgba(160,192,156,.98)"; c.fillRect(190, 0, FA_BRUME_L - 190, 400);   // au-delà, la brume est pleine jusqu'au bout de l'écran
  c.fillStyle = "rgba(220,240,214,.2)"; for (let i = 0; i < 20; i++) { c.beginPath(); c.ellipse(200 + (i % 4) * 80, 22 + Math.floor(i / 4) * 80 + (i % 2) * 30, 58, 13, 0, 0, 7); c.fill(); }
  c.fillStyle = "rgba(120,160,118,.22)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(220 + (i % 3) * 70, 60 + i * 52, 40, 11, 0, 0, 7); c.fill(); }
  return (FA_BRUME = cv);
}
/** 🌊 la houle du surf : écart planche/doigt de min à max px, qui varie de vit px/s au plus */
const FA_HOULE = { min: 22, max: 40, vit: 26 };
/** 🌫️ le bord du brouillard (x à l'écran) : une colonne n'apparaît qu'en passant sous ce bord (au-delà, la brume épaisse la cache).
 *  (Théo, 17/12/2026 : « il n'est pas assez présent, il sert à rien ») Devant ce bord, un VOILE léger (on voit à travers) qui s'élargit en 20 s :
 *  de 75 px à 195 px (dessin), la brume couvre alors de 32 % à 70 % de l'écran. Le bord, lui, reste où il était (FA_BRUME_X, 292) :
 *  mesuré le 17/12/2026, le cacher plus près de la soucoupe fait perdre l'« humain parfait » avant 45 s (à 240-250) et effondre le robot bon
 *  (×0,56 à 260, alors qu'il doit tenir 85 s au moins), et même 294 → 290 faisait bondir le robot moyen (×1,65 : les parties des robots
 *  changent beaucoup pour un rien) ; il ne recule jamais à moins de FA_BRUME_VOIR s de vol devant la soucoupe. */
const FA_BRUME_L = 480, FA_BRUME_X = [292, 292], FA_BRUME_VOIR = .45;
function faBrumeBord(G, V) { const k = Math.min(1, Math.max(0, (G.t - V.t) / 20)), b = FA_BRUME_X[0] + (FA_BRUME_X[1] - FA_BRUME_X[0]) * k;
  return Math.max(b, 98 + avChemV(G.t) * FA_BRUME_VOIR) + (reduit ? 0 : 6 * Math.sin(G.t * .8)); }
/** chaque variante : init (au départ de la partie), debut (à son arrivée), avant / apres (autour du pas du moteur), toucher (avant le moteur ; false = rien),
 *  apresToucher, dessin (par-dessus le jeu). V = G.var ; V.miroirX : le doigt est inversé gauche ↔ droite ; V.evt : l'instant du dernier « coup » de la faille. */
const FA_VARS = {
  // 👻 décollage : dès le 2e essai, une fausse extinction (0,2 s) pendant l'attente ; toucher à ce moment = faux départ, comme d'habitude
  decollage: { avant(G, dt, V) { const S = G.s; if (S.ph !== "feux" || V.lum === S.lum) return; V.lum = S.lum;
      const tf = S.att > .75 ? S.lum[4] + .2 + V.rp() * (S.att - .65) : S.lum[3] + .12 + V.rp() * Math.max(0, S.lum[4] - S.lum[3] - .42); V.fk = [tf, tf + .2]; } },
  // 👻 portails : un mirage (translucide) dans un portail vide pour chaque intrus qui sort ; le toucher ne fait rien (le moteur n'y trouve personne)
  portails: { init(G, V) { V.mir = []; V.vus = new Set(); },
    apres(G, dt, V) { const S = G.s;
      S.tr.forEach((t, i) => { const k = i + ":" + t.t0; if (t.type !== "lutin" || V.vus.has(k)) return; V.vus.add(k); if (V.vus.size % 3) return;   // un intrus sur trois
        const libres = S.tr.map((z, j) => j).filter(j => !S.tr[j].type && !V.mir.some(m => m.j === j)); if (!libres.length) return;
        V.mir.push({ j: libres[Math.floor(V.rp() * libres.length)], t0: G.t, fin: G.t + Math.max(.3, t.vie) }); });
      V.mir = V.mir.filter(m => m.fin > G.t && !S.tr[m.j].type); },
    dessin(G, c, dt, V) { const S = G.s; V.mir.forEach(m => { const t = S.tr[m.j], h = Math.min(1, (G.t - m.t0) * 6, (m.fin - G.t) * 6);
      c.save(); c.beginPath(); c.rect(t.x - 50, t.y - 96, 100, 100); c.clip(); c.globalAlpha = .42 + (reduit ? 0 : .12 * Math.sin(G.horloge * 18 + m.j));
      faIntrus(c, t.x + (reduit ? 0 : Math.sin(G.horloge * 25 + m.j) * 2), t.y + 30 - h * 58, 1.25, m.j); c.restore(); faPortailSol(c, t.x, t.y + 4, 46, 15, m.j, true, G.horloge); }); } },
  // 🔀 sbire : 0,3 à 0,6 s après chaque nouvelle grille, le différent saute ailleurs et la barre se recharge (toujours faisable : tout le temps de chercher)
  sbire: { avant(G, dt, V) { const S = G.s; if (V.grille !== S.v) { V.grille = S.v; V.saut = .3 + V.rp() * .3; V.saute = false; V.ecoule = 0; } },   // une nouvelle grille = un nouvel objet S.v (avNouvelleGrille)
    apres(G, dt, V) { const S = G.s; if (V.grille !== S.v) return; V.ecoule += dt;
      if (!V.saute && V.ecoule >= V.saut) { const n = S.n * S.n; V.de = S.d; S.d = (S.d + 1 + Math.floor(V.rp() * (n - 1))) % n; V.saute = true; S.reste = S.lim; V.evt = G.t; } },
    dessin(G, c, dt, V) { const S = G.s; if (G.t - V.evt > .35 || V.de === undefined || reduit) return; const n = S.n, z = 300 / n, a = (G.t - V.evt) / .35;
      c.globalAlpha = 1 - a; c.strokeStyle = "#FF3DCB"; c.lineWidth = 3; c.beginPath(); c.arc(10 + (V.de % n + .5) * z, 58 + (Math.floor(V.de / n) + .5) * z, z * (.3 + a * .4), 0, 7); c.stroke(); c.globalAlpha = 1; } },
  // 🔄 mondes : glace et lave changent de côté toutes les 8 s (jamais pendant qu'un morceau attend son tri) ; tout le jeu est dessiné en miroir
  mondes: { debut(G, V) { V.prochain = G.t; V.nInv = 0; V.vite = true; },   // la 1re bascule tout de suite, même si un morceau attend : la pause laisse le temps de voir
    avant(G, dt, V) { const b = G.s.b; if (G.t >= V.prochain && (V.vite || !b || b.c !== null)) { V.vite = false; V.inv = !V.inv; V.miroirX = V.inv; V.prochain = G.t + 8; V.evt = G.t; V.nInv++; faVarPauser(G, V, FA_VAR_PAUSE_BIS); } } },   // ⏸️ chaque bascule : courte pause + « Ça s'inverse ! »
  // 💨 lessive : toutes les 2,6 s, deux capes du fil échangent leur place (la cape choisie suit) ; jamais pendant le changement de fil
  lessive: { debut(G, V) { V.prochain = G.t + .6; },
    apres(G, dt, V) { const S = G.s; if (G.t < V.prochain || S.nv) return; V.prochain = G.t + 2.6;
      const l = S.l.map((z, i) => i).filter(i => !S.l[i].ok); if (l.length < 2) return;
      const a = l[Math.floor(V.rp() * l.length)], r = l.filter(i => i !== a), b = r[Math.floor(V.rp() * r.length)];
      const z = S.l[a]; S.l[a] = S.l[b]; S.l[b] = z; if (S.sel === a) S.sel = b; else if (S.sel === b) S.sel = a; S.err = null; V.sw = [a, b]; V.evt = G.t; },
    dessin(G, c, dt, V) { if (!V.sw || G.t - V.evt > .5 || reduit) return; const p = i => [35 + (i % 6) * 50, i < 6 ? 140 : 280], [x1, y1] = p(V.sw[0]), [x2, y2] = p(V.sw[1]), a = (G.t - V.evt) / .5;
      c.globalAlpha = 1 - a; c.strokeStyle = "#9AF0FF"; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 60, x2, y2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; } },
  // 🌊 marteau : la plaque accélère et ralentit (vitesse × 0,45 à × 1,55, un tour toutes les 1,7 s)
  marteau: { avant(G, dt, V) { const c0 = G.s.c; if (!c0) return; if (V.c !== c0) { V.c = c0; V.v0 = c0.v; V.ph = V.rp() * 6.28; } c0.v = V.v0 * (1 + .55 * Math.sin((G.t - V.t) * 3.7 + V.ph)); } },
  // ⏳ compte : le défilé se fige un instant (30 % d'un battement de 0,65 à 0,95 s) puis saute en avant ; même durée totale, même réponse
  compte: { avant(G, dt, V) { const S = G.s; if (V.l !== S.l) { V.l = S.l; V.per = .65 + V.rp() * .3; } } },
  // 🌬️ réacteurs : un vent de face pousse les piles en arrière (0 à 28 px/s, un cycle toutes les 14 s : deux réacteurs qui se suivent ont presque le même vent).
  // Toujours vers l'arrière : on lâche un peu PLUS TARD qu'à Noël, donc chaque réacteur reste visible au moins aussi longtemps (0,27 s, FA_REAC.voir) ;
  // un vent vers l'avant forçait à lâcher plus tôt et rendait certains réacteurs impossibles (mesuré avec l'humain parfait). Un réacteur n'est raté
  // que 28 px plus loin (faReacMaj) : une pile poussée en arrière peut encore l'atteindre.
  // (Théo, 17/12/2026 : « je ne ressens rien ») avant : 0 à 20 px/s, à peine 12 px de déviation ; désormais FA_VENT.min à FA_VENT.max px/s (7 à 30 px de
  // déviation sur une chute, recalé avec les robots : bon 118 s, comme avant), des rafales qui se voient (traînées plus longues et plus nombreuses quand ça souffle fort) et une jauge « 🌬️ ◀◀◀ ».
  reacteurs: { debut(G, V) { V.ph = V.rp() * 6.28; V.w = 0; },
    avant(G, dt, V) { const k = .5 + .5 * Math.sin((G.t - V.t) * .45 + V.ph); V.w = -(FA_VENT.min + (FA_VENT.max - FA_VENT.min) * k) * Math.min(1, (G.t - V.t) / 2.5); /* il se lève en 2,5 s : une pile déjà lâchée n'est pas déviée d'un coup */ G.s.c.forEach(o => { o.x += V.w * dt; }); },
    dessin(G, c, dt, V) { const f = -V.w / FA_VENT.max;   // la force, de 0 à 1
      if (!reduit) { V.ventX = (V.ventX || 0) + V.w * 7 * dt; const n = 6 + Math.round(8 * f), L = 18 + 60 * f; c.strokeStyle = "rgba(210,245,255," + (.28 + .3 * f).toFixed(2) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath();
        for (let i = 0; i < n; i++) { const y = 70 + ((i * 47) % 260), x = ((i * 89 + V.ventX) % 400 + 400) % 400 - 40; c.moveTo(x, y); c.quadraticCurveTo(x + L * .5, y - 4, x + L, y); } c.stroke(); c.lineCap = "butt"; }
      c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 196, 42, 116, 26, 13); c.fill(); avTexte(c, "🌬️", 212, 55, 14);
      const nb = f > .75 ? 3 : f > .4 ? 2 : 1; for (let i = 0; i < 3; i++) avTexte(c, "◀", 236 + i * 14, 55, 14, i < nb ? "#9AF0FF" : "rgba(255,255,255,.25)");
      avTexte(c, nb === 3 ? "fort" : nb === 2 ? "moyen" : "faible", 290, 55, 11, "#E8FBFF"); } },
  // 🌊 surf : LA HOULE (Théo, 17/12/2026 : remplace le miroir, en double avec l'événement « Le Miroir » du 12 et la toile). Un courant pousse la planche
  // d'un côté (de FA_HOULE.min à FA_HOULE.max px d'écart avec le doigt), et change de sens toutes les 3,5 à 6 s (tirage FA_VARIANTE.graine). L'écart
  // monte ou descend de FA_HOULE.vit px/s au plus : la planche dérive doucement, le doigt compense. Le doigt de 0 à 320 donne toujours une planche
  // de 40 à 280 (là où passe toujours un chemin, avLugeOk). Une flèche suit la planche et la jauge « 🌊 ▶▶ » dit le sens et la force.
  surf: { debut(G, V) { V.off = 0; V.sens = V.rp() < .5 ? -1 : 1; V.amp = FA_HOULE.min + V.rp() * (FA_HOULE.max - FA_HOULE.min); V.bascule = G.t + 3.5 + V.rp() * 2.5; V.tourne = -9; V.c0 = G.s.c; faSurfZone(G, true); },
    avant(G, dt, V) { if (G.t >= V.bascule) { V.sens = -V.sens; V.amp = FA_HOULE.min + V.rp() * (FA_HOULE.max - FA_HOULE.min); V.bascule = G.t + 3.5 + V.rp() * 2.5; V.tourne = G.t; }
      V.off += avBorne(V.sens * V.amp - V.off, -FA_HOULE.vit * dt, FA_HOULE.vit * dt); G.s.c = avBorne(V.c0 + V.off, 16, 304); },
    toucher(G, x, y, t, V) { V.c0 = x; },   // le doigt tel quel (0 à 320), avant la houle
    apresToucher(G, V) { G.s.c = avBorne(V.c0 + (V.off || 0), 16, 304); },
    garde(G) { faSurfZone(G, false); },
    dessin(G, c, dt, V) { const S = G.s, f = Math.abs(V.off) / FA_HOULE.max, d = Math.sign(V.off) || V.sens;
      if (!reduit) { V.hx = (V.hx || 0) + V.off * 2.2 * dt; c.strokeStyle = "rgba(120,225,255," + (.3 + .4 * f).toFixed(2) + ")"; c.lineWidth = 2.5; c.beginPath();
        for (let i = 0; i < 7; i++) { const y = 150 + i * 36, x = ((i * 97 + V.hx) % 380 + 380) % 380 - 30; c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 6, x + 20, y); c.quadraticCurveTo(x + 30, y + 6, x + 40, y); } c.stroke(); }
      if (f > .15) { c.globalAlpha = Math.min(1, f * 1.4); avTexte(c, d > 0 ? "»" : "«", S.x + d * 32, 102, 34, "#9AF0FF"); c.globalAlpha = 1; }   // la flèche, à côté de la planche
      c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 196, 8, 116, 28, 14); c.fill(); avTexte(c, "🌊", 212, 22, 14);
      const nb = f > .75 ? 3 : f > .4 ? 2 : 1; for (let i = 0; i < 3; i++) avTexte(c, d > 0 ? "▶" : "◀", d > 0 ? 236 + i * 14 : 264 - i * 14, 22, 14, i < nb ? "#9AF0FF" : "rgba(255,255,255,.25)");
      avTexte(c, d > 0 ? "droite" : "gauche", 290, 22, 11, "#E8FBFF");
      const k = G.t - V.tourne; if (k >= 0 && k < 1.2) { c.globalAlpha = Math.min(1, (1.2 - k) * 3); c.fillStyle = "rgba(18,6,42,.6)"; avRond(c, 60, 48, 200, 32, 14); c.fill(); c.strokeStyle = "#34E6FF"; c.lineWidth = 2; avRond(c, 60, 48, 200, 32, 14); c.stroke();
        avTexte(c, "🌊 La houle tourne " + (V.sens > 0 ? "▶" : "◀"), 160, 64, 15, "#FFE14A"); c.globalAlpha = 1; } } },
  // 👻 fragments : chaque fragment né après l'arrivée s'efface de 0,55 à 0,9 s après sa naissance (il reste touchable)
  fragments: {},
  // 🌀 poing : à mi-course, la faille repousse tous les poings (14 px/s)
  poing: { avant(G, dt, V) { const S = G.s; if (S.d < 250) S.d = Math.max(0, S.d - 14 * dt); S.b.forEach(b => { if (b.d < 250) b.d = Math.max(0, b.d - 14 * dt); }); },
    dessin(G, c, dt, V) { if (reduit) return; c.strokeStyle = "rgba(255,61,203,.45)"; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 6; i++) { const x = 300 - ((G.horloge * 60 + i * 50) % 260), y = 120 + i * 40; c.moveTo(x, y); c.lineTo(x - 14, y - 6); c.moveTo(x, y); c.lineTo(x - 14, y + 6); } c.stroke(); } },
  // 🔀 écussons : toutes les deux erreurs (quand les deux cartes se referment), deux écussons cachés échangent leur place
  ecussons: { init(G, V) { V.att = 0; V.n = 0; V.err = 0; },
    apres(G, dt, V) { const S = G.s; if (V.att > 0 && S.att <= 0 && ++V.err % 2 === 0) { const l = S.k.map((k, i) => i).filter(i => !S.k[i].ok && !S.k[i].vu);
        if (l.length >= 2) { const a = l[Math.floor(V.rp() * l.length)], r = l.filter(i => i !== a), b = r[Math.floor(V.rp() * r.length)], z = S.k[a].id; S.k[a].id = S.k[b].id; S.k[b].id = z; V.sw = [a, b]; V.n++; V.evt = G.t; } }
      V.att = S.att; },
    dessin(G, c, dt, V) { if (!V.sw || G.t - V.evt > .6) return; const E = FA_ECU, p = n => [E.x0 + (n % 4) * (E.w + E.gx) + E.w / 2, E.y0 + Math.floor(n / 4) * (E.h + E.gy) + E.h / 2], a = (G.t - V.evt) / .6;
      c.globalAlpha = 1 - a; c.strokeStyle = "#FFC94A"; c.lineWidth = 4; V.sw.forEach(n => { const [x, y] = p(n); avRond(c, x - E.w / 2 - 2, y - E.h / 2 - 2, E.w + 4, E.h + 4, 12); c.stroke(); });
      const [x1, y1] = p(V.sw[0]), [x2, y2] = p(V.sw[1]); c.setLineDash([6, 5]); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; } },
  // 🌫️ soucoupe : la brume cache tout ce qui est à plus de ~195 px devant la soucoupe (le bord respire de ± 10 px)
  soucoupe: { avant(G, dt, V) { V.brume = faBrumeBord(G, V); }, garde(G) { faSoucZone(G); },
    dessin(G, c, dt, V) { const b = V.brume || FA_BRUME_X[0], k = .5 + .8 * Math.min(1, Math.max(0, (G.t - V.t) / 20)), im = faBrumeCache();   // le voile s'élargit en 20 s (k × 150 px)
      c.drawImage(im, 0, 0, 150, 400, b - 150 * k, 0, 150 * k, 370); c.drawImage(im, 150, 0, FA_BRUME_L - 150, 400, b, 0, FA_BRUME_L - 150, 370); } },
  // 👻 gemme : à chaque manche, un échange du mélange (tiré au sort) se fait casques effacés
  gemme: { avant(G, dt, V) { const S = G.s; if (V.r !== S.r || V.sw !== S.sw) { V.r = S.r; V.sw = S.sw; V.kc = S.sw ? Math.floor(V.rp() * S.sw.length) : -1; } } },
  // ⏪ séquence : une manche sur trois (à partir de l'arrivée), la séquence se refait à l'envers ; remise à l'endroit à la fin de la manche
  sequence: { init(G, V) { V.n = 0; V.rev = false; V.ph = ""; },
    apres(G, dt, V) { const S = G.s; if (S.ph === "joue" && V.ph !== "joue") { V.n++; if (V.n % 3 === 1 && S.seq.length > 1) { S.seq.reverse(); V.rev = true; V.evt = G.t; } } V.ph = S.ph; },
    apresToucher(G, V) { const S = G.s; if (V.rev && S.ph === "pause") { const l = S.seq.pop(); S.seq.reverse(); S.seq.push(l); V.rev = false; V.ph = S.ph; } } },
  // 🔁 toile : à l'endroit 8 s, en miroir 8 s… (le jeu est déjà en miroir : la variante le remet à l'endroit par moments)
  // (Théo, 17/12/2026 : « même problème que le surf ») À CHAQUE bascule : courte pause + « 🔁 À l'endroit ! » / « 🪞 En miroir ! », la toile garde le
  // même doigt (elle glisse vers sa nouvelle place, le monde figé), les bombes proches sont avalées, et 1 s de bouclier après la reprise.
  toile: { debut(G, V) { V.prochain = G.t; V.nInv = 0; },
    avant(G, dt, V) { if (G.t >= V.prochain) { V.endroit = !V.endroit; V.miroirX = V.endroit; V.prochain = G.t + 8; V.evt = G.t; V.nInv++;
      if (V.doigt && !window.FA_VAR_SANS_PAUSE) G.s.c = avBorne(320 - G.s.c, 36, 284); faVarPauser(G, V, V.nInv > 1 ? FA_VAR_PAUSE_BIS : FA_VAR_PAUSE); faToileZone(G, true); } },
    pause(G, dt, V) { const S = G.s; S.hx += avBorne(S.c - S.hx, -1100 * dt, 1100 * dt); },
    garde(G) { faToileZone(G, false); } },
  // 🔀 « Suis la faille » : le demi-tour est dans le moteur commun (FAILLE_MOTEUR.allure, rejoué au serveur) ; ici, seulement l'annonce
  suisfaille: {}
};
/** ⏳ compte : le temps du défilé vu par le joueur (figé 30 % de chaque battement, puis il rattrape) */
function faVarTm(G) { const S = G.s, V = G.var; if (!faVarOn(G) || V.l !== S.l || !V.per) return S.tm; const P = V.per, k = Math.floor(S.tm / P), f = S.tm / P - k; return (k + (f < .3 ? 0 : (f - .3) / .7)) * P; }
/** 👻 fragments : ce fragment est-il effacé en ce moment ? */
function faVarCache(G, f) { return faVarOn(G) && f.t0 >= G.var.t && G.t - f.t0 >= .55 && G.t - f.t0 < .9; }
/** 👻 décollage : la fausse extinction en cours ? */
function faVarEteint(G) { const V = G.var, S = G.s; return faVarOn(G) && V.fk && S.ph === "feux" && S.tm >= V.fk[0] && S.tm < V.fk[1]; }
/** 👻 gemme : les casques sont-ils effacés en ce moment ? */
function faVarCasques(G) { const V = G.var, S = G.s; return faVarOn(G) && S.ph === "melange" && S.k === V.kc && V.r === S.r; }
/* ---------- ⏸️ LA PAUSE ET LE BOUCLIER (Théo, 17/12/2026 : « la variante est trop agressive… quand ça change, il faudrait qu'il n'y ait pas de rocher ;
   mettre en pause légèrement le jeu en disant “ça s'inverse”, pour que les gens aient le temps de comprendre ») ----------
   · À l'arrivée de la variante, le jeu se FIGE FA_VAR_PAUSE s : le temps de jeu ne compte pas (G.t ne bouge pas, le chrono du poing et des
     écussons non plus), rien ne bouge ni ne tombe, un appui ne compte pas. Un grand message au centre dit ce qui change (FA_VAR_MOTS) ;
     une barre qui se vide dit quand ça repart. Le préavis « La faille se réveille… » (2 s avant) reste : il prévient, la pause explique.
   · 🔁 toile et 🔄 mondes basculent toutes les 8 s : à CHAQUE bascule, pause plus courte (FA_VAR_PAUSE_BIS s, pour ne pas casser le rythme) et
     message ; la toile y glisse vers sa nouvelle place (elle garde le même doigt), le monde figé.
   · 🛡️ Bouclier : pendant la pause et FA_VAR_GARDE s après la reprise, aucune vie ne se perd (G.perdre ne fait rien, jeux de FA_VAR_BOUCLIER) ; surf, soucoupe et toile :
     les obstacles et bombes proches sont avalés par la faille (faSurfZone, faSoucZone, faToileZone ; une colonne avalée compte comme passée).
   · Rien de tout ça ne fait marquer plus vite (rien ne se marque pendant la pause, la durée envoyée au serveur est le temps de jeu) : le serveur
     (plafonds de vitesse, temps réel écoulé, rejeu de « Suis la faille ») n'a pas à changer. Aucun Math.random : tout vient de l'état du jeu.
   · window.FA_VAR_SANS_PAUSE (tests seulement) : l'ancien comportement, pour mesurer « avant ». */
const FA_VAR_PAUSE = 1.5, FA_VAR_PAUSE_BIS = .7, FA_VAR_GARDE = 1;
/** les jeux où le monde fait perdre (un objet qui file, un temps qui s'écoule) : le bouclier y retient les vies. Pas les jeux où l'on perd en répondant
 *  (compte, gemme, séquence…) : la question est figée pendant la pause, et « Compte les héros » termine sa partie par G.perdre (S.fini). */
const FA_VAR_BOUCLIER = ["portails", "fragments", "toile", "etoiles", "detail", "mondes", "lessive", "sbire", "reacteurs"];
/** le message de la pause : [icône, titre, une phrase] ; V = G.var (toile et mondes : selon le côté du moment) */
const FA_VAR_MOTS = {
  decollage: ["👻", "Une rune fantôme !", "Une rune s'éteint pour rien : attends la vraie extinction."],
  portails: ["👻", "Des mirages !", "Un intrus sur trois a un reflet : le reflet ne compte pas."],
  sbire: ["🔀", "Le sbire saute !", "Le sbire différent change de case : la barre se recharge."],
  mondes: V => ["🔄", V.nInv > 1 ? "Ça s'inverse !" : "Les mondes s'échangent !", V.inv ? "Glace à DROITE, lave à GAUCHE." : "Glace à GAUCHE, lave à DROITE."],
  lessive: ["💨", "L'aspiration !", "Deux capes échangent souvent leur place."],
  marteau: ["🌊", "La plaque ondule !", "Elle accélère et ralentit sans arrêt."],
  compte: ["⏳", "Le temps hoquette !", "La troupe se fige, puis saute en avant."],
  reacteurs: ["🌬️", "Le vent de faille !", "Il pousse tes piles en arrière : lâche un peu plus tard."],
  surf: ["🌊", "La houle !", "Un courant pousse ta planche : la flèche montre son sens. Compense avec ton doigt."],
  fragments: ["👻", "Fragments fantômes !", "Ils s'effacent un instant : touche-les quand même."],
  poing: ["🌀", "Le contre-courant !", "La faille repousse les poings : tape encore plus vite."],
  ecussons: ["🔀", "Les écussons bougent !", "Toutes les 2 erreurs, deux écussons cachés s'échangent."],
  soucoupe: ["🌫️", "Le brouillard !", "Il s'épaissit : les colonnes sortent de la brume au dernier moment."],
  gemme: ["👻", "Les casques s'effacent !", "Pendant le mélange, ils disparaissent un instant."],
  sequence: ["⏪", "À rebours !", "Une manche sur trois : refais les lumières à l'envers."],
  toile: V => V.endroit ? ["🔁", "À l'endroit !", V.nInv > 1 ? "La toile suit ton doigt." : "Le miroir se brise : la toile suit ton doigt, pour 8 s."] : ["🪞", "En miroir !", "La toile part à l'opposé de ton doigt."],
  suisfaille: ["🔀", "Demi-tour !", "L'étincelle va repartir en arrière : suis-la."]
};
const faVarMots = V => { const m = FA_VAR_MOTS[V.id]; return typeof m === "function" ? m(V) : m; };
/** ⏸️ fige le jeu d s (la plus longue gagne) ; le chrono réel du poing et des écussons s'arrête avec lui */
function faVarPauser(G, V, d) {
  if (window.FA_VAR_SANS_PAUSE) return;
  if (!(V.pause > 0)) { V.pauseD = 0; if (G.t0 > 0 && !G.cacheDe) { G.cacheDe = performance.now(); V.chronoFige = true; } }
  V.pause = Math.max(V.pause || 0, d); V.pauseD = Math.max(V.pauseD, d); V.garde = FA_VAR_GARDE; V.mots = faVarMots(V);
}
function faVarReprise(G, V) { V.pause = 0; if (V.chronoFige && G.cacheDe) { G.cache += performance.now() - G.cacheDe; G.cacheDe = 0; } V.chronoFige = false; }
/** 🛡️ surf : les obstacles qui toucheraient la planche bientôt sont avalés (à l'arrivée : tous ceux qui arrivent dans la seconde après la reprise) */
function faSurfZone(G, debut) { if (window.FA_VAR_SANS_PAUSE) return; const S = G.s, v = avLugeV(G.t);
  S.o = S.o.filter(o => { const loin = debut ? !(o.y > 104 - o.r - 16 && o.y - 104 < v * (FA_VAR_GARDE + .35) + o.r + 16) : Math.hypot(o.x - S.x, o.y - 104) > o.r + 26 + v * .06;
    if (!loin) avEclats(G, o.x, o.y, o.roc ? "#FF8A3D" : "#FF8AE0"); return loin; }); }
/** 🛡️ soucoupe : une colonne qui allait toucher est avalée (comptée comme passée) ; la soucoupe ne sort pas de l'écran */
function faSoucZone(G) { if (window.FA_VAR_SANS_PAUSE) return; const S = G.s, v = avChemV(G.t), der = S.o[S.o.length - 1];
  S.o = S.o.filter(o => { if (o === der || o.x - 28 > 98 + v * .06 || o.x + 28 < 58) return true;
    if (S.y + 14 < o.cy + o.gap / 2 && S.y - 14 > o.cy - o.gap / 2) return true;
    if (!o.ok) { o.ok = true; G.score++; } avEclats(G, o.x, o.cy, "#C6FF3A"); return false; });
  if (S.y > G.H - 44) { S.y = G.H - 44; S.vy = Math.min(S.vy, 0); } if (S.y < 4) { S.y = 4; S.vy = Math.max(S.vy, 0); } }
/** 🛡️ toile : les bombes qui tomberaient dans la toile bientôt sont avalées (à la bascule : toutes celles qui arrivent en bas dans la seconde) */
function faToileZone(G, debut) { if (window.FA_VAR_SANS_PAUSE) return; const S = G.s;
  S.l = S.l.filter(o => { if (!o.ch) return true; const pres = debut ? o.y + o.v * (FA_VAR_GARDE + .35) > 320 && o.y < 380 : o.y > 290 && o.y < 380 && Math.abs(o.x - S.hx) < 70;
    if (pres) avEclats(G, o.x, o.y, "#FF3DCB"); return !pres; }); }
/** branche la variante du jeu sur son moteur (M : init, maj, toucher) ; o.varTot() : l'aperçu admin veut la variante tout de suite */
function faVarBrancher(id, M, o) {
  const D = FA_VARS[id]; if (!D || !FA_VARIANTE.L[id] || window.FA_VAR_COUPEE) return;
  const init = M.init, maj = M.maj, tou = M.toucher;
  M.init = G => { init(G); G.var = { id, on: false, t: null, rp: FA_VARIANTE.graine(id), evt: -9, miroirX: false, flash: 0, pause: 0, garde: 0, doigt: false }; G.varTot = !!(o && o.varTot && o.varTot()); if (D.init) D.init(G, G.var);
    if (FA_VAR_BOUCLIER.includes(id) && G.perdre && !G.perdre.garde) { const p0 = G.perdre; G.perdre = r => { const V = G.var; return V && (V.pause > 0 || V.garde > 0) ? false : p0(r); }; G.perdre.garde = true; } };   // 🛡️ le bouclier
  M.maj = (G, dt) => { const V = G.var;
    if (V && V.pause > 0) { G.t -= dt; V.pause -= dt; if (D.pause) D.pause(G, dt, V); if (V.pause <= 0) faVarReprise(G, V); return; }   // ⏸️ figé : le temps de jeu ne compte pas
    if (V && !V.on && !V.preT && G.enJeu && faVarPreavis(id, G)) { V.preT = G.t || 1e-6; V.pre = FA_PREAVIS; }   // ⚠️ le préavis (visuel seulement)
    if (V && !V.on && G.enJeu && faVarArrivee(id, G)) { V.on = true; V.t = G.t; V.flash = window.FA_VAR_SANS_PAUSE ? 2.4 : 0; V.evt = G.t; V.pre = 0; faVarPauser(G, V, FA_VAR_PAUSE); if (D.debut) D.debut(G, V); V.mots = faVarMots(V); try { G.son("ok"); } catch (e) { } }
    if (V && V.on && D.avant) D.avant(G, dt, V);
    if (V && V.garde > 0 && D.garde) D.garde(G, dt, V);
    maj(G, dt);
    if (V && V.on && D.apres) D.apres(G, dt, V);
    if (V && V.garde > 0 && !(V.pause > 0)) V.garde -= dt;
    if (V && V.flash > 0) V.flash -= dt;
    if (V && V.pre > 0) V.pre -= dt; };
  if (tou) M.toucher = (G, x, y, t, ty) => { const V = G.var; if (V) V.doigt = t !== "up";
    if (V && V.pause > 0 && t === "down") return;   // ⏸️ figé : un appui ne compte pas
    if (V && V.miroirX) x = 320 - x; if (V && V.on && D.toucher && D.toucher(G, x, y, t, V) === false) return;
    const r = tou(G, x, y, t, ty); if (V && V.on && D.apresToucher) D.apresToucher(G, V); return r; };
}
/** ⏸️ le message de la pause, au centre (fond sombre, gros titre) ; une barre qui se vide dit quand ça repart */
function faVarPauseDessin(G, c, V) {
  const m = V.mots || faVarMots(V); if (!m) return; const lignes = faVarLignes(m[2], 30), h = 120 + lignes.length * 21, y0 = 140, a = reduit ? 1 : Math.min(1, (V.pauseD - V.pause) * 8);
  c.globalAlpha = a; c.fillStyle = "rgba(6,2,18,.38)"; c.fillRect(0, 0, 320, 400);
  c.fillStyle = "rgba(18,6,42,.94)"; avRond(c, 20, y0, 280, h, 18); c.fill(); c.strokeStyle = "#FF3DCB"; c.lineWidth = 3; avRond(c, 20, y0, 280, h, 18); c.stroke();
  avTexte(c, m[0], 160, y0 + 30, 30); c.font = "800 23px Saira, system-ui, sans-serif"; const tt = Math.min(23, Math.floor(23 * 248 / Math.max(1, c.measureText(m[1]).width))); avTexte(c, m[1], 160, y0 + 68, tt, "#FFE14A");   // le titre tient toujours dans le cadre
  lignes.forEach((l, i) => avTexte(c, l, 160, y0 + 98 + i * 21, 16, "#FFFFFF"));
  const k = Math.max(0, V.pause / (V.pauseD || 1)); c.fillStyle = "rgba(255,255,255,.18)"; avRond(c, 60, y0 + h - 16, 200, 6, 3); c.fill(); c.fillStyle = "#34E6FF"; avRond(c, 60, y0 + h - 16, Math.max(6, 200 * k), 6, 3); c.fill();
  c.globalAlpha = 1;
}
/** par-dessus le jeu : le dessin de la variante, le message de la pause et la pastille à côté du score */
function faVarDessin(G, c, dt) {
  const V = G.var, pre = !!(V && !V.on && V.pre > 0 && G.enJeu), boite = c.canvas.parentNode;
  const trem = pre && V.id !== "suisfaille";   // (relecture jeu-arbitre) pas de tremblement à « Suis la faille » : le doigt suit au pixel près, ça fausserait le %
  if (boite && boite.classList.contains("fa-pre") !== trem) boite.classList.toggle("fa-pre", trem);   // ⚠️ l'écran tremble (CSS, transform seul ; coupé si animations réduites)
  if (pre) { const a = Math.min(1, (FA_PREAVIS - V.pre) * 6, V.pre * 6), p = reduit ? 1 : .75 + .25 * Math.sin(G.horloge * 14);
    c.globalAlpha = a; c.fillStyle = "rgba(18,6,42,.5)"; avRond(c, 40, 62, 240, 38, 14); c.fill();
    c.strokeStyle = "#FF3DCB"; c.lineWidth = 2.5; c.globalAlpha = a * p; avRond(c, 40, 62, 240, 38, 14); c.stroke(); c.globalAlpha = a;
    avTexte(c, "⚠️ La faille se réveille…", 160, 81, 16, "#FFE14A"); c.globalAlpha = 1; }
  if (!V || !V.on || !G.enJeu) return; const L = FA_VARIANTE.L[V.id], D = FA_VARS[V.id];
  if (D && D.dessin) D.dessin(G, c, dt, V);
  c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 146, 8, 32, 28, 14); c.fill(); avTexte(c, L[0], 162, 22, 15);
  if (V.pause > 0) faVarPauseDessin(G, c, V);
  if (V.flash > 0) { const a = Math.min(1, V.flash * 2, (2.4 - V.flash) * 6); c.globalAlpha = a;   // (FA_VAR_SANS_PAUSE seulement : l'ancien bandeau)
    c.fillStyle = "rgba(18,6,42,.5)"; avRond(c, 30, 62, 260, 38, 14); c.fill(); c.strokeStyle = "#FF3DCB"; c.lineWidth = 2.5; avRond(c, 30, 62, 260, 38, 14); c.stroke();
    avTexte(c, L[0] + " " + L[1].toUpperCase() + " !", 160, 81, 17, "#FFE14A"); c.globalAlpha = 1; }
}
/** une phrase en lignes de n signes au plus (coupées entre deux mots) */
function faVarLignes(t, n) { n = n || 44; const l = []; let r = t; while (r.length > n) { const k = r.lastIndexOf(" ", n); l.push(r.slice(0, k)); r = r.slice(k + 1); } l.push(r); return l;
}
/** la ligne de la case du jour : « 🪞 Après 20 s : Le miroir · Gauche et droite s'inversent… » */
function faVarHtml(id) { const L = FA_VARIANTE.L[id]; if (!L) return "";
  return '<p class="fa-var"><span class="fa-var-i" aria-hidden="true">' + L[0] + '</span><span><b>' + esc(FA_VARIANTE.quand(id)) + " : " + esc(L[1].toLowerCase()) + ".</b> " + esc(L[2]) + "</span></p>"; }
function faArrondi(id, v) { const d = FA_DEFS[id].dec !== undefined ? FA_DEFS[id].dec : FA_DEFS[id].bas ? 1 : 0, p = Math.pow(10, d); return Math.round(v * p) / p; }
function faFmt(id, v) { return avFmt(FA_DEFS[id], v); }

/* ---------- le moteur d'une partie : un canvas, une boucle (celui de l'Avent 2026, avec son jeton et son envoi à part) ---------- */
function jeuFailles(zone, id, o) {
  o = o || {}; const J = FA_DEFS[id], B = J.base ? JEUX_AVENT[J.base] : {}, W = 320, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1);
  const M = { init: J.init || B.init, maj: J.maj || B.maj, toucher: J.toucher || B.toucher };
  if (FA_TEMPETE.includes(id)) { const maj = M.maj, tou = M.toucher;   // 🌪️ la tempête après 2 min 30 (faTempete)
    M.maj = (G, dt) => faTempete(G.t, () => maj(G, dt)); if (tou) M.toucher = (G, ...a) => faTempete(G.t, () => tou(G, ...a)); }
  faVarBrancher(id, M, { varTot: () => !!o.apercu && FA_VAR_TOT });   // 🌀 la variante (après 20 s ; aperçu admin : dès 2 s si demandé)
  const apercu = !!o.apercu, fmt = v => faFmt(id, v);
  zone.innerHTML = '<div class="avj fa-j"><canvas class="avj-c" width="' + W * dpr + '" height="' + H * dpr + '" aria-label="' + esc(J.nom) + '"></canvas>' +
    '<div class="avj-voile"><span class="avj-ico" aria-hidden="true">' + J.ico + '</span><p class="fa-regle">' + esc(J.aide) + '</p><p class="avj-rec"></p>' +
    '<button class="btn acc" type="button" data-faj="go">▶ Jouer</button></div></div>';
  const cv = zone.querySelector("canvas"), ctx = cv.getContext("2d"), voile = zone.querySelector(".avj-voile");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let G = null, raf = 0, last = 0, vivant = true, appui = false; const doigts = new Set(), lisse = { moy: 1 / 60, dette: 0 };   // ⚡ le pas lissé (J.pasLisse)
  const majRecord = () => { const r = apercu ? undefined : faRecords()[id], z = voile.querySelector(".avj-rec"); if (z) z.textContent = r !== undefined ? "🏅 Ton record : " + fmt(r) : apercu ? "👁️ Aperçu admin : rien n'est gardé ni envoyé." : ""; };
  function nouveau(enJeu) {
    G = { W, H, t: 0, horloge: G ? G.horloge : 0, score: 0, fin: false, enJeu, s: {}, msg: "", vies: J.vies ? AV_VIES : 0, inv: 0, rouge: 0,
      couleur: (() => { try { return couleur(moiVrai()); } catch (e) { return "#4C9AFF"; } })(), rp: J.parcours ? avParcours("failles·" + id + "·2027") : null };
    G.son = (k, i) => { if (G && G.enJeu) sonAvent(k, i); }; G.perdre = r => avPerdre(G, r); G.finir = () => terminer(); G.J = M;
    doigts.clear();
    if (enJeu) { G.t0 = performance.now(); G.cache = 0; G.cacheDe = document.hidden ? G.t0 : 0; G.tj = Date.now(); }
    M.init(G);
  }
  function terminer() {
    if (!G || G.fin) return; G.fin = true; G.enJeu = false;
    const sc = faArrondi(id, G.score), b = FA_BORNES[id], valide = !G.nonClasse && sc >= b[0] && sc <= b[1], R = faRecords(), av = apercu ? undefined : R[id];
    const fige = faFige() && !apercu, mieux = valide && !fige && (av === undefined || (J.bas ? sc < av : sc > av));
    if (J.vies && !G.msg) G.msg = "💔 Plus de vies ! Tu as tenu " + avDuree(G.t) + ".";
    if (J.finMsg && !G.msg) G.msg = J.finMsg(G);
    if (!valide) G.msg = "Score hors des limites du jeu : il ne compte pas.";
    const duree = Math.round(G.t * 100) / 100;
    let etat = "";
    if (apercu) etat = "👁️ Aperçu admin : rien n'est gardé ni envoyé.";
    else if (fige) etat = "🔒 Classement figé le 24 décembre à 23 h 59 : ce score est pour le plaisir.";
    else if (mieux && !G.jeton) etat = "📴 Pas de réseau au départ : cette partie ne peut pas compter.";
    else if (mieux) { R[id] = sc; stock.set("versus.faRecords", JSON.stringify(R)); etat = "⏳ Envoi du record…";
      const x = Object.assign({ score: sc, jeton: G.jeton, duree }, J.preuveTrace ? { trace: J.preuveTrace(G) } : {}), dire = t => { const z = voile.querySelector(".fa-envoi"); if (z && z.isConnected) z.textContent = t; };
      faPoster(id, x).then(r => { if (r.ok) dire("✅ Record envoyé : il compte au classement."); else if (r.refus) { dire("⚠️ " + r.message); const R2 = faRecords(); if (av === undefined) delete R2[id]; else R2[id] = av; stock.set("versus.faRecords", JSON.stringify(R2)); }
        else { const F = faLire("versus.faFile", {}); F[id] = x; stock.set("versus.faFile", JSON.stringify(F)); dire("📶 Pas de réseau : le record repartira tout seul."); } }); }
    sonAvent("fin");
    const unit = J.bas ? "⏱️ " + fmt(sc) : "🎯 " + fmt(sc), rec = mieux && !apercu ? (av === undefined ? "★ Premier score : c'est ton record !" : "★ Nouveau record !") : av !== undefined ? "★ Ton record : " + fmt(av) : "";
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">' + (mieux && !apercu ? "🏅" : J.ico) + "</span><b>" + esc(G.nonClasse ? "Non classée" : unit) + "</b>" + (G.msg ? "<p>" + esc(G.msg) + "</p>" : "") +
      '<p class="avj-rec">' + esc(rec) + '</p><p class="fa-envoi" aria-live="polite">' + esc(etat) + '</p><button class="btn acc" type="button" data-faj="go">🔁 Rejouer</button>';
    const montrer = () => { voile.classList.add("fin"); voile.hidden = false; };   // 🔢 G.finApres : comme l'Avent (js/10-avent.js), l'écran de fin vient un peu après
    if (G.finApres > 0) { const g = G; setTimeout(() => { if (G === g && voile.isConnected) montrer(); }, G.finApres * 1000); } else montrer();
    brancherGo();
    if (typeof o.apres === "function") try { o.apres(); } catch (e) { }
  }
  function brancherGo() { const b = voile.querySelector('[data-faj="go"]'); if (!b) return; b.addEventListener("click", ev => { ev.stopPropagation(); if (b.dataset.attente) return;
    const lancer = jeton => { nouveau(true); G.jeton = jeton || ""; voile.hidden = true; last = 0; };
    if (apercu || !faEnLigne()) { lancer(""); return; }
    // 🔑 le jeton de départ D'ABORD (le serveur note son heure) ; 3 s au plus d'attente, puis la partie part quand même (un jeton tardif est encore pris)
    b.dataset.attente = "1"; const txt = b.innerHTML; b.textContent = "⏳ Départ…";
    const dem = posterAdmin({ action: "failles", op: "debut", jeu: id }, 25000).catch(() => null);
    let parti = false; const go = r => { if (parti) { if (r && r.ok && r.jeton && G && !G.fin && !G.jeton) G.jeton = r.jeton; return; } parti = true;
      try { b.innerHTML = txt; delete b.dataset.attente; } catch (e) { } if (vivant && voile.isConnected) lancer(r && r.ok ? r.jeton : ""); };
    dem.then(go); setTimeout(() => go(null), 3000); }); }
  function boucle(ts) {
    if (!vivant || !cv.isConnected) { vivant = false; return; }
    raf = requestAnimationFrame(boucle);
    if (document.hidden) { last = 0; return; }
    const brut = last ? (ts - last) / 1000 : 0, dt = J.pasLisse ? avPasLisse(lisse, brut) : brut > .5 ? 0 : J.pasMax ? Math.min(brut, J.pasMax) : brut; last = ts;   // ⚡ J.pasLisse : la boule ne saute plus (js/10-avent.js)
    try {
      G.horloge += dt;
      if (G.enJeu && !G.fin) { let r = dt; while (r > 1e-9 && G.enJeu && !G.fin) { const p = Math.min(.05, r); avPas(M, G, p); r -= p; } }
      ctx.clearRect(0, 0, W, H); AV_MUET = !G.enJeu; try { J.dessin(G, ctx, dt); faVarDessin(G, ctx, dt); } finally { AV_MUET = false; }
      if (G.enJeu) {
        ctx.fillStyle = "rgba(0,0,0,.5)"; avRond(ctx, 8, 8, 132, 28, 14); ctx.fill();
        avTexte(ctx, J.hud ? J.hud(G) : J.chrono ? fmt(avChrono(G)) : fmt(G.score), 20, 22, 15, "#fff", "left");
        if (J.vies) avDessinVies(G, ctx);
      }
    } catch (e) { vivant = false; console.error(e); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const envoyer = (e, t) => { if (!G || !G.enJeu || G.fin || !M.toucher) return; const p = pos(e); try { M.toucher(G, p.x, p.y, t, e.pointerType); } catch (er) { console.error(er); } };   // ⚡ + le type de pointeur (la poignée)
  cv.addEventListener("pointerdown", e => { e.preventDefault();
    if (J.unDoigt) { const autre = doigts.size > 0; doigts.add(e.pointerId); if (autre) { try { cv.setPointerCapture(e.pointerId); } catch (er) { } return; } }
    appui = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { } envoyer(e, "down"); });
  cv.addEventListener("pointermove", e => { if (appui) envoyer(e, "move"); });
  const lacher = e => { doigts.delete(e.pointerId); if (!appui) return; if (J.unDoigt && doigts.size) return; appui = false; envoyer(e, "up"); };
  cv.addEventListener("pointerup", lacher); cv.addEventListener("pointercancel", lacher);
  const vis = () => { if (!vivant || !cv.isConnected) { document.removeEventListener("visibilitychange", vis); return; } if (!G || !G.t0) return; const now = performance.now();
    if (document.hidden) { if (!G.cacheDe) G.cacheDe = now; } else if (G.cacheDe) { G.cache += now - G.cacheDe; G.cacheDe = 0; } };
  document.addEventListener("visibilitychange", vis);
  nouveau(false); majRecord(); brancherGo(); raf = requestAnimationFrame(boucle);
  return { stop() { vivant = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", vis); }, demarrer() { nouveau(true); voile.hidden = true; }, etat: () => G, M };
}

/* ---------- 🗓️ le calendrier : héros (le Fléau), progression, grille des 24 failles, Roi des Failles ---------- */
const FA_SVG_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  '<radialGradient id="faRift" cx="50%" cy="38%" r="55%"><stop offset="0" stop-color="#FF3DCB" stop-opacity=".75"/><stop offset=".45" stop-color="#7A22C8" stop-opacity=".35"/><stop offset="1" stop-color="#34E6FF" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="faArmure" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2F62"/><stop offset="1" stop-color="#120B26"/></linearGradient>' +
  '<linearGradient id="faMasqueG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A7FB0"/><stop offset=".45" stop-color="#4B4170"/><stop offset="1" stop-color="#1E1838"/></linearGradient>' +
  '<linearGradient id="faCristalG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB8EE"/><stop offset=".35" stop-color="#9A2FD0"/><stop offset="1" stop-color="#1E0B40"/></linearGradient>' +
  '<linearGradient id="faFente" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF3DCB"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#34E6FF"/></linearGradient>' +
  '<linearGradient id="faOr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".5" stop-color="#E8B341"/><stop offset="1" stop-color="#9A6716"/></linearGradient>' +
  '<symbol id="faMasque" viewBox="120 60 120 160">' +
  '<path d="M180 72L222 90L228 140L214 186L180 210L146 186L132 140L138 90Z" fill="url(#faMasqueG)" stroke="#0B0618" stroke-width="3" stroke-linejoin="round"/>' +
  '<path d="M138 112L180 124L222 112" fill="none" stroke="#0B0618" stroke-width="3"/><path d="M140 94L180 78L220 94" fill="none" stroke="#B9AEDD" stroke-width="2" opacity=".55"/>' +
  '<g class="fa-yeux"><ellipse cx="160" cy="135" rx="20" ry="10" fill="#34E6FF" opacity=".35"/><ellipse cx="200" cy="135" rx="20" ry="10" fill="#34E6FF" opacity=".35"/></g>' +
  '<path d="M146 127L174 135L172 142L149 135Z" fill="#B6F7FF"/><path d="M214 127L186 135L188 142L211 135Z" fill="#B6F7FF"/>' +
  '<path d="M180 72L178 100L183 125L177 150L182 178L180 210" fill="none" stroke="#FF3DCB" stroke-width="9" opacity=".35" stroke-linejoin="round"/>' +
  '<path d="M180 72L178 100L183 125L177 150L182 178L180 210" fill="none" stroke="url(#faFente)" stroke-width="3" stroke-linejoin="round"/>' +
  '<g fill="none" stroke-linejoin="round" stroke-linecap="round" style="opacity:var(--f1,0)"><path d="M178 100L194 93L206 98M182 178L166 172L157 184M183 125L198 130" stroke="#FF3DCB" stroke-width="5" opacity=".4"/><path d="M178 100L194 93L206 98M182 178L166 172L157 184M183 125L198 130" stroke="#FFE0F7" stroke-width="1.8"/></g>' +
  '<g fill="none" stroke-linejoin="round" stroke-linecap="round" style="opacity:var(--f2,0)"><path d="M198 130L212 122L222 128M177 150L160 150L145 160M179 86L192 80L203 84M180 200L194 196L204 186" stroke="#34E6FF" stroke-width="5" opacity=".4"/><path d="M198 130L212 122L222 128M177 150L160 150L145 160M179 86L192 80L203 84M180 200L194 196L204 186" stroke="#E0FCFF" stroke-width="1.8"/></g>' +
  '<g style="opacity:var(--f3,0)"><path d="M206 98L222 104L226 128L212 122Z" fill="#FFE0F7"/><path d="M145 160L135 146L140 172L157 184Z" fill="#B6F7FF"/><path d="M178 100L160 96L142 104M182 178L198 184L208 198M166 172L150 176" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></g>' +
  '</symbol>' +
  '<symbol id="faFleau" viewBox="0 0 360 320"><ellipse class="fa-lueur" cx="180" cy="130" rx="190" ry="170" fill="url(#faRift)"/>' +
  '<path d="M0 320L0 252Q40 206 112 200L150 216H210L248 200Q320 206 360 252V320Z" fill="url(#faArmure)" stroke="#05020F" stroke-width="2"/>' +
  '<path d="M0 252Q40 206 112 200" fill="none" stroke="#FF3DCB" stroke-width="2.5" opacity=".85"/><path d="M248 200Q320 206 360 252" fill="none" stroke="#34E6FF" stroke-width="2.5" opacity=".85"/>' +
  '<path d="M58 214L22 166L96 202Z" fill="url(#faArmure)" stroke="#FF3DCB" stroke-width="2" stroke-linejoin="round"/><path d="M302 214L338 166L264 202Z" fill="url(#faArmure)" stroke="#34E6FF" stroke-width="2" stroke-linejoin="round"/>' +
  '<path d="M86 224L60 196L112 212Z M274 224L300 196L248 212Z" fill="#241B44"/>' +
  '<path d="M120 238L98 146L144 196Z" fill="#1E163A" stroke="#FF3DCB" stroke-width="1.5" stroke-linejoin="round"/><path d="M240 238L262 146L216 196Z" fill="#1E163A" stroke="#34E6FF" stroke-width="1.5" stroke-linejoin="round"/>' +
  '<path d="M150 216L180 250L210 216L180 232Z" fill="#0B0618"/>' +
  '<g stroke-linejoin="round" stroke-width="2"><path d="M126 88L96 40L138 74Z" fill="url(#faCristalG)" stroke="#FF8AE0"/><path d="M234 88L264 40L222 74Z" fill="url(#faCristalG)" stroke="#8AF2FF"/><path d="M142 70L130 14L160 58Z" fill="url(#faCristalG)" stroke="#FF8AE0"/><path d="M218 70L230 14L200 58Z" fill="url(#faCristalG)" stroke="#8AF2FF"/><path d="M168 56L180 0L192 56Z" fill="url(#faCristalG)" stroke="#FFFFFF"/></g>' +
  '<path d="M180 42L234 68L246 140L228 200L180 230L132 200L114 140L126 68Z" fill="url(#faArmure)" stroke="#05020F" stroke-width="3" stroke-linejoin="round"/>' +
  '<path d="M126 68L114 140L132 200" fill="none" stroke="#FF3DCB" stroke-width="2.5" opacity=".9"/><path d="M234 68L246 140L228 200" fill="none" stroke="#34E6FF" stroke-width="2.5" opacity=".9"/>' +
  '<use href="#faMasque" x="120" y="60" width="120" height="160"/></symbol>' +
  '<symbol id="faEclair" viewBox="0 0 24 30"><path d="M14 1L3 17H11L8 29L21 11H13Z" fill="#FFC94A" stroke="#2A0612" stroke-width="2" stroke-linejoin="round"/></symbol>' +
  '<symbol id="faSceau" viewBox="0 0 126 126"><circle cx="63" cy="63" r="60" fill="#1A0410" stroke="#FFC94A" stroke-width="3"/><circle cx="63" cy="63" r="52" fill="none" stroke="#D7263D" stroke-width="2" stroke-dasharray="6 5"/><circle cx="63" cy="63" r="45" fill="#3A0A1C"/>' +
  '<use href="#faMasque" x="29" y="17" width="68" height="91" style="--f1:1"/><path d="M8 40L118 86M8 86L118 40" stroke="#9C93AD" stroke-width="5" stroke-dasharray="9 4" opacity=".9"/>' +
  '<rect x="51" y="86" width="24" height="20" rx="4" fill="url(#faOr)" stroke="#2A0612" stroke-width="2"/><path d="M56 86v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#C9A86A" stroke-width="3"/><circle cx="63" cy="95" r="3" fill="#2A0612"/></symbol>' +
  '</defs></svg>';
function faH(a, b) { const x = Math.sin(a * 127.1 + (b || 0) * 311.7) * 43758.5453; return x - Math.floor(x); }
/** le filet de couleur d'une faille fermée (une fissure propre à chaque jour) */
function faFilet(j) {
  const c = FA_MONDES[j][1]; let x = 14 + faH(j) * 12; const pts = [[x, 4]];
  for (let y = 9; y <= 31; y += 5.5) { x = Math.max(9, Math.min(31, x + (faH(j, y) - .5) * 13)); pts.push([x, y]); }
  const d = "M" + pts.map(p => p[0].toFixed(1) + " " + p[1]).join("L"), gx = (pts[3][0] / 40 * 100).toFixed(0);
  return '<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="faFg' + j + '" cx="' + gx + '%" cy="45%" r="55%"><stop offset="0" stop-color="' + c + '" stop-opacity=".42"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="fa-filet"><rect width="40" height="40" fill="url(#faFg' + j + ')"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-opacity=".3" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.15" stroke-linejoin="round"/></g></svg>';
}
/** combien de fissures sur le masque : selon les failles ouvertes (aperçu : une) */
function faFissures() { const n = faApercu() ? 8 : faOuvertes().length; return "--f1:" + (n >= 6 ? 1 : 0) + ";--f2:" + (n >= 12 ? 1 : 0) + ";--f3:" + (n >= 20 ? 1 : 0); }
function faHtmlCase(j) {
  const id = FA_JEU_DU[j], ev = FA_EVTS.includes(j), auj = !faApercu() && j === faJour(), ouv = faOuvrable(j), vu = faOuvertes().includes(j), man = faManquee(j);
  const etat = man ? "rate" : auj && !vu ? "jour" : ouv ? "ouv" : "ferme", m = FA_MONDES[j];
  let in_ = "", lab = "";
  if (etat === "ferme") { in_ = '<span class="fa-portail">' + (ev ? "" : faFilet(j)) + "</span>" + (ev ? '<svg class="fa-eclair" viewBox="0 0 24 30" aria-hidden="true"><use href="#faEclair"/></svg>' : "") +
      ""; lab = (ev ? "Événement cosmique" : "Faille fermée, monde " + m[0]) + " du " + j + " décembre" + (faApercu() ? " (pas encore construite)" : ""); }
  else if (etat === "jour") { in_ = '<span class="fa-portail"><span class="fa-coeur"></span></span><span class="fa-anneau"></span><span class="fa-tag">Ouvre-moi</span>'; lab = "Faille du jour, le " + j + " décembre : à ouvrir"; }
  else { const d = id ? FA_DEFS[id] : null; in_ = '<span class="fa-portail" style="--c:' + m[1] + '"><span class="fa-ico">' + (d ? d.ico : typeof faEvtIco === "function" && faEvtIco(j) || "🌀") + "</span></span>" + (man ? '<span class="fa-tag">Manquée</span>' : "");
    lab = man ? "Faille du " + j + " décembre, manquée : elle ne s'ouvrait que ce jour-là" : (d ? d.nom : typeof faEvtNom === "function" && faEvtNom(j) || "Faille") + ", le " + j + " décembre"; }
  return '<button type="button" class="fa-c ' + etat + (ev ? " ev" : "") + '" data-fa="' + j + '" aria-label="' + esc(lab) + '">' + in_ + '<span class="fa-n">' + j + "</span></button>";
}
const FA_REVEIL = '<div class="fa-reveil" aria-label="Le 24 : le Réveil du Fléau, scellé jusqu\'au 24"><span class="fa-chaine"></span><span class="fa-chaine b"></span><span class="fa-pulse"></span>' +
  '<svg class="fa-sceau" viewBox="0 0 126 126" aria-hidden="true"><use href="#faSceau"/></svg><div class="fa-txt"><div class="fa-j24">24</div><div class="fa-t">Le Réveil du Fléau</div><div class="fa-s">Combat final, tous ensemble.<br><b>Scellé jusqu\'au 24</b></div></div></div>';
/** le classement d'un jeu (sous le jeu) : en direct au serveur ; en aperçu, inventé */
function faApercuClas(id) { const d = FA_DEFS[id], v = d.exemple ? d.exemple : d.bas ? [d.chrono && id === "poing" ? 4.3 : 18.6, id === "poing" ? 5.1 : 24.2, id === "poing" ? 6.8 : 31.5] : id === "sequence" ? [14, 11, 7] : id === "marteau" ? [31, 22, 12] : [86, 54, 23];
  return ["Pilote A", "Pilote B", "Pilote C"].map((nom, i) => ({ nom, score: v[i] })); }
function faHtmlClassement(id) {
  const l = faApercu() ? faApercuClas(id) : (FA_SRV && FA_SRV.classements && FA_SRV.classements[id]) || [];
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  if (!l.length) return '<p class="fa-vide">Personne n\'a encore de score : le premier record sera en tête.</p>';
  const d = FA_DEFS[id], f = d.clas || (v => faFmt(id, v));   // 🔢 compte : « 22 · 41,3 s » et la légende du départage, comme l'Avent
  return (d.manches ? '<p class="fa-mut">Manches réussies · temps de réponse ; à égalité de manches, le plus rapide passe devant.</p>' : "") +
    '<ol class="fa-liste">' + l.map((x, i) => '<li class="' + (x.nom === moi ? "moi" : "") + '"><span class="r">' + (["🥇", "🥈", "🥉"][i] || i + 1 + "e") + "</span><span class=\"nm\">" + esc(x.nom) + '</span><b>' + esc(f(x.score)) + "</b></li>").join("") + "</ol>";
}
function faHtmlRoi() {
  const l = faApercu() ? [{ nom: "Pilote A", pts: 21, or: 3 }, { nom: "Pilote B", pts: 15, or: 2 }, { nom: "Pilote C", pts: 9, or: 1 }] : (FA_SRV && FA_SRV.roi) || [];
  return '<section class="fa-roi"><h3>👑 Le Roi des Failles</h3>' + faHtmlTitre() + '<p class="fa-mut">Par jeu : 1er 5 points · 2e 3 · 3e 2 · 4e 1.' + (typeof faEvtNoteRoi === "function" ? faEvtNoteRoi() : "") + " Une course à part : elle ne compte pas au classement 🎮 des jeux de l'année." + (faApercu() ? " (Classement inventé de l'aperçu.)" : "") + "</p>" +
    (l.length ? '<ol class="fa-liste">' + l.map((x, i) => '<li><span class="r">' + (["🥇", "🥈", "🥉"][i] || i + 1 + "e") + '</span><span class="nm">' + esc(x.nom) + "</span><b>" + x.pts + " pts</b></li>").join("") + "</ol>" : '<p class="fa-vide">Pas encore de points : le premier record ouvre la course.</p>') + faHtmlButinLien() + "</section>";
}
/** 👑 le tenant du titre (le Roi de Noël 2026 commence l'Avent 2027 avec ce titre), puis le Roi des Failles une fois figé (le 25/12/2027 à 0 h 02) */
function faHtmlTitre() {
  let h = "";
  try { const r = typeof faRoiNom === "function" ? faRoiNom() : null, t = typeof aventRoiNoel === "function" ? aventRoiNoel() : null;
    if (r) h += '<p class="fa-titre-roi">👑 Roi des Failles 2027 : <b>' + esc(r) + "</b>, pour toujours" + (typeof etoilesFailles === "function" && etoilesFailles(r) ? " · ⭐ ×" + etoilesFailles(r) : "") + "</p>";
    else if (t) h += '<p class="fa-tenant">🎅 Tenant du titre : <b>' + esc(t) + "</b>, Roi de Noël 2026</p>"; } catch (e) { h = ""; }
  return h;
}
/* 🎁 À GAGNER (Théo, 09/12/2026 : « à chaque fois qu'il y a quelque chose à gagner, tu le mets en flou »), puis le même jour : « ne mets pas visible
   dans les menus, fais comme Noël en ne mettant que le gagnant en compact ». Le calendrier ne montre plus le grand bloc : le roi en une ligne (faHtmlTitre)
   et une ligne « 🎁 … Voir dans 🎖️ Butin › » qui mène à 🎮 Jeux › 🎖️ Butin › 🎁 Objets. Là, chaque récompense de l'Avent 2027 (couronne fracturée,
   livrée et plaque du roi, étoile des Failles, 3 objets du monde de décembre, Invasion 2027, Ton double) est dans « 🔒 À gagner » : image FLOUE
   (CSS fixe), nom en clair, nette une fois gagnée (jxObjets, js/18-jeux.js). */
function faHtmlButinLien() {
  return '<p class="fa-butin"><span>🎁 Les récompenses, floues tant qu\'elles ne sont pas gagnées</span><button type="button" class="fa-butin-b" data-fa-butin>Voir dans 🎖️ Butin ›</button></p>';
}
/** ⭐ dans la case d'un jeu : le 1er à la fin gagne une étoile des Failles (floue, nette chez lui une fois le classement figé) */
function faHtmlEtoileCase(id) {
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const l = !faApercu() && FA_SRV && FA_SRV.classements && FA_SRV.classements[id] || [], a = faFige() && l.length && l[0].nom === moi;
  return '<p class="fa-et-case"><span class="fa-ag-et' + (a ? "" : " fa-flou") + '" aria-hidden="true">🌠</span>' + (a ? "Tu as gagné l'étoile des Failles de ce jeu, pour toujours." : "Le 1er de ce jeu le 24 décembre à 23 h 59 gagne une étoile des Failles.") + "</p>";
}
let FA_DEFIL = 0, FA_PAUSE_GP = false;
function faOuvrir(apercu) {
  if (apercu) { if (!apercuAutorise() || !apercuVisible("failles")) return; FA_APERCU = true; }
  else if (!faPourJoueurs()) return;
  faStyle(); document.querySelectorAll(".fa-ov").forEach(x => x.remove());
  // la page derrière est retirée de l'affichage (fluidité, comme les petits jeux) ; la course du Podium se met en pause et reprend à la fermeture
  if (!document.body.classList.contains("fa-ouvert")) { FA_DEFIL = window.scrollY || 0; document.body.classList.add("fa-ouvert"); }
  try { if (!FA_PAUSE_GP && typeof basculerPauseGP === "function" && GP_INST && GP_INST.api && GP_INST.api.enCours() && !enPauseGP()) { basculerPauseGP(true); FA_PAUSE_GP = enPauseGP(); } } catch (e) { }
  const o = document.createElement("div"); o.className = "fa-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La guerre des Failles");
  const dessiner = () => {
    const j = faJour(), n = faApercu() ? Object.keys(FA_JEUX_CASES).length : faOuvertes().length, aOuvrir = !faApercu() && j && !faOuvertes().includes(j) ? j : 0;
    o.innerHTML = FA_SVG_DEFS + '<div class="fa-page"><header class="fa-heros"><span class="fa-etoiles"></span>' +
      '<svg class="fa-fleau" viewBox="0 0 360 320" role="img" aria-label="Le Fléau, tyran cosmique masqué : chaque faille ouverte fissure son masque"><use href="#faFleau" style="' + faFissures() + '"/></svg><span class="fa-voile"></span>' +
      '<button class="fa-x" type="button" aria-label="Fermer">✕</button><div class="fa-bas"><span class="fa-surt">Avent 2027</span><h2 class="fa-titre">La guerre<br>des Failles</h2>' +
      '<p class="fa-menace">Chaque faille ouverte fissure le masque du <b>Fléau</b>. Le 21, il se réveille.</p>' +
      (faApercu() ? '<span class="fa-puce">👁️ Aperçu admin · rien n\'est envoyé</span>' : aOuvrir ? '<button type="button" class="fa-puce" data-fa-jour="' + aOuvrir + '">Faille du ' + aOuvrir + " à ouvrir</button>" : "") + "</div></header>" +
      '<section class="fa-sec"><div class="fa-prog"><b>🌀 ' + n + "/24 " + (faApercu() ? "jeux prêts" : "failles ouvertes") + '</b><span class="fa-jauge"><i style="width:' + Math.round(n / 24 * 100) + '%"></i></span></div>' +
      '<p class="fa-regle-cal">Une faille par jour, à ouvrir le jour même. Derrière : un monde et son défi, à rejouer jusqu\'au 24 : ton meilleur score compte. <span class="ev">⚡ = événement cosmique.</span></p>' +
      (typeof faFinBandeau === "function" ? faFinBandeau() : "") + '<div class="fa-grille">' + FA_ORDRE.map(faHtmlCase).join("") + (typeof faFinReveil === "function" ? faFinReveil() : FA_REVEIL) + "</div>" +   // 💀 js/33-failles-finale.js
      '<div class="fa-legende"><span><i class="ic a"></i>fermée</span><span><i class="ic b"></i>ouverte</span><span><i class="ic c"></i>aujourd\'hui</span><span><i class="ic d"></i>⚡ événement</span>' + "</div>" +
      faHtmlRoi() + "</section></div>";
    o.querySelector(".fa-x").addEventListener("click", fermer);
    o.querySelectorAll("[data-fa]").forEach(b => b.addEventListener("click", () => toucher(+b.dataset.fa)));
    const pj = o.querySelector("[data-fa-jour]"); if (pj) pj.addEventListener("click", () => toucher(+pj.dataset.faJour));
    const bu = o.querySelector("[data-fa-butin]"); if (bu) bu.addEventListener("click", () => { fermer(); if (typeof voirButin === "function") voirButin("objets"); });   // 🎖️ les récompenses, dans le Butin
    if (typeof faFinBrancher === "function") faFinBrancher(o);   // 💀 le combat (21-23) et le dénouement (24) : js/33-failles-finale.js
  };
  const fermer = () => { document.querySelectorAll(".fa-case").forEach(x => { try { if (x.jeu) x.jeu.stop(); } catch (e) { } x.remove(); }); o.remove(); FA_APERCU = false;
    document.body.classList.remove("fa-ouvert"); try { window.scrollTo(0, FA_DEFIL); } catch (e) { }
    if (FA_PAUSE_GP) { FA_PAUSE_GP = false; try { if (enPauseGP()) basculerPauseGP(false); } catch (e) { } } };
  const toucher = n => {
    if (!faOuvrable(n)) { try { toast(faApercu() ? "🚧 Cette faille n'est pas encore construite." : faManquee(n) ? "Faille manquée : elle ne s'ouvrait que le " + n + " décembre." : "Patience : cette faille s'ouvre le " + n + " décembre."); } catch (e) { } return; }
    if (!faApercu() && n === faJour()) faNoterCase(n);
    faOuvrirCase(n, dessiner);
  };
  o.redessiner = dessiner; dessiner(); document.body.appendChild(o);
  if (!faApercu()) faCharger();
}
/** une faille ouverte : son jeu, sa règle, son classement */
function faOuvrirCase(n, apres) {
  const id = FA_JEU_DU[n]; if (!id) { if (typeof faEvtOuvrir === "function") faEvtOuvrir(n, apres); return; }   // ⚡ un événement (js/30-failles-evts.js)
  const d = FA_DEFS[id], m = FA_MONDES[n];
  document.querySelectorAll(".fa-case").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "fa-case"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", d.nom);
  o.innerHTML = '<div class="fa-boite" style="--c:' + m[1] + '"><button class="fa-x" type="button" aria-label="Fermer">✕</button>' +
    '<div class="fa-kick">Faille du ' + n + " décembre" + '</div><h3 class="fa-h">' + d.ico + " " + esc(d.nom) + '</h3><p class="fa-r1">' + esc(d.regle) + "</p>" + faVarHtml(id) +
    '<div class="fa-zone"></div>' + (faApercu() && FA_VARIANTE.L[id] && FA_VARIANTE.L[id][3] !== "faille" ? '<button type="button" class="fa-vartot" data-fa-vartot aria-pressed="' + FA_VAR_TOT + '">' + faVarTotTexte() + "</button>" : "") +
    '<h4 class="fa-h4">🏆 Classement</h4><div class="fa-clas" data-jeu="' + id + '">' + faHtmlClassement(id) + "</div>" + faHtmlEtoileCase(id) +
    '<button class="btn ghost fa-retour" type="button">← Les failles</button></div>';
  document.body.appendChild(o);
  const cal = document.querySelector(".fa-ov"); if (cal) cal.style.visibility = "hidden";
  { const t = document.getElementById("toast"); if (t) t.hidden = true; }   // un vieux message (« pas encore construite »…) ne reste pas sur le jeu   // le calendrier (et ses animations) ne se dessine plus derrière le jeu
  const jeu = jeuFailles(o.querySelector(".fa-zone"), id, { apercu: faApercu(), apres: () => { const z = o.querySelector(".fa-clas"); if (z) z.innerHTML = faHtmlClassement(id); } });
  const fermer = () => { try { jeu.stop(); } catch (e) { } o.remove(); if (cal) cal.style.visibility = ""; if (apres) apres(); };
  o.querySelector(".fa-x").addEventListener("click", fermer); o.querySelector(".fa-retour").addEventListener("click", fermer);
  const vt = o.querySelector("[data-fa-vartot]"); if (vt) vt.addEventListener("click", () => { FA_VAR_TOT = !FA_VAR_TOT; vt.setAttribute("aria-pressed", String(FA_VAR_TOT)); vt.textContent = faVarTotTexte(); });   // 👁️ admin seulement (aperçu)
  o.addEventListener("click", e => { if (e.target === o) { const G = jeu.etat(); if (!G || !G.enJeu) fermer(); } });   // un toucher à côté ne ferme jamais une partie en cours
  o.jeu = jeu;
}
/** 👁️ le bouton de l'aperçu admin : la variante après 2 s (à la prochaine partie) */
function faVarTotTexte() { return FA_VAR_TOT ? "⏩ Variante dès le départ : OUI (aperçu admin, partie suivante)" : "⏩ Variante dès le départ : non (aperçu admin)"; }
/** 👁️ aperçu admin (double sécurité) : toutes les failles construites jouables, rien n'est gardé ni envoyé */
function apercuFailles() { faOuvrir(true); }
function ouvrirFailles() { faOuvrir(false); }

/* ---------- le style (gardé ici : le fichier n'est chargé qu'à la demande) ---------- */
function faStyle() {
  if (document.getElementById("fa-style")) return; const s = document.createElement("style"); s.id = "fa-style";
  s.textContent = `
.fa-ov, .fa-case { --fa-bg: #0A0618; --fa-ink: #F1EBFF; --fa-mut: #C3B8E4; --fa-pan: #170E33; --fa-rule: #34245E; --fa-mag: #FF7ADF;
  position: fixed; inset: 0; z-index: 97; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; background: var(--fa-bg); color: var(--fa-ink); font: 600 15px/1.45 var(--f-text); }
:root[data-theme="light"] .fa-ov, :root[data-theme="light"] .fa-case { --fa-bg: #EEE8FA; --fa-ink: #1B1035; --fa-mut: #4A3F66; --fa-pan: #FFFFFF; --fa-rule: #CFC3EC; --fa-mag: #B0107F; }
@media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) .fa-ov, :root:not([data-theme="dark"]) .fa-case { --fa-bg: #EEE8FA; --fa-ink: #1B1035; --fa-mut: #4A3F66; --fa-pan: #FFFFFF; --fa-rule: #CFC3EC; --fa-mag: #B0107F; } }
.fa-case { z-index: 98; padding: 12px 10px 28px; }
.fa-page { max-width: 460px; margin: 0 auto; padding-bottom: 32px; }
.fa-heros { position: relative; height: 380px; overflow: hidden; isolation: isolate; color: #F4EEFF; background: radial-gradient(120% 70% at 50% 28%, #3A1170 0%, #170735 55%, #08031A 100%); }
.fa-etoiles { position: absolute; inset: 0; z-index: -2; background: radial-gradient(circle at 8% 12%, #fff 0 1px, transparent 1.6px), radial-gradient(circle at 72% 8%, #fff 0 1.2px, transparent 1.8px), radial-gradient(circle at 36% 30%, #9AF0FF 0 1px, transparent 1.6px), radial-gradient(circle at 90% 40%, #fff 0 1px, transparent 1.6px), radial-gradient(circle at 16% 60%, #FFB8EE 0 1.2px, transparent 1.8px); background-size: 160px 180px; }
.fa-fleau { position: absolute; left: 50%; top: 10px; width: 360px; height: 320px; margin-left: -180px; z-index: -1; }
.fa-voile { position: absolute; left: 0; right: 0; bottom: 0; height: 200px; z-index: -1; background: linear-gradient(180deg, rgba(8,3,26,0), rgba(8,3,26,.85) 50%, rgba(8,3,26,.97)); }
.fa-x { position: absolute; top: 10px; right: 10px; z-index: 3; width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(8,3,26,.7); color: #fff; font: 800 20px/1 var(--f-text); box-shadow: 0 0 0 1.5px rgba(255,255,255,.35); cursor: pointer; }
.fa-bas { position: absolute; left: 0; right: 0; bottom: 14px; text-align: center; padding: 0 14px; }
.fa-surt { display: block; font: 900 12px/1 var(--f-text); letter-spacing: .22em; text-transform: uppercase; color: #FFE7A6; }
.fa-titre { margin: 6px 0 6px; font: italic 800 44px/.95 var(--f-display); letter-spacing: .02em; text-transform: uppercase; color: #fff; text-shadow: 0 3px 0 #3A0F6E, 0 0 2px #3A0F6E; }
.fa-titre::first-line { color: #FF9BEA; }
.fa-menace { margin: 0 0 10px; font: 700 14.5px/1.35 var(--f-text); color: #E9DEFF; }
.fa-menace b { color: #FF8AE0; }
.fa-puce { display: inline-block; padding: 9px 16px; border: 0; border-radius: 999px; font: 900 14px/1 var(--f-text); letter-spacing: .03em; background: #FFC94A; color: #1B1035; box-shadow: 0 0 0 2px #1B1035, 0 0 0 4px #FF3DCB; }
button.fa-puce { cursor: pointer; min-height: 40px; }
.fa-sec { padding: 0 12px; }
.fa-prog { display: flex; align-items: center; gap: 10px; margin: 14px 0 4px; font: 900 15.5px/1 var(--f-text); }
.fa-prog b { white-space: nowrap; }
.fa-jauge { flex: 1; height: 14px; border-radius: 99px; background: var(--fa-pan); box-shadow: inset 0 0 0 1.5px var(--fa-rule); overflow: hidden; }
.fa-jauge i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #FF3DCB, #B57BFF 55%, #34E6FF); }
.fa-regle-cal { text-align: center; margin: 10px 4px 14px; font: 700 14.5px/1.4 var(--f-text); }
.fa-regle-cal .ev { color: #D7263D; font-weight: 900; }
:root[data-theme="dark"] .fa-regle-cal .ev { color: #FFC94A; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .fa-regle-cal .ev { color: #FFC94A; } }
.fa-grille { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px 8px; grid-auto-flow: dense; }
.fa-c { position: relative; aspect-ratio: 1 / 1.08; border: 0; padding: 0; background: none; cursor: pointer; color: inherit; font: inherit; }
.fa-portail { position: absolute; inset: 0; border-radius: 50% / 46%; overflow: hidden; display: grid; place-items: center; }
.fa-portail svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.fa-n { position: absolute; left: 50%; transform: translateX(-50%); bottom: 4px; min-width: 30px; height: 25px; padding: 0 6px; border-radius: 8px; display: grid; place-items: center; font: 900 18px/1 var(--f-text); z-index: 2; }
.fa-c.ferme .fa-portail { background: radial-gradient(circle at 50% 45%, #2A1A55, #140A30 72%); box-shadow: inset 0 0 0 2px rgba(255,255,255,.12); }
.fa-c.ferme .fa-n { color: #fff; text-shadow: 0 1px 3px #000; }
.fa-c.ouv .fa-portail, .fa-c.rate .fa-portail { inset: 3px; background: radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--c) 70%, #fff), color-mix(in srgb, var(--c) 55%, #12062A) 70%); box-shadow: 0 0 0 2.5px #FFC94A, 0 0 0 5px #FF3DCB; }
.fa-ico { font-size: 30px; line-height: 1; margin-top: -14px; }
.fa-c.ouv .fa-n, .fa-c.rate .fa-n { background: rgba(7,3,26,.86); color: #FFE7A6; }
.fa-c.rate .fa-portail { box-shadow: 0 0 0 2.5px #8D86A3; filter: grayscale(1); }
.fa-c .fa-tag { position: absolute; left: 6%; right: 6%; top: 26%; text-align: center; z-index: 2; padding: 4px 0; border-radius: 6px; font: 900 11px/1 var(--f-text); text-transform: uppercase; background: rgba(7,3,26,.88); color: #fff; }
.fa-c.ev .fa-portail { inset: 3px; box-shadow: 0 0 0 2.5px #FFC94A, 0 0 0 5.5px #D7263D; }
.fa-c.ev.ferme .fa-portail { background: radial-gradient(circle at 50% 42%, #6B1230, #2A0716 75%); }
.fa-eclair { position: absolute; left: 50%; top: 14%; width: 36%; margin-left: -18%; z-index: 1; }
.fa-bientot { position: absolute; top: -2px; right: -2px; z-index: 3; font-size: 15px; }
.fa-c.jour { grid-column: span 2; aspect-ratio: auto; min-height: 96px; }
.fa-c.jour .fa-portail { border-radius: 50%; background: radial-gradient(closest-side, #fff 0 10%, #FFC94A 22%, #FF3DCB 48%, #3A0F6E 78%, #0A0618); }
.fa-anneau { position: absolute; inset: -6px; border-radius: 50%; background: repeating-conic-gradient(#34E6FF 0 8deg, transparent 8deg 20deg, #FFC94A 20deg 25deg, transparent 25deg 38deg); -webkit-mask: radial-gradient(closest-side, transparent 82%, #000 85%, #000 95%, transparent 98%); mask: radial-gradient(closest-side, transparent 82%, #000 85%, #000 95%, transparent 98%); animation: faTourne 7s linear infinite; }
.fa-c.jour .fa-tag { background: none; font: italic 800 24px/1 var(--f-display); text-transform: uppercase; text-shadow: 0 2px 0 #3A0F6E, 0 0 6px #3A0F6E; }
.fa-c.jour .fa-n { background: #FFC94A; color: #1B1035; box-shadow: 0 0 0 2px #1B1035; }
.fa-reveil { position: relative; grid-column: 1 / -1; height: 150px; border-radius: 18px; overflow: hidden; isolation: isolate; color: #FFF1F4; margin-top: 4px; background: radial-gradient(90% 120% at 22% 50%, #6B0F24 0%, #2A0612 55%, #10030A 100%); box-shadow: 0 0 0 2.5px #FFC94A, 0 0 0 5.5px #D7263D; }
.fa-chaine { position: absolute; z-index: -1; left: -20px; width: 175px; height: 12px; top: 50%; margin-top: -6px; background: repeating-linear-gradient(90deg, #9C93AD 0 14px, transparent 14px 18px); border-radius: 6px; opacity: .8; transform: rotate(-14deg); }
.fa-chaine.b { transform: rotate(14deg); }
.fa-pulse { position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 90% at 22% 50%, rgba(255,40,80,.55), transparent 70%); }
.fa-sceau { position: absolute; left: 12px; top: 12px; width: 126px; height: 126px; }
.fa-txt { position: absolute; left: 148px; right: 12px; top: 50%; transform: translateY(-50%); }
.fa-j24 { font: italic 800 48px/.85 var(--f-display); color: #FFC94A; }
.fa-t { font: italic 800 24px/1 var(--f-display); text-transform: uppercase; margin: 2px 0 4px; color: #fff; }
.fa-s { font: 800 13px/1.3 var(--f-text); color: #FFD6DE; }
.fa-s b { display: inline-block; margin-top: 4px; padding: 3px 8px; border-radius: 6px; background: #FFC94A; color: #2A0612; font-weight: 900; text-transform: uppercase; font-size: 11.5px; }
.fa-legende { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; margin: 14px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--fa-pan); box-shadow: inset 0 0 0 1.5px var(--fa-rule); font: 800 13.5px/1.25 var(--f-text); }
.fa-legende > span { display: flex; align-items: center; gap: 8px; }
.fa-legende .large { grid-column: 1 / -1; }
.fa-legende .ic { flex: none; width: 22px; height: 22px; border-radius: 50%; }
.fa-legende .ic.a { background: radial-gradient(circle at 45% 60%, #4CFF9A 0 18%, #1E1145 45%); }
.fa-legende .ic.b { background: linear-gradient(#8FE0F7, #1667A8); box-shadow: 0 0 0 2px #FFC94A, 0 0 0 3.5px #FF3DCB; }
.fa-legende .ic.c { background: radial-gradient(circle, #fff, #FFC94A 30%, #FF3DCB 70%); }
.fa-legende .ic.d { background: #6B1230; box-shadow: 0 0 0 2px #FFC94A, 0 0 0 4px #D7263D; }
.fa-roi { margin-top: 16px; padding: 12px 14px; border-radius: 16px; background: var(--fa-pan); box-shadow: inset 0 0 0 1.5px var(--fa-rule); }
.fa-roi h3, .fa-h4 { margin: 0 0 4px; font: italic 800 22px/1.1 var(--f-display); text-transform: uppercase; }
.fa-mut { margin: 0 0 8px; font: 700 13.5px/1.35 var(--f-text); color: var(--fa-mut); }
.fa-liste { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.fa-liste li { display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 12px; background: color-mix(in srgb, var(--fa-ink) 6%, transparent); font: 800 15px/1.2 var(--f-text); }
.fa-liste li.moi { box-shadow: inset 0 0 0 2px #FF3DCB; }
.fa-liste .r { text-align: center; font-size: 17px; }
.fa-liste .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fa-vide { margin: 4px 0; color: var(--fa-mut); font-weight: 700; }
.fa-boite { position: relative; max-width: 420px; margin: 0 auto; padding: 14px 12px 16px; border-radius: 20px; background: var(--fa-pan); box-shadow: inset 0 0 0 1.5px var(--fa-rule), 0 0 0 3px color-mix(in srgb, var(--c) 60%, transparent); }
.fa-boite .fa-x { top: 8px; right: 8px; }
.fa-kick { font: 900 12px/1.2 var(--f-text); letter-spacing: .12em; text-transform: uppercase; color: var(--fa-mag); padding-right: 50px; }
.fa-h { margin: 6px 0 4px; font: italic 800 28px/1.02 var(--f-display); text-transform: uppercase; padding-right: 44px; }
.fa-r1 { margin: 0 0 10px; font: 700 15px/1.4 var(--f-text); }
.fa-var { display: flex; gap: 8px; align-items: flex-start; margin: -2px 0 10px; padding: 8px 10px; border-radius: 12px; background: color-mix(in srgb, #FF3DCB 12%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, #FF3DCB 45%, transparent); font: 700 13.5px/1.35 var(--f-text); }
.fa-var-i { font-size: 20px; line-height: 1; }
.fa-var b { color: var(--fa-mag); }
.fa-vartot { display: block; width: 100%; max-width: 360px; margin: 8px auto 0; min-height: 40px; padding: 6px 10px; border-radius: 10px; border: 1.5px dashed var(--fa-rule); background: transparent; color: var(--fa-ink); font: 800 13px/1.2 var(--f-text); cursor: pointer; }
.fa-vartot[aria-pressed="true"] { border-style: solid; border-color: #FF3DCB; background: color-mix(in srgb, #FF3DCB 14%, transparent); }
.fa-zone .avj { max-width: 360px; box-shadow: 0 0 0 2px #FF3DCB, 0 0 0 4px #34E6FF; }
.fa-j .avj-voile { background: rgba(10,4,28,.84); }
.fa-j .avj-voile b { color: #FFE7A6; font-size: 26px; }
.fa-j .fa-regle { font: 800 16px/1.35 var(--f-text); color: #fff; }
.fa-j .fa-envoi { font-weight: 700; color: #FFE7A6; }
.fa-h4 { margin-top: 14px; font-size: 20px; }
.fa-retour { margin-top: 14px; width: 100%; min-height: 46px; color: var(--fa-ink); }
body.fa-ouvert > *:not(.fa-ov):not(.fa-case):not(.toast):not(script):not(style) { display: none !important; }
body.fa-ouvert .toast { z-index: 99; }
@keyframes faTourne { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .fa-ov *, .fa-case * { animation: none !important; } }`;
  document.head.appendChild(s);
}
