/* ============================================================
   🔑 CONNEXION GOOGLE et « MES APPAREILS » (v25.00, 02/01/2027 ; serveur V222 versus/ConnexionGoogle.js)
   Écran de la clé : « Se connecter avec Google ». Réglages › 🔐 Connexion : relier son compte une fois, voir et couper ses appareils.
   Un seul appui ouvre le jeu ET Moi (v25.01) : la même réponse de Google part aux deux, chacun vérifie seul (Moi : portefeuille-epargne/commun/ConnexionGoogle.js).
   Les codes marchent toujours. L'identifiant d'appli vient du serveur (« etat ») : rien ici. On ne demande que « openid » (pas d'e-mail).
   Le retour de Google arrive sur connexion.html. Ouvert à l'admin seul pour l'instant : le serveur refuse les autres (VS_G_OUVERT).
   Test : outils-tests/tgoogle.js
   ============================================================ */
let G_ID = null, G_JEU = null, G_MOI = null, G_ETAT = null, G_COUPE = null;
async function gIdentifiant() {
  if (G_ID) return G_ID;
  const u = apiUrl(); if (!u) return "";
  try { const j = await (await fetch(u + (u.includes("?") ? "&" : "?") + "action=etat", { cache: "no-store" })).json(); if (/^[\w-]+\.apps\.googleusercontent\.com$/.test(j.google || "")) G_ID = j.google; } catch (e) { /* hors connexion : pas de bouton */ }
  return G_ID || "";
}
function gHasard() { return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, ""); }
function gAppareil() {
  const u = navigator.userAgent, n = /Firefox|FxiOS/.test(u) ? "Firefox" : /Edg/.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "Navigateur";
  return n + " · " + (/Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? "iPhone ou iPad" : "ordinateur");
}
/** le numéro de cet appareil, tiré au hasard : réunit ses deux connexions dans « Mes appareils » */
function gNumero() { let d = stock.get("versus.gNumero"); if (!/^[0-9a-f]{16}$/.test(d || "")) { d = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, "0")).join(""); stock.set("versus.gNumero", d); } return d; }
/** part chez Google : il ne voit que l'empreinte du secret n, gardé ici 10 min au plus */
async function gAller(but, b) {
  const id = await gIdentifiant(); if (!id) { toast("Google est injoignable pour le moment. Ton code marche toujours."); return; }
  b.disabled = true; setTimeout(() => { b.disabled = false; }, 8000);
  const n = gHasard(), e = gHasard(), h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(n)))].map(x => x.toString(16).padStart(2, "0")).join("");
  try { localStorage.setItem("versus.gDemande", JSON.stringify({ n, e, but, t: Date.now(), api: apiUrl(), app: gAppareil(), d: gNumero() })); } catch (x) { toast("Ce navigateur refuse de garder la demande : utilise ton code."); return; }
  location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: id, redirect_uri: new URL("connexion.html", location.href.split(/[?#]/)[0]).href, response_type: "id_token", scope: "openid", nonce: h, state: e, prompt: "select_account" });
}
/** l'écran de la clé : le bouton n'apparaît que si le serveur le permet (jamais à la création de la première clé) */
async function gEcranCle() {
  const z = $("#g-cle"); if (!z) return; z.hidden = true;
  if (!(window.crypto && crypto.subtle) || CREATION || !(await gIdentifiant()) || CREATION || $("#ecran-cle").hidden) return; z.hidden = false;
}
if ($("#g-entrer")) $("#g-entrer").addEventListener("click", e => gAller("connexion", e.currentTarget));
/* connecté dans l'autre fenêtre (Chrome ↔ appli installée) : celle-ci s'ouvre aussi */
window.addEventListener("storage", e => { if (e.key === CLES.cle && e.newValue && !$("#ecran-cle").hidden) { $("#ecran-cle").hidden = true; charger(true); } });
if (!$("#ecran-cle").hidden) gEcranCle();

/* ---------- Réglages › 🔐 Connexion ---------- */
function gJour(s) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? Number(m[3]) + " " + ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][m[2] - 1] + " " + m[1] : "?"; }
function gRendre(msg) {
  const z = document.getElementById("g-corps"); if (!z) return; const E = G_ETAT;
  if (!E) { z.innerHTML = '<p class="info" role="status">' + esc(msg || "Je regarde…") + "</p>"; return; }
  z.innerHTML = '<p class="info">' + (E.relie && E.moiRelie ? "✅ Relié pour le Versus et pour Moi. Sur un nouvel appareil, « Se connecter avec Google » ouvre les deux." : E.relie ? "✅ Relié pour le Versus seulement. " + (moiConnecte() ? "Touche « Relier aussi Moi » pour tout ouvrir d'un seul appui." : "Pour Moi, fais-le depuis un appareil où l'onglet Moi s'ouvre.") : "Relie ton compte une fois : sur tes prochains appareils, un seul appui ouvrira le Versus et Moi. Ton adresse e-mail n'est pas transmise.") + " Tes clés marchent toujours.</p>" +
    (E.relie ? '<p class="info" data-g-ici>📍 Cet appareil : ' + (/^ap1-/.test(stock.get(CLES.cle) || "") ? "connecté avec Google." : "ouvert avec ta clé (tu y étais déjà connecté, rien à refaire).") + "</p>" : "") +
    '<div class="btn-row"><button class="btn ghost" type="button" data-g="relier">' + (E.relie && E.moiRelie ? "Changer de compte Google" : E.relie && moiConnecte() ? "Relier aussi Moi" : E.relie ? "Changer de compte Google" : "Relier mon compte Google") + "</button>" + (E.relie || E.moiRelie ? '<button class="lien danger" type="button" data-g="delier">Retirer ce compte</button>' : "") + "</div>" +
    (E.relie || E.appareils.length ? '<h5 class="rg-st" style="margin-top:16px">📱 Mes appareils</h5>' + (E.appareils.length ? '<div class="codes">' + E.appareils.map(a => '<div class="code-l"><span class="n">' + esc(a.nom) + (a.ici ? " (celui-ci)" : "") + '</span><button class="lien danger" type="button" data-g="couper" data-id="' + esc(a.id) + '">' + (G_COUPE === a.id ? "Confirmer ?" : "Déconnecter") + '</button><span class="info" style="grid-column:1/-1">' + (a.jeu && a.moi ? "Versus et Moi" : a.jeu ? "Versus seul" : "Moi seul") + " · ajouté le " + gJour(a.le) + " · utilisé le " + gJour(a.vu) + "</span></div>").join("") + "</div>" : "") +
      '<p class="info">Seuls les appareils ouverts avec Google sont ici, pas ceux où tu as tapé tes clés. Déconnecter ferme tout ce qui est indiqué sur la ligne ; Moi s\'efface de l\'appareil quand il se reconnecte à internet.</p>' : "") +
    (msg ? '<p class="info" role="status">' + esc(msg) + "</p>" : "");
}
/** v25.05 (Théo : « rien n'est écrit que je suis connecté avec Google ») : dit dès le titre du bloc 🔐 Connexion, même replié */
function gTitre(t) { const s = document.querySelector("#rg-t-connexion small"); if (!s) return; if (!s.dataset.base) s.dataset.base = s.textContent; s.textContent = t || s.dataset.base; }
/** le jeu et Moi répondent chacun pour soi ; un appareil ouvert des deux côtés (même numéro d) ne fait qu'une ligne */
function gReunir() {
  const l = (G_JEU ? G_JEU.appareils : []).map(a => Object.assign({}, a, { jeu: a.id, moi: "" }));
  (G_MOI && G_MOI.ok ? G_MOI.appareils : []).forEach(a => { const x = a.d && l.find(y => y.d === a.d); if (x) { x.moi = a.id; if (a.vu > x.vu) x.vu = a.vu; x.ici = x.ici || a.ici; } else l.push(Object.assign({}, a, { id: "m" + a.id, jeu: "", moi: a.id })); });
  G_ETAT = G_JEU ? { relie: G_JEU.relie, moiRelie: G_MOI && G_MOI.ok ? G_MOI.relie : null, appareils: l } : null;
  if (G_ETAT) { const t = !G_ETAT.relie ? "" : "✅ Compte Google relié" + (G_ETAT.moiRelie ? " (Versus et Moi)" : G_ETAT.moiRelie === null ? "" : " (Versus seulement)"); stock.set("versus.gTitre", t); gTitre(t); }
}
async function gMoi(corps) { if (!moiConnecte()) return null; try { return await envoyerApi(stock.get("versus.moi.api"), Object.assign({ action: "google", cle: stock.get("versus.moi.cle") }, corps)); } catch (e) { return { ok: false, message: e.message }; } }
/** jeu : la demande pour le jeu (null = rien à lui demander) ; moi : pareil pour le fichier */
async function gDemander(jeu, moi, dit) {
  const [a, b] = await Promise.all([jeu ? posterAdmin(Object.assign({ action: "google" }, jeu)) : null, moi ? gMoi(moi) : null]);
  if (a && a.ok) G_JEU = a; if (b && (b.ok || !G_MOI)) G_MOI = b; gReunir();
  const ko = [a && !a.ok ? "Versus : " + (a.message || "réessaie.") : "", moi && moi.op !== "etat" && (!b || !b.ok) ? "Moi : " + ((b && b.message) || "pas connecté sur cet appareil, rien n'y a changé.") : ""].filter(Boolean);
  gRendre(ko.length ? "⚠️ " + ko.join(" ") : dit); return !ko.length;
}
/** les données fraîches du serveur arrivent (afficherTout) alors que les Réglages sont déjà ouverts : ce qui l'attendait se remplit (compte Google, codes des joueurs) */
let G_ATTEND = false;
function gServeurLa() {
  if (SOURCE !== "api" || $("#reglages").hidden || !roleAdminServeur()) return;
  if (G_ATTEND) majGoogle(); const l = $("#liste-codes"); if (l && !l.firstElementChild) chargerCodes();
}
function majGoogle() {
  let b = document.getElementById("rg-google"); const cx = document.getElementById("regl-connexion"), ok = cx && roleAdminServeur() && !simulation() && D.google === 1;
  if (!ok) { if (b) b.remove(); gTitre(""); return; }
  if (!b) { b = document.createElement("div"); b.className = "rg-sous"; b.id = "rg-google"; b.innerHTML = '<h5 class="rg-st">🔑 Compte Google</h5><div id="g-corps"></div>'; cx.insertBefore(b, document.getElementById("regl-moi"));
    b.addEventListener("click", e => { const t = e.target.closest("[data-g]"); if (!t) return; const g = t.dataset.g;
      if (g === "relier") return gAller("relier", t);
      if (g === "delier") { if (G_COUPE !== "compte") { G_COUPE = "compte"; t.textContent = "Confirmer le retrait ?"; return; } G_COUPE = null; t.disabled = true; gDemander({ op: "delier" }, moiConnecte() ? { op: "delier" } : null, "Compte retiré. Les appareils déjà connectés le restent."); return; }
      const id = t.dataset.id, x = G_ETAT.appareils.find(a => a.id === id); if (!x) return; if (G_COUPE !== id) { G_COUPE = id; gRendre(); return; } G_COUPE = null; t.disabled = true;
      gDemander(x.jeu ? { op: "couper", id: x.jeu } : null, x.moi ? { op: "couper", id: x.moi } : null, "Appareil déconnecté.").then(r => { if (!r || !x.ici) return; if (x.moi) $("#moi-oublier").click(); if (x.jeu) { stock.del(CLES.cle); $("#reglages").hidden = true; ouvrirCle("Cet appareil est déconnecté."); } }); }); }
  if ($("#reglages").hidden) return; gTitre(stock.get("versus.gTitre") || "");
  /* v25.05 (Théo) : l'appli s'ouvre sur la copie de l'appareil ; Réglages ouverts avant la réponse du serveur = le bloc ne venait jamais. Il attend, et gServeurLa() le remplit. */
  G_ATTEND = SOURCE !== "api"; if (G_ATTEND) { if (!G_ETAT) gRendre("⏳ J'attends la réponse du serveur…"); return; }
  G_COUPE = null; G_MOI = null; gRendre(); gDemander({ op: "etat" }, { op: "etat" });
}
