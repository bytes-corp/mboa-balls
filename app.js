/* MBOA BALLS - moteur du site. Tout le contenu se modifie dans config.js */
{
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => Number(n).toLocaleString("fr-FR").replace(/[  ]/g, " ") + " " + BOUTIQUE.devise;
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const wa = txt => `https://wa.me/${BOUTIQUE.whatsapp}` + (txt ? `?text=${encodeURIComponent(txt)}` : "");
const ACC = { vert: "#007a5e", rouge: "#ce1126", jaune: "#f2c200" };

/* ---------- catalogue ---------- */
const PRODUITS = {};
SPORTS.forEach(s => s.offres.forEach((o, i) => {
  const g = GAMMES[i], id = s.id + "-" + g.code;
  PRODUITS[id] = { id, sport: s, gamme: g, ...o };
}));
const minPrix = s => Math.min(...s.offres.map(o => o.prix));

/* ---------- panier ---------- */
let panier = lire("mboa_panier", []).filter(l => PRODUITS[l.id]);
const sauver = () => { ecrire("mboa_panier", panier); compteur(); };
const nbArticles = () => panier.reduce((s, l) => s + l.qte, 0);
const compteur = () => document.querySelectorAll(".compteur").forEach(e => e.textContent = nbArticles());
function calcul() {
  const sous = panier.reduce((s, l) => s + PRODUITS[l.id].prix * l.qte, 0);
  const liv = sous === 0 || sous >= BOUTIQUE.livraisonGratuiteDes ? 0 : BOUTIQUE.fraisLivraison;
  return { sous, liv, total: sous + liv };
}

/* ---------- dessins des ballons (SVG) ---------- */
let uid = 0;
function penta(cx, cy, r, rot) {
  const p = [];
  for (let i = 0; i < 5; i++) { const a = (rot + i * 72 - 90) * Math.PI / 180; p.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1)); }
  return p.join(" ");
}
function motif(type, acc) {
  let fond = "#fbfbfb", h = "";
  if (type === "foot" || type === "futsal" || type === "hand") {
    const rc = type === "hand" ? 20 : 25, d = type === "hand" ? 56 : 66;
    const c0 = type === "futsal" ? acc : "#15181d";
    h += `<polygon points="${penta(100, 100, rc, 0)}" fill="${c0}"/>`;
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180, x = 100 + d * Math.cos(a), y = 100 + d * Math.sin(a);
      const c = type === "foot" ? "#15181d" : (i % 2 ? acc : "#15181d");
      h += `<line x1="${(100 + rc * Math.cos(a)).toFixed(1)}" y1="${(100 + rc * Math.sin(a)).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#15181d" stroke-width="2.5"/>`;
      h += `<polygon points="${penta(x, y, rc, 36)}" fill="${c}"/>`;
    }
    if (type === "foot") h += `<path d="M14 120 Q100 158 186 120" fill="none" stroke="${acc}" stroke-width="9"/><path d="M30 64 Q100 40 170 64" fill="none" stroke="${acc}" stroke-width="5" opacity=".8"/>`;
    if (type === "hand") h += `<circle cx="100" cy="100" r="74" fill="none" stroke="${acc}" stroke-width="6" stroke-dasharray="18 12"/>`;
  } else if (type === "basket") {
    fond = "#e0702b";
    h += `<g fill="none" stroke="#2b1a10" stroke-width="4"><line x1="100" y1="0" x2="100" y2="200"/><line x1="0" y1="100" x2="200" y2="100"/><path d="M42 30 Q92 100 42 170"/><path d="M158 30 Q108 100 158 170"/></g>`;
    h += `<path d="M34 150 Q100 182 166 150" fill="none" stroke="${acc}" stroke-width="6" opacity=".9"/>`;
  } else if (type === "volley") {
    [0, 120, 240].forEach((r, i) => {
      h += `<path transform="rotate(${r} 100 100)" d="M100 100 C126 70 124 40 96 14" fill="none" stroke="${i === 1 ? "#1e3a8a" : acc}" stroke-width="30"/>`;
      h += `<path transform="rotate(${r} 100 100)" d="M100 100 C126 70 124 40 96 14" fill="none" stroke="#15181d" stroke-width="2" opacity=".5"/>`;
    });
  } else if (type === "tennis") {
    fond = "#cfe03a";
    h += `<g fill="none" stroke="#fff" stroke-width="8"><path d="M26 52 Q104 100 26 148"/><path d="M174 52 Q96 100 174 148"/></g>`;
  } else if (type === "golf") {
    for (let y = 26; y < 180; y += 13) for (let x = 24 + ((y / 13) % 2) * 6.5; x < 180; x += 13) h += `<circle cx="${x}" cy="${y}" r="3.4" fill="#dedede"/>`;
    h += `<rect x="76" y="94" width="48" height="12" rx="6" fill="${acc}"/>`;
  }
  return { fond, h };
}
function uneBalle(type, acc, tx, ty, sc) {
  const id = "b" + (++uid);
  const forme = type === "rugby"
    ? `<ellipse cx="100" cy="100" rx="90" ry="54" transform="rotate(-30 100 100)"`
    : `<circle cx="100" cy="100" r="80"`;
  let fond = "#f6f3ec", h = "";
  if (type === "rugby") {
    h = `<g transform="rotate(-30 100 100)"><rect x="24" y="0" width="12" height="200" fill="${acc}"/><rect x="164" y="0" width="12" height="200" fill="${acc}"/>
      <rect x="44" y="0" width="5" height="200" fill="#15181d" opacity=".8"/><rect x="151" y="0" width="5" height="200" fill="#15181d" opacity=".8"/>
      <line x1="72" y1="58" x2="128" y2="58" stroke="#8a5a2b" stroke-width="3"/>${[78, 88, 98, 108, 118].map(x => `<line x1="${x}" y1="53" x2="${x}" y2="63" stroke="#8a5a2b" stroke-width="3"/>`).join("")}</g>`;
  } else ({ fond, h } = motif(type, acc));
  return `<g transform="translate(${tx} ${ty}) scale(${sc}) translate(-100 -100)">
    <defs><clipPath id="c${id}">${forme}/></clipPath>
    <radialGradient id="g${id}" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient></defs>
    <g clip-path="url(#c${id})">${forme} fill="${fond}"/>${h}${forme} fill="url(#g${id})"/></g>
    ${forme} fill="none" stroke="#15181d" stroke-opacity=".35" stroke-width="2"/></g>`;
}
function balle(type, couleur, lot, halo) {
  const acc = ACC[couleur] || couleur;
  const ombre = (cx, rx) => `<ellipse cx="${cx}" cy="186" rx="${rx}" ry="7" fill="#000" opacity=".2"/>`;
  let corps;
  if (lot === 3) corps = ombre(62, 34) + ombre(138, 34) + uneBalle(type, acc, 100, 70, .5) + uneBalle(type, acc, 60, 136, .5) + uneBalle(type, acc, 140, 136, .5);
  else corps = ombre(100, 58) + uneBalle(type, acc, 100, 96, .98);
  return `<svg viewBox="0 0 200 200" role="img" aria-hidden="true">${halo ? `<circle cx="100" cy="98" r="94" fill="${halo}" opacity=".16"/>` : ""}${corps}</svg>`;
}

