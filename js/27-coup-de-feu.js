/* Versus · 🍳 le coup de feu (grand jeu de juillet 2027, 08/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuCoupDeFeu) : pour tout le monde le mois où
   le serveur en fait le grand jeu, et pour l'administrateur dans l'aperçu des grands jeux (rien n'est envoyé : window.__CF_SANS_ENVOI).
   Canvas 2D seulement : la cuisine d'un grand restaurant de Paris, la nuit ; tout est dessiné ici, par nous (aucun nom ni logo de film).
   🐭 Le petit chef (Théo, 08/12) : un petit rat cuisinier caché sous la toque, qui sort et montre la suite quand on hésite plus de 2 s (sans pénalité).
   Un seul geste : toucher. Les bacs dans l'ordre du ticket (l'assiette se remplit), puis le ticket : le plat part au client. Ensuite viennent, un service
   après l'autre (chaque service = un pays : France, puis Italie, Japon, Mexique, Inde, Liban dans un ordre tiré au hasard) : la poêle (sortir le plat
   quand l'anneau est vert), la planche (couper = 2 touches), les tickets dorés (« le plat de <un autre pilote> », points ×3) et le client pressé (VIP).
   CHAQUE PARTIE EST DIFFÉRENTE : les commandes sont tirées d'une graine donnée par le serveur au départ (le jeton) ; le moteur (sans dessin) est la copie
   EXACTE de celui du serveur (versus/CoupDeFeu.js) : le serveur rejoue chaque partie à partir des seuls gestes et de cette graine (contrôlé par les tests).
   Fluidité : décor, bacs, tickets et ingrédients dessinés une fois puis recopiés (aucun flou ni ombre de canvas), définition qui baisse toute seule si l'appareil peine.
   Immersion (le chef grincheux qui note chaque plat, grésillement et clochette du passe) et incursion
   de la semaine 4 (Cuisine × Pays des merveilles : service « thé fou », gâteaux « mange-moi », chapelier qui commande dans le désordre) : derrière les drapeaux
   CF_IMMERSION et CF_INCURSION, allumés (oui de Théo, 08/12) ; l'aperçu admin peut les essayer ou les couper.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, seulement des points. */
