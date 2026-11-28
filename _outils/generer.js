/* MBOA BALLS - générateur des pages HTML.
   Après chaque modification de config.js (prix, produits, numéro...), lancez :
       node _outils/generer.js
   Les pages sont alors écrites en HTML complet : elles s'affichent sur tous les navigateurs,
   même sans JavaScript (Opera Mini, vieux téléphones). Le JavaScript ajoute ensuite le panier. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.resolve(__dirname, "..");
const V = Date.now().toString(36); // numéro de version : force les téléphones à prendre la nouvelle version

// 1) charger config.js + app.js dans un faux navigateur pour réutiliser les mêmes fonctions d'affichage
const el = () => ({ dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {} }, insertAdjacentHTML() {}, appendChild() {}, setAttribute() {}, hasAttribute: () => true });
const ctx = { console, setTimeout, clearTimeout, addEventListener() {}, location: { hash: "" }, navigator: {},
  document: { title: "", documentElement: { className: "" }, body: el(), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: el } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(R, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(R, "app.js"), "utf8"), ctx);
const run = code => vm.runInContext(code, ctx);
const B = run("BOUTIQUE"), SPORTS = run("SPORTS");
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const wa = t => "https://wa.me/" + B.whatsapp + (t ? "?text=" + encodeURIComponent(t) : "");

// 2) la liste des pages
const pages = [
  { f: "index.html", page: "accueil", titre: B.nom + " - " + B.slogan, corps: () => run("accueil()") },
  ...SPORTS.map(s => ({ f: s.id + ".html", page: "sport", sport: s.id, titre: s.nom + " - " + B.nom, corps: () => run("pageSport(" + JSON.stringify(s.id) + ")") })),
  { f: "panier.html", page: "panier", titre: "Panier - " + B.nom, corps: () => `<section class="band"><h1>Mon panier</h1><div class="vide"><p>Choisissez votre ballon dans la page de votre sport, puis commandez directement sur WhatsApp. Nous vous répondons rapidement.</p><a class="btn wa" href="${esc(wa("Bonjour " + B.nom + ", je souhaite passer une commande."))}" target="_blank" rel="noopener">Commander sur WhatsApp</a> <a class="btn ligne" href="index.html#sports">Voir les sports</a></div></section>` },
  { f: "suivi.html", page: "suivi", titre: "Suivi de commande - " + B.nom, corps: () => `<section class="band"><h1>Suivi de commande</h1><p>Envoyez-nous votre numéro de commande (il commence par MBOA-) sur WhatsApp, nous vous disons où elle en est.</p><a class="btn wa" href="${esc(wa("Bonjour, où en est ma commande ?"))}" target="_blank" rel="noopener">Suivre sur WhatsApp</a></section>` },
  { f: "contact.html", page: "contact", titre: "Contact - " + B.nom, corps: () => run("pageContact()") }
];

const POLICE = "https://fonts.googleapis.com/css2?family=Archivo+Black&amp;family=Archivo:wght@400;600;700;800&amp;display=swap";
const ICONE_WA = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.8 9.9 5 16 5s11 4.8 11 10.8-4.9 10.6-11 10.6zm6-7.9c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.5c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.7 5.8 5.1 2.9 1.1 3.4.9 4 .9.6-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.2-.3-.3-.6-.4z"/></svg>';

for (const p of pages) {
  run("uid = 0");
  const html = `<!DOCTYPE html>
<html lang="fr" class="no-js"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#007a5e">
<title>${esc(p.titre)}</title><meta name="description" content="${esc(B.accroche)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${POLICE}" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="style.css?v=${V}"></head>
<body data-page="${p.page}"${p.sport ? ` data-sport="${p.sport}"` : ""} data-pre>
${run("entete(" + JSON.stringify(p.page) + ")")}
<main id="app">${p.corps()}</main>
${run("pied()")}
<a class="wa-flottant" href="${esc(wa("Bonjour " + B.nom + ", j'ai une question."))}" target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp" title="Nous écrire sur WhatsApp">${ICONE_WA}</a>
<script src="config.js?v=${V}"></script><script src="app.js?v=${V}"></script></body></html>
`;
  fs.writeFileSync(path.join(R, p.f), html);
  console.log("écrit", p.f, Math.round(html.length / 1024) + " Ko");
}

// 3) cache hors-ligne : nouvelle version
const sw = path.join(R, "sw.js");
fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replace(/\?v=[\w]+/g, "?v=" + V).replace(/const VERSION = "([\w-]+?)-v[\w]+"/, `const VERSION = "$1-v${V}"`));
console.log("version", V);