/* ---------- morceaux communs ---------- */
const etoile = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon fill="#fcd116" points="50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38"/></svg>`;
const drapeau = cls => `<div class="drapeau ${cls || ""}" aria-label="Drapeau du Cameroun"><i class="v"></i><i class="r">${etoile}</i><i class="j"></i></div>`;
const PAGES = [["index.html", "Accueil", "accueil"], ["index.html#sports", "Sports", "sport"], ["panier.html", "Panier", "panier"], ["suivi.html", "Suivi", "suivi"], ["contact.html", "Contact", "contact"]];
function entete(page) {
  return `<header class="haut"><nav>
    <a class="logo" href="index.html"><span class="pastille"><i class="v"></i><i class="r"></i><i class="j"></i></span>${esc(BOUTIQUE.nom)}</a>
    <ul>${PAGES.map(([h, t, p]) => `<li><a href="${h}"${p === page ? ' class="actif"' : ""}>${t}${p === "panier" ? ` <span class="compteur">0</span>` : ""}</a></li>`).join("")}</ul>
  </nav><div class="bande"><i class="v"></i><i class="r"></i><i class="j"></i></div></header>`;
}
function pied() {
  return `<footer class="pied"><div class="pied-in">
    ${drapeau("petit")}
    <div><strong>${esc(BOUTIQUE.nom)}</strong> · ${esc(BOUTIQUE.edition)}<br>${esc(BOUTIQUE.adresse)} · ${esc(BOUTIQUE.telephone)}<br>${esc(BOUTIQUE.horaires)}</div>
    <div class="pied-liens">${SPORTS.map(s => `<a href="${s.id}.html">${esc(s.nom)}</a>`).join("")}</div>
  </div><p class="copy">© 2026 ${esc(BOUTIQUE.nom)} · Livraison partout au Cameroun</p></footer>`;
}
const atouts = () => `<section class="atouts">
  <div><b>Livraison offerte</b><span>dès ${fmt(BOUTIQUE.livraisonGratuiteDes)} · ${esc(BOUTIQUE.delais)}</span></div>
  <div><b>Mobile Money ou espèces</b><span>Orange Money, MTN MoMo ou paiement à la livraison</span></div>
  <div><b>${esc(BOUTIQUE.retour)}</b><span>Le ballon ne convient pas ? On l'échange.</span></div></section>`;