(function () {
  "use strict";
/* 🍳 <<MOTEUR-COUPDEFEU · copie EXACTE dans js/27-coup-de-feu.js (appli) et versus/CoupDeFeu.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes gestes + même graine → même score, au point près).
   Que des nombres ENTIERS (temps en pas de 1/60 s) : aucun sinus, aucune horloge ; le hasard vient d'une GRAINE (le jeton de départ donné par le serveur),
   tirée par un générateur en entiers (mulberry32) : chaque partie est différente, mais le serveur la retrouve à l'identique.
   Les deux premières commandes sont les mêmes pour tous (le temps que le jeton arrive) ; le hasard ne commence qu'à la 3e. */
function vsCfMoteur_() {
  const PAS = 1 / 60, VIES = 3, NB_BACS = 5, NB_PLACES = 4, MAX_ASS = 6, BLOQUE = 30, PAUSE = 100;
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  /* les gestes : 0 à 4 = un bac, 5 à 8 = une commande (place 0 à 3), 9 = la poêle, 10 = la planche, 11 = l'assiette (la vider), 12 = fin de la partie (rien) */
  const G_BAC = 0, G_TICKET = 5, G_POELE = 9, G_PLANCHE = 10, G_JETER = 11, G_FIN = 12;
  /* les ingrédients (c = à couper à partir du 3e service) */
  const ING = [
    ['tomate', 1], ['courgette', 1], ['aubergine', 1], ['oeuf', 0], ['fromage', 0],            // 0-4
    ['mozzarella', 0], ['basilic', 0], ['champignon', 1], ['riz', 0], ['saumon', 1],           // 5-9
    ['algue', 0], ['nouilles', 0], ['tortilla', 0], ['haricots', 0], ['avocat', 1],             // 10-14
    ['piment', 1], ['mais', 0], ['poulet', 1], ['lentilles', 0], ['naan', 0],                   // 15-19
    ['coriandre', 0], ['poischiches', 0], ['falafel', 0], ['pita', 0], ['persil', 0],           // 20-24
    ['citron', 1], ['the', 0], ['scone', 0], ['confiture', 0], ['creme', 0], ['sucre', 0]];     // 25-30
  /* les pays : 5 bacs, et des plats (nom, ingrédients possibles, à cuire ou non) ; le 7e (thé fou) seulement avec l'incursion de la semaine 4 */
  const PAYS = [
    { id: 'fr', bacs: [0, 1, 2, 3, 4], plats: [['Ratatouille', [0, 1, 2], 1], ['Crêpe', [3, 4, 0], 1], ['Salade', [0, 3, 4, 1], 0]] },
    { id: 'it', bacs: [0, 5, 6, 7, 8], plats: [['Pizza', [0, 5, 6, 7], 1], ['Risotto', [8, 7, 5], 1], ['Caprese', [0, 5, 6], 0]] },
    { id: 'jp', bacs: [8, 9, 10, 11, 3], plats: [['Sushi', [8, 9, 10], 0], ['Ramen', [11, 3, 10, 9], 1], ['Onigiri', [8, 10, 9], 0]] },
    { id: 'mx', bacs: [12, 13, 14, 15, 16], plats: [['Tacos', [12, 13, 14, 15], 1], ['Guacamole', [14, 15, 16], 0], ['Burrito', [12, 13, 16], 1]] },
    { id: 'in', bacs: [8, 17, 18, 19, 20], plats: [['Curry', [17, 8, 20], 1], ['Dal', [18, 8, 20], 1], ['Naan', [19, 17, 20], 0]] },
    { id: 'lb', bacs: [21, 22, 23, 24, 25], plats: [['Houmous', [21, 25, 24], 0], ['Falafels', [22, 23, 24, 25], 1], ['Mezze', [23, 21, 22], 0]] },
    { id: 'the', bacs: [26, 27, 28, 29, 30], plats: [['Thé', [26, 30, 29], 0], ['Scone', [27, 28, 29], 1], ['Goûter', [27, 26, 30], 0]] }];
  /* le rythme de chaque service (k = 0 pour le 1er) : places sur le passe, longueur des recettes, écart entre deux commandes (pas), patience (%) */
  const PLACES = [2, 3, 4, 4], LONG = [[2, 3], [2, 4], [3, 4], [3, 5], [3, 6], [4, 6]];
  const ECART = [170, 115, 105, 104, 90, 78, 71, 65, 59, 54, 49, 45, 41, 37], PATI = [100, 72, 75, 78, 68, 58, 52, 47, 42, 39, 36, 33, 30, 27, 24, 21, 18];
  const GEN = 1200, GEN0 = 1320;                  // un service envoie des commandes pendant 20 s (22 s le 1er), puis on finit celles du passe
  const CUIT = 100, FEN = [50, 50, 46, 42, 40, 38, 36, 34];   // la cuisson : 1,7 s pour être cuit, puis la fenêtre verte (0,8 s → 0,57 s) ; après : brûlé
  const K_CUIRE = 1, K_DORE = 1, K_COUPE = 2, K_VIP = 3;      // les nouveautés : cuisson et plats dorés au 2e service, couper au 3e, client pressé au 4e
  const MANGE = 240;                                          // 🍰 (incursion) un gâteau « mange-moi » : 4 s où la patience fond deux fois plus vite
  const tr = x => Math.trunc(x);
  /* le hasard à graine (FNV-1a puis mulberry32), en entiers */
  function semer(txt) { let h = 2166136261; const s = String(txt); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
  function tirer(S) { if (S.g === null) { S.g = semer('local'); S.sansGraine = 1; }
    let a = S.g = (S.g + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }
  const alea = (S, n) => tirer(S) % n;
  const de = (L, k) => L[Math.min(k, L.length - 1)];

  function nouvelle(o) {
    o = o || {};
    const S = { t: 0, g: o.graine === undefined || o.graine === null ? null : semer(o.graine), sansGraine: 0, var: o.variante ? 1 : 0, vies: VIES, pts: 0, fin: false,
      svc: 0, pays: 0, ordre: [0], debut: 0, finGen: GEN0, pause: 0, prochain: 30, nCmd: 0, places: [null, null, null, null], ass: [], planche: -1, poele: null, bloque: 0,
      serie: 0, propre: 1, mange: 0, mangeT: -1, servis: 0, dores: 0, vips: 0, cuits: 0, perdus: 0, jetes: 0, brules: 0, coupes: 0, servisSvc: 0, meilleureSerie: 0,
      nid: 0, ev: [] };
    return S;
  }
  /** les nouveautés actives au service k */
  const cuireOk = S => S.svc >= K_CUIRE, coupeOk = S => S.svc >= K_COUPE;
  const aCouper = (S, i) => coupeOk(S) && ING[i][1] === 1;
  const bacs = S => PAYS[S.pays].bacs;
  /** la patience d'une commande (en pas) : assez pour la faire seule sans se presser, de moins en moins à chaque service */
  function patience(S, n, coupes, cuire, vip) {
    const mini = (n + coupes + 3) * 11 + 40 + (cuire ? CUIT + 30 : 0);   // jamais moins que ce qu'il faut pour la faire seule (geste toutes les 0,18 s, 0,25 s pour voir)
    let p = tr((240 + 100 * n + 50 * coupes + (cuire ? CUIT + 50 : 0)) * de(PATI, S.svc) / 100);
    if (vip) p = tr(p * 60 / 100);
    return Math.max(mini + (vip ? 30 : 60), p);
  }
  function commande(S, fixe) {
    const P = PAYS[S.pays], id = ++S.nid; let plat, r, dore = 0, vip = 0, chap = 0;
    if (fixe === 1) { plat = 0; r = [0, 1]; }
    else if (fixe === 2) { plat = 2; r = [3, 4, 0]; }
    else {
      plat = alea(S, P.plats.length); const pool = P.plats[plat][1], L = de(LONG, S.svc), n = L[0] + alea(S, L[1] - L[0] + 1); r = [];
      for (let k = 0; k < n; k++) { let i = pool[alea(S, pool.length)]; if (k >= 2 && r[k - 1] === i && r[k - 2] === i) i = pool[(pool.indexOf(i) + 1) % pool.length]; r.push(i); }
      const deja = S.places.some(x => x && x.dore);
      if (S.svc >= K_DORE && !deja && alea(S, 6) === 0) dore = 1;
      else if (S.svc >= K_VIP && alea(S, 5) === 0) vip = 1;
      if (S.var && S.svc >= 1 && !dore && !vip && alea(S, 4) === 0) chap = 1;   // 🎩 le chapelier : il commande dans le désordre (les numéros disent l'ordre)
    }
    const cuire = cuireOk(S) && P.plats[plat][2] === 1 ? 1 : 0, coupes = r.filter(i => aCouper(S, i)).length;
    const pat = fixe === 1 ? 1200 : fixe === 2 ? 1000 : patience(S, r.length, coupes, cuire, vip);
    const ordre = r.map((x, k) => k); if (chap) for (let k = ordre.length - 1; k > 0; k--) { const j = alea(S, k + 1), q = ordre[k]; ordre[k] = ordre[j]; ordre[j] = q; }
    return { id: id, plat: plat, r: r, cuire: cuire, dore: dore, vip: vip, chap: chap, ordre: ordre, n: S.t, pat: pat, reste: pat, poele: 0, nom: fixe ? 0 : alea(S, 1000) };
  }
  /** l'assiette va-t-elle vers une commande ? (le début d'une recette du passe, hors plat déjà à la poêle) */
  function prefixe(a, r) { if (a.length > r.length) return false; for (let k = 0; k < a.length; k++) if (a[k] !== r[k]) return false; return true; }
  const egal = (a, r) => a.length === r.length && prefixe(a, r);
  function valide(S, a) { for (let j = 0; j < NB_PLACES; j++) { const c = S.places[j]; if (c && !c.poele && prefixe(a, c.r)) return true; } return false; }
  function jeter(S, pourquoi) { if (!S.ass.length && S.planche < 0) return; S.ass = []; S.planche = -1; S.serie = 0; S.propre = 0; S.jetes++; S.bloque = S.t + BLOQUE; S.ev.push('jete:' + pourquoi); }
  function poser(S, i) { const a = S.ass.concat([i]); if (!valide(S, a)) { S.ass = a; jeter(S, 'faux'); return; } S.ass = a; S.ev.push('pose:' + i); }
  function servir(S, j, cuit) {
    const c = S.places[j], n = c.r.length, vit = tr(10 * c.reste / Math.max(1, c.pat));
    let p = 10 * n + vit + (cuit ? 10 : 0); p *= c.dore ? 3 : c.vip ? 2 : 1; S.serie++; p += 2 * Math.min(S.serie - 1, 5);
    S.pts += p; S.servis++; S.servisSvc++; if (c.dore) S.dores++; if (c.vip) S.vips++; if (cuit) S.cuits++; if (S.serie > S.meilleureSerie) S.meilleureSerie = S.serie;
    S.places[j] = null; S.ev.push('servi:' + j + ':' + p + ':' + vit);
  }
  /** un geste (au début du pas) */
  function geste(S, g) {
    if (g < 0 || g >= G_FIN) return;
    if (S.pause > 0 || S.t < S.bloque) { S.ev.push('attends'); return; }
    if (g === G_JETER) { if (!S.ass.length && S.planche < 0) return; const p = S.propre; jeter(S, 'toi'); S.propre = p; S.jetes--; return; }   // vider l'assiette soi-même : pas une faute
    if (g === G_PLANCHE || (g < G_TICKET && S.planche >= 0)) {   // la planche : le 2e toucher coupe (sur la planche ou sur n'importe quel bac)
      if (S.planche < 0) return; const i = S.planche; S.planche = -1; S.coupes++; S.ev.push('coupe:' + i); poser(S, i); return; }
    if (g < G_TICKET) {
      const i = bacs(S)[g]; if (S.ass.length >= MAX_ASS) { S.ass = S.ass.concat([i]); jeter(S, 'plein'); return; }
      if (aCouper(S, i)) { if (!valide(S, S.ass.concat([i]))) { S.ass = S.ass.concat([i]); jeter(S, 'faux'); return; } S.planche = i; S.ev.push('planche:' + i); return; }
      poser(S, i); return;
    }
    if (g < G_POELE) {
      const j = g - G_TICKET, c = S.places[j]; if (!c) { S.ev.push('vide'); return; }
      if (c.poele) { S.ev.push('enpoele:' + j); return; }
      if (egal(S.ass, c.r)) { if (c.cuire) { S.ev.push('acuire:' + j); return; } S.ass = []; servir(S, j, 0); return; }
      S.ev.push((prefixe(S.ass, c.r) ? 'manque:' : 'pasce:') + j); return;
    }
    if (g === G_POELE) {
      if (S.poele) { const u = S.t - S.poele.t0, j = S.places.findIndex(c => c && c.id === S.poele.id);
        if (u < CUIT) { S.ev.push('pascuit'); return; }
        S.poele = null; if (j >= 0) { S.places[j].poele = 0; servir(S, j, 1); } return; }
      if (!S.ass.length) { S.ev.push('poelevide'); return; }
      let m = -1; for (let j = 0; j < NB_PLACES; j++) { const c = S.places[j]; if (c && c.cuire && !c.poele && egal(S.ass, c.r) && (m < 0 || c.reste < S.places[m].reste)) m = j; }
      if (m < 0) { S.ev.push('rienacuire'); return; }
      S.places[m].poele = 1; S.poele = { id: S.places[m].id, t0: S.t, fen: de(FEN, S.svc) }; S.ass = []; S.ev.push('poele:' + m); return;
    }
  }
  function prochainService(S) {
    S.svc++; const k = S.svc;
    if (k === 1) { const L = [1, 2, 3, 4, 5]; for (let i = L.length - 1; i > 0; i--) { const j = alea(S, i + 1), q = L[i]; L[i] = L[j]; L[j] = q; } S.ordre = (S.var ? [0, 6] : [0]).concat(L); }
    else if (k >= S.ordre.length) { const L = [0, 1, 2, 3, 4, 5]; for (let i = L.length - 1; i > 0; i--) { const j = alea(S, i + 1), q = L[i]; L[i] = L[j]; L[j] = q; } if (L[0] === S.pays) { const q = L[0]; L[0] = L[5]; L[5] = q; } S.ordre = S.ordre.concat(L); }
    S.pays = S.ordre[k]; S.debut = S.t; S.finGen = S.t + GEN; S.prochain = S.t + 40; S.propre = 1; S.servisSvc = 0; S.ass = []; S.planche = -1;
    S.mangeT = S.var && k >= 1 ? S.t + 300 + alea(S, 600) : -1;
    S.ev.push('service:' + k + ':' + S.pays);
  }
  /** un pas de temps (1/60 s) ; g = le geste de ce pas (−1 : aucun) */
  function pas(S, g) {
    if (S.fin) return;
    S.t++;
    if (S.pause > 0) { S.pause--; if (S.pause === 0) prochainService(S); }
    else geste(S, g === undefined ? -1 : g);
    // la poêle : trop tard, c'est brûlé (le client attend toujours : il faut refaire son plat)
    if (S.poele && S.t - S.poele.t0 > CUIT + S.poele.fen) { const j = S.places.findIndex(c => c && c.id === S.poele.id); if (j >= 0) S.places[j].poele = 0; S.poele = null; S.serie = 0; S.propre = 0; S.brules++; S.ev.push('brule:' + j); }
    // 🍰 le gâteau « mange-moi » (incursion)
    if (S.mangeT >= 0 && S.t === S.mangeT) { S.mange = MANGE; S.ev.push('mange'); }
    // la patience des clients ; un client qui attend trop s'en va : −1 vie
    let parti = false;
    for (let j = 0; j < NB_PLACES; j++) { const c = S.places[j]; if (!c) continue; c.reste -= S.mange > 0 ? 2 : 1;
      if (c.reste <= 0) { if (S.poele && S.poele.id === c.id) S.poele = null; S.places[j] = null; S.vies--; S.perdus++; S.serie = 0; S.propre = 0; parti = true; S.ev.push('parti:' + j);
        if (S.vies <= 0) { S.fin = true; S.ev.push('fin'); return; } } }
    if (S.mange > 0) S.mange--;
    if (parti && (S.ass.length || S.planche >= 0) && !valide(S, S.planche >= 0 ? S.ass.concat([S.planche]) : S.ass)) jeter(S, 'parti');
    // les commandes arrivent pendant le service ; puis, le passe vide, le service suivant (un autre pays)
    if (S.pause === 0) {
      if (S.t < S.finGen) {
        const libres = []; for (let j = 0; j < de(PLACES, S.svc); j++) if (!S.places[j]) libres.push(j);
        if (libres.length && S.t >= S.prochain) { S.nCmd++; S.places[libres[0]] = commande(S, S.svc === 0 && S.nCmd <= 2 ? S.nCmd : 0); S.prochain = S.t + de(ECART, S.svc) + (S.svc === 0 && S.nCmd === 1 ? 60 : 0); S.ev.push('arrive:' + libres[0]); }
        if (!S.places.some(Boolean) && S.prochain > S.t + 50) S.prochain = S.t + 50;   // le passe vide : la commande suivante arrive vite
      } else if (!S.places.some(Boolean) && !S.poele) {
        if (S.propre && S.servisSvc >= 3) { const b = 20 + 10 * S.svc; S.pts += b; S.ev.push('propre:' + b); }
        S.pause = PAUSE; S.ass = []; S.planche = -1; S.ev.push('finservice:' + S.svc);
      }
    }
  }
  /* codage compact des gestes : des entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  /** les gestes d'une partie : [[pas, geste], …] (le pas où le geste a lieu) → [écart, geste, écart, geste…] ; le dernier est toujours « fin » (11) */
  function coderGestes(G) { const L = []; let t = 0; for (const x of G) { L.push(x[0] - t, x[1]); t = x[0]; } return coder(L); }
  function lireGestes(code) { const L = lire(code); if (!L || L.length < 2 || L.length % 2 || L.length > 60000) return null; const R = []; let t = 0;
    for (let j = 0; j < L.length; j += 2) { const der = j === L.length - 2; t += L[j]; if (L[j] < (der ? 0 : 1) || L[j + 1] > G_FIN || (L[j + 1] === G_FIN) !== der) return null; R.push([t, L[j + 1]]); }
    return R; }
  /** une partie rejouée depuis ses gestes et sa graine → { pts, … } ou null si elle est illisible ou continue après sa fin */
  function rejouer(code, maxPas, variante, graine) {
    const R = lireGestes(code); if (!R) return null;
    const tot = R[R.length - 1][0]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle({ variante: variante, graine: graine === undefined ? null : graine }), n = R.length - 1;
    let k = 0;
    while (S.t < tot) { if (S.fin) return null; const g = k < n && R[k][0] === S.t + 1 ? R[k++][1] : -1; pas(S, g); S.ev.length = 0; }
    if (k !== n) return null;
    return bilan(S);
  }
  function bilan(S) { return { pts: S.pts, vies: S.vies, fin: S.fin, pas: S.t, duree: S.t * PAS, servis: S.servis, dores: S.dores, vips: S.vips, cuits: S.cuits, perdus: S.perdus, jetes: S.jetes, brules: S.brules, coupes: S.coupes, svc: S.svc, serie: S.meilleureSerie, sansGraine: S.sansGraine }; }
  function copie(S) { return Object.assign({}, S, { places: S.places.map(c => c && Object.assign({}, c, { r: c.r.slice(), ordre: c.ordre.slice() })), ass: S.ass.slice(), poele: S.poele && Object.assign({}, S.poele), ordre: S.ordre.slice(), ev: [] }); }
  return { PAS, VIES, NB_BACS, NB_PLACES, MAX_ASS, CUIT, FEN, GEN, PAUSE, G_BAC, G_TICKET, G_POELE, G_PLANCHE, G_JETER, G_FIN, ING, PAYS, K_CUIRE, K_DORE, K_COUPE, K_VIP, MANGE,
    nouvelle, pas, geste, rejouer, bilan, copie, coder, lire, coderGestes, lireGestes, semer, aCouper, bacs, prefixe, egal, valide, patience };
}
/* MOTEUR-COUPDEFEU>> */

  const M = vsCfMoteur_(), PAS = M.PAS, VIES = M.VIES;
  /* drapeaux validés par Théo le 08/12 (allumés) : 🎭 l'immersion (le chef grincheux, grésillement et clochette du passe)
     et 🫖 l'incursion de la semaine 4 (Cuisine × Pays des merveilles, à partir du 22) ; le serveur a les siens */
  const CF_IMMERSION = true, CF_INCURSION = true, CF_INCURSION_JOUR = 22;
  const IMG_MAX = .25, PAS_IMG = 15, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.coupdefeuMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mille = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const duree = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
  const pluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  /* les pays (dans l'ordre du moteur) : nom, avec article, drapeau, couleurs (fanion, accents du décor) */
  const PAYS_V = [
    { nom: "France", du: "de la France", drap: "🇫🇷", c: ["#1F4FB4", "#FFFFFF", "#E0323C"], fond: "#F3E6D2" },
    { nom: "Italie", du: "de l'Italie", drap: "🇮🇹", c: ["#1E9A4A", "#FFFFFF", "#D7303A"], fond: "#F4E7D0" },
    { nom: "Japon", du: "du Japon", drap: "🇯🇵", c: ["#FFFFFF", "#C8243A", "#FFFFFF"], fond: "#EFE6DA" },
    { nom: "Mexique", du: "du Mexique", drap: "🇲🇽", c: ["#127A45", "#FFFFFF", "#CE2B37"], fond: "#F6E2C6" },
    { nom: "Inde", du: "de l'Inde", drap: "🇮🇳", c: ["#FF8C1A", "#FFFFFF", "#1A8A3A"], fond: "#F7E4C8" },
    { nom: "Liban", du: "du Liban", drap: "🇱🇧", c: ["#D7262E", "#FFFFFF", "#1E8A3E"], fond: "#F1E7D6" },
    { nom: "Thé fou", du: "du thé fou", drap: "🫖", c: ["#7A4FC2", "#F7CF55", "#2FA39A"], fond: "#EBE2F2" }];
  const ORD = n => n === 1 ? "1er" : n + "e";
  /* la nouveauté de chaque service (la bulle qui la présente) */
  const NOUV = [null,
    [["🔥 Nouveau : la poêle", "Ticket 🔥 : remplis l'assiette, touche la poêle, puis encore quand l'anneau est vert"], ["⭐ Ticket doré : le plat d'un ami", "Il rapporte 3 fois plus de points"]],
    [["🔪 Nouveau : la planche", "Un bac marqué 🔪 se coupe : touche-le 2 fois"]],
    [["⏱️ Nouveau : le client pressé", "Ticket noir VIP : moins de patience, 2 fois plus de points"]],
    [["🔥 C'est le coup de feu !", "Jusqu'à 6 ingrédients par plat, et ça va de plus en plus vite"]]];
  /* 🎭 le chef grincheux (immersion) : sa note selon la vitesse (vit : 0 à 10) */
  const CHEF = [[9, ["Parfait. Ne t'y habitue pas.", "Enfin un vrai cuisinier !", "Superbe. Continue."]], [6, ["Correct.", "Pas mal… pour un apprenti.", "Ça passe."]], [3, ["Plus vite !", "Le client a failli s'endormir.", "Hmpf. Tiède."]], [-1, ["Trop lent !", "Tu cuisines ou tu dors ?", "Lamentable… mais servi."]]];

  /* ---------- les pilotes automatiques (tests : réglage de la difficulté et « toujours faisable ») ----------
     Un pilote ne voit une commande que « lat » pas après son arrivée (0,25 s pour le « parfait »), fait au plus un geste tous les « pas » pas
     (0,18 s pour le « parfait »), lit chaque nouveau ticket avant de commencer (« lire ») et se trompe parfois de bac (« err ») ; il sert d'abord
     la commande la plus pressée qu'il peut encore finir, sort le plat de la poêle dès qu'il VOIT l'anneau vert. */
  const NIVEAUX = {
    exact: { lat: 0, pas: 6, err: 0, jit: 0 },
    parfait: { lat: 15, pas: 11, err: 0, jit: 0 },
    bon: { lat: 22, pas: 17, err: .02, jit: 6, lire: 8 },
    moyen: { lat: 28, pas: 24, err: .04, jit: 10, lire: 14 },
    debutant: { lat: 34, pas: 30, err: .06, jit: 14, lire: 24 } };
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7); let prochain = 0, cible = 0;
    function choisir(S) {
      if (S.pause > 0 || S.t < S.bloque) return -1;
      if (S.planche >= 0) return M.G_PLANCHE;
      if (S.poele && S.t - N.lat - S.poele.t0 >= M.CUIT) return M.G_POELE;
      const vu = S.t - N.lat, B = M.bacs(S);
      let V = []; for (let j = 0; j < 4; j++) { const c = S.places[j]; if (c && !c.poele && c.n <= vu) V.push([j, c]); }
      if (!V.length) return -1;
      const reste = c => { let g = c.r.length - (M.prefixe(S.ass, c.r) ? S.ass.length : 0) + 1; for (let k = 0; k < c.r.length; k++) if (M.aCouper(S, c.r[k])) g++; return g * N.pas + (c.cuire ? M.CUIT + N.lat : 0); };
      if (S.ass.length) V = V.filter(([j, c]) => M.prefixe(S.ass, c.r));
      else if (S.poele) { const nc = V.filter(([j, c]) => !c.cuire); if (nc.length) V = nc; }
      if (!V.length) return -1;
      let best = null, bu = 1e9;
      for (const [j, c] of V) { let u = c.reste - reste(c); if (u < 0) u += 5000; if (c.dore || c.vip) u -= 60; if (u < bu) { bu = u; best = [j, c]; } }
      const [j, c] = best;
      if (N.lire && !S.ass.length && cible !== c.id) { cible = c.id; prochain = S.t + N.lire; return -2; }   // il lit la commande avant de commencer
      if (M.egal(S.ass, c.r)) { if (c.cuire) return S.poele ? -1 : M.G_POELE; return M.G_TICKET + j; }
      const i = c.r[S.ass.length]; let k = B.indexOf(i);
      if (N.err && r() < N.err) k = (k + 1 + Math.floor(r() * 4)) % 5;   // une erreur : le bac d'à côté
      return k;
    }
    return S => { if (S.t < prochain) return -1; const g = choisir(S); if (g === -2) return -1; if (g >= 0) prochain = S.t + N.pas + Math.floor(r() * (N.jit + 1)); return g; };
  }
  /** une partie complète simulée (sans dessin) : { pts, duree, gestes (ce que l'appli enverrait), pertes: [instant de chaque vie perdue, s] } */
  function simuler(niv, graine, maxS, variante, gr) {
    const S = M.nouvelle({ variante, graine: gr === undefined ? "sim" + graine : gr }), p = pilote(niv, graine), G = [], pertes = [];
    while (!S.fin && S.t < (maxS || 600) * 60) { const g = p(S); if (g >= 0) G.push([S.t + 1, g]); const v = S.vies; M.pas(S, g); if (S.vies < v) pertes.push(+(S.t / 60).toFixed(2)); S.ev.length = 0; }
    if (!S.fin) M.pas(S, -1); G.push([S.t, M.G_FIN]);
    return Object.assign(M.bilan(S), { gestes: M.coderGestes(G), pertes, graine: gr === undefined ? "sim" + graine : gr });
  }

  /* (pas de fantômes dans ce jeu : décision de Théo, 05/12/2026, « plus de fantômes dans les nouveaux jeux ») */
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  /** les prénoms des autres pilotes (pour les tickets dorés « le plat de … ») ; aperçu : des prénoms inventés */
  function autresPrenoms() {
    if (window.__CF_SANS_ENVOI) return ["Pilote A", "Pilote B", "Pilote C"];
    try { const moi = moiNom(), l = (typeof D !== "undefined" && D && D.personnes ? D.personnes.map(p => p.nom) : []).filter(n => n && n !== moi); return l.length ? l : ["un ami"]; } catch (e) { return ["un ami"]; }
  }

  /* ---------- les dessins (tout dessiné une fois puis recopié) ---------- */
  const PALIER = () => { try { const C = window.__CF_SANS_ENVOI ? window.__CF_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 4); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const rond = (x, cx, cy, r, f, s, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  const ovale = (x, cx, cy, rx, ry, a, f, s, lw) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a || 0, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  /** des tranches (3 rondelles) : peau, chair, pépins */
  function tranches(x, R, peau, chair, pep) {
    [[-.32, .2], [.3, .22], [0, -.28]].forEach(([u, v]) => { rond(x, u * R, v * R, R * .46, peau, "rgba(0,0,0,.25)", R * .03); rond(x, u * R, v * R, R * .36, chair);
      if (pep) for (let k = 0; k < 5; k++) { const a = k * 1.2566; ovale(x, u * R + Math.cos(a) * R * .18, v * R + Math.sin(a) * R * .18, R * .05, R * .03, a, pep); } });
  }
  /** un ingrédient, centré en (0, 0), dans un disque de rayon R ; coupe = sa version coupée (sur l'assiette et le ticket) */
  function ingredient(x, i, R, coupe) {
    x.lineJoin = "round"; x.lineCap = "round";
    switch (i) {
      case 0: if (coupe) { tranches(x, R, "#D8332A", "#F2725A", "#FBE3A0"); break; }
        rond(x, 0, R * .1, R * .78, "#E2412F", "#9E1F14", R * .05); ovale(x, -R * .3, -R * .12, R * .2, R * .12, -.6, "rgba(255,255,255,.45)");
        for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.571; ovale(x, Math.cos(a) * R * .16, -R * .62 + Math.sin(a) * R * .08, R * .2, R * .07, a, "#2F8A3A"); } break;
      case 1: if (coupe) { tranches(x, R, "#2F7A30", "#E7F0C4", "#C9D98A"); break; }
        x.save(); x.rotate(-.6); rr(x, -R * .95, -R * .3, R * 1.9, R * .6, R * .3); x.fillStyle = "#3E8E3A"; x.fill(); x.strokeStyle = "#245A22"; x.lineWidth = R * .05; x.stroke();
        x.strokeStyle = "#62B85A"; x.lineWidth = R * .07; [-.12, .1].forEach(v => { x.beginPath(); x.moveTo(-R * .7, v * R); x.lineTo(R * .7, v * R); x.stroke(); });
        rond(x, R * .92, 0, R * .14, "#C9D98A"); x.restore(); break;
      case 2: if (coupe) { tranches(x, R, "#5B2A6E", "#F1E4C2", "#BFA77A"); break; }
        x.save(); x.rotate(.35); ovale(x, 0, R * .18, R * .52, R * .7, 0, "#5B2A6E", "#3A1846", R * .05); ovale(x, -R * .18, R * .1, R * .12, R * .3, 0, "rgba(255,255,255,.25)");
        x.fillStyle = "#3E8E3A"; x.beginPath(); x.moveTo(-R * .4, -R * .38); x.lineTo(0, -R * .62); x.lineTo(R * .4, -R * .38); x.lineTo(0, -R * .22); x.closePath(); x.fill(); x.fillRect(-R * .06, -R * .9, R * .12, R * .32); x.restore(); break;
      case 3: ovale(x, 0, R * .05, R * .56, R * .74, 0, "#FFF7EA", "#CDBE9F", R * .05); ovale(x, -R * .18, -R * .2, R * .13, R * .2, -.3, "rgba(255,255,255,.9)"); break;
      case 4: x.fillStyle = "#F4C430"; x.strokeStyle = "#B98A10"; x.lineWidth = R * .05; x.beginPath(); x.moveTo(-R * .8, R * .45); x.lineTo(R * .8, R * .45); x.lineTo(R * .8, -R * .05); x.lineTo(-R * .8, -R * .02); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = "#FFE27A"; x.beginPath(); x.moveTo(-R * .8, -R * .02); x.lineTo(R * .8, -R * .05); x.lineTo(R * .1, -R * .55); x.closePath(); x.fill(); x.stroke();
        [[-.4, .2, .1], [.15, .24, .08], [.5, .1, .07], [-.1, .05, .06]].forEach(h => rond(x, h[0] * R, h[1] * R, h[2] * R, "#D9A514")); break;
      case 5: [[-.38, .2], [.38, .2], [0, -.28]].forEach(([u, v]) => { rond(x, u * R, v * R, R * .4, "#FAFAF5", "#C9C9BE", R * .05); ovale(x, u * R - R * .12, v * R - R * .14, R * .12, R * .07, -.5, "#FFFFFF"); }); break;
      case 6: [[-.25, .05, -.7, "#2F9A45"], [.25, -.05, .7, "#45B85A"]].forEach(([u, v, a, c]) => { ovale(x, u * R, v * R, R * .48, R * .27, a, c, "#1D6A2E", R * .04);
          x.strokeStyle = "rgba(20,70,25,.6)"; x.lineWidth = R * .04; x.beginPath(); x.moveTo(u * R - Math.cos(a) * R * .4, v * R - Math.sin(a) * R * .4); x.lineTo(u * R + Math.cos(a) * R * .4, v * R + Math.sin(a) * R * .4); x.stroke(); }); break;
      case 7: if (coupe) { [[-.35, .15], [.35, .15], [0, -.3]].forEach(([u, v]) => { x.save(); x.translate(u * R, v * R); x.fillStyle = "#F3E6CE"; x.strokeStyle = "#8A5A34"; x.lineWidth = R * .05;
          x.beginPath(); x.moveTo(-R * .3, 0); x.quadraticCurveTo(0, -R * .45, R * .3, 0); x.lineTo(R * .1, 0); x.lineTo(R * .1, R * .3); x.lineTo(-R * .1, R * .3); x.lineTo(-R * .1, 0); x.closePath(); x.fill(); x.stroke(); x.restore(); }); break; }
        x.fillStyle = "#EFE0C4"; x.strokeStyle = "#B59A70"; x.lineWidth = R * .04; rr(x, -R * .2, -R * .05, R * .4, R * .7, R * .12); x.fill(); x.stroke();
        x.fillStyle = "#9A6A44"; x.beginPath(); x.ellipse(0, 0, R * .78, R * .62, 0, 3.1416, 0); x.closePath(); x.fill(); x.strokeStyle = "#6A4426"; x.stroke();
        [[-.35, -.25, .1], [.15, -.42, .08], [.45, -.15, .07]].forEach(h => rond(x, h[0] * R, h[1] * R, h[2] * R, "#F6EAD6")); break;
      case 8: ovale(x, 0, R * .2, R * .85, R * .55, 0, "#FBFBF6", "#CFCFC2", R * .05); { const r = alea(11); for (let k = 0; k < 22; k++) { const a = r() * 6.28, d = Math.sqrt(r()); ovale(x, Math.cos(a) * d * R * .7, R * .2 + Math.sin(a) * d * R * .42, R * .08, R * .04, r() * 3, "#E2E2D4"); } } break;
      case 9: { const plaque = (u, v, w, h, a) => { x.save(); x.translate(u, v); x.rotate(a); rr(x, -w / 2, -h / 2, w, h, h * .25); x.fillStyle = "#F07F4E"; x.fill(); x.strokeStyle = "#C2532A"; x.lineWidth = R * .04; x.stroke();
          x.strokeStyle = "#FFE0CC"; x.lineWidth = R * .05; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(k * w * .18 - h * .2, -h / 2 + 2); x.lineTo(k * w * .18 + h * .2, h / 2 - 2); x.stroke(); } x.restore(); };
        if (coupe) { plaque(-R * .1, R * .3, R * 1.1, R * .4, -.15); plaque(R * .1, -R * .05, R * 1.1, R * .4, -.15); plaque(0, -R * .4, R * 1.1, R * .4, -.15); } else plaque(0, 0, R * 1.6, R * .8, -.3); break; }
      case 10: x.save(); x.rotate(-.2); rr(x, -R * .7, -R * .7, R * 1.4, R * 1.4, R * .12); x.fillStyle = "#1E3B22"; x.fill(); x.strokeStyle = "#0E2412"; x.lineWidth = R * .05; x.stroke();
        x.strokeStyle = "#3A6A3E"; x.lineWidth = R * .05; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(-R * .6, k * R * .25); x.lineTo(R * .6, k * R * .25 + R * .08); x.stroke(); } x.restore(); break;
      case 11: x.strokeStyle = "#C99A2A"; x.lineWidth = R * .2; for (let k = 0; k < 4; k++) { x.beginPath(); const y = -R * .5 + k * R * .33; x.moveTo(-R * .8, y); for (let q = 0; q < 4; q++) x.quadraticCurveTo(-R * .6 + q * R * .4, y + (q % 2 ? R * .22 : -R * .22), -R * .4 + q * R * .4, y); x.stroke(); }
        x.strokeStyle = "#F2D06B"; x.lineWidth = R * .12; for (let k = 0; k < 4; k++) { x.beginPath(); const y = -R * .5 + k * R * .33; x.moveTo(-R * .8, y); for (let q = 0; q < 4; q++) x.quadraticCurveTo(-R * .6 + q * R * .4, y + (q % 2 ? R * .22 : -R * .22), -R * .4 + q * R * .4, y); x.stroke(); } break;
      case 12: rond(x, 0, 0, R * .85, "#F1DDAA", "#B8945A", R * .06); { const r = alea(5); for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = r() * .6; ovale(x, Math.cos(a) * d * R, Math.sin(a) * d * R, R * .1, R * .07, a, "#B9864A"); } } break;
      case 13: [[-.4, .25, .4], [.2, .35, -.3], [.45, -.1, .9], [-.15, -.15, 1.8], [-.5, -.3, .2], [.1, -.5, -.6]].forEach(([u, v, a]) => { x.save(); x.translate(u * R, v * R); x.rotate(a);
          x.fillStyle = "#7A2A22"; x.beginPath(); x.ellipse(0, 0, R * .28, R * .17, 0, 0, 6.2832); x.fill(); ovale(x, -R * .08, -R * .06, R * .1, R * .04, 0, "rgba(255,200,180,.45)"); x.restore(); }); break;
      case 14: if (coupe) { ovale(x, 0, 0, R * .62, R * .82, 0, "#3B5E25", "#22381A", R * .05); ovale(x, 0, R * .04, R * .5, R * .7, 0, "#CDE58A"); rond(x, 0, R * .18, R * .26, "#7A4A22", "#4A2A12", R * .04); break; }
        x.save(); x.rotate(.4); ovale(x, 0, R * .1, R * .58, R * .78, 0, "#2F4A1E", "#1A2A10", R * .05); ovale(x, -R * .18, -R * .1, R * .1, R * .3, 0, "rgba(255,255,255,.18)"); x.restore(); break;
      case 15: if (coupe) { [[-.4, .25], [.35, .3], [.05, -.1], [-.3, -.45], [.4, -.4]].forEach(([u, v]) => { rond(x, u * R, v * R, R * .24, "#D92B2B", "#8A1414", R * .04); rond(x, u * R, v * R, R * .12, "#F6D2B0"); rond(x, u * R + R * .03, v * R, R * .035, "#F7E38A"); }); break; }
        x.strokeStyle = "#A81E1E"; x.lineWidth = R * .38; x.beginPath(); x.moveTo(-R * .55, -R * .45); x.quadraticCurveTo(R * .4, -R * .35, R * .55, R * .6); x.stroke();
        x.strokeStyle = "#E03030"; x.lineWidth = R * .28; x.beginPath(); x.moveTo(-R * .55, -R * .45); x.quadraticCurveTo(R * .4, -R * .35, R * .55, R * .6); x.stroke();
        x.strokeStyle = "#2F8A3A"; x.lineWidth = R * .12; x.beginPath(); x.moveTo(-R * .6, -R * .45); x.lineTo(-R * .82, -R * .7); x.stroke(); break;
      case 16: x.save(); x.rotate(-.5); x.fillStyle = "#4E9A3A"; x.beginPath(); x.moveTo(-R * .1, R * .9); x.quadraticCurveTo(-R * .7, 0, -R * .2, -R * .8); x.quadraticCurveTo(-R * .2, 0, R * .05, R * .9); x.fill();
        ovale(x, 0, 0, R * .36, R * .8, 0, "#F6C83A", "#C98F14", R * .05); x.fillStyle = "#E3A91E"; for (let a = -5; a <= 5; a++) for (let b = -1; b <= 1; b++) rond(x, b * R * .18, a * R * .13, R * .06, "#E3A91E");
        x.fillStyle = "#6AB84E"; x.beginPath(); x.moveTo(R * .1, R * .9); x.quadraticCurveTo(R * .7, 0, R * .25, -R * .6); x.quadraticCurveTo(R * .3, 0, 0, R * .9); x.fill(); x.restore(); break;
      case 17: if (coupe) { [[-.35, .2], [.3, .25], [0, -.3], [.4, -.25]].forEach(([u, v]) => { rr(x, u * R - R * .22, v * R - R * .2, R * .44, R * .4, R * .1); x.fillStyle = "#C27838"; x.fill(); x.strokeStyle = "#7A4418"; x.lineWidth = R * .04; x.stroke(); ovale(x, u * R - R * .05, v * R - R * .06, R * .12, R * .06, 0, "#E8A868"); }); break; }
        x.save(); x.rotate(-.7); x.fillStyle = "#F6EEDC"; x.strokeStyle = "#BFB39A"; x.lineWidth = R * .04; rr(x, -R * .1, R * .1, R * .2, R * .7, R * .08); x.fill(); x.stroke(); rond(x, -R * .1, R * .85, R * .12, "#F6EEDC", "#BFB39A", R * .04); rond(x, R * .1, R * .85, R * .12, "#F6EEDC", "#BFB39A", R * .04);
        ovale(x, 0, -R * .2, R * .45, R * .58, 0, "#B5692E", "#7A4418", R * .05); ovale(x, -R * .14, -R * .32, R * .12, R * .2, 0, "rgba(255,220,160,.45)"); x.restore(); break;
      case 18: { const r = alea(23); for (let k = 0; k < 24; k++) { const a = r() * 6.28, d = Math.sqrt(r()); rond(x, Math.cos(a) * d * R * .7, Math.sin(a) * d * R * .55 + R * .1, R * .13, k % 3 ? "#E9742B" : "#F59A4A", "#B5521A", R * .025); } } break;
      case 19: x.save(); x.rotate(.3); x.fillStyle = "#E8B86A"; x.strokeStyle = "#B47E34"; x.lineWidth = R * .05; x.beginPath(); x.moveTo(0, -R * .85); x.bezierCurveTo(R * .75, -R * .4, R * .7, R * .75, 0, R * .8); x.bezierCurveTo(-R * .7, R * .75, -R * .75, -R * .4, 0, -R * .85); x.fill(); x.stroke();
        [[-.2, -.2], [.2, .1], [-.1, .4], [.25, -.4], [-.3, .15]].forEach(([u, v]) => ovale(x, u * R, v * R, R * .1, R * .07, 0, "#A8672A")); x.restore(); break;
      case 20: x.strokeStyle = "#3E8A2A"; x.lineWidth = R * .06; [[-.5, -.4], [0, -.6], [.5, -.35]].forEach(([u, v]) => { x.beginPath(); x.moveTo(0, R * .8); x.quadraticCurveTo(u * R * .3, 0, u * R, v * R); x.stroke();
          for (let k = 0; k < 3; k++) { const a = k * 2.094 + u; rond(x, u * R + Math.cos(a) * R * .15, v * R + Math.sin(a) * R * .15, R * .17, "#7AD054", "#3E8A2A", R * .03); } }); break;
      case 21: [[-.4, .25], [.05, .35], [.45, .15], [-.2, -.15], [.25, -.25], [-.05, -.55]].forEach(([u, v]) => { rond(x, u * R, v * R, R * .25, "#E6C88E", "#B8925A", R * .04); ovale(x, u * R + R * .08, v * R - R * .1, R * .06, R * .04, 0, "#C9A56A"); }); break;
      case 22: [[-.38, .22], [.38, .22], [0, -.3]].forEach(([u, v]) => { rond(x, u * R, v * R, R * .38, "#8A5A2B", "#5A3612", R * .05); const r = alea(7 + u * 10); for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = r() * .25; rond(x, u * R + Math.cos(a) * d * R, v * R + Math.sin(a) * d * R, R * .05, "#C08A4A"); } }); break;
      case 23: x.fillStyle = "#F0D9A8"; x.strokeStyle = "#B8945A"; x.lineWidth = R * .05; x.beginPath(); x.arc(0, R * .1, R * .8, 3.3, 6.12); x.closePath(); x.fill(); x.stroke();
        x.beginPath(); x.arc(0, R * .1, R * .58, 3.45, 5.97); x.stroke(); [[-.3, -.25], [.25, -.35], [0, -.45]].forEach(([u, v]) => ovale(x, u * R, v * R, R * .07, R * .05, 0, "#C9A06A")); break;
      case 24: x.strokeStyle = "#2E6A2A"; x.lineWidth = R * .06; [[-.45, -.2], [.05, -.45], [.45, -.15]].forEach(([u, v]) => { x.beginPath(); x.moveTo(0, R * .85); x.lineTo(u * R, v * R); x.stroke();
          for (let k = 0; k < 6; k++) { const a = k * 1.047; rond(x, u * R + Math.cos(a) * R * .17, v * R + Math.sin(a) * R * .17, R * .13, "#1F7A34", "#145022", R * .025); } rond(x, u * R, v * R, R * .14, "#2E9A44"); }); break;
      case 25: if (coupe) { [[-.32, .22], [.32, .22], [0, -.28]].forEach(([u, v]) => { rond(x, u * R, v * R, R * .44, "#F7D92A", "#C9A40A", R * .04); rond(x, u * R, v * R, R * .36, "#FFF3A0");
          x.strokeStyle = "#F1D040"; x.lineWidth = R * .04; for (let k = 0; k < 6; k++) { const a = k * 1.047; x.beginPath(); x.moveTo(u * R, v * R); x.lineTo(u * R + Math.cos(a) * R * .34, v * R + Math.sin(a) * R * .34); x.stroke(); } }); break; }
        x.save(); x.rotate(-.3); ovale(x, 0, 0, R * .72, R * .5, 0, "#F7D92A", "#C9A40A", R * .05); rond(x, R * .74, 0, R * .1, "#F7D92A"); rond(x, -R * .74, 0, R * .1, "#F7D92A"); ovale(x, -R * .2, -R * .18, R * .2, R * .08, 0, "rgba(255,255,255,.5)"); x.restore(); break;
      case 26: ovale(x, 0, R * .55, R * .85, R * .22, 0, "#FFFFFF", "#9AA8C8", R * .05); x.fillStyle = "#FFFFFF"; x.strokeStyle = "#4A6AB8"; x.lineWidth = R * .06; x.beginPath(); x.moveTo(-R * .55, -R * .25); x.lineTo(R * .55, -R * .25); x.quadraticCurveTo(R * .5, R * .5, 0, R * .5); x.quadraticCurveTo(-R * .5, R * .5, -R * .55, -R * .25); x.fill(); x.stroke();
        ovale(x, 0, -R * .25, R * .55, R * .14, 0, "#B5651D", "#4A6AB8", R * .05); x.beginPath(); x.arc(R * .62, 0, R * .18, -1.4, 1.4); x.stroke(); break;
      case 27: ovale(x, 0, R * .2, R * .72, R * .42, 0, "#C98A3E", "#8A5A22", R * .05); ovale(x, 0, -R * .05, R * .66, R * .4, 0, "#E2B064", "#8A5A22", R * .05); ovale(x, -R * .2, -R * .15, R * .2, R * .08, 0, "rgba(255,240,200,.6)"); break;
      case 28: rr(x, -R * .5, -R * .4, R, R * 1.15, R * .18); x.fillStyle = "#C21E3A"; x.fill(); x.strokeStyle = "#7A0E20"; x.lineWidth = R * .05; x.stroke(); ovale(x, -R * .22, R * .1, R * .08, R * .3, 0, "rgba(255,255,255,.35)");
        x.fillStyle = "#FFFFFF"; x.beginPath(); x.moveTo(-R * .7, -R * .4); x.lineTo(R * .7, -R * .4); x.lineTo(R * .5, -R * .75); x.lineTo(-R * .5, -R * .75); x.closePath(); x.fill(); x.fillStyle = "#D7303A"; for (let k = -2; k <= 2; k++) x.fillRect(k * R * .26 - R * .06, -R * .72, R * .12, R * .3); break;
      case 29: x.fillStyle = "#FFFDF5"; x.strokeStyle = "#CFC7B0"; x.lineWidth = R * .05; x.beginPath(); x.moveTo(-R * .75, R * .5); x.quadraticCurveTo(-R * .8, 0, -R * .3, -R * .05); x.quadraticCurveTo(-R * .4, -R * .5, 0, -R * .5); x.quadraticCurveTo(R * .1, -R * .95, R * .2, -R * .5);
        x.quadraticCurveTo(R * .6, -R * .45, R * .45, -R * .05); x.quadraticCurveTo(R * .85, 0, R * .75, R * .5); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-R * .4, R * .15); x.quadraticCurveTo(0, R * .3, R * .4, R * .1); x.stroke(); break;
      case 30: [[-.35, .25], [.35, .25], [0, -.3]].forEach(([u, v]) => { rr(x, u * R - R * .3, v * R - R * .3, R * .6, R * .6, R * .06); x.fillStyle = "#FFFFFF"; x.fill(); x.strokeStyle = "#A8B0C0"; x.lineWidth = R * .05; x.stroke();
          x.fillStyle = "#E4E8F0"; x.fillRect(u * R + R * .05, v * R - R * .25, R * .2, R * .5); }); break;
    }
  }
  /** un ingrédient en petite image (gardée) : taille d en pixels du terrain */
  function imgIng(J, i, d, coupe) { const cle = "i" + i + (coupe ? "c" : "") + d; return J.lut[cle] || (J.lut[cle] = toile(d, d, J.k, x => { x.translate(d / 2, d / 2); ingredient(x, i, d / 2 * .95, coupe); })); }
  /* la géométrie du terrain (360 × 640) : le passe (4 tickets), la zone des bulles, le plan de travail (planche, assiette, poêle), les 5 bacs */
  const TK = { x: j => 6 + j * 88, y: 16, w: 84, h: 148 }, BAC = { x: k => 6 + k * 72, y: 458, w: 64, h: 170 }, ASS = { x: 180, y: 340, r: 58 }, PL = { x: 14, y: 302, w: 92, h: 76 }, PO = { x: 304, y: 340, r: 38, R: 49 };
  const dansRect = (p, a, b, w, h) => p.x >= a && p.x <= a + w && p.y >= b && p.y <= b + h;
  /** le fond : un mur de faïence blanche, la grande fenêtre sur Paris la nuit (toits, une tour en dentelle de fer, la lune), les casseroles de cuivre,
   *  le plan de travail en inox, et le décor du pays du service (fanions à ses couleurs, et son objet : lanterne, plante, guirlande…) */
  function fond(J, p) {
    const V = PAYS_V[p], W = J.W, H = J.H;
    return toile(W, H, J.dpr, x => {
      x.fillStyle = "#14121C"; x.fillRect(0, 0, W, H);
      x.save(); x.translate(J.ox, J.oy); x.scale(J.s, J.s);
      // la fenêtre (derrière le passe) : Paris la nuit
      const n = x.createLinearGradient(0, -200, 0, 180); n.addColorStop(0, "#0B1030"); n.addColorStop(1, "#2A2A5A"); x.fillStyle = n; x.fillRect(-40, -260, 440, 440);
      rond(x, 300, -40, 22, "#FFF4D0"); rond(x, 292, -46, 20, "#2A2D5E");
      const r = alea(31); for (let k = 0; k < 40; k++) rond(x, r() * 360, -220 + r() * 150, r() < .2 ? 1.2 : .7, "rgba(255,255,255," + (.4 + r() * .5).toFixed(2) + ")");
      // la tour en dentelle de fer, au loin
      x.strokeStyle = "#5A5A8E"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(60, 180); x.lineTo(84, 20); x.lineTo(108, 180); x.moveTo(70, 110); x.lineTo(98, 110); x.moveTo(76, 60); x.lineTo(92, 60); x.moveTo(84, 20); x.lineTo(84, 0); x.stroke();
      x.beginPath(); x.arc(84, 182, 18, 3.14, 0); x.stroke(); rond(x, 84, -2, 1.6, "#FFD27A");
      // les toits de zinc et leurs fenêtres allumées
      x.fillStyle = "#1A1C3A"; x.beginPath(); x.moveTo(-10, 180); [[-10, 120], [30, 104], [70, 120], [70, 96], [130, 80], [190, 96], [190, 110], [240, 92], [300, 110], [300, 88], [370, 100], [370, 180]].forEach(q => x.lineTo(q[0], q[1])); x.closePath(); x.fill();
      for (let k = 0; k < 22; k++) { const fx = r() * 350, fy = 110 + r() * 60; x.fillStyle = r() < .5 ? "#FFC85A" : "#3A3C66"; x.fillRect(fx, fy, 5, 7); }
      guide(x, J.palier || 0);
      x.restore();
      // le passe : la barre d'inox où pendent les tickets
      x.save(); x.translate(J.ox, J.oy); x.scale(J.s, J.s);
      const pg = x.createLinearGradient(0, 4, 0, 14); pg.addColorStop(0, "#E8ECF2"); pg.addColorStop(1, "#8A93A2"); x.fillStyle = pg; x.fillRect(-20, 4, 400, 9);
      // le mur de faïence (sous le passe) : carreaux blancs en quinconce
      x.fillStyle = V.fond; x.fillRect(-40, 168, 440, 90);
      x.save(); x.beginPath(); x.rect(-40, 168, 440, 90); x.clip();   // (10/12/2026) les carreaux s'arrêtent au bord du mur (avant : jusqu'à x = 435, au-delà du fond)
      x.strokeStyle = "rgba(120,100,80,.22)"; x.lineWidth = 1; for (let row = 0; row < 6; row++) for (let i = -1; i < 14; i++) { const ax = i * 30 + (row % 2 ? 15 : 0), ay = 168 + row * 15; x.strokeRect(ax + .5, ay + .5, 30, 15); }
      x.restore();
      // les fanions du pays
      x.strokeStyle = "rgba(60,40,30,.5)"; x.lineWidth = 1; x.beginPath(); x.moveTo(-10, 172); x.quadraticCurveTo(180, 190, 370, 172); x.stroke();
      for (let k = 0; k < 13; k++) { const fx = -4 + k * 29, fy = 172 + Math.sin((k + .5) / 13 * 3.1416) * 9; x.fillStyle = V.c[k % 3]; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + 22, fy + 1); x.lineTo(fx + 11, fy + 17); x.closePath(); x.fill(); x.strokeStyle = "rgba(0,0,0,.18)"; x.stroke(); }
      // l'objet du pays (dans les coins du mur)
      objetPays(x, p);
      // le plan de travail en inox
      const ig = x.createLinearGradient(0, 250, 0, 446); ig.addColorStop(0, "#C9D0DA"); ig.addColorStop(.08, "#EEF2F6"); ig.addColorStop(.5, "#B8C0CC"); ig.addColorStop(1, "#8F98A6"); x.fillStyle = ig; x.fillRect(-40, 250, 440, 196);
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.beginPath(); x.moveTo(-40, 252); x.lineTo(400, 252); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 10; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(20 + k * 110, 446); x.lineTo(70 + k * 110, 256); x.stroke(); }
      // le bac à ingrédients (en dessous) : inox sombre
      const bg = x.createLinearGradient(0, 446, 0, 640); bg.addColorStop(0, "#5A6270"); bg.addColorStop(1, "#2E333C"); x.fillStyle = bg; x.fillRect(-40, 446, 440, 240);
      x.fillStyle = "#3A404A"; x.fillRect(-40, 446, 440, 5);
      x.restore();
    });
  }
  /** la plaque du guide gastronomique (l'objectif commun) : 3 étoiles à gagner ensemble, puis la toque d'or ; les étoiles pas encore gagnées en creux */
  function guide(x, pal) {
    const etoile = (cx, cy, R, plein) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .45 : R; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath();
      if (plein) { x.fillStyle = "#FFC93C"; x.fill(); x.strokeStyle = "#8A5A00"; x.lineWidth = 1.2; x.stroke(); } else { x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 1.4; x.stroke(); } };
    const w = pal >= 4 ? 132 : 104, a = 180 - w / 2, b = -62;
    rr(x, a, b, w, 38, 8); x.fillStyle = pal >= 4 ? "#7A5200" : "#8E1F2A"; x.fill(); x.strokeStyle = pal >= 4 ? "#FFD966" : "#E8C46A"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#FFF4D0"; x.font = "800 8.5px system-ui,sans-serif"; x.textAlign = "center"; x.fillText("GUIDE", 180, b + 10);
    for (let k = 0; k < 3; k++) etoile(180 - 24 + k * 24 - (pal >= 4 ? 14 : 0), b + 24, 9, pal > k);
    if (pal >= 4) { x.save(); x.translate(180 + 46, b + 30); x.fillStyle = "#FFC93C"; x.strokeStyle = "#8A5A00"; x.lineWidth = 1.2;
      [[-7, -15, 7], [7, -15, 7], [0, -20, 8.5]].forEach(([u, v, r]) => { x.beginPath(); x.arc(u, v, r, 0, 6.2832); x.fill(); x.stroke(); });
      x.beginPath(); x.moveTo(-10, -12); x.lineTo(10, -12); x.lineTo(9, 0); x.lineTo(-9, 0); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); [-4, 0, 4].forEach(u => { x.moveTo(u, -11); x.lineTo(u, -1); }); x.stroke(); x.restore(); }
  }
  /** l'objet de chaque pays, dans les coins du mur (jamais devant ce qui se touche) */
  function objetPays(x, p) {
    if (p === 0) { [[22, 196], [338, 196]].forEach(([u, v]) => { x.strokeStyle = "#6A4A2A"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(u, 170); x.lineTo(u, v - 16); x.stroke(); rond(x, u, v, 15, "#C87533", "#8A4A1A", 2); rond(x, u - 4, v - 4, 5, "rgba(255,220,180,.6)"); x.fillStyle = "#6A3A1A"; x.fillRect(u - 2, v + 13, 4, 14); }); }
    else if (p === 1) { [[24, 232], [336, 232]].forEach(([u, v]) => { x.fillStyle = "#B5603A"; x.beginPath(); x.moveTo(u - 13, v - 8); x.lineTo(u + 13, v - 8); x.lineTo(u + 9, v + 14); x.lineTo(u - 9, v + 14); x.closePath(); x.fill();
        for (let k = 0; k < 6; k++) ovale(x, u + Math.cos(k) * 10, v - 16 - Math.sin(k * 1.7) * 6, 7, 4, k, k % 2 ? "#2F9A45" : "#45B85A"); }); }
    else if (p === 2) { [[24, 210], [336, 210]].forEach(([u, v]) => { x.strokeStyle = "#3A2A20"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(u, 170); x.lineTo(u, v - 18); x.stroke(); ovale(x, u, v, 14, 18, 0, "#D7263A", "#8A1020", 1.5);
        x.strokeStyle = "rgba(60,10,10,.5)"; [-8, 0, 8].forEach(d => { x.beginPath(); x.moveTo(u - 13, v + d); x.lineTo(u + 13, v + d); x.stroke(); }); x.fillStyle = "#1A1A1A"; x.fillRect(u - 6, v - 20, 12, 3); x.fillRect(u - 6, v + 17, 12, 3); }); }
    else if (p === 3) { for (let k = 0; k < 7; k++) { const fx = -6 + k * 54, c = ["#E8418A", "#2FB5E8", "#F7C21A", "#8A4FE8", "#2FC56A", "#F25A2A", "#E8418A"][k]; x.fillStyle = c; x.fillRect(fx, 194, 44, 26); x.fillStyle = "rgba(255,255,255,.75)"; for (let q = 0; q < 3; q++) rond(x, fx + 10 + q * 12, 205, 3.5, "rgba(255,255,255,.8)"); } }
    else if (p === 4) { x.strokeStyle = "#3A8A2A"; x.lineWidth = 1; x.beginPath(); x.moveTo(-10, 200); x.quadraticCurveTo(180, 222, 370, 200); x.stroke(); for (let k = 0; k < 16; k++) { const fx = k * 24, fy = 200 + Math.sin((k + .5) / 16 * 3.14) * 20; rond(x, fx, fy, 6, k % 2 ? "#FF8C1A" : "#F7C21A", "#C25A0A", 1); rond(x, fx, fy, 2.2, "#C25A0A"); } }
    else if (p === 5) { [[26, 222], [334, 222]].forEach(([u, v]) => { rond(x, u, v, 18, "#FFFFFF", "#D7262E", 3); x.fillStyle = "#1E8A3E"; x.beginPath(); x.moveTo(u, v - 12); x.lineTo(u + 10, v + 4); x.lineTo(u + 4, v + 4); x.lineTo(u + 11, v + 10); x.lineTo(u - 11, v + 10); x.lineTo(u - 4, v + 4); x.lineTo(u - 10, v + 4); x.closePath(); x.fill(); x.fillStyle = "#6A3A1A"; x.fillRect(u - 1.5, v + 10, 3, 4); }); }
    else if (p === 6) { [[26, 222], [334, 222]].forEach(([u, v], k) => { rond(x, u, v, 17, "#F7F0DA", "#7A4FC2", 2.5); x.strokeStyle = "#2A1A3A"; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (k ? -8 : 6), v - (k ? 5 : 10)); x.moveTo(u, v); x.lineTo(u + (k ? 3 : 9), v + 6); x.stroke(); }); }
  }
  /** les 5 bacs du pays (inox, l'ingrédient en gros, sans texte) ; couper = un couteau sur le bac */
  function bacsImg(J, p, couper) {
    return toile(360, 184, J.k, x => {
      const B = M.PAYS[p].bacs;
      for (let k = 0; k < 5; k++) { const a = BAC.x(k), b = 4;
        rr(x, a, b, BAC.w, BAC.h, 10); const g = x.createLinearGradient(0, b, 0, b + BAC.h); g.addColorStop(0, "#E9EDF2"); g.addColorStop(1, "#9AA3B0"); x.fillStyle = g; x.fill(); x.strokeStyle = "#5A6270"; x.lineWidth = 1.5; x.stroke();
        rr(x, a + 5, b + 8, BAC.w - 10, BAC.h - 16, 7); const g2 = x.createLinearGradient(0, b + 8, 0, b + BAC.h - 8); g2.addColorStop(0, "#5E6672"); g2.addColorStop(1, "#3A404A"); x.fillStyle = g2; x.fill();
        const i = B[k], cx = a + BAC.w / 2;
        // un tas : deux derrière, un gros devant
        [[-12, 46, 30], [12, 58, 30], [-6, 88, 30], [10, 110, 28]].forEach(([dx, dy, d]) => { x.save(); x.translate(cx + dx, b + dy); ingredient(x, i, d / 2, false); x.restore(); });
        x.save(); x.translate(cx, b + 140); ingredient(x, i, 26, false); x.restore();
        if (couper && M.ING[i][1]) { rond(x, a + BAC.w - 13, b + 16, 12, "#FFFFFF", "#2A2F38", 1.6); x.save(); x.translate(a + BAC.w - 13, b + 16); x.rotate(-.7);
          x.fillStyle = "#9AA3B0"; x.beginPath(); x.moveTo(-8, -2); x.lineTo(4, -2); x.lineTo(4, 2); x.lineTo(-6, 2); x.closePath(); x.fill(); x.fillStyle = "#6A3A1A"; x.fillRect(4, -2.4, 6, 4.8); x.restore(); }
      }
    });
  }
  /** un ticket (gardé : on le redessine seulement quand il arrive) : papier, plat, ingrédients dans l'ordre, cuisson ; doré, VIP ou chapelier */
  function ticketImg(J, c) {
    const P = M.PAYS[J.S.pays], pl = P.plats[c.plat], S = J.S;
    return toile(TK.w, TK.h, J.k, x => {
      const W = TK.w, H = TK.h;
      rr(x, 1, 4, W - 2, H - 5, 5); const g = x.createLinearGradient(0, 0, 0, H);
      if (c.dore) { g.addColorStop(0, "#FFE58A"); g.addColorStop(1, "#E8B83A"); } else if (c.vip) { g.addColorStop(0, "#2A2630"); g.addColorStop(1, "#141218"); } else { g.addColorStop(0, "#FFFDF5"); g.addColorStop(1, "#F2EAD8"); }
      x.fillStyle = g; x.fill(); x.strokeStyle = c.dore ? "#A87A10" : c.vip ? "#F7CF55" : "#CDBFA0"; x.lineWidth = c.vip ? 2 : 1.2; x.stroke();
      // la pince du passe
      x.fillStyle = "#7A828E"; x.fillRect(W / 2 - 9, 0, 18, 8); x.fillStyle = "#C9D0DA"; x.fillRect(W / 2 - 9, 0, 18, 3);
      // l'en-tête : le nom du plat (doré : le plat d'un ami ; VIP ; chapelier)
      x.textAlign = "center"; x.textBaseline = "middle"; const enc = c.vip ? "#F7CF55" : c.dore ? "#5A3A00" : "#3A2A1A";
      const titre = c.dore ? "★ " + c.ami : c.vip ? "VIP · " + pl[0] : pl[0];
      let fs = 12.5; x.font = "800 " + fs + "px system-ui,sans-serif"; while (x.measureText(titre).width > W - 8 && fs > 9.5) { fs -= .5; x.font = "800 " + fs + "px system-ui,sans-serif"; }
      x.fillStyle = enc; x.fillText(titre, W / 2, 18);
      if (c.dore) { x.font = "700 10px system-ui,sans-serif"; x.fillStyle = "#6A4A08"; x.fillText(pl[0] + " · ×3", W / 2, 31); }
      else if (c.vip) { x.font = "700 10px system-ui,sans-serif"; x.fillStyle = "#E8D8A8"; x.fillText("pressé · ×2", W / 2, 31); }
      else if (c.chap) { chapeau(x, W / 2, 31, .5); }
      else { x.strokeStyle = "rgba(120,90,60,.35)"; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(8, 30); x.lineTo(W - 8, 30); x.stroke(); x.setLineDash([]); }
      // les ingrédients, dans l'ordre (chapelier : dans le désordre, numérotés)
      const n = c.r.length, rangs = n <= 3 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)], d = n <= 3 ? 26 : 24;
      let q = 0; rangs.forEach((m, ri) => { for (let u = 0; u < m; u++) { const pos = c.ordre[q], ing = c.r[pos], cx = W / 2 + (u - (m - 1) / 2) * 26, cy = (n <= 3 ? 58 : 50 + ri * 28);
        if (c.vip) rond(x, cx, cy, d / 2 + 1, "rgba(255,255,255,.92)");
        x.drawImage(imgIng(J, ing, d, M.aCouper(S, ing)), cx - d / 2, cy - d / 2, d, d);
        if (M.aCouper(S, ing)) { x.save(); x.translate(cx + 9, cy - 9); x.rotate(-.7); x.fillStyle = c.vip ? "#F7CF55" : "#4A505A"; x.fillRect(-5, -1.2, 7, 2.4); x.fillStyle = "#6A3A1A"; x.fillRect(2, -1.4, 4, 2.8); x.restore(); }
        if (c.chap) { rond(x, cx - 9, cy + 8, 8, "#7A4FC2", "#FFFFFF", 1.5); x.font = "900 11px system-ui,sans-serif"; x.fillStyle = "#FFFFFF"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(pos + 1), cx - 9, cy + 8.5); x.textBaseline = "alphabetic"; }
        q++; } });
      // la cuisson
      if (c.cuire) { x.font = "800 11px system-ui,sans-serif"; x.fillStyle = c.vip ? "#FFB070" : "#B5400A"; x.fillText("🔥 à cuire", W / 2, 116); }
    });
  }
  /** le petit chapeau haut-de-forme du chapelier */
  function chapeau(x, cx, cy, k) { x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = "#3A2A4A"; x.fillRect(-12, -22, 24, 22); x.fillRect(-20, -2, 40, 5); x.fillStyle = "#C93A6A"; x.fillRect(-12, -8, 24, 5); x.fillStyle = "#F7F0DA"; x.fillRect(4, -20, 6, 8); x.restore(); }

  /* ---------- les sons : synthétisés, discrets ; grésillement et clochette du passe seulement avec l'immersion ---------- */
  function sonCuisine() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .8, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    const souffle = (d, f, q, vol) => { if (!bruit) return null; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = bruit; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .08); if (d) g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t); if (d) s.stop(t + d + .05); return { s, g }; } catch (e) { return null; } };
    let gresille = null;
    return {
      pose() { note(520, 760, .06, "sine", .05); },
      coupe() { note(1400, 900, .04, "square", .02); note(1300, 800, .04, "square", .02, .07); },
      servi() { note(880, 880, .1, "triangle", .06); note(1318, 1318, .18, "triangle", .05, .09); },
      cloche() { note(2093, 2093, .9, "sine", .05); note(3136, 3136, .6, "sine", .02); },   // 🎭 la clochette du passe
      jete() { note(220, 110, .22, "sawtooth", .04); },
      parti() { note(392, 196, .4, "triangle", .07); },
      brule() { souffle(.6, 2600, .8, .05); },
      alarme() { note(660, 660, .14, "square", .03); note(880, 880, .18, "square", .03, .16); },
      gresille(on) { try { if (on && !gresille) gresille = souffle(0, 5200, .6, .022); else if (!on && gresille) { gresille.g.gain.setTargetAtTime(.0001, ac.currentTime, .08); const s = gresille.s; setTimeout(() => { try { s.stop(); } catch (e) { } }, 300); gresille = null; } } catch (e) { gresille = null; } },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  const toque = '<svg class="cf-chef" viewBox="0 0 40 40" aria-hidden="true"><path d="M11 17V10C6 9 6 2 11 2.5C12.5 -1 18 -1 20 2C22 -1 28 -1 29 2.5C34 2 34 9 29 10V17Z" fill="#FFFFFF" stroke="#BDBDB5"/><circle cx="20" cy="27" r="10" fill="#F2C9A0"/>' +
    '<path d="M12 31Q16 27 20 30Q24 27 28 31Q24 33 20 31.5Q16 33 12 31Z" fill="#5A3A22"/><path d="M14 22L18 23.5M26 22L22 23.5" stroke="#3A2A1A" stroke-width="1.8" stroke-linecap="round"/></svg>';
  function ouvrirCoupDeFeu() {
    if (JEU) return;
    styleCF();
    const o = document.createElement("div"); o.className = "cf-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le coup de feu");
    o.innerHTML = '<canvas class="cf-cv" aria-hidden="true"></canvas>' +
      '<div class="cf-hud"><span class="cf-p" aria-live="polite">🍽️ 0</span><span class="cf-svc">🇫🇷 1er service</span><span class="cf-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="cf-x" aria-label="Fermer">✕</button></div>' +
      '<div class="cf-l2" aria-hidden="true"><span class="cf-prog"><i></i></span></div>' +
      '<div class="cf-msg" aria-live="polite"></div><div class="cf-intro"></div><div class="cf-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("cf-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, k: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, secousse: 0,
      parts: new Array(70), qual: 1, qn: 0, qs: 0, son: window.CF_SON_OFF || lire("versus.son") === "0" ? null : sonCuisine(), amis: [], palier: PALIER(),
      lut: {}, couches: {}, tk: {}, file: [], gestes: [], envoye: false, cout: 0, imm: CF_IMMERSION, inc: false, anim: [], flots: [], appui: null, file2: [], vu: {}, derGeste: 0 };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1 };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(), memes = r.width === J.W && r.height === J.H; J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const haut = 92, s = Math.min(J.W / 360, (J.H - haut - 6) / 640); J.ox = (J.W - 360 * s) / 2; J.oy = J.H - 6 - 640 * s; if (window.Ordi && Ordi.colonne) Ordi.colonne(o, J.ox, 360 * s);   /* 💻 (10/12/2026) compteurs au-dessus de la colonne (ordinateur) */ if (Math.abs(s - J.s) > .001 || !memes) { J.lut = {}; J.tk = {}; J.couches = {}; } J.s = s; J.k = Math.min(2.25, Math.min(1.5, window.devicePixelRatio || 1) * s);
      const m = o.querySelector(".cf-msg"); if (m) { m.style.top = Math.round(J.oy + 168 * s) + "px"; m.style.maxWidth = Math.round(352 * s) + "px"; } };
    taille(); J.taille = taille; addEventListener("resize", taille);
    J.bas = e => { if (e.target.closest("button, .cf-intro, .cf-msg.fin, details")) return; if (J.etat !== "jeu") return; e.preventDefault();
      if (J.attendDoigt) { repartir(J); return; }
      const r = cv.getBoundingClientRect(), p = { x: (e.clientX - r.left - J.ox) / J.s, y: (e.clientY - r.top - J.oy) / J.s }, g = cible(J, p);
      if (g >= 0) { J.file.push(g); J.appui = { g, t: performance.now() }; } };
    o.addEventListener("pointerdown", J.bas);
    J.clavier = e => { if (e.key === "Escape") { fermerCoupDeFeu(); return; } if (J.etat !== "jeu") return; const k = "12345".indexOf(e.key), t = "azer".indexOf(e.key.toLowerCase());
      if (k >= 0) J.file.push(k); else if (t >= 0) J.file.push(M.G_TICKET + t); else if (e.key === " ") J.file.push(M.G_POELE); else if (e.key.toLowerCase() === "c") J.file.push(M.G_PLANCHE); };
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseCf(J); if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".cf-x").addEventListener("click", () => fermerCoupDeFeu());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  /** l'endroit touché (en pixels du terrain) → le geste ; −1 : rien à toucher là */
  function cible(J, p) {
    const S = J.S; if (!S) return -1;
    for (let j = 0; j < 4; j++) if (S.places[j] && dansRect(p, TK.x(j) - 2, 0, TK.w + 4, TK.y + TK.h + 4)) return M.G_TICKET + j;
    for (let k = 0; k < 5; k++) if (dansRect(p, BAC.x(k) - 3, BAC.y - 6, BAC.w + 6, BAC.h + 12)) return M.G_BAC + k;
    if (S.svc >= M.K_CUIRE && Math.hypot(p.x - PO.x, p.y - PO.y) <= PO.R + 8) return M.G_POELE;
    if (S.svc >= M.K_COUPE && dansRect(p, PL.x - 6, PL.y - 12, PL.w + 12, PL.h + 22)) return M.G_PLANCHE;
    if ((S.ass.length || S.planche >= 0) && Math.hypot(p.x - ASS.x, p.y - ASS.y) <= ASS.r + 4) return M.G_JETER;
    return -1;
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "coupdefeu" && MJ.courant) || window.__CF_C || null, K = (C && C.contenu) || {}, ap = !!window.__CF_SANS_ENVOI;
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".cf-intro"), pal = PALIER();
    el.innerHTML = '<div class="cf-carte"><b class="cf-titre">' + esc2((K.ico || "🍳") + " " + (K.titre || "Le coup de feu")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="cf-geste">👆 Touche les bacs dans l\'ordre du ticket, puis touche le ticket : le plat part au client.</p>' +
      '<p class="cf-base ordi-clavier">⌨️ Au clavier : <kbd>1</kbd> à <kbd>5</kbd> les bacs (de gauche à droite), <kbd>A</kbd> <kbd>Z</kbd> <kbd>E</kbd> <kbd>R</kbd> les tickets, <kbd>Espace</kbd> la poêle, <kbd>C</kbd> la planche</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="cf-base">❤️ 3 vies : un client qui attend trop s\'en va. Plus tu sers vite, plus tu gagnes de points.</p>' +
      '<p class="cf-base">🌍 Un pays par service, et une nouveauté à chaque fois : 🔥 la poêle, ⭐ les tickets dorés, 🔪 la planche, ⏱️ le client pressé…</p>' +
      '<p class="cf-base">🎲 Chaque partie est différente : les commandes sont tirées au hasard.</p>' +
      (pal ? '<p class="cf-pal">⭐ ' + (pal >= 4 ? "⭐⭐⭐ et la toque d'or au guide : bravo à tous ! La cuisine reste ouverte pour l'honneur." : "Le restaurant a déjà " + pluriel(pal, "étoile") + " au guide.") + "</p>" : "") +
      (K.regle && K.regle.length ? "<details class=\"cf-plus\"><summary>La règle complète</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      (ap ? '<div class="cf-essais"><small>🧪 Aperçu, à essayer :</small><label><input type="checkbox" data-cf-imm' + (J.imm ? " checked" : "") + '> 🎭 le chef grincheux</label><label><input type="checkbox" data-cf-inc' + (J.inc ? " checked" : "") + '> 🫖 le thé fou</label></div>' : "") +
      '<small>' + (rec ? "🏆 Ton record du mois : " + mille(rec) + " point" + (rec > 1 ? "s" : "") : "Première partie du mois") + (ap ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="cf-go">🔔 Ouvrir la cuisine</button></div>';
    el.classList.add("on"); J.etat = "intro";
    const ci = el.querySelector("[data-cf-imm]"), cn = el.querySelector("[data-cf-inc]");
    if (ci) ci.addEventListener("change", () => { J.imm = ci.checked; }); if (cn) cn.addEventListener("change", () => { J.inc = cn.checked; });
    if (window.incAccueil) incAccueil(el.querySelector(".cf-carte") || el, 202707);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".cf-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  /** l'incursion de la semaine 4 : seulement si le drapeau est allumé et à partir du 22 (ou essayée dans l'aperçu admin) */
  function variante(J) { if (window.__CF_SANS_ENVOI) return J.inc ? 1 : 0; try { return CF_INCURSION && new Date().getDate() >= CF_INCURSION_JOUR ? 1 : 0; } catch (e) { return 0; } }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); J.var = variante(J);
    // la graine : celle du serveur (le jeton de départ) ; dans l'aperçu, une graine d'ici (la partie ne part nulle part)
    J.S = M.nouvelle({ variante: J.var, graine: window.__CF_SANS_ENVOI ? "apercu" + Date.now() + Math.random() : null });
    J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause");
    J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.envoye = false; J.file = []; J.gestes = []; J.test = false; J.vu = {}; J.flash = 0; J.secousse = 0; J.tk = {}; J.anim = []; J.flots = [];
    J.prenoms = autresPrenoms(); J.derGeste = 0; J.msgFile = []; J.slotId = []; J.tkc = {}; J.banniere = null;
    for (const p of J.parts) p.v = 0;
    maj(true);
    message("👆 Touche les bacs dans l'ordre du ticket<small>puis touche le ticket : le plat part au client</small>", 4.5);
    if (!window.__CF_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure, et il sert de graine aux commandes de cette partie
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "coupdefeu", op: "debut", variante: J.var }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (JEU !== J || J.S !== S) return; if (d.ok) { if (S.g === null) { S.g = M.semer(d.jeton); S.jeton = d.jeton; } else S.tard = true; }
        if ((!d.ok || S.tard) && J.etat === "jeu") message("⚠️ " + (d.message ? esc2(d.message) + " Cette partie se joue, mais elle ne comptera pas." : S.tard ? "Le départ est arrivé trop tard : cette partie se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette partie se joue, mais elle ne comptera pas."), 4); }); }
  }
  function codeGestes(J) { return M.coderGestes(J.gestes.concat([[J.S.t, M.G_FIN]])); }
  function fermerCoupDeFeu() {
    const J = JEU; if (!J) { window.__CF_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.t > 60 && !J.S.fin && !J.envoye && !J.test) {   // partie arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = S.pts, ancien = +lire(CLE_RECORD) || 0; if (n > ancien && !window.__CF_SANS_ENVOI) ecrire(CLE_RECORD, String(n));
      try { if (typeof toast === "function" && !window.__CF_SANS_ENVOI) toast("🏁 Partie arrêtée : tes " + mille(n) + " point" + (n > 1 ? "s" : "") + " comptent"); } catch (e) { /* hors appli */ }
      envoyer(S, codeGestes(J)); }
    window.__CF_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) { J.son.gresille(false); J.son.fin(); } J.o.remove(); document.body.classList.remove("cf-ouvert"); JEU = null;
  }
  /** une bulle (au-dessus du plan de travail, jamais sur les tickets ni sur les bacs) ; prio : passe devant la file d'attente */
  function message(html, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".cf-msg"); m.className = "cf-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; J.msgFin = !!fin; }
  /** une petite astuce (geste refusé, « encore une touche ») : jamais par-dessus une bulle importante (un service et sa nouveauté) */
  function astuce(html, duree) { const J = JEU; if (J && J.msgImp && J.msgT > 0 && J.msgT < 90) return; message(html, duree); }
  /** les bulles qui présentent une nouveauté passent l'une après l'autre */
  function annoncer(J, html, d) { if (J.msgT > 0 && J.msgT < 90 && J.msgImp) J.msgFile.push([html, d]); else { message(html, d); J.msgImp = true; } }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) { J.msgImp = false; const f = J.msgFile && J.msgFile.shift(); if (f) { message(f[0], f[1]); J.msgImp = true; } else J.o.querySelector(".cf-msg").classList.remove("on"); }
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0)) pauseCf(J);
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      while (J.acc >= PAS && n < PAS_IMG) {
        let g = -1;
        if (J.auto) g = J.auto(S); else if (J.file.length) g = J.file.shift();
        if (g >= 0) { J.gestes.push([S.t + 1, g]); J.derGeste = S.t + 1; }
        M.pas(S, g); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && !J.sansGarde && tropLent(J, brut, n * PAS)) pauseCf(J, LENT_MSG);
      maj();
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5; if (J.secousse > 0) J.secousse -= dt * 3;
    dessiner(J, now / 1000, dt);
    if (J.etat === "jeu" && !J.pause) prechauffer(J);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function pauseCf(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.file = []; J.o.classList.add("en-pause"); if (J.son) J.son.gresille(false);
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="cf-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".cf-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Touche l'écran pour reprendre", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  /** des éclats (en pixels du terrain) */
  function eclats(J, x, y, c, n, v) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts.find(q => q.v <= 0) || J.parts[i % J.parts.length], a = Math.random() * 6.283, sp = (v || 120) * (.3 + Math.random());
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 40; p.v = .5 + Math.random() * .4; p.c = c; p.r = 1.2 + Math.random() * 2; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.vx *= .97; p.v -= dt * 1.4; } }
  /** un texte qui monte (points, « Brûlé ! ») */
  function flot(J, txt, x, y, c, gros) { J.flots.push({ txt, x, y, c, v: 0, gros: !!gros }); if (J.flots.length > 8) J.flots.shift(); }
  function lireEv(J, S) {
    const E = S.ev, MSG = { faux: "🗑️ Pas dans cette commande : l'assiette part à la poubelle", plein: "🗑️ Assiette trop pleine : à la poubelle", parti: "🗑️ Son client est parti : l'assiette aussi", toi: "🗑️ Assiette vidée" };
    for (let i = 0; i < E.length; i++) {
      const k = E[i], a = k.split(":"), ty = a[0], j = +a[1];
      if (ty === "pose") { if (J.son) J.son.pose(); }
      else if (ty === "planche") { if (J.son) J.son.pose(); if (!J.vu.planche) { J.vu.planche = 1; astuce("🔪 Encore une touche pour couper", 1.6); } }
      else if (ty === "coupe") { if (J.son) J.son.coupe(); eclats(J, PL.x + PL.w / 2, PL.y + 30, "#F2EAD8", 6, 70); }
      else if (ty === "jete") { if (J.son) J.son.jete(); vibrer(40); if (!J.reduit) J.secousse = .5; message(MSG[a[1]] || MSG.faux, 1.8); J.anim.push({ ty: "jete", t: 0 }); }
      else if (ty === "servi") { const p = +a[2], vit = +a[3], x = TK.x(j) + TK.w / 2, id = J.slotId[j], tc = J.tkc[id] || {}; if (J.son) { J.son.servi(); if (J.imm) J.son.cloche(); } vibrer(15);
        eclats(J, x, TK.y + 70, tc.dore ? "#F7CF55" : "#7CE08A", 12, 150); flot(J, "+" + p, x, TK.y + 76, tc.dore ? "#FFD84A" : "#7CFFB0", true);
        if (J.imm) { const L = CHEF.find(c => vit >= c[0])[1]; astuce('<span class="cf-cmd">' + toque + "<em>« " + esc2(L[Math.floor(Math.random() * L.length)]) + " »</em></span>", 1.5); }
        J.anim.push({ ty: "part", j, t: 0, img: J.tk[id] }); }
      else if (ty === "acuire") { astuce("🔥 Ce plat se cuit : touche la poêle", 1.6); }
      else if (ty === "manque") { astuce("Il manque des ingrédients sur l'assiette", 1.3); }
      else if (ty === "pasce") { astuce("Ce n'est pas cette commande-là", 1.3); }
      else if (ty === "enpoele") { astuce("🔥 Ce plat est déjà dans la poêle", 1.3); }
      else if (ty === "pascuit") { astuce("Pas encore cuit : attends l'anneau vert", 1.3); }
      else if (ty === "poelevide") { astuce("Remplis d'abord l'assiette", 1.3); }
      else if (ty === "rienacuire") { astuce("🔥 Aucune commande à cuire ne correspond", 1.3); }
      else if (ty === "poele") { if (J.son) J.son.pose(); if (!J.vu.poele) { J.vu.poele = 1; astuce("🔥 Ça cuit ! Touche la poêle quand l'anneau est vert", 2); } }
      else if (ty === "brule") { if (J.son) J.son.brule(); message("💨 Brûlé ! Refais ce plat", 1.8); flot(J, "💨 Brûlé", PO.x, PO.y - 30, "#FFB070"); for (let q = 0; q < 6; q++) eclats(J, PO.x, PO.y - 10, "#5A5A62", 2, 60); }
      else if (ty === "mange") { message("🍰 Mange-moi ! Les assiettes rétrécissent : sers vite !", 2.4); if (J.son) J.son.alarme(); }
      else if (ty === "parti") { if (J.son) J.son.parti(); vibrer([60, 40, 90]); if (!J.reduit) { J.flash = 1; J.secousse = 1; }
        message("😤 Un client est parti · −1 ❤️" + (S.vies === 1 ? " · dernière vie !" : ""), 1.8); J.anim.push({ ty: "chute", j, t: 0, img: J.tk[J.slotId[j]] }); maj(true); }
      else if (ty === "arrive") { J.anim.push({ ty: "arrive", j, t: 0 }); }
      else if (ty === "service") { const n = +a[1], p = +a[2], V = PAYS_V[p]; if (J.son) J.son.alarme(); J.banniere = { p, n, t: 0 }; J.tk = {}; J.tkc = {};
        const L = NOUV[n] || (n >= 5 ? [["🔥 " + ORD(n + 1) + " service : encore plus vite !", "Le coup de feu continue"]] : []);
        message(V.drap + " " + ORD(n + 1) + " service : la cuisine " + V.du + (n === 1 && J.var ? "<small>🎩 Le chapelier commande dans le désordre : suis les numéros</small>" : ""), 2.2); J.msgImp = true;
        L.forEach(m => J.msgFile.push([m[0] + "<small>" + m[1] + "</small>", 3.2])); maj(true); }
      else if (ty === "finservice") { astuce("🔔 Service terminé !", 1.4); }
      else if (ty === "propre") { flot(J, "✨ Sans faute +" + a[1], 180, 290, "#FFD84A", true); message("✨ Service sans faute : +" + a[1], 1.6); }
      else if (ty === "fin") { if (J.son) J.son.gresille(false); }
    }
    E.length = 0;
    // les tickets arrivés : leur image (et le prénom du ticket doré, au hasard parmi les autres pilotes)
    for (let q = 0; q < 4; q++) { const c = S.places[q]; if (c) { J.slotId[q] = c.id; if (!J.tk[c.id]) { c.ami = J.prenoms[c.nom % J.prenoms.length]; J.tk[c.id] = ticketImg(J, c); J.tkc[c.id] = c; } } }
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const k = S.pts + "|" + S.vies + "|" + S.svc + "|" + S.pays + "|" + Math.floor(S.t / 30); if (k === HUD_K && !force) return; HUD_K = k;
    const q = s => J.o.querySelector(s), V = PAYS_V[S.pays];
    q(".cf-p").textContent = "🍽️ " + mille(S.pts); q(".cf-v").textContent = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
    q(".cf-svc").textContent = V.drap + " " + ORD(S.svc + 1) + " service";
    const prog = S.pause > 0 ? 1 : clamp((S.t - S.debut) / Math.max(1, S.finGen - S.debut), 0, 1); q(".cf-prog i").style.transform = "scaleX(" + prog.toFixed(3) + ")";
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.file = []; if (J.son) J.son.gresille(false);
    const n = S.pts, ancien = +lire(CLE_RECORD) || 0, apercu = !!window.__CF_SANS_ENVOI, record = n > ancien; if (record && !J.test && !apercu) ecrire(CLE_RECORD, String(n));
    const V = PAYS_V[S.pays];
    message('<span class="cf-k">' + (S.fin ? "😤 Trois clients partis" : "🏁 Partie arrêtée") + '</span><b class="cf-n">🍽️ ' + mille(n) + "</b><span>point" + (n > 1 ? "s" : "") + " · ⏱ " + duree(S.t * PAS) + " · " + ORD(S.svc + 1) + " service " + V.drap + "</span>" +
      "<span>🍽️ " + pluriel(S.servis, "plat") + " servi" + (S.servis > 1 ? "s" : "") + (S.dores ? " · ⭐ " + S.dores + " doré" + (S.dores > 1 ? "s" : "") : "") + (S.cuits ? " · 🔥 " + S.cuits + " cuit" + (S.cuits > 1 ? "s" : "") : "") + (S.vips ? " · ⏱️ " + pluriel(S.vips, "client") + " pressé" + (S.vips > 1 ? "s" : "") : "") + "</span>" +
      "<span>" + (record ? (ancien ? "🏆 Nouveau record ! (avant : " + mille(ancien) + ")" : "🏁 Ta première partie") : "Record du mois : " + mille(ancien) + " point" + (ancien > 1 ? "s" : "")) + "</span>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("coupdefeu", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="cf-env">' + (apercu ? "Aperçu : cette partie n'est envoyée nulle part." : "⏳ Envoi de ta partie…") + "</small>" +
      '<span class="cf-bts"><button type="button" class="cf-rejouer">↻ Rejouer</button><button type="button" class="cf-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · coupdefeu", "🍳 Le coup de feu (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.msgFile = [];
    J.o.querySelector(".cf-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".cf-fermer").addEventListener("click", () => fermerCoupDeFeu());
    if (!J.test) envoyer(S, codeGestes(J));
  }
  async function envoyer(S, gestes) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__CF_SANS_ENVOI || S.t < 60) return;   // aperçu admin : la partie ne part jamais au serveur
    const el = () => JEU && JEU.S === S ? document.querySelector(".cf-msg.fin .cf-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") { message("Partie précédente : " + esc2(txt), 3.5); JEU.msgImp = true; } else { try { if (typeof toast === "function") toast("Partie précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette partie n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    if (S.tard || S.jeton !== d.jeton) { dire("⚠️ Le départ est arrivé trop tard : cette partie ne compte pas. Rejoue."); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "coupdefeu", op: "partie", points: S.pts, mois: S.mois || MOIS_K, jeton: d.jeton, gestes, variante: S.var, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 25000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      dire("✅ " + (r.message || "Partie enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · guide : " + mille(r.total) + " / " + mille(r.paliers[r.paliers.length - 1]) : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette partie n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette partie : rejoue."));
  }

  /** prépare d'avance, une petite image par image, le décor, les bacs et les ingrédients du service en cours et du suivant
      (sinon tout se dessine d'un coup au changement de service : une image lente sur un téléphone moyen) */
  function prechauffer(J) {
    const S = J.S; if (!S || S.fin) return;
    for (const v of [S.svc, S.svc + 1]) { const p = S.ordre[v], coupe = v >= M.K_COUPE;
      if (p === undefined) {   // le pays suivant sera tiré au changement de service : on prépare le décor et les bacs de tous les autres
        for (let q = 0; q < 6; q++) { if (!J.couches["fond" + q]) { J.couches["fond" + q] = fond(J, q); return; } if (!J.couches["bacs" + q + "c"]) { J.couches["bacs" + q + "c"] = bacsImg(J, q, true); return; } }
        continue; }
      if (!J.couches["fond" + p]) { J.couches["fond" + p] = fond(J, p); return; }
      if (!J.couches["bacs" + p + (coupe ? "c" : "")]) { J.couches["bacs" + p + (coupe ? "c" : "")] = bacsImg(J, p, coupe); return; }
      for (const i of M.PAYS[p].bacs) for (const d of [26, 24, 40, 32, 46]) { const c = coupe && M.ING[i][1] === 1 && d !== 46, k = "i" + i + (c ? "c" : "") + d; if (!J.lut[k]) { imgIng(J, i, d, c); return; } }
    }
  }
  /* ---------- le dessin d'une image ---------- */
  function couche(J, cle, f) { let c = J.couches[cle]; if (!c) c = J.couches[cle] = f(); return c; }
  /** l'assiette (gardée tant qu'elle ne change pas) */
  function assietteImg(J, S) {
    const cle = "a" + S.ass.join(",") + "|" + S.svc; if (J.assC && J.assC.cle === cle) return J.assC.img;
    const img = toile(140, 140, J.k, x => { x.translate(70, 70); rond(x, 0, 4, 62, "rgba(0,0,0,.18)"); rond(x, 0, 0, 62, "#FFFFFF", "#C9CED8", 2); rond(x, 0, 0, 46, "#F7F8FB", "#E2E6EE", 1.5);
      const n = S.ass.length; S.ass.forEach((i, k) => { const a = -1.571 + k * 6.2832 / Math.max(1, n), d = n === 1 ? 0 : n <= 3 ? 20 : 28, cx = Math.cos(a) * d, cy = Math.sin(a) * d, t = n <= 2 ? 40 : 32;
        x.drawImage(imgIng(J, i, t, M.aCouper(S, i)), cx - t / 2, cy - t / 2, t, t); }); });
    J.assC = { cle, img }; return img;
  }
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S, dpr = J.dpr, s = J.s;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const p = S ? S.pays : 0, sh = J.secousse > 0 && !J.reduit ? J.secousse * 4 : 0;
    g.drawImage(couche(J, "fond" + p, () => fond(J, p)), 0, 0, J.W, J.H);
    { const I = window.incursionDe && incursionDe(202707); if (I) I.dessiner(g, J, ts); }   // 🌀 la 4e semaine : le sourire du chat dans le ciel de Paris, derrière la fenêtre (décor seulement)
    // le terrain (360 × 640) : tout se dessine en pixels du terrain
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (J.ox + (sh ? (Math.random() - .5) * sh : 0)), dpr * (J.oy + (sh ? (Math.random() - .5) * sh : 0)));
    const couper = !!S && S.svc >= M.K_COUPE, cuire = !!S && S.svc >= M.K_CUIRE, T = S ? S.t : 0;
    // les bacs
    g.drawImage(couche(J, "bacs" + p + (couper ? "c" : ""), () => bacsImg(J, p, couper)), 0, BAC.y - 4, 360, 184);
    if (!S) return;
    const k0 = J.appui && performance.now() - J.appui.t < 140 ? J.appui.g : -1;
    if (k0 >= 0 && k0 < 5) { g.fillStyle = "rgba(255,255,255,.28)"; rr(g, BAC.x(k0), BAC.y, BAC.w, BAC.h, 10); g.fill(); }
    // l'aide (la 1re commande, puis le petit chef quand on hésite) : la lueur sur le bac à toucher
    const A = aide(J, S), lueur = .55 + .45 * (J.reduit ? 1 : .5 + .5 * Math.sin(ts * 7));
    if (A && A.k >= 0) { g.strokeStyle = "rgba(255,216,74," + lueur.toFixed(2) + ")"; g.lineWidth = 4; rr(g, BAC.x(A.k) - 2, BAC.y - 2, BAC.w + 4, BAC.h + 4, 12); g.stroke(); }
    // la planche (à partir du 3e service)
    if (couper) planche(g, J, S, ts);
    // la poêle (à partir du 2e service)
    if (cuire) poele(g, J, S, ts);
    // l'assiette
    const jt = J.anim.find(a => a.ty === "jete"), dx = jt && !J.reduit ? Math.sin(jt.t * 40) * 6 * (1 - jt.t / .4) : 0;
    g.drawImage(assietteImg(J, S), ASS.x - 70 + dx, ASS.y - 70, 140, 140);
    if (S.ass.length) { g.font = "700 11px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(40,46,58,.7)"; g.fillText(document.documentElement.classList.contains("ordi") ? "🗑️ cliquer pour vider" : "🗑️ toucher pour vider", ASS.x, ASS.y + 78); }   // 💻 (10/12/2026) mot de la souris sur ordinateur
    // les tickets
    const vu = {}; for (let j = 0; j < 4; j++) { const c = S.places[j]; if (!c) continue; vu[c.id] = 1; ticket(g, J, S, c, j, ts); }
    // la lueur sur le ticket ou la poêle à toucher, puis 🐭 le petit chef qui montre la suite
    if (A && A.j >= 0) { g.strokeStyle = "rgba(255,216,74," + lueur.toFixed(2) + ")"; g.lineWidth = 4; rr(g, TK.x(A.j) - 3, TK.y - 3, TK.w + 6, TK.h + 6, 12); g.stroke(); }
    if (A && A.po) { g.strokeStyle = "rgba(255,216,74," + lueur.toFixed(2) + ")"; g.lineWidth = 4; g.beginPath(); g.arc(PO.x, PO.y, PO.r + 6, 0, 6.2832); g.stroke(); }
    if (A && A.rat) { J.ratT = Math.min(1, (J.ratT || 0) + dt / .3); const sx = A.k >= 0 ? clamp(BAC.x(A.k) + BAC.w / 2 + (A.k < 2 ? 22 : -22), 26, 334) : A.j >= 0 ? TK.x(A.j) + TK.w / 2 : PO.x - 8;
      const sy = A.k >= 0 ? BAC.y + 8 : A.j >= 0 ? TK.y + TK.h + 76 : PO.y - PO.R - 4;
      petitChef(g, sx, sy, J.reduit ? 0 : ts, J.ratT, A.k >= 0 ? (A.k < 2 ? -1 : 1) : 0, A.j >= 0); }
    else J.ratT = 0;
    // les animations : ticket qui part (servi) ou qui tombe (client parti)
    for (let q = J.anim.length - 1; q >= 0; q--) { const a = J.anim[q]; a.t += dt;
      if (a.ty === "part" && a.img) { const u = a.t / .45; g.globalAlpha = Math.max(0, 1 - u); g.drawImage(a.img, TK.x(a.j), TK.y - u * 60, TK.w, TK.h); g.globalAlpha = 1; }
      if (a.ty === "chute" && a.img) { const u = a.t / .6; g.globalAlpha = Math.max(0, 1 - u); g.save(); g.translate(TK.x(a.j) + TK.w / 2, TK.y + TK.h / 2 + u * u * 220); g.rotate(u * .6); g.drawImage(a.img, -TK.w / 2, -TK.h / 2, TK.w, TK.h); g.restore(); g.globalAlpha = 1; }
      if (a.t > (a.ty === "chute" ? .6 : a.ty === "jete" ? .4 : .45)) J.anim.splice(q, 1); }
    // les éclats et les textes qui montent
    for (const q of J.parts) { if (q.v <= 0) continue; g.globalAlpha = Math.min(1, q.v * 2); g.fillStyle = q.c; g.fillRect(q.x - q.r, q.y - q.r, 2 * q.r, 2 * q.r); }
    g.globalAlpha = 1; g.textAlign = "center";
    for (let q = J.flots.length - 1; q >= 0; q--) { const f = J.flots[q]; f.v += dt; const u = f.v / 1.1; if (u >= 1) { J.flots.splice(q, 1); continue; }
      g.globalAlpha = 1 - u * u; g.font = "900 " + (f.gros ? 22 : 16) + "px system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(20,16,28,.8)"; g.strokeText(f.txt, f.x, f.y - u * 40); g.fillStyle = f.c; g.fillText(f.txt, f.x, f.y - u * 40); }
    g.globalAlpha = 1;
    // la bannière du nouveau service (le pays, son drapeau en grand)
    if (J.banniere) { const b = J.banniere; b.t += dt; if (b.t > 1.8) J.banniere = null; else if (!J.reduit || b.t < 1.6) banniere(g, b, J.reduit); }
    // 🍰 « mange-moi » (incursion) : un voile rose sur le passe tant que la patience fond deux fois plus vite
    if (S.mange > 0) { g.fillStyle = "rgba(255,120,190," + (.12 + .06 * Math.sin(ts * 10)).toFixed(3) + ")"; g.fillRect(0, 0, 360, 168); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,60," + (Math.max(0, J.flash) * .22).toFixed(3) + ")"; g.fillRect(0, 0, J.W, J.H); }
  }
  /** ce que l'aide montre : { k: le bac, j: le ticket, po: la poêle, rat: le petit chef est là } ; null : rien.
   *  1re commande (tant qu'aucun plat n'est servi) : la lueur seule. Ensuite, après 2 s d'hésitation (depuis le dernier geste ou l'arrivée de la commande) :
   *  🐭 le petit chef caché sous la toque sort et montre la suite. Aucune pénalité (hésiter coûte déjà le bonus de vitesse et la patience du client). */
  function aide(J, S) {
    if (S.pause > 0 || S.fin) return null;
    const tuto = S.svc === 0 && S.servis === 0, depuis = t0 => S.t - Math.max(J.derGeste || 0, t0) > 120;
    const sortir = o => { o.k = o.k === undefined ? -1 : o.k; o.j = o.j === undefined ? -1 : o.j; o.rat = !!o.rat; if (o.rat && !J.vu.rat) { J.vu.rat = 1; astuce("🐭 Psst… le petit chef caché sous ta toque te montre la suite", 2.4); } return o; };
    if (S.poele && S.t - S.poele.t0 >= M.CUIT) return sortir({ po: 1 });   // c'est cuit : la lueur tout de suite (le vert ne dure qu'un instant : pas le temps d'hésiter)
    if (S.planche >= 0) { const k = M.bacs(S).indexOf(S.planche); return depuis(0) ? sortir({ k, rat: 1 }) : null; }   // couper : encore une touche sur le bac
    let c = null, jc = -1; for (let j = 0; j < 4; j++) { const x = S.places[j]; if (x && !x.poele && M.prefixe(S.ass, x.r) && (!c || x.reste < c.reste)) { c = x; jc = j; } }
    if (!c) return null;
    const hes = depuis(c.n + 15); if (!tuto && !hes) return null;
    if (S.ass.length < c.r.length) return sortir({ k: M.bacs(S).indexOf(c.r[S.ass.length]), rat: hes });
    if (c.cuire) return S.poele ? null : sortir({ po: 1, rat: hes });
    return sortir({ j: jc, rat: hes });
  }
  /** 🐭 le petit chef : un petit rat gris-bleu aux gros yeux, toque blanche, qui surgit de son coin et tend la patte vers ce qu'il faut toucher.
   *  (x, y) = ses pieds ; u = 0 → 1 son apparition ; cote : −1 il montre à gauche, 1 à droite, 0 vers le bas ; haut : il montre le ticket au-dessus de lui */
  function petitChef(g, x, y, ts, u, cote, haut) {
    const e = u * u * (3 - 2 * u), bob = ts ? Math.sin(ts * 5) * 1.5 : 0, q = cote || 1;
    g.save(); g.globalAlpha = e; g.translate(x, y + (1 - e) * 18 + bob); g.scale(1.15, 1.15);
    // la queue (rose-gris), en boucle, du côté opposé à la patte
    g.strokeStyle = "#C98E9C"; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(-q * 8, -6); g.quadraticCurveTo(-q * 26, -2, -q * 20, -20); g.stroke();
    // le corps, le ventre, les pieds
    ovale(g, 0, -15, 12, 15, 0, "#7F92B4", "#4E5F80", 1.6); ovale(g, 0, -12, 7, 10, 0, "#D3DCEA");
    ovale(g, -6, -1, 5, 2.6, 0, "#E8A7B4"); ovale(g, 6, -1, 5, 2.6, 0, "#E8A7B4");
    // le bras tendu vers la cible
    const bx = haut ? 8 : cote ? cote * 21 : 8, by = haut ? -50 : cote ? -16 : 4;
    g.lineCap = "round"; g.strokeStyle = "#4E5F80"; g.lineWidth = 5; g.beginPath(); g.moveTo(q * 6, -20); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = "#7F92B4"; g.lineWidth = 3.2; g.beginPath(); g.moveTo(q * 6, -20); g.lineTo(bx, by); g.stroke();
    rond(g, bx, by, 3.2, "#E8A7B4", "#4E5F80", 1);
    // la tête : grandes oreilles roses, gros yeux, museau, nez rose, moustaches
    rond(g, -10, -42, 7, "#7F92B4", "#4E5F80", 1.4); rond(g, 10, -42, 7, "#7F92B4", "#4E5F80", 1.4); rond(g, -10, -42, 3.8, "#F2A9B8"); rond(g, 10, -42, 3.8, "#F2A9B8");
    rond(g, 0, -33, 11, "#8FA2C2", "#4E5F80", 1.6); ovale(g, 0, -27, 6, 4.5, 0, "#C8D3E6");
    rond(g, -4.6, -35, 4.4, "#FFFFFF", "#2A2F3A", 1); rond(g, 4.6, -35, 4.4, "#FFFFFF", "#2A2F3A", 1);
    rond(g, -4.6 + cote * 1.2, -34.6, 2.6, "#1A1D26"); rond(g, 4.6 + cote * 1.2, -34.6, 2.6, "#1A1D26"); rond(g, -3.6 + cote * 1.2, -35.8, .9, "#FFFFFF"); rond(g, 5.6 + cote * 1.2, -35.8, .9, "#FFFFFF");
    rond(g, 0, -29, 2, "#E26A86");
    g.strokeStyle = "rgba(40,46,58,.55)"; g.lineWidth = .8; g.beginPath(); [-1, 1].forEach(sg => { g.moveTo(sg * 4, -28); g.lineTo(sg * 15, -30); g.moveTo(sg * 4, -27); g.lineTo(sg * 15, -25.5); }); g.stroke();
    // la toque blanche
    g.fillStyle = "#FFFFFF"; g.strokeStyle = "#B9C2D0"; g.lineWidth = 1;
    rr(g, -8, -50, 16, 6, 1.5); g.fill(); g.stroke();
    [[-5, -55, 5], [5, -55, 5], [0, -58.5, 6]].forEach(([a, b, k]) => { g.beginPath(); g.arc(a, b, k, 0, 6.2832); g.fill(); g.stroke(); });
    g.restore();
  }
  function ticket(g, J, S, c, j, ts) {
    const x = TK.x(j), arr = J.anim.find(a => a.ty === "arrive" && a.j === j), dy = arr && !J.reduit ? -40 * Math.pow(1 - Math.min(1, arr.t / .3), 2) : 0;
    const u = c.reste / c.pat, presse = u < .25 && !J.reduit ? Math.sin(ts * 30) * 1.5 : 0, y = TK.y + dy;
    const img = J.tk[c.id]; if (img) g.drawImage(img, x + presse, y, TK.w, TK.h);
    // les ingrédients déjà sur l'assiette : cochés (le ticket que vise l'assiette s'éclaire)
    const vise = S.ass.length && !c.poele && M.prefixe(S.ass, c.r);
    if (vise) { g.strokeStyle = "#2FD06A"; g.lineWidth = 3.5; rr(g, x + 1, y + 4, TK.w - 2, TK.h - 5, 6); g.stroke();
      const n = c.r.length, rangs = n <= 3 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)]; let q = 0;
      rangs.forEach((m, ri) => { for (let v = 0; v < m; v++) { const pos = c.ordre[q]; if (pos < S.ass.length) { const cx = x + TK.w / 2 + (v - (m - 1) / 2) * 26, cy = y + (n <= 3 ? 58 : 50 + ri * 28); rond(g, cx, cy, 12.5, "rgba(255,255,255,.55)"); rond(g, cx + 8, cy + 8, 6.5, "#2FD06A", "#FFFFFF", 1.4);
        g.strokeStyle = "#FFFFFF"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx + 5, cy + 8); g.lineTo(cx + 7.4, cy + 10.4); g.lineTo(cx + 11, cy + 5.6); g.stroke(); } q++; } }); }
    if (c.poele) { g.strokeStyle = "#FF8A2B"; g.lineWidth = 3; rr(g, x + 1, y + 4, TK.w - 2, TK.h - 5, 6); g.stroke(); g.fillStyle = "rgba(255,138,43,.9)"; rr(g, x + 8, y + 104, TK.w - 16, 22, 6); g.fill(); g.font = "800 11px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#FFFFFF"; g.fillText("🔥 en cuisson", x + TK.w / 2, y + 119); }
    // la patience du client : un visage et une barre (vert → orange → rouge)
    const bx = x + 22, bw = TK.w - 30, by = y + 132, col = u > .5 ? "#2FB55A" : u > .25 ? "#F2A21A" : "#E8383A";
    g.fillStyle = "rgba(0,0,0,.18)"; rr(g, bx, by, bw, 8, 4); g.fill(); g.fillStyle = col; rr(g, bx, by, Math.max(6, bw * u), 8, 4); g.fill();
    g.font = "13px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(u > .5 ? "🙂" : u > .25 ? "😐" : "😠", x + 12, by + 4.5); g.textBaseline = "alphabetic";
  }
  function planche(g, J, S, ts) {
    const a = PL.x, b = PL.y; g.fillStyle = "rgba(0,0,0,.18)"; rr(g, a + 3, b + 5, PL.w, PL.h, 10); g.fill();
    const wg = g.createLinearGradient(a, b, a + PL.w, b + PL.h); wg.addColorStop(0, "#D9A86A"); wg.addColorStop(1, "#B57E40"); g.fillStyle = wg; rr(g, a, b, PL.w, PL.h, 10); g.fill(); g.strokeStyle = "#8A5A2A"; g.lineWidth = 2; g.stroke();
    g.strokeStyle = "rgba(120,70,30,.35)"; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(a + 8, b + k * 15); g.quadraticCurveTo(a + PL.w / 2, b + k * 15 + 4, a + PL.w - 8, b + k * 15); g.stroke(); }
    rond(g, a + PL.w - 10, b + 10, 4, "#8A5A2A");
    const tient = S.planche >= 0, kx = a + PL.w * .72, ky = b + PL.h * .35;
    if (tient) { g.drawImage(imgIng(J, S.planche, 46, false), a + 10, b + 14, 46, 46); const u = .5 + .5 * Math.sin(ts * 9); g.strokeStyle = "rgba(255,216,74," + (.5 + .5 * u).toFixed(2) + ")"; g.lineWidth = 3.5; rr(g, a - 3, b - 3, PL.w + 6, PL.h + 6, 12); g.stroke();
      g.font = "800 12px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#3A2A1A"; g.fillText("👆 coupe !", a + PL.w / 2, b + PL.h + 15); }
    g.save(); g.translate(kx, ky + (tient ? -6 - 4 * Math.abs(Math.sin(ts * 8)) : 0)); g.rotate(tient ? -.5 : .9);
    g.fillStyle = "#D5DAE2"; g.strokeStyle = "#7A828E"; g.lineWidth = 1; g.beginPath(); g.moveTo(-22, -5); g.lineTo(8, -6); g.lineTo(8, 4); g.quadraticCurveTo(-12, 6, -22, -5); g.fill(); g.stroke(); g.fillStyle = "#3A2A20"; rr(g, 8, -4, 16, 7, 2); g.fill(); g.restore();
  }
  function poele(g, J, S, ts) {
    const P = S.poele, x = PO.x, y = PO.y;
    // les flammes (quand ça cuit) puis la poêle et son manche
    if (P && !J.reduit) for (let k = 0; k < 7; k++) { const a = -1.2 + k * .4, h = 10 + 5 * Math.sin(ts * 14 + k * 2); g.fillStyle = k % 2 ? "#FFB52A" : "#FF6A1A"; g.beginPath(); g.moveTo(x + Math.cos(a + 1.571) * 30 - 5, y + 30); g.lineTo(x + Math.cos(a + 1.571) * 30, y + 30 + h * .2 - h); g.lineTo(x + Math.cos(a + 1.571) * 30 + 5, y + 30); g.fill(); }
    g.fillStyle = "#2A2D34"; rr(g, x + 28, y - 50, 9, 30, 3); g.fill();
    rond(g, x, y + 3, PO.r + 2, "rgba(0,0,0,.25)"); rond(g, x, y, PO.r, "#3A3E48", "#1A1D22", 3); rond(g, x, y, PO.r - 6, "#2A2D34");
    if (P) { const c = S.places.find(q => q && q.id === P.id); if (c) { const n = c.r.length; c.r.forEach((i, k) => { const a = k * 6.2832 / n, d = n === 1 ? 0 : 15; g.drawImage(imgIng(J, i, 24, M.aCouper(S, i)), x + Math.cos(a) * d - 12, y + Math.sin(a) * d - 12, 24, 24); }); }
      // l'anneau : il se remplit ; la part verte = le bon moment
      const u = S.t - P.t0, tot = M.CUIT + P.fen + 24, a0 = -1.571, ang = v => a0 + 6.2832 * Math.min(1, v / tot);
      g.lineWidth = 7; g.strokeStyle = "rgba(30,34,42,.45)"; g.beginPath(); g.arc(x, y, PO.R, 0, 6.2832); g.stroke();
      g.strokeStyle = "#2FD06A"; g.beginPath(); g.arc(x, y, PO.R, ang(M.CUIT), ang(M.CUIT + P.fen)); g.stroke();
      const vert = u >= M.CUIT; g.strokeStyle = vert ? "#FFFFFF" : "#FFB52A"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, PO.R, a0, ang(u)); g.stroke();
      const e = ang(u); rond(g, x + Math.cos(e) * PO.R, y + Math.sin(e) * PO.R, 5.5, vert ? "#2FD06A" : "#FFB52A", "#FFFFFF", 2);
      if (vert) { g.font = "900 13px system-ui,sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#0E3A1E"; g.strokeText("👆 sors-le !", x - 6, y + PO.R + 17); g.fillStyle = "#7CFFB0"; g.fillText("👆 sors-le !", x - 6, y + PO.R + 17); }
      // la vapeur
      if (!J.reduit) for (let k = 0; k < 3; k++) { const v = (ts * .8 + k / 3) % 1; g.globalAlpha = (1 - v) * .5; rond(g, x - 12 + k * 12 + Math.sin(ts * 3 + k) * 4, y - 20 - v * 40, 6 + v * 8, "#FFFFFF"); } g.globalAlpha = 1;
      if (J.son && J.imm) J.son.gresille(true); }
    else { if (J.son) J.son.gresille(false);
      g.font = "800 22px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🔥", x, y + 1); g.textBaseline = "alphabetic"; }
  }
  /** la bannière d'un nouveau service : le drapeau du pays qui passe, en grand */
  function banniere(g, b, reduit) {
    const u = b.t / 1.8, V = PAYS_V[b.p], x = reduit ? 0 : u < .2 ? -360 * (1 - u / .2) : u > .85 ? 360 * (u - .85) / .15 : 0;
    g.save(); g.translate(x, 0); g.fillStyle = "rgba(20,16,28,.9)"; g.fillRect(0, 270, 360, 120);
    const fx = 22, fy = 290, fw = 96, fh = 64; drapeau(g, b.p, fx, fy, fw, fh); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; g.strokeRect(fx, fy, fw, fh);
    g.textAlign = "left"; g.fillStyle = "#FFD84A"; g.font = "900 15px system-ui,sans-serif"; g.fillText(ORD(b.n + 1) + " service", 134, 310);
    g.fillStyle = "#FFFFFF"; g.font = "900 26px system-ui,sans-serif"; g.fillText(V.nom, 134, 340); g.fillStyle = "#D9D2EE"; g.font = "700 12px system-ui,sans-serif";
    g.fillText(M.PAYS[b.p].plats.map(q => q[0]).join(" · "), 134, 362); g.restore();
  }
  /** les drapeaux, dessinés simplement */
  function drapeau(g, p, x, y, w, h) {
    const V = PAYS_V[p];
    if (p === 0 || p === 1) { V.c.forEach((c, k) => { g.fillStyle = c; g.fillRect(x + k * w / 3, y, w / 3 + .5, h); }); }
    else if (p === 2) { g.fillStyle = "#FFFFFF"; g.fillRect(x, y, w, h); rond(g, x + w / 2, y + h / 2, h * .3, "#C8243A"); }
    else if (p === 3) { V.c.forEach((c, k) => { g.fillStyle = c; g.fillRect(x + k * w / 3, y, w / 3 + .5, h); }); rond(g, x + w / 2, y + h / 2, h * .14, "#8A5A2A"); }
    else if (p === 4) { V.c.forEach((c, k) => { g.fillStyle = c; g.fillRect(x, y + k * h / 3, w, h / 3 + .5); }); rond(g, x + w / 2, y + h / 2, h * .13, null, "#1A3A8A", 1.6); }
    else if (p === 5) { g.fillStyle = "#D7262E"; g.fillRect(x, y, w, h); g.fillStyle = "#FFFFFF"; g.fillRect(x, y + h / 4, w, h / 2); g.fillStyle = "#1E8A3E"; g.beginPath(); g.moveTo(x + w / 2, y + h * .3); g.lineTo(x + w / 2 + 12, y + h * .62); g.lineTo(x + w / 2 - 12, y + h * .62); g.closePath(); g.fill(); }
    else { g.fillStyle = "#2A1A3A"; g.fillRect(x, y, w, h); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#7A4FC2" : "#F7CF55"; g.fillRect(x + k * w / 6, y + h - 10, w / 6, 10); } g.font = "34px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🫖", x + w / 2, y + h / 2 - 4); g.textBaseline = "alphabetic"; }
  }
  function styleCF() {
    if (document.getElementById("cf-style")) return;
    const s = document.createElement("style"); s.id = "cf-style";
    s.textContent = ".cf-ov{position:fixed;inset:0;z-index:9000;background:#14121C;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#FFF8EC;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".cf-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.cf-ov.en-pause .cf-cv{visibility:hidden}.cf-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFD84A;color:#2A1A05;font:800 15px system-ui,sans-serif}" +
      ".cf-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".cf-hud span{background:rgba(20,16,28,.88);border:1px solid #4A3A5A;color:#FFF8EC;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.cf-p{color:#FFD84A!important}.cf-v{margin-left:auto}" +
      ".cf-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #4A3A5A;background:rgba(20,16,28,.9);color:#FFF8EC;font-size:15px}" +
      ".cf-l2{position:absolute;top:calc(env(safe-area-inset-top,0px) + 52px);left:14px;right:14px;display:flex;align-items:center;gap:8px;z-index:3;pointer-events:none}" +
      ".cf-prog{flex:1 1 auto;height:5px;border-radius:3px;background:rgba(255,255,255,.16);position:relative;overflow:hidden}.cf-prog i{position:absolute;inset:0;background:#FFD84A;transform-origin:left;transform:scaleX(0)}" +
            ".cf-msg{position:absolute;left:50%;top:200px;transform:translate(-50%,0) scale(.94);opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:4;text-align:center;width:max-content;max-width:min(94vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#FFF8EC;background:rgba(26,20,34,.94);border:1px solid #6A4A5A;border-radius:14px;padding:8px 12px}" +
      ".cf-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.cf-msg:not(.on){visibility:hidden}" +
      ".cf-msg.fin{top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto;width:min(92vw,380px)}.cf-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".cf-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#E2D8F0}.cf-cmd{display:flex;align-items:center;gap:8px;text-align:left}.cf-cmd em{font-style:italic;color:#FFD0A0;font-weight:800}.cf-chef{width:38px;height:38px;flex:none}" +
      ".cf-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF9A8A}.cf-n{font:800 50px/1 system-ui,sans-serif;color:#FFD84A}" +
      ".cf-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.cf-bts button,.cf-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #6A4A5A;background:#2A2034;color:#FFF8EC;font:800 15px system-ui,sans-serif}" +
      ".cf-bts .cf-rejouer,.cf-go{background:#FFD84A;border-color:#C9A410;color:#2A1A05}" +
      ".cf-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(20,16,28,.6)}.cf-intro.on{display:flex}" +
      ".cf-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(30,22,36,.97);border:1px solid #6A4A5A;border-radius:16px;padding:20px 18px;text-align:center}" +
      ".cf-titre{font:800 23px/1.2 system-ui,sans-serif;color:#FFD84A}.cf-carte p{margin:0;color:#EDE4F6;font:500 14px/1.4 system-ui,sans-serif}.cf-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#EDE4F6}" +
      ".cf-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#FFF8EC!important}.cf-pal{font:700 13.5px/1.4 system-ui,sans-serif!important;color:#FFC56B!important}.cf-plus{text-align:left;color:#EDE4F6;font:500 13px/1.4 system-ui,sans-serif}.cf-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".cf-carte small{color:#D9CFE8;font:600 12.5px/1.35 system-ui,sans-serif}.cf-geste{font:700 14.5px/1.4 system-ui,sans-serif!important;color:#FFB08A!important}" +
      ".cf-essais{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:center;align-items:center;font:600 13px system-ui,sans-serif;color:#EDE4F6;border:1px dashed #6A4A5A;border-radius:10px;padding:8px}.cf-essais label{display:flex;gap:6px;align-items:center;min-height:32px}" +
      ".cf-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(20,16,28,.96);font:800 20px/1.3 system-ui,sans-serif;color:#FFF8EC}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.cf-tourne{display:flex}}" +
      "@media (max-width:374px){.cf-hud{gap:4px;font-size:12.5px}.cf-hud span{padding:6px 6px}}body.cf-ouvert>*:not(.cf-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.cf-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirCoupDeFeu = ouvrirCoupDeFeu; window.fermerCoupDeFeu = fermerCoupDeFeu;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__CF = () => JEU;
  window.__CF_MOTEUR = M;
  window.__CF_SIM = (niv, graine, maxS, v, gr) => simuler(niv, graine, maxS, v, gr);
  window.__CF_PILOTE = (niv, graine) => { if (JEU) { JEU.auto = niv ? pilote(niv, graine) : null; JEU.sansGarde = !!niv; } };
  window.__CF_NIVEAUX = NIVEAUX;
  /** saute au temps « sec » (pilote « exact », partie marquée « de test » : jamais envoyée) */
  window.__CF_ALLER = sec => { const J = JEU, S = J && J.S; if (!S) return; J.test = true; if (S.g === null) S.g = M.semer("test"); const p = pilote("exact", 3); while (S.t < sec * 60 && !S.fin) { const g = p(S); M.pas(S, g); lireEv(J, S); } S.vies = VIES; J.msgFile = []; J.anim = []; J.flots = []; J.banniere = null; for (const q of J.parts) q.v = 0; message("", 0); J.dernier = 0; J.acc = 0; maj(true); };
  window.__CF_DRAPEAUX = { CF_IMMERSION, CF_INCURSION };
  window.__CF_IMM = (imm, inc) => { if (JEU) { JEU.imm = !!imm; JEU.inc = !!inc; } };
  window.__CF_CIBLE = p => JEU ? cible(JEU, p) : -1;
  window.__CF_GEO = { TK, BAC, ASS, PL, PO };
})();