const badge = g => `<span class="badge ${g.couleur}">${g.couleur[0].toUpperCase() + g.couleur.slice(1)} · ${esc(g.nom)}</span>`;

/* ---------- ACCUEIL ---------- */
function accueil() {
  // grille 3x3 posée sur le drapeau : l'étoile au centre
  const ordre = ["football", "basket", "golf", "tennis", null, "volley", "handball", "rugby", "futsal"];
  const accents = ["jaune", "jaune", "jaune", "vert", "", "vert", "vert", "vert", "vert"];
  const cases = [0, 3, 6, 1, 4, 7, 2, 5, 8].map(i => {
    const s = SPORTS.find(x => x.id === ordre[i]);
    return s ? `<a class="case" href="${s.id}.html" title="${esc(s.nom)}">${balle(s.ballon, accents[i], s.lot)}<span>${esc(s.nom)}</span></a>`
             : `<div class="case centre">${etoile}</div>`;
  });
  const plages = GAMMES.map((g, i) => { const p = SPORTS.map(s => s.offres[i].prix); return [Math.min(...p), Math.max(...p)]; });
  return `<section class="hero"><div class="hero-txt">
      <p class="edition">${esc(BOUTIQUE.edition)}</p>
      <h1>${esc(BOUTIQUE.nom)}</h1>
      <p class="slogan">${esc(BOUTIQUE.slogan)}</p>
      <p>${esc(BOUTIQUE.accroche)}</p>
      <div class="actions"><a class="btn vert" href="#sports">Choisir mon sport</a><a class="btn ligne" href="panier.html">Mon panier <span class="compteur">0</span></a></div>
    </div>
    <div class="vitrine">${cases.join("")}</div></section>
  <section class="band"><h2>Nos 3 gammes pour toutes les bourses</h2>
    <div class="gammes">${GAMMES.map((g, i) => `<div class="gamme ${g.couleur}"><span class="g-nom">${esc(g.nom)}</span><span class="g-sous">${esc(g.sous)}</span><p>${esc(g.pour)}</p><strong>De ${fmt(plages[i][0])} à ${fmt(plages[i][1])}</strong></div>`).join("")}</div></section>
  <section class="band" id="sports"><h2>Nos ${SPORTS.length} sports</h2>
    <div class="sports">${SPORTS.map(s => `<a class="sport" href="${s.id}.html">${balle(s.ballon, "jaune", s.lot)}<div><h3>${esc(s.nom)}</h3><p>${esc(s.banniere)}</p><span class="des">dès ${fmt(minPrix(s))}</span><span class="points"><i class="v"></i><i class="r"></i><i class="j"></i></span></div></a>`).join("")}</div></section>
  ${atouts()}`;
}

/* ---------- PAGE D'UN SPORT ---------- */
function pageSport(id) {
  const s = SPORTS.find(x => x.id === id) || SPORTS[0];
  document.title = s.nom + " - " + BOUTIQUE.nom;
  return `<section class="banniere"><div><p class="edition">${esc(BOUTIQUE.nom)} · ${esc(BOUTIQUE.edition)}</p><h1>${esc(s.nom)}</h1><p class="slogan">${esc(s.banniere)}</p><p>Choisissez votre gamme : <b class="t-vert">Vert</b> pour les petits budgets, <b class="t-rouge">Rouge</b> pour le bon rapport, <b class="t-jaune">Jaune</b> pour les pros.</p></div>
    <div class="banniere-img">${balle(s.ballon, "jaune", s.lot, "#fcd116")}</div></section>
  <nav class="puces">${SPORTS.map(x => `<a href="${x.id}.html"${x.id === s.id ? ' class="actif"' : ""}>${esc(x.nom)}</a>`).join("")}</nav>
  <section class="offres">${s.offres.map((o, i) => { const g = GAMMES[i], p = PRODUITS[s.id + "-" + g.code];
    return `<article class="offre ${g.couleur}">
      <div class="o-img">${balle(s.ballon, g.couleur === "vert" ? "rouge" : g.couleur === "rouge" ? "jaune" : "vert", s.lot, "#ffffff")}<span class="o-gamme">${esc(g.nom)} · ${esc(g.sous)}</span></div>
      <div class="o-txt">${badge(g)}<h3>${esc(o.nom)}</h3><p>${esc(o.desc)}</p>
        <p class="o-stock ${o.stock ? "ok" : "non"}">${o.stock ? "En stock" : "Rupture de stock"}</p>
        <div class="o-bas"><strong class="prix">${fmt(o.prix)}</strong>
        <button class="btn ${g.couleur}" data-act="ajouter" data-id="${p.id}"${o.stock ? "" : " disabled"}>Ajouter au panier</button></div></div></article>`; }).join("")}</section>
  <section class="infos"><div><b>Livraison</b>${esc(BOUTIQUE.delais)}</div><div><b>Paiement</b>Orange Money, MTN MoMo, espèces</div><div><b>Retour</b>${esc(BOUTIQUE.retour)}</div><div><b>Une question ?</b><a href="${wa("Bonjour, j'ai une question sur les ballons de " + s.nom)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div></section>`;
}

/* ---------- PANIER + PAIEMENT ---------- */
function pagePanier() {
  if (!panier.length) return `<section class="band"><h1>Mon panier</h1><div class="vide">${balle("foot", "vert")}<p>Votre panier est vide.</p><a class="btn vert" href="index.html#sports">Choisir un ballon</a></div></section>`;
  const { sous, liv, total } = calcul(), reste = BOUTIQUE.livraisonGratuiteDes - sous;
  return `<section class="band"><h1>Mon panier <small>(${nbArticles()} article${nbArticles() > 1 ? "s" : ""})</small></h1>
  <ol class="etapes"><li class="fait">Panier</li><li>Vos infos</li><li>Paiement</li><li>Confirmation</li></ol>
  <div class="caisse"><div>
    <ul class="lignes">${panier.map(l => { const p = PRODUITS[l.id];
      return `<li><div class="l-img">${balle(p.sport.ballon, p.gamme.couleur, p.sport.lot)}</div>
        <div class="l-txt"><b>${esc(p.nom)}</b><span>${esc(p.sport.nom)} · ${badge(p.gamme)}</span><span>${fmt(p.prix)} l'unité</span></div>
        <div class="l-qte"><button data-act="moins" data-id="${p.id}" aria-label="Moins">−</button><b>${l.qte}</b><button data-act="plus" data-id="${p.id}" aria-label="Plus">+</button></div>
        <div class="l-prix">${fmt(p.prix * l.qte)}<button class="lien" data-act="suppr" data-id="${p.id}">Supprimer</button></div></li>`; }).join("")}</ul>
    <p class="suite"><a href="index.html#sports">← Continuer mes achats</a> · <button class="lien" data-act="vider">Vider le panier</button></p>
  </div>
  <form id="commande" class="carte-form">
    <h2>Résumé du paiement</h2>
    <dl class="resume"><dt>Sous-total</dt><dd>${fmt(sous)}</dd><dt>Livraison</dt><dd>${liv ? fmt(liv) : '<b class="t-vert">OFFERTE</b>'}</dd><dt class="tot">Total</dt><dd class="tot">${fmt(total)}</dd></dl>
    ${reste > 0 ? `<p class="astuce">Plus que <b>${fmt(reste)}</b> pour la livraison offerte.</p>` : ""}
    <h3>Vos informations</h3>
    <label>Nom complet<input name="nom" required autocomplete="name"></label>
    <label>Téléphone WhatsApp<input name="tel" required inputmode="tel" autocomplete="tel" placeholder="6XX XX XX XX"></label>
    <div class="deux"><label>Ville<select name="ville">${["Douala", "Yaoundé", "Bafoussam", "Garoua", "Bamenda", "Kribi", "Autre ville"].map(v => `<option>${v}</option>`).join("")}</select></label>
    <label>Quartier<input name="quartier" required placeholder="Ex. Bonapriso"></label></div>
    <h3>Moyen de paiement</h3>
    <div class="paiements">
      <label class="pm"><input type="radio" name="pay" value="Orange Money" checked><span><b class="om">Orange Money</b>Vous recevez la demande de paiement sur votre téléphone, vous validez.</span></label>
      <label class="pm"><input type="radio" name="pay" value="MTN MoMo"><span><b class="momo">MTN MoMo</b>Même chose avec MTN Mobile Money, en quelques secondes.</span></label>
      <label class="pm"><input type="radio" name="pay" value="Espèces à la livraison"><span><b>Espèces à la livraison</b>Vous payez quand le livreur arrive.</span></label>
    </div>
    <button class="btn vert large" type="submit">Passer commande · ${fmt(total)}</button>
    <p class="note">Paiement Mobile Money ou espèces · ${esc(BOUTIQUE.retour)}</p>
  </form></div></section>`;
}
function commander(f) {
  const d = Object.fromEntries(new FormData(f)), { sous, liv, total } = calcul();
  const cmds = lire("mboa_commandes", []);
  const num = `MBOA-${new Date().getFullYear()}-${String(cmds.length + 101)}`;
  const date = new Date().toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const lignes = panier.map(l => ({ nom: PRODUITS[l.id].nom, gamme: PRODUITS[l.id].gamme.nom, qte: l.qte, st: PRODUITS[l.id].prix * l.qte }));
  const cmd = { num, date, lignes, sous, liv, total, ...d };
  cmds.push(cmd); ecrire("mboa_commandes", cmds);
  panier = []; sauver();
  let msg = `Bonjour ${BOUTIQUE.nom}, voici ma commande ${num} :\n\n` + lignes.map(l => `- ${l.nom} (${l.gamme}) x${l.qte} = ${fmt(l.st)}`).join("\n");
  msg += `\n\nSous-total : ${fmt(sous)}\nLivraison : ${liv ? fmt(liv) : "offerte"}\nTOTAL : ${fmt(total)}\nPaiement : ${d.pay}\n\nNom : ${d.nom}\nTéléphone : ${d.tel}\nLivraison : ${d.quartier}, ${d.ville}`;
  $("#app").innerHTML = `<section class="band merci">
    <ol class="etapes"><li class="fait">Panier</li><li class="fait">Vos infos</li><li class="fait">Paiement</li><li class="fait">Confirmation</li></ol>
    ${drapeau()}
    <h1>Merci ${esc(d.nom)} !</h1>
    <p class="slogan">Votre commande N° <b>${esc(num)}</b> est enregistrée.</p>
    <p>Total : <b>${fmt(total)}</b> · Paiement : <b>${esc(d.pay)}</b> · Livraison à ${esc(d.quartier)}, ${esc(d.ville)}.</p>
    <p class="astuce">Dernière étape : envoyez la commande à la boutique sur WhatsApp. ${d.pay.startsWith("Esp") ? "Vous paierez le livreur à l'arrivée." : "La boutique vous envoie ensuite la demande de paiement " + esc(d.pay) + "."}</p>
    <div class="actions centre"><a class="btn wa large" href="${wa(msg)}" target="_blank" rel="noopener">Envoyer ma commande sur WhatsApp</a><a class="btn ligne" href="suivi.html#${esc(num)}">Suivre ma commande</a></div></section>`;
  scrollTo(0, 0);
}

/* ---------- SUIVI DE COMMANDE ---------- */
const DEMO = { num: "MBOA-2026-001", demo: true, etape: 3, nom: "Client exemple", ville: "Yaoundé", quartier: "Odza", pay: "Orange Money",
  livreur: "Paul N.", prevue: "30 octobre 2026", lignes: [{ nom: "Adidas Champions League Replica 2025/26", gamme: "Milieu", qte: 1, st: 15000 }], total: 15000,
  dates: ["28 oct. 2026 · 09:12", "28 oct. 2026 · 11:45", "29 oct. 2026 · 07:30", "Prévue le 30 oct."] };
const ETAPES = [["vert", "Commande confirmée", "Nous avons bien reçu votre commande."], ["rouge", "En préparation", "On prépare votre ballon dans notre magasin."],
  ["jaune", "En livraison", "Le livreur est en route vers chez vous."], ["fini", "Livrée", "Vous avez reçu votre commande."]];
function pageSuivi() {
  const cmds = lire("mboa_commandes", []), num = decodeURIComponent(location.hash.slice(1));
  const c = num === "exemple" ? DEMO : cmds.find(x => x.num === num);
  const liste = cmds.length ? `<p class="mes">Mes commandes : ${cmds.slice().reverse().map(x => `<a href="#${esc(x.num)}">${esc(x.num)}</a>`).join(" ")}</p>` : "";
  let corps = "";
  if (c) {
    const et = c.etape || 1, dates = c.dates || [c.date, "", "", ""];
    corps = `<div class="suivi">
      <div class="s-tete"><div><span class="edition">Commande</span><h2>N° ${esc(c.num)}</h2></div>${c.demo ? '<span class="tag">Exemple</span>' : ""}</div>
      <div class="barre"><i class="v ${et >= 1 ? "on" : ""}"></i><i class="r ${et >= 2 ? "on" : ""}"></i><i class="j ${et >= 3 ? "on" : ""}"></i></div>
      <ol class="frise">${ETAPES.map(([col, t, d], i) => `<li class="${col} ${i < et ? "fait" : ""} ${i === et - 1 ? "encours" : ""}"><span class="pt">${i < et ? "✓" : i + 1}</span><div><b>${t}</b><small>${esc(dates[i] || "À venir")}</small><p>${d}</p></div></li>`).join("")}</ol>
      <div class="s-infos"><div><h3>Livraison</h3><p>${esc(c.quartier)}, ${esc(c.ville)}<br>${c.prevue ? "Livraison prévue le " + esc(c.prevue) : esc(BOUTIQUE.delais)}<br>${c.livreur ? "Livreur : " + esc(c.livreur) : "Livreur : bientôt assigné"}</p></div>
        <div><h3>Produits</h3><p>${c.lignes.map(l => `${esc(l.nom)} (${esc(l.gamme)}) x${l.qte} · ${fmt(l.st)}`).join("<br>")}<br><b>Total : ${fmt(c.total)}</b> · ${esc(c.pay)}</p></div></div>
      <div class="actions"><a class="btn rouge" href="tel:${esc(BOUTIQUE.telephone.replace(/\s/g, ""))}">Contacter le livreur</a><a class="btn wa" href="${wa("Bonjour, où en est ma commande " + c.num + " ?")}" target="_blank" rel="noopener">Suivre sur WhatsApp</a></div>
      <p class="note">Numéro du livreur et de la boutique : ${esc(BOUTIQUE.telephone)}. La boutique met à jour l'avancement par WhatsApp.</p></div>`;
  } else if (num) corps = `<p class="astuce">Aucune commande N° ${esc(num)} sur cet appareil. Vérifiez le numéro ou écrivez-nous sur WhatsApp.</p>`;
  return `<section class="band"><h1>Suivi de commande</h1><p>Entrez le numéro reçu après votre commande (il commence par MBOA-).</p>
    <form id="cherche" class="cherche"><input name="n" placeholder="MBOA-2026-101" value="${num === "exemple" ? "" : esc(num)}" aria-label="Numéro de commande"><button class="btn vert" type="submit">Suivre</button><button class="btn ligne" type="button" data-act="demo">Voir un exemple</button></form>
    ${liste}${corps}</section>`;
}

/* ---------- CONTACT / AIDE ---------- */
function pageContact() {
  const faq = [["Combien coûte la livraison ?", `Elle est offerte dès ${fmt(BOUTIQUE.livraisonGratuiteDes)}. Sinon ${fmt(BOUTIQUE.fraisLivraison)}. Délais : ${BOUTIQUE.delais}.`],
    ["Comment payer ?", "Par Orange Money, MTN MoMo ou en espèces au livreur. Pas besoin de carte bancaire."],
    ["Quelle gamme choisir ?", GAMMES.map(g => `${g.couleur[0].toUpperCase() + g.couleur.slice(1)} (${g.nom}) : ${g.pour.toLowerCase()}`).join(" ")],
    ["Et si le ballon ne convient pas ?", `${BOUTIQUE.retour} : contactez-nous sur WhatsApp avec votre numéro de commande.`]];
  return `<section class="band"><h1>Contact et aide</h1><div class="contact">
    <div class="carte-form"><h2>Nos coordonnées</h2><p><b>Téléphone :</b> ${esc(BOUTIQUE.telephone)}</p><p><b>Email :</b> ${esc(BOUTIQUE.email)}</p><p><b>Adresse :</b> ${esc(BOUTIQUE.adresse)}</p><p><b>Horaires :</b> ${esc(BOUTIQUE.horaires)}</p>
      <a class="btn wa" href="${wa()}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>
    <form id="message" class="carte-form"><h2>Envoyer un message</h2><label>Votre nom<input name="nom" required></label><label>Votre message<textarea name="msg" rows="5" required></textarea></label><button class="btn vert" type="submit">Préparer le message WhatsApp</button><div id="envoi"></div></form>
  </div><h2>Questions fréquentes</h2><div class="faq">${faq.map(([q, r]) => `<details><summary>${q}</summary><p>${esc(r)}</p></details>`).join("")}</div></section>`;
}

/* ---------- toast + démarrage ---------- */
function toast(t, lien) {
  let e = $("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast"; document.body.appendChild(e); }
  e.innerHTML = esc(t) + (lien ? ` <a href="panier.html">Voir le panier</a>` : ""); e.classList.add("show");
  clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("show"), 2600);
}
function afficher() {
  const b = document.body, page = b.dataset.page;
  const contenu = page === "sport" ? pageSport(b.dataset.sport) : page === "panier" ? pagePanier() : page === "suivi" ? pageSuivi() : page === "contact" ? pageContact() : accueil();
  $("#app").innerHTML = contenu;
  compteur();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const id = b.dataset.id, l = panier.find(x => x.id === id), act = b.dataset.act;
  if (act === "ajouter") { l ? l.qte++ : panier.push({ id, qte: 1 }); sauver(); toast(PRODUITS[id].nom + " ajouté au panier ✓", true); return; }
  if (act === "plus" && l) l.qte++;
  if (act === "moins" && l) { l.qte--; if (l.qte <= 0) panier = panier.filter(x => x.id !== id); }
  if (act === "suppr") panier = panier.filter(x => x.id !== id);
  if (act === "vider") panier = [];
  if (act === "demo") { location.hash = "exemple"; return; }
  sauver(); afficher();
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target;
  if (f.id === "commande") commander(f);
  if (f.id === "cherche") { const n = f.n.value.trim().toUpperCase(); if (n) location.hash = n; }
  if (f.id === "message") { const d = Object.fromEntries(new FormData(f));
    $("#envoi").innerHTML = `<a class="btn wa large" href="${wa("Bonjour, je suis " + d.nom + ". " + d.msg)}" target="_blank" rel="noopener">Ouvrir WhatsApp pour envoyer</a>`; }
});
addEventListener("hashchange", () => { if (document.body.dataset.page === "suivi") afficher(); });
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  document.body.insertAdjacentHTML("afterbegin", entete(page));
  document.body.insertAdjacentHTML("beforeend", pied());
  afficher();
});
}

/* Bouton WhatsApp flottant, présent sur toutes les pages */
document.addEventListener("DOMContentLoaded", () => {
  const a = document.createElement("a");
  a.className = "wa-flottant"; a.target = "_blank"; a.rel = "noopener";
  a.href = "https://wa.me/" + BOUTIQUE.whatsapp + "?text=" + encodeURIComponent("Bonjour " + BOUTIQUE.nom + ", j'ai une question.");
  a.setAttribute("aria-label", "Nous écrire sur WhatsApp"); a.title = "Nous écrire sur WhatsApp";
  a.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.8 9.9 5 16 5s11 4.8 11 10.8-4.9 10.6-11 10.6zm6-7.9c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.5c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.7 5.8 5.1 2.9 1.1 3.4.9 4 .9.6-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.2-.3-.3-.6-.4z"/></svg>';
  document.body.appendChild(a);
});

/* Cache hors-ligne (voir sw.js) */
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
